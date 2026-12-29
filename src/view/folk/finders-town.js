/* The finders' streets (commission 15): doors and lids and flagstones laid down as they came; stalls of things sorted by what they
   might be; a bath with beans in it; and in the four corners of the square the heap itself, sorted, with a board on each part, for
   anybody to bring to and choose from. Flags from everything to everything. Round the town a wall of bedheads, doors and wheels. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { loft, sculpt, tube } from '../shape.js';
import { mix, tone } from './colour.js';
import { board, bright, chair, chairs, door, flags, relic, rust } from './finders.js';
import { stick } from './stick.js';
import { pave } from './street.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
// a heap of one sort of thing: 0 pots and kettles, 1 wheels and hoops, 2 chairs, 3 rolls of cloth and books
function heap(T, put, sort, big) {
  const { K, B } = T,
    n = (T.lite ? 5 : 12) * (big ? 1.6 : 1),
    R = big ? 1.7 : 1;
  put(K.plain, sculpt(12, 6, (a, b, c) => [a * R * (1 + 0.1 * Math.sin(a * 6)), Math.max(0, b) * R * 0.62, c * R]), tone(board(B), 0.62), 0, 0, 0, null, { ink: 0.5, edge: 0 }); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      q = R * 0.94 * Math.sqrt((i + 0.4) / n),
      x = Math.sin(a) * q,
      z = Math.cos(a) * q,
      y = R * 0.62 * Math.sqrt(Math.max(0, 1 - (q / R) ** 2)),
      t = { rx: Math.sin(i * 3) * 0.6, rz: Math.cos(i * 2) * 0.6 },
      c = bright(B, i);
    if (sort === 0) {
      const s = 0.17 + (i % 4) * 0.035;
      put(
        K.plain,
        sculpt(9, 6, (p, r, d) => [p * s, Math.min(0.72, r) * s, d * s]),
        i % 3 ? c : rust(B),
        x,
        y + s * 0.6,
        z,
        t,
        soft,
      );
      if (!T.lite) put(K.plain, tube([[s * 0.8, 0, 0, 0.035], [s * 1.5, s * 0.4, 0, 0.03], [s * 1.8, s * 1.1, 0, 0.022]], { seg: 5, smooth: 1 }), i % 3 ? c : rust(B), x, y + s * 0.6, z, t, flat); // prettier-ignore
    } else if (sort === 1) {
      const s = 0.28 + (i % 3) * 0.09;
      put(K.wood, raw(new THREE.TorusGeometry(s, 0.045, 5, 14)), i % 3 ? board(B) : c, x, y + s * 0.5, z, { ...t, ry: i }, soft);
      if (!T.lite)
        for (const e of [0, 1])
          put(
            K.wood,
            P.box(s * 1.9, 0.035, 0.035),
            board(B),
            x,
            y + s * 0.5,
            z,
            { rx: t.rx, rz: t.rz + (e * Math.PI) / 2, ry: i },
            flat,
          );
    } else if (sort === 2) {
      if (i % 2 === 0) chair(B, put, x, y - 0.12, z, { rx: t.rx, rz: t.rz * 1.4, ry: i }, i);
    } else {
      const s = 0.1 + (i % 3) * 0.03;
      if (i % 2) put(K.cloth, raw(P.cyl(s, s, 0.75, 8)).rotateZ(Math.PI / 2), c, x, y + s, z, { ry: i }, soft);
      else put(K.plain, P.box(0.34, 0.11, 0.26), c, x, y + 0.07, z, { ...t, ry: i }, { ink: 0.6, edge: 0 });
    }
  }
}
const sign = (T, put, x, y, z, i, w) => {
  const { K, B } = T;
  put(K.wood, P.box(0.09, y + 0.2, 0.09), board(B), x, (y + 0.2) / 2, z, null, { along: true, edge: 0 });
  put(K.plain, P.box(w, 0.42, 0.07), bright(B, i), x, y, z + 0.07, { rz: 0.06 * (i % 2 ? 1 : -1) }, { ink: 0.7 });
  for (const e of [0.07, -0.07])
    put(K.plain, P.box(w * (0.72 + e * 2), 0.05, 0.02), '#f6eeda', x, y + e, z + 0.115, { rz: 0.06 * (i % 2 ? 1 : -1) }, flat);
};
const things = {
  // shelves, and on them things that are not anything yet
  shelves(T, put, r) {
    const { K, B } = T;
    for (const s of [-1, 1]) put(K.wood, P.box(0.09, 2.1, 0.5), board(B), s * 1.05, 1.05, -0.95, null, { along: true, edge: 0 });
    for (let j = 0; j < 4; j++) {
      const y = 0.25 + j * 0.56;
      put(K.wood, P.box(2.2, 0.06, 0.52), board(B), 0, y, -0.95, { rz: 0.01 * (j % 2 ? 1 : -1) }, soft);
      for (let i = 0; i < (T.lite ? 2 : 5); i++) {
        const s = 0.09 + r() * 0.05,
          x = (i / (T.lite ? 1 : 4) - 0.5) * 1.8;
        put(
          K.plain,
          (i + j) % 3 ? P.cyl(s, s * 0.8, s * 2.4, 7) : P.box(s * 2.2, s * 2, s * 2),
          bright(B, i + j),
          x,
          y + 0.03 + s * 1.15,
          -0.95,
          null,
          { ink: 0.6, edge: 0 },
        );
      }
    }
  },
  // a bath, and beans up a bedhead
  bath(T, put) {
    const { K, B } = T;
    put(K.plain, loft([{ y: 0.72, rx: 0.95, rz: 0.46 }, { y: 0.66, rx: 0.88, rz: 0.4 }, { y: 0.2, rx: 0.68, rz: 0.3 }, { y: 0.14, rx: 0.5, rz: 0.2 }], { seg: 14 }), '#eceae2', 0, 0, -0.8, null, soft); // prettier-ignore
    put(
      K.plain,
      raw(new THREE.CircleGeometry(1, 14))
        .rotateX(-Math.PI / 2)
        .scale(0.86, 1, 0.39),
      '#5a4434',
      0,
      0.6,
      -0.8,
      null,
      flat,
    );
    for (const x of [-0.5, 0.5]) for (const z of [-1, -0.6]) put(K.plain, P.ball(0.09, 6, 5), '#d0a45a', x, 0.1, z, null, flat);
    for (let i = 0; i < (T.lite ? 3 : 7); i++) put(K.plain, sculpt(6, 5, (a, b, c) => [a * 0.17, b * 0.2, c * 0.15]), ['#5f9a4a', '#7fae52', '#4a8450'][i % 3], (i / 6 - 0.5) * 1.4, 0.72 + (i % 3) * 0.12, -0.8, null, { ink: 0.5, edge: 0 }); // prettier-ignore
    for (let i = 0; i < 5; i++) put(K.wood, P.box(0.05, 1.5, 0.05), board(B), (i / 4 - 0.5) * 1.6, 0.95, -1.32, null, flat);
    put(K.wood, P.box(1.8, 0.1, 0.07), board(B), 0, 1.7, -1.32, null, soft);
  },
  // somebody has stacked these
  stack(T, put) {
    const B = Object.assign({}, T.B, { put });
    chairs(B, 0, 0, -0.75, T.lite ? 3 : 6);
  },
  // a table of small things with a board: bring one, take one
  swap(T, put) {
    const { K, B } = T;
    for (const s of [-1, 1])
      put(K.plain, P.cyl(0.32, 0.32, 0.8, 9), s > 0 ? rust(B) : bright(B, 1), s * 0.75, 0.4, -0.8, null, soft);
    put(K.wood, P.box(2.2, 0.09, 0.85), at(B, 2), 0, 0.85, -0.8, null, { along: true, edge: 0 });
    for (let i = 0; i < (T.lite ? 3 : 8); i++) put(K.plain, i % 2 ? P.cyl(0.07, 0.05, 0.16, 7) : P.box(0.18, 0.08, 0.13), bright(B, i), (i / 7 - 0.5) * 1.8, 0.96, -0.8 + (i % 3) * 0.2 - 0.2, { ry: i }, { ink: 0.5, edge: 0 }); // prettier-ignore
    sign(T, put, 0.95, 1.85, -1.3, 0, 0.95);
  },
};
const at = (B, i) => bright(B, i);
const town = {
  things,
  paving(T) {
    const { K, B, L, ts, c, W, lite } = T,
      size = W * ts,
      o = T.at(c),
      dirt = mix(L.earth, board(B), 0.25);
    K.ground.add(P.box(size, 0.1, size), dirt, { y: 0.05 }, { uv: 3, jitter: 0.02 });
    for (const [w, d] of [
      [3.1 * ts, size],
      [size, 3.1 * ts],
    ])
      K.plain.add(P.box(w, 0.1, d), tone(dirt, 0.94), { x: w < d ? o : 0, y: w > d ? 0.07 : 0.075, z: w < d ? 0 : o }, flat);
    pave(T, 13 * ts + 0.06, 0.09, tone(dirt, 0.94), 'plain');
    // what was to hand: flags, doors laid flat, lids; close, but no two the same
    const step = lite ? 2.7 : 1.62,
      half = 1.42 * ts,
      sq = 6.2 * ts,
      far = size / 2 - 0.6;
    let i = 0;
    for (let x = -far; x < far; x += step)
      for (let z = -far; z < far; z += step) {
        i++;
        const px = x + 0.16 * Math.sin(i * 7.1),
          pz = z + 0.16 * Math.cos(i * 5.3),
          a = Math.abs(px - o),
          b = Math.abs(pz - o);
        if (!(a < half || b < half || (a < sq && b < sq))) continue;
        const k = Math.floor(Math.abs(Math.sin(i * 12.9898) * 43758.5)) % 11,
          y = 0.14 + (i % 3) * 0.004,
          ry = 0.12 * Math.sin(i * 3.3) + (k % 2 ? Math.PI / 2 : 0),
          s = step * 0.93;
        if (k < 2) {
          // a lid
          K.plain.add(P.cyl(s * 0.46, s * 0.46, 0.03, 12), k ? rust(B) : mix(bright(B, i), L.stone, 0.5), { x: px, y, z: pz }, flat);
          if (!lite) K.plain.add(raw(new THREE.RingGeometry(s * 0.28, s * 0.33, 12)).rotateX(-Math.PI / 2), tone(dirt, 0.7), { x: px, y: y + 0.021, z: pz }, flat);
        } else if (k < 4) {
          // a door
          K.wood.add(P.box(s * 0.98, 0.03, s * 0.56), mix(bright(B, i), board(B), 0.5), { x: px, y, z: pz, ry }, { uv: 1, edge: 0, ink: 0 });
          if (!lite) for (const e of [-1, 1]) K.plain.add(P.box(s * 0.32, 0.032, s * 0.32), mix(tone(bright(B, i), 0.7), tone(board(B), 0.7), 0.5), { x: px + Math.cos(ry) * e * s * 0.23, y: y + 0.002, z: pz - Math.sin(ry) * e * s * 0.23, ry }, flat); // prettier-ignore
        } else K.plain.add(P.box(s * (0.8 + (k % 3) * 0.08), 0.03, s * (0.96 - (k % 4) * 0.07)), mix(L.stone, k % 5 ? '#ffffff' : bright(B, i), k % 5 ? 0.06 + (k % 4) * 0.05 : 0.3), { x: px, y, z: pz, ry }, flat); // prettier-ignore
      }
  },
  square(T) {
    const { B, c, ts, open, lite } = T,
      A = T.at(c),
      X = Object.assign({}, B, { put: T.stand(0, 0, 0), face: (x, z, ry) => T.stand(x, z, ry) });
    // the heap, in four sorts
    for (let i = 0; i < 4; i++) {
      const x = c + (i % 2 ? 1 : -1) * 4.4,
        y = c + (i > 1 ? 1 : -1) * 4.4;
      if (!open(Math.round(x), Math.round(y))) continue;
      const px = T.at(x),
        pz = T.at(y),
        put = T.stand(px, pz, Math.atan2(A - px, A - pz));
      heap(T, put, i, true);
      sign(T, put, 1.5, 2.2, 0.8, i, 1.3);
    }
    // a pole in each, and flags across from one to the next
    const p = [-1, 1].flatMap((a) => [-1, 1].map((b) => [A + a * 4.4 * ts, A + b * 4.4 * ts]));
    for (const [x, z] of p) stick(X, T.K.wood, board(B), x, 0, z, x, 7.4, z, 0.16);
    [[0, 1], [1, 3], [3, 2], [2, 0], [0, 3], [1, 2]].slice(0, lite ? 4 : 6).forEach(([a, b], i) => flags(X, p[a][0], 7.2, p[a][1], p[b][0], 7.2, p[b][1], i < 4 ? 14 : 20, i)); // prettier-ignore
    if (!lite) relic(X, 1, p[0][0] + 1.6, 0.1, p[0][1] - 0.6, 2.4, 0.8, 0.1);
  },
  wall(T, B, ts) {
    const { K } = T,
      i = Math.round(Math.abs(B.b.cx * 0.7 + B.b.cz * 1.1)),
      w = B.skin.wall(B, {});
    B.put(w.k, P.box(ts + 0.02, 5.3, 0.7), w.c, 0, -0.5, 0, null, w.o);
    const n = T.lite ? 2 : 3;
    for (let k = 0; k < n; k++)
      for (const s of [-1, 1]) {
        const x = ((k + 0.5) / n - 0.5) * ts,
          put = B.face(x, s * 0.35, s > 0 ? 0 : Math.PI);
        if ((k + i) % 4 === 3) put(K.wood, raw(new THREE.TorusGeometry(0.55, 0.07, 6, 14)), board(B), 0, 1.5, 0.08, null, soft);
        else door(B, put, 0, 0.1, 0.05, (ts / n) * 0.84, 2.25 + 0.3 * Math.sin(k * 2 + i), i + k + (s > 0 ? 2 : 0));
      }
    // on top whatever would keep a goat out
    for (let k = 0; k < (T.lite ? 2 : 4); k++) {
      const x = ((k + 0.5) / (T.lite ? 2 : 4) - 0.5) * ts,
        h = 0.5 + ((k * 3 + i) % 4) * 0.22;
      B.put(
        K.wood,
        P.box(0.14, h, 0.14),
        (k + i) % 3 ? board(B) : bright(B, k),
        x,
        2.15 + h / 2,
        0,
        { rz: 0.09 * Math.sin(k * 3 + i) },
        { along: true, edge: 0 },
      );
    }
    B.put(K.wood, P.box(ts + 0.02, 0.13, 0.86), board(B), 0, 2.2, 0, null, soft);
  },
  gate(T, B, tw) {
    const { K, L } = T,
      w = B.skin.wall(B, null),
      i = Math.round(Math.abs(B.b.cx) + Math.abs(B.b.cz));
    B.put(K.stone, P.box(tw, 3.4, tw), L.stone, 0, -1.4, 0, null, { uv: 2.5 });
    let y = 0.2;
    [1, 0.86, 0.7].forEach((q, k) => {
      B.put(
        w.k,
        P.box(tw * q, 2.6, tw * q),
        mix(w.c, bright(B, i + k), 0.4),
        0.1 * k,
        y + 1.3,
        0,
        { ry: 0.12 * (k % 2 ? 1 : -1) },
        w.o,
      );
      y += 2.6;
    });
    relic(B, i, 0.2, y - 0.05, 0, 2.6, 0, 0.06);
    stick(B, K.wood, board(B), 0.2, y, 0, 0.3, y + 4, 0, 0.14);
    B.put(
      K.cloth,
      raw(new THREE.PlaneGeometry(1.7, 0.95)).translate(0.9, 0, 0),
      bright(B, i),
      0.3,
      y + 3.4,
      0,
      { ry: 0.4 },
      flat,
    );
  },
};
export { town };
