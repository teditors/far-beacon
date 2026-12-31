/* What each people has under its towns, dressed (commission 17; content/folkdeeps.js): their own walls, lamps and things, for levels.js, in the way of levelparts.js. FOLKDRESS is by theme. */
import * as THREE from 'three';
import { P, raw } from './kit.js';
import { grid, loft, sculpt, tube } from './shape.js';
import { GOLD, IRON, both, dk } from './furniture.js';
import { LAMPS, PANELS, PARTS } from './levelparts.js';
import { Q } from './quality.js';

const TAU = Math.PI * 2,
  PAPER = 0xf4ecd6,
  CLOTH = [0xc84a3a, 0x3f78b8, 0xe0a838, 0x4a9a78, 0x9a5ab0];
const plane = (w, h) => P.plane(w, h);
const disc = (r, n) => raw(new THREE.CircleGeometry(r, n || 18));
const ringed = (r, t, arc) => raw(new THREE.TorusGeometry(r, t, 7, 24, arc || TAU));
const turned = (l, seg) => loft(l.map(([y, r]) => ({ y, r })), { seg: seg || 14 }); // prettier-ignore
const back = (W, o, c) => W(plane(o.ts, o.h), c, 0, o.h / 2, 0);

Object.assign(PANELS, {
  // drawers from the floor to the roof, a few of them out, with what is in them
  drawers(W, T, o) {
    back(W, o, dk(o.c, 0.55));
    const nx = Q.lite ? 4 : 7,
      ny = Q.lite ? 5 : 8,
      w = (o.ts - 0.3) / nx,
      h = (o.h - 0.8) / ny;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const out = (i * 5 + j * 3) % 17 === 4 ? 0.36 : 0.07,
          x = -o.ts / 2 + 0.15 + (i + 0.5) * w,
          y = 0.35 + (j + 0.5) * h;
        W(P.box(w - 0.07, h - 0.07, out), dk(o.c, 0.94 + ((i * 7 + j * 11) % 5) * 0.045), x, y, out / 2);
        T.p(P.box(w * 0.42, h * 0.2, 0.012), PAPER, { x, y: y + h * 0.14, z: out + 0.006 }, { edge: 0, ink: 0 });
        if (!Q.lite) T.m(P.box(w * 0.2, 0.035, 0.05), GOLD, { x, y: y - h * 0.16, z: out + 0.02 }, { edge: 0, ink: 0 });
        if (out > 0.2) for (let k = 0; k < 3; k++) T.p(P.box(w * 0.7, 0.2, 0.02), dk(PAPER, 1 - k * 0.06), { x, y: y + h / 2, z: 0.1 + k * 0.08, rz: (k - 1) * 0.12 }, { edge: 0 }); // prettier-ignore
      }
    W(P.box(o.ts, 0.3, 0.2), dk(o.c, 0.75), 0, 0.15, 0.1);
    W(P.box(o.ts, 0.42, 0.3), dk(o.c, 0.8), 0, o.h - 0.2, 0.15);
    T.m(P.box(o.ts, 0.05, 0.05), GOLD, { y: o.h - 0.5, z: 0.24 }, { edge: 0 }); // (what the ladder runs on)
  },
  // the days, in rows: each a round sign on a painted ground, and at the end of them the ones that have not been
  days(W, T, o) {
    back(W, o, o.c);
    W(P.box(o.ts, 0.7, 0.2), 0xe8d8b4, 0, 0.35, 0.1);
    W(P.box(o.ts, 0.24, 0.26), 0x2a8a84, 0, 0.82, 0.13);
    W(P.box(o.ts, 0.5, 0.3), 0x2a8a84, 0, o.h - 0.25, 0.15);
    W(P.box(o.ts, 0.16, 0.36), 0xe8b040, 0, o.h - 0.56, 0.18);
    const n = Q.lite ? 2 : 4;
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (o.ts / n),
          y = 1.55 + j * 1.0,
          k = i + j * n;
        T.p(disc(0.4), 0xf0e2c0, { x, y, z: 0.02 }, { edge: 0 });
        if (k > n * 3 - 3) continue; // (not yet)
        T.p(ringed(0.33, 0.035), [0x2a6a9a, 0xb03a34, 0x2a8a84][k % 3], { x, y, z: 0.03 }, { edge: 0, ink: 0 });
        T.p(disc(0.16, [3, 4, 12, 5, 8][k % 5]), [0xb03a34, 0x2a6a9a, 0xe0a030][k % 3], { x, y, z: 0.035 }, { edge: 0, ink: 0 });
        for (let d = 0; d < k % 4; d++)
          T.p(P.box(0.08, 0.08, 0.02), 0x3a2a2a, { x: x - 0.2 + d * 0.13, y: y - 0.5, z: 0.02 }, { edge: 0, ink: 0 });
      }
  },
  // the inside of a ship: ribs, a round window with nothing in it but stars, and lines of light that go on round the room
  deckwall(W, T, o) {
    back(W, o, o.c);
    for (const s of [-1, 1]) W(raw(P.cyl(0.2, 0.2, o.h, 10)), dk(o.c, 1.35), s * (o.ts / 2 - 0.02), o.h / 2, 0.05);
    [0xff5ab0, 0x40d0e8, 0xffc040].forEach((c, i) => T.f(P.box(o.ts, 0.07, 0.05), c, { y: 0.55 + i * 0.16, z: 0.05 }));
    T.m(ringed(0.95, 0.14), GOLD, { y: 2.6, z: 0.05 }, { edge: 0 });
    T.p(disc(0.92, 28), 0x120c28, { y: 2.6, z: 0.03 }, { edge: 0, ink: 0 });
    for (let i = 0; i < 9; i++) T.f(disc(0.025 + (i % 3) * 0.02, 5), i % 4 ? 0xffffff : 0xffd890, { x: Math.sin(i * 2.4) * 0.27 * Math.sqrt(i), y: 2.6 + Math.cos(i * 2.4) * 0.27 * Math.sqrt(i), z: 0.045 }); // prettier-ignore
    W(P.box(o.ts, 0.5, 0.4), dk(o.c, 1.2), 0, o.h - 0.2, 0.2);
    W(P.box(o.ts, 0.3, 0.16), dk(o.c, 0.7), 0, 0.15, 0.08);
  },
  consoles(W, T, o) {
    PANELS.deckwall(W, { ...T, m() {}, p() {}, f: T.f }, o);
    W(P.box(2.6, 1.0, 0.7), dk(o.c, 1.3), 0, 0.5, 0.35);
    T.p(raw(P.box(2.5, 0.06, 0.8).rotateX(0.35)), 0x241a40, { y: 1.08, z: 0.4 });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) T.p(P.box(0.13, 0.07, 0.13), CLOTH[(i * 2 + j) % 5], { x: -1.0 + i * 0.25, y: 1.18 - j * 0.085, z: 0.2 + j * 0.2 }, { edge: 0 }); // prettier-ignore
  },
  // broken tiles, swept up the wall in a wave, and white over it
  brokenwave(W, T, o) {
    back(W, o, dk(o.c, 1.08));
    const n = Q.lite ? 7 : 13;
    for (let j = 0; j < (Q.lite ? 4 : 6); j++)
      for (let i = 0; i < n; i++) {
        const x = -o.ts / 2 + ((i + 0.5) * o.ts) / n,
          top = 1.75 + 0.7 * Math.sin((x / o.ts) * TAU),
          y = ((j + 0.5) / (Q.lite ? 4 : 6)) * top,
          s = (o.ts / n) * 0.9,
          e = 0.08 * Math.sin(i * 7 + j * 5);
        T.p(raw(P.box(s, (top / (Q.lite ? 4 : 6)) * 0.9, 0.06).rotateZ(e)), [0x3f78b8, 0x58a0c8, 0x4a9a78, 0xf4efe2, 0xe8b040, 0x3f78b8, 0xd8604a][(i * 3 + j * 5) % 7], { x, y, z: 0.03 }, { edge: 0, ink: 0 }); // prettier-ignore
      }
    const line = Array.from({ length: 13 }, (_, i) => [
      -o.ts / 2 + (i / 12) * o.ts,
      1.82 + 0.7 * Math.sin((i / 12 - 0.5) * TAU),
      0.06,
      0.09,
    ]);
    W(tube(line, { seg: 6 }), dk(o.c, 1.3), 0, 0, 0);
    // it goes over into the roof without a corner
    W(grid(5, 1, false, (r, q) => { const a = (r / 4) * (Math.PI / 2); return [(0.5 - q) * o.ts, o.h - 1.3 + Math.sin(a) * 1.3, 0.02 + (1 - Math.cos(a)) * 1.3]; }), dk(o.c, 1.12), 0, 0, 0); // prettier-ignore
  },
  // shelves, and on them all that has ever been put down for a moment
  lostshelves(W, T, o) {
    back(W, o, dk(o.c, 0.62));
    for (const s of [-1, 0, 1]) W(P.box(0.1, o.h, 0.5), dk(o.c, 0.9), s * (o.ts / 2 - 0.05), o.h / 2, 0.25);
    for (let j = 0; j < 5; j++) {
      W(P.box(o.ts, 0.08, 0.52), o.c, 0, 0.2 + j * 0.98, 0.26);
      for (let i = 0; i < (Q.lite ? 3 : 6); i++) {
        const x = -1.6 + i * 0.62 + (i > 2 ? 0.12 : 0),
          y = 0.24 + j * 0.98,
          c = CLOTH[(i * 2 + j * 3) % 5],
          k = (i * 5 + j * 7) % 8,
          at = (e) => Object.assign({ x, y, z: 0.27 }, e);
        if (k === 0) T.c(P.box(0.42, 0.34, 0.34), c, at({ y: y + 0.17 })), T.w(P.box(0.44, 0.05, 0.36), dk(c, 0.6), at({ y: y + 0.24 }));
        else if (k === 1) T.p(turned([[0.5, 0.06], [0.4, 0.09], [0.2, 0.19], [0, 0.1]]), c, at()); // prettier-ignore
        else if (k === 2) for (let q = 0; q < 4; q++) T.p(P.box(0.4 - q * 0.04, 0.09, 0.3), CLOTH[(q + i) % 5], at({ y: y + 0.045 + q * 0.09, ry: q * 0.25 }));
        else if (k === 3) T.p(turned([[0.3, 0.16], [0.1, 0.17], [0.09, 0.3], [0.05, 0.3]]), dk(c, 0.7), at()); // (hats) prettier-ignore
        else if (k === 4) T.m(ringed(0.2, 0.03), GOLD, at({ y: y + 0.24 }), { edge: 0 }), T.p(disc(0.18), PAPER, at({ y: y + 0.24 }), { edge: 0 });
        else if (k === 5) T.p(P.ball(0.19, 12, 9), c, at({ y: y + 0.19 }));
        else if (k === 6) both((s) => T.c(P.box(0.13, 0.42, 0.24), c, at({ x: x + s * 0.09, y: y + 0.21 })));
        else T.m(turned([[0.42, 0.03], [0.3, 0.2], [0, 0.2]]), 0xb8a890, at()); // prettier-ignore
      }
    }
  },
});

