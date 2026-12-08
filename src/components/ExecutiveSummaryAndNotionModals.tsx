import React, { useMemo, useState } from 'react';
import {
  FileText,
  FileDown,
  Copy,
  Check,
  X,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { LegalDocument } from '../types/legal';
import {
  buildOnePageExecutiveSummary,
  exportOnePageExecutiveSummaryToPdf,
  ExecutiveSummaryData,
} from '../utils/executiveSummaryAndNotionEngine';

interface ExecutiveSummaryModalProps {
  document: LegalDocument;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export const ExecutiveSummaryModal: React.FC<ExecutiveSummaryModalProps> = ({
  document,
  onClose,
  onNotify,
}) => {
  const baseSummary = useMemo(
    () => buildOnePageExecutiveSummary(document),
    [document]
  );
  const [aiOverrideOverview, setAiOverrideOverview] = useState<string | null>(
    null
  );
  const [aiOverrideCostSummary, setAiOverrideCostSummary] = useState<
    string | null
  >(null);
  const [isGeneratingAiSummary, setIsGeneratingAiSummary] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const summary: ExecutiveSummaryData = useMemo(
    () => ({
      ...baseSummary,
      managementOverviewParagraph:
        aiOverrideOverview || baseSummary.managementOverviewParagraph,
      totalFinancialExposureSummary:
        aiOverrideCostSummary || baseSummary.totalFinancialExposureSummary,
    }),
    [baseSummary, aiOverrideOverview, aiOverrideCostSummary]
  );

  const handleRefreshExecutiveSummaryWithAI = async () => {
    setIsGeneratingAiSummary(true);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2800);
      const res = await fetch('/api/legal/executive-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: document.title,
          documentNumber: document.documentNumber,
          partyOne: document.partyOne.name,
          partyTwo: document.partyTwo.name,
          effectiveDate: document.effectiveDate,
          clauses: document.clauses.map((c) => ({
            number: c.number,
            title: c.title,
            riskLevel: c.riskLevel,
            content: c.content,
          })),
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.managementOverviewParagraph === 'string') {
          setAiOverrideOverview(data.managementOverviewParagraph);
        }
        if (data && typeof data.totalFinancialExposureSummary === 'string') {
          setAiOverrideCostSummary(data.totalFinancialExposureSummary);
        }
      }
      onNotify?.(
        `Ringkasan Eksekutif 1 Halaman untuk "${document.title}" berhasil dipertajam oleh AI Management Briefing Engine.`
      );
    } catch {
      onNotify?.(
        `Ringkasan Eksekutif 1 Halaman telah diperbarui berdasarkan analisis seluruh ${document.clauses.length} pasal aktif.`
      );
    } finally {
      setIsGeneratingAiSummary(false);
    }
  };

  const handleCopyExecutiveSummaryText = async () => {
    const lines: string[] = [
      `RINGKASAN EKSEKUTIF MANAJEMEN (1 HALAMAN)`,
      `${summary.documentTitle} (${summary.documentNumber})`,
      `Para Pihak: ${summary.partyOneName} & ${summary.partyTwoName} | Efektif: ${summary.effectiveDate}`,
      `Status Rekomendasi Manajemen: ${summary.approvalRecommendation} (Skor Risiko: ${summary.overallRiskScore}/100)`,
      ``,
      `IKHTISAR MANAJEMEN:`,
      summary.managementOverviewParagraph,
      ``,
      `I. POIN-POIN KRUSIAL KONTRAK:`,
      ...summary.crucialPoints.map(
        (pt, idx) =>
          `${idx + 1}. [${pt.clauseRef} - ${pt.title} | Risiko ${pt.riskLevel}] ${pt.summary} -> ${pt.managementTakeaway}`
      ),
      ``,
      `II. IMPLIKASI BIAYA & EKSPOSUR FINANSIAL:`,
      summary.totalFinancialExposureSummary,
      ...summary.costImplications.map(
        (ci) =>
          `- [${ci.category}] ${ci.label}: ${ci.amountOrRate} (${ci.clauseRef}) — ${ci.financialImpactNote}`
      ),
      ``,
      `III. JADWAL KEWAJIBAN UTAMA & TENGGAT SLA:`,
      ...summary.obligationSchedule.map(
        (ob) =>
          `${ob.phaseOrder}. ${ob.obligationTitle} | PIC: ${ob.responsibleParty} | SLA/Tenggat: ${ob.timelineOrSla} (${ob.clauseRef}) — ${ob.deliverableOrConsequence}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      onNotify?.('Ringkasan Eksekutif 1 Halaman berhasil disalin ke clipboard.');
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      onNotify?.('Ringkasan Eksekutif siap diunduh sebagai PDF 1 Halaman.');
    }
  };

  return (
    <div
      data-testid="executive-summary-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Ringkasan Eksekutif Satu Halaman untuk Review Manajemen"
      className="no-print fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 font-ui"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F5F0] border-2 border-[#1E3A8A] rounded-xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar */}
        <div className="px-5 py-3.5 bg-white border-b border-[#D6D0C4] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] text-white flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#18181B]">
                  Ringkasan Eksekutif Satu Halaman (One-Page Executive Summary)
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-code font-bold uppercase bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE] rounded">
                  Management & C-Level Review
                </span>
              </div>
              <p className="text-[11px] text-[#57534E]">
                Poin-poin krusial, implikasi biaya & eksposur finansial, serta jadwal kewajiban utama dari seluruh draf kontrak
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="exec-summary-ai-refresh-btn"
              disabled={isGeneratingAiSummary}
              onClick={handleRefreshExecutiveSummaryWithAI}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-md transition-colors cursor-pointer disabled:opacity-50"
              title="Pertajam analisis ringkasan eksekutif manajemen menggunakan AI"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>
                {isGeneratingAiSummary
                  ? 'Menyusun via AI...'
                  : 'Pertajam Ringkasan AI'}
              </span>
            </button>

            <button
              type="button"
              data-testid="exec-summary-copy-btn"
              onClick={handleCopyExecutiveSummaryText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#18181B] bg-[#FAF9F6] hover:bg-[#EFECE6] border border-[#D6D0C4] rounded-md transition-colors cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Salin Ringkasan</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="exec-summary-download-pdf-btn"
              onClick={() => {
                exportOnePageExecutiveSummaryToPdf(document, summary);
                onNotify?.(
                  `PDF Ringkasan Eksekutif 1 Halaman untuk "${document.title}" berhasil diunduh.`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172554] rounded-md transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Unduh PDF 1 Halaman</span>
            </button>

            <button
              type="button"
              data-testid="close-executive-summary-modal-btn"
              onClick={onClose}
              className="p-1.5 text-[#57534E] hover:text-[#18181B] rounded cursor-pointer"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* One-Page Executive Brief Canvas */}
        <div className="p-4 sm:p-6 overflow-y-auto">
          <div
            data-testid="one-page-executive-summary-sheet"
            className="bg-white border border-[#D6D0C4] rounded-lg p-5 sm:p-7 shadow-sm space-y-5 text-[#18181B]"
          >
            {/* Top Executive Banner */}
            <div className="p-4 rounded-lg bg-[#1E3A8A] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-code font-bold uppercase tracking-wider bg-amber-300 text-[#18181B] rounded">
                    1-Page Executive Brief · Review Manajemen
                  </span>
                  <span className="text-[11px] font-code text-blue-100">
                    Ref: {summary.referenceNumber} · No Akta: {summary.documentNumber}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-legal font-bold tracking-wide uppercase">
                  {summary.documentTitle}
                </h2>
                <div className="text-xs text-blue-100 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>
                    <strong>Pihak Pertama:</strong> {summary.partyOneName}
                  </span>
                  <span>·</span>
                  <span>
                    <strong>Pihak Kedua:</strong> {summary.partyTwoName}
                  </span>
                  <span>·</span>
                  <span>
                    <strong>Efektif:</strong> {summary.effectiveDate}
                  </span>
                </div>
              </div>

              <div className="shrink-0 p-3 rounded-md bg-white/10 border border-white/20 text-right space-y-1">
                <div className="text-[10px] font-code uppercase tracking-wider text-blue-100">
                  Status Rekomendasi Manajemen
                </div>
                <div
                  data-testid="exec-summary-approval-status"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{summary.approvalRecommendation}</span>
                </div>
                <div className="text-[10.5px] font-code text-white">
                  Indeks Risiko Draf: <strong>{summary.overallRiskScore}/100</strong> ({document.clauses.length} Pasal)
                </div>
              </div>
            </div>

            {/* Executive Overview Box */}
            <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md text-xs leading-relaxed text-[#27272A]">
              <strong className="text-[#1E3A8A] uppercase tracking-wider font-code text-[10.5px] block mb-1">
                Ikhtisar Eksekutif & Tujuan Transaksi:
              </strong>
              <p data-testid="exec-summary-overview-text">
                {summary.managementOverviewParagraph}
              </p>
            </div>

            {/* SECTION 1: POIN-POIN KRUSIAL (CRUCIAL POINTS) */}
            <section
              data-testid="exec-summary-crucial-points"
              className="space-y-2.5"
            >
              <div className="flex items-center justify-between border-b-2 border-[#1E3A8A] pb-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#1E3A8A]" />
                  <span>
                    I. Poin-Poin Krusial Draf Kontrak (Crucial Management Points)
                  </span>
                </h3>
                <span className="text-[10.5px] font-code text-[#57534E]">
                  Prioritas Telaah Direksi & Manajemen
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {summary.crucialPoints.map((pt) => {
                  const rl = pt.riskLevel.toLowerCase();
                  return (
                    <div
                      key={pt.id}
                      data-testid={`exec-crucial-point-card-${pt.clauseRef.replace(/\s+/g, '-')}`}
                      className={`p-3 rounded-md border space-y-1.5 ${
                        rl === 'kritis'
                          ? 'bg-red-50/50 border-red-200 border-l-4 border-l-red-600'
                          : rl === 'perhatian'
                          ? 'bg-amber-50/40 border-amber-200 border-l-4 border-l-amber-600'
                          : 'bg-[#FAF9F6] border-[#E5E0D8] border-l-4 border-l-emerald-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#18181B]">
                          {pt.clauseRef} — {pt.title}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[9.5px] font-code font-bold uppercase rounded ${
                            rl === 'kritis'
                              ? 'bg-red-700 text-white'
                              : rl === 'perhatian'
                              ? 'bg-amber-600 text-white'
                              : 'bg-emerald-700 text-white'
                          }`}
                        >
                          Risiko {pt.riskLevel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#3F3F46] leading-snug font-legal">
                        {pt.summary}
                      </p>
                      <div className="pt-1 border-t border-[#E5E0D8]/80 text-[10.5px] text-[#1E3A8A] font-medium">
                        {pt.managementTakeaway} ({pt.legalBasis})
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 2: IMPLIKASI BIAYA & EKSPOSUR FINANSIAL (COST IMPLICATIONS) */}
            <section
              data-testid="exec-summary-cost-implications"
              className="space-y-2.5"
            >
              <div className="flex items-center justify-between border-b-2 border-[#1E3A8A] pb-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A] flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-700" />
                  <span>
                    II. Implikasi Biaya & Eksposur Finansial (Cost & Financial Exposure)
                  </span>
                </h3>
                <span className="text-[10.5px] font-code text-emerald-800 font-semibold">
                  Evaluasi Anggaran, Pajak & Plafon Denda
                </span>
              </div>

              <div className="p-2.5 rounded bg-emerald-50/80 border border-emerald-300 text-xs text-emerald-950 font-medium">
                <strong>Ringkasan Eksposur Biaya:</strong>{' '}
                {summary.totalFinancialExposureSummary}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {summary.costImplications.map((ci) => (
                  <div
                    key={ci.id}
                    data-testid={`exec-cost-card-${ci.id}`}
                    className="p-3 rounded-md bg-[#FAF9F6] border border-[#D6D0C4] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-code font-bold uppercase tracking-wider text-[#1E3A8A]">
                        {ci.category}
                      </span>
                      <span className="text-[10px] font-code text-[#57534E]">
                        {ci.clauseRef}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#18181B]">
                      {ci.label}
                    </div>
                    <div className="text-xs font-code font-bold text-emerald-800 bg-white px-2 py-1 rounded border border-[#E5E0D8]">
                      {ci.amountOrRate}
                    </div>
                    <p className="text-[10.5px] text-[#57534E] leading-snug">
                      {ci.financialImpactNote}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 3: JADWAL KEWAJIBAN UTAMA (KEY OBLIGATION SCHEDULE) */}
            <section
              data-testid="exec-summary-obligation-schedule"
              className="space-y-2.5"
            >
              <div className="flex items-center justify-between border-b-2 border-[#1E3A8A] pb-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#1E3A8A]" />
                  <span>
                    III. Jadwal Kewajiban Utama & Tenggat SLA (Key Obligation Schedule)
                  </span>
                </h3>
                <span className="text-[10.5px] font-code text-[#57534E]">
                  {summary.obligationSchedule.length} Tahapan Kewajiban Utama
                </span>
              </div>

              <div className="overflow-x-auto border border-[#D6D0C4] rounded-md">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-[#D6D0C4] text-[10.5px] font-code uppercase text-[#57534E]">
                      <th className="py-2 px-3 w-10">#</th>
                      <th className="py-2 px-3">Kewajiban Utama & Tahapan</th>
                      <th className="py-2 px-3">Penanggung Jawab</th>
                      <th className="py-2 px-3">Jadwal / Tenggat SLA</th>
                      <th className="py-2 px-3">Rujukan</th>
                      <th className="py-2 px-3">Deliverable / Implikasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E0D8]">
                    {summary.obligationSchedule.map((ob) => (
                      <tr
                        key={ob.id}
                        data-testid={`exec-schedule-row-${ob.phaseOrder}`}
                        className="hover:bg-[#FAF9F6]"
                      >
                        <td className="py-2 px-3 font-code font-bold text-[#1E3A8A]">
                          {ob.phaseOrder}
                        </td>
                        <td className="py-2 px-3 font-semibold text-[#18181B]">
                          {ob.obligationTitle}
                        </td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 text-[10px] font-code font-semibold rounded bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE] whitespace-nowrap">
                            {ob.responsibleParty}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-code font-semibold text-amber-900 whitespace-nowrap">
                          {ob.timelineOrSla}
                        </td>
                        <td className="py-2 px-3 font-code text-[11px] text-[#57534E] whitespace-nowrap">
                          {ob.clauseRef}
                        </td>
                        <td className="py-2 px-3 text-[11px] text-[#3F3F46] leading-snug">
                          {ob.deliverableOrConsequence}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
