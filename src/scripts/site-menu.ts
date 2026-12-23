const menu = document.querySelector<HTMLDialogElement>('[data-menu]');

if (menu) {
  document.querySelectorAll('[data-menu-open]').forEach((button) => {
    button.addEventListener('click', () => menu.showModal());
  });
  menu.querySelector('[data-menu-close]')?.addEventListener('click', () => menu.close());
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => menu.close()));
}
