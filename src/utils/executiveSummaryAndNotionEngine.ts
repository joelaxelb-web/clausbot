import { jsPDF } from 'jspdf';
import { LegalDocument } from '../types/legal';

export interface ExecutiveCrucialPoint {
  id: string;
  clauseRef: string;
  title: string;
  riskLevel: 'Kritis' | 'Perhatian' | 'Standar' | string;
  legalBasis: string;
  summary: string;
  managementTakeaway: string;
}

export interface ExecutiveCostImplicationItem {
  id: string;
  category:
    | 'Nilai Kontrak Utama'
    | 'Skema Pembayaran & Pajak'
    | 'Eksposur Denda & Sanksi'
    | 'Biaya Kepatuhan & Eksekusi';
  label: string;
  amountOrRate: string;
  clauseRef: string;
  financialImpactNote: string;
}

export interface ExecutiveObligationScheduleItem {
  id: string;
  phaseOrder: number;
  obligationTitle: string;
  responsibleParty: 'Pihak Pertama' | 'Pihak Kedua' | 'Para Pihak';
  timelineOrSla: string;
  clauseRef: string;
  deliverableOrConsequence: string;
}

export interface ExecutiveSummaryData {
  referenceNumber: string;
  generatedDate: string;
  documentTitle: string;
  documentNumber: string;
  category: string;
  jurisdiction: string;
  effectiveDate: string;
  partyOneName: string;
  partyOneRole: string;
  partyTwoName: string;
  partyTwoRole: string;
  overallRiskScore: number;
  approvalRecommendation:
    | 'Direkomendasikan Siap Tanda Tangan'
    | 'Direkomendasikan dengan Catatan Mitigasi'
    | 'Perlu Revisi Klausul Kritis';
  managementOverviewParagraph: string;
  crucialPoints: ExecutiveCrucialPoint[];
  costImplications: ExecutiveCostImplicationItem[];
  totalFinancialExposureSummary: string;
  obligationSchedule: ExecutiveObligationScheduleItem[];
}

function extractAmountsFromText(text: string): string[] {
  const matches =
    text.match(
      /(?:Rp\.?\s?[\d.,]+(?:\s?\([^)]+\))?(?:\s?(?:juta|miliar|ribu|triliun))?|IDR\s?[\d.,]+|USD\s?[\d.,]+)/gi
    ) || [];
  return Array.from(new Set(matches.map((m) => m.trim())));
}

function extractPercentagesFromText(text: string): string[] {
  const matches = text.match(/\d+(?:[.,]\d+)?\s?%(?:\s?\([^)]+\))?/g) || [];
  return Array.from(new Set(matches.map((m) => m.trim())));
}

function extractTimeframesFromText(text: string): string[] {
  const matches =
    text.match(
      /(?:\d+\s*(?:\([^)]+\))?\s*(?:Hari\s*Kerja|Hari\s*Kalender|Hari|Bulan|Tahun|x\s*24\s*jam|Business\s*Days|Calendar\s*Days|Months|Years))/gi
    ) || [];
  return Array.from(new Set(matches.map((m) => m.trim())));
}

function determineResponsibleParty(
  text: string
): 'Pihak Pertama' | 'Pihak Kedua' | 'Para Pihak' {
  const lower = text.toLowerCase();
  const hasP1 = /pihak pertama|first party|pemberi kerja|klien|pembeli|investor/i.test(
    lower
  );
  const hasP2 = /pihak kedua|second party|mitra|vendor|pelaksana|pekerja|debitur|penjual|target/i.test(
    lower
  );
  if (hasP1 && !hasP2) return 'Pihak Pertama';
  if (hasP2 && !hasP1) return 'Pihak Kedua';
  return 'Para Pihak';
}

