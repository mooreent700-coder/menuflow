document.addEventListener('DOMContentLoaded', () => {
  const session = MenuFlow.load();
  if (!session) return location.href = '/login.html';

  const form = document.getElementById('menuForm');
  const list = document.getElementById('menuList');
  const msg = document.getElementById('menuMsg');

  function liveLink() { return location.origin + '/shop/' + session.business.slug; }

  function paint() {
    document.getElementById('siteLinkText').textContent = session.business.published ? liveLink() : 'Website not live yet. Save/publish first.';
    document.getElementById('openSiteBtn').href = session.business.published ? liveLink() : '#';
    document.getElementById('openSiteBtn2').href = session.business.published ? liveLink() : '#';

    const items = session.business.menuItems || [];
    list.innerHTML = items.length ? items.map(item => `
      <div class="item stack">
        <div class="row">
          <div>
            <strong>${item.name}</strong>
            <div class="muted">${item.category || ''} • $${Number(item.price).toFixed(2)}</div>
          </div>
          <div class="row">
            <button class="btn secondary" data-toggle="${item.id}" type="button">${item.available ? 'Mark Sold Out' : 'Make Available'}</button>
            <button class="btn ghost" data-delete="${item.id}" type="button">Delete</button>
          </div>
        </div>
        ${item.image ? `<img src="${item.image}" style="width:100%;max-width:320px;height:220px;object-fit:cover;border-radius:16px">` : ''}
        <div class="muted">${item.description || ''}</div>
      </div>
    `).join('') : '<div class="empty">No items uploaded yet.</div>';

    list.querySelectorAll('[data-toggle]').forEach(btn => {
      btn.onclick = () => {
        const item = session.business.menuItems.find(x => x.id === btn.dataset.toggle);
        item.available = !item.available;
        session.business.published = false;
        MenuFlow.save(session);
        msg.textContent = 'Menu updated. Publish again.';
        paint();
      };
    });

    list.querySelectorAll('[data-delete]').forEach(btn => {
      session.business.menuItems = session.business.menuItems.filter(x => x.id !== btn.dataset.delete);
      session.business.published = false;
      MenuFlow.save(session);
      msg.textContent = 'Item deleted. Publish again.';
      paint();
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = form.image.files[0];
    let image = '';
    if (file) image = await MenuFlow.fileToDataUrl(file);
    session.business.menuItems.unshift({
      id: 'm_' + Math.random().toString(36).slice(2,9),
      name: form.name.value.trim(),
      category: form.category.value.trim(),
      description: form.description.value.trim(),
      price: Number(form.price.value || 0),
      image,
      available: true
    });
    session.business.published = false;
    MenuFlow.save(session);
    form.reset();
    msg.textContent = 'Menu item added. Publish again.';
    paint();
  });

  document.getElementById('publishBtn').onclick = async () => {
    try {
      msg.textContent = 'Publishing website...';
      await MenuFlowAPI.publishStorefront(session.business);
      session.business.published = true;
      MenuFlow.save(session);
      msg.textContent = 'Website live: ' + liveLink();
      paint();
    } catch (err) {
      msg.textContent = 'Publish failed: ' + err.message;
    }
  };

  document.getElementById('logoutBtn').onclick = () => MenuFlow.logout();
  paint();
});
