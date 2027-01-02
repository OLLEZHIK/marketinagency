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
- Font: one family, Archivo variable (weight + width axes, latin subset) via `@fontsource-variable/archivo`. See "Redesign" below.
- `public/.assetsignore` keeps `.gitkeep` files out of the deploy.

## Media and placeholders

- Build-time check (`src/lib/media.ts`): each frame is a slot filled by its `.mp4`. The `.jpg` poster is optional since the slot change: without it the video loads its metadata and shows its first frame. Posters are still recommended (the brief asks for them). `?slots` on any page shows the slot map. Otherwise a drawn storyboard frame of the product with its caption, marked "Storyboard" (see "Redesign").
- With a remote `MEDIA_BASE_URL` the build can't check files, so `MEDIA_REMOTE_AVAILABLE` (default `'all'`) decides.
- File slugs beyond the examples in the brief: `chewdy_problem-solution_9x16`, `dewlin_presenter_9x16`, `chewdy_presenter_9x16`, `whiskit_hero_9x16`, `whiskit_mascot_9x16`, and `dewlin_hookset_9x16` for the "Hook set" card. Full list in README.
- Portfolio has 7 items (Dewlin 3, Chewdy 2, Whiskit 2). Home shows the first 6 (2 per brand); `/work` adds the Dewlin hook-set card.
- Hero: 3 phones; the middle one is Dewlin hero and the only video with `preload="metadata"`. On mobile all three sit in a row.
- Hook switcher: three stacked tab panels inside one phone frame (ARIA tabs, arrow/Home/End keys). Switching pauses the others and restarts the chosen one from 0 — same effect as swapping `src`, and simpler with placeholders.
- Video behaviour: autoplay muted when ≥ 40% in view, pause out of view. Click the video or the speaker button to unmute (unmuting one mutes the rest). With `prefers-reduced-motion: reduce`, nothing autoplays; a play button sits on the poster. If the browser blocks autoplay (e.g. low-power mode), the play button shows too.
- No-JS: videos show their poster and don't play. Acceptable for v1.

## Content

- §4.7 "Files named by concept, hook and format" got a short second line ("Ready to upload, easy to read in Ads Manager") to match the two-line style of the list.
- §4.10: the four services each got one plain line of description. "AI brand characters" links to `/work` once `whiskit_mascot_9x16` exists; all show "Coming soon" until then.
- The free-ad mailto fallback prefills subject "Free 10-second ad" and a body with the same fields as the Tally form.
- Nav links point to `/#work`, `/#how`, `/#pricing`, `/#faq` so they also work from other pages. Footer "Work" goes to `/work`.
- Copy uses typographic apostrophes and quotes.
- 404 headline: "This cut didn't make the edit."

## Colour / accessibility

