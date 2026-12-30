/* Each people's own furniture (commission 16, look switch `furnish`): asked for as walls and wells are, by the SKIN of the
   house. What stands where is the rules' affair (rules/interiors.js); this only says what a chair is here.

     OWN[skin][kind](T, F)    T: the tools of ../furniture.js. F: { g: 0 poor, 1, 2 rich; n: a number of its own, for those who never make
                              two alike; c(i): the i-th of their cloths; wall, frame, door, light, metal; wood, stone: the land's }

   In metres, on y = 0, facing +z, as large as the plain ones, whose measures the rules know (content/things.js, `top`): a seat
   is 0.46 high, a table 0.78, a counter 1.0, a bed's cover about 0.55 with the head at -z, a shelf's top 1.5. A kind that is
   left out is made as everybody makes it. One idea runs through each people:
     burghers    boards cut in curves and painted, a heart sawn out where a hand goes
     daykeepers  steps of stone and plaster, woven reed, a row of discs
     afronauts   one foot, a round top, a line of light
     domes       struts and canvas, and something growing in it
     curves      bones and leaves, nothing straight, broken tile
     finders     whatever it was before */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { grid, loft, sculpt, tube } from '../shape.js';
import { Q } from '../quality.js';
import { MODELS as PLAIN, blaze, both, books, candle, corners, cover, dk, jar, mix, pillow, ring, top, turned, upright } from '../furniture.js'; // prettier-ignore
import { starPts } from './cut.js';

const { sin, cos, PI, abs } = Math;
const flat = { ink: 0, edge: 0 },
  soft = { edge: 0 };
const some = (n) => (Q.lite ? Math.max(6, Math.round(n * 0.6)) : n);
// a flat shape cut from a board t thick, standing up and facing z; pts [[x, y]]; hole: another list
const cut = (pts, t, hole) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  if (hole) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  return raw(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 })).translate(0, 0, -t / 2);
};
const heart = (r, x = 0, y = 0) =>
  Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * PI * 2;
    return [x + (r * 16 * sin(a) ** 3) / 16, y + (r * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))) / 16];
  });
// a cushion: w by d, h thick, its middle at y
const cushion = (T, c, x, y, z, w, d, h) =>
  T.c(
    sculpt(some(14), 6, (a, b, e) => {
      const q = (v) => Math.sign(v) * Math.pow(abs(v), 0.5);
      return [(q(a) * w) / 2, (b * h) / 2, (q(e) * d) / 2];
    }),
    c,
    { x, y, z },
    soft,
  );
const disc = (r, t, n) => P.cyl(r, r, t, some(n || 20));
const wheelOf = (r, t) => raw(P.cyl(r, r, t, some(18))).rotateX(PI / 2);

/* ---------- burghers ---------- */
const hump = (w, y0, y1, n) => {
  // a board w wide whose upper edge goes up in n curves toward the middle
  const pts = [[-w / 2, y0], [w / 2, y0]]; // prettier-ignore
  for (let i = 0; i <= 16; i++) {
    const u = 1 - i / 16,
      s = u * 2 - 1;
    pts.push([(s * w) / 2, y0 + (y1 - y0) * (0.62 + 0.38 * (1 - s * s)) + 0.018 * abs(sin(u * PI * n))]);
  }
  return pts;
};
const scallops = (T, c, w, y, z, h, n, ry) => {
  for (let i = 0; i < n; i++) T.p(raw(P.cyl(w / n / 2, w / n / 2, 0.03, 10, 1, false, PI / 2, PI)).rotateX(PI / 2), c, ry ? { x: z, y: y, z: ((i + 0.5) / n - 0.5) * w, ry } : { x: ((i + 0.5) / n - 0.5) * w, y, z }, { ink: 0.5, edge: 0 }); // prettier-ignore
  T.w(P.box(w, h, 0.032), c, ry ? { x: z, y: y + h / 2, ry } : { y: y + h / 2, z });
};
const flower = (T, F, x, y, z, r, i) => {
  if (Q.lite) return;
  for (let k = 0; k < 5; k++) T.p(raw(disc(r * 0.42, 0.006, 8)).rotateX(PI / 2), F.c(i), { x: x + sin(k * 1.257) * r * 0.62, y: y + cos(k * 1.257) * r * 0.62, z }, flat); // prettier-ignore
  T.p(raw(disc(r * 0.34, 0.008, 8)).rotateX(PI / 2), 0xf4d868, { x, y, z }, flat);
  both((s) => T.p(raw(P.cyl(r * 0.3, r * 0.3, 0.005, 4)).rotateX(PI / 2), 0x5a8a4a, { x: x + s * r * 0.8, y: y - r * 1.15, z, sx: 1.6, sy: 0.7, rz: s * 0.6 }, flat)); // prettier-ignore
};
const burghers = {
  chair(T, F) {
    const w = F.wood,
      c = F.g ? F.door : dk(w, 1.05);
    both((a) => both((b) => turned(T, w, a * 0.17, b * 0.16, 0, 0.44, 0.026)));
    T.w(cut([[-0.2, -0.2], [0.2, -0.2], [0.24, 0.2], [-0.24, 0.2]], 0.045), w, { y: 0.44, rx: PI / 2 }); // prettier-ignore
    T.w(cut(hump(0.4, 0, 0.56, 3), 0.03, F.g ? heart(0.065, 0, 0.32) : null), c, { y: 0.46, z: -0.2, rx: -0.1 });
    if (F.g) flower(T, F, 0, 0.6, -0.188, 0.05, 0);
    if (F.g === 2) {
      cushion(T, F.c(0), 0, 0.48, 0.01, 0.38, 0.36, 0.07);
      both((s) => (T.w(P.box(0.045, 0.035, 0.36), w, { x: s * 0.23, y: 0.68, z: -0.02 }), turned(T, w, s * 0.23, 0.13, 0.46, 0.21, 0.018))); // prettier-ignore
    }
  },
  stool(T, F) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5;
      T.w(P.cyl(0.02, 0.03, 0.46, 7), F.wood, { x: sin(a) * 0.12, y: 0.21, z: cos(a) * 0.12, rx: -cos(a) * 0.22, rz: sin(a) * 0.22 }); // prettier-ignore
    }
    T.w(disc(0.18, 0.05, 16), F.door, { y: 0.425 });
    for (let i = 0; i < 10; i++) T.w(disc(0.045, 0.048, 8), F.door, { x: sin(i * 0.628) * 0.165, y: 0.424, z: cos(i * 0.628) * 0.165 }, { ink: 0.6, edge: 0 }); // prettier-ignore
  },
  bench(T, F) {
    both((s) => T.w(cut([[-0.15, 0], [-0.06, 0], [0, 0.09], [0.06, 0], [0.15, 0], [0.12, 0.4], [-0.12, 0.4]], 0.06, heart(0.035, 0, 0.25)), F.wood, { x: s * 0.54, ry: PI / 2 })); // prettier-ignore
    scallops(T, F.door, 1.3, 0.34, 0.15, 0.07, 9);
    top(T, F.wood, 1.42, 0.35, 0.45, 0.05, 2);
  },
  table(T, F) {
    const big = F.long ? 2.42 : 1.18,
      d = F.long ? 0.86 : 0.78,
      e = big / 2 - 0.24;
    both((s) => {
      T.w(cut([[-0.32, 0], [-0.2, 0], [0, 0.07], [0.2, 0], [0.32, 0], [0.2, 0.3], [0.27, 0.7], [-0.27, 0.7], [-0.2, 0.3]], 0.07, F.g ? heart(0.07, 0, 0.42) : null), dk(F.wood, 0.9), { x: s * e, ry: PI / 2 }); // prettier-ignore
      if (F.g) scallops(T, F.door, big - 0.18, 0.66, s * (d / 2 - 0.05), 0.06, Math.round(big * 7));
    });
    T.w(P.box(big - 0.4, 0.06, 0.05), dk(F.wood, 0.8), { y: 0.24 });
    top(T, F.wood, big, d, 0.78, 0.05, 4);
    if (F.g === 2) {
      T.c(P.box(big * 0.4, 0.008, d + 0.02), 0xf6f0e0, { y: 0.783 }, soft);
      both((s) => (T.c(P.box(big * 0.4, 0.17, 0.01), 0xf6f0e0, { y: 0.7, z: s * (d / 2 + 0.008) }, soft), T.c(P.box(big * 0.4, 0.03, 0.012), F.c(0), { y: 0.64, z: s * (d / 2 + 0.009) }, flat))); // prettier-ignore
    }
  },
  bed(T, F) {
    const w = F.g ? F.door : F.wood;
    both((s) => T.w(P.box(0.05, 0.24, 1.86), F.wood, { x: s * 0.48, y: 0.34 }));
    T.w(cut(hump(1.02, 0, 0.98, 5), 0.05, heart(0.09, 0, 0.72)), w, { y: 0.22, z: -0.96 });
    T.w(cut(hump(1.02, 0, 0.5, 5), 0.05), w, { y: 0.14, z: 0.97 });
    both((s) => flower(T, F, s * 0.27, 0.42, 1.0, 0.09, s < 0 ? 0 : 1));
    corners((a, b) => (turned(T, F.wood, a * 0.51, b * 0.965, 0, b < 0 ? 1.12 : 0.62, 0.04), T.w(P.ball(0.05, 8, 6), F.metal, { x: a * 0.51, y: b < 0 ? 1.16 : 0.66, z: b * 0.965 }))); // prettier-ignore
    T.c(P.box(0.86, 0.16, 1.84), 0xf2ead6, { y: 0.43 });
    // a featherbed, in checks
    cover(T, F.c(0), 0.9, 0.52, -0.34, 0.93, 0.14, 0.055, Q.lite ? null : [0xf4ecd8, 0.06, -0.2, 0.05, 0.3, 0.55, 0.8]);
    if (!Q.lite) for (const x of [-0.27, 0, 0.27]) T.c(P.box(0.05, 0.006, 1.2), 0xf4ecd8, { x, y: 0.592, z: 0.3 }, flat);
    pillow(T, 0, 0.53, -0.68, 0.72, 0.4);
  },
  chest(T, F) {
    const c = F.g ? F.door : F.wood;
    T.w(P.box(0.88, 0.36, 0.48), c, { y: 0.24 });
    corners((a, b) => T.w(P.ball(0.05, 8, 6), dk(F.wood, 0.8), { x: a * 0.38, y: 0.045, z: b * 0.18 }));
    T.w(raw(P.cyl(0.26, 0.26, 0.92, some(14), 1, false, 0, PI)).rotateZ(PI / 2), dk(c, 1.08), { y: 0.42, sy: 0.7 });
    for (const x of [-0.27, 0.27]) (T.p(P.box(0.32, 0.24, 0.012), 0xf2e8cc, { x, y: 0.24, z: 0.242 }), flower(T, F, x, 0.26, 0.252, 0.075, x < 0 ? 0 : 1)); // prettier-ignore
    T.m(P.box(0.1, 0.13, 0.03), F.metal, { y: 0.36, z: 0.25 });
    both((s) => T.m(P.box(0.05, 0.37, 0.5), 0x46464e, { x: s * 0.43, y: 0.24 }, { gloss: 0.4 }));
  },
  counter(T, F) {
    T.w(P.box(2.16, 0.9, 0.5), dk(F.wood, 0.85), { y: 0.46 }, soft);
    for (let i = 0; i < 4; i++) {
      const x = -0.81 + i * 0.54;
      T.w(P.box(0.5, 0.78, 0.04), i % 2 ? F.door : dk(F.door, 0.85), { x, y: 0.47, z: 0.26 });
      T.p(P.box(0.36, 0.56, 0.02), 0xf2e8cc, { x, y: 0.47, z: 0.275 });
      flower(T, F, x, 0.55, 0.29, 0.1, i);
    }
    scallops(T, F.wood, 2.2, 0.88, 0.31, 0.06, 16);
    top(T, dk(F.wood, 1.15), 2.34, 0.72, 1.0, 0.065, 2);
  },
  shelf(T, F) {
    PLAIN.shelf(T, F.wood, F);
    scallops(T, F.door, 1.1, 1.38, 0.175, 0.07, 9);
    both((s) => T.w(P.box(0.056, 1.54, 0.05), F.door, { x: s * 0.541, y: 0.77, z: 0.155 }));
  },
  hearth(T, F) {
    PLAIN.hearth(T, mix(F.stone, 0xf0e4d0, 0.3), F);
    // painted tiles up both jambs, a cloth along the shelf, plates standing on it
    both((s) => {
      for (let i = 0; i < 4; i++) (T.m(P.box(0.2, 0.2, 0.015), 0xf4f0e4, { x: s * 0.58, y: 0.2 + i * 0.215, z: 0.305 }), flower(T, F, s * 0.58, 0.215 + i * 0.215, 0.316, 0.055, i)); // prettier-ignore
    });
    scallops(T, F.c(0), 1.74, 1.08, 0.375, 0.08, 14);
    for (let i = 0; i < 4; i++) T.p(wheelOf(0.12, 0.02), i % 2 ? 0xf0ece0 : F.c(1), { x: -0.6 + i * 0.4, y: 1.37, z: 0.33, rx: -0.2 }, { edge: 0, gloss: 0.4 }); // prettier-ignore
  },
};

