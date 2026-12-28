/**
 * Hook switcher (home, "One product. Three ways in.").
 * Each hook is a full rendered ad; only the first 2 seconds differ.
 * <file>.mp4 is the full ad, <file>_hook.mp4 the silent 2-second opening that loops.
 */
export const hookProduct = { slug: 'chewdy', brand: 'Chewdy' };

export const hooks = [
  { type: 'Problem first', text: 'Starts with the mess every dog owner knows.', file: 'chewdy_H01_9x16' },
  { type: 'Result first', text: 'Starts with the toy in one piece.', file: 'chewdy_H02_9x16' },
  { type: 'Challenge', text: 'Starts with a plush toy that lasts 30 seconds.', file: 'chewdy_H03_9x16' },
];
