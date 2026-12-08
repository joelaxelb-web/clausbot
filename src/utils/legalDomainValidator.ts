import { LegalClause, LegalDocument } from '../types/legal';

export type LegalContractDomainId =
  | 'mna_corporate'
  | 'commercial_b2b'
  | 'employment_hr'
  | 'property_lease'
  | 'nda_privacy'
  | 'loan_financing'
  | 'dispute_poa'
  | 'family_inheritance';

export interface CuratedLegalBasisEntry {
  id: string;
  citation: string;
  regReference?: string;
  shortLabel: string;
  topic: string;
  applicability: string;
  keywords: RegExp;
  sampleClauseAyat: string;
  recommendedAyatTemplate?: string;
}

export interface ContractDomainProfile {
  domainId: LegalContractDomainId;
  domainLabel: string;
  shortBadge: string;
  description: string;
  curatedLegalBases: Array<
    CuratedLegalBasisEntry & {
      regReference: string;
      recommendedAyatTemplate: string;
    }
  >;
  blockedDomainsLabel: string[];
  blockedRegulationRegex: RegExp;
  defaultFallbackLegalBasis: string;
}

export interface RequirementCheckResult {
  passed: boolean;
  isValid: boolean;
  wasRemapped: boolean;
  domainId: LegalContractDomainId;
  domainLabel: string;
  verifiedLegalBasis: string;
  replacementLegalBasis: string;
  replacementAyat: string;
  matchedCuratedTopic: string;
  selectedLegalBasis: CuratedLegalBasisEntry & {
    regReference: string;
    recommendedAyatTemplate: string;
  };
  allowedLegalBases: Array<
    CuratedLegalBasisEntry & {
      regReference: string;
      recommendedAyatTemplate: string;
    }
  >;
  rejectedIrrelevantBases: string[];
  rejectedDomainsSummary: string[];
  rejectionReason?: string;
  verificationNote: string;
  // Also included when called with clause data in server.ts
  title: string;
  content: string[];
  legalBasis: string;
  riskLevel: 'Standar' | 'Perhatian' | 'Kritis';
  requirementCheck?: RequirementCheckResult;
}

const FAMILY_MARRIAGE_BLOCK_REGEX =
  /uu\s*no\.?\s*1\s*tahun\s*1974|1\s*tahun\s*1974|1\/1974|16\s*tahun\s*2019|hukum\s*perkawinan|undang-undang\s*perkawinan|pasal\s*35\s*uu|pasal\s*36\s*uu|harta\s*bersama|gono[-\s]*gini|pisah\s*harta|persetujuan\s*pasangan|persetujuan\s*suami|persetujuan\s*istri|kompilasi\s*hukum\s*islam|hukum\s*waris|ahli\s*waris\s*keluarga/i;

export const CONTRACT_DOMAIN_PROFILES: Record<
  LegalContractDomainId,
  Omit<ContractDomainProfile, 'curatedLegalBases'> & {
    curatedLegalBases: CuratedLegalBasisEntry[];
  }
