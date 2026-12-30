/* What it looks like, how they live (commission 16; the words are in content/customs.js, the days and the places in rules/customs.js): the dishes on a table, the instruments, a feast in
   the square with its lamps, its contest and what the procession carries, and the graves of each people.

     feastThings(area, at, ts, body)   the tables, stalls, lamps and all that of a feast now, or null; kept while it lasts
     DISH[id](a, x, y, z)     a dish at a point              PLAYED[people](a)   an instrument, as if its player stood at z -0.55 and looked to +z
     CONTEST[id](a, c)        what the contest needs         FLOAT[id](a, c)     what is carried, over a litter whose top is at y 0
     GRAVE[people](a, c, r)   a grave; its stone at 0 0, and it lies toward +z
   a(geometry, colour, x, y, z, { rx, ry, rz, sx, sy, sz }, opt) puts a part in place; c: the cloths of the town, as numbers. To add a people: an entry in each. */
import * as THREE from 'three';
import { R, V } from '../ctx.js';
import { kit, kitMat, P, raw } from '../kit.js';
import { store } from '../stores.js';
import { grid, sculpt, tube } from '../shape.js';
import { TOP, trestle } from '../market.js';
import { Q } from '../quality.js';

const { sin, cos, PI, max, abs } = Math,
  TAU = PI * 2,
  flat = { ink: 0, edge: 0 },
  soft = { edge: 0 };
const num = (c) => (typeof c === 'string' ? parseInt(c.slice(1), 16) : c);
const WOOD = 0x9a7446,
  DARK = 0x6a4828,
  WHITE = 0xf4eedc,
  BRASS = 0xc89a48,
  CHROME = 0xb8c4d4,
  GREEN = [0x5f9440, 0x74a94a, 0x4e8240];
// a pen that writes into kit k from a place { x, z, ry }
function pen(k, at) {
  const o = Object.assign({ x: 0, y: 0, z: 0, ry: 0 }, at),
    C = cos(o.ry),
    S = sin(o.ry);
  return (g, col, x, y, z, m, opt) =>
    k.add(g, col, Object.assign({}, m, { x: o.x + x * C + z * S, y: o.y + y, z: o.z - x * S + z * C, ry: o.ry + ((m && m.ry) || 0) }), opt); // prettier-ignore
}
const ball = (r, n) => P.ball(r, n || 9, Math.max(4, (n || 9) - 3));
const ring = (r, w, n) => raw(new THREE.TorusGeometry(r, w, 5, n || 14));
const turnShape = (pts, n) => raw(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n || 14)); // prettier-ignore
const many = (n, fn) => { for (let i = 0; i < n; i++) fn(i, (i / n) * TAU); }; // prettier-ignore
const plate = (a, x, y, z, r, c) => a(P.cyl(r, r * 0.7, 0.03, 14), c || WHITE, x, y + 0.015, z, null, flat);
const bowl = (a, x, y, z, r, c, inside) => (
  a(P.cyl(r, r * 0.55, r * 0.75, 14), c, x, y + r * 0.375, z, null, soft), a(P.cyl(r * 0.9, r * 0.9, 0.012, 14), inside, x, y + r * 0.76, z, null, flat)
); // prettier-ignore

/* ---------- food ---------- */
const DISH = {
  pie: (a, x, y, z) => (
    a(P.cyl(0.2, 0.17, 0.09, 16), 0xd8a860, x, y + 0.045, z, null, soft),
    many(8, (i, t) => a(P.box(0.012, 0.012, 0.19), 0x9a6a34, x + sin(t) * 0.095, y + 0.094, z + cos(t) * 0.095, { ry: t }, flat))
  ),
  waffle: (a, x, y, z) => (
    plate(a, x, y, z, 0.2),
    many(5, (i) => a(P.box(0.2, 0.03, 0.2), i % 2 ? 0xd89a48 : 0xc88838, x, y + 0.05 + i * 0.034, z, null, soft)),
    [-0.05, 0.05].forEach((d) => (a(P.box(0.2, 0.008, 0.012), 0xa86a28, x, y + 0.206, z + d, null, flat), a(P.box(0.012, 0.008, 0.2), 0xa86a28, x + d, y + 0.206, z, null, flat))) // prettier-ignore
  ),
  soup: (a, x, y, z) => (
    bowl(a, x, y, z, 0.17, 0x4a6a9a, 0x8a9a48), a(P.cyl(0.012, 0.012, 0.26, 5), WOOD, x + 0.02, y + 0.22, z, { rz: 0.06 }, flat)
  ),
  cakes: (a, x, y, z) => (
    many(4, (i) =>
      a(P.cyl(0.13, 0.13, 0.018, 12), i % 2 ? 0xe8d09a : 0xd8b878, x - 0.1 + i * 0.01, y + 0.012 + i * 0.019, z, null, flat),
    ),
    bowl(a, x + 0.14, y, z - 0.08, 0.09, 0x3a3430, 0x8a3a28),
    bowl(a, x + 0.14, y, z + 0.12, 0.06, 0x3a3430, 0x5a9a3a)
  ),
  pods: (a, x, y, z) => many(5, (i) => (a(P.box(0.09, 0.055, 0.2), GREEN[i % 3], x - 0.14 + (i % 3) * 0.13 + (i > 2 ? 0.06 : 0), y + (i > 2 ? 0.085 : 0.03), z, { ry: (i % 2) * 0.3 }, soft), a(P.box(0.095, 0.06, 0.015), 0xd8c478, x - 0.14 + (i % 3) * 0.13 + (i > 2 ? 0.06 : 0), y + (i > 2 ? 0.086 : 0.031), z, { ry: (i % 2) * 0.3 }, flat))), // prettier-ignore
  cacao: (a, x, y, z) => (
    a(turnShape([[0.05, 0], [0.12, 0.08], [0.1, 0.2], [0.06, 0.26], [0.08, 0.32]]), 0xb0583a, x - 0.08, y, z, null, soft),
    [0.1, 0.2].forEach((d, i) => (a(P.cyl(0.05, 0.035, 0.12, 10), 0x4a3428, x + d, y + 0.06, z + (i ? 0.1 : -0.06), null, soft), a(ball(0.05, 8), 0xe8d8c0, x + d, y + 0.12, z + (i ? 0.1 : -0.06), { sy: 0.6 }, flat))) // prettier-ignore
  ),
  pot: (a, x, y, z) => (
    bowl(a, x, y, z, 0.2, 0xd8dce4, 0xc8482a),
    many(6, (i, t) => a(ball(0.03, 6), i % 2 ? 0x6aa040 : 0xe8a040, x + sin(t) * 0.1, y + 0.16, z + cos(t) * 0.1, null, flat))
  ),
  plantain: (a, x, y, z) => (
    plate(a, x, y, z, 0.2, 0x8a5ac0),
    many(8, (i, t) => a(P.cyl(0.05, 0.05, 0.022, 12), i % 2 ? 0xf0b838 : 0xe09a28, x + sin(t) * (i % 2 ? 0.12 : 0.06), y + 0.045 + (i % 2) * 0.01, z + cos(t) * (i % 2 ? 0.12 : 0.06), { rx: 0.25 }, soft)) // prettier-ignore
  ),
  stew: (a, x, y, z) => (
    a(P.cyl(0.19, 0.17, 0.2, 16), 0x2e2a3a, x, y + 0.1, z, null, soft),
    a(P.cyl(0.175, 0.175, 0.012, 16), 0xb0703a, x, y + 0.202, z, null, flat),
    [-1, 1].forEach((d) => a(P.box(0.06, 0.025, 0.08), 0x2e2a3a, x + d * 0.22, y + 0.16, z, null, flat))
  ),
  leaves: (a, x, y, z) => (
    bowl(a, x, y, z, 0.2, 0xdff0ea, 0x4e8240),
    many(11, (i, t) => a(P.cone(0.05, 0.16, 4), [0x5f9440, 0x9ac04a, 0x7a4a6a, 0x3a7a5a][i % 4], x + sin(t) * 0.12, y + 0.18, z + cos(t) * 0.12, { rx: cos(t) * 0.7, rz: -sin(t) * 0.7, sz: 0.3 }, flat)) // prettier-ignore
  ),
  fig: (a, x, y, z) => many(3, (i, t) => (plate(a, x + sin(t) * 0.12, y, z + cos(t) * 0.12, 0.085, 0xeaf4f0), a(turnShape([[0, 0], [0.05, 0.02], [0.055, 0.05], [0.015, 0.1], [0, 0.11]], 10), 0x6a3a6a, x + sin(t) * 0.12, y + 0.03, z + cos(t) * 0.12, null, soft))), // prettier-ignore
  broth: (a, x, y, z) => (
    bowl(a, x, y, z, 0.17, 0xe8f2f0, 0xb8dcd0),
    many(6, (i, t) => a(ball(0.035, 7), 0xf0a0b8, x + sin(t) * 0.045, y + 0.135, z + cos(t) * 0.045, { sy: 0.4 }, flat)),
    a(ball(0.022, 6), 0xf0d048, x, y + 0.15, z, null, flat)
  ),
  rice: (a, x, y, z) => (
    a(P.cyl(0.3, 0.26, 0.05, 20), 0x3a3634, x, y + 0.025, z, null, soft),
    a(P.cyl(0.275, 0.275, 0.012, 20), 0xf0c030, x, y + 0.054, z, null, flat),
    many(9, (i, t) => a(ball(0.028, 6), [0xd8402a, 0x5a9a3a, 0xf4e8d0][i % 3], x + sin(t * 2) * 0.17, y + 0.062, z + cos(t * 2) * (0.1 + (i % 2) * 0.1), { sy: 0.6 }, flat)) // prettier-ignore
  ),
  fish: (a, x, y, z) => (
    a(P.box(0.5, 0.025, 0.24), WOOD, x, y + 0.012, z, null, soft),
    a(
      sculpt(12, 7, (p, q, s) => [p * 0.2, max(0, q) * 0.1, s * 0.085 * (1 - p * 0.25)]),
      0xf4f0e8,
      x - 0.02,
      y + 0.025,
      z,
      null,
      soft,
    ),
    a(P.cone(0.07, 0.1, 3), 0x8aa0b0, x + 0.21, y + 0.05, z, { rz: PI / 2, sz: 0.4 }, flat)
  ),
  snail: (a, x, y, z) => (
    plate(a, x, y, z, 0.2),
    a(tube(Array.from({ length: 22 }, (_, i) => [sin(i * 0.75) * (0.165 - i * 0.0068), 0.05 + i * 0.0045, cos(i * 0.75) * (0.165 - i * 0.0068), 0.032]), { seg: 6, smooth: 1 }), 0xd89a50, x, y + 0.01, z, null, soft) // prettier-ignore
  ),
  odds: (a, x, y, z) => (
    a(P.cyl(0.18, 0.2, 0.17, 9), 0x7a7470, x, y + 0.085, z, { rz: 0.05 }, soft),
    a(P.cyl(0.165, 0.165, 0.012, 9), 0x9a6238, x, y + 0.175, z, { rz: 0.05 }, flat),
    [0xe8e0d0, 0xd87838, 0x6a9a3a, 0xc84a5a].forEach((c, i) => a(ball(0.04, 6), c, x + sin(i * 1.9) * 0.09, y + 0.185, z + cos(i * 1.9) * 0.09, null, flat)) // prettier-ignore
  ),
  tin: (a, x, y, z) => (
    a(P.box(0.42, 0.02, 0.26), 0x8a9098, x, y + 0.01, z, null, soft),
    a(P.cyl(0.07, 0.07, 0.07, 5), 0xecd8b0, x - 0.13, y + 0.055, z, null, soft),
    a(P.box(0.12, 0.07, 0.07), 0xe4c898, x + 0.02, y + 0.055, z + 0.05, { ry: 0.5 }, soft),
    a(P.cyl(0.065, 0.065, 0.07, 3), 0xecd8b0, x + 0.14, y + 0.055, z - 0.03, null, soft)
  ),
  toast: (a, x, y, z) => (
    a(raw(ring(0.17, 0.018, 16)).rotateX(PI / 2), DARK, x, y + 0.03, z, null, flat),
    many(5, (i, t) => a(P.box(0.11, 0.028, 0.1), i % 2 ? 0xc88a48 : 0xb87434, x + sin(t) * 0.12, y + 0.055, z + cos(t) * 0.12, { ry: t }, soft)) // prettier-ignore
  ),
};
const cup = (a, x, y, z, c) => a(P.cyl(0.042, 0.034, 0.1, 9), c, x, y + 0.05, z, null, soft);

