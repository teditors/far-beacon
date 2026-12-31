/* What else the Afronauts build (commission 17): a library of records, a barber's, a dome with the stars of home in it, and a workshop of loud things.
   The plans are content/works/afronauts.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { grid, loft, sculpt, tube } from '../../shape.js';
import { chrome, stripes } from '../afronauts.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { slab, starPts } from '../cut.js';
import { stick } from '../stick.js';
import { slabOf } from '../halls/kit.js';
import { SILL, T, TAU, disc, flat, floor, foot, many, ringSlab, room, row, seeded, soft, wall } from './kit.js';

const N = 16;
const DARK = '#1c1826';
const SKINS = ['#5a3826', '#7a4a30', '#3e281e', '#8f5c3c'];
const hoopFlat = (B, k, c, r, y, t, o) => B.put(k, raw(new THREE.TorusGeometry(r, t, 6, B.lite ? 22 : 44)).rotateX(Math.PI / 2), c, 0, y, 0, null, Object.assign({ edge: 0 }, o)); // prettier-ignore
const at = (B, x, z) => ({ put: (k, g, c, u, v, w, t, o) => B.put(k, g, c, x + u, v, z + w, t, o) });
const wine = (B) => mix('#3a2440', stripes(B)[0], 0.3);
const GATE = { u: 0, y: 0, w: 1.3, h: 2.4, as: 'flat' };

/* ---------- the record library ---------- */
// a record lying down, r across, its top at y
function record(B, r, y, t, c) {
  disc(B, B.K.plain, DARK, r, y, t, B.lite ? 20 : 40, { gloss: 0.5 });
  for (const q of B.lite ? [0.8] : [0.92, 0.8, 0.68, 0.56, 0.46]) hoopFlat(B, B.K.plain, '#39324a', r * q, y, r * 0.006, flat);
  disc(B, B.K.plain, c, r * 0.36, y + 0.012, 0.02, 24, flat);
  disc(B, B.K.plain, '#fff4dc', r * 0.1, y + 0.02, 0.02, 14, flat);
}
const records = {
  outside(B) {
    const { K } = B,
      cs = stripes(B),
      y1 = 4.6;
    ringSlab(B, B.K.stone, B.L.stone, 5.66, 4.95, SILL - 0.015, SILL - 0.015, N, { uv: 2 });
    const low = many(B, { k: K.plain, c: wine(B), n: N, r: 5.15, y0: SILL, y1, holes: (i) => (i ? [] : [GATE]), frame: null });
    B.skin.door(B, low[0], 0, { y: SILL, h: 3.2 });
    // it is a pile of them, laid one on another, not all of them straight
    const n = 9;
    for (let i = 0; i < n; i++) {
      const y = 3.0 + i * 0.31,
        r = 5.55 - 0.05 * (i % 3);
      const [dx, dz] = [0.1 * Math.sin(i * 2.7), 0.1 * Math.cos(i * 1.9)];
      ringSlab(at(B, dx, dz), K.plain, i % 2 ? DARK : cs[(i >> 1) % 3], r, 4.6, y + 0.24, 0.24, 28, { edge: 0, gloss: 0.5 });
    }
    for (let i = 1; i < N; i++) {
      // ribs of chrome with light between them
      const a = ((i + 0.5) / N) * TAU,
        f = B.face(Math.sin(a) * 5.28, Math.cos(a) * 5.28, a);
      if (i === N - 1) continue;
      f(K.chrome, P.box(0.2, 2.75, 0.16), chrome(B), 0, SILL + 1.4, 0, null, soft);
      if (!B.lite) f(K.glow, P.box(0.05, 2.5, 0.05), B.C.light, 0, SILL + 1.4, 0.1, null, flat);
    }
    record(B, 5.5, 3.0 + n * 0.31 + 0.1, 0.24, cs[0]);
    // ...and the arm that plays the top one
    const top = 3.0 + n * 0.31 + 0.1;
    B.put(K.chrome, P.cyl(0.55, 0.65, 0.5, 18), chrome(B), 3.9, top + 0.25, -3.9, null, soft);
    B.put(K.chrome, P.cyl(0.2, 0.2, 1.3, 10), chrome(B), 3.9, top + 0.8, -3.9, null, soft);
    B.put(K.chrome, tube([[3.9, top + 1.3, -3.9, 0.13], [3.9, top + 1.35, -0.4, 0.12], [2.9, top + 0.9, 1.4, 0.11], [2.4, top + 0.5, 1.9, 0.1]], { seg: 8, smooth: 3 }), chrome(B), 0, 0, 0, null, soft); // prettier-ignore
    B.put(K.plain, P.box(0.5, 0.26, 0.85), cs[1], 2.3, top + 0.34, 2.05, { ry: -0.65, rx: 0.1 }, soft);
    B.put(K.glow, P.ball(0.24, 10, 8), B.C.light, 3.9, top + 1.6, -3.9, null, flat);
    crown(B, -1.5, top, 0.5, 1.6, 1.4);
    return top + 2;
  },
  within(B, G) {
    const { K } = B,
      cs = stripes(B),
      r = seeded(8),
      y1 = 3.7;
    floor(B, G, 'stacks', K.plain, mix(wine(B), '#8a5a4a', 0.3), { along: false, t: 0.2 });
    // rings of colour in the carpet, going out from the middle
    cs.forEach((c, i) => ringSlab(B, K.plain, c, 3.4 + i * 0.3, 3.2 + i * 0.3, 0.012, 0.01, 40, flat));
    const w = many(B, { k: K.plain, c: wine(B), inside: true, n: N, r: 5.05, y0: 0, y1, holes: (i) => (i ? [] : [GATE]) });
    // the stacks: three shelves of narrow backs, all the way round
    const cols = [...cs, '#f4ead4', '#d8583a', '#3a7a8a', '#e8b040', '#6a4a8a', '#2a2436', '#8ab05a'];
    w.forEach((put, i) => {
      if (!i) return;
      const p = put.half * 2;
      for (let b = 0; b < 4; b++) {
        const y = 0.35 + b * 0.78;
        put(K.chrome, P.box(p + 0.12, 0.07, 0.46), chrome(B), 0, y, 0.22, null, soft);
        let u = -p / 2 + 0.04;
        while (u < p / 2 - 0.06) {
          // (a run of one label, then of another)
          const c = cols[Math.floor(r() * cols.length)],
            m = 1 + Math.floor(r() * (B.lite ? 2 : 5));
          for (let j = 0; j < m && u < p / 2 - 0.06; j++) {
            const t = (B.lite ? 0.14 : 0.055) + r() * 0.03,
              out = r() < 0.03 ? 0.14 : 0;
            put(
              K.plain,
              P.box(t - 0.012, 0.6, 0.36),
              j % 2 ? tone(c, 0.9) : c,
              u + t / 2,
              y + 0.335,
              0.2 + out,
              r() < 0.04 ? { rz: 0.1 } : null,
              flat,
            );
            u += t;
          }
        }
      }
    });
    // the ceiling is the under side of one more, with light in its groove
    disc(B, K.plain, DARK, 5.1, y1 + 0.24, 0.2, 32, { gloss: 0.5 });
    for (const q of [4.6, 3.7, 2.8]) hoopFlat(B, K.glow, mix(B.C.light, cs[Math.round(q) % 3], 0.35), q, y1 + 0.02, 0.05, flat);
    for (const a of [0.8, 2.4, 3.9, 5.5]) B.light(Math.sin(a) * 3.4, 2.9, Math.cos(a) * 3.4);
    // the one that is on: as wide as a room, on a plinth of chrome
    B.put(K.chrome, P.cyl(2.0, 2.15, 0.5, 32), chrome(B), 0, 0.25, 0, null, soft);
    hoopFlat(B, K.glow, B.C.light, 2.08, 0.42, 0.04, flat);
    G.turning.push({ at: [0, 0.53, 0], axis: 'y', speed: -0.9, make: (q) => {
      record(q, 1.9, 0.05, 0.05, cs[0]);
      // (a star on its label, and one bright scratch, so that one sees it go)
      q.put(q.K.plain, slab(starPts(0.42, 5, 0.42), 0.01), '#fff4dc', 0, 0.07, 0, { rx: -Math.PI / 2 }, flat);
      for (const a of [0.4, 0.55, 3.5]) q.put(q.K.plain, P.box(0.018, 0.006, 0.95), '#6a6080', Math.sin(a) * 1.25, 0.056, Math.cos(a) * 1.25, { ry: a }, flat); // prettier-ignore
    } }); // prettier-ignore
    B.put(K.chrome, P.cyl(0.16, 0.2, 0.5, 12), chrome(B), 1.75, 0.75, -1.4, null, soft);
    B.put(K.chrome, tube([[1.75, 1.0, -1.4, 0.05], [1.6, 1.02, -0.3, 0.045], [1.05, 0.75, 0.55, 0.04]], { seg: 7, smooth: 3 }), chrome(B), 0, 0, 0, null, soft); // prettier-ignore
    B.put(K.plain, P.box(0.2, 0.12, 0.34), cs[1], 0.98, 0.66, 0.66, { ry: -0.7 }, soft);
    // four eggs to sit in with one's own song
    for (const [x, y, a] of [[1.5, 2.5, 0.9], [7.5, 2.5, -0.9], [1.5, 6.5, 2.2], [7.5, 6.5, -2.2]]) egg(B, G.X(x), G.Z(y), a, cs[(Math.round(x + y) >> 1) % 3]); // prettier-ignore
  },
};
// a chair like an egg with a side out of it, light inside, on one foot
function egg(B, x, z, ry, c) {
  const put = B.face(x, z, ry),
    n = B.lite ? 8 : 14,
    skin = (s) =>
      raw(
        grid(n, n - 1, false, (r, q) => {
          const up = (r / (n - 1)) * Math.PI,
            a = 0.85 + (q / (n - 1)) * (TAU - 1.7);
          return [Math.sin(a) * Math.sin(up) * 0.72 * s, 1.02 + Math.cos(up) * 0.86 * s, Math.cos(a) * Math.sin(up) * 0.68 * s];
        }),
      );
  put(B.K.plain, skin(1), '#fbf4e6', 0, 0, 0, null, { edge: 0, double: true, gloss: 0.5 });
  put(B.K.plain, skin(0.95), c, 0, 0, 0, null, { edge: 0, double: true, ink: 0 });
  put(
    B.K.plain,
    sculpt(10, 6, (a, b, d) => [a * 0.52, b * 0.13, d * 0.5]),
    tone(c, 1.15),
    0,
    0.46,
    0.06,
    null,
    soft,
  );
  put(B.K.chrome, P.cyl(0.07, 0.4, 0.2, 14), chrome(B), 0, 0.1, 0, null, soft);
  for (const s of [-1, 1]) put(B.K.plain, P.cyl(0.16, 0.16, 0.06, 12), DARK, s * 0.55, 1.15, 0.12, { rz: Math.PI / 2 }, soft);
  put(B.K.glow, P.ball(0.08, 8, 6), B.C.light, 0, 1.72, 0, null, flat);
}

