export type Vec3 = [number, number, number];

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smoothstep = (from: number, to: number, value: number) => {
  const k = clamp((value - from) / (to - from));
  return k * k * (3 - 2 * k);
};

/** Matrice su zapisane po stupcima, kako ih očekuje WebGL. */
export function multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[column * 4 + k];
      out[column * 4 + row] = sum;
    }
  }
  return out;
}

export function perspective(tanHalfY: number, aspect: number, near: number, far: number) {
  // prettier-ignore
  return new Float32Array([
    1 / (tanHalfY * aspect), 0, 0, 0,
    0, 1 / tanHalfY, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0,
  ]);
}

/** Pogled kamere: yaw okreće lijevo-desno, pitch gore-dolje, roll naginje sliku. */
export function viewMatrix([x, y, z]: Vec3, yaw: number, pitch: number, roll: number) {
  const [sy, cy, sp, cp, sr, cr] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch), Math.sin(roll), Math.cos(roll)];
  const right: Vec3 = [cy, 0, sy];
  const up: Vec3 = [sy * sp, cp, -cy * sp];
  const back: Vec3 = [-sy * cp, sp, cy * cp];
  const r = right.map((value, i) => value * cr + up[i] * sr);
  const u = up.map((value, i) => value * cr - right[i] * sr);
  const move = (axis: number[]) => -(axis[0] * x + axis[1] * y + axis[2] * z);
  // prettier-ignore
  return new Float32Array([
    r[0], u[0], back[0], 0,
    r[1], u[1], back[1], 0,
    r[2], u[2], back[2], 0,
    move(r), move(u), move(back), 1,
  ]);
}
