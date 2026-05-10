/* ============================================
   HANDLERS – Utility / Misc
   ============================================ */

function startVoiceSearch() {
  showToast('🎙️ Voice search activated');
}

function retryConnection() {
  const online = typeof navigator !== 'undefined' && navigator.onLine;
  if (online) {
    showToast('You’re back online');
    navigate('search');
    return;
  }
  showToast('Still offline — check Wi‑Fi or cellular data');
}

function enableLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      () => { showToast('Location enabled!'); navigate('search'); },
      () => { showToast('Could not enable location. Search by city instead.'); }
    );
  } else {
    showToast('Location not supported on this device');
  }
}