> = {
  mna_corporate: {
    domainId: 'mna_corporate',
    domainLabel: 'Hukum Korporasi, Akuisisi Saham (M&A) & Investasi (UU PT No. 40/2007)',
    shortBadge: 'Korporasi & Akuisisi (M&A)',
    description:
      'Transaksi pengambilalihan saham (akuisisi), Perjanjian Jual Beli Saham Bersyarat (CSPA/SPA), penggabungan (merger), penyertaan modal (SHA), dan tata kelola Perseroan Terbatas.',
    defaultFallbackLegalBasis:
      'Pasal 55–57 & Pasal 125–127 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT) jo. Pasal 1320 & Pasal 1338 KUHPerdata',
    blockedDomainsLabel: [
      'Hukum Perkawinan / Harta Bersama (UU No. 1 Tahun 1974 Pasal 35–36)',
      'Hukum Waris & Perdata Keluarga',
      'Perjanjian Sewa Kos/Hunian Pribadi',
      'PKWT Ketenagakerjaan Individual (kecuali retensi karyawan kunci)',
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: 'mna-uupt-125-127',
        citation:
          'Pasal 125, Pasal 126, & Pasal 127 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)',
        shortLabel: 'Pasal 125–127 UU PT No. 40/2007 (Prosedur Akuisisi & Kreditur)',
        topic: 'Prosedur Pengambilalihan (Akuisisi), Pengumuman Surat Kabar 30 Hari & Perlindungan Kreditur',
        applicability:
          'Wajib untuk setiap transaksi pengambilalihan kendali saham perseroan, penyusunan Rancangan Akuisisi, pengumuman ringkasan di surat kabar minimal 30 hari sebelum pemanggilan RUPS, dan penyelesaian keberatan kreditur.',
        keywords:
          /akuisisi|pengambilalihan|125|126|127|kreditur|surat kabar|koran|rancangan|pengumuman|minoritas|uji tuntas|due diligence|syarat pendahuluan|conditions precedent/i,
        sampleClauseAyat:
          'Pelaksanaan Pengambilalihan (Akuisisi) Saham Perseroan wajib memenuhi tata cara sebagaimana diatur dalam Pasal 125, Pasal 126, dan Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, termasuk kewajiban Direksi mengumumkan ringkasan rancangan pengambilalihan dalam paling sedikit 1 (satu) Surat Kabar selambat-lambatnya 30 (tiga puluh) Hari Kalender sebelum pemanggilan RUPS serta penyelesaian keberatan kreditur.',
      },
      {
        id: 'mna-uupt-55-57',
        citation:
          'Pasal 55, Pasal 56, & Pasal 57 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)',
        shortLabel: 'Pasal 55–57 UU PT No. 40/2007 (Akta Pemindahan Saham & AHU)',
        topic: 'Akta Pemindahan Hak atas Saham, Daftar Pemegang Saham (DPS), SABH AHU & Pre-Emptive Right',
        applicability:
          'Wajib untuk mengatur cara pemindahan hak atas saham melalui Akta Pemindahan Hak, pencatatan dalam Daftar Pemegang Saham (DPS), pemberitahuan ke Menteri Hukum dan HAM RI (AHU) maksimal 30 hari, serta penawaran terlebih dahulu kepada pemegang saham eksisting.',
        keywords:
          /55|56|57|pemindahan hak|akta pemindahan|daftar pemegang saham|dps|menkumham|kemenkumham|ahu|sabh|pre-emptive|penawaran terlebih dahulu|penyerahan saham|closing|penyelesaian transaksi/i,
        sampleClauseAyat:
          'Pemindahan hak atas Saham yang Diakuisisi wajib dilakukan dengan Akta Pemindahan Hak atas Saham sesuai Pasal 56 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, dicatatkan dalam Daftar Pemegang Saham (DPS), dan diberitahukan kepada Menteri Hukum dan Hak Asasi Manusia Republik Indonesia melalui Sistem Administrasi Badan Hukum (SABH/AHU) selambat-lambatnya 30 (tiga puluh) Hari Kalender sejak tanggal akta.',
      },
      {
        id: 'mna-uupt-75-88-89',
        citation:
          'Pasal 75, Pasal 88, & Pasal 89 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)',
        shortLabel: 'Pasal 75, 88 & 89 UU PT No. 40/2007 (Kuorum RUPS Akuisisi)',
        topic: 'Kuorum Kehadiran & Persetujuan Rapat Umum Pemegang Saham (RUPS) minimal 3/4 suara sah',
        applicability:
          'Wajib untuk keabsahan persetujuan korporasi atas transaksi akuisisi, merger, perubahan anggaran dasar, dan susunan Direksi/Dewan Komisaris.',
        keywords: /rups|rapat umum pemegang saham|kuorum|88|89|75|direksi|komisaris|anggaran dasar|persetujuan korporasi/i,
        sampleClauseAyat:
          'Keabsahan transaksi Pengambilalihan Saham ini mensyaratkan diperolehnya persetujuan Rapat Umum Pemegang Saham (RUPS) Perseroan yang dihadiri dan disetujui oleh paling sedikit 3/4 (tiga perempat) bagian dari jumlah seluruh saham dengan hak suara yang sah sesuai Pasal 89 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas.',
      },
      {
        id: 'mna-kppu-5-1999',
        citation:
          'Pasal 28 & Pasal 29 UU No. 5 Tahun 1999 jo. Peraturan Pemerintah No. 57 Tahun 2010 (KPPU)',
        shortLabel: 'UU No. 5/1999 & PP No. 57/2010 (Wajib Notifikasi KPPU)',
        topic: 'Pengendalian Monopoli & Kewajiban Notifikasi Pengambilalihan Saham ke KPPU (Maksimal 30 Hari Kerja)',
        applicability:
          'Wajib untuk memastikan transaksi akuisisi tidak menimbulkan praktik monopoli/persaingan usaha tidak sehat dan memenuhi kewajiban pelaporan pasca-akuisisi ke KPPU apabila nilai aset/penjualan melewati ambang batas.',
        keywords: /kppu|monopoli|persaingan usaha|5\s*tahun\s*1999|57\s*tahun\s*2010|notifikasi akuisisi|28|29/i,
        sampleClauseAyat:
          'Apabila nilai aset dan/atau nilai penjualan gabungan Para Pihak memenuhi ambang batas wajib lapor menurut Pasal 29 Undang-Undang Nomor 5 Tahun 1999 jo. Peraturan Pemerintah Nomor 57 Tahun 2010, Pihak Pengambilalih wajib menyampaikan pemberitahuan tertulis (notifikasi) kepada Komisi Pengawas Persaingan Usaha (KPPU) paling lambat 30 (tiga puluh) Hari Kerja sejak tanggal efektif yuridis pengambilalihan.',
      },
      {
        id: 'mna-kuhper-1457-1491',
        citation:
          'Pasal 1320, Pasal 1338, Pasal 1457, & Pasal 1491 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1320, 1338 & 1491 KUHPerdata (Jaminan Saham & Indemnifikasi)',
        topic: 'Pernyataan & Jaminan Penjual (Representations & Warranties), Bebas Gadai/Sengketa, & Ganti Rugi (Indemnifikasi)',
        applicability:
          'Mengatur jaminan kepemilikan sah atas saham (bebas dari gadai, sita, atau beban pihak ketiga) serta kewajiban indemnifikasi penjual atas utang/pajak tersembunyi sebelum Tanggal Penyelesaian (Closing Date).',
        keywords:
          /1457|1491|pernyataan dan jaminan|representations|warranties|indemnifikasi|ganti rugi|bebas gadai|sita|utang tersembunyi|harga pembelian|pembayaran saham|escrow|earn-out|valuasi/i,
        sampleClauseAyat:
          'Pihak Penjual menyatakan dan menjamin sesuai Pasal 1491 KUHPerdata bahwa seluruh Saham yang Diakuisisi telah disetor penuh, bebas dari gadai (pand), sita jaminan, atau hak opsi pihak ketiga, serta membebaskan Pihak Pembeli (indemnifikasi) dari segala kewajiban pajak atau sengketa tersembunyi yang timbul sebelum Tanggal Penyelesaian (Closing Date).',
      },
      {
        id: 'mna-kuhper-1266-1267',
        citation: 'Pasal 1266 & Pasal 1267 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1266 & 1267 KUHPerdata (Pengakhiran CSPA & Long-Stop Date)',
        topic: 'Pengakhiran Perjanjian Jual Beli Saham Bersyarat (CSPA) bila Syarat Pendahuluan tidak terpenuhi',
        applicability:
          'Mengatur hak pengakhiran CSPA tanpa putusan pengadilan apabila Syarat Pendahuluan (Conditions Precedent) tidak terpenuhi hingga tanggal batas akhir (Long-Stop Date).',
        keywords: /1266|1267|pengakhiran|pemutusan|long-stop|batal|syarat batal/i,
        sampleClauseAyat:
          'Apabila Syarat Pendahuluan (Conditions Precedent) tidak terpenuhi hingga tanggal batas akhir (Long-Stop Date), salah satu Pihak berhak mengakhiri Perjanjian ini melalui pemberitahuan tertulis dengan mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 KUHPerdata.',
      },
      {
        id: 'mna-pdp-27-2022',
        citation: 'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)',
        shortLabel: 'UU No. 27 Tahun 2022 (Kerahasiaan Data Room Uji Tuntas)',
        topic: 'Kerahasiaan Informasi Uji Tuntas (Due Diligence Data Room) & Pelindungan Data Pribadi',
        applicability:
          'Mengatur kerahasiaan dokumen korporasi, laporan keuangan, dan data pribadi selama proses Uji Tuntas (Due Diligence) akuisisi.',
        keywords: /27\s*tahun\s*2022|pdp|data pribadi|rahasia|kerahasiaan|nda|data room/i,
        sampleClauseAyat:
          'Para Pihak wajib menjaga kerahasiaan seluruh informasi keuangan, komersial, dan data pribadi yang dipertukarkan dalam ruang data uji tuntas (Due Diligence Data Room) sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
      },
      {
        id: 'mna-pajak-7-2021',
        citation:
          'Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP) & UU No. 10 Tahun 2020 tentang Bea Meterai',
        shortLabel: 'UU No. 7 Tahun 2021 (Pajak Pengalihan Saham & Bea Meterai)',
        topic: 'Pajak Penghasilan (PPh) atas Pengalihan Saham, Capital Gain, & Bea Meterai Akta',
        applicability:
          'Mengatur tanggung jawab masing-masing pihak atas PPh pengalihan saham dan bea meterai akta transaksi.',
        keywords: /pajak|pph|ppn|7\s*tahun\s*2021|meterai|10\s*tahun\s*2020|fiskal|biaya transaksi/i,
        sampleClauseAyat:
          'Pajak Penghasilan (PPh) yang timbul atas keuntungan pengalihan hak atas saham menjadi beban dan tanggung jawab Pihak Penjual, sedangkan biaya akta notaris dan penerimaan negara bukan pajak (PNBP) AHU ditanggung sesuai kesepakatan Para Pihak berdasarkan Undang-Undang Nomor 7 Tahun 2021.',
      },
      {
        id: 'mna-bani-30-1999',
        citation:
          'Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa',
        shortLabel: 'UU No. 30 Tahun 1999 (Arbitrase BANI Sengketa Akuisisi)',
        topic: 'Penyelesaian Sengketa Transaksi Akuisisi & Pemegang Saham melalui BANI / Pengadilan Negeri',
        applicability: 'Mengatur forum penyelesaian sengketa investasi dan akuisisi secara final dan mengikat.',
        keywords: /sengketa|perselisihan|arbitrase|bani|30\s*tahun\s*1999|pengadilan negeri|hukum yang berlaku/i,
        sampleClauseAyat:
          'Segala perselisihan yang timbul dari pelaksanaan Perjanjian Akuisisi ini yang tidak dapat diselesaikan secara musyawarah dalam waktu 30 (tiga puluh) Hari Kalender akan diselesaikan secara final dan mengikat melalui Badan Arbitrase Nasional Indonesia (BANI) sesuai Undang-Undang Nomor 30 Tahun 1999.',
      },
    ],
  },

  commercial_b2b: {
    domainId: 'commercial_b2b',
    domainLabel: 'Hukum Kontrak Komersial B2B, Jasa Profesional & Teknologi (KUHPerdata & UU Terkait)',
    shortBadge: 'Komersial B2B & Jasa',
    description:
      'Perjanjian kerjasama komersial antar-perusahaan (B2B), pengembangan perangkat lunak/IT, pengadaan barang/jasa, keagenan, distribusi, dan lisensi karya.',
    defaultFallbackLegalBasis: 'Pasal 1320, Pasal 1338, & Pasal 1243 KUHPerdata',
    blockedDomainsLabel: [
      'Hukum Perkawinan / Harta Bersama (UU No. 1 Tahun 1974)',
      'Hukum Waris Keluarga',
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: 'b2b-kuhper-1320-1338',
        citation: 'Pasal 1320 & Pasal 1338 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1320 & 1338 KUHPerdata (Syarat Sah & Mengikat)',
        topic: 'Syarat Sahnya Perjanjian, Asas Kebebasan Berkontrak (Pacta Sunt Servanda) & Itikad Baik',
        applicability: 'Mengatur ruang lingkup pekerjaan, spesifikasi layanan, dan hak/kewajiban komersial para pihak.',
        keywords: /1320|1338|ruang lingkup|kewajiban|hak|spesifikasi|pekerjaan|layanan|bast|serah terima/i,
        sampleClauseAyat:
          'Perjanjian ini dibuat dan dilaksanakan oleh Para Pihak berdasarkan asas kebebasan berkontrak dan itikad baik sesuai ketentuan Pasal 1320 dan Pasal 1338 Kitab Undang-Undang Hukum Perdata.',
      },
      {
        id: 'b2b-kuhper-1243-1248',
        citation: 'Pasal 1243 s.d. Pasal 1248 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1243–1248 KUHPerdata (Wanprestasi, SLA & Liability Cap)',
        topic: 'Wanprestasi, Denda Keterlambatan (Liquidated Damages) & Batas Tanggung Jawab (Liability Cap)',
        applicability: 'Mengatur sanksi keterlambatan SLA, masa perbaikan (cure period), dan plafon maksimum ganti rugi.',
        keywords: /1243|1244|1245|1248|wanprestasi|denda|keterlambatan|ganti rugi|tanggung jawab|liability|sla|keadaan kahar|force majeure/i,
        sampleClauseAyat:
          'Total akumulasi denda keterlambatan dan/atau tuntutan ganti rugi berdasarkan Perjanjian ini dibatasi setinggi-tingginya 100% (seratus persen) dari nilai Perjanjian sesuai koridor Pasal 1243 s.d. Pasal 1248 KUHPerdata.',
      },
      {
        id: 'b2b-kuhper-1266-1267',
        citation: 'Pasal 1266 & Pasal 1267 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1266 & 1267 KUHPerdata (Pengakhiran Tanpa Putusan Hakim)',
        topic: 'Pengesampingan Putusan Pengadilan untuk Pengakhiran Kontrak Lebih Awal',
        applicability: 'Wajib dicantumkan pada Pasal Pengakhiran agar kontrak dapat diputus melalui pemberitahuan tertulis.',
        keywords: /1266|1267|pengakhiran|pemutusan|berakhirnya|jangka waktu/i,
        sampleClauseAyat:
          'Untuk keperluan pengakhiran Perjanjian ini, Para Pihak sepakat mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 KUHPerdata sehingga pengakhiran cukup dilakukan melalui pemberitahuan tertulis.',
      },
      {
        id: 'b2b-hki-28-2014',
        citation: 'Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta',
        shortLabel: 'UU No. 28 Tahun 2014 (Hak Cipta & Kepemilikan HKI)',
        topic: 'Kepemilikan Hak Kekayaan Intelektual (HKI), Source Code, & Jaminan Keaslian Karya',
        applicability: 'Mengatur peralihan hak ekonomi atas hasil pekerjaan setelah pelunasan dan jaminan bebas klaim HKI pihak ketiga.',
        keywords: /28\s*tahun\s*2014|hak cipta|kekayaan intelektual|hki|source code|lisensi|desain|karya/i,
        sampleClauseAyat:
          'Seluruh Hak Kekayaan Intelektual atas hasil pekerjaan diatur sesuai Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta, dan Pihak Pelaksana menjamin hasil pekerjaan bebas dari tuntutan pelanggaran HKI pihak ketiga.',
      },
      {
        id: 'b2b-pdp-27-2022',
        citation: 'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)',
        shortLabel: 'UU No. 27 Tahun 2022 (UU PDP & Kerahasiaan)',
        topic: 'Pelindungan Data Pribadi, Kerahasiaan Informasi & Notifikasi Insiden 3x24 Jam',
        applicability: 'Wajib untuk kontrak yang melibatkan akses data pelanggan, sistem IT, atau informasi rahasia.',
        keywords: /27\s*tahun\s*2022|pdp|data pribadi|kerahasiaan|rahasia|nda|3\s*x\s*24/i,
        sampleClauseAyat:
          'Para Pihak wajib mematuhi Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) serta menyampaikan pemberitahuan tertulis paling lambat 3 x 24 jam apabila terjadi insiden kebocoran data.',
      },
      {
        id: 'b2b-pajak-7-2021',
        citation: 'Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP)',
        shortLabel: 'UU No. 7 Tahun 2021 (PPN, PPh Pasal 23 & Faktur Pajak)',
        topic: 'Ketentuan PPN, Pemotongan PPh Pasal 23, dan Penerbitan Faktur Pajak',
        applicability: 'Mengatur pajak atas pembayaran termin jasa/barang komersial.',
        keywords: /pajak|ppn|pph|faktur|7\s*tahun\s*2021|pembayaran|harga|biaya|termin/i,
        sampleClauseAyat:
          'Pembayaran nilai kontrak tunduk pada pemotongan Pajak Penghasilan (PPh Pasal 23) dan pengenaan Pajak Pertambahan Nilai (PPN) disertai Faktur Pajak resmi sesuai Undang-Undang Nomor 7 Tahun 2021.',
      },
      {
        id: 'b2b-sengketa-30-1999',
        citation: 'Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa',
        shortLabel: 'UU No. 30 Tahun 1999 (Penyelesaian Sengketa BANI / PN)',
        topic: 'Tahapan Musyawarah & Forum Penyelesaian Sengketa (BANI / Pengadilan Negeri)',
        applicability: 'Mengatur pilihan hukum dan domisili penyelesaian sengketa komersial.',
        keywords: /sengketa|perselisihan|arbitrase|bani|pengadilan negeri|30\s*tahun\s*1999|musyawarah/i,
        sampleClauseAyat:
          'Apabila sengketa tidak dapat diselesaikan secara musyawarah dalam 30 (tiga puluh) Hari Kalender, Para Pihak sepakat menyelesaikannya melalui forum hukum yang dipilih sesuai UU Nomor 30 Tahun 1999.',
      },
    ],
  },

  employment_hr: {
    domainId: 'employment_hr',
    domainLabel: 'Hukum Ketenagakerjaan & Perjanjian Kerja PKWT/PKWTT (UU Cipta Kerja & PP No. 35/2021)',
    shortBadge: 'Ketenagakerjaan (PP 35/2021)',
    description:
      'Perjanjian Kerja Waktu Tertentu (PKWT), Perjanjian Kerja Waktu Tidak Tertentu (PKWTT), hubungan industrial, hak kompensasi, dan disiplin kerja.',
    defaultFallbackLegalBasis:
      'UU No. 13 Tahun 2003 jo. UU No. 6 Tahun 2023 (UU Cipta Kerja) & Peraturan Pemerintah No. 35 Tahun 2021',
    blockedDomainsLabel: [
      'Hukum Perkawinan / Harta Bersama (UU No. 1 Tahun 1974)',
      'Hukum Pengambilalihan / Akuisisi Saham Korporasi',
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: 'emp-pp35-8-12',
        citation: 'Pasal 8 & Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021 tentang PKWT',
        shortLabel: 'Pasal 8 & 12 PP No. 35/2021 (Jangka Waktu PKWT & Larangan Probation)',
        topic: 'Jangka Waktu PKWT & Larangan Masa Percobaan (Probation) dalam PKWT',
        applicability: 'Wajib untuk PKWT: dilarang memuat masa percobaan (probation) karena batal demi hukum.',
        keywords: /pkwt|percobaan|probation|jangka waktu kerja|pasal 8|pasal 12|35\s*tahun\s*2021/i,
        sampleClauseAyat:
          'Sesuai Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021, Perjanjian Kerja Waktu Tertentu (PKWT) ini tidak mensyaratkan adanya masa percobaan kerja (probation).',
      },
      {
        id: 'emp-pp35-15-16',
        citation: 'Pasal 15 & Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021',
        shortLabel: 'Pasal 15–16 PP No. 35/2021 (Uang Kompensasi PKWT)',
        topic: 'Kewajiban Pembayaran Uang Kompensasi Berakhirnya PKWT secara Proporsional',
        applicability: 'Wajib dicantumkan dalam setiap kontrak kerja PKWT.',
        keywords: /kompensasi|uang kompensasi|pasal 15|pasal 16|berakhirnya pkwt/i,
        sampleClauseAyat:
          'Pada saat berakhirnya PKWT, Pengusaha wajib memberikan Uang Kompensasi kepada Pekerja yang dihitung secara proporsional sesuai masa kerja berdasarkan Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021.',
      },
      {
        id: 'emp-bpjs-24-2011',
        citation: 'Undang-Undang Nomor 24 Tahun 2011 tentang Badan Penyelenggara Jaminan Sosial (BPJS)',
        shortLabel: 'UU No. 24 Tahun 2011 (BPJS Kesehatan & Ketenagakerjaan)',
        topic: 'Kepesertaan Jaminan Sosial BPJS Kesehatan dan BPJS Ketenagakerjaan serta Tunjangan Hari Raya (Permenaker 6/2016)',
        applicability: 'Mengatur hak normatif pekerja atas upah, THR, dan jaminan sosial.',
        keywords: /bpjs|jaminan sosial|thr|tunjangan|upah|gaji|lembur|cuti|24\s*tahun\s*2011/i,
        sampleClauseAyat:
          'Pekerja berhak diikutsertakan dalam program BPJS Kesehatan dan BPJS Ketenagakerjaan sesuai Undang-Undang Nomor 24 Tahun 2011 serta memperoleh Tunjangan Hari Raya (THR) Keagamaan sesuai Permenaker Nomor 6 Tahun 2016.',
      },
      {
        id: 'emp-pphi-2-2004',
        citation: 'Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial (UU PPHI)',
        shortLabel: 'UU No. 2 Tahun 2004 (Perselisihan Hubungan Industrial)',
        topic: 'Penyelesaian Perselisihan Hubungan Industrial (Bipartit, Mediasi Disnaker, & PHI)',
        applicability: 'Mengatur mekanisme penyelesaian sengketa ketenagakerjaan.',
        keywords: /hubungan industrial|phi|disnaker|bipartit|phk|pemutusan hubungan kerja|2\s*tahun\s*2004/i,
        sampleClauseAyat:
          'Segala perselisihan hubungan industrial diselesaikan terlebih dahulu melalui perundingan bipartit, dan apabila tidak tercapai kesepakatan ditempuh mekanisme mediasi ketenagakerjaan sesuai Undang-Undang Nomor 2 Tahun 2004.',
      },
    ],
  },

  property_lease: {
    domainId: 'property_lease',
    domainLabel: 'Hukum Sewa Menyewa Properti, Gedung & Bangunan (Pasal 1548–1600 KUHPerdata)',
    shortBadge: 'Sewa Properti (Pasal 1548 KUHPerdata)',
    description:
      'Perjanjian sewa menyewa gedung kantor, ruko, gudang, tanah, atau hunian beserta uang jaminan (security deposit) dan pajak sewa.',
    defaultFallbackLegalBasis: 'Pasal 1548 s.d. Pasal 1600 KUHPerdata & PP No. 34 Tahun 2017',
    blockedDomainsLabel: [
      'Hukum Perkawinan (kecuali pelepasan aset rumah tangga pribadi)',
      'Hukum Ketenagakerjaan PKWT',
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: 'lease-kuhper-1548-1560',
        citation: 'Pasal 1548, Pasal 1550, & Pasal 1560 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1548–1560 KUHPerdata (Hak & Kewajiban Sewa Menyewa)',
        topic: 'Penyerahan Objek Sewa, Pemeliharaan, & Larangan Alih Sewa (Sub-Lease) Tanpa Izin',
        applicability: 'Mengatur kewajiban pokok Pihak Yang Menyewakan dan Penyewa atas objek properti.',
        keywords: /1548|1550|1560|sewa|menyewa|penyewa|objek sewa|pemeliharaan|alih sewa|sub-lease|deposit|jaminan sewa/i,
        sampleClauseAyat:
          'Pihak Yang Menyewakan menjamin kenikmatan tenteram atas Objek Sewa sesuai Pasal 1550 KUHPerdata, dan Pihak Penyewa wajib memelihara Objek Sewa sebagai penyewa yang baik sesuai Pasal 1560 KUHPerdata.',
      },
      {
        id: 'lease-kuhper-1576',
        citation: 'Pasal 1576 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1576 KUHPerdata (Jual Beli Tidak Memutuskan Sewa)',
        topic: 'Perlindungan Kelangsungan Masa Sewa Apabila Objek Sewa Dijual kepada Pihak Ketiga',
        applicability: 'Melindungi penyewa agar masa sewa tidak gugur apabila pemilik menjual gedung/properti.',
        keywords: /1576|jual beli tidak memutuskan sewa|peralihan kepemilikan|dijual/i,
        sampleClauseAyat:
          'Sesuai ketentuan Pasal 1576 KUHPerdata, jual beli atau peralihan kepemilikan atas Objek Sewa kepada pihak ketiga tidak memutuskan Perjanjian Sewa Menyewa ini sampai berakhirnya Masa Sewa.',
      },
      {
        id: 'lease-pp-34-2017',
        citation: 'Peraturan Pemerintah Nomor 34 Tahun 2017 tentang PPh Final Pasal 4 Ayat (2) Sewa Tanah/Bangunan',
        shortLabel: 'PP No. 34 Tahun 2017 (PPh Final 4(2) Sewa Bangunan 10%)',
        topic: 'Pajak Penghasilan (PPh Final Pasal 4 Ayat (2)) sebesar 10% atas Sewa Tanah dan/atau Bangunan',
        applicability: 'Wajib untuk kejelasan pemotongan PPh Final 10% atas transaksi sewa tanah/bangunan.',
        keywords: /34\s*tahun\s*2017|pph final|pasal 4 ayat|pajak sewa|harga sewa/i,
        sampleClauseAyat:
          'Atas pembayaran Harga Sewa tanah dan/atau bangunan dikenakan Pajak Penghasilan bersifat final (PPh Pasal 4 ayat (2)) sebesar 10% (sepuluh persen) sesuai Peraturan Pemerintah Nomor 34 Tahun 2017.',
      },
    ],
  },

  nda_privacy: {
    domainId: 'nda_privacy',
    domainLabel: 'Hukum Kerahasiaan Informasi (NDA) & Pelindungan Data Pribadi (UU No. 27/2022)',
    shortBadge: 'NDA & UU PDP No. 27/2022',
    description:
      'Perjanjian Kerahasiaan (Non-Disclosure Agreement), perlindungan rahasia dagang, dan pemrosesan data pribadi.',
    defaultFallbackLegalBasis:
      'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) & UU No. 30 Tahun 2000 tentang Rahasia Dagang',
    blockedDomainsLabel: ['Hukum Perkawinan / Keluarga (UU No. 1 Tahun 1974)'],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: 'nda-uupdp-27-2022',
        citation: 'Pasal 20, Pasal 35, & Pasal 46 Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)',
        shortLabel: 'UU No. 27 Tahun 2022 (UU PDP & Notifikasi 3x24 Jam)',
        topic: 'Kewajiban Pengendali/Prosesor Data Pribadi & Notifikasi Kebocoran Maksimal 3x24 Jam',
        applicability: 'Wajib untuk setiap pertukaran data pribadi dan informasi rahasia.',
        keywords: /27\s*tahun\s*2022|pdp|data pribadi|kebocoran|3\s*x\s*24|pengendali data|prosesor data/i,
        sampleClauseAyat:
          'Pihak Penerima wajib menerapkan langkah teknis pengamanan data sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi dan menyampaikan pemberitahuan tertulis maksimal 3 x 24 jam apabila terjadi insiden kebocoran data.',
      },
      {
        id: 'nda-rahasia-dagang-30-2000',
        citation: 'Undang-Undang Nomor 30 Tahun 2000 tentang Rahasia Dagang jo. Pasal 1338 KUHPerdata',
        shortLabel: 'UU No. 30 Tahun 2000 (Rahasia Dagang & Non-Disclosure)',
        topic: 'Perlindungan Informasi Rahasia Komersial, Teknis, & Larangan Pengungkapan Tanpa Izin',
        applicability: 'Mengatur ruang lingkup informasi rahasia, pengecualian standar, dan kewajiban pengembalian/pemusnahan data.',
        keywords: /30\s*tahun\s*2000|rahasia dagang|informasi rahasia|nda|non-disclosure|pengungkapan|pemusnahan/i,
        sampleClauseAyat:
          'Seluruh Informasi Rahasia yang diungkapkan dilindungi berdasarkan Undang-Undang Nomor 30 Tahun 2000 tentang Rahasia Dagang dan dilarang dipergunakan untuk kepentingan di luar Tujuan Kerjasama.',
      },
    ],
  },

  loan_financing: {
    domainId: 'loan_financing',
    domainLabel: 'Hukum Pinjam Meminjam Uang, Kredit & Pengakuan Hutang (Pasal 1754–1769 KUHPerdata)',
    shortBadge: 'Pinjam Meminjam & Hutang (Pasal 1754 KUHPerdata)',
    description:
      'Perjanjian pinjam meminjam uang, fasilitas pembiayaan, akta pengakuan hutang, dan pengikatan jaminan/agunan.',
    defaultFallbackLegalBasis: 'Pasal 1754 s.d. Pasal 1769 & Pasal 1131 KUHPerdata',
    blockedDomainsLabel: ['Hukum Ketenagakerjaan PKWT'],
    blockedRegulationRegex: /pp\s*35\s*tahun\s*2021|uang\s*kompensasi\s*pkwt/i,
    curatedLegalBases: [
      {
        id: 'loan-kuhper-1754',
        citation: 'Pasal 1754 s.d. Pasal 1769 & Pasal 1131 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        shortLabel: 'Pasal 1754 & 1131 KUHPerdata (Pinjam Meminjam & Jaminan Umum)',
        topic: 'Pokok Pinjaman, Jadwal Pelunasan, dan Jaminan Kebendaan/Umum Debitur',
        applicability: 'Mengatur kewajiban pengembalian pinjaman dan jaminan pelunasan.',
        keywords: /1754|1131|pinjam|pinjaman|hutang|utang|debitur|kreditur|cicilan|bunga|jaminan|agunan/i,
        sampleClauseAyat:
          'Penerima Pinjaman mengakui secara sah dan mengikat kewajiban pengembalian pokok pinjaman sesuai Pasal 1754 KUHPerdata dengan jaminan harta kekayaan sesuai Pasal 1131 KUHPerdata.',
      },
    ],
  },

  dispute_poa: {
    domainId: 'dispute_poa',
    domainLabel: 'Hukum Acara Perdata, Surat Kuasa Khusus & Penyelesaian Sengketa (HIR/RBg & KUHPerdata)',
    shortBadge: 'Litigasi, SK Khusus & Perdamaian',
    description:
      'Surat Kuasa Khusus (Pasal 1792 KUHPerdata & Pasal 123 HIR), Somasi, Gugatan, dan Akta Perdamaian (Dading Pasal 1851 KUHPerdata).',
    defaultFallbackLegalBasis: 'Pasal 1792–1819 KUHPerdata, Pasal 123 HIR, & Pasal 1851 KUHPerdata',
    blockedDomainsLabel: ['Hukum Perkawinan (kecuali perkara keluarga spesifik)'],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: 'poa-kuhper-1792-1851',
        citation: 'Pasal 1792, Pasal 1795, & Pasal 1851 KUHPerdata jo. Pasal 123 HIR / SEMA No. 6 Tahun 1994',
        shortLabel: 'Pasal 1792 & 1851 KUHPerdata (Surat Kuasa Khusus & Perdamaian)',
        topic: 'Pemberian Kuasa Khusus, Hak Substitusi/Retensi, dan Kesepakatan Perdamaian (Dading)',
        applicability: 'Mengatur wewenang penerima kuasa dan penyelesaian sengketa.',
        keywords: /1792|1795|1851|123\s*hir|surat kuasa|pemberi kuasa|penerima kuasa|perdamaian|dading|somasi|gugatan/i,
        sampleClauseAyat:
          'Pemberian kuasa khusus ini diberikan dengan Hak Substitusi dan Hak Retensi sesuai ketentuan Pasal 1792 dan Pasal 1812 Kitab Undang-Undang Hukum Perdata jo. Pasal 123 HIR.',
      },
    ],
  },

  family_inheritance: {
    domainId: 'family_inheritance',
    domainLabel: 'Hukum Keluarga, Perjanjian Perkawinan & Waris (UU No. 1/1974 & KUHPerdata)',
    shortBadge: 'Hukum Keluarga & Waris',
    description:
      'Perjanjian pranikah/pascakawinan (pisah harta) dan kesepakatan pembagian waris keluarga.',
    defaultFallbackLegalBasis: 'Pasal 29 & Pasal 35–36 UU No. 1 Tahun 1974 jo. UU No. 16 Tahun 2019',
    blockedDomainsLabel: ['Hukum Akuisisi Korporasi & KPPU'],
    blockedRegulationRegex: /kppu|57\s*tahun\s*2010|pasal\s*125\s*uu\s*pt/i,
    curatedLegalBases: [
      {
        id: 'fam-uu-1-1974',
        citation: 'Pasal 29, Pasal 35, & Pasal 36 UU No. 1 Tahun 1974 jo. UU No. 16 Tahun 2019 tentang Perkawinan',
        shortLabel: 'UU No. 1 Tahun 1974 (Perjanjian Perkawinan & Harta Bersama)',
        topic: 'Pengaturan Harta Bawaan, Harta Bersama, dan Perjanjian Perkawinan',
        applicability: 'Khusus untuk perjanjian perkawinan (prenuptial/postnuptial) atau harta keluarga.',
        keywords: /perkawinan|pranikah|pisah harta|harta bersama|waris/i,
        sampleClauseAyat:
          'Pengaturan harta benda dalam perkawinan dilaksanakan sesuai ketentuan Pasal 29 dan Pasal 35 Undang-Undang Nomor 1 Tahun 1974 tentang Perkawinan.',
      },
    ],
  },
};

