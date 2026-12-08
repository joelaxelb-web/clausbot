import React, { useState, useRef } from 'react';
import {
  Briefcase,
  Sparkles,
  FileText,
  Download,
  FileDown,
  Copy,
  Check,
  Plus,
  Trash2,
  Wand2,
  ChevronRight,
  Building2,
  Award,
  CheckCircle2,
  SlidersHorizontal,
  FolderOpen,
  Edit3,
  Eye,
  ArrowUpRight,
  ShieldCheck,
  TrendingUp,
  Layers,
  BookOpen,
  BarChart3,
  Search,
  LayoutTemplate,
  Camera,
} from 'lucide-react';
import { LegalDocument, LegalClause } from '../types/legal';
import { exportToWordDoc, exportToPdf, generateOrganizedFilename } from '../utils/exportDocument';
import { ProposalSuccessMetricsDashboard } from './ProposalSuccessMetricsDashboard';
import {
  BusinessProposalStructureAndTypesGuide,
  STANDARD_9_PROPOSAL_SECTIONS,
  StandardProposalSectionSpec,
  BusinessProposalTypeSpec,
} from './BusinessProposalStructureAndTypesGuide';
import { ProposalPipelineFunnelAndDeadlines } from './ProposalPipelineFunnelAndDeadlines';

export interface BusinessProposalStudioProps {
  onOpenInMainEditor?: (proposalDoc: LegalDocument) => void;
  onOpenImageVisionModal?: (targetType: 'contract' | 'proposal') => void;
  onNotify?: (msg: string) => void;
}

export interface ProposalPresetItem {
  id: string;
  domain: string;
  badge: string;
  label: string;
  prompt: string;
  criteria: string;
  stance: string;
}

export const PROPOSAL_DOMAIN_CATEGORIES = [
  {
    value: 'Otomatis (Deteksi Cerdas dari Perintah)',
    label: '✨ Otomatis (Deteksi Cerdas Jenis Proposal dari Perintah)',
  },
  {
    value: 'Proposal Investor (Pendanaan)',
    label: '1. 📈 Proposal Investor (Pendanaan) — Pemodal / Bank, Bagi Hasil & ROI',
  },
  {
    value: 'Proposal Proyek / Penjualan (B2B)',
    label: '2. 💼 Proposal Proyek / Penjualan (B2B) — Pengadaan Barang/Jasa & Solusi Klien',
  },
  {
    value: 'Proposal Kolaborasi / Kemitraan',
    label: '3. 🤝 Proposal Kolaborasi / Kemitraan — Co-Branding & Joint Venture',
  },
  {
    value: 'Proposal Hibah (Grant Proposal) & Program CSR Dampak Sosial',
    label: '4. 🌱 Proposal Hibah (Grant Proposal) — Pemerintah, Non-Profit & CSR Dampak Sosial',
  },
  {
    value: 'Proposal Diminta (Solicited Proposal) / Tender Resmi',
    label: '5. 🏛️ Proposal Diminta (Solicited Proposal) — Undangan Resmi / Tender Terbuka LPSE/BUMN',
  },
  {
    value: 'Proposal Tidak Diminta (Unsolicited Proposal) & Inisiatif Proaktif',
    label: '6. 🚀 Proposal Tidak Diminta (Unsolicited Proposal) — Inisiatif Proaktif ke Calon Klien/Investor',
  },
  {
    value: 'Proposal Tender Pengadaan Pemerintah / BUMN / LPSE',
    label: '🏛️ Proposal Tender Pengadaan Pemerintah / BUMN / LPSE (Perpres PBJ)',
  },
  {
    value: 'Proposal Penawaran Teknis & Komersial B2B (RFP/RFQ)',
    label: '💼 Proposal Penawaran Teknis & Komersial B2B (Request for Proposal / RFP)',
  },
  {
    value: 'Proposal Kerjasama Bisnis & Kemitraan Strategis (B2B / JV)',
    label: '🤝 Proposal Kerjasama Bisnis & Kemitraan Strategis (Joint Venture / Distribusi)',
  },
  {
    value: 'Proposal Proyek Konstruksi, EPC & Pengadaan Infrastruktur',
    label: '🏗️ Proposal Proyek Konstruksi, EPC & Pengadaan Infrastruktur',
  },
  {
    value: 'Proposal Investasi & Pendanaan Modal Usaha (Investor Pitch)',
    label: '📈 Proposal Investasi & Pendanaan Modal Usaha (Capital Raising & ROI)',
  },
  {
    value: 'Proposal Solusi IT, Cloud, Keamanan Siber & Managed Service',
    label: '💻 Proposal Solusi IT, Cloud, AI & Managed Service Enterprise',
  },
  {
    value: 'Proposal Jasa Konsultansi Manajemen, Hukum & Audit',
    label: '⚖️ Proposal Jasa Konsultansi Manajemen, Hukum Korporat & Advisory',
  },
];

export const PROPOSAL_STRUCTURE_STYLES = [
  {
    value:
      'Struktur Umum 9 Bagian Proposal Bisnis (Halaman Judul & Pengesahan s.d. Proyeksi Keuangan & Lampiran)',
    label:
      '⭐ Struktur Umum 9 Bagian Proposal Bisnis (1. Halaman Judul s.d. 9. Penutup & Lampiran + SWOT & ROI)',
  },
  {
    value: 'Standar Dokumen Tender Lengkap (Eksekutif, Teknis, Metodologi, RAB/BoQ, SLA & Kepatuhan)',
    label: 'Standar Dokumen Tender Lengkap (BAB I s.d. BAB VI + RAB & Pakta Integritas)',
  },
  {
    value: 'Format 2 Sampul Tender (Sampul I: Administrasi & Teknis + Sampul II: Penawaran Harga)',
    label: 'Format 2 Sampul Tender (Sampul I: Administrasi & Teknis + Sampul II: Biaya/BoQ)',
  },
  {
    value: 'Proposal Solusi Komersial Eksekutif B2B (Ringkas, Persuasif & Berorientasi Nilai)',
    label: 'Proposal Solusi Komersial Eksekutif B2B (Value Proposition, Solusi & Harga)',
  },
  {
    value: 'Proposal Kelayakan Investasi & Proyeksi Finansial (BEP, IRR, Bagi Hasil & Mitigasi)',
    label: 'Proposal Kelayakan Investasi & Proyeksi Finansial (ROI, Cashflow & Governance)',
  },
];

export const PROPOSAL_QUICK_CRITERIA_CHIPS = [
  'Sertifikasi TKDN >= 40% & Produk Dalam Negeri (PDN)',
  'Rincian RAB / BoQ & Termin Pembayaran Bertahap',
  'Garansi Purna Jual 12 Bulan & SLA Uptime 99.9%',
  'Pakta Integritas & Kepatuhan Anti-Suap (SMAP ISO 37001)',
  'Jaminan Penawaran (Bid Bond 2%) & Jaminan Pelaksanaan (5%)',
  'Jadwal Pelaksanaan Proyek (Timeline & Milestone Mingguan)',
  'Daftar Tenaga Ahli Bersertifikat & Pengalaman Proyek Sejenis',
];

export const PROPOSAL_STANCE_OPTIONS = [
  {
    value: 'Kompetitif & Menang Tender (Value-for-Money + Kepatuhan Penuh KAK/TOR)',
    shortLabel: '🏆 Kompetitif Menang Tender (Kepatuhan 100% KAK/TOR)',
    badge: 'OPTIMAL TENDER WINNER',
  },
  {
    value: 'Proteksi Margin & Keamanan Komersial Vendor / Pelaksana',
    shortLabel: '🛡️ Proteksi Margin, Termin & Batas Ruang Lingkup Vendor',
    badge: 'PROTEKSI VENDOR / PENYEDIA',
  },
  {
    value: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
    shortLabel: '⚖️ Kemitraan Strategis Seimbang (Win-Win B2B)',
    badge: 'KEMITRAAN SEIMBANG',
  },
  {
    value: 'Kepatuhan Ketat Standar LPSE / BUMN / Perpres Pengadaan',
    shortLabel: '🏛️ Kepatuhan Ketat Regulasi LPSE / BUMN & Audit BPK',
    badge: 'STANDAR LPSE & BUMN',
  },
];

export interface PreconfiguredProposalTemplate {
  id: string;
  code: string;
  name: string;
  categoryTag:
    | 'Procurement Tender'
    | 'B2B Partnership'
    | 'Commercial Offer'
    | 'Construction & EPC'
    | 'IT & Managed Services'
    | 'Investment & Capital';
  badge: string;
  estimatedValue: string;
  benchmarkWinRate: string;
  summary: string;
  commandPrompt: string;
  domainCategory: string;
  structureStyle: string;
  customCriteria: string;
  stance: string;
  sectionHighlights: string[];
  documentTemplate: LegalDocument;
}

