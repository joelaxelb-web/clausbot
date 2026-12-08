import React, { useRef, useEffect, useState } from 'react';
import {
  MessageSquare,
  Sparkles,
  Send,
  Mic,
  Copy,
  Check,
  ArrowRight,
  ExternalLink,
  Bot,
  User,
  Scale,
  FileText,
  Upload,
  RefreshCw,
} from 'lucide-react';
import { LegalDocument, LegalChatMessage } from '../types/legal';
import { FormattedLegalText } from './FormattedLegalText';

export interface DedicatedLegalConsultantStudioProps {
  activeDoc: LegalDocument;
  documents?: LegalDocument[];
  onSelectDocument?: (docId: string) => void;
  onOpenImportDocument?: () => void;
  chatMessages: LegalChatMessage[];
  consultantInput: string;
  onChangeConsultantInput: (val: string) => void;
  isConsulting: boolean;
  onSendConsultation: (questionText?: string) => void;
  focusedClauseForChat: string;
  onChangeFocusedClause: (clauseNumber: string) => void;
  onOpenVoiceDictation?: () => void;
  onSwitchToEditor: () => void;
  onNotify?: (msg: string) => void;
  regulationSyncLabel?: string;
}

export const DedicatedLegalConsultantStudio: React.FC<DedicatedLegalConsultantStudioProps> = ({
  activeDoc,
  documents = [],
  onSelectDocument,
  onOpenImportDocument,
  chatMessages,
  consultantInput,
  onChangeConsultantInput,
  isConsulting,
  onSendConsultation,
  focusedClauseForChat,
  onChangeFocusedClause,
  onOpenVoiceDictation,
  onSwitchToEditor,
  onNotify,
  regulationSyncLabel,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isConsulting]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    if (onNotify) onNotify('Teks telaah hukum berhasil disalin ke clipboard.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickQuestions = [
    'Identifikasi celah risiko wanprestasi & ganti rugi dalam kontrak ini',
    'Rujukan dasar hukum KUHPerdata & KUHP 2026 yang relevan',
    'Bagaimana merumuskan klausul pelindungan data sesuai UU PDP?',
    'Saran perbaikan redaksi klausul agar lebih adil dan berkepastian hukum',
  ];

  return (
    <div
      data-testid="dedicated-legal-consultant-studio"
      className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 space-y-5"
    >
      {/* Clean Studio Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#1E3A8A] text-white shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#18181B] dark:text-white tracking-tight">
              Konsultan Hukum AI
            </h1>
            <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
              Konsultasikan risiko klausul, dasar hukum terbaru ({regulationSyncLabel || 'Regulasi RI 2026'}), atau impor dokumen PDF untuk ditelaah langsung.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenImportDocument && (
            <button
              type="button"
              data-testid="consultant-studio-import-doc-btn"
              onClick={onOpenImportDocument}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E3A8A] dark:text-blue-300 bg-[#EFF6FF] dark:bg-blue-950/60 hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60 border border-[#BFDBFE] dark:border-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Impor Dokumen (.PDF)</span>
            </button>
          )}
          <button
            type="button"
            data-testid="consultant-studio-go-to-editor-btn"
            onClick={onSwitchToEditor}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            <span>Buka Editor Naskah</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Consultant Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Side: Context & Quick Prompts (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Active Contract Info & Document Picker */}
          <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#18181B] dark:text-white">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#1E3A8A] dark:text-blue-400" />
                <span>Dokumen Rujukan</span>
              </span>
              {onOpenImportDocument && (
                <button
                  type="button"
                  onClick={onOpenImportDocument}
                  className="text-[11px] font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  + Impor PDF
                </button>
              )}
            </div>

            {documents.length > 1 && onSelectDocument ? (
              <select
                value={activeDoc.id}
                onChange={(e) => onSelectDocument(e.target.value)}
                aria-label="Pilih dokumen rujukan konsultasi"
                className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-[#D6D0C4] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800 text-[#18181B] dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
              >
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.title} ({doc.clauses.length} Pasal)
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3 rounded-lg bg-[#FAF9F6] dark:bg-slate-800/60 border border-[#E5E0D8] dark:border-slate-800 space-y-1">
                <div className="text-xs font-bold text-[#18181B] dark:text-slate-100">
                  {activeDoc.title}
                </div>
                <div className="text-[11px] text-[#78716C] dark:text-slate-400">
                  {activeDoc.documentNumber} · {activeDoc.clauses.length} Pasal
                </div>
              </div>
            )}

            {/* Focused Clause Selector */}
            <div className="space-y-1.5">
              <label
                htmlFor="consultant-clause-focus-select"
                className="text-xs font-semibold text-[#18181B] dark:text-slate-200"
              >
                Fokus Pertanyaan Pasal:
              </label>
              <select
                id="consultant-clause-focus-select"
                data-testid="consultant-clause-focus-select"
                value={focusedClauseForChat}
                onChange={(e) => onChangeFocusedClause(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D6D0C4] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#18181B] dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
              >
                <option value="Seluruh Dokumen">Seluruh Pasal dalam Dokumen</option>
                {activeDoc.clauses.map((c, i) => (
                  <option key={i} value={`${c.number} - ${c.title}`}>
                    {c.number}: {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Questions Card */}
          <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-2.5">
            <h3 className="text-xs font-bold text-[#18181B] dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Pertanyaan Cepat Konsultasi:</span>
            </h3>

            <div className="space-y-1.5">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSendConsultation(q)}
                  className="w-full text-left p-2.5 rounded-lg text-xs font-medium text-[#1E3A8A] dark:text-blue-300 bg-[#EFF6FF] dark:bg-blue-950/50 hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60 border border-[#BFDBFE] dark:border-blue-900 transition-colors cursor-pointer leading-snug"
                >
                  &quot;{q}&quot;
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Conversation Area & Prompt Input (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-800 rounded-xl shadow-xs flex flex-col h-[750px] overflow-hidden">
          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#FAFAF8] dark:bg-slate-900/40">
            {chatMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] dark:bg-slate-800 text-[#1E3A8A] dark:text-blue-400 flex items-center justify-center shadow-xs">
                  <Bot className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-[#18181B] dark:text-white">
                  Konsultasikan Klausul &amp; Risiko Hukum Anda
                </h3>
                <p className="text-xs text-[#57534E] dark:text-slate-400 max-w-md">
                  Tanyakan hal apa pun mengenai perjanjian kerja sama, dasar hukum KUHPerdata, potensi wanprestasi, denda keterlambatan, atau rekomendasi klausul perlindungan.
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => {
                const isAssistant = msg.role !== 'user';

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isAssistant ? 'items-start' : 'items-start flex-row-reverse'}`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isAssistant
                          ? 'bg-[#1E3A8A] text-white shadow-xs'
                          : 'bg-zinc-800 text-white'
                      }`}
                    >
                      {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>

                    {/* Bubble Content */}
                    <div
                      className={`max-w-[85%] rounded-xl p-4 text-xs leading-relaxed space-y-2.5 shadow-2xs ${
                        isAssistant
                          ? 'bg-white dark:bg-slate-800 text-[#18181B] dark:text-slate-100 border border-[#E5E0D8] dark:border-slate-700'
                          : 'bg-[#1E3A8A] text-white'
                      }`}
                    >
                      <FormattedLegalText text={msg.text} isInverted={!isAssistant} />

                      {/* Cited Legal Sources */}
                      {isAssistant && msg.sources && msg.sources.length > 0 && (
                        <div className="pt-2 border-t border-[#E5E0D8] dark:border-slate-700 space-y-1">
                          <div className="text-[10px] font-bold text-[#78716C] dark:text-slate-400 uppercase tracking-wider">
                            Rujukan Regulasi Resmi:
                          </div>
                          <div className="space-y-1">
                            {msg.sources.map((src, i) => (
                              <a
                                key={i}
                                href={src.uri}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#1E3A8A] dark:text-blue-400 hover:underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>{src.title}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Bubble Action Controls */}
                      {isAssistant && (
                        <div className="flex items-center justify-between pt-1 text-[10.5px] text-[#78716C] dark:text-slate-400">
                          <span>{msg.timestamp}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 hover:text-[#18181B] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Salin Jawaban</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Consulting Loading State */}
            {isConsulting && (
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-[#E5E0D8] dark:border-slate-700 text-xs text-[#57534E] dark:text-slate-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#1E3A8A] animate-pulse" />
                  <span>Konsultan AI sedang menelaah hukum positif dan merumuskan analisis...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Input Box */}
          <div className="p-3 sm:p-4 border-t border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <div className="relative">
              <textarea
                ref={inputRef}
                rows={2}
                value={consultantInput}
                onChange={(e) => onChangeConsultantInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    if (!isConsulting && consultantInput.trim()) {
                      onSendConsultation();
                    }
                  }
                }}
                placeholder="Ajukan pertanyaan hukum spesifik mengenai draf ini (atau tekan Ctrl+Enter untuk kirim)..."
                className="w-full px-3.5 py-2.5 pr-24 text-xs text-[#18181B] dark:text-slate-100 bg-[#FAF9F6] dark:bg-slate-800 border border-[#D6D0C4] dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#1E3A8A] resize-none leading-relaxed"
              />

              <div className="absolute right-2.5 bottom-3 flex items-center gap-1.5">
                {onOpenVoiceDictation && (
                  <button
                    type="button"
                    onClick={onOpenVoiceDictation}
                    className="p-1.5 rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors shadow-2xs cursor-pointer"
                    title="Diktekan pertanyaan Anda dengan suara (Mikrofon)"
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  data-testid="consultant-send-btn"
                  disabled={isConsulting || !consultantInput.trim()}
                  onClick={() => onSendConsultation()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-[#1E3A8A] hover:bg-[#172E6E] disabled:opacity-40 disabled:pointer-events-none rounded-lg transition-colors shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim</span>
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#78716C] dark:text-slate-400">
              <span>Konsultasi hukum real-time berpedoman pada KUHPerdata &amp; Yurisprudensi Indonesia.</span>
              <span className="font-code text-[10px]">Ctrl+Enter untuk kirim</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
