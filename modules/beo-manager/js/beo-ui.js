let beoCurrentFile = null;
let beoEditingId = null;
let beoAllCache = [];

const BEO_AI_KEY_STORAGE = 'rayz_fbs_beo_gemini_key';

function getStoredGeminiKey() {
  try {
    return (localStorage.getItem(BEO_AI_KEY_STORAGE) || '').trim();
  } catch (e) {
    return '';
  }
}

function saveGeminiKey() {
  const input = document.getElementById('beo-ai-key-input');
  const status = document.getElementById('beo-ai-key-status');
  if (!input) return;
  const val = input.value.trim();
  if (!val) {
    if (status) {
      status.textContent = 'Masukkan API Key terlebih dahulu.';
      status.style.color = '#dc2626';
    }
    return;
  }
  try {
    localStorage.setItem(BEO_AI_KEY_STORAGE, val);
    input.value = '';
    updateAIKeyStatusUI();
  } catch (e) {}
}

function clearGeminiKey() {
  try {
    localStorage.removeItem(BEO_AI_KEY_STORAGE);
  } catch (e) {}
  const input = document.getElementById('beo-ai-key-input');
  if (input) input.value = '';
  updateAIKeyStatusUI();
}

function updateAIKeyStatusUI() {
  const status = document.getElementById('beo-ai-key-status');
  if (!status) return;
  const hasKey = Boolean(getStoredGeminiKey());
  if (hasKey) {
    status.textContent = '✅ API Key tersimpan di browser ini (Mode AI aktif).';
    status.style.color = '#059669';
  } else {
    status.textContent = 'Belum ada API Key — memakai pembaca lokal (PDF.js / OCR).';
    status.style.color = '#64748b';
  }
}

async function initBEOManager() {
  setupBEODropzone();
  updateAIKeyStatusUI();
  await refreshBEOList();
}

function setupBEODropzone() {
  const dropzone = document.getElementById('beo-dropzone');
  const fileInput = document.getElementById('beo-file-input');
  if (!dropzone || !fileInput) return;

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (file) handleBEOFileUpload(file);
  });

  dropzone.addEventListener('dragover', e => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
  dropzone.addEventListener('drop', e => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleBEOFileUpload(file);
  });
}

function setBEOFileStatus(text, type = '') {
  const el = document.getElementById('beo-file-status');
  if (!el) return;
  el.textContent = text;
  el.className = 'beo-file-status visible' + (type ? ` ${type}` : '');
}

function setBEOFormStatus(text, isError = false) {
  const el = document.getElementById('beo-form-status');
  if (!el) return;
  el.textContent = text;
  el.style.color = isError ? '#dc2626' : '#059669';
}

