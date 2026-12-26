let currentTheme = 'legacy';
let currentSize = '8.9x5.9';
let activePages = [1];
let imgBasePath = 'assets/images/';

function initFoodTagGenerator(basePath) {
  if (basePath) imgBasePath = basePath;
  renderPages();
}

function selectTheme(btn) {
  document.querySelectorAll('#design-selector .btn-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentTheme = btn.getAttribute('data-theme');
  renderPagesWithPreservedText();
}

function selectSize(btn) {
  const existingTexts = getExistingTagTexts();
  document.querySelectorAll('#size-selector .btn-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentSize = btn.getAttribute('data-size');

  const lastFilledIdx = existingTexts.reduce((last, html, idx) => {
    const plain = html.replace(/<br\s*\/?>/gi, '').replace(/&nbsp;/gi, ' ').trim();
    return plain.length > 0 ? idx : last;
  }, -1);

  const cardsPerPage = currentSize === '18.5x13.8' ? 1 : 6;
  const neededPages = Math.max(1, Math.ceil((lastFilledIdx + 1) / cardsPerPage));
  if (lastFilledIdx >= 0) {
    activePages = Array.from({ length: neededPages }, (_, i) => i + 1);
  }

  renderPages();
  restoreTagTexts(existingTexts);
}

function addOnePage() {
  const nextPage = activePages.length > 0 ? Math.max(...activePages) + 1 : 1;
  activePages.push(nextPage);
  renderPagesWithPreservedText();
}

function addPage(pageNum) {
  if (!activePages.includes(pageNum)) {
    activePages.push(pageNum);
    activePages.sort((a, b) => a - b);
    renderPagesWithPreservedText();
  }
}

function clearAllTags() {
  activePages = [1];
  const select = document.getElementById('event-preset-select');
  if (select) select.value = '';
  const statusEl = document.getElementById('event-status-msg');
  if (statusEl) statusEl.textContent = '';
  renderPages();
}

function getExistingTagTexts() {
  return Array.from(document.querySelectorAll('#pages-container .tag-input-area')).map(el => el.innerHTML);
}

function restoreTagTexts(texts) {
  const newInputs = document.querySelectorAll('#pages-container .tag-input-area');
  texts.forEach((html, idx) => {
    if (newInputs[idx]) newInputs[idx].innerHTML = html;
  });
}

function renderPagesWithPreservedText() {
  const existingTexts = getExistingTagTexts();
  renderPages();
  restoreTagTexts(existingTexts);
}

function buildCardInnerHTML(theme) {
  if (theme === 'sunshine') {
    return `
      <div class="sunshine-top">
        <img src="${imgBasePath}logo-sunshine.png" alt="Sunshine">
      </div>
      <div class="sunshine-band">
        <div class="tag-input-area" contenteditable="true" data-placeholder="Ketik Disini..."></div>
      </div>
      <div class="sunshine-bottom">
        <img src="${imgBasePath}ornament-leaves.png" alt="Ornament">
      </div>
    `;
  }

  let logoFile = 'logo-legacy.png';
  let bottomBarHTML = `
    <div class="bottom-bar-legacy">
      <div class="line-top"></div>
      <div class="line-main"></div>
    </div>
  `;

  if (theme === 'banquet') {
    logoFile = 'logo-banquet.png';
    bottomBarHTML = `<div class="bottom-bar-banquet"></div>`;
  } else if (theme === 'sky') {
    logoFile = 'logo-sky.png';
    bottomBarHTML = `
      <div class="bottom-bar-sky">
        <div class="line-gold"></div>
        <div class="line-black"></div>
      </div>
    `;
  }

  return `
    <div class="top-logo-wrap">
      <img src="${imgBasePath}${logoFile}" alt="${theme}">
    </div>
    <div class="center-text-wrap">
      <div class="tag-input-area" contenteditable="true" data-placeholder="Ketik Disini..."></div>
    </div>
    ${bottomBarHTML}
  `;
}

function renderPages() {
  const container = document.getElementById('pages-container');
  if (!container) return;
  container.innerHTML = '';

  const isA5 = currentSize === '18.5x13.8';
  const cardsPerPage = isA5 ? 1 : 6;
  const pageClass = isA5 ? 'a5-portrait' : 'a4-landscape';
  const sizeClass = 'size-' + currentSize.replace('.', '_').replace('.', '_');
  const themeWrapperClass = (currentTheme === 'sunshine') ? 'theme-sunshine' : 'theme-standard-top';

  activePages.forEach(() => {
    const pageDiv = document.createElement('div');
    pageDiv.className = `print-page ${pageClass}`;

    for (let i = 1; i <= cardsPerPage; i++) {
      const card = document.createElement('div');
      card.className = `food-tag ${themeWrapperClass} ${sizeClass}`;
      card.innerHTML = buildCardInnerHTML(currentTheme);
      pageDiv.appendChild(card);
    }
    container.appendChild(pageDiv);
  });
}
