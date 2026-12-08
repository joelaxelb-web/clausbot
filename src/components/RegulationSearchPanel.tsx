import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  ExternalLink,
  Plus,
  Sparkles,
  Star,
  Pin,
  Trash2,
  Copy,
  Check,
  ShieldAlert,
  FileText,
  Clock,
  Coins,
  Building2,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ListOrdered,
  FileCheck,
  Compass,
  Link2,
} from 'lucide-react';
import {
  RegulationSearchResult,
  PinnedRegulation,
  RegulationSearchHistoryItem,
} from '../types/legal';
import { FormattedLegalText } from './FormattedLegalText';

interface RegulationSearchPanelProps {
  documentTitle?: string;
  connectionMode?: 'standalone' | 'connected';
  onChangeConnectionMode?: (mode: 'standalone' | 'connected') => void;
  onConvertRegulationToClause: (instruction: string) => void;
  isAddingClause: boolean;
  onNotify?: (message: string) => void;
  searchHistory?: RegulationSearchHistoryItem[];
  onRecordSearch?: (query: string, answerSummary?: string) => void;
  regulationSyncLabel?: string;
}

const PINNED_STORAGE_KEY = 'klausa_studio_pinned_regulations_v1';

const DEFAULT_PINNED_REGULATIONS: PinnedRegulation[] = [
  {
    id: 'pin-kuhper-1266',
    title: 'Pengenyampingan Putusan Pengadilan saat Pemutusan Kontrak',
    referenceNumber: 'Pasal 1266 & Pasal 1267 KUHPerdata',
    category: 'Hukum Perikatan',
    summary:
      'Memungkinkan pengakhiran perjanjian secara sepihak melalui pemberitahuan tertulis apabila terjadi wanprestasi tanpa perlu menunggu putusan hakim Pengadilan Negeri.',
    clausePrompt:
      'Tambahkan pasal Pengakhiran Perjanjian yang memuat klausul pengenyampingan Pasal 1266 dan Pasal 1267 KUHPerdata secara tegas.',
    sourceUri: 'https://peraturan.bpk.go.id',
    pinnedAt: 'Tersemat',
  },
  {
    id: 'pin-uu-ekspor-2023',
    title: 'Regulasi Ekspor Produk ke Luar Negeri & Kepabeanan',
    referenceNumber: 'UU No. 7/2014 jo. UU Cipta Kerja & UU No. 17/2006',
    category: 'Perdagangan Luar Negeri',
    summary:
      'Ketentuan kepabeanan ekspor (PEB), izin NIB OSS RBA sebagai akses pabean tunggal, penetapan barang bebas/dibatasi (Lartas), dan penerbitan SKA (e-SKA).',
    clausePrompt:
      'Tambahkan klausul Kepatuhan Regulasi Ekspor, Kepabeanan RI & Asas Incoterms 2020 sesuai UU Perdagangan dan UU Kepabeanan No. 17/2006.',
    sourceUri: 'https://jdih.kemendag.go.id',
    pinnedAt: 'Tersemat',
  },
  {
    id: 'pin-uu-pdp-2022',
    title: 'Kepatuhan Pelindungan Data Pribadi & Notifikasi Insiden',
    referenceNumber: 'UU No. 27 Tahun 2022 (UU PDP)',
    category: 'Kepatuhan Data',
    summary:
      'Mewajibkan Pengendali dan Prosesor Data Pribadi menjaga kerahasiaan data subjek serta memberikan pemberitahuan tertulis maksimal 3x24 jam jika terjadi kebocoran data.',
    clausePrompt:
      'Tambahkan pasal Pelindungan Data Pribadi sesuai UU Nomor 27 Tahun 2022 dengan kewajiban pemberitahuan insiden kebocoran data selambat-lambatnya 3x24 jam.',
    sourceUri: 'https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022',
    pinnedAt: 'Tersemat',
  },
  {
    id: 'pin-pp-35-2021',
    title: 'Ketentuan Kontrak PKWT & Uang Kompensasi Berakhirnya Kontrak',
    referenceNumber: 'Pasal 15 & 16 PP No. 35 Tahun 2021',
    category: 'Ketenagakerjaan',
    summary:
      'Mengatur larangan masa percobaan (probation) pada PKWT serta kewajiban pengusaha membayar Uang Kompensasi proporsional saat kontrak berakhir.',
    clausePrompt:
      'Tambahkan pasal Uang Kompensasi berakhirnya PKWT sesuai Pasal 15 dan Pasal 16 Peraturan Pemerintah Nomor 35 Tahun 2021 beserta larangan masa percobaan.',
    sourceUri: 'https://peraturan.bpk.go.id/Details/161904/pp-no-35-tahun-2021',
    pinnedAt: 'Tersemat',
  },
];

