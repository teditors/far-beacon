/* The finders' heap (commission 17): everything good that ever came in, one thing on another about a ship's mast. At the bottom it is sorted by colour, right round
   the room; over that a table goes all the way round; then a room whose corners were the best corners of other peoples' houses; a boat, keel up; and at the top a
   nest of oars and ladders. The stair is old doors. The plan is content/halls.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { grid, loft, sculpt, tube } from '../../shape.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { slab, starPts } from '../cut.js';
import { board, bright, chair, chairs, door, flags, from, relic, rust } from '../finders.js';
import { stick } from '../stick.js';
import { SILL, banister, edges, outline, paneOf, prism, slabBox, slabOf, slabs, soft, stairs, wallOf } from './kit.js';

const TAU = Math.PI * 2;
const flat = { edge: 0, ink: 0 };
const T0 = 35 / 27;
const seeded = (n) => {
  let a = n * 7919 + 13;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
};
const HOLE = 1.5 * T0; // half the well the stair goes up by
const UP = { table: 4.4, best: 8.8, boat: 13, keel: 17.6, nest: 24 };
const HULL = { l: 17.4, d: 9.9, h: 4.45 };

/* The windows, each as another people makes them, none beside its own kind: c along the wall from its middle, y over the floor */
const SHAPES = ['flat', 'circle', 'trap', 'point', 'round', 'eye'];
const windowsOf = (n, half, i0, gap) =>
  Array.from({ length: n }, (_, i) => {
    const as = SHAPES[(i + i0) % SHAPES.length],
      c = ((i + 0.5) / n - 0.5) * 2 * half;
    if (gap && Math.abs(c) < gap) return null;
    const w = { flat: 1.3, circle: 1.5, trap: 1.35, point: 1.15, round: 1.3, eye: 1.6 }[as],
      h = { flat: 1.7, circle: 1.5, trap: 1.7, point: 2.3, round: 1.9, eye: 1.25 }[as];
    return { c, y: as === 'point' ? 0.8 : 1.05, w, h, as, i: i + i0 };
  }).filter(Boolean);
