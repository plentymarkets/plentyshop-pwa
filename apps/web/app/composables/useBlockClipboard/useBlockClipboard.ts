/**
 * Copies and pastes the body of an editable page (header and footer excluded) via the system clipboard.
 * Pasting is two steps: `requestPaste` reads and checks the clipboard and exposes the result as `pendingPaste`
 * for a confirmation, then `confirmPaste` replaces the page body.
 */
export const useBlockClipboard = () => {
  const pendingPaste = useState<PendingPagePaste | null>('useBlockClipboard', () => null);
  const { pageBlocks, updateBlocks, cancelCleanDataSync } = useBlocks();
  const { closeBlocksConfigurationDrawer } = useSiteConfiguration();
  const route = useRoute();
  const { $i18n } = useNuxtApp();
  const { isEditingEnabled } = useEditor();
  const { send } = useNotification();
  const { blocksLists, blocksListContext, getBlocksLists } = useBlocksList();

  const getTarget = () => `${route.path}|${$i18n.locale.value}`;

  const copyPageBlocks = async () => {
    try {
      await navigator.clipboard.writeText(serializePageTemplate(pageBlocks.value));
      send({ message: getEditorUITranslation('pageTemplateCopied'), type: 'positive' });
      return true;
    } catch {
      send({ message: getEditorUITranslation('pageTemplateCopyError'), type: 'negative' });
      return false;
    }
  };

  const requestPaste = async () => {
    const target = getTarget();
    try {
      const blocks = parsePageTemplate(await navigator.clipboard.readText());
      if (!blocks) {
        send({ message: getEditorUITranslation('pageTemplateInvalid'), type: 'negative' });
        return false;
      }
      if (!blocksListContext.value) {
        send({ message: getEditorUITranslation('pageTemplateContextUnknown'), type: 'negative' });
        return false;
      }
      if (!Object.keys(blocksLists.value).length) {
        await getBlocksLists();
      }
      if (target !== getTarget()) {
        return false;
      }
      pendingPaste.value = {
        ...filterBlocksForContext(blocks, blocksListContext.value, getBlockAccessMap(blocksLists.value), (name) =>
          Boolean(getBlockLoader(name)),
        ),
        target,
      };
      return true;
    } catch {
      send({ message: getEditorUITranslation('pageTemplatePasteError'), type: 'negative' });
      return false;
    }
  };

  const cancelPaste = () => {
    pendingPaste.value = null;
  };

  const confirmPaste = () => {
    const pending = pendingPaste.value;
    if (!pending) {
      return;
    }
    pendingPaste.value = null;
    if (pending.target !== getTarget()) {
      return;
    }
    try {
      const blocks = deepClone(pending.blocks);
      regenerateBlockUuids(blocks);
      migrateAllBlocks(blocks);
      cancelCleanDataSync();
      updateBlocks(blocks);
      closeBlocksConfigurationDrawer();
      isEditingEnabled.value = true;
      send({ message: getEditorUITranslation('pageTemplatePasted'), type: 'positive' });
    } catch {
      send({ message: getEditorUITranslation('pageTemplatePasteError'), type: 'negative' });
    }
  };

  return { pendingPaste, copyPageBlocks, requestPaste, cancelPaste, confirmPaste };
};
