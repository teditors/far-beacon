/* What else the burghers build (commission 17): a mill, a crane, a printer's, and a court of twelve doors for the old. The plans are content/works/burghers.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { loft, sculpt, tube } from '../../shape.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { slab, starPts } from '../cut.js';
import { gable } from '../gable.js';
import { stick } from '../stick.js';
import { banister, edges, slabOf } from '../halls/kit.js';
import {
  SILL,
  T,
  TAU,
  disc,
  flat,
  flights,
  floor,
  foot,
  hung,
  many,
  rail,
  ringSlab,
  room,
  row,
  sack,
  seeded,
  soft,
} from './kit.js';

const oak = (B) => mix(B.L.wood, '#7a4a28', 0.35);
const plaster = (B) => mix(B.C.wall, '#fff8ea', 0.62);
const stuff = (B, low) => {
  const w = B.skin.wall(B, { ground: low });
  return { k: w.k, c: w.c, opt: w.o };
};
const inside = (B) => ({ k: B.K.plain, c: plaster(B), inside: true, frame: B.C.frame });

/* ---------- the windmill ---------- */
const HUB = 11.3;
const SPIN = 0.42;
const mill = {
  low: (i) =>
    i === 0 ? [{ u: 0, y: 0, w: 1.2, h: 2.4, as: 'flat' }] : i % 2 === 0 ? [{ u: 0, y: 1.2, w: 0.9, h: 1.1, as: 'round' }] : [],
  mid: (i) =>
    i === 0
      ? [{ u: 0, y: 0, w: 1.15, h: 2.3, as: 'flat' }]
      : i === 1 || i === 7
        ? [{ u: 0, y: 1.3, w: 0.8, h: 1.0, as: 'round' }]
        : [],
  high: (i) => (i ? [{ u: 0, y: 1.1, w: 0.8, h: 0.9, as: 'round' }] : []),
};
const windmill = {
  outside(B, G) {
    const { K, C } = B,
      wood = oak(B),
      y1 = 3.6 + SILL,
      y2 = 7.6 + SILL,
      top = 11.0;
    ringSlab(B, B.K.stone, B.L.stone, 5.62, 4.95, SILL - 0.015, SILL - 0.015, 8, { uv: 2 });
    const low = many(B, Object.assign(stuff(B, true), { n: 8, r: 5.2, y0: SILL, y1: y1 - 0.2, holes: mill.low, frame: C.frame }));
    B.skin.door(B, (k, g, c, x, y, z, t, o) => low[0](k, g, c, x, y, z, t, o), 0, { y: SILL, h: 3.2 });
    // the walk round it, on brackets
    ringSlab(B, K.wood, wood, 6.0, 3.95, y1, 0.2, 8, { along: true });
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * TAU,
        [s, k] = [Math.sin(a), Math.cos(a)],
        b = ((i + 1.5) / 8) * TAU,
        R = 6.0 / Math.cos(Math.PI / 8) - 0.35;
      stick(B, K.wood, C.frame, s * 5.6, y1 - 1.7, k * 5.6, s * R, y1 - 0.15, k * R, 0.18);
      banister(B, [s * R, y1, k * R], [Math.sin(b) * R, y1, Math.cos(b) * R], rail(K.wood, C.frame, { gap: 0.9 }));
    }
    // the body: boards, narrower as it goes up only above one's head
    const st = stuff(B);
    many(B, Object.assign({}, st, { n: 8, r: 4.08, y0: y1, y1: y2, holes: mill.mid, frame: C.frame }));
    many(B, Object.assign({}, st, { n: 8, r: 4.08, y0: y2, y1: 9.7, holes: mill.high, frame: C.frame }));
    for (const y of [y1 + 0.15, y2, 9.7]) ringSlab(B, K.wood, C.frame, 4.22, 3.9, y + 0.12, 0.24, 8, soft);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * TAU,
        R = 4.12 / Math.cos(Math.PI / 8);
      B.put(
        K.wood,
        P.box(0.22, 9.7 - y1, 0.22),
        C.frame,
        Math.sin(a) * R,
        (9.7 + y1) / 2,
        Math.cos(a) * R,
        { ry: a },
        { along: true, edge: 0 },
      );
    }
    ringSlab(B, K.wood, C.frame, 4.5, 3.9, 9.8, 0.1, 16, soft);
    // the cap: like a boat turned over, its nose to the wind
    const rf = B.skin.roofing(B);
    B.put(rf.k, loft([{ y: 3.2, rx: 0.25, rz: 1.6 }, { y: 2.7, rx: 1.4, rz: 3.0 }, { y: 1.6, rx: 2.9, rz: 3.9 }, { y: 0.4, rx: 3.9, rz: 4.4 }, { y: 0, rx: 4.3, rz: 4.7 }], { seg: B.lite ? 12 : 20, top: true, bottom: false }), rf.c, 0, 9.75, 0, null, Object.assign({}, rf.o)); // prettier-ignore
    if (B.L.snow)
      B.put(
        K.plain,
        loft(
          [
            { y: 0.5, rx: 0.3, rz: 1.7 },
            { y: 0, rx: 1.45, rz: 3.05 },
          ],
          { seg: 14, top: true },
        ),
        '#eef4f8',
        0,
        12.5,
        0,
        null,
        soft,
      );
    B.put(K.wood, P.cyl(0.24, 0.3, 2.4, 10), wood, 0, HUB, 4.5, { rx: Math.PI / 2 }, soft);
    // the tail it is turned by
    for (const s of [-1, 1]) stick(B, K.wood, C.frame, s * 2.2, 10.2, -3.6, s * 0.3, y1 + 0.6, -5.4, 0.16);
    B.skin.finial(B, 0, 12.9, -0.4, 0.9);
    G.turning.push({ at: [0, HUB, 5.72], speed: -SPIN, make: sails });
    crown(B, 0, 12.9, 0.6, 1.2, 1.6);
    perch(B, 3.9, y1, 3.6);
    return 13;
  },
  within(B, G) {
    const { K, C } = B,
      wood = oak(B),
      I = inside(B);
    floor(B, G, 'meal', K.wood, wood);
    floor(B, G, 'stones', K.wood, tone(wood, 1.06), { under: 0 });
    floor(B, G, 'cap', K.wood, wood);
    many(
      B,
      Object.assign({}, I, { n: 8, r: 4.95, y0: 0, y1: 3.34, holes: mill.low, k: K.stone, c: mix(B.L.stone, plaster(B), 0.6) }),
    );
    many(B, Object.assign({}, I, { n: 8, r: 3.94, y0: 3.6, y1: 7.34, holes: mill.mid }));
    many(B, Object.assign({}, I, { n: 8, r: 3.94, y0: 7.6, y1: 9.8, holes: mill.high }));
    // the inside of the cap, with its ribs
    B.put(K.wood, loft([{ y: 0, rx: 4.0, rz: 4.2 }, { y: 1.5, rx: 2.8, rz: 3.7 }, { y: 2.6, rx: 1.3, rz: 2.8 }, { y: 3.0, rx: 0.05, rz: 0.4 }], { seg: 16 }), tone(wood, 0.8), 0, 9.75, 0, null, { edge: 0, uv: 1.4 }); // prettier-ignore
    for (const id of ['cap'])
      edges(G, G.at(id), ([x0, z0, x1, z1]) => banister(B, [x0, 7.6, z0], [x1, 7.6, z1], rail(K.wood, C.frame)));
    // beams under each floor
    for (const y of [3.24, 7.24]) for (const x of [-2.4, 2.4]) B.put(K.wood, P.box(0.26, 0.3, y < 4 ? 8.6 : 7.4), C.frame, x, y, 0, null, { along: true, edge: 0 }); // prettier-ignore
    // two pairs of stones, each in its tun, with the hopper over it; flour runs down a chute to the sacks below
    for (const [x, z] of [
      [0, -2.75],
      [-2.55, 0.35],
      [2.55, 0.35],
    ]) {
      // prettier-ignore
      const big = z < -1;
      B.put(K.wood, P.cyl(big ? 1.05 : 0.6, big ? 1.1 : 0.62, 0.75, 14), tone(wood, 1.15), x, 3.98, z, null, soft);
      for (const y of [3.75, 4.2])
        B.put(
          K.plain,
          raw(new THREE.TorusGeometry(big ? 1.08 : 0.61, 0.03, 5, 20)).rotateX(Math.PI / 2),
          '#4a4a50',
          x,
          y,
          z,
          null,
          flat,
        );
      if (!big) continue;
      B.put(K.wood, raw(new THREE.CylinderGeometry(0.62, 0.16, 0.6, 4, 1, true, Math.PI / 4)), wood, x, 5.1, z, null, {
        edge: 0,
        double: true,
      });
      for (const s of [-1, 1]) stick(B, K.wood, C.frame, x + s * 0.8, 4.3, z, x + s * 0.55, 5.35, z, 0.08);
    }
    stick(B, K.wood, wood, 0, 3.3, -2.9, 0.9, 1.0, -3.4, 0.3);
    sack(B, 1.05, 0, -3.5, 1.05, '#f0e6cc', 1);
    for (const [x, z, i] of [[-3.6, -0.6, 2], [-3.5, 0.3, 3], [-3.9, 1.1, 5]]) sack(B, x, 0, z, 0.9, '#e4d4b0', i); // prettier-ignore
    // flour, on everything a little
    for (const [x, z, r] of [[1.1, -3.3, 0.9], [-3.5, 0.2, 0.7]]) B.put(K.plain, raw(new THREE.CircleGeometry(r, 16)).rotateX(-Math.PI / 2), '#f6f0e0', x, 0.006, z, null, flat); // prettier-ignore
    hung(B, 2.6, 2.5, -1.6, 3.2, B.C.metal);
    hung(B, 0, 6.2, 2.7, 7.3, B.C.metal, 0.12);
    // the great wheel on the shaft of the sails, turning in the middle of it all
    G.turning.push({ at: [0, HUB, 1.0], speed: -SPIN, make: (b) => cog(b, 1.55, 30, b.C.door) });
    B.put(K.wood, P.cyl(0.24, 0.24, 6.6, 10), wood, 0, HUB, 1.2, { rx: Math.PI / 2 }, soft);
  },
  shaft(B, G) {
    const wood = oak(B);
    flights(B, G, B.K.wood, tone(wood, 1.1));
    // the post: the same wind, on its way down
    G.turning.push({
      at: [0, 0, 0],
      axis: 'y',
      speed: SPIN * 3,
      make(b) {
        b.put(b.K.wood, P.box(0.42, 10.4, 0.42), tone(wood, 0.9), 0, 5.2, 0, null, { along: true, edge: 0 });
        for (const y of [1, 3.2, 5.2, 7.1]) b.put(b.K.plain, P.box(0.48, 0.12, 0.48), '#4a4a50', 0, y, 0, null, soft);
        for (const y of [9.35, 9.95]) b.put(b.K.wood, P.cyl(0.52, 0.52, 0.1, 12), b.C.door, 0, y, 0, null, soft);
        for (let i = 0; i < 9; i++) b.put(b.K.wood, P.cyl(0.05, 0.05, 0.6, 5), wood, Math.sin((i / 9) * TAU) * 0.42, 9.65, Math.cos((i / 9) * TAU) * 0.42, null, flat); // prettier-ignore
      },
    });
  },
};
// four sails of laths and cloth, turning about their hub
function sails(b) {
  const { K, C } = b;
  b.put(K.wood, P.cyl(0.42, 0.42, 0.5, 8), C.frame, 0, 0, 0, { rx: Math.PI / 2 }, soft);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4,
      put = (k, w, h, d, c, u, v, z, o) =>
        b.put(
          k,
          raw(P.box(w, h, d))
            .translate(u, v, z)
            .rotateZ(a),
          c,
          0,
          0,
          0,
          null,
          o || soft,
        );
    put(K.wood, 0.2, 5.6, 0.2, C.frame, 0, 2.9, 0);
    for (let j = 0; j < (b.lite ? 5 : 11); j++)
      put(K.wood, 1.5, 0.06, 0.05, C.frame, 0.72, 1.3 + (j * 4.3) / (b.lite ? 4 : 10), 0.05, flat);
    put(K.wood, 0.06, 4.4, 0.05, C.frame, 1.45, 3.45, 0.05, flat);
    // (the cloth half let out)
    put(K.cloth, 1.36, i % 2 ? 4.2 : 2.9, 0.03, i % 2 ? '#f2e8d2' : C.cloth[0], 0.78, i % 2 ? 3.4 : 4.05, 0.0, flat);
  }
}
// a wheel with wooden teeth, about its own z
function cog(b, r, n, c) {
  const { K } = b,
    wood = oak(b);
  b.put(K.wood, raw(new THREE.TorusGeometry(r, 0.13, 6, 30)), c, 0, 0, 0, null, soft);
  for (let i = 0; i < 4; i++) b.put(K.wood, raw(P.box(r * 2, 0.17, 0.12)).rotateZ((i / 4) * Math.PI), wood, 0, 0, 0, null, soft);
  for (let i = 0; i < (b.lite ? n / 2 : n); i++) {
    const a = (i / (b.lite ? n / 2 : n)) * TAU;
    b.put(
      K.wood,
      raw(P.box(0.08, 0.12, 0.34))
        .translate(0, r, -0.12)
        .rotateZ(a),
      tone(wood, 1.2),
      0,
      0,
      0,
      null,
      flat,
    );
  }
}

