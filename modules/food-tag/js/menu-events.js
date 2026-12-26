// Dropdown Event Menu Food Tag:
// 1) Menu Default bawaan (selalu tampil seketika & tidak ikut terhapus)
// 2) Menu dari Database BEO (IndexedDB) — otomatis sinkron saat BEO ditambah/diubah/dihapus

const DEFAULT_FOOD_TAG_MENUS = [
  {
    id: 'default::cb-hot-water',
    isDefault: true,
    menuType: 'main',
    targetSize: '8.9x5.9',
    name: '1. Coffee Break (Hot Water)',
    items: [
      'Hot Water',
      'Robusta Coffee Powder',
      'Susu Kental Manis'
    ]
  },
  {
    id: 'default::cb-coffee-tea',
    isDefault: true,
    menuType: 'main',
    targetSize: '8.9x5.9',
    name: '2. Coffee Break (Coffee - Tea)',
    items: [
      'Hot Coffee',
      'Hot Tea',
      'Susu Kental Manis'
    ]
  },
  {
    id: 'default::cb-ballroom-a5',
    isDefault: true,
    menuType: 'stall',
    targetSize: '18.5x13.8',
    name: '3. Coffee Break Ballroom (A5)',
    items: [
      'Hot Tea',
      'Hot Coffee'
    ]
  },
  {
    id: 'default::breakfast-legacy',
    isDefault: true,
    menuType: 'main',
    targetSize: '8.9x5.9',
    targetTheme: 'legacy',
    name: '4. Breakfast (Legacy)',
    items: [
      'Choco Crunch',
      'Fresh Milk',
      'Corn Flakes',
      'Bubur Ayam',
      'Kaldu Ayam',
      'Soto Ayam',
      'Jajanan Pasar',
      'Toast Bread',
      'Slice Fruit',
      'Pudding',
      'Pecel',
      'Omelette & Sausage',
      'Cwi Mie',
      'Gorengan',
      'Hot Water',
      'Guava Juice',
      'Orange Juice',
      'Soursop Juice',
      'Infused Water'
    ]
  },
  {
    id: 'default::breakfast-sunshine',
    isDefault: true,
    menuType: 'main',
    targetSize: '8.9x5.9',
    targetTheme: 'sunshine',
    name: '5. Breakfast (Sunshine)',
    items: [
      'Choco Crunch',
      'Fresh Milk',
      'Corn Flakes',
      'Bubur Ayam',
      'Kaldu Ayam',
      'Soto Ayam',
      'Slice Fruit',
      'Pudding',
      'Pecel',
      'Cwi Mie',
      'Gorengan',
      'Hot Water',
      'Guava Juice',
      'Orange Juice',
      'Soursop Juice',
      'Infused Water',
      'Mayonaise Sauce',
      'Thousand Island Sauce',
      'Tar-Tar Sauce',
      'Strawberry Jam',
      'Apple Jam',
      'Blueberry Jam',
      'Butter',
      'Hot Tea',
      'Hot Coffee',
      'Polo Pendem',
      'Wedhang Jahe',
      'Penyetan'
    ]
  }
];

let syncedDropdownOptions = [...DEFAULT_FOOD_TAG_MENUS];

function renderDropdownOptions(select, beoOptions, selectedId) {
  select.innerHTML = '';

  const placeholderOpt = document.createElement('option');
  placeholderOpt.value = '';
  placeholderOpt.textContent = '-- Pilih Event Menu --';
  select.appendChild(placeholderOpt);

  // Group 1: Menu Default
  const defaultGroup = document.createElement('optgroup');
  defaultGroup.label = 'Menu Default';
  DEFAULT_FOOD_TAG_MENUS.forEach(optData => {
    const opt = document.createElement('option');
    opt.value = optData.id;
    opt.textContent = `${optData.name} (${optData.items.length} menu)`;
    if (optData.id === selectedId) opt.selected = true;
    defaultGroup.appendChild(opt);
  });
  select.appendChild(defaultGroup);

  // Group 2: Menu dari Database BEO
  if (beoOptions && beoOptions.length > 0) {
    const beoGroup = document.createElement('optgroup');
    beoGroup.label = 'Menu dari Database BEO';
    beoOptions.forEach(optData => {
      const opt = document.createElement('option');
      opt.value = optData.id;
      opt.textContent = `${optData.name} (${optData.items.length} menu)`;
      if (optData.id === selectedId) opt.selected = true;
      beoGroup.appendChild(opt);
    });
    select.appendChild(beoGroup);
  }
}

