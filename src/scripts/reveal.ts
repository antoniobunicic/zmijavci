/*
 * Naslovi i fotografije koji se otkriju kad dođu na red. Skriva se samo ono što je ispod zaslona
 * i samo iz skripte, pa bez nje ili uz smanjeno kretanje ništa ne može ostati nevidljivo.
 */
function splitWords(headline: HTMLElement) {
  const words = (headline.textContent ?? '').trim().split(/\s+/);
  headline.replaceChildren(
    ...words.flatMap((word, index) => {
      const mask = document.createElement('span');
      const inner = document.createElement('span');
      mask.className = 'reveal-word';
      inner.textContent = word;
      inner.style.setProperty('--i', String(index));
      mask.append(inner);
      return index ? [' ', mask] : [mask];
    }),
  );
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('is-revealed');
        observer.unobserve(target);
      });
    },
    { rootMargin: '0px 0px -12% 0px' },
  );

  const isBelowScreen = (element: Element) => element.getBoundingClientRect().top > window.innerHeight;

  document.querySelectorAll<HTMLElement>('main .section h2.display:not(.gastro *)').forEach((headline) => {
    if (!isBelowScreen(headline)) return;
    splitWords(headline);
    headline.classList.add('reveal-headline');
    observer.observe(headline);
  });
  document.querySelectorAll<HTMLElement>('[data-photo-reveal]').forEach((photo) => {
    if (!isBelowScreen(photo)) return;
    photo.classList.add('reveal-photo');
    observer.observe(photo);
  });
}