/* ---------- daykeepers ---------- */
// one block on another, each a little smaller: from y0 up, w and d at the foot, `n` steps of `h`, going in by `i`
const steps = (T, c, x, y0, z, w, d, n, h, i, stone) => {
  for (let k = 0; k < n; k++) (stone ? T.s : T.p)(P.box(w - k * i * 2, h, d - k * i * 2), dk(c, 1 + k * 0.03), { x, y: y0 + h * (k + 0.5), z }, { flat: true }); // prettier-ignore
};
const discs = (T, c, w, y, z, r, n, ry, x) => {
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * w;
    T.p(wheelOf(r, 0.02), c, ry ? { x, y, z: z + u, ry } : { x: u + (x || 0), y, z }, { ink: 0.4, edge: 0 });
    if (!Q.lite) T.p(wheelOf(r * 0.4, 0.024), 0x4a3a30, ry ? { x, y, z: z + u, ry } : { x: u + (x || 0), y, z }, flat);
  }
};
const REED = 0xd8bc74;
// woven reed: rows of strands over a box, light and dark by turns
const woven = (T, x, y, z, w, h, d, c) => {
  const n = Q.lite ? 1 : Math.max(2, Math.round(h / 0.055));
  for (let i = 0; i < n; i++) T.c(P.box(w + (i % 2 ? 0.012 : 0), h / n, d + (i % 2 ? 0.012 : 0)), i % 2 ? dk(c || REED, 0.82) : c || REED, { x, y: y - h / 2 + (h * (i + 0.5)) / n, z }, { edge: 0, ink: i % 2 ? 1 : 0.4 }); // prettier-ignore
};
const mat = (T, F, x, y, z, w, d, ry) => {
  T.c(P.box(w, 0.018, d), REED, { x, y, z, ry }, soft);
  if (Q.lite) return;
  for (let i = 0; i < 4; i++) T.c(P.box(w * 0.98, 0.004, d * 0.06), i % 2 ? F.c(0) : dk(REED, 0.75), { x: x + sin(ry || 0) * d * (i / 4 - 0.375), y: y + 0.011, z: z + cos(ry || 0) * d * (i / 4 - 0.375), ry }, flat); // prettier-ignore
};
const daykeepers = {
  chair(T, F) {
    // a seat without legs: a drum of reed with a high back leaning away
    woven(T, 0, 0.21, 0, 0.46, 0.42, 0.44);
    T.w(P.box(0.5, 0.04, 0.48), dk(F.wood, 0.9), { y: 0.02 });
    cushion(T, F.c(F.g === 2 ? 0 : 1), 0, 0.445, 0.01, 0.46, 0.44, 0.06);
    const bk = (y, h, w, c) => T.c(P.box(w, h, 0.05), c, { y, z: -0.22 - (y - 0.45) * 0.24, rx: -0.236 }, soft);
    for (let i = 0; i < (Q.lite ? 2 : 9); i++) bk(0.48 + i * (Q.lite ? 0.33 : 0.075), Q.lite ? 0.33 : 0.077, 0.46, i % 2 ? dk(REED, 0.84) : REED); // prettier-ignore
    bk(1.13, 0.06, 0.52, F.c(0));
    bk(1.2, 0.08, 0.34, F.c(0));
    bk(1.28, 0.07, 0.17, F.c(0));
    if (F.g) discs(T, F.pale, 0.42, 1.135, -0.35, 0.026, 5);
    if (F.g === 2) T.m(wheelOf(0.07, 0.03), F.metal, { y: 1.24, z: -0.372, rx: -0.236 });
  },
  stool(T, F) {
    steps(T, F.pale, 0, 0, 0, 0.38, 0.34, 2, 0.08, 0.05);
    T.p(P.box(0.18, 0.18, 0.14), F.c(0), { y: 0.24 });
    T.p(P.box(0.28, 0.06, 0.26), F.pale, { y: 0.35 });
    T.p(P.box(0.4, 0.07, 0.34), F.pale, { y: 0.415 });
  },
  bench(T, F) {
    both((s) => steps(T, F.pale, s * 0.48, 0, 0, 0.36, 0.34, 3, 0.125, 0.045));
    T.s(P.box(1.42, 0.075, 0.36), F.stone, { y: 0.41 });
    mat(T, F, 0, 0.455, 0, 0.34, 1.3, PI / 2);
  },
  table(T, F) {
    const w = F.long ? 2.42 : 1.18,
      d = F.long ? 0.86 : 0.78;
    both((s) => {
      const x = s * (w / 2 - 0.3);
      steps(T, F.pale, x, 0, 0, 0.44, d * 0.8, 3, 0.11, 0.06);
      T.p(P.box(0.2, 0.18, d * 0.5), F.c(0), { x, y: 0.42 });
      T.p(P.box(0.42, 0.13, d * 0.74), F.pale, { x, y: 0.57 });
    });
    T.s(P.box(w, 0.14, d), F.stone, { y: 0.71 });
    if (F.g) both((s) => discs(T, F.pale, w - 0.1, 0.71, s * (d / 2 + 0.004), 0.035, Math.round(w * 7)));
  },
  bed(T, F) {
    steps(T, F.pale, 0, 0, 0, 1.08, 2.06, 2, 0.17, 0.045);
    T.p(P.box(1.06, 0.05, 2.04), F.c(0), { y: 0.05 }, soft);
    if (F.g) both((s) => discs(T, F.c(1), 1.8, 0.25, 0, 0.035, 9, PI / 2, s * 0.498));
    mat(T, F, 0, 0.36, 0, 0.98, 1.94);
    mat(T, F, 0, 0.385, 0, 0.94, 1.88);
    T.c(P.box(0.9, 0.12, 1.84), 0xf0e4cc, { y: 0.45 }, soft);
    cover(T, F.c(0), 0.9, 0.5, -0.3, 0.93, 0.1, 0.045, Q.lite ? null : [F.c(1), 0.09, -0.1, 0.2, 0.5, 0.8]);
    T.c(raw(P.cyl(0.1, 0.1, 0.74, some(14))).rotateZ(PI / 2), F.c(1), { y: 0.57, z: -0.74 }, soft); // a roll for the head
    both((s) => T.c(raw(P.cyl(0.103, 0.103, 0.06, some(14))).rotateZ(PI / 2), F.c(2), { x: s * 0.3, y: 0.57, z: -0.74 }, flat));
    // a stepped board at the head
    for (const [w, y] of [[1.06, 0.5], [0.76, 0.68], [0.42, 0.86]]) T.p(P.box(w, 0.19, 0.08), F.pale, { y, z: -0.99 }); // prettier-ignore
    if (F.g) T.p(wheelOf(0.07, 0.1), F.c(0), { y: 0.82, z: -0.99 }, soft);
  },
  chest(T, F) {
    woven(T, 0, 0.2, 0, 0.86, 0.38, 0.48);
    woven(T, 0, 0.46, 0, 0.92, 0.13, 0.54, mix(REED, F.c(0), 0.35));
    T.c(P.box(0.6, 0.05, 0.36), REED, { y: 0.55 }, soft);
    both((s) => T.c(P.box(0.045, 0.56, 0.56), F.c(0), { x: s * 0.24, y: 0.29 }, soft));
    discs(T, F.pale, 0.7, 0.46, 0.285, 0.035, 5);
    if (F.g === 2) T.m(P.box(0.1, 0.1, 0.03), F.metal, { y: 0.3, z: 0.26 });
  },
  counter(T, F) {
    steps(T, F.pale, 0, 0, 0, 2.3, 0.7, 3, 0.1, 0.03);
    T.p(P.box(2.1, 0.62, 0.5), F.pale, { y: 0.6 });
    T.p(P.box(2.11, 0.24, 0.505), F.c(0), { y: 0.56 }, soft);
    // a stepped fret along the band
    if (!Q.lite) for (let i = 0; i < 7; i++) for (const [a, b, w, h] of [[0, -0.07, 0.2, 0.045], [0.04, -0.02, 0.12, 0.045], [0.07, 0.035, 0.05, 0.06]]) T.p(P.box(w, h, 0.01), F.pale, { x: -0.9 + i * 0.3 + a, y: 0.555 + b, z: 0.258 }, flat); // prettier-ignore
    T.s(P.box(2.34, 0.09, 0.72), F.stone, { y: 0.955 });
    discs(T, F.c(1), 2.2, 0.955, 0.364, 0.03, 17);
  },
  shelf(T, F) {
    // niches in plaster, the uprights going up in steps
    both((s) => (T.p(P.box(0.12, 1.48, 0.34), F.pale, { x: s * 0.51, y: 0.74 }), T.p(P.box(0.2, 0.2, 0.36), F.pale, { x: s * 0.47, y: 0.1 }), T.p(P.box(0.18, 0.1, 0.35), F.c(0), { x: s * 0.48, y: 1.38 }))); // prettier-ignore
    T.p(P.box(1.0, 1.44, 0.03), dk(F.c(0), 0.8), { y: 0.74, z: -0.15 }, soft);
    for (const y of [0.09, 0.53, 0.98]) T.p(P.box(0.94, 0.07, 0.32), F.pale, { y });
    T.s(P.box(1.14, 0.06, 0.36), F.stone, { y: 1.47 });
    if (F.bare) return;
    for (let i = 0; i < 3; i++) (jar(T, [0xb0603a, F.pale, F.c(0)][i], -0.29 + i * 0.29, 0.565, 0.02, 0.24, 0.11, 0.7), jar(T, [F.c(1), 0xb0603a, 0x3a3230][i], -0.29 + i * 0.29, 1.015, 0.02, 0.27, 0.09, 0.45)); // prettier-ignore
    woven(T, -0.22, 0.24, 0, 0.36, 0.22, 0.26);
    for (let i = 0; i < 6; i++) T.p(sculpt(6, 5, (a, b, e) => [a * 0.03, b * 0.03, e * 0.09]), [0xe8b83a, 0xc85a2a, 0x7a3a5a][i % 3], { x: 0.1 + (i % 3) * 0.12, y: 0.16 + (i > 2 ? 0.05 : 0), z: 0.02 }, flat); // prettier-ignore
  },
  hearth(T, F) {
    // three round stones and a fire between two stepped shoulders, the smoke going up a stair of plaster
    T.p(P.box(1.7, 0.1, 0.78), F.pale, { y: 0.05, z: 0.04 });
    both((s) => {
      T.p(P.box(0.34, 1.0, 0.6), F.pale, { x: s * 0.66, y: 0.5 });
      T.p(P.box(0.345, 0.3, 0.605), F.c(0), { x: s * 0.66, y: 0.25 }, soft);
      T.p(P.box(0.16, 0.2, 0.58), F.pale, { x: s * 0.42, y: 0.98 });
      T.p(P.box(0.14, 0.14, 0.58), F.pale, { x: s * 0.29, y: 1.02 });
    });
    T.p(P.box(1.1, 1.04, 0.06), 0x3a2a24, { y: 0.52, z: -0.27 }, soft);
    T.p(P.box(1.72, 0.18, 0.66), F.pale, { y: 1.16 });
    discs(T, F.c(1), 1.6, 1.16, 0.334, 0.045, 11);
    for (const [w, y, h] of [[1.36, 1.42, 0.36], [1.02, 1.8, 0.4], [0.7, 2.18, 0.38], [0.44, 2.62, 0.52]]) T.p(P.box(w, h, 0.36 + w * 0.08), y === 1.8 ? F.c(0) : F.pale, { y, z: -0.1 }); // prettier-ignore
    T.p(wheelOf(0.13, 0.05), F.metal, { y: 1.8, z: 0.13 }, { gloss: 0.5 });
    for (let i = 0; i < 3; i++) T.s(sculpt(8, 6, (a, b, e) => [a * 0.13, b * 0.12, e * 0.12]), F.stone, { x: sin(i * 2.094) * 0.24, y: 0.19, z: 0.06 + cos(i * 2.094) * 0.18 }); // prettier-ignore
    blaze(T, 0, 0.1, 0.02, 0.44, 0.42);
    T.p(disc(0.27, 0.035, 18), 0x4a3a34, { y: 0.72, z: -0.02 }, soft); // the griddle
  },
  stove(T, F) {
    steps(T, F.pale, 0, 0, 0, 0.9, 0.74, 2, 0.12, 0.05);
    T.p(P.box(0.78, 0.6, 0.62), F.pale, { y: 0.54 });
    T.p(P.box(0.785, 0.12, 0.625), F.c(0), { y: 0.72 }, soft);
    T.p(cut([[-0.18, 0], [0.18, 0], [0.18, 0.18], [0.09, 0.18], [0.09, 0.28], [-0.09, 0.28], [-0.09, 0.18], [-0.18, 0.18]], 0.02), 0x2a1c18, { y: 0.28, z: 0.312 }, soft); // prettier-ignore
    for (let i = 0; i < 3; i++)
      T.f(P.box(0.24 - i * 0.07, 0.05, 0.012), [0xff6a1e, 0xffa030, 0xffe07a][i], { y: 0.33 + i * 0.05, z: 0.326 });
    T.p(P.box(0.86, 0.06, 0.7), F.pale, { y: 0.86 });
    T.p(disc(0.27, 0.03, 18), 0x4a3a34, { y: 0.89 }, soft);
  },
};

