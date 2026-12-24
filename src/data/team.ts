/** People on /team. Real people and real photos only. Used at build time, never in the browser. */
import { existsSync } from 'node:fs';

export interface Member { name: string; role: string; photo: string; text: string[] }

const members: Member[] = [
  {
    name: 'Vitalii', role: 'Founder', photo: '/team/vitalii.jpg',
    text: [
      'Vitalii founded Plimvy and directs every ad: the idea, the three hooks, the shots and the edit.',
      'Before you see an ad, Vitalii goes through it frame by frame. If the product looks wrong, the shot is made again.',
      'Your emails go to Vitalii too. You talk to the person who makes your ads, not to an account manager.',
    ],
  },
];

/** Only people whose photo is in public/. While there are none, /team is unlinked and hidden from search. */
export const team = members.filter((m) => existsSync(`./public${m.photo}`));
