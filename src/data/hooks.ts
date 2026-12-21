/**
 * Hook switcher (home, "One product. Three ways in.").
 * Each tab is a full rendered ad with a different opening.
 * Files: public/media/tundro/tundro_H01_9x16.mp4 (+ .jpg poster), _H02_, _H03_.
 * The scenes are dewlin storyboards: they only show if an mp4 is missing.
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
  id: 'tundro',
  brand: 'Tundro',
  product: '40 oz insulated tumbler',
};

export const hooks: HookVariant[] = [
  { label: 'Hook 1', type: 'Result first', description: 'A selfie in the car on day two: she shakes the tumbler and the ice still rattles.', file: 'tundro_H01_9x16', scene: 'dewlin-h1', caption: ['Day 2, 7:02 AM.', 'Still ice.'] },
  { label: 'Hook 2', type: 'Split screen', description: 'An ordinary iced-coffee glass sweats into a puddle; the tumbler beside it stays dry.', file: 'tundro_H02_9x16', scene: 'dewlin-h2', caption: ['Glass: 20 min.', 'Tundro: 24 h.'] },
  { label: 'Hook 3', type: 'Satisfying reveal', description: 'Both drinks lift off the desk: a wet ring under the glass, dry wood under the tumbler.', file: 'tundro_H03_9x16', scene: 'dewlin-h3', caption: ['No ring.', 'No sweat.'] },
];
