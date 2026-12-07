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

definePageMeta({
  layout: false,
  pageType: 'static',
});

const { setPageMeta } = usePageMeta();

const icon = 'page';
setPageMeta(t('CookieBar.keys.PrivacyPolicy'), icon);
const breadcrumbs = usePageBreadcrumbs(() => t('CookieBar.keys.PrivacyPolicy'), paths.privacyPolicy);

await getLegalTexts({
  type: 'PrivacyPolicy',
});

const getHTMLTexts = () => {
  return data.value.htmlText ?? '';
};

await getRobots();
setRobotForStaticPage('PrivacyPolicy');
</script>