function enrichDomainProfile(
  rawProfile: Omit<ContractDomainProfile, 'curatedLegalBases'> & {
    curatedLegalBases: CuratedLegalBasisEntry[];
  }
): ContractDomainProfile {
  return {
    ...rawProfile,
    curatedLegalBases: rawProfile.curatedLegalBases.map((b) => ({
      ...b,
      regReference: b.regReference || b.citation,
      recommendedAyatTemplate: b.recommendedAyatTemplate || b.sampleClauseAyat,
    })),
  };
}

/**
 * Detects the active contract's primary legal domain from its title, subtitle, category, and clauses.
 * Ensures corporate/acquisition/business contracts are never misclassified as family law.
 */
export function detectContractDomainProfile(doc: {
  title?: string;
  subtitle?: string;
  description?: string;
  category?: string;
  clauses?: LegalClause[];
  partyOne?: { name?: string; role?: string; description?: string };
  partyTwo?: { name?: string; role?: string; description?: string };
}): ContractDomainProfile {
  if (doc && 'domainId' in doc && 'curatedLegalBases' in doc) {
    return enrichDomainProfile(doc as any);
  }
  const headerPool = `${doc?.title || ''} ${doc?.subtitle || ''} ${doc?.description || ''} ${doc?.category || ''}`.toLowerCase();
  const clausesPool = (doc?.clauses || [])
    .map((c) => `${c.title || ''} ${c.legalBasis || ''} ${(c.content || []).join(' ')}`)
    .join(' ')
    .toLowerCase();
  const combinedPool = `${headerPool} ${clausesPool}`;

  // 1. Check Corporate M&A / Acquisition / Share Purchase / Investment first
  if (
    /akuisisi|pengambilalihan|merger|peleburan|jual beli saham|saham|share purchase|cspa|spa|pemegang saham|shareholder|investasi|penyertaan modal|joint venture|rups|kppu|uu\s*pt|40\s*tahun\s*2007/i.test(
      headerPool
    ) ||
    /pengambilalihan saham|akuisisi saham|akta pemindahan hak atas saham|daftar pemegang saham|pasal 125|pasal 126|pasal 127|pasal 56/i.test(
      clausesPool
    )
  ) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.mna_corporate);
  }

  // 2. Check Employment / PKWT / PKWTT
  if (
    /pkwt|pkwtt|perjanjian kerja|ketenagakerjaan|karyawan|pekerja|hubungan kerja|35\s*tahun\s*2021/i.test(
      headerPool
    )
  ) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.employment_hr);
  }

  // 3. Check Property Lease (Sewa Menyewa)
  if (
    /sewa\s*menyewa|perjanjian\s*sewa|penyewa|objek\s*sewa|ruko|gedung|apartemen|gudang|1548/i.test(
      headerPool
    )
  ) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.property_lease);
  }

  // 4. Check NDA / Privacy
  if (
    /kerahasiaan|non-disclosure|\bnda\b|rahasia dagang|pelindungan data pribadi/i.test(
      headerPool
    )
  ) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.nda_privacy);
  }

  // 5. Check Power of Attorney / Litigation / Dading
  if (
    /surat kuasa|surat tugas|aanmaning|bpsk|laps|gugatan|somasi|perdamaian|dading/i.test(
      headerPool
    )
  ) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.dispute_poa);
  }

  // 6. Check Loan / Debt
  if (/pinjam\s*meminjam|pengakuan\s*hutang|pengakuan\s*utang|fasilitas\s*kredit|1754/i.test(headerPool)) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.loan_financing);
  }

  // 7. ONLY classify as Family/Marriage Law if the document header explicitly says so (and not corporate/business)
  if (
    /perjanjian\s*perkawinan|pranikah|prenuptial|postnuptial|pisah\s*harta|pembagian\s*waris|ahli\s*waris/i.test(
      headerPool
    ) &&
    !/pt\s|perseroan|akuisisi|saham|komersial|jasa|proyek/i.test(combinedPool)
  ) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.family_inheritance);
  }

  // Default to Commercial B2B
  return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.commercial_b2b);
}

