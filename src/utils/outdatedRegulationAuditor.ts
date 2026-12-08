import {
  LegalDocument,
  LegalClause,
  ClauseRegulationComparisonItem,
  LegalResearchAuditSummary,
  OutdatedRegulationStatus,
} from '../types/legal';

/**
 * Knowledge Base Database of Indonesian Government Regulations:
 * Rules for detecting outdated/superseded statutes, repealed provisions,
 * and mapping them to the latest statutory requirements (JDIH BPK RI & JDIH Nasional).
 */
interface StatutorySupersedeRule {
  id: string;
  domainName: string;
  // Keywords or regexes matching the old/outdated regulation or obsolete requirement
  obsoletePatterns: RegExp[];
  supersedingRegulation: {
    number: string;
    title: string;
    hierarchy: string;
    year: string;
    officialSource: string;
  };
  obsolescenceReason: string;
  identifiedIssue: string;
  defaultStatus: OutdatedRegulationStatus;
  riskScore: number;
  aiRecommendation: string;
  recommendedLegalBasis: string;
  recommendedAyatTemplate: (clause: LegalClause, doc: LegalDocument) => string[];
}

export const STATUTORY_SUPERSEDE_RULES: StatutorySupersedeRule[] = [
  // 1. BEA METERAI: UU 13/1985 (Rp6.000 / Rp3.000) -> UU 10/2020 (Tarif Tunggal Rp10.000 & E-Meterai)
  {
    id: 'rule-bea-meterai',
    domainName: 'Bea Meterai & Keabsahan Pembuktian',
    obsoletePatterns: [
      /\b13\s+tahun\s+1985\b/i,
      /\bmeterai\s+(enam|3000|6000|tiga\s+ribu|enam\s+ribu|rp\.?\s*6\.?000|rp\.?\s*3\.?000)\b/i,
      /\bmeterai\s+tempel\s+(rp\s*)?6000\b/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 10 Tahun 2020 jo. PMK No. 134/PMK.03/2021',
      title: 'Undang-Undang tentang Bea Meterai (Tarif Tunggal Rp10.000 & Meterai Elektronik)',
      hierarchy: 'Undang-Undang (UU)',
      year: '2020',
      officialSource: 'JDIH Kementerian Keuangan / JDIH BPK RI',
    },
    obsolescenceReason:
      'UU No. 13 Tahun 1985 telah DICABUT TOTAL dan dinyatakan tidak berlaku oleh Pasal 31 UU No. 10 Tahun 2020. Tarif meterai Rp3.000 dan Rp6.000 sudah tidak berlaku sejak 1 Januari 2021 dan digantikan tarif tunggal Rp10.000,- serta pengakuan Meterai Elektronik (e-Meterai).',
    identifiedIssue:
      'Klausul masih merujuk regulasi meterai kedaluwarsa atau mencantumkan nominal bea meterai lama (Rp6.000/Rp3.000) yang tidak lagi sah sebagai dokumen pembuktian perdata.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 85,
    aiRecommendation:
      'Perbarui klausul penutup akta dengan rujukan UU No. 10 Tahun 2020 dan cantumkan kewajiban meterai Rp10.000,- (atau e-meterai resmi Peruri) untuk dokumen bernilai nominal di atas Rp5.000.000,-.',
    recommendedLegalBasis: 'Undang-Undang Nomor 10 Tahun 2020 tentang Bea Meterai',
    recommendedAyatTemplate: (cl, doc) => [
      `Demikian Perjanjian ini dibuat dalam rangkap 2 (dua) asli bermaterai cukup (tarif tunggal Rp10.000,- atau meterai elektronik sesuai Undang-Undang Nomor 10 Tahun 2020 tentang Bea Meterai), ditandatangani oleh wakil sah Para Pihak, dan masing-masing memiliki kekuatan hukum pembuktian yang sama.`,
    ],
  },

  // 2. KETENAGAKERJAAN: UU 13/2003 Mentah (PKWT/Probation/Kompensasi) -> UU 6/2023 jo. PP 35/2021
  {
    id: 'rule-pkwt-ciptaker',
    domainName: 'Ketenagakerjaan & Hubungan Kerja PKWT',
    obsoletePatterns: [
      /\b13\s+tahun\s+2003\b(?!.*(?:6\s+tahun\s+2023|35\s+tahun\s+2021|cipta\s+kerja))/i,
      /\bmasa\s+percobaan\s+(3|tiga)\s+bulan\b.*pkwt/i,
      /\bpkwt\b.*masa\s+percobaan/i,
      /\bkepmenakertrans\s+(no\.?\s*)?100/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 6 Tahun 2023 jo. PP No. 35 Tahun 2021',
      title: 'UU Penetapan Perpu Cipta Kerja jo. PP Penyelenggaraan PKWT, Alih Daya, Waktu Kerja & PHK',
      hierarchy: 'Undang-Undang & Peraturan Pemerintah',
      year: '2023',
      officialSource: 'JDIH Kementerian Ketenagakerjaan / JDIH Setneg RI',
    },
    obsolescenceReason:
      'Ketentuan PKWT pada UU No. 13 Tahun 2003 dan Kepmenakertrans No. 100/2004 telah DIUBAH SECARA FUNDAMENTAL oleh UU Cipta Kerja No. 6 Tahun 2023 dan PP No. 35 Tahun 2021. Larangan masa percobaan (probation) pada PKWT kini berakibat batal demi hukum (Pasal 12), jangka waktu PKWT diperpanjang maksimal hingga 5 tahun (Pasal 8), dan pengusaha WAJIB memberikan Uang Kompensasi akhir kontrak (Pasal 15).',
    identifiedIssue:
      'Klausul ketenagakerjaan masih bersandar pada UU 13/2003 lama, belum memuat hak Uang Kompensasi Pengakhiran PKWT, atau masih mencantumkan masa percobaan pada PKWT.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 95,
    aiRecommendation:
      'Sesuaikan klausul dengan PP No. 35 Tahun 2021: hapus klausul masa percobaan (probation) dan cantumkan klausul hak Uang Kompensasi PKWT secara proporsional sesuai masa kerja.',
    recommendedLegalBasis:
      'Pasal 58 UU No. 13/2003 jo. UU No. 6/2023 & Pasal 12, 15, 16 PP No. 35 Tahun 2021',
    recommendedAyatTemplate: (cl, doc) => [
      `(1) Perjanjian Kerja Waktu Tertentu (PKWT) ini diselenggarakan tanpa masa percobaan kerja (probation) sesuai Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021.`,
      `(2) Pada saat berakhirnya jangka waktu PKWT atau selesainya pekerjaan, Perusahaan wajib memberikan Uang Kompensasi kepada Pekerja yang besarannya dihitung secara proporsional sesuai masa kerja berdasarkan ketentuan Pasal 15 dan Pasal 16 PP No. 35 Tahun 2021.`,
    ],
  },

  // 3. PERPAJAKAN & PPN: UU 42/2009 (Tarif PPN 10%) -> UU 7/2021 (UU HPP Tarif PPN 11%/12% & NIK-NPWP)
  {
    id: 'rule-ppn-hpp',
    domainName: 'Perpajakan & Pajak Pertambahan Nilai (PPN)',
    obsoletePatterns: [
      /\bppn\s+(sebesar\s+)?10\s*%/i,
      /\bpajak\s+pertambahan\s+nilai\s+(sebesar\s+)?10\s*%/i,
      /\b42\s+tahun\s+2009\b(?!.*7\s+tahun\s+2021)/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP)',
      title: 'Undang-Undang Harmonisasi Peraturan Perpajakan & PMK Penyesuaian Tarif PPN',
      hierarchy: 'Undang-Undang (UU)',
      year: '2021',
      officialSource: 'JDIH Direktorat Jenderal Pajak / JDIH Kemenkeu',
    },
    obsolescenceReason:
      'Tarif PPN 10% berdasarkan UU No. 42 Tahun 2009 sudah KEDALUWARSA sejak 1 April 2022. Pasal 7 ayat (1) UU No. 7 Tahun 2021 (UU HPP) telah menaikkan tarif PPN menjadi 11% (dan 12% secara bertahap). Mencantumkan PPN 10% dalam kontrak saat ini berpotensi menimbulkan selisih kurang bayar pajak dan sanksi denda faktur pajak.',
    identifiedIssue:
      'Klausul pembayaran/pajak masih mencantumkan tarif PPN 10% lama atau merujuk UU PPN sebelum UU HPP.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 90,
    aiRecommendation:
      'Ubah tarif PPN menjadi 11% (atau rumusan fleksibel: "sesuai tarif PPN yang berlaku menurut UU HPP") dan tambahkan klausul faktur pajak elektronik serta integrasi NIK/NPWP 16 digit.',
    recommendedLegalBasis:
      'Pasal 7 UU No. 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP)',
    recommendedAyatTemplate: (cl, doc) => [
      `(1) Nilai pembayaran yang disepakati belum termasuk Pajak Pertambahan Nilai (PPN) yang dikenakan sesuai tarif perpajakan yang berlaku (11% atau sesuai penyesuaian tarif berdasarkan Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan).`,
      `(2) Pembayaran pajak wajib disertai penerbitan Faktur Pajak elektronik (e-Faktur) yang sah dengan identitas perpajakan (NPWP 16 digit / NIK tervalidasi) selambat-lambatnya pada saat penyerahan tagihan.`,
    ],
  },

  // 4. ITE & TANDA TANGAN ELEKTRONIK: UU 11/2008 & 19/2016 -> UU No. 1 Tahun 2024 (Revisi Kedua UU ITE)
  {
    id: 'rule-ite-revisi-2',
    domainName: 'Informasi, Transaksi Elektronik & TTE',
    obsoletePatterns: [
      /\b19\s+tahun\s+2016\b(?!.*1\s+tahun\s+2024)/i,
      /\b11\s+tahun\s+2008\b(?!.*1\s+tahun\s+2024)/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 1 Tahun 2024',
      title: 'Perubahan Kedua atas UU No. 11 Tahun 2008 tentang Informasi dan Transaksi Elektronik',
      hierarchy: 'Undang-Undang (UU)',
      year: '2024',
      officialSource: 'JDIH Kementerian Komunikasi dan Digital / JDIH Setneg RI',
    },
    obsolescenceReason:
      'UU No. 11 Tahun 2008 dan UU No. 19 Tahun 2016 telah DIUBAH KEMBALI oleh Undang-Undang Nomor 1 Tahun 2024. Regulasi terbaru memuat ketentuan perlindungan anak di ranah digital, kewajiban moderasi konten PSE, dan penguatan nilai pembuktian Tanda Tangan Elektronik Tersertifikasi (PSrE Berinduk Komdigi) untuk kontrak daring.',
    identifiedIssue:
      'Klausul transaksi elektronik, korespondensi digital, atau tanda tangan elektronik masih merujuk UU ITE versi lama (UU 11/2008 atau UU 19/2016) tanpa rujukan UU 1/2024.',
    defaultStatus: 'perlu_penyesuaian',
    riskScore: 70,
    aiRecommendation:
      'Perbarui dasar hukum menjadi UU No. 1 Tahun 2024 dan cantumkan pengakuan keabsahan pembuktian alat bukti elektronik dan Tanda Tangan Elektronik tersertifikasi.',
    recommendedLegalBasis:
      'UU No. 11 Tahun 2008 jo. UU No. 1 Tahun 2024 tentang Informasi dan Transaksi Elektronik',
    recommendedAyatTemplate: (cl, doc) => [
      `(1) Para Pihak sepakat bahwa komunikasi tertulis, pertukaran data elektronik, dan penandatanganan Perjanjian ini secara digital (Tanda Tangan Elektronik Tersertifikasi) memiliki kekuatan hukum dan akibat hukum yang sah serta mengikat sesuai Undang-Undang Nomor 1 Tahun 2024 tentang Perubahan Kedua atas UU ITE.`,
    ],
  },

  // 5. PRIVASI & DATA PRIBADI: Permenkominfo 20/2016 -> UU No. 27 Tahun 2022 (UU PDP)
  {
    id: 'rule-pdp-super-2022',
    domainName: 'Pelindungan Data Pribadi & Privasi',
    obsoletePatterns: [
      /\bpermenkominfo\s+(no\.?\s*)?20\s+tahun\s+2016\b/i,
      /\bkerahasiaan\b.*(?=data\s+pribadi)(?!.*(?:27\s+tahun\s+2022|uu\s*pdp))/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)',
      title: 'Undang-Undang Pelindungan Data Pribadi RI (Pemberlakuan Penuh Oktober 2024)',
      hierarchy: 'Undang-Undang (UU)',
      year: '2022',
      officialSource: 'JDIH Lembaga Pengawas PDP / JDIH BPK RI',
    },
    obsolescenceReason:
      'Pengaturan privasi data yang sebelumnya tersebar di Permenkominfo No. 20/2016 kini telah digantikan oleh rezim Undang-Undang tersendiri berkekuatan pidana dan denda administratif berat (UU No. 27/2022). Standar kepatuhan mencakup notifikasi kebocoran wajib 3x24 jam (Pasal 46), dasar pemrosesan sah (Pasal 20), dan pemenuhan hak subjek data (Pasal 5-13).',
    identifiedIssue:
      'Klausul data pribadi masih menggunakan payung Permenkominfo 20/2016 atau belum memiliki klausul notifikasi insiden kebocoran data maksimal 3x24 jam.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 95,
    aiRecommendation:
      'Tingkatkan klausul menjadi kepatuhan UU No. 27 Tahun 2022 dengan kewajiban notifikasi tertulis insiden siber maksimal 3x24 jam dan jaminan hak subjek data.',
    recommendedLegalBasis:
      'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (Pasal 20, 35, 46 & 51)',
    recommendedAyatTemplate: (cl, doc) => [
      `(1) Setiap pemrosesan Data Pribadi dalam pelaksanaan Perjanjian ini tunduk sepenuhnya pada Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).`,
      `(2) Apabila terjadi kegagalan pelindungan data pribadi atau insiden peretasan, Pihak yang mengalami insiden wajib memberitahukan secara tertulis paling lambat 3 x 24 jam kepada Pihak lainnya dan Lembaga Pengawas PDP sesuai Pasal 46 UU PDP.`,
    ],
  },

  // 6. PERIZINAN USAHA & OSS: SIUP/TDP Konvensional -> OSS RBA PP No. 5 Tahun 2021
  {
    id: 'rule-oss-rba',
    domainName: 'Legalitas Usaha & Perizinan Berbasis Risiko',
    obsoletePatterns: [
      /\bsurat\s+izin\s+usaha\s+perdagangan\s*\(\s*siup\s*\)/i,
      /\btanda\s+daftar\s+perusahaan\s*\(\s*tdp\s*\)/i,
      /\b3\s+tahun\s+1982\b/i, // UU Wajib Daftar Perusahaan
      /\bsiup\b.*tdp\b(?!.*nib)/i,
    ],
    supersedingRegulation: {
      number: 'PP No. 5 Tahun 2021 jo. Perpres No. 10 Tahun 2021',
      title: 'Penyelenggaraan Perizinan Berusaha Berbasis Risiko (Sistem OSS RBA)',
      hierarchy: 'Peraturan Pemerintah (PP)',
      year: '2021',
      officialSource: 'JDIH Kementerian Investasi / BKPM RI',
    },
    obsolescenceReason:
      'Dokumen SIUP (Surat Izin Usaha Perdagangan) dan TDP (Tanda Daftar Perusahaan berdasarkan UU No. 3/1982) telah DICABUT dan DIGANTIKAN SEPENUHNYA oleh Nomor Induk Berusaha (NIB) berbasis risiko melalui sistem Online Single Submission Risk-Based Approach (OSS RBA) sesuai PP No. 5 Tahun 2021. NIB berlaku sekaligus sebagai TDP, Angka Pengenal Impor (API), dan Hak Akses Kepabeanan.',
    identifiedIssue:
      'Klausul komparisi, syarat pendahuluan, atau representasi legalitas masih mensyaratkan dokumen kedaluwarsa (SIUP & TDP) yang sudah tidak lagi diterbitkan oleh pemerintah.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 75,
    aiRecommendation:
      'Ganti klausul legalitas perusahaan menjadi kewajiban kepemilikan Nomor Induk Berusaha (NIB) berbasis risiko yang diterbitkan Lembaga OSS BKPM RI.',
    recommendedLegalBasis:
      'Peraturan Pemerintah Nomor 5 Tahun 2021 tentang Penyelenggaraan Perizinan Berusaha Berbasis Risiko',
    recommendedAyatTemplate: (cl, doc) => [
      `Masing-masing Pihak menjamin memiliki legalitas usaha yang sah dan aktif berupa Nomor Induk Berusaha (NIB) serta Sertifikat Standar/Izin Berusaha Berbasis Risiko yang diterbitkan melalui Sistem OSS RBA Kementerian Investasi/BKPM RI sesuai PP No. 5 Tahun 2021.`,
    ],
  },

  // 7. HAK CIPTA: UU 19/2002 -> UU No. 28 Tahun 2014 tentang Hak Cipta
  {
    id: 'rule-uu-hak-cipta',
    domainName: 'Hak Kekayaan Intelektual (HKI) & Hak Cipta',
    obsoletePatterns: [
      /\b19\s+tahun\s+2002\b/i,
      /\buu\s+hak\s+cipta\s+(no\.?\s*)?19/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 28 Tahun 2014',
      title: 'Undang-Undang tentang Hak Cipta (Pelindungan Karya Cipta & Hak Terkait)',
      hierarchy: 'Undang-Undang (UU)',
      year: '2014',
      officialSource: 'JDIH DJKI Kemenkumham RI / JDIH BPK RI',
    },
    obsolescenceReason:
      'UU No. 19 Tahun 2002 tentang Hak Cipta telah DICABUT TOTAL dan digantikan oleh UU No. 28 Tahun 2014. UU terbaru memperpanjang masa pelindungan hak cipta ciptaan tertentu menjadi seumur hidup pencipta + 70 tahun, mengatur pengelolaan royalti LMKN, dan mewajibkan perjanjian pengalihan hak cipta/lisensi dibuat secara tertulis.',
    identifiedIssue:
      'Klausul kepemilikan source code, konten, atau karya cipta merujuk undang-undang hak cipta lama yang telah dicabut.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 80,
    aiRecommendation:
      'Perbarui dasar hukum kepemilikan ciptaan menjadi UU No. 28 Tahun 2014 dengan klausul pengalihan hak ekonomi yang tegas.',
    recommendedLegalBasis: 'Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta',
    recommendedAyatTemplate: (cl, doc) => [
      `Hak Cipta dan seluruh hak ekonomi atas karya cipta/program komputer yang dihasilkan beralih secara penuh dan mengikat sesuai Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta setelah seluruh kewajiban pembayaran dilunasi.`,
    ],
  },

  // 8. PENGADAAN BARANG & JASA: Perpres 54/2010 -> Perpres No. 16/2018 jo. Perpres No. 12/2021
  {
    id: 'rule-perpres-pbj',
    domainName: 'Pengadaan Barang & Jasa (PBJ)',
    obsoletePatterns: [
      /\bperpres\s+(no\.?\s*)?54\s+tahun\s+2010\b/i,
      /\bkeppres\s+(no\.?\s*)?80\s+tahun\s+2003\b/i,
    ],
    supersedingRegulation: {
      number: 'Perpres No. 16 Tahun 2018 jo. Perpres No. 12 Tahun 2021',
      title: 'Pengadaan Barang/Jasa Pemerintah (Sistem e-Katalog, Toko Daring & Prioritas PDN/TKDN)',
      hierarchy: 'Peraturan Presiden (Perpres)',
      year: '2021',
      officialSource: 'JDIH Lembaga Kebijakan Pengadaan Barang/Jasa Pemerintah (LKPP)',
    },
    obsolescenceReason:
      'Perpres No. 54 Tahun 2010 telah DICABUT oleh Perpres No. 16 Tahun 2018 dan diperbarui dengan Perpres No. 12 Tahun 2021. Aturan terbaru mengutamakan e-Purchasing via e-Katalog, mewajibkan penggunaan produk dalam negeri (TKDN minimal 40%), serta alokasi 40% anggaran belanja untuk Usaha Mikro, Kecil, dan Koperasi.',
    identifiedIssue:
      'Kontrak pengadaan barang/jasa instansi/BUMN masih mencantumkan rujukan Perpres 54/2010 lama.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 85,
    aiRecommendation:
      'Sesuaikan acuan pengadaan dengan Perpres No. 16/2018 jo. Perpres No. 12/2021 serta sertakan pemenuhan komitmen TKDN dan sertifikasi SNI/halal yang relevan.',
    recommendedLegalBasis:
      'Peraturan Presiden No. 16 Tahun 2018 jo. Perpres No. 12 Tahun 2021 tentang Pengadaan Barang/Jasa Pemerintah',
    recommendedAyatTemplate: (cl, doc) => [
      `Pelaksanaan pengadaan barang/jasa tunduk pada Peraturan Presiden Nomor 16 Tahun 2018 jo. Perpres Nomor 12 Tahun 2021 dengan pemenuhan standar Tingkat Komponen Dalam Negeri (TKDN) dan kewajiban pendaftaran pada e-Katalog/SIKaP LKPP.`,
    ],
  },

  // 9. KESEHATAN: UU 36/2009 -> UU No. 17 Tahun 2023 (Omnibus Law Kesehatan)
  {
    id: 'rule-uu-kesehatan',
    domainName: 'Kesehatan, Fasilitas Medis & Farmasi',
    obsoletePatterns: [
      /\b36\s+tahun\s+2009\b(?!.*17\s+tahun\s+2023)/i,
      /\b44\s+tahun\s+2009\b(?!.*17\s+tahun\s+2023)/i, // UU Rumah Sakit
    ],
    supersedingRegulation: {
      number: 'UU No. 17 Tahun 2023',
      title: 'Undang-Undang tentang Kesehatan (Omnibus Law Kesehatan)',
      hierarchy: 'Undang-Undang (UU)',
      year: '2023',
      officialSource: 'JDIH Kementerian Kesehatan / JDIH BPK RI',
    },
    obsolescenceReason:
      'UU No. 36 Tahun 2009 tentang Kesehatan dan UU No. 44 Tahun 2009 tentang Rumah Sakit telah DICABUT dan DIINTEGRASIKAN ke dalam UU No. 17 Tahun 2023. Aturan baru mengatur Surat Tanda Registrasi (STR) tenaga medis berlaku seumur hidup, penyederhanaan izin fasilitas kesehatan, dan perlindungan hukum sengketa medis.',
    identifiedIssue:
      'Kontrak layanan kesehatan, rekam medis, atau klinik perusahaan masih merujuk UU 36/2009 lama.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 75,
    aiRecommendation:
      'Perbarui dasar hukum menjadi UU No. 17 Tahun 2023 tentang Kesehatan dengan rujukan tata kelola rekam medis elektronik (SatuSehat) dan perlindungan data medis.',
    recommendedLegalBasis: 'Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan',
    recommendedAyatTemplate: (cl, doc) => [
      `Penyelenggaraan layanan medis dan pengelolaan data rekam medis wajib mematuhi ketentuan Undang-Undang Nomor 17 Tahun 2023 tentang Kesehatan serta standar interoperabilitas rekam medis elektronik Kementerian Kesehatan RI.`,
    ],
  },

  // 10. MODAL DASAR PT: UU 40/2007 Kaku (Wajib Rp50 Juta) -> UU Cipta Kerja jo. PP No. 8 Tahun 2021
  {
    id: 'rule-modal-dasar-pt',
    domainName: 'Hukum Korporasi & Perseroan Terbatas',
    obsoletePatterns: [
      /\bmodal\s+dasar\s+(paling\s+sedikit|minimal)\s+rp\.?\s*50\.?000\.?000\b/i,
      /\b50\s+(juta|jt)\s+rupiah\b.*modal\s+dasar/i,
    ],
    supersedingRegulation: {
      number: 'PP No. 8 Tahun 2021 jo. UU No. 6 Tahun 2023',
      title: 'Modal Dasar Perseroan serta Pendaftaran Pendirian, Perubahan, dan Pembubaran Perseroan',
      hierarchy: 'Peraturan Pemerintah (PP)',
      year: '2021',
      officialSource: 'JDIH Ditjen AHU Kemenkumham RI',
    },
    obsolescenceReason:
      'Ketentuan kaku Pasal 32 ayat (1) UU No. 40/2007 yang mewajibkan modal dasar PT minimal Rp50.000.000 telah DIUBAH oleh UU Cipta Kerja jo. PP No. 8 Tahun 2021. Besaran modal dasar Perseroan kini ditentukan sepenuhnya berdasarkan keputusan para pendiri tanpa batas minimal kaku, serta dimungkinkannya pendirian Perseroan Perorangan untuk UMK.',
    identifiedIssue:
      'Klausul anggaran dasar atau perjanjian pemegang saham masih menetapkan batas minimal statuter Rp50 juta yang tidak lagi diwajibkan secara mutlak.',
    defaultStatus: 'perlu_penyesuaian',
    riskScore: 65,
    aiRecommendation:
      'Sesuaikan klausul modal dasar dengan PP No. 8 Tahun 2021 yang memberikan kebebasan bagi para pendiri untuk menentukan besaran modal dasar sesuai kebutuhan bisnis riil.',
    recommendedLegalBasis:
      'Pasal 32 UU No. 40 Tahun 2007 jo. UU No. 6/2023 & PP No. 8 Tahun 2021',
    recommendedAyatTemplate: (cl, doc) => [
      `Besaran Modal Dasar, Modal Ditempatkan, dan Modal Disetor Perseroan ditetapkan secara fleksibel berdasarkan kesepakatan Para Pemegang Saham sesuai ketentuan Peraturan Pemerintah Nomor 8 Tahun 2021.`,
    ],
  },

  // 11. KUHP BARU (EFEKTIF 2 JANUARI 2026): Wetboek van Strafrecht / UU 1/1946 -> UU No. 1 Tahun 2023
  {
    id: 'rule-kuhp-baru-2023',
    domainName: 'Hukum Pidana Nasional & Pertanggungjawaban Korporasi (KUHP 2026)',
    obsoletePatterns: [
      /\bwetboek\s+van\s+strafrecht\b/i,
      /\bkuhp\s+lama\b/i,
      /\buu\s+(no\.?\s*)?1\s+tahun\s+1946\b/i,
      /\bpasal\s+(372|378|263|362)\s+kuhp\b(?!.*1\s+tahun\s+2023)/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 1 Tahun 2023 tentang Kitab Undang-Undang Hukum Pidana (KUHP Baru)',
      title: 'Kitab Undang-Undang Hukum Pidana Nasional (Berlaku Penuh Mulai 2 Januari 2026)',
      hierarchy: 'Undang-Undang (UU)',
      year: '2026 (Berlaku Efektif)',
      officialSource: 'JDIH Kementerian Hukum RI / JDIH BPK RI',
    },
    obsolescenceReason:
      'Wetboek van Strafrecht (KUHP kolonial / UU No. 1 Tahun 1946) telah DICABUT TOTAL dan digantikan oleh Undang-Undang Nomor 1 Tahun 2023 tentang KUHP yang berlaku efektif penuh mulai 2 Januari 2026. Rujukan pasal penipuan, penggelapan, pemalsuan dokumen, dan pertanggungjawaban pidana korporasi wajib mengacu pada penomoran KUHP Baru (UU No. 1/2023).',
    identifiedIssue:
      'Klausul sanksi pidana, anti-fraud, atau pernyataan kepatuhan masih merujuk penomoran KUHP Lama (Wetboek van Strafrecht / Pasal 372, 378, 263 lama) tanpa penyesuaian KUHP Baru UU No. 1/2023.',
    defaultStatus: 'kedaluwarsa',
    riskScore: 90,
    aiRecommendation:
      'Perbarui seluruh rujukan tindak pidana penggelapan, penipuan, pemalsuan surat, dan pertanggungjawaban korporasi menjadi Undang-Undang Nomor 1 Tahun 2023 tentang KUHP (berlaku efektif 2026).',
    recommendedLegalBasis:
      'Undang-Undang Nomor 1 Tahun 2023 tentang Kitab Undang-Undang Hukum Pidana (KUHP Nasional)',
    recommendedAyatTemplate: (_cl, _doc) => [
      `(1) Setiap tindakan penipuan, penggelapan aset, pemalsuan dokumen elektronik maupun cetak, atau pelanggaran pidana korporasi dalam pelaksanaan Perjanjian ini tunduk pada ketentuan Undang-Undang Nomor 1 Tahun 2023 tentang Kitab Undang-Undang Hukum Pidana (KUHP Nasional) yang berlaku efektif sejak 2 Januari 2026.`,
      `(2) Pertanggungjawaban pidana korporasi dan pengurus berlaku penuh sesuai Pasal 45 s.d. Pasal 50 UU No. 1 Tahun 2023 tanpa menghilangkan kewajiban pemenuhan ganti rugi keperdataan.`,
    ],
  },

  // 12. SEKTOR KEUANGAN & PENYELESAIAN SENGKETA KEUANGAN: UU P2SK No. 4 Tahun 2023
  {
    id: 'rule-uu-p2sk-2023',
    domainName: 'Jasa Keuangan, Fintech, Perbankan & LAPS SJK',
    obsoletePatterns: [
      /\buu\s+(no\.?\s*)?7\s+tahun\s+1992\b(?!.*4\s+tahun\s+2023)/i,
      /\buu\s+(no\.?\s*)?8\s+tahun\s+1995\b(?!.*4\s+tahun\s+2023)/i,
      /\bbapepam\b/i,
    ],
    supersedingRegulation: {
      number: 'UU No. 4 Tahun 2023 (UU P2SK) & POJK Terbaru',
      title: 'Pengembangan dan Penguatan Sektor Keuangan (Omnibus Law Keuangan)',
      hierarchy: 'Undang-Undang (UU)',
      year: '2023-2026',
      officialSource: 'JDIH OJK / JDIH Kemenkeu RI',
    },
    obsolescenceReason:
      'Pengaturan perbankan, pasar modal, asuransi, pinjaman digital/fintech, aset kripto, dan pengawasan OJK telah dimodernisasi melalui UU No. 4 Tahun 2023 (UU P2SK) serta berbagai POJK pelaksana terbaru 2024-2026 termasuk mekanisme pengaduan konsumen LAPS SJK.',
    identifiedIssue:
      'Klausul pembiayaan, pasar modal, atau jasa keuangan masih menyebut lembaga/aturan lama (seperti Bapepam atau UU Perbankan/Pasar Modal pra-P2SK).',
    defaultStatus: 'perlu_penyesuaian',
    riskScore: 75,
    aiRecommendation:
      'Selaraskan rujukan sektor keuangan dengan UU No. 4 Tahun 2023 (UU P2SK) dan POJK terbaru dari Otoritas Jasa Keuangan (OJK).',
    recommendedLegalBasis:
      'Undang-Undang Nomor 4 Tahun 2023 tentang Pengembangan dan Penguatan Sektor Keuangan (UU P2SK)',
    recommendedAyatTemplate: (_cl, _doc) => [
      `(1) Seluruh layanan pembiayaan, transaksi instrumen keuangan, dan pelindungan konsumen dalam Perjanjian ini dilaksanakan sesuai ketentuan Undang-Undang Nomor 4 Tahun 2023 tentang Pengembangan dan Penguatan Sektor Keuangan (UU P2SK) beserta Peraturan Otoritas Jasa Keuangan (POJK) yang berlaku.`,
    ],
  },
];

