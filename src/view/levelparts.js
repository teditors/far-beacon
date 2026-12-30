/* What levels are dressed with (commission 10): the panels their walls are built of, arches, pillars, stairs, lamps, and
   the things that say what the place is: a mine's timbers and carts, a crypt's niches, a cistern's pipes, giant
   mushrooms, a wreck's ribs, weed and coral. levels.js decides where they go.

   PANELS[name](W, T, o) builds one stretch of wall, o.ts wide and o.h high, in the plane z = 0 and facing +z, its middle
   at x = 0: W(geometry, colour, x, y, z, more) adds to the wall itself (its own drawn surface), T is the tools of
   furniture.js. PARTS[name](T, r, o) builds one thing standing on y = 0; r is dice of its own (0 to 1).
   LAMPS says what each kind of lamp throws: how far, its colour, how high its light sits. */
import * as THREE from 'three';
import { P, raw } from './kit.js';
import { grid, loft, sculpt, tube } from './shape.js';
import { DARKWOOD, GOLD, IRON, WOOD, both, candle, dk, jar, mix, ring } from './furniture.js';
import { Q } from './quality.js';

const PI = Math.PI,
  BONE = 0xe6dcc0,
  GLOWCAP = 0x8ff0d8,
  flat = { edge: 0, ink: 0 };
const lathe = (pts, o) =>
  loft(
    pts.map(([y, r]) => ({ y, r })),
    Object.assign({ seg: 12 }, o),
  );
const plane = (w, h) => P.plane(w, h);

/* ---------- walls ---------- */
// what every built wall has: a plinth at its foot, a moulding under the roof
const trims = (W, o, c) => {
  W(P.box(o.ts, 0.42, 0.18), dk(c, 0.86), 0, 0.21, 0.09);
  W(P.box(o.ts, 0.1, 0.24), dk(c, 1.1), 0, 0.47, 0.12);
  W(P.box(o.ts, 0.32, 0.26), dk(c, 0.92), 0, o.h - 0.16, 0.13);
  if (!Q.lite) W(P.box(o.ts, 0.12, 0.36), dk(c, 1.12), 0, o.h - 0.38, 0.12);
};
// a wall with an opening w wide from y0 to y1, and a dark recess d deep behind it
const opening = (W, o, c, w, y0, y1, d, back) => {
  const side = (o.ts - w) / 2;
  both((s) => W(plane(side, o.h), c, s * (w / 2 + side / 2), o.h / 2, 0));
  if (y0 > 0) W(plane(w, y0), c, 0, y0 / 2, 0);
  W(plane(w, o.h - y1), c, 0, (o.h + y1) / 2, 0);
  both((s) => W(raw(plane(d, y1 - y0).rotateY((-s * PI) / 2)), dk(c, 0.6), (s * w) / 2, (y0 + y1) / 2, -d / 2));
  W(raw(plane(w, d).rotateX(-PI / 2)), dk(c, 0.8), 0, y0 + 0.001, -d / 2);
  W(raw(plane(w, d).rotateX(PI / 2)), dk(c, 0.45), 0, y1, -d / 2);
  W(plane(w, y1 - y0), back === undefined ? dk(c, 0.42) : back, 0, (y0 + y1) / 2, -d);
};
// wedge stones in a half ring over an opening, r to its middle, springing from y
const voussoirs = (put, c, r, y, deep, n, wide, z) => {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * PI,
      w = ((PI * (r + wide / 2)) / n) * 0.95;
    put(
      raw(P.box(w, wide * (i === (n - 1) / 2 ? 1.25 : 1), deep).rotateZ(a - PI / 2)),
      dk(c, 0.95 + ((i * 5) % 3) * 0.08),
      Math.cos(a) * r,
      y + Math.sin(a) * r,
      z || 0,
    );
  }
};
const PANELS = {
  plain(W, T, o) {
    W(plane(o.ts, o.h), o.c, 0, o.h / 2, 0);
    trims(W, o, o.c);
  },
  // a blind arch: a shallow recess under a round head of wedge stones
  arch(W, T, o) {
    opening(W, o, o.c, 2.1, 0, 3.15, 0.45, dk(o.c, 0.74));
    // the round head: the corners of the opening filled in, stone by stone
    both((s) => {
      for (let i = 0; i < 4; i++) {
        const y = 2.15 + i * 0.25,
          x = Math.sqrt(Math.max(0, 1.05 * 1.05 - (y + 0.25 - 2.12) ** 2));
        W(P.box(1.06 - x, 0.26, 0.3), dk(o.c, 0.95), s * (x + (1.06 - x) / 2), y + 0.125, -0.15);
      }
    });
    voussoirs((g, c, x, y, z) => W(g, c, x, y, z), dk(o.c, 1.12), 1.2, 2.12, 0.34, 9, 0.34, 0.03);
    both((s) => W(P.box(0.34, 2.1, 0.34), dk(o.c, 1.04), s * 1.2, 1.05, 0.03));
    W(P.box(o.ts, 0.32, 0.26), dk(o.c, 0.92), 0, o.h - 0.16, 0.13);
  },
  // burial shelves, two of them, each with its dead
  niche(W, T, o) {
    const w = 2.5;
    both((s) => W(plane((o.ts - w) / 2, o.h), o.c, s * (w / 2 + (o.ts - w) / 4), o.h / 2, 0));
    for (const [a, b] of [
      [0, 0.55],
      [1.3, 1.75],
      [2.5, o.h],
    ])
      W(plane(w, b - a), o.c, 0, (a + b) / 2, 0);
    for (const [y0, y1] of [
      [0.55, 1.3],
      [1.75, 2.5],
    ]) {
      both((s) => W(raw(plane(0.75, y1 - y0).rotateY((-s * PI) / 2)), dk(o.c, 0.55), (s * w) / 2, (y0 + y1) / 2, -0.375));
      W(raw(plane(w, 0.75).rotateX(PI / 2)), dk(o.c, 0.4), 0, y1, -0.375);
      W(plane(w, y1 - y0), dk(o.c, 0.36), 0, (y0 + y1) / 2, -0.75);
      W(P.box(w + 0.2, 0.12, 0.95), dk(o.c, 1.15), 0, y0 - 0.02, -0.36);
      skeleton(T, y0 + 0.05, -0.36, y0 < 1 ? 1 : -1);
    }
    trims(W, o, o.c);
  },
  // a carved slab: a sleeper's name in lines, under a sun or a skull
  slab(W, T, o) {
    PANELS.plain(W, T, o);
    T.s(P.box(1.3, 2.2, 0.16), dk(o.c, 1.25), { y: 1.75, z: 0.08 });
    T.p(P.box(1.06, 1.96, 0.02), dk(o.c, 0.95), { y: 1.75, z: 0.165 }, { ink: 0 });
    skull(T, 0, 2.35, 0.16, 1.25);
    for (let i = 0; i < 4; i++) T.p(P.box(0.75 - (i % 2) * 0.2, 0.05, 0.02), dk(o.c, 0.5), { y: 1.85 - i * 0.2, z: 0.18 }, flat);
  },
  // the mouth of a drain, with what runs from it
  drain(W, T, o) {
    PANELS.plain(W, T, o);
    T.s(raw(P.cyl(0.62, 0.62, 0.22, 12).rotateX(PI / 2)), dk(o.c, 1.15), { y: 1.9, z: 0.08 }, { edge: 0 });
    T.p(raw(P.cyl(0.46, 0.46, 0.04, 12).rotateX(PI / 2)), 0x10181a, { y: 1.9, z: 0.185 }, flat);
    for (let i = -1; i <= 1; i++) T.m(P.box(0.05, 0.9, 0.05), IRON, { x: i * 0.24, y: 1.9, z: 0.2 });
    // the water, falling, and the green it leaves
    T.p(
      grid(7, 4, false, (r, c) => [(c / 4 - 0.5) * (0.5 - 0.1 * Math.sin(r)), 1.62 - r * 0.27, 0.24 + 0.06 * Math.sin(r * 0.8)]),
      0x8fc4cc,
      {},
      { ink: 0, gloss: 0.8, edge: 0 },
    );
    T.p(P.box(0.9, 1.4, 0.01), 0x4f7a58, { y: 0.9, z: 0.19 }, flat);
  },
  // a great iron grille over a dark way
  grille(W, T, o) {
    opening(W, o, o.c, 2.0, 0, 2.9, 0.7, 0x0c0e12);
    both((s) => W(P.box(0.36, 2.95, 0.3), dk(o.c, 1.1), s * 1.15, 1.47, 0.02));
    W(P.box(2.7, 0.42, 0.34), dk(o.c, 1.14), 0, 3.1, 0.03);
    for (let i = -3; i <= 3; i++) T.m(P.box(0.075, 2.9, 0.075), IRON, { x: i * 0.28, y: 1.45, z: -0.22 });
    for (const y of [0.6, 1.35, 2.1]) T.m(P.box(2.0, 0.07, 0.05), dk(IRON, 1.2), { y, z: -0.17 });
    W(P.box(o.ts, 0.32, 0.26), dk(o.c, 0.92), 0, o.h - 0.16, 0.13);
  },
  // the hold's colours, hung long ago
  banner(W, T, o) {
    PANELS.plain(W, T, o);
    cloth(T, o.dye, 1.5, 2.6, 4.1, 0.2);
  },
  // crossed arms over a shield
  arms(W, T, o) {
    PANELS.plain(W, T, o);
    both((s) => {
      T.m(raw(P.box(0.09, 1.9, 0.03).rotateZ(s * 0.72)), 0xb8c0cc, { y: 2.4, z: 0.14 + s * 0.02 });
      T.m(raw(P.box(0.46, 0.08, 0.07).rotateZ(s * 0.72)), GOLD, { x: s * 0.48, y: 1.86, z: 0.15 + s * 0.02 });
      T.w(raw(P.box(0.07, 0.34, 0.06).rotateZ(s * 0.72)), 0x5a3422, { x: s * 0.61, y: 1.71, z: 0.15 + s * 0.02 });
    });
    T.p(shieldGeo(0.78, 0.95), o.dye, { y: 2.45, z: 0.2 }, { gloss: 0.3 });
    T.m(shieldGeo(0.88, 1.06), 0xa8a8ae, { y: 2.45, z: 0.17 });
    T.m(P.ball(0.1, 10, 6), GOLD, { y: 2.5, z: 0.26, sz: 0.6 });
  },
  // white plaster with a shuttered window or a door: the houses of the city on the clouds
  houseWindow(W, T, o) {
    W(plane(o.ts, o.h), o.c, 0, o.h / 2, 0);
    W(P.box(o.ts, 0.5, 0.12), dk(o.c, 0.86), 0, 0.25, 0.06);
    W(P.box(o.ts, 0.3, 0.3), 0xe8c878, 0, o.h - 0.15, 0.15);
    T.p(P.box(1.1, 1.5, 0.06), 0x3a5f86, { y: 2.2, z: 0.02 }, { ink: 0 });
    both((s) => T.w(P.box(0.6, 1.6, 0.08), o.dye, { x: s * 0.87, y: 2.2, z: 0.08 }));
    T.w(P.box(0.08, 1.5, 0.08), 0xf4ead0, { y: 2.2, z: 0.07 });
    T.w(P.box(1.1, 0.08, 0.08), 0xf4ead0, { y: 2.3, z: 0.07 });
    T.p(P.box(1.5, 0.22, 0.4), 0xb8764a, { y: 1.28, z: 0.22 });
    for (let i = 0; i < 7; i++)
      T.p(
        P.blob(0.13, 0),
        i % 2 ? 0xe87a90 : 0x5f9a55,
        { x: -0.6 + i * 0.2, y: 1.45 + (i % 2) * 0.09, z: 0.26, ry: i },
        { ink: 0 },
      );
  },
  houseDoor(W, T, o) {
    W(plane(o.ts, o.h), o.c, 0, o.h / 2, 0);
    W(P.box(o.ts, 0.5, 0.12), dk(o.c, 0.86), 0, 0.25, 0.06);
    W(P.box(o.ts, 0.3, 0.3), 0xe8c878, 0, o.h - 0.15, 0.15);
    both((s) => T.s(P.box(0.3, 2.6, 0.3), 0xf8f4ea, { x: s * 0.85, y: 1.3, z: 0.08 }));
    voussoirs((g, c, x, y, z) => T.s(g, c, { x, y, z }), 0xf0dca0, 0.85, 2.6, 0.32, 7, 0.3, 0.08);
    T.w(P.box(1.4, 2.6, 0.1), o.dye, { y: 1.3, z: 0.05 });
    T.w(raw(P.cyl(0.7, 0.7, 0.1, 14).rotateX(PI / 2)), o.dye, { y: 2.6, z: 0.05 }, { edge: 0 });
    for (const x of [-0.35, 0, 0.35]) T.p(P.box(0.03, 2.5, 0.02), dk(o.dye, 0.6), { x, y: 1.3, z: 0.105 }, flat);
    T.m(P.ball(0.07, 8, 6), GOLD, { x: 0.5, y: 1.25, z: 0.14 });
    T.s(P.box(1.9, 0.16, 0.7), 0xe8e4da, { y: 0.08, z: 0.35 });
  },
  // boarded walls: a cabin's side, with a port in it
  boards(W, T, o) {
    W(plane(o.ts, o.h), o.c, 0, o.h / 2, 0);
    both((s) => T.w(P.box(0.26, o.h, 0.26), dk(o.c, 0.78), { x: s * (o.ts / 2 - 0.13), y: o.h / 2, z: 0.08 }));
    for (const y of [0.16, o.h - 0.2]) T.w(P.box(o.ts, 0.32, 0.22), dk(o.c, 0.85), { y, z: 0.1 });
  },
  port(W, T, o) {
    PANELS.boards(W, T, o);
    T.m(raw(ring(0.52, 0.09)), 0xc89a4a, { y: 2.3, z: 0.05 });
    T.p(raw(P.cyl(0.5, 0.5, 0.03, 16).rotateX(PI / 2)), o.wet ? 0x16343c : 0xffdf9a, { y: 2.3, z: 0.03 }, flat);
    for (let i = 0; i < 6; i++)
      T.m(P.ball(0.035, 6, 4), 0xe0b868, { x: Math.cos(i * 1.05) * 0.52, y: 2.3 + Math.sin(i * 1.05) * 0.52, z: 0.14 });
    T.m(P.box(1.0, 0.04, 0.03), 0x8a6a34, { y: 2.3, z: 0.05 });
  },
  // the ribs of a ship: great curved timbers with the planking gone between them
  ribs(W, T, o) {
    W(plane(o.ts, o.h), dk(o.c, 0.7), 0, o.h / 2, 0);
    for (const x of [-1.35, 0, 1.35])
      T.w(
        tube(
          [0, 0.25, 0.5, 0.75, 1].map((t) => [x, t * o.h, 0.1 + 0.75 * (1 - t) ** 2 + 0.25 * t * t, 0.17]),
          { seg: 5, smooth: 2 },
        ),
        dk(o.c, 1.15),
        {},
        { edge: 0 },
      );
    for (const y of [1.2, 2.6, 3.9]) T.w(P.box(o.ts, 0.24, 0.12), dk(o.c, 0.9), { y, z: 0.12 + 0.3 * (1 - y / o.h) ** 2 });
  },
};
const shieldGeo = (w, h) => {
  // a heater shield, a little domed
  const g = grid(6, 6, false, (r, c) => {
    const v = r / 5,
      u = c / 6 - 0.5,
      half = v < 0.45 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.45) / 0.55) ** 2));
    return [u * w * half, h * (0.5 - v), 0.1 * (1 - 4 * u * u) * (1 - 0.5 * v)];
  });
  return g;
};
// a hanging, w by h from y down, in folds, its foot torn into points
const cloth = (T, c, w, h, y, z) => {
  const at = (r, k) => {
    const v = r / 8,
      u = k / 10 - 0.5;
    return [
      u * w * (1 - 0.05 * v),
      y - v * h * (r === 8 ? 0.86 + 0.14 * Math.abs(Math.sin(k * 1.9 + 0.5)) : 1),
      z + 0.045 * Math.sin(u * 17 + v * 2) * (0.3 + v),
    ];
  };
  T.c(grid(9, 10, false, at), c, {}, { edge: 0 });
  T.p(
    grid(9, 2, false, (r, k) => {
      const p = at(r === 8 ? 7.6 : r, 4 + k);
      return [p[0], p[1], p[2] + 0.02];
    }),
    mix(c, 0xf4dca0, 0.75),
    {},
    flat,
  );
  T.p(raw(ring(w * 0.2, w * 0.05)), mix(c, 0xf4dca0, 0.75), { y: y - h * 0.4, z: z + 0.06 }, flat);
  T.w(raw(P.cyl(0.05, 0.05, w + 0.3, 8).rotateZ(PI / 2)), DARKWOOD, { y: y + 0.02, z });
  both((s) => T.m(P.ball(0.09, 8, 6), GOLD, { x: s * (w / 2 + 0.17), y: y + 0.02, z }));
};

