let currentTheme = 'legacy';
let currentSize = '8.9x5.9';
let totalPages = 1;
let imgBasePath = 'assets/images/';

function initFoodTagGenerator(basePath) {
  if (basePath) imgBasePath = basePath;
  renderPages();
}

function selectTheme(btn) {
  document.querySelectorAll('#design-selector .btn-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentTheme = btn.getAttribute('data-theme');
  renderPages();
}

function selectSize(btn) {
  document.querySelectorAll('#size-selector .btn-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentSize = btn.getAttribute('data-size');
  renderPages();
}

function addOnePage() {
  totalPages += 1;
  renderPages();
}

function addPage() {
  addOnePage();
}

function clearAllTags() {
  totalPages = 1;
  const container = document.getElementById('pages-container');
  if (container) container.innerHTML = '';
  renderPages();
}

function buildCardInnerHTML(theme) {
  if (theme === 'sunshine') {
    return `
      <div class="sunshine-top">
        <img src="${imgBasePath}logo-sunshine.png" alt="Sunshine">
      </div>
      <div class="sunshine-band" style="background-image: url('${imgBasePath}bg-sunshine.png');">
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

  const savedTexts = Array.from(container.querySelectorAll('.tag-input-area')).map(el => el.innerHTML);
  container.innerHTML = '';

  const isA5 = currentSize === '18.5x13.8';
  const cardsPerPage = isA5 ? 1 : 6;
  const pageClass = isA5 ? 'a5-portrait' : 'a4-landscape';
  const sizeClass = 'size-' + currentSize.replace('.', '_').replace('.', '_');
  const themeWrapperClass = (currentTheme === 'sunshine') ? 'theme-sunshine' : 'theme-standard-top';

  let cardIndex = 0;
  for (let p = 1; p <= totalPages; p++) {
    const pageDiv = document.createElement('div');
    pageDiv.className = `print-page ${pageClass}`;

    for (let i = 1; i <= cardsPerPage; i++) {
      const card = document.createElement('div');
      card.className = `food-tag ${themeWrapperClass} ${sizeClass}`;
      card.innerHTML = buildCardInnerHTML(currentTheme);
      const inputArea = card.querySelector('.tag-input-area');
      if (inputArea && savedTexts[cardIndex]) {
        inputArea.innerHTML = savedTexts[cardIndex];
      }
      cardIndex++;
      pageDiv.appendChild(card);
    }
    container.appendChild(pageDiv);
  }
}
