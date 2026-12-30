/* The dome people (commission 15): they brought their own air. From a mile away: a cluster of soap bubbles, each with a garden in
   it, green from within at night. Up close: pale smooth walls with round corners, glass in triangles, leaves against every pane, and
   two doors one behind the other. Still, inward and matt, where the Afronauts are loud and polished: no chrome, no stripes, no lamps
   along the edges, nothing on legs.
   bones: the shapes; skin: what they are made of. See frame.js; the glass is in bubble.js. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { pane, plate, round, slab } from './cut.js';
import { stick } from './stick.js';
import { crown, perch } from './cats.js';
import { mix } from './colour.js';
import { bubble } from './bubble.js';

const flat = { edge: 0, ink: 0 };
const PANE = { ownUv: true, edge: 0 };
const pale = (B) =>
  B.C.id === 'neon' ? mix('#c8d0e0', B.C.wall, 0.45) : mix('#f1f2ec', B.C.wall, B.C.id === 'chalk' ? 0.1 : 0.24);
const shade = (B) => mix(pale(B), B.C.id === 'neon' ? '#20304a' : '#7f9298', 0.35);
// their leaves: green, leaning to the palette
const leaves = (B, i) => {
  const g = ['#4d8a48', '#6fa24a', '#3c7a58'][(i || 0) % 3];
  return B.C.id === 'chalk'
    ? mix(g, '#6a6e6a', 0.55)
    : B.C.id === 'neon'
      ? mix(g, '#12e0c8', 0.4)
      : mix(g, B.C.cloth[(i || 0) % 3], 0.12);
};
const pipe = (r, t, seg, a0, a) => new THREE.TorusGeometry(r, t, 7, seg || 24, a || Math.PI * 2, a0);

/* ---------- bones ---------- */
/* A bubble resting on something: x, z its middle, y where it rests, r how wide, k how much of the ball stands above that (1 nearly
   all of it, 0.5 half) */
