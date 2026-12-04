import type { Breadcrumb } from '~/components/ui/Breadcrumbs/types';

export type UsePageBreadcrumbs = (
  name: MaybeRefOrGetter<string>,
  path: MaybeRefOrGetter<string>,
) => ComputedRef<Breadcrumb[]>;
