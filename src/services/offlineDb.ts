import type { Chapter, ReadingPosition, UserPreferences } from '../types/encyclopedia';

const DB_NAME = 'atlas-of-civilizations-db';
const DB_VERSION = 1;
const STORE_CHAPTERS = 'offline_chapters';
const STORE_META = 'app_meta';

const DEFAULT_PREFS: UserPreferences = {
  theme: 'heritage',
  fontSize: 20,
  lineHeight: 2.0,
  speechRate: 1.0,
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_CHAPTERS)) {
        db.createObjectStore(STORE_CHAPTERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export interface SavedChapterRecord {
  id: string;
  civId: string;
  savedAt: number;
  chapter: Chapter;
}

export async function saveChapterOffline(chapter: Chapter): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readwrite');
      tx.objectStore(STORE_CHAPTERS).put({
        id: chapter.id,
        civId: chapter.civId,
        savedAt: Date.now(),
        chapter,
      } satisfies SavedChapterRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback to localStorage if IndexedDB is restricted
    const keys = getFallbackSavedIds();
    keys.add(chapter.id);
    localStorage.setItem('atlas_saved_ids', JSON.stringify([...keys]));
  }
}

export async function saveManyChaptersOffline(chapters: Chapter[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readwrite');
      const store = tx.objectStore(STORE_CHAPTERS);
      const now = Date.now();
      for (const chapter of chapters) {
        store.put({
          id: chapter.id,
          civId: chapter.civId,
          savedAt: now,
          chapter,
        } satisfies SavedChapterRecord);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const keys = getFallbackSavedIds();
    for (const c of chapters) keys.add(c.id);
    localStorage.setItem('atlas_saved_ids', JSON.stringify([...keys]));
  }
}

export async function removeChapterOffline(chapterId: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readwrite');
      tx.objectStore(STORE_CHAPTERS).delete(chapterId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const keys = getFallbackSavedIds();
    keys.delete(chapterId);
    localStorage.setItem('atlas_saved_ids', JSON.stringify([...keys]));
  }
}

export async function clearAllOfflineChapters(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readwrite');
      tx.objectStore(STORE_CHAPTERS).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.removeItem('atlas_saved_ids');
  }
}

export async function getOfflineChapterIds(): Promise<Set<string>> {
  try {
    const db = await openDb();
    return await new Promise<Set<string>>((resolve, reject) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readonly');
      const req = tx.objectStore(STORE_CHAPTERS).getAllKeys();
      req.onsuccess = () => resolve(new Set(req.result.map(String)));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return getFallbackSavedIds();
  }
}

function getFallbackSavedIds(): Set<string> {
  try {
    const raw = localStorage.getItem('atlas_saved_ids');
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export async function saveReadingPosition(pos: ReadingPosition): Promise<void> {
  try {
    localStorage.setItem('atlas_last_pos', JSON.stringify(pos));
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put({ key: 'last_position', value: pos });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // localStorage already updated
  }
}

export async function loadReadingPosition(): Promise<ReadingPosition | null> {
  try {
    const db = await openDb();
    const res = await new Promise<ReadingPosition | null>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('last_position');
      req.onsuccess = () => resolve(req.result?.value ?? null);
      req.onerror = () => reject(req.error);
    });
    if (res) return res;
  } catch {
    // fall through
  }
  try {
    const raw = localStorage.getItem('atlas_last_pos');
    return raw ? (JSON.parse(raw) as ReadingPosition) : null;
  } catch {
    return null;
  }
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem('atlas_prefs');
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<UserPreferences>) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem('atlas_prefs', JSON.stringify(prefs));
  } catch {
    // ignore quota errors
  }
}
