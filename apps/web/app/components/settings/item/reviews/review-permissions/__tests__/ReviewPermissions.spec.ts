import { mount } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import ReviewPermissions from '../ReviewPermissions.vue';

const { useSiteSettingsMock } = vi.hoisted(() => ({ useSiteSettingsMock: vi.fn() }));

mockNuxtImport('useSiteSettings', () => useSiteSettingsMock);
mockNuxtImport('getEditorTranslation', () => (key: string) => key);

describe('ReviewPermissions', () => {
  const values: Record<string, string> = {};
  const updateSetting: Record<string, ReturnType<typeof vi.fn>> = {};

  const storeValue = (key: string) => (value: string) => {
    values[key] = value;
  };

  const withoutPurchaseSwitch = (wrapper: ReturnType<typeof mount>) =>
    wrapper.find('[data-testid="editor-review-allow-without-purchase"]').element as HTMLInputElement;

  beforeEach(() => {
    vi.clearAllMocks();
    values.reviewAllowGuests = 'false';
    values.reviewAllowWithoutPurchase = 'false';
    useSiteSettingsMock.mockImplementation((key: string) => {
      updateSetting[key] = vi.fn(storeValue(key));
      return {
        getBooleanSetting: () => values[key] === 'true',
        updateSetting: updateSetting[key],
      };
    });
  });

  it('should stage true for both settings when guest reviews are enabled', async () => {
    const wrapper = mount(ReviewPermissions);

    await wrapper.find('[data-testid="editor-review-allow-guests"]').setValue(true);

    expect(updateSetting.reviewAllowGuests).toHaveBeenCalledWith('true');
    expect(updateSetting.reviewAllowWithoutPurchase).toHaveBeenCalledWith('true');
  });

  it('should show reviews without a purchase as on and disabled while guest reviews are allowed', () => {
    values.reviewAllowGuests = 'true';

    const wrapper = mount(ReviewPermissions);

    expect(withoutPurchaseSwitch(wrapper).checked).toBe(true);
    expect(withoutPurchaseSwitch(wrapper).disabled).toBe(true);
    expect(wrapper.find('[data-testid="editor-review-without-purchase-hint"]').exists()).toBe(true);
  });

  it('should let reviews without a purchase be changed while guest reviews are not allowed', async () => {
    const wrapper = mount(ReviewPermissions);

    expect(withoutPurchaseSwitch(wrapper).disabled).toBe(false);
    expect(wrapper.find('[data-testid="editor-review-without-purchase-hint"]').exists()).toBe(false);

    await wrapper.find('[data-testid="editor-review-allow-without-purchase"]').setValue(true);

    expect(updateSetting.reviewAllowWithoutPurchase).toHaveBeenCalledWith('true');
  });

  it('should not change reviews without a purchase when guest reviews are disabled', async () => {
    values.reviewAllowGuests = 'true';
    values.reviewAllowWithoutPurchase = 'true';
    const wrapper = mount(ReviewPermissions);

    await wrapper.find('[data-testid="editor-review-allow-guests"]').setValue(false);

    expect(updateSetting.reviewAllowGuests).toHaveBeenCalledWith('false');
    expect(updateSetting.reviewAllowWithoutPurchase).not.toHaveBeenCalled();
  });
});
