import { LegalDocument, LegalClause } from '../types/legal';

export interface PrivacyKeywordMatch {
  keyword: string;
  category: 'Dasar' | 'Subjek' | 'Teknis & Insiden' | 'Peran & Tata Kelola' | 'Identitas Spesifik';
  matchedIn: string; // e.g. "Pasal 2 (Kerahasiaan)" or "Premis / Recitals"
  snippet: string;
}

export interface PrivacyDetectionResult {
  hasPrivacyKeywords: boolean;
  hasPdpClause: boolean;
  existingPdpClauseNumber?: string;
  existingPdpClauseTitle?: string;
  matchedKeywords: string[];
  matches: PrivacyKeywordMatch[];
  summaryMessage: string;
}

// Authoritative list of privacy data keywords under Indonesian Law (UU No. 27/2022 tentang Pelindungan Data Pribadi)
export const PRIVACY_DATA_KEYWORDS_CONFIG: Array<{
  keyword: string;
  category: PrivacyKeywordMatch['category'];
  regex: RegExp;
}> = [
  // Frasa Kunci Pokok Pelindungan Data
  { keyword: 'data pribadi', category: 'Dasar', regex: /\bdata\s+pribadi\b/i },
  { keyword: 'pelindungan data pribadi', category: 'Dasar', regex: /\bpelindungan\s+data\s+pribadi\b/i },
  { keyword: 'perlindungan data pribadi', category: 'Dasar', regex: /\bperlindungan\s+data\s+pribadi\b/i },
  { keyword: 'informasi pribadi', category: 'Dasar', regex: /\binformasi\s+pribadi\b/i },
  { keyword: 'personal data', category: 'Dasar', regex: /\bpersonal\s+data\b/i },
  { keyword: 'privasi data', category: 'Dasar', regex: /\bprivasi(\s+data)?\b/i },
  { keyword: 'privacy policy', category: 'Dasar', regex: /\bprivacy(\s+policy)?\b/i },

  // Peran Para Pihak (UU PDP)
  { keyword: 'pengendali data', category: 'Peran & Tata Kelola', regex: /\bpengendali\s+data(\s+pribadi)?\b/i },
  { keyword: 'data controller', category: 'Peran & Tata Kelola', regex: /\bdata\s+controller\b/i },
  { keyword: 'prosesor data', category: 'Peran & Tata Kelola', regex: /\b(prosesor|pemroses)\s+data(\s+pribadi)?\b/i },
  { keyword: 'data processor', category: 'Peran & Tata Kelola', regex: /\bdata\s+processor\b/i },
  { keyword: 'subjek data', category: 'Subjek', regex: /\bsubjek\s+data(\s+pribadi)?\b/i },
  { keyword: 'data subject', category: 'Subjek', regex: /\bdata\s+subject\b/i },
  { keyword: 'pejabat pelindung data (DPO)', category: 'Peran & Tata Kelola', regex: /\b(dpo|data\s+protection\s+officer)\b/i },

  // Insiden & Keamanan Siber
  { keyword: 'kebocoran data', category: 'Teknis & Insiden', regex: /\bkebocoran\s+data\b/i },
  { keyword: 'data breach', category: 'Teknis & Insiden', regex: /\bdata\s+breach\b/i },
  { keyword: 'kegagalan pelindungan data', category: 'Teknis & Insiden', regex: /\bkegagalan\s+pelindungan\s+data\b/i },
  { keyword: 'insiden keamanan data', category: 'Teknis & Insiden', regex: /\binsiden\s+(keamanan\s+)?data\b/i },
  { keyword: 'notifikasi 3x24 jam', category: 'Teknis & Insiden', regex: /\b3\s*x\s*24\s*(jam)?\b/i },

  // Identitas & Data Spesifik / Sensitif
  { keyword: 'nomor induk kependudukan (NIK)', category: 'Identitas Spesifik', regex: /\b(nik|nomor\s+induk\s+kependudukan)\b/i },
  { keyword: 'kartu tanda penduduk (KTP)', category: 'Identitas Spesifik', regex: /\b(ktp|kartu\s+tanda\s+penduduk)\b/i },
  { keyword: 'rekam medis', category: 'Identitas Spesifik', regex: /\brekam\s+medis\b/i },
  { keyword: 'data biometrik', category: 'Identitas Spesifik', regex: /\bdata\s+biometrik\b/i },
  { keyword: 'data genetika', category: 'Identitas Spesifik', regex: /\bdata\s+genetika\b/i },
  { keyword: 'data anak', category: 'Identitas Spesifik', regex: /\bdata\s+anak\b/i },
  { keyword: 'data keuangan pribadi', category: 'Identitas Spesifik', regex: /\bdata\s+(keuangan|finansial)\s+pribadi\b/i },
  { keyword: 'identitas pengguna', category: 'Identitas Spesifik', regex: /\bidentitas\s+(pengguna|pelanggan|konsumen|nasabah|karyawan)\b/i },
  { keyword: 'nomor rekening / kartu kredit', category: 'Identitas Spesifik', regex: /\b(nomor\s+rekening|kartu\s+kredit|cvv|nomor\s+kartu)\b/i },

  // Pemrosesan & Hak Subjek Data
  { keyword: 'pemrosesan data pribadi', category: 'Dasar', regex: /\bpemrosesan\s+data(\s+pribadi)?\b/i },
  { keyword: 'transfer data pribadi', category: 'Dasar', regex: /\btransfer\s+data(\s+pribadi)?\b/i },
  { keyword: 'penghapusan data pribadi', category: 'Subjek', regex: /\b(penghapusan|pemusnahan)\s+data(\s+pribadi)?\b/i },
  { keyword: 'penarikan persetujuan', category: 'Subjek', regex: /\bpenarikan\s+persetujuan\b/i },
  { keyword: 'retensi data', category: 'Teknis & Insiden', regex: /\bretensi\s+data\b/i },
  { keyword: 'enkripsi data', category: 'Teknis & Insiden', regex: /\benkripsi(\s+data)?\b/i },
];

