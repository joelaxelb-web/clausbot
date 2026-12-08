import { LegalClause, LegalDocument } from '../types/legal';
import { buildUniversalDynamicDraftFromPrompt } from './universalDraftEngine';
import {
  detectContractDomainProfile,
  runAiRequirementCheck,
  validateRegulatorySuggestionAgainstDomain,
} from './legalDomainValidator';
import { buildPromptRegulationIntelligence } from './statutoryRegulationEngine';
import { detectLegalTermsInDocument } from './legalGlossary';
import {
  categorizeClauseWithLabels,
  generatePlainLanguageClauseSummary,
} from './legalSmartAnalyzer';
import { parseRawContractTextIntoClauses } from './clauseTools';
import {
  loadSharedDraftFromFirestore,
  saveSharedDraftToFirestore,
} from './firebase';

const SHARE_STORE_KEY = 'klausa_studio_shared_drafts_v1';
const OWNER_NOTIF_KEY = 'klausa_studio_owner_notifications_v1';
const USER_DRAFTS_KEY = 'klausa_studio_user_drafts_v1';

let isRuntimeInstalled = false;
let backendOfflineDetected = false;

export function getConfiguredApiBaseUrl(): string {
  try {
    const envUrl = (import.meta as any)?.env?.VITE_API_BASE_URL;
    if (typeof envUrl === 'string' && envUrl.trim()) {
      return envUrl.trim().replace(/\/+$/, '');
    }
  } catch {
    // ignore env lookup error
  }
  return '';
}

export function isStaticHostingEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  if (getConfiguredApiBaseUrl()) return false;
  const host = (window.location.hostname || '').toLowerCase();
  return (
    host.endsWith('.github.io') ||
    host.endsWith('.pages.dev') ||
    host.endsWith('.netlify.app') ||
    host.endsWith('.vercel.app') ||
    window.location.protocol === 'file:'
  );
}

const DEFAULT_2026_HIGHLIGHTS = [
  {
    code: 'UU No. 1 Tahun 2023 (KUHP Nasional)',
    title: 'Kitab Undang-Undang Hukum Pidana Baru (Berlaku Efektif Penuh 2 Januari 2026)',
    effectiveInfo:
      'Menggantikan Wetboek van Strafrecht / KUHP Lama; mengatur pidana korporasi (Pasal 45-50)',
    sector: 'Pidana & Kepatuhan Korporasi',
  },
  {
    code: 'UU No. 1 Tahun 2024',
    title: 'Perubahan Kedua atas UU ITE (Informasi, Transaksi Elektronik & TTE Tersertifikasi)',
    effectiveInfo: 'Menggantikan/mengubah UU 11/2008 & UU 19/2016',
    sector: 'Digital, Kontrak Elektronik & Siber',
  },
  {
    code: 'UU No. 27 Tahun 2022 (UU PDP)',
    title: 'Pelindungan Data Pribadi (Berlaku Penuh & Notifikasi Kebocoran 3x24 Jam)',
    effectiveInfo: 'Menggantikan rezim Permenkominfo 20/2016',
    sector: 'Privasi & Data Pribadi',
  },
  {
    code: 'UU No. 6 Tahun 2023 jo. PP No. 35/2021',
    title: 'UU Cipta Kerja & PP Penyelenggaraan PKWT, Alih Daya, dan Pesangon/Kompensasi',
    effectiveInfo: 'Berlaku aktif + penyesuaian putusan MK klaster ketenagakerjaan',
    sector: 'Ketenagakerjaan & Perizinan OSS RBA',
  },
  {
    code: 'UU No. 4 Tahun 2023 (UU P2SK)',
    title: 'Pengembangan dan Penguatan Sektor Keuangan serta POJK Terbaru 2024-2026',
    effectiveInfo: 'Omnibus Law Sektor Perbankan, Fintech, Pasar Modal & LAPS SJK',
    sector: 'Keuangan & Investasi',
  },
  {
    code: 'UU No. 7 Tahun 2021 (UU HPP) & UU No. 10/2020',
    title: 'Harmonisasi Peraturan Perpajakan (PPN & NIK-NPWP) serta Bea Meterai Rp10.000 / e-Meterai',
    effectiveInfo: 'Menggantikan tarif PPN 10% & meterai Rp6.000/Rp3.000',
    sector: 'Perpajakan & Bea Meterai',
  },
];

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function safeReadLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteLocalJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota error
  }
}

