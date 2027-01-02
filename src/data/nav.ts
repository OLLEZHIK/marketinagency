/** Site structure: the header menu, the phone menu and the footer are all built from this. */
import { FREE_AD_PATH, PILOT_PATH } from '../config';
import { adTypes } from './services';
import { team } from './team';

export interface NavLink { href: string; label: string; text?: string }
export interface NavGroup { label: string; links: NavLink[]; all?: NavLink }
export type NavItem = NavLink | NavGroup;
export const isGroup = (n: NavItem): n is NavGroup => 'links' in n;

const teamLink = (text?: string): NavLink[] => (team.length ? [{ href: '/team', label: 'Our team', text }] : []);

export const nav: NavItem[] = [
  {
    label: 'Services',
    links: [
      ...adTypes.map((t) => ({ href: `/services/${t.slug}`, label: t.name, text: t.short })),
      { href: '/services#other', label: 'Other video', text: 'Explainers, tutorials, characters, social' },
    ],
    all: { href: '/services', label: 'All services' },
  },
  { href: '/work', label: 'Work' },
  { href: '/performance', label: 'How many ads' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/for-agencies', label: 'For agencies' },
  {
    label: 'Why us',
    links: [
      { href: '/how-it-works', label: 'How it works', text: 'From a product link to finished files' },
      { href: '/why-plimvy', label: 'Plimvy vs. alternatives', text: 'AI tools, freelancers and agencies' },
      ...teamLink('Who makes your ads'),
      { href: '/faq', label: 'FAQ', text: 'Price, rights, revisions and AI' },
    ],
  },
];

export const footer: { h: string; links: NavLink[] }[] = [
  { h: 'Services', links: [...adTypes.map((t) => ({ href: `/services/${t.slug}`, label: t.name })), { href: '/services#other', label: 'Other video' }] },
  { h: 'Studio', links: [
    { href: '/work', label: 'Work' }, { href: '/performance', label: 'How many ads' }, { href: '/pricing', label: 'Pricing' }, { href: '/how-it-works', label: 'How it works' },
    { href: '/why-plimvy', label: 'Why Plimvy' }, ...teamLink(), { href: '/for-agencies', label: 'For agencies' }, { href: '/faq', label: 'FAQ' },
  ] },
  { h: 'Order', links: [{ href: FREE_AD_PATH, label: 'Free test ad' }, { href: PILOT_PATH, label: 'Pilot' }, { href: '/starter', label: 'Starter' }, { href: '/growth', label: 'Growth' }] },
];
