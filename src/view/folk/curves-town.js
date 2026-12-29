/* The curve-builders' streets (commission 15): waves of broken tile along the paving, a bench round the square that winds in and out,
   its back all tile (and one end of it bare, where anybody may add a piece: those you added are there, in white and red), leaning
   pillars like trees, and beside the houses what they work with: baskets of sherds, a lizard to sit by, and the way they
   find the shape of a roof, by hanging chains and looking at them upside down. Round the town a wall that wanders. */
import { P } from '../kit.js';
import { grid, loft, sculpt, tube } from '../shape.js';
import { comb } from './broken.js';
import { mix, tone } from './colour.js';
import { glaze, stone } from './curves.js';
import { pave } from './street.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
const TAU = Math.PI * 2;
const things = {
  // baskets and heaps of broken plates, sorted by colour
  sherds(T, put) {
    const { K, B } = T;
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.85,
        z = -0.7 - (i % 2) * 0.4;
      put(
        K.wood,
        loft(
          [
            { y: 0.5, r: 0.42 },
            { y: 0.25, r: 0.38 },
            { y: 0, r: 0.3 },
          ],
          { seg: 10 },
        ),
        '#a8834e',
        x,
        0,
        z,
        null,
        soft,
      );
      put(
        K.tiles,
        sculpt(9, 5, (a, b, c) => [a * 0.38, Math.max(0, b) * 0.26, c * 0.38]),
        glaze(B, i),
        x,
        0.46,
        z,
        null,
        soft,
      );
    }
  },
  // chains hung from a frame: upside down it is the vault of a roof
  chains(T, put) {
    const { K, B } = T,
      w = B.L.wood;
    for (const s of [-1, 1]) for (const e of [-1, 1]) put(K.wood, P.box(0.1, 2.5, 0.1), w, s * 0.95, 1.25, -0.8 + e * 0.42, { rz: s * 0.05 }, { along: true }); // prettier-ignore
    put(K.wood, P.box(2.1, 0.09, 1), w, 0, 2.48, -0.8, null, soft);
    for (let i = 0; i < (T.lite ? 2 : 4); i++) {
      const z = -1.1 + i * 0.2,
        sag = [1.75, 1.35, 1.6, 1.1][i],
        half = [0.85, 0.7, 0.55, 0.8][i],
        at = (t) => [t * half, 2.42 - sag * (1 - Math.cosh(t * 1.9) / Math.cosh(1.9)) * 1.28, z];
      put(
        K.plain,
        tube(
          Array.from({ length: 9 }, (_, k) => [...at(k / 4 - 1), 0.018]),
          { seg: 4 },
        ),
        '#4c4a50',
        0,
        0,
        0,
        null,
        flat,
      );
      if (!T.lite) for (const t of [-0.6, -0.2, 0.2, 0.6]) put(K.plain, P.ball(0.045, 5, 4), glaze(B, i), at(t)[0], at(t)[1] - 0.06, z, null, flat); // prettier-ignore
    }
  },
  // a lizard of tile, asleep on the warm stones
  lizard(T, put) {
    const { K, B } = T,
      c = glaze(B, 1);
    put(K.tiles, tube([[-1.5, 0.1, -0.5, 0.04], [-0.95, 0.16, -0.95, 0.13], [-0.35, 0.3, -0.75, 0.27], [0.35, 0.33, -0.7, 0.3], [0.8, 0.42, -0.45, 0.19], [1.12, 0.5, -0.3, 0.24], [1.45, 0.42, -0.2, 0.1]], { seg: 8, smooth: 2 }), c, 0, 0, 0, null, soft); // prettier-ignore
    for (const [x, z, s] of [[-0.3, -0.75, 1], [0.45, -0.65, 1], [-0.3, -0.75, -1], [0.45, -0.65, -1]]) put(K.tiles, tube([[x, 0.28, z, 0.11], [x + 0.12, 0.26, z + s * 0.42, 0.08], [x + 0.3, 0.05, z + s * 0.55, 0.09]], { seg: 6, smooth: 1 }), glaze(B, 2), 0, 0, 0, null, soft); // prettier-ignore
    for (const s of [-1, 1]) put(K.plain, P.ball(0.05, 6, 5), '#2b2630', 1.2, 0.66, -0.28 + s * 0.15, null, flat);
  },
  // two seats in the lap of a wave
  wave(T, put) {
    const { K, B } = T,
      n = T.lite ? 6 : 12;
    put(K.tiles, grid(5, n, false, (r, c) => {
      const u = (c / n - 0.5) * 3,
        [dz, y] = [[-0.62, 1.12], [-0.5, 0.95], [-0.42, 0.5], [0.05, 0.44], [0.14, 0]][r]; // prettier-ignore
      return [u, y + (r < 2 ? 0.14 * Math.sin(u * 3) : 0), -0.75 + dz + 0.22 * Math.cos(u * 2.1)];
    }), glaze(B, 3), 0, 0, 0, null, soft); // prettier-ignore
  },
};
// a ribbon on the ground from (x, z) along a direction, its middle line and width given by functions of how far along
function ribbon(T, kit, col, len, n, at, y) {
  T.K[kit].add(
    grid(n + 1, 1, false, (r, c) => {
      const t = r / n,
        [x, z, w, nx, nz] = at(t);
      return [x + nx * w * (c ? 1 : -1), y, z + nz * w * (c ? 1 : -1)];
    }),
    col,
    {},
    flat,
  );
}
const town = {
  things,
  paving(T) {
    const { K, B, L, ts, c, W, at, lite } = T,
      size = W * ts,
      base = mix(L.stone, stone(B), B.C.id === 'sunset' ? 0.22 : 0.5),
      o = at(c);
    K.ground.add(P.box(size, 0.1, size), mix(L.earth, L.stone, 0.45), { y: 0.05 }, { uv: 3, jitter: 0.02 });
    for (const [w, d] of [
      [3.1 * ts, size],
      [size, 3.1 * ts],
    ])
      K.plain.add(P.box(w, 0.1, d), base, { x: w < d ? o : 0, y: w > d ? 0.07 : 0.075, z: w < d ? 0 : o }, flat);
    pave(T, 13 * ts, 0.09, base, 'plain');
    // two waves of tile down each street, never quite side by side
    const near = 6.3 * ts,
      far = size / 2 - 0.4,
      n = lite ? 8 : 20;
    for (const turned of [false, true])
      for (const s of [-1, 1])
        for (const e of [0, 1]) {
          const len = far - near;
          ribbon(T, 'tiles', glaze(B, e + (turned ? 2 : 0)), len, n, (t) => {
            const l = near + t * len,
              v = (e ? 1 : -1) * 0.78 * ts + Math.sin(l * 0.42 + e * 2 + (turned ? 1 : 0)) * 0.7,
              w = 0.42 + 0.2 * Math.sin(l * 0.9 + e);
            return turned ? [s * l, o + v, w, 0, s] : [o + v, s * l, w, -s, 0];
          }, 0.132); // prettier-ignore
        }
    // in the square a line that winds in upon itself, three times round
    for (const e of [0, 1])
      ribbon(T, 'tiles', glaze(B, e * 2), 1, lite ? 26 : 64, (t) => {
        const a = t * TAU * 2.6 + e * Math.PI,
          r = (1.1 + t * 4.9) * ts,
          w = 0.2 + 0.42 * Math.sin(Math.min(1, t * 1.05) * Math.PI) ** 0.6;
        return [o + Math.cos(a) * r, o + Math.sin(a) * r, w, Math.cos(a), Math.sin(a)];
      }, 0.146); // prettier-ignore
  },
  square(T) {
    const { K, B, at, c, ts, open, lite } = T,
      put = T.stand(at(c), at(c), 0),
      st = stone(B),
      R = 5.55 * ts;
    // the bench, in four winding pieces between the streets
    for (let q = 0; q < 4; q++) {
      const a0 = q * (Math.PI / 2) + 0.42,
        a1 = (q + 1) * (Math.PI / 2) - 0.42,
        n = lite ? 9 : 22,
        prof = [
          [0.42, 0.98],
          [0.5, 1.06],
          [0.62, 0.98],
          [0.56, 0.52],
          [-0.02, 0.46],
          [-0.1, 0.4],
          [-0.06, 0.02],
        ]; // out from the seat, and up
      const ok = [0.2, 0.5, 0.8].every((t) => {
        const a = a0 + (a1 - a0) * t;
        return open(Math.round(c + (Math.sin(a) * R) / ts), Math.round(c + (Math.cos(a) * R) / ts));
      });
      if (!ok) continue;
      const place = (t, dr, y) => {
        const a = a0 + (a1 - a0) * t,
          r = R + 0.55 * Math.sin(t * Math.PI * 4 + q) + dr;
        return [Math.sin(a) * r, y + (y > 0.9 ? 0.08 * Math.sin(t * 40) : 0), Math.cos(a) * r];
      };
      for (let s = 0; s < 3; s++) {
        const from = s / 3,
          m = Math.max(3, Math.round(n / 3));
        put(
          K.tiles,
          grid(prof.length, m, false, (r, i) => place(from + i / m / 3, prof[r][0], prof[r][1])),
          glaze(B, q + s),
          0,
          0,
          0,
          null,
          soft,
        );
      }
      put(
        K.plain,
        grid(2, n, false, (r, i) => place(i / n, 0.64, r ? 0 : 0.98)),
        tone(st, 0.92),
        0,
        0,
        0,
        null,
        soft,
      );
      // the end where a visitor may add a piece
      if (q === 0) mine(T, put, place);
    }
    // pillars like trees between them, leaning in, a lamp hung in two of them
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + Math.PI / 4,
        x = Math.sin(a) * 4.2 * ts,
        z = Math.cos(a) * 4.2 * ts;
      if (!open(Math.round(c + x / ts), Math.round(c + z / ts))) continue;
      B.skin.leg({ ...B, put: (k, g, col, px, py, pz, turn, o) => put(k, g, col, px, py, pz, turn, o) }, { x, z, x1: x * 0.9 + 0.3, z1: z * 0.9, y0: 0.1, y1: 3.4, r: 0.24 }); // prettier-ignore
      put(K.tiles, loft([{ y: 1.1, r: 0.05 }, { y: 0.8, r: 0.8 }, { y: 0.25, r: 1.35 }, { y: 0, r: 1.5 }], { seg: lite ? 9 : 14, top: true, fold: (b, t) => 1 + 0.09 * t * Math.sin(b * 5 + i) }), glaze(B, i), x * 0.9 + 0.3, 3.3, z * 0.9, null, soft); // prettier-ignore
    }
  },
  wall(T, B, ts) {
    const { K } = T,
      h = 2.9,
      n = T.lite ? 3 : 6,
      w = B.skin.wall(B, {}),
      wave = (u) => 0.16 * Math.sin((u / ts) * TAU), // (comes back to nothing at both ends, so that one length meets the next)
      top = (u) => h + 0.3 * Math.cos((u / ts) * TAU);
    for (const s of [-1, 1])
      B.put(w.k, grid(4, n, false, (r, c) => {
        const u = ((c / n) - 0.5) * (ts + 0.02),
          t = r / 3; // from the top
        return [s * u, -3 * (t === 1 ? 1 : 0) + (t === 1 ? 0 : top(u) * (1 - t * 0.75)), s * (0.62 + 0.34 * t ** 2 * 1.4) + wave(u)];
      }), w.c, 0, 0, 0, null, soft); // prettier-ignore
    // its crest, a roll of tile
    B.put(K.tiles, tube(Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n - 0.5) * (ts + 0.02);
      return [u, top(u) + 0.1, wave(u), 0.68]; // prettier-ignore
    }), { seg: 7, flat: 1 }), glaze(B, Math.round(B.b.cx * 0.35 + B.b.cz * 0.21) + 40), 0, 0, 0, null, soft); // prettier-ignore
  },
  gate(T, B, tw) {
    const { K, L } = T,
      r = tw * 0.52,
      i = Math.round(Math.abs(B.b.cx) + Math.abs(B.b.cz)) % 5,
      w = B.skin.wall(B, null);
    B.put(K.stone, P.box(tw, 3.4, tw), L.stone, 0, -1.4, 0, null, { uv: 2.5 });
    B.put(K.comb, comb(T.lite ? 6 : 9, T.lite ? 9 : 15, (t, a) => {
      const v = 1 - t,
        q = r * 1.12 * Math.max(0.12, (1 - v ** 2.2) ** 0.6) * (1 + 0.07 * Math.cos(a * 6 + v * 2));
      return [Math.sin(a) * q, 0.2 + v * 10.5, Math.cos(a) * q];
    }, 11, 8), w.c, 0, 0, 0, null, { ownUv: true, edge: 0 }); // prettier-ignore
    B.skin.finial(B, 0, 10.4, 0, r * 0.62, i);
  },
};
/* The bare end of the bench: plaster still wet, and in it the pieces that you have added, one for each time (folk.tiles). */
function mine(T, put, place) {
  const { K, B } = T,
    n = Math.min(24, (T.st.folk && T.st.folk.tiles) || 0);
  put(
    K.plain,
    grid(2, 4, false, (r, i) => place(0.02 + (i / 4) * 0.12, 0.535 - r * 0.008, r ? 0.56 : 0.94)),
    '#e9e2d2',
    0,
    0,
    -0.02,
    null,
    soft,
  );
  for (let k = 0; k < n; k++) {
    const [x, y, z] = place(0.03 + (k % 8) * 0.014, 0.5, 0.62 + Math.floor(k / 8) * 0.12);
    put(
      K.plain,
      sculpt(5, 3, (a, b, c) => [a * 0.055, b * 0.05, c * 0.02]),
      k % 2 ? '#fffdf6' : '#d8483a',
      x,
      y,
      z,
      { rz: k * 1.3 },
      flat,
    );
  }
}
export { town };
