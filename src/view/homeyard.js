/* What is added to a home (commission 13, rules/homeparts.js), seen round it: a store on legs, a well, a garden, a workbench
   under a lean-to, a tower, a shrine, and the stones of those who lived there. All of it goes into the house's own kits
   (buildings.js), so a home full grown is hardly more to draw than a small one.
   Everything is placed as from the house: x to its right as you look at its front from inside, z out of the front.

   yard(K, st, r, h, lift, lived)   adds what this home has (lived: is it home now?); lift(x, z): how high the ground is there, from the house's own foot
   yardWalls(h)              what of it one walks into: [{ x, z, w, d }] half widths
   SHRINE                    where a thing stands in the shrine: { x, y, z } */
import * as THREE from 'three';
import { P } from './kit.js';
import { tube } from './shape.js';
import { face, lantern } from './houseparts.js';
import { crate, flag } from './props.js';
import { Q } from './quality.js';
import { R, V } from './ctx.js';
import { graveOf } from './folk/customs.js';

const AT = {
  garden: [-7.4, -0.4],
  well: [-5.4, 5],
  bench: [4.3, 1.2],
  store: [8.8, -2.8],
  tower: [-6.2, -7],
  shrine: [8.6, 4.4],
  stones: [4.8, 6.6],
  stable: [12.8, 1.6],
};
const TOP = 6.4; // the tower's floor
const SHRINE = { x: AT.shrine[0], y: 1.02, z: AT.shrine[1] };
const has = (h, id) => !!h.parts[id];
/* (commission 16) Whoever lived here lies as the people of the nearest town would have it, for it was they who came: that town's folk, or null.
   Whoever was here before all of them, and has no name, has a small one. */
function graveStyle(h) {
  const t = !(V.S.off && V.S.off.customs) && R.townOfHome(V.S, h);
  return t ? R.folkAt(V.S, t) : null;
}
function homeGraves(h, lift) {
  const f = (h.graves || []).length && graveStyle(h);
  if (!f) return null;
  const g = new THREE.Group(),
    [x, z] = AT.stones;
  h.graves.slice(-6).forEach((q, i) => {
    const m = graveOf(f, i),
      gx = x + (i % 3) * 1.6,
      gz = z + Math.floor(i / 3) * 2.6;
    m.position.set(gx, lift(gx, gz), gz);
    m.scale.setScalar(q.name ? 0.9 : 0.62);
    g.add(m);
  });
  return g;
}

