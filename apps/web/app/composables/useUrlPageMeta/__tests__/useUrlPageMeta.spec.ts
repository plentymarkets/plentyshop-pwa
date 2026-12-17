import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { categoryGetters } from '@plentymarkets/shop-api';
import type { Category, Facet, FacetSearchCriteria } from '@plentymarkets/shop-api';
import { useUrlPageMeta } from '../useUrlPageMeta';

const { mockUseHead } = vi.hoisted(() => ({ mockUseHead: vi.fn() }));
mockNuxtImport('useHead', () => mockUseHead);

const { mockUseSeoMeta } = vi.hoisted(() => ({ mockUseSeoMeta: vi.fn() }));
mockNuxtImport('useSeoMeta', () => mockUseSeoMeta);

const runtimeConfigRef = { app: { baseURL: '/' }, public: { domain: 'https://shop.example.com' } };
const { useRuntimeConfigMock } = vi.hoisted(() => ({
  useRuntimeConfigMock: vi.fn(() => runtimeConfigRef),
}));
mockNuxtImport('useRuntimeConfig', () => useRuntimeConfigMock);

const navigateToRoute = async (path: string) => {
  await useRouter().push(path);
};

mockNuxtImport('useCleanQuery', () => () => {
  const allowed = ['page'];
  const cleanQuery = (query: Record<string, string>) =>
    Object.fromEntries(Object.entries(query).filter(([key]) => allowed.includes(key)));
  const buildQueryString = (query: Record<string, string>) => {
    const queryString = new URLSearchParams(query).toString();
    return queryString ? `?${queryString}` : '';
  };

  return {
    cleanQuery,
    buildQueryString,
    cleanFullPath: (route: { path: string; query: Record<string, string> }) =>
      `${route.path}${buildQueryString(cleanQuery(route.query))}`,
  };
});

const { localePathMock } = vi.hoisted(() => ({
  localePathMock: vi.fn((path: string, locale?: string) => (locale && locale !== 'en' ? `/${locale}${path}` : path)),
}));
mockNuxtImport('useLocalePath', () => () => localePathMock);

const { applyTrailingSlashMock } = vi.hoisted(() => ({
  applyTrailingSlashMock: vi.fn((url: string) => url),
}));
mockNuxtImport('useUrlTrailingSlash', () => () => ({ applyToUrl: applyTrailingSlashMock }));

const availableLocales = ['en', 'de'];
const { getAvailableLocalesMock } = vi.hoisted(() => ({
  getAvailableLocalesMock: vi.fn(() => availableLocales),
}));
mockNuxtImport('useLocalization', () => () => ({ getAvailableLocales: getAvailableLocalesMock }));

const { getNumberSettingMock } = vi.hoisted(() => ({ getNumberSettingMock: vi.fn() }));
mockNuxtImport('useSiteSettings', () => () => ({ getNumberSetting: getNumberSettingMock }));
// Simulates a setting that is not set: the real getNumberSetting returns the given fallback.
const returnFallback = (fallback: number) => fallback;

const i18nHolder = { current: { defaultLocale: 'en', locale: ref('en') } as Record<string, unknown> };
mockNuxtImport('useNuxtApp', () => () => {
  const app = tryUseNuxtApp();
  if (!app) {
    return { $i18n: i18nHolder.current } as never;
  }
  return new Proxy(app, {
    get: (target, prop) => (prop === '$i18n' ? i18nHolder.current : Reflect.get(target, prop)),
  }) as never;
});

const buildCategory = (overrides: Partial<Category> = {}): Category => ({ id: 1, ...overrides }) as Category;

const buildFacet = (overrides: Partial<Facet> = {}): Facet =>
  ({
    category: buildCategory(),
    facets: [],
    products: [],
    languageUrls: { 'x-default': '/category', en: '/category', de: '/kategorie' },
    pagination: { totals: 0, perPageOptions: [] },
    ...overrides,
  }) as Facet;

