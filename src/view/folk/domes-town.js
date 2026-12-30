/* The dome people's streets (commission 15): pale six-sided stones with moss between them; beds under glass, water in a round basin,
   a bench inside a bubble; and in the square a ring of tall leaves that open to the sun. Round the town a low smooth wall with
   a hedge on it, and gate posts that are two doors one behind the other. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { mix } from './colour.js';
import { bubble } from './bubble.js';
import { leaves, pale, shade, tuft } from './domes.js';
import { pave } from './street.js';

const flat = { edge: 0, ink: 0 };
const PANE = { ownUv: true, edge: 0 };
const smooth = { edge: 0 };
const small = (T, put, r, x, y, z, i) =>
  put(T.K.bubble, bubble(r, r, r, -0.3, 1, y, r), leaves(T.B, i), x, y + r * 0.3, z, null, PANE);
const things = {
  // a bed under a glass bell
  bell(T, put) {
    const { K, B } = T;
    put(K.plain, P.cyl(0.95, 1.05, 0.45, 16), pale(B), 0, 0.22, -0.7, null, smooth);
    small(T, put, 0.9, 0, 0.45, -0.7, 0);
  },
  // long troughs with something growing in rows
  troughs(T, put) {
    const { K, B } = T;
    for (const s of [0, 1]) {
      put(K.plain, P.box(2.4, 0.42, 0.55), pale(B), 0, 0.21 + s * 0.5, -0.45 - s * 0.55, null, smooth);
      for (let i = 0; i < (T.lite ? 4 : 7); i++)
        put(K.plain, tuft(0.42, 0.4 + (i % 3) * 0.14, 0.4), leaves(B, i + s), (i / (T.lite ? 3 : 6) - 0.5) * 2, 0.42 + s * 0.5, -0.45 - s * 0.55, null, { ink: 0.5 }); // prettier-ignore
    }
  },
  // a round basin that catches the rain
  basin(T, put) {
    const { K, B } = T;
    put(K.plain, P.cyl(0.95, 0.7, 0.6, 18), pale(B), 0, 0.3, -0.7, null, smooth);
    put(K.plain, P.cyl(0.8, 0.8, 0.05, 18), '#8fc4c8', 0, 0.6, -0.7, null, flat);
    put(K.plain, P.cyl(0.05, 0.07, 1.5, 8), pale(B), 0, 0.9, -1.3, null, smooth);
    put(K.plain, raw(new THREE.SphereGeometry(0.5, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2)).rotateX(Math.PI), shade(B), 0, 2.0, -1.3, null, smooth); // prettier-ignore
  },
  // two seats in half a bubble, turned to one another
  seat(T, put) {
    const { K, B, C } = T;
    put(
      K.panes,
      raw(new THREE.SphereGeometry(1.25, 14, 8, Math.PI, Math.PI, 0, Math.PI / 2)),
      leaves(B, 2),
      0,
      0.1,
      -0.35,
      null,
      smooth,
    );
    put(K.plain, raw(new THREE.TorusGeometry(1.25, 0.07, 6, 18, Math.PI)), pale(B), 0, 0.1, -0.35, null, smooth);
    for (const s of [-1, 1]) {
      put(K.plain, P.cyl(0.3, 0.24, 0.42, 12), pale(B), s * 0.55, 0.25, -0.7, null, smooth);
      put(K.plain, P.cyl(0.29, 0.29, 0.08, 12), C.cloth[s > 0 ? 0 : 1], s * 0.55, 0.5, -0.7, null, { ink: 0.5 });
    }
  },
};
const town = {
  things,
  paving(T) {
    const { K, C, L, ts, c, W, at, lite } = T,
      size = T.span,
      stone = mix(L.stone, pale(T.B), 0.55),
      moss = mix(leaves(T.B, 0), L.earth, 0.35);
    K.ground.add(P.box(size, 0.1, size), mix(L.stone, moss, 0.35), { y: 0.05 }, { uv: 3, jitter: 0.02 });
    for (const [w, d] of [
      [3.1 * ts, size],
      [size, 3.1 * ts],
    ])
      K.plain.add(P.box(w, 0.1, d), moss, { x: w < d ? at(c) : 0, y: w > d ? 0.07 : 0.075, z: w < d ? 0 : at(c) }, flat);
    pave(T, 13 * ts, 0.09, moss, 'plain');
    // six-sided stones, close together, a few of them left out for something to grow
    const hex = (x, z, r, y, i) => {
      const out = (i * 7919) % 17;
      if (!out && !lite && !T.open(Math.round((x - at(0)) / ts), Math.round((z - at(0)) / ts))) return; // (not under a building)
      if (!out && !lite) return void K.plain.add(tuft(r * 1.2, 0.16, r * 1.2), leaves(T.B, i), { x, y: 0.12, z }, flat);
      K.plain.add(
        raw(P.cyl(r, r, 0.04, 6)),
        mix(stone, i % 3 ? '#ffffff' : C.cloth[i % C.cloth.length], i % 3 ? 0.08 : 0.07),
        { x, y, z },
        flat,
      );
    };
    const R = lite ? 2.05 : 1.36,
      dx = R * 1.79,
      dz = R * 1.55,
      far = size / 2 - 0.5,
      half = 1.55 * ts - R * 0.5,
      sq = 6.4 * ts - R * 0.5;
    let i = 0;
    for (let v = -Math.floor((far * 2) / dz / 2); v * dz < far; v++)
      for (let u = -Math.floor((far * 2) / dx / 2); u * dx < far; u++) {
        const x = u * dx + (v & 1 ? dx / 2 : 0),
          z = v * dz,
          a = Math.abs(x - at(c)),
          b = Math.abs(z - at(c));
        i++;
        if (!(a < half || b < half || (a < sq && b < sq))) continue;
        hex(x, z, R * 0.95, 0.145, i);
      }
  },
  square(T) {
    const { K, B, at, c, open } = T;
    // tall leaves of glass that follow the sun, round the square; a bed at the foot of each
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2,
        x = c + Math.round(Math.sin(a) * 5),
        y = c + Math.round(Math.cos(a) * 5);
      if (!open(x, y)) continue;
      const put = T.stand(at(x), at(y), a + Math.PI);
      put(K.plain, P.cyl(0.75, 0.85, 0.5, 14), pale(B), 0, 0.25, 0, null, smooth);
      put(K.plain, tuft(1.2, 0.5, 1.2), leaves(B, i), 0, 0.45, 0, null, { ink: 0.5 });
      put(K.plain, P.cyl(0.07, 0.11, 2.8, 8), pale(B), 0, 1.8, 0, null, smooth);
      if (Q.lite) continue;
      const l = [];
      for (let k = 0; k <= 8; k++) l.push(new THREE.Vector2(Math.sin((k / 8) * Math.PI) * 0.85, (k / 8) * 3));
      for (let k = 7; k > 0; k--) l.push(new THREE.Vector2(-Math.sin((k / 8) * Math.PI) * 0.85, (k / 8) * 3));
      put(K.panes, raw(new THREE.ShapeGeometry(new THREE.Shape(l))), leaves(B, i), 0, 2.7, 0, { rx: -0.55 }, smooth);
      put(K.plain, P.box(0.09, 3, 0.09), pale(B), 0, 3.95, -0.82, { rx: -0.55 }, smooth);
    }
  },
  wall(T, B, ts) {
    const { K } = T,
      h = 2.7,
      w = B.skin.wall(B, {});
    B.put(w.k, P.box(ts + 0.02, h + 3, ts * 0.72), w.c, 0, (h - 3) / 2, 0, null, Object.assign({}, w.o, { edge: 0 }));
    B.put(K.plain, raw(P.cyl(ts * 0.4, ts * 0.4, ts + 0.02, 14)).rotateZ(Math.PI / 2).scale(1, 0.45, 1), pale(B), 0, h, 0, null, smooth); // prettier-ignore
    for (let i = 0; i < (T.lite ? 2 : 3); i++)
      B.put(
        K.plain,
        tuft(1.1, 0.9 + (i % 2) * 0.3, 1.1),
        leaves(B, i + 1),
        ((i + 0.5) / (T.lite ? 2 : 3) - 0.5) * ts,
        h + 0.25,
        0,
        null,
        { ink: 0.5 },
      );
  },
  gate(T, B, tw) {
    const r = tw * 0.5;
    B.put(T.K.stone, P.box(tw, 3.4, tw), T.L.stone, 0, -1.4, 0, null, { uv: 2.5 });
    const w = B.skin.wall(B, null);
    B.put(w.k, P.cyl(r, r * 1.08, 5.4, 18), w.c, 0, 2.9, 0, null, w.o);
    B.skin.dome(B, { y: 5.6, r: r * 1.25, h: r * 1.25, cut: -0.45 });
    B.skin.finial(B, 0, 5.6 + r * 1.8, 0, 0.7);
  },
};
export { town };