/**
 * Finds the best matching CuratedLegalBasisEntry for a given user instruction or clause text
 * within the active contract's domain profile.
 */
export function matchCuratedLegalBasisForRequest(
  profile: ContractDomainProfile,
  requestOrClauseText: string
): CuratedLegalBasisEntry & {
  regReference: string;
  recommendedAyatTemplate: string;
} {
  const lower = (requestOrClauseText || '').toLowerCase();
  for (const entry of profile.curatedLegalBases) {
    if (entry.keywords.test(lower)) {
      return entry;
    }
  }
  return profile.curatedLegalBases[0];
}

/**
 * Stricter Domain-Context Validation Layer for Compliance Heatmap & AI Suggestions:
 * Supports both (doc, suggestion) and (suggestion, domainProfileOrDoc) calling conventions.
 * Validates whether a proposed regulation / legalBasis / clause text is valid for the active document.
 * Rejects non-relevant domains (such as Family/Marriage Law on Business/Acquisition contracts)
 * and remaps to the verified curated legal basis for the contract type.
 */
export function validateRegulatorySuggestionAgainstDomain(
  arg1: any,
  arg2?: any,
  arg3?: string
): RequirementCheckResult {
  // Support 3-arg call: (doc, legalBasisString, contextString)
  if (typeof arg2 === 'string') {
    const profile = detectContractDomainProfile(arg1);
    return validateRegulatorySuggestionAgainstDomain(
      {
        legalBasis: arg2,
        regReference: arg2,
        recommendedAyat: arg3 || '',
        title: arg3 || '',
      },
      profile
    );
  }

  const isArg2ProfileOrDoc =
    arg2 &&
    typeof arg2 === 'object' &&
    ('domainId' in arg2 || 'curatedLegalBases' in arg2 || 'clauses' in arg2);

  const profile: ContractDomainProfile = isArg2ProfileOrDoc
    ? detectContractDomainProfile(arg2)
    : detectContractDomainProfile(arg1);

  const suggestion = isArg2ProfileOrDoc ? arg1 || {} : arg2 || {};

  const combinedProposalText = [
    suggestion.regId || '',
    suggestion.regReference || '',
    suggestion.regShortLabel || '',
    suggestion.regFullTitle || '',
    suggestion.legalBasis || '',
    suggestion.recommendedAyat || '',
    suggestion.title || '',
    suggestion.category || '',
    suggestion.userInstruction || '',
  ].join(' ');

  const rejectedIrrelevantBases: string[] = [];
  let hasBlockedContamination = false;

  // Check if the proposed suggestion contains blocked non-relevant domains (e.g. Family/Marriage Law on Business/Acquisition)
  if (
    profile.domainId !== 'family_inheritance' &&
    FAMILY_MARRIAGE_BLOCK_REGEX.test(combinedProposalText)
  ) {
    hasBlockedContamination = true;
    rejectedIrrelevantBases.push(
      'UU No. 1 Tahun 1974 / Hukum Perkawinan & Harta Bersama (Ditolak oleh Domain Validator: Tidak relevan untuk kontrak Akuisisi/Korporasi/Bisnis)'
    );
  }

  if (
    profile.domainId === 'mna_corporate' &&
    /pasal\s*1548|sewa\s*menyewa\s*kos|uang\s*kompensasi\s*pkwt\s*pp\s*35/i.test(
      combinedProposalText
    ) &&
    !/karyawan|sewa/i.test(suggestion.userInstruction || '')
  ) {
    hasBlockedContamination = true;
    rejectedIrrelevantBases.push(
      'Regulasi Non-Korporasi / Sewa Hunian / PKWT Individual (Ditolak: Tidak sesuai tujuan Perjanjian Akuisisi & M&A)'
    );
  }

  const matchedCurated = matchCuratedLegalBasisForRequest(
    profile,
    suggestion.userInstruction ||
      suggestion.title ||
      suggestion.regReference ||
      suggestion.regShortLabel ||
      ''
  );

  const rawBasis = (
    suggestion.legalBasis ||
    suggestion.regReference ||
    suggestion.regShortLabel ||
    ''
  ).trim();

  const isRawBasisValidAndAligned =
    Boolean(rawBasis) &&
    !hasBlockedContamination &&
    (profile.domainId !== 'mna_corporate' ||
      /uu\s*no\.?\s*40\s*tahun\s*2007|uu\s*pt|pasal\s*(55|56|57|75|88|89|92|98|125|126|127|128)|kppu|5\s*tahun\s*1999|57\s*tahun\s*2010|1320|1338|1457|1491|1266|1267|1243|27\s*tahun\s*2022|7\s*tahun\s*2021|30\s*tahun\s*1999|11\s*tahun\s*2008|1\s*tahun\s*2024|24\s*tahun\s*2009|10\s*tahun\s*2020/i.test(
        rawBasis
      ));

  const verifiedLegalBasis = isRawBasisValidAndAligned
    ? rawBasis
    : matchedCurated.citation;

  const rejectionReason = hasBlockedContamination
    ? rejectedIrrelevantBases.join('; ')
    : undefined;

  const verificationNote = hasBlockedContamination
    ? `Requirement Check menolak rujukan yang tidak relevan (${rejectedIrrelevantBases.join(
        '; '
      )}) dan menyelaraskan dasar hukum ke ${matchedCurated.shortLabel} sesuai tujuan ${
        profile.shortBadge
      }.`
    : `Requirement Check Terverifikasi: Dasar hukum (${verifiedLegalBasis}) telah sesuai dengan domain ${profile.shortBadge} (${matchedCurated.topic}).`;

  const baseResult: RequirementCheckResult = {
    passed: !hasBlockedContamination,
    isValid: !hasBlockedContamination,
    wasRemapped: hasBlockedContamination || !isRawBasisValidAndAligned,
    domainId: profile.domainId,
    domainLabel: profile.domainLabel,
    verifiedLegalBasis,
    replacementLegalBasis: matchedCurated.citation,
    replacementAyat: matchedCurated.sampleClauseAyat,
    matchedCuratedTopic: matchedCurated.topic,
    selectedLegalBasis: matchedCurated,
    allowedLegalBases: profile.curatedLegalBases,
    rejectedIrrelevantBases,
    rejectedDomainsSummary: profile.blockedDomainsLabel,
    rejectionReason,
    verificationNote,
    title: suggestion.title || matchedCurated.topic.toUpperCase(),
    content: suggestion.recommendedAyat
      ? [suggestion.recommendedAyat]
      : [`(1) ${matchedCurated.sampleClauseAyat}`],
    legalBasis: verifiedLegalBasis,
    riskLevel: 'Standar',
  };
  baseResult.requirementCheck = baseResult;
  return baseResult;
}

