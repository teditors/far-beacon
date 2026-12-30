/* What stands in the square of a town that hides something (commission 16; content/hidden.js, rules/hidden.js). WHOEVER WANTS TO FIND THEM BY PLAYING SHOULD NOT READ ON.

   One entry for each secret: (T, put, after) builds it on the two tiles of hiddenAt, 7.6 by 3.6 m, from what the town's people have: their wood, cloth and colours. `after` is
   the way it was settled, or undefined. Before that it must look like something that might be there anyway: nothing here points at itself. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { sculpt, tube } from '../shape.js';
import { bench, cloth, flat, plank, pot, soft, strung } from './bits.js';
import { mix, tone } from './colour.js';

const { sin, cos, PI } = Math;
const PAPER = '#f4eedc',
  INK = '#4a4440';
// their colours without the pale ones, for what is painted on paper
const dye = (C, i) => {
  const l = C.cloth.filter((c) => { const h = new THREE.Color(c).getHSL({}); return h.l < 0.72; }); // prettier-ignore
  return l.length ? l[i % l.length] : INK;
};
const disc = (r, n) => raw(new THREE.CircleGeometry(r, n || 12));
const shape = (pts) => raw(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))));
/* small pictures, about one unit high, drawn flat: d(geometry, colour, x, y) */
const PICTURE = {
  house: (d, c) => (d(raw(new THREE.PlaneGeometry(0.62, 0.44)), c, 0, -0.18), d(shape([[-0.44, 0], [0.44, 0], [0, 0.42]]), '#a8452e', 0, 0.04)), // prettier-ignore
  boat: (d, c) => (d(shape([[-0.45, 0], [0.45, 0], [0.28, -0.25], [-0.28, -0.25]]), c, 0, -0.1), d(shape([[0, 0], [0.32, 0], [0, 0.5]]), '#a8452e', 0.02, -0.04)), // prettier-ignore
  cat: (d, c) => (d(disc(0.3), c, 0, -0.18), d(disc(0.19), c, 0, 0.2), d(shape([[-0.18, 0.24], [-0.02, 0.36], [-0.17, 0.48]]), c, 0, 0), d(shape([[0.18, 0.24], [0.17, 0.48], [0.02, 0.36]]), c, 0, 0)), // prettier-ignore
  turnip: (d, c) => (d(disc(0.32, 16), c, 0, -0.12), d(shape([[-0.1, -0.4], [0.1, -0.4], [0, -0.62]]), c, 0, 0), d(shape([[-0.05, 0.14], [0.05, 0.14], [0.3, 0.5]]), '#5a8a44', 0, 0), d(shape([[-0.05, 0.14], [0.05, 0.14], [-0.3, 0.5]]), '#5a8a44', 0, 0)), // prettier-ignore
  sun: (d, c) => (d(disc(0.24), c, 0, 0), [0, 1, 2, 3, 4, 5].forEach((i) => d(shape([[0.3, -0.05], [0.3, 0.05], [0.5, 0]].map(([x, y]) => [x * cos(i * 1.047) - y * sin(i * 1.047), x * sin(i * 1.047) + y * cos(i * 1.047)])), c, 0, 0))), // prettier-ignore
};
// a picture on put's frame at x, y, z, facing +z, size s; turned upside down with over
const picture = (put, K, id, c, x, y, z, s, over) =>
  PICTURE[id]((g, col, dx, dy) => put(K.plain, g, col, x + (over ? -dx : dx) * s, y + (over ? -dy : dy) * s, z, { sx: s, sy: s, rz: over ? PI : 0 }, flat), c); // prettier-ignore