/* ---------- afronauts ---------- */
const trumpet = (r0, r1, h, r2) => loft([{ y: h, r: r2 || r1 * 2.4 }, { y: h * 0.93, r: r1 * 1.3 }, { y: h * 0.6, r: r1 }, { y: h * 0.25, r: r1 * 1.15 }, { y: h * 0.08, r: r0 * 0.55 }, { y: 0.012, r: r0 }, { y: 0, r: r0 }], { seg: some(18), bottom: true }); // prettier-ignore
const CHROME = 0xd6dbe4;
// a slab with round ends, w long and d deep, its upper face at y
const pill = (w, d, h) => {
  const pts = [],
    r = d / 2,
    n = some(10);
  for (let i = 0; i <= n; i++) pts.push([w / 2 - r + sin((i / n) * PI) * r, cos((i / n) * PI) * r]);
  for (let i = 0; i <= n; i++) pts.push([-(w / 2 - r) - sin((i / n) * PI) * r, -cos((i / n) * PI) * r]);
  return cut(pts.reverse(), h).rotateX(PI / 2);
};
const star = (r, t) => cut(starPts(r, 5, 0.42), t);
const afronauts = {
  chair(T, F) {
    T.m(trumpet(0.2, 0.03, 0.36, 0.1), CHROME, {}, { gloss: 1 });
    // half an egg to sit in
    T.p(
      grid(some(9), some(16), false, (r, c) => {
        const n = some(9) - 1,
          t = r / n,
          a = ((c / some(16)) * 2 - 1) * 2.55,
          up = 0.5 + 0.5 * cos(a),
          h = 0.36 + t * t * (0.12 + 0.72 * up ** 1.3),
          q = sin(Math.min(1, t * 1.25) * PI * 0.5) * (0.27 - 0.05 * t * up);
        return [sin(a) * q, h, -cos(a) * q * (0.86 + 0.24 * t * up)];
      }),
      F.white,
      {},
      soft,
    );
    cushion(T, F.c(0), 0, 0.44, 0.02, 0.4, 0.38, 0.08);
    cushion(T, F.c(0), 0, 0.72, -0.21, 0.3, 0.1, 0.34);
    if (F.g) T.p(star(0.075, 0.02), F.c(1), { y: 0.98, z: -0.235, rx: -0.12 }, flat);
    if (F.g === 2) T.f(raw(ring(0.17, 0.012)).rotateX(PI / 2), F.light, { y: 0.022 });
  },
  stool(T, F) {
    T.m(trumpet(0.17, 0.028, 0.38, 0.13), CHROME, {}, { gloss: 1 });
    T.m(disc(0.19, 0.03, 20), CHROME, { y: 0.385 }, { gloss: 1 });
    cushion(T, F.c(1), 0, 0.42, 0, 0.36, 0.36, 0.08);
  },
  bench(T, F) {
    both((s) => T.m(trumpet(0.17, 0.035, 0.34, 0.12), CHROME, { x: s * 0.46 }, { gloss: 1 }));
    T.p(pill(1.42, 0.38, 0.06), F.white, { y: 0.36 }, soft);
    cushion(T, F.c(0), 0, 0.41, 0, 1.36, 0.36, 0.1);
    if (!Q.lite) for (const x of [-0.34, 0, 0.34]) T.c(P.box(0.02, 0.012, 0.35), dk(F.c(0), 0.7), { x, y: 0.457 }, flat);
  },
  table(T, F) {
    const w = F.long ? 2.42 : 1.18,
      d = F.long ? 0.86 : 0.78;
    for (const x of F.long ? [-0.7, 0.7] : [0]) T.m(trumpet(0.3, 0.05, 0.72, 0.2), CHROME, { x }, { gloss: 1 });
    T.p(pill(w, d, 0.05), F.white, { y: 0.755 }, soft);
    T.m(pill(w + 0.02, d + 0.02, 0.022), CHROME, { y: 0.755 }, { gloss: 1, edge: 0 });
    T.f(pill(w - 0.1, d - 0.1, 0.012), F.light, { y: 0.724 });
    if (F.g) T.p(pill(w * 0.72, d * 0.62, 0.003), F.c(0), { y: 0.7812 }, flat), T.p(pill(w * 0.6, d * 0.48, 0.003), F.white, { y: 0.7822 }, flat); // prettier-ignore
  },
  bed(T, F) {
    // a pod: a round-ended tub with a line of light under it and a great ring at the head
    T.f(pill(1.86, 0.86, 0.05), F.light, { y: 0.05, ry: PI / 2 });
    T.p(pill(2.02, 1.04, 0.24), F.white, { y: 0.24, ry: PI / 2 }, soft);
    T.m(pill(2.05, 1.07, 0.03), CHROME, { y: 0.36, ry: PI / 2 }, { gloss: 1, edge: 0 });
    T.c(P.box(0.86, 0.12, 1.8), 0xf6f4f0, { y: 0.44 }, soft);
    cover(T, F.c(0), 0.9, 0.5, -0.3, 0.9, 0.1, 0.05, Q.lite ? null : [F.c(1), 0.08, 0.1, 0.24]);
    pillow(T, 0, 0.5, -0.66, 0.66, 0.36, F.c(1));
    T.m(ring(0.54, 0.045), CHROME, { y: 0.78, z: -0.95 }, { gloss: 1 });
    T.p(wheelOf(0.5, 0.03), F.c(2), { y: 0.78, z: -0.96 }, soft);
    T.p(star(0.3, 0.03), F.white, { y: 0.84, z: -0.935 }, soft);
  },
  chest(T, F) {
    T.p(pill(0.94, 0.5, 0.42), F.white, { y: 0.27 }, soft);
    T.p(pill(0.95, 0.51, 0.05), F.c(0), { y: 0.26 }, flat);
    T.p(pill(0.95, 0.51, 0.05), F.c(1), { y: 0.2 }, flat);
    T.m(pill(0.97, 0.53, 0.03), CHROME, { y: 0.46 }, { gloss: 1, edge: 0 });
    T.p(sculpt(some(18), 6, (a, b, e) => [Math.sign(a) * abs(a) ** 0.6 * 0.46, Math.max(0, b) * 0.12, Math.sign(e) * abs(e) ** 0.7 * 0.24]), F.white, { y: 0.47 }, soft); // prettier-ignore
    T.m(P.box(0.12, 0.09, 0.03), CHROME, { y: 0.44, z: 0.255 }, { gloss: 1 });
    T.f(wheelOf(0.02, 0.012), F.light, { y: 0.44, z: 0.275 });
    both((s) => T.m(P.cyl(0.05, 0.07, 0.06, 12), CHROME, { x: s * 0.3, y: 0.03 }, { gloss: 1 }));
  },
  counter(T, F) {
    T.p(pill(2.2, 0.56, 0.84), F.white, { y: 0.48 }, soft);
    [0, 1, 2].forEach((i) => T.p(pill(2.21, 0.57, 0.08), F.c(i), { y: 0.62 - i * 0.12 }, flat));
    T.f(pill(2.22, 0.58, 0.03), F.light, { y: 0.88 });
    T.m(pill(2.16, 0.52, 0.06), CHROME, { y: 0.03 }, { gloss: 1 });
    T.p(pill(2.34, 0.72, 0.07), F.white, { y: 0.965 }, soft);
    T.m(pill(2.36, 0.74, 0.025), CHROME, { y: 0.965 }, { gloss: 1, edge: 0 });
  },
  shelf(T, F) {
    both((s) => T.m(P.cyl(0.028, 0.028, 1.5, 10), CHROME, { x: s * 0.5, y: 0.75 }, { gloss: 1 }));
    both((s) => T.m(P.cyl(0.1, 0.12, 0.03, 14), CHROME, { x: s * 0.5, y: 0.015 }, { gloss: 1 }));
    for (const y of [0.12, 0.56, 1.0, 1.475]) (T.p(pill(1.14, 0.34, 0.04), F.white, { y }, soft), T.f(pill(1.1, 0.3, 0.01), F.light, { y: y - 0.024 })); // prettier-ignore
    if (F.bare) return;
    for (let i = 0; i < 4; i++) T.p(loft([{ y: 0.24, r: 0.03 }, { y: 0.18, r: 0.035 }, { y: 0.12, r: 0.075 }, { y: 0.02, r: 0.075 }, { y: 0, r: 0.05 }], { seg: 12, top: true }), F.c(i), { x: -0.36 + i * 0.24, y: 0.58 }, { edge: 0, gloss: 0.6 }); // prettier-ignore
    T.p(P.ball(0.13, 16, 12), F.c(1), { x: -0.27, y: 1.15 }, { edge: 0, gloss: 0.6 });
    T.m(raw(ring(0.19, 0.012)).rotateX(1.2), CHROME, { x: -0.27, y: 1.15 }, { gloss: 1 });
    T.p(star(0.12, 0.04), F.metal, { x: 0.24, y: 1.14 }, { gloss: 0.6 });
    for (let i = 0; i < 2; i++) T.p(P.box(0.34, 0.24, 0.24), F.c(i + 1), { x: -0.24 + i * 0.46, y: 0.26 }, soft);
  },
  hearth(T, F) {
    // a pillar of glass with slow fire in it, held between two rings
    T.p(pill(1.62, 0.7, 0.3), F.white, { y: 0.17 }, soft);
    [0, 1, 2].forEach((i) => T.p(pill(1.63, 0.71, 0.04), F.c(i), { y: 0.24 - i * 0.06 }, flat));
    both((s) => (T.m(P.cyl(0.05, 0.05, 1.0, 12), CHROME, { x: s * 0.62, y: 0.8 }, { gloss: 1 }), T.f(P.ball(0.075, 12, 8), F.light, { x: s * 0.62, y: 1.36 }))); // prettier-ignore
    T.p(pill(1.66, 0.5, 0.07), F.white, { y: 1.225, z: -0.02 }, soft);
    T.m(P.cyl(0.36, 0.4, 0.1, some(22)), CHROME, { y: 0.37 }, { gloss: 1 });
    T.m(P.cyl(0.4, 0.36, 0.1, some(22)), CHROME, { y: 1.15 }, { gloss: 1 });
    T.p(P.cyl(0.18, 0.18, 0.76, 14), 0x3a1a3a, { y: 0.76, z: -0.06 }, soft);
    for (let i = 0; i < (Q.lite ? 5 : 9); i++) T.f(sculpt(8, 7, (a, b, e) => [a * (0.1 - (i % 3) * 0.02), b * (0.12 - (i % 4) * 0.015), e * (0.1 - (i % 3) * 0.02)]), [0xff6a3a, 0xffa838, 0xffe08a, F.light][i % 4], { x: sin(i * 2.1) * 0.2, y: 0.5 + ((i * 0.37) % 1) * 0.52, z: 0.02 + cos(i * 2.1) * 0.18 }); // prettier-ignore
    for (let i = 0; i < 6; i++) T.m(P.cyl(0.012, 0.012, 0.76, 6), CHROME, { x: sin(i * 1.047) * 0.34, y: 0.77, z: cos(i * 1.047) * 0.34 }, { gloss: 1, edge: 0 }); // prettier-ignore
    T.p(loft([{ y: 2.9, r: 0.42 }, { y: 2.6, r: 0.2 }, { y: 1.7, r: 0.16 }, { y: 1.26, r: 0.34 }], { seg: some(20) }), F.white, { z: -0.04 }, soft); // prettier-ignore
    for (const y of [1.8, 2.1, 2.4]) T.f(raw(ring(0.2, 0.015)).rotateX(PI / 2), F.light, { y, z: -0.04 });
  },
  stove(T, F) {
    T.p(pill(0.92, 0.7, 0.8), F.white, { y: 0.44 }, soft);
    T.p(pill(0.93, 0.71, 0.07), F.c(0), { y: 0.7 }, flat);
    T.m(pill(0.95, 0.73, 0.04), CHROME, { y: 0.86 }, { gloss: 1, edge: 0 });
    both((s) => (T.p(disc(0.15, 0.012, 18), 0x2a2430, { x: s * 0.2, y: 0.884 }, soft), T.f(raw(ring(0.09, 0.012)).rotateX(PI / 2), 0xff7a3a, { x: s * 0.2, y: 0.893 }))); // prettier-ignore
    T.p(wheelOf(0.19, 0.02), 0x2a2430, { y: 0.4, z: 0.352 }, soft);
    T.f(wheelOf(0.14, 0.02), 0xff9a4a, { y: 0.4, z: 0.358 });
    T.m(ring(0.19, 0.022), CHROME, { y: 0.4, z: 0.358 }, { gloss: 1 });
    for (let i = 0; i < 4; i++) T.p(wheelOf(0.022, 0.02), F.c(i), { x: -0.15 + i * 0.1, y: 0.79, z: 0.352 }, flat);
  },
  barrel(T, F) {
    T.p(P.cyl(0.32, 0.32, 0.92, some(20)), F.white, { y: 0.5 }, soft);
    for (const [y, i] of [[0.7, 0], [0.62, 1], [0.54, 2]]) T.p(P.cyl(0.323, 0.323, 0.06, some(20)), F.c(i), { y }, flat); // prettier-ignore
    for (const y of [0.06, 0.95]) T.m(P.cyl(0.345, 0.345, 0.05, some(20)), CHROME, { y }, { gloss: 1 });
    T.m(P.cyl(0.05, 0.05, 0.05, 10), CHROME, { x: 0.15, y: 1.0 }, { gloss: 1 });
  },
  crate(T, F) {
    T.p(P.box(0.64, 0.6, 0.64), F.white, { y: 0.33 });
    T.p(P.box(0.65, 0.09, 0.65), F.c(0), { y: 0.44 }, soft);
    corners((a, b) => T.m(P.box(0.08, 0.68, 0.08), CHROME, { x: a * 0.3, y: 0.34, z: b * 0.3 }, { gloss: 1 }));
    T.p(star(0.1, 0.02), F.c(1), { y: 0.24, z: 0.325 }, flat);
  },
};

