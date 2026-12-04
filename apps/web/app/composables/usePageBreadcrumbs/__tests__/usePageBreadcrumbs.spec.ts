import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { usePageBreadcrumbs } from '../usePageBreadcrumbs';

const { useLocalizedPathMock } = vi.hoisted(() => ({
  useLocalizedPathMock: vi.fn(() => (path: string) => `/de${path}`),
}));
mockNuxtImport('useLocalizedPath', () => useLocalizedPathMock);

describe('usePageBreadcrumbs', () => {
  it('should return home as the first breadcrumb', () => {
    const breadcrumbs = usePageBreadcrumbs('Imprint', '/legal-disclosure');

    expect(breadcrumbs.value[0]).toEqual({ name: 'Home', link: '/de/' });
  });

  it('should return the current page as the last breadcrumb with a localized link', () => {
    const breadcrumbs = usePageBreadcrumbs('Imprint', '/legal-disclosure');

    expect(breadcrumbs.value).toHaveLength(2);
    expect(breadcrumbs.value[1]).toEqual({ name: 'Imprint', link: '/de/legal-disclosure' });
  });

  it('should update when the name or path changes', () => {
    const name = ref('Search');
    const path = ref('/search?term=a');
    const breadcrumbs = usePageBreadcrumbs(name, () => path.value);

    name.value = 'Search results';
    path.value = '/search?term=b';

    expect(breadcrumbs.value[1]).toEqual({ name: 'Search results', link: '/de/search?term=b' });
  });
});
