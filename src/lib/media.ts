import fs from 'node:fs';
import path from 'node:path';
import { MEDIA_BASE_URL, MEDIA_REMOTE_AVAILABLE } from '../config';

export interface MediaRef {
  /** Brand id / folder, e.g. 'dewlin' */
  id: string;
  /** File stem without extension, e.g. 'dewlin_hero_9x16' */
  file: string;
}

export interface ResolvedMedia {
  /** Path of the slot's mp4, relative to the media folder. */
  slot: string;
  src: string | null;
  poster: string | null;
  /** Smaller WebP copies of the poster (npm run stills). Empty when there are none. */
  posterSet: string;
}

const isRemote = /^https?:\/\//.test(MEDIA_BASE_URL);
const publicDir = path.join(process.cwd(), 'public');

function exists(rel: string): boolean {
  if (isRemote) {
    return MEDIA_REMOTE_AVAILABLE === 'all' || MEDIA_REMOTE_AVAILABLE.includes(rel);
  }
  return fs.existsSync(path.join(publicDir, MEDIA_BASE_URL.replace(/^\//, ''), rel));
}

const url = (rel: string) => `${MEDIA_BASE_URL.replace(/\/$/, '')}/${rel}`;

/**
 * Checks at build time which files of a slot are present.
 * The mp4 alone fills the slot; the jpg poster is optional but recommended
 * (without it the browser shows the video's first frame).
 */
export function resolveMedia({ id, file }: MediaRef): ResolvedMedia {
  const mp4 = `${id}/${file}.mp4`;
  const jpg = `${id}/${file}.jpg`;
  const hasPoster = exists(jpg);
  const hasVideo = exists(mp4);
  return {
    slot: mp4,
    src: hasVideo ? url(mp4) : null,
    poster: hasVideo && hasPoster ? url(jpg) : null,
    posterSet: hasVideo && hasPoster ? webpSet(`${id}/${file}`, file.endsWith('_reel') ? 432 : 720) : '',
  };
}

/** srcset of the WebP copies of a picture: `name_360.webp` and `name.webp`. */
export function webpSet(stem: string, width: number): string {
  return [[`${stem}_360.webp`, 360], [`${stem}.webp`, width]]
    .filter(([f]) => exists(f as string))
    .map(([f, w]) => `${url(f as string)} ${w}w`)
    .join(', ');
}
