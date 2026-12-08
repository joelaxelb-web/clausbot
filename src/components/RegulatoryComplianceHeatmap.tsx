import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Plus,
  ExternalLink,
  Search,
  CheckSquare,
  FileEdit,
  Eye,
  RotateCcw,
  ShieldAlert,
  RefreshCw,
  ScanLine,
} from 'lucide-react';
import {
  LegalClause,
  LegalDocument,
  RegulationSearchHistoryItem,
} from '../types/legal';
import {
  detectContractDomainProfile,
  validateRegulatorySuggestionAgainstDomain,
  RequirementCheckResult,
} from '../utils/legalDomainValidator';

export type ComplianceStatusLevel = 'compliant' | 'partial' | 'missing';

export type RegulatoryClauseApplyMode =
  | 'fill_direct'
  | 'replace_clause'
  | 'mark_for_review';

export interface RegulatoryComplianceCell {
  regId: string;
  regShortLabel: string;
  regFullTitle: string;
  category: string;
  status: ComplianceStatusLevel;
  score: number; // 0 to 100
  matchedClauseNumbers: string[];
  targetClauseId: string;
  targetClauseNumber: string;
  targetClauseTitle: string;
  findingSummary: string;
  recommendationSummary: string;
  recommendedAyat: string;
  isFromSearchHistory?: boolean;
  searchedAt?: string;
  requirementCheck?: RequirementCheckResult;
}

export interface BulkRegulatoryUpdateItem {
  clauseId: string;
  regId: string;
  regShortLabel: string;
  regReference: string;
  recommendedAyat: string;
}

export interface RegulatoryComplianceHeatmapProps {
  document?: LegalDocument;
  clauses?: LegalClause[];
  documentTitle?: string;
  documentSubtitle?: string;
  documentDescription?: string;
  documentCategory?: string;
  searchHistory?: RegulationSearchHistoryItem[];
  onApplyComplianceToClause?: (
    clauseId: string,
    regReference: string,
    recommendedAyat: string,
    mode?: RegulatoryClauseApplyMode,
    regId?: string,
    regShortLabel?: string
  ) => void;
  onApplyRegulatoryUpdateToClause?: (
    clauseId: string,
    regReference: string,
    recommendedAyat: string,
    mode?: RegulatoryClauseApplyMode,
    regId?: string,
    regShortLabel?: string
  ) => void;
  onBulkApplyComplianceToClauses?: (
    items: BulkRegulatoryUpdateItem[],
    mode?: RegulatoryClauseApplyMode
  ) => void;
  onApplyAllRegulatoryUpdates?: (
    items: BulkRegulatoryUpdateItem[],
    mode?: RegulatoryClauseApplyMode
  ) => void;
  onRevertClauseBeforeAiChange?: (clauseId: string) => void;
  onInsertNewComplianceClause?: (
    title: string,
    legalBasis: string,
    content: string[],
    riskLevel: 'Standar' | 'Perhatian' | 'Kritis'
  ) => void;
  onAddSearchHistoryQuery?: (query: string) => void;
  onSearchRegulationInTab?: (query: string) => void;
  onOpenRegulationSearchTab?: () => void;
  onJumpToClause?: (clauseId: string) => void;
  externalScanTrigger?: number;
  onNotify?: (msg: string) => void;
}

interface CoreRegulationDefinition {
  regId: string;
  shortLabel: string;
  fullTitle: string;
  category: string;
  detector: (doc: LegalDocument, fullTextLower: string) => {
    status: ComplianceStatusLevel;
    score: number;
    matchedClauses: LegalClause[];
    targetClause: LegalClause;
    findingSummary: string;
    recommendationSummary: string;
    recommendedAyat: string;
  };
}

function findBestTargetClause(
  doc: LegalDocument,
  keywordsRegex: RegExp,
  fallbackIndex = 0
): LegalClause {
  const found = doc.clauses.find((c) =>
    keywordsRegex.test(`${c.title} ${c.legalBasis} ${(c.content || []).join(' ')}`)
  );
  if (found) return found;
  return (
    doc.clauses[Math.min(fallbackIndex, Math.max(0, doc.clauses.length - 1))] || {
      id: 'cl-1',
      number: 'Pasal 1',
      title: 'KETENTUAN UMUM',
      content: [],
      legalBasis: 'Pasal 1338 KUHPerdata',
      riskLevel: 'Standar',
    }
  );
}

/**
 * 1. ACQUISITION, M&A, SHARE PURCHASE (CSPA/SPA) & CORPORATE GOVERNANCE REGULATIONS
 * Strictly grounded in UU No. 40 Tahun 2007 tentang Perseroan Terbatas (UU PT), KPPU, & KUHPerdata.
 * Zero family/marriage law contamination.
 */
