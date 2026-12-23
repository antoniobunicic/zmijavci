import { clamp, mix, smoothstep, type Vec3 } from './math';

/** Razmak između dvaju razdoblja i udaljenost s koje se razdoblje gleda. */
export const SPACING = 17;
export const VIEW_DISTANCE = 7.5;
/** Visina s koje se na početku gleda ravno dolje na crtu. */
export const START_HEIGHT = 15;

/** Mjesto slike u prostoru, u odnosu na svoje razdoblje. */
interface Placement {
  /** Pozitivno je na strani glavne slike, negativno na strani teksta. */
  x: number;
  y: number;
  /** Negativno je dalje niz crtu; ispod -8,5 slika bi zaklonila sljedeće razdoblje. */
  z: number;
  width: number;
  yaw?: number;
  pitch?: number;
  /** Mjesto na karti koje se zaokružuje. */
  mark?: [number, number];
  /** Meki rub izrezane slike: sa strana i odozdo. */
  feather?: [number, number];
  /** Raspored na uskom zaslonu, gdje je tekst ispod slike. */
  narrow?: Partial<Placement>;
}

// prettier-ignore
export const placements: Record<string, Placement> = {
  liskovac: { x: 2.9, y: -1.0, z: 0.2, width: 6.6, yaw: -0.1, feather: [0.16, 0.3], narrow: { x: 0, y: 1.0, width: 4.8 } },

  dijana: { x: 2.7, y: 0.05, z: 0.6, width: 3.1, yaw: -0.2, narrow: { x: 0, y: 1.65, width: 2.1 } },
  matica: { x: -4.2, y: 0.3, z: -6, width: 5.6, yaw: 0.3, narrow: { x: -1.2, y: 1.6, width: 3.6 } },

  bazilika: { x: 3.2, y: 0.2, z: 0, width: 5.9, yaw: -0.2, narrow: { x: 0, y: 1.7, width: 3.9 } },
  bublin: { x: -4, y: 0.5, z: -6, width: 4.6, yaw: 0.3, narrow: { x: -1.1, y: 1.8, width: 3 } },

  stecak: { x: 1.7, y: -0.75, z: 2, width: 2.5, yaw: -0.05, feather: [0, 0.16], narrow: { x: -0.7, y: 0.75, z: 1.6, width: 1.7 } },
  brizine: { x: 3.9, y: 0.55, z: -2, width: 5.9, yaw: -0.22, narrow: { x: 0.3, y: 2, width: 4 } },

  karta1675: { x: 3.3, y: 0.3, z: -0.4, width: 6.8, yaw: -0.24, mark: [0.559, 0.394], narrow: { x: 0, y: 1.6, width: 4.2 } },
  topana: { x: -3.5, y: -0.6, z: -4.6, width: 6.6, yaw: 0.14, feather: [0, 0.12], narrow: { x: -1.6, y: 0.55, z: -4.2, width: 3.5 } },
  tvrdava: { x: 1.2, y: 0.75, z: -8.4, width: 4.2, yaw: -0.14, narrow: { x: -1.5, y: 2.25, width: 2.6 } },

  most: { x: 3.3, y: 0.35, z: 0, width: 6.2, yaw: -0.2, narrow: { x: 0, y: 1.75, width: 4 } },
  petrovica: { x: -3.9, y: 0.6, z: -2.6, width: 3.6, yaw: 0.3, narrow: { x: -1.2, y: 2.1, width: 2.6 } },
  padica: { x: -4, y: -0.3, z: -7.4, width: 3.7, yaw: 0.2, narrow: { x: -1.6, y: 1.5, z: -7.4, width: 2.5 } },
  djogica: { x: 0.9, y: -0.15, z: -6.4, width: 3.7, yaw: -0.16, narrow: { x: 0.35, y: 0.9, z: -5, width: 2.7 } },

  sviraci: { x: 0.72, y: 0.35, z: 0, width: 2.42, yaw: -0.08, narrow: { x: -0.93, y: 1.65, width: 1.72 } },
  zene: { x: 3.6, y: 0.3, z: -0.4, width: 2.5, yaw: -0.2, narrow: { x: 0.93, y: 1.6, z: -0.2, width: 1.72 } },
  nosnja: { x: -2.9, y: 0.3, z: -6, width: 3, yaw: 0.2, narrow: { x: -0.7, y: 1.6, width: 2.2 } },

  crkva: { x: 2.3, y: 0.2, z: 0, width: 3.3, yaw: -0.06, narrow: { x: 0, y: 1.55, width: 2.45 } },

  karta1909: { x: 3.9, y: -0.45, z: -0.8, width: 7.2, yaw: -0.12, pitch: -0.72, mark: [0.445, 0.654], narrow: { x: 0, y: 1.2, width: 5.2 } },

  mercedes: { x: 2.4, y: -0.42, z: 1, width: 4.3, yaw: -0.05, narrow: { x: 0.3, y: 1.25, z: 0.6, width: 3.35 } },
  vlak: { x: 3.7, y: 1.05, z: -3.4, width: 6.2, yaw: -0.2, narrow: { x: 0.2, y: 2.6, z: -1.6, width: 3.9 } },

  kriz: { x: 3.3, y: 0.35, z: 0, width: 6.4, yaw: -0.2, narrow: { x: 0, y: 1.75, width: 4 } },
  stareKuce: { x: -4, y: 0.4, z: -5, width: 4.8, yaw: 0.3, narrow: { x: -1.2, y: 2, width: 3.2 } },
  staraKuca: { x: 5.6, y: 0, z: -8.2, width: 4.8, yaw: -0.3, narrow: { x: 1.2, y: 1.4, width: 3.2 } },

  advent: { x: 3.1, y: 0.35, z: 0, width: 6, yaw: -0.18, narrow: { x: 0, y: 1.8, width: 3.9 } },
};

