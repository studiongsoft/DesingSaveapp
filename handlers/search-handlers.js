/* ============================================
   HANDLERS – Search
   ============================================ */

function toggleCategory(cat) {
  syncSearchFieldsFromForm();
  const idx = state.selectedCategories.indexOf(cat);
  if (idx > -1) {
    state.selectedCategories.splice(idx, 1);
  } else {
    state.selectedCategories.push(cat);
  }
  renderCurrentScreen();
}

function toggleQuickCategories() {
  syncSearchFieldsFromForm();
  state.quickCategoriesExpanded = !state.quickCategoriesExpanded;
  renderCurrentScreen();
}

function selectGender(g) {
  syncSearchFieldsFromForm();
  const idx = state.selectedGenders.indexOf(g);
  if (idx > -1) {
    state.selectedGenders.splice(idx, 1);
  } else {
    state.selectedGenders.push(g);
  }
  renderCurrentScreen();
}

function toggleSize(s) {
  syncSearchFieldsFromForm();
  const idx = state.selectedSizes.indexOf(s);
  if (idx > -1) {
    state.selectedSizes.splice(idx, 1);
  } else {
    state.selectedSizes.push(s);
  }
  renderCurrentScreen();
}

function selectRadius(r) {
  syncSearchFieldsFromForm();
  const n = Number(r);
  state.radiusKm = Math.min(RADIUS_KM_MAX, Math.max(RADIUS_KM_MIN, n));
  renderCurrentScreen();
  refreshLocationPickerIfOpen();
}

function selectRadiusOther() {
  syncSearchFieldsFromForm();
  const km = Number(state.radiusKm);
  if (!isCustomSearchRadius(km)) {
    state.radiusKm = 15;
  }
  renderCurrentScreen();
  refreshLocationPickerIfOpen();
  setTimeout(() => {
    const inp = document.getElementById('search-radius-custom-input-picker')
      || document.getElementById('search-radius-custom-input');
    if (inp) {
      inp.focus();
      inp.select();
    }
  }, 50);
}

/**
 * Sync custom km from input, clamp, re-render (used on change / blur).
 */
function applyCustomRadiusFromInput() {
  const el = document.getElementById('search-radius-custom-input-picker')
    || document.getElementById('search-radius-custom-input');
  if (!el || el.dataset.field !== 'custom-km') return;
  syncSearchFieldsFromForm();
  renderCurrentScreen();
  refreshLocationPickerIfOpen();
}

function selectSearchLocationMode(mode) {
  syncSearchFieldsFromForm();
  state.searchLocationMode = mode === 'address' ? 'address' : 'current';
  renderCurrentScreen();
  refreshLocationPickerIfOpen();

  if (state.searchLocationMode === 'address') {
    setTimeout(() => {
      const addressInput = document.getElementById('search-address-input');
      const pickerInput = document.getElementById('location-picker-address-input');
      if (addressInput) addressInput.focus();
      else if (pickerInput) pickerInput.focus();
    }, 50);
  }
}

function syncSearchFieldsFromForm() {
  const inp = document.getElementById('search-query-input');
  const priceMax = document.getElementById('price-max');
  const addressInput = document.getElementById('search-address-input');
  const pickerAddr = document.getElementById('location-picker-address-input');

  if (inp) state.searchQuery = inp.value.trim();
  if (priceMax) state.priceMax = priceMax.value;
  if (addressInput) state.searchAddress = addressInput.value.trim();
  if (pickerAddr) state.searchAddress = pickerAddr.value.trim();

  const radCustom = document.getElementById('search-radius-custom-input-picker')
    || document.getElementById('search-radius-custom-input');
  if (radCustom && radCustom.dataset.field === 'custom-km') {
    const v = parseInt(radCustom.value, 10);
    if (!Number.isNaN(v)) {
      state.radiusKm = Math.min(RADIUS_KM_MAX, Math.max(RADIUS_KM_MIN, v));
    }
  }
}

