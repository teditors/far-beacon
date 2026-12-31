/* What else the finders build (commission 17): a museum of what nobody knows the use of, a theatre in a boat, a house that lends, and a house of twelve bathtubs.
   The plans are content/works/finders.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { grid, loft, sculpt, tube } from '../../shape.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { slab, starPts } from '../cut.js';
import { board, boat, bright, chair, door, flags, relic, rust } from '../finders.js';
import { gable } from '../gable.js';
import { stick } from '../stick.js';
import { banister, edges, slabOf } from '../halls/kit.js';
import { hang, thing, umbrella, walls } from '../halls/finders.js';
import { SILL, T, TAU, disc, flat, flights, floor, foot, rail, seeded, soft } from './kit.js';

const DOOR = { c: 0, y: 0, w: 1.3, h: 2.4, as: 'round', i: 2 };
const at = (B, x, z) => ({ put: (k, g, c, u, v, w, t, o) => B.put(k, g, c, x + u, v, z + w, t, o) });
const eyes = (list) => list.map(([c, y, w, h, as, i]) => ({ c, y, w, h: h || w, as, i }));
const poles = (B, h, y0, y1) => [-1, 1].forEach((a) => [-1, 1].forEach((b) => B.put(B.K.wood, P.box(0.3, y1 - y0, 0.3), board(B), a * h, (y0 + y1) / 2, b * h, { ry: 0.05 }, { along: true, edge: 0 }))); // prettier-ignore
// a card on the wall with somebody's guess on it, and a question mark
function card(B, put, x, y, z, s, i) {
  put(
    B.K.plain,
    P.box(0.42 * s, 0.3 * s, 0.015),
    ['#fbf4e0', '#f4e8c8', '#eef2e4'][i % 3],
    x,
    y,
    z,
    { rz: 0.07 * Math.sin(i * 5) },
    { edge: 0, ink: 0.5 },
  );
  if (!B.lite) for (let j = 0; j < 3; j++) put(B.K.plain, P.box((0.3 - ((i + j) % 3) * 0.07) * s, 0.02 * s, 0.01), '#6a5a54', x - 0.03 * s, y + (0.07 - j * 0.07) * s, z + 0.012, { rz: 0.07 * Math.sin(i * 5) }, flat); // prettier-ignore
}
function query(B, put, x, y, z, s, c) {
  put(B.K.plain, tube([[-0.28 * s, 0.32 * s, 0, 0.09 * s], [-0.1 * s, 0.6 * s, 0, 0.1 * s], [0.2 * s, 0.55 * s, 0, 0.1 * s], [0.26 * s, 0.24 * s, 0, 0.1 * s], [0.02 * s, 0, 0, 0.1 * s], [0, -0.26 * s, 0, 0.085 * s]], { seg: 7, smooth: 3 }), c, x, y, z, null, soft); // prettier-ignore
  put(B.K.plain, P.ball(0.12 * s, 9, 7), c, x, y - 0.55 * s, z, null, soft);
}

/* ---------- the museum of what is it ---------- */
const museumLights = [eyes([[-3.2, 1.0, 1.5, 1.5, 'circle', 1], [3.2, 0.9, 1.4, 1.6, 'trap', 3]]), eyes([[2.4, 2.3, 1.3, 1.0, 'eye', 0], [-2.2, 2.2, 1.1, 1.1, 'circle', 4]]), eyes([[0, 1.9, 1.3, 1.5, 'point', 2]]), eyes([[-2.4, 2.3, 1.2, 1.0, 'flat', 1], [2.2, 2.2, 1.1, 1.2, 'round', 5]])]; // prettier-ignore
const museum = {
  outside(B) {
    const { K } = B,
      y1 = 4.1;
    foot(B, 5.75);
    walls(B, { half: 5.4, y0: SILL, y1, k: 1, lights: museumLights, gate: true });
    B.skin.door(B, B.face(0, 5.4, 0), 0, { y: SILL, h: 3 });
    gable(B, { y: y1, span: 11, len: 11, h: 2.0, over: 0.5 });
    B.skin.edge(B, { w: 11.1, d: 11.1, y: y1 });
    // the largest of all, on the roof. It is not a hat
    query(B, B.face(0, 5.75, 0), 0, y1 + 1.15, 0.1, 1.0, bright(B, 0));
    whatever(at2(B, 0, y1 + 3.6, 0), 1.55);
    B.put(K.wood, P.cyl(0.2, 0.3, 2.0, 10), board(B), 0, y1 + 2.4, 0, null, soft);
    for (const [x, z] of [[1.4, 1.2], [-1.4, 1.2], [1.4, -1.2], [-1.4, -1.2]]) stick(B, K.plain, '#8a7a5a', x * 2.1, y1 + 0.75, z * 2.1, x * 0.2, y1 + 3.0, z * 0.2, 0.06); // prettier-ignore
    crown(B, 3, y1 + 0.9, 2, 1, 1.4);
    return y1 + 6;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      H = 4.0,
      r = seeded(12);
    floor(B, G, 'cards', K.patch, mix(board(B), '#f4e6c8', 0.15), { along: false, uv: 1.4 });
    walls(B, { half: 5.2, y0: 0, y1: H, inside: true, k: 1, lights: museumLights, gate: true });
    slabOf(B, K.wood, tone(board(B), 0.75), [-5.3, H, -5.3], [5.3, H + 0.15, 5.3], { uv: 1.6, along: true, edge: 0 });
    for (const x of [-3.4, 0, 3.4])
      B.put(K.wood, P.box(0.28, 0.34, 10.5), board(B), x, H - 0.15, 0, null, { along: true, edge: 0 });
    // cases, no two alike, and on each something, with its cards
    const cases = [[1.5, 1.5], [2.5, 1.5], [3.5, 1.5], [5.5, 1.5], [6.5, 1.5], [7.5, 1.5], [1.5, 3.5], [1.5, 4.5], [1.5, 5.5], [7.5, 3.5], [7.5, 4.5], [7.5, 5.5]]; // prettier-ignore
    cases.forEach(([x, y], i) => {
      const [px, pz] = [X(x) - (x < 2 && y > 2 ? 0.12 : 0) + (x > 7 && y > 2 ? 0.12 : 0), Z(y) - (y < 2 ? 0.1 : 0)],
        h = 0.72 + (i % 3) * 0.16;
      B.put(
        i % 2 ? K.wood : K.patch,
        P.box(1.02, h, 1.0),
        mix(bright(B, i), board(B), 0.45),
        px,
        h / 2,
        pz,
        { ry: 0.05 * Math.sin(i * 3) },
        soft,
      );
      B.put(K.wood, P.box(1.14, 0.07, 1.12), board(B), px, h + 0.03, pz, { ry: 0.05 * Math.sin(i * 3) }, soft);
      const face = y < 2 ? 0 : x < 2 ? Math.PI / 2 : -Math.PI / 2;
      odds(B, i, px, h + 0.07, pz, face);
      const wallAt = B.face(px - Math.sin(face) * (y < 2 ? 0 : 0.55) , pz - Math.cos(face) * (y < 2 ? 0.55 : 0), face); // prettier-ignore
      for (let j = 0; j < (B.lite ? 1 : 3); j++)
        card(B, wallAt, -0.3 + j * 0.33, h + 1.25 + (j % 2) * 0.32 + r() * 0.1, 0.03, 0.85, i * 3 + j);
      const front = B.face(px + Math.sin(face) * 0.52, pz + Math.cos(face) * 0.52, face);
      card(B, front, 0, h * 0.6, 0.02, 1.0, i);
      stick(B, K.plain, bright(B, i + 1), px + Math.sin(face) * 0.58 + Math.cos(face) * 0.36, h - 0.05, pz + Math.cos(face) * 0.58 - Math.sin(face) * 0.36, px + Math.sin(face) * 0.6 + Math.cos(face) * 0.36, h - 0.4, pz + Math.cos(face) * 0.6 - Math.sin(face) * 0.36, 0.03); // prettier-ignore
    });
    // in the middle the best of them, that goes round when nobody winds it
    B.put(K.wood, P.cyl(0.72, 0.85, 0.5, 9), bright(B, 2), X(4.5), 0.25, Z(4.5), null, soft);
    B.put(K.plain, P.cyl(0.08, 0.12, 0.8, 9), '#b8862e', X(4.5), 0.85, Z(4.5), null, soft);
    G.turning.push({ at: [X(4.5), 1.95, Z(4.5)], axis: 'y', speed: 0.3, make: (q) => whatever(q, 0.78) });
    for (let i = 0; i < 4; i++)
      card(B, B.face(X(4.5) + Math.sin(i * 1.57) * 0.8, Z(4.5) + Math.cos(i * 1.57) * 0.8, i * 1.57), 0, 0.3, 0.02, 0.9, i);
    hang(B, X(2.6), 2.9, Z(6), H, bright(B, 1));
    hang(B, X(6.4), 2.9, Z(6), H, bright(B, 3));
    hang(B, X(4.5), 3.2, Z(2.4), H, bright(B, 0));
  },
};
const at2 = (B, x, y, z) =>
  Object.assign(Object.create(B), { put: (k, g, c, a, b, d, t, o) => B.put(k, g, c, x + a, y + b, z + d, t, o) });