/* ---------- the crane ---------- */
const WHEEL = [0, 2.42, -1.28]; // its middle
const craneLights = { e: row(2, 5, { y: 3.0, w: 0.9, h: 1.0, as: 'round' }), w: row(3, 5, { y: 1.2, w: 1.0, h: 1.4, as: 'round', bars: 1 }), n: row(2, 4, { y: 3.4, w: 0.9, h: 1.0, as: 'round' }), s: [] }; // prettier-ignore
const hoistLights = { e: row(2, 4.6, { y: 1.1, w: 0.9, h: 1.1, as: 'round' }), w: row(2, 4.6, { y: 1.1, w: 0.9, h: 1.1, as: 'round' }), n: [], s: [{ c: -0.6, y: 0.95, w: 3.0, h: 2.1, as: 'flat', open: 1 }] }; // prettier-ignore
const crane = {
  outside(B, G) {
    const { K, C } = B,
      y1 = 5.6 + SILL,
      y2 = 9.3,
      h = 5.5;
    foot(B, 5.8);
    const low = room(B, Object.assign(stuff(B, true), { hx: h, hz: h, y0: SILL, y1: y1 - 0.2, lights: craneLights, gate: {}, frame: C.frame })); // prettier-ignore
    B.skin.door(B, low.s, 0, { y: SILL, h: 4 });
    B.skin.edge(B, { w: 11.2, d: 11.2, y: y1 - 0.1 });
    const up = room(
      B,
      Object.assign(stuff(B), { hx: h + 0.2, hz: h + 0.2, y0: y1, y1: y2, lights: hoistLights, frame: C.frame }),
    );
    // its bones, straight and slanting
    for (const id of ['s', 'e', 'n', 'w']) {
      for (const u of [-5.55, -2.6, 2.6, 5.55]) if (!(id === 's' && Math.abs(u) < 3)) up[id](K.wood, P.box(0.24, y2 - y1, 0.16), C.frame, u, (y1 + y2) / 2, 0.03, null, { along: true, edge: 0 }); // prettier-ignore
      for (const y of [y1 + 0.14, y2 - 0.14])
        up[id](K.wood, P.box(11.4, 0.26, 0.18), C.frame, 0, y, 0.03, null, { along: true, edge: 0 });
      for (const s of [-1, 1])
        up[id](K.wood, P.box(0.18, 4.2, 0.12), C.frame, s * 4.05, (y1 + y2) / 2, 0.02, { rz: s * 0.62 }, soft);
    }
    gable(B, { y: y2, span: 11.6, len: 11.6, h: 6.2, over: 0.55 });
    B.skin.edge(B, { w: 11.8, d: 11.8, y: y2 });
    // the arm, out over the street, with a rope and something large at the end of it
    B.put(K.wood, P.box(0.5, 0.6, 7.5), oak(B), -0.78, y2 + 1.7, 5.2, null, { along: true, edge: 0 });
    for (const s of [-1, 1]) stick(B, K.wood, C.frame, -0.78 + s * 0.2, y2 - 0.6, 5.7, -0.78, y2 + 1.4, 8.3, 0.24);
    B.put(rfOf(B).k, P.prism(1.7, 0.9, 4.0), rfOf(B).c, -0.78, y2 + 2.0, 7.3, null, rfOf(B).o);
    B.put(K.plain, P.cyl(0.34, 0.34, 0.2, 14), C.metal, -0.78, y2 + 1.25, 8.6, { rz: Math.PI / 2 }, soft);
    stick(B, K.plain, '#cdb88a', -0.78, y2 + 1.2, 8.7, -0.78, 5.0, 8.7, 0.06);
    piano(B, -0.78, 3.7, 8.7);
    B.skin.finial(B, 0, y2 + 6.3, 5.4, 1.1);
    crown(B, 0, y2 + 6.4, 0, 0.9, 1.4);
    void G;
    return y2 + 7.5;
  },
  within(B, G) {
    const { K, C } = B,
      wood = oak(B),
      I = inside(B);
    floor(B, G, 'wheel', K.pave || K.stone, mix(B.L.stone, plaster(B), 0.3), { along: false, uv: 2.4 });
    floor(B, G, 'hoist', K.wood, wood);
    room(
      B,
      Object.assign({}, I, {
        hx: 5.25,
        hz: 5.25,
        y0: 0,
        y1: 5.34,
        lights: craneLights,
        gate: {},
        k: K.stone,
        c: mix(B.L.stone, plaster(B), 0.55),
      }),
    );
    room(B, Object.assign({}, I, { hx: 5.4, hz: 5.4, y0: 5.6, y1: 9.1, lights: hoistLights }));
    for (const x of [-3.2, 3.0]) B.put(K.wood, P.box(0.32, 0.36, 10.5), C.frame, x, 5.16, 0, null, { along: true, edge: 0 });
    edges(G, G.at('hoist'), ([x0, z0, x1, z1]) => banister(B, [x0, 5.6, z0], [x1, 5.6, z1], rail(K.wood, C.frame)));
    // the wheel stands in a frame, and turns, and is not to be hurried
    G.turning.push({ at: WHEEL, ry: Math.PI / 2, speed: 0.35, make: treadwheel });
    for (const s of [-1, 1]) {
      const x = s * 1.05;
      if (s < 0)
        for (const z of [-1, 1])
          stick(B, K.wood, C.frame, x, 0, WHEEL[2] + z * 1.5, x, WHEEL[1] + 0.2, WHEEL[2] + z * 0.12, 0.24);
      else stick(B, K.wood, C.frame, x + 0.9, 5.2, WHEEL[2], x + 0.1, WHEEL[1] - 0.1, WHEEL[2], 0.2);
    }
    // the drum the rope goes round, and the rope: up through the floor, over a block, and out
    B.put(K.wood, P.cyl(0.3, 0.3, 2.9, 12), wood, -0.4, WHEEL[1], WHEEL[2], { rz: Math.PI / 2 }, soft);
    for (let i = 0; i < 6; i++) B.put(K.plain, raw(new THREE.TorusGeometry(0.33, 0.035, 5, 14)).rotateY(Math.PI / 2), '#cdb88a', -1.3 - i * 0.08, WHEEL[1], WHEEL[2], null, flat); // prettier-ignore
    stick(B, K.plain, '#cdb88a', -1.5, WHEEL[1], WHEEL[2] - 0.3, -1.2, 10.4, WHEEL[2] - 0.2, 0.06);
    stick(B, K.plain, '#cdb88a', -1.2, 10.4, WHEEL[2] - 0.2, -0.78, 11.0, 6, 0.06);
    // the roof from within, and the arm lying in it
    for (const s of [-1, 1])
      B.put(K.wood, P.box(8.6, 0.12, 11), tone(wood, 0.82), s * 2.85, 12.2, 0, { rz: -s * 0.82 }, { edge: 0, uv: 1.4 });
    for (const z of [-3.6, 0, 3.6]) for (const s of [-1, 1]) stick(B, K.wood, C.frame, s * 5.3, 9.2, z, 0, 15, z, 0.24); // prettier-ignore
    for (const z of [-3.6, 0, 3.6]) B.put(K.wood, P.box(10.8, 0.28, 0.26), C.frame, 0, 9.3, z, null, { along: true, edge: 0 });
    B.put(K.wood, P.box(0.5, 0.6, 5.0), wood, -0.78, 10.85, 3.2, null, { along: true, edge: 0 });
    B.put(K.wood, P.box(3.1, 0.14, 0.16), C.door, -0.6, 6.62, 5.3, null, { along: true, edge: 0 });
    hung(B, 2.4, 3.6, 1.8, 5, C.metal, 0.17);
    hung(B, 2.2, 8.2, 0, 9.2, C.metal, 0.15);
  },
  shaft(B, G) {
    flights(B, G, B.K.wood, tone(oak(B), 1.1));
    const x = 2.45 * T;
    banister(B, [x, 0.1, 2.4 * T], [x, 4.7, -3 * T], rail(B.K.wood, B.C.frame, { gap: 0.9 }));
  },
};
const rfOf = (B) => B.skin.roofing(B);
// what one walks in: two rims, boards between them, spokes on the far side only
function treadwheel(b) {
  const { K, C } = b,
    wood = oak(b),
    n = b.lite ? 14 : 26,
    r = 2.3;
  for (const z of [-0.6, 0.6]) b.put(K.wood, raw(new THREE.TorusGeometry(r, 0.09, 6, 36)), C.frame, 0, 0, z, null, soft);
  for (let i = 0; i < n; i++) b.put(K.wood, raw(P.box(((TAU * r) / n) * 0.94, 0.06, 1.2)).translate(0, r, 0).rotateZ((i / n) * TAU), i % 2 ? wood : tone(wood, 1.12), 0, 0, 0, null, soft); // prettier-ignore
  for (let i = 0; i < 4; i++)
    b.put(K.wood, raw(P.box(r * 2, 0.16, 0.12)).rotateZ((i / 4) * Math.PI), C.frame, 0, 0, -0.62, null, soft);
}
function piano(B, x, y, z) {
  const { K, C } = B;
  B.put(K.wood, P.box(1.7, 1.25, 0.7), C.door, x, y, z, { ry: 0.25 }, soft);
  B.put(K.plain, P.box(1.45, 0.1, 0.3), '#fbf6e8', x + 0.1, y - 0.02, z + 0.45, { ry: 0.25 }, flat);
  B.put(K.wood, P.box(1.6, 0.1, 0.45), tone(C.door, 0.8), x + 0.1, y - 0.12, z + 0.45, { ry: 0.25 }, soft);
  for (const s of [-1, 1]) stick(B, K.plain, '#cdb88a', x + s * 0.7, y + 0.62, z, x, y + 1.35, z, 0.05);
}

