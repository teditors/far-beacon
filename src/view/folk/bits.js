/* Small things that several of the conditions are made of (conditions.js; commission 16): rope and planks, leaves, a bench, a pot, a string of anything. */
import { P, raw, warped } from '../kit.js';
import { hash } from '../masonry.js';
import { Q } from '../quality.js';
import { grid, sculpt, tube } from '../shape.js';
import { tone } from './colour.js';

const flat = { edge: 0, ink: 0 },
  soft = { edge: 0 };
const ROPE = '#cdb583',
  PLANK = ['#b08a5c', '#9c7a50', '#c2a072', '#8c6e4a'];
const { sin, PI } = Math;
const LEAF = {
  hot: ['#6c9a3e', '#7fae48', '#5a8838'],
  wet: ['#4f8444', '#5f9a4c', '#437a48'],
  temperate: ['#5f9440', '#74a94a', '#4e8240'],
  cold: ['#4a7a5c', '#5a8a68', '#dfeaf0'],
  ashen: ['#6f7a4e', '#7f885a', '#5e6846'],
  steppe: ['#8a9a44', '#9aa850', '#768a3c'],
};
const plank = (i) => PLANK[((i % 4) + 4) % 4];
const cloth = (C, i) => C.cloth[((i % C.cloth.length) + C.cloth.length) % C.cloth.length];

// a ladder of rope and rungs up the face of put's frame
function ladder(put, K, x, z, y0, y1, w) {
  w = w || 0.5;
  for (const s of [-1, 1]) put(K.plain, P.box(0.045, y1 - y0, 0.045), ROPE, x + (s * w) / 2, (y0 + y1) / 2, z, null, soft);
  for (let y = y0 + 0.25, i = 0; y < y1; y += Q.lite ? 0.8 : 0.36, i++)
    put(K.wood, P.box(w + 0.16, 0.06, 0.08), plank(i), x, y, z + 0.02, null, soft);
}
// a whole number of its own for each building, the same every time
const diceOf = (B, salt) => hash(Math.round(B.b.cx) + ',' + Math.round(B.b.cz) + salt) >>> 0;
/* A line hung between two points of put's frame, and n things on it: fn(x, y, z, i, ry), where each hangs. */
function strung(put, K, a, b, n, sag, fn, c, r) {
  const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t],
    ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  put(
    K.plain,
    tube(
      [0, 0.25, 0.5, 0.75, 1].map((t) => [...p(t), r || 0.025]),
      { seg: 4, smooth: 2 },
    ),
    c || ROPE,
    0,
    0,
    0,
    null,
    flat,
  );
  for (let i = 0; i < n; i++) fn(...p((i + 0.7) / (n + 0.4)), i, ry);
}
const leafy = (put, K, land, x, y, z, r, i) =>
  put(
    K.plain,
    sculpt(Q.lite ? 7 : 11, Q.lite ? 4 : 7, (a, b, c) => {
      const k = 1 + 0.13 * sin(a * 6 + i) + 0.1 * sin(b * 7 + c * 5 + i * 2);
      return [a * r * k, b * r * 0.66 * k, c * r * k];
    }),
    LEAF[land][i % 3],
    x,
    y,
    z,
    null,
    { ink: 0.6, edge: 0 },
  );
// a bench, w long, that is sat on from +z
function bench(put, K, c, w, x, z, back) {
  put(K.wood, P.box(w, 0.08, 0.42), c, x, 0.46, z, null, { uv: 1 });
  for (const s of [-1, 1]) put(K.wood, P.box(0.1, 0.44, 0.38), tone(c, 0.8), x + s * (w / 2 - 0.2), 0.22, z, null, soft);
  if (back) for (const y of [0.7, 0.9]) put(K.wood, P.box(w, 0.12, 0.05), c, x, y, z - 0.21, { rx: -0.12 }, soft);
}
// a pot with one flowering plant in it
function pot(put, K, x, z, s, col, flower) {
  put(K.plain, P.cyl(0.24 * s, 0.17 * s, 0.4 * s, 10), col, x, 0.12 + 0.2 * s, z, null, soft);
  put(
    K.plain,
    sculpt(8, 5, (a, b, c) => [a * 0.24 * s, b * 0.18 * s, c * 0.24 * s]),
    '#4f8444',
    x,
    0.12 + 0.52 * s,
    z,
    null,
    { ink: 0.5, edge: 0 },
  );
  for (let i = 0; i < (Q.lite ? 3 : 6); i++) put(K.plain, P.ball(0.07 * s, 6, 4), flower, x + sin(i * 2.4) * 0.17 * s, 0.12 + (0.62 + (i % 2) * 0.07) * s, z + sin(i * 2.4 + PI / 2) * 0.17 * s, null, flat); // prettier-ignore
}
// a plain sheet between two edges given as lists of points
const sheet = (a, b) => grid(a.length, 1, false, (i, j) => (j ? b[i] : a[i]));
/* Runs run() with everything over the ground storey put elsewhere by at([x, y, z]) -> the same, moved: whole parts, as one may not be torn at the joint; and the
   lamps, the smoke and the clocks with them. */
function lifted(B, at, run) {
  const { K, H0 } = B,
    lists = [K.lamps, K.smoke],
    from = lists.map((l) => l.length),
    c = K.clocks ? K.clocks.length : 0,
    top = warped((p) => {
      let lo = 1e9,
        hi = -1e9;
      for (let i = 1; i < p.length; i += 3) (lo = Math.min(lo, p[i])), (hi = Math.max(hi, p[i]));
      if (hi < H0 + 0.05) return;
      const all = lo > H0 - 0.4;
      for (let i = 0; i < p.length; i += 3) if (all || p[i + 1] > H0) [p[i], p[i + 1], p[i + 2]] = at([p[i], p[i + 1], p[i + 2]]);
    }, run);
  lists.forEach((l, k) => {
    for (let i = from[k]; i < l.length; i += 3) if (l[i + 1] > H0) [l[i], l[i + 1], l[i + 2]] = at([l[i], l[i + 1], l[i + 2]]);
  });
  for (let i = c; K.clocks && i < K.clocks.length; i++) {
    const q = K.clocks[i];
    [q.x, q.y, q.z] = at([q.x, q.y, q.z]);
  }
  return at([B.b.cx, top, B.b.cz])[1];
}
export { diceOf, LEAF, PLANK, ROPE, bench, cloth, flat, ladder, leafy, lifted, plank, pot, raw, sheet, soft, strung };
