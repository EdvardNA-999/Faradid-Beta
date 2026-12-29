// Must load before ./vendor/sveltia-cms.js so custom components and preview
// templates are registered before initialization. No inline script needed
// under strict CSP (script-src 'self').
window.CMS_MANUAL_INIT = true;

// Default the CMS UI to Persian on first visit if the editor has not chosen
// another language yet.
try {
  var prefsKey = 'sveltia-cms.prefs';
  var existing = window.localStorage.getItem(prefsKey);
  if (!existing) {
    window.localStorage.setItem(prefsKey, JSON.stringify({ locale: 'fa' }));
  }
} catch {
  // Ignore storage restrictions (e.g. strict private browsing).
}