const ACQUISITION_CORPORATE_REGULATIONS: CoreRegulationDefinition[] = [
  {
    regId: 'uu-pt-125-127',
    shortLabel: 'Pasal 125–127 UU PT No. 40/2007 (Akuisisi)',
    fullTitle:
      'Pasal 125, Pasal 126, & Pasal 127 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (Prosedur Pengambilalihan Saham, Pengumuman Koran 30 Hari & Perlindungan Kreditur)',
    category: 'Hukum Korporasi & M&A',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /125|126|127|40\s*tahun\s*2007|uu\s*pt|pengambilalihan|akuisisi|kreditur|surat kabar|rancangan|syarat pendahuluan|uji tuntas/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasAnnouncementAndCreditor =
        /127|30\s*\(tiga puluh\)\s*hari|surat kabar|kreditur/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(
          doc,
          /syarat pendahuluan|uji tuntas|akuisisi|pengambilalihan|objek|saham/i,
          0
        );

      if (matched.length > 0 && hasAnnouncementAndCreditor) {
        return {
          status: 'compliant',
          score: 96,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Prosedur wajib Pengambilalihan (Akuisisi) menurut Pasal 125–127 UU PT No. 40/2007 (pengumuman ringkasan rancangan di surat kabar 30 hari sebelum RUPS & perlindungan kreditur/minoritas) telah tercantum tegas.',
          recommendationSummary:
            'Kepatuhan prosedur formal akuisisi UU PT No. 40/2007 telah terpenuhi.',
          recommendedAyat:
            'Pelaksanaan Pengambilalihan (Akuisisi) Saham wajib memenuhi ketentuan Pasal 125, Pasal 126, dan Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, termasuk kewajiban Direksi mengumumkan ringkasan rancangan pengambilalihan dalam paling sedikit 1 (satu) Surat Kabar dan secara tertulis kepada karyawan selambat-lambatnya 30 (tiga puluh) Hari Kalender sebelum pemanggilan RUPS serta penyelesaian keberatan kreditur.',
        };
      }
      if (matched.length > 0) {
        return {
          status: 'partial',
          score: 68,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Objek akuisisi telah disebutkan, namun kewajiban pengumuman surat kabar 30 hari sebelum RUPS dan masa keberatan kreditur 14 hari sesuai Pasal 127 UU PT No. 40/2007 belum dirinci.',
          recommendationSummary:
            'Perkuat pasal syarat pendahuluan/akuisisi dengan prosedur wajib Pasal 125–127 UU PT No. 40/2007.',
          recommendedAyat:
            'Pelaksanaan Pengambilalihan (Akuisisi) Saham wajib memenuhi ketentuan Pasal 125, Pasal 126, dan Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, termasuk kewajiban Direksi mengumumkan ringkasan rancangan pengambilalihan dalam paling sedikit 1 (satu) Surat Kabar dan secara tertulis kepada karyawan selambat-lambatnya 30 (tiga puluh) Hari Kalender sebelum pemanggilan RUPS serta penyelesaian keberatan kreditur.',
        };
      }
      return {
        status: 'missing',
        score: 25,
        matchedClauses: [],
        targetClause: target,
        findingSummary:
          'Draf belum mencantumkan prosedur wajib Pengambilalihan (Akuisisi) Saham, pengumuman koran 30 hari, dan hak kreditur sesuai Pasal 125–127 UU PT No. 40/2007.',
        recommendationSummary:
          'Sisipkan ketentuan Pasal 125–127 UU PT No. 40/2007 agar pengambilalihan saham sah dan tidak dapat dibatalkan pihak ketiga.',
        recommendedAyat:
          'Pelaksanaan Pengambilalihan (Akuisisi) Saham wajib memenuhi ketentuan Pasal 125, Pasal 126, dan Pasal 127 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, termasuk kewajiban Direksi mengumumkan ringkasan rancangan pengambilalihan dalam paling sedikit 1 (satu) Surat Kabar dan secara tertulis kepada karyawan selambat-lambatnya 30 (tiga puluh) Hari Kalender sebelum pemanggilan RUPS serta penyelesaian keberatan kreditur.',
      };
    },
  },
  {
    regId: 'uu-pt-55-57',
    shortLabel: 'Pasal 55–57 UU PT No. 40/2007 (Akta Saham & AHU)',
    fullTitle:
      'Pasal 55, Pasal 56, & Pasal 57 UU No. 40 Tahun 2007 tentang Perseroan Terbatas (Akta Pemindahan Hak atas Saham, Pencatatan DPS, SABH AHU & Pre-Emptive Right)',
    category: 'Peralihan Saham & AHU',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /55|56|57|pemindahan hak|daftar pemegang saham|\bdps\b|menkumham|kemenkumham|\bahu\b|pre-emptive|penyerahan saham|closing/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasDpsAndAhu =
        /daftar pemegang saham|\bdps\b|menkumham|kemenkumham|\bahu\b|pasal 56/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(
          doc,
          /pemindahan|penyerahan|penyelesaian|closing|saham|objek/i,
          1
        );

      if (matched.length > 0 && hasDpsAndAhu) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Mekanisme Akta Pemindahan Hak atas Saham, pencatatan Daftar Pemegang Saham (DPS), dan pelaporan ke Kemenkumham (AHU) maksimal 30 hari sesuai Pasal 55–57 UU PT telah diatur.',
          recommendationSummary:
            'Ketentuan balik nama saham dan pelaporan SABH AHU telah patuh.',
          recommendedAyat:
            'Pemindahan hak atas Saham yang Diakuisisi wajib dituangkan dalam Akta Pemindahan Hak atas Saham sesuai Pasal 56 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, dicatatkan oleh Direksi dalam Daftar Pemegang Saham (DPS), serta diberitahukan kepada Menteri Hukum dan Hak Asasi Manusia RI melalui SABH AHU selambat-lambatnya 30 (tiga puluh) Hari Kalender sejak tanggal akta.',
        };
      }
      if (matched.length > 0) {
        return {
          status: 'partial',
          score: 65,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Peralihan saham telah disinggung, tetapi kewajiban pencatatan pada Daftar Pemegang Saham (DPS) dan pelaporan ke Kemenkumham (AHU) maksimal 30 hari sesuai Pasal 56 UU PT belum eksplisit.',
          recommendationSummary:
            'Tambahkan kewajiban Akta Pemindahan Hak, pencatatan DPS, dan notifikasi Kemenkumham (Pasal 56 UU PT).',
          recommendedAyat:
            'Pemindahan hak atas Saham yang Diakuisisi wajib dituangkan dalam Akta Pemindahan Hak atas Saham sesuai Pasal 56 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, dicatatkan oleh Direksi dalam Daftar Pemegang Saham (DPS), serta diberitahukan kepada Menteri Hukum dan Hak Asasi Manusia RI melalui SABH AHU selambat-lambatnya 30 (tiga puluh) Hari Kalender sejak tanggal akta.',
        };
      }
      return {
        status: 'missing',
        score: 28,
        matchedClauses: [],
        targetClause: target,
        findingSummary:
          'Belum diatur mekanisme Akta Pemindahan Hak atas Saham, pencatatan DPS, dan pemberitahuan perubahan pemegang saham ke Kemenkumham sesuai Pasal 55–57 UU PT.',
        recommendationSummary:
          'Lengkapi draf dengan prosedur Pasal 55–57 UU PT No. 40/2007 agar peralihan hak suara & dividen sah mengikat.',
        recommendedAyat:
          'Pemindahan hak atas Saham yang Diakuisisi wajib dituangkan dalam Akta Pemindahan Hak atas Saham sesuai Pasal 56 Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas, dicatatkan oleh Direksi dalam Daftar Pemegang Saham (DPS), serta diberitahukan kepada Menteri Hukum dan Hak Asasi Manusia RI melalui SABH AHU selambat-lambatnya 30 (tiga puluh) Hari Kalender sejak tanggal akta.',
      };
    },
  },
  {
    regId: 'uu-kppu-5-1999',
    shortLabel: 'UU No. 5/1999 & PP 57/2010 (Notifikasi KPPU)',
    fullTitle:
      'Pasal 28 & Pasal 29 UU No. 5 Tahun 1999 jo. PP No. 57 Tahun 2010 (Pengendalian Monopoli & Kewajiban Notifikasi Akuisisi Saham ke KPPU Maksimal 30 Hari Kerja)',
    category: 'Persaingan Usaha (KPPU)',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /kppu|persaingan usaha|monopoli|5\s*tahun\s*1999|57\s*tahun\s*2010|notifikasi akuisisi/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const target =
        matched[0] ||
        findBestTargetClause(
          doc,
          /kepatuhan|regulasi|syarat|penyelesaian|closing|jaminan/i,
          Math.min(4, doc.clauses.length - 1)
        );

      if (matched.length > 0) {
        return {
          status: 'compliant',
          score: 94,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Kepatuhan persaingan usaha dan kewajiban notifikasi pengambilalihan saham ke KPPU maksimal 30 hari kerja sesuai UU No. 5/1999 jo. PP No. 57/2010 telah diatur.',
          recommendationSummary:
            'Mitigasi risiko sanksi denda keterlambatan notifikasi KPPU telah tercakup.',
          recommendedAyat:
            'Apabila nilai aset dan/atau nilai penjualan gabungan Para Pihak memenuhi ambang batas wajib lapor menurut Pasal 29 Undang-Undang Nomor 5 Tahun 1999 jo. Peraturan Pemerintah Nomor 57 Tahun 2010, Pihak Pengambilalih wajib menyampaikan notifikasi tertulis kepada Komisi Pengawas Persaingan Usaha (KPPU) selambat-lambatnya 30 (tiga puluh) Hari Kerja sejak tanggal efektif yuridis pengambilalihan.',
        };
      }
      return {
        status: 'partial',
        score: 60,
        matchedClauses: [],
        targetClause: target,
        findingSummary:
          'Klausul kepatuhan notifikasi pengambilalihan saham ke KPPU (maksimal 30 hari kerja pasca-efektif yuridis sesuai PP No. 57/2010) belum dicantumkan secara spesifik.',
        recommendationSummary:
          'Tambahkan ayat kepatuhan notifikasi KPPU (UU No. 5/1999 & PP No. 57/2010) untuk mencegah denda administratif Rp1 miliar/hari.',
        recommendedAyat:
          'Apabila nilai aset dan/atau nilai penjualan gabungan Para Pihak memenuhi ambang batas wajib lapor menurut Pasal 29 Undang-Undang Nomor 5 Tahun 1999 jo. Peraturan Pemerintah Nomor 57 Tahun 2010, Pihak Pengambilalih wajib menyampaikan notifikasi tertulis kepada Komisi Pengawas Persaingan Usaha (KPPU) selambat-lambatnya 30 (tiga puluh) Hari Kerja sejak tanggal efektif yuridis pengambilalihan.',
      };
    },
  },
  {
    regId: 'kuhper-1457-1491-mna',
    shortLabel: 'Pasal 1320, 1338 & 1491 KUHPerdata (Jaminan Saham)',
    fullTitle:
      'Pasal 1320, Pasal 1338, Pasal 1457, & Pasal 1491 KUHPerdata (Representations & Warranties Penjual, Saham Bebas Gadai/Sengketa & Indemnifikasi)',
    category: 'Jaminan & Indemnifikasi M&A',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /1320|1338|1457|1491|pernyataan dan jaminan|jaminan|indemnifikasi|ganti rugi|gadai|bebas sengketa|utang tersembunyi/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasCleanTitleGuarantee =
        /1491|bebas dari gadai|sita|indemnifikasi|pernyataan dan jaminan/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(doc, /jaminan|pernyataan|tanggung jawab|ganti rugi/i, 2);

      if (matched.length > 0 && hasCleanTitleGuarantee) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Pernyataan & Jaminan Penjual (Representations & Warranties) bahwa saham bebas gadai/sengketa serta klausul indemnifikasi atas kewajiban historis sesuai Pasal 1491 KUHPerdata telah tercantum.',
          recommendationSummary:
            'Perlindungan hukum pembeli atas saham dan kewajiban tersembunyi telah kuat.',
          recommendedAyat:
            'Pihak Penjual menyatakan dan menjamin sesuai Pasal 1491 KUHPerdata bahwa seluruh Saham yang Diakuisisi telah disetor penuh, bebas dari gadai (pand), sita jaminan, atau hak opsi pihak ketiga, serta membebaskan Pihak Pembeli (indemnifikasi) dari segala kewajiban pajak atau sengketa tersembunyi yang timbul sebelum Tanggal Penyelesaian (Closing Date).',
        };
      }
      return {
        status: 'partial',
        score: 64,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Perlu penguatan Pernyataan & Jaminan Penjual (Pasal 1491 KUHPerdata) bahwa saham bebas gadai/sita dan mekanisme indemnifikasi atas utang/pajak historis pra-akuisisi.',
        recommendationSummary:
          'Sisipkan jaminan kepemilikan saham bebas beban & indemnifikasi sesuai Pasal 1491 KUHPerdata.',
        recommendedAyat:
          'Pihak Penjual menyatakan dan menjamin sesuai Pasal 1491 KUHPerdata bahwa seluruh Saham yang Diakuisisi telah disetor penuh, bebas dari gadai (pand), sita jaminan, atau hak opsi pihak ketiga, serta membebaskan Pihak Pembeli (indemnifikasi) dari segala kewajiban pajak atau sengketa tersembunyi yang timbul sebelum Tanggal Penyelesaian (Closing Date).',
      };
    },
  },
  {
    regId: 'uu-pdp-27-2022-mna',
    shortLabel: 'UU No. 27 Tahun 2022 (Kerahasiaan Due Diligence)',
    fullTitle:
      'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (Kerahasiaan Data Room Uji Tuntas / Due Diligence & Data Korporasi)',
    category: 'Kerahasiaan & Data Room',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /27\s*tahun\s*2022|pdp|data pribadi|rahasia|kerahasiaan|nda|uji tuntas|due diligence/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasPdp = /27\s*tahun\s*2022|pelindungan data pribadi|uu\s*pdp/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(doc, /rahasia|kerahasiaan|data|uji tuntas/i, 3);

      if (matched.length > 0 && hasPdp) {
        return {
          status: 'compliant',
          score: 94,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Kerahasiaan dokumen uji tuntas (Due Diligence Data Room) dan kepatuhan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi telah diatur.',
          recommendationSummary: 'Perlindungan kerahasiaan data transaksi M&A telah patuh.',
          recommendedAyat:
            'Para Pihak wajib menjaga kerahasiaan seluruh informasi keuangan, komersial, dan data pribadi yang dipertukarkan selama proses Uji Tuntas (Due Diligence Data Room) sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
        };
      }
      return {
        status: matched.length > 0 ? 'partial' : 'missing',
        score: matched.length > 0 ? 66 : 25,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Klausul kerahasiaan data uji tuntas (Due Diligence) belum merujuk eksplisit pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
        recommendationSummary:
          'Tambahkan kepatuhan UU No. 27 Tahun 2022 (UU PDP) untuk melindungi data selama uji tuntas akuisisi.',
        recommendedAyat:
          'Para Pihak wajib menjaga kerahasiaan seluruh informasi keuangan, komersial, dan data pribadi yang dipertukarkan selama proses Uji Tuntas (Due Diligence Data Room) sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
      };
    },
  },
  {
    regId: 'uu-arbitrase-30-1999-mna',
    shortLabel: 'UU No. 30 Tahun 1999 (Arbitrase BANI M&A)',
    fullTitle:
      'Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa (Penyelesaian Sengketa Transaksi Akuisisi & Pemegang Saham)',
    category: 'Yurisdiksi & Sengketa M&A',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /sengketa|perselisihan|arbitrase|bani|pengadilan negeri|30\s*tahun\s*1999/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasForum = /bani|arbitrase|pengadilan negeri|30\s*tahun\s*1999/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(
          doc,
          /sengketa|perselisihan|hukum|penutup/i,
          Math.max(0, doc.clauses.length - 1)
        );

      if (matched.length > 0 && hasForum) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Forum penyelesaian sengketa investasi/akuisisi (BANI sesuai UU No. 30 Tahun 1999 / Pengadilan Negeri) telah ditetapkan secara tegas.',
          recommendationSummary: 'Klausul yurisdiksi dan penyelesaian sengketa M&A telah patuh.',
          recommendedAyat:
            'Segala perselisihan yang timbul dari pelaksanaan Perjanjian Akuisisi ini yang tidak dapat diselesaikan secara musyawarah dalam waktu 30 (tiga puluh) Hari Kalender akan diselesaikan secara final dan mengikat melalui Badan Arbitrase Nasional Indonesia (BANI) sesuai Undang-Undang Nomor 30 Tahun 1999.',
        };
      }
      return {
        status: 'partial',
        score: 60,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Forum penyelesaian sengketa korporasi/akuisisi (Arbitrase BANI sesuai UU No. 30 Tahun 1999) belum dirinci.',
        recommendationSummary:
          'Tetapkan penyelesaian sengketa melalui Arbitrase BANI (UU No. 30 Tahun 1999) atau Pengadilan Negeri.',
        recommendedAyat:
          'Segala perselisihan yang timbul dari pelaksanaan Perjanjian Akuisisi ini yang tidak dapat diselesaikan secara musyawarah dalam waktu 30 (tiga puluh) Hari Kalender akan diselesaikan secara final dan mengikat melalui Badan Arbitrase Nasional Indonesia (BANI) sesuai Undang-Undang Nomor 30 Tahun 1999.',
      };
    },
  },
];

/**
 * 2. EMPLOYMENT / PKWT / HR REGULATIONS (PP No. 35/2021 & UU Cipta Kerja)
 */
