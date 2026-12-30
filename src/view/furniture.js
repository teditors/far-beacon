/* Furniture (commissions 7, 8 and 10): beds, tables, hearths, looms... what the rules put in rooms, ruins and levels
   (rules/things.js; content/things.js names them). Each is built as its maker would have built it, from boards, turned
   legs, stones and cloth, so that it is known at a glance and from across the room: a hearth has a fire in it, a shelf
   things on it, a bed a pillow and a turned-down sheet.

   A model is (T, colour, thing): T is a set of tools (tools(kit) below), each adding a part of one stuff:
     T.w wood, with its grain along the part      T.s dressed stone      T.c cloth
     T.p plain colour (paint, food, paper)        T.m metal, with a glint     T.f fire: lit from within, and flickering
   In metres, standing on y = 0, facing +z. thing: { g: 0 poor, 1 middling, 2 rich; old; dom: a god's domain }.
   MODELS has them all; BROKEN has what is left of some in an abandoned place. things.js puts them in their places. */
import * as THREE from 'three';
import { P, raw } from './kit.js';
import { grid, loft, sculpt, tube } from './shape.js';
import { Q } from './quality.js';

const C = (hex) => new THREE.Color(hex);
// a colour darkened (k below 1) or lightened (above)
const dk = (hex, k) => {
  const c = C(hex).multiplyScalar(k);
  return c.setRGB(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b)).getHex();
};
const mix = (a, b, k) => C(a).lerp(C(b), k).getHex();
const WOOD = 0x8a6038,
  DARKWOOD = 0x5e4028,
  IRON = 0x46464e,
  LINEN = 0xf0e8d6,
  STRAW = 0xdcbc6a,
  GOLD = 0xd8a83c,
  SILVER = 0xd4d8e0,
  STONE = 0xa49c8c,
  SOOT = 0x2a2220,
  WAX = 0xf6ecd0,
  PAINTS = [0xb84436, 0x3f6ea0, 0x5a8a4a, 0xd29a38, 0x7a4a86, 0x3f8a86],
  BOOKS = [0x9a3430, 0x2f5a88, 0x4a7a44, 0xb07a2c, 0x54406e, 0x2f6e6a, 0x7a4a2c];

/* The stuffs (things.js's material reads them from how far along u a part's texture lies: SKIN). */
const SKIN = { wood: 0, stone: 300, cloth: 600, plain: 1000, fire: 2000 };
const round = (g) => (g.type === 'TorusGeometry' ? { edge: 0 } : null); // a ring has no corners to draw
// Fallback leaves out what is smaller than a thumb: rivets, knobs, crumbs
const tiny = (g) => {
  if (!Q.lite) return false;
  if (!g.boundingSphere) g.computeBoundingSphere();
  return g.boundingSphere.radius < 0.032;
};
const tools = (k) => {
  const add = (g, c, p, o) => tiny(g) || k.add(g, c, p, o);
  return {
    k,
    w: (g, c, p, o) => add(g, c, p, Object.assign({ uv: 1.1, along: true, skin: SKIN.wood }, o)),
    s: (g, c, p, o) => add(g, c, p, Object.assign({ uv: 0.95, skin: SKIN.stone }, o)),
    c: (g, c, p, o) => add(g, c, p, Object.assign({ uv: 0.9, skin: SKIN.cloth }, o)),
    p: (g, c, p, o) => add(g, c, p, Object.assign({ skin: SKIN.plain }, round(g), o)),
    m: (g, c, p, o) => add(g, c, p, Object.assign({ skin: SKIN.plain, gloss: 0.7 }, round(g), o)),
    f: (g, c, p, o) => k.add(g, c, p, Object.assign({ skin: SKIN.fire, edge: 0, ink: 0 }, o)),
  };
};
const lite = () => Q.lite,
  seg = (n) => (Q.lite ? Math.max(6, Math.round(n * 0.6)) : n);
const both = (f) => (f(-1), f(1));
const corners = (f) => {
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    f(a, b);
};

/* ---------- parts many share ---------- */
// four square legs under a top w by d at height h, with rails between them just under it
const legs = (T, c, w, d, h, t, rail) => {
  corners((a, b) => T.w(P.box(t, h, t), c, { x: a * (w / 2 - t / 2), y: h / 2, z: b * (d / 2 - t / 2) }));
  if (rail) {
    both((s) => T.w(P.box(w - t * 2, rail, t * 0.6), dk(c, 0.92), { y: h - rail / 2, z: s * (d / 2 - t / 2) }));
    both((s) => T.w(P.box(t * 0.6, rail, d - t * 2), dk(c, 0.92), { x: s * (w / 2 - t / 2), y: h - rail / 2 }));
  }
};
// a turned leg or post: beads and hollows
const turned = (T, c, x, z, y0, h, r) =>
  T.w(
    loft(
      [
        [1, 1.15],
        [0.86, 1.15],
        [0.82, 0.7],
        [0.7, 1.25],
        [0.56, 0.75],
        [0.3, 1.0],
        [0.16, 0.7],
        [0.1, 1.2],
        [0, 0.95],
      ].map(([t, k]) => ({ y: y0 + h * t, r: r * k })),
      { seg: 9, top: true },
    ),
    c,
    { x, z },
    { edge: 0 },
  );
// boards side by side across z making a top w by d, its upper face at y
const top = (T, c, w, d, y, t, n) => {
  if (lite()) return T.w(P.box(w, t, d), c, { y: y - t / 2 });
  for (let i = 0; i < n; i++)
    T.w(P.box(w, t, d / n - 0.006), dk(c, 0.95 + ((i * 7) % 3) * 0.05), { y: y - t / 2, z: -d / 2 + ((i + 0.5) * d) / n });
};
// a wall of upright boards w wide, y0 to y1, facing z
const upright = (T, c, w, y0, y1, z, t, n) => {
  if (lite()) return T.w(P.box(w, y1 - y0, t), c, { y: (y0 + y1) / 2, z });
  for (let i = 0; i < n; i++)
    T.w(P.box(w / n - 0.006, y1 - y0, t), dk(c, 0.95 + ((i * 5) % 3) * 0.05), {
      x: -w / 2 + ((i + 0.5) * w) / n,
      y: (y0 + y1) / 2,
      z,
    });
};
// a pillow, fat in the middle and pinched at the corners
const pillow = (T, x, y, z, w, d, c) =>
  T.c(
    sculpt(12, 6, (a, b, e) => {
      const q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.55);
      return [q(a) * w * 0.5, b * 0.075 * (1 - 0.35 * Math.abs(a * e)), q(e) * d * 0.5];
    }),
    c || 0xfaf4e6,
    { x, y: y + 0.05, z },
    { edge: 0 },
  );
// a blanket over a bed: w across, from z0 to z1, lying at y and hanging `drop` down each side, its edge in folds
const cover = (T, c, w, y, z0, z1, drop, thick, stripes) => {
  const n = lite() ? 3 : 9,
    R = [
      [-0.5, -drop],
      [-0.5, -0.03],
      [-0.44, thick],
      [-0.15, thick * 1.35],
      [0.15, thick * 1.3],
      [0.44, thick],
      [0.5, -0.03],
      [0.5, -drop],
    ];
  const at = (t, q, up) => {
    const [a, b] = R[q],
      side = q === 0 || q === R.length - 1,
      fold = side ? Math.sin(t * 21 + q) * 0.018 : 0;
    return [
      a * w + Math.sign(a) * (side ? 0.02 + fold + (up || 0) : 0),
      y + b + (side ? Math.sin(t * 9) * 0.015 : Math.sin(t * 7 + q) * 0.008) + (up || 0),
      z0 + (z1 - z0) * t,
    ];
  };
  // (the straight between two folds, so that a stripe lies on the cloth as it is drawn)
  const on = (t, q, up) => {
    const i = Math.min(n - 1, Math.floor(t * n)),
      f = t * n - i,
      A = at(i / n, q, up),
      B = at((i + 1) / n, q, up);
    return A.map((v, k) => v + (B[k] - v) * f);
  };
  T.c(
    grid(n + 1, R.length - 1, false, (r, q) => at(r / n, q)),
    c,
    {},
    { edge: 0 },
  );
  // stripes woven in: [colour, wide, ...where along it], following every fold
  if (stripes)
    for (const s of stripes.slice(2))
      T.c(
        grid(4, R.length - 1, false, (r, q) => on((s - z0) / (z1 - z0) + ((r / 3 - 0.5) * stripes[1]) / (z1 - z0), q, 0.005)),
        stripes[0],
        {},
        { ink: 0, edge: 0 },
      );
  // its foot, falling over the end
  T.c(P.box(w * 0.98, drop * 0.8 + thick, 0.03), dk(c, 0.94), { y: y + thick / 2 - drop * 0.4, z: z1 }, { edge: 0 });
};
// a jar with a mouth
const jar = (T, c, x, y, z, h, r, neck) =>
  T.p(
    loft(
      [
        { y: h, r: r * (neck || 0.6) * 1.15 },
        { y: h * 0.93, r: r * (neck || 0.6) },
        { y: h * 0.82, r: r * (neck || 0.6) * 1.02 },
        { y: h * 0.62, r: r * 0.96 },
        { y: h * 0.4, r },
        { y: h * 0.14, r: r * 0.78 },
        { y: 0, r: r * 0.6 },
      ],
      { seg: 10, top: true },
    ),
    c,
    { x, y, z },
    { edge: 0, gloss: 0.4 },
  );
// a row of books on a board at y from x0 to x1: tall and short, one leaning
const books = (T, x0, x1, y, z, seed) => {
  let x = x0,
    i = seed;
  while (x < x1 - 0.05) {
    const w = 0.045 + ((i * 13) % 5) * 0.011,
      h = 0.2 + ((i * 7) % 6) * 0.018,
      c = BOOKS[(i * 5) % 7],
      lean = i % 9 === 4 ? 0.2 : 0;
    if (i % 11 !== 6) {
      T.p(P.box(w, h, 0.2), c, { x: x + w / 2 + lean * 0.1, y: y + h / 2, z, rz: lean });
      if (!lite())
        T.p(
          P.box(w + 0.003, 0.018, 0.01),
          GOLD,
          { x: x + w / 2 + lean * 0.1, y: y + h * 0.78, z: z + 0.1, rz: lean },
          { ink: 0, edge: 0 },
        );
    }
    x += w + (lean ? 0.06 : 0.004);
    i++;
  }
};
// logs burning on a stone, and flames over them: w wide
const FLAME = [0xff6a1e, 0xffa030, 0xffe07a];
const blaze = (T, x, y, z, w, h) => {
  for (let i = 0; i < 3; i++)
    T.p(
      raw(P.cyl(w * 0.1, w * 0.11, w * 0.85, 7)).rotateZ(Math.PI / 2),
      i === 1 ? 0x6a3a22 : 0x4a2c1e,
      { x, y: y + w * (i === 2 ? 0.26 : 0.1), z: z + (i - 0.5) * w * 0.18 * (i === 2 ? 0.3 : 1), ry: (i - 1) * 0.35 },
      { ink: 0 },
    );
  for (let q = 0; q < 3; q++) {
    // three tongues within one another, each a leaf of fire on two crossed faces
    const s = [1, 0.7, 0.4][q],
      n = q === 2 ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const fx = n === 1 ? 0 : (i - 1) * w * 0.24,
        fh = h * s * (i === 1 || n === 1 ? 1 : 0.66);
      T.f(
        sculpt(8, 7, (a, b, e) => {
          const t = (b + 1) / 2,
            r = Math.sin(Math.PI * Math.pow(1 - t, 0.62)) * w * 0.2 * s;
          return [a * r + Math.sin(t * 5 + i) * w * 0.05 * t, t * fh, e * r * 0.75];
        }),
        FLAME[q],
        { x: x + fx, y: y + w * 0.12, z: z + 0.012 * q * (n === 1 ? 1 : 2) + q * w * 0.07 },
      );
    }
  }
};
// a candle standing at y, burning
const candle = (T, x, y, z, h, r, out) => {
  T.p(P.cyl(r, r * 1.06, h, 9), WAX, { x, y: y + h / 2, z }, { edge: 0 });
  if (!out)
    T.f(
      sculpt(6, 5, (a, b, e) => [a * r * 0.75 * (1 - b * 0.55), (b + 1) * r * 1.6, e * r * 0.75 * (1 - b * 0.55)]),
      0xffd86a,
      { x, y: y + h, z },
    );
};
const hoop = (T, c, r, t, p) => T.m(P.cyl(r, r, t, seg(14), 1, true), c, p, { gloss: 0.4 });
const ring = (r, t, arc) => new THREE.TorusGeometry(r, t, 5, seg(14), arc || Math.PI * 2);