// it has a handle, and a wheel, and a funnel, and one leg too many
function whatever(q, s) {
  const { K } = q,
    brass = '#d8a840';
  q.put(K.plain, raw(new THREE.TorusGeometry(0.95 * s, 0.09 * s, 8, 34)), brass, 0, 0, 0, { rx: 0.3 }, soft);
  q.put(K.plain, raw(new THREE.TorusGeometry(0.72 * s, 0.05 * s, 6, 30)), bright(q, 1), 0, 0, 0, { ry: 1.2 }, soft);
  q.put(
    K.plain,
    sculpt(14, 9, (a, b, c) => [a * 0.36 * s, b * 0.36 * s, c * 0.36 * s]),
    bright(q, 0),
    0,
    0,
    0,
    null,
    soft,
  );
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    q.put(
      K.plain,
      P.cyl(0.04 * s, 0.09 * s, 0.24 * s, 7),
      '#8a8a92',
      Math.sin(a) * 1.04 * s,
      Math.cos(a) * 0.99 * s,
      Math.cos(a) * 0.3 * s,
      { rz: -a },
      soft,
    );
  }
  q.put(K.plain, loft([{ y: 0.75 * s, r: 0.42 * s }, { y: 0.5 * s, r: 0.3 * s }, { y: 0.2 * s, r: 0.08 * s }, { y: 0, r: 0.07 * s }], { seg: 14 }), '#5a9a8a', 0.2 * s, 0.3 * s, 0, { rz: -0.5 }, { edge: 0, double: true }); // prettier-ignore
  q.put(K.plain, tube([[0, 0, 0, 0.05 * s], [-0.6 * s, -0.25 * s, 0.1 * s, 0.05 * s], [-0.95 * s, 0.15 * s, 0.15 * s, 0.05 * s], [-1.25 * s, 0.1 * s, 0.2 * s, 0.05 * s]], { seg: 7, smooth: 3 }), brass, 0, 0, 0, null, soft); // prettier-ignore
  q.put(K.wood, P.cyl(0.08 * s, 0.08 * s, 0.34 * s, 9), '#8a4a2a', -1.3 * s, 0.1 * s, 0.2 * s, { rx: Math.PI / 2 }, soft);
  q.put(K.plain, P.ball(0.14 * s, 10, 8), '#f4ead4', 0.62 * s, -0.42 * s, 0.3 * s, null, soft);
  q.put(K.plain, P.ball(0.06 * s, 8, 6), '#22202c', 0.66 * s, -0.4 * s, 0.42 * s, null, flat);
}
/* What is on the cases: we would know most of them */
function odds(B, i, x, y, z, ry) {
  const { K } = B,
    f = B.face(x, z, ry),
    p = (k, g, c, a, b, d, t, o) => f(k, g, c, a, y + b, d, t, o || soft),
    red = '#c8402e';
  if (i === 0) {
    // it rings no more
    p(
      K.plain,
      sculpt(12, 8, (a, b, c) => [a * 0.3, Math.max(-0.4, b) * 0.2, c * 0.26]),
      '#22222a',
      0,
      0.12,
      0,
    );
    p(K.plain, raw(new THREE.CylinderGeometry(0.14, 0.15, 0.04, 16)), '#f4ead4', 0, 0.24, 0.14, { rx: 0.9 });
    p(
      K.plain,
      tube(
        [
          [-0.34, 0.3, 0, 0.08],
          [-0.2, 0.42, 0, 0.045],
          [0.2, 0.42, 0, 0.045],
          [0.34, 0.3, 0, 0.08],
        ],
        { seg: 8, smooth: 2 },
      ),
      '#22222a',
      0,
      0,
      -0.02,
    );
  } else if (i === 1) {
    p(K.plain, raw(P.cone(0.24, 0.72, 16)), '#f07a28', 0, 0.4, 0);
    p(K.plain, P.box(0.56, 0.05, 0.56), '#f07a28', 0, 0.03, 0);
    p(K.plain, raw(new THREE.CylinderGeometry(0.115, 0.165, 0.15, 16)), '#fff8ea', 0, 0.4, 0, null, flat);
  } else if (i === 2) {
    // forty people: a hat
    p(
      K.plain,
      loft(
        [
          { y: 0.42, r: 0.2 },
          { y: 0.3, r: 0.32 },
          { y: 0.02, r: 0.36 },
          { y: 0, r: 0.3 },
        ],
        { seg: 18, top: true },
      ),
      '#c8ccd4',
      0,
      0,
      0,
    );
    p(
      K.plain,
      tube(
        [
          [0.34, 0.24, 0, 0.035],
          [0.6, 0.26, 0, 0.035],
          [0.86, 0.22, 0, 0.045],
        ],
        { seg: 7 },
      ),
      '#4a3a34',
      -0.2,
      0,
      0.1,
    );
  } else if (i === 3) {
    p(K.plain, P.box(0.62, 0.5, 0.42), '#8a5a3a', 0, 0.26, 0);
    p(
      K.plain,
      sculpt(12, 7, (a, b, c) => [a * 0.24, b * 0.18, c * 0.04]),
      '#5a6a72',
      -0.06,
      0.28,
      0.21,
      null,
      flat,
    );
    for (const e of [0, 1]) p(K.plain, P.ball(0.035, 7, 5), '#e8c03a', 0.24, 0.36 - e * 0.13, 0.22, null, flat), stick2(p, K.plain, '#4a4a50', 0, 0.5, 0, e ? 0.25 : -0.22, 0.95, 0, 0.02); // prettier-ignore
  } else if (i === 4) {
    umbrella(B, x, y + 0.6, z, 0.5, '#5a4a6a', 0.3);
  } else if (i === 5) {
    p(K.plain, P.cyl(0.3, 0.34, 0.1, 18), red, 0, 0.05, 0);
    p(
      K.plain,
      sculpt(12, 8, (a, b, c) => [a * 0.26, Math.max(0, b) * 0.26, c * 0.26]),
      '#ff7a5a',
      0,
      0.1,
      0,
    );
    p(K.plain, P.box(0.05, 0.18, 0.05), '#22222a', 0, 0.42, 0);
  } else if (i === 6) {
    p(K.plain, P.box(0.6, 0.12, 0.3), '#3a3a44', 0, 0.06, 0);
    for (let a = 0; a < 7; a++) for (let b = 0; b < 3; b++) p(K.plain, P.box(0.06, 0.04, 0.06), '#f4ead4', (a - 3) * 0.08, 0.14, (b - 1) * 0.085, null, flat); // prettier-ignore
  } else if (i === 7) {
    p(K.plain, raw(new THREE.TorusGeometry(0.32, 0.1, 9, 24)), '#22222a', 0, 0.42, 0);
    for (let a = 0; a < 3; a++) p(K.plain, P.box(0.5, 0.03, 0.03), '#c8ccd4', 0, 0.42, 0, { rz: a * 1.05 }, flat);
  } else if (i === 8) {
    p(
      K.plain,
      loft(
        [
          { y: 0.62, r: 0.24 },
          { y: 0.5, r: 0.27 },
          { y: 0.35, r: 0.22 },
          { y: 0.16, r: 0.09 },
          { y: 0.1, r: 0.09 },
        ],
        { seg: 14, top: true },
      ),
      '#fff4c0',
      0,
      0,
      0,
    );
    p(K.chrome, P.cyl(0.1, 0.08, 0.16, 10), '#b8a070', 0, 0.08, 0);
  } else if (i === 9) {
    p(K.plain, slab(starPts(0.36, 9, 0.72), 0.12), '#b8862e', 0, 0.38, 0);
    p(K.plain, slab(starPts(0.2, 7, 0.68), 0.14), '#8a8a92', 0.32, 0.72, 0.02);
  } else if (i === 10) {
    for (const s of [-1, 1]) p(K.plain, raw(new THREE.TorusGeometry(0.17, 0.035, 7, 18)), '#4a4a6a', s * 0.2, 0.3, 0), p(K.plain, raw(new THREE.CircleGeometry(0.16, 16)), '#4a3a5a', s * 0.2, 0.3, 0, null, flat); // prettier-ignore
    p(K.plain, P.box(0.1, 0.03, 0.03), '#4a4a6a', 0, 0.33, 0);
  } else thing(B, i, bright(B, 2), x, y, z, 0.6, ry);
}
const stick2 = (p, k, c, x0, y0, z0, x1, y1, z1, t) =>
  p(
    k,
    tube(
      [
        [x0, y0, z0, t],
        [x1, y1, z1, t],
      ],
      { seg: 5 },
    ),
    c,
    0,
    0,
    0,
    null,
    flat,
  );