/**
 * Runs a pre-flight Requirement Check cross-referencing the user's request and optional legal basis
 * against the active contract's curated legal bases.
 * Supports both:
 *   1. runAiRequirementCheck({ doc, userInstruction, clauseTitle, clauseContent, proposedLegalBasis })
 *   2. runAiRequirementCheck(docOrProfile, userInstruction, proposedLegalBasis)
 */
export function runAiRequirementCheck(
  arg1: any,
  userInstruction?: string,
  proposedLegalBasis?: string
): RequirementCheckResult {
  if (
    arg1 &&
    typeof arg1 === 'object' &&
    ('doc' in arg1 || 'clauseTitle' in arg1 || 'clauseContent' in arg1 || 'proposedLegalBasis' in arg1) &&
    userInstruction === undefined
  ) {
    const sanitized = sanitizeClauseForContractDomain(
      arg1.doc || {},
      {
        title: arg1.clauseTitle || 'KETENTUAN PASAL',
        content: Array.isArray(arg1.clauseContent) ? arg1.clauseContent : [],
        legalBasis: arg1.proposedLegalBasis || '',
        riskLevel: arg1.riskLevel || 'Standar',
      },
      arg1.userInstruction || ''
    );
    return {
      ...sanitized.requirementCheck,
      title: sanitized.title,
      content: sanitized.content,
      legalBasis: sanitized.legalBasis,
      riskLevel: sanitized.riskLevel,
      requirementCheck: sanitized.requirementCheck,
    };
  }

  const profile = detectContractDomainProfile(arg1);
  return validateRegulatorySuggestionAgainstDomain(
    {
      userInstruction: userInstruction || '',
      legalBasis: proposedLegalBasis,
      regReference: proposedLegalBasis,
      title: userInstruction || '',
    },
    profile
  );
}