export const PRECONFIGURED_PROPOSAL_TEMPLATES_LIBRARY: PreconfiguredProposalTemplate[] = [
  {
    id: 'tpl-procurement-tender',
    code: 'TPL-TENDER-01',
    name: 'Procurement Tender — Pengadaan Barang/Jasa Pemerintah, BUMN & LPSE',
    categoryTag: 'Procurement Tender',
    badge: 'PROCUREMENT TENDER · LPSE/BUMN',
    estimatedValue: 'Rp 4.850.000.000',
    benchmarkWinRate: '74% Win Rate',
    summary:
      'Template lengkap tender pengadaan standar Perpres PBJ & BUMN (Format 2 Sampul) mencakup Ringkasan Eksekutif, Kepatuhan KAK/TOR, Metodologi, TKDN >= 40%, RAB/BoQ, SLA, Jaminan Bank Garansi, dan Pakta Integritas.',
    commandPrompt:
      'Susun Proposal Penawaran Tender Pengadaan & Implementasi Sistem Enterprise Cloud ERP dan Integrasi Data untuk PT Energi Nusantara Persero (BUMN) oleh PT Solusi Digital Mandiri senilai Rp 4.850.000.000 termasuk PPN 11%, durasi implementasi 6 bulan, masa pemeliharaan 12 bulan, TKDN 48%, lengkap dengan metodologi Agile-Scrum, RAB/BoQ, SLA 99,9%, dan Pakta Integritas.',
    domainCategory: 'Proposal Tender Pengadaan Pemerintah / BUMN / LPSE',
    structureStyle:
      'Standar Dokumen Tender Lengkap (Eksekutif, Teknis, Metodologi, RAB/BoQ, SLA & Kepatuhan)',
    customCriteria:
      'Sertifikasi TKDN >= 40% & Produk Dalam Negeri (PDN), Rincian RAB / BoQ & Termin Pembayaran Bertahap, Garansi Purna Jual 12 Bulan & SLA Uptime 99.9%, Pakta Integritas & Kepatuhan Anti-Suap (SMAP ISO 37001), Jaminan Penawaran (Bid Bond 2%) & Jaminan Pelaksanaan (5%)',
    stance: 'Kompetitif & Menang Tender (Value-for-Money + Kepatuhan Penuh KAK/TOR)',
    sectionHighlights: [
      'BAB I: Ringkasan Eksekutif & Kepatuhan KAK/TOR',
      'BAB II: Spesifikasi Teknis, Arsitektur & TKDN 48,5%',
      'BAB III: Metodologi Pelaksanaan & Jadwal Milestone',
      'BAB IV: Penawaran Komersial, Rincian RAB / BoQ & Termin',
      'BAB V: Komitmen SLA 99,95%, Garansi & Alih Pengetahuan',
      'BAB VI: Jaminan Tender (Bid/Performance Bond) & Pakta Integritas',
    ],
    documentTemplate: {
      id: 'prop-tpl-procurement-tender',
      updatedAt: 'Template Siap Pakai · Procurement Tender (LPSE / BUMN)',
      promptUsed:
        'Template Procurement Tender: Pengadaan & Implementasi Sistem Enterprise Cloud ERP & Integrasi Data BUMN',
      title:
        'PROPOSAL PENAWARAN TENDER PENGADAAN & IMPLEMENTASI SISTEM ENTERPRISE CLOUD ERP & INTEGRASI DATA',
      subtitle:
        'Dokumen Penawaran Administrasi, Teknis (KAK/TOR), Metodologi Pelaksanaan, Rincian Anggaran Biaya (RAB/BoQ) & Pakta Integritas',
      documentNumber: 'No. 011/PROP-TENDER/SDM-ENP/X/2026',
      category: 'Proposal Tender Pengadaan Pemerintah / BUMN / LPSE',
      jurisdiction: 'Perpres Pengadaan Barang/Jasa, Pedoman BUMN & KUHPerdata Indonesia',
      effectiveDate: '1 Oktober 2026',
      openingText:
        'Proposal Penawaran Teknis dan Komersial (Procurement Tender) ini diajukan secara resmi oleh Peserta Tender kepada Panitia Pengadaan dengan rincian identitas sebagai berikut:',
      partyOne: {
        name: 'PT Solusi Digital Mandiri',
        role: 'PIHAK PENGAJU PROPOSAL (PESERTA TENDER / PENYEDIA)',
        representative: 'Ir. Bagus Pratama, M.T., PMP (Direktur Utama)',
        address: 'Gedung Cyber Tower Lt. 18, Jl. HR Rasuna Said Blok X-5, Jakarta Selatan',
        entityType: 'PT',
        description:
          'Perusahaan penyedia sistem teknologi informasi dan integrator enterprise bersertifikasi ISO 27001, ISO 9001, dan ISO 37001.',
      },
      partyTwo: {
        name: 'Panitia Pengadaan Barang/Jasa PT Energi Nusantara (Persero)',
        role: 'PIHAK PENERIMA PROPOSAL (PANITIA TENDER / PEMBERI KERJA)',
        representative: 'Drs. Hendra Wijaya, M.M. (Ketua Pokja Pemilihan / Panitia Pengadaan)',
        address: 'Kantor Pusat PT Energi Nusantara (Persero), Jl. Medan Merdeka Timur No. 12, Jakarta Pusat',
        entityType: 'Instansi',
        description:
          'Panitia Pengadaan resmi penyelenggara Tender Terbuka Modernisasi Sistem Enterprise ERP.',
      },
      recitals: [
        'Menindaklanjuti Dokumen Pemilihan / Request for Proposal (RFP) Nomor: 088/RFP-IT/ENP/IX/2026 beserta Kerangka Acuan Kerja (KAK / TOR) yang diterbitkan oleh Panitia Pengadaan PT Energi Nusantara (Persero).',
        'Bahwa PT Solusi Digital Mandiri memiliki kualifikasi usaha besar, pengalaman lebih dari 10 tahun pada proyek sejenis di lingkungan BUMN, serta berkomitmen memenuhi capaian Tingkat Komponen Dalam Negeri (TKDN) sebesar 48,50%.',
        'Bahwa Proposal Penawaran ini berlaku mengikat selama 90 (sembilan puluh) Hari Kalender sejak tanggal batas akhir pemasukan dokumen penawaran.',
      ],
      clauses: [
        {
          id: 'tpl-proc-bab-1',
          number: 'BAB I',
          title: 'RINGKASAN EKSEKUTIF, MAKSUD & KEPATUHAN KAK/TOR TENDER',
          legalBasis: 'Kerangka Acuan Kerja (KAK/TOR) & Dokumen Pemilihan Tender',
          riskLevel: 'Standar',
          content: [
            '(1) Ringkasan Solusi: PT Solusi Digital Mandiri mengajukan penawaran terintegrasi untuk perancangan, lisensi, kustomisasi, migrasi data, dan pemeliharaan Sistem Enterprise Cloud ERP pada 14 unit bisnis PT Energi Nusantara (Persero).',
            '(2) Nilai Tambah Utama (Value Proposition): Solusi yang ditawarkan meningkatkan efisiensi proses pengadaan dan pembukuan keuangan hingga 42%, mendukung audit jejak digital real-time, serta menjamin kepatuhan 100% terhadap matriks evaluasi teknis KAK/TOR.',
            '(3) Masa Berlaku Penawaran: Seluruh spesifikasi teknis dan harga penawaran dalam dokumen ini mengikat dan berlaku penuh selama 90 (sembilan puluh) Hari Kalender.',
          ],
        },
        {
          id: 'tpl-proc-bab-2',
          number: 'BAB II',
          title: 'SPESIFIKASI TEKNIS, ARSITEKTUR SOLUSI & CAPAIAN TKDN (48,50%)',
          legalBasis: 'PP No. 29 Tahun 2018 tentang Pemberdayaan Industri & Standar ISO/IEC 27001',
          riskLevel: 'Standar',
          content: [
            '(1) Lingkup Modul & Arsitektur: Mencakup modul Core Finance & Accounting, e-Procurement & Supply Chain Management, Asset Management, Human Capital, serta Executive Business Intelligence Dashboard berbasis arsitektur microservices.',
            '(2) Komitmen TKDN & Produk Dalam Negeri (PDN): Pihak Pengusul menjamin capaian Tingkat Komponen Dalam Negeri (TKDN) gabungan barang dan jasa sebesar 48,50% (melebihi ambang batas minimal 40%) yang dibuktikan dengan Sertifikat TKDN resmi Kementerian Perindustrian RI.',
            '(3) Kedaulatan & Keamanan Data: Seluruh pusat data utama (Primary Data Center) dan Disaster Recovery Center (DRC) berlokasi di wilayah hukum Republik Indonesia dengan enkripsi AES-256 dan sertifikasi Tier-III.',
          ],
        },
        {
          id: 'tpl-proc-bab-3',
          number: 'BAB III',
          title: 'METODOLOGI PELAKSANAAN, JADWAL PROYEK (TIMELINE) & TENAGA AHLI',
          legalBasis: 'Standar Manajemen Proyek PMBOK & Kerangka Acuan Kerja (KAK)',
          riskLevel: 'Standar',
          content: [
            '(1) Metodologi Implementasi: Pekerjaan dilaksanakan selama 180 (seratus delapan puluh) Hari Kalender menggunakan metodologi Hybrid Agile-Waterfall dalam 5 tahapan: (a) Project Charter & Blueprinting (Minggu 1–3); (b) Konfigurasi & Integrasi API (Minggu 4–12); (c) Data Migration & Stress Testing (Minggu 13–17); (d) User Acceptance Test / UAT & Pelatihan (Minggu 18–21); (e) Go-Live & Hypercare (Minggu 22–24).',
            '(2) Susunan Tenaga Ahli Inti: Dipimpin oleh 1 (satu) Project Director bersertifikat PMP, 2 (dua) Enterprise Solution Architect, 4 (empat) Senior ERP Consultant, 2 (dua) Cyber Security Specialist bersertifikat CISSP/CEH, dan 3 (tiga) Engineer DevOps.',
          ],
        },
        {
          id: 'tpl-proc-bab-4',
          number: 'BAB IV',
          title: 'PENAWARAN KOMERSIAL, RINCIAN ANGGARAN BIAYA (RAB / BOQ) & TERMIN',
          legalBasis: 'Pasal 1320 KUHPerdata & Ketentuan Harga Satuan / Lumpsum Tender',
          riskLevel: 'Perhatian',
          content: [
            '(1) Total Nilai Penawaran: Total harga penawaran pekerjaan adalah sebesar Rp 4.850.000.000,- (Empat Miliar Delapan Ratus Lima Puluh Juta Rupiah) sudah termasuk Pajak Pertambahan Nilai (PPN 11%) dan seluruh biaya pajak/retribusi yang berlaku.',
            '(2) Ringkasan Rincian Anggaran Biaya (RAB / Bill of Quantities): (a) Lisensi & Infrastruktur Cloud Dalam Negeri: Rp 1.650.000.000,-; (b) Jasa Implementasi, Kustomisasi & Integrasi: Rp 1.850.000.000,-; (c) Migrasi Data, UAT, Pelatihan & Dokumentasi: Rp 619.369.369,-; (d) Dukungan Pemeliharaan 12 Bulan: Rp 250.000.000,-; (e) PPN 11%: Rp 480.630.631,-.',
            '(3) Skema Termin Pembayaran: Pembayaran diusulkan secara bertahap berdasarkan Berita Acara Serah Terima (BAST) Milestone: Termin I (20%) saat Kick-Off & Blueprint disetujui; Termin II (30%) saat Pembangunan Modul & Integrasi mencapai 60%; Termin III (40%) saat lulus UAT & Go-Live (BAST-1); dan Termin IV Retensi (10%) setelah Masa Pemeliharaan 12 bulan selesai (BAST-2).',
          ],
        },
        {
          id: 'tpl-proc-bab-5',
          number: 'BAB V',
          title: 'GARANSI PURNA JUAL, SERVICE LEVEL AGREEMENT (SLA 99,95%) & ALIH PENGETAHUAN',
          legalBasis: 'Standar Layanan Korporat & Klausul Jaminan Mutu',
          riskLevel: 'Standar',
          content: [
            '(1) Jaminan Tingkat Layanan (SLA): Pihak Pengusul menjamin ketersediaan sistem (System Uptime Availability) minimal 99,95% setiap bulan dengan waktu tanggap insiden kritis (Severity-1) maksimal 15 menit dan penyelesaian (Resolution Time) maksimal 2 jam.',
            '(2) Masa Pemeliharaan & Garansi: Pihak Pengusul memberikan garansi bebas cacat sistem (Warranty & Maintenance Support) selama 12 (dua belas) bulan penuh sejak tanggal BAST-1 tanpa biaya tambahan.',
          ],
        },
        {
          id: 'tpl-proc-bab-6',
          number: 'BAB VI',
          title: 'JAMINAN TENDER (BID / PERFORMANCE BOND) & PAKTA INTEGRITAS ANTI-SUAP',
          legalBasis: 'Perpres Pengadaan Barang/Jasa & Standar Anti-Penyuapan ISO 37001',
          riskLevel: 'Standar',
          content: [
            '(1) Jaminan Bank Garansi: Pihak Pengusul melampirkan Jaminan Penawaran (Bid Bond) sebesar 2% dari nilai penawaran dan sanggup menyerahkan Jaminan Pelaksanaan (Performance Bond) sebesar 5% dari nilai kontrak dari Bank Umum Pemerintah (BUMN) saat ditunjuk sebagai pemenang.',
            '(2) Pakta Integritas & Kepatuhan GCG: Pihak Pengusul menyatakan tidak akan melakukan praktik Korupsi, Kolusi, dan Nepotisme (KKN), suap, gratifikasi, maupun persaingan usaha tidak sehat dalam seluruh tahapan tender.',
          ],
        },
      ],
      closingText:
        'Demikian Proposal Penawaran Teknis dan Komersial ini kami ajukan dengan sebenar-benarnya dan penuh tanggung jawab. Kami siap menghadiri sesi klarifikasi teknis, demonstrasi sistem (Proof of Concept), dan negosiasi harga sesuai jadwal Panitia Pengadaan.',
      signingLocation: 'Jakarta',
      variables: [
        {
          key: 'Nilai Total Penawaran (RAB Incl. PPN)',
          value: 'Rp 4.850.000.000',
          category: 'Komersial & RAB',
        },
        {
          key: 'Durasi Implementasi Proyek',
          value: '180 Hari Kalender',
          category: 'Jadwal & Milestone',
        },
        {
          key: 'Capaian Komitmen TKDN',
          value: '48,50%',
          category: 'Kepatuhan Regulasi',
        },
        {
          key: 'Komitmen SLA Uptime',
          value: '99,95%',
          category: 'Layanan & Garansi',
        },
        {
          key: 'Masa Berlaku Penawaran',
          value: '90 Hari Kalender',
          category: 'Administrasi Tender',
        },
      ],
      auditNotes: [
        {
          title: 'Kesesuaian Format 2 Sampul (Teknis & RAB/BoQ)',
          severity: 'Aman',
          recommendation:
            'Struktur proposal telah memisahkan aspek pemenuhan KAK/TOR, TKDN 48,50%, dan Metodologi (Sampul I) serta Rincian Anggaran Biaya dan Termin (Sampul II).',
        },
        {
          title: 'Kelengkapan Jaminan & Pakta Integritas',
          severity: 'Aman',
          recommendation:
            'Klausul Bid Bond 2%, Performance Bond 5%, dan Pakta Integritas Anti-Suap ISO 37001 sudah tercantum tegas pada Bab VI.',
        },
      ],
    },
  },
  {
    id: 'tpl-b2b-partnership',
    code: 'TPL-PARTNER-02',
    name: 'B2B Partnership — Kemitraan Strategis, KSO & Distribusi Korporat',
    categoryTag: 'B2B Partnership',
    badge: 'B2B PARTNERSHIP · KSO / JV',
    estimatedValue: 'Rp 8.500.000.000',
    benchmarkWinRate: '68% Win Rate',
    summary:
      'Template proposal kemitraan bisnis B2B untuk Kerjasama Operasional (KSO), distribusi eksklusif, dan integrasi ekosistem dengan skema bagi hasil (revenue sharing), rabat volume, dan tahapan konversi langsung ke PKS.',
    commandPrompt:
      'Susun Proposal Kerjasama Bisnis & Kemitraan Strategis (B2B Partnership) Penyediaan Peralatan Medis Diagnostik dan Jaringan Laboratorium Klinik antara PT Medika Husada Nusantara sebagai Pengusul dan Jaringan Rumah Sakit & Klinik PT Sehat Sentosa sebagai Mitra Tujuan dengan proyeksi nilai bisnis Rp 8.500.000.000 per tahun, skema bagi hasil KSO 65:35, diskon korporat 22%, dan fasilitas TOP 45 hari.',
    domainCategory: 'Proposal Kerjasama Bisnis & Kemitraan Strategis (B2B / JV)',
    structureStyle:
      'Proposal Solusi Komersial Eksekutif B2B (Ringkas, Persuasif & Berorientasi Nilai)',
    customCriteria:
      'Skema Bagi Hasil KSO & Diskon Volume Korporat, Fasilitas Term of Payment (TOP) 45 Hari Kalender, Jaminan Kalibrasi & Dukungan Teknis 1x24 Jam, Peta Jalan Konversi ke Perjanjian Kerjasama (PKS)',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
    sectionHighlights: [
      'BAB I: Proposisi Nilai Eksekutif & Model Kemitraan B2B',
      'BAB II: Ruang Lingkup Kontribusi, Operasional & Standar Layanan',
      'BAB III: Proyeksi Finansial, Skema Bagi Hasil & TOP 45 Hari',
      'BAB IV: Tata Kelola Kemitraan (Joint Steering Committee) & KPI',
      'BAB V: Peta Jalan Implementasi & Konversi ke PKS Mengikat',
    ],
    documentTemplate: {
      id: 'prop-tpl-b2b-partnership',
      updatedAt: 'Template Siap Pakai · B2B Partnership & Strategic Alliance',
      promptUsed:
        'Template B2B Partnership: Proposal Kerjasama Kemitraan Strategis & KSO Penyediaan Alat Kesehatan & Jaringan Klinik',
      title:
        'PROPOSAL KERJASAMA BISNIS & KEMITRAAN STRATEGIS PENYEDIAAN ALAT KESEHATAN & REAGEN DIAGNOSTIK',
      subtitle:
        'Penawaran Kemitraan Operasional (KSO), Harga Khusus Korporat, Jaminan Ketersediaan Pasokan & Layanan Teknis Terpadu',
      documentNumber: 'No. 024/PROP-B2B/MHN-SS/X/2026',
      category: 'Proposal Kerjasama Bisnis & Kemitraan Strategis (B2B / JV)',
      jurisdiction: 'Hukum Perdata & Dagang Republik Indonesia (KUHPerdata)',
      effectiveDate: '1 Oktober 2026',
      openingText:
        'Proposal Kerjasama Bisnis dan Kemitraan Strategis B2B ini disampaikan oleh Pihak Pengusul kepada Calon Mitra Strategis:',
      partyOne: {
        name: 'PT Medika Husada Nusantara',
        role: 'PIHAK PENGUSUL KEMITRAAN (PRINCIPAL / DISTRIBUTOR RESMI)',
        representative: 'dr. Kartika Putri, MARS (Direktur Komersial & Kemitraan)',
        address: 'Kawasan Industri Jababeka Tahap II Blok EE-4, Cikarang, Bekasi',
        entityType: 'PT',
        description:
          'Distributor resmi alat kesehatan diagnostik berizin CDAKB Kementerian Kesehatan RI.',
      },
      partyTwo: {
        name: 'PT Sehat Sentosa Medika (Jaringan 145 Klinik & Laboratorium)',
        role: 'MITRA TUJUAN (JARINGAN KLINIK & FASILITAS KESEHATAN)',
        representative: 'Bapak Arifin Halim, S.E., M.B.A. (Direktur Operasional & Pengadaan)',
        address: 'Menara Kesehatan Lt. 9, Jl. Asia Afrika No. 88, Bandung',
        entityType: 'PT',
        description: 'Pengelola jaringan klinik pratama, utama, dan laboratorium medis nasional.',
      },
      recitals: [
        'Bahwa PT Sehat Sentosa Medika tengah memperluas layanan pemeriksaan laboratorium diagnostik cepat pada 145 cabang klinik di seluruh Indonesia.',
        'Bahwa PT Medika Husada Nusantara menawarkan program Kemitraan Kerja Sama Operasional (KSO) penempatan unit alat analyzer otomatis tanpa belanja modal awal (Zero Capex) bagi jaringan klinik Mitra.',
      ],
      clauses: [
        {
          id: 'tpl-b2b-bab-1',
          number: 'BAB I',
          title: 'PROPOSISI NILAI EKSEKUTIF & MODEL KEMITRAAN STRATEGIS (WIN-WIN B2B)',
          legalBasis: 'Asas Kebebasan Berkontrak Pasal 1338 KUHPerdata',
          riskLevel: 'Standar',
          content: [
            '(1) Skema Kemitraan Zero-Capex: Pihak Pengusul menawarkan skema KSO Penempatan Alat (Equipment Placement) disertai Kontrak Payung Pasokan Reagen Tahunan dengan potongan harga korporat sebesar 22% (dua puluh dua persen) di bawah harga pasar.',
            '(2) Efisiensi & Peningkatan Margin Mitra: Solusi ini diproyeksikan meningkatkan kapasitas pemeriksaan harian klinik sebesar 3,2x lipat dan meningkatkan margin kotor layanan laboratorium Mitra hingga 34%.',
          ],
        },
        {
          id: 'tpl-b2b-bab-2',
          number: 'BAB II',
          title: 'RUANG LINGKUP KONTRIBUSI, PENEMPATAN UNIT & JAMINAN OPERASIONAL',
          legalBasis: 'Standar Pelayanan Alat Kesehatan & Permenkes CDAKB',
          riskLevel: 'Standar',
          content: [
            '(1) Penempatan Unit Peralatan & Pasokan Rutin: Pihak Pengusul menempatkan 150 unit Digital Hematology & Chemistry Analyzer di seluruh cabang klinik Mitra Tujuan beserta jaminan pasokan reagen berkesinambungan.',
            '(2) Jaminan Ketersediaan Stok & Kalibrasi Berkala: Pihak Pengusul bertanggung jawab penuh atas pemeliharaan preventif, kalibrasi resmi setiap 6 (enam) bulan, serta penggantian unit cadangan (backup unit) dalam waktu maksimal 1x24 jam apabila terjadi kendala teknis.',
          ],
        },
        {
          id: 'tpl-b2b-bab-3',
          number: 'BAB III',
          title: 'PROYEKSI KOMERSIAL, SKEMA BAGI HASIL KSO & TERMIN PEMBAYARAN',
          legalBasis: 'Pasal 1457 KUHPerdata & Kesepakatan Komersial Para Pihak',
          riskLevel: 'Standar',
          content: [
            '(1) Proyeksi Nilai Transaksi Tahunan: Berdasarkan estimasi volume pemeriksaan pada 145 cabang klinik, proyeksi nilai kerja sama mencapai Rp 8.500.000.000,- (Delapan Miliar Lima Ratus Juta Rupiah) per tahun dengan potensi pertumbuhan 25% YoY.',
            '(2) Skema Bagi Hasil & Fasilitas Pembayaran Berjangka (TOP): Untuk unit KSO berlaku porsi bagi hasil bersih 65% bagi Mitra Klinik dan 35% bagi Pihak Pengusul. Untuk pembelian reagen berlaku Term of Payment (TOP) selama 45 (empat puluh lima) Hari Kalender sejak faktur pajak diterima, ditambah insentif Volume Rebate sebesar 3% apabila target tahunan terlampaui.',
          ],
        },
        {
          id: 'tpl-b2b-bab-4',
          number: 'BAB IV',
          title: 'TATA KELOLA KEMITRAAN (JOINT STEERING COMMITTEE) & EVALUASI KPI',
          legalBasis: 'Praktik Terbaik Tata Kelola Aliansi Korporat',
          riskLevel: 'Standar',
          content: [
            '(1) Komite Pengarah Bersama: Kedua belah pihak membentuk tim koordinasi operasional yang melakukan evaluasi kuartalan (Quarterly Business Review / QBR) terhadap tingkat utilisasi alat, ketepatan pengiriman logistik, dan pencapaian target pendapatan.',
            '(2) Eksklusivitas Terbatas & Perlindungan Wilayah: Selama masa kemitraan aktif, Pihak Pengusul memberikan prioritas alokasi stok utama dan harga khusus terbaik (Most Favored Partner Pricing) kepada jaringan klinik Mitra Tujuan.',
          ],
        },
        {
          id: 'tpl-b2b-bab-5',
          number: 'BAB V',
          title: 'TAHAPAN IMPLEMENTASI (ROADMAP) & KONVERSI KE PERJANJIAN KERJASAMA (PKS)',
          legalBasis: 'Pasal 1320 & Pasal 1338 KUHPerdata',
          riskLevel: 'Standar',
          content: [
            '(1) Tahapan Pelaksanaan: (a) Minggu 1–2: Persetujuan Proposal & Penandatanganan MoU / PKS Induk; (b) Minggu 3–4: Pilot Project pada 15 Klinik Utama di Jabodetabek; (c) Bulan ke-2 s.d. ke-3: Roll-out nasional ke 130 klinik cabang lainnya.',
            '(2) Konversi ke Perjanjian Kerjasama (PKS): Seluruh butir kesepakatan komersial dalam Proposal ini siap dituangkan langsung menjadi draf Perjanjian Kerjasama (PKS) yang mengikat secara hukum melalui Editor Naskah Klausa Studio.',
          ],
        },
      ],
      closingText:
        'Demikian Proposal Kerjasama Bisnis dan Kemitraan Strategis ini kami ajukan. Besar harapan kami untuk dapat menjadwalkan sesi diskusi eksekutif bersama jajaran Direksi PT Sehat Sentosa Medika.',
      signingLocation: 'Bandung / Jakarta',
      variables: [
        {
          key: 'Target Nilai Kerjasama Tahunan',
          value: 'Rp 8.500.000.000',
          category: 'Komersial',
        },
        {
          key: 'Diskon Kemitraan Korporat',
          value: '22%',
          category: 'Keunggulan Komersial',
        },
        {
          key: 'Term of Payment (TOP)',
          value: '45 Hari Kalender',
          category: 'Pembayaran',
        },
        {
          key: 'Skema Bagi Hasil KSO',
          value: '65% Mitra : 35% Pengusul',
          category: 'Bagi Hasil',
        },
      ],
      auditNotes: [
        {
          title: 'Kesiapan Konversi Proposal ke PKS',
          severity: 'Aman',
          recommendation:
            'Struktur hak, kewajiban KSO, nilai proyeksi Rp 8,5 Miliar, dan TOP 45 hari telah lengkap dan siap dikonversi langsung menjadi Perjanjian Kerjasama (PKS) saat disetujui klien.',
        },
      ],
    },
  },
  {
    id: 'tpl-commercial-offer',
    code: 'TPL-COMM-03',
    name: 'Commercial Offer — Penawaran Komersial Korporat, Kuotasi Harga & Kontrak Payung',
    categoryTag: 'Commercial Offer',
    badge: 'COMMERCIAL OFFER · RFP / QUOTATION',
    estimatedValue: 'Rp 3.450.000.000',
    benchmarkWinRate: '71% Win Rate',
    summary:
      'Template penawaran komersial B2B (Commercial Offer & Price Quotation) untuk pengadaan korporat swasta, kontrak payung tahunan, paket harga berjenjang (tiered pricing), SLA pengiriman, dan syarat pembayaran.',
    commandPrompt:
      'Susun Commercial Offer (Proposal Penawaran Komersial & Kuotasi Harga Korporat) Penyediaan Armada Logistik Rantai Dingin (Cold-Chain Fleet) & Manajemen Gudang Terpadu untuk PT Ritel Segar Indonesia oleh PT TransLogistik Nusantara senilai Rp 3.450.000.000 per tahun, mencakup tabel tarif tiered pricing, garansi suhu terjaga 100%, SLA ketepatan pengiriman 99,2%, dan TOP 30 hari.',
    domainCategory: 'Proposal Penawaran Teknis & Komersial B2B (RFP/RFQ)',
    structureStyle:
      'Proposal Solusi Komersial Eksekutif B2B (Ringkas, Persuasif & Berorientasi Nilai)',
    customCriteria:
      'Rincian RAB / BoQ & Termin Pembayaran Bertahap, Garansi Purna Jual 12 Bulan & SLA Uptime 99.9%, Jadwal Pelaksanaan Proyek (Timeline & Milestone Mingguan)',
    stance: 'Kompetitif & Menang Tender (Value-for-Money + Kepatuhan Penuh KAK/TOR)',
    sectionHighlights: [
      'BAB I: Ringkasan Penawaran Komersial & Keunggulan Biaya (Cost Efficiency)',
      'BAB II: Spesifikasi Layanan, Kapasitas Armada & Cakupan Distribusi',
      'BAB III: Struktur Harga Penawaran (Commercial Pricing Table) & Diskon Volume',
      'BAB IV: Syarat Pembayaran (Invoicing), Pajak & Penyesuaian Harga (Price Lock)',
      'BAB V: Jaminan Tingkat Layanan (SLA 99,2%), Asuransi Kargo & Klaim',
    ],
    documentTemplate: {
      id: 'prop-tpl-commercial-offer',
      updatedAt: 'Template Siap Pakai · Commercial Offer (Penawaran Komersial B2B)',
      promptUsed:
        'Template Commercial Offer: Penawaran Komersial & Kuotasi Harga Layanan Armada Logistik Cold-Chain & Gudang Terpadu',
      title:
        'PROPOSAL PENAWARAN KOMERSIAL (COMMERCIAL OFFER) LAYANAN LOGISTIK COLD-CHAIN & FULFILLMENT KORPORAT',
      subtitle:
        'Dokumen Kuotasi Harga Resmi, Skema Tiered Volume Pricing, Komitmen SLA Pengiriman 99,2% & Ketentuan Kontrak Payung Tahunan',
      documentNumber: 'No. 039/COMM-OFFER/TLN-RSI/X/2026',
      category: 'Proposal Penawaran Teknis & Komersial B2B (RFP/RFQ)',
      jurisdiction: 'Hukum Perdata & Komersial Republik Indonesia',
      effectiveDate: '1 Oktober 2026',
      openingText:
        'Penawaran Komersial (Commercial Offer) ini diajukan secara resmi sebagai tanggapan atas Request for Quotation (RFQ) oleh dan kepada:',
      partyOne: {
        name: 'PT TransLogistik Nusantara',
        role: 'PIHAK PENAWAR (PENYEDIA LAYANAN LOGISTIK & FULFILLMENT)',
        representative: 'Rendra Mahendra, S.T., M.Log. (Chief Commercial Officer)',
        address: 'Kawasan Logistik Terpadu Tanjung Priok Blok C-8, Jakarta Utara',
        entityType: 'PT',
        description:
          'Perusahaan penyedia layanan logistik rantai dingin (cold-chain) dan pergudangan modern bersertifikat ISO 22000 & GDP.',
      },
      partyTwo: {
        name: 'PT Ritel Segar Indonesia',
        role: 'PIHAK PENERIMA PENAWARAN (KLIEN KORPORAT / BUYER)',
        representative: 'Ibu Nadia Kusuma, M.M. (VP Supply Chain & Procurement)',
        address: 'Gedung Sentral Niaga Lt. 15, BSD Green Office Park, Tangerang',
        entityType: 'PT',
        description:
          'Perusahaan ritel modern dengan 280 gerai supermarket dan pusat distribusi bahan pangan segar.',
      },
      recitals: [
        'Menindaklanjuti undangan Request for Quotation (RFQ) Nomor: RFQ-2026/SCM-094 dari Tim Procurement PT Ritel Segar Indonesia terkait pengadaan jasa distribusi berpendingin dan pengelolaan hub gudang.',
        'Bahwa PT TransLogistik Nusantara menawarkan struktur harga tetap (Fixed Rate Price Lock) selama 12 bulan pertama dengan penghematan biaya distribusi rata-rata 16,5% dibandingkan tarif spot pasar.',
      ],
      clauses: [
        {
          id: 'tpl-comm-bab-1',
          number: 'BAB I',
          title: 'RINGKASAN PENAWARAN KOMERSIAL & KEUNGGULAN EFISIENSI BIAYA',
          legalBasis: 'Dokumen Request for Quotation (RFQ) & Standar Komersial B2B',
          riskLevel: 'Standar',
          content: [
            '(1) Ringkasan Penawaran Eksekutif: PT TransLogistik Nusantara mengajukan penawaran komersial terpadu untuk penyediaan 45 unit armada truk berpendingin (Chiller & Freezer -20°C) dengan sistem pemantauan IoT suhu real-time serta pengelolaan gudang transit seluas 4.500 m².',
            '(2) Jaminan Penghematan & Kepastian Biaya: Struktur tarif yang ditawarkan memberikan kepastian biaya kontrak payung (Rate Card Lock) selama 12 (dua belas) bulan penuh dengan estimasi nilai kontrak tahunan sebesar Rp 3.450.000.000,-.',
          ],
        },
        {
          id: 'tpl-comm-bab-2',
          number: 'BAB II',
          title: 'SPESIFIKASI LAYANAN, KAPASITAS OPERASIONAL & CAKUPAN DISTRIBUSI',
          legalBasis: 'Standar Good Distribution Practice (GDP) & ISO 22000',
          riskLevel: 'Standar',
          content: [
            '(1) Alokasi Armada Dedicated & Back-Up: Penyediaan 45 unit armada dedicated dilengkapi sensor GPS dan IoT Thermo-Logger yang terhubung langsung ke dashboard SCM Klien, ditambah 6 unit armada cadangan siap pakai tanpa biaya sewa tambahan.',
            '(2) Cakupan Rute & Jendela Pengiriman: Melayani distribusi harian ke 280 titik gerai di Jabodetabek, Jawa Barat, Jawa Tengah, dan Jawa Timur dengan jaminan ketepatan waktu tiba (On-Time In-Full / OTIF) minimal 99,2%.',
          ],
        },
        {
          id: 'tpl-comm-bab-3',
          number: 'BAB III',
          title: 'STRUKTUR HARGA PENAWARAN (COMMERCIAL PRICING TABLE) & DISKON VOLUME',
          legalBasis: 'Pasal 1320 & Pasal 1457 KUHPerdata',
          riskLevel: 'Perhatian',
          content: [
            '(1) Total Estimasi Nilai Komersial: Total nilai penawaran paket kontrak payung tahunan adalah sebesar Rp 3.450.000.000,- (Tiga Miliar Empat Ratus Lima Puluh Juta Rupiah) termasuk PPN 11%, terdiri atas: (a) Biaya Dedicated Fleet Bulanan: Rp 2.280.000.000,-/tahun; (b) Biaya Handling & Cold Storage Gudang: Rp 828.108.108,-/tahun; (c) PPN 11%: Rp 341.891.892,-.',
            '(2) Skema Tiered Volume Discount: Apabila volume pengiriman bulanan melebihi 1.200 trip/bulan, Klien berhak memperoleh potongan tarif otomatis (Tier-2 Discount) sebesar 8% untuk seluruh kelebihan trip pada bulan berjalan.',
          ],
        },
        {
          id: 'tpl-comm-bab-4',
          number: 'BAB IV',
          title: 'SYARAT PEMBAYARAN (INVOICING), PAJAK & MASA BERLAKU KUOTASI HARGA',
          legalBasis: 'Ketentuan Perpajakan RI & Kesepakatan Komersial',
          riskLevel: 'Standar',
          content: [
            '(1) Mekanisme Penagihan & Term of Payment (TOP): Penagihan dilakukan setiap akhir bulan berdasarkan rekapitulasi Surat Jalan / Proof of Delivery (POD) digital yang telah diverifikasi bersama, dengan jatuh tempo pembayaran 30 (tiga puluh) Hari Kalender sejak faktur pajak diterima lengkap.',
            '(2) Masa Berlaku Penawaran (Quotation Validity): Kuotasi harga komersial ini berlaku selama 60 (enam puluh) Hari Kalender dan dapat langsung diaktifkan melalui penerbitan Purchase Order (PO) Induk atau Perjanjian Layanan Logistik.',
          ],
        },
        {
          id: 'tpl-comm-bab-5',
          number: 'BAB V',
          title: 'JAMINAN TINGKAT LAYANAN (SLA 99,2%), ASURANSI KARGO & KOMPENSASI',
          legalBasis: 'Klausul Jaminan Mutu & Perlindungan Barang Klien',
          riskLevel: 'Standar',
          content: [
            '(1) Perlindungan Asuransi Kargo Penuh (All-Risk Cargo Insurance): Seluruh muatan Klien dilindungi asuransi kerusakan suhu dan kehilangan barang hingga nilai pertanggungan Rp 1.500.000.000,- per kejadian tanpa biaya premi tambahan bagi Klien.',
            '(2) Komitmen SLA & Kredit Layanan: Apabila capaian On-Time In-Full (OTIF) bulanan berada di bawah 99,2% atau terjadi deviasi suhu di luar ambang toleransi, Pihak Penawar memberikan kompensasi potongan tagihan (Service Credit) sesuai matriks SLA.',
          ],
        },
      ],
      closingText:
        'Demikian Penawaran Komersial (Commercial Offer) ini kami sampaikan. Tim kami siap melakukan presentasi efisiensi biaya dan simulasi rute bersama tim Supply Chain & Procurement PT Ritel Segar Indonesia.',
      signingLocation: 'Jakarta',
      variables: [
        {
          key: 'Total Nilai Penawaran Tahunan',
          value: 'Rp 3.450.000.000',
          category: 'Harga & Kuotasi',
        },
        {
          key: 'Diskon Volume Tier-2',
          value: '8%',
          category: 'Insentif Harga',
        },
        {
          key: 'Term of Payment (TOP)',
          value: '30 Hari Kalender',
          category: 'Syarat Pembayaran',
        },
        {
          key: 'Target SLA OTIF Pengiriman',
          value: '99,2%',
          category: 'Jaminan Layanan',
        },
      ],
      auditNotes: [
        {
          title: 'Kejelasan Struktur Harga & Proteksi Asuransi Kargo',
          severity: 'Aman',
          recommendation:
            'Penawaran komersial telah memuat rincian harga tetap 12 bulan, skema diskon volume berjenjang, TOP 30 hari, serta jaminan asuransi kargo Rp 1,5 Miliar.',
        },
      ],
    },
  },
  {
    id: 'tpl-construction-epc',
    code: 'TPL-EPC-04',
    name: 'Construction & EPC Tender — Pekerjaan Konstruksi, Sipil & Infrastruktur',
    categoryTag: 'Construction & EPC',
    badge: 'CONSTRUCTION & EPC · FIDIC/UUJK',
    estimatedValue: 'Rp 12.750.000.000',
    benchmarkWinRate: '66% Win Rate',
    summary:
      'Template proposal tender konstruksi & EPC sesuai UU Jasa Konstruksi No. 2/2017, mencakup Metode Pelaksanaan Konstruksi, K3L/HSE Zero Accident, Kurva-S, BoQ Lumpsum/Unit Price, Retensi 5%, dan Masa Pemeliharaan 180 Hari.',
    commandPrompt:
      'Susun Proposal Penawaran Tender Pekerjaan Konstruksi Pembangunan Gudang Logistik Modern & Fasilitas Cold Storage 3 Lantai milik PT Pelabuhan Logistik Nusantara oleh Kontraktor Pelaksana PT Karya Konstruksi Utama senilai Rp 12.750.000.000, waktu pelaksanaan 240 hari kalender, masa pemeliharaan 180 hari, retensi 5%, dan TKDN material 62%.',
    domainCategory: 'Proposal Proyek Konstruksi, EPC & Pengadaan Infrastruktur',
    structureStyle:
      'Format 2 Sampul Tender (Sampul I: Administrasi & Teknis + Sampul II: Penawaran Harga)',
    customCriteria:
      'Sertifikasi TKDN >= 40% & Produk Dalam Negeri (PDN), Rincian RAB / BoQ & Termin Pembayaran Bertahap, Jaminan Penawaran (Bid Bond 2%) & Jaminan Pelaksanaan (5%), Jadwal Pelaksanaan Proyek (Timeline & Milestone Mingguan)',
    stance: 'Kepatuhan Ketat Standar LPSE / BUMN / Perpres Pengadaan',
    sectionHighlights: [
      'BAB I: Ringkasan Eksekutif & Kualifikasi SBUJK / ISO Konstruksi',
      'BAB II: Metode Pelaksanaan Konstruksi, Mutu Material & TKDN 62%',
      'BAB III: Rencana Keselamatan Konstruksi (SMKK / HSE Zero Accident)',
      'BAB IV: Jadwal Kurva-S, Mobilisasi Peralatan & Tenaga Ahli SKA',
      'BAB V: Rekapitulasi BoQ / RAB Konstruksi, Termin Progress & Retensi 5%',
    ],
    documentTemplate: {
      id: 'prop-tpl-construction-epc',
      updatedAt: 'Template Siap Pakai · Construction & EPC Tender Proposal',
      promptUsed:
        'Template Construction & EPC Tender: Pembangunan Gudang Logistik Modern & Fasilitas Cold Storage',
      title:
        'PROPOSAL PENAWARAN TENDER PEKERJAAN KONSTRUKSI PEMBANGUNAN GUDang LOGISTIK MODERN & COLD STORAGE',
      subtitle:
        'Dokumen Metode Pelaksanaan Konstruksi, Rencana Keselamatan Konstruksi (SMKK/HSE), Jadwal Kurva-S & Rekapitulasi BoQ',
      documentNumber: 'No. 052/PROP-EPC/KKU-PLN/X/2026',
      category: 'Proposal Proyek Konstruksi, EPC & Pengadaan Infrastruktur',
      jurisdiction: 'UU No. 2 Tahun 2017 tentang Jasa Konstruksi & Standar FIDIC',
      effectiveDate: '1 Oktober 2026',
      openingText:
        'Proposal Penawaran Pekerjaan Konstruksi Terintegrasi ini diajukan oleh Kontraktor Pelaksana kepada Pengguna Jasa:',
      partyOne: {
        name: 'PT Karya Konstruksi Utama',
        role: 'KONTRAKTOR PELAKSANA / PESERTA TENDER KONSTRUKSI',
        representative: 'Ir. Bambang Suryono, IPU, ASEAN Eng. (Direktur Utama)',
        address: 'Graha Konstruksi Lt. 11, Jl. TB Simatupang Kav. 28, Jakarta Selatan',
        entityType: 'PT',
        description:
          'Badan Usaha Jasa Konstruksi (BUJK) Kualifikasi Besar pemegang SBUJK Bangunan Industri, ISO 9001, ISO 14001, dan ISO 45001.',
      },
      partyTwo: {
        name: 'PT Pelabuhan Logistik Nusantara',
        role: 'PENGGUNA JASA / PEMILIK PROYEK (PROJECT OWNER)',
        representative: 'Ir. Darmawan Setiadi, M.Sc. (Direktur Teknik & Pengembangan Fasilitas)',
        address: 'Kawasan Pelabuhan Terpadu Jl. Raya Pelabuhan No. 1, Surabaya',
        entityType: 'PT',
        description: 'Pemilik proyek pembangunan infrastruktur pergudangan dan logistik pelabuhan.',
      },
      recitals: [
        'Menindaklanjuti Dokumen Tender Konstruksi Nomor: 019/TENDER-INFRA/PLN/IX/2026 untuk Paket Pekerjaan Pembangunan Gudang Logistik Modern & Cold Storage seluas 8.400 m².',
        'Bahwa PT Karya Konstruksi Utama telah melaksanakan peninjauan lapangan (Aanwijzing) dan menyusun metode pelaksanaan yang menjamin penyelesaian tepat waktu dalam 240 Hari Kalender dengan standar Zero Accident.',
      ],
      clauses: [
        {
          id: 'tpl-epc-bab-1',
          number: 'BAB I',
          title: 'RINGKASAN EKSEKUTIF, KUALIFIKASI SBUJK & PENGALAMAN PROYEK SEJENIS',
          legalBasis: 'UU No. 2 Tahun 2017 tentang Jasa Konstruksi',
          riskLevel: 'Standar',
          content: [
            '(1) Lingkup Utama Pekerjaan: Meliputi pekerjaan persiapan, pondasi tiang pancang spun pile, struktur baja WF bentang lebar, panel insulasi polyurethane cold storage, instalasi MEP & refrigerasi industri, serta perkerasan rigid pavement area bongkar muat.',
            '(2) Kualifikasi & Pengalaman: Kontraktor memiliki pengalaman menyelesaikan 18 proyek fasilitas gudang dan cold storage senilai total Rp 320 Miliar dalam 5 tahun terakhir dengan rekor keselamatan kerja 2,4 juta jam kerja aman tanpa kecelakaan (Zero LTI).',
          ],
        },
        {
          id: 'tpl-epc-bab-2',
          number: 'BAB II',
          title: 'METODE PELAKSANAAN KONSTRUKSI, SPESIFIKASI MATERIAL & TKDN 62%',
          legalBasis: 'SNI Konstruksi & Spesifikasi Teknis RKS',
          riskLevel: 'Standar',
          content: [
            '(1) Metode Konstruksi Pre-Engineered & Modular: Struktur baja dipabrikasi secara paralel di workshop bersertifikat selama pekerjaan pondasi berlangsung di lapangan, mempercepat durasi ereksi struktur hingga 25% dari jadwal standar.',
            '(2) Mutu Material & Capaian TKDN: Seluruh baja struktural, beton ready-mix K-400, dan kabel instalasi menggunakan produk dalam negeri ber-SNI dari pabrikan resmi dengan total capaian TKDN konstruksi sebesar 62,00%.',
          ],
        },
        {
          id: 'tpl-epc-bab-3',
          number: 'BAB III',
          title: 'RENCANA KESELAMATAN KONSTRUKSI (SMKK / HSE) & PENGENDALIAN MUTU (QA/QC)',
          legalBasis: 'Permen PUPR No. 10 Tahun 2021 tentang Sistem Manajemen Keselamatan Konstruksi',
          riskLevel: 'Standar',
          content: [
            '(1) Komitmen HSE Zero Accident: Penerapan penuh dokumen Rencana Keselamatan Konstruksi (RKK), IBPRP (Identifikasi Bahaya, Penilaian Risiko, dan Pengendalian), serta penempatan Ahli K3 Konstruksi Madya purna waktu di lokasi proyek.',
            '(2) Pengendalian Mutu Tiga Tahap: Setiap tahapan pekerjaan wajib melalui inspeksi material datang (Incoming Material Inspection), uji laboratorium independen (slump test, uji tekan silinder beton, ultrasonic weld test), dan persetujuan Konsultan Pengawas.',
          ],
        },
        {
          id: 'tpl-epc-bab-4',
          number: 'BAB IV',
          title: 'JADWAL PELAKSANAAN (KURVA-S 240 HARI), PERALATAN & TENAGA AHLI SKA',
          legalBasis: 'Rencana Kerja dan Syarat-Syarat (RKS) Proyek',
          riskLevel: 'Standar',
          content: [
            '(1) Durasi Pelaksanaan & Serah Terima Pertama (PHO): Seluruh pekerjaan fisik diselesaikan dalam waktu 240 (dua ratus empat puluh) Hari Kalender sejak Surat Perintah Mulai Kerja (SPMK) diterbitkan hingga Serah Terima Pertama Pekerjaan (Provisional Hand Over / PHO).',
            '(2) Masa Pemeliharaan (Defect Liability Period): Kontraktor bertanggung jawab penuh atas pemeliharaan bangunan dan perbaikan cacat mutu selama 180 (seratus delapan puluh) Hari Kalender sejak PHO hingga Serah Terima Akhir (Final Hand Over / FHO).',
          ],
        },
        {
          id: 'tpl-epc-bab-5',
          number: 'BAB V',
          title: 'REKAPITULASI BOQ / RAB KONSTRUKSI, TERMIN PROGRESS & RETENSI 5%',
          legalBasis: 'Standar Kontrak Konstruksi & Ketentuan Pembayaran Sertifikat Bulanan',
          riskLevel: 'Perhatian',
          content: [
            '(1) Nilai Total Penawaran Konstruksi: Harga penawaran pekerjaan secara Lumpsum & Unit Price adalah sebesar Rp 12.750.000.000,- (Dua Belas Miliar Tujuh Ratus Lima Puluh Juta Rupiah) termasuk PPN 11% dan biaya penyelenggaraan SMKK.',
            '(2) Skema Pembayaran Progress & Retensi: Pembayaran dilaksanakan melalui Uang Muka 20% (dijamin Bank Garansi Uang Muka), diikuti pembayaran sertifikat progress fisik (25%, 50%, 75%, 95%), serta Retensi Pemeliharaan sebesar 5% yang dicairkan saat FHO atau ditukar dengan Garansi Bank Pemeliharaan.',
          ],
        },
      ],
      closingText:
        'Demikian Proposal Penawaran Teknis dan Biaya Pekerjaan Konstruksi ini kami sampaikan. Kami siap mengikuti klarifikasi teknis lapangan serta menyerahkan Jaminan Pelaksanaan 5% sebelum penandatanganan kontrak.',
      signingLocation: 'Surabaya / Jakarta',
      variables: [
        {
          key: 'Nilai Total Penawaran Konstruksi',
          value: 'Rp 12.750.000.000',
          category: 'RAB & BoQ',
        },
        {
          key: 'Waktu Pelaksanaan Fisik (PHO)',
          value: '240 Hari Kalender',
          category: 'Jadwal Konstruksi',
        },
        {
          key: 'Masa Pemeliharaan (FHO)',
          value: '180 Hari Kalender',
          category: 'Jaminan Mutu',
        },
        {
          key: 'Capaian TKDN Material & Jasa',
          value: '62,00%',
          category: 'TKDN Konstruksi',
        },
        {
          key: 'Retensi Pemeliharaan',
          value: '5%',
          category: 'Jaminan Kontrak',
        },
      ],
      auditNotes: [
        {
          title: 'Kepatuhan UU Jasa Konstruksi & SMKK',
          severity: 'Aman',
          recommendation:
            'Proposal telah memuat komitmen Rencana Keselamatan Konstruksi (SMKK), jadwal PHO 240 hari, masa pemeliharaan FHO 180 hari, dan retensi 5%.',
        },
      ],
    },
  },
  {
    id: 'tpl-it-managed-services',
    code: 'TPL-ITMS-05',
    name: 'IT & Managed Services — Solusi Cloud, Cybersecurity SOC 24/7 & SLA Enterprise',
    categoryTag: 'IT & Managed Services',
    badge: 'IT MANAGED SERVICE · SOC & CLOUD',
    estimatedValue: 'Rp 3.200.000.000',
    benchmarkWinRate: '76% Win Rate',
    summary:
      'Template proposal layanan IT Managed Services, Managed Security Operations Center (SOC 24/7), kepatuhan UU Pelindungan Data Pribadi (UU PDP), matriks SLA MTTR, dan skema berlangganan tahunan.',
    commandPrompt:
      'Susun Proposal Penawaran Teknis & Komersial (RFP) Penyediaan Layanan Managed Security Operations Center (SOC 24/7), Cloud Infrastructure & Kepatuhan UU PDP untuk PT Bank Digital Sejahtera Tbk oleh PT CyberShield Teknologi Indonesia dengan nilai kontrak tahunan Rp 3.200.000.000, SLA uptime 99,95%, waktu respon insiden siber < 15 menit, dan sertifikasi ISO 27001.',
    domainCategory: 'Proposal Solusi IT, Cloud, Keamanan Siber & Managed Service',
    structureStyle:
      'Standar Dokumen Tender Lengkap (Eksekutif, Teknis, Metodologi, RAB/BoQ, SLA & Kepatuhan)',
    customCriteria:
      'Garansi Purna Jual 12 Bulan & SLA Uptime 99.9%, Rincian RAB / BoQ & Termin Pembayaran Bertahap, Daftar Tenaga Ahli Bersertifikat & Pengalaman Proyek Sejenis',
    stance: 'Kompetitif & Menang Tender (Value-for-Money + Kepatuhan Penuh KAK/TOR)',
    sectionHighlights: [
      'BAB I: Ringkasan Solusi Managed SOC 24/7 & Kepatuhan Regulasi OJK/BI',
      'BAB II: Arsitektur SIEM/SOAR, Threat Intelligence & Kepatuhan UU PDP',
      'BAB III: Matriks SLA (Uptime 99,95%, MTTD < 5 Menit, MTTR < 30 Menit)',
      'BAB IV: Penawaran Biaya Berlangganan Tahunan (Managed Service Fee) & Termin',
      'BAB V: Kerahasiaan Data (NDA), Audit Penetrasi Berkala & Exit Management',
    ],
    documentTemplate: {
      id: 'prop-tpl-it-managed-services',
      updatedAt: 'Template Siap Pakai · IT Managed Services & Cybersecurity SOC',
      promptUsed:
        'Template IT Managed Services: Penyediaan Layanan Managed SOC 24/7, Cloud & Kepatuhan UU PDP',
      title:
        'PROPOSAL PENAWARAN LAYANAN MANAGED SECURITY OPERATIONS CENTER (SOC 24/7) & INFRASTRUKTUR CLOUD',
      subtitle:
        'Penawaran Teknis & Komersial Pemantauan Keamanan Siber Berkelanjutan, Kepatuhan UU PDP No. 27/2022 & Matriks SLA 99,95%',
      documentNumber: 'No. 061/PROP-SOC/CSTI-BDS/X/2026',
      category: 'Proposal Solusi IT, Cloud, Keamanan Siber & Managed Service',
      jurisdiction: 'UU No. 27 Tahun 2022 (UU PDP), POJK MRTI & ISO/IEC 27001',
      effectiveDate: '1 Oktober 2026',
      openingText:
        'Proposal Penawaran Layanan Terkelola (Managed Service Proposal) ini diajukan secara resmi oleh Penyedia kepada Institusi Klien:',
      partyOne: {
        name: 'PT CyberShield Teknologi Indonesia',
        role: 'PENYEDIA LAYANAN MANAGED SOC & CLOUD (MSSP)',
        representative: 'itya Wardhana, M.Kom., CISSP, CISM (Chief Executive Officer)',
        address: 'Menara Digital Kuningan Lt. 22, Jl. Prof. Dr. Satrio Kav. 18, Jakarta Selatan',
        entityType: 'PT',
        description:
          'Perusahaan Managed Security Service Provider (MSSP) terakreditasi BSSN dan bersertifikat ISO/IEC 27001, ISO 27701, serta SOC 2 Type II.',
      },
      partyTwo: {
        name: 'PT Bank Digital Sejahtera Tbk',
        role: 'KLIEN INSTITUSI PERBANKAN / PENERIMA PROPOSAL',
        representative: 'Bapak Erwin Santoso, S.Kom., M.B.A. (Chief Information Security Officer)',
        address: 'Tower Perbankan Sejahtera Lt. 19, Kawasan SCBD Lot 14, Jakarta Selatan',
        entityType: 'PT',
        description: 'Lembaga jasa keuangan perbankan digital yang terdaftar dan diawasi oleh OJK dan BI.',
      },
      recitals: [
        'Menindaklanjuti Request for Proposal (RFP) Nomor: RFP/CISO/BDS/2026-08 terkait penguatan ketahanan siber perbankan dan pemenuhan kepatuhan UU Pelindungan Data Pribadi No. 27 Tahun 2022.',
        'Bahwa PT CyberShield Teknologi Indonesia menyediakan layanan Managed SOC 24x7x365 berbasis AI-SIEM dan Automated Incident Response (SOAR) dengan tim analis lokal bersertifikat.',
      ],
      clauses: [
        {
          id: 'tpl-itms-bab-1',
          number: 'BAB I',
          title: 'RINGKASAN EKSEKUTIF & KEPATUHAN REGULASI SIBER PERBANKAN (OJK, BI & UU PDP)',
          legalBasis: 'POJK No. 11/POJK.03/2022 tentang Penyelenggaraan TI oleh Bank Umum & UU PDP',
          riskLevel: 'Standar',
          content: [
            '(1) Visibilitas Keamanan Menyeluruh 24/7: Layanan mencakup pemantauan log real-time pada core banking, API Open Banking, mobile banking, dan beban kerja cloud selama 24 jam sehari, 7 hari seminggu tanpa henti.',
            '(2) Kepatuhan Regulasi & Residensi Data: Seluruh pemrosesan log dan data telemetri keamanan dilakukan di pusat data Tier-IV di wilayah Indonesia sesuai kewajiban lokalisasi dan pelindungan data nasabah.',
          ],
        },
        {
          id: 'tpl-itms-bab-2',
          number: 'BAB II',
          title: 'ARSITEKTUR TEKNIS SIEM/SOAR, THREAT INTELLIGENCE & VULNERABILITY ASSESSMENT',
          legalBasis: 'Standar ISO/IEC 27001:2022 & NIST Cybersecurity Framework',
          riskLevel: 'Standar',
          content: [
            '(1) Lingkup Teknis Layanan: Meliputi (a) Next-Gen SIEM & Log Management hingga 15.000 EPS; (b) Endpoint Detection & Response (EDR/XDR) pada 1.200 endpoint & server; (c) Kuartalan Penetration Testing & Vulnerability Assessment; serta (d) Digital Forensics & Incident Response (DFIR) Retainer.',
            '(2) Otomasi Mitigasi Ancaman: Integrasi playbook SOAR memungkinkan isolasi otomatis host terinfeksi dan pemblokiran IP berbahaya dalam hitungan detik.',
          ],
        },
        {
          id: 'tpl-itms-bab-3',
          number: 'BAB III',
          title: 'MATRIKS SERVICE LEVEL AGREEMENT (SLA 99,95%, MTTD & MTTR)',
          legalBasis: 'Perjanjian Tingkat Layanan (SLA) Enterprise',
          riskLevel: 'Standar',
          content: [
            '(1) Target Kinerja Utama (Key SLA Metrics): (a) Ketersediaan Platform SOC: >= 99,95% per bulan; (b) Mean Time to Detect (MTTD) Insiden Kritis P1: <= 5 menit; (c) Mean Time to Respond / Notify (MTTR): <= 15 menit sejak deteksi terkonfirmasi.',
            '(2) Pelaporan & Audit Kepatuhan: Penyampaian laporan insiden real-time, laporan eksekutif bulanan, serta pendampingan penuh saat audit TI oleh regulator (OJK/BI/BSSN).',
          ],
        },
        {
          id: 'tpl-itms-bab-4',
          number: 'BAB IV',
          title: 'PENAWARAN KOMERSIAL, BIAYA BERLANGGANAN TAHUNAN & TERMIN PEMBAYARAN',
          legalBasis: 'Pasal 1320 KUHPerdata & Skema Kontrak Layanan Terkelola',
          riskLevel: 'Perhatian',
          content: [
            '(1) Nilai Kontrak Layanan Tahunan: Total biaya penyelenggaraan layanan selama 12 (dua belas) bulan adalah sebesar Rp 3.200.000.000,- (Tiga Miliar Dua Ratus Juta Rupiah) sudah termasuk PPN 11%, tanpa biaya tersembunyi untuk onboarding dan integrasi awal.',
            '(2) Skema Pembayaran Kuartalan: Pembayaran dilakukan per kuartal (4 termin @ Rp 800.000.000,-) di belakang setelah laporan pencapaian SLA kuartal berjalan disetujui oleh CISO Klien.',
          ],
        },
      ],
      closingText:
        'Demikian Proposal Penawaran Layanan Managed SOC 24/7 ini kami ajukan. Kami siap menyelenggarakan sesi Proof of Value (PoV) dan simulasi deteksi serangan siber pada lingkungan uji PT Bank Digital Sejahtera Tbk.',
      signingLocation: 'Jakarta',
      variables: [
        {
          key: 'Nilai Kontrak Managed Service Tahunan',
          value: 'Rp 3.200.000.000',
          category: 'Komersial',
        },
        {
          key: 'SLA Uptime Platform SOC',
          value: '99,95%',
          category: 'Matriks SLA',
        },
        {
          key: 'Waktu Respon Insiden Kritis (MTTR)',
          value: '15 Menit',
          category: 'Matriks SLA',
        },
      ],
      auditNotes: [
        {
          title: 'Kepatuhan UU PDP No. 27/2022 & POJK MRTI',
          severity: 'Aman',
          recommendation:
            'Proposal telah mengatur lokalisasi data di Indonesia, komitmen MTTD <= 5 menit, MTTR <= 15 menit, serta pendampingan audit regulator.',
        },
      ],
    },
  },
  {
    id: 'tpl-investment-funding',
    code: 'TPL-INVEST-06',
    name: 'Investment & Capital — Proposal Investasi Strategis, Proyeksi IRR & Bagi Hasil',
    categoryTag: 'Investment & Capital',
    badge: 'INVESTMENT PITCH · ROI & IRR',
    estimatedValue: 'Rp 15.000.000.000',
    benchmarkWinRate: '64% Win Rate',
    summary:
      'Template proposal investasi & pendanaan modal ekspansi bisnis mencakup Analisis Pasar, Penggunaan Dana (Use of Proceeds), Proyeksi Finansial 5 Tahun (IRR 26,4%, Payback 32 Bulan), Pembagian Dividen, dan Mitigasi Risiko.',
    commandPrompt:
      'Susun Proposal Investasi & Pendanaan Modal Ekspansi Pabrik Pengolahan Kopi Ekspor & Cold-Brew antara PT Agro Kopi Nusantara sebagai Penerima Investasi dan Konsorsium Investor Nusantara Capital dengan kebutuhan pendanaan Rp 15.000.000.000, proyeksi IRR 26,4%, Payback Period 32 bulan, dan skema pembagian dividen preferen.',
    domainCategory: 'Proposal Investasi & Pendanaan Modal Usaha (Investor Pitch)',
    structureStyle:
      'Proposal Kelayakan Investasi & Proyeksi Finansial (BEP, IRR, Bagi Hasil & Mitigasi)',
    customCriteria:
      'Rincian RAB / BoQ & Termin Pembayaran Bertahap, Pakta Integritas & Kepatuhan Anti-Suap (SMAP ISO 37001)',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
    sectionHighlights: [
      'BAB I: Ringkasan Peluang Investasi & Daya Tarik Pasar Ekspor',
      'BAB II: Rencana Penggunaan Dana (Use of Proceeds Rp 15 Miliar)',
      'BAB III: Proyeksi Keuangan 5 Tahun, IRR 26,4% & Payback Period 32 Bulan',
      'BAB IV: Struktur Instrumen Investasi, Hak Investor & Pembagian Dividen',
      'BAB V: Tata Kelola Pelaporan Keuangan, Audit KAP & Strategi Exit',
    ],
    documentTemplate: {
      id: 'prop-tpl-investment-funding',
      updatedAt: 'Template Siap Pakai · Investment & Capital Raising Proposal',
      promptUsed:
        'Template Investment Proposal: Pendanaan Ekspansi Pabrik Pengolahan Kopi Ekspor & Cold-Brew Rp 15 Miliar',
      title:
        'PROPOSAL INVESTASI STRATEGIS & PENDANAAN EKSPANSI PABRIK PENGOLAHAN KOPI EKSPOR',
      subtitle:
        'Dokumen Kelayakan Bisnis, Alokasi Penggunaan Dana (Use of Proceeds), Proyeksi IRR 26,4% & Struktur Bagi Hasil Investor',
      documentNumber: 'No. 073/PROP-INV/AKN-NC/X/2026',
      category: 'Proposal Investasi & Pendanaan Modal Usaha (Investor Pitch)',
      jurisdiction: 'UU No. 40 Tahun 2007 tentang Perseroan Terbatas & UU Penanaman Modal',
      effectiveDate: '1 Oktober 2026',
      openingText:
        'Proposal Investasi Strategis dan Kelayakan Pendanaan ini disampaikan secara resmi oleh Perusahaan Sasaran kepada Calon Investor:',
      partyOne: {
        name: 'PT Agro Kopi Nusantara',
        role: 'PERUSAHAAN PENERIMA INVESTASI (ISSUER / PENGUSUL)',
        representative: 'Hendrik Tanuwijaya, B.Sc., M.B.A. (Founder & Direktur Utama)',
        address: 'Kawasan Industri Rungkut Blok F-12, Surabaya, Jawa Timur',
        entityType: 'PT',
        description:
          'Produsen dan eksportir kopi spesialti Indonesia dengan kontrak pembelian (offtake agreement) aktif ke Jepang, Korea Selatan, dan Eropa.',
      },
      partyTwo: {
        name: 'Konsorsium Nusantara Capital Ventures',
        role: 'CALON MITRA INVESTOR STRATEGIS (INVESTOR)',
        representative: 'Ibu Clarissa Wijaya, CFA (Managing Partner)',
        address: 'Pacific Century Place Lt. 30, SCBD Lot 10, Jakarta Selatan',
        entityType: 'PT',
        description: 'Perusahaan investasi modal pertumbuhan (growth equity) sektor agribisnis dan FMCG.',
      },
      recitals: [
        'Bahwa PT Agro Kopi Nusantara telah mengantongi kontrak ekspor tahunan senilai USD 4,8 Juta namun membutuhkan peningkatan kapasitas lini produksi roasting otomatis dan ekstraksi cold-brew.',
        'Bahwa Perusahaan menawarkan peluang investasi strategis senilai Rp 15.000.000.000,- dengan imbal hasil proyeksi Internal Rate of Return (IRR) sebesar 26,4% per tahun.',
      ],
      clauses: [
        {
          id: 'tpl-inv-bab-1',
          number: 'BAB I',
          title: 'RINGKASAN PELUANG INVESTASI, TRAKSI BISNIS & KONTRAK OFFTAKE EKSPOR',
          legalBasis: 'Dokumen Kelayakan Investasi & Kontrak Komersial Ekspor',
          riskLevel: 'Standar',
          content: [
            '(1) Traksi Keuangan Historis: Pendapatan bersih Perusahaan tumbuh rata-rata 48% CAGR selama 3 tahun terakhir dengan margin EBITDA terjaga pada level 24,5%.',
            '(2) Kepastian Pasar (Secured Offtake): Sebanyak 75% dari tambahan kapasitas pabrik baru telah diikat melalui Long-Term Offtake Agreement dengan 4 jaringan distributor ritel di Tokyo, Seoul, dan Rotterdam.',
          ],
        },
        {
          id: 'tpl-inv-bab-2',
          number: 'BAB II',
          title: 'RINCIAN ALOKASI PENGGUNAAN DANA INVESTASI (USE OF PROCEEDS)',
          legalBasis: 'Rencana Anggaran Belanja Modal (Capex) & Modal Kerja (Opex)',
          riskLevel: 'Standar',
          content: [
            '(1) Total Kebutuhan Dana: Dana investasi sebesar Rp 15.000.000.000,- (Lima Belas Miliar Rupiah) dialokasikan secara terukur untuk: (a) Pembelian Mesin Industrial Roaster & Lini Bottling Aseptik (55% / Rp 8.250.000.000,-); (b) Perluasan Gudang Berpendingin & Sertifikasi FSSC 22000 (20% / Rp 3.000.000.000,-); (c) Modal Kerja Pembelian Bahan Baku Petani Binaan (25% / Rp 3.750.000.000,-).',
          ],
        },
        {
          id: 'tpl-inv-bab-3',
          number: 'BAB III',
          title: 'PROYEKSI FINANSIAL 5 TAHUN, IMBAL HASIL (IRR 26,4%) & PAYBACK PERIOD',
          legalBasis: 'Analisis Kelayakan Finansial & Proyeksi Arus Kas Terdiskonto (DCF)',
          riskLevel: 'Perhatian',
          content: [
            '(1) Indikator Kelayakan Investasi: Berdasarkan proyeksi arus kas konservatif 5 tahun, investasi ini menghasilkan Net Present Value (NPV) positif sebesar Rp 9.420.000.000,-, Internal Rate of Return (IRR) sebesar 26,4%, dan periode pengembalian modal (Payback Period) selama 32 (tiga puluh dua) bulan.',
            '(2) Skema Pembagian Dividen & Bagi Hasil: Investor berhak atas dividen kas tahunan minimal 40% dari laba bersih setelah pajak serta dividen preferen kumulatif 9% per tahun selama periode pengembalian modal.',
          ],
        },
        {
          id: 'tpl-inv-bab-4',
          number: 'BAB IV',
          title: 'TATA KELOLA PERUSAHAAN, HAK PROTEKSI INVESTOR & STRATEGI EXIT',
          legalBasis: 'UU No. 40 Tahun 2007 tentang Perseroan Terbatas',
          riskLevel: 'Standar',
          content: [
            '(1) Hak Pengawasan & Pelaporan: Investor memperoleh 1 (satu) kursi Dewan Komisaris, laporan keuangan bulanan, laporan audit tahunan oleh Kantor Akuntan Publik (KAP) Big-4/Top-10, serta hak persetujuan atas tindakan korporasi material (Reserved Matters).',
            '(2) Mekanisme Exit (Opsi Buyback & Trade Sale): Pada akhir tahun ke-4, tersedia opsi pembelian kembali saham (Put Option / Buyback) dengan valuasi minimum 1,8x modal pokok atau penjualan strategis (Trade Sale).',
          ],
        },
      ],
      closingText:
        'Demikian Proposal Investasi Strategis ini kami sampaikan. Ruang data virtual (Virtual Data Room / VDR) berisi laporan keuangan audit dan kontrak ekspor siap diakses untuk proses uji tuntas (Due Diligence).',
      signingLocation: 'Surabaya / Jakarta',
      variables: [
        {
          key: 'Nilai Kebutuhan Investasi',
          value: 'Rp 15.000.000.000',
          category: 'Pendanaan Modal',
        },
        {
          key: 'Proyeksi IRR Tahunan',
          value: '26,4%',
          category: 'Imbal Hasil (ROI)',
        },
        {
          key: 'Estimasi Payback Period',
          value: '32 Bulan',
          category: 'Kelayakan Finansial',
        },
      ],
      auditNotes: [
        {
          title: 'Kelengkapan Use of Proceeds & Hak Proteksi Investor',
          severity: 'Aman',
          recommendation:
            'Alokasi penggunaan dana Rp 15 Miliar, proyeksi IRR 26,4%, serta mekanisme kursi Komisaris dan opsi Buyback telah dirumuskan secara transparan.',
        },
      ],
    },
  },
];

