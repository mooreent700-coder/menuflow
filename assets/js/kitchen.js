document.addEventListener('DOMContentLoaded', () => {
  const session = MenuFlow.load();
  if (!session) return location.href = '/login.html';
  document.getElementById('logoutBtn').onclick = () => MenuFlow.logout();
  const wrap = document.getElementById('kitchenList');

  async function paint() {
    try {
      const res = await MenuFlowAPI.getOrders(session.business.slug);
      const orders = (res.orders || []).filter(o => !['Completed','Cancelled'].includes(o.status));
      wrap.innerHTML = orders.length ? orders.map(o => `
        <div class="order stack">
          <strong>${o.status}</strong>
          <div>${o.customerName}</div>
          <div class="muted">${(o.items || []).map(i => `${i.qty}× ${i.name}`).join(', ')}</div>
          <div class="row">
            <button class="btn secondary" data-id="${o.id}" data-status="Preparing" type="button">Preparing</button>
            <button class="btn" data-id="${o.id}" data-status="Ready" type="button">Ready</button>
            <button class="btn ghost" data-id="${o.id}" data-status="Completed" type="button">Completed</button>
          </div>
        </div>
      `).join('') : '<div class="empty">No active orders.</div>';

      wrap.querySelectorAll('[data-status]').forEach(btn => {
        btn.onclick = async () => {
          await MenuFlowAPI.updateOrderStatus({ slug: session.business.slug, orderId: btn.dataset.id, status: btn.dataset.status });
          paint();
        };
      });
    } catch (err) {
      wrap.innerHTML = '<div class="empty">' + err.message + '</div>';
    }
  }

  paint();
  setInterval(paint, 2500);
});