/* ---------- the theatre in the boat ---------- */
const HALF = [5.35, 9.2];
const playLights = [eyes([[-3.3, 1.5, 1.1, 1.1, 'circle', 1], [3.3, 1.5, 1.1, 1.1, 'circle', 3]]), eyes([[-5, 1.3, 1, 1, 'circle', 0], [0, 1.3, 1, 1, 'circle', 2], [5, 1.3, 1, 1, 'circle', 4]]), [], eyes([[-5, 1.3, 1, 1, 'circle', 2], [0, 1.3, 1, 1, 'circle', 0], [5, 1.3, 1, 1, 'circle', 1]])]; // prettier-ignore
const hulltheatre = {
  outside(B) {
    const { K } = B,
      y1 = 2.9,
      [hx, hz] = HALF;
    for (const [x, z, w, d] of [[0, hz, 11.3, 0.8], [0, -hz, 11.3, 0.8], [hx, 0, 0.8, hz * 2], [-hx, 0, 0.8, hz * 2]]) B.put(K.stone, P.box(w, SILL, d), B.L.stone, x, SILL / 2, z, null, { uv: 2, edge: 0 }); // prettier-ignore
    walls(B, { half: hx, deep: hz, y0: SILL, y1, k: 0, lights: playLights, gate: true });
    B.skin.door(B, B.face(0, hz, 0), 0, { y: SILL, h: 2.9 });
    // the boat, its keel to the sky, from the door to the stage
    const R = Object.assign(Object.create(B), {
      put: (k, g, c, x, y, z, t, o) => B.put(k, g, c, z, y, -x, { ry: Math.PI / 2 }, o),
    });
    const top = boat(R, y1 - 0.05, hz * 2 + 1.2, hx * 2 + 0.7, 4.8);
    // it says so, in lamps, on the front: two faces, one of each kind
    for (const s of [-1, 1]) mask(B, B.face(s * 1.25, hz + 0.35, 0), 0, y1 + 1.0, 0.05, 1.0, s, bright(B, s > 0 ? 1 : 3));
    for (let i = 0; i < (B.lite ? 7 : 17); i++) {
      const a = (i / (B.lite ? 6 : 16) - 0.5) * 2.7;
      B.put(K.glow, P.ball(0.11, 8, 6), B.C.light, Math.sin(a) * 2.7, y1 + 0.2 + Math.cos(a) * 2.3, hz + 0.5, null, flat);
    }
    flags(B, -hx - 0.2, y1 + 0.5, hz + 0.3, 0, top - 1.2, hz - 1.6, B.lite ? 5 : 11, 0);
    flags(B, hx + 0.2, y1 + 0.5, hz + 0.3, 0, top - 1.2, hz - 1.6, B.lite ? 5 : 11, 3);
    B.light(0, 3.2, hz + 1);
    perch(B, 0, top - 0.4, 2);
    crown(B, 0, top - 0.4, -2, 1.2, 1.4);
    return top + 1;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      [hx, hz] = [HALF[0] - 0.2, HALF[1] - 0.2],
      c = mix(board(B), '#f0c890', 0.2),
      red = mix('#b02a34', bright(B, 0), 0.3);
    floor(B, G, 'house', K.wood, board(B));
    walls(B, { half: hx, deep: hz, y0: 0, y1: 2.9, inside: true, k: 0, lights: playLights, gate: true });
    // the boat from in it: ribs, planks, and the benches still up there that they used to row from
    const n = B.lite ? 8 : 16,
      half = (t) => Math.sin(Math.min(1, 0.16 + t * 1.5, 0.05 + (1 - t) * 2.2) * (Math.PI / 2)) ** 0.8,
      at3 = (t, a, s) => [
        Math.cos(a) * (hx + 0.2) * half(t) * s,
        2.85 + Math.max(0, Math.sin(a)) ** 0.8 * 4.6 * (0.55 + 0.45 * half(t)) * s,
        (0.5 - t) * (hz * 2 + 0.8),
      ];
    B.put(
      K.wood,
      grid(n + 1, 12, false, (r, q) => at3(r / n, (q / 12) * Math.PI, 1)),
      tone(c, 0.85),
      0,
      0,
      0,
      null,
      { edge: 0, double: true, uv: 1.6 },
    );
    for (let i = 1; i < n; i += 1) B.put(K.wood, tube(Array.from({ length: 11 }, (_, j) => [...at3(i / n, (j / 10) * Math.PI, 0.975), 0.1]), { seg: 5 }), tone(c, 1.12), 0, 0, 0, null, soft); // prettier-ignore
    B.put(K.wood, P.box(0.3, 0.34, hz * 1.7), tone(c, 0.8), 0, 7.2, 0, null, { along: true, edge: 0 });
    for (const z of [-1.5, 1.5, 4.5]) B.put(K.wood, P.box(9.2, 0.14, 0.42), bright(B, Math.round(z + 3)), 0, 4.3, z, null, soft);
    // ---- the stage: its front, its lamps, its curtain drawn to either side, and what it is in front of
    const zs = Z(4),
      top = 5.3;
    slabOf(B, K.patch, mix(bright(B, 3), board(B), 0.5), [-hx, 0, zs - 0.02], [hx, 0.52, zs + 0.03], soft);
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 1.05;
      if (Math.abs(x) > 3.6) continue;
      B.put(K.plain, raw(new THREE.SphereGeometry(0.2, 10, 6, 0, Math.PI)).rotateY(0), '#d8a840', x, 0.56, zs - 0.12, null, {
        edge: 0,
        double: true,
      });
      B.put(K.glow, P.ball(0.075, 8, 6), B.C.light, x, 0.64, zs - 0.16, null, flat);
    }
    B.light(-2, 1.2, zs - 0.6);
    B.light(2, 1.2, zs - 0.6);
    const drape = (x0, x1, y0, y1, z, folds, gather) => B.put(K.cloth, grid(6, folds * 4, false, (r, q) => {
      const t = q / (folds * 4),
        v = r / 5,
        pull = gather * Math.sin(v * Math.PI * 0.62) ** 2;
      return [x0 + (x1 - x0) * t * (1 - pull), y1 + (y0 - y1) * v, z + 0.13 * Math.sin(t * folds * TAU) * (1 - 0.3 * v)];
    }), red, 0, 0, 0, null, { edge: 0, double: true }); // prettier-ignore
    drape(-hx + 0.05, -1.9, 0.53, top, zs - 0.35, 6, 0.45);
    drape(hx - 0.05, 1.9, 0.53, top, zs - 0.35, 6, 0.45);
    for (let i = 0; i < 5; i++) {
      // swags along the top
      const x = (i - 2) * 1.9;
      B.put(K.cloth, grid(5, 8, false, (r, q) => {
        const u = q / 8 - 0.5,
          v = r / 4;
        return [x + u * 2.0, top + 0.35 - v * (0.35 + 0.75 * (1 - (2 * u) ** 2)), zs - 0.2 + 0.1 * Math.sin(v * 3)];
      }), i % 2 ? red : tone(red, 1.18), 0, 0, 0, null, { edge: 0, double: true }); // prettier-ignore
      B.put(K.plain, P.ball(0.1, 8, 6), '#d8a840', x - 1, top + 0.2, zs - 0.12, null, flat);
    }
    B.put(K.wood, P.cyl(0.09, 0.09, hx * 2, 9), '#d8a840', 0, top + 0.35, zs - 0.3, { rz: Math.PI / 2 }, soft);
    // painted boards: a sea in three rows, a moon on a string, a castle or a cake
    const zb = Z(1.9);
    slabOf(B, K.plain, '#2c3a68', [-hx, 0.4, zb - 0.6], [hx, 5.6, zb - 0.5], flat);
    for (let i = 0; i < (B.lite ? 8 : 22); i++) B.put(K.plain, slab(starPts(0.07 + (i % 3) * 0.03, 5, 0.42), 0.01), '#fff0b8', -4.8 + ((i * 2.71) % 9.6), 2.9 + ((i * 1.37) % 2.4), zb - 0.47, null, flat); // prettier-ignore
    B.put(K.plain, raw(new THREE.CircleGeometry(0.62, 26)), '#fff0c0', 1.9, 4.2, zb - 0.32, null, flat);
    stick(B, K.plain, '#cdb88a', 1.9, 4.8, zb - 0.32, 1.9, 6.6, zb - 0.32, 0.02);
    for (let j = 0; j < 3; j++) B.put(K.plain, raw(new THREE.ShapeGeometry(wave(hx, 0.95 - j * 0.24, j))), ['#3a6a9a', '#4a8ab0', '#6ab0c4'][j], 0, 0.52, zb - 0.3 + j * 0.24, null, { edge: 0, double: true }); // prettier-ignore
    const k = B.face(-2.6, zb - 0.38, 0);
    for (const [x, w, h] of [[0, 1.5, 1.7], [-0.85, 0.55, 2.5], [0.85, 0.55, 2.2], [0.1, 0.5, 2.9]]) k(K.plain, P.box(w, h, 0.05), x ? '#c8a8b8' : '#d8b8c4', x, 0.9 + h / 2, 0, null, soft), x && k(K.plain, slab([[-w * 0.7, 0], [w * 0.7, 0], [0, 0.6]], 0.05), bright(B, 1), x, 0.9 + h, 0, null, soft); // prettier-ignore
    // hats, wings, a horse in two halves, along the back wall for whoever comes next
    const back = B.face(0, hz, Math.PI);
    for (let i = 0; i < 8; i++) {
      const x = (i < 4 ? -1 : 1) * (1.3 + (i % 4) * 1.02);
      back(K.wood, P.cyl(0.03, 0.03, 0.2, 6), board(B), x, 2.55, 0.1, { rx: Math.PI / 2 }, flat);
      if (i % 3 === 0)
        back(
          K.cloth,
          sculpt(9, 9, (a, b, d) => [a * 0.32, b * 0.62, d * 0.1]),
          bright(B, i),
          x,
          1.85,
          0.14,
          null,
          soft,
        );
      else if (i % 3 === 1)
        back(
          K.plain,
          loft(
            [
              { y: 0.5, r: 0.03 },
              { y: 0.1, r: 0.24 },
              { y: 0.05, r: 0.42 },
              { y: 0, r: 0.42 },
            ],
            { seg: 14 },
          ),
          bright(B, i),
          x,
          2.35,
          0.24,
          { rx: 0.4 },
          soft,
        );
      else mask(B, back, x, 2.25, 0.12, 0.34, i % 2 ? 1 : -1, '#f4ead4');
    }
    for (const [x, z] of [[-3.8, 0], [3.8, 0], [-3.8, 5], [3.8, 5]]) hang(B, x, 3.3, z, 5.2, bright(B, Math.round(x + z))); // prettier-ignore
    chair(B, B.face(X(2.2), Z(13.3), 2.4), 0, 0, 0, 0, 3);
  },
};
const wave = (hx, h, j) => {
  const s = new THREE.Shape();
  s.moveTo(-hx, 0);
  for (let i = 0; i <= 40; i++) s.lineTo(-hx + (i / 40) * hx * 2, h + 0.17 * Math.abs(Math.sin((i / 40) * Math.PI * 6 + j)));
  s.lineTo(hx, 0);
  return s;
};
// a face, glad (1) or not (-1)
function mask(B, put, x, y, z, s, glad, c) {
  put(
    B.K.plain,
    sculpt(14, 10, (a, b, d) => [a * 0.62 * s * (1 + 0.1 * b), b * 0.78 * s, Math.max(-0.1, d) * 0.2 * s]),
    c,
    x,
    y,
    z,
    { rz: -glad * 0.12 },
    soft,
  );
  for (const e of [-1, 1])
    put(
      B.K.plain,
      raw(new THREE.CircleGeometry(0.13 * s, 12, 0, Math.PI)),
      '#22202c',
      x + e * 0.24 * s,
      y + 0.16 * s,
      z + 0.2 * s,
      { rz: glad > 0 ? 0 : e * 0.5 },
      flat,
    );
  put(
    B.K.plain,
    raw(new THREE.CircleGeometry(0.3 * s, 16, glad > 0 ? Math.PI : 0, Math.PI)),
    '#22202c',
    x,
    y + (glad > 0 ? -0.12 : -0.45) * s,
    z + 0.2 * s,
    null,
    flat,
  );
}

