/**
 * Where the visitor came from: utm_source, or the host of the website that linked here.
 * Travels from page to page as `?src=` in internal links and ends up in the form's hidden
 * `source` field. Nothing is stored in the browser: the privacy policy promises no cookies.
 */
const query = new URLSearchParams(location.search);

function referrerHost() {
  try {
    const { hostname } = new URL(document.referrer);
    return hostname === location.hostname ? '' : hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

const source = (query.get('utm_source') || query.get('src') || referrerHost()).trim().slice(0, 100);

if (source) {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')) {
    const url = new URL(a.href);
    // A link to a section of this page must stay a jump, not become a reload.
    if (url.pathname === location.pathname && url.hash) continue;
    url.searchParams.set('src', source);
    a.setAttribute('href', url.pathname + url.search + url.hash);
  }
  for (const input of document.querySelectorAll<HTMLInputElement>('[data-source]')) input.value = source;
}
