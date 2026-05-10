/* ============================================
   SCREEN – No connection / offline
   (layout mirrors Location Denied)
   ============================================ */

function renderOffline() {
  return `
  ${headerHTML(false)}
  <div class="screen-content offline-screen">
    ${renderStatusHero({
      variant: 'status-icon-offline',
      icon: icons.exclamation,
      title: 'No connection',
      subtitle: 'Save needs an internet connection to search items, load stores, and complete holds. Check your Wi‑Fi or mobile data and try again.',
    })}

    <div class="location-benefits-wrap animate-in animate-in-delay-1">
      <div class="location-benefits-card">
        ${[
          'Turn on Wi‑Fi or cellular data',
          'Move to an area with better signal',
          'Your cart and account sync when you’re back online',
        ].map(b => `
          <div class="location-benefit-row">
            <div class="location-benefit-icon">
              ${renderIcon('check', 'app-icon location-benefit-check-icon')}
            </div>
            <span class="location-benefit-text">${b}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="gap-spacer"></div>
  </div>

  ${renderBottomBar([
    {
      id: 'retry-connection-btn',
      className: 'btn btn-primary',
      attrs: { 'data-action': 'retry-connection' },
      ariaLabel: 'Try again',
      label: 'Try again',
    },
    {
      id: 'offline-back-search-btn',
      className: 'btn btn-secondary button button--secondary button--lg button--block',
      attrs: { 'data-action': 'navigate', 'data-screen': 'search' },
      ariaLabel: 'Back to search',
      label: 'Back to search',
    },
  ], { animate: 'animate-in' })}`;
}
