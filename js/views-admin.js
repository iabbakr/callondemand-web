window.CODAdminViews = (function () {
  const { request, naira, fmtDate, esc, toast, statusPill } = window.CODApi;

  // ============================================
  // 1. ADMIN EXECUTIVE OVERVIEW
  // ============================================
  async function renderOverview(root) {
    const data = await request('/api/admin/overview');
    const k = data.kpis;

    root.innerHTML = `
      <div class="stack">
        <div class="grid-4">
          <div class="kpi-card"><div class="kpi-label">Total Transaction Volume</div><div class="kpi-value" style="color:#2E7D32">${naira(k.totalVolume)}</div><div class="kpi-sub">${k.totalTransactions} txns • ${k.totalReceipts} receipts</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Users</div><div class="kpi-value">${k.totalUsers}</div><div class="kpi-sub">${k.customersCount} Cust • ${k.operatorsCount} Ops • ${k.adminsCount} Admin</div></div>
          <div class="kpi-card"><div class="kpi-label">Active Logistics Tasks</div><div class="kpi-value" style="color:#1565C0">${k.logisticsActive}</div><div class="kpi-sub">${k.logisticsTotal} total across all services</div></div>
          <div class="kpi-card"><div class="kpi-label">Pending Laundry Approvals</div><div class="kpi-value" style="color:#E65100">${k.pendingLaundryApprovals}</div><div class="kpi-sub">${k.laundryOrdersCount} total laundry requests</div></div>
        </div>

        <div class="grid-4">
          <div class="kpi-card"><div class="kpi-label">Food Orders &amp; Subs</div><div class="kpi-value">${k.foodOrdersCount}</div><div class="kpi-sub">${k.activeFoodSubsCount} active subscriptions</div></div>
          <div class="kpi-card"><div class="kpi-label">Shop &amp; Flexi Errands</div><div class="kpi-value">${k.shopOrdersCount + k.errandsCount}</div><div class="kpi-sub">${k.shopOrdersCount} shop • ${k.errandsCount} errands</div></div>
          <div class="kpi-card"><div class="kpi-label">Crowd Funding Raised</div><div class="kpi-value">${naira(k.crowdfundingRaised)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Investments AUM</div><div class="kpi-value">${naira(k.activeInvestmentsAum)}</div><div class="kpi-sub">${k.smsSentCount} SMS • ${k.pushSentCount} Push sent</div></div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>Recent Platform Transactions</h3>
            <button class="btn btn-ghost btn-xs" onclick="window.COD.navigate('admin-transactions')">View All</button>
          </div>
          <div class="table-wrap"><table>
            <thead><tr><th>Receipt</th><th>User</th><th>Category</th><th>Description</th><th class="right">Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              ${
                data.recentTransactions.length
                  ? data.recentTransactions.map((t) => `
                    <tr>
                      <td><code>${esc(t.receiptNumber || t.reference)}</code></td>
                      <td class="sm">${esc(t.userName || t.userId)}</td>
                      <td><span class="pill">${esc(t.category)}</span></td>
                      <td class="sm">${esc(t.description)}</td>
                      <td class="right bold">${naira(t.amount)}</td>
                      <td>${statusPill(t.status)}</td>
                      <td class="xs muted">${fmtDate(t.createdAt)}</td>
                    </tr>
                  `).join('')
                  : `<tr><td colspan="7" class="center muted">No transactions recorded yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;
  }

  // ============================================
  // 2. ADMIN FOOD MENU MANAGER
  // ============================================
  async function renderFoodManager(root) {
    const [menuRes, ordersRes] = await Promise.all([
      request('/api/food/menu'),
      request('/api/food/orders'),
    ]);
    const menu = menuRes.data || [];
    const orders = ordersRes.data || [];

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header"><h3>🍛 Create Food Menu Card</h3></div>
          <form id="adm-food-form" class="stack">
            <div class="grid-3">
              <div><label>Dish Name</label><input type="text" id="af-name" placeholder="Ofada Rice & Ayamase" required /></div>
              <div><label>Category</label><input type="text" id="af-cat" value="Rice & Grills" required /></div>
              <div><label>Kitchen / Vendor</label><input type="text" id="af-vendor" value="CallOnDemand Kitchen" required /></div>
            </div>
            <div class="grid-3">
              <div><label>Price (NGN)</label><input type="number" id="af-price" min="200" value="5000" required /></div>
              <div><label>Prep Time (Mins)</label><input type="number" id="af-prep" min="5" value="25" /></div>
              <div><label>Emoji Icon</label><input type="text" id="af-emoji" value="🍲" /></div>
            </div>
            <div><label>Description</label><input type="text" id="af-desc" placeholder="Describe ingredients and serving..." required /></div>
            <button type="submit" class="btn btn-primary">+ Create Food Menu Card</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>Active Food Menu Cards (${menu.length})</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Dish</th><th>Vendor</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${menu.map((m) => `
                <tr>
                  <td><strong>${esc(m.imageEmoji || '🍽️')} ${esc(m.name)}</strong><div class="xs muted">${esc(m.category)}</div></td>
                  <td class="sm">${esc(m.vendor)}</td>
                  <td class="bold">${naira(m.price)}</td>
                  <td>${m.available ? '<span class="pill pill-green">Available</span>' : '<span class="pill pill-red">Hidden</span>'}</td>
                  <td class="row">
                    <button class="btn btn-ghost btn-xs" onclick="window.CODAdminViews.toggleFood('${m.id}', ${!m.available})">${m.available ? 'Disable' : 'Enable'}</button>
                    <button class="btn btn-danger btn-xs" onclick="window.CODAdminViews.deleteFood('${m.id}')">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table></div>
        </div>

        <div class="card">
          <div class="card-header"><h3>All Food Orders (${orders.length})</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Tracking</th><th>Customer</th><th>Total</th><th>Status</th><th>Operator</th><th>Rating</th></tr></thead>
            <tbody>
              ${orders.length ? orders.map((o) => `<tr><td><code>${esc(o.trackingCode || o.id)}</code></td><td>${esc(o.customerName)}</td><td class="bold">${naira(o.totalAmount)}</td><td>${statusPill(o.deliveryStatus || o.status)}</td><td>${esc(o.operatorName || 'Unassigned')}</td><td>${o.rating ? `★ ${o.rating}/5` : '—'}</td></tr>`).join('') : `<tr><td colspan="6" class="center muted">No food orders yet.</td></tr>`}
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    document.getElementById('adm-food-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await request('/api/food/menu', {
          method: 'POST',
          body: {
            name: document.getElementById('af-name').value.trim(),
            category: document.getElementById('af-cat').value.trim(),
            vendor: document.getElementById('af-vendor').value.trim(),
            price: Number(document.getElementById('af-price').value),
            prepTimeMins: Number(document.getElementById('af-prep').value),
            imageEmoji: document.getElementById('af-emoji').value.trim() || '🍽️',
            description: document.getElementById('af-desc').value.trim(),
          },
        });
        toast('Food menu card created!');
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  async function toggleFood(id, available) {
    await request(`/api/food/menu/${id}`, { method: 'PATCH', body: { available } });
    toast('Food menu updated.');
    await window.COD.refreshCurrentView();
  }
  async function deleteFood(id) {
    await request(`/api/food/menu/${id}`, { method: 'DELETE' });
    toast('Food menu card removed.');
    await window.COD.refreshCurrentView();
  }

  // ============================================
  // 3. ADMIN LAUNDRY MANAGER & APPROVAL QUEUE
  // ============================================
  async function renderLaundryManager(root) {
    const [svcRes, ordRes] = await Promise.all([
      request('/api/laundry/services'),
      request('/api/laundry/orders'),
    ]);
    const services = svcRes.data || [];
    const orders = ordRes.data || [];

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header"><h3>✅ Customer Laundry Approval Queue</h3><span class="muted xs">Approve customer laundry requests so they can pay &amp; trigger collection logistics</span></div>
          ${
            orders.length
              ? `<div class="stack">${orders.map((o) => `
                  <div class="item-card">
                    <div class="between">
                      <strong>${esc(o.customerName)} (${esc(o.customerPhone)}) — <code>${esc(o.trackingCode || o.id)}</code></strong>
                      ${statusPill(o.status)}
                    </div>
                    <div class="sm">${o.items.map((i) => `${i.quantity}× ${esc(i.name)}`).join(', ')}</div>
                    <div class="xs muted">Pickup: ${esc(o.pickupAddress)} • Notes: ${esc(o.notes || 'None')}</div>
                    <div class="between">
                      <span class="price-tag">${naira(o.totalAmount)}</span>
                      ${
                        o.status === 'awaiting_approval'
                          ? `<div class="row">
                              <input type="number" id="adj-${o.id}" value="${o.totalAmount}" class="inline-input-sm" title="Confirmed Total" />
                              <input type="text" id="note-${o.id}" placeholder="Approval note..." class="inline-input-md" />
                              <button class="btn btn-primary btn-xs" onclick="window.CODAdminViews.decideLaundry('${o.id}','approved')">✓ Approve</button>
                              <button class="btn btn-danger btn-xs" onclick="window.CODAdminViews.decideLaundry('${o.id}','rejected')">✕ Reject</button>
                            </div>`
                          : `<span class="xs muted">${o.paid ? 'Paid & Dispatched' : 'Decision recorded'}</span>`
                      }
                    </div>
                  </div>
                `).join('')}</div>`
              : `<p class="muted sm">No laundry requests yet.</p>`
          }
        </div>

        <div class="card">
          <div class="card-header"><h3>👔 Create Laundry Service &amp; Pricing Card</h3></div>
          <form id="adm-lnd-form" class="stack">
            <div class="grid-3">
              <div><label>Service Name</label><input type="text" id="al-name" placeholder="Curtain Steam Clean" required /></div>
              <div><label>Category</label><input type="text" id="al-cat" value="Home & Bedding" required /></div>
              <div><label>Price (NGN)</label><input type="number" id="al-price" min="200" value="3000" required /></div>
            </div>
            <div class="grid-3">
              <div><label>Unit</label><input type="text" id="al-unit" value="piece" required /></div>
              <div><label>Turnaround (Hours)</label><input type="number" id="al-hrs" value="24" /></div>
              <div><label>Description</label><input type="text" id="al-desc" placeholder="Service details..." required /></div>
            </div>
            <button type="submit" class="btn btn-primary">+ Create Laundry Service Card</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>Laundry Pricing Cards (${services.length})</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Service</th><th>Category</th><th>Price</th><th>Turnaround</th><th>Action</th></tr></thead>
            <tbody>
              ${services.map((s) => `
                <tr>
                  <td><strong>${esc(s.name)}</strong></td>
                  <td>${esc(s.category)}</td>
                  <td class="bold">${naira(s.price)} / ${esc(s.unit)}</td>
                  <td>${s.turnaroundHours}h</td>
                  <td><button class="btn btn-danger btn-xs" onclick="window.CODAdminViews.deleteLaundry('${s.id}')">Delete</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    document.getElementById('adm-lnd-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await request('/api/laundry/services', {
          method: 'POST',
          body: {
            name: document.getElementById('al-name').value.trim(),
            category: document.getElementById('al-cat').value.trim(),
            price: Number(document.getElementById('al-price').value),
            unit: document.getElementById('al-unit').value.trim(),
            turnaroundHours: Number(document.getElementById('al-hrs').value),
            description: document.getElementById('al-desc').value.trim(),
          },
        });
        toast('Laundry service created!');
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  async function decideLaundry(id, decision) {
    const adjustedTotal = Number(document.getElementById(`adj-${id}`)?.value || 0);
    const approvalNote = document.getElementById(`note-${id}`)?.value?.trim() || '';
    try {
      const res = await request(`/api/laundry/orders/${id}/approve`, {
        method: 'POST',
        body: { decision, adjustedTotal, approvalNote },
      });
      toast(res.message);
      await window.COD.refreshCurrentView();
    } catch (err) {
      toast(err.message, 'error');
    }
  }
  async function deleteLaundry(id) {
    await request(`/api/laundry/services/${id}`, { method: 'DELETE' });
    toast('Laundry service deleted.');
    await window.COD.refreshCurrentView();
  }

  // ============================================
  // 4. ADMIN SHOP MANAGER
  // ============================================
  async function renderShopManager(root) {
    const itemsRes = await request('/api/shop/items');
    const items = itemsRes.data || [];

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header"><h3>🛒 Create Available Shop Item Card</h3></div>
          <form id="adm-shop-form" class="stack">
            <div class="grid-3">
              <div><label>Product Name</label><input type="text" id="as-name" placeholder="Bluetooth Earbuds Pro" required /></div>
              <div><label>Category</label><input type="text" id="as-cat" value="Electronics" required /></div>
              <div><label>Price (NGN)</label><input type="number" id="as-price" min="100" value="18500" required /></div>
            </div>
            <div class="grid-3">
              <div><label>Stock Quantity</label><input type="number" id="as-stock" min="1" value="25" required /></div>
              <div><label>Emoji Icon</label><input type="text" id="as-emoji" value="🎧" /></div>
              <div><label>Description</label><input type="text" id="as-desc" placeholder="Product highlights..." required /></div>
            </div>
            <button type="submit" class="btn btn-primary">+ Create Shop Item</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>Shop Inventory (${items.length})</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>
              ${items.map((it) => `
                <tr>
                  <td><strong>${esc(it.imageEmoji || '📦')} ${esc(it.name)}</strong></td>
                  <td>${esc(it.category)}</td>
                  <td class="bold">${naira(it.price)}</td>
                  <td><span class="pill ${it.stock > 0 ? 'pill-green' : 'pill-red'}">${it.stock} units</span></td>
                  <td class="row">
                    <button class="btn btn-ghost btn-xs" onclick="window.CODAdminViews.restockShop('${it.id}', ${it.stock + 10})">+10 Stock</button>
                    <button class="btn btn-danger btn-xs" onclick="window.CODAdminViews.deleteShop('${it.id}')">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    document.getElementById('adm-shop-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await request('/api/shop/items', {
          method: 'POST',
          body: {
            name: document.getElementById('as-name').value.trim(),
            category: document.getElementById('as-cat').value.trim(),
            price: Number(document.getElementById('as-price').value),
            stock: Number(document.getElementById('as-stock').value),
            imageEmoji: document.getElementById('as-emoji').value.trim() || '📦',
            description: document.getElementById('as-desc').value.trim(),
          },
        });
        toast('Shop item added!');
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  async function restockShop(id, stock) {
    await request(`/api/shop/items/${id}`, { method: 'PATCH', body: { stock, available: true } });
    toast('Stock updated.');
    await window.COD.refreshCurrentView();
  }
  async function deleteShop(id) {
    await request(`/api/shop/items/${id}`, { method: 'DELETE' });
    toast('Shop item removed.');
    await window.COD.refreshCurrentView();
  }

  // ============================================
  // 5. ADMIN LOGISTICS DISPATCH CENTER
  // ============================================
  async function renderLogisticsManager(root) {
    const [reqRes, opsRes] = await Promise.all([
      request('/api/logistics/requests'),
      request('/api/admin/operators'),
    ]);
    const list = reqRes.data || [];
    const operators = opsRes.data || [];

    root.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>🚚 Logistics Dispatch &amp; Operator Assignment (${list.length})</h3>
          <span class="muted xs">Unified feed from Food, Laundry, Shop, Flexi Errand &amp; Standalone Logistics</span>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>Tracking</th><th>Source / Scope</th><th>Package &amp; Route</th><th>Status</th><th>Assign Operator</th></tr></thead>
          <tbody>
            ${
              list.length
                ? list.map((t) => `
                  <tr>
                    <td><code>${esc(t.trackingCode)}</code></td>
                    <td><span class="pill pill-purple">${esc(t.sourceService.toUpperCase())}</span><div class="xs muted">${esc(t.deliveryScope)}</div></td>
                    <td class="sm"><strong>${esc(t.packageSummary)}</strong><div class="xs muted">${esc(t.pickupLocation)} → ${esc(t.dropoffLocation)}</div></td>
                    <td>${statusPill(t.status)}</td>
                    <td>
                      <div class="row">
                        <select id="op-sel-${t.id}" class="inline-input-md">
                          <option value="">-- Select Operator --</option>
                          ${operators.map((op) => `<option value="${op.id}" ${op.id === t.operatorId ? 'selected' : ''}>${esc(op.fullName)} (${esc(op.state)})</option>`).join('')}
                        </select>
                        <button class="btn btn-secondary btn-xs" onclick="window.CODAdminViews.assignOperator('${t.id}')">Assign</button>
                      </div>
                    </td>
                  </tr>
                `).join('')
                : `<tr><td colspan="5" class="center muted">No logistics requests yet.</td></tr>`
            }
          </tbody>
        </table></div>
      </div>
    `;
  }

  async function assignOperator(taskId) {
    const operatorId = document.getElementById(`op-sel-${taskId}`).value;
    if (!operatorId) return toast('Select an operator first.', 'error');
    try {
      const res = await request(`/api/logistics/requests/${taskId}/assign`, {
        method: 'POST',
        body: { operatorId },
      });
      toast(res.message);
      await window.COD.refreshCurrentView();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  // ============================================
  // 6. ADMIN CROWD FUNDING MANAGER
  // ============================================
  async function renderCrowdfundingManager(root) {
    const campRes = await request('/api/crowdfunding/campaigns');
    const campaigns = campRes.data || [];

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header"><h3>🤝 Create Crowd Funding Campaign</h3></div>
          <form id="adm-cf-form" class="stack">
            <div class="grid-3">
              <div><label>Campaign Title</label><input type="text" id="acf-title" placeholder="Youth Digital Skills Hub" required /></div>
              <div><label>Category</label><input type="text" id="acf-cat" value="Education & Tech" required /></div>
              <div><label>Target Amount (NGN)</label><input type="number" id="acf-target" min="10000" value="1000000" required /></div>
            </div>
            <div class="grid-2">
              <div><label>Description</label><input type="text" id="acf-desc" placeholder="Describe project goals and impact..." required /></div>
              <div><label>Duration (Days)</label><input type="number" id="acf-days" min="7" value="45" /></div>
            </div>
            <button type="submit" class="btn btn-primary">+ Launch Campaign</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>Manage Campaigns &amp; Post Contributor Updates</h3></div>
          <div class="stack">
            ${campaigns.map((c) => `
              <div class="item-card">
                <div class="between">
                  <strong>${esc(c.title)}</strong>
                  ${statusPill(c.status)}
                </div>
                <div class="sm muted">Raised: <strong style="color:#2E7D32">${naira(c.raisedAmount)}</strong> / ${naira(c.targetAmount)} (${c.contributorsCount} contributors)</div>
                <div class="row">
                  <input type="text" id="cf-upd-${c.id}" placeholder="Post project milestone update (notifies all contributors)..." style="flex:1" />
                  <button class="btn btn-secondary btn-sm" onclick="window.CODAdminViews.postCampaignUpdate('${c.id}')">📢 Send Update</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('adm-cf-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await request('/api/crowdfunding/campaigns', {
          method: 'POST',
          body: {
            title: document.getElementById('acf-title').value.trim(),
            category: document.getElementById('acf-cat').value.trim(),
            targetAmount: Number(document.getElementById('acf-target').value),
            description: document.getElementById('acf-desc').value.trim(),
            deadlineDays: Number(document.getElementById('acf-days').value),
          },
        });
        toast('Campaign launched!');
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  async function postCampaignUpdate(id) {
    const message = document.getElementById(`cf-upd-${id}`).value.trim();
    if (!message) return toast('Enter an update message.', 'error');
    const res = await request(`/api/crowdfunding/campaigns/${id}/updates`, { method: 'POST', body: { message } });
    toast(res.message);
    await window.COD.refreshCurrentView();
  }

  // ============================================
  // 7. ADMIN INVESTMENT FINANCE MANAGER
  // ============================================
  async function renderInvestmentManager(root) {
    const [plansRes, invRes] = await Promise.all([
      request('/api/investments/plans'),
      request('/api/investments'),
    ]);
    const plans = plansRes.data || [];
    const investments = invRes.data || [];

    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header"><h3>📈 Create Investment Option &amp; Rate</h3></div>
          <form id="adm-inv-form" class="stack">
            <div class="grid-3">
              <div><label>Plan Name</label><input type="text" id="ai-name" placeholder="SME Trade Yield Note" required /></div>
              <div><label>Annual ROI (%)</label><input type="number" id="ai-roi" min="1" max="100" value="24" required /></div>
              <div><label>Duration (Days)</label><input type="number" id="ai-days" min="30" value="120" required /></div>
            </div>
            <div class="grid-3">
              <div><label>Min Amount (NGN)</label><input type="number" id="ai-min" value="10000" required /></div>
              <div><label>Risk Level</label><select id="ai-risk"><option>Low</option><option>Moderate</option><option>High</option></select></div>
              <div><label>Description</label><input type="text" id="ai-desc" placeholder="Plan terms..." required /></div>
            </div>
            <button type="submit" class="btn btn-primary">+ Create Investment Plan</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>Active Customer Investments &amp; Payouts (${investments.length})</h3></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Investor</th><th>Plan</th><th>Principal</th><th>Maturity Value</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${
                investments.length
                  ? investments.map((i) => `
                    <tr>
                      <td><strong>${esc(i.investorName)}</strong></td>
                      <td>${esc(i.planName)} (${i.roiPercent}%)</td>
                      <td>${naira(i.principal)}</td>
                      <td class="bold" style="color:#2E7D32">${naira(i.maturityValue)}</td>
                      <td>${statusPill(i.status)}</td>
                      <td>
                        ${i.status !== 'paid_out' ? `<button class="btn btn-primary btn-xs" onclick="window.CODAdminViews.payoutInvestment('${i.id}')">💸 Process Payout</button>` : `<span class="xs muted">Paid ${fmtDate(i.paidOutAt)}</span>`}
                      </td>
                    </tr>
                  `).join('')
                  : `<tr><td colspan="6" class="center muted">No customer investments yet.</td></tr>`
              }
            </tbody>
          </table></div>
        </div>
      </div>
    `;

    document.getElementById('adm-inv-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        await request('/api/investments/plans', {
          method: 'POST',
          body: {
            name: document.getElementById('ai-name').value.trim(),
            roiPercent: Number(document.getElementById('ai-roi').value),
            durationDays: Number(document.getElementById('ai-days').value),
            minAmount: Number(document.getElementById('ai-min').value),
            riskLevel: document.getElementById('ai-risk').value,
            description: document.getElementById('ai-desc').value.trim(),
          },
        });
        toast('Investment option created!');
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  async function payoutInvestment(id) {
    try {
      const res = await request(`/api/investments/${id}/payout`, { method: 'POST' });
      toast(res.message);
      await window.COD.refreshCurrentView();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  // ============================================
  // 8. ADMIN BROADCAST NOTIFICATIONS (Push + In-App + SMS)
  // ============================================
  async function renderBroadcast(root) {
    const logs = await request('/api/notifications/logs');
    root.innerHTML = `
      <div class="stack">
        <div class="card">
          <div class="card-header"><h3>📢 Broadcast Push, In-App &amp; SMS Notifications</h3></div>
          <form id="adm-bcast-form" class="stack">
            <div class="grid-3">
              <div><label>Target Role</label><select id="bc-role"><option value="">All Users</option><option value="customer">Customers Only</option><option value="operator">Operators Only</option></select></div>
              <div><label>Target State (Optional)</label><input type="text" id="bc-state" placeholder="Leave blank for all states" /></div>
              <div><label>Notification Type</label><select id="bc-type"><option value="promotion">Promotion / Offer</option><option value="update">Platform Update</option><option value="alert">Important Alert</option></select></div>
            </div>
            <div><label>Title</label><input type="text" id="bc-title" placeholder="Weekend Free Delivery Offer!" required /></div>
            <div><label>Message Body</label><textarea id="bc-body" placeholder="Enjoy zero delivery fees on all Food & Shop orders this weekend..." required></textarea></div>
            <label class="row" style="cursor:pointer"><input type="checkbox" id="bc-sms" style="width:auto" checked /> Also send SMS copy to recipients' phone numbers</label>
            <button type="submit" class="btn btn-primary">Send Broadcast Notification</button>
          </form>
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3>Recent SMS Outbox (${logs.smsLogs.length})</h3></div>
            <div class="stack">${logs.smsLogs.slice(0, 12).map((s) => `<div class="item-card xs"><div class="between"><code>${esc(s.phone)}</code><span class="pill pill-green">${esc(s.status)}</span></div><div>${esc(s.message)}</div></div>`).join('')}</div>
          </div>
          <div class="card">
            <div class="card-header"><h3>Recent Push Broadcasts (${logs.pushLogs.length})</h3></div>
            <div class="stack">${logs.pushLogs.slice(0, 12).map((p) => `<div class="item-card xs"><div class="between"><strong>${esc(p.title)}</strong><span class="pill pill-blue">${p.recipientCount} users</span></div><div class="muted">${esc(p.body)}</div></div>`).join('')}</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('adm-bcast-form').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await request('/api/notifications/broadcast', {
          method: 'POST',
          body: {
            title: document.getElementById('bc-title').value.trim(),
            body: document.getElementById('bc-body').value.trim(),
            type: document.getElementById('bc-type').value,
            sendSms: document.getElementById('bc-sms').checked,
            filters: {
              ...(document.getElementById('bc-role').value ? { role: document.getElementById('bc-role').value } : {}),
              ...(document.getElementById('bc-state').value.trim() ? { state: document.getElementById('bc-state').value.trim() } : {}),
            },
          },
        });
        toast(`Broadcast delivered to ${res.sentCount} user(s)!`);
        await window.COD.refreshCurrentView();
      } catch (err) {
        toast(err.message, 'error');
      }
    };
  }

  // ============================================
  // 9. ADMIN TRANSACTIONS & USERS
  // ============================================
  async function renderTransactions(root) {
    const res = await request('/api/admin/transactions');
    root.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>💳 All Platform Transactions &amp; Receipts (${res.transactions.length})</h3></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Receipt</th><th>User</th><th>Description</th><th>Category</th><th class="right">Amount</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${res.transactions.map((t) => {
              const rcp = res.receipts.find((r) => r.transactionId === t.id);
              return `
                <tr>
                  <td><code>${esc(t.receiptNumber || t.reference)}</code></td>
                  <td class="sm">${esc(t.userName || t.userId)}</td>
                  <td class="sm">${esc(t.description)}</td>
                  <td><span class="pill">${esc(t.category)}</span></td>
                  <td class="right bold">${naira(t.amount)}</td>
                  <td>${statusPill(t.status)}</td>
                  <td>${rcp ? `<button class="btn btn-ghost btn-xs" onclick="window.COD.viewReceipt('${rcp.id}')">🧾 View</button>` : '—'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table></div>
      </div>
    `;
  }

  async function renderUsers(root) {
    const res = await request('/api/admin/users');
    const users = res.data || [];
    root.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>👥 Users &amp; Roles Management (${users.length})</h3></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Name &amp; Wallet</th><th>Contact</th><th>Verification</th><th class="right">Balance</th><th>Role</th></tr></thead>
          <tbody>
            ${users.map((u) => `
              <tr>
                <td><strong>${esc(u.fullName)}</strong><div class="xs muted"><code>${esc(u.walletId)}</code> • ${esc(u.state)}</div></td>
                <td class="xs">${esc(u.email)}<div class="muted">${esc(u.phone)}</div></td>
                <td>
                  ${u.verified ? '<span class="pill pill-green">Verified</span>' : '<span class="pill pill-amber">Unverified</span>'}
                  ${u.bankVerified ? '<span class="pill pill-blue">Bank Matched</span>' : ''}
                </td>
                <td class="right bold">${naira(u.balance)}</td>
                <td>
                  <select onchange="window.CODAdminViews.changeRole('${u.id}', this.value)" class="inline-input-sm">
                    <option value="customer" ${u.role === 'customer' ? 'selected' : ''}>Customer</option>
                    <option value="operator" ${u.role === 'operator' ? 'selected' : ''}>Operator</option>
                    <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>
      </div>
    `;
  }

  async function changeRole(userId, role) {
    await request(`/api/admin/users/${userId}/role`, { method: 'PATCH', body: { role } });
    toast(`User role updated to ${role}.`);
    await window.COD.refreshCurrentView();
  }

  return {
    renderOverview,
    renderFoodManager,
    toggleFood,
    deleteFood,
    renderLaundryManager,
    decideLaundry,
    deleteLaundry,
    renderShopManager,
    restockShop,
    deleteShop,
    renderLogisticsManager,
    assignOperator,
    renderCrowdfundingManager,
    postCampaignUpdate,
    renderInvestmentManager,
    payoutInvestment,
    renderBroadcast,
    renderTransactions,
    renderUsers,
    changeRole,
  };
})();