export function buildOnePageExecutiveSummary(
  doc: LegalDocument
): ExecutiveSummaryData {
  const fullText = [
    doc.title,
    doc.subtitle,
    doc.openingText,
    ...doc.recitals,
    ...doc.clauses.flatMap((c) => [c.title, ...c.content]),
    doc.closingText,
  ].join(' ');

  const isAcquisitionOrCorporate =
    /akuisisi|pengambilalihan|merger|saham|share purchase|cspa|spa|investasi|pemegang saham/i.test(
      `${doc.title} ${doc.subtitle} ${doc.category}`
    );

  const allAmounts = extractAmountsFromText(fullText);
  const kritisCount = doc.clauses.filter(
    (c) => (c.riskLevel || '').toLowerCase() === 'kritis'
  ).length;
  const perhatianCount = doc.clauses.filter(
    (c) => (c.riskLevel || '').toLowerCase() === 'perhatian'
  ).length;

  const overallRiskScore = Math.min(
    96,
    Math.max(
      14,
      Math.round(
        ((kritisCount * 24 +
          perhatianCount * 12 +
          (doc.clauses.length - kritisCount - perhatianCount) * 4) /
          Math.max(1, doc.clauses.length * 24)) *
          100
      )
    )
  );

  const approvalRecommendation: ExecutiveSummaryData['approvalRecommendation'] =
    kritisCount >= 3
      ? 'Perlu Revisi Klausul Kritis'
      : kritisCount >= 1
      ? 'Direkomendasikan dengan Catatan Mitigasi'
      : 'Direkomendasikan Siap Tanda Tangan';

  // 1. Build Crucial Points (Poin-Poin Krusial)
  const sortedClausesForCrucial = [...doc.clauses].sort((a, b) => {
    const score = (rl: string) =>
      rl.toLowerCase() === 'kritis' ? 3 : rl.toLowerCase() === 'perhatian' ? 2 : 1;
    return score(b.riskLevel || '') - score(a.riskLevel || '');
  });

  const crucialPoints: ExecutiveCrucialPoint[] = sortedClausesForCrucial
    .slice(0, 5)
    .map((cl, idx) => {
      const firstAyat = (cl.content[0] || '').replace(/^\(\d+\)\s*/, '').trim();
      const shortBody =
        firstAyat.length > 165 ? `${firstAyat.slice(0, 162)}...` : firstAyat;

      const tLower = `${cl.title} ${cl.content.join(' ')}`.toLowerCase();
      let managementTakeaway =
        'Pastikan pelaksanaan klausul didokumentasikan secara tertulis dan sesuai kewenangan direksi.';

      if (
        /akuisisi|pengambilalihan|saham|rups|conditions precedent|syarat pendahuluan|kppu/i.test(
          tLower
        )
      ) {
        managementTakeaway =
          'Krusial bagi Korporasi & M&A: Wajib memastikan pemenuhan syarat Pasal 125-127 UU PT No. 40/2007 (Pengumuman Koran 30 hari, Persetujuan RUPS, perlindungan kreditur, dan pelaporan Kemenkumham AHU/KPPU).';
      } else if (
        /wanprestasi|denda|sanksi|pengakhiran|1266|default|termination|indemnifikasi|ganti rugi/i.test(
          tLower
        )
      ) {
        managementTakeaway =
          'Krusial bagi Manajemen: Memuat mekanisme pemutusan kontrak sepihak (pengesampingan Pasal 1266 KUHPerdata) & sanksi keterlambatan/ganti rugi yang berdampak langsung pada eksposur hukum perusahaan.';
      } else if (/nilai|harga|pembayaran|biaya|pajak|payment|value|valuasi|escrow/i.test(tLower)) {
        managementTakeaway =
          'Krusial bagi Keuangan: Mengikat komitmen anggaran/valuasi perusahaan, syarat pencairan dana, serta kepatuhan pemotongan/pemungutan pajak terkait.';
      } else if (/rahasia|data pribadi|pdp|confidential|uji tuntas|due diligence/i.test(tLower)) {
        managementTakeaway =
          'Krusial bagi Kepatuhan: Mewajibkan pelindungan data dan rahasia dagang sesuai UU No. 27/2022 (UU PDP) dengan kewajiban notifikasi insiden maksimal 3x24 jam.';
      } else if (/kekayaan intelektual|hki|hak cipta|intellectual property/i.test(tLower)) {
        managementTakeaway =
          'Krusial bagi Aset Korporasi: Mengatur hak kepemilikan atas hasil pekerjaan/aset intelektual agar tidak diklaim pihak ketiga di kemudian hari.';
      } else if (/sengketa|arbitrase|pengadilan|dispute|bani/i.test(tLower)) {
        managementTakeaway =
          'Krusial bagi Litigasi: Menetapkan jalur musyawarah & forum penyelesaian sengketa (BANI / Pengadilan Negeri) apabila terjadi kebuntuan komersial.';
      }

      return {
        id: `crucial-${cl.id}-${idx}`,
        clauseRef: cl.number,
        title: cl.title,
        riskLevel: cl.riskLevel || 'Standar',
        legalBasis: cl.legalBasis,
        summary: cl.plainSummary || shortBody,
        managementTakeaway,
      };
    });

  // 2. Build Cost Implications (Implikasi Biaya & Eksposur Finansial)
  const costImplications: ExecutiveCostImplicationItem[] = [];

  const paymentClause = doc.clauses.find((c) =>
    /nilai|harga|pembayaran|kompensasi|upah|biaya|hutang|sewa|payment|value|fee|akuisisi|valuasi/i.test(
      `${c.title} ${c.content.join(' ')}`
    )
  );
  const contractValueVar = doc.variables.find((v) =>
    /nilai|harga|biaya|upah|sewa|pokok|valuasi/i.test(v.key)
  );
  const primaryAmount =
    contractValueVar?.value ||
    (paymentClause
      ? extractAmountsFromText(paymentClause.content.join(' '))[0]
      : undefined) ||
    allAmounts.find((a) => !/10\.000|10,000/.test(a)) ||
    'Sesuai Lampiran Komersial / Jadwal Transaksi';

  costImplications.push({
    id: 'cost-primary-value',
    category: 'Nilai Kontrak Utama',
    label: isAcquisitionOrCorporate
      ? 'Nilai Transaksi Akuisisi / Pengambilalihan Saham'
      : 'Nilai Komitmen Kontrak / Nilai Transaksi Pokok',
    amountOrRate: primaryAmount,
    clauseRef: paymentClause
      ? `${paymentClause.number} (${paymentClause.title})`
      : 'Pasal Pembayaran / Variabel Finansial',
    financialImpactNote: isAcquisitionOrCorporate
      ? 'Merupakan nilai pengambilalihan saham/investasi strategis yang dicairkan setelah terpenuhinya Syarat Pendahuluan (Conditions Precedent) dan Akta Pemindahan Hak.'
      : 'Merupakan beban anggaran langsung (Capex/Opex) yang wajib dicadangkan oleh manajemen keuangan sesuai termin pencairan.',
  });

  // Payment & Tax Structure
  const taxMentions = isAcquisitionOrCorporate
    ? 'Pajak Penghasilan Pengalihan Saham, Bea Perolehan Hak / Biaya Akta Notaris & PNBP AHU Kemenkumham sesuai UU HPP No. 7/2021'
    : /ppn|pph|pajak|faktur/i.test(fullText)
    ? 'Termasuk/Memperhitungkan PPN 11% & Pemotongan PPh 23 sesuai regulasi perpajakan RI'
    : 'Wajib diverifikasi pemungutan PPN & pemotongan PPh atas setiap tagihan (Invoice)';
  costImplications.push({
    id: 'cost-payment-tax',
    category: 'Skema Pembayaran & Pajak',
    label: isAcquisitionOrCorporate
      ? 'Mekanisme Penyelesaian Pembayaran (Closing/Escrow) & Pajak Transaksi'
      : 'Mekanisme Pencairan Termin & Implikasi Perpajakan',
    amountOrRate: taxMentions,
    clauseRef: paymentClause ? paymentClause.number : 'Ketentuan Pembayaran',
    financialImpactNote: isAcquisitionOrCorporate
      ? 'Pencairan harga saham wajib dikaitkan dengan pemenuhan Syarat Tangguh (Conditions Precedent), Akta Jual Beli Saham Notariil, dan pencatatan Daftar Pemegang Saham (Pasal 56 UU PT).'
      : 'Pembayaran hanya dicairkan setelah Berita Acara Serah Terima (BAST) & dokumen tagihan lengkap diverifikasi.',
  });

  // Penalty / Liquidated Damages Exposure
  const defaultClause = doc.clauses.find((c) =>
    /wanprestasi|denda|sanksi|ganti rugi|default|penalty|liability|indemnifikasi/i.test(
      `${c.title} ${c.content.join(' ')}`
    )
  );
  const penaltyText = defaultClause ? defaultClause.content.join(' ') : fullText;
  const penaltyPercentages = extractPercentagesFromText(penaltyText);
  const penaltyAmounts = extractAmountsFromText(penaltyText).filter(
    (a) => a !== primaryAmount
  );
  const perMilMatch = penaltyText.match(/\d+\s*(?:per\s*mil|‰)/i);
  const penaltyRateDisplay =
    penaltyPercentages.length > 0
      ? `Denda / Batas Maksimum: ${penaltyPercentages.join(' s/d ')}${
          perMilMatch ? ` (${perMilMatch[0]}/hari)` : ''
        }`
      : perMilMatch
      ? `Denda Harian: ${perMilMatch[0]} per hari keterlambatan`
      : penaltyAmounts.length > 0
      ? `Eksposur Sanksi: ${penaltyAmounts.join(', ')}`
      : 'Ganti Rugi Aktual & Indemnifikasi sesuai Pasal 1243 KUHPerdata';

  costImplications.push({
    id: 'cost-penalty-exposure',
    category: 'Eksposur Denda & Sanksi',
    label: 'Denda Keterlambatan (Liquidated Damages) & Plafon Ganti Rugi',
    amountOrRate: penaltyRateDisplay,
    clauseRef: defaultClause
      ? `${defaultClause.number} (${defaultClause.title})`
      : 'Pasal Wanprestasi & Sanksi',
    financialImpactNote:
      'Mitigasi eksposur finansial apabila terjadi pelanggaran Pernyataan & Jaminan, keterlambatan SLA, atau kegagalan pemenuhan kewajiban kontraktual.',
  });

  // Stamp Duty & Execution Cost
  costImplications.push({
    id: 'cost-execution-compliance',
    category: 'Biaya Kepatuhan & Eksekusi',
    label: isAcquisitionOrCorporate
      ? 'Bea Meterai, Akta Notaris, Pengumuman Koran & Pelaporan AHU/KPPU'
      : 'Bea Meterai Elektronik/Tempel & Administrasi Pengesahan',
    amountOrRate: isAcquisitionOrCorporate
      ? 'Bea Meterai Rp10.000 (UU No. 10/2020) + Biaya Akta Notaris & Pengumuman Surat Kabar (Pasal 127 UU PT)'
      : 'Rp10.000 per rangkap asli (UU No. 10 Tahun 2020)',
    clauseRef: 'Bagian Penutup & Kepatuhan Formil',
    financialImpactNote: isAcquisitionOrCorporate
      ? 'Kewajiban formil Pasal 127 UU PT (pengumuman koran 30 hari sebelum RUPS) dan pencatatan perubahan pemegang saham pada SABH Kemenkumham.'
      : 'Syarat kelayakan alat bukti tertulis di pengadilan (Pasal 1866 KUHPerdata) untuk 2 rangkap naskah asli.',
  });

  const totalFinancialExposureSummary = `Komitmen nilai utama tercatat sebesar ${primaryAmount} dengan parameter eksposur sanksi/ganti rugi (${penaltyRateDisplay}) serta kewajiban pelunasan pajak dan Bea Meterai Rp10.000 per rangkap asli.`;

  // 3. Build Key Obligation Schedule (Jadwal Kewajiban Utama)
  const obligationSchedule: ExecutiveObligationScheduleItem[] = [];

  // Milestone 1: Effective Date & Kickoff
  obligationSchedule.push({
    id: 'sched-effective-date',
    phaseOrder: 1,
    obligationTitle: 'Penandatanganan & Tanggal Efektif Berlaku Kontrak',
    responsibleParty: 'Para Pihak',
    timelineOrSla: doc.effectiveDate || 'Sejak Tanggal Penandatanganan',
    clauseRef: 'Komparisi & Penutup Akta',
    deliverableOrConsequence: `Kontrak mulai mengikat secara hukum di ${doc.signingLocation} sesuai Pasal 1338 KUHPerdata.`,
  });

  // Extract clause-level obligations with timeframes or key duties
  doc.clauses.forEach((cl) => {
    const combinedClauseText = cl.content.join(' ');
    const timeframes = extractTimeframesFromText(combinedClauseText);
    const party = determineResponsibleParty(combinedClauseText);
    const firstSentence = (cl.content[0] || '')
      .replace(/^\(\d+\)\s*/, '')
      .trim();

    if (
      timeframes.length > 0 ||
      /ruang lingkup|pekerjaan|pembayaran|jangka waktu|serah terima|bast|kerahasiaan|wanprestasi|scope|payment|term|akuisisi|saham|syarat|closing|rups/i.test(
        cl.title
      )
    ) {
      obligationSchedule.push({
        id: `sched-clause-${cl.id}`,
        phaseOrder: obligationSchedule.length + 1,
        obligationTitle: cl.title,
        responsibleParty: party,
        timelineOrSla:
          timeframes.length > 0
            ? timeframes.join(' · ')
            : 'Selama Masa Berlaku Perjanjian',
        clauseRef: cl.number,
        deliverableOrConsequence:
          firstSentence.length > 135
            ? `${firstSentence.slice(0, 132)}...`
            : firstSentence ||
              `Pelaksanaan kewajiban ${cl.title} sesuai ${cl.legalBasis}.`,
      });
    }
  });

  const managementOverviewParagraph = `Ringkasan Eksekutif 1 Halaman ini menyajikan telaah cepat bagi Manajemen atas "${doc.title}" (${doc.documentNumber}) antara ${doc.partyOne.name} dan ${doc.partyTwo.name} yang berlaku efektif sejak ${doc.effectiveDate}. Dokumen terdiri atas ${doc.clauses.length} Pasal (${kritisCount} Risiko Kritis, ${perhatianCount} Risiko Perhatian) dengan fokus utama pada pengamanan komitmen biaya (${primaryAmount}), kepatuhan jadwal pelaksanaan, dan perlindungan hukum sesuai ${doc.jurisdiction}.`;

  return {
    referenceNumber: `EXEC-SUM/${doc.documentNumber.replace(/\s+/g, '')}`,
    generatedDate: doc.effectiveDate,
    documentTitle: doc.title,
    documentNumber: doc.documentNumber,
    category: doc.category,
    jurisdiction: doc.jurisdiction,
    effectiveDate: doc.effectiveDate,
    partyOneName: doc.partyOne.name,
    partyOneRole: doc.partyOne.role || 'PIHAK PERTAMA',
    partyTwoName: doc.partyTwo.name,
    partyTwoRole: doc.partyTwo.role || 'PIHAK KEDUA',
    overallRiskScore,
    approvalRecommendation,
    managementOverviewParagraph,
    crucialPoints,
    costImplications,
    totalFinancialExposureSummary,
    obligationSchedule: obligationSchedule.slice(0, 7),
  };
}

