/** Site structure: the header menu, the phone menu and the footer are all built from this. */
import { FREE_AD_PATH, PILOT_PATH } from '../config';
import { adTypes } from './services';
import { industries } from './industries';
import { projectBySlug } from './work';

export interface NavLink { href: string; label: string; text?: string; image?: string }
export interface NavGroup { label: string; links: NavLink[]; all?: NavLink }
export type NavItem = NavLink | NavGroup;
export const isGroup = (n: NavItem): n is NavGroup => 'links' in n;

export const nav: NavItem[] = [
  {
    label: 'Services',
    links: [
      ...adTypes.map((t) => ({ href: `/services/${t.slug}`, label: t.name, text: t.short })),
      { href: '/services#other', label: 'Other video', text: 'Explainers, tutorials, characters, social' },
    ],
    all: { href: '/services', label: 'All services' },
  },
  {
    label: 'Industries',
    links: industries.map((i) => ({
      href: `/industries/${i.slug}`, label: i.name,
      text: i.projects.map((p) => projectBySlug(p).brand).join(' and '),
      image: `/media/${i.projects[0]}/scenes/1.jpg`,
    })),
  },
  { href: '/work', label: 'Work' },
  { href: '/pricing', label: 'Pricing' },
  {
    label: 'Why us',
    links: [
      { href: '/how-it-works', label: 'How it works', text: 'From a product link to finished files' },
      { href: '/why-plimvy', label: 'Plimvy vs. alternatives', text: 'AI tools, freelancers and agencies' },
      { href: '/faq', label: 'FAQ', text: 'Price, rights, revisions and AI' },
    ],
  },
];

export const footer: { h: string; links: NavLink[] }[] = [
  { h: 'Services', links: [...adTypes.map((t) => ({ href: `/services/${t.slug}`, label: t.name })), { href: '/services#other', label: 'Other video' }] },
  { h: 'Industries', links: industries.map((i) => ({ href: `/industries/${i.slug}`, label: i.name })) },
  { h: 'Studio', links: [
    { href: '/work', label: 'Work' }, { href: '/pricing', label: 'Pricing' }, { href: '/how-it-works', label: 'How it works' },
    { href: '/why-plimvy', label: 'Why Plimvy' }, { href: '/faq', label: 'FAQ' },
  ] },
  { h: 'Start', links: [{ href: FREE_AD_PATH, label: 'Free test ad' }, { href: PILOT_PATH, label: 'Pilot' }] },
];
