/**
 * plimvy.com Worker.
 * - http:// and www.plimvy.com → 301 to https://plimvy.com
 * - /industries/* (removed pages) → 301 to /work
 * - POST /api/free-ad → validates the request, stores it in D1 (table `leads`) and emails the owner.
 *   Used by the forms on /free-ad, /pilot, /starter and /growth, and the same pages under /local-services, with and without JavaScript.
 * - everything else → static site (dist/, Astro build), with byte ranges for video
 * - every response gets the cache and security headers from ./http
 */

import { sendLeadEmails, type EmailEnv } from './email';
import { LOCAL_PREFIX, payUrl } from '../src/config';
import { isEmail, isUrl, normUrl } from '../src/lib/validate';
import { finish, isRange, withRange } from './http';

interface Env extends EmailEnv {
  ASSETS: Fetcher;
  /** Secret used to hash IPs for rate limiting (wrangler secret put IP_SALT). */
  IP_SALT?: string;
}

const APEX = 'plimvy.com';
const MAX_PER_HOUR = 5;

const LIMITS = {
  name: 120,
  email: 200,
  website: 300,
  product_url: 500,
  ad_message: 2000,
  platforms: 100,
  ad_spend: 60,
} as const;

/** Known plans and the page each one is requested from. */
const PLAN_PAGES: Record<string, string> = { free: '/free-ad', pilot: '/pilot', starter: '/starter', growth: '/growth' };
for (const [plan, page] of Object.entries(PLAN_PAGES)) PLAN_PAGES[LOCAL_PREFIX + plan] = `/local-services${page}`;
const MAX_LOCAL = 200;
const MAX_SOURCE = 100;
const PLATFORMS = new Set(['Meta', 'TikTok', 'Other']);
const SPEND = new Set(['Under $5k', '$5k–$20k', '$20k–$100k', 'Over $100k', 'Not running ads yet']);

/** Addresses that people and tools guess. */
const MOVED: Record<string, [to: string, status: number]> = {
  '/sitemap.xml': ['/sitemap-index.xml', 301],
  '/contact': ['/team', 302], // not permanent: a contact page may come later
};

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return finish(new URL(request.url).pathname, await site.fetch(request, env, ctx));
  },
} satisfies ExportedHandler<Env>;

const site = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // http → https and www → apex, in one hop
    const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (!isLocal && (url.protocol === 'http:' || url.hostname === `www.${APEX}`)) {
      url.protocol = 'https:';
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }

    // The industry pages were removed; their old addresses lead to the work they were built around.
    if (/^\/industries(\/|$)/.test(url.pathname)) {
      url.pathname = '/work';
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/free-ad') {
      if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
      return handleFreeAd(request, env, ctx, url);
    }

    if (Object.hasOwn(MOVED, url.pathname)) {
      const [to, status] = MOVED[url.pathname];
      return Response.redirect(new URL(to + url.search, url).toString(), status);
    }

    if (url.pathname.endsWith('.mp4')) {
      // A part is cut from the whole file, so ask for the whole file.
      return withRange(request, await env.ASSETS.fetch(isRange(request) ? new Request(url) : request));
    }

    const res = await env.ASSETS.fetch(request);
    // "/pricing/", "/pricing.html" and "/index.html" have one address for good.
    return res.status === 307 ? new Response(null, { status: 301, headers: res.headers }) : res;
  },
};

