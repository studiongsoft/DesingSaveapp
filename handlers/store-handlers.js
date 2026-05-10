/* ============================================
   HANDLERS – Store & Reservation
   ============================================ */

/**
 * Gate the reservation flow behind auth.
 * If the user is not registered, redirect to signup first.
 * After signup, the action ('chooseStore' | 'singleStore') will be resumed.
 * @param {'chooseStore'|'singleStore'} action
 */
function startReservationFlow(action) {
  state.reservationCartLineId = state.activeCartLineId || null;

  if (!state.isRegistered) {
    state.pendingReservationAction = action;
    state.authReturnScreen = state.currentScreen;
    navigate('signup');
    return;
  }
  // Already registered – proceed immediately
  if (action === 'singleStore') {
    reserveSingleStore();
  } else {
    navigate('chooseStore');
  }
}

function selectStore(storeId) {
  state.selectedStore = STORE_LIST.find(s => s.id === storeId);

  if (state.reservationCartLineId && state.selectedStore) {
    patchCartLineReservation(state.reservationCartLineId, {
      storeId: state.selectedStore.id,
      reservationStatus: 'store_selected',
    });
  }

  if (typeof refreshCartDrawerIfOpen === 'function') refreshCartDrawerIfOpen();

  // Update all store cards visual state
  STORE_LIST.forEach(s => {
    const card = document.getElementById(`store-card-${s.id}`);
    if (card) {
      card.className = `store-card${s.id === storeId ? ' selected' : ''}${!s.open && s.stock === 'unavailable' ? ' unavailable' : ''}`;
      card.setAttribute('aria-selected', s.id === storeId);
    }
  });

  // Update CTA
  const cta = document.getElementById('send-reservation-btn');
  if (cta && state.selectedStore) {
    cta.className = 'btn btn-primary';
    cta.textContent = 'SAVE';
    cta.setAttribute('data-action', 'send-reservation');
    cta.setAttribute('aria-label', `Send reservation request to ${state.selectedStore.name}`);
    cta.removeAttribute('aria-disabled');
    cta.onclick = null;
  }
}

function sendReservationRequest() {
  if (!state.selectedStore) {
    showToast('Please select a store first');
    return;
  }

  const btn = document.getElementById('send-reservation-btn');
  if (btn) {
    btn.classList.add('btn-loading');
    btn.textContent = 'Sending request...';
  }

  state.reservationStatus = 'request_sent';

  if (state.reservationCartLineId) {
    patchCartLineReservation(state.reservationCartLineId, {
      storeId: state.selectedStore?.id || null,
      reservationStatus: 'pending',
    });
  }

  if (typeof refreshCartDrawerIfOpen === 'function') refreshCartDrawerIfOpen();

  setTimeout(() => {
    navigate('pending');
  }, 1000);
}

function reserveSingleStore() {
  const p = state.selectedProduct;
  if (!p) return;
  state.selectedStore = STORE_LIST.find(s => s.chain.toLowerCase() === p.brand.toLowerCase()) || STORE_LIST[0];
  sendReservationRequest();
}

function confirmReservation() {
  state.reservationStatus = 'confirmed';
  state.reservationExpiry = getExpiryTime();
  state.pickupCode = 'R-' + Math.floor(1000 + Math.random() * 9000);

  if (state.reservationCartLineId) {
    patchCartLineReservation(state.reservationCartLineId, {
      reservationStatus: 'confirmed',
      pickupCode: state.pickupCode,
      reservationExpiry: state.reservationExpiry,
      storeId: state.selectedStore?.id || null,
    });
  }

  if (typeof refreshCartDrawerIfOpen === 'function') refreshCartDrawerIfOpen();

  navigate('confirmed');
}

function showStoreRequired() {
  showToast('Select a store to continue');
}

function copyCode(code) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).then(() => {
      showToast('Code copied to clipboard');
    });
  } else {
    showToast('Code copied: ' + code);
  }
}

function openOffer(offerId) {
  showToast('Opening offer details...');
}

function resetAndSearch() {
  state.searchQuery = '';
  state.selectedCategories = [];
  state.selectedGenders = [];
  state.selectedSizes = [];
  state.selectedSize = '';
  state.reservationStatus = 'not_started';
  navigate('search');
}