/* ---------- instruments ---------- */
const PLAYED = {
  // a box with pipes, turned by a handle
  burghers(a, c) {
    a(P.box(0.95, 0.62, 0.5), c[0], 0, 0.86, 0);
    a(P.box(1.05, 0.06, 0.58), BRASS, 0, 1.19, 0, null, soft);
    for (let i = 0; i < 9; i++) a(P.cyl(0.04, 0.04, 0.3 + abs(i - 4) * 0.07, 8), i % 2 ? BRASS : WHITE, -0.4 + i * 0.1, 1.36 + abs(i - 4) * 0.035, 0.05, null, soft); // prettier-ignore
    for (const s of [-1, 1]) a(raw(ring(0.26, 0.035, 16)).rotateY(PI / 2), DARK, s * 0.52, 0.28, 0, null, soft), a(P.cyl(0.05, 0.05, 0.06, 8), BRASS, s * 0.52, 0.28, 0, { rz: PI / 2 }, flat); // prettier-ignore
    a(P.box(0.9, 0.08, 0.42), DARK, 0, 0.5, 0, null, soft);
    a(P.cyl(0.02, 0.02, 0.3, 6), BRASS, 0.42, 0.95, -0.32, { rx: PI / 2 }, flat);
    a(P.cyl(0.03, 0.03, 0.16, 6), WOOD, 0.42, 1.06, -0.45, { rx: PI / 2 }, flat);
  },
  // two logs, hollowed, on a trestle, with carved ends
  daykeepers(a, c) {
    [-0.36, 0.36].forEach((x, i) => {
      a(raw(P.cyl(0.2 - i * 0.04, 0.2 - i * 0.04, 0.95, 14)).rotateX(PI / 2), 0x8a4a2a, x, 0.92, 0);
      a(P.box(0.05, 0.012, 0.5), 0x2e1c14, x, 1.12 - i * 0.04, 0, null, flat);
      for (const z of [-0.42, 0.42]) a(raw(ring(0.2 - i * 0.04, 0.025, 14)), c[i], x, 0.92, z, null, flat);
      for (const z of [-0.32, 0.32]) for (const s of [-1, 1]) a(P.box(0.06, 0.8, 0.06), DARK, x + s * 0.12, 0.4, z, { rz: s * 0.14 }, soft); // prettier-ignore
    });
    many(6, (i) => a(P.cone(0.035, 0.3, 4), c[i % c.length], -0.62 - (i % 2) * 0.03, 1.12, -0.1 + i * 0.07, { rz: 0.5, rx: (i - 2.5) * 0.12 }, flat)); // prettier-ignore
  },
  // keys in two rows on a bright stand, and a round loudspeaker
  afronauts(a, c) {
    a(P.box(1.3, 0.12, 0.42), 0x3a2a5a, 0, 0.98, 0);
    a(P.box(1.3, 0.1, 0.26), 0x3a2a5a, 0, 1.16, 0.12, null, soft);
    for (const [y, z] of [[1.045, -0.12], [1.215, 0.1]]) for (let i = 0; i < 14; i++) a(P.box(0.075, 0.02, 0.17), i % 5 === 2 ? c[i % c.length] : WHITE, -0.56 + i * 0.086, y, z, null, flat); // prettier-ignore
    a(P.cyl(0.05, 0.05, 0.9, 10), CHROME, 0, 0.47, 0.05, null, { gloss: 1 });
    a(P.cyl(0.34, 0.4, 0.05, 18), CHROME, 0, 0.03, 0.05, null, soft);
    a(raw(P.cyl(0.42, 0.42, 0.3, 20)).rotateX(PI / 2), 0xe8e4f0, 0.05, 0.5, 0.62);
    a(raw(P.cyl(0.34, 0.2, 0.05, 20)).rotateX(PI / 2), 0x2a2238, 0.05, 0.5, 0.78, null, flat);
    a(ball(0.12), 0xf0b838, 0.05, 0.5, 0.78, null, flat);
  },
  // glass bowls by size, with water in them
  domes(a, c) {
    a(P.box(1.5, 0.05, 0.5), 0xe0ece8, 0, 0.86, 0);
    for (const x of [-0.6, 0.6]) a(P.cyl(0.05, 0.12, 0.85, 10), 0xc8dcd4, x, 0.43, 0, null, soft);
    for (let i = 0; i < 7; i++) {
      const r = 0.13 - i * 0.012,
        x = -0.6 + i * 0.195;
      bowl(a, x, 0.885, i % 2 ? 0.09 : -0.08, r, [0xa8dcd0, 0xc8e8f0, 0xe8d8f0][i % 3], 0x6ab8c8);
      a(raw(ring(r, 0.01, 14)).rotateX(PI / 2), WHITE, x, 0.885 + r * 0.76, i % 2 ? 0.09 : -0.08, null, flat);
    }
    many(4, (i) => a(P.cone(0.05, 0.24, 4), GREEN[i % 3], 0.66 + sin(i * 1.6) * 0.04, 1.0, cos(i * 1.6) * 0.05, { rz: sin(i * 1.6) * 0.5, sz: 0.4 }, flat)); // prettier-ignore
  },
  // a harp with no straight line in it
  curves(a, c) {
    const post = (l, col, w) =>
      a(
        tube(
          l.map((p) => [...p, w]),
          { seg: 7, smooth: 4 },
        ),
        col,
        0,
        0,
        0,
        null,
        soft,
      );
    post(
      [
        [-0.1, 0.05, 0],
        [-0.62, 0.5, 0],
        [-0.5, 1.1, 0],
        [-0.72, 1.75, 0],
        [-0.3, 2.05, 0],
      ],
      c[0],
      0.07,
    );
    post(
      [
        [-0.3, 2.05, 0],
        [0.1, 1.75, 0],
        [0.4, 1.95, 0],
        [0.62, 1.6, 0],
      ],
      c[1],
      0.055,
    );
    post(
      [
        [-0.1, 0.05, 0],
        [0.45, 0.3, 0],
        [0.4, 0.9, 0],
        [0.62, 1.6, 0],
      ],
      c[2 % c.length],
      0.085,
    );
    for (let i = 0; i < 9; i++) {
      const x = -0.36 + i * 0.095,
        top = 1.86 + sin(i * 0.9) * 0.08,
        low = 0.42 + i * 0.04;
      a(P.cyl(0.006, 0.006, top - low, 4), 0xf4e8c0, x, (top + low) / 2, 0, { rz: -0.06 }, flat);
    }
    many(7, (i) => a(ball(0.05, 6), c[i % c.length], -0.62 + sin(i * 2) * 0.05, 0.45 + i * 0.2, 0.06, { sz: 0.5 }, flat));
  },
  // a frame of odd wood hung with pans, pipes and half a gate
  finders(a, c) {
    for (const x of [-0.8, 0.8]) a(P.box(0.08, 1.95, 0.08), x < 0 ? WOOD : 0x6a7a8a, x, 0.97, 0.1, { rz: x * 0.04 }, soft), a(P.box(0.08, 0.06, 0.7), DARK, x, 0.03, 0.1, null, soft); // prettier-ignore
    a(P.box(1.8, 0.07, 0.07), DARK, 0, 1.92, 0.1, { rz: 0.03 }, soft);
    for (let i = 0; i < 6; i++) {
      const r = 0.19 - i * 0.018,
        x = -0.62 + i * 0.25,
        y = 1.42 - (i % 2) * 0.3;
      a(P.cyl(0.006, 0.006, 1.9 - y - r, 4), 0x4a4440, x, (1.9 + y + r) / 2, 0.1, null, flat);
      a(raw(P.cyl(r, r * 0.86, 0.06, 14)).rotateX(PI / 2), [0xb87a48, 0x8a9098, 0x5a5a62][i % 3], x, y, 0.1);
      a(P.box(0.03, 0.2, 0.02), 0x4a4440, x + r * 0.7, y + r + 0.05, 0.1, { rz: -0.6 }, flat);
    }
    for (let i = 0; i < 4; i++) a(P.cyl(0.028, 0.028, 0.75, 7), 0x9ab0b8, -0.3 + i * 0.13, 0.62, 0.02, { rz: 0.05 }, soft);
    a(P.box(0.62, 0.05, 0.05), 0x7a4a3a, -0.1, 1.02, 0.02, null, soft);
  },
};

