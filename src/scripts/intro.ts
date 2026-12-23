// Kraj uvodne animacije naslovnice. Sam slijed je u CSS-u (styles/components/site-intro.css),
// a ovdje se samo javlja kad bazilika krene u puni kadar i kad je uvod gotov,
// te se uvod preskače na prvi dodir, kotačić ili tipku.

const root = document.documentElement;
const curtain = document.querySelector<HTMLElement>('[data-site-intro]');
const hero = document.querySelector<HTMLElement>('[data-hero]');

const SKIP_EVENTS = ['pointerdown', 'wheel', 'touchmove', 'keydown'] as const;

function initIntro(curtain: HTMLElement, hero: HTMLElement) {
  let expanded = false;
  let finished = false;

  /** Hero ovo čeka da bi video krenuo tek kad se bazilika raširi, a ne ispod zavjese. */
  const announceExpand = () => {
    if (expanded) return;
    expanded = true;
    document.dispatchEvent(new Event('intro:expand'));
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    announceExpand();
    root.classList.remove('has-intro');
    SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip, true));
  };

  // Zavjesa skoči iznad stranice i brzo se pretopi, a ispod nje je stranica već u konačnom stanju.
  function skip() {
    if (finished) return;
    root.classList.add('intro-skip');
    finish();
    const removeCurtain = (event: AnimationEvent) => {
      if (event.target !== curtain) return;
      root.classList.remove('intro-skip');
      curtain.removeEventListener('animationend', removeCurtain);
    };
    curtain.addEventListener('animationend', removeCurtain);
  }

  hero.addEventListener('animationstart', (event) => {
    if (event.target === hero && event.animationName === 'intro-expand') announceExpand();
  });
  curtain.addEventListener('animationend', (event) => {
    if (event.target === curtain && event.animationName === 'intro-done') finish();
  });
  SKIP_EVENTS.forEach((type) => window.addEventListener(type, skip, { capture: true, passive: true }));
}

if (root.classList.contains('has-intro') && curtain && hero) initIntro(curtain, hero);
