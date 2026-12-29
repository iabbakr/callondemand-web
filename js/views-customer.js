window.CODCustomerViews = (function () {
  const { request, naira, fmtDate, esc, toast, requestSecurityToken, statusPill } = window.CODApi;

  const STATES = ['Lagos', 'Abuja (FCT)', 'Kano', 'Rivers', 'Kaduna', 'Oyo', 'Enugu', 'Zamfara', 'Ogun', 'Delta'];
  const stateOpts = (selected) =>
    STATES.map((s) => `<option value="${s}" ${s === selected ? 'selected' : ''}>${s}</option>`).join('');

  // ============================================
  // 1. CUSTOMER DASHBOARD
  // ============================================
  async function renderDashboard(root) {
    const [wallet, logistics, notifs] = await Promise.all([
      request('/api/wallet/summary'),
      request('/api/logistics/requests'),
      request('/api/notifications'),
    ]);
    const u = wallet.user;
    const activeDeliveries = (logistics.data || []).filter((l) => l.status !== 'delivered' && l.status !== 'cancelled');

    root.innerHTML = `
      <div class="stack">
        <div class="hero-wallet">
          <div>
            <div class="row">
              <span class="pill pill-green">Wallet ID: ${esc(u.walletId)}</span>
              ${u.bankVerified ? `<span class="pill pill-green">✓ Bank Verified (${esc(u.bankAccount?.bankName || '')})</span>` : `<span class="pill pill-amber">⚠ Bank Not Verified</span>`}
              ${u.hasWalletPin ? `<span class="pill pill-blue">🔐 PIN Active</span>` : `<span class="pill pill-amber">Set Wallet PIN</span>`}
            </div>
            <div class="balance-big">${naira(wallet.balance)}</div>
            <div class="muted sm">Available Naira Wallet Balance (Monnify API)</div>
          </div>
          <div class="row">
            <button class="btn btn-primary" onclick="window.COD.navigate('wallet')">+ Deposit Funds</button>
            <button class="btn btn-secondary" onclick="window.COD.navigate('wallet')">⇄ Transfer</button>
            ${!u.bankVerified ? `<button class="btn btn-accent" onclick="window.COD.navigate('profile')">Verify Bank</button>` : ''}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>All Approved Services</h3>
            <span class="muted xs">Every transaction is validated with Wallet PIN + Security Token</span>
          </div>
          <div class="service-grid">
            <button class="service-tile" onclick="window.COD.navigate('wallet')"><div class="tile-icon">💳</div><div class="tile-name">Naira Wallet</div><div class="tile-sub">Deposit, P2P &amp; Receipts</div></button>
            <button class="service-tile" onclick="window.COD.navigate('vas')"><div class="tile-icon">📱</div><div class="tile-name">Data &amp; Airtime</div><div class="tile-sub">MTN, Airtel, Glo, 9mobile</div></button>
            <button class="service-tile" onclick="window.COD.navigate('food')"><div class="tile-icon">🍛</div><div class="tile-name">Food &amp; Subs</div><div class="tile-sub">Order &amp; Recurring Meals</div></button>
            <button class="service-tile" onclick="window.COD.navigate('laundry')"><div class="tile-icon">👔</div><div class="tile-name">Laundry</div><div class="tile-sub">Approval, Pickup &amp; Drop</div></button>
            <button class="service-tile" onclick="window.COD.navigate('shop')"><div class="tile-icon">🛒</div><div class="tile-name">Shop</div><div class="tile-sub">Products &amp; Delivery</div></button>
            <button class="service-tile" onclick="window.COD.navigate('logistics')"><div class="tile-icon">🚚</div><div class="tile-name">Logistics</div><div class="tile-sub">Intra &amp; Inter-State</div></button>
            <button class="service-tile" onclick="window.COD.navigate('crowdfunding')"><div class="tile-icon">🤝</div><div class="tile-name">Crowd Funding</div><div class="tile-sub">Support Projects</div></button>
            <button class="service-tile" onclick="window.COD.navigate('investments')"><div class="tile-icon">📈</div><div class="tile-name">Investments</div><div class="tile-sub">Fixed ROI &amp; Payouts</div></button>
            <button class="service-tile" onclick="window.COD.navigate('errands')"><div class="tile-icon">⚡</div><div class="tile-name">Flexi Errand</div><div class="tile-sub">Custom Pickups &amp; Runs</div></button>
            <button class="service-tile" onclick="window.COD.navigate('notifications')"><div class="tile-icon">🔔</div><div class="tile-name">Alerts &amp; SMS</div><div class="tile-sub">${notifs.unreadCount} unread</div></button>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <h3>Active Deliveries &amp; Logistics (${activeDeliveries.length})</h3>
              <button class="btn btn-ghost btn-xs" onclick="window.COD.navigate('logistics')">Track All</button>
            </div>
            ${
              activeDeliveries.length
                ? activeDeliveries.slice(0, 5).map((d) => `
                  <div class="item-card" style="margin-bottom:10px">
                    <div class="between">
                      <strong>${esc(d.trackingCode)} • ${esc(d.sourceService.toUpperCase())}</strong>
                      ${statusPill(d.status)}
                    </div>
                    <div class="sm">${esc(d.packageSummary)}</div>
                    <div class="muted xs">Dropoff: ${esc(d.dropoffLocation)} • Operator: ${esc(d.operatorName || 'Assigning...')}</div>
                  </div>
                `).join('')
                : `<p class="muted sm">No active deliveries right now. Order Food, Laundry, Shop, Logistics, or Flexi Errand to see live synced tracking here.</p>`
            }
          </div>

          <div class="card">
            <div class="card-header">
              <h3>Recent Auto Receipts</h3>
              <button class="btn btn-ghost btn-xs" onclick="window.COD.navigate('wallet')">All Receipts</button>
            </div>
            ${
              wallet.recentReceipts.length
                ? `<div class="table-wrap"><table>
                    <thead><tr><th>Receipt</th><th>Service</th><th class="right">Amount</th><th></th></tr></thead>
                    <tbody>
                      ${wallet.recentReceipts.slice(0, 6).map((r) => `
                        <tr>
                          <td><code>${esc(r.receiptNumber)}</code></td>
                          <td class="sm">${esc(r.description.slice(0, 36))}</td>
                          <td class="right bold" style="color:${r.type === 'credit' ? '#2E7D32' : '#D32F2F'}">${r.type === 'credit' ? '+' : '-'}${naira(r.amount)}</td>
                          <td><button class="btn btn-ghost btn-xs" onclick="window.COD.viewReceipt('${r.id}')">View</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table></div>`
                : `<p class="muted sm">No receipts yet. Make a deposit or payment to receive an automatic transaction receipt.</p>`
            }
          </div>
        </div>
      </div>
    `;
  }

  // ============================================
  // 2. NAIRA WALLET (Monnify API)
  // ============================================
  async function renderWallet(root) {
    const [wallet, banksRes] = await Promise.all([
      request('/api/wallet/summary'),
      request('/api/monnify/banks'),
    ]);
    const u = wallet.user;
    const banks = banksRes.data || [];

    root.innerHTML = `
      <div class="stack">
        <div class="hero-wallet">
          <div>
            <div class="muted sm">Naira Wallet Balance • ${esc(u.walletId)}</div>
            <div class="balance-big">${naira(wallet.balance)}</div>
            <div class="row">
              ${u.bankVerified ? `<span class="pill pill-green">✓ Verified Bank: ${esc(u.bankAccount.bankName)} (${esc(u.bankAccount.accountNumber)})</span>` : `<span class="pill pill-amber">⚠ Verify Bank in Profile</span>`}
              ${u.hasWalletPin ? `<span class="pill pill-blue">🔐 Wallet PIN Enabled</span>` : `<span class="pill pill-amber">⚠ Wallet PIN Not Set</span>`}
            </div>
          </div>
          <div class="row">
            <button class="btn btn-ghost btn-sm" onclick="window.CODCustomerViews.openPinModal()">🔐 ${u.hasWalletPin ? 'Change' : 'Set'} Wallet PIN</button>
          </div>
        </div>

        <div class="grid-3">
          <!-- Deposit via Monnify -->
          <div class="card">
            <div class="card-header"><h3>💰 Deposit Funds (Monnify)</h3></div>
            <form id="wallet-deposit-form" class="stack">
              <div>
                <label>Deposit Amount (NGN)</label>
                <input type="number" id="dep-amount" min="100" step="100" value="25000" required />
              </div>
              <div class="row">
                <button type="button" class="btn btn-ghost btn-xs" onclick="document.getElementById('dep-amount').value=5000">₦5,000</button>
                <button type="button" class="btn btn-ghost btn-xs" onclick="document.getElementById('dep-amount').value=25000">₦25,000</button>
                <button type="button" class="btn btn-ghost btn-xs" onclick="document.getElementById('dep-amount').value=100000">₦100,000</button>
              </div>
              <button type="submit" class="btn btn-primary btn-block">Fund Wallet via Monnify</button>
            </form>
          </div>

          <!-- Intra-Wallet P2P Transfer -->
          <div class="card">
            <div class="card-header"><h3>⇄ Intra-Wallet Payment</h3></div>
            <form id="wallet-p2p-form" class="stack">
              <div>
                <label>Recipient Wallet ID, Email or Phone</label>
                <div class="row">
                  <input type="text" id="p2p-query" placeholder="COD-559102 or amina@callondemandbiz.com" style="flex:1" required />
                  <button type="button" class="btn btn-ghost btn-sm" id="p2p-lookup-btn">Lookup</button>
                </div>
                <div id="p2p-lookup-result" class="xs muted" style="margin-top:5px"></div>
              </div>
              <div class="grid-2">
                <div><label>Amount (NGN)</label><input type="number" id="p2p-amount" min="100" placeholder="5000" required /></div>
                <div><label>Narration</label><input type="text" id="p2p-narration" placeholder="Payment for service" /></div>
              </div>
              <button type="submit" class="btn btn-secondary btn-block">🔐 Send Intra-Wallet Payment</button>
            </form>
          </div>

          <!-- Bank Withdrawal -->
          <div class="card">
            <div class="card-header"><h3>🏦 Bank Withdrawal (Monnify)</h3></div>
            <form id="wallet-withdraw-form" class="stack">
              <div>
                <label>Destination Bank</label>
                <select id="wd-bank" required>
                  ${banks.map((b) => `<option value="${esc(b.code)}" ${u.bankAccount?.bankCode === b.code ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
                </select>
              </div>
              <div class="grid-2">
                <div><label>Account Number</label><input type="text" id="wd-acct" maxlength="10" value="${esc(u.bankAccount?.accountNumber || '')}" placeholder="0123456789" required /></div>
                <div><label>Amount (NGN)</label><input type="number" id="wd-amount" min="500" placeholder="5000" required /></div>
              </div>
              <button type="submit" class="btn btn-accent btn-block">🔐 Withdraw to Bank</button>
            </form>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>Auto-Generated Transaction Receipts (${wallet.recentReceipts.length})</h3>
            <span class="muted xs">Automatically issued &amp; dispatched on every wallet/service transaction</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Receipt No.</th><th>Date</th><th>Description</th><th>Category</th><th class="right">Amount</th><th class="right">Bal After</th><th>Action</th></tr></thead>
              <tbody>
                ${
                  wallet.recentReceipts.length
                    ? wallet.recentReceipts.map((r) => `
                      <tr>
                        <td><code>${esc(r.receiptNumber)}</code></td>
                        <td class="xs muted">${fmtDate(r.issuedAt)}</td>
                        <td>${esc(r.description)}</td>
                        <td><span class="pill">${esc(r.category)}</span></td>
                        <td class="right bold" style="color:${r.type === 'credit' ? '#2E7D32' : '#D32F2F'}">${r.type === 'credit' ? '+' : '-'}${naira(r.amount)}</td>
                        <td class="right sm">${naira(r.balanceAfter)}</td>
                        <td><button class="btn btn-ghost btn-xs" onclick="window.COD.viewReceipt('${r.id}')">🧾 Receipt</button></td>
                      </tr>
                    `).join('')
                    : `<tr><td colspan="7" class="center muted">No receipts generated yet.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // Handlers
    document.getElementById('wallet-deposit-form').onsubmit = async (e) => {
      e.preventDefault();
      const amount = Number(document.getElementById('dep-amount').value);
      try {
        const init = await request('/api/monnify/initialize', {
          method: 'POST',
          body: {
            amount,
            email: u.email,
            customerName: u.fullName,
            userId: u.id,
          },
        });
        window.COD.openMonnifyCheckoutModal(init, amount, () => window.COD.refreshCurrentView());
      } catch (err) {
        toast(err.message, 'error');
      }
    };

    document.getElementById('p2p-lookup-btn').onclick = async () => {
      const q = document.getElementById('p2p-query').value.trim();
      const out = document.getElementById('p2p-lookup-result');
      if (!q) return;
      try {
        const res = await request(`/api/wallet/lookup?q=${encodeURIComponent(q)}`);
        out.innerHTML = `<span style="color:#2E7D32">✓ Found: <strong>${esc(res.recipient.fullName)}</strong> (${esc(res.recipient.walletId)} • ${esc(res.recipient.role)})</span>`;
      } catch (err) {
        out.innerHTML = `<span style="color:#D32F2F">✕ ${esc(err.message)}</span>`;
      }
    };

    document.getElementById('wallet-p2p-form').onsubmit = async (e) => {
      e.preventDefault();
      const recipientQuery = document.getElementById('p2p-query').value.trim();
      const amount = Number(document.getElementById('p2p-amount').value);
      const narration = document.getElementById('p2p-narration').value.trim() || 'Intra-Wallet Transfer';
      try {
        const secToken = await requestSecurityToken(`Transfer ${naira(amount)} to ${recipientQuery}`);
        const res = await request('/api/wallet/transfer', {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: { recipientQuery, amount, narration },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };

    document.getElementById('wallet-withdraw-form').onsubmit = async (e) => {
      e.preventDefault();
      const destinationBankCode = document.getElementById('wd-bank').value;
      const destinationAccountNumber = document.getElementById('wd-acct').value.trim();
      const amount = Number(document.getElementById('wd-amount').value);
      try {
        const secToken = await requestSecurityToken(`Withdraw ${naira(amount)} to ${destinationAccountNumber}`);
        const res = await request('/api/monnify/transfer', {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: { destinationBankCode, destinationAccountNumber, amount },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };
  }

  function openPinModal() {
    const hasPin = window.COD.state.user?.hasWalletPin;
    window.COD.openModal(`
      <div class="stack">
        <div class="between"><h3>🔐 ${hasPin ? 'Change' : 'Set Up'} Wallet PIN</h3><button class="btn btn-ghost btn-xs" onclick="window.COD.closeModal()">✕</button></div>
        <form id="modal-pin-form" class="stack">
          ${hasPin ? `<div><label>Current 4-Digit PIN</label><input type="password" id="mp-old" maxlength="4" pattern="\\d{4}" required /></div>` : ''}
          <div><label>New 4-Digit Wallet PIN</label><input type="password" id="mp-new" maxlength="4" pattern="\\d{4}" required /></div>
          <button type="submit" class="btn btn-primary btn-block">Save Wallet PIN</button>
        </form>
      </div>
    `);
    document.getElementById('modal-pin-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const pin = document.getElementById('mp-new').value;
        const currentPin = hasPin ? document.getElementById('mp-old').value : undefined;
        await request('/api/wallet/pin', { method: 'POST', body: { pin, currentPin } });
        toast('Wallet PIN updated successfully!');
        window.COD.closeModal();
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 3. DATA & AIRTIME (Monnify VAS API)
  // ============================================
  async function renderVas(root) {
    const [billersRes, txnsRes] = await Promise.all([
      request('/api/vas/billers'),
      request('/api/wallet/transactions'),
    ]);
    const billers = billersRes.data || [];
    const vasHistory = (txnsRes.data || []).filter((t) => t.category === 'data_airtime');

    root.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>📱 Buy Data &amp; Airtime (Monnify API)</h3></div>
          <form id="vas-form" class="stack">
            <div class="grid-2">
              <div>
                <label>Network Provider</label>
                <select id="vas-biller" required>
                  ${billers.map((b) => `<option value="${esc(b.code)}">${esc(b.name)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label>Service Type</label>
                <select id="vas-type">
                  <option value="DATA">Data Bundle</option>
                  <option value="AIRTIME">VTU Airtime</option>
                </select>
              </div>
            </div>
            <div>
              <label>Select Package</label>
              <select id="vas-product" required></select>
            </div>
            <div class="grid-2">
              <div>
                <label>Recipient Phone Number</label>
                <input type="tel" id="vas-phone" value="${esc(window.COD.state.user?.phone || '')}" placeholder="08091234567" required />
              </div>
              <div>
                <label>Amount (NGN)</label>
                <input type="number" id="vas-amount" min="50" required />
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-block">🔐 Purchase with Security Token</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>Recent Data &amp; Airtime Purchases</h3></div>
          ${
            vasHistory.length
              ? `<div class="stack">${vasHistory.slice(0, 8).map((t) => `
                  <div class="item-card">
                    <div class="between"><strong>${esc(t.description)}</strong>${statusPill(t.status)}</div>
                    <div class="between xs muted"><span>${fmtDate(t.createdAt)}</span><strong style="color:#2E7D32">${naira(t.amount)}</strong></div>
                  </div>
                `).join('')}</div>`
              : `<p class="muted sm">No airtime or data purchases yet.</p>`
          }
        </div>
      </div>
    `;

    let currentProducts = [];
    async function loadProducts() {
      const biller = document.getElementById('vas-biller').value;
      const type = document.getElementById('vas-type').value;
      const res = await request(`/api/vas/products?biller_code=${encodeURIComponent(biller)}&category_code=${encodeURIComponent(type)}`);
      currentProducts = res.data || [];
      const sel = document.getElementById('vas-product');
      sel.innerHTML = currentProducts
        .map((p) => `<option value="${esc(p.productCode)}">${esc(p.name)} ${p.amount ? `— ${naira(p.amount)} (${p.validity})` : '(Custom Amount)'}</option>`)
        .join('');
      syncAmount();
    }

    function syncAmount() {
      const code = document.getElementById('vas-product').value;
      const prod = currentProducts.find((p) => p.productCode === code);
      const amtInput = document.getElementById('vas-amount');
      if (prod && prod.amount > 0 && !prod.flexibleAmount) {
        amtInput.value = prod.amount;
        amtInput.readOnly = true;
      } else {
        amtInput.readOnly = false;
        if (!amtInput.value || Number(amtInput.value) < 50) amtInput.value = 500;
      }
    }

    document.getElementById('vas-biller').onchange = loadProducts;
    document.getElementById('vas-type').onchange = loadProducts;
    document.getElementById('vas-product').onchange = syncAmount;
    await loadProducts();

    document.getElementById('vas-form').onsubmit = async (e) => {
      e.preventDefault();
      const billerCode = document.getElementById('vas-biller').value;
      const productCode = document.getElementById('vas-product').value;
      const prod = currentProducts.find((p) => p.productCode === productCode);
      const phoneNumber = document.getElementById('vas-phone').value.trim();
      const amount = Number(document.getElementById('vas-amount').value);
      try {
        const secToken = await requestSecurityToken(`Buy ${prod?.name || productCode} (${naira(amount)}) for ${phoneNumber}`);
        const res = await request('/api/vas/vend', {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: { billerCode, productCode, customerId: phoneNumber, phoneNumber, amount, description: prod?.name },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 4. FOOD & FOOD SUBSCRIPTIONS
  // ============================================
  const foodCart = {};
  async function renderFood(root) {
    const [menuRes, ordersRes, subsRes] = await Promise.all([
      request('/api/food/menu'),
      request('/api/food/orders'),
      request('/api/food/subscriptions'),
    ]);
    const menu = (menuRes.data || []).filter((m) => m.available);
    const orders = ordersRes.data || [];
    const subs = subsRes.data || [];
    const u = window.COD.state.user;

    const cartItems = Object.entries(foodCart)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => {
        const item = menu.find((m) => m.id === id);
        return item ? { ...item, qty } : null;
      })
      .filter(Boolean);
    const subtotal = cartItems.reduce((a, i) => a + i.price * i.qty, 0);

    root.innerHTML = `
      <div class="stack">
        <div class="grid-3">
          <div style="grid-column: span 2" class="stack">
            <div class="card">
              <div class="card-header">
                <h3>🍛 Food Menu Cards</h3>
                <span class="muted xs">Managed by Admin • Auto-dispatches Logistics upon payment</span>
              </div>
              <div class="grid-2">
                ${menu.map((m) => `
                  <div class="item-card">
                    <div>
                      <div class="between">
                        <span class="item-emoji">${esc(m.imageEmoji || '🍽️')}</span>
                        <span class="pill pill-blue">${esc(m.category)}</span>
                      </div>
                      <h4 style="margin-top:8px">${esc(m.name)}</h4>
                      <div class="muted xs">${esc(m.vendor)} • ~${m.prepTimeMins} mins</div>
                      <p class="sm muted" style="margin:6px 0 0">${esc(m.description)}</p>
                    </div>
                    <div class="between">
                      <span class="price-tag">${naira(m.price)}</span>
                      <div class="row">
                        <button class="btn btn-primary btn-xs" onclick="window.CODCustomerViews.addFoodCart('${m.id}')">+ Add (${foodCart[m.id] || 0})</button>
                        <button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.openFoodSubModal('${m.id}')">🔁 Subscribe</button>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3>🛍️ Food Cart</h3></div>
            ${
              cartItems.length
                ? `
                  <div class="stack">
                    ${cartItems.map((c) => `
                      <div class="between sm">
                        <div><strong>${esc(c.name)}</strong><div class="muted xs">${c.qty} × ${naira(c.price)}</div></div>
                        <div class="row">
                          <button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.decFoodCart('${c.id}')">−</button>
                          <button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.addFoodCart('${c.id}')">+</button>
                        </div>
                      </div>
                    `).join('')}
                    <hr style="border-color:var(--border);width:100%" />
                    <div class="between sm"><span>Subtotal</span><strong>${naira(subtotal)}</strong></div>
                    <div class="between sm"><span>Logistics Delivery Fee</span><strong>₦1,000</strong></div>
                    <div class="between"><strong>Total</strong><strong class="price-tag">${naira(subtotal + 1000)}</strong></div>
                    <form id="food-checkout-form" class="stack">
                      <div><label>Delivery State</label><select id="food-state">${stateOpts(u.state)}</select></div>
                      <div><label>Delivery Location / Address</label><input type="text" id="food-addr" value="${esc(u.address)}" required /></div>
                      <div><label>Delivery Notes</label><input type="text" id="food-notes" placeholder="Extra pepper, call at gate..." /></div>
                      <button type="submit" class="btn btn-primary btn-block">🔐 Pay &amp; Request Delivery</button>
                    </form>
                  </div>
                `
                : `<p class="muted sm">Add meals from the menu cards to place an order, or click <strong>🔁 Subscribe</strong> on any meal for recurring food deliveries.</p>`
            }
          </div>
        </div>

        <!-- Food Subscriptions -->
        <div class="card">
          <div class="card-header">
            <h3>🔁 My Food Subscriptions (Recurring Orders)</h3>
            <span class="muted xs">Auto-dispatches recurring meals on your schedule</span>
          </div>
          ${
            subs.length
              ? `<div class="grid-2">${subs.map((s) => `
                  <div class="item-card">
                    <div class="between"><strong>${esc(s.quantity)}× ${esc(s.menuItemName)}</strong>${statusPill(s.status)}</div>
                    <div class="sm muted">Frequency: <strong>${esc(s.frequency)}</strong> at ${esc(s.preferredTime)} • ${naira(s.cycleAmount)}/cycle</div>
                    <div class="xs muted">Location: ${esc(s.deliveryAddress)} • Deliveries completed: ${s.deliveriesCompleted}</div>
                    <div class="row">
                      ${s.status === 'active' ? `<button class="btn btn-primary btn-xs" onclick="window.CODCustomerViews.runFoodSub('${s.id}', '${esc(s.menuItemName)}', ${s.cycleAmount})">🔐 Deliver Next Cycle Now</button>` : ''}
                      ${s.status === 'active' ? `<button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.setFoodSubStatus('${s.id}','paused')">Pause</button>` : ''}
                      ${s.status === 'paused' ? `<button class="btn btn-secondary btn-xs" onclick="window.CODCustomerViews.setFoodSubStatus('${s.id}','active')">Resume</button>` : ''}
                      ${s.status !== 'cancelled' ? `<button class="btn btn-danger btn-xs" onclick="window.CODCustomerViews.setFoodSubStatus('${s.id}','cancelled')">Cancel</button>` : ''}
                    </div>
                  </div>
                `).join('')}</div>`
              : `<p class="muted sm">No food subscriptions yet. Click <strong>🔁 Subscribe</strong> on any menu item above to set up recurring orders.</p>`
          }
        </div>

        <!-- Food Orders History & Rating -->
        <div class="card">
          <div class="card-header"><h3>My Food Orders &amp; Ratings</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Tracking</th><th>Items</th><th>Location</th><th>Total</th><th>Status</th><th>Operator</th><th>Feedback</th></tr></thead>
            <tbody>
              ${
                orders.length
                  ? orders.map((o) => `
                    <tr>
                      <td><code>${esc(o.trackingCode || o.id)}</code></td>
                      <td class="sm">${o.items.map((i) => `${i.quantity}× ${esc(i.name)}`).join(', ')}</td>
                      <td class="xs muted">${esc(o.deliveryAddress)}</td>
                      <td class="bold">${naira(o.totalAmount)}</td>
                      <td>${statusPill(o.deliveryStatus || o.status)}</td>
                      <td class="sm">${esc(o.operatorName || 'Pending')}</td>
                      <td>
                        ${
                          o.rating
                            ? `<span class="pill pill-amber">★ ${o.rating}/5</span>`
                            : `<button class="btn btn-ghost btn-xs" onclick="window.COD.openRatingModal('/api/food/orders/${o.id}/feedback', 'Rate Food Delivery')">★ Rate Service</button>`
                        }
                      </td>
                    </tr>
                  `).join('')
                  : `<tr><td colspan="7" class="center muted">No food orders yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    const checkoutForm = document.getElementById('food-checkout-form');
    if (checkoutForm) {
      checkoutForm.onsubmit = async (e) => {
        e.preventDefault();
        try {
          const total = subtotal + 1000;
          const secToken = await requestSecurityToken(`Pay ${naira(total)} for Food Order`);
          const res = await request('/api/food/orders', {
            method: 'POST',
            headers: { 'X-Security-Token': secToken },
            body: {
              items: cartItems.map((c) => ({ menuItemId: c.id, quantity: c.qty })),
              deliveryState: document.getElementById('food-state').value,
              deliveryAddress: document.getElementById('food-addr').value.trim(),
              notes: document.getElementById('food-notes').value.trim(),
            },
          });
          Object.keys(foodCart).forEach((k) => delete foodCart[k]);
          toast(res.message);
          await window.COD.refreshUser();
          await window.COD.refreshCurrentView();
          if (res.receipt) window.COD.viewReceiptObj(res.receipt);
        } catch (err) {
          if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
        }
      };
    }
  }

  function addFoodCart(id) { foodCart[id] = (foodCart[id] || 0) + 1; window.COD.refreshCurrentView(); }
  function decFoodCart(id) { foodCart[id] = Math.max(0, (foodCart[id] || 0) - 1); window.COD.refreshCurrentView(); }

  function openFoodSubModal(menuItemId) {
    const u = window.COD.state.user;
    window.COD.openModal(`
      <div class="stack">
        <div class="between"><h3>🔁 Create Recurring Food Subscription</h3><button class="btn btn-ghost btn-xs" onclick="window.COD.closeModal()">✕</button></div>
        <form id="fsub-form" class="stack">
          <div class="grid-2">
            <div><label>Frequency</label><select id="fsub-freq"><option value="daily">Daily</option><option value="weekdays">Weekdays</option><option value="weekly" selected>Weekly</option><option value="biweekly">Bi-Weekly</option><option value="monthly">Monthly</option></select></div>
            <div><label>Quantity per Delivery</label><input type="number" id="fsub-qty" min="1" value="1" required /></div>
          </div>
          <div class="grid-2">
            <div><label>Preferred Delivery Time</label><input type="time" id="fsub-time" value="13:00" required /></div>
            <div><label>State</label><select id="fsub-state">${stateOpts(u.state)}</select></div>
          </div>
          <div><label>Delivery Address</label><input type="text" id="fsub-addr" value="${esc(u.address)}" required /></div>
          <button type="submit" class="btn btn-primary btn-block">🔐 Activate Subscription &amp; Pay First Cycle</button>
        </form>
      </div>
    `);
    document.getElementById('fsub-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const secToken = await requestSecurityToken('Activate Recurring Food Subscription');
        const res = await request('/api/food/subscriptions', {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: {
            menuItemId,
            frequency: document.getElementById('fsub-freq').value,
            quantity: Number(document.getElementById('fsub-qty').value),
            preferredTime: document.getElementById('fsub-time').value,
            deliveryState: document.getElementById('fsub-state').value,
            deliveryAddress: document.getElementById('fsub-addr').value.trim(),
          },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };
  }

  async function setFoodSubStatus(id, status) {
    await request(`/api/food/subscriptions/${id}`, { method: 'PATCH', body: { status } });
    toast(`Subscription ${status}.`);
    await window.COD.refreshCurrentView();
  }

  async function runFoodSub(id, name, amt) {
    try {
      const secToken = await requestSecurityToken(`Deliver Recurring Meal: ${name} (${naira(amt)})`);
      const res = await request(`/api/food/subscriptions/${id}/run`, {
        method: 'POST',
        headers: { 'X-Security-Token': secToken },
      });
      toast(res.message);
      await window.COD.refreshUser();
      await window.COD.refreshCurrentView();
      if (res.receipt) window.COD.viewReceiptObj(res.receipt);
    } catch (err) {
      if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
    }
  }

  // ============================================
  // 5. LAUNDRY (Approval -> Payment -> Collection & Delivery)
  // ============================================
  const laundryCart = {};
  async function renderLaundry(root) {
    const [svcRes, ordersRes] = await Promise.all([
      request('/api/laundry/services'),
      request('/api/laundry/orders'),
    ]);
    const services = (svcRes.data || []).filter((s) => s.available);
    const orders = ordersRes.data || [];
    const u = window.COD.state.user;

    const selected = Object.entries(laundryCart)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => {
        const s = services.find((x) => x.id === id);
        return s ? { ...s, qty } : null;
      })
      .filter(Boolean);
    const subtotal = selected.reduce((a, i) => a + i.price * i.qty, 0);

    root.innerHTML = `
      <div class="stack">
        <div class="alert alert-info">
          <strong>Laundry Flow:</strong> 1) Select services &amp; location → 2) Request Admin Approval → 3) Once approved, Pay with Security Token → 4) Logistics dispatches Operator for Collection &amp; Delivery → 5) Rate Service.
        </div>

        <div class="grid-3">
          <div style="grid-column: span 2" class="card">
            <div class="card-header"><h3>👔 Laundry Services &amp; Pricing Card</h3></div>
            <div class="grid-2">
              ${services.map((s) => `
                <div class="item-card">
                  <div>
                    <div class="between"><span class="pill pill-purple">${esc(s.category)}</span><span class="xs muted">${s.turnaroundHours}h turnaround</span></div>
                    <h4 style="margin-top:8px">${esc(s.name)}</h4>
                    <p class="sm muted" style="margin:6px 0 0">${esc(s.description)}</p>
                  </div>
                  <div class="between">
                    <span class="price-tag">${naira(s.price)} <span class="xs muted">/ ${esc(s.unit)}</span></span>
                    <button class="btn btn-primary btn-xs" onclick="window.CODCustomerViews.addLaundryCart('${s.id}')">+ Select (${laundryCart[s.id] || 0})</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3>🧺 Request Approval</h3></div>
            ${
              selected.length
                ? `
                  <div class="stack">
                    ${selected.map((c) => `
                      <div class="between sm">
                        <div><strong>${esc(c.name)}</strong><div class="xs muted">${c.qty} × ${naira(c.price)}</div></div>
                        <div class="row">
                          <button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.decLaundryCart('${c.id}')">−</button>
                          <button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.addLaundryCart('${c.id}')">+</button>
                        </div>
                      </div>
                    `).join('')}
                    <hr style="border-color:var(--border);width:100%" />
                    <div class="between sm"><span>Service Est.</span><strong>${naira(subtotal)}</strong></div>
                    <div class="between sm"><span>Collection &amp; Delivery</span><strong>₦1,500</strong></div>
                    <div class="between"><strong>Estimated Total</strong><strong class="price-tag">${naira(subtotal + 1500)}</strong></div>
                    <form id="laundry-req-form" class="stack">
                      <div><label>State</label><select id="lnd-state">${stateOpts(u.state)}</select></div>
                      <div><label>Collection / Pickup Address</label><input type="text" id="lnd-pickup" value="${esc(u.address)}" required /></div>
                      <div><label>Return Delivery Address</label><input type="text" id="lnd-dropoff" value="${esc(u.address)}" required /></div>
                      <div><label>Fabric / Stain Notes</label><input type="text" id="lnd-notes" placeholder="Delicate silk, heavy starch..." /></div>
                      <button type="submit" class="btn btn-accent btn-block">Submit for Admin Approval</button>
                    </form>
                  </div>
                `
                : `<p class="muted sm">Select laundry items from the pricing card to request approval.</p>`
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>My Laundry Orders</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Order / Tracking</th><th>Services</th><th>Total</th><th>Status</th><th>Operator</th><th>Action</th></tr></thead>
            <tbody>
              ${
                orders.length
                  ? orders.map((o) => `
                    <tr>
                      <td><code>${esc(o.trackingCode || o.id)}</code></td>
                      <td class="sm">${o.items.map((i) => `${i.quantity}× ${esc(i.name)}`).join(', ')}${o.approvalNote ? `<div class="xs muted">Admin: ${esc(o.approvalNote)}</div>` : ''}</td>
                      <td class="bold">${naira(o.totalAmount)}</td>
                      <td>${statusPill(o.status)}</td>
                      <td class="sm">${esc(o.operatorName || '—')}</td>
                      <td>
                        ${o.status === 'approved' && !o.paid ? `<button class="btn btn-primary btn-xs" onclick="window.CODCustomerViews.payLaundry('${o.id}', ${o.totalAmount})">🔐 Pay &amp; Dispatch</button>` : ''}
                        ${o.status === 'awaiting_approval' ? `<span class="xs muted">Awaiting Admin</span>` : ''}
                        ${o.paid && !o.rating ? `<button class="btn btn-ghost btn-xs" onclick="window.COD.openRatingModal('/api/laundry/orders/${o.id}/feedback', 'Rate Laundry Service')">★ Rate</button>` : ''}
                        ${o.rating ? `<span class="pill pill-amber">★ ${o.rating}/5</span>` : ''}
                      </td>
                    </tr>
                  `).join('')
                  : `<tr><td colspan="6" class="center muted">No laundry requests yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    const reqForm = document.getElementById('laundry-req-form');
    if (reqForm) {
      reqForm.onsubmit = async (e) => {
        e.preventDefault();
        try {
          const res = await request('/api/laundry/orders/request', {
            method: 'POST',
            body: {
              items: selected.map((c) => ({ serviceId: c.id, quantity: c.qty })),
              state: document.getElementById('lnd-state').value,
              pickupAddress: document.getElementById('lnd-pickup').value.trim(),
              deliveryAddress: document.getElementById('lnd-dropoff').value.trim(),
              notes: document.getElementById('lnd-notes').value.trim(),
            },
          });
          Object.keys(laundryCart).forEach((k) => delete laundryCart[k]);
          toast(res.message);
          await window.COD.refreshCurrentView();
        } catch (err) {
          toast(err.message, 'error');
        }
      };
    }
  }

  function addLaundryCart(id) { laundryCart[id] = (laundryCart[id] || 0) + 1; window.COD.refreshCurrentView(); }
  function decLaundryCart(id) { laundryCart[id] = Math.max(0, (laundryCart[id] || 0) - 1); window.COD.refreshCurrentView(); }

  async function payLaundry(orderId, amount) {
    try {
      const secToken = await requestSecurityToken(`Pay ${naira(amount)} for Approved Laundry Order`);
      const res = await request(`/api/laundry/orders/${orderId}/pay`, {
        method: 'POST',
        headers: { 'X-Security-Token': secToken },
      });
      toast(res.message);
      await window.COD.refreshUser();
      await window.COD.refreshCurrentView();
      if (res.receipt) window.COD.viewReceiptObj(res.receipt);
    } catch (err) {
      if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
    }
  }

  // ============================================
  // 6. SHOP
  // ============================================
  const shopCart = {};
  async function renderShop(root) {
    const [itemsRes, ordersRes] = await Promise.all([
      request('/api/shop/items'),
      request('/api/shop/orders'),
    ]);
    const items = itemsRes.data || [];
    const orders = ordersRes.data || [];
    const u = window.COD.state.user;

    const cartItems = Object.entries(shopCart)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => {
        const it = items.find((x) => x.id === id);
        return it ? { ...it, qty } : null;
      })
      .filter(Boolean);
    const subtotal = cartItems.reduce((a, i) => a + i.price * i.qty, 0);

    root.innerHTML = `
      <div class="stack">
        <div class="grid-3">
          <div style="grid-column: span 2" class="card">
            <div class="card-header"><h3>🛒 Available Shop Items</h3></div>
            <div class="grid-2">
              ${items.map((it) => `
                <div class="item-card">
                  <div>
                    <div class="between">
                      <span class="item-emoji">${esc(it.imageEmoji || '📦')}</span>
                      <span class="pill ${it.stock > 0 ? 'pill-green' : 'pill-red'}">${it.stock > 0 ? `${it.stock} in stock` : 'Out of stock'}</span>
                    </div>
                    <h4 style="margin-top:8px">${esc(it.name)}</h4>
                    <div class="xs muted">${esc(it.category)}</div>
                    <p class="sm muted" style="margin:6px 0 0">${esc(it.description)}</p>
                  </div>
                  <div class="between">
                    <span class="price-tag">${naira(it.price)}</span>
                    <button class="btn btn-primary btn-xs" ${it.stock <= 0 ? 'disabled' : ''} onclick="window.CODCustomerViews.addShopCart('${it.id}')">+ Add (${shopCart[it.id] || 0})</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3>🛍️ Shop Cart</h3></div>
            ${
              cartItems.length
                ? `
                  <div class="stack">
                    ${cartItems.map((c) => `
                      <div class="between sm">
                        <div><strong>${esc(c.name)}</strong><div class="xs muted">${c.qty} × ${naira(c.price)}</div></div>
                        <div class="row">
                          <button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.decShopCart('${c.id}')">−</button>
                          <button class="btn btn-ghost btn-xs" onclick="window.CODCustomerViews.addShopCart('${c.id}')">+</button>
                        </div>
                      </div>
                    `).join('')}
                    <hr style="border-color:var(--border);width:100%" />
                    <form id="shop-checkout-form" class="stack">
                      <div>
                        <label>Delivery Scope</label>
                        <select id="shop-scope">
                          <option value="intra-state">Intra-State Delivery (₦1,500)</option>
                          <option value="inter-state">Inter-State Delivery (₦4,500)</option>
                        </select>
                      </div>
                      <div><label>Delivery State</label><select id="shop-state">${stateOpts(u.state)}</select></div>
                      <div><label>Delivery Location</label><input type="text" id="shop-addr" value="${esc(u.address)}" required /></div>
                      <div class="between"><strong>Subtotal</strong><strong>${naira(subtotal)}</strong></div>
                      <button type="submit" class="btn btn-primary btn-block">🔐 Pay &amp; Ship via Logistics</button>
                    </form>
                  </div>
                `
                : `<p class="muted sm">Add available products to checkout with automatic Logistics delivery.</p>`
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>My Shop Orders</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Tracking</th><th>Products</th><th>Total</th><th>Status</th><th>Operator</th><th>Feedback</th></tr></thead>
            <tbody>
              ${
                orders.length
                  ? orders.map((o) => `
                    <tr>
                      <td><code>${esc(o.trackingCode || o.id)}</code></td>
                      <td class="sm">${o.items.map((i) => `${i.quantity}× ${esc(i.name)}`).join(', ')}</td>
                      <td class="bold">${naira(o.totalAmount)}</td>
                      <td>${statusPill(o.deliveryStatus || o.status)}</td>
                      <td class="sm">${esc(o.operatorName || 'Pending')}</td>
                      <td>
                        ${o.rating ? `<span class="pill pill-amber">★ ${o.rating}/5</span>` : `<button class="btn btn-ghost btn-xs" onclick="window.COD.openRatingModal('/api/shop/orders/${o.id}/feedback', 'Rate Shop Delivery')">★ Rate</button>`}
                      </td>
                    </tr>
                  `).join('')
                  : `<tr><td colspan="6" class="center muted">No shop orders yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    const form = document.getElementById('shop-checkout-form');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const scope = document.getElementById('shop-scope').value;
        const fee = scope === 'inter-state' ? 4500 : 1500;
        try {
          const secToken = await requestSecurityToken(`Pay ${naira(subtotal + fee)} for Shop Order`);
          const res = await request('/api/shop/orders', {
            method: 'POST',
            headers: { 'X-Security-Token': secToken },
            body: {
              items: cartItems.map((c) => ({ itemId: c.id, quantity: c.qty })),
              deliveryScope: scope,
              deliveryState: document.getElementById('shop-state').value,
              deliveryAddress: document.getElementById('shop-addr').value.trim(),
            },
          });
          Object.keys(shopCart).forEach((k) => delete shopCart[k]);
          toast(res.message);
          await window.COD.refreshUser();
          await window.COD.refreshCurrentView();
          if (res.receipt) window.COD.viewReceiptObj(res.receipt);
        } catch (err) {
          if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
        }
      };
    }
  }

  function addShopCart(id) { shopCart[id] = (shopCart[id] || 0) + 1; window.COD.refreshCurrentView(); }
  function decShopCart(id) { shopCart[id] = Math.max(0, (shopCart[id] || 0) - 1); window.COD.refreshCurrentView(); }

  // ============================================
  // 7. LOGISTICS (Intra-State & Inter-State + All Synced Shipments)
  // ============================================
  async function renderLogistics(root) {
    const res = await request('/api/logistics/requests');
    const shipments = res.data || [];
    const u = window.COD.state.user;

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header">
            <h3>🚚 Book Intra-State or Inter-State Delivery</h3>
            <span class="muted xs">Also receives automatic delivery tasks from Food, Laundry, Shop &amp; Flexi Errand</span>
          </div>
          <form id="logistics-book-form" class="stack">
            <div class="grid-3">
              <div>
                <label>Delivery Scope</label>
                <select id="log-scope">
                  <option value="intra-state">Intra-State Delivery (Same State)</option>
                  <option value="inter-state">Inter-State Delivery (Across States)</option>
                </select>
              </div>
              <div><label>Pickup State</label><select id="log-pstate">${stateOpts(u.state)}</select></div>
              <div><label>Destination State</label><select id="log-dstate">${stateOpts(u.state)}</select></div>
            </div>
            <div class="grid-2">
              <div><label>Pickup Address</label><input type="text" id="log-pickup" value="${esc(u.address)}" required /></div>
              <div><label>Dropoff Address</label><input type="text" id="log-dropoff" placeholder="Destination address" required /></div>
            </div>
            <div class="grid-3">
              <div><label>Package Description</label><input type="text" id="log-desc" placeholder="Sealed documents / electronics box" required /></div>
              <div><label>Estimated Weight (kg)</label><input type="number" id="log-weight" min="0.5" step="0.5" value="2" required /></div>
              <div><label>Recipient Name &amp; Phone</label><input type="text" id="log-recip" placeholder="e.g. Musa - 0803..." /></div>
            </div>
            <div class="between">
              <div id="log-fee-preview" class="bold" style="color:#2E7D32">Estimated Fee: ₦2,200</div>
              <button type="submit" class="btn btn-primary">🔐 Pay &amp; Dispatch Delivery</button>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>📦 All My Logistics &amp; Synced Deliveries (${shipments.length})</h3></div>
          ${
            shipments.length
              ? `<div class="stack">${shipments.map((s) => `
                  <div class="item-card">
                    <div class="between">
                      <div class="row">
                        <code>${esc(s.trackingCode)}</code>
                        <span class="pill pill-purple">${esc(s.sourceService.toUpperCase())}</span>
                        <span class="pill">${esc(s.deliveryScope)}</span>
                      </div>
                      ${statusPill(s.status)}
                    </div>
                    <div class="bold">${esc(s.packageSummary)}</div>
                    <div class="grid-2 xs muted">
                      <div>📍 Pickup: ${esc(s.pickupLocation)} (${esc(s.pickupState)})</div>
                      <div>🏁 Dropoff: ${esc(s.dropoffLocation)} (${esc(s.dropoffState)})</div>
                    </div>
                    <div class="between xs">
                      <span>Operator: <strong>${esc(s.operatorName || 'Pending assignment')}</strong> • Fee: ${naira(s.deliveryFee)}</span>
                      ${
                        s.rating
                          ? `<span class="pill pill-amber">★ ${s.rating}/5</span>`
                          : s.sourceService === 'standalone'
                            ? `<button class="btn btn-ghost btn-xs" onclick="window.COD.openRatingModal('/api/logistics/requests/${s.id}/feedback', 'Rate Logistics Delivery')">★ Rate</button>`
                            : ''
                      }
                    </div>
                    <div class="timeline">
                      ${(s.timeline || []).map((t) => `<div class="timeline-item xs"><strong>${esc(t.label)}</strong> — ${esc(t.note)} <span class="muted">(${fmtDate(t.at)})</span></div>`).join('')}
                    </div>
                  </div>
                `).join('')}</div>`
              : `<p class="muted sm">No logistics deliveries yet.</p>`
          }
        </div>
      </div>
    `;

    function calcFee() {
      const scope = document.getElementById('log-scope').value;
      const ps = document.getElementById('log-pstate').value;
      const ds = document.getElementById('log-dstate').value;
      const w = Math.max(0.5, Number(document.getElementById('log-weight').value || 1));
      const inter = scope === 'inter-state' || ps !== ds;
      const fee = (inter ? 5000 : 1800) + Math.round(w * (inter ? 600 : 200));
      document.getElementById('log-fee-preview').textContent = `Estimated Fee (${inter ? 'Inter-State' : 'Intra-State'}): ${naira(fee)}`;
      return fee;
    }
    ['log-scope', 'log-pstate', 'log-dstate', 'log-weight'].forEach((id) => {
      document.getElementById(id).onchange = calcFee;
      document.getElementById(id).oninput = calcFee;
    });
    calcFee();

    document.getElementById('logistics-book-form').onsubmit = async (e) => {
      e.preventDefault();
      const fee = calcFee();
      try {
        const secToken = await requestSecurityToken(`Pay ${naira(fee)} for Logistics Delivery`);
        const res = await request('/api/logistics/requests', {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: {
            deliveryScope: document.getElementById('log-scope').value,
            pickupState: document.getElementById('log-pstate').value,
            dropoffState: document.getElementById('log-dstate').value,
            pickupLocation: document.getElementById('log-pickup').value.trim(),
            dropoffLocation: document.getElementById('log-dropoff').value.trim(),
            packageDescription: document.getElementById('log-desc').value.trim(),
            weightKg: Number(document.getElementById('log-weight').value),
            recipientName: document.getElementById('log-recip').value.trim(),
          },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 8. CROWD FUNDING
  // ============================================
  async function renderCrowdfunding(root) {
    const [campRes, myRes] = await Promise.all([
      request('/api/crowdfunding/campaigns'),
      request('/api/crowdfunding/contributions'),
    ]);
    const campaigns = campRes.data || [];
    const contributions = myRes.data || [];

    root.innerHTML = `
      <div class="stack">
        <div class="grid-2">
          ${campaigns.map((c) => {
            const pct = Math.min(100, Math.round((c.raisedAmount / c.targetAmount) * 100));
            return `
              <div class="card stack">
                <div class="between">
                  <span class="pill pill-purple">${esc(c.category)}</span>
                  ${statusPill(c.status)}
                </div>
                <h3>${esc(c.title)}</h3>
                <p class="sm muted" style="margin:0">${esc(c.description)}</p>
                <div>
                  <div class="between sm" style="margin-bottom:6px">
                    <strong style="color:#2E7D32">${naira(c.raisedAmount)} raised</strong>
                    <span class="muted">Goal: ${naira(c.targetAmount)} (${pct}%)</span>
                  </div>
                  <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <div class="between xs muted" style="margin-top:6px">
                    <span>${c.contributorsCount} contributors</span>
                    <span>Deadline: ${fmtDate(c.deadline)}</span>
                  </div>
                </div>
                ${
                  c.updates?.length
                    ? `<div class="alert alert-info xs"><strong>Latest Update:</strong> ${esc(c.updates[0].message)} <span class="muted">(${fmtDate(c.updates[0].createdAt)})</span></div>`
                    : ''
                }
                ${
                  c.status === 'active'
                    ? `<button class="btn btn-primary btn-block" onclick="window.CODCustomerViews.openContributeModal('${c.id}', '${esc(c.title)}')">🤝 Contribute Funds</button>`
                    : `<button class="btn btn-ghost btn-block" disabled>Campaign Funded / Closed</button>`
                }
              </div>
            `;
          }).join('')}
        </div>

        <div class="card">
          <div class="card-header"><h3>My Contributions (${contributions.length})</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Date</th><th>Campaign</th><th>Message</th><th class="right">Amount</th></tr></thead>
            <tbody>
              ${
                contributions.length
                  ? contributions.map((c) => `<tr><td class="xs muted">${fmtDate(c.createdAt)}</td><td>${esc(c.campaignTitle)}</td><td class="sm muted">${esc(c.message || '—')}</td><td class="right bold" style="color:#2E7D32">${naira(c.amount)}</td></tr>`).join('')
                  : `<tr><td colspan="4" class="center muted">No contributions yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;
  }

  function openContributeModal(campaignId, title) {
    window.COD.openModal(`
      <div class="stack">
        <div class="between"><h3>🤝 Contribute to Campaign</h3><button class="btn btn-ghost btn-xs" onclick="window.COD.closeModal()">✕</button></div>
        <div class="sm muted">${esc(title)}</div>
        <form id="cf-form" class="stack">
          <div><label>Contribution Amount (NGN, min ₦500)</label><input type="number" id="cf-amount" min="500" value="5000" required /></div>
          <div><label>Encouragement Note (Optional)</label><input type="text" id="cf-msg" placeholder="Proud to support this initiative!" /></div>
          <button type="submit" class="btn btn-primary btn-block">🔐 Confirm Contribution</button>
        </form>
      </div>
    `);
    document.getElementById('cf-form').onsubmit = async (e) => {
      e.preventDefault();
      const amount = Number(document.getElementById('cf-amount').value);
      const message = document.getElementById('cf-msg').value.trim();
      try {
        const secToken = await requestSecurityToken(`Contribute ${naira(amount)} to ${title}`);
        const res = await request(`/api/crowdfunding/campaigns/${campaignId}/contribute`, {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: { amount, message },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 9. INVESTMENT FINANCE
  // ============================================
  async function renderInvestments(root) {
    const [plansRes, myRes] = await Promise.all([
      request('/api/investments/plans'),
      request('/api/investments'),
    ]);
    const plans = (plansRes.data || []).filter((p) => p.active);
    const portfolio = myRes.data || [];

    const totalInvested = portfolio.filter((i) => i.status === 'active').reduce((a, i) => a + i.principal, 0);
    const expectedReturns = portfolio.filter((i) => i.status === 'active').reduce((a, i) => a + i.expectedProfit, 0);

    root.innerHTML = `
      <div class="stack">
        <div class="grid-3">
          <div class="kpi-card"><div class="kpi-label">Active Principal Invested</div><div class="kpi-value">${naira(totalInvested)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Projected Accrued Profit</div><div class="kpi-value" style="color:#2E7D32">+${naira(expectedReturns)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Active / Completed Plans</div><div class="kpi-value">${portfolio.length}</div></div>
        </div>

        <div class="card">
          <div class="card-header"><h3>📈 Available Investment Options &amp; Rates</h3></div>
          <div class="grid-3">
            ${plans.map((p) => `
              <div class="item-card">
                <div>
                  <div class="between"><span class="pill pill-green">${p.roiPercent}% p.a. ROI</span><span class="pill pill-blue">${p.durationDays} Days</span></div>
                  <h4 style="margin-top:8px">${esc(p.name)}</h4>
                  <div class="xs muted">${esc(p.category)} • Risk: ${esc(p.riskLevel)} • ${esc(p.payoutFrequency)}</div>
                  <p class="sm muted" style="margin:8px 0 0">${esc(p.description)}</p>
                  <div class="xs muted" style="margin-top:8px">Min: ${naira(p.minAmount)} • Max: ${naira(p.maxAmount)}</div>
                </div>
                <button class="btn btn-primary btn-block btn-sm" onclick="window.CODCustomerViews.openInvestModal('${p.id}', '${esc(p.name)}', ${p.roiPercent}, ${p.durationDays}, ${p.minAmount}, ${p.maxAmount})">Invest Now</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>My Investment Portfolio &amp; Payouts</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Plan</th><th>Principal</th><th>ROI</th><th>Expected Profit</th><th>Maturity Value</th><th>Maturity Date</th><th>Status</th></tr></thead>
            <tbody>
              ${
                portfolio.length
                  ? portfolio.map((i) => `
                    <tr>
                      <td><strong>${esc(i.planName)}</strong><div class="xs muted">${i.durationDays} days</div></td>
                      <td>${naira(i.principal)}</td>
                      <td>${i.roiPercent}% p.a.</td>
                      <td style="color:#2E7D32">+${naira(i.expectedProfit)}</td>
                      <td class="bold">${naira(i.maturityValue)}</td>
                      <td class="xs muted">${fmtDate(i.maturityDate)}</td>
                      <td>${statusPill(i.status)}</td>
                    </tr>
                  `).join('')
                  : `<tr><td colspan="7" class="center muted">No active investments yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;
  }

  function openInvestModal(planId, name, roi, days, min, max) {
    window.COD.openModal(`
      <div class="stack">
        <div class="between"><h3>📈 Invest in ${esc(name)}</h3><button class="btn btn-ghost btn-xs" onclick="window.COD.closeModal()">✕</button></div>
        <div class="alert alert-info xs">Rate: <strong>${roi}% p.a.</strong> • Duration: <strong>${days} days</strong> • Range: ${naira(min)} – ${naira(max)}</div>
        <form id="inv-form" class="stack">
          <div><label>Investment Amount (NGN)</label><input type="number" id="inv-amt" min="${min}" max="${max}" value="${min}" required /></div>
          <div id="inv-calc" class="item-card sm"></div>
          <button type="submit" class="btn btn-primary btn-block">🔐 Authorize Investment</button>
        </form>
      </div>
    `);
    const updateCalc = () => {
      const p = Number(document.getElementById('inv-amt').value || 0);
      const profit = Math.round(p * (roi / 100) * (days / 365));
      document.getElementById('inv-calc').innerHTML = `
        <div class="between"><span>Principal</span><strong>${naira(p)}</strong></div>
        <div class="between"><span>Projected Return (${days}d)</span><strong style="color:#2E7D32">+${naira(profit)}</strong></div>
        <div class="between"><span>Total Maturity Payout</span><strong class="price-tag">${naira(p + profit)}</strong></div>
      `;
    };
    document.getElementById('inv-amt').oninput = updateCalc;
    updateCalc();

    document.getElementById('inv-form').onsubmit = async (e) => {
      e.preventDefault();
      const amount = Number(document.getElementById('inv-amt').value);
      try {
        const secToken = await requestSecurityToken(`Invest ${naira(amount)} in ${name}`);
        const res = await request('/api/investments', {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: { planId, amount },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 10. FLEXI ERRAND
  // ============================================
  async function renderErrands(root) {
    const res = await request('/api/errands');
    const errands = res.data || [];
    const u = window.COD.state.user;

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header"><h3>⚡ Create Flexi Errand Request</h3><span class="muted xs">Auto-assigns an Operator &amp; syncs with Logistics</span></div>
          <form id="errand-form" class="stack">
            <div class="grid-3">
              <div>
                <label>Errand Type</label>
                <select id="err-type">
                  <option>Pickup &amp; Delivery</option>
                  <option>Document Drop-off</option>
                  <option>Market / Grocery Run</option>
                  <option>Pharmacy Pickup</option>
                  <option>Custom Concierge Errand</option>
                </select>
              </div>
              <div><label>Errand Title</label><input type="text" id="err-title" placeholder="Pick up signed contract from Victoria Island" required /></div>
              <div><label>State</label><select id="err-state">${stateOpts(u.state)}</select></div>
            </div>
            <div class="grid-2">
              <div><label>Pickup / Start Location</label><input type="text" id="err-pickup" placeholder="Where should the operator start?" required /></div>
              <div><label>Dropoff / Destination Location</label><input type="text" id="err-dropoff" value="${esc(u.address)}" required /></div>
            </div>
            <div class="grid-2">
              <div><label>Detailed Instructions</label><input type="text" id="err-inst" placeholder="Ask for Mr. Bello at reception..." /></div>
              <div><label>Service Fee (NGN, min ₦1,000)</label><input type="number" id="err-fee" min="1000" value="2500" required /></div>
            </div>
            <button type="submit" class="btn btn-primary">🔐 Pay &amp; Dispatch Flexi Errand</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>My Flexi Errands (${errands.length})</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Tracking</th><th>Errand</th><th>Route</th><th>Fee</th><th>Status</th><th>Operator</th><th>Feedback</th></tr></thead>
            <tbody>
              ${
                errands.length
                  ? errands.map((e) => `
                    <tr>
                      <td><code>${esc(e.trackingCode || e.id)}</code></td>
                      <td><strong>${esc(e.title)}</strong><div class="xs muted">${esc(e.errandType)}</div></td>
                      <td class="xs muted">${esc(e.pickupLocation)} → ${esc(e.dropoffLocation)}</td>
                      <td class="bold">${naira(e.serviceFee)}</td>
                      <td>${statusPill(e.deliveryStatus || e.status)}</td>
                      <td class="sm">${esc(e.operatorName || 'Assigning...')}</td>
                      <td>
                        ${e.rating ? `<span class="pill pill-amber">★ ${e.rating}/5</span>` : `<button class="btn btn-ghost btn-xs" onclick="window.COD.openRatingModal('/api/errands/${e.id}/feedback', 'Rate Flexi Errand')">★ Rate</button>`}
                      </td>
                    </tr>
                  `).join('')
                  : `<tr><td colspan="7" class="center muted">No Flexi Errands yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    document.getElementById('errand-form').onsubmit = async (e) => {
      e.preventDefault();
      const fee = Number(document.getElementById('err-fee').value);
      const title = document.getElementById('err-title').value.trim();
      try {
        const secToken = await requestSecurityToken(`Pay ${naira(fee)} for Flexi Errand: ${title}`);
        const res = await request('/api/errands', {
          method: 'POST',
          headers: { 'X-Security-Token': secToken },
          body: {
            errandType: document.getElementById('err-type').value,
            title,
            state: document.getElementById('err-state').value,
            pickupLocation: document.getElementById('err-pickup').value.trim(),
            dropoffLocation: document.getElementById('err-dropoff').value.trim(),
            instructions: document.getElementById('err-inst').value.trim(),
            serviceFee: fee,
          },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
        if (res.receipt) window.COD.viewReceiptObj(res.receipt);
      } catch (err) {
        if (!String(err.message).includes('cancelled')) toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 11. PROFILE & BANK ACCOUNT VERIFICATION (Name Matching)
  // ============================================
  async function renderProfile(root) {
    const [meRes, banksRes] = await Promise.all([
      request('/api/auth/me'),
      request('/api/monnify/banks'),
    ]);
    const u = meRes.user;
    const banks = banksRes.data || [];

    root.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>👤 Profile Details</h3><span class="pill pill-green">${esc(u.role.toUpperCase())}</span></div>
          <form id="prof-form" class="stack">
            <div><label>Full Legal Name</label><input type="text" id="pr-name" value="${esc(u.fullName)}" required /></div>
            <div class="grid-2">
              <div><label>Email</label><input type="email" value="${esc(u.email)}" disabled /></div>
              <div><label>Phone</label><input type="tel" id="pr-phone" value="${esc(u.phone)}" required /></div>
            </div>
            <div class="grid-2">
              <div><label>State</label><select id="pr-state">${stateOpts(u.state)}</select></div>
              <div><label>City</label><input type="text" id="pr-city" value="${esc(u.city)}" /></div>
            </div>
            <div><label>Address</label><input type="text" id="pr-addr" value="${esc(u.address)}" /></div>
            <div class="row">
              <button type="submit" class="btn btn-primary">Save Profile</button>
              <button type="button" class="btn btn-ghost" onclick="window.CODCustomerViews.openPinModal()">🔐 ${u.hasWalletPin ? 'Change' : 'Set'} Wallet PIN</button>
            </div>
          </form>
        </div>

        <div class="card stack">
          <div class="card-header">
            <h3>🏦 Bank Account Verification (Name Matching)</h3>
            ${u.bankVerified ? `<span class="pill pill-green">✓ Verified</span>` : `<span class="pill pill-amber">Pending</span>`}
          </div>
          ${
            u.bankVerified && u.bankAccount
              ? `
                <div class="alert alert-success">
                  <strong>Verified Bank Account</strong><br/>
                  Bank: ${esc(u.bankAccount.bankName)}<br/>
                  Account Number: <code>${esc(u.bankAccount.accountNumber)}</code><br/>
                  Resolved Account Name: <strong>${esc(u.bankAccount.accountName)}</strong><br/>
                  Name Match Score: <strong>${u.bankAccount.matchScore || 100}%</strong>
                </div>
              `
              : `<div class="alert alert-warn">Verify your Nigerian bank account. We resolve the account name via Monnify and match it against your profile name (<strong>${esc(u.fullName)}</strong>).</div>`
          }
          <form id="bank-verify-form" class="stack">
            <div>
              <label>Bank</label>
              <select id="bv-bank" required>
                ${banks.map((b) => `<option value="${esc(b.code)}" ${u.bankAccount?.bankCode === b.code ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label>10-Digit NUBAN Account Number</label>
              <input type="text" id="bv-acct" maxlength="10" pattern="\\d{10}" value="${esc(u.bankAccount?.accountNumber || '')}" placeholder="0123456789" required />
              <div class="hint">In sandbox mode, any 10-digit account matches your name; end with <code>9999</code> to test name-mismatch protection.</div>
            </div>
            <button type="submit" class="btn btn-secondary btn-block">Verify Bank Account &amp; Match Name</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('prof-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await request('/api/auth/profile', {
          method: 'PATCH',
          body: {
            fullName: document.getElementById('pr-name').value.trim(),
            phone: document.getElementById('pr-phone').value.trim(),
            state: document.getElementById('pr-state').value,
            city: document.getElementById('pr-city').value.trim(),
            address: document.getElementById('pr-addr').value.trim(),
          },
        });
        toast('Profile updated!');
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };

    document.getElementById('bank-verify-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await request('/api/auth/verify-bank', {
          method: 'POST',
          body: {
            bankCode: document.getElementById('bv-bank').value,
            accountNumber: document.getElementById('bv-acct').value.trim(),
          },
        });
        toast(res.message);
        await window.COD.refreshUser();
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 12. NOTIFICATIONS & SMS CENTER
  // ============================================
  async function renderNotifications(root) {
    const [nRes, logRes] = await Promise.all([
      request('/api/notifications'),
      request('/api/notifications/logs'),
    ]);
    const list = nRes.notifications || [];
    const sms = logRes.smsLogs || [];
    const pushes = logRes.pushLogs || [];

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header">
            <h3>🔔 In-App Notifications (${nRes.unreadCount} unread)</h3>
            <button class="btn btn-ghost btn-sm" id="mark-all-read-btn">Mark All Read</button>
          </div>
          <div class="stack">
            ${
              list.length
                ? list.map((n) => `
                  <div class="item-card" style="border-left:4px solid ${n.read ? 'var(--border)' : 'var(--primary)'}">
                    <div class="between">
                      <strong>${esc(n.title)}</strong>
                      <div class="row">
                        <span class="pill">${esc(n.type)}</span>
                        <span class="xs muted">${fmtDate(n.createdAt)}</span>
                      </div>
                    </div>
                    <div class="sm muted">${esc(n.body)}</div>
                    ${n.data?.receiptId ? `<div><button class="btn btn-ghost btn-xs" onclick="window.COD.viewReceipt('${n.data.receiptId}')">🧾 Open Receipt</button></div>` : ''}
                  </div>
                `).join('')
                : `<p class="muted sm">No notifications yet.</p>`
            }
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3>💬 SMS Confirmations &amp; Delivery Alerts (${sms.length})</h3></div>
            <div class="stack">
              ${
                sms.length
                  ? sms.slice(0, 15).map((s) => `
                    <div class="item-card">
                      <div class="between xs"><code>${esc(s.phone)}</code><span class="pill pill-green">${esc(s.status)}</span></div>
                      <div class="sm">${esc(s.message)}</div>
                      <div class="xs muted">${fmtDate(s.createdAt)} • via ${esc(s.provider)}</div>
                    </div>
                  `).join('')
                  : `<p class="muted sm">No SMS alerts sent yet.</p>`
              }
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3>📲 Push Notifications Log (${pushes.length})</h3></div>
            <div class="stack">
              ${
                pushes.length
                  ? pushes.slice(0, 15).map((p) => `
                    <div class="item-card">
                      <div class="between"><strong>${esc(p.title)}</strong><span class="pill pill-blue">${p.recipientCount} recipient(s)</span></div>
                      <div class="sm muted">${esc(p.body)}</div>
                      <div class="xs muted">${fmtDate(p.createdAt)} • ${esc(p.type)}</div>
                    </div>
                  `).join('')
                  : `<p class="muted sm">No push notifications logged yet.</p>`
              }
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('mark-all-read-btn').onclick = async () => {
      await request('/api/notifications/read-all', { method: 'POST' });
      toast('All notifications marked as read.');
      await window.COD.refreshNotifBadge();
      await window.COD.refreshCurrentView();
    };
  }

  return {
    renderDashboard,
    renderWallet,
    openPinModal,
    renderVas,
    renderFood,
    addFoodCart,
    decFoodCart,
    openFoodSubModal,
    setFoodSubStatus,
    runFoodSub,
    renderLaundry,
    addLaundryCart,
    decLaundryCart,
    payLaundry,
    renderShop,
    addShopCart,
    decShopCart,
    renderLogistics,
    renderCrowdfunding,
    openContributeModal,
    renderInvestments,
    openInvestModal,
    renderErrands,
    renderProfile,
    renderNotifications,
  };
})();