async function initEventPresets() {
  // Bersihkan sisa preset lama di localStorage agar tidak ada data "hantu"
  try {
    localStorage.removeItem('rayz_fbs_foodtag_events_v1');
  } catch (e) {}

  await populateEventDropdown();
}

function buildOptionsFromBEORecords(records) {
  const options = [];
  (records || []).forEach(item => {
    const mainMenus = Array.isArray(item.mainMenus) ? item.mainMenus : [];
    const stallMenus = Array.isArray(item.stallMenus) ? item.stallMenus : [];

    if (mainMenus.length > 0) {
      options.push({
        id: `${item.id}::main`,
        beoId: item.id,
        isDefault: false,
        menuType: 'main',
        targetSize: '8.9x5.9',
        name: `${item.eventName} - Lunch/Dinner`,
        items: mainMenus
      });
    }
    if (stallMenus.length > 0) {
      options.push({
        id: `${item.id}::stall`,
        beoId: item.id,
        isDefault: false,
        menuType: 'stall',
        targetSize: '18.5x13.8',
        name: `${item.eventName} - Stall (A5)`,
        items: stallMenus
      });
    }
  });
  return options;
}

async function populateEventDropdown(selectedId = '') {
  const select = document.getElementById('event-preset-select');
  if (!select) return;

  // Tampilkan 5 Menu Default segera tanpa menunggu IndexedDB
  syncedDropdownOptions = [...DEFAULT_FOOD_TAG_MENUS];
  renderDropdownOptions(select, [], selectedId);

  let records = [];
  if (typeof dbGetAllBEOs === 'function') {
    try {
      records = await dbGetAllBEOs();
    } catch (e) {
      records = [];
    }
  }

  const beoOptions = buildOptionsFromBEORecords(records);
  if (beoOptions.length > 0) {
    syncedDropdownOptions = [...DEFAULT_FOOD_TAG_MENUS, ...beoOptions];
    renderDropdownOptions(select, beoOptions, selectedId);
  }
}

function stripPaxLabel(text) {
  return String(text || '')
    .replace(/\(\s*(?:@?\s*)?\d+\s*(?:pax|porsi|pcs|pc|orang|org|portion|portions|pack|packs)\s*\)/gi, '')
    .replace(/(?:[-–—:,/]|@)?\s*\b\d+\s*(?:pax|porsi|pcs|pc|orang|org|portion|portions|pack|packs)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s\-–—:,/]+$/g, '')
    .trim();
}

function cleanMenuLines(rawText) {
  return rawText
    .split(/\r?\n/)
    .map(line => line.trim())
    .map(line => line.replace(/^([-*•]|\d+[.)])\s+/, '').trim())
    .map(line => stripPaxLabel(line))
    .filter(line => line.length > 0);
}

function fillTagsWithItems(items) {
  const cleanedItems = items.map(item => stripPaxLabel(item)).filter(Boolean);
  const isA5 = currentSize === '18.5x13.8';
  const cardsPerPage = isA5 ? 1 : 6;
  const requiredPages = Math.max(1, Math.ceil(cleanedItems.length / cardsPerPage));

  activePages = Array.from({ length: requiredPages }, (_, i) => i + 1);
  renderPages();

  const inputs = document.querySelectorAll('#pages-container .tag-input-area');
  cleanedItems.forEach((itemText, idx) => {
    if (inputs[idx]) {
      inputs[idx].textContent = itemText;
    }
  });
}

function applySelectedEvent() {
  const select = document.getElementById('event-preset-select');
  if (!select || !select.value) return;

  const found = syncedDropdownOptions.find(ev => ev.id === select.value);
  if (!found) return;

  if (found.targetTheme && typeof selectTheme === 'function') {
    const themeBtn = document.querySelector(`#design-selector .btn-opt[data-theme="${found.targetTheme}"]`);
    if (themeBtn) selectTheme(themeBtn);
  }

  const targetSize = found.targetSize || (found.menuType === 'stall' ? '18.5x13.8' : '8.9x5.9');
  if (typeof currentSize !== 'undefined' && typeof selectSize === 'function') {
    if (targetSize === '18.5x13.8' || currentSize === '18.5x13.8') {
      const sizeBtn = document.querySelector(`#size-selector .btn-opt[data-size="${targetSize}"]`);
      if (sizeBtn) selectSize(sizeBtn);
    }
  }

  fillTagsWithItems(found.items);
  const notes = [];
  if (targetSize === '18.5x13.8') notes.push('A5 Portrait');
  if (found.targetTheme) notes.push(`tema ${found.targetTheme}`);
  const noteText = notes.length > 0 ? ` — otomatis ${notes.join(', ')}` : '';
  showEventStatus(`Menu "${found.name}" diterapkan (${found.items.length} menu${noteText}). Siap cetak!`);
}

