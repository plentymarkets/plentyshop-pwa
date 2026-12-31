<template>
  <div class="py-2 flex flex-col">
    <div class="flex justify-between items-center mb-2">
      <UiFormLabel>{{ getEditorTranslation('allow-guests-label') }}</UiFormLabel>
      <SfSwitch
        v-model="allowGuests"
        data-testid="editor-review-allow-guests"
        :aria-label="getEditorTranslation('allow-guests-label')"
        :class="switchClass"
      />
    </div>
    <div class="flex justify-between items-center mb-2">
      <UiFormLabel>{{ getEditorTranslation('allow-without-purchase-label') }}</UiFormLabel>
      <SfSwitch
        v-model="allowWithoutPurchase"
        data-testid="editor-review-allow-without-purchase"
        :aria-label="getEditorTranslation('allow-without-purchase-label')"
        :disabled="allowGuests"
        :class="switchClass"
      />
    </div>
    <p v-if="allowGuests" class="text-sm text-gray-600" data-testid="editor-review-without-purchase-hint">
      {{ getEditorTranslation('without-purchase-forced-hint') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { SfSwitch } from '@storefront-ui/vue';

const switchClass =
  'checked:bg-editor-button checked:before:hover:bg-editor-button checked:border-gray-500 checked:hover:border:bg-gray-700 hover:border-gray-700 hover:before:bg-gray-700 checked:hover:bg-gray-300 checked:hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed';

const guests = useSiteSettings('reviewAllowGuests');
const withoutPurchase = useSiteSettings('reviewAllowWithoutPurchase');

/** Value of `reviewAllowWithoutPurchase` before guests were allowed in this session, restored when guests are disallowed again. */
const withoutPurchaseBeforeGuests = ref<string | null>(null);

const allowGuests = computed({
  get: () => guests.getBooleanSetting(),
  set: (value: boolean) => {
    guests.updateSetting(value.toString());
    // Anonymous guests can't prove a purchase, so allowing guests always allows reviews without a purchase.
    if (value) {
      withoutPurchaseBeforeGuests.value = withoutPurchase.getBooleanSetting().toString();
      withoutPurchase.updateSetting('true');
      return;
    }
    if (withoutPurchaseBeforeGuests.value !== null) {
      withoutPurchase.updateSetting(withoutPurchaseBeforeGuests.value);
      withoutPurchaseBeforeGuests.value = null;
    }
  },
});

const allowWithoutPurchase = computed({
  get: () => allowGuests.value || withoutPurchase.getBooleanSetting(),
  set: (value: boolean) => withoutPurchase.updateSetting(value.toString()),
});
</script>

<i18n lang="json">
{
  "en": {
    "allow-guests-label": "Allow reviews by guests",
    "allow-without-purchase-label": "Allow reviews without a purchase",
    "without-purchase-forced-hint": "Always on while reviews by guests are allowed, because anonymous guests can't prove a purchase."
  },
  "de": {
    "allow-guests-label": "Allow reviews by guests",
    "allow-without-purchase-label": "Allow reviews without a purchase",
    "without-purchase-forced-hint": "Always on while reviews by guests are allowed, because anonymous guests can't prove a purchase."
  }
}
</i18n>
