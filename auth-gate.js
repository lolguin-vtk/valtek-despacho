function checkAccess() {
  const url = new URL(window.location.href);
  const paramToken = (url.searchParams.get('k') || '').trim();
  const saved = (localStorage.getItem(STORAGE_KEY_ADMIN_TOKEN) || '').trim();

  if (paramToken) {
    url.searchParams.delete('k');
    window.history.replaceState({}, '', url.toString());
    if (paramToken === EXPECTED_ADMIN_TOKEN) {
      unlockPanel(paramToken);
      return;
    }
  }

  if (saved === EXPECTED_ADMIN_TOKEN) {
    unlockPanel(saved);
    return;
  }

  panelContent.classList.add('hidden');
  gateCard.classList.add('open');
  gateError.style.display = paramToken ? 'block' : 'none';
}