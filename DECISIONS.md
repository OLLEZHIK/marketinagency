# Decisions

Open points in the brief, the choice made, and why. Newest at the bottom.

## Legal drafts

> **Draft — have it reviewed before relying on it.**
> `/terms` and `/privacy` are plain-English drafts written for v1. They have not been reviewed by a lawyer. The same note is an HTML comment at the top of both pages (not visible on the page).

Choices inside the drafts that the owner should confirm:
- Revision window: 7 days after delivery.
- Monthly cancellation takes effect at the end of the current paid month; unused ads don't roll over.
- Liability cap: fees paid in the 3 months before the claim (brief: "capped at fees paid"; 3 months is a common, narrower reading).
- Prices shown exclusive of VAT where VAT applies.
- Retention: leads 12 months; accounting records 7 years (Estonian Accounting Act).
- Portfolio use of client ads only with written permission.
- While `COMPANY_LEGAL_NAME` is empty the pages say "Plimvy's operating company, a private limited company (OÜ) registered in Estonia".

## Stack

- **Astro 7.5 (latest stable at build time), static output, plain CSS with variables** (not Tailwind). Component-scoped `<style>` plus one `global.css`. Fewer moving parts, no build plugin.
- `build.format: 'file'` → `/work.html` etc., served at `/work` by Workers' `html_handling: auto-trailing-slash`. Canonicals and sitemap use URLs without trailing slashes.
- Fonts: `@fontsource` **latin subset only**, Bricolage 600/700/800 and Instrument Sans 400/500/600. Keeps the font payload small.
- `public/.assetsignore` keeps `.gitkeep` files out of the deploy.

## Media and placeholders

- Build-time check (`src/lib/media.ts`): a video is used only if **both** the `.mp4` and the `.jpg` poster exist (the brief requires a poster on every video). Otherwise a typographic placeholder (brand, product, format, a hook/body/CTA bar, "Video coming soon").
- With a remote `MEDIA_BASE_URL` the build can't check files, so `MEDIA_REMOTE_AVAILABLE` (default `'all'`) decides.
- File slugs beyond the examples in the brief: `chewdy_problem-solution_9x16`, `dewlin_presenter_9x16`, `chewdy_presenter_9x16`, `whiskit_hero_9x16`, `whiskit_mascot_9x16`, and `dewlin_hookset_9x16` for the "Hook set" card. Full list in README.
- Portfolio has 7 items (Dewlin 3, Chewdy 2, Whiskit 2). Home shows the first 6 (2 per brand); `/work` adds the Dewlin hook-set card.
- Hero: 3 phones; the front/middle one is Dewlin hero, and it is the single phone on mobile and the only video with `preload="metadata"`.
- Hook switcher: three stacked tab panels inside one phone frame (ARIA tabs, arrow/Home/End keys). Switching pauses the others and restarts the chosen one from 0 — same effect as swapping `src`, and simpler with placeholders.
- Video behaviour: autoplay muted when ≥ 40% in view, pause out of view. Click the video or the speaker button to unmute (unmuting one mutes the rest). With `prefers-reduced-motion: reduce`, nothing autoplays; a play button sits on the poster. If the browser blocks autoplay (e.g. low-power mode), the play button shows too.
- No-JS: videos show their poster and don't play. Acceptable for v1.

## Content

- §4.7 "Files named by concept, hook and format" got a short second line ("Ready to upload, easy to read in Ads Manager") to match the two-line style of the list.
- §4.10: the four services each got one plain line of description. "AI brand characters" links to `/work` once `whiskit_mascot_9x16` exists; all show "Coming soon" until then.
- "What's wrong with most AI ads": the problem names are struck through in coral — a small typographic device instead of icons.
- The free-ad mailto fallback prefills subject "Free 10-second ad" and a body with the same fields as the Tally form.
- Nav links point to `/#work`, `/#how`, `/#pricing`, `/#faq` so they also work from other pages. Footer "Work" goes to `/work`.
- Copy uses typographic apostrophes and quotes.
- 404 headline: "This cut didn't make the edit."

