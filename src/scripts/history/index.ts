import { formatYear } from '../lib/year';
import { clamp } from './math';
import { easeStops, placements } from './route';
import { createScene, type PictureSource } from './scene';

const SMOOTHING = 0.14; // sekunde; koliko meko let prati scroll
const SLOW_FRAME = 0.024;
const FOLD_STEP = 120; // px; granica boja iza pozornice ne mora biti točna jer se ne vidi
const SCREENS_PER_STOP = 1.25;
const SCREENS_TO_LAND = 2.4; // od imena mjesta do brončanog doba
const INTERLUDE = [0.24, 0.62]; // dio tog puta na kojem piše „Krenimo od početka”
const LANDING_TIME = 1350; // ms po zaslonu; isto spuštanje kad ga pokrene klik na godinu ili tipka
const MIN_TICK_GAP = 44; // px; da se i bliske godine mogu pročitati i kliknuti

const root = document.querySelector<HTMLElement>('[data-flight]');
const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (root && !prefersStill) start(root);

/** Bez WebGL-a ili animacija ostaje obična stranica sa slikama i istim tekstom. */
function start(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-flight-canvas]')!;
  const visible = root.querySelector<HTMLElement>('.flight__panels')!; // dio pozornice iznad trake preglednika
  const themeColour = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const plainColour = themeColour?.content ?? '';
  const panels = [...root.querySelectorAll<HTMLElement>('[data-flight-panel]')];
  const ticks = [...root.querySelectorAll<HTMLAnchorElement>('[data-flight-tick]')];
  const figures = [...root.querySelectorAll<HTMLElement>('[data-picture]')];
  const captions = figures.map((figure) => ({ key: figure.dataset.picture!, element: figure.querySelector<HTMLElement>('figcaption') }));
  const interlude = root.querySelector<HTMLElement>('[data-flight-interlude]')!;
  const counter = root.querySelector<HTMLElement>('[data-flight-counter]')!;
  const line = root.querySelector<HTMLElement>('[data-flight-line]')!;
  const now = root.querySelector<HTMLElement>('[data-now]');
  if (now) {
    // Stranica je statična, pa se godina za „Danas” uzima pri posjetu, a ne pri objavi.
    now.dataset.year = String(new Date().getFullYear());
    now.dataset.sign = `${now.dataset.year}${root.dataset.yearSuffix}`;
  }
  const years = panels.map((panel) => Number(panel.dataset.year ?? 0)); // prvi panel je uvod, bez godine
  const lastStop = panels.length - 1;
  const isSmall = window.matchMedia('(max-width: 960px)').matches;

  const sources: PictureSource[] = figures
    .filter((figure) => placements[figure.dataset.picture!])
    .map((figure) => ({
      key: figure.dataset.picture!,
      stop: Number(figure.dataset.stop),
      url: (isSmall ? figure.dataset.small : figure.dataset.large)!,
      ratio: Number(figure.dataset.ratio),
    }));

  let scene: ReturnType<typeof createScene>;
  try {
    scene = createScene(canvas, visible, sources, panels.slice(1).map((panel) => panel.dataset.sign!));
  } catch {
    root.classList.remove('is-flying');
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
  let writtenEdge = '';
  let edgeTime = 0;
  let writtenFold = -1;
  let tickPlaces: number[] = [];
  /** Početak i duljina crte te širina ispisane godine, u pikselima. */
  let lineStart = 0;
  let lineLength = 0;
  let yearWidth = 0;
  const pointer: [number, number] = [0, 0];
  const look: [number, number] = [0, 0];

  /**
   * Razmaci na vremenskoj crti prate broj godina. Svaki najprije dobije najmanju širinu za oznaku,
   * a ostatak crte dijeli se točno razmjerno: 1895. i 1909. inače bi bile jedna na drugoj.
   */
  function spread(length: number) {
    const first = years[1];
    const span = years[lastStop] - first;
    const needed = (lastStop - 1) * MIN_TICK_GAP;
    const reserved = length ? Math.min(0.92, needed / length) : 0.4;
    return years.slice(1).map((year, index) => (reserved * index) / (lastStop - 1) + ((1 - reserved) * (year - first)) / span);
  }

  function placeTicks() {
    tickPlaces = spread(ticks[0].closest('ol')!.clientWidth);
    ticks.forEach((tick, index) => tick.parentElement!.style.setProperty('left', `${(tickPlaces[index] * 100).toFixed(3)}%`));
  }

  /** Dokle je crta ispunjena: između dvije oznake raste jednoliko. */
  function lineAt(current: number) {
    const from = clamp(Math.floor(current), 1, lastStop) - 1;
    const to = Math.min(from + 1, lastStop - 1);
    return tickPlaces[from] + (tickPlaces[to] - tickPlaces[from]) * clamp(current - 1 - from);
  }

  /** Godina stoji nad krajem ispunjene crte, ali na rubovima ne izlazi izvan nje. */
  function placeYear(filled: number) {
    const room = counter.parentElement!.clientWidth - yearWidth;
    const left = clamp(lineStart + lineLength * filled - yearWidth / 2, 0, Math.max(0, room));
    counter.style.setProperty('transform', `translate3d(${left.toFixed(1)}px, 0, 0)`);
  }

  function measure() {
    placeTicks();
    lineStart = line.parentElement!.offsetLeft;
    lineLength = line.parentElement!.clientWidth;
    yearWidth = counter.offsetWidth;
    root.style.setProperty('height', `${(allScreens + 1) * 100}svh`);
    top = root.getBoundingClientRect().top + window.scrollY;
    travel = Math.max(1, root.offsetHeight - canvas.clientHeight);
    scene.resize();
  }

  /** Put do prvog razdoblja duži je od ostalih, pa se scroll u razdoblja preračunava u dva dijela. */
  const allScreens = SCREENS_TO_LAND + (lastStop - 1) * SCREENS_PER_STOP;
  const scrollOf = (stop: number) => {
    const screens = clamp(stop) * SCREENS_TO_LAND + (clamp(stop, 1, lastStop) - 1) * SCREENS_PER_STOP;
    return top + (screens / allScreens) * travel;
  };
  const goal = () => {
    const screens = clamp((window.scrollY - top) / travel) * allScreens;
    if (screens < SCREENS_TO_LAND) return screens / SCREENS_TO_LAND;
    return 1 + (screens - SCREENS_TO_LAND) / SCREENS_PER_STOP;
  };
  const goTo = (stop: number, behavior: ScrollBehavior = 'smooth') => window.scrollTo({ top: scrollOf(clamp(stop, 0, lastStop)), behavior });

  /** Glatki scroll preglednika preletio bi spuštanje u trenu, pa ga vodi skripta; svaki dodir ga prekida. */
  function land() {
    const from = window.scrollY;
    const distance = scrollOf(1) - from;
    const duration = clamp((Math.abs(distance) / window.innerHeight) * LANDING_TIME, 600, 3600);
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    let started = 0;
    let isStopped = false;
    const cancel = () => (isStopped = true);
    events.forEach((name) => window.addEventListener(name, cancel, { passive: true }));
    const move = (time: number) => {
      started ||= time;
      const k = clamp((time - started) / duration);
      if (!isStopped) window.scrollTo({ top: from + distance * (k * k * (3 - 2 * k)), behavior: 'instant' });
      if (k < 1 && !isStopped) return void requestAnimationFrame(move);
      events.forEach((name) => window.removeEventListener(name, cancel));
    };
    requestAnimationFrame(move);
  }

  const visit = (stop: number) => (stop === 1 && goal() < 0.5 ? land() : goTo(stop));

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
    activate(Math.abs(current - nearest) < (nearest ? 0.27 : 0.16) ? nearest : -1);
    root.classList.toggle('is-above', current < INTERLUDE[1]);
    interlude.classList.toggle('is-shown', current > INTERLUDE[0] && current < INTERLUDE[1]);
    ticks.forEach((tick, index) => {
      if (index + 1 === nearest) tick.setAttribute('aria-current', 'step');
      else tick.removeAttribute('aria-current');
    });
    const filled = lineAt(current);
    line.style.setProperty('transform', `scaleX(${filled.toFixed(4)})`);

    // Početak je priča o imenu, pa brojač kreće tek od najstarijeg razdoblja.
    const from = clamp(Math.floor(current), 1, lastStop);
    const to = Math.min(from + 1, lastStop);
    const text = current < INTERLUDE[1] ? '' : formatYear(years[from] + (years[to] - years[from]) * clamp(current - from), root.dataset.yearSuffix!, root.dataset.beforeChrist!);
    if (text !== writtenYear) {
      const isResized = text.length !== writtenYear.length;
      counter.textContent = writtenYear = text;
      // Znamenke su jednako široke, pa se širina mjeri samo kad se promijeni broj znakova.
      if (isResized) yearWidth = counter.offsetWidth;
    }
    placeYear(filled);
  }

  function placeCaptions() {
    for (const { key, element } of captions) {
      if (!element) continue;
      const corner = scene.cornerOf(key);
      const reach = corner ? clamp((corner.depth - 3.6) / 1.2) * clamp((9.6 - corner.depth) / 1.2) : 0;
      const isInside = corner && corner.x > 8 && corner.x < canvas.clientWidth - 120 && corner.y < visible.clientHeight - 120;
      const opacity = isInside ? reach : 0;
      element.style.setProperty('opacity', opacity.toFixed(3));
      element.style.setProperty('visibility', opacity > 0.01 ? 'visible' : 'hidden');
      if (corner && opacity > 0) element.style.setProperty('transform', `translate3d(${corner.x.toFixed(1)}px, ${(corner.y + 12).toFixed(1)}px, 0)`);
    }
  }

  /** Statusna traka i rub preko kojeg se stranica povuče dobiju boju neba s vrha scene. */
  function paintEdge(colour: string) {
    if (colour === writtenEdge) return;
    writtenEdge = colour;
    root.style.setProperty('--edge', colour);
    document.documentElement.style.setProperty('background-color', colour);
    if (themeColour) themeColour.content = colour || plainColour;
  }

  function tick(time: number) {
    const elapsed = lastTime ? (time - lastTime) / 1000 : 1 / 60;
    const step = Math.min(elapsed, 0.05);
    lastTime = time;
    position += (goal() - position) * (1 - Math.exp(-step / SMOOTHING));
    look.forEach((value, i) => (look[i] = value + (pointer[i] - value) * (1 - Math.exp(-step / 0.35))));
    // Početni prizor miruje; pogled prati miš tek kad let krene.
    const freedom = clamp((position - 0.4) / 0.5);
    scene.render(easeStops(position), time / 1000, step, [look[0] * freedom, look[1] * freedom]);
    updateInterface(position);
    placeCaptions();
    const fold = Math.round((window.scrollY - root.offsetTop) / FOLD_STEP) * FOLD_STEP + window.innerHeight / 2;
    if (fold !== writtenFold) {
      writtenFold = fold;
      root.style.setProperty('--fold', `${fold}px`);
    }
    if (time - edgeTime > 120) {
      edgeTime = time;
      paintEdge(scene.edgeColour());
    }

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
    paintEdge('');
    root.classList.remove('is-flying', 'is-above');
    root.style.removeProperty('height');
    panels.forEach((panel) => (panel.inert = false));
  }

  root.classList.add('is-flying'); // obično je već postavljen (gate.js)
  measure();
  position = goal();
  root.classList.toggle('is-above', position < INTERLUDE[1]);
  root.classList.add('is-started');

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (entry.isIntersecting && !scene.isLost()) frame = requestAnimationFrame(tick);
    else paintEdge('');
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

  window.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || goal() >= lastStop) return;
    if (event.key === 'ArrowRight') visit(Math.floor(goal() + 0.05) + 1);
    if (event.key === 'ArrowLeft') visit(Math.ceil(goal() - 0.05) - 1);
  });

  const stopOf = (hash: string) => panels.findIndex((panel) => panel.id && `#${panel.id}` === hash);
  root.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const stop = link ? stopOf(link.hash) : -1;
    if (stop < 0) return;
    event.preventDefault();
    visit(stop);
  });
  const linked = stopOf(window.location.hash);
  if (linked > 0) {
    goTo(linked, 'instant');
    position = linked;
  }
}
