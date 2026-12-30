/* What is known of every corner of the ground, worked out once while the land is built (commission 15) and then read by the
   ground's paint (soil.js), by the grass (turf.js), and by whatever must know where things may grow. */
import { HALF, R, TS, clamp, smooth } from '../ctx.js';
import { PAD } from '../terrain.js';
import { countryOf } from './country.js';

const BEYOND = 112; // metres of the neighbours' land that grass is known for
/* The lattice: the fine ground's own corners, and as many again beyond its edges as grass can be seen. */
const latticeOf = (T) => {
  const cell = T.fine.cell,
    ring = Math.ceil(BEYOND / cell / 2) * 2;
  return { cell, ring, n: T.fine.n + ring * 2 + 1, half: HALF + ring * cell };
};
// how far each corner is from the middle of the nearest road, up to 12 m
function roadLattice(T, eachPoint) {
  const { cell, n, half } = latticeOf(T),
    d = new Float32Array(n * n).fill(12),
    w = Math.ceil(12 / cell);
  eachPoint((x, z) => {
    const ci = Math.round((x + half) / cell),
      cj = Math.round((z + half) / cell);
    for (let j = Math.max(0, cj - w); j <= Math.min(n - 1, cj + w); j++)
      for (let i = Math.max(0, ci - w); i <= Math.min(n - 1, ci + w); i++) {
        const q = Math.hypot(i * cell - half - x, j * cell - half - z);
        if (q < d[j * n + i]) d[j * n + i] = q;
      }
  });
  // at a point: between the four corners round it (12 beyond the lattice)
  return (x, z) => {
    const u = (x + half) / cell,
      v = (z + half) / cell,
      i = Math.floor(u),
      j = Math.floor(v);
    if (i < 0 || j < 0 || i >= n - 1 || j >= n - 1) return 12;
    const a = u - i,
      b = v - j,
      k = j * n + i;
    return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + n] * (1 - a) + d[k + n + 1] * a) * b;
  };
}
/* The four numbers of the `lay` attribute at a point: under trees, near water, worn, kept bare. */
function layAt(T, road, x, z, out, o) {
  const wood = T.masks[0](x, z);
  let damp = T.water ? T.water.mask(x, z) : 0;
  if (damp > 0) {
    const up = T.height(x, z) - T.water.level(x, z);
    damp = Math.max(clamp(1 - up / 1.6, 0, 1), damp * 0.6);
  }
  out[o] = wood * 255;
  out[o + 1] = damp * 255;
  out[o + 2] = road ? clamp(1 - (road(x, z) - 1.8) / 2.6, 0, 1) * 255 : 0;
  out[o + 3] = 128 + 127 * DRY.now;
}
/* What country it is, as far as the ground's paint must know: from 0 (green) up to 1 where it is dry, down to -1 where it is
   burnt; taken a few metres to each side, so that one country turns into the next. And what a wood's floor and the open
   ground are made of there: k, the eight kinds of grounds.js. */
const OF = { steppe: 0.62, hot: 1, salt: 0.8, moor: 0.16, ashen: -1 },
  DRY = { now: 0, map: null, list: [], cold: [], steppe: [], salt: [], moor: [], hot: [] };
function countryAt(T, x, z, forest, k) {
  const land = T.land;
  if (DRY.map !== land.biomes) {
    const c = land.biomes.map(countryOf);
    DRY.map = land.biomes;
    DRY.list = c.map((n) => OF[n] || 0);
    DRY.cold = c.map((n) => n === 'cold' || n === 'taiga');
    DRY.steppe = c.map((n) => n === 'steppe');
    DRY.salt = c.map((n) => n === 'salt');
    DRY.moor = c.map((n) => n === 'moor');
    DRY.hot = c.map((n) => n === 'hot');
  }
  let v = 0;
  for (const [i, j] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) v += DRY.list[land.biome[T.etile(x + i, z + j)]] || 0; // prettier-ignore
  DRY.now = v / 4;
  const b = land.biome[T.etile(x, z)];
  // snow lies in a cold wood too, between the boles; and a steppe is grass where another dry country would be sand
  const move = (from, to, share) => ((k[to] += k[from] * share), (k[from] -= k[from] * share));
  if (DRY.cold[b] && forest > 0) move(4, 3, 0.88), move(0, 3, 0.8);
  if (DRY.cold[b]) {
    // where the ground of a cold country is bare, snow still lies in the lee of things
    const lies = 0.92 * smooth(clamp((T.tint(x * 1.9 + 77, z * 1.9) - 0.27) * 8, 0, 1));
    move(0, 3, lies), move(4, 3, lies), move(5, 3, lies);
  }
  if (!DRY.cold[b]) move(3, 0, 0.9); // pale ground is not snow where it is never cold
  if (DRY.hot[b]) move(4, 1, 0.75), move(0, 1, 0.6), move(5, 1, 0.4);
  if (DRY.salt[b]) move(1, 7, 0.9), move(4, 7, 0.9), move(5, 7, 0.8), move(0, 7, 0.8);
  if (DRY.moor[b]) move(4, 0, 0.85), move(5, 0, 0.85), move(1, 0, 0.9);
  if (DRY.steppe[b]) move(1, 0, 0.7), move(5, 0, 0.35), move(4, 0, 0.35);
}
/* How many metres a point is from whatever keeps grass off: the made road, water, a town, a field, a home, the trodden ground
   of a place. */
