/**
 * Site-wide settings. Every price, link, email and company detail on the
 * site comes from this file. Edit here; no component changes needed.
 *
 * A value of '' (empty string) means "not set yet". Components hide or
 * fall back gracefully for unset values (see README.md).
 */

export const BRAND = 'Plimvy';
export const DOMAIN = 'plimvy.com';
export const SITE_URL = `https://${DOMAIN}`;
export const CONTACT_EMAIL = 'hello@plimvy.com';

/** Tally form URL, e.g. 'https://tally.so/r/abc123'. Empty → mailto fallback. */
export const FREE_AD_FORM_URL = '';

/** Cal.com link for a 15-min call (Google Meet). Empty → "Book a call" buttons are hidden. */
export const BOOKING_URL = '';

export const CURRENCY = { code: 'USD', symbol: '$' } as const;

/** Prices in whole CURRENCY units. Per-ad prices are computed from these. */
export const PRICES = {
  pilot: 300, // one-time, 3 ads
  starter: 800, // one-time, 10 ads
  growth: 1300, // one-time, 20 ads
} as const;

/** Ads included in each plan (used to compute the per-ad price). */
export const ADS_PER_PLAN = {
  pilot: 3,
  starter: 10,
  growth: 20,
} as const;

/**
 * Welcome offer: a brand's first pilot. The free test ad is the first of the three ads; after watching it
 * the buyer pays `price` once and gets the other two. Every later pilot costs PRICES.pilot.
 * `on: false` brings the plain pilot back on every page.
 */
export const WELCOME: { on: boolean; price: number; adLength: string } = {
  on: true,
  price: 100,
  adLength: '10 to 20 seconds',
};

/** Share of the price paid before we start, in percent. The rest is due when the buyer has seen the finished ads. */
export const DEPOSIT_PERCENT = 30;

/** Bigger packs come in equal halves: each one is shown, approved and paid for on its own. */
export const PARTS: Record<keyof typeof PRICES, 1 | 2> = { pilot: 1, starter: 2, growth: 2 };

/**
 * Pay on the site right after the order form. Empty on purpose: we first confirm the product,
 * the ideas and the date by email, and that email carries the payment link.
 * To take the first payment right on the site, put the Stripe link for that amount here.
 */
export const PAYMENT_LINKS: Record<keyof typeof PRICES, string> = {
  pilot: '',
  starter: '',
  growth: '',
};

/** When the free test ad arrives. Used in every place that promises it. */
export const FREE_AD_TIME = '2 business days';
/** Length of a paid ad, used in the FAQ and the terms. */
export const AD_LENGTH = '10 to 30 seconds';

/** Company details for the footer, terms and privacy. Empty → line is omitted. */
export const COMPANY_LEGAL_NAME = 'Zhelitrade OÜ';
export const COMPANY_REG_CODE = '16667746';
export const COMPANY_ADDRESS = 'Veskiposti tn 2-1002, 10138 Tallinn';

/**
 * Where videos and posters are served from. '/media' = files in public/media.
 * Later: 'https://media.plimvy.com' (R2). For a remote base, the build cannot
 * check files exist, so set MEDIA_REMOTE_AVAILABLE to the ids/slugs uploaded,
 * or leave it as 'all' to assume every file is there.
 */
export const MEDIA_BASE_URL = '/media';
export const MEDIA_REMOTE_AVAILABLE: 'all' | string[] = 'all';

/** Cloudflare Web Analytics token. Empty → no analytics script. */
export const CF_ANALYTICS_TOKEN = '';

/** Mailto fallback used while FREE_AD_FORM_URL is empty. */
export const FREE_AD_MAILTO_SUBJECT = 'Free 10-second ad';

// ---- Derived helpers (no need to edit) ----

export const formatPrice = (n: number) =>
  `${CURRENCY.symbol}${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export const mailto = (subject?: string, body?: string) => {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const q = params.toString().replace(/\+/g, '%20');
  return `mailto:${CONTACT_EMAIL}${q ? `?${q}` : ''}`;
};

/** Primary CTA destination for the free ad. */
export const FREE_AD_PATH = '/free-ad';
/** Requests from local services are saved as "local-free", "local-pilot" and so on. */
export const LOCAL_PREFIX = 'local-';
/** Where the pilot is ordered. */
export const PILOT_PATH = '/pilot';

/** Registry code, address and country, without the name. */
export const companyDetails = () =>
  [
    COMPANY_REG_CODE && `registry code ${COMPANY_REG_CODE}`,
    COMPANY_ADDRESS,
    (COMPANY_LEGAL_NAME || COMPANY_ADDRESS) && 'Estonia',
  ]
    .filter(Boolean)
    .join(', ');

/** "Plimvy is a brand of X OÜ, registry code …, address, Estonia". Empty while the name is not set. */
export const companyLine = () =>
  COMPANY_LEGAL_NAME && `${BRAND} is a brand of ${[COMPANY_LEGAL_NAME, companyDetails()].filter(Boolean).join(', ')}`;

/** Payment page for an order, with the buyer's email and our lead number filled in. '' while no link is set. */
export function payUrl(planId: string, email: string, leadId: number | string) {
  const plan = planId.replace(LOCAL_PREFIX, '');
  const link = Object.hasOwn(PAYMENT_LINKS, plan) ? PAYMENT_LINKS[plan as keyof typeof PAYMENT_LINKS] : '';
  if (!link) return '';
  const url = new URL(link);
  url.searchParams.set('prefilled_email', email);
  url.searchParams.set('client_reference_id', `lead-${leadId}`);
  return url.href;
}