## Colour / accessibility

- Coral buttons use **ink** text (ink on coral ≈ 6.6:1). Paper on coral would fail AA, so coral is never used for text on paper.
- `--paper-dim #BDB4C0` added for secondary text on ink and plum backgrounds (AA on both).
- Focus ring: 3 px coral outline on every interactive element.

## SEO / analytics

- JSON-LD `Organization` + `Service` (with the three offers from config) on the home page only.
- `og.png` generated once with Playwright (`npm run og`) and committed.
- `noindex` on the 404 page; it is also excluded from the sitemap.
- Cloudflare Web Analytics snippet only renders when `CF_ANALYTICS_TOKEN` is set.

## Deploy

- I couldn't run the Cloudflare dashboard steps from the build environment (no Cloudflare credentials here). Code, `wrangler.jsonc` and scripts are done and `wrangler deploy --dry-run` passes; the exact click-path is in README → "First deploy".
- www → apex redirect via a zone Redirect Rule (Cloudflare's "Redirect from WWW to root" template), not in code.

## Lighthouse (mobile, default throttling)

Run on 19 December 2026 against `astro preview` locally, with placeholders (no video files yet), Lighthouse 13.9.1, headless Chromium:

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 |
| `/work` | 100 | 100 | 100 | 100 |
| `/free-ad` | 100 | 100 | 100 | 100 |
| `/terms` | 100 | 100 | 100 | 100 |
| `/privacy` | 100 | 100 | 100 | 100 |

Re-run after real videos are added and after the first production deploy (PageSpeed Insights on `https://plimvy.com`).

## Update: D1 database + Worker (19 December 2026)

- The owner asked for everything on Cloudflare, including a database. The site is now a **Worker with static assets** (`worker/index.ts`) instead of assets-only.
- **D1 `plimvy-leads`** (id `8e75dd23-4e3c-45df-b830-f90fd06d04d0`, location hint Western Europe) stores free-ad requests in the `leads` table. It was created and its schema applied through the Cloudflare connector; `0001_leads.sql` is recorded in `d1_migrations`, so `wrangler d1 migrations apply` won't run it again.
- `/free-ad` now uses its own form instead of the mailto fallback. Tally still works if `FREE_AD_FORM_URL` is set. The fields match the planned Tally form. Without JS the form posts and redirects to `/thanks`.
- Spam protection kept simple: a honeypot field, same-origin check, max 5 per hour per IP. The IP is not stored, only a salted SHA-256 hash (the `IP_SALT` secret is optional). No Turnstile for v1 (it would add a third-party script and a widget to set up).
- No email notification on a new request yet: Cloudflare's email-sending binding needs Email Routing and a verified destination address, and the domain's mail setup must not be touched. Requests are checked in the D1 console or with `npm run leads`.
- `run_worker_first: true` so the Worker can redirect `www` → apex (301) on every path. Static files still come from assets. The cost is one Worker invocation per request, well inside the free plan at this traffic.
- Custom domains are declared in `wrangler.jsonc` (`routes` with `custom_domain: true`), so the first Git-integration deploy attaches them. The separate www Redirect Rule from the earlier README is no longer needed.
- Deploys go through Cloudflare's Git integration because no API token was provided to this build environment.
- Privacy page updated: Cloudflare (D1, EU) stores form requests.

## Go-live (19 December 2026)

- First deploy attached the domains after the two leftover Spaceship parking `A` records (`54.149.79.189`, `34.216.117.25`) were deleted from the zone.
- The zone's "Always Use HTTPS" setting is off, so the Worker redirects `http://` → `https://` itself, in the same hop as www → apex.
- Live check: all pages 200, unknown paths 404 with the custom page, `www` → apex 301, `GET /api/free-ad` 405, cross-origin POST 403. A real form submission from the live site was saved to D1, then deleted.
- The domain has **no MX/SPF/DKIM/DMARC** records yet, so `hello@plimvy.com` can't receive mail. Needs setting up (e.g. Cloudflare Email Routing → forward to the owner's inbox).