/* ---------- domes ---------- */
const rod = (T, c, a, b, r) => T.p(tube([[...a, r || 0.018], [...b, r || 0.018]], { seg: some(7) }), c, {}, soft); // prettier-ignore
const knob = (T, c, p, r) => T.p(P.ball(r || 0.03, 8, 6), c, { x: p[0], y: p[1], z: p[2] }, soft);
const leaf = (T, x, y, z, l, a, lean, c) => T.p(sculpt(5, 5, (u, v, w) => [u * l * 0.22, (v * 0.5 + 0.5) * l, w * 0.012 - (v * 0.5 + 0.5) ** 2 * l * 0.35]), c, { x, y, z, ry: a, rx: lean || 0.3 }, { ink: 0.6, edge: 0 }); // prettier-ignore
const plant = (T, x, y, z, s, k) => {
  if (Q.lite) return T.p(P.blob(s * 0.6), 0x5a9a4a, { x, y: y + s * 0.5, z }, soft);
  for (let i = 0; i < 6; i++) leaf(T, x, y, z, s * (0.8 + ((i * k) % 3) * 0.2), i * 1.05 + k, 0.55 + (i % 2) * 0.45, [0x4a8a3e, 0x6aaa4a, 0x3e7a4a, 0x86b850][(i + k) % 4]); // prettier-ignore
};
const pot = (T, x, y, z, r, k, c) => {
  T.p(P.cyl(r, r * 0.72, r * 1.5, some(12)), c || 0xc87a4a, { x, y: y + r * 0.75, z }, soft);
  T.p(P.cyl(r * 0.88, r * 0.88, 0.01, some(12)), 0x4a3426, { x, y: y + r * 1.5, z }, flat);
  plant(T, x, y + r * 1.4, z, r * 2.6, k);
};
const hexagon = (r, h) => raw(P.cyl(r, r, h, 6)).rotateY(PI / 6);
const domes = {
  chair(T, F) {
    // two loops of white tube, canvas slung between them
    const W = F.white;
    both((s) => T.p(tube([[s * 0.23, 0.02, 0.2, 0.017], [s * 0.23, 0.03, -0.16, 0.017], [s * 0.23, 0.42, -0.08, 0.017], [s * 0.23, 0.95, -0.3, 0.017]], { seg: some(8), smooth: 3 }), W, {}, soft)); // prettier-ignore
    both((s) => T.p(tube([[s * 0.23, 0.02, 0.2, 0.017], [s * 0.23, 0.3, 0.24, 0.017], [s * 0.23, 0.47, 0.2, 0.017], [s * 0.23, 0.43, -0.1, 0.017]], { seg: some(8), smooth: 3 }), W, {}, soft)); // prettier-ignore
    for (const [y, z] of [[0.02, 0.2], [0.95, -0.3], [0.47, 0.2]]) rod(T, W, [-0.23, y, z], [0.23, y, z], 0.017); // prettier-ignore
    const n = 5;
    T.c(grid(n + 1, 4, false, (r, c) => [(c / 4 - 0.5) * 0.45, 0.475 - sin((r / n) * PI) * 0.045 - 0.02 * sin((c / 4) * PI), 0.2 - (r / n) * 0.33]), F.c(0), {}, soft); // prettier-ignore
    T.c(grid(n + 1, 4, false, (r, c) => [(c / 4 - 0.5) * 0.45, 0.47 + (r / n) * 0.48, -0.13 - (r / n) * 0.17 - sin((r / n) * PI) * 0.04 - 0.015 * sin((c / 4) * PI)]), F.c(0), {}, soft); // prettier-ignore
    if (F.g) T.c(P.box(0.3, 0.07, 0.012), F.c(1), { y: 0.8, z: -0.262, rx: -0.33 }, flat);
    if (F.g === 2) both((s) => (rod(T, W, [s * 0.25, 0.68, -0.2], [s * 0.25, 0.68, 0.14]), T.w(P.box(0.06, 0.03, 0.3), F.wood, { x: s * 0.25, y: 0.7, z: -0.02 }))); // prettier-ignore
  },
  stool(T, F) {
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3,
        b = a + PI / 3,
        A = [sin(a) * 0.18, 0.02, cos(a) * 0.18],
        B = [sin(a + PI / 6) * 0.15, 0.39, cos(a + PI / 6) * 0.15],
        D = [sin(b) * 0.18, 0.02, cos(b) * 0.18];
      if (i % 2 === 0 || !Q.lite) rod(T, F.white, A, B, 0.012), rod(T, F.white, B, D, 0.012), rod(T, F.white, A, D, 0.012);
    }
    T.w(hexagon(0.19, 0.04), F.wood, { y: 0.4 });
    T.c(
      sculpt(10, 5, (a, b, e) => [a * 0.17, Math.max(-0.2, b) * 0.04, e * 0.17]),
      0x6a9a48,
      { y: 0.418 },
      soft,
    ); // moss
  },
  bench(T, F) {
    // a board between two tubs, with what grows in them
    both((s) => (T.p(hexagon(0.2, 0.42), F.white, { x: s * 0.6, y: 0.21 }), T.p(hexagon(0.17, 0.02), 0x4a3426, { x: s * 0.6, y: 0.42 }, flat), T.p(hexagon(0.205, 0.05), F.c(0), { x: s * 0.6, y: 0.3 }, soft))); // prettier-ignore
    top(T, F.wood, 1.34, 0.35, 0.45, 0.04, 3);
    both((s) => plant(T, s * 0.68, 0.42, -0.14, 0.3, s + 2));
  },
  table(T, F) {
    const w = F.long ? 2.42 : 1.18,
      d = F.long ? 0.86 : 0.78,
      e = w / 2 - 0.12,
      n = F.long ? 4 : 2;
    // a truss of white rods, a tub of ferns under it, a pale top with cut corners
    both((s) => {
      for (let i = 0; i < n; i++) {
        const a = -e + (i * 2 * e) / n,
          b = -e + ((i + 1) * 2 * e) / n,
          m = (a + b) / 2;
        rod(T, F.white, [a, 0.02, s * 0.3], [m, 0.7, s * 0.26], 0.016);
        rod(T, F.white, [m, 0.7, s * 0.26], [b, 0.02, s * 0.3], 0.016);
        knob(T, F.metal, [m, 0.7, s * 0.26]);
      }
      rod(T, F.white, [-e, 0.02, s * 0.3], [e, 0.02, s * 0.3], 0.016);
      rod(T, F.white, [s * e, 0.02, -0.3], [s * e, 0.02, 0.3], 0.016);
    });
    T.p(hexagon(0.2, 0.2), 0xc87a4a, { y: 0.12 });
    plant(T, 0, 0.2, 0, 0.4, 1);
    const c = 0.16;
    T.p(cut([[-w / 2 + c, -d / 2], [w / 2 - c, -d / 2], [w / 2, -d / 2 + c], [w / 2, d / 2 - c], [w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c]], 0.05), mix(F.wood, 0xf4ecd8, 0.62), { y: 0.755, rx: PI / 2 }); // prettier-ignore
    if (F.g && !Q.lite) for (let i = 0; i < Math.round(w / 0.3); i++) T.p(hexagon(0.1, 0.003), i % 2 ? F.c(0) : F.c(1), { x: -w / 2 + 0.24 + i * 0.3, y: 0.7815, z: i % 2 ? 0.12 : -0.12 }, flat); // prettier-ignore
  },
  bed(T, F) {
    const W = F.white;
    both((s) => {
      rod(T, W, [s * 0.5, 0.36, -0.98], [s * 0.5, 0.36, 0.98], 0.022);
      for (let i = 0; i < 4; i++) (rod(T, W, [s * 0.5, 0.02, -0.98 + i * 0.49], [s * 0.5, 0.36, -0.735 + i * 0.49], 0.014), rod(T, W, [s * 0.5, 0.36, -0.735 + i * 0.49], [s * 0.5, 0.02, -0.49 + i * 0.49], 0.014)); // prettier-ignore
      rod(T, W, [s * 0.5, 0.02, -0.98], [s * 0.5, 0.02, 0.98], 0.014);
      rod(T, W, [-0.5, 0.36, s * 0.98], [0.5, 0.36, s * 0.98], 0.022);
    });
    T.c(P.box(0.94, 0.12, 1.9), 0xf4eeda, { y: 0.43 }, soft);
    cover(T, F.c(0), 0.9, 0.49, -0.3, 0.94, 0.12, 0.05);
    if (!Q.lite) for (let i = 0; i < 7; i++) T.c(hexagon(0.1, 0.004), i % 2 ? F.c(1) : mix(F.c(0), 0xffffff, 0.4), { x: (i % 3) * 0.26 - 0.26, y: 0.566, z: -0.08 + i * 0.14 }, flat); // prettier-ignore
    pillow(T, 0, 0.49, -0.7, 0.7, 0.38);
    // half a little dome at the head, and a vine that has found it
    const arch = (r, t) =>
      Array.from({ length: 7 }, (_, i) => [cos((i / 6) * PI) * r * 0.54, 0.36 + sin((i / 6) * PI) * r * 1.0, -0.98 + t]);
    for (const [r, t] of [[1, 0], [0.86, 0.34]]) T.p(tube(arch(r, t).map((p) => [...p, 0.016]), { seg: some(7), smooth: 1 }), W, {}, soft); // prettier-ignore
    const A = arch(1, 0),
      B = arch(0.86, 0.34);
    for (let i = 0; i < 6; i++) rod(T, W, A[i], B[i], 0.01), rod(T, W, A[i + 1], B[i], 0.01);
    if (!Q.lite) for (let i = 1; i < 6; i++) leaf(T, A[i][0], A[i][1], A[i][2] + 0.03, 0.14, i, 0.9, i % 2 ? 0x5a9a4a : 0x7ab050);
  },
  chest(T, F) {
    // a cabinet of small drawers, each with the name of a seed
    T.w(P.box(0.92, 0.5, 0.48), F.wood, { y: 0.29 });
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++) {
        const p = { x: -0.33 + c * 0.22, y: 0.14 + r * 0.15, z: 0.243 };
        T.w(P.box(0.2, 0.13, 0.02), (r + c) % 3 ? dk(F.wood, 1.2) : F.c(0), p);
        if (!Q.lite) (T.p(P.box(0.09, 0.045, 0.006), 0xf6f0dc, Object.assign({}, p, { y: p.y + 0.02, z: 0.256 }), flat), T.m(P.ball(0.014, 6, 5), F.metal, Object.assign({}, p, { y: p.y - 0.03, z: 0.262 }))); // prettier-ignore
      }
    T.p(P.box(0.96, 0.04, 0.52), F.white, { y: 0.56 });
    corners((a, b) => T.p(P.cyl(0.03, 0.03, 0.05, 8), F.white, { x: a * 0.4, y: 0.025, z: b * 0.19 }));
  },
  counter(T, F) {
    // a potting bench: pots under it in a row, hexagons along the front
    both((s) => T.p(P.box(0.08, 0.95, 0.6), F.white, { x: s * 1.06, y: 0.48 }));
    T.p(P.box(2.1, 0.42, 0.05), F.white, { y: 0.73, z: 0.26 });
    for (let i = 0; i < 9; i++) T.p(raw(hexagon(0.115, 0.02)).rotateX(PI / 2), F.c(i), { x: -0.92 + i * 0.23, y: 0.73 + (i % 2 ? 0.05 : -0.05), z: 0.29 }, soft); // prettier-ignore
    T.w(P.box(2.1, 0.04, 0.55), F.wood, { y: 0.12 });
    for (let i = 0; i < 6; i++) pot(T, -0.85 + i * 0.34, 0.14, 0.1, 0.09, i + 1, i % 3 ? null : F.c(0));
    T.p(P.box(2.34, 0.06, 0.72), mix(F.wood, 0xf4ecd8, 0.62), { y: 0.97 });
  },
  shelf(T, F) {
    const W = F.white;
    both((s) => both((b) => rod(T, W, [s * 0.52, 0, b * 0.13], [s * 0.52, 1.48, b * 0.13], 0.016)));
    both((s) => (rod(T, W, [-0.52, 0.1, -0.13], [0.52, 1.44, -0.13], 0.01), rod(T, W, [s * 0.52, 0.1, -0.13], [s * 0.52, 0.55, 0.13], 0.01))); // prettier-ignore
    for (const y of [0.1, 0.55, 1.0]) T.w(P.box(1.08, 0.035, 0.32), F.wood, { y });
    T.p(P.box(1.12, 0.045, 0.34), W, { y: 1.478 });
    if (F.bare) return;
    for (let i = 0; i < 4; i++) (pot(T, -0.38 + i * 0.25, 0.57, 0, 0.075, i + 2, i % 2 ? F.c(1) : null), jar(T, [0xd8e8e0, 0x9ac0a8, 0xe8dcb0, 0xb8d0d8][i], -0.38 + i * 0.25, 1.02, 0, 0.26, 0.085, 0.75)); // prettier-ignore
    T.m(loft([{ y: 0.26, r: 0.05 }, { y: 0.22, r: 0.13 }, { y: 0, r: 0.13 }], { seg: 12, top: true }), 0xc87a4a, { x: -0.28, y: 0.12 }, soft); // prettier-ignore
    T.m(
      tube(
        [
          [-0.16, 0.2, 0, 0.02],
          [-0.02, 0.33, 0, 0.012],
          [0.03, 0.38, 0, 0.028],
        ],
        { seg: 8 },
      ),
      0xc87a4a,
      {},
      soft,
    ); // the can
    T.c(P.box(0.3, 0.2, 0.24), 0xc8a868, { x: 0.3, y: 0.22 }, soft);
  },
  hearth(T, F) {
    // no fire: a dish that has kept the sun, and a copper boiler glowing with it
    T.p(hexagon(0.78, 0.12), F.white, { y: 0.06, sz: 0.5 });
    const cu = 0xc87a4a;
    T.m(loft([{ y: 1.24, r: 0.12 }, { y: 1.12, r: 0.3 }, { y: 0.95, r: 0.38 }, { y: 0.4, r: 0.38 }, { y: 0.26, r: 0.3 }, { y: 0.12, r: 0.34 }], { seg: some(20), top: true }), cu, { z: -0.04 }, { edge: 0, gloss: 0.8 }); // prettier-ignore
    for (const y of [0.46, 0.92]) T.m(P.cyl(0.39, 0.39, 0.04, some(20)), dk(cu, 0.75), { y, z: -0.04 }, { gloss: 0.8 });
    T.p(wheelOf(0.24, 0.04), 0x4a2a1c, { y: 0.69, z: 0.33 }, soft);
    T.f(wheelOf(0.2, 0.05), 0xffc04a, { y: 0.69, z: 0.335 });
    T.f(wheelOf(0.12, 0.05), 0xfff0b0, { y: 0.69, z: 0.342 });
    T.m(ring(0.24, 0.028), F.metal, { y: 0.69, z: 0.352 }, { gloss: 0.8 });
    for (let i = 0; i < 8; i++) T.m(P.box(0.03, 0.1, 0.015), F.metal, { x: sin(i * 0.785) * 0.34, y: 0.69 + cos(i * 0.785) * 0.34, z: 0.31, rz: -i * 0.785 }, soft); // prettier-ignore
    T.m(tube([[0, 1.2, -0.04, 0.06], [0, 1.7, -0.06, 0.05], [0.1, 2.2, -0.1, 0.05], [0.1, 2.9, -0.1, 0.05]], { seg: some(10), smooth: 2 }), cu, {}, { edge: 0, gloss: 0.8 }); // prettier-ignore
    both((s) => (T.m(tube([[s * 0.36, 0.5, -0.04, 0.03], [s * 0.6, 0.62, 0, 0.03], [s * 0.66, 0.95, 0, 0.03], [s * 0.66, 1.2, 0, 0.03]], { seg: 8, smooth: 3 }), cu, {}, { edge: 0, gloss: 0.8 }), pot(T, s * 0.62, 1.26, 0, 0.1, s + 3, F.c(0)))); // prettier-ignore
    T.w(P.box(1.62, 0.05, 0.42), F.wood, { y: 1.235, z: -0.04 });
  },
  stove(T, F) {
    T.p(hexagon(0.48, 0.12), F.white, { y: 0.06 });
    for (let i = 0; i < 6; i++) T.p(P.box(0.4, 0.62, 0.03), i % 2 ? F.white : F.c(0), { x: sin(i * 1.047) * 0.34, y: 0.45, z: cos(i * 1.047) * 0.34, ry: i * 1.047 }); // prettier-ignore
    T.f(wheelOf(0.11, 0.03), 0xffb040, { y: 0.45, z: 0.355 });
    T.m(ring(0.12, 0.02), F.metal, { y: 0.45, z: 0.37 }, { gloss: 0.8 });
    T.m(hexagon(0.46, 0.08), 0xc87a4a, { y: 0.82 }, { gloss: 0.8 });
    T.m(disc(0.2, 0.03, 16), 0x8a5030, { y: 0.875 }, { gloss: 0.5 });
  },
};

