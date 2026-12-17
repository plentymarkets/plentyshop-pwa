import type { Ref } from 'vue';
import { describe, it, expect, vi } from 'vitest';
import { createSiteSettingsLogic } from '../../createSiteSettingsLogic';
import type { UseSiteSettingsDeps, UseSiteSettingsState } from '../../types';

const noop = () => undefined;

const makeState = (overrides: Partial<UseSiteSettingsState> = {}): Ref<UseSiteSettingsState> =>
  ref({
    data: {},
    loading: false,
    initialData: {},
    backendKeys: [],
    ...overrides,
  }) as Ref<UseSiteSettingsState>;

const makeDeps = (overrides: Partial<UseSiteSettingsDeps> = {}): UseSiteSettingsDeps => ({
  sdk: {
    plentysystems: {
      setConfiguration: vi.fn().mockResolvedValue({ data: [] }),
    },
  },
  runtimeConfigPublic: {},
  settingsConfigKeys: [],
  ...overrides,
});

describe('createSiteSettingsLogic', () => {
  describe('getSetting', () => {
    it('returns an empty string when no setting key was provided', () => {
      const logic = createSiteSettingsLogic(undefined, makeState(), makeDeps());

      expect(logic.getSetting()).toBe('');
    });

    it('returns the value from initialData when data has no override', () => {
      const state = makeState({ initialData: { useAvif: false } });
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      expect(logic.getSetting()).toBe('false');
    });

    it('prefers the value from data over initialData', () => {
      const state = makeState({ data: { useAvif: 'true' }, initialData: { useAvif: false } });
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      expect(logic.getSetting()).toBe('true');
    });

    it('returns an empty string when the setting is not present anywhere', () => {
      const logic = createSiteSettingsLogic('missingKey', makeState(), makeDeps());

      expect(logic.getSetting()).toBe('');
    });
  });

  describe('getBooleanSetting', () => {
    it('returns true for the native boolean true from initialData', () => {
      const state = makeState({ initialData: { enabled: true } });
      const logic = createSiteSettingsLogic('enabled', state, makeDeps());

      expect(logic.getBooleanSetting()).toBe(true);
    });

    it('returns false for the native boolean false from initialData', () => {
      const state = makeState({ initialData: { enabled: false } });
      const logic = createSiteSettingsLogic('enabled', state, makeDeps());

      expect(logic.getBooleanSetting()).toBe(false);
    });

    it('returns the fallback when the setting is not set', () => {
      const state = makeState({ initialData: {} });
      const logic = createSiteSettingsLogic('enabled', state, makeDeps());

      expect(logic.getBooleanSetting(true)).toBe(true);
    });

    it('returns true after updateSetting writes the string "true"', () => {
      const state = makeState({ initialData: { enabled: false } });
      const logic = createSiteSettingsLogic('enabled', state, makeDeps());

      logic.updateSetting('true');

      expect(logic.getBooleanSetting()).toBe(true);
    });

    it('returns false after updateSetting writes the string "false" (not the string-truthy bug)', () => {
      const state = makeState({ initialData: { enabled: true } });
      const logic = createSiteSettingsLogic('enabled', state, makeDeps());

      logic.updateSetting('false');

      expect(logic.getBooleanSetting()).toBe(false);
    });
  });

  describe('getNumberSetting', () => {
    it('returns the parsed number when the setting is numeric', () => {
      const state = makeState({ initialData: { categoryId: '42' } });
      const logic = createSiteSettingsLogic('categoryId', state, makeDeps());

      expect(logic.getNumberSetting()).toBe(42);
    });

    it('returns the default fallback of 0 when the setting is empty', () => {
      const logic = createSiteSettingsLogic('categoryId', makeState(), makeDeps());

      expect(logic.getNumberSetting()).toBe(0);
    });

    it('returns the provided fallback when the setting is empty', () => {
      const logic = createSiteSettingsLogic('itemCanonicalId', makeState(), makeDeps());

      expect(logic.getNumberSetting(-1)).toBe(-1);
    });

    it('returns the fallback instead of 0 when the setting is whitespace only', () => {
      const state = makeState({ initialData: { categoryId: '  \t' } });
      const logic = createSiteSettingsLogic('categoryId', state, makeDeps());

      expect(logic.getNumberSetting(7)).toBe(7);
    });

    it('returns the fallback when the setting is not a valid number', () => {
      const state = makeState({ initialData: { categoryId: 'not-a-number' } });
      const logic = createSiteSettingsLogic('categoryId', state, makeDeps());

      expect(logic.getNumberSetting(7)).toBe(7);
    });

    it('returns 0 as the actual value rather than falling back when the setting is legitimately 0', () => {
      const state = makeState({ initialData: { passwordMinLength: 0 } });
      const logic = createSiteSettingsLogic('passwordMinLength', state, makeDeps());

      expect(logic.getNumberSetting(8)).toBe(0);
    });
  });

  describe('getJsonSetting', () => {
    it('returns an empty array when no setting key was provided', () => {
      const logic = createSiteSettingsLogic(undefined, makeState(), makeDeps());

      expect(logic.getJsonSetting()).toEqual([]);
    });

    it('parses the default value from initialData', () => {
      const state = makeState({ initialData: { availableSortingOptions: ['a', 'b'] } });
      const logic = createSiteSettingsLogic('availableSortingOptions', state, makeDeps());

      expect(logic.getJsonSetting()).toEqual(['a', 'b']);
    });

    it('parses the overridden value from data', () => {
      const state = makeState({
        data: { availableSortingOptions: JSON.stringify(['c']) },
        initialData: { availableSortingOptions: ['a', 'b'] },
      });
      const logic = createSiteSettingsLogic('availableSortingOptions', state, makeDeps());

      expect(logic.getJsonSetting()).toEqual(['c']);
    });
  });

  describe('updateSetting', () => {
    it('writes the value into state.data under the setting key', () => {
      const state = makeState();
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      logic.updateSetting('true');

      expect(state.value.data.useAvif).toBe('true');
    });

    it('does nothing when no setting key was provided', () => {
      const state = makeState();
      const logic = createSiteSettingsLogic(undefined, state, makeDeps());

      logic.updateSetting('true');

      expect(state.value.data).toEqual({});
    });
  });

  describe('setInitialData', () => {
    it('parses JSON-encoded string values from the API', () => {
      const state = makeState();
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      logic.setInitialData([{ key: 'useAvif', originalKey: 'useAvif', value: 'true' }]);

      expect(state.value.initialData.useAvif).toBe(true);
    });

    it('keeps non-JSON string values as-is', () => {
      const state = makeState();
      const logic = createSiteSettingsLogic('storename', state, makeDeps());

      logic.setInitialData([{ key: 'storename', originalKey: 'storename', value: 'PlentyONE GmbH' }]);

      expect(state.value.initialData.storename).toBe('PlentyONE GmbH');
    });

    it('merges the runtime config defaults with the fetched settings', () => {
      const state = makeState();
      const deps = makeDeps({ runtimeConfigPublic: { useWebp: true } });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      logic.setInitialData([{ key: 'useAvif', originalKey: 'useAvif', value: 'true' }]);

      expect(state.value.initialData).toEqual({ useWebp: true, useAvif: true });
    });

    it('records which keys were actually returned by the backend', () => {
      const state = makeState();
      const deps = makeDeps({ runtimeConfigPublic: { useWebp: true } });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      logic.setInitialData([{ key: 'useAvif', originalKey: 'useAvif', value: 'true' }]);

      expect(state.value.backendKeys).toEqual(['useAvif']);
    });

    it('writes unpersisted frontend defaults into data immediately, without waiting for save', () => {
      const state = makeState();
      const deps = makeDeps({
        runtimeConfigPublic: { useAvif: 'true', defaultSortingOption: 'sorting.price.avg_asc' },
        settingsConfigKeys: ['useAvif', 'defaultSortingOption'],
      });
      const logic = createSiteSettingsLogic('defaultSortingOption', state, deps);

      logic.setInitialData([{ key: 'useAvif', originalKey: 'useAvif', value: 'true' }]);

      expect(state.value.data.defaultSortingOption).toBe('sorting.price.avg_asc');
      expect(logic.settingsIsDirty.value).toBe(true);
      expect(logic.dirtyKeys.value).toEqual(['defaultSortingOption']);
    });

    it('does not mark anything dirty when every setting already has a backend value', () => {
      const state = makeState();
      const deps = makeDeps({
        runtimeConfigPublic: { useAvif: 'true' },
        settingsConfigKeys: ['useAvif'],
      });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      logic.setInitialData([{ key: 'useAvif', originalKey: 'useAvif', value: 'true' }]);

      expect(state.value.data).toEqual({});
      expect(logic.settingsIsDirty.value).toBe(false);
    });
  });

  describe('settingsIsDirty / dirtyKeys', () => {
    it('is not dirty when data has no overrides', () => {
      const state = makeState({ initialData: { useAvif: false } });
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      expect(logic.settingsIsDirty.value).toBe(false);
      expect(logic.dirtyKeys.value).toEqual([]);
    });

    it('is dirty when data differs from initialData', () => {
      const state = makeState({ data: { useAvif: 'true' }, initialData: { useAvif: false } });
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      expect(logic.settingsIsDirty.value).toBe(true);
      expect(logic.dirtyKeys.value).toEqual(['useAvif']);
    });

    it('is not dirty when the changed value matches a backend-confirmed initial value', () => {
      const state = makeState({ data: { useAvif: false }, initialData: { useAvif: false }, backendKeys: ['useAvif'] });
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      expect(logic.settingsIsDirty.value).toBe(false);
    });

    it('is dirty when a value matches initialData but the backend has no confirmed value for it yet', () => {
      const state = makeState({ data: { useAvif: false }, initialData: { useAvif: false }, backendKeys: [] });
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      expect(logic.settingsIsDirty.value).toBe(true);
      expect(logic.dirtyKeys.value).toEqual(['useAvif']);
    });
  });

  describe('saveSiteSettings', () => {
    it('sends stringified settings to the SDK and merges data into initialData on success', async () => {
      const setConfiguration = vi.fn().mockResolvedValue({ data: [] });
      const state = makeState({ data: { useAvif: 'true' }, initialData: { useAvif: false } });
      const deps = makeDeps({ sdk: { plentysystems: { setConfiguration } } });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      const result = await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledWith({ settings: [{ key: 'useAvif', value: 'true' }] });
      expect(state.value.initialData.useAvif).toBe('true');
      expect(result).toBe(true);
    });

    it('sets loading to false after the call settles', async () => {
      const state = makeState({ data: { useAvif: 'true' } });
      const logic = createSiteSettingsLogic('useAvif', state, makeDeps());

      await logic.saveSiteSettings();

      expect(state.value.loading).toBe(false);
    });

    it('logs the error and returns false on failure', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(noop);
      const setConfiguration = vi.fn().mockRejectedValue(new Error('network error'));
      const state = makeState({ data: { useAvif: 'true' } });
      const deps = makeDeps({ sdk: { plentysystems: { setConfiguration } } });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      const result = await logic.saveSiteSettings();

      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(state.value.loading).toBe(false);
      expect(result).toBe(false);

      consoleErrorSpy.mockRestore();
    });

    it('also persists settings that only exist as a frontend default and were never saved to the backend', async () => {
      const setConfiguration = vi.fn().mockResolvedValue({ data: [] });
      const state = makeState({
        data: { useAvif: 'true' },
        initialData: { useAvif: false, defaultSortingOption: 'sorting.price.avg_asc' },
        backendKeys: ['useAvif'],
      });
      const deps = makeDeps({
        sdk: { plentysystems: { setConfiguration } },
        settingsConfigKeys: ['useAvif', 'defaultSortingOption'],
      });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledWith({
        settings: [
          { key: 'defaultSortingOption', value: 'sorting.price.avg_asc' },
          { key: 'useAvif', value: 'true' },
        ],
      });
      expect(state.value.initialData.defaultSortingOption).toBe('sorting.price.avg_asc');
    });

    it('does not persist a frontend default that is an empty string', async () => {
      const setConfiguration = vi.fn().mockResolvedValue({ data: [] });
      const state = makeState({
        data: { useAvif: 'true' },
        initialData: { useAvif: false, contactShopEmail: '' },
        backendKeys: ['useAvif'],
      });
      const deps = makeDeps({
        sdk: { plentysystems: { setConfiguration } },
        settingsConfigKeys: ['useAvif', 'contactShopEmail'],
      });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledWith({ settings: [{ key: 'useAvif', value: 'true' }] });
    });

    it('still persists an explicitly edited empty string value', async () => {
      const setConfiguration = vi.fn().mockResolvedValue({ data: [] });
      const state = makeState({
        data: { contactShopEmail: '' },
        initialData: { contactShopEmail: 'shop@example.com' },
        backendKeys: ['contactShopEmail'],
      });
      const deps = makeDeps({
        sdk: { plentysystems: { setConfiguration } },
        settingsConfigKeys: ['contactShopEmail'],
      });
      const logic = createSiteSettingsLogic('contactShopEmail', state, deps);

      await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledWith({ settings: [{ key: 'contactShopEmail', value: '' }] });
    });

    it('does not resend a default that the backend already has a value for', async () => {
      const setConfiguration = vi.fn().mockResolvedValue({ data: [] });
      const state = makeState({
        data: { useAvif: 'true' },
        initialData: { useAvif: false, defaultSortingOption: 'sorting.price.avg_asc' },
        backendKeys: ['useAvif', 'defaultSortingOption'],
      });
      const deps = makeDeps({
        sdk: { plentysystems: { setConfiguration } },
        settingsConfigKeys: ['useAvif', 'defaultSortingOption'],
      });
      const logic = createSiteSettingsLogic('useAvif', state, deps);

      await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledWith({ settings: [{ key: 'useAvif', value: 'true' }] });
    });

    it('does not resend an auto-merged default again on a second save, and clears dirty state', async () => {
      const setConfiguration = vi.fn().mockResolvedValue({ data: [] });
      const state = makeState({
        initialData: { defaultSortingOption: 'sorting.price.avg_asc' },
        backendKeys: [],
      });
      const deps = makeDeps({
        sdk: { plentysystems: { setConfiguration } },
        settingsConfigKeys: ['defaultSortingOption'],
      });
      const logic = createSiteSettingsLogic('defaultSortingOption', state, deps);

      // Simulates setInitialData() having already merged the unpersisted default into data.
      state.value.data = { defaultSortingOption: 'sorting.price.avg_asc' };

      await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledTimes(1);
      expect(logic.settingsIsDirty.value).toBe(false);

      await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledTimes(2);
      expect(setConfiguration).toHaveBeenNthCalledWith(2, { settings: [] });
    });

    it('JSON-stringifies non-string values before sending them to the SDK', async () => {
      const setConfiguration = vi.fn().mockResolvedValue({ data: [] });
      const state = makeState({ data: { defaultB2BClassIds: ['1', '2'] } });
      const deps = makeDeps({ sdk: { plentysystems: { setConfiguration } } });
      const logic = createSiteSettingsLogic('defaultB2BClassIds', state, deps);

      await logic.saveSiteSettings();

      expect(setConfiguration).toHaveBeenCalledWith({
        settings: [{ key: 'defaultB2BClassIds', value: JSON.stringify(['1', '2']) }],
      });
    });
  });
});
