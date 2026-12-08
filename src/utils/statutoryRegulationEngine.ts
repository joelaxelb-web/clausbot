import {
  DetailedRegulationSearchAnalysis,
  StatutoryRegulationItem,
  PracticalComplianceStep,
  MandatoryDocumentRequirement,
  LegalRiskSanction,
  ReadyContractClauseRecommendation,
  RegulationSearchResult,
} from '../types/legal';

/**
 * Advanced Indonesian Statutory & Regulatory Intelligence Knowledge Engine
 * Provides structured, up-to-date legal hierarchies, verbatim/summarized articles,
 * actionable procedural guides (cara mengurus), mandatory documents, and sanctions.
 */

export function buildPromptRegulationIntelligence(
  query: string,
  documentTitle?: string
): RegulationSearchResult {
  const q = (query || '').trim();
  const qLower = q.toLowerCase();

  const timestamp = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // 0. DOMAIN: KUHP BARU (UU No. 1 Tahun 2023 — Berlaku Penuh Mulai Januari 2026)
  if (
    qLower.includes('kuhp') ||
    qLower.includes('1 tahun 2023') ||
    qLower.includes('pidana') ||
    qLower.includes('penipuan') ||
    qLower.includes('penggelapan') ||
    qLower.includes('korporasi pidana')
  ) {
    const analysis: DetailedRegulationSearchAnalysis = {
      scopeCategory: 'Hukum Pidana Nasional — KUHP Baru (Efektif 2026)',
      executiveSummary:
        'Terhitung mulai 2 Januari 2026, Kitab Undang-Undang Hukum Pidana Nasional (UU Nomor 1 Tahun 2023) berlaku penuh menggantikan KUHP kolonial (Wetboek van Strafrecht / UU No. 1 Tahun 1946). KUHP Baru mengatur tegas pertanggungjawaban pidana korporasi (Pasal 45-50), pemalsuan surat/elektronik, penipuan, penggelapan, serta pidana kerja sosial dan denda berkategori.',
      regulations: [
        {
          hierarchy: 'Undang-Undang (UU)',
          nameNumber: 'UU No. 1 Tahun 2023',
          year: '2023 (Berlaku Penuh 2 Jan 2026)',
          title: 'Kitab Undang-Undang Hukum Pidana (KUHP Nasional)',
          authority: 'Pemerintah & DPR Republik Indonesia',
          status: 'Berlaku Efektif 2026 (Menggantikan KUHP Lama)',
          articles: [
            {
              pasal: 'Pasal 45 s.d. Pasal 50',
              ayat: 'Korporasi merupakan subjek Tindak Pidana beserta pertanggungjawaban pengurus atau pemegang kendali.',
              content:
                'Mengatur bahwa tindak pidana oleh korporasi dapat dimintakan pertanggungjawaban kepada korporasi dan/atau pengurusnya yang memberi perintah atau melakukan pembiaran.',
              explanation:
                'Perusahaan maupun direksi tidak lagi kebal dari penuntutan pidana apabila kontrak atau transaksi digunakan untuk pelanggaran hukum.',
              relevance: 'Dasar kepatuhan tata kelola korporasi & klausul anti-fraud.',
            },
            {
              pasal: 'Pasal 486 & Pasal 492',
              ayat: 'Tindak Pidana Penggelapan dan Penipuan dalam KUHP Baru (menggantikan Pasal 372 & 378 KUHP Lama).',
              content:
                'Mengatur ancaman pidana penjara dan kategori denda terhadap penguasaan melawan hukum barang/aset milik orang lain serta penipuan dengan tipu muslihat atau rangkaian kebohongan.',
              explanation:
                'Dalam kontrak atau somasi modern mulai 2026, rujukan pasal pidana harus memakai penomoran KUHP Baru (UU No. 1/2023).',
              relevance: 'Penanganan penggelapan aset sewa, proyek, atau penipuan komersial.',
            },
          ],
        },
      ],
      practicalSteps: [
        {
          stepNumber: 1,
          title: 'Audit & Perbarui Seluruh Rujukan KUHP Lama ke UU No. 1/2023',
          portalOrAgency: 'JDIH Kementerian Hukum RI (peraturan.go.id)',
          description:
            'Pastikan dokumen kontrak, SOP anti-fraud, dan surat somasi tidak lagi menyebut Wetboek van Strafrecht atau penomoran pasal KUHP lama secara tunggal.',
          estimatedTime: 'Segera (Efektif Jan 2026)',
          estimatedCost: 'Mandiri',
          tipsOrWarning: 'Gunakan rujukan UU No. 1 Tahun 2023 agar posisi hukum tetap mutakhir.',
        },
      ],
      mandatoryDocuments: [
        {
          documentName: 'Klausul Anti-Fraud & Kepatuhan Hukum Pidana Korporasi',
          issuedBy: 'Internal Legal / Konsultan Hukum',
          purpose: 'Mitigasi risiko pidana korporasi sesuai Pasal 45-50 UU No. 1/2023.',
          isRequired: true,
          category: 'Tata Kelola Korporasi',
        },
      ],
      legalRisksAndSanctions: [
        {
          riskType: 'Pidana Korporasi, Pencabutan Izin Usaha & Denda Kategori Tinggi',
          legalBasis: 'Pasal 45-50 & Pasal 118-124 UU No. 1 Tahun 2023',
          description:
            'Korporasi yang terbukti melakukan tindak pidana dapat dikenakan pidana denda maksimal, pembayaran ganti rugi, hingga pencabutan izin usaha.',
          severity: 'Kritis',
        },
      ],
      contractClauseRecommendation: {
        title: 'KEPATUHAN ANTI-FRAUD & PERTANGGUNGJAWABAN PIDANA (UU NO. 1/2023)',
        legalBasis: 'UU No. 1 Tahun 2023 tentang KUHP (Berlaku Efektif 2026)',
        content: [
          '(1) Para Pihak menjamin pelaksanaan Perjanjian ini bebas dari praktik penipuan, penggelapan, pemalsuan dokumen, dan tindak pidana korporasi sesuai Undang-Undang Nomor 1 Tahun 2023 tentang Kitab Undang-Undang Hukum Pidana.',
        ],
      },
    };

    return {
      query: q,
      answer: `**KUHP Nasional Terbaru (UU No. 1 Tahun 2023)** berlaku penuh sejak **2 Januari 2026** menggantikan KUHP lama.\n\n1. **Subjek Korporasi (Pasal 45-50)**: Korporasi dan pengurusnya dapat dimintai pertanggungjawaban pidana.\n2. **Penggelapan & Penipuan**: Kini diatur di Pasal 486 & Pasal 492 UU No. 1/2023.`,
      sources: [
        {
          title: 'UU No. 1 Tahun 2023 tentang KUHP — JDIH BPK RI',
          uri: 'https://peraturan.bpk.go.id/Details/234935/uu-no-1-tahun-2023',
        },
        {
          title: 'Portal Resmi Peraturan Perundang-undangan Kemenkum RI',
          uri: 'https://peraturan.go.id',
        },
      ],
      timestamp,
      structuredAnalysis: analysis,
    };
  }

  // 1. DOMAIN: EKSPOR & PERDAGANGAN LUAR NEGERI (User's specific example)
  if (
    qLower.includes('ekspor') ||
    qLower.includes('export') ||
    qLower.includes('luar negri') ||
    qLower.includes('luar negeri') ||
    qLower.includes('bea cukai') ||
    qLower.includes('peb') ||
    qLower.includes('lartas') ||
    qLower.includes('incoterm')
  ) {
    const analysis: DetailedRegulationSearchAnalysis = {
      scopeCategory: 'Perdagangan Luar Negeri, Ekspor & Kepabeanan RI',
      executiveSummary:
        'Ekspor produk dari Indonesia keluar negeri diatur secara terpadu melalui Undang-Undang Perdagangan (UU No. 7/2014 jo. UU Cipta Kerja No. 6/2023), PP No. 29/2021, Permendag No. 22/2023 jo. Permendag No. 23/2023, serta UU Kepabeanan No. 17/2006. Pelaku usaha wajib memiliki legalitas NIB OSS RBA (berfungsi sekaligus sebagai Angka Pengenal Impor/Ekspor dan Hak Akses Kepabeanan), memastikan barang tidak termasuk daftar Lartas (Larangan & Pembatasan), mendaftarkan Pemberitahuan Ekspor Barang (PEB) ke Bea Cukai via CEISA 4.0, serta menerbitkan Surat Keterangan Asal (SKA) via e-SKA Kemendag agar buyer mendapatkan pembebasan bea masuk.',
      regulations: [
        {
          hierarchy: 'Undang-Undang (UU)',
          nameNumber: 'UU No. 7 Tahun 2014 jo. UU No. 6 Tahun 2023',
          year: '2023',
          title: 'Undang-Undang tentang Perdagangan (Pasca UU Cipta Kerja)',
          authority: 'Kementerian Perdagangan & Pemerintah RI',
          status: 'Berlaku (Terupdate Cipta Kerja)',
          articles: [
            {
              pasal: 'Pasal 35 ayat (1) & (2)',
              ayat: '(1) Pemerintah mengatur kegiatan Perdagangan Luar Negeri melalui standardisasi dan kebijakan perizinan berusaha. (2) Setiap Eksportir wajib memenuhi perizinan berusaha dan standar mutu yang ditetapkan.',
              content:
                'Menegaskan kewajiban setiap eksportir memiliki perizinan berusaha berbasis risiko dari pemerintah pusat serta memenuhi standar mutu produk komoditas ekspor.',
              explanation:
                'Setiap pelaku usaha perorangan maupun badan usaha wajib terdaftar secara resmi sebelum dapat melakukan pengiriman barang ke pasar internasional.',
              relevance: 'Dasar hukum utama keharusan memiliki NIB dan izin berusaha ekspor.',
            },
            {
              pasal: 'Pasal 38 & Pasal 42',
              ayat: '(1) Pemerintah mengendalikan ekspor dengan membagi barang ke dalam: Barang Bebas Ekspor, Barang Dibatasi Ekspor, dan Barang Dilarang Ekspor.',
              content:
                'Mengatur wewenang pembatasan atau larangan ekspor atas komoditas tertentu demi menjaga pasokan dalam negeri (DMO), ketahanan lingkungan, atau cagar budaya.',
              explanation:
                'Eksportir wajib mengecek status HS Code produknya di portal INSW untuk mengetahui apakah barangnya bebas, dibatasi (perlu izin khusus), atau dilarang.',
              relevance: 'Kepatuhan terhadap kategori barang larangan dan pembatasan (Lartas).',
            },
          ],
        },
        {
          hierarchy: 'Peraturan Pemerintah (PP)',
          nameNumber: 'PP No. 29 Tahun 2021',
          year: '2021',
          title: 'Penyelenggaraan Bidang Perdagangan (Turunan UU Cipta Kerja)',
          authority: 'Pemerintah Republik Indonesia',
          status: 'Berlaku',
          articles: [
            {
              pasal: 'Pasal 38 s.d. Pasal 45',
              ayat: 'Mengatur simplifikasi perizinan ekspor terintegrasi melalui Sistem OSS RBA.',
              content:
                'NIB berlaku sebagai izin dasar ekspor dan otomatis mengintegrasikan hak akses kepabeanan tanpa perlu mendaftar NIK terpisah.',
              explanation:
                'Mempermudah UMKM dan korporasi mengekspor produk cukup menggunakan satu nomor izin tunggal (NIB).',
              relevance: 'Integrasi legalitas perizinan usaha satu pintu.',
            },
            {
              pasal: 'Pasal 56',
              ayat: 'Kewajiban pelaporan realisasi ekspor secara berkala melalui sistem elektronik kementerian.',
              content:
                'Eksportir yang telah mendapatkan izin Persetujuan Ekspor (PE) wajib menyampaikan laporan realisasi secara berkala ke Kemendag.',
              explanation:
                'Kelalaian melapor dapat mengakibatkan pembekuan atau pencabutan izin ekspor.',
              relevance: 'Kepatuhan pasca-ekspor dan audit administrasi perdagangan.',
            },
          ],
        },
        {
          hierarchy: 'Peraturan Menteri Perdagangan (Permendag)',
          nameNumber: 'Permendag No. 22 Tahun 2023 jo. Permendag No. 23 Tahun 2023',
          year: '2023',
          title: 'Kebijakan dan Pengaturan Ekspor Produk Industri, Pangan & Tambang',
          authority: 'Kementerian Perdagangan RI',
          status: 'Berlaku (Regulasi Ekspor Terkini)',
          articles: [
            {
              pasal: 'Pasal 2, 3, & 4',
              ayat: 'Klasifikasi komoditas ekspor dan dokumen pemenuhan persyaratan khusus.',
              content:
                'Menetapkan rincian barang yang memerlukan Eksportir Terdaftar (ET), Persetujuan Ekspor (PE), dan Laporan Surveyor (LS).',
              explanation:
                'Untuk produk bebas ekspor (seperti kerajinan tangan, fashion, olahan makanan umum non-CPO), tidak memerlukan ET/PE, cukup dokumen kepabeanan biasa.',
              relevance: 'Menentukan jenis izin spesifik yang harus diajukan di INATRADE.',
            },
          ],
        },
        {
          hierarchy: 'Undang-Undang (UU)',
          nameNumber: 'UU No. 17 Tahun 2006 jo. UU No. 10 Tahun 1995',
          year: '2006',
          title: 'Undang-Undang tentang Kepabeanan',
          authority: 'Direktorat Jenderal Bea dan Cukai (Kemenkeu)',
          status: 'Berlaku',
          articles: [
            {
              pasal: 'Pasal 7A & Pasal 11A',
              ayat: 'Penyampaian Pemberitahuan Ekspor Barang (PEB) sebelum barang dimuat ke sarana pengangkut.',
              content:
                'Barang yang akan diekspor wajib diberitahukan kepada Pejabat Bea dan Cukai dengan dokumen PEB secara elektronik.',
              explanation:
                'Barang tidak dapat dinaikkan ke kapal atau pesawat kargo tanpa adanya Nota Pelayanan Ekspor (NPE) dari Bea Cukai.',
              relevance: 'Prosedur wajib clearance fisik dan dokumen pabean di pelabuhan/bandara.',
            },
          ],
        },
      ],
      practicalSteps: [
        {
          stepNumber: 1,
          title: 'Legalitas Badan Usaha & Pengurusan NIB Berbasis Risiko',
          portalOrAgency: 'OSS RBA (oss.go.id) - Kementerian Investasi / BKPM',
          description:
            'Pastikan usaha Anda berbadan hukum (PT, CV, atau PT Perorangan) dan memiliki NIB aktif dengan KBLI Perdagangan Besar / Ekspor (misal KBLI 46xxx). NIB saat ini otomatis berfungsi sebagai Angka Pengenal Ekspor (APE) dan Hak Akses Kepabeanan di Ditjen Bea Cukai.',
          estimatedTime: '1 - 2 Hari Kerja',
          estimatedCost: 'Gratis (Rp0 via OSS)',
          tipsOrWarning:
            'Pastikan data NPWP badan/pemilik sudah valid di DJP online dan berstatus Konfirmasi Status Wajib Pajak (KSWP) Valid.',
        },
        {
          stepNumber: 2,
          title: 'Cek Kode HS (Harmonized System 8-Digit) & Regulasi Lartas',
          portalOrAgency: 'Portal INSW (insw.go.id) - Indonesia National Single Window',
          description:
            'Cari HS Code produk Anda pada menu "Indonesia NTR" di situs INSW. Cek apakah produk Anda masuk kategori "Bebas Ekspor", "Dibatasi Ekspor" (memerlukan izin kementerian teknis), atau "Dilarang Ekspor".',
          estimatedTime: '1 Jam (Mandiri online)',
          estimatedCost: 'Gratis',
          tipsOrWarning:
            'Bila salah menentukan HS Code, Anda berisiko terkena denda kepabeanan atau tertahannya kargo di pelabuhan ekspor.',
        },
        {
          stepNumber: 3,
          title: 'Penyusunan Kontrak Dagang & Dokumen Komersial (Sales Contract)',
          portalOrAgency: 'Perusahaan Anda & Buyer Luar Negeri',
          description:
            'Susun Sales Contract / Purchase Order resmi mencantumkan: Deskripsi Barang, Spesifikasi Mutu, Volume, Harga Satuan, Metode Pembayaran (L/C, T/T, atau Escrow), serta Incoterms 2020 (FOB, CIF, atau CFR). Terbitkan Commercial Invoice dan Packing List resmi.',
          estimatedTime: '1 - 3 Hari',
          estimatedCost: 'Sesuai kesepakatan komersial',
          tipsOrWarning:
            'Gunakan Incoterms FOB (Free on Board) jika Anda eksportir pemula agar tanggung jawab biaya kapal & asuransi ditanggung buyer luar negeri.',
        },
        {
          stepNumber: 4,
          title: 'Pengurusan Izin Ekspor Khusus & Rekomendasi (Bila Dibatasi)',
          portalOrAgency: 'INATRADE Kemendag (inatrade.kemendag.go.id) & Badan Karantina/BPOM',
          description:
            'Jika produk Anda masuk daftar barang dibatasi (misal bahan tambang, kayu olahan, produk perikanan, atau hewan/tanaman): ajukan Rekomendasi Teknis dari Karantina/BPOM, lalu ajukan Persetujuan Ekspor (PE) di portal INATRADE Kemendag.',
          estimatedTime: '3 - 7 Hari Kerja (khusus komoditas lartas)',
          estimatedCost: 'Tarif PNBP resmi kementerian',
          tipsOrWarning:
            'Untuk produk bebas ekspor (kerajinan, pakaian, consumer goods umum non-lartas), langkah ini DAPAT DILEWATI langsung ke Langkah 5.',
        },
        {
          stepNumber: 5,
          title: 'Pengajuan Pemberitahuan Ekspor Barang (PEB) ke Bea Cukai',
          portalOrAgency: 'Portal CEISA 4.0 Bea Cukai (ceisa40.beacukai.go.id)',
          description:
            'Ajukan dokumen PEB secara mandiri atau melalui Perusahaan Pengurusan Jasa Kepabeanan (PPJK). Unggah Invoice, Packing List, dan dokumen perizinan. Sistem Bea Cukai akan memverifikasi dokumen secara otomatis.',
          estimatedTime: '1 - 2 Hari Kerja',
          estimatedCost: 'Biaya jasa PPJK (jika pakai agen pabean)',
          tipsOrWarning:
            'Cek apakah komoditas Anda dikenakan Bea Keluar (seperti kelapa sawit, kayu olahan tertentu, konsentrat mineral). Jika ada, bayar via e-Billing bea cukai.',
        },
        {
          stepNumber: 6,
          title: 'Penerbitan Nota Pelayanan Ekspor (NPE) & Pemeriksaan Pabean',
          portalOrAgency: 'Kantor Pengawasan dan Pelayanan Bea dan Cukai (KPPBC)',
          description:
            'Jika data PEB lengkap dan tidak terkena jalur merah (pemeriksaan fisik kargo), Bea Cukai akan menerbitkan Nota Pelayanan Ekspor (NPE). NPE adalah dokumen izin resmi untuk memuat barang ke atas kapal/pesawat.',
          estimatedTime: 'Hitungan jam (jalur hijau) / 1-2 hari (jalur merah)',
          estimatedCost: 'Gratis',
          tipsOrWarning:
            'Pastikan segel kontainer dan kemasan telah sesuai dengan standar ekspor internasional (misal sertifikasi fumigasi ISPM 15 untuk pallet kayu).',
        },
        {
          stepNumber: 7,
          title: 'Pengurusan Surat Keterangan Asal (SKA / Certificate of Origin)',
          portalOrAgency: 'Portal e-SKA Kemendag (e-ska.kemendag.go.id) / IPSKA',
          description:
            'Ajukan SKA secara elektronik setelah kapal berangkat. Dokumen ini membuktikan bahwa barang diproduksi di Indonesia sehingga buyer luar negeri mendapatkan tarif bea masuk 0% atau diskon di negara tujuan (sesuai perjanjian perdagangan bilateral/FTA).',
          estimatedTime: '1 - 2 Hari Kerja',
          estimatedCost: 'Tarif PNBP Kemendag resmi (~Rp25.000,-)',
          tipsOrWarning:
            'Sertakan nomor Bill of Lading (B/L) dan PEB saat mengajukan permohonan SKA.',
        },
        {
          stepNumber: 8,
          title: 'Pengiriman Dokumen Pengapalan & Penerimaan Pembayaran',
          portalOrAgency: 'Bank Devisa & Shipping Line / Freight Forwarder',
          description:
            'Kumpulkan full set dokumen ekspor: Bill of Lading (B/L) / Airway Bill (AWB), Commercial Invoice, Packing List, NPE, SKA (COO), dan Polis Asuransi. Kirimkan dokumen asli ke buyer atau serahkan ke Bank Devisa jika menggunakan metode Letter of Credit (L/C).',
          estimatedTime: 'Sesuai kesepakatan pembayaran (L/C / T/T)',
          estimatedCost: 'Biaya korespondensi bank devisa',
          tipsOrWarning:
            'Wajib memasukkan Devisa Hasil Ekspor (DHE) ke Sistem Keuangan Indonesia sesuai ketentuan Bank Indonesia & PP No. 36/2023.',
        },
      ],
      mandatoryDocuments: [
        {
          documentName: 'Nomor Induk Berusaha (NIB) Berbasis Risiko',
          issuedBy: 'Kementerian Investasi / BKPM (via OSS RBA)',
          purpose: 'Legalitas usaha tunggal, Angka Pengenal Ekspor (APE), dan Hak Akses Kepabeanan Bea Cukai.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
        {
          documentName: 'Nomor Pokok Wajib Pajak (NPWP) & Status KSWP Valid',
          issuedBy: 'Direktorat Jenderal Pajak (DJP)',
          purpose: 'Syarat mutlak validasi perpajakan dan pelaporan transaksi pabean.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
        {
          documentName: 'Commercial Invoice & Packing List',
          issuedBy: 'Eksportir / Perusahaan Sendiri',
          purpose: 'Rincian resmi nilai transaksi, volume kargo, berat kotor/bersih, dan dimensi kemasan.',
          isRequired: true,
          category: 'Dokumen Kepabeanan',
        },
        {
          documentName: 'Pemberitahuan Ekspor Barang (PEB)',
          issuedBy: 'Sistem CEISA 4.0 Bea Cukai',
          purpose: 'Dokumen deklarasi pabean resmi dari eksportir kepada negara atas barang yang akan diekspor.',
          isRequired: true,
          category: 'Dokumen Kepabeanan',
        },
        {
          documentName: 'Nota Pelayanan Ekspor (NPE)',
          issuedBy: 'Kantor Pabean Bea Cukai',
          purpose: 'Surat persetujuan resmi bahwa barang telah disetujui untuk dimuat ke sarana pengangkut pabean.',
          isRequired: true,
          category: 'Dokumen Kepabeanan',
        },
        {
          documentName: 'Bill of Lading (B/L) atau Airway Bill (AWB)',
          issuedBy: 'Shipping Line (Pelayaran) atau Maskapai Kargo Udara',
          purpose: 'Bukti tanda terima barang di atas kapal/pesawat sekaligus dokumen kepemilikan barang.',
          isRequired: true,
          category: 'Dokumen Kepabeanan',
        },
        {
          documentName: 'Surat Keterangan Asal (SKA / Certificate of Origin - Form D/E/AK/dll.)',
          issuedBy: 'Kementerian Perdagangan RI (Instansi Penerbit SKA)',
          purpose: 'Memberikan fasilitas tarif preferensial (bea masuk 0% / rendah) kepada buyer di negara tujuan mitra FTA.',
          isRequired: true,
          category: 'Perizinan Khusus',
        },
        {
          documentName: 'Sertifikat Karantina / Sertifikat Mutu / Halal (Kondisional)',
          issuedBy: 'Badan Karantina Indonesia / BPOM / BPJPH',
          purpose: 'Wajib untuk komoditas pangan, hasil pertanian, perikanan, atau hewan hidup.',
          isRequired: false,
          category: 'Sertifikasi Produk / Mutu',
        },
      ],
      legalRisksAndSanctions: [
        {
          riskType: 'Penyelundupan Ekspor Tanpa PEB / Izin Sah',
          legalBasis: 'Pasal 102A Undang-Undang Kepabeanan No. 17 Tahun 2006',
          description:
            'Setiap orang yang mengekspor barang tanpa menyerahkan pemberitahuan pabean dipidana penjara paling singkat 1 (satu) tahun dan paling lama 10 (sepuluh) tahun serta denda paling sedikit Rp50.000.000,- dan paling banyak Rp5.000.000.000,-.',
          severity: 'Kritis',
        },
        {
          riskType: 'Mengekspor Barang yang Masuk Kategori Dilarang Ekspor',
          legalBasis: 'Pasal 111 & 112 UU Perdagangan No. 7 Tahun 2014 jo. UU Cipta Kerja',
          description:
            'Eksportir yang mengekspor barang yang ditetapkan dilarang diekspor dipidana dengan pidana penjara paling lama 5 (lima) tahun dan/atau pidana denda paling banyak Rp5.000.000.000,- (lima miliar rupiah).',
          severity: 'Kritis',
        },
        {
          riskType: 'Ketidaksesuaian Pemberitahuan Jumlah, Jenis & Nilai Pabean',
          legalBasis: 'Pasal 82 ayat (6) UU Kepabeanan No. 17/2006',
          description:
            'Dikenakan sanksi denda administratif berupa denda minimum 100% hingga maksimum 1000% dari bea keluar yang kurang dibayar, serta pemblokiran hak akses kepabeanan CEISA.',
          severity: 'Tinggi',
        },
        {
          riskType: 'Keterlambatan Memasukkan Devisa Hasil Ekspor (DHE)',
          legalBasis: 'PP No. 36 Tahun 2023 & Peraturan Bank Indonesia',
          description:
            'Kewajiban menempatkan minimal 30% DHE SDA ke dalam Sistem Keuangan Indonesia minimal 3 bulan. Pelanggaran dikenakan sanksi penangguhan layanan ekspor.',
          severity: 'Sedang',
        },
      ],
      contractClauseRecommendation: {
        title: 'KLAUSUL KEPATUHAN REGULASI EKSPOR, KEPABEANAN & ASAS INCOTERMS 2020',
        legalBasis: 'UU No. 7/2014 jo. UU No. 6/2023, UU No. 17/2006 & Incoterms 2020 ICC',
        content: [
          '(1) Para Pihak sepakat bahwa pelaksanaan pengiriman dan penyerahan Produk dalam Perjanjian ini tunduk sepenuhnya pada peraturan perundang-undangan di bidang perdagangan dan kepabeanan Republik Indonesia, termasuk namun tidak terbatas pada UU No. 7 Tahun 2014 jo. UU No. 6 Tahun 2023, PP No. 29 Tahun 2021, dan UU Kepabeanan No. 17 Tahun 2006.',
          '(2) Kecuali ditentukan lain secara tertulis oleh Para Pihak, penyerahan Produk dilaksanakan berdasarkan syarat perdagangan internasional Incoterms 2020 dengan ketentuan Free on Board (FOB) Pelabuhan Muat yang disepakati, di mana Pihak Penjual bertanggung jawab penuh atas pengurusan perizinan ekspor, pengajuan Pemberitahuan Ekspor Barang (PEB), dan clearance kepabeanan ekspor di Indonesia hingga diterbitkannya Nota Pelayanan Ekspor (NPE).',
          '(3) Pihak Pembeli bertanggung jawab sepenuhnya atas pengurusan izin impor, clearance kepabeanan di negara tujuan pelabuhan bongkar, serta penunjukan sarana pengangkut laut/udara dan asuransi pengangkutan.',
          '(4) Pihak Penjual menjamin bahwa seluruh Produk yang diekspor adalah barang yang sah menurut hukum, memenuhi standar mutu komoditas ekspor Indonesia, dan bukan merupakan barang yang dilarang untuk diekspor sebagaimana diatur dalam Permendag No. 22 Tahun 2023 jo. Permendag No. 23 Tahun 2023.',
          '(5) Apabila terjadi keterlambatan pengapalan atau tertahannya kargo akibat kelalaian salah satu Pihak dalam menyediakan dokumen pabean wajib sebagaimana dimaksud dalam Pasal ini, maka Pihak yang lalai wajib mengganti seluruh kerugian langsung (direct damages) dan biaya demurrage yang timbul secara wajar.',
        ],
      },
    };

    const formattedAnswer = `Berikut adalah panduan komprehensif mengenai **Regulasi Ekspor Produk Indonesia ke Luar Negeri**, dasar hukum terupdate, serta **langkah-langkah praktis cara mengurusnya**:

1. **Dasar Hukum Positif & Regulasi Terupdate**
   - **UU No. 7 Tahun 2014 jo. UU No. 6 Tahun 2023 (UU Cipta Kerja)** tentang Perdagangan: Wajib perizinan berusaha berbasis risiko (NIB) dan standardisasi mutu produk.
   - **PP No. 29 Tahun 2021**: Integrasi perizinan ekspor via Sistem OSS RBA di mana NIB berlaku tunggal sebagai Angka Pengenal Ekspor (APE) dan Akses Kepabeanan.
   - **Permendag No. 22/2023 jo. Permendag No. 23/2023**: Mengatur klasifikasi barang: Bebas Ekspor, Dibatasi Ekspor (perlu Eksportir Terdaftar / Persetujuan Ekspor via INATRADE), dan Dilarang Ekspor.
   - **UU No. 17 Tahun 2006 tentang Kepabeanan**: Kewajiban pengajuan Pemberitahuan Ekspor Barang (PEB) sebelum pemuatan barang ke sarana pengangkut.

2. **Ringkasan Alur & Cara Mengurus Langkah demi Langkah**
   1. **Legalitas Usaha**: Miliki badan usaha (PT / CV / PT Perorangan) dan terbitkan **NIB** melalui portal **OSS RBA (oss.go.id)** dengan KBLI Perdagangan Besar/Ekspor.
   2. **Cek HS Code & Lartas**: Cari kode HS 8-digit di portal **INSW (insw.go.id)** untuk memastikan produk Anda bukan barang dilarang ekspor.
   3. **Dokumen Komersial**: Siapkan *Sales Contract*, *Commercial Invoice*, dan *Packing List* dalam bahasa Inggris dan cantumkan Incoterms 2020 (misalnya FOB atau CIF).
   4. **Izin Khusus (Bila Dibatasi)**: Jika produk memerlukan izin teknis (karantina/BPOM/tambang), ajukan perizinan di portal **INATRADE Kemendag (inatrade.kemendag.go.id)**.
   5. **Pengajuan PEB**: Daftarkan dokumen **PEB** di portal **CEISA 4.0 Bea Cukai (ceisa40.beacukai.go.id)** secara mandiri atau via jasa PPJK/Forwarder.
   6. **Penerbitan NPE**: Setelah diverifikasi, Bea Cukai menerbitkan **Nota Pelayanan Ekspor (NPE)** sebagai izin muat barang ke kapal/pesawat.
   7. **Surat Keterangan Asal (SKA / COO)**: Ajukan SKA melalui portal **e-ska.kemendag.go.id** agar *buyer* luar negeri mendapatkan fasilitas tarif preferensi (bea masuk 0%).
   8. **Pengapalan & Devisa**: Ambil *Bill of Lading (B/L)* dari agen pelayaran, kirim dokumen ke buyer/bank, dan terima Devisa Hasil Ekspor (DHE).

3. **Dokumen Wajib**: NIB OSS, NPWP aktif, Invoice & Packing List, PEB Bea Cukai, NPE, B/L atau AWB, serta SKA e-SKA Kemendag.`;

    return {
      query: q,
      answer: formattedAnswer,
      sources: [
        {
          title: 'JDIH Kementerian Perdagangan RI — Kebijakan dan Pengaturan Ekspor',
          uri: 'https://jdih.kemendag.go.id',
        },
        {
          title: 'Portal Indonesia National Single Window (INSW) — Cek Tarif HS & Lartas Ekspor',
          uri: 'https://www.insw.go.id',
        },
        {
          title: 'Direktorat Jenderal Bea dan Cukai — Tata Laksana Kepabeanan di Bidang Ekspor',
          uri: 'https://www.beacukai.go.id',
        },
        {
          title: 'Portal OSS RBA — Penerbitan NIB & Hak Akses Kepabeanan Terintegrasi',
          uri: 'https://oss.go.id',
        },
        {
          title: 'Sistem e-SKA Kemendag RI — Penerbitan Surat Keterangan Asal Elektronik',
          uri: 'https://e-ska.kemendag.go.id',
        },
      ],
      timestamp,
      structuredAnalysis: analysis,
    };
  }

  // 2. DOMAIN: PENDIRIAN PT PERORANGAN & PERIZINAN USAHA (Cipta Kerja)
  if (
    qLower.includes('pt perorangan') ||
    qLower.includes('pendirian pt') ||
    qLower.includes('badan usaha') ||
    qLower.includes('bikin pt') ||
    qLower.includes('umkm')
  ) {
    const analysis: DetailedRegulationSearchAnalysis = {
      scopeCategory: 'Hukum Perusahaan & Pendirian PT Perorangan RI',
      executiveSummary:
        'Pendirian Perseroan Perorangan untuk Usaha Mikro dan Kecil (UMK) diatur dalam UU No. 6 Tahun 2023 tentang Cipta Kerja jo. PP No. 8 Tahun 2021 dan Permenkumham No. 21 Tahun 2021. PT Perorangan dapat didirikan oleh 1 orang WNI tanpa akta notaris, memiliki tanggung jawab terbatas terpisah dari harta pribadi, dengan biaya pendaftaran PNBP hanya Rp50.000,- melalui portal AHU Online Kemenkumham.',
      regulations: [
        {
          hierarchy: 'Undang-Undang (UU)',
          nameNumber: 'UU No. 6 Tahun 2023 jo. UU No. 40 Tahun 2007',
          year: '2023',
          title: 'Undang-Undang tentang Cipta Kerja (Klaster Perseroan Terbatas)',
          authority: 'Pemerintah RI & Kemenkumham',
          status: 'Berlaku',
          articles: [
            {
              pasal: 'Pasal 153A s.d. Pasal 153J',
              ayat: 'Perseroan yang memenuhi kriteria UMK dapat didirikan oleh 1 (satu) orang.',
              content:
                'Memberikan status badan hukum resmi kepada perseroan perorangan cukup dengan Surat Pernyataan Pendirian secara elektronik tanpa memerlukan akta notaris.',
              explanation:
                'Memangkas biaya pendirian usaha berbadan hukum bagi pelaku usaha mikro dan kecil.',
              relevance: 'Dasar hukum utama eksistensi PT Perorangan di Indonesia.',
            },
          ],
        },
        {
          hierarchy: 'Peraturan Pemerintah (PP)',
          nameNumber: 'PP No. 8 Tahun 2021',
          year: '2021',
          title: 'Modal Dasar Perseroan Serta Pendaftaran Pendirian, Perubahan, dan Pembubaran Perseroan yang Memenuhi Kriteria Untuk Usaha Mikro dan Kecil',
          authority: 'Pemerintah Republik Indonesia',
          status: 'Berlaku',
          articles: [
            {
              pasal: 'Pasal 3 & Pasal 6',
              ayat: 'Besaran modal dasar ditentukan berdasarkan keputusan pendiri.',
              content:
                'Tidak ada batasan modal minimal Rp50 juta seperti PT biasa. Modal disesuaikan kemampuan pendiri UMK.',
              explanation: 'Sangat fleksibel dan ramah bagi perintis usaha.',
              relevance: 'Ketentuan modal dasar dan pendaftaran online.',
            },
          ],
        },
      ],
      practicalSteps: [
        {
          stepNumber: 1,
          title: 'Pendaftaran Akun & Nama PT di AHU Online',
          portalOrAgency: 'Ditjen AHU Kemenkumham (ptp.ahu.go.id)',
          description:
            'Beli voucher PNBP Rp50.000,- di Simpadhu Kemenkumham, lakukan pengecekan dan pemesanan nama PT Perorangan dengan format "PT [Nama Perusahaan] [Bidang Usaha]".',
          estimatedTime: '30 Menit',
          estimatedCost: 'Rp50.000,- (PNBP resmi)',
          tipsOrWarning: 'Nama PT wajib terdiri dari minimal 3 kata dalam bahasa Indonesia.',
        },
        {
          stepNumber: 2,
          title: 'Pengisian Pernyataan Pendirian & Penerbitan Sertifikat AHU',
          portalOrAgency: 'Portal ptp.ahu.go.id',
          description:
            'Isi data identitas pendiri (KTP, NPWP), alamat domisili, modal disetor, dan KBLI bidang usaha. Sistem akan langsung menerbitkan Sertifikat Pendaftaran Badan Hukum PT Perorangan ber-barcode resmi.',
          estimatedTime: 'Instan (15 menit)',
          estimatedCost: 'Gratis',
          tipsOrWarning: 'Unduh dan cetak Sertifikat AHU serta Pernyataan Pendirian.',
        },
        {
          stepNumber: 3,
          title: 'Pembuatan NPWP Badan Usaha di DJP Online',
          portalOrAgency: 'DJP Online (ereglapor.pajak.go.id)',
          description:
            'Daftarkan NPWP atas nama PT Perorangan menggunakan Sertifikat AHU. NPWP Badan diterbitkan secara elektronik dalam hitungan jam.',
          estimatedTime: '1 Hari Kerja',
          estimatedCost: 'Gratis',
          tipsOrWarning: 'Wajib melakukan aktivasi akun DJP Online untuk pelaporan SPT tahunan.',
        },
        {
          stepNumber: 4,
          title: 'Penerbitan NIB & Perizinan Berusaha di OSS RBA',
          portalOrAgency: 'OSS RBA (oss.go.id)',
          description:
            'Masuk ke portal OSS dengan akun PT Perorangan, masukkan KBLI bidang usaha, dan sistem akan langsung menerbitkan NIB (Nomor Induk Berusaha).',
          estimatedTime: '1 Hari Kerja',
          estimatedCost: 'Gratis',
          tipsOrWarning: 'NIB berlaku seumur hidup selama perusahaan tetap aktif beroperasi.',
        },
        {
          stepNumber: 5,
          title: 'Pembukaan Rekening Bank Atas Nama PT Perorangan',
          portalOrAgency: 'Bank BUMN / Swasta Nasional',
          description:
            'Bawa Sertifikat AHU, Pernyataan Pendirian, NPWP Badan, NIB, dan KTP Direktur ke bank untuk membuka rekening giro bisnis.',
          estimatedTime: '1 Hari Kerja',
          estimatedCost: 'Setoran awal giro sesuai kebijakan bank',
          tipsOrWarning: 'Jangan campur rekening pribadi dengan rekening bisnis perseroan.',
        },
      ],
      mandatoryDocuments: [
        {
          documentName: 'Sertifikat Pendaftaran Pendirian PT Perorangan AHU',
          issuedBy: 'Ditjen AHU Kemenkumham RI',
          purpose: 'Bukti status badan hukum resmi setara akta pendirian notaris.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
        {
          documentName: 'Surat Pernyataan Pendirian PT Perorangan',
          issuedBy: 'Sistem Elektronik AHU Kemenkumham',
          purpose: 'Memuat anggaran dasar, modal, pemegang saham, dan direksi tunggal.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
        {
          documentName: 'NPWP Badan PT Perorangan',
          issuedBy: 'Kantor Pelayanan Pajak / DJP Online',
          purpose: 'Identitas perpajakan badan usaha.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
        {
          documentName: 'NIB (Nomor Induk Berusaha)',
          issuedBy: 'Kementerian Investasi / BKPM via OSS',
          purpose: 'Izin dasar operasional dan legalitas perizinan berusaha.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
      ],
      legalRisksAndSanctions: [
        {
          riskType: 'Kewajiban Menyampaikan Laporan Keuangan Tahunan',
          legalBasis: 'Pasal 153I UU No. 6 Tahun 2023 jo. PP No. 8/2021',
          description:
            'Wajib menyampaikan laporan keuangan secara elektronik di portal AHU paling lambat 6 bulan setelah tahun buku berakhir. Jika lalai dikenakan teguran tertulis, penghentian hak akses, hingga pencabutan status badan hukum.',
          severity: 'Tinggi',
        },
        {
          riskType: 'Melampaui Kriteria Usaha Mikro & Kecil Tanpa Konversi',
          legalBasis: 'Pasal 153E UU No. 6 Tahun 2023',
          description:
            'Jika omzet atau aset perseroan melebihi batas UMK (aset > Rp5 miliar atau omzet > Rp15 miliar), PT Perorangan wajib diubah menjadi PT Persekutuan Modal biasa lewat akta notaris.',
          severity: 'Sedang',
        },
      ],
      contractClauseRecommendation: {
        title: 'KLAUSUL IDENTITAS & KEWENANGAN BERTINDAK PERSEROAN PERORANGAN',
        legalBasis: 'Pasal 153A UU No. 6 Tahun 2023 jo. PP No. 8 Tahun 2021',
        content: [
          '(1) Pihak Pertama menyatakan dan menjamin bahwa Pihak Pertama adalah badan hukum perseroan perorangan yang didirikan secara sah berdasarkan Hukum Republik Indonesia sesuai Sertifikat Pendaftaran Pendirian Kementerian Hukum dan Hak Asasi Manusia Nomor [Nomor AHU] tanggal [Tanggal AHU].',
          '(2) Orang yang menandatangani Perjanjian ini bertindak selaku Direktur Tunggal dan Pemegang Saham Tunggal yang memiliki kewenangan penuh mewakili perseroan tanpa memerlukan persetujuan pihak lain.',
        ],
      },
    };

    return {
      query: q,
      answer: `Berikut adalah ringkasan regulasi dan cara mengurus **Pendirian PT Perorangan**:
1. **Dasar Hukum**: UU Cipta Kerja No. 6/2023 jo. PP No. 8/2021. PT Perorangan sah berbadan hukum, didirikan oleh 1 orang tanpa akta notaris, dengan biaya PNBP hanya Rp50.000,-.
2. **Langkah Pengurusan**:
   - Pesan nama & isi pernyataan pendirian di portal **ptp.ahu.go.id**.
   - Terbitkan Sertifikat AHU Kemenkumham seketika.
   - Buat NPWP Badan online di **ereglapor.pajak.go.id**.
   - Terbitkan NIB secara gratis di portal **oss.go.id**.
   - Buka rekening bank badan usaha.`,
      sources: [
        {
          title: 'Ditjen Administrasi Hukum Umum (AHU) — Pendaftaran Perseroan Perorangan',
          uri: 'https://ptp.ahu.go.id',
        },
        {
          title: 'Portal OSS RBA — Penerbitan Izin Berusaha Berbasis Risiko',
          uri: 'https://oss.go.id',
        },
      ],
      timestamp,
      structuredAnalysis: analysis,
    };
  }

  // 3. DOMAIN: KETENAGAKERJAAN, PKWT, PHK & PESANGON (PP 35/2021)
  if (
    qLower.includes('pkwt') ||
    qLower.includes('phk') ||
    qLower.includes('pesangon') ||
    qLower.includes('ketenagakerjaan') ||
    qLower.includes('35 tahun 2021') ||
    qLower.includes('kompensasi')
  ) {
    const analysis: DetailedRegulationSearchAnalysis = {
      scopeCategory: 'Hukum Ketenagakerjaan, Hubungan Industrial & PHK RI',
      executiveSummary:
        'Ketentuan hubungan kerja PKWT (kontrak), pemutusan hubungan kerja (PHK), perhitungan pesangon, dan uang kompensasi berakhirnya kontrak diatur dalam Peraturan Pemerintah (PP) No. 35 Tahun 2021 sebagai turunan UU No. 13/2003 jo. UU No. 6/2023. Pengusaha wajib membayar uang kompensasi PKWT secara proporsional saat kontrak selesai serta dilarang menerapkan masa percobaan (probation) pada pekerja kontrak.',
      regulations: [
        {
          hierarchy: 'Peraturan Pemerintah (PP)',
          nameNumber: 'PP No. 35 Tahun 2021',
          year: '2021',
          title: 'Perjanjian Kerja Waktu Tertentu, Alih Daya, Waktu Kerja dan Waktu Istirahat, dan Pemutusan Hubungan Kerja',
          authority: 'Kementerian Ketenagakerjaan RI',
          status: 'Berlaku (Turunan Cipta Kerja)',
          articles: [
            {
              pasal: 'Pasal 15 & Pasal 16',
              ayat: 'Pemberian Uang Kompensasi PKWT kepada Pekerja.',
              content:
                'Pengusaha wajib memberikan uang kompensasi kepada pekerja PKWT yang telah memiliki masa kerja minimal 1 bulan terus-menerus. Rumus: (Masa Kerja / 12) x 1 Bulan Upah.',
              explanation:
                'Kompensasi wajib dibayarkan setiap kali kontrak berakhir atau diperpanjang.',
              relevance: 'Hak normatif karyawan kontrak yang tidak boleh dikesampingkan.',
            },
            {
              pasal: 'Pasal 12 & Pasal 13',
              ayat: 'Larangan masa percobaan pada PKWT.',
              content:
                'Dalam hal disyaratkan masa percobaan kerja, masa percobaan yang disyaratkan tersebut batal demi hukum dan masa kerja tetap dihitung.',
              explanation: 'PKWT tidak boleh memiliki probation.',
              relevance: 'Keabsahan klausul perjanjian kerja waktu tertentu.',
            },
            {
              pasal: 'Pasal 40 s.d. Pasal 59',
              ayat: 'Formula perhitungan Uang Pesangon (UP), Uang Penghargaan Masa Kerja (UPMK), dan Uang Penggantian Hak (UPH) akibat PHK.',
              content:
                'Menetapkan formula pengali pesangon (0.5x, 0.75x, 1x, hingga 2x ketentuan) tergantung alasan PHK (efisiensi, pailit, pelanggaran SP3, pensiun, atau meninggal).',
              explanation: 'Pedoman resmi nominal penyelesaian PHK.',
              relevance: 'Perhitungan hak finansial pekerja saat pemutusan hubungan kerja.',
            },
          ],
        },
      ],
      practicalSteps: [
        {
          stepNumber: 1,
          title: 'Pemberitahuan PHK Secara Tertulis Kepada Pekerja',
          portalOrAgency: 'Internal Perusahaan & Dinas Ketenagakerjaan (Disnaker)',
          description:
            'Pengusaha wajib menyampaikan surat pemberitahuan PHK paling lambat 14 hari kerja sebelum tanggal PHK (atau 7 hari kerja jika dalam masa percobaan PKWTT), memuat alasan dan hak kompensasi.',
          estimatedTime: '14 Hari Kerja sebelumnya',
          estimatedCost: 'Gratis',
          tipsOrWarning: 'Pekerja berhak menolak secara tertulis dalam tempo 7 hari kerja.',
        },
        {
          stepNumber: 2,
          title: 'Perundingan Bipartit (Musyawarah Mufakat)',
          portalOrAgency: 'Ruang Negosiasi Internal Perusahaan',
          description:
            'Jika pekerja menolak PHK, wajib diadakan perundingan bipartit maksimal 30 hari kerja. Buatkan Risalah Bipartit yang ditandatangani kedua belah pihak.',
          estimatedTime: 'Maksimal 30 Hari Kerja',
          estimatedCost: 'Gratis',
          tipsOrWarning: 'Jika sepakat, buat Perjanjian Bersama (PB) dan daftarkan ke PHI.',
        },
        {
          stepNumber: 3,
          title: 'Tripartit Mediasi di Dinas Ketenagakerjaan (Jika Bipartit Gagal)',
          portalOrAgency: 'Suku Dinas / Dinas Tenaga Kerja Kota/Kabupaten',
          description:
            'Salah satu pihak mencatatkan perselisihan ke Disnaker setempat untuk mediasi tripartit bersama mediator hubungan industrial.',
          estimatedTime: '30 Hari Kerja',
          estimatedCost: 'Gratis',
          tipsOrWarning: 'Mediator akan menerbitkan Surat Anjuran resmi.',
        },
        {
          stepNumber: 4,
          title: 'Pencairan Kompensasi & Pendaftaran PB di PHI Pengadilan Negeri',
          portalOrAgency: 'Pengadilan Hubungan Industrial (PHI)',
          description:
            'Pencairan uang pesangon / kompensasi transfer bank dan pendaftaran akta bukti pendaftaran PB di kepaniteraan PHI.',
          estimatedTime: '3 - 5 Hari Kerja',
          estimatedCost: 'Biaya pendaftaran kepaniteraan ringan',
          tipsOrWarning: 'Pendaftaran PB di PHI memberikan kekuatan eksekutorial.',
        },
      ],
      mandatoryDocuments: [
        {
          documentName: 'Surat Pemberitahuan PHK Resmi',
          issuedBy: 'Manajemen / HRD Perusahaan',
          purpose: 'Bukti penyampaian alasan PHK dan tenggat tanggapan pekerja.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
        {
          documentName: 'Perjanjian Bersama (PB) / Risalah Bipartit',
          issuedBy: 'Para Pihak (Pengusaha & Pekerja)',
          purpose: 'Kesepakatan pengakhiran hubungan kerja dan rincian kompensasi.',
          isRequired: true,
          category: 'Legalitas Usaha',
        },
        {
          documentName: 'Bukti Pendaftaran PB dari Pengadilan Hubungan Industrial',
          issuedBy: 'Kepaniteraan PHI pada Pengadilan Negeri Setempat',
          purpose: 'Mencegah gugatan di masa mendatang dan berkekuatan hukum tetap.',
          isRequired: true,
          category: 'Perizinan Khusus',
        },
      ],
      legalRisksAndSanctions: [
        {
          riskType: 'Kelalaian Membayar Uang Kompensasi PKWT',
          legalBasis: 'Pasal 61 PP No. 35 Tahun 2021 jo. UU Cipta Kerja',
          description:
            'Dikenakan sanksi administratif bertahap: teguran tertulis, pembatasan kegiatan usaha, pembekuan sementara izin usaha, hingga penghentian seluruh alat produksi.',
          severity: 'Tinggi',
        },
      ],
      contractClauseRecommendation: {
        title: 'KLAUSUL UANG KOMPENSASI PKWT & PROSEDUR PENGAKHIRAN KERJA',
        legalBasis: 'Pasal 15 & 16 PP No. 35 Tahun 2021',
        content: [
          '(1) Pada saat berakhirnya jangka waktu Perjanjian Kerja Waktu Tertentu (PKWT) ini atau perpanjangannya, Pihak Pertama wajib membayarkan Uang Kompensasi kepada Pihak Kedua sesuai dengan formula perhitungan yang diatur dalam Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021.',
          '(2) Besaran Uang Kompensasi sebagaimana dimaksud pada ayat (1) dihitung berdasarkan masa kerja Pihak Kedua secara proporsional dengan ketentuan: (Masa Kerja / 12) x 1 (satu) bulan Upah Pokok.',
          '(3) Pembayaran Uang Kompensasi diselesaikan paling lambat pada hari kerja terakhir masa berlaku Perjanjian ini melalui transfer ke rekening bank Pihak Kedua.',
        ],
      },
    };

    return {
      query: q,
      answer: `Berikut adalah ringkasan regulasi **Ketenagakerjaan & Kompensasi PKWT/PHK (PP 35/2021)**:
1. **Dasar Hukum**: PP No. 35 Tahun 2021. Pengusaha wajib membayar uang kompensasi PKWT proporsional kepada pekerja kontrak saat masa kerja berakhir.
2. **Larangan**: Dilarang memberlakukan masa percobaan (probation) pada kontrak PKWT (batal demi hukum).
3. **Prosedur PHK**: Surat pemberitahuan 14 hari kerja -> Perundingan Bipartit 30 hari -> Perjanjian Bersama (PB) didaftarkan ke PHI Pengadilan Negeri.`,
      sources: [
        {
          title: 'JDIH Kementerian Ketenagakerjaan RI — PP No. 35 Tahun 2021',
          uri: 'https://jdih.kemnaker.go.id',
        },
      ],
      timestamp,
      structuredAnalysis: analysis,
    };
  }

  // 4. GENERAL / UNIVERSAL FALLBACK FOR OTHER PROMPTS
  const genericAnalysis: DetailedRegulationSearchAnalysis = {
    scopeCategory: 'Kepatuhan Regulasi & Hukum Positif RI',
    executiveSummary: `Berikut adalah telaah hukum atas permintaan: "${q}". Berdasarkan peraturan perundang-undangan di Indonesia (KUHPerdata, UU Cipta Kerja, dan regulasi sektoral terkait), pelaksanaan kegiatan atau perikatan hukum ini tunduk pada asas keabsahan kontrak (Pasal 1320 KUHPerdata), asas Pacta Sunt Servanda (Pasal 1338 KUHPerdata), serta perizinan berusaha berbasis risiko dari kementerian terkait.`,
    regulations: [
      {
        hierarchy: 'Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
        nameNumber: 'Pasal 1320 & Pasal 1338 KUHPerdata',
        year: '1847',
        title: 'Buku III tentang Hukum Perikatan',
        authority: 'Mahkamah Agung RI & Pengadilan Perdata',
        status: 'Berlaku Fundamental',
        articles: [
          {
            pasal: 'Pasal 1320',
            ayat: '4 Syarat Keabsahan Kontrak',
            content:
              'Supaya terjadi persetujuan yang sah, perlu dipenuhi empat syarat: 1. kesepakatan mereka yang mengikatkan dirinya; 2. kecakapan untuk membuat suatu perikatan; 3. suatu pokok persoalan tertentu; 4. suatu sebab yang tidak terlarang.',
            explanation:
              'Syarat 1 & 2 adalah syarat subjektif (dapat dibatalkan), sedangkan syarat 3 & 4 adalah syarat objektif (batal demi hukum jika dilanggar).',
            relevance: 'Menjadi fondasi keabsahan setiap perjanjian bisnis dan komersial di Indonesia.',
          },
          {
            pasal: 'Pasal 1338 ayat (1) & (3)',
            ayat: 'Asas Kebebasan Berkontrak & Itikad Baik',
            content:
              'Semua persetujuan yang dibuat sesuai dengan undang-undang berlaku sebagai undang-undang bagi mereka yang membuatnya dan harus dilaksanakan dengan itikad baik.',
            explanation:
              'Klausul yang telah ditandatangani mengikat layaknya undang-undang bagi kedua pihak.',
            relevance: 'Memberikan kekuatan eksekusi kontraktual bagi para pihak.',
          },
        ],
      },
      {
        hierarchy: 'Undang-Undang (UU)',
        nameNumber: 'UU No. 6 Tahun 2023',
        year: '2023',
        title: 'Undang-Undang tentang Cipta Kerja (Klaster Perizinan Berusaha)',
        authority: 'Kementerian Investasi / BKPM & Kementerian Terkait',
        status: 'Berlaku',
        articles: [
          {
            pasal: 'Pasal 6 s.d. Pasal 12',
            ayat: 'Penyelenggaraan Perizinan Berusaha Berbasis Risiko',
            content:
              'Pengelompokan kegiatan usaha ke dalam risiko Rendah, Menengah Rendah, Menengah Tinggi, dan Tinggi melalui Sistem Pelayanan Perizinan Berusaha Terintegrasi Secara Elektronik (OSS).',
            explanation:
              'Setiap bisnis wajib memiliki Nomor Induk Berusaha (NIB) sesuai klasifikasi KBLI.',
            relevance: 'Kepatuhan operasional legalitas usaha.',
          },
        ],
      },
    ],
    practicalSteps: [
      {
        stepNumber: 1,
        title: 'Identifikasi Klasifikasi Bidang Usaha (KBLI) & Legalitas Dasar',
        portalOrAgency: 'OSS RBA (oss.go.id) - Kementerian Investasi / BKPM',
        description:
          'Verifikasi apakah kegiatan usaha Anda membutuhkan Nomor Induk Berusaha (NIB) standar atau sertifikat standar / izin teknis kementerian.',
        estimatedTime: '1 - 2 Hari',
        estimatedCost: 'Rp0 (Online)',
        tipsOrWarning: 'Pilih KBLI 5 digit yang paling mencerminkan aktivitas utama Anda.',
      },
      {
        stepNumber: 2,
        title: 'Penyusunan Kontrak / Dokumen Hukum Tertulis yang Terperinci',
        portalOrAgency: 'Klausa Studio Legal Workspace',
        description:
          'Tuangkan seluruh hak, kewajiban, tata cara pembayaran, standar prestasi, batasan tanggung jawab, serta klausul penyelesaian sengketa ke dalam draf kontrak formal.',
        estimatedTime: '1 Hari',
        estimatedCost: 'Efisien mandiri',
        tipsOrWarning: 'Sertakan klausul pengesampingan Pasal 1266-1267 KUHPerdata untuk pengakhiran sepihak yang sah saat wanprestasi.',
      },
      {
        stepNumber: 3,
        title: 'Penandatanganan & Pengesahan Dokumen',
        portalOrAgency: 'Para Pihak / Notaris (Jika Akta Otentik Diperlukan)',
        description:
          'Bubuhkan meterai elektronik/tempel Rp10.000,- (sesuai UU Bea Meterai No. 10/2020) pada kolom tanda tangan setiap pihak untuk memenuhi syarat pembuktian perdata.',
        estimatedTime: 'Hari H Penandatanganan',
        estimatedCost: 'Bea Meterai Rp10.000,- per rangkap',
        tipsOrWarning: 'Tanda tangan elektronik bersertifikat (BSrE / Privy / Peruri) memiliki kekuatan pembuktian yang sah di pengadilan.',
      },
    ],
    mandatoryDocuments: [
      {
        documentName: 'Identitas Diri Sah (KTP / Paspor & NPWP)',
        issuedBy: 'Disdukcapil / Ditjen Pajak',
        purpose: 'Memenuhi syarat kecakapan bertindak menurut Pasal 1320 angka 2 KUHPerdata.',
        isRequired: true,
        category: 'Legalitas Usaha',
      },
      {
        documentName: 'Nomor Induk Berusaha (NIB) Berbasis Risiko',
        issuedBy: 'BKPM via Sistem OSS RBA',
        purpose: 'Legalitas izin berusaha terintegrasi.',
        isRequired: true,
        category: 'Legalitas Usaha',
      },
      {
        documentName: 'Perjanjian Tertulis Bermeterai Rp10.000,-',
        issuedBy: 'Para Pihak Pembuat Kontrak',
        purpose: 'Alat bukti utama perikatan yang sah di mata hukum perdata.',
        isRequired: true,
        category: 'Dokumen Kepabeanan',
      },
    ],
    legalRisksAndSanctions: [
      {
        riskType: 'Gugatan Ganti Rugi Akibat Wanprestasi (Cidera Janji)',
        legalBasis: 'Pasal 1243 Kitab Undang-Undang Hukum Perdata',
        description:
          'Penggantian biaya, kerugian, dan bunga karena tidak dipenuhinya suatu perikatan mulai diwajibkan jika debitur tetap lalai setelah diberikan somasi tertulis.',
        severity: 'Tinggi',
      },
      {
        riskType: 'Perjanjian Batal Demi Hukum (Null and Void)',
        legalBasis: 'Pasal 1335 jo. Pasal 1337 KUHPerdata',
        description:
          'Suatu perjanjian yang dibuat tanpa sebab atau dibuat karena suatu sebab yang palsu atau terlarang tidak mempunyai kekuatan hukum sama sekali.',
        severity: 'Kritis',
      },
    ],
    contractClauseRecommendation: {
      title: 'KLAUSUL KEABSAHAN HUKUM, ITIKAD BAIK & PENGAKHIRAN PERJANJIAN',
      legalBasis: 'Pasal 1320, 1338, 1266 & 1267 KUHPerdata',
      content: [
        '(1) Perjanjian ini dibuat dan dilaksanakan berdasarkan asas itikad baik dan kepatuhan terhadap seluruh peraturan perundang-undangan yang berlaku di Republik Indonesia.',
        '(2) Dalam hal salah satu Pihak melakukan kelalaian atau pelanggaran terhadap ketentuan Perjanjian ini (wanprestasi), Pihak yang dirugikan berhak menyampaikan surat peringatan tertulis dengan memberikan waktu perbaikan (cure period) selama 14 (empat belas) hari kalender.',
        '(3) Apabila setelah lewatnya masa perbaikan pelanggaran tidak diselesaikan, Pihak yang dirugikan berhak mengakhiri Perjanjian ini secara sepihak dengan menyampaikan pemberitahuan tertulis, dan Para Pihak dengan tegas sepakat untuk mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 KUHPerdata sepanjang mengenai diperlukannya putusan pengadilan untuk mengakhiri perjanjian.',
      ],
    },
  };

  return {
    query: q,
    answer: `Berikut adalah rujukan hukum dan ketentuan peraturan perundang-undangan di Indonesia terkait **"${q}"**:
1. **Dasar Hukum**: Pasal 1320 & Pasal 1338 KUHPerdata (syarat keabsahan perjanjian & asas Pacta Sunt Servanda) serta UU Cipta Kerja No. 6/2023 terkait perizinan berusaha berbasis risiko.
2. **Tata Cara Pengurusan**:
   - Pastikan legalitas badan usaha dan NIB OSS RBA aktif.
   - Buat kontrak tertulis yang memuat hak, kewajiban, dan klausul mitigasi sanksi yang tegas.
   - Bubuhkan meterai Rp10.000,- sesuai UU Bea Meterai No. 10/2020.`,
    sources: [
      {
        title: `JDIH BPK RI — Database Peraturan Perundang-undangan (${q})`,
        uri: `https://peraturan.bpk.go.id/Search?keywords=${encodeURIComponent(q)}`,
      },
      {
        title: 'Peraturan.go.id — Portal Resmi Ditjen Peraturan Perundang-undangan Kemenkumham',
        uri: 'https://peraturan.go.id',
      },
      {
        title: 'JDIH Kementerian Sekretariat Negara RI',
        uri: 'https://jdih.setneg.go.id',
      },
    ],
    timestamp,
    structuredAnalysis: genericAnalysis,
  };
}
