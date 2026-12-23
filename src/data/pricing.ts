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
    key: 'pilot', name: 'Pilot', price: formatPrice(PRICES.pilot), period: 'one-off',
    ads: `${ADS_PER_PLAN.pilot} ads`, perAd: perAd('pilot'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: '5 business days', for: 'See how we work on a real order.',
    points: ['3 hooks in every ad', 'All 3 formats, ready to upload', 'Delivered in 5 business days', 'One round of revisions per ad'],
    extras: null, featured: false,
  },
  {
    key: 'starter', name: 'Starter', price: formatPrice(PRICES.starter), period: '/ month',
    ads: `${ADS_PER_PLAN.starter} ads / month`, perAd: perAd('starter'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Monthly, fixed date', for: 'New ads to test every month.',
    points: ['Everything in Pilot', 'Your batch on the same date each month', 'Cancel by email, any month'],
    extras: null, featured: true,
  },
  {
    key: 'growth', name: 'Growth', price: formatPrice(PRICES.growth), period: '/ month',
    ads: `${ADS_PER_PLAN.growth} ads / month`, perAd: perAd('growth'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Monthly, fixed date',
    for: 'For brands that test a lot.',
    points: ['Everything in Starter', 'New hooks for your 3 weakest ads, free', 'The lowest price per ad'],
    extras: 'New hooks for your 3 weakest ads, free', featured: false,
  },
];
