document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(location.search);
  const slug = params.get('slug') || 'menuflow';
  let lang = 'en';
  let cart = [];
  let business = null;

  function t(en, es){ return lang === 'es' ? es : en; }
  function money(n){ return '$' + Number(n || 0).toFixed(2); }

  function updateCartUi() {
    const count = cart.reduce((s,i)=>s+i.qty,0);
    document.getElementById('cartBtn').textContent = t(`View Order (${count})`,`Ver Pedido (${count})`);
    document.getElementById('cartTotal').textContent = money(cart.reduce((s,i)=>s+(i.qty*i.price),0));
  }

  function renderCart() {
    const wrap = document.getElementById('cartItems');
    if (!cart.length) {
      wrap.innerHTML = '<div class="empty">' + t('No items yet.','Aún no hay artículos.') + '</div>';
      updateCartUi();
      return;
    }
    wrap.innerHTML = cart.map((item, idx) => `
      <div class="item">
        <div class="row">
          <div><strong>${item.name}</strong><div class="muted">${money(item.price)} ${t('each','cada uno')}</div></div>
          <strong>${money(item.qty * item.price)}</strong>
        </div>
        <div class="row" style="margin-top:10px">
          <button class="btn secondary" data-minus="${idx}" type="button">−</button>
          <span>${item.qty}</span>
          <button class="btn secondary" data-plus="${idx}" type="button">+</button>
        </div>
      </div>
    `).join('');
    wrap.querySelectorAll('[data-minus]').forEach(btn => btn.onclick = () => {
      const i = Number(btn.dataset.minus);
      cart[i].qty -= 1;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      renderCart();
    });
    wrap.querySelectorAll('[data-plus]').forEach(btn => btn.onclick = () => {
      const i = Number(btn.dataset.plus);
      cart[i].qty += 1;
      renderCart();
    });
    updateCartUi();
  }

  function renderBusiness() {
    document.getElementById('heroImage').src = business.heroImage || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop';
    document.getElementById('heroTitle').textContent = business.heroTitle || business.name;
    document.getElementById('heroSubtitle').textContent = business.heroSubtitle || '';
    document.getElementById('slugPill').textContent = business.slug;
    document.title = business.name + ' • MenuFlow';

    const items = (business.menuItems || []).filter(i => i.available);
    const wrap = document.getElementById('menuGrid');
    wrap.innerHTML = items.length ? items.map(item => `
      <div class="card menu-card stack">
        ${item.image ? `<img src="${item.image}" alt="">` : ''}
        <div class="row"><strong>${item.name}</strong><strong>${money(item.price)}</strong></div>
        <div class="muted">${item.category || ''}</div>
        <div class="muted">${item.description || ''}</div>
        <button class="btn" data-add="${item.id}" type="button">${t('Add to Order','Agregar al Pedido')}</button>
      </div>
    `).join('') : '<div class="empty">' + t('No menu items yet.','Aún no hay artículos.') + '</div>';

    wrap.querySelectorAll('[data-add]').forEach(btn => btn.onclick = () => {
      const item = items.find(x => x.id === btn.dataset.add);
      const found = cart.find(x => x.id === item.id);
      if (found) found.qty += 1;
      else cart.push({ id:item.id, name:item.name, price:Number(item.price), qty:1 });
      updateCartUi();
    });
  }

  document.getElementById('langEn').onclick = () => { lang = 'en'; renderBusiness(); renderCart(); };
  document.getElementById('langEs').onclick = () => { lang = 'es'; renderBusiness(); renderCart(); };
  document.getElementById('cartBtn').onclick = () => { renderCart(); document.getElementById('cartModal').classList.add('show'); };
  document.getElementById('closeCart').onclick = () => document.getElementById('cartModal').classList.remove('show');

  document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('checkoutMsg');
    const form = e.currentTarget;
    if (!cart.length) return msg.textContent = t('Add items first.','Agrega artículos primero.');
    try {
      const result = await MenuFlowAPI.createOrder({
        slug,
        customerName: form.customerName.value.trim(),
        customerPhone: form.customerPhone.value.trim(),
        items: cart.map(i => ({ name:i.name, qty:i.qty, price:i.price })),
        total: cart.reduce((s,i)=>s+(i.qty*i.price),0),
        language: lang
      });
      location.href = `/track/${slug}/${result.order.id}?lang=${lang}`;
    } catch (err) {
      msg.textContent = err.message;
    }
  });

  try {
    const res = await MenuFlowAPI.getStorefront(slug);
    business = res.business;
    renderBusiness();
    updateCartUi();
  } catch (err) {
    document.getElementById('menuGrid').innerHTML = '<div class="empty">Storefront unavailable: ' + err.message + '</div>';
  }
});
