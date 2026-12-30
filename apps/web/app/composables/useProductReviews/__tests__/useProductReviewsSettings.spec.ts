import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import type { CreateReviewParams, UpdateReviewParams } from '@plentymarkets/shop-api';
import { useProductReviews } from '~/composables/useProductReviews';

const { useSdkMock, useNotificationMock, useSiteSettingsMock, useCustomerMock, sdk, send } = vi.hoisted(() => {
  const sdk = {
    doReview: vi.fn(),
    setReview: vi.fn(),
    getReview: vi.fn(),
    getAuthenticatedReview: vi.fn(),
  };
  const send = vi.fn();
  return {
    sdk,
    send,
    useSdkMock: vi.fn(() => ({ plentysystems: sdk })),
    useNotificationMock: vi.fn(() => ({ send })),
    useSiteSettingsMock: vi.fn(),
    useCustomerMock: vi.fn(),
  };
});

mockNuxtImport('useSdk', () => useSdkMock);
mockNuxtImport('useNotification', () => useNotificationMock);
mockNuxtImport('useSiteSettings', () => useSiteSettingsMock);
mockNuxtImport('useCustomer', () => useCustomerMock);

const setup = (autoPublish: string, isAuthorized: boolean) => {
  useSiteSettingsMock.mockReturnValue({ getSetting: () => autoPublish });
  useCustomerMock.mockReturnValue({ isAuthorized: ref(isAuthorized) });
  return useProductReviews(109, 1);
};

describe('useProductReviews review settings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sdk.getReview.mockResolvedValue({ data: { feedbacks: [] } });
    sdk.getAuthenticatedReview.mockResolvedValue({ data: { feedbacks: [] } });
  });

  it('should say the review is pending when reviews are not published automatically', async () => {
    const { createProductReview } = setup(REVIEW_AUTO_PUBLISH_NO, true);

    await createProductReview({} as CreateReviewParams);

    expect(send).toHaveBeenCalledWith(expect.objectContaining({ type: 'positive' }));
    expect(send.mock.calls[0]![0].message).toBe(t('review.notification.successPendingApproval'));
  });

  it('should say the review is pending for guests when only logged-in reviews are published', async () => {
    const { createProductReview } = setup(REVIEW_AUTO_PUBLISH_LOGGED_IN, false);

    await createProductReview({} as CreateReviewParams);

    expect(send.mock.calls[0]![0].message).toBe(t('review.notification.successPendingApproval'));
  });

  it('should say the review was submitted when reviews are published automatically', async () => {
    const { createProductReview } = setup(REVIEW_AUTO_PUBLISH_YES, false);

    await createProductReview({} as CreateReviewParams);

    expect(send.mock.calls[0]![0].message).toBe(t('review.notification.success'));
  });

  it('should say an edited review is pending when reviews are not published automatically', async () => {
    const { setProductReview } = setup(REVIEW_AUTO_PUBLISH_NO, true);

    await setProductReview({} as UpdateReviewParams);

    expect(send.mock.calls[0]![0].message).toBe(t('review.notification.successPendingApproval'));
  });

  it('should not load own reviews for guests after a review is submitted', async () => {
    const { createProductReview } = setup(REVIEW_AUTO_PUBLISH_YES, false);

    await createProductReview({} as CreateReviewParams);

    expect(sdk.getAuthenticatedReview).not.toHaveBeenCalled();
  });

  it('should load own reviews for logged-in customers after a review is submitted', async () => {
    const { createProductReview } = setup(REVIEW_AUTO_PUBLISH_YES, true);

    await createProductReview({} as CreateReviewParams);

    expect(sdk.getAuthenticatedReview).toHaveBeenCalled();
  });
});
