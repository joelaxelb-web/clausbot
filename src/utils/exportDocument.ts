import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { AuditEvolutionEvent, ClauseComment, LegalDocument } from '../types/legal';
import {
  generateSmartChecklistForDocument,
  runComprehensiveRiskScan,
} from './legalSmartAnalyzer';

export type DocumentExportType = 'legal' | 'business';

export interface PdfExportOptions {
  watermarkEnabled?: boolean;
  watermarkText?: string;
  documentType?: DocumentExportType;
  includeTimestamp?: boolean;
  includeCommentsAppendix?: boolean;
  comments?: ClauseComment[];
}

export interface WordExportOptions {
  documentType?: DocumentExportType;
  includeTimestamp?: boolean;
}

/**
 * Clean string for safe cross-platform filesystem filenames.
 * Replaces illegal filename chars with underscores, normalizes spaces and special punctuation.
 */
export function sanitizeContextualFilename(raw?: string, fallback: string = 'dokumen'): string {
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_\u00C0-\u017F-]+/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

/**
 * Clean and normalize a string into an alphanumeric snake_case slug suitable for filenames.
 */
export function sanitizeFilenameSlug(raw?: string, fallback: string = ''): string {
  if (!raw) return fallback;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^(no|nomor)\.?\s*[:.-]?\s*/i, '') // Remove redundant leading 'No.' or 'Nomor:'
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_\u00C0-\u017F-]+/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

/**
 * Generate an organized filename following the pattern:
 * ${documentNumber}_${title_slug}.${ext}
 * or ${timestamp}_${title_slug}.${ext} if documentNumber is generic or unavailable.
 * Supports documentType ('legal' | 'business').
 */
export function generateOrganizedFilename(
  docOrTitle?: Partial<LegalDocument> | string,
  extension: string = 'docx',
  documentType: DocumentExportType = 'legal',
  options?: {
    includeTimestamp?: boolean;
    customPrefix?: string;
    documentNumber?: string;
  }
): string {
  const ext = extension.replace(/^\./, '').toLowerCase();

  let titleRaw = '';
  let docNumberRaw = '';

  if (typeof docOrTitle === 'string') {
    titleRaw = docOrTitle;
    docNumberRaw = options?.documentNumber || '';
  } else if (docOrTitle && typeof docOrTitle === 'object') {
    titleRaw = docOrTitle.title || '';
    docNumberRaw = docOrTitle.documentNumber || options?.documentNumber || '';
  }

  const defaultTitle = documentType === 'legal' ? 'dokumen_hukum' : 'proposal_bisnis';
  const titleSlug = sanitizeFilenameSlug(titleRaw, defaultTitle);

  // Generate clean document number slug
  const docNumberSlug = sanitizeFilenameSlug(docNumberRaw, '');

  // Generate ISO-style clean timestamp (YYYYMMDD_HHMM)
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;

  let identifier = '';
  if (options?.customPrefix) {
    identifier = sanitizeFilenameSlug(options.customPrefix, '');
  } else if (docNumberSlug && docNumberSlug !== 'draft_001') {
    identifier = docNumberSlug;
  } else if (docNumberSlug === 'draft_001') {
    identifier = `draft_001_${timestamp}`;
  } else {
    // If no document number, use timestamp prefix
    identifier = `${documentType === 'legal' ? 'legal' : 'prop'}_${timestamp}`;
  }

  // Format: ${documentNumber}_${title_slug}.${ext}
  let combined = identifier ? `${identifier}_${titleSlug}` : titleSlug;
  if (combined.length > 180) {
    combined = combined.slice(0, 180).replace(/_+$/, '');
  }
  return `${combined}.${ext}`;
}

/**
 * Builds a contextual, descriptive filename that reflects the document title
 * in lowercase snake_case format (e.g., document.title.toLowerCase().replace(/\s+/g, '_')).
 */
export function buildContextualFilename(
  prefix: string,
  title?: string,
  docNumberOrInfo?: string,
  dateOrInfo?: string,
  extension: string = 'pdf',
  watermarkOrStatus?: string
): string {
  const cleanTitle = (title || 'dokumen')
    .toLowerCase()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_\u00C0-\u017F-]+/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '') || 'dokumen';

  const ext = extension.replace(/^\./, '');

  if (prefix) {
    const cleanPrefix = prefix
      .toLowerCase()
      .replace(/[\\/:*?"<>|]+/g, '')
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/_{2,}/g, '_')
      .replace(/^_+|_+$/g, '');
    let result = `${cleanPrefix}_${cleanTitle}`;
    if (result.length > 180) {
      result = result.slice(0, 180).replace(/_+$/, '');
    }
    return `${result}.${ext}`;
  }

  let result = cleanTitle;
  if (result.length > 180) {
    result = result.slice(0, 180).replace(/_+$/, '');
  }
  return `${result}.${ext}`;
}

/**
 * Automatically format the downloaded filename based on document title and documentNumber/timestamp:
 * e.g., ${documentNumber}_${title_slug}.docx
 * Cleans unsafe filesystem characters while preserving alphanumeric text and underscores.
 */
export function formatFilenameFromDocTitle(
  titleOrDoc?: string | Partial<LegalDocument>,
  extension: string = 'docx',
  fallback: string = 'dokumen',
  documentType: DocumentExportType = 'legal'
): string {
  if (typeof titleOrDoc === 'object' && titleOrDoc !== null) {
    return generateOrganizedFilename(titleOrDoc, extension, documentType);
  }
  return generateOrganizedFilename(
    { title: titleOrDoc || fallback },
    extension,
    documentType
  );
}

