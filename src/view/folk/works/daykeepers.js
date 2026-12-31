/* What else the daykeepers build (commission 17): a court for the ball, a round house to wait for stars in, a house of steam, and a house with one book in it.
   The plans are content/works/daykeepers.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { loft, sculpt } from '../../shape.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { flat as teeth, paint, pale, plumes, ring, second, serpent } from '../daykeepers.js';
import { glyph } from '../glyph.js';
import { stick } from '../stick.js';
import { banister, edges, paneOf, slabOf } from '../halls/kit.js';
import { SILL, T, TAU, disc, flat, flights, floor, foot, hung, many, rail, ringSlab, room, row, seeded, soft } from './kit.js';

const stuff = (B, m) => {
  const w = B.skin.wall(B, m || {});
  return { k: w.k, c: w.c, opt: w.o };
};
const inside = (B) => ({ k: B.K.wall, c: pale(B), inside: true, frame: paint(B) });
const FIRE = '#ff9a3c';
// a band of discs along a face, half to either side of its middle
function band(B, put, half, y, h, c, dot) {
  put(B.K.plain, P.box(half * 2, h, 0.05), c, 0, y, 0.02, null, flat);
  const n = Math.max(2, Math.round((half * 2) / (h * (B.lite ? 4 : 2.2))));
  for (let i = 0; i < n; i++) put(B.K.plain, ring(h * 0.33, 0.04), dot, ((i + 0.5) / n - 0.5) * half * 2, y, 0.05, null, flat);
}

/* ---------- the ball court ---------- */
const PLAY = [[9, 11], [16, 18.5]]; // prettier-ignore
const ballcourt = {
  outside(B, G) {
    const { K, L } = B,
      { X, Z } = G,
      st = stuff(B),
      y1 = 2.6 + SILL,
      red = paint(B),
      blue = second(B),
      white = pale(B),
      a = X(0.12),
      b = X(8.88);
    // the floor: polished, with three round stones let into the middle of it
    slabOf(B, K.pave || K.stone, mix(L.stone, red, 0.25), [a, SILL - 0.3, Z(1.9)], [b, SILL, Z(14.9)], { uv: 2.4, edge: 0 });
    for (const y of [5.5, 7.5, 9.5]) {
      disc(at(B, X(4.5), Z(y)), K.stone, white, 0.55, SILL + 0.012, 0.02, 20);
      if (!B.lite)
        glyph(
          (k, g, c, u, v, w, t, o) => B.put(k, g, c, X(4.5) + u, SILL + 0.02, Z(y) - v, { rx: -Math.PI / 2 }, o),
          K.plain,
          red,
          Math.round(y),
          0,
          0,
          0,
          0.62,
          flat,
        );
    }
    // the two banks: a bench at the foot, a slope, and a wall over it with the ring in it
    const block = (x0, z0, x1, z1, y) => slabOf(B, st.k, st.c, [x0, SILL, z0], [x1, y, z1], st.opt);
    block(X(2), Z(4), X(2.5), Z(12), y1); // west (the stair is in it)
    block(a, Z(4), X(2), Z(7), y1);
    block(a, Z(7), X(0.95), Z(12), y1 + 0.75);
    block(X(6.5), Z(4), b, Z(12), y1);
    // the north end: a gallery on pillars, and a wall behind it
    block(a, Z(0.15), b, Z(2), y1);
    for (const x of [0.12, 7])
      slabOf(B, K.wood, tone(L.wood, 0.9), [X(x), y1 - 0.24, Z(2)], [X(x + 1.88), y1, Z(4)], { uv: 1.6, edge: 0 });
    slabOf(B, K.wood, tone(L.wood, 0.9), [X(2), y1 - 0.24, Z(2)], [X(7), y1, Z(4)], { uv: 1.6, edge: 0 });
    for (const x of [2.9, 6.1]) {
      B.put(K.stone, P.box(0.42, 2.4, 0.42), white, X(x), SILL + 1.2, Z(3.75), null, { uv: 2, edge: 0.5 });
      for (const y of [0.2, 2.15])
        B.put(K.plain, P.box(0.54, 0.22, 0.54), y > 1 ? red : blue, X(x), SILL + y, Z(3.75), null, soft);
    }
    for (const [x0, x1] of [[0.12, 0.6], [8.4, 8.88]]) block(X(x0), Z(2), X(x1), Z(4), y1 - 0.24); // prettier-ignore
    // the south end: low walls, and the way in between two serpents
    for (const s of [-1, 1]) {
      const [p, q] = s < 0 ? [a, X(3.75)] : [X(5.25), b];
      block(p, Z(14.1), q, Z(14.8), SILL + 1.5);
      block(s < 0 ? a : X(8.4), Z(12), s < 0 ? X(0.6) : b, Z(14.4), SILL + 1.5);
      const front = B.face((p + q) / 2, Z(14.8), 0);
      band(B, front, (q - p) / 2, SILL + 1.28, 0.32, red, white);
      serpent(B, B.face(X(4.5) + s * 1.35, Z(14.55), 0), 0, SILL, 0.2, 0.62);
    }
    // bands and slopes toward the floor, and the rings
    for (const s of [-1, 1]) {
      const put = B.face(X(4.5) + s * 2 * T, Z(8), s < 0 ? Math.PI / 2 : -Math.PI / 2),
        half = 4 * T - 0.02;
      put(K.stone, P.box(half * 2, 0.42, 0.5), white, 0, SILL + 0.21, 0.06, null, { uv: 2, edge: 0.5 });
      put(K.stone, raw(P.prism(0.9, 1.0, half * 2)).rotateY(Math.PI / 2), red, 0, SILL + 0.4, -0.12, null, { uv: 2, edge: 0 });
      band(B, put, half, y1 - 0.24, 0.4, red, white);
      put(K.plain, P.box(half * 2, 0.08, 0.07), blue, 0, y1 - 0.5, 0.03, null, flat);
      for (let i = 0; i < (B.lite ? 0 : 6); i++) if (i !== 2.5) glyph(put, K.plain, i % 2 ? blue : red, i * 3 + (s > 0 ? 1 : 0), (i - 2.5) * 1.62, SILL + 1.72, 0.02, 0.6, flat); // prettier-ignore
      // (its hole looks along the court)
      B.put(
        K.stone,
        raw(new THREE.TorusGeometry(0.36, 0.13, 8, 18)),
        mix(white, blue, 0.25),
        X(4.5) + s * (2 * T - 0.42),
        y1 - 0.55,
        Z(8),
        null,
        soft,
      );
      for (let i = 0; i < 8; i++) B.put(K.plain, P.ball(0.05, 5, 4), red, X(4.5) + s * (2 * T - 0.42) + Math.sin((i / 8) * TAU) * 0.36, y1 - 0.55 + Math.cos((i / 8) * TAU) * 0.36, Z(8) + 0.13, null, flat); // prettier-ignore
      // benches on the tops for those who know better
      slabOf(B, K.stone, white, [X(4.5) + s * 2.02 * T, y1, Z(4.1)], [X(4.5) + s * 2.36 * T, y1 + 0.3, Z(s < 0 ? 6.9 : 11.9)], {
        uv: 2,
        edge: 0.5,
      });
      // four tall standards
      for (const z of [4.4, 11.6]) {
        const [px, pz] = [X(4.5) + s * 4.15 * T, Z(z)];
        if (s < 0 && z > 5) continue;
        stick(B, K.wood, L.wood, px, y1, pz, px, y1 + 3.2, pz, 0.1);
        for (const e of [0, 1]) plumes(B, B.face(px, pz, e * Math.PI), 0, y1 + 3.1, 0, 0.75, B.lite ? 3 : 5, 1.1);
        B.put(K.cloth, P.box(0.05, 1.5, 0.6), s < 0 ? red : blue, px, y1 + 2.2, pz + 0.36, null, soft);
      }
    }
    teeth(B, { x: 0, z: Z(1.0), y: y1 - 0.02, w: b - a, d: 2 * T - 0.3, sides: 'b' });
    flights(B, G, K.stone, white, SILL);
    G.turning.push({ at: [X(4.5), SILL - 0.9, Z(7.5)], ry: Math.PI / 2, swing: [0.86, 2.6], hours: PLAY, make: (q) => q.put(q.K.plain, raw(P.ball(0.16, 10, 8)).translate(0, 3.35, 0), '#3a2a26', 0, 0, 0, null, soft) }); // prettier-ignore
    crown(B, X(6.8), y1, Z(1.2), 0.9, 1.2);
    return y1 + 4;
  },
};
// the same builder, its middle moved to (x, z)
const at = (B, x, z) => ({ put: (k, g, c, a, y, b, t, o) => B.put(k, g, c, x + a, y, z + b, t, o) });

