<template>
  <NuxtLayout name="default" :breadcrumbs="breadcrumbs">
    <div class="w-full p-5 overflow-x-auto break-words no-preflight" v-html="getHTMLTexts()" />
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { Locale } from '#i18n';

defineI18nRoute({
  locales: process.env.LANGUAGELIST?.split(',') as Locale[],
});

const { data, getLegalTexts } = useLegalInformation();
const { getRobots, setRobotForStaticPage } = useRobots();
const { setPageMeta } = usePageMeta();

definePageMeta({
  layout: false,
  pageType: 'static',
});

await getLegalTexts({
  type: 'CancellationRights',
});

const getHTMLTexts = () => {
  return data.value.htmlText ?? '';
};

const icon = 'page';
setPageMeta(t('legal.cancellationRights'), icon);
const breadcrumbs = usePageBreadcrumbs(() => t('legal.cancellationRights'), paths.cancellationRights);

await getRobots();
setRobotForStaticPage('CancellationRights');
</script>
