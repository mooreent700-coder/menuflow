document.addEventListener('DOMContentLoaded', () => {
  const session = MenuFlow.load();
  if (!session) return location.href = '/login.html';

  const ownerName = document.getElementById('ownerName');
  const businessName = document.getElementById('businessName');
  const businessSlug = document.getElementById('businessSlug');
  const heroTitle = document.getElementById('heroTitle');
  const heroSubtitle = document.getElementById('heroSubtitle');
  const heroPreview = document.getElementById('heroPreview');
  const heroPreviewTitle = document.getElementById('heroPreviewTitle');
  const heroPreviewSubtitle = document.getElementById('heroPreviewSubtitle');
  const publishMsg = document.getElementById('publishMsg');

  function liveLink() { return location.origin + '/shop/' + session.business.slug; }

  function paint() {
    ownerName.textContent = session.ownerName;
    document.getElementById('bizNameText').textContent = session.business.name;
    document.getElementById('bizSlugText').textContent = session.business.slug;
    document.getElementById('siteLinkText').textContent = session.business.published ? liveLink() : 'Website not live yet. Save/publish first.';
    document.getElementById('openSiteBtn').href = session.business.published ? liveLink() : '#';
    businessName.value = session.business.name || '';
    businessSlug.value = session.business.slug || '';
    heroTitle.value = session.business.heroTitle || '';
    heroSubtitle.value = session.business.heroSubtitle || '';
    heroPreview.src = session.business.heroImage || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop';
    heroPreviewTitle.textContent = session.business.heroTitle || session.business.name;
    heroPreviewSubtitle.textContent = session.business.heroSubtitle || '';
  }

  businessSlug.addEventListener('input', () => businessSlug.value = MenuFlow.slugify(businessSlug.value));

  document.getElementById('saveStorefrontBtn').onclick = async () => {
    const file = document.getElementById('heroFile').files[0];
    if (file) session.business.heroImage = await MenuFlow.fileToDataUrl(file);
    session.business.name = businessName.value.trim();
    session.business.slug = MenuFlow.slugify(businessSlug.value.trim());
    session.business.heroTitle = heroTitle.value.trim();
    session.business.heroSubtitle = heroSubtitle.value.trim();
    session.business.published = false;
    MenuFlow.save(session);
    paint();
    publishMsg.textContent = 'Storefront saved. Click Publish Now.';
  };

  document.getElementById('publishBtn').onclick = async () => {
    try {
      publishMsg.textContent = 'Publishing website...';
      await MenuFlowAPI.publishStorefront(session.business);
      session.business.published = true;
      MenuFlow.save(session);
      paint();
      publishMsg.textContent = 'Website live: ' + liveLink();
    } catch (err) {
      publishMsg.textContent = 'Publish failed: ' + err.message;
    }
  };

  document.getElementById('copyLinkBtn').onclick = async () => {
    if (!session.business.published) return publishMsg.textContent = 'Publish the website first.';
    await navigator.clipboard.writeText(liveLink());
    publishMsg.textContent = 'Website link copied.';
  };

  document.getElementById('logoutBtn').onclick = () => MenuFlow.logout();
  paint();
});