/**
 * Sanitizes any AI-generated or fallback clause content so that if an upstream model
 * accidentally mentions marriage law / spousal consent on a business/acquisition contract,
 * it is replaced with the curated domain-appropriate legal provision.
 */
export function sanitizeClauseForContractDomain(
  doc: any,
  clauseData: {
    id?: string;
    number?: string;
    title: string;
    content: string[];
    legalBasis: string;
    riskLevel?: 'Standar' | 'Perhatian' | 'Kritis' | string;
  },
  userInstruction?: string
): {
  title: string;
  content: string[];
  legalBasis: string;
  riskLevel: 'Standar' | 'Perhatian' | 'Kritis';
  wasSanitized: boolean;
  sanitizationReason?: string;
  requirementCheck: RequirementCheckResult;
} {
  const profile = detectContractDomainProfile(doc);
  const check = validateRegulatorySuggestionAgainstDomain(
    {
      title: clauseData.title,
      legalBasis: clauseData.legalBasis,
      recommendedAyat: (clauseData.content || []).join(' '),
      userInstruction,
    },
    profile
  );

  const matchedCurated = matchCuratedLegalBasisForRequest(
    profile,
    userInstruction || clauseData.title
  );

  let contentModified = false;
  const sanitizedContent = (clauseData.content || []).map((ayat, idx) => {
    if (
      profile.domainId !== 'family_inheritance' &&
      FAMILY_MARRIAGE_BLOCK_REGEX.test(ayat)
    ) {
      contentModified = true;
      return `(${idx + 1}) ${matchedCurated.sampleClauseAyat}`;
    }
    return ayat;
  });

  const titleModified =
    profile.domainId !== 'family_inheritance' &&
    FAMILY_MARRIAGE_BLOCK_REGEX.test(clauseData.title);

  const sanitizedTitle = titleModified
    ? matchedCurated.topic.toUpperCase()
    : clauseData.title;

  const normRisk: 'Standar' | 'Perhatian' | 'Kritis' =
    clauseData.riskLevel === 'Kritis' || clauseData.riskLevel === 'Perhatian'
      ? clauseData.riskLevel
      : 'Standar';

  const wasSanitized =
    !check.passed || check.wasRemapped || contentModified || titleModified;

  return {
    title: sanitizedTitle,
    content:
      sanitizedContent.length > 0
        ? sanitizedContent
        : [`(1) ${matchedCurated.sampleClauseAyat}`],
    legalBasis: check.verifiedLegalBasis,
    riskLevel: normRisk,
    wasSanitized,
    sanitizationReason: check.rejectionReason || check.verificationNote,
    requirementCheck: check,
  };
}