function toggleEventManager() {
  const panel = document.getElementById('event-manager-panel');
  if (!panel) return;
  const isHidden = panel.style.display === 'none' || panel.style.display === '';
  panel.style.display = isHidden ? 'block' : 'none';
}

function loadSelectedEventToEditor() {
  const select = document.getElementById('event-preset-select');
  const nameInput = document.getElementById('event-name-input');
  const menuTextarea = document.getElementById('event-menu-input');
  const panel = document.getElementById('event-manager-panel');

  if (!select || !select.value) {
    showEventStatus('Pilih dulu event dari dropdown yang ingin diedit.', true);
    return;
  }

  const found = syncedDropdownOptions.find(ev => ev.id === select.value);
  if (!found) return;

  if (panel) panel.style.display = 'block';
  if (nameInput) nameInput.value = found.name;
  if (menuTextarea) menuTextarea.value = found.items.join('\n');
  showEventStatus(
    found.isDefault
      ? `Mengedit salinan dari menu default "${found.name}". Klik Simpan untuk membuat event baru.`
      : `Mengedit sementara "${found.name}". Untuk ubah permanen, edit dari tab Upload & Database BEO.`
  );
}

async function saveEventPreset() {
  const nameInput = document.getElementById('event-name-input');
  const menuTextarea = document.getElementById('event-menu-input');
  if (!nameInput || !menuTextarea) return;

  const name = nameInput.value.trim();
  const items = cleanMenuLines(menuTextarea.value);

  if (!name) {
    showEventStatus('Isi Nama Event terlebih dahulu.', true);
    return;
  }
  if (items.length === 0) {
    showEventStatus('Isi minimal 1 menu (1 baris = 1 menu).', true);
    return;
  }

  if (typeof dbSaveBEO === 'function') {
    const newId = 'beo_' + Date.now();
    await dbSaveBEO({
      id: newId,
      eventName: name,
      eventDate: '',
      layout: '',
      eventTime: '',
      remark: '',
      pricePayment: '',
      salesPic: '',
      coffeeBreakMenus: [],
      mainMenus: items,
      stallMenus: [],
      fileName: '',
      fileType: '',
      fileSize: 0,
      fileBlob: null,
      updatedAt: Date.now()
    });
    if (typeof refreshBEOList === 'function') await refreshBEOList();
    else await populateEventDropdown(`${newId}::main`);
    fillTagsWithItems(items);
    showEventStatus(`Event "${name}" (${items.length} menu) disimpan ke Database BEO & diisi ke Food Tag!`);
  } else {
    fillTagsWithItems(items);
    showEventStatus(`"${name}" (${items.length} menu) diisi ke Food Tag.`);
  }
}

async function deleteSelectedEvent() {
  const select = document.getElementById('event-preset-select');
  if (!select || !select.value) {
    showEventStatus('Pilih event yang ingin dihapus terlebih dahulu.', true);
    return;
  }

  const found = syncedDropdownOptions.find(ev => ev.id === select.value);
  if (!found) return;

  if (found.isDefault) {
    showEventStatus('Menu default tidak dapat dihapus.', true);
    return;
  }

  if (typeof dbDeleteBEO === 'function') {
    if (!confirm(`Hapus "${found.name}" beserta seluruh data BEO terkait dari database?`)) return;
    await dbDeleteBEO(found.beoId);
    if (typeof refreshBEOList === 'function') await refreshBEOList();
    else await populateEventDropdown();
    showEventStatus(`Event "${found.name}" telah dihapus dari Database BEO & dropdown.`);
  }
}

function showEventStatus(message, isError = false) {
  const statusEl = document.getElementById('event-status-msg');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#dc2626' : '#059669';
}