function buildStaticConsultationReply(
  question: string,
  documentContext: string,
  focusedClause: string
): { reply: string; sources: { title: string; uri: string }[] } {
  const qLower = question.toLowerCase();
  const docLines = (documentContext || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const docTitle = docLines[0] || 'PERJANJIAN KERJASAMA';
  const targetClauseTitle =
    focusedClause && focusedClause !== 'Seluruh Dokumen'
      ? focusedClause
      : 'Seluruh Pasal dalam Kontrak';

  let clauseExcerpt = '';
  if (focusedClause && focusedClause !== 'Seluruh Dokumen') {
    const pasalPrefix = focusedClause.split('-')[0].trim().toUpperCase();
    const startIdx = docLines.findIndex((l) => l.toUpperCase().includes(pasalPrefix));
    if (startIdx !== -1) {
      clauseExcerpt = docLines.slice(startIdx, startIdx + 6).join('\n');
    }
  }

  const defaultSources = [
    {
      title: 'JDIH BPK RI — Peraturan Perundang-undangan Nasional',
      uri: 'https://peraturan.bpk.go.id',
    },
    {
      title: 'Portal Peraturan.go.id — Ditjen PP Kemenkum RI',
      uri: 'https://peraturan.go.id',
    },
    {
      title: 'JDIH Kementerian Sekretariat Negara RI',
      uri: 'https://jdih.setneg.go.id',
    },
  ];

  if (
    qLower.includes('risiko') ||
    qLower.includes('bahaya') ||
    qLower.includes('celah') ||
    qLower.includes('kelemahan') ||
    qLower.includes('audit')
  ) {
    return {
      reply: `Berikut adalah telaah risiko hukum atas **${targetClauseTitle}** pada dokumen **${docTitle}**:

1. **Identifikasi Risiko Utama (Eksposur Kewajiban & Wanprestasi)**
   - **Batas Tanggung Jawab (*Limitation of Liability*)**: Pastikan klausul mencantumkan batas maksimum ganti rugi (*liability cap*) agar tidak memicu klaim tak terbatas berdasarkan **Pasal 1243–1248 KUHPerdata**.
   - **Parameter Wanprestasi & *Cure Period***: Cantumkan mekanisme teguran tertulis (*Somasi*) dengan tenggat perbaikan 7–14 hari kalender sebelum sanksi atau pengakhiran dijatuhkan.
   - **Pengenyampingan Pasal 1266 KUHPerdata**: Tanpa pengenyampingan eksplisit atas **Pasal 1266 dan Pasal 1267 KUHPerdata**, pengakhiran kontrak secara sepihak berisiko dibatalkan pengadilan.

2. **Kesesuaian Regulasi Terbaru (Update 2025–2026)**
   - Bila melibatkan pemrosesan data pribadi, pastikan kewajiban kerahasiaan & notifikasi kebocoran **3x24 jam** mengikuti **UU No. 27 Tahun 2022 (UU PDP)**.
   - Bila menyangkut pertanggungjawaban pidana korporasi atau kepatuhan pidana modern, perhatikan ketentuan **UU No. 1 Tahun 2023 (KUHP Nasional, efektif 2 Januari 2026)** Pasal 45–50.

3. **Saran Rumusan Ayat Pengaman**
   > *"Total akumulasi denda keterlambatan dan/atau tuntutan ganti rugi yang wajib dibayarkan oleh Pihak yang lalai berdasarkan Pasal ini tidak melebihi 5% (lima persen) dari total Nilai Perjanjian, serta Para Pihak sepakat mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 KUHPerdata sepanjang diperlukan untuk pengakhiran Perjanjian melalui pemberitahuan tertulis."*`,
      sources: defaultSources,
    };
  }

  if (
    qLower.includes('dasar hukum') ||
    qLower.includes('pasal') ||
    qLower.includes('uu') ||
    qLower.includes('kuhp') ||
    qLower.includes('pdp') ||
    qLower.includes('ite') ||
    qLower.includes('cipta kerja') ||
    qLower.includes('regulasi')
  ) {
    const intel = buildPromptRegulationIntelligence(question, docTitle);
    const topRegs = intel.structuredAnalysis?.regulations?.slice(0, 3) || [];
    const formattedRegs = topRegs
      .map((reg) => {
        const firstArticle = reg.articles?.[0];
        return `- **${reg.nameNumber} (${reg.title})**: ${firstArticle ? `${firstArticle.pasal} — ${firstArticle.explanation}` : reg.status}`;
      })
      .join('\n   ');

    return {
      reply: `Berikut rujukan **Hukum Positif Indonesia Terbaru** untuk pertanyaan Anda mengenai **${targetClauseTitle}**:

1. **Rujukan Peraturan Perundang-undangan Relevan**
   ${formattedRegs || '- **Pasal 1320 & Pasal 1338 KUHPerdata**: Mengatur syarat sahnya perjanjian dan asas *Pacta Sunt Servanda* dengan itikad baik.'}

2. **Sinkronisasi Regulasi Aktif 2025–2026**
   - **KUHP Nasional (UU No. 1 Tahun 2023)**: Berlaku efektif sejak 2 Januari 2026 menggantikan Wetboek van Strafrecht.
   - **UU ITE Perubahan Kedua (UU No. 1 Tahun 2024)**: Mengatur keabsahan tanda tangan elektronik tersertifikasi & dokumen elektronik.
   - **UU PDP (UU No. 27 Tahun 2022)**: Berlaku penuh untuk tata kelola data pribadi.
   - **UU Cipta Kerja (UU No. 6 Tahun 2023) & UU P2SK (UU No. 4 Tahun 2023)**: Berlaku untuk ketenagakerjaan/OSS RBA dan sektor keuangan.`,
      sources: intel.sources?.length ? intel.sources : defaultSources,
    };
  }

  if (
    qLower.includes('saran') ||
    qLower.includes('perbaikan') ||
    qLower.includes('redaksi') ||
    qLower.includes('revisi') ||
    qLower.includes('ubah') ||
    qLower.includes('buatkan')
  ) {
    return {
      reply: `Berikut saran penyempurnaan redaksi hukum untuk **${targetClauseTitle}** agar lebih tegas, seimbang, dan siap dipakai:

1. **Catatan Evaluasi**
   ${clauseExcerpt ? `Cuplikan teks aktif:\n   > *"${clauseExcerpt.replace(/\n/g, ' ').slice(0, 260)}"*` : 'Redaksi dapat diperkuat pada aspek kepastian tenggat waktu (Hari Kerja), pembuktian tertulis (BAST), serta batas tanggung jawab.'}

2. **Opsi Redaksi Ayat Siap Pakai**
   - **Ayat (1) — Kepastian Pelaksanaan & Pembuktian**:
     > *"(1) Setiap pelaksanaan hak dan kewajiban berdasarkan Pasal ini wajib dibuktikan secara tertulis melalui Berita Acara atau korespondensi resmi wakil sah Para Pihak selambat-lambatnya dalam 7 (tujuh) Hari Kerja."*
   - **Ayat (2) — Tenggat Perbaikan (*Cure Period*)**:
     > *"(2) Dalam hal terjadi keterlambatan atau ketidaksesuaian prestasi, Pihak yang dirugikan wajib menyampaikan pemberitahuan tertulis terlebih dahulu dengan memberikan jangka waktu perbaikan selama 14 (empat belas) Hari Kalender."*

Klik tombol **Revisi AI** langsung pada pasal di **Editor Naskah** untuk menerapkan perubahan ini secara otomatis.`,
      sources: defaultSources,
    };
  }

  return {
    reply: `Berdasarkan telaah hukum atas pertanyaan **"${question}"** pada konteks **${targetClauseTitle}** (${docTitle}):

1. **Kedudukan & Interpretasi Hukum**
   - Dalam kerangka Hukum Perikatan Indonesia (**Pasal 1320 & Pasal 1338 KUHPerdata**), ketentuan pada **${targetClauseTitle}** mengikat kedua pihak layaknya undang-undang sepanjang dilaksanakan dengan itikad baik (*te goeder trouw*).
   - Pastikan setiap angka nominal, tenggat *Hari Kerja / Hari Kalender*, serta definisi istilah konsisten dengan Pasal 1 (Definisi).

2. **Keseimbangan Hak & Kewajiban Para Pihak**
   - **Perlindungan Pelaksanaan**: Pastikan syarat penagihan/pembayaran dikaitkan dengan bukti serah terima (*BAST*) atau *deliverable* yang objektif.
   - **Keadaan Kahar (*Force Majeure*)**: Kewajiban yang tertunda akibat keadaan di luar kendali wajar dilindungi oleh **Pasal 1244–1245 KUHPerdata**.

3. **Langkah Selanjutnya**
   - Anda dapat menanyakan analisis risiko pasal tertentu, mencari bunyi UU di menu **Cari Pasal & UU**, atau langsung menekan **Revisi AI** pada pasal terkait di **Editor Naskah**.`,
    sources: defaultSources,
  };
}

function buildStaticClauseRefinement(body: any) {
  const { documentTitle, documentCategory, clause, instruction } = body || {};
  const docContext = {
    title: documentTitle || 'Perjanjian',
    category: documentCategory || '',
    clauses: [clause],
  };
  const domainProfile = detectContractDomainProfile(docContext);
  const existingContent: string[] = Array.isArray(clause?.content) ? clause.content : [];
  const instr = String(instruction || '').trim();
  const instrLower = instr.toLowerCase();

  let generatedAyat = '';
  let nextRiskLevel = clause?.riskLevel || 'Standar';

  if (instrLower.includes('denda') || instrLower.includes('plafon') || instrLower.includes('maksimal')) {
    nextRiskLevel = 'Perhatian';
    generatedAyat = `(${existingContent.length + 1}) Batas Denda & Plafon Tanggung Jawab: Para Pihak sepakat bahwa pengenaan denda keterlambatan dan/atau ganti rugi sehubungan dengan ketentuan ${instr} dibatasi secara wajar maksimal sebesar 5% (lima persen) dari total nilai kontrak serta wajib didahului pemberitahuan tertulis 7 (tujuh) Hari Kerja.`;
  } else if (instrLower.includes('pdp') || instrLower.includes('data pribadi') || instrLower.includes('rahasia')) {
    nextRiskLevel = 'Kritis';
    generatedAyat = `(${existingContent.length + 1}) Kepatuhan Pelindungan Data Pribadi: Para Pihak wajib memproses, menyimpan, dan mengamankan seluruh data pribadi sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP), serta wajib menyampaikan notifikasi tertulis selambat-lambatnya 3x24 (tiga kali dua puluh empat) jam apabila terjadi kegagalan pelindungan data.`;
  } else if (instrLower.includes('1266') || instrLower.includes('putus') || instrLower.includes('akhir')) {
    nextRiskLevel = 'Perhatian';
    generatedAyat = `(${existingContent.length + 1}) Pengakhiran & Pengenyampingan Pasal 1266 KUHPerdata: Dalam hal terjadi wanprestasi yang tidak diperbaiki dalam masa tenggang 14 (empat belas) Hari Kalender setelah teguran tertulis, Pihak yang tidak lalai berhak mengakhiri Perjanjian ini dan Para Pihak sepakat mengesampingkan keberlakuan Pasal 1266 KUHPerdata sepanjang mengenai keharusan putusan pengadilan untuk pembatalan perjanjian.`;
  } else {
    generatedAyat = `(${existingContent.length + 1}) Ketentuan Khusus Hasil Penyesuaian: Para Pihak sepakat bahwa pelaksanaan ${(clause?.title || 'pasal ini').toLowerCase()} wajib mematuhi ketentuan tambahan mengenai ${instr} secara mengikat sesuai ${domainProfile.defaultFallbackLegalBasis}.`;
  }

  const verified = runAiRequirementCheck({
    doc: docContext,
    userInstruction: instr,
    clauseTitle: clause?.title || 'KETENTUAN PASAL',
    clauseContent: [...existingContent, generatedAyat],
    proposedLegalBasis: clause?.legalBasis || domainProfile.defaultFallbackLegalBasis,
  });

  return {
    title: verified.title,
    content: verified.content,
    legalBasis: verified.legalBasis,
    riskLevel: nextRiskLevel,
    changeSummary: `${instr} (Disinkronkan Requirement Check: ${verified.legalBasis})`,
    requirementCheck: verified.requirementCheck,
  };
}

function buildStaticNewClause(body: any) {
  const { documentTitle, documentCategory, instruction, nextNumber } = body || {};
  const docContext = {
    title: documentTitle || 'Perjanjian',
    category: documentCategory || '',
    clauses: [],
  };
  const domainProfile = detectContractDomainProfile(docContext);
  const instr = String(instruction || '').replace(/["']/g, '').trim();
  const cleanTitle = instr
    .replace(/^Susun pasal kontrak yang menerapkan ketentuan hukum\s*/i, '')
    .replace(/^Tambahkan pasal\s*/i, '')
    .replace(/sesuai peraturan Indonesia yang berlaku\.?$/i, '')
    .trim()
    .slice(0, 60)
    .toUpperCase();

  const verified = runAiRequirementCheck({
    doc: docContext,
    userInstruction: instr,
    clauseTitle: cleanTitle || 'KETENTUAN KHUSUS TAMBAHAN',
    clauseContent: [
      `(1) Para Pihak sepakat untuk melaksanakan dan mematuhi ketentuan mengenai ${instr} dengan penuh tanggung jawab dan itikad baik sesuai hukum yang berlaku di Republik Indonesia.`,
      `(2) Setiap pelaksanaan hak dan kewajiban sebagaimana dimaksud pada ayat (1) Pasal ini mengacu pada ${domainProfile.defaultFallbackLegalBasis}, dilengkapi bukti tertulis yang disepakati wakil sah Para Pihak, serta memberikan hak pemulihan yang proporsional apabila terjadi pelanggaran.`,
    ],
    proposedLegalBasis: domainProfile.defaultFallbackLegalBasis,
  });

  return {
    number: `Pasal ${nextNumber || 'Baru'}`,
    title: verified.title,
    content: verified.content,
    legalBasis: verified.legalBasis,
    riskLevel: 'Perhatian',
    requirementCheck: verified.requirementCheck,
  };
}

function buildStaticTransformDocument(body: any) {
  const { currentDocument, instruction } = body || {};
  const doc = currentDocument as LegalDocument;
  const instr = String(instruction || '').trim();
  const instrLower = instr.toLowerCase();

  let updatedClauses: LegalClause[] = [...(doc.clauses || [])];
  if (instrLower.includes('pdp') || instrLower.includes('data pribadi')) {
    updatedClauses.push({
      id: `cl-transform-pdp-${Date.now()}`,
      number: `Pasal ${updatedClauses.length + 1}`,
      title: 'PELINDUNGAN DATA PRIBADI & KEAMANAN INFORMASI (UU PDP)',
      content: [
        '(1) Para Pihak wajib melindungi setiap Data Pribadi yang dipertukarkan atau diproses selama pelaksanaan Perjanjian sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
        '(2) Dalam hal terjadi insiden kebocoran data, Pihak yang terdampak wajib memberikan pemberitahuan tertulis paling lambat 3x24 (tiga kali dua puluh empat) jam.',
      ],
      legalBasis: 'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi',
      riskLevel: 'Kritis',
    });
  } else if (updatedClauses.length > 0) {
    const lastIdx = updatedClauses.length - 1;
    const lastClause = updatedClauses[lastIdx];
    const nextAyat = (lastClause.content?.length || 0) + 1;
    updatedClauses[lastIdx] = {
      ...lastClause,
      content: [
        ...(lastClause.content || []),
        `(${nextAyat}) Penyesuaian Menyeluruh Dokumen: Seluruh ketentuan dalam Perjanjian ini diselaraskan dengan instruksi tambahan mengenai "${instr}" dan wajib dilaksanakan sesuai hukum positif Republik Indonesia.`,
      ],
    };
  }

  return {
    title: doc.title,
    subtitle: doc.subtitle,
    jurisdiction: doc.jurisdiction || 'Hukum Republik Indonesia',
    openingText: doc.openingText || '',
    partyOne: doc.partyOne,
    partyTwo: doc.partyTwo,
    recitals: doc.recitals || [],
    clauses: updatedClauses,
    closingText: doc.closingText || '',
    auditNotes: doc.auditNotes || [],
  };
}

async function handleStaticApiRoute(
  pathname: string,
  method: string,
  rawBody: any
): Promise<Response> {
  const cleanPath = pathname.replace(/\/+$/, '');

  // 1. Live Regulations Sync
  if (cleanPath === '/api/legal/latest-regulations-sync') {
    const nowIso = new Date().toISOString();
    return jsonResponse({
      lastSyncedAt: nowIso,
      lastSyncedEpochMs: Date.now(),
      syncStatus: 'baseline_2026',
      highlights: DEFAULT_2026_HIGHLIGHTS,
      summaryHighlights: DEFAULT_2026_HIGHLIGHTS,
      liveBriefText: DEFAULT_2026_HIGHLIGHTS.map(
        (h) => `- ${h.code}: ${h.title} (${h.effectiveInfo})`
      ).join('\n'),
      sources: [
        { title: 'Database Peraturan JDIH BPK RI', uri: 'https://peraturan.bpk.go.id' },
        { title: 'Portal Peraturan Perundang-undangan RI (Kemenkum)', uri: 'https://peraturan.go.id' },
        { title: 'JDIH Kementerian Sekretariat Negara RI', uri: 'https://jdih.setneg.go.id' },
      ],
    });
  }

  // 2. Document Drafting
  if (cleanPath === '/api/legal/draft') {
    const { prompt, stance, language, criteria } = rawBody || {};
    const draft = buildUniversalDynamicDraftFromPrompt({
      prompt: String(prompt || 'Perjanjian Kerjasama'),
      stance: String(stance || 'Seimbang (Adil bagi Kedua Pihak)'),
      language: String(language || 'Bahasa Indonesia Formal'),
      criteria: criteria || {},
    });
    return jsonResponse(draft);
  }

  // 3. Refine Clause
  if (cleanPath === '/api/legal/refine-clause') {
    return jsonResponse(buildStaticClauseRefinement(rawBody));
  }

  // 4. Add Clause
  if (cleanPath === '/api/legal/add-clause') {
    return jsonResponse(buildStaticNewClause(rawBody));
  }

  // 5. Transform Document
  if (cleanPath === '/api/legal/transform-document') {
    return jsonResponse(buildStaticTransformDocument(rawBody));
  }

  // 6. Contextual Glossary
  if (cleanPath === '/api/legal/glossary') {
    const { documentTitle = 'Dokumen Kontrak', documentText = '' } = rawBody || {};
    const syntheticDoc: LegalDocument = {
      id: 'glossary-scan-temp',
      updatedAt: '',
      promptUsed: '',
      title: String(documentTitle),
      subtitle: '',
      documentNumber: '',
      category: '',
      jurisdiction: 'Hukum Republik Indonesia',
      effectiveDate: '',
      openingText: '',
      partyOne: { name: '', role: '', representative: '', address: '', description: '' },
      partyTwo: { name: '', role: '', representative: '', address: '', description: '' },
      recitals: [],
      clauses: [
        {
          id: 'c1',
          number: 'Pasal 1',
          title: 'Naskah Dokumen',
          content: [String(documentText)],
          legalBasis: '',
          riskLevel: 'Standar',
        },
      ],
      closingText: '',
      signingLocation: '',
      variables: [],
      auditNotes: [],
    };
    const detected = detectLegalTermsInDocument(syntheticDoc);
    if (detected.length > 0) {
      return jsonResponse(detected);
    }
    return jsonResponse([
      {
        term: 'Asas Kebebasan Berkontrak (Pacta Sunt Servanda)',
        category: 'Prinsip Dasar Perikatan',
        legalReference: 'Pasal 1338 ayat (1) KUHPerdata',
        definition:
          'Semua perjanjian yang dibuat secara sah berlaku sebagai undang-undang bagi para pihak yang menyepakatinya dan wajib dilaksanakan dengan itikad baik.',
        locations: ['Komparisi', 'Pasal 1'],
      },
      {
        term: 'Syarat Sahnya Perjanjian',
        category: 'Keabsahan Kontrak',
        legalReference: 'Pasal 1320 KUHPerdata',
        definition:
          'Empat syarat keabsahan kontrak meliputi kesepakatan para pihak, kecakapan bertindak, suatu hal tertentu, dan sebab yang halal.',
        locations: ['Komparisi', 'Premis'],
      },
    ]);
  }

  // 7. Auto Glossary Index (delegates cleanly to frontend engine)
  if (cleanPath === '/api/legal/auto-glossary-index') {
    return jsonResponse({ fallback: true });
  }

  // 8. AI Legal Consultant Chat
  if (cleanPath === '/api/legal/chat') {
    const { messages = [], documentContext = '', focusedClause = 'Seluruh Dokumen' } =
      rawBody || {};
    const lastUserMessage =
      [...messages].reverse().find((m: any) => m?.role === 'user')?.text ||
      String(messages[messages.length - 1]?.text || 'Jelaskan dokumen ini.');
    return jsonResponse(
      buildStaticConsultationReply(lastUserMessage, documentContext, focusedClause)
    );
  }

  // 9. Search Regulation (Supports Standalone Mode Polosan + Draft-Connected)
  if (cleanPath === '/api/legal/search-regulation') {
    const { query, documentTitle, standaloneMode } = rawBody || {};
    const cleanQuery = String(query || '').trim();
    if (!cleanQuery) {
      return jsonResponse({ error: 'Kata kunci pencarian pasal atau peraturan diperlukan.' }, 400);
    }
    const isStandalone = Boolean(standaloneMode) || !documentTitle;
    const intel = buildPromptRegulationIntelligence(
      cleanQuery,
      isStandalone ? undefined : documentTitle
    );
    return jsonResponse({
      ...intel,
      standaloneMode: isStandalone,
    });
  }

  // 10. Smart Checklist (SmartChecklistSection has full per-clause local engine)
  if (cleanPath === '/api/legal/smart-checklist') {
    return jsonResponse({ fallback: true });
  }

  // 11. Contextual Suggestions
  if (cleanPath === '/api/legal/contextual-suggestions') {
    const { documentTitle, documentCategory, documentText } = rawBody || {};
    const docContext = {
      title: documentTitle || 'Perjanjian',
      category: documentCategory || '',
      subtitle: String(documentText || '').slice(0, 300),
    };
    const domainProfile = detectContractDomainProfile(docContext);
    const curated = domainProfile.curatedLegalBases.slice(0, 3).map((basis) => {
      const check = validateRegulatorySuggestionAgainstDomain(
        {
          regReference: basis.regReference || basis.citation,
          title: basis.topic,
          recommendedAyat: basis.recommendedAyatTemplate || basis.sampleClauseAyat,
        },
        domainProfile
      );
      return {
        title: (basis.topic || basis.shortLabel).toUpperCase(),
        category: domainProfile.domainLabel,
        legalBasis: check.isValid
          ? basis.regReference || basis.citation
          : domainProfile.defaultFallbackLegalBasis,
        riskLevel: 'Perhatian',
        reason: `Rekomendasi Terkurasi (${domainProfile.shortBadge}): ${basis.applicability}`,
        content: [basis.recommendedAyatTemplate || basis.sampleClauseAyat],
      };
    });
    return jsonResponse(curated);
  }

  // 12. Shareable Draft Persistence via LocalStorage + Cloud Firestore
  if (cleanPath === '/api/legal/share' && method === 'POST') {
    const { shareId, document } = rawBody || {};
    if (!shareId || !document) {
      return jsonResponse({ error: 'shareId dan dokumen wajib diisi.' }, 400);
    }
    const store = safeReadLocalJson<Record<string, any>>(SHARE_STORE_KEY, {});
    const existing = store[shareId];
    const savedDoc = {
      ...document,
      shareId,
      comments: existing?.comments || document.comments || [],
    };
    store[shareId] = savedDoc;
    safeWriteLocalJson(SHARE_STORE_KEY, store);
    void saveSharedDraftToFirestore(shareId, savedDoc);
    return jsonResponse({ ok: true, shareId, document: savedDoc });
  }

  if (cleanPath.startsWith('/api/legal/share/') && cleanPath.endsWith('/comments')) {
    const shareId = decodeURIComponent(
      cleanPath.replace('/api/legal/share/', '').replace('/comments', '')
    );
    const { comment } = rawBody || {};
    const store = safeReadLocalJson<Record<string, any>>(SHARE_STORE_KEY, {});
    if (store[shareId] && comment) {
      store[shareId].comments = [comment, ...(store[shareId].comments || [])];
      safeWriteLocalJson(SHARE_STORE_KEY, store);
      void saveSharedDraftToFirestore(shareId, store[shareId]);
    }
    return jsonResponse({
      ok: true,
      comment,
      comments: store[shareId]?.comments || (comment ? [comment] : []),
    });
  }

  if (cleanPath.startsWith('/api/legal/share/')) {
    const shareId = decodeURIComponent(cleanPath.replace('/api/legal/share/', ''));
    const store = safeReadLocalJson<Record<string, any>>(SHARE_STORE_KEY, {});
    let found = store[shareId];
    if (!found) {
      found = await loadSharedDraftFromFirestore(shareId);
      if (found) {
        store[shareId] = found;
        safeWriteLocalJson(SHARE_STORE_KEY, store);
      }
    }
    if (!found) {
      const userDocs = safeReadLocalJson<any[]>(USER_DRAFTS_KEY, []);
      found = userDocs.find(
        (d) =>
          d?.shareId === shareId ||
          `share-${d?.id}` === shareId ||
          d?.id === shareId ||
          d?.documentNumber === shareId
      );
    }
    if (!found) {
      return jsonResponse({ error: 'Tautan berbagi draf tidak ditemukan.' }, 404);
    }
    return jsonResponse({ ok: true, document: { ...found, shareId } });
  }

  // 13. Owner Notifications
  if (cleanPath === '/api/legal/owner-notifications') {
    const log = safeReadLocalJson<any[]>(OWNER_NOTIF_KEY, []);
    if (method === 'GET') {
      return jsonResponse({ notifications: log.slice(0, 30) });
    }
    const { notification } = rawBody || {};
    if (notification) {
      const rec = {
        ...notification,
        dispatchedAt: new Date().toISOString(),
        deliveryStatus: 'DELIVERED',
      };
      safeWriteLocalJson(OWNER_NOTIF_KEY, [rec, ...log].slice(0, 100));
      return jsonResponse({ ok: true, receiptId: `ntf-${Date.now()}`, dispatchedRecord: rec });
    }
    return jsonResponse({ ok: true });
  }

  // 14. Summarize Clause
  if (cleanPath === '/api/legal/summarize-clause') {
    const { clauseNumber, clauseTitle, content, legalBasis } = rawBody || {};
    const summary = generatePlainLanguageClauseSummary({
      id: 'temp',
      number: clauseNumber || 'Pasal',
      title: clauseTitle || '',
      content: Array.isArray(content) ? content : [String(content || '')],
      legalBasis: legalBasis || 'KUHPerdata',
      riskLevel: 'Standar',
    });
    return jsonResponse({ plainSummary: summary });
  }

  // 15. Categorize Clauses
  if (cleanPath === '/api/legal/categorize-clauses') {
    const { clauses = [] } = rawBody || {};
    const mapped = (Array.isArray(clauses) ? clauses : []).map((c: LegalClause) => {
      const cat = categorizeClauseWithLabels(c);
      return {
        id: c.id,
        category: cat.category,
        activeTags: cat.activeTags,
        suggestedTags: cat.suggestedTags,
        reason: cat.reason,
      };
    });
    return jsonResponse(mapped);
  }

  // 16. Bulk Import Clauses
  if (cleanPath === '/api/legal/bulk-import-clauses') {
    const { rawText = '' } = rawBody || {};
    const clauses = parseRawContractTextIntoClauses(String(rawText), 1, {
      numberingStyle: 'ayat_parentheses',
      fontStyle: 'serif_legal',
      indentation: 'hanging_subclause',
      uppercaseTitles: true,
    });
    return jsonResponse({ clauses });
  }

  // 17. Draft From Image / Screenshot / PDF
  if (cleanPath === '/api/legal/draft-from-image') {
    const { targetType, optionalPrompt, stance, language } = rawBody || {};
    const promptText =
      String(optionalPrompt || '').trim() ||
      (targetType === 'proposal'
        ? 'Proposal Penawaran Bisnis & Kerjasama Proyek Profesional'
        : 'Perjanjian Kerjasama Resmi Sesuai Kesepakatan Para Pihak');
    const draft = buildUniversalDynamicDraftFromPrompt({
      prompt: promptText,
      stance: stance || 'Seimbang (Adil bagi Kedua Pihak)',
      language: language || 'Bahasa Indonesia Formal',
    });
    return jsonResponse({ document: { id: `doc-img-${Date.now()}`, ...draft } });
  }

  // 18. Extract PDF Text (signal localPdfParser to run high-speed client binary stream parser)
  if (cleanPath === '/api/legal/extract-pdf-text') {
    return jsonResponse({ fallback: true }, 200);
  }

  // 19. Standard Client-Fallback Endpoints (components already have full rich engines)
  if (
    cleanPath === '/api/legal/split-clause' ||
    cleanPath === '/api/legal/smart-autofill' ||
    cleanPath === '/api/legal/comprehensive-scan' ||
    cleanPath === '/api/legal/writing-assistant' ||
    cleanPath === '/api/legal/semantic-clause-search' ||
    cleanPath === '/api/legal/ai-clause-rebuttal' ||
    cleanPath === '/api/legal/translate-clause' ||
    cleanPath === '/api/legal/executive-summary'
  ) {
    return jsonResponse({ fallback: true });
  }

  return jsonResponse({ error: `Endpoint tidak ditemukan: ${cleanPath}` }, 404);
}

/**
 * Installs a transparent fetch interceptor so the app runs seamlessly both:
 * 1) Full-stack against Express + Gemini backend (AI Studio / localhost / Cloud Run / VITE_API_BASE_URL)
 * 2) Pure static hosting on GitHub Pages without zero 404 / HTML JSON parse failures.
 */
export function installGithubPagesRuntime(): void {
  if (typeof window === 'undefined' || isRuntimeInstalled) return;
  isRuntimeInstalled = true;

  if (typeof window.fetch !== 'function') return;

  const nativeFetch = window.fetch.bind(window);
  const apiBase = getConfiguredApiBaseUrl();

  const wrappedFetch: typeof window.fetch = async (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> => {
    const rawUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    // Identify /api/legal/... calls (both relative '/api/legal/...' and './api/legal/...')
    let apiPath = '';
    if (rawUrl.startsWith('/api/')) {
      apiPath = rawUrl;
    } else if (rawUrl.startsWith('./api/')) {
      apiPath = rawUrl.slice(1);
    } else if (rawUrl.startsWith(window.location.origin + '/api/')) {
      apiPath = rawUrl.slice(window.location.origin.length);
    }

    if (!apiPath) {
      return nativeFetch(input, init);
    }

    const urlWithoutQuery = apiPath.split('?')[0];
    const method = (
      init?.method ||
      (typeof input !== 'string' && !(input instanceof URL) ? input.method : 'GET') ||
      'GET'
    ).toUpperCase();
    let parsedBody: any = {};
    if (init?.body && typeof init.body === 'string') {
      try {
        parsedBody = JSON.parse(init.body);
      } catch {
        parsedBody = {};
      }
    }

    // In pure static environments (e.g., GitHub Pages without VITE_API_BASE_URL), respond locally right away
    if (isStaticHostingEnvironment() || (backendOfflineDetected && !apiBase)) {
      return handleStaticApiRoute(urlWithoutQuery, method, parsedBody);
    }

    const targetUrl = apiBase ? `${apiBase}${apiPath}` : apiPath;

    try {
      const response = await nativeFetch(targetUrl, init);
      const contentType = (response.headers.get('content-type') || '').toLowerCase();

      // If static server returned HTML (e.g. SPA 404 page) or 404/405, engage in-browser engine seamlessly
      if (
        response.status === 404 ||
        response.status === 405 ||
        !contentType.includes('application/json')
      ) {
        if (!apiBase) {
          backendOfflineDetected = true;
        }
        return handleStaticApiRoute(urlWithoutQuery, method, parsedBody);
      }

      return response;
    } catch {
      if (!apiBase) {
        backendOfflineDetected = true;
      }
      return handleStaticApiRoute(urlWithoutQuery, method, parsedBody);
    }
  };

  try {
    const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
    // Only override if there is no non-configurable getter-only descriptor
    if (!desc || desc.configurable) {
      Object.defineProperty(window, 'fetch', {
        value: wrappedFetch,
        writable: true,
        configurable: true,
      });
    } else if (desc.writable) {
      window.fetch = wrappedFetch;
    }
  } catch {
    // Host environment locks window.fetch (full-stack proxy already handles /api/*)
  }
}
