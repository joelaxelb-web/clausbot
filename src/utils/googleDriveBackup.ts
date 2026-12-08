import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { LegalDocument } from '../types/legal';
import { generateOrganizedFilename } from './exportDocument';

// 1. Initialize Firebase App safely (singleton)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// 2. Configure Google Auth Provider with least-privilege Drive scope
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.setCustomParameters({
  prompt: 'consent',
  access_type: 'offline',
});

// Flag to track sign-in state & In-Memory Token Cache (never in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface GoogleDriveBackupItem {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
  docTitle?: string;
  docNumber?: string;
  versionLabel?: string;
}

export interface GoogleDriveBackupResult {
  fileId: string;
  fileName: string;
  webViewLink?: string;
  folderId?: string;
  timestamp: string;
}

/**
 * Initialize Firebase Auth listener.
 * Maintains in-memory access token during active session.
 */
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

/**
 * Sign in with Google Popup and cache access token in memory.
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses dari Google Auth.');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google Sign In error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Retrieve cached access token from memory.
 */
export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

/**
 * Sign out user and clear memory cache.
 */
export const googleSignOut = async (): Promise<void> => {
  await signOut(auth);
  cachedAccessToken = null;
};

/**
 * Find or create dedicated folder "Klausa Studio Backups" in Google Drive.
 */
export const getOrCreateBackupFolder = async (accessToken: string): Promise<string | null> => {
  try {
    const folderName = 'Klausa Studio Backups';
    const query = `name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;

    const res = await fetch(searchUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.warn('Folder search failed:', err);
      return null;
    }

    const data = await res.json();
    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }

    // Create folder
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        description: 'Folder pencadangan otomatis dokumen hukum dan proposal bisnis Klausa Studio',
      }),
    });

    if (createRes.ok) {
      const folderData = await createRes.json();
      return folderData.id;
    }
    return null;
  } catch (err) {
    console.warn('Folder creation error, falling back to Drive root:', err);
    return null;
  }
};

/**
 * Upload legal document / proposal backup to Google Drive.
 * Generates an organized JSON archive file.
 */
export const uploadBackupToGoogleDrive = async (
  doc: LegalDocument,
  accessToken: string,
  backupType: 'legal' | 'business' = 'legal',
  customNote?: string
): Promise<GoogleDriveBackupResult> => {
  if (!accessToken) {
    throw new Error('Token akses Google Drive tidak tersedia. Silakan masuk terlebih dahulu.');
  }

  // 1. Get or create target backup folder
  const folderId = await getOrCreateBackupFolder(accessToken);

  // 2. Format organized filename
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const timeStampStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  const baseName = generateOrganizedFilename(doc, 'json', backupType);
  const fileName = `BACKUP_${timeStampStr}_${baseName}`;

  // 3. Prepare backup payload
  const backupPayload = {
    app: 'Klausa Studio',
    backupVersion: '2.0',
    documentType: backupType,
    backupTimestamp: now.toISOString(),
    backupTimestampLabel: `${now.toLocaleDateString('id-ID')} ${now.toLocaleTimeString('id-ID')} WIB`,
    customNote: customNote || 'Backup berkala otomatis ke Google Drive',
    documentSnapshot: doc,
  };

  const fileContent = JSON.stringify(backupPayload, null, 2);

  // 4. Multipart upload to Google Drive REST API v3
  const metadata: any = {
    name: fileName,
    mimeType: 'application/json',
    description: `Backup ${backupType === 'legal' ? 'Dokumen Hukum' : 'Proposal Bisnis'}: ${doc.title} (${doc.documentNumber})`,
  };

  if (folderId) {
    metadata.parents = [folderId];
  }

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    fileContent +
    closeDelimiter;

  const uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,createdTime';

  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Gagal mengunggah ke Google Drive (Status: ${response.status})`);
  }

  const result = await response.json();

  return {
    fileId: result.id,
    fileName: result.name || fileName,
    webViewLink: result.webViewLink,
    folderId: folderId || undefined,
    timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
  };
};

/**
 * List backups saved by Klausa Studio in Google Drive.
 */
export const listGoogleDriveBackups = async (accessToken: string): Promise<GoogleDriveBackupItem[]> => {
  if (!accessToken) return [];

  try {
    const query = "name contains 'BACKUP_' and mimeType = 'application/json' and trashed = false";
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      query
    )}&orderBy=createdTime desc&pageSize=30&fields=files(id,name,mimeType,createdTime,size,webViewLink,iconLink)`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      console.warn('Failed to list backups from Drive:', res.status);
      return [];
    }

    const data = await res.json();
    return (data.files || []).map((f: any) => {
      let docTitle = '';
      let docNumber = '';
      const cleanName = f.name || '';
      // Parse components from filename e.g. BACKUP_20261103_1430_014_prop_tender.json
      const parts = cleanName.replace(/\.json$/i, '').split('_');
      if (parts.length > 3) {
        docNumber = parts[2] || '';
        docTitle = parts.slice(3).join(' ');
      }
      return {
        id: f.id,
        name: f.name,
        mimeType: f.mimeType,
        createdTime: f.createdTime,
        size: f.size ? `${(parseInt(f.size, 10) / 1024).toFixed(1)} KB` : 'N/A',
        webViewLink: f.webViewLink,
        iconLink: f.iconLink,
        docTitle: docTitle || cleanName,
        docNumber,
      };
    });
  } catch (err) {
    console.warn('Error listing Drive backups:', err);
    return [];
  }
};

/**
 * Fetch and parse a backup file from Google Drive to restore it.
 */
export const downloadBackupContentFromDrive = async (
  fileId: string,
  accessToken: string
): Promise<LegalDocument> => {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Gagal mengunduh file cadangan dari Google Drive (Status: ${res.status})`);
  }

  const rawJson = await res.json();
  if (rawJson?.documentSnapshot) {
    return rawJson.documentSnapshot as LegalDocument;
  } else if (rawJson?.title && Array.isArray(rawJson?.clauses)) {
    return rawJson as LegalDocument;
  }

  throw new Error('Format file cadangan tidak sesuai dengan struktur dokumen Klausa Studio.');
};
