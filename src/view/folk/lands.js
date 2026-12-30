/* What a land does to a whole town (commission 14): the ground between the houses, and what stands in the streets because of
   the weather. Built once for every people, in their colours and with their sign on it (`motif` in their skin):
     hot        sails across the streets on poles, palms, sand     wet      plank walks beside the streets, puddles, reeds
     cold       snow, banked along the streets                     ashen    storm ropes from post to post with lamps, drifts
     steppe     streamers that show the wind, tall grass, hay      temperate   grass, trees, flowers at the foot of walls
   What a land asks of one building is in fixes.js. Nothing here stands before a door or in the middle of a street. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { grid, sculpt } from '../shape.js';
import { mix } from './colour.js';
import { befallenTown } from './conditions.js';
import { oddTown } from './odd.js';

const flat = { edge: 0, ink: 0 };
const YARD = {
  hot: '#d9b583',
  temperate: '#7f9150',
  wet: '#5f6a48',
  cold: '#e4ecf2',
  ashen: '#3d393e',
  steppe: '#b7a262',
};
/* The ground outside the streets and the square: a slab in each quarter of the town, in two pieces round the square. */
function yards(T, col, kit, uv) {
  const { ts, W, K, at, c } = T,
    a = 1.86 * ts,
    b = 6.5 * ts;
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const m = at(c), // the middle of the streets
        e = T.span / 2 - s * m, // and from there to the town's edge, on this side
        f = T.span / 2 - t * m;
      for (const [x0, x1, z0, z1] of [
        [a, b, b, f],
        [b, e, a, f],
      ])
        K[kit || 'ground'].add(
          P.box(x1 - x0, 0.1, z1 - z0),
          col,
          { x: m + (s * (x0 + x1)) / 2, y: 0.076, z: m + (t * (z0 + z1)) / 2 },
          { uv: uv || 3, edge: 0, jitter: 0.02 },
        );
    }
}
/* fn(put, i): beside the two main streets, every `step` tiles from `from`, on both sides; put is in a frame whose z looks at
   the street. Only where the ground is free and no door opens. */
function along(T, from, step, off, fn) {
  const { c, at, W, ts, free } = T;
  let i = 0;
  for (let q = from; q < T.span / ts / 2 - 1; q += step)
    for (const e of [-1, 1])
      for (const s of [-1, 1])
        for (const turned of [false, true]) {
          const a = at(c) + e * q * ts,
            o = at(c) + s * off * ts,
            u = Math.round(c + e * q),
            v = Math.round(c + s * off);
          i++;
          if (!(turned ? free(u, v) : free(v, u))) continue;
          fn(T.stand(turned ? a : o, turned ? o : a, turned ? (s > 0 ? Math.PI : 0) : (-s * Math.PI) / 2), i);
        }
}
/* fn(put, i, x, z) at up to n free places of the yards; near: beside a wall, with z looking away from it. */
function about(T, n, near, fn) {
  const { r, at, c, W, ts, free, open } = T;
  let placed = 0;
  for (let i = 0; i < n * 12 && placed < n; i++) {
    const x = 1 + Math.floor(r() * (W - 2)),
      y = 1 + Math.floor(r() * (W - 2)),
      a = r() * Math.PI * 2,
      j = r() - 0.5;
    if (!free(x, y) || Math.min(Math.abs(x - c), Math.abs(y - c)) < 3) continue;
    if (Math.max(Math.abs(x - c), Math.abs(y - c)) <= 7) continue;
    const by = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].find(([dx, dy]) => !open(x + dx, y + dy));
    if (near ? !by : by) continue;
    if (near) {
      const k = ts * 0.36,
        X = at(x) + by[0] * k + (by[0] ? 0 : j * ts),
        Z = at(y) + by[1] * k + (by[0] ? j * ts : 0);
      fn(T.stand(X, Z, Math.atan2(-by[0], -by[1])), placed, X, Z);
    } else {
      const X = at(x) + j * 2,
        Z = at(y) + (r() - 0.5) * 2;
      fn(T.stand(X, Z, a), placed, X, Z);
    }
    placed++;
  }
}
// a heap of snow, sand or ash; back: how far behind its middle it is cut off, where a wall stands (or it would lie in the room)
const heap = (w, h, d, n, back) => sculpt(n || 10, 4, (a, b, q) => [a * w, Math.max(0, b) * h, Math.max(-(back || 9), q * d)]);

