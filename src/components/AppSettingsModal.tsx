import React from 'react';
import {
  Settings,
  Sun,
  Moon,
  Laptop,
  Check,
  X,
  Maximize2,
  PanelLeftOpen,
  Languages,
  Cloud,
  Stamp,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Monitor,
} from 'lucide-react';

import { SocketConnectionStatus } from '../utils/socket';

export interface AppSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeMode: 'light' | 'dark' | 'system';
  onChangeTheme: (mode: 'light' | 'dark' | 'system') => void;
  isSidebarCollapsed: boolean;
  onToggleSidebarCollapsed: (collapsed: boolean) => void;
  activeDocumentLanguage: 'id' | 'en';
  onToggleDocumentLanguage: () => void;
  socketStatus: SocketConnectionStatus;
  driveToken: string | null;
  onOpenGoogleDriveModal: () => void;
  pdfWatermarkEnabled: boolean;
  onTogglePdfWatermark: (enabled: boolean) => void;
  pdfWatermarkText: string;
  onChangePdfWatermarkText: (text: string) => void;
  includeCommentsInPdf: boolean;
  onToggleIncludeCommentsInPdf: (enabled: boolean) => void;
  emailAlertsEnabled?: boolean;
  onToggleEmailAlerts?: (enabled: boolean) => void;
}

