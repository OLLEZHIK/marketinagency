// Renders public/og.png (1200×630) with Playwright from the self-hosted fonts.
// Run: npm run og   (needs Playwright + Chromium available)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Uses a project or global Playwright install (not a dependency of the site).
const { chromium } = createRequire(import.meta.url)('playwright');
const font = (f) => readFileSync(path.join(root, 'public/fonts', f)).toString('base64');
const clash = font('clash-display-700.woff2');
const inter = font('inter-var.woff2');

const html = `<!doctype html><html><head><style>
@font-face{font-family:D;src:url(data:font/woff2;base64,${clash}) format('woff2');font-weight:700}
@font-face{font-family:A;src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:100 900}
html,body{margin:0;width:1200px;height:630px;background:#0e241e;color:#ffffff;font-family:A}
.w{box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:flex;flex-direction:column;position:relative}
.mark{font-family:D;font-weight:700;font-size:48px;letter-spacing:0;line-height:1}
h1{font-family:D;font-weight:700;font-size:76px;line-height:1.02;letter-spacing:0.005em;margin:auto 0 28px;max-width:760px}
p{font-weight:500;font-size:26px;margin:0;color:#bcc7c3}
.ph{position:absolute;right:88px;top:64px;width:270px;height:480px;border:6px solid #2a3f39;border-radius:30px;background:#f3c7b4;overflow:hidden;box-sizing:border-box}
.cap{position:absolute;left:50%;transform:translateX(-50%);top:70px;text-align:center;font-weight:700;font-size:28px;line-height:1.15;color:#0e241e}
.cap span{background:#fff;padding:2px 10px;display:inline-block;margin-bottom:4px;white-space:nowrap}
.btl{position:absolute;left:96px;top:250px;width:66px;height:150px;background:#f8e3da;border-radius:14px}
.lbl{position:absolute;left:96px;top:300px;width:66px;height:40px;background:#4b1f5e}
.cap2{position:absolute;left:114px;top:212px;width:30px;height:42px;background:#16121b;border-radius:10px 10px 3px 3px}
.bar{position:absolute;left:18px;right:18px;bottom:22px;height:5px;display:grid;grid-template-columns:2fr 5fr 2fr;gap:5px}
.bar i{display:block;background:rgba(255,255,255,.7);border-radius:3px}.bar i:first-child{background:#e2f154}
.u{position:absolute;left:0;right:0;bottom:0;height:14px;background:#e2f154}
</style></head><body><div class="w">
<div class="mark">plimvy</div>
<div class="ph"><div class="cap"><span>Skin tight</span><br><span>after washing?</span></div><div class="cap2"></div><div class="btl"></div><div class="lbl"></div><div class="bar"><i></i><i></i><i></i></div></div>
<h1>Video ads built from your real product.</h1>
<p>AI-native video ad studio for brands, plimvy.com</p>
<div class="u"></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, 'public/og.png') });
await browser.close();
console.log('wrote public/og.png');
