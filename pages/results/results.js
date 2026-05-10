/* ============================================
   SCREEN – Search Results
   ============================================ */

function renderResults() {
  const locationLabel = state.searchLocationMode === 'address' && state.searchAddress
    ? `${state.searchAddress} · ${state.radiusKm} km radius`
    : `My location · ${state.radiusKm} km radius`;

  const chips = [];
  if (state.searchQuery.trim()) {
    chips.push({ type: 'query', label: `"${state.searchQuery}"` });
  }
  state.selectedCategories.forEach(cat => {
    chips.push({ type: 'category', label: cat, filterValue: cat });
  });
  state.selectedGenders.forEach(g => {
    chips.push({ type: 'gender', label: g, filterValue: g });
  });
  state.selectedSizes.forEach(s => {
    chips.push({ type: 'size', label: `Size ${s}`, filterValue: s });
  });
  chips.push({ type: 'location', label: locationLabel });

  const chipsRowHtml = chips.map(chip => {
    const labelSafe = escapeHtml(chip.label);
    const valueAttr = chip.filterValue != null && String(chip.filterValue) !== ''
      ? ` data-filter-value="${escapeHtml(String(chip.filterValue))}"`
      : '';
    return `
        <div class="chip chip--filter filter-active results-filter-chip" role="listitem">
          ${labelSafe}
          <button type="button" class="chip-remove" data-action="remove-results-filter" data-filter-type="${chip.type}"${valueAttr} aria-label="Remove filter ${labelSafe}">✕</button>
        </div>`;
  }).join('');

  let filtered = filterProductsForResults();
  const sortMode = state.resultsSort || 'best';
  if (sortMode === 'price') {
    filtered = filtered.slice().sort((a, b) => a.price - b.price);
  } else if (sortMode === 'closest') {
    filtered = filtered.slice().sort(
      (a, b) => nearestDistToMeters(a.nearestDist) - nearestDistToMeters(b.nearestDist),
    );
  }
  const exactProducts = filtered.filter(p => p.matchType === 'exact');
  const similarProducts = filtered.filter(p => p.matchType === 'similar');
  const isGrid = state.resultsViewMode === 'grid';
  const feedMod = isGrid ? ' product-feed--grid' : '';

  const sortVal = state.resultsSort || 'best';
  const sortOptions = [
    { value: 'best', label: 'Best match' },
    { value: 'closest', label: 'Closest' },
    { value: 'price', label: 'Price ↑' },
  ];
  const currentSortLabel = (sortOptions.find(opt => opt.value === sortVal) || sortOptions[0]).label;

  const iconList = '<span class="results-toolbar__view-icon results-toolbar__view-icon--list" aria-hidden="true"></span>';
  const iconGrid = '<span class="results-toolbar__view-icon results-toolbar__view-icon--grid" aria-hidden="true"></span>';
  const chevronDown = `<svg class="results-toolbar__chevron" width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1 1l3 3 3-3" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const filterIcon = icons.filter;

  const listHtml = !filtered.length
    ? `
    <div class="section-block">
      ${renderEmptyState({
        icon: '<img class="app-icon" src="assets/icons/vuesax/linear/Property 1=Search.svg" alt="" aria-hidden="true">',
        title: 'No items match',
        subtitle: 'Try removing a filter or edit your search.',
        className: 'empty-state-offset empty-state-icon-original-size',
        actions: [
          { className: 'btn btn-primary', attrs: { 'data-action': 'navigate', 'data-screen': 'search' }, ariaLabel: 'Edit search', label: 'Edit search' },
        ],
      })}
    </div>`
    : `
    <!-- Exact matches -->
    <div class="section-block">
      <p class="filter-label">Exact matches</p>
    </div>
    <div class="product-feed${feedMod}" role="list" aria-label="Exact matching products">
      ${exactProducts.map(p => renderProductCard(p)).join('')}
    </div>

    <!-- Similar items -->
    <div class="section-block section-block--bordered">
      <p class="filter-label">Similar items</p>
    </div>
    <div class="product-feed${feedMod}" role="list" aria-label="Similar products">
      ${similarProducts.map(p => renderProductCard(p)).join('')}
    </div>`;

  return `
  ${headerHTML(true)}

  <div class="results-top-panel">
  <!-- Query bar -->
  <div class="query-bar results-query-bar">
    <div class="query-info">
      <span class="query-count">${filtered.length} items found within ${state.radiusKm} km</span>
      <div class="query-info-actions">
        <button type="button" class="query-filter" data-action="navigate" data-screen="search" aria-label="Edit filters" title="Filters">
          ${filterIcon}
        </button>
      </div>
    </div>
    <div class="chips-row" role="list" aria-label="Active filters">
      ${chipsRowHtml}
    </div>
  </div>

  <!-- Sort + view (toolbar) — English only; filter chips live in query bar + Edit search -->
  <div class="results-toolbar results-toolbar--figma" lang="en" translate="no">
    <div class="results-toolbar__sort">
      <details class="results-sort-dropdown">
        <summary class="results-toolbar__sort-box" aria-label="Sort results by">
          <span class="results-toolbar__sort-select">${currentSortLabel}</span>
          ${chevronDown}
        </summary>
        <div class="results-sort-dropdown__menu" role="listbox" aria-label="Sort results by">
          ${sortOptions.map(opt => `
            <button type="button"
              class="results-sort-dropdown__option${opt.value === sortVal ? ' results-sort-dropdown__option--active' : ''}"
              data-action="set-sort"
              data-sort="${opt.value}"
              role="option"
              aria-selected="${opt.value === sortVal}">
              ${opt.label}
            </button>
          `).join('')}
        </div>
      </details>
    </div>

    <div class="results-toolbar__view" role="group" aria-label="Results layout">
      <button type="button"
        class="results-toolbar__view-btn${!isGrid ? ' results-toolbar__view-btn--active' : ''}"
        data-action="set-results-view"
        data-view="list"
        aria-pressed="${!isGrid}"
        aria-label="List view">
        ${iconList}
      </button>
      <button type="button"
        class="results-toolbar__view-btn${isGrid ? ' results-toolbar__view-btn--active' : ''}"
        data-action="set-results-view"
        data-view="grid"
        aria-pressed="${isGrid}"
        aria-label="Grid view">
        ${iconGrid}
      </button>
    </div>
  </div>
  </div>

  <div class="screen-content">
    ${listHtml}
    <div class="gap-spacer"></div>
  </div>`;
}