/**
 * Checks if a specific clause qualifies as a dedicated UU PDP clause.
 */
export function isPdpClause(clause: LegalClause): boolean {
  const titleLower = (clause.title || '').toLowerCase();
  const basisLower = (clause.legalBasis || '').toLowerCase();
  const contentLower = (clause.content || []).join(' ').toLowerCase();

  const titleMatches =
    /pelindungan\s+data\s+pribadi|perlindungan\s+data\s+pribadi|\bdata\s+pribadi\b|\buu\s*pdp\b|\bpdp\s+law\b|personal\s+data\s+protection/i.test(
      titleLower
    );

  const basisMatches =
    /27\s+tahun\s+2022|uu\s*pdp|pelindungan\s+data\s+pribadi|perlindungan\s+data\s+pribadi/i.test(
      basisLower
    );

  const contentMatches =
    /undang-undang\s+nomor\s+27\s+tahun\s+2022|uu\s*pdp/i.test(contentLower) &&
    /pengendali\s+data|prosesor\s+data|kegagalan\s+pelindungan|3\s*x\s*24/i.test(contentLower);

  return titleMatches || basisMatches || contentMatches;
}

/**
 * Scans an entire LegalDocument for privacy data keywords and checks if a UU PDP clause already exists.
 */
export function scanDocumentForPrivacyKeywords(doc: LegalDocument): PrivacyDetectionResult {
  const existingPdp = doc.clauses.find((c) => isPdpClause(c));
  const hasPdpClause = Boolean(existingPdp);

  const matches: PrivacyKeywordMatch[] = [];
  const matchedKeywordsSet = new Set<string>();

  const testTextForKeywords = (text: string, locationLabel: string) => {
    if (!text || !text.trim()) return;
    for (const config of PRIVACY_DATA_KEYWORDS_CONFIG) {
      if (config.regex.test(text)) {
        matchedKeywordsSet.add(config.keyword);
        // Extract a clean short snippet around the match
        const matchExec = config.regex.exec(text);
        let snippet = text;
        if (matchExec && typeof matchExec.index === 'number') {
          const start = Math.max(0, matchExec.index - 35);
          const end = Math.min(text.length, matchExec.index + matchExec[0].length + 45);
          snippet = `${start > 0 ? '...' : ''}${text.slice(start, end).trim()}${
            end < text.length ? '...' : ''
          }`;
        }
        matches.push({
          keyword: config.keyword,
          category: config.category,
          matchedIn: locationLabel,
          snippet,
        });
      }
    }
  };

  // 1. Scan title, subtitle, recitals
  testTextForKeywords(doc.title, 'Judul Dokumen');
  testTextForKeywords(doc.subtitle, 'Deskripsi Dokumen');
  doc.recitals.forEach((r, idx) => {
    testTextForKeywords(r, `Premis / Menimbang (${idx + 1})`);
  });

  // 2. Scan all non-PDP clauses
  doc.clauses.forEach((c) => {
    if (existingPdp && c.id === existingPdp.id) {
      return; // Skip existing PDP clause itself to prevent false-positive trigger loop
    }
    const locationPrefix = `${c.number} (${c.title})`;
    testTextForKeywords(c.title, `${locationPrefix} - Judul`);
    c.content.forEach((ayat, aIdx) => {
      testTextForKeywords(ayat, `${locationPrefix} - Ayat (${aIdx + 1})`);
    });
  });

  const matchedKeywords = Array.from(matchedKeywordsSet);
  const hasPrivacyKeywords = matchedKeywords.length > 0;

  let summaryMessage = '';
  if (hasPdpClause) {
    summaryMessage = `Klausul UU PDP sudah aktif pada ${existingPdp?.number} (${existingPdp?.title}).`;
  } else if (hasPrivacyKeywords) {
    summaryMessage = `Terdeteksi ${matchedKeywords.length} kata kunci privasi data (${matchedKeywords
      .slice(0, 3)
      .join(', ')}${matchedKeywords.length > 3 ? '...' : ''}) tanpa Klausul UU PDP No. 27/2022.`;
  } else {
    summaryMessage = 'Tidak terdeteksi kata kunci privasi data dalam naskah draf.';
  }

  return {
    hasPrivacyKeywords,
    hasPdpClause,
    existingPdpClauseNumber: existingPdp?.number,
    existingPdpClauseTitle: existingPdp?.title,
    matchedKeywords,
    matches,
    summaryMessage,
  };
}