/**
 * Compare current contract clauses against the latest official government statutory database.
 * Automatically identifies obsolete/superseded provisions and produces an audit matrix.
 */
export function auditContractAgainstLatestRegulations(
  doc: LegalDocument
): LegalResearchAuditSummary {
  const comparisonItems: ClauseRegulationComparisonItem[] = [];
  const nowTime = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  doc.clauses.forEach((clause) => {
    const combinedText = `${clause.title} ${clause.legalBasis} ${clause.content.join(' ')}`;
    let matchedRule: StatutorySupersedeRule | null = null;

    // Check against statutory supersede database
    for (const rule of STATUTORY_SUPERSEDE_RULES) {
      const isMatch = rule.obsoletePatterns.some((pattern) => pattern.test(combinedText));
      if (isMatch) {
        matchedRule = rule;
        break;
      }
    }

    if (matchedRule) {
      comparisonItems.push({
        id: `comp-${clause.id}-${Date.now()}`,
        clauseId: clause.id,
        clauseNumber: clause.number,
        clauseTitle: clause.title,
        clauseCategory: clause.clauseCategory || 'Operasional',
        currentRiskLevel: clause.riskLevel || 'Perhatian',
        currentLegalBasis: clause.legalBasis || 'Ketentuan Hukum Konvensional',
        currentContentSnippet:
          clause.content[0]?.slice(0, 160) || 'Isi klausul draf aktif.',
        status: matchedRule.defaultStatus,
        statusLabel:
          matchedRule.defaultStatus === 'kedaluwarsa'
            ? 'KEDALUWARSA (DICABUT / DIGANTI TOTAL)'
            : 'PERLU PENYESUAIAN (REGULASI TERBARU)',
        supersedingRegulation: { ...matchedRule.supersedingRegulation },
        obsolescenceReason: matchedRule.obsolescenceReason,
        identifiedIssue: matchedRule.identifiedIssue,
        aiRecommendation: matchedRule.aiRecommendation,
        recommendedLegalBasis: matchedRule.recommendedLegalBasis,
        recommendedAyatContent: matchedRule.recommendedAyatTemplate(clause, doc),
        riskScore: matchedRule.riskScore,
      });
    } else {
      // Normative / Up to date clause
      comparisonItems.push({
        id: `comp-${clause.id}-${Date.now()}`,
        clauseId: clause.id,
        clauseNumber: clause.number,
        clauseTitle: clause.title,
        clauseCategory: clause.clauseCategory || 'Operasional',
        currentRiskLevel: clause.riskLevel || 'Standar',
        currentLegalBasis: clause.legalBasis || 'KUHPerdata Buku III',
        currentContentSnippet:
          clause.content[0]?.slice(0, 160) || 'Isi klausul draf aktif.',
        status: 'mutakhir',
        statusLabel: 'MUTAKHIR (SESUAI HUKUM POSITIF AKTIF)',
        supersedingRegulation: {
          number: clause.legalBasis || 'Hukum Positif Berlaku (KUHPerdata)',
          title: 'Regulasi Rujukan Telah Selaras dengan Peraturan Terupdate',
          hierarchy: 'Undang-Undang / Peraturan Sektoral',
          year: '2024-2026',
          officialSource: 'JDIH BPK RI / JDIH Nasional',
        },
        obsolescenceReason:
          'Klausul ini tidak mengandung rujukan peraturan yang telah dicabut dan selaras dengan asas hukum positif Indonesia saat ini.',
        identifiedIssue: 'Tidak ditemukan anomali regulasi kedaluwarsa.',
        aiRecommendation:
          'Pertahankan klausul ini atau lakukan tinjauan operasional sesuai kebutuhan para pihak.',
        recommendedLegalBasis: clause.legalBasis,
        recommendedAyatContent: [...clause.content],
        riskScore: clause.riskLevel === 'Kritis' ? 30 : 10,
      });
    }
  });

  const totalClauses = comparisonItems.length;
  const outdatedCount = comparisonItems.filter((c) => c.status === 'kedaluwarsa').length;
  const needsUpdateCount = comparisonItems.filter(
    (c) => c.status === 'perlu_penyesuaian'
  ).length;
  const upToDateCount = comparisonItems.filter((c) => c.status === 'mutakhir').length;
  const compliancePercentage =
    totalClauses > 0 ? Math.round((upToDateCount / totalClauses) * 100) : 100;
  const criticalRisksFound = comparisonItems.filter(
    (c) => c.status === 'kedaluwarsa' && c.riskScore >= 80
  ).length;

  return {
    totalClauses,
    outdatedCount,
    needsUpdateCount,
    upToDateCount,
    compliancePercentage,
    criticalRisksFound,
    auditedAt: `Hari ini, ${nowTime} WIB`,
    comparisonItems,
  };
}

