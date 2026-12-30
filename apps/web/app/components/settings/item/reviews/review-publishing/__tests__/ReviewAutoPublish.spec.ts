import { mount } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import ReviewAutoPublish from '../ReviewAutoPublish.vue';

const { useSiteSettingsMock } = vi.hoisted(() => ({ useSiteSettingsMock: vi.fn() }));

mockNuxtImport('useSiteSettings', () => useSiteSettingsMock);
mockNuxtImport('getEditorTranslation', () => (key: string) => key);

describe('ReviewAutoPublish', () => {
  const getSetting = vi.fn();
  const updateSetting = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    getSetting.mockReturnValue('');
    useSiteSettingsMock.mockReturnValue({ getSetting, updateSetting });
  });

  it('should read the reviewAutoPublish setting', () => {
    mount(ReviewAutoPublish);

    expect(useSiteSettingsMock).toHaveBeenCalledWith('reviewAutoPublish');
  });

  it('should render all three publishing options', () => {
    const wrapper = mount(ReviewAutoPublish);

    expect(wrapper.find('[data-testid="editor-review-auto-publish-no"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="editor-review-auto-publish-loggedIn"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="editor-review-auto-publish-yes"]').exists()).toBe(true);
  });

  it('should stage the selected option', async () => {
    const wrapper = mount(ReviewAutoPublish);

    await wrapper.find('[data-testid="editor-review-auto-publish-yes"] input').trigger('change');

    expect(updateSetting).toHaveBeenCalledWith('yes');
  });
});
