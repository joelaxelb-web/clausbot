import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Sparkles,
  Layers,
  Briefcase,
  TrendingUp,
  Handshake,
  HeartHandshake,
  MailCheck,
  Send,
  Plus,
  Check,
  ChevronRight,
  Award,
} from 'lucide-react';
import { LegalDocument, LegalClause } from '../types/legal';

export interface StandardProposalSectionSpec {
  number: number;
  roman: string;
  title: string;
  shortTitle: string;
  description: string;
  legalBasis: string;
  defaultClauses: string[];
}

export interface BusinessProposalTypeSpec {
  id: string;
  number: number;
  title: string;
  badge: string;
  targetAudience: string;
  keyFocus: string;
  description: string;
  samplePrompt: string;
  domainCategory: string;
  stance: string;
  criteria: string;
  defaultDocument: LegalDocument;
}

export const PROPOSAL_BISNIS_DEFINITION = {
  heading: 'PROPOSAL BISNIS: ISI DAN JENIS-JENISNYA',
  partATitle: 'A. Pengertian Singkat',
  partAText:
    'Proposal bisnis adalah dokumen tertulis yang berisi gambaran rencana, ide, atau penawaran kerja sama suatu usaha untuk meyakinkan investor, klien, atau mitra bisnis.',
  partBTitle: 'B. Isi & Struktur Umum Proposal Bisnis',
  partCTitle: 'C. Jenis-Jenis Proposal Bisnis',
};

export const STANDARD_9_PROPOSAL_SECTIONS: StandardProposalSectionSpec[] = [
  {
    number: 1,
    roman: 'BAB I',
    title: 'Halaman Judul & Lembar Pengesahan',
    shortTitle: '1. Halaman Judul & Lembar Pengesahan',
    description:
      'Berisi nama usaha, logo, kontak pihak penyusun, dan kolom tanda tangan pengesahan jika diperlukan.',
    legalBasis: 'Identitas Resmi Badan Usaha & Pengesahan Direksi',
    defaultClauses: [
      '(1) Identitas Dokumen & Nama Usaha: Memuat judul lengkap Proposal Bisnis, Nomor Dokumen Resmi, Identitas & Logo Perusahaan Penyusun, Alamat Kantor Pusat, serta Kontak Resmi (Email Korporat, Telepon, dan Penanggung Jawab Proposal).',
      '(2) Lembar Pengesahan Resmi: Proposal ini telah diperiksa, disetujui, dan disahkan oleh Direksi / Pemilik Usaha yang berwenang, lengkap dengan tanggal pengesahan, tanda tangan basah/elektronik tersertifikasi, serta stempel resmi perusahaan.',
    ],
  },
  {
    number: 2,
    roman: 'BAB II',
    title: 'Ringkasan Eksekutif (Executive Summary)',
    shortTitle: '2. Ringkasan Eksekutif (Executive Summary)',
    description:
      'Penjelasan singkat, padat, dan menarik mengenai inti dari keseluruhan proposal (ide bisnis, keunggulan, dan kebutuhan dana).',
    legalBasis: 'Intisari Eksekutif & Proposisi Nilai Bisnis (Value Proposition)',
    defaultClauses: [
      '(1) Inti Ide Bisnis & Solusi Utama: Merangkum secara padat gagasan utama usaha/penawaran, masalah pasar yang diselesaikan, serta proposisi nilai unik (Unique Selling Proposition) yang membedakan usaha ini dari alternatif lain.',
      '(2) Keunggulan Kompetitif & Kebutuhan Dana / Nilai Penawaran: Menyajikan ringkasan daya saing utama, proyeksi pertumbuhan pendapatan, serta total kebutuhan pendanaan atau nilai penawaran kerja sama beserta estimasi imbal hasil (ROI).',
    ],
  },
  {
    number: 3,
    roman: 'BAB III',
    title: 'Pendahuluan / Latar Belakang',
    shortTitle: '3. Pendahuluan / Latar Belakang',
    description:
      'Alasan mendasar mengapa bisnis tersebut dibuat, visi misi perusahaan, serta peluang pasar yang ditangkap.',
    legalBasis: 'Dasar Pemikiran Bisnis, Visi Misi & Analisis Peluang Pasar',
    defaultClauses: [
      '(1) Alasan Mendasar & Latar Belakang Usaha: Menguraikan urgensi kebutuhan pasar, tren pertumbuhan industri, serta alasan strategis mengapa bisnis atau proyek ini dijalankan sekarang.',
      '(2) Visi, Misi Perusahaan & Peluang Pasar: Menetapkan Visi jangka panjang dan Misi operasional perusahaan dalam menangkap peluang pasar (Total Addressable Market) secara terukur dan berkelanjutan.',
    ],
  },
  {
    number: 4,
    roman: 'BAB IV',
    title: 'Profil Perusahaan',
    shortTitle: '4. Profil Perusahaan',
    description:
      'Informasi mengenai legalitas hukum, sejarah singkat, struktur organisasi, dan susunan tim manajemen usaha.',
    legalBasis: 'UU No. 40 Tahun 2007 (UU PT), NIB OSS-RBA & Legalitas Usaha',
    defaultClauses: [
      '(1) Legalitas Hukum & Sejarah Singkat Perusahaan: Mencantumkan Akta Pendirian & SK Kemenkumham, Nomor Induk Berusaha (NIB), NPWP, sertifikasi standar mutu, serta rekam jejak perkembangan usaha.',
      '(2) Struktur Organisasi & Susunan Tim Manajemen: Menjelaskan pembagian fungsi organisasi serta profil kompetensi jajaran Komisaris, Direksi, dan Manajer Kunci yang memimpin eksekusi bisnis.',
    ],
  },
  {
    number: 5,
    roman: 'BAB V',
    title: 'Analisis Produk & Pasar',
    shortTitle: '5. Analisis Produk & Pasar',
    description:
      'Penjelasan detail tentang produk/jasa yang dijual, target konsumen, analisis kompetitor, serta analisis SWOT (Strengths, Weaknesses, Opportunities, Threats).',
    legalBasis: 'Spesifikasi Produk/Jasa, Segmentasi Pasar & Matriks SWOT',
    defaultClauses: [
      '(1) Spesifikasi Produk/Jasa, Target Konsumen & Analisis Kompetitor: Menguraikan fitur unggulan produk/jasa, manfaat langsung bagi pelanggan, segmentasi target pasar (B2B/B2C), serta pemetaan posisi daya saing terhadap kompetitor.',
      '(2) Analisis SWOT Terukur: (a) Strengths (Kekuatan): Kualitas produk teruji, efisiensi biaya, dan tim berpengalaman; (b) Weaknesses (Kelemahan): Kapasitas produksi yang sedang ditingkatkan melalui ekspansi; (c) Opportunities (Peluang): Permintaan pasar domestik dan digital yang tumbuh pesat; (d) Threats (Ancaman): Dinamika harga bahan baku yang dimitigasi melalui kontrak pemasok jangka panjang.',
    ],
  },
  {
    number: 6,
    roman: 'BAB VI',
    title: 'Rencana Pemasaran & Penjualan',
    shortTitle: '6. Rencana Pemasaran & Penjualan',
    description:
      'Strategi promosi, penentuan harga jual (pricing), serta jalur distribusi produk ke konsumen.',
    legalBasis: 'Strategi Akuisisi Pelanggan, Kebijakan Pricing & Distribusi',
    defaultClauses: [
      '(1) Strategi Promosi & Akuisisi Pelanggan: Mengombinasikan pemasaran digital terarah, kemitraan B2B, pameran industri, serta program loyalitas pelanggan untuk mencapai target pertumbuhan penjualan kuartalan.',
      '(2) Penentuan Harga Jual (Pricing Strategy) & Jalur Distribusi: Menetapkan struktur harga yang kompetitif dengan margin sehat, dilengkapi saluran distribusi omnichannel (penjualan langsung korporat, jaringan distributor/agen, dan platform digital).',
    ],
  },
  {
    number: 7,
    roman: 'BAB VII',
    title: 'Rencana Operasional',
    shortTitle: '7. Rencana Operasional',
    description:
      'Penjelasan mengenai lokasi usaha, proses produksi sehari-hari, rantai pasok (supply chain), dan kebutuhan tenaga kerja.',
    legalBasis: 'Standar Operasional Prosedur (SOP), Supply Chain & SDM',
    defaultClauses: [
      '(1) Lokasi Usaha & Proses Produksi Sehari-hari: Menjelaskan fasilitas operasional/produksi, kapasitas harian, alur kendali mutu (Quality Control), serta jam operasional layanan.',
      '(2) Manajemen Rantai Pasok (Supply Chain) & Kebutuhan Tenaga Kerja: Mengatur kemitraan pemasok bahan baku utama/cadangan, manajemen inventori, serta perencanaan jumlah dan kualifikasi tenaga kerja operasional.',
    ],
  },
  {
    number: 8,
    roman: 'BAB VIII',
    title: 'Proyeksi Keuangan & Kebutuhan Dana',
    shortTitle: '8. Proyeksi Keuangan & Kebutuhan Dana',
    description:
      'Rincian modal awal yang dibutuhkan, proyeksi pemasukan/pengeluaran, laporan arus kas, serta perkiraan bagi hasil atau keuntungan (ROI).',
    legalBasis: 'Rencana Anggaran Biaya (RAB), Proyeksi Arus Kas & Analisis ROI',
    defaultClauses: [
      '(1) Rincian Kebutuhan Dana & Alokasi Modal (Capex & Opex): Menguraikan secara transparan rincian modal awal atau anggaran proyek untuk belanja peralatan/infrastruktur (Capex), modal kerja operasional (Opex), dan cadangan kas.',
      '(2) Proyeksi Pemasukan/Pengeluaran, Arus Kas & Perkiraan Bagi Hasil (ROI): Menyajikan proyeksi pendapatan dan laba bersih, laporan arus kas (Cash Flow Projection), titik impas (Break-Even Point / BEP), tingkat pengembalian investasi (ROI / IRR), serta skema pembagian keuntungan bagi investor/mitra.',
    ],
  },
  {
    number: 9,
    roman: 'BAB IX',
    title: 'Penutup & Lampiran',
    shortTitle: '9. Penutup & Lampiran',
    description:
      'Kalimat kesimpulan yang persuasif serta dokumen pendukung seperti foto produk, tabel harga mendalam, KTP pemilik, atau sertifikat izin usaha.',
    legalBasis: 'Pernyataan Komitmen Penutup & Daftar Dokumen Lampiran Resmi',
    defaultClauses: [
      '(1) Kesimpulan Persuasif & Tindak Lanjut: Merangkum kesiapan penuh Pihak Penyusun untuk merealisasikan rencana bisnis/kerja sama ini secara amanah, transparan, dan memberikan nilai tambah maksimal bagi seluruh pemangku kepentingan.',
      '(2) Daftar Lampiran Dokumen Pendukung: (a) Foto Produk / Portofolio Proyek; (b) Tabel Rincian Harga & RAB Mendalam; (c) Salinan KTP Pemilik / Pengurus & NPWP; (d) Sertifikat Izin Usaha (NIB, Akta Perusahaan, Sertifikat Standar/TKDN).',
    ],
  },
];

