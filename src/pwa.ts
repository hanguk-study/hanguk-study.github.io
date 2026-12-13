/** Registers the service worker so the app installs to the home screen and works offline. */
export function registerApp() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((registration) => {
      // A new version took over: reload once so the page uses it.
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloaded || !registration.active) return;
        reloaded = true;
        location.reload();
      });
    }).catch(() => { /* offline support is optional */ });
  });
}
