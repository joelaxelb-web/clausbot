import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sliders,
  Eye,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { PrivacyDetectionResult } from '../utils/pdpAutoCompliance';

interface UuPdpComplianceBannerProps {
  detectionResult: PrivacyDetectionResult;
  autoInsertEnabled: boolean;
  onToggleAutoInsert: (enabled: boolean) => void;
  onManualInsertPdpClause: () => void;
  onUndoInsertPdpClause?: () => void;
  onScrollToPdpClause?: () => void;
  lastAutoInsertedClauseId?: string | null;
}

export const UuPdpComplianceBanner: React.FC<UuPdpComplianceBannerProps> = ({
  detectionResult,
  autoInsertEnabled,
  onToggleAutoInsert,
  onManualInsertPdpClause,
  onUndoInsertPdpClause,
  onScrollToPdpClause,
  lastAutoInsertedClauseId,
}) => {
  const [showKeywordDetails, setShowKeywordDetails] = useState(false);
  const [showSettingsPopover, setShowSettingsPopover] = useState(false);

  const {
    hasPrivacyKeywords,
    hasPdpClause,
    existingPdpClauseNumber,
    existingPdpClauseTitle,
    matchedKeywords,
    matches,
  } = detectionResult;

  // If no privacy keywords and already has PDP clause or no keywords at all:
  // Render a sleek, compact compliance indicator with an option to toggle auto-compliance
  if (!hasPrivacyKeywords && !hasPdpClause) {
    return (
      <div
        data-testid="uu-pdp-status-neutral-bar"
        className="no-print flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs font-ui"
      >
        <div className="flex items-center gap-2 text-[#475569]">
          <Lock className="w-3.5 h-3.5 text-[#1E3A8A]" />
          <span>
            <strong className="text-[#0F172A]">AI Compliance Engine (UU PDP):</strong> Deteksi otomatis privasi data aktif. Klausul UU No. 27/2022 akan otomatis dimasukkan jika kata kunci data pribadi terdeteksi.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1E3A8A] cursor-pointer">
            <input
              type="checkbox"
              checked={autoInsertEnabled}
              onChange={(e) => onToggleAutoInsert(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#1E3A8A] focus:ring-[#1E3A8A] cursor-pointer"
            />
            <span>Auto-Insert UU PDP: {autoInsertEnabled ? 'Aktif' : 'Nonaktif'}</span>
          </label>
        </div>
      </div>
    );
  }

  // State 1: Dokumen sudah PATUH UU PDP
  if (hasPdpClause) {
    return (
      <div
        data-testid="uu-pdp-status-compliant-bar"
        className="no-print p-3 bg-emerald-50/90 border border-emerald-300 rounded-md font-ui text-xs space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-code font-bold uppercase tracking-wider bg-emerald-700 text-white shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
              <span>Patuh UU PDP No. 27/2022</span>
            </span>
            <span className="text-emerald-950 font-medium">
              Klausul Pelindungan Data Pribadi aktif pada <strong className="font-bold underline">{existingPdpClauseNumber} ({existingPdpClauseTitle})</strong>.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onScrollToPdpClause && (
              <button
                type="button"
                data-testid="pdp-scroll-to-clause-btn"
                onClick={onScrollToPdpClause}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 bg-white hover:bg-emerald-100 border border-emerald-300 rounded cursor-pointer transition-colors"
              >
                <Eye className="w-3 h-3 text-emerald-700" />
                <span>Lihat {existingPdpClauseNumber}</span>
              </button>
            )}

            {lastAutoInsertedClauseId && onUndoInsertPdpClause && (
              <button
                type="button"
                data-testid="pdp-undo-insert-btn"
                onClick={onUndoInsertPdpClause}
                className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-semibold text-rose-800 bg-white hover:bg-rose-50 border border-rose-300 rounded cursor-pointer transition-colors"
                title="Hapus klausul UU PDP yang baru otomatis dimasukkan"
              >
                <RotateCcw className="w-3 h-3 text-rose-600" />
                <span>Urungkan Sisip</span>
              </button>
            )}

            {hasPrivacyKeywords && (
              <button
                type="button"
                onClick={() => setShowKeywordDetails((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium text-emerald-900 bg-emerald-100/80 hover:bg-emerald-200 border border-emerald-300 rounded cursor-pointer"
              >
                <span>{matchedKeywords.length} Kata Kunci Privasi Terdeteksi</span>
                {showKeywordDetails ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Accordion detail matched keywords */}
        {showKeywordDetails && hasPrivacyKeywords && (
          <div className="p-2.5 bg-white border border-emerald-200 rounded text-[11px] space-y-1.5">
            <div className="flex items-center justify-between text-emerald-900 font-semibold text-[10.5px] uppercase tracking-wider">
              <span>Titik Kata Kunci Terdeteksi dalam Draf:</span>
              <span className="font-code text-[10px] text-emerald-700">
                {matches.length} kemunculan
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {matchedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-0.5 text-[10px] font-code font-bold rounded bg-emerald-100 text-emerald-900 border border-emerald-300"
                >
                  {kw}
                </span>
              ))}
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1 pt-1 divide-y divide-emerald-100">
              {matches.map((m, i) => (
                <div key={i} className="pt-1 text-[10.5px] text-[#334155]">
                  <strong className="text-emerald-900">{m.matchedIn}:</strong>{' '}
                  <span className="italic">&ldquo;{m.snippet}&rdquo;</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // State 2: Ada Kata Kunci Privasi Data tapi Belum Ada Klausul UU PDP
  return (
    <div
      data-testid="uu-pdp-status-warning-bar"
      className="no-print p-3.5 bg-gradient-to-r from-amber-50 via-blue-50/70 to-indigo-50/60 border-2 border-amber-400 rounded-md font-ui text-xs shadow-xs space-y-2.5 ring-2 ring-amber-300/30"
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="space-y-1 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10.5px] font-code font-bold uppercase tracking-wider bg-amber-700 text-white shadow-xs">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-200" />
              <span>Perhatian Kepatuhan UU PDP (No. 27/2022)</span>
            </span>
            <span className="text-[11px] font-bold text-amber-950">
              Terdeteksi {matchedKeywords.length} Kata Kunci Privasi Data dalam Naskah Draf
            </span>
          </div>

          <p className="text-[11.5px] text-[#1E293B] leading-relaxed">
            Draf dokumen Anda memuat istilah terkait data pribadi (
            <span className="font-semibold text-[#1E3A8A]">
              {matchedKeywords.slice(0, 4).join(', ')}
              {matchedKeywords.length > 4 ? ` +${matchedKeywords.length - 4} lainnya` : ''}
            </span>
            ) namun belum memiliki <strong className="text-amber-950 font-bold">Klausul Perlindungan Data Pribadi</strong> yang memenuhi standar Undang-Undang Nomor 27 Tahun 2022.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="pdp-insert-now-btn"
            onClick={onManualInsertPdpClause}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded shadow-xs cursor-pointer transition-all hover:scale-[1.02]"
            title="Sisipkan Klausul Perlindungan Data Pribadi lengkap sesuai UU No. 27/2022"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Sisipkan Klausul UU PDP</span>
          </button>

          <button
            type="button"
            data-testid="pdp-toggle-keyword-details-btn"
            onClick={() => setShowKeywordDetails((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#334155] bg-white hover:bg-slate-100 border border-[#CBD5E1] rounded cursor-pointer"
          >
            <span>Rincian Kata Kunci</span>
            {showKeywordDetails ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>

      {/* Matched Keyword Badges */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <span className="text-[10px] font-code font-bold uppercase tracking-wider text-[#475569]">
          Kata Kunci Terdeteksi:
        </span>
        {matchedKeywords.map((kw) => (
          <span
            key={kw}
            className="px-2 py-0.5 text-[10px] font-code font-semibold rounded bg-amber-100/90 text-amber-950 border border-amber-300"
          >
            {kw}
          </span>
        ))}
      </div>

      {/* Auto-insert toggle strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-amber-200/80 text-[11px] text-[#475569]">
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] cursor-pointer">
            <input
              type="checkbox"
              data-testid="pdp-auto-insert-toggle-checkbox"
              checked={autoInsertEnabled}
              onChange={(e) => onToggleAutoInsert(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#1E3A8A] focus:ring-[#1E3A8A] cursor-pointer"
            />
            <span>Otomatis Masukkan Klausul UU PDP saat Terdeteksi Privasi Data</span>
          </label>
          <span className="text-[#94A3B8]">|</span>
          <span className="text-[10.5px] text-[#64748B]">
            Klausul meliputi Pasal 20, Pasal 35, Pasal 46 (notifikasi kebocoran 3x24 jam), dan Pasal 5-13 UU PDP.
          </span>
        </div>
      </div>

      {/* Accordion detail matched snippets */}
      {showKeywordDetails && (
        <div className="p-2.5 bg-white border border-amber-300 rounded text-[11px] space-y-1.5 animate-fadeIn">
          <div className="flex items-center justify-between text-amber-950 font-bold text-[10.5px] uppercase tracking-wider">
            <span>Lokasi Teks Privasi Data dalam Naskah Draf:</span>
            <span className="font-code text-[10px] text-amber-800">
              {matches.length} titik ditemukan
            </span>
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1.5 divide-y divide-amber-100">
            {matches.map((m, i) => (
              <div key={i} className="pt-1.5 text-[11px] text-[#1E293B]">
                <div className="flex items-center gap-1.5 font-semibold text-[#1E3A8A]">
                  <span className="px-1.5 py-0.2 rounded text-[9.5px] bg-[#EFF6FF] border border-[#BFDBFE]">
                    {m.category}
                  </span>
                  <span>{m.matchedIn}:</span>
                </div>
                <p className="italic text-[#475569] mt-0.5">&ldquo;{m.snippet}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
