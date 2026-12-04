<template>
  <NuxtLayout name="default" :breadcrumbs="breadcrumbs">
    <div class="relative" :class="{ 'pointer-events-none opacity-50': loading }">
      <SfLoaderCircular v-if="loading" class="fixed top-[50%] right-0 left-0 m-auto z-max" size="2xl" />
      <CategoryPageContent
        v-if="productsCatalog"
        :title="t('search.searchResults', { phrase: tagName })"
        :total-products="searchPaginationTotals"
        :products="productsCatalog.products"
        :items-per-page="Number(productsPerPage)"
      >
        <template #sidebar>
          <CategorySorting />
          <CategoryItemsPerPage class="mt-6" :total-products="searchPaginationTotals" />
          <CategoryFilters
            v-if="productsCatalog?.facets?.length && facetGetters.hasFilters(productsCatalog?.facets)"
            :facets="productsCatalog.facets"
          />
        </template>
      </CategoryPageContent>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { facetGetters } from '@plentymarkets/shop-api';
import { SfLoaderCircular } from '@storefront-ui/vue';
import type { Locale } from '#i18n';

defineI18nRoute({
  locales: process.env.LANGUAGELIST?.split(',') as Locale[],
});

definePageMeta({ layout: false });

const route = useRoute();
const { setItemListMetaData } = useStructuredData();
const { data: productsCatalog, productsPerPage, loading, searchByTag } = useSearch();
const { getFacetsFromURL } = useCategoryFilter();
const slug = route.params.slug?.toString() ?? '';
const [tagName, tagId] = slug.split('_');
const breadcrumbs = usePageBreadcrumbs(tagName ?? '', `/tag/${slug}`);

const handleQueryUpdate = async () => {
  await searchByTag(tagId ?? '', getFacetsFromURL());
  setItemListMetaData(productsCatalog.value?.products || []);
};

await handleQueryUpdate();

const searchPaginationTotals = computed(() => productsCatalog.value?.pagination?.totals || 0);

watch(
  () => route.query,
  async () => {
    await handleQueryUpdate();
  },
);
</script>