/** Vremenska crta vijuga kao rub polja uz koji je selo nastalo. */
export const pathX = (z: number) => 1.5 * Math.sin(z * 0.15) + 0.6 * Math.sin(z * 0.071 + 1.3);

/** Stranica počinje na pola spuštanja, s crtom koja vijuga do obzora; prvi scroll samo dovrši spuštanje. */
const OPENING = 0.43;
export const approach = (position: number) => (position < 1 ? mix(OPENING, 1, position) : position);

/** Uz svako razdoblje let uspori, a između njih ubrza. */
export function easeStops(position: number) {
  const index = Math.floor(position);
  const part = position - index;
  return index + part - 0.135 * Math.sin(part * Math.PI * 2);
}

/** Spuštanje na crtu, od pogleda odozgo (0) do leta (1). */
export const descentAt = (position: number) => ({
  sink: smoothstep(0, 0.88, position),
  gaze: smoothstep(0, 0.74, position),
});

export const stationZ = (stop: number) => -stop * SPACING;
export const cameraZ = (position: number) => VIEW_DISTANCE - (position < 1 ? smoothstep(0.16, 1, position) : position) * SPACING;

type Colour = Vec3;
const hex = (value: string): Colour => [0, 2, 4].map((i) => (parseInt(value.slice(i, i + 2), 16) / 255) ** 2.2) as Colour;

/** Boje neba po razdobljima: gore, dolje i sjaj na obzoru. */
const skies: [Colour, Colour, Colour][] = [
  ['362624', '14131a', '8a5b37'], // početak: tek sviće
  ['4d3428', '1a1210', 'c98450'], // brončano doba, zora
  ['5c2f23', '1c0f0e', 'd08055'], // rimska opeka
  ['47482b', '14150d', 'b3a35c'], // bazilika u jesen
  ['32433f', '0f1615', '93aa9e'], // stećci
  ['57432d', '1a130d', 'd3aa6c'], // pergament
  ['1d4a4c', '0a181b', '74b7ab'], // rijeka
  ['4a4034', '17130f', 'c4ae88'], // papir bakropisa
  ['2a4f7c', '0d1829', '93bde4'], // nebo nad crkvom
  ['544b34', '19160e', 'cfbd8c'], // vojna karta
  ['3a4045', '121518', 'b9a98f'], // sivilo kolodvora
  ['4b3450', '160f1b', 'c98f88'], // sumrak
  ['141f3f', '070b17', '4f66b0'], // adventska noć
].map((colours) => colours.map(hex) as [Colour, Colour, Colour]);

export function skyAt(position: number): [Colour, Colour, Colour] {
  const index = clamp(Math.floor(position), 0, skies.length - 1);
  const next = Math.min(index + 1, skies.length - 1);
  const k = clamp(position - index);
  return [0, 1, 2].map((layer) => skies[index][layer].map((value, i) => mix(value, skies[next][layer][i], k))) as [Colour, Colour, Colour];
}