async function handleBEOFileUpload(file) {
  const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = file.type.startsWith('image/');

  if (!isPDF && !isImage) {
    setBEOFileStatus('Format file tidak didukung. Gunakan file PDF atau gambar (JPG/PNG/WEBP).', 'error');
    return;
  }

  beoCurrentFile = file;
  const aiKey = getStoredGeminiKey();
  setBEOFileStatus(`Memproses "${file.name}" (${(file.size / 1024).toFixed(1)} KB)...`);

  // 1) Coba baca dengan Gemini AI jika API Key sudah disimpan di browser ini
  let aiErrorMsg = '';
  if (aiKey && typeof extractBEOWithGeminiAI === 'function') {
    try {
      const parsedAI = await extractBEOWithGeminiAI(file, aiKey, msg => setBEOFileStatus(msg));
      const rawWrap = document.getElementById('beo-raw-wrap');
      const rawArea = document.getElementById('beo-raw-text');
      if (rawWrap) rawWrap.classList.add('visible');
      if (rawArea) rawArea.value = parsedAI.rawText || '';

      fillBEOFormFromParsed(parsedAI, true);
      const foundMenus =
        cleanLinesSimple(parsedAI.coffeeBreakMenus).length +
        cleanLinesSimple(parsedAI.mainMenus).length +
        cleanLinesSimple(parsedAI.stallMenus).length;

      setBEOFileStatus(
        `✨ File "${file.name}" berhasil dibaca AI & form sudah terisi otomatis (${foundMenus} menu ditemukan). Mohon cek sebentar lalu klik Simpan.`,
        'success'
      );
      return;
    } catch (aiErr) {
      aiErrorMsg = aiErr.message || String(aiErr);
      setBEOFileStatus(`Pembacaan AI gagal (${aiErrorMsg}). Mencoba pembaca lokal...`);
    }
  }

  // 2) Fallback ke pembaca lokal (PDF.js / Tesseract OCR)
  try {
    let rawText = '';
    if (isPDF) {
      rawText = await extractTextFromPDF(file, msg => setBEOFileStatus(msg));
    } else {
      rawText = await extractTextFromImage(file, msg => setBEOFileStatus(msg));
    }

    const rawWrap = document.getElementById('beo-raw-wrap');
    const rawArea = document.getElementById('beo-raw-text');
    if (rawWrap) rawWrap.classList.add('visible');
    if (rawArea) rawArea.value = rawText;

    if (!rawText || rawText.trim().length < 5) {
      const aiNote = aiErrorMsg ? ` [Error AI: ${aiErrorMsg}]` : '';
      setBEOFileStatus(
        `File "${file.name}" tersimpan siap upload, tetapi teks tidak terbaca otomatis (mis. PDF hasil scan/foto buram).${aiNote}`,
        'error'
      );
      return;
    }

    const parsed = parseBEOText(rawText);
    fillBEOFormFromParsed(parsed, false);

    const foundMenus =
      cleanLinesSimple(parsed.coffeeBreakMenus).length +
      cleanLinesSimple(parsed.mainMenus).length +
      cleanLinesSimple(parsed.stallMenus).length;

    const aiNote = aiErrorMsg ? ` (Fallback lokal karena AI error: ${aiErrorMsg})` : '';
    setBEOFileStatus(
      `File "${file.name}" berhasil dibaca! Ditemukan ${foundMenus} baris menu otomatis.${aiNote} Mohon periksa & lengkapi manual bila ada bagian yang kurang sesuai.`,
      foundMenus > 0 ? 'success' : 'error'
    );
  } catch (err) {
    const aiNote = aiErrorMsg ? ` | Error AI: ${aiErrorMsg}` : '';
    setBEOFileStatus(
      `Gagal membaca otomatis (${err.message}${aiNote}). File "${file.name}" tetap bisa disimpan, silakan isi form secara manual di bawah.`,
      'error'
    );
  }
}

