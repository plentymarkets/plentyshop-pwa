import { mount } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import ReviewEmptyStars from '../ReviewEmptyStars.vue';

const { useSiteSettingsMock } = vi.hoisted(() => ({ useSiteSettingsMock: vi.fn() }));

mockNuxtImport('useSiteSettings', () => useSiteSettingsMock);
mockNuxtImport('getEditorTranslation', () => (key: string) => key);

describe('ReviewEmptyStars', () => {
  const getBooleanSetting = vi.fn();
  const updateSetting = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    getBooleanSetting.mockImplementation((fallback = false) => fallback);
    useSiteSettingsMock.mockReturnValue({ getBooleanSetting, updateSetting });
  });

  it('should be enabled by default', () => {
    const wrapper = mount(ReviewEmptyStars);

    expect(getBooleanSetting).toHaveBeenCalledWith(true);
    expect((wrapper.find('[data-testid="editor-review-show-empty-stars"]').element as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it('should stage false when empty stars are disabled', async () => {
    const wrapper = mount(ReviewEmptyStars);

    await wrapper.find('[data-testid="editor-review-show-empty-stars"]').setValue(false);

    expect(updateSetting).toHaveBeenCalledWith('false');
  });
});