/* ---------- the round house ---------- */
const SIDES = 16;
const skies = {
  low: (i) =>
    i === 0
      ? [{ u: 0, y: 0, w: 1.2, h: 2.4, as: 'flat' }]
      : i % 3 === 0
        ? [{ u: 0, y: 1.1, w: 0.7, h: 1.2, as: 'flat', open: 1 }]
        : [],
  high: (i) =>
    i === 0
      ? [{ u: 0, y: 0, w: 1.15, h: 2.3, as: 'flat' }]
      : i % 2 === 0
        ? [{ u: 0, y: 0.95, w: 0.26, h: 1.5, as: 'flat', open: 1 }]
        : [],
};
const observatory = {
  outside(B, G) {
    const { K } = B,
      red = paint(B),
      blue = second(B),
      white = pale(B),
      y1 = 4 + SILL,
      top = y1 + 3.1;
    ringSlab(B, B.K.stone, B.L.stone, 5.66, 4.95, SILL - 0.015, SILL - 0.015, SIDES, { uv: 2 });
    const low = many(
      B,
      Object.assign(stuff(B, { ground: true }), { n: SIDES, r: 5.25, y0: SILL, y1: y1 - 0.2, holes: skies.low, frame: red }),
    );
    B.skin.door(B, low[0], 0, { y: SILL, h: 3.4 });
    low.forEach((put, i) => {
      band(B, put, put.half, y1 - 0.55, 0.5, red, white);
      if (i) put(K.plain, P.box(put.half * 2, 0.45, 0.05), red, 0, SILL + 0.22, 0.02, null, flat);
      if (i % 3 && !B.lite) glyph(put, K.plain, i % 2 ? red : blue, i, 0, SILL + 1.75, 0.02, 0.85, flat);
    });
    ringSlab(B, K.stone, white, 5.75, 3.95, y1, 0.22, SIDES, { uv: 2 });
    // (one can only stand on the side over the door: the rest is shut off with a stone)
    for (const e of [-1, 1]) {
      const a = e * 0.64,
        f = B.face(Math.sin(a) * 4.85, Math.cos(a) * 4.85, a + Math.PI / 2);
      f(K.stone, P.box(1.5, 0.95, 0.24), white, 0, y1 + 0.47, 0, null, { uv: 2, edge: 0.5 });
      f(K.plain, P.box(1.56, 0.12, 0.3), red, 0, y1 + 0.95, 0, null, flat);
    }
    // a low lip about the walk, in steps
    for (let i = 0; i < SIDES * 2; i++) {
      const a = ((i + 0.5) / SIDES / 2) * TAU,
        f = B.face(Math.sin(a) * 5.6, Math.cos(a) * 5.6, a);
      f(K.stone, P.box(1.12, i % 2 ? 0.75 : 0.5, 0.26), i % 2 ? white : red, 0, y1 + (i % 2 ? 0.375 : 0.25), 0, null, {
        uv: 2,
        edge: 0,
      });
    }
    const up = many(B, Object.assign(stuff(B), { n: SIDES, r: 4.08, y0: y1, y1: top, holes: skies.high, frame: blue }));
    up.forEach((put, i) => {
      band(B, put, put.half, top - 0.28, 0.42, blue, white);
      if (i % 2) put(K.plain, slabStar(0.26), red, 0, y1 + 1.7, 0.02, null, flat);
    });
    // the roof steps in, round upon round, and is open in the middle
    [
      [4.35, 3.0, 0.3],
      [3.5, 2.1, 0.45],
      [2.6, 1.25, 0.45],
      [1.8, 0.75, 0.4],
    ].forEach(([a, b, h], i, l) => {
      // prettier-ignore
      const y = l.slice(0, i + 1).reduce((t, q) => t + q[2], top);
      ringSlab(B, K.stone, [white, red, white, blue][i], a, b, y, h, SIDES, { uv: 2 });
      if (B.L.snow) ringSlab(B, K.plain, '#eef4f8', a - 0.05, Math.max(b, a - 0.8), y + 0.08, 0.08, SIDES, soft);
    });
    for (const s of [-1, 1]) stick(B, K.wood, B.L.wood, s * 5.0, y1, -2.2, s * 5.0, y1 + 3.6, -2.2, 0.1), plumes(B, B.face(s * 5.0, -2.2, 0), 0, y1 + 3.5, 0, 0.8, 5, 1.1); // prettier-ignore
    perch(B, 4.0, y1 + 0.75, 3.9);
    return top + 3;
  },
  within(B, G) {
    const { K } = B,
      I = inside(B),
      red = paint(B),
      blue = second(B),
      white = pale(B),
      y1 = 4,
      top = y1 + 3.1;
    floor(B, G, 'lines', K.pave || K.stone, mix(B.L.stone, white, 0.45), { along: false, uv: 2.4 });
    floor(B, G, 'slots', K.stone, white, { along: false, uv: 2 });
    const low = many(B, Object.assign({}, I, { n: SIDES, r: 5.05, y0: 0, y1: y1 - 0.26, holes: skies.low })),
      up = many(B, Object.assign({}, I, { n: SIDES, r: 3.94, y0: y1, y1: top, holes: skies.high, frame: blue }));
    // lines on the floor, from the pillar to a day in the wall
    low.forEach((put, i) => {
      if (!i) return;
      const a = (i / SIDES) * TAU,
        c = [red, blue, B.C.cloth[2 % B.C.cloth.length]][i % 3];
      B.put(K.plain, P.box(0.075, 0.012, 2.7), c, Math.sin(a) * 3.7, 0.012, Math.cos(a) * 3.7, { ry: a }, flat);
      put(K.plain, P.box(put.half * 2, 0.4, 0.04), red, 0, 0.2, 0.02, null, flat);
      band(B, put, put.half, y1 - 0.62, 0.3, blue, white);
      if (i % 3 === 0) return;
      put(K.plain, P.box(1.02, 1.02, 0.04), c, 0, 1.75, 0.02, null, flat);
      glyph(put, K.plain, white, i, 0, 1.75, 0.045, 0.78, flat);
    });
    up.forEach((put, i) => {
      band(B, put, put.half, top - 0.25, 0.34, red, white);
      if (i % 2) for (const [u, y, s] of [[0, 1.9, 0.2], [0.3, 1.2, 0.09], [-0.34, 1.45, 0.08], [-0.25, 2.35, 0.07], [0.33, 2.3, 0.1]]) put(K.plain, slabStar(s), s > 0.15 ? red : blue, u, y1 + y, 0.02, null, flat); // prettier-ignore
    });
    // the roof from below: steps, painted with stars, about a hole full of sky
    [
      [4.3, 3.0],
      [3.5, 2.1],
      [2.6, 1.25],
      [1.8, 0.75],
    ].forEach(([a, b], i) => {
      // prettier-ignore
      const y = top + [0, 0.3, 0.75, 1.2][i];
      ringSlab(
        B,
        K.wall,
        [mix(blue, '#1c2440', 0.5), white, mix(blue, '#1c2440', 0.6), red][i],
        a,
        b,
        y + 0.04,
        0.04,
        SIDES,
        soft,
      );
      ringWall(B, K.wall, white, b, y, y + 0.46);
      if (i % 2 === 0) for (let j = 0; j < (B.lite ? 8 : 20); j++) B.put(K.glow, P.ball(0.035 + (j % 3) * 0.012, 5, 4), '#fff4cc', Math.sin(j * 2.4) * (b + (a - b) * ((j % 5) / 5 + 0.1)), y - 0.01, Math.cos(j * 2.4) * (b + (a - b) * ((j % 5) / 5 + 0.1)), null, flat); // prettier-ignore
    });
    // the pillar they all come from
    B.put(K.stone, P.cyl(0.42, 0.42, y1 + 1.0, 12), white, 0, (y1 + 1) / 2, 0, null, { uv: 2, edge: 0 });
    for (let i = 0; i < 7; i++) B.put(K.plain, P.cyl(0.44, 0.44, 0.16, 12), [red, blue][i % 2], 0, 0.3 + i * 0.75, 0, null, flat);
    B.put(K.stone, P.cyl(0.62, 0.5, 0.18, 14), red, 0, y1 + 1.05, 0, null, soft);
    disc(B, K.glow, mix('#bfe4f0', blue, 0.2), 0.48, y1 + 1.16, 0.02, 16);
    edges(G, G.at('slots'), ([x0, z0, x1, z1]) => banister(B, [x0, y1, z0], [x1, y1, z1], rail(K.wood, red)));
    B.light(3.6, 2.7, 1.2);
    B.light(-3.4, 2.7, -1.6);
    for (const [x, z] of [[4.2, 1.6], [-4.0, -2.0]]) torch(B, x, z); // prettier-ignore
  },
  shaft(B, G) {
    flights(B, G, B.K.stone, pale(B));
  },
};
const slabStar = (s) => raw(P.box(s, s, 0.03)).rotateZ(Math.PI / 4);
function ringWall(B, k, c, r, y0, y1) {
  B.put(k, raw(new THREE.CylinderGeometry(r, r, y1 - y0, SIDES, 1, true, Math.PI / SIDES)), c, 0, (y0 + y1) / 2, 0, null, { edge: 0, double: true, uv: 2 }); // prettier-ignore
}
function torch(B, x, z) {
  B.put(B.K.stone, P.box(0.34, 1.0, 0.34), pale(B), x, 0.5, z, null, soft);
  B.put(B.K.stone, P.cyl(0.3, 0.18, 0.22, 10), paint(B), x, 1.1, z, null, soft);
  for (const [a, b, h] of [[0, 0, 0.45], [0.1, 0.05, 0.3], [-0.09, -0.05, 0.32]]) B.put(B.K.glow, P.cone(0.09, h, 6), FIRE, x + a, 1.2 + h / 2, z + b, null, flat); // prettier-ignore
}

