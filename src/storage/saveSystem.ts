import { CareerState, SaveSlotMeta } from '../types/game';

const DB_NAME = 'project_rise_egoist_db';
const DB_VERSION = 1;
const STORE_SAVES = 'saves';
const LS_FALLBACK_PREFIX = 'project_rise_save_';
export const AUTOSAVE_SLOT_ID = 'autosave';

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_SAVES)) {
          db.createObjectStore(STORE_SAVES, { keyPath: 'slotId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

interface StoredRecord {
  slotId: string;
  meta: SaveSlotMeta;
  state: CareerState;
}

export function buildSaveMeta(slotId: string, state: CareerState, isAutosave = false): SaveSlotMeta {
  const club = state.clubs.find((c) => c.id === state.clubId);
  return {
    slotId,
    careerName: `${state.player.firstName} ${state.player.lastName}`,
    clubName: club ? club.name : 'Free Agent',
    overall: state.player.overall,
    seasonNumber: state.seasonNumber,
    week: state.week,
    age: state.player.age,
    updatedAt: Date.now(),
    isAutosave,
  };
}

export async function saveCareer(slotId: string, state: CareerState, isAutosave = false): Promise<boolean> {
  const record: StoredRecord = {
    slotId,
    meta: buildSaveMeta(slotId, state, isAutosave),
    state: { ...state, updatedAt: Date.now() },
  };
  const db = await openDB();
  if (db) {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        tx.objectStore(STORE_SAVES).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(fallbackSet(slotId, record));
      } catch {
        resolve(fallbackSet(slotId, record));
      }
    });
  }
  return fallbackSet(slotId, record);
}

function fallbackSet(slotId: string, record: StoredRecord): boolean {
  try {
    localStorage.setItem(LS_FALLBACK_PREFIX + slotId, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export async function loadCareer(slotId: string): Promise<CareerState | null> {
  const db = await openDB();
  if (db) {
    const rec = await new Promise<StoredRecord | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readonly');
        const req = tx.objectStore(STORE_SAVES).get(slotId);
        req.onsuccess = () => resolve((req.result as StoredRecord) || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (rec && validateCareerState(rec.state)) return rec.state;
  }
  try {
    const raw = localStorage.getItem(LS_FALLBACK_PREFIX + slotId);
    if (!raw) return null;
    const rec = JSON.parse(raw) as StoredRecord;
    return validateCareerState(rec?.state) ? rec.state : null;
  } catch {
    return null;
  }
}

export async function listSaveSlots(): Promise<SaveSlotMeta[]> {
  const map = new Map<string, SaveSlotMeta>();
  const db = await openDB();
  if (db) {
    const records = await new Promise<StoredRecord[]>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readonly');
        const req = tx.objectStore(STORE_SAVES).getAll();
        req.onsuccess = () => resolve((req.result as StoredRecord[]) || []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
    for (const r of records) {
      if (r?.meta && r?.slotId) map.set(r.slotId, r.meta);
    }
  }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LS_FALLBACK_PREFIX)) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const rec = JSON.parse(raw) as StoredRecord;
          if (rec?.meta && rec?.slotId && !map.has(rec.slotId)) {
            map.set(rec.slotId, rec.meta);
          }
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  return Array.from(map.values()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteSaveSlot(slotId: string): Promise<void> {
  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        tx.objectStore(STORE_SAVES).delete(slotId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  try {
    localStorage.removeItem(LS_FALLBACK_PREFIX + slotId);
  } catch {
    // ignore
  }
}

export function validateCareerState(data: unknown): data is CareerState {
  if (!data || typeof data !== 'object') return false;
  const s = data as Partial<CareerState>;
  return Boolean(
    s.id &&
    s.player &&
    typeof s.player.firstName === 'string' &&
    s.player.attributes &&
    Array.isArray(s.clubs) &&
    s.clubs.length > 0 &&
    Array.isArray(s.leagues) &&
    s.leagues.length > 0 &&
    Array.isArray(s.fixtures) &&
    s.contract
  );
}

export function exportCareerJson(state: CareerState): string {
  return JSON.stringify({
    app: 'PROJECT_RISE_THE_EGOIST',
    version: state.version,
    exportedAt: new Date().toISOString(),
    state,
  }, null, 2);
}

export function importCareerJson(raw: string): CareerState | null {
  try {
    const parsed = JSON.parse(raw);
    const candidate = parsed?.state ?? parsed;
    if (validateCareerState(candidate)) return candidate;
    return null;
  } catch {
    return null;
  }
}