/**
 * Standard, robust, and authoritative UU PDP Clause definition adhering strictly to UU No. 27 Tahun 2022.
 */
export function buildCompliantUuPdpClause(
  clauseNumber: string,
  partyOneRole: string = 'PIHAK PERTAMA',
  partyTwoRole: string = 'PIHAK KEDUA'
): LegalClause {
  return {
    id: `cl-uu-pdp-${Date.now()}`,
    number: clauseNumber,
    title: 'PELINDUNGAN DATA PRIBADI (UU NO. 27 TAHUN 2022)',
    clauseCategory: 'Confidentiality',
    legalBasis:
      'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (Pasal 20, Pasal 35, Pasal 46, Pasal 51 & Pasal 67)',
    riskLevel: 'Kritis',
    plainSummary:
      'Klausul wajib UU No. 27/2022 (UU PDP): Menjamin keabsahan pemrosesan data, enkripsi keamanan teknis, notifikasi insiden kebocoran maksimal 3x24 jam ke lembaga pengawas dan subjek data, serta ganti rugi perdata penuh.',
    clauseTags: [
      'UU PDP No. 27/2022',
      'Pengendali Data',
      'Notifikasi Kebocoran 3x24 Jam',
      'Kerahasiaan Data Pribadi',
      'Kepatuhan Privasi',
    ],
    content: [
      `(1) Para Pihak mengakui dan menyepakati bahwa setiap pemrosesan Data Pribadi (termasuk pemerolehan, pengumpulan, pengolahan, penganalisisan, penyimpanan, perbaikan, pembaharuan, penampilan, pengumuman, transfer, penyebarluasan, atau pengungkapan) dalam pelaksanaan Perjanjian ini wajib tunduk sepenuhnya pada ketentuan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) beserta peraturan pelaksanaannya.`,
      `(2) Masing-masing Pihak yang bertindak sebagai Pengendali Data Pribadi dan/atau Prosesor Data Pribadi wajib memiliki dasar pemrosesan data pribadi yang sah sesuai Pasal 20 UU PDP, menjaga kerahasiaan identitas Subjek Data Pribadi, serta menerapkan langkah keamanan teknis dan organisasi yang andal (termasuk enkripsi data, manajemen hak akses, dan audit berkala) guna mencegah akses tidak sah sesuai Pasal 35 UU PDP.`,
      `(3) Dalam hal terjadi insiden kegagalan pelindungan data pribadi (data breach), peretasan, atau kebocoran data yang dikuasai oleh salah satu Pihak, Pihak yang mengalami insiden tersebut wajib menyampaikan pemberitahuan tertulis resmi kepada Pihak lainnya dan Lembaga Pengawas Pelindungan Data Pribadi paling lambat 3 x 24 (tiga kali dua puluh empat) jam terhitung sejak diketahuinya kegagalan tersebut sesuai mandat Pasal 46 UU PDP.`,
      `(4) Para Pihak wajib menjamin dan memfasilitasi pemenuhan hak-hak Subjek Data Pribadi sebagaimana dijamin dalam Pasal 5 sampai dengan Pasal 13 UU PDP, meliputi hak atas informasi, pembaruan, penarikan persetujuan, penundaan pemrosesan, dan penghapusan atau pemusnahan data pribadi setelah berakhirnya masa retensi yang sah.`,
      `(5) Pihak yang melakukan pelanggaran atau kelalaian atas ketentuan pelindungan data pribadi dalam Pasal ini wajib bertanggung jawab penuh secara perdata, mengganti seluruh kerugian nyata yang diderita oleh Pihak lainnya maupun Subjek Data Pribadi, serta membebaskan Pihak lainnya dari segala tuntutan hukum, klaim pihak ketiga, dan sanksi denda administratif yang dijatuhkan otoritas pemerintah.`,
    ],
  };
}
