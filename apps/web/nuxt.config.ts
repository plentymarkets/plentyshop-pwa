// https://nuxt.com/docs/api/configuration/nuxt-config
import { resolve } from 'node:path';
import { validateApiUrl } from './app/utils/pathHelper';
import { nuxtI18nOptions } from './app/configuration/i18n.config';
import { appConfiguration } from './app/configuration/app.config';
import cookieConfig from './app/configuration/cookie.config';
import { paths } from './app/utils/paths';
import settingsConfig from './app/configuration/settings.config';
import runtimeConfig from './app/configuration/runtime.config';
import featureFlagsConfig from './app/configuration/feature-flags.config';
import { FailOnLargeChunksPlugin, FailOnForbiddenDataInPublicFolderPlugin } from './app/configuration/vite.config';
import { FailOnUnmarkedBlockOverridesPlugin } from './app/configuration/vite.block-overrides';
import { thirdPartyDeps, localPackageDeps } from './app/configuration/optimize-deps.config';

export default defineNuxtConfig({
  app: {
    head: {
      script: [
        { src: '/i1hh/', async: true },
        {
          innerHTML: `
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());
                    `,
        },
      ],
    },
  },
  srcDir: 'app/',
  telemetry: false,
  devtools: { enabled: true },
  devServer: { host: 'localhost' },
  css: ['~/assets/richtext.css'],
  typescript: {
    typeCheck: false, // type checking runs via `npm run typecheck`, on build, and in CI (fitness-code-quality)
  },
  app: appConfiguration,
  experimental: {
    asyncContext: true,
  },
  appConfig: {
    titleSuffix: process.env.NAME || 'PlentyONE Shop',
    fallbackCurrency: 'GBP',
  },
  imports: {
    dirs: ['~/composables', '~/composables/**', '~/utils/**'],
    // Nuxt skips node_modules by default, but extension packages (from any agency) ship runtime components
    // that rely on auto-imports. Re-enable the transform for files matching:
    //   node_modules/[@scope/]<package>/[<one folder, e.g. dist>/]runtime/...
    transform: {
      include: [/node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+[\\/](?:[^\\/]+[\\/])?runtime[\\/]/],
    },
  },
  alias: {
    '@workspace': resolve(__dirname, '..', '..'),
  },
  vite: {
    clearScreen: false,
    server: {
      fs: {
        allow: ['../../..'], // relative to the current nuxt.config.ts
      },
      warmup: {
        clientFiles: [
          resolve(__dirname, 'app/composables/useRichTextEditor/useRichTextEditor.ts'),
          resolve(__dirname, 'app/components/editor/RichTextEditor/RichTextEditor.vue'),
          resolve(__dirname, 'app/components/editor/RichTextEditor/RichTextEditorForm.vue'),
          resolve(__dirname, 'app/composables/useCustomer/useCustomer.ts'),
          resolve(__dirname, 'app/components/EditableBlocks/EditableBlocks.vue'),
          resolve(__dirname, 'app/components/blocks/UtilityBar/UtilityBar.vue'),
          resolve(__dirname, 'app/components/LanguageSelector/flags.ts'),
          resolve(__dirname, 'app/components/blocks/structure/Carousel/Carousel.vue'),
          resolve(__dirname, 'app/utils/tailwindHelper/index.ts'),
          resolve(__dirname, 'modules/paypal/runtime/composables/usePayPal/usePayPal.ts'),
          resolve(__dirname, 'app/utils/blocks/block-factories.ts'),
          resolve(__dirname, 'app/components/editor/Localization/EditorLocalizationDrawer.vue'),
          resolve(__dirname, 'app/components/editor/RichTextEditor/RichTextEditorLinkModal.vue'),
          resolve(__dirname, 'app/components/editor/BlockItemsAccordion/BlockItemsAccordion.vue'),
          // Not app code: these two run on every page (nuxt-viewport's cookie manager, Nuxt devtools' client
          // plugin), but their deps aren't reachable from any file we import, so warm them up directly.
          resolve(__dirname, '../../node_modules/nuxt-viewport/dist/runtime/manager.js'),
          resolve(__dirname, '../../node_modules/@nuxt/devtools/dist/runtime/vue-devtools-client.js'),
        ],
      },
    },
    plugins: [FailOnLargeChunksPlugin, FailOnForbiddenDataInPublicFolderPlugin, FailOnUnmarkedBlockOverridesPlugin],
    resolve: {
      alias: {
        // cookiejs (via nuxt-viewport) ships a UMD `browser` entry without a default export.
        // Vite 8 resolves to it and breaks the client bundle; force the ESM build instead.
        cookiejs: 'cookiejs/dist/cookie.esm.js',
      },
    },
    optimizeDeps: {
      include: [...thirdPartyDeps, ...localPackageDeps],
    },
    build: {
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('utils/blocks/blocks-imports')) return 'block-registry';
            if (/[/\\]blocks[/\\].+[/\\]defaults\.ts$/.test(id)) return 'block-registry';

            /*
             * Keep Floating UI separate because it is shared by the storefront and Tiptap.
             * Otherwise Rollup can absorb it into a Tiptap chunk, causing pages to
             * download the entire editor bundle when e.g. the UtilityBar imports @floating-ui/vue.
             */
            const vendorChunks: Record<string, string[]> = {
              floatingUi: ['@floating-ui/'],
              tiptapExtensions: [
                '@tiptap/extension-color',
                '@tiptap/extension-emoji',
                '@tiptap/extension-highlight',
                '@tiptap/extension-placeholder',
                '@tiptap/extension-text-align',
                '@tiptap/extension-text-style',
              ],
              tiptap: ['@tiptap/'],
            };

            for (const [chunk, packages] of Object.entries(vendorChunks)) {
              if (packages.some((pkg) => id.includes(pkg))) return chunk;
            }
          },
        },
      },
    },
  },
  nitro: {
    prerender: {
      crawlLinks: false,
    },
    compressPublicAssets: true,
  },
  routeRules: {
    '/_ipx/**': { headers: { 'cache-control': `public, max-age=31536000, immutable` } },
    '/_nuxt-plenty/icons/**': { headers: { 'cache-control': `public, max-age=31536000, immutable` } },
    '/_nuxt-plenty/favicon.ico': { headers: { 'cache-control': `public, max-age=86400` } },
    '/_nuxt-plenty/images/**': { headers: { 'cache-control': `max-age=604800` } },
    '/favicon.ico': { redirect: { to: '/_nuxt-plenty/favicon.ico', statusCode: 301 } },
  },
  image: {
    provider: 'none',
  },
  pages: true,
  runtimeConfig: {
    public: {
      domain: validateApiUrl(process.env.API_URL) ?? process.env.API_ENDPOINT,
      apiEndpoint: process.env.API_ENDPOINT,
      activeLanguages: process.env.LANGUAGELIST || 'en,de',
      disabledEditorSettings: process.env?.ENABLE_ALL_EDITOR_SETTINGS === '1' ? [] : [],
      cookieGroups: cookieConfig,
      turnstileSiteKey: process.env?.CLOUDFLARETURNSTILEAPISITEKEY ?? '',
      noCache: process.env.NO_CACHE || '',
      configId: process.env.CONFIG_ID || '',
      ...settingsConfig,
      ...runtimeConfig,
      ...featureFlagsConfig,
    },
  },
  modules: [
    '@plentymarkets/shop-core',
    '@plentymarkets/shop-module-mollie',
    '@plentymarkets/shop-module-gtag',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/image',
    '@nuxt/test-utils/module',
    '@nuxtjs/critters',
    '@nuxtjs/i18n',
    '~~/modules/locale-routes',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/turnstile',
    'nuxt-lazy-hydrate',
    'nuxt-viewport',
    '@vee-validate/nuxt',
    '@vite-pwa/nuxt',
    'nuxt-color-picker',
  ],
  plentySitemap: {
    locales: (process.env.LANGUAGELIST || 'en,de').split(','),
    defaultLocale: nuxtI18nOptions.defaultLocale,
    exclude: [
      '/search',
      '/offline',
      '/my-account**',
      '/readonly-checkout',
      '/set-new-password',
      '/reset-password-success',
      '/cart',
      '/checkout',
      '/confirmation',
      '/wishlist',
      '/login',
      '/register',
      '/reset-password',
      '/favicon.ico',
    ],
  },
  shopCore: {
    apiUrl: validateApiUrl(process.env.API_URL) ?? 'http://localhost:8181',
    apiEndpoint: process.env.API_ENDPOINT,
    configId: Number(process.env.CONFIG_ID) || 1,
    middlewareSSRUrl: 'http://localhost:8181',
  },
  shopModuleMollie: {
    checkoutUrl: paths.checkout,
    liveMode: !process.env.MOLLIE_TEST_MODE,
    confirmationUrl: paths.confirmation,
  },
  fonts: {
    defaults: {
      weights: [400, 500, 600, 700],
    },
    assets: {
      prefix: '/_nuxt-plenty/fonts/',
    },
  },
  i18n: nuxtI18nOptions,
  tailwindcss: {
    configPath: '~/configuration/tailwind.config.ts',
    exposeConfig: true,
  },
  postcss: {
    plugins: {
      'tailwindcss/nesting': false,
    },
  },
  viewport: {
    breakpoints: {
      xs: 380,
      sm: 640,
      md: 768,
      lg: 1024,
      '4xl': 1920,
    },
    defaultBreakpoints: {
      mobile: 'sm',
      tablet: 'md',
      desktop: 'lg',
      wideScreen: '4xl',
    },
    fallbackBreakpoint: 'lg',
    cookie: {
      expires: 365,
      name: 'plenty-viewport',
      path: '/',
      sameSite: 'Strict',
      secure: true,
    },
  },
  veeValidate: {
    autoImports: false,
    componentNames: {
      Form: 'VeeForm',
      Field: 'VeeField',
      FieldArray: 'VeeFieldArray',
      ErrorMessage: 'VeeErrorMessage',
    },
  },
  pwa: {
    registerType: 'prompt',
    workbox: {
      navigateFallback: null,
      globPatterns: ['**/*.{js,json,css,html,ico,svg,png,webp,ico,woff,woff2,ttf,eit,otf}', '_nuxt-plenty/icons/*'],
      globIgnores: ['manifest**.webmanifest'],
      additionalManifestEntries: [
        {
          url: '/offline',
          revision: Math.random().toString(32),
        },
      ],
      navigationPreload: true,
      runtimeCaching: [
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          options: {
            precacheFallback: {
              fallbackURL: '/offline',
            },
          },
        },
        {
          urlPattern: ({ request }) => request.destination === 'image',
          handler: 'NetworkFirst',
          options: {
            cacheName: 'plenty-image-cache',
            expiration: {
              maxEntries: 300,
              maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
      ],
      cleanupOutdatedCaches: true,
    },
    manifest: {
      name: process.env.NUXT_PUBLIC_OG_TITLE || process.env.OG_TITLE || 'PlentyONE Shop',
      short_name: process.env.NUXT_PUBLIC_OG_TITLE || process.env.OG_TITLE || 'PlentyONE Shop',
      description: process.env.NUXT_PUBLIC_META_DESCRIPTION || process.env.METADESC || 'PlentyONE Shop',
      theme_color: process.env.NUXT_PUBLIC_PRIMARY_COLOR || '#062633',
      background_color: '#ffffff',
      display: 'standalone',
      start_url: '/',
      scope: '/',
      icons: [
        {
          src: '/_nuxt-plenty/icons/icon-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/_nuxt-plenty/icons/icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: '/_nuxt-plenty/icons/icon-512x512.maskable.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    registerWebManifestInRouteRules: true,
  },
});
