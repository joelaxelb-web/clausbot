import {
  LegalDocument,
  LegalParty,
  PartyEntityType,
  SmartAutoFillProposal,
} from '../types/legal';

export function detectPartyEntityType(party: LegalParty): PartyEntityType {
  if (party.entityType) return party.entityType;
  const combined =
    `${party.name} ${party.role} ${party.representative} ${party.description}`.toLowerCase();

  if (
    /\b(pt|perseroan terbatas|perseroan|perusahaan|korporasi|holding|group|grup|capital|ventura|investama|bank|tbk|corp|ltd|inc|direktur|komisaris|pemegang saham|investor|pembeli saham|penjual saham)\b/i.test(
      combined
    )
  ) {
    return 'PT';
  }
  if (/\b(cv|persekutuan komanditer|firma|ud|usaha dagang)\b/i.test(combined)) {
    return 'CV_Firma';
  }
  if (/\b(yayasan|perkumpulan|koperasi|asosiasi)\b/i.test(combined)) {
    return 'Instansi';
  }
  if (
    /\b(dinas|kementerian|badan|instansi|pemerintah|lembaga|bumn|bumd)\b/i.test(
      combined
    )
  ) {
    return 'Instansi';
  }
  return 'Individu';
}

export function updatePartyKomparisiByEntityType(
  party: LegalParty,
  newType: PartyEntityType,
  roleLabel: string
): LegalParty {
  const cleanName = party.name
    .replace(/^(PT|CV|Yayasan|Koperasi)\s+/i, '')
    .trim();

  if (newType === 'PT') {
    const ptName = /^PT\b/i.test(party.name) ? party.name : `PT ${cleanName}`;
    const repName = party.representative.includes('—')
      ? party.representative.split('—')[0].trim()
      : party.representative.replace(/\b(Pribadi|Perorangan|Sekutu)\b/gi, '').trim();
    const fullRep = `${repName || 'Direktur Utama'} — Direktur Utama`;
    return {
      ...party,
      entityType: 'PT',
      name: ptName,
      representative: fullRep,
      description: `Suatu perseroan terbatas yang didirikan berdasarkan hukum Negara Republik Indonesia (UU No. 40 Tahun 2007 tentang Perseroan Terbatas), berkedudukan di ${party.address}, dalam hal ini diwakili secara sah oleh ${fullRep} berdasarkan Anggaran Dasar Perseroan, oleh karenanya sah bertindak untuk dan atas nama ${ptName}, selanjutnya disebut sebagai "${roleLabel}".`,
    };
  }

  if (newType === 'Individu') {
    const indName = cleanName || party.name;
    return {
      ...party,
      entityType: 'Individu',
      name: indName,
      representative: `${indName} — Subjek Hukum Perorangan (Bertindak untuk Diri Sendiri)`,
      description: `Warga Negara Indonesia, pemegang Kartu Tanda Penduduk (NIK terlampir), bertempat tinggal di ${party.address}, cakap secara hukum berdasarkan Pasal 1320 dan Pasal 1330 Kitab Undang-Undang Hukum Perdata (KUHPerdata) untuk melakukan perbuatan hukum, dalam hal ini bertindak untuk dan atas nama diri sendiri secara pribadi, selanjutnya disebut sebagai "${roleLabel}".`,
    };
  }

  if (newType === 'CV_Firma') {
    const cvName = /^CV\b/i.test(party.name) ? party.name : `CV ${cleanName}`;
    const repName = party.representative.includes('—')
      ? party.representative.split('—')[0].trim()
      : party.representative;
    const fullRep = `${repName} — Sekutu Aktif / Direktur`;
    return {
      ...party,
      entityType: 'CV_Firma',
      name: cvName,
      representative: fullRep,
      description: `Suatu persekutuan komanditer (Commanditaire Vennootschap) yang didirikan berdasarkan hukum Republik Indonesia dan terdaftar pada Sistem Administrasi Badan Usaha Kemenkumham RI, berkedudukan di ${party.address}, dalam hal ini diwakili oleh ${fullRep} selaku SekutuPengurus, selanjutnya disebut sebagai "${roleLabel}".`,
    };
  }

  // Instansi
  return {
    ...party,
    entityType: 'Instansi',
    description: `Suatu instansi/lembaga resmi yang berkedudukan di ${party.address}, dalam hal ini diwakili secara sah oleh ${party.representative} dalam kapasitas jabatannya, selanjutnya disebut sebagai "${roleLabel}".`,
  };
}

