// Renders public/og.png and one picture per project in public/og/ (1200×630) with Playwright from the self-hosted fonts.
// Run: npm run og   (needs Playwright + Chromium available)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { work } from '../src/data/work.ts';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Uses a project or global Playwright install (not a dependency of the site).
const { chromium } = createRequire(import.meta.url)('playwright');
const font = (f) => readFileSync(path.join(root, 'public/fonts', f)).toString('base64');
const clash = font('clash-display-700.woff2');
const inter = font('inter-var.woff2');

const img = (f) => `data:image/jpeg;base64,${readFileSync(path.join(root, 'public/media', f)).toString('base64')}`;

const html = (title, note, picture) => `<!doctype html><html><head><style>
@font-face{font-family:D;src:url(data:font/woff2;base64,${clash}) format('woff2');font-weight:700}
@font-face{font-family:A;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:100 900}
html,body{margin:0;width:1200px;height:630px;background:#0e241e;color:#ffffff;font-family:A}
.w{box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:flex;flex-direction:column;position:relative}
.mark{font-family:D;font-weight:700;font-size:48px;letter-spacing:0;line-height:1}
h1{font-family:D;font-weight:700;font-size:76px;line-height:1.02;letter-spacing:0.005em;margin:auto 0 28px;max-width:760px}
p{font-weight:500;font-size:26px;margin:0;color:#bcc7c3}
.ph{position:absolute;right:88px;top:58px;width:281px;height:500px;border-radius:20px;object-fit:cover}
.u{position:absolute;left:0;right:0;bottom:0;height:14px;background:#e2f154}
</style></head><body><div class="w">
<div class="mark">plimvy</div>
<img class="ph" src="${picture}">
<h1>${title}</h1>
<p>${note}</p>
<div class="u"></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const shot = async (out, ...args) => {
  await page.setContent(html(...args));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'public', out) });
};
await shot('og.png', 'Video ads for your business.', 'For online stores and local services, plimvy.com', img('dewlin/product.jpg'));
mkdirSync(path.join(root, 'public/og'), { recursive: true });
await shot('og/online-stores.png', 'We turn your image ads into video ads.', 'AI video ads for online stores, plimvy.com', img('dewlin/product.jpg'));
for (const p of work) await shot(`og/${p.slug}.png`, `${p.idea}.`, `${p.brand}, a sample ad by Plimvy`, img(`${p.slug}/${p.file}.jpg`));
const pages = {
  pricing: ['Fixed prices.<br>No subscription.', 'dewlin'],
  services: ['One product. The right kind of ad.', 'squishi'],
  performance: ['One good ad is not enough.', 'squishi'],
  'how-it-works': ['You send a link. We send finished ads.', 'tundro'],
  'why-plimvy': ['Not a tool. Not a retainer. Finished ads.', 'kirro'],
  faq: ['Questions and answers', 'chewdy'],
};
for (const [out, [title, slug]] of Object.entries(pages)) {
  await shot(`og/${out}.png`, title, 'AI video ads for brands, plimvy.com', img(`${slug}/${work.find((w) => w.slug === slug).file}.jpg`));
}
await browser.close();
console.log('wrote public/og.png and public/og/*');