/* ---------- the lending house ---------- */
const lendLights = [eyes([[-3.3, 0.9, 1.7, 1.8, 'flat', 0], [3.3, 0.9, 1.5, 1.7, 'round', 2]]), [], [], eyes([[0, 2.2, 1.4, 1.1, 'eye', 1]])]; // prettier-ignore
const loftLights = [eyes([[0, 0.8, 2.2, 1.9, 'circle', 1]]), eyes([[-2, 0.9, 1, 1, 'flat', 3], [2, 0.9, 1, 1.2, 'point', 4]]), eyes([[0, 0.9, 1.4, 1.2, 'trap', 0]]), eyes([[0, 1, 1.2, 1.2, 'circle', 2]])]; // prettier-ignore
/* Everything hangs on its nail, and has its own shape painted behind it. A thing: put(k, g, c, x, y, z) with the wall; shade: only the shape */
const PEGS = [
  // a ladder, a saw, a spade, a kettle, a broom, a pan, a rope, a fiddle, a wheel, scissors as long as an arm
  (p) => [-1, 1].forEach((s) => p(P.box(0.08, 2.5, 0.06), '#c89a5a', s * 0.24, 0)) || Array.from({ length: 7 }, (_, i) => p(P.box(0.5, 0.06, 0.05), '#c89a5a', 0, -1.05 + i * 0.35)), // prettier-ignore
  (p) => p(slab([[-0.6, -0.08], [0.5, -0.2], [0.5, 0.16], [-0.6, 0.06]], 0.03), '#b8bcc4', 0, 0) || p(P.box(0.24, 0.34, 0.07), '#8a4a2a', 0.6, 0), // prettier-ignore
  (p) => p(P.box(0.07, 1.2, 0.06), '#a87a4a', 0, 0.35) || p(slab([[-0.2, 0.2], [0.2, 0.2], [0.18, -0.15], [0, -0.3], [-0.18, -0.15]], 0.04), '#8a8a92', 0, -0.45), // prettier-ignore
  (p) => p(sculpt(12, 8, (a, b, c) => [a * 0.3, b * 0.24, c * 0.1]), '#5a9a8a', 0, 0) || p(raw(new THREE.TorusGeometry(0.2, 0.03, 6, 14, Math.PI)), '#4a4a50', 0, 0.2) || p(P.box(0.24, 0.07, 0.06), '#5a9a8a', 0.36, 0.08), // prettier-ignore
  (p) => p(P.box(0.06, 1.5, 0.05), '#c89a5a', 0, 0.3) || p(slab([[-0.09, 0.2], [0.09, 0.2], [0.26, -0.3], [-0.26, -0.3]], 0.08), '#e0b850', 0, -0.6), // prettier-ignore
  (p) =>
    p(raw(P.cyl(0.3, 0.3, 0.07, 20)).rotateX(Math.PI / 2), '#4a4a50', 0, -0.2) || p(P.box(0.08, 0.6, 0.05), '#4a4a50', 0, 0.35),
  (p) => [0.3, 0.24, 0.18].forEach((r) => p(raw(new THREE.TorusGeometry(r, 0.04, 6, 20)), '#d8c08a', 0, 0)),
  (p) => p(sculpt(12, 9, (a, b, c) => [a * (0.2 + 0.05 * Math.cos(b * 5)), b * 0.32, c * 0.06]), '#a85a2a', 0, -0.15) || p(P.box(0.06, 0.55, 0.05), '#3a2a22', 0, 0.35), // prettier-ignore
  (p) => p(raw(new THREE.TorusGeometry(0.42, 0.05, 6, 24)), '#8a5a3a', 0, 0) || [0, 1, 2].forEach((i) => p(raw(P.box(0.82, 0.05, 0.04)).rotateZ(i * 1.05), '#c89a5a', 0, 0)), // prettier-ignore
  (p) => [-1, 1].forEach((s) => p(raw(P.box(0.09, 0.95, 0.03)).rotateZ(s * 0.2), '#b8bcc4', -s * 0.05, 0.25) || p(raw(new THREE.TorusGeometry(0.13, 0.035, 6, 14)), '#c8402e', s * 0.17, -0.4)), // prettier-ignore
];
const lendinghouse = {
  outside(B) {
    const { K } = B,
      y1 = 4.2 + SILL,
      y2 = 7.3;
    foot(B, 5.75);
    walls(B, { half: 5.4, y0: SILL, y1: y1 - 0.1, k: 2, lights: lendLights, gate: true });
    B.skin.door(B, B.face(0, 5.4, 0), 0, { y: SILL, h: 3 });
    B.put(K.wood, P.box(11.4, 0.24, 11.4), board(B), 0, y1 - 0.02, 0, null, { along: true, edge: 0 });
    walls(B, { half: 5.5, y0: y1 + 0.1, y1: y2, k: 4, lights: loftLights });
    gable(B, { y: y2, span: 11.2, len: 11.2, h: 3.2, over: 0.5 });
    poles(B, 5.5, SILL, y2);
    // what is lent most hangs outside, as large as it is needed
    const f = B.face(0, 5.9, 0);
    pegged(B, f, 0, 0, y2 + 1.25, 0, 0.0);
    PEGS[9]((g, c, x, y) => f(K.plain, raw(g).scale(1.7, 1.7, 1.7), c, x * 1.7, y2 + 1.5 + y * 1.7, 0, null, soft));
    for (const s of [-1, 1]) relic(B, s > 0 ? 1 : 2, s * 4.4, SILL, 6.3, 1.1, s * 0.4, 0);
    flags(B, -5.6, y2, 5.8, 5.6, y2, 5.8, B.lite ? 6 : 15, 1);
    crown(B, 0, y2 + 3.2, 0, 1, 1.4);
    return y2 + 4.5;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      y2 = 4.2,
      H = 7.2;
    floor(B, G, 'pegs', K.wood, board(B));
    floor(B, G, 'large', K.patch, mix(board(B), '#f4e6c8', 0.12), { along: false, uv: 1.4 });
    walls(B, { half: 5.2, y0: 0, y1: y2 - 0.26, inside: true, k: 2, lights: lendLights, gate: true });
    walls(B, { half: 5.3, y0: y2, y1: H, inside: true, k: 4, lights: loftLights });
    for (const x of [-3.2, 3.0]) B.put(K.wood, P.box(0.3, 0.32, 10.3), board(B), x, y2 - 0.42, 0, null, { along: true, edge: 0 });
    edges(G, G.at('large'), ([x0, z0, x1, z1]) => banister(B, [x0, y2, z0], [x1, y2, z1], rail(K.wood, bright(B, 1))));
    // the wall of nails: north and west, floor to ceiling
    const N = B.face(0, -5.18, 0),
      W = B.face(-5.18, 0, Math.PI / 2);
    let i = 0;
    for (const [put, a, b, eye] of [
      [N, -4.6, 2.2, 0],
      [W, -4.6, 4.6, 1],
    ]) {
      // prettier-ignore
      const m = B.lite ? 4 : Math.round((b - a) / 1.12);
      for (let j = 0; j <= m; j++) {
        const x = a + ((b - a) * j) / m;
        for (const y of [1.0, 2.35]) {
          if (eye && y > 2 && Math.abs(x) < 1.3) continue;
          const how = i++ % 10;
          if (how === 0 && y > 2) continue;
          pegged(B, put, how, x, how === 0 ? 1.7 : y + 0.35, 0.05, i % 6 === 4 ? 0 : 1);
          if (how === 0) break;
        }
      }
    }
    // the book in which it is written who has the ladder
    B.put(K.plain, P.box(0.62, 0.06, 0.42), '#fbf4e0', X(3.7), 0.83, Z(4.3), { ry: 0.1 }, { edge: 0, ink: 0.6 });
    for (let j = 0; j < 5; j++)
      B.put(K.plain, P.box(0.5, 0.008, 0.02), '#6a5a54', X(3.7), 0.866, Z(4.3) - 0.14 + j * 0.07, { ry: 0.1 }, flat);
    hang(B, X(3), 2.7, Z(5.4), y2 - 0.3, bright(B, 0));
    hang(B, X(6), 2.7, Z(6.8), y2 - 0.3, bright(B, 2));
    // ---- the loft: a small boat, doors, a bath, and the bear
    const y = y2;
    B.put(K.wood, grid(9, 10, false, (r, q) => {
      const t = r / 8,
        a = (q / 10) * Math.PI,
        k = Math.sin(Math.min(1, 0.2 + t * 1.6, 0.05 + (1 - t) * 2.4) * (Math.PI / 2)) ** 0.8;
      return [Math.cos(a) * 0.62 * k, 0.75 - Math.sin(a) ** 0.8 * 0.62 * (0.6 + 0.4 * k), (t - 0.5) * 3.2];
    }), bright(B, 0), X(2.0), y, Z(2.9), { ry: 0.15 }, { edge: 0, double: true, uv: 1.6 }); // prettier-ignore
    for (const s of [-0.7, 0.7])
      B.put(K.wood, P.box(1.0, 0.06, 0.24), board(B), X(2.0) + s * 0.15, y + 0.6, Z(2.9) + s, { ry: 0.15 }, soft);
    const S2 = B.face(X(2.4), Z(7.2), Math.PI);
    for (let j = 0; j < 4; j++) door(B, S2, (j - 1.5) * 0.35, y, 0.1 + j * 0.13, 0.85, 2.0, j * 3);
    bath(B, X(5.6), y, Z(2.0), 1.57, 4, 0);
    bear(B, X(6.4), y, Z(7.2), Math.PI - 0.5);
    for (const [x, z, k] of [[4.6, 7.4, 1], [1.4, 5.6, 3]]) thing(B, k, bright(B, k), X(x), y, Z(z), 0.9, k); // prettier-ignore
    B.put(K.wood, P.box(1.1, 0.75, 0.6), board(B), X(2.7), y + 0.38, Z(4.6), { ry: 0.1 }, soft);
    chair(B, B.face(X(2.6), Z(4.6), 0.4), 0, y + 0.76, 0, 0, 4);
    // the roof
    for (const s of [-1, 1])
      B.put(K.wood, P.box(6.6, 0.12, 11), tone(board(B), 0.75), s * 2.75, H + 1.6, 0, { rz: -s * 0.52 }, { edge: 0, uv: 1.4 });
    for (const z of [-3.4, 0, 3.4])
      B.put(K.wood, P.box(10.8, 0.26, 0.24), board(B), 0, H + 0.02, z, null, { along: true, edge: 0 });
    hang(B, X(4.4), y + 2.2, Z(4.8), H, bright(B, 3));
  },
  shaft(B, G) {
    flights(B, G, B.K.patch, board(B));
    const x = 2.45 * T;
    banister(B, [x, 0.1, 2.4 * T], [x, 3.5, -3 * T], rail(B.K.wood, bright(B, 1), { gap: 0.9 }));
  },
};
// thing `how` on its nail; there: 0 it is out, and only its shape is left
function pegged(B, put, how, x, y, z, there) {
  const { K } = B;
  PEGS[how]((g, c, a, b) => {
    const s = raw(g.clone());
    put(K.plain, s.scale(1.1, 1.06, 0.05), '#fff8e4', x + a * 1.05, y + b * 1.03, z - 0.03, null, flat);
    if (there) put(K.plain, g, c, x + a, y + b, z + 0.06, null, soft);
  });
}
function bear(B, x, y, z, ry) {
  const c = '#7a5236',
    p = (g, a, b, d, col) => B.face(x, z, ry)(B.K.plain, g, col || c, a, y + b, d, null, soft),
    o = (r, s) => sculpt(11, 8, (a, b, d) => [a * r, b * r * (s || 1), d * r]);
  p(o(0.52, 1.15), 0, 0.68, 0);
  p(o(0.4), 0, 1.5, 0.05);
  p(o(0.2), 0, 1.4, 0.36, '#b08a64');
  p(o(0.07), 0, 1.48, 0.54, '#22202c');
  for (const s of [-1, 1]) p(o(0.14), s * 0.3, 1.84, 0), p(o(0.17, 1.9), s * 0.52, 0.95, 0.14), p(o(0.22), s * 0.36, 0.2, 0.38), p(o(0.04), s * 0.14, 1.6, 0.39, '#22202c'); // prettier-ignore
  p(P.box(0.3, 0.2, 0.02), 0, 0.95, 0.6, '#fbf4e0');
}