function blow(B, o) {
  B.skin.dome(B, Object.assign({ h: o.r, bubble: 1 }, o));
  if (!B.skin.tube) return o.y + (o.h || o.r) * 0.95; // (nobody else's dome is nearly a whole ball)
  return o.y + o.r * (o.cut === undefined ? 1.45 : 1 - o.cut);
}
// a round passage from one bubble to another
function passage(B, x0, y0, z0, x1, y1, z1, r) {
  if (B.skin.tube) return B.skin.tube(B, x0, y0, z0, x1, y1, z1, r);
  B.skin.leg(B, { x: x0, z: z0, x1, z1, y0, y1, r }); // (others make it as they make a post)
}
const bones = {
  house(B) {
    const { r, kind, w, d } = B,
      shape = kind === 'inn' ? 1 : kind === 'shop' ? 2 : Math.floor(r() * 3), // 0 one great bubble, 1 a cluster of three, 2 a long house of bubbles
      y = B.H0,
      long = w >= d,
      L = long ? w : d,
      s = Math.min(w, d),
      put = (a, b) => (long ? [a, b] : [b, a]);
    B.mass({ y: 0, w, h: B.H0, d, ground: true });
    B.skin.edge(B, { w, d, y });
    let top;
    if (shape === 0) {
      const q = s * 0.56 + 0.7;
      top = blow(B, { y, rx: q * Math.min(1.25, w / s), rz: q * Math.min(1.25, d / s), r: q, cut: -0.42 });
      B.skin.finial(B, 0, top, 0, 0.8);
      crown(B, 0, top - 0.7, 0.2, q * 0.4, 1.6);
    } else if (shape === 1) {
      const q = s * 0.42 + 0.4,
        [x0, z0] = put(-L * 0.16, -s * 0.06),
        [x1, z1] = put(L * 0.3, s * 0.12),
        [x2, z2] = put(L * 0.12, -s * 0.3);
      top = blow(B, { x: x0, z: z0, y, r: q, cut: -0.5 });
      blow(B, { x: x1, z: z1, y, r: q * 0.62, cut: -0.5, i: 1 });
      const t2 = blow(B, { x: x2, z: z2, y: y + q * 1.0, r: q * 0.5, cut: -0.6, i: 2 });
      passage(B, x0, y + q * 0.45, z0, x1, y + q * 0.35, z1, q * 0.2);
      B.skin.finial(B, x0, top, z0, 0.9);
      crown(B, x0, top - 0.5, z0, q * 0.4, 1.5);
      top = Math.max(top, t2);
    } else {
      // three in a row, joined, the middle one highest
      const q = Math.min(s * 0.5, L * 0.27) + 0.25;
      top = 0;
      for (const [k, f] of [
        [-1, 0.78],
        [0, 1],
        [1, 0.68],
      ]) {
        const [x, z] = put(k * L * 0.31, 0),
          t = blow(B, { x, z, y, r: q * f, cut: -0.45, i: k + 1 });
        top = Math.max(top, t);
      }
      const [ax, az] = put(-L * 0.31, 0);
      passage(B, ax, y + q * 0.32, az, -ax, y + q * 0.32, -az, q * 0.22);
      B.skin.finial(B, 0, top, 0, 0.7);
      crown(B, 0, top - 0.5, 0, q * 0.4, 1.5);
    }
    perch(B, w * 0.42, B.H0 + 0.25, d * 0.42);
    return top;
  },
  great(B) {
    // the great garden: one bubble as high as a church with a wood in it, and five small ones leaning against its foot
    const { w, d } = B,
      s = Math.min(w, d),
      R = s * 0.62 + 2.2,
      y = B.H0;
    B.mass({ y: 0, w, h: B.H0, d, ground: true, great: true });
    B.skin.edge(B, { w: w + 0.4, d: d + 0.4, y });
    const top = blow(B, {
      y,
      rx: R * Math.min(1.2, w / s),
      rz: R * Math.min(1.2, d / s),
      r: R,
      h: R * 1.08,
      cut: -0.36,
      great: true,
    });
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.5,
        q = R * [0.36, 0.28, 0.4, 0.3, 0.34, 0.26][i],
        x = Math.sin(a) * (w / 2 - q * 0.1),
        z = Math.cos(a) * (d / 2 - q * 0.1);
      blow(B, { x, z, y: y + 0.1, r: q, cut: -0.4, i });
      if (i % 2) B.skin.finial(B, x, y + 0.1 + q * 1.4, z, 0.6);
    }
    // and one more on top, where the air goes in and out
    const t2 = blow(B, { y: top - R * 0.06, r: R * 0.24, cut: -0.5, i: 1 });
    B.skin.finial(B, 0, t2, 0, 1.8);
    crown(B, 0, top - R * 0.14, 0.3, R * 0.42, 3);
    for (const k of [-1, 1]) perch(B, k * w * 0.46, y + 0.3, d * 0.48);
    return t2 + 3;
  },
};

