/**
 * Facts on /performance. Every number names its source, and the page shows the link next to it.
 * Checked against the linked pages on 24 December 2026. Don't add a number without a source.
 */
export interface Source { id: string; by: string; title: string; date?: string; href: string }

export const sources: Source[] = [
  { id: 'andromeda-2024', by: 'Meta', title: 'Meta Andromeda: next-gen personalized ads retrieval engine', date: 'December 2024', href: 'https://engineering.fb.com/2024/12/02/production-engineering/meta-andromeda-advantage-automation-next-gen-personalized-ads-retrieval-engine/' },
  { id: 'diversification', by: 'Meta', title: 'Demystifying creative diversification', date: 'December 2025', href: 'https://business.meta.com/news/demystifying-creative-diversification/' },
  { id: 'andromeda-2026', by: 'Meta', title: 'Meta Andromeda: powering the next generation of ads retrieval', date: 'October 2026', href: 'https://engineering.fb.com/2026/10/28/ml-applications/meta-andromeda-next-gen-ads-retrieval-gpu-co-design/' },
  { id: 'matching', by: 'Meta', title: 'How Meta’s ads system matches your ad to the right person', date: 'October 2026', href: 'https://business.meta.com/news/how-metas-ads-system-matches-your-ad-to-the-right-person/' },
  { id: 'three-steps', by: 'Meta', title: 'Three steps to optimize your performance with creative diversification', date: 'November 2024', href: 'https://business.meta.com/news/three-steps-to-optimize-your-performance-with-creative-diversification/' },
  { id: 'fatigue', by: 'Analytics at Meta', title: 'Creative fatigue: managing repeated exposures', href: 'https://medium.com/@AnalyticsAtMeta/creative-fatigue-how-advertisers-can-improve-performance-by-managing-repeated-exposures-e76a0ea1084d' },
  { id: 'tiktok', by: 'TikTok', title: 'Creative best practices for performance ads', date: 'June 2025', href: 'https://ads.tiktok.com/resources/help/article/creative-best-practices' },
  { id: 'ncs', by: 'NCSolutions', title: 'Five keys to advertising effectiveness', date: 'August 2023', href: 'https://info.ncsolutions.com/hubfs/2023%20Five%20Keys%20to%20Advertising%20Effectiveness/NCS_Five_Keys_to_Advertising_Effectiveness_E-Book_08-23.pdf' },
];
export const source = (id: string): Source => {
  const s = sources.find((x) => x.id === id);
  if (!s) throw new Error(`No source "${id}" in src/data/performance.ts`);
  return s;
};

/** What changed at Meta, oldest first. */
export const changes = [
  { when: 'December 2024', t: 'Meta introduces Andromeda, its new ad picker', d: 'The system that decides which ads get a chance with each person. It narrows tens of millions of ads to a few thousand, and only those go on to be ranked.', source: 'andromeda-2024' },
  { when: 'December 2025', t: 'Lookalike ads count as one', d: 'Meta explains that it groups ads that look or feel alike and treats them as variations of the same creative. Its advice is to make ads that differ in look, feel, storyline and message.', source: 'diversification' },
  { when: 'October 2026', t: 'More ads to compete with', d: 'Meta says AI tools have helped advertisers make hundreds of millions of new ads, and rebuilds Andromeda to handle them.', source: 'andromeda-2026' },
  { when: 'October 2026', t: 'Meta asks for more variety', d: 'Its advice to advertisers: “supply more creative variety so the system has more to test and learn from.”', source: 'matching' },
];

/** Share of incremental sales, percent. NCSolutions, nearly 450 campaigns for packaged goods, digital and TV. */
export const salesShare = [
  { k: 'The ad itself', v: 49 },
  { k: 'Brand', v: 21 },
  { k: 'Reach', v: 14 },
  { k: 'Targeting', v: 11 },
  { k: 'Recency', v: 5 },
];

/** What the platforms recommend. */
export const advice = [
  { who: 'Meta', n: '20+', d: 'different ads running in one Advantage+ shopping campaign (now called Advantage+ sales).', source: 'three-steps' },
  { who: 'Meta', n: 'Weekly', d: 'is how often the advertisers who do this best launch new ads.', source: 'three-steps' },
  { who: 'TikTok', n: '3–5', d: 'different ads in each ad group, with new ones added when results keep falling.', source: 'tiktok' },
];