function createFull9SectionProposalDocument(params: {
  id: string;
  title: string;
  subtitle: string;
  documentNumber: string;
  category: string;
  partyOneName: string;
  partyOneRole: string;
  partyOneRep: string;
  partyTwoName: string;
  partyTwoRole: string;
  partyTwoRep: string;
  fundingOrOfferValue: string;
  roiOrBenefit: string;
  durationOrPayback: string;
  typeSpecificSummary: string;
  typeSpecificSwot: string;
  typeSpecificFinancials: string;
  typeSpecificAttachments: string;
}): LegalDocument {
  const nowStr = '1 Oktober 2026';
  return {
    id: params.id,
    updatedAt: `${nowStr}, Disusun dengan 9 Struktur Umum Proposal Bisnis`,
    promptUsed: `${params.category}: ${params.title}`,
    title: params.title,
    subtitle: params.subtitle,
    documentNumber: params.documentNumber,
    category: params.category,
    jurisdiction: 'Hukum Republik Indonesia & Standar Proposal Bisnis Nasional',
    effectiveDate: nowStr,
    openingText:
      'Proposal Bisnis ini disusun sebagai dokumen tertulis yang berisi gambaran rencana, ide, dan penawaran kerja sama usaha secara terstruktur (Bab I s.d. Bab IX) oleh dan kepada:',
    partyOne: {
      name: params.partyOneName,
      role: params.partyOneRole,
      representative: params.partyOneRep,
      address: 'Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan',
      entityType: 'PT',
      description: 'Pihak penyusun dan pengaju Proposal Bisnis resmi.',
    },
    partyTwo: {
      name: params.partyTwoName,
      role: params.partyTwoRole,
      representative: params.partyTwoRep,
      address: 'Kawasan Pusat Bisnis Terpadu, Jakarta',
      entityType: 'PT',
      description: 'Pihak penerima Proposal Bisnis (Investor / Klien / Mitra / Lembaga).',
    },
    recitals: [
      `A. Pengertian & Tujuan Proposal: Proposal bisnis ini merupakan dokumen tertulis yang menyajikan gambaran rencana, ide, dan penawaran kerja sama usaha untuk meyakinkan ${params.partyTwoName};`,
      `B. Fokus Utama (${params.category}): ${params.typeSpecificSummary};`,
      `C. Kelengkapan 9 Struktur Standar: Naskah ini telah memuat seluruh 9 bagian standar mulai dari Halaman Judul & Lembar Pengesahan hingga Proyeksi Keuangan dan Lampiran.`,
    ],
    clauses: [
      {
        id: `${params.id}-bab-1`,
        number: 'BAB I',
        title: 'HALAMAN JUDUL & LEMBAR PENGESAHAN',
        legalBasis: 'Identitas Resmi Usaha & Pengesahan Pimpinan',
        riskLevel: 'Standar',
        content: [
          `(1) Identitas Usaha & Dokumen Proposal: Nama Usaha/Perusahaan: ${params.partyOneName} | Nomor Proposal: ${params.documentNumber} | Penanggung Jawab & Kontak Resmi: ${params.partyOneRep} (corporate@nusantara-biz.co.id / 021-55889900).`,
          `(2) Lembar Pengesahan Resmi: Proposal berjudul "${params.title}" ini telah diperiksa dan disahkan secara resmi oleh ${params.partyOneRep} pada tanggal ${nowStr} untuk diajukan kepada ${params.partyTwoName}.`,
        ],
      },
      {
        id: `${params.id}-bab-2`,
        number: 'BAB II',
        title: 'RINGKASAN EKSEKUTIF (EXECUTIVE SUMMARY)',
        legalBasis: 'Intisari Ide Bisnis, Keunggulan & Kebutuhan Dana',
        riskLevel: 'Standar',
        content: [
          `(1) Inti Rencana & Ide Bisnis: ${params.typeSpecificSummary}`,
          `(2) Keunggulan Utama & Nilai Pendanaan/Penawaran: Total nilai rencana anggaran / kebutuhan dana tercatat sebesar ${params.fundingOrOfferValue} dengan proyeksi manfaat / tingkat pengembalian (${params.roiOrBenefit}) dalam jangka waktu ${params.durationOrPayback}.`,
        ],
      },
      {
        id: `${params.id}-bab-3`,
        number: 'BAB III',
        title: 'PENDAHULUAN / LATAR BELAKANG',
        legalBasis: 'Alasan Mendasar Usaha, Visi Misi & Peluang Pasar',
        riskLevel: 'Standar',
        content: [
          `(1) Latar Belakang & Alasan Mendasar: Inisiatif bisnis ini dilatarbelakangi oleh tingginya permintaan pasar terhadap solusi yang efisien, terstandarisasi, dan berkelanjutan di Indonesia.`,
          `(2) Visi, Misi & Peluang Pasar: Visi perusahaan adalah menjadi mitra terdepan di sektor industri terkait, dengan misi menghadirkan produk/layanan berkualitas tinggi yang menangkap peluang pertumbuhan pasar sebesar >22% per tahun.`,
        ],
      },
      {
        id: `${params.id}-bab-4`,
        number: 'BAB IV',
        title: 'PROFIL PERUSAHAAN',
        legalBasis: 'Legalitas Hukum, Sejarah, Struktur Organisasi & Tim Manajemen',
        riskLevel: 'Standar',
        content: [
          `(1) Legalitas Hukum & Sejarah Singkat: ${params.partyOneName} merupakan badan usaha sah berdasarkan hukum Republik Indonesia (Akta Perseroan, SK Kemenkumham, NIB OSS Berbasis Risiko, NPWP, dan PKP aktif) dengan rekam jejak operasional yang sehat.`,
          `(2) Struktur Organisasi & Tim Manajemen: Dipimpin oleh jajaran manajemen profesional (${params.partyOneRep}) yang didukung oleh Divisi Operasional, Divisi Komersial & Pemasaran, Divisi Keuangan, serta Tim Kepatuhan Mutu.`,
        ],
      },
      {
        id: `${params.id}-bab-5`,
        number: 'BAB V',
        title: 'ANALISIS PRODUK & PASAR (TERMASUK ANALISIS SWOT)',
        legalBasis: 'Detail Produk/Jasa, Target Konsumen, Kompetitor & SWOT',
        riskLevel: 'Standar',
        content: [
          `(1) Karakteristik Produk/Jasa, Target Konsumen & Kompetitor: Produk/jasa dirancang dengan standar mutu terukur untuk segmen pasar sasaran yang jelas serta memiliki diferensiasi kuat dibandingkan kompetitor sejenis.`,
          `(2) Matriks Analisis SWOT (Strengths, Weaknesses, Opportunities, Threats): ${params.typeSpecificSwot}`,
        ],
      },
      {
        id: `${params.id}-bab-6`,
        number: 'BAB VI',
        title: 'RENCANA PEMASARAN & PENJUALAN',
        legalBasis: 'Strategi Promosi, Penentuan Harga Jual (Pricing) & Distribusi',
        riskLevel: 'Standar',
        content: [
          `(1) Strategi Promosi & Penetrasi Pasar: Menggunakan pendekatan terpadu melalui akuisisi korporat langsung, pemasaran digital berbasis kinerja, kemitraan ekosistem, dan retensi pelanggan jangka panjang.`,
          `(2) Penentuan Harga Jual (Pricing) & Jalur Distribusi: Struktur harga ditetapkan secara kompetitif dan transparan sesuai nilai manfaat, didukung jalur distribusi langsung maupun jaringan mitra regional.`,
        ],
      },
      {
        id: `${params.id}-bab-7`,
        number: 'BAB VII',
        title: 'RENCANA OPERASIONAL',
        legalBasis: 'Lokasi Usaha, Proses Produksi, Rantai Pasok & Tenaga Kerja',
        riskLevel: 'Standar',
        content: [
          `(1) Lokasi Usaha & Proses Operasional Harian: Kegiatan operasional dijalankan pada fasilitas yang strategis dengan Standar Operasional Prosedur (SOP) baku, pemantauan kualitas harian, dan jadwal kerja terukur.`,
          `(2) Rantai Pasok (Supply Chain) & Kebutuhan Tenaga Kerja: Pasokan bahan baku/komponen dijamin oleh mitra pemasok terverifikasi, serta didukung oleh tenaga kerja terampil dan bersertifikat.`,
        ],
      },
      {
        id: `${params.id}-bab-8`,
        number: 'BAB VIII',
        title: 'PROYEKSI KEUANGAN & KEBUTUHAN DANA (ARUS KAS & ROI)',
        legalBasis: 'Rincian Modal, Proyeksi Laba Rugi, Arus Kas & Bagi Hasil/ROI',
        riskLevel: 'Perhatian',
        content: [
          `(1) Rincian Kebutuhan Dana / Nilai Anggaran: Total anggaran atau kebutuhan modal ditetapkan sebesar ${params.fundingOrOfferValue} dengan alokasi terperinci pada tabel anggaran.`,
          `(2) Proyeksi Pemasukan, Arus Kas & Imbal Hasil (ROI): ${params.typeSpecificFinancials}`,
        ],
      },
      {
        id: `${params.id}-bab-9`,
        number: 'BAB IX',
        title: 'PENUTUP & LAMPIRAN',
        legalBasis: 'Kesimpulan Persuasif & Dokumen Pendukung Resmi',
        riskLevel: 'Standar',
        content: [
          `(1) Kesimpulan & Pernyataan Penutup: Demikian Proposal Bisnis ini kami susun dengan penuh komitmen. Kami meyakini kerja sama ini akan memberikan manfaat finansial dan strategis yang optimal bagi ${params.partyTwoName}.`,
          `(2) Lampiran Dokumen Pendukung: ${params.typeSpecificAttachments}`,
        ],
      },
    ],
    closingText:
      'Demikian Proposal Bisnis ini disampaikan. Atas perhatian, kepercayaan, dan kerja sama yang diberikan, kami ucapkan terima kasih.',
    signingLocation: 'Jakarta',
    variables: [
      {
        key: 'Nilai Dana / Penawaran Utama',
        value: params.fundingOrOfferValue,
        category: 'Proyeksi Keuangan',
      },
      {
        key: 'Target Imbal Hasil / Manfaat (ROI)',
        value: params.roiOrBenefit,
        category: 'Kinerja & Bagi Hasil',
      },
      {
        key: 'Durasi / Periode Pengembalian',
        value: params.durationOrPayback,
        category: 'Jadwal & Horizon',
      },
    ],
    auditNotes: [
      {
        title: 'Kelengkapan 9 Isi & Struktur Umum Proposal Bisnis',
        severity: 'Aman',
        recommendation:
          'Dokumen telah memuat lengkap Bab I (Halaman Judul & Lembar Pengesahan) s.d. Bab IX (Penutup & Lampiran) termasuk Analisis SWOT dan Proyeksi Keuangan/ROI.',
      },
    ],
  };
}

