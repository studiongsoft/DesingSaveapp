/* ============================================
   CORE – Screen Renderer
   ============================================ */

// ── SCREEN REGISTRY ───────────────────────────────────────────────────────────

const SCREENS = {
  search: renderSearch,
  results: renderResults,
  cart: renderCartScreen,
  login: renderLogin,
  signup: renderSignup,
  productDetails: renderProductDetails,
  chooseStore: renderChooseStore,
  pending: renderPending,
  confirmed: renderConfirmed,
  pickup: renderPickup,
  rejected: renderRejected,
  expired: renderExpired,
  noResults: renderNoResults,
  locationDenied: renderLocationDenied,
  offline: renderOffline,
};

// ── PHONE FRAME ───────────────────────────────────────────────────────────────

const app = document.getElementById('app');

function createPhoneFrame() {
  const frame = document.createElement('div');
  frame.className = 'phone-frame';
  frame.id = 'phone-frame';
  app.appendChild(frame);
  return frame;
}

let phoneFrame = createPhoneFrame();

// ── RENDER ENGINE ─────────────────────────────────────────────────────────────

function renderCurrentScreen(isBack = false) {
  const renderFn = SCREENS[state.currentScreen];
  if (!renderFn) return;

  const sameScreenNodes = [...phoneFrame.querySelectorAll(`.screen[data-screen="${state.currentScreen}"]`)];
  const latestSameScreen = sameScreenNodes[sameScreenNodes.length - 1];

  // Re-render content in place when staying on the same screen.
  // This avoids transition animations for local UI changes (filters, selections, etc).
  if (latestSameScreen && !isBack) {
    latestSameScreen.innerHTML = renderFn();
    // Keep only one instance of this screen to prevent stacked duplicates.
    sameScreenNodes.slice(0, -1).forEach(s => s.remove());
    if (typeof setupProductHeroGallery === 'function') {
      requestAnimationFrame(() => setupProductHeroGallery());
    }
    return;
  }

  // Build new screen
  const screen = document.createElement('div');
  screen.className = 'screen';
  screen.setAttribute('data-screen', state.currentScreen);
  screen.innerHTML = renderFn();

  // Append to phone frame
  phoneFrame.appendChild(screen);

  // Remove all previous screens after animation
  const oldScreens = [...phoneFrame.querySelectorAll('.screen')].filter(s => s !== screen);
  oldScreens.forEach(s => {
    if (isBack) {
      s.classList.remove('active');
      s.classList.remove('prev');
    } else {
      s.classList.add('prev');
    }
    setTimeout(() => s.remove(), 420);
  });

  // Trigger active state
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      screen.classList.add('active');
    });
  });

  // Countdown should run only on confirmed screen.
  if (state.currentScreen === 'confirmed') {
    startCountdown();
  } else if (typeof stopCountdown === 'function') {
    stopCountdown();
  }
  if (typeof setupProductHeroGallery === 'function') {
    requestAnimationFrame(() => setupProductHeroGallery());
  }
}
