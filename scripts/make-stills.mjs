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

// Hook switcher: the first 2 seconds of each version, silent.
for (const h of hooks) {
  ff('-i', media(hookProduct.slug, `${h.file}.mp4`), '-t', '1.95', '-an', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', media(hookProduct.slug, `${h.file}_hook.mp4`));
  ff('-i', media(hookProduct.slug, `${h.file}_hook.mp4`), '-frames:v', '1', '-q:v', '4', media(hookProduct.slug, `${h.file}_hook.jpg`));
}

// Dewlin: product shot for "Your product", end card in the three formats for "What you get".
const d = media('dewlin', 'dewlin_hero_9x16.mp4');
const still = (t, vf, out) => ff('-ss', t, '-i', d, '-frames:v', '1', '-vf', vf, '-q:v', '3', media('dewlin', out));
still('5.6', 'null', 'product.jpg');
still('13', 'null', 'format_9x16.jpg');
still('13', 'crop=720:900:0:155', 'format_4x5.jpg');
still('13', 'crop=720:800:0:210,pad=800:800:40:0,fillborders=40:40:0:0:smear', 'format_1x1.jpg');
console.log('stills done');