/* ---------- curves ---------- */
const TILE = [0xf4ecd8, 0x4aa0b0, 0xe8a838, 0xd85a4a, 0x5a9a5a, 0x7a5aa0];
// bits of broken tile set over a surface: at(i) gives [x, y, z, turn, lean] for each of n
const chips = (T, F, n, r, at) => {
  if (Q.lite) return;
  for (let i = 0; i < n; i++) {
    const [x, y, z, ry, rx] = at(i, (i * 0.618) % 1);
    T.p(P.cyl(r * (0.7 + ((i * 7) % 5) * 0.12), r * (0.7 + ((i * 7) % 5) * 0.12), 0.012, 5 + (i % 3)), i % 3 === 2 ? TILE[(i * 5) % 6] : F.c(i), { x, y, z, ry: ry || 0, rx: rx || 0, rz: 0 }, { edge: 0, ink: 0, gloss: 0.5 }); // prettier-ignore
  }
};
const bone = (T, c, pts) => T.w(tube(pts, { seg: some(9), smooth: 3 }), c, {}, soft);
// a leaf-like slab: its rim wanders
const leafTop = (w, d, h, k) => loft([{ y: h, rx: w / 2 - 0.02, rz: d / 2 - 0.02, n: 2.6 }, { y: h * 0.8, rx: w / 2, rz: d / 2, n: 2.6 }, { y: h * 0.3, rx: w / 2 - 0.01, rz: d / 2 - 0.01, n: 2.6 }, { y: 0, rx: w / 2 - 0.07, rz: d / 2 - 0.07, n: 2.6 }], { seg: some(34), top: true, bottom: true, fold: (a) => 1 + 0.045 * sin(a * 3 + k) + 0.02 * sin(a * 5 + k * 2) }); // prettier-ignore
const curves = {
  chair(T, F) {
    const w = F.wood;
    both((s) => {
      bone(T, w, [[s * 0.17, 0.4, 0.16, 0.034], [s * 0.21, 0.24, 0.2, 0.019], [s * 0.19, 0.08, 0.17, 0.02], [s * 0.21, 0.012, 0.2, 0.036]]); // prettier-ignore
      bone(T, w, [[s * 0.08, 1.02, -0.27, 0.02], [s * 0.2, 0.86, -0.25, 0.028], [s * 0.12, 0.62, -0.19, 0.018], [s * 0.17, 0.4, -0.15, 0.036], [s * 0.2, 0.2, -0.17, 0.019], [s * 0.21, 0.012, -0.22, 0.034]]); // prettier-ignore
    });
    bone(T, w, [[-0.08, 1.02, -0.27, 0.02], [0, 1.08, -0.275, 0.034], [0.08, 1.02, -0.27, 0.02]]); // prettier-ignore
    T.w(leafTop(0.48, 0.44, 0.055, F.n), dk(w, 1.12), { y: 0.4 }, soft);
    // the back is a leaf on a stem
    T.w(sculpt(some(12), 9, (a, b, e) => [a * 0.115 * (1 - 0.35 * b), b * 0.2, e * 0.02 - 0.02 * a * a]), dk(w, 1.15), { y: 0.8, z: -0.235, rx: -0.12 }, soft); // prettier-ignore
    bone(T, w, [
      [0, 0.64, -0.2, 0.014],
      [0.012, 0.52, -0.17, 0.012],
      [0, 0.44, -0.14, 0.018],
    ]);
    if (F.g)
      chips(T, F, 9, 0.03, (i, u) => [
        sin(i * 2.4) * 0.14 * Math.sqrt((i + 1) / 9),
        0.456,
        cos(i * 2.4) * 0.13 * Math.sqrt((i + 1) / 9),
        u * 6,
      ]);
    if (F.g === 2) T.p(sculpt(8, 6, (a, b, e) => [a * 0.035, b * 0.05, e * 0.014]), F.c(0), { y: 0.84, z: -0.212, rx: -0.12 }, { edge: 0, gloss: 0.6 }); // prettier-ignore
  },
  stool(T, F) {
    // a mushroom, as near as makes no difference
    T.w(loft([{ y: 0.36, r: 0.1 }, { y: 0.26, r: 0.055, x: 0.012 }, { y: 0.12, r: 0.065, x: -0.01 }, { y: 0, r: 0.13 }], { seg: some(14), bottom: true }), F.wood, {}, soft); // prettier-ignore
    T.p(sculpt(some(18), 8, (a, b, e) => [a * 0.2, b > 0 ? b * 0.1 : b * 0.03, e * 0.2]), F.c(0), { y: 0.355 }, { edge: 0, gloss: 0.4 }); // prettier-ignore
    chips(T, F, 8, 0.028, (i, u) => { const r = 0.15 * Math.sqrt((i + 0.5) / 8); return [sin(i * 2.4) * r, 0.36 + 0.1 * Math.sqrt(1 - (r / 0.2) ** 2), cos(i * 2.4) * r, u * 6]; }); // prettier-ignore
  },
  bench(T, F) {
    for (const [x, s] of [[-0.5, 1], [0.05, -1], [0.52, 1]]) bone(T, F.wood, [[x, 0.38, 0, 0.09], [x + s * 0.04, 0.2, 0.01, 0.045], [x, 0, 0, 0.1]]); // prettier-ignore
    T.w(leafTop(1.46, 0.4, 0.08, F.n + 1), F.wood, { y: 0.37 }, soft);
    chips(T, F, 26, 0.036, (i, u) => [-0.6 + (i / 25) * 1.2, 0.455, sin(i * 1.9) * 0.11, u * 6]);
  },
  table(T, F) {
    const w = F.long ? 2.42 : 1.2,
      d = F.long ? 0.9 : 0.82;
    for (const x of F.long ? [-0.68, 0.68] : [0]) {
      // a trunk that opens into branches
      T.w(loft([{ y: 0.44, r: 0.085 }, { y: 0.28, r: 0.07, x: 0.02 }, { y: 0.1, r: 0.1 }, { y: 0, r: 0.24 }], { seg: some(16), bottom: true, fold: (a, t) => 1 + 0.14 * t * sin(a * 5) }), F.wood, { x }, soft); // prettier-ignore
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + 0.4;
        bone(T, F.wood, [[x + sin(a) * 0.03, 0.4, cos(a) * 0.03, 0.05], [x + sin(a) * 0.12, 0.56, cos(a) * 0.1, 0.034], [x + sin(a) * 0.34, 0.7, cos(a) * 0.24, 0.03]]); // prettier-ignore
      }
    }
    T.w(leafTop(w, d, 0.085, F.n), dk(F.wood, 1.12), { y: 0.695 }, soft);
    if (F.g) chips(T, F, F.long ? 44 : 24, 0.03, (i, u) => { const a = i * (6.283 / (F.long ? 44 : 24)), q = 0.84; return [sin(a) * (w / 2) * q, 0.781, cos(a) * (d / 2) * q, u * 6]; }); // prettier-ignore
  },
  bed(T, F) {
    const w = F.wood,
      n = some(18),
      // the board at the head: the back of some mild sea creature
      crest = (u) => 0.86 + 0.32 * sin(u * PI) + 0.07 * sin(u * 9 + F.n);
    T.p(grid(7, n, false, (r, c) => { const u = c / n; return [(u - 0.5) * 1.14, 0.16 + (crest(u) - 0.16) * (r / 6), -0.98 + 0.05 * sin(u * 8) + 0.04 * sin((r / 6) * 5)]; }), F.c(0), {}, { edge: 0, gloss: 0.3 }); // prettier-ignore
    bone(
      T,
      w,
      Array.from({ length: 9 }, (_, i) => [(i / 8 - 0.5) * 1.16, crest(i / 8), -0.96 + 0.05 * sin(i), 0.035 + 0.015 * (i % 2)]),
    );
    chips(T, F, 22, 0.045, (i, u) => { const v = (i * 0.618) % 1; return [(v - 0.5) * 0.96, 0.68 + ((i * 0.37) % 1) * (crest(v) - 0.78), -0.925 + 0.05 * sin(v * 8), 0, PI / 2]; }); // prettier-ignore
    both((s) => {
      bone(T, w, [[s * 0.55, 0.36, -0.96, 0.05], [s * 0.5, 0.32, -0.3, 0.04], [s * 0.53, 0.36, 0.4, 0.045], [s * 0.5, 0.42, 0.98, 0.055]]); // prettier-ignore
      bone(T, w, [
        [s * 0.5, 0.42, 0.98, 0.055],
        [s * 0.54, 0.2, 1.0, 0.03],
        [s * 0.52, 0.02, 1.02, 0.05],
      ]);
      bone(T, w, [
        [s * 0.56, crest(0.02), -0.96, 0.04],
        [s * 0.57, 0.5, -0.97, 0.045],
        [s * 0.54, 0.02, -0.97, 0.055],
      ]);
    });
    bone(T, w, [
      [-0.5, 0.42, 0.98, 0.05],
      [0, 0.6, 1.0, 0.06],
      [0.5, 0.42, 0.98, 0.05],
    ]);
    T.c(P.box(0.9, 0.16, 1.88), 0xf2e8d4, { y: 0.42 }, soft);
    cover(T, F.c(1), 0.9, 0.5, -0.3, 0.92, 0.13, 0.06);
    pillow(T, 0, 0.5, -0.68, 0.7, 0.38);
  },
  chest(T, F) {
    // round in the belly, on four paws
    corners((a, b) =>
      T.w(
        sculpt(8, 6, (x, y, z) => [x * 0.07, y * 0.05, z * 0.08]),
        dk(F.wood, 0.8),
        { x: a * 0.32, y: 0.045, z: b * 0.17 },
        soft,
      ),
    );
    T.w(loft([{ y: 0.38, rx: 0.42, rz: 0.24, n: 2.8 }, { y: 0.24, rx: 0.475, rz: 0.28, n: 2.8 }, { y: 0.07, rx: 0.38, rz: 0.2, n: 2.8 }], { seg: some(26), bottom: true }), F.wood, {}, soft); // prettier-ignore
    T.p(loft([{ y: 0.61, rx: 0.12, rz: 0.06, n: 2.6 }, { y: 0.57, rx: 0.32, rz: 0.17, n: 2.7 }, { y: 0.47, rx: 0.44, rz: 0.255, n: 2.8 }, { y: 0.39, rx: 0.45, rz: 0.265, n: 2.8 }], { seg: some(26), top: true }), F.c(0), {}, { edge: 0, gloss: 0.4 }); // prettier-ignore
    chips(T, F, 20, 0.034, (i, u) => { const a = i * 0.7; return [sin(a) * 0.36, 0.535 + 0.02 * sin(a * 3), cos(a) * 0.19, u * 6, 0]; }); // prettier-ignore
    T.m(
      sculpt(8, 6, (a, b, e) => [a * 0.05, b * 0.07, e * 0.02]),
      F.metal,
      { y: 0.36, z: 0.265 },
      { gloss: 0.7 },
    );
  },
  counter(T, F) {
    const n = some(30);
    T.w(grid(6, n, false, (r, c) => { const u = c / n, v = r / 5; return [(u - 0.5) * 2.2, 0.02 + v * 0.92, 0.24 + 0.08 * sin(u * 11 + F.n) + 0.07 * sin(v * PI)]; }), dk(F.wood, 1.05), {}, soft); // prettier-ignore
    T.w(P.box(2.14, 0.9, 0.42), dk(F.wood, 0.75), { y: 0.46, z: -0.04 }, soft);
    chips(T, F, 40, 0.055, (i, u) => { const v = (i * 0.618) % 1, q = 0.25 + ((i * 0.37) % 1) * 0.5; return [(v - 0.5) * 2.05, q, 0.245 + 0.08 * sin(v * 11 + F.n) + 0.07 * sin(q * PI), 0, PI / 2]; }); // prettier-ignore
    T.w(leafTop(2.36, 0.76, 0.08, F.n), dk(F.wood, 1.2), { y: 0.92 }, soft);
  },
  shelf(T, F) {
    // two trunks and boards that sag like leaves
    both((s) => bone(T, F.wood, [[s * 0.5, 0, 0, 0.09], [s * 0.54, 0.4, 0.02, 0.05], [s * 0.49, 0.8, -0.02, 0.055], [s * 0.54, 1.2, 0.02, 0.045], [s * 0.5, 1.46, 0, 0.07]])); // prettier-ignore
    for (const y of [0.1, 0.55, 1.0]) T.w(leafTop(1.14, 0.34, 0.05, y * 9), dk(F.wood, 1.1), { y: y - 0.03 }, soft);
    T.w(leafTop(1.24, 0.38, 0.06, 2), dk(F.wood, 1.15), { y: 1.44 }, soft);
    T.w(P.box(0.96, 1.36, 0.02), dk(F.wood, 0.62), { y: 0.76, z: -0.14 }, soft);
    if (F.bare) return;
    for (let i = 0; i < 4; i++) (jar(T, [F.c(0), TILE[1], TILE[2], F.c(1)][i], -0.36 + i * 0.24, 0.575, 0, 0.18 + (i % 3) * 0.05, 0.08 + (i % 2) * 0.02, 0.5 + (i % 3) * 0.15), jar(T, [TILE[3], F.c(2), TILE[4], TILE[0]][i], -0.36 + i * 0.24, 1.02, 0, 0.27 - (i % 3) * 0.05, 0.085, 0.4 + (i % 3) * 0.2)); // prettier-ignore
    for (let i = 0; i < 3; i++)
      T.p(
        sculpt(10, 7, (a, b, e) => [a * 0.13, b * 0.11, e * 0.11]),
        F.c(i),
        { x: -0.28 + i * 0.28, y: 0.23 },
        soft,
      );
  },
  hearth(T, F) {
    // a mouth, under a chimney that breathes out
    T.p(leafTop(1.7, 0.8, 0.1, 1), dk(F.stone, 0.9), { z: 0.04 }, soft);
    T.p(P.box(1.1, 1.1, 0.06), 0x2a1c1a, { y: 0.58, z: -0.26 }, soft);
    const lip = Array.from({ length: 9 }, (_, i) => {
      const u = i / 4 - 1;
      return [u * 0.62, 0.06 + 1.02 * (1 - u * u), 0.06, 0.19 - 0.05 * (1 - u * u)];
    });
    T.p(tube(lip, { seg: some(12), smooth: 2 }), F.pale, {}, soft);
    T.p(
      loft([{ y: 2.9, rx: 0.3, rz: 0.2, x: 0.06 }, { y: 2.4, rx: 0.24, rz: 0.18, x: 0.1 }, { y: 1.9, rx: 0.34, rz: 0.22, x: -0.02 }, { y: 1.45, rx: 0.56, rz: 0.27 }, { y: 1.1, rx: 0.8, rz: 0.29 }, { y: 0.9, rx: 0.82, rz: 0.24, z: -0.05 }], { seg: some(26), fold: (a, t) => 1 + 0.05 * sin(a * 3 + t * 7) }), // prettier-ignore
      F.pale,
      { z: -0.04 },
      soft,
    );
    T.p(leafTop(1.74, 0.6, 0.07, 4), F.c(0), { y: 1.19, z: 0.02 }, { edge: 0, gloss: 0.4 });
    chips(T, F, 34, 0.05, (i, u) => { const a = -1 + (i / 33) * 2; return [a * 0.62 * (1 + 0.1 * (i % 2)), 0.06 + 1.02 * (1 - a * a) + 0.05 * (i % 2), 0.06 + 0.15 + 0.03 * (a * a), 0, PI / 2]; }); // prettier-ignore
    both((s) =>
      T.p(
        sculpt(10, 8, (a, b, e) => [a * 0.09, b * 0.06, e * 0.03]),
        0xfff4dc,
        { x: s * 0.26, y: 1.62, z: 0.2 },
        soft,
      ),
    ); // two eyes, or two windows
    both((s) => T.p(P.ball(0.03, 8, 6), F.c(1), { x: s * 0.26, y: 1.62, z: 0.226 }, flat));
    blaze(T, 0, 0.1, 0, 0.52, 0.5);
  },
  stove(T, F) {
    corners((a, b) => T.w(P.ball(0.06, 8, 6), 0x46464e, { x: a * 0.26, y: 0.05, z: b * 0.2 }, soft));
    T.p(loft([{ y: 0.9, rx: 0.4, rz: 0.33, n: 2.4 }, { y: 0.8, rx: 0.34, rz: 0.28, n: 2.4 }, { y: 0.5, rx: 0.42, rz: 0.35 }, { y: 0.2, rx: 0.37, rz: 0.3 }, { y: 0.08, rx: 0.28, rz: 0.22 }], { seg: some(24), top: true, bottom: true }), F.c(0), {}, { edge: 0, gloss: 0.5 }); // prettier-ignore
    T.p(
      sculpt(12, 9, (a, b, e) => [a * 0.16, b * 0.2, e * 0.03]),
      0x2a1c1a,
      { y: 0.46, z: 0.34 },
      soft,
    );
    T.f(
      sculpt(10, 8, (a, b, e) => [a * 0.1, b * 0.14, e * 0.02]),
      0xffa040,
      { y: 0.44, z: 0.365 },
    );
    T.m(tube([[0, 0.88, -0.14, 0.08], [0.05, 1.5, -0.16, 0.06], [-0.05, 2.1, -0.16, 0.07], [0.02, 2.9, -0.16, 0.06]], { seg: some(10), smooth: 3 }), 0x46464e, {}, soft); // prettier-ignore
  },
};

