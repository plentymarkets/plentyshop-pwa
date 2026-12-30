import { mount } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import ReviewPermissions from '../ReviewPermissions.vue';

const { useSiteSettingsMock } = vi.hoisted(() => ({ useSiteSettingsMock: vi.fn() }));

mockNuxtImport('useSiteSettings', () => useSiteSettingsMock);
mockNuxtImport('getEditorTranslation', () => (key: string) => key);

describe('ReviewPermissions', () => {
  const settings: Record<
    string,
    { getBooleanSetting: ReturnType<typeof vi.fn>; updateSetting: ReturnType<typeof vi.fn> }
  > = {};

  beforeEach(() => {
    vi.clearAllMocks();
    useSiteSettingsMock.mockImplementation((key: string) => {
      settings[key] = { getBooleanSetting: vi.fn().mockReturnValue(false), updateSetting: vi.fn() };
      return settings[key];
    });
  });

  it('should stage true when guest reviews are enabled', async () => {
    const wrapper = mount(ReviewPermissions);

    await wrapper.find('[data-testid="editor-review-allow-guests"]').setValue(true);

    expect(settings.reviewAllowGuests?.updateSetting).toHaveBeenCalledWith('true');
  });

  it('should stage true when reviews without a purchase are enabled', async () => {
    const wrapper = mount(ReviewPermissions);

    await wrapper.find('[data-testid="editor-review-allow-without-purchase"]').setValue(true);

    expect(settings.reviewAllowWithoutPurchase?.updateSetting).toHaveBeenCalledWith('true');
  });
});
