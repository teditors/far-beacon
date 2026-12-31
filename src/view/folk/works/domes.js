/* What else the dome people build (commission 17): a house of seeds with a cold room under it, a water house, a house of butterflies, and a kitchen with one round
   table. The plans are content/works/domes.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { loft, sculpt, tube } from '../../shape.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { leaves, pale, shade, tuft } from '../domes.js';
import { stick } from '../stick.js';
import { banister, edges, slabOf } from '../halls/kit.js';
import { wandering } from '../halls/flutter.js';
import { SILL, T, TAU, disc, flat, flights, floor, hung, many, rail, ringSlab, row, sack, seeded, soft } from './kit.js';

const leafy = { edge: 0, ink: 0.4 };
const N = 12;
const DOOR = { u: 0, y: 0, w: 1.3, h: 2.35, as: 'round' };
const shell = (B) => ({ k: B.K.wall, c: pale(B), frame: '#ffffff', rim: 0.09, n: N });
/* What all four are outside: a round pale wall on a round foot, its door, and a place for whatever swells up over it */
function drum(B, y1, holes) {
  ringSlab(B, B.K.stone, B.L.stone, 5.66, 4.95, SILL - 0.015, SILL - 0.015, N * 2, { uv: 2 });
  const low = many(B, Object.assign(shell(B), { r: 5.25, y0: SILL, y1, holes: (i) => (i ? (holes && holes(i)) || [] : [DOOR]) }));
  B.skin.door(B, low[0], 0, { y: SILL, h: y1 });
  B.put(B.K.plain, raw(new THREE.TorusGeometry(5.32, 0.2, 7, 48)).rotateX(Math.PI / 2), pale(B), 0, y1, 0, null, soft);
  // (something green along the foot of it)
  if (!B.lite) for (let i = 2; i < 22; i++) if (i % 3) B.put(B.K.plain, tuft(0.7, 0.5 + (i % 4) * 0.12, 0.7), leaves(B, i), Math.sin((i / 24) * TAU + 0.13) * 5.5, SILL, Math.cos((i / 24) * TAU + 0.13) * 5.5, null, leafy); // prettier-ignore
  return low;
}
const walls = (B, y1, holes, o) => many(B, Object.assign(shell(B), { inside: true, r: 5.05, y0: 0, y1, holes: (i) => (i ? (holes && holes(i)) || [] : [DOOR]) }, o)); // prettier-ignore
/* The bars of a bubble, r wide and h high above y, seen from in it */
function bars(B, r, h, y, c) {
  const g = new THREE.IcosahedronGeometry(1, B.lite ? 1 : 3),
    p = g.attributes.position,
    seen = new Set(),
    at = (i) => [p.getX(i), p.getY(i), p.getZ(i)];
  for (let f = 0; f < p.count; f += 3)
    for (let k = 0; k < 3; k++) {
      const a = at(f + k),
        b = at(f + ((k + 1) % 3)),
        id = [a, b].map((q) => q.map((v) => Math.round(v * 300)).join()).sort().join('|'); // prettier-ignore
      if (seen.has(id) || a[1] < -0.02 || b[1] < -0.02) continue;
      seen.add(id);
      stick(B, B.K.plain, c, a[0] * r, y + a[1] * h, a[2] * r, b[0] * r, y + b[1] * h, b[2] * r, 0.07);
    }
  g.dispose();
  B.put(B.K.plain, raw(new THREE.TorusGeometry(r, 0.16, 6, 40)).rotateX(Math.PI / 2), pale(B), 0, y, 0, null, soft);
}
const seedLamp = (B, x, y, z, y1) => {
  stick(B, B.K.plain, leaves(B, 2), x, y + 0.2, z, x, y1, z, 0.03);
  B.put(
    B.K.glow,
    sculpt(9, 7, (a, b, c) => [a * 0.17 * (1 - b * 0.3), b * 0.25, c * 0.17 * (1 - b * 0.3)]),
    mix('#eafbd8', B.C.light, 0.3),
    x,
    y,
    z,
    null,
    flat,
  );
  B.light(x, y, z);
};

/* ---------- the house of seeds ---------- */
// a dome grown like the head of a sunflower: round lights, each a turn on from the last
const seedPoints = (n, r, h) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1.5) / (n + 1),
      a = i * 2.39996,
      up = Math.acos(t * 0.96);
    return {
      a,
      x: Math.sin(a) * Math.cos(up) * r,
      y: Math.sin(up) * h,
      z: Math.cos(a) * Math.cos(up) * r,
      up,
      s: 0.16 + 0.24 * t,
    };
  });
