import type { CreateReviewParams, Review, UpdateReviewParams, ReviewItem, ApiError } from '@plentymarkets/shop-api';
import { reviewGetters } from '@plentymarkets/shop-api';
import type {
  FetchProductReviews,
  FetchProductAuthenticatedReviews,
  UseProductReviews,
  UseProductReviewsState,
  DeleteProductReview,
  SetProductReview,
  CreateProductReview,
} from './types';

/**
 * @description Composable managing product reviews data
 * @param variationId
 * @param itemId
 * @returns UseProductReviews
 * @example
 * ``` ts
 * const { data, loading, fetchProductReviews } = useProductReviews(1, 1);
 * ```
 */
export const useProductReviews: UseProductReviews = (itemId: number, productVariationId?: number) => {
  const state = useState<UseProductReviewsState>('useProductReviews', () => ({
    data: {} as Review,
    authenticatedData: {} as Review,
    loading: false,
    review: {} as ReviewItem,
    reviewArea: null,
    isReviewModalOpen: false,
    modalType: '',
  }));

  const closeReviewModal = () => {
    state.value.isReviewModalOpen = false;
  };

  /** Function for fetching product reviews data
   * @return FetchProductReviews
   * @example
   * ``` ts
   * fetchProductReviews(1, 1);
   * ```
   */
  const fetchProductReviews: FetchProductReviews = async (itemId: number) => {
    state.value.loading = true;
    const route = useRoute();
    const config = useRuntimeConfig().public;
    const feedbackPerPage = Number(route.query.feedbackPage) || 1;

    try {
      const { data, error } = await useAsyncData(`${itemId}-${feedbackPerPage}-${Math.random()}`, () =>
        useSdk().plentysystems.getReview({
          itemId: itemId,
          feedbacksPerPage: config.defaultItemsPerPage,
          page: feedbackPerPage,
        }),
      );
      useHandleError(error.value ?? null);
      state.value.data.feedbacks = data?.value?.data?.feedbacks ?? state.value.data.feedbacks;
      state.value.data.pagination = data?.value?.data?.pagination ?? state.value.data.pagination;
      state.value.data.counts = data?.value?.data?.counts ?? state.value.data.counts;
      return state.value.data;
    } catch (error: unknown) {
      useHandleError(error as ApiError);
    } finally {
      state.value.loading = false;
    }
    return state.value.data;
  };

  const fetchProductAuthenticatedReviews: FetchProductAuthenticatedReviews = async (
    itemId: number,
    variationId: number,
  ) => {
    state.value.loading = true;

    try {
      const { data, error } = await useAsyncData(`authenticated-${itemId}-${variationId}-${Math.random()}`, () =>
        useSdk().plentysystems.getAuthenticatedReview({
          itemId: itemId,
          variationId: variationId,
        }),
      );
      useHandleError(error.value ?? null);
      const authenticatedFeedbacks = data?.value?.data?.feedbacks ?? state.value.authenticatedData.feedbacks ?? [];
      state.value.authenticatedData.feedbacks = authenticatedFeedbacks.filter((feedback) => !feedback.isVisible);

      return state.value.authenticatedData;
    } catch (error: unknown) {
      useHandleError(error as ApiError);
    } finally {
      state.value.loading = false;
    }

    return state.value.authenticatedData;
  };

  const fetchReviews = async () => {
    await fetchProductReviews(itemId, productVariationId);
  };

  const fetchAuthenticatedReviews = async () => {
    await fetchProductAuthenticatedReviews(itemId, productVariationId ?? 0);
  };

  /** Guests have no own reviews to load, and the authenticated endpoint is not meant for them. */
  const refreshReviews = async () => {
    await fetchReviews();
    if (useCustomer().isAuthorized.value) {
      await fetchAuthenticatedReviews();
    }
  };

  /**
   * Shows the success message after a review was saved. Says the review waits for approval
   * when the `reviewAutoPublish` setting does not publish it immediately for the current customer.
   */
  const notifyReviewSaved = () => {
    const { getSetting: getAutoPublishSetting } = useSiteSettings('reviewAutoPublish');
    const isPublished = isReviewPublishedImmediately(
      toReviewAutoPublish(getAutoPublishSetting()),
      useCustomer().isAuthorized.value,
    );
    useNotification().send({
      type: 'positive',
      message: t(isPublished ? 'review.notification.success' : 'review.notification.successPendingApproval'),
    });
  };

  const createProductReview: CreateProductReview = async (params: CreateReviewParams) => {
    state.value.loading = true;
    closeReviewModal();

    try {
      await useSdk().plentysystems.doReview(params);
      notifyReviewSaved();
      await refreshReviews();
    } catch (error) {
      useHandleError(error as ApiError);
    } finally {
      state.value.loading = false;
    }
  };

  const deleteProductReview: DeleteProductReview = async () => {
    state.value.loading = true;
    closeReviewModal();

    try {
      const feedbackId = Number(reviewGetters.getReviewId(state?.value?.review || ({} as ReviewItem)));

      await useSdk().plentysystems.deleteReview({ feedbackId });
      await fetchReviews();
      await fetchAuthenticatedReviews();
    } catch (error) {
      useHandleError(error as ApiError);
    } finally {
      state.value.loading = false;
    }
  };

  const setProductReview: SetProductReview = async (params: UpdateReviewParams) => {
    state.value.loading = true;
    closeReviewModal();

    try {
      await useSdk().plentysystems.setReview(params);
      notifyReviewSaved();
      await refreshReviews();
    } catch (error) {
      useHandleError(error as ApiError);
    } finally {
      state.value.loading = false;
    }
  };

  const openReviewModal = (modalType: string, review?: ReviewItem) => {
    state.value.review = review;
    state.value.modalType = modalType;
    state.value.isReviewModalOpen = true;
  };

  return {
    fetchProductReviews,
    fetchProductAuthenticatedReviews,
    deleteProductReview,
    setProductReview,
    createProductReview,
    fetchReviews,
    fetchAuthenticatedReviews,
    openReviewModal,
    closeReviewModal,
    ...toRefs(state.value),
  };
};