type CapturedLink = { rel: string; hreflang?: string; href: string };

const isCanonicalLink = (link: CapturedLink): boolean => link.rel === 'canonical';
const isAlternateLink = (link: CapturedLink): boolean => link.rel === 'alternate';
const hasHreflang =
  (hreflang: string) =>
  (link: CapturedLink): boolean =>
    link.hreflang === hreflang;

const getCapturedLinks = (): CapturedLink[] => {
  const calls = mockUseHead.mock.calls;

  for (let i = calls.length - 1; i >= 0; i--) {
    const arg = calls[i]?.[0] as { link?: CapturedLink[] };

    if (arg?.link?.some(isCanonicalLink)) {
      return arg.link;
    }
  }

  return [];
};

describe('useUrlPageMeta', () => {
  beforeEach(async () => {
    mockUseHead.mockClear();
    mockUseSeoMeta.mockClear();
    localePathMock.mockClear();
    applyTrailingSlashMock.mockClear();
    getNumberSettingMock.mockReset();
    getNumberSettingMock.mockImplementation((fallback: number) => maxIndexedPage.value || fallback);
    await navigateToRoute('/category');
    i18nHolder.current = { defaultLocale: 'en', locale: ref('en') };
  });

  describe('setStaticPageMeta', () => {
    it('should set the canonical link to the current localized route', () => {
      const { setStaticPageMeta } = useUrlPageMeta();
      setStaticPageMeta();

      const links = getCapturedLinks();
      expect(links.find(isCanonicalLink)?.href).toBe('https://shop.example.com/category');
    });

    it('should strip params that are not part of the cache key from the canonical link', async () => {
      await navigateToRoute('/category?utm_source=newsletter&page=2');
      const { setStaticPageMeta } = useUrlPageMeta();
      setStaticPageMeta();

      const links = getCapturedLinks();
      expect(links.find(isCanonicalLink)?.href).toBe('https://shop.example.com/category?page=2');
    });

    it('should set ogUrl to the canonical link', () => {
      const { setStaticPageMeta } = useUrlPageMeta();
      setStaticPageMeta();

      expect(mockUseSeoMeta).toHaveBeenCalledWith({ ogUrl: 'https://shop.example.com/category' });
    });

    it('should set the x-default alternate using the default locale', () => {
      const { setStaticPageMeta } = useUrlPageMeta();
      setStaticPageMeta();

      const links = getCapturedLinks();
      const xDefault = links.find(hasHreflang('x-default'));
      expect(xDefault?.href).toBe('https://shop.example.com/category');
    });

    it('should set an alternate link for every available locale', () => {
      const { setStaticPageMeta } = useUrlPageMeta();
      setStaticPageMeta();

      const links = getCapturedLinks();
      expect(links.find(hasHreflang('en'))?.href).toBe('https://shop.example.com/category');
      expect(links.find(hasHreflang('de'))?.href).toBe('https://shop.example.com/de/category');
    });
  });

  describe('setCategoriesPageMeta', () => {
    const emptyFacetsFromUrl: FacetSearchCriteria = {};

    it('should build the canonical link from the current route when no override is given', () => {
      const { setCategoriesPageMeta } = useUrlPageMeta();
      setCategoriesPageMeta(buildFacet(), emptyFacetsFromUrl);

      const links = getCapturedLinks();
      expect(links.find(isCanonicalLink)?.href).toBe('https://shop.example.com/category');
    });

    it('should use the canonical override when provided', () => {
      const { setCategoriesPageMeta } = useUrlPageMeta();
      setCategoriesPageMeta(buildFacet(), emptyFacetsFromUrl, 'https://shop.example.com/override');

      const links = getCapturedLinks();
      expect(links.find(isCanonicalLink)?.href).toBe('https://shop.example.com/override');
    });

    it('should set ogUrl to the canonical link', () => {
      const { setCategoriesPageMeta } = useUrlPageMeta();
      setCategoriesPageMeta(buildFacet(), emptyFacetsFromUrl);

      expect(mockUseSeoMeta).toHaveBeenCalledWith({ ogUrl: 'https://shop.example.com/category' });
    });

    it('should map the x-default languageUrl using the default locale', () => {
      const { setCategoriesPageMeta } = useUrlPageMeta();
      setCategoriesPageMeta(buildFacet(), emptyFacetsFromUrl);

      const links = getCapturedLinks();
      expect(links.find(hasHreflang('x-default'))?.href).toBe('https://shop.example.com/category');
    });

    it('should map languageUrl keys through the hreflang-to-i18n mapper when building alternates', () => {
      const { setCategoriesPageMeta } = useUrlPageMeta();
      setCategoriesPageMeta(
        buildFacet({ languageUrls: { 'x-default': '/category', zh: '/category-zh' } }),
        emptyFacetsFromUrl,
      );

      expect(localePathMock).toHaveBeenCalledWith('/category-zh', 'cn');
    });

    it('should omit alternates when the facet has no languageUrls', () => {
      const { setCategoriesPageMeta } = useUrlPageMeta();
      setCategoriesPageMeta(buildFacet({ languageUrls: undefined as never }), emptyFacetsFromUrl);

      const links = getCapturedLinks();
      expect(links.filter(isAlternateLink)).toEqual([]);
    });
  });

  describe('getCategoryRobotsContent', () => {
    const categoryRobots = 'index, follow';
    const noIndexRobots = 'noindex, follow';

    const getRobotsContentForPage = async (page: number) => {
      await navigateToRoute(`/category?page=${page}`);
      const { getCategoryRobotsContent } = useUrlPageMeta();
      return getCategoryRobotsContent(ref(buildFacet())).value;
    };

    beforeEach(async () => {
      getNumberSettingMock.mockReset();
      getNumberSettingMock.mockImplementation(returnFallback);
      vi.spyOn(categoryGetters, 'getCategoryRobots').mockReturnValue(categoryRobots);
      await navigateToRoute('/category');
    });

    it('should return an empty string when the facet has no category', () => {
      const { getCategoryRobotsContent } = useUrlPageMeta();
      const robotsContent = getCategoryRobotsContent(ref(buildFacet({ category: undefined as never })));

      expect(robotsContent.value).toBe('');
    });

    it("should return the category's own robots value on the first page", () => {
      const { getCategoryRobotsContent } = useUrlPageMeta();
      const robotsContent = getCategoryRobotsContent(ref(buildFacet()));

      expect(robotsContent.value).toBe(categoryRobots);
    });

    it('should index only the first page when the setting is not set', async () => {
      expect(await getRobotsContentForPage(1)).toBe(categoryRobots);
      expect(await getRobotsContentForPage(2)).toBe(noIndexRobots);
    });

    it('should use the category robots up to and including the configured page', async () => {
      getNumberSettingMock.mockReturnValue(3);

      expect(await getRobotsContentForPage(3)).toBe(categoryRobots);
    });

    it('should return "noindex, follow" after the configured page', async () => {
      getNumberSettingMock.mockReturnValue(3);

      expect(await getRobotsContentForPage(4)).toBe(noIndexRobots);
    });

    it('should use the category robots on every page when the setting is 0', async () => {
      getNumberSettingMock.mockReturnValue(0);

      expect(await getRobotsContentForPage(1)).toBe(categoryRobots);
      expect(await getRobotsContentForPage(50)).toBe(categoryRobots);
    });

    it('should index only the first page when the setting is negative', async () => {
      getNumberSettingMock.mockReturnValue(-5);

      expect(await getRobotsContentForPage(1)).toBe(categoryRobots);
      expect(await getRobotsContentForPage(2)).toBe(noIndexRobots);
    });
  });
});