/* ---------- the print shop ---------- */
const shopLights = { s: row(4, 5, { y: 0.95, w: 1.35, h: 1.8, as: 'flat', bars: 3 }, 1.6), e: row(3, 5, { y: 1.1, w: 1.2, h: 1.6, as: 'flat', bars: 2 }), w: row(3, 5, { y: 1.1, w: 1.2, h: 1.6, as: 'flat', bars: 2 }), n: row(2, 4.4, { y: 2.6, w: 1.2, h: 1.1, as: 'flat', bars: 2 }) }; // prettier-ignore
const printer = {
  outside(B) {
    const { K, C } = B,
      y1 = 4.6,
      h = 5.55;
    foot(B, 5.8);
    const low = room(B, Object.assign(stuff(B), { hx: h, hz: h, y0: SILL, y1, lights: shopLights, gate: {}, frame: C.frame }));
    B.skin.door(B, low.s, 0, { y: SILL, h: 4 });
    for (const id of ['s', 'e', 'n', 'w']) for (const y of [SILL + 0.3, y1 - 0.15]) for (const s of [-1, 1]) low[id](K.wood, P.box(4.6, 0.24, 0.14), C.frame, s * 3.2, y, 0.03, null, { along: true, edge: 0 }); // prettier-ignore
    for (const id of ['s', 'e', 'n', 'w'])
      for (const s of [-1, 1])
        low[id](K.wood, P.box(0.26, y1, 0.16), C.frame, s * (h - 0.05), y1 / 2, 0.03, null, { along: true, edge: 0 });
    // two gables to the street, side by side, and between them the sign: an A
    B.skin.edge(B, { w: 11.5, d: 11.5, y: y1 });
    for (const s of [-1, 1]) {
      gable(B, { x: s * 2.85, y: y1, span: 5.7, len: 11.4, h: 4.6, over: 0.12 });
      const f = B.face(s * 2.85, 5.75, 0);
      for (const [y, w] of [[y1 + 0.75, 1.0], [y1 + 2.35, 0.7]]) B.skin.window(B, f, 0, y, w, w * 1.2, {}); // prettier-ignore
    }
    stick(B, K.plain, '#3a3a40', 0, y1 + 0.5, 5.6, 0, y1 + 0.5, 7.2, 0.08);
    const a = B.face(0, 6.8, Math.PI / 2);
    a(K.wood, P.box(1.3, 1.3, 0.12), C.door, 0, y1 - 0.45, 0, null, soft);
    for (const z of [0.08, -0.08]) letterA(B, a, 0, y1 - 0.45, z, 0.95, '#fff4dc');
    crown(B, -2.85, y1 + 4.7, 0, 0.8, 1.3);
    return y1 + 5;
  },
  within(B, G) {
    const { K, C } = B,
      wood = oak(B),
      I = inside(B),
      H = 4.4,
      r = seeded(5);
    floor(B, G, 'shop', K.wood, wood);
    const low = room(B, Object.assign({}, I, { hx: 5.35, hz: 5.35, y0: 0, y1: H, lights: shopLights, gate: {} }));
    slabOf(B, K.wood, tone(wood, 0.86), [-5.4, H, -5.4], [5.4, H + 0.14, 5.4], { along: true, uv: 1.4 });
    for (const x of [-3.6, -1.2, 1.2, 3.6])
      B.put(K.wood, P.box(0.26, 0.3, 10.7), C.frame, x, H - 0.15, 0, null, { along: true, edge: 0 });
    // cases of type along the back, tilted, each with a hundred small boxes
    for (const x of [-3.9, 3.9 - 1.3 * 0, 0.0]) {
      if (!x) continue;
      const w = 3.7,
        z = -4.5;
      B.put(K.wood, P.box(w, 0.95, 0.95), C.door, x, 0.48, z, null, soft);
      B.put(K.wood, P.box(w, 0.1, 1.25), tone(wood, 1.2), x, 1.18, z - 0.02, { rx: 0.42 }, soft);
      if (!B.lite) for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) B.put(K.plain, P.box(0.33, 0.03, 0.22), (i * 3 + j) % 7 === 0 ? '#c8c8cc' : '#4a3626', x + (i - 4) * 0.39, 1.24 - (j - 1.5) * 0.115, z + (j - 1.5) * 0.265, { rx: 0.42 }, flat); // prettier-ignore
    }
    press(B, G.X(5), G.Z(5));
    // the sheets, drying: rows of lines from wall to wall
    for (let i = 0; i < (B.lite ? 3 : 6); i++) {
      const z = -3.4 + i * (B.lite ? 2.8 : 1.32);
      stick(B, K.plain, '#cdb88a', -5.3, 3.72, z, 5.3, 3.72, z, 0.025);
      for (let j = 0; j < 11; j++) if (r() < 0.86) sheet(B, -4.9 + j * 0.98, 3.7, z, (i + j) % 3, 0.12 * (r() - 0.5));
    }
    // and one on the wall that came out well
    low.w(K.wood, P.box(1.5, 1.9, 0.06), C.door, 0, 3.0, 0.04, null, soft);
    hung(B, -2.4, 2.55, 0.6, H - 0.2, C.metal);
    hung(B, 2.6, 2.55, 2.2, H - 0.2, C.metal);
  },
};
function letterA(B, put, x, y, z, s, c) {
  for (const k of [-1, 1]) put(B.K.plain, P.box(0.16 * s, 1.05 * s, 0.03), c, x + k * 0.23 * s, y, z, { rz: k * 0.42 }, flat);
  put(B.K.plain, P.box(0.5 * s, 0.13 * s, 0.03), c, x, y - 0.16 * s, z, null, flat);
}
// a sheet with three pictures: a sun, a fish, a house (the last a little crooked)
function sheet(B, x, y, z, i, a) {
  const { K, C } = B,
    ink = '#2e2a30',
    put = B.face(x, z, a);
  put(K.cloth, raw(new THREE.PlaneGeometry(0.72, 0.96)), '#fbf6e6', 0, y - 0.5, 0, null, { edge: 0, ink: 0, double: true });
  if (B.lite) return;
  put(K.plain, slab(starPts(0.14, 10, 0.6), 0.008), i ? ink : C.cloth[0], 0, y - 0.2, 0.004, null, flat);
  put(K.plain, slab([[-0.2, 0], [-0.05, 0.08], [0.1, 0.02], [0.2, 0.09], [0.2, -0.09], [0.1, -0.02], [-0.05, -0.08]], 0.008), ink, 0, y - 0.46, 0.004, null, flat); // prettier-ignore
  put(K.plain, slab([[-0.13, -0.12], [0.13, -0.12], [0.13, 0.04], [0, 0.16], [-0.13, 0.04]], 0.008), i === 1 ? C.cloth[1] : ink, 0, y - 0.76, 0.004, { rz: 0.09 }, flat); // prettier-ignore
}
function press(B, x, z) {
  const { K, C } = B,
    wood = oak(B);
  for (const s of [-1, 1]) B.put(K.wood, P.box(0.34, 2.9, 0.5), C.door, x + s * 0.95, 1.45, z, null, { along: true, edge: 0 });
  B.put(K.wood, P.box(2.5, 0.42, 0.62), C.door, x, 2.75, z, null, { along: true, edge: 0 });
  B.put(K.wood, P.box(1.6, 0.34, 0.56), tone(C.door, 0.85), x, 1.95, z, null, soft);
  B.put(K.plain, P.cyl(0.13, 0.13, 1.1, 10), C.metal, x, 2.1, z, null, soft);
  for (let i = 0; i < 6; i++)
    B.put(
      K.plain,
      raw(new THREE.TorusGeometry(0.14, 0.025, 4, 12)).rotateX(Math.PI / 2),
      tone(C.metal, 0.8),
      x,
      2.12 + i * 0.08,
      z,
      null,
      flat,
    );
  stick(B, K.wood, wood, x, 1.68, z, x - 1.0, 1.62, z + 0.95, 0.09);
  B.put(K.wood, P.box(0.95, 0.2, 0.75), wood, x, 1.32, z, null, soft);
  // the bed, that runs in and out, and the paper on it
  B.put(K.wood, P.box(1.0, 0.16, 2.3), tone(wood, 1.15), x, 0.92, z + 0.2, null, soft);
  for (const s of [-1, 1]) for (const e of [-1, 1]) B.put(K.wood, P.box(0.14, 0.85, 0.14), wood, x + s * 0.4, 0.42, z + 0.2 + e * 0.95, null, soft); // prettier-ignore
  B.put(K.plain, P.box(0.7, 0.03, 0.9), '#fbf6e6', x, 1.02, z + 0.85, null, flat);
  for (const s of [-1, 1])
    B.put(
      K.plain,
      sculpt(8, 6, (a, b, c) => [a * 0.13, Math.abs(b) * 0.2, c * 0.13]),
      '#2e2a30',
      x + s * 0.2,
      1.04,
      z + 1.15,
      null,
      flat,
    );
}

