/**
 * Hook switcher (home, "One product. Three ways in.").
 * Each tab is a full rendered ad with a different opening.
 * Files: public/media/chewdy/chewdy_H01_9x16.mp4 (+ .jpg poster), _H02_, _H03_.
 * The scenes are storyboards: they only show if an mp4 is missing.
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
  id: 'chewdy',
  brand: 'Chewdy',
  product: 'Tough chew toy for power chewers',
};

/** Same body and CTA in all three; only the first seconds change. */
export const hooks: HookVariant[] = [
  { label: 'Hook 1', type: 'Problem first', description: 'The dog lies in a room full of torn plush and stuffing.', file: 'chewdy_H01_9x16', scene: 'chewdy-problem', caption: ['Toy #14', 'this month?'] },
  { label: 'Hook 2', type: 'Result first', description: 'The dog races across the lawn with the toy still whole.', file: 'chewdy_H02_9x16', scene: 'chewdy-presenter', caption: ['A toy that lasts.'] },
  { label: 'Hook 3', type: 'Challenge', description: 'A plush toy gets torn apart in seconds.', file: 'chewdy_H03_9x16', scene: 'chewdy-problem', caption: ['Plush toys?', '30 seconds.'] },
];
