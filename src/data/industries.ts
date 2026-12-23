/** Industries: one entry = one page at /industries/<slug>. Only categories with finished work. */
import type { Shot } from './services';
export interface Industry {
  slug: string;
  name: string;
  title: string;
  lead: string;
  description: string;
  projects: string[];
  shotsTitle: string;
  shots: Shot[];
  hooks: { q: string; why: string }[]; // openings to test, as examples
  careTitle: string;
  care: string;
  faq: string[];
}

export const industries: Industry[] = [
  {
    slug: 'beauty', name: 'Beauty and skincare',
    title: 'Video ads for beauty brands.',
    lead: 'Texture you can almost feel, skin that looks like skin, and a label people can read.',
    description: 'AI video ads for skincare and beauty brands, made from your product photos. Two finished examples, four openings to test and how we handle claims.',
    projects: ['dewlin', 'squishi'],
    shotsTitle: 'What a beauty ad has to show',
    shots: [
      { project: 'dewlin', scene: 1, title: 'A feeling they know', text: 'Tight skin after washing. People buy when they recognize themselves.' },
      { project: 'dewlin', scene: 4, title: 'The texture', text: 'Three drops on damp skin, close up. This is the shot people pause on.' },
      { project: 'squishi', scene: 3, title: 'The finish', text: 'It melts in while you watch, so nobody has to ask if it’s sticky.' },
      { project: 'dewlin', scene: 6, title: 'The range', text: 'Every bottle with a readable label, next to one offer.' },
    ],
    hooks: [
      { q: '“Tight after washing?”', why: 'For people who feel the problem but don’t know its name.' },
      { q: '“Wait for the bounce…”', why: 'For a texture that looks like nothing else in the feed.' },
      { q: 'Three drops, damp skin', why: 'For people who own a serum and use it wrong.' },
      { q: 'The full shelf, then one bottle', why: 'For people who already own too many products.' },
    ],
    careTitle: 'Claims come first',
    care: 'Skincare claims are easy to get wrong. Tell us what you can prove and what you can’t say before we write a word. AI faces present the product. They never play a customer or give a testimonial.',
    faq: ['cheap-ai', 'claims', 'presenters', 'my-product'],
  },
  {
    slug: 'pets', name: 'Pets',
    title: 'Video ads for pet brands.',
    lead: 'A dog that behaves like a dog, and an owner who sees their own living room.',
    description: 'AI video ads for pet brands, made from your product photos. One ad with three finished openings, and four ideas to test.',
    projects: ['chewdy'],
    shotsTitle: 'What a pet ad has to show',
    shots: [
      { project: 'chewdy', scene: 1, title: 'Life at home', text: 'Stuffing everywhere. Owners laugh first and then keep watching.' },
      { project: 'chewdy', scene: 3, title: 'What to do with it', text: 'Peanut butter goes in, and a toy becomes something to work on.' },
      { project: 'chewdy', scene: 5, title: 'That it holds up', text: 'A hard tug from a person says more than a slogan about strength.' },
      { project: 'chewdy', scene: 6, title: 'That it’s easy', text: 'Rinse it under the tap. The owner does the cleaning, so say it.' },
    ],
    hooks: [
      { q: '“Toy #14 this month?”', why: 'For owners tired of buying the same thing again.' },
      { q: 'The leap across the lawn', why: 'For people who scroll past problems.' },
      { q: 'A plush toy that lasts 30 seconds', why: 'For people who enjoy a bit of chaos.' },
      { q: 'Fill, freeze, give', why: 'For owners who want to keep a dog busy.' },
    ],
    careTitle: 'No “indestructible”',
    care: 'Owners have heard that word before and been let down. We show the product being used hard and let them decide. If there are sizes, ages or chewers it isn’t meant for, tell us and we leave them out of the ad.',
    faq: ['all-ai', 'three-hooks', 'claims', 'need'],
  },
  {
    slug: 'kitchen', name: 'Kitchen and home',
    title: 'Video ads for kitchen and home brands.',
    lead: 'One test, one hero shot, one reason to replace the thing they already own.',
    description: 'AI video ads for kitchen and home brands, made from your product photos. Two finished examples and four openings to test.',
    projects: ['tundro', 'kirro'],
    shotsTitle: 'What a kitchen ad has to show',
    shots: [
      { project: 'kirro', scene: 1, title: 'The test', text: 'A tomato opens under the weight of the blade. No claim needed.' },
      { project: 'kirro', scene: 3, title: 'The object', text: 'It will sit on their counter for years, so let them look at it.' },
      { project: 'tundro', scene: 5, title: 'Where it fits', text: 'The cup holder. Small practical answers sell big tumblers.' },
      { project: 'tundro', scene: 6, title: 'The payoff', text: 'The lid comes off on day two and the promise is kept.' },
    ],
    hooks: [
      { q: '“Day 2, 7:02 AM. Still ice.”', why: 'Starts at the end and makes people ask how.' },
      { q: 'A glass next to the tumbler', why: 'For people who like to compare.' },
      { q: 'The wet ring on the table', why: 'For people who don’t care about records.' },
      { q: '“No pressure. Just weight.”', why: 'For home cooks who have heard “sharp” too often.' },
    ],
    careTitle: 'Numbers you can stand behind',
    care: '“24 hours cold” only works if it’s true. Send us the figures you’ve tested and we use those. If you don’t have a number, we show the product doing its job instead.',
    faq: ['my-product', 'claims', 'platforms', 'one-ad'],
  },
];