// lines of writing, n of them, down from y
const writing = (put, K, x, y, z, w, n, c) => {
  for (let i = 0; i < n; i++)
    put(K.plain, P.box(w * (0.62 + ((i * 5) % 4) * 0.12), 0.035, 0.008), c || INK, x - w * 0.08, y - i * 0.11, z, null, flat);
};
// a board on two posts, w wide, its middle at height y
function board(put, K, L, x, z, w, h, y, c) {
  for (const s of [-1, 1]) put(K.wood, P.box(0.12, y + h / 2 + 0.15, 0.12), L.wood, x + s * (w / 2 + 0.04), (y + h / 2 + 0.15) / 2, z - 0.06, null, soft); // prettier-ignore
  put(K.wood, P.box(w, h, 0.07), c, x, y, z, null, { uv: 1 });
  put(K.wood, P.box(w + 0.4, 0.1, 0.34), tone(L.wood, 0.85), x, y + h / 2 + 0.18, z, null, soft);
}
// a person's shape, h high, to be cast or put under a cloth
function figure(put, K, c, x, y, z, h) {
  put(K.plain, P.cyl(0.13 * h, 0.2 * h, 0.52 * h, 12), c, x, y + 0.27 * h, z, null, soft);
  put(
    K.plain,
    sculpt(12, 7, (a, b, d) => [a * 0.17 * h, b * 0.2 * h, d * 0.12 * h]),
    c,
    x,
    y + 0.62 * h,
    z,
    null,
    soft,
  );
  put(
    K.plain,
    sculpt(12, 8, (a, b, d) => [a * 0.085 * h, b * 0.11 * h, d * 0.095 * h]),
    c,
    x,
    y + 0.88 * h,
    z,
    null,
    soft,
  );
  put(K.plain, P.cyl(0.18 * h, 0.18 * h, 0.02 * h, 14), c, x, y + 0.95 * h, z, null, soft); // the hat
  put(K.plain, P.cyl(0.09 * h, 0.1 * h, 0.1 * h, 12), c, x, y + 1.0 * h, z, null, soft);
}
function buckets(put, K, x, z, n, gap, open, C) {
  for (let i = 0; i < n; i++) {
    const at = x + i * gap;
    put(K.wood, P.cyl(0.24, 0.19, 0.42, 12), open ? cloth(C, i) : plank(i), at, 0.21, z, null, soft);
    put(K.plain, P.cyl(0.246, 0.236, 0.04, 12), '#6a6660', at, 0.33, z, null, flat);
    if (open) put(K.plain, raw(new THREE.CircleGeometry(0.21, 12)).rotateX(-PI / 2), '#7fb8d0', at, 0.4, z, null, flat);
    else put(K.cloth, sculpt(12, 4, (a, b, d) => [a * 0.28, Math.max(-0.5, b) * 0.09, d * 0.28]), '#f6f2e8', at, 0.45, z, null, soft); // prettier-ignore
  }
}

