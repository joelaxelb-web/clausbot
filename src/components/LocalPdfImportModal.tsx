import React, { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  Check,
  AlertCircle,
  Copy,
  Sparkles,
  RefreshCw,
  Plus,
  ArrowRight,
  Shield,
  X,
  FileCode,
} from 'lucide-react';
import { LegalClause, LegalDocument } from '../types/legal';
import { LocalPdfParsedResult, parseLocalPdfFile } from '../utils/localPdfParser';

interface LocalPdfImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDocument: LegalDocument;
  onInsertClauses: (
    newClauses: LegalClause[],
    mode: 'append' | 'replace' | 'new_document',
    metadata?: { title?: string; documentNumber?: string; category?: string }
  ) => void;
  onNotify: (msg: string) => void;
}

export const LocalPdfImportModal: React.FC<LocalPdfImportModalProps> = ({
  isOpen,
  onClose,
  currentDocument,
  onInsertClauses,
  onNotify,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedResult, setParsedResult] = useState<LocalPdfParsedResult | null>(null);
  const [activeTab, setActiveTab] = useState<'clauses' | 'raw_text'>('clauses');
  const [editableRawText, setEditableRawText] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleProcessFile = async (file: File) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      onNotify('Format berkas tidak didukung. Mohon pilih file dokumen PDF (.pdf).');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      onNotify('Ukuran file PDF terlalu besar (maksimal 25MB).');
      return;
    }

    setIsProcessing(true);
    setParsedResult(null);

    try {
      const result = await parseLocalPdfFile(file);
      setParsedResult(result);
      setEditableRawText(result.fullText);
      if (result.success) {
        onNotify(
          `File PDF "${result.filename}" (${result.fileSizeFormatted}) berhasil dibaca & diekstrak (${result.clauses.length} pasal terdeteksi).`
        );
      } else {
        onNotify(result.error || 'Terjadi kendala saat membaca file PDF.');
      }
    } catch (err: any) {
      console.error('[handleProcessFile error]:', err);
      onNotify(`Gagal memproses file PDF: ${err?.message || 'Error tidak diketahui'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleCopyRawText = () => {
    if (!editableRawText) return;
    navigator.clipboard.writeText(editableRawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onNotify('Teks mentah hasil ekstraksi PDF berhasil disalin ke clipboard.');
  };

  const handleApply = (mode: 'append' | 'replace' | 'new_document') => {
    if (!parsedResult || parsedResult.clauses.length === 0) {
      onNotify('Belum ada klausul yang berhasil diekstrak untuk disisipkan.');
      return;
    }

    onInsertClauses(parsedResult.clauses, mode, {
      title: parsedResult.documentTitle,
      documentNumber: parsedResult.documentNumber,
      category: parsedResult.category,
    });

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="local-pdf-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs font-ui"
    >
      <div className="bg-white dark:bg-slate-900 border border-[#D6D0C4] dark:border-slate-700 rounded-xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#FAF9F6] dark:bg-slate-800/80 border-b border-[#E5E0D8] dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="local-pdf-modal-title"
                className="text-sm sm:text-base font-bold text-[#18181B] dark:text-white tracking-tight"
              >
                Impor &amp; Ekstrak Dokumen (.PDF) ke Workspace
              </h2>
              <p className="text-[11px] text-[#57534E] dark:text-slate-400">
                Pilih file PDF lokal untuk mengekstrak pasal otomatis — siap disunting, dikonsultasikan ke AI, atau diaudit kepatuhannya.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#78716C] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white rounded-md hover:bg-[#EAE6DE] dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="Tutup dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* File Selection / Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-5 text-center transition-all cursor-pointer ${
              isDragOver
                ? 'border-[#1E3A8A] dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/40 scale-[0.99]'
                : 'border-[#D6D0C4] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 hover:border-[#1E3A8A] dark:hover:border-blue-500'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              data-testid="local-pdf-modal-file-input"
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#18181B] dark:text-white">
                  Klik untuk Memilih File PDF atau Seret &amp; Lepaskan ke Sini
                </p>
                <p className="text-[11px] text-[#57534E] dark:text-slate-400 mt-0.5">
                  Mendukung berkas Kontrak, KAK, TOR, SPK, Penawaran Tender, atau Putusan (.pdf hingga 25MB)
                </p>
              </div>
              <button
                type="button"
                className="mt-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-blue-600 rounded-md transition-colors shadow-2xs pointer-events-none"
              >
                Pilih Berkas PDF Lokal
              </button>
            </div>
          </div>

          {/* Processing Spinner */}
          {isProcessing && (
            <div className="p-6 bg-[#EFF6FF] dark:bg-blue-950/40 border border-[#BFDBFE] dark:border-blue-800 rounded-lg text-center space-y-2.5">
              <RefreshCw className="w-6 h-6 text-[#1E3A8A] dark:text-blue-400 animate-spin mx-auto" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#1E3A8A] dark:text-blue-300">
                  Membaca dan Menganalisis Teks PDF...
                </p>
                <p className="text-[11px] text-[#57534E] dark:text-slate-400">
                  AI Vision &amp; Parser sedang mentranskripsikan dokumen dan menyusun struktur pasal-pasal standar Indonesia.
                </p>
              </div>
            </div>
          )}

          {/* Parsed Result Display */}
          {parsedResult && !isProcessing && (
            <div className="space-y-3.5 border border-[#E5E0D8] dark:border-slate-700 rounded-lg p-3 sm:p-4 bg-white dark:bg-slate-900">
              {/* File Info Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[#FAF9F6] dark:bg-slate-800/60 border border-[#E5E0D8] dark:border-slate-700 rounded-md text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="p-1.5 bg-red-600 text-white rounded text-[10px] font-bold">
                    PDF
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#18181B] dark:text-white truncate max-w-sm sm:max-w-md">
                      {parsedResult.filename}
                    </p>
                    <p className="text-[10px] text-[#57534E] dark:text-slate-400">
                      Ukuran: {parsedResult.fileSizeFormatted} · {parsedResult.clauses.length} Pasal Terdeteksi · Mode:{' '}
                      <span className="font-bold text-[#1E3A8A] dark:text-blue-400">
                        {parsedResult.source === 'ai_vision' ? 'Multimodal AI Vision' : 'Client Parser'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2 py-1 text-[11px] font-semibold text-[#57534E] dark:text-slate-300 hover:text-[#18181B] dark:hover:text-white border border-[#D6D0C4] dark:border-slate-600 rounded bg-white dark:bg-slate-800 hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    Ganti File PDF
                  </button>
                </div>
              </div>

              {/* View Tabs: Structured Clauses vs Raw Extracted Text */}
              <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-slate-700 pb-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('clauses')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      activeTab === 'clauses'
                        ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                        : 'text-[#57534E] dark:text-slate-400 hover:bg-[#FAF9F6] dark:hover:bg-slate-800'
                    }`}
                  >
                    Klausul &amp; Pasal Terstruktur ({parsedResult.clauses.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('raw_text')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      activeTab === 'raw_text'
                        ? 'bg-[#1E3A8A] dark:bg-blue-600 text-white shadow-2xs'
                        : 'text-[#57534E] dark:text-slate-400 hover:bg-[#FAF9F6] dark:hover:bg-slate-800'
                    }`}
                  >
                    Teks Mentah PDF
                  </button>
                </div>

                {activeTab === 'raw_text' && (
                  <button
                    type="button"
                    onClick={handleCopyRawText}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#18181B] dark:text-slate-200 bg-[#FAF9F6] dark:bg-slate-800 hover:bg-[#EAE6DE] border border-[#D6D0C4] dark:border-slate-700 rounded transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-400" />
                        <span>Salin Teks Mentah</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Tab 1: Structured Clauses Preview */}
              {activeTab === 'clauses' && (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {parsedResult.clauses.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[#78716C] dark:text-slate-400 bg-[#FAF9F6] dark:bg-slate-800 rounded-md">
                      Tidak ada pasal terstruktur yang dapat dipisahkan secara otomatis. Silakan buka tab &ldquo;Teks Mentah PDF&rdquo; untuk melihat teks lengkap.
                    </div>
                  ) : (
                    parsedResult.clauses.map((clause, idx) => (
                      <div
                        key={clause.id || idx}
                        className="p-3 bg-[#FAF9F6] dark:bg-slate-800/60 border border-[#E5E0D8] dark:border-slate-700 rounded-md space-y-1.5 text-xs font-legal"
                      >
                        <div className="flex items-center justify-between gap-2 font-ui">
                          <div className="flex items-center gap-2">
                            <span className="font-code font-bold text-[#1E3A8A] dark:text-blue-400">
                              {clause.number}:
                            </span>
                            <span className="font-bold text-[#18181B] dark:text-white">{clause.title}</span>
                          </div>
                          <span
                            className={`px-2 py-0.2 rounded text-[9.5px] font-semibold ${
                              clause.riskLevel === 'Kritis'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                : clause.riskLevel === 'Perhatian'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}
                          >
                            {clause.riskLevel || 'Standar'}
                          </span>
                        </div>
                        <div className="space-y-1 text-[#3F3F46] dark:text-slate-300 text-[11px] leading-relaxed">
                          {(clause.content || []).map((ayat: string, aIdx: number) => (
                            <p key={aIdx}>{ayat}</p>
                          ))}
                        </div>
                        {clause.legalBasis && (
                          <div className="pt-1 border-t border-[#EAE6DE] dark:border-slate-700 text-[10px] text-[#78716C] dark:text-slate-400 font-ui flex items-center gap-1">
                            <Shield className="w-3 h-3 text-[#1E3A8A] dark:text-blue-400" />
                            <span>Dasar Hukum: {clause.legalBasis}</span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: Raw Text Editor Preview */}
              {activeTab === 'raw_text' && (
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[#57534E] dark:text-slate-400">
                    Transkripsi Teks Lengkap (Dapat diedit sebelum disisipkan):
                  </label>
                  <textarea
                    rows={10}
                    value={editableRawText}
                    onChange={(e) => setEditableRawText(e.target.value)}
                    className="w-full p-2.5 text-xs font-mono bg-[#FAF9F6] dark:bg-slate-800 text-[#18181B] dark:text-slate-100 border border-[#D6D0C4] dark:border-slate-700 rounded-md focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A]"
                    placeholder="Teks hasil ekstraksi PDF..."
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="px-5 py-3.5 bg-[#FAF9F6] dark:bg-slate-800/80 border-t border-[#E5E0D8] dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-[#57534E] dark:text-slate-400">
            Dokumen Aktif: <strong className="text-[#18181B] dark:text-white">{currentDocument.title}</strong>{' '}
            ({currentDocument.clauses.length} Pasal saat ini)
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-[#57534E] dark:text-slate-300 hover:text-[#18181B] dark:hover:text-white bg-white dark:bg-slate-800 border border-[#D6D0C4] dark:border-slate-600 rounded-md transition-colors cursor-pointer"
            >
              Batal
            </button>

            {parsedResult && parsedResult.clauses.length > 0 && (
              <>
                <button
                  type="button"
                  data-testid="btn-insert-pdf-append"
                  onClick={() => handleApply('append')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-md transition-all shadow-xs cursor-pointer"
                  title="Sisipkan seluruh klausul hasil ekstraksi PDF ke akhir dokumen yang sedang dibuka"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambahkan (+{parsedResult.clauses.length} Pasal)</span>
                </button>

                <button
                  type="button"
                  data-testid="btn-insert-pdf-replace"
                  onClick={() => handleApply('replace')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#18181B] dark:text-slate-100 bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-slate-700 border border-amber-300 dark:border-amber-700 rounded-md transition-colors cursor-pointer"
                  title="Gantikan pasal-pasal dokumen saat ini dengan klausul dari PDF"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                  <span>Gantikan Naskah</span>
                </button>

                <button
                  type="button"
                  data-testid="btn-insert-pdf-new"
                  onClick={() => handleApply('new_document')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] dark:text-blue-300 bg-[#EFF6FF] dark:bg-blue-950/60 hover:bg-[#DBEAFE] border border-[#BFDBFE] dark:border-blue-800 rounded-md transition-colors cursor-pointer"
                  title="Buka klausul PDF sebagai draf dokumen baru di arsip"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Muat sebagai Dokumen Baru</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
