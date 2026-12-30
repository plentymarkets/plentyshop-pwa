<template>
  <UiModal
    v-if="isReviewModalOpen"
    v-model="isReviewModalOpen"
    aria-labelledby="review-modal"
    tag="section"
    role="dialog"
    class="h-full @md:w-[500px] @md:h-fit m-0 p-0 overflow-y-auto"
    :data-testid="dataTestId"
  >
    <header>
      <UiButton
        :aria-label="t('common.navigation.closeDialog')"
        square
        variant="tertiary"
        class="absolute right-2 top-2"
        @click="isReviewModalOpen = false"
      >
        <SfIconClose />
      </UiButton>
    </header>

    <div class="w-full">
      <template v-if="canWriteReview">
        <UiDeleteReview v-if="isDeleteModal" />
        <ReviewForm v-else :review-item="review" />
      </template>
      <template v-else>
        <LoginComponent v-if="isLogin" @change-view="isLogin = false" />
        <Register v-else @change-view="isLogin = true" />
      </template>
    </div>
  </UiModal>
</template>

<script setup lang="ts">
import { productGetters } from '@plentymarkets/shop-api';
import { SfIconClose } from '@storefront-ui/vue';
const { currentProduct } = useProducts();

const productId = Number(productGetters.getItemId(currentProduct.value));

const { isAuthorized } = useCustomer();
const { isReviewModalOpen, review, modalType } = useProductReviews(productId);

const isDeleteModal = computed(() =>
  [defaults.DEFAULT_REVIEW_MODAL_TYPES.deleteReview, defaults.DEFAULT_REVIEW_MODAL_TYPES.deleteReply].includes(
    modalType.value,
  ),
);

const { getBooleanSetting: getAllowGuestsSetting } = useSiteSettings('reviewAllowGuests');
/** Guests may only create reviews. Editing and deleting stay limited to logged-in customers. */
const canWriteReview = computed(
  () =>
    isAuthorized.value ||
    (getAllowGuestsSetting() && modalType.value === defaults.DEFAULT_REVIEW_MODAL_TYPES.createReview),
);

const isLogin = ref(true);
const dataTestId = computed(() => (canWriteReview.value ? 'review' : 'login') + '-modal');
</script>
