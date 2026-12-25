function printTags() {
  const isA5 = currentSize === '18.5x13.8';
  let styleTag = document.getElementById('dynamic-page-orientation');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'dynamic-page-orientation';
    document.head.appendChild(styleTag);
  }
  styleTag.innerHTML = isA5
    ? '@media print { @page { size: A5 portrait; margin: 0; } }'
    : '@media print { @page { size: A4 landscape; margin: 0; } }';

  window.print();
}