/* ---------- lamps: how each people hangs them ----------
   sag of the lines, and one lamp: (a, i, c) around 0 0 0, its string above; what it is made of glows by itself (lit, below) */
const LAMP = {
  burghers: { sag: 0.12, at: (l, i) => (l(P.box(0.2, 0.28, 0.2), 0xffd890, 0, -0.22, 0), l(P.box(0.24, 0.04, 0.24), 0x3a3440, 0, -0.06, 0, 1), l(P.box(0.24, 0.04, 0.24), 0x3a3440, 0, -0.38, 0, 1)) }, // prettier-ignore
  daykeepers: { sag: 0.8, at: (l, i, c) => (l(ball(0.12), 0xffc060, 0, -0.16, 0), many(5, (j, t) => l(ball(0.07, 6), [0xf09a28, 0xd84a5a, 0xf6eede][i % 3], sin(t) * 0.13, -0.03, cos(t) * 0.13, 1))) }, // prettier-ignore
  afronauts: { sag: 0.45, at: (l, i) => (l(P.cyl(0.24, 0.24, 0.04, 16), [0xc89aff, 0xffc860, 0x80e8e0][i % 3], 0, -0.26, 0, 0, { rx: PI / 2 }), l(ring(0.25, 0.025, 16), 0xe0e4f0, 0, -0.26, 0, 1)) }, // prettier-ignore
  domes: { sag: 0.6, at: (l, i) => (l(ball(0.12), i % 3 ? 0xa8f0a0 : 0xd8f8c0, 0, -0.18, 0), l(P.cyl(0.07, 0.07, 0.05, 9), 0x5a8a7a, 0, -0.05, 0, 1)) }, // prettier-ignore
  curves: { sag: 0.95, at: (l, i, c) => l(turnShape([[0, -0.42], [0.11, -0.28], [0.13, -0.18], [0.05, -0.06], [0, 0]], 10), [0xff9a70, 0xffd060, 0x80d8e8, 0xf0a0d0][i % 4], 0, 0, 0) }, // prettier-ignore
  finders: { sag: 0.7, at: (l, i) => i % 3 === 0 ? (l(ball(0.13), 0xffd080, 0, -0.2, 0), l(P.cone(0.07, 0.12, 8), 0x7a7470, 0.15, -0.18, 0, 1, { rz: -1.2 })) : i % 3 === 1 ? l(P.box(0.14, 0.24, 0.1), 0xffb860, 0, -0.18, 0) : (l(P.cyl(0.06, 0.09, 0.2, 9), 0xe0f0b0, 0, -0.16, 0), l(P.cyl(0.03, 0.03, 0.08, 6), 0x4a7a6a, 0, -0.03, 0, 1)) }, // prettier-ignore
};

