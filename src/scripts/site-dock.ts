const TOLERANCE = 6; // px; sitno podrhtavanje scrolla ne mijenja smjer

function initDock(dock: HTMLElement, hero: HTMLElement) {
  const links = [...dock.querySelectorAll<HTMLElement>('[data-dock-link]')];
  const sections = links.map((link) => document.getElementById(link.dataset.dockLink ?? ''));
  let lastY = window.scrollY;

  const update = () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < TOLERANCE) return;
    const isPastHero = hero.getBoundingClientRect().bottom < window.innerHeight * 0.5;
    dock.classList.toggle('is-visible', isPastHero && y < lastY);
    lastY = y;

    const line = window.innerHeight / 2;
    const current = sections.findLastIndex((section) => section && section.getBoundingClientRect().top < line);
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  window.addEventListener('scroll', update, { passive: true });
}

const dock = document.querySelector<HTMLElement>('[data-dock]');
const firstScreen = document.querySelector<HTMLElement>('[data-hero]');
if (dock && firstScreen) initDock(dock, firstScreen);