function clearing(T, road, towns, townHalf, homes, inField) {
  const mid = (t) => (t + 0.5) * TS - HALF;
  return (x, z) => {
    let c = 9;
    if (road) c = Math.min(c, road(x, z) - 2.1);
    if (T.water && T.water.mask(x, z) > 0.02) c = Math.min(c, (T.height(x, z) - T.water.level(x, z)) * 4 + 0.4);
    if (c <= 0) return 0;
    for (const t of towns) c = Math.min(c, Math.max(Math.abs(x - t.x), Math.abs(z - t.z)) - townHalf - 1.5);
    for (const h of homes) c = Math.min(c, Math.hypot(x - h.x, z - h.z) - 4.6);
    if (inField && inField(x, z)) return 0;
    const s = T.land.siteAt[T.etile(x, z)];
    if (s && s.st.kind !== 'town') c = Math.min(c, Math.hypot(mid(s.x) - x, mid(s.y) - z) - (PAD[s.st.kind] || 8) * 0.5);
    return Math.max(0, c);
  };
}
/* The colour of the ground and how grassy it is, read back from the two built ground meshes: at a corner of the lattice, the
   fine one's own corner, or between the coarse one's. g: { n, half, cell, col, sf }. */
function groundReader(T, fine, coarse) {
  const { ring } = latticeOf(T),
    out = { r: 0, g: 0, b: 0, grass: 0 };
  return (x, z, i, j) => {
    if (i >= 0 && j >= 0 && i <= fine.n && j <= fine.n && ring >= 0) {
      const k = j * (fine.n + 1) + i;
      out.r = fine.col[k * 3];
      out.g = fine.col[k * 3 + 1];
      out.b = fine.col[k * 3 + 2];
      out.grass = fine.sf[k * 4];
      return out;
    }
    const u = clamp((x + coarse.half) / coarse.cell, 0, coarse.n - 0.001),
      v = clamp((z + coarse.half) / coarse.cell, 0, coarse.n - 0.001),
      a = Math.floor(u),
      b = Math.floor(v),
      p = u - a,
      q = v - b;
    out.r = out.g = out.b = out.grass = 0;
    for (const [e, f, w] of [
      [0, 0, (1 - p) * (1 - q)],
      [1, 0, p * (1 - q)],
      [0, 1, (1 - p) * q],
      [1, 1, p * q],
    ]) {
      const k = (b + f) * (coarse.n + 1) + a + e;
      out.r += coarse.col[k * 3] * w;
      out.g += coarse.col[k * 3 + 1] * w;
      out.b += coarse.col[k * 3 + 2] * w;
      out.grass += coarse.sf[k * 4] * w;
    }
    return out;
  };
}
/* What the grass asks of a point (turf.js). */
function grassAsker(T, read, clear, specs) {
  const q = { b: 0, c: null, grass: 0, clear: 0, damp: 0, wood: 0, special: '' };
  return (x, z, i, j, slope) => {
    const g = read(x, z, i, j),
      e = T.etile(x, z);
    q.b = T.land.biome[e];
    q.c = g;
    q.wood = T.masks[0](x, z);
    // grass keeps to what is not too steep, and thins toward the high tops
    q.grass =
      Math.min(1, g.grass * 1.35) *
      (1 - smooth(clamp((slope - 0.5) / 0.35, 0, 1))) *
      (1 - 0.8 * clamp((T.level(x, z) - 1.4) / 0.5, 0, 1)) *
      (1 - 0.55 * q.wood);
    q.clear = clear(x, z);
    q.damp = T.water ? T.water.mask(x, z) : 0;
    q.special = T.masks[2](x, z) > 0.4 ? specs[q.b] : '';
    return q;
  };
}
export { latticeOf, roadLattice, layAt, countryAt, clearing, groundReader, grassAsker };
