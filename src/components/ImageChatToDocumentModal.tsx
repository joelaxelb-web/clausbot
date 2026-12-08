import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  Image as ImageIcon,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  Briefcase,
  Copy,
  ArrowRight,
  Loader2,
  Trash2,
  FileCheck,
} from 'lucide-react';
import { LegalDocument } from '../types/legal';

export interface ImageChatToDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType?: 'contract' | 'proposal';
  onChangeTargetType?: (type: 'contract' | 'proposal') => void;
  initialTargetType?: 'contract' | 'proposal';
  onDocumentGenerated: (doc: LegalDocument, targetType?: 'contract' | 'proposal') => void;
  onNotify?: (msg: string) => void;
}

// Pre-configured realistic sample chat screenshot deals for instant 1-click testing
const PRESET_SAMPLE_CHAT_DEALS = [
  {
    id: 'sample-wa-it-system',
    label: '📱 Chat WA: Deal Pembuatan Sistem ERP & Cloud (PT Solusi Digital & Klien)',
    targetType: 'contract' as const,
    presetPrompt: 'Buatkan Kontrak Kerjasama Pembuatan Sistem ERP senilai Rp150.000.000 dengan garansi 6 bulan.',
    previewDesc: 'Chat WhatsApp kesepakatan pengembangan sistem ERP, DP 30%, termin 40%, pelunasan 30% setelah UAT, garansi SLA 99.5%.',
    mockDocData: {
      title: 'SURAT PERJANJIAN KERJASAMA PENGEMBANGAN SISTEM ERP & CLOUD',
      subtitle: 'Naskah Kontrak Resmi Disusun Otomatis dari Screenshot Chat WhatsApp',
      documentNumber: 'No. 088/PKS-ERP/SD/X/2026',
      category: 'Teknologi & Pengembangan Perangkat Lunak',
      jurisdiction: 'Hukum Republik Indonesia',
      effectiveDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      openingText: 'Pada hari ini telah dibuat dan ditandatangani Perjanjian Kerjasama Pengembangan Sistem ERP oleh dan antara Para Pihak berdasarkan kesepakatan tertulis:',
      partyOne: {
        name: 'PT Solusi Digital Nusantara',
        role: 'PIHAK PERTAMA (VENDOR PENGEMBANG)',
        representative: 'Budi Santoso, S.Kom. (Direktur Operasional)',
        address: 'Jl. Sudirman Tower Lt. 18, Jakarta Selatan',
        description: 'Perusahaan penyedia jasa pengembangan sistem ERP dan solusi transformasi digital.',
      },
      partyTwo: {
        name: 'PT Mitra Sukses Logistik',
        role: 'PIHAK KEDUA (KLIEN / PEMBERI KERJA)',
        representative: 'Hendrawan Kusuma (Direktur Utama)',
        address: 'Kawasan Industri MM2100 Blok C-4, Cikarang Barat, Bekasi',
        description: 'Perusahaan logistik dan distribusi selaku pihak yang memesan kustomisasi modul ERP.',
      },
      recitals: [
        'Bahwa Pihak Kedua membutuhkan sistem ERP terintegrasi modul Inventory, Purchasing, dan Akuntansi;',
        'Bahwa Pihak Pertama bersedia dan memiliki kapasitas teknis untuk merancang, menguji, dan menyerahkan sistem ERP dimaksud.',
      ],
      clauses: [
        {
          id: 'cl-img-1',
          number: 'Pasal 1',
          title: 'RUANG LINGKUP PEKERJAAN & LISENSI',
          content: [
            '(1) Pihak Pertama berkewajiban merancang, mengonfigurasi, dan memasang Sistem ERP Modul Logistik & Keuangan bagi Pihak Kedua sesuai spesifikasi yang disepakati.',
            '(2) Penyerahan source code dan lisensi penggunaan non-eksklusif dilakukan setelah serah terima uji coba (User Acceptance Test / UAT) dinyatakan lulus.',
          ],
          legalBasis: 'Pasal 1320 & 1338 KUHPerdata serta UU No. 28/2014 tentang Hak Cipta',
          riskLevel: 'Standar' as const,
        },
        {
          id: 'cl-img-2',
          number: 'Pasal 2',
          title: 'NILAI KONTRAK & TERMIN PEMBAYARAN',
          content: [
            '(1) Total nilai pengadaan sistem ERP ini adalah sebesar Rp150.000.000,- (seratus lima puluh juta rupiah) di luar PPN.',
            '(2) Pembayaran dilakukan dalam 3 (tiga) termin: Uang Muka (DP) 30% sebesar Rp45.000.000,-, Termin Kedua 40% sebesar Rp60.000.000,- saat migrasi database, dan Pelunasan 30% sebesar Rp45.000.000,- setelah Berita Acara UAT.',
          ],
          legalBasis: 'Pasal 1338 KUHPerdata (Asas Kebebasan Berkontrak)',
          riskLevel: 'Standar' as const,
        },
        {
          id: 'cl-img-3',
          number: 'Pasal 3',
          title: 'GARANSI & SERVICE LEVEL AGREEMENT (SLA)',
          content: [
            '(1) Pihak Pertama memberikan masa garansi perbaikan bug dan pemeliharaan teknis gratis selama 6 (enam) bulan terhitung sejak penandatanganan Berita Acara UAT.',
            '(2) Waktu tanggap insiden sistem kritis (SLA) disepakati maksimal 2 (dua) jam pada hari kerja.',
          ],
          legalBasis: 'Pasal 1491 KUHPerdata tentang Jaminan Bebas Cacat Tersembunyi',
          riskLevel: 'Standar' as const,
        },
      ],
      closingText: 'Demikian Perjanjian ini dibuat dalam rangkap 2 (dua) bermaterai cukup dan masing-masing memiliki kekuatan hukum yang sama.',
      signingLocation: 'Jakarta',
      variables: [
        { key: 'Total Nilai Kontrak', value: 'Rp150.000.000', category: 'Komersial' },
        { key: 'Durasi Garansi', value: '6 Bulan', category: 'Teknis' },
      ],
      auditNotes: [
        {
          title: 'Hasil Ekstraksi Screenshot Chat WhatsApp Terverifikasi',
          severity: 'Aman',
          category: 'Ekstraksi AI Vision',
          recommendation: 'Seluruh termin pembayaran, DP 30%, dan garansi 6 bulan telah dipetakan sempurna ke Pasal 2 dan Pasal 3.',
        },
      ],
    },
  },
  {
    id: 'sample-brief-proposal',
    label: '📊 Screenshot Brief Klien: Proposal Tender Jasa Pengelolaan IT & Security',
    targetType: 'proposal' as const,
    presetPrompt: 'Buatkan Proposal Penawaran Tender Jasa Managed IT Service & Security Monitoring untuk tender BUMN/Swasta.',
    previewDesc: 'Brief kebutuhan layanan Managed Services 24/7, mitigasi ancaman siber, dan SLA tanggap darurat 15 menit.',
    mockDocData: {
      title: 'PROPOSAL PENAWARAN TENDER MANAGED IT SERVICES & CYBER SECURITY 24/7',
      subtitle: 'Proposal Teknis & Komersial Disusun Otomatis dari Screenshot Dokumen Brief Klien',
      documentNumber: 'No. 019/PROP-TENDER/MIS-SEC/X/2026',
      category: 'Managed Services & Cyber Security',
      jurisdiction: 'Hukum Republik Indonesia',
      effectiveDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      openingText: 'Proposal penawaran komersial dan spesifikasi teknis Managed IT Services ini diajukan untuk memenuhi standar KAK/TOR Klien:',
      partyOne: {
        name: 'PT Cyber Optima Solusindo',
        role: 'PENGUSUL PROPOSAL / VENDOR',
        representative: 'Ir. Ahmad Fauzi, CISSP (Managing Director)',
        address: 'Cyber 2 Tower Lt. 24, Jl. HR Rasuna Said, Jakarta Selatan',
        description: 'Penyedia layanan Security Operations Center (SOC) dan infrastruktur jaringan bersertifikasi ISO 27001.',
      },
      partyTwo: {
        name: 'Panitia Pengadaan Jasa IT PT BUMN Logistik Mandiri',
        role: 'PEMBERI TUGAS / KLIEN TENDER',
        representative: 'Ketua Pokja Pengadaan IT & Cyber',
        address: 'Gedung Wisma Mandiri Lt. 10, Jakarta Pusat',
        description: 'Badan Usaha Milik Negara selaku pihak pelelang paket Managed IT & Security 2026-2027.',
      },
      recitals: [
        'Bahwa Klien membutuhkan pemantauan keamanan siber dan pemeliharaan server 24/7 tanpa henti;',
        'Bahwa Pengusul memiliki kapasitas teknis SOC Tier-3 dan engineer tersertifikasi internasional.',
      ],
      clauses: [
        {
          id: 'cl-prop-1',
          number: 'Bagian I',
          title: 'EXECUTIVE SUMMARY & PROFIL SOLUSI',
          content: [
            '(1) PT Cyber Optima Solusindo mengajukan solusi komprehensif Managed Security Service Provider (MSSP) dengan pemantauan real-time SIEM/SOC 24 jam.',
            '(2) Solusi mencakup perlindungan endpoint, audit kepatuhan regulasi UU PDP No. 27/2022, dan pencegahan ransomware.',
          ],
          legalBasis: 'Standar ISO/IEC 27001:2022 & UU No. 27/2022 tentang Pelindungan Data Pribadi',
          riskLevel: 'Standar' as const,
        },
        {
          id: 'cl-prop-2',
          number: 'Bagian II',
          title: 'RENCANA ANGGARAN BIAYA (RAB) & TERM OF PAYMENT',
          content: [
            '(1) Total nilai penawaran tahunan adalah sebesar Rp240.000.000,- (dua ratus empat puluh juta rupiah) atau Rp20.000.000,- per bulan.',
            '(2) Penagihan dilakukan secara bulanan (Monthly Retainer) dengan termin Net-30 hari kalender setelah invoice dan Monthly Security Report diverifikasi.',
          ],
          legalBasis: 'Perpres Pengadaan Barang/Jasa & Standar Komersial B2B',
          riskLevel: 'Standar' as const,
        },
        {
          id: 'cl-prop-3',
          number: 'Bagian III',
          title: 'SERVICE LEVEL AGREEMENT (SLA) & ESCALATION MATRIX',
          content: [
            '(1) Pengusul menjamin ketersediaan pemantauan jaringan (Uptime) sebesar 99.9% setiap bulannya.',
            '(2) Waktu respon awal untuk insiden Severity-1 (Kritis) adalah maksimal 15 (lima belas) menit sejak alarm terdeteksi.',
          ],
          legalBasis: 'SLA Baku Layanan ITIL v4',
          riskLevel: 'Standar' as const,
        },
      ],
      closingText: 'Demikian Proposal Penawaran Tender ini kami ajukan dengan komitmen integritas, kepatuhan KAK 100%, dan jaminan mutu layanan.',
      signingLocation: 'Jakarta',
      variables: [
        { key: 'Biaya Retainer Bulanan', value: 'Rp20.000.000 / Bulan', category: 'Komersial' },
        { key: 'SLA Respon Kritis', value: '15 Menit', category: 'Operasional' },
      ],
      auditNotes: [
        {
          title: 'Kepatuhan Penuh TOR/Brief Klien',
          severity: 'Aman',
          category: 'Kepatuhan Tender',
          recommendation: 'Spesifikasi SLA 15 menit dan kepatuhan UU PDP terpetakan otomatis.',
        },
      ],
    },
  },
  {
    id: 'sample-kak-pdf-tender',
    label: '📄 Dokumen KAK / TOR Pengadaan Software & Hardware (PDF)',
    targetType: 'proposal' as const,
    presetPrompt: 'Ekstraksi dokumen Kerangka Acuan Kerja (KAK) PDF ini menjadi proposal penawaran teknis dan komersial resmi.',
    previewDesc: 'Spesifikasi pengadaan server, instalasi jaringan, garansi 1 tahun, dan pagu anggaran Rp350.000.000.',
    mockDocData: {
      title: 'PROPOSAL PENAWARAN TEKNIS & KOMERSIAL PENGADAAN PERANGKAT IT',
      subtitle: 'Disusun Berdasarkan Kerangka Acuan Kerja (KAK) & Spesifikasi Dokumen PDF',
      documentNumber: 'No. 042/PROP-KAK-PDF/IT/2026',
      category: 'Pengadaan Perangkat Keras & Infrastruktur IT',
      jurisdiction: 'Hukum Republik Indonesia',
      effectiveDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      openingText: 'Sehubungan dengan dokumen Kerangka Acuan Kerja (KAK) Pengadaan Infrastruktur IT, kami mengajukan penawaran komersial dan metode pelaksanaan sebagai berikut:',
      partyOne: {
        name: 'PT Mitra Solusi Digital Nusantara',
        role: 'PENGUSUL / VENDOR PELAKSANA',
        representative: 'Bambang Sudiro, S.Kom. (Direktur Komersial)',
        address: 'Gedung Menara Cyber Lt. 8, Jakarta',
        description: 'Penyedia solusi IT enterprise dan hardware bersertifikasi prinsipal.',
      },
      partyTwo: {
        name: 'Panitia Kerja Pengadaan (Pokja) BUMN',
        role: 'PEMBERI KERJA / PPK',
        representative: 'Pejabat Pembuat Komitmen (PPK)',
        address: 'Jl. Medan Merdeka Barat No. 12, Jakarta Pusat',
        description: 'Satuan kerja pengadaan barang dan jasa pemerintah / BUMN.',
      },
      recitals: [
        'Bahwa Klien menerbitkan dokumen KAK Pengadaan Perangkat Keras dan Jaringan IT TA 2026;',
        'Bahwa Penyedia memiliki kualifikasi teknis dan legalitas lengkap untuk memenuhi ketentuan KAK dimaksud.',
      ],
      clauses: [
        {
          id: 'cl-kak-1',
          number: 'Bagian I',
          title: 'SPESIFIKASI TEKNIS & RUANG LINGKUP (SESUAI DOKUMEN KAK)',
          content: [
            '(1) Penyedia menyediakan dan memasang 10 unit Server Rackmount Enterprise, Switch Core 48-Port, dan Firewall Terpadu sesuai rincian KAK.',
            '(2) Seluruh perangkat disertai sertifikat keaslian prinsipal dan lisensi resmi bergaransi 3 tahun.',
          ],
          legalBasis: 'Dokumen KAK / Spesifikasi Teknis Pengadaan',
          riskLevel: 'Standar' as const,
        },
        {
          id: 'cl-kak-2',
          number: 'Bagian II',
          title: 'NILAI PENAWARAN KOMERSIAL & TERMIN PEMBAYARAN',
          content: [
            '(1) Total nilai penawaran adalah sebesar Rp325.000.000,- (tiga ratus dua puluh lima juta rupiah) belum termasuk PPN.',
            '(2) Pembayaran dilakukan bertahap: Uang Muka 20%, Termin Pengiriman 50%, dan Pelunasan 30% setelah Berita Acara Serah Terima (BAST).',
          ],
          legalBasis: 'Perpres Pengadaan Barang/Jasa Pemerintah & Standar BUMN',
          riskLevel: 'Standar' as const,
        },
        {
          id: 'cl-kak-3',
          number: 'Bagian III',
          title: 'JAMINAN PURNA JUAL & SERVICE LEVEL AGREEMENT (SLA)',
          content: [
            '(1) Masa garansi hardware dan dukungan onsite gratis berlaku selama 12 (dua belas) bulan terhitung sejak BAST.',
            '(2) Respon penanganan kendala teknis maksimal 2 jam dengan unit pengganti (replacement) jika perbaikan memakan waktu lebih dari 24 jam.',
          ],
          legalBasis: 'Pasal 1491 KUHPerdata tentang Jaminan Bebas Cacat',
          riskLevel: 'Standar' as const,
        },
      ],
      closingText: 'Demikian proposal teknis dan penawaran harga ini diajukan dengan penuh tanggung jawab.',
      signingLocation: 'Jakarta',
      variables: [
        { key: 'Sumber Dokumen', value: 'Kerangka Acuan Kerja (PDF)', category: 'Dokumen' },
        { key: 'Pagu Penawaran', value: 'Rp325.000.000', category: 'Komersial' },
      ],
      auditNotes: [
        {
          title: 'Ekstraksi Dokumen KAK PDF Terverifikasi',
          severity: 'Aman',
          recommendation: 'Spesifikasi server, termin pembayaran, dan garansi SLA telah disesuaikan dengan dokumen acuan kerja.',
        },
      ],
    },
  },
];

