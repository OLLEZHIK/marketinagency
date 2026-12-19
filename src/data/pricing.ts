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
  extras: string | null;
  featured: boolean;
}

const perAd = (k: keyof typeof PRICES) => formatPrice(Math.round(PRICES[k] / ADS_PER_PLAN[k]));

export const plans: Plan[] = [
  {
    key: 'pilot', name: 'Pilot', price: formatPrice(PRICES.pilot), period: 'one-off',
    ads: `${ADS_PER_PLAN.pilot} ads`, perAd: perAd('pilot'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: '5 business days', extras: null, featured: false,
  },
  {
    key: 'starter', name: 'Starter', price: formatPrice(PRICES.starter), period: '/ month',
    ads: `${ADS_PER_PLAN.starter} ads / month`, perAd: perAd('starter'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Monthly, fixed date', extras: null, featured: true,
  },
  {
    key: 'growth', name: 'Growth', price: formatPrice(PRICES.growth), period: '/ month',
    ads: `${ADS_PER_PLAN.growth} ads / month`, perAd: perAd('growth'), hooks: '3 per ad', formats: '9:16, 4:5, 1:1',
    delivery: 'Monthly, fixed date',
    extras: 'Free new hooks for your 3 weakest ads each month, based on your numbers', featured: false,
  },
];
