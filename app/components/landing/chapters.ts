import type { StoryName } from './storyAssets';

/** The stops of the landing page, in reading order. The ids are also the anchors. */
export const chapters: { id: StoryName; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'tales', label: 'Tales' },
  { id: 'charm', label: 'Charm' },
  { id: 'raw', label: 'Raw' },
];