const SEEDS = ['#e8c878', '#c8d8a0', '#e8a888', '#a8c8c8', '#f0e4c8', '#c8a8b8'];
const seedhouse = {
  outside(B) {
    const { K } = B,
      y1 = 3.2,
      h = 4.6;
    const low = drum(B, y1, () => []);
    low.forEach((put, i) => {
      // on every side of the wall one thing that will grow, in plaster
      if (!i || B.lite) return;
      const c = shade(B);
      put(
        K.plain,
        sculpt(8, 6, (a, b, q) => [a * 0.24, b * (0.34 + (i % 3) * 0.06), q * 0.08]),
        c,
        0,
        1.15,
        0,
        { rz: (i % 5) * 0.2 - 0.4 },
        soft,
      );
      put(K.plain, tube([[0, 0, 0, 0.05], [0.1, 0.45, 0.02, 0.045], [-0.05, 0.85, 0.02, 0.03]], { seg: 6, smooth: 2 }), leaves(B, i), 0, 1.4, 0.02, null, soft); // prettier-ignore
      for (const s of [-1, 1]) put(K.plain, sculpt(7, 5, (a, b, q) => [a * 0.26, b * 0.11, q * 0.04]), leaves(B, i + 1), s * 0.24, 2.1 + s * 0.1, 0.03, { rz: s * 0.5 }, soft); // prettier-ignore
    });
    B.put(K.wall, loft([{ y: h, r: 0.02 }, { y: h * 0.985, r: 0.9 }, { y: h * 0.9, r: 2.3 }, { y: h * 0.72, r: 3.67 }, { y: h * 0.45, r: 4.72 }, { y: h * 0.2, r: 5.18 }, { y: 0, r: 5.28 }], { seg: B.lite ? 16 : 30 }), pale(B), 0, y1, 0, null, { edge: 0, uv: 2.4 }); // prettier-ignore
    for (const q of seedPoints(B.lite ? 34 : 89, 5.24, h * 0.995)) {
      const put = B.face(q.x, q.z, q.a);
      put(K.plain, raw(new THREE.TorusGeometry(q.s, 0.05, 5, 12)), '#ffffff', 0, y1 + q.y, 0.0, { rx: -q.up }, flat);
      put(
        K.glass,
        raw(new THREE.CircleGeometry(q.s, 12)),
        mix(B.C.light, leaves(B, 0), 0.25),
        0,
        y1 + q.y,
        0.02,
        { rx: -q.up },
        flat,
      );
    }
    B.skin.finial(B, 0, y1 + h - 0.1, 0, 0.9);
    crown(B, 0, y1 + h, 0.3, 1.2, 1.4);
    return y1 + h + 1;
  },
  deep(B, G) {
    const { K } = B,
      cols = SEEDS;
    // ---- the cold room
    const y0 = -3.3,
      ice = mix('#cfe4ea', pale(B), 0.3);
    floor(B, G, 'cold', K.pave || K.stone, mix(B.L.stone, ice, 0.6), { along: false, uv: 2.4 });
    many(B, Object.assign(shell(B), { c: tone(ice, 0.86), inside: true, r: 5.05, y0, y1: -0.2, holes: () => [] })).forEach(
      (put, i) => {
        for (let b = 0; b < 3; b++) {
          put(K.wood, P.box(put.half * 2, 0.06, 0.42), pale(B), 0, y0 + 0.55 + b * 0.8, 0.22, null, soft);
          for (let a = 0; a < (B.lite ? 3 : 5); a++) {
            const x = ((a + 0.5) / (B.lite ? 3 : 5) - 0.5) * put.half * 1.9,
              y = y0 + 0.58 + b * 0.8,
              k = (a + b * 2 + i) % 6;
            put(K.plain, P.cyl(0.15, 0.15, 0.42, 9), k % 2 ? '#b4dce4' : '#d4ece4', x, y + 0.21, 0.24, null, soft);
            put(K.plain, P.cyl(0.155, 0.155, 0.08 + 0.045 * k, 9), cols[k], x, y + 0.06 + 0.022 * k, 0.24, null, flat);
            put(K.plain, P.cyl(0.12, 0.12, 0.06, 8), shade(B), x, y + 0.45, 0.24, null, flat);
          }
        }
      },
    );
    // in the middle, under its own glass and its own light, one that has begun
    B.put(K.stone, P.cyl(0.42, 0.5, 0.85, 14), pale(B), 0, y0 + 0.42, 0, null, soft);
    B.put(K.plain, P.cyl(0.36, 0.36, 0.1, 14), '#6a4a34', 0, y0 + 0.9, 0, null, flat);
    B.put(K.plain, tube([[0, 0, 0, 0.03], [0.05, 0.3, 0, 0.025], [0, 0.55, 0.02, 0.018]], { seg: 6, smooth: 2 }), leaves(B, 1), 0, y0 + 0.92, 0, null, soft); // prettier-ignore
    for (const s of [-1, 1])
      B.put(
        K.plain,
        sculpt(7, 5, (a, b, q) => [a * 0.17, b * 0.03, q * 0.08]),
        leaves(B, 1),
        s * 0.14,
        y0 + 1.48,
        0,
        { rz: s * 0.35 },
        soft,
      );
    B.put(K.glow, P.ball(0.1, 8, 6), '#e8ffe0', 0, y0 + 2.1, 0, null, flat);
    stick(B, K.plain, shade(B), 0, y0 + 2.15, 0, 0, 0.6, 0, 0.03);
    B.light(0, y0 + 2.0, 0);
    B.light(3.2, y0 + 2.4, 2.6);
    B.light(-3.2, y0 + 2.4, -2.6);
    flights(B, G, K.wood, mix(B.L.wood, '#e0c090', 0.45));
    G.holes.push({ box: [G.X(3), G.Z(3), G.X(6), G.Z(6)], y: 0 });
  },
  within(B, G) {
    const { K } = B,
      y1 = 3.3,
      h = 4.2,
      wood = mix(B.L.wood, '#e0c090', 0.45),
      cols = SEEDS;
    floor(B, G, 'drawers', K.wood, wood, { t: 0.2 });
    const w = walls(B, y1, () => []);
    // drawers, and drawers
    w.forEach((put, i) => {
      if (!i) return;
      const [nx, ny] = B.lite ? [5, 6] : [8, 11],
        p = put.half * 2 - 0.06;
      put(K.wood, P.box(p, 3.15, 0.3), tone(wood, 0.8), 0, 1.6, 0.13, null, { along: true, edge: 0 });
      for (let a = 0; a < nx; a++)
        for (let b = 0; b < ny; b++) {
          const x = ((a + 0.5) / nx - 0.5) * p,
            y = 0.18 + ((b + 0.5) / ny) * 2.9,
            out = (a * 7 + b * 13 + i * 5) % 41 === 0 ? 0.2 : 0;
          put(
            K.plain,
            P.box(p / nx - 0.04, 2.9 / ny - 0.04, 0.06 + out),
            (a * 3 + b * 5 + i) % 7 ? tone(wood, 1.04 + 0.1 * ((a + b) % 3)) : cols[(a + b + i) % 6],
            x,
            y,
            0.3 + out / 2,
            null,
            flat,
          );
          if (!B.lite) put(K.plain, P.box(0.035, 0.035, 0.05), '#fff8e6', x, y, 0.36 + out, null, flat);
        }
    });
    // the dome from in it: a hundred small suns
    B.put(K.wall, loft([{ y: 0, r: 5.1 }, { y: h * 0.45, r: 4.56 }, { y: h * 0.72, r: 3.54 }, { y: h * 0.9, r: 2.22 }, { y: h * 0.985, r: 0.88 }, { y: h, r: 0.02 }], { seg: 30 }), tone(pale(B), 0.7), 0, y1, 0, null, { edge: 0, uv: 2.4, double: true }); // prettier-ignore
    for (const q of seedPoints(B.lite ? 34 : 89, 5.0, h * 0.97)) B.face(q.x, q.z, q.a)(K.glow, raw(new THREE.CircleGeometry(q.s, 12)).rotateY(Math.PI), '#fff0b8', 0, y1 + q.y, -0.03, { rx: -q.up }, flat); // prettier-ignore
    // a table all round the hole, to sort them on, and in the hole the stair
    edges(
      G,
      G.at('drawers'),
      ([x0, z0, x1, z1]) => Math.hypot(x0 + x1, z0 + z1) > 2.4 && banister(B, [x0, 0, z0], [x1, 0, z1], rail(K.wood, pale(B))),
    );
    // a ladder that leans on it all
    for (const s of [-1, 1])
      stick(B, K.wood, pale(B), -3.9 + s * 0.2, 0, -2.5 - s * 0.24, -4.5 + s * 0.2, 3.2, -2.85 - s * 0.24, 0.07);
    for (let i = 1; i < 9; i++) stick(B, K.wood, pale(B), -3.9 - i * 0.067 - 0.2, i * 0.35, -2.5 - i * 0.039 + 0.24, -3.9 - i * 0.067 + 0.2, i * 0.35, -2.5 - i * 0.039 - 0.24, 0.05); // prettier-ignore
    seedLamp(B, 3.0, 2.8, 2.2, 6);
    seedLamp(B, -2.6, 3.0, 2.6, 6.2);
  },
};

