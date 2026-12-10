import { OLD_TO_NEW } from '../engine/FighterIdMap'
import legacyVoices from './legacyVoiceKeys.json'

const voiceAliases: Readonly<Record<string, string>> = legacyVoices

// The version-change transaction commits the copies and schema version together.
function copyLegacyUploads(store: IDBObjectStore, voices: boolean) {
  const request = store.openCursor()
  request.onsuccess = () => {
    const cursor = request.result
    if (!cursor) return
    const key = String(cursor.key)
    const [fighter, expression] = key.split(':')
    const destination = voices ? voiceAliases[key] :
      Object.hasOwn(OLD_TO_NEW, fighter) ? OLD_TO_NEW[fighter] + ':' + expression : undefined
    if (!destination || destination === key) {
      cursor.continue()
      return
    }
    const existing = store.getKey(destination)
    existing.onsuccess = () => {
      if (existing.result === undefined) store.add({ ...cursor.value, key: destination }, destination)
      cursor.continue()
    }
  }
}

const DB_NAME = 'tfi-memestars-assets'
const DB_VERSION = 2
const FACE_STORE = 'faces'
const VOICE_STORE = 'voices'

export interface StoredAsset {
  key: string
  blob: Blob
  mime: string
  fileName: string
  updatedAt: number
}

const LEGACY_KEYS: [string, string][] = [
  ['fight-creator', 'memestars-creator'],
  ['fight-name', 'memestars-name'],
  ['fight-bosses', 'memestars-bosses'],
  ['fight-hud', 'memestars-hud'],
]

export function migrateLegacyStorage(): void {
  if (typeof localStorage === 'undefined') return
  for (const [legacyKey, nextKey] of LEGACY_KEYS) {
    try {
      const legacyVal = localStorage.getItem(legacyKey)
      const nextVal = localStorage.getItem(nextKey)
      if (legacyVal !== null && nextVal === null) {
        localStorage.setItem(nextKey, legacyVal)
      } else if (nextVal !== null && legacyVal === null) {
        localStorage.setItem(legacyKey, nextVal)
      }
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }
}

export function readPref(legacyKey: string, nextKey: string): string | null {
  if (typeof localStorage === 'undefined') return null
  try {
    return localStorage.getItem(nextKey) ?? localStorage.getItem(legacyKey)
  } catch {
    return null
  }
}

export function writePref(legacyKey: string, nextKey: string, value: string): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(nextKey, value)
    localStorage.setItem(legacyKey, value)
  } catch {
    // Ignore storage errors
  }
}

let dbPromise: Promise<IDBDatabase | null> | null = null

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = (event) => {
        const db = req.result
        if (!db.objectStoreNames.contains(FACE_STORE)) db.createObjectStore(FACE_STORE)
        if (!db.objectStoreNames.contains(VOICE_STORE)) db.createObjectStore(VOICE_STORE)
        if (event.oldVersion === 1 && req.transaction) {
          copyLegacyUploads(req.transaction.objectStore(FACE_STORE), false)
          copyLegacyUploads(req.transaction.objectStore(VOICE_STORE), true)
        }
      }
      req.onsuccess = () => {
        const db = req.result
        db.onversionchange = () => {
          db.close()
          dbPromise = null
        }
        db.onclose = () => {
          dbPromise = null
        }
        resolve(db)
      }
      req.onerror = () => {
        dbPromise = null
        resolve(null)
      }
      req.onblocked = () => {
        dbPromise = null
        resolve(null)
      }
    } catch {
      dbPromise = null
      resolve(null)
    }
  })
  return dbPromise
}

async function putRecord(storeName: string, key: string, value: StoredAsset): Promise<void> {
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite')
    tx.objectStore(storeName).put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function getRecord(storeName: string, key: string): Promise<StoredAsset | null> {
  const db = await openDb()
  if (!db) return null
  return new Promise((resolve) => {
    const tx = db.transaction(storeName, 'readonly')
    const req = tx.objectStore(storeName).get(key)
    req.onsuccess = () => resolve((req.result as StoredAsset | undefined) ?? null)
    req.onerror = () => resolve(null)
  })
}

async function deleteRecord(storeName: string, key: string): Promise<void> {
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    const tx = db.transaction(storeName, 'readwrite')
    tx.objectStore(storeName).delete(key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => resolve()
  })
}

async function listKeys(storeName: string): Promise<string[]> {
  const db = await openDb()
  if (!db) return []
  return new Promise((resolve) => {
    const tx = db.transaction(storeName, 'readonly')
    const req = tx.objectStore(storeName).getAllKeys()
    req.onsuccess = () => resolve((req.result as string[]) ?? [])
    req.onerror = () => resolve([])
  })
}

export const AssetStore = {
  faceKey: (fighterId: string, expression: string) => `${fighterId}:${expression}`,
  voiceKey: (fighterId: string, voiceKey: string) => `${fighterId}:${voiceKey}`,

  saveFace(fighterId: string, expression: string, blob: Blob, fileName: string) {
    const key = this.faceKey(fighterId, expression)
    return putRecord(FACE_STORE, key, {
      key,
      blob,
      mime: blob.type || 'image/png',
      fileName,
      updatedAt: Date.now(),
    })
  },

  loadFace(fighterId: string, expression: string) {
    return getRecord(FACE_STORE, this.faceKey(fighterId, expression))
  },

  deleteFace(fighterId: string, expression: string) {
    return deleteRecord(FACE_STORE, this.faceKey(fighterId, expression))
  },

  listFaceKeys() {
    return listKeys(FACE_STORE)
  },

  saveVoice(fighterId: string, voiceKey: string, blob: Blob, fileName: string) {
    const key = this.voiceKey(fighterId, voiceKey)
    return putRecord(VOICE_STORE, key, {
      key,
      blob,
      mime: blob.type || 'audio/mpeg',
      fileName,
      updatedAt: Date.now(),
    })
  },

  loadVoice(fighterId: string, voiceKey: string) {
    return getRecord(VOICE_STORE, this.voiceKey(fighterId, voiceKey))
  },

  deleteVoice(fighterId: string, voiceKey: string) {
    return deleteRecord(VOICE_STORE, this.voiceKey(fighterId, voiceKey))
  },

  listVoiceKeys() {
    return listKeys(VOICE_STORE)
  },
}
