/**
 * App settings. No secrets ever go here: this file ships to the browser.
 *
 * apiBaseUrl is relative on purpose. In development the Angular dev server proxies /api to the
 * backend (proxy.conf.json), so the app and the API share one origin and the backend's HTTP-only,
 * SameSite=Lax cookie is always sent. In production a reverse proxy does the same.
 */
export const environment = {
  apiBaseUrl: '/api',
};
