import { createScrollScene } from './lib/scroll-scene';

const footer = document.querySelector<HTMLElement>('[data-footer]');
if (footer) {
  // Fotografija u slovima je pozadina iz CSS-a, pa se skida tek blizu dna stranice.
  const loader = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      footer.classList.add('is-near');
      loader.disconnect();
    },
    { rootMargin: '100% 0px' },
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
