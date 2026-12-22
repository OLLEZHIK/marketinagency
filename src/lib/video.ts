/**
 * Client-side behaviour for every <video data-autoplay>:
 * - plays muted while at least 40% is in view, never more than MAX at once
 * - prefers-reduced-motion: never autoplay; show a play button instead
 * - the play button also shows if the browser refuses autoplay, and only then
 * - click the video or the speaker button to unmute (mutes all others)
 */
const MAX = 4;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const videos = Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]'));
/** In view, oldest first. */
const visible = new Set<HTMLVideoElement>();
const held = new Set<HTMLVideoElement>();

const wrapOf = (v: HTMLVideoElement) => v.closest<HTMLElement>('[data-video-wrap]');

function setPlayButton(v: HTMLVideoElement, show: boolean) {
  const b = wrapOf(v)?.querySelector<HTMLButtonElement>('[data-play]');
  if (b) b.hidden = !show;
}

export function setSound(v: HTMLVideoElement, on: boolean) {
  if (on) for (const o of videos) if (o !== v && !o.muted) setSound(o, false);
  v.muted = !on;
  const b = wrapOf(v)?.querySelector<HTMLButtonElement>('[data-sound]');
  if (!b) return;
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', `${on ? 'Mute' : 'Unmute'}: ${v.getAttribute('aria-label') ?? 'video'}`);
}

export function play(v: HTMLVideoElement) {
  v.play().then(
    () => setPlayButton(v, false),
    (e: DOMException) => { if (e.name === 'NotAllowedError') setPlayButton(v, true); },
  );
}

/** Decide who plays: videos with sound first, then in the order they came into view. */
export function schedule() {
  if (reduce.matches || document.hidden) return;
  const queue = [...visible].filter((v) => !held.has(v)).sort((a, b) => Number(a.muted) - Number(b.muted));
  const on = new Set(queue.slice(0, MAX));
  for (const v of videos) {
    if (!on.has(v)) { if (!v.paused) v.pause(); } else if (v.paused) play(v);
  }
}

/** Keep these videos paused until released. */
export function hold(list: HTMLVideoElement[], on: boolean) {
  for (const v of list) if (on) held.add(v); else held.delete(v);
  schedule();
}

const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting && e.intersectionRatio >= 0.4) visible.add(v);
    else if (visible.delete(v) && !v.paused) {
      v.pause();
      if (reduce.matches) setPlayButton(v, true);
    }
  }
  schedule();
}, { threshold: [0, 0.4] });

for (const v of videos) {
  if (reduce.matches) setPlayButton(v, true);
  io.observe(v);
  const wrap = wrapOf(v);
  const toggleSound = () => {
    setSound(v, v.muted);
    if (v.paused) play(v);
  };
  wrap?.querySelector('[data-play]')?.addEventListener('click', () => play(v));
  wrap?.querySelector('[data-sound]')?.addEventListener('click', toggleSound);
  // Videos with a teaser are driven by the hook switcher.
  if (!v.dataset.full) v.addEventListener('click', () => (v.paused ? play(v) : toggleSound()));
}
document.addEventListener('visibilitychange', schedule);
