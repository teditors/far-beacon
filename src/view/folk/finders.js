/* The finders (commission 15): towns made from what everybody else has thrown away, by people who are clever, proud and good at it.
   From a mile away: a leaning heap with a crow's nest and a hundred flags. Up close: walls of doors, roofs of signs, a tower of
   chairs, a boat upside down. What they build with is from the other peoples of their own world (B.st.folk.near, worked out by
   rules/folk.js): a stepped gable, a chrome fin, a serpent's head, a bubble with its garden, a spire that somebody never finished.
   bones: the shapes; skin: what they are made of. See frame.js; the boards are painted by broken.js. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { grid, loft, sculpt, tube } from '../shape.js';
import { bubble } from './bubble.js';
import { comb } from './broken.js';
import { crown, perch } from './cats.js';
import { coloursOf, mix, tone } from './colour.js';
import { slab } from './cut.js';
import { serpent } from './daykeepers.js';
import { FOLK } from './frame.js';
import { stick } from './stick.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
const TAU = Math.PI * 2;
const at = (l, i) => l[((Math.floor(i) % l.length) + l.length) % l.length];
const rust = (B) => (B.C.id === 'chalk' ? '#5a5a60' : B.C.id === 'neon' ? '#4a4668' : '#a4623e');
const board = (B) => (B.C.id === 'neon' ? mix(B.L.wood, '#6a5a9a', 0.5) : mix(B.L.wood, '#c89a62', 0.45));
const bright = (B, i) => at(B.C.cloth, i);
/* The building as one of the other peoples would have made it: their skin, in their colours; i which of them. */
const nearOf = (B) => B.st.folk.near || ['burghers', 'daykeepers', 'domes'].map((id) => ({ id, palette: B.st.folk.palette })); // (in the gallery)
function from(B, i) {
  const o = at(nearOf(B), i),
    st = Object.assign({}, B.st, {
      folk: Object.assign({}, B.st.folk, { palette: o.palette, odd: null, parts: { bones: o.id, skin: o.id } }),
    });
  return Object.assign({}, B, { st, C: coloursOf(st, () => 0.37 + ((i * 0.31) % 0.6), B.b), skin: FOLK[o.id].skin, id: o.id });
}
// A string of flags from one point to another, hanging, n of them
function flags(B, x0, y0, z0, x1, y1, z1, n, k, big) {
  const l = Math.hypot(x1 - x0, z1 - z0) || 1,
    ry = Math.atan2(-(z1 - z0), x1 - x0),
    sag = Math.hypot(l, y1 - y0) * 0.1;
  if (B.lite) n = Math.ceil(n / 2);
  const p = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t];
  const m = B.lite ? 3 : Math.max(3, Math.ceil(n / 2));
  for (let i = 0; i < m; i++) stick(B, B.K.plain, '#7a6a58', ...p(i / m), ...p((i + 1) / m), 0.024);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = p((i + 0.5) / n),
      w = (big || 1) * (0.42 + (((i + k) * 7) % 3) * 0.07),
      h = (big || 1) * (0.55 + (((i + k) * 5) % 4) * 0.1),
      s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    if ((i + k) % 3 === 1) s.lineTo(w / 2, -h), s.lineTo(0, -h * 0.7), s.lineTo(-w / 2, -h);
    else if ((i + k) % 3 === 2) s.lineTo(w / 2, -h * 0.8), s.lineTo(-w / 2, -h * 0.8);
    else s.lineTo(0, -h);
    B.put(B.K.cloth, raw(new THREE.ShapeGeometry(s)), bright(B, i + k), x, y, z, { ry, rx: 0.12 * Math.sin(i * 2 + k) }, flat);
  }
}
/* A piece of another people's town, put to use: about s metres high, its foot at (x, y, z), looking along ry, leaning by rz */
function relic(B, i, x, y, z, s, ry, rz) {
  const O = from(B, i),
    { K } = B,
    place = B.face(x, z, ry || 0),
    put = (k, g, c, a, b, d, turn, o) => place(k, raw(g).rotateZ(rz || 0), c, a * Math.cos(rz || 0) - b * Math.sin(rz || 0), y + b * Math.cos(rz || 0) + a * Math.sin(rz || 0), d, turn, o); // prettier-ignore
  if (O.id === 'burghers') {
    // the gable of a town house, steps and all
    const p = [[-0.5, 0], [0.5, 0], [0.5, 0.42], [0.34, 0.42], [0.34, 0.64], [0.18, 0.64], [0.18, 0.86], [-0.18, 0.86], [-0.18, 0.64], [-0.34, 0.64], [-0.34, 0.42], [-0.5, 0.42]]; // prettier-ignore
    put(K.plain, slab(p.map(([a, b]) => [a * s, b * s]), 0.3), O.C.wall, 0, 0, 0); // prettier-ignore
    put(K.plain, slab([[-0.2, 0.86], [0.2, 0.86], [0.2, 0.91], [-0.2, 0.91]].map(([a, b]) => [a * s, b * s]), 0.4), O.C.trim, 0, 0, 0, null, soft); // prettier-ignore
    for (const e of [-1, 0, 1])
      put(K.glass, new THREE.PlaneGeometry(0.16 * s, 0.2 * s), '#ffcf80', e * 0.26 * s, (e ? 0.22 : 0.52) * s, 0.17, null, flat);
    for (const e of [-1, 0, 1])
      put(K.plain, P.box(0.2 * s, 0.03 * s, 0.1), O.C.frame, e * 0.26 * s, ((e ? 0.22 : 0.52) - 0.115) * s, 0.18, null, flat);
  } else if (O.id === 'afronauts') {
    O.skin.fin(Object.assign({}, O, { K: Object.assign({}, B.K, { neon: B.K.plain }) }), {
      x,
      z,
      y,
      w: s * 0.5,
      h: s,
      ry: ry || 0,
      swept: true,
    });
  } else if (O.id === 'daykeepers') serpent(O, place, 0, y - s * 0.12, 0.1, s * 0.5);
  else if (O.id === 'domes') {
    B.put(K.bubble, bubble(s * 0.5, s * 0.5, s * 0.5, -0.5, s > 3 ? 2 : 1, y, s * 0.6), '#5c9a4a', x, y + s * 0.25, z, { ry }, { ownUv: true, edge: 0 }); // prettier-ignore
    B.put(
      K.plain,
      raw(new THREE.TorusGeometry(s * 0.44, 0.09, 6, 16)).rotateX(Math.PI / 2),
      '#eef0ea',
      x,
      y + 0.02,
      z,
      null,
      soft,
    );
  } else {
    const w = O.skin.wall(O, null).c,
      g = comb(B.lite ? 5 : 8, B.lite ? 8 : 13, (t, a) => {
        const v = 1 - t,
          q = s * 0.21 * Math.max(0.14, (1 - v ** 2.3) ** 0.6) * (1 + 0.07 * Math.cos(a * 5 + v * 2));
        return [Math.sin(a) * q + (rz ? -v * s * rz : 0), v * s, Math.cos(a) * q];
      }, 9, Math.max(3, Math.round(s * 0.9))); // prettier-ignore
    B.put(K.comb, g, w, x, y, z, null, { ownUv: true, edge: 0 });
    O.skin.finial(O, x - (rz ? s * rz : 0), y + s * 0.98, z, s * 0.13, i);
  }
}
// an old chair (they are never quite the same), its feet at y; upside down if turned over
function chair(B, put, x, y, z, turn, i) {
  const c = i % 3 ? board(B) : bright(B, i),
    k = B.K.wood,
    g = (w, h, d, a, b, e) => put(k, raw(P.box(w, h, d)).translate(a, b, e), c, x, y, z, turn, soft);
  g(0.52, 0.07, 0.5, 0, 0.48, 0);
  g(0.5, 0.12, 0.06, 0, 1.0, -0.22);
  if (B.lite) return g(0.5, 0.48, 0.06, 0, 0.72, -0.22);
  for (const s of [-1, 1]) {
    g(0.06, 0.48, 0.06, s * 0.22, 0.24, 0.2);
    g(0.06, 1.06, 0.06, s * 0.22, 0.53, -0.22);
  }
  g(0.44, 0.06, 0.04, 0, 0.78, -0.22);
}

