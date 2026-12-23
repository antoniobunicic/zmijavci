/** Stranica je statična, pa se godina upisuje pri posjetu, a ne pri objavi. */
document.querySelectorAll('[data-current-year]').forEach((element) => (element.textContent = String(new Date().getFullYear())));