/* ---------- what is carried ---------- */
const FLOAT = {
  broom(a, c) {
    a(P.cyl(0.07, 0.07, 2.4, 9), WOOD, 0, 1.5, 0);
    many(16, (i, t) => a(P.cone(0.09, 0.95, 5), i % 2 ? 0xd8b868 : 0xc8a050, sin(t) * 0.22, 0.42, cos(t) * 0.22, { rx: cos(t) * 0.3 + PI, rz: -sin(t) * 0.3 }, flat)); // prettier-ignore
    a(P.cyl(0.24, 0.28, 0.14, 14), c[0], 0, 0.86, 0, null, soft);
    a(raw(ring(0.12, 0.04, 12)), c[1], 0, 2.62, 0.08, null, soft);
  },
  cupboard(a, c) {
    a(P.box(1.2, 1.55, 0.6), 0x8a5a34, 0, 0.92, 0);
    a(P.box(1.34, 0.12, 0.7), DARK, 0, 1.74, 0, null, soft);
    a(P.prism(1.2, 0.3, 0.6), 0x8a5a34, 0, 1.8, 0, null, soft);
    for (const s of [-1, 1]) for (const z of [-1, 1]) a(P.box(0.5, 1.25, 0.03), c[0], s * 0.28, 0.95, z * 0.305, null, soft), a(ball(0.035, 6), BRASS, s * 0.06, 0.95, z * 0.34, null, flat); // prettier-ignore
    for (const x of [-0.4, 0.4])
      a(
        turnShape([
          [0.05, 0],
          [0.12, 0.1],
          [0.08, 0.22],
          [0.1, 0.26],
        ]),
        c[1],
        x,
        1.8,
        0.2,
        null,
        soft,
      );
  },
  // the day itself: a wooden face with rays
  sun(a, c) {
    a(raw(P.cyl(0.62, 0.62, 0.16, 26)).rotateX(PI / 2), 0xf0b030, 0, 1.15, 0);
    many(14, (i, t) => a(P.cone(0.13, 0.42, 4), i % 2 ? c[0] : 0xe8783a, sin(t) * 0.8, 1.15 + cos(t) * 0.8, 0, { rz: -t, sz: 0.4 }, soft)); // prettier-ignore
    for (const z of [-1, 1]) {
      for (const s of [-1, 1]) a(P.box(0.16, 0.05, 0.03), 0x5a2a1a, s * 0.2, 1.27, z * 0.09, { rz: -s * 0.12 }, flat), a(ball(0.09, 7), 0xe8783a, s * 0.34, 1.04, z * 0.09, { sz: 0.3 }, flat); // prettier-ignore
      a(P.box(0.07, 0.24, 0.05), 0xd89020, 0, 1.13, z * 0.1, null, flat);
      a(tube([[-0.17, 0.92, z * 0.1, 0.022], [0, 0.86, z * 0.1, 0.028], [0.17, 0.92, z * 0.1, 0.022]], { seg: 5, smooth: 4 }), 0x5a2a1a, 0, 0, 0, null, flat); // prettier-ignore
    }
    a(P.box(0.9, 0.3, 0.5), c[1 % c.length], 0, 0.2, 0, null, soft);
  },
  ball(a, c) {
    a(ball(0.46, 12), 0x8a6a48, 0, 0.72, 0, null, soft);
    many(34, (i) => {
      const y = 1 - (i + 0.5) / 17,
        r = Math.sqrt(1 - y * y);
      a(
        ball(0.11, 6),
        [0xf09a28, 0xf4c838, 0xd84a5a, 0xf6eede][i % 4],
        sin(i * 2.4) * r * 0.46,
        0.72 + y * 0.46,
        cos(i * 2.4) * r * 0.46,
        null,
        flat,
      );
    });
    a(P.cyl(0.6, 0.6, 0.16, 18), c[0], 0, 0.16, 0, null, soft);
    a(P.cyl(0.36, 0.36, 0.03, 16), 0xd8b868, 0, 1.22, 0, null, soft);
    a(P.cyl(0.17, 0.2, 0.2, 14), 0xd8b868, 0, 1.32, 0, null, soft);
  },
  ship(a, c) {
    a(
      sculpt(20, 10, (x, y, z) => [x * 0.95, y * 0.2, z * 0.72]),
      CHROME,
      0,
      0.62,
      0,
      null,
      { gloss: 1 },
    );
    a(
      sculpt(16, 8, (x, y, z) => [x * 0.42, max(0, y) * 0.42, z * 0.36]),
      0x9ad8f0,
      0,
      0.74,
      0,
      null,
      { gloss: 1, edge: 0 },
    );
    many(10, (i, t) => a(ball(0.055, 6), [0xffc860, 0xc89aff, 0x80e8e0][i % 3], sin(t) * 0.84, 0.6, cos(t) * 0.63, null, flat));
    for (const s of [-1, 1]) a(P.cone(0.1, 0.6, 4), c[0], -0.75, 0.92, s * 0.3, { rz: 0.5, sz: 0.3 }, soft);
    many(3, (i, t) => a(P.cyl(0.03, 0.03, 0.5, 6), CHROME, sin(t) * 0.5, 0.25, cos(t) * 0.4, null, flat));
  },
  // the great drum on its side, and who is asleep on it, under a blanket
  drum(a, c) {
    a(raw(P.cyl(0.52, 0.52, 1.3, 20)).rotateZ(PI / 2), 0x5a3a7a, 0, 0.6, 0);
    for (const s of [-1, 1]) a(raw(P.cyl(0.55, 0.55, 0.07, 20)).rotateZ(PI / 2), CHROME, s * 0.64, 0.6, 0, null, soft), a(raw(P.cyl(0.5, 0.5, 0.02, 20)).rotateZ(PI / 2), WHITE, s * 0.68, 0.6, 0, null, flat); // prettier-ignore
    a(
      sculpt(14, 8, (x, y, z) => [x * 0.62, max(-0.3, y) * 0.22, z * 0.3]),
      c[0],
      -0.12,
      1.16,
      0,
      null,
      soft,
    );
    a(ball(0.15, 10), 0x6a4430, 0.6, 1.2, 0, null, soft);
    a(ball(0.17, 9), 0x2a2020, 0.66, 1.24, 0, { sx: 0.8 }, soft);
    for (const z of [-0.4, 0.4]) a(P.box(1.2, 0.2, 0.14), WOOD, 0, 0.1, z, null, soft);
  },
  tree(a, c) {
    a(P.cyl(0.48, 0.38, 0.5, 14), WOOD, 0, 0.25, 0);
    a(raw(ring(0.46, 0.03, 16)).rotateX(PI / 2), BRASS, 0, 0.36, 0, null, flat);
    a(
      tube(
        [
          [0, 0.4, 0, 0.08],
          [0.06, 0.8, 0.02, 0.065],
          [-0.04, 1.2, 0, 0.05],
        ],
        { seg: 6, smooth: 3 },
      ),
      0x7a5a3c,
      0,
      0,
      0,
      null,
      soft,
    );
    [[0, 1.62, 0, 0.44], [0.34, 1.34, 0.08, 0.32], [-0.32, 1.38, -0.1, 0.34], [0.04, 1.36, 0.34, 0.3]].forEach(([x, y, z, r], i) => a(sculpt(10, 7, (p, q, s) => { const k = 1 + 0.12 * sin(p * 6 + i) + 0.1 * sin(q * 7 + s * 5); return [p * r * k, q * r * 0.8 * k, s * r * k]; }), GREEN[i % 3], x, y, z, null, soft)); // prettier-ignore
    many(8, (i, t) => a(ball(0.055, 6), 0xe8a838, sin(t) * 0.44, 1.4 + (i % 3) * 0.12, cos(t) * 0.42, null, flat));
  },
  seed(a, c) {
    a(P.box(0.95, 1.2, 0.55), 0xd8c09a, 0, 0.66, 0, null, soft);
    for (let i = 0; i < 8; i++) a(P.cone(0.075, 0.12, 4), 0xc8ae84, -0.42 + i * 0.12, 1.3, 0, { sz: 0.6 }, flat);
    a(
      tube(
        [
          [-0.1, 1.24, 0, 0.02],
          [-0.02, 1.62, 0.04, 0.026],
          [0.16, 1.8, 0, 0.016],
        ],
        { seg: 5, smooth: 3 },
      ),
      GREEN[1],
      0,
      0,
      0,
      null,
      flat,
    );
    for (const s of [-1, 1]) a(ball(0.13, 7), GREEN[1], 0.16 + s * 0.12, 1.82, 0, { sy: 0.35, rz: s * 0.5 }, flat);
    for (const z of [-1, 1]) a(raw(ring(0.17, 0.02, 14)), 0x6a8a6a, 0, 0.72, z * 0.28, null, flat);
  },
  // plates from nose to tail
  lizard(a, c) {
    const at = (t) => [-1.05 + t * 2.1, 0.5 + 0.12 * sin(t * 7), 0.24 * sin(t * 6.3)];
    for (let i = 0; i < 15; i++) {
      const t = i / 14,
        r = 0.1 + 0.26 * sin(Math.min(1, t * 1.25) * PI) ** 0.7 * (t < 0.85 ? 1 : 0.8),
        [x, y, z] = at(t);
      a(ball(r, 9), c[i % c.length], x, y, z, { sx: 0.7 }, soft);
      a(P.cone(0.07, 0.2, 4), i % 2 ? WHITE : 0xf0c040, x, y + r, z, { sz: 0.5 }, flat);
    }
    a(
      sculpt(12, 8, (x, y, z) => [x * 0.3, y * 0.17, z * 0.22]),
      c[1],
      1.16,
      0.56,
      0,
      null,
      soft,
    );
    for (const s of [-1, 1]) {
      a(ball(0.08, 7), WHITE, 1.18, 0.74, s * 0.13, null, soft), a(ball(0.04, 6), 0x1a1a22, 1.23, 0.76, s * 0.16, null, flat);
      for (const x of [-0.45, 0.45]) a(tube([[x, 0.4, s * 0.2, 0.07], [x + 0.1, 0.3, s * 0.48, 0.055], [x + 0.2, 0.06, s * 0.5, 0.05]], { seg: 6, smooth: 3 }), c[2 % c.length], 0, 0, 0, null, soft); // prettier-ignore
    }
  },
  // this year's idea of it, in sugar
  spire(a, c) {
    a(P.cyl(0.6, 0.6, 0.12, 20), 0xc89a68, 0, 0.1, 0, null, soft);
    for (const [x, z, h, i] of [
      [0, 0, 2.0, 0],
      [0.34, 0.12, 1.25, 1],
      [-0.32, 0.16, 1.45, 2],
      [0.02, -0.34, 1.1, 3],
    ]) {
      const w = (t) => 0.24 * (1 - t) ** 0.7 * (1 + 0.16 * sin(t * 22));
      a(turnShape(Array.from({ length: 12 }, (_, j) => [max(0.012, w(j / 11)), (j / 11) * h]), 12), [WHITE, 0xf6d8d8, 0xe8f0d8, 0xf8ecc0][i], x, 0.15, z, null, soft); // prettier-ignore
      a(ball(0.08, 7), c[i % c.length], x, 0.17 + h, z, null, flat);
      many(6, (j) => a(ball(0.035, 5), c[(i + j) % c.length], x + sin(j * 2.4) * (w(j / 7) + 0.005), 0.2 + (j / 7) * h, z + cos(j * 2.4) * (w(j / 7) + 0.005), null, flat)); // prettier-ignore
    }
  },
  kettle(a, c) {
    a(
      turnShape(
        [
          [0, 0.06],
          [0.6, 0.08],
          [0.74, 0.35],
          [0.66, 0.8],
          [0.36, 1.06],
          [0.3, 1.1],
        ],
        22,
      ),
      0x8a9098,
      0,
      0,
      0,
      null,
      { gloss: 0.6 },
    );
    a(P.cyl(0.32, 0.36, 0.08, 18), 0x6a7078, 0, 1.12, 0, null, soft);
    a(ball(0.09, 8), c[0], 0, 1.24, 0, null, soft);
    a(
      tube(
        [
          [0.62, 0.45, 0, 0.13],
          [0.95, 0.62, 0, 0.1],
          [1.08, 1.0, 0, 0.075],
        ],
        { seg: 9, smooth: 4 },
      ),
      0x8a9098,
      0,
      0,
      0,
      null,
      soft,
    );
    a(tube([[-0.5, 0.95, 0, 0.05], [-0.42, 1.55, 0, 0.055], [0.42, 1.55, 0, 0.055], [0.5, 0.95, 0, 0.05]], { seg: 7, smooth: 4 }), DARK, 0, 0, 0, null, soft); // prettier-ignore
    a(P.box(0.34, 0.3, 0.03), 0xb87a48, -0.2, 0.5, 0.7, { ry: -0.25, rz: 0.1 }, soft); // where it has been mended
  },
  wheel(a, c) {
    a(raw(ring(0.85, 0.09, 24)), DARK, 0, 1.0, 0, null, soft);
    a(raw(ring(0.92, 0.03, 24)), 0x7a7a82, 0, 1.0, 0, null, flat);
    many(10, (i, t) =>
      a(P.box(0.06, 0.8, 0.06), i % 3 ? WOOD : c[i % c.length], sin(t) * 0.42, 1.0 + cos(t) * 0.42, 0, { rz: -t }, soft),
    );
    a(raw(P.cyl(0.15, 0.15, 0.3, 12)).rotateX(PI / 2), 0x7a7a82, 0, 1.0, 0, null, soft);
    many(12, (i, t) =>
      a(ball(0.06, 6), [0xf0c040, 0xe87a5a, 0xf6eede][i % 3], sin(t) * 0.86, 1.0 + cos(t) * 0.86, 0.1, null, flat),
    );
  },
};
// two poles on four shoulders, and the boards between them
function litter(a, c) {
  for (const z of [-0.61, 0.61]) a(raw(P.cyl(0.045, 0.045, 2.5, 8)).rotateZ(PI / 2), WOOD, 0, 0, z, null, soft);
  a(P.box(1.7, 0.06, 1.24), 0xb08a5c, 0, 0.05, 0, null, soft);
  for (const z of [-1, 1]) for (let i = 0; i < 7; i++) a(P.cone(0.13, 0.2, 4), c[i % c.length], -0.72 + i * 0.24, -0.1, z * 0.63, { rx: PI, sz: 0.12 }, flat); // prettier-ignore
}

