/**
 * @description Keeps the URL in the browser bar exactly as the user requested it.
 * CloudFront ignores query params that are not in the cache key and can serve HTML rendered for another query.
 * Nuxt then rewrites the browser URL to the rendered `payload.path` while hydrating.
 * This plugin remembers the real URL on load and restores it once the app has hydrated.
 * Uses `history.replaceState`, so no navigation or data refetch is triggered.
 */
export default defineNuxtPlugin({
  name: 'restore-url',
  setup(nuxtApp) {
    const requestedUrl = window.location.href;

    nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
      if (window.location.href !== requestedUrl) {
        window.history.replaceState(window.history.state, '', requestedUrl);
      }
    });
  },
});