/* The four walls of a room half wide each way, y0 to y1, seen from within or from without; lights: the openings of each, south first and round by the east; gate: a door in the south one */
function walls(B, o) {
  const { K } = B,
    q = o.half,
    qz = o.deep || q, // (how far to the front and the back, if it is not square)
    S = [[[-q, qz], [q, qz]], [[q, qz], [q, -qz]], [[q, -qz], [-q, -qz]], [[-q, -qz], [-q, qz]]]; // prettier-ignore
  S.forEach(([a, b], i) => {
    if (o.inside) [a, b] = [b, a];
    const list = o.lights[i].map((w) => Object.assign({}, w, { u: (i % 2 ? qz : q) + (o.inside ? -w.c : w.c), y: o.y0 + w.y }));
    if (o.gate && i === 0) list.push({ u: q, y: o.y0, w: 1.2, h: 2.3, as: 'round', i: 2 });
    const c = o.inside ? tone(mix(bright(B, i + o.k), '#f4e6c8', 0.68), 0.98) : mix(bright(B, i + o.k), board(B), 0.5),
      put = wallOf(B, K.patch, c, a, b, o.y0, o.y1, list, { t: o.inside ? 0.28 : 0.14, opt: { uv: 2.2 } });
    for (const w of list) {
      const O = from(B, w.i),
        r = 0.13,
        ring = new THREE.Shape(outline(Object.assign({}, w, { w: w.w + r * 2, h: w.h + (w.y > o.y0 ? r * 2 : r), y: w.y > o.y0 ? w.y - r : w.y })).map(([u, y]) => new THREE.Vector2(u, y))); // prettier-ignore
      ring.holes.push(new THREE.Path(outline(w).map(([u, y]) => new THREE.Vector2(u, y))));
      put(K.plain, raw(new THREE.ExtrudeGeometry(ring, { depth: 0.09, bevelEnabled: false })), w.i % 2 ? O.C.frame : O.C.door, 0, 0, 0, null, soft); // prettier-ignore
      if (w.y > o.y0 && !o.inside) put(K.glass, paneOf(outline(w), -0.1), B.C.light, 0, 0, 0, null, flat);
      if (w.y > o.y0 && o.inside) {
        // bars, so that it is a window and not a hole
        if (w.as !== 'eye') put(K.plain, P.box(0.05, w.h, 0.05), O.C.frame, w.u, w.y + w.h / 2, -0.2, null, flat);
        put(K.plain, P.box(w.w * 0.98, 0.05, 0.05), O.C.frame, w.u, w.y + w.h * 0.5, -0.2, null, flat);
        put(K.wood, P.box(w.w + 0.3, 0.07, 0.3), board(B), w.u, w.y - 0.05, 0.12, null, soft);
      }
    }
    // from without: doors between them, that do not open, and posts at the corners
    if (o.inside) return;
    const at = list.map((w) => w.u).sort((x, y) => x - y);
    for (let j = 0; j + 1 < at.length; j++) if (at[j + 1] - at[j] > 2.0) door(B, put, (at[j] + at[j + 1]) / 2, o.y0 + 0.35, 0.05, 0.85, 1.95, j + i * 5 + o.k); // prettier-ignore
    put(
      K.wood,
      P.box(0.26, o.y1 - o.y0 + 0.15, 0.26),
      board(B),
      0,
      (o.y0 + o.y1) / 2,
      -0.03,
      { rz: 0.02 },
      { along: true, edge: 0 },
    );
  });
}
/* The boat: half of its hull as a surface, bow toward -x, keel up; r how much smaller, inside: seen from within. Open over the well */
const beam = (t) => (t < 0.5 ? (1 - (1 - 2 * t) ** 3.2) ** 0.6 : (1 - (2 * t - 1) ** 5) ** 0.5);
function hull(B, y, k, c, r, inside, o) {
  const n = B.lite ? 18 : 40,
    m = B.lite ? 12 : 24,
    g = grid(n + 1, m, false, (i, j) => {
      const t = 0.001 + (i / n) * 0.998,
        a = ((inside ? j : m - j) / m) * Math.PI,
        b = beam(t);
      return [(t - 0.5) * HULL.l * r, y + Math.max(0, Math.sin(a)) ** 0.8 * HULL.h * r * (0.5 + 0.5 * b), -Math.cos(a) * (HULL.d / 2) * r * b]; // prettier-ignore
    }),
    p = g.attributes.position,
    ix = g.index ? Array.from(g.index.array) : Array.from({ length: p.count }, (_, i) => i),
    keep = [];
  for (let i = 0; i < ix.length; i += 3) {
    const mid = (f) => (p['get' + f](ix[i]) + p['get' + f](ix[i + 1]) + p['get' + f](ix[i + 2])) / 3;
    if (Math.max(Math.abs(mid('X')), Math.abs(mid('Z'))) > HOLE - 0.06) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  g.setIndex(keep);
  B.put(k, raw(g), c, 0, 0, 0, null, Object.assign({ uv: 1.6, edge: 0 }, o));
}
const across = (t) => (HULL.d / 2) * beam(t); // half its beam there

/* ---------- inside ---------- */
function within(B, G) {
  const { K, C } = B,
    wood = board(B);
  // ---- floors: old boards, in the colours they had
  const floor = (id, zone) =>
    slabs(G, G.at(id), (x0, y0, x1, y1, top, t, z) => (z === 'out' ? null : slabBox(B, G, K.wood, tone(wood, id === 'boat' ? 0.86 : 1), { along: true, uv: 1.3 })(x0, y0, x1, y1, top, t)), { t: 0.3, zone }); // prettier-ignore
  floor('sorting'), floor('table'), floor('boat');
  floor('best', (x, y) => (Math.max(Math.abs(x - 7), Math.abs(y - 7)) > 5 ? 'out' : 'in'));
  slabOf(B, K.wood, wood, [G.X(6.9), 0, G.Z(13.9)], [G.X(8.1), -0.3, G.Z(15.1)], { along: true });
  for (const id of ['table', 'best', 'boat']) edges(G, G.at(id), ([x0, z0, x1, z1]) => oars(B, [x0, G.at(id).y, z0], [x1, G.at(id).y, z1])); // prettier-ignore
  sorting(B, G);
  table(B, G);
  best(B, G);
  boat(B, G);
  void C;
}
// a rail of oars and bedposts and whatever else was long enough
function oars(B, a, b) {
  const { K } = B;
  let i = 0;
  banister(B, a, b, { k: K.wood, c: board(B), gap: 0.5, thick: 0.1, post: (put, x, y, h, end) => {
    const j = i++;
    if (end) return put(K.wood, P.box(0.13, h + 0.2, 0.13), rust(B), x, y + h / 2 + 0.08, 0, null, soft);
    if (j % 4 === 1) put(K.plain, slab([[-0.09, 0.05], [0.09, 0.05], [0.09, 0.42], [0.03, 0.5], [-0.03, 0.5], [-0.09, 0.42]], 0.04), bright(B, j), x, y, 0, null, soft); // prettier-ignore
    put(K.wood, P.cyl(0.03, 0.035, h, 6), j % 3 ? tone(board(B), 1.1) : bright(B, j), x, y + h / 2, 0, null, flat);
  } }); // prettier-ignore
}

/* What there is on the shelves: small things, kind i, s across, its foot at y, all in colour c */
const JAR = [[0, 0.5], [0.15, 0.62], [0.7, 0.55], [0.95, 0.3], [1.1, 0.36]]; // prettier-ignore
const FLASK = [[0, 0.36], [0.6, 0.38], [0.85, 0.12], [1.35, 0.12], [1.4, 0.17]]; // prettier-ignore
const CUP = [[0, 0.3], [0.08, 0.12], [0.5, 0.12], [0.6, 0.4], [1.15, 0.52]]; // prettier-ignore
const LAMP = [[0, 0.4], [0.1, 0.12], [0.75, 0.1], [0.76, 0.62], [1.35, 0.3]]; // prettier-ignore
const BELL = [[0, 0.62], [0.12, 0.5], [0.6, 0.34], [0.8, 0.12], [0.95, 0.12]]; // prettier-ignore
function thing(B, i, c, x, y, z, s, ry) {
  const { K } = B,
    turned = (l) => B.put(K.plain, loft(l.slice().reverse().map(([h, r]) => ({ y: h * s, r: r * s })), { seg: B.lite ? 6 : 9, top: true }), c, x, y, z, { ry }, soft); // prettier-ignore
  switch (i % 13) {
    case 0: // a trunk
      B.put(K.wood, P.box(s * 1.3, s * 0.72, s * 0.8), c, x, y + s * 0.36, z, { ry }, { edge: 0, uv: 1 });
      return B.put(K.plain, P.box(s * 1.34, s * 0.08, s * 0.84), tone(c, 0.66), x, y + s * 0.5, z, { ry }, flat);
    case 1:
      return turned(JAR);
    case 2: // books, in a heap
      for (let j = 0; j < 4; j++) B.put(K.plain, P.box(s * (1 - j * 0.09), s * 0.17, s * 0.72), tone(c, 0.82 + 0.12 * j), x, y + s * (0.09 + j * 0.18), z, { ry: ry + j * 0.35 }, soft); // prettier-ignore
      return;
    case 3: // a wheel, leaning on the wall
      return B.put(K.plain, raw(new THREE.TorusGeometry(s * 0.6, s * 0.09, 5, B.lite ? 9 : 16)), c, x, y + s * 0.66, z, { ry, rx: -0.2 }, soft); // prettier-ignore
    case 4:
      return turned(FLASK);
    case 5: // a ball
      return B.put(K.plain, P.ball(s * 0.45, 9, 7), c, x, y + s * 0.45, z, null, soft);
    case 6: // a kettle
      B.put(K.plain, sculpt(9, 6, (a, b, d) => [a * s * 0.5, (b * 0.42 + 0.42) * s, d * s * 0.5]), c, x, y, z, null, soft);
      return B.put(K.plain, tube([[0.4 * s, 0.4 * s, 0, 0.09 * s], [0.7 * s, 0.62 * s, 0, 0.07 * s], [0.78 * s, 0.9 * s, 0, 0.05 * s]], { seg: 5, smooth: 1 }), c, x, y, z, { ry }, flat); // prettier-ignore
    case 7:
      return turned(LAMP);
    case 8: // a boot
      return B.put(K.plain, slab([[-0.42, 0], [0.42, 0], [0.46, 0.2], [0.05, 0.3], [0, 0.95], [-0.38, 0.95]].map(([a, b]) => [a * s, b * s]), s * 0.34), c, x, y, z, { ry }, soft); // prettier-ignore
    case 9:
      return turned(CUP);
    case 10: // a roll of cloth, on end
      return B.put(K.plain, P.cyl(s * 0.2, s * 0.2, s * 1.5, 8), c, x, y + s * 0.74, z, { rz: 0.12 }, soft);
    case 11:
      return turned(BELL);
    default: // a drum
      B.put(K.plain, P.cyl(s * 0.5, s * 0.5, s * 0.7, 12), c, x, y + s * 0.35, z, null, soft);
      return B.put(K.plain, P.cyl(s * 0.52, s * 0.52, s * 0.07, 12), tone(c, 1.3), x, y + s * 0.7, z, null, flat);
  }
}
/* The sorting floor: the whole rainbow once round the walls, from the door by the left and back to it */
function sorting(B, G) {
  const { K, C } = B,
    { X, Z } = G,
    r = seeded(9),
    q = X(14.15),
    pale = C.id === 'chalk' ? 0.42 : 0.12,
    H = UP.table - 0.3,
    hue = (t) => mix('#' + new THREE.Color().setHSL((t * 0.93 + 0.99) % 1, 0.62, 0.52 + 0.1 * Math.sin(t * TAU * 2 + 1)).getHexString(), '#fff4e0', pale); // prettier-ignore
  // the walls themselves, whitewashed, that nothing be mistaken
  walls(B, { half: q, y0: 0, y1: H, inside: true, k: 0, lights: [[], [], [], []], gate: false });
  const n = 44; // (tiles of shelf, all told)
  let k = 0;
  const run = (x0, y0, dx, dy, m, ry) => {
    for (let i = 0; i < m; i++, k++) {
      const x = X(x0 + dx * i + 0.5),
        z = Z(y0 + dy * i + 0.5),
        c = () => tone(hue((k + r()) / n), 0.86 + r() * 0.3),
        s = Math.sin(ry), // (into the room)
        w = Math.cos(ry),
        at = (u, v) => [x + w * u + s * v, z - s * u + w * v];
      // two shelves and a post between
      for (const y of [1.25, 2.45]) {
        const [a, b] = at(0, -0.3);
        B.put(K.wood, P.box(G.T, 0.07, 0.75), tone(board(B), 0.9), a, y, b, { ry }, { along: true, edge: 0 });
      }
      if (i % 2 === 0) {
        const [a, b] = at(-0.64, 0.04);
        B.put(K.wood, P.box(0.09, 3.0, 0.09), board(B), a, 1.5, b, null, soft);
      }
      const put = (kind, u, y, v, size) => {
        const [a, b] = at(u, v);
        thing(B, kind, c(), a, y, b, size, ry + (r() - 0.5) * 0.9);
      };
      // on the floor what is large
      if (k % 5 === 2) {
        const [a, b] = at(0, -0.1);
        chairIn(B, a, 0, b, ry + r() - 0.5, c());
      } else put(k % 3 ? 0 : 12, 0, 0, -0.1, 0.72 + r() * 0.2);
      if (!B.lite) put(Math.floor(r() * 13), 0.35, k % 5 === 2 ? 0 : 0.62, -0.15, 0.36);
      for (const y of [1.29, 2.49]) for (let j = 0; j < (B.lite ? 1 : 3); j++) put(Math.floor(r() * 13), (j - 1) * 0.42 + (r() - 0.5) * 0.08, y, -0.3 + (r() - 0.5) * 0.2, 0.34 + r() * 0.16); // prettier-ignore
      // and over one's head what can be hung: umbrellas
      if (k % 2) {
        const [a, b] = at(0, 0.5 + 0.5 * r()),
          h = 3.35 + 0.35 * r();
        umbrella(B, a, h, b, 0.55 + 0.15 * r(), c(), r() * 3);
        stick(B, K.plain, '#6a5a48', a, h + 0.2, b, a, H, b, 0.025);
      }
    }
  };
  // from the door: west along the south wall, up the west one, along the north, down the east, and back
  run(4, 13, -1, 0, 3, Math.PI);
  k += 0;
  run(1, 13, 0, -1, 13, Math.PI / 2);
  run(2, 1, 1, 0, 12, 0);
  run(13, 2, 0, 1, 12, -Math.PI / 2);
  run(12, 13, -1, 0, 3, Math.PI);
  // the band of colour on the floor before each, to show where a thing belongs
  let t = 0;
  const band = (x0, y0, x1, y1, m) => {
    for (let i = 0; i < m; i++, t++) {
      const a = [x0 + ((x1 - x0) * (i + 0.5)) / m, y0 + ((y1 - y0) * (i + 0.5)) / m];
      B.put(K.plain, P.box(x0 === x1 ? 0.16 : G.T, 0.014, x0 === x1 ? G.T : 0.16), hue((t + 0.5) / 40), X(a[0]), 0.008, Z(a[1]), null, flat); // prettier-ignore
    }
  };
  band(5, 12.92, 2, 12.92, 3);
  band(2.08, 13, 2.08, 2, 11);
  band(2, 2.08, 13, 2.08, 11);
  band(12.92, 2, 12.92, 13, 11);
  band(13, 12.92, 10, 12.92, 3);
  // beams, and lamps made of kettles
  for (const x of [-6.2, -3.1, 3.1, 6.2]) B.put(K.wood, P.box(0.3, 0.32, q * 2), rust(B) === '#a4623e' ? tone(board(B), 0.75) : rust(B), x, H - 0.16, 0, null, { along: true, edge: 0 }); // prettier-ignore
  for (const [x, z] of [[-4.6, 4.6], [4.6, 4.6], [-4.6, -4.4], [4.6, -4.4]]) hang(B, x, 2.95, z, H, bright(B, x > 0 ? 1 : 3)); // prettier-ignore
}
function chairIn(B, x, y, z, ry, c) {
  const k = B.K.wood,
    g = (w, h, d, a, b, e) => B.put(k, raw(P.box(w, h, d)).translate(a, b, e), c, x, y, z, { ry }, soft);
  g(0.52, 0.07, 0.5, 0, 0.48, 0), g(0.5, 0.16, 0.06, 0, 0.98, -0.22);
  for (const s of [-1, 1]) g(0.06, 0.48, 0.06, s * 0.22, 0.24, 0.2), g(0.06, 1.06, 0.06, s * 0.22, 0.53, -0.22);
}
function umbrella(B, x, y, z, r, c, ry) {
  const n = 8;
  B.put(B.K.cloth, raw(grid(3, n, true, (i, j) => {
    const q = (i / 2) * r * (j % 2 ? 0.93 : 1),
      a = (-j / n) * TAU;
    return [Math.sin(a) * q, -((i / 2) ** 2) * r * 0.42, Math.cos(a) * q];
  })), c, x, y + 0.2, z, { ry }, flat); // prettier-ignore
  stick(B, B.K.wood, '#5a4632', x, y - 0.55, z, x, y + 0.28, z, 0.03);
}
// a lamp: a kettle, a colander, a hat; hung from y1
function hang(B, x, y, z, y1, c) {
  const { K } = B;
  stick(B, K.plain, '#5a4a3a', x, y + 0.2, z, x, y1, z, 0.03);
  B.put(
    K.plain,
    loft(
      [
        { y: 0.34, r: 0.06 },
        { y: 0.26, r: 0.2 },
        { y: 0, r: 0.36 },
      ],
      { seg: 12, top: true },
    ),
    c,
    x,
    y,
    z,
    null,
    soft,
  );
  B.put(K.glow, P.ball(0.17, 10, 8), B.C.light, x, y - 0.02, z, null, flat);
  B.light(x, y, z);
}

/* The long way round: the table, piece by piece as it came, laid; rugs under it that overlap; over it lamps in a ring */
function table(B, G) {
  const { K, C } = B,
    { X, Z } = G,
    y = UP.table,
    r = seeded(41),
    H = UP.best - 0.3,
    white = '#f6eedc';
  walls(B, { half: X(14.2), y0: y, y1: H, inside: true, k: 1, lights: LIGHTS.table });
  // rugs
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU,
      d = i % 2 ? 7.3 : 3.55,
      [s, k] = [Math.sin(a), Math.cos(a)],
      m = 1 / Math.max(Math.abs(s), Math.abs(k)),
      w = 1.5 + r() * 0.7,
      l = 2 + r() * 1.1,
      [x, z] = [s * m * Math.min(d, 7), k * m * Math.min(d, 7)],
      ry = Math.round((a / TAU) * 4) * (Math.PI / 2) + (r() - 0.5) * 0.3,
      h = 0.012 + (i % 5) * 0.01; // (each over the last, or they shimmer)
    B.put(K.cloth, P.box(l, 0.01, w), tone(bright(B, i), 0.9), x, y + h, z, { ry }, flat);
    B.put(K.cloth, P.box(l * 0.82, 0.01, w * 0.74), mix(bright(B, i + 2), white, 0.3), x, y + h + 0.003, z, { ry }, flat);
    B.put(K.cloth, P.box(l * 0.66, 0.01, w * 0.5), tone(bright(B, i + 1), 0.85), x, y + h + 0.006, z, { ry }, flat);
  }
  // the table
  let i = 0;
  G.each(G.at('table'), (px, py, l) => {
    if (l !== 'B') return;
    i++;
    const x = X(px + 0.5),
      z = Z(py + 0.5),
      h = 0.74 + 0.05 * ((i * 7) % 3),
      along = py === 3 || py === 11,
      c = i % 3 === 0 ? bright(B, i) : i % 3 === 1 ? board(B) : mix(from(B, i).C.door, board(B), 0.4);
    B.put(K.wood, P.box(along ? G.T + 0.02 : 1.0, 0.08, along ? 1.0 : G.T + 0.02), c, x, y + h, z, null, {
      edge: 0,
      along,
      uv: 1.2,
    });
    const legs = i % 4;
    if (legs === 0) B.put(K.wood, loft([{ y: h - 0.04, r: 0.3 }, { y: h * 0.7, r: 0.09 }, { y: 0.18, r: 0.1 }, { y: 0, r: 0.36 }], { seg: 10 }), c, x, y, z, null, soft); // prettier-ignore
    else if (legs === 1) B.put(K.wood, P.cyl(0.3, 0.3, h - 0.04, 12), rust(B), x, y + (h - 0.04) / 2, z, null, soft);
    else for (const a of [-0.4, 0.4]) for (const b of [-0.4, 0.4]) B.put(K.wood, P.box(0.08, h, 0.08), tone(c, 0.85), x + a, y + h / 2, z + b, null, soft); // prettier-ignore
    // a cloth here and there, and what is on it
    const top = y + h + 0.04;
    if (i % 4 === 2) B.put(K.cloth, P.box(along ? G.T * 0.8 : 1.04, 0.012, along ? 1.04 : G.T * 0.8), mix(bright(B, i + 1), white, 0.45), x, top + 0.004, z, null, flat); // prettier-ignore
    for (const s of [-1, 1]) {
      const a = along ? 0.1 * s : 0.3 * s,
        b = along ? 0.3 * s : 0.1 * s;
      B.put(K.plain, P.cyl(0.15, 0.11, 0.03, 12), i % 2 ? white : bright(B, i + s + 2), x + a, top + 0.025, z + b, null, flat);
      if (!B.lite) thing(B, [9, 4, 1, 9][(i + s + 4) % 4], bright(B, i * 2 + s + 2), x + a + 0.24, top, z + b * 0.6, 0.15, i);
    }
    if (i % 3 === 0) {
      B.put(K.plain, P.cyl(0.03, 0.035, 0.22, 6), white, x, top + 0.11, z, null, flat);
      B.put(K.glow, P.ball(0.035, 6, 5), C.glow || C.light, x, top + 0.26, z, null, flat);
    } else if (i % 3 === 1) B.put(K.plain, sculpt(8, 5, (a, b, d) => [a * 0.2, b * 0.1 + 0.07, d * 0.13]), '#c88a4a', x, top, z, { ry: i }, soft); // prettier-ignore
  });
  for (let j = 0; j < (B.lite ? 6 : 12); j++) {
    const a = ((j + 0.5) / (B.lite ? 6 : 12)) * TAU,
      [s, k] = [Math.sin(a), Math.cos(a)],
      m = (4 * G.T) / Math.max(Math.abs(s), Math.abs(k));
    hang(B, s * m, y + 2.35 + 0.25 * (j % 3), k * m, H, bright(B, j));
  }
  // flags from corner to corner, under the ceiling
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) flags(B, a * 8.2, H - 0.25, b * 8.2, a * 0.5, H - 0.4, b * 0.5, 9, a + b * 2 + 4, 0.55); // prettier-ignore
}