export function exportToPdf(
  doc: LegalDocument,
  optionsOrType?: PdfExportOptions | DocumentExportType
): void {
  const options: PdfExportOptions =
    typeof optionsOrType === 'string'
      ? { documentType: optionsOrType }
      : optionsOrType || {};

  const docType: DocumentExportType =
    options.documentType ||
    (doc.category?.toLowerCase().includes('proposal') ||
    doc.category?.toLowerCase().includes('tender')
      ? 'business'
      : 'legal');

  // Automatically set filename based on ${documentNumber}_${title_slug}.pdf (or timestamp fallback)
  const filename = generateOrganizedFilename(doc, 'pdf', docType, {
    includeTimestamp: options.includeTimestamp,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginLeft = 22;
  const marginRight = 20;
  const marginTop = 22;
  const marginBottom = 24;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const centerX = pageWidth / 2;

  let cursorY = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
      cursorY = marginTop;
    }
  };

  const writeWrappedParagraph = (
    text: string,
    options?: {
      fontSize?: number;
      fontStyle?: 'normal' | 'bold' | 'italic' | 'bolditalic';
      indentLeft?: number;
      lineHeightMm?: number;
      spacingAfterMm?: number;
      align?: 'left' | 'center' | 'right';
    }
  ) => {
    const fontSize = options?.fontSize ?? 11;
    const fontStyle = options?.fontStyle ?? 'normal';
    const indentLeft = options?.indentLeft ?? 0;
    const lineHeightMm = options?.lineHeightMm ?? 5.2;
    const spacingAfterMm = options?.spacingAfterMm ?? 3;
    const align = options?.align ?? 'left';

    pdf.setFont('times', fontStyle);
    pdf.setFontSize(fontSize);

    const availableWidth = contentWidth - indentLeft;
    const lines: string[] = pdf.splitTextToSize(text || '', availableWidth);

    lines.forEach((line: string) => {
      ensureSpace(lineHeightMm);
      if (align === 'center') {
        pdf.text(line, centerX, cursorY, { align: 'center' });
      } else if (align === 'right') {
        pdf.text(line, pageWidth - marginRight, cursorY, { align: 'right' });
      } else {
        pdf.text(line, marginLeft + indentLeft, cursorY);
      }
      cursorY += lineHeightMm;
    });

    cursorY += spacingAfterMm;
  };

  // 1. Document Header / Title Block
  writeWrappedParagraph(doc.title.toUpperCase(), {
    fontSize: 13.5,
    fontStyle: 'bold',
    align: 'center',
    lineHeightMm: 6,
    spacingAfterMm: 1.5,
  });

  if (doc.subtitle) {
    writeWrappedParagraph(doc.subtitle, {
      fontSize: 10.5,
      fontStyle: 'normal',
      align: 'center',
      lineHeightMm: 4.8,
      spacingAfterMm: 1.5,
    });
  }

  writeWrappedParagraph(`Nomor: ${doc.documentNumber}`, {
    fontSize: 10.5,
    fontStyle: 'bold',
    align: 'center',
    lineHeightMm: 4.8,
    spacingAfterMm: 3,
  });

  // Formal Double Rule
  pdf.setDrawColor(24, 24, 27);
  pdf.setLineWidth(0.5);
  pdf.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
  cursorY += 1.2;
  pdf.setLineWidth(0.2);
  pdf.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
  cursorY += 6;

  // 2. Opening Komparisi
  writeWrappedParagraph(doc.openingText, {
    fontSize: 11,
    fontStyle: 'normal',
    lineHeightMm: 5.2,
    spacingAfterMm: 4,
  });

  // 3. Party One & Party Two Blocks
  const renderPartyBlock = (indexLabel: string, party: LegalDocument['partyOne']) => {
    ensureSpace(24);
    writeWrappedParagraph(`${indexLabel}. ${party.name} (${party.role})`, {
      fontSize: 11,
      fontStyle: 'bold',
      indentLeft: 5,
      lineHeightMm: 5,
      spacingAfterMm: 1,
    });
    writeWrappedParagraph(`Diwakili oleh: ${party.representative} | Kedudukan: ${party.address}`, {
      fontSize: 10,
      fontStyle: 'italic',
      indentLeft: 5,
      lineHeightMm: 4.6,
      spacingAfterMm: 1.5,
    });
    writeWrappedParagraph(party.description, {
      fontSize: 10.5,
      fontStyle: 'normal',
      indentLeft: 5,
      lineHeightMm: 5,
      spacingAfterMm: 4,
    });
  };

  renderPartyBlock('I', doc.partyOne);
  renderPartyBlock('II', doc.partyTwo);

  // 4. Recitals / Premis
  writeWrappedParagraph('Para Pihak terlebih dahulu menerangkan hal-hal sebagai berikut:', {
    fontSize: 11,
    fontStyle: 'bold',
    lineHeightMm: 5.2,
    spacingAfterMm: 2.5,
  });

  doc.recitals.forEach((recital, idx) => {
    writeWrappedParagraph(`${idx + 1}. ${recital}`, {
      fontSize: 11,
      fontStyle: 'normal',
      indentLeft: 4,
      lineHeightMm: 5.2,
      spacingAfterMm: 2.5,
    });
  });

  cursorY += 1.5;
  writeWrappedParagraph(
    'Berdasarkan pertimbangan tersebut di atas, Para Pihak sepakat untuk mengikatkan diri dalam Perjanjian ini dengan ketentuan dan syarat-syarat sebagai berikut:',
    {
      fontSize: 11,
      fontStyle: 'italic',
      lineHeightMm: 5.2,
      spacingAfterMm: 5,
    }
  );

  // 5. Clauses (Pasal-Pasal / Bagian KHUSUS & SURAT TUGAS)
  doc.clauses.forEach((clause) => {
    if (clause.number.toUpperCase() === 'SURAT TUGAS') {
      pdf.addPage();
      cursorY = marginTop;
    } else {
      ensureSpace(22);
    }

    writeWrappedParagraph(clause.number.toUpperCase(), {
      fontSize: 11.5,
      fontStyle: 'bold',
      align: 'center',
      lineHeightMm: 5.2,
      spacingAfterMm: 0.8,
    });

    writeWrappedParagraph(clause.title.toUpperCase(), {
      fontSize: 11.5,
      fontStyle: 'bold',
      align: 'center',
      lineHeightMm: 5.2,
      spacingAfterMm: 3,
    });

    clause.content.forEach((ayat) => {
      writeWrappedParagraph(ayat, {
        fontSize: 11,
        fontStyle: 'normal',
        lineHeightMm: 5.2,
        spacingAfterMm: 2.5,
      });
    });

    cursorY += 2.5;
  });

  // 6. Closing & Signature Execution Block
  ensureSpace(65);
  pdf.setDrawColor(180, 175, 165);
  pdf.setLineWidth(0.25);
  pdf.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
  cursorY += 5;

  writeWrappedParagraph(doc.closingText, {
    fontSize: 11,
    fontStyle: 'normal',
    lineHeightMm: 5.2,
    spacingAfterMm: 5,
  });

  writeWrappedParagraph(`${doc.signingLocation}, ${doc.effectiveDate}`, {
    fontSize: 11,
    fontStyle: 'bold',
    align: 'right',
    lineHeightMm: 5.2,
    spacingAfterMm: 6,
  });

  // 2-Column Formal Signature Box (Strictly Bounded Columns to Guarantee Zero Overlap)
  const colGap = 16;
  const colWidth = (contentWidth - colGap) / 2;
  const safeTextWidth = colWidth - 4;
  const colLeftX = marginLeft;
  const colRightX = marginLeft + colWidth + colGap;
  const colLeftCenter = colLeftX + colWidth / 2;
  const colRightCenter = colRightX + colWidth / 2;

  const p1RoleTitle = (
    doc.partyOne.role ||
    (docType === 'business' ? 'PENGUSUL PROPOSAL / PENYEDIA' : 'PIHAK PERTAMA')
  ).toUpperCase();
  const p2RoleTitle = (
    doc.partyTwo.role ||
    (docType === 'business' ? 'PEMBERI KERJA / PANITIA TENDER' : 'PIHAK KEDUA')
  ).toUpperCase();

  pdf.setFont('times', 'bold');
  pdf.setFontSize(9);
  const p1RoleLines: string[] = pdf.splitTextToSize(p1RoleTitle, safeTextWidth);
  const p2RoleLines: string[] = pdf.splitTextToSize(p2RoleTitle, safeTextWidth);
  const roleLinesCount = Math.max(p1RoleLines.length, p2RoleLines.length);
  const roleLineHeight = 4.2;
  const roleHeight = roleLinesCount * roleLineHeight;

  pdf.setFont('times', 'normal');
  pdf.setFontSize(9);
  const p1NameLines: string[] = pdf.splitTextToSize(doc.partyOne.name, safeTextWidth);
  const p2NameLines: string[] = pdf.splitTextToSize(doc.partyTwo.name, safeTextWidth);
  const nameLinesCount = Math.max(p1NameLines.length, p2NameLines.length);
  const nameLineHeight = 4.0;
  const nameHeight = nameLinesCount * nameLineHeight;

  const stampBoxHeight = 18;

  pdf.setFont('times', 'bold');
  pdf.setFontSize(9.5);
  const p1RepLines: string[] = pdf.splitTextToSize(doc.partyOne.representative, safeTextWidth);
  const p2RepLines: string[] = pdf.splitTextToSize(doc.partyTwo.representative, safeTextWidth);
  const repLinesCount = Math.max(p1RepLines.length, p2RepLines.length);
  const repLineHeight = 4.2;
  const repHeight = repLinesCount * repLineHeight;

  const totalSigHeight = roleHeight + nameHeight + stampBoxHeight + repHeight + 14;
  ensureSpace(totalSigHeight + 32);

  const sigStartY = cursorY;

  // 1. Render Roles Centered within Respective Columns (Line-by-line to guarantee zero horizontal collision)
  pdf.setFont('times', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(24, 24, 27);
  p1RoleLines.forEach((line: string, i: number) => {
    pdf.text(line, colLeftCenter, sigStartY + i * roleLineHeight, { align: 'center' });
  });
  p2RoleLines.forEach((line: string, i: number) => {
    pdf.text(line, colRightCenter, sigStartY + i * roleLineHeight, { align: 'center' });
  });

  // 2. Render Party Names Centered within Respective Columns
  const nameStartY = sigStartY + roleHeight + 3;
  pdf.setFont('times', 'normal');
  pdf.setFontSize(9);
  p1NameLines.forEach((line: string, i: number) => {
    pdf.text(line, colLeftCenter, nameStartY + i * nameLineHeight, { align: 'center' });
  });
  p2NameLines.forEach((line: string, i: number) => {
    pdf.text(line, colRightCenter, nameStartY + i * nameLineHeight, { align: 'center' });
  });

  // 3. Stamp / Materai Box Area
  const stampStartY = nameStartY + nameHeight + 3.5;
  if (docType === 'legal') {
    pdf.setDrawColor(160, 155, 145);
    pdf.setLineWidth(0.2);
    pdf.rect(colLeftCenter - 16, stampStartY, 32, 10.5);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(110, 105, 95);
    pdf.text('Materai Rp10.000', colLeftCenter, stampStartY + 6.5, { align: 'center' });
    pdf.setTextColor(24, 24, 27);
  } else {
    // Business Proposal / Tender Stamp Marks
    pdf.setDrawColor(180, 180, 180);
    pdf.setLineWidth(0.2);
    pdf.rect(colLeftCenter - 22, stampStartY, 44, 10.5);
    pdf.rect(colRightCenter - 22, stampStartY, 44, 10.5);
    pdf.setFont('times', 'italic');
    pdf.setFontSize(7);
    pdf.setTextColor(120, 115, 105);
    pdf.text('[ Cap Perusahaan & Tanda Tangan ]', colLeftCenter, stampStartY + 6.5, {
      align: 'center',
    });
    pdf.text('[ Verifikasi Penerimaan Proposal ]', colRightCenter, stampStartY + 6.5, {
      align: 'center',
    });
    pdf.setTextColor(24, 24, 27);
  }

  // 4. Representative Signatories
  const repStartY = stampStartY + stampBoxHeight;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(9.5);
  p1RepLines.forEach((line: string, i: number) => {
    pdf.text(line, colLeftCenter, repStartY + i * repLineHeight, { align: 'center' });
  });
  p2RepLines.forEach((line: string, i: number) => {
    pdf.text(line, colRightCenter, repStartY + i * repLineHeight, { align: 'center' });
  });

  // Underline beneath representatives
  pdf.setDrawColor(24, 24, 27);
  pdf.setLineWidth(0.3);
  const lineY = repStartY + (repLinesCount - 1) * repLineHeight + 1.6;
  pdf.line(colLeftCenter - 26, lineY, colLeftCenter + 26, lineY);
  pdf.line(colRightCenter - 26, lineY, colRightCenter + 26, lineY);

  cursorY = lineY + 7;

  // 7. Non-Overlapping Digital Verification & Online QR Code Card
  const qrSectionHeight = 28;
  if (cursorY + qrSectionHeight > pageHeight - marginBottom) {
    pdf.addPage();
    cursorY = marginTop;
  }

  const shareId = doc.shareId || `share-${doc.id}`;
  const shareUrl = `${window.location.origin}${window.location.pathname}?share=${encodeURIComponent(
    shareId
  )}`;

  const cardX = marginLeft;
  const cardY = cursorY;
  const cardWidth = contentWidth;
  const cardHeight = 25.5;
  const qrBoxSizeMm = 19;

  // Subtle Card Frame with Navy Accent
  pdf.setFillColor(250, 249, 246);
  pdf.setDrawColor(214, 208, 196);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(cardX, cardY, cardWidth, cardHeight, 1.5, 1.5, 'FD');

  pdf.setFillColor(30, 58, 138);
  pdf.rect(cardX, cardY, cardWidth, 1.2, 'F');

  // Left Text Area (Strictly Bounded to Prevent Overlapping with QR Box on the Right)
  const maxTextAreaWidth = cardWidth - qrBoxSizeMm - 14;

  pdf.setFont('times', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(30, 58, 138);
  pdf.text('VERIFIKASI KEASLIAN DOKUMEN & INTEGRITAS DIGITAL', cardX + 3.5, cardY + 5.5);

  pdf.setFont('times', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor(87, 83, 78);
  pdf.text(
    `Nomor Dokumen: ${doc.documentNumber} | Sesuai UU ITE No. 1/2024 & Standar KUHPerdata`,
    cardX + 3.5,
    cardY + 10.2
  );

  pdf.setTextColor(30, 58, 138);
  pdf.setFont('times', 'italic');
  const urlLines = pdf.splitTextToSize(shareUrl, maxTextAreaWidth);
  pdf.text(urlLines.slice(0, 1), cardX + 3.5, cardY + 14.8);

  pdf.setFont('times', 'bold');
  pdf.setFontSize(7);
  pdf.setTextColor(4, 120, 87);
  pdf.text(
    '● SIAP DITANDATANGANI · PINDAI DENGAN KAMERA SMARTPHONE UNTUK VERIFIKASI ASLI',
    cardX + 3.5,
    cardY + 19.8
  );
  pdf.setTextColor(24, 24, 27);

  // Right Scannable QR Matrix
  const qrX = cardX + cardWidth - qrBoxSizeMm - 3.5;
  const qrY = cardY + 3;

  try {
    const qr = QRCode.create(shareUrl, { errorCorrectionLevel: 'M' });
    const modCount = qr.modules.size;
    const cellMm = qrBoxSizeMm / modCount;

    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(214, 208, 196);
    pdf.setLineWidth(0.2);
    pdf.rect(qrX, qrY, qrBoxSizeMm, qrBoxSizeMm, 'FD');

    pdf.setFillColor(24, 24, 27);
    for (let r = 0; r < modCount; r++) {
      for (let c = 0; c < modCount; c++) {
        if (qr.modules.get(r, c)) {
          pdf.rect(
            qrX + c * cellMm,
            qrY + r * cellMm,
            cellMm + 0.04,
            cellMm + 0.04,
            'F'
          );
        }
      }
    }

    // Centered 'KS' Emblem
    const logoSizeMm = qrBoxSizeMm * 0.26;
    const logoX = qrX + (qrBoxSizeMm - logoSizeMm) / 2;
    const logoY = qrY + (qrBoxSizeMm - logoSizeMm) / 2;
    pdf.setFillColor(30, 58, 138);
    pdf.rect(logoX, logoY, logoSizeMm, logoSizeMm, 'F');
    pdf.setFont('times', 'bold');
    pdf.setFontSize(5.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text('KS', qrX + qrBoxSizeMm / 2, qrY + qrBoxSizeMm / 2 + 0.7, { align: 'center' });
  } catch {
    // fallback if QR generation fails
  }

  cursorY = cardY + cardHeight + 4;

  // 8. OPTIONAL: Comment Thread Appendix (Lampiran Catatan Review & Masukan Pihak Ketiga)
  const commentsToInclude: ClauseComment[] =
    options?.comments || doc.comments || [];

  if (options?.includeCommentsAppendix && commentsToInclude.length > 0) {
    pdf.addPage();
    cursorY = marginTop;

    // Header Lampiran
    pdf.setFillColor(30, 58, 138);
    pdf.rect(marginLeft, cursorY, contentWidth, 10, 'F');
    pdf.setFont('times', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(255, 255, 255);
    pdf.text(
      'LAMPIRAN: TATA KELOLA REVIEW & THREAD KOMENTAR DOKUMEN',
      centerX,
      cursorY + 6.8,
      { align: 'center' }
    );
    cursorY += 14;

    pdf.setFont('times', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(87, 83, 78);
    pdf.text(
      `Lampiran Resmi untuk: ${doc.title} (${doc.documentNumber})`,
      marginLeft,
      cursorY
    );
    cursorY += 4.5;

    const openCount = commentsToInclude.filter((c) => c.status !== 'Diselesaikan').length;
    const resolvedCount = commentsToInclude.filter((c) => c.status === 'Diselesaikan').length;

    pdf.text(
      `Total Masukan: ${commentsToInclude.length} Catatan (${resolvedCount} Diselesaikan, ${openCount} Terbuka) | Arsip Tinjauan Pihak Ketiga`,
      marginLeft,
      cursorY
    );
    cursorY += 6;

    // Summary Metric Pills
    pdf.setDrawColor(214, 208, 196);
    pdf.setLineWidth(0.2);
    pdf.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
    cursorY += 5;

    // Group comments by clause
    const commentsByClause: Record<string, ClauseComment[]> = {};
    commentsToInclude.forEach((c) => {
      const key = `${c.clauseNumber} - ${c.clauseTitle}`;
      if (!commentsByClause[key]) commentsByClause[key] = [];
      commentsByClause[key].push(c);
    });

    Object.entries(commentsByClause).forEach(([clauseTitleKey, clComments]) => {
      ensureSpace(26);

      // Clause Section Header
      pdf.setFillColor(242, 239, 233);
      pdf.setDrawColor(214, 208, 196);
      pdf.setLineWidth(0.25);
      pdf.rect(marginLeft, cursorY, contentWidth, 7, 'FD');

      pdf.setFont('times', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(30, 58, 138);
      pdf.text(`📌 ${clauseTitleKey.toUpperCase()} (${clComments.length} Masukan)`, marginLeft + 3, cursorY + 4.8);
      cursorY += 9;

      clComments.forEach((comment, cIdx) => {
        ensureSpace(22);

        const isResolved = comment.status === 'Diselesaikan';
        const commentBoxX = marginLeft + 3;
        const commentBoxWidth = contentWidth - 6;

        // Card container for comment
        pdf.setFillColor(isResolved ? 240 : 254, isResolved ? 253 : 243, isResolved ? 244 : 199);
        pdf.setDrawColor(isResolved ? 110 : 245, isResolved ? 231 : 158, isResolved ? 183 : 11);
        pdf.setLineWidth(0.2);

        const cardStartY = cursorY;
        pdf.rect(commentBoxX, cardStartY, commentBoxWidth, 2, 'F'); // Top accent

        // Comment Author & Meta Header
        pdf.setFont('times', 'bold');
        pdf.setFontSize(8.5);
        pdf.setTextColor(24, 24, 27);
        const authorLine = `${cIdx + 1}. ${comment.authorName} (${comment.authorRole})`;
        pdf.text(authorLine, commentBoxX + 2, cursorY + 4.5);

        // Status Badge
        pdf.setFont('times', 'bold');
        pdf.setFontSize(7.5);
        if (isResolved) {
          pdf.setTextColor(4, 120, 87);
          pdf.text('✓ DISLESAIKAN', pageWidth - marginRight - 5, cursorY + 4.5, { align: 'right' });
        } else {
          pdf.setTextColor(180, 83, 9);
          pdf.text('● TERBUKA', pageWidth - marginRight - 5, cursorY + 4.5, { align: 'right' });
        }

        // Timestamp
        pdf.setFont('times', 'italic');
        pdf.setFontSize(7.5);
        pdf.setTextColor(120, 115, 105);
        pdf.text(comment.timestamp || 'Tercatat dalam sesi review', commentBoxX + 2, cursorY + 8.5);
        cursorY += 10.5;

        // Comment Body
        pdf.setFont('times', 'normal');
        pdf.setFontSize(8.5);
        pdf.setTextColor(39, 39, 42);
        const commentLines: string[] = pdf.splitTextToSize(comment.commentText, commentBoxWidth - 4);
        commentLines.forEach((cline) => {
          ensureSpace(4.2);
          pdf.text(cline, commentBoxX + 2, cursorY);
          cursorY += 4.2;
        });

        // Proposed Alternative Wording (if present)
        if (comment.proposedAlternative) {
          cursorY += 1.5;
          ensureSpace(12);
          pdf.setFont('times', 'bold');
          pdf.setFontSize(7.5);
          pdf.setTextColor(30, 58, 138);
          pdf.text('Usulan Redaksi Tandingan dari Reviewer:', commentBoxX + 2, cursorY);
          cursorY += 3.8;

          pdf.setFont('times', 'italic');
          pdf.setFontSize(8);
          pdf.setTextColor(50, 50, 50);
          const altLines: string[] = pdf.splitTextToSize(
            `"${comment.proposedAlternative}"`,
            commentBoxWidth - 6
          );
          altLines.forEach((aline) => {
            ensureSpace(3.8);
            pdf.text(aline, commentBoxX + 4, cursorY);
            cursorY += 3.8;
          });
        }

        // Thread Replies (if present)
        if (Array.isArray(comment.replies) && comment.replies.length > 0) {
          comment.replies.forEach((rep) => {
            cursorY += 1.5;
            ensureSpace(10);
            pdf.setFont('times', 'bold');
            pdf.setFontSize(7.5);
            pdf.setTextColor(24, 24, 27);
            pdf.text(`↳ Balasan oleh ${rep.authorName} (${rep.authorRole}):`, commentBoxX + 6, cursorY);
            cursorY += 3.5;

            pdf.setFont('times', 'normal');
            pdf.setFontSize(8);
            pdf.setTextColor(70, 70, 70);
            const repLines: string[] = pdf.splitTextToSize(rep.replyText, commentBoxWidth - 10);
            repLines.forEach((rline) => {
              ensureSpace(3.6);
              pdf.text(rline, commentBoxX + 8, cursorY);
              cursorY += 3.6;
            });
          });
        }

        cursorY += 4;
      });

      cursorY += 3;
    });
  }

  // 9. Page Numbers, Running Footer & Optional Diagonal Watermark on All Pages
  const totalPages = pdf.getNumberOfPages();
  const wmEnabled = Boolean(options?.watermarkEnabled);
  const wmText = (options?.watermarkText || 'DRAFT').trim().toUpperCase();

  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);

    if (wmEnabled && wmText) {
      pdf.saveGraphicsState();
      try {
        const GStateCtor = (pdf as any).GState;
        if (GStateCtor) {
          pdf.setGState(new GStateCtor({ opacity: 0.13 }));
          pdf.setTextColor(30, 58, 138);
        } else {
          pdf.setTextColor(224, 220, 212);
        }
      } catch {
        pdf.setTextColor(224, 220, 212);
      }
      pdf.setFont('times', 'bold');
      const fontSize = wmText.length > 14 ? 42 : 54;
      pdf.setFontSize(fontSize);
      pdf.text(wmText, pageWidth / 2, pageHeight / 2 + 12, {
        align: 'center',
        angle: 45,
      });
      pdf.restoreGraphicsState();
      pdf.setTextColor(0, 0, 0);
    }

    pdf.setDrawColor(210, 205, 195);
    pdf.setLineWidth(0.2);
    pdf.line(marginLeft, pageHeight - 15, pageWidth - marginRight, pageHeight - 15);

    pdf.setFont('times', 'italic');
    pdf.setFontSize(8.5);
    pdf.setTextColor(90, 90, 90);
    const runningFooterText =
      docType === 'business'
        ? `Proposal Bisnis & Spesifikasi Tender — ${doc.title} (${doc.documentNumber})`
        : `Dokumen Hukum Resmi — ${doc.title} (${doc.documentNumber})`;
    pdf.text(runningFooterText, marginLeft, pageHeight - 10.5);
    pdf.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginRight, pageHeight - 10.5, {
      align: 'right',
    });
    pdf.setTextColor(0, 0, 0);
  }

  pdf.save(filename);
}

function renderRiskPieChartDataUrl(
  kritisCount: number,
  perhatianCount: number,
  standarCount: number
): string | null {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background card
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#E5E0D8';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);

    const total = Math.max(1, kritisCount + perhatianCount + standarCount);
    const slices = [
      { label: 'Risiko Kritis (Tinggi)', value: kritisCount, color: '#B91C1C' },
      { label: 'Risiko Perhatian (Sedang)', value: perhatianCount, color: '#D97706' },
      { label: 'Risiko Standar (Aman)', value: standarCount, color: '#15803D' },
    ];

    const centerX = 185;
    const centerY = 160;
    const outerRadius = 110;
    const innerRadius = 60;

    let currentAngle = -Math.PI / 2;

    slices.forEach((slice) => {
      if (slice.value <= 0) return;
      const sliceAngle = (slice.value / total) * (Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, outerRadius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();

      // White separator stroke
      ctx.strokeStyle = '#FAF9F6';
      ctx.lineWidth = 4;
      ctx.stroke();

      currentAngle += sliceAngle;
    });

    // Inner donut cutout
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF9F6';
    ctx.fill();

    // Center text inside donut
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(kritisCount + perhatianCount + standarCount), centerX, centerY - 10);

    ctx.fillStyle = '#57534E';
    ctx.font = '600 15px sans-serif';
    ctx.fillText('TOTAL PASAL', centerX, centerY + 20);

    // Right-hand Legend & Breakdown Table on Canvas
    ctx.textAlign = 'left';
    ctx.fillStyle = '#18181B';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('DISTRIBUSI TINGKAT RISIKO PASAL', 360, 58);

    ctx.fillStyle = '#57534E';
    ctx.font = '16px sans-serif';
    ctx.fillText(
      'Proporsi profil risiko hukum dari seluruh klausul dalam dokumen aktif:',
      360,
      88
    );

    slices.forEach((slice, idx) => {
      const rowY = 138 + idx * 54;
      const pct = Math.round((slice.value / total) * 100);

      // Color swatch
      ctx.fillStyle = slice.color;
      ctx.fillRect(360, rowY - 14, 22, 22);

      // Label
      ctx.fillStyle = '#18181B';
      ctx.font = 'bold 19px sans-serif';
      ctx.fillText(slice.label, 396, rowY);

      // Progress bar background
      ctx.fillStyle = '#E5E0D8';
      ctx.fillRect(670, rowY - 11, 160, 16);

      // Progress bar fill
      ctx.fillStyle = slice.color;
      ctx.fillRect(670, rowY - 11, Math.max(4, (160 * pct) / 100), 16);

      // Count & Percentage
      ctx.fillStyle = '#18181B';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`${slice.value} Pasal (${pct}%)`, 845, rowY);
    });

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export interface AuditSummaryExportOptions {
  selectedClauseIds?: string[];
  includeClauseContent?: boolean;
}

export function exportAuditSummaryToPdf(
  doc: LegalDocument,
  options?: AuditSummaryExportOptions
): void {
  const selectedIds = options?.selectedClauseIds;
  const auditedClauses =
    Array.isArray(selectedIds) && selectedIds.length > 0
      ? doc.clauses.filter((c) => selectedIds.includes(c.id))
      : doc.clauses;
  const auditedDoc: LegalDocument = {
    ...doc,
    clauses: auditedClauses,
  };
  const isCustomSelection = auditedClauses.length < doc.clauses.length;

  const filename = buildContextualFilename(
    'Audit_Kepatuhan_Hukum',
    doc.title,
    doc.documentNumber,
    doc.effectiveDate,
    'pdf',
    isCustomSelection ? 'Kustom' : undefined
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginLeft = 20;
  const marginRight = 20;
  const marginTop = 20;
  const marginBottom = 22;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const centerX = pageWidth / 2;

  let cursorY = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
      cursorY = marginTop;
    }
  };

  // 1. Executive Header Banner
  pdf.setFont('times', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(30, 58, 138);
  pdf.text('LEGAL COMPLIANCE & RISK AUDIT SUMMARY', centerX, cursorY, { align: 'center' });
  cursorY += 6;

  pdf.setFont('times', 'normal');
  pdf.setFontSize(10.5);
  pdf.setTextColor(87, 83, 78);
  pdf.text(
    isCustomSelection
      ? `Laporan Eksekutif Audit Kepatuhan Hukum — Kustomisasi ${auditedClauses.length} dari ${doc.clauses.length} Pasal Terpilih`
      : 'Laporan Eksekutif Audit Kepatuhan Hukum, Grafik Risiko Pasal & Rekomendasi Mitigasi',
    centerX,
    cursorY,
    { align: 'center' }
  );
  cursorY += 4;

  // Double rule
  pdf.setDrawColor(30, 58, 138);
  pdf.setLineWidth(0.5);
  pdf.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
  cursorY += 1.2;
  pdf.setLineWidth(0.2);
  pdf.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
  cursorY += 6;

  // 2. Audited Contract Metadata Block
  pdf.setFillColor(247, 245, 240);
  pdf.setDrawColor(214, 208, 196);
  pdf.rect(marginLeft, cursorY, contentWidth, 33, 'FD');

  pdf.setTextColor(24, 24, 27);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(11);
  const titleLines = pdf.splitTextToSize(doc.title.toUpperCase(), contentWidth - 8);
  pdf.text(titleLines[0] || doc.title, marginLeft + 4, cursorY + 6);

  pdf.setFont('times', 'normal');
  pdf.setFontSize(9.5);
  pdf.text(
    `Nomor Dokumen: ${doc.documentNumber}   |   Kategori: ${doc.category}   |   Yurisdiksi: ${doc.jurisdiction}`,
    marginLeft + 4,
    cursorY + 12.5
  );
  pdf.text(
    `Pihak Pertama: ${doc.partyOne.name} (${doc.partyOne.role})`,
    marginLeft + 4,
    cursorY + 18.5
  );
  pdf.text(
    `Pihak Kedua: ${doc.partyTwo.name} (${doc.partyTwo.role})   |   Tanggal: ${doc.effectiveDate}`,
    marginLeft + 4,
    cursorY + 24
  );
  pdf.setFont('times', 'bold');
  pdf.setTextColor(30, 58, 138);
  pdf.text(
    `Cakupan Pasal Audit: ${auditedClauses.length} dari ${doc.clauses.length} Pasal (${auditedClauses.map((c) => c.number).join(', ')})`,
    marginLeft + 4,
    cursorY + 29.5
  );

  cursorY += 39;

  // 3. Visual Pie Chart of Clause Risk Levels
  let kritisCount = 0;
  let perhatianCount = 0;
  let standarCount = 0;

  auditedClauses.forEach((c) => {
    const level = (c.riskLevel || '').toLowerCase();
    if (level.includes('kritis')) {
      kritisCount++;
    } else if (level.includes('perhatian')) {
      perhatianCount++;
    } else {
      standarCount++;
    }
  });

  pdf.setFont('times', 'bold');
  pdf.setFontSize(11.5);
  pdf.setTextColor(24, 24, 27);
  pdf.text('I. RINGKASAN VISUAL TINGKAT RISIKO PASAL (PIE CHART)', marginLeft, cursorY);
  cursorY += 4;

  const pieChartDataUrl = renderRiskPieChartDataUrl(kritisCount, perhatianCount, standarCount);
  if (pieChartDataUrl) {
    ensureSpace(58);
    pdf.addImage(pieChartDataUrl, 'PNG', marginLeft, cursorY, contentWidth, 54.4);
    cursorY += 60;
  } else {
    cursorY += 3;
    pdf.setFont('times', 'normal');
    pdf.setFontSize(10.5);
    pdf.text(
      `Total Pasal Terpilih: ${auditedClauses.length}  |  Risiko Kritis: ${kritisCount}  |  Risiko Perhatian: ${perhatianCount}  |  Risiko Standar: ${standarCount}`,
      marginLeft,
      cursorY
    );
    cursorY += 8;
  }

  // 4. Clause-by-Clause Risk Matrix
  ensureSpace(20);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(11.5);
  pdf.setTextColor(24, 24, 27);
  pdf.text(
    `II. MATRIKS KEPATUHAN & PROFIL RISIKO PER PASAL (${auditedClauses.length} PASAL TERPILIH)`,
    marginLeft,
    cursorY
  );
  cursorY += 5;

  auditedClauses.forEach((clause) => {
    ensureSpace(14);
    const riskLower = (clause.riskLevel || '').toLowerCase();

    // Subtle left indicator bar color
    if (riskLower.includes('kritis')) {
      pdf.setFillColor(185, 28, 28);
    } else if (riskLower.includes('perhatian')) {
      pdf.setFillColor(217, 119, 6);
    } else {
      pdf.setFillColor(21, 128, 61);
    }
    pdf.rect(marginLeft, cursorY - 3.5, 2, 9.5, 'F');

    pdf.setFont('times', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(24, 24, 27);
    pdf.text(`${clause.number} — ${clause.title}`, marginLeft + 4.5, cursorY);

    pdf.setFont('times', 'bold');
    pdf.setFontSize(9.5);
    if (riskLower.includes('kritis')) {
      pdf.setTextColor(185, 28, 28);
    } else if (riskLower.includes('perhatian')) {
      pdf.setTextColor(180, 83, 9);
    } else {
      pdf.setTextColor(21, 128, 61);
    }
    pdf.text(
      `Risiko: ${clause.riskLevel.toUpperCase()}`,
      pageWidth - marginRight,
      cursorY,
      { align: 'right' }
    );

    cursorY += 4.5;
    pdf.setFont('times', 'italic');
    pdf.setFontSize(9);
    pdf.setTextColor(87, 83, 78);
    pdf.text(`Dasar Hukum: ${clause.legalBasis}`, marginLeft + 4.5, cursorY);
    cursorY += 6;

    if (options?.includeClauseContent) {
      pdf.setFont('times', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(39, 39, 42);
      clause.content.forEach((ayatText) => {
        const ayatLines: string[] = pdf.splitTextToSize(ayatText, contentWidth - 8);
        ensureSpace(ayatLines.length * 4.4 + 2);
        ayatLines.forEach((line: string) => {
          pdf.text(line, marginLeft + 4.5, cursorY);
          cursorY += 4.4;
        });
      });
      cursorY += 2;
    }
  });

  cursorY += 3;

  // 5. Audit Findings & Stakeholder Recommendations
  ensureSpace(24);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(11.5);
  pdf.setTextColor(24, 24, 27);
  pdf.text('III. TEMUAN AUDIT HUKUM & REKOMENDASI MITIGASI PEMANGKU KEPENTINGAN', marginLeft, cursorY);
  cursorY += 6;

  doc.auditNotes.forEach((note, idx) => {
    const recLines: string[] = pdf.splitTextToSize(note.recommendation || '', contentWidth - 10);
    const boxHeight = 14 + recLines.length * 4.8;
    ensureSpace(boxHeight + 4);

    pdf.setFillColor(250, 249, 246);
    pdf.setDrawColor(214, 208, 196);
    pdf.rect(marginLeft, cursorY - 4, contentWidth, boxHeight, 'FD');

    pdf.setFont('times', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(24, 24, 27);
    pdf.text(`${idx + 1}. ${note.title}`, marginLeft + 4, cursorY + 1.5);

    const isSafe = (note.severity || '').toLowerCase().includes('aman');
    if (isSafe) {
      pdf.setTextColor(21, 128, 61);
    } else {
      pdf.setTextColor(180, 83, 9);
    }
    pdf.setFontSize(9.5);
    pdf.text(`Status: ${note.severity}`, pageWidth - marginRight - 4, cursorY + 1.5, {
      align: 'right',
    });

    cursorY += 7;
    pdf.setFont('times', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(39, 39, 42);
    recLines.forEach((line: string) => {
      pdf.text(line, marginLeft + 4, cursorY);
      cursorY += 4.8;
    });

    cursorY += 5;
  });

  // 6. Smart Checklist for Stakeholder Verification
  const smartChecklist = generateSmartChecklistForDocument(auditedDoc);
  if (smartChecklist.length > 0) {
    ensureSpace(24);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(11.5);
    pdf.setTextColor(24, 24, 27);
    pdf.text('IV. SMART CHECKLIST VERIFIKASI & MITIGASI RISIKO PRA-TANDA TANGAN', marginLeft, cursorY);
    cursorY += 6;

    smartChecklist.forEach((chk) => {
      const taskLines: string[] = pdf.splitTextToSize(`[ ] ${chk.task} (${chk.targetLocation})`, contentWidth - 6);
      const reasonLines: string[] = pdf.splitTextToSize(`     Catatan: ${chk.reason}`, contentWidth - 6);
      ensureSpace((taskLines.length + reasonLines.length) * 4.8 + 4);

      pdf.setFont('times', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(24, 24, 27);
      taskLines.forEach((l: string) => {
        pdf.text(l, marginLeft + 2, cursorY);
        cursorY += 4.6;
      });

      pdf.setFont('times', 'italic');
      pdf.setFontSize(9.2);
      pdf.setTextColor(87, 83, 78);
      reasonLines.forEach((l: string) => {
        pdf.text(l, marginLeft + 2, cursorY);
        cursorY += 4.4;
      });

      cursorY += 2.5;
    });
  }

  // 7. Running Footer & Page Numbers
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(210, 205, 195);
    pdf.setLineWidth(0.2);
    pdf.line(marginLeft, pageHeight - 14, pageWidth - marginRight, pageHeight - 14);

    pdf.setFont('times', 'italic');
    pdf.setFontSize(8.5);
    pdf.setTextColor(90, 90, 90);
    pdf.text(
      `Legal Compliance Summary — ${doc.title} (${doc.documentNumber})`,
      marginLeft,
      pageHeight - 9.5
    );
    pdf.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginRight, pageHeight - 9.5, {
      align: 'right',
    });
    pdf.setTextColor(0, 0, 0);
  }

  pdf.save(filename);
}

export function formatDocumentAsPlainText(doc: LegalDocument): string {
  const lines: string[] = [];
  lines.push(doc.title.toUpperCase());
  if (doc.subtitle) lines.push(doc.subtitle);
  lines.push(`Nomor: ${doc.documentNumber}`);
  lines.push('====================================================================');
  lines.push('');
  lines.push(doc.openingText);
  lines.push('');
  lines.push(`I. ${doc.partyOne.name}`);
  lines.push(`   Peran       : ${doc.partyOne.role}`);
  lines.push(`   Diwakili    : ${doc.partyOne.representative}`);
  lines.push(`   Alamat      : ${doc.partyOne.address}`);
  lines.push(`   ${doc.partyOne.description}`);
  lines.push('');
  lines.push(`II. ${doc.partyTwo.name}`);
  lines.push(`   Peran       : ${doc.partyTwo.role}`);
  lines.push(`   Diwakili    : ${doc.partyTwo.representative}`);
  lines.push(`   Alamat      : ${doc.partyTwo.address}`);
  lines.push(`   ${doc.partyTwo.description}`);
  lines.push('');
  lines.push('PREMIS / PERTIMBANGAN:');
  doc.recitals.forEach((recital, idx) => {
    lines.push(`${idx + 1}. ${recital}`);
  });
  lines.push('');
  lines.push('Berdasarkan hal-hal tersebut di atas, Para Pihak sepakat mengatur ketentuan sebagai berikut:');
  lines.push('');

  doc.clauses.forEach((clause) => {
    lines.push('--------------------------------------------------------------------');
    lines.push(`${clause.number.toUpperCase()}`);
    lines.push(`${clause.title.toUpperCase()}`);
    lines.push('');
    clause.content.forEach((paragraph) => {
      lines.push(paragraph);
      lines.push('');
    });
  });

  lines.push('--------------------------------------------------------------------');
  lines.push('PENUTUP');
  lines.push(doc.closingText);
  lines.push('');
  lines.push(`${doc.signingLocation}, ${doc.effectiveDate}`);
  lines.push('');
  lines.push(`PIHAK PERTAMA                              PIHAK KEDUA`);
  lines.push(`${doc.partyOne.name.padEnd(42, ' ')} ${doc.partyTwo.name}`);
  lines.push('');
  lines.push('[ Materai Rp10.000 ]');
  lines.push('');
  lines.push(`${doc.partyOne.representative.padEnd(42, ' ')} ${doc.partyTwo.representative}`);

  return lines.join('\n');
}

export function exportToWordDoc(
  doc: LegalDocument,
  documentTypeOrOptions?: DocumentExportType | WordExportOptions
): void {
  const options: WordExportOptions =
    typeof documentTypeOrOptions === 'string'
      ? { documentType: documentTypeOrOptions }
      : documentTypeOrOptions || {};

  const docType: DocumentExportType =
    options.documentType ||
    (doc.category?.toLowerCase().includes('proposal') ||
    doc.category?.toLowerCase().includes('tender')
      ? 'business'
      : 'legal');

  // Automatically set downloaded file name based on ${documentNumber}_${title_slug}.docx (or timestamp fallback)
  const filename = generateOrganizedFilename(doc, 'docx', docType, {
    includeTimestamp: options.includeTimestamp,
  });

  const isBusiness = docType === 'business';

  const htmlContent = `
<html xmlns:o='urn:schemas-microsoft-com:office:office'
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>${doc.title}</title>
  <style>
    @page Section1 {
      size: 595.3pt 841.9pt;
      margin: 72.0pt 72.0pt 72.0pt 72.0pt;
    }
    div.Section1 { page: Section1; }
    body {
      font-family: ${isBusiness ? '"Calibri", "Segoe UI", Arial, sans-serif' : '"Times New Roman", Georgia, serif'};
      font-size: 11.5pt;
      line-height: 1.5;
      color: #000000;
    }
    .classification-banner {
      text-align: center;
      margin-bottom: 12pt;
      padding: 6pt 10pt;
      background-color: ${isBusiness ? '#f0fdf4' : '#eff6ff'};
      border: 1pt solid ${isBusiness ? '#86efac' : '#bfdbfe'};
      color: ${isBusiness ? '#166534' : '#1e3a8a'};
      font-size: 9.5pt;
      font-weight: bold;
      letter-spacing: 0.5pt;
      text-transform: uppercase;
    }
    h1 {
      font-size: 14pt;
      font-weight: bold;
      text-align: center;
      text-transform: uppercase;
      margin-bottom: 4pt;
      color: ${isBusiness ? '#0f172a' : '#000000'};
    }
    .doc-number {
      text-align: center;
      font-size: 11pt;
      font-weight: bold;
      margin-bottom: 18pt;
      color: ${isBusiness ? '#1e3a8a' : '#18181b'};
    }
    p {
      text-align: justify;
      margin-top: 0pt;
      margin-bottom: 8pt;
    }
    .party-box {
      margin-left: 18pt;
      margin-bottom: 12pt;
      padding: 6pt;
      border-left: 2pt solid ${isBusiness ? '#10b981' : '#1e3a8a'};
      background-color: #fafaf9;
    }
    .clause-header {
      text-align: center;
      font-weight: bold;
      text-transform: uppercase;
      margin-top: 16pt;
      margin-bottom: 6pt;
      color: ${isBusiness ? '#1e3a8a' : '#000000'};
    }
    table.sig-table {
      width: 100%;
      margin-top: 28pt;
      border-collapse: collapse;
    }
    table.sig-table td {
      width: 50%;
      vertical-align: top;
      text-align: center;
      padding: 8pt;
    }
  </style>
</head>
<body>
  <div class="Section1">
    <div class="classification-banner">
      ${
        isBusiness
          ? 'DOKUMEN RESMI PROPOSAL BISNIS &amp; PENAWARAN TENDER KOMERSIAL (LPSE / B2B)'
          : 'DOKUMEN HUKUM &amp; KONTRAK PERJANJIAN RESMI REPUBLIK INDONESIA'
      }
    </div>

    <h1>${doc.title}</h1>
    <div class="doc-number">${doc.documentNumber}</div>

    <p>${doc.openingText}</p>

    <div class="party-box">
      <p><strong>1. ${doc.partyOne.name}</strong><br/>
      Peran / Kedudukan: ${doc.partyOne.role || (isBusiness ? 'PENGUSUL / VENDOR' : 'PIHAK PERTAMA')}<br/>
      Alamat / Domisili: ${doc.partyOne.address}<br/>
      Diwakili oleh: ${doc.partyOne.representative}<br/>
      ${doc.partyOne.description}</p>
    </div>

    <div class="party-box">
      <p><strong>2. ${doc.partyTwo.name}</strong><br/>
      Peran / Kedudukan: ${doc.partyTwo.role || (isBusiness ? 'PEMBERI TUGAS / KLIEN' : 'PIHAK KEDUA')}<br/>
      Alamat / Domisili: ${doc.partyTwo.address}<br/>
      Diwakili oleh: ${doc.partyTwo.representative}<br/>
      ${doc.partyTwo.description}</p>
    </div>

    <p>Para Pihak terlebih dahulu menerangkan hal-hal sebagai berikut:</p>
    ${doc.recitals.map((r) => `<p>${r}</p>`).join('\n')}

    <p>Berdasarkan pertimbangan tersebut di atas, Para Pihak sepakat untuk mengatur ketentuan sebagai berikut:</p>

    ${doc.clauses
      .map(
        (c) => `
      <div class="clause-header">
        ${c.number}<br/>
        ${c.title}
      </div>
      ${c.content.map((p) => `<p>${p.replace(/\n/g, '<br/>')}</p>`).join('\n')}
    `
      )
      .join('\n')}

    <p style="margin-top: 16pt;">${doc.closingText}</p>
    <p style="text-align: right; margin-top: 12pt;">${doc.signingLocation}, ${doc.effectiveDate}</p>

    <table class="sig-table">
      <tr>
        <td>
          <strong>${isBusiness ? (doc.partyOne.role || 'PENGUSUL PROPOSAL / VENDOR') : 'PIHAK PERTAMA'}</strong><br/>
          ${doc.partyOne.name}
          <br/><br/><br/><br/>
          ${
            !isBusiness
              ? '<span style="font-size: 9pt; color: #555555;">[ Materai Rp10.000 ]</span>'
              : '<span style="font-size: 9pt; color: #555555;">[ Cap Perusahaan &amp; Tanda Tangan ]</span>'
          }
          <br/><br/><br/>
          <strong><u>${doc.partyOne.representative}</u></strong>
        </td>
        <td>
          <strong>${isBusiness ? (doc.partyTwo.role || 'PEMBERI TUGAS / KLIEN') : 'PIHAK KEDUA'}</strong><br/>
          ${doc.partyTwo.name}
          <br/><br/><br/><br/>
          <span style="font-size: 9pt; color: #555555;">${isBusiness ? '[ Verifikasi Penerimaan ]' : ''}</span>
          <br/><br/><br/>
          <strong><u>${doc.partyTwo.representative}</u></strong>
        </td>
      </tr>
    </table>
  </div>
</body>
</html>`;

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function applyVariableReplacement(
  doc: LegalDocument,
  oldValue: string,
  newValue: string
): LegalDocument {
  if (!oldValue || oldValue === newValue) return doc;

  const replaceStr = (str: string) => (str ? str.split(oldValue).join(newValue) : str);

  return {
    ...doc,
    updatedAt: 'Baru saja diperbarui',
    title: replaceStr(doc.title),
    subtitle: replaceStr(doc.subtitle),
    documentNumber: replaceStr(doc.documentNumber),
    jurisdiction: replaceStr(doc.jurisdiction),
    effectiveDate: replaceStr(doc.effectiveDate),
    openingText: replaceStr(doc.openingText),
    partyOne: {
      name: replaceStr(doc.partyOne.name),
      role: replaceStr(doc.partyOne.role),
      representative: replaceStr(doc.partyOne.representative),
      address: replaceStr(doc.partyOne.address),
      description: replaceStr(doc.partyOne.description),
    },
    partyTwo: {
      name: replaceStr(doc.partyTwo.name),
      role: replaceStr(doc.partyTwo.role),
      representative: replaceStr(doc.partyTwo.representative),
      address: replaceStr(doc.partyTwo.address),
      description: replaceStr(doc.partyTwo.description),
    },
    recitals: doc.recitals.map(replaceStr),
    clauses: doc.clauses.map((c) => ({
      ...c,
      title: replaceStr(c.title),
      content: c.content.map(replaceStr),
    })),
    closingText: replaceStr(doc.closingText),
    signingLocation: replaceStr(doc.signingLocation),
  };
}

export interface ClientLegalMemoData {
  memoNumber: string;
  recipient: string;
  sender: string;
  date: string;
  subject: string;
  executiveSummary: string;
  transactionParameters: { label: string; value: string }[];
  riskSummary: {
    totalClauses: number;
    kritisCount: number;
    perhatianCount: number;
    standarCount: number;
    overallAssessment: string;
  };
  crucialClientPoints: {
    title: string;
    clauseRef: string;
    legalBasis: string;
    riskLevel: string;
    clientImpact: string;
  }[];
  comprehensiveScanFindings: ReturnType<typeof runComprehensiveRiskScan>;
  actionRecommendations: {
    priority: string;
    action: string;
    rationale: string;
  }[];
}

export function buildClientLegalMemoData(doc: LegalDocument): ClientLegalMemoData {
  let kritisCount = 0;
  let perhatianCount = 0;
  let standarCount = 0;

  doc.clauses.forEach((c) => {
    const level = (c.riskLevel || '').toLowerCase();
    if (level.includes('kritis')) kritisCount++;
    else if (level.includes('perhatian')) perhatianCount++;
    else standarCount++;
  });

  const overallAssessment =
    kritisCount >= 2
      ? `Draf kontrak memiliki ${kritisCount} pasal berisiko Kritis dan ${perhatianCount} pasal berisiko Perhatian yang memuat konsekuensi finansial/hukum langsung dan memerlukan persetujuan prinsip klien sebelum penandatanganan.`
      : kritisCount === 1
      ? `Draf kontrak secara umum terstruktur dengan baik namun memuat 1 pasal berisiko Kritis serta ${perhatianCount} pasal berisiko Perhatian yang perlu diverifikasi pemenuhan syaratnya.`
      : `Struktur klausul didominasi ketentuan normatif dan seimbang (${standarCount} pasal Standar, ${perhatianCount} pasal Perhatian) sesuai prinsip Pasal 1320 & 1338 KUHPerdata.`;

  const crucialClientPoints = doc.clauses.map((c) => {
    const firstAyat = (c.content[0] || '').replace(/^\(\d+\)\s*|\d+\.\d+\.\s*/, '');
    return {
      title: c.title,
      clauseRef: c.number,
      legalBasis: c.legalBasis,
      riskLevel: c.riskLevel,
      clientImpact:
        firstAyat.length > 220 ? `${firstAyat.slice(0, 220)}...` : firstAyat,
    };
  });

  const scanFindings = runComprehensiveRiskScan(doc);
  const checklist = generateSmartChecklistForDocument(doc);

  const actionRecommendations = [
    ...doc.auditNotes.map((n) => ({
      priority: n.severity,
      action: n.title,
      rationale: n.recommendation,
    })),
    ...checklist.slice(0, 4).map((chk) => ({
      priority: `Prioritas ${chk.priority}`,
      action: chk.task,
      rationale: chk.reason,
    })),
  ];

  return {
    memoNumber: `MEMO/${doc.documentNumber.replace(/^No\.\s*/i, '')}`,
    recipient: `Manajemen Eksekutif / ${doc.partyOne.name} & ${doc.partyTwo.name}`,
    sender: 'Tim Penasihat Hukum & Audit Kontrak (Klausa Studio Legal Advisory)',
    date: doc.effectiveDate,
    subject: `Memorandum Telaah Hukum, Analisis Risiko & Poin Krusial Klien atas ${doc.title}`,
    executiveSummary: `Memorandum Hukum (Legal Memo) ini disusun sebagai bahan presentasi dan pengambilan keputusan bagi Klien sehubungan dengan rencana penandatanganan "${doc.title}" (${doc.documentNumber}) antara ${doc.partyOne.name} (${doc.partyOne.role}) dan ${doc.partyTwo.name} (${doc.partyTwo.role}) yang tunduk pada ${doc.jurisdiction}. Dokumen ini terdiri atas ${doc.clauses.length} Pasal yang mengatur ruang lingkup perikatan, mekanisme komersial, alokasi risiko hukum, serta penyelesaian sengketa.`,
    transactionParameters: [
      { label: 'Pihak Pertama', value: `${doc.partyOne.name} (Diwakili: ${doc.partyOne.representative})` },
      { label: 'Pihak Kedua', value: `${doc.partyTwo.name} (Diwakili: ${doc.partyTwo.representative})` },
      { label: 'Kategori & Yurisdiksi', value: `${doc.category} · ${doc.jurisdiction}` },
      ...doc.variables.map((v) => ({ label: v.key, value: v.value })),
    ],
    riskSummary: {
      totalClauses: doc.clauses.length,
      kritisCount,
      perhatianCount,
      standarCount,
      overallAssessment,
    },
    crucialClientPoints,
    comprehensiveScanFindings: scanFindings,
    actionRecommendations,
  };
}

export function exportLegalMemoToPdf(doc: LegalDocument): void {
  const memo = buildClientLegalMemoData(doc);
  const filename = buildContextualFilename(
    'Legal_Memo_Eksekutif',
    doc.title,
    doc.documentNumber,
    memo.date,
    'pdf'
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginLeft = 20;
  const marginRight = 20;
  const marginTop = 20;
  const marginBottom = 22;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const centerX = pageWidth / 2;

  let cursorY = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
      cursorY = marginTop;
    }
  };

  // 1. Formal Law Firm Memorandum Header
  pdf.setFont('times', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(30, 58, 138);
  pdf.text('MEMORANDUM HUKUM EKSEKUTIF (LEGAL MEMO)', centerX, cursorY, {
    align: 'center',
  });
  cursorY += 5.5;

  pdf.setFont('times', 'italic');
  pdf.setFontSize(9.5);
  pdf.setTextColor(87, 83, 78);
  pdf.text(
    'RAHASIA & ISTIMEWA (ATTORNEY-CLIENT PRIVILEGED) — DOKUMEN SIAP PRESENTASI KLIEN',
    centerX,
    cursorY,
    { align: 'center' }
  );
  cursorY += 4.5;

  // Header Memo Metadata Table
  pdf.setFillColor(247, 245, 240);
  pdf.setDrawColor(30, 58, 138);
  pdf.setLineWidth(0.4);
  pdf.rect(marginLeft, cursorY, contentWidth, 31, 'FD');

  pdf.setTextColor(24, 24, 27);
  pdf.setFontSize(9.5);

  const metaRows = [
    ['KEPADA (TO)', `: ${memo.recipient}`],
    ['DARI (FROM)', `: ${memo.sender}`],
    ['TANGGAL & REF', `: ${memo.date}   |   No. Memo: ${memo.memoNumber}`],
    ['PERIHAL', `: ${memo.subject}`],
  ];

  let metaY = cursorY + 6;
  metaRows.forEach(([label, val]) => {
    pdf.setFont('times', 'bold');
    pdf.text(label, marginLeft + 4, metaY);
    pdf.setFont('times', 'normal');
    const wrapped = pdf.splitTextToSize(val, contentWidth - 40);
    pdf.text(wrapped[0] || val, marginLeft + 36, metaY);
    metaY += 6.5;
  });

  cursorY += 37;

  // Section I: Ringkasan Eksekutif Draf & Struktur Transaksi
  pdf.setFont('times', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(30, 58, 138);
  pdf.text('I. RINGKASAN EKSEKUTIF DRAF & PARAMETER TRANSAKSI', marginLeft, cursorY);
  cursorY += 5;

  pdf.setFont('times', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(24, 24, 27);
  const execLines: string[] = pdf.splitTextToSize(memo.executiveSummary, contentWidth);
  execLines.forEach((l: string) => {
    ensureSpace(5);
    pdf.text(l, marginLeft, cursorY);
    cursorY += 4.8;
  });
  cursorY += 2;

  memo.transactionParameters.slice(0, 6).forEach((param) => {
    ensureSpace(6);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(9.5);
    pdf.text(`• ${param.label}:`, marginLeft + 2, cursorY);
    pdf.setFont('times', 'normal');
    const valLines: string[] = pdf.splitTextToSize(param.value, contentWidth - 52);
    pdf.text(valLines[0] || param.value, marginLeft + 50, cursorY);
    cursorY += 5;
  });
  cursorY += 4;

  // Section II: Analisis Risiko Komprehensif
  ensureSpace(28);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(30, 58, 138);
  pdf.text('II. ANALISIS PROFIL RISIKO HUKUM', marginLeft, cursorY);
  cursorY += 5;

  const pieDataUrl = renderRiskPieChartDataUrl(
    memo.riskSummary.kritisCount,
    memo.riskSummary.perhatianCount,
    memo.riskSummary.standarCount
  );
  if (pieDataUrl) {
    ensureSpace(54);
    pdf.addImage(pieDataUrl, 'PNG', marginLeft, cursorY, contentWidth, 51);
    cursorY += 55;
  }

  pdf.setFont('times', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(24, 24, 27);
  const assessLines: string[] = pdf.splitTextToSize(
    memo.riskSummary.overallAssessment,
    contentWidth
  );
  assessLines.forEach((l: string) => {
    ensureSpace(5);
    pdf.text(l, marginLeft, cursorY);
    cursorY += 4.8;
  });
  cursorY += 4;

  // Section III: Poin-Poin Krusial yang Perlu Diperhatikan Klien
  ensureSpace(22);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(30, 58, 138);
  pdf.text('III. POIN-POIN KRUSIAL PER PASAL YANG WAJIB DIPERHATIKAN KLIEN', marginLeft, cursorY);
  cursorY += 5.5;

  memo.crucialClientPoints.forEach((pt) => {
    const impactLines: string[] = pdf.splitTextToSize(pt.clientImpact, contentWidth - 8);
    const needed = 12 + impactLines.length * 4.5;
    ensureSpace(needed);

    pdf.setFont('times', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(24, 24, 27);
    pdf.text(
      `${pt.clauseRef} — ${pt.title} [Risiko: ${pt.riskLevel} | ${pt.legalBasis}]`,
      marginLeft,
      cursorY
    );
    cursorY += 4.5;

    pdf.setFont('times', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(55, 53, 47);
    impactLines.forEach((l: string) => {
      pdf.text(l, marginLeft + 4, cursorY);
      cursorY += 4.4;
    });
    cursorY += 2.5;
  });

  // Section IV: Hasil Scan Inkonsistensi Terminologi & Konflik Klausul
  if (memo.comprehensiveScanFindings.length > 0) {
    ensureSpace(22);
    cursorY += 2;
    pdf.setFont('times', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(30, 58, 138);
    pdf.text(
      'IV. TEMUAN SCAN INKONSISTENSI TERMINOLOGI & KONFLIK ANTAR-PASAL',
      marginLeft,
      cursorY
    );
    cursorY += 5.5;

    memo.comprehensiveScanFindings.forEach((f, idx) => {
      const descLines: string[] = pdf.splitTextToSize(f.description, contentWidth - 6);
      const recLines: string[] = pdf.splitTextToSize(
        `Rekomendasi: ${f.recommendation}`,
        contentWidth - 6
      );
      ensureSpace((descLines.length + recLines.length) * 4.5 + 10);

      pdf.setFont('times', 'bold');
      pdf.setFontSize(9.8);
      pdf.setTextColor(185, 28, 28);
      pdf.text(
        `${idx + 1}. [${f.type}] ${f.title} (${f.involvedClauses.join(', ')})`,
        marginLeft,
        cursorY
      );
      cursorY += 4.5;

      pdf.setFont('times', 'normal');
      pdf.setFontSize(9.5);
      pdf.setTextColor(24, 24, 27);
      descLines.forEach((l: string) => {
        pdf.text(l, marginLeft + 4, cursorY);
        cursorY += 4.4;
      });

      pdf.setFont('times', 'italic');
      pdf.setTextColor(87, 83, 78);
      recLines.forEach((l: string) => {
        pdf.text(l, marginLeft + 4, cursorY);
        cursorY += 4.4;
      });
      cursorY += 2.5;
    });
  }

  // Section V: Rekomendasi Mitigasi & Tindak Lanjut Klien
  ensureSpace(22);
  cursorY += 2;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(30, 58, 138);
  pdf.text('V. REKOMENDASI TINDAK LANJUT & MITIGASI BAGI KLIEN', marginLeft, cursorY);
  cursorY += 5.5;

  memo.actionRecommendations.forEach((rec, i) => {
    const rLines: string[] = pdf.splitTextToSize(rec.rationale, contentWidth - 6);
    ensureSpace(rLines.length * 4.5 + 9);

    pdf.setFont('times', 'bold');
    pdf.setFontSize(9.8);
    pdf.setTextColor(24, 24, 27);
    pdf.text(`${i + 1}. ${rec.action} [${rec.priority}]`, marginLeft, cursorY);
    cursorY += 4.5;

    pdf.setFont('times', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(55, 53, 47);
    rLines.forEach((l: string) => {
      pdf.text(l, marginLeft + 4, cursorY);
      cursorY += 4.4;
    });
    cursorY += 2;
  });

  // Footer page numbering
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(210, 205, 195);
    pdf.setLineWidth(0.2);
    pdf.line(marginLeft, pageHeight - 14, pageWidth - marginRight, pageHeight - 14);
    pdf.setFont('times', 'italic');
    pdf.setFontSize(8.5);
    pdf.setTextColor(90, 90, 90);
    pdf.text(
      `Legal Memo Eksekutif — ${doc.title} (${memo.memoNumber})`,
      marginLeft,
      pageHeight - 9.5
    );
    pdf.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginRight, pageHeight - 9.5, {
      align: 'right',
    });
  }

  pdf.save(filename);
}

export function exportLegalMemoToWord(doc: LegalDocument): void {
  const memo = buildClientLegalMemoData(doc);
  const filename = buildContextualFilename(
    'Legal_Memo_Eksekutif',
    doc.title,
    doc.documentNumber,
    memo.date,
    'doc'
  );

  const htmlContent = `
<html xmlns:o='urn:schemas-microsoft-com:office:office'
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>Legal Memo - ${doc.title}</title>
  <style>
    body { font-family: "Times New Roman", Georgia, serif; font-size: 11pt; line-height: 1.5; color: #18181B; }
    h1 { font-size: 15pt; color: #1E3A8A; text-align: center; text-transform: uppercase; margin-bottom: 2pt; }
    h2 { font-size: 12pt; color: #1E3A8A; border-bottom: 1pt solid #D6D0C4; padding-bottom: 3pt; margin-top: 16pt; }
    .sub { text-align: center; font-size: 9.5pt; font-style: italic; color: #57534E; margin-bottom: 14pt; }
    table.meta { width: 100%; border-collapse: collapse; background: #F7F5F0; border: 1pt solid #1E3A8A; margin-bottom: 16pt; }
    table.meta td { padding: 5pt 8pt; font-size: 10pt; vertical-align: top; }
    .box { border: 1pt solid #D6D0C4; padding: 8pt; margin-bottom: 8pt; background: #FAF9F6; }
  </style>
</head>
<body>
  <h1>MEMORANDUM HUKUM EKSEKUTIF (LEGAL MEMO)</h1>
  <div class="sub">RAHASIA & ISTIMEWA (ATTORNEY-CLIENT PRIVILEGED) — DOKUMEN SIAP PRESENTASI KLIEN</div>
  <table class="meta">
    <tr><td width="22%"><strong>KEPADA (TO)</strong></td><td>: ${memo.recipient}</td></tr>
    <tr><td><strong>DARI (FROM)</strong></td><td>: ${memo.sender}</td></tr>
    <tr><td><strong>TANGGAL & REF</strong></td><td>: ${memo.date} | No. Memo: ${memo.memoNumber}</td></tr>
    <tr><td><strong>PERIHAL</strong></td><td>: <strong>${memo.subject}</strong></td></tr>
  </table>

  <h2>I. RINGKASAN EKSEKUTIF DRAF & PARAMETER TRANSAKSI</h2>
  <p>${memo.executiveSummary}</p>
  <ul>
    ${memo.transactionParameters.map((p) => `<li><strong>${p.label}:</strong> ${p.value}</li>`).join('')}
  </ul>

  <h2>II. ANALISIS PROFIL RISIKO HUKUM</h2>
  <p><strong>Distribusi Risiko Pasal:</strong> Total ${memo.riskSummary.totalClauses} Pasal (${memo.riskSummary.kritisCount} Risiko Kritis · ${memo.riskSummary.perhatianCount} Risiko Perhatian · ${memo.riskSummary.standarCount} Risiko Standar)</p>
  <p>${memo.riskSummary.overallAssessment}</p>

  <h2>III. POIN-POIN KRUSIAL PER PASAL YANG WAJIB DIPERHATIKAN KLIEN</h2>
  ${memo.crucialClientPoints
    .map(
      (pt) => `
    <div class="box">
      <strong>${pt.clauseRef} — ${pt.title}</strong> (Risiko: ${pt.riskLevel} · Dasar Hukum: ${pt.legalBasis})<br/>
      <span>${pt.clientImpact}</span>
    </div>`
    )
    .join('')}

  <h2>IV. TEMUAN SCAN INKONSISTENSI TERMINOLOGI & KONFLIK ANTAR-PASAL</h2>
  ${memo.comprehensiveScanFindings
    .map(
      (f) => `
    <div class="box">
      <strong>[${f.type} — ${f.severity}] ${f.title}</strong> (Melibatkan: ${f.involvedClauses.join(', ')})<br/>
      <span>${f.description}</span><br/>
      <em>Rekomendasi Harmonisasi: ${f.recommendation}</em>
    </div>`
    )
    .join('')}

  <h2>V. REKOMENDASI TINDAK LANJUT & MITIGASI BAGI KLIEN</h2>
  <ol>
    ${memo.actionRecommendations
      .map(
        (r) => `<li><strong>${r.action} (${r.priority}):</strong> ${r.rationale}</li>`
      )
      .join('')}
  </ol>
</body>
</html>`;

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export all clause comments within a document as a CSV file for external record-keeping.
 */
export function exportCommentsToCsv(
  doc: LegalDocument,
  overrideComments?: ClauseComment[]
): void {
  const filename = buildContextualFilename(
    'Daftar_Komentar_Klausul',
    doc.title,
    doc.documentNumber,
    doc.effectiveDate,
    'csv'
  );

  const comments = overrideComments || doc.comments || [];
  const escapeCsvCell = (val: string | undefined): string => {
    const str = String(val ?? '').replace(/\r?\n/g, ' ');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const headers = [
    'No',
    'ID Komentar',
    'Judul Dokumen',
    'Nomor Dokumen',
    'Nomor Pasal',
    'Judul Pasal',
    'Nama Pemberi Komentar',
    'Peran / Jabatan',
    'Status Penyelesaian',
    'Waktu Komentar',
    'Isi Komentar / Catatan Hukum',
    'Usulan Redaksi Alternatif',
  ];

  const rows = comments.map((c, idx) => [
    String(idx + 1),
    escapeCsvCell(c.id),
    escapeCsvCell(doc.title),
    escapeCsvCell(doc.documentNumber),
    escapeCsvCell(c.clauseNumber),
    escapeCsvCell(c.clauseTitle),
    escapeCsvCell(c.authorName),
    escapeCsvCell(c.authorRole),
    escapeCsvCell(c.status),
    escapeCsvCell(c.timestamp),
    escapeCsvCell(c.commentText),
    escapeCsvCell(c.proposedAlternative || '-'),
  ]);

  const csvString = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob(['\uFEFF', csvString], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export all clause comments within a document as a formal PDF file for external record-keeping.
 */
export function exportCommentsToPdf(
  doc: LegalDocument,
  overrideComments?: ClauseComment[]
): void {
  const filename = buildContextualFilename(
    'Rekaman_Komentar_Klausul',
    doc.title,
    doc.documentNumber,
    doc.effectiveDate,
    'pdf'
  );

  const comments = overrideComments || doc.comments || [];
  const openCount = comments.filter((c) => c.status !== 'Diselesaikan').length;
  const resolvedCount = comments.length - openCount;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginLeft = 20;
  const marginRight = 20;
  const marginTop = 20;
  const marginBottom = 20;
  const contentWidth = pageWidth - marginLeft - marginRight;

  let cursorY = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
      cursorY = marginTop;
    }
  };

  pdf.setFillColor(30, 58, 138);
  pdf.rect(marginLeft, cursorY, contentWidth, 2, 'F');
  cursorY += 8;

  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.setTextColor(24, 24, 27);
  pdf.text(
    'REKAPITULASI KOMENTAR & TINJAUAN KLAUSUL DOKUMEN',
    pageWidth / 2,
    cursorY,
    { align: 'center' }
  );
  cursorY += 5.5;

  pdf.setFont('times', 'italic');
  pdf.setFontSize(9.5);
  pdf.setTextColor(87, 83, 78);
  pdf.text(
    'Log Audit Eksternal Komentar Klausul — Klausa Studio Legal Workbench',
    pageWidth / 2,
    cursorY,
    { align: 'center' }
  );
  cursorY += 7;

  // Document Metadata Box
  pdf.setFillColor(247, 245, 240);
  pdf.setDrawColor(214, 208, 196);
  pdf.rect(marginLeft, cursorY, contentWidth, 24, 'FD');

  pdf.setFont('times', 'bold');
  pdf.setFontSize(10);
  pdf.setTextColor(24, 24, 27);
  pdf.text(`Judul Dokumen: ${doc.title}`, marginLeft + 4, cursorY + 6);

  pdf.setFont('times', 'normal');
  pdf.setFontSize(9.5);
  pdf.text(
    `Nomor Dokumen: ${doc.documentNumber}   |   Kategori: ${doc.category}`,
    marginLeft + 4,
    cursorY + 12
  );
  pdf.text(
    `Total Komentar: ${comments.length}   |   Terbuka: ${openCount}   |   Diselesaikan: ${resolvedCount}`,
    marginLeft + 4,
    cursorY + 18
  );
  cursorY += 31;

  if (comments.length === 0) {
    pdf.setFont('times', 'italic');
    pdf.setFontSize(10.5);
    pdf.setTextColor(87, 83, 78);
    pdf.text('Tidak terdapat catatan komentar pada dokumen ini.', marginLeft, cursorY);
  } else {
    comments.forEach((c, idx) => {
      const commentLines: string[] = pdf.splitTextToSize(
        `Komentar: ${c.commentText}`,
        contentWidth - 10
      );
      const altLines: string[] = c.proposedAlternative
        ? pdf.splitTextToSize(
            `Usulan Redaksi Alternatif: ${c.proposedAlternative}`,
            contentWidth - 10
          )
        : [];

      const boxHeight =
        18 +
        commentLines.length * 4.6 +
        (altLines.length > 0 ? altLines.length * 4.6 + 4 : 0);

      ensureSpace(boxHeight + 5);

      pdf.setFillColor(250, 249, 246);
      pdf.setDrawColor(214, 208, 196);
      pdf.rect(marginLeft, cursorY, contentWidth, boxHeight, 'FD');

      pdf.setFont('times', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(30, 58, 138);
      pdf.text(
        `${idx + 1}. ${c.clauseNumber} — ${c.clauseTitle}`,
        marginLeft + 4,
        cursorY + 6
      );

      const isResolved = c.status === 'Diselesaikan';
      if (isResolved) {
        pdf.setTextColor(21, 128, 61);
      } else {
        pdf.setTextColor(180, 83, 9);
      }
      pdf.setFontSize(9.5);
      pdf.text(
        `Status: ${c.status.toUpperCase()}`,
        pageWidth - marginRight - 4,
        cursorY + 6,
        { align: 'right' }
      );

      pdf.setFont('times', 'italic');
      pdf.setFontSize(9);
      pdf.setTextColor(87, 83, 78);
      pdf.text(
        `Oleh: ${c.authorName} (${c.authorRole}) · Waktu: ${c.timestamp}`,
        marginLeft + 4,
        cursorY + 11.5
      );

      let innerY = cursorY + 17;
      pdf.setFont('times', 'normal');
      pdf.setFontSize(9.5);
      pdf.setTextColor(24, 24, 27);
      commentLines.forEach((line: string) => {
        pdf.text(line, marginLeft + 4, innerY);
        innerY += 4.6;
      });

      if (altLines.length > 0) {
        innerY += 1.5;
        pdf.setFont('times', 'italic');
        pdf.setTextColor(30, 58, 138);
        altLines.forEach((line: string) => {
          pdf.text(line, marginLeft + 4, innerY);
          innerY += 4.6;
        });
      }

      cursorY += boxHeight + 4;
    });
  }

  pdf.save(filename);
}

export function exportAuditEvolutionToPdf(
  doc: LegalDocument,
  events: AuditEvolutionEvent[]
): void {
  const filename = buildContextualFilename(
    'Audit_Evolusi_Klausul',
    doc.title,
    doc.documentNumber,
    doc.effectiveDate,
    'pdf'
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginLeft = 20;
  const marginRight = 20;
  const marginTop = 20;
  const marginBottom = 22;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const centerX = pageWidth / 2;

  let cursorY = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
      cursorY = marginTop;
    }
  };

  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.setTextColor(30, 58, 138);
  pdf.text('AUDIT EVOLUTION LOG & CLIENT LEGAL JUSTIFICATION', centerX, cursorY, {
    align: 'center',
  });
  cursorY += 5.5;

  pdf.setFont('times', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(87, 83, 78);
  pdf.text(
    'Linimasa Perubahan Tingkat Risiko, Modifikasi Klausul & Argumen Justifikasi Hukum untuk Klien',
    centerX,
    cursorY,
    { align: 'center' }
  );
  cursorY += 4;

  pdf.setDrawColor(30, 58, 138);
  pdf.setLineWidth(0.4);
  pdf.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
  cursorY += 6;

  // Document info box
  pdf.setFillColor(247, 245, 240);
  pdf.setDrawColor(214, 208, 196);
  pdf.rect(marginLeft, cursorY, contentWidth, 24, 'FD');

  pdf.setTextColor(24, 24, 27);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(10.5);
  const titleLines = pdf.splitTextToSize(doc.title.toUpperCase(), contentWidth - 8);
  pdf.text(titleLines[0] || doc.title, marginLeft + 4, cursorY + 6);

  pdf.setFont('times', 'normal');
  pdf.setFontSize(9.5);
  pdf.text(
    `Nomor: ${doc.documentNumber}  |  Kategori: ${doc.category}  |  Total Catatan Evolusi: ${events.length} Perubahan`,
    marginLeft + 4,
    cursorY + 12.5
  );
  pdf.text(
    `Para Pihak: ${doc.partyOne.name} (${doc.partyOne.role}) & ${doc.partyTwo.name} (${doc.partyTwo.role})`,
    marginLeft + 4,
    cursorY + 18.5
  );

  cursorY += 30;

  events.forEach((ev, idx) => {
    const summaryLines = pdf.splitTextToSize(
      `Perubahan: ${ev.changeSummary}`,
      contentWidth - 8
    );
    const justLines = pdf.splitTextToSize(
      `Justifikasi Klien: ${ev.clientJustification}`,
      contentWidth - 8
    );
    const boxHeight = 16 + summaryLines.length * 4.5 + justLines.length * 4.5 + 4;

    ensureSpace(boxHeight + 6);

    pdf.setFillColor(250, 249, 246);
    pdf.setDrawColor(214, 208, 196);
    pdf.rect(marginLeft, cursorY, contentWidth, boxHeight, 'FD');

    pdf.setFont('times', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(30, 58, 138);
    pdf.text(
      `${idx + 1}. ${ev.clauseNumber} — ${ev.clauseTitle} (${ev.versionFromLabel} -> ${ev.versionToLabel})`,
      marginLeft + 4,
      cursorY + 6
    );

    const riskTransition = ev.previousRiskLevel
      ? `Risiko: ${ev.previousRiskLevel} -> ${ev.newRiskLevel}`
      : `Risiko: ${ev.newRiskLevel}`;
    pdf.setFontSize(9.5);
    pdf.setTextColor(24, 24, 27);
    pdf.text(riskTransition, pageWidth - marginRight - 4, cursorY + 6, {
      align: 'right',
    });

    pdf.setFont('times', 'italic');
    pdf.setFontSize(9);
    pdf.setTextColor(87, 83, 78);
    pdf.text(
      `Waktu: ${ev.timestamp}  |  Dasar Hukum: ${ev.legalBasis}`,
      marginLeft + 4,
      cursorY + 11.5
    );

    let innerY = cursorY + 16.5;
    pdf.setFont('times', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(24, 24, 27);
    summaryLines.forEach((line: string) => {
      pdf.text(line, marginLeft + 4, innerY);
      innerY += 4.4;
    });

    innerY += 1.5;
    pdf.setFont('times', 'bold');
    pdf.setTextColor(30, 58, 138);
    justLines.forEach((line: string) => {
      pdf.text(line, marginLeft + 4, innerY);
      innerY += 4.4;
    });

    cursorY += boxHeight + 4;
  });

  pdf.save(filename);
}