Object.assign(PARTS, {
  /* ---------- the letter cellar ---------- */
  drawerladder(T) {
    both((s) => T.w(raw(P.box(0.07, 4.6, 0.12).rotateX(-0.2)), 0xb88848, { x: s * 0.3, y: 2.25, z: 0.55 }));
    for (let i = 0; i < 12; i++) T.w(P.box(0.58, 0.05, 0.12), 0xb88848, { y: 0.3 + i * 0.36, z: 0.95 - i * 0.073 });
    both((s) => T.m(raw(P.cyl(0.11, 0.11, 0.06, 12).rotateZ(Math.PI / 2)), GOLD, { x: s * 0.36, y: 0.11, z: 1.0 }));
  },
  copydesk(T, r) {
    T.w(P.box(1.7, 0.08, 0.85), 0x7a4f34, { y: 0.86 });
    both((s) => T.w(P.box(0.42, 0.84, 0.75), 0x6a4430, { x: s * 0.6, y: 0.42 }));
    for (let i = 0; i < 3; i++)
      T.p(
        P.box(0.3, 0.012, 0.4),
        dk(PAPER, 1 - i * 0.05),
        { x: -0.2 + i * 0.12, y: 0.91 + i * 0.012, z: 0.05, ry: (r() - 0.5) * 0.7 },
        { edge: 0 },
      );
    T.m(P.cyl(0.03, 0.09, 0.4, 9), GOLD, { x: 0.6, y: 1.1, z: -0.2 });
    T.f(turned([[0.2, 0.09], [0, 0.2]]), 0x9ae0a0, { x: 0.6, y: 1.28, z: -0.2 }); // prettier-ignore
    T.p(P.cyl(0.05, 0.06, 0.09, 8), 0x26263a, { x: 0.2, y: 0.95, z: -0.24 });
    T.p(raw(P.box(0.02, 0.4, 0.06).rotateZ(-0.4)), 0xffffff, { x: 0.28, y: 1.13, z: -0.24 }, { edge: 0 });
    T.w(P.cyl(0.24, 0.2, 0.06, 12), 0x8a5a3c, { y: 0.55, z: 0.85 });
    T.w(P.cyl(0.05, 0.05, 0.54, 7), 0x6a4430, { y: 0.27, z: 0.85 });
  },
  lettersacks(T, r) {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.55,
        s = 0.8 + r() * 0.3;
      T.c(
        sculpt(11, 8, (a, b, e) => [a * 0.34 * s, (b * 0.42 + 0.4) * s, e * 0.3 * s]),
        [0xd8c49a, 0xc8b48a, 0xe0d0a8][i],
        { x, z: (i % 2) * 0.35 },
      );
      T.p(P.box(0.26, 0.17, 0.02), PAPER, { x: x + 0.06, y: 0.84 * s, z: (i % 2) * 0.35, rx: -0.6, rz: r() - 0.5 }, { edge: 0 });
    }
  },
  /* ---------- the sky well ---------- */
  // the well itself: looked down into, there are stars
  nightwell(T) {
    for (let i = 0; i < 3; i++)
      T.s(ringed(1.75 - i * 0.08, 0.2), [0xd0b088, 0xb0705a, 0xd0b088][i], { y: 0.18 + i * 0.28, rx: Math.PI / 2 }, { edge: 0 });
    T.p(raw(disc(1.6, 28).rotateX(-Math.PI / 2)), 0x10142e, { y: 0.36 }, { edge: 0, ink: 0 });
    for (let i = 0; i < 22; i++) T.f(raw(disc(0.02 + (i % 4) * 0.012, 5).rotateX(-Math.PI / 2)), i % 5 ? 0xfff4d8 : 0x9ad0ff, { x: Math.sin(i * 2.4) * 0.32 * Math.sqrt(i), y: 0.38, z: Math.cos(i * 2.4) * 0.32 * Math.sqrt(i) }); // prettier-ignore
    T.f(raw(disc(0.22, 18).rotateX(-Math.PI / 2)), 0xffb040, { x: 0.5, y: 0.385, z: -0.6 });
  },
  dayface(T) {
    T.s(P.box(1.3, 0.35, 1.0), 0xa88a6a, { y: 0.17 });
    T.s(raw(P.cyl(0.85, 0.85, 0.26, 26).rotateX(Math.PI / 2)), 0xb0705a, { y: 1.25 });
    T.p(ringed(0.7, 0.05), 0xe8b040, { y: 1.25, z: 0.14 }, { edge: 0 });
    for (let i = 0; i < 13; i++) T.p(P.box(0.14, 0.14, 0.05), [0x2a6a9a, 0xe8d8b4, 0xb03a34][i % 3], { x: Math.sin((i / 13) * TAU) * 0.55, y: 1.25 + Math.cos((i / 13) * TAU) * 0.55, z: 0.14, rz: (-i / 13) * TAU }, { edge: 0 }); // prettier-ignore
    T.p(disc(0.36), 0xe8d8b4, { y: 1.25, z: 0.14 }, { edge: 0 });
    both((s) => T.p(P.box(0.1, 0.05, 0.03), 0x2a2430, { x: s * 0.13, y: 1.32, z: 0.15 }, { edge: 0 })); // (asleep, till its day)
    T.p(P.box(0.2, 0.04, 0.03), 0x8a3a34, { y: 1.12, z: 0.15 }, { edge: 0 });
  },
  offerings(T, r) {
    for (let i = 0; i < 4; i++) {
      const x = -0.6 + i * 0.4,
        z = (i % 2) * 0.3;
      T.p(turned([[0.36, 0.17], [0.2, 0.2], [0, 0.11]]), [0xb0603c, 0x2a8a84, 0xe0a838, 0xb03a34][i], { x, z }); // prettier-ignore
      for (let k = 0; k < 3; k++)
        T.p(
          P.ball(0.07, 7, 6),
          [0xf0c84a, 0xe06a3a, 0xf4ecd6][(i + k) % 3],
          { x: x + (r() - 0.5) * 0.2, y: 0.38, z: z + (r() - 0.5) * 0.2 },
          { edge: 0 },
        );
    }
  },
  firebowl(T) {
    T.s(P.cyl(0.3, 0.42, 0.8, 4), 0xb0705a, { y: 0.4, ry: 0.78 });
    T.p(raw(turned([[0.4, 0.52], [0.16, 0.42], [0, 0.18]], 18)), 0x4a3230, { y: 0.8 }); // prettier-ignore
    for (let i = 0; i < 5; i++)
      T.f(P.cone(0.1, 0.5 + (i % 3) * 0.16, 6), i % 2 ? 0xffc060 : 0xff8a30, {
        x: Math.sin(i * 1.3) * 0.2,
        y: 1.36,
        z: Math.cos(i * 1.3) * 0.2,
      });
  },
  /* ---------- the root garden ---------- */
  rootlamp(T) {
    T.w(tube([[0, 0, 0, 0.16], [0.12, 0.8, 0.05, 0.09], [0.4, 1.5, 0, 0.06], [0.7, 1.5, 0, 0.04]], { seg: 8, smooth: 3 }), 0xb09a80); // prettier-ignore
    T.f(P.ball(0.24, 14, 10), 0xb8ffe0, { x: 0.72, y: 1.16 });
    for (let i = 0; i < 5; i++) T.w(tube([[0, 0.1, 0, 0.1], [Math.sin(i * 1.26) * 0.5, 0.05, Math.cos(i * 1.26) * 0.5, 0.05], [Math.sin(i * 1.26 + 0.3) * 0.9, 0, Math.cos(i * 1.26 + 0.3) * 0.9, 0.02]], { seg: 5, smooth: 2 }), 0xa08a70); // prettier-ignore
  },
  bigroot(T, r, o) {
    const a = r() * TAU,
      p = [[0, o.h + 0.3, 0, 0.5], [0.3, o.h * 0.6, 0.1, 0.34], [-0.1, o.h * 0.25, 0.3, 0.26], [0.3, -0.1, 0.5, 0.3]]; // prettier-ignore
    T.w(tube(p, { seg: 10, smooth: 4 }), 0xa88a6c, { ry: a });
    for (let i = 0; i < 4; i++) T.w(tube([[0.1, 0.6 + i * 0.8, 0.1, 0.13], [Math.sin(i * 1.7) * 0.9, 0.4 + i * 0.7, Math.cos(i * 1.7) * 0.9, 0.07], [Math.sin(i * 1.7) * 1.4, i * 0.45, Math.cos(i * 1.7) * 1.4, 0.03]], { seg: 6, smooth: 3 }), 0xb89a7a, { ry: a }); // prettier-ignore
  },
  readingspot(T) {
    // a white round seat, a lamp, and a book left open for the roots
    T.p(
      turned(
        [
          [0.5, 0.42],
          [0.42, 0.5],
          [0, 0.36],
        ],
        18,
      ),
      0xf0eee6,
    );
    T.p(P.ball(0.44, 14, 8), 0x7ab07a, { y: 0.46, sy: 0.35 });
    T.p(P.cyl(0.3, 0.3, 0.06, 14), 0xf0eee6, { x: 0.9, y: 0.62 });
    T.p(P.cyl(0.05, 0.08, 0.6, 8), 0xf0eee6, { x: 0.9, y: 0.3 });
    both((s) => T.p(raw(P.box(0.2, 0.02, 0.3).rotateZ(s * 0.2)), PAPER, { x: 0.9 + s * 0.1, y: 0.68 }, { edge: 0 }));
    T.f(P.ball(0.12, 12, 9), 0xffe8b0, { x: 0.9, y: 0.86, z: -0.2 });
  },
  sprouts(T, r) {
    for (let i = 0; i < 9; i++) {
      const x = (r() - 0.5) * 1.6,
        z = (r() - 0.5) * 1.2,
        h = 0.25 + r() * 0.5;
      T.weed(tube([[x, 0, z, 0.025], [x + 0.06, h, z, 0.018]], { seg: 5 }), 0x8ac878); // prettier-ignore
      both((s) =>
        T.weed(
          sculpt(6, 4, (a, b, e) => [x + 0.06 + s * (0.1 + a * 0.1), h + b * 0.03, z + e * 0.06]),
          0x9ad888,
        ),
      );
    }
  },
  /* ---------- the lower deck ---------- */
  dancefloor(T, r, o) {
    const n = 4,
      s = (o.ts - 0.04) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) T.f(raw(plane(s * 0.93, s * 0.93).rotateX(-Math.PI / 2)), [0x7a2a6a, 0x2a5a8a, 0x8a6a2a, 0x4a2a8a, 0x2a2048][(i * 3 + j * 2) % 5], { x: (i - 1.5) * s, y: 0.03, z: (j - 1.5) * s }); // prettier-ignore
  },
  bassbox(T) {
    for (const [y, w, h] of [
      [0, 1.5, 1.5],
      [1.5, 1.2, 1.1],
    ]) {
      // prettier-ignore
      T.w(P.box(w, h, 0.9), y ? 0xd8a838 : 0x2a2040, { y: y + h / 2 });
      T.m(ringed(h * 0.33, 0.06), GOLD, { y: y + h / 2, z: 0.46 }, { edge: 0 });
      T.p(disc(h * 0.31, 20), 0x4a3a6a, { y: y + h / 2, z: 0.46 }, { edge: 0 });
      T.p(P.ball(h * 0.13, 12, 8), 0xff5ab0, { y: y + h / 2, z: 0.46, sz: 0.5 });
    }
  },
  seedpod(T) {
    // where they slept, all the way here
    T.m(loft([{ y: 2.4, r: 0.12 }, { y: 2.1, r: 0.5 }, { y: 1.2, r: 0.7 }, { y: 0.3, r: 0.55 }, { y: 0, r: 0.4 }], { seg: 18 }), 0xe8e4f0, { rx: -0.12 }); // prettier-ignore
    T.p(
      sculpt(14, 10, (a, b, e) => [a * 0.44, b * 0.72, Math.max(-0.1, e) * 0.34]),
      0x3a2a68,
      { y: 1.35, z: 0.42 },
    );
    T.c(
      sculpt(10, 6, (a, b, e) => [a * 0.3, b * 0.12, e * 0.1]),
      0xff8a50,
      { y: 0.98, z: 0.74 },
    );
    T.f(P.ball(0.06, 8, 6), 0x60ffc0, { x: 0.36, y: 2.0, z: 0.42 });
  },
  mirrorlamp(T) {
    T.m(P.cyl(0.05, 0.3, 2.0, 10), 0xc8c8d8, { y: 1.0 });
    T.f(P.ball(0.42, 9, 7), 0xffd8f0, { y: 2.35 }, { flat: true });
    T.m(ringed(0.55, 0.05), GOLD, { y: 2.35, rx: 1.2 }, { edge: 0 });
    T.m(ringed(0.62, 0.04), 0x40d0e8, { y: 2.35, rx: 0.4 }, { edge: 0 });
  },
  /* ---------- the belly ---------- */
  whalerib(T, r, o) {
    const w = o.ts / 2 - 0.15;
    T.p(tube([[-w, 0, 0, 0.3], [-w * 1.02, 1.8, 0, 0.24], [-w * 0.72, 3.6, 0, 0.2], [0, o.h - 0.45, 0, 0.26], [w * 0.72, 3.6, 0, 0.2], [w * 1.02, 1.8, 0, 0.24], [w, 0, 0, 0.3]], { seg: 9, smooth: 4 }), 0xf4ecdc); // prettier-ignore
    if (!Q.lite)
      for (let i = -2; i <= 2; i++)
        T.p(P.ball(0.13, 8, 6), CLOTH[(i + 2) % 5], { x: i * 0.55, y: o.h - 0.42 - i * i * 0.16, z: 0.24 }, { edge: 0 });
  },
  wavebench(T) {
    const at = (u) => [-1.4 + u * 2.8, 0.25 * Math.sin(u * TAU)];
    for (let i = 0; i < 9; i++) {
      const [x, z] = at((i + 0.5) / 9);
      T.p(P.box(0.33, 0.44, 0.6), [0x3f78b8, 0xf4efe2, 0xe8b040, 0x4a9a78, 0xd8604a][i % 5], { x, y: 0.22, z }, { edge: 0 });
      T.p(
        P.box(0.33, 0.7 + 0.12 * Math.sin(i * 1.4), 0.14),
        [0xf4efe2, 0x58a0c8, 0x4a9a78, 0xe8b040, 0x3f78b8][i % 5],
        { x, y: 0.62, z: z - 0.3, rx: -0.15 },
        { edge: 0 },
      );
    }
    T.p(tube(Array.from({ length: 10 }, (_, i) => { const [x, z] = at(i / 9); return [x, 0.98 + 0.06 * Math.sin(i * 1.5), z - 0.4, 0.1]; }), { seg: 7 }), 0xf4efe2); // prettier-ignore
  },
  droplamp(T) {
    T.p(tube([[0, 0, 0, 0.2], [0.2, 0.7, 0, 0.09], [-0.1, 1.5, 0, 0.07], [0.15, 2.1, 0, 0.06]], { seg: 8, smooth: 4 }), 0xe8dcc0); // prettier-ignore
    T.f(turned([[0.62, 0.03], [0.4, 0.13], [0.14, 0.23], [0, 0.1]]), 0xffd080, { x: 0.15, y: 2.05 }); // prettier-ignore
    for (let i = 0; i < 6; i++)
      T.p(P.ball(0.1, 7, 5), CLOTH[i % 5], { x: Math.sin(i * 1.05) * 0.24, y: 0.07, z: Math.cos(i * 1.05) * 0.24 }, { edge: 0 });
  },
  krillbowl(T) {
    T.p(turned([[0.8, 0.9], [0.5, 0.75], [0.2, 0.4], [0, 0.32]], 22), 0x3f78b8); // prettier-ignore
    T.p(raw(disc(0.8, 22).rotateX(-Math.PI / 2)), 0x78c4d4, { y: 0.7 }, { edge: 0, ink: 0 });
    for (let i = 0; i < 6; i++)
      T.p(
        P.ball(0.08, 7, 5),
        0xe87a4a,
        { x: Math.sin(i * 1.3) * 0.45, y: 0.72, z: Math.cos(i * 1.3) * 0.45, sx: 1.8, sy: 0.5, ry: i },
        { edge: 0 },
      );
  },
  /* ---------- lost property ---------- */
  umbrellas(T) {
    T.m(turned([[0.7, 0.34], [0, 0.3]], 16), 0x8a7a6a); // prettier-ignore
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = 0.22,
        e = { x: Math.sin(a) * d, y: 0.85, z: Math.cos(a) * d, rz: -Math.sin(a) * 0.22, rx: Math.cos(a) * 0.22 };
      T.c(P.cone(0.07, 0.9, 7), CLOTH[i % 5], Object.assign({}, e, { rx: e.rx + Math.PI }));
      T.w(P.cyl(0.02, 0.02, 0.45, 6), 0x5a3a28, {
        x: Math.sin(a) * (d + 0.12),
        y: 1.4,
        z: Math.cos(a) * (d + 0.12),
        rz: e.rz,
        rx: e.rx,
      });
    }
  },
  glovetree(T) {
    // single gloves, on a branch, each with its fingers up
    T.w(tube([[0, 0, 0, 0.1], [0.05, 1.1, 0, 0.07], [-0.05, 2.0, 0, 0.04]], { seg: 7, smooth: 3 }), 0x7a5a40); // prettier-ignore
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        y = 0.8 + i * 0.16,
        [x, z] = [Math.sin(a) * 0.5, Math.cos(a) * 0.5];
      T.w(tube([[0, y - 0.15, 0, 0.03], [x, y, z, 0.02]], { seg: 5 }), 0x7a5a40); // prettier-ignore
      T.c(P.box(0.16, 0.18, 0.07), CLOTH[i % 5], { x, y: y + 0.1, z, ry: a }, { edge: 0 });
      for (let k = 0; k < 4; k++) T.c(P.box(0.032, 0.13, 0.06), CLOTH[i % 5], { x: x + (k - 1.5) * 0.041 * Math.cos(a), y: y + 0.24, z: z - (k - 1.5) * 0.041 * Math.sin(a), ry: a }, { edge: 0, ink: 0 }); // prettier-ignore
    }
  },
  lostbear(T) {
    // somebody's, in an armchair, with a label on it
    T.c(P.box(1.1, 0.45, 0.9), 0x8a5a6a, { y: 0.32 });
    T.c(P.box(1.1, 0.95, 0.24), 0x9a6a7a, { y: 0.85, z: -0.4, rx: -0.12 });
    both((s) => T.c(P.box(0.22, 0.4, 0.9), 0x9a6a7a, { x: s * 0.56, y: 0.7 }));
    T.c(P.ball(0.26, 12, 9), 0xc8955a, { y: 0.8, z: 0.02, sy: 1.1 });
    T.c(P.ball(0.2, 12, 9), 0xc8955a, { y: 1.2, z: 0.05 });
    both(
      (s) => (
        T.c(P.ball(0.075, 8, 6), 0xb8854a, { x: s * 0.15, y: 1.36, z: 0.04 }),
        T.c(P.ball(0.1, 9, 7), 0xc8955a, { x: s * 0.2, y: 0.62, z: 0.3, sz: 1.5 }),
        T.p(P.ball(0.025, 6, 5), 0x22202c, { x: s * 0.07, y: 1.23, z: 0.23 }, { edge: 0 })
      ),
    );
    T.p(P.box(0.22, 0.14, 0.02), PAPER, { x: 0.12, y: 0.85, z: 0.3, rz: 0.2 }, { edge: 0 });
  },
  clockheap(T, r) {
    for (let i = 0; i < 6; i++) {
      const x = -0.7 + (i % 3) * 0.7,
        y = i < 3 ? 0.42 : 1.12,
        s = 0.32 + r() * 0.08,
        h = r() * TAU;
      T.w(P.box(s * 2.1, s * 2.1, 0.3), [0x8a5a3c, 0x6a4430, 0xa87a4a][i % 3], { x, y, rz: (r() - 0.5) * 0.12 });
      T.p(disc(s * 0.85), PAPER, { x, y, z: 0.16 }, { edge: 0 });
      for (const [l, a] of [[0.7, h], [0.5, h * 3]]) T.p(raw(P.box(0.03, s * l, 0.01).translate(0, (s * l) / 2, 0).rotateZ(-a)), 0x22202c, { x, y, z: 0.17 }, { edge: 0, ink: 0 }); // prettier-ignore
    }
  },
  hanglamp(T) {
    // a standing lamp of three that did not match
    T.m(P.cyl(0.03, 0.2, 1.7, 9), IRON, { y: 0.85 });
    [
      [0, 1.75, 0xffd8a0, 0xc84a3a],
      [0.4, 1.35, 0xffe8c0, 0x3f78b8],
      [-0.38, 1.5, 0xffd0a0, 0xe0a838],
    ].forEach(([x, y, g, c]) => {
      // prettier-ignore
      T.f(P.ball(0.13, 10, 8), g, { x, y });
      T.c(turned([[0.3, 0.12], [0, 0.32]], 14), c, { x, y: y - 0.02 }); // prettier-ignore
      if (x) T.m(raw(P.cyl(0.02, 0.02, 0.42, 6).rotateZ(1.2 * Math.sign(-x))), IRON, { x: x / 2, y: y - 0.02 });
    });
  },
});
Object.assign(LAMPS, {
  firebowl: { r: 12, color: 0xffa858, on: 'floor', high: 1.5, k: 1 },
  rootlamp: { r: 10, color: 0xa0ffd8, on: 'floor', high: 1.3, k: 0.95 },
  mirrorlamp: { r: 13.5, color: 0xff9ad8, on: 'floor', high: 2.3, k: 0.95 },
  droplamp: { r: 10, color: 0xffd090, on: 'floor', high: 2.2, k: 1 },
  hanglamp: { r: 10, color: 0xffd8a0, on: 'floor', high: 1.7, k: 1 },
  greenlamp: { r: 9, color: 0xffe0a0, on: 'wall', high: 2.1, k: 1 },
});
PARTS.greenlamp = (T) => {
  T.m(tube([[0, 2.3, 0.02, 0.04], [0, 2.5, 0.3, 0.035], [0, 2.35, 0.55, 0.03]], { seg: 7, smooth: 3 }), GOLD); // prettier-ignore
  T.p(turned([[0.2, 0.07], [0, 0.24]]), 0x3a8a5a, { y: 2.18, z: 0.55 }); // prettier-ignore
  T.f(P.ball(0.1, 10, 7), 0xfff0c0, { y: 2.18, z: 0.55 });
};