/* ---------- the barber's ---------- */
const barberLights = { s: row(2, 5, { y: 0.7, w: 2.2, h: 2.0, as: 'round', bars: 0 }, 1.6), e: row(2, 3.6, { y: 1.2, w: 1.4, h: 1.4, as: 'round', bars: 0 }), w: row(2, 3.6, { y: 1.2, w: 1.4, h: 1.4, as: 'round', bars: 0 }), n: [] }; // prettier-ignore
// a head of hair, seen from in front: i which summer it was
function coiffure(B, put, x, y, z, s, i) {
  const { K } = B,
    hair = ['#1e1814', '#2a1c18', '#4a2a1a', '#d8583a', '#e8b040', '#1e1814'][i % 6],
    ball = (dx, dy, a, b, c) =>
      put(
        K.plain,
        sculpt(10, 7, (p, q, r) => [p * a * s, q * b * s, r * 0.05]),
        c || hair,
        x + dx * s,
        y + dy * s,
        z,
        null,
        flat,
      );
  const how = i % 8;
  if (how === 0) ball(0, 0.16, 0.42, 0.38);
  if (how === 1) for (let j = 0; j < 7; j++) ball(-0.3 + j * 0.1, 0.32 + 0.1 * Math.sin((j / 6) * Math.PI), 0.07, 0.13);
  if (how === 2) for (const e of [-1, 1]) ball(e * 0.27, 0.28, 0.2, 0.2);
  if (how === 3) put(K.plain, P.box(0.52 * s, 0.5 * s, 0.05), hair, x, y + 0.34 * s, z, null, flat);
  if (how === 4) for (let j = 0; j < 9; j++) put(K.plain, slab([[-0.05 * s, 0], [0.05 * s, 0], [0, 0.4 * s]], 0.04), hair, x, y + 0.1 * s, z, { rz: (j - 4) * 0.36 }, flat); // prettier-ignore
  if (how === 5) ball(0, 0.42, 0.18, 0.34), ball(0, 0.12, 0.3, 0.22);
  if (how === 6) for (let j = 0; j < 6; j++) put(K.plain, P.box(0.07 * s, 0.75 * s, 0.05), j % 2 ? hair : tone(hair, 1.3), x + (j - 2.5) * 0.11 * s, y - 0.02 * s, z, null, flat); // prettier-ignore
  if (how === 7)
    put(K.plain, raw(new THREE.TorusGeometry(0.3 * s, 0.1 * s, 6, 18)).scale(1, 1, 0.3), hair, x, y + 0.14 * s, z, null, flat);
  put(
    K.plain,
    sculpt(9, 7, (p, q, r) => [p * 0.22 * s, q * 0.28 * s, r * 0.06]),
    SKINS[i % 4],
    x,
    y,
    z + 0.03,
    null,
    flat,
  );
  put(K.plain, P.box(0.16 * s, 0.16 * s, 0.05), SKINS[i % 4], x, y - 0.3 * s, z + 0.01, null, flat);
}
const barber = {
  outside(B, G) {
    const { K } = B,
      cs = stripes(B),
      y1 = 3.7,
      h = 5.4,
      cream = mix(B.C.wall, '#fff4e0', 0.6);
    foot(B, 5.75);
    const w = room(B, { k: K.plain, c: cream, hx: h, hz: h, y0: SILL, y1, lights: barberLights, gate: {}, frame: chrome(B), fk: K.chrome, rim: 0.14 }); // prettier-ignore
    B.skin.door(B, w.s, 0, { y: SILL, h: 3 });
    for (const id of ['s', 'e', 'n', 'w']) {
      cs.forEach((c, i) => {
        for (const s of [-1, 1]) w[id](K.plain, P.box(4.1, 0.13, 0.05), c, s * 3.35, SILL + 0.22 + i * 0.14, 0.02, null, flat);
      });
      w[id](K.glow, P.box(10.6, 0.07, 0.07), B.C.light, 0, y1 - 0.3, 0.06, null, flat);
    }
    // corners as round as a radio's
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        B.put(K.chrome, P.cyl(0.4, 0.4, y1 - SILL, 14), chrome(B), a * 5.3, (y1 + SILL) / 2, b * 5.3, null, soft);
    [[11.7, 0.34, 0], [11.0, 0.34, 0.34], [10.2, 0.3, 0.68]].forEach(([q, t, y], i) => B.put(i % 2 ? K.plain : K.chrome, P.box(q, t, q), i % 2 ? cs[0] : chrome(B), 0, y1 + y + t / 2, 0, null, soft)); // prettier-ignore
    // on the roof a comb, stuck in as one leaves it in one's hair
    const c = B.face(0, 0.4, 0),
      y = y1 + 0.95;
    c(
      K.plain,
      sculpt(16, 6, (p, q, r) => [p * 2.1, Math.max(-0.2, q) * 0.9, r * 0.16]),
      cs[1],
      0,
      y + 3.2,
      0,
      null,
      soft,
    );
    for (let i = 0; i < 9; i++) c(K.plain, P.box(0.2, 3.0, 0.18), cs[1], (i - 4) * 0.44, y + 1.5, 0, null, soft);
    c(K.plain, slab(starPts(0.55, 5, 0.42), 0.36), '#fff4dc', 0, y + 3.5, 0, null, flat);
    // and by the door the pole, that goes round and never gets there
    for (const s of [-1, 1]) {
      const [x, z] = [s * 1.75, 5.85];
      for (const v of [1.0, 3.1]) B.put(K.chrome, P.cyl(0.3, 0.3, 0.16, 14), chrome(B), x, v + SILL, z, null, soft);
      B.put(K.glow, P.ball(0.26, 10, 8), B.C.light, x, 3.45 + SILL, z, null, flat);
      B.put(K.chrome, P.box(0.12, 0.12, 0.5), chrome(B), x, 3.1 + SILL, z - 0.3, null, soft);
      G.turning.push({ at: [x, 1.08 + SILL, z], axis: 'y', speed: 1.4, make: (q) => pole(q, 1.95, 0.22, cs) });
    }
    perch(B, -4.4, y1 + 1, 4.4);
    return y1 + 5.2;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      cs = stripes(B),
      H = 3.4,
      cream = mix(B.C.wall, '#fff4e0', 0.6);
    // black and white underfoot
    G.each(G.at('chairs'), (x, y, l) => {
      if (l === '#') return;
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) B.put(K.plain, P.box(T / 2, 0.1, T / 2), (a + b) % 2 ? '#2e2838' : '#f4ecdc', X(x + 0.25 + a / 2), -0.05, Z(y + 0.25 + b / 2), null, { edge: 0, ink: 0, gloss: 0.4 }); // prettier-ignore
    });
    const w = room(B, { k: K.plain, c: cream, inside: true, hx: 5.2, hz: 5.2, y0: 0, y1: H, lights: barberLights, gate: {}, frame: chrome(B), fk: K.chrome, rim: 0.14 }); // prettier-ignore
    slabOf(B, K.plain, mix(cs[0], cream, 0.45), [-5.3, H, -5.3], [5.3, H + 0.2, 5.3], flat);
    for (const q of [1.6, 2.6]) hoopFlat(B, K.glow, B.C.light, q, H - 0.05, 0.06, flat);
    for (const [x, z] of [[-3, -2.6], [0, -2.6], [3, -2.6], [0, 2.4]]) B.light(x, 2.8, z); // prettier-ignore
    // three glasses with lamps all round them, and a shelf of bottles
    slabOf(B, K.plain, cs[1], [X(1), 0.82, Z(1)], [X(8), 0.92, Z(1.55)], soft);
    slabOf(B, K.plain, tone(cream, 0.9), [X(1), 0, Z(1)], [X(8), 0.82, Z(1.4)], soft);
    [2.5, 4.5, 6.5].forEach((px, i) => {
      const x = X(px);
      w.n(K.chrome, raw(new THREE.CircleGeometry(0.88, 26)), chrome(B), x, 1.95, 0.05, null, flat);
      w.n(K.plain, raw(new THREE.CircleGeometry(0.78, 26)), '#bcd4dc', x, 1.95, 0.06, null, flat);
      for (const [a, b, c] of [[-0.2, 0.25, 0.7], [0.12, 0.1, 0.95]]) w.n(K.plain, P.box(0.09, c, 0.01), '#e8f4f6', x + a, 1.95 + b, 0.07, { rz: -0.6 }, flat); // prettier-ignore
      for (let j = 0; j < (B.lite ? 6 : 12); j++) {
        const a = (j / (B.lite ? 6 : 12)) * TAU;
        w.n(K.glow, P.ball(0.075, 8, 6), B.C.light, x + Math.sin(a) * 0.98, 1.95 + Math.cos(a) * 0.98, 0.08, null, flat);
      }
      for (let j = 0; j < (B.lite ? 2 : 6); j++) B.put(K.plain, P.cyl(0.04, 0.055, 0.2 + 0.05 * (j % 3), 8), [...cs, '#7ac4c0', '#f4ead4'][(j + i) % 5], x - 0.7 + j * 0.27, 1.03 + 0.025 * (j % 3), Z(1.22), null, flat); // prettier-ignore
      chair(B, x, Z(3.5), cs[i]);
    });
    // the forty heads: all round, over the benches
    const m = B.lite ? 4 : 9;
    for (const id of ['e', 'w'])
      for (let i = 0; i < m; i++) {
        const u = ((i + 0.5) / m - 0.5) * 9.6;
        w[id](
          K.plain,
          P.box(0.86, 0.98, 0.04),
          [...cs, '#7ac4c0'][(i + (id === 'e' ? 1 : 0)) % 4],
          u,
          2.9 - (i % 2) * 0.04,
          0.02,
          { rz: 0.03 * Math.sin(i * 5) },
          soft,
        );
        coiffure(B, w[id], u, 2.8 - (i % 2) * 0.04, 0.06, 0.8, i * 3 + (id === 'e' ? 1 : 0));
      }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) coiffure(B, w.s, s * (1.5 + i * 3.4), 3.0, 0.06, 0.55, i * 5 + (s > 0 ? 2 : 4)); // prettier-ignore
  },
};
const pole = (B, h, r, cs) => {
  B.put(B.K.plain, P.cyl(r, r, h, 16), '#fff8ea', 0, h / 2, 0, null, flat);
  for (let s = 0; s < 3; s++) {
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const a = (i / 22) * TAU * 1.5 + (s / 3) * TAU;
      pts.push([Math.sin(a) * r * 0.98, 0.04 + (i / 22) * (h - 0.08), Math.cos(a) * r * 0.98, 0.055]);
    }
    B.put(B.K.plain, tube(pts, { seg: 5 }), cs[s], 0, 0, 0, null, flat);
  }
};
// it goes up, it goes down, it goes back, and it has a place for one's feet
function chair(B, x, z, c) {
  const put = B.face(x, z, Math.PI);
  put(B.K.chrome, P.cyl(0.36, 0.44, 0.1, 18), chrome(B), 0, 0.05, 0, null, soft);
  put(B.K.chrome, P.cyl(0.1, 0.12, 0.42, 10), chrome(B), 0, 0.28, 0, null, soft);
  put(
    B.K.plain,
    sculpt(10, 6, (a, b, d) => [a * 0.36, b * 0.12, d * 0.34]),
    c,
    0,
    0.56,
    0,
    null,
    soft,
  );
  put(
    B.K.plain,
    sculpt(10, 8, (a, b, d) => [a * 0.35, b * 0.46, d * 0.11]),
    c,
    0,
    1.02,
    -0.32,
    { rx: -0.14 },
    soft,
  );
  put(
    B.K.plain,
    sculpt(8, 6, (a, b, d) => [a * 0.18, b * 0.11, d * 0.09]),
    tone(c, 0.85),
    0,
    1.55,
    -0.4,
    null,
    soft,
  );
  for (const s of [-1, 1]) put(B.K.chrome, P.box(0.09, 0.07, 0.52), chrome(B), s * 0.4, 0.82, 0.0, null, soft), put(B.K.chrome, P.box(0.05, 0.3, 0.05), chrome(B), s * 0.4, 0.66, 0.12, null, flat); // prettier-ignore
  put(B.K.chrome, P.box(0.5, 0.05, 0.22), chrome(B), 0, 0.2, 0.52, { rx: -0.3 }, soft);
}

