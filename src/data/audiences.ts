/** The two kinds of clients. Each has its own page, its own packs and its own request forms; prices are the same. */
import { FREE_AD_PATH, LOCAL_PREFIX, PRICES } from '../config';

export type Audience = 'stores' | 'services';
type Pack = keyof typeof PRICES;

interface AudienceInfo {
  name: string;
  href: string;
  /** Start of the form addresses: /pilot or /local-services/pilot. */
  base: string;
  /** Card on the home page. */
  card: { text: string; send: string; goal: string };
  /** First step: what the client sends us. */
  first: { t: string; d: string };
  cta: string;
}

export const audiences: Record<Audience, AudienceInfo> = {
  stores: {
    name: 'Online stores', href: '/online-stores', base: '',
    card: { text: 'You sell products and want more people to buy them.', send: 'A product link', goal: 'Your product, up close and in use' },
    first: { t: 'Send a product link.', d: 'Two minutes, no call.' },
    cta: 'Send a product link.',
  },
  services: {
    name: 'Local services', href: '/local-services', base: '/local-services',
    card: { text: 'You fix, build or clean, and want people nearby to call.', send: 'Your website and photos of your work', goal: 'The problem you fix and how to reach you' },
    first: { t: 'Send your website.', d: 'Add a few photos of your work. No call.' },
    cta: 'Send your website and a few photos of your work.',
  },
};
export const audienceKeys = Object.keys(audiences) as Audience[];

export const freeAdPath = (a: Audience = 'stores') => audiences[a].base + FREE_AD_PATH;
export const orderPath = (a: Audience, k: Pack) => `${audiences[a].base}/${k}`;
/** Value of `plan` in the database: "pilot" for stores, "local-pilot" for services. */
export const planId = (a: Audience, k: Pack | 'free') => (a === 'services' ? LOCAL_PREFIX : '') + k;

/** /local-services: ideas for the ad. */
export const serviceAds = [
  { t: 'The problem', d: 'A stain on the ceiling, a dripping tap, a breaker that keeps tripping. People who have it stop scrolling.' },
  { t: 'Before and after', d: 'The roof, the yard or the kitchen, built from photos of a job you really did.' },
  { t: 'The right moment', d: 'The first frost, storm season or a move. The ad runs when people need you.' },
  { t: 'Your offer', d: 'A free estimate, a fixed price or a same-day visit, if that’s what you offer.' },
];
