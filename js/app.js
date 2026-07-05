const APP = {
  STORAGE_KEYS: { users: 'mov_users', current: 'mov_current', favorites: 'mov_favorites', ratings: 'mov_ratings' },
  getUsers() { return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.users) || '[]'); },
  setUsers(u) { localStorage.setItem(this.STORAGE_KEYS.users, JSON.stringify(u)); },
  getCurrent() { return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.current) || 'null'); },
  setCurrent(c) { localStorage.setItem(this.STORAGE_KEYS.current, JSON.stringify(c)); },
  getFavorites(userId) { const all = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.favorites) || '{}'); return all[userId] || []; },
  setFavorites(userId, favs) { const all = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.favorites) || '{}'); all[userId] = favs; localStorage.setItem(this.STORAGE_KEYS.favorites, JSON.stringify(all)); },
  toggleFavorite(userId, movieId) {
    let favs = this.getFavorites(userId);
    if (favs.includes(movieId)) { favs = favs.filter(f => f !== movieId); } else { favs.push(movieId); }
    this.setFavorites(userId, favs);
    return favs;
  },
  generateId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },
  formatDate(d) { const dt = new Date(d); return dt.toLocaleDateString() + ' ' + dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); },
  requireAuth() { const cur = this.getCurrent(); if (!cur) { window.location.href = 'login.html'; return false; } this.renderNav(cur); return true; },
  requireAdmin() { const cur = this.getCurrent(); if (!cur || cur.role !== 'admin') { window.location.href = 'login.html'; return false; } this.renderNav(cur); return true; },
  logout() { this.setCurrent(null); window.location.href = 'login.html'; },
  renderNav(cur) {
    const links = document.getElementById('navLinks');
    const menu = document.getElementById('userMenu');
    if (links) { links.innerHTML = `<a href="index.html">Home</a><a href="movies.html">Browse</a><a href="dashboard.html">Dashboard</a>`; if (cur && cur.role === 'admin') links.innerHTML += `<a href="admin.html">Admin</a>`; }
    if (menu && cur) { menu.innerHTML = `<span style="color:#8b949e;margin-right:8px;">${cur.role === 'admin' ? '&#x1F6E1;&#xFE0F;' : '&#x1F3AC;'} ${cur.username}</span><button class="btn btn-sm btn-outline" onclick="APP.logout()">Logout</button>`; }
  }
};
document.addEventListener('DOMContentLoaded', () => {
  const cur = APP.getCurrent();
  const loginLink = document.getElementById('loginLink');
  if (loginLink) loginLink.style.display = cur ? 'none' : 'inline';
  if (cur) APP.renderNav(cur);
  if (document.getElementById('userMenu') && cur) APP.renderNav(cur);
});