function cleanLinesSimple(text) {
  return (text || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .map(l => l.replace(/^([-*•▪◦]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
}

function fillBEOFormFromParsed(parsed, overwrite = false) {
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (overwrite) {
      el.value = val || '';
    } else if (val) {
      el.value = val;
    }
  };
  setVal('beo-event-name', parsed.eventName);
  setVal('beo-event-date', parsed.eventDate);
  setVal('beo-layout', parsed.layout);
  setVal('beo-event-time', parsed.eventTime);
  setVal('beo-sales-pic', parsed.salesPic);
  setVal('beo-price-total', parsed.totalPrice);
  setVal('beo-price-payment', parsed.pricePayment);
  setVal('beo-remark', parsed.remark);
  setVal('beo-menu-coffee', parsed.coffeeBreakMenus);
  setVal('beo-menu-main', parsed.mainMenus);
  setVal('beo-menu-stall', parsed.stallMenus);
}

function resetBEOForm() {
  beoEditingId = null;
  beoCurrentFile = null;
  [
    'beo-event-name', 'beo-event-date', 'beo-layout', 'beo-event-time',
    'beo-sales-pic', 'beo-price-total', 'beo-price-payment', 'beo-remark',
    'beo-menu-coffee', 'beo-menu-main', 'beo-menu-stall', 'beo-raw-text'
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  const fileInput = document.getElementById('beo-file-input');
  if (fileInput) fileInput.value = '';

  const status = document.getElementById('beo-file-status');
  if (status) status.className = 'beo-file-status';

  const rawWrap = document.getElementById('beo-raw-wrap');
  if (rawWrap) rawWrap.classList.remove('visible');

  const saveBtn = document.getElementById('beo-save-btn');
  if (saveBtn) saveBtn.textContent = '💾 Simpan ke Database BEO';
  setBEOFormStatus('');
}

async function saveBEOFromForm() {
  const eventName = (document.getElementById('beo-event-name')?.value || '').trim();
  if (!eventName) {
    setBEOFormStatus('Nama Event wajib diisi sebelum menyimpan.', true);
    return;
  }

  let existing = null;
  if (beoEditingId) {
    existing = await dbGetBEOById(beoEditingId);
  }

  const record = {
    id: beoEditingId || ('beo_' + Date.now()),
    eventName,
    eventDate: document.getElementById('beo-event-date')?.value || '',
    layout: (document.getElementById('beo-layout')?.value || '').trim(),
    eventTime: (document.getElementById('beo-event-time')?.value || '').trim(),
    remark: (document.getElementById('beo-remark')?.value || '').trim(),
    totalPrice: (document.getElementById('beo-price-total')?.value || '').trim(),
    pricePayment: (document.getElementById('beo-price-payment')?.value || '').trim(),
    salesPic: (document.getElementById('beo-sales-pic')?.value || '').trim(),
    coffeeBreakMenus: cleanLinesSimple(document.getElementById('beo-menu-coffee')?.value || ''),
    mainMenus: cleanLinesSimple(document.getElementById('beo-menu-main')?.value || ''),
    stallMenus: cleanLinesSimple(document.getElementById('beo-menu-stall')?.value || ''),
    fileName: beoCurrentFile ? beoCurrentFile.name : (existing ? existing.fileName : ''),
    fileType: beoCurrentFile ? beoCurrentFile.type : (existing ? existing.fileType : ''),
    fileSize: beoCurrentFile ? beoCurrentFile.size : (existing ? existing.fileSize : 0),
    fileBlob: beoCurrentFile ? beoCurrentFile : (existing ? existing.fileBlob : null),
    updatedAt: Date.now()
  };

  try {
    await dbSaveBEO(record);
    resetBEOForm();
    setBEOFormStatus(`BEO "${record.eventName}" berhasil disimpan ke database!`);
    await refreshBEOList();
  } catch (err) {
    setBEOFormStatus(`Gagal menyimpan ke database: ${err.message}`, true);
  }
}

async function refreshBEOList() {
  try {
    beoAllCache = await dbGetAllBEOs();
    renderBEOList(beoAllCache);
    if (typeof populateEventDropdown === 'function') {
      await populateEventDropdown();
    }
  } catch (err) {
    const listEl = document.getElementById('beo-list-container');
    if (listEl) {
      listEl.innerHTML = `<div class="beo-empty-state">Gagal membaca database IndexedDB: ${err.message}</div>`;
    }
  }
}

function filterBEOList() {
  const q = (document.getElementById('beo-search-input')?.value || '').toLowerCase().trim();
  if (!q) {
    renderBEOList(beoAllCache);
    return;
  }
  const filtered = beoAllCache.filter(item => {
    const hay = [
      item.eventName, item.eventDate, item.layout, item.salesPic,
      item.totalPrice, item.remark, item.pricePayment,
      ...(item.coffeeBreakMenus || []),
      ...(item.mainMenus || []),
      ...(item.stallMenus || [])
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });
  renderBEOList(filtered);
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRemarkListHTML(rawRemark) {
  const lines = String(rawRemark || '')
    .split(/\r?\n|;\s*/)
    .map(l => l.replace(/^([-*•▪◦]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);
  if (lines.length === 0) return '-';
  return `<ul class="beo-remark-list">${lines.map(l => `<li>${escapeHTML(l)}</li>`).join('')}</ul>`;
}

function formatPaymentStatusHTML(rawPayment) {
  const text = String(rawPayment || '').trim();
  if (!text) return '-';

  const fields = [
    { key: 'deposit', label: 'Deposit Received', pattern: /^deposit\s*received\s*[:\-]\s*(.*)/i },
    { key: 'amount', label: 'Amount', pattern: /^amount\s*[:\-]\s*(.*)/i },
    { key: 'lack', label: 'Lack of Payment', pattern: /^lack\s*of\s*payment\s*[:\-]\s*(.*)/i },
    { key: 'due', label: 'Balance Payment Due', pattern: /^balance\s*payment\s*due\s*[:\-]\s*(.*)/i },
    { key: 'method', label: 'Payment Method', pattern: /^payment\s*method\s*[:\-]\s*(.*)/i }
  ];

  const extracted = {};
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  let matchedAny = false;

  lines.forEach(line => {
    for (const f of fields) {
      const m = line.match(f.pattern);
      if (m) {
        extracted[f.key] = (m[1] || '').trim();
        matchedAny = true;
        break;
      }
    }
  });

  if (!matchedAny) {
    return escapeHTML(text).replace(/\n/g, '<br>');
  }

  const rows = fields.map(f => {
    let valHTML = escapeHTML(extracted[f.key] || '');
    let valClass = 'pay-val';

    if (f.key === 'deposit') {
      const lower = (extracted.deposit || '').toLowerCase();
      if (lower.includes('yes') || lower.includes('ya')) {
        valHTML = '☑ Yes &nbsp; ☐ No';
      } else if (lower.includes('no') || lower.includes('tidak')) {
        valHTML = '☐ Yes &nbsp; ☑ No';
      } else {
        valHTML = '☐ Yes &nbsp; ☐ No';
      }
      valClass = 'pay-val';
    } else if (f.key === 'lack' && extracted.lack) {
      valClass = 'pay-lack';
    }

    return `<tr><td class="pay-label">${f.label}</td><td class="pay-sep">:</td><td class="${valClass}">${valHTML}</td></tr>`;
  }).join('');

  return `<table class="beo-payment-table">${rows}</table>`;
}

function renderBEOList(list) {
  const listEl = document.getElementById('beo-list-container');
  const countEl = document.getElementById('beo-count-label');
  if (countEl) countEl.textContent = `${list.length} BEO tersimpan`;
  if (!listEl) return;

  if (list.length === 0) {
    listEl.innerHTML = '<div class="beo-empty-state">Belum ada data BEO tersimpan. Upload file PDF / foto BEO atau isi form manual di atas.</div>';
    return;
  }

  listEl.innerHTML = list.map(item => {
    const cbMenus = item.coffeeBreakMenus || [];
    const mainMenus = item.mainMenus || [];
    const stallMenus = item.stallMenus || [];
    const cbHTML = cbMenus.length > 0
      ? `<ul>${cbMenus.map(m => `<li>${escapeHTML(m)}</li>`).join('')}</ul>`
      : '<span style="color:#94a3b8;font-size:0.78rem;">Belum ada menu coffee break</span>';
    const mainHTML = mainMenus.length > 0
      ? `<ul>${mainMenus.map(m => `<li>${escapeHTML(m)}</li>`).join('')}</ul>`
      : '<span style="color:#94a3b8;font-size:0.78rem;">Belum ada menu lunch/dinner</span>';
    const stallHTML = stallMenus.length > 0
      ? `<ul>${stallMenus.map(m => `<li>${escapeHTML(m)}</li>`).join('')}</ul>`
      : '<span style="color:#94a3b8;font-size:0.78rem;">Belum ada menu stall</span>';

    const hasFile = Boolean(item.fileBlob || item.fileUrl);
    const sourceBadge = item.source === 'github'
      ? '<span class="beo-badge green">☁ GitHub DB</span>'
      : '<span class="beo-badge">💻 Lokal Browser</span>';
    const fileBadge = hasFile
      ? `<span class="beo-badge green">📎 ${escapeHTML(item.fileName || 'File Terlampir')}</span>`
      : '<span class="beo-badge">Input Manual</span>';

    return `
      <div class="beo-item">
        <div class="beo-item-top">
          <div>
            <div class="beo-item-title">${escapeHTML(item.eventName)}</div>
            <div class="beo-item-badges">
              ${sourceBadge}
              ${item.eventDate ? `<span class="beo-badge amber">📅 ${escapeHTML(item.eventDate)}</span>` : ''}
              ${item.eventTime ? `<span class="beo-badge">🕒 ${escapeHTML(item.eventTime)}</span>` : ''}
              ${item.layout ? `<span class="beo-badge">🪑 ${escapeHTML(item.layout)}</span>` : ''}
              ${fileBadge}
            </div>
          </div>
        </div>

        <div class="beo-item-meta">
          <div><strong>Sales / PIC</strong>${escapeHTML(item.salesPic || '-')}</div>
          <div><strong>Harga Event</strong><span style="font-weight:700;color:#0f172a;">${escapeHTML(item.totalPrice || '-')}</span></div>
          <div><strong>Payment Status</strong>${formatPaymentStatusHTML(item.pricePayment)}</div>
          <div><strong>Remark</strong>${formatRemarkListHTML(item.remark)}</div>
        </div>

        <div class="beo-item-menus">
          <div class="beo-menu-box">
            <strong>☕ Menu Coffee Break (${cbMenus.length})</strong>
            ${cbHTML}
          </div>
          <div class="beo-menu-box">
            <strong>🍽 Menu Lunch / Dinner (${mainMenus.length})</strong>
            ${mainHTML}
          </div>
          <div class="beo-menu-box">
            <strong>🍢 Menu Stall — A5 (${stallMenus.length})</strong>
            ${stallHTML}
          </div>
        </div>

        <div class="beo-item-actions">
          ${mainMenus.length > 0 ? `<button type="button" class="beo-btn beo-btn-primary beo-btn-sm" onclick="sendBEOMenuToFoodTag('${item.id}', 'main')">🏷 Food Tag: Lunch/Dinner</button>` : ''}
          ${stallMenus.length > 0 ? `<button type="button" class="beo-btn beo-btn-dark beo-btn-sm" onclick="sendBEOMenuToFoodTag('${item.id}', 'stall')">🏷 Food Tag: Stall (A5)</button>` : ''}
          ${hasFile ? `<button type="button" class="beo-btn beo-btn-sm" onclick="previewBEOFile('${item.id}')">👁 Lihat File PDF/Foto</button>` : ''}
          <button type="button" class="beo-btn beo-btn-sm" onclick="editBEORecord('${item.id}')">✎ Edit</button>
          <button type="button" class="beo-btn beo-btn-danger beo-btn-sm" onclick="deleteBEORecord('${item.id}')">Hapus</button>
        </div>
      </div>
    `;
  }).join('');
}

async function editBEORecord(id) {
  const item = await dbGetBEOById(id);
  if (!item) return;

  beoEditingId = item.id;
  beoCurrentFile = null;

  document.getElementById('beo-event-name').value = item.eventName || '';
  document.getElementById('beo-event-date').value = item.eventDate || '';
  document.getElementById('beo-layout').value = item.layout || '';
  document.getElementById('beo-event-time').value = item.eventTime || '';
  document.getElementById('beo-sales-pic').value = item.salesPic || '';
  document.getElementById('beo-price-total').value = item.totalPrice || '';
  document.getElementById('beo-price-payment').value = item.pricePayment || '';
  document.getElementById('beo-remark').value = item.remark || '';
  document.getElementById('beo-menu-coffee').value = (item.coffeeBreakMenus || []).join('\n');
  document.getElementById('beo-menu-main').value = (item.mainMenus || []).join('\n');
  document.getElementById('beo-menu-stall').value = (item.stallMenus || []).join('\n');

  const saveBtn = document.getElementById('beo-save-btn');
  if (saveBtn) saveBtn.textContent = '💾 Update Data BEO';
  setBEOFileStatus(
    (item.fileBlob || item.fileUrl)
      ? `Mengedit "${item.eventName}". File lama "${item.fileName}" tetap tersimpan jika tidak upload file baru.`
      : `Mengedit "${item.eventName}" (belum ada lampiran file).`,
    'success'
  );
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteBEORecord(id) {
  const item = await dbGetBEOById(id);
  if (!item) return;
  if (item.source === 'github') {
    alert(`BEO "${item.eventName}" berasal dari database GitHub (database/beo-records.js). Untuk menghapus permanen dari semua perangkat, hapus datanya di file database/beo-records.js lalu commit/upload ulang ke GitHub.`);
    return;
  }
  if (!confirm(`Hapus BEO "${item.eventName}" beserta lampiran filenya dari database lokal browser ini?`)) return;
  await dbDeleteBEO(id);
  await refreshBEOList();
}

async function previewBEOFile(id) {
  const item = await dbGetBEOById(id);
  if (!item || (!item.fileBlob && !item.fileUrl)) return;

  const isLocalBlob = Boolean(item.fileBlob);
  const url = isLocalBlob ? URL.createObjectURL(item.fileBlob) : item.fileUrl;
  const isPDF = item.fileType === 'application/pdf' || (item.fileName || item.fileUrl || '').toLowerCase().endsWith('.pdf');

  const overlay = document.createElement('div');
  overlay.className = 'beo-modal-overlay';
  overlay.innerHTML = `
    <div class="beo-modal-box">
      <div class="beo-modal-header">
        <strong>${escapeHTML(item.fileName || item.eventName)}</strong>
        <div style="display:flex;gap:8px;align-items:center;">
          <a href="${url}" download="${escapeHTML(item.fileName || 'BEO')}" class="beo-btn beo-btn-amber beo-btn-sm" style="text-decoration:none;">⬇ Download</a>
          <button type="button" class="beo-btn beo-btn-sm" id="beo-modal-close">Tutup</button>
        </div>
      </div>
      <div class="beo-modal-body">
        ${isPDF ? `<iframe src="${url}"></iframe>` : `<img src="${url}" alt="BEO">`}
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  const close = () => {
    if (isLocalBlob) URL.revokeObjectURL(url);
    overlay.remove();
  };
  document.getElementById('beo-modal-close').onclick = close;
  overlay.addEventListener('click', e => {
    if (e.target === overlay) close();
  });
}

async function sendBEOMenuToFoodTag(id, menuType) {
  const item = await dbGetBEOById(id);
  if (!item) return;

  let items = [];
  let labelSuffix = '';
  let targetSize = '8.9x5.9';
  if (menuType === 'coffee') {
    items = item.coffeeBreakMenus || [];
    labelSuffix = 'Coffee Break';
  } else if (menuType === 'main') {
    items = item.mainMenus || [];
    labelSuffix = 'Lunch/Dinner';
  } else if (menuType === 'stall') {
    items = item.stallMenus || [];
    labelSuffix = 'Stall (A5)';
    targetSize = '18.5x13.8';
  } else {
    items = [...(item.coffeeBreakMenus || []), ...(item.mainMenus || [])];
    labelSuffix = 'Coffee Break + Lunch/Dinner';
  }

  if (items.length === 0) return;

  const cleanTagItems = typeof stripPaxLabel === 'function'
    ? items.map(m => stripPaxLabel(m)).filter(Boolean)
    : items;

  // Sinkronkan pilihan aktif di dropdown Event Menu dengan Database BEO
  const presetName = `${item.eventName} - ${labelSuffix}`;
  if (typeof populateEventDropdown === 'function') {
    await populateEventDropdown(`${item.id}::${menuType}`);
  }

  // Pindah ke tab Food Tag Generator
  const foodTagTab = document.querySelector('.nav-tab[data-section="food-tag-section"]');
  if (foodTagTab && typeof switchTab === 'function') {
    switchTab(foodTagTab);
  }

  // Sesuaikan ukuran otomatis: Stall -> A5 Portrait, lainnya -> A4 Landscape (jika sebelumnya A5)
  if (typeof currentSize !== 'undefined' && typeof selectSize === 'function') {
    if (menuType === 'stall' || currentSize === '18.5x13.8') {
      const sizeBtn = document.querySelector(`#size-selector .btn-opt[data-size="${targetSize}"]`);
      if (sizeBtn) selectSize(sizeBtn);
    }
  }

  if (typeof fillTagsWithItems === 'function') {
    fillTagsWithItems(cleanTagItems);
  }
  if (typeof showEventStatus === 'function') {
    const sizeNote = menuType === 'stall' ? ' — otomatis A5 Portrait' : '';
    showEventStatus(`Menu BEO "${presetName}" (${cleanTagItems.length} menu) siap dicetak${sizeNote}!`);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleExportGitHubDB() {
  if (typeof dbExportGitHubJS !== 'function') return;
  const jsContent = await dbExportGitHubJS();
  const blob = new Blob([jsContent], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'beo-records.js';
  a.click();
  URL.revokeObjectURL(url);
  setBEOFormStatus('File beo-records.js berhasil diunduh! Upload ke folder database/ di GitHub dan taruh PDF aslinya di folder database/pdfs/.');
}

async function handleExportBEOBackup() {
  const json = await dbExportBEOJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-database-beo-rayz-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

async function handleImportBEOBackup(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const count = await dbImportBEOJSON(text);
    setBEOFormStatus(`${count} data BEO berhasil diimpor dari file backup.`);
    await refreshBEOList();
  } catch (err) {
    setBEOFormStatus(`Gagal impor backup: ${err.message}`, true);
  }
  input.value = '';
}
