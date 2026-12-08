// src/utils/legalDomainValidator.ts
var FAMILY_MARRIAGE_BLOCK_REGEX = /uu\s*no\.?\s*1\s*tahun\s*1974|1\s*tahun\s*1974|1\/1974|16\s*tahun\s*2019|hukum\s*perkawinan|undang-undang\s*perkawinan|pasal\s*35\s*uu|pasal\s*36\s*uu|harta\s*bersama|gono[-\s]*gini|pisah\s*harta|persetujuan\s*pasangan|persetujuan\s*suami|persetujuan\s*istri|kompilasi\s*hukum\s*islam|hukum\s*waris|ahli\s*waris\s*keluarga/i;
var CONTRACT_DOMAIN_PROFILES = {
  mna_corporate: {
    domainId: "mna_corporate",
    domainLabel: "Hukum Korporasi, Akuisisi Saham (M&A) & Investasi (UU PT No. 40/2007)",
    shortBadge: "Korporasi & Akuisisi (M&A)",
    description: "Transaksi pengambilalihan saham (akuisisi), Perjanjian Jual Beli Saham Bersyarat (CSPA/SPA), penggabungan (merger), penyertaan modal (SHA), dan tata kelola Perseroan Terbatas.",
    defaultFallbackLegalBasis: "Pasal 55\u201357 & Pasal 125\u2013127 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT) jo. Pasal 1320 & Pasal 1338 KUHPerdata",
    blockedDomainsLabel: [
      "Hukum Perkawinan / Harta Bersama (UU No. 1 Tahun 1974 Pasal 35\u201336)",
      "Hukum Waris & Perdata Keluarga",
      "Perjanjian Sewa Kos/Hunian Pribadi",
      "PKWT Ketenagakerjaan Individual (kecuali retensi karyawan kunci)"
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: "mna-uupt-125-127",
        citation: "Pasal 125, Pasal 126, & Pasal 127 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)",
        shortLabel: "Pasal 125\u2013127 UU PT No. 40/2007 (Prosedur Akuisisi & Kreditur)",
        topic: "Prosedur Pengambilalihan (Akuisisi), Pengumuman Surat Kabar 30 Hari & Perlindungan Kreditur",
        applicability: "Wajib untuk setiap transaksi pengambilalihan kendali saham perseroan, penyusunan Rancangan Akuisisi, pengumuman ringkasan di surat kabar minimal 30 hari sebelum pemanggilan RUPS, dan penyelesaian keberatan kreditur.",
        keywords: /akuisisi|pengambilalihan|125|126|127|kreditur|surat kabar|koran|rancangan|pengumuman|minoritas|uji tuntas|due diligence|syarat pendahuluan|conditions precedent/i,
        sampleClauseAyat: "Pelaksanaan Pengambilalihan (Akuisisi) Saham Perseroan wajib memenuhi tata cara sebagaimana diatur dalam Pasal 125, Pasal 126, dan Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, termasuk kewajiban Direksi mengumumkan ringkasan rancangan pengambilalihan dalam paling sedikit 1 (satu) Surat Kabar selambat-lambatnya 30 (tiga puluh) Hari Kalender sebelum pemanggilan RUPS serta penyelesaian keberatan kreditur."
      },
      {
        id: "mna-uupt-55-57",
        citation: "Pasal 55, Pasal 56, & Pasal 57 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)",
        shortLabel: "Pasal 55\u201357 UU PT No. 40/2007 (Akta Pemindahan Saham & AHU)",
        topic: "Akta Pemindahan Hak atas Saham, Daftar Pemegang Saham (DPS), SABH AHU & Pre-Emptive Right",
        applicability: "Wajib untuk mengatur cara pemindahan hak atas saham melalui Akta Pemindahan Hak, pencatatan dalam Daftar Pemegang Saham (DPS), pemberitahuan ke Menteri Hukum dan HAM RI (AHU) maksimal 30 hari, serta penawaran terlebih dahulu kepada pemegang saham eksisting.",
        keywords: /55|56|57|pemindahan hak|akta pemindahan|daftar pemegang saham|dps|menkumham|kemenkumham|ahu|sabh|pre-emptive|penawaran terlebih dahulu|penyerahan saham|closing|penyelesaian transaksi/i,
        sampleClauseAyat: "Pemindahan hak atas Saham yang Diakuisisi wajib dilakukan dengan Akta Pemindahan Hak atas Saham sesuai Pasal 56 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, dicatatkan dalam Daftar Pemegang Saham (DPS), dan diberitahukan kepada Menteri Hukum dan Hak Asasi Manusia Republik Indonesia melalui Sistem Administrasi Badan Hukum (SABH/AHU) selambat-lambatnya 30 (tiga puluh) Hari Kalender sejak tanggal akta."
      },
      {
        id: "mna-uupt-75-88-89",
        citation: "Pasal 75, Pasal 88, & Pasal 89 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)",
        shortLabel: "Pasal 75, 88 & 89 UU PT No. 40/2007 (Kuorum RUPS Akuisisi)",
        topic: "Kuorum Kehadiran & Persetujuan Rapat Umum Pemegang Saham (RUPS) minimal 3/4 suara sah",
        applicability: "Wajib untuk keabsahan persetujuan korporasi atas transaksi akuisisi, merger, perubahan anggaran dasar, dan susunan Direksi/Dewan Komisaris.",
        keywords: /rups|rapat umum pemegang saham|kuorum|88|89|75|direksi|komisaris|anggaran dasar|persetujuan korporasi/i,
        sampleClauseAyat: "Keabsahan transaksi Pengambilalihan Saham ini mensyaratkan diperolehnya persetujuan Rapat Umum Pemegang Saham (RUPS) Perseroan yang dihadiri dan disetujui oleh paling sedikit 3/4 (tiga perempat) bagian dari jumlah seluruh saham dengan hak suara yang sah sesuai Pasal 89 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas."
      },
      {
        id: "mna-kppu-5-1999",
        citation: "Pasal 28 & Pasal 29 UU No. 5 Tahun 1999 jo. Peraturan Pemerintah No. 57 Tahun 2010 (KPPU)",
        shortLabel: "UU No. 5/1999 & PP No. 57/2010 (Wajib Notifikasi KPPU)",
        topic: "Pengendalian Monopoli & Kewajiban Notifikasi Pengambilalihan Saham ke KPPU (Maksimal 30 Hari Kerja)",
        applicability: "Wajib untuk memastikan transaksi akuisisi tidak menimbulkan praktik monopoli/persaingan usaha tidak sehat dan memenuhi kewajiban pelaporan pasca-akuisisi ke KPPU apabila nilai aset/penjualan melewati ambang batas.",
        keywords: /kppu|monopoli|persaingan usaha|5\s*tahun\s*1999|57\s*tahun\s*2010|notifikasi akuisisi|28|29/i,
        sampleClauseAyat: "Apabila nilai aset dan/atau nilai penjualan gabungan Para Pihak memenuhi ambang batas wajib lapor menurut Pasal 29 Undang-Undang Nomor 5 Tahun 1999 jo. Peraturan Pemerintah Nomor 57 Tahun 2010, Pihak Pengambilalih wajib menyampaikan pemberitahuan tertulis (notifikasi) kepada Komisi Pengawas Persaingan Usaha (KPPU) paling lambat 30 (tiga puluh) Hari Kerja sejak tanggal efektif yuridis pengambilalihan."
      },
      {
        id: "mna-kuhper-1457-1491",
        citation: "Pasal 1320, Pasal 1338, Pasal 1457, & Pasal 1491 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1320, 1338 & 1491 KUHPerdata (Jaminan Saham & Indemnifikasi)",
        topic: "Pernyataan & Jaminan Penjual (Representations & Warranties), Bebas Gadai/Sengketa, & Ganti Rugi (Indemnifikasi)",
        applicability: "Mengatur jaminan kepemilikan sah atas saham (bebas dari gadai, sita, atau beban pihak ketiga) serta kewajiban indemnifikasi penjual atas utang/pajak tersembunyi sebelum Tanggal Penyelesaian (Closing Date).",
        keywords: /1457|1491|pernyataan dan jaminan|representations|warranties|indemnifikasi|ganti rugi|bebas gadai|sita|utang tersembunyi|harga pembelian|pembayaran saham|escrow|earn-out|valuasi/i,
        sampleClauseAyat: "Pihak Penjual menyatakan dan menjamin sesuai Pasal 1491 KUHPerdata bahwa seluruh Saham yang Diakuisisi telah disetor penuh, bebas dari gadai (pand), sita jaminan, atau hak opsi pihak ketiga, serta membebaskan Pihak Pembeli (indemnifikasi) dari segala kewajiban pajak atau sengketa tersembunyi yang timbul sebelum Tanggal Penyelesaian (Closing Date)."
      },
      {
        id: "mna-kuhper-1266-1267",
        citation: "Pasal 1266 & Pasal 1267 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1266 & 1267 KUHPerdata (Pengakhiran CSPA & Long-Stop Date)",
        topic: "Pengakhiran Perjanjian Jual Beli Saham Bersyarat (CSPA) bila Syarat Pendahuluan tidak terpenuhi",
        applicability: "Mengatur hak pengakhiran CSPA tanpa putusan pengadilan apabila Syarat Pendahuluan (Conditions Precedent) tidak terpenuhi hingga tanggal batas akhir (Long-Stop Date).",
        keywords: /1266|1267|pengakhiran|pemutusan|long-stop|batal|syarat batal/i,
        sampleClauseAyat: "Apabila Syarat Pendahuluan (Conditions Precedent) tidak terpenuhi hingga tanggal batas akhir (Long-Stop Date), salah satu Pihak berhak mengakhiri Perjanjian ini melalui pemberitahuan tertulis dengan mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 KUHPerdata."
      },
      {
        id: "mna-pdp-27-2022",
        citation: "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)",
        shortLabel: "UU No. 27 Tahun 2022 (Kerahasiaan Data Room Uji Tuntas)",
        topic: "Kerahasiaan Informasi Uji Tuntas (Due Diligence Data Room) & Pelindungan Data Pribadi",
        applicability: "Mengatur kerahasiaan dokumen korporasi, laporan keuangan, dan data pribadi selama proses Uji Tuntas (Due Diligence) akuisisi.",
        keywords: /27\s*tahun\s*2022|pdp|data pribadi|rahasia|kerahasiaan|nda|data room/i,
        sampleClauseAyat: "Para Pihak wajib menjaga kerahasiaan seluruh informasi keuangan, komersial, dan data pribadi yang dipertukarkan dalam ruang data uji tuntas (Due Diligence Data Room) sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi."
      },
      {
        id: "mna-pajak-7-2021",
        citation: "Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP) & UU No. 10 Tahun 2020 tentang Bea Meterai",
        shortLabel: "UU No. 7 Tahun 2021 (Pajak Pengalihan Saham & Bea Meterai)",
        topic: "Pajak Penghasilan (PPh) atas Pengalihan Saham, Capital Gain, & Bea Meterai Akta",
        applicability: "Mengatur tanggung jawab masing-masing pihak atas PPh pengalihan saham dan bea meterai akta transaksi.",
        keywords: /pajak|pph|ppn|7\s*tahun\s*2021|meterai|10\s*tahun\s*2020|fiskal|biaya transaksi/i,
        sampleClauseAyat: "Pajak Penghasilan (PPh) yang timbul atas keuntungan pengalihan hak atas saham menjadi beban dan tanggung jawab Pihak Penjual, sedangkan biaya akta notaris dan penerimaan negara bukan pajak (PNBP) AHU ditanggung sesuai kesepakatan Para Pihak berdasarkan Undang-Undang Nomor 7 Tahun 2021."
      },
      {
        id: "mna-bani-30-1999",
        citation: "Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa",
        shortLabel: "UU No. 30 Tahun 1999 (Arbitrase BANI Sengketa Akuisisi)",
        topic: "Penyelesaian Sengketa Transaksi Akuisisi & Pemegang Saham melalui BANI / Pengadilan Negeri",
        applicability: "Mengatur forum penyelesaian sengketa investasi dan akuisisi secara final dan mengikat.",
        keywords: /sengketa|perselisihan|arbitrase|bani|30\s*tahun\s*1999|pengadilan negeri|hukum yang berlaku/i,
        sampleClauseAyat: "Segala perselisihan yang timbul dari pelaksanaan Perjanjian Akuisisi ini yang tidak dapat diselesaikan secara musyawarah dalam waktu 30 (tiga puluh) Hari Kalender akan diselesaikan secara final dan mengikat melalui Badan Arbitrase Nasional Indonesia (BANI) sesuai Undang-Undang Nomor 30 Tahun 1999."
      }
    ]
  },
  commercial_b2b: {
    domainId: "commercial_b2b",
    domainLabel: "Hukum Kontrak Komersial B2B, Jasa Profesional & Teknologi (KUHPerdata & UU Terkait)",
    shortBadge: "Komersial B2B & Jasa",
    description: "Perjanjian kerjasama komersial antar-perusahaan (B2B), pengembangan perangkat lunak/IT, pengadaan barang/jasa, keagenan, distribusi, dan lisensi karya.",
    defaultFallbackLegalBasis: "Pasal 1320, Pasal 1338, & Pasal 1243 KUHPerdata",
    blockedDomainsLabel: [
      "Hukum Perkawinan / Harta Bersama (UU No. 1 Tahun 1974)",
      "Hukum Waris Keluarga"
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: "b2b-kuhper-1320-1338",
        citation: "Pasal 1320 & Pasal 1338 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1320 & 1338 KUHPerdata (Syarat Sah & Mengikat)",
        topic: "Syarat Sahnya Perjanjian, Asas Kebebasan Berkontrak (Pacta Sunt Servanda) & Itikad Baik",
        applicability: "Mengatur ruang lingkup pekerjaan, spesifikasi layanan, dan hak/kewajiban komersial para pihak.",
        keywords: /1320|1338|ruang lingkup|kewajiban|hak|spesifikasi|pekerjaan|layanan|bast|serah terima/i,
        sampleClauseAyat: "Perjanjian ini dibuat dan dilaksanakan oleh Para Pihak berdasarkan asas kebebasan berkontrak dan itikad baik sesuai ketentuan Pasal 1320 dan Pasal 1338 Kitab Undang-Undang Hukum Perdata."
      },
      {
        id: "b2b-kuhper-1243-1248",
        citation: "Pasal 1243 s.d. Pasal 1248 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1243\u20131248 KUHPerdata (Wanprestasi, SLA & Liability Cap)",
        topic: "Wanprestasi, Denda Keterlambatan (Liquidated Damages) & Batas Tanggung Jawab (Liability Cap)",
        applicability: "Mengatur sanksi keterlambatan SLA, masa perbaikan (cure period), dan plafon maksimum ganti rugi.",
        keywords: /1243|1244|1245|1248|wanprestasi|denda|keterlambatan|ganti rugi|tanggung jawab|liability|sla|keadaan kahar|force majeure/i,
        sampleClauseAyat: "Total akumulasi denda keterlambatan dan/atau tuntutan ganti rugi berdasarkan Perjanjian ini dibatasi setinggi-tingginya 100% (seratus persen) dari nilai Perjanjian sesuai koridor Pasal 1243 s.d. Pasal 1248 KUHPerdata."
      },
      {
        id: "b2b-kuhper-1266-1267",
        citation: "Pasal 1266 & Pasal 1267 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1266 & 1267 KUHPerdata (Pengakhiran Tanpa Putusan Hakim)",
        topic: "Pengesampingan Putusan Pengadilan untuk Pengakhiran Kontrak Lebih Awal",
        applicability: "Wajib dicantumkan pada Pasal Pengakhiran agar kontrak dapat diputus melalui pemberitahuan tertulis.",
        keywords: /1266|1267|pengakhiran|pemutusan|berakhirnya|jangka waktu/i,
        sampleClauseAyat: "Untuk keperluan pengakhiran Perjanjian ini, Para Pihak sepakat mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 KUHPerdata sehingga pengakhiran cukup dilakukan melalui pemberitahuan tertulis."
      },
      {
        id: "b2b-hki-28-2014",
        citation: "Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta",
        shortLabel: "UU No. 28 Tahun 2014 (Hak Cipta & Kepemilikan HKI)",
        topic: "Kepemilikan Hak Kekayaan Intelektual (HKI), Source Code, & Jaminan Keaslian Karya",
        applicability: "Mengatur peralihan hak ekonomi atas hasil pekerjaan setelah pelunasan dan jaminan bebas klaim HKI pihak ketiga.",
        keywords: /28\s*tahun\s*2014|hak cipta|kekayaan intelektual|hki|source code|lisensi|desain|karya/i,
        sampleClauseAyat: "Seluruh Hak Kekayaan Intelektual atas hasil pekerjaan diatur sesuai Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta, dan Pihak Pelaksana menjamin hasil pekerjaan bebas dari tuntutan pelanggaran HKI pihak ketiga."
      },
      {
        id: "b2b-pdp-27-2022",
        citation: "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)",
        shortLabel: "UU No. 27 Tahun 2022 (UU PDP & Kerahasiaan)",
        topic: "Pelindungan Data Pribadi, Kerahasiaan Informasi & Notifikasi Insiden 3x24 Jam",
        applicability: "Wajib untuk kontrak yang melibatkan akses data pelanggan, sistem IT, atau informasi rahasia.",
        keywords: /27\s*tahun\s*2022|pdp|data pribadi|kerahasiaan|rahasia|nda|3\s*x\s*24/i,
        sampleClauseAyat: "Para Pihak wajib mematuhi Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) serta menyampaikan pemberitahuan tertulis paling lambat 3 x 24 jam apabila terjadi insiden kebocoran data."
      },
      {
        id: "b2b-pajak-7-2021",
        citation: "Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP)",
        shortLabel: "UU No. 7 Tahun 2021 (PPN, PPh Pasal 23 & Faktur Pajak)",
        topic: "Ketentuan PPN, Pemotongan PPh Pasal 23, dan Penerbitan Faktur Pajak",
        applicability: "Mengatur pajak atas pembayaran termin jasa/barang komersial.",
        keywords: /pajak|ppn|pph|faktur|7\s*tahun\s*2021|pembayaran|harga|biaya|termin/i,
        sampleClauseAyat: "Pembayaran nilai kontrak tunduk pada pemotongan Pajak Penghasilan (PPh Pasal 23) dan pengenaan Pajak Pertambahan Nilai (PPN) disertai Faktur Pajak resmi sesuai Undang-Undang Nomor 7 Tahun 2021."
      },
      {
        id: "b2b-sengketa-30-1999",
        citation: "Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa",
        shortLabel: "UU No. 30 Tahun 1999 (Penyelesaian Sengketa BANI / PN)",
        topic: "Tahapan Musyawarah & Forum Penyelesaian Sengketa (BANI / Pengadilan Negeri)",
        applicability: "Mengatur pilihan hukum dan domisili penyelesaian sengketa komersial.",
        keywords: /sengketa|perselisihan|arbitrase|bani|pengadilan negeri|30\s*tahun\s*1999|musyawarah/i,
        sampleClauseAyat: "Apabila sengketa tidak dapat diselesaikan secara musyawarah dalam 30 (tiga puluh) Hari Kalender, Para Pihak sepakat menyelesaikannya melalui forum hukum yang dipilih sesuai UU Nomor 30 Tahun 1999."
      }
    ]
  },
  employment_hr: {
    domainId: "employment_hr",
    domainLabel: "Hukum Ketenagakerjaan & Perjanjian Kerja PKWT/PKWTT (UU Cipta Kerja & PP No. 35/2021)",
    shortBadge: "Ketenagakerjaan (PP 35/2021)",
    description: "Perjanjian Kerja Waktu Tertentu (PKWT), Perjanjian Kerja Waktu Tidak Tertentu (PKWTT), hubungan industrial, hak kompensasi, dan disiplin kerja.",
    defaultFallbackLegalBasis: "UU No. 13 Tahun 2003 jo. UU No. 6 Tahun 2023 (UU Cipta Kerja) & Peraturan Pemerintah No. 35 Tahun 2021",
    blockedDomainsLabel: [
      "Hukum Perkawinan / Harta Bersama (UU No. 1 Tahun 1974)",
      "Hukum Pengambilalihan / Akuisisi Saham Korporasi"
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: "emp-pp35-8-12",
        citation: "Pasal 8 & Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021 tentang PKWT",
        shortLabel: "Pasal 8 & 12 PP No. 35/2021 (Jangka Waktu PKWT & Larangan Probation)",
        topic: "Jangka Waktu PKWT & Larangan Masa Percobaan (Probation) dalam PKWT",
        applicability: "Wajib untuk PKWT: dilarang memuat masa percobaan (probation) karena batal demi hukum.",
        keywords: /pkwt|percobaan|probation|jangka waktu kerja|pasal 8|pasal 12|35\s*tahun\s*2021/i,
        sampleClauseAyat: "Sesuai Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021, Perjanjian Kerja Waktu Tertentu (PKWT) ini tidak mensyaratkan adanya masa percobaan kerja (probation)."
      },
      {
        id: "emp-pp35-15-16",
        citation: "Pasal 15 & Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021",
        shortLabel: "Pasal 15\u201316 PP No. 35/2021 (Uang Kompensasi PKWT)",
        topic: "Kewajiban Pembayaran Uang Kompensasi Berakhirnya PKWT secara Proporsional",
        applicability: "Wajib dicantumkan dalam setiap kontrak kerja PKWT.",
        keywords: /kompensasi|uang kompensasi|pasal 15|pasal 16|berakhirnya pkwt/i,
        sampleClauseAyat: "Pada saat berakhirnya PKWT, Pengusaha wajib memberikan Uang Kompensasi kepada Pekerja yang dihitung secara proporsional sesuai masa kerja berdasarkan Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021."
      },
      {
        id: "emp-bpjs-24-2011",
        citation: "Undang-Undang Nomor 24 Tahun 2011 tentang Badan Penyelenggara Jaminan Sosial (BPJS)",
        shortLabel: "UU No. 24 Tahun 2011 (BPJS Kesehatan & Ketenagakerjaan)",
        topic: "Kepesertaan Jaminan Sosial BPJS Kesehatan dan BPJS Ketenagakerjaan serta Tunjangan Hari Raya (Permenaker 6/2016)",
        applicability: "Mengatur hak normatif pekerja atas upah, THR, dan jaminan sosial.",
        keywords: /bpjs|jaminan sosial|thr|tunjangan|upah|gaji|lembur|cuti|24\s*tahun\s*2011/i,
        sampleClauseAyat: "Pekerja berhak diikutsertakan dalam program BPJS Kesehatan dan BPJS Ketenagakerjaan sesuai Undang-Undang Nomor 24 Tahun 2011 serta memperoleh Tunjangan Hari Raya (THR) Keagamaan sesuai Permenaker Nomor 6 Tahun 2016."
      },
      {
        id: "emp-pphi-2-2004",
        citation: "Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial (UU PPHI)",
        shortLabel: "UU No. 2 Tahun 2004 (Perselisihan Hubungan Industrial)",
        topic: "Penyelesaian Perselisihan Hubungan Industrial (Bipartit, Mediasi Disnaker, & PHI)",
        applicability: "Mengatur mekanisme penyelesaian sengketa ketenagakerjaan.",
        keywords: /hubungan industrial|phi|disnaker|bipartit|phk|pemutusan hubungan kerja|2\s*tahun\s*2004/i,
        sampleClauseAyat: "Segala perselisihan hubungan industrial diselesaikan terlebih dahulu melalui perundingan bipartit, dan apabila tidak tercapai kesepakatan ditempuh mekanisme mediasi ketenagakerjaan sesuai Undang-Undang Nomor 2 Tahun 2004."
      }
    ]
  },
  property_lease: {
    domainId: "property_lease",
    domainLabel: "Hukum Sewa Menyewa Properti, Gedung & Bangunan (Pasal 1548\u20131600 KUHPerdata)",
    shortBadge: "Sewa Properti (Pasal 1548 KUHPerdata)",
    description: "Perjanjian sewa menyewa gedung kantor, ruko, gudang, tanah, atau hunian beserta uang jaminan (security deposit) dan pajak sewa.",
    defaultFallbackLegalBasis: "Pasal 1548 s.d. Pasal 1600 KUHPerdata & PP No. 34 Tahun 2017",
    blockedDomainsLabel: [
      "Hukum Perkawinan (kecuali pelepasan aset rumah tangga pribadi)",
      "Hukum Ketenagakerjaan PKWT"
    ],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: "lease-kuhper-1548-1560",
        citation: "Pasal 1548, Pasal 1550, & Pasal 1560 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1548\u20131560 KUHPerdata (Hak & Kewajiban Sewa Menyewa)",
        topic: "Penyerahan Objek Sewa, Pemeliharaan, & Larangan Alih Sewa (Sub-Lease) Tanpa Izin",
        applicability: "Mengatur kewajiban pokok Pihak Yang Menyewakan dan Penyewa atas objek properti.",
        keywords: /1548|1550|1560|sewa|menyewa|penyewa|objek sewa|pemeliharaan|alih sewa|sub-lease|deposit|jaminan sewa/i,
        sampleClauseAyat: "Pihak Yang Menyewakan menjamin kenikmatan tenteram atas Objek Sewa sesuai Pasal 1550 KUHPerdata, dan Pihak Penyewa wajib memelihara Objek Sewa sebagai penyewa yang baik sesuai Pasal 1560 KUHPerdata."
      },
      {
        id: "lease-kuhper-1576",
        citation: "Pasal 1576 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1576 KUHPerdata (Jual Beli Tidak Memutuskan Sewa)",
        topic: "Perlindungan Kelangsungan Masa Sewa Apabila Objek Sewa Dijual kepada Pihak Ketiga",
        applicability: "Melindungi penyewa agar masa sewa tidak gugur apabila pemilik menjual gedung/properti.",
        keywords: /1576|jual beli tidak memutuskan sewa|peralihan kepemilikan|dijual/i,
        sampleClauseAyat: "Sesuai ketentuan Pasal 1576 KUHPerdata, jual beli atau peralihan kepemilikan atas Objek Sewa kepada pihak ketiga tidak memutuskan Perjanjian Sewa Menyewa ini sampai berakhirnya Masa Sewa."
      },
      {
        id: "lease-pp-34-2017",
        citation: "Peraturan Pemerintah Nomor 34 Tahun 2017 tentang PPh Final Pasal 4 Ayat (2) Sewa Tanah/Bangunan",
        shortLabel: "PP No. 34 Tahun 2017 (PPh Final 4(2) Sewa Bangunan 10%)",
        topic: "Pajak Penghasilan (PPh Final Pasal 4 Ayat (2)) sebesar 10% atas Sewa Tanah dan/atau Bangunan",
        applicability: "Wajib untuk kejelasan pemotongan PPh Final 10% atas transaksi sewa tanah/bangunan.",
        keywords: /34\s*tahun\s*2017|pph final|pasal 4 ayat|pajak sewa|harga sewa/i,
        sampleClauseAyat: "Atas pembayaran Harga Sewa tanah dan/atau bangunan dikenakan Pajak Penghasilan bersifat final (PPh Pasal 4 ayat (2)) sebesar 10% (sepuluh persen) sesuai Peraturan Pemerintah Nomor 34 Tahun 2017."
      }
    ]
  },
  nda_privacy: {
    domainId: "nda_privacy",
    domainLabel: "Hukum Kerahasiaan Informasi (NDA) & Pelindungan Data Pribadi (UU No. 27/2022)",
    shortBadge: "NDA & UU PDP No. 27/2022",
    description: "Perjanjian Kerahasiaan (Non-Disclosure Agreement), perlindungan rahasia dagang, dan pemrosesan data pribadi.",
    defaultFallbackLegalBasis: "UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) & UU No. 30 Tahun 2000 tentang Rahasia Dagang",
    blockedDomainsLabel: ["Hukum Perkawinan / Keluarga (UU No. 1 Tahun 1974)"],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: "nda-uupdp-27-2022",
        citation: "Pasal 20, Pasal 35, & Pasal 46 Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)",
        shortLabel: "UU No. 27 Tahun 2022 (UU PDP & Notifikasi 3x24 Jam)",
        topic: "Kewajiban Pengendali/Prosesor Data Pribadi & Notifikasi Kebocoran Maksimal 3x24 Jam",
        applicability: "Wajib untuk setiap pertukaran data pribadi dan informasi rahasia.",
        keywords: /27\s*tahun\s*2022|pdp|data pribadi|kebocoran|3\s*x\s*24|pengendali data|prosesor data/i,
        sampleClauseAyat: "Pihak Penerima wajib menerapkan langkah teknis pengamanan data sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi dan menyampaikan pemberitahuan tertulis maksimal 3 x 24 jam apabila terjadi insiden kebocoran data."
      },
      {
        id: "nda-rahasia-dagang-30-2000",
        citation: "Undang-Undang Nomor 30 Tahun 2000 tentang Rahasia Dagang jo. Pasal 1338 KUHPerdata",
        shortLabel: "UU No. 30 Tahun 2000 (Rahasia Dagang & Non-Disclosure)",
        topic: "Perlindungan Informasi Rahasia Komersial, Teknis, & Larangan Pengungkapan Tanpa Izin",
        applicability: "Mengatur ruang lingkup informasi rahasia, pengecualian standar, dan kewajiban pengembalian/pemusnahan data.",
        keywords: /30\s*tahun\s*2000|rahasia dagang|informasi rahasia|nda|non-disclosure|pengungkapan|pemusnahan/i,
        sampleClauseAyat: "Seluruh Informasi Rahasia yang diungkapkan dilindungi berdasarkan Undang-Undang Nomor 30 Tahun 2000 tentang Rahasia Dagang dan dilarang dipergunakan untuk kepentingan di luar Tujuan Kerjasama."
      }
    ]
  },
  loan_financing: {
    domainId: "loan_financing",
    domainLabel: "Hukum Pinjam Meminjam Uang, Kredit & Pengakuan Hutang (Pasal 1754\u20131769 KUHPerdata)",
    shortBadge: "Pinjam Meminjam & Hutang (Pasal 1754 KUHPerdata)",
    description: "Perjanjian pinjam meminjam uang, fasilitas pembiayaan, akta pengakuan hutang, dan pengikatan jaminan/agunan.",
    defaultFallbackLegalBasis: "Pasal 1754 s.d. Pasal 1769 & Pasal 1131 KUHPerdata",
    blockedDomainsLabel: ["Hukum Ketenagakerjaan PKWT"],
    blockedRegulationRegex: /pp\s*35\s*tahun\s*2021|uang\s*kompensasi\s*pkwt/i,
    curatedLegalBases: [
      {
        id: "loan-kuhper-1754",
        citation: "Pasal 1754 s.d. Pasal 1769 & Pasal 1131 Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        shortLabel: "Pasal 1754 & 1131 KUHPerdata (Pinjam Meminjam & Jaminan Umum)",
        topic: "Pokok Pinjaman, Jadwal Pelunasan, dan Jaminan Kebendaan/Umum Debitur",
        applicability: "Mengatur kewajiban pengembalian pinjaman dan jaminan pelunasan.",
        keywords: /1754|1131|pinjam|pinjaman|hutang|utang|debitur|kreditur|cicilan|bunga|jaminan|agunan/i,
        sampleClauseAyat: "Penerima Pinjaman mengakui secara sah dan mengikat kewajiban pengembalian pokok pinjaman sesuai Pasal 1754 KUHPerdata dengan jaminan harta kekayaan sesuai Pasal 1131 KUHPerdata."
      }
    ]
  },
  dispute_poa: {
    domainId: "dispute_poa",
    domainLabel: "Hukum Acara Perdata, Surat Kuasa Khusus & Penyelesaian Sengketa (HIR/RBg & KUHPerdata)",
    shortBadge: "Litigasi, SK Khusus & Perdamaian",
    description: "Surat Kuasa Khusus (Pasal 1792 KUHPerdata & Pasal 123 HIR), Somasi, Gugatan, dan Akta Perdamaian (Dading Pasal 1851 KUHPerdata).",
    defaultFallbackLegalBasis: "Pasal 1792\u20131819 KUHPerdata, Pasal 123 HIR, & Pasal 1851 KUHPerdata",
    blockedDomainsLabel: ["Hukum Perkawinan (kecuali perkara keluarga spesifik)"],
    blockedRegulationRegex: FAMILY_MARRIAGE_BLOCK_REGEX,
    curatedLegalBases: [
      {
        id: "poa-kuhper-1792-1851",
        citation: "Pasal 1792, Pasal 1795, & Pasal 1851 KUHPerdata jo. Pasal 123 HIR / SEMA No. 6 Tahun 1994",
        shortLabel: "Pasal 1792 & 1851 KUHPerdata (Surat Kuasa Khusus & Perdamaian)",
        topic: "Pemberian Kuasa Khusus, Hak Substitusi/Retensi, dan Kesepakatan Perdamaian (Dading)",
        applicability: "Mengatur wewenang penerima kuasa dan penyelesaian sengketa.",
        keywords: /1792|1795|1851|123\s*hir|surat kuasa|pemberi kuasa|penerima kuasa|perdamaian|dading|somasi|gugatan/i,
        sampleClauseAyat: "Pemberian kuasa khusus ini diberikan dengan Hak Substitusi dan Hak Retensi sesuai ketentuan Pasal 1792 dan Pasal 1812 Kitab Undang-Undang Hukum Perdata jo. Pasal 123 HIR."
      }
    ]
  },
  family_inheritance: {
    domainId: "family_inheritance",
    domainLabel: "Hukum Keluarga, Perjanjian Perkawinan & Waris (UU No. 1/1974 & KUHPerdata)",
    shortBadge: "Hukum Keluarga & Waris",
    description: "Perjanjian pranikah/pascakawinan (pisah harta) dan kesepakatan pembagian waris keluarga.",
    defaultFallbackLegalBasis: "Pasal 29 & Pasal 35\u201336 UU No. 1 Tahun 1974 jo. UU No. 16 Tahun 2019",
    blockedDomainsLabel: ["Hukum Akuisisi Korporasi & KPPU"],
    blockedRegulationRegex: /kppu|57\s*tahun\s*2010|pasal\s*125\s*uu\s*pt/i,
    curatedLegalBases: [
      {
        id: "fam-uu-1-1974",
        citation: "Pasal 29, Pasal 35, & Pasal 36 UU No. 1 Tahun 1974 jo. UU No. 16 Tahun 2019 tentang Perkawinan",
        shortLabel: "UU No. 1 Tahun 1974 (Perjanjian Perkawinan & Harta Bersama)",
        topic: "Pengaturan Harta Bawaan, Harta Bersama, dan Perjanjian Perkawinan",
        applicability: "Khusus untuk perjanjian perkawinan (prenuptial/postnuptial) atau harta keluarga.",
        keywords: /perkawinan|pranikah|pisah harta|harta bersama|waris/i,
        sampleClauseAyat: "Pengaturan harta benda dalam perkawinan dilaksanakan sesuai ketentuan Pasal 29 dan Pasal 35 Undang-Undang Nomor 1 Tahun 1974 tentang Perkawinan."
      }
    ]
  }
};
function enrichDomainProfile(rawProfile) {
  return {
    ...rawProfile,
    curatedLegalBases: rawProfile.curatedLegalBases.map((b) => ({
      ...b,
      regReference: b.regReference || b.citation,
      recommendedAyatTemplate: b.recommendedAyatTemplate || b.sampleClauseAyat
    }))
  };
}
function detectContractDomainProfile(doc) {
  if (doc && "domainId" in doc && "curatedLegalBases" in doc) {
    return enrichDomainProfile(doc);
  }
  const headerPool = `${doc?.title || ""} ${doc?.subtitle || ""} ${doc?.description || ""} ${doc?.category || ""}`.toLowerCase();
  const clausesPool = (doc?.clauses || []).map((c) => `${c.title || ""} ${c.legalBasis || ""} ${(c.content || []).join(" ")}`).join(" ").toLowerCase();
  const combinedPool = `${headerPool} ${clausesPool}`;
  if (/akuisisi|pengambilalihan|merger|peleburan|jual beli saham|saham|share purchase|cspa|spa|pemegang saham|shareholder|investasi|penyertaan modal|joint venture|rups|kppu|uu\s*pt|40\s*tahun\s*2007/i.test(
    headerPool
  ) || /pengambilalihan saham|akuisisi saham|akta pemindahan hak atas saham|daftar pemegang saham|pasal 125|pasal 126|pasal 127|pasal 56/i.test(
    clausesPool
  )) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.mna_corporate);
  }
  if (/pkwt|pkwtt|perjanjian kerja|ketenagakerjaan|karyawan|pekerja|hubungan kerja|35\s*tahun\s*2021/i.test(
    headerPool
  )) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.employment_hr);
  }
  if (/sewa\s*menyewa|perjanjian\s*sewa|penyewa|objek\s*sewa|ruko|gedung|apartemen|gudang|1548/i.test(
    headerPool
  )) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.property_lease);
  }
  if (/kerahasiaan|non-disclosure|\bnda\b|rahasia dagang|pelindungan data pribadi/i.test(
    headerPool
  )) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.nda_privacy);
  }
  if (/surat kuasa|surat tugas|aanmaning|bpsk|laps|gugatan|somasi|perdamaian|dading/i.test(
    headerPool
  )) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.dispute_poa);
  }
  if (/pinjam\s*meminjam|pengakuan\s*hutang|pengakuan\s*utang|fasilitas\s*kredit|1754/i.test(headerPool)) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.loan_financing);
  }
  if (/perjanjian\s*perkawinan|pranikah|prenuptial|postnuptial|pisah\s*harta|pembagian\s*waris|ahli\s*waris/i.test(
    headerPool
  ) && !/pt\s|perseroan|akuisisi|saham|komersial|jasa|proyek/i.test(combinedPool)) {
    return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.family_inheritance);
  }
  return enrichDomainProfile(CONTRACT_DOMAIN_PROFILES.commercial_b2b);
}
function matchCuratedLegalBasisForRequest(profile, requestOrClauseText) {
  const lower = (requestOrClauseText || "").toLowerCase();
  for (const entry of profile.curatedLegalBases) {
    if (entry.keywords.test(lower)) {
      return entry;
    }
  }
  return profile.curatedLegalBases[0];
}
function validateRegulatorySuggestionAgainstDomain(arg1, arg2, arg3) {
  if (typeof arg2 === "string") {
    const profile2 = detectContractDomainProfile(arg1);
    return validateRegulatorySuggestionAgainstDomain(
      {
        legalBasis: arg2,
        regReference: arg2,
        recommendedAyat: arg3 || "",
        title: arg3 || ""
      },
      profile2
    );
  }
  const isArg2ProfileOrDoc = arg2 && typeof arg2 === "object" && ("domainId" in arg2 || "curatedLegalBases" in arg2 || "clauses" in arg2);
  const profile = isArg2ProfileOrDoc ? detectContractDomainProfile(arg2) : detectContractDomainProfile(arg1);
  const suggestion = isArg2ProfileOrDoc ? arg1 || {} : arg2 || {};
  const combinedProposalText = [
    suggestion.regId || "",
    suggestion.regReference || "",
    suggestion.regShortLabel || "",
    suggestion.regFullTitle || "",
    suggestion.legalBasis || "",
    suggestion.recommendedAyat || "",
    suggestion.title || "",
    suggestion.category || "",
    suggestion.userInstruction || ""
  ].join(" ");
  const rejectedIrrelevantBases = [];
  let hasBlockedContamination = false;
  if (profile.domainId !== "family_inheritance" && FAMILY_MARRIAGE_BLOCK_REGEX.test(combinedProposalText)) {
    hasBlockedContamination = true;
    rejectedIrrelevantBases.push(
      "UU No. 1 Tahun 1974 / Hukum Perkawinan & Harta Bersama (Ditolak oleh Domain Validator: Tidak relevan untuk kontrak Akuisisi/Korporasi/Bisnis)"
    );
  }
  if (profile.domainId === "mna_corporate" && /pasal\s*1548|sewa\s*menyewa\s*kos|uang\s*kompensasi\s*pkwt\s*pp\s*35/i.test(
    combinedProposalText
  ) && !/karyawan|sewa/i.test(suggestion.userInstruction || "")) {
    hasBlockedContamination = true;
    rejectedIrrelevantBases.push(
      "Regulasi Non-Korporasi / Sewa Hunian / PKWT Individual (Ditolak: Tidak sesuai tujuan Perjanjian Akuisisi & M&A)"
    );
  }
  const matchedCurated = matchCuratedLegalBasisForRequest(
    profile,
    suggestion.userInstruction || suggestion.title || suggestion.regReference || suggestion.regShortLabel || ""
  );
  const rawBasis = (suggestion.legalBasis || suggestion.regReference || suggestion.regShortLabel || "").trim();
  const isRawBasisValidAndAligned = Boolean(rawBasis) && !hasBlockedContamination && (profile.domainId !== "mna_corporate" || /uu\s*no\.?\s*40\s*tahun\s*2007|uu\s*pt|pasal\s*(55|56|57|75|88|89|92|98|125|126|127|128)|kppu|5\s*tahun\s*1999|57\s*tahun\s*2010|1320|1338|1457|1491|1266|1267|1243|27\s*tahun\s*2022|7\s*tahun\s*2021|30\s*tahun\s*1999|11\s*tahun\s*2008|1\s*tahun\s*2024|24\s*tahun\s*2009|10\s*tahun\s*2020/i.test(
    rawBasis
  ));
  const verifiedLegalBasis = isRawBasisValidAndAligned ? rawBasis : matchedCurated.citation;
  const rejectionReason = hasBlockedContamination ? rejectedIrrelevantBases.join("; ") : void 0;
  const verificationNote = hasBlockedContamination ? `Requirement Check menolak rujukan yang tidak relevan (${rejectedIrrelevantBases.join(
    "; "
  )}) dan menyelaraskan dasar hukum ke ${matchedCurated.shortLabel} sesuai tujuan ${profile.shortBadge}.` : `Requirement Check Terverifikasi: Dasar hukum (${verifiedLegalBasis}) telah sesuai dengan domain ${profile.shortBadge} (${matchedCurated.topic}).`;
  const baseResult = {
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
    content: suggestion.recommendedAyat ? [suggestion.recommendedAyat] : [`(1) ${matchedCurated.sampleClauseAyat}`],
    legalBasis: verifiedLegalBasis,
    riskLevel: "Standar"
  };
  baseResult.requirementCheck = baseResult;
  return baseResult;
}
function runAiRequirementCheck(arg1, userInstruction, proposedLegalBasis) {
  if (arg1 && typeof arg1 === "object" && ("doc" in arg1 || "clauseTitle" in arg1 || "clauseContent" in arg1 || "proposedLegalBasis" in arg1) && userInstruction === void 0) {
    const sanitized = sanitizeClauseForContractDomain(
      arg1.doc || {},
      {
        title: arg1.clauseTitle || "KETENTUAN PASAL",
        content: Array.isArray(arg1.clauseContent) ? arg1.clauseContent : [],
        legalBasis: arg1.proposedLegalBasis || "",
        riskLevel: arg1.riskLevel || "Standar"
      },
      arg1.userInstruction || ""
    );
    return {
      ...sanitized.requirementCheck,
      title: sanitized.title,
      content: sanitized.content,
      legalBasis: sanitized.legalBasis,
      riskLevel: sanitized.riskLevel,
      requirementCheck: sanitized.requirementCheck
    };
  }
  const profile = detectContractDomainProfile(arg1);
  return validateRegulatorySuggestionAgainstDomain(
    {
      userInstruction: userInstruction || "",
      legalBasis: proposedLegalBasis,
      regReference: proposedLegalBasis,
      title: userInstruction || ""
    },
    profile
  );
}
function sanitizeClauseForContractDomain(doc, clauseData, userInstruction) {
  const profile = detectContractDomainProfile(doc);
  const check = validateRegulatorySuggestionAgainstDomain(
    {
      title: clauseData.title,
      legalBasis: clauseData.legalBasis,
      recommendedAyat: (clauseData.content || []).join(" "),
      userInstruction
    },
    profile
  );
  const matchedCurated = matchCuratedLegalBasisForRequest(
    profile,
    userInstruction || clauseData.title
  );
  let contentModified = false;
  const sanitizedContent = (clauseData.content || []).map((ayat, idx) => {
    if (profile.domainId !== "family_inheritance" && FAMILY_MARRIAGE_BLOCK_REGEX.test(ayat)) {
      contentModified = true;
      return `(${idx + 1}) ${matchedCurated.sampleClauseAyat}`;
    }
    return ayat;
  });
  const titleModified = profile.domainId !== "family_inheritance" && FAMILY_MARRIAGE_BLOCK_REGEX.test(clauseData.title);
  const sanitizedTitle = titleModified ? matchedCurated.topic.toUpperCase() : clauseData.title;
  const normRisk = clauseData.riskLevel === "Kritis" || clauseData.riskLevel === "Perhatian" ? clauseData.riskLevel : "Standar";
  const wasSanitized = !check.passed || check.wasRemapped || contentModified || titleModified;
  return {
    title: sanitizedTitle,
    content: sanitizedContent.length > 0 ? sanitizedContent : [`(1) ${matchedCurated.sampleClauseAyat}`],
    legalBasis: check.verifiedLegalBasis,
    riskLevel: normRisk,
    wasSanitized,
    sanitizationReason: check.rejectionReason || check.verificationNote,
    requirementCheck: check
  };
}
function sanitizeClauseAgainstDomain(arg1, arg2, userInstruction) {
  const isArg1Clause = arg1 && typeof arg1 === "object" && Array.isArray(arg1.content) && !("curatedLegalBases" in arg1) && !("clauses" in arg1);
  if (isArg1Clause) {
    return sanitizeClauseForContractDomain(arg2, arg1, userInstruction);
  }
  return sanitizeClauseForContractDomain(arg1, arg2, userInstruction);
}
function buildAiRequirementCheckPromptBlock(doc, userRequest = "") {
  const profile = detectContractDomainProfile(doc);
  const matchedCurated = matchCuratedLegalBasisForRequest(profile, userRequest);
  const curatedListFormatted = profile.curatedLegalBases.map(
    (b, idx) => `   ${idx + 1}. [${b.shortLabel}] -> ${b.citation}
      Topik & Tujuan: ${b.topic} (${b.applicability})`
  ).join("\n");
  return `=== MANDATORY STEP 1: AI REQUIREMENT CHECK & DOMAIN CROSS-REFERENCE ===
Sebelum menyusun atau merevisi pasal, Anda WAJIB melakukan proses "Requirement Check" (Cek Kebutuhan & Validasi Silang Domain Hukum):
1. DOKUMEN AKTIF SAAT INI: "${doc?.title || "Perjanjian"}"
2. DOMAIN HUKUM KONTRAK TERDETEKSI: ${profile.domainLabel}
3. PERMINTAAN SPESIFIK PENGGUNA: "${userRequest || doc?.title || "Analisis Kontrak"}"
4. DAFTAR DASAR HUKUM TERKURASI YANG SAH UNTUK KONTRAK INI (CURATED LEGAL BASES):
${curatedListFormatted}

5. ATURAN PENOLAKAN TEGAS (STRICT DOMAIN REJECTION):
   - DILARANG KERAS menggunakan atau menyarankan dasar hukum dari domain yang TIDAK RELEVAN berikut: ${profile.blockedDomainsLabel.join(
    ", "
  )}.
   - Jangan pernah mencampuradukkan Hukum Perkawinan (UU No. 1 Tahun 1974 / Harta Bersama / Persetujuan Suami-Istri) ke dalam kontrak Bisnis, Korporasi, atau Akuisisi Saham (M&A)!
   - Cocokkan permintaan pengguna secara presisi dengan salah satu Dasar Hukum Terkurasi di atas (Rujukan Utama yang Paling Relevan: ${matchedCurated.citation} \u2014 ${matchedCurated.topic}).
   - Tolak setiap asumsi klausul generik yang tidak nyambung dengan tujuan draf "${doc?.title || "Perjanjian"}".
=======================================================================`;
}
var buildRequirementCheckSystemPrompt = buildAiRequirementCheckPromptBlock;

