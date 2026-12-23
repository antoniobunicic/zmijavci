const button = document.querySelector<HTMLElement>('[data-floating-menu]');
const flight = document.querySelector<HTMLElement>('[data-flight]');

// Ispod leta stranica je svijetla, pa bijeli gumb dobije tamnu podlogu.
if (button && flight) {
  new IntersectionObserver(([entry]) => button.classList.toggle('is-on-light', !entry.isIntersecting), {
    rootMargin: '0px 0px -94% 0px',
  }).observe(flight);
}