/* The best room: the ceiling, the walls, and in each corner what was the best of somebody else's */
function best(B, G) {
  const { K } = B,
    y = UP.best,
    H = UP.boat - 0.3,
    q = G.X(11.85);
  walls(B, { half: q, y0: y, y1: H, inside: true, k: 2, lights: LIGHTS.best, gate: true });
  for (const [a, b] of [[[-q, -q], [q, -HOLE]], [[-q, HOLE], [q, q]], [[-q, -HOLE], [-HOLE, HOLE]], [[HOLE, -HOLE], [q, HOLE]]]) slabOf(B, K.patch, mix(board(B), '#fff2d8', 0.45), [a[0], H, a[1]], [b[0], H + 0.12, b[1]], soft); // prettier-ignore
  const seen = [];
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].forEach(([sx, sz], i) => {
    // prettier-ignore
    let j = i;
    while (seen.includes(from(B, j).id) && j < i + 6) j++;
    const O = from(B, j),
      how = CORNERS[O.id] || CORNERS.burghers;
    seen.push(O.id);
    // each looks along the wall into the room: u from the corner, v from the other wall
    how(O, (u, v) => [sx * (q - u), sz * (q - v)], y, [sx, sz], H);
    B.light(sx * (q - 1.6), y + 2.2, sz * (q - 1.6));
  });
}
const tiles = (B, at, y, c, d, n) => {
  // a floor of its own, a step of colour, 3 m each way
  const s = 3.2 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const [x, z] = at((i + 0.5) * s, (j + 0.5) * s);
    B.put(B.K.plain, P.box(s * 0.97, 0.02, s * 0.97), (i + j) % 2 ? c : d, x, y + 0.012, z, null, flat);
  } // prettier-ignore
};
const CORNERS = {
  // blue tiles to the hip, a box bed, plates on a rail
  burghers(B, at, y, [sx, sz]) {
    const { K, C } = B;
    tiles(B, at, y, '#e8dcc4', C.wall, 5);
    const [bx, bz] = at(1.15, 0.55);
    B.put(K.wood, P.box(2.2, 2.3, 0.12), C.door, bx, y + 1.15, bz + sz * 0.45, null, soft);
    for (const s of [-1, 1]) B.put(K.wood, P.box(0.14, 2.4, 1.05), tone(C.door, 0.85), bx + s * 1.08, y + 1.2, bz, null, soft);
    B.put(K.wood, P.box(2.4, 0.16, 1.2), tone(C.door, 0.8), bx, y + 2.42, bz, null, soft);
    B.put(K.cloth, P.box(2.0, 0.24, 0.9), '#fbf4e6', bx, y + 0.62, bz, null, soft);
    B.put(K.wood, P.box(2.04, 0.5, 0.94), C.door, bx, y + 0.25, bz, null, soft);
    B.put(K.cloth, P.box(1.3, 0.1, 0.92), C.cloth[0], bx - sx * 0.3, y + 0.76, bz, null, flat);
    for (const s of [-1, 1]) B.put(K.cloth, P.box(0.3, 1.6, 0.05), C.cloth[1], bx + s * 0.85, y + 1.6, bz - sz * 0.5, null, flat);
    for (let i = 0; i < 4; i++) {
      const [x, z] = at(0.06, 1.7 + i * 0.42);
      B.put(K.plain, raw(P.cyl(0.16, 0.16, 0.03, 14)).rotateZ(Math.PI / 2), i % 2 ? '#6f9ad0' : '#f4f4ee', x, y + 0.75, z, null, flat); // prettier-ignore
    }
  },
  // a floor that glows, a globe on a chrome neck, a wall of stripes
  afronauts(B, at, y, [sx, sz]) {
    const { K, C } = B;
    tiles(B, at, y, '#3a3050', C.cloth[1], 5);
    const [a, b] = at(0.03, 1.6);
    for (let i = 0; i < 3; i++) B.put(K.plain, P.box(0.04, 0.24, 3.2), C.cloth[i % C.cloth.length], a, y + 0.75 + i * 0.26, b, null, flat); // prettier-ignore
    const [x, z] = at(0.75, 0.75);
    B.put(K.chrome, loft([{ y: 2.1, r: 0.05 }, { y: 0.4, r: 0.06 }, { y: 0.1, r: 0.3 }, { y: 0, r: 0.36 }], { seg: 12 }), '#e8ecf2', x, y, z, null, soft); // prettier-ignore
    B.put(K.glow, P.ball(0.36, 14, 10), C.light, x, y + 2.35, z, null, flat);
    // a chair like half an egg
    const [cx, cz] = at(2.1, 1.2);
    B.put(K.chrome, P.cyl(0.05, 0.32, 0.4, 12), '#e8ecf2', cx, y + 0.2, cz, null, soft);
    B.put(K.plain, sculpt(14, 9, (p, q, r) => [p * 0.52 * (r > 0.3 ? 0.9 : 1), Math.max(-1, q) * (r > 0.25 ? 0.22 : 0.66) + 0.85, r * 0.5]), C.cloth[0], cx, y, cz, { ry: Math.atan2(-sx, -sz) }, soft); // prettier-ignore
  },
  // a wall of days: a red disc in rays, a step to sit on, maize hung to dry
  daykeepers(B, at, y, [sx]) {
    const { K, C } = B;
    tiles(B, at, y, C.wall, C.cloth[0], 4);
    const [x, z] = at(0.05, 1.7),
      put = B.face(x, z, (-sx * Math.PI) / 2);
    put(K.plain, raw(new THREE.CircleGeometry(1.05, 28)), C.wall, 0, y + 1.9, 0.02, null, flat);
    put(K.plain, slab(starPts(1.0, 16, 0.72), 0.05), C.cloth[1], 0, y + 1.9, 0.05, null, flat);
    put(K.plain, raw(new THREE.CircleGeometry(0.56, 24)), C.cloth[0], 0, y + 1.9, 0.09, null, flat);
    put(K.plain, raw(new THREE.CircleGeometry(0.26, 18)), C.metal, 0, y + 1.9, 0.11, null, flat);
    for (let i = 0; i < 2; i++) {
      const [a, b] = at(0.45 + i * 0.0, 1.7);
      B.put(K.stone, P.box(0.9 - i * 0.42, 0.24, 2.4), tone(C.wall, 0.94 + i * 0.05), a - sx * (i ? -0.2 : 0), y + 0.12 + i * 0.24, b, null, soft); // prettier-ignore
    }
    for (let i = 0; i < 6; i++) {
      const [a, b] = at(0.9 + i * 0.3, 0.1);
      B.put(K.plain, sculpt(7, 6, (p, q, r) => [p * 0.09, q * 0.24, r * 0.09]), ['#e8b83a', '#c8502e', '#f0dca0'][i % 3], a, y + 2.7 - (i % 2) * 0.16, b, null, flat); // prettier-ignore
    }
  },
  // a round seat with a garden behind it, under a ring of white bars
  domes(B, at, y, [sx, sz]) {
    const { K } = B,
      [x, z] = at(0, 0),
      green = ['#4f8a45', '#6aa454', '#3f7a52'];
    tiles(B, at, y, '#dfe8d4', '#f4f4ea', 4);
    B.put(K.plain, raw(new THREE.CylinderGeometry(1.5, 1.6, 0.46, 14, 1, false)), '#f0f2ea', x - sx * 0.2, y + 0.23, z - sz * 0.2, null, soft); // prettier-ignore
    const r = seeded(4);
    for (let i = 0; i < (B.lite ? 5 : 14); i++) {
      const a = r() * 1.3,
        b = r() * 1.3,
        [px, pz] = at(0.2 + a, 0.2 + b);
      if (a + b > 1.5) continue;
      B.put(K.plain, sculpt(6, 5, (p, q, s) => [p * 0.13, q * (0.5 + r() * 0.05) + 0.4, s * 0.13]), green[i % 3], px, y + 0.3 + r() * 0.4, pz, { rz: (r() - 0.5) * 0.7, rx: (r() - 0.5) * 0.7 }, flat); // prettier-ignore
      if (i % 3 === 0) B.put(K.plain, P.blob(0.1), B.C.flowers[i % B.C.flowers.length], px, y + 1.3 + r() * 0.3, pz, null, flat);
    }
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) / 4) * (Math.PI / 2);
      stick(B, K.plain, '#f4f6f0', x - sx * 2.0 * Math.sin(a), y, z - sz * 2.0 * Math.cos(a), x - sx * 0.6 * Math.sin(a), y + 2.7, z - sz * 0.6 * Math.cos(a), 0.07); // prettier-ignore
    }
  },
  // a pillar like a tree, broken glass set in the floor, a lamp like a fruit
  curves(B, at, y, [sx, sz], H) {
    const { K, C } = B,
      r = seeded(8),
      [x, z] = at(0.75, 0.75);
    for (let i = 0; i < (B.lite ? 24 : 80); i++) {
      const [a, b] = at(r() * 3.1, r() * 3.1);
      B.put(K.plain, raw(new THREE.CircleGeometry(0.13 + 0.07 * r(), 5 + (i % 3))).rotateX(-Math.PI / 2), [C.cloth[0], C.cloth[1], C.cloth[2 % C.cloth.length], '#f8f2e4'][i % 4], a, y + 0.006 + i * 0.0001, b, { ry: r() * 6 }, flat); // prettier-ignore
    }
    B.put(K.plain, tube([[0, 0, 0, 0.42], [0.05, 0.5, 0, 0.24], [0, 1.7, 0.05, 0.2], [0, 2.3, 0, 0.27]], { seg: 10, smooth: 3 }), C.wall, x, y, z, null, soft); // prettier-ignore
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      B.put(K.plain, tube([[0, 2.2, 0, 0.16], [Math.sin(a) * 0.4, 2.9, Math.cos(a) * 0.4, 0.11], [Math.sin(a) * 1.0, H - y + 0.1, Math.cos(a) * 1.0, 0.06]], { seg: 6, smooth: 2 }), C.wall, x, y, z, null, soft); // prettier-ignore
    }
    const [lx, lz] = at(2.1, 2.1);
    B.put(
      K.glow,
      sculpt(10, 8, (p, q, s) => [p * 0.2, q * 0.3, s * 0.2]),
      mix(C.light, C.cloth[1], 0.3),
      lx,
      y + 2.6,
      lz,
      null,
      flat,
    );
    stick(B, K.plain, C.metal, lx, y + 2.85, lz, lx, H, lz, 0.03);
    void sx, void sz;
  },
};
/* Under the boat: its ribs, the thwarts overhead with what one keeps on them, hammocks, and the lantern it always had */
function boat(B) {
  const { K, C } = B,
    y = UP.boat,
    c = hullColour(B),
    dark = tone(board(B), 0.72);
  hull(B, y - 0.05, K.wood, mix(c, board(B), 0.6), 0.965, true);
  const ribs = B.lite ? 7 : 13;
  for (let i = 0; i < ribs; i++) {
    const t = 0.07 + (i / (ribs - 1)) * 0.86,
      b = beam(t),
      x = (t - 0.5) * HULL.l * 0.96,
      well = Math.abs(x) < HOLE + 0.1;
    for (const s of [-1, 1]) {
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const a = (j / 8) * (well ? 0.36 : 0.5) * Math.PI;
        pts.push([x, y - 0.05 + Math.sin(a) ** 0.8 * HULL.h * 0.945 * (0.5 + 0.5 * b), s * Math.cos(a) * (HULL.d / 2) * 0.945 * b, 0.09]); // prettier-ignore
      }
      B.put(K.wood, tube(pts, { seg: 5 }), dark, 0, 0, 0, null, soft);
    }
  }
  // the hatch: boards round the well, up to the deck
  for (const s of [-1, 1]) {
    slabOf(B, K.wood, board(B), [s * HOLE, y + 3.7, -HOLE - 0.1], [s * (HOLE + 0.1), UP.keel - 0.15, HOLE + 0.1], soft);
    slabOf(B, K.wood, board(B), [-HOLE, y + 3.7, s * HOLE], [HOLE, UP.keel - 0.15, s * (HOLE + 0.1)], soft);
  }
  // the thwarts, that were to sit on, over one's head
  for (const t of [0.14, 0.27, 0.73, 0.86]) {
    const x = (t - 0.5) * HULL.l,
      w = across(t) * 0.82;
    B.put(K.wood, P.box(0.5, 0.09, w * 2), bright(B, Math.round(t * 20)), x, y + 2.75, 0, null, { along: true, edge: 0 });
    for (let i = 0; i < (B.lite ? 2 : 5); i++) thing(B, i * 3 + Math.round(t * 30), bright(B, i + Math.round(t * 9)), x, y + 2.8, (i / 4 - 0.5) * w * 1.3, 0.36, i); // prettier-ignore
  }
  // hammocks between the ribs
  for (const [x, z, l] of [
    [-4.6, 3.05, 2.5],
    [4.4, -3.2, 2.5],
  ]) {
    // prettier-ignore
    B.put(K.cloth, grid(9, 5, false, (r, q) => {
      const t = r / 8 - 0.5,
        w = (q / 4 - 0.5) * 0.95 * (1 - 1.4 * t * t * 2);
      return [t * l, 1.55 - 0.65 * (1 - 4 * t * t) + 0.9 * w * w, w];
    }), bright(B, x > 0 ? 2 : 0), x, y, z, null, { edge: 0, double: true }); // prettier-ignore
    for (const s of [-1, 1])
      stick(B, K.plain, '#cdb88a', x + (s * l) / 2, y + 1.55, z, x + s * (l / 2 + 0.5), y + 2.3, z * 1.02, 0.04);
  }
  for (const x of [-4.8, 4.8]) hang(B, x, y + 2.35, 0, y + 4, bright(B, x > 0 ? 0 : 1));
  // its name, which from here one may read at last: a star, a fish, a star
  const put = B.face(-HULL.l * 0.41, 0, Math.PI / 2);
  put(K.wood, P.box(1.5, 0.5, 0.07), bright(B, 1), 0, y + 1.75, 0.15, null, soft);
  for (const s of [-1, 1]) put(K.plain, slab(starPts(0.15, 5, 0.42), 0.03), '#f8efd8', s * 0.52, y + 1.75, 0.2, null, flat);
  put(K.plain, slab([[-0.3, 0], [-0.1, 0.12], [0.12, 0.08], [0.3, 0.14], [0.24, 0], [0.3, -0.14], [0.12, -0.08], [-0.1, -0.12]], 0.03), '#f8efd8', 0, y + 1.75, 0.2, null, flat); // prettier-ignore
  void C;
}
const hullColour = (B) => mix(bright(B, 0), '#ffe0b8', 0.12);

