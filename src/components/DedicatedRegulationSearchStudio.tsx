import React, { useState } from 'react';
import {
  ArrowRight,
  Scale,
  Upload,
  RefreshCw,
  Link2,
  Compass,
} from 'lucide-react';
import { RegulationSearchPanel } from './RegulationSearchPanel';
import { RegulationSearchHistoryItem, LegalDocument } from '../types/legal';

export interface DedicatedRegulationSearchStudioProps {
  activeDoc: LegalDocument;
  onConvertRegulationToClause: (instruction: string) => void;
  isAddingClause: boolean;
  onNotify?: (message: string) => void;
  searchHistory?: RegulationSearchHistoryItem[];
  onRecordSearch?: (query: string, answerSummary?: string) => void;
  onSwitchToEditor: () => void;
  onOpenImportDocument?: () => void;
  regulationSyncLabel?: string;
  isSyncingRegulations?: boolean;
  onSyncLatestRegulations?: () => void;
}

export const DedicatedRegulationSearchStudio: React.FC<DedicatedRegulationSearchStudioProps> = ({
  activeDoc,
  onConvertRegulationToClause,
  isAddingClause,
  onNotify,
  searchHistory,
  onRecordSearch,
  onSwitchToEditor,
  onOpenImportDocument,
  regulationSyncLabel,
  isSyncingRegulations,
  onSyncLatestRegulations,
}) => {
  // Default to 'standalone' (Mode Polosan) so users can search laws cleanly without attaching to any draft
  const [connectionMode, setConnectionMode] = useState<'standalone' | 'connected'>('standalone');

  return (
    <div
      data-testid="dedicated-regulation-search-studio"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 space-y-5"
    >
      {/* Clean Studio Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#1E3A8A] text-white shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#18181B] dark:text-white tracking-tight">
              Cari Pasal, Undang-Undang &amp; Regulasi Indonesia
            </h1>
            <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
              {connectionMode === 'standalone'
                ? `Mode Polosan Aktif · Pencarian pasal murni & independen (${regulationSyncLabel || 'Sinkronisasi 2026'}).`
                : `Terhubung ke Draf: ${activeDoc.title} · Hasil dapat disisipkan langsung ke naskah.`}
            </p>
          </div>
        </div>

        {/* Clean Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Standalone vs Draft-Connected Segmented Control */}
          <div className="inline-flex items-center p-1 bg-[#F7F5F0] dark:bg-slate-800 border border-[#D6D0C4] dark:border-slate-700 rounded-lg">
            <button
              type="button"
              data-testid="regulation-mode-standalone-btn"
              onClick={() => setConnectionMode('standalone')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                connectionMode === 'standalone'
                  ? 'bg-white dark:bg-slate-900 text-[#1E3A8A] dark:text-blue-400 shadow-xs'
                  : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Mode Polosan</span>
            </button>
            <button
              type="button"
              data-testid="regulation-mode-connected-btn"
              onClick={() => setConnectionMode('connected')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                connectionMode === 'connected'
                  ? 'bg-white dark:bg-slate-900 text-[#1E3A8A] dark:text-blue-400 shadow-xs'
                  : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Hubungkan ke Draf</span>
            </button>
          </div>

          {onSyncLatestRegulations && (
            <button
              type="button"
              onClick={onSyncLatestRegulations}
              disabled={isSyncingRegulations}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#D6D0C4] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#18181B] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-60"
              title="Perbarui database peraturan & UU Indonesia terbaru"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400 ${isSyncingRegulations ? 'animate-spin' : ''}`} />
              <span>Sinkron UU</span>
            </button>
          )}

          {onOpenImportDocument && (
            <button
              type="button"
              data-testid="regulations-studio-import-doc-btn"
              onClick={() => {
                setConnectionMode('connected');
                onOpenImportDocument();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3A8A] dark:text-blue-300 bg-[#EFF6FF] dark:bg-blue-950/60 hover:bg-[#DBEAFE] border border-[#BFDBFE] dark:border-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Impor PDF</span>
            </button>
          )}

          {connectionMode === 'connected' && (
            <button
              type="button"
              data-testid="regulations-studio-go-to-editor-btn"
              onClick={onSwitchToEditor}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
            >
              <span>Editor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Studio Body */}
      <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-6 transition-colors">
        <RegulationSearchPanel
          documentTitle={activeDoc.title}
          connectionMode={connectionMode}
          onChangeConnectionMode={setConnectionMode}
          onConvertRegulationToClause={onConvertRegulationToClause}
          isAddingClause={isAddingClause}
          onNotify={onNotify}
          searchHistory={searchHistory}
          onRecordSearch={onRecordSearch}
          regulationSyncLabel={regulationSyncLabel}
        />
      </div>
    </div>
  );
};