/* ---------- the court of twelve doors ---------- */
const almshouse = {
  outside(B, G) {
    const { K, C } = B,
      hx = G.W / 2,
      hz = G.D / 2,
      deep = 3 * T - 0.25,
      H = 3.0,
      r = seeded(3),
      st = stuff(B);
    // ---- the ground: brick paths, beds with box round them, a pear tree
    B.put(K.pave || K.stone, P.box(hx * 2 - 5.8, 0.3, hz * 2 - 3.4), mix(B.L.stone, C.roof, 0.3), 0, SILL - 0.15, 1.6, null, {
      uv: 2,
      edge: 0,
    });
    // ---- three rows of small houses, their backs to the town
    const rowOfHouses = (x, z, len, ry, n) => {
      const put = B.face(x, z, ry),
        doorPut = (dx, dz) => (k, g, c, a, b, d, t, o) => put(k, g, c, a + dx, b, (d || 0) + dz, t, o);
      put(st.k, P.box(len, H, deep), st.c, 0, SILL + H / 2, 0, null, st.opt);
      const [gx, gz] = [x, z];
      gable(B, { x: gx, z: gz, ry: ry + Math.PI / 2, y: SILL + H, span: deep, len: len, h: 2.3, over: 0.3 });
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * len,
          face = doorPut(u, deep / 2),
          c = i % 2 ? C.door : mix(C.shutter || C.door, C.door, 0.2);
        face(K.wood, P.box(0.95, 2.05, 0.08), c, -0.45, SILL + 1.02, 0.03, null, soft);
        face(K.plain, P.box(1.2, 0.14, 0.2), C.frame, -0.45, SILL + 2.15, 0.06, null, soft);
        face(K.plain, P.ball(0.05, 6, 5), C.metal, -0.12, SILL + 1.0, 0.1, null, flat);
        // (a number over each, in dots, and a pot beside it)
        for (let q = 0; q <= i % 4; q++)
          face(K.plain, P.ball(0.035, 5, 4), '#fff4dc', -0.45 + (q - (i % 4) / 2) * 0.12, SILL + 2.16, 0.18, null, flat);
        B.skin.window(B, face, 0.75, SILL + 1.45, 0.8, 0.95, {});
        put(K.plain, P.cyl(0.18, 0.13, 0.3, 10), C.roof, u - 1.15, SILL + 0.15, deep / 2 + 0.3, null, soft);
        if (!B.lite) put(K.plain, P.blob(0.24), ['#5c8a44', '#6a9a4c'][i % 2], u - 1.15, SILL + 0.45, deep / 2 + 0.3, null, soft), put(K.plain, P.blob(0.1), C.flowers[i % C.flowers.length], u - 1.1, SILL + 0.66, deep / 2 + 0.36, null, flat); // prettier-ignore
        if (i % 2) {
          put(K.wall, P.box(0.5, 1.5, 0.5), mix(C.roof, B.L.stone, 0.4), u + 0.9, SILL + H + 2.1, 0, null, soft);
          const [sx, sz] = [x + Math.cos(ry) * (u + 0.9), z - Math.sin(ry) * (u + 0.9)];
          if (r() < 0.6) B.smoke(sx, SILL + H + 3.1, sz);
        }
        // seen from the street: a small window high up in each back
        put(K.glass, raw(P.box(0.5, 0.5, 0.05)), C.light, u, SILL + 2.0, -deep / 2 - 0.01, null, flat);
      }
    };
    rowOfHouses(0, -hz + deep / 2 + 0.2, hx * 2 - 0.5, 0, 6);
    rowOfHouses(-hx + deep / 2 + 0.2, (deep + 0.2) / 2, hz * 2 - deep - 0.7, Math.PI / 2, 3);
    rowOfHouses(hx - deep / 2 - 0.2, (deep + 0.2) / 2, hz * 2 - deep - 0.7, -Math.PI / 2, 3);
    // ---- the gatehouse
    const z0 = hz - 2 * T + 0.1,
      z1 = hz - 0.25;
    for (const s of [-1, 1]) slabOf(B, st.k, st.c, [s * 1.5 * T, SILL, z0], [s * 4.55 * T, SILL + H, z1], st.opt);
    slabOf(B, st.k, st.c, [-1.5 * T, SILL + 2.75, z0], [1.5 * T, SILL + H + 1.5, z1], st.opt);
    for (const s of [-1, 1])
      slabOf(B, st.k, st.c, [s * 1.5 * T, SILL + H, z0], [s * (1.5 * T + 0.35), SILL + H + 1.5, z1], st.opt);
    for (const s of [-1, 1])
      B.put(
        rfOf(B).k,
        P.prism(2.7, 1.5, 3.1 * T),
        rfOf(B).c,
        s * 3.05 * T,
        SILL + H,
        (z0 + z1) / 2,
        { ry: Math.PI / 2 },
        rfOf(B).o,
      );
    gable(B, { y: SILL + H + 1.5, z: (z0 + z1) / 2, span: 3 * T + 0.7, len: z1 - z0, h: 2.3, over: 0.25 });
    B.skin.window(B, B.face(0, z1, 0), 0, SILL + H + 0.75, 1.1, 1.0, {});
    B.skin.window(B, B.face(0, z0, Math.PI), 0, SILL + H + 0.75, 1.1, 1.0, {});
    for (const z of [z0, z1]) B.put(K.wood, P.box(3 * T, 0.24, 0.2), C.frame, 0, SILL + 2.66, z, null, soft);
    B.skin.finial(B, 0, SILL + H + 3.9, (z0 + z1) / 2, 0.8);
    // two leaves of a gate that has stood open since it was hung
    for (const s of [-1, 1]) B.put(K.wood, P.box(0.09, 2.5, 1.7), C.door, s * (1.5 * T - 0.1), SILL + 1.25, z1 - 1.0, null, soft);
    crown(B, 0, SILL + H + 4, (z0 + z1) / 2, 0.7, 1.2);
    garden(B, G);
    return SILL + 9;
  },
  within(B, G) {
    // (only what is too small to be seen from the street: the cushions)
    const { K, C } = B;
    for (const [x, y] of [[5.4, 3], [8.6, 3]]) B.put(K.cloth, P.box(0.44, 0.09, 0.4), C.cloth[x > 6 ? 1 : 0], G.X(x + 0.72), 0.5, G.Z(y + 0.5), null, soft); // prettier-ignore
    for (const x of [3, 11])
      B.put(K.cloth, P.box(0.4, 0.09, 0.44), C.cloth[2 % C.cloth.length], G.X(x + 0.5), 0.5, G.Z(x > 6 ? 6.6 : 7.2), null, soft);
  },
};
function garden(B, G) {
  const { K, C } = B,
    { X, Z } = G,
    L = G.at('court'),
    r = seeded(12),
    y = SILL;
  G.each(L, (px, py, l) => {
    if (l !== 'G') return;
    const x = X(px + 0.5),
      z = Z(py + 0.5);
    B.put(K.plain, P.box(T, 0.16, T), '#6a4a34', x, y + 0.08, z, null, flat);
    for (let i = 0; i < (B.lite ? 2 : 7); i++) {
      const [a, b] = [x + (r() - 0.5) * 0.9, z + (r() - 0.5) * 0.9],
        h = 0.3 + r() * 0.35;
      B.put(
        K.plain,
        sculpt(6, 5, (p, q, s) => [p * 0.17, q * h * 0.5 + h * 0.5, s * 0.17]),
        ['#5c8a44', '#6f9f50', '#4c7a40'][i % 3],
        a,
        y + 0.12,
        b,
        null,
        flat,
      );
      B.put(K.plain, P.blob(0.09), C.flowers[(px + py + (i >> 1)) % C.flowers.length], a, y + 0.14 + h, b, null, flat);
    }
  });
  // low box hedges about each pair of beds
  for (const [x0, x1] of [
    [5, 7],
    [8, 10],
  ])
    for (const [y0, y1] of [
      [5, 7],
      [8, 9],
    ]) {
      // prettier-ignore
      for (const q of [y0, y1]) B.put(K.plain, P.box((x1 - x0) * T, 0.34, 0.2), '#3f6a3a', (X(x0) + X(x1)) / 2, y + 0.17, Z(q), null, soft);
      for (const q of [x0, x1])
        B.put(K.plain, P.box(0.2, 0.34, (y1 - y0) * T), '#3f6a3a', X(q), y + 0.17, (Z(y0) + Z(y1)) / 2, null, soft);
    }
  const x = X(7.5),
    z = Z(7.5);
  B.put(K.wood, tube([[0, 0, 0, 0.26], [0.1, 1.2, 0.05, 0.17], [-0.1, 2.6, 0, 0.12]], { seg: 8, smooth: 2 }), '#6a4c36', x, y, z, null, soft); // prettier-ignore
  for (const [a, b, c, s] of [[0, 3.4, 0, 1.3], [0.9, 2.9, 0.4, 0.9], [-0.9, 2.8, -0.3, 0.95], [0, 2.9, 0.9, 0.8]]) B.put(K.plain, sculpt(B.lite ? 8 : 14, B.lite ? 6 : 10, (p, q, w) => { const k = s * (1 + 0.07 * Math.sin(p * 5 + a * 3) * Math.cos(w * 4 + q * 3)); return [p * k, q * k * 0.88, w * k]; }), a ? '#6f9f50' : '#5c8a44', x + a, y + b, z + c, null, { edge: 0, ink: 0.5 }); // prettier-ignore
  for (let i = 0; i < (B.lite ? 4 : 12); i++) B.put(K.plain, P.ball(0.1, 6, 5), '#e8c04a', x + Math.sin(i * 2.4) * 1.3, y + 2.5 + (i % 4) * 0.35, z + Math.cos(i * 2.4) * 1.2, null, flat); // prettier-ignore
  // the pump
  const [u, v] = [X(4.6), Z(9.6)];
  B.put(K.wood, P.box(0.32, 1.5, 0.32), C.door, u, y + 0.75, v, null, soft);
  stick(B, K.plain, C.metal, u, y + 1.35, v, u + 0.55, y + 0.95, v + 0.1, 0.06);
  stick(B, K.plain, C.metal, u, y + 1.0, v, u, y + 0.92, v + 0.4, 0.08);
  B.put(K.stone, P.box(0.7, 0.34, 0.6), B.L.stone, u, y + 0.17, v + 0.55, null, soft);
}
export { almshouse, crane, printer, windmill };