const FOLKDRESS = {
  lettercellar: {
    wall: 'wood', floor: 'wood', rep: 3, lift: 1.25, coffers: false, arches: false, fuller: 0.8,
    panels: [['drawers', 1]],
    lamps: [['greenlamp', 7], ['lampstand', 14]],
    props: [['drawerladder', 4, 'wall'], ['copydesk', 3, 'wall'], ['lettersacks', 4, 'wall']],
    carpets: true, dyes: [0x8a2f3a],
  },
  skywell: {
    wall: 'plaster', floor: 'stone', rep: 2.4, lift: 1.2, coffers: false, arches: true,
    panels: [['days', 1]],
    lamps: [['firebowl', 9]],
    props: [['dayface', 4, 'wall'], ['offerings', 5, 'wall'], ['medallion', 1, 'floor']],
    middle: 'nightwell',
  },
  rootgarden: {
    rock: true, wall: 'rock', floor: 'dirt', rep: 4, lift: 1.25, fuller: 2,
    lamps: [['rootlamp', 8], ['toadstools', 10]],
    props: [['bigroot', 5, 'open'], ['roots', 8, 'roof'], ['sprouts', 10, 'any'], ['toadstools', 4, 'corner'], ['readingspot', 2, 'wall'], ['fernlike', 6, 'any']],
  },
  lowerdeck: {
    wall: 'plaster', floor: 'plaster', rep: 3, lift: 1.1, coffers: false, arches: true,
    panels: [['deckwall', 3], ['consoles', 1]],
    lamps: [['mirrorlamp', 8], ['mirrorlamp', 9]],
    props: [['bassbox', 4, 'wall'], ['seedpod', 5, 'wall'], ['dancefloor', 5, 'floor']],
    middle: 'dancefloor',
  },
  belly: {
    wall: 'plaster', floor: 'plaster', rep: 4, lift: 1.15, coffers: false, arches: false, fuller: 0.9, ribs: 'whalerib',
    panels: [['brokenwave', 1]],
    lamps: [['droplamp', 8]],
    props: [['wavebench', 5, 'wall'], ['krillbowl', 2, 'open'], ['potted', 2, 'corner']],
  },
  lostrooms: {
    wall: 'wood', floor: 'wood', rep: 3, lift: 1.2, coffers: false, arches: false, fuller: 1.2,
    panels: [['lostshelves', 1]],
    lamps: [['hanglamp', 9]],
    props: [['umbrellas', 4, 'corner'], ['glovetree', 3, 'open'], ['lostbear', 2, 'wall'], ['clockheap', 2.5, 'wall'], ['crates', 2, 'corner']],
  },
}; // prettier-ignore
export { FOLKDRESS };
