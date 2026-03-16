document.addEventListener('DOMContentLoaded', async () => {
  const parts = new URL(location.href);
  const params = parts.searchParams;
  const slug = params.get('slug') || location.pathname.split('/')[2] || 'menuflow';
  const order = params.get('order') || location.pathname.split('/')[3] || '';
  let lang = params.get('lang') || 'en';

  function t(en, es){ return lang === 'es' ? es : en; }

  async function paint() {
    try {
      const res = await MenuFlowAPI.getOrder(slug, order);
      const o = res.order;
      document.getElementById('titleLabel').textContent = t('Order Tracking','Seguimiento del Pedido');
      document.getElementById('statusValue').textContent = o.status;
      document.getElementById('backBtn').textContent = t('Back to Storefront','Volver al Sitio');
      document.getElementById('backBtn').href = '/shop/' + slug;
      document.getElementById('updates').innerHTML = (o.updates || []).map(u => `
        <div class="item">
          <strong>${new Date(u.at).toLocaleString()}</strong>
          <div class="muted">${u.message}</div>
        </div>
      `).join('');
    } catch (err) {
      document.getElementById('updates').innerHTML = '<div class="empty">' + err.message + '</div>';
    }
  }

  document.getElementById('langEn').onclick = () => { lang = 'en'; paint(); };
  document.getElementById('langEs').onclick = () => { lang = 'es'; paint(); };
  paint();
  setInterval(paint, 2500);
});