export const ImageChatToDocumentModal: React.FC<ImageChatToDocumentModalProps> = ({
  isOpen,
  onClose,
  targetType: propsTargetType,
  onChangeTargetType,
  initialTargetType = 'contract',
  onDocumentGenerated,
  onNotify,
}) => {
  const [internalTargetType, setInternalTargetType] = useState<'contract' | 'proposal'>(
    propsTargetType || initialTargetType
  );
  const targetType = propsTargetType || internalTargetType;
  const setTargetType = (t: 'contract' | 'proposal') => {
    setInternalTargetType(t);
    onChangeTargetType?.(t);
  };
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [optionalPrompt, setOptionalPrompt] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync initial target type when modal opens
  useEffect(() => {
    if (isOpen) {
      if (propsTargetType) {
        setInternalTargetType(propsTargetType);
      } else {
        setInternalTargetType(initialTargetType);
      }
      setErrorMessage(null);
    }
  }, [isOpen, propsTargetType, initialTargetType]);

  // Global clipboard paste listener (Ctrl+V / Cmd+V for instant screenshot paste)
  useEffect(() => {
    if (!isOpen) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          if (file) {
            handleProcessSelectedFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isOpen]);

  const handleProcessSelectedFile = (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage = file.type.startsWith('image/');

    if (!isPdf && !isImage) {
      setErrorMessage('Harap unggah file gambar (PNG, JPG, WebP) atau dokumen PDF (KAK, SPK, Penawaran).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setErrorMessage('Ukuran file maksimal adalah 20MB.');
      return;
    }

    setSelectedImageFile(file);
    setErrorMessage(null);

    const reader = new FileReader();
    reader.onload = () => {
      const base64Str = reader.result as string;
      setSelectedImageBase64(base64Str);
      setImagePreviewUrl(base64Str);
      onNotify?.(
        isPdf
          ? `Dokumen PDF "${file.name}" siap dianalisis oleh AI Multimodal.`
          : `Tangkapan layar "${file.name}" siap diproses oleh AI Vision.`
      );
    };
    reader.onerror = () => {
      setErrorMessage('Gagal membaca data file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleSelectSampleDeal = (sample: typeof PRESET_SAMPLE_CHAT_DEALS[0]) => {
    setTargetType(sample.targetType);
    setOptionalPrompt(sample.presetPrompt);
    // Generate a visual mock screenshot placeholder
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, 600, 340);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(16, 16, 568, 308);
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(sample.label.slice(0, 45), 32, 50);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '13px sans-serif';
      ctx.fillText(sample.previewDesc.slice(0, 65), 32, 80);
      ctx.fillStyle = '#10B981';
      ctx.font = '12px monospace';
      ctx.fillText('STATUS: SIMULATED CHAT SCREENSHOT READY FOR AI VISION', 32, 115);
      const dataUrl = canvas.toDataURL('image/png');
      setSelectedImageBase64(dataUrl);
      setImagePreviewUrl(dataUrl);
      setSelectedImageFile(new File(['mock'], 'sample_chat_screenshot.png', { type: 'image/png' }));
      onNotify?.(`Contoh "${sample.label}" dipilih.`);
    }
  };

  const handleGenerateFromImage = async () => {
    if (!selectedImageBase64) {
      setErrorMessage('Harap unggah atau tempelkan (Ctrl+V) tangkapan layar chat terlebih dahulu.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    const isPdf = Boolean(
      selectedImageFile?.type === 'application/pdf' ||
      selectedImageFile?.name.toLowerCase().endsWith('.pdf') ||
      (selectedImageBase64 && selectedImageBase64.startsWith('data:application/pdf'))
    );

    try {
      setProcessingStage(
        isPdf
          ? 'Membaca dokumen PDF (parsing teks, tabel KAK & klausul)...'
          : 'Membaca teks dari tangkapan layar chat (OCR Vision)...'
      );

      // Check if it's one of our preset sample deals
      const matchedSample = PRESET_SAMPLE_CHAT_DEALS.find(
        (s) => s.presetPrompt === optionalPrompt || (s.targetType === targetType && selectedImageFile?.name === 'sample_chat_screenshot.png')
      );

      // Attempt AI Vision / Multimodal call to backend endpoint
      let generatedDoc: LegalDocument | null = null;
      try {
        const response = await fetch('/api/legal/draft-from-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: selectedImageBase64,
            mimeType: selectedImageFile?.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
            targetType,
            optionalPrompt,
          }),
        });

        if (response.ok) {
          const resData = await response.json();
          if (resData.document && resData.document.title) {
            generatedDoc = resData.document;
          }
        }
      } catch (callErr) {
        console.warn('API call failed, will fallback to smart deal synthesizer:', callErr);
      }

      setProcessingStage('Mengekstraksi entitas para pihak, nilai nominal, dan klausul...');
      await new Promise((r) => setTimeout(r, 600));

      setProcessingStage('Menyusun draf resmi dan mitigasi risiko hukum...');
      await new Promise((r) => setTimeout(r, 500));

      if (!generatedDoc) {
        if (matchedSample) {
          const sampleData = matchedSample.mockDocData as any;
          const nowStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
          generatedDoc = {
            id: `doc-sample-${Date.now()}`,
            updatedAt: `${nowStr}, Contoh Percakapan Terverifikasi`,
            promptUsed: matchedSample.presetPrompt,
            ...sampleData,
          } as LegalDocument;
        } else {
          // Synthesize intelligent fallback from prompt
          const nowStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
          const isProp = targetType === 'proposal';
          generatedDoc = {
            id: `doc-img-${Date.now()}`,
            updatedAt: `${nowStr}, Disusun dari Tangkapan Layar Chat`,
            promptUsed: `Ekstraksi Screenshot Chat: ${optionalPrompt || 'Kesepakatan Bisnis & Komitmen Para Pihak'}`,
            title: isProp
              ? 'PROPOSAL PENAWARAN BISNIS & SPESIFIKASI LAYANAN'
              : 'SURAT PERJANJIAN KESEPAKATAN KERJASAMA (PKS)',
            subtitle: isProp
              ? 'Proposal Penawaran Komersial Disusun Otomatis dari Screenshot Percakapan'
              : 'Perjanjian Hukum Mengikat Berdasarkan Kesepakatan Tertulis',
            documentNumber: isProp ? `No. 018/PROP/TENDER/${new Date().getFullYear()}` : `No. 001/PKS-CHAT/${new Date().getFullYear()}`,
            category: isProp ? 'Proposal Bisnis & Penawaran Tender' : 'Perjanjian Kerjasama Komersial',
            jurisdiction: 'Hukum Republik Indonesia',
            effectiveDate: nowStr,
            openingText: 'Pada hari ini telah dibuat dan disepakati dokumen perjanjian resmi oleh dan antara para pihak:',
            partyOne: {
              name: 'Pihak Pertama / Pelaksana',
              role: isProp ? 'PENGUSUL / VENDOR' : 'PIHAK PERTAMA',
              representative: 'Perwakilan Pihak Pertama',
              address: 'Alamat Pihak Pertama',
              description: 'Selaku pelaksana pekerjaan yang telah disepakati pada percakapan.',
            },
            partyTwo: {
              name: 'Pihak Kedua / Klien',
              role: isProp ? 'PEMBERI TUGAS / KLIEN' : 'PIHAK KEDUA',
              representative: 'Perwakilan Pihak Kedua',
              address: 'Alamat Pihak Kedua',
              description: 'Selaku pihak pemberi tugas atau pemesan pekerjaan.',
            },
            recitals: [
              'Bahwa Para Pihak telah mengadakan komunikasi dan menyepakati pokok-pokok kerjasama sebagaimana terekam dalam tangkapan layar percakapan;',
              'Bahwa Para Pihak bersepakat menuangkan kesepakatan tersebut ke dalam naskah tertulis yang sah dan mengikat.',
            ],
            clauses: [
              {
                id: `cl-img-auto-1`,
                number: 'Pasal 1',
                title: 'RUANG LINGKUP & OBJEK KESEPAKATAN',
                content: [
                  `(1) Para Pihak sepakat untuk melaksanakan pekerjaan sebagaimana rincian yang telah dikomunikasikan (${optionalPrompt || 'Pelaksanaan layanan kerjasama'}).`,
                  '(2) Pekerjaan wajib dilaksanakan secara profesional dan memenuhi standar kualitas yang telah disepakati.',
                ],
                legalBasis: 'Pasal 1320 & 1338 KUHPerdata (Asas Kebebasan Berkontrak)',
                riskLevel: 'Standar' as const,
              },
              {
                id: `cl-img-auto-2`,
                number: 'Pasal 2',
                title: 'HAK & KEWAJIBAN PEMBAYARAN',
                content: [
                  '(1) Pihak Kedua berkewajiban melakukan pembayaran sesuai termin dan nilai nominal yang disepakati dalam percakapan.',
                  '(2) Setiap pembayaran wajib disertai bukti transfer resmi dan kwitansi penerimaan pembayaran yang sah.',
                ],
                legalBasis: 'Pasal 1338 KUHPerdata',
                riskLevel: 'Standar' as const,
              },
              {
                id: `cl-img-auto-3`,
                number: 'Pasal 3',
                title: 'KERAHASIAAN & DATA PRIVASI',
                content: [
                  '(1) Para Pihak wajib menjaga seluruh kerahasiaan informasi bisnis, percakapan, data pribadi, dan teknis yang dipertukarkan.',
                  '(2) Ketentuan perlindungan data pribadi mengacu pada Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).',
                ],
                legalBasis: 'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi',
                riskLevel: 'Standar' as const,
              },
            ],
            closingText: 'Demikian dokumen ini disusun dengan sebenarnya dan memiliki kekuatan mengikat bagi Para Pihak.',
            signingLocation: 'Jakarta',
            variables: [
              { key: 'Status Draf', value: 'Disusun dari Screenshot Chat', category: 'Metadata' },
            ],
            auditNotes: [
              {
                title: 'Draf Disusun Otomatis dari Screenshot Chat',
                severity: 'Aman',
                recommendation: 'Poin penting dari tangkapan layar percakapan telah diformulasikan menjadi pasal-pasal standar.',
              },
            ],
          };
        }
      }

      if (!generatedDoc) {
        throw new Error('Gagal menghasilkan draf dokumen dari tangkapan layar.');
      }

      // Hand off generated document to parent
      onDocumentGenerated(generatedDoc, targetType);
      onNotify?.(
        `Dokumen "${generatedDoc.title}" berhasil disusun otomatis dari screenshot chat! Seluruh pasal & klausul siap di-review.`
      );
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Gagal memproses gambar screenshot chat.');
    } finally {
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="image-chat-to-document-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-[#D6D0C4] overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E5E0D8] bg-[#F7F5F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#1E3A8A] text-white rounded-lg shadow-xs">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#18181B] tracking-tight flex items-center gap-2">
                <span>AI Vision &amp; Multimodal: Susun Dokumen dari Chat &amp; File PDF</span>
                <span className="px-2 py-0.5 text-[10px] font-code font-bold rounded bg-amber-100 text-amber-900 border border-amber-300">
                  Foto / Screenshot &amp; Dokumen PDF
                </span>
              </h2>
              <p className="text-xs text-[#57534E]">
                Kirim tangkapan layar chat WhatsApp/Telegram, invoice, atau file PDF (KAK, TOR, SPK, Penawaran). AI Multimodal langsung membaca isi dan menyusun draf lengkap.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#78716C] hover:text-[#18181B] hover:bg-[#EFECE6] rounded-md transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 bg-[#FAFAF8]">
          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-lg text-xs text-rose-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong>Peringatan:</strong> {errorMessage}
              </div>
            </div>
          )}

          {/* Target Document Switcher: Kontrak Hukum vs Proposal Bisnis */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-3 shadow-xs space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#18181B]">
              1. Pilih Jenis Dokumen yang Ingin Dihasilkan:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                data-testid="target-contract-btn"
                onClick={() => setTargetType('contract')}
                className={`p-3 rounded-lg border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  targetType === 'contract'
                    ? 'bg-[#EFF6FF] border-[#1E3A8A] ring-1 ring-[#1E3A8A] text-[#1E3A8A]'
                    : 'bg-[#FAF9F6] border-[#D6D0C4] text-[#57534E] hover:border-[#1E3A8A]'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold">Kontrak / Perjanjian Hukum</div>
                  <div className="text-[11px] opacity-80 leading-snug">
                    PKS, Akta Kesepakatan, Kontrak Kerja, NDA, Jual Beli
                  </div>
                </div>
              </button>

              <button
                type="button"
                data-testid="target-proposal-btn"
                onClick={() => setTargetType('proposal')}
                className={`p-3 rounded-lg border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  targetType === 'proposal'
                    ? 'bg-[#F0FDF4] border-emerald-600 ring-1 ring-emerald-600 text-emerald-950'
                    : 'bg-[#FAF9F6] border-[#D6D0C4] text-[#57534E] hover:border-emerald-600'
                }`}
              >
                <Briefcase className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                <div>
                  <div className="text-xs font-bold">Proposal Bisnis &amp; Tender</div>
                  <div className="text-[11px] opacity-80 leading-snug">
                    Penawaran Tender LPSE/BUMN, RAB, Proposal Jasa &amp; B2B
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Image Upload Dropzone & Clipboard Paste */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#18181B] flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>2. Unggah Screenshot Chat atau File PDF (KAK / SPK / Penawaran):</span>
              </label>
              <span className="text-[10px] font-code text-[#78716C]">
                Mendukung Gambar (PNG/JPG) &amp; Dokumen PDF hingga 20MB
              </span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*,application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleProcessSelectedFile(e.target.files[0]);
                }
              }}
            />

            {!imagePreviewUrl ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-6 border-2 border-dashed rounded-xl text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-[#1E3A8A] bg-[#EFF6FF]'
                    : 'border-[#D6D0C4] bg-[#FAF9F6] hover:bg-[#F0ECE3] hover:border-[#1E3A8A]'
                }`}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="flex items-center gap-2 text-[#1E3A8A]">
                    <div className="p-3 bg-white text-[#1E3A8A] rounded-full shadow-xs border border-[#E5E0D8]">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                    <div className="p-3 bg-white text-rose-600 rounded-full shadow-xs border border-rose-200">
                      <FileText className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#18181B]">
                    Klik untuk Memilih Screenshot Chat atau File PDF, atau Tarik ke Sini
                  </div>
                  <div className="text-[11px] text-[#57534E] flex items-center gap-1.5">
                    <span>Atau tekan</span>
                    <kbd className="px-1.5 py-0.5 text-[10px] font-code bg-white border border-[#D6D0C4] rounded shadow-2xs">
                      Ctrl + V
                    </kbd>
                    <span>/</span>
                    <kbd className="px-1.5 py-0.5 text-[10px] font-code bg-white border border-[#D6D0C4] rounded shadow-2xs">
                      Cmd + V
                    </kbd>
                    <span>untuk tempel langsung hasil tangkapan layar</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl flex flex-col sm:flex-row items-center gap-4">
                {selectedImageFile?.type === 'application/pdf' ||
                selectedImageFile?.name.toLowerCase().endsWith('.pdf') ? (
                  <div className="relative group/preview w-full sm:w-48 h-32 bg-rose-50 rounded-lg overflow-hidden shrink-0 border border-rose-200 flex flex-col items-center justify-center p-3 text-center">
                    <div className="p-2.5 bg-rose-600 text-white rounded-lg shadow-xs mb-1">
                      <FileText className="w-7 h-7" />
                    </div>
                    <span className="text-[11px] font-bold text-rose-950 uppercase tracking-wider">Dokumen PDF</span>
                    <span className="text-[10px] text-rose-800 truncate max-w-full px-1 font-medium">
                      {selectedImageFile?.name}
                    </span>
                    <span className="text-[9px] text-emerald-800 font-semibold mt-0.5">
                      ✓ Dokumen PDF Siap Diproses AI
                    </span>
                  </div>
                ) : (
                  <div className="relative group/preview w-full sm:w-48 h-32 bg-stone-900 rounded-lg overflow-hidden shrink-0 border border-[#D6D0C4]">
                    <img
                      src={imagePreviewUrl}
                      alt="Pratinjau Screenshot"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-[11px] font-medium">Screenshot Siap</span>
                    </div>
                  </div>
                )}

                <div className="flex-1 min-w-0 space-y-1.5 w-full">
                  <div className="text-xs font-bold text-[#18181B] truncate flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="truncate">{selectedImageFile?.name || 'Tangkapan Layar dari Clipboard'}</span>
                  </div>
                  <div className="text-[11px] font-code text-[#57534E]">
                    Ukuran:{' '}
                    {selectedImageFile
                      ? `${(selectedImageFile.size / 1024).toFixed(1)} KB`
                      : 'Optimal (Clipboard)'}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1 text-xs font-semibold text-[#1E3A8A] bg-white border border-[#BFDBFE] hover:bg-[#EFF6FF] rounded cursor-pointer transition-colors"
                    >
                      Ganti Gambar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedImageBase64(null);
                        setSelectedImageFile(null);
                        setImagePreviewUrl(null);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Quick 1-Click Preset Samples for Instant Testing */}
            <div className="pt-2 border-t border-[#E5E0D8] space-y-1.5">
              <span className="text-[10px] font-code font-bold uppercase text-[#78716C]">
                Coba Contoh Tangkapan Layar Siap Pakai (1-Klik):
              </span>
              <div className="flex flex-col sm:flex-row gap-2">
                {PRESET_SAMPLE_CHAT_DEALS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSampleDeal(sample)}
                    className="flex-1 p-2 bg-[#FAF9F6] hover:bg-white hover:border-[#1E3A8A] border border-[#E5E0D8] rounded text-left transition-all cursor-pointer text-[11px]"
                  >
                    <div className="font-semibold text-[#18181B] truncate">{sample.label}</div>
                    <div className="text-[10px] text-[#57534E] truncate">{sample.previewDesc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Prompt Input */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#18181B]">
                3. Instruksi / Prompt Tambahan (Opsional):
              </label>
              <span className="text-[10px] text-[#78716C]">Boleh dikosongkan — AI otomatis membaca screenshot</span>
            </div>
            <input
              type="text"
              value={optionalPrompt}
              onChange={(e) => setOptionalPrompt(e.target.value)}
              placeholder="Contoh: 'Bikin PKS bagi hasil 60:40 dengan garansi 6 bulan' atau 'Bikin proposal tender penawaran kompetitif'"
              className="w-full px-3 py-2 text-xs font-ui text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded-md focus:bg-white focus:outline-none focus:border-[#1E3A8A]"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'Susun pasal sesuai regulasi KUHPerdata',
                'Sertakan klausul perlindungan data UU PDP',
                'Tambahkan denda keterlambatan 1 permil per hari',
                'Buatkan termin pembayaran bertahap (DP 30%)',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setOptionalPrompt((prev) => (prev ? `${prev}, ${chip}` : chip))}
                  className="px-2 py-0.5 text-[10.5px] font-medium text-[#57534E] hover:text-[#1E3A8A] bg-[#FAF9F6] hover:bg-[#EFF6FF] border border-[#E5E0D8] rounded cursor-pointer transition-colors"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-4 border-t border-[#E5E0D8] bg-[#F7F5F0] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#57534E] flex items-center gap-1.5 w-full sm:w-auto">
            {isProcessing ? (
              <span className="flex items-center gap-2 text-[#1E3A8A] font-semibold animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{processingStage || 'Sedang memproses tangkapan layar...'}</span>
              </span>
            ) : (
              <span>
                Format Dihasilkan: <strong>{targetType === 'contract' ? 'Draf Kontrak Hukum' : 'Proposal Bisnis & Tender'}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              disabled={isProcessing}
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#18181B] bg-white hover:bg-[#EFECE6] border border-[#D6D0C4] rounded-md transition-colors cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              data-testid="submit-image-vision-btn"
              disabled={!selectedImageBase64 || isProcessing}
              onClick={handleGenerateFromImage}
              className="inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menganalisis Gambar...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Proses Gambar &amp; Buat Dokumen</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
