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
  src: string | null;
  poster: string | null;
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
 * Checks at build time whether the mp4 and jpg poster are present.
 * The video is used only if both exist (a poster is required).
 */
export function resolveMedia({ id, file }: MediaRef): ResolvedMedia {
  const mp4 = `${id}/${file}.mp4`;
  const jpg = `${id}/${file}.jpg`;
  const hasPoster = exists(jpg);
  const hasVideo = exists(mp4) && hasPoster;
  return {
    src: hasVideo ? url(mp4) : null,
    poster: hasPoster ? url(jpg) : null,
  };
}
