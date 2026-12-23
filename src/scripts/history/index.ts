import { pickVideoSrc, shouldSkipVideo } from '../hero/video-source';
import { clamp } from './math';
import { easeStops, placements } from './route';
import { createScene, type PictureSource } from './scene';

const SMOOTHING = 0.14; // sekunde; koliko meko let prati scroll
const SLOW_FRAME = 0.024;
const SCREENS_PER_STOP = 1.25;
const MIN_TICK_GAP = 44; // px; da se i bliske godine mogu pročitati i kliknuti

const root = document.querySelector<HTMLElement>('[data-flight]');
const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (root && !prefersStill) start(root);

/** Bez WebGL-a ili animacija ostaje obična stranica sa slikama i istim tekstom. */
function start(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-flight-canvas]')!;
  const panels = [...root.querySelectorAll<HTMLElement>('[data-flight-panel]')];
  const ticks = [...root.querySelectorAll<HTMLAnchorElement>('[data-flight-tick]')];
  const figures = [...root.querySelectorAll<HTMLElement>('[data-picture]')];
  const captions = figures.map((figure) => ({ key: figure.dataset.picture!, element: figure.querySelector<HTMLElement>('figcaption') }));
  const counter = root.querySelector<HTMLElement>('[data-flight-counter]')!;
  const line = root.querySelector<HTMLElement>('[data-flight-line]')!;
  const [previous, next] = ['previous', 'next'].map((name) => root.querySelector<HTMLButtonElement>(`[data-flight-${name}]`)!);
  const years = panels.map((panel) => Number(panel.dataset.year));
  const lastStop = panels.length - 1;
  const isSmall = window.matchMedia('(max-width: 960px)').matches;

  // Na uspravnom mobitelu početni je kadar izrez, da ostane oštar i da selo bude u sredini.
  const isUpright = window.matchMedia('(max-width: 767px) and (orientation: portrait)').matches;

  const sources: PictureSource[] = figures
    .filter((figure) => placements[figure.dataset.picture!])
    .map((figure) => ({
      key: figure.dataset.picture!,
      stop: Number(figure.dataset.stop),
      url: ((isUpright && figure.dataset.upright) || (isSmall ? figure.dataset.small : figure.dataset.large))!,
      ratio: Number(figure.dataset.ratio),
      share: isUpright && figure.dataset.share ? Number(figure.dataset.share) : 1,
    }));

  let scene: ReturnType<typeof createScene>;
  try {
    scene = createScene(canvas, sources, panels.slice(1).map((panel) => panel.dataset.sign!));
  } catch {
    return;
  }

  let top = 0;
  let travel = 1;
  let position = 0;
  let active = -1;
  let frame = 0;
  let lastTime = 0;
  let slowFrames = 0;
  let writtenYear = '';
  let tickPlaces: number[] = [];
  const pointer: [number, number] = [0, 0];
  const look: [number, number] = [0, 0];

  /**
   * Razmaci na vremenskoj crti prate broj godina. Svaki najprije dobije najmanju širinu za oznaku,
   * a ostatak crte dijeli se točno razmjerno: 1895. i 1909. inače bi bile jedna na drugoj.
   */
  function placeTicks() {
    const width = ticks[0].closest('ol')!.clientWidth;
    const first = years[1];
    const span = years[lastStop] - first;
    const gaps = lastStop - 1;
    const reserved = width ? Math.min(0.8, (gaps * MIN_TICK_GAP) / width) : 0.4;
    tickPlaces = ticks.map((_, index) => (reserved * index) / gaps + ((1 - reserved) * (years[index + 1] - first)) / span);
    ticks.forEach((tick, index) => tick.parentElement!.style.setProperty('left', `${(tickPlaces[index] * 100).toFixed(3)}%`));
  }

  /** Dokle je crta ispunjena: između dvije oznake raste jednoliko. */
  function lineAt(current: number) {
    const from = clamp(Math.floor(current), 1, lastStop) - 1;
    const to = Math.min(from + 1, lastStop - 1);
    return tickPlaces[from] + (tickPlaces[to] - tickPlaces[from]) * clamp(current - 1 - from);
  }

  function measure() {
    placeTicks();
    root.style.setProperty('height', `${(lastStop * SCREENS_PER_STOP + 1) * 100}svh`);
    top = root.getBoundingClientRect().top + window.scrollY;
    travel = Math.max(1, root.offsetHeight - canvas.clientHeight);
    scene.resize();
  }

  const goal = () => clamp((window.scrollY - top) / travel) * lastStop;
  const goTo = (stop: number, behavior: ScrollBehavior = 'smooth') =>
    window.scrollTo({ top: top + (clamp(stop, 0, lastStop) / lastStop) * travel, behavior });

  function formatYear(year: number) {
    const isBefore = year < 0;
    return `${Math.max(1, Math.abs(Math.round(year)))}${root.dataset.yearSuffix}${isBefore ? ` ${root.dataset.beforeChrist}` : ''}`;
  }

  function activate(stop: number) {
    if (stop === active) return;
    active = stop;
    panels.forEach((panel, index) => {
      panel.classList.toggle('is-active', index === stop);
      panel.inert = index !== stop;
    });
  }

  function updateInterface(current: number) {
    const nearest = Math.round(current);
    activate(Math.abs(current - nearest) < 0.27 ? nearest : -1);
    ticks.forEach((tick, index) => {
      if (index + 1 === nearest) tick.setAttribute('aria-current', 'step');
      else tick.removeAttribute('aria-current');
    });
    previous.disabled = current < 0.05;
    next.disabled = current > lastStop - 0.05;
    line.style.setProperty('transform', `scaleX(${lineAt(current).toFixed(4)})`);

    // Prva je slika današnja, pa brojač kreće tek od najstarijeg razdoblja.
    const from = clamp(Math.floor(current), 1, lastStop);
    const to = Math.min(from + 1, lastStop);
    const text = current < 0.5 ? '' : formatYear(years[from] + (years[to] - years[from]) * clamp(current - from));
    if (text !== writtenYear) counter.textContent = writtenYear = text;
  }

  function placeCaptions() {
    for (const { key, element } of captions) {
      if (!element) continue;
      const corner = scene.cornerOf(key);
      const reach = corner ? clamp((corner.depth - 3.6) / 1.2) * clamp((9.6 - corner.depth) / 1.2) : 0;
      const isInside = corner && corner.x > 8 && corner.x < canvas.clientWidth - 120 && corner.y < canvas.clientHeight - 120;
      const opacity = isInside ? reach : 0;
      element.style.setProperty('opacity', opacity.toFixed(3));
      element.style.setProperty('visibility', opacity > 0.01 ? 'visible' : 'hidden');
      if (corner && opacity > 0) element.style.setProperty('transform', `translate3d(${corner.x.toFixed(1)}px, ${(corner.y + 12).toFixed(1)}px, 0)`);
    }
  }

  const filmed = figures.find((figure) => figure.dataset.video);
  let film: HTMLVideoElement | undefined;
  let isFilmOn = false;

  /** Početna slika oživi kad je stranica učitana, a stane čim je let prođe. */
  function updateFilm(current: number) {
    const isWanted = current < 1 && document.readyState === 'complete' && scene.isReady();
    if (!filmed || isWanted === isFilmOn) return;
    isFilmOn = isWanted;
    if (!isWanted) return film?.pause();
    if (!film) {
      if (shouldSkipVideo()) return;
      film = document.createElement('video');
      Object.assign(film, { muted: true, loop: true, playsInline: true, src: pickVideoSrc(filmed.dataset.video!, isUpright) });
      scene.attachVideo(filmed.dataset.picture!, film);
    }
    film.play().catch(() => {}); // npr. štednja baterije: ostaje slika
  }

  function tick(time: number) {
    const elapsed = lastTime ? (time - lastTime) / 1000 : 1 / 60;
    const step = Math.min(elapsed, 0.05);
    lastTime = time;
    position += (goal() - position) * (1 - Math.exp(-step / SMOOTHING));
    look.forEach((value, i) => (look[i] = value + (pointer[i] - value) * (1 - Math.exp(-step / 0.35))));
    // Početna snimka miruje; pogled prati miš tek kad let krene.
    const freedom = clamp((position - 0.4) / 0.5);
    scene.render(easeStops(position), time / 1000, step, [look[0] * freedom, look[1] * freedom]);
    updateInterface(position);
    placeCaptions();
    updateFilm(position);
    if (scene.isReady()) root.classList.add('is-ready');

    // Slabiji uređaj dobiva nižu rezoluciju, a ne zastajkivanje.
    slowFrames = elapsed > SLOW_FRAME && elapsed < 0.2 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
    if (slowFrames > 24) {
      slowFrames = 0;
      scene.lowerQuality();
    }
    if (scene.isLost()) return leave();
    frame = requestAnimationFrame(tick);
  }

  function leave() {
    film?.pause();
    root.classList.remove('is-flying', 'is-ready');
    root.style.removeProperty('height');
    panels.forEach((panel) => (panel.inert = false));
  }

  root.classList.add('is-flying');
  measure();
  position = goal();

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (entry.isIntersecting && !scene.isLost()) frame = requestAnimationFrame(tick);
  }).observe(root);

  let width = window.innerWidth;
  let height = window.innerHeight;
  window.addEventListener('resize', () => {
    // Traka s adresom na mobitelu stalno mijenja visinu; zbog nje se put ne mjeri ispočetka.
    if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 120) return;
    [width, height] = [window.innerWidth, window.innerHeight];
    const kept = goal();
    measure();
    if (kept < lastStop) goTo(kept, 'instant');
  });
  window.addEventListener('load', measure);
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer[0] = (event.clientX / window.innerWidth) * 2 - 1;
    pointer[1] = (event.clientY / window.innerHeight) * 2 - 1;
  });

  previous.addEventListener('click', () => goTo(Math.ceil(goal() - 0.05) - 1));
  next.addEventListener('click', () => goTo(Math.floor(goal() + 0.05) + 1));
  window.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || goal() >= lastStop) return;
    if (event.key === 'ArrowRight') next.click();
    if (event.key === 'ArrowLeft') previous.click();
  });

  const stopOf = (hash: string) => panels.findIndex((panel) => panel.id && `#${panel.id}` === hash);
  root.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const stop = link ? stopOf(link.hash) : -1;
    if (stop < 0) return;
    event.preventDefault();
    goTo(stop);
  });
  const linked = stopOf(window.location.hash);
  if (linked > 0) {
    goTo(linked, 'instant');
    position = linked;
  }
}
