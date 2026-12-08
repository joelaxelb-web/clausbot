import React from 'react';
import {
  Download,
  FileDown,
  FileText,
  Briefcase,
  X,
  Stamp,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  FolderOpen,
  MessageSquare,
} from 'lucide-react';
import { LegalDocument } from '../types/legal';
import {
  exportToWordDoc,
  exportToPdf,
  formatFilenameFromDocTitle,
  generateOrganizedFilename,
} from '../utils/exportDocument';

export interface SeparateDownloadCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDoc: LegalDocument;
  proposals: LegalDocument[];
  selectedProposalId: string;
  onSelectProposalId: (id: string) => void;
  pdfWatermarkEnabled: boolean;
  onTogglePdfWatermark: (enabled: boolean) => void;
  pdfWatermarkText: string;
  onChangePdfWatermarkText: (text: string) => void;
  onOpenProposalStudio: () => void;
  onNotify?: (msg: string) => void;
}

export const SeparateDownloadCenterModal: React.FC<SeparateDownloadCenterModalProps> = ({
  isOpen,
  onClose,
  activeDoc,
  proposals,
  selectedProposalId,
  onSelectProposalId,
  pdfWatermarkEnabled,
  onTogglePdfWatermark,
  pdfWatermarkText,
  onChangePdfWatermarkText,
  onOpenProposalStudio,
  onNotify,
}) => {
  if (!isOpen) return null;

  const [includeCommentsInPdf, setIncludeCommentsInPdf] = React.useState<boolean>(true);

  const activeProposal =
    proposals.find((p) => p.id === selectedProposalId) || proposals[0];

  const legalDocxName = generateOrganizedFilename(activeDoc, 'docx', 'legal');
  const legalPdfName = generateOrganizedFilename(activeDoc, 'pdf', 'legal');

  const proposalDocxName = activeProposal
    ? generateOrganizedFilename(activeProposal, 'docx', 'business')
    : 'proposal_bisnis.docx';
  const proposalPdfName = activeProposal
    ? generateOrganizedFilename(activeProposal, 'pdf', 'business')
    : 'proposal_bisnis.pdf';

  const handleDownloadLegalDocx = () => {
    exportToWordDoc(activeDoc, 'legal');
    onNotify?.(`Dokumen Hukum berhasil diunduh: ${legalDocxName}`);
  };

  const handleDownloadLegalPdf = () => {
    exportToPdf(activeDoc, {
      watermarkEnabled: pdfWatermarkEnabled,
      watermarkText: (pdfWatermarkText || 'DRAFT').trim().toUpperCase(),
      documentType: 'legal',
      includeCommentsAppendix: includeCommentsInPdf,
      comments: activeDoc.comments,
    });
    onNotify?.(`Dokumen Hukum berhasil diekspor ke PDF: ${legalPdfName}`);
  };

  const handleDownloadProposalDocx = () => {
    if (!activeProposal) return;
    exportToWordDoc(activeProposal, 'business');
    onNotify?.(`Proposal Bisnis/Tender berhasil diunduh: ${proposalDocxName}`);
  };

  const handleDownloadProposalPdf = () => {
    if (!activeProposal) return;
    exportToPdf(activeProposal, {
      documentType: 'business',
      includeCommentsAppendix: includeCommentsInPdf,
      comments: activeProposal.comments,
    });
    onNotify?.(`Proposal Bisnis/Tender berhasil diekspor ke PDF: ${proposalPdfName}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="separate-download-center-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-[#D6D0C4] overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E5E0D8] bg-[#F7F5F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#1E3A8A] text-white rounded-lg shadow-xs">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#18181B] tracking-tight">
                Pusat Unduh Dokumen Terpisah (Dedicated Download Center)
              </h2>
              <p className="text-xs text-[#57534E]">
                Konfigurasi unduh dipisahkan tegas antara <strong>Dokumen Hukum</strong> dan{' '}
                <strong>Proposal Bisnis &amp; Tender</strong>. Nama file otomatis disesuaikan dengan judul naskah.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#78716C] hover:text-[#18181B] hover:bg-[#EFECE6] rounded-md transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Two Distinct Download Sections */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 bg-[#FAFAF8]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* ========================================================================= */}
            {/* SECTION 1: LEGAL DOCUMENTS CONFIGURATION */}
            {/* ========================================================================= */}
            <div
              data-testid="modal-section-legal-documents"
              className="bg-white border-2 border-[#BFDBFE] rounded-xl p-4 flex flex-col justify-between shadow-xs relative"
            >
              <div className="absolute top-0 right-0 bg-[#1E3A8A] text-white px-3 py-0.5 text-[10px] font-code font-bold uppercase rounded-bl tracking-wider flex items-center gap-1">
                <FileText className="w-3 h-3" />
                <span>Bagian 1: Dokumen Hukum</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A8A] pt-1">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>DRAF DOKUMEN HUKUM (LEGAL DOCUMENTS)</span>
                </div>

                <div className="p-3 bg-[#EFF6FF]/60 border border-[#BFDBFE] rounded-lg space-y-1.5">
                  <div className="text-[10px] font-code font-bold uppercase tracking-wider text-[#1E3A8A]">
                    Sumber Data: Editor Kontrak Aktif
                  </div>
                  <div className="text-xs font-bold text-[#18181B] line-clamp-2" title={activeDoc.title}>
                    {activeDoc.title}
                  </div>
                  <div className="text-[11px] text-[#57534E] flex flex-wrap items-center gap-2 font-code">
                    <span>No: {activeDoc.documentNumber}</span>
                    <span>·</span>
                    <span>{activeDoc.clauses.length} Pasal</span>
                    <span>·</span>
                    <span>{activeDoc.category}</span>
                  </div>
                </div>

                {/* Auto File Name Preview */}
                <div className="p-2.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-1">
                  <div className="text-[10px] font-code text-[#78716C] uppercase font-semibold">
                    Nama File Otomatis Sesuai Judul:
                  </div>
                  <div className="text-xs font-code font-semibold text-emerald-800 break-all flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                    <span>{legalDocxName}</span>
                  </div>
                </div>

                {/* Watermark Configuration for Legal PDF */}
                <div className="p-2.5 bg-stone-50 border border-[#E5E0D8] rounded-md space-y-1.5">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#18181B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pdfWatermarkEnabled}
                      onChange={(e) => onTogglePdfWatermark(e.target.checked)}
                      className="rounded border-[#D6D0C4] text-[#1E3A8A] focus:ring-[#1E3A8A]"
                    />
                    <Stamp className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>Aktifkan Watermark Diagonal pada PDF</span>
                  </label>
                  {pdfWatermarkEnabled && (
                    <div className="flex items-center gap-1 pl-5">
                      <select
                        value={
                          ['DRAFT', 'CONFIDENTIAL', 'RAHASIA', 'SALINAN RESMI'].includes(
                            pdfWatermarkText.toUpperCase()
                          )
                            ? pdfWatermarkText.toUpperCase()
                            : 'CUSTOM'
                        }
                        onChange={(e) => {
                          if (e.target.value !== 'CUSTOM') {
                            onChangePdfWatermarkText(e.target.value);
                          }
                        }}
                        className="text-[11px] font-semibold text-[#1E3A8A] bg-white border border-[#D6D0C4] rounded px-1.5 py-0.5"
                      >
                        <option value="DRAFT">DRAFT</option>
                        <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                        <option value="RAHASIA">RAHASIA</option>
                        <option value="SALINAN RESMI">SALINAN RESMI</option>
                        <option value="CUSTOM">Kustom...</option>
                      </select>
                      <input
                        type="text"
                        value={pdfWatermarkText}
                        onChange={(e) => onChangePdfWatermarkText(e.target.value.toUpperCase())}
                        placeholder="DRAFT / CONFIDENTIAL"
                        className="w-28 px-1.5 py-0.5 text-[11px] font-code font-semibold text-[#18181B] bg-white border border-[#D6D0C4] rounded"
                      />
                    </div>
                  )}
                </div>

                {/* Thread Komentar Appendix Configuration for Legal PDF */}
                <div className="p-2.5 bg-blue-50/60 border border-blue-200 rounded-md">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#18181B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeCommentsInPdf}
                      onChange={(e) => setIncludeCommentsInPdf(e.target.checked)}
                      className="rounded border-[#D6D0C4] text-[#1E3A8A] focus:ring-[#1E3A8A]"
                    />
                    <MessageSquare className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>
                      Sertakan Lampiran Thread Komentar ({activeDoc.comments?.length || 0} Masukan Review)
                    </span>
                  </label>
                  <p className="text-[10px] text-[#57534E] pl-5 pt-0.5">
                    Menambahkan halaman lampiran resmi hasil reviu, usulan redaksi tandingan, dan status penyelesaian.
                  </p>
                </div>
              </div>

              {/* Action Buttons for Legal Documents */}
              <div className="pt-4 border-t border-[#E5E0D8] mt-4 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="modal-download-legal-docx-btn"
                    onClick={handleDownloadLegalDocx}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#18181B] bg-white hover:bg-[#F5F2EB] border border-[#D6D0C4] rounded-md transition-colors cursor-pointer shadow-2xs"
                    title={`Unduh naskah hukum aktif ke format Word: ${legalDocxName}`}
                  >
                    <Download className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>Unduh .DOCX Hukum</span>
                  </button>

                  <button
                    type="button"
                    data-testid="modal-download-legal-pdf-btn"
                    onClick={handleDownloadLegalPdf}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors cursor-pointer shadow-2xs"
                    title={`Ekspor naskah hukum aktif ke format PDF: ${legalPdfName}`}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Ekspor PDF Hukum</span>
                  </button>
                </div>
                <p className="text-[10px] text-[#78716C] text-center">
                  Data diambil dari naskah hukum aktif pada Editor Akta.
                </p>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* SECTION 2: BUSINESS PROPOSALS & TENDERS CONFIGURATION */}
            {/* ========================================================================= */}
            <div
              data-testid="modal-section-business-proposals"
              className="bg-white border-2 border-emerald-300 rounded-xl p-4 flex flex-col justify-between shadow-xs relative"
            >
              <div className="absolute top-0 right-0 bg-emerald-800 text-white px-3 py-0.5 text-[10px] font-code font-bold uppercase rounded-bl tracking-wider flex items-center gap-1">
                <Briefcase className="w-3 h-3" />
                <span>Bagian 2: Proposal &amp; Tender</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 pt-1">
                  <Briefcase className="w-4 h-4 shrink-0 text-emerald-700" />
                  <span>PROPOSAL BISNIS &amp; TENDER (PROPOSALS &amp; TENDERS)</span>
                </div>

                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-code font-bold uppercase tracking-wider text-emerald-800">
                      Sumber Data: Studio Proposal &amp; LPSE
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProposalStudio();
                      }}
                      className="text-[10.5px] font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Buka Studio</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>

                  <label
                    htmlFor="modal-select-proposal-id"
                    className="block text-[11px] font-semibold text-[#18181B]"
                  >
                    Pilih Proposal yang Ingin Diunduh:
                  </label>
                  <select
                    id="modal-select-proposal-id"
                    data-testid="modal-select-proposal-id"
                    value={selectedProposalId}
                    onChange={(e) => onSelectProposalId(e.target.value)}
                    className="w-full text-xs font-semibold text-[#18181B] bg-white border border-emerald-300 rounded px-2.5 py-1.5 focus:outline-none focus:border-emerald-600"
                  >
                    {proposals.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.documentNumber})
                      </option>
                    ))}
                  </select>

                  {activeProposal && (
                    <div className="text-[11px] text-[#57534E] flex flex-wrap items-center gap-2 font-code pt-0.5">
                      <span>Kategori: {activeProposal.category}</span>
                      <span>·</span>
                      <span>{activeProposal.clauses.length} Bab</span>
                    </div>
                  )}
                </div>

                {/* Auto File Name Preview for Proposal */}
                <div className="p-2.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-1">
                  <div className="text-[10px] font-code text-[#78716C] uppercase font-semibold">
                    Nama File Otomatis Sesuai Judul:
                  </div>
                  <div className="text-xs font-code font-semibold text-emerald-800 break-all flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                    <span>{proposalDocxName}</span>
                  </div>
                </div>

                <div className="p-2.5 bg-emerald-50/50 border border-emerald-200 rounded-md text-[11px] text-emerald-950 leading-relaxed">
                  Dokumen proposal memuat susunan resmi: Ringkasan Eksekutif, Solusi Teknis, Metodologi, RAB/BoQ, SLA, dan Pakta Integritas.
                </div>

                {/* Thread Komentar Appendix Configuration for Proposal PDF */}
                <div className="p-2.5 bg-white border border-emerald-300 rounded-md">
                  <label className="flex items-center gap-2 text-xs font-medium text-emerald-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeCommentsInPdf}
                      onChange={(e) => setIncludeCommentsInPdf(e.target.checked)}
                      className="rounded border-emerald-300 text-emerald-700 focus:ring-emerald-700"
                    />
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                    <span>
                      Sertakan Lampiran Thread Komentar ({activeProposal?.comments?.length || 0} Masukan)
                    </span>
                  </label>
                  <p className="text-[10px] text-[#57534E] pl-5 pt-0.5">
                    Mendokumentasikan catatan negosiasi, syarat komersial khusus, dan catatan reviewer.
                  </p>
                </div>
              </div>

              {/* Action Buttons for Proposals & Tenders */}
              <div className="pt-4 border-t border-emerald-200 mt-4 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="modal-download-proposal-docx-btn"
                    onClick={handleDownloadProposalDocx}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-950 bg-white hover:bg-emerald-50 border border-emerald-300 rounded-md transition-colors cursor-pointer shadow-2xs"
                    title={`Unduh naskah proposal ke format Word: ${proposalDocxName}`}
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Unduh .DOCX Proposal</span>
                  </button>

                  <button
                    type="button"
                    data-testid="modal-download-proposal-pdf-btn"
                    onClick={handleDownloadProposalPdf}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors cursor-pointer shadow-2xs"
                    title={`Ekspor naskah proposal ke format PDF: ${proposalPdfName}`}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Ekspor PDF Proposal</span>
                  </button>
                </div>
                <p className="text-[10px] text-[#78716C] text-center">
                  Data diambil dari proposal bisnis/tender terpilih di Studio Proposal.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#E5E0D8] bg-[#F7F5F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Format berkas resmi .DOCX &amp; PDF siap pakai tanpa perlu rename ulang manual.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-[#18181B] bg-white border border-[#D6D0C4] hover:bg-[#EFECE6] rounded-md transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
