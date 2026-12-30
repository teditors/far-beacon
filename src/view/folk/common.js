/* The common land round a town that does not fill its map (commission 16; rules/ground.js says what stands where): the tracks that lead in from all four sides over
   the grass, and the trees, haystacks and hives. The ground itself is the land's own, which simply comes up to the houses.

   commonLand(T, S, townId)   T as in street.js, with lo and hi, the first and last tile of the town's own ground */
import { P, raw } from '../kit.js';
import { R } from '../ctx.js';
import { PROPS } from '../props.js';
import { sculpt } from '../shape.js';
import * as THREE from 'three';
import { mix } from './colour.js';
import { palm, tree, YARD } from './lands.js';

const flat = { edge: 0, ink: 0 };
const lump = (lite, w, h, d, k) => sculpt(lite ? 7 : 11, lite ? 5 : 7, (a, b, c) => [a * w * (1 + 0.12 * Math.sin(a * 5 + k)), Math.max(-0.15, b) * h * (1 + 0.1 * Math.sin(c * 4 + k)), c * d * (1 + 0.12 * Math.cos(b * 6 + k))]); // prettier-ignore
const KINDS = {
  tree(T, put, k) {
    tree(T, put, k);
  },
  // an apple tree, or whatever it is that they have: low and round, with something in it worth climbing for
  fruit(T, put, k) {
    const { K, L, C, lite } = T,
      c = C.flowers[k % C.flowers.length];
    put(K.wood, P.cyl(0.14, 0.2, 1.7, 7), L.wood, 0, 0.8, 0, { rz: 0.09 }, { uv: 1 });
    put(K.plain, sculpt(lite ? 8 : 12, lite ? 5 : 7, (a, b, d) => [a * 1.6 * (1 + 0.1 * Math.sin(b * 7 + k)), b * 1.05, d * 1.55 * (1 + 0.1 * Math.cos(a * 6))]), '#7a9a48', 0, 2.35, 0); // prettier-ignore
    if (!lite) for (let i = 0; i < 13; i++) put(K.plain, P.ball(0.085, 6, 4), c, Math.sin(i * 2.4) * 1.5 * Math.cos((i % 5) * 0.3 - 0.5), 2.2 + Math.sin((i % 5) * 0.3 - 0.5) * 1.1, Math.cos(i * 2.4) * 1.48 * Math.cos((i % 5) * 0.3 - 0.5), null, flat); // prettier-ignore
  },
  hay(T, put, k) {
    const { K, L, lite } = T,
      c = '#d3b65e';
    put(K.plain, sculpt(lite ? 9 : 14, lite ? 5 : 7, (a, b, q) => [a * 1.35 * (1 - 0.22 * b), Math.max(0, b) * 2.3, q * 1.35 * (1 - 0.22 * b)]), c, 0, 0, 0); // prettier-ignore
    put(K.wood, P.cyl(0.04, 0.05, 2.9, 5), L.wood, 0, 1.4, 0);
    if (!lite) for (let i = 0; i < 9; i++) put(K.plain, P.cone(0.03, 0.5, 3), mix(c, '#8a6a30', 0.25), Math.sin(i * 0.7 + k) * 1.42, 0.12, Math.cos(i * 0.7 + k) * 1.42, { rz: 1.3, ry: i }, flat); // prettier-ignore
  },
  hives(T, put) {
    const { K, L, C, lite } = T;
    put(K.wood, P.box(3, 0.1, 0.8), L.wood, 0, 0.5, 0, null, { uv: 1 });
    for (const x of [-1.2, 0, 1.2]) put(K.wood, P.box(0.12, 0.5, 0.7), L.wood, x, 0.25, 0, null, { uv: 1 });
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < (lite ? 1 : 5); j++) {
        const u = lite ? 0 : j / 5;
        put(K.plain, lite ? P.cone(0.36, 0.75, 8) : P.cyl(0.36 * Math.sqrt(1 - u * u * 0.9), 0.38 * Math.sqrt(1 - Math.max(0, u - 0.2) ** 2 * 0.9), 0.15, 12), j % 2 ? '#d8b463' : '#c9a353', (i - 1) * 0.95, 0.63 + j * 0.14 + (lite ? 0.3 : 0), 0); // prettier-ignore
      }
    for (let i = 0; i < 3; i++)
      put(K.plain, P.box(0.16, 0.09, 0.04), C.cloth[i % C.cloth.length], (i - 1) * 0.95, 0.66, 0.38, null, flat);
  },
  fir(T, put, k) {
    const { K, L, lite } = T,
      h = 4.6 + (k % 4) * 0.7;
    put(K.wood, P.cyl(0.14, 0.24, 1.6, 7), L.wood, 0, 0.7, 0, null, { uv: 1 });
    for (let i = 0; i < 4; i++) {
      const u = i / 4;
      put(K.plain, P.cone(1.55 * (1 - u * 0.72), h * 0.36, lite ? 7 : 10), i % 2 ? '#3f6650' : '#365a47', 0, 1.3 + u * h * 0.78, 0, { ry: i * 0.6 }); // prettier-ignore
      put(
        K.plain,
        P.cone(1.18 * (1 - u * 0.72), h * 0.2, lite ? 7 : 10),
        '#eaf2f6',
        0,
        1.3 + u * h * 0.78 + h * 0.1,
        0,
        { ry: i * 0.6 },
        flat,
      );
    }
  },
  wood(T, put) {
    const { K } = T;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 8 - j; i++) put(K.wood, raw(P.cyl(0.17, 0.17, 1.4, 6)).rotateX(Math.PI / 2), (i + j) % 2 ? '#8a6844' : '#7a5a3a', (i - 3.5 + j / 2) * 0.35, 0.18 + j * 0.3, 0, null, { uv: 1 }); // prettier-ignore
  },
  rock(T, put, k) {
    const c = mix(T.L.stone, '#8a887e', 0.4);
    put(T.K.plain, lump(T.lite, 1.3, 1.15, 1, k), c, 0, 0, 0, { ry: k });
    put(T.K.plain, lump(T.lite, 0.62, 0.55, 0.6, k + 2), mix(c, '#ffffff', 0.08), 1.35, 0, 0.55, { ry: k * 2 });
  },
  reeds(T, put, k) {
    const { K, lite } = T;
    put(K.plain, raw(new THREE.CircleGeometry(1, 14)).rotateX(-Math.PI / 2).scale(1.9, 1, 1.3), '#5f7f86', 0, 0.09, 0, null, flat); // prettier-ignore
    put(K.plain, raw(new THREE.CircleGeometry(1, 10)).rotateX(-Math.PI / 2).scale(1.2, 1, 0.5), '#9fb9bc', 0.2, 0.1, -0.3, null, flat); // prettier-ignore
    for (let i = 0; i < (lite ? 9 : 24); i++) {
      const a = i * 0.72 + k,
        h = 0.9 + ((i * 7) % 5) * 0.2,
        x = Math.sin(a) * (1.75 + (i % 3) * 0.16),
        z = Math.cos(a) * (1.15 + (i % 3) * 0.16);
      put(K.plain, P.cone(0.05, h, 4), ['#6f8446', '#84964e'][i % 2], x, h / 2, z, { rz: Math.sin(i) * 0.12 }, flat);
      if (i % 4 === 0) put(K.plain, P.cyl(0.055, 0.055, 0.26, 6), '#6a4a30', x, h, z, null, flat);
    }
  },
  palm(T, put, k) {
    palm(T, put, k);
  },
  jars(T, put) {
    for (const [x, z, s] of [
      [0, 0, 1],
      [0.95, 0.25, 0.8],
      [-0.7, 0.55, 0.7],
    ]) {
      // prettier-ignore
      put(T.K.plain, sculpt(T.lite ? 8 : 12, T.lite ? 5 : 8, (a, b, c) => [a * 0.5 * s * (1 - 0.25 * b), (b + 1) * 0.62 * s, c * 0.5 * s * (1 - 0.25 * b)]), '#b8683e', x, 0, z); // prettier-ignore
      put(T.K.plain, P.cyl(0.24 * s, 0.17 * s, 0.2 * s, 10), '#a65a34', x, 1.24 * s, z);
    }
  },
  // a tree that was here before the ash was
  snag(T, put, k) {
    const { K } = T,
      c = '#4a4248';
    put(K.wood, P.cyl(0.12, 0.3, 3.4, 7), c, 0, 1.6, 0, { rz: 0.07 }, { uv: 1 });
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + k,
        l = 1.5 - i * 0.18;
      put(K.wood, raw(P.cyl(0.03, 0.1, l, 5)).translate(0, l / 2, 0).rotateZ(0.95), c, 0, 1.7 + i * 0.36, 0, { ry: a }, { uv: 1 }); // prettier-ignore
    }
  },
};
/* A track from the last tile of the town's ground to the edge of its map: two ruts and what grows between them; its edges wander. */
function track(T, turned, e) {
  const { K, L, lite, ts, c, at, span, W } = T,
    from = span / 2 - 0.3,
    to = (W * ts) / 2,
    n = lite ? 4 : Math.max(5, Math.round((to - from) / 2.2)),
    dirt =
      { hot: '#c9a066', temperate: '#8a6c4a', wet: '#5e4e3a', cold: '#b9c2c8', ashen: '#5a5256', steppe: '#9c7f52' }[
        T.st.folk.land
      ] || '#8a6c4a',
    pos = [],
    idx = [];
  const strip = (col, y, half, off, wob) => {
    pos.length = idx.length = 0;
    for (let i = 0; i <= n; i++) {
      const l = from + ((to - from) * i) / n;
      for (const s of [-1, 1]) {
        const o =
          at(c) + off + s * half * (1 + wob * Math.sin(l * 0.9 + s * 2 + e)) + 0.35 * Math.sin(l * 0.23) * Math.min(1, i / 2);
        pos.push(turned ? e * l : o, y, turned ? o : e * l);
      }
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    if (turned === e > 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; // (its face up)
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    K.plain.add(raw(g), col, { x: 0, y: 0, z: 0 }, flat);
  };
  strip(dirt, 0.07, 1.75, 0, 0.16);
  if (!lite) for (const s of [-1, 1]) strip(mix(dirt, '#3a2c20', 0.22), 0.085, 0.27, s * 0.85, 0.4);
  // grass between the ruts
  if (!lite) strip(mix(dirt, YARD[T.st.folk.land] || YARD.temperate, 0.75), 0.082, 0.28, 0, 0.6);
}
function commonLand(T, S, townId) {
  if (T.span >= T.W * T.ts - 0.01) return;
  const land = R.mapOf(S, townId).terrain,
    G = R.groundOf(S.areas[townId]);
  for (const turned of [false, true])
    for (const e of [-1, 1]) {
      const k = e > 0 ? G.hi : G.lo;
      if (land[turned ? 18 * T.W + k : k * T.W + 18] !== R.WALL) track(T, turned, e); // (none to a wall without a gate in it)
    }
  for (const q of R.commonOf(S, townId)) {
    const x = T.at(q.x),
      z = T.at(q.y),
      ry = q.seed * 0.61;
    if (q.kind === 'cart') PROPS.cart(T.K, T.st, T.r, x, z, ry);
    else KINDS[q.kind](T, T.stand(x, z, ry), q.seed % 97);
  }
}
export { commonLand, KINDS as COMMON };
