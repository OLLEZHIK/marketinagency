/** Ad types: one entry = one page at /services/<slug>, one line in the menu and the footer. */
export interface Shot { project: string; scene: number; title: string; text: string }
export interface AdType {
  slug: string;
  name: string; // menu, cards
  short: string; // one line in the menu and on cards
  title: string; // page heading
  lead: string;
  description: string; // search results
  projects: string[]; // examples, the first one leads
  good: string[];
  other: { text: string; slug: string }; // when another type is the better choice
  shotsTitle: string;
  shots: Shot[];
  faq: string[];
}

export const adTypes: AdType[] = [
  {
    slug: 'problem-solution-ads', name: 'Problem to solution', short: 'Opens on a problem your buyer already has',
    title: 'Ads that start with the problem.',
    lead: 'The viewer recognizes their own problem first. Then your product arrives as the answer.',
    description: 'AI video ads that open on a problem your buyer already has and show your product as the answer. See two finished examples and how they are built.',
    projects: ['dewlin', 'chewdy'],
    good: [
      'Your product fixes something people already complain about.',
      'Buyers have tried other products and been let down.',
      'It takes a sentence or two to explain why your product works.',
    ],
    other: { text: 'If nobody is annoyed by the thing you replace, show what your product does.', slug: 'product-demo-ads' },
    shotsTitle: 'How the Chewdy ad does it',
    shots: [
      { project: 'chewdy', scene: 1, title: 'The problem', text: '“Toy #14 this month?” One look at the room and an owner knows this is about them.' },
      { project: 'chewdy', scene: 2, title: 'The answer', text: 'The same dog with one toy, still whole. No explanation yet.' },
      { project: 'chewdy', scene: 3, title: 'The reason', text: 'Fill it, freeze it, tug it. Each shot gives one reason it lasts.' },
      { project: 'chewdy', scene: 7, title: 'The offer', text: 'Three colors, one line and one button.' },
    ],
    faq: ['three-hooks', 'claims', 'scripts', 'time'],
  },
  {
    slug: 'product-demo-ads', name: 'Product demo', short: 'Shows the product doing its job, up close',
    title: 'Ads that show it working.',
    lead: 'One clear test, up close. The test comes first and the brand name second. We only show what your product really does.',
    description: 'AI product demo ads: one clear test of your product, shown up close, before any claim. See two finished examples and how they are built.',
    projects: ['kirro', 'tundro'],
    good: [
      'The product does something you can see in two seconds.',
      'Every competitor makes the same claim, so you have to show it.',
      'The price is high, and buyers need to see why.',
    ],
    other: { text: 'If the result takes weeks to show, start from what your buyer feels today.', slug: 'problem-solution-ads' },
    shotsTitle: 'How the Kirro ad does it',
    shots: [
      { project: 'kirro', scene: 1, title: 'The test', text: '“No pressure. Just weight.” The tomato falls open before you see a logo.' },
      { project: 'kirro', scene: 2, title: 'Once more', text: 'Paper-thin onion. One cut could be luck, two are not.' },
      { project: 'kirro', scene: 3, title: 'The object', text: 'Light along the steel, no caption. A moment to just look at it.' },
      { project: 'kirro', scene: 5, title: 'The close', text: 'The knife, the name and one button.' },
    ],
    faq: ['my-product', 'cheap-ai', 'one-ad', 'revisions'],
  },
  {
    slug: 'product-hero-ads', name: 'Product hero', short: 'Sells with the picture, not with words',
    title: 'Ads where the product is the star.',
    lead: 'Texture, light and movement, close enough to touch. Few words, because the picture sells it.',
    description: 'AI product hero ads: texture, light and movement up close, with few words. See a finished example and how it is built.',
    projects: ['squishi'],
    good: [
      'The product looks, moves or feels unlike the rest of the shelf.',
      'You are launching something new and need people to notice it.',
      'People buy it because they love how it looks or feels, not to fix a problem.',
    ],
    other: { text: 'If the product looks ordinary but works better, show it working.', slug: 'product-demo-ads' },
    shotsTitle: 'How the Squishi ad does it',
    shots: [
      { project: 'squishi', scene: 1, title: 'The promise', text: '“Wait for the bounce…” It takes two seconds to keep, so people stay.' },
      { project: 'squishi', scene: 2, title: 'The texture', text: 'A slow spoonful with the jar still in frame.' },
      { project: 'squishi', scene: 3, title: 'The use', text: 'It melts into skin while you watch. That answers “is it sticky?”' },
      { project: 'squishi', scene: 5, title: 'The choice', text: 'Three flavors, so the question becomes which one.' },
    ],
    faq: ['my-product', 'all-ai', 'platforms', 'usage'],
  },
];
export const adType = (slug: string) => adTypes.find((t) => t.slug === slug)!;

/** Made to order, no fixed price. */
export const otherVideo = [
  { t: 'Explainers', d: 'What the product is and why it exists, for your website or a launch.' },
  { t: 'Tutorials', d: 'How to use it, step by step, so buyers get it right the first time.' },
  { t: 'AI characters', d: 'One recurring face or mascot for your brand across many videos.' },
  { t: 'Social content', d: 'Short videos for your own feed, not only for ads.' },
];