export const AppSettingsModal: React.FC<AppSettingsModalProps> = ({
  isOpen,
  onClose,
  themeMode,
  onChangeTheme,
  isSidebarCollapsed,
  onToggleSidebarCollapsed,
  activeDocumentLanguage,
  onToggleDocumentLanguage,
  socketStatus,
  driveToken,
  onOpenGoogleDriveModal,
  pdfWatermarkEnabled,
  onTogglePdfWatermark,
  pdfWatermarkText,
  onChangePdfWatermarkText,
  includeCommentsInPdf,
  onToggleIncludeCommentsInPdf,
  emailAlertsEnabled = true,
  onToggleEmailAlerts,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="app-settings-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white dark:bg-slate-900 text-[#18181B] dark:text-slate-100 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-[#D6D0C4] dark:border-slate-800 overflow-hidden transition-colors">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E5E0D8] dark:border-slate-800 bg-[#F7F5F0] dark:bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#1E3A8A] text-white rounded-lg shadow-xs">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-[#18181B] dark:text-white">
                Pengaturan Tampilan &amp; Aplikasi
              </h2>
              <p className="text-xs text-[#57534E] dark:text-slate-400">
                Sesuaikan mode tema gelap/terang, kenyamanan layar laptop, dan preferensi kerja Anda.
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-settings-modal-btn"
            onClick={onClose}
            className="p-1.5 text-[#78716C] hover:text-[#18181B] dark:text-slate-400 dark:hover:text-white hover:bg-[#EFECE6] dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
            title="Tutup Pengaturan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 bg-[#FAFAF8] dark:bg-slate-900/60 divide-y divide-[#E5E0D8] dark:divide-slate-800">
          {/* SECTION 1: MODE TEMA (GELAP & TERANG) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#18181B] dark:text-white flex items-center gap-2">
                  <span>Mode Tema Tampilan</span>
                  <span className="text-[10px] font-code font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-[#1E3A8A] dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {themeMode === 'dark' ? '🌙 Mode Gelap Aktif' : themeMode === 'light' ? '☀️ Mode Terang Aktif' : '💻 Ikuti Sistem Aktif'}
                  </span>
                </h3>
                <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
                  Pilih gaya visual antarmuka yang paling nyaman untuk mata Anda saat menyusun dokumen.
                </p>
              </div>
            </div>

            {/* Segmented Switch Bar with High Contrast Icons */}
            <div
              data-testid="theme-segmented-switch-bar"
              className="p-1 bg-[#EAE6DE] dark:bg-slate-800 rounded-xl grid grid-cols-3 gap-1 border border-[#D6D0C4] dark:border-slate-700 shadow-inner"
            >
              {/* Segment 1: Light */}
              <button
                type="button"
                data-testid="segmented-theme-light-btn"
                onClick={() => onChangeTheme('light')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  themeMode === 'light'
                    ? 'bg-white text-[#18181B] shadow-md ring-1 ring-black/5 dark:text-slate-900'
                    : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                <div className="w-5 h-5 rounded-full flex items-center justify-center bg-amber-400 text-amber-950 shadow-xs">
                  <Sun className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
                <span>Terang</span>
              </button>

              {/* Segment 2: Dark */}
              <button
                type="button"
                data-testid="segmented-theme-dark-btn"
                onClick={() => onChangeTheme('dark')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  themeMode === 'dark'
                    ? 'bg-slate-950 text-white shadow-md ring-1 ring-blue-500/50'
                    : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                <div className="w-5 h-5 rounded-full flex items-center justify-center bg-indigo-600 text-white shadow-xs">
                  <Moon className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
                <span>Gelap</span>
              </button>

              {/* Segment 3: System */}
              <button
                type="button"
                data-testid="segmented-theme-system-btn"
                onClick={() => onChangeTheme('system')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  themeMode === 'system'
                    ? 'bg-white dark:bg-slate-700 text-[#1E3A8A] dark:text-blue-300 shadow-md ring-1 ring-black/5'
                    : 'text-[#57534E] dark:text-slate-400 hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                <div className="w-5 h-5 rounded-full flex items-center justify-center bg-[#1E3A8A] text-white shadow-xs">
                  <Laptop className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
                <span>Sistem</span>
              </button>
            </div>

            {/* Proportional Preview Cards with Rich Visual Accents */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* Card 1: Light Theme */}
              <div
                onClick={() => onChangeTheme('light')}
                className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                  themeMode === 'light'
                    ? 'border-[#1E3A8A] bg-amber-50/20 ring-2 ring-[#1E3A8A]/20 shadow-sm'
                    : 'border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-[#BFDBFE]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 border border-amber-300 flex items-center justify-center shadow-xs">
                      <Sun className="w-4.5 h-4.5 stroke-[2.5]" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#18181B] dark:text-white">
                        Mode Terang
                      </div>
                      <div className="text-[10px] text-[#78716C] dark:text-slate-400">
                        Klasik &amp; Bersih
                      </div>
                    </div>
                  </div>
                  {themeMode === 'light' && (
                    <span className="w-5 h-5 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Mini Mockup Window */}
                <div className="p-2 rounded-md bg-[#F7F5F0] border border-[#D6D0C4] space-y-1">
                  <div className="h-1.5 w-12 bg-[#1E3A8A] rounded-full" />
                  <div className="h-1 w-full bg-[#D6D0C4] rounded-full" />
                  <div className="h-1 w-3/4 bg-[#E5E0D8] rounded-full" />
                </div>

                <p className="text-[11px] text-[#57534E] dark:text-slate-300 leading-snug">
                  Kertas akta hukum standar notariat dengan kontras tajam &amp; jelas.
                </p>
              </div>

              {/* Card 2: Dark Theme */}
              <div
                onClick={() => onChangeTheme('dark')}
                className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                  themeMode === 'dark'
                    ? 'border-blue-500 bg-slate-950/80 ring-2 ring-blue-500/30 shadow-sm'
                    : 'border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-700 flex items-center justify-center shadow-xs">
                      <Moon className="w-4.5 h-4.5 stroke-[2.5]" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#18181B] dark:text-white">
                        Mode Gelap
                      </div>
                      <div className="text-[10px] text-[#78716C] dark:text-slate-400">
                        Midnight Navy
                      </div>
                    </div>
                  </div>
                  {themeMode === 'dark' && (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Mini Mockup Window */}
                <div className="p-2 rounded-md bg-slate-900 border border-slate-700 space-y-1">
                  <div className="h-1.5 w-12 bg-blue-500 rounded-full" />
                  <div className="h-1 w-full bg-slate-700 rounded-full" />
                  <div className="h-1 w-3/4 bg-slate-800 rounded-full" />
                </div>

                <p className="text-[11px] text-[#57534E] dark:text-slate-300 leading-snug">
                  Latar redup ramah di mata untuk kenyamanan bekerja di malam hari.
                </p>
              </div>

              {/* Card 3: Auto System */}
              <div
                onClick={() => onChangeTheme('system')}
                className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                  themeMode === 'system'
                    ? 'border-[#1E3A8A] dark:border-blue-500 bg-blue-50/20 dark:bg-slate-800 ring-2 ring-[#1E3A8A]/20 dark:ring-blue-500/20 shadow-sm'
                    : 'border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-[#BFDBFE]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-[#1E3A8A] dark:text-blue-300 border border-blue-300 dark:border-blue-800 flex items-center justify-center shadow-xs">
                      <Laptop className="w-4.5 h-4.5 stroke-[2.5]" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#18181B] dark:text-white">
                        Ikuti Sistem
                      </div>
                      <div className="text-[10px] text-[#78716C] dark:text-slate-400">
                        Otomatis OS
                      </div>
                    </div>
                  </div>
                  {themeMode === 'system' && (
                    <span className="w-5 h-5 rounded-full bg-[#1E3A8A] dark:bg-blue-600 text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Mini Mockup Window */}
                <div className="p-2 rounded-md bg-gradient-to-r from-[#F7F5F0] to-slate-900 border border-slate-400 space-y-1">
                  <div className="h-1.5 w-12 bg-indigo-500 rounded-full" />
                  <div className="h-1 w-full bg-slate-500/50 rounded-full" />
                  <div className="h-1 w-3/4 bg-slate-500/30 rounded-full" />
                </div>

                <p className="text-[11px] text-[#57534E] dark:text-slate-300 leading-snug">
                  Menyesuaikan otomatis dengan mode gelap/terang perangkat Anda.
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 2: KENYAMANAN LAYAR LAPTOP & TATA LETAK */}
          <div className="pt-5 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#18181B] dark:text-white flex items-center gap-1.5">
                <Monitor className="w-4 h-4 text-[#1E3A8A] dark:text-blue-400" />
                <span>Tata Letak Layar &amp; Fokus Editor</span>
              </h3>
              <p className="text-xs text-[#57534E] dark:text-slate-400">
                Optimalkan ruang pandang agar pas di layar laptop tanpa perlu scroll horizontal ke kanan-kiri.
              </p>
            </div>

            <div className="space-y-2.5">
              {/* Toggle Collapse Sidebar */}
              <div className="p-3 bg-white dark:bg-slate-800/80 border border-[#E5E0D8] dark:border-slate-800 rounded-lg flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-md bg-[#EFF6FF] dark:bg-slate-700 text-[#1E3A8A] dark:text-blue-400 shrink-0 mt-0.5">
                    {isSidebarCollapsed ? (
                      <Maximize2 className="w-4 h-4" />
                    ) : (
                      <PanelLeftOpen className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#18181B] dark:text-white">
                      Fokuskan Editor (Sembunyikan Sidebar Arsip)
                    </div>
                    <div className="text-[11px] text-[#57534E] dark:text-slate-400">
                      {isSidebarCollapsed
                        ? 'Sidebar saat ini disembunyikan. Area editor naskah melebar maksimal pas layar laptop.'
                        : 'Sidebar arsip dokumen saat ini ditampilkan di sisi kiri.'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="settings-toggle-sidebar-btn"
                  onClick={() => onToggleSidebarCollapsed(!isSidebarCollapsed)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-all cursor-pointer whitespace-nowrap ${
                    isSidebarCollapsed
                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                      : 'bg-white dark:bg-slate-700 text-[#18181B] dark:text-slate-100 border-[#D6D0C4] dark:border-slate-600 hover:bg-[#F5F2EB]'
                  }`}
                >
                  {isSidebarCollapsed ? '✓ Mode Fokus Aktif' : 'Aktifkan Mode Fokus'}
                </button>
              </div>

              {/* Language Switcher */}
              <div className="p-3 bg-white dark:bg-slate-800/80 border border-[#E5E0D8] dark:border-slate-800 rounded-lg flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-md bg-[#EFF6FF] dark:bg-slate-700 text-[#1E3A8A] dark:text-blue-400 shrink-0 mt-0.5">
                    <Languages className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#18181B] dark:text-white">
                      Bahasa Dokumen &amp; Penerjemahan
                    </div>
                    <div className="text-[11px] text-[#57534E] dark:text-slate-400">
                      Format akta standar hukum Indonesia (Bahasa Indonesia) atau Bilingual Contract (English).
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="settings-toggle-language-btn"
                  onClick={onToggleDocumentLanguage}
                  className="px-3 py-1.5 text-xs font-semibold rounded-md border border-[#BFDBFE] dark:border-blue-900 bg-[#EFF6FF] dark:bg-blue-950/60 text-[#1E3A8A] dark:text-blue-300 hover:bg-[#DBEAFE] transition-all cursor-pointer whitespace-nowrap"
                >
                  {activeDocumentLanguage === 'en' ? '🇬🇧 English (Active)' : '🇮🇩 Bahasa Indonesia (Aktif)'}
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 3: PENYIMPANAN CLOUD & SINKRONISASI */}
          <div className="pt-5 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#18181B] dark:text-white flex items-center gap-1.5">
                <Cloud className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Penyimpanan &amp; Sinkronisasi Dokumen</span>
              </h3>
              <p className="text-xs text-[#57534E] dark:text-slate-400">
                Status koneksi real-time dan pencadangan dokumen eksternal ke Google Drive.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Real-Time Sync Status */}
              <div className="p-3 bg-white dark:bg-slate-800/80 border border-[#E5E0D8] dark:border-slate-800 rounded-lg space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#18181B] dark:text-white">
                    Sinkronisasi Real-Time
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-code font-bold ${
                      socketStatus === 'connected'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                        : 'bg-zinc-100 text-zinc-700 dark:bg-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        socketStatus === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'
                      }`}
                    />
                    <span>{socketStatus === 'connected' ? 'Aktif' : 'Offline'}</span>
                  </span>
                </div>
                <p className="text-[11px] text-[#57534E] dark:text-slate-400 leading-snug">
                  Snapshot otomatis tersimpan tiap selesai revisi AI atau modifikasi pasal.
                </p>
              </div>

              {/* Google Drive Status */}
              <div className="p-3 bg-white dark:bg-slate-800/80 border border-[#E5E0D8] dark:border-slate-800 rounded-lg flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#18181B] dark:text-white flex items-center gap-1">
                    <span>Google Drive Backup</span>
                    {driveToken && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </div>
                  <div className="text-[11px] text-[#57534E] dark:text-slate-400">
                    {driveToken ? 'Akun Google terhubung' : 'Belum dihubungkan'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGoogleDriveModal();
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded-md border border-[#D6D0C4] dark:border-slate-700 hover:bg-[#F5F2EB] dark:hover:bg-slate-700 text-[#18181B] dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {driveToken ? 'Kelola' : 'Hubungkan'}
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 4: PREFERENSI EKSPOR PDF & THREAD KOMENTAR */}
          <div className="pt-5 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#18181B] dark:text-white flex items-center gap-1.5">
                <Stamp className="w-4 h-4 text-[#1E3A8A] dark:text-blue-400" />
                <span>Preferensi Ekspor Berkas Resmi (.PDF &amp; .DOCX)</span>
              </h3>
              <p className="text-xs text-[#57534E] dark:text-slate-400">
                Atur format default tanda tangan, stempel digital QR, watermark, dan lampiran komentar.
              </p>
            </div>

            <div className="space-y-2">
              {/* Thread Komentar Toggle */}
              <div className="p-3 bg-white dark:bg-slate-800/80 border border-[#E5E0D8] dark:border-slate-800 rounded-lg flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-md bg-blue-50 dark:bg-slate-700 text-[#1E3A8A] dark:text-blue-400 shrink-0 mt-0.5">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#18181B] dark:text-white">
                      Lampirkan Thread Komentar &amp; Masukan Review pada Dokumen PDF
                    </div>
                    <div className="text-[11px] text-[#57534E] dark:text-slate-400">
                      Menyertakan halaman lampiran resmi (Review Audit Appendix) berisi catatan usulan redaksi tandingan dan status penyelesaian.
                    </div>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={includeCommentsInPdf}
                    onChange={(e) => onToggleIncludeCommentsInPdf(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5.5 bg-gray-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-[#1E3A8A] dark:peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Watermark Toggle */}
              <div className="p-3 bg-white dark:bg-slate-800/80 border border-[#E5E0D8] dark:border-slate-800 rounded-lg flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-md bg-blue-50 dark:bg-slate-700 text-[#1E3A8A] dark:text-blue-400 shrink-0 mt-0.5">
                    <Stamp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#18181B] dark:text-white">
                      Watermark Diagonal pada Semua Halaman PDF
                    </div>
                    <div className="text-[11px] text-[#57534E] dark:text-slate-400">
                      Tambahkan cap diagonal &quot;{pdfWatermarkText || 'DRAFT'}&quot; untuk mencegah penyalahgunaan draf naskah.
                    </div>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={pdfWatermarkEnabled}
                    onChange={(e) => onTogglePdfWatermark(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5.5 bg-gray-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-[#1E3A8A] dark:peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#E5E0D8] dark:border-slate-800 bg-[#F7F5F0] dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E] dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Pengaturan langsung diterapkan secara instan ke seluruh antarmuka.</span>
          </div>
          <button
            type="button"
            data-testid="save-and-close-settings-modal-btn"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-blue-600 dark:hover:bg-blue-700 rounded-md transition-colors cursor-pointer shadow-xs"
          >
            Selesai &amp; Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
