/* The Afronauts' ship (commission 17): it stands on its legs with the ramp down, and they never moved out. Under it is a place to sit; within, one round room with a
   floor that is lit from below, a ring to look down from, the bridge under its bubble of glass, and round that the upper disc, where one walks between the fins.
   The plan is content/halls.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { grid, loft } from '../../shape.js';
import { arc, chrome, stripes } from '../afronauts.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { slab, starPts } from '../cut.js';
import { stick } from '../stick.js';
import { SILL, banister, broad, prism, slabBox, slabOf, slabs, soft, stairs } from './kit.js';

const TAU = Math.PI * 2;
const flat = { edge: 0, ink: 0 };
const T0 = 35 / 27; // (a tile of the plan, in metres)
const HOLD = 4.6; // the floors, as in the plan
const RING = 8.4;
const BRIDGE = 13;
const HULL = 13.35; // the rim of the great disc
const RAMP = [-1.5 * T0, 0.5 * T0, 1.5 * T0, 8.5 * T0]; // where the ramp goes up through the belly: x0, z0, x1, z1
// the great disc from outside, from the underside of the belly to where the upper part stands on it: [y, r]
const BELLY = [[6.1, HULL], [5.35, 12.2], [4.42, 10.5], [3.9, 8.6], [3.75, 0.01]]; // prettier-ignore
const BACK = [[9.9, 8.1], [9.0, 9.6], [7.9, 11.4], [6.7, 13.0], [6.1, HULL]]; // prettier-ignore
const rail = (B, k, c) => ({ k: B.K.chrome, c: chrome(B), h: 1.0, thick: 0.08, gap: 1.1, post: (put, u, y, h) => put(B.K.chrome, P.cyl(0.035, 0.035, h, 6), chrome(B), u, y + h / 2, 0, null, flat), light: c, kit: k }); // prettier-ignore

/* A round floor with openings: R out, r in (0: none), rects [x0, z0, x1, z1] left out; its top at y, t thick */
function round(B, k, c, R, r, rects, y, t, o) {
  const n = B.lite ? 28 : 56,
    s = new THREE.Shape();
  s.absarc(0, 0, R, 0, TAU, false);
  if (r) s.holes.push(new THREE.Path().absarc(0, 0, r, 0, TAU, true));
  for (const [x0, z0, x1, z1] of rects) {
    // (kept within the round)
    const pts = [];
    const side = (ax, az, bx, bz) => { for (let i = 0; i < 6; i++) pts.push([ax + ((bx - ax) * i) / 6, az + ((bz - az) * i) / 6]); }; // prettier-ignore
    side(x0, z0, x1, z0), side(x1, z0, x1, z1), side(x1, z1, x0, z1), side(x0, z1, x0, z0);
    const p = pts.map(([x, z]) => {
      const q = Math.min(1, (R - 0.1) / Math.hypot(x, z));
      return new THREE.Vector2(x * q, -z * q);
    });
    s.holes.push(new THREE.Path(p));
  }
  B.put(k, raw(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: n })).rotateX(-Math.PI / 2), c, 0, y - t, 0, null, Object.assign({ edge: 0, uv: 2.4 }, o)); // prettier-ignore
}
/* A skin turned about the middle, [y, r] from the top down; what lies in the rect is left open. inside: seen from within */
function turned(B, k, c, rings, rect, inside, o) {
  const n = B.lite ? 24 : 56,
    fine = [];
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0, m = rect ? 6 : 1; j < m; j++) fine.push([0, 1].map((q) => rings[i][q] + ((rings[i + 1][q] - rings[i][q]) * j) / m)); // prettier-ignore
  fine.push(rings[rings.length - 1]);
  const g = grid(fine.length, n, true, (r, i) => {
    const a = ((inside ? -i : i) / n) * TAU;
    return [Math.sin(a) * fine[r][1], fine[r][0], Math.cos(a) * fine[r][1]];
  });
  if (rect) {
    const p = g.attributes.position,
      ix = g.index ? Array.from(g.index.array) : Array.from({ length: p.count }, (_, i) => i),
      keep = [];
    for (let i = 0; i < ix.length; i += 3) {
      const x = (p.getX(ix[i]) + p.getX(ix[i + 1]) + p.getX(ix[i + 2])) / 3,
        z = (p.getZ(ix[i]) + p.getZ(ix[i + 1]) + p.getZ(ix[i + 2])) / 3;
      if (!(x > rect[0] - 0.1 && x < rect[2] + 0.1 && z > rect[1] - 0.1 && z < rect[3] + 0.1))
        keep.push(ix[i], ix[i + 1], ix[i + 2]);
    }
    g.setIndex(keep);
  }
  B.put(k, raw(g), c, 0, 0, 0, null, Object.assign({ edge: 0 }, o));
}
const hoop = (B, k, c, r, y, t, o) => B.put(k, raw(new THREE.TorusGeometry(r, t, 6, B.lite ? 24 : 56)).rotateX(Math.PI / 2), c, 0, y, 0, null, Object.assign({ edge: 0 }, o)); // prettier-ignore
// a rail along part of a circle, from a0 to a1 (0 is toward the door, a quarter turn is toward +x)
function bend(B, r, y, a0, a1, glow) {
  const n = Math.max(2, Math.round(((a1 - a0) * r) / 0.9)),
    c = chrome(B);
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n,
      b = a0 + ((a1 - a0) * (i + 1)) / n,
      [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
    B.put(B.K.chrome, P.cyl(0.035, 0.035, 1, 6), c, x, y + 0.5, z, null, flat);
    if (i === n) break;
    stick(B, B.K.chrome, c, x, y + 1.0, z, Math.sin(b) * r, y + 1.0, Math.cos(b) * r, 0.09, 6);
    if (!B.lite) stick(B, B.K.glow, glow || B.C.light, x, y + 0.08, z, Math.sin(b) * r, y + 0.08, Math.cos(b) * r, 0.05);
  }
}

