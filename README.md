# plimvy.com

Marketing site for **Plimvy**, an AI video studio. Astro (static), TypeScript, plain CSS with variables, no UI framework. Deployed on Cloudflare Workers (static assets).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serves dist/ through Wrangler, like production
```

Node 20+ (built with Node 22).

## Site structure

Menu, phone menu and footer are built from `src/data/nav.ts`.

People on `/team` are in `src/data/team.ts`, their photos in `public/team/`. While no photo is there, the page is not linked and not in search.

| Page | Content comes from |
| --- | --- |
| `/online-stores`, `/local-services` | the page files, and `src/data/audiences.ts` for what differs between the two (texts, form addresses, pack links) |
| `/services`, `/services/<slug>` | `src/data/services.ts` (ad types) |
| `/pricing` | `src/data/pricing.ts`, prices in `src/config.ts` |
| `/faq` and the question blocks on other pages | `src/data/faq.ts`; pages pick questions by `id` |
| `/performance` | `src/data/performance.ts` (facts, numbers and their sources) and the page file |
| `/how-it-works`, `/why-plimvy` | the page files in `src/pages` |
| The comparison table on the home page and `/why-plimvy` | `src/components/Compare.astro` |
| `/work`, `/work/<slug>` | `src/data/work.ts` |

Old `/industries/*` addresses redirect to `/work` in `worker/index.ts`, next to `/sitemap.xml` and `/contact`.

Add an entry to `services.ts` and its page, menu item and footer link appear on their own. Answers about delivery, money and rights repeat `/terms`: change both together.

## Change prices, links, email, company details

Everything lives in **`src/config.ts`**. Nothing else needs editing.

| Setting | What it does |
|---|---|
| `PRICES`, `ADS_PER_PLAN` | Plan prices and ad counts. Per-ad prices on the pricing cards are computed from these. |
| `WELCOME` | The welcome offer: a brand's first 3 ads for $100. `on: false` brings back the regular pilot on every page, in the terms and in the emails. |
| `FREE_AD_TIME` | When the free ad arrives ("2 business days"). Used everywhere it is promised. The film on the home page says it too, in the picture: replace the film if this changes. |
| `AD_LENGTH` | Length of a paid ad ("10 to 30 seconds"). Used in the FAQ and the terms. |
| `FREE_AD_FORM_URL` | Paste the Tally share link (`https://tally.so/r/XXXX`). Empty = `/free-ad` shows an email button with a prefilled subject instead of the form. |
| `DEPOSIT_PERCENT`, `PARTS` | The first payment, in percent of the price, and in how many parts the rest is paid. Every amount on the site, in the FAQ and in the terms is computed from these. |
| `PAYMENT_LINKS` | Empty on purpose: the order is saved, we reply by email, and the email carries the payment link. A Stripe link for the first payment put here makes the order form lead straight to it. |
| `BOOKING_URL` | Cal.com link for the 15-min call. Empty = all "Book a call" links are hidden. |
| `CONTACT_EMAIL` | Used in the footer, FAQ, mailto fallback, legal pages. |
| `COMPANY_LEGAL_NAME`, `COMPANY_REG_CODE`, `COMPANY_ADDRESS` | The company section on `/team` (linked from the footer), terms, privacy, FAQ about payment. Empty values are left out. |
| `CF_ANALYTICS_TOKEN` | Cloudflare Web Analytics token. Empty = no analytics script. |
| `MEDIA_BASE_URL` | `/media` (files in `public/media`). Later `https://media.plimvy.com` (R2). |

Copy (FAQ, plans, portfolio, hooks) is in `src/data/*.ts`.

The Tally form should have: name, work email, brand website, product URL, anything we should know (optional), ad platforms, monthly ad spend range, consent checkbox (see the comment at the top of `src/pages/free-ad.astro`).

## Headers and caching

`worker/http.ts` sets the security headers, the cache times and the byte ranges for video.

- **A new outside service** (form, video host, analytics, embedded page) must be added to the content security policy (`CSP`) there, or browsers will block it. This includes `FREE_AD_FORM_URL` (Tally, `frame-src`) and a remote `MEDIA_BASE_URL` (`img-src`, `media-src`).
- **Cache:** `/_astro/` and `/fonts/` one year (a new font needs a new file name), `/media/` one week, pages always fresh. A video replaced under the same name can take a week to reach returning visitors; use a new name to change it at once.

## Portfolio and videos

Each project is one entry in `src/data/work.ts` and gets a card on the home page and `/work`, plus its own page at `/work/<slug>` (task, why this hook, scenes, other hooks).

| File in `public/media/` | Used for |
|---|---|
| `<slug>/<file>.mp4` + `.jpg` | The ad and its poster |
| `<slug>/scenes/N.jpg` | Scene pictures on the project page (generated) |
| `chewdy/chewdy_H0N_9x16_hook.mp4` + `.jpg` | Silent 2-second openings in the hook block (generated) |
| `<slug>/<file>_reel.mp4` + `.jpg` | Small silent 8-second clips for the home page ribbon and the top of inner pages (generated) |
| `*.webp`, `*_360.webp` | Light copies of every picture, which the pages load first (generated) |
| `tundro/product.jpg` | "Your product, not a lookalike": AI-made photo of the invented product, next to the Tundro ad |
| `tundro/tundro_proof_9x16.mp4` + `.jpg` | The Tundro ad from second 2.0 on, for the same block |
| `plimvy/intro_film_v4.mp4` | The 26-second film about Plimvy on the home page (`src/components/Film.astro`), with sound. `_reel.mp4` is its silent copy, which plays by itself (generated) |
| `dewlin/product.jpg` | Social picture `og.png` (`npm run og`) |
| `dewlin/format_9x16.jpg`, `_4x5`, `_1x1` | "What you get for one ad": one AI-made photo framed three ways |

**An ad for a local service** needs `audience: 'services'` in its entry. The first two appear at the top of `/local-services`.

**Add a project:** put the `.mp4` and `.jpg` in `public/media/<slug>/`, add an entry to `src/data/work.ts`, then run:

```bash
npm run stills   # scene pictures, hook loops (needs ffmpeg and Node 22.18+)
```

```bash
npm run og       # social pictures
```

The build stops with "Missing video" if a file named in the data isn't there. The home page shows the first 5 projects.

Video rules: MP4 H.264, max 720×1280, about 1–3 MB each (hard limit on Workers: 25 MiB per file). A handy encode:

```bash
ffmpeg -i in.mov -vf "scale=720:1280:force_original_aspect_ratio=decrease" -c:v libx264 -crf 26 -preset slow -profile:v high -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k out_9x16.mp4
```

```bash
ffmpeg -ss 1 -i out_9x16.mp4 -frames:v 1 -q:v 4 out_9x16.jpg
```

**Moving media to R2 later:** upload the same folder structure to the bucket, set `MEDIA_BASE_URL = 'https://media.plimvy.com'`. The build can't see remote files, so `MEDIA_REMOTE_AVAILABLE` decides: `'all'` assumes every file is there, or list the paths that exist, e.g. `['dewlin/dewlin_hero_9x16.mp4', 'dewlin/dewlin_hero_9x16.jpg']`.

## Social image

`public/og.png` and `public/og/<slug>.png` (1200×630) are generated by `npm run og` (needs Playwright installed locally). Re-run if the headline changes.

## Free-ad and pilot requests (Cloudflare D1)

`/free-ad`, `/pilot`, `/starter` and `/growth`, and the same pages under `/local-services/`, use the site's own form (`FreeAdForm.astro`). It posts to `/api/free-ad` (`worker/index.ts`), which checks the fields, blocks spam (a hidden honeypot field, max 5 requests per hour per IP) and saves the request in the D1 database **`plimvy-leads`** (Western Europe, table `leads`). The IP address itself is never stored, only a salted hash. The form also works without JavaScript.

Besides the fields people fill in, each lead has `plan` (`free`, `pilot`, `starter` or `growth`; `local-free`, `local-pilot` and so on for local services, whose service and area open `ad_message` and whose `product_url` is a link to photos or empty), `portfolio_ok` (1 = the ad may be shown in the portfolio) and `source`: the `utm_source` of the link, or the website the visitor came from. Links you share can carry it: `https://plimvy.com/?utm_source=instagram`. The source travels between pages as `?src=`, never in cookies or browser storage.

If you'd rather use Tally, set `FREE_AD_FORM_URL` in `src/config.ts` and the page embeds Tally instead.

**See new requests**, either:
- Cloudflare dashboard → **Storage & Databases → D1** → `plimvy-leads` → **Console**, run `SELECT * FROM leads ORDER BY id DESC;`
- or from a computer logged in with `npx wrangler login`: `npm run leads`

Mark progress with the `status` column (`new` / `replied` / `sent` / `won` / `lost`), e.g. `UPDATE leads SET status = 'replied' WHERE id = 3;`

New schema changes go in `migrations/000N_*.sql`, applied with `npm run db:migrate`. Local testing with a local database: `npm run dev:worker`.

### Emails about leads

`worker/email.ts` runs after a lead is saved. If an email fails, the lead is still saved, the visitor still sees the success message, and the reason is in the Worker's logs and in the lead's `email_status` column: `sent` (Cloudflare accepted the email, which is not proof that it reached the inbox) or `failed: …`.

**You get an email about every lead.** One-time setup, free on every plan:

1. Cloudflare dashboard → **Email Service → Email Routing → Destination addresses**: add your address and click the link in the email you get. An address that already receives forwarded mail is verified.
2. **Workers & Pages → plimvy-site → Settings → Variables and Secrets → Add**: type **Secret**, name `LEAD_NOTIFY_EMAIL`, value: that address. Or `npx wrangler secret put LEAD_NOTIFY_EMAIL`. Never put it in this repo, it is public.

Mail comes from `leads@plimvy.com`, and Reply goes to the lead.

**The lead gets a confirmation: built, switched off.** Before switching it on:

1. Move the account to **Workers Paid**. On the free plan Cloudflare only sends to your own verified addresses.
2. Add `plimvy.com` in **Email Service → Email Sending → Onboard Domain**. If the domain has no DMARC record, this adds one with `p=reject`. Mail sent as `@plimvy.com` from another service (Gmail, a CRM) can then be rejected. If you send that way, change the new record to `p=none` until that mail passes SPF or DKIM.
3. Set `SEND_LEAD_CONFIRMATION` to `"true"` in `wrangler.jsonc` and deploy.

### Salt for the IP hashes

Add a second secret, `IP_SALT`, in the same place: any long random string, e.g. from `openssl rand -hex 32`. Without it a public default is used, which makes the hashes easy to reverse, and the Worker logs a warning.

## Deploy

Production is a Cloudflare **Worker with static assets**, configured in `wrangler.jsonc`:
- the Worker script is `worker/index.ts`, and the static files are Astro's `dist/`
- the D1 binding is `DB` → `plimvy-leads`
- custom domains: `plimvy.com` and `www.plimvy.com`; the Worker 301-redirects www and plain http to `https://plimvy.com`
- `404.html` is served for unknown pages

Deploys run through Cloudflare's Git integration (Workers Builds): every push to `main` builds and deploys, and other branches get a preview URL on workers.dev. Previews show the pages only: they have no database or email (`previews` in `wrangler.jsonc`), so sending a form there ends in an error.

### First deploy (dashboard, one time)

1. Cloudflare dashboard → **Workers & Pages** → **Create application** → **Import a repository** (Continue with GitHub).
2. Authorise Cloudflare's GitHub app for **OLLEZHIK/marketinagency** and pick the repo.
3. Settings:
   - Project name: **`plimvy-site`** (must match `name` in `wrangler.jsonc`)
   - Production branch: `main`
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Preview command (other branches): `npx wrangler preview` (the default)
   - Root directory: `/`
4. **Deploy**. The first build creates the Worker, connects the D1 database and attaches `plimvy.com` + `www.plimvy.com` as custom domains (from `routes` in `wrangler.jsonc`).
5. Open `https://plimvy.com` and `https://www.plimvy.com` (the latter should redirect), then send one test request from `/free-ad` and check it in D1.

**If the build fails with "hostname already has DNS records"**: `plimvy.com` or `www` still has an old `A`/`AAAA`/`CNAME` record (e.g. from a domain parking page). In the zone's **DNS → Records**, delete only those `A`/`AAAA`/`CNAME` records for `plimvy.com` / `www`, then **Retry build**.

**Do not touch** the MX, SPF (TXT), DKIM or DMARC records: email for the domain depends on them. A Worker custom domain does not change them.

Manual deploy from a computer logged in to Cloudflare (`npx wrangler login`): `npm run deploy`.

Optional: **Analytics & Logs → Web Analytics** → add `plimvy.com` → copy the token into `CF_ANALYTICS_TOKEN` (manual JS snippet option; the site stays cookieless).
