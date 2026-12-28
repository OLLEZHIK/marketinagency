import { PRICES, ADS_PER_PLAN, formatPrice } from '../config';

export interface Plan {
  key: keyof typeof PRICES;
  name: string;
  price: string;
  period: string;
  ads: string;
  perAd: string;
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

export const plans: Plan[] = [
  {
    key: 'pilot', name: 'Pilot', price: formatPrice(PRICES.pilot), period: 'one-time',
    ads: `${ADS_PER_PLAN.pilot} ads`, perAd: perAd('pilot'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: '5 business days', for: 'Try us on a small order.',
    points: ['3 hooks in every ad', '3 sizes: 9:16, 4:5 and 1:1', 'Delivered in 5 business days', 'One round of revisions per ad'],
    extras: null, featured: false,
  },
  {
    key: 'starter', name: 'Starter', price: formatPrice(PRICES.starter), period: 'one-time',
    ads: `${ADS_PER_PLAN.starter} ads`, perAd: perAd('starter'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Dates agreed with you', for: 'About a month of new ads.',
    points: ['Everything in Pilot', 'Delivery dates agreed with you', 'No subscription, nothing renews'],
    extras: null, featured: true,
  },
  {
    key: 'growth', name: 'Growth', price: formatPrice(PRICES.growth), period: 'one-time',
    ads: `${ADS_PER_PLAN.growth} ads`, perAd: perAd('growth'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Dates agreed with you',
    for: 'For brands that launch new ads every week.',
    points: ['Everything in Starter', 'Free new hooks for the 3 ads that do worst', 'The lowest price per ad'],
    extras: 'Free new hooks for the 3 ads that do worst', featured: false,
  },
];
