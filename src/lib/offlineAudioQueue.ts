// Client-side IndexedDB queue for resilient encrypted/local caching of audio uploads
// when network connectivity drops mid-interrogation.

const DB_NAME = 'ai_tergovchi_offline_audio';
const STORE_NAME = 'pending_uploads';
const DB_VERSION = 1;

export interface PendingAudioUpload {
  id: string;
  interrogationId: string;
  kind: 'archive' | 'transcribe';
  blob: Blob;
  mimeType: string;
  durationSec: number;
  baseOffsetSec?: number;
  defaultSpeaker?: 'investigator' | 'subject';
  targetLanguage?: 'uz' | 'ru' | 'en';
  interruptionsJson?: string;
  createdAt: string;
}

function openQueueDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function enqueueOfflineAudio(item: PendingAudioUpload): Promise<void> {
  const db = await openQueueDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listOfflineAudio(): Promise<PendingAudioUpload[]> {
  const db = await openQueueDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result as PendingAudioUpload[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function removeOfflineAudio(id: string): Promise<void> {
  const db = await openQueueDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
