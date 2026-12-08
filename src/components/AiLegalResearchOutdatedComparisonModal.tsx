import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  Download,
  Copy,
  Check,
  Sparkles,
  Search,
  ExternalLink,
  RotateCcw,
  RefreshCw,
  X,
  Filter,
  ArrowRight,
  BookOpen,
  Info,
} from 'lucide-react';
import {
  LegalDocument,
  LegalClause,
  ClauseRegulationComparisonItem,
  LegalResearchAuditSummary,
  OutdatedRegulationStatus,
} from '../types/legal';
import {
  auditContractAgainstLatestRegulations,
  exportClauseComparisonToCsv,
  exportClauseComparisonToExcel,
} from '../utils/outdatedRegulationAuditor';

interface AiLegalResearchOutdatedComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: LegalDocument;
  onApplyUpdatedClause: (
    clauseId: string,
    newLegalBasis: string,
    newContent: string[],
    changeSummary: string
  ) => void;
  onApplyAllUpdatedClauses?: (
    updates: Array<{
      clauseId: string;
      newLegalBasis: string;
      newContent: string[];
      changeSummary: string;
    }>
  ) => void;
  onNotify?: (message: string) => void;
}

export const AiLegalResearchOutdatedComparisonModal: React.FC<
  AiLegalResearchOutdatedComparisonModalProps