const EMPLOYMENT_HR_REGULATIONS: CoreRegulationDefinition[] = [
  {
    regId: 'pp-35-2021-pasal-8-12',
    shortLabel: 'Pasal 8 & 12 PP No. 35/2021 (PKWT & Probation)',
    fullTitle:
      'Pasal 8 & Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021 (Jangka Waktu PKWT & Larangan Masa Percobaan / Probation dalam PKWT)',
    category: 'Ketenagakerjaan (PKWT)',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /pkwt|percobaan|probation|jangka waktu|35\s*tahun\s*2021|pasal 8|pasal 12/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasNoProbation = /tanpa masa percobaan|tidak mensyaratkan.*percobaan|pasal 12/i.test(text);
      const target = matched[0] || findBestTargetClause(doc, /jangka waktu|status|masa kerja/i, 0);

      if (matched.length > 0 && hasNoProbation) {
        return {
          status: 'compliant',
          score: 96,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Ketentuan jangka waktu PKWT dan larangan masa percobaan (probation) sesuai Pasal 8 & Pasal 12 PP No. 35 Tahun 2021 telah diatur tegas.',
          recommendationSummary: 'Kepatuhan masa kerja PKWT telah sesuai PP No. 35/2021.',
          recommendedAyat:
            'Sesuai ketentuan Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021, Perjanjian Kerja Waktu Tertentu (PKWT) ini tidak mensyaratkan adanya masa percobaan kerja (probation).',
        };
      }
      return {
        status: 'partial',
        score: 64,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Perlu penegasan bahwa PKWT tidak memuat syarat masa percobaan (probation) agar tidak batal demi hukum menurut Pasal 12 PP No. 35 Tahun 2021.',
        recommendationSummary: 'Tambahkan penegasan Pasal 12 PP No. 35 Tahun 2021 pada pasal jangka waktu.',
        recommendedAyat:
          'Sesuai ketentuan Pasal 12 Peraturan Pemerintah Nomor 35 Tahun 2021, Perjanjian Kerja Waktu Tertentu (PKWT) ini tidak mensyaratkan adanya masa percobaan kerja (probation).',
      };
    },
  },
  {
    regId: 'pp-35-2021-pasal-15-16',
    shortLabel: 'Pasal 15–16 PP No. 35/2021 (Uang Kompensasi)',
    fullTitle:
      'Pasal 15 & Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021 (Kewajiban Pembayaran Uang Kompensasi Berakhirnya PKWT)',
    category: 'Hak Normatif Pekerja',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /uang kompensasi|kompensasi|pasal 15|pasal 16|berakhirnya/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasCompensation = /uang kompensasi|pasal 15|pasal 16/i.test(text);
      const target = matched[0] || findBestTargetClause(doc, /upah|kompensasi|berakhirnya/i, 2);

      if (matched.length > 0 && hasCompensation) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Kewajiban pembayaran Uang Kompensasi PKWT secara proporsional sesuai Pasal 15 & 16 PP No. 35 Tahun 2021 telah dicantumkan.',
          recommendationSummary: 'Klausul Uang Kompensasi PKWT telah patuh.',
          recommendedAyat:
            'Pada saat berakhirnya jangka waktu PKWT ini, Pengusaha wajib membayarkan Uang Kompensasi kepada Pekerja yang dihitung secara proporsional sesuai Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021.',
        };
      }
      return {
        status: 'missing',
        score: 30,
        matchedClauses: [],
        targetClause: target,
        findingSummary:
          'Draf PKWT belum mencantumkan hak Uang Kompensasi saat berakhirnya kontrak sesuai Pasal 15–16 PP No. 35 Tahun 2021.',
        recommendationSummary: 'Sisipkan ayat Uang Kompensasi PKWT sesuai PP No. 35 Tahun 2021.',
        recommendedAyat:
          'Pada saat berakhirnya jangka waktu PKWT ini, Pengusaha wajib membayarkan Uang Kompensasi kepada Pekerja yang dihitung secara proporsional sesuai Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021.',
      };
    },
  },
  {
    regId: 'uu-bpjs-24-2011',
    shortLabel: 'UU No. 24 Tahun 2011 (BPJS & THR)',
    fullTitle:
      'UU No. 24 Tahun 2011 tentang BPJS & Permenaker No. 6 Tahun 2016 tentang Tunjangan Hari Raya (THR) Keagamaan',
    category: 'Jaminan Sosial & Upah',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /bpjs|jaminan sosial|thr|tunjangan|upah|gaji|24\s*tahun\s*2011/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const target = matched[0] || findBestTargetClause(doc, /upah|remunerasi|tunjangan/i, 1);

      if (matched.length > 0 && /bpjs/i.test(text)) {
        return {
          status: 'compliant',
          score: 94,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Kepesertaan BPJS Kesehatan, BPJS Ketenagakerjaan (UU No. 24/2011), dan hak THR telah diatur.',
          recommendationSummary: 'Hak jaminan sosial pekerja telah sesuai ketentuan.',
          recommendedAyat:
            'Pekerja diikutsertakan dalam program BPJS Kesehatan dan BPJS Ketenagakerjaan sesuai Undang-Undang Nomor 24 Tahun 2011 serta berhak atas Tunjangan Hari Raya (THR) Keagamaan sesuai Permenaker Nomor 6 Tahun 2016.',
        };
      }
      return {
        status: 'partial',
        score: 62,
        matchedClauses: matched,
        targetClause: target,
        findingSummary: 'Rincian kepesertaan BPJS Kesehatan & Ketenagakerjaan (UU No. 24/2011) belum eksplisit.',
        recommendationSummary: 'Tambahkan ayat kepesertaan BPJS & THR pada pasal remunerasi.',
        recommendedAyat:
          'Pekerja diikutsertakan dalam program BPJS Kesehatan dan BPJS Ketenagakerjaan sesuai Undang-Undang Nomor 24 Tahun 2011 serta berhak atas Tunjangan Hari Raya (THR) Keagamaan sesuai Permenaker Nomor 6 Tahun 2016.',
      };
    },
  },
  {
    regId: 'uu-pphi-2-2004',
    shortLabel: 'UU No. 2 Tahun 2004 (Penyelesaian PHI)',
    fullTitle:
      'Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial (Bipartit, Mediasi Disnaker & PHI)',
    category: 'Hubungan Industrial',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /bipartit|hubungan industrial|phi|disnaker|2\s*tahun\s*2004|perselisihan/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const target =
        matched[0] ||
        findBestTargetClause(doc, /sengketa|perselisihan|penutup/i, doc.clauses.length - 1);

      if (matched.length > 0 && /2\s*tahun\s*2004|hubungan industrial|bipartit/i.test(text)) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Tahapan perundingan bipartit dan penyelesaian melalui Pengadilan Hubungan Industrial (UU No. 2/2004) telah tercantum.',
          recommendationSummary: 'Mekanisme penyelesaian perselisihan kerja telah sesuai UU PPHI.',
          recommendedAyat:
            'Segala perselisihan hubungan industrial wajib diselesaikan terlebih dahulu melalui perundingan bipartit secara musyawarah, dan apabila tidak tercapai kesepakatan diselesaikan sesuai mekanisme Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial.',
        };
      }
      return {
        status: 'partial',
        score: 60,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Klausul perselisihan belum merujuk spesifik pada tahapan Bipartit & UU No. 2 Tahun 2004 (UU PPHI).',
        recommendationSummary: 'Sesuaikan forum sengketa kerja ke mekanisme UU No. 2 Tahun 2004 (PPHI).',
        recommendedAyat:
          'Segala perselisihan hubungan industrial wajib diselesaikan terlebih dahulu melalui perundingan bipartit secara musyawarah, dan apabila tidak tercapai kesepakatan diselesaikan sesuai mekanisme Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial.',
      };
    },
  },
];

/**
 * 3. PROPERTY LEASE REGULATIONS (Pasal 1548–1600 KUHPerdata & PP No. 34/2017)
 */
const PROPERTY_LEASE_REGULATIONS: CoreRegulationDefinition[] = [
  {
    regId: 'kuhper-1548-1560',
    shortLabel: 'Pasal 1548–1560 KUHPerdata (Sewa Menyewa)',
    fullTitle:
      'Pasal 1548, Pasal 1550, & Pasal 1560 KUHPerdata (Penyerahan Objek Sewa, Jaminan Kenikmatan Tenteram & Kewajiban Pemeliharaan)',
    category: 'Hukum Sewa Properti',
    detector: (doc, _text) => {
      const matched = doc.clauses.filter((c) =>
        /1548|1550|1560|sewa|objek sewa|pemeliharaan|penyewa/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const target = matched[0] || findBestTargetClause(doc, /sewa|objek|pemeliharaan/i, 0);

      if (matched.length > 0) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Kewajiban penyerahan objek sewa dan pemeliharaan sesuai Pasal 1548–1560 KUHPerdata telah diatur.',
          recommendationSummary: 'Ketentuan pokok sewa menyewa properti telah patuh.',
          recommendedAyat:
            'Pihak Yang Menyewakan menjamin kenikmatan tenteram atas Objek Sewa sesuai Pasal 1550 KUHPerdata, dan Pihak Penyewa wajib memelihara Objek Sewa dengan baik serta dilarang mengalihkan sewa (sub-lease) tanpa izin tertulis sesuai Pasal 1559 dan Pasal 1560 KUHPerdata.',
        };
      }
      return {
        status: 'partial',
        score: 62,
        matchedClauses: [],
        targetClause: target,
        findingSummary: 'Rujukan Pasal 1548–1560 KUHPerdata tentang kewajiban sewa belum lengkap.',
        recommendationSummary: 'Lengkapi dengan ketentuan Pasal 1550 & 1560 KUHPerdata.',
        recommendedAyat:
          'Pihak Yang Menyewakan menjamin kenikmatan tenteram atas Objek Sewa sesuai Pasal 1550 KUHPerdata, dan Pihak Penyewa wajib memelihara Objek Sewa dengan baik serta dilarang mengalihkan sewa (sub-lease) tanpa izin tertulis sesuai Pasal 1559 dan Pasal 1560 KUHPerdata.',
      };
    },
  },
  {
    regId: 'kuhper-1576-lease',
    shortLabel: 'Pasal 1576 KUHPerdata (Perlindungan Masa Sewa)',
    fullTitle:
      'Pasal 1576 KUHPerdata (Asas Jual Beli Tidak Memutuskan Sewa-Menyewa Sebelum Masa Sewa Berakhir)',
    category: 'Proteksi Kelangsungan Sewa',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /1576|jual beli tidak memutuskan|peralihan kepemilikan/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const target = matched[0] || findBestTargetClause(doc, /masa sewa|jangka waktu|jaminan/i, 1);

      if (matched.length > 0 && /1576/i.test(text)) {
        return {
          status: 'compliant',
          score: 96,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Perlindungan Pasal 1576 KUHPerdata (jual beli tidak memutuskan sewa) telah tercantum tegas.',
          recommendationSummary: 'Kepastian masa sewa penyewa telah terlindungi penuh.',
          recommendedAyat:
            'Sesuai ketentuan Pasal 1576 Kitab Undang-Undang Hukum Perdata, penjualan atau peralihan hak milik atas Objek Sewa kepada pihak ketiga tidak memutuskan Perjanjian Sewa Menyewa ini hingga berakhirnya Masa Sewa.',
        };
      }
      return {
        status: 'partial',
        score: 64,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Belum dicantumkan penegasan Pasal 1576 KUHPerdata bahwa penjualan gedung/properti tidak menghentikan masa sewa berjalan.',
        recommendationSummary: 'Sisipkan perlindungan Pasal 1576 KUHPerdata pada pasal masa sewa.',
        recommendedAyat:
          'Sesuai ketentuan Pasal 1576 Kitab Undang-Undang Hukum Perdata, penjualan atau peralihan hak milik atas Objek Sewa kepada pihak ketiga tidak memutuskan Perjanjian Sewa Menyewa ini hingga berakhirnya Masa Sewa.',
      };
    },
  },
  {
    regId: 'pp-34-2017-pajak-sewa',
    shortLabel: 'PP No. 34 Tahun 2017 (PPh Final Sewa 10%)',
    fullTitle:
      'Peraturan Pemerintah Nomor 34 Tahun 2017 tentang PPh Final Pasal 4 Ayat (2) atas Penghasilan Sewa Tanah dan/atau Bangunan (10%)',
    category: 'Pajak Properti',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /34\s*tahun\s*2017|pph|pasal 4 ayat|pajak|harga sewa|pembayaran/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const target = matched[0] || findBestTargetClause(doc, /harga|pembayaran|biaya/i, 1);

      if (matched.length > 0 && /34\s*tahun\s*2017|pasal 4 ayat/i.test(text)) {
        return {
          status: 'compliant',
          score: 94,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Pengaturan PPh Final Pasal 4 ayat (2) sebesar 10% sesuai PP No. 34 Tahun 2017 telah diatur.',
          recommendationSummary: 'Kewajiban perpajakan sewa properti telah jelas.',
          recommendedAyat:
            'Pembayaran Harga Sewa dikenakan Pajak Penghasilan bersifat final (PPh Pasal 4 ayat (2)) sebesar 10% (sepuluh persen) sesuai Peraturan Pemerintah Nomor 34 Tahun 2017.',
        };
      }
      return {
        status: 'partial',
        score: 60,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Kewajiban pemotongan/penyetoran PPh Final Pasal 4 ayat (2) (10% sesuai PP No. 34/2017) belum disebutkan secara spesifik.',
        recommendationSummary: 'Tambahkan ketentuan PPh Final Pasal 4 ayat (2) PP No. 34 Tahun 2017.',
        recommendedAyat:
          'Pembayaran Harga Sewa dikenakan Pajak Penghasilan bersifat final (PPh Pasal 4 ayat (2)) sebesar 10% (sepuluh persen) sesuai Peraturan Pemerintah Nomor 34 Tahun 2017.',
      };
    },
  },
];

