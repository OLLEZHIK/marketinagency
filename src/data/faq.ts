/**
 * Every question on the site. /faq shows all groups; other pages pick questions by id with `pick()`.
 * Answers about delivery, money and rights repeat /terms: change both together.
 */
import { WELCOME, PRICES, formatPrice, AD_LENGTH, ADS_PER_PLAN, COMPANY_LEGAL_NAME, CONTACT_EMAIL, DEPOSIT_PERCENT, FREE_AD_TIME } from '../config';
import { payParts, plans } from './pricing';

export interface Faq { id: string; q: string; a: string[] }
export interface FaqGroup { id: string; title: string; items: Faq[] }

const plan = (k: 'pilot' | 'starter' | 'growth') => plans.find((p) => p.key === k)!;

const first = formatPrice(WELCOME.price);

export const faqGroups: FaqGroup[] = [
  {
    id: 'ads', title: 'The ads',
    items: [
      { id: 'all-ai', q: 'Is everything really made with AI?', a: [
        'Every shot and every presenter is. There are no actors and no shoots, so you don’t send samples or book a studio.',
        'The decisions are not. A person directs the ad, edits it and checks it before you see it.',
      ] },
      { id: 'cheap-ai', q: 'Will it look like cheap AI?', a: [
        'That is the problem we work on most. Warped hands, melted text and plastic skin are the usual giveaways, and a shot that has them gets made again.',
        'You don’t have to take our word for it. The free test ad shows you the quality on your own product.',
      ] },
      { id: 'my-product', q: 'Will the ad show my exact product?', a: [
        'Yes. We build the shots from your product photos and compare every shot with them: the shape, the color, the label. If the product looks wrong, we redo the shot.',
        'Clear photos help. The front, the back and a close-up of the label are a good start.',
      ] },
      { id: 'one-ad', q: 'What exactly do I get for one ad?', a: [
        'One idea with three different openings, in 9:16, 4:5 and 1:1, with captions, voice and music.',
        'You also get the opening, the middle and the ending as separate files, so you or your media buyer can swap them later.',
      ] },
      { id: 'three-hooks', q: 'Why three hooks in every ad?', a: [
        'A hook is the first two seconds, the part that decides if anyone watches the rest. Nobody can tell in advance which one will work for your buyers.',
        'With three openings of the same ad you can test that, instead of paying for three separate ads.',
      ] },
      { id: 'how-many', q: 'How many ads do I need?', a: [
        'More than one, and with different ideas. People tire of an ad they keep seeing, and Meta treats ads that look alike as one.',
        'Three different ideas are a fair first test. After that, add new ones every month. The “How many ads” page has the studies and the platforms’ own advice.',
      ] },
      { id: 'products', q: 'Can the ads be for different products?', a: [
        'Yes. Every ad in a pack can be for a different product. Send all the links in the form or by email.',
      ] },
      { id: 'length', q: 'How long are the ads?', a: [`From ${AD_LENGTH}, depending on the type of ad. The free test ad is 10 seconds.${WELCOME.on ? ` The two paid ads in the welcome offer are ${WELCOME.adLength} each.` : ''}`] },
      { id: 'platforms', q: 'Which platforms are they for?', a: [
        'We make them for Meta and TikTok. 9:16 fits Reels, Stories and TikTok, and 4:5 and 1:1 fit the feed.',
        'The files are yours to use elsewhere too: your website, email or YouTube Shorts.',
      ] },
      { id: 'other-video', q: 'Do you make anything besides ads?', a: [
        `Yes: explainers, tutorials, AI characters and social content. These don’t have a fixed price, so write to ${CONTACT_EMAIL} with what you need and we’ll quote it.`,
      ] },
    ],
  },
  {
    id: 'process', title: 'Working together',
    items: [
      { id: 'need', q: 'What do you need from me?', a: [
        'A link to your product or your website, your photos, your current offer, and any claims you can’t make. Ads you like are welcome but not required.',
      ] },
      { id: 'scripts', q: 'Do you write the scripts?', a: [
        'Yes. You approve them before we make anything. If you or your agency already have a strategy, we follow it.',
      ] },
      { id: 'time', q: 'How long does it take?', a: [
        `The free test ad takes up to ${FREE_AD_TIME}. The pilot takes ${plan('pilot').delivery}, counted from your ${WELCOME.on ? '' : 'first '}payment and product photos.`,
        'Packs of 10 and 20 come in two halves. You get both dates by email before you pay.',
      ] },
      { id: 'revisions', q: 'Can I ask for changes?', a: [
        'Yes. You approve the script before we start, and each finished ad includes one round of changes. Send them within 7 days of seeing it.',
        'A new concept, a different product or a new brief after you approved the first one counts as a new ad.',
      ] },
      { id: 'late', q: 'What if you are late?', a: [
        'If your ads aren’t ready to watch on the agreed date because of us, we add 2 extra ads at no charge. If your materials or approval come late, the date moves by the same amount.',
      ] },
      { id: 'call', q: 'Do we need a call?', a: ['No. You can send a link today and do the rest by email.'] },
      { id: 'agency', q: 'Can you work with my agency or media buyer?', a: [
        'Yes. They can send the brief and get the files directly. We make the ads and leave the media plan to them.',
      ] },
      { id: 'run-ads', q: 'Do you run the ads too?', a: ['No. We make the ads. You or your media buyer publish them and manage the budget.'] },
    ],
  },
  {
    id: 'local', title: 'Local services',
    items: [
      { id: 'local-real', q: 'Will the ad show my real work?', a: [
        'Yes, if you send photos. We build the shots from them: your finished jobs, your van, your uniform. The scenes around them are made with AI.',
        'We don’t make up a finished job and present it as yours.',
      ] },
      { id: 'local-photos', q: 'What if I don’t have good photos?', a: [
        'Phone photos taken in daylight are fine. If you have none, the ad can show the problem you fix and your offer instead.',
      ] },
      { id: 'local-website', q: 'I don’t have a website. Can I still order?', a: [
        'Yes. Send a link to your Facebook page, Instagram or Google Business Profile.',
      ] },
      { id: 'local-claims', q: 'Can the ad say I’m licensed and insured?', a: [
        'Yes, if you are. Tell us in the form. You approve every claim in the script before we make the ad.',
      ] },
    ],
  },
  {
    id: 'price', title: 'Price and payment',
    items: [
      { id: 'free', q: 'Is the test ad really free?', a: [
        'Yes. No payment, no card, and nothing you have to buy afterwards. The ad is yours to keep and use.',
        'We make a limited number each week. If this week is full, we reply within one business day with your date.',
        'We follow up once by email. After that it’s your call.',
      ] },
      ...(WELCOME.on ? [{ id: 'welcome', q: 'How does the welcome offer work?', a: [
        `You get ${ADS_PER_PLAN.pilot} ads for ${first} on your first order. The first one is the free 10-second test ad. Watch it, and if you like it, pay ${first} and we make two more.`,
        `Those two are ${WELCOME.adLength} each. Both come with three hooks, three formats, separate files and one round of changes, ready in ${plan('pilot').delivery}.`,
        `It’s one per business. After that a pilot of ${ADS_PER_PLAN.pilot} ads is ${formatPrice(PRICES.pilot)}.`,
      ] }] : []),
      { id: 'which-plan', q: 'Which pack should I start with?', a: [
        `Start with the pilot if you want to see how we work on a real order: ${plan('pilot').ads} for ${plan('pilot').price}${WELCOME.on ? ' the first time' : ''}.`,
        `Starter is enough ideas for a real test: ${ADS_PER_PLAN.starter} ads at ${plan('starter').perAd} each. Growth gives you ${ADS_PER_PLAN.growth} at ${plan('growth').perAd} each, plus free new hooks for the 3 ads that do worst.`,
      ] },
      { id: 'worst', q: 'How do the free new hooks in Growth work?', a: [
        'Run the ads, then tell us which three did worst. We make new openings for them at no charge.',
      ] },
      { id: 'credits', q: 'Are there credits or hidden fees?', a: [
        'No. You pay a fixed price for a fixed number of ads. Scripts, hooks, formats, voice, music and one round of revisions are included.',
        'Prices don’t include VAT, which is added where it applies.',
      ] },
      { id: 'pay', q: 'When and how do I pay?', a: [
        ...(WELCOME.on ? [`Welcome offer: ${first}, once, after you’ve watched the free first ad.`] : []),
        `${WELCOME.on ? 'Every other order: ' : ''}${DEPOSIT_PERCENT}% to start, once you’ve seen the first ideas and the delivery date. The rest when you’ve seen the finished ads and we’ve made your changes.`,
        `Pilot${WELCOME.on ? ' after your first order' : ''}: ${payParts('pilot')}. Starter: ${payParts('starter')}. Growth: ${payParts('growth')}.`,
        `We email you a payment link each time. You can pay by card, or by bank transfer against an invoice from ${COMPANY_LEGAL_NAME ? `${COMPANY_LEGAL_NAME}, our company in Estonia` : 'us'}. Prices are in USD, or EUR on request.`,
      ] },
      { id: 'refund', q: 'Can I get my first payment back?', a: [
        'Yes, all of it, until you approve the scripts. After that we start making your ads and it covers that work.',
        `If we can’t make your product look right in an ad, you don’t pay for that ad at all.${WELCOME.on ? ` In the welcome offer that means ${formatPrice(WELCOME.price / 2)} back for each ad.` : ''}`,
      ] },
      { id: 'not-happy', q: 'What if I don’t like the finished ads?', a: [
        'Tell us what’s wrong and we change it. One round of changes per ad is included.',
        'If you still don’t want the ads, you don’t pay the rest. We keep the first payment, and the ads stay ours.',
        ...(WELCOME.on ? [`In the welcome offer you see our work on your product before you pay. After you approve the scripts, the ${first} covers the other two ads and isn’t refunded.`] : []),
      ] },
      { id: 'subscription', q: 'Is this a subscription?', a: [
        'No. You buy a number of ads. Nothing renews and we never charge your card by ourselves.',
        'When you need new ads, you order again.',
      ] },
      { id: 'more-ads', q: `What if I need more than ${ADS_PER_PLAN.growth} ads?`, a: [`Write to ${CONTACT_EMAIL} with the number and the products, and we’ll send a price.`] },
    ],
  },
  {
    id: 'rights', title: 'Rights and rules',
    items: [
      { id: 'usage', q: 'Where can I use the ads, and for how long?', a: [
        'Anywhere, with no end date. Once an ad is fully paid for, it’s yours: you can publish it, edit it and run it as paid or organic content worldwide. The voice and music are licensed for advertising.',
        'Before that, you get a version with a watermark. It’s only for you to review, not to publish.',
      ] },
      { id: 'portfolio', q: 'Will you show my ads in your portfolio?', a: ['Only if you say yes in writing. It’s a separate checkbox in our form and it’s off by default.'] },
      { id: 'presenters', q: 'Are AI presenters allowed?', a: [
        'Yes, as presenters. Ours show the product and explain it. They never pretend to be a customer and never give a testimonial.',
      ] },
      { id: 'label', q: 'Do I have to label the ads as AI?', a: [
        'Meta and TikTok may ask for a label on AI-made content. We tell you where one is likely needed, and you switch it on when you publish.',
      ] },
      { id: 'claims', q: 'Who checks the claims in the ad?', a: [
        'You approve them before the ad runs, because you know what you can prove. Tell us what you can’t say and we keep it out of the script.',
      ] },
      { id: 'results', q: 'Do you guarantee results?', a: [
        'No. Sales also depend on your offer, your site and your budget, and we don’t control those. We promise well-made ads, on time.',
      ] },
    ],
  },
];

const all = faqGroups.flatMap((g) => g.items);
export const pick = (...ids: string[]): Faq[] => ids.map((id) => {
  const f = all.find((x) => x.id === id);
  if (!f) throw new Error(`No question "${id}" in src/data/faq.ts`);
  return f;
});
