/** People on /team. Real people and real photos only. Used at build time, never in the browser. */
import { existsSync } from 'node:fs';

export interface Member { name: string; role: string; photo: string; text: string }

const members: Member[] = [
  {
    name: 'Vitalii', role: 'Founder', photo: '/team/vitalii.jpg',
    text: 'Directs every ad and checks every frame before you see it. Also the one who answers your emails.',
  },
];

/** Only people whose photo is in public/. While there are none, /team is unlinked and hidden from search. */
export const team = members.filter((m) => existsSync(`./public${m.photo}`));