// Conversational prompt suggestion chips
const CONVERSATIONAL_PROMPT_CHIPS = [
  {
    label: '🚢 Regulasi Ekspor Produk ke Luar Negeri',
    prompt: 'carikan gw regulasi untuk ekspor produk indonesia keluar negri',
    highlight: true,
  },
  {
    label: '🏢 Syarat & Prosedur Pendirian PT Perorangan',
    prompt: 'syarat dan prosedur pendirian PT Perorangan serta perizinan OSS RBA',
    highlight: false,
  },
  {
    label: '💼 Ketentuan PHK & Kompensasi PKWT PP 35/2021',
    prompt: 'ketentuan PHK, uang pesangon dan uang kompensasi PKWT PP No. 35 Tahun 2021',
    highlight: false,
  },
  {
    label: '🔒 Kewajiban Pelindungan Data Pribadi UU PDP',
    prompt: 'kewajiban pengendali data dan sanksi kebocoran data UU PDP No. 27 Tahun 2022',
    highlight: false,
  },
  {
    label: '📜 Pengenyampingan Pasal 1266-1267 KUHPerdata',
    prompt: 'pengenyampingan Pasal 1266 & 1267 KUHPerdata untuk pemutusan kontrak',
    highlight: false,
  },
  {
    label: '⚖️ Syarat Sah Perjanjian Pasal 1320 & 1338',
    prompt: 'syarat sah perjanjian Pasal 1320 & Pasal 1338 KUHPerdata Pacta Sunt Servanda',
    highlight: false,
  },
];

type ResultViewTab = 'cara_mengurus' | 'pasal_uu' | 'dokumen_wajib' | 'sanksi_risiko' | 'klausul_kontrak' | 'naratif';