/**
 * 4. GENERAL COMMERCIAL / B2B / SERVICE / IT REGULATIONS
 * Strictly business & civil obligations law — zero family/marriage law contamination.
 */
const GENERAL_COMMERCIAL_REGULATIONS: CoreRegulationDefinition[] = [
  {
    regId: 'kuhper-1320-1338',
    shortLabel: 'Pasal 1320 & 1338 KUHPerdata',
    fullTitle:
      'Pasal 1320 & Pasal 1338 KUHPerdata (Syarat Sahnya Perjanjian, Asas Kebebasan Berkontrak & Pelaksanaan dengan Itikad Baik)',
    category: 'Hukum Perikatan',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /1320|1338|itikad baik|ruang lingkup|objek|hak dan kewajiban|kesepakatan/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasExplicitCitation = /1320|1338/.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(doc, /ruang lingkup|objek|pokok|ketentuan/i, 0);

      if (hasExplicitCitation && matched.length > 0) {
        return {
          status: 'compliant',
          score: 96,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Klausul pokok perikatan, kecakapan bertindak, dan pelaksanaan dengan itikad baik sesuai Pasal 1320 & Pasal 1338 KUHPerdata telah tercantum tegas.',
          recommendationSummary:
            'Pertahankan rujukan eksplisit Pasal 1320 & Pasal 1338 KUHPerdata pada pasal pokok.',
          recommendedAyat:
            'Pelaksanaan seluruh hak dan kewajiban dalam Pasal ini tunduk pada syarat sahnya perjanjian dan wajib dilaksanakan dengan itikad baik sesuai ketentuan Pasal 1320 dan Pasal 1338 Kitab Undang-Undang Hukum Perdata.',
        };
      }
      return {
        status: 'partial',
        score: 68,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Substansi kesepakatan sudah ada, namun rujukan eksplisit Pasal 1320 & Pasal 1338 KUHPerdata perlu dipertegas.',
        recommendationSummary:
          'Tambahkan penegasan asas Pacta Sunt Servanda dan itikad baik (Pasal 1320 & 1338 KUHPerdata).',
        recommendedAyat:
          'Pelaksanaan seluruh hak dan kewajiban dalam Pasal ini tunduk pada syarat sahnya perjanjian dan wajib dilaksanakan dengan itikad baik sesuai ketentuan Pasal 1320 dan Pasal 1338 Kitab Undang-Undang Hukum Perdata.',
      };
    },
  },
  {
    regId: 'kuhper-1243-1248',
    shortLabel: 'Pasal 1243–1248 KUHPerdata (Wanprestasi & Cap)',
    fullTitle:
      'Pasal 1243 s.d. Pasal 1248 KUHPerdata (Wanprestasi, Denda Keterlambatan SLA, & Pembatasan Ganti Rugi / Liability Cap)',
    category: 'Tanggung Jawab & Risiko',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /1243|1244|1245|1248|wanprestasi|denda|ganti rugi|tanggung jawab|keterlambatan|sanksi/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasCap =
        /maksimal|setinggi-tingginya|tidak melebihi|batas tanggung jawab|1243|1248/i.test(
          text
        );
      const target =
        matched[0] ||
        findBestTargetClause(doc, /denda|wanprestasi|tanggung jawab|pembayaran/i, 1);

      if (matched.length > 0 && hasCap) {
        return {
          status: 'compliant',
          score: 94,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Tolok ukur wanprestasi, denda keterlambatan, dan batas maksimum tanggung jawab ganti rugi (liability cap) sesuai Pasal 1243–1248 KUHPerdata telah diatur secara proporsional.',
          recommendationSummary:
            'Klausul pembatasan tanggung jawab telah melindungi para pihak dari eksposur tak terbatas.',
          recommendedAyat:
            'Total akumulasi denda keterlambatan dan/atau tuntutan ganti rugi akibat wanprestasi berdasarkan Pasal ini dibatasi setinggi-tingginya 5% (lima persen) dari total Nilai Perjanjian sesuai koridor Pasal 1243 s.d. Pasal 1248 Kitab Undang-Undang Hukum Perdata.',
        };
      }
      return {
        status: matched.length > 0 ? 'partial' : 'missing',
        score: matched.length > 0 ? 62 : 25,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Batas maksimum tuntutan ganti rugi (liability cap) sesuai Pasal 1243–1248 KUHPerdata belum ditetapkan secara terukur.',
        recommendationSummary:
          'Tetapkan plafon maksimum denda/ganti rugi (liability cap) dan masa perbaikan (cure period).',
        recommendedAyat:
          'Total akumulasi denda keterlambatan dan/atau tuntutan ganti rugi akibat wanprestasi berdasarkan Pasal ini dibatasi setinggi-tingginya 5% (lima persen) dari total Nilai Perjanjian sesuai koridor Pasal 1243 s.d. Pasal 1248 Kitab Undang-Undang Hukum Perdata.',
      };
    },
  },
  {
    regId: 'kuhper-1266-1267',
    shortLabel: 'Pasal 1266 & 1267 KUHPerdata (Pengakhiran)',
    fullTitle:
      'Pasal 1266 & Pasal 1267 KUHPerdata (Pengesampingan Putusan Pengadilan Negeri untuk Pengakhiran Kontrak Lebih Awal)',
    category: 'Pengakhiran Kontrak',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /1266|1267|pengakhiran|pemutusan|berakhirnya|jangka waktu/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasWaiver = /1266/.test(text) && /mengesampingkan|dikesampingkan/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(
          doc,
          /pengakhiran|jangka waktu|pemutusan|penutup/i,
          Math.max(0, doc.clauses.length - 2)
        );

      if (hasWaiver) {
        return {
          status: 'compliant',
          score: 98,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Pengesampingan Pasal 1266 & Pasal 1267 KUHPerdata telah tercantum secara tegas sehingga pengakhiran kontrak efektif melalui pemberitahuan tertulis.',
          recommendationSummary:
            'Klausul pengakhiran kontrak telah memenuhi standar kepastian hukum komersial Indonesia.',
          recommendedAyat:
            'Untuk keperluan pengakhiran Perjanjian ini, Para Pihak sepakat mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 Kitab Undang-Undang Hukum Perdata sepanjang mengenai diperlukannya putusan pengadilan untuk mengakhiri suatu perjanjian.',
        };
      }
      return {
        status: matched.length > 0 ? 'partial' : 'missing',
        score: matched.length > 0 ? 55 : 20,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Belum memuat pengesampingan tegas atas Pasal 1266 dan Pasal 1267 KUHPerdata untuk pengakhiran kontrak tanpa putusan pengadilan.',
        recommendationSummary:
          'Sisipkan ayat pengesampingan Pasal 1266 & 1267 KUHPerdata pada pasal pengakhiran.',
        recommendedAyat:
          'Untuk keperluan pengakhiran Perjanjian ini, Para Pihak sepakat mengesampingkan ketentuan Pasal 1266 dan Pasal 1267 Kitab Undang-Undang Hukum Perdata sepanjang mengenai diperlukannya putusan pengadilan untuk mengakhiri suatu perjanjian.',
      };
    },
  },
  {
    regId: 'uu-pdp-27-2022',
    shortLabel: 'UU No. 27 Tahun 2022 (UU PDP)',
    fullTitle:
      'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi & Kerahasiaan Informasi (Notifikasi Insiden 3x24 Jam)',
    category: 'Privasi & Data Pribadi',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /27\s*tahun\s*2022|pdp|data pribadi|rahasia|kerahasiaan|nda|3\s*x\s*24/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasExplicitPdp =
        /27\s*tahun\s*2022|pelindungan data pribadi|uu\s*pdp|3\s*x\s*24/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(doc, /rahasia|data|informasi|kewajiban/i, 2);

      if (hasExplicitPdp && matched.length > 0) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Kepatuhan terhadap UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (termasuk kewajiban pengamanan data & notifikasi insiden 3x24 jam) telah tercantum.',
          recommendationSummary:
            'Standar pelindungan data pribadi & kerahasiaan telah patuh terhadap UU PDP.',
          recommendedAyat:
            'Masing-masing Pihak wajib mematuhi ketentuan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) atas setiap pemrosesan data serta wajib menyampaikan pemberitahuan tertulis paling lambat 3 x 24 (tiga kali dua puluh empat) jam apabila terjadi insiden kegagalan pelindungan data.',
        };
      }
      return {
        status: matched.length > 0 ? 'partial' : 'missing',
        score: matched.length > 0 ? 65 : 18,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Klausul kerahasiaan belum merujuk spesifik pada kewajiban Pengendali/Prosesor Data & notifikasi kebocoran 3x24 jam sesuai Pasal 46 UU No. 27 Tahun 2022 (UU PDP).',
        recommendationSummary:
          'Perkuat pasal kerahasiaan dengan rujukan eksplisit UU No. 27 Tahun 2022 (UU PDP) dan batas notifikasi 3x24 jam.',
        recommendedAyat:
          'Masing-masing Pihak wajib mematuhi ketentuan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) atas setiap pemrosesan data serta wajib menyampaikan pemberitahuan tertulis paling lambat 3 x 24 (tiga kali dua puluh empat) jam apabila terjadi insiden kegagalan pelindungan data.',
      };
    },
  },
  {
    regId: 'uu-hpp-pajak-7-2021',
    shortLabel: 'UU No. 7 Tahun 2021 (UU HPP Pajak)',
    fullTitle:
      'Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan (PPN, Pemotongan PPh 23 & Faktur Pajak)',
    category: 'Fiskal & Pembayaran',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /pembayaran|harga|nilai|biaya|pajak|ppn|pph|faktur/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasTaxDetail = /ppn|pph|faktur pajak|pajak penghasilan|7\s*tahun\s*2021/i.test(
        text
      );
      const target =
        matched[0] ||
        findBestTargetClause(doc, /pembayaran|harga|nilai|biaya/i, 1);

      if (hasTaxDetail && matched.length > 0) {
        return {
          status: 'compliant',
          score: 91,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Ketentuan beban pajak (PPN, pemotongan PPh, dan syarat Faktur Pajak) telah dicantumkan dalam klausul nilai & pembayaran sesuai UU No. 7 Tahun 2021.',
          recommendationSummary:
            'Pengaturan perpajakan transaksi telah jelas bagi kedua pihak.',
          recommendedAyat:
            'Seluruh kewajiban perpajakan yang timbul dari transaksi dalam Perjanjian ini, termasuk Pajak Pertambahan Nilai (PPN) dan pemotongan Pajak Penghasilan (PPh) beserta penerbitan Faktur Pajak dan Bukti Potong resmi, wajib dipenuhi sesuai Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan.',
        };
      }
      return {
        status: matched.length > 0 ? 'partial' : 'missing',
        score: matched.length > 0 ? 64 : 30,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Klausul pembayaran belum menegaskan mekanisme PPN, pemotongan PPh, dan Faktur Pajak sesuai UU No. 7 Tahun 2021.',
        recommendationSummary:
          'Lengkapi pasal pembayaran dengan rincian tanggung jawab PPN, PPh, dan Faktur Pajak.',
        recommendedAyat:
          'Seluruh kewajiban perpajakan yang timbul dari transaksi dalam Perjanjian ini, termasuk Pajak Pertambahan Nilai (PPN) dan pemotongan Pajak Penghasilan (PPh) beserta penerbitan Faktur Pajak dan Bukti Potong resmi, wajib dipenuhi sesuai Undang-Undang Nomor 7 Tahun 2021 tentang Harmonisasi Peraturan Perpajakan.',
      };
    },
  },
  {
    regId: 'uu-arbitrase-30-1999',
    shortLabel: 'UU No. 30 Tahun 1999 (Sengketa)',
    fullTitle:
      'UU No. 30 Tahun 1999 tentang Arbitrase & Alternatif Penyelesaian Sengketa / Pilihan Domisili Hukum Pengadilan Negeri',
    category: 'Yurisdiksi & Sengketa',
    detector: (doc, text) => {
      const matched = doc.clauses.filter((c) =>
        /sengketa|perselisihan|arbitrase|bani|pengadilan negeri|musyawarah|domisili hukum|30\s*tahun\s*1999/i.test(
          `${c.title} ${c.legalBasis} ${c.content.join(' ')}`
        )
      );
      const hasForum = /pengadilan negeri|bani|arbitrase|kepaniteraan/i.test(text);
      const target =
        matched[0] ||
        findBestTargetClause(
          doc,
          /sengketa|perselisihan|hukum|penutup/i,
          Math.max(0, doc.clauses.length - 1)
        );

      if (hasForum && matched.length > 0) {
        return {
          status: 'compliant',
          score: 95,
          matchedClauses: matched,
          targetClause: target,
          findingSummary:
            'Tahapan musyawarah mufakat dan forum penyelesaian sengketa (Pengadilan Negeri / Arbitrase BANI sesuai UU No. 30 Tahun 1999) telah ditetapkan secara spesifik.',
          recommendationSummary:
            'Pilihan hukum dan domisili penyelesaian sengketa telah jelas.',
          recommendedAyat:
            'Apabila perselisihan tidak dapat diselesaikan secara musyawarah dalam waktu 30 (tiga puluh) Hari Kalender, Para Pihak sepakat menyelesaikan sengketa melalui forum hukum yang disepakati sesuai ketentuan hukum acara perdata Republik Indonesia dan/atau Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa.',
        };
      }
      return {
        status: matched.length > 0 ? 'partial' : 'missing',
        score: matched.length > 0 ? 60 : 25,
        matchedClauses: matched,
        targetClause: target,
        findingSummary:
          'Forum yurisdiksi penyelesaian sengketa dan tenggat waktu musyawarah belum ditetapkan secara tegas.',
        recommendationSummary:
          'Tetapkan batas waktu musyawarah (30 hari) dan pilihan forum Pengadilan Negeri atau Arbitrase BANI (UU No. 30 Tahun 1999).',
        recommendedAyat:
          'Apabila perselisihan tidak dapat diselesaikan secara musyawarah dalam waktu 30 (tiga puluh) Hari Kalender, Para Pihak sepakat menyelesaikan sengketa melalui forum hukum yang disepakati sesuai ketentuan hukum acara perdata Republik Indonesia dan/atau Undang-Undang Nomor 30 Tahun 1999 tentang Arbitrase dan Alternatif Penyelesaian Sengketa.',
      };
    },
  },
];

