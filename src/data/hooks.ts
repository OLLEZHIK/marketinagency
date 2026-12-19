/**
 * Hook switcher (home, "One product. Three ways in.").
 * Each tab is a full rendered ad with a different opening.
 * Files: public/media/dewlin/dewlin_H01_9x16.mp4 (+ .jpg poster), _H02_, _H03_.
 */
import type { Scene } from '../components/art/Storyboard.astro';

export interface HookVariant {
  label: string; // tab label
  type: string; // one-line hook type
  description: string;
  file: string;
  scene: Scene;
  caption: string[];
}

export const hookProduct = {
  id: 'dewlin',
  brand: 'Dewlin',
  product: 'Barrier-repair face serum',
};

export const hooks: HookVariant[] = [
  { label: 'Hook 1', type: 'Problem close-up', description: 'Opens tight on dry, flaky skin before the serum goes on.', file: 'dewlin_H01_9x16', scene: 'dewlin-h1', caption: ['Dry patches', 'by 3pm?'] },
  { label: 'Hook 2', type: 'Pattern interrupt', description: 'A drop of serum lands on a cold glass surface and spreads.', file: 'dewlin_H02_9x16', scene: 'dewlin-h2', caption: ['Wait for', 'the drop.'] },
  { label: 'Hook 3', type: 'Result first', description: 'Starts on calm, hydrated skin, then rewinds to day one.', file: 'dewlin_H03_9x16', scene: 'dewlin-h3', caption: ['Day 14.', 'No filter.'] },
];
