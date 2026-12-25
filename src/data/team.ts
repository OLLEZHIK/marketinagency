/** People on /team. Real people only; the owner says the photos are AI-enhanced. Used at build time, never in the browser. */
import { existsSync } from 'node:fs';

export interface Member { name: string; role: string; photo: string; text: string[] }

const members: Member[] = [
  {
    name: 'Vitalii', role: 'Founder', photo: '/team/vitalii.jpg',
    text: [
      'Vitalii founded Plimvy, directs every ad and has the last word on it. If the product looks wrong in a single frame, the ad doesn’t ship.',
      'Your emails go to Vitalii too. You talk to the founder, not to an account manager.',
    ],
  },
  {
    name: 'Eduard', role: 'Scriptwriter', photo: '/team/eduard.jpg',
    text: [
      'Eduard has worked in advertising for 6 years, with brands in many industries.',
      'Every order goes through Eduard. The angle, the hooks and the script are settled before a single shot is made.',
    ],
  },
  {
    name: 'Rachel', role: 'AI video producer', photo: '/team/rachel.jpg',
    text: [
      'Rachel has worked with AI for more than 3 years and specializes in image and video generation.',
      'Rachel turns the script into finished shots, and makes a shot again when the product doesn’t look like yours.',
    ],
  },
];

/** Only people whose photo is in public/. While there are none, /team is unlinked and hidden from search. */
export const team = members.filter((m) => existsSync(`./public${m.photo}`));
