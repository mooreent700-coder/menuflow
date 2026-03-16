window.MenuFlow = {
  key: 'menuflow_owner_session',
  load() {
    try { return JSON.parse(localStorage.getItem(this.key) || 'null'); } catch { return null; }
  },
  save(data) { localStorage.setItem(this.key, JSON.stringify(data)); },
  logout() { localStorage.removeItem(this.key); location.href = '/login.html'; },
  slugify(text='') {
    return text.toLowerCase().trim().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-');
  },
  async fileToDataUrl(file) {
    return await new Promise((resolve,reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
};