const DRAW = {
  garden(K, st, r, h, y, x, z) {
    // four rows in dark earth, further on with every time you have been away and come back, in a low fence
    const W = 4.2,
      D = 5,
      age = Math.min(1, 0.35 + (h.trips || 0) * 0.22),
      kinds = ['#5c9a44', '#76a84e', '#4f8450', '#8fae4a'];
    for (let i = 0; i < 4; i++) {
      const rx = x - 1.5 + i;
      K.plain.add(P.box(0.62, 0.5, D - 0.7), '#5a4232', { x: rx, y: y - 0.13, z }, { ink: 0, edge: 0 });
      const n = Q.lite ? 5 : 9;
      for (let q = 0; q < n; q++) {
        const pz = z - D / 2 + 0.6 + (q * (D - 1.2)) / (n - 1),
          s = age * (0.85 + r() * 0.3);
        if (i % 2) K.plain.add(P.blob(0.22), kinds[i], { x: rx, y: y + 0.14 + 0.14 * s, z: pz, s, ry: r() * 6 }, { ink: 0 });
        else
          for (const a of Q.lite ? [0] : [-0.35, 0, 0.35])
            K.plain.add(P.cone(0.06, 0.62 * s, 4), kinds[i], { x: rx + a * 0.3, y: y + 0.12 + 0.31 * s, z: pz + a * 0.2, rz: -a }, { ink: 0 }); // prettier-ignore
        if (!Q.lite && age > 0.7 && q % 3 === 0)
          K.plain.add(
            P.blob(0.08),
            i % 2 ? '#d8503a' : '#e8c050',
            { x: rx + 0.1, y: y + 0.18 + 0.5 * s, z: pz + 0.08 },
            { ink: 0 },
          );
      }
    }
    // the fence, open towards the house
    const post = (px, pz) => K.wood.add(P.box(0.12, 1.5, 0.12), '#7a5a38', { x: px, y: y + 0.1, z: pz }, { uv: 1 }),
      rail = (px, pz, len, turned) => {
        for (const up of [0.35, 0.68])
          K.wood.add(P.box(turned ? 0.06 : len, 0.09, turned ? len : 0.06), '#94703f', { x: px, y: y + up, z: pz }, { uv: 1 });
      };
    for (const sz of [-1, 1]) {
      for (const sx of [-1, 0, 1]) post(x + (sx * W) / 2, z + (sz * D) / 2);
      rail(x, z + (sz * D) / 2, W);
    }
    post(x - W / 2, z);
    rail(x - W / 2, z, D, true);
    rail(x + W / 2, z - D * 0.31, D * 0.38, true);
    rail(x + W / 2, z + D * 0.31, D * 0.38, true);
    for (const e of [-1, 1]) post(x + W / 2, z + e * D * 0.12);
  },
  well(K, st, r, h, y, x, z) {
    // a ring of stones, two posts and a small roof, the bucket on its rope over the middle
    const n = Q.lite ? 7 : 11;
    for (let k = 0; k < (Q.lite ? 1 : 3); k++)
      for (let i = 0; i < n; i++) {
        const a = ((i + (k % 2) * 0.5) / n) * Math.PI * 2,
          tall = Q.lite ? 1.4 : 0.33;
        K.stone.add(
          P.box(0.6, tall, 0.34),
          st.plinth,
          { x: x + Math.sin(a) * 0.86, y: y + (Q.lite ? 0.15 : -0.08 + k * 0.32), z: z + Math.cos(a) * 0.86, ry: a },
          { uv: 1.5 },
        );
      }
    K.plain.add(P.cyl(0.74, 0.74, 0.05, 14), '#22405a', { x, y: y + 0.3, z }, { ink: 0, edge: 0, gloss: 0.6 });
    for (const s of [-1, 1]) K.wood.add(P.box(0.15, 2.6, 0.15), st.trim, { x: x + s * 0.98, y: y + 1.1, z }, { uv: 1 });
    K.wood.add(P.cyl(0.08, 0.08, 2.1, 8), '#6a4a2e', { x, y: y + 1.66, z, rz: Math.PI / 2 }, { uv: 1 });
    for (const s of [-1, 1])
      K.wood.add(P.box(2.5, 0.08, 0.95), '#86643e', { x, y: y + 2.42, z: z + s * 0.38, rx: s * 0.72 }, { uv: 1.2 });
    K.plain.add(tube([[x + 0.1, y + 1.6, z, 0.022], [x + 0.1, y + 1.02, z, 0.022]], { seg: 4 }), '#d8c69a'); // prettier-ignore
    K.wood.add(P.cyl(0.21, 0.17, 0.34, 10), '#9a7446', { x: x + 0.1, y: y + 0.86, z }, { uv: 0.6 });
  },
  bench(K, st, r, h, y, x, z) {
    // a lean-to against the house's side; a thick board on trestles, with what is being made on it
    const T = st.trim;
    for (const s of [-1, 1]) K.wood.add(P.box(0.13, 3, 0.13), T, { x: x + 0.95, y: y + 0.75, z: z + s * 1.25 }, { uv: 1 });
    K.wood.add(P.box(2.4, 0.09, 3), '#7c5c3a', { x: x - 0.02, y: y + 2.45, z, rz: -0.2 }, { uv: 1.4 });
    K.wood.add(P.box(0.75, 0.12, 2.1), '#b58a55', { x: x - 0.3, y: y + 0.92, z }, { uv: 1 });
    for (const s of [-1, 1]) K.wood.add(P.box(0.6, 1.5, 0.12), '#7a5632', { x: x - 0.3, y: y + 0.12, z: z + s * 0.8 }, { uv: 1 });
    if (Q.lite) return;
    const put = face(x - 0.72, z, Math.PI / 2);
    // tools hung on the wall, a frame half made, shavings
    for (const [i, len] of [0.5, 0.66, 0.42, 0.58].entries()) {
      put(K.wood, P.box(0.05, len, 0.04), '#a87c4a', -0.75 + i * 0.5, y + 1.72, 0.06);
      put(K.plain, i % 2 ? P.box(0.2, 0.12, 0.05) : P.box(0.1, 0.24, 0.03), '#a8b0bc', -0.75 + i * 0.5, y + 1.72 + len / 2, 0.07);
    }
    for (const s of [-1, 1]) K.wood.add(P.box(0.05, 0.06, 0.8), '#d0a468', { x: x - 0.3 + s * 0.16, y: y + 1.02, z: z + 0.3 });
    for (const s of [-1, 1]) K.wood.add(P.box(0.4, 0.05, 0.05), '#d0a468', { x: x - 0.3, y: y + 1.05, z: z + 0.3 + s * 0.26 });
    for (let i = 0; i < 6; i++)
      K.plain.add(P.box(0.13, 0.02, 0.05), '#e4c48e', { x: x - 0.1 + r() * 0.9, y: y + 0.06, z: z - 1 + r() * 2, ry: r() * 6 }, { ink: 0, edge: 0 }); // prettier-ignore
  },
  store(K, st, r, h, y, x, z) {
    // a small house on four legs with a flat stone on each, so that nothing small can climb in, and steps to its door
    const W = 2.7,
      D = 2.3,
      up = 0.95,
      H = 1.7;
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        K.wood.add(P.cyl(0.15, 0.2, 1.9, 8), '#6a4a2e', { x: x + a * 1.05, y: y + up - 0.98, z: z + b * 0.85 }, { uv: 1 });
        K.stone.add(P.cyl(0.36, 0.36, 0.1, 9), st.plinth, { x: x + a * 1.05, y: y + up, z: z + b * 0.85 }, { uv: 1 });
      }
    K.wood.add(P.box(W + 0.2, 0.14, D + 0.2), '#7a5632', { x, y: y + up + 0.12, z }, { uv: 1.5 });
    K.wood.add(P.box(W, H, D), '#94703f', { x, y: y + up + 0.19 + H / 2, z }, { uv: 1.6 });
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        K.wood.add(P.box(0.18, H + 0.05, 0.18), st.trim, { x: x + (a * W) / 2, y: y + up + 0.19 + H / 2, z: z + (b * D) / 2 }, { uv: 1 }); // prettier-ignore
    K.wood.add(P.box(0.85, 1.25, 0.1), st.trim, { x, y: y + up + 0.86, z: z + D / 2 + 0.03 }, { uv: 1 });
    if (!Q.lite) K.plain.add(P.box(0.12, 0.12, 0.08), '#c0a050', { x: x + 0.28, y: y + up + 0.86, z: z + D / 2 + 0.1 });
    const top = y + up + 0.19 + H;
    for (const s of [-1, 1])
      K.roof.add(P.box(W + 0.7, 0.13, 1.75), st.roofCol[0], { x, y: top + 0.4, z: z + s * 0.7, rx: s * 0.6 }, { uv: 2 });
    // the ends under the roof
    for (const s of [-1, 1])
      for (const [w, k] of [
        [1.7, 0.12],
        [0.9, 0.42],
      ])
        K.wood.add(P.box(0.12, 0.32, w), '#86643e', { x: x + s * (W / 2 - 0.08), y: top + k, z }, { uv: 1, edge: 0 });
    for (let i = 0; i < 3; i++)
      K.wood.add(P.box(0.9, 0.1, 0.32), '#8a6844', { x, y: y + 0.24 + i * 0.3, z: z + D / 2 + 0.95 - i * 0.28 }, { uv: 1 });
    const n = Object.values((h.store || {}).goods || {}).concat(Object.values((h.store || {}).mats || {})).reduce((a, b) => a + b, 0); // prettier-ignore
    if (n > 0) crate(K, x - 1.8, y, z + 1.2, 0.8, 0.3, '#b08a54'); // what would not go in at the door
    if (n > 8) crate(K, x - 1.7, y + 0.8, z + 1.15, 0.62, 0.8, '#a07c4a');
  },
  tower(K, st, r, h, y, x, z, lived) {
    // four posts leaning in, crossed with braces, a floor with a rail, a small roof, a lamp and a flag
    const T = st.trim,
      post = '#7a5a38',
      lean = 0.09;
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        K.wood.add(P.box(0.26, TOP + 3, 0.26), post, { x: x + a * 1.36, y: y + TOP / 2 - 1.4, z: z + b * 1.36, rz: a * lean, rx: -b * lean }, { uv: 1.4 }); // prettier-ignore
        K.wood.add(P.box(0.15, 2.1, 0.15), post, { x: x + a * 1.02, y: y + TOP + 1, z: z + b * 1.02 }, { uv: 1 });
      }
    for (const [k, w] of [
      [1.5, 1.52],
      [3.7, 1.32],
    ])
      for (const s of [-1, 1]) {
        K.wood.add(P.box(w * 2, 0.13, 0.13), '#94703f', { x, y: y + k, z: z + s * w }, { uv: 1 });
        K.wood.add(P.box(0.13, 0.13, w * 2), '#94703f', { x: x + s * w, y: y + k, z }, { uv: 1 });
        if (Q.lite) continue;
        K.wood.add(P.box(3.3, 0.1, 0.1), '#86643e', { x, y: y + k + 1.1, z: z + s * (w - 0.08), rz: 0.62 * s }, { uv: 1 });
        K.wood.add(P.box(0.1, 0.1, 3.3), '#86643e', { x: x + s * (w - 0.08), y: y + k + 1.1, z, rx: 0.62 * s }, { uv: 1 });
      }
    K.wood.add(P.box(2.7, 0.16, 2.7), '#8a6844', { x, y: y + TOP, z }, { uv: 1.5 });
    for (const s of [-1, 1]) {
      for (const k of [0.45, 0.85]) {
        K.wood.add(P.box(2.2, 0.09, 0.08), T, { x, y: y + TOP + k, z: z + s * 1.04 });
        K.wood.add(P.box(0.08, 0.09, 2.2), T, { x: x + s * 1.04, y: y + TOP + k, z });
      }
      K.roof.add(P.box(3.1, 0.12, 1.95), st.roofCol[0], { x, y: y + TOP + 2.5, z: z + s * 0.8, rx: s * 0.55 }, { uv: 2 });
    }
    // the ladder, on the side of the house
    const L = TOP + 0.5;
    for (const s of [-1, 1]) K.wood.add(P.box(0.09, L, 0.09), '#a87c4a', { x: x + s * 0.27, y: y + L / 2 - 0.3, z: z + 1.75, rx: -0.09 }, { uv: 1 }); // prettier-ignore
    if (!Q.lite)
      for (let i = 0; i < 14; i++)
        K.wood.add(P.box(0.56, 0.06, 0.07), '#b58a55', { x, y: y + 0.3 + i * 0.44, z: z + 2.02 - i * 0.04 }, { uv: 1 });
    if (lived) lantern(K, x, y + TOP + 1.65, z, 1.35);
    const c = (st.banners || [])[0] || '#b04a38';
    K.wood.add(P.cyl(0.04, 0.05, 2.2, 6), T, { x: x + 0.9, y: y + TOP + 3.6, z });
    flag(K, x + 1.4, y + TOP + 4.6, z, 1, 0.75, c, 0);
  },
  shrine(K, st, r, h, y, x, z) {
    // a pillar with a niche in it, a stone roof, and the old thing standing there (drawn by homestead.js)
    const c = st.plinth;
    K.stone.add(P.box(1.5, 0.9, 1.3), c, { x, y: y - 0.2, z }, { uv: 1.5 });
    K.stone.add(P.box(1.05, 0.75, 0.85), c, { x, y: y + 0.62, z }, { uv: 1.2 });
    for (const s of [-1, 1]) K.stone.add(P.box(0.16, 0.85, 0.75), c, { x: x + s * 0.44, y: y + 1.42, z }, { uv: 1 });
    K.stone.add(P.box(1.05, 0.85, 0.12), c, { x, y: y + 1.42, z: z - 0.34 }, { uv: 1 });
    for (const s of [-1, 1]) K.stone.add(P.box(0.86, 0.14, 1.05), c, { x: x + s * 0.34, y: y + 2, z, rz: -s * 0.5 }, { uv: 1 });
    if (Q.lite) return;
    for (const [i, col] of ['#e8c050', '#d8607a', '#f0f0e8', '#8a78d0'].entries()) {
      const a = 0.5 + i * 0.7;
      K.plain.add(
        P.cone(0.03, 0.3, 4),
        '#5c9a44',
        { x: x - 0.9 + i * 0.6, y: y + 0.18, z: z + 0.85 + Math.sin(a) * 0.12 },
        { ink: 0 },
      );
      K.plain.add(P.blob(0.07), col, { x: x - 0.9 + i * 0.6, y: y + 0.35, z: z + 0.85 + Math.sin(a) * 0.12 }, { ink: 0 });
    }
  },
  stable(K, st, r, h, y, x, z) {
    // three walls of boards and a low roof, open toward the house, with hay in it, a trough, and a half door
    const W = 3.4,
      D = 3.6,
      H = 2.1;
    K.wood.add(P.box(0.12, H + 0.8, D), '#8f6b40', { x: x + W / 2, y: y + H / 2 - 0.3, z }, { uv: 1.6 });
    for (const s of [-1, 1])
      K.wood.add(P.box(W, H + 0.6, 0.12), '#94703f', { x, y: y + H / 2 - 0.3, z: z + (s * D) / 2 }, { uv: 1.6 });
    for (const s of [-1, 0.15, 1]) K.wood.add(P.box(0.17, H + 1, 0.17), st.trim, { x: x - W / 2, y: y + H / 2 - 0.2, z: z + (s * D) / 2 }, { uv: 1 }); // prettier-ignore
    K.wood.add(P.box(0.1, 0.95, D * 0.55), st.trim, { x: x - W / 2 + 0.02, y: y + 0.62, z: z + D * 0.29 }, { uv: 1 });
    K.roof.add(P.box(W + 1, 0.14, D + 0.7), st.roofCol[0], { x: x - 0.1, y: y + H + 0.42, z, rz: -0.16 }, { uv: 2 });
    K.plain.add(P.blob(0.9), '#dcb858', { x: x + 0.7, y: y + 0.1, z: z - 0.9, sx: 1, sy: 0.65, sz: 0.9 }, { ink: 0 });
    K.wood.add(P.box(0.55, 0.45, 1.5), '#7a5632', { x: x - W / 2 - 0.55, y: y + 0.2, z: z - 0.8 }, { uv: 1 });
    K.plain.add(
      P.box(0.42, 0.03, 1.34),
      '#4a7a94',
      { x: x - W / 2 - 0.55, y: y + 0.4, z: z - 0.8 },
      { ink: 0, edge: 0, gloss: 0.5 },
    );
  },
  stones(K, st, r, h, y, x, z) {
    // one stone for each who lived here, by the way to the door, and a low one for whoever was here first
    h.graves.slice(-6).forEach((g, i) => {
      const gx = x + (i % 3) * 1.25,
        gz = z + Math.floor(i / 3) * 1.9,
        t = (((i * 5) % 7) - 3) * 0.03,
        tall = g.name ? 1.5 : 0.8;
      K.plain.add(P.box(0.62, tall, 0.17), st.plinth, { x: gx, y: y + tall / 2 - 0.35, z: gz, rz: t });
      if (g.name) K.plain.add(P.cyl(0.31, 0.31, 0.17, 12), st.plinth, { x: gx - t * 1.1, y: y + tall - 0.35, z: gz, rx: Math.PI / 2 }); // prettier-ignore
      K.plain.add(
        P.blob(0.5),
        st.climate === 'hot' ? '#b08a58' : st.climate === 'cold' ? '#d8dce4' : '#6f7d4a',
        { x: gx, y: y - 0.12, z: gz + 0.75, sx: 0.75, sy: 0.4, sz: 1.35 },
        { ink: 0 },
      );
    });
  },
};
function yard(K, st, r, h, lift, lived) {
  for (const id in AT) {
    if (id === 'stones' ? !(h.graves || []).length || graveStyle(h) : !has(h, id)) continue;
    const [x, z] = AT[id];
    DRAW[id](K, st, r, h, lift(x, z), x, z, lived);
  }
}
const SIZE = {
  well: [1.1, 1.1],
  bench: [0.75, 1.1],
  store: [1.4, 1.2],
  tower: [1.55, 1.55],
  shrine: [0.7, 0.6],
  stable: [1.8, 1.9],
};
const yardWalls = (h) => Object.keys(SIZE).filter((id) => has(h, id)).map((id) => ({ x: AT[id][0], z: AT[id][1], w: SIZE[id][0], d: SIZE[id][1] })); // prettier-ignore
const TOWER_LAMP = { x: AT.tower[0], y: TOP + 1.65, z: AT.tower[1] };