/* ---------- the contests ---------- */
const bucket = (a, x, z, c) => (a(P.cyl(0.2, 0.15, 0.32, 12), c || WOOD, x, 0.16, z, null, soft), a(P.cyl(0.18, 0.18, 0.012, 12), 0xc8e4ec, x, 0.31, z, null, flat)); // prettier-ignore
const cheval = (a, x, z, w, y) => { a(P.box(w, 0.06, 0.6), 0xb08a5c, x, y, z, null, soft); for (const s of [-1, 1]) a(P.box(0.07, y, 0.5), DARK, x + s * (w / 2 - 0.12), y / 2, z, null, soft); }; // prettier-ignore
const CONTEST = {
  steps(a, c) {
    for (const x of [-0.75, 0.75]) a(P.box(1.0, 0.2, 0.6), 0xe8e4dc, x, 0.1, 0), a(P.box(0.9, 0.18, 0.3), 0xdcd8d0, x, 0.29, -0.15, null, soft), bucket(a, x + 0.62, 0.35, c[0]); // prettier-ignore
    for (const x of [-0.6, 0.85]) a(P.box(0.24, 0.07, 0.1), 0xd8b868, x, 0.24, 0.14, { ry: 0.4 }, soft);
  },
  hoist(a, c) {
    // a piano, on its way up
    for (const s of [-1, 1]) a(P.box(0.12, 4.2, 0.12), WOOD, s * 1.1, 2.1, 0, { rz: s * 0.06 }, soft);
    a(P.box(2.4, 0.16, 0.16), DARK, 0, 4.15, 0, null, soft);
    a(P.cyl(0.02, 0.02, 1.6, 5), 0xcdb583, 0, 3.3, 0, null, flat);
    a(P.box(1.15, 0.85, 0.48), 0x5a3424, 0, 2.05, 0, { rz: 0.07 });
    a(P.box(1.1, 0.08, 0.26), WHITE, 0.0, 1.98, 0.36, { rz: 0.07 }, soft);
    for (const s of [-1, 1]) a(P.cyl(0.018, 0.018, 0.7, 5), 0xcdb583, s * 0.28, 2.72, 0, { rz: s * 0.9 }, flat);
    a(P.cyl(0.02, 0.02, 3.6, 5), 0xcdb583, 1.0, 2.3, 0.4, { rx: -0.2 }, flat);
  },
  onelamp(a, c) {
    for (let i = 0; i < 6; i++) a(P.box(1.5, 0.24, 1.9 - i * 0.3), i % 2 ? 0xe8dcc0 : c[0], 0, 0.12 + i * 0.24, -0.15 * i);
    for (let i = 0; i < 4; i++)
      a(P.cyl(0.08, 0.055, 0.14, 10), 0xc8643a, -0.95 + (i % 2) * 0.18, 0.07, 0.7 + (i >> 1) * 0.2, null, soft);
    a(P.cyl(0.16, 0.08, 0.2, 10), 0x3a3430, 0, 1.54, -0.75, null, soft);
  },
  ball(a, c) {
    a(raw(ring(0.95, 0.03, 24)).rotateX(PI / 2), 0xf6f2e8, 0, 0.03, 0, null, flat);
    many(9, (i) => a(ball(0.06, 5), [0xf09a28, 0xd84a5a, 0xf4c838][i % 3], sin(i * 2.4) * (0.2 + i * 0.09), 0.03, cos(i * 2.4) * (0.2 + i * 0.09), { sy: 0.3 }, flat)); // prettier-ignore
  },
  landing(a, c) {
    a(P.box(3.0, 0.04, 0.95), c[0], 0, 0.02, 0, null, soft);
    for (const z of [-1, 1]) for (let i = 0; i < 7; i++) a(P.cyl(0.06, 0.08, 0.1, 8), [0xffc860, 0xc89aff][i % 2], -1.35 + i * 0.45, 0.07, z * 0.56, null, flat); // prettier-ignore
  },
  lowend(a, c) {
    a(
      turnShape(
        [
          [0.1, 0],
          [0.14, 0.4],
          [0.3, 0.8],
          [0.72, 1.15],
          [0.78, 1.16],
        ],
        20,
      ),
      BRASS,
      -0.35,
      0.55,
      0,
      { rz: -0.9 },
      { gloss: 1 },
    );
    a(P.box(0.5, 0.55, 0.5), 0x3a2a5a, -0.4, 0.28, 0, null, soft);
    a(P.cyl(0.4, 0.4, 0.06, 18), 0x3a2a5a, 0.9, 0.03, 0.55, null, soft);
  },
  opening(a, c) {
    cheval(a, 0, 0, 1.9, 0.78);
    for (let i = 0; i < 7; i++) a(P.cyl(0.09, 0.065, 0.13, 10), 0xc8704a, -0.78 + i * 0.26, 0.875, i % 2 ? 0.14 : -0.12, null, soft), a(P.cone(0.05, 0.14, 4), GREEN[i % 3], -0.78 + i * 0.26, 1.0, i % 2 ? 0.14 : -0.12, null, flat); // prettier-ignore
    a(raw(ring(0.13, 0.014, 16)), BRASS, 0.35, 1.1, 0.26, { rx: -0.3 }, flat);
  },
  pips(a, c) {
    for (let i = 0; i < 7; i++) a(P.cyl(0.12, 0.12, 0.03, 12), 0xdfeee6, -1.35 + i * 0.45, 0.015, sin(i) * 0.12, null, flat);
    for (const x of [-1.5, 1.5]) a(P.cyl(0.05, 0.12, 0.9, 9), 0xc8dcd4, x, 0.45, 0.6, null, soft), a(ball(0.17, 8), GREEN[1], x, 0.98, 0.6, { sy: 0.4 }, soft); // prettier-ignore
  },
  plates(a, c) {
    cheval(a, -0.7, 0, 0.9, 0.72);
    for (let i = 0; i < 9; i++)
      a(P.cyl(0.19, 0.12, 0.03, 14), c[i % c.length], -0.85 + (i > 4 ? 0.36 : 0), 0.77 + (i % 5) * 0.034, 0, null, soft);
    many(26, (i) => a(P.box(0.11, 0.025, 0.08), i % 4 ? c[i % c.length] : WHITE, 0.55 + sin(i * 2.4) * 0.11 * Math.sqrt(i), 0.03 + (i < 9 ? 0.04 : 0), cos(i * 2.4) * 0.11 * Math.sqrt(i), { ry: i, rz: (i % 3) * 0.15 }, flat)); // prettier-ignore
  },
  spire(a, c) {
    cheval(a, 0, 0, 1.8, 0.72);
    [[0.12, 0.24, 0xc8704a], [0.09, 0.2, c[0]], [0.13, 0.12, 0xd8a058], [0.07, 0.24, c[1]]].reduce((y, [r, h, col], i) => (a(P.cyl(r, r * 0.8, h, 12), col, -0.4 + i * 0.045, y + h / 2, 0, { rz: -0.12 }, soft), y + h), 0.75); // prettier-ignore
    many(5, (i) => a(ball(0.055, 7), 0xf0d040, 0.3 + sin(i * 2.4) * 0.16, 0.8, cos(i * 2.4) * 0.14, null, soft));
    a(P.box(0.24, 0.09, 0.1), DARK, 0.65, 0.79, 0.1, { ry: 0.5 }, soft);
  },
  swap(a, c) {
    a(P.box(2.6, 0.03, 1.5), c[0], 0, 0.015, 0, null, soft);
    a(raw(ring(0.24, 0.04, 14)), DARK, -0.95, 0.28, -0.3, { ry: 0.4 }, soft);
    a(P.box(0.5, 0.85, 0.05), 0x5a7a8a, -0.35, 0.42, -0.5, { rx: -0.16 }, soft);
    a(
      turnShape(
        [
          [0.02, 0],
          [0.16, 0.02],
          [0.18, 0.2],
          [0.08, 0.28],
        ],
        12,
      ),
      0x8a9098,
      0.2,
      0.03,
      0.2,
      null,
      soft,
    );
    a(P.box(0.1, 0.26, 0.12), DARK, 0.7, 0.15, 0.1, null, soft), a(P.box(0.1, 0.08, 0.26), DARK, 0.7, 0.06, 0.18, null, soft);
    a(P.cyl(0.18, 0.13, 0.24, 11), 0xc89a58, 0.85, 0.14, -0.4, null, soft);
    a(raw(P.cyl(0.05, 0.05, 0.02, 12)).rotateX(PI / 2.3), WHITE, -0.6, 0.06, 0.4, null, flat);
    a(P.cyl(0.03, 0.1, 0.5, 9), BRASS, -1.0, 0.28, 0.35, null, soft);
  },
  wheels(a, c) {
    a(P.box(1.5, 0.28, 0.66), c[0], 0, 0.5, 0);
    a(P.box(1.5, 0.5, 0.18), c[0], 0, 0.82, -0.3, { rx: -0.1 }, soft);
    for (const s of [-1, 1]) a(P.box(0.18, 0.42, 0.68), c[1], s * 0.72, 0.68, 0, null, soft);
    for (const [x, z, r] of [[-0.6, 0.4, 0.3], [0.62, 0.4, 0.22], [-0.6, -0.42, 0.26], [0.62, -0.42, 0.22]]) a(raw(ring(r, 0.04, 16)), DARK, x, r + 0.03, z, null, soft), many(5, (i, t) => a(P.box(0.03, r, 0.03), WOOD, x + sin(t) * r * 0.5, r + 0.03 + cos(t) * r * 0.5, z, { rz: -t }, flat)); // prettier-ignore
    a(P.box(0.4, 0.14, 0.4), WHITE, -0.3, 0.7, 0.06, { ry: 0.3, rx: -0.2 }, soft);
  },
};

