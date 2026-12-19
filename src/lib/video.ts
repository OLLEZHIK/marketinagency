/**
 * Client-side video behaviour for every <video data-autoplay>:
 * - autoplay muted + loop when ≥ 40% in view, pause when out of view
 * - prefers-reduced-motion: never autoplay; show a play button instead
 * - click the video or the speaker button to unmute (mutes all others)
 */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const videos = Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]'));

function wrapOf(v: HTMLVideoElement) {
  return v.closest<HTMLElement>('[data-video-wrap]');
}
function setPlayButton(v: HTMLVideoElement, show: boolean) {
  const b = wrapOf(v)?.querySelector<HTMLButtonElement>('[data-play]');
  if (b) b.hidden = !show;
}
function setSound(v: HTMLVideoElement, on: boolean) {
  v.muted = !on;
  const b = wrapOf(v)?.querySelector<HTMLButtonElement>('[data-sound]');
  if (!b) return;
  b.setAttribute('aria-pressed', String(on));
  const label = v.getAttribute('aria-label') ?? 'video';
  b.setAttribute('aria-label', `${on ? 'Mute' : 'Unmute'}: ${label}`);
}
function muteOthers(except: HTMLVideoElement) {
  for (const o of videos) if (o !== except && !o.muted) setSound(o, false);
}
function tryPlay(v: HTMLVideoElement) {
  const p = v.play();
  if (p) p.then(() => setPlayButton(v, false)).catch(() => setPlayButton(v, true));
}

const visible = new WeakSet<HTMLVideoElement>();
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting && e.intersectionRatio >= 0.4) {
        visible.add(v);
        if (!reduce.matches) tryPlay(v);
      } else {
        visible.delete(v);
        if (!v.paused) v.pause();
      }
    }
  },
  { threshold: [0, 0.4] },
);

for (const v of videos) {
  if (reduce.matches) setPlayButton(v, true);
  io.observe(v);
  const wrap = wrapOf(v);
  wrap?.querySelector('[data-play]')?.addEventListener('click', () => tryPlay(v));
  wrap?.querySelector('[data-sound]')?.addEventListener('click', () => {
    const on = v.muted;
    if (on) muteOthers(v);
    setSound(v, on);
    if (v.paused) tryPlay(v);
  });
  v.addEventListener('click', () => {
    if (v.paused) return tryPlay(v);
    const on = v.muted;
    if (on) muteOthers(v);
    setSound(v, on);
  });
  v.addEventListener('pause', () => {
    if (reduce.matches || visible.has(v)) setPlayButton(v, true);
  });
}

/** Restart a video from the start (used by the hook switcher). */
export function restart(v: HTMLVideoElement) {
  v.currentTime = 0;
  if (!reduce.matches) tryPlay(v);
}