/* ---------- the house of home ---------- */
const planetarium = {
  outside(B) {
    const { K } = B,
      cs = stripes(B),
      y1 = 2.9,
      R = 5.0;
    ringSlab(B, B.K.stone, B.L.stone, 5.66, 4.95, SILL - 0.015, SILL - 0.015, N, { uv: 2 });
    const low = many(B, {
      k: K.plain,
      c: mix(B.C.wall, '#fff4e0', 0.4),
      n: N,
      r: 5.15,
      y0: SILL,
      y1,
      holes: (i) => (i ? [] : [GATE]),
    });
    B.skin.door(B, low[0], 0, { y: SILL, h: 3 });
    low.forEach(
      (put, i) =>
        i && cs.forEach((c, j) => put(K.plain, P.box(put.half * 2, 0.16, 0.04), c, 0, SILL + 0.7 + j * 0.2, 0.01, null, flat)),
    );
    hoopFlat(B, K.chrome, chrome(B), 5.2, y1, 0.24, soft);
    hoopFlat(B, K.glow, B.C.light, 5.42, y1 - 0.02, 0.05, flat);
    // a night with all its lights on, turned inside out
    const n = B.lite ? 14 : 30,
      dome = Array.from({ length: 9 }, (_, i) => ({
        y: Math.cos((i / 8) * (Math.PI / 2)) * R * 1.02,
        r: Math.max(0.02, Math.sin((i / 8) * (Math.PI / 2)) * R),
      }));
    B.put(K.plain, loft(dome, { seg: n }), mix('#241c44', cs[2], 0.14), 0, y1, 0, null, { edge: 0, gloss: 0.6 });
    for (let i = 0; i < (B.lite ? 24 : 80); i++) {
      const t = (i + 0.5) / (B.lite ? 24 : 80),
        up = Math.asin(t * 0.97),
        a = i * 2.39996;
      B.put(K.glow, P.ball(0.05 + 0.05 * ((i * 7) % 4 === 0), 6, 5), i % 9 ? '#fff6dc' : cs[1], Math.sin(a) * Math.cos(up) * R, y1 + Math.sin(up) * R * 1.02, Math.cos(a) * Math.cos(up) * R, null, flat); // prettier-ignore
    }
    // the ring of a planet about it, tilted
    B.put(
      K.plain,
      raw(new THREE.RingGeometry(5.35, 6.0, 48)).rotateX(-Math.PI / 2),
      cs[1],
      0,
      y1 + 1.55,
      0,
      { rx: 0.2, rz: 0.13 },
      { edge: 0, double: true, ink: 0.6 },
    );
    B.put(
      K.plain,
      raw(new THREE.RingGeometry(6.08, 6.4, 48)).rotateX(-Math.PI / 2),
      cs[0],
      0,
      y1 + 1.55,
      0,
      { rx: 0.2, rz: 0.13 },
      { edge: 0, double: true, ink: 0.6 },
    );
    B.skin.finial(B, 0, y1 + 5, 0, 0.8);
    crown(B, 0, y1 + 5, 0.4, 1, 1.4);
    return y1 + 6.5;
  },
  within(B, G) {
    const { K } = B,
      cs = stripes(B),
      y1 = 2.4,
      R = 5.0,
      night = '#17132c';
    floor(B, G, 'stars', K.plain, '#2c2444', { along: false, t: 0.2 });
    many(B, { k: K.plain, c: '#221c3a', inside: true, n: N, r: 5.05, y0: 0, y1, holes: (i) => (i ? [] : [GATE]) }).forEach(
      (put, i) => {
        // on the wall, low down, the roofs of where they came from
        if (!i) return;
        const p = put.half * 2,
          c = '#0e0b1c';
        for (let j = 0; j < 3; j++) {
          const h = 0.5 + ((i * 5 + j * 3) % 7) * 0.17,
            u = ((j + 0.5) / 3 - 0.5) * p;
          put(K.plain, P.box(p / 3 - 0.03, h, 0.03), c, u, 1.2 + h / 2, 0.02, null, flat);
          put(
            K.plain,
            sculpt(8, 5, (a, b, d) => [(a * p) / 6.6, b * 0.2, d * 0.02]),
            c,
            u,
            1.2 + h,
            0.02,
            null,
            flat,
          );
          if ((i + j) % 2) put(K.glow, P.box(0.05, 0.07, 0.02), cs[1], u, 1.2 + h * 0.6, 0.04, null, flat);
        }
        put(K.plain, P.box(p, 1.2, 0.03), c, 0, 0.6, 0.02, null, flat);
        put(K.glow, P.box(p, 0.035, 0.035), cs[i % 3], 0, 0.1, 0.05, null, flat);
      },
    );
    const dome = Array.from({ length: 9 }, (_, i) => ({
      y: Math.cos((i / 8) * (Math.PI / 2)) * R,
      r: Math.max(0.02, Math.sin((i / 8) * (Math.PI / 2)) * 5.1),
    }));
    B.put(K.plain, loft(dome.slice().reverse(), { seg: 30 }), night, 0, y1, 0, null, { edge: 0, ink: 0, double: true });
    // the stars of home: they go round
    G.turning.push({ at: [0, y1, 0], axis: 'y', speed: 0.035, make: (q) => {
      const r = seeded(17),
        put = (a, up, s, c, k) => q.put(k || q.K.glow, P.ball(s, 7, 5), c, Math.sin(a) * Math.cos(up) * 4.8, Math.sin(up) * 4.7, Math.cos(a) * Math.cos(up) * 4.8, null, flat); // prettier-ignore
      for (let i = 0; i < (q.lite ? 60 : 240); i++) put(r() * TAU, Math.asin(r() * 0.98 + 0.01), 0.016 + 0.035 * r() ** 4, i % 11 ? '#fff8e8' : cs[i % 3]);
      // a river of small ones across the middle
      for (let i = 0; i < (q.lite ? 40 : 170); i++) {
        const t = (i / (q.lite ? 40 : 170)) * Math.PI,
          w = (r() - 0.5) * 0.5,
          [x, y, z] = [Math.cos(t), Math.sin(t) * 0.94, Math.sin(t) * 0.34 + w * Math.sin(t)],
          m = Math.hypot(x, y, z);
        q.put(q.K.glow, P.ball(0.014 + 0.012 * r(), 5, 4), i % 5 ? '#cfc4f4' : '#f4c4d8', (x / m) * 4.85, (y / m) * 4.75, (z / m) * 4.85, null, flat);
      }
      // the signs they steer by: lines from star to star
      for (const [a0, u0, pts] of [[0.6, 0.7, [[0, 0], [0.22, 0.12], [0.4, -0.02], [0.62, 0.16], [0.4, -0.02], [0.44, -0.24]]], [2.5, 0.85, [[0, 0], [0.2, 0.2], [0.42, 0.2], [0.6, 0], [0.42, -0.18], [0.2, -0.18], [0, 0]]], [4.4, 0.62, [[0, 0], [0.15, 0.3], [0.3, 0], [0.45, 0.3], [0.6, 0]]]]) { // prettier-ignore
        const at3 = ([a, u]) => [Math.sin(a0 + a) * Math.cos(u0 + u) * 4.75, Math.sin(u0 + u) * 4.65, Math.cos(a0 + a) * Math.cos(u0 + u) * 4.75];
        pts.forEach((p, i) => {
          put(a0 + p[0], u0 + p[1], 0.075, cs[1]);
          if (i) stick(q, q.K.glow, '#8a7ac0', ...at3(pts[i - 1]), ...at3(p), 0.018);
        });
      }
      // and home itself, with its two moons
      q.put(q.K.glow, P.ball(0.42, 16, 12), cs[0], 0.9, 3.9, -1.9, null, flat);
      q.put(q.K.glow, raw(new THREE.TorusGeometry(0.66, 0.035, 5, 32)).rotateX(1.2), '#fff0c8', 0.9, 3.9, -1.9, null, flat);
      for (const [x, y, z, s] of [[1.7, 3.7, -1.5, 0.1], [0.2, 4.1, -2.0, 0.07]]) q.put(q.K.glow, P.ball(s, 8, 6), '#fff0d8', x, y, z, null, flat); // prettier-ignore
    } }); // prettier-ignore
    // what throws them: a ball of chrome full of holes, on three legs
    for (let i = 0; i < 3; i++)
      stick(B, K.chrome, chrome(B), Math.sin((i / 3) * TAU) * 0.5, 0, Math.cos((i / 3) * TAU) * 0.5, 0, 1.1, 0, 0.07);
    G.turning.push({ at: [0, 1.4, 0], axis: 'y', speed: 0.035, make: (q) => {
      q.put(q.K.chrome, P.ball(0.4, 16, 12), chrome(q), 0, 0, 0, null, soft);
      for (let i = 0; i < 26; i++) {
        const u = Math.asin(1 - ((i + 0.5) / 26) * 2),
          a = i * 2.4;
        q.put(q.K.glow, P.ball(0.035, 5, 4), cs[i % 3], Math.sin(a) * Math.cos(u) * 0.4, Math.sin(u) * 0.4, Math.cos(a) * Math.cos(u) * 0.4, null, flat);
      }
    } }); // prettier-ignore
    B.light(0, 1.5, 0);
  },
};