/* ---------- the house of steam ---------- */
const sweatbath = {
  outside(B) {
    const { K } = B,
      red = paint(B),
      blue = second(B),
      white = pale(B),
      n = 12;
    ringSlab(B, B.K.stone, B.L.stone, 5.66, 4.95, SILL - 0.015, SILL - 0.015, n, { uv: 2 });
    const low = many(B, Object.assign(stuff(B, { ground: true }), { n, r: 5.25, y0: SILL, y1: 2.9, holes: (i) => (i ? [] : [{ u: 0, y: 0, w: 1.2, h: 2.3, as: 'flat' }]), frame: red })); // prettier-ignore
    B.skin.door(B, low[0], 0, { y: SILL, h: 2.7 });
    low.forEach((put, i) => {
      band(B, put, put.half, 2.62, 0.44, red, white);
      if (i % 2 && !B.lite) glyph(put, K.plain, blue, 8, 0, 1.6, 0.02, 0.9, flat); // (Water)
    });
    // a dome of plaster over it, striped, with a chimney that is only a hole
    B.put(K.wall, loft([{ y: 2.9, r: 0.75 }, { y: 2.75, r: 1.5 }, { y: 2.1, r: 3.2 }, { y: 1.1, r: 4.6 }, { y: 0, r: 5.35 }], { seg: B.lite ? 14 : 24 }), white, 0, 2.9, 0, null, { uv: 2.4 }); // prettier-ignore
    for (const [y, r] of [[0.3, 5.28], [1.16, 4.62], [2.13, 3.24]]) B.put(K.plain, raw(new THREE.TorusGeometry(r, 0.09, 5, 32)).rotateX(Math.PI / 2), y < 1 ? red : blue, 0, 2.9 + y, 0, null, soft); // prettier-ignore
    B.put(K.stone, raw(new THREE.CylinderGeometry(0.8, 0.95, 0.7, 12, 1, true)), red, 0, 5.95, 0, null, {
      edge: 0,
      double: true,
    });
    B.smoke(0, 6.6, 0);
    B.smoke(0.2, 6.9, 0.1);
    // jars by the door, and towels on a line
    for (const s of [-1, 1]) B.put(K.plain, loft([{ y: 0.9, r: 0.2 }, { y: 0.75, r: 0.14 }, { y: 0.45, r: 0.34 }, { y: 0, r: 0.2 }], { seg: 12, top: true }), s < 0 ? red : blue, s * 2.0, SILL, 5.3, null, soft); // prettier-ignore
    return 7.5;
  },
  within(B, G) {
    const { K } = B,
      red = paint(B),
      blue = second(B),
      white = pale(B),
      dim = tone(white, 0.72),
      n = 12;
    floor(B, G, 'steam', K.pave || K.stone, mix(B.L.stone, red, 0.35), { along: false, uv: 2.4 });
    const low = many(B, Object.assign({}, inside(B), { c: dim, n, r: 5.05, y0: 0, y1: 2.6, holes: (i) => (i ? [] : [{ u: 0, y: 0, w: 1.2, h: 2.3, as: 'flat' }]) })); // prettier-ignore
    low.forEach((put, i) => {
      band(B, put, put.half, 2.38, 0.36, red, dim);
      if (!i) return;
      // two steps to sit on, the higher the hotter
      const p = put.half * 2;
      if (i !== 1 && i !== n - 1 && i !== 3 && i !== 4) {
        put(K.stone, P.box(p + 0.1, 0.46, 1.2), white, 0, 0.23, 0.55, null, { uv: 2, edge: 0.5 });
        put(K.stone, P.box(p + 0.1, 0.9, 0.5), dim, 0, 0.45, 0.2, null, { uv: 2, edge: 0.5 });
      }
      if (i % 2) glyph(put, K.plain, blue, [8, 18][(i >> 1) % 2], 0, 1.65, 0.02, 0.8, flat);
    });
    const dome = [{ y: 2.8, r: 0.7 }, { y: 2.65, r: 1.45 }, { y: 2.0, r: 3.1 }, { y: 1.0, r: 4.45 }, { y: 0, r: 5.15 }]; // prettier-ignore
    B.put(K.wall, loft(dome.slice().reverse(), { seg: 24 }), dim, 0, 2.6, 0, null, { edge: 0, uv: 2.4, double: true });
    for (const [y, r] of [[0.9, 4.45], [1.95, 3.1]]) B.put(K.plain, raw(new THREE.TorusGeometry(r, 0.07, 5, 32)).rotateX(Math.PI / 2), blue, 0, 2.6 + y, 0, null, flat); // prettier-ignore
    B.put(K.glow, raw(new THREE.CircleGeometry(0.75, 16)).rotateX(Math.PI / 2), '#fff6dc', 0, 5.55, 0, null, flat);
    // the stones, red at the heart, in a low ring
    const x = G.X(4),
      z = G.Z(4),
      r = seeded(9);
    B.put(K.stone, raw(new THREE.CylinderGeometry(1.32, 1.36, 0.42, 14, 1, true)), white, x, 0.21, z, null, {
      edge: 0,
      double: true,
      uv: 2,
    });
    B.put(K.stone, raw(new THREE.TorusGeometry(1.3, 0.1, 6, 20)).rotateX(Math.PI / 2), red, x, 0.42, z, null, soft);
    disc(at(B, x, z), K.glow, '#e8602a', 1.2, 0.22, 0.02, 14);
    for (let i = 0; i < (B.lite ? 9 : 22); i++) {
      const a = i * 2.4,
        q = 1.05 * Math.sqrt((i + 0.5) / 22);
      B.put(i % 5 === 0 ? K.glow : K.stone, sculpt(7, 5, (u, v, w) => [u * (0.2 + r() * 0.05), v * 0.17, w * 0.21]), i % 5 === 0 ? '#ff7a34' : '#5a4a48', x + Math.sin(a) * q, 0.34 + (1 - q) * 0.4, z + Math.cos(a) * q, null, flat); // prettier-ignore
    }
    B.light(x, 1.4, z);
    // the cold pool, for afterwards
    const px = G.X(7),
      pz = G.Z(5);
    slabOf(B, K.stone, white, [px - T, 0, pz - T], [px + T, 0.4, pz + T], { uv: 2, edge: 0.5 });
    slabOf(
      B,
      K.plain,
      mix('#3f9ab8', blue, 0.15),
      [px - T + 0.25, 0.4, pz - T + 0.25],
      [px + T - 0.25, 0.42, pz + T - 0.25],
      flat,
    );
    for (const [a, b, s] of [[0.2, 0.1, 0.35], [0.2, 0.1, 0.6], [-0.4, -0.5, 0.25]]) B.put(K.plain, raw(new THREE.TorusGeometry(s, 0.015, 4, 20)).rotateX(Math.PI / 2), '#dff4f6', px + a, 0.425, pz + b, null, flat); // prettier-ignore
    // steam, up from the stones to the hole
    B.smoke(x, 0.5, z);
    B.smoke(x + 0.4, 0.4, z + 0.3);
  },
};

