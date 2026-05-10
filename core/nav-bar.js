/* ============================================
   CORE – Navigation Demo Bar
   ============================================ */

const SCREEN_LABELS = {
  search: { icon: 'search', label: 'Search' },
  results: { icon: 'receipt', label: 'Results' },
  cart: { icon: 'cart', label: 'Cart' },
  login: { icon: 'user', label: 'Login' },
  signup: { icon: 'createUser', label: 'Sign Up' },
  productDetails: { icon: 'tag', label: 'Product' },
  chooseStore: { icon: 'store', label: 'Store' },
  pending: { icon: 'pending', label: 'Pending' },
  confirmed: { icon: 'confirmed', label: 'Confirmed' },
  pickup: { icon: 'copy', label: 'Pickup' },
  rejected: { icon: 'rejected', label: 'Rejected' },
  expired: { icon: 'expired', label: 'Expired' },
  noResults: { icon: 'exclamation', label: 'No Results' },
  locationDenied: { icon: 'locationDenied', label: 'No Location' },
  offline: { icon: 'exclamation', label: 'Offline' },
};

function createNavDemoBar() {
  const container = document.createElement('div');
  container.className = 'nav-demo-container';

  const label = document.createElement('div');
  label.className = 'nav-demo-label';
  label.textContent = '— Demo: Navigate screens —';
  container.appendChild(label);

  const bar = document.createElement('div');
  bar.className = 'nav-demo-bar';
  bar.id = 'nav-demo-bar';
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Screen navigation demo');

  Object.entries(SCREEN_LABELS).forEach(([key, item]) => {
    const btn = document.createElement('button');
    btn.className = 'nav-demo-btn';
    btn.id = `nav-${key}`;
    const iconClass = key === 'search'
      ? 'app-icon nav-demo-icon nav-demo-icon--search'
      : 'app-icon nav-demo-icon';
    btn.innerHTML = `${renderIcon(item.icon, iconClass)} ${item.label}`;
    btn.setAttribute('aria-label', `Go to ${item.label} screen`);
    btn.onclick = () => navigate(key);
    bar.appendChild(btn);
  });

  container.appendChild(bar);

  // Append AFTER phone frame in #app, not inside it
  app.appendChild(container);
}

function updateNavDemoBar() {
  document.querySelectorAll('.nav-demo-btn').forEach(btn => {
    btn.classList.toggle('active-screen', btn.id === `nav-${state.currentScreen}`);
  });
}
