import { PRICES, DEPOSIT_PERCENT, PARTS, ADS_PER_PLAN, formatPrice } from '../config';

export interface Plan {
  key: keyof typeof PRICES;
  name: string;
  price: string;
  period: string;
  ads: string;
  perAd: string;
  /** First payment, before we start: "$240". */
  start: string;
  /** What is due once the buyer has seen the ads: "$210" or "$280 for each half". */
  rest: string;
  hooks: string;
  formats: string;
  delivery: string;
  /** One line under the price. */
  for: string;
  /** What this plan adds, as a list on the card. */
  points: string[];
  extras: string | null;
  featured: boolean;
}

const perAd = (k: keyof typeof PRICES) => formatPrice(Math.round(PRICES[k] / ADS_PER_PLAN[k]));
const startSum = (k: keyof typeof PRICES) => (PRICES[k] * DEPOSIT_PERCENT) / 100;
const start = (k: keyof typeof PRICES) => formatPrice(startSum(k));
const rest = (k: keyof typeof PRICES) => `${formatPrice((PRICES[k] - startSum(k)) / PARTS[k])}${PARTS[k] > 1 ? ' for each half' : ''}`;

/** "$240 to start, $280 for each half after you’ve seen it". */
export const payParts = (k: keyof typeof PRICES) => `${start(k)} to start, ${rest(k)} after you’ve seen ${PARTS[k] > 1 ? 'it' : 'the ads'}`;

export const plans: Plan[] = [
  {
    key: 'pilot', name: 'Pilot', price: formatPrice(PRICES.pilot), period: 'total',
    ads: `${ADS_PER_PLAN.pilot} ads`, perAd: perAd('pilot'), start: start('pilot'), rest: rest('pilot'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: '5 business days', for: 'Try us on a small order.',
    points: ['3 hooks in every ad', '3 sizes: 9:16, 4:5 and 1:1', 'Ready in 5 business days', 'One round of changes per ad', payParts('pilot')],
    extras: null, featured: false,
  },
  {
    key: 'starter', name: 'Starter', price: formatPrice(PRICES.starter), period: 'total',
    ads: `${ADS_PER_PLAN.starter} ads`, perAd: perAd('starter'), start: start('starter'), rest: rest('starter'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Two halves, dates agreed before you pay', for: 'About a month of new ads.',
    points: ['Everything in Pilot', 'Delivery dates agreed before you pay', payParts('starter')],
    extras: null, featured: true,
  },
  {
    key: 'growth', name: 'Growth', price: formatPrice(PRICES.growth), period: 'total',
    ads: `${ADS_PER_PLAN.growth} ads`, perAd: perAd('growth'), start: start('growth'), rest: rest('growth'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Two halves, dates agreed before you pay',
    for: 'For brands that launch new ads every week.',
    points: ['Everything in Starter', 'Free new hooks for the 3 ads that do worst', payParts('growth')],
    extras: 'Free new hooks for the 3 ads that do worst', featured: false,
  },
];
