import { createScrollScene } from './lib/scroll-scene';

const footer = document.querySelector<HTMLElement>('[data-footer]');
if (footer) {
  const letters = footer.querySelector<HTMLElement>('.site-footer__wordmark span')!;

  /** Slova postanu prozirna tek kad je fotografija iza njih spremna za crtanje; dotad su jednobojna. */
  const showPicture = async () => {
    footer.classList.add('is-near');
    const source = getComputedStyle(letters).backgroundImage.match(/url\("?(.+?)"?\)/)?.[1];
    if (!source) return;
    const picture = new Image();
    picture.src = source;
    try {
      await picture.decode();
      footer.classList.add('is-ready');
    } catch {
      // Bez fotografije natpis ostaje jednobojan.
    }
  };

  // Fotografija je pozadina iz CSS-a, pa se skida tek blizu dna stranice.
  const loader = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      showPicture();
    },
    { rootMargin: '200% 0px' },
  );
  loader.observe(footer);

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    createScrollScene({
      target: footer,
      // 0 kad podnožje proviri, 1 na samom dnu stranice.
      progress: () => {
        const travel = Math.min(footer.offsetHeight, window.innerHeight);
        return 1 - (footer.getBoundingClientRect().bottom - window.innerHeight) / travel;
      },
      update: (progress) => footer.style.setProperty('--rise', progress.toFixed(4)),
    });
  }
}
