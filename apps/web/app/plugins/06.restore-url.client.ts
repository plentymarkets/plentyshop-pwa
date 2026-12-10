/**
 * @description Keeps the URL in the browser bar exactly as the user requested it.
 * CloudFront ignores query params that are not in the cache key and can serve HTML rendered for another query.
 * Nuxt then rewrites the browser URL and the router query to the rendered `payload.path` while hydrating.
 * This plugin remembers the requested URL on load and restores it once the app has hydrated.
 * It does nothing if the path changed, because that is a legitimate redirect (e.g. `auth-guard`).
 * Uses `router.replace`, so vue-router and the address bar stay in sync.
 */
export default defineNuxtPlugin({
  name: 'restore-url',
  setup(nuxtApp) {
    const requested = new URL(window.location.href);
    const router = useRouter();

    nuxtApp.hooks.hookOnce('app:suspense:resolve', async () => {
      const current = new URL(window.location.href);

      if (current.pathname !== requested.pathname || current.search === requested.search) {
        return;
      }

      try {
        await router.replace(`${requested.pathname}${requested.search}${requested.hash}`);
      } catch {
        return;
      }
    });
  },
});
