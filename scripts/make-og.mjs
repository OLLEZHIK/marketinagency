// Renders public/og.png (1200×630) with Playwright from the self-hosted fonts.
// Run: npm run og   (needs Playwright + Chromium available)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Uses a project or global Playwright install (not a dependency of the site).
const { chromium } = createRequire(import.meta.url)('playwright');
const font = (pkg, file) =>
  readFileSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file)).toString('base64');
const head = font('bricolage-grotesque', 'bricolage-grotesque-latin-800-normal.woff2');
const body = font('instrument-sans', 'instrument-sans-latin-500-normal.woff2');

const html = `<!doctype html><html><head><style>
@font-face{font-family:B;src:url(data:font/woff2;base64,${head}) format('woff2');font-weight:800}
@font-face{font-family:I;src:url(data:font/woff2;base64,${body}) format('woff2');font-weight:500}
html,body{margin:0;width:1200px;height:630px;background:#F5F1EA;color:#17131A}
.w{box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:flex;flex-direction:column;position:relative}
.mark{font-family:B;font-weight:800;font-size:56px;letter-spacing:-0.05em;color:#5B2A6F;line-height:1}
h1{font-family:B;font-weight:800;font-size:84px;line-height:0.95;letter-spacing:-0.035em;color:#5B2A6F;margin:auto 0 28px;max-width:820px}
h1 span{color:#17131A}
p{font-family:I;font-weight:500;font-size:26px;margin:0;color:#6E6670}
.bar{position:absolute;left:0;right:0;bottom:0;height:14px;display:grid;grid-template-columns:2fr 5fr 2fr;gap:6px}
.bar i{display:block;background:#5B2A6F}.bar i:first-child{background:#FF6A3D}
.ph{position:absolute;right:72px;top:64px;width:200px;height:356px;border:2px solid #17131A;border-radius:28px;background:#5B2A6F}
</style></head><body><div class="w">
<div class="mark">plimvy</div>
<div class="ph"></div>
<h1>Video ads that stop the scroll. <span>See yours before you pay.</span></h1>
<p>AI video studio for e-commerce brands · plimvy.com</p>
<div class="bar"><i></i><i></i><i></i></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, 'public/og.png') });
await browser.close();
console.log('wrote public/og.png');
