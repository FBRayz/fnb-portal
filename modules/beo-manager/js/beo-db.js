const BEO_DB_NAME = 'rayz_fbs_beo_db_v1';
const BEO_DB_VERSION = 1;
const BEO_STORE_NAME = 'beo_records';

function openBEODatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(BEO_DB_NAME, BEO_DB_VERSION);

    request.onupgradeneeded = event => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(BEO_STORE_NAME)) {
        const store = db.createObjectStore(BEO_STORE_NAME, { keyPath: 'id' });
        store.createIndex('eventDate', 'eventDate', { unique: false });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function dbSaveBEO(record) {
  const db = await openBEODatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BEO_STORE_NAME, 'readwrite');
    const store = tx.objectStore(BEO_STORE_NAME);
    const req = store.put(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAllBEOs() {
  const db = await openBEODatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BEO_STORE_NAME, 'readonly');
    const store = tx.objectStore(BEO_STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = req.result || [];
      list.sort((a, b) => {
        const dA = a.eventDate || '';
        const dB = b.eventDate || '';
        if (dA !== dB) return dB.localeCompare(dA);
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

async function dbGetBEOById(id) {
  const db = await openBEODatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BEO_STORE_NAME, 'readonly');
    const store = tx.objectStore(BEO_STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function dbDeleteBEO(id) {
  const db = await openBEODatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BEO_STORE_NAME, 'readwrite');
    const store = tx.objectStore(BEO_STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

async function dbExportBEOJSON() {
  const list = await dbGetAllBEOs();
  const sanitized = list.map(({ fileBlob, ...rest }) => ({
    ...rest,
    hadAttachedFile: Boolean(fileBlob)
  }));
  return JSON.stringify(sanitized, null, 2);
}

async function dbImportBEOJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!Array.isArray(parsed)) {
    throw new Error('Format JSON tidak valid (harus berupa daftar/array BEO).');
  }
  let count = 0;
  for (const item of parsed) {
    if (!item || !item.id || !item.eventName) continue;
    const existing = await dbGetBEOById(item.id);
    await dbSaveBEO({
      ...item,
      fileBlob: existing ? existing.fileBlob : null,
      updatedAt: item.updatedAt || Date.now()
    });
    count++;
  }
  return count;
}