/* ---------- where they bury their dead ---------- */
const lines = (a, y, z, w, c, n) => { for (let i = 0; i < (n || 3); i++) a(P.box(w - i * w * 0.2, 0.035, 0.012), c, 0, y - i * 0.11, z, null, flat); }; // prettier-ignore
const GRAVE = {
  // a small house front, washed, and a swept path of bricks
  burghers(a, c) {
    a(P.box(0.72, 0.85, 0.16), 0xb0563c, 0, 0.42, 0);
    [
      [0.56, 0.95],
      [0.4, 1.1],
      [0.22, 1.24],
    ].forEach(([w, y]) => a(P.box(w, 0.17, 0.16), 0xb0563c, 0, y - 0.02, 0, null, soft));
    for (const [w, y] of [
      [0.76, 0.86],
      [0.6, 1.02],
      [0.44, 1.17],
      [0.27, 1.32],
    ])
      a(P.box(w, 0.035, 0.2), WHITE, 0, y, 0, null, flat);
    a(P.box(0.5, 0.46, 0.02), 0xf2eee4, 0, 0.5, 0.085, null, flat);
    lines(a, 0.62, 0.1, 0.36, 0x4a4440);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) a(P.box(0.2, 0.04, 0.27), (i + j) % 2 ? 0xc07a58 : 0xb06848, -0.22 + j * 0.22, 0.02, 0.32 + i * 0.29, null, flat); // prettier-ignore
  },
  // five painted steps and the sign of a day
  daykeepers(a, c) {
    for (let i = 0; i < 5; i++) a(P.box(1.1 - i * 0.18, 0.2, 0.9 - i * 0.16), i % 2 ? 0xf0e4c8 : c[0], 0, 0.1 + i * 0.2, 0.1);
    a(raw(P.cyl(0.24, 0.24, 0.1, 18)).rotateX(PI / 2), c[1], 0, 1.26, 0.1, null, soft);
    a(raw(P.cyl(0.13, 0.13, 0.12, 14)).rotateX(PI / 2), 0xf0e4c8, 0, 1.26, 0.1, null, flat);
    a(ball(0.05, 6), 0x3a2a24, 0, 1.26, 0.165, null, flat);
    many(6, (i) => a(ball(0.055, 6), [0xf09a28, 0xf4c838, 0xd84a5a][i % 3], -0.42 + i * 0.17, 0.05, 0.66, null, flat));
    a(P.cyl(0.1, 0.1, 0.02, 12), 0xe8d09a, 0.12, 1.01, 0.26, null, flat);
  },
  // a bright disc on a stem, in rings, like a sound going out
  afronauts(a, c) {
    a(P.cyl(0.4, 0.46, 0.1, 20), 0x3a2a5a, 0, 0.05, 0, null, soft);
    a(P.cyl(0.04, 0.05, 0.7, 10), CHROME, 0, 0.42, 0, null, { gloss: 1 });
    a(raw(P.cyl(0.46, 0.46, 0.05, 28)).rotateX(PI / 2), CHROME, 0, 1.16, 0, null, { gloss: 1 });
    for (const [r, k] of [
      [0.38, 0],
      [0.29, 1],
      [0.2, 0],
    ])
      a(raw(ring(r, 0.012, 24)), c[k], 0, 1.16, 0.03, null, flat);
    a(raw(P.cyl(0.11, 0.11, 0.07, 16)).rotateX(PI / 2), 0xf0b838, 0, 1.16, 0, null, flat);
    for (let i = 0; i < 3; i++)
      a(P.box(0.9 - i * 0.2, 0.05, 0.12), i % 2 ? 0x5a4a7a : 0x4a3a6a, 0, 0.025, 0.75 + i * 0.34, null, soft);
  },
  // something green under a bell of glass, and a can to water it with
  domes(a, c) {
    a(P.cyl(0.42, 0.48, 0.14, 20), 0xdce8e2, 0, 0.07, 0.2, null, soft);
    a(P.cyl(0.34, 0.34, 0.03, 18), 0x5a4632, 0, 0.15, 0.2, null, flat);
    a(
      tube(
        [
          [0, 0.15, 0.2, 0.018],
          [0.03, 0.34, 0.2, 0.015],
          [-0.01, 0.48, 0.21, 0.01],
        ],
        { seg: 5, smooth: 3 },
      ),
      GREEN[1],
      0,
      0,
      0,
      null,
      flat,
    );
    for (const [x, y, s] of [[0.1, 0.36, 1], [-0.08, 0.42, -1], [0.05, 0.5, 1]]) a(ball(0.085, 7), GREEN[s > 0 ? 1 : 0], x, y, 0.2, { sy: 0.3, rz: s * 0.6 }, flat); // prettier-ignore
    // (the glass is drawn as its ribs and rim: nothing see-through to sort)
    a(raw(ring(0.35, 0.014, 20)).rotateX(PI / 2), 0xe8f6f6, 0, 0.17, 0.2, null, flat);
    for (let i = 0; i < 4; i++) a(raw(new THREE.TorusGeometry(0.35, 0.01, 4, 14, PI)), 0xe8f6f6, 0, 0.17, 0.2, { ry: (i * PI) / 4, sy: 1.5 }, flat); // prettier-ignore
    a(ball(0.035, 6), 0xe8f6f6, 0, 0.71, 0.2, null, flat);
    a(P.box(0.4, 0.2, 0.03), 0xf2f6f2, 0, 0.12, 0.72, { rx: -0.5 }, soft);
    a(P.cyl(0.09, 0.1, 0.17, 10), 0x7ab0a0, 0.62, 0.085, 0.45, null, soft);
    a(P.cyl(0.015, 0.02, 0.22, 5), 0x7ab0a0, 0.75, 0.16, 0.45, { rz: -0.9 }, flat);
  },
  // a low wave of tiles, no two alike
  curves(a, c) {
    const top = (x) => 0.42 + 0.2 * sin((x + 0.9) * 3.4) + 0.08 * sin(x * 9),
      mid = (x) => 0.1 + 0.1 * sin(x * 3);
    a(grid(18, 6, false, (i, j) => { const x = -0.95 + (i / 18) * 1.9, t = (j / 6) * PI; return [x, max(0, sin(t)) * top(x), mid(x) - cos(t) * 0.22]; }), 0xe8dcc8, 0, 0, 0, null, soft); // prettier-ignore
    // in rows along it, every tile at a slant of its own
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 11; i++) {
        if (j === 2 && i > 3 && i < 7) continue;
        const x = -0.86 + i * 0.172 + (j % 2) * 0.05,
          t = 0.35 + j * 0.3;
        a(P.box(0.13, 0.12, 0.03), (i * 3 + j) % 5 ? c[(i * 2 + j) % c.length] : WHITE, x, sin(t) * top(x), mid(x) + cos(t) * 0.225, { rz: ((i * 7 + j * 5) % 9) * 0.17, rx: -t }, flat); // prettier-ignore
      }
    a(P.box(0.42, 0.2, 0.04), 0xf6f2e8, 0, sin(1) * top(0), mid(0) + 0.15, { rx: -0.75 }, soft);
    many(5, (i) => a(ball(0.05, 5), [0xf0c040, 0xe87a8a][i % 2], -0.5 + i * 0.25, 0.04, 0.75 + (i % 2) * 0.2, null, flat));
  },
  // a post, and on it the best thing they ever found
  finders(a, c, r) {
    many(9, (i, t) =>
      a(
        ball(0.11 + (i % 3) * 0.03, 7),
        [0x8a8478, 0xa09888, 0x746e66][i % 3],
        sin(t) * 0.42,
        0.04,
        cos(t) * 0.42,
        { sy: 0.7 },
        soft,
      ),
    );
    a(P.box(0.16, 1.0, 0.16), WOOD, 0, 0.5, 0, { rz: 0.03 });
    a(P.box(0.44, 0.24, 0.03), 0x9aa4ac, 0, 0.66, 0.1, { rz: -0.05 }, soft);
    lines(a, 0.7, 0.12, 0.3, 0x4a4440, 2);
    a(P.box(0.4, 0.05, 0.3), DARK, 0, 1.02, 0, null, soft);
    const k = Math.floor((r || 0) * 5) % 5;
    if (k === 0)
      a(turnShape([[0.02, 0], [0.15, 0.02], [0.17, 0.16], [0.07, 0.25]], 12), 0xb87a48, 0, 1.05, 0, null, soft), a(tube([[0.14, 1.12, 0, 0.03], [0.25, 1.24, 0, 0.02]], { seg: 6, smooth: 2 }), 0xb87a48, 0, 0, 0, null, soft); // prettier-ignore
    else if (k === 1)
      a(raw(ring(0.2, 0.035, 14)), c[0], 0, 1.27, 0, null, soft), many(6, (i, t) => a(P.box(0.02, 0.18, 0.02), WOOD, sin(t) * 0.1, 1.27 + cos(t) * 0.1, 0, { rz: -t }, flat)); // prettier-ignore
    else if (k === 2) a(ball(0.16, 12), 0x6ab0c8, 0, 1.2, 0, null, { gloss: 1 });
    else if (k === 3)
      a(P.box(0.1, 0.24, 0.12), 0xb04a3a, -0.02, 1.17, -0.04, null, soft), a(P.box(0.1, 0.09, 0.26), 0xb04a3a, -0.02, 1.09, 0.04, null, soft); // prettier-ignore
    else a(P.cyl(0.03, 0.16, 0.34, 12), BRASS, 0, 1.22, 0, null, soft), a(ball(0.05, 6), BRASS, 0, 1.42, 0, null, flat);
  },
};
const MADE = store('customs', 40);
const keep = (key, make) => {
  if (MADE.has(key)) return MADE.get(key);
  const g = make();
  g.kept = true;
  g.dispose = () => {};
  MADE.set(key, g);
  return g;
};
const clothsOf = (pal) => (pal ? pal.cloth.map(num) : [0xc04a3a, 0x3f74a8, 0x3f8a5c, 0xc8963a]);
/* A grave of the people of town `id`, in place of the plain stone; null where the piece is off. n: a number of its own. */
function graveMesh(id, n) {
  const t = !(V.S.off && V.S.off.customs) && R.townById(V.S, id);
  return t ? graveOf(R.folkAt(V.S, t), n) : null;
}
function graveOf(f, n) {
  const pal = R.paletteOf(f.palette),
    k5 = f.parts.habits === 'finders' ? n % 5 : 0,
    g = keep(['grave', f.parts.habits, pal.key || f.palette, k5, Q.label].join(), () => {
      const k = kit();
      GRAVE[f.parts.habits](pen(k), clothsOf(pal), k5 / 5 + 0.05);
      return k.build();
    }),
    m = new THREE.Mesh(g, kitMat());
  m.castShadow = !Q.lite;
  m.receiveShadow = true;
  return m;
}

