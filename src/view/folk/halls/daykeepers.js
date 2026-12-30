/* The daykeepers' great building (commission 17): the stair into the sky, and inside it the older one it was built round, whole and still painted, as they
   build. Below is a low hall with all twenty days on its walls; beyond the pillars the stone opens in steps over the old temple, and a stair winds up out of
   that into one of the two houses at the top, where the fire is. The plan is content/halls.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { loft, sculpt } from '../../shape.js';
import { slab } from '../cut.js';
import { mix, tone } from '../colour.js';
import { flat as teeth, paint, pale, plumes, ring, second, serpent } from '../daykeepers.js';
import { stage } from '../flight.js';
import { glyph } from '../glyph.js';
import { SILL, broad, paneOf, prism, slabBox, slabOf, slabs, soft, stairs, wallOf } from './kit.js';

const flat = { edge: 0, ink: 0 };
const TAU = Math.PI * 2;
// the two houses at the top: the tiles they stand on [x0, x1, y0, y1], and the column of the plan their door is in
const HOUSES = [{ x0: 5, x1: 9, door: 7 }, { x0: 12, x1: 16, door: 13 }]; // prettier-ignore
const LOW = 3.05; // the ceiling of the hall
const discs = (B, put, len, y, h, c, dot, u) => {
  // discs in a row on a band, from u on along a wall
  put(B.K.plain, P.box(len, h, 0.05), c, u + len / 2, y, 0.02, null, flat);
  const n = Math.max(2, Math.round(len / (h * (B.lite ? 4 : 2.2))));
  for (let i = 0; i < n; i++) {
    const x = u + ((i + 0.5) * len) / n;
    put(B.K.plain, ring(h * 0.34, 0.04), dot, x, y, 0.05, null, flat);
    if (!B.lite) put(B.K.plain, ring(h * 0.15, 0.05), c, x, y, 0.055, null, flat);
  }
};
// a bowl of fire on a stepped foot
function bowl(B, x, y, z, s) {
  const { K } = B;
  B.put(K.stone, P.box(0.7 * s, 0.4 * s, 0.7 * s), B.L.stone, x, y + 0.2 * s, z, null, soft);
  B.put(
    K.stone,
    loft(
      [
        { y: 0.95, r: 0.5 },
        { y: 0.8, r: 0.46 },
        { y: 0.4, r: 0.18 },
      ],
      { seg: 12, top: true },
    ),
    pale(B),
    x,
    y,
    z,
    { s },
    soft,
  );
  for (const [a, b, h] of [[0, 0, 0.62], [0.17, 0.07, 0.42], [-0.15, -0.09, 0.46]]) // prettier-ignore
    B.put(K.glow, P.cone(0.15 * s, h * s, 6), B.C.light, x + a * s, y + (0.88 + h / 2) * s, z + b * s, null, flat);
  B.light(x, y + 1.35 * s, z);
}
// a square pillar in painted courses, with a day cut in it
function pillar(B, x, z, h, i, w) {
  const { K } = B,
    c = [paint(B), second(B)][i % 2];
  B.put(K.stone, P.box(w, h, w), pale(B), x, h / 2, z, null, { uv: 1.8, edge: 0.5 });
  B.put(K.plain, P.box(w + 0.16, 0.34, w + 0.16), c, x, 0.17, z, null, soft);
  B.put(K.plain, P.box(w + 0.22, 0.26, w + 0.22), c, x, h - 0.13, z, null, soft);
  B.put(K.plain, P.box(w + 0.03, 0.12, w + 0.03), second(B), x, h - 0.42, z, null, flat);
  if (B.lite) return;
  for (let j = 0; j < 4; j++) {
    const put = B.face(x + Math.sin((j * Math.PI) / 2) * (w / 2), z + Math.cos((j * Math.PI) / 2) * (w / 2), (j * Math.PI) / 2);
    put(K.plain, P.box(w * 0.86, w * 0.86, 0.03), c, 0, 1.62, 0.01, null, flat);
    glyph(put, K.plain, pale(B), i * 3 + j, 0, 1.62, 0.02, w * 0.72, flat);
  }
}

/* ---------- inside ---------- */
function within(B, G) {
  const { K, L } = B,
    { X, Z } = G,
    L0 = G.floors[0],
    wall = pale(B),
    red = paint(B),
    blue = second(B),
    beams = [];
  K.wall.cur = 'plaster:0';
  // the floor of the hall, polished red; of the high room, stone
  slabs(G, L0, (x0, y0, x1, y1, top, t, zone) => {
    if (top > 1) return;
    slabBox(B, G, K.pave, zone === 'hall' ? mix(red, L.stone, 0.42) : mix(L.stone, '#f0e2c8', 0.5), {})(x0, y0, x1, y1, top, t);
  }, { t: 0.12, zone: (x, y) => (y > 13 ? 'hall' : 'high') }); // prettier-ignore
  // ---- the low hall
  const a = X(0.86), b = X(20.14), n = Z(14.95), s = Z(20.14); // prettier-ignore
  const face = (p, q, holes) => {
    const put = wallOf(B, K.wall, wall, p, q, 0, LOW + 0.1, holes, { t: 0.7 });
    return put;
  };
  const south = face([b, s], [a, s], [{ u: b - X(10.5), y: 0, w: 1.25, h: 2.4, as: 'flat' }]),
    west = face([a, s], [a, n], []),
    east = face([b, n], [b, s], []),
    nw = face([a, n], [X(7), n], []),
    ne = face([X(14), n], [b, n], []);
  slabOf(B, K.vault, mix(wall, '#c8a070', 0.35), [a - 0.2, LOW + 0.3, n - 1.6], [b + 0.2, LOW, s + 0.2], flat);
  for (let i = 0; i < 9; i++) slabOf(B, K.wood, tone(L.wood, 0.85), [a, LOW, n + 0.35 + i * 0.77], [b, LOW - 0.16, n + 0.53 + i * 0.77], { uv: 1.6 }); // prettier-ignore
  // twenty days on the walls, in the order they come: round from the left of the door to the right of it
  const days = [];
  const runs = [[south, b - X(10.5) + 1.1, south.len], [west, 0, west.len], [nw, 0, nw.len], [ne, 0, ne.len], [east, 0, east.len], [south, 0, b - X(10.5) - 1.1]]; // prettier-ignore
  const full = runs.reduce((t, [, p, q]) => t + q - p, 0);
  for (const [put, p, q] of runs) {
    put(K.plain, P.box(q - p, 0.85, 0.05), red, (p + q) / 2, 0.425, 0.02, null, flat);
    put(K.plain, P.box(q - p, 0.09, 0.07), blue, (p + q) / 2, 0.9, 0.03, null, flat);
    discs(B, put, q - p, LOW - 0.24, 0.34, red, wall, p);
    const m = Math.max(1, Math.round(((q - p) / full) * 20));
    for (let i = 0; i < m && days.length < 20; i++) days.push([put, p + ((i + 0.5) * (q - p)) / m]);
  }
  days.forEach(([put, u], i) => {
    const c = i % 2 ? blue : red;
    put(K.plain, P.box(1.16, 1.16, 0.05), c, u, 1.78, 0.02, null, flat);
    put(K.plain, P.box(1.0, 1.0, 0.05), wall, u, 1.78, 0.03, null, flat);
    glyph(put, K.plain, c, i, u, 1.78, 0.05, 0.8, flat);
  });
  L0.terrain.length &&
    [3, 7, 13, 17].forEach((x, i) => [16, 18].forEach((y, j) => pillar(B, X(x + 0.5), Z(y + 0.5), LOW, i * 2 + j, 0.72)));
  for (const x of [8.5, 12.5]) pillar(B, X(x), Z(14.5), LOW + 0.9, Math.round(x), 0.8);
  bowl(B, X(1.7), 0, Z(14.95 + 0.6), 0.8);
  bowl(B, X(19.3), 0, Z(19.4), 0.8);
  bowl(B, X(10.5), 0, Z(15.6), 0.9);
  // the way through into the high room
  const zs = Z(14.05), west2 = X(3.95), east2 = X(17.05), zn = Z(1.95); // prettier-ignore
  const HIGH = 7.5, STEP = 1.05, IN = 0.98 * G.T; // prettier-ignore
  for (const s2 of [-1, 1]) slabOf(B, K.wall, red, [X(10.5) + s2 * 3.5 * G.T, 0, n + 0.02], [X(10.5) + s2 * (3.5 * G.T + 0.35), LOW + 0.9, zs - 0.02], {}); // prettier-ignore
  slabOf(B, K.wall, blue, [X(7) - 0.4, LOW + 0.9, n + 0.03], [X(14) + 0.4, LOW + 0.55, zs - 0.12], {});
  // ---- the high room: walls that step in over one's head until they meet
  // where the sun comes in: one slot over the way through
  const slot = { u: east2 - X(10.5), y: 6.0, w: 1.1, h: 1.1, as: 'flat' },
    S2 = wallOf(B, K.wall, tone(wall, 0.98), [east2, zs], [west2, zs], 0, HIGH, [{ u: east2 - X(10.5), y: 0, w: 7 * G.T, h: LOW + 0.55, as: 'flat' }, slot], { t: 0.9 }), // prettier-ignore
    W2 = wallOf(B, K.wall, wall, [west2, zs], [west2, zn], 0, HIGH, [], {}),
    E2 = wallOf(B, K.wall, wall, [east2, zn], [east2, zs], 0, HIGH, [], {}),
    N2 = wallOf(B, K.wall, wall, [west2, zn], [east2, zn], 0, HIGH, [], {});
  put4([S2, W2, E2, N2], (put, i) => {
    discs(B, put, put.len, HIGH - 0.3, 0.42, red, wall, 0);
    if (i) frets(B, put, put.len, 3.0, i === 3 ? 0 : 1);
    if (i) put(K.plain, P.box(put.len, 0.5, 0.05), red, put.len / 2, 0.25, 0.02, null, flat);
  });
  S2(K.glow, paneOf([[slot.u - 0.55, 6], [slot.u + 0.55, 6], [slot.u + 0.55, 7.1], [slot.u - 0.55, 7.1]]), '#fff2c8', 0, 0, -0.88, null, flat); // prettier-ignore
  beams.push({
    pts: [[-0.6, 5.9], [0.6, 5.9], [0.6, 7.2], [-0.6, 7.2]].map(([u, y]) => S2.world(slot.u + u, y, 0.05)), // prettier-ignore
    c: ['#ffdc90', '#fff4cc'],
    out: S2.out,
    half: [east2, 99],
    floor: 0,
  });
  for (let i = 0; i < 5; i++) {
    // each course over the last: what one sees of it is its foot and its face
    const o = IN * i,
      y = HIGH + STEP * i,
      p = [west2 + o, zn + o * 0.55],
      q = [east2 - o, zs - o],
      p1 = [west2 + o + IN, zn + (i + 1) * IN * 0.55],
      q1 = [east2 - o - IN, zs - o - IN],
      c = i % 2 ? mix(wall, red, 0.42) : mix(wall, blue, 0.3);
    if (q1[1] - p1[1] < 0.5) break;
    const under = (x0, z0, x1, z1) => B.put(K.vault, raw(new THREE.PlaneGeometry(x1 - x0, z1 - z0)).rotateX(Math.PI / 2), wall, (x0 + x1) / 2, y, (z0 + z1) / 2, null, flat); // prettier-ignore
    under(p[0], p[1], q[0], p1[1]);
    under(p[0], q1[1], q[0], q[1]);
    under(p[0], p1[1], p1[0], q1[1]);
    under(q1[0], p1[1], q[0], q1[1]);
    for (const [e, f] of [
      [
        [q1[0], q1[1]],
        [p1[0], q1[1]],
      ],
      [
        [p1[0], q1[1]],
        [p1[0], p1[1]],
      ],
      [
        [p1[0], p1[1]],
        [q1[0], p1[1]],
      ],
      [
        [q1[0], p1[1]],
        [q1[0], q1[1]],
      ],
    ]) {
      // prettier-ignore
      const put = B.face(e[0], e[1], Math.atan2(-(f[1] - e[1]), f[0] - e[0])),
        len = Math.hypot(f[0] - e[0], f[1] - e[1]);
      put(K.vault, raw(new THREE.PlaneGeometry(len, STEP)).translate(len / 2, STEP / 2, 0), c, 0, y, 0, null, flat);
      if (!B.lite) for (let k = 0, m = Math.max(2, Math.round(len / 0.9)); k < m; k++) put(K.vault, raw(new THREE.CircleGeometry(0.24, 12)), wall, ((k + 0.5) * len) / m, y + STEP / 2, 0.03, null, flat); // prettier-ignore
    }
    if (i === 4) B.put(K.vault, raw(new THREE.PlaneGeometry(q1[0] - p1[0], q1[1] - p1[1])).rotateX(Math.PI / 2), mix(red, '#1c1620', 0.35), (p1[0] + q1[0]) / 2, y + STEP, (p1[1] + q1[1]) / 2, null, flat); // prettier-ignore
  }
  older(B, G, { zn, west2, east2 });
  for (const x of [4.7, 16.3]) bowl(B, X(x), 0, Z(11.6), 1.25);
  return { beams };
}
const put4 = (l, f) => l.forEach(f);
// stepped frets all along a wall, climbing toward the old temple
function frets(B, put, len, y, way) {
  const n = Math.max(2, Math.floor(len / (B.lite ? 4.2 : 2.3))),
    u = 0.3;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * len) / n,
      e = way ? (put.out[0] < 0 ? 1 : -1) : i < n / 2 ? 1 : -1,
      c = i % 2 ? second(B) : paint(B);
    for (const [a, b, w, h] of [[-2, 0, 1, 1], [-1, 0.5, 1, 2], [0, 1, 1, 3], [1.5, 2.5, 2, 0.8], [2.1, 1.7, 0.8, 1.2]]) // prettier-ignore
      put(B.K.plain, P.box(w * u, h * u, 0.05), c, x + e * a * u, y + b * u, 0.02, null, flat);
  }
}
/* The older temple: what the first of them built, not so large, and brighter than anything since because no sun has been on it */
function older(B, G, { zn, west2, east2 }) {
  const { K } = B,
    { X, Z } = G,
    T = 4.2,
    // (its paint as it was on the first day)
    teal = mix(second(B), '#1f9aa0', 0.55),
    ochre = mix(B.C.cloth[2 % B.C.cloth.length], '#e8a83a', 0.6),
    red = mix(paint(B), '#c8322a', 0.55),
    white = '#fdf6e6';
  K.wall.cur = 'plaster:0';
  // the body, in two steps, its front leaning back
  const front = (y0, y1, z, c, lean) => {
    for (const [p, q] of [[west2 + 0.02, X(8)], [X(13), east2 - 0.02]]) // prettier-ignore
      B.put(K.wall, raw(slab([[z + lean, y0], [z, y1], [z - 2.4, y1], [z - 2.4, y0]], q - p)).rotateY(-Math.PI / 2), c, (p + q) / 2, 0, 0, null, { uv: 3, edge: 0 }); // prettier-ignore
  };
  front(0, T / 2, Z(9), red, 0.5);
  front(T / 2, T, Z(7), teal, 0.4);
  for (const [z, y, c] of [[Z(9), T / 2, ochre], [Z(7), T, ochre]]) // prettier-ignore
    for (const [p, q] of [
      [west2, X(8) - 0.3],
      [X(13) + 0.3, east2],
    ]) {
      // prettier-ignore
      const put = B.face(p, z + 0.06, 0);
      discs(B, put, q - p, y - 0.3, 0.44, c, white, 0);
      slabOf(B, K.stone, white, [p, y + 0.02, z + 0.16], [q, y - 0.08, z - (y < T ? 2.6 : 0.4)], { uv: 2 });
    }
  broad(B, {
    k: K.stone,
    c: mix(white, B.L.stone, 0.3),
    x: X(10.5),
    w: 5 * G.T,
    y0: 0,
    z0: Z(11),
    y1: T,
    z1: Z(7),
    o: { uv: 2 },
  });
  for (const s of [-1, 1]) {
    // the low walls beside the stair, and a serpent at the foot of each: the oldest thing in the town
    const x = X(10.5) + s * (2.5 * G.T + 0.24);
    B.put(K.wall, raw(slab([[Z(11) + 0.3, 0], [Z(11) + 0.3, 0.5], [Z(7), T + 0.5], [Z(7) - 0.4, T + 0.5], [Z(7) - 0.4, 0]], 0.48)).rotateY(-Math.PI / 2), ochre, x, 0, 0, null, soft); // prettier-ignore
    serpent(B, B.face(x + s * 0.12, Z(11) + 0.35, 0), 0, 0, 0, 0.95);
    B.put(K.stone, P.box(0.7, 0.7, 0.7), white, x, T + 0.75, Z(7) - 0.1, null, soft);
    if (!B.lite) plumes(B, B.face(x, Z(7) - 0.1, 0), 0, T + 1.1, 0, 1.5, 7, 1.2);
  }
  // its terrace
  slabs(G, G.floors[0], (x0, y0, x1, y1, top) => {
    if (top > 1) slabBox(B, G, K.stone, mix(ochre, B.L.stone, 0.45), {})(x0, y0, x1, y1, top, 0.2);
  }, { t: 0.2 }); // prettier-ignore
  // the old house: two thick sides and a back, a painted lintel, and open to the front
  const y1 = T + 2.75,
    z0 = Z(5) - 0.04;
  slabOf(B, K.wall, teal, [X(5), T, z0], [X(8), y1, zn], {});
  for (const s of [-1, 1]) {
    const p = X(10.5) + s * 2.5 * G.T,
      put = B.face(s < 0 ? X(5) : X(13), z0 + 0.01, 0);
    slabOf(B, K.stone, white, [p, T, z0 + 0.12], [p - s * 0.4, y1, z0 - 0.4], {});
    for (const [q, c] of [[0.3, red], [1.3, ochre], [2.3, red]]) slabOf(B, K.plain, c, [p + s * 0.02, T + q, z0 + 0.14], [p - s * 0.42, T + q + 0.24, z0 - 0.42], flat); // prettier-ignore
    if (s < 0) {
      put(K.plain, P.box(2.2, 2.0, 0.05), red, 1.95, T + 1.35, 0.02, null, flat);
      glyph(put, K.plain, white, 16, 1.95, T + 1.35, 0.05, 1.6, flat);
    }
  }
  slabOf(B, K.stone, red, [X(5) - 0.1, y1 + 0.35, z0 + 0.25], [X(16) + 0.1, y1, zn], {});
  discs(B, B.face(X(5), z0 + 0.26, 0), 11 * G.T, y1 + 0.75, 0.62, teal, ochre, 0);
  slabOf(B, K.wall, white, [X(5), y1 + 1.1, z0 + 0.22], [X(16), y1 + 0.35, z0 - 0.5], {});
  if (!B.lite) for (let i = 0; i < 9; i++) plumes(B, B.face(X(5.8) + i * 1.2 * G.T, z0 - 0.1, 0), 0, y1 + 1.1, 0, 0.8, 3, 0.4); // prettier-ignore
  // at the back of it, the great round stone they count by
  const put = B.face(X(10.5), zn + 0.04, 0);
  put(K.wall, P.box(5 * G.T, 2.8, 0.06), red, 0, T + 1.4, 0, null, flat);
  wheel(B, put, 0, T + 1.42, 1.2, white, teal, ochre, red);
  for (const s of [-1, 1]) bowl(B, X(10.5) + s * 2.35, T, zn + 0.75, 0.7);
}
/* The stone of the days: a ring of twenty, rays, and a face with nobody's name */
function wheel(B, put, x, y, r, a, b, c, d) {
  const { K } = B,
    o = (q, z, col) => put(K.stone, raw(new THREE.CylinderGeometry(q, q, 0.14, B.lite ? 16 : 40)).rotateX(Math.PI / 2), col, x, y, z, null, soft); // prettier-ignore
  o(r, 0.1, a), o(r * 0.93, 0.13, b), o(r * 0.7, 0.16, a), o(r * 0.62, 0.18, c), o(r * 0.34, 0.21, d);
  for (let i = 0; i < 20; i++) {
    const t = (i / 20) * TAU;
    if (!B.lite) glyph((k, g, col, u, v, z, turn, opt) => put(k, g, col, u, v, z, null, opt), K.plain, a, i, x + Math.sin(t) * r * 0.815, y + Math.cos(t) * r * 0.815, 0.215, r * 0.17, flat); // prettier-ignore
    if (i % 5 === 0) put(K.plain, raw(P.cone(r * 0.14, r * 0.36, 4)).scale(1, 1, 0.3), d, x + Math.sin(t) * r * 0.5, y + Math.cos(t) * r * 0.5, 0.26, { rz: -t }, flat); // prettier-ignore
  }
  for (const s of [-1, 1]) put(K.plain, ring(r * 0.07, 0.05), a, x + s * r * 0.13, y + r * 0.06, 0.29, null, flat);
  put(K.plain, P.box(r * 0.22, r * 0.05, 0.05), a, x, y - r * 0.12, 0.29, null, flat);
}
/* The stair that winds up through the stone, from the old house to the new: narrow, and dark but for lamps in the wall */
function shaft(B, G) {
  const { K } = B,
    { X, Z } = G,
    c = mix(pale(B), '#c8a070', 0.3),
    y0 = 4.2,
    top = G.at('top').y + 10.4;
  K.wall.cur = 'plaster:0';
  const door = (u, y) => ({ u, y, w: 1.0, h: 2.25, as: 'trap' }),
    a = X(13.02), b = X(15.98), n = Z(2.02), s = Z(4.98); // prettier-ignore
  const out = mix(second(B), '#1f9aa0', 0.55);
  wallOf(B, K.wall, c, [a, n], [b, n], y0, top - 0.3, [], {});
  wallOf(B, K.wall, c, [b, n], [b, s], y0, top - 0.3, [], { t: 0.06, back: out });
  wallOf(B, K.wall, c, [b, s], [a, s], y0, top - 0.3, [], { t: 0.06, back: out });
  wallOf(B, K.wall, c, [a, s], [a, n], y0, top - 0.3, [door(s - Z(4.5), y0)], { t: 0.4, back: out });
  for (const L of G.list) if (L.stair) stairs(G, L, (pts, y, i) => B.put(K.stone, prism(pts, y - 0.34, y), i % 2 ? c : tone(c, 0.93), 0, 0, 0, null, soft)); // prettier-ignore
  // the post it winds about, painted with a serpent that goes up with you
  slabOf(B, K.wall, mix(paint(B), '#c8322a', 0.3), [X(14.04), y0, Z(3.04)], [X(14.96), top + 0.9, Z(3.96)], {});
  for (let i = 0; i < (B.lite ? 12 : 30); i++) {
    const t = i / (B.lite ? 12 : 30),
      j = Math.floor(t * 8) % 4,
      u = ((t * 8) % 1) - 0.5,
      put = B.face(X(14.5) + Math.sin((j * Math.PI) / 2) * 0.6, Z(3.5) + Math.cos((j * Math.PI) / 2) * 0.6, (j * Math.PI) / 2);
    put(K.plain, P.box(0.3, 0.3, 0.05), i % 2 ? pale(B) : second(B), u, y0 + 1.7 + t * (top - y0 - 1.6), 0.01, { rz: 0.6 }, flat); // prettier-ignore
  }
  for (const [x, y, z] of [
    [15.8, 7.2, 3.4],
    [14.4, 10.2, 2.2],
    [13.2, 12.4, 2.4],
  ]) {
    // prettier-ignore
    B.put(K.glow, sculpt(7, 5, (p, q, r) => [p * 0.12, q * 0.2, r * 0.12]), B.C.light, X(x), y, Z(z), null, flat);
    B.light(X(x), y, Z(z));
  }
}