export const BUSINESS_PROPOSAL_PRESETS: ProposalPresetItem[] = [
  {
    id: 'preset-tender-erp-bumn',
    domain: 'Tender Pemerintah / BUMN',
    badge: 'TENDER BUMN / LPSE',
    label: 'Proposal Tender Sistem Enterprise ERP & Cloud BUMN',
    prompt:
      'Susun Proposal Penawaran Tender Pengadaan & Implementasi Sistem Enterprise Cloud ERP dan Integrasi Data untuk PT Energi Nusantara Persero (BUMN) oleh PT Solusi Digital Mandiri senilai Rp 4.850.000.000 termasuk PPN 11%, durasi implementasi 6 bulan, masa pemeliharaan 12 bulan, TKDN 48%, lengkap dengan metodologi Agile-Scrum, RAB/BoQ, SLA 99,9%, dan Pakta Integritas.',
    criteria:
      'Sertifikasi TKDN >= 40% & Produk Dalam Negeri (PDN), Rincian RAB / BoQ & Termin Pembayaran Bertahap, Garansi Purna Jual 12 Bulan & SLA Uptime 99.9%, Pakta Integritas & Kepatuhan Anti-Suap (SMAP ISO 37001)',
    stance: 'Kompetitif & Menang Tender (Value-for-Money + Kepatuhan Penuh KAK/TOR)',
  },
  {
    id: 'preset-tender-konstruksi',
    domain: 'Konstruksi & EPC',
    badge: 'TENDER KONSTRUKSI / EPC',
    label: 'Proposal Tender Pekerjaan Konstruksi & Renovasi Gedung',
    prompt:
      'Buatkan Proposal Penawaran Tender Pekerjaan Konstruksi Renovasi Gedung Kantor Pusat & Smart Building Automation untuk PT Bank Pembangunan Daerah oleh kontraktor pelaksana PT Karya Konstruksi Utama dengan nilai penawaran Rp 12.400.000.000, waktu pelaksanaan 180 hari kalender, masa pemeliharaan 180 hari, Jaminan Pelaksanaan 5%, dan standar K3 Konstruksi SMK3.',
    criteria:
      'Jaminan Penawaran (Bid Bond 2%) & Jaminan Pelaksanaan (5%), Jadwal Pelaksanaan Proyek (Timeline & Milestone Mingguan), Daftar Tenaga Ahli Bersertifikat & Pengalaman Proyek Sejenis',
    stance: 'Kepatuhan Ketat Standar LPSE / BUMN / Perpres Pengadaan',
  },
  {
    id: 'preset-b2b-partnership',
    domain: 'Kerjasama B2B',
    badge: 'PROPOSAL KERJASAMA B2B',
    label: 'Proposal Kemitraan Strategis & Distribusi Eksklusif B2B',
    prompt:
      'Susun Proposal Kerjasama Bisnis & Kemitraan Distribusi Eksklusif Produk Kesehatan & Farmasi Nasional antara PT BioFarma Medika Indonesia dan jaringan klinik PT Sehat Sentosa dengan target omzet Rp 8.500.000.000 per tahun, skema rabat volume berjenjang, dukungan pemasaran bersama, dan perlindungan wilayah distribusi eksklusif.',
    criteria:
      'Rincian RAB / BoQ & Termin Pembayaran Bertahap, Jadwal Pelaksanaan Proyek (Timeline & Milestone Mingguan)',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
  },
  {
    id: 'preset-investor-pitch',
    domain: 'Investasi & Modal',
    badge: 'PROPOSAL INVESTASI',
    label: 'Proposal Investasi & Pendanaan Ekspansi Pabrik / Bisnis',
    prompt:
      'Susun Proposal Investasi & Pendanaan Seri A untuk Ekspansi Jaringan Cold-Chain Logistics & Gudang Otomatis PT Logistik Dingin Nusantara senilai Rp 15.000.000.000 kepada konsorsium investor strategis, proyeksi IRR 24% per tahun, payback period 3,2 tahun, skema dividen preferen, dan tata kelola pelaporan keuangan kuartalan.',
    criteria:
      'Rincian RAB / BoQ & Termin Pembayaran Bertahap, Pakta Integritas & Kepatuhan Anti-Suap (SMAP ISO 37001)',
    stance: 'Kemitraan Strategis Win-Win (Keseimbangan Manfaat & Bagi Hasil)',
  },
];