export function generateSmartAutoFillProposals(doc: LegalDocument): {
  pairingLabel: string;
  pairingSummary: string;
  partyOneType: PartyEntityType;
  partyTwoType: PartyEntityType;
  proposals: SmartAutoFillProposal[];
} {
  const docContextLower =
    `${doc.title} ${doc.subtitle} ${doc.category}`.toLowerCase();
  const isAcquisitionOrMna =
    /akuisisi|pengambilalihan|merger|jual beli saham|conditional share|cspa|spa|pemegang saham|shareholder|investasi|joint venture/i.test(
      docContextLower
    );

  const p1Type = detectPartyEntityType(doc.partyOne);
  const p2Type = detectPartyEntityType(doc.partyTwo);

  // Locate matching existing clauses in the document so auto-fill can update them directly
  const paymentClause = doc.clauses.find((c) =>
    /pembayaran|harga|nilai|pajak|upah|gaji|kompensasi|biaya|akuisisi|valuasi/i.test(
      c.title
    )
  );
  const scopeOrRepClause = doc.clauses.find((c) =>
    /kewajiban|pernyataan|jaminan|ruang lingkup|ketentuan|syarat|objek/i.test(
      c.title
    )
  );
  const ipClause = doc.clauses.find((c) =>
    /kekayaan intelektual|hki|hak cipta|kerahasiaan|tanggung jawab|closing|penyelesaian|wanprestasi/i.test(
      c.title
    )
  );

  // 1. Dedicated M&A / Akuisisi Saham / Corporate Investment Auto-Fill Proposals (UU PT No. 40 Tahun 2007)
  if (isAcquisitionOrMna) {
    return {
      pairingLabel: `Transaksi Akuisisi & Korporasi (${doc.partyOne.name} ⇄ ${doc.partyTwo.name})`,
      pairingSummary: `Terdeteksi transaksi Akuisisi / Pengambilalihan Saham / Korporasi. Sistem Auto-Fill Cerdas menyesuaikan usulan pasal berdasarkan UU No. 40 Tahun 2007 tentang Perseroan Terbatas (Pasal 55-56 & Pasal 125-127), PP No. 57 Tahun 2010 (KPPU), dan KUHPerdata.`,
      partyOneType: p1Type,
      partyTwoType: p2Type,
      proposals: [
        {
          id: 'autofill-mna-uupt-125-127',
          targetTopic: 'kapasitas_hukum',
          badgeLabel: 'Khusus Akuisisi (Pasal 125-127 UU PT) · Syarat RUPS & Koran',
          clauseTitle:
            'TATA CARA PENGAMBILALIHAN SAHAM, PENGUMUMAN KORAN & PERSETUJUAN RUPS',
          legalBasis:
            'Pasal 125, Pasal 126 & Pasal 127 UU No. 40 Tahun 2007 tentang Perseroan Terbatas',
          riskLevel: 'Kritis',
          rationale: `Akuisisi yang menyebabkan beralihnya pengendalian Perseroan wajib memenuhi prosedur Pasal 125-127 UU PT No. 40 Tahun 2007 (pengumuman ringkasan di surat kabar 30 hari sebelum RUPS dan penyelesaian keberatan kreditur).`,
          proposedContent: [
            `(1) Pelaksanaan Pengambilalihan (Akuisisi) saham antara ${doc.partyOne.name} dan ${doc.partyTwo.name} dalam Perjanjian ini wajib memenuhi tata cara Pasal 125, Pasal 126, dan Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas.`,
            `(2) Direksi Perseroan wajib mengumumkan ringkasan Rancangan Pengambilalihan dalam sedikitnya 1 (satu) Surat Kabar berperedaran nasional dan mengumumkan secara tertulis kepada karyawan Perseroan paling lambat 30 (tiga puluh) Hari Kalender sebelum pemanggilan Rapat Umum Pemegang Saham (RUPS).`,
            `(3) Pengambilalihan saham dilaksanakan dengan tetap memperhatikan perlindungan hak pemegang saham minoritas (Pasal 62 & Pasal 126 UU PT) serta penyelesaian keberatan kreditur dalam tenggat waktu sesuai Pasal 127 ayat (4) UU PT.`,
          ],
          matchedClauseId: scopeOrRepClause?.id,
          matchedClauseNumber: scopeOrRepClause?.number,
        },
        {
          id: 'autofill-mna-uupt-55-56-ahu',
          targetTopic: 'tanggung_jawab',
          badgeLabel: 'Khusus Akuisisi (Pasal 55-56 UU PT) · Akta Saham, AHU & KPPU',
          clauseTitle:
            'AKTA PEMINDAHAN HAK ATAS SAHAM, PENCATATAN KEMENKUMHAM AHU & NOTIFIKASI KPPU',
          legalBasis:
            'Pasal 55 & Pasal 56 UU PT No. 40/2007 jo. Pasal 29 UU No. 5/1999 & PP No. 57/2010 (KPPU)',
          riskLevel: 'Perhatian',
          rationale: `Peralihan saham wajib dituangkan dalam Akta Pemindahan Hak Notariil, dicatat pada Daftar Pemegang Saham, diberitahukan ke Menkumham dalam 30 hari, serta dilaporkan ke KPPU dalam 30 Hari Kerja jika melampaui ambang batas.`,
          proposedContent: [
            `(1) Sesuai Pasal 55 dan Pasal 56 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, penyelesaian pengalihan saham (Closing) wajib dilakukan melalui penandatanganan Akta Pemindahan Hak atas Saham di hadapan Notaris, diikuti pencatatan dalam Daftar Pemegang Saham (DPS) dan pemberitahuan kepada Menteri Hukum dan HAM RI melalui SABH/AHU paling lambat 30 (tiga puluh) Hari Kalender.`,
            `(2) Apabila nilai aset dan/atau nilai penjualan gabungan Para Pihak memenuhi nilai ambang batas (threshold) wajib lapor sebagaimana diatur dalam Peraturan Pemerintah Nomor 57 Tahun 2010, Pihak Pembeli wajib menyampaikan notifikasi pengambilalihan saham kepada Komisi Pengawas Persaingan Usaha (KPPU) selambat-lambatnya 30 (tiga puluh) Hari Kerja sejak tanggal efektif yuridis akuisisi.`,
          ],
          matchedClauseId: ipClause?.id,
          matchedClauseNumber: ipClause?.number,
        },
        {
          id: 'autofill-mna-clean-title-tax',
          targetTopic: 'perpajakan',
          badgeLabel: 'Khusus Akuisisi · Jaminan Saham Bebas Gadai & Pajak Transaksi',
          clauseTitle:
            'JAMINAN KEPEMILIKAN SAHAM BEBAS BEBAN (CLEAN TITLE) DAN PAJAK PENGALIHAN SAHAM',
          legalBasis:
            'Pasal 1320 & Pasal 1338 KUHPerdata jo. UU No. 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan',
          riskLevel: 'Kritis',
          rationale: `Melindungi Pembeli dari risiko saham yang digadaikan/disita atau liabilitas pajak masa lalu sebelum Tanggal Penyelesaian Akuisisi (Closing Date).`,
          proposedContent: [
            `(1) Pihak Penjual menyatakan dan menjamin bahwa seluruh saham yang dialihkan telah ditempatkan dan disetor penuh, merupakan milik sah Penjual, serta bebas dari gadai (pand), fidusia, sita jaminan, hak opsi pihak ketiga, maupun sengketa dalam bentuk apa pun (clean and clear title).`,
            `(2) Pajak Penghasilan (PPh) atas keuntungan pengalihan saham ditanggung oleh Pihak Penjual, sedangkan biaya pembuatan Akta Notaris dan Penerimaan Negara Bukan Pajak (PNBP) AHU Kemenkumham ditanggung sesuai kesepakatan Para Pihak dalam Perjanjian ini.`,
          ],
          matchedClauseId: paymentClause?.id,
          matchedClauseNumber: paymentClause?.number,
        },
      ],
    };
  }

  const isCorporateMix =
    (p1Type === 'PT' || p1Type === 'CV_Firma' || p1Type === 'Instansi') &&
    p2Type === 'Individu';
  const isReverseCorporateMix =
    p1Type === 'Individu' &&
    (p2Type === 'PT' || p2Type === 'CV_Firma' || p2Type === 'Instansi');
  const isBothIndividual = p1Type === 'Individu' && p2Type === 'Individu';

  if (isCorporateMix || isReverseCorporateMix) {
    const corpName = isCorporateMix ? doc.partyOne.name : doc.partyTwo.name;
    const indName = isCorporateMix ? doc.partyTwo.name : doc.partyOne.name;
    const indRole = isCorporateMix ? 'PIHAK KEDUA' : 'PIHAK PERTAMA';

    return {
      pairingLabel: `${p1Type} vs ${p2Type} (Badan Usaha & Perorangan)`,
      pairingSummary: `Terdeteksi ${corpName} adalah Badan Usaha (${
        isCorporateMix ? p1Type : p2Type
      }) sedangkan ${indName} adalah Subjek Hukum Perorangan (Individu). Sistem Auto-Fill Cerdas menyesuaikan klausul pemotongan pajak PPh Pasal 21, kecakapan hukum perorangan (Pasal 1320 & 1330 KUHPerdata), dan kepemilikan HKI.`,
      partyOneType: p1Type,
      partyTwoType: p2Type,
      proposals: [
        {
          id: 'autofill-pt-ind-tax',
          targetTopic: 'perpajakan',
          badgeLabel: 'Khusus PT vs Individu · PPh Pasal 21',
          clauseTitle:
            'KETENTUAN PEMBAYARAN & PEMOTONGAN PAJAK ORANG PRIBADI (PPh PASAL 21)',
          legalBasis:
            'Pasal 21 UU PPh & UU No. 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (UU HPP)',
          riskLevel: 'Perhatian',
          rationale: `Karena ${indName} adalah subjek hukum Individu (bukan PKP Badan), pembayaran jasa oleh ${corpName} tunduk pada pemotongan PPh Pasal 21 (bukan PPh 23), tanpa kewajiban penerbitan Faktur Pajak PPN dari pihak individu.`,
          proposedContent: [
            `(1) Seluruh pembayaran kompensasi atau imbalan jasa dari ${corpName} kepada ${indName} (${indRole}) dilaksanakan melalui transfer bank ke rekening atas nama pribadi ${indName} setelah syarat pencairan terpenuhi.`,
            `(2) Mengingat ${indRole} bertindak dalam kapasitas sebagai Wajib Pajak Orang Pribadi (Individu), maka atas setiap pembayaran imbalan jasa akan dilakukan pemotongan Pajak Penghasilan Pasal 21 (PPh Pasal 21) oleh ${corpName} sesuai tarif Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan.`,
            `(3) ${corpName} wajib menyerahkan Bukti Pemotongan PPh Pasal 21 resmi kepada ${indName} untuk keperluan pelaporan SPT Tahunan Orang Pribadi.`,
          ],
          matchedClauseId: paymentClause?.id,
          matchedClauseNumber: paymentClause?.number,
        },
        {
          id: 'autofill-pt-ind-capacity',
          targetTopic: 'kapasitas_hukum',
          badgeLabel: 'Khusus PT vs Individu · Kecakapan Hukum Pasal 1320 KUHPerdata',
          clauseTitle:
            'PERNYATAAN KEWENANGAN PERSEROAN DAN KECAKAPAN HUKUM SUBJEK PERORANGAN',
          legalBasis:
            'Pasal 1320 & Pasal 1330 KUHPerdata jo. Pasal 98 UU No. 40 Tahun 2007 tentang Perseroan Terbatas',
          riskLevel: 'Standar',
          rationale: `Memastikan Direksi ${corpName} sah mewakili Perseroan menurut UU PT dan ${indName} memenuhi syarat kecakapan hukum perdata perorangan (Pasal 1320 & 1330 KUHPerdata) serta tidak memiliki benturan kepentingan.`,
          proposedContent: [
            `(1) ${corpName} menyatakan dan menjamin bahwa pihaknya adalah badan hukum yang didirikan secara sah dan diwakili oleh Direksi yang berwenang sesuai Pasal 98 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas.`,
            `(2) ${indName} (${indRole}) menyatakan dan menjamin bahwa dirinya adalah perorangan yang telah dewasa, cakap melakukan perbuatan hukum berdasarkan Pasal 1320 dan Pasal 1330 Kitab Undang-Undang Hukum Perdata, tidak sedang berada di bawah pengampuan (curatele), serta memiliki kualifikasi dan izin yang sah untuk melaksanakan kewajiban dalam Perjanjian ini.`,
            `(3) ${indRole} menjamin bahwa penandatanganan dan pelaksanaan Perjanjian ini tidak melanggar ikatan kerja, perjanjian eksklusivitas, atau kewajiban hukum dengan pihak ketiga mana pun.`,
          ],
          matchedClauseId: scopeOrRepClause?.id,
          matchedClauseNumber: scopeOrRepClause?.number,
        },
        {
          id: 'autofill-pt-ind-ip',
          targetTopic: 'hki',
          badgeLabel: 'Khusus PT vs Individu · HKI & Kemandirian Mitra',
          clauseTitle:
            'KEPEMILIKAN HAK CIPTA ATAS KARYA INDIVIDU DAN STATUS KEMITRAAN MANDIRI',
          legalBasis:
            'Pasal 36 UU No. 28 Tahun 2014 tentang Hak Cipta & Pasal 1601b KUHPerdata',
          riskLevel: 'Kritis',
          rationale: `Menurut UU Hak Cipta, karya yang dibuat oleh individu tetap melekat pada penciptanya kecuali diperjanjikan beralih tertulis kepada Pemberi Kerja.`,
          proposedContent: [
            `(1) Sesuai ketentuan Pasal 36 Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta, Para Pihak sepakat secara tegas bahwa seluruh hak ekonomi atas karya, desain, kode sumber, maupun hasil pekerjaan yang diciptakan oleh ${indName} berdasarkan Perjanjian ini beralih sepenuhnya menjadi milik eksklusif ${corpName} sejak pembayaran dilunasi.`,
            `(2) Hubungan hukum antara ${corpName} dan ${indName} adalah hubungan kemitraan jasa profesional mandiri berdasarkan Pasal 1601b KUHPerdata.`,
          ],
          matchedClauseId: ipClause?.id,
          matchedClauseNumber: ipClause?.number,
        },
      ],
    };
  }

  if (isBothIndividual) {
    return {
      pairingLabel: 'Individu vs Individu (Perikatan Perdata Perorangan)',
      pairingSummary: `Terdeteksi kedua pihak (${doc.partyOne.name} dan ${doc.partyTwo.name}) merupakan Subjek Hukum Orang Perorangan. Sistem Auto-Fill Cerdas mengusulkan klausul kecakapan perdata perorangan (Pasal 1320 & 1330 KUHPerdata), keberlanjutan perikatan (Pasal 1318 KUHPerdata), serta pembayaran bersih bermaterai.`,
      partyOneType: p1Type,
      partyTwoType: p2Type,
      proposals: [
        {
          id: 'autofill-ind-ind-payment',
          targetTopic: 'perpajakan',
          badgeLabel: 'Khusus Individu vs Individu · Pembayaran Bersih & Meterai',
          clauseTitle:
            'TATA CARA PEMBAYARAN ANTAR-PERORANGAN DAN BEA METERAI',
          legalBasis:
            'Pasal 1338 KUHPerdata & UU No. 10 Tahun 2020 tentang Bea Meterai',
          riskLevel: 'Standar',
          rationale: `Transaksi antar-perorangan non-PKP menggunakan bukti transfer rekening bank terverifikasi dan kuitansi bermaterai Rp10.000.`,
          proposedContent: [
            `(1) Pembayaran nilai transaksi dalam Perjanjian ini dilakukan secara langsung dari rekening Pihak Pertama (${doc.partyOne.name}) ke rekening Pihak Kedua (${doc.partyTwo.name}) sesuai jadwal yang disepakati.`,
            `(2) Setiap penerimaan pembayaran wajib dibuktikan dengan kuitansi tanda terima tertulis yang dibubuhi Meterai senilai Rp10.000 (sepuluh ribu Rupiah) sesuai Undang-Undang Nomor 10 Tahun 2020 tentang Bea Meterai sebagai alat bukti perdata yang sah.`,
            `(3) Kewajiban pelaporan pajak penghasilan orang pribadi (apabila ada) menjadi tanggung jawab masing-masing Pihak sesuai ketentuan perpajakan yang berlaku.`,
          ],
          matchedClauseId: paymentClause?.id,
          matchedClauseNumber: paymentClause?.number,
        },
        {
          id: 'autofill-ind-ind-capacity',
          targetTopic: 'kapasitas_hukum',
          badgeLabel:
            'Khusus Individu vs Individu · Kecakapan Pasal 1320 & 1330 KUHPerdata',
          clauseTitle:
            'KECAKAPAN HUKUM PERORANGAN, JAMINAN HAK, DAN KEBERLANJUTAN PERIKATAN',
          legalBasis:
            'Pasal 1318, Pasal 1320 & Pasal 1330 Kitab Undang-Undang Hukum Perdata (KUHPerdata)',
          riskLevel: 'Perhatian',
          rationale: `Memastikan kecakapan bertindak para pihak perorangan sesuai Pasal 1320 & 1330 KUHPerdata serta keberlanjutan hak dan kewajiban perdata sesuai Pasal 1318 KUHPerdata.`,
          proposedContent: [
            `(1) Masing-masing Pihak menjamin bahwa dirinya berusia dewasa, cakap melakukan perbuatan hukum berdasarkan Pasal 1320 dan Pasal 1330 KUHPerdata, tidak berada di bawah pengampuan (curatele), serta memiliki kewenangan penuh atas objek yang diperjanjikan.`,
            `(2) Masing-masing Pihak menjamin bahwa objek Perjanjian ini bebas dari sengketa, sita jaminan, atau tuntutan pihak ketiga mana pun sehingga membebaskan Pihak lainnya dari segala kerugian hukum.`,
            `(3) Sesuai asas Pasal 1318 Kitab Undang-Undang Hukum Perdata, seluruh hak dan kewajiban perdata yang timbul dari Perjanjian ini tetap mengikat secara penuh sampai seluruh prestasi dinyatakan selesai secara tertulis.`,
          ],
          matchedClauseId: scopeOrRepClause?.id,
          matchedClauseNumber: scopeOrRepClause?.number,
        },
      ],
    };
  }

  // Default: PT vs PT / B2B Corporate
  return {
    pairingLabel: `${p1Type} vs ${p2Type} (Transaksi Korporasi B2B)`,
    pairingSummary: `Terdeteksi kedua pihak (${doc.partyOne.name} dan ${doc.partyTwo.name}) merupakan Badan Hukum / Badan Usaha Korporasi. Sistem Auto-Fill Cerdas mengusulkan klausul Faktur Pajak PPN 11% & PPh Pasal 23 antar-badan, representasi kewenangan Direksi UU PT No. 40/2007, serta pembatasan tanggung jawab korporasi.`,
    partyOneType: p1Type,
    partyTwoType: p2Type,
    proposals: [
      {
        id: 'autofill-pt-pt-tax',
        targetTopic: 'perpajakan',
        badgeLabel: 'Khusus PT vs PT (B2B) · e-Faktur PPN & PPh Pasal 23',
        clauseTitle:
          'KETENTUAN PERPAJAKAN KORPORASI (e-FAKTUR PPN DAN PEMOTONGAN PPh PASAL 23)',
        legalBasis:
          'Pasal 23 UU PPh & UU No. 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan',
        riskLevel: 'Perhatian',
        rationale: `Transaksi antar-Perseroan Terbatas (${doc.partyOne.name} & ${doc.partyTwo.name}) mewajibkan administrasi Faktur Pajak Elektronik (e-Faktur PPN) oleh Pengusaha Kena Pajak (PKP) dan pemotongan PPh Pasal 23 atas jasa badan usaha.`,
        proposedContent: [
          `(1) Seluruh penagihan (invoice) antar-badan hukum dalam Perjanjian ini wajib dilampiri dengan Faktur Pajak Elektronik (e-Faktur) Pajak Pertambahan Nilai (PPN) yang sah sesuai ketentuan Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan.`,
          `(2) Pihak Pembayar selaku badan pemotong pajak wajib melakukan pemotongan Pajak Penghasilan Pasal 23 (PPh Pasal 23) sebesar tarif yang berlaku atas nilai imbalan jasa sebelum PPN, serta wajib menyerahkan Bukti Pemotongan PPh Pasal 23 (e-Bupot Unifikasi) kepada Pihak Penerima Pembayaran paling lambat 30 (tiga puluh) hari kalender setelah bulan pembayaran.`,
        ],
        matchedClauseId: paymentClause?.id,
        matchedClauseNumber: paymentClause?.number,
      },
      {
        id: 'autofill-pt-pt-authority',
        targetTopic: 'kapasitas_hukum',
        badgeLabel: 'Khusus PT vs PT (B2B) · Kewenangan Direksi UU PT',
        clauseTitle:
          'PERNYATAAN KEWENANGAN DIREKSI DAN STATUS BADAN HUKUM PERSEROAN',
        legalBasis:
          'Pasal 92 & Pasal 98 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas',
        riskLevel: 'Standar',
        rationale: `Memastikan bahwa direksi yang mewakili ${doc.partyOne.name} dan ${doc.partyTwo.name} memiliki wewenang sah menurut Anggaran Dasar & SK Kemenkumham serta tidak dalam sengketa kepailitan/PKPU.`,
        proposedContent: [
          `(1) Masing-masing Pihak menyatakan dan menjamin bahwa pihaknya adalah badan hukum yang didirikan secara sah, telah memperoleh pengesahan Menteri Hukum dan Hak Asasi Manusia Republik Indonesia, serta memiliki Nomor Induk Berusaha (NIB) dan perizinan berusaha yang masih berlaku.`,
          `(2) Pejabat atau anggota Direksi yang menandatangani Perjanjian ini memiliki kewenangan penuh untuk mewakili Perseroan di dalam maupun di luar pengadilan sesuai Pasal 98 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas dan Anggaran Dasar masing-masing Pihak, serta tidak sedang berada dalam keadaan pailit atau Penundaan Kewajiban Pembayaran Utang (PKPU).`,
        ],
        matchedClauseId: scopeOrRepClause?.id,
        matchedClauseNumber: scopeOrRepClause?.number,
      },
      {
        id: 'autofill-pt-pt-liability',
        targetTopic: 'tanggung_jawab',
        badgeLabel: 'Khusus PT vs PT (B2B) · Batas Tanggung Jawab Korporasi',
        clauseTitle:
          'PEMBATASAN TANGGUNG JAWAB KORPORASI DAN GANTI RUGI PIHAK KETIGA',
        legalBasis: 'Pasal 1243, Pasal 1247 & Pasal 1365 KUHPerdata',
        riskLevel: 'Kritis',
        rationale: `Standar tata kelola kontrak korporasi B2B untuk membatasi eksposur kerugian tidak langsung (indirect/consequential damages) maksimal sebesar 100% nilai kontrak.`,
        proposedContent: [
          `(1) Kecuali dalam hal pelanggaran kewajiban Kerahasiaan, Pelindungan Data Pribadi, atau kesengajaan (willful misconduct), total batas tanggung jawab kumulatif masing-masing Perseroan atas tuntutan ganti rugi yang timbul dari Perjanjian ini dibatasi maksimal sebesar 100% (seratus persen) dari total nilai Perjanjian.`,
          `(2) Tidak ada Pihak yang bertanggung jawab kepada Pihak lainnya atas kerugian tidak langsung, kehilangan potensi keuntungan (loss of profit), atau kerugian konsekuensial lainnya di luar kerugian nyata yang dapat dibuktikan secara sah menurut Pasal 1247 KUHPerdata.`,
        ],
        matchedClauseId: ipClause?.id,
        matchedClauseNumber: ipClause?.number,
      },
    ],
  };
}

export function getEntityTypeLabel(entityType: PartyEntityType): string {
  switch (entityType) {
    case 'PT':
      return 'PT (Badan Hukum Perseroan Terbatas)';
    case 'Individu':
      return 'Individu (Subjek Hukum Perorangan)';
    case 'CV_Firma':
      return 'CV / Firma (Badan Usaha)';
    case 'Instansi':
      return 'Instansi / Lembaga Resmi';
    default:
      return String(entityType);
  }
}

