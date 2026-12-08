import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, doc, getDoc, setDoc } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyAkgFYLq-yJFigbRTCW1CGMX4MSOB6-NyU',
  authDomain: 'gen-lang-client-0679717522.firebaseapp.com',
  projectId: 'gen-lang-client-0679717522',
  storageBucket: 'gen-lang-client-0679717522.firebasestorage.app',
  messagingSenderId: '1021188683978',
  appId: '1:1021188683978:web:e4f82df29d5679592c9c33',
};

export const firebaseApp: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth: Auth = getAuth(firebaseApp);

let firestoreInstance: Firestore | null = null;
try {
  firestoreInstance = getFirestore(firebaseApp);
} catch {
  firestoreInstance = null;
}

export const db: Firestore | null = firestoreInstance;

/**
 * Best-effort cloud sync for shareable verification links & comments when deployed statically (e.g. GitHub Pages).
 * Fails silently without blocking if Firestore isn't enabled or rules reject anonymous access.
 */
export async function saveSharedDraftToFirestore(shareId: string, documentData: any): Promise<void> {
  if (!db || !shareId || !documentData) return;
  try {
    const ref = doc(db, 'shared_drafts', shareId);
    const sanitized = JSON.parse(JSON.stringify({ ...documentData, shareId }));
    await setDoc(ref, {
      ...sanitized,
      syncedAtIso: new Date().toISOString(),
    });
  } catch {
    // Fallback remains active in localStorage
  }
}

export async function loadSharedDraftFromFirestore(shareId: string): Promise<any | null> {
  if (!db || !shareId) return null;
  try {
    const ref = doc(db, 'shared_drafts', shareId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data();
    }
  } catch {
    // Fallback remains active in localStorage
  }
  return null;
}