export const INITIAL_BUSINESS_PROPOSALS: LegalDocument[] = [
  {
    id: 'prop-tender-erp-bumn-2026',
    updatedAt: 'Siap Diajukan ke Panitia Tender',
    promptUsed:
      'Proposal Penawaran Tender Pengadaan & Implementasi Sistem Enterprise Cloud ERP & Integrasi Data BUMN',
    title:
      'PROPOSAL PENAWARAN TENDER PENGADAAN & IMPLEMENTASI SISTEM ENTERPRISE CLOUD ERP',
    subtitle:
      'Dokumen Penawaran Administrasi, Teknis & Komersial (Sesuai KAK/TOR & Perpres Pengadaan Barang/Jasa)',
    documentNumber: 'No. 014/PROP-TENDER/SDM-ENP/X/2026',
    category: 'Proposal Tender Pengadaan Pemerintah / BUMN / LPSE',
    jurisdiction: 'Hukum Republik Indonesia & Standar Pengadaan BUMN/LPSE',
    effectiveDate: '2 Oktober 2026',
    openingText:
      'Proposal Penawaran Teknis dan Komersial ini diajukan secara resmi dalam rangka memenuhi Undangan Pengadaan / Kerangka Acuan Kerja (KAK / Terms of Reference) oleh dan antara:',
    partyOne: {
      name: 'PT Solusi Digital Mandiri',
      role: 'PESERTA TENDER / PENYEDIA SOLUSI (PENGAJU PROPOSAL)',
      representative: 'Ir. Hendra Wijaya, M.T. (Direktur Utama)',
      address: 'Gedung Cyber Tower Lt. 18, Jl. HR Rasuna Said Blok X-5, Jakarta Selatan',
      description:
        'Perusahaan penyedia sistem teknologi informasi dan integrator cloud bersertifikasi ISO 9001:2015, ISO 27001:2022, serta pemegang sertifikat TKDN Kementerian Perindustrian RI.',
      entityType: 'PT',
    },
    partyTwo: {
      name: 'Panitia Pengadaan Barang/Jasa PT Energi Nusantara (Persero)',
      role: 'PEMBERI KERJA / PANITIA TENDER (PENERIMA PROPOSAL)',
      representative: 'Divisi Supply Chain Management & Pengadaan Strategis',
      address: 'Kawasan Mega Kuningan Lot 8.9, Jakarta Selatan',
      description:
        'Bertindak selaku Panitia Pengadaan dan Pemilik Pekerjaan (Project Owner) untuk Proyek Transformasi Enterprise ERP Tahun Anggaran 2026.',
      entityType: 'Instansi',
    },
    recitals: [
      'A. Bahwa Panitia Pengadaan PT Energi Nusantara (Persero) telah menerbitkan Dokumen Pemilihan / Kerangka Acuan Kerja (KAK) untuk Pengadaan dan Implementasi Sistem Enterprise Cloud ERP Terintegrasi;',
      'B. Bahwa PT Solusi Digital Mandiri memiliki kualifikasi usaha, pengalaman proyek sejenis pada sektor BUMN/Korporasi, tenaga ahli bersertifikat, serta komitmen Tingkat Komponen Dalam Negeri (TKDN) sebesar 48,50%;',
      'C. Bahwa Proposal Penawaran ini disusun secara komprehensif mencakup Ringkasan Eksekutif, Solusi Teknis & Arsitektur, Metodologi & Jadwal Pelaksanaan, Kualifikasi Tenaga Ahli, Rincian Anggaran Biaya (RAB/BoQ), serta Pakta Integritas.',
    ],
    clauses: [
      {
        id: 'prop-cl-1',
        number: 'BAB I',
        title: 'RINGKASAN EKSEKUTIF & PEMAHAMAN KEBUTUHAN (TOR / KAK)',
        legalBasis: 'Perpres No. 12 Tahun 2021 (Pengadaan Barang/Jasa) & KAK Tender',
        riskLevel: 'Standar',
        content: [
          '(1) Tujuan Proyek & Nilai Tambah Utama: PT Solusi Digital Mandiri mengajukan solusi Enterprise Cloud ERP terpadu yang dirancang khusus untuk mengintegrasikan modul Keuangan (FICO), Manajemen Rantai Pasok (SCM), Pengadaan (e-Procurement), dan Sumber Daya Manusia (HCMS) pada PT Energi Nusantara (Persero) dengan target peningkatan efisiensi operasional sebesar 35% dalam 6 bulan pertama.',
          '(2) Kepatuhan 100% Terhadap Kerangka Acuan Kerja (KAK): Seluruh spesifikasi fungsional dan non-fungsional yang dipersyaratkan dalam KAK/TOR telah dipenuhi secara menyeluruh, termasuk arsitektur High Availability (99,95%), kepatuhan Pelindungan Data Pribadi (UU No. 27 Tahun 2022), serta penempatan Pusat Data (Data Center) Tier-III di wilayah hukum Republik Indonesia.',
          '(3) Komitmen Tingkat Komponen Dalam Negeri (TKDN): Solusi yang ditawarkan memiliki bobot TKDN gabungan Barang dan Jasa sebesar 48,50% (empat puluh delapan koma lima puluh persen) yang dibuktikan dengan Sertifikat TKDN resmi Kementerian Perindustrian RI.',
        ],
      },
      {
        id: 'prop-cl-2',
        number: 'BAB II',
        title: 'SOLUSI TEKNIS, ARSITEKTUR SISTEM & METODOLOGI PELAKSANAAN',
        legalBasis: 'Standar ISO/IEC 27001:2022 & PP No. 71 Tahun 2019 (PSTE)',
        riskLevel: 'Standar',
        content: [
          '(1) Arsitektur Teknis & Keamanan Siber: Sistem dibangun di atas arsitektur microservices berbasis container (Kubernetes) dengan enkripsi end-to-end AES-256 dan TLS 1.3, dilengkapi Single Sign-On (SSO), Role-Based Access Control (RBAC), serta pencatatan jejak audit (immutable audit trail) secara real-time.',
          '(2) Metodologi Implementasi Agile-Enterprise: Pelaksanaan pekerjaan dibagi ke dalam 5 (lima) tahapan terukur: (a) Tahap 1: Project Kick-Off & Blueprint Analysis (Minggu 1–3); (b) Tahap 2: System Configuration & Custom Development (Minggu 4–12); (c) Tahap 3: Data Migration & System Integration Testing / SIT (Minggu 13–18); (d) Tahap 4: User Acceptance Test (UAT) & Pelatihan Pengguna (Minggu 19–22); serta (e) Tahap 5: Go-Live & Hypercare Support (Minggu 23–24).',
          '(3) Serah Terima & Dokumentasi Lengkap: Setiap tahapan wajib disahkan melalui Berita Acara Kemajuan Pekerjaan dan dilengkapi dokumen cetak biru teknis (Technical Blueprint), Source Code/Konfigurasi, serta Buku Panduan Operasional (User & Admin Manual).',
        ],
      },
      {
        id: 'prop-cl-3',
        number: 'BAB III',
        title: 'JADWAL PELAKSANAAN PROYEK, MILESTONE & KUALIFIKASI TENAGA AHLI',
        legalBasis: 'Persyaratan Kualifikasi Teknis Panitia Pengadaan',
        riskLevel: 'Standar',
        content: [
          '(1) Jangka Waktu Penyelesaian Pekerjaan: Total waktu penyelesaian pekerjaan implementasi hingga Go-Live adalah 180 (seratus delapan puluh) Hari Kalender (6 Bulan) sejak tanggal Surat Perintah Mulai Kerja (SPMK) diterbitkan, diikuti Masa Pemeliharaan & Garansi Purna Jual selama 365 (tiga ratus enam puluh lima) Hari Kalender (12 Bulan).',
          '(2) Komposisi Tenaga Ahli Inti Bersertifikat: Tim pelaksana dipimpin oleh 1 (satu) orang Project Director (S2, PMP Certified, pengalaman 12 tahun), 2 (dua) orang Lead ERP Solution Architect, 4 (empat) orang Senior Backend & Integration Engineer, 2 (dua) orang Cyber Security & PDP Compliance Specialist (CISSP/CDPSE), serta 3 (tiga) orang Quality Assurance & Trainer.',
          '(3) Dedikasi & Penggantian Personel: Seluruh Tenaga Ahli Inti bekerja secara penuh waktu (full-time dedicated) selama masa proyek dan tidak dapat diganti tanpa persetujuan tertulis terlebih dahulu dari Pemberi Kerja.',
        ],
      },
      {
        id: 'prop-cl-4',
        number: 'BAB IV',
        title: 'RINCIAN ANGGARAN BIAYA (RAB / BOQ) & SKEMA TERMIN PEMBAYARAN',
        legalBasis: 'Pasal 1338 KUHPerdata & Ketentuan Harga Penawaran Tender',
        riskLevel: 'Perhatian',
        content: [
          '(1) Total Nilai Penawaran Komersial: Total Harga Penawaran untuk seluruh ruang lingkup pekerjaan ini adalah sebesar Rp 4.850.000.000,- (Empat Miliar Delapan Ratus Lima Puluh Juta Rupiah) sudah termasuk Pajak Pertambahan Nilai (PPN 11%) dan seluruh pajak terkait sesuai peraturan perpajakan yang berlaku.',
          '(2) Rincian Komponen Biaya (Bill of Quantities / BoQ): (a) Lisensi & Infrastruktur Cloud Enterprise: Rp 1.450.000.000,-; (b) Jasa Implementasi, Kustomisasi & Integrasi API: Rp 2.150.000.000,-; (c) Migrasi Data, UAT & Pelatihan SDM (50 Peserta): Rp 650.000.000,-; (d) Dukungan Managed Service & Garansi Pemeliharaan 12 Bulan: Rp 600.000.000,-.',
          '(3) Usulan Skema Termin Pembayaran Berbasis Milestone: (a) Termin I (20%) setelah penandatanganan kontrak dan pengesahan Dokumen Blueprint; (b) Termin II (30%) setelah penyelesaian Konfigurasi Modul & SIT; (c) Termin III (40%) setelah lulus User Acceptance Test (UAT) dan Go-Live yang dibuktikan dengan BAST-1; serta (d) Termin IV / Retensi (10%) setelah masa pemeliharaan selesai atau dengan penyerahan Bank Garansi Pemeliharaan.',
        ],
      },
      {
        id: 'prop-cl-5',
        number: 'BAB V',
        title: 'SERVICE LEVEL AGREEMENT (SLA), GARANSI PURNA JUAL & JAMINAN TENDER',
        legalBasis: 'Pasal 1243 KUHPerdata & Standar Jaminan Bank Garansi Pengadaan',
        riskLevel: 'Standar',
        content: [
          '(1) Komitmen Tingkat Layanan (SLA): Peserta Tender menjamin ketersediaan sistem (System Uptime Availability) minimal 99,9% setiap bulan dengan waktu tanggap insiden kritis (Severity-1 Response Time) maksimal 15 (lima belas) menit dan waktu pemulihan (Resolution Time) maksimal 2 (dua) jam melalui Helpdesk 24/7.',
          '(2) Jaminan Penawaran & Jaminan Pelaksanaan: Proposal ini dilengkapi dengan Jaminan Penawaran (Bid Bond) sebesar 2% dari nilai pagu dan komitmen penyerahan Jaminan Pelaksanaan (Performance Bond) dari Bank Umum Nasional sebesar 5% (lima persen) dari nilai kontrak sebelum penandatanganan perjanjian.',
          '(3)Masa Berlaku Penawaran: Surat dan Proposal Penawaran ini berlaku mengikat selama 90 (sembilan puluh) Hari Kalender terhitung sejak tanggal batas akhir pemasukan dokumen penawaran.',
        ],
      },
      {
        id: 'prop-cl-6',
        number: 'BAB VI',
        title: 'KEPATUHAN LEGALITAS KORPORASI, ANTI-SUAP & PAKTA INTEGRITAS',
        legalBasis: 'UU No. 40 Tahun 2007 (UU PT), ISO 37001 & Pakta Integritas Tender',
        riskLevel: 'Standar',
        content: [
          '(1) Kelengkapan Dokumen Administrasi & Legalitas: Peserta Tender melampirkan salinan sah Akta Pendirian & Perubahan Terakhir beserta SK Kemenkumham RI, Nomor Induk Berusaha (NIB) RBA, NPWP & Bukti Lapor SPT Tahunan Pajak 2 Tahun Terakhir, Surat Keterangan Tidak Pailit dari Pengadilan Niaga, serta Laporan Keuangan Teraudit Kantor Akuntan Publik (KAP) dengan opini Wajar Tanpa Pengecualian (WTP).',
          '(2) Pakta Integritas & Anti-Korupsi: Peserta Tender menyatakan dengan sesungguhnya bahwa tidak akan melakukan praktik Korupsi, Kolusi, dan Nepotisme (KKN), suap, gratifikasi, maupun persaingan usaha tidak sehat (UU No. 5 Tahun 1999) dalam seluruh tahapan proses tender ini.',
          '(3) Pernyataan Kebenaran Dokumen: Apabila di kemudian hari ditemukan bahwa dokumen atau data yang kami sampaikan dalam Proposal Penawaran ini tidak benar/palsu, maka kami bersedia dikenakan sanksi administratif berupa gugur penawaran, pencairan Jaminan Penawaran, hingga pencantuman dalam Daftar Hitam (Blacklist) sesuai ketentuan yang berlaku.',
        ],
      },
    ],
    closingText:
      'Demikian Proposal Penawaran Teknis dan Komersial ini kami sampaikan dengan penuh tanggung jawab dan itikad baik. Kami siap memberikan presentasi teknis (Beauty Contest / Proof of Concept) serta klarifikasi lebih lanjut sesuai jadwal yang ditetapkan oleh Panitia Pengadaan.',
    signingLocation: 'Jakarta',
    variables: [
      {
        key: 'Nama Proyek Tender',
        value: 'Pengadaan & Implementasi Sistem Enterprise Cloud ERP',
        category: 'Identitas Tender',
      },
      {
        key: 'Total Nilai Penawaran (RAB)',
        value: 'Rp 4.850.000.000',
        category: 'Komersial & RAB',
      },
      {
        key: 'Persentase TKDN',
        value: '48,50%',
        category: 'Kepatuhan Teknis',
      },
      {
        key: 'Durasi Implementasi',
        value: '180 Hari Kalender (6 Bulan)',
        category: 'Jadwal Proyek',
      },
      {
        key: 'Masa Berlaku Penawaran',
        value: '90 Hari Kalender',
        category: 'Administrasi Tender',
      },
    ],
    auditNotes: [
      {
        title: 'Kesesuaian Format Tender & KAK/TOR',
        severity: 'Aman',
        recommendation:
          'Proposal telah memuat 6 Bab utama standar pengadaan BUMN/LPSE: Ringkasan Eksekutif, Solusi Teknis, Jadwal & Tenaga Ahli, RAB/BoQ, SLA & Jaminan, serta Pakta Integritas.',
      },
      {
        title: 'Verifikasi Nilai RAB & PPN 11%',
        severity: 'Aman',
        recommendation:
          'Total komponen BoQ pada BAB IV (Rp 1,45M + Rp 2,15M + Rp 650Jt + Rp 600Jt) telah konsisten berjumlah Rp 4.850.000.000,- termasuk PPN 11%.',
      },
    ],
  },
  {
    id: 'prop-b2b-distribusi-2026',
    updatedAt: 'Siap Presentasi Direksi',
    promptUsed:
      'Proposal Kerjasama Bisnis & Kemitraan Strategis Distribusi Eksklusif B2B Nasional',
    title:
      'PROPOSAL KERJASAMA BISNIS & KEMITRAAN STRATEGIS DISTRIBUSI NASIONAL',
    subtitle:
      'Penawaran Kemitraan Komersial B2B, Skema Bagi Hasil / Margin & Ekspansi Pasar Bersama',
    documentNumber: 'No. 029/PROP-B2B/BFM-SS/X/2026',
    category: 'Proposal Kerjasama Bisnis & Kemitraan Strategis (B2B / JV)',
    jurisdiction: 'Hukum Republik Indonesia',
    effectiveDate: '2 Oktober 2026',
    openingText:
      'Proposal Kerjasama Bisnis dan Kemitraan Strategis ini disusun dan diajukan oleh:',
    partyOne: {
      name: 'PT BioFarma Medika Indonesia',
      role: 'PIHAK PENGUSUL PROPOSAL (PRINSIPAL / MITRA UTAMA)',
      representative: 'dr. Kartika Sari, MARS (Direktur Komersial & Kemitraan)',
      address: 'Jl. Pasteur No. 28, Kota Bandung, Jawa Barat',
      description:
        'Produsen dan pemegang izin edar resmi alat kesehatan diagnostik dan produk nutrisi medis bersertifikat Kemenkes RI & CPAKB.',
      entityType: 'PT',
    },
    partyTwo: {
      name: 'Direksi PT Sehat Sentosa Jaringan Klinik Nusantara',
      role: 'MITRA TUJUAN (PENERIMA PROPOSAL KERJASAMA)',
      representative: 'Budi Santoso, S.E., M.B.A. (Direktur Utama)',
      address: 'Gedung Menara Sudirman Lt. 12, Jl. Jend. Sudirman Kav. 60, Jakarta',
      description:
        'Pengelola 145 jaringan klinik pratama dan laboratorium medis terpadu di seluruh Indonesia.',
      entityType: 'PT',
    },
    recitals: [
      'A. Bahwa PT BioFarma Medika Indonesia bermaksud menawarkan program Kemitraan Strategis Penyediaan & Distribusi Reagen Diagnostik Cepat serta Peralatan Medis ke seluruh jaringan klinik PT Sehat Sentosa;',
      'B. Bahwa kolaborasi ini dirancang untuk memberikan penghematan biaya pengadaan (cost efficiency) hingga 22% bagi PT Sehat Sentosa sekaligus menjamin ketersediaan stok nasional dengan skema konsinyasi & kredit berjangka (TOP 45 Hari).',
    ],
    clauses: [
      {
        id: 'prop-b2b-1',
        number: 'BAB I',
        title: 'LATAR BELAKANG, PELUANG PASAR & VALUE PROPOSITION KEMITRAAN',
        legalBasis: 'Pasal 1338 KUHPerdata (Asas Kebebasan Berkontrak & Kemitraan B2B)',
        riskLevel: 'Standar',
        content: [
          '(1) Sinergi Bisnis Utama: Kemitraan ini menggabungkan kapasitas produksi dan rantai pasok nasional PT BioFarma Medika Indonesia dengan 145 titik layanan kesehatan PT Sehat Sentosa untuk menciptakan standar layanan diagnostik yang cepat, akurat, dan terjangkau.',
          '(2) Keunggulan Nilai Ekonomi (Value Proposition): Mitra Tujuan memperoleh diskon korporat khusus sebesar 22% di bawah harga pasar, fasilitas alat analyzer medis secara pinjam-pakai (Kerjasama Operasional / KSO Tanpa Biaya Investasi Awal/Zero Capex), serta dukungan pelatihan tenaga analis laboratorium.',
        ],
      },
      {
        id: 'prop-b2b-2',
        number: 'BAB II',
        title: 'RUANG LINGKUP KERJASAMA & MODEL OPERASIONAL (KSO / DISTRIBUSI)',
        legalBasis: 'UU No. 17 Tahun 2023 tentang Kesehatan & Standar Distribusi Alkes',
        riskLevel: 'Standar',
        content: [
          '(1) Penempatan Unit Peralatan & Pasokan Rutin: Pihak Pengusul menempatkan 150 unit Digital Hematology & Chemistry Analyzer di seluruh cabang klinik Mitra Tujuan beserta jaminan pasokan reagen berkesinambungan.',
          '(2) Jaminan Ketersediaan Stok & Kalibrasi Berkala: Pihak Pengusul bertanggung jawab penuh atas pemeliharaan preventif, kalibrasi resmi setiap 6 (enam) bulan, serta penggantian unit cadangan (backup unit) dalam waktu maksimal 1x24 jam apabila terjadi kendala teknis.',
        ],
      },
      {
        id: 'prop-b2b-3',
        number: 'BAB III',
        title: 'PROYEKSI KOMERSIAL, SKEMA HARGA & TERMIN PEMBAYARAN',
        legalBasis: 'Pasal 1457 KUHPerdata & Kesepakatan Komersial Para Pihak',
        riskLevel: 'Standar',
        content: [
          '(1) Proyeksi Nilai Transaksi Tahunan: Berdasarkan estimasi volume pemeriksaan pada 145 cabang klinik, proyeksi nilai kerja sama mencapai Rp 8.500.000.000,- (Delapan Miliar Lima Ratus Juta Rupiah) per tahun dengan potensi pertumbuhan 25% YoY.',
          '(2) Fasilitas Pembayaran Berjangka (Term of Payment) & Rabat Volume: Mitra Tujuan diberikan fasilitas Term of Payment (TOP) selama 45 (empat puluh lima) Hari Kalender sejak faktur pajak diterima, ditambah insentif rabat tahunan (Volume Rebate) sebesar 3% apabila target volume tahunan terlampaui.',
        ],
      },
      {
        id: 'prop-b2b-4',
        number: 'BAB IV',
        title: 'TAHAPAN IMPLEMENTASI (ROADMAP) & TINDAK LANJUT KONTRAKTUAL',
        legalBasis: 'Pasal 1320 & Pasal 1338 KUHPerdata',
        riskLevel: 'Standar',
        content: [
          '(1) Tahapan Pelaksanaan: (a) Minggu 1–2: Persetujuan Proposal & Penandatanganan MoU / PKS Induk; (b) Minggu 3–4: Pilot Project pada 15 Klinik Utama di Jabodetabek; (c) Bulan ke-2 s.d. ke-3: Roll-out nasional ke 130 klinik cabang lainnya.',
          '(2) Konversi ke Perjanjian Kerjasama (PKS): Seluruh butir kesepakatan komersial dalam Proposal ini siap dituangkan langsung menjadi draf Perjanjian Kerjasama (PKS) yang mengikat secara hukum melalui Editor Naskah Klausa Studio.',
        ],
      },
    ],
    closingText:
      'Demikian Proposal Kerjasama Bisnis dan Kemitraan Strategis ini kami ajukan. Besar harapan kami untuk dapat menjadwalkan sesi diskusi eksekutif bersama jajaran Direksi PT Sehat Sentosa.',
    signingLocation: 'Bandung / Jakarta',
    variables: [
      {
        key: 'Target Nilai Kerjasama Tahunan',
        value: 'Rp 8.500.000.000',
        category: 'Komersial',
      },
      {
        key: 'Diskon Kemitraan Korporat',
        value: '22%',
        category: 'Keunggulan Komersial',
      },
      {
        key: 'Term of Payment (TOP)',
        value: '45 Hari Kalender',
        category: 'Pembayaran',
      },
    ],
    auditNotes: [
      {
        title: 'Kesiapan Konversi Proposal ke PKS',
        severity: 'Aman',
        recommendation:
          'Struktur hak, kewajiban KSO, nilai proyeksi, dan TOP 45 hari telah lengkap dan siap dikonversi langsung menjadi Perjanjian Kerjasama (PKS) saat disetujui klien.',
      },
    ],
  },
];