/* ---------- bones ---------- */
/* A room set on top of what was there, a little askew: B.mass turned by ry about its own middle and leaning */
function hut(B, o) {
  const c = Math.cos(o.ry || 0),
    s = Math.sin(o.ry || 0),
    [cx, cz] = B.at(o.x || 0, o.z || 0),
    b = Object.assign({}, B.b, { cx, cz, ry: B.front + (o.ry || 0), open: false }),
    T = Object.assign({}, B, { b, front: b.ry });
  // (the same building, seen from its own middle: every part goes through at, put and face)
  T.at = (x, z) => B.at((o.x || 0) + x * c + z * s, (o.z || 0) - x * s + z * c);
  T.put = (k, g, col, x, y, z, turn, q) => {
    const [px, pz] = [(o.x || 0) + (x || 0) * c + (z || 0) * s, (o.z || 0) - (x || 0) * s + (z || 0) * c];
    // turned about its own axis first, then with the room
    return B.face(px, pz, o.ry || 0)(k, g, col, 0, y, 0, turn, q);
  };
  T.face = (x, z, ry) => B.face((o.x || 0) + x * c + z * s, (o.z || 0) - x * s + z * c, (o.ry || 0) + ry);
  T.mass = (m) => {
    const M = Object.assign({ x: 0, z: 0 }, m),
      w = B.skin.wall(T, M);
    T.put(w.k, P.box(M.w, M.h, M.d), w.c, M.x, M.y + M.h / 2, M.z, null, w.o);
    for (const [
      id,
      x,
      z,
      len,
      ry,
    ] of [['f', 0, M.d / 2, M.w, 0], ['b', 0, -M.d / 2, M.w, Math.PI], ['r', M.w / 2, 0, M.d, Math.PI / 2], ['l', -M.w / 2, 0, M.d, -Math.PI / 2]]) // prettier-ignore
      B.skin.face(T, { id, len, ry, put: T.face(M.x + x, M.z + z, ry), door: null }, M);
    return M;
  };
  return T;
}
// a lean-to roof of theirs over a room: one slope, its edge ragged; or two
function shed(B, w, d, y, h, two) {
  const roof = B.skin.roofing(B),
    e = 0.35;
  if (two) {
    for (const s of [-1, 1]) B.put(roof.k, grid(2, 3, false, (r, c) => [(c / 3 - 0.5) * (w + e * 2), y + (r ? -0.12 : h) + 0.05 * Math.sin(c * 2 + s), s * (r ? d / 2 + e : 0)]), roof.c, 0, 0, 0, null, Object.assign({}, roof.o, soft)); // prettier-ignore
    for (const s of [-1, 1]) B.put(B.K.patch, slab([[-d / 2, 0], [d / 2, 0], [0, h - 0.06]], 0.16), mix(roof.c, board(B), 0.5), (s * w) / 2 - s * 0.1, y - 0.02, 0, { ry: Math.PI / 2 }, soft); // prettier-ignore
  } else {
    B.put(roof.k, grid(2, 3, false, (r, c) => [(c / 3 - 0.5) * (w + e * 2), y + (r ? 0.08 : h) + 0.05 * Math.sin(c * 2), r ? d / 2 + e : -d / 2 - e]), roof.c, 0, 0, 0, null, Object.assign({}, roof.o, soft)); // prettier-ignore
    B.put(
      B.K.patch,
      P.box(w * 0.98, h - 0.05, 0.14),
      mix(roof.c, board(B), 0.5),
      0,
      y + (h - 0.05) / 2,
      -d / 2 + 0.07,
      null,
      soft,
    );
    for (const s of [-1, 1]) B.put(B.K.patch, slab([[-d / 2, 0], [d / 2, 0], [d / 2, 0.02], [-d / 2, h - 0.05]], 0.14), mix(roof.c, board(B), 0.5), s * (w / 2 - 0.08), y, 0, { ry: -Math.PI / 2 }, soft); // prettier-ignore
  }
  return y + h;
}
// A boat, keel up, for a roof: w along x, d wide, h high
function boat(B, y, w, d, h) {
  const c = bright(B, Math.floor(B.r() * 5)),
    n = B.lite ? 8 : 14,
    m = B.lite ? 5 : 8,
    half = (t) => Math.sin(Math.min(1, 0.16 + t * 1.5, 0.05 + (1 - t) * 2.2) * (Math.PI / 2)) ** 0.8;
  B.put(B.K.wood, grid(n + 1, m, false, (r, q) => {
    const t = r / n,
      a = (q / m) * Math.PI,
      k = half(t);
    return [(t - 0.5) * w, y + Math.max(0, Math.sin(a)) ** 0.8 * h * (0.55 + 0.45 * k) * (t < 0.02 || t > 0.98 ? 0.75 : 1), Math.cos(a) * (d / 2) * k];
  }), c, 0, 0, 0, null, { uv: 1.6, edge: 0 }); // prettier-ignore
  // a stripe along each side, the keel, and its name still on it (nobody can read it upside down)
  for (const s of [-1, 1]) B.put(B.K.plain, tube(Array.from({ length: 9 }, (_, i) => {
    const t = 0.04 + (i / 8) * 0.92;
    return [(t - 0.5) * w, y + h * 0.26 * (0.55 + 0.45 * half(t)), s * (d / 2) * half(t) * 0.985, 0.075];
  }), { seg: 5 }), '#f2ead6', 0, 0, 0, null, soft); // prettier-ignore
  B.put(B.K.wood, slab([[-w * 0.46, 0], [w * 0.5, 0], [w * 0.53, 0.5], [w * 0.4, 0.42], [-w * 0.46, 0.3]], 0.14), tone(c, 0.7), 0, y + h * 0.9, 0, null, soft); // prettier-ignore
  return y + h + 0.4;
}
const bones = {
  house(B) {
    const { r, w, d, kind } = B,
      y0 = B.H0,
      shape = kind === 'inn' ? 0 : kind === 'shop' ? 1 : Math.floor(r() * 4), // 0 the boat, 1 rooms on rooms, 2 the cistern, 3 half a house of somebody else's
      long = w >= d,
      which = Math.floor(r() * 5);
    B.mass({ y: 0, w, h: y0, d, ground: true });
    B.skin.edge(B, { w, d, y: y0 });
    let top;
    if (shape === 0) {
      const T = long ? B : hut(B, { ry: Math.PI / 2 }),
        [L, S] = long ? [w, d] : [d, w];
      top = boat(T, y0 + 0.1, L * 1.16, S * 1.12, Math.min(3.4, S * 0.55));
      // a stovepipe through the hull, and somewhere to sit beside it
      pipe(B, w * 0.22, top - 1.4, -d * 0.12, 1.7);
      crown(B, 0, top - 0.3, 0, 1.1, 1.4);
    } else if (shape === 1) {
      let y = y0,
        q = 0.86;
      for (let i = 0; i < 2 + (Math.min(w, d) > 5.5 ? 1 : 0); i++) {
        const a = (r() - 0.5) * 0.34,
          T = hut(B, { x: (r() - 0.5) * w * 0.12, z: (r() - 0.5) * d * 0.12, ry: a }),
          h = 2.3;
        T.mass({ y, w: w * q, h, d: d * q });
        T.skin.edge(T, { w: w * q, d: d * q, y: y + h });
        y += h;
        q *= 0.74;
      }
      const T = hut(B, { ry: 0.12 });
      top = shed(T, (w * q) / 0.74, (d * q) / 0.74, y, 1.0);
      chairs(B, w * 0.32, y0 + 0.1, -d * 0.3, 4 + Math.floor(r() * 4));
      relic(B, which, -w * 0.36, y0 + 0.05, d * 0.34, 2.2, 0, 0.08);
    } else if (shape === 2) {
      // a great round cistern on legs over the house, with a door cut in it
      const R = Math.min(w, d) * 0.4;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.skin.leg(B, { x: a * w * 0.4, z: b * d * 0.4, x1: a * R * 0.6, z1: b * R * 0.6, y0, y1: y0 + 1.9, r: 0.13 }); // prettier-ignore
      B.put(B.K.wood, raw(P.cyl(R, R * 0.96, 3.0, B.lite ? 10 : 18)), board(B), 0, y0 + 3.3, 0, null, { uv: 1.4, edge: 0 });
      for (const k of [0, 1, 2]) B.put(B.K.plain, raw(new THREE.TorusGeometry(R + 0.02, 0.06, 5, B.lite ? 10 : 20)).rotateX(Math.PI / 2), rust(B), 0, y0 + 2.2 + k * 1.1, 0, null, soft); // prettier-ignore
      B.skin.window(B, B.face(0, R * 0.99, 0), 0, y0 + 3.4, 1, 1, { i: 1 });
      B.skin.disc(B, { y: y0 + 4.8, r: R * 1.2, h: 1.5, cone: true });
      ladder(B, w * 0.3, y0, d * 0.42, w * 0.1, y0 + 2.6, R * 0.9);
      top = y0 + 6.4;
      B.skin.finial(B, 0, top - 0.1, 0, 0.8, which);
      crown(B, -w * 0.3, y0 + 0.2, d * 0.2, 1, 1.4);
    } else {
      // half of somebody else's house, stood up again, and one's own built against it
      const s = Math.min(3.9, w * 0.62);
      const T = hut(B, { x: w * 0.14, z: -d * 0.08, ry: -0.09 });
      T.mass({ y: y0, w: w * 0.66, h: 2.4, d: d * 0.78 });
      top = shed(T, w * 0.66, d * 0.78, y0 + 2.4, 1.5, true);
      relic(B, which, -w * 0.24, y0 + 0.05, d * 0.36, s, 0, -0.05);
      relic(B, which + 1, w * 0.42, y0 + 0.05, d * 0.4, 1.7, 0.3, 0.1);
      pipe(B, w * 0.2, top - 1.1, -d * 0.2, 1.6);
      top = Math.max(top, y0 + s);
    }
    // flags to wherever there is something to tie them to
    flags(B, -w / 2 - 0.1, y0 + 0.6, d / 2 + 0.15, 0, top + 0.5, 0, 5, which);
    flags(B, w / 2 + 0.1, y0 + 0.6, d / 2 + 0.15, 0, top + 0.5, 0, 5, which + 2);
    stick(B, B.K.wood, board(B), 0, top - 0.8, 0, 0, top + 0.6, 0, 0.09);
    perch(B, w * 0.4, y0 + 0.3, d * 0.42);
    return top + 0.4;
  },
  great(B) {
    // the heap: everything good that ever came in, room upon room, leaning; a mast through it with a crow's nest, and the flags
    const { w, d } = B,
      s = Math.min(w, d),
      near = nearOf(B).length;
    B.mass({ y: 0, w, h: B.H0, d, ground: true, great: true });
    B.skin.edge(B, { w, d, y: B.H0 });
    let y = B.H0,
      x = 0,
      z = 0;
    const H = [3.0, 2.8, 2.6, 2.5, 2.3],
      SIZE = [0.86, 0.7, 0.56, 0.44, 0.32];
    H.forEach((h, i) => {
      const T = hut(B, { x, z, ry: [0.1, -0.16, 0.22, -0.12, 0.3][i] }),
        a = w * SIZE[i],
        b = d * SIZE[i];
      T.mass({ y, w: a, h, d: b });
      T.skin.edge(T, { w: a, d: b, y: y + h });
      // on each ledge something that somebody else had finished with
      if (i < 4) {
        relic(T, i, -a * 0.44, y + h, b * 0.4, 2.6 - i * 0.2, 0, 0.07);
        relic(T, i + 1 + (near > 2 ? 1 : 0), a * 0.42, y + h, b * 0.36, 2.2 - i * 0.15, 0.3, -0.08);
      }
      if (i === 1) relic(T, 2, 0, y + h, -b * 0.42, 3.4, Math.PI, 0);
      y += h;
      x += s * 0.05; // (it leans; it has leant for as long as anybody remembers)
      z -= s * 0.012;
    });
    // the boat has come to rest most of the way up
    const T = hut(B, { x: x + 0.2, z, ry: 0.5 });
    const y1 = boat(T, y - 0.1, s * 0.62, s * 0.3, 1.7);
    // a mast, the nest, and on top of it a chair
    const my = y1 + 5.2;
    stick(B, B.K.wood, board(B), x + 0.2, y - 1, z, x + 0.7, my + 1.4, z, 0.26, 7);
    B.put(B.K.wood, loft([{ y: 1.0, r: 1.0 }, { y: 0.1, r: 0.78 }, { y: 0, r: 0.3 }], { seg: 10 }), board(B), x + 0.6, my - 1, z, null, { uv: 1.2, edge: 0 }); // prettier-ignore
    B.put(B.K.plain, raw(new THREE.TorusGeometry(1.0, 0.07, 6, 14)).rotateX(Math.PI / 2), rust(B), x + 0.6, my, z, null, soft);
    B.put(
      B.K.cloth,
      raw(new THREE.PlaneGeometry(2.3, 1.3)).translate(1.2, 0, 0),
      bright(B, 0),
      x + 0.72,
      my + 0.75,
      z,
      { ry: 0.3 },
      flat,
    );
    B.put(B.K.cloth, raw(new THREE.CircleGeometry(0.36, 12)), bright(B, 1), x + 1.8, my + 0.78, z - 0.3, { ry: 0.3 }, flat);
    // a hundred flags
    const n = B.lite ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.35,
        far = i % 2 ? 0.56 : 0.5;
      flags(B, Math.sin(a) * w * far, B.H0 + (i % 2 ? 0.7 : 2.6), Math.cos(a) * d * far, x + 0.6, my + 0.5, z, 13, i, 1.7);
    }
    ladder(B, w * 0.36, B.H0, d * 0.46, w * 0.22, B.H0 + 3.1, d * 0.4);
    chairs(B, -w * 0.4, B.H0 + 0.1, d * 0.32, 7);
    crown(B, w * 0.1, B.H0 + 0.2, d * 0.46, 1.2, 2);
    return my + 2;
  },
};
// a stack of chairs, n high, that nobody would call dangerous
function chairs(B, x, y, z, n) {
  for (let i = 0; i < n; i++)
    chair(
      B,
      B.put,
      x + 0.07 * Math.sin(i * 2.1),
      y + i * 0.55,
      z + 0.06 * Math.cos(i * 1.7),
      { ry: i * 1.9, rz: 0.05 * Math.sin(i * 3) },
      i,
    );
}
function ladder(B, x0, y0, z0, x1, y1, z1) {
  const c = board(B),
    n = Math.round((y1 - y0) / 0.42);
  for (const s of [-0.24, 0.24]) stick(B, B.K.wood, c, x0 + s, y0, z0, x1 + s, y1, z1, 0.08);
  if (!B.lite) for (let i = 1; i < n; i++) B.put(B.K.wood, P.box(0.48, 0.05, 0.05), c, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, z0 + ((z1 - z0) * i) / n, null, flat); // prettier-ignore
}
// a stovepipe made of whatever was round, with a kettle for a cowl
function pipe(B, x, y, z, h) {
  B.put(B.K.plain, P.cyl(0.17, 0.19, h, 9), rust(B), x, y + h / 2, z, null, soft);
  B.put(B.K.plain, P.cyl(0.22, 0.22, 0.12, 9), tone(rust(B), 0.75), x, y + h * 0.5, z, null, flat);
  B.put(
    B.K.plain,
    sculpt(9, 6, (a, b, c) => [a * 0.3, b * 0.24, c * 0.3]),
    bright(B, 2),
    x,
    y + h + 0.16,
    z,
    null,
    soft,
  );
  B.put(B.K.plain, tube([[0.24, 0.02, 0, 0.05], [0.42, 0.12, 0, 0.045], [0.5, 0.3, 0, 0.035]], { seg: 5, smooth: 1 }), bright(B, 2), x, y + h + 0.14, z, null, flat); // prettier-ignore
  B.smoke(x, y + h + 0.6, z);
}