function clearSearchQuery() {
  syncSearchFieldsFromForm();
  state.searchQuery = '';
  renderCurrentScreen();
}

function clearPriceMax() {
  syncSearchFieldsFromForm();
  state.priceMax = '';
  renderCurrentScreen();
}

function removeRecentSearch(query) {
  syncSearchFieldsFromForm();
  state.recentSearches = state.recentSearches.filter(q => q !== query);
  renderCurrentScreen();
}

/**
 * Products shown on Results from current search / filter state (demo: no geo filter on items).
 */
function filterProductsForResults() {
  let list = PRODUCTS.slice();
  const q = (state.searchQuery || '').trim().toLowerCase();
  if (q) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      (p.category && p.category.toLowerCase().includes(q)),
    );
  }
  if (state.selectedCategories.length) {
    list = list.filter(p => state.selectedCategories.includes(p.category));
  }
  if (state.selectedGenders.length) {
    list = list.filter(p => state.selectedGenders.includes(p.gender));
  }
  if (state.selectedSizes.length) {
    list = list.filter(p => p.sizes.some(s => state.selectedSizes.includes(s)));
  }
  const maxRaw = String(state.priceMax ?? '').trim();
  const maxP = parseFloat(maxRaw);
  if (maxRaw !== '' && !Number.isNaN(maxP)) {
    list = list.filter(p => p.price <= maxP);
  }
  return list;
}

/**
 * Remove one active filter from the Results chips bar and refresh the list.
 * @param {'query'|'category'|'gender'|'size'|'location'} filterType
 * @param {string} [filterValue] category name, gender, size — omit for query/location
 */
function removeResultsFilter(filterType, filterValue) {
  syncSearchFieldsFromForm();
  switch (filterType) {
    case 'query':
      state.searchQuery = '';
      break;
    case 'category':
      state.selectedCategories = state.selectedCategories.filter(c => c !== filterValue);
      break;
    case 'gender':
      state.selectedGenders = state.selectedGenders.filter(x => x !== filterValue);
      break;
    case 'size':
      state.selectedSizes = state.selectedSizes.filter(s => s !== filterValue);
      break;
    case 'location':
      state.searchLocationMode = 'current';
      state.searchAddress = '';
      break;
    default:
      return;
  }
  renderCurrentScreen();
}

function setSearch(q) {
  syncSearchFieldsFromForm();
  state.searchQuery = q;
  renderCurrentScreen();
  setTimeout(() => {
    const inp = document.getElementById('search-query-input');
    if (inp) inp.value = q;
  }, 50);
}

function submitSearch() {
  syncSearchFieldsFromForm();

  if (!state.searchQuery && state.selectedCategories.length === 0) {
    const msg = document.getElementById('search-validation-msg');
    if (msg) {
      msg.style.display = 'block';
      setTimeout(() => msg && (msg.style.display = 'none'), 3000);
    }
    return;
  }

  if (state.searchLocationMode === 'address' && !state.searchAddress) {
    const msg = document.getElementById('search-validation-msg');
    if (msg) {
      msg.textContent = 'Enter an address or choose My location';
      msg.style.display = 'block';
      setTimeout(() => msg && (msg.style.display = 'none'), 3000);
    }
    return;
  }

  // Show loading state
  const btn = document.getElementById('search-submit-btn');
  if (btn) {
    btn.classList.add('btn-loading');
    btn.textContent = 'Searching...';
  }

  setTimeout(() => {
    navigate('results');
  }, 800);
}

function setSort(sortType) {
  if (!['best', 'closest', 'price'].includes(sortType)) return;
  state.resultsSort = sortType;
  renderCurrentScreen();
}

function setResultsView(view) {
  state.resultsViewMode = view === 'grid' ? 'grid' : 'list';
  renderCurrentScreen();
}

function expandRadius() {
  state.radiusKm = Math.min(state.radiusKm + 5, 50);
  showToast(`Search radius expanded to ${state.radiusKm} km`);
  navigate('results');
}