/* ---------- the water house ---------- */
const lotus = (r, h) => loft([{ y: h, r: r }, { y: h * 0.72, r: r * 0.93 }, { y: h * 0.3, r: r * 0.55 }, { y: 0, r: r * 0.24 }], { seg: 20 }); // prettier-ignore
const waterhouse = {
  outside(B) {
    const y1 = 2.6;
    drum(B, y1, (i) => row(2, 1.3, { y: 0.9, w: 0.75, h: 0.75, as: 'round' }).map((w) => Object.assign(w, { u: w.c })) && [{ u: 0, y: 0.75, w: 1.2, h: 1.2, as: 'round' }].slice(i % 2)); // prettier-ignore
    B.skin.dome(B, { r: 5.25, y: y1, h: 3.9, cut: 0, bubble: 1, i: 2 });
    // and on top a drop, about to fall up
    B.put(B.K.panes, loft([{ y: 1.7, r: 0.02 }, { y: 1.2, r: 0.2 }, { y: 0.75, r: 0.5 }, { y: 0.35, r: 0.62 }, { y: 0, r: 0.4 }], { seg: 14 }), '#7ac4cc', 0, y1 + 3.8, 0, null, { edge: 0 }); // prettier-ignore
    B.put(B.K.plain, raw(new THREE.TorusGeometry(0.46, 0.09, 6, 18)).rotateX(Math.PI / 2), pale(B), 0, y1 + 3.88, 0, null, soft);
    perch(B, 3.7, y1 + 0.2, 3.7);
    return y1 + 5.8;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      r = seeded(4),
      blue = '#5ab4c0',
      rim = mix(pale(B), '#ffffff', 0.3);
    floor(B, G, 'pools', K.pave || K.stone, mix(pale(B), '#d8dcc8', 0.5), { along: false, uv: 2.4, t: 0.3 });
    walls(B, 2.5, (i) => [{ u: 0, y: 0.75, w: 1.2, h: 1.2, as: 'round' }].slice(i % 2));
    bars(B, 5.1, 3.8, 2.6, '#f4f6f0');
    // the pool, its rim, and two flat stones through it to the bowls
    disc(B, K.plain, blue, 2.8, 0.2, 0.1, 32);
    const gap = 0.3,
      n = B.lite ? 14 : 28;
    for (let i = 0; i < n; i++) {
      const a = gap + ((i + 0.5) / n) * (TAU - gap * 2);
      B.put(K.stone, P.box(((TAU - gap * 2) / n) * 3.02, 0.42, 0.36), i % 2 ? rim : tone(rim, 0.95), Math.sin(a) * 2.88, 0.21, Math.cos(a) * 2.88, { ry: a }, { uv: 2, edge: 0.4 }); // prettier-ignore
    }
    // four bowls one over the other, each running over into the next
    const x = X(4.5),
      z = Z(4.2);
    [
      [1.55, 0.55, 0.55],
      [1.12, 0.45, 1.25],
      [0.76, 0.36, 1.85],
      [0.45, 0.26, 2.35],
    ].forEach(([q, h, y], i) => {
      // prettier-ignore
      B.put(K.plain, lotus(q, h), rim, x, y, z, null, { edge: 0, double: true, ink: 0.6 });
      disc(
        { put: (k, g, c, u, v, w, t, o) => B.put(k, g, c, x + u, v, z + w, t, o) },
        K.plain,
        blue,
        q * 0.95,
        y + h * 0.86,
        0.02,
        20,
      );
      if (B.lite) return;
      const m = 5 + (i % 2);
      for (let j = 0; j < m; j++) {
        const u = (j / m) * TAU + i,
          low = i ? [0.98, 1.6, 2.15][i - 1] : 0.22;
        B.put(K.plain, tube([[Math.sin(u) * q * 0.98, y + h, Math.cos(u) * q * 0.98, 0.05], [Math.sin(u) * (q + 0.12), y + h - 0.12, Math.cos(u) * (q + 0.12), 0.06], [Math.sin(u) * (q + 0.16), low, Math.cos(u) * (q + 0.16), 0.045]], { seg: 6, smooth: 2 }), '#bfe8ec', x, 0, z, null, flat); // prettier-ignore
        B.put(K.plain, raw(new THREE.TorusGeometry(0.14, 0.012, 4, 14)).rotateX(Math.PI / 2), '#e8f8f8', x + Math.sin(u) * (q + 0.16), low + 0.01, z + Math.cos(u) * (q + 0.16), null, flat); // prettier-ignore
      }
    });
    B.put(K.plain, P.cyl(0.24, 0.42, 2.4, 10), rim, x, 1.2, z, null, soft);
    // lilies, reeds
    for (let i = 0; i < 16; i++) {
      const a = 0.5 + i * 2.4 * 0.8,
        q = 1.9 + r() * 0.6,
        [u, v] = [Math.sin(a) * q, Math.cos(a) * q];
      if (Math.abs(u) < 0.9 && v > 0) continue;
      B.put(
        K.plain,
        raw(new THREE.CircleGeometry(0.22 + r() * 0.12, 12, 0.3, 5.7)).rotateX(-Math.PI / 2),
        leaves(B, i),
        u,
        0.212 + i * 0.0005,
        v,
        { ry: r() * 6 },
        flat,
      );
      if (i % 3 === 0) B.put(K.plain, tuft(0.26, 0.2, 0.26), i % 2 ? '#f4b8c8' : '#fff4f0', u, 0.22, v, null, flat);
    }
    for (const a of [0.8, 2.3, 3.9, 5.5])
      for (let i = 0; i < (B.lite ? 3 : 9); i++) {
        // prettier-ignore
        const h = 1.0 + r() * 1.1,
        [p, q] = [Math.sin(a) * 2.35 + (r() - 0.5) * 0.7, Math.cos(a) * 2.35 + (r() - 0.5) * 0.7];
        stick(B, K.plain, leaves(B, i), p, 0.15, q, p + (r() - 0.5) * 0.3, 0.15 + h, q, 0.035);
        if (i % 3 === 0) B.put(K.plain, P.cyl(0.05, 0.05, 0.26, 7), '#7a5038', p, 0.2 + h, q, null, flat);
      }
    seedLamp(B, 3.6, 2.3, -1.8, 4.5);
    seedLamp(B, -3.6, 2.3, 1.2, 4.5);
  },
};

