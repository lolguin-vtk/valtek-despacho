(function () {
  const ADMIN_TOKEN = 'vtk_adm_9xK4mP2vR7nL8qT1';
  const DRIVER_TOKEN = 'vtk_chf_4wZ8bN6jH3yC5dF2';

  const ADMIN_STORAGE_KEY = 'valtek_admin_access_token';
  const DRIVER_STORAGE_KEY = 'valtek_driver_access_token';

  const path = window.location.pathname.toLowerCase();
  const isDriverPage = path.includes('/chofer');

  const storageKey = isDriverPage ? DRIVER_STORAGE_KEY : ADMIN_STORAGE_KEY;
  const expectedTokens = isDriverPage ? [DRIVER_TOKEN, ADMIN_TOKEN] : [ADMIN_TOKEN];

  const url = new URL(window.location.href);
  const paramToken = (url.searchParams.get('k') || '').trim();

  function hasValidSavedToken(key, allowedTokens) {
    const saved = (localStorage.getItem(key) || '').trim();
    return allowedTokens.includes(saved);
  }

  // 1. Si viene ?k= en la URL, se limpia siempre de la barra para no dejarlo expuesto
  if (paramToken) {
    url.searchParams.delete('k');
    window.history.replaceState({}, '', url.toString());

    if (expectedTokens.includes(paramToken)) {
      localStorage.setItem(storageKey, paramToken);
      if (paramToken === ADMIN_TOKEN) {
        localStorage.setItem(ADMIN_STORAGE_KEY, ADMIN_TOKEN);
      }
      return;
    }

    // Si el ?k= no corresponde a esta vista, conserva sesión válida previa si existe
    if (hasValidSavedToken(storageKey, expectedTokens)) {
      return;
    }
    if (isDriverPage && hasValidSavedToken(ADMIN_STORAGE_KEY, [ADMIN_TOKEN])) {
      return;
    }
  } else {
    // 2. Sin ?k=, respeta sesión guardada en localStorage (y admin también puede entrar a /chofer/)
    if (hasValidSavedToken(storageKey, expectedTokens)) {
      return;
    }
    if (isDriverPage && hasValidSavedToken(ADMIN_STORAGE_KEY, [ADMIN_TOKEN])) {
      return;
    }
  }

  // 3. Pantalla de bloqueo si no hay token válido guardado
  document.documentElement.innerHTML = `
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Acceso restringido — Valtek</title>
    </head>
    <body style="background:#0b1220;color:#f1f5f9;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:20px;">
      <div style="max-width:390px;width:100%;background:#131c31;border:1px solid #23304d;border-radius:16px;padding:26px;text-align:center;box-shadow:0 12px 30px rgba(0,0,0,0.4);">
        <h2 style="margin:0 0 8px;font-size:20px;">Acceso restringido</h2>
        <p style="color:#94a3b8;font-size:14px;line-height:1.45;margin:0 0 16px;">
          ${isDriverPage
            ? 'Escanea el QR de chofer o ingresa el token una sola vez para guardar el acceso en este equipo.'
            : 'Abre tu enlace privado de administración o ingresa el token para desbloquear el panel.'}
        </p>
        <input id="tInput" type="password" placeholder="Token de acceso" autocomplete="off"
          style="width:100%;box-sizing:border-box;padding:12px 13px;border-radius:10px;border:1px solid #23304d;background:#0b1220;color:#fff;font-size:14px;margin-bottom:10px;outline:none;" />
        <button id="tBtn" type="button"
          style="width:100%;padding:12px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;font-size:14px;cursor:pointer;">
          Desbloquear
        </button>
        <div id="tErr" style="color:#fca5a5;font-size:13px;margin-top:10px;display:none;">Token inválido.</div>
      </div>
    </body>`;

  const input = document.getElementById('tInput');
  const btn = document.getElementById('tBtn');
  const err = document.getElementById('tErr');

  const submit = () => {
    const val = (input.value || '').trim();
    if (expectedTokens.includes(val)) {
      localStorage.setItem(storageKey, val);
      if (val === ADMIN_TOKEN) {
        localStorage.setItem(ADMIN_STORAGE_KEY, ADMIN_TOKEN);
      }
      location.reload();
    } else {
      err.style.display = 'block';
      input.focus();
    }
  };

  btn.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submit();
  });
})();