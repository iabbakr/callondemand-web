window.COD = (function () {
  const { request, setToken, getToken, naira, fmtDate, esc, toast } = window.CODApi;

  const state = {
    user: null,
    currentView: 'dashboard',
    signupEmail: '',
  };

  const NAV_BY_ROLE = {
    customer: [
      { section: 'Overview' },
      { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
      { id: 'wallet', icon: '💳', label: 'Naira Wallet' },
      { id: 'vas', icon: '📱', label: 'Data & Airtime' },
      { section: 'On-Demand Services' },
      { id: 'food', icon: '🍛', label: 'Food & Subscriptions' },
      { id: 'laundry', icon: '👔', label: 'Laundry' },
      { id: 'shop', icon: '🛒', label: 'Shop' },
      { id: 'logistics', icon: '🚚', label: 'Logistics' },
      { id: 'errands', icon: '⚡', label: 'Flexi Errand' },
      { section: 'Finance & Community' },
      { id: 'crowdfunding', icon: '🤝', label: 'Crowd Funding' },
      { id: 'investments', icon: '📈', label: 'Investment Finance' },
      { section: 'Account' },
      { id: 'notifications', icon: '🔔', label: 'Notifications & SMS' },
      { id: 'profile', icon: '👤', label: 'Profile & Bank Verify' },
    ],
    operator: [
      { section: 'Operator Dispatch' },
      { id: 'operator-dashboard', icon: '🚚', label: 'Delivery & Task Queue' },
      { id: 'wallet', icon: '💳', label: 'Naira Wallet' },
      { id: 'notifications', icon: '🔔', label: 'Notifications & SMS' },
      { id: 'profile', icon: '👤', label: 'Profile & Bank Verify' },
    ],
    admin: [
      { section: 'Management' },
      { id: 'admin-overview', icon: '📊', label: 'Executive Overview' },
      { id: 'admin-food', icon: '🍛', label: 'Food Menu Cards' },
      { id: 'admin-laundry', icon: '👔', label: 'Laundry & Approvals' },
      { id: 'admin-shop', icon: '🛒', label: 'Shop Inventory' },
      { id: 'admin-logistics', icon: '🚚', label: 'Logistics Dispatch' },
      { id: 'admin-crowdfunding', icon: '🤝', label: 'Crowd Funding' },
      { id: 'admin-investments', icon: '📈', label: 'Investment Finance' },
      { section: 'Monitoring' },
      { id: 'admin-transactions', icon: '💳', label: 'Transactions & Receipts' },
      { id: 'admin-broadcast', icon: '📢', label: 'Push & SMS Broadcast' },
      { id: 'admin-users', icon: '👥', label: 'Users & Roles' },
      { section: 'Personal' },
      { id: 'wallet', icon: '💰', label: 'My Wallet' },
      { id: 'notifications', icon: '🔔', label: 'Notifications & SMS' },
      { id: 'profile', icon: '👤', label: 'Profile & Bank Verify' },
    ],
  };

  const VIEW_META = {
    dashboard: ['Customer Dashboard', 'Overview of your Naira Wallet, services & live deliveries'],
    wallet: ['Naira Wallet (Monnify API)', 'Deposits, intra-wallet payments, withdrawals, PIN & auto receipts'],
    vas: ['Data & Airtime (Monnify API)', 'Instant Nigerian telco recharge with security token validation'],
    food: ['Food & Food Subscriptions', 'Order meals or activate recurring food deliveries with auto logistics'],
    laundry: ['Laundry Services', 'Request approval, pay securely, and track collection & delivery'],
    shop: ['Shop', 'Browse available products with automatic logistics delivery'],
    logistics: ['Logistics (Intra-State & Inter-State)', 'Book deliveries and track shipments from all services'],
    crowdfunding: ['Crowd Funding', 'Contribute to verified community campaigns and follow live updates'],
    investments: ['Investment Finance', 'Select fixed-yield investment plans and track returns & payouts'],
    errands: ['Flexi Errand', 'Create custom pickup, delivery, or concierge errands'],
    notifications: ['Notifications & SMS Center', 'In-app alerts, SMS confirmations & push delivery log'],
    profile: ['Profile & Bank Account Verification', 'Manage profile, Wallet PIN, and Monnify bank name-matching'],
    'operator-dashboard': ['Operator Portal', 'Receive delivery/collection tasks and update live statuses'],
    'admin-overview': ['Admin Executive Overview', 'Monitor transactions, orders, logistics, crowdfunding & AUM'],
    'admin-food': ['Admin — Food Menu Cards', 'Create, update, and manage food menu items & orders'],
    'admin-laundry': ['Admin — Laundry & Approvals', 'Manage laundry pricing cards and approve customer requests'],
    'admin-shop': ['Admin — Shop Inventory', 'Create available shop item cards and manage stock'],
    'admin-logistics': ['Admin — Logistics Dispatch', 'Assign operators across Food, Laundry, Shop, Errand & Logistics'],
    'admin-crowdfunding': ['Admin — Crowd Funding', 'Launch campaigns and send milestone updates to contributors'],
    'admin-investments': ['Admin — Investment Finance', 'Configure investment plans/rates and process payouts'],
    'admin-transactions': ['Admin — Transactions & Receipts', 'Audit all platform transactions and auto receipts'],
    'admin-broadcast': ['Admin — Push, In-App & SMS Broadcast', 'Send promotions, updates, and offers across channels'],
    'admin-users': ['Admin — Users & Roles', 'View user verification status and manage roles'],
  };

  // ============================================
  // INIT & AUTH
  // ============================================
  async function init() {
    if (window.CODApi.isDemoMode?.()) {
      document.getElementById('demo-ribbon')?.classList.remove('hidden');
    }
    if (getToken()) {
      try {
        await refreshUser();
        enterApp();
        return;
      } catch {
        setToken('');
      }
    }
    showAuthScreen();
  }

  function showAuthScreen() {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('app-shell').classList.add('hidden');
  }

  async function enterApp() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    renderSidebar();
    updateTopbar();
    const defaultView =
      state.user.role === 'admin'
        ? 'admin-overview'
        : state.user.role === 'operator'
          ? 'operator-dashboard'
          : 'dashboard';
    await navigate(defaultView);
    requestWebPushPermission();
    refreshNotifBadge();
  }

  async function refreshUser() {
    const res = await request('/api/auth/me');
    state.user = res.user;
    updateTopbar();
    return state.user;
  }

  function updateTopbar() {
    if (!state.user) return;
    document.getElementById('topbar-balance').textContent = naira(state.user.balance);
    document.getElementById('topbar-name').textContent = state.user.fullName;
    document.getElementById('topbar-wallet-id').textContent = state.user.walletId;
    document.getElementById('topbar-avatar').textContent = (state.user.fullName || 'U')[0].toUpperCase();
    document.getElementById('sidebar-role-badge').textContent = state.user.role;
  }

  let lastUnreadCount = 0;

  async function requestWebPushPermission() {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {}
    }
  }

  function showWebPushNotification(title, body) {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: '/assets/icon.png' });
      } catch {}
    }
  }

  async function refreshNotifBadge() {
    try {
      const res = await request('/api/notifications');
      const badge = document.getElementById('notif-badge');
      if (res.unreadCount > lastUnreadCount && res.notifications?.length) {
        const latest = res.notifications[0];
        showWebPushNotification(latest.title, latest.body);
      }
      lastUnreadCount = res.unreadCount || 0;
      if (res.unreadCount > 0) {
        badge.textContent = res.unreadCount > 99 ? '99+' : res.unreadCount;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    } catch {}
  }

  const MOBILE_TABS_BY_ROLE = {
    customer: [
      { id: 'dashboard', icon: '🏠', label: 'Home' },
      { id: 'wallet', icon: '💳', label: 'Wallet' },
      { id: 'food', icon: '🍛', label: 'Food' },
      { id: 'logistics', icon: '🚚', label: 'Logistics' },
      { id: '__menu__', icon: '☰', label: 'More' },
    ],
    operator: [
      { id: 'operator-dashboard', icon: '🚚', label: 'Tasks' },
      { id: 'wallet', icon: '💳', label: 'Wallet' },
      { id: 'notifications', icon: '🔔', label: 'Alerts' },
      { id: 'profile', icon: '👤', label: 'Profile' },
      { id: '__menu__', icon: '☰', label: 'Menu' },
    ],
    admin: [
      { id: 'admin-overview', icon: '📊', label: 'Overview' },
      { id: 'admin-laundry', icon: '👔', label: 'Laundry' },
      { id: 'admin-logistics', icon: '🚚', label: 'Dispatch' },
      { id: 'admin-broadcast', icon: '📢', label: 'Alerts' },
      { id: '__menu__', icon: '☰', label: 'More' },
    ],
  };

  function renderSidebar() {
    const items = NAV_BY_ROLE[state.user.role] || NAV_BY_ROLE.customer;
    const nav = document.getElementById('sidebar-nav');
    nav.innerHTML = items
      .map((item) =>
        item.section
          ? `<div class="nav-section">${esc(item.section)}</div>`
          : `<button type="button" class="nav-item ${state.currentView === item.id ? 'active' : ''}" data-view="${item.id}" onclick="window.COD.navigate('${item.id}')"><span>${item.icon}</span><span>${esc(item.label)}</span></button>`
      )
      .join('');

    const bottomNav = document.getElementById('mobile-bottom-nav');
    if (bottomNav) {
      const tabs = MOBILE_TABS_BY_ROLE[state.user.role] || MOBILE_TABS_BY_ROLE.customer;
      bottomNav.innerHTML = tabs
        .map((t) =>
          t.id === '__menu__'
            ? `<button type="button" class="mb-item" onclick="window.COD.toggleSidebar()"><span class="mb-icon">${t.icon}</span><span>${esc(t.label)}</span></button>`
            : `<button type="button" class="mb-item ${state.currentView === t.id ? 'active' : ''}" onclick="window.COD.navigate('${t.id}')"><span class="mb-icon">${t.icon}</span><span>${esc(t.label)}</span></button>`
        )
        .join('');
    }
  }

  async function navigate(viewId) {
    state.currentView = viewId;
    toggleSidebar(false);
    renderSidebar();
    const [title, sub] = VIEW_META[viewId] || ['Call on Demand', ''];
    document.getElementById('page-title').textContent = title;
    document.getElementById('page-subtitle').textContent = sub;

    const root = document.getElementById('view-root');
    root.innerHTML = `<div class="card center muted">Loading ${esc(title)}...</div>`;

    try {
      const C = window.CODCustomerViews;
      const O = window.CODOperatorViews;
      const A = window.CODAdminViews;

      const routes = {
        dashboard: () => C.renderDashboard(root),
        wallet: () => C.renderWallet(root),
        vas: () => C.renderVas(root),
        food: () => C.renderFood(root),
        laundry: () => C.renderLaundry(root),
        shop: () => C.renderShop(root),
        logistics: () => C.renderLogistics(root),
        crowdfunding: () => C.renderCrowdfunding(root),
        investments: () => C.renderInvestments(root),
        errands: () => C.renderErrands(root),
        notifications: () => C.renderNotifications(root),
        profile: () => C.renderProfile(root),
        'operator-dashboard': () => O.renderOperatorDashboard(root),
        'admin-overview': () => A.renderOverview(root),
        'admin-food': () => A.renderFoodManager(root),
        'admin-laundry': () => A.renderLaundryManager(root),
        'admin-shop': () => A.renderShopManager(root),
        'admin-logistics': () => A.renderLogisticsManager(root),
        'admin-crowdfunding': () => A.renderCrowdfundingManager(root),
        'admin-investments': () => A.renderInvestmentManager(root),
        'admin-transactions': () => A.renderTransactions(root),
        'admin-broadcast': () => A.renderBroadcast(root),
        'admin-users': () => A.renderUsers(root),
      };

      const handler = routes[viewId] || routes.dashboard;
      await handler();
      await refreshNotifBadge();
    } catch (err) {
      root.innerHTML = `<div class="card"><div class="alert alert-warn">Failed to load view: ${esc(err.message)}</div></div>`;
    }
  }

  async function refreshCurrentView() {
    await navigate(state.currentView);
  }

  // ============================================
  // AUTH & 3-STEP ONBOARDING HANDLERS
  // ============================================
  function switchAuthTab(tab) {
    document.getElementById('tab-signin').classList.toggle('active', tab === 'signin');
    document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
    document.getElementById('form-signin').classList.toggle('hidden', tab !== 'signin');
    document.getElementById('signup-flow').classList.toggle('hidden', tab !== 'signup');
  }

  function setSignupStep(step) {
    ['form-signup-1', 'form-signup-otp', 'form-signup-2', 'form-signup-3'].forEach((id) =>
      document.getElementById(id).classList.add('hidden')
    );
    if (step === 1) document.getElementById('form-signup-1').classList.remove('hidden');
    if (step === 'otp') document.getElementById('form-signup-otp').classList.remove('hidden');
    if (step === 2) document.getElementById('form-signup-2').classList.remove('hidden');
    if (step === 3) document.getElementById('form-signup-3').classList.remove('hidden');

    const num = step === 'otp' ? 1 : step;
    [1, 2, 3].forEach((n) => {
      const el = document.getElementById(`step-ind-${n}`);
      el.classList.remove('active', 'done');
      if (n < num) el.classList.add('done');
      if (n === num) el.classList.add('active');
    });
  }

  async function handleSignIn(e) {
    e.preventDefault();
    try {
      const res = await request('/api/auth/signin', {
        method: 'POST',
        body: {
          identifier: document.getElementById('signin-identifier').value.trim(),
          password: document.getElementById('signin-password').value,
        },
      });
      setToken(res.token);
      state.user = res.user;
      toast(`Welcome back, ${res.user.fullName}!`);
      await enterApp();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function quickLogin(role) {
    const creds = {
      customer: { identifier: 'customer@callondemandbiz.com', password: 'Customer@123' },
      operator: { identifier: 'operator@callondemandbiz.com', password: 'Operator@123' },
      admin: { identifier: 'admin@callondemandbiz.com', password: 'Admin@123' },
    }[role];
    try {
      const res = await request('/api/auth/signin', { method: 'POST', body: creds });
      setToken(res.token);
      state.user = res.user;
      toast(`Signed in as ${res.user.fullName} (${res.user.role.toUpperCase()})`);
      await enterApp();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleSignUpStep1(e) {
    e.preventDefault();
    try {
      const email = document.getElementById('su-email').value.trim();
      const res = await request('/api/auth/signup', {
        method: 'POST',
        body: {
          fullName: document.getElementById('su-fullname').value.trim(),
          email,
          phone: document.getElementById('su-phone').value.trim(),
          role: document.getElementById('su-role').value,
        },
      });
      state.signupEmail = email;
      const banner = document.getElementById('otp-banner');
      banner.innerHTML = res.demoOtp
        ? `Verification SMS sent! Demo OTP Code: <strong><code>${res.demoOtp}</code></strong>`
        : `Enter the 6-digit verification code sent to ${esc(res.phone)}.`;
      if (res.demoOtp) document.getElementById('su-otp').value = res.demoOtp;
      setSignupStep('otp');
      toast(res.message);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function resendOtp() {
    try {
      const res = await request('/api/auth/resend-otp', { method: 'POST', body: { email: state.signupEmail } });
      if (res.demoOtp) {
        document.getElementById('otp-banner').innerHTML = `New Demo OTP Code: <strong><code>${res.demoOtp}</code></strong>`;
        document.getElementById('su-otp').value = res.demoOtp;
      }
      toast(res.message);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    try {
      const res = await request('/api/auth/verify', {
        method: 'POST',
        body: { email: state.signupEmail, otp: document.getElementById('su-otp').value.trim() },
      });
      setToken(res.token);
      state.user = res.user;
      setSignupStep(2);
      toast('Account verified! Complete your password & profile.');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleSignUpStep2(e) {
    e.preventDefault();
    try {
      const res = await request('/api/auth/complete-profile', {
        method: 'POST',
        body: {
          password: document.getElementById('su-password').value,
          walletPin: document.getElementById('su-pin').value.trim(),
          state: document.getElementById('su-state').value,
          city: document.getElementById('su-city').value.trim(),
          address: document.getElementById('su-address').value.trim(),
        },
      });
      state.user = res.user;
      const banksRes = await request('/api/monnify/banks');
      document.getElementById('su-bank-code').innerHTML = (banksRes.data || [])
        .map((b) => `<option value="${esc(b.code)}">${esc(b.name)}</option>`)
        .join('');
      setSignupStep(3);
      toast('Password & profile saved! Now verify your bank account.');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleSignUpStep3(e) {
    e.preventDefault();
    try {
      const res = await request('/api/auth/verify-bank', {
        method: 'POST',
        body: {
          bankCode: document.getElementById('su-bank-code').value,
          accountNumber: document.getElementById('su-account-number').value.trim(),
        },
      });
      state.user = res.user;
      toast(res.message);
      await enterApp();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function finishOnboardingSkipBank() {
    await enterApp();
  }

  function logout() {
    setToken('');
    state.user = null;
    showAuthScreen();
    toast('Signed out.', 'info');
  }

  function resetDemoData() {
    window.CODDemoEngine?.resetDemo();
    setToken('');
    state.user = null;
    showAuthScreen();
    toast('Seeded demo data reset to fresh state!', 'info');
  }

  function toggleSidebar(force) {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (!sb) return;
    const nextOpen = typeof force === 'boolean' ? force : !sb.classList.contains('open');
    sb.classList.toggle('open', nextOpen);
    bd?.classList.toggle('hidden', !nextOpen);
    document.body.style.overflow = nextOpen ? 'hidden' : '';
  }

  // ============================================
  // SHARED MODALS (Receipt, Monnify Checkout, Star Rating)
  // ============================================
  function openModal(html) {
    document.getElementById('modal-card').innerHTML = html;
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.getElementById('modal-card').innerHTML = '';
  }

  async function viewReceipt(receiptId) {
    try {
      const res = await request(`/api/wallet/receipts/${receiptId}`);
      viewReceiptObj(res.data);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function viewReceiptObj(r) {
    openModal(`
      <div class="stack">
        <div class="between"><h3>🧾 Auto Transaction Receipt</h3><button class="btn btn-ghost btn-xs" onclick="window.COD.closeModal()">✕</button></div>
        <div class="receipt-sheet" id="printable-receipt">
          <div style="text-align:center;margin-bottom:14px">
            <img src="/assets/icon.png" alt="Call on Demand" style="width:48px;height:48px;border-radius:50%;margin-bottom:6px;object-fit:cover" />
            <div style="font-weight:800;font-size:18px;color:#1E56A0">CALL ON DEMAND</div>
            <div style="font-size:12px;color:#64748b">Official Automated Transaction Receipt</div>
            <div style="font-size:28px;font-weight:900;margin:10px 0;color:${r.type === 'credit' ? '#2E7D32' : '#1A1A1A'}">${r.type === 'credit' ? '+' : ''}${naira(r.amount)}</div>
            <span style="display:inline-block;padding:3px 10px;border-radius:999px;background:#E8F5E9;color:#2E7D32;font-size:11px;font-weight:700">${esc(String(r.status || 'SUCCESS').toUpperCase())}</span>
          </div>
          <div class="receipt-row"><span>Receipt No.</span><strong>${esc(r.receiptNumber)}</strong></div>
          <div class="receipt-row"><span>Reference</span><strong>${esc(r.reference)}</strong></div>
          <div class="receipt-row"><span>Date &amp; Time</span><strong>${fmtDate(r.issuedAt)}</strong></div>
          <div class="receipt-row"><span>Customer</span><strong>${esc(r.customerName)} (${esc(r.walletId)})</strong></div>
          <div class="receipt-row"><span>Counterparty</span><strong>${esc(r.counterparty)}</strong></div>
          <div class="receipt-row"><span>Description</span><strong style="max-width:60%;text-align:right">${esc(r.description)}</strong></div>
          <div class="receipt-row"><span>Security Token</span><strong>${r.securityValidated ? '✓ Verified (' + esc(r.securityTokenRef) + ')' : '✓ System Verified'}</strong></div>
          <div class="receipt-row" style="border-bottom:none"><span>Wallet Balance After</span><strong>${naira(r.balanceAfter)}</strong></div>
        </div>
        <div class="row">
          <button class="btn btn-primary" style="flex:1" onclick="window.print()">🖨️ Print / Save PDF</button>
          <button class="btn btn-ghost" onclick="window.COD.closeModal()">Close</button>
        </div>
      </div>
    `);
  }

  function openMonnifyCheckoutModal(init, amount, onDone) {
    openModal(`
      <div class="stack">
        <div class="between"><h3>💳 Monnify Checkout</h3><button class="btn btn-ghost btn-xs" onclick="window.COD.closeModal()">✕</button></div>
        <div class="alert alert-info">
          <strong>Amount:</strong> ${naira(amount)}<br/>
          <strong>Payment Ref:</strong> <code>${esc(init.paymentReference)}</code><br/>
          <strong>Monnify Ref:</strong> <code>${esc(init.transactionRef)}</code><br/>
          ${init.simulated ? '<em>Running in Monnify Sandbox Simulator mode — click Complete Payment to simulate card/bank transfer confirmation &amp; generate your receipt.</em>' : '<em>Live Monnify checkout initialized.</em>'}
        </div>
        ${!init.simulated ? `<a class="btn btn-secondary btn-block" href="${esc(init.checkoutUrl)}" target="_blank">Open Live Monnify Checkout ↗</a>` : ''}
        <button class="btn btn-primary btn-block" id="monnify-complete-btn">✅ Complete &amp; Verify Payment (${naira(amount)})</button>
      </div>
    `);
    document.getElementById('monnify-complete-btn').onclick = async () => {
      try {
        const ver = await request('/api/monnify/verify', {
          method: 'POST',
          body: { transactionReference: init.transactionRef, paymentReference: init.paymentReference },
        });
        if (!ver.success) throw new Error(ver.message || 'Payment not yet confirmed');
        toast(`Wallet credited with ${naira(ver.amountPaid)}!`);
        closeModal();
        await refreshUser();
        if (onDone) await onDone();
        if (ver.receipt) viewReceiptObj(ver.receipt);
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  function openRatingModal(endpoint, title = 'Rate Service') {
    let selectedStars = 5;
    openModal(`
      <div class="stack">
        <div class="between"><h3>★ ${esc(title)}</h3><button class="btn btn-ghost btn-xs" onclick="window.COD.closeModal()">✕</button></div>
        <div class="star-picker" id="star-picker">
          ${[1, 2, 3, 4, 5].map((n) => `<span data-v="${n}" class="lit">★</span>`).join('')}
        </div>
        <form id="rating-form" class="stack">
          <div><label>Feedback &amp; Review</label><textarea id="rating-text" placeholder="Share your experience with our service &amp; operator..."></textarea></div>
          <button type="submit" class="btn btn-primary btn-block">Submit Feedback &amp; Rating</button>
        </form>
      </div>
    `);

    const stars = [...document.querySelectorAll('#star-picker span')];
    stars.forEach((el) => {
      el.onclick = () => {
        selectedStars = Number(el.dataset.v);
        stars.forEach((s) => s.classList.toggle('lit', Number(s.dataset.v) <= selectedStars));
      };
    });

    document.getElementById('rating-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await request(endpoint, {
          method: 'POST',
          body: { rating: selectedStars, feedback: document.getElementById('rating-text').value.trim() },
        });
        toast(res.message);
        closeModal();
        await refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  window.addEventListener('DOMContentLoaded', init);

  return {
    state,
    navigate,
    refreshUser,
    refreshCurrentView,
    refreshNotifBadge,
    switchAuthTab,
    handleSignIn,
    quickLogin,
    handleSignUpStep1,
    resendOtp,
    handleVerifyOtp,
    handleSignUpStep2,
    handleSignUpStep3,
    finishOnboardingSkipBank,
    logout,
    resetDemoData,
    toggleSidebar,
    openModal,
    closeModal,
    viewReceipt,
    viewReceiptObj,
    openMonnifyCheckoutModal,
    openRatingModal,
  };
})();