/* ---------- the house of butterflies ---------- */
const butterflies = {
  outside(B) {
    const y1 = 1.9;
    drum(B, y1 + 0.75, () => []);
    B.skin.dome(B, { r: 5.3, y: y1 + 0.75, h: 6.2, cut: 0, bubble: 1, i: 1 });
    B.skin.finial(B, 0, y1 + 6.9, 0, 0.7);
    // on the wall one of each, as large as a door
    [3, 9].forEach((i) => {
      const a = (i / N) * TAU;
      wingedSign(B, B.face(Math.sin(a) * 5.25, Math.cos(a) * 5.25, a), 0, 1.55, 1.0, i);
    });
    const a = B.face(0, 5.3, 0);
    wingedSign(B, a, 0, y1 + 1.35, 0.7, 1);
    crown(B, 0, y1 + 6.9, 0, 1, 1.4);
    return y1 + 7.6;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      r = seeded(14),
      L = G.at('wings'),
      petals = B.C.flowers;
    floor(B, G, 'wings', K.pave || K.stone, mix(pale(B), '#e6dcc0', 0.6), { along: false, uv: 2.4, t: 0.2 });
    walls(B, 2.5, () => []);
    bars(B, 5.1, 6.1, 2.6, '#f4f6f0');
    B.put(K.plain, P.cyl(5.05, 5.05, 0.1, 24), '#7a5c44', 0, -0.09, 0, null, flat);
    G.each(L, (x, y, l) => {
      if (l !== 'P') return;
      const mid = Math.hypot(x - 4, y - 4) < 2;
      for (let i = 0; i < (B.lite ? 1 : 3); i++) {
        const [px, pz] = [X(x + 0.5) + (r() - 0.5) * 0.8, Z(y + 0.5) + (r() - 0.5) * 0.8],
          h = (mid ? 0.6 : 1.1) + r() * (mid ? 0.4 : 1.1);
        B.put(K.plain, tuft(1.1, h, 1.1), tone(leaves(B, i), 0.9 + r() * 0.25), px, 0, pz, { ry: r() * 6 }, leafy);
        for (let j = 0; j < (B.lite ? 1 : 3); j++) B.put(K.plain, P.blob(0.1 + 0.05 * r()), petals[Math.floor(r() * petals.length)], px + (r() - 0.5) * 0.9, h * (0.6 + 0.4 * r()), pz + (r() - 0.5) * 0.9, null, flat); // prettier-ignore
      }
    });
    // the tree in the middle, that is mostly flowers
    B.put(K.wood, tube([[0, 0, 0, 0.3], [0.12, 1.4, 0.05, 0.2], [-0.1, 3.2, 0, 0.14], [0.1, 4.6, 0, 0.07]], { seg: 9, smooth: 3 }), '#a88a68', 0, 0, 0, null, soft); // prettier-ignore
    for (const [x, y, z, s] of [
      [0, 5.0, 0, 1.25],
      [1.2, 4.1, 0.5, 0.9],
      [-1.1, 4.3, 0.6, 0.95],
      [0.1, 4.0, -1.2, 0.9],
      [-0.7, 3.4, -0.7, 0.6],
    ]) {
      // prettier-ignore
      stick(B, K.wood, '#a88a68', 0, y - 1.3, 0, x, y - 0.2, z, 0.12);
      const c = mix(petals[Math.abs(Math.round(x * 3)) % petals.length], '#ffe0e8', 0.35);
      B.put(
        K.plain,
        sculpt(10, 7, (a, b, q) => [a * s, b * s * 0.72, q * s]),
        c,
        x,
        y,
        z,
        null,
        leafy,
      );
      for (let j = 0; j < (B.lite ? 0 : 14); j++) {
        const u = j * 2.4,
          v = r() * 2.4 - 1.2;
        B.put(K.plain, tuft(s * 0.7, s * 0.4, s * 0.7), j % 3 ? tone(c, 1.08) : leaves(B, 1), x + Math.sin(u) * Math.cos(v) * s, y + Math.sin(v) * s * 0.7, z + Math.cos(u) * Math.cos(v) * s, { ry: r() * 6 }, leafy); // prettier-ignore
      }
    }
    // dishes of cut fruit on tall stems, for them
    for (const [x, z] of [
      [2.0, 3.3],
      [-2.2, -3.2],
    ]) {
      // prettier-ignore
      B.put(K.plain, P.cyl(0.04, 0.09, 1.3, 7), pale(B), x, 0.65, z, null, soft);
      B.put(K.plain, P.cyl(0.32, 0.2, 0.08, 14), pale(B), x, 1.33, z, null, soft);
      for (let i = 0; i < 4; i++) B.put(K.plain, P.ball(0.1, 7, 5), ['#f0a030', '#e85a4a', '#f6d860', '#c84a7a'][i], x + Math.sin(i * 1.6) * 0.16, 1.4, z + Math.cos(i * 1.6) * 0.16, null, flat); // prettier-ignore
    }
    seedLamp(B, 3.4, 2.7, 1.8, 5.8);
    seedLamp(B, -3.2, 2.7, -1.8, 5.8);
    const fly = wandering(4.2, 0.9, 6.2);
    G.turning.push({ flock: { n: B.lite ? 14 : 44, size: 0.17, path: fly } });
  },
};
// a butterfly laid flat on a wall
function wingedSign(B, put, x, y, s, i) {
  const c = B.C.flowers;
  for (const e of [-1, 1]) {
    put(
      B.K.plain,
      sculpt(10, 5, (a, b, q) => [a * 0.52 * s, b * 0.42 * s, q * 0.05]),
      c[i % c.length],
      x + e * 0.5 * s,
      y + 0.25 * s,
      0.02,
      { rz: e * 0.5 },
      soft,
    );
    put(
      B.K.plain,
      sculpt(8, 5, (a, b, q) => [a * 0.32 * s, b * 0.36 * s, q * 0.05]),
      c[(i + 1) % c.length],
      x + e * 0.36 * s,
      y - 0.4 * s,
      0.02,
      { rz: -e * 0.4 },
      soft,
    );
    put(
      B.K.plain,
      sculpt(7, 4, (a, b, q) => [a * 0.16 * s, b * 0.16 * s, q * 0.05]),
      '#fff6e4',
      x + e * 0.62 * s,
      y + 0.3 * s,
      0.05,
      null,
      flat,
    );
  }
  put(
    B.K.plain,
    sculpt(6, 6, (a, b, q) => [a * 0.07 * s, b * 0.55 * s, q * 0.07]),
    '#4a3a34',
    x,
    y,
    0.05,
    null,
    soft,
  );
}

