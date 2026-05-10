/* ============================================
   SAVE APP – Entry Point
   Wires all modules and initializes the app
   ============================================ */

'use strict';

function init() {
  if (typeof loadCartFromStorage === 'function') loadCartFromStorage();
  createNavDemoBar();
  bindDelegatedEvents();
  renderCurrentScreen();
  updateNavDemoBar();

  // Keep globals for demo/debug access while rendered HTML migrates to data-action.
  Object.assign(window, {
    navigate,
    goBack,
    // Search
    toggleCategory,
    toggleQuickCategories,
    selectGender,
    toggleSize,
    selectRadius,
    selectRadiusOther,
    applyCustomRadiusFromInput,
    selectSearchLocationMode,
    setSearch,
    clearSearchQuery,
    clearPriceMax,
    removeRecentSearch,
    removeResultsFilter,
    filterProductsForResults,
    submitSearch,
    setSort,
    setResultsView,
    expandRadius,
    // Product
    openProduct,
    selectSize,
    selectColor,
    openCart,
    closeCart,
    addSelectedProductToCart,
    setFeedCardSize,
    setFeedCardColor,
    addProductToCartFromFeed,
    openQuickView,
    closeQuickView,
    dismissQuickViewSync,
    openProductFromQuickView,
    addToCartFromQuickView,
    openCartLinePickup,
    openCartLineReservationStatus,
    startReservationFlowWithCartLine,
    toggleProductDesc,
    scrollProductGalleryTo,
    showSizeRequired,
    // Store & Reservation
    selectStore,
    sendReservationRequest,
    reserveSingleStore,
    confirmReservation,
    showStoreRequired,
    copyCode,
    openOffer,
    resetAndSearch,
    // Auth
    openUserMenu,
    closeUserMenu,
    openLocationPicker,
    closeLocationPicker,
    applyLocationPicker,
    openLoginFromMenu,
    openLogoutFromMenu,
    openCreateUserFromMenu,
    openCreateUserFromLogin,
    openEditProfile,
    submitLogin,
    setLoginField,
    submitSignup,
    goSignupStep2,
    setSignupField,
    setSignupStep,
    // Utils
    startVoiceSearch,
    enableLocation,
    retryConnection,
    showToast,
  });
}

function bindDelegatedEvents() {
  document.addEventListener('click', handleDelegatedClick);
  document.addEventListener('input', handleDelegatedInput);
  document.addEventListener('change', handleDelegatedChange);
  document.addEventListener('error', handleDelegatedError, true);
}