export const SIX_BUSINESS_PROPOSAL_TYPES: BusinessProposalTypeSpec[] = [
  {
    id: 'type-1-investor-pendanaan',
    number: 1,
    title: '1. Proposal Investor (Pendanaan)',
    badge: 'JENIS 1 · INVESTOR & PENDANAAN',
    targetAudience: 'Pemodal (Venture Capital / Angel Investor) atau Bank',
    keyFocus: 'Bagi Hasil, Proyeksi Keuangan, Arus Kas & Tingkat Pengembalian Investasi (ROI/IRR)',
    description:
      'Ditujukan khusus kepada pemodal atau bank dengan penekanan kuat pada bagi hasil, proyeksi keuangan, dan tingkat pengembalian investasi.',
    samplePrompt:
      'Susun Proposal Investor (Pendanaan) lengkap 9 Bab untuk ekspansi pabrik dan jaringan distribusi PT Nusantara Pangan Lestari kepada Mitra Pemodal Nusantara Venture Capital senilai Rp 6.500.000.000 dengan proyeksi ROI 28% per tahun, bagi hasil dividen 35%, dan payback period 28 bulan.',
    domainCategory: 'Proposal Investasi & Pendanaan Modal Usaha (Investor Pitch)',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
    criteria:
      'Struktur 9 Bab Lengkap, Analisis SWOT, Proyeksi Arus Kas 5 Tahun, Skema Bagi Hasil & ROI/IRR',
    defaultDocument: createFull9SectionProposalDocument({
      id: 'prop-type-1-investor',
      title: 'PROPOSAL INVESTOR (PENDANAAN) EKSPANSI PRODUKSI & DISTRIBUSI NASIONAL',
      subtitle:
        'Dokumen Penawaran Pendanaan Modal Usaha, Proyeksi Arus Kas, Skema Bagi Hasil & Analisis Tingkat Pengembalian Investasi (ROI)',
      documentNumber: 'No. 101/PROP-INV/NPL/X/2026',
      category: '1. Proposal Investor (Pendanaan)',
      partyOneName: 'PT Nusantara Pangan Lestari',
      partyOneRole: 'PIHAK PENYUSUN / PERUSAHAAN PENERIMA PENDANAAN',
      partyOneRep: 'Aditya Pratama, S.E., M.B.A. (Direktur Utama)',
      partyTwoName: 'Nusantara Growth Venture & Mitra Perbankan',
      partyTwoRole: 'CALON INVESTOR / PEMODAL / BANK',
      partyTwoRep: 'Komite Investasi & Pembiayaan Korporasi',
      fundingOrOfferValue: 'Rp 6.500.000.000',
      roiOrBenefit: 'ROI 28,5% / Tahun (Bagi Hasil 35%)',
      durationOrPayback: 'Payback Period 28 Bulan',
      typeSpecificSummary:
        'PT Nusantara Pangan Lestari mengajukan pendanaan modal ekspansi sebesar Rp 6.500.000.000 untuk menggandakan kapasitas lini produksi kemasan sehat dan memperluas distribusi ke 18 provinsi dengan jaminan arus kas positif dan kontrak pembelian ritel modern.',
      typeSpecificSwot:
        'Strengths: Margin kotor 44% & kontrak ritel nasional aktif; Weaknesses: Kapasitas mesin saat ini sudah mencapai utilisasi 92%; Opportunities: Pertumbuhan pasar produk sehat 27% YoY; Threats: Fluktuasi harga bahan baku yang telah dimitigasi dengan kontrak tani tetap.',
      typeSpecificFinancials:
        'Modal awal Rp 6,5 Miliar dialokasikan 60% untuk mesin produksi (Capex) dan 40% modal kerja (Opex). Proyeksi pendapatan tahun ke-1 Rp 18,4 Miliar, laba bersih Rp 3,6 Miliar, ROI 28,5%/tahun, Payback Period 28 bulan, serta pembagian dividen bagi hasil 35% kepada Investor.',
      typeSpecificAttachments:
        '(a) Foto Produk & Lini Pabrik; (b) Tabel Proyeksi Laba Rugi & Arus Kas 5 Tahun; (c) Salinan KTP Direksi & NPWP; (d) Akta PT, NIB, Sertifikat BPOM & Halal.',
    }),
  },
  {
    id: 'type-2-proyek-penjualan-b2b',
    number: 2,
    title: '2. Proposal Proyek / Penjualan (B2B)',
    badge: 'JENIS 2 · PROYEK / PENJUALAN B2B',
    targetAudience: 'Calon Klien Korporat atau Perusahaan Lain',
    keyFocus: 'Pengadaan Barang/Jasa, Solusi Masalah Klien, Spesifikasi Teknis & Tabel Harga',
    description:
      'Diajukan kepada calon klien atau perusahaan lain untuk menawarkan pengadaan barang/jasa atau menjadi solusi dari masalah mereka.',
    samplePrompt:
      'Susun Proposal Proyek / Penjualan (B2B) lengkap 9 Bab untuk pengadaan sistem otomasi gudang dan pasokan perangkat logistik kepada PT Mega Distribusi Indonesia senilai Rp 3.850.000.000 dengan jaminan efisiensi biaya operasional 30% dan garansi layanan 12 bulan.',
    domainCategory: 'Proposal Penawaran Teknis & Komersial B2B (RFP/RFQ)',
    stance: 'Kompetitif & Menang Tender (Value-for-Money + Kepatuhan Penuh KAK/TOR)',
    criteria:
      'Struktur 9 Bab Lengkap, Solusi Masalah Klien, Tabel Harga & Rincian Biaya, Garansi & SLA',
    defaultDocument: createFull9SectionProposalDocument({
      id: 'prop-type-2-b2b-sales',
      title: 'PROPOSAL PROYEK & PENJUALAN (B2B) PENGADAAN SISTEM OTOMASI LOGISTIK KORPORAT',
      subtitle:
        'Penawaran Solusi Pengadaan Barang/Jasa Terpadu untuk Peningkatan Efisiensi Operasional & Ketepatan Distribusi Klien',
      documentNumber: 'No. 102/PROP-B2B/ TLI/X/2026',
      category: '2. Proposal Proyek / Penjualan (B2B)',
      partyOneName: 'PT Tekno Logistik Integrasi',
      partyOneRole: 'PIHAK PENYEDIA BARANG/JASA (PENJUAL B2B)',
      partyOneRep: 'Ir. Raka Wijaya, M.T. (Direktur Komersial)',
      partyTwoName: 'PT Mega Distribusi Indonesia',
      partyTwoRole: 'CALON KLIEN / PERUSAHAAN PEMBELI',
      partyTwoRep: 'Direktur Operasional & Procurement',
      fundingOrOfferValue: 'Rp 3.850.000.000',
      roiOrBenefit: 'Penghematan Biaya Operasional Klien 30%',
      durationOrPayback: 'Implementasi 90 Hari Kalender',
      typeSpecificSummary:
        'Proposal ini menawarkan solusi pengadaan perangkat otomasi gudang dan perangkat lunak manajemen inventori B2B untuk mengatasi kendala selisih stok dan mempercepat waktu pemrosesan pesanan PT Mega Distribusi Indonesia hingga 3x lipat.',
      typeSpecificSwot:
        'Strengths: Teknologi terintegrasi penuh dengan ERP klien & dukungan teknisi 24/7; Weaknesses: Membutuhkan waktu adaptasi operator 2 minggu; Opportunities: Digitalisasi rantai pasok nasional; Threats: Gangguan pasokan komponen yang diantisipasi dengan stok buffer lokal.',
      typeSpecificFinancials:
        'Total nilai penawaran pengadaan barang dan jasa implementasi adalah Rp 3.850.000.000 (termasuk PPN 11%) dengan skema pembayaran bertahap (DP 30%, Pengiriman 40%, BAST 30%). Klien memperoleh penghematan biaya operasional Rp 1,6 Miliar per tahun (BEP investasi klien dalam 24 bulan).',
      typeSpecificAttachments:
        '(a) Katalog & Foto Perangkat Otomasi; (b) Tabel Harga Mendalam (Bill of Quantities); (c) Salinan KTP Direksi & Legalitas Vendor; (d) Sertifikat ISO 9001 & Garansi Pabrikan.',
    }),
  },
  {
    id: 'type-3-kolaborasi-kemitraan',
    number: 3,
    title: '3. Proposal Kolaborasi / Kemitraan',
    badge: 'JENIS 3 · KOLABORASI & KEMITRAAN',
    targetAudience: 'Mitra Perusahaan Strategis (Co-Branding / Joint Venture / KSO)',
    keyFocus: 'Sinergi Antar-Perusahaan, Co-Branding, Joint Venture & Pembagian Peran/Hasil',
    description:
      'Disusun untuk menjalin kerja sama strategis yang saling menguntungkan antar-perusahaan (seperti co-branding atau joint venture).',
    samplePrompt:
      'Susun Proposal Kolaborasi / Kemitraan strategis (Co-Branding & Joint Venture) lengkap 9 Bab antara PT Kreatif Retail Nusantara dan PT Bank Digital Prima untuk peluncuran program ekosistem pembayaran & loyalitas pelanggan dengan target nilai transaksi Rp 12.000.000.000.',
    domainCategory: 'Proposal Kerjasama Bisnis & Kemitraan Strategis (B2B / JV)',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
    criteria:
      'Struktur 9 Bab Lengkap, Skema Co-Branding / Joint Venture, Kontribusi Para Pihak & Revenue Sharing',
    defaultDocument: createFull9SectionProposalDocument({
      id: 'prop-type-3-collaboration',
      title: 'PROPOSAL KOLABORASI & KEMITRAAN STRATEGIS (CO-BRANDING & JOINT VENTURE)',
      subtitle:
        'Rencana Kerja Sama Strategis Saling Menguntungkan Antar-Perusahaan dalam Pengembangan Produk & Ekosistem Pasar Bersama',
      documentNumber: 'No. 103/PROP-KOLAB/KRN/X/2026',
      category: '3. Proposal Kolaborasi / Kemitraan',
      partyOneName: 'PT Kreatif Retail Nusantara',
      partyOneRole: 'PIHAK PENGUSUL KOLABORASI (MITRA I)',
      partyOneRep: 'Diana Kartika, S.Psi., M.M. (Chief Partnership Officer)',
      partyTwoName: 'PT Finansial Digital Prima Tbk',
      partyTwoRole: 'MITRA KOLABORASI STRATEGIS (MITRA II)',
      partyTwoRep: 'Direktur Kemitraan & Pengembangan Ekosistem',
      fundingOrOfferValue: 'Rp 12.000.000.000 (Proyeksi GMV Bersama)',
      roiOrBenefit: 'Revenue Sharing 55% : 45% & Akuisisi 250.000 Pelanggan Baru',
      durationOrPayback: 'Periode Kemitraan 24 Bulan (Dapat Diperpanjang)',
      typeSpecificSummary:
        'Proposal kolaborasi strategis (Co-Branding & Joint Venture Operasional) yang menggabungkan jaringan 180 gerai fisik PT Kreatif Retail Nusantara dengan ekosistem pembayaran digital PT Finansial Digital Prima Tbk untuk menciptakan produk bundel eksklusif.',
      typeSpecificSwot:
        'Strengths: Basis pelanggan komplementer mencapai 1,8 juta pengguna aktif; Weaknesses: Integrasi sistem loyalitas lintas platform; Opportunities: Tren belanja omnichannel yang meningkat pesat; Threats: Kampanye promosi pesaing yang dimitigasi dengan program eksklusivitas mitra.',
      typeSpecificFinancials:
        'Kontribusi modal pemasaran bersama (Co-Marketing Fund) sebesar Rp 1.500.000.000 dibagi proporsional, dengan proyeksi nilai transaksi bersama (GMV) Rp 12.000.000.000/tahun dan skema bagi hasil bersih (Revenue Sharing) 55% : 45% sesuai porsi kontribusi operasional.',
      typeSpecificAttachments:
        '(a) Desain Mockup Produk Co-Branding; (b) Tabel Proyeksi Revenue Sharing & Biaya Bersama; (c) Legalitas Hukum Kedua Perusahaan; (d) Draf Pokok Kesepakatan (Term Sheet / MoU).',
    }),
  },
  {
    id: 'type-4-hibah-grant-csr',
    number: 4,
    title: '4. Proposal Hibah (Grant Proposal)',
    badge: 'JENIS 4 · HIBAH / GRANT & CSR',
    targetAudience: 'Lembaga Pemerintah, Yayasan Non-Profit, atau Program CSR Korporasi',
    keyFocus: 'Dampak Sosial, Pemberdayaan Masyarakat, Keberlanjutan Lingkungan & Akuntabilitas Dana',
    description:
      'Ditujukan kepada lembaga pemerintah, yayasan non-profit, atau program CSR korporasi dengan fokus utama pada dampak sosial dan masyarakat.',
    samplePrompt:
      'Susun Proposal Hibah (Grant Proposal / CSR) lengkap 9 Bab untuk Program Pemberdayaan UMKM Hijau & Pengolahan Limbah Terpadu kepada Divisi CSR & Keberlanjutan BUMN / Lembaga Hibah senilai Rp 1.250.000.000 dengan target 500 penerima manfaat langsung.',
    domainCategory: 'Proposal Hibah (Grant Proposal) & Program CSR Dampak Sosial',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
    criteria:
      'Struktur 9 Bab Lengkap, Indikator Dampak Sosial & ESG/SDGs, Rincian RAB Hibah Transparan & Pelaporan Audit',
    defaultDocument: createFull9SectionProposalDocument({
      id: 'prop-type-4-grant-hibah',
      title: 'PROPOSAL HIBAH (GRANT PROPOSAL) PEMBERDAYAAN EKONOMI MASYARAKAT & UMKM HIJAU',
      subtitle:
        'Usulan Pendanaan Hibah / Kemitraan CSR Korporasi Berfokus pada Dampak Sosial Terukur, Penciptaan Lapangan Kerja & Keberlanjutan',
      documentNumber: 'No. 104/PROP-GRANT/YBN/X/2026',
      category: '4. Proposal Hibah (Grant Proposal)',
      partyOneName: 'Yayasan Karya Berdaya Nusantara & Unit Usaha Sosial',
      partyOneRole: 'LEMBAGA PENGUSUL HIBAH / PELAKSANA PROGRAM',
      partyOneRep: 'Dr. Hendra Gunawan, M.Si. (Ketua Pengurus)',
      partyTwoName: 'Departemen CSR & Keberlanjutan (ESG) Korporasi / Lembaga Donor',
      partyTwoRole: 'PEMBERI HIBAH / MITRA CSR & PENDANAAN SOSIAL',
      partyTwoRep: 'Kepala Divisi Tanggung Jawab Sosial & Lingkungan (TJSL / CSR)',
      fundingOrOfferValue: 'Rp 1.250.000.000 (Dana Hibah Program)',
      roiOrBenefit: '500 UMKM & Keluarga Penerima Manfaat + SROI 3,8x',
      durationOrPayback: 'Durasi Program 12 Bulan + Pendampingan Mandiri',
      typeSpecificSummary:
        'Proposal Hibah (Grant Proposal) ini bertujuan membangun 5 sentra produksi daur ulang bernilai ekonomi dan pelatihan kewirausahaan digital bagi 500 pelaku usaha mikro dan kelompok masyarakat rentan dengan dampak sosial terukur (Social Return on Investment / SROI 3,8x).',
      typeSpecificSwot:
        'Strengths: Dukungan penuh pemerintah daerah & pendamping lapangan berpengalaman; Weaknesses: Keterbatasan akses permodalan awal warga; Opportunities: Kebijakan ESG korporasi dan pasar produk ramah lingkungan; Threats: Kendala pemasaran awal yang diatasi lewat koperasi offtaker.',
      typeSpecificFinancials:
        'Total kebutuhan dana hibah sebesar Rp 1.250.000.000 dialokasikan secara akuntabel: 55% Peralatan Produksi Komunitas & Pelatihan, 30% Modal Bergulir Bahan Baku UMKM, dan 15% Monitoring, Evaluasi Dampak Sosial & Audit Independen. Menghasilkan peningkatan pendapatan warga rata-rata 65%.',
      typeSpecificAttachments:
        '(a) Dokumentasi Survei Lapangan & Profil Penerima Manfaat; (b) Tabel Rincian Anggaran Biaya (RAB) Hibah per Pos Kegiatan; (c) SK Kemenkumham Yayasan/Badan Usaha, NPWP & KTP Pengurus; (d) Surat Rekomendasi Dinas Terkait.',
    }),
  },
  {
    id: 'type-5-diminta-solicited',
    number: 5,
    title: '5. Proposal Diminta (Solicited Proposal)',
    badge: 'JENIS 5 · SOLICITED PROPOSAL (TENDER/RFP)',
    targetAudience: 'Panitia Tender Terbuka, Instansi Pemerintah/BUMN, atau Klien Pengundang RFP',
    keyFocus: 'Kepatuhan Penuh atas Undangan/KAK/TOR Resmi, Administrasi, Teknis & Harga Tender',
    description:
      'Proposal yang dibuat karena ada undangan, permintaan resmi, atau tender terbuka dari pihak lain.',
    samplePrompt:
      'Susun Proposal Diminta (Solicited Proposal) lengkap 9 Bab menanggapi Undangan Tender Terbuka / RFP Resmi Nomor 045/RFP-PROC/2026 untuk Pengadaan Sistem Pelayanan Publik Terpadu senilai Rp 4.950.000.000 sesuai KAK/TOR.',
    domainCategory: 'Proposal Tender Pengadaan Pemerintah / BUMN / LPSE',
    stance: 'Kompetitif & Menang Tender (Value-for-Money + Kepatuhan Penuh KAK/TOR)',
    criteria:
      'Struktur 9 Bab Lengkap, Referensi Nomor Undangan RFP/Tender, Matriks Kepatuhan KAK/TOR 100%, RAB/BoQ & Pakta Integritas',
    defaultDocument: createFull9SectionProposalDocument({
      id: 'prop-type-5-solicited',
      title: 'PROPOSAL DIMINTA (SOLICITED PROPOSAL) TANGGAPAN RESMI ATAS UNDANGAN TENDER / RFP',
      subtitle:
        'Dokumen Penawaran Resmi Berdasarkan Undangan Pengadaan / Kerangka Acuan Kerja (KAK/TOR) Panitia Penyelenggara',
      documentNumber: 'No. 105/PROP-SOL/SDM/X/2026',
      category: '5. Proposal Diminta (Solicited Proposal)',
      partyOneName: 'PT Solusi Digital Mandiri',
      partyOneRole: 'PESERTA TENDER / VENDOR TERUNDANG (PENYUSUN)',
      partyOneRep: 'Ir. Bagus Pratama, M.T., PMP (Direktur Utama)',
      partyTwoName: 'Panitia Pengadaan / Tim Evaluasi RFP Instansi Pengundang',
      partyTwoRole: 'PIHAK PENGUNDANG RESMI / PENYELENGGARA TENDER',
      partyTwoRep: 'Ketua Pokja Pemilihan / Komite Pengadaan',
      fundingOrOfferValue: 'Rp 4.950.000.000 (Sesuai Pagu / HPS Undangan)',
      roiOrBenefit: 'Kepatuhan 100% Spesifikasi KAK/TOR & TKDN 48,5%',
      durationOrPayback: 'Waktu Pelaksanaan 150 Hari Kalender sesuai RKS',
      typeSpecificSummary:
        'Proposal Diminta (Solicited Proposal) ini disusun secara khusus untuk memenuhi seluruh persyaratan administrasi, kualifikasi, teknis, dan harga sebagaimana ditetapkan dalam Surat Undangan Permintaan Proposal (RFP) / Pengumuman Tender Terbuka Nomor: 045/RFP-PROC/IX/2026.',
      typeSpecificSwot:
        'Strengths: Kepatuhan 100% terhadap spesifikasi KAK/TOR, harga di bawah HPS (94,8% HPS), dan sertifikat TKDN resmi; Weaknesses: Jadwal integrasi ketat yang dimitigasi dengan kerja paralel 2 shift; Opportunities: Kebutuhan ekspansi tahap lanjutan; Threats: Perubahan regulasi teknis.',
      typeSpecificFinancials:
        'Total harga penawaran resmi adalah Rp 4.950.000.000 (termasuk PPN 11%), berada di bawah Harga Perkiraan Sendiri (HPS) Panitia dengan rincian Bill of Quantities (BoQ) terlampir, didukung Jaminan Penawaran (Bid Bond) 2% dan Jaminan Pelaksanaan 5%.',
      typeSpecificAttachments:
        '(a) Matriks Kepatuhan Teknis terhadap KAK/TOR; (b) Tabel Rincian Harga / BoQ Lengkap; (c) Salinan KTP Direksi, NIB, SBU, SPT Pajak & Sertifikat TKDN; (d) Surat Jaminan Bank Garansi & Pakta Integritas.',
    }),
  },
  {
    id: 'type-6-tidak-diminta-unsolicited',
    number: 6,
    title: '6. Proposal Tidak Diminta (Unsolicited Proposal)',
    badge: 'JENIS 6 · UNSOLICITED PROPOSAL (PROAKTIF)',
    targetAudience: 'Calon Klien Korporat, Instansi, atau Investor Potensial (Inisiatif Mandiri)',
    keyFocus: 'Identifikasi Peluang/Efisiensi Baru, Inisiatif Proaktif, Studi Kelayakan & Bukti Nilai',
    description:
      'Proposal yang dikirim secara mandiri dan proaktif oleh pemilik usaha kepada calon klien/investor tanpa adanya permintaan sebelumnya.',
    samplePrompt:
      'Susun Proposal Tidak Diminta (Unsolicited Proposal) lengkap 9 Bab yang diajukan secara proaktif oleh PT Energi Surya Mandiri kepada Manajemen Kawasan Industri Terpadu untuk pemasangan sistem PLTS Atap Zero-Capex yang menghemat tagihan listrik klien hingga 28% per bulan.',
    domainCategory: 'Proposal Tidak Diminta (Unsolicited Proposal) & Inisiatif Proaktif',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
    criteria:
      'Struktur 9 Bab Lengkap, Diagnosis Peluang Efisiensi Klien, Skema Zero-Capex / Bukti Nilai Cepat (Proof of Value)',
    defaultDocument: createFull9SectionProposalDocument({
      id: 'prop-type-6-unsolicited',
      title: 'PROPOSAL TIDAK DIMINTA (UNSOLICITED PROPOSAL) INISIATIF EFISIENSI ENERGI SURYA ATAP',
      subtitle:
        'Usulan Proaktif Solusi Penghematan Biaya Listrik Industri & Dekarbonisasi Tanpa Biaya Investasi Awal (Zero-Capex Bagi Klien)',
      documentNumber: 'No. 106/PROP-UNSOL/ESM/X/2026',
      category: '6. Proposal Tidak Diminta (Unsolicited Proposal)',
      partyOneName: 'PT Energi Surya Mandiri',
      partyOneRole: 'PEMILIK USAHA / PEMRAKARSA PROAKTIF (PENGUSUL)',
      partyOneRep: 'Ir. Dimas Prasetyo, M.Eng. (Founder & CEO)',
      partyTwoName: 'Direksi PT Kawasan Industri Manufaktur Nusantara',
      partyTwoRole: 'CALON KLIEN / MITRA SASaran POTENSIAL',
      partyTwoRep: 'Direktur Utama & Direktur Keuangan',
      fundingOrOfferValue: 'Rp 5.400.000.000 (Investasi Ditanggung Pengusul)',
      roiOrBenefit: 'Penghematan Tagihan Listrik Klien 28% Sejak Bulan Pertama',
      durationOrPayback: 'Program Pilot 30 Hari + Kontrak Kemitraan 10 Tahun',
      typeSpecificSummary:
        'Proposal Tidak Diminta (Unsolicited Proposal) ini diajukan secara mandiri dan proaktif berdasarkan hasil kajian potensi atap fasilitas pabrik Klien yang mampu menghasilkan listrik bersih 1,2 MWp dan memangkas biaya energi tahunan Klien sebesar Rp 1,45 Miliar tanpa belanja modal (Zero-Capex).',
      typeSpecificSwot:
        'Strengths: Klien tidak perlu mengeluarkan modal awal (Zero Capex) & langsung hemat biaya bulanan; Weaknesses: Belum ada anggaran khusus di pihak Klien (diatasi dengan skema bagi penghematan/performance contract); Opportunities: Insentif karbon & target Net Zero; Threats: Cuaca musiman.',
      typeSpecificFinancials:
        'Seluruh biaya instalasi awal sebesar Rp 5.400.000.000 ditanggung oleh Pihak Pengusul dan mitra pendana. Klien cukup membayar tarif listrik surya yang 28% lebih murah dari tarif reguler, sedangkan Pihak Pengusul memperoleh IRR 21,5% dari aliran pembayaran bulanan.',
      typeSpecificAttachments:
        '(a) Foto & Simulasi Desain 3D Panel Surya pada Atap Klien; (b) Tabel Simulasi Penghematan Bulanan Klien; (c) KTP Direksi, NIB, & Izin Usaha Jasa Penunjang Tenaga Listrik (IUJPTL); (d) Portofolio Klien Korporat Sebelumnya.',
    }),
  },
];

