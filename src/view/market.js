/* The trestles of a market day (commission 16, rules/crowds.js): a board on two legs, an awning of the town's own cloth, and
   what is sold on it. They stand where four tiles meet, and are gone in the evening. To add wares: an entry in WARES. */
import * as THREE from 'three';
import { R, V } from './ctx.js';
import { kit, kitMat, P } from './kit.js';
import { store } from './stores.js';
import { Q } from './quality.js';

const num = (c) => (typeof c === 'string' ? parseInt(c.slice(1), 16) : c);
const flat = { ink: 0, edge: 0 };
// each lays its goods on a board 2.3 wide and 0.8 deep whose top is at y = 0; r: chance, c: the palette's cloths
const heap = (k, col, x, z, n, s, r) => {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      q = 0.055 * Math.sqrt(i) * (s / 0.06);
    k.add(P.blob(s), col[Math.floor(r() * col.length)], { x: x + Math.sin(a) * q, y: s * 0.8 + (i < 5 ? s * 1.2 : 0), z: z + Math.cos(a) * q }, flat); // prettier-ignore
  }
};
const tray = (k, x, z) => {
  k.add(P.box(0.52, 0.05, 0.56), 0x9a7446, { x, y: 0.025, z });
  for (const s of [-1, 1]) k.add(P.box(0.03, 0.12, 0.56), 0xb08a54, { x: x + s * 0.26, y: 0.06, z }), k.add(P.box(0.52, 0.12, 0.03), 0xb08a54, { x, y: 0.06, z: z + s * 0.27 }); // prettier-ignore
};
const WARES = [
  // fruit and roots, by the tray
  (k, r) => [[0xc83a2a, 0xd85a3a], [0xe0a030, 0xe8b848], [0x6a9a3a, 0x86ae4a], [0xd87838, 0xc86428]].forEach((c, i) => (tray(k, -0.84 + i * 0.56, 0), heap(k, c, -0.84 + i * 0.56, 0, 11, 0.062, r))), // prettier-ignore
  // pots and jars
  (k, r, c) => {
    for (let i = 0; i < 8; i++) {
      const x = -0.95 + i * 0.27,
        z = i % 2 ? 0.16 : -0.14,
        h = 0.16 + r() * 0.16,
        w = 0.09 + r() * 0.035,
        col = [0xb0683a, 0xc88a54, c[i % c.length], 0x8a5a40][i % 4];
      k.add(P.cyl(w * 0.72, w, h * 0.5, 12), col, { x, y: h * 0.75, z });
      k.add(P.cyl(w, w * 0.62, h * 0.5, 12), col, { x, y: h * 0.25, z });
      k.add(P.cyl(w * 0.8, w * 0.72, 0.025, 12), 0x4a3426, { x, y: h + 0.01, z });
    }
  },
  // bolts of cloth
  (k, r, c) => {
    for (let i = 0; i < 9; i++)
      k.add(P.cyl(0.075, 0.075, 0.62, 10), c[i % c.length], { x: -0.95 + (i % 5) * 0.44 + (i > 4 ? 0.2 : 0), y: i > 4 ? 0.2 : 0.075, z: 0, rx: Math.PI / 2 }); // prettier-ignore
  },
  // loaves and cheeses
  (k, r) => {
    for (let i = 0; i < 7; i++) k.add(P.blob(0.12), [0xc88a48, 0xb87838, 0xd8a058][i % 3], { x: -0.95 + i * 0.2, y: 0.07, z: i % 2 ? 0.18 : -0.12, sy: 0.6, sz: 1.35 }); // prettier-ignore
    for (let i = 0; i < 4; i++) k.add(P.cyl(0.14, 0.14, 0.11, 14), i % 2 ? 0xe8c860 : 0xd8584a, { x: 0.62 + (i % 2) * 0.3, y: 0.055 + (i > 1 ? 0.11 : 0), z: i % 2 ? 0.12 : -0.08 }); // prettier-ignore
  },
  // brooms, baskets and rope
  (k, r) => {
    for (let i = 0; i < 4; i++) {
      const x = -0.85 + i * 0.5;
      k.add(P.cyl(0.18, 0.13, 0.2, 12), 0xc89a58, { x, y: 0.1, z: 0.08 });
      k.add(P.cyl(0.155, 0.155, 0.02, 12), 0x7a5632, { x, y: 0.195, z: 0.08 }, flat);
    }
    for (let i = 0; i < 3; i++) k.add(P.cyl(0.1, 0.1, 0.05, 12), 0xd8b878, { x: 0.95, y: 0.03 + i * 0.05, z: -0.1 });
  },
  // what grows: bunches tied and laid in rows
  (k, r) => {
    for (let i = 0; i < 9; i++) {
      const x = -0.98 + i * 0.245;
      k.add(P.cone(0.09, 0.4, 7), [0x4a8a4a, 0x6aa04a, 0x8a5a9a, 0x4a7a5a][i % 4], {
        x,
        y: 0.08,
        z: 0.02,
        rx: -Math.PI / 2 + 0.1,
      });
      k.add(P.cyl(0.035, 0.035, 0.05, 8), 0xe8dcc0, { x, y: 0.07, z: -0.12, rx: Math.PI / 2 }, flat);
    }
  },
];
const MADE = store('stalls', 40),
  TOP = 0.86; // how high the board is