/* A sail of cloth over (0, 0): w across, d along, hung by its corners at y, with the people's sign on it, to be read from below. */
function sail(T, put, w, d, y, i) {
  const { K, C, B } = T,
    lift = (u, v) => y - 0.95 * (1 - (2 * u) ** 2) - 0.25 * (1 - (2 * v) ** 2) + 0.55 * u * (i % 2 ? 1 : -1) + 0.3 * v,
    n = T.lite ? 6 : 10,
    g = raw(new THREE.PlaneGeometry(w, d, n, T.lite ? 2 : 4)).rotateX(-Math.PI / 2),
    bow = (geo, down) => {
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) p.setY(k, lift(p.getX(k) / w, p.getZ(k) / d) - down + p.getY(k));
      geo.computeVertexNormals();
      return geo;
    };
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) * (1 - 0.3 * (1 - (2 * (p.getX(k) / w)) ** 2))); // its edges are cut in curves
  put(K.cloth, bow(g, 0), C.cloth[i % C.cloth.length], 0, 0, 0, null, { edge: 0 });
  if (Q.lite) return;
  for (const [q, col] of B.skin.motif(B, 3.4)) put(K.plain, bow(raw(q).rotateX(Math.PI / 2), 0.06), col, 0, 0, 0, null, flat);
}
const LAND = {
  hot(T) {
    const { K, C, L, c, at, ts, open } = T;
    yards(T, YARD.hot);
    let i = 0;
    for (const e of [-1, 1])
      for (const q of T.lite ? [8.6] : [8.6, 13.4])
        for (const turned of [false, true]) {
          const a = at(c) + e * q * ts,
            put = T.stand(turned ? a : at(c), turned ? at(c) : a, turned ? Math.PI / 2 : 0),
            w = 3.9 * ts;
          sail(T, put, w, 5.4, 6.4, i++);
          for (const s of [-1, 1])
            for (const t of [-1, 1]) {
              // a pole at each corner, unless a house stands there to hold it
              const off = s * (w / 2 + 0.1),
                u = Math.floor((turned ? a + t * 2.4 : at(c) + off) / ts + 18),
                v = Math.floor((turned ? at(c) - off : a + t * 2.4) / ts + 18);
              if (open(u, v)) {
                put(K.wood, P.cyl(0.08, 0.12, 7, 6), L.wood, off, 3.5, t * 2.6, null, { uv: 1.4 });
                put(K.plain, P.cyl(0.13, 0.13, 0.3, 6), C.cloth[(i + 1) % C.cloth.length], off, 5.2, t * 2.6, null, flat);
              }
            }
        }
    if (Q.lite) return;
    about(T, T.lite ? 8 : 14, false, (put, k) => palm(T, put, k));
    about(T, 10, true, (put) =>
      put(K.ground, heap(1.7, 0.45, 0.8, 10, 0.55), YARD.hot, 0, 0.1, -0.3, null, { uv: 2, edge: 0, ink: 0 }),
    );
  },
  temperate(T) {
    const { K, C } = T;
    yards(T, YARD.temperate);
    if (Q.lite) return;
    about(T, T.lite ? 10 : 18, false, (put, k) => tree(T, put, k));
    about(T, T.lite ? 8 : 20, true, (put, k) => {
      for (let i = 0; i < 6; i++)
        put(K.plain, sculpt(6, 3, (a, b, q) => [a * 0.3, b * 0.22, q * 0.24]), ['#55803c', '#649246'][i % 2], (i - 2.5) * 0.44, 0.24, (i % 2) * 0.2 - 0.1, null, { ink: 0 }); // prettier-ignore
      for (let i = 0; i < 7; i++)
        put(K.plain, P.box(0.13, 0.13, 0.13), C.flowers[(i + k) % C.flowers.length], (i - 3) * 0.38, 0.46 + (i % 3) * 0.05, 0.14 - (i % 2) * 0.24, { rx: 0.7, rz: 0.7 }, flat); // prettier-ignore
    });
  },
  wet(T) {
    const { K, L, ts, c, at, W } = T;
    yards(T, YARD.wet);
    // plank walks down both sides of the streets, clear of the mud
    const far = T.span / 2,
      near = 6.6 * ts,
      len = far - near - 1;
    for (const s of [-1, 1])
      for (const e of [-1, 1])
        for (const turned of [false, true]) {
          const o = at(c) + s * 2.02 * ts,
            m = e * (near + len / 2),
            put = T.stand(turned ? m : o, turned ? o : m, turned ? 0 : Math.PI / 2);
          put(K.wood, P.box(len, 0.08, 1.1), mix(L.wood, '#a08a68', 0.35), 0, 0.27, 0, null, { uv: 1.1, edge: 0 });
          for (let i = 0, n = Math.round(len / (T.lite ? 6 : 2)); i <= n; i++)
            put(K.wood, P.box(0.14, 0.22, 1.3), L.wood, -len / 2 + (i * len) / n, 0.18, 0, null, { uv: 1 });
        }
    const pool = (put, w, d) => {
      put(K.plain, raw(new THREE.CircleGeometry(1, 14)).rotateX(-Math.PI / 2).scale(w, 1, d), '#48595c', 0, 0.138, 0, null, flat); // prettier-ignore
      put(K.plain, raw(new THREE.CircleGeometry(1, 10)).rotateX(-Math.PI / 2).scale(w * 0.7, 1, d * 0.45), '#8fa6a8', w * 0.1, 0.146, -d * 0.2, null, flat); // prettier-ignore
    };
    about(T, 16, false, (put, k) => pool(put, 1.5 + (k % 3) * 0.5, 0.9 + (k % 2) * 0.4));
    if (Q.lite) return;
    about(T, T.lite ? 14 : 34, false, (put, k) => {
      for (let i = 0; i < 9; i++) {
        const h = 1 + ((i * 7 + k) % 5) * 0.22;
        put(K.plain, P.cone(0.05, h, 4), ['#6f8446', '#84964e'][i % 2], Math.sin(i * 2.4) * 0.12 * i ** 0.5 * 1.3, h / 2 + 0.1, Math.cos(i * 2.4) * 0.16 * i ** 0.5, { rz: Math.sin(i) * 0.14 }, flat); // prettier-ignore
        if (i % 3 === 0) put(K.plain, P.cyl(0.055, 0.055, 0.26, 6), '#6a4a30', Math.sin(i * 2.4) * 0.12 * i ** 0.5 * 1.3, h + 0.1, Math.cos(i * 2.4) * 0.16 * i ** 0.5, null, flat); // prettier-ignore
      }
    });
  },
  cold(T) {
    const { K } = T,
      snow = (k) => ['#eef4f8', '#e2ebf2'][k % 2];
    yards(T, YARD.cold);
    // swept to the sides of the streets, and lying in heaps against the houses
    along(T, 7.4, 1, 2, (put, k) =>
      put(K.plain, heap(T.ts * 0.62, 0.5 + (k % 5) * 0.09, 0.62, T.lite ? 7 : 10), snow(k), 0, 0.08, 0, null, { ink: 0.6 }),
    );
    if (Q.lite) return;
    about(T, 16, true, (put, k) => put(K.plain, heap(2, 0.8, 0.9, 10, 0.5), snow(k), 0, 0.08, -0.35, null, { ink: 0.6 }));
    about(T, 6, true, (put) => {
      // wood for the winter, with snow on it
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8 - (j % 2); i++)
          put(K.wood, raw(P.cyl(0.15, 0.15, 0.9, 6)).rotateX(Math.PI / 2), j % 2 ? '#8a6844' : '#7a5a3a', (i - 3.5 + (j % 2) / 2) * 0.31, 0.24 + j * 0.27, -0.2, null, { uv: 1 }); // prettier-ignore
      put(K.plain, heap(1.4, 0.24, 0.55), '#eef4f8', 0, 1.22, -0.2, null, { ink: 0 });
    });
    about(T, 1, false, (put) => snowman(T, put));
  },
  ashen(T) {
    const { K, C, L } = T;
    yards(T, YARD.ashen);
    // ropes along the streets to hold on to when the ash blows, with a lamp at every post
    const gap = 2.4 * T.ts;
    along(T, 7.6, 2.4, 1.98, (put, k) => {
      put(K.wood, P.cyl(0.09, 0.12, 1.9, 6), L.wood, 0, 0.95, 0, null, { uv: 1 });
      put(K.glow, P.box(0.2, 0.28, 0.2), C.light, 0, 1.98, 0, null, flat);
      put(K.wood, P.box(0.3, 0.07, 0.3), C.frame, 0, 2.15, 0);
      for (const y of [1.45, 0.95]) put(K.plain, P.box(gap, 0.045, 0.045), '#b8a078', gap / 2, y - 0.06, 0, null, flat);
      if (!T.lite)
        for (let i = 1; i < 5; i++)
          put(K.plain, P.box(0.16, 0.3, 0.02), C.cloth[(i + k) % C.cloth.length], (gap * i) / 5, 1.24, 0, null, flat);
    });
    if (Q.lite) return;
    about(T, 22, true, (put, k) =>
      put(K.ground, heap(2.1, 0.75 + (k % 3) * 0.2, 1.1, 10, 0.45), YARD.ashen, 0, 0.06, -0.4, null, {
        uv: 2,
        edge: 0,
        ink: 0.6,
      }),
    );
  },
  steppe(T) {
    const { K, C, L, B } = T;
    yards(T, YARD.steppe);
    along(T, 8, 4, 2.02, (put, k) => {
      // a streamer on a tall pole: which way the wind is, and who lives here
      put(K.wood, P.cyl(0.07, 0.13, 8, 6), L.wood, 0, 4, 0, null, { uv: 1.4 });
      const col = C.cloth[k % C.cloth.length];
      put(
        K.plain,
        grid(T.lite ? 2 : 4, 4, false, (i, j) => {
          const u = i / (T.lite ? 2 : 4),
            v = j / 4 - 0.5;
          return [(v + 0.5) * 1.7, -u * 2.9 * (1 - 0.3 * Math.abs(v) * u), 0.05 + 0.1 * Math.sin(v * 7) * u];
        }),
        col,
        0.05,
        7.7,
        0,
        null,
        { edge: 0 },
      );
      if (!T.lite)
        for (const [g, q] of B.skin.motif(B, 1.15)) put(K.plain, raw(g).translate(0, 0, 0.09), q, 0.9, 6.45, 0, null, flat);
      B.skin.finial(Object.assign({}, B, { put }), 0, 8, 0, 0.5);
    });
    if (Q.lite) return;
    about(T, T.lite ? 40 : 130, false, (put, k) => {
      for (let i = 0; i < 7; i++) {
        const h = 0.55 + ((i * 5 + k) % 4) * 0.14;
        put(K.plain, P.cone(0.07, h, 3), ['#cdb56c', '#b89e55', '#d8c582'][i % 3], Math.sin(i * 2.4) * 0.16 * i ** 0.5, h / 2 + 0.1, Math.cos(i * 2.4) * 0.16 * i ** 0.5, { rz: 0.3 }, flat); // prettier-ignore
      }
    });
    about(T, 5, false, (put) => {
      put(K.plain, sculpt(12, 6, (a, b, q) => [a * 1.3 * (1 - 0.2 * b), Math.max(0, b) * 2, q * 1.3 * (1 - 0.2 * b)]), '#d3b65e', 0, 0.08, 0); // prettier-ignore
      put(K.wood, P.cyl(0.04, 0.05, 2.9, 5), L.wood, 0, 1.45, 0);
      for (const a of [0, 1.57]) put(K.plain, P.box(2.7, 0.06, 0.05), '#8a6a3a', 0, 1.25, 0, { ry: a }, flat);
    });
  },
};
function tree(T, put, k) {
  const { K, L } = T,
    h = 1.9 + (k % 3) * 0.35,
    q = 1.35 + (k % 2) * 0.3;
  put(K.wood, P.cyl(0.13, 0.22, h + 0.6, 7), L.wood, 0, (h + 0.6) / 2, 0, null, { uv: 1 });
  for (const [x, y, z, s] of [
    [0, 0.75, 0, 1],
    [0.7, 0.2, 0.3, 0.68],
    [-0.65, 0.3, -0.3, 0.7],
    [0.1, 0.1, -0.7, 0.62],
  ])
    put(K.plain, sculpt(T.lite ? 7 : 10, T.lite ? 5 : 6, (a, b, c) => [a * q * s, b * q * s * 0.82, c * q * s]), k % 3 ? '#5c8a40' : '#6d9648', x * q * 0.8, h + 0.4 + y * q, z * q * 0.8); // prettier-ignore
}
function palm(T, put, k) {
  const { K } = T,
    h = 4.6 + (k % 3) * 0.7,
    n = T.lite ? 5 : 8;
  for (let i = 0; i < 5; i++)
    put(K.wood, P.cyl(0.13, 0.17, h / 5 + 0.05, 7), i % 2 ? '#94713f' : '#84632f', 0.05 * i * i, ((i + 0.5) * h) / 5, 0, null, { uv: 1 }); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      leaf = raw(new THREE.PlaneGeometry(0.62, 2.5, 2, 4)),
      p = leaf.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const v = p.getY(j) / 2.5 + 0.5,
        u = p.getX(j);
      p.setXYZ(
        j,
        u * Math.sin(Math.min(1, v * 1.15 + 0.12) * Math.PI) * 1.2,
        0.95 * v - 1.75 * v * v - Math.abs(u) * 0.35,
        v * 2.3,
      );
    }
    leaf.rotateY(a).computeVertexNormals();
    put(K.plain, leaf, i % 2 ? '#6d8f3e' : '#5c8038', 0.8, h, 0, null, { ink: 0 });
  }
}
// Somebody has made one, as somebody does in every town with snow; this people's sign is on its front.
function snowman(T, put) {
  const { K, C, B } = T;
  for (const [y, q] of [
    [0.6, 0.72],
    [1.6, 0.52],
    [2.35, 0.36],
  ])
    put(K.plain, P.ball(q, 12, 8), '#f2f7fb', 0, y, 0);
  put(K.plain, raw(P.cone(0.06, 0.34, 6)).rotateX(Math.PI / 2), '#e08030', 0, 2.36, 0.48, null, flat);
  for (const s of [-1, 1]) {
    put(K.plain, P.ball(0.045, 6, 5), '#26242c', s * 0.13, 2.46, 0.32, null, flat);
    put(K.wood, P.cyl(0.025, 0.035, 1, 5), '#5a4028', s * 0.8, 1.85, 0, { rz: -s * 1 });
  }
  put(K.cloth, P.cyl(0.4, 0.44, 0.16, 12), C.cloth[0], 0, 2.04, 0, null, { edge: 0 });
  for (const [g, c] of B.skin.motif(B, 0.5)) put(K.plain, raw(g).translate(0, 0, 0.55), c, 0, 1.55, 0, null, flat);
}
/* Everything the land puts into a town. An impossible town answers in a way of its own (odd.js). */
function landTown(T) {
  if (T.st.folk.odd && oddTown(T, { along, about, yards, YARD })) return;
  const f = LAND[T.st.folk.land];
  if (f) f(T);
  befallenTown(T, { along, about, palm, sail });
}
export { landTown, palm, tree, YARD };
