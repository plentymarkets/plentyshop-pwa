<template>
  <div class="py-2">
    <div class="flex justify-between mb-2">
      <UiFormLabel>{{ getEditorTranslation('label') }}</UiFormLabel>
      <SfTooltip :label="getEditorTranslation('tooltip')" :placement="'top'" :show-arrow="true" class="ml-2 z-dropdown">
        <SfIconInfo :size="'sm'" />
      </SfTooltip>
    </div>
    <label>
      <SfInput v-model="robots" type="text" data-testid="seo-robots-stop-indexing" />
    </label>
  </div>
</template>
<script setup lang="ts">
import { SfInput, SfTooltip, SfIconInfo } from '@storefront-ui/vue';

const { updateSetting, getSetting } = useSiteSettings('seoCategoryRobotsNoIndex');

const robots = computed({
  get: () => getSetting(),
  set: (value) => updateSetting(value),
});
</script>

<i18n lang="json">
{
  "en": {
    "label": "After which page should robots stop indexing your category pages? Default = 1, 0 = index all pages",
    "tooltip": "Defines the number of paginated pages that search engines should index. A value of 1 means only the first page is indexed (recommended), while pages after page 1 use 'noindex, follow' to prevent duplicate content while allowing search engines to follow product links. Increase this number only if you want additional paginated pages to appear in search results, but be aware this may create duplicate content. A value of 0 disables the limit, so all paginated pages are indexed."
  },
  "de": {
    "label": "After which page should robots stop indexing your category pages? Default = 1, 0 = index all pages",
    "tooltip": "Defines the number of paginated pages that search engines should index. A value of 1 means only the first page is indexed (recommended), while pages after page 1 use 'noindex, follow' to prevent duplicate content while allowing search engines to follow product links. Increase this number only if you want additional paginated pages to appear in search results, but be aware this may create duplicate content. A value of 0 disables the limit, so all paginated pages are indexed."
  }
}
</i18n>
