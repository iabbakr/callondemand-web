window.CODApi = (function () {
  const TOKEN_KEY = 'cod_session_token';
  const DEFAULT_API =
    typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
      ? 'http://localhost:3000'
      : 'https://callondemand-backend.onrender.com';
  const API_BASE = String(window.COD_CONFIG?.API_BASE_URL || DEFAULT_API).replace(/\/+$/, '');
  const DEMO_MODE = window.COD_CONFIG?.DEMO_MODE !== false;

  function getApiUrl(path) {
    if (/^https?:\/\//i.test(path)) return path;
    return `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }

  function naira(amount) {
    return '₦' + Number(amount || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 });
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  async function request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    // Use built-in seeded preview engine when DEMO_MODE is active (no backend setup required for team review)
    if (DEMO_MODE && window.CODDemoEngine) {
      return window.CODDemoEngine.handle(path, { ...options, headers });
    }

    const res = await fetch(getApiUrl(path), {
      ...options,
      headers,
      body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || data.message || `Request failed (${res.status})`);
      err.data = data;
      err.status = res.status;
      throw err;
    }
    return data;
  }

  /**
   * Opens the Wallet PIN Security Token Verification Modal, validates PIN via POST /api/security/token,
   * and resolves with the single-use cryptographic security token!
   */
  function requestSecurityToken(purposeLabel = 'Authorize Transaction') {
    return new Promise((resolve, reject) => {
      const user = window.COD?.state?.user;
      if (!user) return reject(new Error('Please sign in first.'));

      const hasPin = user.hasWalletPin;
      window.COD.openModal(`
        <div class="stack">
          <div class="between">
            <h3>🔐 Security Token Validation</h3>
            <button type="button" class="btn btn-ghost btn-xs" id="sec-cancel-btn">✕</button>
          </div>
          <div class="alert alert-info">
            <strong>${esc(purposeLabel)}</strong><br/>
            ${
              hasPin
                ? 'Enter your 4-digit Wallet PIN to generate a single-use cryptographic security token for this transaction.'
                : 'You have not set a Wallet PIN yet. Create a 4-digit Wallet PIN now to authorize this transaction.'
            }
          </div>
          <form id="sec-pin-form" class="stack">
            <div>
              <label>${hasPin ? 'Enter 4-Digit Wallet PIN (Demo PIN: 1234)' : 'Create 4-Digit Wallet PIN'}</label>
              <input type="password" id="sec-pin-input" maxlength="4" pattern="\\d{4}" placeholder="••••" autocomplete="off" required autofocus />
            </div>
            <div id="sec-pin-error" class="alert alert-warn hidden"></div>
            <div class="row">
              <button type="submit" class="btn btn-primary" style="flex:1">Verify PIN &amp; Issue Security Token</button>
              <button type="button" class="btn btn-ghost" id="sec-cancel-btn2">Cancel</button>
            </div>
          </form>
        </div>
      `);

      const cancel = () => {
        window.COD.closeModal();
        reject(new Error('Transaction cancelled by user.'));
      };
      document.getElementById('sec-cancel-btn').onclick = cancel;
      document.getElementById('sec-cancel-btn2').onclick = cancel;

      document.getElementById('sec-pin-form').onsubmit = async (e) => {
        e.preventDefault();
        const pin = document.getElementById('sec-pin-input').value.trim();
        const errBox = document.getElementById('sec-pin-error');
        errBox.classList.add('hidden');
        try {
          if (!hasPin) {
            await request('/api/wallet/pin', { method: 'POST', body: { pin } });
            await window.COD.refreshUser();
          }
          const resp = await request('/api/security/token', {
            method: 'POST',
            body: { pin, purpose: purposeLabel },
          });
          window.COD.closeModal();
          toast(`Security token verified (${resp.securityToken.slice(0, 12)}...)`, 'info');
          resolve(resp.securityToken);
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
        }
      };
    });
  }

  function statusPill(status) {
    const s = String(status || '').toLowerCase();
    if (['success', 'delivered', 'completed', 'active', 'paid', 'approved', 'funded', 'paid_out'].includes(s)) {
      return `<span class="pill pill-green">${esc(status.replace(/_/g, ' '))}</span>`;
    }
    if (['pending', 'awaiting_approval', 'processing', 'paused'].includes(s)) {
      return `<span class="pill pill-amber">${esc(status.replace(/_/g, ' '))}</span>`;
    }
    if (['assigned', 'collected', 'at_facility', 'in_transit', 'confirmed'].includes(s)) {
      return `<span class="pill pill-blue">${esc(status.replace(/_/g, ' '))}</span>`;
    }
    if (['failed', 'rejected', 'cancelled'].includes(s)) {
      return `<span class="pill pill-red">${esc(status.replace(/_/g, ' '))}</span>`;
    }
    return `<span class="pill">${esc(status)}</span>`;
  }

  return {
    getToken,
    setToken,
    naira,
    fmtDate,
    esc,
    toast,
    request,
    requestSecurityToken,
    statusPill,
    isDemoMode: () => DEMO_MODE,
  };
})();