export function buildDynamicBusinessProposalFromPrompt(params: {
  prompt: string;
  domainCategory: string;
  structureStyle: string;
  customCriteria: string;
  stance: string;
  language: string;
}): LegalDocument {
  const rawPrompt = params.prompt.trim();
  const pLower = rawPrompt.toLowerCase();

  // Extract monetary value if mentioned in prompt
  const rpMatch = rawPrompt.match(/Rp\.?\s*[\d.,]+(?:\s*(?:miliar|juta|triliun|ribu))?/i);
  const detectedValue = rpMatch ? rpMatch[0].trim() : 'Rp 2.750.000.000';

  // Extract duration if mentioned
  const durMatch = rawPrompt.match(/(\d+\s*(?:hari\s*kalender|hari\s*kerja|bulan|tahun|minggu))/i);
  const detectedDuration = durMatch ? durMatch[1].trim() : '120 Hari Kalender (4 Bulan)';

  // Extract TKDN if mentioned
  const tkdnMatch = rawPrompt.match(/tkdn\s*(?:>=?\s*)?(\d+(?:[.,]\d+)?\s*%)/i);
  const detectedTkdn = tkdnMatch ? tkdnMatch[1].trim() : '45,00%';

  const isConstruction = /konstruksi|gedung|renovasi|epc|sipil|bangunan|jalan|infrastruktur/i.test(
    pLower
  );
  const isGrant = /hibah|grant|csr|sosial|yayasan|pemberdayaan|masyarakat|umkm/i.test(pLower);
  const isUnsolicited = /tidak diminta|unsolicited|proaktif|inisiatif mandiri/i.test(pLower);
  const isInvestment = /investasi|investor|modal|pendanaan|funding|saham|roi|irr|bagi hasil/i.test(
    pLower
  );
  const isPartnership =
    /kerjasama|kemitraan|kolaborasi|co-branding|distribusi|joint venture|b2b|kso|agensi|reseller/i.test(
      pLower
    ) && !/tender|lpse|pengadaan/i.test(pLower);

  const nowStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const computedTitle = isGrant
    ? 'PROPOSAL HIBAH (GRANT PROPOSAL) & PROGRAM KEMITRAAN DAMPAK SOSIAL'
    : isUnsolicited
    ? 'PROPOSAL TIDAK DIMINTA (UNSOLICITED PROPOSAL) INISIATIF KERJA SAMA PROAKTIF'
    : isConstruction
    ? 'PROPOSAL PENAWARAN TENDER PEKERJAAN KONSTRUKSI & REKAYASA TEKNIS'
    : isInvestment
    ? 'PROPOSAL INVESTOR (PENDANAAN) & KELAYAKAN FINANSIAL USAHA'
    : isPartnership
    ? 'PROPOSAL KOLABORASI / KEMITRAAN BISNIS STRATEGIS'
    : 'PROPOSAL PROYEK / PENJUALAN (B2B) & PENAWARAN TENDER';

  const computedCategory =
    params.domainCategory && !params.domainCategory.startsWith('Otomatis')
      ? params.domainCategory
      : isGrant
      ? 'Proposal Hibah (Grant Proposal) & Program CSR Dampak Sosial'
      : isUnsolicited
      ? 'Proposal Tidak Diminta (Unsolicited Proposal) & Inisiatif Proaktif'
      : isConstruction
      ? 'Proposal Proyek Konstruksi, EPC & Pengadaan Infrastruktur'
      : isInvestment
      ? 'Proposal Investor (Pendanaan)'
      : isPartnership
      ? 'Proposal Kolaborasi / Kemitraan'
      : 'Proposal Proyek / Penjualan (B2B)';

  const docNum = `No. ${String(Math.floor(10 + Math.random() * 89))}/PROP-BIZ/X/2026`;

  const criteriaList = params.customCriteria
    ? params.customCriteria
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const use9SectionStructure =
    params.structureStyle.includes('9 Bagian') ||
    pLower.includes('9 bab') ||
    pLower.includes('struktur umum');

  const clauses: LegalClause[] = use9SectionStructure
    ? STANDARD_9_PROPOSAL_SECTIONS.map((sec, idx) => ({
        id: `prop-9sec-${idx + 1}-${Date.now()}`,
        number: sec.roman,
        title: `${sec.number}. ${sec.title.toUpperCase()}`,
        legalBasis: sec.legalBasis,
        riskLevel: sec.number === 8 ? 'Perhatian' : 'Standar',
        content: [
          ...sec.defaultClauses,
          idx === 1
            ? `(3) Konteks Perintah Penyusunan Proposal: "${rawPrompt}" dengan estimasi nilai dana/penawaran sebesar ${detectedValue} dan durasi pelaksanaan ${detectedDuration}.`
            : idx === 7
            ? `(3) Parameter Finansial Utama: Total kebutuhan dana / nilai penawaran tercatat sebesar ${detectedValue} dengan target efisiensi/imbal hasil terukur dalam periode ${detectedDuration}.`
            : `(3) Penyesuaian Khusus (${computedCategory}): Disusun sesuai standar ${params.stance}.`,
        ],
      }))
    : [
        {
          id: `prop-gen-1-${Date.now()}`,
          number: 'BAB I',
      title: 'RINGKASAN EKSEKUTIF, LATAR BELAKANG & PEMAHAMAN KEBUTUHAN (TOR/KAK)',
      legalBasis: 'Perpres Pengadaan Barang/Jasa & Kerangka Acuan Kerja (KAK)',
      riskLevel: 'Standar',
      content: [
        `(1) Maksud & Tujuan Proposal: Proposal ini disusun berdasarkan perintah penyusunan dokumen: "${rawPrompt}". Pihak Pengusul menawarkan solusi menyeluruh yang menggabungkan keunggulan teknis, efisiensi biaya, dan kepatuhan regulasi yang terukur.`,
        `(2) Sasaran & Value Proposition Utama: Memberikan jaminan pencapaian target kinerja proyek tepat waktu dalam durasi ${detectedDuration} dengan dukungan sumber daya berkompeten, standar mutu berstandar ISO, serta komitmen Tingkat Komponen Dalam Negeri (TKDN) sebesar ${detectedTkdn}.`,
        ...(criteriaList.length > 0
          ? [
              `(3) Pemenuhan Kriteria Khusus Penawaran: Proposal ini secara tegas mengakomodasi kriteria khusus yang dipersyaratkan yaitu: ${criteriaList.join(
                '; '
              )}.`,
            ]
          : []),
      ],
    },
    {
      id: `prop-gen-2-${Date.now()}`,
      number: 'BAB II',
      title: 'SOLUSI TEKNIS, METODOLOGI PELAKSANAAN & RUANG LINGKUP PEKERJAAN',
      legalBasis: 'Standar Teknis Industri, SNI & Kepatuhan Mutu ISO 9001:2015',
      riskLevel: 'Standar',
      content: [
        `(1) Ruang Lingkup Pekerjaan & Spesifikasi Teknis: Pihak Pengusul akan melaksanakan seluruh tahapan persiapan, penyediaan infrastruktur/material, pelaksanaan teknis, pengujian kualitas (Quality Control & Quality Assurance), hingga serah terima akhir sesuai spesifikasi dalam perintah: "${rawPrompt}".`,
        `(2) Metodologi & Tahapan Kerja Terstruktur: Pelaksanaan dilakukan melalui 4 (empat) fase terintegrasi: (a) Fase Inisiasi & Perencanaan Teknis; (b) Fase Eksekusi & Implementasi Utama; (c) Fase Uji Fungsi, Komisioning & Verifikasi Kepatuhan; serta (d) Fase Serah Terima (BAST) & Dukungan Purna Jual.`,
        `(3) Standar Pelaporan Berkala: Pihak Pengusul wajib menyampaikan Laporan Kemajuan Mingguan dan Bulanan secara tertulis kepada Pihak Penerima Proposal sebagai dasar evaluasi capaian milestone.`,
      ],
    },
    {
      id: `prop-gen-3-${Date.now()}`,
      number: 'BAB III',
      title: 'JADWAL PELAKSANAAN (TIMELINE), MILESTONE & KUALIFIKASI TENAGA AHLI',
      legalBasis: 'Persyaratan Kualifikasi Teknis & Manajemen Proyek',
      riskLevel: 'Standar',
      content: [
        `(1) Durasi & Timeline Pelaksanaan: Seluruh ruang lingkup pekerjaan dalam Proposal ini dijadwalkan selesai secara tuntas dalam waktu ${detectedDuration} sejak diterbitkannya Surat Perintah Mulai Kerja (SPMK) atau penandatanganan Perjanjian Kerjasama.`,
        `(2) Kualifikasi Tim & Tenaga Ahli Bersertifikat: Pelaksanaan pekerjaan didukung oleh tim manajemen proyek dan tenaga ahli bersertifikasi kompetensi resmi yang memiliki pengalaman minimal 5 (lima) tahun pada proyek sejenis.`,
      ],
    },
    {
      id: `prop-gen-4-${Date.now()}`,
      number: 'BAB IV',
      title: 'RINCIAN ANGGARAN BIAYA (RAB / BOQ) & SKEMA PEMBAYARAN KOMERSIAL',
      legalBasis: 'Pasal 1338 KUHPerdata & Ketentuan Penawaran Harga',
      riskLevel: 'Perhatian',
      content: [
        `(1) Nilai Total Penawaran Komersial: Total nilai penawaran biaya (RAB / Bill of Quantities) untuk pelaksanaan pekerjaan ini adalah sebesar ${detectedValue} termasuk pajak-pajak yang berlaku sesuai ketentuan peraturan perundang-undangan perpajakan Republik Indonesia.`,
        `(2) Skema Termin Pembayaran: Pembayaran diusulkan secara bertahap berdasarkan capaian progres pekerjaan (Milestone-Based Payment): Termin I (25%) saat Kick-Off & Perencanaan disetujui; Termin II (45%) saat progres fisik/teknis mencapai 60%; dan Termin Pelunasan (30%) setelah Berita Acara Serah Terima (BAST) ditandatangani kedua belah pihak.`,
        `(3) Masa Berlaku Penawaran Harga: Penawaran harga dalam Proposal ini berlaku mengikat selama 60 (enam puluh) Hari Kalender sejak tanggal diterbitkannya dokumen proposal ini.`,
      ],
    },
    {
      id: `prop-gen-5-${Date.now()}`,
      number: 'BAB V',
      title: 'GARANSI PURNA JUAL, SERVICE LEVEL AGREEMENT (SLA) & MITIGASI RISIKO',
      legalBasis: 'Pasal 1243 KUHPerdata & Jaminan Mutu Layanan',
      riskLevel: 'Standar',
      content: [
        `(1) Jaminan Kualitas & Garansi Pemeliharaan: Pihak Pengusul memberikan garansi purna jual dan pemeliharaan penuh selama 12 (dua belas) bulan sejak BAST ditandatangani, termasuk perbaikan cacat mutu atau gangguan operasional tanpa biaya tambahan.`,
        `(2) Strategi Posisi Penawaran (${params.stance}): Seluruh ketentuan teknis, batas tanggung jawab, dan mekanisme eskalasi kendala lapangan dirancang untuk menjamin keberhasilan proyek secara aman, transparan, dan akuntabel.`,
      ],
    },
    {
      id: `prop-gen-6-${Date.now()}`,
      number: 'BAB VI',
      title: 'KEPATUHAN ADMINISTRASI, LEGALITAS BADAN USAHA & PAKTA INTEGRITAS',
      legalBasis: 'UU No. 40 Tahun 2007 (UU PT) & Pakta Integritas Anti-Suap',
      riskLevel: 'Standar',
      content: [
        `(1) Kelengkapan Legalitas & Kualifikasi Usaha: Pihak Pengusul menjamin bahwa seluruh izin usaha (NIB Berbasis Risiko, Akta Perseroan, NPWP, PKP, dan SPT Tahunan) berada dalam status aktif, sah, dan bebas dari sengketa hukum maupun daftar hitam (blacklist).`,
        `(2) Pakta Integritas & Prinsip Good Corporate Governance (GCG): Pihak Pengusul berkomitmen penuh mematuhi prinsip tata kelola perusahaan yang baik, menjaga kerahasiaan data (UU PDP No. 27 Tahun 2022), serta menolak segala bentuk suap, gratifikasi, atau benturan kepentingan dalam proses pengadaan/kerjasama ini.`,
      ],
    },
  ];

  return {
    id: `prop-${Date.now()}`,
    updatedAt: `${nowStr}, Baru saja dibuat via Perintah Penyusunan`,
    promptUsed: rawPrompt,
    title: computedTitle,
    subtitle: `${computedCategory} · Strategi: ${params.stance}`,
    documentNumber: docNum,
    category: computedCategory,
    jurisdiction: 'Hukum Republik Indonesia & Standar Tender/Komersial Nasional',
    effectiveDate: nowStr,
    openingText:
      'Proposal Bisnis & Penawaran Resmi ini disusun dan diajukan dengan penuh komitmen profesional oleh dan kepada:',
    partyOne: {
      name: '[Nama Perusahaan / Instansi Pengaju Proposal]',
      role: 'PIHAK PENGAJU PROPOSAL (PESERTA TENDER / MITRA PENGUSUL)',
      representative: '[Nama Direktur Utama / Penandatangan Resmi]',
      address: '[Alamat Lengkap Kantor Pusat Pengaju Proposal]',
      description:
        'Badan usaha resmi yang mengajukan penawaran teknis dan komersial sesuai rincian dalam Proposal ini.',
      entityType: 'PT',
    },
    partyTwo: {
      name: '[Nama Instansi / Panitia Tender / Perusahaan Klien Tujuan]',
      role: 'PIHAK PENERIMA PROPOSAL (PANITIA PENGADAAN / PEMILIK PROYEK)',
      representative: '[Ketua Panitia Pengadaan / Direksi Perusahaan Tujuan]',
      address: '[Alamat Lengkap Instansi / Perusahaan Tujuan]',
      description:
        'Pihak pemilik pekerjaan, penyelenggara tender, atau calon mitra strategis penerima Proposal.',
      entityType: 'PT',
    },
    recitals: [
      `A. Bahwa Proposal ini disusun berdasarkan perintah penyusunan dokumen: "${rawPrompt}";`,
      `B. Bahwa Pihak Pengusul memiliki kapasitas teknis, finansial, legalitas badan usaha, serta sumber daya ahli untuk melaksanakan ruang lingkup penawaran secara profesional dan tepat waktu;`,
      `C. Bahwa seluruh rincian penawaran teknis, metodologi, jadwal pelaksanaan, serta Rincian Anggaran Biaya (RAB/BoQ) diuraikan secara terstruktur dalam Bab-Bab di bawah ini.`,
    ],
    clauses,
    closingText:
      'Demikian Proposal Penawaran Bisnis & Tender ini kami sampaikan. Kami siap mengikuti tahapan evaluasi teknis, klarifikasi harga, maupun penandatanganan kontrak kerja sama sesuai jadwal yang ditentukan.',
    signingLocation: 'Jakarta',
    variables: [
      {
        key: 'Nilai Total Penawaran (RAB)',
        value: detectedValue,
        category: 'Komersial & RAB',
      },
      {
        key: 'Durasi Pelaksanaan',
        value: detectedDuration,
        category: 'Jadwal Proyek',
      },
      {
        key: 'Komitmen TKDN',
        value: detectedTkdn,
        category: 'Kepatuhan Teknis',
      },
      {
        key: 'Masa Berlaku Penawaran',
        value: '60 Hari Kalender',
        category: 'Administrasi Tender',
      },
    ],
    auditNotes: [
      {
        title: 'Kesiapan Struktur Dokumen Proposal Bisnis / Tender',
        severity: 'Aman',
        recommendation:
          'Proposal telah memuat 6 Bab standar (Ringkasan Eksekutif, Solusi Teknis, Jadwal & Tim Ahli, RAB/BoQ, SLA & Garansi, serta Legalitas & Pakta Integritas).',
      },
    ],
  };
}