/**
 * Exports the One-Page Executive Summary as a crisp single-page A4 PDF for Management Review
 */
export function exportOnePageExecutiveSummaryToPdf(
  doc: LegalDocument,
  customSummary?: ExecutiveSummaryData
): void {
  const summary = customSummary || buildOnePageExecutiveSummary(doc);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const marginLeft = 14;
  const marginRight = 14;
  const contentWidth = pageWidth - marginLeft - marginRight;
  let y = 14;

  // Header Banner
  pdf.setFillColor(30, 58, 138);
  pdf.rect(marginLeft, y, contentWidth, 18, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text(
    'RINGKASAN EKSEKUTIF MANAJEMEN (ONE-PAGE CONTRACT BRIEF)',
    marginLeft + 4,
    y + 6.5
  );
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.text(
    `${summary.documentTitle}  |  No: ${summary.documentNumber}  |  Ref: ${summary.referenceNumber}`,
    marginLeft + 4,
    y + 12
  );
  pdf.text(
    `Status Review: ${summary.approvalRecommendation} (Skor Eksposur Risiko: ${summary.overallRiskScore}/100)`,
    marginLeft + 4,
    y + 16
  );
  y += 22;

  // Metadata Box
  pdf.setTextColor(24, 24, 27);
  pdf.setFillColor(250, 249, 246);
  pdf.setDrawColor(214, 208, 196);
  pdf.rect(marginLeft, y, contentWidth, 16, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.text(`Pihak Pertama: ${summary.partyOneName}`, marginLeft + 3, y + 5);
  pdf.text(`Pihak Kedua: ${summary.partyTwoName}`, marginLeft + 3, y + 10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(
    `Kategori: ${summary.category}  |  Tanggal Efektif: ${summary.effectiveDate}  |  Yurisdiksi: ${summary.jurisdiction}`,
    marginLeft + 3,
    y + 14.2
  );
  y += 20;

  // Overview Paragraph
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(30, 58, 138);
  pdf.text('IKHTISAR EKSEKUTIF MANAJEMEN', marginLeft, y);
  y += 4;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(39, 39, 42);
  const overviewLines = pdf.splitTextToSize(
    summary.managementOverviewParagraph,
    contentWidth
  );
  pdf.text(overviewLines.slice(0, 3), marginLeft, y);
  y += Math.min(overviewLines.length, 3) * 3.8 + 3;

  // Section 1: Crucial Points
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.8);
  pdf.setTextColor(30, 58, 138);
  pdf.text('I. POIN-POIN KRUSIAL DRAF KONTRAK (CRUCIAL POINTS)', marginLeft, y);
  y += 4.5;

  summary.crucialPoints.slice(0, 4).forEach((pt, idx) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.setTextColor(24, 24, 27);
    pdf.text(
      `${idx + 1}. [${pt.clauseRef} - ${pt.title}] (Risiko: ${pt.riskLevel} | ${pt.legalBasis})`,
      marginLeft + 2,
      y
    );
    y += 3.6;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.6);
    pdf.setTextColor(63, 63, 70);
    const ptLines = pdf.splitTextToSize(
      `${pt.summary} — ${pt.managementTakeaway}`,
      contentWidth - 4
    );
    pdf.text(ptLines.slice(0, 2), marginLeft + 4, y);
    y += Math.min(ptLines.length, 2) * 3.4 + 2;
  });

  y += 2;

  // Section 2: Cost Implications
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.8);
  pdf.setTextColor(30, 58, 138);
  pdf.text(
    'II. IMPLIKASI BIAYA & EKSPOSUR FINANSIAL (COST IMPLICATIONS)',
    marginLeft,
    y
  );
  y += 4.5;

  summary.costImplications.forEach((ci) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.setTextColor(24, 24, 27);
    pdf.text(
      `• [${ci.category}] ${ci.label}: ${ci.amountOrRate} (${ci.clauseRef})`,
      marginLeft + 2,
      y
    );
    y += 3.5;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.4);
    pdf.setTextColor(87, 83, 78);
    const noteLines = pdf.splitTextToSize(ci.financialImpactNote, contentWidth - 6);
    pdf.text(noteLines.slice(0, 1), marginLeft + 5, y);
    y += 4.2;
  });

  y += 2;

  // Section 3: Key Obligation Schedule
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.8);
  pdf.setTextColor(30, 58, 138);
  pdf.text('III. JADWAL KEWAJIBAN UTAMA & TENGGAT PELAKSANAAN', marginLeft, y);
  y += 4.5;

  summary.obligationSchedule.slice(0, 5).forEach((ob) => {
    if (y > 272) return;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.setTextColor(24, 24, 27);
    pdf.text(
      `${ob.phaseOrder}. ${ob.obligationTitle}  |  PIC: ${ob.responsibleParty}  |  Jadwal/SLA: ${ob.timelineOrSla} (${ob.clauseRef})`,
      marginLeft + 2,
      y
    );
    y += 3.5;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.4);
    pdf.setTextColor(63, 63, 70);
    const obLines = pdf.splitTextToSize(
      ob.deliverableOrConsequence,
      contentWidth - 6
    );
    pdf.text(obLines.slice(0, 1), marginLeft + 5, y);
    y += 4.2;
  });

  // Footer
  pdf.setDrawColor(214, 208, 196);
  pdf.line(marginLeft, 283, pageWidth - marginRight, 283);
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(7.2);
  pdf.setTextColor(120, 113, 108);
  pdf.text(
    `Dicetak otomatis oleh Klausa Studio Executive Summary Engine · ${summary.referenceNumber} · Halaman 1 dari 1`,
    marginLeft,
    287.5
  );

  const safeTitle = doc.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  pdf.save(`ringkasan-eksekutif-1-halaman-${safeTitle || 'kontrak'}.pdf`);
}