export function buildComplianceMatrix(
  doc: LegalDocument,
  searchHistory: RegulationSearchHistoryItem[] = []
): RegulatoryComplianceCell[] {
  const domainProfile = detectContractDomainProfile(doc);

  const docTextLower = [
    doc.title || '',
    doc.subtitle || '',
    doc.openingText || '',
    ...(doc.recitals || []),
    ...(doc.clauses || []).flatMap((c) => [
      c.number,
      c.title,
      c.legalBasis,
      ...(c.appliedRegulations || []),
      ...(c.content || []),
    ]),
    doc.closingText || '',
  ]
    .join(' ')
    .toLowerCase();

  let activeCatalog: CoreRegulationDefinition[] = GENERAL_COMMERCIAL_REGULATIONS;
  if (domainProfile.domainId === 'mna_corporate') {
    activeCatalog = ACQUISITION_CORPORATE_REGULATIONS;
  } else if (domainProfile.domainId === 'employment_hr') {
    activeCatalog = EMPLOYMENT_HR_REGULATIONS;
  } else if (domainProfile.domainId === 'property_lease') {
    activeCatalog = PROPERTY_LEASE_REGULATIONS;
  }

  const baseCells: RegulatoryComplianceCell[] = activeCatalog.map((reg) => {
    const res = reg.detector(doc, docTextLower);

    const explicitlyAppliedClauses = (doc.clauses || []).filter((cl) =>
      (cl.appliedRegulations || []).some(
        (ar) =>
          ar.toLowerCase().includes(reg.regId.toLowerCase()) ||
          ar.toLowerCase().includes(reg.shortLabel.toLowerCase())
      )
    );

    const isExplicitlyApplied = explicitlyAppliedClauses.length > 0;
    const effectiveMatched = isExplicitlyApplied
      ? Array.from(new Set([...res.matchedClauses, ...explicitlyAppliedClauses]))
      : res.matchedClauses;

    const effectiveStatus: ComplianceStatusLevel = isExplicitlyApplied
      ? 'compliant'
      : res.status;
    const effectiveScore = isExplicitlyApplied ? Math.max(95, res.score) : res.score;
    const effectiveTarget =
      explicitlyAppliedClauses[0] || res.targetClause || doc.clauses[0];

    const reqCheck = validateRegulatorySuggestionAgainstDomain(doc, {
      regShortLabel: reg.shortLabel,
      regFullTitle: reg.fullTitle,
      legalBasis: reg.shortLabel,
      recommendedAyat: res.recommendedAyat,
      title: effectiveTarget?.title,
    });

    return {
      regId: reg.regId,
      regShortLabel: reg.shortLabel,
      regFullTitle: reg.fullTitle,
      category: reg.category,
      status: effectiveStatus,
      score: effectiveScore,
      matchedClauseNumbers: effectiveMatched.map((c) => c.number),
      targetClauseId: effectiveTarget?.id || 'cl-1',
      targetClauseNumber: effectiveTarget?.number || 'Pasal 1',
      targetClauseTitle: effectiveTarget?.title || 'Ketentuan Kontrak',
      findingSummary: isExplicitlyApplied
        ? `Kepatuhan ${reg.shortLabel} telah diterapkan langsung pada ${effectiveMatched
            .map((c) => c.number)
            .join(', ')} dan terverifikasi oleh Domain Validator.`
        : res.findingSummary,
      recommendationSummary: res.recommendationSummary,
      recommendedAyat: res.recommendedAyat,
      requirementCheck: reqCheck,
    };
  });

  // Strict Domain-Context Validation for Search History items:
  // Rejects any search history item that fails validateRegulatorySuggestionAgainstDomain (e.g., family/marriage law on acquisition/business contracts)
  const existingShortLabels = new Set(
    baseCells.map((c) => c.regShortLabel.toLowerCase())
  );
  const historyCells: RegulatoryComplianceCell[] = [];

  for (const hist of searchHistory || []) {
    if (historyCells.length >= 2) break;

    const validation = validateRegulatorySuggestionAgainstDomain(doc, {
      regShortLabel: hist.shortLabel,
      regFullTitle: hist.query,
      legalBasis: hist.shortLabel,
      userInstruction: hist.query,
    });

    // Strictly block non-relevant legal domains from entering the Compliance Heatmap!
    if (!validation.passed) {
      continue;
    }

    // Also block cross-domain noise (e.g. PKWT PP 35/2021 on M&A/Lease unless relevant)
    const qLower = `${hist.query} ${hist.shortLabel}`.toLowerCase();
    if (
      domainProfile.domainId === 'mna_corporate' &&
      /pp\s*35|pkwt|sewa\s*menyewa\s*kos|1548/i.test(qLower)
    ) {
      continue;
    }

    const normLabel = hist.shortLabel.toLowerCase();
    const alreadyInCore = Array.from(existingShortLabels).some(
      (lbl) =>
        lbl.includes(normLabel.slice(0, 12)) ||
        normLabel.includes(lbl.slice(0, 12))
    );
    if (alreadyInCore) continue;

    const keywords = hist.query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(
        (w) =>
          w.length >= 4 &&
          !['pasal', 'tahun', 'tentang', 'undang', 'hukum', 'dalam'].includes(w)
      );

    const matchedClauses = (doc.clauses || []).filter((cl) => {
      const clPool = `${cl.title} ${cl.legalBasis} ${(
        cl.appliedRegulations || []
      ).join(' ')} ${(cl.content || []).join(' ')}`.toLowerCase();
      if (clPool.includes(hist.shortLabel.toLowerCase())) return true;
      const hitCount = keywords.filter((kw) => clPool.includes(kw)).length;
      return hitCount >= Math.min(2, Math.max(1, keywords.length));
    });

    const isPresent = matchedClauses.length > 0;
    const fallbackClause = findBestTargetClause(
      doc,
      new RegExp(keywords.slice(0, 3).join('|') || 'ketentuan', 'i'),
      Math.max(0, (doc.clauses || []).length - 1)
    );
    const targetClause = matchedClauses[0] || fallbackClause;

    historyCells.push({
      regId: `hist-${hist.id}`,
      regShortLabel: hist.shortLabel,
      regFullTitle: `${hist.query} (Terverifikasi Sesuai Domain ${domainProfile.shortBadge})`,
      category: 'Hasil Cari Pasal & UU',
      status: isPresent ? 'compliant' : 'partial',
      score: isPresent ? 92 : 68,
      matchedClauseNumbers: matchedClauses.map((c) => c.number),
      targetClauseId: targetClause.id,
      targetClauseNumber: targetClause.number,
      targetClauseTitle: targetClause.title,
      findingSummary: isPresent
        ? `Regulasi "${hist.shortLabel}" telah tercantum di dalam ${matchedClauses
            .map((c) => c.number)
            .join(', ')}.`
        : `Regulasi "${hist.query}" lolos uji kesesuaian domain (${domainProfile.shortBadge}) dan dapat diintegrasikan ke ${targetClause.number}.`,
      recommendationSummary: isPresent
        ? 'Kepatuhan atas regulasi hasil pencarian telah terpenuhi.'
        : `Terapkan rujukan ${hist.shortLabel} ke dalam ${targetClause.number}.`,
      recommendedAyat: `Pelaksanaan ketentuan dalam Pasal ini wajib mematuhi ketentuan ${hist.query} (${validation.verifiedLegalBasis}) yang berlaku di Republik Indonesia.`,
      isFromSearchHistory: true,
      searchedAt: hist.searchedAt,
      requirementCheck: validation,
    });
    existingShortLabels.add(normLabel);
  }

  return [...baseCells, ...historyCells];
}

export const RegulatoryComplianceHeatmap: React.FC<
  RegulatoryComplianceHeatmapProps