function handleDelegatedClick(event) {
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;

  const action = actionEl.dataset.action;
  if (action === 'close-user-menu-overlay' && event.target !== actionEl) return;
  if (action === 'close-location-picker-overlay' && event.target !== actionEl) return;
  if (action === 'close-cart-overlay' && event.target !== actionEl) return;
  if (action === 'close-size-chart-overlay' && event.target !== actionEl) return;
  if (action === 'close-quick-view-overlay' && event.target !== actionEl) return;
  if (action === 'close-product-details-overlay' && event.target !== actionEl) return;
  event.preventDefault();
  const { screen, category, gender, size, radius, query, productId, color, storeId, sort, step, code, message, locationMode } = actionEl.dataset;

  const actions = {
    navigate: () => navigate(screen),
    back: () => goBack(),
    'open-user-menu': () => openUserMenu(),
    'open-location-picker': () => openLocationPicker(),
    'close-location-picker': () => closeLocationPicker(),
    'close-location-picker-overlay': () => closeLocationPicker(),
    'apply-location-picker': () => applyLocationPicker(),
    'close-user-menu': () => closeUserMenu(),
    'close-user-menu-overlay': () => closeUserMenu(),
    'open-login': () => openLoginFromMenu(),
    'open-create-user': () => openCreateUserFromMenu(),
    'open-create-user-from-login': () => openCreateUserFromLogin(),
    'open-edit-profile': () => openEditProfile(),
    'logout': () => openLogoutFromMenu(),
    'toggle-category': () => toggleCategory(category),
    'toggle-quick-categories': () => toggleQuickCategories(),
    'select-gender': () => selectGender(gender),
    'toggle-size': () => toggleSize(size),
    'select-radius': () => selectRadius(Number(radius)),
    'select-radius-other': () => selectRadiusOther(),
    'select-search-location-mode': () => selectSearchLocationMode(locationMode),
    'set-search': () => setSearch(query),
    'clear-search-query': () => clearSearchQuery(),
    'clear-price-max': () => clearPriceMax(),
    'remove-recent-search': () => removeRecentSearch(query),
    'remove-results-filter': () => removeResultsFilter(actionEl.dataset.filterType, actionEl.dataset.filterValue || ''),
    'submit-search': () => submitSearch(),
    'set-sort': () => setSort(sort),
    'set-results-view': () => setResultsView(actionEl.dataset.view),
    'expand-radius': () => expandRadius(),
    'open-product': () => openProduct(productId),
    'open-quick-view': () => openQuickView(productId),
    'close-quick-view': () => closeQuickView(),
    'close-quick-view-overlay': () => closeQuickView(),
    'close-product-overlay': () => closeProductOverlay(),
    'close-product-details-overlay': () => closeProductOverlay(),
    'open-product-from-quick-view': () => openProductFromQuickView(),
    'add-to-cart-from-quick-view': () => addToCartFromQuickView(),
    'quick-view-save': () => quickViewStartSave(),
    'open-cart': () => openCart(),
    'close-cart': () => closeCart(),
    'close-cart-overlay': () => closeCart(),
    'close-cart-and-search': () => closeCartAndGoSearch(),
    'open-cart-line-product': () => openProductFromCartLine(actionEl.dataset.cartLineId),
    'cart-line-inc': () => cartLineQtyInc(actionEl.dataset.cartLineId),
    'cart-line-dec': () => cartLineQtyDec(actionEl.dataset.cartLineId),
    'cart-line-save': () => startSaveFromCartLine(actionEl.dataset.cartLineId),
    'cart-line-view-reservation': () => openCartLineReservationStatus(actionEl.dataset.cartLineId),
    'cart-line-pickup': () => openCartLinePickup(actionEl.dataset.cartLineId),
    'remove-cart-line': () => removeCartLine(actionEl.dataset.cartLineId),
    'add-to-cart': () => addSelectedProductToCart(),
    'select-feed-size': () => setFeedCardSize(actionEl.dataset.productId, actionEl.dataset.size),
    'select-feed-color': () => setFeedCardColor(actionEl.dataset.productId, actionEl.dataset.color),
    'add-to-cart-from-feed': () => addProductToCartFromFeed(actionEl.dataset.productId),
    'toggle-feed-swatches': () => toggleFeedSwatchesExpand(actionEl.dataset.productId),
    'feed-start-save': () => startSaveFromFeedCard(actionEl.dataset.productId),
    'select-color': () => selectColor(color),
    'select-product-size': () => selectSize(size),
    'open-size-chart': () => openSizeChartOverlay(),
    'close-size-chart': () => closeSizeChartOverlay(),
    'close-size-chart-overlay': () => closeSizeChartOverlay(),
    'feed-size-rail-scroll': () => scrollFeedSizeRail(actionEl.dataset.productId, actionEl.dataset.scrollDir),
    'product-gallery-dot': () => scrollProductGalleryTo(Number(actionEl.dataset.galleryIndex)),
    'toggle-desc': () => toggleProductDesc(),
    'show-size-required': () => showSizeRequired(),
    'reservation-flow': () => startReservationFlowWithCartLine(actionEl.dataset.reservationAction),
    'select-store': () => selectStore(storeId),
    'send-reservation': () => sendReservationRequest(),
    'show-store-required': () => showStoreRequired(),
    'reserve-single-store': () => reserveSingleStore(),
    'confirm-reservation': () => confirmReservation(),
    'copy-code': () => copyCode(code),
    'open-offer': () => openOffer(actionEl.dataset.offerId),
    'reset-and-search': () => resetAndSearch(),
    'show-toast': () => showToast(message),
    'enable-location': () => enableLocation(),
    'retry-connection': () => retryConnection(),
    'submit-login': () => submitLogin(),
    'submit-signup': () => submitSignup(),
    'signup-step-2': () => goSignupStep2(),
    'set-signup-field': () => setSignupField(actionEl.dataset.field, actionEl.dataset.value),
    'set-signup-step': () => setSignupStep(Number(step)),
  };

  if (actions[action]) actions[action]();
}

function handleDelegatedInput(event) {
  const inputEl = event.target.closest('[data-field][data-scope]');
  if (!inputEl) return;

  if (inputEl.dataset.scope === 'login') {
    setLoginField(inputEl.dataset.field, inputEl.value);
  } else if (inputEl.dataset.scope === 'signup') {
    setSignupField(inputEl.dataset.field, inputEl.value);
  } else if (inputEl.dataset.scope === 'search' && inputEl.dataset.field === 'query') {
    state.searchQuery = inputEl.value;
  } else if (inputEl.dataset.scope === 'search' && inputEl.dataset.field === 'price-max') {
    state.priceMax = inputEl.value;
  }
}

function handleDelegatedChange(event) {
  const el = event.target;
  if (el instanceof HTMLSelectElement && el.id === 'results-sort-select') {
    setSort(el.value);
    return;
  }
  if (!(el instanceof HTMLInputElement)) return;
  if (el.dataset.scope === 'search-radius' && el.dataset.field === 'custom-km') {
    applyCustomRadiusFromInput();
  }
}

function handleDelegatedError(event) {
  const target = event.target;
  if (!target.matches('[data-fallback-img-type]')) return;

  target.parentNode.replaceChild(createProductPlaceholder(target.dataset.fallbackImgType), target);
}

document.addEventListener('DOMContentLoaded', init);
