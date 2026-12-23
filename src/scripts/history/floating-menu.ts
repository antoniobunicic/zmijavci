const items = document.querySelectorAll<HTMLElement>('[data-floating]');
const flight = document.querySelector<HTMLElement>('[data-flight]');

// Ispod leta stranica je svijetla, pa bijela golubica i crte dobiju tamnu podlogu.
if (flight) {
  new IntersectionObserver(([entry]) => items.forEach((item) => item.classList.toggle('is-on-light', !entry.isIntersecting)), {
    rootMargin: '0px 0px -94% 0px',
  }).observe(flight);
}
