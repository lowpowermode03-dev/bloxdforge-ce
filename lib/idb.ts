/**
 *  Copyright (c) 2026 khrotu. Apache License 2.0.
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { toLegacyKey } from '@/lib/legacy-storage';
interface PersistedFile {
  name: string;
  type: string;
  path: string;
  content: string;
}
interface PlanetBloxdDB extends DBSchema {
  texture_packs: {
    key: string;
    value: PersistedFile[];
  };
  keyval: {
    key: string;
    value: unknown;
  }
}
let dbPromise: Promise<IDBPDatabase<PlanetBloxdDB>> | null = null;
let migrationPromise: Promise<void> | null = null;

/**
 * One-time copy from the legacy BloxdForge IndexedDB database
 * (`bloxdforge-creator-db`) into the PlanetBloxd database.
 * Best-effort: failures are swallowed so the app still works.
 */
async function migrateLegacyDb(db: IDBPDatabase<PlanetBloxdDB>): Promise<void> {
  try {
    const legacy = await openDB<PlanetBloxdDB>('bloxdforge-creator-db', 2);
    const legacyStores = Array.from(legacy.objectStoreNames);
    if (legacyStores.includes('texture_packs')) {
      const keys = await legacy.getAllKeys('texture_packs');
      for (const key of keys) {
        const value = await legacy.get('texture_packs', key);
        if (value !== undefined && (await db.get('texture_packs', key)) === undefined) {
          await db.put('texture_packs', value, key);
        }
      }
    }
    if (legacyStores.includes('keyval')) {
      const keys = await legacy.getAllKeys('keyval');
      for (const key of keys) {
        const value = await legacy.get('keyval', key);
        if (value !== undefined && (await db.get('keyval', key)) === undefined) {
          await db.put('keyval', value, key);
        }
      }
    }
    legacy.close();
  } catch {
    /* legacy DB absent or unreadable — nothing to migrate */
  }
}

const getDb = () => {
  if (typeof window === 'undefined') {
    throw new Error('idb.getDb() called in SSR context (this is a bug)');
  }
  if (!dbPromise) {
    dbPromise = openDB<PlanetBloxdDB>('planetbloxd-creator-db', 2, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
            db.createObjectStore('texture_packs');
        }
        if (oldVersion < 2) {
            db.createObjectStore('keyval');
        }
      },
    }).then(async (db) => {
      if (!migrationPromise) migrationPromise = migrateLegacyDb(db);
      await migrationPromise;
      return db;
    });
  }
  return dbPromise;
};
export const idb = {
  get: async (key: string): Promise<PersistedFile[] | undefined> => {
    if (typeof window === 'undefined') return undefined;
    return (await getDb()).get('texture_packs', key);
  },
  set: async (key: string, val: PersistedFile[]) => {
    if (typeof window === 'undefined') return;
    return (await getDb()).put('texture_packs', val, key);
  },
  del: async (key: string) => {
    if (typeof window === 'undefined') return;
    return (await getDb()).delete('texture_packs', key);
  },
};
export const idbKeyval = {
    get: async <T>(key: string): Promise<T | undefined> => {
        if (typeof window === 'undefined') return undefined;
        const db = await getDb();
        const value = await db.get('keyval', key);
        if (value !== undefined) return value as T;
        const legacyKey = toLegacyKey(key);
        if (legacyKey === key) return undefined;
        const legacyValue = await db.get('keyval', legacyKey);
        if (legacyValue !== undefined) {
          await db.put('keyval', legacyValue, key);
          return legacyValue as T;
        }
        return undefined;
    },
    set: async (key: string, val: unknown) => {
        if (typeof window === 'undefined') return;
        return (await getDb()).put('keyval', val, key);
    },
    del: async (key: string) => {
        if (typeof window === 'undefined') return;
        return (await getDb()).delete('keyval', key);
    },
};
