import { io, Socket } from 'socket.io-client';
import { LegalDocument } from '../types/legal';
import { getConfiguredApiBaseUrl, isStaticHostingEnvironment } from './githubPagesRuntime';

export type SocketConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export interface DocumentSyncEventPayload {
  document: LegalDocument;
  senderId?: string;
  timestamp: string;
}

// Singleton socket instance & state tracking
let socketInstance: Socket | null = null;
let broadcastChannel: BroadcastChannel | null = null;
let currentStatus: SocketConnectionStatus = 'disconnected';
const statusListeners = new Set<(status: SocketConnectionStatus) => void>();
const documentUpdateListeners = new Set<(doc: LegalDocument) => void>();
const documentsSyncListeners = new Set<(docs: LegalDocument[]) => void>();
const documentDeleteListeners = new Set<(docId: string) => void>();

// Generate unique client session identifier to avoid echo loops
export const CLIENT_SESSION_ID = `client_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

function updateStatus(newStatus: SocketConnectionStatus) {
  if (currentStatus === newStatus) return;
  currentStatus = newStatus;
  statusListeners.forEach((listener) => {
    try {
      listener(newStatus);
    } catch (err) {
      console.error('[Socket] Error in status listener:', err);
    }
  });
}

function dispatchIncomingUpdate(payload: LegalDocument | DocumentSyncEventPayload) {
  const doc = payload && 'document' in payload ? payload.document : payload;
  const sender = payload && 'senderId' in payload ? payload.senderId : undefined;
  if (sender === CLIENT_SESSION_ID) return;
  if (doc && doc.id) {
    documentUpdateListeners.forEach((listener) => {
      try {
        listener(doc);
      } catch (err) {
        console.error('[Socket] Error in document update listener:', err);
      }
    });
  }
}

function initStaticBroadcastSync(): void {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
    updateStatus('disconnected');
    return;
  }
  if (!broadcastChannel) {
    broadcastChannel = new BroadcastChannel('klausa_studio_realtime_sync');
    broadcastChannel.onmessage = (event) => {
      const msg = event?.data;
      if (!msg || msg.senderId === CLIENT_SESSION_ID) return;
      if (msg.type === 'document:update' || msg.type === 'document:create') {
        dispatchIncomingUpdate(msg.payload);
      } else if (msg.type === 'document:delete' && msg.docId) {
        documentDeleteListeners.forEach((listener) => {
          try {
            listener(msg.docId);
          } catch {
            // ignore
          }
        });
      } else if (msg.type === 'documents:sync' && Array.isArray(msg.documents)) {
        documentsSyncListeners.forEach((listener) => {
          try {
            listener(msg.documents);
          } catch {
            // ignore
          }
        });
      }
    };
  }
  updateStatus('connected');
}

/**
 * Initializes the robust Socket.io client connection with auto-reconnection,
 * backoff delay, fallback transports, and static-host BroadcastChannel support.
 */
export function initSocket(customUrl?: string): Socket | null {
  if (!customUrl && isStaticHostingEnvironment()) {
    initStaticBroadcastSync();
    return null;
  }

  if (socketInstance && socketInstance.connected) {
    return socketInstance;
  }

  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }

  updateStatus('connecting');

  // When customUrl is omitted, prefer configured backend base URL or same origin host
  const targetUrl =
    customUrl ||
    getConfiguredApiBaseUrl() ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

  socketInstance = io(targetUrl, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1200,
    reconnectionDelayMax: 5000,
    randomizationFactor: 0.5,
    timeout: 15000,
    auth: {
      clientSessionId: CLIENT_SESSION_ID,
    },
  });

  // Connection lifecycle handlers
  socketInstance.on('connect', () => {
    updateStatus('connected');
    console.debug(`[Socket] Connected to real-time server (ID: ${socketInstance?.id})`);
  });

  socketInstance.on('disconnect', (reason) => {
    updateStatus('disconnected');
    console.debug(`[Socket] Disconnected from server: ${reason}`);
  });

  socketInstance.on('connect_error', (error) => {
    updateStatus('error');
    console.warn('[Socket] Connection error:', error.message);
  });

  socketInstance.io.on('reconnect_attempt', (attempt) => {
    updateStatus('reconnecting');
    console.debug(`[Socket] Reconnection attempt #${attempt}`);
  });

  socketInstance.io.on('reconnect', (attempt) => {
    updateStatus('connected');
    console.debug(`[Socket] Successfully reconnected after ${attempt} attempts`);
  });

  socketInstance.io.on('reconnect_failed', () => {
    updateStatus('error');
    console.error('[Socket] Failed to reconnect after all attempts');
  });

  // Incoming document sync event listeners
  socketInstance.on('document:update', (payload: LegalDocument | DocumentSyncEventPayload) => {
    const doc = (payload && 'document' in payload) ? payload.document : payload;
    const sender = (payload && 'senderId' in payload) ? payload.senderId : undefined;

    // Skip echo updates originating from this same client session
    if (sender === CLIENT_SESSION_ID) return;

    if (doc && doc.id) {
      documentUpdateListeners.forEach((listener) => {
        try {
          listener(doc);
        } catch (err) {
          console.error('[Socket] Error in document update listener:', err);
        }
      });
    }
  });

  socketInstance.on('documents:sync', (docs: LegalDocument[]) => {
    if (Array.isArray(docs)) {
      documentsSyncListeners.forEach((listener) => {
        try {
          listener(docs);
        } catch (err) {
          console.error('[Socket] Error in documents sync listener:', err);
        }
      });
    }
  });

  socketInstance.on('document:delete', (docId: string) => {
    if (docId) {
      documentDeleteListeners.forEach((listener) => {
        try {
          listener(docId);
        } catch (err) {
          console.error('[Socket] Error in document delete listener:', err);
        }
      });
    }
  });

  return socketInstance;
}