export const BusinessProposalStudio: React.FC<BusinessProposalStudioProps> = ({
  onOpenInMainEditor,
  onOpenImageVisionModal,
  onNotify,
}) => {
  const PROPOSAL_STORAGE_KEY = 'klausa_business_proposals_v1';

  const [proposals, setProposals] = useState<LegalDocument[]>(() => {
    const fallbackDoc = INITIAL_BUSINESS_PROPOSALS[0];
    const sanitizeProposal = (raw: any, idx: number): LegalDocument => ({
      ...fallbackDoc,
      ...(raw || {}),
      id: typeof raw?.id === 'string' && raw.id ? raw.id : `prop-restored-${idx}`,
      title: typeof raw?.title === 'string' && raw.title ? raw.title : fallbackDoc.title,
      subtitle: typeof raw?.subtitle === 'string' ? raw.subtitle : fallbackDoc.subtitle,
      documentNumber:
        typeof raw?.documentNumber === 'string'
          ? raw.documentNumber
          : fallbackDoc.documentNumber,
      category: typeof raw?.category === 'string' ? raw.category : fallbackDoc.category,
      partyOne:
        raw?.partyOne && typeof raw.partyOne === 'object'
          ? { ...fallbackDoc.partyOne, ...raw.partyOne }
          : fallbackDoc.partyOne,
      partyTwo:
        raw?.partyTwo && typeof raw.partyTwo === 'object'
          ? { ...fallbackDoc.partyTwo, ...raw.partyTwo }
          : fallbackDoc.partyTwo,
      recitals: Array.isArray(raw?.recitals) ? raw.recitals : fallbackDoc.recitals,
      clauses:
        Array.isArray(raw?.clauses) && raw.clauses.length > 0
          ? raw.clauses.map((c: any, cIdx: number) => ({
              id: c?.id || `prop-cl-${idx}-${cIdx}`,
              number: c?.number || `BAB ${cIdx + 1}`,
              title: c?.title || `BAGIAN ${cIdx + 1}`,
              legalBasis: c?.legalBasis || 'Standar Proposal Bisnis & Tender',
              riskLevel: c?.riskLevel || 'Standar',
              content: Array.isArray(c?.content)
                ? c.content
                : [String(c?.content || '')],
            }))
          : fallbackDoc.clauses,
      variables: Array.isArray(raw?.variables) ? raw.variables : fallbackDoc.variables,
      auditNotes: Array.isArray(raw?.auditNotes) ? raw.auditNotes : fallbackDoc.auditNotes,
    });

    try {
      const saved = localStorage.getItem(PROPOSAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => sanitizeProposal(item, idx));
        }
      }
    } catch {
      // fallback to initial proposals
    }
    return INITIAL_BUSINESS_PROPOSALS;
  });

  const [activeProposalId, setActiveProposalId] = useState<string>(
    () => proposals[0]?.id || INITIAL_BUSINESS_PROPOSALS[0].id
  );
  const activeProposal =
    proposals.find((p) => p.id === activeProposalId) || proposals[0];

  // Same "Perintah Penyusunan Dokumen" workflow states
  const [proposalCommandInput, setProposalCommandInput] = useState<string>('');
  const [proposalDomainCategory, setProposalDomainCategory] = useState<string>(
    PROPOSAL_DOMAIN_CATEGORIES[0].value
  );
  const [proposalStructureStyle, setProposalStructureStyle] = useState<string>(
    PROPOSAL_STRUCTURE_STYLES[0].value
  );
  const [proposalCustomCriteria, setProposalCustomCriteria] = useState<string>('');
  const [proposalStance, setProposalStance] = useState<string>(
    PROPOSAL_STANCE_OPTIONS[0].value
  );
  const [proposalLanguage, setProposalLanguage] = useState<string>(
    'Bahasa Indonesia Formal & Eksekutif'
  );
  const [isDraftingProposal, setIsDraftingProposal] = useState<boolean>(false);
  const [draftingStage, setDraftingStage] = useState<number>(0);
  const [presetFilter, setPresetFilter] = useState<string>('Semua');
  const [proposalViewMode, setProposalViewMode] = useState<'structured' | 'preview'>(
    'structured'
  );
  const [copiedProposalText, setCopiedProposalText] = useState<boolean>(false);

  // Pre-configured Business Proposal Template Library states
  const [selectedTemplateCategoryFilter, setSelectedTemplateCategoryFilter] =
    useState<string>('Semua');
  const [templateSearchQuery, setTemplateSearchQuery] = useState<string>('');
  const [activeTemplateBadgeName, setActiveTemplateBadgeName] = useState<string | null>(
    'Procurement Tender — Pengadaan Barang/Jasa Pemerintah, BUMN & LPSE'
  );
  const [previewingTemplateId, setPreviewingTemplateId] = useState<string | null>(null);
  const [showMetricsDashboard, setShowMetricsDashboard] = useState<boolean>(true);
  const [showTemplateLibrary, setShowTemplateLibrary] = useState<boolean>(true);

  // Per-section & global AI modification states
  const [newSectionPrompt, setNewSectionPrompt] = useState<string>('');
  const [globalProposalRevisionPrompt, setGlobalProposalRevisionPrompt] =
    useState<string>('');
  const [editingClauseId, setEditingClauseId] = useState<string | null>(null);
  const [editingVarValues, setEditingVarValues] = useState<Record<number, string>>({});

  // Tender Compliance Checklist state
  const [checkedTenderItems, setCheckedTenderItems] = useState<Record<string, boolean>>({
    'chk-1': true,
    'chk-2': true,
    'chk-3': true,
    'chk-4': true,
    'chk-5': true,
  });

  const commandInputRef = useRef<HTMLTextAreaElement>(null);
  const workbenchRef = useRef<HTMLDivElement>(null);
  const templateLibraryRef = useRef<HTMLDivElement>(null);
  const metricsDashboardRef = useRef<HTMLDivElement>(null);
  const structureGuideRef = useRef<HTMLDivElement>(null);
  const pipelineFunnelRef = useRef<HTMLDivElement>(null);

  const handleApplyAll9SectionsToActiveProposal = () => {
    const nowStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    updateActiveProposal((doc) => ({
      ...doc,
      updatedAt: `${nowStr}, Diterapkan 9 Isi & Struktur Umum Proposal Bisnis (Bab I s.d. Bab IX)`,
      clauses: STANDARD_9_PROPOSAL_SECTIONS.map((sec) => ({
        id: `prop-std9-${sec.number}-${Date.now()}`,
        number: sec.roman,
        title: `${sec.number}. ${sec.title.toUpperCase()}`,
        legalBasis: sec.legalBasis,
        riskLevel: sec.number === 8 ? 'Perhatian' : 'Standar',
        content: [...sec.defaultClauses],
      })),
    }));

    setProposalViewMode('structured');
    onNotify?.(
      'Seluruh 9 Isi & Struktur Umum Proposal Bisnis (1. Halaman Judul & Lembar Pengesahan s.d. 9. Penutup & Lampiran) berhasil diterapkan ke proposal aktif!'
    );
  };

  const handleInsertSingleStandardSection = (sectionSpec: StandardProposalSectionSpec) => {
    const newClause: LegalClause = {
      id: `prop-std-sec-${sectionSpec.number}-${Date.now()}`,
      number: sectionSpec.roman,
      title: `${sectionSpec.number}. ${sectionSpec.title.toUpperCase()}`,
      legalBasis: sectionSpec.legalBasis,
      riskLevel: sectionSpec.number === 8 ? 'Perhatian' : 'Standar',
      content: [...sectionSpec.defaultClauses],
    };

    updateActiveProposal((doc) => {
      const existingIdx = doc.clauses.findIndex(
        (c) =>
          c.number.toUpperCase() === sectionSpec.roman ||
          c.title.toLowerCase().includes(sectionSpec.title.toLowerCase().slice(0, 12))
      );
      if (existingIdx >= 0) {
        return {
          ...doc,
          updatedAt: `Diperbarui Bagian ${sectionSpec.number}: ${sectionSpec.title}`,
          clauses: doc.clauses.map((c, idx) => (idx === existingIdx ? newClause : c)),
        };
      }
      return {
        ...doc,
        updatedAt: `Ditambahkan Bagian ${sectionSpec.number}: ${sectionSpec.title}`,
        clauses: [...doc.clauses, newClause],
      };
    });

    onNotify?.(
      `Bagian "${sectionSpec.shortTitle}" berhasil disisipkan ke dalam draf proposal aktif.`
    );
  };

  const handleLoadProposalByType = (typeSpec: BusinessProposalTypeSpec) => {
    const nowStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const clonedDoc: LegalDocument = {
      ...typeSpec.defaultDocument,
      id: `${typeSpec.defaultDocument.id}-${Date.now()}`,
      updatedAt: `${nowStr}, Dimuat dari ${typeSpec.title} (9 Bab Lengkap)`,
      clauses: typeSpec.defaultDocument.clauses.map((c, idx) => ({
        ...c,
        id: `${typeSpec.id}-cl-${idx + 1}-${Date.now()}`,
        content: [...c.content],
      })),
      variables: typeSpec.defaultDocument.variables.map((v) => ({ ...v })),
      recitals: [...typeSpec.defaultDocument.recitals],
      auditNotes: typeSpec.defaultDocument.auditNotes.map((n) => ({ ...n })),
    };

    setProposalCommandInput(typeSpec.samplePrompt);
    setProposalDomainCategory(typeSpec.domainCategory);
    setProposalStructureStyle(PROPOSAL_STRUCTURE_STYLES[0].value);
    setProposalCustomCriteria(typeSpec.criteria);
    setProposalStance(typeSpec.stance);
    setActiveTemplateBadgeName(typeSpec.title);

    saveProposals((prev) => {
      const filtered = prev.filter((p) => p.title !== clonedDoc.title);
      return [clonedDoc, ...filtered];
    });
    setActiveProposalId(clonedDoc.id);
    setProposalViewMode('structured');

    onNotify?.(
      `${typeSpec.title} berhasil dimuat ke Editor Draf lengkap dengan 9 Isi & Struktur Umum Proposal Bisnis!`
    );
  };

  const handlePopulateCommandFromType = (typeSpec: BusinessProposalTypeSpec) => {
    setProposalCommandInput(typeSpec.samplePrompt);
    setProposalDomainCategory(typeSpec.domainCategory);
    setProposalStructureStyle(PROPOSAL_STRUCTURE_STYLES[0].value);
    setProposalCustomCriteria(typeSpec.criteria);
    setProposalStance(typeSpec.stance);
    commandInputRef.current?.focus();
    onNotify?.(
      `Perintah penyusunan untuk "${typeSpec.title}" telah diisi ke kotak Perintah Penyusunan Dokumen Proposal.`
    );
  };

  const handleSelectPreconfiguredTemplate = (
    template: PreconfiguredProposalTemplate,
    scrollToEditor = true
  ) => {
    const nowStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    // Clone the template document with fresh section IDs so edits are independent
    const populatedDoc: LegalDocument = {
      ...template.documentTemplate,
      id: `${template.documentTemplate.id}-${Date.now()}`,
      updatedAt: `${nowStr}, Dimuat otomatis dari Template "${template.name}"`,
      clauses: template.documentTemplate.clauses.map((cl, idx) => ({
        ...cl,
        id: `${template.id}-sec-${idx + 1}-${Date.now()}`,
        content: [...cl.content],
      })),
      variables: template.documentTemplate.variables.map((v) => ({ ...v })),
      recitals: [...template.documentTemplate.recitals],
      auditNotes: template.documentTemplate.auditNotes.map((n) => ({ ...n })),
    };

    // Also populate the command console controls so the user can further customize via 1-Command
    setProposalCommandInput(template.commandPrompt);
    setProposalDomainCategory(template.domainCategory);
    setProposalStructureStyle(template.structureStyle);
    setProposalCustomCriteria(template.customCriteria);
    setProposalStance(template.stance);
    setActiveTemplateBadgeName(template.name);
    setEditingClauseId(null);
    setEditingVarValues({});

    saveProposals((prev) => {
      // Replace existing instance of the same base template title if already at top, or prepend
      const withoutDuplicate = prev.filter((item) => item.title !== populatedDoc.title);
      return [populatedDoc, ...withoutDuplicate];
    });
    setActiveProposalId(populatedDoc.id);
    setProposalViewMode('structured');

    onNotify?.(
      `Template "${template.name}" berhasil dipilih! Editor draf telah diisi otomatis dengan ${populatedDoc.clauses.length} bab dan klausul relevan.`
    );

    if (scrollToEditor) {
      setTimeout(() => {
        workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const saveProposals = (updater: (prev: LegalDocument[]) => LegalDocument[]) => {
    setProposals((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(PROPOSAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const updateActiveProposal = (updater: (doc: LegalDocument) => LegalDocument) => {
    saveProposals((prev) =>
      prev.map((doc) => (doc.id === activeProposal.id ? updater(doc) : doc))
    );
  };

  const handleGenerateProposalFromCommand = async (
    customPrompt?: string,
    customStanceOverride?: string,
    customCriteriaOverride?: string
  ) => {
    const targetPrompt = (customPrompt ?? proposalCommandInput).trim();
    const targetStance = customStanceOverride ?? proposalStance;
    const effectiveCriteria = (customCriteriaOverride ?? proposalCustomCriteria).trim();

    if (!targetPrompt) {
      onNotify?.(
        'Masukkan Perintah Penyusunan Dokumen Proposal (misal: Proposal Tender Pengadaan IT, Konstruksi, atau Kerjasama Bisnis B2B).'
      );
      commandInputRef.current?.focus();
      return;
    }

    setIsDraftingProposal(true);
    setDraftingStage(0);
    const stageInterval = window.setInterval(() => {
      setDraftingStage((prev) => (prev < 3 ? prev + 1 : prev));
    }, 650);

    try {
      let generatedDoc: LegalDocument | null = null;

      try {
        const response = await fetch('/api/legal/draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: `[PROPOSAL BISNIS & TENDER] ${targetPrompt}`,
            stance: targetStance,
            language: proposalLanguage,
            criteria: {
              domainCategory: proposalDomainCategory,
              structureStyle: proposalStructureStyle,
              customCriteria: effectiveCriteria
                ? `Format Proposal Bisnis/Tender (BAB I s.d. BAB VI, RAB/BoQ, Metodologi, SLA, Pakta Integritas), ${effectiveCriteria}`
                : 'Format Proposal Bisnis/Tender (BAB I s.d. BAB VI, RAB/BoQ, Metodologi, SLA, Pakta Integritas)',
            },
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data && data.title && Array.isArray(data.clauses) && data.clauses.length > 0) {
            const nowStr = new Date().toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            });
            generatedDoc = {
              id: `prop-${Date.now()}`,
              updatedAt: `${nowStr}, Baru saja disusun via Perintah Penyusunan Proposal`,
              promptUsed: targetPrompt,
              title: data.title.toUpperCase().includes('PROPOSAL')
                ? data.title
                : `PROPOSAL PENAWARAN — ${data.title}`,
              subtitle:
                data.subtitle ||
                `${proposalDomainCategory} · Strategi: ${targetStance}`,
              documentNumber:
                data.documentNumber || `No. 018/PROP-TENDER/X/2026`,
              category: data.category || proposalDomainCategory,
              jurisdiction:
                data.jurisdiction ||
                'Hukum Republik Indonesia & Standar Tender/Komersial',
              effectiveDate: data.effectiveDate || nowStr,
              openingText:
                data.openingText ||
                'Proposal Penawaran Teknis dan Komersial ini diajukan secara resmi oleh dan kepada:',
              partyOne: data.partyOne || {
                name: '[Nama Perusahaan Pengaju Proposal]',
                role: 'PIHAK PENGAJU PROPOSAL (PESERTA TENDER / MITRA)',
                representative: '[Nama Direktur Utama]',
                address: '[Alamat Kantor Pengaju]',
                description: 'Pihak pengusul proposal penawaran teknis & komersial.',
              },
              partyTwo: data.partyTwo || {
                name: '[Nama Panitia Tender / Perusahaan Tujuan]',
                role: 'PIHAK PENERIMA PROPOSAL (PANITIA TENDER / KLIEN)',
                representative: '[Ketua Panitia Pengadaan / Direksi]',
                address: '[Alamat Instansi / Klien Tujuan]',
                description: 'Pihak penerima proposal penawaran.',
              },
              recitals: Array.isArray(data.recitals) ? data.recitals : [],
              clauses: data.clauses.map((c: any, idx: number) => ({
                id: `prop-cl-${Date.now()}-${idx}`,
                number: c.number?.toUpperCase().startsWith('BAB')
                  ? c.number
                  : `BAB ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][idx] || idx + 1}`,
                title: c.title || `BAGIAN PENAWARAN ${idx + 1}`,
                content: Array.isArray(c.content) ? c.content : [String(c.content || '')],
                legalBasis: c.legalBasis || 'Standar KAK/TOR & Perpres Pengadaan',
                riskLevel: c.riskLevel || 'Standar',
              })),
              closingText:
                data.closingText ||
                'Demikian Proposal Penawaran ini kami sampaikan dengan penuh komitmen dan tanggung jawab.',
              signingLocation: data.signingLocation || 'Jakarta',
              variables: Array.isArray(data.variables) ? data.variables : [],
              auditNotes: Array.isArray(data.auditNotes) ? data.auditNotes : [],
            };
          }
        }
      } catch {
        // Fallback to instant local proposal engine below
      }

      if (!generatedDoc) {
        generatedDoc = buildDynamicBusinessProposalFromPrompt({
          prompt: targetPrompt,
          domainCategory: proposalDomainCategory,
          structureStyle: proposalStructureStyle,
          customCriteria: effectiveCriteria,
          stance: targetStance,
          language: proposalLanguage,
        });
      }

      saveProposals((prev) => [generatedDoc!, ...prev]);
      setActiveProposalId(generatedDoc.id);
      setProposalViewMode('structured');
      onNotify?.(
        `Proposal "${generatedDoc.title}" berhasil disusun menggunakan Perintah Penyusunan Dokumen!`
      );
      setTimeout(() => {
        workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } finally {
      window.clearInterval(stageInterval);
      setIsDraftingProposal(false);
    }
  };

  const handleAddProposalSection = (e: React.FormEvent) => {
    e.preventDefault();
    const instr = newSectionPrompt.trim();
    if (!instr) return;

    const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const nextIdx = activeProposal.clauses.length;
    const nextRoman = romanNumerals[nextIdx] || String(nextIdx + 1);

    const newClause: LegalClause = {
      id: `prop-sec-${Date.now()}`,
      number: `BAB ${nextRoman}`,
      title: instr.toUpperCase(),
      legalBasis: 'KAK / TOR Tender & Kesepakatan Komersial',
      riskLevel: 'Standar',
      content: [
        `(1) Ketentuan Pokok ${instr}: Pihak Pengusul menjamin pelaksanaan ${instr.toLowerCase()} secara terukur, transparan, dan sesuai standar industri terbaik.`,
        `(2) Verifikasi & Dokumentasi: Seluruh capaian pada bagian ini didokumentasikan secara tertulis dan diverifikasi bersama oleh wakil sah kedua belah pihak.`,
      ],
    };

    updateActiveProposal((doc) => ({
      ...doc,
      updatedAt: `Penambahan ${newClause.number} (${newClause.title})`,
      clauses: [...doc.clauses, newClause],
    }));

    setNewSectionPrompt('');
    onNotify?.(
      `Bagian baru "${newClause.number} — ${newClause.title}" berhasil ditambahkan ke Proposal.`
    );
  };

  const handleGlobalReviseProposal = (e: React.FormEvent) => {
    e.preventDefault();
    const rev = globalProposalRevisionPrompt.trim();
    if (!rev) return;

    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    updateActiveProposal((doc) => ({
      ...doc,
      updatedAt: `Revisi Proposal via Perintah (${nowTime} WIB): ${rev.slice(0, 40)}`,
      recitals: [
        ...doc.recitals,
        `Penyesuaian Khusus Proposal (${nowTime} WIB): ${rev}.`,
      ],
      clauses: doc.clauses.map((cl, idx) =>
        idx === 0 || idx === 3
          ? {
              ...cl,
              content: [
                ...cl.content,
                `(${cl.content.length + 1}) [Penyesuaian Komitmen Penawaran]: Sesuai instruksi pembaruan proposal, Pihak Pengusul menetapkan ketentuan: ${rev}.`,
              ],
            }
          : cl
      ),
    }));

    setGlobalProposalRevisionPrompt('');
    onNotify?.(`Seluruh naskah proposal berhasil diperbarui sesuai perintah: "${rev}".`);
  };

  const handleApplyProposalVariable = (idx: number) => {
    const targetVar = activeProposal.variables[idx];
    if (!targetVar) return;
    const newVal = (editingVarValues[idx] ?? targetVar.value).trim();
    if (!newVal || newVal === targetVar.value) return;
    const oldVal = targetVar.value;

    updateActiveProposal((doc) => ({
      ...doc,
      updatedAt: `Variabel Proposal "${targetVar.key}" diubah menjadi ${newVal}`,
      clauses: doc.clauses.map((cl) => ({
        ...cl,
        content: cl.content.map((p) => p.split(oldVal).join(newVal)),
      })),
      variables: doc.variables.map((v, i) =>
        i === idx ? { ...v, value: newVal } : v
      ),
    }));

    onNotify?.(
      `Variabel "${targetVar.key}" berhasil diperbarui menjadi "${newVal}" di seluruh bab proposal.`
    );
  };

  const handleCopyFullProposal = async () => {
    const lines = [
      activeProposal.title,
      activeProposal.subtitle,
      `Nomor Proposal: ${activeProposal.documentNumber} | Tanggal: ${activeProposal.effectiveDate}`,
      '',
      activeProposal.openingText,
      `1. ${activeProposal.partyOne.role}: ${activeProposal.partyOne.name} (${activeProposal.partyOne.representative}) - ${activeProposal.partyOne.address}`,
      `2. ${activeProposal.partyTwo.role}: ${activeProposal.partyTwo.name} (${activeProposal.partyTwo.representative}) - ${activeProposal.partyTwo.address}`,
      '',
      'RINGKASAN & LATAR BELAKANG:',
      ...activeProposal.recitals,
      '',
      ...activeProposal.clauses.flatMap((c) => [
        `${c.number} — ${c.title}`,
        `Acuan: ${c.legalBasis}`,
        ...c.content,
        '',
      ]),
      activeProposal.closingText,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedProposalText(true);
      onNotify?.('Seluruh naskah Proposal Bisnis & Tender berhasil disalin ke clipboard.');
      setTimeout(() => setCopiedProposalText(false), 2200);
    } catch {
      onNotify?.('Naskah proposal siap disalin.');
    }
  };

  const draftingStageLabels = [
    'Menganalisis perintah penyusunan proposal, KAK/TOR tender, dan profil bisnis...',
    'Menyusun Ringkasan Eksekutif, Value Proposition, dan Solusi Teknis...',
    'Merumuskan Metodologi Pelaksanaan, Timeline Milestone, dan Rincian RAB/BoQ...',
    'Memverifikasi SLA, Jaminan Tender (Bid/Performance Bond), dan Pakta Integritas...',
  ];

  const tenderChecklistItems = [
    {
      id: 'chk-1',
      label: 'Surat Penawaran Resmi & Masa Berlaku Harga (60–90 Hari)',
      category: 'Sampul I · Administrasi',
    },
    {
      id: 'chk-2',
      label: 'Metodologi Pelaksanaan, Solusi Teknis & Jadwal Milestone',
      category: 'Sampul I · Teknis (KAK/TOR)',
    },
    {
      id: 'chk-3',
      label: 'Komitmen TKDN / PDN & Daftar Tenaga Ahli Bersertifikat',
      category: 'Sampul I · Kualifikasi',
    },
    {
      id: 'chk-4',
      label: 'Rincian Anggaran Biaya (RAB / BoQ) & Pajak PPN 11%',
      category: 'Sampul II · Komersial',
    },
    {
      id: 'chk-5',
      label: 'Pakta Integritas Anti-Suap & Jaminan Tender (Bid/Performance Bond)',
      category: 'Kepatuhan Hukum & GCG',
    },
  ];

  const completedChecklistCount = tenderChecklistItems.filter(
    (item) => checkedTenderItems[item.id]
  ).length;
  const readinessScorePct = Math.round(
    (completedChecklistCount / tenderChecklistItems.length) * 100
  );

  return (
    <div
      id="business-proposal-studio-section"
      data-testid="business-proposal-studio-section"
      className="flex-1 bg-[#F7F5F0] text-[#18181B]"
    >
      {/* HERO CONSOLE: PERINTAH PENYUSUNAN DOKUMEN PROPOSAL BISNIS & TENDER */}
      <section className="no-print border-b border-[#E5E0D8] bg-gradient-to-b from-[#EFF6FF]/60 to-[#F7F5F0]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-code font-bold uppercase tracking-wider bg-[#1E3A8A] text-white mb-2 shadow-2xs">
                <Briefcase className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Menu Khusus Terpisah · Studio Proposal Bisnis, Tender & Kemitraan B2B</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-legal font-semibold text-[#18181B] tracking-tight">
                Penyusunan Proposal Bisnis, Tender Pengadaan & Penawaran Komersial (1 Perintah)
              </h1>
              <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                Gunakan proses <strong>Perintah Penyusunan Dokumen</strong> yang sama untuk membuat Proposal Tender Pemerintah/BUMN (LPSE), Penawaran Teknis &amp; Komersial (RFP/BoQ), Proposal Kerjasama B2B, hingga Proposal Investasi secara terpisah dari arsip kontrak hukum.
              </p>
            </div>

            {/* Summary Badges & Quick Section Navigation */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="jump-to-template-library-btn"
                onClick={() => {
                  setShowTemplateLibrary(true);
                  setTimeout(() => {
                    templateLibraryRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }, 60);
                }}
                className="px-3 py-2 bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg shadow-2xs text-xs text-left transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-code uppercase text-[#57534E]">
                  Perpustakaan Template
                </div>
                <div className="font-bold text-[#1E3A8A] flex items-center gap-1.5 mt-0.5">
                  <LayoutTemplate className="w-3.5 h-3.5" />
                  <span>{PRECONFIGURED_PROPOSAL_TEMPLATES_LIBRARY.length} Template Siap Pakai</span>
                </div>
              </button>

              <button
                type="button"
                data-testid="jump-to-pipeline-funnel-btn"
                onClick={() => {
                  setTimeout(() => {
                    pipelineFunnelRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }, 60);
                }}
                className="px-3 py-2 bg-white hover:bg-[#EFF6FF] border border-amber-300 rounded-lg shadow-2xs text-xs text-left transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-code uppercase text-[#57534E]">
                  Pipeline Funnel &amp; Deadline
                </div>
                <div className="font-bold text-[#18181B] flex items-center gap-1.5 mt-0.5">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                  <span>5 Tahap &amp; Alert &lt; 24 Jam</span>
                </div>
              </button>

              <button
                type="button"
                data-testid="jump-to-success-metrics-btn"
                onClick={() => {
                  setShowMetricsDashboard(true);
                  setTimeout(() => {
                    metricsDashboardRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }, 60);
                }}
                className="px-3 py-2 bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg shadow-2xs text-xs text-left transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-code uppercase text-[#57534E]">
                  Proposal Success Metrics
                </div>
                <div className="font-bold text-[#1E3A8A] flex items-center gap-1.5 mt-0.5">
                  <BarChart3 className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Win Rate &amp; Pipeline Analytics</span>
                </div>
              </button>

              <div className="px-3 py-2 bg-white border border-emerald-300 rounded-lg shadow-2xs text-xs">
                <div className="text-[10px] font-code uppercase text-[#57534E]">
                  Skor Kesiapan Tender
                </div>
                <div className="font-bold text-emerald-800 flex items-center gap-1.5 mt-0.5">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{readinessScorePct}% Lulus Verifikasi KAK/TOR</span>
                </div>
              </div>
            </div>
          </div>

          {/* Command Console Box (Same "Perintah Penyusunan Dokumen" Experience) */}
          <div
            data-testid="business-proposal-command-console"
            className="bg-white border-2 border-[#1E3A8A]/25 rounded-lg p-4 sm:p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label
                htmlFor="business-proposal-command-input"
                className="block text-xs font-semibold text-[#18181B]"
              >
                Perintah Penyusunan Dokumen Proposal (Deskripsikan proposal tender, penawaran harga/RAB, atau kerjasama bisnis yang Anda butuhkan)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="proposal-vision-screenshot-btn"
                  onClick={() => onOpenImageVisionModal?.('proposal')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 rounded-md transition-all shadow-2xs cursor-pointer"
                  title="Unggah atau paste screenshot percakapan WhatsApp/Telegram, email brief, atau foto KAK klien untuk otomatis diubah menjadi proposal bisnis/tender"
                >
                  <Camera className="w-3.5 h-3.5 text-amber-300" />
                  <span>📸 Screenshot Chat / KAK ke Proposal</span>
                </button>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-code font-semibold bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]">
                  <Sparkles className="w-3 h-3 text-[#1E3A8A]" />
                  <span>Standar KAK/TOR Tender · LPSE/BUMN · Komersial B2B &amp; RAB</span>
                </span>
              </div>
            </div>

            <textarea
              id="business-proposal-command-input"
              data-testid="business-proposal-command-input"
              ref={commandInputRef}
              rows={3}
              value={proposalCommandInput}
              onChange={(e) => setProposalCommandInput(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleGenerateProposalFromCommand();
                }
              }}
              placeholder="Contoh Perintah Penyusunan Dokumen Proposal: Susun Proposal Penawaran Tender Pengadaan Sistem Enterprise ERP & Cloud untuk BUMN PT Pertamina senilai Rp 4.850.000.000 dengan durasi implementasi 6 bulan, TKDN 48%, garansi pemeliharaan 12 bulan, lengkap dengan Metodologi, RAB/BoQ, SLA 99,9%, dan Pakta Integritas..."
              className="w-full px-3.5 py-3 text-sm text-[#18181B] bg-[#FAF9F6] border border-[#E5E0D8] rounded-md focus:outline-none focus:border-[#1E3A8A] focus:bg-white transition-colors resize-y leading-relaxed"
            />

            {/* Proposal Category, Structure & Custom Criteria Controls */}
            <div className="mt-3 p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-2.5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="proposal-domain-select"
                    className="block text-[11px] font-semibold text-[#18181B] mb-1"
                  >
                    Jenis / Kategori Proposal Bisnis &amp; Tender:
                  </label>
                  <select
                    id="proposal-domain-select"
                    data-testid="proposal-domain-select"
                    value={proposalDomainCategory}
                    onChange={(e) => setProposalDomainCategory(e.target.value)}
                    className="w-full text-xs font-medium text-[#18181B] bg-white border border-[#D6D0C4] rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#1E3A8A]"
                  >
                    {PROPOSAL_DOMAIN_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="proposal-structure-select"
                    className="block text-[11px] font-semibold text-[#18181B] mb-1"
                  >
                    Gaya &amp; Konstruksi Susunan Dokumen Proposal:
                  </label>
                  <select
                    id="proposal-structure-select"
                    data-testid="proposal-structure-select"
                    value={proposalStructureStyle}
                    onChange={(e) => setProposalStructureStyle(e.target.value)}
                    className="w-full text-xs font-medium text-[#18181B] bg-white border border-[#D6D0C4] rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#1E3A8A]"
                  >
                    {PROPOSAL_STRUCTURE_STYLES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Custom Criteria Input + 1-Click Quick Chips */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                  <label
                    htmlFor="proposal-custom-criteria-input"
                    className="text-[11px] font-semibold text-[#18181B]"
                  >
                    Kriteria Khusus Tender / Komersial yang Wajib Dimuat (Opsional):
                  </label>
                  {proposalCustomCriteria && (
                    <button
                      type="button"
                      onClick={() => setProposalCustomCriteria('')}
                      className="text-[10px] text-[#57534E] hover:text-[#18181B] cursor-pointer"
                    >
                      Reset Kriteria
                    </button>
                  )}
                </div>
                <input
                  id="proposal-custom-criteria-input"
                  data-testid="proposal-custom-criteria-input"
                  type="text"
                  value={proposalCustomCriteria}
                  onChange={(e) => setProposalCustomCriteria(e.target.value)}
                  placeholder="Ketik kriteria khusus proposal (mis: TKDN minimal 40%, RAB termin 20-30-40-10, Bid Bond 2%, SLA 99.9%, dsb.)..."
                  className="w-full px-3 py-1.5 text-xs text-[#18181B] bg-white border border-[#D6D0C4] rounded-md focus:outline-none focus:border-[#1E3A8A]"
                />
                <div className="flex flex-wrap items-center gap-1 mt-1.5">
                  <span className="text-[10px] text-[#57534E] mr-0.5">
                    + Tambah komponen proposal cepat:
                  </span>
                  {PROPOSAL_QUICK_CRITERIA_CHIPS.map((chip) => {
                    const isActive = proposalCustomCriteria
                      .toLowerCase()
                      .includes(chip.toLowerCase());
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setProposalCustomCriteria((prev) => {
                            if (prev.toLowerCase().includes(chip.toLowerCase())) {
                              return prev;
                            }
                            return prev.trim() ? `${prev.trim()}, ${chip}` : chip;
                          });
                        }}
                        className={`px-2 py-0.5 text-[10px] font-medium rounded border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                            : 'bg-white text-[#57534E] hover:text-[#1E3A8A] border-[#D6D0C4]'
                        }`}
                      >
                        + {chip}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Strategy Stance, Language & Execute Bar */}
            <div className="mt-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#F0ECE3]">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#18181B] whitespace-nowrap">
                    Strategi Penawaran:
                  </span>
                  <select
                    data-testid="proposal-stance-select"
                    value={proposalStance}
                    onChange={(e) => setProposalStance(e.target.value)}
                    className="text-xs font-semibold text-[#18181B] bg-[#F7F5F0] border border-[#D6D0C4] rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
                  >
                    {PROPOSAL_STANCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#57534E] whitespace-nowrap">Bahasa:</span>
                  <select
                    data-testid="proposal-language-select"
                    value={proposalLanguage}
                    onChange={(e) => setProposalLanguage(e.target.value)}
                    className="text-xs font-medium text-[#18181B] bg-[#F7F5F0] border border-[#D6D0C4] rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
                  >
                    <option value="Bahasa Indonesia Formal & Eksekutif">
                      Bahasa Indonesia Formal &amp; Eksekutif
                    </option>
                    <option value="Bahasa Komersial Persuasif B2B">
                      Bahasa Komersial Persuasif B2B
                    </option>
                    <option value="Bilingual (Bahasa Indonesia & Bahasa Inggris)">
                      Bilingual (Indonesia &amp; Inggris)
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {(proposalCommandInput || proposalCustomCriteria) && (
                  <button
                    type="button"
                    onClick={() => {
                      setProposalCommandInput('');
                      setProposalCustomCriteria('');
                    }}
                    className="px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#18181B] transition-colors cursor-pointer"
                  >
                    Bersihkan
                  </button>
                )}
                <button
                  type="button"
                  data-testid="generate-business-proposal-btn"
                  disabled={isDraftingProposal}
                  onClick={() => handleGenerateProposalFromCommand()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    {isDraftingProposal
                      ? 'Menyusun Draf Proposal...'
                      : 'Buat Draf Proposal Sekarang'}
                  </span>
                </button>
              </div>
            </div>

            {/* Live AI Proposal Drafting Progress Banner */}
            {isDraftingProposal && (
              <div className="mt-4 p-4 bg-[#F7F5F0] border border-[#D6D0C4] rounded-md">
                <div className="flex items-center justify-between text-xs font-medium text-[#1E3A8A] mb-2">
                  <span>{draftingStageLabels[draftingStage]}</span>
                  <span className="font-code tabular-nums">Tahap {draftingStage + 1} / 4</span>
                </div>
                <div className="w-full h-1.5 bg-[#E5E0D8] rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#1E3A8A] transition-all duration-500"
                    style={{ width: `${((draftingStage + 1) / 4) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* 1-Command Proposal Preset Templates */}
            <div className="mt-4 pt-3.5 border-t border-[#F0ECE3]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-medium text-[#57534E]">
                  Contoh Perintah Penyusunan Proposal Bisnis &amp; Tender Siap Pakai (Klik untuk langsung menyusun):
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    'Semua',
                    ...Array.from(new Set(BUSINESS_PROPOSAL_PRESETS.map((p) => p.domain))),
                  ].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setPresetFilter(tab)}
                      className={`px-2 py-0.5 text-[10.5px] font-semibold rounded border transition-colors cursor-pointer ${
                        presetFilter === tab
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-[#FAF9F6] text-[#57534E] border-[#E5E0D8] hover:text-[#18181B]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {BUSINESS_PROPOSAL_PRESETS.filter(
                  (p) => presetFilter === 'Semua' || p.domain === presetFilter
                ).map((preset) => (
                  <div
                    key={preset.id}
                    data-testid={`proposal-preset-card-${preset.id}`}
                    className="group flex flex-col justify-between p-2.5 bg-[#FAF9F6] hover:bg-[#F2EFE9] border border-[#E5E0D8] rounded-md transition-colors"
                  >
                    <div>
                      <span className="inline-block text-[9.5px] font-code font-bold uppercase tracking-wider px-1.5 py-0.2 bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE] rounded mb-1">
                        {preset.badge}
                      </span>
                      <div className="text-xs font-semibold text-[#18181B] group-hover:text-[#1E3A8A] transition-colors line-clamp-1">
                        {preset.label}
                      </div>
                      <p className="text-[11px] text-[#57534E] mt-0.5 line-clamp-2 leading-snug">
                        {preset.prompt}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#E5E0D8]/70 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          setProposalCommandInput(preset.prompt);
                          setProposalStance(preset.stance);
                          setProposalCustomCriteria(preset.criteria);
                          commandInputRef.current?.focus();
                        }}
                        className="font-medium text-[#57534E] hover:text-[#18181B] cursor-pointer"
                      >
                        Isi Perintah
                      </button>
                      <button
                        type="button"
                        data-testid={`proposal-preset-run-${preset.id}`}
                        disabled={isDraftingProposal}
                        onClick={() => {
                          setProposalCommandInput(preset.prompt);
                          setProposalStance(preset.stance);
                          setProposalCustomCriteria(preset.criteria);
                          handleGenerateProposalFromCommand(
                            preset.prompt,
                            preset.stance,
                            preset.criteria
                          );
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                      >
                        <span>Langsung Buat</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRE-CONFIGURED BUSINESS PROPOSAL TEMPLATES LIBRARY, PIPELINE FUNNEL, STRUCTURE/TYPES GUIDE & PROPOSAL SUCCESS METRICS DASHBOARD */}
      <div className="no-print max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* SECTION 0A: PROPOSAL PIPELINE FUNNEL & TENDER SUBMISSION DEADLINE (< 24H TOAST ALERT) */}
        <div ref={pipelineFunnelRef}>
          <ProposalPipelineFunnelAndDeadlines
            proposals={proposals}
            activeProposal={activeProposal}
            onSelectProposal={(proposalId) => {
              setActiveProposalId(proposalId);
              setTimeout(() => {
                workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 80);
            }}
            onNotify={onNotify}
          />
        </div>

        {/* SECTION 0B: PROPOSAL BISNIS: ISI (9 BAGIAN) DAN JENIS-JENISNYA (6 KATEGORI) */}
        <div ref={structureGuideRef}>
          <BusinessProposalStructureAndTypesGuide
            activeProposal={activeProposal}
            onApplyAll9SectionsToActiveProposal={handleApplyAll9SectionsToActiveProposal}
            onInsertSingleStandardSection={handleInsertSingleStandardSection}
            onLoadProposalByType={handleLoadProposalByType}
            onPopulateCommandFromType={handlePopulateCommandFromType}
          />
        </div>

        {/* SECTION 1: PRE-CONFIGURED BUSINESS PROPOSAL TEMPLATES LIBRARY */}
        <section
          id="proposal-templates-library-section"
          data-testid="proposal-templates-library-section"
          ref={templateLibraryRef}
          className="bg-white border border-[#D6D0C4] rounded-xl shadow-xs overflow-hidden"
        >
          <div className="px-5 py-4 bg-gradient-to-r from-[#18181B] via-[#1E293B] to-[#1E3A8A] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-code font-bold uppercase tracking-wider bg-amber-400/20 text-amber-200 border border-amber-300/30 mb-1">
                <BookOpen className="w-3 h-3 text-amber-300" />
                <span>PRE-CONFIGURED BUSINESS PROPOSAL TEMPLATES LIBRARY</span>
              </div>
              <h2 className="text-base sm:text-lg font-legal font-semibold tracking-tight text-white">
                Perpustakaan Template Proposal Bisnis Siap Pakai (Procurement Tender, B2B Partnership &amp; Commercial Offer)
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Pilih salah satu template di bawah ini untuk <strong>mengisi Editor Draf secara otomatis</strong> beserta struktur Bab, Klausul Hukum/Komersial, RAB/BoQ, dan Variabel Proposal yang relevan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {activeTemplateBadgeName && (
                <div
                  data-testid="active-template-indicator"
                  className="px-3 py-1.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-[11px] text-emerald-200 font-medium flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span className="truncate max-w-[260px]">
                    Aktif: <strong>{activeTemplateBadgeName}</strong>
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowTemplateLibrary((prev) => !prev)}
                className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/15 transition-colors cursor-pointer"
              >
                {showTemplateLibrary ? 'Sembunyikan Katalog' : 'Tampilkan Katalog Template'}
              </button>
            </div>
          </div>

          {showTemplateLibrary && (
            <div className="p-5 space-y-4">
              {/* Filter Bar & Search */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#F0ECE3]">
                <div
                  data-testid="proposal-template-category-tabs"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {[
                    'Semua',
                    'Procurement Tender',
                    'B2B Partnership',
                    'Commercial Offer',
                    'Construction & EPC',
                    'IT & Managed Services',
                    'Investment & Capital',
                  ].map((catTab) => {
                    const isActive = selectedTemplateCategoryFilter === catTab;
                    return (
                      <button
                        key={catTab}
                        type="button"
                        data-testid={`template-filter-tab-${catTab.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        onClick={() => setSelectedTemplateCategoryFilter(catTab)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-2xs'
                            : 'bg-[#FAF9F6] text-[#57534E] border-[#E5E0D8] hover:text-[#18181B] hover:bg-[#F0ECE3]'
                        }`}
                      >
                        {catTab}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    data-testid="proposal-template-search-input"
                    value={templateSearchQuery}
                    onChange={(e) => setTemplateSearchQuery(e.target.value)}
                    placeholder="Cari template (mis: Tender, B2B, Commercial Offer)..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#D6D0C4] rounded-md focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
                  />
                </div>
              </div>

              {/* Template Library Cards Grid */}
              <div
                data-testid="preconfigured-templates-grid"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {PRECONFIGURED_PROPOSAL_TEMPLATES_LIBRARY.filter((tpl) => {
                  const matchesCat =
                    selectedTemplateCategoryFilter === 'Semua' ||
                    tpl.categoryTag === selectedTemplateCategoryFilter;
                  const q = templateSearchQuery.trim().toLowerCase();
                  const matchesSearch =
                    !q ||
                    tpl.name.toLowerCase().includes(q) ||
                    tpl.categoryTag.toLowerCase().includes(q) ||
                    tpl.summary.toLowerCase().includes(q) ||
                    tpl.sectionHighlights.some((s) => s.toLowerCase().includes(q));
                  return matchesCat && matchesSearch;
                }).map((tpl) => {
                  const isCurrentlyLoaded =
                    activeProposal.title === tpl.documentTemplate.title ||
                    activeTemplateBadgeName === tpl.name;
                  const isPreviewExpanded = previewingTemplateId === tpl.id;

                  return (
                    <div
                      key={tpl.id}
                      data-testid={`proposal-template-card-${tpl.id}`}
                      className={`flex flex-col justify-between rounded-lg border p-4 transition-all ${
                        isCurrentlyLoaded
                          ? 'bg-[#EFF6FF]/60 border-2 border-[#1E3A8A] shadow-xs'
                          : 'bg-[#FAF9F6] hover:bg-white border-[#E5E0D8] hover:border-[#93C5FD]'
                      }`}
                    >
                      <div className="space-y-2.5">
                        {/* Top Badges */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-code font-bold uppercase tracking-wider bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]">
                            {tpl.badge}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-code font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                            {tpl.benchmarkWinRate}
                          </span>
                        </div>

                        {/* Title & Code */}
                        <div>
                          <div className="text-[10px] font-code text-[#78716C] flex items-center justify-between">
                            <span>Kode: {tpl.code}</span>
                            <span className="font-semibold text-[#18181B]">
                               Nilai Acuan: {tpl.estimatedValue}
                            </span>
                          </div>
                          <h3 className="text-sm font-legal font-bold text-[#18181B] mt-0.5 leading-snug">
                            {tpl.name}
                          </h3>
                          <p className="text-[11.5px] text-[#57534E] mt-1 leading-relaxed">
                            {tpl.summary}
                          </p>
                        </div>

                        {/* Included Sections & Clauses Preview */}
                        <div className="pt-2 border-t border-[#E5E0D8]">
                          <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#18181B] mb-1.5">
                            <span>
                              Struktur Bab &amp; Klausul ({tpl.documentTemplate.clauses.length} Bab Lengkap):
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewingTemplateId(isPreviewExpanded ? null : tpl.id)
                              }
                              className="text-[10.5px] font-code text-[#1E3A8A] hover:underline cursor-pointer"
                            >
                              {isPreviewExpanded ? 'Tutup Detail' : 'Lihat Isi Klausul'}
                            </button>
                          </div>

                          <div className="space-y-1">
                            {(isPreviewExpanded
                              ? tpl.sectionHighlights
                              : tpl.sectionHighlights.slice(0, 3)
                            ).map((secLabel, sIdx) => (
                              <div
                                key={sIdx}
                                className="flex items-center gap-1.5 text-[11px] text-[#3F3F46] bg-white px-2 py-1 rounded border border-[#E5E0D8]"
                              >
                                <CheckCircle2 className="w-3 h-3 text-[#1E3A8A] shrink-0" />
                                <span className="truncate">{secLabel}</span>
                              </div>
                            ))}
                            {!isPreviewExpanded && tpl.sectionHighlights.length > 3 && (
                              <div className="text-[10.5px] text-[#57534E] font-code pl-1">
                                + {tpl.sectionHighlights.length - 3} bab &amp; klausul lainnya...
                              </div>
                            )}
                          </div>

                          {isPreviewExpanded && (
                            <div className="mt-2 p-2.5 bg-white border border-[#BFDBFE] rounded text-[11px] space-y-1.5">
                              <div className="font-semibold text-[#1E3A8A]">
                                Variabel Otomatis yang Dimuat ke Editor:
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {tpl.documentTemplate.variables.map((v, vIdx) => (
                                  <span
                                    key={vIdx}
                                    className="px-1.5 py-0.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded font-code text-[10px] text-[#18181B]"
                                  >
                                    {v.key}: <strong>{v.value}</strong>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Footer */}
                      <div className="mt-4 pt-3 border-t border-[#E5E0D8] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          data-testid={`populate-command-from-template-${tpl.id}`}
                          onClick={() => {
                            setProposalCommandInput(tpl.commandPrompt);
                            setProposalDomainCategory(tpl.domainCategory);
                            setProposalStructureStyle(tpl.structureStyle);
                            setProposalCustomCriteria(tpl.customCriteria);
                            setProposalStance(tpl.stance);
                            commandInputRef.current?.focus();
                            onNotify?.(
                              `Perintah penyusunan dari template "${tpl.name}" disalin ke kotak perintah.`
                            );
                          }}
                          className="px-2.5 py-1.5 text-[11px] font-medium text-[#57534E] hover:text-[#18181B] bg-white border border-[#D6D0C4] rounded-md transition-colors cursor-pointer"
                        >
                          Isi ke Kotak Perintah
                        </button>

                        <button
                          type="button"
                          data-testid={`select-proposal-template-${tpl.id}`}
                          onClick={() => handleSelectPreconfiguredTemplate(tpl, false)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            isCurrentlyLoaded
                              ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                              : 'bg-[#1E3A8A] hover:bg-[#172E6E] text-white'
                          }`}
                        >
                          {isCurrentlyLoaded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Dimuat di Editor Draf</span>
                            </>
                          ) : (
                            <>
                              <FileText className="w-3.5 h-3.5" />
                              <span>Gunakan Template &amp; Isi Editor</span>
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
        </section>

        {/* SECTION 2: PROPOSAL SUCCESS METRICS DASHBOARD (D3 & RECHARTS) */}
        <div ref={metricsDashboardRef}>
          <ProposalSuccessMetricsDashboard
            proposals={proposals}
            activeProposal={activeProposal}
            onSelectProposal={(proposalId) => {
              setActiveProposalId(proposalId);
              setTimeout(() => {
                workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 80);
            }}
            onNotify={onNotify}
          />
        </div>
      </div>

      {/* 3-COLUMN PROPOSAL WORKBENCH */}
      <div
        ref={workbenchRef}
        className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* LEFT SIDEBAR: PROPOSAL ARCHIVE & 1-COMMAND GLOBAL MODIFIER */}
        <aside className="no-print lg:col-span-3 space-y-5">
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-[#18181B] flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>Arsip Proposal Bisnis ({proposals.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  setProposalCommandInput('');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setTimeout(() => commandInputRef.current?.focus(), 150);
                }}
                className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
              >
                + Proposal Baru
              </button>
            </div>

            <div
              data-testid="business-proposal-archive-list"
              className="space-y-1.5 max-h-64 overflow-y-auto pr-1"
            >
              {proposals.map((prop) => {
                const isSelected = prop.id === activeProposal.id;
                return (
                  <div
                    key={prop.id}
                    data-testid={`proposal-archive-item-${prop.id}`}
                    onClick={() => setActiveProposalId(prop.id)}
                    className={`group flex items-start justify-between gap-2 p-2.5 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EFF6FF]/70 border-[#1E3A8A]'
                        : 'bg-white border-transparent hover:bg-[#FAF9F6] hover:border-[#E5E0D8]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#18181B] truncate">
                        {prop.title}
                      </div>
                      <div className="text-[11px] text-[#57534E] truncate mt-0.5">
                        {prop.category} ·{' '}
                        <span className="font-code font-semibold">
                          {prop.clauses.length} Bab
                        </span>
                      </div>
                    </div>
                    {proposals.length > 1 && (
                      <button
                        type="button"
                        title="Hapus proposal"
                        onClick={(e) => {
                          e.stopPropagation();
                          saveProposals((prev) => {
                            const filtered = prev.filter((item) => item.id !== prop.id);
                            if (activeProposalId === prop.id && filtered[0]) {
                              setActiveProposalId(filtered[0].id);
                            }
                            return filtered;
                          });
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-[#78716C] hover:text-red-600 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Global 1-Command Proposal Revision */}
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-4">
            <h2 className="text-xs font-semibold text-[#18181B] flex items-center gap-1.5 mb-1.5">
              <Wand2 className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Revisi Seluruh Proposal (1 Perintah)</span>
            </h2>
            <p className="text-[11px] text-[#57534E] mb-2.5 leading-relaxed">
              Perintahkan AI untuk menyesuaikan nilai RAB, skema termin, TKDN, atau garansi di seluruh bab proposal.
            </p>
            <form
              data-testid="proposal-global-revision-form"
              onSubmit={handleGlobalReviseProposal}
              className="space-y-2"
            >
              <textarea
                rows={2}
                value={globalProposalRevisionPrompt}
                onChange={(e) => setGlobalProposalRevisionPrompt(e.target.value)}
                placeholder="Contoh: Ubah masa garansi purna jual menjadi 24 bulan dan tambahkan diskon early bird 5%..."
                className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E5E0D8] rounded-md focus:outline-none focus:border-[#1E3A8A]"
              />
              <button
                type="submit"
                disabled={!globalProposalRevisionPrompt.trim()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#18181B] rounded-md hover:bg-[#27272A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Terapkan ke Seluruh Proposal</span>
              </button>
            </form>
          </div>

          {/* Outline Bab Proposal */}
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 space-y-2">
            <h3 className="text-xs font-semibold text-[#18181B] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Struktur Bab Proposal ({activeProposal.clauses.length} Bab)</span>
            </h3>
            <div className="space-y-1">
              {activeProposal.clauses.map((cl) => (
                <a
                  key={cl.id}
                  href={`#${cl.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById(cl.id)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="block px-2.5 py-1.5 rounded text-xs hover:bg-[#FAF9F6] border border-transparent hover:border-[#E5E0D8] transition-colors"
                >
                  <span className="font-code font-bold text-[#1E3A8A]">{cl.number}:</span>{' '}
                  <span className="text-[#18181B] font-medium">{cl.title}</span>
                </a>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER COLUMN: STRUCTURED PROPOSAL EDITOR & PREVIEW */}
        <section className="lg:col-span-6 space-y-4">
          {/* Toolbar */}
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center bg-[#F7F5F0] p-1 rounded-md border border-[#E5E0D8]">
              <button
                type="button"
                onClick={() => setProposalViewMode('structured')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  proposalViewMode === 'structured'
                    ? 'bg-white text-[#1E3A8A] shadow-xs font-semibold'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editor Bab Proposal</span>
              </button>
              <button
                type="button"
                onClick={() => setProposalViewMode('preview')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  proposalViewMode === 'preview'
                    ? 'bg-white text-[#1E3A8A] shadow-xs font-semibold'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Pratinjau Dokumen Proposal</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="download-proposal-word-btn"
                onClick={() => {
                  exportToWordDoc(activeProposal, 'business');
                  const fname = generateOrganizedFilename(activeProposal, 'docx', 'business');
                  onNotify?.(`Dokumen Proposal "${activeProposal.title}" berhasil diunduh (${fname}).`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#18181B] bg-white hover:bg-[#F7F5F0] border border-[#D6D0C4] rounded-md cursor-pointer transition-colors shadow-2xs"
                title={`Unduh naskah proposal bisnis / tender ini ke format Word: ${generateOrganizedFilename(activeProposal, 'docx', 'business')}`}
              >
                <Download className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>Unduh .DOCX (Proposal)</span>
              </button>
              <button
                type="button"
                data-testid="download-proposal-pdf-btn"
                onClick={() => {
                  exportToPdf(activeProposal, { documentType: 'business' });
                  const fname = generateOrganizedFilename(activeProposal, 'pdf', 'business');
                  onNotify?.(`Dokumen Proposal "${activeProposal.title}" berhasil diekspor ke PDF resmi (${fname}).`);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md cursor-pointer transition-colors shadow-2xs"
                title={`Ekspor naskah proposal bisnis / tender ini ke format PDF resmi: ${generateOrganizedFilename(activeProposal, 'pdf', 'business')}`}
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Ekspor PDF (Proposal)</span>
              </button>
              <button
                type="button"
                onClick={handleCopyFullProposal}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#18181B] bg-[#F7F5F0] hover:bg-[#EFECE6] border border-[#D6D0C4] rounded-md cursor-pointer"
              >
                {copiedProposalText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Proposal</span>
                  </>
                )}
              </button>
              {onOpenInMainEditor && (
                <button
                  type="button"
                  data-testid="open-proposal-in-main-editor-btn"
                  onClick={() => onOpenInMainEditor(activeProposal)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] rounded-md cursor-pointer"
                  title="Buka proposal ini di Editor Utama untuk menggunakan fitur Kode QR Verifikasi, Dual-Language, dan Audit Heatmap"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Buka di Editor Utama + QR</span>
                </button>
              )}
            </div>
          </div>

          {/* Document Sheet */}
          <div className="bg-white border border-[#D6D0C4] rounded-lg shadow-xs p-5 sm:p-7 space-y-6">
            {/* Proposal Title & Metadata Header */}
            <div className="border-b-2 border-[#18181B] pb-4 text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[10px] font-code font-bold text-[#1E3A8A] uppercase tracking-wider">
                <Briefcase className="w-3 h-3" />
                <span>{activeProposal.category}</span>
              </div>
              <input
                type="text"
                data-testid="active-proposal-title-input"
                value={activeProposal.title}
                onChange={(e) =>
                  updateActiveProposal((doc) => ({ ...doc, title: e.target.value }))
                }
                className="w-full text-center font-legal text-lg sm:text-xl font-bold text-[#18181B] bg-transparent border-b border-transparent hover:border-[#D6D0C4] focus:border-[#1E3A8A] focus:outline-none py-0.5"
              />
              <input
                type="text"
                value={activeProposal.subtitle}
                onChange={(e) =>
                  updateActiveProposal((doc) => ({ ...doc, subtitle: e.target.value }))
                }
                className="w-full text-center text-xs text-[#57534E] bg-transparent border-b border-transparent hover:border-[#D6D0C4] focus:border-[#1E3A8A] focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-code text-[#57534E] pt-1">
                <span>Nomor: {activeProposal.documentNumber}</span>
                <span>·</span>
                <span>Tanggal: {activeProposal.effectiveDate}</span>
                <span>·</span>
                <span>Standar: {activeProposal.jurisdiction}</span>
              </div>
            </div>

            {/* Profil Pengaju & Penerima Proposal */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-1.5">
                <div className="text-[10px] font-code font-bold uppercase tracking-wider text-[#1E3A8A] flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  <span>{activeProposal.partyOne.role}</span>
                </div>
                <input
                  type="text"
                  value={activeProposal.partyOne.name}
                  onChange={(e) =>
                    updateActiveProposal((doc) => ({
                      ...doc,
                      partyOne: { ...doc.partyOne, name: e.target.value },
                    }))
                  }
                  className="w-full text-xs font-bold text-[#18181B] bg-white px-2 py-1 border border-[#D6D0C4] rounded"
                />
                <input
                  type="text"
                  value={activeProposal.partyOne.representative}
                  onChange={(e) =>
                    updateActiveProposal((doc) => ({
                      ...doc,
                      partyOne: { ...doc.partyOne, representative: e.target.value },
                    }))
                  }
                  className="w-full text-[11px] text-[#3F3F46] bg-white px-2 py-1 border border-[#E5E0D8] rounded"
                />
                <p className="text-[11px] text-[#57534E] leading-snug">
                  {activeProposal.partyOne.description}
                </p>
              </div>

              <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-1.5">
                <div className="text-[10px] font-code font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  <span>{activeProposal.partyTwo.role}</span>
                </div>
                <input
                  type="text"
                  value={activeProposal.partyTwo.name}
                  onChange={(e) =>
                    updateActiveProposal((doc) => ({
                      ...doc,
                      partyTwo: { ...doc.partyTwo, name: e.target.value },
                    }))
                  }
                  className="w-full text-xs font-bold text-[#18181B] bg-white px-2 py-1 border border-[#D6D0C4] rounded"
                />
                <input
                  type="text"
                  value={activeProposal.partyTwo.representative}
                  onChange={(e) =>
                    updateActiveProposal((doc) => ({
                      ...doc,
                      partyTwo: { ...doc.partyTwo, representative: e.target.value },
                    }))
                  }
                  className="w-full text-[11px] text-[#3F3F46] bg-white px-2 py-1 border border-[#E5E0D8] rounded"
                />
                <p className="text-[11px] text-[#57534E] leading-snug">
                  {activeProposal.partyTwo.description}
                </p>
              </div>
            </div>

            {/* Latar Belakang & Konsiderans Proposal */}
            <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#18181B]">
                Dasar Pengajuan &amp; Latar Belakang Proposal:
              </div>
              <div className="space-y-1.5 text-xs text-[#3F3F46] leading-relaxed font-legal">
                {activeProposal.recitals.map((rec, rIdx) => (
                  <p key={rIdx}>{rec}</p>
                ))}
              </div>
            </div>

            {/* Bab-Bab Proposal */}
            <div className="space-y-4">
              {activeProposal.clauses.map((clause) => {
                const isEditing = editingClauseId === clause.id;
                return (
                  <div
                    key={clause.id}
                    id={clause.id}
                    data-testid={`proposal-section-card-${clause.number}`}
                    className="p-4 bg-white border border-[#D6D0C4] rounded-lg space-y-2.5 hover:border-[#1E3A8A]/50 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0ECE3] pb-2">
                      <div>
                        <span className="font-code text-xs font-bold text-[#1E3A8A] uppercase">
                          {clause.number}
                        </span>
                        <h3 className="font-legal text-sm font-bold text-[#18181B]">
                          {clause.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 text-[10px] font-code bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE] rounded">
                          {clause.legalBasis}
                        </span>
                        {proposalViewMode === 'structured' && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingClauseId(isEditing ? null : clause.id)
                            }
                            className="px-2 py-0.5 text-[10.5px] font-semibold text-[#1E3A8A] bg-[#FAF9F6] hover:bg-[#EFF6FF] border border-[#D6D0C4] rounded cursor-pointer"
                          >
                            {isEditing ? 'Selesai Edit' : 'Edit Bab'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 font-legal text-xs sm:text-[13px] text-[#18181B] leading-relaxed">
                      {clause.content.map((ayat, aIdx) =>
                        isEditing ? (
                          <textarea
                            key={aIdx}
                            rows={3}
                            value={ayat}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              updateActiveProposal((doc) => ({
                                ...doc,
                                clauses: doc.clauses.map((c) =>
                                  c.id === clause.id
                                    ? {
                                        ...c,
                                        content: c.content.map((item, i) =>
                                          i === aIdx ? nextVal : item
                                        ),
                                      }
                                    : c
                                ),
                              }));
                            }}
                            className="w-full p-2 text-xs bg-[#FAF9F6] border border-[#93C5FD] rounded focus:outline-none"
                          />
                        ) : (
                          <p key={aIdx}>{ayat}</p>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add New Section Form */}
            {proposalViewMode === 'structured' && (
              <form
                onSubmit={handleAddProposalSection}
                className="p-3.5 bg-[#FAF9F6] border border-dashed border-[#93C5FD] rounded-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <input
                  type="text"
                  data-testid="add-proposal-section-input"
                  value={newSectionPrompt}
                  onChange={(e) => setNewSectionPrompt(e.target.value)}
                  placeholder="Tambah Bab Proposal baru dengan perintah (mis: Rencana Alih Pengetahuan & Pelatihan SDM)..."
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                />
                <button
                  type="submit"
                  data-testid="add-proposal-section-btn"
                  disabled={!newSectionPrompt.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] disabled:opacity-50 rounded cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Bab Proposal</span>
                </button>
              </form>
            )}

            {/* Closing & Signature Block */}
            <div className="pt-4 border-t border-[#E5E0D8] space-y-4 text-xs text-[#3F3F46]">
              <p className="font-legal leading-relaxed">{activeProposal.closingText}</p>
              <div className="grid grid-cols-2 gap-4 pt-3 text-center">
                <div className="p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded">
                  <div className="text-[10px] font-code font-bold uppercase text-[#1E3A8A]">
                    DIAJUKAN OLEH ({activeProposal.partyOne.role})
                  </div>
                  <div className="font-bold text-[#18181B] mt-1">
                    {activeProposal.partyOne.name}
                  </div>
                  <div className="h-12 flex items-center justify-center text-[10px] font-code text-emerald-700">
                    [Cap Perusahaan &amp; Materai Rp10.000]
                  </div>
                  <div className="font-semibold underline text-[#18181B]">
                    {activeProposal.partyOne.representative}
                  </div>
                </div>
                <div className="p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded">
                  <div className="text-[10px] font-code font-bold uppercase text-[#57534E]">
                    DITERIMA &amp; DIEVALUASI OLEH ({activeProposal.partyTwo.role})
                  </div>
                  <div className="font-bold text-[#18181B] mt-1">
                    {activeProposal.partyTwo.name}
                  </div>
                  <div className="h-12 flex items-center justify-center text-[10px] font-code text-[#57534E]">
                    [Tanda Terima Dokumen Proposal]
                  </div>
                  <div className="font-semibold underline text-[#18181B]">
                    {activeProposal.partyTwo.representative}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT SIDEBAR: TENDER COMPLIANCE CHECKLIST & PROPOSAL VARIABLES */}
        <aside className="no-print lg:col-span-3 space-y-5">
          {/* Tender & Business Proposal Readiness Checklist */}
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#18181B] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>Checklist Kepatuhan Tender &amp; Bisnis</span>
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-code font-bold rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                {readinessScorePct}% Siap Submit
              </span>
            </div>

            <div className="space-y-1.5">
              {tenderChecklistItems.map((item) => {
                const isChecked = Boolean(checkedTenderItems[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2 p-2 rounded border text-[11px] cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950'
                        : 'bg-[#FAF9F6] border-[#E5E0D8] text-[#57534E]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        setCheckedTenderItems((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="mt-0.5 rounded border-[#D6D0C4] text-[#1E3A8A] cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[9.5px] font-code font-bold uppercase text-[#1E3A8A]">
                        {item.category}
                      </div>
                      <div className="font-medium leading-snug">{item.label}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Smart Proposal Variables & RAB Editor */}
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 space-y-3">
            <h3 className="text-xs font-semibold text-[#18181B] flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Variabel Proposal &amp; RAB ({activeProposal.variables.length})</span>
            </h3>
            <p className="text-[11px] text-[#57534E] leading-relaxed">
              Ubah nilai penawaran/RAB, persentase TKDN, atau durasi di bawah ini untuk memperbarui seluruh bab proposal sekaligus.
            </p>
            <div className="space-y-2">
              {activeProposal.variables.map((v, idx: number) => {
                const currentVal = editingVarValues[idx] ?? v.value;
                const isChanged = currentVal !== v.value;
                return (
                  <div
                    key={`${v.key}-${idx}`}
                    className="p-2.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-semibold text-[#18181B]">{v.key}</span>
                      <span className="text-[#57534E] font-code">{v.category}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={currentVal}
                        onChange={(e) =>
                          setEditingVarValues((prev) => ({
                            ...prev,
                            [idx]: e.target.value,
                          }))
                        }
                        className="flex-1 px-2 py-1 text-xs font-code bg-white border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                      />
                      {isChanged && (
                        <button
                          type="button"
                          onClick={() => handleApplyProposalVariable(idx)}
                          className="px-2.5 py-1 text-[10.5px] font-semibold text-white bg-[#1E3A8A] rounded cursor-pointer"
                        >
                          Terapkan
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Audit & Evaluasi Proposal Notes */}
          <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#18181B] flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Evaluasi Kesiapan Proposal</span>
            </h3>
            {activeProposal.auditNotes.map((note, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded text-xs space-y-1"
              >
                <div className="font-semibold text-[#18181B] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{note.title}</span>
                </div>
                <p className="text-[11px] text-[#57534E] leading-relaxed">
                  {note.recommendation}
                </p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