/* The mast, and the stair of doors that winds about it, as far as the hatch */
function shaft(B, G) {
  mast(B, 0, UP.keel);
  for (const L of G.list) if (L.stair && L.stair.length && L.id !== 'keel') flight(B, G, L, 0);
}
function mast(B, y0, y1) {
  const { K } = B,
    r = (y) => 0.46 - 0.2 * (y / 26);
  B.put(
    K.wood,
    loft(
      [
        { y: y1, r: r(y1) },
        { y: y0, r: r(y0) },
      ],
      { seg: 14 },
    ),
    tone(board(B), 0.95),
    0,
    0,
    0,
    null,
    soft,
  );
  for (let y = y0 + 1.1, i = 0; y < y1; y += 2.2, i++) {
    B.put(K.plain, P.cyl(r(y) + 0.035, r(y) + 0.035, 0.34, 14), i % 3 ? '#cdb88a' : bright(B, i), 0, y, 0, null, soft);
  }
}
function flight(B, G, L, up) {
  const { K } = B;
  stairs(G, L, (pts, y, i) => {
    const j = i + L.n * 5,
      c = j % 3 === 0 ? from(B, j).C.door : j % 3 === 1 ? bright(B, j) : tone(board(B), 0.9 + (j % 5) * 0.06),
      top = y + up,
      mid = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length),
      small = pts.map((p) => [mid[0] + (p[0] - mid[0]) * 0.66, mid[1] + (p[1] - mid[1]) * 0.66]);
    B.put(K.wood, prism(pts, top - 0.09, top), c, 0, 0, 0, null, { edge: 0, uv: 1 });
    if (B.lite) return;
    B.put(K.plain, prism(small, top - 0.02, top + 0.004), tone(c, 0.8), 0, 0, 0, null, flat);
    if (i % 2) B.put(K.plain, P.ball(0.05, 7, 5), '#e0b04a', mid[0] * 1.32, top + 0.03, mid[1] * 1.32, null, flat);
  });
  // something to hold: a rope that goes round with it, from post to post, open where one steps on and off
  const R = 1.47 * G.T,
    from0 = 5,
    to = 27,
    at = (i) => {
      const a = (i / 32) * TAU,
        s = Math.sin(-a),
        k = Math.cos(a),
        m = 1 / (Math.abs(s) ** 7 + Math.abs(k) ** 7) ** (1 / 7);
      return [s * m * R, L.y + up + (L.rise || rise(G, L)) * (i / 32), k * m * R];
    },
    run = [];
  for (let i = from0; i <= to; i++) {
    const [x, y, z] = at(i);
    run.push([x, y + 1.18 - (i % 2 ? 0.07 : 0), z, 0.04]);
    if (i % 2 === 0 || i === from0 || i === to)
      stick(B, K.wood, i % 4 ? board(B) : bright(B, i), x, y + 0.05, z, x, y + 1.24, z, 0.06);
  }
  B.put(K.plain, tube(run, { seg: 6 }), '#d8c49a', 0, 0, 0, null, soft);
}
const rise = (G, L) => {
  const q = L.stair.map(([x, y]) => L.lift[y * 80 + x]).filter(Boolean),
    l = G.list.filter((M) => M.y > L.y + 1).sort((a, b) => a.y - b.y)[0];
  void q;
  return (l ? l.y : L.y + 4) - L.y;
};