// a flame of a torch or a brazier, without wood under it: tongues within tongues, pale at the heart
const flame = (T, x, y, z, w, h) => {
  for (let q = 0; q < 3; q++) {
    const s = [1, 0.68, 0.4][q],
      n = q === 2 ? 1 : 3;
    for (let i = 0; i < n; i++)
      T.f(
        sculpt(9, 7, (a, b, e) => {
          const t = (b + 1) / 2,
            r = Math.sin(PI * Math.pow(1 - t, 0.62)) * w * (n === 1 ? 0.24 : i === 1 ? 0.3 : 0.2) * s;
          return [a * r + Math.sin(t * 4 + i * 2) * w * 0.09 * t, t * h * s * (i === 1 || n === 1 ? 1 : 0.62), e * r];
        }),
        [0xf0641c, 0xffb02c, 0xfff0a0][q],
        { x: x + (n === 1 ? 0 : (i - 1) * w * 0.24), y, z: z + q * w * 0.12 * (n === 1 ? 1.2 : 1) + (i === 1 ? 0 : w * 0.05) },
      );
  }
};

/* ---------- the dead ---------- */
const skull = (T, x, y, z, s, ry) => {
  const k = s || 1,
    a = ry || 0,
    put = (g, c, dx, dy, dz, o) =>
      T.p(
        g,
        c,
        {
          x: x + (dx * Math.cos(a) + dz * Math.sin(a)) * k,
          y: y + dy * k,
          z: z + (dz * Math.cos(a) - dx * Math.sin(a)) * k,
          ry: a,
          s: k,
        },
        o,
      );
  put(
    sculpt(10, 7, (p, q, e) => [p * 0.1, q * 0.105, e * 0.125 - 0.01]),
    BONE,
    0,
    0.14,
    0,
    { edge: 0 },
  );
  put(P.box(0.11, 0.09, 0.1), dk(BONE, 0.95), 0, 0.05, 0.055);
  both((s1) => put(P.ball(0.032, 7, 5), 0x2a201c, s1 * 0.042, 0.135, 0.098, flat));
  put(P.cone(0.016, 0.035, 4), 0x2a201c, 0, 0.09, 0.106, flat);
  for (let i = -1; i <= 1; i++) put(P.box(0.008, 0.045, 0.004), 0x4a3c30, i * 0.026, 0.035, 0.107, flat);
};
const skeleton = (T, y, z, s) => {
  skull(T, s * 0.95, y, z, 1.1, s * 0.5);
  T.p(
    tube(
      [
        [s * 0.8, y + 0.09, z, 0.028],
        [s * 0.1, y + 0.08, z, 0.03],
      ],
      { seg: 5 },
    ),
    BONE,
    {},
    { edge: 0 },
  );
  for (let i = 0; i < 5; i++)
    T.p(raw(ring(0.13, 0.018, PI)), BONE, { x: s * (0.7 - i * 0.1), y: y + 0.01, z, ry: PI / 2 }, { edge: 0 });
  T.p(P.box(0.14, 0.09, 0.26), dk(BONE, 0.92), { x: s * 0.08, y: y + 0.06, z });
  both((e) => {
    const bone = (a, b) =>
      T.p(
        tube(
          [
            [a[0], a[1], a[2], 0.032],
            [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0.02],
            [b[0], b[1], b[2], 0.032],
          ],
          { seg: 5 },
        ),
        BONE,
        {},
        { edge: 0 },
      );
    bone([0, y + 0.06, z + e * 0.1], [-s * 0.48, y + 0.06, z + e * 0.13]);
    bone([-s * 0.52, y + 0.06, z + e * 0.13], [-s * 0.98, y + 0.05, z + e * 0.11]);
    bone([s * 0.74, y + 0.06, z + e * 0.2], [s * 0.3, y + 0.05, z + e * 0.24]);
  });
};

