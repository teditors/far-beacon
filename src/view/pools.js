/* Pools of light (commission 10): what torches, lanterns, glowing mushrooms and gratings light, however many there are.
   Every lamp of a place is worked out once, on a small map of the place seen from above, stopping at walls; every cel
   material reads that map (cel.js) and cuts it into steps, so each lamp lays a crisp-edged pool on the floor, the walls,
   the furniture and whoever walks through it, at the price of one light.
     setPools({ list: [{ x, z, r, color, k }], size, blocked(x, z) })   size: metres across, round the origin
     setPools(null)   none here (nothing is read)
     flickerPools(t)  each frame: the lamps waver a little together */
import * as THREE from 'three';
import { CEL } from './cel.js';

const PX = 224,
  WHITE = new THREE.Color(1, 1, 1);
let tex = null;
function setPools(o) {
  const box = CEL.celPoolBox.value;
  if (!o || !o.list.length) return box.set(0, 0, 1, 0);
  const { list, size, blocked } = o,
    per = size / PX, // metres a point
    sum = new Float32Array(PX * PX * 4),
    c = new THREE.Color();
  for (const l of list) {
    c.set(l.color).lerp(WHITE, 0.3); // (what it falls on keeps its own colour)
    const cx = (l.x + size / 2) / per,
      cz = (l.z + size / 2) / per,
      m = l.r / per;
    for (let j = Math.max(0, Math.floor(cz - m)); j <= Math.min(PX - 1, Math.ceil(cz + m)); j++)
      for (let i = Math.max(0, Math.floor(cx - m)); i <= Math.min(PX - 1, Math.ceil(cx + m)); i++) {
        const x = (i + 0.5) * per - size / 2,
          z = (j + 0.5) * per - size / 2,
          d = Math.hypot(x - l.x, z - l.z);
        if (d >= l.r) continue;
        // walked out from the lamp: a wall on the way stops it (the wall's own face is still lit)
        let k = 1;
        if (blocked) {
          const n = Math.ceil(d / 0.5);
          let deep = 0;
          for (let s = 1; s <= n; s++) if (blocked(l.x + ((x - l.x) * s) / n, l.z + ((z - l.z) * s) / n)) deep += d / n;
          if (deep > 1) continue;
          k = 1 - deep * 0.3;
        }
        const v = (1 - d / l.r) * k * (l.k || 1),
          q = (j * PX + i) * 4;
        sum[q] += c.r * v;
        sum[q + 1] += c.g * v;
        sum[q + 2] += c.b * v;
        sum[q + 3] = Math.max(sum[q + 3], v) + Math.min(sum[q + 3], v) * 0.5; // two lamps together: brighter, not double
      }
  }
  const out = new Uint8Array(PX * PX * 4);
  for (let q = 0; q < sum.length; q += 4) {
    const m = Math.max(sum[q], sum[q + 1], sum[q + 2], 1e-4);
    for (let e = 0; e < 3; e++) out[q + e] = (255 * sum[q + e]) / m;
    out[q + 3] = 255 * Math.min(1, sum[q + 3]);
  }
  // colour runs on past the edge of the light, so the edge is not tinted black
  for (let pass = 0; pass < 2; pass++)
    for (let q = 0; q < out.length; q += 4)
      if (!out[q] && !out[q + 1] && !out[q + 2])
        for (const n of [q - 4, q + 4, q - PX * 4, q + PX * 4])
          if (out[n] || out[n + 1] || out[n + 2]) {
            out[q] = out[n];
            out[q + 1] = out[n + 1];
            out[q + 2] = out[n + 2];
            break;
          }
  if (tex) tex.dispose();
  tex = new THREE.DataTexture(out, PX, PX, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  CEL.celPool.value = tex;
  box.set(-size / 2, -size / 2, 1 / size, 1);
}
let strength = 1;
const poolStrength = (k) => (strength = k);
function flickerPools(t) {
  const b = CEL.celPoolBox.value;
  if (b.w > 0) b.w = Math.max(0.001, strength * (1 + 0.035 * Math.sin(t * 8.3) * Math.sin(t * 3.1 + 1)));
}
export { setPools, flickerPools, poolStrength };
