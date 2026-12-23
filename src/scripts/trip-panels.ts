/** Izleti: otvorena je uvijek jedna fotografija, ona pod pokazivačem, u fokusu ili dodirnuta. */
const trips = [...document.querySelectorAll<HTMLElement>('[data-trip]')];

function open(selected: HTMLElement) {
  trips.forEach((trip) => {
    trip.classList.toggle('is-active', trip === selected);
    trip.querySelector('button')?.setAttribute('aria-expanded', String(trip === selected));
  });
}

trips.forEach((trip) => {
  trip.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') open(trip);
  });
  trip.addEventListener('focusin', () => open(trip));
  trip.addEventListener('click', () => open(trip));
});