/* ---------- finders ---------- */
const RUST = 0x9a5a3a,
  STEEL = 0x7a828c;
const caseOf = (T, F, c, x, y, z, w, h, d, ry) => {
  // a travelling case: corners, two straps, a handle, and where it has been
  T.p(P.box(w, h, d), c, { x, y: y + h / 2, z, ry });
  if (Q.lite) return;
  const s = sin(ry || 0),
    k = cos(ry || 0);
  for (const e of [-0.28, 0.28]) T.p(P.box(0.04, h + 0.01, d + 0.012), 0x5a3a26, { x: x + e * w * k, y: y + h / 2, z: z - e * w * s, ry }, soft); // prettier-ignore
  T.p(P.box(0.16, 0.03, 0.03), 0x5a3a26, { x: x + s * (d / 2 + 0.02), y: y + h * 0.62, z: z + k * (d / 2 + 0.02), ry }, soft);
  T.p(raw(disc(0.05, 0.006, 10)).rotateX(PI / 2), F.c(1), { x: x + w * 0.4 * k + s * (d / 2 + 0.004), y: y + h * 0.4, z: z - w * 0.4 * s + k * (d / 2 + 0.004), ry }, flat); // prettier-ignore
};
const doorOf = (T, F, c, w, d, y) => {
  // a door lying down: four panels, a handle, two hinges
  T.w(P.box(w, 0.05, d), c, { y: y - 0.025 });
  if (Q.lite) return;
  both((a) =>
    both((b) =>
      T.w(P.box(w * 0.38, 0.006, d * 0.34), dk(c, 0.8), { x: a * w * 0.23, y: y + 0.0005, z: b * d * 0.22 }, { ink: 0 }),
    ),
  );
  T.m(P.ball(0.026, 8, 6), F.metal, { x: w / 2 + 0.01, y: y - 0.02, z: d * 0.16 }, { gloss: 0.8 });
  both((b) => T.m(P.box(0.09, 0.012, 0.05), STEEL, { x: -w / 2 + 0.05, y: y + 0.002, z: b * d * 0.3 }, { gloss: 0.4 }));
};
const drum = (T, c, x, y, z, r, h) => {
  T.m(P.cyl(r, r, h, some(18)), c, { x, y: y + h / 2, z }, { gloss: 0.25, edge: 0 });
  for (const q of [0.02, 0.35, 0.67, 0.98]) T.m(P.cyl(r * 1.03, r * 1.03, 0.025, some(18)), dk(c, 0.85), { x, y: y + h * q, z }, { gloss: 0.3 }); // prettier-ignore
};
const spokes = (T, c, x, y, z, r, turn) => {
  T.w(ring(r, 0.028), c, { x, y, z, rx: turn || 0 });
  for (let i = 0; i < 4; i++) T.w(P.box(0.024, r * 2, 0.02), dk(c, 1.1), { x, y, z, rz: i * 0.785, rx: turn || 0 }, soft);
  T.m(wheelOf(0.05, 0.06), STEEL, { x, y, z });
};
const finders = {
  chair(T, F) {
    const k = F.n % 4;
    if (k === 0) {
      // half a barrel
      T.w(P.cyl(0.26, 0.23, 0.4, some(16)), F.wood, { y: 0.2 }, { along: false });
      T.w(grid(3, 12, false, (r, c) => { const a = PI + (c / 12 - 0.5) * 2.9; return [sin(a) * (0.26 + 0.015 * r), 0.4 + r * 0.24, cos(a) * (0.26 + 0.015 * r)]; }), F.wood, {}, soft); // prettier-ignore
      for (const y of [0.1, 0.34]) T.m(P.cyl(0.262, 0.255, 0.03, some(16)), STEEL, { y });
      cushion(T, F.c(0), 0, 0.44, 0, 0.42, 0.42, 0.1);
    } else if (k === 1) {
      // a case to sit on, a picture frame to lean on
      for (const [x, z, c] of [[-0.18, 0.15, F.wood], [0.18, 0.15, F.c(1)], [-0.18, -0.16, STEEL], [0.18, -0.16, dk(F.wood, 0.7)]]) T.w(P.cyl(0.022, 0.018, 0.27, 8), c, { x, y: 0.13, z }); // prettier-ignore
      caseOf(T, F, F.c(0), 0, 0.26, 0, 0.48, 0.19, 0.42);
      T.w(cut([[-0.21, 0], [0.21, 0], [0.21, 0.52], [-0.21, 0.52]], 0.04, [[-0.15, 0.06], [0.15, 0.06], [0.15, 0.46], [-0.15, 0.46]]), F.metal, { y: 0.46, z: -0.21, rx: -0.12 }, { gloss: 0.5 }); // prettier-ignore
      T.c(P.box(0.3, 0.4, 0.015), F.c(2), { y: 0.715, z: -0.243, rx: -0.12 }, soft);
      if (!Q.lite) T.p(raw(disc(0.09, 0.02, 14)).rotateX(PI / 2), 0xe8cfa8, { y: 0.76, z: -0.236, rx: -0.12 }, flat);
    } else if (k === 2) {
      // a crate and a cartwheel
      T.w(P.box(0.44, 0.4, 0.42), F.wood, { y: 0.21 });
      if (!Q.lite) for (const y of [0.1, 0.24, 0.38]) T.w(P.box(0.46, 0.09, 0.44), dk(F.wood, 1.1), { y }, soft);
      cushion(T, F.c(1), 0, 0.45, 0.02, 0.42, 0.4, 0.07);
      spokes(T, dk(F.wood, 0.8), 0, 0.76, -0.24, 0.27);
    } else {
      // a ladder that has been asked to be a chair
      both((s) => (T.w(P.box(0.05, 1.1, 0.04), F.c(0), { x: s * 0.2, y: 0.55, z: -0.2, rx: -0.08 }), T.w(P.cyl(0.02, 0.02, 0.42, 7), F.wood, { x: s * 0.19, y: 0.21, z: 0.17 }))); // prettier-ignore
      for (const y of [0.24, 0.6, 0.78, 0.96]) T.w(raw(P.cyl(0.018, 0.018, 0.4, 7)).rotateZ(PI / 2), F.wood, { y, z: -0.2 - (y - 0.55) * 0.08 }); // prettier-ignore
      T.p(P.box(0.46, 0.05, 0.44), F.c(2), { y: 0.445 });
      if (!Q.lite) T.p(P.box(0.3, 0.004, 0.1), 0xf4ecd8, { y: 0.472, ry: 0.1 }, flat); // it was a sign
    }
  },
  stool(T, F) {
    const k = F.n % 3;
    if (k === 0)
      (T.m(P.cyl(0.15, 0.2, 0.4, some(16)), STEEL, { y: 0.2 }, { gloss: 0.4, edge: 0 }), T.m(raw(ring(0.15, 0.012)).rotateX(PI / 2), dk(STEEL, 1.2), { y: 0.4 }), cushion(T, F.c(0), 0, 0.42, 0, 0.3, 0.3, 0.06)); // prettier-ignore
    else if (k === 1)
      for (let i = 0; i < 6; i++) T.p(P.box(0.32 - (i % 3) * 0.03, 0.07, 0.25 - (i % 2) * 0.02), [0x9a3430, 0x2f5a88, 0x4a7a44, 0xb07a2c, 0x54406e, 0x2f6e6a][i], { y: 0.04 + i * 0.0745, ry: (i * 1.7) % 0.6 }); // prettier-ignore
    else drum(T, F.c(1), 0, 0, 0, 0.17, 0.42), T.p(disc(0.16, 0.02, 14), F.wood, { y: 0.435 });
  },
  bench(T, F) {
    T.w(P.box(0.34, 0.4, 0.33), F.wood, { x: -0.48, y: 0.2 });
    drum(T, F.c(0), 0.48, 0, 0, 0.16, 0.4);
    doorOf(T, F, F.c(1), 1.42, 0.38, 0.45);
  },
  table(T, F) {
    const w = F.long ? 2.42 : 1.2,
      d = F.long ? 0.86 : 0.78,
      e = w / 2 - 0.3;
    if (F.n % 2) (drum(T, F.c(0), -e, 0, 0, 0.24, 0.73), [0, 1, 2].forEach((i) => caseOf(T, F, [F.c(1), F.c(2), RUST][i], e, i * 0.243, 0, 0.46, 0.24, 0.5, (i - 1) * 0.12))); // prettier-ignore
    else (T.w(P.cyl(0.24, 0.24, 0.73, some(16)), F.wood, { x: -e, y: 0.365 }, { along: false }), [0.12, 0.6].forEach((y) => T.m(P.cyl(0.245, 0.245, 0.035, some(16)), STEEL, { x: -e, y })), T.w(P.box(0.5, 0.36, 0.5), F.c(1), { x: e, y: 0.18 }), T.w(P.box(0.44, 0.36, 0.46), dk(F.wood, 0.9), { x: e, y: 0.55 })); // prettier-ignore
    if (F.long)
      (both((s) => T.w(P.box(w / 2 - 0.01, 0.05, d), s < 0 ? F.c(0) : F.door, { x: (s * w) / 4, y: 0.755 })), T.w(P.box(0.36, 0.7, 0.4), F.c(2), { y: 0.36 })); // prettier-ignore
    else doorOf(T, F, F.door, w, d, 0.78);
  },
  bed(T, F) {
    // a boat, asleep
    const n = some(16),
      w = (t) => 0.56 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, t), 3.2)), 0.6),
      at = (r, c) => {
        const u = c / n,
          t = u * 1.0,
          z = -1.0 + u * 2.06,
          a = (r / 8 - 0.5) * PI,
          b = Math.max(0.05, w(t));
        return [sin(a) * b, 0.5 + 0.1 * t * t - cos(a) * (0.44 + 0.1 * t * t - 0.12 * t ** 6), z];
      };
    T.w(
      grid(9, n, false, (r, c) => at(r, c)),
      F.c(0),
      {},
      soft,
    );
    both((s) => T.w(tube(Array.from({ length: 9 }, (_, i) => [...at(s < 0 ? 0 : 8, (i / 8) * n), 0.03]), { seg: 7 }), F.wood, {}, soft)); // prettier-ignore
    T.w(P.box(1.14, 0.5, 0.05), F.wood, { y: 0.44, z: -1.0 });
    T.p(P.box(0.5, 0.1, 0.006), 0xf4ecd8, { y: 0.56, z: -1.03 }, flat);
    both((s) => T.w(P.box(0.1, 0.1, 0.5), dk(F.wood, 0.7), { x: s * 0.36, y: 0.05, z: -0.3 }));
    T.c(P.box(0.88, 0.14, 1.72), 0xf0e6d0, { y: 0.43, z: -0.1 }, soft);
    // a quilt of everything
    cover(T, F.c(1), 0.86, 0.5, -0.32, 0.74, 0.06, 0.05);
    if (!Q.lite) for (let i = 0; i < 20; i++) T.c(P.box(0.18, 0.006, 0.19), [F.c(0), F.c(2), 0xf0e4c8, 0xc87838, 0x5a7a8a, F.c(3)][(i * 7) % 6], { x: (i % 4) * 0.2 - 0.3, y: 0.572 + (i % 4 === 0 || i % 4 === 3 ? -0.008 : 0), z: -0.2 + Math.floor(i / 4) * 0.205 }, flat); // prettier-ignore
    pillow(T, 0, 0.5, -0.68, 0.64, 0.36, 0xf0dcc0);
  },
  chest(T, F) {
    caseOf(T, F, F.c(0), 0, 0, 0, 0.9, 0.24, 0.5, 0);
    caseOf(T, F, RUST, 0.03, 0.24, 0, 0.78, 0.19, 0.44, 0.06);
    caseOf(T, F, F.c(1), -0.05, 0.43, 0, 0.6, 0.16, 0.38, -0.08);
  },
  counter(T, F) {
    // five fronts from five houses
    const w = [0.4, 0.52, 0.34, 0.5, 0.42];
    let x = -1.09;
    w.forEach((q, i) => {
      const c = [F.c(0), F.wood, F.c(1), F.door, F.c(2)][i],
        m = { x: x + q / 2, y: 0.47, z: 0 };
      T.w(P.box(q - 0.01, 0.9 - (i % 2) * 0.03, 0.54), c, m);
      if (i % 2) for (let r = 0; r < 3; r++) (T.w(P.box(q - 0.07, 0.24, 0.02), dk(c, 1.2), { x: m.x, y: 0.2 + r * 0.27, z: 0.275 }), T.m(P.ball(0.018, 6, 5), F.metal, { x: m.x, y: 0.2 + r * 0.27, z: 0.295 })); // prettier-ignore
      else (T.w(P.box(q - 0.12, 0.6, 0.02), dk(c, 0.8), { x: m.x, y: 0.47, z: 0.275 }), T.m(P.ball(0.022, 6, 5), F.metal, { x: m.x + q * 0.3, y: 0.5, z: 0.3 })); // prettier-ignore
      x += q;
    });
    T.w(P.box(1.3, 0.06, 0.72), F.wood, { x: -0.52, y: 0.97 });
    T.p(P.box(1.06, 0.06, 0.7), mix(F.stone, 0xffffff, 0.3), { x: 0.64, y: 0.97 });
  },
  shelf(T, F) {
    // two ladders and what fits across them
    both((s) => {
      both((b) => T.w(P.box(0.04, 1.48, 0.04), s < 0 ? F.wood : F.c(0), { x: s * 0.53, y: 0.74, z: b * 0.13 }));
      for (let i = 0; i < 5; i++)
        T.w(raw(P.cyl(0.014, 0.014, 0.26, 6)).rotateX(PI / 2), F.wood, { x: s * 0.53, y: 0.12 + i * 0.29 });
    });
    [[0.1, F.c(1)], [0.55, F.wood], [1.0, F.door], [1.478, F.wood]].forEach(([y, c]) => T.w(P.box(1.12, 0.045, 0.32), c, { y })); // prettier-ignore
    if (F.bare) return;
    books(T, -0.46, 0.05, 1.022, 0, F.n + 3);
    T.p(P.ball(0.12, 14, 10), 0x5a8aa8, { x: 0.28, y: 1.17 }, soft);
    T.m(ring(0.14, 0.008), F.metal, { x: 0.28, y: 1.17 }, { gloss: 0.8 });
    drum(T, F.c(2), -0.34, 0.573, 0, 0.1, 0.26);
    T.p(P.box(0.24, 0.3, 0.2), RUST, { x: -0.05, y: 0.725 });
    T.p(wheelOf(0.08, 0.02), 0xf4ecd8, { x: -0.05, y: 0.76, z: 0.105 }, soft); // a clock, stopped
    for (let i = 0; i < 4; i++) T.m(P.cyl(0.05, 0.05, 0.12, 10), [STEEL, F.c(0), 0xc87a3a, F.c(1)][i], { x: 0.17 + (i % 3) * 0.12, y: 0.635 + (i > 2 ? 0.12 : 0) }, { gloss: 0.4 }); // prettier-ignore
    caseOf(T, F, F.c(3), -0.2, 0.123, 0, 0.5, 0.18, 0.26, 0);
    jar(T, 0x6a9a8a, 0.3, 0.123, 0, 0.3, 0.12, 0.4);
  },
  hearth(T, F) {
    // the boiler of something large, with its door open
    T.s(P.box(1.7, 0.09, 0.8), F.stone, { y: 0.045, z: 0.04 });
    both((s) => (T.w(P.box(0.3, 0.3, 0.44), s < 0 ? F.c(0) : RUST, { x: s * 0.62, y: 0.24 }), T.w(P.box(0.26, 0.84, 0.36), s < 0 ? F.wood : F.c(1), { x: s * 0.64, y: 0.8, z: -0.04 }))); // prettier-ignore
    T.m(loft([{ y: 1.5, r: 0.1 }, { y: 1.42, r: 0.3 }, { y: 1.2, r: 0.43 }, { y: 0.95, r: 0.46 }, { y: 0.24, r: 0.46 }, { y: 0.09, r: 0.4 }], { seg: some(22), top: true }), 0x6a5048, { z: -0.04 }, { edge: 0, gloss: 0.3 }); // prettier-ignore
    for (const y of [0.24, 0.95]) {
      T.m(P.cyl(0.475, 0.475, 0.05, some(22)), RUST, { y, z: -0.04 }, { gloss: 0.4 });
      if (!Q.lite) for (let i = 0; i < 12; i++) T.m(P.ball(0.016, 6, 4), dk(RUST, 1.3), { x: sin(i * 0.5236) * 0.478, y, z: -0.04 + cos(i * 0.5236) * 0.478 }, flat); // prettier-ignore
    }
    T.p(wheelOf(0.27, 0.06), 0x241614, { y: 0.58, z: 0.4 }, soft);
    T.m(ring(0.28, 0.035), dk(RUST, 1.2), { y: 0.58, z: 0.43 }, { gloss: 0.4 });
    T.m(wheelOf(0.28, 0.035), 0x5a4640, { x: 0.55, y: 0.58, z: 0.42, ry: -0.12 }, { gloss: 0.4 });
    blaze(T, 0, 0.36, 0.38, 0.36, 0.3);
    T.w(P.box(1.66, 0.06, 0.4), F.wood, { y: 1.235, z: -0.12 }, { ink: 1 });
    // its pipe goes up by way of two elbows and a saucepan
    T.m(tube([[0, 1.45, -0.04, 0.09], [0, 1.85, -0.04, 0.09], [0.2, 2.02, -0.06, 0.09], [0.22, 2.9, -0.08, 0.09]], { seg: some(12), smooth: 1 }), STEEL, {}, { edge: 0, gloss: 0.4 }); // prettier-ignore
    T.m(P.cyl(0.13, 0.13, 0.12, 14), F.c(2), { x: 0.21, y: 2.3, z: -0.07 }, { gloss: 0.4 });
  },
  stove(T, F) {
    drum(T, 0x5a4a46, 0, 0.12, 0, 0.32, 0.72);
    for (let i = 0; i < 3; i++)
      T.m(P.cyl(0.02, 0.02, 0.13, 6), STEEL, { x: sin(i * 2.094) * 0.24, y: 0.065, z: cos(i * 2.094) * 0.24 });
    T.p(P.box(0.28, 0.24, 0.04), 0x241614, { y: 0.4, z: 0.305 }, soft);
    for (let i = 0; i < 3; i++) T.f(P.box(0.22, 0.04, 0.02), [0xff6a1e, 0xffa030, 0xffd060][i], { y: 0.33 + i * 0.07, z: 0.325 });
    T.m(disc(0.38, 0.04, 20), STEEL, { y: 0.88 }, { gloss: 0.4 });
    T.m(tube([[0, 0.86, -0.2, 0.07], [0, 1.6, -0.2, 0.07], [0.14, 1.75, -0.2, 0.07], [0.14, 2.9, -0.2, 0.07]], { seg: some(10), smooth: 1 }), STEEL, {}, { edge: 0, gloss: 0.4 }); // prettier-ignore
  },
};
/* ---------- rugs, and lamps over tables ---------- */
/* A rug lies on y = 0 in thin sheets one over another; F.big: the large one that seats are drawn up to (2.6 by 2), else a mat by a bed or a fire. A
   lamp hangs from the ceiling, 2.82 up, and ends 1.75 up at the lowest: it is only ever over a table or a rug with seats round it. */