async function handleFreeAd(request: Request, env: Env, ctx: ExecutionContext, url: URL): Promise<Response> {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  let form = new FormData();
  const fail = (error: string, field?: string, status = 400) =>
    wantsJson ? json({ ok: false, error, field }, status) : formWithError(env, url, form, error, field, status);

  // Same-origin only
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).hostname !== url.hostname) return fail('Bad origin', undefined, 403);

  try {
    form = await request.formData();
  } catch {
    return fail('Could not read the form.');
  }

  // Honeypot: real people never fill this hidden field.
  if (str(form.get('company_fax'))) return wantsJson ? json({ ok: true }) : redirect(url, '/thanks');

  const source = (str(form.get('source')) || sourceFromPage(request)).slice(0, MAX_SOURCE);
  form.set('source', source); // kept if the form has to be shown again

  const data = {
    plan: str(form.get('plan')) || 'free',
    name: str(form.get('name')),
    email: str(form.get('email')).toLowerCase(),
    website: normUrl(str(form.get('website'))),
    product_url: normUrl(str(form.get('product_url'))),
    ad_message: str(form.get('ad_message')),
    platforms: form.getAll('platforms').map((v) => str(v)).filter((v) => PLATFORMS.has(v)).join(', '),
    ad_spend: SPEND.has(str(form.get('ad_spend'))) ? str(form.get('ad_spend')) : '',
    consent: form.get('consent') ? 1 : 0,
    portfolio_ok: form.get('portfolio_ok') ? 1 : 0,
    source,
  };

  const local = data.plan.startsWith(LOCAL_PREFIX);
  const service = str(form.get('service'));
  const area = str(form.get('area'));

  if (!Object.hasOwn(PLAN_PAGES, data.plan)) return fail('Unknown plan.');
  if (!data.name) return fail('Please add your name.', 'name');
  if (!isEmail(data.email)) return fail(`Please check your ${local ? '' : 'work '}email.`, 'email');
  if (!isUrl(data.website)) return fail(local ? 'Please check your website or business page.' : 'Please check your brand website.', 'website');
  if (local) {
    if (data.product_url && !isUrl(data.product_url)) return fail('Please check the link to your photos.', 'product_url');
    if (!service) return fail('Please add the service to advertise.', 'service');
    if (!area) return fail('Please add the area you work in.', 'area');
    if (service.length > MAX_LOCAL) return fail('This field is too long.', 'service');
    if (area.length > MAX_LOCAL) return fail('This field is too long.', 'area');
  } else if (!isUrl(data.product_url)) return fail('Please check the link to the product.', 'product_url');
  if (data.plan.replace(LOCAL_PREFIX, '') === 'free' && !data.ad_spend) return fail('Please choose your monthly ad spend.', 'ad_spend');
  if (!data.consent) return fail('Please check the box that lets us email you.', 'consent');
  for (const [k, max] of Object.entries(LIMITS)) {
    if ((data as Record<string, unknown>)[k] && String((data as Record<string, unknown>)[k]).length > max) {
      return fail('This field is too long.', k);
    }
  }

  // No columns of their own: the two answers open the note, in the database and in the email.
  if (local) data.ad_message = [`Service: ${service}`, `Area: ${area}`, data.ad_message].filter(Boolean).join('\n');

  const ip = request.headers.get('cf-connecting-ip') ?? '';
  if (!env.IP_SALT) console.warn('IP_SALT is not set: IP hashes use the public default and are easy to reverse.');
  const ipHash = ip ? await sha256(`${env.IP_SALT ?? 'plimvy'}:${ip}`) : null;
  const cf = (request as Request & { cf?: { country?: string } }).cf;

  if (ipHash) {
    const row = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM leads WHERE ip_hash = ?1 AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')",
    )
      .bind(ipHash)
      .first<{ n: number }>();
    if ((row?.n ?? 0) >= MAX_PER_HOUR) return fail('Too many requests. Please email us instead.', undefined, 429);
  }

  const country = cf?.country ?? '';
  const saved = await env.DB.prepare(
    `INSERT INTO leads (name, email, website, product_url, ad_message, platforms, ad_spend, consent, country, ip_hash, plan, source, portfolio_ok)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`,
  )
    .bind(
      data.name,
      data.email,
      data.website,
      data.product_url,
      data.ad_message || null,
      data.platforms || null,
      data.ad_spend,
      data.consent,
      country || null,
      ipHash,
      data.plan,
      data.source || null,
      data.portfolio_ok,
    )
    .run();

  // The lead is safe now; email problems are logged and never reach the visitor.
  ctx.waitUntil(sendLeadEmails(env, { ...data, id: saved.meta.last_row_id, country }));

  const pay = payUrl(data.plan, data.email, saved.meta.last_row_id);
  if (wantsJson) return json(pay ? { ok: true, pay } : { ok: true });
  return redirect(url, pay || '/thanks');
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Without JavaScript the hidden `source` field is empty, but the page address may still carry it. */
function sourceFromPage(request: Request) {
  try {
    const q = new URL(request.headers.get('referer') ?? '').searchParams;
    return q.get('utm_source') || q.get('src') || '';
  } catch {
    return '';
  }
}

/** No JavaScript: show the same form again with the error, the marked field and everything already typed. */
async function formWithError(env: Env, url: URL, form: FormData, error: string, field: string | undefined, status: number) {
  const plan = str(form.get('plan'));
  const page = await env.ASSETS.fetch(new URL(Object.hasOwn(PLAN_PAGES, plan) ? PLAN_PAGES[plan] : PLAN_PAGES.free, url));
  const rewritten = new HTMLRewriter()
    .on('[data-error]', {
      element(el) {
        el.removeAttribute('hidden');
        el.setInnerContent(error);
      },
    })
    .on('[data-free-ad] input', {
      element(el) {
        const name = el.getAttribute('name') ?? '';
        const values = form.getAll(name).map(str);
        if (el.getAttribute('type') === 'checkbox') {
          if (values.includes(el.getAttribute('value') ?? 'on')) el.setAttribute('checked', '');
        } else if (values[0]) el.setAttribute('value', values[0]);
        if (name === field) el.setAttribute('aria-invalid', 'true');
      },
    })
    .on('[data-free-ad] textarea', { element: (el) => void el.setInnerContent(str(form.get('ad_message'))) })
    .on('[data-free-ad] select', { element: (el) => void (field === 'ad_spend' && el.setAttribute('aria-invalid', 'true')) })
    .on('[data-free-ad] option', {
      element(el) {
        if (el.getAttribute('value') === str(form.get('ad_spend'))) el.setAttribute('selected', '');
      },
    })
    .transform(page);
  return new Response(rewritten.body, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

function redirect(base: URL, path: string) {
  return Response.redirect(new URL(path, base).toString(), 303);
}
