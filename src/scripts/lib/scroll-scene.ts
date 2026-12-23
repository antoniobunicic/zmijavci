const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

const MAX_STEP = 0.05; // sekunde; nakon zastoja scena ne smije skočiti
const SETTLED = 0.0004;

interface SceneOptions {
  /** Element čija blizina zaslonu pali i gasi scenu. */
  target: HTMLElement;
  /** Trenutni napredak scrolla kroz scenu. */
  progress: () => number;
  update: (progress: number) => void;
  /** Sekunde; veće = mekše praćenje scrolla. */
  smoothing?: number;
}

/**
 * Animacija vezana uz scroll. Vrijednost meko prati scroll (isto na 60 i 120 Hz), a petlja radi
 * samo dok je scena blizu zaslona i dok se nešto miče.
 */
export function createScrollScene({ target, progress, update, smoothing = 0.09 }: SceneOptions) {
  let current = clamp(progress());
  let frame = 0;
  let lastTime = 0;
  let isNear = false;

  const jump = () => {
    current = clamp(progress());
    update(current);
  };

  const tick = (time: number) => {
    frame = 0;
    const step = lastTime ? Math.min((time - lastTime) / 1000, MAX_STEP) : 1 / 60;
    const goal = clamp(progress());
    current = lerp(current, goal, 1 - Math.exp(-step / smoothing));
    const settled = Math.abs(goal - current) < SETTLED;
    if (settled) current = goal;
    update(current);
    lastTime = settled ? 0 : time;
    if (!settled) request();
  };

  function request() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  new IntersectionObserver(
    ([entry]) => {
      isNear = entry.isIntersecting;
      jump(); // izvan zaslona scena odmah stane u krajnji položaj
    },
    { rootMargin: '30% 0px' },
  ).observe(target);

  window.addEventListener('scroll', () => isNear && request(), { passive: true });
  window.addEventListener('resize', jump);
  jump();

  /** Za scenu kojoj se cilj promijeni i kad skrol miruje. */
  return { refresh: () => isNear && request() };
}