/* ---------- skin ---------- */
const skin = {
  wall(B, m) {
    // cast in one piece, smooth and matt, on a foot of the land's stone
    B.K.wall.cur = 'plaster:0';
    if (m && m.ground && !B.b.open)
      B.put(B.K.stone, P.box(m.w + 0.3, 0.42, m.d + 0.3), B.L.stone, m.x || 0, 0.21, m.z || 0, null, { uv: 2 });
    return { k: B.K.wall, c: pale(B), o: { uv: 5, jitter: 0.01 } };
  },
  face(B, f, m) {
    const { put, len } = f,
      { y, h } = m,
      { K } = B;
    if (m.gable) return skin.window(B, put, 0, y + h * 0.34, Math.min(1.9, len * 0.34), 1, {});
    // round columns at the corners, so that no wall ends in an edge
    for (const s of [-1, 1])
      put(K.plain, P.cyl(0.22, 0.22, h, B.lite ? 8 : 12), pale(B), (s * len) / 2, y + h / 2, -0.02, null, { edge: 0 });
    if (m.bare) return;
    // a bed of leaves along the foot
    if (m.ground && !B.lite) {
      const cut = f.door === null ? null : 1.4;
      for (let i = 0, n = Math.max(1, Math.round(len / 0.8)); i < n; i++) {
        const x = -len / 2 + ((i + 0.5) / n) * len;
        if (cut !== null && Math.abs(x - f.door) < cut) continue;
        put(K.plain, tuft(0.4, 0.42 + ((i * 7) % 3) * 0.1, 0.26), leaves(B, i), x, 0.36, 0.2, null, { ink: 0.5 });
      }
    }
    const n = Math.max(1, Math.round(len / 2.9)),
      bay = len / n;
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i + 0.5) * bay;
      if (f.door !== null && Math.abs(x - f.door) < 1.9) continue;
      skin.window(B, put, x, y + h * 0.56, Math.min(1.7, bay * 0.6), 1, { i });
    }
  },
  window(B, put, x, y, w, k, o) {
    // six-sided, and full of leaves
    const s = w / 2,
      six = (r, t) => raw(P.cyl(r, r, t, 6)).rotateX(Math.PI / 2);
    put(B.K.plain, six(s + 0.13, 0.12), shade(B), x, y, 0.01, null, { ink: 0.6, edge: 0 });
    put(B.K.panes, raw(new THREE.CircleGeometry(s, 6, Math.PI / 6)), leaves(B, (o && o.i) || 0), x, y, 0.085, null, { edge: 0 });
  },
  door(B, put, x) {
    // two doors, and a small round room of glass between them
    const { K, C } = B,
      w = 1.3,
      h = 2.45,
      deep = 1.15,
      arch = (z, t, c) => {
        for (const s of [-1, 1])
          put(K.plain, P.cyl(t, t, h - 0.62, 8), c, x + s * (w / 2 + t * 0.6), (h - 0.62) / 2, z, null, { edge: 0 });
        put(K.plain, pipe(w / 2 + t * 0.6, t, 14, 0, Math.PI), c, x, h - 0.62, z, null, { edge: 0 });
      },
      leaf = (lx, z) => {
        const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.62]]; // prettier-ignore
        for (let i = 0; i <= 8; i++)
          pts.push([Math.cos((i / 8) * Math.PI) * (w / 2), h - 0.62 + Math.sin((i / 8) * Math.PI) * (w / 2)]);
        put(K.plain, slab(pts, 0.07), C.door, lx, 0.06, z, null, { ink: 0.7 });
        put(K.plain, pane(0.3, 0.03), '#dfeeea', lx, 1.62, z + 0.045, null, flat);
        if (!B.lite) put(K.plain, pipe(0.31, 0.04, 14), pale(B), lx, 1.62, z + 0.05, null, flat);
      };
    arch(0.08, 0.13, shade(B));
    arch(deep, 0.13, pale(B));
    // the vault between: open where one goes in
    const vault = raw(
      new THREE.CylinderGeometry(w / 2 + 0.1, w / 2 + 0.1, deep, B.lite ? 8 : 14, 1, true, -Math.PI / 2, Math.PI),
    ).rotateX(-Math.PI / 2);
    put(K.panes, vault, leaves(B, 2), x, h - 0.62, deep / 2 + 0.06, null, { edge: 0 });
    for (const s of [-1, 1])
      put(K.panes, raw(new THREE.PlaneGeometry(deep, h - 0.7)).rotateY((s * Math.PI) / 2), leaves(B, 2), x + s * (w / 2 + 0.1), (h - 0.6) / 2, deep / 2 + 0.06, null, { edge: 0 }); // prettier-ignore
    put(K.stone, P.box(w + 0.9, 0.19, deep + 0.5), B.L.stone, x, 0.095, deep / 2 + 0.15, null, { uv: 2 });
    leaf(B.b.open ? x - w - 0.22 : x, B.b.open ? 0.16 : 0.06);
    if (!B.b.open) return void lantern(B, put, x, h + 0.42, deep);
    lantern(B, put, x, h + 0.42, deep);
    if (B.kind) B.light(x, 2.6, B.d / 2 + 0.9);
  },
  // glass, in a pitched roof as anywhere else
  roofing: (B) => ({ k: B.K.panes, c: leaves(B, 1), o: { uv: 1, edge: 0 } }),
  // the lip of a step is a trough with something growing in it
  cap(B, put, x, y, w) {
    put(B.K.plain, P.box(w + 0.12, 0.2, 0.5), pale(B), x, y + 0.02, 0, null, { edge: 0 });
    if (B.lite) return;
    for (let i = 0, n = Math.max(1, Math.round(w / 0.55)); i < n; i++)
      put(B.K.plain, tuft(0.32, 0.3 + (i % 3) * 0.1, 0.24), leaves(B, i), x + ((i + 0.5) / n - 0.5) * w, y + 0.1, 0, null, {
        ink: 0.5,
      });
  },
  newel(B, put, y, s) {
    put(B.K.plain, P.cyl(s * 0.42, s * 0.5, s * 0.7, 12), pale(B), 0, y + s * 0.35, 0, null, { edge: 0 });
    put(B.K.bubble, bubble(s * 0.62, s * 0.62, s * 0.62, -0.5, 1, y, 1), leaves(B, 1), 0, y + s * 1.0, 0, null, PANE);
  },
  tread: (B) => ({ k: B.K.plain, c: pale(B), o: { edge: 0 } }),
  // round the top of a storey: a broad soft lip, and leaves hanging over it
  edge(B, o) {
    const { K } = B,
      x = o.x || 0,
      z = o.z || 0;
    for (const s of [-1, 1]) {
      B.put(K.plain, raw(P.cyl(0.21, 0.21, o.w + 0.1, 8)).rotateZ(Math.PI / 2), pale(B), x, o.y, z + (s * o.d) / 2, null, {
        edge: 0,
      });
      B.put(K.plain, raw(P.cyl(0.21, 0.21, o.d + 0.1, 8)).rotateX(Math.PI / 2), pale(B), x + (s * o.w) / 2, o.y, z, null, {
        edge: 0,
      });
      for (const e of [-1, 1])
        B.put(K.plain, P.ball(0.24, 10, 7), pale(B), x + (s * o.w) / 2, o.y, z + (e * o.d) / 2, null, { edge: 0 });
    }
    if (B.lite) return;
    for (let i = 0; i < 9; i++) {
      const t = B.r() * 2 - 1,
        side = i % 4,
        hang = 0.35 + B.r() * 0.7,
        [px, pz] = side < 2 ? [(t * o.w) / 2, ((side ? 1 : -1) * o.d) / 2] : [((side > 2 ? 1 : -1) * o.w) / 2, (t * o.d) / 2];
      B.put(K.plain, tuft(0.34, 0.3, 0.3), leaves(B, i), x + px, o.y + 0.1, z + pz, null, { ink: 0.5 });
      B.put(K.plain, P.cone(0.17, hang, 5), leaves(B, i + 1), x + px * 1.04, o.y - hang / 2 + 0.05, z + pz * 1.04, { rx: Math.PI }, { ink: 0.5, edge: 0 }); // prettier-ignore
    }
  },
  /* A bubble. The other peoples ask for domes too: theirs stand on a drum, which here is a ring of glass walls. */
  dome(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      cut = o.cut === undefined ? 0 : o.cut,
      h = o.h * (o.spire ? 0.9 : 1),
      size = Math.max(rx, rz),
      detail = B.lite ? (size > 4 ? 2 : 1) : size > 7 ? 5 : size > 4 ? 3 : size > 1.6 ? 2 : 1;
    if (o.drum) {
      const wall = skin.wall(B, null);
      B.put(wall.k, raw(new THREE.CylinderGeometry(0.97, 0.97, o.drum, B.lite ? 10 : 22)).scale(rx, 1, rz), wall.c, x, o.y - o.drum / 2, z, null, wall.o); // prettier-ignore
      if (o.drum > 0.9)
        B.put(B.K.panes, raw(new THREE.CylinderGeometry(1, 1, o.drum * 0.56, B.lite ? 10 : 22, 1, true)).scale(rx * 0.985, 1, rz * 0.985), leaves(B, 0), x, o.y - o.drum * 0.46, z, null, { edge: 0 }); // prettier-ignore
    }
    const out = Math.sqrt(1 - cut * cut),
      foot = o.y, // the garden's floor
      ball = bubble(rx * 0.99, h, rz * 0.99, cut, detail, foot, h * (1 - cut) * (o.great ? 0.62 : 0.55));
    B.put(
      B.K.bubble,
      o.hole ? holed(ball, o.hole) : ball,
      leaves(B, o.i || (o.great ? 0 : Math.floor(Math.abs(x) * 3 + B.b.cx + 200))),
      x,
      o.y - cut * h,
      z,
      null,
      PANE,
    );
    // the ring it rests in
    B.put(B.K.plain, raw(pipe(1, 0.13 / Math.max(0.6, size * out) + 0.02, B.lite ? 12 : 28)).rotateX(Math.PI / 2).scale(rx * out, Math.min(3, size * 0.6), rz * out), pale(B), x, o.y + 0.03, z, null, { edge: 0 }); // prettier-ignore
  },
  tube(B, x0, y0, z0, x1, y1, z1, r) {
    stick(B, B.K.plain, pale(B), x0, y0, z0, x1, y1, z1, r * 2, B.lite ? 8 : 14);
    if (!B.lite)
      for (const t of [0.4, 0.5, 0.6])
        stick(B, B.K.plain, shade(B), x0 + (x1 - x0) * (t - 0.012), y0 + (y1 - y0) * (t - 0.012), z0 + (z1 - z0) * (t - 0.012), x0 + (x1 - x0) * (t + 0.012), y0 + (y1 - y0) * (t + 0.012), z0 + (z1 - z0) * (t + 0.012), r * 2.2, 14); // prettier-ignore
  },
  // a saucer becomes a round terrace with a hedge about it
  disc(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      seg = B.lite ? 14 : 28;
    B.put(
      B.K.plain,
      raw(new THREE.CylinderGeometry(1, 0.86, o.h * 0.42, seg)).scale(rx, 1, rz),
      pale(B),
      x,
      o.y - o.h * 0.1,
      z,
      null,
      { edge: 0 },
    );
    if (o.cone) return;
    const n = B.lite ? 9 : Math.round((rx + rz) * 1.6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      B.put(B.K.plain, tuft(o.great ? 0.8 : 0.5, (o.great ? 0.8 : 0.45) + (i % 3) * 0.12, o.great ? 0.7 : 0.42), leaves(B, i), x + Math.sin(a) * rx * 0.92, o.y + o.h * 0.1, z + Math.cos(a) * rz * 0.92, null, { ink: 0.5 }); // prettier-ignore
    }
    B.put(B.K.panes, raw(new THREE.CylinderGeometry(1, 1, o.h * 0.5, seg, 1, true)).scale(rx * 0.6, 1, rz * 0.6), leaves(B, 1), x, o.y + o.h * 0.32, z, null, { edge: 0 }); // prettier-ignore
  },
  // their sign: a leaf in a bubble
  motif(B, s) {
    const l = [];
    for (let i = 0; i <= 8; i++) l.push([Math.sin((i / 8) * Math.PI) * s * 0.17, (i / 8 - 0.5) * s * 0.66]);
    for (let i = 7; i > 0; i--) l.push([-Math.sin((i / 8) * Math.PI) * s * 0.17, (i / 8 - 0.5) * s * 0.66]);
    return [
      [round(s * 0.5), pale(B)],
      [round(s * 0.42, 0.012), mix('#bfe0dc', pale(B), 0.3)],
      [plate(l, 0.024), leaves(B, 0)],
    ];
  },
  leg(B, o) {
    const x1 = o.x1 === undefined ? o.x : o.x1,
      z1 = o.z1 === undefined ? o.z : o.z1;
    stick(B, B.K.plain, pale(B), o.x, o.y0, o.z, x1, o.y1, z1, o.r * 2, 9);
    if (o.y0 < 0.5) B.put(B.K.plain, tuft(o.r * 3.4, o.r * 4, o.r * 3.4), leaves(B, 1), o.x, o.y0, o.z, null, { ink: 0.5 });
  },
  // a tall leaf of glass, its rib in the middle
  fin(B, o) {
    const s = o.w,
      h = o.h,
      put = B.face(o.x, o.z, o.ry || 0),
      lean = o.swept ? s * 0.4 : 0,
      pts = [];
    for (let i = 0; i <= 8; i++)
      pts.push([lean * (i / 8) ** 2 - s * 0.42 * Math.sin((0.12 + (0.88 * i) / 8) * Math.PI), (h * i) / 8]);
    for (let i = 8; i >= 0; i--)
      pts.push([lean * (i / 8) ** 2 + s * 0.42 * Math.sin((0.12 + (0.88 * i) / 8) * Math.PI), (h * i) / 8]);
    put(B.K.panes, slab(pts, 0.14), leaves(B, 0), 0, o.y, 0, null, { edge: 0 });
    put(B.K.plain, P.box(0.16, h * 0.96, 0.24), pale(B), lean * 0.3, o.y + h * 0.48, 0, { rz: -lean / h }, { edge: 0 });
  },
  // a street lamp: a small bubble of light on a bent stalk
  lamp(B, x, z) {
    const { K } = B;
    B.put(K.plain, P.cyl(0.26, 0.34, 0.3, 12), pale(B), x, 0.15, z, null, { edge: 0 });
    B.put(K.plain, P.cyl(0.05, 0.09, 2.7, 8), pale(B), x, 1.6, z, null, { edge: 0 });
    B.put(K.plain, pipe(0.32, 0.05, 12, 0, Math.PI), pale(B), x + 0.32, 2.95, z, null, { edge: 0 });
    B.put(K.glow, P.ball(0.3, 12, 9), mix('#eafbd8', B.C.light, 0.3), x + 0.64, 2.68, z, null, flat);
    B.put(
      K.plain,
      raw(new THREE.SphereGeometry(0.34, 12, 5, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      pale(B),
      x + 0.64,
      2.7,
      z,
      null,
      { edge: 0 },
    );
    B.light(x + 0.64, 2.7, z);
  },
  // where the air goes in and out: a white cowl on a short stalk
  finial(B, x, y, z, s) {
    B.put(B.K.plain, P.cyl(0.13 * s, 0.17 * s, 0.7 * s, 9), pale(B), x, y + 0.3 * s, z, null, { edge: 0 });
    B.put(
      B.K.plain,
      raw(new THREE.SphereGeometry(0.42 * s, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2)),
      pale(B),
      x,
      y + 0.72 * s,
      z,
      null,
      { edge: 0 },
    );
    B.put(B.K.plain, P.cyl(0.3 * s, 0.3 * s, 0.12 * s, 12), shade(B), x, y + 0.66 * s, z, null, flat);
  },
  sign(B, id) {
    const [x, z] = B.at(B.doorX, B.d / 2 + 0.2);
    B.K.signs.push({ id, at: { x, z, ry: B.front } });
    if (id !== 'hall') return;
    const put = B.face(B.doorX, B.d / 2 + 0.55, 0);
    for (const [g, c] of skin.motif(B, 2.1)) put(B.K.plain, g, c, 0, B.H0 + 0.75, 0, null, flat);
    put(B.K.plain, pipe(1.06, 0.1, 26), pale(B), 0, B.H0 + 0.75, 0.02, null, { edge: 0 });
  },
};
// a bubble without its triangles nearer than r to the line down its middle, at the top
function holed(g, r) {
  const at = g.attributes,
    keep = [];
  for (let i = 0; i < at.position.count; i += 3) {
    let x = 0,
      y = 0,
      z = 0;
    for (let k = 0; k < 3; k++) (x += at.position.getX(i + k) / 3), (y += at.position.getY(i + k) / 3), (z += at.position.getZ(i + k) / 3); // prettier-ignore
    if (y < 0 || Math.hypot(x, z) > r) keep.push(i, i + 1, i + 2);
  }
  for (const k in at) {
    const a = at[k];
    g.setAttribute(k, new THREE.Float32BufferAttribute(keep.flatMap((i) => Array.from({ length: a.itemSize }, (_, j) => a.array[i * a.itemSize + j])), a.itemSize)); // prettier-ignore
  }
  return g;
}
// a small lamp over the outer door: steady while the air between is good
function lantern(B, put, x, y, z) {
  put(B.K.glow, P.ball(0.11, 8, 6), mix('#d8f8c0', B.C.light, 0.25), x, y, z + 0.1, null, flat);
}
// a tuft of broad leaves, w wide, h high, standing on its foot: each a blade folded along its middle, leaning out
function tuft(w, h, d) {
  const n = Q.lite ? 5 : 8,
    pos = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 2) * 0.35,
      up = i % 2 ? 1 : 0.68, // the inner ones stand, the outer ones lean
      out = i % 2 ? 0.55 : 1,
      s = Math.sin(a),
      c = Math.cos(a),
      at = (r, y, e) => [(s * r + c * e) * w * 0.5, y * h, (c * r - s * e) * d * 0.5],
      foot = at(0.05, 0, 0),
      mid = at(0.5 * out, 0.62 * up, 0),
      l = at(0.42 * out, 0.68 * up, -0.34),
      r = at(0.42 * out, 0.68 * up, 0.34),
      tip = at(out, up, 0);
    pos.push(...foot, ...mid, ...l, ...l, ...mid, ...tip, ...foot, ...r, ...mid, ...mid, ...r, ...tip);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return raw(g);
}
export { bones, skin, tuft, leaves, pale, shade };
export { town } from './domes-town.js';
