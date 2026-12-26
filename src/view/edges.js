/* Inner lines (commission 10): the corners of a model, worked out when it is built.
   Where two faces of a part meet at a corner, or a face ends, the cel shader draws a thin line (cel.js, CEL_EDGE). It
   needs, at each point of a triangle, how far that point is from each of the triangle's three sides, where a side is
   such a corner; those distances are worked out here. An `edge` attribute holds them as (16 - metres) / 16, so that a
   model without one shows no lines; its fourth number is minus how glossy the part is. */
import { Q } from './quality.js';

const linesOn = () => !Q.lite;
const CREASE = Math.cos((42 * Math.PI) / 180);
// For each side of each triangle of a non-indexed geometry: 1 where it is a corner.
function hardSides(p) {
  const nT = p.length / 9,
    hard = new Uint8Array(nT * 3),
    N = new Float32Array(nT * 3),
    ids = new Map(),
    at = new Int32Array(nT * 3),
    sides = new Map();
  let lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i++) (lo[i % 3] = Math.min(lo[i % 3], p[i])), (hi[i % 3] = Math.max(hi[i % 3], p[i]));
  const q = 4000 / Math.max(1e-6, hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  for (let i = 0; i < nT * 3; i++) {
    const k =
      Math.round((p[i * 3] - lo[0]) * q) * 67108864 +
      Math.round((p[i * 3 + 1] - lo[1]) * q) * 8192 +
      Math.round((p[i * 3 + 2] - lo[2]) * q);
    let j = ids.get(k);
    if (j === undefined) ids.set(k, (j = ids.size));
    at[i] = j;
  }
  for (let t = 0; t < nT; t++) {
    const o = t * 9,
      ax = p[o + 3] - p[o],
      ay = p[o + 4] - p[o + 1],
      az = p[o + 5] - p[o + 2],
      bx = p[o + 6] - p[o],
      by = p[o + 7] - p[o + 1],
      bz = p[o + 8] - p[o + 2],
      x = ay * bz - az * by,
      y = az * bx - ax * bz,
      z = ax * by - ay * bx,
      l = Math.hypot(x, y, z);
    if (l < 1e-12) continue; // a point of a cone or the pole of a ball: no face at all
    N[t * 3] = x / l;
    N[t * 3 + 1] = y / l;
    N[t * 3 + 2] = z / l;
    for (let e = 0; e < 3; e++) {
      const a = at[t * 3 + e],
        b = at[t * 3 + ((e + 1) % 3)];
      if (a === b) continue;
      const k = a < b ? a * 1048576 + b : b * 1048576 + a,
        was = sides.get(k);
      if (was === undefined) {
        sides.set(k, t * 3 + e);
        hard[t * 3 + e] = 1; // until its neighbour is found
      } else {
        const u = Math.floor(was / 3),
          c = N[t * 3] * N[u * 3] + N[t * 3 + 1] * N[u * 3 + 1] + N[t * 3 + 2] * N[u * 3 + 2];
        hard[t * 3 + e] = hard[was] = c < CREASE ? 1 : 0;
      }
    }
  }
  return hard;
}
// The `edge` attribute's numbers for points p, given which sides are corners. gloss 0 to 1; none: no lines at all.
function edgeOf(p, hard, gloss, none) {
  const n = p.length / 3,
    out = new Int16Array(n * 4),
    w = -Math.round(Math.max(0, Math.min(1, gloss || 0)) * 32767);
  for (let t = 0; t < n / 3; t++) {
    const o = t * 9;
    for (let v = 0; v < 3; v++) out[(t * 3 + v) * 4 + 3] = w;
    if (none) continue;
    for (let e = 0; e < 3; e++) {
      if (!hard[t * 3 + e]) continue;
      const a = o + e * 3,
        b = o + ((e + 1) % 3) * 3,
        c = o + ((e + 2) % 3) * 3,
        ux = p[b] - p[a],
        uy = p[b + 1] - p[a + 1],
        uz = p[b + 2] - p[a + 2],
        vx = p[c] - p[a],
        vy = p[c + 1] - p[a + 1],
        vz = p[c + 2] - p[a + 2],
        h = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / (Math.hypot(ux, uy, uz) || 1e-9); // the far corner's distance
      for (let v = 0; v < 3; v++)
        out[(t * 3 + v) * 4 + e] = Math.round((1 - (v === (e + 2) % 3 ? Math.min(h, 31) : 0) / 16) * 32767);
    }
  }
  return out;
}
// Give any geometry its lines (for the few models not made with the kit). Returns it, or a non-indexed copy.
function edged(geo, gloss) {
  if (geo.attributes.edge || !linesOn()) return geo;
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.setAttribute(
    'edge',
    new THREE.BufferAttribute(edgeOf(g.attributes.position.array, hardSides(g.attributes.position.array), gloss), 4, true),
  );
  return g;
}
export { linesOn, hardSides, edgeOf, edged };
