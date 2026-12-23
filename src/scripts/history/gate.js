// Uključuje raspored za let prije prvog iscrtavanja. Inače bi se nakratko vidjela obična stranica,
// a svi naslovi i godine preklopili bi se dok se ne ugase. Zato je ovo klasična skripta na početku sekcije.
(() => {
  const flight = document.currentScript?.parentElement;
  if (!flight || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  flight.classList.add('is-flying');
  // Ako glavna skripta ne stigne, ostaje obična stranica sa svim tekstovima i slikama.
  addEventListener('load', () => {
    if (!flight.classList.contains('is-started')) flight.classList.remove('is-flying');
  });
})();