/* ---------- outside ---------- */
const LIGHTS = {
  table: [0, 1, 2, 3].map((i) => windowsOf(5, 8.2, i * 2)),
  best: [0, 1, 2, 3].map((i) => windowsOf(i ? 2 : 3, i ? 4.4 : 5.0, i * 2 + 1, i ? 0 : 1.2).map((w) => Object.assign(w, { h: Math.min(w.h, 1.9) }))), // prettier-ignore
};
function outside(B, G) {
  const { K } = B,
    { X, Z } = G,
    w0 = B.w,
    up = SILL,
    wood = board(B),
    y1 = UP.table + up,
    y2 = UP.best + up,
    y3 = UP.boat + up;
  B.mass({ y: 0, w: w0, h: y1, d: B.d, ground: true, great: true });
  B.skin.edge(B, { w: w0, d: B.d, y: y1 });
  // ---- the room of the table: a little proud of what it stands on, held up by whatever was strong
  const q1 = X(14.55);
  walls(B, { half: q1, y0: y1, y1: y2 - 0.3, k: 1, lights: LIGHTS.table });
  // ---- the walk about the best room, on its roof
  const L = G.at('best');
  slabs(G, L, (x0, y0, x1, y1b, top, t, z) => z === 'out' && slabBox(B, G, K.wood, tone(wood, 1.04), { along: true, uv: 1.3 })(x0, y0, x1, y1b, top + up, t), { t: 0.3, under: 0, zone: (x, y) => (Math.max(Math.abs(x - 7), Math.abs(y - 7)) > 5 ? 'out' : 'in') }); // prettier-ignore
  const e = 7.36 * G.T;
  for (const s of [-1, 1]) {
    slabOf(B, K.wood, rust(B), [s * (e + 0.28), y2 - 0.36, -e - 0.28], [s * (e - 0.1), y2 - 0.02, e + 0.28], soft);
    slabOf(B, K.wood, rust(B), [-e - 0.28, y2 - 0.36, s * (e + 0.28)], [e + 0.28, y2 - 0.03, s * (e - 0.1)], soft);
    oars(B, [s * e, y2, -e], [s * e, y2, e]);
    oars(B, [-e, y2, s * e], [e, y2, s * e]);
  }
  const f = 7 * G.T;
  relic(B, 0, -f, y2, f, 3.0, 0, 0.05);
  relic(B, 1, f, y2, f, 2.7, 0.2, -0.05);
  relic(B, 2, f, y2, -f, 3.2, 2.4, 0);
  chairs(B, -f, y2, -f, 9);
  // ---- the best room
  const q2 = X(12.2);
  walls(B, { half: q2, y0: y2, y1: y3 - 0.05, k: 2, lights: LIGHTS.best, gate: true });
  const roof = B.skin.roofing(B);
  for (const [a, b] of [[[-q2, -q2], [q2, -HOLE]], [[-q2, HOLE], [q2, q2]]]) slabOf(B, roof.k, roof.c, [a[0] - 0.4, y3 - 0.24, a[1] - (a[1] < 0 ? 0.4 : 0)], [b[0] + 0.4, y3 - 0.06, b[1] + (b[1] > 0 ? 0.4 : 0)], soft); // prettier-ignore
  // props under either end of the boat
  for (const s of [-1, 1]) for (const z of [-1.6, 1.6]) stick(B, K.wood, z > 0 ? bright(B, 2) : wood, s * (q2 + 0.05), y3 - 2.4, z, s * (q2 + 1.9), y3 + 0.05, z * 0.8, 0.22); // prettier-ignore
  // ---- the boat
  const c = hullColour(B);
  hull(B, y3 - 0.05, K.wood, c, 1, false);
  for (const s of [-1, 1]) {
    // a band of white along her side, and the edge she lies on
    const line = (h, r, col, k) => B.put(k, tube(Array.from({ length: 25 }, (_, i) => {
      const t = 0.01 + (i / 24) * 0.98,
        b = beam(t);
      return [(t - 0.5) * HULL.l * 1.004, y3 - 0.05 + h * (0.5 + 0.5 * b), s * across(t) * (1 - (h / HULL.h) ** 2.5 * 0.6) * 1.01, r];
    }), { seg: 5 }), col, 0, 0, 0, null, soft); // prettier-ignore
    line(0.06, 0.16, rust(B), K.wood);
    line(0.95, 0.09, '#f6eeda', K.plain);
  }
  // her keel, fore and aft of the deck, and the rudder
  for (const s of [-1, 1]) B.put(K.wood, slab(s < 0 ? [[-8.5, 1.7], [-7.4, 3.4], [-5.8, 4.2], [-5.8, 4.75], [-7.6, 4.2], [-9.0, 2.0]] : [[5.8, 4.2], [7.6, 3.9], [8.6, 2.2], [9.6, 1.9], [9.9, 4.6], [8.6, 5.3], [5.8, 4.8]], 0.2), tone(c, 0.68), 0, y3, 0, null, soft); // prettier-ignore
  // ---- the deck on her keel
  const D = G.at('keel'),
    y4 = UP.keel + up;
  slabs(G, D, (x0, a, x1, b, top, t) => slabBox(B, G, K.wood, tone(wood, 1.08), { along: true, uv: 1.3 })(x0, a, x1, b, top + up, t), { t: 0.18, under: 0 }); // prettier-ignore
  edges(G, D, ([x0, z0, x1, z1]) => oars(B, [x0, y4, z0], [x1, y4, z1]));
  for (const x of [-5.6, -3.4, 3.4, 5.6]) for (const z of [-2.4, 2.4]) stick(B, K.wood, wood, x, y4 - 0.15, z, x * 0.96, y4 - 1.6, z * 1.12, 0.14); // prettier-ignore
  mast(B, UP.keel, UP.nest + 3.6);
  flight(B, G, D, up);
  nest(B, G);
  // ---- a hundred flags, from the mast to all four sides
  const n = B.lite ? 6 : 10,
    tip = UP.nest + 3.4;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU,
      [s, k] = [Math.sin(a), Math.cos(a)],
      m = 1 / Math.max(Math.abs(s), Math.abs(k));
    flags(B, s * m * (e + 0.3), i % 2 ? y1 + 0.4 : y2 + 1.2, k * m * (e + 0.3), 0, tip, 0, 16, i, 1.5);
  }
  B.put(K.cloth, raw(new THREE.PlaneGeometry(3.0, 1.7)).translate(1.6, 0, 0), bright(B, 0), 0, tip - 0.5, 0, { ry: 0.3 }, flat);
  B.put(K.cloth, raw(new THREE.CircleGeometry(0.46, 14)), bright(B, 1), 1.5, tip - 0.48, -0.44, { ry: 0.3 }, flat);
  // what leans on it, down in the street: a mast, a ladder, a great wheel
  for (const [x, z, s] of [[-w0 / 2 - 0.35, 5.2, 1], [w0 / 2 + 0.35, 4.6, -1], [w0 / 2 + 0.35, -5.4, -1]]) stick(B, K.wood, bright(B, x > 0 ? 3 : 0), x - s * 0.3, 0, z, x + s * 0.2, y2 - 0.4, z - 1.2, 0.24, 7); // prettier-ignore
  B.put(
    K.wood,
    raw(new THREE.TorusGeometry(1.5, 0.12, 6, 20)),
    rust(B),
    -w0 / 2 + 1.9,
    1.62,
    B.d / 2 + 0.42,
    { rx: -0.12 },
    soft,
  );
  for (let i = 0; i < 4; i++) B.put(K.wood, P.box(3.0, 0.09, 0.08), rust(B), -w0 / 2 + 1.9, 1.62, B.d / 2 + 0.42, { rz: (i * Math.PI) / 4, rx: -0.12 }, flat); // prettier-ignore
  crown(B, 0, tip + 0.2, 0, 1.2, 2);
  perch(B, 4.4, y4 + 0.1, 2);
  void Z, void chair;
  return tip + 1;
}
/* The nest: a floor of boards, a ring of long things woven round it, and a spyglass on a stand */
function nest(B, G) {
  const { K } = B,
    y = UP.nest + SILL,
    r = seeded(17),
    wood = board(B);
  slabs(G, G.at('nest'), (x0, a, x1, b, top, t) => slabBox(B, G, K.wood, tone(wood, 1.05), { along: true, uv: 1.3 })(x0, a, x1, b, top + SILL, t), { t: 0.14, under: 0 }); // prettier-ignore
  edges(G, G.at('nest'), ([x0, z0, x1, z1]) => Math.abs(x0) < 2.2 && Math.abs(z0) < 2.2 && Math.abs(x1) < 2.2 && Math.abs(z1) < 2.2 && oars(B, [x0, y, z0], [x1, y, z1])); // prettier-ignore
  const q = 2.5 * G.T + 0.25,
    round = (a, d) => {
      const s = Math.sin(a),
        k = Math.cos(a),
        m = d / (Math.abs(s) ** 5 + Math.abs(k) ** 5) ** 0.2;
      return [s * m, k * m];
    },
    n = B.lite ? 46 : 150;
  for (let i = 0; i < n; i++) {
    // each lies along the ring a little askew, from low within to high without
    const a = r() * TAU,
      l = 0.42 + 0.3 * r(),
      h = r(),
      d = q + 0.05 + 0.5 * h * r() + 0.15 * (1 - h),
      [x0, z0] = round(a - l / 2, d),
      [x1, z1] = round(a + l / 2, d + (r() - 0.5) * 0.35),
      yy = y - 1.0 + h * 1.95,
      dy = (r() - 0.5) * 0.7,
      c = i % 6 === 0 ? bright(B, i) : i % 6 === 1 ? rust(B) : tone(wood, 0.72 + 0.4 * r());
    stick(B, K.wood, c, x0, yy - dy, z0, x1, yy + dy, z1, 0.09 + 0.08 * r(), 5);
    if (i % 9 === 0) {
      // (some of them are oars)
      const ry = Math.atan2(-(z1 - z0), x1 - x0);
      B.put(K.plain, slab([[-0.4, -0.13], [0.3, -0.15], [0.45, 0], [0.3, 0.15], [-0.4, 0.13]], 0.05), bright(B, i / 9), x1, yy + dy, z1, { ry, rz: Math.atan2(dy * 2, Math.hypot(x1 - x0, z1 - z0)) }, soft); // prettier-ignore
    }
  }
  // what it lies on: a bowl of sticks down to the mast
  for (let i = 0; i < (B.lite ? 10 : 22); i++) {
    const a = (i / (B.lite ? 10 : 22)) * TAU,
      [x, z] = round(a, q - 0.1),
      [bx, bz] = round(a + 0.25, 1.62 * G.T);
    stick(B, K.wood, i % 5 ? tone(wood, 0.7 + 0.05 * (i % 4)) : bright(B, i), bx, y - 1.9, bz, x, y - 0.25, z, 0.15, 5);
  }
  for (const a of [0, 1, 2, 3]) stick(B, K.wood, tone(wood, 0.8), 0, y - 3.2, 0, ...((p) => [p[0], y - 0.9, p[1]])(round((a + 0.5) * (Math.PI / 2), q * 0.72)), 0.2, 7); // prettier-ignore
  // the end of a bed, and a ladder, woven in standing
  const put = B.face(...round(0.55, q + 0.1), 0.55);
  for (const s of [-1, 1]) put(K.plain, P.cyl(0.05, 0.05, 1.7, 7), '#d8b45a', s * 0.6, y + 0.5, 0, null, soft), put(K.plain, P.ball(0.1, 8, 6), '#d8b45a', s * 0.6, y + 1.4, 0, null, flat); // prettier-ignore
  for (let i = 0; i < 4; i++) put(K.plain, P.cyl(0.025, 0.025, 1.1, 5), '#d8b45a', (i - 1.5) * 0.28, y + 0.6, 0, null, flat);
  put(K.plain, P.box(1.2, 0.07, 0.07), '#d8b45a', 0, y + 1.16, 0, null, flat);
  // the spyglass
  const [sx, sz] = [-2.45, -2.3];
  for (const a of [0, 2.1, 4.2])
    stick(B, K.wood, wood, sx, y + 1.25, sz, sx + Math.sin(a) * 0.36, y, sz + Math.cos(a) * 0.36, 0.06);
  stick(B, K.plain, '#d8a840', sx + 0.4, y + 1.22, sz + 0.4, sx - 0.35, y + 1.42, sz - 0.35, 0.15, 10);
  stick(B, K.plain, '#b8862e', sx - 0.3, y + 1.4, sz - 0.3, sx - 0.62, y + 1.49, sz - 0.62, 0.2, 10);
  hang(B, 1.9, y + 1.9, 1.9, y + 2.4, bright(B, 2));
  stick(B, K.wood, wood, 0, y + 2.42, 0, 2.1, y + 2.42, 2.1, 0.08);
}
export { hang, outside, shaft, thing, umbrella, walls, within };