// the stall without its goods: k, a kit; at: where it stands { x, z, ry } in that kit; c: the cloths
function trestle(kit, n, c, at) {
  const o = at || { x: 0, z: 0, ry: 0 },
    C = Math.cos(o.ry),
    S = Math.sin(o.ry),
    k = { add: (g, col, m, opt) => kit.add(g, col, Object.assign({}, m, { x: o.x + (m.x || 0) * C + (m.z || 0) * S, z: o.z - (m.x || 0) * S + (m.z || 0) * C, ry: o.ry + (m.ry || 0) }), opt) }, // prettier-ignore
    wood = 0x9a7446,
    top = TOP;
  // the board on its trestles, and a cloth over the front of it
  k.add(P.box(2.4, 0.06, 0.95), 0xa87c4a, { y: top - 0.03 });
  for (const s of [-1, 1])
    for (const z of [-1, 1]) k.add(P.box(0.07, top - 0.04, 0.07), wood, { x: s * 0.95, y: (top - 0.04) / 2, z: z * 0.3, rx: z * 0.22 }); // prettier-ignore
  k.add(P.box(2.42, 0.46, 0.02), c[n % c.length], { y: top - 0.24, z: 0.49 });
  for (let i = 0; i < 8; i++) k.add(P.cone(0.15, 0.14, 4), c[(n + 1) % c.length], { x: -1.06 + i * 0.303, y: top - 0.52, z: 0.49, rx: Math.PI, sz: 0.1 }, flat); // prettier-ignore
  // four poles and the awning, in stripes, lower in front
  for (const s of [-1, 1])
    for (const z of [-1, 1])
      k.add(P.cyl(0.032, 0.036, z > 0 ? 2.12 : 2.42, 7), wood, { x: s * 1.2, y: z > 0 ? 1.06 : 1.21, z: z * 0.72 });
  const strips = 7;
  for (let i = 0; i < strips; i++) {
    const col = i % 2 ? 0xf0e8d4 : c[(n + 2) % c.length],
      x = -1.24 + ((i + 0.5) * 2.48) / strips;
    k.add(P.box(2.48 / strips, 0.03, 1.72), col, { x, y: 2.3, z: 0.05, rx: 0.2 }, { edge: 0 });
    k.add(P.box(2.48 / strips, 0.2, 0.02), col, { x, y: 2.03, z: 0.89 }, { edge: 0 });
  }
}
function stallModel(n, pal, seed) {
  const key = [n, pal && (pal.key || pal.id), seed, Q.label].join();
  if (MADE.has(key)) return MADE.get(key);
  const k = kit(),
    r = R.randomStream(seed, 'stall:' + n),
    c = pal ? pal.cloth.map(num) : [0xc04a3a, 0x3f74a8, 0x3f8a5c, 0xc8963a];
  trestle(k, n, c);
  WARES[Math.floor(R.hashOf(seed, n, 'wares') * WARES.length)](
    { add: (g, col, m, o) => k.add(g, col, Object.assign({}, m, { y: (m.y || 0) + TOP }), o) },
    r,
    c,
  );
  const g = k.build();
  g.kept = true;
  g.dispose = () => {};
  MADE.set(key, g);
  return g;
}
// the stalls of an area now, or null. at: a tile and an offset in metres to a point (scene.js)
function stallsIn(area, at, ts, pal) {
  const c = R.crowdIn(V.S, area);
  if (!c || c.kind !== 'market') return null; // (a feast sets its own table: folk/customs.js)
  const out = new THREE.Group();
  for (const q of c.stalls) {
    const m = new THREE.Mesh(stallModel(q.n, pal, V.S.seed + q.x * 40 + q.y), kitMat());
    m.position.set(...at(q.y * R.W + q.x, q.px * ts, q.pz * ts));
    m.rotation.y = q.ry;
    m.castShadow = !Q.lite;
    m.receiveShadow = true;
    out.add(m);
  }
  return out;
}
export { TOP, stallsIn, trestle };
