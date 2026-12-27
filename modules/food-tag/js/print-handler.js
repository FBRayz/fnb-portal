function showPrintSettingNotice(title, items, onConfirm) {
  const existing = document.getElementById('print-setting-notice-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'print-setting-notice-overlay';
  overlay.style.cssText = [
    'position:fixed', 'inset:0', 'background:rgba(15,23,42,0.55)',
    'display:flex', 'align-items:center', 'justify-content:center',
    'z-index:99999', 'padding:16px'
  ].join(';');

  const listHTML = items.map(item =>
    `<li style="margin:6px 0;font-size:0.9rem;color:#1e293b;"><strong>${item.label}:</strong> <span style="background:#fef3c7;padding:1px 6px;border-radius:4px;font-weight:700;color:#92400e;">${item.value}</span></li>`
  ).join('');

  overlay.innerHTML = `
    <div style="background:#ffffff;border-radius:10px;max-width:420px;width:100%;padding:20px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.2);font-family:inherit;border-top:5px solid #d97706;">
      <h3 style="margin:0 0 8px 0;font-size:1.05rem;color:#0f172a;">${title}</h3>
      <p style="margin:0 0 10px 0;font-size:0.84rem;color:#475569;">Pastikan pengaturan di jendela Print berikut agar ukuran &amp; posisi tetap akurat:</p>
      <ul style="margin:0 0 16px 0;padding-left:18px;line-height:1.45;">${listHTML}</ul>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button type="button" id="print-notice-cancel" style="padding:8px 14px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:6px;font-weight:600;cursor:pointer;">Batal</button>
        <button type="button" id="print-notice-ok" style="padding:8px 16px;border:none;background:#059669;color:#ffffff;border-radius:6px;font-weight:700;cursor:pointer;">Lanjut Print</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.getElementById('print-notice-cancel').onclick = () => overlay.remove();
  document.getElementById('print-notice-ok').onclick = () => {
    overlay.remove();
    onConfirm();
  };
}

function printTags() {
  const isSingleCard = currentSize === '18.5x13.8';
  let styleTag = document.getElementById('dynamic-page-orientation');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'dynamic-page-orientation';
    document.head.appendChild(styleTag);
  }
  styleTag.innerHTML = isSingleCard
    ? '@media print { @page { size: 21cm 29.7cm; margin: 0mm !important; } }'
    : '@media print { @page { size: 29.7cm 21cm; margin: 0mm !important; } }';

  showPrintSettingNotice(
    isSingleCard ? 'Setting Cetak Food Tag 22 × 14,9 cm (A4 Portrait)' : 'Setting Cetak Food Tag (A4 Landscape)',
    [
      { label: 'Paper Size', value: 'A4 (21 × 29,7 cm)' },
      { label: 'Orientation', value: isSingleCard ? 'Portrait (Tegak)' : 'Landscape (Mendatar)' },
      { label: 'Margins', value: 'None (0 mm)' },
      { label: 'Scale / Skala', value: '100% / Default (JANGAN Fit to page!)' },
      { label: 'Headers & footers', value: 'MATIKAN (Uncheck)' }
    ],
    () => window.print()
  );
}