> = ({
  document: propDocument,
  clauses: propClauses,
  documentTitle,
  documentSubtitle,
  documentDescription,
  documentCategory,
  searchHistory = [],
  onApplyComplianceToClause,
  onApplyRegulatoryUpdateToClause,
  onBulkApplyComplianceToClauses,
  onApplyAllRegulatoryUpdates,
  onRevertClauseBeforeAiChange,
  onInsertNewComplianceClause,
  onAddSearchHistoryQuery,
  onSearchRegulationInTab,
  onOpenRegulationSearchTab,
  onJumpToClause,
  externalScanTrigger = 0,
  onNotify,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [customRegQuery, setCustomRegQuery] = useState<string>('');
  const [domainValidationAlert, setDomainValidationAlert] = useState<{
    type: 'rejected' | 'verified';
    message: string;
    detail: string;
  } | null>(null);
  const [showCuratedBasesList, setShowCuratedBasesList] = useState<boolean>(false);

  // Re-scan & entrance animation state for responsive risk status transitions
  const [rescanCount, setRescanCount] = useState<number>(1);
  const [isRescanning, setIsRescanning] = useState<boolean>(false);
  const [lastRescannedAt, setLastRescannedAt] = useState<string>('Siap Audit');
  const prevScoreRef = useRef<number | null>(null);
  const [lastScoreTransition, setLastScoreTransition] = useState<{
    fromScore: number;
    toScore: number;
  } | null>(null);

  // Construct a reliable LegalDocument object whether passed `document` or `clauses`
  const effectiveDoc = useMemo<LegalDocument>(() => {
    if (propDocument && Array.isArray(propDocument.clauses)) {
      return propDocument;
    }
    const safeClauses = propClauses || [];
    const inferredTitle =
      documentTitle ||
      (safeClauses.some((c) =>
        /akuisisi|pengambilalihan|saham|rups|40\s*tahun\s*2007/i.test(
          `${c.title} ${c.legalBasis} ${(c.content || []).join(' ')}`
        )
      )
        ? 'PERJANJIAN AKUISISI & PENGAMBILALIHAN SAHAM'
        : 'PERJANJIAN KERJASAMA KOMERSIAL');

    return {
      id: 'doc-heatmap-ctx',
      promptUsed: '',
      title: inferredTitle,
      subtitle: documentSubtitle || documentDescription || '',
      documentNumber: '',
      category: documentCategory || '',
      jurisdiction: 'Hukum Republik Indonesia',
      effectiveDate: '',
      updatedAt: '',
      openingText: '',
      partyOne: {
        name: 'Pihak Pertama',
        role: 'PIHAK PERTAMA',
        representative: '',
        address: '',
        description: '',
      },
      partyTwo: {
        name: 'Pihak Kedua',
        role: 'PIHAK KEDUA',
        representative: '',
        address: '',
        description: '',
      },
      recitals: [],
      clauses: safeClauses,
      closingText: '',
      signingLocation: 'Jakarta',
      variables: [],
      auditNotes: [],
    };
  }, [propDocument, propClauses, documentTitle, documentSubtitle, documentCategory]);

  const domainProfile = useMemo(
    () => detectContractDomainProfile(effectiveDoc),
    [effectiveDoc]
  );

  const cells = useMemo(
    () => buildComplianceMatrix(effectiveDoc, searchHistory),
    [effectiveDoc, searchHistory]
  );

  const [selectedRegId, setSelectedRegId] = useState<string>(
    () => cells[0]?.regId || 'kuhper-1320-1338'
  );

  useEffect(() => {
    if (!cells.some((c) => c.regId === selectedRegId) && cells[0]) {
      setSelectedRegId(cells[0].regId);
    }
  }, [cells, selectedRegId]);

  const selectedCell = useMemo(
    () => cells.find((c) => c.regId === selectedRegId) || cells[0],
    [cells, selectedRegId]
  );

  const overallComplianceScore = useMemo(() => {
    if (cells.length === 0) return 100;
    const sum = cells.reduce((acc, c) => acc + c.score, 0);
    return Math.round(sum / cells.length);
  }, [cells]);

  const compliantCount = cells.filter((c) => c.status === 'compliant').length;
  const partialCount = cells.filter((c) => c.status === 'partial').length;
  const missingCount = cells.filter((c) => c.status === 'missing').length;

  const triggerHeatmapRescanAnimation = (customToastMsg?: string) => {
    const prevScore =
      prevScoreRef.current !== null ? prevScoreRef.current : overallComplianceScore;
    setRescanCount((prev) => prev + 1);
    setIsRescanning(true);
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastRescannedAt(`${nowTime} WIB`);
    setLastScoreTransition({
      fromScore: prevScore,
      toScore: overallComplianceScore,
    });
    prevScoreRef.current = overallComplianceScore;

    if (customToastMsg) {
      onNotify?.(customToastMsg);
    }

    window.setTimeout(() => {
      setIsRescanning(false);
    }, 560);
  };

  useEffect(() => {
    if (externalScanTrigger > 0) {
      triggerHeatmapRescanAnimation();
    }
  }, [externalScanTrigger]);

  useEffect(() => {
    if (
      prevScoreRef.current !== null &&
      prevScoreRef.current !== overallComplianceScore
    ) {
      setLastScoreTransition({
        fromScore: prevScoreRef.current,
        toScore: overallComplianceScore,
      });
      setRescanCount((prev) => prev + 1);
      setIsRescanning(true);
      const t = window.setTimeout(() => setIsRescanning(false), 520);
      prevScoreRef.current = overallComplianceScore;
      return () => window.clearTimeout(t);
    }
    prevScoreRef.current = overallComplianceScore;
  }, [overallComplianceScore]);

  const handleApplySingleClauseUpdate = (
    cell: RegulatoryComplianceCell,
    mode: RegulatoryClauseApplyMode
  ) => {
    // Run strict Domain-Context Validation Layer before applying any suggestion
    const validation = validateRegulatorySuggestionAgainstDomain(effectiveDoc, {
      regShortLabel: cell.regShortLabel,
      regFullTitle: cell.regFullTitle,
      legalBasis: cell.regShortLabel,
      recommendedAyat: cell.recommendedAyat,
      title: cell.targetClauseTitle,
    });

    if (!validation.passed) {
      setDomainValidationAlert({
        type: 'rejected',
        message: `Ditolak oleh Domain-Context Validator (${domainProfile.shortBadge})`,
        detail: validation.verificationNote,
      });
      return;
    }

    setDomainValidationAlert({
      type: 'verified',
      message: `Requirement Check Lolos · Dasar Hukum Terverifikasi (${validation.verifiedLegalBasis})`,
      detail: `Klausul diterapkan ke ${cell.targetClauseNumber} sesuai domain ${domainProfile.shortBadge}.`,
    });

    const applyFn = onApplyRegulatoryUpdateToClause || onApplyComplianceToClause;
    applyFn?.(
      cell.targetClauseId,
      cell.regShortLabel,
      cell.recommendedAyat,
      mode,
      cell.regId,
      cell.regShortLabel
    );
  };

  const handleApplyBulkUpdates = (mode: RegulatoryClauseApplyMode = 'fill_direct') => {
    const validNonCompliant = cells.filter((c) => {
      if (c.status === 'compliant') return false;
      const v = validateRegulatorySuggestionAgainstDomain(effectiveDoc, {
        regShortLabel: c.regShortLabel,
        regFullTitle: c.regFullTitle,
        legalBasis: c.regShortLabel,
        recommendedAyat: c.recommendedAyat,
      });
      return v.passed;
    });

    if (validNonCompliant.length === 0) return;

    const payload: BulkRegulatoryUpdateItem[] = validNonCompliant.map((cell) => ({
      clauseId: cell.targetClauseId,
      regId: cell.regId,
      regShortLabel: cell.regShortLabel,
      regReference: cell.regShortLabel,
      recommendedAyat: cell.recommendedAyat,
    }));

    const bulkFn = onApplyAllRegulatoryUpdates || onBulkApplyComplianceToClauses;
    bulkFn?.(payload, mode);

    setDomainValidationAlert({
      type: 'verified',
      message: `${payload.length} Regulasi Terkurasi (${domainProfile.shortBadge}) Berhasil Diterapkan`,
      detail: `Seluruh saran telah melewati validasi kesesuaian domain kontrak sebelum disisipkan ke pasal tujuan.`,
    });
  };

  const handleValidateAndAddCustomRegulation = (e: React.FormEvent) => {
    e.preventDefault();
    const q = customRegQuery.trim();
    if (!q) return;

    const check = validateRegulatorySuggestionAgainstDomain(effectiveDoc, {
      regShortLabel: q,
      regFullTitle: q,
      legalBasis: q,
      userInstruction: q,
    });

    if (!check.passed) {
      setDomainValidationAlert({
        type: 'rejected',
        message: `Regulasi "${q}" Ditolak — Tidak Sesuai Domain ${domainProfile.shortBadge}`,
        detail: check.verificationNote,
      });
      return;
    }

    onAddSearchHistoryQuery?.(q);
    setCustomRegQuery('');
    setDomainValidationAlert({
      type: 'verified',
      message: `Regulasi "${q}" Lolos Validasi Domain (${domainProfile.shortBadge})`,
      detail: check.verificationNote,
    });
  };

  // Render interactive D3.js Regulatory Compliance Heatmap Matrix
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || cells.length === 0) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = 340;
    const rowHeight = 30;
    const topMargin = 22;
    const leftLabelWidth = 142;
    const rightScoreWidth = 42;
    const matrixWidth = width - leftLabelWidth - rightScoreWidth - 8;
    const height = topMargin + cells.length * rowHeight + 8;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const pillarHeaders = [
      { key: 'rujukan', label: 'Rujukan UU' },
      { key: 'substansi', label: 'Substansi' },
      { key: 'proteksi', label: 'Eksekusi' },
    ];

    const xScale = d3
      .scaleBand<string>()
      .domain(pillarHeaders.map((p) => p.key))
      .range([leftLabelWidth, leftLabelWidth + matrixWidth])
      .paddingInner(0.14);

    const yScale = d3
      .scaleBand<string>()
      .domain(cells.map((c) => c.regId))
      .range([topMargin, topMargin + cells.length * rowHeight])
      .paddingInner(0.18);

    const colorScale = (pillarScore: number) => {
      if (pillarScore >= 85) return '#15803D'; // Compliant Green
      if (pillarScore >= 55) return '#D97706'; // Partial Amber
      return '#B91C1C'; // Missing Red
    };

    // Column Headers
    svg
      .append('g')
      .selectAll('text')
      .data(pillarHeaders)
      .join('text')
      .attr('x', (d) => (xScale(d.key) || 0) + xScale.bandwidth() / 2)
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('fill', '#57534E')
      .attr('font-size', '8.5px')
      .attr('font-weight', '700')
      .text((d) => d.label);

    svg
      .append('text')
      .attr('x', width - 4)
      .attr('y', 14)
      .attr('text-anchor', 'end')
      .attr('fill', '#57534E')
      .attr('font-size', '8.5px')
      .attr('font-weight', '700')
      .text('Skor');

    // Rows with subtle staggered entrance animation on re-scan
    const rows = svg
      .append('g')
      .selectAll('g.reg-row')
      .data(cells)
      .join('g')
      .attr('class', 'reg-row animate-heatmap-entrance')
      .style('cursor', 'pointer')
      .style('animation-delay', (_d, idx) => `${idx * 42}ms`)
      .on('click', (_event, d) => {
        setSelectedRegId(d.regId);
      });

    // Active row highlight background
    rows
      .append('rect')
      .attr('x', 2)
      .attr('y', (d) => (yScale(d.regId) || 0) - 2)
      .attr('width', width - 4)
      .attr('height', yScale.bandwidth() + 4)
      .attr('rx', 4)
      .attr('fill', (d) => (d.regId === selectedRegId ? '#EFF6FF' : 'transparent'))
      .attr('stroke', (d) => (d.regId === selectedRegId ? '#93C5FD' : 'none'))
      .attr('stroke-width', 1);

    // Left regulation label
    rows
      .append('text')
      .attr('x', 6)
      .attr('y', (d) => (yScale(d.regId) || 0) + yScale.bandwidth() / 2 + 3)
      .attr('fill', (d) => (d.regId === selectedRegId ? '#1E3A8A' : '#18181B'))
      .attr('font-size', '9px')
      .attr('font-weight', (d) => (d.regId === selectedRegId ? '700' : '600'))
      .text((d) =>
        d.regShortLabel.length > 23
          ? `${d.regShortLabel.slice(0, 22)}…`
          : d.regShortLabel
      );

    // 3 Heatmap Pillar Cells per Row with staggered entrance & smooth D3 transition
    rows.each(function (rowData, rowIndex) {
      const rowGroup = d3.select(this);
      const yPos = yScale(rowData.regId) || 0;
      const cellH = yScale.bandwidth();

      const pillarScores = [
        {
          key: 'rujukan',
          val:
            rowData.status === 'compliant'
              ? 95
              : rowData.status === 'partial'
              ? 65
              : 20,
          text:
            rowData.status === 'compliant'
              ? 'ADA'
              : rowData.status === 'partial'
              ? 'UMUM'
              : 'ABSEN',
        },
        {
          key: 'substansi',
          val: rowData.score,
          text:
            rowData.score >= 85
              ? 'LENGKAP'
              : rowData.score >= 55
              ? 'PARSIAL'
              : 'KURANG',
        },
        {
          key: 'proteksi',
          val:
            rowData.status === 'compliant'
              ? 92
              : rowData.status === 'partial'
              ? 60
              : 25,
          text:
            rowData.status === 'compliant'
              ? 'KUAT'
              : rowData.status === 'partial'
              ? 'SEDANG'
              : 'RENTAN',
        },
      ];

      rowGroup
        .selectAll('g.heat-cell')
        .data(pillarScores)
        .join('g')
        .attr('class', 'heat-cell animate-heatmap-cell-stagger')
        .style('animation-delay', (_d, colIndex) => `${rowIndex * 42 + colIndex * 30}ms`)
        .each(function (cellData, colIndex) {
          const gCell = d3.select(this);
          const xPos = xScale(cellData.key) || 0;
          const cellW = xScale.bandwidth();
          const targetOpacity = rowData.regId === selectedRegId ? 0.96 : 0.84;

          const rectEl = gCell
            .append('rect')
            .attr('x', xPos + cellW * 0.08)
            .attr('y', yPos)
            .attr('width', cellW * 0.84)
            .attr('height', cellH)
            .attr('rx', 3)
            .attr('fill', colorScale(cellData.val))
            .attr('opacity', 0.22);

          rectEl
            .transition()
            .duration(360)
            .delay(rowIndex * 36 + colIndex * 26)
            .attr('x', xPos)
            .attr('width', cellW)
            .attr('opacity', targetOpacity);

          const textEl = gCell
            .append('text')
            .attr('x', xPos + cellW / 2)
            .attr('y', yPos + cellH / 2 + 3)
            .attr('text-anchor', 'middle')
            .attr('fill', '#FFFFFF')
            .attr('font-size', '7.5px')
            .attr('font-weight', '700')
            .attr('opacity', 0.25)
            .text(cellData.text);

          textEl
            .transition()
            .duration(360)
            .delay(rowIndex * 36 + colIndex * 26 + 40)
            .attr('opacity', 1);
        });
    });

    // Right score percentage
    rows
      .append('text')
      .attr('x', width - 6)
      .attr('y', (d) => (yScale(d.regId) || 0) + yScale.bandwidth() / 2 + 3)
      .attr('text-anchor', 'end')
      .attr('fill', (d) =>
        d.status === 'compliant'
          ? '#15803D'
          : d.status === 'partial'
          ? '#B45309'
          : '#B91C1C'
      )
      .attr('font-size', '9.5px')
      .attr('font-weight', '700')
      .text((d) => `${d.score}%`);
  }, [cells, selectedRegId, rescanCount]);

  const nonCompliantCells = useMemo(
    () => cells.filter((c) => c.status !== 'compliant'),
    [cells]
  );

  const hasBulkHandler = Boolean(
    onApplyAllRegulatoryUpdates || onBulkApplyComplianceToClauses
  );

  return (
    <div
      data-testid="regulatory-compliance-heatmap"
      data-rescan-count={rescanCount}
      data-rescan-animating={isRescanning ? 'true' : 'false'}
      className={`p-3 bg-[#FAF9F6] border rounded-md space-y-3 transition-all duration-300 ${
        isRescanning
          ? 'border-[#1E3A8A] ring-2 ring-[#93C5FD]/50 shadow-xs'
          : 'border-[#E5E0D8]'
      }`}
    >
      {/* Header, Re-Scan Action Button & Overall Score */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="text-xs font-semibold text-[#18181B] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
              <span>Audit Compliance Heatmap (D3 Regulatory Matrix)</span>
            </h4>
            <span
              data-testid="heatmap-rescan-status-badge"
              className="px-1.5 py-0.5 rounded text-[9.5px] font-code font-semibold bg-white text-[#57534E] border border-[#E5E0D8]"
            >
              Scan #{rescanCount} · {lastRescannedAt}
            </span>
          </div>
          <p className="text-[10.5px] text-[#57534E] mt-0.5 truncate">
            {domainProfile.domainLabel}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="heatmap-rescan-btn"
            onClick={() =>
              triggerHeatmapRescanAnimation(
                `Pindai Ulang (Re-Scan #${rescanCount + 1}) Audit Compliance Heatmap selesai — Indeks kepatuhan ${overallComplianceScore}% (${compliantCount} Patuh, ${partialCount} Parsial, ${missingCount} Belum Diatur).`
              )
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-semibold rounded border transition-all duration-200 cursor-pointer ${
              isRescanning
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-2xs scale-[0.98]'
                : 'bg-white text-[#1E3A8A] hover:bg-[#EFF6FF] border-[#93C5FD]'
            }`}
            title="Pindai ulang (Re-Scan) kepatuhan seluruh pasal terhadap regulasi terkurasi dengan animasi transisi status risiko"
          >
            <RefreshCw
              className={`w-3 h-3 shrink-0 ${isRescanning ? 'animate-spin text-amber-300' : 'text-[#1E3A8A]'}`}
            />
            <span>{isRescanning ? 'Memindai...' : 'Re-Scan Dokumen'}</span>
          </button>

          <div
            key={`heatmap-score-${rescanCount}-${overallComplianceScore}`}
            className="text-right shrink-0 animate-risk-status-transition"
          >
            <div
              data-testid="heatmap-overall-score"
              className={`text-sm font-code font-bold tabular-nums transition-colors duration-300 ${
                overallComplianceScore >= 82
                  ? 'text-emerald-700'
                  : overallComplianceScore >= 60
                  ? 'text-amber-700'
                  : 'text-red-700'
              }`}
            >
              {overallComplianceScore}%
            </div>
            <div className="text-[9.5px] text-[#57534E]">Indeks Kepatuhan</div>
          </div>
        </div>
      </div>

      {/* Responsive Risk Status Transition Indicator Banner when Re-Scan or Clause Compliance Updates */}
      {(isRescanning || lastScoreTransition) && (
        <div
          key={`rescan-transition-banner-${rescanCount}`}
          data-testid="heatmap-rescan-transition-banner"
          className="px-2.5 py-1.5 bg-[#EFF6FF]/90 border border-[#BFDBFE] rounded flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#1E3A8A] animate-heatmap-entrance"
        >
          <div className="flex items-center gap-1.5 font-semibold">
            <ScanLine className={`w-3 h-3 shrink-0 ${isRescanning ? 'animate-pulse text-amber-600' : 'text-[#1E3A8A]'}`} />
            <span>
              {isRescanning
                ? 'Memindai ulang pasal & memperbarui transisi status risiko...'
                : `Transisi Status Risiko Terverifikasi (Scan #${rescanCount})`}
            </span>
          </div>
          <span className="font-code font-bold">
            {lastScoreTransition && lastScoreTransition.fromScore !== lastScoreTransition.toScore
              ? `${lastScoreTransition.fromScore}% → ${lastScoreTransition.toScore}%`
              : `${compliantCount} Patuh · ${partialCount} Parsial · ${missingCount} Belum Diatur`}
          </span>
        </div>
      )}

      {/* Domain-Context Validation Layer & Curated Legal Bases Status Banner */}
      <div
        data-testid="heatmap-domain-validation-banner"
        className="p-2.5 bg-white border border-[#BFDBFE] rounded-md space-y-1.5 text-[10.5px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-[#1E3A8A]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>
              Validasi Domain Aktif: <strong>{domainProfile.shortBadge}</strong>
            </span>
          </div>
          <button
            type="button"
            data-testid="toggle-curated-legal-bases-btn"
            onClick={() => setShowCuratedBasesList((prev) => !prev)}
            className="text-[10px] font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
          >
            {showCuratedBasesList
              ? 'Sembunyikan Daftar UU Terkurasi'
              : `Lihat ${domainProfile.curatedLegalBases.length} Dasar Hukum Terkurasi`}
          </button>
        </div>
        <p className="text-[10px] text-[#57534E] leading-snug">
          AI melakukan cek silang (<em>Requirement Check</em>) terhadap tujuan kontrak sebelum memberikan saran pasal. Regulasi non-relevan ({domainProfile.blockedDomainsLabel[0]}) otomatis diblokir.
        </p>

        {showCuratedBasesList && (
          <div
            data-testid="heatmap-curated-bases-list"
            className="pt-1.5 border-t border-[#E5E0D8] space-y-1"
          >
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#18181B]">
              Daftar Dasar Hukum Terkurasi untuk {domainProfile.shortBadge}:
            </div>
            {domainProfile.curatedLegalBases.map((cb) => (
              <div
                key={cb.id}
                className="p-1.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded text-[10px]"
              >
                <div className="font-semibold text-[#1E3A8A]">{cb.citation}</div>
                <div className="text-[#57534E]">{cb.topic}</div>
              </div>
            ))}
            <div className="text-[9.5px] text-rose-800 pt-0.5">
              <strong>Domain Diblokir Otomatis:</strong>{' '}
              {domainProfile.blockedDomainsLabel.join(' · ')}
            </div>
          </div>
        )}
      </div>

      {/* Domain Validation Alert (Rejected non-relevant law or Verified application) */}
      {domainValidationAlert && (
        <div
          data-testid="heatmap-domain-validation-alert"
          className={`p-2.5 rounded border text-[10.5px] space-y-1 ${
            domainValidationAlert.type === 'rejected'
              ? 'bg-rose-50 border-rose-300 text-rose-950'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold flex items-center gap-1">
              {domainValidationAlert.type === 'rejected' ? (
                <ShieldAlert className="w-3.5 h-3.5 text-rose-700 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              )}
              <span>{domainValidationAlert.message}</span>
            </span>
            <button
              type="button"
              onClick={() => setDomainValidationAlert(null)}
              className="text-[10px] font-semibold underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
          <p className="leading-snug">{domainValidationAlert.detail}</p>
        </div>
      )}

      {/* Bulk 1-Click Action Banner when there are non-compliant regulations */}
      {nonCompliantCells.length > 0 && hasBulkHandler && (
        <div className="p-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded flex flex-wrap items-center justify-between gap-2">
          <div className="text-[10.5px] text-[#1E3A8A] font-medium">
            Ada <strong>{nonCompliantCells.length} regulasi terkurasi</strong> yang sesuai dengan draf ini:
          </div>
          <button
            type="button"
            data-testid="heatmap-apply-all-direct-btn"
            onClick={() => handleApplyBulkUpdates('fill_direct')}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded cursor-pointer transition-colors"
          >
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>
              Cek & Terapkan Semua ({nonCompliantCells.length} Regulasi)
            </span>
          </button>
        </div>
      )}

      {/* Status Legend with Responsive Risk Status Transitions */}
      <div
        key={`heatmap-status-legend-${rescanCount}`}
        data-testid="heatmap-status-legend"
        className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] bg-white px-2.5 py-1.5 rounded border border-[#E5E0D8] animate-heatmap-entrance"
      >
        <span
          data-testid="heatmap-legend-compliant"
          className="inline-flex items-center gap-1 font-medium text-emerald-800 transition-all duration-300"
        >
          <span className="w-2 h-2 rounded-xs bg-[#15803D]" />
          Patuh ({compliantCount})
        </span>
        <span
          data-testid="heatmap-legend-partial"
          className="inline-flex items-center gap-1 font-medium text-amber-800 transition-all duration-300"
        >
          <span className="w-2 h-2 rounded-xs bg-[#D97706]" />
          Parsial ({partialCount})
        </span>
        <span
          data-testid="heatmap-legend-missing"
          className="inline-flex items-center gap-1 font-medium text-red-800 transition-all duration-300"
        >
          <span className="w-2 h-2 rounded-xs bg-[#B91C1C]" />
          Belum Diatur ({missingCount})
        </span>
      </div>

      {/* D3 SVG Matrix with Subtle Entrance Animation & Scan Sweep Overlay */}
      <div
        key={`heatmap-svg-container-${rescanCount}`}
        data-testid="heatmap-matrix-visual-container"
        className="relative bg-white border border-[#E5E0D8] rounded p-1.5 overflow-x-auto overflow-y-hidden animate-heatmap-entrance"
        style={{ animationDelay: '35ms' }}
      >
        {isRescanning && (
          <div
            data-testid="heatmap-rescan-sweep-overlay"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#1E3A8A]/15 via-[#3B82F6]/20 to-transparent animate-heatmap-scan-sweep z-10"
          />
        )}
        <svg
          ref={svgRef}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Matriks Kepatuhan Regulasi Hukum Indonesia"
        />
      </div>

      {/* Interactive Regulation Selector Buttons with Staggered Entrance Animations */}
      <div
        key={`heatmap-pills-group-${rescanCount}`}
        data-testid="heatmap-regulation-selector-group"
        className="flex flex-wrap gap-1"
      >
        {cells.map((cell, idx) => {
          const isSelected = cell.regId === selectedCell?.regId;
          return (
            <button
              key={`${cell.regId}-${rescanCount}`}
              type="button"
              data-testid={`heatmap-reg-pill-${cell.regId}`}
              data-risk-status={cell.status}
              onClick={() => setSelectedRegId(cell.regId)}
              style={{ animationDelay: `${idx * 38}ms` }}
              className={`animate-heatmap-entrance inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium border transition-all duration-300 cursor-pointer ${
                isSelected
                  ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-2xs'
                  : 'bg-white text-[#3F3F46] border-[#D6D0C4] hover:border-[#1E3A8A]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                  cell.status === 'compliant'
                    ? 'bg-emerald-400'
                    : cell.status === 'partial'
                    ? 'bg-amber-400'
                    : 'bg-red-400'
                }`}
              />
              <span className="truncate max-w-[135px]">{cell.regShortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Regulation Inspector & 1-Click Direct Clause Action Card */}
      {selectedCell && (
        <div
          key={`heatmap-detail-${selectedCell.regId}-${rescanCount}-${selectedCell.status}`}
          data-testid="heatmap-selected-detail-card"
          style={{ animationDelay: '70ms' }}
          className="animate-heatmap-entrance p-2.5 bg-white border border-[#D6D0C4] rounded-md space-y-2 text-xs transition-all duration-300"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-[#18181B]">
                  {selectedCell.regShortLabel}
                </span>
                {selectedCell.isFromSearchHistory && (
                  <span className="text-[9.5px] font-code font-semibold text-[#1E3A8A]">
                    · Riwayat Cari UU
                  </span>
                )}
              </div>
              <div className="text-[10.5px] text-[#57534E] leading-snug mt-0.5">
                {selectedCell.regFullTitle}
              </div>
            </div>
            <span
              data-testid="heatmap-selected-status-badge"
              className={`animate-risk-status-transition px-2 py-0.5 rounded text-[10px] font-code font-bold uppercase shrink-0 transition-colors duration-300 ${
                selectedCell.status === 'compliant'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : selectedCell.status === 'partial'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {selectedCell.status === 'compliant'
                ? 'PATUH'
                : selectedCell.status === 'partial'
                ? 'PARSIAL'
                : 'BELUM PATUH'}
            </span>
          </div>

          {/* Requirement Check Verification Note */}
          {selectedCell.requirementCheck && (
            <div
              data-testid="heatmap-cell-requirement-check"
              className="px-2 py-1 bg-emerald-50/70 border border-emerald-200 rounded text-[10px] text-emerald-900 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0" />
              <span className="truncate">
                {selectedCell.requirementCheck.verificationNote}
              </span>
            </div>
          )}

          <p className="text-[11px] text-[#3F3F46] leading-relaxed bg-[#FAF9F6] p-2 rounded border border-[#E5E0D8]">
            {selectedCell.findingSummary}
          </p>

          {/* Target Clause Indicator with Jump Link */}
          <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-[#57534E]">
            <div>
              <span>Pasal Terkait: </span>
              <strong className="text-[#18181B]">
                {selectedCell.matchedClauseNumbers.length > 0
                  ? selectedCell.matchedClauseNumbers.join(', ')
                  : `${selectedCell.targetClauseNumber} (${selectedCell.targetClauseTitle})`}
              </strong>
            </div>
            {onJumpToClause && (
              <button
                type="button"
                onClick={() => onJumpToClause(selectedCell.targetClauseId)}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
              >
                <Eye className="w-3 h-3" />
                <span>Lihat {selectedCell.targetClauseNumber} di Naskah</span>
              </button>
            )}
          </div>

          {/* Preview of AI Recommended Ayat to be filled */}
          <div className="p-2 bg-[#EFF6FF]/60 border border-[#BFDBFE] rounded space-y-1">
            <div className="text-[10px] font-semibold text-[#1E3A8A] flex items-center justify-between">
              <span>Bunyi Ketentuan Regulasi Terkurasi Siap Isi:</span>
              <span className="font-code text-[9.5px]">
                Target: {selectedCell.targetClauseNumber}
              </span>
            </div>
            <p className="text-[10.5px] font-legal text-[#1E293B] leading-snug italic">
              &ldquo;{selectedCell.recommendedAyat}&rdquo;
            </p>
          </div>

          {/* Before vs After Snapshot Comparison Box inside Heatmap Inspector */}
          {(() => {
            const targetClauseObj = (effectiveDoc.clauses || []).find(
              (c) => c.id === selectedCell.targetClauseId
            );
            const aiRec = targetClauseObj?.aiChangeRecord;
            const regMarker = targetClauseObj?.regulatoryUpdateMarker;
            const beforeSnap = aiRec?.beforeSnapshot || regMarker?.beforeSnapshot;
            const afterSnap = aiRec?.afterSnapshot || regMarker?.afterSnapshot;

            if (!beforeSnap || !afterSnap) return null;

            return (
              <div
                data-testid={`heatmap-before-after-box-${selectedCell.targetClauseId}`}
                className="p-2.5 bg-[#FAF9F6] border border-[#93C5FD] rounded-md space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-[10px] font-code font-bold uppercase tracking-wider text-[#1E3A8A]">
                    Perbandingan Sebelum vs Sesudah Diubah AI (
                    {selectedCell.targetClauseNumber})
                  </span>
                  {onRevertClauseBeforeAiChange && (
                    <button
                      type="button"
                      data-testid={`heatmap-revert-before-btn-${selectedCell.targetClauseId}`}
                      onClick={() =>
                        onRevertClauseBeforeAiChange(selectedCell.targetClauseId)
                      }
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[9.5px] font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-300 rounded cursor-pointer"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      <span>Kembalikan ke Sebelum Diubah (Revert)</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-1.5 text-[10.5px]">
                  <div className="p-2 rounded bg-rose-50/70 border border-rose-200 space-y-1">
                    <div className="font-code text-[9.5px] font-bold uppercase text-rose-800">
                      SEBELUM DIUBAH (Before · {beforeSnap.content.length} Ayat):
                    </div>
                    <div className="text-[10px] text-rose-900 font-code">
                      Dasar Hukum: {beforeSnap.legalBasis}
                    </div>
                    <div className="font-legal text-rose-950 leading-snug max-h-24 overflow-y-auto space-y-1">
                      {beforeSnap.content.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </div>

                  <div className="p-2 rounded bg-emerald-50/70 border border-emerald-300 space-y-1">
                    <div className="font-code text-[9.5px] font-bold uppercase text-emerald-800">
                      SESUDAH DIUBAH AI (After · {afterSnap.content.length} Ayat):
                    </div>
                    <div className="text-[10px] text-emerald-900 font-code">
                      Dasar Hukum: {afterSnap.legalBasis}
                    </div>
                    <div className="font-legal text-emerald-950 leading-snug max-h-28 overflow-y-auto space-y-1">
                      {afterSnap.content.map((p, idx) => {
                        const isNewOrMod =
                          beforeSnap.content[idx] === undefined ||
                          beforeSnap.content[idx] !== p;
                        return (
                          <p
                            key={idx}
                            className={
                              isNewOrMod
                                ? 'bg-emerald-100/90 px-1.5 py-0.5 rounded border-l-2 border-emerald-600 font-medium'
                                : ''
                            }
                          >
                            {isNewOrMod && (
                              <span className="font-ui font-bold text-[9px] uppercase text-emerald-800 mr-1">
                                [BAGIAN DIUBAH/DITAMBAH AI]
                              </span>
                            )}
                            {p}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Action Buttons: Direct Fill, Full Replace, Mark for Review */}
          <div className="pt-1 flex flex-col gap-1.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="heatmap-apply-clause-btn"
                onClick={() =>
                  handleApplySingleClauseUpdate(selectedCell, 'fill_direct')
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded transition-colors cursor-pointer"
                title="Validasi kesesuaian domain & langsung tambahkan ayat kepatuhan regulasi ini ke dalam pasal tujuan"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Isi Langsung ke {selectedCell.targetClauseNumber}</span>
              </button>

              <button
                type="button"
                data-testid="heatmap-replace-clause-btn"
                onClick={() =>
                  handleApplySingleClauseUpdate(selectedCell, 'replace_clause')
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] rounded transition-colors cursor-pointer"
                title="Ganti dan standarisasi isi pasal tujuan sepenuhnya sesuai regulasi terkurasi ini"
              >
                <FileEdit className="w-3.5 h-3.5 shrink-0" />
                <span>Ganti Isi {selectedCell.targetClauseNumber}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="heatmap-mark-review-btn"
                onClick={() =>
                  handleApplySingleClauseUpdate(selectedCell, 'mark_for_review')
                }
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1 text-[10.5px] font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded transition-colors cursor-pointer whitespace-nowrap"
                title="Pasang lencana tanda cek pada pasal di Editor Naskah untuk Anda tinjau"
              >
                <CheckSquare className="w-3 h-3 text-amber-700 shrink-0" />
                <span>Tandai {selectedCell.targetClauseNumber} untuk Dicek</span>
              </button>

              {onInsertNewComplianceClause && (
                <button
                  type="button"
                  data-testid="heatmap-insert-new-clause-btn"
                  onClick={() =>
                    onInsertNewComplianceClause(
                      `KEPATUHAN ${selectedCell.category.toUpperCase()} (${selectedCell.regShortLabel.toUpperCase()})`,
                      selectedCell.regShortLabel,
                      [
                        `(1) ${selectedCell.recommendedAyat}`,
                        `(2) Ketentuan dalam Pasal ini berlaku mengikat sebagai bagian yang tidak terpisahkan dari pelaksanaan Perjanjian sesuai hukum positif Republik Indonesia.`,
                      ],
                      selectedCell.status === 'missing' ? 'Kritis' : 'Perhatian'
                    )
                  }
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1 text-[10.5px] font-semibold text-[#1E3A8A] bg-white hover:bg-[#EFF6FF] border border-[#1E3A8A] rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" />
                  <span>+ Pasal Baru</span>
                </button>
              )}

              {(onSearchRegulationInTab || onOpenRegulationSearchTab) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onSearchRegulationInTab) {
                      onSearchRegulationInTab(selectedCell.regShortLabel);
                    } else {
                      onOpenRegulationSearchTab?.();
                    }
                  }}
                  title="Buka di tab Cari Pasal & UU"
                  className="inline-flex items-center justify-center gap-1 px-2 py-1 text-[10.5px] font-medium text-[#57534E] hover:text-[#18181B] bg-[#FAF9F6] border border-[#E5E0D8] rounded transition-colors cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  <ExternalLink className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Domain-Validated Custom Regulation Input */}
      {onAddSearchHistoryQuery && (
        <form
          onSubmit={handleValidateAndAddCustomRegulation}
          className="pt-2 border-t border-[#E5E0D8] flex items-center gap-1.5"
        >
          <input
            type="text"
            data-testid="heatmap-custom-reg-input"
            value={customRegQuery}
            onChange={(e) => setCustomRegQuery(e.target.value)}
            placeholder={`Uji & petakan UU untuk ${domainProfile.shortBadge}...`}
            className="flex-1 px-2.5 py-1 text-[11px] bg-white border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
          />
          <button
            type="submit"
            data-testid="heatmap-custom-reg-submit-btn"
            className="px-2.5 py-1 text-[10.5px] font-semibold text-white bg-[#18181B] hover:bg-[#27272A] rounded cursor-pointer whitespace-nowrap"
          >
            + Cek & Petakan
          </button>
        </form>
      )}
    </div>
  );
};