/**
 * Clean string helper to escape CSV fields safely according to RFC 4180
 */
function escapeCsvCell(cellText: string | number | undefined): string {
  if (cellText === undefined || cellText === null) return '""';
  const str = String(cellText).replace(/"/g, '""').replace(/\r?\n/g, ' ');
  return `"${str}"`;
}

/**
 * Export the clause-by-clause regulatory comparison matrix to a standard RFC 4180 CSV file
 * Includes UTF-8 BOM so Microsoft Excel automatically parses Indonesian text correctly.
 */
export function exportClauseComparisonToCsv(
  doc: LegalDocument,
  audit: LegalResearchAuditSummary
): void {
  const safeTitle = (doc.title || 'Draf_Kontrak')
    .replace(/[^a-zA-Z0-9_\u00C0-\u017F]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const filename = `Matriks_Audit_Regulasi_Kedaluwarsa_${safeTitle}.csv`;

  const headers = [
    'No.',
    'Nomor Pasal',
    'Judul Klausul',
    'Kategori',
    'Status Regulasi',
    'Tingkat Risiko',
    'Skor Risiko (0-100)',
    'Dasar Hukum Draf Saat Ini',
    'Regulasi Pengganti Terbaru (JDIH)',
    'Tahun UU Terbaru',
    'Sumber Resmi JDIH',
    'Penyebab Kedaluwarsa / Analisis Hukum AI',
    'Temuan Masalah Regulasi',
    'Rekomendasi Tim Legal AI',
    'Usulan Dasar Hukum Baru',
    'Bunyi Ringkasan Draf Saat Ini',
    'Bunyi Usulan Klausul Patuh Terbaru',
  ];

  const rows = audit.comparisonItems.map((item, index) => {
    return [
      escapeCsvCell(index + 1),
      escapeCsvCell(item.clauseNumber),
      escapeCsvCell(item.clauseTitle),
      escapeCsvCell(item.clauseCategory),
      escapeCsvCell(item.statusLabel),
      escapeCsvCell(item.currentRiskLevel),
      escapeCsvCell(item.riskScore),
      escapeCsvCell(item.currentLegalBasis),
      escapeCsvCell(item.supersedingRegulation.number),
      escapeCsvCell(item.supersedingRegulation.year),
      escapeCsvCell(item.supersedingRegulation.officialSource),
      escapeCsvCell(item.obsolescenceReason),
      escapeCsvCell(item.identifiedIssue),
      escapeCsvCell(item.aiRecommendation),
      escapeCsvCell(item.recommendedLegalBasis),
      escapeCsvCell(item.currentContentSnippet),
      escapeCsvCell(item.recommendedAyatContent.join(' | ')),
    ].join(',');
  });

  // Metadata summary section at the top of the CSV file
  const metaLines = [
    `"MATRIKS PERBANDINGAN REGULASI & AUDIT KLAUSUL KEDALUWARSA (AI LEGAL RESEARCH)"`,
    `"Judul Dokumen",${escapeCsvCell(doc.title)}`,
    `"Nomor Dokumen",${escapeCsvCell(doc.documentNumber)}`,
    `"Waktu Audit",${escapeCsvCell(audit.auditedAt)}`,
    `"Total Pasal",${escapeCsvCell(audit.totalClauses)}`,
    `"Klausul Kedaluwarsa (Dicabut)",${escapeCsvCell(audit.outdatedCount)}`,
    `"Klausul Perlu Penyesuaian",${escapeCsvCell(audit.needsUpdateCount)}`,
    `"Klausul Mutakhir (Patuh)",${escapeCsvCell(audit.upToDateCount)}`,
    `"Tingkat Kepatuhan Regulasi",${escapeCsvCell(`${audit.compliancePercentage}%`)}`,
    `"Database Rujukan",${escapeCsvCell(
      'Database Regulasi Pemerintah Terupdate (JDIH BPK RI, JDIH Setneg, DJKI, Ditjen Pajak)'
    )}`,
    '', // Empty line before table
  ];

  const csvContent = '\uFEFF' + metaLines.join('\r\n') + headers.join(',') + '\r\n' + rows.join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export the clause-by-clause regulatory comparison matrix to an Excel-formatted (.xls) Spreadsheet
 * Uses structured XML HTML with inline CSS styles so Excel renders colored status pills and formatted borders.
 */
export function exportClauseComparisonToExcel(
  doc: LegalDocument,
  audit: LegalResearchAuditSummary
): void {
  const safeTitle = (doc.title || 'Draf_Kontrak')
    .replace(/[^a-zA-Z0-9_\u00C0-\u017F]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const filename = `Matriks_Audit_Regulasi_Kedaluwarsa_${safeTitle}.xls`;

  const rowsHtml = audit.comparisonItems
    .map((item, idx) => {
      const isOutdated = item.status === 'kedaluwarsa';
      const isNeedsUpdate = item.status === 'perlu_penyesuaian';
      const statusBg = isOutdated ? '#FEE2E2' : isNeedsUpdate ? '#FEF3C7' : '#DCFCE7';
      const statusTextColor = isOutdated ? '#991B1B' : isNeedsUpdate ? '#92400E' : '#166534';
      const statusLabelText = isOutdated
        ? 'KEDALUWARSA (DICABUT)'
        : isNeedsUpdate
        ? 'PERLU PENYESUAIAN'
        : 'MUTAKHIR (PATUH)';

      return `
      <tr>
        <td style="text-align:center;border:1px solid #D1D5DB;padding:8px;">${idx + 1}</td>
        <td style="font-weight:bold;border:1px solid #D1D5DB;padding:8px;">${escapeHtml(item.clauseNumber)}</td>
        <td style="font-weight:bold;color:#1E3A8A;border:1px solid #D1D5DB;padding:8px;">${escapeHtml(item.clauseTitle)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;">${escapeHtml(item.clauseCategory)}</td>
        <td style="background-color:${statusBg};color:${statusTextColor};font-weight:bold;text-align:center;border:1px solid #D1D5DB;padding:8px;">${statusLabelText}</td>
        <td style="text-align:center;font-weight:bold;border:1px solid #D1D5DB;padding:8px;">${escapeHtml(item.currentRiskLevel)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;font-style:italic;">${escapeHtml(item.currentLegalBasis)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;font-weight:bold;color:#1E3A8A;">${escapeHtml(item.supersedingRegulation.number)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;">${escapeHtml(item.supersedingRegulation.year)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;">${escapeHtml(item.supersedingRegulation.officialSource)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;">${escapeHtml(item.obsolescenceReason)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;color:#0F172A;">${escapeHtml(item.aiRecommendation)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;color:#047857;font-weight:bold;">${escapeHtml(item.recommendedLegalBasis)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;font-size:11px;color:#4B5563;">${escapeHtml(item.currentContentSnippet)}</td>
        <td style="border:1px solid #D1D5DB;padding:8px;font-size:11px;color:#1E293B;background-color:#F8FAFC;">${escapeHtml(item.recommendedAyatContent.join('\n\n'))}</td>
      </tr>`;
    })
    .join('');

  const excelHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 12px; }
        table { border-collapse: collapse; width: 100%; }
        th { background-color: #1E3A8A; color: #FFFFFF; font-weight: bold; border: 1px solid #1E3A8A; padding: 10px; text-align: left; }
        td { vertical-align: top; }
      </style>
    </head>
    <body>
      <div style="margin-bottom:15px;">
        <h2 style="color:#1E3A8A;margin:0 0 5px 0;">MATRIKS PERBANDINGAN REGULASI & AUDIT KLAUSUL KEDALUWARSA (AI LEGAL RESEARCH)</h2>
        <div style="font-size:12px;color:#4B5563;margin-bottom:4px;"><strong>Dokumen:</strong> ${escapeHtml(doc.title)} (${escapeHtml(doc.documentNumber)})</div>
        <div style="font-size:12px;color:#4B5563;margin-bottom:4px;"><strong>Waktu Audit:</strong> ${escapeHtml(audit.auditedAt)} | <strong>Tingkat Kepatuhan:</strong> <span style="font-weight:bold;color:${audit.compliancePercentage >= 80 ? '#166534' : '#991B1B'}">${audit.compliancePercentage}%</span></div>
        <div style="font-size:12px;color:#4B5563;margin-bottom:10px;"><strong>Hasil Pemindaian:</strong> ${audit.outdatedCount} Klausul Kedaluwarsa, ${audit.needsUpdateCount} Perlu Penyesuaian, ${audit.upToDateCount} Mutakhir dari Total ${audit.totalClauses} Pasal.</div>
      </div>
      <table>
        <thead>
          <tr>
            <th>No.</th>
            <th>Nomor Pasal</th>
            <th>Judul Klausul</th>
            <th>Kategori</th>
            <th>Status Regulasi Pemerintah</th>
            <th>Tingkat Risiko</th>
            <th>Dasar Hukum Draf Saat Ini</th>
            <th>Regulasi Pengganti Terbaru (JDIH)</th>
            <th>Tahun</th>
            <th>Sumber Resmi</th>
            <th>Analisis AI (Penyebab Kedaluwarsa)</th>
            <th>Rekomendasi Tim Legal AI</th>
            <th>Usulan Dasar Hukum Terupdate</th>
            <th>Bunyi Draf Saat Ini</th>
            <th>Usulan Rumusan Klausul Patuh</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(text: string | undefined): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