/* ---------- twelve bathtubs ---------- */
const washLights = [eyes([[-3.4, 1.7, 1, 1, 'circle', 1], [3.4, 1.7, 1, 1, 'circle', 3]]), eyes([[0, 1.6, 1.5, 1.3, 'eye', 0]]), eyes([[0, 1.5, 1.1, 1.5, 'point', 2]]), eyes([[0, 1.6, 1.3, 1.3, 'circle', 4]])]; // prettier-ignore
/* A bathtub, its long side along its own z; i which of the twelve, foam: how full of it */
function bath(B, x, y, z, ry, i, foam) {
  const { K } = B,
    put = (k, g, c, a, b, d, t, o) => B.face(x, z, ry)(k, g, c, a, y + b, d, t, o || soft),
    c = [bright(B, i), '#fbf6ea', mix('#c87a4a', B.C.metal, 0.3), bright(B, i + 2), '#a8c4c0', '#e8c8c0'][i % 6],
    n = [2.4, 5, 3, 2, 8, 2.6][i % 6],
    h = 0.62 + (i % 3) * 0.05,
    w = 0.46,
    l = 0.98;
  const wood = i % 4 === 3;
  put(wood ? K.wood : K.plain, loft([{ y: h, rx: w, rz: l, n }, { y: h * 0.6, rx: w * 0.93, rz: l * 0.95, n }, { y: 0.12, rx: w * 0.7, rz: l * 0.82, n }, { y: 0.1, rx: w * 0.55, rz: l * 0.7, n }], { seg: 22 }), wood ? board(B) : c, 0, 0, 0, null, { edge: 0, double: true, gloss: wood ? 0 : 0.5 }); // prettier-ignore
  const rim = Array.from({ length: 25 }, (_, j) => {
    const a = (j / 24) * TAU,
      e = 2 / n;
    return [
      Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * w,
      h,
      Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * l,
      0.05,
    ];
  });
  put(K.plain, tube(rim, { seg: 6 }), wood ? rust(B) : tone(c, 1.1), 0, 0, 0);
  for (const s of [-1, 1]) for (const e of [-1, 1]) put(K.plain, sculpt(6, 5, (a, b, d) => [a * 0.09, b * 0.12, d * 0.09]), '#b8862e', s * w * 0.62, 0.08, e * l * 0.66); // prettier-ignore
  if (foam === 0) return;
  put(
    K.plain,
    raw(new THREE.CircleGeometry(1, 24))
      .rotateX(-Math.PI / 2)
      .scale(w * 0.93, 1, l * 0.95),
    '#8ccad0',
    0,
    h * 0.82,
    0,
    null,
    flat,
  );
  for (let j = 0; j < (B.lite ? foam : foam * 3); j++) {
    const a = j * 2.4 + i,
      q = Math.sqrt((j + 0.5) / (foam * 3));
    put(
      K.plain,
      sculpt(8, 6, (u, v, k) => [u * 0.17, v * 0.14, k * 0.17]),
      j % 4 ? '#ffffff' : '#e4f2f4',
      Math.sin(a) * q * w * 0.8,
      h * 0.86 + 0.09 * (1 - q),
      Math.cos(a) * q * l * 0.8,
      null,
      flat,
    );
  }
  if (i % 5 === 1) {
    // (something yellow, that goes in every one of them sooner or later)
    put(
      K.plain,
      sculpt(9, 7, (u, v, k) => [u * 0.09, v * 0.07, k * 0.12]),
      '#f4c830',
      0.1,
      h * 0.95,
      0.1,
      null,
      flat,
    );
    put(K.plain, P.ball(0.06, 8, 6), '#f4c830', 0.1, h * 0.95 + 0.11, 0.18, null, flat);
    put(K.plain, P.box(0.04, 0.02, 0.05), '#e8702a', 0.1, h * 0.95 + 0.1, 0.25, null, flat);
  }
}
const washhouse = {
  outside(B) {
    const { K } = B,
      y1 = 3.7;
    foot(B, 5.75);
    walls(B, { half: 5.4, y0: SILL, y1, k: 3, lights: washLights, gate: true });
    B.skin.door(B, B.face(0, 5.4, 0), 0, { y: SILL, h: 3 });
    poles(B, 5.45, SILL, y1);
    gable(B, { y: y1, span: 11, len: 11, h: 2.7, over: 0.5 });
    // a great kettle of a tank on the roof, a tub for a sign, and pipes that go in and out again
    const cu = mix('#c87a4a', B.C.metal, 0.3);
    B.put(K.chrome, loft([{ y: 2.3, r: 0.02 }, { y: 2.2, r: 0.5 }, { y: 1.9, r: 1.05 }, { y: 0.4, r: 1.1 }, { y: 0, r: 0.9 }], { seg: 20 }), cu, -1.2, y1 + 1.9, -1.2, null, soft); // prettier-ignore
    for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) stick(B, K.wood, board(B), -1.2 + x * 1.2, y1 + 1.2, -1.2 + z * 1.2, -1.2 + x, y1 + 2.2, -1.2 + z, 0.13); // prettier-ignore
    B.put(K.chrome, tube([[-0.1, y1 + 3.2, -1.2, 0.13], [1.6, y1 + 3.5, -0.6, 0.13], [2.6, y1 + 2.6, 1.2, 0.13], [2.4, y1 + 0.9, 2.6, 0.13]], { seg: 8, smooth: 3 }), rust(B), 0, 0, 0, null, soft); // prettier-ignore
    B.put(K.chrome, P.cyl(0.24, 0.24, 2.6, 10), rust(B), -3.4, y1 + 2.2, -2.4, null, soft);
    B.smoke(-3.4, y1 + 3.6, -2.4);
    B.smoke(-1.2, y1 + 4.3, -1.2);
    bath(at2(B, 0, y1 + 0.55, 5.7), 0, 0, 0, Math.PI / 2, 1, 5);
    for (const s of [-1, 1]) stick(B, K.wood, board(B), s * 0.7, y1 + 0.55, 5.2, s * 0.7, y1 + 0.45, 6.2, 0.1);
    // washing, from the corner to anywhere
    flags(B, 5.5, y1 - 0.2, 5.6, 5.5, y1 + 0.1, -5.6, B.lite ? 5 : 12, 2, 1);
    crown(B, 2.5, y1 + 1.4, 1, 0.9, 1.3);
    return y1 + 5;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      H = 3.6,
      cu = mix('#c87a4a', B.C.metal, 0.3);
    floor(B, G, 'tubs', K.patch, mix('#a8c4c0', board(B), 0.35), { along: false, uv: 1.0 });
    walls(B, { half: 5.2, y0: 0, y1: H, inside: true, k: 3, lights: washLights, gate: true });
    // the roof from within
    for (const s of [-1, 1])
      B.put(K.wood, P.box(6.3, 0.12, 11), tone(board(B), 0.78), s * 2.75, H + 1.3, 0, { rz: -s * 0.46 }, { edge: 0, uv: 1.4 });
    for (const z of [-3.6, 0, 3.6]) B.put(K.wood, P.box(10.8, 0.26, 0.24), board(B), 0, H, z, null, { along: true, edge: 0 });
    // the boiler, as fat as a cow and as loved
    const [bx, bz] = [X(3), Z(5)];
    B.put(K.chrome, loft([{ y: 2.35, r: 0.03 }, { y: 2.25, r: 0.5 }, { y: 1.95, r: 1.0 }, { y: 0.7, r: 1.08 }, { y: 0.45, r: 0.95 }], { seg: 24 }), cu, bx, 0, bz, null, soft); // prettier-ignore
    B.put(K.stone, P.cyl(1.0, 1.1, 0.5, 16), B.L.stone, bx, 0.25, bz, null, { uv: 1.6, edge: 0 });
    for (const y of [0.8, 1.8])
      B.put(K.plain, raw(new THREE.TorusGeometry(1.06, 0.045, 6, 28)).rotateX(Math.PI / 2), '#b8862e', bx, y, bz, null, soft);
    B.put(K.glow, raw(new THREE.CircleGeometry(0.26, 14, 0, Math.PI)), '#ff8a34', bx + 1.09, 0.14, bz, { ry: Math.PI / 2 }, flat);
    B.put(K.plain, raw(new THREE.CircleGeometry(0.2, 18)), '#fbf6ea', bx, 1.45, bz + 1.06, null, flat);
    B.put(K.plain, P.box(0.02, 0.15, 0.01), '#c8402e', bx + 0.03, 1.5, bz + 1.075, { rz: -0.5 }, flat);
    B.light(bx + 1.6, 0.8, bz);
    // twelve, and a pipe to each with a tap on it
    let i = 0;
    for (const y of [2, 7])
      for (const x of [1.5, 2.5, 3.5, 5.5, 6.5, 7.5]) {
        const [px, pz] = [X(x), Z(y)],
          s = y < 4 ? -1 : 1;
        bath(B, px, 0, pz, 0, i, 3 + ((i * 5) % 4));
        B.put(K.chrome, tube([[bx + (px - bx) * 0.12, 2.2, bz + s * 0.7, 0.05], [bx + (px - bx) * 0.45, 3.0 + (i % 3) * 0.12, pz * 0.35 + bz * 0.65, 0.05], [px, 2.9 + (i % 3) * 0.12, pz + s * 0.55, 0.05], [px, 1.35, pz + s * 1.0, 0.05], [px, 1.12, pz + s * 0.8, 0.05]], { seg: 6, smooth: 3 }), i % 2 ? cu : rust(B), 0, 0, 0, null, soft); // prettier-ignore
        for (const e of [-1, 1])
          B.put(K.plain, P.ball(0.05, 7, 5), e > 0 ? '#c8402e' : '#3a6ab0', px + e * 0.1, 1.4, pz + s * 0.98, null, flat);
        if (i % 3 === 0) B.smoke(px, 0.8, pz);
        i++;
      }
    // towels
    for (const s of [-1, 1]) {
      stick(B, K.wood, board(B), s * 5.05, 1.35, -1.2, s * 5.05, 1.35, 1.2, 0.05);
      for (let j = 0; j < 4; j++)
        B.put(
          K.cloth,
          P.box(0.05, 0.75 + (j % 2) * 0.15, 0.46),
          bright(B, j + (s > 0 ? 2 : 0)),
          s * 5.0,
          0.95,
          -0.85 + j * 0.57,
          null,
          soft,
        );
    }
    hang(B, X(2.2), 2.7, Z(4), H, bright(B, 1));
    hang(B, X(6.8), 2.7, Z(4), H, bright(B, 4));
    void disc, at;
  },
};
export { hulltheatre, lendinghouse, museum, washhouse };
