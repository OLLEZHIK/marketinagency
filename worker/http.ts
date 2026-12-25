/** Headers for every response, and byte ranges for video. */

const YEAR = 'public, max-age=31536000, immutable';
const WEEK = 'public, max-age=604800';

/** Pages and everything not listed keep the default: always checked for a newer version. */
const CACHE: [prefix: string, value: string][] = [
  ['/_astro/', YEAR], // the name changes with the content
  ['/fonts/', YEAR], // give a new font file a new name
  ['/media/', WEEK], // a file replaced under the same name reaches returning visitors within a week
];

/** Cloudflare adds its analytics script to the pages by itself, so its two hosts are allowed. */
const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://buy.stripe.com", // an order sent without JavaScript may continue to the payment page
  "base-uri 'self'",
].join('; ');

const SECURITY: Record<string, string> = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy': CSP,
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

export function finish(pathname: string, res: Response): Response {
  const out = new Response(res.body, res); // headers of a fetched response can't be changed in place
  for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
  const cache = CACHE.find(([prefix]) => pathname.startsWith(prefix));
  if (cache && [200, 206, 304].includes(res.status)) out.headers.set('cache-control', cache[1]);
  return out;
}

const RANGE = /^bytes=(\d*)-(\d*)$/;

/** A request for one part of a file: "bytes=a-b", "bytes=a-" (to the end) or "bytes=-n" (the last n bytes). */
export function isRange(request: Request): boolean {
  const m = RANGE.exec(request.headers.get('range') ?? '');
  return !!m && (m[1] !== '' || m[2] !== '');
}

/** Static assets only come whole. Safari and seeking need parts, answered with 206. */
export async function withRange(request: Request, res: Response): Promise<Response> {
  const headers = new Headers(res.headers);
  headers.set('accept-ranges', 'bytes');
  if (res.status !== 200 || !isRange(request)) return new Response(res.body, { status: res.status, headers });

  const file = await res.arrayBuffer(); // ads are 2 MB at most
  const size = file.byteLength;
  const head = request.method === 'HEAD';
  const ifRange = request.headers.get('if-range');
  if (ifRange && ifRange !== headers.get('etag')) return new Response(head ? null : file, { headers }); // the file has changed: all of it

  const [, from, to] = RANGE.exec(request.headers.get('range')!)!;
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start > end) {
    headers.set('content-range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('content-range', `bytes ${start}-${end}/${size}`);
  headers.set('content-length', String(end - start + 1));
  return new Response(head ? null : file.slice(start, end + 1), { status: 206, headers });
}
