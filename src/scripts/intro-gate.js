// Odlučuje hoće li se na naslovnici prikazati uvodna animacija. Mora se izvršiti u <head>,
// prije prvog iscrtavanja, da se stranica ne pokaže pa tek onda prekrije uvodom.
// Uvod se vidi pri otvaranju naslovnice izvana i pri osvježavanju, ali ne kad posjetitelj
// dolazi s druge stranice ovog weba, ide natrag ili naprijed, otvara sidro (npr. /#dogadjanja)
// ili ne želi animacije.
(() => {
  try {
    if (location.hash) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const navigation = performance.getEntriesByType('navigation')[0];
    const type = navigation ? navigation.type : 'navigate';
    if (type === 'back_forward' || type === 'prerender') return;
    // Pri osvježavanju referrer ostaje onaj od prvog dolaska, pa se ovdje ne gleda.
    const fromThisSite = document.referrer && new URL(document.referrer).origin === location.origin;
    if (type === 'navigate' && fromThisSite) return;

    document.documentElement.classList.add('has-intro');
  } catch {
    // Ako nešto od ovoga preglednik ne podržava, stranica se otvara bez uvoda.
  }
})();
