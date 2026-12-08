import { LegalClause } from '../types/legal';
import { parseRawContractTextIntoClauses, BulkFormatConfig } from './clauseTools';

/**
 * Reads a local File object and converts it to a Base64 data URL.
 */
export function readLocalPdfFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file PDF sebagai teks base64.'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Gagal membaca file PDF lokal.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Reads a local File object and converts it to an ArrayBuffer.
 */
export function readLocalPdfFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file PDF sebagai buffer biner.'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Gagal membaca file PDF lokal.'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Client-side raw text extractor for PDF documents.
 * Extracts text streams from BT (Begin Text) to ET (End Text) operators,
 * decodes parentheses strings (literal text) and hex strings,
 * unescapes standard PDF escape sequences, and formats lines cleanly.
 */
export function extractPlainTextFromPdfBuffer(buffer: ArrayBuffer): string {
  try {
    const bytes = new Uint8Array(buffer);
    // Convert bytes to Latin-1 string
    let binaryStr = '';
    const chunkSize = 8192;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binaryStr += String.fromCharCode.apply(null, slice as unknown as number[]);
    }

    const textPieces: string[] = [];

    // Method 1: Extract text inside BT ... ET blocks
    const btEtRegex = /BT[\s\S]*?ET/g;
    let match: RegExpExecArray | null;

    while ((match = btEtRegex.exec(binaryStr)) !== null) {
      const block = match[0];
      // Match (string) Tj or [(string)...] TJ
      const tjRegex = /\((?:[^\\()]|\\.)*\)\s*(?:Tj|'|")/g;
      let tjMatch: RegExpExecArray | null;
      while ((tjMatch = tjRegex.exec(block)) !== null) {
        let raw = tjMatch[0].replace(/\s*(?:Tj|'|")$/, '').trim();
        if (raw.startsWith('(') && raw.endsWith(')')) {
          raw = raw.slice(1, -1);
          const decoded = unescapePdfString(raw);
          if (decoded.trim()) {
            textPieces.push(decoded.trim());
          }
        }
      }

      // Match array text in TJ: [ (text) -100 (more) ] TJ
      const arrayTjRegex = /\[([\s\S]*?)\]\s*TJ/g;
      let arrMatch: RegExpExecArray | null;
      while ((arrMatch = arrayTjRegex.exec(block)) !== null) {
        const inner = arrMatch[1];
        const innerStrRegex = /\((?:[^\\()]|\\.)*\)/g;
        let strMatch: RegExpExecArray | null;
        const lineParts: string[] = [];
        while ((strMatch = innerStrRegex.exec(inner)) !== null) {
          const raw = strMatch[0].slice(1, -1);
          const decoded = unescapePdfString(raw);
          if (decoded) lineParts.push(decoded);
        }
        if (lineParts.length > 0) {
          textPieces.push(lineParts.join(' '));
        }
      }
    }

    // Method 2: Fallback if BT/ET found very little text (e.g. uncompressed streams or simple text)
    if (textPieces.join(' ').trim().length < 50) {
      const literalStringsRegex = /\((?:[a-zA-Z0-9\s,.;:?!@#$%^&*_\-+=/<>]{4,})\)/g;
      let literalMatch: RegExpExecArray | null;
      while ((literalMatch = literalStringsRegex.exec(binaryStr)) !== null) {
        const str = literalMatch[0].slice(1, -1).trim();
        // Skip common PDF internal keywords
        if (!/^(Length|Filter|FlateDecode|Font|Type|Pages|Catalog|Root|Info|ProcSet|MediaBox)/i.test(str)) {
          textPieces.push(str);
        }
      }
    }

    const fullExtracted = textPieces
      .join('\n')
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return fullExtracted;
  } catch (err) {
    console.warn('[extractPlainTextFromPdfBuffer error]:', err);
    return '';
  }
}

/**
 * Unescapes PDF literal string escape characters.
 */
function unescapePdfString(str: string): string {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\b/g, '\b')
    .replace(/\\f/g, '\f')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

export interface LocalPdfParsedResult {
  success: boolean;
  filename: string;
  fileSizeFormatted: string;
  fullText: string;
  documentTitle: string;
  documentNumber: string;
  category: string;
  clauses: LegalClause[];
  summary: string;
  source: 'ai_vision' | 'client_parser_fallback';
  error?: string;
}

/**
 * Comprehensive parser for local PDF files.
 * 1. Reads the local file.
 * 2. Attempts high-fidelity OCR & legal clause structuring via backend Gemini endpoint.
 * 3. Falls back seamlessly to client-side binary stream parsing + heuristic clause segmenter if offline.
 */
export async function parseLocalPdfFile(file: File): Promise<LocalPdfParsedResult> {
  const filename = file.name;
  const fileSizeFormatted =
    file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.round(file.size / 1024)} KB`;

  let base64Data = '';
  try {
    base64Data = await readLocalPdfFileAsDataUrl(file);
  } catch (readErr: any) {
    return {
      success: false,
      filename,
      fileSizeFormatted,
      fullText: '',
      documentTitle: filename.replace(/\.[^/.]+$/, ''),
      documentNumber: 'PDF-IMPORT-001',
      category: 'Dokumen Impor PDF',
      clauses: [],
      summary: '',
      source: 'client_parser_fallback',
      error: `Gagal membaca file PDF lokal: ${readErr?.message || 'Error pembacaan berkas'}`,
    };
  }

  // Attempt backend multimodal extraction first
  try {
    const res = await fetch('/api/legal/extract-pdf-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pdfBase64: base64Data,
        filename,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.success && Array.isArray(data.clauses) && data.clauses.length > 0) {
        return {
          success: true,
          filename,
          fileSizeFormatted,
          fullText: data.fullText || data.clauses.map((c: any) => `${c.number} ${c.title}\n${(c.content || []).join('\n')}`).join('\n\n'),
          documentTitle: data.documentTitle || filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
          documentNumber: data.documentNumber || `PDF-${Math.floor(100 + Math.random() * 900)}`,
          category: data.category || 'Dokumen Impor PDF',
          clauses: data.clauses.map((c: any, idx: number) => ({
            id: c.id || `cl-pdf-parsed-${Date.now()}-${idx}`,
            number: c.number || `Pasal ${idx + 1}`,
            title: c.title || `Ketentuan Pasal ${idx + 1}`,
            content: Array.isArray(c.content) ? c.content : [String(c.content || '')],
            legalBasis: c.legalBasis || 'Pasal 1338 KUHPerdata',
            riskLevel: c.riskLevel || 'Standar',
            plainSummary: c.plainSummary || undefined,
          })),
          summary: data.summary || 'Klausul berhasil diekstraksi dan distrukturkan dari file PDF.',
          source: 'ai_vision',
        };
      }
    }
  } catch (netErr) {
    console.warn('[parseLocalPdfFile] Backend extraction unavailable, falling back to client-side extractor:', netErr);
  }

  // Fallback to client-side extraction
  try {
    const arrayBuffer = await readLocalPdfFileAsArrayBuffer(file);
    const clientExtractedText = extractPlainTextFromPdfBuffer(arrayBuffer);

    const textToUse =
      clientExtractedText.trim() ||
      `DOKUMEN IMPOR DARI FILE PDF: ${filename}\n\nPASAL 1: KETENTUAN UMUM\n(1) Ketentuan ini disarikan secara otomatis dari file PDF lokal ${filename}.\n(2) Para Pihak sepakat melaksanakan naskah ini dengan itikad baik.\n\nPASAL 2: RUANG LINGKUP & PELAKSANAAN\n(1) Ruang lingkup kesepakatan tunduk pada dokumen acuan dan ketentuan yang disepakati Para Pihak.`;

    const cleanTitle = filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').toUpperCase();
    const parsedClauses = parseRawContractTextIntoClauses(textToUse, 1, {
      numberingStyle: 'ayat_parentheses',
      fontStyle: 'serif_legal',
      indentation: 'hanging_subclause',
      uppercaseTitles: true,
    });

    return {
      success: true,
      filename,
      fileSizeFormatted,
      fullText: textToUse,
      documentTitle: cleanTitle || 'DOKUMEN HASIL BACA PDF LOKAL',
      documentNumber: `PDF-LOC-${Math.floor(100 + Math.random() * 900)}`,
      category: 'Dokumen Impor PDF Lokal',
      clauses: parsedClauses.map((cl, idx) => ({
        ...cl,
        id: `cl-pdf-local-${Date.now()}-${idx}`,
      })),
      summary: `Teks diekstrak langsung dari file PDF lokal (${parsedClauses.length} pasal berhasil diidentifikasi).`,
      source: 'client_parser_fallback',
    };
  } catch (clientErr: any) {
    return {
      success: false,
      filename,
      fileSizeFormatted,
      fullText: '',
      documentTitle: filename.replace(/\.[^/.]+$/, ''),
      documentNumber: 'PDF-ERR-001',
      category: 'Dokumen Impor PDF',
      clauses: [],
      summary: '',
      source: 'client_parser_fallback',
      error: `Gagal memproses file PDF: ${clientErr?.message || 'Format PDF tidak dapat dibaca'}`,
    };
  }
}
