/*
 * Zakrivljeni zid fotografija. Posjetitelj stoji u središtu kruga, a zid se okreće povlačenjem,
 * vodoravnim scrollom ili klikom na susjednu fotografiju. Okomiti scroll stranice ostaje običan.
 */
const ANGLE = 36; // stupnjeva po fotografiji
const HIDDEN_FROM = 2.1; // dalje od ovoga fotografija je iza posjetitelja
const STIFFNESS = 70;
const DAMPING = 15;
const FLING = 0.22; // koliko zamah nosi dalje, u sekundama
const DRAG_START = 6; // px prije nego što klik postane povlačenje
const WHEEL_END = 110; // ms bez pomaka nakon kojih zid sjedne na fotografiju
const WHEEL_REACH = 0.35; // toliko prije pola puta vodoravni scroll već prelazi na sljedeću
const ENTRANCE = 1.5; // fotografija za koliko se zid okrene pri prvom ulasku

function initWall(wall: HTMLElement, room: HTMLElement) {
  const places = [...room.querySelectorAll<HTMLElement>('[data-wall-place]')];
  const photos = places.map((place) => place.querySelector<HTMLElement>('.wall__photo')!);
  const total = places.length;
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let position = 0;
  let target = 0;
  let velocity = 0;
  let frame = 0;
  let lastTime = 0;
  let current = -1;
  let drag: { x: number; from: number; moved: boolean; lastX: number; lastTime: number; speed: number } | null = null;

  let wheel: { from: number; timer: number } | null = null;
  const isHeld = () => Boolean(drag?.moved || wheel);

  const indexOf = (value: number) => ((Math.round(value) % total) + total) % total;

  /** Najkraći put po krugu, da zid nema početka ni kraja. */
  const offsetOf = (index: number) => {
    const raw = (((index - position) % total) + total) % total;
    return raw > total / 2 ? raw - total : raw;
  };

  function render() {
    photos.forEach((photo, index) => {
      const offset = offsetOf(index);
      photo.style.setProperty('--turn', `${(-offset * ANGLE).toFixed(3)}deg`);
      photo.style.setProperty('--shift', offset.toFixed(4));
      photo.classList.toggle('is-behind', Math.abs(offset) > HIDDEN_FROM);
    });
    const nearest = indexOf(position);
    if (nearest === current) return;
    current = nearest;
    places.forEach((place, index) => {
      place.classList.toggle('is-current', index === current);
      place.querySelector('.wall__text')?.toggleAttribute('inert', index !== current);
    });
  }

  function tick(time: number) {
    const step = Math.min((time - (lastTime || time - 16)) / 1000, 0.033);
    lastTime = time;
    if (!isHeld()) {
      velocity += ((target - position) * STIFFNESS - velocity * DAMPING) * step;
      position += velocity * step;
    }
    const isSettled = !isHeld() && Math.abs(target - position) < 0.0005 && Math.abs(velocity) < 0.002;
    if (isSettled) {
      position = target;
      velocity = 0;
      lastTime = 0;
    }
    render();
    frame = isSettled ? 0 : requestAnimationFrame(tick);
  }
  const animate = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  let onTurn: ((index: number) => void) | null = null;

  function turnTo(value: number) {
    target = value;
    onTurn?.(indexOf(value));
    if (isCalm) position = value;
    animate();
  }

  room.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    dropWheel();
    drag = { x: event.clientX, from: position, moved: false, lastX: event.clientX, lastTime: event.timeStamp, speed: 0 };
  });
  window.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const width = photos[0].offsetWidth;
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.x) < DRAG_START) return;
      drag.moved = true;
      onTurn?.(indexOf(target));
      drag.from = position;
      drag.x = event.clientX;
      room.classList.add('is-dragging');
    }
    const elapsed = Math.max(1, event.timeStamp - drag.lastTime);
    drag.speed = drag.speed * 0.6 + (((drag.lastX - event.clientX) / width / elapsed) * 1000) * 0.4;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    position = drag.from + (drag.x - event.clientX) / width;
    animate();
  });
  const release = (event: PointerEvent) => {
    if (!drag) return;
    const { moved, speed, lastTime: movedAt } = drag;
    drag = null;
    if (!moved) return;
    room.classList.remove('is-dragging');
    velocity = event.timeStamp - movedAt > 90 ? 0 : speed;
    turnTo(Math.round(position + velocity * FLING));
    // Klik koji slijedi nakon povlačenja ne smije otvoriti stranicu.
    const swallow = (click: Event) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, true), 0);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  function dropWheel() {
    if (wheel) clearTimeout(wheel.timer);
    wheel = null;
  }
  room.addEventListener(
    'wheel',
    (event) => {
      // Okomiti pomak uvijek pripada stranici; zid čeka i dok se tek slaže (scripts/passage.ts).
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || drag || wall.classList.contains('is-forming')) return;
      event.preventDefault(); // inače bi preglednik otvorio prethodnu stranicu
      if (wheel) clearTimeout(wheel.timer);
      else {
        wheel = { from: position, timer: 0 };
        onTurn?.(indexOf(target));
      }
      const { from } = wheel;
      position += (event.deltaX * (event.deltaMode ? 16 : 1)) / photos[0].offsetWidth;
      velocity = 0;
      wheel.timer = window.setTimeout(() => {
        wheel = null;
        turnTo(Math.round(position + Math.sign(position - from) * WHEEL_REACH));
      }, WHEEL_END);
      animate();
    },
    { passive: false },
  );
  room.addEventListener('dragstart', (event) => event.preventDefault());

  photos.forEach((photo, index) =>
    photo.addEventListener('click', () => {
      const offset = Math.round(offsetOf(index));
      if (offset === 0) places[index].querySelector('a')?.click();
      else turnTo(Math.round(position) + offset);
    }),
  );
  wall.querySelector('[data-wall-prev]')?.addEventListener('click', () => turnTo(Math.round(target) - 1));
  wall.querySelector('[data-wall-next]')?.addEventListener('click', () => turnTo(Math.round(target) + 1));

  wall.classList.add('is-round');
  if (!isCalm && wall.getBoundingClientRect().top > window.innerHeight) {
    position = -ENTRANCE;
    new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        animate();
      },
      { threshold: 0.25 },
    ).observe(room);
  }
  render();

  return {
    element: wall,
    room,
    places,
    photos,
    /** Odabrana znamenitost; zid se do nje možda još okreće. */
    get chosen() {
      return indexOf(target);
    },
    get isTurning() {
      return frame !== 0;
    },
    /** Zove se čim posjetitelj odabere drugu znamenitost ili povuče zid. */
    watch(callback: (index: number) => void) {
      onTurn = callback;
    },
    /** Bez okretanja, dok se zid još ne vidi. */
    jump(index: number) {
      position = target = index;
      velocity = 0;
      render();
    },
    /** Započeto okretanje završi na najbližoj fotografiji. */
    settle() {
      drag = null;
      dropWheel();
      room.classList.remove('is-dragging');
      turnTo(Math.round(target));
    },
  };
}

const wall = document.querySelector<HTMLElement>('[data-wall]');
const room = wall?.querySelector<HTMLElement>('[data-wall-room]');
export const landmarkWall = wall && room && room.childElementCount > 2 ? initWall(wall, room) : null;