/* ---------- the house of the long book ---------- */
const bookLights = { s: row(2, 4.6, { y: 0.9, w: 1.0, h: 1.6, as: 'flat', open: 1, bars: 0 }, 1.4), e: row(2, 5, { y: 2.5, w: 1.3, h: 0.8, as: 'flat', open: 1, bars: 0 }), w: row(2, 5, { y: 2.5, w: 1.3, h: 0.8, as: 'flat', open: 1, bars: 0 }), n: row(3, 5, { y: 2.5, w: 1.1, h: 0.8, as: 'flat', open: 1, bars: 0 }) }; // prettier-ignore
const bookhouse = {
  outside(B) {
    const { K } = B,
      red = paint(B),
      blue = second(B),
      white = pale(B),
      h = 5.4,
      y1 = 4.1;
    foot(B, 5.75);
    const w = room(
      B,
      Object.assign(stuff(B), { hx: h, hz: h, y0: SILL, y1, lights: bookLights, gate: {}, frame: red, rim: 0.16 }),
    );
    B.skin.door(B, w.s, 0, { y: SILL, h: 3.6 });
    for (const id of ['s', 'e', 'n', 'w']) {
      band(B, w[id], h, y1 - 0.3, 0.5, red, white);
      for (const s of [-1, 1]) w[id](K.plain, P.box(4.3, 0.5, 0.05), red, s * 3.2, SILL + 0.25, 0.02, null, flat);
    }
    B.put(K.stone, P.box(11.2, 0.3, 11.2), white, 0, y1 + 0.05, 0, null, { uv: 2, edge: 0 });
    teeth(B, { x: 0, z: 0, y: y1 + 0.2, w: 11.0, d: 11.0 });
    // over the door its crest: an open book, folded in five
    for (let i = 0; i < 5; i++) {
      const put = B.face((i - 2) * 1.12, 4.6, (i % 2 ? 1 : -1) * 0.42);
      put(K.stone, P.box(1.24, 2.1, 0.12), white, 0, y1 + 1.35, 0, null, { uv: 2, edge: 0.6 });
      put(K.plain, P.box(1.24, 0.16, 0.14), red, 0, y1 + 2.34, 0, null, flat);
      glyph(put, K.plain, i % 2 ? blue : red, [0, 4, 9, 13, 19][i], 0, y1 + 1.55, 0.065, 0.86, flat);
    }
    for (const s of [-1, 1]) for (const z of [-4.9]) stick(B, K.wood, B.L.wood, s * 4.9, y1, z, s * 4.9, y1 + 3.2, z, 0.1), plumes(B, B.face(s * 4.9, z, 0), 0, y1 + 3.1, 0, 0.8, 5, 1.1); // prettier-ignore
    crown(B, 0, y1 + 2.45, 4.6, 0.8, 1.2);
    return y1 + 4;
  },
  within(B, G) {
    const { K, L } = B,
      red = paint(B),
      blue = second(B),
      white = pale(B),
      H = 3.9,
      page = '#f6ead0',
      inks = [red, blue, '#2a2228', B.C.cloth[2 % B.C.cloth.length]];
    floor(B, G, 'book', K.pave || K.stone, mix(L.stone, red, 0.3), { along: false, uv: 2.4 });
    const w = room(B, Object.assign({}, inside(B), { hx: 5.2, hz: 5.2, y0: 0, y1: H, lights: bookLights, gate: {}, rim: 0.16 }));
    slabOf(B, K.wall, mix(white, '#c8a070', 0.3), [-5.3, H, -5.3], [5.3, H + 0.2, 5.3], flat);
    for (let i = 0; i < 9; i++)
      slabOf(B, K.wood, tone(L.wood, 0.9), [-5.2, H - 0.2, -4.7 + i * 1.15], [5.2, H, -4.5 + i * 1.15], { uv: 1.6, edge: 0 });
    // a shelf round three walls and half the fourth, and on it the book, folded back and forth
    let n = 0;
    const leaf = (put, u, y, tilt, s) => {
      put(K.plain, P.box(0.56 * s, 0.86 * s, 0.03), page, u, y, 0.32, { ry: tilt }, { edge: 0, ink: 0.5 });
      const c = inks[n % inks.length],
        o = { ry: tilt },
        e = Math.sin(tilt) * -0.03,
        f = 0.32 + 0.025;
      put(K.plain, P.box(0.5 * s, 0.07 * s, 0.015), red, u + e, y + 0.36 * s, f, o, flat);
      if (n % 3 === 0)
        glyph((k, g, col, a, b, z, t, q) => put(k, g, col, u + (a - u) * Math.cos(tilt), b, f - (a - u) * Math.sin(tilt), o, q), K.plain, c, n, u, y + 0.05, 0, 0.4 * s, flat); // prettier-ignore
      else if (!B.lite) {
        for (let i = 0; i < 1 + (n % 5); i++)
          put(K.plain, P.ball(0.032 * s, 5, 4), inks[(n + 1) % 4], u + (i - (n % 5) / 2) * 0.09 * s, y + 0.22 * s, f, o, flat);
        put(K.plain, P.box(0.32 * s, 0.26 * s, 0.015), c, u, y - 0.02 * s, f, o, flat);
        put(K.plain, P.box(0.14 * s, 0.12 * s, 0.02), page, u, y - 0.02 * s, f + 0.004, o, flat);
        put(K.plain, P.box(0.42 * s, 0.05 * s, 0.015), inks[(n + 2) % 4], u, y - 0.26 * s, f, o, flat);
      }
      n++;
    };
    for (const [id, a, b] of [
      ['w', -5, 5],
      ['n', -4.9, 4.9],
      ['e', -5, 5],
    ]) {
      // prettier-ignore
      const put = w[id];
      put(K.wood, P.box(b - a + 0.3, 0.09, 0.62), tone(L.wood, 0.9), 0, 1.12, 0.3, null, soft);
      put(K.plain, P.box(b - a + 0.3, 1.05, 0.05), red, 0, 0.55, 0.02, null, flat);
      const m = B.lite ? 9 : 19;
      for (let i = 0; i < m; i++) leaf(put, a + ((i + 0.5) * (b - a)) / m, 1.6, i % 2 ? 0.42 : -0.42, 1);
      band(B, put, 5.2, H - 0.42, 0.34, red, white);
    }
    // ...and out over the table, flat now, where the last of it is not yet painted
    const x = G.X(4.5),
      z = G.Z(4);
    slabOf(B, K.wood, tone(L.wood, 1.05), [x - 1.5 * T, 0.72, z - T + 0.1], [x + 1.5 * T, 0.82, z + T - 0.1], {
      uv: 1.6,
      edge: 0.6,
    });
    for (const p of [-1, 1]) for (const q of [-1, 1]) B.put(K.wood, P.box(0.16, 0.72, 0.16), red, x + p * 1.6, 0.36, z + q * 0.9, null, soft); // prettier-ignore
    for (let i = 0; i < 6; i++) {
      B.put(K.plain, P.box(0.56, 0.02, 0.86), page, x - 1.45 + i * 0.57, 0.84 + (i % 2) * 0.012, z, null, { edge: 0, ink: 0.5 });
      if (i < 4) for (let j = 0; j < 4; j++) B.put(K.plain, P.box(0.12 + ((i + j) % 3) * 0.1, 0.012, 0.12), inks[(i + j) % 4], x - 1.45 + i * 0.57, 0.862, z - 0.3 + j * 0.19, null, flat); // prettier-ignore
    }
    ['#c8402e', '#2f6f9a', '#2a2228', '#e0b040', '#4a8a5a'].forEach((c, i) => {
      B.put(K.plain, P.cyl(0.08, 0.06, 0.09, 10), white, x + 0.4 + i * 0.22, 0.87, z + 0.78 - (i % 2) * 0.1, null, soft);
      disc(at(B, x + 0.4 + i * 0.22, z + 0.78 - (i % 2) * 0.1), K.plain, c, 0.065, 0.925, 0.01, 8);
    });
    hung(B, 0, 2.7, z, H, red, 0.13);
    void plumes, paneOf;
  },
};
export { ballcourt, bookhouse, observatory, sweatbath };
