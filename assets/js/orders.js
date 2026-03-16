document.addEventListener('DOMContentLoaded', async () => {
  const session = MenuFlow.load();
  if (!session) return location.href = '/login.html';
  document.getElementById('logoutBtn').onclick = () => MenuFlow.logout();
  document.getElementById('openSiteBtn').href = location.origin + '/shop/' + session.business.slug;
  const wrap = document.getElementById('ordersList');

  function money(n){ return '$' + Number(n || 0).toFixed(2); }

  async function paint() {
    try {
      const res = await MenuFlowAPI.getOrders(session.business.slug);
      const orders = res.orders || [];
      wrap.innerHTML = orders.length ? orders.map(o => `
        <div class="order stack">
          <div class="row">
            <div><strong>${o.customerName || 'Customer'}</strong><div class="muted">${o.customerPhone || ''}</div></div>
            <div class="badge">${o.status}</div>
          </div>
          <div class="muted">${(o.items || []).map(i => `${i.qty}× ${i.name}`).join(', ')}</div>
          <div class="row">
            <strong>${money(o.total)}</strong>
            <div class="row">
              ${['New','Preparing','Ready','Completed','Cancelled'].map(s => `<button class="btn ${o.status===s?'':'secondary'}" data-id="${o.id}" data-status="${s}" type="button">${s}</button>`).join('')}
            </div>
          </div>
          <a class="btn ghost" href="/track/${session.business.slug}/${o.id}" target="_blank">Open Tracking</a>
        </div>
      `).join('') : '<div class="empty">No orders yet.</div>';

      wrap.querySelectorAll('[data-status]').forEach(btn => {
        btn.onclick = async () => {
          await MenuFlowAPI.updateOrderStatus({ slug: session.business.slug, orderId: btn.dataset.id, status: btn.dataset.status });
          paint();
        };
      });
    } catch (err) {
      wrap.innerHTML = '<div class="empty">Orders unavailable: ' + err.message + '</div>';
    }
  }

  paint();
  setInterval(paint, 2500);
});