/* ---------- outside ---------- */
function outside(B, G) {
  const { K, w, d, H0 } = B,
    { X, Z } = G,
    L = G.at('top'),
    up = SILL + L.y, // the roof of the hall
    h = 2.6;
  B.mass({ y: 0, w, h: H0, d, ground: true, great: true });
  slabOf(B, K.stone, pale(B), [-w / 2 - 0.1, H0, -d / 2 - 0.1], [w / 2 + 0.1, up, d / 2 + 0.1], { uv: 2.4 });
  // teeth along the edge of it, but in front of the stair
  teeth(B, { x: 0, z: 0, y: up - 0.05, w: w - 0.2, d: d - 0.2, gap: [X(6.6), X(14.4)] });
  // four stages, one on another, each with a painted band under its edge. What is behind falls straight
  const back = Z(1),
    fronts = [17, 14, 11, 8];
  fronts.forEach((f, i) => {
    const x0 = X(i + 2),
      x1 = X(19 - i),
      z1 = Z(f),
      y = up + i * h,
      wide = x1 - x0,
      deep = z1 - back;
    stage(B, { y, h: h - 0.46, w0: wide + 0.5, d0: deep + 0.25, z0: (z1 + back) / 2 + 0.12, w1: wide - 0.1, d1: deep, z1: (z1 + back) / 2, x: (x0 + x1) / 2 }); // prettier-ignore
    B.mass({ x: 0, z: (z1 + back) / 2, y: y + h - 0.6, w: wide, h: 0.56, d: deep, band: true, bare: true });
    slabOf(B, K.stone, pale(B), [x0 - 0.08, y + h, back - 0.08], [x1 + 0.08, y + h - 0.12, z1 + 0.08], { uv: 2.4 });
  });
  // the double stair, with a landing at each stage, and its low walls
  const tread = B.skin.tread ? B.skin.tread(B) : { k: K.stone, c: B.L.stone, o: {} },
    foot = [19, 16, 13, 10],
    head = [17, 14, 11, 8],
    side = B.skin.wall(B, {});
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) broad(B, { k: tread.k, c: tread.c, o: tread.o, x: X(10.5) + s * 2 * G.T, w: 3 * G.T, y0: up + i * h, z0: Z(foot[i]), y1: up + (i + 1) * h, z1: Z(head[i]) }); // prettier-ignore
    for (const x of [X(6.8), X(10.5), X(14.2)]) {
      const z0 = Z(foot[i]) + 0.18,
        z1 = Z(head[i]) - 0.1,
        y = up + i * h,
        t = x === X(10.5) ? G.T * 0.98 : 0.46;
      B.put(side.k, raw(slab([[z0, y], [z0, y + 0.42], [z1, y + h + 0.42], [z1 - 0.35, y + h + 0.42], [z1 - 0.35, y]], t)).rotateY(-Math.PI / 2), side.c, x, 0, 0, null, side.o); // prettier-ignore
      if (!i && B.skin.newel) B.skin.newel(B, B.face(x, z0 + 0.1, 0), y, x === X(10.5) ? 0.8 : 0.62, true);
      else B.put(K.stone, P.box(t + 0.14, 0.5, 0.5), pale(B), x, y + h + 0.3, z1 - 0.12, null, soft);
      if (!B.lite && x === X(10.5)) for (let j = 0; j < 3; j++) B.put(K.plain, ring(0.34, 0.1), j % 2 ? second(B) : paint(B), x, y + h * (0.25 + j * 0.27) + 0.62, z0 + (z1 - z0) * (0.25 + j * 0.27), { rx: -0.79 }, flat); // prettier-ignore
    }
  }
  const top = up + 4 * h;
  // the two houses at the top: walls one goes in between, a bench within, and a crest as tall again
  let peak = 0;
  HOUSES.forEach((q, i) => (peak = house(B, G, q, i, top)));
  // the edge at the back, where there is no stair
  for (let i = 0; i < 4; i++) slabOf(B, side.k, side.c, [X(i + 2), up + (i + 1) * h - 0.1, back - 0.12], [X(19 - i), up + (i + 1) * h + 0.75, back + 0.12], { uv: 3 }); // prettier-ignore
  for (const s of [-1, 1]) B.skin.finial(B, X(10.5) + s * 4.9 * G.T, top, Z(7.4), 1.35);
  // the fire that is never let out
  B.skin.lamp(B, X(10.5), Z(6.5), top);
  B.smoke(X(10.5), top + 2.6, Z(6.5));
  return peak;
}
function house(B, G, q, i, y) {
  const { K } = B,
    { X, Z } = G,
    wall = B.C.id === 'chalk' ? B.C.wall : mix(B.C.wall, B.C.cloth[i ? 0 : 2 % B.C.cloth.length], 0.72),
    x0 = X(q.x0) + 0.1,
    x1 = X(q.x1) - 0.1,
    zn = Z(2) + 0.1,
    zs = Z(6) - 0.1,
    h = 2.9,
    t = 0.5,
    red = paint(B);
  K.wall.cur = 'plaster:0';
  const door = { u: X(q.door + 0.5) - x0, y, w: 1.12, h: 2.2, as: 'trap' },
    f = wallOf(B, K.wall, wall, [x0, zs], [x1, zs], y, y + h, [door], { t, back: true });
  wallOf(B, K.wall, wall, [x1, zs], [x1, zn], y, y + h, [], { t, back: true });
  wallOf(B, K.wall, wall, [x1, zn], [x0, zn], y, y + h, [], { t, back: true });
  wallOf(B, K.wall, wall, [x0, zn], [x0, zs], y, y + h, [], { t, back: true });
  // (its doorposts, and the day over it)
  for (const s of [-1, 1]) f(K.stone, P.box(0.3, 2.35, 0.3), pale(B), door.u + s * 0.72, y + 1.17, 0.05, null, soft);
  f(K.wood, P.box(2.1, 0.24, 0.4), B.L.wood, door.u, y + 2.42, 0.08, null, soft);
  for (const [p, z, ry, len] of [
    [(x0 + x1) / 2, zs, 0, x1 - x0],
    [(x0 + x1) / 2, zn, Math.PI, x1 - x0],
    [x1, (zn + zs) / 2, Math.PI / 2, zs - zn],
    [x0, (zn + zs) / 2, -Math.PI / 2, zs - zn],
  ]) {
    // prettier-ignore
    const put = B.face(p, z, ry);
    if (ry) put(K.plain, P.box(len, 0.62, 0.05), red, 0, y + 0.31, 0.02, null, flat);
    discs(B, put, len, y + h - 0.12, 0.4, red, pale(B), -len / 2);
  }
  slabOf(B, K.stone, pale(B), [x0 - 0.22, y + h, zn - 0.22], [x1 + 0.22, y + h + 0.24, zs + 0.22], { uv: 2.4 });
  slabOf(B, K.vault, mix(wall, '#c8a070', 0.4), [x0, y + h - 0.02, zn], [x1, y + h - 0.06, zs], flat);
  // the crest
  const c0 = y + h + 0.24,
    zm = (zn + zs) / 2 - 0.3;
  B.mass({ x: (x0 + x1) / 2, z: zm, y: c0, w: x1 - x0 - 0.3, h: 3.2, d: 1.9, bare: true, crest: true });
  teeth(B, { x: (x0 + x1) / 2, z: zm, y: c0 + 3.2, w: x1 - x0 - 0.3, d: 1.9, sides: 'fb' });
  if (!B.lite) plumes(B, B.face((x0 + x1) / 2, zm + 0.98, 0), 0, c0 + 1.35, 0.05, 1.7, 9, 1.35);
  B.put(K.plain, ring(0.62, 0.16, 20), B.C.metal, (x0 + x1) / 2, c0 + 1.4, zm + 1.06, null, soft);
  if (!i) {
    // in the one without a stair, the great drum
    B.put(K.wood, loft([{ y: 1.25, r: 0.52 }, { y: 1.1, r: 0.55 }, { y: 0.5, r: 0.42 }, { y: 0, r: 0.5 }], { seg: 14, top: true }), mix(B.L.wood, red, 0.4), X(7.4), y, Z(3.5), null, soft); // prettier-ignore
    B.put(K.plain, ring(0.5, 0.05, 16), '#f4e6c8', X(7.4), y + 1.27, Z(3.5), { rx: -Math.PI / 2 }, flat);
  }
  B.put(K.glow, raw(P.ball(0.12, 8, 6)), B.C.light, X(q.door + 0.5) + (i ? 1.0 : -1.0), y + 2.1, zn + t + 0.2, null, flat);
  B.light(X(q.door + 0.5), y + 2.1, zs + 0.5);
  return c0 + 4;
}
export { outside, shaft, within };
