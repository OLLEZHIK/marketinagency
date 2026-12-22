// Cuts pictures and short loops from the finished ads. Needs ffmpeg and Node 22.18+.
// Run after changing scenes in src/data/work.ts or replacing a video: npm run stills
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { work } from '../src/data/work.ts';
import { hooks, hookProduct } from '../src/data/hooks.ts';

const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const media = (id, f) => `public/media/${id}/${f}`;

// One picture per scene, from its middle.
for (const p of work) {
  mkdirSync(media(p.slug, 'scenes'), { recursive: true });
  p.scenes.forEach((s, i) => ff('-ss', String((s.from + s.to) / 2), '-i', media(p.slug, `${p.file}.mp4`),
    '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '4', media(p.slug, `scenes/${i + 1}.jpg`)));
}

// Hero ribbon: the first 8 seconds of every ad, small and silent, so all of them can play at once.
for (const p of work) for (const f of [p.file, ...(p.otherHooks ?? []).map((h) => h.file)]) {
  ff('-i', media(p.slug, `${f}.mp4`), '-t', '8', '-an', '-vf', 'scale=432:-2', '-c:v', 'libx264', '-crf', '29', '-preset', 'slow',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', media(p.slug, `${f}_reel.mp4`));
  ff('-i', media(p.slug, `${f}_reel.mp4`), '-frames:v', '1', '-q:v', '5', media(p.slug, `${f}_reel.jpg`));
}

// Hook switcher: the first 2 seconds of each version, silent.
for (const h of hooks) {
  ff('-i', media(hookProduct.slug, `${h.file}.mp4`), '-t', '1.95', '-an', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', media(hookProduct.slug, `${h.file}_hook.mp4`));
  ff('-i', media(hookProduct.slug, `${h.file}_hook.mp4`), '-frames:v', '1', '-q:v', '4', media(hookProduct.slug, `${h.file}_hook.jpg`));
}

console.log('stills done');