const sheet = (T, g, c, i, p) => T.c(g, c, Object.assign({ y: 0.006 + i * 0.004 }, p), flat);
const lie = (pts, h) => cut(pts, h || 0.006).rotateX(-PI / 2);
const oval = (a, b, n, wob, k) => Array.from({ length: some(n || 28) }, (_, i) => { const t = (i / some(n || 28)) * PI * 2, w = 1 + (wob || 0) * (sin(t * 3 + (k || 0)) + 0.6 * sin(t * 2 + 1.7 * (k || 0))); return [sin(t) * a * w, cos(t) * b * w]; }); // prettier-ignore
const cord = (T, c, y) => T.p(P.cyl(0.012, 0.012, 2.86 - y, 5), c, { y: (2.86 + y) / 2 }, soft);
const RUG = {
  // plaited rags, ring in ring
  burghers(T, F) {
    const [a, b] = F.big ? [1.3, 1.0] : [0.9, 0.58],
      n = Q.lite ? 3 : 6;
    for (let i = 0; i < n; i++) sheet(T, lie(oval(a * (1 - i / n), b * (1 - i / n))), i % 2 ? 0xf0e4cc : F.c(i / 2), i);
    if (F.big) sheet(T, lie(heart(0.17)), F.door, n);
  },
  // a field of steps in steps, fringed at both ends
  daykeepers(T, F) {
    const [w, d] = F.big ? [2.6, 1.9] : [1.8, 1.15];
    sheet(T, P.box(w, 0.006, d), F.c(0), 0);
    sheet(T, P.box(w - 0.16, 0.006, d - 0.16), F.pale, 1);
    sheet(T, P.box(w - 0.26, 0.006, d - 0.26), F.c(1), 2);
    for (let i = 0; i < 4; i++)
      sheet(
        T,
        P.box((w - 0.4) * (1 - i * 0.24), 0.006, (d - 0.36) * (0.3 + i * 0.235)),
        [F.c(0), F.pale, F.c(2), F.c(0)][i],
        3 + (i === 3 ? 0 : 3 - i),
      );
    if (F.big)
      sheet(T, P.box(0.5, 0.006, 0.24), F.pale, 7),
        sheet(T, P.box(0.24, 0.006, 0.5), F.pale, 7),
        sheet(T, disc(0.1, 0.006), F.c(0), 8);
    if (!Q.lite)
      for (let i = 0; i < 16; i++)
        both((s) => sheet(T, P.box(0.1, 0.005, 0.025), REED, 0, { x: s * (w / 2 + 0.04), z: ((i + 0.5) / 16 - 0.5) * d }));
  },
  afronauts(T, F) {
    const r = F.big ? 1.15 : 0.7,
      z = F.big ? 1 : 0.8;
    // three bands of colour go up over it, and a star has got away from them
    sheet(T, disc(r, 0.006, 30), F.white, 0, { sx: F.big ? 1.1 : 1.25, sz: z });
    for (let k = 0; k < 3; k++) {
      const n = some(14),
        arc = (a) => Array.from({ length: n + 1 }, (_, i) => [cos((i / n) * PI) * a - r * 0.1, sin((i / n) * PI) * a - r * 0.42]),
        a = r * (0.93 - k * 0.19);
      sheet(T, lie(arc(a).concat(arc(a - r * 0.16).reverse())), F.c(k), 1, { sz: z });
    }
    sheet(T, lie(starPts(r * 0.2, 5, 0.42)), F.metal, 1, { x: -r * 0.1, z: r * 0.36 * z });
  },
  // cells of moss and felt
  domes(T, F) {
    const r = 0.36,
      at = F.big ? [[0, 0], [1, 0], [-1, 0], [0.5, 1], [-0.5, 1], [0.5, -1], [-0.5, -1], [1.5, 1], [-1.5, -1]] : [[0, 0], [1, 0], [-1, 0], [0.5, 1], [-0.5, -1]]; // prettier-ignore
    at.forEach(([a, b], i) => {
      const p = { x: a * r * 1.73, z: b * r * 1.5 };
      sheet(
        T,
        raw(P.cyl(r * 0.99, r * 0.99, 0.006, 6)),
        [0x7aa858, F.c(0), 0x9ac068, F.c(1), 0x5f9048, F.white][(i * 5 + 1) % 6],
        0,
        p,
      );
      sheet(T, raw(P.cyl(r * 0.6, r * 0.6, 0.006, 6)), [0x9ac068, F.white, 0x7aa858][i % 3], 1, p);
    });
  },
  // a puddle in a puddle
  curves(T, F) {
    const [a, b] = F.big ? [1.25, 0.95] : [0.88, 0.55];
    [1, 0.86, 0.66, 0.42, 0.2].forEach((k, i) =>
      sheet(T, lie(oval(a * k, b * k, 40, 0.1, F.n + i * 0.8)), [F.c(1), F.c(0), 0xf4ead0, F.c(2), TILE[1]][i], i, {
        x: 0.05 * sin(i * 2),
        z: 0.05 * cos(i * 3),
      }),
    );
  },
  // the good corners of nine other carpets
  finders(T, F) {
    const [w, d] = F.big ? [2.5, 1.8] : [1.7, 1.1],
      nx = F.big ? 4 : 3,
      nz = F.big ? 3 : 2,
      C = [F.c(0), F.c(1), 0xe8d8b4, F.c(2), 0x6a7a8a, F.c(3), 0xb0603a];
    sheet(T, P.box(w, 0.005, d), 0x5a4a3c, 0);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const k = i * 3 + j * 5 + F.n,
          p = {
            x: ((i + 0.5) / nx - 0.5) * w + ((k % 3) - 1) * 0.03,
            z: ((j + 0.5) / nz - 0.5) * d + ((k % 5) - 2) * 0.02,
            ry: ((k % 5) - 2) * 0.02,
          },
          a = w / nx,
          b = d / nz;
        sheet(T, P.box(a * 1.02, 0.005, b * 1.02), C[k % 7], 1 + (k % 2), p);
        if (Q.lite) continue;
        if (k % 3 === 0) sheet(T, P.cyl(0.18, 0.18, 0.005, 4), C[(k + 2) % 7], 3, p);
        else if (k % 3 === 1)
          for (const s of [-1, 0, 1])
            sheet(T, P.box(a * 0.9, 0.005, 0.05), C[(k + 3) % 7], 3, Object.assign({}, p, { z: p.z + s * 0.16 }));
        else sheet(T, P.box(a * 0.6, 0.005, b * 0.6), C[(k + 4) % 7], 3, p);
      }
  },
};
const LAMP = {
  // a wheel with candles on it
  burghers(T, F) {
    cord(T, 0x4a3a30, 2.2);
    T.w(raw(ring(0.34, 0.035)).rotateX(PI / 2), F.wood, { y: 1.98 });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      if (i < 3) T.p(tube([[sin(a * 2) * 0.33, 2.0, cos(a * 2) * 0.33, 0.008], [0, 2.24, 0, 0.008]], { seg: 5 }), 0x4a3a30, {}, flat); // prettier-ignore
      candle(T, sin(a) * 0.34, 2.0, cos(a) * 0.34, 0.1, 0.022);
      T.p(P.cyl(0.05, 0.03, 0.02, 10), F.door, { x: sin(a) * 0.34, y: 2.005, z: cos(a) * 0.34 }, flat);
    }
  },
  // stepped, of pierced clay: the light comes out of the holes
  daykeepers(T, F) {
    cord(T, 0x6a5238, 2.25);
    for (const [w, y] of [[0.2, 2.24], [0.32, 2.13], [0.44, 2.02], [0.32, 1.91]]) T.p(P.box(w, 0.11, w), y === 2.02 ? F.c(0) : F.pale, { y }); // prettier-ignore
    for (const [w, y] of [[0.32, 2.13], [0.44, 2.02], [0.32, 1.91]]) for (let i = 0; i < 4; i++) for (const u of w > 0.4 ? [-0.12, 0, 0.12] : [-0.07, 0.07]) T.f(raw(disc(0.026, 0.01, 8)).rotateX(PI / 2), 0xffd27a, { x: sin(i * 1.571) * (w / 2 + 0.002) + cos(i * 1.571) * u, y, z: cos(i * 1.571) * (w / 2 + 0.002) - sin(i * 1.571) * u, ry: i * 1.571 }); // prettier-ignore
    T.f(P.box(0.22, 0.02, 0.22), 0xffd27a, { y: 1.85 });
  },
  // a small planet with its ring
  afronauts(T, F) {
    cord(T, CHROME, 2.2);
    T.f(P.ball(0.17, some(18), some(12)), F.light, { y: 2.05 });
    T.m(raw(ring(0.3, 0.02)).rotateX(PI / 2 - 0.35), CHROME, { y: 2.05 }, { gloss: 1 });
    T.p(raw(ring(0.36, 0.014)).rotateX(PI / 2 - 0.35), F.c(0), { y: 2.05 }, flat);
    T.m(P.cyl(0.05, 0.09, 0.06, 12), CHROME, { y: 2.23 }, { gloss: 1 });
  },
  // a dome the size of a head, with a plant living in the light of it
  domes(T, F) {
    cord(T, F.white, 2.3);
    T.f(P.ball(0.085, 12, 9), 0xffeaa0, { y: 2.1 });
    const top = Array.from({ length: 6 }, (_, i) => [sin(i * 1.047) * 0.13, 2.24, cos(i * 1.047) * 0.13]),
      mid = Array.from({ length: 6 }, (_, i) => [sin(i * 1.047 + 0.52) * 0.24, 2.08, cos(i * 1.047 + 0.52) * 0.24]),
      low = Array.from({ length: 6 }, (_, i) => [sin(i * 1.047) * 0.22, 1.93, cos(i * 1.047) * 0.22]);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      for (const [a, b] of [[top[i], top[j]], [top[i], mid[i]], [top[j], mid[i]], [mid[i], low[i]], [mid[i], low[j]], [low[i], low[j]], [top[i], [0, 2.3, 0]]]) rod(T, F.white, a, b, 0.008); // prettier-ignore
    }
    if (!Q.lite)
      for (let i = 0; i < 6; i++)
        leaf(T, low[i][0], low[i][1] + 0.06, low[i][2], 0.17, i * 1.047, 2.6, i % 2 ? 0x5a9a4a : 0x86b850);
  },
  // a flower that has opened downward
  curves(T, F) {
    T.w(tube([[0.05, 2.86, 0, 0.022], [-0.06, 2.6, 0.03, 0.015], [0.04, 2.4, 0, 0.018], [0, 2.22, 0, 0.03]], { seg: some(8), smooth: 3 }), 0x4a5a40, {}, soft); // prettier-ignore
    T.f(
      sculpt(10, 8, (a, b, e) => [a * 0.09, b * 0.12, e * 0.09]),
      0xffe0a0,
      { y: 2.05 },
    );
    for (let i = 0; i < 6; i++) T.p(grid(5, 4, false, (r, c) => { const t = r / 4, u = (c / 4 - 0.5) * 1.15 * (1 - 0.35 * t * t), q = 0.05 + 0.27 * sin(t * 1.9); return [sin(i * 1.047 + u) * q, 2.24 - 0.27 * t + 0.1 * t * t, cos(i * 1.047 + u) * q]; }), i % 2 ? F.c(0) : F.c(1), {}, { edge: 0, gloss: 0.4 }); // prettier-ignore
  },
  // a colander, a kettle and a sieve: whatever has holes or a hollow
  finders(T, F) {
    const k = F.n % 3;
    [
      [-0.22, 2.0, 0.05],
      [0.2, 2.12, -0.06],
      [0.02, 1.86, 0.14],
    ].forEach(([x, y, z], i) => {
      T.p(P.cyl(0.008, 0.008, 2.86 - y, 5), 0x3a3a40, { x, y: (2.86 + y) / 2, z }, flat);
      const c = [F.c(0), STEEL, F.c(1)][(i + k) % 3];
      if (i === 0)
        T.m(loft([{ y: 0.12, r: 0.03 }, { y: 0.08, r: 0.11 }, { y: 0, r: 0.15 }], { seg: some(14), top: true }), c, { x, y: y - 0.02, z }, { gloss: 0.4, edge: 0 }); // prettier-ignore
      else if (i === 1)
        (T.m(P.cyl(0.07, 0.11, 0.16, some(14)), c, { x, y: y + 0.04, z }, { gloss: 0.4, edge: 0 }), T.m(ring(0.08, 0.01), STEEL, { x, y: y + 0.13, z }, flat)); // prettier-ignore
      else T.m(P.cyl(0.03, 0.13, 0.12, 6), c, { x, y: y + 0.04, z }, { gloss: 0.4 });
      T.f(P.ball(0.055, 10, 8), 0xffdc90, { x, y: y - 0.03, z });
    });
  },
};
const OWN = { burghers, daykeepers, afronauts, domes, curves, finders };
for (const k in OWN) OWN[k].longtable = (T, F) => OWN[k].table(T, Object.assign({}, F, { long: 1 }));
for (const k in OWN) (OWN[k].rug = RUG[k]), (OWN[k].lamp = LAMP[k]);
OWN.daykeepers.cupboard = (T, F) => daykeepers.shelf(T, F);
export { OWN };