/* ---------- skin ---------- */
const skin = {
  wall(B, m) {
    if (m && m.ground && !B.b.open)
      B.put(B.K.stone, P.box(m.w + 0.24, 0.3, m.d + 0.24), B.L.stone, m.x || 0, 0.15, m.z || 0, null, { uv: 2 });
    return { k: B.K.patch, c: mix(bright(B, Math.abs(B.b.cx * 0.7 + B.b.cz * 1.3 + (m ? m.y || 0 : 0))), board(B), B.C.id === 'chalk' || B.C.id === 'neon' ? 0.35 : 0.5), o: { edge: 0 } }; // prettier-ignore
  },
  face(B, f, m) {
    const { put, len } = f,
      { y, h } = m,
      { K } = B;
    if (m.gable) return skin.window(B, put, 0, y + h * 0.3, Math.min(1.3, len * 0.3), 1, { i: 1 });
    // posts at the corners: an oar, a bedpost, a mast; none quite upright
    for (const s of [-1, 1]) put(K.wood, P.box(0.2, h + 0.1, 0.2), board(B), (s * len) / 2, y + h / 2, -0.02, { rz: s * 0.02 }, { along: true, edge: 0 }); // prettier-ignore
    if (m.bare) return;
    // doors, side by side, that do not open; between them a window from somebody else's house, a sign, a wheel
    const n = Math.max(1, Math.round(len / 1.25)),
      bay = len / n,
      seed = Math.round(Math.abs(B.b.cx * 3 + B.b.cz * 5 + y * 2 + (f.ry || 0) * 7));
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i + 0.5) * bay,
        q = (seed + i * 5) % 7;
      if (f.door !== null && Math.abs(x - f.door) < 1.45) continue;
      const roomy = (f.door === null || Math.abs(x - f.door) > 2.1) && x > -len / 2 + 0.7 && x < len / 2 - 0.7;
      if (q % 3 === 0 && roomy) {
        // a window as another people makes them
        const O = from(B, seed + i);
        put(K.wood, P.box(1.5, h * 0.66, 0.07), O.C.wall, x, y + h * 0.54, 0.02 + 0.007 * ((seed + i) % 3), null, {
          uv: 1.2,
          edge: 0,
        }); // (no two boards on a wall in one plane)
        O.skin.window(
          O,
          (k, g, c, a, b, e, t, o) => put(k, g, c, a, b, (e || 0) + 0.055, t, o),
          x,
          y + h * 0.56,
          0.86,
          h * 0.36,
          { i },
        );
      } else if (q === 1 && !B.lite && roomy) {
        // the wheel of a cart, and a board with something painted on it
        put(K.wood, raw(new THREE.TorusGeometry(0.52, 0.07, 6, 16)), board(B), x, y + h * 0.42, 0.1, null, soft);
        for (let k = 0; k < 4; k++)
          put(K.wood, P.box(1.0, 0.055, 0.05), board(B), x, y + h * 0.42, 0.1, { rz: (k * Math.PI) / 4 }, flat);
        put(K.plain, P.box(1.05, 0.42, 0.06), bright(B, i + 1), x, y + h * 0.84, 0.05, { rz: 0.06 }, { ink: 0.6 });
        put(K.plain, P.box(0.7, 0.07, 0.02), '#f6eeda', x, y + h * 0.84, 0.09, { rz: 0.06 }, flat);
      } else
        door(
          B,
          put,
          x,
          y + (m.ground ? 0.35 : 0.12),
          0.05 + 0.006 * ((seed + i) % 4),
          Math.min(1.02, bay * 0.84),
          h * 0.72 + 0.14 * Math.sin(i * 3),
          seed + i,
        );
    }
  },
  window(B, put, x, y, w, h, o) {
    // round, from a ship
    const { K } = B,
      s = Math.min(w, h * 1.15) / 2,
      lit = ['#ffcf80', '#ffc266', '#ffd998'][Math.floor(B.r() * 3)];
    put(K.glass, raw(new THREE.CircleGeometry(s, B.lite ? 9 : 16)), lit, x, y, 0.06, null, flat);
    put(
      K.chrome,
      raw(new THREE.TorusGeometry(s, 0.08, 6, B.lite ? 9 : 18)),
      B.C.id === 'chalk' ? '#b8b8c0' : '#d0a45a',
      x,
      y,
      0.06,
      null,
      soft,
    );
    if (B.lite) return;
    for (let i = 0; i < 6; i++)
      put(K.plain, P.ball(0.035, 5, 4), '#7a5a30', x + Math.sin(i * 1.047) * s, y + Math.cos(i * 1.047) * s, 0.15, null, flat);
    put(K.plain, P.box(w + 0.35, 0.08, 0.3), bright(B, (o && o.i) || 0), x, y - s - 0.12, 0.12, null, { ink: 0.6 });
  },
  door(B, put, x) {
    // two halves of different doors, one above the other, under half a cartwheel
    const { K, C } = B,
      w = 1.2,
      h = 2.4,
      l = B.b.open ? x - w - 0.28 : x,
      z = B.b.open ? 0.15 : 0.05;
    for (const s of [-1, 1]) put(K.wood, P.box(0.17, h + 0.15, 0.24), s > 0 ? board(B) : bright(B, 1), x + s * (w / 2 + 0.1), (h + 0.15) / 2, 0.08, null, { along: true, edge: 0 }); // prettier-ignore
    put(K.wood, P.box(w + 0.62, 0.17, 0.3), board(B), x, h + 0.12, 0.09, { rz: 0.02 }, { along: true, edge: 0 });
    put(K.wood, P.box(w, 1.08, 0.08), C.door, l, 0.6, z, null, { along: true, uv: 1 });
    put(K.wood, P.box(w, 1.2, 0.08), bright(B, 2), l, 1.79, z, null, { along: true, uv: 1 });
    put(K.plain, P.box(w * 0.94, 0.06, 0.05), '#4a3c30', l, 1.17, z + 0.05, null, flat);
    put(K.plain, P.ball(0.07, 7, 5), '#e0b04a', l + w * 0.36, 1.0, z + 0.09, null, flat);
    // the wheel over it, half of it, and a horn beside it to say one is here
    put(
      K.wood,
      raw(new THREE.TorusGeometry(0.78, 0.085, 6, B.lite ? 8 : 14, Math.PI)),
      bright(B, 0),
      x,
      h + 0.2,
      0.1,
      null,
      soft,
    );
    for (let i = 1; i < 5; i++) put(K.wood, raw(P.box(0.06, 0.74, 0.05)).translate(0, 0.37, 0), board(B), x, h + 0.2, 0.1, { rz: (i / 5 - 0.5) * Math.PI }, flat); // prettier-ignore
    if (!B.lite) put(K.chrome, loft([{ y: 0.5, r: 0.22 }, { y: 0.36, r: 0.1 }, { y: 0, r: 0.035 }], { seg: 10 }), '#d8b060', x + w / 2 + 0.42, 1.5, 0.14, { rz: -0.5, rx: 0.4 }, soft); // prettier-ignore
    put(K.patch, P.box(w + 0.7, 0.09, 0.95), board(B), x, 0.05, 0.42, null, soft);
    put(K.glow, P.box(0.2, 0.28, 0.2), C.light, x - w / 2 - 0.4, 2.3, 0.3, null, flat);
    put(K.plain, P.box(0.27, 0.05, 0.27), '#4a3c30', x - w / 2 - 0.4, 2.47, 0.3, null, flat);
    put(K.plain, P.box(0.05, 0.05, 0.32), '#4a3c30', x - w / 2 - 0.4, 2.52, 0.14, null, flat);
    if (B.kind) B.light(x, 2.6, B.d / 2 + 0.9);
  },
  roofing: (B) => ({ k: B.K.patch, c: tone(bright(B, Math.floor(B.r() * 5)), 0.92), o: {} }),
  // along the lip of a step: pots, boots and tins, each with something growing in it, or nothing
  cap(B, put, x, y, w) {
    put(B.K.wood, P.box(w + 0.1, 0.12, 0.45), board(B), x, y, 0, null, { along: true, edge: 0 });
    if (B.lite) return;
    for (let i = 0, n = Math.max(1, Math.round(w / 0.8)); i < n; i++) {
      const px = x + ((i + 0.5) / n - 0.5) * w,
        s = 0.12 + ((i * 7) % 4) * 0.025;
      put(B.K.plain, P.cyl(s, s * 0.8, s * 2.1, 8), bright(B, i), px, y + 0.06 + s, 0, null, { ink: 0.6, edge: 0 });
      if (i % 2)
        put(
          B.K.plain,
          sculpt(6, 4, (a, b, c) => [a * s * 1.3, Math.max(-0.2, b) * s * 1.5, c * s * 1.3]),
          '#6f9a4a',
          px,
          y + 0.08 + s * 2,
          0,
          null,
          flat,
        );
    }
  },
  newel(B, put, y, s) {
    // pots, the largest at the bottom
    for (let i = 0; i < 3; i++) put(B.K.plain, P.cyl(s * (0.4 - i * 0.08), s * (0.32 - i * 0.07), s * 0.42, 9), bright(B, i), 0, y + s * (0.22 + i * 0.4), 0, null, soft); // prettier-ignore
  },
  tread: (B) => ({ k: B.K.patch, c: board(B), o: { edge: 0 } }),
  // a gutter, and washing, and flags
  edge(B, o) {
    const x = o.x || 0,
      z = o.z || 0;
    for (const s of [-1, 1]) {
      B.put(B.K.wood, P.box(o.w + 0.42, 0.17, 0.22), s > 0 ? board(B) : bright(B, 1), x, o.y, z + (s * (o.d + 0.1)) / 2, { rz: 0.012 * s }, { along: true, edge: 0 }); // prettier-ignore
      B.put(B.K.wood, P.box(0.22, 0.17, o.d + 0.42), s > 0 ? bright(B, 3) : board(B), x + (s * (o.w + 0.1)) / 2, o.y, z, { rx: 0.012 * s }, { along: true, edge: 0 }); // prettier-ignore
    }
    flags(
      B,
      x - o.w / 2,
      o.y - 0.05,
      z + o.d / 2 + 0.2,
      x + o.w / 2,
      o.y - 0.05,
      z + o.d / 2 + 0.2,
      Math.max(3, Math.round(o.w / 0.85)),
      Math.round(o.w * 3 + o.y),
    );
  },
  /* A dome of theirs is an umbrella: eight ribs, eight cloths, and a point. */
  dome(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      h = o.h * (o.spire ? 1.1 : 0.92),
      k = 8;
    if (o.drum) {
      const w = skin.wall(B, null);
      B.put(
        w.k,
        raw(new THREE.CylinderGeometry(0.95, 0.97, o.drum, B.lite ? 8 : 16)).scale(rx, 1, rz),
        w.c,
        x,
        o.y - o.drum / 2,
        z,
        null,
        w.o,
      );
      if (o.drum > 0.9 && !B.lite)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          door(
            B,
            B.face(x + Math.sin(a) * rx * 0.97, z + Math.cos(a) * rz * 0.97, a),
            0,
            o.y - o.drum * 0.95,
            0.02,
            Math.min(1, rx * 0.62),
            o.drum * 0.86,
            i,
          );
        }
    }
    for (let i = 0; i < k; i++) {
      const a0 = (i / k) * TAU,
        a1 = ((i + 1) / k) * TAU,
        rows = B.lite ? 4 : 6;
      B.put(B.K.cloth, grid(rows + 1, 3, false, (r, c) => {
        const t = r / rows,
          a = a0 + ((a1 - a0) * c) / 3,
          dip = c === 1 || c === 2 ? 0.955 : 1,
          q = Math.sin(t * Math.PI * 0.5) * (1 - (1 - dip) * t) * 1.04;
        return [x + Math.sin(a) * rx * q, o.y + h * Math.cos(t * Math.PI * 0.5) ** 0.92 - (dip < 1 ? 0 : 0.06 * t), z + Math.cos(a) * rz * q];
      }), i % 2 ? bright(B, 0) : bright(B, 1 + (i % 4 ? 0 : 1)), 0, 0, 0, null, { uv: 1.5, edge: 0 }); // prettier-ignore
      stick(
        B,
        B.K.plain,
        '#5a4c40',
        x + Math.sin(a0) * rx * 0.72,
        o.y + h * 0.7,
        z + Math.cos(a0) * rz * 0.72,
        x + Math.sin(a0) * rx * 1.05,
        o.y - 0.08,
        z + Math.cos(a0) * rz * 1.05,
        0.07,
      );
    }
    B.put(B.K.wood, P.cyl(0.07, 0.1, 0.9, 6), board(B), x, o.y + h + 0.3, z, null, soft);
    if (!o.great) return;
    relic(B, 0, x + rx * 0.7, o.y - 0.2, z + rz * 0.75, rx * 0.8, 0, -0.08);
    flags(B, x - rx * 1.1, o.y, z + rz * 0.6, x, o.y + h + 0.7, z, 9, 1);
    flags(B, x + rx * 1.1, o.y, z + rz * 0.6, x, o.y + h + 0.7, z, 9, 4);
  },
  // a saucer: a cartwheel lying down, with an umbrella over it
  disc(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0;
    if (!o.cone) {
      B.put(
        B.K.patch,
        raw(new THREE.CylinderGeometry(1, 0.94, o.h * 0.4, B.lite ? 10 : 20)).scale(rx, 1, rz),
        board(B),
        x,
        o.y - o.h * 0.1,
        z,
        null,
        soft,
      );
      const n = B.lite ? 6 : 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          p = (q) => [x + Math.sin(q) * rx * 0.94, z + Math.cos(q) * rz * 0.94];
        stick(B, B.K.wood, bright(B, i), p(a)[0], o.y, p(a)[1], p(a)[0], o.y + 1.1, p(a)[1], 0.09);
        stick(B, B.K.wood, board(B), p(a)[0], o.y + 1.05, p(a)[1], p(b)[0], o.y + 1.05, p(b)[1], 0.08);
      }
      return;
    }
    skin.dome(B, { x, z, y: o.y - o.h * 0.05, rx: rx * 0.98, rz: rz * 0.98, h: o.h * 0.95 });
  },
  // their sign: the spoon
  motif(B, s) {
    const bowl = [],
      n = 14;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      bowl.push([Math.sin(a) * s * 0.13, s * 0.2 + Math.cos(a) * s * 0.18]);
    }
    return [
      [new THREE.CircleGeometry(s * 0.5, 9), bright(B, 0)],
      [new THREE.ShapeGeometry(new THREE.Shape(bowl.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, 0.012), '#f4f0e4'],
      [new THREE.PlaneGeometry(s * 0.07, s * 0.46).translate(0, -s * 0.16, 0.012), '#f4f0e4'],
    ];
  },
  // a post of whatever was round: barrels, a drum, a churn
  leg(B, o) {
    const x1 = o.x1 === undefined ? o.x : o.x1,
      z1 = o.z1 === undefined ? o.z : o.z1,
      h = o.y1 - o.y0,
      n = Math.max(1, Math.min(6, Math.round(h / (o.r * 5))));
    for (let i = 0; i < n; i++) {
      const p = (t) => [o.x + (x1 - o.x) * t, o.y0 + h * t, o.z + (z1 - o.z) * t],
        q = o.r * (0.86 + 0.3 * ((i * 5) % 3) * 0.5);
      stick(
        B,
        i % 2 ? B.K.wood : B.K.plain,
        i % 2 ? board(B) : i % 4 ? rust(B) : bright(B, i),
        ...p(i / n),
        ...p((i + 1) / n),
        q * 2,
        8,
      );
    }
  },
  // an oar, a ladder, or a sign on a pole
  fin(B, o) {
    const s = o.w,
      h = o.h,
      put = B.face(o.x, o.z, o.ry || 0),
      rz = o.swept ? -0.16 : 0;
    put(B.K.wood, P.box(0.2, h, 0.2), board(B), 0, o.y + h / 2, 0, { rz }, { along: true, edge: 0 });
    for (let i = 0; i < 3; i++) {
      const y = h * (0.34 + i * 0.25),
        w = s * (1 - i * 0.14);
      put(B.K.plain, slab([[-w * 0.5, -h * 0.09], [w * 0.38, -h * 0.09], [w * 0.55, 0], [w * 0.38, h * 0.09], [-w * 0.5, h * 0.09]], 0.09), bright(B, i), y * -rz * -1 + 0.05, o.y + y, 0.15, { rz: rz * 0.5 + (i - 1) * 0.07, ry: i % 2 ? Math.PI : 0 }, { ink: 0.7 }); // prettier-ignore
      put(B.K.plain, P.box(w * 0.55, h * 0.035, 0.02), '#f6eeda', 0, o.y + y, 0.21, { rz: rz * 0.5 + (i - 1) * 0.07 }, flat);
    }
  },
  // a street lamp: a kettle on a bent oar, with a light in it
  lamp(B, x, z) {
    const { K } = B;
    B.put(K.plain, P.cyl(0.34, 0.38, 0.5, 9), bright(B, 3), x, 0.25, z, null, soft);
    stick(B, K.wood, board(B), x, 0.4, z, x + 0.12, 3.1, z, 0.12);
    stick(B, K.wood, board(B), x + 0.05, 3.0, z, x + 0.72, 3.15, z, 0.08);
    B.put(
      K.plain,
      sculpt(10, 7, (a, b, c) => [a * 0.27, b * 0.21, c * 0.27]),
      bright(B, 0),
      x + 0.68,
      2.72,
      z,
      null,
      soft,
    );
    B.put(K.glow, P.cyl(0.2, 0.16, 0.13, 9), B.C.light, x + 0.68, 2.5, z, null, flat);
    B.put(K.plain, tube([[0.22, 0, 0, 0.045], [0.4, 0.1, 0, 0.04], [0.46, 0.25, 0, 0.03]], { seg: 5, smooth: 1 }), bright(B, 0), x + 0.68, 2.7, z, null, flat); // prettier-ignore
    B.put(K.plain, raw(new THREE.TorusGeometry(0.16, 0.025, 5, 10, Math.PI)), '#4a3c30', x + 0.68, 2.9, z, null, flat);
    B.light(x + 0.68, 2.6, z);
  },
  // on top: a weathercock that is a boot, or a spoon, or a fish; and a small flag
  finial(B, x, y, z, s, i) {
    const { K } = B;
    B.put(K.wood, P.box(0.1 * s + 0.02, 1.9 * s, 0.1 * s + 0.02), board(B), x, y + 0.85 * s, z, null, soft);
    const g = [
      [[-0.42, 0], [0.42, 0], [0.46, 0.2], [0.05, 0.26], [0, 0.72], [-0.38, 0.72]],
      [[-0.55, 0.16], [-0.25, 0.4], [0.2, 0.38], [0.55, 0.12], [0.55, 0.5], [0.2, 0.2], [-0.25, 0.04]],
      [[-0.6, 0.12], [0.1, 0.14], [0.22, 0.28], [0.42, 0.3], [0.56, 0.17], [0.42, 0.04], [0.22, 0.06], [0.1, 0.2], [-0.6, 0.22]],
    ][Math.round(i || 0) % 3]; // prettier-ignore
    B.put(K.plain, slab(g.map(([a, b]) => [a * s, b * s]), 0.06), Math.round(i || 0) % 3 === 2 ? '#c8c8cc' : bright(B, Math.round(i || 0) + 2), x, y + 1.5 * s, z, { ry: 0.5 + (i || 0) }, { ink: 0.7 }); // prettier-ignore
    B.put(
      K.cloth,
      raw(new THREE.PlaneGeometry(0.7 * s, 0.4 * s)).translate(0.38 * s, 0, 0),
      bright(B, i || 0),
      x,
      y + 1.15 * s,
      z,
      { ry: -0.6 },
      flat,
    );
  },
  sign(B, id) {
    const [x, z] = B.at(B.doorX, B.d / 2 + 0.2);
    B.K.signs.push({ id, at: { x, z, ry: B.front } });
    if (id !== 'hall') return;
    const put = B.face(B.doorX, B.d / 2 + 0.32, 0);
    for (const [g, c] of skin.motif(B, 1.9)) put(B.K.plain, g, c, 0, B.H0 + 0.55, 0, { rz: 0.12 }, flat);
    put(B.K.wood, raw(new THREE.TorusGeometry(0.95, 0.1, 6, 9)), board(B), 0, B.H0 + 0.55, 0, { rz: 0.12 }, soft);
  },
};
// A door that has been a door somewhere else: its leaf, two panels, a knob
function door(B, put, x, y, z, w, h, i) {
  z -= 0.013; // (its back lies in the wall, not on it)
  const { K } = B,
    O = i % 3 === 0 ? from(B, i) : B,
    c = i % 3 === 0 ? O.C.door : i % 3 === 1 ? bright(B, i) : tone(board(B), 0.9 + (i % 5) * 0.06);
  put(K.wood, P.box(w, h, 0.09), c, x, y + h / 2, z, { rz: 0.025 * Math.sin(i * 4) }, { along: true, uv: 1, ink: 0.7 });
  if (B.lite) return;
  const dark = tone(c, 0.72);
  if (i % 4 === 1) put(K.plain, raw(new THREE.CircleGeometry(w * 0.26, 12)), '#cfe0dc', x, y + h * 0.7, z + 0.055, null, flat);
  else
    for (const s of [-1, 1])
      put(K.plain, raw(new THREE.PlaneGeometry(w * 0.3, h * 0.3)), dark, x + s * w * 0.21, y + h * 0.7, z + 0.055, null, flat);
  put(K.plain, raw(new THREE.PlaneGeometry(w * 0.7, h * 0.26)), dark, x, y + h * 0.25, z + 0.055, null, flat);
  put(K.plain, P.ball(0.05, 6, 4), '#e0b04a', x + w * (i % 2 ? 0.4 : -0.4), y + h * 0.46, z + 0.08, null, flat);
}
export { board, boat, bones, bright, chair, chairs, door, flags, from, relic, rust, skin };
export { town } from './finders-town.js';
