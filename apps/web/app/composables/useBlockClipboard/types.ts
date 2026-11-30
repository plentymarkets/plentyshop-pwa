import type { FilteredPageBlocks } from '~/utils/blocks/types';

export interface PendingPagePaste extends FilteredPageBlocks {
  /** Page and language the paste was prepared for; a confirmation for any other target is discarded. */
  target: string;
}