export const RegulationSearchPanel: React.FC<RegulationSearchPanelProps> = ({
  documentTitle,
  connectionMode: controlledMode,
  onChangeConnectionMode,
  onConvertRegulationToClause,
  isAddingClause,
  onNotify,
  searchHistory = [],
  onRecordSearch,
  regulationSyncLabel,
}) => {
  const [internalMode, setInternalMode] = useState<'standalone' | 'connected'>('standalone');
  const activeMode = controlledMode ?? internalMode;
  const isStandalone = activeMode === 'standalone';
  const setMode = (next: 'standalone' | 'connected') => {
    if (onChangeConnectionMode) {
      onChangeConnectionMode(next);
    } else {
      setInternalMode(next);
    }
  };

  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<RegulationSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeResultTab, setActiveResultTab] = useState<ResultViewTab>('pasal_uu');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const [pinnedRegulations, setPinnedRegulations] = useState<PinnedRegulation[]>(() => {
    try {
      const saved = localStorage.getItem(PINNED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // fallback to defaults
    }
    return DEFAULT_PINNED_REGULATIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedRegulations));
    } catch {
      // ignore storage errors
    }
  }, [pinnedRegulations]);

  const isRegulationPinned = (titleOrRef: string): boolean => {
    const target = titleOrRef.trim().toLowerCase();
    return pinnedRegulations.some(
      (item) =>
        item.title.toLowerCase() === target ||
        item.referenceNumber.toLowerCase() === target ||
        target.includes(item.referenceNumber.toLowerCase())
    );
  };

  const handleTogglePinFromResult = (searchResult: RegulationSearchResult) => {
    const targetKey = searchResult.query.trim();
    const existing = pinnedRegulations.find(
      (p) => p.title.toLowerCase() === targetKey.toLowerCase()
    );

    if (existing) {
      setPinnedRegulations((prev) => prev.filter((p) => p.id !== existing.id));
      onNotify?.(`"${existing.title}" dihapus dari Pinned Regulations.`);
      return;
    }

    const firstSummary =
      searchResult.structuredAnalysis?.executiveSummary ||
      searchResult.answer
        .split('\n')
        .map((l) => l.replace(/^[0-9#*>-]+\s*/, '').trim())
        .find((l) => l.length > 35) ||
      `Ketentuan hukum dan dasar regulasi terkait ${targetKey}.`;

    const topReg = searchResult.structuredAnalysis?.regulations?.[0];
    const refNumber = topReg ? topReg.nameNumber : targetKey.slice(0, 48);

    const newPin: PinnedRegulation = {
      id: `pin-${Date.now()}`,
      title: targetKey,
      referenceNumber: refNumber,
      category: searchResult.structuredAnalysis?.scopeCategory || 'Regulasi Terverifikasi',
      summary: firstSummary.slice(0, 220),
      clausePrompt:
        searchResult.structuredAnalysis?.contractClauseRecommendation?.title
          ? `Tambahkan klausul "${searchResult.structuredAnalysis.contractClauseRecommendation.title}" dengan dasar hukum ${searchResult.structuredAnalysis.contractClauseRecommendation.legalBasis}.`
          : `Susun pasal kontrak yang menerapkan ketentuan hukum "${targetKey}" sesuai peraturan Indonesia yang berlaku.`,
      sourceUri: searchResult.sources?.[0]?.uri || 'https://peraturan.bpk.go.id',
      pinnedAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      }),
    };

    setPinnedRegulations((prev) => [newPin, ...prev]);
    onNotify?.(`"${newPin.title}" disimpan ke Pinned Regulations.`);
  };

  const handleRemovePin = (id: string, title: string) => {
    setPinnedRegulations((prev) => prev.filter((p) => p.id !== id));
    onNotify?.(`"${title}" dihapus dari Pinned Regulations.`);
  };

  const handleSearch = async (customQuery?: string) => {
    const q = (customQuery ?? query).trim();
    if (!q || isSearching) return;

    if (customQuery) setQuery(customQuery);
    setIsSearching(true);
    setError(null);
    onRecordSearch?.(q);

    try {
      const response = await fetch('/api/legal/search-regulation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          documentTitle: isStandalone ? undefined : documentTitle,
          standaloneMode: isStandalone,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mencari pasal dan peraturan.');
      }

      const answerStr = data.answer || '';
      onRecordSearch?.(data.query || q, answerStr);

      setResult({
        query: data.query || q,
        answer: answerStr,
        sources: Array.isArray(data.sources) ? data.sources : [],
        timestamp:
          data.timestamp ||
          new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        structuredAnalysis: data.structuredAnalysis,
      });

      if (
        data.structuredAnalysis?.regulations &&
        data.structuredAnalysis.regulations.length > 0
      ) {
        setActiveResultTab('pasal_uu');
      } else if (
        data.structuredAnalysis?.practicalSteps &&
        data.structuredAnalysis.practicalSteps.length > 0
      ) {
        setActiveResultTab('cara_mengurus');
      } else {
        setActiveResultTab('naratif');
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mencari peraturan.');
    } finally {
      setIsSearching(false);
    }
  };

  const copyToClipboard = (text: string, sectionKey: string, toastMsg: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    onNotify?.(toastMsg);
    setTimeout(() => {
      setCopiedSection((prev) => (prev === sectionKey ? null : prev));
    }, 2000);
  };

  const handleCopyPracticalGuide = () => {
    if (!result?.structuredAnalysis?.practicalSteps) return;
    const text = result.structuredAnalysis.practicalSteps
      .map(
        (s) =>
          `Langkah ${s.stepNumber}: ${s.title}\nInstansi/Portal: ${s.portalOrAgency}\nEstimasi: ${s.estimatedTime || '-'} (${s.estimatedCost || '-'})\nDeskripsi: ${s.description}${s.tipsOrWarning ? `\nTips/Perhatian: ${s.tipsOrWarning}` : ''}`
      )
      .join('\n\n---\n\n');

    copyToClipboard(
      `PANDUAN PRAKTIS & CARA MENGURUS: ${result.query.toUpperCase()}\n\n${text}`,
      'guide',
      'Panduan cara mengurus langkah demi langkah berhasil disalin ke clipboard.'
    );
  };

  const handleCopyFullAnalysis = () => {
    if (!result) return;
    const analysis = result.structuredAnalysis;
    let full = `HASIL KONSULTASI REGULASI & CARA MENGURUS: "${result.query}"\n\n`;
    if (analysis) {
      full += `RINGKASAN EKSEKUTIF:\n${analysis.executiveSummary}\n\n`;
      full += `DAFTAR REGULASI & PASAL:\n`;
      analysis.regulations.forEach((r) => {
        full += `- ${r.hierarchy} ${r.nameNumber} (${r.title}) - Status: ${r.status}\n`;
        r.articles.forEach((a) => {
          full += `  * ${a.pasal}: ${a.content}\n    Penjelasan: ${a.explanation}\n`;
        });
      });
      full += `\nCARA MENGURUS LANGKAH DEMI LANGKAH:\n`;
      analysis.practicalSteps.forEach((s) => {
        full += `${s.stepNumber}. ${s.title} [${s.portalOrAgency}]\n   ${s.description}\n`;
      });
      if (analysis.mandatoryDocuments.length > 0) {
        full += `\nDOKUMEN WAJIB:\n`;
        analysis.mandatoryDocuments.forEach((d) => {
          full += `- ${d.documentName} (${d.issuedBy}): ${d.purpose}\n`;
        });
      }
    } else {
      full += result.answer;
    }
    copyToClipboard(full, 'full', 'Seluruh analisis regulasi dan panduan berhasil disalin.');
  };

  const isCurrentResultPinned = result
    ? pinnedRegulations.some((p) => p.title.toLowerCase() === result.query.toLowerCase())
    : false;

  const analysis = result?.structuredAnalysis;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#1E3A8A] dark:text-blue-400" />
          <h3 className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-white">
            {isStandalone
              ? 'Pencarian Pasal & Undang-Undang (Mode Polosan)'
              : 'Pencarian Pasal & UU (Terhubung ke Draf Aktif)'}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {!onChangeConnectionMode && (
            <div className="inline-flex items-center p-0.5 bg-[#F7F5F0] dark:bg-slate-800 border border-[#D6D0C4] dark:border-slate-700 rounded-md">
              <button
                type="button"
                onClick={() => setMode('standalone')}
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold rounded transition-colors cursor-pointer ${
                  isStandalone
                    ? 'bg-white dark:bg-slate-900 text-[#1E3A8A] dark:text-blue-400 shadow-2xs'
                    : 'text-[#57534E] dark:text-slate-400'
                }`}
              >
                <Compass className="w-3 h-3" />
                <span>Polosan</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('connected')}
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-semibold rounded transition-colors cursor-pointer ${
                  !isStandalone
                    ? 'bg-white dark:bg-slate-900 text-[#1E3A8A] dark:text-blue-400 shadow-2xs'
                    : 'text-[#57534E] dark:text-slate-400'
                }`}
              >
                <Link2 className="w-3 h-3" />
                <span>Ke Draf</span>
              </button>
            </div>
          )}
          <span className="text-[11px] font-medium text-[#1E3A8A] dark:text-blue-300">
            {regulationSyncLabel || 'Regulasi Terbaru 2026'}
          </span>
        </div>
      </div>

      <p className="text-xs text-[#57534E] dark:text-slate-400 leading-relaxed">
        {isStandalone
          ? 'Cari pasal, undang-undang, PP, atau aturan terbaru apa saja tanpa terhubung ke draf mana pun. Jawaban langsung merujuk regulasi terbaru yang berlaku.'
          : `Terhubung ke draf "${documentTitle || 'Aktif'}". Hasil pencarian dapat langsung disisipkan sebagai pasal ke dalam kontrak Anda.`}
      </p>

      {/* NATURAL PROMPT SEARCH BAR */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
        className="space-y-2.5"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#78716C] dark:text-slate-400 absolute left-3 top-3.5" />
          <textarea
            rows={2}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder={
              isStandalone
                ? "Ketik pasal atau topik hukum yang dicari (mis: 'Pasal 1320 KUHPerdata', 'KUHP baru UU 1/2023 pidana korporasi', atau 'syarat izin ekspor')..."
                : "Ketik aturan atau pasal yang ingin dicari & disisipkan ke draf..."
            }
            className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-[#FAF9F6] dark:bg-slate-800 border border-[#D6D0C4] dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 resize-none text-[#18181B] dark:text-slate-100 leading-relaxed"
          />
        </div>
        <button
          type="submit"
          disabled={isSearching || !query.trim()}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] dark:bg-blue-600 rounded-lg hover:bg-[#172E6E] dark:hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {isSearching
              ? 'Mencari Regulasi Terbaru...'
              : isStandalone
              ? 'Cari Pasal & Regulasi (Mode Polosan)'
              : 'Cari Regulasi & Siapkan Klausul Draf'}
          </span>
        </button>
      </form>

      {/* QUICK CONVERSATIONAL PROMPT CHIPS */}
      <div className="flex flex-wrap gap-1.5">
        {CONVERSATIONAL_PROMPT_CHIPS.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            disabled={isSearching}
            onClick={() => handleSearch(chip.prompt)}
            className="px-2.5 py-1 text-[11px] font-medium rounded-md border bg-[#FAF9F6] dark:bg-slate-800 text-[#3F3F46] dark:text-slate-300 border-[#D6D0C4] dark:border-slate-700 hover:bg-[#EFECE6] dark:hover:bg-slate-700 hover:text-[#18181B] dark:hover:text-white transition-colors text-left cursor-pointer"
            title={chip.prompt}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div>{error}</div>
        </div>
      )}

      {/* COMPREHENSIVE SEARCH RESULT DISPLAY */}
      {result && (
        <div className="p-4 bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-700 rounded-xl space-y-3.5">
          {/* Result Header & Action Bar */}
          <div className="pb-3 border-b border-[#E5E0D8] dark:border-slate-800 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#1E3A8A] dark:text-blue-400 mb-0.5">
                  {analysis?.scopeCategory || 'Regulasi Terverifikasi RI'} · {result.timestamp} WIB
                </div>
                <div className="text-sm font-bold text-[#18181B] dark:text-white leading-snug">
                  {result.query}
                </div>
              </div>

              {/* Pin / Favorite Action Button */}
              <button
                type="button"
                onClick={() => handleTogglePinFromResult(result)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                  isCurrentResultPinned
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                    : 'bg-[#FAF9F6] dark:bg-slate-800 border-[#D6D0C4] dark:border-slate-700 text-[#18181B] dark:text-slate-200 hover:border-[#1E3A8A]'
                }`}
              >
                <Star
                  className={`w-3 h-3 ${isCurrentResultPinned ? 'text-amber-500 fill-amber-400' : 'text-[#78716C] dark:text-slate-400'}`}
                />
                <span>{isCurrentResultPinned ? 'Disimpan' : 'Simpan'}</span>
              </button>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {analysis?.practicalSteps && analysis.practicalSteps.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyPracticalGuide}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FAF9F6] dark:bg-slate-800 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 text-[#1E3A8A] dark:text-blue-300 border border-[#D6D0C4] dark:border-slate-700 rounded transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedSection === 'guide' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Panduan Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[#1E3A8A] dark:text-blue-400" />
                      <span>Salin Panduan</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyFullAnalysis}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FAF9F6] dark:bg-slate-800 hover:bg-[#EFECE6] dark:hover:bg-slate-700 text-[#18181B] dark:text-slate-200 border border-[#D6D0C4] dark:border-slate-700 rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedSection === 'full' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>Semua Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-[#78716C] dark:text-slate-400" />
                    <span>Salin Semua</span>
                  </>
                )}
              </button>

              {isStandalone && (
                <button
                  type="button"
                  onClick={() => setMode('connected')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1E3A8A] dark:text-blue-300 hover:underline cursor-pointer"
                >
                  <Link2 className="w-3 h-3" />
                  <span>Hubungkan ke Draf jika ingin menyisipkan pasal</span>
                </button>
              )}
            </div>
          </div>

          {/* Executive Summary Callout */}
          {analysis?.executiveSummary && (
            <div className="p-3 bg-[#FAF9F6] dark:bg-slate-800/70 border-l-3 border-[#1E3A8A] dark:border-blue-500 rounded-r text-xs text-[#18181B] dark:text-slate-100 leading-relaxed">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#1E3A8A] dark:text-blue-400 mb-1">
                Intisari Regulasi
              </div>
              <p>{analysis.executiveSummary}</p>
            </div>
          )}

          {/* Result View Tabs */}
          <div className={`grid ${isStandalone ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-3 sm:grid-cols-6'} gap-1 p-1 bg-[#F7F5F0] dark:bg-slate-800 rounded-lg border border-[#E5E0D8] dark:border-slate-700`}>
            <button
              type="button"
              onClick={() => setActiveResultTab('pasal_uu')}
              className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors truncate cursor-pointer ${
                activeResultTab === 'pasal_uu'
                  ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                  : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              Pasal &amp; UU
            </button>
            <button
              type="button"
              onClick={() => setActiveResultTab('cara_mengurus')}
              className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors truncate cursor-pointer ${
                activeResultTab === 'cara_mengurus'
                  ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                  : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              Cara Mengurus
            </button>
            <button
              type="button"
              onClick={() => setActiveResultTab('dokumen_wajib')}
              className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors truncate cursor-pointer ${
                activeResultTab === 'dokumen_wajib'
                  ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                  : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              Dokumen
            </button>
            <button
              type="button"
              onClick={() => setActiveResultTab('sanksi_risiko')}
              className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors truncate cursor-pointer ${
                activeResultTab === 'sanksi_risiko'
                  ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                  : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              Sanksi
            </button>
            {!isStandalone && (
              <button
                type="button"
                onClick={() => setActiveResultTab('klausul_kontrak')}
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors truncate cursor-pointer ${
                  activeResultTab === 'klausul_kontrak'
                    ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                    : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                Klausul Draf
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveResultTab('naratif')}
              className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors truncate cursor-pointer ${
                activeResultTab === 'naratif'
                  ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                  : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              Ringkasan
            </button>
          </div>

          {/* TAB 1: CARA MENGURUS (STEP-BY-STEP ACTIONABLE PROCEDURAL GUIDE) */}
          {activeResultTab === 'cara_mengurus' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#18181B] dark:text-white">
                <div className="flex items-center gap-1.5">
                  <ListOrdered className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
                  <span>Alur &amp; Langkah Pengurusan Praktis:</span>
                </div>
                <span className="text-[10.5px] font-code text-[#57534E] dark:text-slate-400">
                  {analysis?.practicalSteps?.length || 0} Langkah
                </span>
              </div>

              {analysis?.practicalSteps && analysis.practicalSteps.length > 0 ? (
                <div className="space-y-2.5">
                  {analysis.practicalSteps.map((step) => (
                    <div
                      key={step.stepNumber}
                      className="p-3 bg-[#FAF9F6] dark:bg-slate-800/60 border border-[#E5E0D8] dark:border-slate-700 rounded-md space-y-2 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <div className="w-5 h-5 rounded-full bg-[#1E3A8A] dark:bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {step.stepNumber}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-[#18181B] dark:text-white">
                              {step.title}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] text-[#57534E] dark:text-slate-400">
                              <span className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] dark:text-blue-400">
                                <Building2 className="w-2.5 h-2.5" />
                                {step.portalOrAgency}
                              </span>
                              {step.estimatedTime && <span>· {step.estimatedTime}</span>}
                              {step.estimatedCost && <span>· {step.estimatedCost}</span>}
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11.5px] text-[#3F3F46] dark:text-slate-300 leading-relaxed pl-7">
                        {step.description}
                      </p>

                      {step.tipsOrWarning && (
                        <div className="ml-7 p-2 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 rounded text-[11px] text-amber-900 dark:text-amber-300 leading-snug flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <span>
                            <strong>Catatan:</strong> {step.tipsOrWarning}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-[#FAF9F6] dark:bg-slate-800 border border-[#E5E0D8] dark:border-slate-700 rounded text-xs text-[#57534E] dark:text-slate-400 text-center">
                  Lihat tab <strong>Pasal &amp; UU</strong> atau <strong>Ringkasan</strong> untuk penjelasan hukumnya.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PASAL & UU KUNCI (STATUTORY HIERARCHY, ARTICLES & VERBATIM LAWS) */}
          {activeResultTab === 'pasal_uu' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#18181B] dark:text-white">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
                  <span>Daftar Regulasi &amp; Bunyi Pasal Terkait:</span>
                </div>
                <span className="text-[10.5px] font-code text-[#1E3A8A] dark:text-blue-400">
                  {analysis?.regulations?.length || 0} Regulasi
                </span>
              </div>

              {analysis?.regulations && analysis.regulations.length > 0 ? (
                <div className="space-y-3">
                  {analysis.regulations.map((reg, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-3.5 bg-[#FAF9F6] dark:bg-slate-800/60 border border-[#D6D0C4] dark:border-slate-700 rounded-lg space-y-2.5"
                    >
                      <div>
                        <div className="text-[11px] font-semibold text-[#1E3A8A] dark:text-blue-400">
                          {reg.hierarchy} · {reg.status}
                        </div>
                        <div className="text-sm font-bold text-[#18181B] dark:text-white mt-0.5">
                          {reg.nameNumber}
                        </div>
                        <div className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
                          {reg.title} · <span className="italic">{reg.authority}</span>
                        </div>
                      </div>

                      {/* Articles list */}
                      <div className="space-y-2 pt-2 border-t border-[#E5E0D8] dark:border-slate-700">
                        {reg.articles.map((art, aIdx) => (
                          <div
                            key={aIdx}
                            className="p-3 bg-white dark:bg-slate-900 border border-[#E5E0D8] dark:border-slate-700 rounded-lg space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#1E3A8A] dark:text-blue-400">
                                {art.pasal}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyToClipboard(
                                      `${art.pasal} ${reg.nameNumber}\n${art.ayat || ''}\n${art.content}`,
                                      `art-${rIdx}-${aIdx}`,
                                      `${art.pasal} disalin ke clipboard.`
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-[#57534E] dark:text-slate-300 bg-[#FAF9F6] dark:bg-slate-800 border border-[#D6D0C4] dark:border-slate-700 rounded hover:text-[#18181B] dark:hover:text-white cursor-pointer"
                                >
                                  <Copy className="w-2.5 h-2.5" />
                                  <span>Salin</span>
                                </button>
                                {!isStandalone && (
                                  <button
                                    type="button"
                                    disabled={isAddingClause}
                                    onClick={() =>
                                      onConvertRegulationToClause(
                                        `Susun pasal kontrak yang menerapkan ketentuan ${art.pasal} ${reg.nameNumber} mengenai "${art.content}".`
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-[#1E3A8A] dark:text-blue-300 bg-[#EFF6FF] dark:bg-blue-950/60 hover:bg-[#DBEAFE] border border-[#BFDBFE] dark:border-blue-800 rounded transition-colors cursor-pointer"
                                    title="Sisipkan bunyi pasal ini ke dalam draf kontrak aktif"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                    <span>Sisipkan ke Draf</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {art.ayat && (
                              <div className="text-[11px] font-code text-[#78716C] dark:text-slate-400">
                                {art.ayat}
                              </div>
                            )}

                            <p className="text-xs text-[#18181B] dark:text-slate-200 leading-relaxed">
                              {art.content}
                            </p>

                            <div className="text-[11px] text-[#57534E] dark:text-slate-400 bg-[#F7F5F0] dark:bg-slate-800/80 p-2 rounded space-y-0.5">
                              <div>
                                <strong className="text-[#18181B] dark:text-slate-200">Penjelasan:</strong> {art.explanation}
                              </div>
                              <div className="text-[#1E3A8A] dark:text-blue-400">
                                <strong>Relevansi:</strong> {art.relevance}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <FormattedLegalText
                  text={result.answer}
                  className="text-xs text-[#18181B] dark:text-slate-200"
                />
              )}
            </div>
          )}

          {/* TAB 3: DOKUMEN & PERIZINAN WAJIB */}
          {activeResultTab === 'dokumen_wajib' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#18181B] dark:text-white">
                <div className="flex items-center gap-1.5">
                  <FileCheck className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
                  <span>Dokumen &amp; Perizinan Terkait:</span>
                </div>
                <span className="text-[10.5px] font-code text-[#57534E] dark:text-slate-400">
                  {analysis?.mandatoryDocuments?.length || 0} Dokumen
                </span>
              </div>

              {analysis?.mandatoryDocuments && analysis.mandatoryDocuments.length > 0 ? (
                <div className="space-y-2">
                  {analysis.mandatoryDocuments.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-[#FAF9F6] dark:bg-slate-800/60 border border-[#E5E0D8] dark:border-slate-700 rounded-md space-y-1 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              doc.isRequired ? 'text-[#1E3A8A] dark:text-blue-400' : 'text-[#78716C] dark:text-slate-400'
                            }`}
                          />
                          <span className="text-xs font-bold text-[#18181B] dark:text-white">
                            {doc.documentName}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold text-[#57534E] dark:text-slate-400 shrink-0">
                          {doc.isRequired ? 'Wajib' : 'Kondisional'}
                        </span>
                      </div>

                      <div className="text-[11px] text-[#57534E] dark:text-slate-400 pl-6 space-y-0.5">
                        <div>
                          <strong className="text-[#18181B] dark:text-slate-200">Instansi:</strong>{' '}
                          {doc.issuedBy}
                        </div>
                        <div>
                          <strong className="text-[#18181B] dark:text-slate-200">Fungsi:</strong>{' '}
                          {doc.purpose}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-[#FAF9F6] dark:bg-slate-800 border border-[#E5E0D8] dark:border-slate-700 rounded text-xs text-[#57534E] dark:text-slate-400 text-center">
                  Tidak ada daftar dokumen khusus untuk pencarian ini.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SANKSI & RISIKO HUKUM */}
          {activeResultTab === 'sanksi_risiko' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#18181B] dark:text-white">
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-700 dark:text-red-400" />
                  <span>Sanksi &amp; Konsekuensi Hukum:</span>
                </div>
                <span className="text-[10.5px] font-code text-red-700 dark:text-red-400">
                  {analysis?.legalRisksAndSanctions?.length || 0} Poin
                </span>
              </div>

              {analysis?.legalRisksAndSanctions && analysis.legalRisksAndSanctions.length > 0 ? (
                <div className="space-y-2">
                  {analysis.legalRisksAndSanctions.map((risk, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/60 rounded-md space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-bold text-red-900 dark:text-red-300">
                          {risk.riskType}
                        </div>
                        <span className="text-[10px] font-bold uppercase text-red-700 dark:text-red-400 shrink-0">
                          {risk.severity || 'Tinggi'}
                        </span>
                      </div>

                      <div className="text-[10.5px] font-code font-semibold text-red-800 dark:text-red-300">
                        Dasar Hukum: {risk.legalBasis}
                      </div>

                      <p className="text-[11px] text-[#3F3F46] dark:text-slate-300 leading-relaxed">
                        {risk.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-[#FAF9F6] dark:bg-slate-800 border border-[#E5E0D8] dark:border-slate-700 rounded text-xs text-[#57534E] dark:text-slate-400 text-center">
                  Tidak ditemukan risiko sanksi spesifik.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: KLAUSUL KONTRAK PENGAMAN (Connected Mode Only) */}
          {!isStandalone && activeResultTab === 'klausul_kontrak' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#18181B] dark:text-white">
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
                  <span>Rekomendasi Klausul untuk Draf Aktif:</span>
                </div>
              </div>

              {analysis?.contractClauseRecommendation ? (
                <div className="p-3 bg-[#FAF9F6] dark:bg-slate-800/60 border border-[#D6D0C4] dark:border-slate-700 rounded-md space-y-2.5">
                  <div>
                    <div className="text-xs font-bold text-[#18181B] dark:text-white">
                      {analysis.contractClauseRecommendation.title}
                    </div>
                    <div className="text-[10.5px] font-code text-[#1E3A8A] dark:text-blue-400 mt-0.5">
                      Rujukan: {analysis.contractClauseRecommendation.legalBasis}
                    </div>
                  </div>

                  <div className="p-2.5 bg-white dark:bg-slate-900 border border-[#E5E0D8] dark:border-slate-700 rounded space-y-1.5 text-xs text-[#18181B] dark:text-slate-200 font-legal leading-relaxed">
                    {analysis.contractClauseRecommendation.content.map((p, idx) => (
                      <p key={idx} className="text-justify">
                        {p}
                      </p>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isAddingClause}
                      onClick={() =>
                        onConvertRegulationToClause(
                          `Tambahkan pasal "${analysis.contractClauseRecommendation?.title}" dengan dasar hukum ${analysis.contractClauseRecommendation?.legalBasis} dan isi ayat: ${analysis.contractClauseRecommendation?.content.join(' ')}`
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-blue-600 dark:hover:bg-blue-700 disabled:opacity-50 rounded transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isAddingClause ? 'Menyisipkan Klausul...' : 'Sisipkan ke Draf Kontrak Aktif'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const clauseText = `${analysis.contractClauseRecommendation?.title}\n\n${analysis.contractClauseRecommendation?.content.join('\n\n')}`;
                        copyToClipboard(
                          clauseText,
                          'clause',
                          'Teks klausul kontrak berhasil disalin ke clipboard.'
                        );
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#18181B] dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-[#F2EFE9] border border-[#D6D0C4] dark:border-slate-700 rounded transition-colors cursor-pointer"
                    >
                      {copiedSection === 'clause' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#78716C] dark:text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-[#FAF9F6] dark:bg-slate-800 border border-[#E5E0D8] dark:border-slate-700 rounded text-xs text-[#57534E] dark:text-slate-400 text-center">
                  Pilih &ldquo;Sisipkan ke Draf&rdquo; pada tab <strong>Pasal &amp; UU</strong> untuk menambahkan klausul ke naskah.
                </div>
              )}
            </div>
          )}

          {/* TAB 6: TEKS NARATIF LENGKAP */}
          {activeResultTab === 'naratif' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              <FormattedLegalText
                text={result.answer}
                className="text-xs text-[#18181B] dark:text-slate-200"
              />
            </div>
          )}

          {/* Grounding Sources Links */}
          {result.sources.length > 0 && (
            <div className="pt-2.5 border-t border-[#E5E0D8] dark:border-slate-800 space-y-1.5">
              <div className="text-[11px] font-semibold text-[#18181B] dark:text-slate-200">
                Sumber Rujukan Resmi ({result.sources.length}):
              </div>
              <div className="space-y-1">
                {result.sources.map((src, idx) => (
                  <a
                    key={idx}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 p-2 bg-[#FAF9F6] dark:bg-slate-800/60 hover:bg-[#F2EFE9] dark:hover:bg-slate-800 border border-[#E5E0D8] dark:border-slate-700 rounded-md text-[11px] text-[#1E3A8A] dark:text-blue-400 transition-colors"
                  >
                    <span className="truncate font-medium">{src.title || src.uri}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 text-[#78716C] dark:text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PINNED REGULATIONS SECTION */}
      <div className="p-3.5 bg-[#FAF9F6] dark:bg-slate-800/50 border border-[#D6D0C4] dark:border-slate-700 rounded-xl space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[#18181B] dark:text-white flex items-center gap-1.5">
            <Pin className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
            <span>
              Regulasi Tersimpan ({pinnedRegulations.length})
            </span>
          </div>
          <span className="text-[10.5px] text-[#57534E] dark:text-slate-400">
            {isStandalone ? 'Referensi Cepat' : 'Siap Disisipkan ke Draf'}
          </span>
        </div>

        {pinnedRegulations.length === 0 ? (
          <div className="p-2.5 bg-white dark:bg-slate-900 border border-[#E5E0D8] dark:border-slate-700 rounded text-[11px] text-[#57534E] dark:text-slate-400 text-center">
            Belum ada regulasi tersimpan. Klik &ldquo;Simpan&rdquo; pada hasil pencarian.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-0.5">
            {pinnedRegulations.map((pinItem) => (
              <div
                key={pinItem.id}
                className="p-2.5 bg-white dark:bg-slate-900 border border-[#E5E0D8] dark:border-slate-700 rounded-lg space-y-1.5 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#18181B] dark:text-white leading-snug">
                      {pinItem.title}
                    </div>
                    <div className="text-[10.5px] text-[#57534E] dark:text-slate-400 mt-0.5">
                      <span className="font-medium text-[#1E3A8A] dark:text-blue-400">
                        {pinItem.referenceNumber}
                      </span>
                      <span className="mx-1">·</span>
                      <span>{pinItem.category}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePin(pinItem.id, pinItem.referenceNumber)}
                    title="Hapus dari daftar simpan"
                    className="p-1 text-amber-500 hover:text-red-600 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                <p className="text-[11px] text-[#3F3F46] dark:text-slate-300 leading-snug line-clamp-2">
                  {pinItem.summary}
                </p>

                <div className="pt-1 flex items-center justify-between gap-1.5">
                  {!isStandalone && (
                    <button
                      type="button"
                      disabled={isAddingClause}
                      onClick={() => onConvertRegulationToClause(pinItem.clausePrompt)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#1E3A8A] dark:bg-blue-600 hover:bg-[#172E6E] disabled:opacity-50 rounded transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3" />
                      <span>
                        {isAddingClause ? 'Menyisipkan...' : 'Sisipkan ke Kontrak'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSearching}
                    onClick={() => handleSearch(pinItem.title)}
                    className={`${isStandalone ? 'w-full' : ''} px-2.5 py-1 text-[11px] font-medium text-[#57534E] dark:text-slate-300 hover:text-[#18181B] dark:hover:text-white bg-[#F7F5F0] dark:bg-slate-800 hover:bg-[#EFECE6] dark:hover:bg-slate-700 border border-[#E5E0D8] dark:border-slate-700 rounded transition-colors cursor-pointer whitespace-nowrap`}
                  >
                    Cari Detail Pasal
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SEARCH HISTORY LIST */}
      {searchHistory.length > 0 && (
        <div
          data-testid="regulation-search-history-list"
          className="p-2.5 bg-[#FAF9F6] dark:bg-slate-800/40 border border-[#E5E0D8] dark:border-slate-700 rounded-lg space-y-1.5"
        >
          <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#18181B] dark:text-slate-200">
            <span>Riwayat Pencarian ({searchHistory.length}):</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {searchHistory.slice(0, 6).map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => handleSearch(h.query)}
                className="px-2 py-0.5 text-[10.5px] font-medium bg-white dark:bg-slate-800 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 text-[#1E3A8A] dark:text-blue-300 border border-[#D6D0C4] dark:border-slate-700 rounded transition-colors cursor-pointer"
                title={`${h.query} (${h.searchedAt})`}
              >
                {h.shortLabel}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
