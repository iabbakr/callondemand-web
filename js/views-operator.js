window.CODOperatorViews = (function () {
  const { request, naira, fmtDate, esc, toast, statusPill } = window.CODApi;

  async function renderOperatorDashboard(root) {
    const [meRes, reqRes] = await Promise.all([
      request('/api/auth/me'),
      request('/api/logistics/requests'),
    ]);
    const u = meRes.user;
    const allTasks = reqRes.data || [];
    const myTasks = allTasks.filter((t) => t.operatorId === u.id && t.status !== 'delivered' && t.status !== 'cancelled');
    const available = allTasks.filter((t) => !t.operatorId && t.status === 'pending');
    const completed = allTasks.filter((t) => t.operatorId === u.id && t.status === 'delivered');

    root.innerHTML = `
      <div class="stack">
        <div class="grid-4">
          <div class="kpi-card"><div class="kpi-label">Active Assigned Tasks</div><div class="kpi-value" style="color:#1565C0">${myTasks.length}</div><div class="kpi-sub">Food, Laundry, Shop, Logistics &amp; Errands</div></div>
          <div class="kpi-card"><div class="kpi-label">Available to Claim</div><div class="kpi-value" style="color:#E65100">${available.length}</div></div>
          <div class="kpi-card"><div class="kpi-label">Completed Deliveries</div><div class="kpi-value" style="color:#2E7D32">${u.completedTasks || completed.length}</div></div>
          <div class="kpi-card">
            <div class="kpi-label">Operator Status</div>
            <div class="row" style="margin-top:8px">
              <span class="pill ${u.operatorAvailable ? 'pill-green' : 'pill-red'}">${u.operatorAvailable ? '● Online & Available' : '○ Offline'}</span>
              <button class="btn btn-ghost btn-xs" id="op-toggle-avail">Toggle</button>
            </div>
            <div class="xs muted" style="margin-top:6px">Vehicle: ${esc(u.vehicleType || 'Dispatch Bike')} • ★ ${u.ratingAverage || 5.0}</div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>🚚 My Active Delivery &amp; Collection Tasks (${myTasks.length})</h3>
            <span class="muted xs">Updating status syncs directly to the Customer's Food / Laundry / Shop / Errand order + sends SMS &amp; Push!</span>
          </div>
          ${
            myTasks.length
              ? `<div class="stack">${myTasks.map((t) => renderTaskCard(t, true)).join('')}</div>`
              : `<p class="muted sm">No active assigned tasks right now. Switch to Customer to place a Food/Laundry/Shop/Errand order or claim an available task below!</p>`
          }
        </div>

        ${
          available.length
            ? `
              <div class="card">
                <div class="card-header"><h3>📋 Available Unassigned Tasks (${available.length})</h3></div>
                <div class="stack">${available.map((t) => renderTaskCard(t, false)).join('')}</div>
              </div>
            `
            : ''
        }

        <div class="card">
          <div class="card-header"><h3>✅ Recently Completed Tasks (${completed.length})</h3></div>
          ${
            completed.length
              ? `<div class="table-wrap"><table>
                  <thead><tr><th>Tracking</th><th>Service</th><th>Package</th><th>Customer</th><th>Rating</th><th>Updated</th></tr></thead>
                  <tbody>
                    ${completed.map((t) => `
                      <tr>
                        <td><code>${esc(t.trackingCode)}</code></td>
                        <td><span class="pill pill-purple">${esc(t.sourceService.toUpperCase())}</span></td>
                        <td class="sm">${esc(t.packageSummary)}</td>
                        <td class="sm">${esc(t.customerName)}</td>
                        <td>${t.rating ? `<span class="pill pill-amber">★ ${t.rating}/5</span>` : '<span class="muted xs">Unrated</span>'}</td>
                        <td class="xs muted">${fmtDate(t.updatedAt)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table></div>`
              : `<p class="muted sm">No completed tasks yet in this session.</p>`
          }
        </div>
      </div>
    `;

    document.getElementById('op-toggle-avail').onclick = async () => {
      await request('/api/auth/profile', { method: 'PATCH', body: { operatorAvailable: !u.operatorAvailable } });
      toast(`Availability set to ${!u.operatorAvailable ? 'Online' : 'Offline'}.`);
      await window.COD.refreshCurrentView();
    };
  }

  function renderTaskCard(t, isMine) {
    const isLaundry = t.sourceService === 'laundry';
    return `
      <div class="item-card">
        <div class="between">
          <div class="row">
            <code>${esc(t.trackingCode)}</code>
            <span class="pill pill-purple">${esc(t.sourceService.toUpperCase())}</span>
            <span class="pill">${esc(t.taskType.replace(/_/g, ' '))}</span>
            <span class="pill">${esc(t.deliveryScope)}</span>
          </div>
          ${statusPill(t.status)}
        </div>
        <div class="bold">${esc(t.packageSummary)}</div>
        <div class="grid-2 sm muted">
          <div>📍 <strong>Pickup:</strong> ${esc(t.pickupLocation)} (${esc(t.pickupState)})</div>
          <div>🏁 <strong>Dropoff:</strong> ${esc(t.dropoffLocation)} (${esc(t.dropoffState)})</div>
        </div>
        <div class="xs muted">Customer: <strong>${esc(t.customerName)}</strong> (${esc(t.customerPhone)}) • Fee: ${naira(t.deliveryFee)}</div>
        <div class="row">
          ${
            !isMine
              ? `<button class="btn btn-primary btn-sm" onclick="window.CODOperatorViews.claimTask('${t.id}')">Accept / Claim Task</button>`
              : `
                ${t.status === 'assigned' || t.status === 'pending' ? `<button class="btn btn-secondary btn-sm" onclick="window.CODOperatorViews.updateStatus('${t.id}','collected')">📦 Mark Collected / Picked Up</button>` : ''}
                ${isLaundry && t.status === 'collected' ? `<button class="btn btn-accent btn-sm" onclick="window.CODOperatorViews.updateStatus('${t.id}','at_facility')">🧺 Arrived at Laundry Facility</button>` : ''}
                ${['collected', 'at_facility', 'assigned'].includes(t.status) ? `<button class="btn btn-secondary btn-sm" onclick="window.CODOperatorViews.updateStatus('${t.id}','in_transit')">🚚 Out for Delivery / In Transit</button>` : ''}
                ${t.status !== 'delivered' ? `<button class="btn btn-primary btn-sm" onclick="window.CODOperatorViews.updateStatus('${t.id}','delivered')">✅ Mark Delivered / Completed</button>` : ''}
              `
          }
        </div>
      </div>
    `;
  }

  async function claimTask(id) {
    try {
      const res = await request(`/api/logistics/requests/${id}/assign`, { method: 'POST', body: {} });
      toast(res.message);
      await window.COD.refreshCurrentView();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function updateStatus(id, status) {
    try {
      const res = await request(`/api/logistics/requests/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      toast(res.message);
      await window.COD.refreshCurrentView();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return {
    renderOperatorDashboard,
    claimTask,
    updateStatus,
  };
})();
