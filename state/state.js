/* ============================================
   STATE – App State
   ============================================ */

const state = {
  currentScreen: 'search',
  previousScreens: [],
  searchQuery: '',
  selectedCategories: [],
  quickCategoriesExpanded: false,
  selectedGenders: [],
  selectedSizes: [],
  selectedColors: [],
  priceMax: '',
  /** Demo recent searches (edit list via remove from UI). */
  recentSearches: ['Black midi dress', 'Nike sneakers', 'Leather tote bag'],
  searchLocationMode: 'current', // current | address
  searchAddress: '',
  /** Shown in header when using device / “near me” (no custom address). */
  currentLocationLabel: 'Tel Aviv',
  radiusKm: 5,
  selectedProduct: null,
  selectedSize: '',
  selectedColor: '',
  selectedStore: null,
  reservationStatus: 'not_started', // not_started | store_selected | request_sent | pending | confirmed | rejected | expired | collected
  reservationExpiry: null,
  pickupCode: null,
  /** Cart line currently tied to reservation flow (SAVE from cart), or null */
  reservationCartLineId: null,
  isRegistered: false,
  userProfile: null,
  authReturnScreen: 'search',
  /** Line items: { lineId, productId, size, color } */
  cart: [],
  /** When set, product detail "Add to cart" updates this line instead of appending. */
  activeCartLineId: null,
  /** Results feed: productId → { size, color } for quick add-to-cart */
  feedSelections: {},
  /** Results feed: expanded color rows per product (see product card "+" control) */
  feedSwatchesExpanded: {},
  /** Results quick-view sheet: product id or null */
  quickViewProductId: null,
  /** Full product details bottom sheet: product id or null */
  productOverlayProductId: null,
  /** Results screen: 'list' | 'grid' (2 columns) */
  resultsViewMode: 'list',
  /** Results: 'best' | 'closest' | 'price' */
  resultsSort: 'best',
  pendingReservationAction: null, // null | 'chooseStore' | 'singleStore'
  signupStep: 1,
  signupDraft: {
    email: '',
    phone: '',
    password: '',
    gender: '',
    age: '',
  },
  loginDraft: {
    email: '',
    password: '',
  },
};
