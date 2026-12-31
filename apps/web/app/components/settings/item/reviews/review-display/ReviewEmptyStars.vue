<template>
  <div class="py-2 flex flex-col">
    <div class="flex justify-between items-center mb-2">
      <UiFormLabel>{{ getEditorTranslation('label') }}</UiFormLabel>
      <SfSwitch
        v-model="showEmptyStars"
        data-testid="editor-review-show-empty-stars"
        :aria-label="getEditorTranslation('label')"
        class="checked:bg-editor-button checked:before:hover:bg-editor-button checked:border-gray-500 checked:hover:border:bg-gray-700 hover:border-gray-700 hover:before:bg-gray-700 checked:hover:bg-gray-300 checked:hover:border-gray-400"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { SfSwitch } from '@storefront-ui/vue';

const { updateSetting, getBooleanSetting } = useSiteSettings('reviewShowEmptyStars');

const showEmptyStars = computed({
  get: () => getBooleanSetting(true),
  set: (value: boolean) => updateSetting(value.toString()),
});
</script>

<i18n lang="json">
{
  "en": {
    "label": "Show rating stars in item lists when an item has no reviews yet"
  },
  "de": {
    "label": "Show rating stars in item lists when an item has no reviews yet"
  }
}
</i18n>