/* What goes behind you on wheels or runners (rules/mule.js), into a kit of its own; it looks along +z, its foot at y 0. */
function cartParts(k, id) {
  const wood = '#9a7446',
    dark = '#6a4828',
    box = (w, h, d, c, x, y, z, o) => k.add(P.box(w, h, d), c, Object.assign({ x, y, z }, o)),
    wheel = (x, z, r) => {
      k.add(new THREE.TorusGeometry(r, r * 0.12, 5, 16).rotateY(Math.PI / 2), dark, { x, y: r, z });
      k.add(P.cyl(r * 0.2, r * 0.2, 0.2, 8), dark, { x, y: r, z, rz: Math.PI / 2 });
      if (!Q.lite) for (let i = 0; i < 4; i++) box(0.05, r * 1.9, 0.07, wood, x, r, z, { rx: (i * Math.PI) / 4 });
    },
    load = (y) => {
      // what you carry, under a cloth
      k.add(P.blob(0.7), '#b9a98a', { x: 0.05, y: y + 0.12, z: -0.15, sx: 0.8, sy: 0.6, sz: 1.25 });
      k.add(P.cyl(0.16, 0.16, 0.95, 9), '#5a6f86', { x: 0, y: y + 0.15, z: 0.72, rz: Math.PI / 2 });
    };
  if (id === 'sledge') {
    for (const s of [-1, 1]) {
      box(0.08, 0.1, 2.5, dark, s * 0.42, 0.05, 0);
      k.add(tube([[s * 0.42, 0.06, 1.2, 0.05], [s * 0.42, 0.2, 1.5, 0.05], [s * 0.42, 0.5, 1.62, 0.04]], { seg: 6, smooth: 2 }), dark); // prettier-ignore
      for (const z of [-0.8, 0, 0.8]) box(0.06, 0.24, 0.08, wood, s * 0.42, 0.2, z);
    }
    for (let i = 0; i < 6; i++) box(1.05, 0.05, 0.3, wood, 0, 0.35, -0.95 + i * 0.38);
    for (const s of [-1, 1]) box(0.06, 0.06, 1.9, dark, s * 0.42, 0.62, 2.5, { rx: -0.13 });
    return load(0.4);
  }
  if (id === 'sailcart') {
    wheel(-0.85, -0.6, 0.45);
    wheel(0.85, -0.6, 0.45);
    wheel(0, 1.25, 0.34);
    box(0.95, 0.09, 2.3, wood, 0, 0.55, 0.05);
    box(1.7, 0.09, 0.12, dark, 0, 0.45, -0.6);
    k.add(P.cyl(0.05, 0.07, 3.2, 8), dark, { x: 0, y: 2.1, z: 0.55 });
    k.add(P.cyl(0.035, 0.035, 2, 6), dark, { x: 0, y: 3.3, z: 0.6, rz: Math.PI / 2 });
    // the blanket, full of wind
    for (let i = 0; i < 5; i++)
      box(1.85 - i * 0.06, 0.46, 0.04, i % 2 ? '#c8553d' : '#e8d8b0', 0, 3.05 - i * 0.44, 0.72 + Math.sin(((i + 0.5) / 5) * Math.PI) * 0.42, { rx: (i - 2) * 0.24 }); // prettier-ignore
    return load(0.6);
  }
  for (const s of [-1, 1]) {
    wheel(s * 0.86, 0, 0.6);
    for (const h of [0.2, 0.44]) box(0.07, 0.18, 2.1, '#a87c4a', s * 0.66, 0.78 + h, -0.1);
    box(0.08, 0.08, 2.3, dark, s * 0.42, 0.78, 1.9);
  }
  box(1.35, 0.1, 2.1, wood, 0, 0.78, -0.1);
  box(1.35, 0.5, 0.07, '#a87c4a', 0, 1.05, -1.12);
  k.add(P.cyl(0.05, 0.05, 1.75, 6), dark, { x: 0, y: 0.6, z: 0, rz: Math.PI / 2 });
  load(0.85);
}

export { cartParts, homeGraves, SHRINE, TOWER_LAMP, yard, yardWalls };
