import { mount } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import ReviewModal from '../ReviewModal.vue';

const { useCustomerMock, useProductReviewsMock, useSiteSettingsMock } = vi.hoisted(() => ({
  useCustomerMock: vi.fn(),
  useProductReviewsMock: vi.fn(),
  useSiteSettingsMock: vi.fn(),
}));

mockNuxtImport('useCustomer', () => useCustomerMock);
mockNuxtImport('useProductReviews', () => useProductReviewsMock);
mockNuxtImport('useSiteSettings', () => useSiteSettingsMock);
mockNuxtImport('useProducts', () => () => ({ currentProduct: ref({}) }));

const stubs = {
  UiModal: { template: '<div :data-testid="$attrs[\'data-testid\']"><slot /></div>' },
  UiButton: true,
  SfIconClose: true,
  UiDeleteReview: { template: '<div data-testid="delete-review-stub" />' },
  ReviewForm: { template: '<div data-testid="review-form-stub" />' },
  LoginComponent: { template: '<div data-testid="login-stub" />' },
  Register: true,
};

const types = {
  create: 'create-review',
  updateReview: 'update-review',
  updateReply: 'update-reply',
  deleteReview: 'delete-review',
};

const mountModal = (modalType: string, { isAuthorized = false, allowGuests = false } = {}) => {
  useCustomerMock.mockReturnValue({ isAuthorized: ref(isAuthorized) });
  useSiteSettingsMock.mockReturnValue({ getBooleanSetting: () => allowGuests });
  useProductReviewsMock.mockReturnValue({
    isReviewModalOpen: ref(true),
    review: ref({}),
    modalType: ref(modalType),
  });
  return mount(ReviewModal, { global: { stubs } });
};

describe('ReviewModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show the login form to guests when guest reviews are not allowed', () => {
    const wrapper = mountModal(types.create);

    expect(wrapper.find('[data-testid="login-stub"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="review-form-stub"]').exists()).toBe(false);
  });

  it('should show the review form to guests creating a review when guest reviews are allowed', () => {
    const wrapper = mountModal(types.create, { allowGuests: true });

    expect(wrapper.find('[data-testid="review-form-stub"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="login-stub"]').exists()).toBe(false);
  });

  it.each([types.updateReview, types.updateReply, types.deleteReview])(
    'should show the login form to guests for %s even when guest reviews are allowed',
    (modalType) => {
      const wrapper = mountModal(modalType, { allowGuests: true });

      expect(wrapper.find('[data-testid="login-stub"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="review-form-stub"]').exists()).toBe(false);
      expect(wrapper.find('[data-testid="delete-review-stub"]').exists()).toBe(false);
    },
  );

  it('should show the edit form to logged-in customers', () => {
    const wrapper = mountModal(types.updateReview, { isAuthorized: true });

    expect(wrapper.find('[data-testid="review-form-stub"]').exists()).toBe(true);
  });

  it('should show the delete dialog to logged-in customers', () => {
    const wrapper = mountModal(types.deleteReview, { isAuthorized: true });

    expect(wrapper.find('[data-testid="delete-review-stub"]').exists()).toBe(true);
  });
});