export interface BusinessProposalStructureAndTypesGuideProps {
  activeProposal: LegalDocument;
  onApplyAll9SectionsToActiveProposal: () => void;
  onInsertSingleStandardSection: (sectionSpec: StandardProposalSectionSpec) => void;
  onLoadProposalByType: (typeSpec: BusinessProposalTypeSpec) => void;
  onPopulateCommandFromType: (typeSpec: BusinessProposalTypeSpec) => void;
}

export const BusinessProposalStructureAndTypesGuide: React.FC<
  BusinessProposalStructureAndTypesGuideProps
> = ({
  activeProposal,
  onApplyAll9SectionsToActiveProposal,
  onInsertSingleStandardSection,
  onLoadProposalByType,
  onPopulateCommandFromType,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'part-b' | 'part-c'>('all');

  const getTypeIcon = (num: number) => {
    switch (num) {
      case 1:
        return <TrendingUp className="w-4 h-4 text-[#1E3A8A]" />;
      case 2:
        return <Briefcase className="w-4 h-4 text-[#1E3A8A]" />;
      case 3:
        return <Handshake className="w-4 h-4 text-[#1E3A8A]" />;
      case 4:
        return <HeartHandshake className="w-4 h-4 text-[#1E3A8A]" />;
      case 5:
        return <MailCheck className="w-4 h-4 text-[#1E3A8A]" />;
      default:
        return <Send className="w-4 h-4 text-[#1E3A8A]" />;
    }
  };

  return (
    <section
      id="proposal-bisnis-isi-dan-jenis-section"
      data-testid="proposal-bisnis-isi-dan-jenis-section"
      className="bg-white border border-[#D6D0C4] rounded-xl shadow-xs overflow-hidden"
    >
      {/* Top Header Banner: PROPOSAL BISNIS: ISI DAN JENIS-JENISNYA */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#1E3A8A] via-[#1E293B] to-[#18181B] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-code font-bold uppercase tracking-wider bg-amber-400/20 text-amber-200 border border-amber-300/30 mb-1">
            <BookOpen className="w-3 h-3 text-amber-300" />
            <span>PANDUAN &amp; GENERATOR STRUKTUR BAKU PROPOSAL BISNIS</span>
          </div>
          <h2 className="text-base sm:text-lg font-legal font-bold tracking-tight text-white">
            {PROPOSAL_BISNIS_DEFINITION.heading}
          </h2>
          <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">
            Acuan lengkap <strong>A. Pengertian Singkat</strong>,{' '}
            <strong>B. Isi &amp; Struktur Umum Proposal Bisnis (9 Bagian)</strong>, dan{' '}
            <strong>C. Jenis-Jenis Proposal Bisnis (6 Kategori)</strong> — klik bagian atau jenis mana pun untuk langsung menerapkannya ke Editor Draf.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {[
            { id: 'all', label: 'Tampilkan Semua (A, B & C)' },
            { id: 'part-b', label: 'B. 9 Struktur Umum' },
            { id: 'part-c', label: 'C. 6 Jenis Proposal' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'all' | 'part-b' | 'part-c')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-amber-400 text-[#18181B] border-amber-300'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* A. PENGERTIAN SINGKAT */}
        <div
          data-testid="proposal-bisnis-pengertian-singkat"
          className="p-4 bg-[#EFF6FF]/70 border border-[#BFDBFE] rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-xs font-code font-bold uppercase tracking-wider text-[#1E3A8A] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>{PROPOSAL_BISNIS_DEFINITION.partATitle}</span>
            </div>
            <p className="text-xs sm:text-sm font-legal font-medium text-[#18181B] leading-relaxed">
              {PROPOSAL_BISNIS_DEFINITION.partAText}
            </p>
          </div>

          <button
            type="button"
            data-testid="apply-all-9-proposal-sections-btn"
            onClick={onApplyAll9SectionsToActiveProposal}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md shadow-2xs transition-colors whitespace-nowrap cursor-pointer shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-amber-300" />
            <span>Terapkan 9 Struktur Umum ke Proposal Aktif</span>
          </button>
        </div>

        {/* B. ISI & STRUKTUR UMUM PROPOSAL BISNIS (1 - 9) */}
        {(activeTab === 'all' || activeTab === 'part-b') && (
          <div
            data-testid="proposal-bisnis-9-struktur-umum"
            className="space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E5E0D8]">
              <div>
                <h3 className="text-sm font-legal font-bold text-[#18181B] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#1E3A8A]" />
                  <span>{PROPOSAL_BISNIS_DEFINITION.partBTitle} (1 s.d. 9 Bagian Standar)</span>
                </h3>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Klik <strong>+ Sisipkan Bab</strong> pada salah satu komponen untuk menambahkannya langsung ke dokumen proposal yang sedang dibuka.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#FAF9F6] border border-[#D6D0C4] text-[11px] font-code font-semibold text-[#18181B]">
                9 Bab Standar Proposal Bisnis
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {STANDARD_9_PROPOSAL_SECTIONS.map((sec) => {
                const alreadyInDoc = activeProposal.clauses.some(
                  (c) =>
                    c.title.toLowerCase().includes(sec.title.toLowerCase().slice(0, 12)) ||
                    c.number.toUpperCase() === sec.roman
                );
                return (
                  <div
                    key={sec.number}
                    data-testid={`standard-proposal-section-card-${sec.number}`}
                    className={`flex flex-col justify-between p-3.5 rounded-lg border transition-colors ${
                      alreadyInDoc
                        ? 'bg-[#FAF9F6] border-[#93C5FD]'
                        : 'bg-[#FAF9F6] border-[#E5E0D8] hover:border-[#1E3A8A]/50'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-code font-bold bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]">
                          Bagian {sec.number} · {sec.roman}
                        </span>
                        {alreadyInDoc && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-code font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            <Check className="w-2.5 h-2.5" />
                            <span>Tersedia</span>
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-[#18181B] leading-snug">
                        {sec.shortTitle}
                      </h4>
                      <p className="text-[11.5px] text-[#57534E] leading-relaxed">
                        {sec.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#E5E0D8] flex items-center justify-between gap-2">
                      <span className="text-[10px] font-code text-[#78716C] truncate">
                        {sec.legalBasis}
                      </span>
                      <button
                        type="button"
                        data-testid={`insert-standard-section-${sec.number}`}
                        onClick={() => onInsertSingleStandardSection(sec)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A] bg-white hover:bg-[#EFF6FF] border border-[#93C5FD] rounded transition-colors cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Sisipkan Bab</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* C. JENIS-JENIS PROPOSAL BISNIS (1 - 6) */}
        {(activeTab === 'all' || activeTab === 'part-c') && (
          <div
            data-testid="proposal-bisnis-6-jenis"
            className="space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E5E0D8]">
              <div>
                <h3 className="text-sm font-legal font-bold text-[#18181B] flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#1E3A8A]" />
                  <span>{PROPOSAL_BISNIS_DEFINITION.partCTitle} (6 Jenis Proposal Utama)</span>
                </h3>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Pilih salah satu dari 6 jenis proposal bisnis di bawah ini untuk mengisi perintah penyusunan atau langsung memuat draf lengkap 9 Bab ke dalam Editor.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-code font-semibold text-[#1E3A8A]">
                6 Jenis Proposal Siap Pakai
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SIX_BUSINESS_PROPOSAL_TYPES.map((typeItem) => {
                const isLoaded = activeProposal.title === typeItem.defaultDocument.title;
                return (
                  <div
                    key={typeItem.id}
                    data-testid={`business-proposal-type-card-${typeItem.number}`}
                    className={`flex flex-col justify-between p-4 rounded-lg border transition-all ${
                      isLoaded
                        ? 'bg-[#EFF6FF]/60 border-2 border-[#1E3A8A] shadow-xs'
                        : 'bg-[#FAF9F6] hover:bg-white border-[#E5E0D8] hover:border-[#93C5FD]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-code font-bold uppercase bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]">
                          {getTypeIcon(typeItem.number)}
                          <span>{typeItem.badge}</span>
                        </span>
                        <span className="text-[10px] font-code font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          9 Bab Lengkap
                        </span>
                      </div>

                      <h4 className="text-sm font-legal font-bold text-[#18181B]">
                        {typeItem.title}
                      </h4>
                      <p className="text-xs text-[#3F3F46] leading-relaxed">
                        {typeItem.description}
                      </p>

                      <div className="pt-2 border-t border-[#E5E0D8] space-y-1 text-[11px]">
                        <div className="text-[#57534E]">
                          <strong className="text-[#18181B]">Sasaran Penerima:</strong>{' '}
                          {typeItem.targetAudience}
                        </div>
                        <div className="text-[#57534E]">
                          <strong className="text-[#18181B]">Penekanan Utama:</strong>{' '}
                          {typeItem.keyFocus}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-2.5 border-t border-[#E5E0D8] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        data-testid={`populate-command-proposal-type-${typeItem.number}`}
                        onClick={() => onPopulateCommandFromType(typeItem)}
                        className="px-2.5 py-1.5 text-[11px] font-medium text-[#57534E] hover:text-[#18181B] bg-white border border-[#D6D0C4] rounded transition-colors cursor-pointer"
                      >
                        Isi Perintah
                      </button>

                      <button
                        type="button"
                        data-testid={`load-proposal-type-${typeItem.number}`}
                        onClick={() => onLoadProposalByType(typeItem)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                          isLoaded
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#1E3A8A] hover:bg-[#172E6E] text-white'
                        }`}
                      >
                        {isLoaded ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Aktif di Editor</span>
                          </>
                        ) : (
                          <>
                            <FileText className="w-3.5 h-3.5" />
                            <span>Buka Draf 9 Bab</span>
                            <ChevronRight className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
