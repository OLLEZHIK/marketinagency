/**
 * Portfolio. The first items are real ads from the studio's Google Drive (Samples folder);
 * the rest are spec ads for invented brands (Dewlin, Chewdy, Whiskit) shown as storyboards until filled.
 * Files go in public/media/<id>/<file>.mp4 plus <file>.jpg (poster).
 * Each item is a video slot: until the mp4 is there, a storyboard frame shows.
 * Slot list: README "Video slots". Open any page with ?slots to see the map.
 */
import type { Scene } from '../components/art/Storyboard.astro';

export type Niche = 'Beauty' | 'Food' | 'Brand' | 'Pets' | 'Kitchen';

export interface WorkItem {
  id: string; // brand id = media folder
  brand: string;
  product: string;
  niche: Niche;
  format: string; // e.g. 'Product hero'
  seconds: number;
  file: string; // file stem in public/media/<id>/
  /** Drawn storyboard frame shown until the video file exists. */
  scene: Scene;
  /** On-screen hook caption, one string per line (keep lines short). */
  caption: string[];
}

export const NICHES: Niche[] = ['Beauty', 'Food', 'Brand', 'Pets', 'Kitchen'];

export const work: WorkItem[] = [
  // Real ads (scene is only a fallback if the file goes missing).
  { id: 'erayba', brand: 'Erayba', product: 'Ayurvedic and detox shampoo', niche: 'Beauty', format: 'Product hero', seconds: 6, file: 'erayba_hero', scene: 'dewlin-hero', caption: [] },
  { id: 'mr-sushi', brand: 'MR Sushi', product: 'Sushi delivery', niche: 'Food', format: 'Promo', seconds: 12, file: 'mr-sushi_promo', scene: 'whiskit-hero', caption: [] },
  { id: 'bastiriver', brand: 'Bastırıver', product: 'Brand spot with a presenter', niche: 'Brand', format: 'Presenter', seconds: 5, file: 'bastiriver_presenter', scene: 'dewlin-presenter', caption: [] },
  { id: 'dewlin', brand: 'Dewlin', product: 'Barrier-repair face serum', niche: 'Beauty', format: 'Product hero', seconds: 15, file: 'dewlin_hero_9x16', scene: 'dewlin-hero', caption: ['Skin tight', 'after washing?'] },
  { id: 'chewdy', brand: 'Chewdy', product: 'Tough chew toy for power chewers', niche: 'Pets', format: 'Problem to solution', seconds: 20, file: 'chewdy_problem-solution_9x16', scene: 'chewdy-problem', caption: ['Toy #14', 'this month?'] },
  { id: 'whiskit', brand: 'Whiskit', product: 'Rechargeable handheld milk frother', niche: 'Kitchen', format: 'Product hero', seconds: 12, file: 'whiskit_hero_9x16', scene: 'whiskit-hero', caption: ['Café foam', 'in 15 seconds'] },
  { id: 'dewlin', brand: 'Dewlin', product: 'Barrier-repair face serum', niche: 'Beauty', format: 'Presenter demo', seconds: 25, file: 'dewlin_presenter_9x16', scene: 'dewlin-presenter', caption: ['3 drops,', 'morning and night'] },
  { id: 'chewdy', brand: 'Chewdy', product: 'Tough chew toy for power chewers', niche: 'Pets', format: 'Presenter demo', seconds: 25, file: 'chewdy_presenter_9x16', scene: 'chewdy-presenter', caption: ['Built for', 'power chewers'] },
  { id: 'whiskit', brand: 'Whiskit', product: 'Rechargeable handheld milk frother', niche: 'Kitchen', format: 'Mascot', seconds: 15, file: 'whiskit_mascot_9x16', scene: 'whiskit-mascot', caption: ['Hi, I’m Whisk.'] },
  { id: 'dewlin', brand: 'Dewlin', product: 'Barrier-repair face serum', niche: 'Beauty', format: 'Hook set (H1–H3)', seconds: 15, file: 'dewlin_hookset_9x16', scene: 'dewlin-hookset', caption: [] },
];

