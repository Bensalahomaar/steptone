/** IndexedDB pour le catalogue produits (images base64 dépassent souvent le quota localStorage). */

const DB_NAME = 'steptone-store'
const DB_VERSION = 1
const STORE_NAME = 'kv'

export const CATALOG_IDB_KEY = 'products-catalog'

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('NO_IDB'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
  })
}

export async function idbCatalogGet() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const r = tx.objectStore(STORE_NAME).get(CATALOG_IDB_KEY)
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}

export async function idbCatalogSet(value) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error || new Error('ABORT'))
    tx.objectStore(STORE_NAME).put(value, CATALOG_IDB_KEY)
  })
}