/* ---------- inside ---------- */
function within(B, G) {
  const { K, C } = B,
    { X, Z } = G,
    S = stripes(B),
    ch = chrome(B),
    night = mix('#2a2440', C.cloth[0], 0.12),
    cream = mix(C.wall, '#fff4e0', 0.5);
  // ---- the great round room: its floor, its wall that leans over one like the inside of a drum, and bands round it
  round(B, K.plain, night, 10.55, 0, [[RAMP[0], RAMP[1], RAMP[2], 6 * T0]], HOLD, 0.2, soft);
  turned(B, K.plain, cream, [[9.75, 8.0], [8.85, 9.35], [7.7, 10.4], [6.4, 10.75], [HOLD - 0.1, 10.45]], null, true, soft); // prettier-ignore
  S.forEach((c, i) => turned(B, K.plain, c, [[5.55 + i * 0.2, 10.55 + i * 0.03], [5.4 + i * 0.2, 10.52 + i * 0.03]], null, true, flat)); // prettier-ignore
  hoop(B, K.chrome, ch, 10.42, HOLD + 0.12, 0.12);
  hoop(B, K.glow, C.light, 10.36, HOLD + 0.28, 0.035, flat);
  const ports = B.lite ? 8 : 14;
  for (let i = 0; i < ports; i++) {
    const a = ((i + 0.5) / ports) * TAU,
      put = B.face(Math.sin(a) * 10.45, Math.cos(a) * 10.45, a + Math.PI);
    put(K.stain, raw(new THREE.CircleGeometry(0.55, 18)), i % 2 ? '#bfe6f0' : mix(S[i % 3], '#fff4d0', 0.5), 0, 7.1, 0.02, null, flat); // prettier-ignore
    put(K.chrome, raw(new THREE.TorusGeometry(0.6, 0.1, 6, 20)), ch, 0, 7.1, 0.04, null, soft);
  }
  // ---- over the middle it goes up through the ring to a painted sun
  turned(
    B,
    K.plain,
    tone(cream, 0.97),
    [
      [12.66, 7.95],
      [9.7, 7.95],
    ],
    null,
    true,
    soft,
  );
  S.forEach((c, i) =>
    turned(
      B,
      K.plain,
      c,
      [
        [11.95 - i * 0.24, 7.92],
        [11.77 - i * 0.24, 7.92],
      ],
      null,
      true,
      flat,
    ),
  );
  for (let i = 0; i < 16; i++) {
    const g = new THREE.CircleGeometry(7.95, 4, (i / 16) * TAU, TAU / 16);
    if (Math.abs(((i + 0.5) / 16) * 360 - 150) < 1) void g;
    B.put(K.vault, raw(g).rotateX(Math.PI / 2), i % 2 ? mix(S[(i >> 1) % 3], '#ffffff', 0.1) : cream, 0, 12.64, 0, null, flat);
  }
  B.put(K.vault, raw(new THREE.CircleGeometry(2.1, 30)).rotateX(Math.PI / 2), S[1], 0, 12.6, 0, null, flat);
  B.put(
    K.vault,
    raw(new THREE.CircleGeometry(1.6, 30)).rotateX(Math.PI / 2),
    mix(S[1], '#ffffff', 0.55),
    0,
    12.57,
    0,
    null,
    flat,
  );
  // ---- the floor that breathes
  const L = G.at('hall');
  G.each(L, (x, y, l) => {
    if (l !== 'D') return;
    const c = [C.light, S[0], S[1], S[2]][(x * 2 + y * 3 + ((x * y) % 3)) % 4];
    for (const [a, b] of B.lite
      ? [[0, 0]]
      : [
          [-0.25, -0.25],
          [0.25, -0.25],
          [-0.25, 0.25],
          [0.25, 0.25],
        ]) {
      // prettier-ignore
      const w = B.lite ? 0.94 : 0.45;
      B.put(K.glow, P.box(w * G.T, 0.03, w * G.T), mix((a > 0) === (b > 0) ? c : mix(c, '#fff0d0', 0.45), night, 0.25), X(x + 0.5 + a), HOLD + 0.01, Z(y + 0.5 + b), null, flat); // prettier-ignore
    }
  });
  slabOf(B, K.plain, tone(night, 1.3), [X(6.85), HOLD + 0.52, Z(2.7)], [X(14.15), HOLD, Z(5)], soft);
  slabOf(B, K.plain, tone(night, 1.5), [X(6.85), HOLD + 0.26, Z(5)], [X(14.15), HOLD, Z(6)], soft);
  for (const [z, y] of [[5, 0.5], [6, 0.24]]) slabOf(B, K.glow, C.light, [X(6.85), HOLD + y, Z(z) + 0.01], [X(14.15), HOLD + y - 0.05, Z(z) + 0.05], flat); // prettier-ignore
  band(B, X(10.5), HOLD + 0.52, Z(3.4));
  // the ball of mirrors, that turns
  stick(B, K.chrome, ch, 0, 10.6, Z(8), 0, 12.6, Z(8), 0.05);
  G.turning.push({ at: [0, 10.2, Z(8)], axis: 'y', speed: 0.35, make: mirrors });
  // ---- the ring, and what one holds by
  const well = [4.5 * T0, -2.5 * T0, 5.5 * T0, 3.5 * T0];
  round(B, K.plain, mix(night, C.cloth[2 % C.cloth.length], 0.2), 7.92, 4.0 * T0, [well], RING, 0.24, soft);
  hoop(B, K.chrome, ch, 4.0 * T0, RING - 0.1, 0.15);
  hoop(B, K.glow, C.light, 4.0 * T0, RING - 0.3, 0.04, flat);
  // (open where the stair to the bridge goes out over the floor, at a little west of north)
  bend(B, 4.12 * T0, RING, -2.02, 3.95, S[1]);
  const o = rail(B);
  banister(B, [well[0] - 0.05, RING, well[1] + 0.1], [well[0] - 0.05, RING, 2.9 * T0], o);
  // under the ring, lamps like drops of chrome; and pods along the wall to sleep in
  for (let i = 0; i < (B.lite ? 5 : 10); i++) {
    const a = ((i + 0.5) / (B.lite ? 5 : 10)) * TAU,
      [x, z] = [Math.sin(a) * 6.6, Math.cos(a) * 6.6];
    B.put(K.glow, P.ball(0.16, 10, 8), i % 2 ? C.light : mix(S[1], C.light, 0.4), x, RING - 0.62, z, null, flat);
    B.put(K.chrome, loft([{ y: 0.34, r: 0.03 }, { y: 0.16, r: 0.1 }, { y: 0, r: 0.24 }], { seg: 10 }), ch, x, RING - 0.6, z, null, flat); // prettier-ignore
    B.light(x, RING - 0.7, z);
  }
  // a star as wide as a door in the wall behind the band
  const back = B.face(0, -7.9, 0);
  back(K.chrome, slab(starPts(1.6, 5, 0.42), 0.12), ch, 0, 10.1, 0.06, null, soft);
  back(K.glow, slab(starPts(1.3, 5, 0.42), 0.14), C.cloth[1], 0, 10.1, 0.08, null, flat);
  S.forEach((c, i) => back(K.plain, arc(3.3 - i * 0.4, 0.34), c, 0, RING + 0.3, 0.12 + i * 0.01, null, flat));
  // the head of the ramp, seen from the room: a chrome lip and a rail round the opening
  for (const s of [-1, 1]) banister(B, [s * (RAMP[2] + 0.06), HOLD, 1.6 * T0], [s * (RAMP[2] + 0.06), HOLD, 6 * T0], o);
  banister(B, [RAMP[0], HOLD, 6.05 * T0], [RAMP[2], HOLD, 6.05 * T0], o);
  steps(B, G);
  bridge(B, G);
}
// the stair to the ring, and the one from there that goes out over the dancers and up into the bridge
function steps(B, G) {
  const { K } = B,
    S = stripes(B),
    c = chrome(B);
  for (const id of ['hall', 'ring'])
    stairs(G, G.at(id), (pts, y, i) => {
      B.put(K.chrome, prism(pts, y - 0.1, y), c, 0, 0, 0, null, soft);
      if (!B.lite) B.put(K.glow, prism([pts[0], pts[1], [(pts[1][0] * 5 + pts[2][0]) / 6, (pts[1][1] * 5 + pts[2][1]) / 6], [(pts[0][0] * 5 + pts[pts.length - 1][0]) / 6, (pts[0][1] * 5 + pts[pts.length - 1][1]) / 6]], y + 0.002, y + 0.012), S[i % 3], 0, 0, 0, null, flat); // prettier-ignore
    });
  const up = (a, b) => banister(B, a, b, rail(B)),
    x = (v) => (v - 10.5) * T0,
    k = (BRIDGE - RING) / 7;
  up([x(15.04), HOLD + 0.1, x(14)], [x(15.04), RING, x(8)]);
  // (up along the wall, then in over the hall, a rail to either hand)
  up([x(5.96), RING + 0.05, x(12)], [x(5.96), RING + k * 3, x(9)]);
  up([x(6), RING + k * 4, x(8.96)], [x(9), BRIDGE, x(8.96)]);
  up([x(6), RING + k * 4, x(8.04)], [x(9), BRIDGE, x(8.04)]);
}
// what they play on: a wall of loudspeakers, keys in three storeys, drums
function band(B, x, y, z) {
  const { K, C } = B,
    S = stripes(B),
    ch = chrome(B),
    dark = '#1e1a2c';
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const w = 1.25 - j * 0.12,
        px = x + s * 3.7,
        py = y + j * 1.02;
      B.put(K.wood, P.box(w, 1.0, 0.8), mix(B.L.wood, '#8a4a2a', 0.4), px, py + 0.5, z - 0.35, null, soft);
      const put = B.face(px, z + 0.06, 0);
      put(K.plain, raw(new THREE.CircleGeometry(w * 0.36, 20)), dark, 0, py + 0.5, 0.01, null, flat);
      put(K.chrome, raw(new THREE.TorusGeometry(w * 0.37, 0.035, 5, 20)), ch, 0, py + 0.5, 0.02, null, flat);
      put(K.plain, raw(new THREE.CircleGeometry(w * 0.13, 14)), S[j], 0, py + 0.5, 0.03, null, flat);
    }
  // drums
  for (const [dx, dy, dz, r, h] of [
    [0, 0.42, -0.35, 0.42, 0.5],
    [-0.62, 0.62, 0.05, 0.24, 0.3],
    [0.62, 0.62, 0.05, 0.27, 0.34],
    [-0.28, 1.0, -0.2, 0.19, 0.22],
    [0.28, 1.0, -0.2, 0.19, 0.22],
  ]) {
    // prettier-ignore
    const lie = dy < 0.5 ? { rx: Math.PI / 2 } : { rx: 0.25 };
    B.put(K.plain, raw(P.cyl(r, r, h, 16)), S[0], x + dx, y + dy, z + dz, lie, soft);
    B.put(K.plain, raw(P.cyl(r * 0.97, r * 0.97, h + 0.03, 16)), '#fff6e8', x + dx, y + dy, z + dz, lie, flat);
  }
  for (const s of [-1, 1]) {
    stick(B, K.chrome, ch, x + s * 0.95, y, z - 0.3, x + s * 0.95, y + 1.35, z - 0.3, 0.03);
    B.put(K.plain, P.cyl(0.34, 0.34, 0.02, 18), C.metal, x + s * 0.95, y + 1.36, z - 0.3, { rz: s * 0.2 }, flat);
  }
  // keys
  for (let j = 0; j < 3; j++) {
    const px = x - 2.0,
      py = y + 0.78 + j * 0.2,
      pz = z + 0.15 - j * 0.2;
    B.put(K.plain, P.box(1.35, 0.13, 0.36), S[j], px, py, pz, null, soft);
    for (let i = 0; i < (B.lite ? 6 : 14); i++) B.put(K.plain, P.box(1.2 / (B.lite ? 6 : 14) - 0.012, 0.03, 0.2), i % 7 === 3 ? dark : '#fffaf0', px - 0.6 + ((i + 0.5) * 1.2) / (B.lite ? 6 : 14), py + 0.08, pz + 0.07, null, flat); // prettier-ignore
  }
  for (const s of [-1, 1]) stick(B, K.chrome, ch, x - 2 + s * 0.6, y, z, x - 2 + s * 0.45, y + 1.2, z - 0.25, 0.05);
  // three to sing into
  for (const dx of [-1.95, 0.0, 1.6]) {
    const pz = z + (dx ? 0.75 : 0.6);
    stick(B, K.chrome, ch, x + dx, y, pz + 0.3, x + dx, y + 1.42, pz + 0.3, 0.03);
    B.put(K.chrome, P.ball(0.06, 8, 6), ch, x + dx, y + 1.46, pz + 0.28, null, flat);
  }
}
function mirrors(b) {
  const g = new THREE.SphereGeometry(0.62, b.lite ? 10 : 20, b.lite ? 6 : 12).toNonIndexed(),
    p = g.attributes.position,
    col = [],
    S = stripes(b).concat(['#ffffff', '#cfe0ea', '#8fa4b8']);
  for (let i = 0; i < p.count; i += 6) {
    const c = new THREE.Color(S[(i / 6) * 7 % S.length | 0]).lerp(new THREE.Color('#ffffff'), 0.35); // prettier-ignore
    for (let k = 0; k < 6 && i + k < p.count; k++) col.push(c.r, c.g, c.b);
  }
  g.computeVertexNormals();
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  b.put(b.K.plain, raw(g), '#ffffff', 0, 0, 0, null, { edge: 0, own: true });
  b.put(b.K.chrome, P.cyl(0.12, 0.12, 0.2, 10), chrome(b), 0, 0.66, 0, null, flat);
}
/* The bridge: a floor, a ring of dials nobody reads, and in the middle all the stars there are, turning. Overhead only glass, held by twelve ribs */
function bridge(B, G) {
  const { K, C } = B,
    ch = chrome(B),
    S = stripes(B),
    y = BRIDGE,
    R = 4.93 * T0,
    night = mix('#2a2440', C.cloth[0], 0.12);
  round(B, K.plain, tone(night, 1.25), R, 0, [[-4.5 * T0, -2.5 * T0, -1.5 * T0, -1.5 * T0]], y, 0.2, soft);
  // the dials: a desk along the wall but for the way out, with small lights
  const n = 26;
  for (let i = 1; i < n; i++) {
    const a = (i / n) * TAU,
      put = B.face(Math.sin(a) * (R - 0.12), Math.cos(a) * (R - 0.12), a + Math.PI),
      w = (TAU * R) / n;
    put(K.plain, P.box(w + 0.03, 0.8, 0.3), cream2(C), 0, y + 0.4, 0, null, soft);
    put(K.chrome, P.box(w + 0.03, 0.06, 0.42), ch, 0, y + 0.83, 0.03, { rx: 0.3 }, flat);
    if (!B.lite) for (let j = 0; j < 3; j++) put(K.glow, raw(new THREE.CircleGeometry(0.05 + 0.03 * ((i * j) % 3), 10)), [C.light, S[0], S[1], S[2]][(i + j) % 4], (j - 1) * w * 0.3, y + 0.55, 0.155, null, flat); // prettier-ignore
  }
  // the ribs of the glass
  const m = B.lite ? 8 : 12,
    H = 6.2,
    at = (a, t) => [Math.sin(a) * R * Math.cos(t), y + 1.6 + H * Math.sin(t) * 0.82, Math.cos(a) * R * Math.cos(t)];
  for (let i = 0; i < m; i++) {
    const a = ((i + 0.5) / m) * TAU;
    stick(B, K.chrome, ch, Math.sin(a) * R, y + 0.8, Math.cos(a) * R, Math.sin(a) * R, y + 1.62, Math.cos(a) * R, 0.12);
    for (let j = 0; j < 6; j++) stick(B, K.chrome, ch, ...at(a, (j / 6) * 1.45), ...at(a, ((j + 1) / 6) * 1.45), 0.1);
  }
  for (const t of [0, 0.55, 1.45]) hoop(B, K.chrome, ch, R * Math.cos(t), y + 1.6 + H * Math.sin(t) * 0.82, t ? 0.06 : 0.11);
  for (const s of [-1, 1]) slabOf(B, K.chrome, ch, [s * 0.68, y, R - 0.2], [s * 0.86, y + 2.35, R + 0.12], soft);
  slabOf(B, K.chrome, ch, [-0.86, y + 2.35, R - 0.2], [0.86, y + 2.55, R + 0.12], soft);
  // rails about the head of the stair
  const o = rail(B),
    x = (v) => (v - 10.5) * T0;
  banister(B, [x(6.2), y, x(9.05)], [x(9), y, x(9.05)], o);
  banister(B, [x(6.3), y, x(7.95)], [x(9), y, x(7.95)], o);
  // the stars
  B.put(K.chrome, loft([{ y: 0.72, r: 0.55 }, { y: 0.6, r: 0.62 }, { y: 0.1, r: 0.3 }, { y: 0, r: 0.6 }], { seg: 16, top: true }), ch, 0, y, 0, null, soft); // prettier-ignore
  B.put(
    K.glow,
    raw(new THREE.CircleGeometry(0.46, 20)).rotateX(-Math.PI / 2),
    mix(C.light, '#8fd0ff', 0.5),
    0,
    y + 0.735,
    0,
    null,
    flat,
  );
  G.turning.push({
    at: [0, y + 2.1, 0],
    axis: 'y',
    speed: 0.12,
    make(b) {
      let q = 91;
      const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < (b.lite ? 24 : 70); i++) {
        const a = i * 2.39996,
          d = 0.25 + 1.35 * Math.sqrt(r()),
          h = (r() - 0.5) * 1.1 * (1.7 - d);
        b.put(b.K.glow, new THREE.OctahedronGeometry(0.02 + 0.035 * r() ** 2), i % 5 ? '#fff6dc' : S[i % 3], Math.sin(a) * d, h, Math.cos(a) * d, null, flat); // prettier-ignore
      }
      b.put(b.K.glow, P.ball(0.11, 10, 8), C.light, 0, 0, 0, null, flat);
      for (const d of [0.7, 1.15, 1.6]) b.put(b.K.chrome, raw(new THREE.TorusGeometry(d, 0.008, 4, 40)).rotateX(Math.PI / 2 + 0.1 * d), ch, 0, 0, 0, null, flat); // prettier-ignore
      // (and the one that is this)
      b.put(b.K.chrome, raw(new THREE.TorusGeometry(0.09, 0.012, 5, 16)), b.C.cloth[0], 0.96, 0.05, 0.62, null, flat);
      b.put(b.K.glow, P.ball(0.045, 8, 6), '#8fd07a', 0.96, 0.05, 0.62, null, flat);
    },
  });
  // what one sees of the ship from up here: the disc round about, and the great one below it
  round(B, K.chrome, ch, 7.95 * T0, R + 0.2, [], y - 0.02, 0.1, soft);
  turned(B, K.chrome, ch, BACK, null, false, soft);
}
const cream2 = (C) => mix(C.wall, '#fff4e0', 0.5);

