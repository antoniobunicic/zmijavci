// Astro-ov sharp servis pod vlastitom adresom. Adresa servisa (ne njegove postavke) ulazi u
// hash naziva slika, pa je ova datoteka uvedena da slike kodirane po novim postavkama
// (vidi astro.config.mjs) dobiju nove nazive: /_astro/* preglednici i CDN pamte zauvijek.
// Ako se postavke slika opet promijene, preimenuj ovu datoteku (i adresu u astro.config.mjs).
export { default } from 'astro/assets/services/sharp';
