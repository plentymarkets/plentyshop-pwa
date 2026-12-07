import type { UsePageBreadcrumbs } from './types';

/**
 * @description Builds a two-level breadcrumb trail (`Home > <page>`) for pages whose trail is not provided by the API,
 * such as static legal, contact, search and tag pages.
 * @param name - Label of the current page. Accepts a ref or getter so the trail updates with reactive labels.
 * @param path - Path of the current page. Localized automatically.
 * @returns Computed list of breadcrumbs to pass to the default layout.
 * @example
 * ``` ts
 * const breadcrumbs = usePageBreadcrumbs(() => t('legal.legalDisclosure'), paths.legalDisclosure);
 * ```
 */
export const usePageBreadcrumbs: UsePageBreadcrumbs = (name, path) => {
  const localePath = useLocalizedPath();

  return computed(() => [
    { name: t('common.labels.home'), link: localePath(paths.home) },
    { name: toValue(name), link: localePath(toValue(path)) },
  ]);
};