/* The ramp, which both who is under the ship and who is in it can see */
function shaft(B) {
  const { K, C } = B,
    ch = chrome(B),
    S = stripes(B),
    w = 3 * T0;
  broad(B, {
    k: K.chrome,
    c: mix(ch, '#8a90a0', 0.35),
    x: 0,
    w: w - 0.1,
    y0: 0,
    z0: 8.5 * T0,
    y1: HOLD,
    z1: 1.5 * T0,
    rise: 0.19,
  });
  slabOf(B, K.chrome, ch, [RAMP[0], HOLD, RAMP[1]], [RAMP[2], HOLD - 0.25, 1.5 * T0], soft);
  const lean = Math.atan2(HOLD, 7 * T0),
    len = Math.hypot(HOLD, 7 * T0);
  for (const s of [-1, 1]) {
    B.put(K.chrome, P.box(0.14, 0.42, len), ch, s * (w / 2), HOLD / 2 + 0.05, 5 * T0, { rx: lean }, soft);
    B.put(K.glow, P.box(0.05, 0.07, len), C.light, s * (w / 2 - 0.09), HOLD / 2 + 0.2, 5 * T0, { rx: lean }, flat);
    banister(B, [s * (w / 2), 0.05, 8.5 * T0], [s * (w / 2), HOLD, 1.5 * T0], rail(B));
    // the two arms it is let down by
    stick(B, K.chrome, ch, s * (w / 2 + 0.12), 1.2, 6.9 * T0, s * (w / 2 + 0.5), 4.3, 5.4 * T0, 0.14, 8);
  }
  // stripes up the middle of the underside, which one sees as one comes to it from behind
  S.forEach((c, i) =>
    B.put(K.plain, P.box(0.3, 0.03, len * 0.9), c, (i - 1) * 0.42, HOLD / 2 - 0.3, 5 * T0 - 0.2, { rx: lean }, flat),
  );
}

