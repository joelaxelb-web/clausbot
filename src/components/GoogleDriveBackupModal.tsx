import React, { useState, useEffect } from 'react';
import {
  Cloud,
  CloudUpload,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  RotateCcw,
  Clock,
  ShieldCheck,
  X,
  FileText,
  AlertCircle,
  HardDrive,
  LogOut,
  FolderSync,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { LegalDocument } from '../types/legal';
import {
  googleSignIn,
  googleSignOut,
  uploadBackupToGoogleDrive,
  listGoogleDriveBackups,
  downloadBackupContentFromDrive,
  initAuth,
  GoogleDriveBackupItem,
  GoogleDriveBackupResult,
} from '../utils/googleDriveBackup';

export interface GoogleDriveBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDoc: LegalDocument;
  documentType?: 'legal' | 'business';
  currentUser?: User | null;
  cachedToken?: string | null;
  onUserAuthChange?: (user: User | null, token: string | null) => void;
  autoBackupEnabled?: boolean;
  onToggleAutoBackup?: (enabled: boolean) => void;
  autoBackupIntervalMinutes?: number;
  onChangeAutoBackupInterval?: (minutes: number) => void;
  lastBackupResult?: GoogleDriveBackupResult | null;
  onRecordBackupResult?: (result: GoogleDriveBackupResult) => void;
  onRestoreDocument: (doc: LegalDocument) => void;
  onNotify?: (msg: string) => void;
}