/* ---------- the round kitchen ---------- */
const kitLights = (i) => (i === 6 || i === 5 || i === 7 ? [] : [{ u: 0, y: 0.95, w: 1.5, h: 1.5, as: 'round' }]);
const kitchen = {
  outside(B) {
    const { K } = B,
      y1 = 2.9,
      h = 3.7,
      c = mix(pale(B), B.C.cloth[0], 0.16);
    drum(B, y1, kitLights);
    B.put(K.wall, loft([{ y: h, r: 0.9 }, { y: h * 0.93, r: 1.9 }, { y: h * 0.75, r: 3.4 }, { y: h * 0.45, r: 4.65 }, { y: h * 0.2, r: 5.16 }, { y: 0, r: 5.28 }], { seg: B.lite ? 16 : 30 }), c, 0, y1, 0, null, { edge: 0, uv: 2.4 }); // prettier-ignore
    // herbs in a ring round the roof, where the cook can get at them
    ringSlab(B, K.plain, '#7a5c44', 5.0, 4.4, y1 + h * 0.36, 0.3, 24, soft);
    for (let i = 0; i < (B.lite ? 10 : 34); i++) {
      const a = (i / (B.lite ? 10 : 34)) * TAU;
      B.put(
        K.plain,
        tuft(0.6, 0.35 + (i % 4) * 0.1, 0.6),
        leaves(B, i),
        Math.sin(a) * 4.75,
        y1 + h * 0.35,
        Math.cos(a) * 4.75,
        null,
        leafy,
      );
      if (i % 4 === 1)
        B.put(
          K.plain,
          P.blob(0.1),
          B.C.flowers[i % B.C.flowers.length],
          Math.sin(a) * 4.8,
          y1 + h * 0.36 + 0.45,
          Math.cos(a) * 4.8,
          null,
          flat,
        );
    }
    // the hole the steam goes out by, with a lid that never fits
    B.put(K.plain, raw(new THREE.TorusGeometry(0.92, 0.16, 7, 24)).rotateX(Math.PI / 2), '#ffffff', 0, y1 + h, 0, null, soft);
    B.put(K.chrome, loft([{ y: 0.62, r: 0.02 }, { y: 0.55, r: 0.4 }, { y: 0.25, r: 0.95 }, { y: 0, r: 1.1 }], { seg: 18, bottom: true }), mix('#c87a4a', B.C.metal, 0.4), 0.1, y1 + h + 0.35, 0, { rz: 0.2 }, soft); // prettier-ignore
    B.put(K.plain, P.ball(0.14, 8, 6), '#ffffff', -0.02, y1 + h + 1.05, 0, null, soft);
    B.smoke(-0.8, y1 + h + 0.6, 0);
    B.smoke(0.7, y1 + h + 0.8, 0.2);
    return y1 + h + 1.6;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      y1 = 2.8,
      h = 3.5,
      c = mix(pale(B), B.C.cloth[0], 0.12),
      wood = mix(B.L.wood, '#e8c890', 0.4),
      copper = mix('#c87a4a', B.C.metal, 0.3);
    floor(B, G, 'table', K.pave || K.stone, mix(pale(B), B.C.roof || '#c88a6a', 0.35), { along: false, uv: 1.8 });
    const w = walls(B, y1, kitLights, { c });
    B.put(K.wall, loft([{ y: 0, r: 5.1 }, { y: h * 0.45, r: 4.5 }, { y: h * 0.75, r: 3.3 }, { y: h * 0.93, r: 1.8 }, { y: h, r: 0.85 }], { seg: 30 }), c, 0, y1, 0, null, { edge: 0, uv: 2.4, double: true }); // prettier-ignore
    B.put(K.glow, raw(new THREE.CircleGeometry(0.86, 18)).rotateX(Math.PI / 2), '#fff6e0', 0, y1 + h, 0, null, flat);
    // the table
    const x = X(4.5),
      z = Z(4.5),
      R = 1.62;
    B.put(K.wood, P.cyl(R, R, 0.1, 30), wood, x, 0.76, z, null, { uv: 1.6, edge: 0.6 });
    B.put(K.wood, P.cyl(0.35, 0.75, 0.7, 12), tone(wood, 0.85), x, 0.36, z, null, soft);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.2,
        [p, q] = [x + Math.sin(a) * 1.28, z + Math.cos(a) * 1.28];
      B.put(K.plain, P.cyl(0.18, 0.13, 0.07, 12), ['#ffffff', B.C.cloth[1], '#f6ecd4'][i % 3], p, 0.845, q, null, soft);
      if (i % 3)
        disc(
          { put: (k, g, col, u, v, e, t, o) => B.put(k, g, col, p + u, v, q + e, t, o) },
          K.plain,
          i % 2 ? '#e8a040' : '#d8603a',
          0.15,
          0.885,
          0.01,
          10,
        );
      B.put(
        K.plain,
        P.cyl(0.05, 0.04, 0.14, 8),
        '#a8d4d8',
        x + Math.sin(a + 0.22) * 1.1,
        0.88,
        z + Math.cos(a + 0.22) * 1.1,
        null,
        flat,
      );
    }
    B.put(K.plain, loft([{ y: 0.42, r: 0.46 }, { y: 0.3, r: 0.44 }, { y: 0.08, r: 0.3 }, { y: 0, r: 0.2 }], { seg: 16 }), copper, x, 0.81, z, null, { edge: 0, double: true }); // prettier-ignore
    disc(
      { put: (k, g, col, u, v, e, t, o) => B.put(k, g, col, x + u, v, z + e, t, o) },
      K.plain,
      '#e07a34',
      0.42,
      1.18,
      0.02,
      14,
    );
    B.smoke(x, 1.0, z);
    // the stoves: one long curved one along the back, with a pot for every day of the week
    slabOf(B, K.wall, '#ffffff', [X(2.05), 0, Z(1.02)], [X(6.95), 0.9, Z(1.9)], { uv: 2, edge: 0 });
    slabOf(B, K.stone, shade(B), [X(2.0), 0.9, Z(1.0)], [X(7.0), 0.98, Z(1.95)], { uv: 2, edge: 0.5 });
    for (let i = 0; i < 5; i++) {
      const p = X(2.6 + i * 0.95),
        s = 0.24 + ((i * 3) % 4) * 0.045;
      if (i % 2 === 0)
        B.put(K.glow, raw(new THREE.CircleGeometry(0.2, 12, 0, Math.PI)), '#ff9a40', p, 0.3, Z(1.9) + 0.012, null, flat);
      B.put(K.plain, P.cyl(s, s * 0.9, s * 1.3, 14), i % 2 ? copper : '#4a5a64', p, 0.98 + s * 0.65, Z(1.45), null, soft);
      B.put(
        K.plain,
        P.cyl(s * 1.05, s * 1.05, 0.04, 14),
        i % 2 ? '#4a5a64' : copper,
        p,
        1.0 + s * 1.3,
        Z(1.45),
        i === 3 ? { rz: 0.2 } : null,
        soft,
      );
      if (i === 1 || i === 4) B.smoke(p, 1.4, Z(1.45));
    }
    // ladles and pans in a ring overhead, and bunches of what grows on the roof
    B.put(K.plain, raw(new THREE.TorusGeometry(2.1, 0.04, 5, 32)).rotateX(Math.PI / 2), shade(B), x, 3.1, z, null, soft);
    for (let i = 0; i < 3; i++)
      stick(B, K.plain, shade(B), x + Math.sin((i / 3) * TAU) * 2.1, 3.1, z + Math.cos((i / 3) * TAU) * 2.1, x, 5.6, z, 0.03);
    for (let i = 0; i < (B.lite ? 7 : 16); i++) {
      const a = (i / (B.lite ? 7 : 16)) * TAU,
        [p, q] = [x + Math.sin(a) * 2.1, z + Math.cos(a) * 2.1];
      if (i % 3 === 0) B.put(K.plain, tuft(0.36, -0.55, 0.36), leaves(B, i), p, 3.05, q, null, leafy);
      else stick(B, K.plain, i % 2 ? copper : '#4a5a64', p, 3.05, q, p, 2.6, q, 0.03), B.put(K.plain, P.cyl(0.17, 0.13, 0.1, 12), i % 2 ? copper : '#4a5a64', p, 2.52, q, { rx: 1.3, ry: a }, soft); // prettier-ignore
    }
    void w;
    sack(B, X(1.5), 0, Z(5.9), 0.8, '#e4d4b0', 1);
    sack(B, X(7.6), 0, Z(5.7), 0.8, '#d8c8b0', 2);
    hung(B, x, 2.35, z, 5.6, copper, 0.17);
  },
};
export { butterflies, kitchen, seedhouse, waterhouse };
