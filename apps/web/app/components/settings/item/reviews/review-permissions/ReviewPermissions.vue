<template>
  <div class="py-2 flex flex-col">
    <div class="flex justify-between items-center mb-2">
      <UiFormLabel>{{ getEditorTranslation('allow-guests-label') }}</UiFormLabel>
      <SfSwitch v-model="allowGuests" data-testid="editor-review-allow-guests" :class="switchClass" />
    </div>
    <div class="flex justify-between items-center mb-2">
      <UiFormLabel>{{ getEditorTranslation('allow-without-purchase-label') }}</UiFormLabel>
      <SfSwitch
        v-model="allowWithoutPurchase"
        data-testid="editor-review-allow-without-purchase"
        :class="switchClass"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { SfSwitch } from '@storefront-ui/vue';

const switchClass =
  'checked:bg-editor-button checked:before:hover:bg-editor-button checked:border-gray-500 checked:hover:border:bg-gray-700 hover:border-gray-700 hover:before:bg-gray-700 checked:hover:bg-gray-300 checked:hover:border-gray-400';

const guests = useSiteSettings('reviewAllowGuests');
const withoutPurchase = useSiteSettings('reviewAllowWithoutPurchase');

const allowGuests = computed({
  get: () => guests.getBooleanSetting(),
  set: (value: boolean) => guests.updateSetting(value.toString()),
});

const allowWithoutPurchase = computed({
  get: () => withoutPurchase.getBooleanSetting(),
  set: (value: boolean) => withoutPurchase.updateSetting(value.toString()),
});
</script>

<i18n lang="json">
{
  "en": {
    "allow-guests-label": "Allow reviews by guests",
    "allow-without-purchase-label": "Allow reviews without a purchase"
  },
  "de": {
    "allow-guests-label": "Allow reviews by guests",
    "allow-without-purchase-label": "Allow reviews without a purchase"
  }
}
</i18n>
