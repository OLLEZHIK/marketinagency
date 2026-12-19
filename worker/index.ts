/**
 * plimvy.com Worker.
 * - http:// and www.plimvy.com → 301 to https://plimvy.com
 * - POST /api/free-ad → validates and stores the request in D1 (table `leads`)
 * - everything else → static site (dist/, Astro build)
 */

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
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

const PLATFORMS = new Set(['Meta', 'TikTok', 'Other']);
const SPEND = new Set(['Under $5k', '$5k–$20k', '$20k–$100k', 'Over $100k', 'Not running ads yet']);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // http → https and www → apex, in one hop
    const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (!isLocal && (url.protocol === 'http:' || url.hostname === `www.${APEX}`)) {
      url.protocol = 'https:';
      url.hostname = APEX;
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/free-ad') {
      if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
      return handleFreeAd(request, env, url);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

async function handleFreeAd(request: Request, env: Env, url: URL): Promise<Response> {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const fail = (error: string, status = 400) =>
    wantsJson ? json({ ok: false, error }, status) : redirect(url, `/free-ad?error=${encodeURIComponent(error)}#form`);

  // Same-origin only
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).hostname !== url.hostname) return fail('Bad origin', 403);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail('Could not read the form.');
  }

  // Honeypot: real people never fill this hidden field.
  if (str(form.get('company_fax'))) return wantsJson ? json({ ok: true }) : redirect(url, '/thanks');

  const data = {
    name: str(form.get('name')),
    email: str(form.get('email')).toLowerCase(),
    website: normUrl(str(form.get('website'))),
    product_url: normUrl(str(form.get('product_url'))),
    ad_message: str(form.get('ad_message')),
    platforms: form.getAll('platforms').map((v) => str(v)).filter((v) => PLATFORMS.has(v)).join(', '),
    ad_spend: SPEND.has(str(form.get('ad_spend'))) ? str(form.get('ad_spend')) : '',
    consent: form.get('consent') ? 1 : 0,
  };

  if (!data.name) return fail('Please add your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) return fail('Please check your work email.');
  if (!isUrl(data.website)) return fail('Please check your brand website.');
  if (!isUrl(data.product_url)) return fail('Please check the product URL.');
  if (!data.consent) return fail('Please tick the consent box.');
  for (const [k, max] of Object.entries(LIMITS)) {
    if ((data as Record<string, unknown>)[k] && String((data as Record<string, unknown>)[k]).length > max) {
      return fail('One of the fields is too long.');
    }
  }

  const ip = request.headers.get('cf-connecting-ip') ?? '';
  const ipHash = ip ? await sha256(`${env.IP_SALT ?? 'plimvy'}:${ip}`) : null;
  const cf = (request as Request & { cf?: { country?: string } }).cf;

  if (ipHash) {
    const row = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM leads WHERE ip_hash = ?1 AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')",
    )
      .bind(ipHash)
      .first<{ n: number }>();
    if ((row?.n ?? 0) >= MAX_PER_HOUR) return fail('Too many requests. Please email us instead.', 429);
  }

  await env.DB.prepare(
    `INSERT INTO leads (name, email, website, product_url, ad_message, platforms, ad_spend, consent, country, ip_hash)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`,
  )
    .bind(
      data.name,
      data.email,
      data.website,
      data.product_url,
      data.ad_message || null,
      data.platforms || null,
      data.ad_spend || null,
      data.consent,
      cf?.country ?? null,
      ipHash,
    )
    .run();

  return wantsJson ? json({ ok: true }) : redirect(url, '/thanks');
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

function normUrl(v: string) {
  if (!v) return v;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function isUrl(v: string) {
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
  } catch {
    return false;
  }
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
