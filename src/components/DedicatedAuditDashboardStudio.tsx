import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Sparkles,
  Download,
  BookOpen,
  Check,
  Flame,
  FileText,
  Activity,
  Upload,
  RefreshCw,
} from 'lucide-react';
import { LegalDocument, LegalClause } from '../types/legal';
import { ProceduralComplianceManual } from './ProceduralComplianceManual';
import { AuditRiskChart } from './AuditRiskChart';
import { RegulatoryComplianceHeatmap } from './RegulatoryComplianceHeatmap';
import { ComprehensiveRiskScannerSection } from './ComprehensiveRiskScannerSection';
import { SmartChecklistSection } from './SmartChecklistSection';
import { AuditEvolutionLog } from './AuditEvolutionLog';
import { SmartLifecycleReminderBanner } from './SmartLifecycleReminderBanner';
import { exportToPdf } from '../utils/exportDocument';

export interface DedicatedAuditDashboardStudioProps {
  activeDoc: LegalDocument;
  documents?: LegalDocument[];
  onSelectDocument?: (docId: string) => void;
  onOpenImportDocument?: () => void;
  onInsertProceduralClause: (clause: Omit<LegalClause, 'id' | 'number'>) => void;
  onUpdateClosingText: (text: string) => void;
  onNotify: (message: string) => void;
  manualComplianceCheckedByDoc: Record<string, string[]>;
  onChangeCheckedByDoc: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
  manualComplianceProfileMode: any;
  onChangeProfileMode: (mode: any) => void;
  auditRescanTrigger: number;
  onTriggerRescan: () => void;
  onRefineClauseWithAi?: (clause: LegalClause, instruction: string) => void;
  onSwitchToEditor: () => void;
  regulationSyncLabel?: string;
  isSyncingRegulations?: boolean;
  onSyncLatestRegulations?: () => void;
}

