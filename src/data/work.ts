/**
 * Portfolio: sample ads for brands we invented. One entry = one card and one page at /work/<slug>.
 * Files live in public/media/<id>/: <file>.mp4 and <file>.jpg (poster).
 * After changing scenes run `npm run stills` to cut the scene pictures from the video.
 */
import type { Audience } from './audiences';

export type Niche = 'Beauty' | 'Pets' | 'Kitchen' | 'Home services';

export interface Scene {
  /** Seconds in the video. */
  from: number;
  to: number;
  title: string;
  text: string;
}

export interface AltHook {
  file: string;
  title: string;
  text: string;
}

export interface Project {
  slug: string; // page address, also the media folder
  brand: string;
  product: string;
  niche: Niche;
  /** 'services' puts the ad at the top of /local-services. Left out = online stores. */
  audience?: Audience;
  format: string;
  seconds: number;
  file: string;
  /** One line under the name on cards. */
  idea: string;
  task: string;
  /** The opening in two or three words, then why it was chosen. */
  hook: string;
  whyHook: string;
  scenes: Scene[];
  otherHooks?: AltHook[];
}

export const work: Project[] = [
  {
    slug: 'dewlin', brand: 'Dewlin', product: 'Barrier repair serum', niche: 'Beauty', format: 'Problem to solution', seconds: 15,
    file: 'dewlin_hero_9x16',
    idea: 'Skin that feels tight after washing',
    task: 'Sell a barrier serum to people with dry skin who already own three serums. Most have never heard the words “skin barrier”, so the ad can’t start there.',
    hook: 'Start with the feeling',
    whyHook: 'We open on a face, not a bottle. Anyone with dry skin knows that tight feeling after washing, so they recognize themselves before they read a word. The serum then arrives as the answer.',
    scenes: [
      { from: 0, to: 2.2, title: 'The problem', text: '“Tight after washing?” A question she can answer yes to.' },
      { from: 2.2, to: 4.4, title: 'The reason', text: 'Weak skin barrier, in three words. The bottle enters the frame.' },
      { from: 4.4, to: 6.9, title: 'The product', text: 'No caption here. The label is readable, so it does the talking.' },
      { from: 6.9, to: 9.9, title: 'How to use it', text: 'Three drops on damp skin. Real texture, close up.' },
      { from: 9.9, to: 11.9, title: 'The change', text: 'Same person, same bathroom, different face.' },
      { from: 11.9, to: 14.9, title: 'The offer', text: '20% off, the full range and one button.' },
    ],
  },
  {
    slug: 'squishi', brand: 'Squishi', product: 'Berry Bounce jelly cream', niche: 'Beauty', format: 'Product hero', seconds: 16,
    file: 'squishi_hero_9x16',
    idea: 'A texture you want to touch',
    task: 'Launch a jelly cream in a feed full of white creams. The texture is the difference, and texture is hard to explain in words.',
    hook: 'Show the bounce',
    whyHook: '“Wait for the bounce…” makes a small promise and keeps it two seconds later. People stay to see it happen, and by then they have seen what makes this cream different.',
    scenes: [
      { from: 0, to: 2, title: 'The bounce', text: 'A finger pulls the jelly up and lets go.' },
      { from: 2, to: 4.5, title: 'The drip', text: 'A slow spoonful. The jar stays in frame.' },
      { from: 4.5, to: 8.3, title: 'On skin', text: 'It melts in while you watch. That answers “is it sticky?”' },
      { from: 8.3, to: 10.8, title: 'What’s inside', text: 'Hyaluronic acid and niacinamide, with berries instead of a lab.' },
      { from: 10.8, to: 12.8, title: 'The range', text: 'Three flavors, so there is a choice to make.' },
      { from: 12.8, to: 16, title: 'The close', text: '“Pick your flavor” is easier to say yes to than “buy now”.' },
    ],
  },
  {
    slug: 'kirro', brand: 'Kirro', product: 'Damascus chef’s knife', niche: 'Kitchen', format: 'Product demo', seconds: 14,
    file: 'kirro_hero_9x16',
    idea: 'The weight does the cutting',
    task: 'Sell a premium knife to home cooks who already have one. Every knife brand says “sharp”, so the word no longer means much.',
    hook: 'Prove it first',
    whyHook: 'The blade goes through a tomato under its own weight. Sharpness is easy to claim and hard to believe, so the proof comes before the brand name.',
    scenes: [
      { from: 0, to: 2.6, title: 'The proof', text: '“No pressure. Just weight.” The tomato falls open.' },
      { from: 2.6, to: 5.3, title: 'Again, thinner', text: 'Paper-thin onion. Once could be luck.' },
      { from: 5.3, to: 8, title: 'The object', text: 'Light runs along the steel. No caption, so you look at the knife.' },
      { from: 8, to: 10.6, title: 'The detail', text: 'Herbs cut clean, not bruised. This one is for people who cook.' },
      { from: 10.6, to: 13.9, title: 'The close', text: 'Knife, name, button. Nothing else on the board.' },
    ],
  },
  {
    slug: 'tundro', brand: 'Tundro', product: '40 oz insulated tumbler', niche: 'Kitchen', format: 'Product demo', seconds: 13,
    file: 'tundro_hero_9x16',
    idea: 'Day two, and still ice',
    task: 'Stand out among tumblers that all look alike. The one thing that matters is how long the ice lasts, and that takes a day to show.',
    hook: 'Start at the end',
    whyHook: 'We open on day two, at 7:02 in the morning, with ice still in the cup. It looks like a video from a friend’s car, and it raises a question the rest of the ad answers.',
    scenes: [
      { from: 0, to: 2, title: 'The result', text: '“Day 2, 7:02 AM. Still ice.” Shot like a selfie, not like an ad.' },
      { from: 2, to: 4, title: 'Back to day one', text: 'Ice goes in at 7:00. The clock starts.' },
      { from: 4, to: 5.5, title: 'At the desk', text: 'A handle and one hand: easy to carry.' },
      { from: 5.5, to: 7, title: 'At the gym', text: 'The outside stays dry, so “No sweat” is true of the cup too.' },
      { from: 7, to: 8.5, title: 'In the car', text: 'It fits the cup holder. Buyers of big tumblers always ask.' },
      { from: 8.5, to: 10.5, title: 'Day two again', text: 'The lid comes off and the promise is kept.' },
      { from: 10.5, to: 13.5, title: 'The close', text: 'Three colors and one button.' },
    ],
    otherHooks: [
      { file: 'tundro_H02_9x16', title: 'Side by side', text: 'A glass next to the tumbler: 20 minutes against 24 hours. For people who like to compare.' },
      { file: 'tundro_H03_9x16', title: 'A small annoyance', text: 'The wet ring on a wooden table. For people who don’t care about ice records.' },
    ],
  },
  {
    slug: 'chewdy', brand: 'Chewdy', product: 'Tough toy for power chewers', niche: 'Pets', format: 'Problem to solution', seconds: 14,
    file: 'chewdy_H01_9x16',
    idea: 'The last toy on the list',
    task: 'Reach owners whose dogs destroy everything. They have been let down by “indestructible” toys before, so a big claim would lose them.',
    hook: 'Start with the mess',
    whyHook: '“Toy #14 this month?” is a line these owners already say to themselves. The room full of stuffing explains the problem before the product appears.',
    scenes: [
      { from: 0, to: 2, title: 'The mess', text: 'Stuffing everywhere and a dog who isn’t sorry.' },
      { from: 2, to: 4, title: 'The answer', text: 'The same dog, one toy, still whole.' },
      { from: 4, to: 6, title: 'Fill it', text: 'Peanut butter goes in. Now it is a job, not a toy.' },
      { from: 6, to: 7.5, title: 'Freeze it', text: 'A tip owners can use, and a reason to buy two.' },
      { from: 7.5, to: 9.5, title: 'Tug it', text: 'It holds up when a person pulls too.' },
      { from: 9.5, to: 11, title: 'Rinse it', text: 'Cleaning takes one tap.' },
      { from: 11, to: 14, title: 'The close', text: 'Three colors, one line, one button.' },
    ],
    otherHooks: [
      { file: 'chewdy_H02_9x16', title: 'Result first', text: 'The dog leaps across the lawn with the toy intact. For people who scroll past problems.' },
      { file: 'chewdy_H03_9x16', title: 'Challenge', text: 'A plush toy loses in 30 seconds. For people who enjoy a bit of chaos.' },
    ],
  },
];

export const projectBySlug = (slug: string) => work.find((p) => p.slug === slug)!;
