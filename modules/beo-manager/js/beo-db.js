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

function getGitHubBEORecords() {
  if (!Array.isArray(window.GITHUB_BEO_RECORDS)) return [];
  return window.GITHUB_BEO_RECORDS.map(item => ({
    ...item,
    source: 'github',
    fileUrl: item.fileUrl || (item.fileName ? `database/pdfs/${item.fileName}` : '')
  }));
}

async function dbGetLocalOnlyBEOs() {
  const db = await openBEODatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BEO_STORE_NAME, 'readonly');
    const store = tx.objectStore(BEO_STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = (req.result || []).map(item => ({ ...item, source: 'local' }));
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

function sortBEORecords(list) {
  return list.sort((a, b) => {
    const dA = a.eventDate || '';
    const dB = b.eventDate || '';
    if (dA !== dB) return dB.localeCompare(dA);
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
}

async function dbSaveBEO(record) {
  const db = await openBEODatabase();
  const cleanRecord = { ...record };
  delete cleanRecord.source;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BEO_STORE_NAME, 'readwrite');
    const store = tx.objectStore(BEO_STORE_NAME);
    const req = store.put(cleanRecord);
    req.onsuccess = () => resolve(cleanRecord);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAllBEOs() {
  const githubList = getGitHubBEORecords();
  let localList = [];
  try {
    localList = await dbGetLocalOnlyBEOs();
  } catch (e) {
    localList = [];
  }

  // Gabungkan: jika ID sama, versi lokal (editan terbaru di browser ini) menimpa versi GitHub
  const mergedMap = new Map();
  githubList.forEach(item => mergedMap.set(item.id, item));
  localList.forEach(item => {
    const prev = mergedMap.get(item.id);
    if (prev && !item.fileBlob && prev.fileUrl) {
      mergedMap.set(item.id, { ...item, fileUrl: item.fileUrl || prev.fileUrl });
    } else {
      mergedMap.set(item.id, item);
    }
  });

  return sortBEORecords(Array.from(mergedMap.values()));
}

async function dbGetBEOById(id) {
  const db = await openBEODatabase();
  const localItem = await new Promise((resolve, reject) => {
    const tx = db.transaction(BEO_STORE_NAME, 'readonly');
    const store = tx.objectStore(BEO_STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });

  const ghItem = getGitHubBEORecords().find(x => x.id === id) || null;
  if (localItem) {
    return {
      ...localItem,
      source: 'local',
      fileUrl: localItem.fileUrl || (ghItem ? ghItem.fileUrl : '')
    };
  }
  return ghItem;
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

async function dbBuildPortableRecords() {
  const list = await dbGetAllBEOs();
  return list.map(({ fileBlob, source, ...rest }) => {
    const fileName = rest.fileName || '';
    const fileUrl = rest.fileUrl || (fileName ? `database/pdfs/${fileName}` : '');
    return {
      id: rest.id,
      eventName: rest.eventName || '',
      eventDate: rest.eventDate || '',
      layout: rest.layout || '',
      eventTime: rest.eventTime || '',
      salesPic: rest.salesPic || '',
      totalPrice: rest.totalPrice || '',
      pricePayment: rest.pricePayment || '',
      remark: rest.remark || '',
      coffeeBreakMenus: Array.isArray(rest.coffeeBreakMenus) ? rest.coffeeBreakMenus : [],
      mainMenus: Array.isArray(rest.mainMenus) ? rest.mainMenus : [],
      stallMenus: Array.isArray(rest.stallMenus) ? rest.stallMenus : [],
      fileName,
      fileType: rest.fileType || '',
      fileUrl,
      updatedAt: rest.updatedAt || Date.now()
    };
  });
}

async function dbExportBEOJSON() {
  const portable = await dbBuildPortableRecords();
  return JSON.stringify(portable, null, 2);
}

async function dbExportGitHubJS() {
  const portable = await dbBuildPortableRecords();
  const header = [
    '// Database BEO yang di-host di GitHub Pages (otomatis terbaca di semua HP & PC)',
    '// Simpan file PDF/foto BEO asli ke dalam folder: database/pdfs/',
    `// Terakhir di-export: ${new Date().toISOString()}`,
    ''
  ].join('\n');
  return `${header}window.GITHUB_BEO_RECORDS = ${JSON.stringify(portable, null, 2)};\n`;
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
      fileUrl: item.fileUrl || (item.fileName ? `database/pdfs/${item.fileName}` : ''),
      updatedAt: item.updatedAt || Date.now()
    });
    count++;
  }
  return count;
}
