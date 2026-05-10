/* ============================================
   SCREEN – Search
   ============================================ */

function renderSearch() {
  const quickCategories = [
    { label: 'Dresses', icon: 'dress' },
    { label: 'Tops', icon: 'top' },
    { label: 'Shoes', icon: 'shoes' },
    { label: 'Bags', icon: 'bag' },
    { label: 'Jackets', icon: 'jacket' },
    { label: 'Skirts', icon: 'skirt' },
    { label: 'Jeans', icon: 'jeans' },
    { label: 'Accessories', icon: 'accessories' },
  ];
  const visibleQuickCategories = state.quickCategoriesExpanded
    ? quickCategories
    : quickCategories.slice(0, 4);
  const locationMode = state.searchLocationMode || 'current';
  const escapedSearchAddress = escapeHtml(state.searchAddress || '');
  const locationSummary = locationMode === 'address'
    ? `${state.searchAddress || 'Address'} · ${state.radiusKm} km radius`
    : `Around my location · ${state.radiusKm} km radius`;

  return `
  ${headerHTML(false)}
  <div class="screen-content search-page">

    <div class="search-page__container">

      <div class="search-wrap search-page__search-wrap input-card input-card--line auth-line-field${state.searchQuery.trim() ? ' search-wrap--has-clear' : ''}">
        <div class="auth-line-field__control search-line-field__control">
          <span class="search-icon-left" aria-hidden="true">
            <svg class="app-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" focusable="false">
              <circle cx="11" cy="11" r="6.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M15.75 15.75 20 20" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        <input
          type="text"
          class="search-input input-card__input"
          id="search-query-input"
          placeholder="search for items at nearby sores."
          value="${escapeHtml(state.searchQuery)}"
          data-scope="search"
          data-field="query"
          aria-label="Search for an item"
          autocomplete="off"
        >
        ${state.searchQuery.trim() ? `
        <button type="button" class="search-clear-btn field-clear-btn" data-action="clear-search-query" aria-label="Clear search text">×</button>
        ` : ''}
        </div>
      </div>

      <section class="search-page__filters" aria-label="Quick categories">
        <p class="filter-label">Quick categories</p>
        <div class="search-page__chips" id="quick-categories" role="group" aria-label="Category filters">
      ${visibleQuickCategories.map(c => renderFilterChip({
        label: c.label,
        value: c.label,
        active: state.selectedCategories.includes(c.label),
        action: 'toggle-category',
        dataName: 'category',
        role: '',
        ariaChecked: null,
        ariaPressed: state.selectedCategories.includes(c.label),
        className: 'search-category-chip',
      })).join('')}
        </div>
        <button
          class="quick-categories-toggle"
          data-action="toggle-quick-categories"
          aria-expanded="${state.quickCategoriesExpanded}">
          ${state.quickCategoriesExpanded ? 'Show less' : 'Show more'}
        </button>
      </section>
    </div>

    <!-- Filters Section -->
    <div class="filter-section">

      ${renderFilterGroup({
        label: 'Gender',
        optionsHtml: renderChipOptions({
          options: ['Women', 'Men', 'Kids', 'Unisex'],
          isActive: value => state.selectedGenders.includes(value),
          action: 'select-gender',
          dataName: 'gender',
        }),
      })}

      ${renderFilterGroup({
        label: 'Size',
        optionsHtml: renderChipOptions({
          options: ['XS','S','M','L','XL','2XL'],
          isActive: value => state.selectedSizes.includes(value),
          action: 'toggle-size',
          dataName: 'size',
          getLabel: value => value,
        }),
      })}

      <div class="filter-group">
        <p class="filter-label">Max price</p>
        <div class="price-range price-range--single">
          <div class="price-input-wrap input-card input-card--line auth-line-field${String(state.priceMax).trim() ? ' price-input-wrap--has-clear' : ''}">
            <div class="auth-line-field__control price-line-field__control">
            <input type="number" class="price-input input-card__input" id="price-max" placeholder="Max $" value="${state.priceMax}" data-scope="search" data-field="price-max" aria-label="Maximum price" min="0" step="1">
            ${String(state.priceMax).trim() ? `
            <button type="button" class="price-clear-btn field-clear-btn" data-action="clear-price-max" aria-label="Clear maximum price">×</button>
            ` : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="filter-group">
        <p class="filter-label">Location</p>
        <div class="filter-options search-location-mode" role="radiogroup" aria-label="Search location">
          ${renderFilterChip({
            label: 'My location',
            value: 'current',
            active: locationMode === 'current',
            action: 'select-search-location-mode',
            dataName: 'location-mode',
            role: 'radio',
            ariaChecked: locationMode === 'current',
          })}
          ${renderFilterChip({
            label: 'Address',
            value: 'address',
            active: locationMode === 'address',
            action: 'select-search-location-mode',
            dataName: 'location-mode',
            role: 'radio',
            ariaChecked: locationMode === 'address',
          })}
        </div>

        <label class="search-address-card${locationMode === 'address' ? '' : ' search-address-card--disabled'}">
          <input
            type="text"
            class="search-address-card__input"
            id="search-address-input"
            placeholder="Kfar Saba"
            value="${escapedSearchAddress}"
            aria-label="Address or city"
            autocomplete="street-address"
            ${locationMode === 'address' ? '' : 'disabled'}
          >
        </label>
        <p class="search-location-summary">${escapeHtml(locationSummary)}</p>
      </div>

      ${renderFilterGroup({
        label: 'Search radius',
        optionsHtml: `<div class="filter-wrap search-radius-row">${renderSearchRadiusRowInnerHTML({ inputId: 'search-radius-custom-input' })}</div>`,
      })}
    </div>

    <div class="gap-spacer"></div>
  </div>

  <!-- Bottom action bar -->
  ${renderBottomBar([
    {
      id: 'search-submit-btn',
      className: 'btn btn-primary button button--primary button--lg button--block',
      attrs: { 'data-action': 'submit-search' },
      ariaLabel: 'Search nearby',
      label: 'Search nearby',
    },
  ], {
    footer: `<p id="search-validation-msg" class="validation-message" role="alert">
      Enter a product or choose a category
    </p>`,
  })}`;
}