export const GoogleDriveBackupModal: React.FC<GoogleDriveBackupModalProps> = ({
  isOpen,
  onClose,
  activeDoc,
  documentType: propsDocType,
  currentUser: propsCurrentUser,
  cachedToken: propsCachedToken,
  onUserAuthChange,
  autoBackupEnabled = false,
  onToggleAutoBackup,
  autoBackupIntervalMinutes = 15,
  onChangeAutoBackupInterval,
  lastBackupResult: propsLastBackupResult,
  onRecordBackupResult,
  onRestoreDocument,
  onNotify,
}) => {
  const [internalUser, setInternalUser] = useState<User | null>(propsCurrentUser || null);
  const [internalToken, setInternalToken] = useState<string | null>(propsCachedToken || null);
  const currentUser = propsCurrentUser !== undefined ? propsCurrentUser : internalUser;
  const cachedToken = propsCachedToken !== undefined ? propsCachedToken : internalToken;

  const [internalLastBackupResult, setInternalLastBackupResult] =
    useState<GoogleDriveBackupResult | null>(propsLastBackupResult || null);
  const lastBackupResult =
    propsLastBackupResult !== undefined ? propsLastBackupResult : internalLastBackupResult;

  const documentType =
    propsDocType ||
    (activeDoc.category?.toLowerCase().includes('proposal') ||
    activeDoc.category?.toLowerCase().includes('tender')
      ? 'business'
      : 'legal');

  // Sync with auth changes
  useEffect(() => {
    const unsub = initAuth((user, token) => {
      setInternalUser(user);
      setInternalToken(token);
      onUserAuthChange?.(user, token);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [onUserAuthChange]);

  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [isBackingUp, setIsBackingUp] = useState<boolean>(false);
  const [isListingBackups, setIsListingBackups] = useState<boolean>(false);
  const [driveBackups, setDriveBackups] = useState<GoogleDriveBackupItem[]>([]);
  const [restoringFileId, setRestoringFileId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [backupNote, setBackupNote] = useState<string>('');

  // Fetch backups from Google Drive when modal is open and user is logged in
  useEffect(() => {
    if (isOpen && currentUser && cachedToken) {
      handleRefreshBackupList();
    }
  }, [isOpen, currentUser, cachedToken]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      const res = await googleSignIn();
      onUserAuthChange?.(res.user, res.accessToken);
      onNotify?.(`Berhasil terhubung dengan Google Drive akun: ${res.user.email || res.user.displayName}`);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Gagal masuk dengan Google.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await googleSignOut();
      onUserAuthChange?.(null, null);
      setDriveBackups([]);
      onNotify?.('Koneksi Google Drive diputus.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal keluar dari akun Google.');
    }
  };

  const handleBackupNow = async () => {
    if (!cachedToken) {
      setErrorMessage('Silakan hubungkan akun Google terlebih dahulu.');
      return;
    }

    setIsBackingUp(true);
    setErrorMessage(null);
    try {
      const result = await uploadBackupToGoogleDrive(
        activeDoc,
        cachedToken,
        documentType,
        backupNote || 'Pencadangan manual dari modal Google Drive'
      );
      onRecordBackupResult?.(result);
      setBackupNote('');
      onNotify?.(`Dokumen "${activeDoc.title}" berhasil dicadangkan ke Google Drive!`);
      // Refresh list
      await handleRefreshBackupList();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Gagal mengunggah cadangan ke Google Drive.');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRefreshBackupList = async () => {
    if (!cachedToken) return;
    setIsListingBackups(true);
    try {
      const list = await listGoogleDriveBackups(cachedToken);
      setDriveBackups(list);
    } catch (err: any) {
      console.warn('Refresh list error:', err);
    } finally {
      setIsListingBackups(false);
    }
  };

  const handleRestoreFile = async (item: GoogleDriveBackupItem) => {
    if (!cachedToken) return;
    const confirmRestore = window.confirm(
      `Apakah Anda yakin ingin memulihkan dokumen dari cadangan:\n"${item.name}"?\nDokumen aktif di editor akan diganti dengan snapshot cadangan ini.`
    );
    if (!confirmRestore) return;

    setRestoringFileId(item.id);
    setErrorMessage(null);
    try {
      const restoredDoc = await downloadBackupContentFromDrive(item.id, cachedToken);
      onRestoreDocument(restoredDoc);
      onNotify?.(`Dokumen "${restoredDoc.title}" (${restoredDoc.documentNumber}) berhasil dipulihkan dari Google Drive!`);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal memulihkan dokumen dari Google Drive.');
    } finally {
      setRestoringFileId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="google-drive-backup-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-[#D6D0C4] overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E5E0D8] bg-[#F7F5F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#1E3A8A] text-white rounded-lg shadow-xs">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#18181B] tracking-tight flex items-center gap-2">
                <span>Pencadangan Eksternal Google Drive</span>
                <span className="px-2 py-0.5 text-[10px] font-code font-bold rounded bg-blue-100 text-[#1E3A8A] border border-blue-200">
                  Cloud Backup &amp; Sync
                </span>
              </h2>
              <p className="text-xs text-[#57534E]">
                Cadangkan dokumen hukum dan proposal bisnis secara aman &amp; berkala ke akun Google Drive pribadi Anda.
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

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 bg-[#FAFAF8]">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-lg text-xs text-rose-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong>Terjadi Kendala:</strong> {errorMessage}
              </div>
            </div>
          )}

          {/* Section 1: Google Account Connection Status */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {currentUser?.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || 'Google User'}
                    className="w-10 h-10 rounded-full border border-[#D6D0C4] shadow-xs"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#1E3A8A]/10 text-[#1E3A8A] flex items-center justify-center font-bold text-sm">
                    <HardDrive className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <div className="text-xs font-bold text-[#18181B] flex items-center gap-1.5">
                    <span>{currentUser ? currentUser.displayName || 'Pengguna Google' : 'Google Drive Belum Terhubung'}</span>
                    {currentUser && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Terhubung
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#57534E]">
                    {currentUser ? currentUser.email : 'Masuk dengan akun Google untuk mengaktifkan pencadangan cloud otomatis.'}
                  </div>
                </div>
              </div>

              <div>
                {currentUser ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Putuskan Koneksi</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="google-signin-btn"
                    disabled={isSigningIn}
                    onClick={handleSignIn}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-stone-50 border border-[#D6D0C4] rounded-md shadow-xs text-xs font-semibold text-[#18181B] transition-all cursor-pointer disabled:opacity-50"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4 shrink-0">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                    <span>{isSigningIn ? 'Menghubungkan...' : 'Sign in with Google'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Instant Backup & Document Preview */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A] flex items-center gap-1.5">
                <CloudUpload className="w-4 h-4" />
                <span>Pencadangan Instan Dokumen Aktif</span>
              </h3>
              <span className="text-[10px] font-code text-[#78716C]">
                Target: Google Drive / Klausa Studio Backups
              </span>
            </div>

            <div className="p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#18181B] flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>{activeDoc.title}</span>
                </div>
                <div className="text-[11px] font-code text-[#57534E] flex flex-wrap items-center gap-2">
                  <span>Nomor: {activeDoc.documentNumber}</span>
                  <span>·</span>
                  <span>{activeDoc.clauses.length} Pasal</span>
                  <span>·</span>
                  <span className="text-[#1E3A8A] font-semibold">{documentType === 'legal' ? 'Dokumen Hukum' : 'Proposal Bisnis'}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="drive-backup-now-btn"
                  disabled={!currentUser || isBackingUp}
                  onClick={handleBackupNow}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors shadow-2xs cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  title="Cadangkan dokumen aktif saat ini ke folder Google Drive"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>{isBackingUp ? 'Mengunggah ke Drive...' : 'Cadangkan ke Google Drive'}</span>
                </button>
              </div>
            </div>

            {/* Last Backup Status Note */}
            {lastBackupResult && (
              <div className="p-2.5 bg-emerald-50/80 border border-emerald-300 rounded-lg text-xs text-emerald-950 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 truncate">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="truncate">
                    <strong>Pencadangan Terakhir:</strong> {lastBackupResult.fileName} ({lastBackupResult.timestamp})
                  </span>
                </div>
                {lastBackupResult.webViewLink && (
                  <a
                    href={lastBackupResult.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap text-[11px]"
                  >
                    <span>Buka File</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Section 3: Periodic Auto-Backup Configuration */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#18181B] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#1E3A8A]" />
                <span>Pengaturan Backup Berkala (Periodic Auto-Backup)</span>
              </h3>
              <span className={`px-2 py-0.5 text-[10px] font-code font-bold rounded ${autoBackupEnabled ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-stone-100 text-stone-600'}`}>
                {autoBackupEnabled ? 'AKTIF (ON)' : 'NONAKTIF (OFF)'}
              </span>
            </div>

            <p className="text-xs text-[#57534E]">
              Otomatis menyinkronkan snapshot versi terbaru dokumen Anda ke Google Drive secara berkala atau setiap kali revisi AI selesai dilakukan.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label
                className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                  autoBackupEnabled
                    ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]'
                    : 'bg-[#FAF9F6] border-[#E5E0D8] text-[#57534E]'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-bold">Auto-Backup Otomatis</div>
                  <div className="text-[11px] opacity-80">Aktifkan sinkronisasi cloud berkala</div>
                </div>
                <input
                  type="checkbox"
                  data-testid="toggle-auto-backup-drive"
                  checked={autoBackupEnabled}
                  onChange={(e) => onToggleAutoBackup?.(e.target.checked)}
                  className="rounded border-[#D6D0C4] text-[#1E3A8A] focus:ring-[#1E3A8A] cursor-pointer"
                />
              </label>

              <div className="p-3 rounded-lg border border-[#E5E0D8] bg-[#FAF9F6] space-y-1">
                <label className="block text-[11px] font-semibold text-[#18181B]">
                  Interval Pencadangan Berkala:
                </label>
                <select
                  disabled={!autoBackupEnabled}
                  value={autoBackupIntervalMinutes}
                  onChange={(e) => onChangeAutoBackupInterval?.(Number(e.target.value))}
                  className="w-full text-xs font-semibold text-[#18181B] bg-white border border-[#D6D0C4] rounded px-2 py-1 focus:outline-none focus:border-[#1E3A8A] disabled:opacity-50"
                >
                  <option value={5}>Setiap 5 Menit (Sangat Cepat)</option>
                  <option value={15}>Setiap 15 Menit (Direkomendasikan)</option>
                  <option value={30}>Setiap 30 Menit</option>
                  <option value={60}>Setiap 1 Jam</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: Google Drive Backup History & Restore */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderSync className="w-4 h-4 text-[#1E3A8A]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#18181B]">
                  Daftar Cadangan Tersimpan di Google Drive ({driveBackups.length})
                </h3>
              </div>
              <button
                type="button"
                disabled={!currentUser || isListingBackups}
                onClick={handleRefreshBackupList}
                className="inline-flex items-center gap-1 text-[11px] text-[#1E3A8A] hover:underline cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isListingBackups ? 'animate-spin' : ''}`} />
                <span>Segarkan</span>
              </button>
            </div>

            {!currentUser ? (
              <div className="p-4 bg-[#FAF9F6] border border-dashed border-[#D6D0C4] rounded-lg text-center text-xs text-[#57534E]">
                Hubungkan Google Drive untuk melihat daftar file cadangan cloud Anda.
              </div>
            ) : driveBackups.length === 0 ? (
              <div className="p-4 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg text-center text-xs text-[#57534E]">
                {isListingBackups
                  ? 'Memuat riwayat file cadangan dari Google Drive...'
                  : 'Belum ada file cadangan di Google Drive. Klik "Cadangkan ke Google Drive" di atas untuk membuat cadangan pertama.'}
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {driveBackups.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-[#BFDBFE] transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs font-bold text-[#18181B] truncate flex items-center gap-1.5" title={item.name}>
                        <FileText className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </div>
                      <div className="text-[10px] font-code text-[#78716C] flex flex-wrap items-center gap-2">
                        <span>Ukuran: {item.size}</span>
                        <span>·</span>
                        <span>{new Date(item.createdTime).toLocaleString('id-ID')} WIB</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.webViewLink && (
                        <a
                          href={item.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#18181B] bg-white hover:bg-stone-100 border border-[#D6D0C4] rounded transition-colors"
                          title="Buka file langsung di antarmuka web Google Drive"
                        >
                          <ExternalLink className="w-3 h-3 text-[#1E3A8A]" />
                          <span>Buka Drive</span>
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={restoringFileId === item.id}
                        onClick={() => handleRestoreFile(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded transition-colors cursor-pointer disabled:opacity-50"
                        title="Pulihkan draf dokumen ini ke editor aktif"
                      >
                        <RotateCcw className={`w-3 h-3 ${restoringFileId === item.id ? 'animate-spin' : ''}`} />
                        <span>{restoringFileId === item.id ? 'Memulihkan...' : 'Pulihkan'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-[#E5E0D8] bg-[#F7F5F0] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-[#57534E]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Penyimpanan cloud terenkripsi &amp; hanya dapat diakses oleh akun Google Anda.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-[#18181B] bg-white hover:bg-[#EFECE6] border border-[#D6D0C4] rounded-md transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