- Hook yellow (#FFD23F) always carries **ink** text; it is never text on white.
- `--on-dark-dim #C9BFD0` for secondary text on ink and plum backgrounds (AA on both).
- Focus ring: 3 px plum outline, yellow on dark sections.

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

## Redesign (19 December 2026)

The first version read as generated: cream background, Bricolage + plum/coral, caps eyebrows, a two-colour headline, 01/02/03 markers, pills, empty phone placeholders. A landing-page review and an anti-slop pass led to a rebuild:

- **Palette:** white, ink #16121B, plum #4B1F5E (brand, primary buttons), plum-deep #2B1236 (hook band), one accent, hook yellow #FFD23F, used only for the "hook" idea: the selected hook, progress bars, pins, link underlines, the button on plum. Grey #67606C, line #E7E3EA, mist #F6F4F7.
- **Type:** Archivo only. Headings at width 118, weight 800, one colour; body at normal width. No caps labels, no middle-dot meta, no arrows in links.
- **Shape:** 8 px radius on buttons and panels, 26 px on phone frames, nothing pill-shaped. No reveal-on-scroll animation; motion is only the videos.
- **Product visible before videos exist:** every phone shows an SVG storyboard frame of the spec product (serum, chew toy, frother, mug) with its real caption and a hook/body/CTA progress bar, tagged "Storyboard". When an mp4 + poster is added it replaces the frame automatically.
- **New sections:** "Your product, not a lookalike" (packshot to ad frame), "What's in every ad" (an annotated frame plus the delivery folder's file names). "Problems" and "Included" were folded into these; "Slow and vague" moved into the promises' "What we don't promise" box.
- **Hook switcher:** a timeline (3 hooks, one shared body and CTA) drives the phone; Meta's look-alike rule is noted under it.
- **Pricing:** one bordered table, the popular plan in plum with a yellow strip.
- **Mobile:** the three hero frames sit in a row on the first screen, so the product shows without scrolling.
- `public/og.png` regenerated in the new style (`npm run og`).
- Lighthouse after the redesign (local, mobile): / 97/100/100/100, /work and /free-ad 100 across.

## Email (19 December 2026)

Cloudflare Email Routing forwards hello@plimvy.com to the owner's Gmail. MX `route1-3.mx.cloudflare.net` and SPF `include:_spf.mx.cloudflare.net` are in place; nothing else was changed in DNS.

## Shorter copy, slots, favicon (19 December 2026)

- Copy cut across the site on the owner's request: hero is one headline and one two-line lead (the trust checklist is gone), section intros are one line, Anatomy, Steps and Promises lost their explanations, pricing heading is just "Pricing". Nav dropped "How it works" (still in the footer).
- Hook switcher: tabs sit beside the video on phones and tablets, so the choice and the result fit on one screen (checked at 360×740, 375×667, 390×844, 768×1024). The timeline bars, the Meta note and the caption under the phone were removed; the hook description moved into the frame's accessible label.
- Work on phones: a 2-column grid instead of a horizontal carousel.
- Favicon: a solid yellow "p" whose bowl is a play button, on plum. `public/apple-touch-icon.png` (180 px) is rendered from it.

## Visual bug pass (19 December 2026)

- Hero (desktop): phones narrower (44%) and kept inside the content edge; the two side phones hide their captions, since the front phone covers their middle. The phone block's height follows its aspect ratio, so there is no dead space below.
- Header: buttons never wrap; at 340px and below the wordmark and header button shrink.
- Pricing on tablets: the stacked table uses the full width.
- Free-ad form: missing fields get a red border and `aria-invalid`, and the error names them.
- "Your product, not a lookalike": the photo panel has the phone's 9:16 shape, so both line up; captions are "Your photo" and "The ad".
- Tap targets: footer links and standalone text links are at least 44px tall on phones.

## Positioning brief, after the competitor review (19 December 2026)

- **Positioning:** "AI-native video ad studio for brands", not a DIY generator. Hero: "Video ads built from your real product." plus one line that people direct and AI produces. E-commerce focus shows through the cases and "Ads are where we start", not the headline.
- **Palette:** purple dropped. Ink #141418 and white carry the page; hook yellow #FFD23F is every action button on dark grounds and the final CTA band; blue #2E40E8 is the one colour block (hook switcher). Section rhythm: ink hero, mist, blue, white, mist, white, ink facts, white, mist, white, yellow CTA, ink footer. Header is ink with a yellow button.
- **Hero:** shows all ten video slots as a ribbon that moves on its own (70 s loop). It pauses on hover or keyboard focus; with reduced motion it stops and becomes a normal scrollable row. The second copy of the loop is `inert` and hidden from screen readers.
- **New "Plimvy vs. the alternatives":** AI ad generators, freelancers, agencies. Qualitative only, with no invented prices or timings for others. On phones each row becomes a card, so nothing scrolls sideways.
- **Proof block "What you can count on":** we have no client logos or reviews, so instead of a Superside-style logo wall it shows terms we can be held to: 48 h test ad, 3 hooks, +2 ads if late, 0 credits/contracts. "What we don't promise" stays as one line. This replaces the old promises section.
- **Human role** stated in three places: hero line, the three-step list in "Your product, not a lookalike" (a person directs, AI produces, we check every frame), and the facts block.
- **Pricing:** "No credits: you pay per ad." One action name everywhere: "free test ad".
- Favicon and OG image moved to ink + yellow.

## Palette trials (19 December 2026)

Five palettes from the owner's colour study can be tried on the live site without changing the default: open any page with `?palette=forest`, `cobalt`, `espresso`, `petrol` or `graphite` (`current` goes back). A switcher then appears at the bottom of the screen and the choice holds for the browser tab. Only colours change: every colour on the page now comes from a few roles (`--ink` dark ground and text, `--block` colour section, `--hook` accent, `--cta-bg` final band, `--accent-on-light`). In light-block palettes the block and the final band carry dark text, and the accent stays on buttons and small marks. Two values were nudged for readable contrast: graphite's red is #EF4D3E (not #E63B2E), and espresso's hook-tab captions use the full dark colour. Once one is chosen, its values become the defaults and the switcher can be removed.

## Palette chosen: forest and pink (19 December 2026)

The owner picked "forest and pink". It is now the default and the trial switcher is gone: ink #0E241E (dark grounds and text), pink #F4C2D1 (hook block and final CTA band, dark text), lime #E2F154 (buttons, hook bars, pins, small marks only). Small accent text and focus rings on white use the forest colour. Favicon, OG image and the storyboard progress bars follow.

## No decorative underlines
- Coloured underlines on links read as a template tell, so the site uses none.
- Standalone links ("See the work", "See all work", 404, thanks, "Or email…", booking) are outline buttons (`btn btn--line`, white on dark sections).
- Links inside sentences are bold with no underline. Header and footer links change colour on hover.
- Work filters are bordered 8px tabs; the selected one is filled ink.

## Font trials
- Type now goes through tokens: `--font`, `--font-display`, `--display-weight`, `--display-track`, `--font-mono`.
- `?font=1..4` loads `/font-trials/fonts.css` and swaps those tokens (kept for the visit; `?font=0` turns it off). Without the parameter nothing extra loads.
- 1 Satoshi + JetBrains Mono, 2 Bricolage Grotesque + DM Sans, 3 Clash Display + Inter, 4 General Sans + IBM Plex Mono. Satoshi, Clash Display and General Sans are Fontshare fonts (free for commercial use), self-hosted.
- The suggested Instrument Serif italic on one or two headline words was left out: accenting a single word is one of the commonest template tells.
- Trial 3 tuned: JetBrains Mono for small technical labels (Storyboard badge, formats `9:16, 4:5, 1:1`, file names) via the new `--font-label` token; H2/H3 in Clash Display 500; H1 line-height 1.05.
- Trial 3 made bold on request: all headings Clash Display 700, tracking +0.005em so letters don't touch. Clash Grotesk was tried and is narrower, so it was dropped.

## Site fonts: Clash Display + Inter (trial 3 chosen)
- Headings, prices and the wordmark: Clash Display 700, letter spacing +0.005em, H1 line-height 1.05. Text: Inter (variable). Small technical labels (Storyboard badge, formats, file names): JetBrains Mono.
- All three are self-hosted in `public/fonts/`; Clash Display and Inter are preloaded. Clash Display is a Fontshare font under the ITF Free Font License, which allows commercial use.
- Archivo, its wide `wdth` settings and the `?font=` trials were removed. `og.png` was regenerated with the new fonts.

## First real videos
- Source: the studio's Google Drive. The Drive connector only downloads files under 10 MB, so only those could be taken: Samples 6 (Erayba shampoo), 7 (Bastırıver presenter spot) and "tv ad" (MR Sushi delivery). Re-encoded to 720 px wide H.264 with posters, 0.3–1.6 MB each.
- Left out: the two Portfolio clips (horizontal news-style drone and train-crash shots, not product ads) and Samples 10 (a Red Bull spot: showing that trademark could read as Red Bull being a client).
- Real ads go first in `work.ts`; the invented spec brands stay after them as storyboards. Filters became Beauty, Food, Brand, Pets, Kitchen. The grid note now says real ads come first and storyboards are concepts.

## Spec ads from the media/first-three-ads branch
- Took only the videos (public/media: dewlin, squishi, kirro, tundro, chewdy) and the matching data from that branch; its skill scripts and CLAUDE.md were not brought over.
- Order in work.ts: the five rendered spec ads, then the three real Drive ads, then the storyboards still waiting. Home now shows six real videos and no storyboards.
- The hook switcher uses the Tundro tumbler (three hooks). The grid note now reads "Mostly spec ads for brands we invented. Frames marked Storyboard are still in production."

## Chewdy in the hook switcher
- The switcher now shows the three Chewdy hooks (problem first, result first, challenge); body and CTA are the same in all three. The Tundro hook files stay in `public/media/tundro/` but only `tundro_hero` is shown.
- Chewdy and Tundro videos were updated to the re-exported versions from `media/first-three-ads`.
- The sound button sits closer to the corner in small frames so it doesn't cover captions.

## Drive videos removed
- Erayba, MR Sushi and Bastırıver were removed at the user's request (files, data, Food and Brand filters). The originals stay on Drive. Every ad on the site is now a spec ad for an invented brand, and the grid note says so.
- Tundro's split-screen version (H02) takes the sixth place on the home page so no storyboard shows in the grid there.
- Sections that need one specific ad now look it up by file name. Looking it up by scene had put Bastırıver in the "Your product, not a lookalike" block.

## Redesign v2 (docs/TZ-redesign-v2.md)
- **Videos have no frame**: 16px corners (12px on phones) and a 1px hairline. At most 4 play at once; the play button shows only for reduced motion or refused autoplay.
- **Storyboards are gone** with their drawings, the empty slots and the `?slots` map. Only finished ads are shown.
- **Project pages** at `/work/<slug>` rather than pop-ups, so they can be sent as links and found in search. Cards and ribbon tiles open them; the sound button still works on its own. The copy describes what is on screen and claims no results.
- **Hook block**: three 2-second silent loops side by side on computers, one with a switcher on phones. "Play full ad" loads the whole ad with sound.
- **Comparison**: on phones Plimvy against one alternative at a time.
- **"What you get for one ad"** replaces "What's in every ad". The three formats are all stills of the same end card (not one video and two stills as in the spec), because the same picture three times explains formats faster. They are made from the 9:16 ad until real 4:5 and 1:1 exports arrive.
- **"Product shot"** is a clean frame from the Dewlin ad until there is a real product photo, so it isn't labelled "Your photo".
- Ad length ("15–30 s") is no longer stated: the portfolio runs 13–16 s and the owner hasn't confirmed the number.
- "3 hooks" in the dark block became "1 round of revisions", which the FAQ already promises.
- On phones the large card on the home page is 4:5 instead of 9:16, to keep the page shorter.

## Ribbon, photos and prices
- The ribbon at the top never shows the same product twice in a row, also where it loops. All its clips play at once from the start; to keep that light they are 8-second silent copies (432 px wide), without a sound button. The sound is on the project page.
- "What you get for one ad" uses realistic photos of the Dewlin range, generated from the ad's own product so labels match.
- Prices changed by the owner: Pilot $300, Starter $800, Growth $1,300 (per ad $100, $80, $65).
- On phones the ribbon moves right to left at about 44 px/s and a tap no longer stops it (hover pause is for a mouse only). With the system setting "Reduce Motion" on, it stays still and can be swiped.
- "Your product, not a lookalike" now pairs Tundro: a photo of the tumbler in its box next to the Tundro ad, because both show the front, the engraving and the handle from the same side. The photo is captioned "Spec product": it is AI-made and the brand is invented.

## Audit v3: leads, promises, pilot
- **Every lead is emailed to the owner** after it is saved in D1. The address is a Worker secret. The confirmation to the lead is built and off, see README. It repeats only the links, not the free text, so nobody can use the form to send their own message to a stranger.
- **"2 business days"** is the one promise for the free ad, from `FREE_AD_TIME`.
- **Claims match a one-person studio**: "A person directs", "Recommended" instead of "Most popular", first comparison row "Who does the work". Call booking and Cal.com appear in the privacy policy only when `BOOKING_URL` is set.
- **`/pilot`** shares its form and layout with `/free-ad`. "What happens next" there repeats sections 2 and 3 of the terms.
- **Source** is `utm_source` or the referring host, carried between pages as `?src=`. Links to a section of the same page are left alone, or they would reload it.
- **Same field rules in the browser and the Worker** (`src/lib/validate.ts`). Without JavaScript the Worker shows the form again with the error, the marked field and everything already typed; before, the error was invisible there.
- **Tundro in "Your product, not a lookalike"** starts at second 2.0, where the colour matches the photo.
- **Branch previews** never built, because Cloudflare needs a `previews` block in `wrangler.jsonc`. It is there now and empty, so previews can't write to the real leads.
- "Tell us what you need" is an outline button, not a bold link: next to the bold list it could not be told apart.
- "2 days" is wider than "48 h", so the big numbers in the dark block are smaller on 900-1400 px windows.

## Site structure (reference: superside.com/pricing)
- Taken from the reference: the order of the menu, a pricing page made of cards, a plan table, "every plan includes", a dark block of facts and a two-column FAQ, and separate pages per service. Not taken: its look, texts, client logos, project counters and ratings. Plimvy has no such numbers yet, so the dark block keeps the terms we can be held to.
- **Menu:** Services, Work, Pricing, Why us. Before, Pricing and FAQ only scrolled the home page.
- **Services are ad types** (problem to solution, demo, hero) because that is what the finished ads show. Other video is one section with "price by quote": no examples and no fixed price exist for it.
- **Industries removed** at the owner's request: menu item, footer column, the block on the home and services pages, and the three pages. Their old addresses redirect (301) to `/work`, where the same ads are.
- **FAQ:** 30 questions in four groups. Every answer about time, money and rights comes from the terms. The ad length is `AD_LENGTH` in `src/config.ts`, used in the FAQ and the terms: 10 to 30 seconds depending on the type of ad, confirmed by the owner.
- **AI demos are not proof:** copy says an ad shows what the product really does, never that it proves it or was filmed.
- **Home** is shorter on comparison (now on `/why-plimvy`) and shows six questions. The "Ads are where we start" block became part of "What we make".
- **Custom** is the fourth price card, by quote, in place of the line "Need more? Email us".
- No blog: it needs real articles, not filler.
- **Page ground** is a pale lime (`--page`, #fbfcf5) instead of white, lightened after the owner found #f6fae4 too green, on every page so they match. Quiet cards, panels and hairlines got the same tint. Form fields and the menu panel stay white.
- **`leads.email_status`** keeps the result of the owner's email for each lead, so a silent failure shows next to the lead. Email addresses in error texts are replaced before saving. Migration 0003 only adds a column.

## Performance page
- **`/performance`** explains why a brand needs many different ads. The menu says "Performance", as the owner suggested; the heading says what the page is about: "One good ad is not enough."
- **Every number has a link to its source** right under it, and all facts live in `src/data/performance.ts`. Only Meta, TikTok and NCSolutions themselves are cited, not agency blogs that retell them.
- **Honest about hooks:** Meta groups ads that look alike, so our three hooks are described as versions of one idea. Plans are counted in ideas.
- **No promised results:** the page says we make the ads and don't run them, and that platforms earn from ads, so their advice is a direction.
- Left out: Meta's figures on conversions from its own AI models. They measure Meta's system, not the effect of having more ads.
- **Phone menu below 980 px** (was 860), so the top menu has room for Performance and one more item.

## Company details
- **Zhelitrade OÜ** (registry code 16667746) is named in the footer, terms, privacy policy and the FAQ about payment. The owner supplied the company; name, code and address match the Estonian e-Business Register on 24 December 2026.
- The footer says "Plimvy is a brand of Zhelitrade OÜ", because the invoice carries a different name from the site.
- No VAT number is shown: the register lists none.

## Ordering a plan, free ad limit, the maker
- **Starter and Growth can be ordered** at `/starter` and `/growth`, with the form of `/pilot` (all three come from `src/pages/[plan].astro`). Before, their buttons led to the free ad and the chosen plan was lost. The free ad stays the main button everywhere else and is linked right under the plans.
- **Free ads are limited per week**, stated on the form page, in the FAQ and the terms, without a number until the owner names one. The 2 business days stay the normal case.
- **`/team`** is a page of its own, at the owner's request, linked from "Why us" and the footer. It is unlinked and out of search until a photo file is added, so no placeholder can go live. The founder's photo was supplied and confirmed by the owner; the file they sent carries Google's AI-generated mark.

## No subscription, packs paid once
- The owner dropped the monthly plans on 24 December 2026. Pilot, Starter and Growth are one-off packs of 3, 10 and 20 ads at the same prices. Everything about renewal, cancelling and unused ads is gone from the site and the terms.
- **Delivery of 10 and 20 ads** is "dates agreed with you", because no fixed time has been set by the owner.
- **Card payment** uses Stripe Payment Links (`PAYMENT_LINKS` in `src/config.ts`), not our own checkout: no card data or secret keys in this site. The form comes first, at the owner's request after trying both ways: the buyer sends the product, reads that we contact them again after payment, then goes to Stripe with the email and `lead-<id>` filled in. The order form leaves out ad platforms and ad spend, so it stays short. The confirmation email repeats the payment link.
- **The three links are live** since 24 December 2026, in the Plimvy Stripe account: $300, $800 and $1,300, one-off, cards and Link only, so the page matches "pay by card". No tax is added, because the company is not registered for VAT; if that changes, turn on automatic tax on the links.
- **Our team** says only what is already promised elsewhere on the site or is in the Estonian business register. Experience, client names and numbers appear only when the owner supplies them.
- **Eduard and Maya** were added to `/team` on 24 December 2026. The owner says they are real people and that the photos are AI-enhanced versions, so the page says "Portraits enhanced with AI". Their years of experience are the owner's words.
- **Vitalii's photo** on `/team` was replaced on 25 December 2026 with one the owner sent. It carries Google's AI mark. It is cropped so the unreadable sign in the background stays out.
- **The note "Portraits enhanced with AI"** was removed from `/team` on 25 December 2026 at the owner's request.

## Technical audit, 25 December 2026
- **Security headers** on every response, in `worker/http.ts`. HSTS is without `preload`: getting on that list is hard to undo and covers every future subdomain. The content policy was checked on all pages, phone and desktop, before it was enforced, so there was no report-only period. It allows Cloudflare's analytics hosts, because Cloudflare adds that script to the pages by itself, and Stripe as a form target.
- **The privacy policy still names Cloudflare Web Analytics.** The audit found no script in the code, but Cloudflare inserts it for real browsers, so the text is true.
- **Page weight:** the videos at the top of inner pages are now the small silent clips; the full ad loads when the sound is turned on. The ribbon loads four clips first and the rest as they come near. Pictures have WebP copies, and posters are normal lazy pictures under the video. Lighthouse, phone: home 3.5 MB to 1.3 MB, pricing 4.3 MB to 0.2 MB.
- **The full ads were not compressed again.** They are already close to the suggested setting: a test on the heaviest one saved 18% at a visible cost, and they are the portfolio.
- **Video parts (206)** are cut in the Worker, because static assets only come whole. The files are 2 MB at most.
- **`/media/` is cached for a week, not a year:** the names don't change when a file is replaced.
- **`/contact`** leads to `/team` with a temporary redirect, in case a contact page comes later. Other address fixes are permanent (301).
- **Header near 500 px:** the fault in the audit could not be reproduced. The phone menu shows at every width up to 980 px. Menu items can no longer wrap or shrink.
- **`twitter:site` is not set:** nobody has confirmed that @plimvy is ours, and the tag would credit whoever owns it.

## Form wording, 27 December 2026
- **"What should the ad say?" became "Anything we should know?"** in every form, at the owner's request: the old wording was hard to understand. The hint is now an example. It says "this month" rather than a date, so it doesn't go stale. The field is still called `ad_message` in the code and the database.
- **The company name left the footer** at the owner's request; it is now in "The company" on `/team`. The footer keeps a "Company details" link to it on every page, because EU rules want a seller's details easy to find. Terms, privacy and the payment FAQ still name Zhelitrade OÜ, as the buyer contracts with it.

## Polish of the home page, 28 December 2026
- **Recent work:** each card says "View case" with an arrow. The owner asked for the arrow, so arrows are allowed on these labels and on "Play full ad", and nowhere else. Under a mouse the picture grows by 2% and the arrow moves. The click areas are as before: the card opens the case, the speaker only changes the sound.
- **Hook block on phones** (up to 640 px): three buttons in a row, one video at full width, its text and "Play full ad" below. Tablets show all three videos side by side, because the old two-column layout had the same gap there.
- **"Play full ad" is a text button under the video**, so nothing covers the captions. While the ad plays it says "Stop the ad". The thin edge around these three videos is gone; on the pale page it stays, or light frames would melt into the background.
- **JetBrains Mono** for timecodes, formats, step numbers and the "Recommended" badge, through `--font-label`. Prices and large figures stay in Clash Display.
- **Timecodes** read 0:00–0:02 and are rounded to whole seconds. The exact times stay in `src/data/work.ts`.

## Plain texts and payment, 28 December 2026
- **One word per thing.** What a client buys is a "pack", not a "plan", which sounds like a subscription. "Spec ad" is now "sample ad", "one-off" is "one-time", and "hook" is explained once, on the home page. The arrow on the work cards stays; only the words next to it changed, because "View case" reads as a client story.
- **`/performance` is called "How many ads" in the menu.** The page is research on how many ads a brand needs, and "Performance" promised our own results. The address stays.
- **No payment on the site.** The order form is a request. We reply by email with the ideas and the delivery date, and the payment link comes with them. This replaces the card payment right after the form.
- **30% to start, the rest after the client has seen the finished ads**, chosen by the owner. Packs of 10 and 20 come and are paid for in two halves. The first payment is refundable until the client approves the scripts.
- **Finished ads are shown with a watermark.** Clean files and rights pass to the client after full payment, for each half separately.
- **The old Stripe links** ($300, $800 and $1,300) are no longer used by the site. New ones for the new amounts are sent by email.
- **The new `/terms` text** (sections 2 to 5) has not been read by a lawyer.
- **"See how it's built" sits under the name on small cards** at every width. It is longer than "View case" and covered the names on wide screens.
- **Link previews (`public/og*`) are redrawn** with the new words, and the form errors shown without JavaScript use the new field names.
- **Without JavaScript** the browser covered every video with its own dark player and some buttons did nothing. Now the pictures stay, the dead buttons are hidden, the phone menu leads to the links in the footer, and the ad on a project page can be played with the browser's player.

## Welcome offer, 1 January 2027
- **Three ads for $100 on a brand's first order**, chosen by the owner. The free test ad is the first of the three: the buyer watches it, then pays $100 once for two more, 10 to 20 seconds each. The regular pilot stays at $300 for later orders and is always shown next to the offer.
- **One switch:** `WELCOME` in `src/config.ts`. `on: false` brings back the $300 pilot on every page, in the terms and in the emails.
- **Starter lost its "Recommended" badge** while the offer is on. At $80 per ad next to about $33 it can't be the first thing we recommend.
- **No watermark step in the welcome offer**, because the $100 is paid before the two ads are made. It is refundable until the client approves the scripts.
- **The home page headline** is now "We turn your image ads into video ads." Many brands on the outreach list run mostly still ads, so it names what they already have. A product link alone is still enough. `public/og.png` is redrawn to match.

## Home page: comparison and hero, 1 January 2027
- **The comparison table is back on the home page**, asked for by the owner, right after the hook block, because the table uses the word "hook" and that block explains it. It is the same component as on `/why-plimvy`, with its own heading and a link to the full page.
- **No paragraph under the home page headline.** The owner asked to remove it. The headline and the two buttons stay.
- **The "You pay" row** says "after a free first ad" while the welcome offer is on, because the $100 is paid before the two paid ads are made. With the offer off, the old words come back.

## Phones: one block, one screen, 1 January 2027
- **The owner's main rule for phones:** a block of the home page fits on one screen, below the sticky header. `--room` in `global.css` is that height; blocks size their pictures from it. It uses `svh`, the height with the browser bars showing, so nothing jumps on scroll.
- **Measured** at 360×640, 390×664 and 412×780: every home page block fits. On the smallest iPhones (375×553 visible) the first screen, the comparison table and the pricing cards are 20 to 60 px taller than the screen.
- **Hook block:** the video on the left, the three buttons, the text and "Play full ad" on the right. The timeline strip is left out on phones; the text above says the same.
- **Sample ads and packs** are a row to swipe, with the next card showing at the edge. The note under the packs is folded on phones under its first sentence, "You don’t pay when you order."
- **The welcome offer is on the first screen**, one line between the headline and the buttons, at every width. The amount comes from `WELCOME`.
- **The packs come right after "Why order from Plimvy"** on the home page, asked for by the owner. "How it works" and the promises follow further down.

## Home page: packs on forest, a ribbon to drag, 1 January 2027
- **The packs stand on the forest ground** on the home page (`<Pricing dark />`), because the owner saw the comparison and the packs run into each other. The first order is the lime card, so here lime is also a large surface. `/pricing` keeps the light version: no block above it competes.
- **Fewer buttons where the two blocks meet:** the comparison on the home page has one button, and "Compare packs" sits under the packs. Phones keep it next to the heading, to stay on one screen.
- **The ribbon on the first screen still runs by itself** and can be dragged with a finger or a mouse, moved with two arrows or scrolled sideways on a trackpad. It loops both ways and carries on by itself after a pause of 1.5 to 2.5 seconds. With reduced motion it is an ordinary row to scroll.

## Home page: the film about Plimvy, 2 January 2027
- **The owner's 26-second film (version 4) is its own block right after the first screen** (`Film.astro`). The ribbon shows the work, and the film then says who we are and how it goes, before the sample ads. In the first screen itself it would compete with the ribbon.
- **On the pink ground**, between the forest first screen and the pale sample ads, so the neighbours don't run together.
- **It runs silent by itself** from a small copy (0.7 MB), which loads only when the block is near. The file with sound (2.0 MB) loads on the first press of "Play with sound" and starts over, so the film is heard from its first second. The owner's original is 1080×1920, 6.9 MB; the site has 720×1280.
- **The free ad and "2 business days" are burned into the film.** If `FREE_AD_TIME` or the offer changes, the film must be replaced too.
- **The note about Tundro is repeated as text**, because the film says it only in its last seconds.

## Online stores and local services, 1 January 2027
- **One home page, two directions**, agreed with the owner: `/online-stores` and `/local-services`. A store wants sales of a product and a plumber wants calls, so one text for both would fit neither. The home page no longer says "e-commerce" and asks "What do you run?" right after the film.
- **Not to be published before there are sample ads for services.** The owner doesn't want empty pages on the live site. An ad with `audience: 'services'` in `src/data/work.ts` appears at the top of `/local-services` by itself.
- **The headline about image ads moved to `/online-stores`.** A roofer rarely has image ads to turn into video. The home page says "Video ads for your business."
- **Same packs and prices for both**, shown separately: each page has its own set, the home page and `/pricing` have a switch. Only the line under the price, the order links and the form differ.
- **Forms for services** ask for a website or business page, the service, the area, and an optional link to photos. Order pages live under `/local-services/`, and a switch above every form leads to the other kind.
- **No new database columns.** Leads from services have `plan` starting with `local-` and the service and area as the first lines of the note. This way the release needs no database change that could be forgotten and lose leads.
- **Services menu became "Online stores"**, because the three ad types are about products. `/services` keeps its address.
- **No made-up finished jobs:** the FAQ says shots of finished work are built from the client's photos.
- **Phone menu below 1080 px** (was 980), because the top menu has one more item.
- **Phones:** the new blocks follow the one-screen rule. The two direction cards show only the name, one line and a button. In the home page pricing block the switch takes the place of "Compare packs". The lists on `/local-services` are cards to swipe.
- **Neighbouring blocks never share a ground.** The packs are on forest on the home page and on both direction pages, and the two direction cards on the home page stand on the pale panel colour.
- **The film stays on the shared home page**, where the owner put it. It shows a product, so the text next to it says it is the example of an online store.
