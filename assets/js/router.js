function switchTab(button) {
  document.querySelectorAll('.nav-tab').forEach(btn => btn.classList.remove('active'));
  button.classList.add('active');

  const targetId = button.getAttribute('data-section');
  document.querySelectorAll('.module-section').forEach(sec => {
    sec.style.display = (sec.id === targetId) ? 'block' : 'none';
  });
}