/* What is on the table where people sit and eat: their own people's dish of the day, for that house (rules/customs.js dishOf). */
function supperOn(t, home) {
  const d = !(V.S.off && V.S.off.customs) && R.dishOf(V.S, t, home),
    draw = d && DISH[d.id];
  if (!draw) return null;
  const pal = R.paletteOf(R.folkAt(V.S, t).palette),
    g = keep(['dish', d.id, pal.key || '', Q.label].join(), () => {
      const k = kit();
      draw(pen(k), clothsOf(pal));
      return k.build();
    });
  return new THREE.Mesh(g, kitMat());
}

/* ---------- a feast in the square ---------- */
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
GLOW.dispose = () => {};
const RING = 6.6; // (as in rules/customs.js)
let carried = null; // what goes round: { mesh, x, y, z, a }
function mastsAt(ts) {
  const d = 1.5 * ts;
  return [[-d, -d], [d, -d], [d, d], [-d, d]]; // prettier-ignore
}
function feastThings(area, at, ts, body) {
  carried = null;
  const c = R.crowdIn(V.S, area),
    t = R.townById(V.S, area);
  if (!t || !c || c.kind !== 'feast') return null;
  const me = R.customsOf(V.S, t),
    pal = body && body.palette,
    cl = clothsOf(pal),
    C = R.C.customs.of[me.id],
    feast = C.feasts.find((f) => f.id === c.feast),
    [X0, Y0, Z0] = at(18 * R.W + 18, 0, 0),
    out = new THREE.Group(),
    tag = [V.S.seed, area, R.clockDay(V.S.time), me.id, me.plays, pal && (pal.key || pal.id), Q.label].join(),
    rel = (q) => {
      const [x, , z] = at(q.y * R.W + q.x, q.px * ts, q.pz * ts);
      return { x: x - X0, z: z - Z0, ry: q.ry };
    },
    mesh = (g, mat) => {
      const m = new THREE.Mesh(g, mat || kitMat());
      m.position.set(X0, Y0, Z0);
      m.castShadow = !Q.lite && !mat;
      m.receiveShadow = !mat;
      return out.add(m), m;
    },
    dishes = me.food.food.map((d) => DISH[d.id]),
    masts = mastsAt(ts),
    H = 4.6,
    L = LAMP[me.id];
  mesh(
    keep('set' + tag, () => {
      const k = kit(),
        a0 = pen(k);
      for (const q of c.stalls) {
        const p = rel(q),
          a = pen(k, p);
        if (q.kind === 'contest') CONTEST[feast.id](a, cl);
        else if (q.kind === 'band') PLAYED[me.plays](a, cl);
        else if (q.kind === 'food') {
          trestle(k, q.n + 1, cl, p);
          for (let i = 0; i < 5; i++) dishes[(i + q.n) % 3](a, -0.92 + i * 0.46, TOP, i % 2 ? 0.14 : -0.14);
        } else if (q.kind === 'table') {
          // a long board, a runner of cloth, a bench on either side
          a(P.box(3.0, 0.06, 0.78), 0xb08a5c, 0, 0.75, 0, null, { uv: 1 });
          a(P.box(3.02, 0.012, 0.34), cl[q.n % cl.length], 0, 0.787, 0, null, flat);
          for (const s of [-1, 1]) {
            a(P.box(0.09, 0.72, 0.6), DARK, s * 1.15, 0.36, 0, null, soft);
            a(P.box(2.9, 0.06, 0.32), 0xb08a5c, 0, 0.43, s * 0.76, null, soft);
            for (const x of [-1.1, 1.1]) a(P.box(0.08, 0.4, 0.26), DARK, x, 0.2, s * 0.76, null, soft);
            for (let i = 0; i < 4; i++) plate(a, -1.05 + i * 0.7, 0.78, s * 0.27, 0.11), cup(a, -0.88 + i * 0.7, 0.78, s * 0.24, cl[(i + 1) % cl.length]); // prettier-ignore
          }
          for (let i = 0; i < 4; i++) dishes[(i + q.n) % 3](a, -1.05 + i * 0.7, 0.79, 0);
        }
      }
      masts.forEach(([x, z], i) => {
        a0(P.cyl(0.05, 0.08, H, 9), WOOD, x, H / 2, z, null, soft);
        a0(ball(0.13, 8), cl[i % cl.length], x, H + 0.08, z, null, soft);
        for (let j = 0; j < 3; j++) a0(P.box(0.5, 0.2, 0.02), cl[(i + j) % cl.length], x + 0.28, H - 0.2 - j * 0.26, z, { rz: -0.06 - j * 0.04 }, soft); // prettier-ignore
      });
      return k.build();
    }),
  );
  // lamps on four lines between the masts, glowing once it is dark, and paper by day
  const h = R.clockHour(V.S.time),
    lit = h >= 18 || h < 6;
  mesh(
    keep('lamps' + tag + lit, () => {
      const k = kit(),
        n = Q.lite ? 5 : 9;
      masts.forEach(([x, z], i) => {
        const [u, v] = masts[(i + 1) % 4],
          p = (s) => [x + (u - x) * s, H - 0.05 - L.sag * 4 * s * (1 - s), z + (v - z) * s];
        k.add(
          tube(
            [0, 0.25, 0.5, 0.75, 1].map((s) => [...p(s), 0.015]),
            { seg: 3, smooth: 2 },
          ),
          0x3a3634,
          null,
          flat,
        );
        for (let j = 0; j < n; j++) {
          const [X, Y, Z] = p((j + 0.7) / (n + 0.4)),
            turn = Math.atan2(-(v - z), u - x);
          L.at(
            (g, col, dx, dy, dz, dull, m) => {
              const q = new THREE.Color(col);
              if (dull) q.multiplyScalar(lit ? 0.45 : 0.75);
              else if (!lit) q.multiplyScalar(0.78);
              k.add(
                g,
                q.getHex(),
                Object.assign({ ry: turn }, m, { x: X + dx * cos(turn), y: Y + dy, z: Z + dz - dx * sin(turn) }),
                flat,
              );
            },
            i * n + j,
            cl,
          );
        }
      });
      return k.build();
    }),
    GLOW,
  );
  if (c.part === 'walk') {
    const m = mesh(
      keep('float' + tag, () => {
        const k = kit(),
          a = pen(k);
        litter(a, cl);
        FLOAT[feast.contest && feast.carried](pen(k, { y: 0.08 }), cl);
        return k.build();
      }),
    );
    carried = { m, x: X0, y: Y0, z: Z0 };
    turnFeast(0);
  }
  return out;
}
// what is carried goes round with those who carry it: a, how far round by now (crowd.js)
function turnFeast(a) {
  if (!carried) return;
  carried.m.position.set(carried.x + sin(a) * RING, carried.y + 1.38 + 0.025 * sin(a * 60), carried.z + cos(a) * RING);
  carried.m.rotation.y = a; // its own +x is the way it goes
}
export { DISH, FLOAT, GRAVE, PLAYED, clothsOf, feastThings, graveMesh, graveOf, pen, supperOn, turnFeast };