export const DedicatedAuditDashboardStudio: React.FC<DedicatedAuditDashboardStudioProps> = ({
  activeDoc,
  documents = [],
  onSelectDocument,
  onOpenImportDocument,
  onInsertProceduralClause,
  onUpdateClosingText,
  onNotify,
  manualComplianceCheckedByDoc,
  onChangeCheckedByDoc,
  manualComplianceProfileMode,
  onChangeProfileMode,
  auditRescanTrigger,
  onTriggerRescan,
  onRefineClauseWithAi,
  onSwitchToEditor,
  regulationSyncLabel,
  isSyncingRegulations,
  onSyncLatestRegulations,
}) => {
  const [subTab, setSubTab] = useState<'analisis_risiko' | 'manual_kepatuhan'>('analisis_risiko');

  // Compute Risk Statistics
  const totalClauses = activeDoc.clauses.length;
  const criticalClauses = activeDoc.clauses.filter((c) => c.riskLevel === 'Kritis');
  const warningClauses = activeDoc.clauses.filter((c) => c.riskLevel === 'Perhatian');

  const complianceScore = Math.max(
    65,
    Math.min(
      99,
      100 -
        criticalClauses.length * 8 -
        warningClauses.length * 3 +
        (activeDoc.recitals.length >= 3 ? 5 : 0)
    )
  );

  return (
    <div
      data-testid="dedicated-audit-dashboard-studio"
      className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 space-y-5"
    >
      {/* Clean Studio Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#1E3A8A] text-white shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-[#18181B] dark:text-white tracking-tight">
                Audit Hukum &amp; Kepatuhan Regulasi
              </h1>
              <span className="text-xs text-[#57534E] dark:text-slate-400">
                · Skor {complianceScore}% · {regulationSyncLabel || 'Regulasi RI 2026'}
              </span>
            </div>
            <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
              Pindai pasal kedaluwarsa, celah liabilitas, dan panduan kepatuhan hukum terbaru. Impor dokumen PDF untuk langsung diaudit.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {documents.length > 1 && onSelectDocument && (
            <select
              value={activeDoc.id}
              onChange={(e) => onSelectDocument(e.target.value)}
              aria-label="Pilih dokumen untuk diaudit"
              className="px-2.5 py-2 text-xs font-medium rounded-lg border border-[#D6D0C4] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800 text-[#18181B] dark:text-slate-200 max-w-[200px] truncate cursor-pointer"
            >
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          )}

          {onOpenImportDocument && (
            <button
              type="button"
              data-testid="audit-studio-import-doc-btn"
              onClick={onOpenImportDocument}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3A8A] dark:text-blue-300 bg-[#EFF6FF] dark:bg-blue-950/60 hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60 border border-[#BFDBFE] dark:border-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Impor Dokumen (.PDF)</span>
            </button>
          )}

          {onSyncLatestRegulations && (
            <button
              type="button"
              onClick={onSyncLatestRegulations}
              disabled={isSyncingRegulations}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#D6D0C4] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#18181B] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-60"
              title="Sinkronkan database UU & regulasi terbaru 2026"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400 ${isSyncingRegulations ? 'animate-spin' : ''}`} />
              <span>Sinkron UU</span>
            </button>
          )}

          <button
            type="button"
            data-testid="audit-studio-rescan-btn"
            onClick={() => {
              onTriggerRescan();
              onNotify('Memindai ulang dokumen & memperbarui status risiko secara komprehensif.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D6D0C4] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#18181B] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="Pindai ulang dokumen"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
            <span>Pindai Ulang</span>
          </button>

          <button
            type="button"
            data-testid="audit-studio-export-pdf-btn"
            onClick={() => {
              exportToPdf(activeDoc, {
                includeCommentsAppendix: true,
                comments: activeDoc.comments,
              });
              onNotify('Mengunduh dokumen naskah beserta lampiran audit hukum resmi.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D6D0C4] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#18181B] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
            <span>Ekspor PDF</span>
          </button>

          <button
            type="button"
            data-testid="audit-studio-go-to-editor-btn"
            onClick={onSwitchToEditor}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            <span>Editor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Compliance Score */}
        <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 shadow-2xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-slate-400">
            <span>Skor Kepatuhan Hukum</span>
            <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#18181B] dark:text-white">
            {complianceScore}/100
          </div>
          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Standar Perdata Indonesia</span>
          </div>
        </div>

        {/* Card 2: Total Clauses */}
        <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 shadow-2xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-slate-400">
            <span>Total Pasal Terdokumentasi</span>
            <FileText className="w-4 h-4 text-[#1E3A8A] dark:text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#18181B] dark:text-white">
            {totalClauses}
          </div>
          <div className="text-[11px] text-[#57534E] dark:text-slate-400">
            {activeDoc.recitals.length} Poin Konsiderans (Premis)
          </div>
        </div>

        {/* Card 3: Warning Clauses */}
        <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 shadow-2xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-slate-400">
            <span>Pasal Perhatian (Peringatan)</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">
            {warningClauses.length}
          </div>
          <div className="text-[11px] text-[#57534E] dark:text-slate-400">
            Perlu konfirmasi batasan ganti rugi
          </div>
        </div>

        {/* Card 4: Critical Clauses */}
        <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 shadow-2xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-slate-400">
            <span>Pasal Kritis (Risiko Tinggi)</span>
            <Flame className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400">
            {criticalClauses.length}
          </div>
          <div className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold">
            {criticalClauses.length > 0
              ? 'Wajib dimitigasi sebelum penandatanganan'
              : 'Tidak ada klausul kritis'}
          </div>
        </div>
      </div>

      {/* Smart Lifecycle Reminders */}
      <SmartLifecycleReminderBanner
        document={activeDoc}
        onJumpToClause={() => onSwitchToEditor()}
      />

      {/* Sub-Tab Navigation Bar */}
      <div className="flex items-center gap-2 p-1.5 bg-[#EAE6DE] dark:bg-slate-800 rounded-xl border border-[#D6D0C4] dark:border-slate-700 shadow-inner">
        <button
          type="button"
          data-testid="audit-studio-tab-analysis"
          onClick={() => setSubTab('analisis_risiko')}
          className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            subTab === 'analisis_risiko'
              ? 'bg-white dark:bg-slate-900 text-[#1E3A8A] dark:text-blue-400 shadow-sm'
              : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Analisis &amp; Grafik Risiko Hukum</span>
        </button>

        <button
          type="button"
          data-testid="audit-studio-tab-manual"
          onClick={() => setSubTab('manual_kepatuhan')}
          className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            subTab === 'manual_kepatuhan'
              ? 'bg-white dark:bg-slate-900 text-[#1E3A8A] dark:text-blue-400 shadow-sm'
              : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
          }`}
        >
          <Check className="w-4 h-4" />
          <span>Manual Kepatuhan Prosedural ({activeDoc.category})</span>
        </button>
      </div>

      {/* SUB-VIEW 1: Analisis & Grafik Risiko */}
      {subTab === 'analisis_risiko' && (
        <div className="space-y-6">
          {/* 2-Column Section: Chart & Heatmap */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs">
              <AuditRiskChart clauses={activeDoc.clauses} />
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs">
              <RegulatoryComplianceHeatmap
                document={activeDoc}
                clauses={activeDoc.clauses}
              />
            </div>
          </div>

          {/* Full-Width Clause-by-Clause Risk Assessment Table */}
          <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-[#18181B] dark:text-white">
                  Daftar Evaluasi Risiko Tiap Pasal dalam Draf Aktif
                </h3>
                <p className="text-xs text-[#57534E] dark:text-slate-400">
                  Telaah hukum menyeluruh atas setiap klausul beserta saran mitigasi siap terap.
                </p>
              </div>
              <span className="text-xs text-[#78716C] dark:text-slate-400">
                {totalClauses} Pasal Terverifikasi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D8] dark:border-slate-800 bg-[#F7F5F0] dark:bg-slate-950/60 text-[#57534E] dark:text-slate-400">
                    <th className="py-2.5 px-3 font-bold w-20">Pasal</th>
                    <th className="py-2.5 px-3 font-bold">Judul &amp; Ruang Lingkup</th>
                    <th className="py-2.5 px-3 font-bold">Dasar Hukum</th>
                    <th className="py-2.5 px-3 font-bold text-center w-28">Status Risiko</th>
                    <th className="py-2.5 px-3 font-bold text-right w-44">Tindakan Mitigasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E0D8] dark:divide-slate-800">
                  {activeDoc.clauses.map((clause, idx) => {
                    const isCritical = clause.riskLevel === 'Kritis';
                    const isWarning = clause.riskLevel === 'Perhatian';

                    return (
                      <tr
                        key={idx}
                        className="hover:bg-[#FAF9F6] dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-3 font-bold font-code text-[#18181B] dark:text-slate-200">
                          {clause.number}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#18181B] dark:text-white">
                          <div>{clause.title}</div>
                          <div className="text-[11px] text-[#78716C] dark:text-slate-400 font-normal line-clamp-1 mt-0.5">
                            {clause.content[0] || 'Tidak ada ayat.'}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[#57534E] dark:text-slate-300">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] bg-[#EFF6FF] dark:bg-blue-950/70 text-[#1E3A8A] dark:text-blue-300 border border-[#BFDBFE] dark:border-blue-800 font-medium">
                            <BookOpen className="w-3 h-3" />
                            <span>{clause.legalBasis || 'KUHPerdata Positif'}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                              isCritical
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                                : isWarning
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            }`}
                          >
                            <span>
                              {isCritical ? '🔴 Kritis' : isWarning ? '🟡 Perhatian' : '🟢 Standar'}
                            </span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              if (onRefineClauseWithAi) {
                                onRefineClauseWithAi(
                                  clause,
                                  `Perkuat mitigasi risiko dan kepatuhan hukum pada ${clause.number} sesuai standar KUHPerdata`
                                );
                              } else {
                                onSwitchToEditor();
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A] dark:text-blue-300 bg-[#EFF6FF] dark:bg-blue-950/60 hover:bg-[#DBEAFE] border border-[#BFDBFE] dark:border-blue-900 rounded transition-colors cursor-pointer"
                            title="Terapkan perbaikan mitigasi klausul dengan bantuan AI"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Mitigasi AI</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Comprehensive Risk Scanner & Smart Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs">
              <ComprehensiveRiskScannerSection
                document={activeDoc}
                onJumpToLocation={(_loc) => onSwitchToEditor()}
                onHarmonizeFinding={(_finding) => {}}
                onTriggerAuditRescan={onTriggerRescan}
                onNotify={onNotify}
              />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs">
                <SmartChecklistSection
                  document={activeDoc}
                  onJumpToLocation={(_loc) => onSwitchToEditor()}
                  onNotify={onNotify}
                />
              </div>

              <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs">
                <AuditEvolutionLog
                  document={activeDoc}
                  onJumpToClause={(_loc) => onSwitchToEditor()}
                  onNotify={onNotify}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: Manual Kepatuhan Prosedural */}
      {subTab === 'manual_kepatuhan' && (
        <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-xs">
          <ProceduralComplianceManual
            document={activeDoc}
            onInsertProceduralClause={onInsertProceduralClause}
            onUpdateClosingText={onUpdateClosingText}
            onNotify={onNotify}
            checkedByDoc={manualComplianceCheckedByDoc}
            onChangeCheckedByDoc={onChangeCheckedByDoc}
            selectedProfileMode={manualComplianceProfileMode}
            onChangeProfileMode={onChangeProfileMode}
          />
        </div>
      )}
    </div>
  );
};
