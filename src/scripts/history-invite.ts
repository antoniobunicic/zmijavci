import { clamp, mix, smoothstep } from './history/math';
import { createScrollScene } from './lib/scroll-scene';

const DIGITS = 4;
const REST = 0.1; // dio puta uz svaku postaju na kojem znamenke miruju
const SMOOTHING = 0.28; // sekunde; meko praćenje skrola
const IDLE = 220; // ms bez skrola nakon kojih se znamenke smjeste na najbližu godinu

/**
 * Vremeplov na naslovnici. Godina i zlatna crta neprekidno klize ulijevo sa skrolom, a znamenke se
 * pritom prelijevaju iz jedne postaje u drugu, od današnje godine do najstarijeg razdoblja.
 * Uz smanjeno kretanje ostaje ispisana najstarija godina.
 */
const scene = document.querySelector<HTMLElement>('[data-time-machine]');
if (scene && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) start(scene);

function start(scene: HTMLElement) {
  const year = scene.querySelector<HTMLElement>('[data-time-machine-year]')!;
  const line = scene.querySelector<HTMLElement>('[data-time-machine-line]')!;
  const { stops, yearSuffix, beforeChrist } = scene.dataset;
  const years = [new Date().getFullYear(), ...stops!.split(',').map(Number)];
  const last = years.length - 1;

  const part = (className: string, text = '') => {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    return element;
  };
  const wheels = Array.from({ length: DIGITS }, () => {
    const wheel = part('history-invite__wheel');
    const strip = part('history-invite__strip');
    strip.append(...Array.from({ length: 10 }, (_, digit) => part('', String(digit))));
    wheel.append(strip);
    return { wheel, strip };
  });
  const suffix = part('', yearSuffix);
  const era = part('history-invite__era', beforeChrist);
  year.replaceChildren(...wheels.map(({ wheel }) => wheel), suffix, era);

  /** Znamenke poravnane udesno; praznih mjesta nema kod godina s manje znamenki. */
  const digitsOf = (stop: number) => {
    const digits = String(Math.abs(years[stop]));
    return wheels.map((_, index) => (index < DIGITS - digits.length ? undefined : Number(digits[index - (DIGITS - digits.length)])));
  };
  const faces = years.map((_, stop) => digitsOf(stop));
  let digitWidth = 0;
  let suffixWidth = 0;
  let eraWidth = 0;
  let room = 0;
  let width = 0; // trenutna širina ispisane godine
  let travelled = 0;
  let turned = 0;

  function measure() {
    room = scene.clientWidth;
    digitWidth = wheels[0].strip.offsetWidth;
    suffixWidth = suffix.offsetWidth;
    eraWidth = era.offsetWidth;
  }

  /** Godina stoji nad krajem zlatne crte, ali ne izlazi izvan nje. */
  function glide() {
    const left = clamp(room * (1 - travelled) - width / 2, 0, Math.max(0, room - width));
    year.style.setProperty('transform', `translate3d(${left.toFixed(2)}px, 0, 0)`);
    line.style.setProperty('transform', `scaleX(${travelled.toFixed(4)})`);
  }

  function turn() {
    const from = Math.min(Math.floor(turned * last), last - 1);
    const to = from + 1;
    const k = smoothstep(REST, 1 - REST, turned * last - from);
    width = suffixWidth;
    wheels.forEach(({ wheel, strip }, index) => {
      const [a, b] = [faces[from][index], faces[to][index]];
      const presence = mix(a === undefined ? 0 : 1, b === undefined ? 0 : 1, k);
      const digit = mix(a ?? b ?? 0, b ?? a ?? 0, k);
      width += digitWidth * presence;
      wheel.style.setProperty('width', `${(digitWidth * presence).toFixed(2)}px`);
      wheel.style.setProperty('opacity', presence.toFixed(3));
      strip.style.setProperty('transform', `translateY(${(-digit).toFixed(3)}em)`);
    });
    const isBefore = mix(Number(years[from] < 0), Number(years[to] < 0), k);
    width += eraWidth * isBefore;
    era.style.setProperty('opacity', isBefore.toFixed(3));
  }

  measure();
  window.addEventListener('resize', measure); // prije scena, koje se pri promjeni veličine ponovno iscrtaju
  document.fonts.ready.then(() => {
    measure();
    turn();
    glide();
  });

  // Dok se skrola, znamenke ga prate; kad stane, ne ostanu prepolovljene između dviju godina.
  let isIdle = false;
  let timer = 0;
  window.addEventListener(
    'scroll',
    () => {
      isIdle = false;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        isIdle = true;
        digits.refresh();
      }, IDLE);
    },
    { passive: true },
  );

  /** Gotovo cijeli put kroz zaslon: 0 kad se godina pojavi na dnu, 1 kad dođe pod vrh. */
  const progress = () => {
    const { top, height } = scene.getBoundingClientRect();
    const from = window.innerHeight - height * 0.9;
    const to = window.innerHeight * 0.2;
    return clamp((from - top) / (from - to));
  };

  const digits = createScrollScene({
    target: scene,
    smoothing: SMOOTHING,
    progress: () => (isIdle ? Math.round(progress() * last) / last : progress()),
    update: (value) => {
      turned = value;
      turn();
      glide();
    },
  });
  createScrollScene({
    target: scene,
    smoothing: SMOOTHING,
    progress,
    update: (value) => {
      travelled = value;
      glide();
    },
  });
}
