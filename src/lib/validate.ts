/** Field rules shared by the browser form (FreeAdForm.astro) and the Worker (worker/index.ts). */

export const isEmail = (v: string) => /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]{2,}$/.test(v);

/** "yourbrand.com" → "https://yourbrand.com" */
export const normUrl = (v: string) => (!v || /^https?:\/\//i.test(v) ? v : `https://${v}`);

export function isUrl(v: string) {
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}