/* ---------- holding up the roof ---------- */
const PARTS = {
  // a round pillar as thick as it must be, with a square foot and a carved head
  pillar(T, r, o) {
    const R = o.ts * 0.3,
      c = o.c;
    T.s(P.box(R * 2.7, 0.4, R * 2.7), dk(c, 0.85), { y: 0.2 });
    T.s(P.cyl(R * 1.18, R * 1.28, 0.3, 16), dk(c, 1.05), { y: 0.55 }, { edge: 0 });
    for (let i = 0; i < 4; i++) {
      const h = (o.h - 1.65) / 4;
      T.s(
        P.cyl(R * (0.97 - i * 0.02), R * (0.99 - i * 0.02), h - 0.025, 16),
        dk(c, 0.98 + (i % 2) * 0.07),
        { y: 0.7 + (i + 0.5) * h },
        { uv: 1.3 },
      );
    }
    T.s(P.cyl(R * 1.32, R * 0.95, 0.42, 16), dk(c, 1.12), { y: o.h - 0.74 }, { edge: 0 });
    T.s(P.box(R * 2.8, 0.55, R * 2.8), c, { y: o.h - 0.27 });
    if (!Q.lite)
      for (let i = 0; i < 8; i++)
        T.s(
          P.ball(0.13, 7, 5),
          dk(c, 1.2),
          { x: Math.cos((i * PI) / 4) * R * 1.12, y: o.h - 0.86, z: Math.sin((i * PI) / 4) * R * 1.12, sy: 1.5 },
          { edge: 0 },
        );
  },
  // the square pier at an outer corner
  pier(T, r, o) {
    T.s(P.box(0.62, o.h, 0.62), dk(o.c, 1.04), { y: o.h / 2 });
    T.s(P.box(0.8, 0.55, 0.8), dk(o.c, 0.86), { y: 0.27 });
    T.s(P.box(0.82, 0.4, 0.82), dk(o.c, 1.12), { y: o.h - 0.45 });
  },
  // an arch over a way, along x
  archway(T, r, o) {
    const w = o.ts / 2,
      R = w - 0.42;
    both((s) => {
      T.s(P.box(0.5, 2.55, 0.85), dk(o.c, 1.04), { x: s * (w - 0.22), y: 1.27 });
      T.s(P.box(0.66, 0.24, 1.0), dk(o.c, 1.16), { x: s * (w - 0.26), y: 2.62 });
      T.s(P.box(0.62, 0.36, 0.98), dk(o.c, 0.86), { x: s * (w - 0.24), y: 0.18 });
    });
    voussoirs((g, c, x, y, z) => T.s(g, c, { x, y, z }), dk(o.c, 1.08), R + 0.2, 2.72, 0.8, 11, 0.5);
    // the wall over the arch
    both((s) => {
      for (let i = 0; i < 4; i++) {
        const y = 3.1 + i * 0.48,
          x = Math.sqrt(Math.max(0, (R + 0.42) ** 2 - (y - 2.72) ** 2));
        if (x < w) T.s(P.box(w - x, 0.48, 0.6), dk(o.c, 0.9), { x: s * (x + (w - x) / 2), y: y + 0.24 });
      }
    });
    T.s(P.box(o.ts, o.h - 4.85 > 0.05 ? o.h - 4.85 : 0.1, 0.6), dk(o.c, 0.9), { y: (o.h + 4.85) / 2 });
  },
  // a mine's timbers: two props and a cap, wedged
  timbers(T, r, o) {
    const w = o.ts / 2 - 0.45,
      c = 0x8a6a48;
    both((s) => {
      T.w(raw(P.cyl(0.17, 0.2, 4.0, 8).rotateZ(s * 0.05)), dk(c, 0.92 + r() * 0.15), { x: s * w, y: 2.0 });
      T.w(raw(P.box(0.16, 1.1, 0.16).rotateZ(s * 0.8)), dk(c, 0.8), { x: s * (w - 0.42), y: 3.6 });
      T.w(P.box(0.5, 0.14, 0.5), dk(c, 0.7), { x: s * w, y: 0.07 });
    });
    T.w(raw(P.cyl(0.21, 0.21, o.ts + 0.2, 8).rotateZ(PI / 2)), dk(c, 1.05), { y: 4.15 });
    for (let i = 0; i < 3; i++)
      T.w(P.box(o.ts * 0.9, 0.07, 0.32), dk(c, 0.85 + i * 0.08), { y: 4.42, z: -0.5 + i * 0.5, ry: (r() - 0.5) * 0.12 });
  },

  /* ---------- lamps ---------- */
  // on a wall, facing +z
  torch(T) {
    T.m(P.box(0.16, 0.42, 0.05), IRON, { y: 2.0, z: 0.03 });
    T.m(raw(P.box(0.05, 0.05, 0.36).rotateX(0.35)), IRON, { y: 2.02, z: 0.2 });
    T.w(raw(P.cyl(0.055, 0.035, 0.62, 7).rotateX(0.3)), 0x6a4428, { y: 2.16, z: 0.33 });
    T.m(raw(P.cyl(0.11, 0.07, 0.14, 8).rotateX(0.3)), dk(IRON, 0.8), { y: 2.42, z: 0.41 });
    flame(T, 0, 2.42, 0.42, 0.42, 0.72);
  },
  // a miner's lantern on a hook
  lantern(T) {
    T.m(raw(P.box(0.05, 0.05, 0.5).rotateX(-0.2)), IRON, { y: 2.5, z: 0.25 });
    T.m(P.cyl(0.02, 0.02, 0.22, 5), IRON, { y: 2.42, z: 0.46 });
    T.m(P.cone(0.17, 0.14, 8), 0x7a5a34, { y: 2.27, z: 0.46 });
    T.f(P.cyl(0.1, 0.1, 0.24, 8), 0xffd98a, { y: 2.08, z: 0.46 });
    for (let i = 0; i < 4; i++)
      T.m(P.box(0.02, 0.26, 0.02), IRON, {
        x: Math.cos(i * 1.57 + 0.78) * 0.12,
        y: 2.08,
        z: 0.46 + Math.sin(i * 1.57 + 0.78) * 0.12,
      });
    T.m(P.cyl(0.14, 0.14, 0.05, 8), 0x7a5a34, { y: 1.94, z: 0.46 });
  },
  // the same lantern on a post of its own
  lampstand(T, r) {
    T.w(P.cyl(0.09, 0.12, 2.7, 8), 0x7a5a3c, { y: 1.35, z: 0 });
    for (let i = 0; i < 5; i++)
      T.p(
        P.blob(0.17, 0),
        0x6a6058,
        { x: Math.cos(i * 1.26) * 0.2, y: 0.08, z: Math.sin(i * 1.26) * 0.2, ry: i },
        { flat: true },
      );
    PARTS.lantern(T);
  },
  // candles burnt low on a ledge of their own wax, on the floor
  candles(T, r) {
    T.p(
      sculpt(9, 4, (a, b, e) => [a * 0.36, Math.max(0, b) * 0.05, e * 0.28]),
      0xefe2c0,
      {},
      { edge: 0 },
    );
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        d = 0.08 + 0.028 * i;
      candle(T, Math.cos(a) * d, 0.02, Math.sin(a) * d * 0.8, 0.12 + r() * 0.3, 0.032);
    }
  },
  // an iron basket of coals on three legs
  brazier(T) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094;
      T.m(
        tube(
          [
            [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, 0.035],
            [Math.cos(a) * 0.2, 0.45, Math.sin(a) * 0.2, 0.03],
            [Math.cos(a) * 0.33, 0.86, Math.sin(a) * 0.33, 0.03],
          ],
          { seg: 5, smooth: 2 },
        ),
        IRON,
        {},
        { edge: 0 },
      );
    }
    T.m(
      lathe(
        [
          [1.02, 0.46],
          [0.98, 0.47],
          [0.84, 0.36],
          [0.76, 0.12],
        ],
        { bottom: true },
      ),
      dk(IRON, 1.15),
      {},
      { edge: 0 },
    );
    for (let i = 0; i < 7; i++)
      T.p(
        P.blob(0.13, 0),
        i % 2 ? 0x3a1c14 : 0xd8501c,
        { x: Math.cos(i * 2.4) * 0.22, y: 1.0, z: Math.sin(i * 2.4) * 0.22, ry: i },
        { ink: 0 },
      );
    flame(T, 0, 1.0, 0, 0.95, 1.05);
  },
  // toadstools as tall as a person, lit from within
  toadstools(T, r) {
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const s = i ? 0.3 + r() * 0.4 : 0.8 + r() * 0.5,
        a = r() * 6.3,
        d = i ? 0.5 + r() * 0.5 : 0,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d,
        lean = (r() - 0.5) * 0.35,
        cap = [0x4fb8a8, 0x7a6ad0, 0x58c890][Math.floor(r() * 3)];
      T.p(
        tube(
          [
            [x, 0, z, 0.17 * s],
            [x + lean * 0.3 * s, 0.7 * s, z, 0.1 * s],
            [x + lean * s, 1.5 * s, z, 0.12 * s],
          ],
          { seg: 7, smooth: 2 },
        ),
        0xe8f0dc,
        {},
        { edge: 0 },
      );
      // the cap over glowing gills
      T.p(
        sculpt(16, 9, (p, q, e) => [
          p * 0.78 * s * (1 + 0.05 * Math.sin(Math.atan2(p, e) * 5)),
          1.45 * s + Math.max(-0.1, q) * 0.55 * s,
          e * 0.78 * s,
        ]),
        cap,
        { x: x + lean * s, z },
        { edge: 0, gloss: 0.3 },
      );
      T.f(P.cyl(0.7 * s, 0.14 * s, 0.13 * s, 16), GLOWCAP, { x: x + lean * s, y: 1.34 * s, z });
      for (let j = 0; j < 6; j++) {
        const b = j * 1.9 + i,
          q = 0.25 + (j % 3) * 0.17;
        T.f(P.ball(0.075 * s, 7, 4), 0xd8fff0, {
          x: x + lean * s + Math.cos(b) * q * s,
          y: 1.45 * s + 0.55 * s * Math.sqrt(Math.max(0, 1 - (q / 0.78) ** 2)),
          z: z + Math.sin(b) * q * s,
          sy: 0.5,
        });
      }
    }
  },
  // a lamp of the merfolk: a pearl in an open shell
  pearl(T) {
    T.s(P.cyl(0.2, 0.32, 0.8, 9), 0xc8b8a0, { y: 0.4 });
    both((s) => shellCup(T, s > 0 ? 0xf0b8a8 : 0xe8a898, 0, 0.8, s > 0 ? 0.08 : -0.16, 0.5, s > 0 ? 0.1 : -1.25));
    T.f(P.ball(0.2, 14, 10), 0xe8fff4, { y: 1.02, z: 0.02 });
  },

  /* ---------- on the floor ---------- */
  rubble(T, r, o) {
    const c = o.c;
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.3,
        d = r() * 1.0,
        s = 0.42 * (1.15 - d * 0.75) * (0.6 + r() * 0.6);
      if (o.built && i % 2)
        T.s(P.box(s * 1.5, s, s), dk(c, 0.9 + r() * 0.25), {
          x: Math.cos(a) * d,
          y: s * 0.42 + (1 - d) * 0.22,
          z: Math.sin(a) * d * 0.8,
          ry: r() * 3,
          rx: (r() - 0.5) * 0.6,
          rz: (r() - 0.5) * 0.6,
        });
      else
        T.p(
          P.blob(s * 0.75, 0),
          dk(c, 0.85 + r() * 0.3),
          { x: Math.cos(a) * d, y: s * 0.35 + (1 - d) * 0.15, z: Math.sin(a) * d * 0.8, ry: r() * 3, rx: r() },
          { flat: true },
        );
    }
    for (let i = 0; i < 6; i++)
      T.p(P.blob(0.07, 0), dk(c, 0.8), { x: (r() - 0.5) * 2.6, y: 0.04, z: (r() - 0.5) * 1.8, ry: i }, { ink: 0 });
  },
  boulder(T, r, o) {
    const s = 0.6 + r() * 0.5;
    T.p(
      sculpt(9, 6, (a, b, e) => {
        const q = 1 + 0.16 * Math.sin(a * 4 + r() * 0.2 + b * 3) + 0.1 * Math.sin(e * 5);
        return [a * s * q, b * s * 0.8 * q, e * s * 0.9 * q];
      }),
      o.c,
      { y: s * 0.5, ry: r() * 6 },
      { flat: true },
    );
  },
  stalagmite(T, r, o) {
    for (let i = 0; i < 3; i++) {
      const s = i ? 0.35 + r() * 0.35 : 1,
        x = i ? Math.cos(i * 2.2) * 0.55 : 0,
        z = i ? Math.sin(i * 2.2) * 0.45 : 0;
      T.p(
        lathe(
          [
            [1.7 * s, 0.03],
            [1.1 * s, 0.13 * s],
            [0.5 * s, 0.24 * s],
            [0.12 * s, 0.4 * s],
            [0, 0.52 * s],
          ],
          { seg: 8 },
        ),
        dk(o.c, 1.1),
        { x, z },
        { flat: true },
      );
    }
  },
  // hung from the roof at y = o.h
  stalactite(T, r, o) {
    for (let i = 0; i < 4; i++) {
      const s = 0.5 + r() * 0.7,
        x = (r() - 0.5) * 1.5,
        z = (r() - 0.5) * 1.5;
      T.p(
        lathe(
          [
            [o.h + 0.5, 0.45 * s],
            [o.h - 0.1, 0.32 * s],
            [o.h - 0.6 * s, 0.17 * s],
            [o.h - 1.5 * s, 0.02],
          ],
          { seg: 7 },
        ),
        dk(o.c, 0.95 + r() * 0.2),
        { x, z },
        { flat: true },
      );
    }
  },
  roots(T, r, o) {
    for (let i = 0; i < 5; i++) {
      const x = (r() - 0.5) * 1.8,
        z = (r() - 0.5) * 1.2,
        l = 0.8 + r() * 1.6;
      T.w(
        tube(
          [0, 0.3, 0.6, 1].map((t) => [
            x + Math.sin(t * 4 + i) * 0.22,
            o.h + 0.2 - t * l,
            z + Math.cos(t * 3 + i * 2) * 0.2,
            0.075 * (1.05 - t),
          ]),
          { seg: 5, smooth: 2 },
        ),
        0x6a4e34,
        {},
        { edge: 0 },
      );
    }
  },
  bones(T, r) {
    for (let i = 0; i < 3; i++) skull(T, (r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.6, 0.9 + r() * 0.3, r() * 6);
    for (let i = 0; i < 9; i++) {
      const x = (r() - 0.5) * 1.5,
        z = (r() - 0.5) * 1.1,
        a = r() * 3.1,
        l = 0.18 + r() * 0.16;
      T.p(
        tube(
          [
            [x - Math.cos(a) * l, 0.05, z - Math.sin(a) * l, 0.042],
            [x, 0.05 + r() * 0.05, z, 0.022],
            [x + Math.cos(a) * l, 0.05, z + Math.sin(a) * l, 0.042],
          ],
          { seg: 5 },
        ),
        dk(BONE, 0.88 + r() * 0.15),
        {},
        { edge: 0 },
      );
    }
    for (let i = 0; i < 4; i++) T.p(raw(ring(0.2, 0.02, PI)), BONE, { x: -0.1 + i * 0.1, z: 0.35, ry: PI / 2 }, { edge: 0 });
  },
  urns(T, r, o) {
    jar(T, 0xa86a48, 0, 0, 0, 0.75, 0.27);
    jar(T, 0x7a8a78, 0.48, 0, 0.12, 0.55, 0.21);
    T.p(
      raw(
        lathe(
          [
            [0.55, 0.13],
            [0.42, 0.12],
            [0.3, 0.2],
            [0.1, 0.17],
            [0, 0.1],
          ],
          { bottom: true },
        ).rotateZ(1.5),
      ),
      0xb88858,
      { x: -0.25, y: 0.18, z: 0.42 },
      { edge: 0 },
    );
    for (let i = 0; i < 4; i++)
      T.p(P.box(0.13, 0.03, 0.1), 0xb88858, { x: 0.1 + r() * 0.4, y: 0.02, z: 0.4 + r() * 0.3, ry: r() * 6 });
  },
  tomb(T, r, o) {
    T.s(P.box(1.15, 0.72, 2.3), o.c, { y: 0.36 });
    T.s(P.box(1.35, 0.16, 2.5), dk(o.c, 0.85), { y: 0.08 });
    T.s(P.box(1.35, 0.18, 2.5), dk(o.c, 1.15), { y: 0.8, ry: r() < 0.5 ? 0.18 : 0 });
    // the one who lies under it, in stone, hands together
    T.s(
      sculpt(12, 7, (a, b, e) => [a * 0.3, Math.max(-0.2, b) * 0.22, e * 0.95 - 0.1]),
      dk(o.c, 1.28),
      { y: 0.93 },
      { edge: 0 },
    );
    T.s(P.ball(0.17, 12, 8), dk(o.c, 1.32), { y: 1.02, z: 0.86 }, { edge: 0 });
    T.s(P.box(0.5, 0.1, 0.34), dk(o.c, 1.12), { y: 0.93, z: 0.86 });
    T.s(raw(P.cone(0.09, 0.3, 6).rotateX(PI / 2)), dk(o.c, 1.35), { y: 1.17, z: 0.35 }, { edge: 0 });
  },
  crates(T, r) {
    const crate = (x, y, z, s, a) => {
      T.w(P.box(s, s, s), WOOD, { x, y: y + s / 2, z, ry: a });
      for (const e of [0.06, s - 0.06]) T.w(P.box(s + 0.05, 0.1, s + 0.05), dk(WOOD, 0.75), { x, y: y + e, z, ry: a });
    };
    crate(0, 0, 0, 0.8, 0.1);
    crate(0.95, 0, 0.15, 0.62, 0.5);
    if (r() < 0.6) crate(0.1, 0.8, 0.02, 0.55, -0.3);
  },
  barrels(T, r) {
    const barrel = (x, z, c) => {
      T.w(
        lathe(
          [
            [0.95, 0.27],
            [0.75, 0.34],
            [0.48, 0.37],
            [0.2, 0.34],
            [0, 0.27],
          ],
          { seg: 12, top: true },
        ),
        c,
        { x, z },
        { edge: 0 },
      );
      for (const y of [0.2, 0.75]) T.m(P.cyl(0.355, 0.355, 0.06, 14), IRON, { x, y, z }, { edge: 0 });
      T.w(P.cyl(0.245, 0.245, 0.02, 12), dk(c, 0.7), { x, y: 0.945, z });
    };
    barrel(0, 0, 0x8a6038);
    barrel(0.78, 0.14, 0x7a5434);
    if (r() < 0.5) barrel(0.32, 0.68, 0x94683e);
  },
  // an ore cart on its bit of track
  orecart(T, r) {
    both((s) => T.m(P.box(0.08, 0.1, 3.4), 0x8a8078, { x: s * 0.42, y: 0.12 }));
    for (let i = 0; i < 6; i++)
      T.w(P.box(1.25, 0.09, 0.2), dk(DARKWOOD, 0.9 + (i % 3) * 0.12), { y: 0.045, z: -1.4 + i * 0.56, ry: (r() - 0.5) * 0.08 });
    const side = (a, b, c, d) => grid(2, 1, false, (q, k) => (q ? (k ? c : d) : k ? b : a));
    const X = 0.62,
      x = 0.46,
      Z = 0.85,
      z = 0.66,
      Y = 1.25,
      y = 0.48;
    T.w(side([-X, Y, Z], [X, Y, Z], [x, y, z], [-x, y, z]), WOOD);
    T.w(side([X, Y, -Z], [-X, Y, -Z], [-x, y, -z], [x, y, -z]), WOOD);
    T.w(side([X, Y, Z], [X, Y, -Z], [x, y, -z], [x, y, z]), dk(WOOD, 0.88));
    T.w(side([-X, Y, -Z], [-X, Y, Z], [-x, y, z], [-x, y, -z]), dk(WOOD, 0.88));
    T.m(P.box(1.34, 0.1, 0.09), IRON, { y: Y, z: Z });
    T.m(P.box(1.34, 0.1, 0.09), IRON, { y: Y, z: -Z });
    both((s) => T.m(P.box(0.09, 0.1, 1.72), IRON, { x: s * X, y: Y }));
    both((s) =>
      both((e) => {
        T.m(raw(P.cyl(0.24, 0.24, 0.09, 14).rotateZ(PI / 2)), dk(IRON, 1.25), { x: s * 0.44, y: 0.38, z: e * 0.45 });
        T.m(raw(P.cyl(0.08, 0.08, 0.13, 8).rotateZ(PI / 2)), GOLD, { x: s * 0.44, y: 0.38, z: e * 0.45 });
      }),
    );
    for (let i = 0; i < 11; i++)
      T.s(
        P.blob(0.24, 0),
        i % 3 ? 0x7a726a : 0xd8a03a,
        { x: (r() - 0.5) * 0.8, y: 1.2 + r() * 0.14, z: (r() - 0.5) * 1.2, ry: i, rx: i },
        { flat: true },
      );
  },
  // a seam of crystal or metal breaking out of the rock, against a wall
  ore(T, r) {
    const c = [0x58b8e0, 0xe0a838, 0xc06ad8][Math.floor(r() * 3)];
    for (let i = 0; i < 7; i++) {
      const s = 0.35 + r() * 0.65;
      T.p(
        raw(
          P.cone(0.17 * s + 0.05, 1.1 * s, 5)
            .translate(0, 0.45 * s, 0)
            .rotateZ((r() - 0.5) * 1.5)
            .rotateX(0.3 + r() * 0.7),
        ),
        dk(c, 0.85 + r() * 0.4),
        { x: (r() - 0.5) * 0.9, y: r() * 0.25, z: -0.1 },
        { flat: true, gloss: 0.8 },
      );
    }
    for (let i = 0; i < 4; i++)
      T.p(P.blob(0.25, 0), 0x6a6058, { x: (r() - 0.5) * 1.3, y: 0.08, z: r() * 0.3, ry: i }, { flat: true });
  },
  tools(T) {
    // a pick and a shovel leant on the wall, a coil of rope
    T.w(raw(P.cyl(0.035, 0.04, 1.5, 7).rotateX(-0.22)), 0xb88848, { x: -0.3, y: 0.75, z: 0 });
    T.m(
      tube(
        [
          [-0.72, 1.32, -0.12, 0.012],
          [-0.3, 1.5, -0.17, 0.055],
          [0.12, 1.32, -0.12, 0.012],
        ],
        { seg: 5, smooth: 3 },
      ),
      0x8a8a92,
      {},
      { edge: 0 },
    );
    T.w(raw(P.cyl(0.035, 0.035, 1.3, 7).rotateX(-0.25)), 0xa87a40, { x: 0.28, y: 0.95, z: 0 });
    T.m(raw(P.box(0.27, 0.36, 0.03).rotateX(-0.25)), 0x8a8a92, { x: 0.28, y: 0.2, z: 0.18 });
    for (let i = 0; i < 3; i++)
      T.c(raw(ring(0.24 - i * 0.02, 0.045)).rotateX(PI / 2), 0xc8a870, { x: 0.95, y: 0.05 + i * 0.08, z: 0.3 }, { edge: 0 });
  },
  nest(T, r) {
    T.c(
      sculpt(14, 5, (a, b, e) => {
        const d = Math.hypot(a, e);
        return [a * 0.95, b > 0 ? (d < 0.62 ? 0.12 : 0.34 * b + 0.12) : 0, e * 0.8];
      }),
      0xb89858,
      {},
      { edge: 0 },
    );
    for (let i = 0; i < 16; i++) {
      const a = r() * 6.3;
      T.w(
        raw(P.box(0.03, 0.03, 0.7).rotateX((r() - 0.5) * 0.9)),
        i % 2 ? 0xd8bc78 : 0x9a7a44,
        { x: Math.cos(a) * 0.72, y: 0.22 + r() * 0.12, z: Math.sin(a) * 0.62, ry: a + r() },
        { ink: 0 },
      );
    }
    for (let i = 0; i < 3; i++)
      T.p(P.ball(0.13, 10, 7), 0xe8dcc8, { x: (i - 1) * 0.22, y: 0.2, z: (i % 2) * 0.16, sy: 1.25, rz: i }, { edge: 0 });
  },
  // a hole gnawed in the foot of a wall, with the earth thrown out of it
  burrow(T, r, o) {
    T.p(
      sculpt(12, 7, (a, b, e) => [a * 0.62, Math.max(0, b) * 0.85, e * 0.06]),
      0x120c0a,
      { z: 0.02 },
      flat,
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * PI;
      T.p(
        P.blob(0.19 + r() * 0.08, 0),
        dk(o.c, 1.1),
        { x: Math.cos(a) * 0.72, y: Math.sin(a) * 0.9, z: 0.03, ry: i },
        { flat: true },
      );
    }
    T.p(
      sculpt(10, 5, (a, b, e) => [a * 0.9, Math.max(0, b) * 0.22, e * 0.55]),
      dk(o.c, 0.95),
      { z: 0.75 },
      { edge: 0 },
    );
  },
  // a fern of the underworld: arching fronds, pale
  fernlike(T, r) {
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + r() * 0.4,
        l = 0.5 + r() * 0.45,
        c = Math.cos(a),
        s = Math.sin(a);
      T.weed(
        grid(6, 2, false, (q, k) => {
          const t = q / 5,
            w = 0.16 * Math.sin(PI * Math.min(1, t * 0.85 + 0.15)) * (q % 2 ? 1 : 0.62) * (k - 1);
          return [c * t * l - s * w, 0.62 * l * Math.sin(t * 2.5) + 0.04, s * t * l + c * w];
        }),
        [0x5fc08a, 0x8ad8a0, 0x4a9a78][i % 3],
      );
    }
  },
  // a sheet of still water, dark, with the light drawn on it
  puddle(T, r, o) {
    const w = [];
    for (let i = 0; i < 8; i++) w.push(0.72 + r() * 0.4);
    const blot = (k, y, c, ox) =>
      T.p(
        grid(2, 16, true, (q, n) => {
          const a = (n / 16) * PI * 2,
            i = n / 2,
            d = q ? 0.01 : (w[Math.floor(i) % 8] + w[Math.ceil(i) % 8]) * 0.5 * k;
          return [Math.sin(a) * d * 1.5 + (ox || 0), y, Math.cos(a) * d * 1.05];
        }),
        c,
        {},
        flat,
      );
    blot(1.08, 0.022, dk(o.c, 0.55));
    blot(1.0, 0.03, o.water || 0x2c5058);
    blot(0.6, 0.036, dk(o.water || 0x2c5058, 1.35), 0.1);
    T.p(P.box(0.7, 0.004, 0.035), 0xd0ecec, { x: -0.35, y: 0.042, z: -0.4, ry: 0.2 }, flat);
    T.p(P.box(0.35, 0.004, 0.03), 0xd0ecec, { x: 0.45, y: 0.042, z: 0.3, ry: 0.2 }, flat);
  },
  // what is laid in the floor: a worn carpet, a drain's grating, a ring of set stones, drifted sand, old boards
  carpet(T, r, o) {
    const c = o.dye || 0x9a2f30;
    T.c(P.box(2.3, 0.03, o.ts + 0.02), c, { y: 0.015 }, flat);
    both((s) => {
      T.p(P.box(0.1, 0.012, o.ts + 0.02), 0xe0b858, { x: s * 0.98, y: 0.034 }, flat);
      T.p(P.box(0.05, 0.012, o.ts + 0.02), 0xe0b858, { x: s * 0.82, y: 0.034 }, flat);
    });
    for (const z of [-1, 1]) T.p(raw(P.box(0.55, 0.012, 0.55).rotateY(PI / 4)), mix(c, 0xe0b858, 0.6), { y: 0.034, z }, flat);
  },
  grating(T, r, o) {
    T.s(P.box(1.9, 0.07, 1.9), dk(o.c, 1.1), { y: 0.035 });
    T.p(P.box(1.5, 0.02, 1.5), 0x080a0c, { y: 0.072 }, flat);
    for (let i = -3; i <= 3; i++) {
      T.m(P.box(0.07, 0.05, 1.5), IRON, { x: i * 0.21, y: 0.09 }, { ink: 0 });
      if (i % 2) T.m(P.box(1.5, 0.05, 0.06), IRON, { y: 0.085, z: i * 0.22 }, { ink: 0 });
    }
  },
  medallion(T, r, o) {
    const wedge = (r0, r1, n, c1, c2, y) => {
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * PI * 2 + 0.012,
          a1 = ((i + 1) / n) * PI * 2 - 0.012;
        T.p(
          grid(2, 2, false, (q, k) => {
            const d = q ? r0 : r1,
              a = a0 + ((a1 - a0) * k) / 2;
            return [Math.sin(a) * d, y, Math.cos(a) * d];
          }),
          i % 2 ? c1 : c2,
          {},
          flat,
        );
      }
    };
    T.p(P.cyl(1.92, 1.92, 0.01, 24), dk(o.c, 0.5), { y: 0.012 }, flat);
    wedge(1.5, 1.88, 16, dk(o.c, 1.2), dk(o.c, 0.95), 0.024);
    wedge(0.7, 1.44, 12, o.dye || 0x8a4a3a, mix(o.dye || 0x8a4a3a, 0xf0e0c0, 0.7), 0.024);
    wedge(0.02, 0.64, 8, mix(o.dye || 0x8a4a3a, 0xf0e0c0, 0.85), dk(o.dye || 0x8a4a3a, 0.7), 0.024);
  },
  column(T, r, o) {
    // a pillar that has come down: its stump, and its drums lying as they fell
    T.s(P.box(1.0, 0.3, 1.0), dk(o.c, 0.9), { x: -1.1, y: 0.15 });
    T.s(P.cyl(0.36, 0.4, 0.75, 12), o.c, { x: -1.1, y: 0.65, rz: 0.03 });
    for (let i = 0; i < 3; i++)
      T.s(raw(P.cyl(0.36, 0.37, 0.72, 12).rotateZ(PI / 2)), dk(o.c, 0.95 + i * 0.08), {
        x: -0.15 + i * 0.85,
        y: 0.35,
        z: 0.25 + i * i * 0.1,
        ry: 0.15 + i * 0.2,
      });
    T.s(P.box(0.9, 0.35, 0.85), dk(o.c, 1.1), { x: 2.3, y: 0.3, z: 0.75, rz: 0.4, ry: 0.5 });
  },
  statue(T, r, o) {
    T.s(P.box(1.1, 0.7, 1.1), dk(o.c, 0.9), { y: 0.35 });
    T.s(P.box(1.25, 0.14, 1.25), dk(o.c, 1.1), { y: 0.74 });
    // a guard in a long cloak leaning on a sword; the head may be gone
    T.s(
      loft(
        [
          { y: 2.32, rx: 0.12, rz: 0.1 },
          { y: 2.24, rx: 0.3, rz: 0.17 },
          { y: 1.9, rx: 0.31, rz: 0.2 },
          { y: 1.4, rx: 0.28, rz: 0.22 },
          { y: 0.8, rx: 0.42, rz: 0.32 },
        ],
        { seg: 14, fold: (a, t) => 1 + 0.07 * t * Math.sin(a * 7) },
      ),
      dk(o.c, 1.15),
      {},
      { edge: 0 },
    );
    if (r() < 0.55) {
      T.s(P.ball(0.17, 12, 9), dk(o.c, 1.2), { y: 2.5, sy: 1.2 }, { edge: 0 });
      T.s(P.cone(0.2, 0.26, 10), dk(o.c, 1.1), { y: 2.68 });
    }
    T.s(P.box(0.11, 1.35, 0.05), dk(o.c, 1.3), { y: 1.5, z: 0.36 });
    T.s(P.box(0.5, 0.09, 0.09), dk(o.c, 1.3), { y: 2.02, z: 0.36 });
    both((s) =>
      T.s(
        tube(
          [
            [s * 0.3, 2.12, 0.02, 0.09],
            [s * 0.34, 1.9, 0.2, 0.08],
            [s * 0.05, 2.1, 0.37, 0.07],
          ],
          { seg: 6, smooth: 2 },
        ),
        dk(o.c, 1.15),
        {},
        { edge: 0 },
      ),
    );
  },

  /* ---------- drowned places ---------- */
  kelp(T, r, o) {
    const n = 4 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const x = (r() - 0.5) * 1.2,
        z = (r() - 0.5) * 1.0,
        h = Math.min(o.h - 0.4, 1.6 + r() * 2.6),
        a = r() * 6.3,
        c = [0x5f8a3a, 0x3f7a52, 0x8a8a34][i % 3];
      T.weed(
        grid(9, 2, false, (q, k) => {
          const t = q / 8,
            w = 0.13 * Math.sin(PI * Math.min(1, t * 0.92 + 0.08)) + 0.012,
            tw = a + t * 2.2,
            cx = x + Math.sin(t * 5 + i) * 0.13,
            cz = z + Math.cos(t * 4 + i * 2) * 0.12;
          return [cx + Math.cos(tw) * w * (k - 1), t * h, cz + Math.sin(tw) * w * (k - 1)];
        }),
        c,
      );
    }
  },
  seagrass(T, r) {
    for (let i = 0; i < 13; i++) {
      const a = r() * 6.3,
        d = r() * 0.6,
        h = 0.35 + r() * 0.5,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d,
        q = r() * 3;
      T.weed(
        grid(4, 1, false, (e, k) => [
          x + Math.cos(q) * (k - 0.5) * 0.07 * (1 - e / 3.3) + 0.12 * (e / 3) ** 2,
          (e / 3) * h,
          z + Math.sin(q) * (k - 0.5) * 0.07 * (1 - e / 3.3),
        ]),
        i % 3 ? 0x6a9a4a : 0x9ab058,
      );
    }
  },
  corals(T, r) {
    const c = [0xe87a6a, 0xf0a050, 0xd06aa8, 0xe8c86a][Math.floor(r() * 4)];
    const branch = (x, y, z, a, lean, l, w, d) => {
      const nx = x + Math.cos(a) * Math.sin(lean) * l,
        ny = y + Math.cos(lean) * l,
        nz = z + Math.sin(a) * Math.sin(lean) * l;
      T.p(
        tube(
          [
            [x, y, z, w],
            [nx, ny, nz, w * 0.72],
          ],
          { seg: 6 },
        ),
        d ? c : dk(c, 1.12),
        {},
        { edge: 0 },
      );
      if (!d) return T.p(P.ball(w * 0.95, 7, 5), mix(c, 0xffffff, 0.4), { x: nx, y: ny, z: nz }, { edge: 0 });
      for (let i = 0; i < 3; i++) branch(nx, ny, nz, a + i * 2.1 + r(), 0.25 + r() * 0.5, l * 0.72, w * 0.72, d - 1);
    };
    branch(0, 0, 0, r() * 6, 0.1, 0.42, 0.11, Q.lite ? 1 : 2);
    // a brain coral and a sea fan beside it
    T.p(
      sculpt(14, 7, (a, b, e) => {
        const q = 1 + 0.05 * Math.sin(a * 24) * Math.cos(e * 19);
        return [a * 0.36 * q, Math.max(-0.1, b) * 0.32 * q, e * 0.36 * q];
      }),
      0xc8b878,
      { x: 0.75, z: 0.2 },
      { edge: 0 },
    );
    for (let i = -3; i <= 3; i++)
      T.p(
        tube(
          [
            [-0.7, 0, 0.1, 0.03],
            [-0.7 + i * 0.1, 0.5, 0.1, 0.022],
            [-0.7 + i * 0.19, 0.95 - Math.abs(i) * 0.09, 0.1, 0.014],
          ],
          { seg: 4, smooth: 2 },
        ),
        0x9a5ac0,
        {},
        { edge: 0, ink: 0.6 },
      );
  },
  bigshell(T, r) {
    shellCup(T, 0xf0c8b0, 0, 0.02, 0.1, 0.8, 0.05);
    shellCup(T, 0xe09a90, 0, 0.12, -0.1, 0.85, -1.1);
    T.p(
      raw(
        lathe(
          [
            [0.5, 0.01],
            [0.42, 0.07],
            [0.3, 0.13],
            [0.24, 0.11],
            [0.12, 0.2],
            [0, 0.12],
          ],
          { seg: 9 },
        ).rotateZ(1.25),
      ),
      0xe8d0a0,
      { x: 0.95, y: 0.14, z: 0.35 },
      { edge: 0 },
    );
  },
  starfish(T, r) {
    T.p(
      grid(3, 20, true, (q, n) => {
        const a = (n / 20) * PI * 2,
          d = [0.3, 0.17, 0.01][q] * (0.55 + 0.45 * Math.cos(a * 5) ** 2 * (Math.cos(a * 5) > 0 ? 1 : 0.1));
        return [Math.sin(a) * d, [0.015, 0.06, 0.08][q], Math.cos(a) * d];
      }),
      r() < 0.5 ? 0xe8784a : 0xd05070,
      {},
      { edge: 0 },
    );
  },
  amphorae(T, r) {
    const am = (g) =>
      raw(
        lathe(
          [
            [1.0, 0.11],
            [0.95, 0.12],
            [0.9, 0.08],
            [0.76, 0.08],
            [0.66, 0.2],
            [0.45, 0.24],
            [0.15, 0.1],
            [0, 0.03],
          ],
          { seg: 11, top: true },
        ).applyMatrix4(g),
      );
    T.p(am(new THREE.Matrix4().makeRotationX(0.12)), 0xb87a50, { x: -0.1 }, { edge: 0 });
    T.p(am(new THREE.Matrix4().makeRotationZ(1.45)), 0xc88a5a, { x: 0.95, y: 0.22, z: 0.35 }, { edge: 0 });
    T.p(am(new THREE.Matrix4().makeRotationZ(-1.5)), 0xa86a48, { x: -0.6, y: 0.22, z: 0.7 }, { edge: 0 });
  },
  anchor(T) {
    const g = (p) => tube(p, { seg: 7, smooth: 3 });
    const a = 0x6a5648;
    T.m(raw(P.cyl(0.07, 0.09, 1.9, 8).rotateZ(0.35)), a, { x: 0.1, y: 1.0 }, { edge: 0 });
    T.m(
      g([
        [0.95, 0.62, 0, 0.03],
        [0.62, 0.12, 0, 0.09],
        [0.3, 0.02, 0, 0.1],
        [-0.3, 0.25, 0, 0.09],
        [-0.62, 0.85, 0, 0.03],
      ]),
      a,
      { x: 0.05 },
      { edge: 0 },
    );
    T.w(raw(P.cyl(0.06, 0.06, 1.1, 7).rotateX(PI / 2)), DARKWOOD, { x: -0.18, y: 1.72 });
    T.m(raw(ring(0.15, 0.03)), a, { x: -0.26, y: 1.98 }, { edge: 0 });
  },
  chestOpen(T, r) {
    T.w(P.box(0.95, 0.45, 0.6), WOOD, { y: 0.22 });
    T.w(raw(P.box(0.95, 0.12, 0.6).rotateX(-1.1)), dk(WOOD, 0.9), { y: 0.66, z: -0.36 });
    for (const x of [-0.36, 0.36]) T.m(P.box(0.08, 0.47, 0.64), 0x8a6a34, { x, y: 0.23 });
    for (let i = 0; i < 14; i++)
      T.m(
        P.cyl(0.07, 0.07, 0.02, 8),
        GOLD,
        { x: (r() - 0.5) * 0.75, y: 0.46 + r() * 0.05, z: (r() - 0.5) * 0.45, rx: r() - 0.5, rz: r() - 0.5 },
        { gloss: 1 },
      );
    for (let i = 0; i < 4; i++)
      T.m(P.cyl(0.07, 0.07, 0.02, 8), GOLD, { x: (r() - 0.5) * 1.2, y: 0.02, z: 0.45 + r() * 0.3 }, { gloss: 1 });
  },
  mast(T, r) {
    T.w(raw(P.cyl(0.22, 0.26, 5.4, 10).rotateZ(PI / 2)), 0x7a5c40, { x: 0.6, y: 0.24, ry: 0.3 }, { edge: 0 });
    T.w(raw(P.cyl(0.09, 0.09, 2.4, 8).rotateX(PI / 2)), 0x6a4e34, { x: 1.4, y: 0.42, z: -0.2, ry: 0.35 });
    T.c(
      grid(5, 6, false, (q, k) => [
        0.3 + k * 0.36,
        0.06 + 0.3 * Math.max(0, 1 - q * 0.45) + 0.05 * Math.sin(k * 2 + q),
        0.1 + q * 0.4,
      ]),
      0xc8bca0,
      {},
      { edge: 0 },
    );
  },

  /* ---------- under the open sky ---------- */
  tuft(T, r, o) {
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.3,
        d = r() * 0.42,
        h = 0.22 + r() * 0.34,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d,
        q = r() * 3;
      T.p(
        grid(3, 1, false, (e, k) => [
          x + Math.cos(q) * (k - 0.5) * 0.09 * (1 - e / 2.2) + Math.cos(a) * 0.14 * (e / 2) ** 2,
          (e / 2) * h,
          z + Math.sin(q) * (k - 0.5) * 0.09 * (1 - e / 2.2) + Math.sin(a) * 0.14 * (e / 2) ** 2,
        ]),
        dk(o.grass || 0x7fae52, 0.9 + r() * 0.3),
        {},
        flat,
      );
    }
  },
  flowers(T, r, o) {
    PARTS.tuft(T, r, o);
    const c = [0xf4e070, 0xf0f0f4, 0xe88aa0, 0x9a8ae0][Math.floor(r() * 4)];
    for (let i = 0; i < 5; i++) {
      const x = (r() - 0.5) * 0.9,
        z = (r() - 0.5) * 0.9,
        h = 0.32 + r() * 0.2;
      T.p(P.box(0.015, h, 0.015), 0x5a8a3a, { x, y: h / 2, z }, flat);
      T.p(
        sculpt(10, 3, (a, b, e) => {
          const p = 0.75 + 0.25 * Math.cos(Math.atan2(a, e) * 5);
          return [a * 0.085 * p, b * 0.02, e * 0.085 * p];
        }),
        c,
        { x, y: h, z },
        { edge: 0, ink: 0.5 },
      );
      T.p(P.ball(0.026, 6, 4), 0xe8a030, { x, y: h + 0.015, z }, flat);
    }
  },
  crater(T, r, o) {
    const s = 0.7 + r() * 0.7;
    T.p(
      lathe(
        [
          [0.0, 1.25 * s],
          [0.13 * s, 1.0 * s],
          [0.15 * s, 0.86 * s],
          [0.03, 0.62 * s],
          [0.02, 0.02],
        ],
        { seg: 16 },
      ),
      dk(o.c, 1.02),
      {},
      { edge: 0 },
    );
    T.p(P.cyl(0.6 * s, 0.6 * s, 0.01, 14), dk(o.c, 0.62), { y: 0.032 }, flat);
  },
  // the city's own: a railing, a lamp post, a potted tree
  potted(T, r) {
    T.p(
      lathe(
        [
          [0.6, 0.36],
          [0.54, 0.38],
          [0.5, 0.32],
          [0.1, 0.24],
          [0, 0.26],
        ],
        { top: true },
      ),
      0xd88a5a,
      {},
      { edge: 0 },
    );
    T.w(P.cyl(0.05, 0.07, 0.9, 7), 0x8a6a48, { y: 1.0 });
    for (const [y, q] of [
      [1.65, 0.52],
      [2.15, 0.36],
    ])
      T.p(
        sculpt(14, 8, (a, b, e) => {
          const k = 1 + 0.07 * Math.sin(a * 13 + y * 3) * Math.cos(b * 11 + e * 9);
          return [a * q * k, b * q * 0.92 * k, e * q * k];
        }),
        y > 2 ? 0x8ac06a : 0x6aa85a,
        { y },
        { edge: 0 },
      );
  },
  lamppost(T) {
    T.m(P.cyl(0.05, 0.08, 2.8, 8), 0xc8a45a, { y: 1.4 });
    T.s(P.cyl(0.2, 0.28, 0.35, 10), 0xe8e4da, { y: 0.17 });
    T.f(P.ball(0.22, 12, 9), 0xfff0b8, { y: 3.0 });
    T.m(P.cone(0.2, 0.18, 10), 0xc8a45a, { y: 3.28 });
  },
  net(T) {
    both((s) => T.w(P.cyl(0.06, 0.07, 2.2, 7), 0x7a5a3c, { x: s * 1.1, y: 1.1 }));
    T.w(raw(P.cyl(0.05, 0.05, 2.5, 7).rotateZ(PI / 2)), 0x7a5a3c, { y: 2.1 });
    const at = (u, v) => [(u - 0.5) * 2.1, 2.08 - v * (1.2 + 0.35 * Math.sin(u * PI)), 0.05 * Math.sin(u * 9) * v];
    const n = Q.lite ? 5 : 9,
      cord = (pts) =>
        T.p(
          tube(
            pts.map((q) => [...q, 0.014]),
            { seg: 4 },
          ),
          0xd8c8a0,
          {},
          flat,
        );
    for (let i = 0; i <= n; i++) cord([0, 0.5, 1].map((v) => at(i / n, v)));
    for (let j = 1; j <= (Q.lite ? 3 : 6); j++) cord([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => at(u, j / (Q.lite ? 3 : 6))));
    for (let i = 0; i < 5; i++)
      T.p(P.ball(0.075, 7, 5), i % 2 ? 0xd85a3a : 0xf0e0c0, {
        x: -0.95 + i * 0.47,
        y: 0.84 - 0.33 * Math.sin(((i + 0.3) / 5) * PI),
        z: 0.03,
      });
  },
  sail(T, r, o) {
    // a mast on a deck, a patched sail bellied by the wind, a pennant
    T.w(P.cyl(0.13, 0.2, 8, 10), 0x8a6440, { y: 4 }, { edge: 0 });
    T.w(raw(P.cyl(0.08, 0.08, 4.2, 8).rotateZ(PI / 2)), 0x7a5636, { y: 7.1 });
    T.w(raw(P.cyl(0.07, 0.07, 3.6, 8).rotateZ(PI / 2)), 0x7a5636, { y: 3.2 });
    T.c(
      grid(8, 8, false, (q, k) => {
        const v = q / 7,
          u = k / 8 - 0.5;
        return [u * (3.9 - 0.5 * v), 7.05 - v * 3.8, 0.75 * Math.sin(v * PI) * (1 - 2.2 * u * u) + 0.1];
      }),
      0xf0e2c4,
      {},
      { edge: 0 },
    );
    for (const u of [-0.25, 0.2]) T.c(P.box(0.55, 0.6, 0.02), 0xc87a5a, { x: u * 3.6, y: 5.6 + u, z: 0.82, rz: 0.1 }, { ink: 0 });
    T.c(
      grid(2, 6, false, (q, k) => [k * 0.24, 8.05 - q * 0.4 * (1 - k / 6.2) - (k / 6) * 0.1, 0.1 * Math.sin(k)]),
      o.dye || 0xc84a3a,
      {},
      { edge: 0 },
    );
  },
  dome(T, r, o) {
    const R = o.ts * 0.42;
    T.p(
      sculpt(18, 9, (a, b, e) => [a * R, Math.max(0, b) * R * 1.05, e * R]),
      o.dye,
      { y: o.h + 0.25 },
      { edge: 0, gloss: 0.4 },
    );
    T.s(P.cyl(R * 1.06, R * 1.06, 0.3, 18), 0xf0e4c8, { y: o.h + 0.15 }, { edge: 0 });
    T.m(P.cyl(0.03, 0.05, 0.8, 6), GOLD, { y: o.h + R * 1.05 + 0.6 });
    T.m(P.ball(0.13, 9, 7), GOLD, { y: o.h + R * 1.05 + 0.5 });
  },
  // battlements along a wall's top
  merlons(T, r, o) {
    both((s) => {
      T.s(P.box(o.ts * 0.28, 0.95, 0.5), o.c, { x: s * o.ts * 0.25, y: o.h + 0.47, z: -0.22 });
      T.s(P.box(o.ts * 0.32, 0.14, 0.62), dk(o.c, 1.12), { x: s * o.ts * 0.25, y: o.h + 1.0, z: -0.22 });
    });
  },
  // the edge of the world, along x with the drop at +z
  parapet(T, r, o) {
    T.s(P.box(o.ts, 0.7, 0.42), o.c, { y: 0.35, z: -0.25 });
    T.s(P.box(o.ts, 0.14, 0.56), dk(o.c, 1.12), { y: 0.76, z: -0.25 });
    both((s) => T.s(P.box(o.ts * 0.24, 0.5, 0.42), dk(o.c, 1.04), { x: s * o.ts * 0.25, y: 1.07, z: -0.25 }));
  },
  balustrade(T, r, o) {
    T.s(P.box(o.ts, 0.2, 0.4), 0xe8e4da, { y: 0.1, z: -0.25 });
    T.s(P.box(o.ts, 0.13, 0.36), 0xf4f0e4, { y: 0.95, z: -0.25 });
    for (let i = 0; i < 6; i++)
      T.s(
        lathe(
          [
            [0.9, 0.07],
            [0.72, 0.05],
            [0.42, 0.12],
            [0.22, 0.06],
            [0.18, 0.1],
          ],
          { seg: 8 },
        ),
        0xf8f4ec,
        { x: (-2.5 + i) * (o.ts / 6), z: -0.25 },
        { edge: 0 },
      );
    T.s(P.box(0.4, 1.15, 0.46), 0xf4e8c8, { x: -o.ts / 2 + 0.2, y: 0.57, z: -0.25 });
  },
  // rope from post to post round the deck of the boats
  roperail(T, r, o) {
    T.w(P.cyl(0.09, 0.11, 1.25, 8), 0x7a5636, { x: -o.ts / 2 + 0.2, y: 0.62, z: -0.3 });
    T.w(P.cyl(0.14, 0.12, 0.12, 8), 0x9a7448, { x: -o.ts / 2 + 0.2, y: 1.28, z: -0.3 });
    for (const y of [1.05, 0.62])
      T.c(
        tube(
          [0, 0.25, 0.5, 0.75, 1].map((t) => [-o.ts / 2 + 0.2 + t * o.ts, y - 0.28 * Math.sin(t * PI), -0.3, 0.035]),
          { seg: 5, smooth: 2 },
        ),
        0xd8bc84,
        {},
        { edge: 0 },
      );
    T.w(P.box(o.ts, 0.3, 0.2), 0x6a4a30, { y: -0.1, z: -0.05 });
    if (r() < 0.35) T.p(raw(ring(0.34, 0.11)), 0xf0e6d0, { x: 0.3, y: 0.55, z: -0.18 }, { edge: 0 });
  },

  /* ---------- places the rules mark ---------- */
  // a cellar's doors, thrown open in the street, and the steps under them
  hatch(T) {
    T.s(P.box(2.3, 0.22, 2.5), 0x9a9284, { y: 0.11 });
    T.p(P.box(1.7, 0.02, 1.9), 0x0c0a0a, { y: 0.225 }, flat);
    for (let i = 0; i < 4; i++)
      T.s(P.box(1.66, 0.03, 0.3), dk(0x8a8276, 0.95 - i * 0.2), { y: 0.235, z: 0.75 - i * 0.36 }, { ink: 0 });
    both((s) => {
      const q = (g) => raw(g.translate(s * 0.45, 0, 0).rotateZ(s * 0.95));
      for (let i = 0; i < 4; i++)
        T.w(q(P.box(0.9, 0.06, 0.46)), dk(WOOD, 0.9 + (i % 2) * 0.15), { x: s * 0.9, y: 0.25, z: -0.72 + i * 0.48 });
      for (const z of [-0.55, 0.55]) T.m(q(P.box(0.8, 0.09, 0.08)), IRON, { x: s * 0.9, y: 0.26, z });
    });
  },
  trap(T, r, o) {
    // a plate a finger's breadth too high; or, sprung, the spikes that were under it
    T.s(P.box(1.7, 0.07, 1.7), o.sprung ? 0x3a3432 : 0x9a4a3a, { y: 0.035 });
    if (!o.sprung) {
      T.s(P.box(1.35, 0.06, 1.35), 0xb86048, { y: 0.09 });
      both((s) => T.p(raw(P.box(1.2, 0.012, 0.09).rotateY(s * 0.785)), 0x5a1c16, { y: 0.125 }, flat));
      return;
    }
    for (let i = 0; i < 9; i++)
      T.m(P.cone(0.075, 0.75, 6), 0xa8acb4, {
        x: ((i % 3) - 1) * 0.5,
        y: 0.4,
        z: (Math.floor(i / 3) - 1) * 0.5,
        rx: (r() - 0.5) * 0.2,
        rz: (r() - 0.5) * 0.2,
      });
  },
  throne(T) {
    T.s(P.box(2.6, 0.2, 2.4), 0x8a8276, { y: 0.1 });
    T.s(P.box(2.0, 0.2, 1.9), 0x9a9286, { y: 0.3, z: -0.1 });
    T.w(P.box(1.3, 0.55, 1.1), 0x5a2a1c, { y: 0.67 });
    T.c(P.box(1.1, 0.16, 0.95), 0xa02a34, { y: 1.0, z: 0.03 });
    T.w(P.box(1.4, 2.5, 0.2), 0x5a2a1c, { y: 1.65, z: -0.5 });
    T.c(P.box(0.95, 1.5, 0.08), 0xa02a34, { y: 1.85, z: -0.38 });
    both((s) => {
      T.w(P.box(0.2, 0.14, 1.05), 0x6a3422, { x: s * 0.68, y: 1.42 });
      T.w(P.box(0.18, 0.5, 0.18), 0x6a3422, { x: s * 0.68, y: 1.14, z: 0.42 });
      T.m(P.ball(0.14, 10, 7), GOLD, { x: s * 0.68, y: 1.5, z: 0.5 });
      T.m(P.cone(0.13, 0.5, 6), GOLD, { x: s * 0.62, y: 3.12, z: -0.5 });
    });
    T.m(P.cone(0.2, 0.7, 6), GOLD, { y: 3.2, z: -0.5 });
    T.m(raw(ring(0.24, 0.05)), GOLD, { y: 2.78, z: -0.37 });
  },
  monolith(T) {
    // a black stone, cut with signs that hold a light of their own
    T.s(P.box(1.9, 0.18, 1.7), 0x5a5650, { y: 0.09 });
    T.p(
      raw(
        loft(
          [
            { y: 3.7, rx: 0.3, rz: 0.2, n: 6 },
            { y: 3.45, rx: 0.42, rz: 0.27, n: 6 },
            { y: 1.8, rx: 0.5, rz: 0.34, n: 6 },
            { y: 0.1, rx: 0.56, rz: 0.4, n: 6 },
          ],
          { seg: 16, top: true },
        ),
      ),
      0x25222e,
      {},
      { gloss: 0.6, edge: 0 },
    );
    for (let i = 0; i < 5; i++) {
      T.f(P.box(0.3 - (i % 2) * 0.1, 0.045, 0.02), 0x9a7af0, { x: (i % 2) * 0.05, y: 2.9 - i * 0.42, z: 0.31 + i * 0.02 });
      T.f(raw(P.box(0.2, 0.045, 0.02).rotateZ(i * 0.9 + 0.5)), 0x9a7af0, { x: -0.04, y: 2.72 - i * 0.42, z: 0.315 + i * 0.02 });
    }
  },
  grave(T, r) {
    T.s(
      loft(
        [
          { y: 1.25, rx: 0.02, rz: 0.09, n: 5 },
          { y: 1.2, rx: 0.2, rz: 0.1, n: 5 },
          { y: 1.05, rx: 0.32, rz: 0.1, n: 5 },
          { y: 0.85, rx: 0.36, rz: 0.1, n: 6 },
          { y: 0, rx: 0.37, rz: 0.12, n: 6 },
        ],
        { seg: 16 },
      ),
      0xa8a69c,
      { rz: 0.04 },
      { edge: 0 },
    );
    for (let i = 0; i < 3; i++) T.p(P.box(0.4 - i * 0.09, 0.04, 0.02), 0x6a6860, { y: 0.88 - i * 0.14, z: 0.11 }, flat);
    T.p(
      sculpt(12, 5, (a, b, e) => [a * 0.55, Math.max(0, b) * 0.24, e * 1.0]),
      0x7a6248,
      { z: 1.1 },
      { edge: 0 },
    );
    for (let i = 0; i < 5; i++)
      T.p(
        P.blob(0.07, 0),
        [0xe8d870, 0xf0f0f0, 0xd87a90][i % 3],
        { x: (r() - 0.5) * 0.4, y: 0.27, z: 0.5 + r() * 0.3, ry: i },
        { ink: 0 },
      );
  },
  gate(T, r, o) {
    const w = o.ts / 2;
    both((s) => {
      T.s(P.box(0.9, 5, 0.9), 0x9a9284, { x: s * w, y: 2.5 });
      T.s(P.box(1.1, 0.5, 1.1), 0x857d70, { x: s * w, y: 0.25 });
      T.s(P.box(1.15, 0.35, 1.15), 0xaaa294, { x: s * w, y: 5.0 });
      T.m(P.box(0.06, 0.7, 0.06), IRON, { x: s * (w - 0.55), y: 3.3, z: 0.4 });
    });
    T.w(P.box(o.ts + 1.3, 0.5, 0.55), 0x6a4a30, { y: 5.35 });
    T.w(P.box(o.ts * 0.9, 0.24, 0.3), 0x5a3e28, { y: 4.75 });
  },
  // a way up into the sky, or on through it: a ring of white stones round a lit heart
  skyway(T) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * PI * 2;
      T.s(P.box(0.62, 0.28, 0.42), i % 2 ? 0xe8e0cc : 0xf6f0e0, { x: Math.sin(a) * 1.3, y: 0.14, z: Math.cos(a) * 1.3, ry: a });
    }
    T.f(P.cyl(1.05, 1.05, 0.05, 20), 0xffe6a0, { y: 0.05 });
    T.f(P.cyl(0.62, 0.62, 0.05, 20), 0xfff8dc, { y: 0.08 });
    for (let i = 0; i < 4; i++) {
      const a = i * 1.571 + 0.78;
      T.s(P.box(0.34, 1.5 - (i % 2) * 0.35, 0.34), 0xf0e8d4, { x: Math.sin(a) * 1.75, y: 0.7, z: Math.cos(a) * 1.75, ry: a });
      T.m(P.ball(0.15, 9, 7), GOLD, { x: Math.sin(a) * 1.75, y: 1.6 - (i % 2) * 0.35, z: Math.cos(a) * 1.75 });
    }
  },
  // where you came in: a post, a pennant, a coil of rope
  landing(T) {
    T.w(P.cyl(0.08, 0.1, 3.4, 8), 0x7a5a3c, { y: 1.7 });
    T.m(P.ball(0.12, 9, 7), GOLD, { y: 3.45 });
    T.c(
      grid(2, 8, false, (q, k) => [0.08 + k * 0.17, 3.25 - q * 0.75 * (1 - k / 9.5) - (k / 8) * 0.2, 0.09 * Math.sin(k * 0.9)]),
      0xe0a84a,
      {},
      { edge: 0 },
    );
    for (let i = 0; i < 4; i++)
      T.c(raw(ring(0.33 - i * 0.02, 0.055)).rotateX(PI / 2), 0xd0b078, { x: 0.55, y: 0.06 + i * 0.09, z: 0.35 }, { edge: 0 });
    T.w(P.cyl(0.05, 0.06, 0.6, 7), 0x6a4a30, { x: 0.55, y: 0.3, z: 0.35 });
  },
  ruinbit(T, r) {
    const c = 0xb0a898;
    T.s(P.box(0.8, 2.3, 0.7), c, { x: -0.9, y: 1.15 });
    T.s(P.box(0.95, 0.3, 0.85), dk(c, 1.12), { x: -0.9, y: 2.35, rz: 0.06 });
    T.s(P.box(0.8, 1.1, 0.7), dk(c, 0.95), { x: 0.9, y: 0.55 });
    T.s(P.box(1.9, 0.4, 0.6), dk(c, 1.05), { x: 0.6, y: 0.4, z: 0.95, rz: 0.22, ry: 0.4 });
    for (let i = 0; i < 5; i++)
      T.s(P.box(0.4, 0.26, 0.3), dk(c, 0.85 + r() * 0.3), { x: (r() - 0.5) * 2.4, y: 0.13, z: 0.3 + r() * 1.1, ry: r() * 3 });
  },
  herbs(T, r) {
    for (let j = 0; j < 7; j++) {
      const x = Math.cos(j * 0.95) * 0.75 * (j ? 1 : 0),
        z = Math.sin(j * 0.95) * 0.75 * (j ? 1 : 0);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + j;
        T.p(
          tube(
            [
              [x, 0, z, 0.02],
              [x + Math.cos(a) * 0.13, 0.3, z + Math.sin(a) * 0.13, 0.075],
              [x + Math.cos(a) * 0.27, 0.4, z + Math.sin(a) * 0.27, 0.01],
            ],
            { seg: 4, smooth: 2, flat: 0.3 },
          ),
          i % 2 ? 0x6fae4f : 0x5a9a48,
          {},
          { edge: 0, ink: 0.5 },
        );
      }
      T.p(P.box(0.018, 0.5, 0.018), 0x5a8a3a, { x, y: 0.25, z }, flat);
      T.p(P.ball(0.075, 8, 6), 0xd890e0, { x, y: 0.55, z }, { edge: 0 });
    }
  },

  /* ---------- ways up and down ---------- */
  // steps rising to a lit way in the roof, along -z
  up(T, r, o) {
    const c = o.c,
      S = o.wood ? T.w : T.s,
      n = 9;
    if (o.wood) {
      for (let i = 0; i < n; i++)
        S(P.box(2.0, 0.1, 0.46), dk(c, 0.96 + (i % 2) * 0.12), { y: 0.42 + i * 0.5, z: 1.7 - i * 0.42 });
      both((s) => {
        S(raw(P.box(0.14, 0.34, 6.4).rotateX(0.872)), dk(c, 0.75), { x: s * 1.05, y: 2.3, z: 0.08 });
        for (const [y, z] of [
          [1.25, 1.6],
          [3.35, -0.15],
          [5.25, -1.75],
        ])
          S(P.box(0.13, 1.75, 0.13), dk(c, 0.85), { x: s * 1.05, y, z });
        S(raw(P.box(0.1, 0.12, 5.2).rotateX(0.872)), dk(c, 1.2), { x: s * 1.05, y: 4.1, z: -0.1 });
        S(P.box(0.2, 4.4, 0.2), dk(c, 0.75), { x: s * 1.05, y: 2.2, z: -1.8 });
      });
    } else
      for (let i = 0; i < n; i++)
        S(P.box(2.2, 0.46 + i * 0.5, 0.42), dk(c, 0.96 + (i % 2) * 0.12), { y: (0.46 + i * 0.5) / 2, z: 1.7 - i * 0.42 });
    if (!o.wood)
      both((s) => {
        for (let i = 0; i < 4; i++)
          S(P.box(0.24, 1.1 + i * 1.12, 0.9), dk(c, 0.82), { x: s * 1.22, y: (1.1 + i * 1.12) / 2, z: 1.45 - i * 0.92 });
      });
    if (o.roofed) {
      T.f(P.box(2.2, 0.05, 1.7), 0xfff4d0, { y: o.h + 0.3, z: -1.1 });
      both((s) => S(P.box(0.4, 0.5, 2.3), dk(c, 1.1), { x: s * 1.3, y: o.h - 0.1, z: -1.1 }));
      S(P.box(3.0, 0.5, 0.4), dk(c, 1.1), { y: o.h - 0.1, z: 0 });
    }
  },
  // a well in the floor with steps going down along -z: the tile itself is left open
  down(T, r, o) {
    const c = o.c,
      S = o.wood ? T.w : T.s,
      W = 2.5,
      n = 8;
    for (let i = 0; i < n; i++) S(P.box(W, 0.4, 0.42), dk(c, 1.12 - i * 0.12), { y: -0.2 - i * 0.42, z: 1.2 - i * 0.42 });
    both((s) => S(P.box(0.12, 4, 3.4), dk(c, 0.55), { x: s * (W / 2 + 0.06), y: -2, z: -0.3 }, { ink: 0 }));
    T.p(P.box(W, 4, 0.1), 0x050608, { y: -2.05, z: -1.98 }, flat);
    T.p(P.box(W, 0.1, 3.4), 0x050608, { y: -3.9, z: -0.3 }, flat);
    // the kerb round it, open at the front, and the floor out to the tile's edge
    const e = o.ts / 2;
    both((s) => {
      S(P.box(0.34, 0.5, 3.75), dk(c, 1.2), { x: s * (W / 2 + 0.17), y: 0.22, z: -0.32 });
      S(P.box(e - W / 2, 0.06, o.ts), o.floor, { x: s * (W / 4 + e / 2), y: -0.03 }, { ink: 0 });
      T.m(P.ball(0.13, 9, 7), GOLD, { x: s * (W / 2 + 0.17), y: 0.58, z: 1.45 });
    });
    S(P.box(W + 0.68, 0.5, 0.34), dk(c, 1.2), { y: 0.22, z: -2.05 + 0.03 });
    S(P.box(W, 0.06, e - 1.4), o.floor, { y: -0.03, z: (e + 1.4) / 2 }, { ink: 0 });
  },
};
const shellCup = (T, c, x, y, z, s, tilt) => {
  // half a scallop: fat ribs fanning from the hinge, bowed, pale at the rim; tipped back by `tilt`
  const n = Q.lite ? 6 : 8,
    m = new THREE.Matrix4().makeRotationX(tilt);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n - 0.5) * 2.5,
      l = s * (1 - 0.16 * Math.abs(a)),
      at = (t) => [
        Math.sin(a) * t * l,
        0.26 * s * Math.sin(t * 2.5),
        Math.cos(a) * t * l - 0.4 * s,
        0.03 * s + t * l * (2.5 / n) * 0.52,
      ],
      rib = (from, to, col) =>
        T.p(
          tube([from, (from + to) / 2, to].map(at), { seg: 5, smooth: 1 }).applyMatrix4(m),
          col,
          { x, y: y + 0.1 * s, z },
          { edge: 0, ink: 0.7 },
        );
    rib(0, 0.8, i % 2 ? c : dk(c, 0.93));
    rib(0.78, 0.97, mix(c, 0xffffff, 0.45));
  }
  T.p(
    P.ball(0.13 * s, 8, 6),
    dk(c, 0.85),
    { x, y: y + 0.1 * s + Math.sin(tilt) * 0.4 * s, z: z - Math.cos(tilt) * 0.4 * s },
    { edge: 0 },
  );
};
// what each lamp throws: metres, colour, strength; on: 'wall' or 'floor'; high: where its glow hangs
const LAMPS = {
  torch: { r: 10, color: 0xffb060, on: 'wall', high: 2.6, k: 1 },
  lantern: { r: 9, color: 0xffc070, on: 'wall', high: 2.1, k: 0.95 },
  lampstand: { r: 9, color: 0xffc070, on: 'floor', high: 2.1, k: 0.95 },
  candles: { r: 7, color: 0xffc880, on: 'floor', high: 0.5, k: 0.85 },
  brazier: { r: 12, color: 0xffa050, on: 'floor', high: 1.5, k: 1 },
  toadstools: { r: 9.5, color: 0x7ff0d0, on: 'floor', high: 1.3, k: 0.95 },
  pearl: { r: 10, color: 0xb0fff0, on: 'floor', high: 1.0, k: 0.95 },
  lamppost: { r: 8, color: 0xffe8b0, on: 'floor', high: 3.0, k: 0.7 },
  shaft: { r: 7, color: 0xb8f0e8, on: 'air', high: 0, k: 1 },
};
// what lies flat, so that anyone can walk over it
const FLATS = [
  'anemones',
  'fern',
  'tuft',
  'flowers',
  'puddle',
  'seagrass',
  'starfish',
  'crater',
  'carpet',
  'grating',
  'medallion',
];
export { FLATS, LAMPS, PANELS, PARTS, lathe };