// src/utils/universalDraftEngine.ts
var LEGAL_PROTECTION_STANCE_OPTIONS = [
  {
    value: "Seimbang (Adil bagi Kedua Pihak)",
    shortLabel: "\u2696\uFE0F Seimbang (Win-Win)",
    mode: "balanced",
    favoredPartyLabel: "Kedua Pihak Setara (Reciprocal)",
    badgeText: "NETRAL & PROPORSIONAL",
    strategyDescription: "Hak, kewajiban, masa perbaikan (cure period 14 hari), dan batas tanggung jawab dibagi secara proporsional serta setara bagi Pihak Pertama maupun Pihak Kedua sesuai Pasal 1338 ayat (3) KUHPerdata.",
    keyMechanisms: [
      "Cure Period Timbal Balik 14 Hari",
      "Kewajiban & Jaminan Setara",
      "Musyawarah Mufakat 30 Hari"
    ]
  },
  {
    value: "Melindungi Pemberi Kerja / Pihak Pertama",
    shortLabel: "\u{1F6E1}\uFE0F Memihak Pihak Pertama (Klien / Pemberi Mandat)",
    mode: "pro_party_one",
    favoredPartyLabel: "Memihak Pihak Pertama (Klien / Kreditur / Pemilik)",
    badgeText: "PRO-PIHAK PERTAMA",
    strategyDescription: "Memprioritaskan perlindungan hukum bagi Pihak Pertama melalui hak menahan pembayaran (retention) sebelum BAST disetujui, kepemilikan penuh HKI sejak dibuat, denda keterlambatan tegas bagi Pihak Kedua, serta hak pemutusan sepihak.",
    keyMechanisms: [
      "Hak Tahan Pembayaran (Retention Right)",
      "HKI & Hasil Kerja Milik Eksklusif Pihak Pertama",
      "Denda Wanprestasi 2\u2030/Hari & Indemnifikasi Pihak Kedua",
      "Hak Pengakhiran Sepihak oleh Pihak Pertama (Waiver Pasal 1266)"
    ]
  },
  {
    value: "Melindungi Pelaksana / Pihak Kedua",
    shortLabel: "\u{1F6E1}\uFE0F Memihak Pihak Kedua (Pelaksana / Vendor / Mitra)",
    mode: "pro_party_two",
    favoredPartyLabel: "Memihak Pihak Kedua (Pelaksana / Vendor / Debitur / Penyewa)",
    badgeText: "PRO-PIHAK KEDUA",
    strategyDescription: "Memprioritaskan perlindungan hukum bagi Pihak Kedua melalui jaminan DP non-refundable, hak menghentikan pekerjaan jika pembayaran terlambat (Pasal 1478 KUHPerdata), persetujuan otomatis BAST (Deemed Acceptance 5 hari), dan pembatasan ganti rugi (Liability Cap 10%).",
    keyMechanisms: [
      "DP Wajib & Hak Hentikan Pekerjaan Jika Bayar Terlambat (Pasal 1478)",
      "Deemed Acceptance Otomatis 5 Hari Kerja & Batas Revisi",
      "Liability Cap Maksimal 10% (Pembatasan Pasal 1247 KUHPerdata)",
      "Retensi HKI oleh Pihak Kedua Sampai Lunas 100%"
    ]
  },
  {
    value: "Agresif Memihak Pihak Pertama (Hak Veto & Indemnifikasi Penuh)",
    shortLabel: "\u2694\uFE0F Agresif Pro-Pihak Pertama (Proteksi Maksimal Klien)",
    mode: "aggressive_party_one",
    favoredPartyLabel: "Agresif Memihak Pihak Pertama (Dominasi Klien / Kreditur)",
    badgeText: "AGRESIF PRO-PIHAK 1",
    strategyDescription: "Posisi kuasa hukum agresif untuk Pihak Pertama: memberikan hak veto penerimaan hasil kerja, hak potong langsung tagihan (set-off Pasal 1425 KUHPerdata), tanggung jawab ganti rugi Pihak Kedua tanpa plafon (uncapped indemnity), dan pengakhiran seketika tanpa kompensasi.",
    keyMechanisms: [
      "Hak Veto Mutlak & Potong Tagihan Otomatis (Set-Off Pasal 1425)",
      "Uncapped Indemnity (Ganti Rugi Penuh Tanpa Batas oleh Pihak Kedua)",
      "Larangan Sub-Kontrak Mutlak & Sita Jaminan",
      "Pemutusan Seketika Tanpa Kompensasi Pengakhiran"
    ]
  },
  {
    value: "Agresif Memihak Pihak Kedua (Liability Cap & DP Non-Refundable)",
    shortLabel: "\u2694\uFE0F Agresif Pro-Pihak Kedua (Proteksi Maksimal Pelaksana)",
    mode: "aggressive_party_two",
    favoredPartyLabel: "Agresif Memihak Pihak Kedua (Perisai Penuh Vendor / Pelaksana)",
    badgeText: "AGRESIF PRO-PIHAK 2",
    strategyDescription: "Posisi kuasa hukum agresif untuk Pihak Kedua: seluruh pembayaran yang diterima bersifat non-refundable, persetujuan otomatis 3x24 jam (Deemed Approved), plafon ganti rugi maksimal 5% dari nilai termin yang diterima, serta bebas denda apabila keterlambatan dipicu oleh Pihak Pertama.",
    keyMechanisms: [
      "Seluruh Pembayaran Non-Refundable & Bunga Keterlambatan Bayar Klien",
      "Deemed Approved Otomatis 3x24 Jam Tanpa Hak Tolak Sepihak",
      "Strict Liability Cap Maksimal 5% & Pengecualian Kerugian Konsekuensial",
      "Background IP Tetap Milik Eksklusif Pihak Kedua"
    ]
  },
  {
    value: "Ketat & Konservatif (Mitigasi Risiko Maksimum)",
    shortLabel: "\u{1F512} Ketat & Konservatif (Audit & Mitigasi Maksimum)",
    mode: "strict_conservative",
    favoredPartyLabel: "Mitigasi Risiko Korporasi & Kepatuhan Regulasi Ketat",
    badgeText: "KONSERVATIF & KETAT",
    strategyDescription: "Menekankan kepatuhan formil dan materiil maksimum: setiap tahapan wajib dibuktikan dengan Berita Acara Tertulis bermaterai Rp10.000, kepatuhan penuh UU PDP No. 27/2022, pakta anti-suap/GCG, serta pengesampingan tegas Pasal 1266 & 1267 KUHPerdata.",
    keyMechanisms: [
      "Wajib Bukti Tertulis Autentik & BAST Bermaterai (Pasal 1866 KUHPerdata)",
      "Kepatuhan Penuh UU PDP No. 27/2022 & Anti-Fraud GCG",
      "Pengesampingan Tegas Pasal 1266 & 1267 KUHPerdata"
    ]
  }
];
function getLegalStanceProfile(stance) {
  const s = (stance || "").toLowerCase();
  if (s.includes("agresif") && (s.includes("pihak pertama") || s.includes("pemberi"))) {
    return LEGAL_PROTECTION_STANCE_OPTIONS[3];
  }
  if (s.includes("agresif") && (s.includes("pihak kedua") || s.includes("pelaksana"))) {
    return LEGAL_PROTECTION_STANCE_OPTIONS[4];
  }
  if (s.includes("pihak pertama") || s.includes("pemberi kerja") || s.includes("klien") || s.includes("kreditur")) {
    return LEGAL_PROTECTION_STANCE_OPTIONS[1];
  }
  if (s.includes("pihak kedua") || s.includes("pelaksana") || s.includes("vendor") || s.includes("mitra") || s.includes("debitur")) {
    return LEGAL_PROTECTION_STANCE_OPTIONS[2];
  }
  if (s.includes("ketat") || s.includes("konservatif") || s.includes("maksimum")) {
    return LEGAL_PROTECTION_STANCE_OPTIONS[5];
  }
  return LEGAL_PROTECTION_STANCE_OPTIONS[0];
}
function adaptClauseByProtectionStance(params) {
  const profile = getLegalStanceProfile(params.stance);
  const p1 = params.partyOneLabel || "Pihak Pertama";
  const p2 = params.partyTwoLabel || "Pihak Kedua";
  const tLower = params.title.toLowerCase();
  const isBilingual = (params.language || "").toLowerCase().includes("bilingual");
  const isPlainLugas = (params.language || "").toLowerCase().includes("lugas");
  const cleanBase = params.baselineContent.filter(
    (line) => !line.includes("[Proteksi Pihak Pertama]") && !line.includes("[Proteksi Pihak Kedua]") && !line.includes("[Proteksi Agresif Pihak Pertama]") && !line.includes("[Proteksi Agresif Pihak Kedua]") && !line.includes("[Mitigasi Ketat & Konservatif]") && !line.includes("[Keseimbangan Proporsional Para Pihak]") && !line.includes("[Bilingual Legal Summary:")
  ).map((line, idx) => {
    const stripped = line.replace(/^\(\d+\)\s*/, "").trim();
    return `(${idx + 1}) ${stripped}`;
  });
  const baseList = cleanBase.length > 0 ? cleanBase : [`(1) Pelaksanaan ketentuan mengenai ${params.title.toLowerCase()} mengikat Para Pihak secara sah.`];
  const nextNum = baseList.length + 1;
  let stanceAyat = "";
  let extraBasis = "";
  let nextRisk = params.baselineRiskLevel === "Kritis" || params.baselineRiskLevel === "Perhatian" || params.baselineRiskLevel === "Standar" ? params.baselineRiskLevel : "Standar";
  const isPaymentClause = /nilai|pembayaran|harga|kompensasi|biaya|anggaran|termin|cicilan|keuangan/i.test(tLower);
  const isScopeOrObligationClause = /ruang lingkup|objek|pokok|hak|kewajiban|wewenang|penunjukan|tugas|pelaksanaan|jaminan/i.test(
    tLower
  );
  const isDefaultOrSanctionClause = /wanprestasi|kelalaian|sanksi|denda|pengakhiran|pemutusan|tanggung jawab|kerugian|sita|tuntutan/i.test(
    tLower
  );
  const isIpOrConfidentialityClause = /hak kekayaan intelektual|hki|hak cipta|kerahasiaan|data pribadi|publikasi/i.test(tLower);
  if (profile.mode === "pro_party_one") {
    if (isPaymentClause) {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Pertama] Setiap pencairan pembayaran oleh ${p1} hanya wajib dilakukan apabila seluruh tahapan hasil pekerjaan telah diverifikasi dan disetujui secara tertulis melalui Berita Acara Serah Terima (BAST) yang ditandatangani oleh ${p1}, serta ${p1} berhak menahan pembayaran (hak retensi) apabila terdapat ketidaksesuaian spesifikasi.`;
      extraBasis = "Pasal 1338 & Hak Retensi Pihak Pertama";
      nextRisk = "Perhatian";
    } else if (isDefaultOrSanctionClause) {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Pertama] Dalam hal ${p2} terlambat atau lalai memenuhi kewajibannya, ${p2} dikenakan denda keterlambatan sebesar 2\u2030 (dua per mil) per hari kalender dan wajib mengganti seluruh kerugian nyata yang diderita oleh ${p1}, serta ${p1} berhak mengakhiri Perjanjian ini secara sepihak dengan pemberitahuan tertulis 3 (tiga) hari kalender melalui pengesampingan Pasal 1266 dan Pasal 1267 KUHPerdata.`;
      extraBasis = "Pasal 1243, Pasal 1266 & Pasal 1267 KUHPerdata (Pro-Pihak Pertama)";
      nextRisk = "Kritis";
    } else if (isIpOrConfidentialityClause || isScopeOrObligationClause) {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Pertama] Seluruh hasil pekerjaan, laporan, desain, maupun Hak Kekayaan Intelektual yang timbul dari pelaksanaan Pasal ini secara otomatis menjadi milik penuh dan eksklusif ${p1} sejak saat diciptakan, dan ${p2} dilarang mengalihkan sebagian atau seluruh pelaksanaan kewajiban kepada pihak ketiga (sub-kontrak) tanpa izin tertulis terlebih dahulu dari ${p1}.`;
      extraBasis = "UU No. 28/2014 tentang Hak Cipta & Proteksi Eksklusif Pihak Pertama";
      nextRisk = "Perhatian";
    } else {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Pertama] Segala pelaksanaan ketentuan dalam Pasal ini wajib mengutamakan perlindungan kepentingan hukum dan standar kepatuhan ${p1}, serta setiap perubahan jadwal maupun teknis pelaksanaan hanya sah apabila disetujui secara tertulis oleh ${p1}.`;
      extraBasis = "Pasal 1338 KUHPerdata (Prioritas Perlindungan Pihak Pertama)";
    }
  } else if (profile.mode === "aggressive_party_one") {
    if (isPaymentClause) {
      stanceAyat = `(${nextNum}) [Proteksi Agresif Pihak Pertama] ${p1} memiliki hak perjumpaan utang (set-off otomatis sesuai Pasal 1425 KUHPerdata) untuk memotong langsung setiap denda keterlambatan, klaim kekurangan mutu, atau biaya perbaikan dari tagihan pembayaran ${p2} tanpa memerlukan persetujuan terlebih dahulu dari ${p2}.`;
      extraBasis = "Pasal 1425 & Pasal 1426 KUHPerdata (Set-Off Otomatis Pihak Pertama)";
      nextRisk = "Kritis";
    } else if (isDefaultOrSanctionClause) {
      stanceAyat = `(${nextNum}) [Proteksi Agresif Pihak Pertama] Tanggung jawab ganti rugi dan indemnifikasi oleh ${p2} kepada ${p1} atas setiap pelanggaran, kelalaian, atau tuntutan pihak ketiga bersifat penuh tanpa batas plafon maksimum (uncapped indemnity), serta ${p1} berwenang memutuskan Perjanjian ini seketika kapan saja tanpa kewajiban membayar kompensasi pengakhiran kepada ${p2}.`;
      extraBasis = "Pasal 1243, Pasal 1246 & Pengesampingan Pasal 1266 KUHPerdata (Uncapped Indemnity)";
      nextRisk = "Kritis";
    } else {
      stanceAyat = `(${nextNum}) [Proteksi Agresif Pihak Pertama] ${p1} memegang hak evaluasi dan hak veto mutlak atas kelayakan pelaksanaan Pasal ini; apabila menurut penilaian sepihak ${p1} terdapat ketidaksesuaian, maka ${p2} wajib melakukan perbaikan dan pemulihan penuh atas biaya ${p2} sendiri dalam waktu selambat-lambatnya 3x24 jam.`;
      extraBasis = "Pasal 1338 KUHPerdata & Hak Veto Mutlak Pihak Pertama";
      nextRisk = "Kritis";
    }
  } else if (profile.mode === "pro_party_two") {
    if (isPaymentClause) {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Kedua] Pembayaran Uang Muka (Down Payment) yang telah diterima oleh ${p2} bersifat mengikat dan tidak dapat ditarik kembali (non-refundable) atas pekerjaan yang telah berjalan; apabila ${p1} terlambat melakukan pembayaran melampaui 7 (tujuh) hari kalender dari tanggal jatuh tempo, maka ${p2} berhak menghentikan sementara seluruh pelaksanaan kewajiban (hak suspensi sesuai Pasal 1478 KUHPerdata) tanpa dianggap wanprestasi.`;
      extraBasis = "Pasal 1478 KUHPerdata (Exceptio Non Adimpleti Contractus \xB7 Pro-Pihak Kedua)";
      nextRisk = "Perhatian";
    } else if (isDefaultOrSanctionClause) {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Kedua] Jumlah maksimum akumulasi tanggung jawab ganti rugi atau denda yang dapat dibebankan kepada ${p2} dalam keadaan apa pun dibatasi setinggi-tingginya 10% (sepuluh persen) dari nilai pembayaran yang telah diterima ${p2} (Liability Cap sesuai Pasal 1247 KUHPerdata), dengan mengecualikan segala kerugian tidak langsung/konsekuensial serta wajib didahului masa perbaikan (cure period) selama 14 (empat belas) hari kalender.`;
      extraBasis = "Pasal 1247 & Pasal 1248 KUHPerdata (Limitation of Liability Pihak Kedua)";
      nextRisk = "Standar";
    } else if (isScopeOrObligationClause || isIpOrConfidentialityClause) {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Kedua] Apabila dalam waktu 5 (lima) Hari Kerja setelah penyerahan hasil pekerjaan ${p1} tidak memberikan tanggapan atau keberatan tertulis yang spesifik, maka hasil pekerjaan dinyatakan telah diterima dan disetujui secara sah demi hukum (Deemed Acceptance), serta pengalihan hak atas hasil pekerjaan hanya berlaku efektif setelah seluruh pembayaran dilunasi 100% (seratus persen) oleh ${p1}.`;
      extraBasis = "Asas Kepastian Hukum & Deemed Acceptance Perlindungan Pihak Kedua";
      nextRisk = "Standar";
    } else {
      stanceAyat = `(${nextNum}) [Proteksi Pihak Kedua] ${p2} dibebaskan dari segala tuntutan keterlambatan maupun sanksi apabila hambatan pelaksanaan timbul akibat keterlambatan penyediaan data, instruksi, atau persetujuan dari ${p1}, dan setiap permintaan tambahan di luar ruang lingkup awal wajib dituangkan dalam Addendum Biaya Tambahan (Change Order).`;
      extraBasis = "Pasal 1338 ayat (3) KUHPerdata (Perlindungan Hak Pelaksana / Pihak Kedua)";
    }
  } else if (profile.mode === "aggressive_party_two") {
    if (isPaymentClause) {
      stanceAyat = `(${nextNum}) [Proteksi Agresif Pihak Kedua] Seluruh termin pembayaran yang telah dibayarkan oleh ${p1} kepada ${p2} bersifat final dan 100% tidak dapat diminta kembali (strictly non-refundable) dalam kondisi apa pun, dan keterlambatan pelunasan tagihan oleh ${p1} dikenakan denda keterlambatan sebesar 2\u2030 (dua per mil) per hari untuk keuntungan ${p2}.`;
      extraBasis = "Pasal 1243 & Pasal 1382 KUHPerdata (Proteksi Pembayaran Mutlak Pihak Kedua)";
      nextRisk = "Perhatian";
    } else if (isDefaultOrSanctionClause) {
      stanceAyat = `(${nextNum}) [Proteksi Agresif Pihak Kedua] Plafon maksimum tanggung jawab hukum dan ganti rugi ${p2} dibatasi secara ketat maksimal 5% (lima persen) dari nilai fee bersih yang telah diterima ${p2} (Strict Liability Cap), serta ${p1} melepaskan hak untuk menuntut ganti rugi immateriil, kehilangan keuntungan (loss of profit), maupun pengakhiran sepihak tanpa melunasi seluruh pekerjaan yang telah dikerjakan oleh ${p2}.`;
      extraBasis = "Pasal 1247 KUHPerdata (Strict Liability Cap 5% Pihak Kedua)";
      nextRisk = "Standar";
    } else {
      stanceAyat = `(${nextNum}) [Proteksi Agresif Pihak Kedua] Hasil pekerjaan dianggap disetujui penuh secara otomatis (Deemed Approved) apabila ${p1} tidak memberikan umpan balik tertulis dalam 3x24 jam sejak diserahkan; seluruh metodologi, template dasar, dan Background IP tetap menjadi hak milik eksklusif ${p2}.`;
      extraBasis = "UU No. 28/2014 & Perlindungan Maksimum Pihak Kedua";
      nextRisk = "Standar";
    }
  } else if (profile.mode === "strict_conservative") {
    stanceAyat = `(${nextNum}) [Mitigasi Ketat & Konservatif] Setiap pemenuhan kewajiban dalam Pasal ini wajib dibuktikan dengan dokumen autentik atau Berita Acara Tertulis bermaterai Rp10.000 (UU No. 10/2020), mematuhi standar keamanan informasi & pelindungan data pribadi (UU No. 27/2022 tentang PDP), serta mengesampingkan Pasal 1266 dan Pasal 1267 KUHPerdata demi kepastian eksekusi hukum.`;
    extraBasis = "Pasal 1866, Pasal 1266 KUHPerdata & UU No. 27/2022 tentang PDP";
    nextRisk = isDefaultOrSanctionClause ? "Kritis" : "Perhatian";
  } else {
    stanceAyat = `(${nextNum}) [Keseimbangan Proporsional Para Pihak] Pelaksanaan hak, kewajiban, dan tanggung jawab dalam Pasal ini berlaku secara timbal balik, setara, dan proporsional bagi ${p1} maupun ${p2} berlandaskan asas itikad baik (Pasal 1338 ayat (3) KUHPerdata) dengan masa perbaikan bersama selama 14 (empat belas) hari kalender.`;
  }
  const updatedContent = [...baseList, stanceAyat];
  if (isPlainLugas) {
    updatedContent[0] = updatedContent[0].replace(/sebagaimana dimaksud pada/gi, "sesuai dengan").replace(/selanjutnya disebut sebagai/gi, "disebut");
  }
  if (isBilingual) {
    const enNote = profile.mode === "pro_party_one" || profile.mode === "aggressive_party_one" ? `(${updatedContent.length + 1}) [Bilingual Legal Summary: First-Party Protective Clause] All rights, remedies, deliverable approvals, and indemnification under this Article shall be construed primarily in favor of and for the legal protection of ${p1}.` : profile.mode === "pro_party_two" || profile.mode === "aggressive_party_two" ? `(${updatedContent.length + 1}) [Bilingual Legal Summary: Second-Party Protective Clause] ${p2} shall be protected by deemed acceptance, suspension rights upon late payment, and a strict limitation of liability cap under this Article.` : `(${updatedContent.length + 1}) [Bilingual Legal Summary: Balanced Reciprocal Clause] The rights and obligations under this Article shall apply equally, proportionally, and in good faith to both ${p1} and ${p2}.`;
    updatedContent.push(enNote);
  }
  const cleanBaseLegalBasis = params.baselineLegalBasis.split(" \xB7 ").filter(
    (part) => !part.includes("Pro-Pihak") && !part.includes("Set-Off Otomatis") && !part.includes("Uncapped Indemnity") && !part.includes("Hak Veto") && !part.includes("Limitation of Liability") && !part.includes("Strict Liability Cap") && !part.includes("Deemed Acceptance") && !part.includes("Hak Retensi") && !part.includes("Prioritas Perlindungan") && !part.includes("Perlindungan Hak Pelaksana") && !part.includes("Proteksi Pembayaran Mutlak") && !part.includes("Perlindungan Maksimum Pihak Kedua")
  ).join(" \xB7 ");
  const updatedLegalBasis = extraBasis && !cleanBaseLegalBasis.toLowerCase().includes(extraBasis.toLowerCase()) ? `${cleanBaseLegalBasis} \xB7 ${extraBasis}` : cleanBaseLegalBasis;
  return {
    content: updatedContent,
    legalBasis: updatedLegalBasis,
    riskLevel: nextRisk
  };
}
function buildStanceAuditNote(stance, partyOneName = "Pihak Pertama", partyTwoName = "Pihak Kedua") {
  const profile = getLegalStanceProfile(stance);
  if (profile.mode === "pro_party_one" || profile.mode === "aggressive_party_one") {
    return {
      title: `Posisi Proteksi Aktif: ${profile.badgeText} (Memihak ${partyOneName})`,
      severity: "Aman",
      recommendation: `Seluruh pasal telah disesuaikan untuk melindungi kepentingan hukum ${partyOneName} (Pihak Pertama), mencakup hak tahan/potong pembayaran, kepemilikan HKI eksklusif, denda keterlambatan atas ${partyTwoName}, dan hak pemutusan sepihak.`
    };
  }
  if (profile.mode === "pro_party_two" || profile.mode === "aggressive_party_two") {
    return {
      title: `Posisi Proteksi Aktif: ${profile.badgeText} (Memihak ${partyTwoName})`,
      severity: "Aman",
      recommendation: `Seluruh pasal telah disesuaikan untuk melindungi kepentingan hukum ${partyTwoName} (Pihak Kedua), mencakup DP non-refundable, hak penghentian pekerjaan jika pembayaran terlambat (Pasal 1478 KUHPerdata), Deemed Acceptance otomatis, dan Limitation of Liability Cap.`
    };
  }
  if (profile.mode === "strict_conservative") {
    return {
      title: `Posisi Proteksi Aktif: ${profile.badgeText}`,
      severity: "Perlu Verifikasi",
      recommendation: "Seluruh pasal menggunakan mitigasi risiko maksimum dengan syarat bukti tertulis bermaterai Rp10.000, kepatuhan UU PDP No. 27/2022, dan pengesampingan Pasal 1266 KUHPerdata."
    };
  }
  return {
    title: `Posisi Proteksi Aktif: ${profile.badgeText} (Adil bagi Kedua Pihak)`,
    severity: "Aman",
    recommendation: `Hak dan kewajiban antara ${partyOneName} dan ${partyTwoName} disusun secara berimbang dan proporsional sesuai Pasal 1338 ayat (3) KUHPerdata.`
  };
}
function extractPartyNamesFromPrompt(prompt) {
  const antaraMatch = prompt.match(
    /\bantara\s+([^,.;()]+?)(?:\s*\([^)]*\))?\s+(?:dan|dengan|&|serta)\s+([^,.;()]+?)(?:\s*\([^)]*\)|\s+(?:senilai|sebesar|selama|untuk|terkait|dengan|di\s+))/i
  );
  if (antaraMatch) {
    return {
      partyOneName: antaraMatch[1].trim(),
      partyTwoName: antaraMatch[2].trim()
    };
  }
  const dariKepadaMatch = prompt.match(
    /\bdari\s+([^,.;()]+?)(?:\s*\([^)]*\))?\s+kepada\s+([^,.;()]+?)(?:\s*\([^)]*\)|\s+(?:untuk|terkait|senilai|sebesar|tentang))/i
  );
  if (dariKepadaMatch) {
    return {
      partyOneName: dariKepadaMatch[1].trim(),
      partyTwoName: dariKepadaMatch[2].trim()
    };
  }
  return {
    partyOneName: "[Nama Pihak Pertama / Pemberi Mandat]",
    partyTwoName: "[Nama Pihak Kedua / Mitra Pelaksana]"
  };
}
function extractAmountFromPrompt(prompt) {
  const rpMatch = prompt.match(/Rp\.?\s*[\d.,]+(?:\s*(?:juta|miliar|ribu|jt|m))?/i);
  return rpMatch ? rpMatch[0].trim() : "[Nominal / Nilai Kesepakatan]";
}
function extractDurationFromPrompt(prompt) {
  const durMatch = prompt.match(/\b(\d+\s*(?:hari|minggu|bulan|tahun|jam|x\s*24\s*jam))\b/i);
  return durMatch ? durMatch[1].trim() : "12 (dua belas) bulan";
}
function extractCityFromPrompt(prompt) {
  const cities = [
    "Jakarta Selatan",
    "Jakarta Pusat",
    "Jakarta Barat",
    "Jakarta Timur",
    "Jakarta Utara",
    "Jakarta",
    "Bandung",
    "Surabaya",
    "Medan",
    "Semarang",
    "Yogyakarta",
    "Denpasar",
    "Makassar",
    "Tangerang",
    "Bekasi",
    "Depok",
    "Bogor"
  ];
  for (const c of cities) {
    if (new RegExp(`\\b${c}\\b`, "i").test(prompt)) {
      return c;
    }
  }
  return "Jakarta";
}
function buildUniversalDynamicDraftFromPrompt(params) {
  const rawPrompt = params.prompt.trim();
  const pLower = rawPrompt.toLowerCase();
  const domainCategory = params.criteria?.domainCategory || "Otomatis (Deteksi Cerdas dari Perintah)";
  const structureStyle = params.criteria?.structureStyle || "Otomatis Sesuai Konteks Dokumen";
  const customCriteria = (params.criteria?.customCriteria || "").trim();
  const { partyOneName, partyTwoName } = extractPartyNamesFromPrompt(rawPrompt);
  const amount = extractAmountFromPrompt(rawPrompt);
  const duration = extractDurationFromPrompt(rawPrompt);
  const city = extractCityFromPrompt(rawPrompt);
  const nowDate = (/* @__PURE__ */ new Date()).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  const isAcquisitionOrMna = /\b(akuisisi|pengambilalihan|merger|peleburan|jual beli saham|saham|share purchase|cspa|spa\b|pemegang saham|shareholder|founders agreement|joint venture|investasi saham|modal ventura|seri a|seed funding)\b/i.test(
    `${rawPrompt} ${domainCategory} ${customCriteria}`
  );
  const isEmploymentOrPkwt = !isAcquisitionOrMna && /\b(pkwt|pkwtt|perjanjian kerja|kontrak kerja|karyawan|pekerja|pegawai|uang kompensasi|pp\s*35|ketenagakerjaan|hubungan kerja)\b/i.test(
    `${rawPrompt} ${domainCategory}`
  );
  const isNdaOrConfidentiality = !isAcquisitionOrMna && /\b(nda|non-disclosure|perjanjian kerahasiaan|informasi rahasia|rahasia dagang)\b/i.test(
    `${rawPrompt} ${domainCategory}`
  );
  const isSkKeputusanOrSop = !isAcquisitionOrMna && (/\b(surat keputusan|sk pengangkatan|sk panitia|sk pengurus|sop|standar operasional prosedur|peraturan internal|kebijakan)\b/i.test(
    rawPrompt
  ) || /Surat Keputusan/i.test(structureStyle));
  const isLitigationOrSomasi = !isAcquisitionOrMna && (/\b(gugatan|somasi|teguran hukum|jawaban tergugat|eksepsi|replik|duplik|posita|petitum|pengaduan)\b/i.test(
    rawPrompt
  ) || /Berkas Litigasi/i.test(structureStyle));
  const isPersonalLoanOrStatement = !isAcquisitionOrMna && !isEmploymentOrPkwt && (/\b(pengakuan hutang|pengakuan utang|pinjam meminjam|hutang piutang|utang piutang|surat pernyataan pribadi|perdamaian|kekeluargaan|waris|hibah)\b/i.test(
    rawPrompt
  ) || /Surat Resmi/i.test(structureStyle));
  const isPropertyOrSale = !isAcquisitionOrMna && /\b(sewa|kos|kontrakan|rumah|apartemen|tanah|ruko|jual beli mobil|jual beli motor|jual beli barang|jual beli aset|kendaraan|ppjb)\b/i.test(
    rawPrompt
  );
  const isCreatorOrFreelanceOrUmkm = !isAcquisitionOrMna && /\b(endorsement|influencer|kreator|tiktok|instagram|reels|youtube|freelance|desain|fotografi|event organizer|wedding|bagi hasil|kedai|umkm|franchise|konsinyasi)\b/i.test(
    rawPrompt
  );
  const extraCriteriaClauseItems = [];
  if (customCriteria) {
    extraCriteriaClauseItems.push(
      `(1) Ketentuan Kriteria Khusus Pengguna: Para Pihak secara tegas menyepakati pemenuhan kriteria tambahan berikut dalam pelaksanaan dokumen ini: ${customCriteria}.`,
      `(2) Seluruh parameter khusus sebagaimana dimaksud pada ayat (1) menjadi bagian integral yang tidak terpisahkan dan mengikat secara penuh bagi masing-masing Pihak.`
    );
  }
  if (isAcquisitionOrMna) {
    const isSha = /pemegang saham|shareholder|founders|joint venture/i.test(rawPrompt);
    const p1Clean = partyOneName !== "[Nama Pihak Pertama / Pemberi Mandat]" ? partyOneName : "PT Mandala Investama Korporasi";
    const p2Clean = partyTwoName !== "[Nama Pihak Kedua / Mitra Pelaksana]" ? partyTwoName : "PT Sinar Mitra Holding";
    const roleOneMna = isSha ? "PIHAK PERTAMA (PEMEGang SAHAM / INVESTOR UTAMA)" : "PIHAK PERTAMA (PEMBELI / PIHAK PENGAKUISISI)";
    const roleTwoMna = isSha ? "PIHAK KEDUA (PEMEGANG SAHAM PENDIRI / MITRA)" : "PIHAK KEDUA (PENJUAL SAHAM / PERSEROAN TARGET)";
    const valAmount = amount !== "[Nominal / Nilai Kesepakatan]" ? amount : "Rp 25.000.000.000";
    const mnaDraft = {
      title: isSha ? "PERJANJIAN PEMEGANG SAHAM DAN INVESTASI KORPORASI (SHAREHOLDERS AGREEMENT)" : "PERJANJIAN PENGAMBILALIHAN (AKUISISI) DAN JUAL BELI SAHAM BERSYARAT",
      subtitle: rawPrompt.slice(0, 120) || "Pengambilalihan Saham Perseroan Terbatas sesuai UU No. 40 Tahun 2007 tentang Perseroan Terbatas",
      documentNumber: `No. 021/CSPA-MNA/X/2026`,
      category: "Korporasi & Akuisisi (M&A)",
      jurisdiction: `Hukum Republik Indonesia \xB7 BANI / Pengadilan Negeri ${city}`,
      effectiveDate: nowDate,
      openingText: `Pada hari ini, tanggal ${nowDate}, bertempat di ${city}, telah dibuat dan ditandatangani ${isSha ? "Perjanjian Pemegang Saham dan Investasi Korporasi" : "Perjanjian Pengambilalihan (Akuisisi) dan Jual Beli Saham Bersyarat"} (selanjutnya disebut "Perjanjian") oleh dan antara:`,
      partyOne: {
        name: p1Clean,
        role: roleOneMna,
        representative: `Direktur Utama ${p1Clean}`,
        address: `Kawasan Bisnis Sudirman, ${city}`,
        entityType: "PT",
        description: `Suatu perseroan terbatas yang didirikan secara sah berdasarkan hukum Negara Republik Indonesia (UU No. 40 Tahun 2007 tentang Perseroan Terbatas), berkedudukan di ${city}, dalam hal ini diwakili oleh Direktur Utama yang berwenang penuh berdasarkan Anggaran Dasar dan persetujuan organ perseroan, selanjutnya disebut sebagai "${roleOneMna}".`
      },
      partyTwo: {
        name: p2Clean,
        role: roleTwoMna,
        representative: `Direktur Utama ${p2Clean}`,
        address: `Kawasan Niaga Terpadu, ${city}`,
        entityType: "PT",
        description: `Suatu perseroan terbatas yang didirikan secara sah berdasarkan hukum Negara Republik Indonesia (UU No. 40 Tahun 2007 tentang Perseroan Terbatas), berkedudukan di ${city}, dalam hal ini diwakili oleh Direktur Utama yang telah memperoleh persetujuan Rapat Umum Pemegang Saham (RUPS), selanjutnya disebut sebagai "${roleTwoMna}".`
      },
      recitals: [
        `Bahwa Para Pihak bermaksud melaksanakan transaksi korporasi strategis berupa: ${rawPrompt};`,
        `Bahwa pelaksanaan Pengambilalihan (Akuisisi) dan/atau pengalihan hak atas saham Perseroan wajib tunduk pada ketentuan Pasal 55, Pasal 56, Pasal 125, Pasal 126, dan Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas ("UU PT");`,
        `Bahwa Para Pihak sepakat mengatur Syarat Pendahuluan (Conditions Precedent), pelaksanaan Uji Tuntas (Legal, Financial & Tax Due Diligence), Pernyataan dan Jaminan (Representations & Warranties), serta kepatuhan pelaporan Kemenkumham (AHU) dan Komisi Pengawas Persaingan Usaha (KPPU).`
      ],
      clauses: [
        {
          number: "Pasal 1",
          title: "OBJEK PENGAMBILALIHAN (AKUISISI) DAN STRUKTUR KEPEMILIKAN SAHAM",
          content: [
            `(1) Berdasarkan syarat dan ketentuan dalam Perjanjian ini, ${p2Clean} sepakat untuk mengalihkan dan menyerahkan hak kepemilikan atas saham kepada ${p1Clean}, dan ${p1Clean} sepakat untuk mengambil alih (mengakuisisi) saham tersebut sebagaimana dimaksud dalam perintah transaksi: ${rawPrompt}.`,
            `(2) Pengambilalihan saham sebagaimana dimaksud pada ayat (1) mengakibatkan beralihnya pengendalian atas Perseroan sesuai ketentuan Pasal 125 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas.`,
            `(3) Seluruh saham yang diakuisisi beralih beserta segala hak suara, hak atas dividen, dan hak memesan efek terlebih dahulu (Pre-Emptive Rights) yang melekat pada saham tersebut terhitung sejak Tanggal Penyelesaian (Closing Date).`
          ],
          legalBasis: "Pasal 55, Pasal 125 & Pasal 126 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)",
          riskLevel: "Kritis"
        },
        {
          number: "Pasal 2",
          title: "HARGA AKUISISI SAHAM, VALUASI DAN MEKANISME PEMBAYARAN (ESCROW / TERMIN)",
          content: [
            `(1) Total nilai transaksi Pengambilalihan (Harga Akuisisi Saham) yang disepakati oleh Para Pihak adalah sebesar ${valAmount}, yang dihitung berdasarkan valuasi laporan keuangan teraudit dan hasil Uji Tuntas (Due Diligence).`,
            `(2) Pembayaran Harga Akuisisi dilaksanakan secara bertahap atau melalui Rekening Bersama (Escrow Account) setelah seluruh Syarat Pendahuluan (Conditions Precedent) pada Pasal 3 terpenuhi secara lengkap dan Akta Pemindahan Hak atas Saham ditandatangani di hadapan Notaris.`,
            `(3) Pajak Penghasilan (PPh) atas pengalihan saham dan kewajiban perpajakan masing-masing Pihak wajib dilunasi sesuai ketentuan Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP).`
          ],
          legalBasis: "Pasal 1338 & Pasal 1457 KUHPerdata jo. UU No. 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan",
          riskLevel: "Kritis"
        },
        {
          number: "Pasal 3",
          title: "SYARAT PENDAHULUAN (CONDITIONS PRECEDENT), PENGUMUMAN KORAN 30 HARI & PERSETUJUAN RUPS",
          content: [
            `(1) Penyelesaian transaksi Akuisisi ini wajib didahului dengan pemenuhan Syarat Pendahuluan (Conditions Precedent) sesuai Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas dalam jangka waktu paling lambat ${duration}.`,
            `(2) Direksi wajib mengumumkan ringkasan Rancangan Pengambilalihan dalam sedikitnya 1 (satu) Surat Kabar berperedaran nasional serta memberitahukan secara tertulis kepada karyawan Perseroan paling lambat 30 (tiga puluh) Hari Kalender sebelum pemanggilan Rapat Umum Pemegang Saham (RUPS).`,
            `(3) Transaksi ini wajib memperoleh persetujuan sah dari RUPS dengan kuorum kehadiran dan suara minimal 3/4 (tiga perempat) bagian sesuai Pasal 89 UU PT, serta menyelesaikan setiap keberatan tertulis dari kreditur (apabila ada) sesuai Pasal 127 ayat (4) UU PT.`
          ],
          legalBasis: "Pasal 89, Pasal 126 & Pasal 127 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT)",
          riskLevel: "Kritis"
        },
        {
          number: "Pasal 4",
          title: "PERNYATAAN DAN JAMINAN KEPEMILIKAN SAHAM BEBAS BEBAN (REPRESENTATIONS & WARRANTIES)",
          content: [
            `(1) ${p2Clean} menyatakan dan menjamin secara penuh bahwa seluruh saham objek Akuisisi telah ditempatkan dan disetor penuh, merupakan milik sah yang terdaftar dalam Daftar Pemegang Saham (DPS), serta bebas dari segala ikatan gadai (pand), jaminan fidusia, sita jaminan, hak opsi pihak ketiga, maupun sengketa hukum apa pun (clean and clear title).`,
            `(2) ${p2Clean} menjamin bahwa laporan keuangan, status perizinan berusaha berbasis risiko (OSS-RBA), aset, dan kewajiban perpajakan Perseroan yang diungkapkan selama proses Uji Tuntas (Due Diligence) adalah benar, akurat, dan tidak menyembunyikan kewajiban material (undisclosed liabilities).`
          ],
          legalBasis: "Pasal 1320 & Pasal 1338 KUHPerdata jo. Pasal 50 & Pasal 55 UU No. 40 Tahun 2007 (UU PT)",
          riskLevel: "Perhatian"
        },
        {
          number: "Pasal 5",
          title: "PENYELESAIAN AKUISISI (CLOSING), AKTA PEMINDAHAN HAK, PELAPORAN AHU & NOTIFIKASI KPPU",
          content: [
            `(1) Sesuai Pasal 56 dan Pasal 128 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, penyelesaian pengambilalihan saham wajib dituangkan dalam Akta Pemindahan Hak atas Saham / Akta Pengambilalihan di hadapan Notaris dalam bahasa Indonesia.`,
            `(2) Direksi Perseroan wajib mencatat peralihan saham ke dalam Daftar Pemegang Saham (DPS) dan memberitahukan perubahan susunan pemegang saham kepada Menteri Hukum dan HAM RI melalui Sistem Administrasi Badan Hukum (SABH/AHU) selambat-lambatnya 30 (tiga puluh) Hari Kalender sejak tanggal pencatatan.`,
            `(3) Apabila nilai aset dan/atau nilai penjualan gabungan Para Pihak memenuhi ambang batas (threshold) Peraturan Pemerintah Nomor 57 Tahun 2010, ${p1Clean} wajib menyampaikan notifikasi pengambilalihan saham kepada Komisi Pengawas Persaingan Usaha (KPPU) selambat-lambatnya 30 (tiga puluh) Hari Kerja sejak tanggal efektif yuridis.`
          ],
          legalBasis: "Pasal 56 & Pasal 128 UU PT No. 40/2007 jo. Pasal 29 UU No. 5/1999 & PP No. 57 Tahun 2010 (KPPU)",
          riskLevel: "Kritis"
        },
        {
          number: "Pasal 6",
          title: "UJI TUNTAS (DUE DILIGENCE), KERAHASIAAN DATA ROOM & KEPATUHAN UU PDP",
          content: [
            `(1) Seluruh informasi korporasi, rahasia dagang, data karyawan, dan data pelanggan yang dipertukarkan dalam ruang data uji tuntas (Virtual Data Room / Due Diligence) bersifat sangat rahasia dan tunduk pada Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) serta UU Nomor 30 Tahun 2000 tentang Rahasia Dagang.`,
            `(2) Dalam hal terjadi insiden kebocoran atau kegagalan pelindungan data pribadi selama proses transaksi, Pihak yang mengalami insiden wajib menyampaikan pemberitahuan tertulis selambat-lambatnya 3 x 24 (tiga kali dua puluh empat) jam sesuai Pasal 46 UU PDP.`
          ],
          legalBasis: "UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) & UU No. 30 Tahun 2000 tentang Rahasia Dagang",
          riskLevel: "Perhatian"
        },
        ...extraCriteriaClauseItems.length > 0 ? [
          {
            number: "Pasal 7",
            title: "KETENTUAN KHUSUS TRANSAKSI & PARAMETER TAMBAHAN",
            content: extraCriteriaClauseItems,
            legalBasis: "Pasal 1338 KUHPerdata & UU No. 40 Tahun 2007 (UU PT)",
            riskLevel: "Perhatian"
          }
        ] : [],
        {
          number: extraCriteriaClauseItems.length > 0 ? "Pasal 8" : "Pasal 7",
          title: "GANTI RUGI LIABILITAS PRA-AKUISISI (INDEMNIFICATION), WANPRESTASI & PENGAKHIRAN",
          content: [
            `(1) ${p2Clean} wajib memberikan ganti rugi penuh (full indemnification) dan membebaskan ${p1Clean} serta Perseroan dari segala tuntutan pajak kurang bayar, denda regulasi, atau gugatan pihak ketiga yang timbul dari perbuatan atau periode sebelum Tanggal Penyelesaian Akuisisi (Closing Date) sesuai Pasal 1243 KUHPerdata.`,
            `(2) Para Pihak sepakat mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 Kitab Undang-Undang Hukum Perdata sehingga Perjanjian ini dapat diakhiri secara sepihak melalui pemberitahuan tertulis apabila Syarat Pendahuluan (Conditions Precedent) tidak terpenuhi hingga batas waktu akhir (Long Stop Date) atau terjadi pelanggaran material atas Pernyataan dan Jaminan.`
          ],
          legalBasis: "Pasal 1243, Pasal 1266 & Pasal 1267 KUHPerdata",
          riskLevel: "Kritis"
        },
        {
          number: extraCriteriaClauseItems.length > 0 ? "Pasal 9" : "Pasal 8",
          title: "HUKUM YANG BERLAKU DAN PENYELESAIAN SENGKETA ARBITRASE (BANI)",
          content: [
            `(1) Perjanjian ini diatur dan ditafsirkan berdasarkan Hukum Negara Republik Indonesia. Segala perselisihan yang timbul sehubungan dengan pelaksanaan Akuisisi ini akan diselesaikan terlebih dahulu secara musyawarah untuk mufakat dalam waktu 30 (tiga puluh) Hari Kalender.`,
            `(2) Apabila musyawarah tidak mencapai mufakat, Para Pihak sepakat menyelesaikan sengketa tersebut secara final dan mengikat (final and binding) melalui Badan Arbitrase Nasional Indonesia (BANI) di ${city} sesuai Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa.`
          ],
          legalBasis: "UU No. 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa",
          riskLevel: "Standar"
        }
      ],
      closingText: "Demikian Perjanjian Pengambilalihan (Akuisisi) dan Jual Beli Saham ini dibuat dalam rangkap 2 (dua) asli bermaterai cukup (Rp10.000,- sesuai UU No. 10 Tahun 2020 tentang Bea Meterai), ditandatangani oleh wakil sah Para Pihak beserta Saksi-Saksi, dan masing-masing memiliki kekuatan pembuktian hukum yang sama.",
      signingLocation: city,
      variables: [
        { key: "Pihak Pengakuisisi / Pembeli", value: p1Clean, category: "Para Pihak" },
        { key: "Pihak Penjual / Target", value: p2Clean, category: "Para Pihak" },
        { key: "Nilai Akuisisi Saham", value: valAmount, category: "Finansial" },
        { key: "Tenggat Conditions Precedent", value: duration, category: "Waktu" },
        { key: "Yurisdiksi / Forum Sengketa", value: `BANI ${city}`, category: "Yurisdiksi" }
      ],
      auditNotes: [
        buildStanceAuditNote(params.stance, p1Clean, p2Clean),
        {
          title: "Kepatuhan Prosedur Akuisisi Pasal 125\u2013127 UU PT No. 40/2007",
          severity: "Aman",
          recommendation: "Draf telah memuat kewajiban pengumuman surat kabar 30 hari sebelum RUPS, persetujuan RUPS kuorum 3/4, dan penyelesaian keberatan kreditur sesuai UU Perseroan Terbatas."
        },
        {
          title: "Pencatatan SABH Kemenkumham (Pasal 56 UU PT) & Notifikasi KPPU (PP 57/2010)",
          severity: "Perlu Verifikasi",
          recommendation: "Pastikan Akta Pemindahan Hak atas Saham dilaporkan ke Kemenkumham maksimal 30 hari kalender dan dievaluasi ambang batas wajib notifikasi KPPU maksimal 30 hari kerja."
        }
      ]
    };
    return applyProtectionStanceToDraftResult(mnaDraft, params.stance, params.language);
  }
  if (isEmploymentOrPkwt) {
    const p1Emp = partyOneName !== "[Nama Pihak Pertama / Pemberi Mandat]" ? partyOneName : "PT Sinar Teknologi Nusantara";
    const p2Emp = partyTwoName !== "[Nama Pihak Kedua / Mitra Pelaksana]" ? partyTwoName : "[Nama Lengkap Karyawan]";
    const wageAmount = amount !== "[Nominal / Nilai Kesepakatan]" ? amount : "Rp 18.500.000";
    const empDraft = {
      title: "PERJANJIAN KERJA WAKTU TERTENTU (PKWT)",
      subtitle: rawPrompt.slice(0, 120) || "Hubungan Kerja Berdasarkan UU Ketenagakerjaan & PP No. 35 Tahun 2021",
      documentNumber: `No. 034/HR-PKWT/X/2026`,
      category: "Ketenagakerjaan",
      jurisdiction: `Hukum Ketenagakerjaan RI \xB7 PHI pada PN ${city}`,
      effectiveDate: nowDate,
      openingText: `Pada hari ini, tanggal ${nowDate}, bertempat di ${city}, telah dibuat dan ditandatangani Perjanjian Kerja Waktu Tertentu ("PKWT") oleh dan antara:`,
      partyOne: {
        name: p1Emp,
        role: "PIHAK PERTAMA (PENGUSAHA / PERUSAHAAN)",
        representative: `Direktur SDM ${p1Emp}`,
        address: city,
        entityType: "PT",
        description: `Suatu perseroan terbatas yang didirikan berdasarkan hukum Republik Indonesia, berkedudukan di ${city}, selanjutnya disebut sebagai "PIHAK PERTAMA" atau "PERUSAHAAN".`
      },
      partyTwo: {
        name: p2Emp,
        role: "PIHAK KEDUA (PEKERJA / KARYAWAN)",
        representative: p2Emp,
        address: `[Alamat Lengkap Sesuai KTP di ${city}]`,
        entityType: "Individu",
        description: `Warga Negara Indonesia, cakap melakukan perbuatan hukum sesuai Pasal 1320 KUHPerdata dan UU Ketenagakerjaan, bertindak untuk diri sendiri, selanjutnya disebut sebagai "PIHAK KEDUA" atau "PEKERJA".`
      },
      recitals: [
        `Bahwa PERUSAHAAN membutuhkan tenaga profesional untuk melaksanakan pekerjaan sebagaimana diuraikan dalam: ${rawPrompt};`,
        `Bahwa hubungan kerja ini diselenggarakan berdasarkan ketentuan Undang-Undang Nomor 13 Tahun 2003 tentang Ketenagakerjaan sebagaimana diubah dengan Undang-Undang Nomor 6 Tahun 2023 serta Peraturan Pemerintah Nomor 35 Tahun 2021 tentang PKWT, Alih Daya, Waktu Kerja, Hubungan Kerja dan Waktu Istirahat, dan Pemutusan Hubungan Kerja ("PP No. 35 Tahun 2021").`
      ],
      clauses: [
        {
          number: "Pasal 1",
          title: "JABATAN, PENEMPATAN DAN RUANG LINGKUP PEKERJAAN",
          content: [
            `(1) PERUSAHAAN menerima dan mempekerjakan PEKERJA dengan rincian penugasan sebagai berikut: ${rawPrompt}.`,
            `(2) PEKERJA wajib melaksanakan tugas, target kinerja (KPI), dan tanggung jawab jabatan sesuai Uraian Pekerjaan (Job Description) serta Peraturan Perusahaan yang berlaku.`
          ],
          legalBasis: "Pasal 54 ayat (1) UU No. 13 Tahun 2003 & PP No. 35 Tahun 2021",
          riskLevel: "Standar"
        },
        {
          number: "Pasal 2",
          title: "JANGKA WAKTU PKWT DAN LARANGAN MASA PERCOBAAN (PROBATION)",
          content: [
            `(1) Perjanjian Kerja Waktu Tertentu (PKWT) ini berlaku untuk jangka waktu ${duration} terhitung efektif sejak tanggal ${nowDate}.`,
            `(2) Sesuai ketentuan Pasal 58 Undang-Undang Ketenagakerjaan jo. Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021, dalam PKWT ini tidak diberlakukan syarat masa percobaan kerja (probation), dan apabila disyaratkan maka masa percobaan tersebut batal demi hukum.`
          ],
          legalBasis: "Pasal 58 UU No. 13/2003 jo. Pasal 8 & Pasal 12 PP No. 35 Tahun 2021",
          riskLevel: "Kritis"
        },
        {
          number: "Pasal 3",
          title: "UPAH, TUNJANGAN, PAJAK PPh 21 DAN JAMINAN SOSIAL (BPJS)",
          content: [
            `(1) Atas pelaksanaan pekerjaan, PEKERJA berhak menerima kompensasi upah sebesar ${wageAmount} per bulan yang dibayarkan setiap akhir bulan melalui transfer rekening bank PEKERJA.`,
            `(2) PERUSAHAAN mendaftarkan PEKERJA dalam program BPJS Kesehatan dan BPJS Ketenagakerjaan serta melakukan pemotongan dan pelaporan Pajak Penghasilan Pasal 21 (PPh 21) sesuai ketentuan perpajakan yang berlaku.`
          ],
          legalBasis: "PP No. 36 Tahun 2021 tentang Pengupahan & UU No. 24 Tahun 2011 tentang BPJS",
          riskLevel: "Perhatian"
        },
        {
          number: "Pasal 4",
          title: "UANG KOMPENSASI BERAKHIRNYA PKWT (PP NO. 35 TAHUN 2021)",
          content: [
            `(1) Sesuai Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021, pada saat berakhirnya jangka waktu PKWT, PERUSAHAAN wajib memberikan Uang Kompensasi kepada PEKERJA yang telah mempunyai masa kerja paling sedikit 1 (satu) bulan secara terus-menerus.`,
            `(2) Besaran Uang Kompensasi PKWT untuk masa kerja 12 (dua belas) bulan terus-menerus adalah sebesar 1 (satu) bulan Upah, atau dihitung secara proporsional dengan rumus (Masa Kerja / 12) x 1 (satu) bulan Upah.`
          ],
          legalBasis: "Pasal 15, Pasal 16 & Pasal 17 PP No. 35 Tahun 2021",
          riskLevel: "Kritis"
        },
        {
          number: "Pasal 5",
          title: "KERAHASIAAN INFORMASI, DATA PRIBADI DAN HAK KEKAYAAN INTELEKTUAL",
          content: [
            `(1) PEKERJA wajib menjaga kerahasiaan seluruh data bisnis, kode sumber, dan Data Pribadi milik PERUSAHAAN sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) dan UU Nomor 30 Tahun 2000 tentang Rahasia Dagang.`,
            `(2) Sesuai Pasal 36 Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta, seluruh karya, inovasi, dan hasil pekerjaan yang dibuat PEKERJA dalam hubungan kerja merupakan milik eksklusif PERUSAHAAN.`
          ],
          legalBasis: "UU No. 27 Tahun 2022 (UU PDP) & Pasal 36 UU No. 28 Tahun 2014 tentang Hak Cipta",
          riskLevel: "Perhatian"
        },
        {
          number: "Pasal 6",
          title: "PENGAKHIRAN HUBUNGAN KERJA DAN PENYELESAIAN PERSELISIHAN (PPHI)",
          content: [
            `(1) Apabila salah satu Pihak mengakhiri hubungan kerja sebelum berakhirnya jangka waktu yang ditetapkan dalam PKWT bukan karena alasan keadaan memaksa, maka Pihak yang mengakhiri wajib memenuhi ketentuan ganti rugi dan Uang Kompensasi sesuai Pasal 62 UU Ketenagakerjaan jo. Pasal 17 PP No. 35 Tahun 2021.`,
            `(2) Setiap perselisihan hubungan industrial diselesaikan terlebih dahulu melalui perundingan bipartit secara musyawarah dalam 30 (tiga puluh) hari kerja, dan apabila tidak tercapai kesepakatan maka diselesaikan melalui mekanisme Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial (PPHI).`
          ],
          legalBasis: "Pasal 62 UU No. 13/2003, PP No. 35/2021 & UU No. 2 Tahun 2004 tentang PPHI",
          riskLevel: "Standar"
        }
      ],
      closingText: "Demikian Perjanjian Kerja Waktu Tertentu (PKWT) ini dibuat dalam rangkap 2 (dua) bermaterai cukup (Rp10.000,-) dan dicatatkan pada instansi ketenagakerjaan sesuai Pasal 14 PP No. 35 Tahun 2021.",
      signingLocation: city,
      variables: [
        { key: "Nama Perusahaan", value: p1Emp, category: "Para Pihak" },
        { key: "Nama Pekerja", value: p2Emp, category: "Para Pihak" },
        { key: "Upah / Kompensasi", value: wageAmount, category: "Finansial" },
        { key: "Masa Kontrak PKWT", value: duration, category: "Waktu" }
      ],
      auditNotes: [
        buildStanceAuditNote(params.stance, p1Emp, p2Emp),
        {
          title: "Kepatuhan PP No. 35 Tahun 2021 (Larangan Probation & Uang Kompensasi)",
          severity: "Aman",
          recommendation: "Pasal 2 dan Pasal 4 telah memuat larangan masa percobaan PKWT (Pasal 58 UU Ketenagakerjaan) serta rumus Uang Kompensasi PKWT sesuai Pasal 15-16 PP No. 35 Tahun 2021."
        }
      ]
    };
    return applyProtectionStanceToDraftResult(empDraft, params.stance, params.language);
  }
  if (isSkKeputusanOrSop) {
    const cleanTopic = rawPrompt.replace(/^(buatkan|tolong buatkan|susun|buat)\s+/i, "").replace(/^(surat keputusan|sk|sop)\s*(tentang|mengenai|untuk)?\s*/i, "").trim();
    return {
      title: /\bsop\b/i.test(rawPrompt) ? `STANDAR OPERASIONAL PROSEDUR (SOP) & PEDOMAN PELAKSANAAN` : `SURAT KEPUTUSAN RESMI TENTANG ${cleanTopic.slice(0, 65).toUpperCase()}`,
      subtitle: cleanTopic.slice(0, 110) || "Penetapan Keputusan, Mandat Tugas & Tata Kelola Resmi",
      documentNumber: `No. 018/SK-RESMI/X/2026`,
      category: "SK Keputusan / Organisasi / SOP",
      jurisdiction: `Ketentuan Hukum & Tata Kelola Organisasi \xB7 ${city}`,
      effectiveDate: nowDate,
      openingText: `Dengan Rahmat Tuhan Yang Maha Esa, Pimpinan / Penanggung Jawab yang bertanda tangan di bawah ini menetapkan Keputusan dan Pedoman Pelaksanaan sebagai berikut:`,
      partyOne: {
        name: partyOneName !== "[Nama Pihak Pertama / Pemberi Mandat]" ? partyOneName : "[Nama Pimpinan / Ketua Organisasi / Penetap Keputusan]",
        role: "PIHAK PENETAP KEPUTUSAN",
        representative: "[Nama Pejabat / Ketua Penandatangan]",
        address: city,
        description: "Bertindak dalam kapasitas resmi selaku Pimpinan / Penanggung Jawab yang berwenang menetapkan keputusan dan mandat pelaksanaan."
      },
      partyTwo: {
        name: partyTwoName !== "[Nama Pihak Kedua / Mitra Pelaksana]" ? partyTwoName : "[Nama Pelaksana / Tim / Panitia yang Ditunjuk]",
        role: "PELAKSANA MANDAT / PENERIMA SK",
        representative: "[Koordinator / Penanggung Jawab Pelaksana]",
        address: city,
        description: "Bertindak selaku pihak pelaksana yang menerima penugasan, wewenang, dan tanggung jawab sesuai ketetapan dalam dokumen ini."
      },
      recitals: [
        `Bahwa Menimbang: untuk kelancaran pelaksanaan "${rawPrompt}", dipandang perlu menetapkan dasar penugasan, struktur tanggung jawab, dan pedoman pelaksanaan yang jelas serta terukur;`,
        `Bahwa Mengingat: Anggaran Dasar / Anggaran Rumah Tangga, peraturan internal yang berlaku, serta asas akuntabilitas dan kepastian tata kelola di ${city};`,
        `Bahwa Memperhatikan: hasil musyawarah, kebutuhan operasional, serta kriteria pelaksanaan${customCriteria ? ` (${customCriteria})` : ""} yang telah ditetapkan.`
      ],
      clauses: [
        {
          number: "KETETAPAN KESATU",
          title: "PENUNJUKAN, POKOK KEPUTUSAN & RUANG LINGKUP MANDAT",
          content: [
            `(1) Menetapkan dan mengesahkan pelaksanaan: ${rawPrompt}.`,
            `(2) Menunjuk ${partyTwoName} selaku Pelaksana Mandat untuk menjalankan seluruh tugas, fungsi, dan tanggung jawab operasional sebagaimana dirincikan dalam keputusan ini dengan penuh integritas.`,
            `(3) Pelaksana Mandat berwenang melakukan koordinasi internal maupun eksternal sepanjang diperlukan untuk mencapai target yang telah ditetapkan.`
          ],
          legalBasis: "Tata Kelola Organisasi & Pasal 1338 KUHPerdata",
          riskLevel: "Standar"
        },
        {
          number: "KETETAPAN KEDUA",
          title: "RINCIAN TUGAS, WEWENANG & STANDAR PELAKSANAAN",
          content: [
            `(1) Pelaksana Mandat wajib menyusun rencana kerja, jadwal tahapan pelaksanaan, serta pembagian tugas teknis secara tertib dan terdokumentasi.`,
            `(2) Setiap pengambilan keputusan strategis yang berdampak pada perubahan ruang lingkup atau komitmen kepada pihak luar wajib memperoleh persetujuan tertulis terlebih dahulu dari Pihak Penetap Keputusan.`,
            ...customCriteria ? [
              `(3) Kriteria Khusus Pelaksanaan: Pelaksanaan wajib memenuhi ketentuan spesifik berikut: ${customCriteria}.`
            ] : []
          ],
          legalBasis: "Asas Akuntabilitas & Tata Kelola Resmi",
          riskLevel: "Perhatian"
        },
        {
          number: "KETETAPAN KETIGA",
          title: "ANGGARAN, PEMBIAYAAN & PERTANGGUNGJAWABAN (LPJ)",
          content: [
            `(1) Segala biaya dan anggaran pelaksanaan sehubungan dengan keputusan ini ditetapkan sebesar ${amount} yang dikelola secara transparan dan akuntabel sesuai bukti pengeluaran yang sah.`,
            `(2) Pelaksana Mandat wajib menyerahkan Laporan Pertanggungjawaban (LPJ) kegiatan dan keuangan secara tertulis selambat-lambatnya 14 (empat belas) hari kalender setelah kegiatan atau periode penugasan berakhir.`
          ],
          legalBasis: "Prinsip Transparansi & Akuntabilitas Keuangan",
          riskLevel: "Kritis"
        },
        {
          number: "KETETAPAN KEEMPAT",
          title: "MASA BERLAKU, EVALUASI & KETENTUAN PENUTUP",
          content: [
            `(1) Surat Keputusan / Pedoman ini mulai berlaku efektif sejak tanggal ditetapkan (${nowDate}) untuk jangka waktu ${duration}.`,
            `(2) Apabila di kemudian hari ditemukan terdapat kekeliruan dalam penetapan ini, maka akan dilakukan perbaikan dan penyesuaian sebagaimana mestinya.`
          ],
          legalBasis: "Ketentuan Administrasi & Hukum Perdata Indonesia",
          riskLevel: "Standar"
        }
      ],
      closingText: "Demikian Keputusan ini ditetapkan secara resmi untuk dilaksanakan sebagaimana mestinya dengan penuh tanggung jawab.",
      signingLocation: city,
      variables: [
        { key: "Pihak Penetap", value: partyOneName, category: "Para Pihak" },
        { key: "Pelaksana Mandat", value: partyTwoName, category: "Para Pihak" },
        { key: "Nilai / Anggaran", value: amount, category: "Finansial" },
        { key: "Masa Berlaku", value: duration, category: "Waktu" }
      ],
      auditNotes: [
        {
          title: "Kejelasan Mandat & Batas Kewenangan",
          severity: "Aman",
          recommendation: "Ketetapan Kesatu dan Kedua telah membatasi lingkup wewenang pelaksana agar tidak melampaui mandat."
        },
        {
          title: "Kewajiban Laporan Pertanggungjawaban (LPJ)",
          severity: "Perlu Verifikasi",
          recommendation: "Pastikan tenggat waktu penyerahan bukti kwitansi dan LPJ dipantau secara berkala."
        }
      ]
    };
  }
  if (isPersonalLoanOrStatement) {
    const isPeace = /perdamaian|kekeluargaan|kecelakaan|tuntutan/i.test(rawPrompt);
    const isLoan = /hutang|pinjam|cicil|modal/i.test(rawPrompt);
    const roleOne = isLoan ? "PIHAK PERTAMA (PEMBERI PINJAMAN / KREDITUR)" : isPeace ? "PIHAK PERTAMA" : "PIHAK YANG MENYATAKAN / PIHAK PERTAMA";
    const roleTwo = isLoan ? "PIHAK KEDUA (PENERIMA PINJAMAN / DEBITUR)" : isPeace ? "PIHAK KEDUA" : "PENERIMA PERNYATAAN / PIHAK KEDUA";
    return {
      title: isLoan ? "SURAT PERJANJIAN PINJAM MEMINJAM UANG & PENGAKUAN HUTANG" : isPeace ? "SURAT KESEPAKATAN PERDAMAIAN SECARA KEKELUARGAAN" : "SURAT PERNYATAAN & KESEPAKATAN BERSAMA",
      subtitle: rawPrompt.slice(0, 115),
      documentNumber: `No. 009/SPK-PRIBADI/X/2026`,
      category: "Dokumen Pribadi / Perorangan & Kekeluargaan",
      jurisdiction: `Hukum Perdata Indonesia \xB7 Musyawarah & PN ${city}`,
      effectiveDate: nowDate,
      openingText: `Pada hari ini, tanggal ${nowDate} bertempat di ${city}, kami yang bertanda tangan di bawah ini dalam keadaan sadar, sehat jasmani dan rohani, serta tanpa paksaan dari pihak mana pun:`,
      partyOne: {
        name: partyOneName,
        role: roleOne,
        representative: partyOneName,
        address: `[Alamat Lengkap Sesuai KTP di ${city}]`,
        description: `Warga Negara Indonesia, Pemegang NIK KTP: [Nomor NIK KTP Pihak Pertama], bertindak untuk dan atas nama diri sendiri, selanjutnya disebut sebagai "${roleOne}".`
      },
      partyTwo: {
        name: partyTwoName,
        role: roleTwo,
        representative: partyTwoName,
        address: `[Alamat Lengkap Sesuai KTP di ${city}]`,
        description: `Warga Negara Indonesia, Pemegang NIK KTP: [Nomor NIK KTP Pihak Kedua], bertindak untuk dan atas nama diri sendiri, selanjutnya disebut sebagai "${roleTwo}".`
      },
      recitals: [
        `Bahwa Para Pihak bermaksud menuangkan kesepakatan tertulis mengenai: ${rawPrompt};`,
        `Bahwa kesepakatan ini dibuat dengan itikad baik, rasa saling percaya, dan kekeluargaan namun tetap memiliki kekuatan pembuktian hukum yang sah dan mengikat sesuai Pasal 1320, Pasal 1338, dan Pasal 1867 KUHPerdata;`,
        ...customCriteria ? [`Bahwa Para Pihak juga menyepakati kriteria khusus: ${customCriteria}.`] : []
      ],
      clauses: [
        {
          number: "Pasal 1",
          title: "POKOK KESEPAKATAN & PERNYATAAN MENGIKAT",
          content: [
            `(1) Para Pihak dengan ini menerangkan dan menyepakati pelaksanaan pokok kesepakatan sebagai berikut: ${rawPrompt}.`,
            `(2) Nilai objek atau komitmen finansial yang disepakati dalam dokumen ini adalah sebesar ${amount} yang telah diterima/disepakati secara sah oleh Para Pihak.`
          ],
          legalBasis: "Pasal 1320 & Pasal 1338 KUHPerdata",
          riskLevel: "Standar"
        },
        {
          number: "Pasal 2",
          title: "JADWAL PELAKSANAAN, TATA CARA PEMBAYARAN & BUKTI TERTULIS",
          content: [
            `(1) Pelaksanaan kewajiban atau pelunasan sebagaimana dimaksud dalam Pasal 1 berlaku untuk jangka waktu ${duration} terhitung sejak tanggal ${nowDate}.`,
            `(2) Setiap penyerahan uang, cicilan, atau pemenuhan kewajiban wajib disertai bukti transfer bank atau tanda terima tertulis (kwitansi) yang ditandatangani oleh Pihak yang menerima.`
          ],
          legalBasis: "Pasal 1382 & Pasal 1866 KUHPerdata",
          riskLevel: "Perhatian"
        },
        {
          number: "Pasal 3",
          title: isPeace ? "PEMBEBASAN TUNTUTAN HUKUM (ACQUIT ET DE CHARGE)" : "JAMINAN KEPASTIAN & KONSEKUENSI KETERLAMBATAN",
          content: isPeace ? [
            `(1) Dengan telah dilaksanakannya kesepakatan perdamaian dan kompensasi sebagaimana diatur dalam Surat Kesepakatan ini, maka persoalan di antara Para Pihak dinyatakan selesai secara tuntas.`,
            `(2) Kedua belah Pihak berjanji tidak akan mengajukan tuntutan hukum baru, baik secara perdata maupun pidana, sehubungan dengan peristiwa tersebut di kemudian hari (Pasal 1851 KUHPerdata tentang Perdamaian).`
          ] : [
            `(1) Demi menjamin kepastian pemenuhan kewajiban sebesar ${amount}, Pihak yang berkewajiban memberikan jaminan itikad baik dan kesanggupan penuh sesuai yang disebutkan dalam kesepakatan ini.`,
            `(2) Apabila terjadi keterlambatan pemenuhan kewajiban melampaui tenggat waktu yang disepakati, Para Pihak akan mengutamakan pemberitahuan dan musyawarah maksimal 7 (tujuh) hari kalender sebelum menempuh langkah penyelesaian hukum lebih lanjut.`
          ],
          legalBasis: isPeace ? "Pasal 1851 & Pasal 1858 KUHPerdata" : "Pasal 1131 & Pasal 1243 KUHPerdata",
          riskLevel: "Kritis"
        },
        {
          number: "Pasal 4",
          title: "SAKSI-SAKSI, KETENTUAN TAMBAHAN & PENYELESAIAN SECARA KEKELUARGAAN",
          content: [
            `(1) Segala hal yang belum cukup diatur dalam dokumen ini akan diputuskan bersama secara musyawarah dan kekeluargaan oleh Para Pihak.`,
            `(2) Dokumen ini dibuat di hadapan 2 (dua) orang Saksi yang turut membubuhkan tanda tangan untuk memperkuat keabsahan pembuktian.`,
            ...extraCriteriaClauseItems.length > 0 ? [`(3) ${extraCriteriaClauseItems[0].replace(/^\(\d+\)\s*/, "")}`] : []
          ],
          legalBasis: "Pasal 1867 KUHPerdata & UU No. 10/2020 tentang Bea Meterai",
          riskLevel: "Standar"
        }
      ],
      closingText: "Demikian Surat Kesepakatan / Pernyataan ini dibuat dengan sebenarnya dalam rangkap 2 (dua) bermaterai cukup (Rp10.000), ditandatangani oleh Para Pihak beserta Saksi-Saksi, dan masing-masing mempunyai kekuatan hukum pembuktian yang sama.",
      signingLocation: city,
      variables: [
        { key: "Nama Pihak Pertama", value: partyOneName, category: "Para Pihak" },
        { key: "Nama Pihak Kedua", value: partyTwoName, category: "Para Pihak" },
        { key: "Nilai Kesepakatan", value: amount, category: "Finansial" },
        { key: "Jangka Waktu", value: duration, category: "Waktu" },
        { key: "Kota Penandatanganan", value: city, category: "Yurisdiksi" }
      ],
      auditNotes: [
        {
          title: "Kekuatan Pembuktian Akta di Bawah Tangan",
          severity: "Aman",
          recommendation: "Penandatanganan di atas meterai Rp10.000 dengan 2 orang saksi dewasa memberikan kekuatan pembuktian sempurna sesuai Pasal 1875 KUHPerdata."
        },
        {
          title: "Kelengkapan Identitas NIK KTP",
          severity: "Perlu Verifikasi",
          recommendation: "Pastikan nomor NIK KTP kedua belah pihak dan saksi diisi sesuai kartu identitas asli."
        }
      ]
    };
  }
  if (isLitigationOrSomasi) {
    const isSomasi = /somasi|teguran/i.test(rawPrompt);
    return {
      title: isSomasi ? "SURAT SOMASI PERTAMA DAN TERAKHIR (TEGURAN HUKUM RESMI)" : "NASKAH GUGATAN / TUNTUTAN HUKUM PERDATA",
      subtitle: rawPrompt.slice(0, 115),
      documentNumber: `No. 027/LIT-HUKUM/X/2026`,
      category: "Litigasi, Somasi & Sengketa Hukum",
      jurisdiction: `Pengadilan Negeri ${city} \xB7 Hukum Acara Perdata Indonesia`,
      effectiveDate: nowDate,
      openingText: isSomasi ? `Kepada Yth. ${partyTwoName} di ${city}. Dengan hormat, bersama ini kami menyampaikan Somasi / Teguran Hukum Resmi sehubungan dengan permasalahan hukum berikut:` : `Kepada Yth. Ketua Pengadilan Negeri ${city}. Dengan hormat, yang bertanda tangan di bawah ini mengajukan Gugatan / Permohonan Hukum dengan uraian sebagai berikut:`,
      partyOne: {
        name: partyOneName,
        role: isSomasi ? "PIHAK PEMBERI SOMASI (KREDITUR / KLIEN)" : "PENGGUGAT / PEMOHON",
        representative: partyOneName,
        address: city,
        description: `Bertindak sebagai Pihak yang menuntut pemenuhan hak dan pemulihan kerugian berdasarkan hukum yang berlaku.`
      },
      partyTwo: {
        name: partyTwoName,
        role: isSomasi ? "PIHAK TERTEGUR / DEBITUR" : "TERGUGAT / TERMOHON",
        representative: partyTwoName,
        address: city,
        description: `Pihak yang dituntut untuk memenuhi kewajiban prestasi dan/atau pertanggungjawaban hukum.`
      },
      recitals: [
        `Bahwa terdapat hubungan hukum dan fakta peristiwa sebagai berikut: ${rawPrompt};`,
        `Bahwa hingga diterbitkannya dokumen ini, kewajiban hukum senilai ${amount} belum diselesaikan sebagaimana mestinya sehingga menimbulkan kerugian nyata bagi ${partyOneName};`,
        ...customCriteria ? [`Bahwa kriteria dan tuntutan khusus dalam perkara ini mencakup: ${customCriteria}.`] : []
      ],
      clauses: [
        {
          number: "BAGIAN I",
          title: "DUDUK PERKARA & FAKTA HUKUM (POSITA)",
          content: [
            `(1) Bahwa hubungan hukum antara ${partyOneName} dan ${partyTwoName} didasarkan pada fakta dan kesepakatan mengenai: ${rawPrompt}.`,
            `(2) Bahwa berdasarkan jadwal dan kewajiban yang telah ditentukan, ${partyTwoName} seharusnya telah melaksanakan kewajibannya secara utuh, namun faktanya lalai (wanprestasi) meskipun telah diberikan peringatan secara patut.`
          ],
          legalBasis: "Pasal 1238 & Pasal 1243 KUHPerdata",
          riskLevel: "Kritis"
        },
        {
          number: "BAGIAN II",
          title: "KUALIFIKASI WANPRESTASI / PERBUATAN MELAWAN HUKUM & RINCIAN KERUGIAN",
          content: [
            `(1) Bahwa tindakan atau kelalaian ${partyTwoName} tersebut secara sah memenuhi unsur pelanggaran kewajiban hukum yang merugikan ${partyOneName} sebesar ${amount}.`,
            `(2) Bahwa selain kerugian materiil pokok sebesar ${amount}, keterlambatan penyelesaian juga menimbulkan kerugian immateriil dan biaya penanganan hukum yang wajib dipertanggungjawabkan oleh ${partyTwoName}.`
          ],
          legalBasis: "Pasal 1246, Pasal 1248 & Pasal 1365 KUHPerdata",
          riskLevel: "Kritis"
        },
        {
          number: "BAGIAN III",
          title: isSomasi ? "PERINTAH PEMENUHAN KEWAJIBAN & TENGGAT WAKTU TERAKHIR" : "PERMOHONAN SITA JAMINAN (CONSERVATOIR BESLAG) & PUTUSAN SERTA-MERTA",
          content: isSomasi ? [
            `(1) Melalui Somasi ini, kami memberikan kesempatan terakhir kepada ${partyTwoName} untuk melunasi/menyelesaikan seluruh kewajibannya selambat-lambatnya dalam waktu 7 (tujuh) hari kalender sejak tanggal surat ini.`,
            `(2) Apabila dalam tenggat waktu tersebut ${partyTwoName} tetap tidak menunjukkan itikad baik, maka kami akan segera menempuh upaya hukum litigasi perdata dan/atau laporan hukum yang berlaku tanpa teguran lagi.`
          ] : [
            `(1) Guna menjamin agar gugatan ini tidak sia-sia (illusoir), Penggugat mohon agar diletakkan Sita Jaminan (Conservatoir Beslag) terhadap harta kekayaan Tergugat.`,
            `(2) Mengingat gugatan ini didukung bukti-bukti autentik yang kuat, Penggugat mohon agar putusan dapat dijalankan terlebih dahulu meskipun ada upaya hukum (uitvoerbaar bij voorraad).`
          ],
          legalBasis: "Pasal 227 HIR & Pasal 180 ayat (1) HIR",
          riskLevel: "Perhatian"
        },
        {
          number: "BAGIAN IV",
          title: "TUNTUTAN HUKUM (PETITUM)",
          content: [
            `(1) Menerima dan mengabulkan tuntutan/permohonan ${partyOneName} untuk seluruhnya.`,
            `(2) Menyatakan ${partyTwoName} telah sah melakukan kelalaian/wanprestasi dan menghukum ${partyTwoName} untuk membayar lunas kewajiban sebesar ${amount} secara tunai dan seketika.`,
            ...customCriteria ? [`(3) Menetapkan tuntutan tambahan: ${customCriteria}.`] : []
          ],
          legalBasis: "Hukum Acara Perdata (HIR / RBg)",
          riskLevel: "Standar"
        }
      ],
      closingText: "Demikian naskah hukum ini kami sampaikan dengan tegas untuk menjadi perhatian serius dan ditindaklanjuti sebagaimana mestinya.",
      signingLocation: city,
      variables: [
        { key: "Pihak Penuntut / Penggugat", value: partyOneName, category: "Para Pihak" },
        { key: "Pihak Tertegur / Tergugat", value: partyTwoName, category: "Para Pihak" },
        { key: "Nilai Tuntutan / Sengketa", value: amount, category: "Finansial" },
        { key: "Forum / Kota", value: city, category: "Yurisdiksi" }
      ],
      auditNotes: [
        {
          title: "Kelengkapan Alat Bukti Tertulis (Pasal 164 HIR)",
          severity: "Krusial",
          recommendation: "Siapkan bukti perjanjian/invoice asli, bukti transfer, dan riwayat korespondensi sebelum mendaftarkan berkas."
        }
      ]
    };
  }
  let docTitle = "PERJANJIAN & KESEPAKATAN HUKUM";
  let docCategory = domainCategory !== "Otomatis (Deteksi Cerdas dari Perintah)" ? domainCategory : "Perjanjian & Dokumen Dinamis";
  let role1 = "PIHAK PERTAMA";
  let role2 = "PIHAK KEDUA";
  if (isPropertyOrSale) {
    if (/jual beli/i.test(rawPrompt)) {
      docTitle = "SURAT PERJANJIAN JUAL BELI & PENYERAHAN HAK";
      docCategory = "Jual Beli Aset / Properti / Kendaraan";
      role1 = "PIHAK PERTAMA (PENJUAL)";
      role2 = "PIHAK KEDUA (PEMBELI)";
    } else {
      docTitle = "PERJANJIAN SEWA MENYEWA";
      docCategory = "Properti & Sewa Menyewa";
      role1 = "PIHAK PERTAMA (PEMILIK / YANG MENYEWAKAN)";
      role2 = "PIHAK KEDUA (PENYEWA)";
    }
  } else if (isCreatorOrFreelanceOrUmkm) {
    if (/endorse|influencer|kreator|tiktok|instagram/i.test(rawPrompt)) {
      docTitle = "PERJANJIAN KERJASAMA ENDORSEMENT & CONTENT CREATOR (KOL)";
      docCategory = "Kreator, Influencer & Media Kreatif";
      role1 = "PIHAK PERTAMA (BRAND / PEMBERI KERJA)";
      role2 = "PIHAK KEDUA (CONTENT CREATOR / TALENT)";
    } else if (/bagi hasil|investasi|kedai|umkm|kemitraan/i.test(rawPrompt)) {
      docTitle = "PERJANJIAN KERJASAMA KEMITRAAN & BAGI HASIL USAHA";
      docCategory = "Kemitraan Usaha & UMKM";
      role1 = "PIHAK PERTAMA (MITRA PEMODAL)";
      role2 = "PIHAK KEDUA (MITRA PENGELOLA)";
    } else {
      docTitle = "PERJANJIAN JASA PROFESIONAL & FREELANCE";
      docCategory = "Freelance & Jasa Kreatif";
      role1 = "PIHAK PERTAMA (KLIEN)";
      role2 = "PIHAK KEDUA (PELAKSANA / FREELANCER)";
    }
  } else {
    const cleanedHeading = rawPrompt.replace(/^(buatkan|tolong buatkan|susun|buat)\s+(draf|dokumen|surat|kontrak|perjanjian)?\s*/i, "").split(/[,.]/)[0].trim().slice(0, 65).toUpperCase();
    if (cleanedHeading.length > 5) {
      docTitle = `DOKUMEN KESEPAKATAN: ${cleanedHeading}`;
    }
  }
  const rawResult = {
    title: docTitle,
    subtitle: rawPrompt.slice(0, 120),
    documentNumber: `No. 015/DOC-DYN/X/2026`,
    category: docCategory,
    jurisdiction: `Hukum Republik Indonesia \xB7 ${city}`,
    effectiveDate: nowDate,
    openingText: `Pada hari ini, tanggal ${nowDate}, bertempat di ${city}, telah dibuat dan disepakati dokumen hukum oleh dan antara:`,
    partyOne: {
      name: partyOneName,
      role: role1,
      representative: partyOneName,
      address: `[Alamat Lengkap di ${city}]`,
      description: `Bertindak dalam kapasitas hukumnya yang sah untuk dan atas nama ${partyOneName}, selanjutnya disebut sebagai "${role1}".`
    },
    partyTwo: {
      name: partyTwoName,
      role: role2,
      representative: partyTwoName,
      address: `[Alamat Lengkap di ${city}]`,
      description: `Bertindak dalam kapasitas hukumnya yang sah untuk dan atas nama ${partyTwoName}, selanjutnya disebut sebagai "${role2}".`
    },
    recitals: [
      `Bahwa Para Pihak sepakat untuk mengadakan perikatan dan pengaturan tertulis mengenai: ${rawPrompt};`,
      `Bahwa konstruksi hukum perjanjian ini disusun dengan posisi proteksi "${getLegalStanceProfile(params.stance).shortLabel}" (${getLegalStanceProfile(params.stance).favoredPartyLabel});`,
      ...customCriteria ? [`Bahwa Para Pihak menetapkan kriteria khusus pelaksanaan yaitu: ${customCriteria}.`] : [
        `Bahwa Para Pihak menjamin kecakapan bertindak dan itikad baik sesuai Pasal 1320 dan Pasal 1338 Kitab Undang-Undang Hukum Perdata.`
      ]
    ],
    clauses: [
      {
        number: "Pasal 1",
        title: "OBJEK, MAKSUD & RUANG LINGKUP KESEPAKATAN",
        content: [
          `(1) Para Pihak dengan ini sepakat untuk melaksanakan kesepakatan dengan rincian pokok sebagai berikut: ${rawPrompt}.`,
          `(2) Pelaksanaan ruang lingkup sebagaimana dimaksud pada ayat (1) wajib mengacu pada spesifikasi, standar mutu, dan kriteria yang telah disetujui bersama oleh ${partyOneName} dan ${partyTwoName}.`
        ],
        legalBasis: "Pasal 1320 & Pasal 1338 KUHPerdata",
        riskLevel: "Standar"
      },
      {
        number: "Pasal 2",
        title: "JANGKA WAKTU & JADWAL PELAKSANAAN",
        content: [
          `(1) Kesepakatan ini berlaku efektif selama ${duration} terhitung sejak tanggal ${nowDate}, dan dapat diperpanjang atau disesuaikan berdasarkan kesepakatan tertulis Para Pihak.`,
          `(2) Masing-masing Pihak wajib mematuhi tenggat waktu penyerahan maupun pelaksanaan kewajiban tepat sesuai jadwal yang telah ditentukan.`
        ],
        legalBasis: "Pasal 1238 & Pasal 1338 KUHPerdata",
        riskLevel: "Standar"
      },
      {
        number: "Pasal 3",
        title: "NILAI TRANSAKSI, KOMPENSASI & TATA CARA PEMBAYARAN",
        content: [
          `(1) Nilai kesepakatan, biaya, atau kompensasi yang disetujui oleh Para Pihak adalah sebesar ${amount}.`,
          `(2) Pembayaran dilakukan melalui rekening resmi yang disepakati dengan bukti pembayaran tertulis yang sah sesuai tahapan/ketentuan dalam perintah kesepakatan ini.`
        ],
        legalBasis: "Pasal 1382 KUHPerdata & UU Mata Uang No. 7/2011",
        riskLevel: "Perhatian"
      },
      {
        number: "Pasal 4",
        title: "HAK, KEWAJIBAN & JAMINAN PARA PIHAK",
        content: [
          `(1) ${role1} berhak menerima pemenuhan prestasi sesuai standar yang dijanjikan serta berkewajiban memenuhi komitmen pembayaran/penyerahan hak secara tepat waktu.`,
          `(2) ${role2} berkewajiban melaksanakan kewajibannya secara jujur, profesional, bebas dari cacat tersembunyi ataupun klaim pihak ketiga, serta berhak memperoleh perlindungan hukum yang seimbang.`
        ],
        legalBasis: "Pasal 1338 ayat (3) & Pasal 1491 KUHPerdata",
        riskLevel: "Perhatian"
      },
      ...extraCriteriaClauseItems.length > 0 ? [
        {
          number: "Pasal 5",
          title: "KETENTUAN KRITERIA KHUSUS & SYARAT TAMBAHAN",
          content: extraCriteriaClauseItems,
          legalBasis: "Asas Kebebasan Berkontrak (Pasal 1338 KUHPerdata)",
          riskLevel: "Perhatian"
        }
      ] : [],
      {
        number: extraCriteriaClauseItems.length > 0 ? "Pasal 6" : "Pasal 5",
        title: "KELALAIAN (WANPRESTASI), SANKSI & PEMULIHAN HAK",
        content: [
          `(1) Apabila salah satu Pihak melanggar atau tidak memenuhi kewajibannya sesuai kesepakatan ini, Pihak yang dirugikan berhak memberikan teguran tertulis dengan batas waktu perbaikan selama 7 (tujuh) hari kalender.`,
          `(2) Segala kerugian nyata yang timbul akibat kelalaian atau pelanggaran kesepakatan wajib dipertanggungjawabkan secara proporsional dengan batas ganti rugi yang terukur serta mengesampingkan Pasal 1266 KUHPerdata untuk pengakhiran efektif.`
        ],
        legalBasis: "Pasal 1243, Pasal 1249 & Pasal 1266 KUHPerdata",
        riskLevel: "Kritis"
      },
      {
        number: extraCriteriaClauseItems.length > 0 ? "Pasal 7" : "Pasal 6",
        title: "KEADAAN KAHAR (FORCE MAJEURE) & PENYELESAIAN PERSELISIHAN",
        content: [
          `(1) Para Pihak dibebaskan dari tanggung jawab atas keterlambatan akibat peristiwa di luar kendali wajar (Force Majeure) sesuai Pasal 1244\u20131245 KUHPerdata sepanjang diberitahukan tertulis maksimal 7 (tujuh) hari kalender.`,
          `(2) Setiap perselisihan yang timbul akan diselesaikan terlebih dahulu secara musyawarah untuk mufakat dalam 30 (tiga puluh) hari kalender, dan apabila tidak tercapai kesepakatan maka diselesaikan melalui forum hukum di ${city}.`
        ],
        legalBasis: "Pasal 1244, 1245 & Pasal 1851 KUHPerdata",
        riskLevel: "Standar"
      }
    ],
    closingText: "Demikian dokumen kesepakatan ini dibuat dalam rangkap 2 (dua) bermaterai cukup dan masing-masing memiliki kekuatan hukum yang sama sejak ditandatangani oleh Para Pihak.",
    signingLocation: city,
    variables: [
      { key: "Pihak Pertama", value: partyOneName, category: "Para Pihak" },
      { key: "Pihak Kedua", value: partyTwoName, category: "Para Pihak" },
      { key: "Nilai / Kompensasi", value: amount, category: "Finansial" },
      { key: "Jangka Waktu", value: duration, category: "Waktu" },
      { key: "Kota / Yurisdiksi", value: city, category: "Yurisdiksi" }
    ],
    auditNotes: [
      buildStanceAuditNote(params.stance, partyOneName, partyTwoName),
      {
        title: "Kesesuaian Draf dengan Perintah & Kriteria Dinamis",
        severity: "Aman",
        recommendation: "Struktur dokumen, peran para pihak, dan pasal-pasal telah disesuaikan secara dinamis mengikuti perintah dan kriteria spesifik Anda."
      }
    ]
  };
  const combinedContextText = `${rawPrompt} ${customCriteria} ${domainCategory} ${rawResult.clauses.map((c) => `${c.title} ${(c.content || []).join(" ")}`).join(" ")}`;
  const hasPrivacyKeywordsInDraft = /data\s+pribadi|informasi\s+pribadi|personal\s+data|privasi|kebocoran\s+data|data\s+breach|pengendali\s+data|prosesor\s+data|pemroses\s+data|subjek\s+data|nomor\s+induk\s+kependudukan|\bnik\b|\bktp\b|rekam\s+medis|biometrik|identitas\s+pengguna/i.test(
    combinedContextText
  );
  const alreadyHasPdpClauseInDraft = rawResult.clauses.some(
    (c) => /pelindungan\s+data\s+pribadi|perlindungan\s+data\s+pribadi|\bdata\s+pribadi\b|\buu\s*pdp\b/i.test(
      `${c.title} ${c.legalBasis}`
    )
  );
  if (hasPrivacyKeywordsInDraft && !alreadyHasPdpClauseInDraft) {
    const nextClauseNum = rawResult.clauses.length + 1;
    rawResult.clauses.push({
      number: `Pasal ${nextClauseNum}`,
      title: "PELINDUNGAN DATA PRIBADI (UU NO. 27 TAHUN 2022)",
      content: [
        `(1) Para Pihak mengakui dan menyepakati bahwa setiap pemrosesan Data Pribadi dalam pelaksanaan Perjanjian ini wajib tunduk sepenuhnya pada ketentuan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).`,
        `(2) Masing-masing Pihak yang memproses Data Pribadi wajib memiliki dasar pemrosesan yang sah sesuai Pasal 20 UU PDP, menjaga kerahasiaan identitas Subjek Data Pribadi, dan menerapkan standar pengamanan teknis serta enkripsi sesuai Pasal 35 UU PDP.`,
        `(3) Dalam hal terjadi insiden kegagalan pelindungan data pribadi (data breach) atau kebocoran data, Pihak yang mengalami insiden wajib memberitahukan secara tertulis kepada Pihak lainnya dan Lembaga Pengawas PDP paling lambat 3 x 24 (tiga kali dua puluh empat) jam sesuai Pasal 46 UU PDP.`,
        `(4) Para Pihak menjamin pemenuhan hak-hak Subjek Data Pribadi (Pasal 5 sampai dengan Pasal 13 UU PDP) serta bertanggung jawab penuh secara perdata atas segala kerugian nyata yang timbul akibat kebocoran atau penyalahgunaan data pribadi.`
      ],
      legalBasis: "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (Pasal 20, Pasal 35, Pasal 46, Pasal 51 & Pasal 67)",
      riskLevel: "Kritis"
    });
    rawResult.auditNotes.push({
      title: "Kepatuhan Pelindungan Data Pribadi (UU PDP No. 27/2022)",
      severity: "Aman",
      recommendation: "Klausul Pelindungan Data Pribadi otomatis disertakan karena terdeteksi kata kunci privasi data dalam perintah/kriteria dokumen."
    });
  }
  return {
    ...rawResult,
    clauses: rawResult.clauses.map((cl, idx) => {
      const adapted = adaptClauseByProtectionStance({
        title: cl.title,
        baselineContent: cl.content,
        baselineLegalBasis: cl.legalBasis,
        baselineRiskLevel: cl.riskLevel,
        clauseIndex: idx,
        stance: params.stance,
        partyOneLabel: `${partyOneName} (${role1})`,
        partyTwoLabel: `${partyTwoName} (${role2})`,
        language: params.language
      });
      return {
        ...cl,
        content: adapted.content,
        legalBasis: adapted.legalBasis,
        riskLevel: adapted.riskLevel
      };
    })
  };
}
function applyProtectionStanceToDraftResult(draftResult, stance, language) {
  if (!draftResult || typeof draftResult !== "object") return draftResult;
  const profile = getLegalStanceProfile(stance);
  const p1Name = draftResult.partyOne?.name || "Pihak Pertama";
  const p1Role = draftResult.partyOne?.role || "PIHAK PERTAMA";
  const p2Name = draftResult.partyTwo?.name || "Pihak Kedua";
  const p2Role = draftResult.partyTwo?.role || "PIHAK KEDUA";
  const docContextForDomain = {
    title: draftResult.title || "",
    subtitle: draftResult.subtitle || "",
    category: draftResult.category || "",
    clauses: Array.isArray(draftResult.clauses) ? draftResult.clauses : []
  };
  const domainProfile = detectContractDomainProfile(docContextForDomain);
  const adaptedClauses = Array.isArray(draftResult.clauses) ? draftResult.clauses.map((cl, idx) => {
    const sanitizedInput = sanitizeClauseAgainstDomain(docContextForDomain, {
      id: cl.id || `cl-${idx + 1}`,
      number: cl.number || `Pasal ${idx + 1}`,
      title: cl.title || `KETENTUAN ${idx + 1}`,
      content: Array.isArray(cl.content) ? cl.content : [String(cl.content || "")],
      legalBasis: cl.legalBasis || domainProfile.defaultFallbackLegalBasis,
      riskLevel: cl.riskLevel || "Standar"
    });
    const adapted = adaptClauseByProtectionStance({
      title: sanitizedInput.title,
      baselineContent: sanitizedInput.content,
      baselineLegalBasis: sanitizedInput.legalBasis,
      baselineRiskLevel: sanitizedInput.riskLevel,
      clauseIndex: idx,
      stance,
      partyOneLabel: `${p1Name} (${p1Role})`,
      partyTwoLabel: `${p2Name} (${p2Role})`,
      language
    });
    return {
      ...cl,
      title: sanitizedInput.title,
      content: adapted.content,
      legalBasis: adapted.legalBasis,
      riskLevel: adapted.riskLevel
    };
  }) : [];
  const cleanSub = String(draftResult.subtitle || "Dokumen Hukum Resmi").replace(/\s*\[Posisi Hukum:[^\]]+\]/gi, "").trim();
  const stanceNote = buildStanceAuditNote(stance, p1Name, p2Name);
  const requirementCheckNote = {
    title: `Requirement Check Dasar Hukum: ${domainProfile.shortBadge}`,
    severity: "Aman",
    recommendation: `Seluruh pasal telah diverifikasi silang dengan basis regulasi terkurasi domain ${domainProfile.domainLabel}. Regulasi lintas-domain yang tidak relevan (${domainProfile.blockedDomainsLabel.slice(0, 2).join(", ")}) telah diblokir otomatis.`
  };
  const existingNotes = Array.isArray(draftResult.auditNotes) ? draftResult.auditNotes.filter(
    (n) => !String(n?.title || "").startsWith("Posisi Proteksi") && !String(n?.title || "").startsWith("Requirement Check") && !domainProfile.blockedRegulationRegex.test(
      `${n?.title || ""} ${n?.recommendation || ""}`
    )
  ) : [];
  return {
    ...draftResult,
    subtitle: `${cleanSub} [Posisi Hukum: ${profile.badgeText}]`,
    clauses: adaptedClauses,
    auditNotes: [requirementCheckNote, stanceNote, ...existingNotes]
  };
}

// src/utils/statutoryRegulationEngine.ts
function buildPromptRegulationIntelligence(query, documentTitle) {
  const q = (query || "").trim();
  const qLower = q.toLowerCase();
  const timestamp = (/* @__PURE__ */ new Date()).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit"
  });
  if (qLower.includes("ekspor") || qLower.includes("export") || qLower.includes("luar negri") || qLower.includes("luar negeri") || qLower.includes("bea cukai") || qLower.includes("peb") || qLower.includes("lartas") || qLower.includes("incoterm")) {
    const analysis = {
      scopeCategory: "Perdagangan Luar Negeri, Ekspor & Kepabeanan RI",
      executiveSummary: "Ekspor produk dari Indonesia keluar negeri diatur secara terpadu melalui Undang-Undang Perdagangan (UU No. 7/2014 jo. UU Cipta Kerja No. 6/2023), PP No. 29/2021, Permendag No. 22/2023 jo. Permendag No. 23/2023, serta UU Kepabeanan No. 17/2006. Pelaku usaha wajib memiliki legalitas NIB OSS RBA (berfungsi sekaligus sebagai Angka Pengenal Impor/Ekspor dan Hak Akses Kepabeanan), memastikan barang tidak termasuk daftar Lartas (Larangan & Pembatasan), mendaftarkan Pemberitahuan Ekspor Barang (PEB) ke Bea Cukai via CEISA 4.0, serta menerbitkan Surat Keterangan Asal (SKA) via e-SKA Kemendag agar buyer mendapatkan pembebasan bea masuk.",
      regulations: [
        {
          hierarchy: "Undang-Undang (UU)",
          nameNumber: "UU No. 7 Tahun 2014 jo. UU No. 6 Tahun 2023",
          year: "2023",
          title: "Undang-Undang tentang Perdagangan (Pasca UU Cipta Kerja)",
          authority: "Kementerian Perdagangan & Pemerintah RI",
          status: "Berlaku (Terupdate Cipta Kerja)",
          articles: [
            {
              pasal: "Pasal 35 ayat (1) & (2)",
              ayat: "(1) Pemerintah mengatur kegiatan Perdagangan Luar Negeri melalui standardisasi dan kebijakan perizinan berusaha. (2) Setiap Eksportir wajib memenuhi perizinan berusaha dan standar mutu yang ditetapkan.",
              content: "Menegaskan kewajiban setiap eksportir memiliki perizinan berusaha berbasis risiko dari pemerintah pusat serta memenuhi standar mutu produk komoditas ekspor.",
              explanation: "Setiap pelaku usaha perorangan maupun badan usaha wajib terdaftar secara resmi sebelum dapat melakukan pengiriman barang ke pasar internasional.",
              relevance: "Dasar hukum utama keharusan memiliki NIB dan izin berusaha ekspor."
            },
            {
              pasal: "Pasal 38 & Pasal 42",
              ayat: "(1) Pemerintah mengendalikan ekspor dengan membagi barang ke dalam: Barang Bebas Ekspor, Barang Dibatasi Ekspor, dan Barang Dilarang Ekspor.",
              content: "Mengatur wewenang pembatasan atau larangan ekspor atas komoditas tertentu demi menjaga pasokan dalam negeri (DMO), ketahanan lingkungan, atau cagar budaya.",
              explanation: "Eksportir wajib mengecek status HS Code produknya di portal INSW untuk mengetahui apakah barangnya bebas, dibatasi (perlu izin khusus), atau dilarang.",
              relevance: "Kepatuhan terhadap kategori barang larangan dan pembatasan (Lartas)."
            }
          ]
        },
        {
          hierarchy: "Peraturan Pemerintah (PP)",
          nameNumber: "PP No. 29 Tahun 2021",
          year: "2021",
          title: "Penyelenggaraan Bidang Perdagangan (Turunan UU Cipta Kerja)",
          authority: "Pemerintah Republik Indonesia",
          status: "Berlaku",
          articles: [
            {
              pasal: "Pasal 38 s.d. Pasal 45",
              ayat: "Mengatur simplifikasi perizinan ekspor terintegrasi melalui Sistem OSS RBA.",
              content: "NIB berlaku sebagai izin dasar ekspor dan otomatis mengintegrasikan hak akses kepabeanan tanpa perlu mendaftar NIK terpisah.",
              explanation: "Mempermudah UMKM dan korporasi mengekspor produk cukup menggunakan satu nomor izin tunggal (NIB).",
              relevance: "Integrasi legalitas perizinan usaha satu pintu."
            },
            {
              pasal: "Pasal 56",
              ayat: "Kewajiban pelaporan realisasi ekspor secara berkala melalui sistem elektronik kementerian.",
              content: "Eksportir yang telah mendapatkan izin Persetujuan Ekspor (PE) wajib menyampaikan laporan realisasi secara berkala ke Kemendag.",
              explanation: "Kelalaian melapor dapat mengakibatkan pembekuan atau pencabutan izin ekspor.",
              relevance: "Kepatuhan pasca-ekspor dan audit administrasi perdagangan."
            }
          ]
        },
        {
          hierarchy: "Peraturan Menteri Perdagangan (Permendag)",
          nameNumber: "Permendag No. 22 Tahun 2023 jo. Permendag No. 23 Tahun 2023",
          year: "2023",
          title: "Kebijakan dan Pengaturan Ekspor Produk Industri, Pangan & Tambang",
          authority: "Kementerian Perdagangan RI",
          status: "Berlaku (Regulasi Ekspor Terkini)",
          articles: [
            {
              pasal: "Pasal 2, 3, & 4",
              ayat: "Klasifikasi komoditas ekspor dan dokumen pemenuhan persyaratan khusus.",
              content: "Menetapkan rincian barang yang memerlukan Eksportir Terdaftar (ET), Persetujuan Ekspor (PE), dan Laporan Surveyor (LS).",
              explanation: "Untuk produk bebas ekspor (seperti kerajinan tangan, fashion, olahan makanan umum non-CPO), tidak memerlukan ET/PE, cukup dokumen kepabeanan biasa.",
              relevance: "Menentukan jenis izin spesifik yang harus diajukan di INATRADE."
            }
          ]
        },
        {
          hierarchy: "Undang-Undang (UU)",
          nameNumber: "UU No. 17 Tahun 2006 jo. UU No. 10 Tahun 1995",
          year: "2006",
          title: "Undang-Undang tentang Kepabeanan",
          authority: "Direktorat Jenderal Bea dan Cukai (Kemenkeu)",
          status: "Berlaku",
          articles: [
            {
              pasal: "Pasal 7A & Pasal 11A",
              ayat: "Penyampaian Pemberitahuan Ekspor Barang (PEB) sebelum barang dimuat ke sarana pengangkut.",
              content: "Barang yang akan diekspor wajib diberitahukan kepada Pejabat Bea dan Cukai dengan dokumen PEB secara elektronik.",
              explanation: "Barang tidak dapat dinaikkan ke kapal atau pesawat kargo tanpa adanya Nota Pelayanan Ekspor (NPE) dari Bea Cukai.",
              relevance: "Prosedur wajib clearance fisik dan dokumen pabean di pelabuhan/bandara."
            }
          ]
        }
      ],
      practicalSteps: [
        {
          stepNumber: 1,
          title: "Legalitas Badan Usaha & Pengurusan NIB Berbasis Risiko",
          portalOrAgency: "OSS RBA (oss.go.id) - Kementerian Investasi / BKPM",
          description: "Pastikan usaha Anda berbadan hukum (PT, CV, atau PT Perorangan) dan memiliki NIB aktif dengan KBLI Perdagangan Besar / Ekspor (misal KBLI 46xxx). NIB saat ini otomatis berfungsi sebagai Angka Pengenal Ekspor (APE) dan Hak Akses Kepabeanan di Ditjen Bea Cukai.",
          estimatedTime: "1 - 2 Hari Kerja",
          estimatedCost: "Gratis (Rp0 via OSS)",
          tipsOrWarning: "Pastikan data NPWP badan/pemilik sudah valid di DJP online dan berstatus Konfirmasi Status Wajib Pajak (KSWP) Valid."
        },
        {
          stepNumber: 2,
          title: "Cek Kode HS (Harmonized System 8-Digit) & Regulasi Lartas",
          portalOrAgency: "Portal INSW (insw.go.id) - Indonesia National Single Window",
          description: 'Cari HS Code produk Anda pada menu "Indonesia NTR" di situs INSW. Cek apakah produk Anda masuk kategori "Bebas Ekspor", "Dibatasi Ekspor" (memerlukan izin kementerian teknis), atau "Dilarang Ekspor".',
          estimatedTime: "1 Jam (Mandiri online)",
          estimatedCost: "Gratis",
          tipsOrWarning: "Bila salah menentukan HS Code, Anda berisiko terkena denda kepabeanan atau tertahannya kargo di pelabuhan ekspor."
        },
        {
          stepNumber: 3,
          title: "Penyusunan Kontrak Dagang & Dokumen Komersial (Sales Contract)",
          portalOrAgency: "Perusahaan Anda & Buyer Luar Negeri",
          description: "Susun Sales Contract / Purchase Order resmi mencantumkan: Deskripsi Barang, Spesifikasi Mutu, Volume, Harga Satuan, Metode Pembayaran (L/C, T/T, atau Escrow), serta Incoterms 2020 (FOB, CIF, atau CFR). Terbitkan Commercial Invoice dan Packing List resmi.",
          estimatedTime: "1 - 3 Hari",
          estimatedCost: "Sesuai kesepakatan komersial",
          tipsOrWarning: "Gunakan Incoterms FOB (Free on Board) jika Anda eksportir pemula agar tanggung jawab biaya kapal & asuransi ditanggung buyer luar negeri."
        },
        {
          stepNumber: 4,
          title: "Pengurusan Izin Ekspor Khusus & Rekomendasi (Bila Dibatasi)",
          portalOrAgency: "INATRADE Kemendag (inatrade.kemendag.go.id) & Badan Karantina/BPOM",
          description: "Jika produk Anda masuk daftar barang dibatasi (misal bahan tambang, kayu olahan, produk perikanan, atau hewan/tanaman): ajukan Rekomendasi Teknis dari Karantina/BPOM, lalu ajukan Persetujuan Ekspor (PE) di portal INATRADE Kemendag.",
          estimatedTime: "3 - 7 Hari Kerja (khusus komoditas lartas)",
          estimatedCost: "Tarif PNBP resmi kementerian",
          tipsOrWarning: "Untuk produk bebas ekspor (kerajinan, pakaian, consumer goods umum non-lartas), langkah ini DAPAT DILEWATI langsung ke Langkah 5."
        },
        {
          stepNumber: 5,
          title: "Pengajuan Pemberitahuan Ekspor Barang (PEB) ke Bea Cukai",
          portalOrAgency: "Portal CEISA 4.0 Bea Cukai (ceisa40.beacukai.go.id)",
          description: "Ajukan dokumen PEB secara mandiri atau melalui Perusahaan Pengurusan Jasa Kepabeanan (PPJK). Unggah Invoice, Packing List, dan dokumen perizinan. Sistem Bea Cukai akan memverifikasi dokumen secara otomatis.",
          estimatedTime: "1 - 2 Hari Kerja",
          estimatedCost: "Biaya jasa PPJK (jika pakai agen pabean)",
          tipsOrWarning: "Cek apakah komoditas Anda dikenakan Bea Keluar (seperti kelapa sawit, kayu olahan tertentu, konsentrat mineral). Jika ada, bayar via e-Billing bea cukai."
        },
        {
          stepNumber: 6,
          title: "Penerbitan Nota Pelayanan Ekspor (NPE) & Pemeriksaan Pabean",
          portalOrAgency: "Kantor Pengawasan dan Pelayanan Bea dan Cukai (KPPBC)",
          description: "Jika data PEB lengkap dan tidak terkena jalur merah (pemeriksaan fisik kargo), Bea Cukai akan menerbitkan Nota Pelayanan Ekspor (NPE). NPE adalah dokumen izin resmi untuk memuat barang ke atas kapal/pesawat.",
          estimatedTime: "Hitungan jam (jalur hijau) / 1-2 hari (jalur merah)",
          estimatedCost: "Gratis",
          tipsOrWarning: "Pastikan segel kontainer dan kemasan telah sesuai dengan standar ekspor internasional (misal sertifikasi fumigasi ISPM 15 untuk pallet kayu)."
        },
        {
          stepNumber: 7,
          title: "Pengurusan Surat Keterangan Asal (SKA / Certificate of Origin)",
          portalOrAgency: "Portal e-SKA Kemendag (e-ska.kemendag.go.id) / IPSKA",
          description: "Ajukan SKA secara elektronik setelah kapal berangkat. Dokumen ini membuktikan bahwa barang diproduksi di Indonesia sehingga buyer luar negeri mendapatkan tarif bea masuk 0% atau diskon di negara tujuan (sesuai perjanjian perdagangan bilateral/FTA).",
          estimatedTime: "1 - 2 Hari Kerja",
          estimatedCost: "Tarif PNBP Kemendag resmi (~Rp25.000,-)",
          tipsOrWarning: "Sertakan nomor Bill of Lading (B/L) dan PEB saat mengajukan permohonan SKA."
        },
        {
          stepNumber: 8,
          title: "Pengiriman Dokumen Pengapalan & Penerimaan Pembayaran",
          portalOrAgency: "Bank Devisa & Shipping Line / Freight Forwarder",
          description: "Kumpulkan full set dokumen ekspor: Bill of Lading (B/L) / Airway Bill (AWB), Commercial Invoice, Packing List, NPE, SKA (COO), dan Polis Asuransi. Kirimkan dokumen asli ke buyer atau serahkan ke Bank Devisa jika menggunakan metode Letter of Credit (L/C).",
          estimatedTime: "Sesuai kesepakatan pembayaran (L/C / T/T)",
          estimatedCost: "Biaya korespondensi bank devisa",
          tipsOrWarning: "Wajib memasukkan Devisa Hasil Ekspor (DHE) ke Sistem Keuangan Indonesia sesuai ketentuan Bank Indonesia & PP No. 36/2023."
        }
      ],
      mandatoryDocuments: [
        {
          documentName: "Nomor Induk Berusaha (NIB) Berbasis Risiko",
          issuedBy: "Kementerian Investasi / BKPM (via OSS RBA)",
          purpose: "Legalitas usaha tunggal, Angka Pengenal Ekspor (APE), dan Hak Akses Kepabeanan Bea Cukai.",
          isRequired: true,
          category: "Legalitas Usaha"
        },
        {
          documentName: "Nomor Pokok Wajib Pajak (NPWP) & Status KSWP Valid",
          issuedBy: "Direktorat Jenderal Pajak (DJP)",
          purpose: "Syarat mutlak validasi perpajakan dan pelaporan transaksi pabean.",
          isRequired: true,
          category: "Legalitas Usaha"
        },
        {
          documentName: "Commercial Invoice & Packing List",
          issuedBy: "Eksportir / Perusahaan Sendiri",
          purpose: "Rincian resmi nilai transaksi, volume kargo, berat kotor/bersih, dan dimensi kemasan.",
          isRequired: true,
          category: "Dokumen Kepabeanan"
        },
        {
          documentName: "Pemberitahuan Ekspor Barang (PEB)",
          issuedBy: "Sistem CEISA 4.0 Bea Cukai",
          purpose: "Dokumen deklarasi pabean resmi dari eksportir kepada negara atas barang yang akan diekspor.",
          isRequired: true,
          category: "Dokumen Kepabeanan"
        },
        {
          documentName: "Nota Pelayanan Ekspor (NPE)",
          issuedBy: "Kantor Pabean Bea Cukai",
          purpose: "Surat persetujuan resmi bahwa barang telah disetujui untuk dimuat ke sarana pengangkut pabean.",
          isRequired: true,
          category: "Dokumen Kepabeanan"
        },
        {
          documentName: "Bill of Lading (B/L) atau Airway Bill (AWB)",
          issuedBy: "Shipping Line (Pelayaran) atau Maskapai Kargo Udara",
          purpose: "Bukti tanda terima barang di atas kapal/pesawat sekaligus dokumen kepemilikan barang.",
          isRequired: true,
          category: "Dokumen Kepabeanan"
        },
        {
          documentName: "Surat Keterangan Asal (SKA / Certificate of Origin - Form D/E/AK/dll.)",
          issuedBy: "Kementerian Perdagangan RI (Instansi Penerbit SKA)",
          purpose: "Memberikan fasilitas tarif preferensial (bea masuk 0% / rendah) kepada buyer di negara tujuan mitra FTA.",
          isRequired: true,
          category: "Perizinan Khusus"
        },
        {
          documentName: "Sertifikat Karantina / Sertifikat Mutu / Halal (Kondisional)",
          issuedBy: "Badan Karantina Indonesia / BPOM / BPJPH",
          purpose: "Wajib untuk komoditas pangan, hasil pertanian, perikanan, atau hewan hidup.",
          isRequired: false,
          category: "Sertifikasi Produk / Mutu"
        }
      ],
      legalRisksAndSanctions: [
        {
          riskType: "Penyelundupan Ekspor Tanpa PEB / Izin Sah",
          legalBasis: "Pasal 102A Undang-Undang Kepabeanan No. 17 Tahun 2006",
          description: "Setiap orang yang mengekspor barang tanpa menyerahkan pemberitahuan pabean dipidana penjara paling singkat 1 (satu) tahun dan paling lama 10 (sepuluh) tahun serta denda paling sedikit Rp50.000.000,- dan paling banyak Rp5.000.000.000,-.",
          severity: "Kritis"
        },
        {
          riskType: "Mengekspor Barang yang Masuk Kategori Dilarang Ekspor",
          legalBasis: "Pasal 111 & 112 UU Perdagangan No. 7 Tahun 2014 jo. UU Cipta Kerja",
          description: "Eksportir yang mengekspor barang yang ditetapkan dilarang diekspor dipidana dengan pidana penjara paling lama 5 (lima) tahun dan/atau pidana denda paling banyak Rp5.000.000.000,- (lima miliar rupiah).",
          severity: "Kritis"
        },
        {
          riskType: "Ketidaksesuaian Pemberitahuan Jumlah, Jenis & Nilai Pabean",
          legalBasis: "Pasal 82 ayat (6) UU Kepabeanan No. 17/2006",
          description: "Dikenakan sanksi denda administratif berupa denda minimum 100% hingga maksimum 1000% dari bea keluar yang kurang dibayar, serta pemblokiran hak akses kepabeanan CEISA.",
          severity: "Tinggi"
        },
        {
          riskType: "Keterlambatan Memasukkan Devisa Hasil Ekspor (DHE)",
          legalBasis: "PP No. 36 Tahun 2023 & Peraturan Bank Indonesia",
          description: "Kewajiban menempatkan minimal 30% DHE SDA ke dalam Sistem Keuangan Indonesia minimal 3 bulan. Pelanggaran dikenakan sanksi penangguhan layanan ekspor.",
          severity: "Sedang"
        }
      ],
      contractClauseRecommendation: {
        title: "KLAUSUL KEPATUHAN REGULASI EKSPOR, KEPABEANAN & ASAS INCOTERMS 2020",
        legalBasis: "UU No. 7/2014 jo. UU No. 6/2023, UU No. 17/2006 & Incoterms 2020 ICC",
        content: [
          "(1) Para Pihak sepakat bahwa pelaksanaan pengiriman dan penyerahan Produk dalam Perjanjian ini tunduk sepenuhnya pada peraturan perundang-undangan di bidang perdagangan dan kepabeanan Republik Indonesia, termasuk namun tidak terbatas pada UU No. 7 Tahun 2014 jo. UU No. 6 Tahun 2023, PP No. 29 Tahun 2021, dan UU Kepabeanan No. 17 Tahun 2006.",
          "(2) Kecuali ditentukan lain secara tertulis oleh Para Pihak, penyerahan Produk dilaksanakan berdasarkan syarat perdagangan internasional Incoterms 2020 dengan ketentuan Free on Board (FOB) Pelabuhan Muat yang disepakati, di mana Pihak Penjual bertanggung jawab penuh atas pengurusan perizinan ekspor, pengajuan Pemberitahuan Ekspor Barang (PEB), dan clearance kepabeanan ekspor di Indonesia hingga diterbitkannya Nota Pelayanan Ekspor (NPE).",
          "(3) Pihak Pembeli bertanggung jawab sepenuhnya atas pengurusan izin impor, clearance kepabeanan di negara tujuan pelabuhan bongkar, serta penunjukan sarana pengangkut laut/udara dan asuransi pengangkutan.",
          "(4) Pihak Penjual menjamin bahwa seluruh Produk yang diekspor adalah barang yang sah menurut hukum, memenuhi standar mutu komoditas ekspor Indonesia, dan bukan merupakan barang yang dilarang untuk diekspor sebagaimana diatur dalam Permendag No. 22 Tahun 2023 jo. Permendag No. 23 Tahun 2023.",
          "(5) Apabila terjadi keterlambatan pengapalan atau tertahannya kargo akibat kelalaian salah satu Pihak dalam menyediakan dokumen pabean wajib sebagaimana dimaksud dalam Pasal ini, maka Pihak yang lalai wajib mengganti seluruh kerugian langsung (direct damages) dan biaya demurrage yang timbul secara wajar."
        ]
      }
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
          title: "JDIH Kementerian Perdagangan RI \u2014 Kebijakan dan Pengaturan Ekspor",
          uri: "https://jdih.kemendag.go.id"
        },
        {
          title: "Portal Indonesia National Single Window (INSW) \u2014 Cek Tarif HS & Lartas Ekspor",
          uri: "https://www.insw.go.id"
        },
        {
          title: "Direktorat Jenderal Bea dan Cukai \u2014 Tata Laksana Kepabeanan di Bidang Ekspor",
          uri: "https://www.beacukai.go.id"
        },
        {
          title: "Portal OSS RBA \u2014 Penerbitan NIB & Hak Akses Kepabeanan Terintegrasi",
          uri: "https://oss.go.id"
        },
        {
          title: "Sistem e-SKA Kemendag RI \u2014 Penerbitan Surat Keterangan Asal Elektronik",
          uri: "https://e-ska.kemendag.go.id"
        }
      ],
      timestamp,
      structuredAnalysis: analysis
    };
  }
  if (qLower.includes("pt perorangan") || qLower.includes("pendirian pt") || qLower.includes("badan usaha") || qLower.includes("bikin pt") || qLower.includes("umkm")) {
    const analysis = {
      scopeCategory: "Hukum Perusahaan & Pendirian PT Perorangan RI",
      executiveSummary: "Pendirian Perseroan Perorangan untuk Usaha Mikro dan Kecil (UMK) diatur dalam UU No. 6 Tahun 2023 tentang Cipta Kerja jo. PP No. 8 Tahun 2021 dan Permenkumham No. 21 Tahun 2021. PT Perorangan dapat didirikan oleh 1 orang WNI tanpa akta notaris, memiliki tanggung jawab terbatas terpisah dari harta pribadi, dengan biaya pendaftaran PNBP hanya Rp50.000,- melalui portal AHU Online Kemenkumham.",
      regulations: [
        {
          hierarchy: "Undang-Undang (UU)",
          nameNumber: "UU No. 6 Tahun 2023 jo. UU No. 40 Tahun 2007",
          year: "2023",
          title: "Undang-Undang tentang Cipta Kerja (Klaster Perseroan Terbatas)",
          authority: "Pemerintah RI & Kemenkumham",
          status: "Berlaku",
          articles: [
            {
              pasal: "Pasal 153A s.d. Pasal 153J",
              ayat: "Perseroan yang memenuhi kriteria UMK dapat didirikan oleh 1 (satu) orang.",
              content: "Memberikan status badan hukum resmi kepada perseroan perorangan cukup dengan Surat Pernyataan Pendirian secara elektronik tanpa memerlukan akta notaris.",
              explanation: "Memangkas biaya pendirian usaha berbadan hukum bagi pelaku usaha mikro dan kecil.",
              relevance: "Dasar hukum utama eksistensi PT Perorangan di Indonesia."
            }
          ]
        },
        {
          hierarchy: "Peraturan Pemerintah (PP)",
          nameNumber: "PP No. 8 Tahun 2021",
          year: "2021",
          title: "Modal Dasar Perseroan Serta Pendaftaran Pendirian, Perubahan, dan Pembubaran Perseroan yang Memenuhi Kriteria Untuk Usaha Mikro dan Kecil",
          authority: "Pemerintah Republik Indonesia",
          status: "Berlaku",
          articles: [
            {
              pasal: "Pasal 3 & Pasal 6",
              ayat: "Besaran modal dasar ditentukan berdasarkan keputusan pendiri.",
              content: "Tidak ada batasan modal minimal Rp50 juta seperti PT biasa. Modal disesuaikan kemampuan pendiri UMK.",
              explanation: "Sangat fleksibel dan ramah bagi perintis usaha.",
              relevance: "Ketentuan modal dasar dan pendaftaran online."
            }
          ]
        }
      ],
      practicalSteps: [
        {
          stepNumber: 1,
          title: "Pendaftaran Akun & Nama PT di AHU Online",
          portalOrAgency: "Ditjen AHU Kemenkumham (ptp.ahu.go.id)",
          description: 'Beli voucher PNBP Rp50.000,- di Simpadhu Kemenkumham, lakukan pengecekan dan pemesanan nama PT Perorangan dengan format "PT [Nama Perusahaan] [Bidang Usaha]".',
          estimatedTime: "30 Menit",
          estimatedCost: "Rp50.000,- (PNBP resmi)",
          tipsOrWarning: "Nama PT wajib terdiri dari minimal 3 kata dalam bahasa Indonesia."
        },
        {
          stepNumber: 2,
          title: "Pengisian Pernyataan Pendirian & Penerbitan Sertifikat AHU",
          portalOrAgency: "Portal ptp.ahu.go.id",
          description: "Isi data identitas pendiri (KTP, NPWP), alamat domisili, modal disetor, dan KBLI bidang usaha. Sistem akan langsung menerbitkan Sertifikat Pendaftaran Badan Hukum PT Perorangan ber-barcode resmi.",
          estimatedTime: "Instan (15 menit)",
          estimatedCost: "Gratis",
          tipsOrWarning: "Unduh dan cetak Sertifikat AHU serta Pernyataan Pendirian."
        },
        {
          stepNumber: 3,
          title: "Pembuatan NPWP Badan Usaha di DJP Online",
          portalOrAgency: "DJP Online (ereglapor.pajak.go.id)",
          description: "Daftarkan NPWP atas nama PT Perorangan menggunakan Sertifikat AHU. NPWP Badan diterbitkan secara elektronik dalam hitungan jam.",
          estimatedTime: "1 Hari Kerja",
          estimatedCost: "Gratis",
          tipsOrWarning: "Wajib melakukan aktivasi akun DJP Online untuk pelaporan SPT tahunan."
        },
        {
          stepNumber: 4,
          title: "Penerbitan NIB & Perizinan Berusaha di OSS RBA",
          portalOrAgency: "OSS RBA (oss.go.id)",
          description: "Masuk ke portal OSS dengan akun PT Perorangan, masukkan KBLI bidang usaha, dan sistem akan langsung menerbitkan NIB (Nomor Induk Berusaha).",
          estimatedTime: "1 Hari Kerja",
          estimatedCost: "Gratis",
          tipsOrWarning: "NIB berlaku seumur hidup selama perusahaan tetap aktif beroperasi."
        },
        {
          stepNumber: 5,
          title: "Pembukaan Rekening Bank Atas Nama PT Perorangan",
          portalOrAgency: "Bank BUMN / Swasta Nasional",
          description: "Bawa Sertifikat AHU, Pernyataan Pendirian, NPWP Badan, NIB, dan KTP Direktur ke bank untuk membuka rekening giro bisnis.",
          estimatedTime: "1 Hari Kerja",
          estimatedCost: "Setoran awal giro sesuai kebijakan bank",
          tipsOrWarning: "Jangan campur rekening pribadi dengan rekening bisnis perseroan."
        }
      ],
      mandatoryDocuments: [
        {
          documentName: "Sertifikat Pendaftaran Pendirian PT Perorangan AHU",
          issuedBy: "Ditjen AHU Kemenkumham RI",
          purpose: "Bukti status badan hukum resmi setara akta pendirian notaris.",
          isRequired: true,
          category: "Legalitas Usaha"
        },
        {
          documentName: "Surat Pernyataan Pendirian PT Perorangan",
          issuedBy: "Sistem Elektronik AHU Kemenkumham",
          purpose: "Memuat anggaran dasar, modal, pemegang saham, dan direksi tunggal.",
          isRequired: true,
          category: "Legalitas Usaha"
        },
        {
          documentName: "NPWP Badan PT Perorangan",
          issuedBy: "Kantor Pelayanan Pajak / DJP Online",
          purpose: "Identitas perpajakan badan usaha.",
          isRequired: true,
          category: "Legalitas Usaha"
        },
        {
          documentName: "NIB (Nomor Induk Berusaha)",
          issuedBy: "Kementerian Investasi / BKPM via OSS",
          purpose: "Izin dasar operasional dan legalitas perizinan berusaha.",
          isRequired: true,
          category: "Legalitas Usaha"
        }
      ],
      legalRisksAndSanctions: [
        {
          riskType: "Kewajiban Menyampaikan Laporan Keuangan Tahunan",
          legalBasis: "Pasal 153I UU No. 6 Tahun 2023 jo. PP No. 8/2021",
          description: "Wajib menyampaikan laporan keuangan secara elektronik di portal AHU paling lambat 6 bulan setelah tahun buku berakhir. Jika lalai dikenakan teguran tertulis, penghentian hak akses, hingga pencabutan status badan hukum.",
          severity: "Tinggi"
        },
        {
          riskType: "Melampaui Kriteria Usaha Mikro & Kecil Tanpa Konversi",
          legalBasis: "Pasal 153E UU No. 6 Tahun 2023",
          description: "Jika omzet atau aset perseroan melebihi batas UMK (aset > Rp5 miliar atau omzet > Rp15 miliar), PT Perorangan wajib diubah menjadi PT Persekutuan Modal biasa lewat akta notaris.",
          severity: "Sedang"
        }
      ],
      contractClauseRecommendation: {
        title: "KLAUSUL IDENTITAS & KEWENANGAN BERTINDAK PERSEROAN PERORANGAN",
        legalBasis: "Pasal 153A UU No. 6 Tahun 2023 jo. PP No. 8 Tahun 2021",
        content: [
          "(1) Pihak Pertama menyatakan dan menjamin bahwa Pihak Pertama adalah badan hukum perseroan perorangan yang didirikan secara sah berdasarkan Hukum Republik Indonesia sesuai Sertifikat Pendaftaran Pendirian Kementerian Hukum dan Hak Asasi Manusia Nomor [Nomor AHU] tanggal [Tanggal AHU].",
          "(2) Orang yang menandatangani Perjanjian ini bertindak selaku Direktur Tunggal dan Pemegang Saham Tunggal yang memiliki kewenangan penuh mewakili perseroan tanpa memerlukan persetujuan pihak lain."
        ]
      }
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
          title: "Ditjen Administrasi Hukum Umum (AHU) \u2014 Pendaftaran Perseroan Perorangan",
          uri: "https://ptp.ahu.go.id"
        },
        {
          title: "Portal OSS RBA \u2014 Penerbitan Izin Berusaha Berbasis Risiko",
          uri: "https://oss.go.id"
        }
      ],
      timestamp,
      structuredAnalysis: analysis
    };
  }
  if (qLower.includes("pkwt") || qLower.includes("phk") || qLower.includes("pesangon") || qLower.includes("ketenagakerjaan") || qLower.includes("35 tahun 2021") || qLower.includes("kompensasi")) {
    const analysis = {
      scopeCategory: "Hukum Ketenagakerjaan, Hubungan Industrial & PHK RI",
      executiveSummary: "Ketentuan hubungan kerja PKWT (kontrak), pemutusan hubungan kerja (PHK), perhitungan pesangon, dan uang kompensasi berakhirnya kontrak diatur dalam Peraturan Pemerintah (PP) No. 35 Tahun 2021 sebagai turunan UU No. 13/2003 jo. UU No. 6/2023. Pengusaha wajib membayar uang kompensasi PKWT secara proporsional saat kontrak selesai serta dilarang menerapkan masa percobaan (probation) pada pekerja kontrak.",
      regulations: [
        {
          hierarchy: "Peraturan Pemerintah (PP)",
          nameNumber: "PP No. 35 Tahun 2021",
          year: "2021",
          title: "Perjanjian Kerja Waktu Tertentu, Alih Daya, Waktu Kerja dan Waktu Istirahat, dan Pemutusan Hubungan Kerja",
          authority: "Kementerian Ketenagakerjaan RI",
          status: "Berlaku (Turunan Cipta Kerja)",
          articles: [
            {
              pasal: "Pasal 15 & Pasal 16",
              ayat: "Pemberian Uang Kompensasi PKWT kepada Pekerja.",
              content: "Pengusaha wajib memberikan uang kompensasi kepada pekerja PKWT yang telah memiliki masa kerja minimal 1 bulan terus-menerus. Rumus: (Masa Kerja / 12) x 1 Bulan Upah.",
              explanation: "Kompensasi wajib dibayarkan setiap kali kontrak berakhir atau diperpanjang.",
              relevance: "Hak normatif karyawan kontrak yang tidak boleh dikesampingkan."
            },
            {
              pasal: "Pasal 12 & Pasal 13",
              ayat: "Larangan masa percobaan pada PKWT.",
              content: "Dalam hal disyaratkan masa percobaan kerja, masa percobaan yang disyaratkan tersebut batal demi hukum dan masa kerja tetap dihitung.",
              explanation: "PKWT tidak boleh memiliki probation.",
              relevance: "Keabsahan klausul perjanjian kerja waktu tertentu."
            },
            {
              pasal: "Pasal 40 s.d. Pasal 59",
              ayat: "Formula perhitungan Uang Pesangon (UP), Uang Penghargaan Masa Kerja (UPMK), dan Uang Penggantian Hak (UPH) akibat PHK.",
              content: "Menetapkan formula pengali pesangon (0.5x, 0.75x, 1x, hingga 2x ketentuan) tergantung alasan PHK (efisiensi, pailit, pelanggaran SP3, pensiun, atau meninggal).",
              explanation: "Pedoman resmi nominal penyelesaian PHK.",
              relevance: "Perhitungan hak finansial pekerja saat pemutusan hubungan kerja."
            }
          ]
        }
      ],
      practicalSteps: [
        {
          stepNumber: 1,
          title: "Pemberitahuan PHK Secara Tertulis Kepada Pekerja",
          portalOrAgency: "Internal Perusahaan & Dinas Ketenagakerjaan (Disnaker)",
          description: "Pengusaha wajib menyampaikan surat pemberitahuan PHK paling lambat 14 hari kerja sebelum tanggal PHK (atau 7 hari kerja jika dalam masa percobaan PKWTT), memuat alasan dan hak kompensasi.",
          estimatedTime: "14 Hari Kerja sebelumnya",
          estimatedCost: "Gratis",
          tipsOrWarning: "Pekerja berhak menolak secara tertulis dalam tempo 7 hari kerja."
        },
        {
          stepNumber: 2,
          title: "Perundingan Bipartit (Musyawarah Mufakat)",
          portalOrAgency: "Ruang Negosiasi Internal Perusahaan",
          description: "Jika pekerja menolak PHK, wajib diadakan perundingan bipartit maksimal 30 hari kerja. Buatkan Risalah Bipartit yang ditandatangani kedua belah pihak.",
          estimatedTime: "Maksimal 30 Hari Kerja",
          estimatedCost: "Gratis",
          tipsOrWarning: "Jika sepakat, buat Perjanjian Bersama (PB) dan daftarkan ke PHI."
        },
        {
          stepNumber: 3,
          title: "Tripartit Mediasi di Dinas Ketenagakerjaan (Jika Bipartit Gagal)",
          portalOrAgency: "Suku Dinas / Dinas Tenaga Kerja Kota/Kabupaten",
          description: "Salah satu pihak mencatatkan perselisihan ke Disnaker setempat untuk mediasi tripartit bersama mediator hubungan industrial.",
          estimatedTime: "30 Hari Kerja",
          estimatedCost: "Gratis",
          tipsOrWarning: "Mediator akan menerbitkan Surat Anjuran resmi."
        },
        {
          stepNumber: 4,
          title: "Pencairan Kompensasi & Pendaftaran PB di PHI Pengadilan Negeri",
          portalOrAgency: "Pengadilan Hubungan Industrial (PHI)",
          description: "Pencairan uang pesangon / kompensasi transfer bank dan pendaftaran akta bukti pendaftaran PB di kepaniteraan PHI.",
          estimatedTime: "3 - 5 Hari Kerja",
          estimatedCost: "Biaya pendaftaran kepaniteraan ringan",
          tipsOrWarning: "Pendaftaran PB di PHI memberikan kekuatan eksekutorial."
        }
      ],
      mandatoryDocuments: [
        {
          documentName: "Surat Pemberitahuan PHK Resmi",
          issuedBy: "Manajemen / HRD Perusahaan",
          purpose: "Bukti penyampaian alasan PHK dan tenggat tanggapan pekerja.",
          isRequired: true,
          category: "Legalitas Usaha"
        },
        {
          documentName: "Perjanjian Bersama (PB) / Risalah Bipartit",
          issuedBy: "Para Pihak (Pengusaha & Pekerja)",
          purpose: "Kesepakatan pengakhiran hubungan kerja dan rincian kompensasi.",
          isRequired: true,
          category: "Legalitas Usaha"
        },
        {
          documentName: "Bukti Pendaftaran PB dari Pengadilan Hubungan Industrial",
          issuedBy: "Kepaniteraan PHI pada Pengadilan Negeri Setempat",
          purpose: "Mencegah gugatan di masa mendatang dan berkekuatan hukum tetap.",
          isRequired: true,
          category: "Perizinan Khusus"
        }
      ],
      legalRisksAndSanctions: [
        {
          riskType: "Kelalaian Membayar Uang Kompensasi PKWT",
          legalBasis: "Pasal 61 PP No. 35 Tahun 2021 jo. UU Cipta Kerja",
          description: "Dikenakan sanksi administratif bertahap: teguran tertulis, pembatasan kegiatan usaha, pembekuan sementara izin usaha, hingga penghentian seluruh alat produksi.",
          severity: "Tinggi"
        }
      ],
      contractClauseRecommendation: {
        title: "KLAUSUL UANG KOMPENSASI PKWT & PROSEDUR PENGAKHIRAN KERJA",
        legalBasis: "Pasal 15 & 16 PP No. 35 Tahun 2021",
        content: [
          "(1) Pada saat berakhirnya jangka waktu Perjanjian Kerja Waktu Tertentu (PKWT) ini atau perpanjangannya, Pihak Pertama wajib membayarkan Uang Kompensasi kepada Pihak Kedua sesuai dengan formula perhitungan yang diatur dalam Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021.",
          "(2) Besaran Uang Kompensasi sebagaimana dimaksud pada ayat (1) dihitung berdasarkan masa kerja Pihak Kedua secara proporsional dengan ketentuan: (Masa Kerja / 12) x 1 (satu) bulan Upah Pokok.",
          "(3) Pembayaran Uang Kompensasi diselesaikan paling lambat pada hari kerja terakhir masa berlaku Perjanjian ini melalui transfer ke rekening bank Pihak Kedua."
        ]
      }
    };
    return {
      query: q,
      answer: `Berikut adalah ringkasan regulasi **Ketenagakerjaan & Kompensasi PKWT/PHK (PP 35/2021)**:
1. **Dasar Hukum**: PP No. 35 Tahun 2021. Pengusaha wajib membayar uang kompensasi PKWT proporsional kepada pekerja kontrak saat masa kerja berakhir.
2. **Larangan**: Dilarang memberlakukan masa percobaan (probation) pada kontrak PKWT (batal demi hukum).
3. **Prosedur PHK**: Surat pemberitahuan 14 hari kerja -> Perundingan Bipartit 30 hari -> Perjanjian Bersama (PB) didaftarkan ke PHI Pengadilan Negeri.`,
      sources: [
        {
          title: "JDIH Kementerian Ketenagakerjaan RI \u2014 PP No. 35 Tahun 2021",
          uri: "https://jdih.kemnaker.go.id"
        }
      ],
      timestamp,
      structuredAnalysis: analysis
    };
  }
  const genericAnalysis = {
    scopeCategory: "Kepatuhan Regulasi & Hukum Positif RI",
    executiveSummary: `Berikut adalah telaah hukum atas permintaan: "${q}". Berdasarkan peraturan perundang-undangan di Indonesia (KUHPerdata, UU Cipta Kerja, dan regulasi sektoral terkait), pelaksanaan kegiatan atau perikatan hukum ini tunduk pada asas keabsahan kontrak (Pasal 1320 KUHPerdata), asas Pacta Sunt Servanda (Pasal 1338 KUHPerdata), serta perizinan berusaha berbasis risiko dari kementerian terkait.`,
    regulations: [
      {
        hierarchy: "Kitab Undang-Undang Hukum Perdata (KUHPerdata)",
        nameNumber: "Pasal 1320 & Pasal 1338 KUHPerdata",
        year: "1847",
        title: "Buku III tentang Hukum Perikatan",
        authority: "Mahkamah Agung RI & Pengadilan Perdata",
        status: "Berlaku Fundamental",
        articles: [
          {
            pasal: "Pasal 1320",
            ayat: "4 Syarat Keabsahan Kontrak",
            content: "Supaya terjadi persetujuan yang sah, perlu dipenuhi empat syarat: 1. kesepakatan mereka yang mengikatkan dirinya; 2. kecakapan untuk membuat suatu perikatan; 3. suatu pokok persoalan tertentu; 4. suatu sebab yang tidak terlarang.",
            explanation: "Syarat 1 & 2 adalah syarat subjektif (dapat dibatalkan), sedangkan syarat 3 & 4 adalah syarat objektif (batal demi hukum jika dilanggar).",
            relevance: "Menjadi fondasi keabsahan setiap perjanjian bisnis dan komersial di Indonesia."
          },
          {
            pasal: "Pasal 1338 ayat (1) & (3)",
            ayat: "Asas Kebebasan Berkontrak & Itikad Baik",
            content: "Semua persetujuan yang dibuat sesuai dengan undang-undang berlaku sebagai undang-undang bagi mereka yang membuatnya dan harus dilaksanakan dengan itikad baik.",
            explanation: "Klausul yang telah ditandatangani mengikat layaknya undang-undang bagi kedua pihak.",
            relevance: "Memberikan kekuatan eksekusi kontraktual bagi para pihak."
          }
        ]
      },
      {
        hierarchy: "Undang-Undang (UU)",
        nameNumber: "UU No. 6 Tahun 2023",
        year: "2023",
        title: "Undang-Undang tentang Cipta Kerja (Klaster Perizinan Berusaha)",
        authority: "Kementerian Investasi / BKPM & Kementerian Terkait",
        status: "Berlaku",
        articles: [
          {
            pasal: "Pasal 6 s.d. Pasal 12",
            ayat: "Penyelenggaraan Perizinan Berusaha Berbasis Risiko",
            content: "Pengelompokan kegiatan usaha ke dalam risiko Rendah, Menengah Rendah, Menengah Tinggi, dan Tinggi melalui Sistem Pelayanan Perizinan Berusaha Terintegrasi Secara Elektronik (OSS).",
            explanation: "Setiap bisnis wajib memiliki Nomor Induk Berusaha (NIB) sesuai klasifikasi KBLI.",
            relevance: "Kepatuhan operasional legalitas usaha."
          }
        ]
      }
    ],
    practicalSteps: [
      {
        stepNumber: 1,
        title: "Identifikasi Klasifikasi Bidang Usaha (KBLI) & Legalitas Dasar",
        portalOrAgency: "OSS RBA (oss.go.id) - Kementerian Investasi / BKPM",
        description: "Verifikasi apakah kegiatan usaha Anda membutuhkan Nomor Induk Berusaha (NIB) standar atau sertifikat standar / izin teknis kementerian.",
        estimatedTime: "1 - 2 Hari",
        estimatedCost: "Rp0 (Online)",
        tipsOrWarning: "Pilih KBLI 5 digit yang paling mencerminkan aktivitas utama Anda."
      },
      {
        stepNumber: 2,
        title: "Penyusunan Kontrak / Dokumen Hukum Tertulis yang Terperinci",
        portalOrAgency: "Klausa Studio Legal Workspace",
        description: "Tuangkan seluruh hak, kewajiban, tata cara pembayaran, standar prestasi, batasan tanggung jawab, serta klausul penyelesaian sengketa ke dalam draf kontrak formal.",
        estimatedTime: "1 Hari",
        estimatedCost: "Efisien mandiri",
        tipsOrWarning: "Sertakan klausul pengesampingan Pasal 1266-1267 KUHPerdata untuk pengakhiran sepihak yang sah saat wanprestasi."
      },
      {
        stepNumber: 3,
        title: "Penandatanganan & Pengesahan Dokumen",
        portalOrAgency: "Para Pihak / Notaris (Jika Akta Otentik Diperlukan)",
        description: "Bubuhkan meterai elektronik/tempel Rp10.000,- (sesuai UU Bea Meterai No. 10/2020) pada kolom tanda tangan setiap pihak untuk memenuhi syarat pembuktian perdata.",
        estimatedTime: "Hari H Penandatanganan",
        estimatedCost: "Bea Meterai Rp10.000,- per rangkap",
        tipsOrWarning: "Tanda tangan elektronik bersertifikat (BSrE / Privy / Peruri) memiliki kekuatan pembuktian yang sah di pengadilan."
      }
    ],
    mandatoryDocuments: [
      {
        documentName: "Identitas Diri Sah (KTP / Paspor & NPWP)",
        issuedBy: "Disdukcapil / Ditjen Pajak",
        purpose: "Memenuhi syarat kecakapan bertindak menurut Pasal 1320 angka 2 KUHPerdata.",
        isRequired: true,
        category: "Legalitas Usaha"
      },
      {
        documentName: "Nomor Induk Berusaha (NIB) Berbasis Risiko",
        issuedBy: "BKPM via Sistem OSS RBA",
        purpose: "Legalitas izin berusaha terintegrasi.",
        isRequired: true,
        category: "Legalitas Usaha"
      },
      {
        documentName: "Perjanjian Tertulis Bermeterai Rp10.000,-",
        issuedBy: "Para Pihak Pembuat Kontrak",
        purpose: "Alat bukti utama perikatan yang sah di mata hukum perdata.",
        isRequired: true,
        category: "Dokumen Kepabeanan"
      }
    ],
    legalRisksAndSanctions: [
      {
        riskType: "Gugatan Ganti Rugi Akibat Wanprestasi (Cidera Janji)",
        legalBasis: "Pasal 1243 Kitab Undang-Undang Hukum Perdata",
        description: "Penggantian biaya, kerugian, dan bunga karena tidak dipenuhinya suatu perikatan mulai diwajibkan jika debitur tetap lalai setelah diberikan somasi tertulis.",
        severity: "Tinggi"
      },
      {
        riskType: "Perjanjian Batal Demi Hukum (Null and Void)",
        legalBasis: "Pasal 1335 jo. Pasal 1337 KUHPerdata",
        description: "Suatu perjanjian yang dibuat tanpa sebab atau dibuat karena suatu sebab yang palsu atau terlarang tidak mempunyai kekuatan hukum sama sekali.",
        severity: "Kritis"
      }
    ],
    contractClauseRecommendation: {
      title: "KLAUSUL KEABSAHAN HUKUM, ITIKAD BAIK & PENGAKHIRAN PERJANJIAN",
      legalBasis: "Pasal 1320, 1338, 1266 & 1267 KUHPerdata",
      content: [
        "(1) Perjanjian ini dibuat dan dilaksanakan berdasarkan asas itikad baik dan kepatuhan terhadap seluruh peraturan perundang-undangan yang berlaku di Republik Indonesia.",
        "(2) Dalam hal salah satu Pihak melakukan kelalaian atau pelanggaran terhadap ketentuan Perjanjian ini (wanprestasi), Pihak yang dirugikan berhak menyampaikan surat peringatan tertulis dengan memberikan waktu perbaikan (cure period) selama 14 (empat belas) hari kalender.",
        "(3) Apabila setelah lewatnya masa perbaikan pelanggaran tidak diselesaikan, Pihak yang dirugikan berhak mengakhiri Perjanjian ini secara sepihak dengan menyampaikan pemberitahuan tertulis, dan Para Pihak dengan tegas sepakat untuk mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 KUHPerdata sepanjang mengenai diperlukannya putusan pengadilan untuk mengakhiri perjanjian."
      ]
    }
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
        title: `JDIH BPK RI \u2014 Database Peraturan Perundang-undangan (${q})`,
        uri: `https://peraturan.bpk.go.id/Search?keywords=${encodeURIComponent(q)}`
      },
      {
        title: "Peraturan.go.id \u2014 Portal Resmi Ditjen Peraturan Perundang-undangan Kemenkumham",
        uri: "https://peraturan.go.id"
      },
      {
        title: "JDIH Kementerian Sekretariat Negara RI",
        uri: "https://jdih.setneg.go.id"
      }
    ],
    timestamp,
    structuredAnalysis: genericAnalysis
  };
}
export {
  applyProtectionStanceToDraftResult,
  buildPromptRegulationIntelligence,
  buildRequirementCheckSystemPrompt,
  buildUniversalDynamicDraftFromPrompt,
  detectContractDomainProfile,
  runAiRequirementCheck,
  sanitizeClauseAgainstDomain,
  validateRegulatorySuggestionAgainstDomain
};
