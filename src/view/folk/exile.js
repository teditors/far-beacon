/* In exile (commission 16): a small, perfect piece of home in the wrong country. Beside every door lies a bed of the ground they come from, with what grows there; the
   benches all look the same way; and in the square a canvas has been put up with the view on it. See conditions.js for the parts. */
import * as THREE from 'three';
import { R } from '../ctx.js';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { sculpt, tube } from '../shape.js';
import { diceOf, bench, cloth, flat, leafy, pot, soft } from './bits.js';
import { mix } from './colour.js';

const { sin, cos, PI } = Math;
// the ground of each land, what grows in it, the hills and the sky over them
const HOME = {
  hot: { ground: '#dcb676', grows: 'cactus', hills: ['#d99a5c', '#c47c48'], sky: '#8fd0dc', flower: '#e8506a' },
  temperate: { ground: '#6f9a44', grows: 'grass', hills: ['#7fae58', '#5f9450'], sky: '#a8d4ec', flower: '#f2c64a' },
  wet: { ground: '#4e6a3a', grows: 'fern', hills: ['#5f8a68', '#46705c'], sky: '#bcd0cc', flower: '#c86ab0' },
  cold: { ground: '#eef4f8', grows: 'fir', hills: ['#dfeaf2', '#b8ccda'], sky: '#9cc0dc', flower: '#c83a34' },
  ashen: { ground: '#4a444a', grows: 'ember', hills: ['#5a5058', '#3c363c'], sky: '#d8a088', flower: '#f07a3a' },
  steppe: { ground: '#c8ac56', grows: 'grass', hills: ['#d4bc6c', '#b89c50'], sky: '#b4dcec', flower: '#d8542e' },
};
// where they belong: the first of their lands that is not this one
function homeLand(folk) {
  const l = R.byId(R.C.folk.cultures, folk.parts.bones).home;
  return l.find((q) => q !== folk.land) || { hot: 'temperate', temperate: 'hot' }[l[0]] || 'temperate';
}
const homeOf = (folk) => HOME[folk.land]; // (by then the land they are drawn in is that one: `land` below)
const GROWS = {
  cactus(put, K, x, y, z, i) {
    const h = 0.55 + (i % 3) * 0.16;
    put(K.plain, P.cyl(0.1, 0.11, h, 7), '#5a8a4a', x, y + h / 2, z, null, soft);
    put(K.plain, tube([[x, y + h * 0.4, z, 0.05], [x + 0.2, y + h * 0.42, z, 0.055], [x + 0.21, y + h * 0.8, z, 0.05]], { seg: 6 }), '#5a8a4a', 0, 0, 0, null, soft); // prettier-ignore
  },
  grass(put, K, x, y, z, i) {
    for (let k = 0; k < 5; k++) put(K.plain, P.cone(0.05, 0.34 + ((i + k) % 3) * 0.08, 4), ['#7fae48', '#8fbc54'][k % 2], x + sin(k * 2.4) * 0.12, y + 0.17, z + cos(k * 2.4) * 0.12, { rz: sin(k) * 0.2 }, flat); // prettier-ignore
  },
  fern(put, K, x, y, z) {
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047;
      put(K.plain, tube([[x, y, z, 0.03], [x + sin(a) * 0.2, y + 0.36, z + cos(a) * 0.2, 0.05], [x + sin(a) * 0.42, y + 0.26, z + cos(a) * 0.42, 0.012]], { seg: 4, smooth: 1 }), k % 2 ? '#4f8a48' : '#64a054', 0, 0, 0, null, flat); // prettier-ignore
    }
  },
  fir(put, K, x, y, z, i) {
    for (let k = 0; k < 3; k++)
      put(
        K.plain,
        P.cone(0.3 - k * 0.07, 0.36, 7),
        k === 2 ? '#e8f0f4' : '#3f6e54',
        x,
        y + 0.24 + k * 0.24 + (i % 2) * 0.05,
        z,
        null,
        soft,
      );
  },
  ember(put, K, x, y, z, i) {
    put(
      K.plain,
      sculpt(6, 4, (a, b, c) => [a * 0.2, b * 0.16, c * 0.18]),
      '#3a3438',
      x,
      y + 0.08,
      z,
      { ry: i },
      soft,
    );
    put(K.glow, P.box(0.13, 0.03, 0.05), '#ff8a3a', x, y + 0.2, z + 0.03, { ry: i * 2 }, flat);
  },
};
// a bed of home, w by d, in a frame of white stones
function bed(put, K, H, x, z, w, d, seed) {
  put(K.plain, P.box(w, 0.2, d), '#f2eee2', x, 0.19, z, null, soft);
  put(K.plain, P.box(w - 0.18, 0.06, d - 0.18), H.ground, x, 0.29, z, null, flat);
  const n = Math.max(1, Math.round(w / (Q.lite ? 1.2 : 0.55)));
  for (let i = 0; i < n; i++) {
    const px = x - w / 2 + ((i + 0.5) * w) / n;
    if ((i + seed) % 3 === 1)
      for (let k = 0; k < 3; k++) put(K.plain, P.ball(0.06, 6, 4), H.flower, px + sin(k * 2.1) * 0.12, 0.42 + (k % 2) * 0.05, z + cos(k * 2.1) * 0.1, null, flat); // prettier-ignore
    else GROWS[H.grows](put, K, px, 0.3, z, i + seed);
  }
}
/* The view from home on a canvas: sky, two rows of hills, the sun, and one tree that everybody agrees about; w by h, its foot at y. */
function view(put, K, H, w, h, y, z) {
  const at = (g, c, d) => put(K.plain, g, c, 0, y, z + d, null, flat),
    shape = (pts) => raw(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)))));
  put(K.cloth, P.box(w, h, 0.04), H.sky, 0, y + h / 2, z, null, soft);
  put(K.plain, raw(new THREE.CircleGeometry(h * 0.13, 18)), '#ffe9a8', w * 0.27, y + h * 0.77, z + 0.025, null, flat);
  H.hills.forEach((c, k) => {
    const top = [];
    for (let i = 0; i <= 16; i++)
      top.push([-w / 2 + (w * i) / 16, h * (0.5 - k * 0.19 + 0.12 * sin(i * (0.52 + k * 0.16) + k * 2.2) + 0.04 * sin(i * 1.3))]);
    at(shape([[-w / 2, 0], ...top, [w / 2, 0]]), c, 0.03 + k * 0.006);
  });
  put(K.plain, P.box(0.1, h * 0.3, 0.012), '#5a4434', -w * 0.24, y + h * 0.35, z + 0.045, null, flat);
  put(
    K.plain,
    raw(new THREE.CircleGeometry(h * 0.17, 14)),
    mix(H.flower, '#ffffff', 0.35),
    -w * 0.24,
    y + h * 0.58,
    z + 0.052,
    null,
    flat,
  );
}
const exile = {
  // they have built as one builds at home, and laid out its ground between the houses
  land: homeLand,
  building(B, build) {
    const top = build(),
      H = homeOf(B.st.folk),
      front = B.face(0, B.d / 2, 0),
      n = diceOf(B, 'home');
    // a bed on each side of the door, no further out than the eaves
    for (const [p, q] of [
      [-B.w / 2 + 0.2, B.doorX - 1.05],
      [B.doorX + 1.05, B.w / 2 - 0.2],
    ]) {
      const w = Math.min(q - p, B.lite ? 1.6 : 2.6);
      if (w > 0.8) bed(front, B.K, H, p < B.doorX - 1.5 ? q - w / 2 : p + w / 2, 0.52, w, 0.8, n % 7);
    }
    if (B.st.folk.after === 'pots') for (const s of [-1, 1]) if (Math.abs(B.doorX + s * 0.86) < B.w / 2) pot(front, B.K, B.doorX + s * 0.86, 0.45, 1.15, '#f6f2ea', '#d8322a'); // prettier-ignore
    return top;
  },
  town(T, { along, about }) {
    if (T.lite) return;
    const { K, C, L } = T,
      H = homeOf(T.st.folk),
      way = 0.9; // home is over there
    // benches, all looking the same way, wherever that leaves one sitting
    about(T, 7, false, (put, k, x, z) => {
      const here = T.stand(x, z, way);
      bench(here, K, k % 2 ? L.wood : cloth(C, k), 1.7, 0, 0, true);
      if (k % 3 === 0) bed(here, K, H, 0, -0.75, 1.9, 0.6, k);
    });
    // the horizon of home, on canvas, all round the edge of the town
    const { at, W, c, ts, open } = T,
      rim = Math.floor(W / 2) - 1;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) // prettier-ignore
      for (const q of [-13.5, -10.5, -7.5, -4.5, 4.5, 7.5, 10.5, 13.5]) {
        const x = c + (dx ? dx * rim : q),
          y = c + (dy ? dy * rim : q);
        if (!open(Math.round(x), Math.round(y)) || !open(Math.round(x - dx), Math.round(y - dy))) continue;
        const put = T.stand(at(x) + (dx * ts) / 3, at(y) + (dy * ts) / 3, Math.atan2(-dx, -dy)),
          w = 2.8 * ts;
        view(put, K, H, w, 4.6, 0.35, 0);
        for (const s of [-1, 1]) {
          put(K.wood, P.cyl(0.09, 0.13, 5.3, 6), L.wood, s * (w / 2 + 0.05), 2.65, -0.1, null, soft);
          put(K.wood, P.box(0.1, 3.4, 0.1), L.wood, s * (w / 2 - 0.3), 1.5, -0.75, { rx: 0.42 }, soft);
        }
      }
    along(T, 9, 6, 1.95, (put, k) => {
      // posts with a board on them that says how far
      if (k % 2) return;
      put(K.wood, P.cyl(0.06, 0.08, 2.5, 6), L.wood, 0, 1.25, 0, null, soft);
      put(K.wood, P.box(1.1, 0.26, 0.06), '#f2ead6', 0.1, 2.25, 0.06, null, soft);
      put(K.plain, P.box(0.62, 0.05, 0.02), '#4a4038', 0.02, 2.29, 0.1, null, flat);
      put(K.plain, P.box(0.34, 0.05, 0.02), '#4a4038', -0.1, 2.2, 0.1, null, flat);
      put(K.plain, raw(new THREE.CircleGeometry(0.18, 3)), '#f2ead6', 0.72, 2.25, 0.07, { rz: 0 }, flat);
    });
  },
  centre(T, put, after) {
    const { K, L } = T,
      H = homeOf(T.st.folk);
    if (after === 'tree') {
      // a young tree in a ring of white stones, and a bench all the way round it
      const col = [mix(H.flower, '#ffffff', 0.5), mix(H.flower, '#ffffff', 0.68), '#8fbc64'];
      put(K.plain, raw(new THREE.CircleGeometry(1.0, 18)).rotateX(-PI / 2), H.ground, 0, 0.2, 0, null, flat);
      for (let i = 0; i < 13; i++) put(K.plain, sculpt(6, 4, (a, b, c) => [a * 0.2, b * 0.15, c * 0.15]), '#f4f0e6', sin(i * 0.483) * 1.05, 0.2, cos(i * 0.483) * 1.05, { ry: i * 0.483 }, soft); // prettier-ignore
      put(K.wood, tube([[0, 0.1, 0, 0.13], [0.06, 1.2, 0.02, 0.09], [-0.03, 2.2, 0, 0.06], [0.05, 3, 0.05, 0.03]], { seg: 7, smooth: 2 }), '#6a5040', 0, 0, 0, null, soft); // prettier-ignore
      for (const [x, y, z, r, i] of [[0, 3.1, 0, 0.85, 0], [0.6, 2.7, 0.2, 0.6, 1], [-0.55, 2.75, 0.1, 0.62, 2], [0.05, 2.6, -0.55, 0.6, 1], [0.1, 3.6, 0.1, 0.55, 0]]) // prettier-ignore
        put(K.plain, sculpt(10, 6, (a, b, c) => { const k = 1 + 0.12 * sin(a * 7 + i) + 0.1 * sin(c * 6 + b * 5); return [a * r * k, b * r * 0.75 * k, c * r * k]; }), col[i], x, y, z, null, { ink: 0.6, edge: 0 }); // prettier-ignore
      put(K.wood, P.cyl(0.03, 0.04, 2, 5), '#c8a878', 0.24, 1.1, 0.1, null, soft); // (a stake, till it knows how to stand)
      for (let i = 0; i < 8; i++) bench(T.stand(T.place.x + sin((i * PI) / 4) * 1.62, T.place.z + cos((i * PI) / 4) * 1.62, (i * PI) / 4), K, L.wood, 1.28, 0, 0); // prettier-ignore
      return;
    }
    // the canvas on its posts, and the bench one looks at it from
    const face = T.stand(T.place.x, T.place.z, T.place.z > 0 ? PI : 0), // (toward the middle of the square)
      w = 6.2,
      h = 2.9;
    for (const s of [-1, 1]) {
      face(K.wood, P.cyl(0.09, 0.12, 4, 7), L.wood, s * (w / 2 + 0.15), 2, -0.7, null, soft);
      face(K.wood, P.box(0.09, 2.6, 0.09), L.wood, s * (w / 2 + 0.15), 1.1, -1.25, { rx: 0.42 }, soft);
    }
    for (const y of [0.88, 3.86]) face(K.wood, P.box(w + 0.6, 0.12, 0.12), L.wood, 0, y, -0.72, null, soft);
    view(face, K, H, w, h, 0.93, -0.66);
    bench(face, K, L.wood, 2.4, -1.4, 1.15);
    bench(face, K, L.wood, 2.4, 1.4, 1.15);
    leafy(face, K, 'temperate', -w / 2 - 0.1, 0.35, 0.1, 0.42, 0);
    pot(face, K, w / 2 + 0.1, 0.2, 1.2, '#f6f2ea', H.flower);
  },
};
export { exile };