/* ---------- outside ---------- */
function outside(B, G) {
  const { K, C } = B,
    { X, Z } = G,
    ch = chrome(B),
    rf = B.skin.roofing(B),
    S = stripes(B),
    up = SILL;
  const at = (l) => l.map(([y, r]) => [y + up, r]);
  // ---- the ground under it: a round of stone with a star let into it, and a low ring of lamps with a gap where one goes in
  slabs(G, G.at('under'), (x0, y0, x1, y1, top, t) => top < 1 && slabBox(B, G, K.pave, mix(B.L.stone, C.wall, 0.35), {})(x0, y0, x1, y1, SILL + 0.02, t), { t: 0.2, under: 0.6 }); // prettier-ignore
  B.put(K.plain, raw(new THREE.ShapeGeometry(new THREE.Shape(starPts(5.2, 5, 0.42).map(([a, b]) => new THREE.Vector2(a, b))))).rotateX(-Math.PI / 2), mix(C.cloth[1], B.L.stone, 0.35), 0, SILL + 0.035, -4.6, null, flat); // prettier-ignore
  const n = B.lite ? 16 : 32;
  for (let i = 1; i < n; i++) {
    const a = (i / n) * TAU,
      b = ((i + 1) / n) * TAU,
      r = 9.75 * T0,
      [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
    B.put(K.chrome, P.cyl(0.07, 0.09, 0.8, 8), ch, x, SILL + 0.4, z, null, flat);
    if (i % 2) B.put(K.glow, P.ball(0.13, 8, 6), i % 4 === 1 ? C.light : S[(i >> 2) % 3], x, SILL + 0.9, z, null, flat);
    if (i < n - 1) stick(B, K.chrome, ch, x, SILL + 0.62, z, Math.sin(b) * r, SILL + 0.62, Math.cos(b) * r, 0.06, 6);
  }
  // the gate: two posts and a sun over them
  for (const s of [-1, 1]) stick(B, K.chrome, ch, s * 1.3, 0, B.d / 2 - 0.4, s * 1.3, 2.7, B.d / 2 - 0.4, 0.2, 10);
  const gate = B.face(0, B.d / 2 - 0.4, 0);
  S.forEach((c, i) => gate(K.plain, raw(new THREE.ExtrudeGeometry(sun(1.42 - i * 0.2, 0.18), { depth: 0.1, bevelEnabled: false, curveSegments: 14 })), c, 0, 2.7, -0.05, null, flat)); // prettier-ignore
  gate(K.chrome, slab(starPts(0.62, 5, 0.42), 0.14), C.cloth[1], 0, 3.05, 0.08, null, soft);
  // ---- its legs, four of them, splayed
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [x, z] = [sx * 6 * T0, sz * 6 * T0];
      B.skin.leg(B, { x, z, x1: x * 0.92, z1: z * 0.92, y0: 0, y1: 5.0, r: 0.38 });
      B.put(K.chrome, loft([{ y: 0.5, r: 0.5 }, { y: 0.16, r: 1.0 }, { y: 0, r: 1.05 }], { seg: 16, top: true }), ch, x, 0, z, null, soft); // prettier-ignore
    }
  // ---- the great disc, open where the ramp goes up
  turned(B, K.chrome, mix(ch, C.roof, 0.3), at(BELLY), RAMP, false, soft);
  turned(B, rf.k, rf.c, at(BACK), null, false, Object.assign({}, rf.o, { edge: 0 }));
  hoop(B, K.plain, C.cloth[0], HULL - 0.02, 6.1 + up, 0.3, { ink: 0.6 });
  S.forEach((c, i) => turned(B, K.plain, c, at([[7.95 - i * 0.32 + 0.12, 11.37 + i * 0.47], [7.75 - i * 0.32 + 0.12, 11.66 + i * 0.47]]), null, false, flat)); // prettier-ignore
  const m = B.lite ? 14 : 40;
  for (let i = 0; i < m; i++) {
    const a = (i / m) * TAU;
    B.put(K.glow, P.ball(0.2, 8, 6), i % 2 ? C.light : C.cloth[1], Math.sin(a) * (HULL + 0.22), 6.1 + up, Math.cos(a) * (HULL + 0.22), null, flat); // prettier-ignore
  }
  // rings of lights in its belly
  for (const [r, y, q] of [[9.3, 4.05, 24], [6.2, 3.82, 16], [3.3, 3.78, 9]]) // prettier-ignore
    for (let i = 0; i < (B.lite ? q / 2 : q); i++) {
      const a = (i / (B.lite ? q / 2 : q)) * TAU,
        [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
      if (Math.abs(x) < 2.3 && z > 0.3) continue;
      B.put(K.glow, raw(P.cyl(0.2, 0.2, 0.05, 12)), [C.light, S[0], C.light, S[1]][i % 4], x, y + up - 0.02, z, null, flat);
      if (r > 9 && i % 6 === 0) B.light(x, y + up - 0.3, z);
    }
  for (const r of [10.0, 5.0]) hoop(B, K.chrome, ch, r, (r > 9 ? 4.25 : 3.78) + up, 0.12);
  if (RAMP) for (const s of [-1, 1]) slabOf(B, K.chrome, ch, [s * (RAMP[2] + 0.02), 3.7 + up, RAMP[1]], [s * (RAMP[2] + 0.16), HOLD + up - 0.05, 6.2 * T0], soft); // prettier-ignore
  // (and on, out to where the belly has risen to the foot of it)
  for (const s of [-1, 1]) B.put(K.chrome, P.box(0.16, 0.75, 3.6), ch, s * (RAMP[2] + 0.09), 4.3 + up, 9.6, { rx: -0.26 }, soft);
  slabOf(B, K.chrome, ch, [RAMP[0] - 0.16, 4.35 + up, RAMP[3]], [RAMP[2] + 0.16, 5.1 + up, RAMP[3] + 0.25], soft);
  // ---- the ring, the upper deck and the bridge
  B.skin.dome(B, { x: 0, z: 0, y: 12.55 + up, r: 8.55, h: 0.3, drum: 2.75 });
  const deck = BRIDGE + up,
    R = 7.95 * T0;
  round(B, K.chrome, mix(ch, '#8a90a0', 0.25), R, 4.9 * T0, [], deck, 0.14, soft);
  turned(B, rf.k, rf.c, [[deck, R], [deck - 0.25, R + 0.18], [deck - 0.55, R - 0.2], [deck - 1.0, 8.3]], null, false, soft); // prettier-ignore
  for (const r of [6.3 * T0, 7.0 * T0]) round(B, K.plain, S[r > 8.5 ? 0 : 1], r + 0.11, r - 0.11, [], deck + 0.012, 0.02, flat);
  bend(B, 7.75 * T0, deck, 0, TAU, S[1]);
  for (let i = 0; i < (B.lite ? 12 : 30); i++) {
    const a = (i / (B.lite ? 12 : 30)) * TAU;
    B.put(K.glow, P.ball(0.12, 8, 6), i % 3 ? C.light : S[0], Math.sin(a) * (R + 0.2), deck - 0.25, Math.cos(a) * (R + 0.2), null, flat); // prettier-ignore
  }
  B.skin.dome(B, { x: 0, z: 0, y: deck + 1.6, r: 5.1 * T0, h: 5.1, drum: 1.6 });
  const put = B.face(0, 5.1 * T0 * 0.95, 0);
  put(K.plain, P.box(1.15, 2.2, 0.1), '#2a2436', 0, deck + 1.1, 0.04, null, flat);
  for (const s of [-1, 1]) put(K.chrome, P.box(0.2, 2.35, 0.3), ch, s * 0.68, deck + 1.17, 0.05, null, soft);
  put(K.chrome, P.box(1.56, 0.2, 0.3), ch, 0, deck + 2.4, 0.05, null, soft);
  const top = deck + 6.7;
  B.skin.finial(B, 0, top, 0, 2.4);
  // ---- fins, that stand on the shoulders of the great disc and lean out over it
  for (const s of [-1, 1])
    B.skin.fin(B, { x: s * 9.9, z: -1.2, ry: s > 0 ? 0 : Math.PI, y: 8.4 + up, w: 5.2, h: 14, swept: true });
  B.skin.fin(B, { x: 0, z: -10.1, ry: Math.PI / 2, y: 8.2 + up, w: 5.8, h: 18.5, swept: true });
  crown(B, 0, top - 1.2, 0.3, 2.6, 3);
  for (const s of [-1, 1]) perch(B, s * 8, 8.9 + up, 5);
  void X, void Z;
  return top + 6;
}
// a half ring, r to its outer edge and w wide
function sun(r, w) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI, false);
  s.absarc(0, 0, r - w, Math.PI, 0, true);
  return s;
}
export { outside, shaft, within };