/* ---------- the models ---------- */
const MODELS = {
  bed(T, c, t) {
    if (t.g === 0) {
      // straw in sacking on the floor, straws poking out, a patched blanket
      T.c(
        sculpt(14, 6, (a, b, e) => {
          const q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.45);
          return [q(a) * 0.47, 0.1 + b * 0.1, q(e) * 0.96];
        }),
        0xc8a868,
        {},
        { edge: 0 },
      );
      for (let i = 0; i < 12; i++)
        both((s) =>
          T.p(
            P.box(0.16, 0.012, 0.012),
            STRAW,
            { x: s * 0.48, y: 0.05 + (i % 3) * 0.03, z: -0.85 + i * 0.155, ry: (i * 1.7) % 1.2, rz: s * 0.3 },
            { ink: 0 },
          ),
        );
      cover(T, c, 0.96, 0.18, -0.25, 0.97, 0.12, 0.03);
      T.c(P.box(0.24, 0.012, 0.24), 0x9a5a44, { x: 0.16, y: 0.222, z: 0.35, ry: 0.2 }, { ink: 0 });
      return pillow(T, 0, 0.18, -0.7, 0.55, 0.32, 0xe0d0a8);
    }
    const rich = t.g === 2,
      wood = rich ? DARKWOOD : WOOD,
      blanket = rich ? c : mix(c, 0xa84438, 0.6);
    // the frame, its posts, and a headboard with a shaped top
    both((s) => T.w(P.box(0.06, 0.2, 1.86), wood, { x: s * 0.47, y: 0.34 }));
    T.w(P.box(0.9, 0.2, 0.06), wood, { y: 0.34, z: 0.95 });
    upright(T, dk(wood, 1.06), 0.9, 0.3, rich ? 1.2 : 0.92, -0.95, 0.045, 5);
    T.w(P.box(0.98, 0.08, 0.08), dk(wood, 1.15), { y: rich ? 1.22 : 0.95, z: -0.95 });
    if (!rich)
      corners(
        (a, b) => (
          T.w(P.box(0.085, b < 0 ? 1.02 : 0.6, 0.085), wood, { x: a * 0.47, y: b < 0 ? 0.51 : 0.3, z: b * 0.95 }),
          T.w(P.ball(0.058, 8, 6), wood, { x: a * 0.47, y: b < 0 ? 1.06 : 0.64, z: b * 0.95 })
        ),
      );
    T.c(P.box(0.8, 0.17, 1.84), LINEN, { y: 0.46 });
    const stripes = lite() ? null : [rich ? GOLD : mix(blanket, 0xf0e0b0, 0.55), 0.07, 0.15, 0.45, 0.75];
    cover(T, blanket, 0.9, 0.53, -0.32, 0.96, 0.17, 0.05, stripes);
    T.c(P.box(0.955, 0.03, 0.2), 0xfaf6ea, { y: 0.6, z: -0.37 }, { edge: 0 }); // the sheet turned down
    if (!rich) return pillow(T, 0, 0.55, -0.7, 0.66, 0.36);
    both((s) => pillow(T, s * 0.22, 0.55, -0.7, 0.42, 0.36));
    corners((a, b) => turned(T, wood, a * 0.47, b * 0.95, 0, 2.1, 0.045));
    // the canopy: a frame, a scalloped valance, and curtains tied back at the head
    T.w(P.box(1.08, 0.08, 2.04), wood, { y: 2.12 });
    T.c(P.box(1.0, 0.04, 1.96), dk(c, 0.8), { y: 2.05 }, { edge: 0 });
    const val = (len, p) =>
      T.c(
        grid(2, seg(16), false, (r, q) => [
          (q / seg(16) - 0.5) * len,
          r ? -0.17 - 0.07 * Math.abs(Math.sin((q / seg(16)) * Math.PI * 5)) : 0.02,
          0,
        ]),
        c,
        p,
        { edge: 0 },
      );
    val(1.08, { y: 2.09, z: 1.03 });
    both((s) => val(2.04, { x: s * 0.55, y: 2.09, ry: (s * Math.PI) / 2 }));
    both((s) => {
      T.c(
        loft(
          [
            { y: 2.06, rx: 0.05, rz: 0.3, z: 0.1 },
            { y: 1.5, rx: 0.05, rz: 0.22, z: 0.04 },
            { y: 1.12, rx: 0.035, rz: 0.07, z: -0.06 },
            { y: 0.8, rx: 0.045, rz: 0.12, z: -0.04 },
            { y: 0.35, rx: 0.05, rz: 0.15, z: -0.03 },
          ],
          { seg: 12, fold: (a) => 1 + 0.18 * Math.sin(a * 6) },
        ),
        c,
        { x: s * 0.53, z: -0.78 },
        { edge: 0 },
      );
      T.c(P.box(0.11, 0.05, 0.17), GOLD, { x: s * 0.53, y: 1.12, z: -0.84 });
    });
  },
  cot(T, c) {
    // canvas slung on a folding frame
    both((s) => T.w(raw(P.cyl(0.03, 0.03, 1.86, 7)).rotateX(Math.PI / 2), c, { x: s * 0.38, y: 0.38 }));
    for (const z of [-0.7, 0, 0.7])
      both((s) => T.w(P.box(0.045, 0.86, 0.045), dk(c, 0.85), { y: 0.19, z: z + s * 0.025, rz: s * 1.1 }));
    T.c(
      grid(6, 4, false, (r, q) => [(q / 4 - 0.5) * 0.76, 0.4 - 0.05 * Math.sin((q / 4) * Math.PI), (r / 5 - 0.5) * 1.8]),
      0xd8c8a0,
      {},
      { edge: 0 },
    );
    cover(T, 0x8a7a54, 0.86, 0.4, -0.1, 0.88, 0.1, 0.03);
    pillow(T, 0, 0.38, -0.68, 0.5, 0.28);
  },
  cradle(T, c) {
    for (const z of [-0.3, 0.3]) T.w(raw(ring(0.42, 0.025, Math.PI * 0.6)).rotateZ(Math.PI * 1.2), c, { y: 0.44, z });
    both((s) => T.w(P.box(0.03, 0.34, 0.8), c, { x: s * 0.24, y: 0.3, rz: -s * 0.18 }));
    both((s) => T.w(P.box(0.5, s < 0 ? 0.52 : 0.32, 0.03), dk(c, 1.08), { y: s < 0 ? 0.4 : 0.3, z: s * 0.4 }));
    T.w(raw(P.cyl(0.29, 0.29, 0.28, 12, 1, true)).rotateX(Math.PI / 2), dk(c, 0.92), { y: 0.5, z: -0.3, sy: 0.75 });
    cover(T, 0x7fa0c4, 0.4, 0.36, -0.1, 0.38, 0.03, 0.05);
    pillow(T, 0, 0.36, -0.24, 0.3, 0.2);
  },
  table(T, c, t) {
    if (t.g === 0) {
      // boards on two crossed trestles
      both(
        (s) => (
          both((q) => T.w(P.box(0.06, 0.92, 0.06), dk(c, 0.8), { x: s * 0.42, y: 0.36, z: 0, rx: q * 0.6 })),
          T.w(P.box(0.05, 0.06, 0.7), dk(c, 0.85), { x: s * 0.42, y: 0.71 })
        ),
      );
      T.w(P.box(0.84, 0.05, 0.05), dk(c, 0.8), { y: 0.36 });
      return top(T, c, 1.18, 0.75, 0.78, 0.045, 3);
    }
    if (t.g === 2) {
      corners((a, b) => turned(T, dk(c, 0.72), a * 0.48, b * 0.29, 0, 0.66, 0.05));
      T.w(P.box(1.04, 0.1, 0.62), dk(c, 0.76), { y: 0.69 });
      T.w(P.box(1.2, 0.045, 0.8), dk(c, 0.9), { y: 0.757 }, { gloss: 0.3 });
      // a runner of linen, falling over both sides, with a fringe
      T.c(P.box(0.44, 0.01, 0.82), 0xf4ecd8, { y: 0.782 }, { edge: 0 });
      both(
        (s) => (
          T.c(P.box(0.44, 0.2, 0.012), 0xf4ecd8, { y: 0.685, z: s * 0.411 }, { edge: 0 }),
          T.c(P.box(0.44, 0.035, 0.016), 0xa84438, { y: 0.61, z: s * 0.411 }, { ink: 0, edge: 0 })
        ),
      );
      return;
    }
    legs(T, dk(c, 0.85), 1.05, 0.66, 0.72, 0.085, 0.1);
    top(T, c, 1.18, 0.78, 0.78, 0.055, 4);
  },
  longtable(T, c) {
    both((s) => {
      T.w(P.box(0.12, 0.66, 0.5), dk(c, 0.82), { x: s * 0.92, y: 0.38 });
      T.w(P.box(0.18, 0.09, 0.78), dk(c, 0.76), { x: s * 0.92, y: 0.045 });
      T.w(P.box(0.16, 0.08, 0.74), dk(c, 0.76), { x: s * 0.92, y: 0.68 });
    });
    T.w(P.box(2.0, 0.12, 0.06), dk(c, 0.86), { y: 0.3 });
    both((s) => T.w(P.box(0.05, 0.2, 0.09), dk(c, 0.7), { x: s * 1.03, y: 0.3 })); // the wedge through the stretcher
    top(T, c, 2.42, 0.86, 0.78, 0.065, 4);
    both((s) => T.w(P.box(0.07, 0.068, 0.87), dk(c, 0.84), { x: s * 1.17, y: 0.747 }));
  },
  bench(T, c) {
    both(
      (s) => (
        T.w(P.box(0.07, 0.4, 0.3), dk(c, 0.82), { x: s * 0.52, y: 0.2 }),
        T.p(P.box(0.074, 0.13, 0.11), SOOT, { x: s * 0.52, y: 0.065 }, { ink: 0 })
      ),
    );
    T.w(P.box(1.04, 0.09, 0.04), dk(c, 0.88), { y: 0.33 });
    top(T, c, 1.42, 0.35, 0.45, 0.055, 2);
  },
  chair(T, c, t) {
    if (t.g === 2) {
      // a carved chair: arms, a red cushion, a high back with a rounded crest
      both(
        (s) => (
          turned(T, c, s * 0.23, 0.2, 0, 0.72, 0.034), T.w(P.box(0.055, 1.38, 0.055), c, { x: s * 0.23, y: 0.69, z: -0.21 })
        ),
      );
      T.w(P.box(0.52, 0.07, 0.48), c, { y: 0.4 });
      T.c(
        sculpt(10, 5, (a, b, e) => {
          const q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.5);
          return [q(a) * 0.23, b * 0.05, q(e) * 0.21];
        }),
        0xa83a36,
        { y: 0.46 },
        { edge: 0 },
      );
      T.w(P.box(0.4, 0.06, 0.04), dk(c, 1.2), { y: 0.6, z: -0.21 });
      T.c(P.box(0.36, 0.5, 0.045), 0xa83a36, { y: 0.9, z: -0.205 });
      T.w(raw(P.cyl(0.26, 0.26, 0.055, 14, 1, false, -Math.PI / 2, Math.PI)).rotateX(-Math.PI / 2), dk(c, 1.2), {
        y: 1.2,
        z: -0.21,
        sy: 0.7,
      });
      T.m(P.ball(0.045, 8, 6), GOLD, { y: 1.28, z: -0.17 });
      both(
        (s) => (
          T.w(P.box(0.06, 0.045, 0.48), dk(c, 1.12), { x: s * 0.24, y: 0.72, z: 0.02 }),
          T.m(P.ball(0.045, 8, 6), GOLD, { x: s * 0.23, y: 1.41, z: -0.21 })
        ),
      );
      return;
    }
    const m = t.g === 1;
    both(
      (s) => (
        T.w(P.box(0.05, 0.44, 0.05), c, { x: s * 0.19, y: 0.22, z: 0.18 }),
        T.w(P.box(0.05, m ? 1.0 : 0.86, 0.05), c, { x: s * 0.19, y: m ? 0.5 : 0.43, z: -0.19, rx: 0 })
      ),
    );
    both((s) => T.w(P.box(0.03, 0.035, 0.36), dk(c, 0.88), { x: s * 0.19, y: 0.18 }));
    T.w(P.box(0.36, 0.035, 0.03), dk(c, 0.88), { y: 0.24, z: 0.18 });
    if (m) {
      // a ladder back and a seat of woven rush
      T.c(P.box(0.45, 0.05, 0.43), 0xcaa65a, { y: 0.45 });
      if (!lite()) both((s) => T.c(P.box(0.55, 0.012, 0.02), 0xa07c3c, { y: 0.476, ry: s * 0.76 }, { ink: 0, edge: 0 }));
      for (const y of [0.62, 0.77, 0.92]) T.w(P.box(0.36, 0.075, 0.025), dk(c, 1.12), { y, z: -0.19 });
    } else {
      T.w(P.box(0.45, 0.045, 0.43), dk(c, 1.05), { y: 0.45 });
      upright(T, dk(c, 1.05), 0.38, 0.56, 0.88, -0.19, 0.03, 3);
    }
  },
  stool(T, c) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5;
      T.w(P.cyl(0.024, 0.032, 0.45, 7), dk(c, 0.84), {
        x: Math.sin(a) * 0.12,
        y: 0.21,
        z: Math.cos(a) * 0.12,
        rx: -Math.cos(a) * 0.2,
        rz: Math.sin(a) * 0.2,
      });
    }
    T.w(P.cyl(0.185, 0.17, 0.055, seg(14)), c, { y: 0.425 });
  },
  chest(T, c, t) {
    const rich = t.g === 2,
      poor = t.g === 0,
      band = rich ? GOLD : IRON;
    // boards, a rounded lid, straps over it and a lock
    if (lite()) T.w(P.box(0.88, 0.36, 0.48), c, { y: 0.2 });
    else for (let i = 0; i < 3; i++) T.w(P.box(0.88, 0.115, 0.48), dk(c, 0.94 + (i % 2) * 0.08), { y: 0.085 + i * 0.12 });
    if (poor) T.w(P.box(0.92, 0.06, 0.52), dk(c, 1.08), { y: 0.41 });
    else {
      T.w(
        raw(P.cyl(0.26, 0.26, 0.9, seg(14), 1, false, 0, Math.PI)).rotateZ(Math.PI / 2),
        dk(c, 1.1),
        { y: 0.385, sy: 0.82 },
        { along: true },
      );
      T.p(P.box(0.88, 0.02, 0.5), dk(c, 0.5), { y: 0.383 });
    }
    if (poor) {
      both((s) => T.p(P.box(0.03, 0.05, 0.3), 0xb89a5a, { x: s * 0.45, y: 0.28 }));
      return T.p(raw(ring(0.045, 0.014)), 0xb89a5a, { y: 0.33, z: 0.255 });
    }
    for (const x of rich ? [-0.41, 0, 0.41] : [-0.3, 0.3]) {
      T.m(P.box(0.075, 0.37, 0.5), band, { x, y: 0.2 }, { gloss: 0.4 });
      T.m(
        raw(P.cyl(0.27, 0.27, 0.075, seg(14), 1, false, 0, Math.PI)).rotateZ(Math.PI / 2),
        band,
        { x, y: 0.385, sy: 0.82 },
        { gloss: 0.4 },
      );
    }
    T.m(P.box(0.15, 0.17, 0.03), GOLD, { y: 0.34, z: 0.255 });
    T.p(P.box(0.024, 0.06, 0.035), SOOT, { y: 0.32, z: 0.258 }, { ink: 0 });
    if (rich)
      both((s) =>
        T.p(raw(P.cyl(0.09, 0.09, 0.012, 4)).rotateX(Math.PI / 2), 0xf0c050, { x: s * 0.2, y: 0.19, z: 0.245 }, { ink: 0 }),
      );
    both((s) => T.m(raw(ring(0.055, 0.013)).rotateY(Math.PI / 2), band, { x: s * 0.46, y: 0.25 }));
  },
  shelf(T, c, t) {
    // jars, folded cloths, a box, a loaf... below; the top is left for the small things the rules set there
    both((s) => T.w(P.box(0.05, 1.52, 0.33), dk(c, 0.9), { x: s * 0.54, y: 0.76 }));
    for (const y of [0.1, 0.55, 1.0, 1.48]) T.w(P.box(1.1, 0.045, 0.33), dk(c, 1.08), { y });
    upright(T, dk(c, 0.7), 1.05, 0.08, 1.46, -0.15, 0.02, 5);
    if (t.bare) return;
    jar(T, 0xb8683c, -0.4, 0.57, 0, 0.27, 0.1);
    jar(T, 0x4a7a86, -0.17, 0.57, 0.02, 0.2, 0.085, 0.75);
    jar(T, 0xe0d4b8, 0.03, 0.57, -0.02, 0.24, 0.075, 0.5);
    T.w(P.box(0.3, 0.2, 0.24), 0xb08850, { x: 0.33, y: 0.67 });
    for (let i = 0; i < 4; i++)
      T.c(P.box(0.3, 0.05, 0.24), [0xb84436, LINEN, 0x4a6e96, LINEN][i], { x: -0.32, y: 1.05 + i * 0.054 }, { edge: 0 });
    jar(T, 0x7a9a4a, 0.02, 1.02, 0, 0.26, 0.07, 0.35);
    jar(T, 0xb8683c, 0.2, 1.02, 0.02, 0.18, 0.08, 0.8);
    jar(T, 0xd8b050, 0.4, 1.02, 0, 0.25, 0.09);
    T.c(raw(P.cyl(0.18, 0.13, 0.22, seg(12))), 0xc89a54, { x: -0.3, y: 0.24 }); // a basket
    for (let i = 0; i < 5; i++)
      T.p(
        P.ball(0.055, 7, 5),
        i % 2 ? 0xc84030 : 0xd8a038,
        { x: -0.3 + Math.sin(i * 1.3) * 0.09, y: 0.37, z: Math.cos(i * 1.3) * 0.08 },
        { ink: 0 },
      );
    jar(T, 0x8a5a3a, 0.24, 0.12, 0, 0.34, 0.15, 0.62);
  },
  cupboard(T, c) {
    T.w(P.box(1, 1.52, 0.46), dk(c, 0.85), { y: 0.86 });
    corners((a, b) => T.w(P.box(0.09, 0.12, 0.09), dk(c, 0.7), { x: a * 0.43, y: 0.06, z: b * 0.17 }));
    both((s) => {
      // each door: a frame round a panel painted with a flower
      const x = s * 0.245;
      T.w(P.box(0.45, 1.36, 0.035), dk(c, 1.12), { x, y: 0.86, z: 0.235 });
      for (const [y, h] of [
        [1.2, 0.5],
        [0.52, 0.52],
      ]) {
        T.p(P.box(0.31, h, 0.012), mix(c, 0x3f6e70, 0.62), { x, y, z: 0.256 });
        if (lite()) continue;
        T.p(P.box(0.02, h * 0.55, 0.008), 0x86b060, { x, y: y - 0.04, z: 0.264 }, { ink: 0, edge: 0 });
        for (let i = 0; i < 5; i++)
          T.p(
            raw(P.cyl(0.034, 0.034, 0.008, 7)).rotateX(Math.PI / 2),
            0xe88a5a,
            { x: x + Math.sin(i * 1.257) * 0.045, y: y + h * 0.24 + Math.cos(i * 1.257) * 0.045, z: 0.266 },
            { ink: 0, edge: 0 },
          );
        T.p(
          raw(P.cyl(0.024, 0.024, 0.01, 7)).rotateX(Math.PI / 2),
          0xf4d060,
          { x, y: y + h * 0.24, z: 0.268 },
          { ink: 0, edge: 0 },
        );
      }
      T.m(P.ball(0.025, 8, 6), GOLD, { x: s * 0.05, y: 0.86, z: 0.275 });
    });
    T.w(P.box(1.12, 0.07, 0.56), dk(c, 1.05), { y: 1.66 });
    T.w(P.box(1.04, 0.05, 0.5), dk(c, 0.92), { y: 1.605 });
  },
  bookcase(T, c) {
    both((s) => T.w(P.box(0.06, 1.95, 0.36), dk(c, 0.95), { x: s * 0.52, y: 0.975 }));
    upright(T, dk(c, 0.6), 1.0, 0.05, 1.92, -0.16, 0.02, 4);
    const ys = [0.09, 0.47, 0.85, 1.23, 1.6];
    for (const y of ys) T.w(P.box(1.0, 0.04, 0.33), dk(c, 1.15), { y });
    ys.forEach((y, i) => {
      if (i === 2) {
        // a gap in the row, with a skull-sized globe and books laid flat
        books(T, -0.48, -0.08, y + 0.02, 0.02, 3);
        for (let q = 0; q < 3; q++)
          T.p(P.box(0.24, 0.045, 0.18), BOOKS[(q * 3 + 1) % 7], { x: 0.12, y: y + 0.045 + q * 0.047, z: 0.03, ry: q * 0.2 });
        T.m(P.ball(0.09, 12, 8), 0x3f7a9a, { x: 0.37, y: y + 0.15, z: 0.03 });
        T.m(P.cyl(0.03, 0.06, 0.05, 8), GOLD, { x: 0.37, y: y + 0.045, z: 0.03 });
      } else books(T, -0.48, 0.47, y + 0.02, 0.02, i * 5 + 1);
    });
    T.w(P.box(1.16, 0.07, 0.42), dk(c, 1.05), { y: 1.965 });
  },
  hearth(T, c) {
    // jambs of dressed stone, an arch over the fire, a shelf of oak, the breast tapering up into the roof
    both((s) => T.s(P.box(0.34, 0.92, 0.6), c, { x: s * 0.58, y: 0.46 }));
    T.s(P.box(1.0, 0.94, 0.08), dk(c, 0.36), { y: 0.47, z: -0.27 }, { edge: 0 });
    both((s) => T.p(P.box(0.02, 0.92, 0.5), dk(c, 0.42), { x: s * 0.405, y: 0.46, z: 0 }, { edge: 0, ink: 0 }));
    T.s(P.box(1.6, 0.09, 0.78), dk(c, 0.8), { y: 0.045, z: 0.04 });
    if (lite()) T.s(P.box(1.5, 0.3, 0.6), c, { y: 1.05 });
    else {
      // the arch, stone by stone
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.27;
        T.p(P.box(0.145, i ? 0.26 : 0.32, 0.64), dk(c, i % 2 ? 1.12 : 0.98), {
          x: Math.sin(a) * 0.62,
          y: 0.32 + Math.cos(a) * 0.68,
          z: 0.01,
          rz: -a,
        });
      }
      T.s(P.box(1.5, 0.22, 0.56), c, { y: 1.08 });
    }
    T.w(P.box(1.72, 0.1, 0.7), 0x7a5230, { y: 1.2, z: 0.02 });
    both((s) => T.w(P.box(0.12, 0.16, 0.12), 0x6a4628, { x: s * 0.62, y: 1.08, z: 0.31 }));
    T.s(
      loft(
        [
          { y: 2.9, rx: 0.42, rz: 0.24, z: -0.06, n: 12 },
          { y: 1.7, rx: 0.46, rz: 0.27, z: -0.03, n: 12 },
          { y: 1.25, rx: 0.68, rz: 0.29, z: -0.01, n: 12 },
        ],
        { seg: 24, exact: true },
      ),
      c,
      {},
      { flat: true },
    );
    // iron dogs, and the fire
    both(
      (s) => (
        T.m(P.box(0.035, 0.24, 0.035), IRON, { x: s * 0.27, y: 0.21, z: 0.2 }),
        T.m(P.ball(0.035, 7, 5), IRON, { x: s * 0.27, y: 0.35, z: 0.2 })
      ),
    );
    blaze(T, 0, 0.1, 0, 0.56, 0.52);
    if (lite()) return;
    // a pot on its crane, and the poker leaning by
    T.m(P.box(0.5, 0.025, 0.025), IRON, { x: -0.12, y: 0.86, z: 0.12 });
    T.w(P.cyl(0.012, 0.012, 0.7, 5), IRON, { x: 0.68, y: 0.44, z: 0.36, rz: 0.1, rx: -0.1 });
  },
  stove(T, c) {
    // a stove of glazed tiles, on feet, its little door glowing
    T.p(P.box(0.8, 0.84, 0.66), dk(c, 0.72), { y: 0.48 });
    if (!lite())
      for (const y of [0.24, 0.5, 0.76])
        for (let i = 0; i < 3; i++) {
          if (i === 1 && y < 0.7) continue;
          T.m(P.box(0.23, 0.23, 0.02), (i + y * 10) & 1 ? 0x4f8a8a : 0x74aaa4, { x: (i - 1) * 0.255, y, z: 0.335 });
          T.p(
            raw(P.cyl(0.05, 0.05, 0.008, 4)).rotateX(Math.PI / 2),
            0xf0e6cc,
            { x: (i - 1) * 0.255, y, z: 0.348 },
            { ink: 0, edge: 0 },
          );
        }
    T.m(P.box(0.27, 0.4, 0.035), IRON, { y: 0.36, z: 0.34 });
    for (let i = 0; i < 3; i++) T.f(P.box(0.17, 0.035, 0.012), 0xff9a34, { y: 0.29 + i * 0.075, z: 0.361 });
    T.p(P.box(0.9, 0.07, 0.74), dk(c, 0.92), { y: 0.88 });
    corners((a, b) => T.m(P.box(0.08, 0.1, 0.08), IRON, { x: a * 0.33, y: 0.05, z: b * 0.26 }));
    T.m(P.cyl(0.085, 0.085, 1.9, seg(10)), IRON, { y: 1.85, z: -0.18 });
    for (const y of [1.3, 2.0]) T.m(P.cyl(0.1, 0.1, 0.05, seg(10)), dk(IRON, 1.25), { y, z: -0.18 });
  },
  barrel(T, c) {
    T.w(
      loft(
        [
          { y: 1, r: 0.25 },
          { y: 0.8, r: 0.3 },
          { y: 0.5, r: 0.33 },
          { y: 0.2, r: 0.3 },
          { y: 0, r: 0.25 },
        ],
        { seg: seg(14), exact: true },
      ),
      c,
      {},
    );
    T.w(P.cyl(0.232, 0.232, 0.02, seg(14)), dk(c, 1.2), { y: 0.965 });
    for (const [y, r] of [
      [0.93, 0.275],
      [0.7, 0.327],
      [0.3, 0.327],
      [0.07, 0.275],
    ])
      hoop(T, IRON, r, 0.05, { y });
    T.w(raw(P.cyl(0.03, 0.02, 0.12, 7)).rotateX(Math.PI / 2), 0xd0a860, { y: 0.26, z: 0.37 }); // a spigot
    T.w(P.box(0.02, 0.09, 0.02), 0xd0a860, { y: 0.31, z: 0.39 });
  },
  crate(T, c) {
    T.w(P.box(0.64, 0.64, 0.64), dk(c, 0.5), { y: 0.34 }, { edge: 0, ink: 0 });
    for (let a = 0; a < 4; a++) {
      const ry = (a * Math.PI) / 2,
        at = (x, y, z) => ({ x: x * Math.cos(ry) + z * Math.sin(ry), y, z: -x * Math.sin(ry) + z * Math.cos(ry), ry });
      if (lite()) T.w(P.box(0.68, 0.66, 0.03), c, at(0, 0.34, 0.325));
      else
        for (let i = 0; i < 4; i++) T.w(P.box(0.68, 0.15, 0.03), dk(c, 0.95 + (i % 2) * 0.08), at(0, 0.085 + i * 0.172, 0.325));
      both((s) => T.w(P.box(0.09, 0.69, 0.035), dk(c, 0.82), at(s * 0.29, 0.345, 0.35)));
    }
    top(T, dk(c, 1.05), 0.7, 0.7, 0.71, 0.03, 4);
  },
  sack(T, c) {
    T.c(
      loft(
        [
          { y: 0.74, r: 0.15 },
          { y: 0.7, r: 0.12 },
          { y: 0.62, r: 0.065 },
          { y: 0.54, r: 0.14 },
          { y: 0.4, rx: 0.25, rz: 0.21 },
          { y: 0.2, rx: 0.29, rz: 0.24 },
          { y: 0.05, rx: 0.28, rz: 0.23 },
          { y: 0, rx: 0.24, rz: 0.2 },
        ],
        { seg: 14, top: true, fold: (a, t) => 1 + (t < 0.55 ? 0.1 : 0.02) * Math.sin(a * 7) },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.p(raw(ring(0.07, 0.018)).rotateX(Math.PI / 2), 0x8a6a3a, { y: 0.62 }, { ink: 0 });
    // an ear of wheat stamped on it, and a scatter of grain
    T.p(P.box(0.014, 0.2, 0.01), 0x8a6430, { y: 0.27, z: 0.236, rx: -0.12 }, { ink: 0, edge: 0 });
    for (let i = 0; i < 6; i++)
      T.p(
        P.box(0.05, 0.02, 0.01),
        0x8a6430,
        { x: (i % 2 ? 1 : -1) * 0.026, y: 0.25 + (i >> 1) * 0.045, z: 0.234, rz: (i % 2 ? 1 : -1) * 0.7, rx: -0.12 },
        { ink: 0, edge: 0 },
      );
    for (let i = 0; i < 6; i++)
      T.p(P.ball(0.018, 5, 4), 0xe0bc60, { x: 0.2 + (i % 3) * 0.05, y: 0.008, z: 0.22 - (i >> 1) * 0.04 }, { ink: 0, edge: 0 });
  },
  rug(T, c, t) {
    const flat = { ink: 0, edge: 0 };
    if (t.g === 0) {
      // a round mat of plaited rush
      for (let i = 0; i < 5; i++)
        T.c(
          P.cyl(0.62 - i * 0.12, 0.62 - i * 0.12, 0.01, seg(22)),
          i % 2 ? dk(c, 0.8) : c,
          { y: 0.008 + i * 0.003, sx: 1.4 },
          flat,
        );
      return;
    }
    const a = c,
      b = t.g === 2 ? GOLD : 0xe8d2a0,
      e = t.g === 2 ? 0x2f4a72 : 0x3f6470,
      slab = (w, d, col, i, o) => T.c(P.box(w, 0.006, d), col, Object.assign({ y: 0.008 + i * 0.003 }, o), flat);
    slab(1.8, 1.2, a, 0);
    slab(1.62, 1.02, b, 1);
    slab(1.54, 0.94, e, 2);
    slab(1.3, 0.7, a, 3);
    // diamonds down the middle, small ones in the border
    for (const x of [-0.42, 0, 0.42]) {
      T.c(P.cyl(0.25, 0.25, 0.006, 4), b, { x, y: 0.02, sx: 0.82 }, flat);
      T.c(P.cyl(0.17, 0.17, 0.006, 4), e, { x, y: 0.023, sx: 0.82 }, flat);
      T.c(P.cyl(0.08, 0.08, 0.006, 4), b, { x, y: 0.026, sx: 0.82 }, flat);
    }
    if (lite()) return;
    for (let i = 0; i < 9; i++)
      both((s) => T.c(P.cyl(0.045, 0.045, 0.006, 4), b, { x: -0.68 + i * 0.17, y: 0.018, z: s * 0.41 }, flat));
    for (let i = 0; i < 14; i++)
      both((s) => T.c(P.box(0.08, 0.006, 0.02), 0xf0e4c4, { x: s * 0.935, y: 0.007, z: -0.56 + i * 0.086 }, flat)); // a fringe
  },
  curtain(T, c) {
    T.w(raw(P.cyl(0.022, 0.022, 1.44, 7)).rotateZ(Math.PI / 2), WOOD, { y: 2.2 });
    both((s) => {
      T.m(P.ball(0.045, 8, 6), GOLD, { x: s * 0.74, y: 2.2 });
      T.c(
        grid(5, seg(18), false, (r, q) => {
          const u = q / seg(18),
            y = [2.18, 1.6, 1.15, 0.7, 0.18][r],
            pinch = [1, 0.85, 0.5, 0.72, 0.86][r];
          return [s * (0.64 - 0.56 * u * pinch), y, Math.sin(u * Math.PI * 9) * 0.035 * (r ? 1 : 0.6)];
        }),
        c,
        {},
        { edge: 0 },
      );
      T.c(P.box(0.34, 0.05, 0.1), GOLD, { x: s * 0.5, y: 1.15 });
    });
  },
  tapestry(T, c) {
    T.w(raw(P.cyl(0.025, 0.025, 1.8, 7)).rotateZ(Math.PI / 2), WOOD, { y: 2.54 });
    both((s) => T.m(P.ball(0.05, 8, 6), GOLD, { x: s * 0.92, y: 2.54 }));
    const z = 0.02,
      o = { ink: 0, edge: 0 };
    T.c(P.box(1.62, 1.9, 0.02), GOLD, { y: 1.57 });
    T.c(P.box(1.5, 1.78, 0.02), c, { y: 1.57, z: 0.006 }, o);
    // woven on it: a hill, a white hart under a gold sun, and a tree
    T.c(P.box(1.26, 1.36, 0.02), 0x2f4870, { y: 1.6, z: 0.012 }, o);
    T.c(
      grid(2, 14, false, (r, q) => [
        (q / 14 - 0.5) * 1.26,
        r ? 0.92 : 1.06 + 0.17 * Math.sin((q / 14) * Math.PI * 1.15 + 0.1),
        0.024,
      ]),
      0x4f7a48,
      {},
      o,
    );
    T.c(raw(P.cyl(0.13, 0.13, 0.02, 14)).rotateX(Math.PI / 2), 0xf4c850, { x: 0.36, y: 2.06, z: z + 0.004 }, o);
    const hart = 0xf4ecdc;
    T.c(
      sculpt(10, 6, (a, b, e) => [a * 0.23, b * 0.1, e * 0.012]),
      hart,
      { x: 0.05, y: 1.5, z: z + 0.012 },
      o,
    );
    for (const x of [-0.12, -0.05, 0.17, 0.22]) T.c(P.box(0.03, 0.28, 0.012), hart, { x, y: 1.32, z: z + 0.012 }, o);
    T.c(P.box(0.08, 0.24, 0.012), hart, { x: -0.2, y: 1.64, z: z + 0.012, rz: 0.5 }, o);
    T.c(
      sculpt(8, 5, (a, b, e) => [a * 0.09, b * 0.05, e * 0.012]),
      hart,
      { x: -0.29, y: 1.75, z: z + 0.012 },
      o,
    );
    for (const [x, r] of [
      [-0.2, -0.5],
      [-0.28, 0.3],
    ])
      T.c(P.box(0.022, 0.26, 0.012), GOLD, { x, y: 1.9, z: z + 0.012, rz: r }, o),
        T.c(P.box(0.02, 0.12, 0.012), GOLD, { x: x - 0.04, y: 1.93, z: z + 0.012, rz: 0.9 }, o);
    T.c(P.box(0.05, 0.42, 0.012), 0x6a4628, { x: -0.5, y: 1.36, z: z + 0.012 }, o);
    T.c(raw(P.cyl(0.17, 0.17, 0.014, 9)).rotateX(Math.PI / 2), 0x74a058, { x: -0.48, y: 1.62, z: z + 0.014 }, o);
    for (let i = 0; i < (lite() ? 0 : 12); i++) T.c(P.box(0.03, 0.1, 0.015), 0xf0e0b0, { x: -0.74 + i * 0.1345, y: 0.57 }, o);
  },
  loom(T, c) {
    // an upright loom: posts, rollers, the warp threads, and the cloth half woven with its pattern
    both(
      (s) => (
        T.w(P.box(0.08, 1.75, 0.09), c, { x: s * 0.6, y: 0.875, z: -0.2 }),
        T.w(P.box(0.08, 0.09, 0.72), dk(c, 0.88), { x: s * 0.6, y: 0.045, z: 0.05 }),
        T.w(P.box(0.06, 0.8, 0.06), dk(c, 0.9), { x: s * 0.6, y: 0.36, z: 0.1, rx: -0.7 })
      ),
    );
    for (const y of [1.62, 0.5]) T.w(raw(P.cyl(0.055, 0.055, 1.34, 9)).rotateZ(Math.PI / 2), dk(c, 1.1), { y, z: -0.17 });
    T.w(P.box(1.3, 0.05, 0.05), dk(c, 0.9), { y: 1.18, z: -0.1 });
    for (let i = 0; i < (lite() ? 7 : 20); i++)
      T.p(
        P.box(0.009, 0.62, 0.009),
        0xf4ead0,
        { x: -0.49 + i * (lite() ? 0.163 : 0.0516), y: 1.3, z: -0.13 },
        { ink: 0, edge: 0 },
      );
    T.c(P.box(1.03, 0.5, 0.02), 0xb84436, { y: 0.77, z: -0.13 });
    for (const [y, col] of [
      [0.98, 0xf0d890],
      [0.9, 0x3f6ea0],
      [0.72, 0xf0d890],
      [0.64, 0x3f6ea0],
    ])
      T.c(P.box(1.032, 0.035, 0.024), col, { y, z: -0.13 }, { ink: 0, edge: 0 });
    for (let i = 0; i < 6; i++)
      T.c(
        raw(P.cyl(0.045, 0.045, 0.026, 4)).rotateX(Math.PI / 2),
        0xf0d890,
        { x: -0.42 + i * 0.168, y: 0.81, z: -0.13 },
        { ink: 0, edge: 0 },
      );
    T.c(P.ball(0.075, 9, 7), 0x3f6ea0, { x: 0.35, y: 0.08, z: 0.2 });
    T.c(P.ball(0.065, 9, 7), 0xe0b850, { x: 0.18, y: 0.07, z: 0.26 });
    T.w(P.box(0.7, 0.04, 0.2), dk(c, 1.05), { y: 0.42, z: 0.26 }); // the weaver's seat
    both((s) => T.w(P.box(0.05, 0.4, 0.18), dk(c, 0.85), { x: s * 0.28, y: 0.2, z: 0.26 }));
  },
  wheel(T, c) {
    // a spinning wheel: slanting bed on three legs, the great wheel at one end, the spindle and its wool at the other
    T.w(P.box(0.82, 0.07, 0.17), c, { y: 0.42, rz: -0.14 });
    for (const [x, z] of [
      [-0.32, 0],
      [0.3, 0.12],
      [0.3, -0.12],
    ])
      T.w(P.cyl(0.02, 0.028, x < 0 ? 0.5 : 0.38, 7), dk(c, 0.85), {
        x: x * 1.08,
        y: x < 0 ? 0.23 : 0.18,
        z: z * 1.2,
        rx: z * 1.4,
        rz: x < 0 ? -0.15 : 0.1,
      });
    both((s) => T.w(P.cyl(0.018, 0.022, 0.56, 7), dk(c, 0.9), { x: 0.2, y: 0.62, z: s * 0.08 }));
    T.w(ring(0.35, 0.03), dk(c, 1.1), { x: 0.2, y: 0.86 });
    for (let i = 0; i < 4; i++)
      T.w(P.box(0.022, 0.68, 0.022), dk(c, 0.95), { x: 0.2, y: 0.86, rz: (i * Math.PI) / 4 }, { edge: 0 });
    T.w(raw(P.cyl(0.05, 0.05, 0.12, 8)).rotateX(Math.PI / 2), dk(c, 0.8), { x: 0.2, y: 0.86 });
    T.w(P.cyl(0.018, 0.022, 0.42, 7), dk(c, 0.9), { x: -0.3, y: 0.66 });
    T.w(P.cyl(0.014, 0.018, 0.5, 7), dk(c, 0.9), { x: -0.4, y: 0.72 });
    T.c(
      sculpt(8, 6, (a, b, e) => [a * 0.09 * (1 - b * 0.35), b * 0.16, e * 0.09 * (1 - b * 0.35)]),
      0xf6f0e0,
      { x: -0.4, y: 1.06 },
      { edge: 0 },
    );
    T.c(raw(P.cyl(0.045, 0.045, 0.13, 9)).rotateX(Math.PI / 2), 0xf0e2c0, { x: -0.3, y: 0.86 });
    both((s) =>
      T.p(
        tube(
          [
            [-0.3, 0.86 + s * 0.045, 0, 0.005],
            [0.2, 0.86 + s * 0.35, 0, 0.005],
          ],
          { seg: 4 },
        ),
        0xf0e2c0,
        {},
        { ink: 0, edge: 0 },
      ),
    );
  },
  anvil(T, c) {
    T.w(P.cyl(0.21, 0.24, 0.44, seg(12)), 0x7a5634, { y: 0.22 });
    hoop(T, dk(IRON, 0.8), 0.225, 0.05, { y: 0.34 });
    T.p(P.cyl(0.19, 0.19, 0.01, seg(12)), 0xc89a5e, { y: 0.443 }, { ink: 0 });
    // the foot, the waist, the face, the heel and the horn
    T.m(
      loft(
        [
          { y: 0.62, rx: 0.14, rz: 0.1, n: 5 },
          { y: 0.56, rx: 0.1, rz: 0.075, n: 5 },
          { y: 0.5, rx: 0.12, rz: 0.09, n: 5 },
          { y: 0.44, rx: 0.2, rz: 0.13, n: 5 },
        ],
        { seg: 12 },
      ),
      c,
      {},
    );
    T.m(P.box(0.4, 0.15, 0.2), dk(c, 1.12), { x: -0.05, y: 0.69 });
    T.m(P.box(0.41, 0.025, 0.21), dk(c, 1.6), { x: -0.05, y: 0.775 });
    T.m(
      tube(
        [
          [0.14, 0.7, 0, 0.085],
          [0.26, 0.715, 0, 0.066],
          [0.36, 0.74, 0, 0.036],
          [0.43, 0.765, 0, 0.01],
        ],
        { seg: 9 },
      ),
      dk(c, 1.2),
      {},
      { edge: 0 },
    );
  },
  forge(T, c) {
    // a brick bed heaped with glowing coals, a hood over it, and the bellows at its side
    T.s(P.box(1.3, 0.8, 0.86), c, { y: 0.4 });
    T.s(P.box(1.38, 0.1, 0.94), dk(c, 0.82), { y: 0.84 });
    T.p(P.box(1.02, 0.04, 0.62), SOOT, { y: 0.89 });
    for (let i = 0; i < (lite() ? 8 : 20); i++) {
      const a = i * 2.4,
        r = 0.055 * Math.sqrt(i) * 1.1,
        hot = i < 9;
      (hot ? T.f : T.p)(
        P.blob(0.075),
        hot ? [0xff7a24, 0xffb040, 0xff5a1c][i % 3] : 0x38302e,
        { x: Math.sin(a) * r * 1.5, y: 0.95 - r * 0.12, z: Math.cos(a) * r, ry: i },
        { ink: 0 },
      );
    }
    both((s) => T.s(P.box(0.13, 0.7, 0.13), dk(c, 0.9), { x: s * 0.6, y: 1.24, z: -0.34 }));
    T.s(
      loft(
        [
          { y: 2.95, rx: 0.2, rz: 0.2, z: -0.2, n: 12 },
          { y: 2.2, rx: 0.22, rz: 0.22, z: -0.2, n: 12 },
          { y: 1.6, rx: 0.68, rz: 0.46, z: 0, n: 12 },
          { y: 1.5, rx: 0.68, rz: 0.46, z: 0, n: 12 },
        ],
        { seg: 24, exact: true },
      ),
      dk(c, 0.85),
      {},
      { flat: true },
    );
    T.w(P.box(0.13, 0.05, 0.46), WOOD, { x: 0.76, y: 0.72, z: 0.1, rx: 0.12 });
    T.w(P.box(0.13, 0.05, 0.46), WOOD, { x: 0.76, y: 0.5, z: 0.1, rx: -0.12 });
    T.c(P.box(0.11, 0.18, 0.36), 0x7a3a2a, { x: 0.76, y: 0.61, z: 0.1 });
    // tongs and a horseshoe hung on its face
    both((s) => T.m(P.box(0.02, 0.42, 0.02), IRON, { x: -0.32 + s * 0.03, y: 0.5, z: 0.45, rz: s * 0.1 }));
    T.m(ring(0.075, 0.02, Math.PI * 1.4), dk(IRON, 1.3), { x: 0.3, y: 0.55, z: 0.445, rz: -0.6 });
  },
  workbench(T, c) {
    legs(T, dk(c, 0.82), 1.32, 0.52, 0.82, 0.095, 0.1);
    top(T, c, 1.44, 0.62, 0.9, 0.08, 3);
    T.w(P.box(1.2, 0.04, 0.44), dk(c, 0.85), { y: 0.22 });
    // a vice at the corner, planks and a box beneath, tools on a board behind
    T.w(P.box(0.26, 0.2, 0.06), dk(c, 1.1), { x: -0.45, y: 0.78, z: 0.37 });
    T.w(raw(P.cyl(0.025, 0.025, 0.16, 7)).rotateX(Math.PI / 2), IRON, { x: -0.45, y: 0.78, z: 0.44 });
    T.w(P.box(0.03, 0.24, 0.03), 0xc8a060, { x: -0.45, y: 0.78, z: 0.5 });
    for (let i = 0; i < 3; i++)
      T.w(P.box(0.7, 0.035, 0.12), 0xc89a5e, { x: 0.15, y: 0.26 + i * 0.037, z: (i - 1) * 0.05, ry: (i - 1) * 0.06 });
    upright(T, dk(c, 0.75), 1.3, 0.94, 1.6, -0.29, 0.03, 5);
    if (lite()) return;
    T.w(P.box(0.03, 0.34, 0.03), 0xc8a060, { x: -0.45, y: 1.24, z: -0.25 }),
      T.m(P.box(0.17, 0.07, 0.06), IRON, { x: -0.45, y: 1.42, z: -0.25 }); // a hammer
    T.m(
      grid(2, 2, false, (r, q) => [r ? (q - 1) * 0.045 : (q - 1) * 0.09, r ? -0.42 : 0, 0]),
      0xc8ccd4,
      { x: -0.1, y: 1.46, z: -0.262 },
    ),
      T.w(P.box(0.17, 0.09, 0.03), 0x8a4a2c, { x: -0.1, y: 1.5, z: -0.255 }); // a saw
    for (let i = 0; i < 3; i++)
      T.w(P.cyl(0.018, 0.016, 0.12, 6), 0xc8743c, { x: 0.2 + i * 0.13, y: 1.46, z: -0.25 }),
        T.m(P.box(0.024, 0.2 + i * 0.03, 0.008), 0xc8ccd4, { x: 0.2 + i * 0.13, y: 1.3 - i * 0.015, z: -0.25 }); // chisels
  },
  counter(T, c) {
    T.w(P.box(2.16, 0.9, 0.5), dk(c, 0.82), { y: 0.46 }, { edge: 0 });
    for (let i = 0; i < 4; i++) {
      const x = -0.81 + i * 0.54;
      T.w(P.box(0.52, 0.86, 0.04), dk(c, 1.0), { x, y: 0.47, z: 0.26 });
      T.w(P.box(0.36, 0.6, 0.025), dk(c, 1.25), { x, y: 0.48, z: 0.285 });
    }
    T.w(P.box(2.2, 0.09, 0.56), dk(c, 0.68), { y: 0.045 });
    top(T, dk(c, 1.2), 2.34, 0.72, 1.0, 0.065, 2);
  },
  altar(T, c, t) {
    for (const [w, d, y] of [[1.6, 0.86, 0.06]]) T.s(P.box(w, 0.12, d), dk(c, 0.85), { y });
    T.s(P.box(1.3, 0.76, 0.6), c, { y: 0.5 });
    both((s) =>
      T.s(
        loft(
          [
            { y: 0.9, r: 0.1 },
            { y: 0.84, r: 0.07 },
            { y: 0.22, r: 0.075 },
            { y: 0.12, r: 0.11 },
          ],
          { seg: 10 },
        ),
        dk(c, 1.1),
        { x: s * 0.64, z: 0.28 },
        { edge: 0 },
      ),
    );
    T.s(P.box(1.52, 0.1, 0.78), dk(c, 1.08), { y: 0.95 });
    if (t.old) return;
    // its cloth, with a gold hem and a sunburst
    T.c(P.box(0.9, 0.008, 0.8), 0xa8323a, { y: 1.003 }, { edge: 0 });
    T.c(P.box(0.9, 0.52, 0.015), 0xa8323a, { y: 0.745, z: 0.4 }, { edge: 0 });
    T.c(P.box(0.9, 0.05, 0.02), GOLD, { y: 0.51, z: 0.4 }, { ink: 0, edge: 0 });
    T.m(raw(P.cyl(0.075, 0.075, 0.012, 14)).rotateX(Math.PI / 2), GOLD, { y: 0.76, z: 0.41 }, { ink: 0, edge: 0 });
    for (let i = 0; i < 8; i++)
      T.p(
        P.box(0.018, 0.08, 0.01),
        GOLD,
        { x: Math.sin(i * 0.785) * 0.135, y: 0.76 + Math.cos(i * 0.785) * 0.135, z: 0.41, rz: -i * 0.785 },
        { ink: 0, edge: 0 },
      );
  },
  lectern(T, c) {
    T.w(P.box(0.46, 0.07, 0.42), dk(c, 0.85), { y: 0.035 });
    turned(T, c, 0, 0, 0.07, 0.9, 0.065);
    T.w(P.box(0.56, 0.05, 0.44), c, { y: 1.05, rx: 0.45 });
    T.w(P.box(0.56, 0.05, 0.03), dk(c, 0.85), { y: 0.985, z: 0.21, rx: 0.45 });
    // a great book lying open
    both((s) => {
      T.p(P.box(0.21, 0.03, 0.3), 0xfaf4e2, { x: s * 0.107, y: 1.098, z: -0.005, rx: 0.45, rz: s * 0.08 });
      if (!lite())
        for (let i = 0; i < 5; i++)
          T.p(
            P.box(0.14, 0.004, 0.009),
            0x6a5a4a,
            { x: s * 0.107, y: 1.138 - i * 0.0195, z: -0.075 + i * 0.041, rx: 0.45 },
            { ink: 0, edge: 0 },
          );
    });
    T.c(P.box(0.02, 0.01, 0.16), 0xb03038, { y: 0.985, z: 0.215, rx: 1.2 }, { ink: 0, edge: 0 });
  },
  rack(T, c) {
    // swords, a spear, an axe and a bow, upright in a frame, with a shield below
    both(
      (s) => (
        T.w(P.box(0.08, 1.5, 0.08), c, { x: s * 0.58, y: 0.75 }),
        T.w(P.box(0.1, 0.08, 0.4), dk(c, 0.85), { x: s * 0.58, y: 0.04 })
      ),
    );
    for (const y of [1.25, 0.32]) T.w(P.box(1.16, 0.08, 0.1), dk(c, 1.1), { y });
    const sword = (x, col) => {
      T.m(P.box(0.055, 0.95, 0.014), 0xd8dce4, { x, y: 0.78, z: 0.075 });
      T.m(P.box(0.2, 0.035, 0.04), col, { x, y: 1.27, z: 0.075 });
      T.c(P.cyl(0.02, 0.02, 0.17, 7), 0x6a3a28, { x, y: 1.36, z: 0.075 });
      T.m(P.ball(0.032, 8, 6), col, { x, y: 1.47, z: 0.075 });
    };
    sword(-0.42, GOLD);
    sword(-0.17, SILVER);
    T.w(P.cyl(0.017, 0.017, 1.75, 7), 0xb08048, { x: 0.05, y: 0.93, z: 0.075 }); // a spear
    T.m(
      sculpt(6, 5, (a, b, e) => [a * 0.05 * (1 - b) * 0.7, b * 0.15, e * 0.014]),
      0xd8dce4,
      { x: 0.05, y: 1.92, z: 0.075 },
    );
    T.w(P.cyl(0.018, 0.018, 1.1, 7), 0x9a6a3a, { x: 0.25, y: 0.75, z: 0.075 }); // an axe
    T.m(
      grid(2, 4, false, (r, q) => [r ? 0.17 : 0, r ? (q / 4 - 0.5) * 0.3 : (q / 4 - 0.5) * 0.12, 0]),
      0xc8ccd4,
      { x: 0.26, y: 1.16, z: 0.09 },
    );
    T.m(raw(P.cyl(0.21, 0.21, 0.03, seg(18))).rotateX(Math.PI / 2), 0xa83a36, { x: 0.3, y: 0.34, z: 0.17 });
    T.m(raw(ring(0.2, 0.018)), 0xc8ccd4, { x: 0.3, y: 0.34, z: 0.185 });
    T.m(P.ball(0.05, 8, 6), 0xc8ccd4, { x: 0.3, y: 0.34, z: 0.19 });
  },
  drying(T, c) {
    // herbs hung in bunches, their stalks tied
    both(
      (s) => (
        T.w(P.box(0.055, 1.8, 0.055), c, { x: s * 0.57, y: 0.9 }),
        T.w(P.box(0.06, 0.055, 0.42), dk(c, 0.85), { x: s * 0.57, y: 0.03 })
      ),
    );
    for (const y of [1.72, 1.12]) {
      T.w(raw(P.cyl(0.02, 0.02, 1.2, 7)).rotateZ(Math.PI / 2), dk(c, 1.1), { y });
      for (let i = 0; i < 5; i++) {
        const x = -0.44 + i * 0.22,
          col = [0x6a9a48, 0x8a78b8, 0x87a04a, 0xd0a040, 0x4f8a50][(i + (y > 1.5 ? 0 : 2)) % 5];
        T.p(
          loft(
            [
              { y: 0, r: 0.012 },
              { y: -0.07, r: 0.018 },
              { y: -0.12, r: 0.05 },
              { y: -0.28, r: 0.085 },
              { y: -0.4, r: 0.05 },
            ],
            { seg: 9, bottom: true, fold: (a, t) => 1 + (t > 0.3 ? 0.25 : 0) * Math.sin(a * 5 + i) },
          ),
          col,
          { x, y, z: 0 },
          { edge: 0 },
        );
        T.p(P.cyl(0.024, 0.024, 0.025, 7), 0xd8b070, { x, y: y - 0.075 }, { ink: 0 });
      }
    }
  },
  coffin(T, c) {
    // a tomb: a stone chest with arched panels, and on its lid a sleeping figure with folded hands
    T.s(P.box(0.94, 0.1, 2.14), dk(c, 0.82), { y: 0.05 });
    T.s(P.box(0.82, 0.46, 2.0), c, { y: 0.32 });
    if (!lite())
      for (let i = 0; i < 4; i++)
        both((s) => T.p(P.box(0.02, 0.28, 0.3), dk(c, 0.66), { x: s * 0.41, y: 0.32, z: -0.72 + i * 0.48 }, { ink: 0 }));
    T.s(P.box(0.94, 0.1, 2.12), dk(c, 1.12), { y: 0.6 });
    const f = dk(c, 1.22);
    T.p(
      sculpt(12, 7, (a, b, e) => [a * 0.24 * (1 - e * 0.25), Math.max(-0.02, b) * 0.15, e * 0.68]),
      f,
      { y: 0.65, z: 0.2 },
      { edge: 0 },
    );
    T.p(
      sculpt(10, 7, (a, b, e) => [a * 0.11, Math.max(-0.02, b) * 0.15, e * 0.13]),
      f,
      { y: 0.66, z: -0.64 },
      { edge: 0 },
    );
    T.p(P.box(0.36, 0.05, 0.3), f, { y: 0.66, z: -0.66 });
    both((s) =>
      T.p(
        tube(
          [
            [s * 0.23, 0.73, -0.36, 0.05],
            [s * 0.2, 0.78, -0.12, 0.045],
            [s * 0.02, 0.83, -0.16, 0.035],
          ],
          { seg: 7, smooth: 2 },
        ),
        f,
        {},
        { edge: 0 },
      ),
    );
  },
  cart(T, c) {
    // an ore cart on iron wheels, heaped
    T.w(
      loft(
        [
          { y: 0.92, rx: 0.42, rz: 0.62, n: 14 },
          { y: 0.34, rx: 0.32, rz: 0.5, n: 14 },
        ],
        { seg: 20, exact: true, bottom: true },
      ),
      c,
      {},
      { flat: true },
    );
    T.m(
      loft(
        [
          { y: 0.95, rx: 0.445, rz: 0.645, n: 14 },
          { y: 0.87, rx: 0.44, rz: 0.64, n: 14 },
        ],
        { seg: 20, exact: true },
      ),
      IRON,
      {},
      { flat: true, gloss: 0.4 },
    );
    both((s) => both((q) => T.m(P.box(0.03, 0.62, 0.07), IRON, { x: s * 0.385, y: 0.62, z: q * 0.32, rz: -s * 0.17 })));
    corners(
      (a, b) => (
        T.m(raw(P.cyl(0.17, 0.17, 0.06, seg(14))).rotateZ(Math.PI / 2), dk(IRON, 1.15), { x: a * 0.36, y: 0.17, z: b * 0.34 }),
        T.m(raw(P.cyl(0.05, 0.05, 0.09, 7)).rotateZ(Math.PI / 2), dk(IRON, 0.7), { x: a * 0.36, y: 0.17, z: b * 0.34 })
      ),
    );
    T.p(P.box(0.7, 0.05, 1.1), SOOT, { y: 0.8 }, { ink: 0 });
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        r = 0.09 * Math.sqrt(i);
      T.p(
        P.blob(0.15 - (i % 3) * 0.02),
        i % 4 === 1 ? GOLD : [0x6e6864, 0x86807a, 0x5a5552][i % 3],
        { x: Math.sin(a) * r * 0.85, y: 1.0 - r * 0.35, z: Math.cos(a) * r * 1.35, ry: i, rx: i * 2 },
        { flat: true },
      );
    }
  },
  woodstack(T, c) {
    both((s) => T.w(P.box(0.06, 0.78, 0.06), dk(c, 0.75), { x: s * 0.56, y: 0.39 }));
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 5; i++) {
        const q = 0.095 - ((i * 3 + r) % 3) * 0.008,
          x = -0.42 + i * 0.205 + (r % 2 ? 0.05 : -0.03),
          y = 0.095 + r * 0.17;
        T.w(raw(P.cyl(q, q, 0.46, 7)).rotateX(Math.PI / 2), [c, dk(c, 0.82), dk(c, 1.12)][(i + r) % 3], { x, y });
        T.p(raw(P.cyl(q * 0.82, q * 0.82, 0.012, 7)).rotateX(Math.PI / 2), 0xe2bc80, { x, y, z: 0.232 }, { ink: 0, edge: 0 });
        if (!lite())
          T.p(raw(P.cyl(q * 0.4, q * 0.4, 0.014, 6)).rotateX(Math.PI / 2), 0xc49660, { x, y, z: 0.235 }, { ink: 0, edge: 0 });
      }
  },
  waterjar(T, c) {
    T.p(
      loft(
        [
          { y: 0.92, r: 0.2 },
          { y: 0.87, r: 0.165 },
          { y: 0.78, r: 0.16 },
          { y: 0.66, r: 0.27 },
          { y: 0.5, r: 0.32 },
          { y: 0.3, r: 0.28 },
          { y: 0.08, r: 0.17 },
          { y: 0, r: 0.16 },
        ],
        { seg: 14 },
      ),
      c,
      {},
      { edge: 0, gloss: 0.35 },
    );
    T.p(P.cyl(0.152, 0.152, 0.01, seg(14)), 0x5a9ac0, { y: 0.84 }, { ink: 0 });
    for (const [y, r] of [
      [0.6, 0.302],
      [0.54, 0.318],
    ])
      T.p(P.cyl(r, r, 0.02, seg(14), 1, true), 0xf0dcb0, { y }, { ink: 0, edge: 0 });
    both((s) =>
      T.p(raw(ring(0.075, 0.022, Math.PI * 1.1)).rotateZ(s > 0 ? -Math.PI * 0.55 : Math.PI * 0.45), c, { x: s * 0.24, y: 0.72 }),
    );
  },
  nets(T, c) {
    // a net slung from a pole in a swag, its meshes open, with cork floats along its foot
    T.w(raw(P.cyl(0.03, 0.03, 1.5, 7)).rotateZ(Math.PI / 2), WOOD, { y: 2.05 });
    const at = (u, v) => [(u - 0.5) * 1.36, 2.03 - v * (0.95 + 0.4 * Math.sin(u * Math.PI)), 0.02 + 0.05 * Math.sin(u * 12) * v],
      n = lite() ? 5 : 9,
      line = (f) =>
        T.p(
          tube(
            [0, 0.25, 0.5, 0.75, 1].map((s) => [...f(s), 0.008]),
            { seg: 4 },
          ),
          c,
          {},
          { ink: 0, edge: 0 },
        );
    for (let i = -n + 1; i < n; i++)
      both((s) =>
        line((q) => {
          const u = i / n + q;
          return at(Math.max(0, Math.min(1, s > 0 ? u : 1 - u)), Math.max(0, Math.min(1, q + Math.min(0, i / n))));
        }),
      );
    line((q) => at(q, 1));
    for (let i = 0; i < 6; i++) {
      const [x, y, z] = at(i / 5, 1);
      T.p(P.ball(0.06, 8, 6), i % 2 ? 0xc84a34 : 0xe0b060, { x, y, z });
    }
  },
  nightstand(T, c, t) {
    legs(T, dk(c, 0.85), 0.42, 0.38, 0.58, 0.045);
    T.w(P.box(0.4, 0.2, 0.36), dk(c, 0.95), { y: 0.47 });
    T.w(P.box(0.32, 0.13, 0.02), dk(c, 1.2), { y: 0.47, z: 0.185 });
    T.m(P.ball(0.024, 8, 6), t.g === 2 ? GOLD : IRON, { y: 0.47, z: 0.21 });
    T.w(P.box(0.48, 0.045, 0.43), dk(c, 1.1), { y: 0.6 });
    T.w(P.box(0.36, 0.025, 0.32), dk(c, 0.9), { y: 0.15 });
  },
  sideboard(T, c, t) {
    T.w(P.box(1.34, 0.68, 0.44), dk(c, 0.9), { y: 0.46 });
    corners((a, b) => T.w(P.box(0.09, 0.14, 0.09), dk(c, 0.7), { x: a * 0.6, y: 0.07, z: b * 0.16 }));
    for (const x of [-0.44, 0, 0.44]) {
      T.w(P.box(0.4, 0.14, 0.03), dk(c, 1.2), { x, y: 0.7, z: 0.225 });
      T.w(P.box(0.4, 0.42, 0.03), dk(c, 1.15), { x, y: 0.38, z: 0.225 });
      T.w(P.box(0.28, 0.3, 0.02), dk(c, 0.95), { x, y: 0.38, z: 0.24 });
      T.m(P.ball(0.022, 8, 6), t.g === 2 ? GOLD : IRON, { x, y: 0.7, z: 0.25 });
      T.m(P.ball(0.022, 8, 6), t.g === 2 ? GOLD : IRON, { x: x + 0.15, y: 0.4, z: 0.25 });
    }
    T.w(P.box(1.46, 0.055, 0.54), dk(c, 1.12), { y: 0.83 });
    // plates standing along the back
    T.w(P.box(1.4, 0.05, 0.1), dk(c, 0.9), { y: 1.22, z: -0.19 });
    both((s) => T.w(P.box(0.05, 0.4, 0.05), dk(c, 0.9), { x: s * 0.66, y: 1.03, z: -0.2 }));
    for (let i = 0; i < 4; i++)
      T.m(raw(P.cyl(0.13, 0.1, 0.02, seg(14))).rotateX(Math.PI / 2 - 0.12), t.g === 2 ? SILVER : 0xe8e0cc, {
        x: -0.48 + i * 0.32,
        y: 0.99,
        z: -0.19,
      }),
        T.p(
          raw(P.cyl(0.07, 0.07, 0.024, seg(12))).rotateX(Math.PI / 2 - 0.12),
          0x4a78a8,
          { x: -0.48 + i * 0.32, y: 0.99, z: -0.187 },
          { ink: 0, edge: 0 },
        );
  },
  pew(T, c) {
    both(
      (s) => (
        T.w(P.box(0.07, 0.62, 0.44), dk(c, 0.85), { x: s * 0.58, y: 0.31 }),
        T.w(P.box(0.07, 0.42, 0.09), dk(c, 0.85), { x: s * 0.58, y: 0.82, z: -0.18 }),
        T.w(raw(P.cyl(0.09, 0.09, 0.075, 10)).rotateZ(Math.PI / 2), dk(c, 0.95), { x: s * 0.58, y: 1.04, z: -0.18 })
      ),
    );
    T.w(P.box(1.12, 0.05, 0.38), c, { y: 0.45, z: 0.01 });
    for (const y of [0.64, 0.82, 0.98]) T.w(P.box(1.12, 0.13, 0.035), dk(c, 1.08), { y, z: -0.18 });
    T.w(P.box(1.12, 0.035, 0.13), dk(c, 0.9), { y: 0.84, z: -0.25 });
  },
  washstand(T, c) {
    legs(T, dk(c, 0.9), 0.56, 0.4, 0.74, 0.045, 0.08);
    T.w(P.box(0.64, 0.045, 0.46), dk(c, 1.1), { y: 0.76 });
    T.w(P.box(0.5, 0.03, 0.34), dk(c, 0.85), { y: 0.2 });
    T.m(
      loft(
        [
          { y: 0.94, r: 0.21 },
          { y: 0.92, r: 0.19 },
          { y: 0.84, r: 0.15 },
          { y: 0.785, r: 0.09 },
        ],
        { seg: 14, bottom: true },
      ),
      0xf0ece0,
      { x: -0.06 },
      { edge: 0 },
    );
    T.p(P.cyl(0.185, 0.185, 0.008, seg(14)), 0x7ab4d4, { x: -0.06, y: 0.915 }, { ink: 0 });
    jar(T, 0xf0ece0, 0, 0.215, 0, 0.3, 0.1, 0.5);
    T.c(P.box(0.24, 0.32, 0.03), 0xe8b8a0, { x: 0.2, y: 0.62, z: 0.24 }, { edge: 0 }); // a towel
  },
  candlestand(T, c) {
    for (let i = 0; i < 3; i++)
      T.m(
        tube(
          [
            [0, 0.16, 0, 0.018],
            [Math.sin(i * 2.094) * 0.12, 0.1, Math.cos(i * 2.094) * 0.12, 0.018],
            [Math.sin(i * 2.094) * 0.2, 0.015, Math.cos(i * 2.094) * 0.2, 0.022],
          ],
          { seg: 6 },
        ),
        c,
        {},
      );
    T.m(P.cyl(0.018, 0.024, 1.24, 8), c, { y: 0.76 });
    for (const y of [0.5, 1.0]) T.m(P.ball(0.04, 8, 6), dk(c, 1.2), { y, sy: 0.6 });
    // three arms, each with its candle
    T.m(P.box(0.44, 0.022, 0.022), c, { y: 1.36 });
    for (const x of [-0.21, 0, 0.21])
      T.m(P.cyl(0.06, 0.035, 0.035, 9), dk(c, 1.2), { x, y: 1.4 + (x ? 0 : 0.05) }),
        candle(T, x, 1.42 + (x ? 0 : 0.05), 0, 0.2 - Math.abs(x) * 0.25, 0.026);
  },
  robes(T, c) {
    T.w(P.box(1.3, 0.11, 0.035), WOOD, { y: 1.86, z: -0.04 });
    const hues = [c, 0xa8403a, 0xe8dec8, 0x3f5f8a];
    for (let i = 0; i < 4; i++) {
      const x = -0.45 + i * 0.3;
      T.w(raw(P.cyl(0.015, 0.015, 0.12, 6)).rotateX(Math.PI / 2), DARKWOOD, { x, y: 1.86, z: 0.02 });
      T.c(
        loft(
          [
            { y: 1.84, rx: 0.04, rz: 0.035 },
            { y: 1.76, rx: 0.13, rz: 0.05 },
            { y: 1.5, rx: 0.11, rz: 0.055 },
            { y: 0.9, rx: 0.13, rz: 0.075 },
            { y: 0.42, rx: 0.15, rz: 0.095 },
          ],
          { seg: 14, fold: (a, t) => 1 + 0.16 * t * Math.sin(a * 6) },
        ),
        hues[i],
        { x, z: 0.05 },
        { edge: 0 },
      );
      both((s) =>
        T.c(
          tube(
            [
              [s * 0.1, 1.74, 0, 0.045],
              [s * 0.135, 1.4, 0.01, 0.045],
              [s * 0.13, 1.12, 0.02, 0.055],
            ],
            { seg: 7 },
          ),
          dk(hues[i], 0.92),
          { x, z: 0.06 },
          { edge: 0 },
        ),
      );
      T.c(P.box(0.2, 0.03, 0.16), GOLD, { x, y: 1.28, z: 0.05 }, { ink: 0, edge: 0 });
    }
  },
  cobweb(T, c) {
    // an old web in the corner, high up: rays, and threads sagging between them
    const o = { ink: 0, edge: 0 },
      n = 6,
      ray = (i, r) => {
        const a = (i / (n - 1)) * (Math.PI / 2);
        return [-0.35 + Math.cos(a) * r, 2.45 - Math.sin(a) * r, 0];
      };
    for (let i = 0; i < n; i++)
      T.p(
        tube(
          [
            [...ray(i, 0), 0.005],
            [...ray(i, 0.72), 0.004],
          ],
          { seg: 4 },
        ),
        c,
        {},
        o,
      );
    for (const r of [0.16, 0.3, 0.44, 0.58])
      for (let i = 0; i < n - 1; i++) {
        const a = ray(i, r),
          b = ray(i + 1, r),
          m = ray(i + 0.5, r * 0.88);
        T.p(
          tube(
            [
              [...a, 0.004],
              [...m, 0.004],
              [...b, 0.004],
            ],
            { seg: 4 },
          ),
          c,
          {},
          o,
        );
      }
  },
  rubble(T, c) {
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = 0.12 * Math.sqrt(i),
        s = 0.24 - i * 0.012;
      if (i % 3 === 1)
        T.s(P.box(s * 1.5, s * 0.8, s), dk(c, 0.92 + (i % 4) * 0.06), {
          x: Math.sin(a) * r,
          y: s * 0.35 + Math.max(0, 0.16 - r * 0.4),
          z: Math.cos(a) * r * 0.8,
          ry: i,
          rz: 0.25,
        });
      else
        T.p(
          P.blob(s * 0.8),
          dk(c, 0.85 + (i % 4) * 0.08),
          { x: Math.sin(a) * r, y: s * 0.35 + Math.max(0, 0.18 - r * 0.4), z: Math.cos(a) * r * 0.8, ry: i, rx: i },
          { flat: true },
        );
    }
  },
  planks(T, c) {
    for (let i = 0; i < 4; i++)
      T.w(P.box(1.25 - i * 0.17, 0.04, 0.16), dk(c, 0.85 + (i % 3) * 0.12), {
        x: i * 0.06,
        y: 0.025 + i * 0.042,
        z: -0.15 + i * 0.1,
        ry: -0.35 + i * 0.42,
        rz: i * 0.05,
      });
    for (let i = 0; i < 3; i++)
      T.m(P.cyl(0.006, 0.009, 0.09, 4), IRON, { x: -0.3 + i * 0.3, y: 0.09 + i * 0.03, z: -0.1 + i * 0.09 }, { ink: 0 });
  },
  // the god's shrine on the altar, by what the god is god of
  icon(T, c, t) {
    const dom = t.dom || 'sight';
    if (dom === 'water') {
      T.s(
        loft(
          [
            { y: 0.17, r: 0.2 },
            { y: 0.14, r: 0.18 },
            { y: 0.06, r: 0.08 },
            { y: 0, r: 0.12 },
          ],
          { seg: 14 },
        ),
        STONE,
        {},
        { edge: 0 },
      );
      T.p(P.cyl(0.18, 0.18, 0.008, 14), 0x58a8d0, { y: 0.15 }, { ink: 0 });
      T.m(
        sculpt(8, 6, (a, b, e) => [a * 0.06 * (1 - b * 0.7), b * 0.11, e * 0.06 * (1 - b * 0.7)]),
        0x8ad0f0,
        { y: 0.3 },
        { edge: 0 },
      );
    } else if (dom === 'heights') {
      for (let i = 0; i < 4; i++)
        T.p(
          P.ball(0.14 - i * 0.026, 8, 5),
          dk(STONE, 0.9 + (i % 2) * 0.2),
          { x: (i % 2) * 0.02, y: 0.06 + i * 0.115, sy: 0.5, ry: i },
          { flat: true },
        );
      T.c(P.box(0.16, 0.09, 0.006), 0xd84a3a, { x: 0.09, y: 0.5 });
    } else if (dom === 'night') {
      T.m(P.box(0.16, 0.05, 0.1), IRON, { y: 0.025 });
      T.m(raw(P.cyl(0.2, 0.2, 0.03, seg(18))).rotateX(Math.PI / 2), 0x2f2a58, { y: 0.25 });
      T.p(raw(ring(0.1, 0.028, Math.PI * 1.3)).rotateZ(0.9), 0xf4eeff, { x: 0, y: 0.25, z: 0.02 }, { ink: 0 });
      for (const [x, y] of [
        [0.05, 0.3],
        [0.09, 0.21],
        [0.0, 0.24],
      ])
        T.p(P.blob(0.014), 0xffe9a0, { x, y, z: 0.022 }, { ink: 0 });
    } else if (dom === 'hearth') {
      T.m(
        loft(
          [
            { y: 0.17, r: 0.18 },
            { y: 0.1, r: 0.15 },
            { y: 0.05, r: 0.05 },
            { y: 0, r: 0.1 },
          ],
          { seg: 12, top: true },
        ),
        IRON,
        {},
      );
      blaze(T, 0, 0.14, 0, 0.26, 0.3);
    } else if (dom === 'road') {
      T.w(
        tube(
          [
            [-0.16, 0, 0, 0.02],
            [-0.02, 0.5, 0, 0.02],
            [0.04, 0.68, 0, 0.018],
            [0.13, 0.7, 0, 0.016],
            [0.15, 0.62, 0, 0.014],
          ],
          { seg: 6, smooth: 2 },
        ),
        WOOD,
        {},
      );
      for (const x of [0.05, 0.18])
        T.p(P.box(0.09, 0.03, 0.22), 0x9a6a3c, { x, y: 0.02 }),
          T.p(raw(ring(0.045, 0.012, Math.PI)), 0x7a4a28, { x, y: 0.03, z: 0.04 });
    } else if (dom === 'war') {
      T.m(raw(P.cyl(0.24, 0.24, 0.04, seg(18))).rotateX(Math.PI / 2), c, { y: 0.27, z: -0.02 });
      T.m(ring(0.23, 0.02), SILVER, { y: 0.27 });
      both(
        (s) => (
          T.m(P.box(0.05, 0.6, 0.016), 0xdfe3ea, { y: 0.31, z: 0.03, rz: s * 0.7 }),
          T.m(P.box(0.16, 0.03, 0.03), GOLD, { x: s * 0.15, y: 0.13, z: 0.035, rz: s * 0.7 })
        ),
      );
    } else if (dom === 'harvest') {
      for (let i = 0; i < 9; i++) {
        const l = (i - 4) * 0.075;
        T.p(
          tube(
            [
              [l * 0.2, 0, 0, 0.008],
              [l * 0.3, 0.26, 0, 0.007],
              [l * 1.1, 0.46, (i % 2) * 0.03, 0.006],
            ],
            { seg: 4 },
          ),
          0xd8b050,
          {},
          { ink: 0 },
        );
        T.p(
          sculpt(6, 5, (a, b, e) => [a * 0.026, b * 0.07, e * 0.026]),
          0xeec860,
          { x: l * 1.3, y: 0.52, z: (i % 2) * 0.03, rz: -l * 1.5 },
          { edge: 0 },
        );
      }
      T.c(P.cyl(0.07, 0.06, 0.05, 9), 0xb03a34, { y: 0.24 });
    } else {
      // sight: an open eye on a stand
      T.m(P.cyl(0.05, 0.1, 0.08, 10), c, { y: 0.04 });
      T.m(
        sculpt(12, 7, (a, b, e) => [a * 0.24, b * 0.13 * (1 - a * a * 0.5), e * 0.03]),
        c,
        { y: 0.25 },
      );
      T.p(
        sculpt(12, 7, (a, b, e) => [a * 0.19, b * 0.095 * (1 - a * a * 0.5), e * 0.04]),
        0xfaf6ea,
        { y: 0.25, z: 0.012 },
        { ink: 0, edge: 0 },
      );
      T.p(raw(P.cyl(0.06, 0.06, 0.02, 14)).rotateX(Math.PI / 2), 0x3a8ab8, { y: 0.25, z: 0.05 }, { ink: 0 });
      T.p(raw(P.cyl(0.03, 0.03, 0.02, 12)).rotateX(Math.PI / 2), 0x18202c, { y: 0.25, z: 0.056 }, { ink: 0 });
    }
  },
};