const HIDE = {
  /* a very large pot */
  dinner(T, put, after) {
    const { K, L, C } = T,
      copper = '#c47a4a';
    const pan = Q.lite ? 14 : 22;
    put(K.chrome, raw(new THREE.LatheGeometry([[0, 0.5], [0.75, 0.52], [1.2, 0.8], [1.32, 1.3], [1.25, 1.78], [1.38, 1.86], [1.34, 1.9], [1.18, 1.8], [1.1, 1.7]].map(([x, y]) => new THREE.Vector2(x, y)), pan)), copper, 0, 0, 0, null, soft); // prettier-ignore
    put(K.plain, raw(new THREE.CircleGeometry(1.2, pan)).rotateX(-PI / 2), after === 'beans' ? '#b06a3c' : '#8a5a3c', 0, after === 'beans' ? 1.62 : 0.75, 0, null, flat); // prettier-ignore
    for (let i = 0; i < 3; i++) put(K.plain, P.cyl(0.08, 0.06, 0.7, 6), '#3a3634', sin(i * 2.09) * 0.95, 0.35, cos(i * 2.09) * 0.95, null, soft); // prettier-ignore
    for (const s of [-1, 1])
      put(K.chrome, raw(new THREE.TorusGeometry(0.24, 0.045, 6, 12)), tone(copper, 0.8), s * 1.42, 1.45, 0, { ry: PI / 2 }, soft);
    // the small stair
    for (let i = 0; i < 4; i++) put(K.wood, P.box(0.8, 0.08, 0.3), L.wood, 2.75 - i * 0.32, 0.36 + i * 0.36, 0, { ry: PI / 2 }, soft); // prettier-ignore
    for (const s of [-1, 1]) put(K.wood, tube([[2.95, 0, s * 0.36, 0.05], [1.5, 1.62, s * 0.36, 0.05]], { seg: 5 }), tone(L.wood, 0.8), 0, 0, 0, null, soft); // prettier-ignore
    put(
      K.wood,
      tube(
        [
          [-0.5, 1.4, 0.5, 0.04],
          [-1.5, 2.7, 0.9, 0.035],
        ],
        { seg: 6 },
      ),
      plank(1),
      0,
      0,
      0,
      null,
      soft,
    );
    // herbs, a good many, hung up in bunches
    for (const x of [-3.4, -1.95]) put(K.wood, P.box(0.1, 1.9, 0.1), L.wood, x, 0.95, 0.3, null, soft);
    put(K.wood, P.box(1.7, 0.08, 0.08), L.wood, -2.68, 1.86, 0.3, null, soft);
    for (let i = 0; i < 5; i++)
      put(K.plain, P.cone(0.13, 0.46, 7), ['#6f8a5a', '#8a9a6a', '#5c7a54'][i % 3], -3.24 + i * 0.28, 1.56, 0.3, { rx: PI }, { ink: 0.5, edge: 0 }); // prettier-ignore
    if (after === 'beans') {
      for (let i = 0; i < 16; i++) put(K.plain, P.ball(0.07, 6, 4), i % 3 ? '#8a3e2a' : '#e8d8b0', sin(i * 2.4) * (0.25 + i * 0.055), 1.64, cos(i * 2.4) * (0.25 + i * 0.055), null, flat); // prettier-ignore
      for (let i = 0; i < 5; i++) put(K.glow, P.cone(0.13, 0.36, 5), i % 2 ? '#ff9a3c' : '#ffc65c', sin(i * 1.26) * 0.42, 0.2, cos(i * 1.26) * 0.42, null, flat); // prettier-ignore
      for (let i = 0; i < 2; i++) put(K.cloth, sculpt(10, 6, (a, b, d) => [a * 0.34, b * 0.42 + 0.05 * sin(a * 5), d * 0.3]), '#d8c49a', -2.1 - i * 0.65, 0.4, -0.7, null, soft); // prettier-ignore
    }
    if (after === 'sign') {
      board(put, K, L, -2.7, 1.35, 1.7, 0.85, 1.5, PAPER);
      writing(put, K, -2.7, 1.76, 1.39, 1.3, 5);
      picture(put, K, 'sun', cloth(C, 0), -2.05, 1.22, 1.392, 0.26);
    }
  },
  /* one shirt, in nine sizes */
  kin(T, put, after) {
    const { K, L, C } = T;
    for (const s of [-1, 1]) {
      put(K.wood, P.cyl(0.08, 0.1, 3.3, 7), L.wood, s * 3.55, 1.65, 0, null, soft);
      put(K.wood, P.box(0.1, 0.1, 0.9), L.wood, s * 3.55, 3.1, 0, null, soft);
    }
    const c = cloth(C, 0),
      stripe = mix(c, '#ffffff', 0.72);
    strung(put, K, [-3.55, 3.1, 0], [3.55, 3.1, 0], 9, 0.18, (x, y, z, i, ry) => {
      const k = 1.36 - i * 0.1;
      put(K.cloth, P.box(0.52 * k, 0.78 * k, 0.035), c, x, y - 0.42 * k, z, { ry }, soft);
      for (const s of [-1, 1]) put(K.cloth, P.box(0.32 * k, 0.2 * k, 0.034), c, x + s * 0.38 * k, y - 0.2 * k, z, { ry, rz: s * -0.55 }, soft); // prettier-ignore
      for (const f of [-1, 1]) for (const h of [0.3, 0.52]) put(K.cloth, P.box(0.525 * k, 0.07 * k, 0.004), stripe, x, y - h * k, z + f * 0.021, { ry }, flat); // prettier-ignore
    });
    put(K.wood, P.cyl(0.42, 0.34, 0.36, 12), plank(2), 2.6, 0.18, 0.9, null, soft);
    put(
      K.cloth,
      sculpt(10, 5, (a, b, d) => [a * 0.36, Math.max(-0.2, b) * 0.2, d * 0.36]),
      stripe,
      2.6,
      0.38,
      0.9,
      null,
      soft,
    );
    if (after === 'visit') {
      bench(put, K, L.wood, 6.4, -0.3, 0.55, true);
      const x = 3.35; // her own place, at the end of it
      put(
        K.cloth,
        sculpt(12, 5, (a, b, d) => [a * 0.3, b * 0.09, d * 0.26]),
        cloth(C, 1),
        x - 0.55,
        0.56,
        0.55,
        null,
        soft,
      );
      pot(put, K, x, 1.0, 0.9, '#f6f2ea', cloth(C, 1));
    }
    if (after === 'letter') {
      board(put, K, L, -1.6, 1.15, 2.2, 1.25, 1.45, mix(L.wood, '#c8a878', 0.5));
      for (let i = 0; i < 9; i++) {
        const x = -2.45 + (i % 5) * 0.43,
          y = 1.72 - Math.floor(i / 5) * 0.52;
        put(K.plain, P.box(0.34, 0.42, 0.012), i % 4 === 2 ? '#f0dce0' : PAPER, x, y, 1.195, { rz: sin(i * 3) * 0.12 }, flat);
        writing(put, K, x + 0.02, y + 0.1, 1.206, 0.24, 2);
      }
    }
  },
  /* a notice board, and every notice on it upside down */
  unread(T, put, after) {
    const { K, L, C } = T,
      ids = ['house', 'boat', 'cat', 'sun', 'turnip'];
    for (const f of [1, -1]) {
      const p = f > 0 ? put : T.stand(T.place.x, T.place.z - 0.12, PI);
      if (f > 0) board(p, K, L, 0, 0, 5.2, 2.0, 1.75, mix(L.wood, '#c8a878', 0.45));
      const n = after === 'teach' ? 3 : 7;
      for (let i = 0; i < n; i++) {
        if (after === 'teach') {
          // three great letters, made by somebody who has only just learnt how
          const x = -1.6 + i * 1.6;
          p(K.plain, P.box(1.4, 1.5, 0.02), PAPER, x, 1.75, 0.055, { rz: sin(i * 4) * 0.04 }, flat);
          const bars = [
            [[-0.2, 0, 0.12, 1, 0.36], [0.2, 0, 0.12, 1, -0.36], [0, -0.12, 0.5, 0.12, 0]],
            [[-0.3, 0, 0.13, 1, 0], [0.05, 0.42, 0.6, 0.13, 0], [0.05, 0, 0.5, 0.13, 0], [0.05, -0.42, 0.6, 0.13, 0], [0.32, 0.2, 0.13, 0.36, 0.1], [0.35, -0.2, 0.13, 0.38, -0.1]],
            [[0, 0.42, 0.9, 0.13, 0.03], [0, -0.05, 0.13, 0.95, 0]],
          ][i]; // prettier-ignore
          for (const [a, b, w, h, rz] of bars)
            p(K.plain, P.box(w, h, 0.012), dye(C, i), x + a, 1.75 + b, 0.07, { rz: -rz }, flat);
          continue;
        }
        const x = -2.1 + i * 0.7,
          y = i % 2 ? 1.48 : 2.05,
          pic = after === 'pictures';
        p(K.plain, P.box(pic ? 0.66 : 0.54, pic ? 0.72 : 0.68, 0.02), i % 3 ? PAPER : '#fbf8f0', x, y, 0.055, { rz: sin(i * 5) * 0.06 }, flat); // prettier-ignore
        if (pic) picture(p, K, ids[i % 5], dye(C, i), x, y, 0.069, 0.58);
        else {
          // the heading at the foot, the picture on its head, the seal in the top left corner
          writing(p, K, x - 0.03, y + 0.24, 0.069, 0.4, 2);
          picture(p, K, ids[(i * 2) % 5], mix(dye(C, i), INK, 0.3), x, y - 0.06, 0.069, 0.3, true);
          p(K.plain, P.box(0.36, 0.065, 0.008), INK, x, y - 0.27, 0.069, null, flat);
          p(K.plain, disc(0.045, 8), '#b8322a', x - 0.19, y + 0.27, 0.07, null, flat);
        }
      }
    }
    if (after === 'teach') {
      for (const x of [-1.6, 0, 1.6]) bench(T.stand(T.place.x + x, T.place.z + 1.35, PI), K, L.wood, 1.35, 0, 0);
    }
  },
  /* a flower bed, as long as a person */
  late(T, put, after) {
    const { K, L, C } = T,
      stone = mix(L.stone, '#ffffff', 0.35);
    for (const [x, z, w, d] of [[0, 0.62, 2.9, 0.16], [0, -0.62, 2.9, 0.16], [1.4, 0, 0.16, 1.1], [-1.4, 0, 0.16, 1.1]]) put(K.stone, P.box(w, 0.26, d), stone, x, 0.13, z, null, { uv: 1 }); // prettier-ignore
    put(K.plain, P.box(2.7, 0.2, 1.12), '#5a4434', 0, 0.1, 0, null, flat);
    const n = Q.lite ? 18 : 40;
    for (let i = 0; i < n; i++) {
      const x = -1.22 + ((i * 0.618) % 1) * 2.44,
        z = -0.42 + ((i * 0.7548) % 1) * 0.84,
        h = 0.26 + ((i * 7) % 5) * 0.035;
      put(K.plain, P.cone(0.09, h, 4), i % 2 ? '#5c8a4a' : '#6f9a54', x, 0.18 + h / 2, z, null, flat);
      put(K.plain, P.ball(0.075, 6, 4), [cloth(C, 0), cloth(C, 1), '#fbf6ea'][i % 3], x, 0.22 + h, z, null, flat);
    }
    bench(put, K, L.wood, 1.7, -2.75, 0, true);
    // a stand for hats, which is used
    put(K.wood, P.cyl(0.05, 0.07, 1.7, 7), L.wood, 2.5, 0.85, 0.5, null, soft);
    put(K.wood, P.cyl(0.26, 0.3, 0.07, 10), L.wood, 2.5, 0.04, 0.5, null, soft);
    for (let i = 0; i < 4; i++) put(K.wood, P.box(0.32, 0.045, 0.045), L.wood, 2.5 + sin(i * 1.57) * 0.16, 1.55 - i * 0.07, 0.5 + cos(i * 1.57) * 0.16, { ry: i * 1.57 + PI / 2, rz: 0.3 }, soft); // prettier-ignore
    if (after === 'stone') {
      const f = T.stand(T.place.x + 0.95, T.place.z - 0.95, 0);
      f(K.stone, P.box(1.04, 1.25, 0.18), stone, 0, 0.62, 0, null, { uv: 1 });
      f(K.stone, raw(new THREE.CylinderGeometry(0.52, 0.52, 0.18, Q.lite ? 14 : 22, 1, false, PI / 2, PI)).rotateX(-PI / 2), stone, 0, 1.25, 0, null, { uv: 1 }); // prettier-ignore
      f(K.plain, P.box(0.62, 0.09, 0.01), INK, 0, 1.3, 0.096, null, flat);
      f(K.plain, P.box(0.34, 0.06, 0.01), INK, 0, 1.08, 0.096, null, flat);
    }
    if (after === 'turns') {
      // the coat, on its post, and the list
      put(K.wood, P.box(0.12, 2.1, 0.12), L.wood, 2.1, 1.05, -0.7, null, soft);
      put(
        K.cloth,
        sculpt(12, 7, (a, b, d) => [a * (0.34 - b * 0.07), b * 0.6, d * 0.16]),
        cloth(C, 0),
        2.1,
        1.3,
        -0.56,
        null,
        soft,
      );
      for (const s of [-1, 1]) put(K.cloth, tube([[s * 0.24, 1.72, -0.56, 0.1], [s * 0.44, 1.0, -0.52, 0.08]], { seg: 7 }), cloth(C, 0), 2.1, 0, 0, null, soft); // prettier-ignore
      for (let i = 0; i < 4; i++) put(K.chrome, P.ball(0.035, 6, 4), C.metal, 2.1, 1.62 - i * 0.2, -0.39, null, flat);
      put(K.plain, P.cyl(0.3, 0.32, 0.05, 14), tone(cloth(C, 0), 0.5), 2.1, 2.12, -0.62, null, soft);
      put(K.plain, P.cyl(0.17, 0.2, 0.24, 12), tone(cloth(C, 0), 0.5), 2.1, 2.24, -0.62, null, soft);
      board(put, K, L, 3.15, -0.6, 0.85, 1.15, 1.4, PAPER);
      writing(put, K, 3.15, 1.82, -0.55, 0.66, 9);
    }
  },
  /* buckets, all full */
  well(T, put, after) {
    const { K, L, C } = T,
      carry = after === 'carry',
      n = Q.lite ? 7 : 11;
    if (after === 'dig') {
      const clay = '#a8693c';
      put(K.plain, sculpt(Q.lite ? 10 : 16, 7, (a, b, d) => { const k = 1 + 0.09 * sin(a * 7) + 0.08 * sin(d * 6 + b * 3); return [a * 2.1 * k, Math.max(0, b) * 1.35 * k, d * 1.35 * k]; }), clay, -0.4, 0, 0, null, soft); // prettier-ignore
      put(K.wood, P.cyl(0.035, 0.045, 1.7, 6), L.wood, -0.4, 2.0, 0, null, soft);
      put(K.cloth, P.box(0.75, 0.46, 0.02), cloth(C, 0), 0, 2.6, 0, null, soft);
      for (let i = 0; i < 2; i++) {
        put(K.wood, P.cyl(0.03, 0.03, 1.3, 6), plank(i), 1.35 + i * 0.4, 0.72, 0.65, { rz: -0.35, rx: -0.15 }, soft);
        put(K.chrome, P.box(0.26, 0.34, 0.04), '#8a8c90', 1.1 + i * 0.4, 0.2, 0.72, { rz: -0.35 }, soft);
      }
      buckets(put, K, 2.4, -0.6, 3, 0.55, true, C);
      return;
    }
    put(K.wood, P.box(n * 0.62, 0.08, 0.6), L.wood, 0, 0.04, 0, null, soft);
    const p = T.stand(T.place.x, T.place.z, 0);
    buckets((k, g, c, x, y, z, r, o) => p(k, g, c, x, y + 0.08, z, r, o), K, -(n - 1) * 0.31, 0, n, 0.62, carry, C);
    // the yokes lean by them
    for (let i = 0; i < 3; i++)
      put(K.wood, tube([[-0.75, 0, 0, 0.035], [0, 0.12, 0, 0.055], [0.75, 0, 0, 0.035]], { seg: 6 }), plank(i), -1.9 + i * 1.9, 0.62, -0.6, { rz: 0.75 }, soft); // prettier-ignore
    if (carry) {
      for (const s of [-1, 1]) put(K.wood, P.cyl(0.05, 0.06, 2.9, 7), L.wood, s * 3.45, 1.45, 0.9, null, soft);
      strung(put, K, [-3.45, 2.8, 0.9], [3.45, 2.8, 0.9], 11, 0.35, (x, y, z, i, ry) =>
        put(K.cloth, shape([[-0.2, 0], [0.2, 0], [0, -0.42]]), cloth(C, i), x, y, z, { ry }, flat)); // prettier-ignore
    }
  },
  /* a crate of turnips, with holes for air */
  hiding(T, put, after) {
    const { K, L, C } = T,
      w = 2.6,
      d = 1.7,
      h = after ? 1.25 : 1.9,
      lid = mix(L.wood, '#c89a62', 0.35);
    put(K.wood, P.box(w, h, d), lid, 0, h / 2 + 0.08, 0, null, { uv: 1 });
    for (const x of [-1, 0, 1])
      for (const s of [-1, 1]) put(K.wood, P.box(0.13, h, 0.06), tone(lid, 0.8), x * (w / 2 - 0.08), h / 2 + 0.08, s * (d / 2 + 0.03), null, soft); // prettier-ignore
    for (const s of [-1, 1]) for (const y of [0.16, h]) put(K.wood, P.box(w + 0.05, 0.13, 0.065), tone(lid, 0.8), 0, y, s * (d / 2 + 0.035), null, soft); // prettier-ignore
    picture(put, K, 'turnip', '#c888b0', -w / 4, 0.72, d / 2 + 0.05, 0.75);
    if (!after) {
      put(K.wood, P.box(w + 0.14, 0.1, d + 0.14), tone(lid, 0.92), 0.05, h + 0.13, 0.03, { ry: 0.035 }, soft);
      for (let i = 0; i < 6; i++)
        put(
          K.plain,
          disc(0.07, 10),
          '#241c18',
          0.28 + (i % 3) * 0.32,
          1.35 + Math.floor(i / 3) * 0.26,
          d / 2 + 0.012,
          null,
          flat,
        );
      for (let i = 0; i < 5; i++) put(K.plain, sculpt(9, 6, (a, b, e) => [a * 0.16, b * 0.15 - (b < -0.7 ? 0.08 : 0), e * 0.16]), i % 2 ? '#e8d8e0' : '#c888b0', 1.75 + sin(i * 2.4) * 0.3, 0.14, 0.4 + cos(i * 2.4) * 0.35, null, soft); // prettier-ignore
      // a plate, just inside of tidy
      put(K.plain, P.cyl(0.17, 0.12, 0.03, 12), '#f6f2ea', -1.65, 0.03, 0.55, null, soft);
      put(K.wood, P.cyl(0.08, 0.07, 0.14, 9), plank(1), -1.95, 0.08, 0.7, null, soft);
      return;
    }
    // the theatre
    for (const s of [-1, 1]) put(K.wood, P.box(0.2, 2.1, 0.3), C.trim, s * (w / 2 - 0.05), h + 1.1, d / 2 - 0.2, null, soft);
    put(K.wood, P.box(w + 0.3, 0.5, 0.34), C.trim, 0, h + 2.2, d / 2 - 0.2, null, soft);
    put(K.wood, raw(P.prism(w + 0.3, 0.55, 0.3)), cloth(C, 0), 0, h + 2.45, d / 2 - 0.2, null, soft);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) put(K.cloth, P.cyl(0.11, 0.15, 1.75, 7), i % 2 ? tone(cloth(C, 0), 0.8) : cloth(C, 0), s * (w / 2 - 0.3 - i * 0.18), h + 1.0, d / 2 - 0.3, null, soft); // prettier-ignore
    put(K.plain, P.box(w - 0.2, 1.8, 0.05), '#8ab4cc', 0, h + 1.05, -0.35, null, soft);
    put(
      K.plain,
      shape([
        [-0.8, 0],
        [0.8, 0],
        [0.12, 1.15],
      ]),
      '#6a7078',
      0,
      h + 0.2,
      -0.31,
      null,
      flat,
    ); // the mountain
    put(
      K.plain,
      shape([
        [-0.16, 0.72],
        [0.36, 0.72],
        [0.12, 1.15],
      ]),
      '#f4f6f8',
      0,
      h + 0.2,
      -0.3,
      null,
      flat,
    );
    figure(put, K, cloth(C, 1), 0.62, h + 0.28, 0.2, 0.55);
    if (after === 'resign') {
      for (let i = 0; i < 5; i++) put(K.glow, P.ball(0.07, 7, 5), C.light, -1 + i * 0.5, h + 0.2, d / 2 + 0.06, null, flat);
      put(K.wood, P.box(0.6, 0.44, 0.04), C.metal, 0, h + 2.24, d / 2, null, soft);
      put(K.plain, P.box(0.5, 0.35, 0.01), PAPER, 0, h + 2.24, d / 2 + 0.026, null, flat);
      writing(put, K, 0.02, h + 2.33, d / 2 + 0.034, 0.36, 3);
    }
    for (const x of [-0.75, 0.75]) bench(T.stand(T.place.x + x, T.place.z + 1.5, PI), K, L.wood, 1.35, 0, 0);
  },
  /* a signpost: this way home */
  elsewhere(T, put, after) {
    const { K, L, C } = T;
    put(K.wood, P.cyl(0.13, 0.17, 4.1, 8), L.wood, 0, 2.05, 0, null, soft);
    put(K.plain, P.ball(0.19, 10, 7), C.metal, 0, 4.2, 0, null, soft);
    put(K.stone, P.cyl(0.6, 0.7, 0.3, 12), L.stone, 0, 0.15, 0, null, { uv: 1 });
    for (let i = 0; i < 7; i++) {
      const p = T.stand(T.place.x, T.place.z, i * 2.4 + 0.3),
        y = 3.72 - i * 0.3,
        c = after === 'names' ? cloth(C, i) : PAPER;
      p(K.wood, raw(new THREE.ExtrudeGeometry(new THREE.Shape([[0.1, -0.12], [1.25, -0.12], [1.45, 0], [1.25, 0.12], [0.1, 0.12]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.05, bevelEnabled: false })), c, 0, y, -0.025, null, soft); // prettier-ignore
      for (const f of [1, -1]) {
        const q = f > 0 ? p : (k, g, col, x, yy, z, o, s) => p(k, g, col, x, yy, -z, Object.assign({}, o, { ry: PI }), s);
        if (after === 'names')
          q(K.plain, P.box(0.5 + ((i * 3) % 4) * 0.1, 0.07, 0.006), new THREE.Color(c).getHSL({}).l > 0.6 ? INK : '#fffaf0', 0.72, y, 0.03, null, flat); // prettier-ignore
        else picture(q, K, 'house', mix(L.wood, INK, 0.4), 0.78, y, 0.032, 0.2);
      }
    }
    // bags, packed, and sat on
    for (let i = 0; i < 4; i++) {
      const x = -2.5 + i * 0.85 + (i > 1 ? 2.2 : 0),
        c = cloth(C, i + 1);
      put(K.wood, P.box(0.72, 0.46, 0.3), c, x, 0.23, 0.25 * sin(i * 3), { ry: sin(i * 5) * 0.5 }, { uv: 1 });
      put(K.wood, P.box(0.75, 0.06, 0.32), tone(c, 0.6), x, 0.32, 0.25 * sin(i * 3), { ry: sin(i * 5) * 0.5 }, soft);
      put(K.plain, raw(new THREE.TorusGeometry(0.1, 0.02, 5, 9, PI)), tone(c, 0.6), x, 0.46, 0.25 * sin(i * 3), { ry: sin(i * 5) * 0.5 }, flat); // prettier-ignore
    }
    if (after === 'found') {
      put(K.stone, P.box(1.5, 0.62, 0.6), mix(L.stone, '#ffffff', 0.5), 0, 0.31, 1.15, null, { uv: 1 });
      writing(put, K, 0.04, 0.5, 1.456, 1.2, 4);
      put(
        K.plain,
        raw(new THREE.TorusGeometry(0.27, 0.07, 6, 14)),
        '#5a8a4c',
        0,
        0.68,
        1.15,
        { rx: -PI / 2 },
        { ink: 0.6, edge: 0 },
      );
      for (let i = 0; i < 6; i++) put(K.plain, P.ball(0.06, 6, 4), cloth(C, i), sin(i * 1.05) * 0.27, 0.75, 1.15 + cos(i * 1.05) * 0.27, null, flat); // prettier-ignore
    }
  },
  /* something under a cloth */
  worship(T, put, after) {
    const { K, L, C } = T,
      stone = mix(L.stone, '#ffffff', 0.35);
    put(K.stone, P.box(1.5, 0.55, 1.5), stone, 0, 0.27, 0, null, { uv: 1 });
    put(K.stone, P.box(1.75, 0.14, 1.75), stone, 0, 0.07, 0, null, { uv: 1 });
    for (const [x, z] of [[-1.7, 0.7], [1.7, 0.7], [-1.7, -0.7], [1.7, -0.7]]) pot(put, K, x, z, 1.1, '#f6f2ea', cloth(C, x > 0 ? 0 : 1)); // prettier-ignore
    if (!after) {
      const white = '#efe9da';
      put(
        K.cloth,
        sculpt(Q.lite ? 14 : 26, Q.lite ? 9 : 16, (a, b, d) => {
          // over a hat, shoulders and whatever it is holding out, down to the stone, in folds
          const t = (1 - b) / 2,
            ang = Math.atan2(d, a),
            r = t < 0.06 ? t * 2.6 : t < 0.2 ? 0.17 + t * 0.3 : 0.25 + (t - 0.2) * 0.5,
            fold = 1 + (t > 0.25 ? 0.1 * (t - 0.25) * 1.5 * sin(ang * 9) : 0) + (t > 0.3 && t < 0.5 ? 0.35 * Math.max(0, cos(ang - 1.3)) : 0); // prettier-ignore
          return [cos(ang) * r * fold, 1.95 - t * 1.98, sin(ang) * r * fold];
        }),
        white,
        0,
        0.56,
        0,
        null,
        soft,
      );
      return;
    }
    const lead = mix(L.stone, after === 'use' ? '#5a7a70' : '#8a8478', 0.5);
    figure(put, K, lead, 0, 0.55, 0, 1.85);
    // an arm held out: over whoever comes, or with a lamp in it
    put(K.plain, tube([[0.24, 1.78, 0, 0.08], [0.5, 1.5, 0.2, 0.07], [0.68, 1.72, 0.45, 0.055]], { seg: 7 }), lead, 0, 0, 0, null, soft); // prettier-ignore
    if (after === 'use') {
      put(K.plain, P.box(0.03, 0.22, 0.03), INK, 0.68, 1.62, 0.47, null, flat);
      put(K.glow, P.box(0.2, 0.26, 0.2), C.light, 0.68, 1.38, 0.47, null, flat);
      put(K.wood, P.box(0.26, 0.05, 0.26), C.frame, 0.68, 1.53, 0.47, null, soft);
      put(K.wood, P.box(0.26, 0.05, 0.26), C.frame, 0.68, 1.24, 0.47, null, soft);
    } else {
      put(K.plain, P.box(1.2, 0.3, 0.015), PAPER, 0, 0.32, 0.76, null, soft);
      writing(put, K, 0.06, 0.39, 0.772, 1.05, 2);
      bench(T.stand(T.place.x + 2.6, T.place.z, -PI / 2), K, L.wood, 1.6, 0, 0);
    }
  },
};
export { HIDE };
