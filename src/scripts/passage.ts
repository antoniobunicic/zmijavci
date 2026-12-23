/*
 * Prijelaz s početne snimke u zid znamenitosti. Dok posjetitelj scrolla, kamera se „odmiče”:
 * snimka se smanjuje do okvira srednje fotografije, a susjedne ulaze s rubova zaslona.
 * Na zidu je preuzme snimka koja je dio same fotografije (wall-films.ts), pa se s njom i okreće.
 *
 * Hero i zid su u CSS-u (styles/components/passage.css) zalijepljeni jedan preko drugog,
 * pa se ovdje mijenjaju samo transformacije. Scroll stranice ostaje običan.
 */
import { hero } from './hero/index';
import { landmarkWall } from './landmark-wall';
import { createScrollScene } from './lib/scroll-scene';
import { createWallFilms } from './wall-films';

const MEDIA = '(scripting: enabled) and (prefers-reduced-motion: no-preference)'; // isto kao u passage.css
const LANDS_AT = 0.92; // dio puta na kojem snimka sjedne na mjesto; ostatak je kratak predah
const JOINED_AT = 0.86; // odavde je snimka dio zida: pojavi se tekst i zid se može okretati
const PRIME_AT = 0.45; // ovdje ispod početne krene i snimka na zidu
const UI_UNTIL = 0.22; // dokle nestanu izbornik i karta
const HEADER_UNTIL = 0.06; // na iPhoneu zaglavlje nestane prije nego što dođe iza sata
const LAYER = 1.1; // sloj sa snimkom je 5 % veći od kadra sa svake strane (hero.css)
const PHOTO = 1.24; // slika na zidu šira je od svog okvira (landmark-wall.css)
const RATIO = 16 / 9; // omjer svih snimki i postera
const FILM_TIMEOUT = 900; // ms; koliko se čeka snimka na zidu prije nego što se početna skloni
const SHOT_TIMEOUT = 2500; // ms; koliko se čeka početna snimka pri povratku na vrh

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/** Jednoliko približavanje: svaki korak mijenja veličinu za isti omjer, kao pravi zum. */
const zoom = (from: number, to: number, amount: number) => from * (to / from) ** amount;

type Hero = NonNullable<typeof hero>;
type Wall = NonNullable<typeof landmarkWall>;