/* ---------- what is left in an abandoned place: broken, fallen, rotten ---------- */
const BROKEN = {
  bed(T, c) {
    both((s) => T.w(P.box(0.06, 0.18, 1.8), WOOD, { x: s * 0.46, y: 0.22, rx: 0.12 }));
    upright(T, WOOD, 0.9, 0.05, 0.75, -0.95, 0.045, 4);
    for (let i = 0; i < 5; i++)
      if (i !== 2)
        T.w(P.box(0.9, 0.03, 0.12), dk(WOOD, 0.85), { y: 0.3 - i * 0.045, z: -0.65 + i * 0.36, rz: i % 2 ? 0.1 : -0.04 });
    corners((a, b) => (a > 0 && b > 0 ? 0 : T.w(P.box(0.08, 0.5, 0.08), WOOD, { x: a * 0.47, y: 0.25, z: b * 0.93 })));
    T.c(
      grid(5, 5, false, (r, q) => [
        (q / 5 - 0.5) * 0.75 + Math.sin(r * 3) * 0.05,
        0.34 - r * 0.055 + Math.sin(q * 2 + r) * 0.03,
        -0.3 + r * 0.22 + Math.sin(q * 4) * 0.05,
      ]),
      0x9a8e78,
      {},
      { edge: 0 },
    );
  },
  table(T, c) {
    T.w(P.box(0.08, 0.72, 0.08), dk(c, 0.85), { x: -0.48, y: 0.36, z: -0.28 });
    T.w(P.box(0.08, 0.72, 0.08), dk(c, 0.85), { x: -0.48, y: 0.36, z: 0.28 });
    T.w(P.box(0.08, 0.3, 0.08), dk(c, 0.85), { x: 0.44, y: 0.15, z: -0.28, rz: 0.1 });
    T.w(P.box(0.7, 0.08, 0.08), dk(c, 0.8), { x: 0.4, y: 0.05, z: 0.42, ry: 0.5 });
    for (let i = 0; i < 4; i++)
      if (i !== 2) T.w(P.box(1.16, 0.05, 0.18), dk(c, 0.95 + (i % 2) * 0.1), { y: 0.55, z: -0.28 + i * 0.19, rz: -0.4 });
  },
  chair(T, c) {
    // on its back, a leg gone
    both((s) => T.w(P.box(0.05, 0.05, 0.98), c, { x: s * 0.19, y: 0.03, z: -0.1 }));
    T.w(P.box(0.42, 0.42, 0.045), dk(c, 1.05), { y: 0.24, z: 0.0 });
    for (const z of [-0.2, -0.36, -0.52]) T.w(P.box(0.36, 0.025, 0.07), dk(c, 1.12), { y: 0.05, z });
    T.w(P.box(0.05, 0.05, 0.44), c, { x: -0.19, y: 0.42, z: 0.2 });
  },
  stool(T, c) {
    T.w(P.cyl(0.18, 0.165, 0.055, seg(14)), c, { y: 0.175, rx: Math.PI / 2 - 0.1 });
    for (const [x, y] of [
      [-0.1, 0.1],
      [0.1, 0.1],
    ])
      T.w(P.cyl(0.024, 0.032, 0.42, 7), dk(c, 0.84), { x, y, z: 0.2, rx: Math.PI / 2 });
  },
  bench(T, c) {
    both(
      (s) => (
        T.w(P.box(0.74, 0.055, 0.33), c, { x: s * 0.36, y: 0.24, rz: s * 0.55 }),
        T.w(P.box(0.07, 0.42, 0.3), dk(c, 0.82), { x: s * 0.58, y: 0.21 })
      ),
    );
  },
  shelf(T, c) {
    T.w(P.box(0.05, 1.5, 0.33), dk(c, 0.9), { x: -0.54, y: 0.75 });
    T.w(P.box(0.05, 1.2, 0.33), dk(c, 0.9), { x: 0.52, y: 0.6, rz: 0.06 });
    T.w(P.box(1.08, 0.045, 0.33), dk(c, 1.08), { y: 0.1 });
    T.w(P.box(1.12, 0.045, 0.33), dk(c, 1.08), { y: 0.78, rz: 0.3 });
    T.w(P.box(1.0, 0.045, 0.3), dk(c, 1.02), { x: 0.2, y: 0.05, z: 0.36, ry: 0.4 });
    jar(T, 0x9a6a4a, -0.3, 0.12, 0, 0.26, 0.1);
    for (let i = 0; i < 3; i++)
      T.p(P.box(0.12, 0.02, 0.09), 0x9a6a4a, { x: 0.05 + i * 0.13, y: 0.13, z: (i % 2) * 0.08, ry: i, rz: 0.3 });
  },
  chest(T, c) {
    for (let i = 0; i < 3; i++) T.w(P.box(0.88, 0.115, 0.48), dk(c, 0.94 + (i % 2) * 0.08), { y: 0.085 + i * 0.12 });
    T.p(P.box(0.78, 0.02, 0.38), 0x1e1816, { y: 0.386 }, { ink: 0 });
    T.w(raw(P.cyl(0.26, 0.26, 0.9, seg(14), 1, false, 0, Math.PI)).rotateZ(Math.PI / 2), dk(c, 1.1), {
      y: 0.56,
      z: -0.36,
      rx: -1.35,
      sy: 0.82,
    });
    both((s) => T.m(P.box(0.075, 0.37, 0.5), dk(IRON, 1.1), { x: s * 0.3, y: 0.2 }, { gloss: 0.2 }));
  },
  cupboard(T, c) {
    T.w(P.box(1, 1.52, 0.42), dk(c, 0.85), { y: 0.82, rz: 0.03 });
    T.p(P.box(0.84, 1.3, 0.02), 0x221c1a, { y: 0.84, z: 0.21, rz: 0.03 }, { ink: 0 });
    for (const y of [0.6, 1.05]) T.w(P.box(0.84, 0.03, 0.04), dk(c, 0.9), { y, z: 0.22, rz: 0.03 });
    T.w(P.box(0.45, 1.36, 0.035), dk(c, 1.12), { x: 0.56, y: 0.74, z: 0.42, ry: 1.15, rz: 0.08 });
    T.w(P.box(1.12, 0.07, 0.54), dk(c, 1.05), { y: 1.61, rz: 0.03 });
  },
  pew(T, c) {
    T.w(P.box(0.07, 0.9, 0.44), dk(c, 0.85), { x: -0.58, y: 0.45 });
    T.w(P.box(1.14, 0.05, 0.38), c, { y: 0.24, rz: -0.36 });
    for (const [y, z] of [
      [0.04, 0.42],
      [0.09, 0.3],
    ])
      T.w(P.box(1.12, 0.035, 0.13), dk(c, 1.08), { y, z, ry: z });
  },
  altar(T, c) {
    MODELS.altar(T, c, { old: true });
    T.p(P.blob(0.17), dk(c, 0.95), { x: 0.62, y: 0.14, z: 0.55 }, { flat: true });
    T.s(P.box(0.4, 0.1, 0.36), dk(c, 1.05), { x: -0.3, y: 0.1, z: 0.6, ry: 0.5, rx: 0.2 });
  },
  hearth(T, c) {
    MODELS.hearth(Object.assign({}, T, { f: () => {} }), c, {}); // cold
    T.p(
      sculpt(10, 5, (a, b, e) => [a * 0.32, Math.max(0, b) * 0.09, e * 0.2]),
      0x8a8480,
      { y: 0.09 },
      { ink: 0 },
    );
  },
};
export {
  tools,
  books,
  corners,
  cover,
  pillow,
  top,
  turned,
  upright,
  SKIN,
  MODELS,
  BROKEN,
  dk,
  mix,
  jar,
  candle,
  blaze,
  both,
  ring,
  seg,
  lite,
  WOOD,
  DARKWOOD,
  IRON,
  GOLD,
  SILVER,
  LINEN,
  PAINTS,
};