/**
 * Returns the active socket instance if initialized.
 */
export function getSocket(): Socket | null {
  return socketInstance;
}

/**
 * Returns the current connection status.
 */
export function getSocketStatus(): SocketConnectionStatus {
  return currentStatus;
}

/**
 * Subscribes to real-time incoming document updates. Returns an unsubscribe cleanup function.
 */
export function onDocumentUpdate(callback: (doc: LegalDocument) => void): () => void {
  documentUpdateListeners.add(callback);
  return () => {
    documentUpdateListeners.delete(callback);
  };
}

/**
 * Subscribes to full document list sync events from the server.
 */
export function onDocumentsSync(callback: (docs: LegalDocument[]) => void): () => void {
  documentsSyncListeners.add(callback);
  return () => {
    documentsSyncListeners.delete(callback);
  };
}

/**
 * Subscribes to document deletion events.
 */
export function onDocumentDelete(callback: (docId: string) => void): () => void {
  documentDeleteListeners.add(callback);
  return () => {
    documentDeleteListeners.delete(callback);
  };
}

/**
 * Subscribes to socket connection status transitions.
 */
export function onSocketStatusChange(callback: (status: SocketConnectionStatus) => void): () => void {
  statusListeners.add(callback);
  // Emit current status immediately upon subscription
  callback(currentStatus);
  return () => {
    statusListeners.delete(callback);
  };
}

/**
 * Joins a specific document collaboration room.
 */
export function joinDocumentRoom(docId: string): void {
  if (socketInstance && socketInstance.connected) {
    socketInstance.emit('document:join', docId);
  }
}

/**
 * Leaves a specific document collaboration room.
 */
export function leaveDocumentRoom(docId: string): void {
  if (socketInstance && socketInstance.connected) {
    socketInstance.emit('document:leave', docId);
  }
}

/**
 * Emits a document update event to the server or BroadcastChannel to synchronize across clients/tabs.
 */
export function emitDocumentUpdate(doc: LegalDocument): void {
  const payload: DocumentSyncEventPayload = {
    document: doc,
    senderId: CLIENT_SESSION_ID,
    timestamp: new Date().toISOString(),
  };
  if (broadcastChannel) {
    broadcastChannel.postMessage({ type: 'document:update', payload, senderId: CLIENT_SESSION_ID });
  }
  if (!socketInstance) return;
  socketInstance.emit('document:update', payload);
}

/**
 * Emits a newly created document event to the server or BroadcastChannel.
 */
export function emitDocumentCreate(doc: LegalDocument): void {
  const payload: DocumentSyncEventPayload = {
    document: doc,
    senderId: CLIENT_SESSION_ID,
    timestamp: new Date().toISOString(),
  };
  if (broadcastChannel) {
    broadcastChannel.postMessage({ type: 'document:create', payload, senderId: CLIENT_SESSION_ID });
  }
  if (!socketInstance) return;
  socketInstance.emit('document:create', payload);
}

/**
 * Emits a document deletion event to the server or BroadcastChannel.
 */
export function emitDocumentDelete(docId: string): void {
  if (broadcastChannel) {
    broadcastChannel.postMessage({ type: 'document:delete', docId, senderId: CLIENT_SESSION_ID });
  }
  if (!socketInstance) return;
  socketInstance.emit('document:delete', { docId, senderId: CLIENT_SESSION_ID });
}

/**
 * Emits a full document list sync to the server or BroadcastChannel.
 */
export function emitDocumentsSync(docs: LegalDocument[]): void {
  if (broadcastChannel) {
    broadcastChannel.postMessage({
      type: 'documents:sync',
      documents: docs,
      senderId: CLIENT_SESSION_ID,
    });
  }
  if (!socketInstance) return;
  socketInstance.emit('documents:sync', { documents: docs, senderId: CLIENT_SESSION_ID });
}

/**
 * Disconnects the socket cleanly and clears listeners.
 */
export function disconnectSocket(): void {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
  if (broadcastChannel) {
    broadcastChannel.close();
    broadcastChannel = null;
  }
  updateStatus('disconnected');
}
