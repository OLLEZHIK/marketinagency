/**
 * Spec portfolio. These brands are invented: no real brand, logo or person.
 * Files go in public/media/<id>/<file>.mp4 plus <file>.jpg (poster).
 * Missing files show a placeholder automatically.
 */
export type Niche = 'Skincare' | 'Pets' | 'Kitchen';

export interface WorkItem {
  id: string; // brand id = media folder
  brand: string;
  product: string;
  niche: Niche;
  format: string; // e.g. 'Product hero'
  seconds: number;
  file: string; // file stem in public/media/<id>/
  /** Placeholder panel colour while the video is missing. */
  tone: 'plum' | 'ink';
}

export const NICHES: Niche[] = ['Skincare', 'Pets', 'Kitchen'];

export const work: WorkItem[] = [
  { id: 'dewlin', brand: 'Dewlin', product: 'Barrier-repair face serum', niche: 'Skincare', format: 'Product hero', seconds: 15, file: 'dewlin_hero_9x16', tone: 'plum' },
  { id: 'chewdy', brand: 'Chewdy', product: 'Tough chew toy for power chewers', niche: 'Pets', format: 'Problem → solution', seconds: 20, file: 'chewdy_problem-solution_9x16', tone: 'ink' },
  { id: 'whiskit', brand: 'Whiskit', product: 'Rechargeable handheld milk frother', niche: 'Kitchen', format: 'Product hero', seconds: 12, file: 'whiskit_hero_9x16', tone: 'plum' },
  { id: 'dewlin', brand: 'Dewlin', product: 'Barrier-repair face serum', niche: 'Skincare', format: 'Presenter demo', seconds: 25, file: 'dewlin_presenter_9x16', tone: 'ink' },
  { id: 'chewdy', brand: 'Chewdy', product: 'Tough chew toy for power chewers', niche: 'Pets', format: 'Presenter demo', seconds: 25, file: 'chewdy_presenter_9x16', tone: 'plum' },
  { id: 'whiskit', brand: 'Whiskit', product: 'Rechargeable handheld milk frother', niche: 'Kitchen', format: 'Mascot', seconds: 15, file: 'whiskit_mascot_9x16', tone: 'ink' },
  { id: 'dewlin', brand: 'Dewlin', product: 'Barrier-repair face serum', niche: 'Skincare', format: 'Hook set (H1–H3)', seconds: 15, file: 'dewlin_hookset_9x16', tone: 'plum' },
];

/** Items shown in the hero (the middle one gets preload="metadata"). */
export const heroItems = [work[2], work[0], work[1]]; // middle (front) phone = Dewlin; it is the one shown on mobile