/**
 * Supports both (clauseData, domainProfileOrDoc, userInstruction) AND (domainProfileOrDoc, clauseData, userInstruction).
 */
export function sanitizeClauseAgainstDomain(
  arg1: any,
  arg2: any,
  userInstruction?: string
) {
  const isArg1Clause =
    arg1 &&
    typeof arg1 === 'object' &&
    Array.isArray(arg1.content) &&
    !('curatedLegalBases' in arg1) &&
    !('clauses' in arg1);

  if (isArg1Clause) {
    return sanitizeClauseForContractDomain(arg2, arg1, userInstruction);
  }
  return sanitizeClauseForContractDomain(arg1, arg2, userInstruction);
}

/**
 * Builds the mandatory 'Requirement Check' prompt instruction block injected into all AI endpoints
 * so the LLM cross-references the user's request against the curated list of legal bases for the contract.
 */
export function buildAiRequirementCheckPromptBlock(
  doc: any,
  userRequest: string = ''
): string {
  const profile = detectContractDomainProfile(doc);
  const matchedCurated = matchCuratedLegalBasisForRequest(profile, userRequest);

  const curatedListFormatted = profile.curatedLegalBases
    .map(
      (b, idx) =>
        `   ${idx + 1}. [${b.shortLabel}] -> ${b.citation}\n      Topik & Tujuan: ${b.topic} (${b.applicability})`
    )
    .join('\n');

  return `=== MANDATORY STEP 1: AI REQUIREMENT CHECK & DOMAIN CROSS-REFERENCE ===
Sebelum menyusun atau merevisi pasal, Anda WAJIB melakukan proses "Requirement Check" (Cek Kebutuhan & Validasi Silang Domain Hukum):
1. DOKUMEN AKTIF SAAT INI: "${doc?.title || 'Perjanjian'}"
2. DOMAIN HUKUM KONTRAK TERDETEKSI: ${profile.domainLabel}
3. PERMINTAAN SPESIFIK PENGGUNA: "${userRequest || doc?.title || 'Analisis Kontrak'}"
4. DAFTAR DASAR HUKUM TERKURASI YANG SAH UNTUK KONTRAK INI (CURATED LEGAL BASES):
${curatedListFormatted}

5. ATURAN PENOLAKAN TEGAS (STRICT DOMAIN REJECTION):
   - DILARANG KERAS menggunakan atau menyarankan dasar hukum dari domain yang TIDAK RELEVAN berikut: ${profile.blockedDomainsLabel.join(
     ', '
   )}.
   - Jangan pernah mencampuradukkan Hukum Perkawinan (UU No. 1 Tahun 1974 / Harta Bersama / Persetujuan Suami-Istri) ke dalam kontrak Bisnis, Korporasi, atau Akuisisi Saham (M&A)!
   - Cocokkan permintaan pengguna secara presisi dengan salah satu Dasar Hukum Terkurasi di atas (Rujukan Utama yang Paling Relevan: ${
    matchedCurated.citation
  } — ${matchedCurated.topic}).
   - Tolak setiap asumsi klausul generik yang tidak nyambung dengan tujuan draf "${
     doc?.title || 'Perjanjian'
   }".
=======================================================================`;
}

export const buildRequirementCheckSystemPrompt =
  buildAiRequirementCheckPromptBlock;