> = ({
  isOpen,
  onClose,
  document: currentDoc,
  onApplyUpdatedClause,
  onApplyAllUpdatedClauses,
  onNotify,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | OutdatedRegulationStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedMatrix, setCopiedMatrix] = useState(false);
  const [isRescanning, setIsRescanning] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  // Compute the audit comparison summary in real-time
  const auditSummary = useMemo<LegalResearchAuditSummary>(() => {
    return auditContractAgainstLatestRegulations(currentDoc);
  }, [currentDoc]);

  // Filter items according to search and status pill
  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return auditSummary.comparisonItems.filter((item) => {
      if (filterStatus !== 'all' && item.status !== filterStatus) {
        return false;
      }
      if (!q) return true;
      return (
        item.clauseNumber.toLowerCase().includes(q) ||
        item.clauseTitle.toLowerCase().includes(q) ||
        item.currentLegalBasis.toLowerCase().includes(q) ||
        item.supersedingRegulation.number.toLowerCase().includes(q) ||
        item.obsolescenceReason.toLowerCase().includes(q) ||
        item.identifiedIssue.toLowerCase().includes(q)
      );
    });
  }, [auditSummary, filterStatus, searchQuery]);

  if (!isOpen) return null;

  const handleExportCsv = () => {
    try {
      exportClauseComparisonToCsv(currentDoc, auditSummary);
      onNotify?.(
        `Matriks perbandingan regulasi berhasil diekspor ke format CSV (UTF-8 BOM siap Excel).`
      );
    } catch {
      onNotify?.('Gagal mengekspor file CSV.');
    }
  };

  const handleExportExcel = () => {
    try {
      exportClauseComparisonToExcel(currentDoc, auditSummary);
      onNotify?.(
        `Matriks perbandingan klausul kedaluwarsa berhasil diekspor ke format Spreadsheet Excel (.xls).`
      );
    } catch {
      onNotify?.('Gagal mengekspor file Excel.');
    }
  };

  const handleCopySummaryTable = () => {
    try {
      const headerLine = `No\tNomor Pasal\tJudul\tStatus Regulasi\tDasar Hukum Draf\tRegulasi Pengganti (JDIH)\tAnalisis Kedaluwarsa\tRekomendasi AI`;
      const rows = auditSummary.comparisonItems
        .map(
          (c, idx) =>
            `${idx + 1}\t${c.clauseNumber}\t${c.clauseTitle}\t${c.statusLabel}\t${c.currentLegalBasis}\t${c.supersedingRegulation.number}\t${c.obsolescenceReason}\t${c.aiRecommendation}`
        )
        .join('\n');
      const fullText = `${currentDoc.title} - Matriks Audit Regulasi Kedaluwarsa (Klausa Studio)\n${headerLine}\n${rows}`;
      navigator.clipboard.writeText(fullText);
      setCopiedMatrix(true);
      setTimeout(() => setCopiedMatrix(false), 2500);
      onNotify?.('Matriks perbandingan klausul disalin ke clipboard untuk ditempel di spreadsheet / dokumen.');
    } catch {
      onNotify?.('Gagal menyalin matriks ke clipboard.');
    }
  };

  const handleApplySingleUpdate = (item: ClauseRegulationComparisonItem) => {
    onApplyUpdatedClause(
      item.clauseId,
      item.recommendedLegalBasis,
      item.recommendedAyatContent,
      `Pembaruan Regulasi Kedaluwarsa: ${item.supersedingRegulation.number}`
    );
    onNotify?.(
      `${item.clauseNumber} (${item.clauseTitle}) berhasil diperbarui sesuai ${item.supersedingRegulation.number}.`
    );
  };

  const handleApplyAllOutdated = () => {
    const outdatedList = auditSummary.comparisonItems.filter(
      (c) => c.status === 'kedaluwarsa' || c.status === 'perlu_penyesuaian'
    );
    if (outdatedList.length === 0) {
      onNotify?.('Tidak ada klausul kedaluwarsa yang perlu diperbarui.');
      return;
    }

    const updates = outdatedList.map((item) => ({
      clauseId: item.clauseId,
      newLegalBasis: item.recommendedLegalBasis,
      newContent: item.recommendedAyatContent,
      changeSummary: `Pembaruan Regulasi Otomatis: ${item.supersedingRegulation.number}`,
    }));

    if (onApplyAllUpdatedClauses) {
      onApplyAllUpdatedClauses(updates);
    } else {
      updates.forEach((u) => {
        onApplyUpdatedClause(u.clauseId, u.newLegalBasis, u.newContent, u.changeSummary);
      });
    }

    onNotify?.(
      `Seluruh ${updates.length} klausul kedaluwarsa/perlu penyesuaian berhasil diperbarui ke regulasi pemerintah terbaru!`
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="ai-legal-research-outdated-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fadeIn font-ui"
    >
      <div className="relative flex flex-col w-full max-w-6xl max-h-[92vh] bg-white rounded-xl shadow-2xl border border-[#D6D0C4] overflow-hidden">
        {/* Top Header Bar */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#1E293B] text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-700">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-code font-bold uppercase tracking-wider bg-amber-400 text-slate-950 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-slate-950" />
                <span>AI Legal Research · JDIH Statutory Intelligence</span>
              </span>
              <span className="text-xs text-blue-200 font-mono">
                {auditSummary.auditedAt}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <span>Audit Klausul Kedaluwarsa & Komparasi Regulasi Terbaru</span>
            </h2>
            <p className="text-xs text-slate-300">
              Dokumen: <strong className="text-white">{currentDoc.title}</strong> ({currentDoc.documentNumber}) · Dibandingkan dengan Database JDIH Pemerintah RI Terbaru
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              title="Tutup dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Executive Score & KPI Metrics Strip */}
        <div className="px-5 py-3.5 bg-[#FAF9F6] border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {/* Compliance Gauge */}
            <div className="flex items-center gap-2.5 pr-4 border-r border-[#D6D0C4]">
              <div
                className={`w-11 h-11 rounded-full flex flex-col items-center justify-center font-code font-bold text-xs border-2 ${
                  auditSummary.compliancePercentage >= 80
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                    : auditSummary.compliancePercentage >= 50
                    ? 'bg-amber-50 text-amber-900 border-amber-500'
                    : 'bg-rose-50 text-rose-900 border-rose-500'
                }`}
              >
                <span>{auditSummary.compliancePercentage}%</span>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#57534E]">
                  Kepatuhan Regulasi
                </div>
                <div className="font-semibold text-[#18181B] text-[11px]">
                  {auditSummary.compliancePercentage >= 80
                    ? 'Mayoritas Mutakhir'
                    : 'Perlu Pembaruan Statuter'}
                </div>
              </div>
            </div>

            {/* KPI Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-testid="badge-outdated-count"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-300"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-rose-700" />
                <span>
                  <strong>{auditSummary.outdatedCount}</strong> Klausul Kedaluwarsa (Dicabut)
                </span>
              </span>

              <span
                data-testid="badge-needs-update-count"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-300"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                <span>
                  <strong>{auditSummary.needsUpdateCount}</strong> Perlu Penyesuaian
                </span>
              </span>

              <span
                data-testid="badge-up-to-date-count"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  <strong>{auditSummary.upToDateCount}</strong> Mutakhir (Patuh)
                </span>
              </span>
            </div>
          </div>

          {/* Quick Action Buttons: Export to CSV & Excel */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="export-csv-btn"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] rounded-md transition-colors cursor-pointer shadow-xs"
              title="Unduh matriks perbandingan klausul ke format CSV (kompatibel Excel & Google Sheets)"
            >
              <Download className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Ekspor Matriks CSV</span>
            </button>

            <button
              type="button"
              data-testid="export-excel-btn"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-white hover:bg-emerald-50 border border-emerald-300 rounded-md transition-colors cursor-pointer shadow-xs"
              title="Unduh matriks perbandingan klausul ke format Spreadsheet Excel (.xls)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Ekspor Format Excel (.xls)</span>
            </button>

            <button
              type="button"
              data-testid="copy-matrix-clipboard-btn"
              onClick={handleCopySummaryTable}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#57534E] hover:text-[#18181B] bg-white border border-[#D6D0C4] rounded-md transition-colors cursor-pointer"
              title="Salin seluruh tabel matriks perbandingan ke clipboard"
            >
              {copiedMatrix ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#57534E]" />
                  <span>Salin Tabel</span>
                </>
              )}
            </button>

            {(auditSummary.outdatedCount > 0 || auditSummary.needsUpdateCount > 0) && (
              <button
                type="button"
                data-testid="apply-all-outdated-updates-btn"
                onClick={handleApplyAllOutdated}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors cursor-pointer shadow-xs"
                title="Perbarui seluruh klausul kedaluwarsa di dokumen aktif sekaligus"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Perbarui Semua ({auditSummary.outdatedCount + auditSummary.needsUpdateCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Toolbar & Search */}
        <div className="px-5 py-2.5 bg-white border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2.5 text-xs">
          {/* Status Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#57534E] mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-[#1E3A8A]" />
              <span>Filter Status:</span>
            </span>
            <button
              type="button"
              onClick={() => setFilterStatus('all')}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                filterStatus === 'all'
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#F7F5F0] text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              Semua ({auditSummary.totalClauses})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('kedaluwarsa')}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                filterStatus === 'kedaluwarsa'
                  ? 'bg-rose-700 text-white'
                  : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
              }`}
            >
              Kedaluwarsa ({auditSummary.outdatedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('perlu_penyesuaian')}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                filterStatus === 'perlu_penyesuaian'
                  ? 'bg-amber-700 text-white'
                  : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              Perlu Penyesuaian ({auditSummary.needsUpdateCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('mutakhir')}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                filterStatus === 'mutakhir'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Mutakhir ({auditSummary.upToDateCount})
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pasal, UU rujukan, atau masalah..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#D6D0C4] rounded-md focus:outline-none focus:border-[#1E3A8A] text-[#18181B]"
            />
          </div>
        </div>

        {/* Main Content Area: Structured Comparison Matrix Table & Clause Cards */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center bg-white border border-[#E2E8F0] rounded-lg space-y-2">
              <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="text-sm font-bold text-[#0F172A]">
                Tidak ada klausul yang cocok dengan kriteria filter saat ini.
              </div>
              <p className="text-xs text-[#64748B]">
                Coba ubah kata kunci pencarian atau alihkan filter status di atas.
              </p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const isOutdated = item.status === 'kedaluwarsa';
              const isNeedsUpdate = item.status === 'perlu_penyesuaian';
              const isExpanded = expandedItemId === item.id;

              return (
                <div
                  key={item.id}
                  data-testid={`comparison-card-${item.clauseId}`}
                  className={`bg-white border rounded-lg shadow-2xs overflow-hidden transition-all ${
                    isOutdated
                      ? 'border-rose-300 ring-1 ring-rose-200'
                      : isNeedsUpdate
                      ? 'border-amber-300 ring-1 ring-amber-200'
                      : 'border-[#E2E8F0]'
                  }`}
                >
                  {/* Card Header Strip */}
                  <div
                    className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${
                      isOutdated
                        ? 'bg-rose-50/80 border-rose-200'
                        : isNeedsUpdate
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-slate-50/80 border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-code font-bold text-xs text-[#0F172A]">
                        {item.clauseNumber}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-bold text-xs text-[#1E3A8A]">
                        {item.clauseTitle}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-[10.5px] font-medium text-[#64748B] px-1.5 py-0.5 rounded bg-white border border-[#CBD5E1]">
                        {item.clauseCategory}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Status Pill Badge */}
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-code font-bold uppercase tracking-wider ${
                          isOutdated
                            ? 'bg-rose-700 text-white'
                            : isNeedsUpdate
                            ? 'bg-amber-600 text-white'
                            : 'bg-emerald-700 text-white'
                        }`}
                      >
                        {isOutdated ? (
                          <ShieldAlert className="w-3 h-3 text-rose-200" />
                        ) : isNeedsUpdate ? (
                          <AlertTriangle className="w-3 h-3 text-amber-200" />
                        ) : (
                          <ShieldCheck className="w-3 h-3 text-emerald-200" />
                        )}
                        <span>{item.statusLabel}</span>
                      </span>

                      {(isOutdated || isNeedsUpdate) && (
                        <button
                          type="button"
                          data-testid={`update-clause-btn-${item.clauseId}`}
                          onClick={() => handleApplySingleUpdate(item)}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded cursor-pointer transition-colors shadow-2xs"
                          title="Terapkan usulan klausul dan dasar hukum terbaru ke dalam draf"
                        >
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          <span>Perbarui Klausul</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Comparison Body: Side by Side (Current Draft vs Latest Government Regulation) */}
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Left Column: Kondisi Draf Saat Ini */}
                    <div className="p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#57534E] uppercase tracking-wider border-b border-[#E5E0D8] pb-1">
                        <span>1. Kondisi Draf Kontrak Saat Ini</span>
                        <span className="font-code text-[10px] text-slate-500">
                          Risiko: {item.currentRiskLevel}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11px] text-[#57534E]">
                          <strong className="text-[#18181B]">Dasar Hukum Rujukan:</strong>{' '}
                          <span className="italic font-medium text-rose-900 bg-rose-50 px-1 py-0.5 rounded border border-rose-200">
                            {item.currentLegalBasis}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#57534E]">
                          <strong className="text-[#18181B]">Cuplikan Draf:</strong>{' '}
                          <p className="font-legal text-[#334155] italic mt-0.5 bg-white p-2 rounded border border-[#E2E8F0] leading-relaxed">
                            &ldquo;{item.currentContentSnippet}&rdquo;
                          </p>
                        </div>
                      </div>

                      {isOutdated && (
                        <div className="p-2 bg-rose-50 rounded border border-rose-200 text-rose-950 text-[11px] space-y-0.5">
                          <strong className="text-rose-900 flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3 text-rose-700 shrink-0" />
                            <span>Penyebab Kedaluwarsa:</span>
                          </strong>
                          <p className="leading-relaxed">{item.obsolescenceReason}</p>
                        </div>
                      )}

                      {isNeedsUpdate && (
                        <div className="p-2 bg-amber-50 rounded border border-amber-200 text-amber-950 text-[11px] space-y-0.5">
                          <strong className="text-amber-900 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-700 shrink-0" />
                            <span>Perlu Penyesuaian:</span>
                          </strong>
                          <p className="leading-relaxed">{item.obsolescenceReason}</p>
                        </div>
                      )}
                    </div>

                    {/* Right Column: Regulasi Pemerintah Pengganti / Terbaru (JDIH) */}
                    <div className="p-3 bg-white border border-[#CBD5E1] rounded-md space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#1E3A8A] uppercase tracking-wider border-b border-[#CBD5E1] pb-1">
                        <span>2. Regulasi Pemerintah Pengganti (Terbaru)</span>
                        <span className="font-code text-[10px] text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded border border-emerald-200">
                          {item.supersedingRegulation.year}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[11.5px] font-bold text-[#0F172A] flex items-center gap-1.5">
                          <span>{item.supersedingRegulation.number}</span>
                        </div>
                        <div className="text-[10.5px] text-[#64748B]">
                          {item.supersedingRegulation.title}
                        </div>
                        <div className="text-[10px] text-[#475569] font-mono">
                          Sumber: {item.supersedingRegulation.officialSource}
                        </div>
                      </div>

                      <div className="p-2 bg-emerald-50/70 rounded border border-emerald-200 text-emerald-950 text-[11px] space-y-1">
                        <strong className="text-emerald-900 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-700 shrink-0" />
                          <span>Rekomendasi Tim Legal AI:</span>
                        </strong>
                        <p className="leading-relaxed text-[#1E293B]">
                          {item.aiRecommendation}
                        </p>
                      </div>

                      {/* Usulan Ayat Terupdate Accordion */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedItemId(isExpanded ? null : item.id)
                          }
                          className="text-[11px] font-semibold text-[#1E3A8A] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3 text-[#1E3A8A]" />
                          <span>
                            {isExpanded
                              ? 'Sembunyikan Usulan Rumusan Baru'
                              : 'Lihat Usulan Rumusan Baru yang Patuh'}
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="mt-2 p-2.5 bg-slate-50 border border-slate-200 rounded text-[11px] font-legal space-y-1.5 animate-fadeIn">
                            <div className="text-[10px] font-code font-bold uppercase text-emerald-800">
                              Dasar Hukum Baru: {item.recommendedLegalBasis}
                            </div>
                            <div className="space-y-1 text-[#0F172A] leading-relaxed">
                              {item.recommendedAyatContent.map((ayatText, aIdx) => (
                                <p key={aIdx}>{ayatText}</p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Bar */}
        <div className="px-5 py-3 bg-[#FAF9F6] border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
          <div className="flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
            <span>
              Sinkronisasi data mengacu pada Jaringan Dokumentasi dan Informasi Hukum Nasional (JDIHN), UU Cipta Kerja No. 6/2023, UU PDP No. 27/2022, UU Bea Meterai No. 10/2020, UU ITE No. 1/2024, dan UU Perpajakan HPP No. 7/2021.
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-[#18181B] bg-white hover:bg-slate-100 border border-[#CBD5E1] rounded-md cursor-pointer transition-colors"
          >
            Tutup Matriks
          </button>
        </div>
      </div>
    </div>
  );
};
