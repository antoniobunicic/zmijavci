/** Ispis godine; negativna je prije Krista, a nulte godine nema. */
export function formatYear(year: number, suffix: string, beforeChrist: string) {
  const digits = Math.max(1, Math.abs(Math.round(year)));
  return `${digits}${suffix}${year < 0 ? ` ${beforeChrist}` : ''}`;
}