function initPassage({ root, player, camera }: Hero, wall: Wall) {
  const track = root.closest<HTMLElement>('[data-hero-track]')!;
  const frame = root.querySelector<HTMLElement>('[data-hero-frame]')!;
  const inner = root.querySelector<HTMLElement>('[data-hero-zoom]')!;
  const scrim = root.querySelector<HTMLElement>('.hero__scrim')!;
  const header = root.querySelector<HTMLElement>('.site-header')!;
  const footer = root.querySelector<HTMLElement>('.hero__footer')!;
  const films = createWallFilms(wall);

  let stage: 'hero' | 'between' | 'wall' = 'hero';
  let rest = { width: 1, height: 1, x: 0, y: 0 }; // srednja fotografija kad zid miruje
  let size = { width: 1, height: 1 };
  let goesBehindClock = false;
  let isMatched = false; // snimka i srednja fotografija prikazuju isto mjesto
  let isPrimed = false; // snimka na zidu već teče ispod početne
  let change = 0; // broj zadnje promjene; starija čekanja više ne vrijede

  function measure() {
    const photo = wall.photos[0];
    size = { width: root.clientWidth, height: root.clientHeight };
    goesBehindClock = parseFloat(getComputedStyle(root).getPropertyValue('--clock')) > 0;
    rest = {
      width: photo.offsetWidth,
      height: photo.offsetHeight,
      x: photo.offsetLeft + photo.offsetWidth / 2,
      y: wall.room.offsetTop + photo.offsetTop + photo.offsetHeight / 2,
    };
  }

  /* ---------- Prijelazi između triju stanja ---------- */

  const showFrame = () => frame.classList.remove('is-away', 'is-instant');
  const hideFrame = () => frame.classList.add('is-away');

  /** Čeka uvjet najviše `limit` ms, osim ako se u međuvremenu nešto drugo promijeni. */
  function when(condition: () => boolean, limit: number, callback: () => void) {
    const turn = ++change;
    const start = performance.now();
    const check = () => {
      if (turn !== change) return;
      if (condition() || performance.now() - start > limit) callback();
      else requestAnimationFrame(check);
    };
    check();
  }

  const isRunning = (video: HTMLVideoElement) => !video.paused && !video.seeking && video.readyState > 2;

  function leaveHero() {
    player.hold(true);
    const place = wall.places.findIndex(({ dataset }) => dataset.landmark === player.landmark);
    isMatched = place >= 0;
    isPrimed = false;
    if (!isMatched) return;
    wall.jump(place);
    films.load(place, player.name);
  }

  /** Ista snimka krene i na zidu, u istom trenutku, pa se početna na kraju samo skloni. */
  function prime() {
    isPrimed = true;
    if (!isMatched || !isRunning(player.video)) return;
    films.play(wall.chosen, player.name);
    films.sync(wall.chosen, player.video.currentTime);
  }

  function reachWall() {
    const place = wall.chosen;
    const film = films.play(place, isMatched ? player.name : undefined);
    const clear = () => {
      hideFrame();
      player.rest(true);
    };
    if (!isMatched || !film || !isRunning(player.video)) {
      change++;
      clear();
      return;
    }
    films.sync(place, player.video.currentTime);
    when(() => isRunning(film.video), FILM_TIMEOUT, clear);
  }

  // Čim se zid okrene, početna snimka se skloni: ona stoji na mjestu, a fotografije se miču.
  wall.watch((index) => {
    if (stage !== 'wall') return;
    change++;
    frame.classList.add('is-instant');
    hideFrame();
    player.rest(true);
    films.play(index);
  });

  /** Povratak prema vrhu: snimka sa zida nastavi u punom kadru, ako je to mjesto snimljeno. */
  function leaveWall() {
    wall.settle();
    const place = wall.chosen;
    const film = films.at(place);
    player.rest(false);
    isMatched = Boolean(film && player.show(film.name, film.video.currentTime));
    isPrimed = true;
    when(
      () => !wall.isTurning && (!isMatched || isRunning(player.video)),
      SHOT_TIMEOUT,
      () => {
        showFrame();
        if (stage === 'hero') settleHero();
      },
    );
  }

  function settleHero() {
    films.stop();
    player.hold(false);
    root.classList.remove('is-passing');
    wall.element.classList.add('is-waiting');
  }

  function setStage(next: typeof stage) {
    if (next === stage) return;
    const previous = stage;
    stage = next;
    if (previous === 'hero') {
      root.classList.add('is-passing');
      wall.element.classList.remove('is-waiting');
      // Povratak do vrha možda još čeka snimku; tada je sve već spremno.
      if (!frame.classList.contains('is-away')) leaveHero();
    }
    if (previous === 'wall') leaveWall();
    wall.element.classList.toggle('is-forming', next !== 'wall');
    if (next === 'wall') reachWall();
    // Dok početna snimka ne krene, na vrhu ostaje snimka ili fotografija sa zida.
    if (next === 'hero' && !frame.classList.contains('is-away')) settleHero();
  }

  /* ---------- Slika prijelaza ---------- */

  function update(progress: number) {
    root.classList.toggle('is-pinned', progress > 0);
    const path = clamp(progress / LANDS_AT);
    const amount = path * 0.45 + smoothstep(0, 1, path) * 0.55;
    // Omjer i kadar poklope se sa zidom malo prije kraja, pa se dalje smanjuju kao jedno.
    const joined = Math.min(1, amount / JOINED_AT);
    setStage(path === 0 ? 'hero' : joined === 1 ? 'wall' : 'between');
    if (stage === 'between' && !isPrimed && amount > PRIME_AT) prime();

    const width = zoom(size.width, rest.width, amount);
    const height = width * zoom(size.height / size.width, rest.height / rest.width, joined);
    const travelled = size.width === rest.width ? amount : (size.width - width) / (size.width - rest.width);
    const x = (rest.x - size.width / 2) * travelled;
    const y = (rest.y - size.height / 2) * travelled;

    // Okvir se smanjuje i mijenja omjer, a slika u njemu zadržava svoj: zato ima suprotno mjerilo.
    const covering = LAYER * Math.max(size.width, size.height * RATIO);
    const inside = zoom(covering / size.width, Math.max(PHOTO, (rest.height * RATIO) / rest.width), joined);
    const scale = (inside * width) / covering;
    const frameX = width / size.width;
    const frameY = height / size.height;
    frame.style.transform = amount ? `translate(${x}px, ${y}px) scale(${frameX}, ${frameY})` : '';
    inner.style.transform = amount ? `scale(${scale / frameX}, ${scale / frameY})` : '';
    camera.setStrength(1 - joined);

    // Zid je uvećan točno toliko da srednja fotografija stoji ispod snimke, rub uz rub.
    wall.room.style.transformOrigin = `${rest.x}px ${rest.y - wall.room.offsetTop}px`;
    wall.room.style.transform =
      amount < 1
        ? `translate(${size.width / 2 + x - rest.x}px, ${size.height / 2 + y - rest.y}px) scale(${width / rest.width}, ${height / rest.height})`
        : '';

    const ui = 1 - smoothstep(0, UI_UNTIL, amount);
    footer.style.opacity = scrim.style.opacity = ui === 1 ? '' : ui.toFixed(3);
    if (goesBehindClock) track.style.setProperty('--backdrop', ui.toFixed(3));
    const headerUi = goesBehindClock ? 1 - smoothstep(0, HEADER_UNTIL, amount) : ui;
    header.style.opacity = headerUi === 1 ? '' : headerUi.toFixed(3);
    // Kadar koji nema svoju fotografiju na zidu (Advent) pretopi se u srednju još na putu.
    inner.style.opacity = isMatched || !amount ? '' : (1 - smoothstep(0.4, 0.8, amount)).toFixed(3);
    root.classList.toggle('is-inert', ui < 0.5);
  }

  /* ---------- Tipkovnica: fokus ne smije završiti na nečemu što se trenutno ne vidi ---------- */

  const scrollToEnd = (top: number) => window.scrollTo({ top, behavior: 'smooth' });
  wall.element.addEventListener('focusin', () => {
    if (wall.element.classList.contains('is-forming')) scrollToEnd(track.offsetTop + track.offsetHeight - root.offsetHeight);
  });
  root.addEventListener('focusin', () => {
    if (root.classList.contains('is-inert')) scrollToEnd(0);
  });

  wall.element.classList.add('is-waiting', 'is-forming');
  measure();
  window.addEventListener('resize', measure);
  createScrollScene({
    target: track,
    progress: () => -track.getBoundingClientRect().top / Math.max(1, track.offsetHeight - root.offsetHeight),
    update,
  });
}

if (hero && landmarkWall && window.matchMedia(MEDIA).matches) initPassage(hero, landmarkWall);
