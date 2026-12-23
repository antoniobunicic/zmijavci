import type { landmarkWall } from './landmark-wall';
import { heroShots } from '../data/hero';
import { shouldSkipVideo } from './hero/video-source';

type Wall = NonNullable<typeof landmarkWall>;

const PLAYBACK_RATE = 0.8; // isto kao početna snimka
const BLEND = 1; // s; na početku datoteke kraj snimke se pretapa u početak, da se vrti bez spoja
const PAUSE_DELAY = 500; // ms; prethodna snimka stane kad se pretopi u fotografiju
const srcOf = (name: string) => `/assets/video/${name}-galerija.mp4`;

/**
 * Snimke na zidu znamenitosti. Svaka je dio svoje fotografije, pa se s njom i okreće.
 * Teče samo ona odabrane znamenitosti, a susjedne se unaprijed skinu da krenu bez čekanja.
 */
export function createWallFilms(wall: Wall) {
  const films = wall.places.map((place, index) => {
    const shot = heroShots.findLast(({ landmark }) => landmark === place.dataset.landmark);
    if (!shot || shouldSkipVideo()) return null;
    const video = document.createElement('video');
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none', className: 'wall__film' });
    video.defaultPlaybackRate = PLAYBACK_RATE;
    video.setAttribute('aria-hidden', 'true');
    video.addEventListener('playing', () => {
      if (index === focus) video.classList.add('is-playing');
    });
    wall.photos[index].append(video);
    return { video, name: shot.video };
  });
  let focus = -1;
  let isVisible = true;

  function load(index: number, name?: string) {
    const film = films[(index + films.length) % films.length];
    if (!film) return null;
    if (name) film.name = name;
    const src = srcOf(film.name);
    if (film.video.getAttribute('src') !== src) {
      film.video.classList.remove('is-playing');
      film.video.preload = 'auto';
      film.video.src = src;
      film.video.currentTime = BLEND;
    }
    return film;
  }

  const start = (video: HTMLVideoElement) => {
    if (isVisible) video.play().catch(() => {}); // bez dopuštenja ostaje fotografija
  };

  function stop() {
    const film = films[focus];
    focus = -1;
    if (!film) return;
    film.video.classList.remove('is-playing');
    setTimeout(() => {
      if (films[focus] !== film) film.video.pause();
    }, PAUSE_DELAY);
  }

  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    const film = films[focus];
    if (!film) return;
    if (isVisible) start(film.video);
    else film.video.pause();
  }).observe(wall.room);

  return {
    load,
    stop,
    /** Kreni sa snimkom te znamenitosti, a prethodnu pretopi natrag u fotografiju. */
    play(index: number, name?: string) {
      if (index !== focus) {
        stop();
        focus = index;
      }
      const film = load(index, name);
      if (film) {
        if (!film.video.paused && film.video.readyState > 2) film.video.classList.add('is-playing');
        start(film.video);
      }
      load(index + 1);
      load(index - 1);
      return film;
    },
    /** Dovedi snimku na isti trenutak kao početnu. */
    sync(index: number, time: number) {
      const film = films[index];
      if (!film?.video.duration) return;
      const goal = time % film.video.duration;
      if (Math.abs(film.video.currentTime - goal) > 0.05) film.video.currentTime = goal;
    },
    at: (index: number) => films[index],
  };
}