/* ---------- the workshop of loud things ---------- */
const loudLights = { s: row(2, 5, { y: 0.9, w: 1.5, h: 1.5, as: 'round', bars: 0 }, 1.6), e: row(3, 5, { y: 2.3, w: 1.2, h: 1.2, as: 'round', bars: 0 }), w: row(3, 5, { y: 2.3, w: 1.2, h: 1.2, as: 'round', bars: 0 }), n: [] }; // prettier-ignore
// the bell of a horn, its mouth to +z, r across and l long
const bell = (r, l) => raw(loft([{ y: l, r: r }, { y: l * 0.9, r: r * 0.74 }, { y: l * 0.7, r: r * 0.42 }, { y: l * 0.4, r: r * 0.2 }, { y: 0, r: r * 0.12 }], { seg: 22 })).rotateX(Math.PI / 2); // prettier-ignore
const luthier = {
  outside(B) {
    const { K } = B,
      cs = stripes(B),
      y1 = 4.8,
      h = 5.35,
      brass = mix('#e0a840', B.C.metal, 0.4);
    foot(B, 5.75);
    const w = room(B, { k: K.plain, c: mix(cs[2], '#fff4e0', 0.25), hx: h, hz: h, y0: SILL, y1, lights: loudLights, gate: {}, frame: chrome(B), fk: K.chrome, rim: 0.14 }); // prettier-ignore
    B.skin.door(B, w.s, 0, { y: SILL, h: 3 });
    // pipes up the corners and over the door, as an organ has them
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const l = 5.9 - i * 0.62,
          x = s * (4.95 - i * 0.44);
        w.s(K.chrome, P.cyl(0.19, 0.19, l, 12), chrome(B), x, 3.05 + l / 2, 0.24, null, soft);
        w.s(K.chrome, P.cone(0.19, 0.5, 12), chrome(B), x, 2.8, 0.24, { rx: Math.PI }, soft);
        w.s(K.plain, P.box(0.17, 0.22, 0.05), DARK, x, 3.6, 0.42, null, flat);
      }
    for (const id of ['e', 'n', 'w'])
      for (let i = 0; i < 5; i++) w[id](K.plain, P.box(10.7, 0.045, 0.05), '#fff4dc', 0, SILL + 0.6 + i * 0.2, 0.02, null, flat); // (a stave)
    if (!B.lite) for (const id of ['e', 'w']) for (let i = 0; i < 9; i++) w[id](K.plain, sculpt(8, 5, (a, b, c) => [a * 0.17, b * 0.12, c * 0.05]), DARK, -4.6 + i * 1.15, SILL + 0.6 + ((i * 3) % 5) * 0.2, 0.05, { rz: 0.4 }, flat), w[id](K.plain, P.box(0.04, 0.6, 0.04), DARK, -4.46 + i * 1.15, SILL + 0.9 + ((i * 3) % 5) * 0.2, 0.05, null, flat); // prettier-ignore
    B.put(K.chrome, P.box(11.4, 0.35, 11.4), chrome(B), 0, y1 + 0.17, 0, null, soft);
    // the horn: out of the roof, once round, and at the town
    B.put(K.chrome, tube([[-2.6, y1 + 0.3, -2.6, 0.24], [-2.6, y1 + 2.4, -2.6, 0.26], [0, y1 + 3.6, -2.8, 0.3], [2.5, y1 + 2.3, -2.4, 0.34], [1.6, y1 + 1.0, -1.6, 0.38], [0.2, y1 + 1.4, -0.6, 0.44], [0, y1 + 2.1, 0.8, 0.52]], { seg: 14, smooth: 4 }), brass, 0, 0, 0, null, soft); // prettier-ignore
    B.put(K.chrome, bell(2.3, 3.4), brass, 0, y1 + 2.05, 0.3, { rx: -0.22 }, { edge: 0, double: true });
    B.put(
      K.chrome,
      raw(new THREE.TorusGeometry(2.3, 0.12, 7, 36)),
      brass,
      0,
      y1 + 2.05 + Math.sin(0.22) * 3.4,
      0.3 + Math.cos(0.22) * 3.4,
      { rx: -0.22 },
      soft,
    );
    for (let i = 0; i < 3; i++)
      B.put(K.plain, P.cyl(0.2, 0.2, 0.3, 12), cs[i], -0.9 + i * 0.5, y1 + 3.95 - Math.abs(i - 1) * 0.12, -2.8, null, soft);
    perch(B, 4.6, y1 + 0.35, 4.4);
    return y1 + 5.2;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      cs = stripes(B),
      H = 4.6,
      brass = mix('#e0a840', B.C.metal, 0.4),
      wood = mix(B.L.wood, '#b86a3a', 0.5),
      wallC = mix(cs[2], '#fff4e0', 0.62);
    floor(B, G, 'loud', K.wood, wood);
    const w = room(B, { k: K.plain, c: wallC, inside: true, hx: 5.15, hz: 5.15, y0: 0, y1: H, lights: loudLights, gate: {}, frame: chrome(B), fk: K.chrome, rim: 0.14 }); // prettier-ignore
    slabOf(B, K.wood, tone(wood, 0.8), [-5.2, H, -5.2], [5.2, H + 0.2, 5.2], { uv: 1.6, along: true, edge: 0 });
    // the strings: from a bent beam at the floor to one under the roof, long to short
    const hx0 = X(5.05),
      hx1 = X(7.95),
      zz = Z(1.6);
    slabOf(B, K.wood, cs[0], [hx0, 0, Z(1.15)], [hx1, 0.42, Z(1.95)], soft);
    B.put(K.wood, tube([[hx0, H - 0.1, zz, 0.16], [hx0 + 1.0, H - 0.5, zz, 0.17], [hx0 + 2.2, H - 1.6, zz, 0.16], [hx1 - 0.1, H - 2.4, zz, 0.15]], { seg: 9, smooth: 3 }), cs[0], 0, 0, 0, null, soft); // prettier-ignore
    B.put(K.wood, P.cyl(0.14, 0.17, H - 0.4, 10), cs[0], hx0, (H - 0.4) / 2 + 0.3, zz, null, soft);
    B.put(K.wood, P.cyl(0.13, 0.15, H - 2.6, 10), cs[0], hx1 - 0.1, (H - 2.6) / 2 + 0.3, zz, null, soft);
    for (let i = 0; i < (B.lite ? 8 : 18); i++) {
      const t = (i + 1) / (B.lite ? 9 : 19),
        x = hx0 + t * (hx1 - hx0 - 0.1);
      stick(B, K.plain, i % 7 === 3 ? cs[1] : '#fff4dc', x, 0.4, zz, x, H - 0.12 - 2.35 * t ** 1.15, zz, 0.022);
    }
    // the drum: as wide as a table, laced all round
    const [dx, dz] = [X(4), Z(5)];
    B.put(K.wood, loft([{ y: 0.95, r: 1.2 }, { y: 0.6, r: 1.24 }, { y: 0.15, r: 0.95 }, { y: 0, r: 0.9 }], { seg: 26 }), cs[0], dx, 0, dz, null, soft); // prettier-ignore
    disc(at(B, dx, dz), K.plain, '#f4e4c4', 1.18, 0.965, 0.03, 26);
    disc(at(B, dx, dz), K.plain, '#d8b888', 0.4, 0.975, 0.015, 20);
    B.put(K.plain, raw(new THREE.TorusGeometry(1.21, 0.05, 6, 32)).rotateX(Math.PI / 2), wood, dx, 0.94, dz, null, soft);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        b = ((i + (i % 2 ? 1 : -1) * 0.5) / 24) * TAU;
      stick(
        B,
        K.plain,
        '#fff4dc',
        dx + Math.sin(a) * 1.25,
        0.9,
        dz + Math.cos(a) * 1.25,
        dx + Math.sin(b) * 0.98,
        0.18,
        dz + Math.cos(b) * 0.98,
        0.025,
      );
    }
    // the bench, with a thing half made on it, and its fellows on the wall behind
    slabOf(B, K.wood, tone(wood, 1.15), [X(1), 0.78, Z(1)], [X(4), 0.9, Z(1.9)], { uv: 1.6, edge: 0.6 });
    for (const x of [1.15, 3.85]) slabOf(B, K.wood, wood, [X(x) - 0.12, 0, Z(1.05)], [X(x) + 0.12, 0.78, Z(1.85)], soft);
    const guitar = (put, x, y, z, c, o) => {
      put(
        K.plain,
        sculpt(12, 9, (a, b, d) => [a * (0.27 + 0.05 * Math.cos(b * 4)), b * 0.36, d * 0.07]),
        c,
        x,
        y,
        z,
        o,
        soft,
      );
      if (!o) put(K.plain, raw(new THREE.CircleGeometry(0.08, 12)), DARK, x, y + 0.04, z + 0.075, null, flat);
      if (!o) put(K.wood, P.box(0.08, 0.75, 0.05), DARK, x, y + 0.62, z + 0.03, null, soft), put(K.plain, P.box(0.14, 0.2, 0.05), c, x, y + 1.05, z + 0.02, null, soft); // prettier-ignore
    };
    for (let i = 0; i < 5; i++)
      guitar(w.n, X(1.4 + i * 0.62), 1.75 + (i % 2) * 0.95, 0.1, [...cs, '#8a4a2a', '#f4ead4'][i], null);
    guitar((k, g, c, x, y, z, o, q) => B.put(k, g, c, x, y, z, o, q), X(2.2), 0.97, Z(1.45), '#c8884a', {
      rx: Math.PI / 2,
      rz: 0.4,
    });
    // horns, hung from the roof like fruit
    const r = seeded(6);
    for (let i = 0; i < (B.lite ? 6 : 13); i++) {
      const x = -4.2 + (i % 5) * 2.0 + r() * 0.7,
        z = -2.4 + Math.floor(i / 5) * 2.2 + r() * 0.8,
        s = 0.3 + r() * 0.28,
        y = 2.9 + r() * 0.8;
      stick(B, K.plain, '#cdb88a', x, y + 0.55, z, x, H, z, 0.02);
      const turn = { rx: 0.9 + r() * 0.5, ry: r() * TAU };
      B.put(K.chrome, bell(s, s * 2.4), i % 4 ? brass : cs[i % 3], x, y + 0.5, z, turn, { edge: 0, double: true });
      if (!B.lite)
        B.put(
          K.chrome,
          raw(new THREE.TorusGeometry(s * 0.45, 0.035, 5, 16)),
          i % 4 ? brass : cs[i % 3],
          x,
          y + 0.45,
          z,
          { ry: turn.ry + 1.57 },
          soft,
        );
    }
    for (const [x, z] of [
      [-2.6, -2.6],
      [2.8, 0.6],
      [-2.4, 3.2],
    ]) {
      // prettier-ignore
      B.put(K.glow, P.ball(0.2, 10, 8), B.C.light, x, 3.2, z, null, flat);
      stick(B, K.chrome, chrome(B), x, 3.35, z, x, H, z, 0.03);
      B.light(x, 3, z);
    }
    void wall;
  },
};
export { barber, luthier, planetarium, records };
