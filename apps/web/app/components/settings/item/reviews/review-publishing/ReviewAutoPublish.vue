<template>
  <div class="py-2">
    <p class="mb-4">{{ getEditorTranslation('description') }}</p>
    <EditorOptionsTabs
      v-model="autoPublish"
      :options="autoPublishOptions"
      test-id-prefix="editor-review-auto-publish"
    />
  </div>
</template>

<script setup lang="ts">
const { updateSetting, getSetting } = useSiteSettings('reviewAutoPublish');

const autoPublishOptions = computed(() => [
  { value: REVIEW_AUTO_PUBLISH_NO, label: getEditorTranslation('option-no-label') },
  { value: REVIEW_AUTO_PUBLISH_LOGGED_IN, label: getEditorTranslation('option-logged-in-label') },
  { value: REVIEW_AUTO_PUBLISH_YES, label: getEditorTranslation('option-yes-label') },
]);

const autoPublish = computed<ReviewAutoPublish>({
  get: () => toReviewAutoPublish(getSetting()),
  set: (value: ReviewAutoPublish) => updateSetting(value),
});
</script>

<i18n lang="json">
{
  "en": {
    "description": "Publish new reviews automatically? Reviews that are not published automatically stay hidden until you release them in the back end.",
    "option-no-label": "No",
    "option-logged-in-label": "Only logged-in users",
    "option-yes-label": "Yes"
  },
  "de": {
    "description": "Publish new reviews automatically? Reviews that are not published automatically stay hidden until you release them in the back end.",
    "option-no-label": "No",
    "option-logged-in-label": "Only logged-in users",
    "option-yes-label": "Yes"
  }
}
</i18n>
