<template>
  <div>
    <NuxtLayout name="default" :breadcrumbs="breadcrumbs">
      <div class="relative">
        <WishlistPageContent :title="t('common.labels.wishlist')" />
      </div>
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import type { Locale } from '#i18n';

defineI18nRoute({
  locales: process.env.LANGUAGELIST?.split(',') as Locale[],
});

definePageMeta({ layout: false });
const { setPageMeta } = usePageMeta();

const icon = 'page';
setPageMeta(t('account.wishlist.heading'), icon);

const breadcrumbs = usePageBreadcrumbs(() => t('common.labels.wishlist'), paths.wishlist);
</script>
