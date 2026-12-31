/* What else the people of the curve build (commission 17): a house of hanging strings, a glassworks, a bath, and a market under leaning columns with a bench along the
   edge of its roof. The plans are content/works/curves.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { grid, loft, sculpt, tube } from '../../shape.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { glaze, helmet, iron, scaffold, stone } from '../curves.js';
import { stick } from '../stick.js';
import { outline, paneOf, slabOf } from '../halls/kit.js';
import { SILL, T, TAU, disc, flat, flights, floor, foot, hung, many, ringSlab, room, seeded, soft } from './kit.js';

const wavy = (n, p, q) => (a) => 1 + q * Math.sin(a * n + p) + q * 0.4 * Math.sin(a * n * 2.3 + p);
const plaster = (B) => ({ k: B.K.wall, c: stone(B), opt: { uv: 4 } });
const at = (B, x, z) => ({ put: (k, g, c, u, v, w, t, o) => B.put(k, g, c, x + u, v, z + w, t, o) });
const N = 14;
const GATE = { u: 0, y: 0, w: 1.3, h: 2.5, as: 'round' };
// a door as they make them, on the first side of a round house
const gate = (B, put, y) => B.skin.door(B, put, 0, { y: SILL, h: y });
// eyes with lids: a round window under a lip of plaster, broken tile about it
function eye(B, put, x, y, s, i) {
  put(B.K.tiles, raw(new THREE.TorusGeometry(s, s * 0.24, 6, 18)).scale(1, 0.78, 0.7), glaze(B, i), x, y, 0.04, null, soft);
  put(B.K.glass, raw(new THREE.CircleGeometry(s, 16)).scale(1, 0.78, 1), B.C.light, x, y, 0.05, null, flat);
  put(
    B.K.plain,
    raw(new THREE.TorusGeometry(s * 1.15, s * 0.22, 6, 14, Math.PI * 0.9)).rotateZ(0.16),
    tone(stone(B), 1.06),
    x,
    y + s * 0.18,
    0.1,
    null,
    soft,
  );
}

/* ---------- the house of hanging strings ---------- */
const MIRROR = 1.86;
/* All the strings, as they hang from y down; s -1: as they stand in the mirror. In both the same, so that one looks from the one to the other */
function strings(B, s, y0, kit) {
  const { K } = B,
    rope = s > 0 ? '#6a5442' : '#8a7a6c',
    Y = (q) => (s > 0 ? q : 2 * y0 - q),
    hang = (x0, z0, y1, x1, z1, y2, deep, i) => {
      const pts = [],
        n = B.lite ? 6 : 12;
      for (let j = 0; j <= n; j++) {
        const t = j / n,
          u = t * 2 - 1;
        pts.push([
          x0 + (x1 - x0) * t,
          Y(y1 + (y2 - y1) * t - deep * (1 - Math.cosh(u * 1.9) / Math.cosh(1.9)) * 1.4),
          z0 + (z1 - z0) * t,
        ]);
      }
      for (let j = 0; j < n; j++) stick(B, K.plain, rope, ...pts[j], ...pts[j + 1], 0.02);
      for (let j = 1; j < n; j += 1) {
        const [x, y, z] = pts[j];
        B.put(kit || K.plain, sculpt(6, 5, (p, q, r) => [p * 0.042, q * 0.07, r * 0.042]), s > 0 ? (i + j) % 4 ? '#e4d2ac' : glaze(B, i + j) : mix((i + j) % 4 ? '#e4d2ac' : glaze(B, i + j), '#7f98a4', 0.3), x, y - s * 0.09, z, null, flat); // prettier-ignore
      }
    };
  const top = 4.5;
  // five great ones, and round them their daughters
  for (const [
    cx,
    cz,
    r,
    deep,
    m,
  ] of [[0, 0, 0.62, 2.9, 5], [0.95, 0.85, 0.36, 2.0, 3], [-0.95, 0.85, 0.36, 2.2, 3], [0.95, -0.85, 0.36, 2.3, 3], [-0.95, -0.85, 0.36, 1.9, 3]]) // prettier-ignore
    for (let i = 0; i < (B.lite ? 2 : m); i++) {
      const a = (i / (B.lite ? 2 : m)) * Math.PI + cx;
      hang(
        cx + Math.sin(a) * r,
        cz + Math.cos(a) * r,
        top,
        cx - Math.sin(a) * r,
        cz - Math.cos(a) * r,
        top,
        deep,
        i + Math.round(cx * 3),
      );
    }
  for (let i = 0; i < (B.lite ? 4 : 10); i++) {
    const a = (i / (B.lite ? 4 : 10)) * TAU,
      b = a + TAU / (B.lite ? 4 : 10);
    hang(Math.sin(a) * 1.6, Math.cos(a) * 1.6, top, Math.sin(b) * 1.6, Math.cos(b) * 1.6, top, 1.0, i);
    hang(Math.sin(a) * 1.6, Math.cos(a) * 1.6, top, Math.sin(a) * 0.62, Math.cos(a) * 0.62, top, 1.5, i + 2);
  }
}
const vaultOf = (y0, r, h) => Array.from({ length: 9 }, (_, i) => ({ y: y0 + (1 - Math.cosh((1 - i / 8) * 1.6) / Math.cosh(1.6)) * h * 1.63, r: Math.max(0.03, (1 - i / 8) * r) })).reverse(); // prettier-ignore
const modelhouse = {
  outside(B) {
    const c = stone(B),
      { K } = B;
    ringSlab(B, K.stone, B.L.stone, 5.66, 4.95, SILL - 0.015, SILL - 0.015, N, { uv: 2 });
    const low = many(B, Object.assign(plaster(B), { n: N, r: 5.2, y0: SILL, y1: 2.8, holes: (i) => (i ? [] : [GATE]) }));
    gate(B, low[0], 2.8);
    low.forEach((put, i) => i > 1 && i < N - 1 && i % 2 && eye(B, put, 0, 1.7, 0.4, i));
    // the roof is one of the strings turned over: it stands as they hang
    B.put(K.wall, loft(vaultOf(0, 5.45, 7.4), { seg: B.lite ? 16 : 32, fold: wavy(7, 0.5, 0.025) }), c, 0, 2.7, 0, null, {
      edge: 0,
      uv: 4,
    });
    for (let i = 0; i < 7; i++) {
      // ribs of broken tile down it
      const a = (i / 7) * TAU + 0.45,
        pts = vaultOf(0, 5.5, 7.42).filter((_, j) => j % 2 === 0).map((p) => [Math.sin(a) * p.r, 2.75 + p.y, Math.cos(a) * p.r, 0.13]); // prettier-ignore
      B.put(K.tiles, tube(pts, { seg: 7, smooth: 2 }), glaze(B, i), 0, 0, 0, null, soft);
      const f = B.face(Math.sin(a + 0.45) * 4.35, Math.cos(a + 0.45) * 4.35, a + 0.45);
      eye(B, f, 0, 2.7 + 3.55, 0.36, i + 1);
    }
    B.skin.finial(B, 0, 10.0, 0, 0.9, 1);
    scaffold(B, -2.4, 1.6, 1.3, 5.6, 9.2);
    crown(B, 0, 10, 0, 1, 1.5);
    return 11.5;
  },
  // what stands in the glass
  deep(B, G) {
    const { K } = B,
      c = stone(B);
    B.put(K.plain, raw(new THREE.CylinderGeometry(MIRROR, MIRROR, 4.6, 30, 1, true)), mix('#b4c8d0', c, 0.25), 0, -2.0, 0, null, {
      edge: 0,
      ink: 0,
      double: true,
    });
    disc(B, K.plain, mix('#a8c0cc', c, 0.25), MIRROR, -4.25, 0.02, 30, { ink: 0 });
    strings(B, -1, 0.35);
    G.holes.push({ r: MIRROR, y: 0.36 });
  },
  within(B, G) {
    const { K } = B,
      c = stone(B),
      { X, Z } = G;
    // the floor goes round the glass, and in the glass there is as much below as above
    G.each(G.at('mirror'), (x, y, l) => {
      if (l === 'M' || l === '#') return;
      B.put(K.pave || K.stone, P.box(T, 0.12, T), mix(c, B.L.stone, 0.4), X(x + 0.5), -0.06, Z(y + 0.5), null, {
        uv: 2.4,
        edge: 0,
      });
    });
    ringSlab(B, K.plain, mix(c, '#8a7a68', 0.3), 5.2, 1.9, 0.0, 0.03, 28, flat);
    B.put(
      K.chrome,
      raw(new THREE.TorusGeometry(MIRROR, 0.09, 7, 40)).rotateX(Math.PI / 2),
      mix(B.C.metal, '#e0c080', 0.4),
      0,
      0.36,
      0,
      null,
      soft,
    );
    B.put(
      K.tiles,
      raw(new THREE.CylinderGeometry(MIRROR + 0.08, MIRROR + 0.2, 0.38, 30, 1, true)),
      glaze(B, 0),
      0,
      0.19,
      0,
      null,
      { edge: 0, double: true },
    );
    // (a gleam or two, so that one knows it for a glass)
    for (const [x, z, l] of [[-0.7, 0.5, 1.5], [-0.4, 0.9, 0.8]]) B.put(K.glow, P.box(0.035, 0.004, l), '#f4fafc', x, 0.362, z, { ry: 0.8 }, flat); // prettier-ignore
    many(B, Object.assign(plaster(B), { inside: true, n: N, r: 5.05, y0: 0, y1: 2.8, holes: (i) => (i ? [] : [GATE]) })).forEach(
      (put, i) => {
        if (!i || i === 1 || i === N - 1) return;
        if (i % 2) {
          put(K.glow, raw(new THREE.CircleGeometry(0.4, 16)).scale(1, 0.78, 1), '#fff0c8', 0, 1.7, 0.02, null, flat);
          put(K.tiles, raw(new THREE.TorusGeometry(0.42, 0.1, 6, 18)).scale(1, 0.78, 0.6), glaze(B, i), 0, 1.7, 0.03, null, soft);
        } else {
          // drawings of it, one over another, all the same way up as the mirror has it
          for (let j = 0; j < 3; j++) {
            const [u, y] = [-0.3 + j * 0.3, 1.45 + (j % 2) * 0.55];
            put(
              K.plain,
              P.box(0.62, 0.78, 0.02),
              ['#f6ecd4', '#e8f0ea', '#f4e2c4'][j],
              u,
              y,
              0.03 + j * 0.012,
              { rz: 0.08 * Math.sin(i * 3 + j) },
              { edge: 0, ink: 0.5 },
            );
            for (let q = 0; q < 3; q++) put(K.plain, tube([[-0.07, -0.26, 0, 0.011], [-0.04, 0.02, 0, 0.011], [0, 0.12 + 0.12 * (q === 1), 0, 0.011], [0.04, 0.02, 0, 0.011], [0.07, -0.26, 0, 0.011]], { seg: 4, smooth: 2 }), '#6a4a3a', u - 0.16 + q * 0.16, y, 0.05 + j * 0.012, null, flat); // prettier-ignore
          }
        }
      },
    );
    // overhead: the same curve, from beneath
    B.put(K.vault, loft(vaultOf(0, 5.1, 7.0).slice().reverse(), { seg: 32, fold: wavy(7, 0.5, 0.025) }), c, 0, 2.7, 0, null, {
      edge: 0,
      double: true,
    });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.45,
        pts = vaultOf(0, 5.0, 6.9).filter((_, j) => j % 2 === 0).map((p) => [Math.sin(a) * p.r, 2.7 + p.y, Math.cos(a) * p.r, 0.09]); // prettier-ignore
      B.put(K.vault, tube(pts, { seg: 6, smooth: 2 }), tone(c, 1.15), 0, 0, 0, null, soft);
    }
    for (const r of [0.62, 1.6])
      B.put(K.wood, raw(new THREE.TorusGeometry(r, 0.045, 5, 30)).rotateX(Math.PI / 2), B.L.wood, 0, 4.52, 0, null, soft);
    for (let i = 0; i < 6; i++)
      stick(B, K.wood, B.L.wood, Math.sin((i / 6) * TAU) * 1.6, 4.52, Math.cos((i / 6) * TAU) * 1.6, 0, 8.6, 0, 0.035);
    strings(B, 1, 0.35);
    for (const a of [0.9, 2.6, 4.2, 5.6]) lantern(B, Math.sin(a) * 3.5, 2.5, Math.cos(a) * 3.5, 6.2, a);
  },
};
// a lamp like a flower that looks down
function lantern(B, x, y, z, y1, i) {
  const { K } = B;
  stick(B, K.plain, iron(B), x, y + 0.3, z, x * 0.8, y1, z * 0.8, 0.03);
  B.put(K.plain, loft([{ y: 0.35, r: 0.05 }, { y: 0.2, r: 0.16 }, { y: 0, r: 0.3 }], { seg: 12, fold: (a, t) => 1 + 0.16 * (1 - t) * Math.sin(a * 6) }), glaze(B, Math.round(i * 2)), x, y, z, null, { edge: 0, double: true }); // prettier-ignore
  B.put(K.glow, P.ball(0.13, 9, 7), B.C.light, x, y + 0.02, z, null, flat);
  B.light(x, y, z);
}

/* ---------- the glassworks ---------- */
const PANES = ['#ffb84a', '#e8604a', '#4a9ac8', '#5ab07a', '#c86aa0', '#f4dc8a'];
const tallOnes = (n, half, w, h, y) => Array.from({ length: n }, (_, i) => ({ c: ((i + 0.5) / n - 0.5) * half * 2, y, w, h: h * (1 - 0.16 * Math.abs(i - (n - 1) / 2)), as: 'round', open: 1, bars: 0 })); // prettier-ignore
const worksLights = { s: tallOnes(2, 5.4, 1.5, 2.2, 0.8).map((w) => Object.assign(w, { c: Math.sign(w.c) * 3.2 })), e: tallOnes(4, 5.0, 1.3, 2.9, 0.8), w: tallOnes(2, 2.4, 1.2, 2.4, 0.9).map((w) => Object.assign(w, { c: w.c + 2 })), n: [] }; // prettier-ignore
const glassworks = {
  outside(B) {
    const { K } = B,
      y1 = 4.3,
      h = 5.35,
      c = stone(B);
    foot(B, 5.75);
    const w = room(
      B,
      Object.assign(plaster(B), { hx: h, hz: h, y0: SILL, y1, lights: worksLights, gate: { w: 1.3, h: 2.5, as: 'round' } }),
    );
    gate(B, w.s, 3);
    for (const id of ['s', 'e', 'w'])
      worksLights[id].forEach((q, i) => {
        const f = Object.assign({}, q, { u: q.c, y: q.y + SILL });
        w[id](
          K.glass,
          paneOf(outline(f), -0.05),
          mix(PANES[(i + (id === 'e' ? 0 : 3)) % 6], B.C.light, 0.2),
          0,
          0,
          0,
          null,
          flat,
        );
        const pts = outline(Object.assign({}, f, { w: f.w + 0.2, h: f.h + 0.2, y: f.y - 0.1 })).filter((_, j) => j % 2 === 0 || B.lite); // prettier-ignore
        w[id](
          K.tiles,
          tube(
            pts.concat([pts[0]]).map(([u, y]) => [u, y, 0.05, 0.1]),
            { seg: 6 },
          ),
          glaze(B, i),
          0,
          0,
          0,
          null,
          soft,
        );
      });
    // a roof in waves, like a cloth let fall
    const n = B.lite ? 10 : 22;
    B.put(K.tiles, grid(n + 1, n, false, (r, q) => {
      const [u, v] = [q / n, r / n],
        e = Math.min(1, Math.min(u, 1 - u) * 6);
      return [(u - 0.5) * 11.6, 4.3 + 0.55 * Math.sin(u * TAU * 2 + 0.6) * e + 0.35 * Math.sin(v * 5 + 1) + 0.35 + 0.5 * e, (v - 0.5) * 11.6];
    }), glaze(B, 0), 0, 0, 0, null, { edge: 0, double: true }); // prettier-ignore
    B.put(K.wall, P.box(11.1, 0.7, 11.1), c, 0, 4.55, 0, null, { edge: 0, uv: 4 });
    // two chimneys like bottles somebody blew
    for (const [x, z, s, i] of [
      [-2.4, -3.0, 1.35, 1],
      [-0.4, -4.0, 0.85, 3],
    ]) {
      // prettier-ignore
      B.put(K.tiles, loft([{ y: 4.6, r: 0.62 }, { y: 4.4, r: 0.5 }, { y: 3.4, r: 0.36 }, { y: 2.6, r: 0.5 }, { y: 1.4, r: 1.15 }, { y: 0.4, r: 1.2 }, { y: -0.4, r: 1.0 }], { seg: 18, fold: wavy(5, i, 0.03) }), glaze(B, i), x, 4.7, z, { s }, soft); // prettier-ignore
      B.smoke(x, 4.7 + 4.8 * s, z);
    }
    helmet(B, 3.4, 5.4, -2.8, 0.9, 2);
    // three great drops on the front, that have not fallen yet
    for (let i = 0; i < 3; i++) w.s(K.panes, sculpt(12, 9, (a, b, d) => [a * 0.3 * (1 - b * 0.35), b * 0.42, d * 0.24]), PANES[i + 1], -0.75 + i * 0.75, 3.75 - Math.abs(i - 1) * -0.1, 0.3, null, { edge: 0 }); // prettier-ignore
    perch(B, 4.5, 5.2, 4.6);
    return 11;
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      c = stone(B),
      H = 4.4,
      beams = [];
    floor(B, G, 'furnace', K.pave || K.stone, mix(c, B.L.stone, 0.5), { along: false, uv: 2.4 });
    const w = room(B, Object.assign(plaster(B), { inside: true, hx: 5.2, hz: 5.2, y0: 0, y1: H + 0.45, lights: worksLights, gate: { w: 1.3, h: 2.5, as: 'round' } })); // prettier-ignore
    for (const id of ['s', 'e', 'w'])
      worksLights[id].forEach((q, i) => {
        const f = Object.assign({}, q, { u: q.c }),
          col = PANES[(i + (id === 'e' ? 0 : 3)) % 6],
          way = w[id].world(1, 0)[id === 's' ? 0 : 2] > w[id].world(0, 0)[id === 's' ? 0 : 2] ? 1 : -1;
        // (outline is told the place along the wall; the pane faces in)
        const pts = outline(f).map(([u, y]) => [way > 0 ? u : u, y]);
        w[id](K.stain, paneOf(outline(Object.assign({}, f, { u: 0 })), -0.12), col, q.c, 0, 0, null, flat);
        beams.push({
          pts: pts.map(([u, y]) => w[id].world(u, y, 0.05)),
          c: [col, mix(col, '#fff0c0', 0.4)],
          out: w[id].out,
          half: [5.1, 5.1],
          floor: 0,
        });
      });
    // the roof from below, a cloth in waves
    const n = B.lite ? 8 : 18;
    B.put(K.vault, grid(n + 1, n, false, (r, q) => [(0.5 - q / n) * 10.8, 4.3 + 0.35 * Math.sin((q / n) * TAU * 2 + 0.6) + 0.2 * Math.sin((r / n) * 5 + 1), (r / n - 0.5) * 10.8]), c, 0, 0, 0, null, { edge: 0, double: true }); // prettier-ignore
    // the furnace: a beast of brick with three mouths
    const [fx, fz] = [X(3.5), Z(2.4)];
    B.put(K.stone, loft([{ y: 4.5, r: 0.8 }, { y: 3.4, r: 0.75 }, { y: 2.6, r: 1.2 }, { y: 1.5, r: 1.85 }, { y: 0.4, r: 1.9 }, { y: 0, r: 1.8 }], { seg: 26, fold: wavy(6, 0, 0.02) }), mix('#b0603e', c, 0.35), fx, 0, fz, null, { uv: 1.6, edge: 0 }); // prettier-ignore
    for (const [a, i] of [
      [0, 0],
      [1.15, 1],
      [-1.15, 2],
    ]) {
      // prettier-ignore
      const f = B.face(fx + Math.sin(a) * 1.72, fz + Math.cos(a) * 1.72, a);
      f(K.tiles, raw(new THREE.TorusGeometry(0.44, 0.14, 7, 20)).scale(1.1, 1, 1), glaze(B, i), 0, 1.15, 0.1, null, soft);
      f(K.glow, raw(new THREE.CircleGeometry(0.44, 18)).scale(1.1, 1, 1), '#ff7a2c', 0, 1.15, 0.12, null, flat);
      f(K.glow, raw(new THREE.CircleGeometry(0.28, 16)).scale(1.1, 1, 1), '#ffd070', 0, 1.1, 0.13, null, flat);
      f(K.stone, P.box(1.2, 0.12, 0.4), B.L.stone, 0, 0.62, 0.3, null, soft);
    }
    B.light(fx, 1.3, fz + 2.6);
    // pipes in a rack, each with something on the end of it
    for (let i = 0; i < 4; i++) {
      const x = X(5.3) + i * 0.32;
      stick(B, K.chrome, '#8a8a92', x, 0.05, Z(1.5), x + 0.1, 1.9, Z(1.1), 0.04);
      if (i % 2) B.put(K.glow, P.ball(0.13, 10, 8), ['#ff9a40', '#ffc860'][i >> 1], x, 0.12, Z(1.5), null, flat);
    }
    // what is done: on shelves against the coloured light
    const r = seeded(3),
      shelf = (x0, z0, x1, z1, rows) => {
        for (let j = 0; j < rows; j++) {
          const y = 0.45 + j * 0.62;
          slabOf(B, K.wood, tone(B.L.wood, 1.1), [x0, y - 0.06, z0], [x1, y, z1], soft);
          const long = z1 - z0 > x1 - x0,
            m = Math.floor((long ? z1 - z0 : x1 - x0) / (B.lite ? 0.7 : 0.36));
          for (let i = 0; i < m; i++) {
            const t = (i + 0.5) / m,
              s = 0.75 + r() * 0.4,
              how = Math.floor(r() * 3),
              prof = [[{ y: 0.4, r: 0.05 }, { y: 0.28, r: 0.045 }, { y: 0.2, r: 0.12 }, { y: 0.02, r: 0.13 }, { y: 0, r: 0.1 }], [{ y: 0.36, r: 0.13 }, { y: 0.26, r: 0.07 }, { y: 0.12, r: 0.14 }, { y: 0, r: 0.07 }], [{ y: 0.22, r: 0.15 }, { y: 0.1, r: 0.12 }, { y: 0.02, r: 0.03 }, { y: 0, r: 0.09 }]][how]; // prettier-ignore
            B.put(K.plain, loft(prof, { seg: 10 }), mix(PANES[Math.floor(r() * 6)], '#ffffff', 0.25), long ? (x0 + x1) / 2 : x0 + t * (x1 - x0), y, long ? z0 + t * (z1 - z0) : (z0 + z1) / 2, { s }, { edge: 0, double: true, gloss: 0.7 }); // prettier-ignore
          }
        }
      };
    shelf(X(7.35), Z(2.1), X(7.95), Z(4.9), 2);
    shelf(X(1.05), Z(6.1), X(1.6), Z(7.9), 3);
    // and overhead, on threads, the ones that came out as nothing in particular
    for (let i = 0; i < (B.lite ? 5 : 14); i++) {
      const [x, z] = [X(3.4 + r() * 4.2), Z(4.4 + r() * 3.4)],
        y = 2.6 + r() * 1.1,
        s = 0.12 + r() * 0.12;
      stick(B, K.plain, '#cfc4b0', x, y + s, z, x, 4.3, z, 0.012);
      B.put(
        K.plain,
        sculpt(9, 7, (a, b, d) => [a * s * (1 - b * 0.3), b * s * 1.35, d * s * (1 - b * 0.3)]),
        mix(PANES[i % 6], '#ffffff', 0.15),
        x,
        y,
        z,
        null,
        { edge: 0, gloss: 0.8 },
      );
    }
    lantern(B, X(5.6), 2.7, Z(6.2), 4.3, 1);
    return { beams };
  },
};

/* ---------- the bath of broken tiles ---------- */
const DEEP = [3.05, -1.15]; // the pool: how wide to each side, how deep
const mosaicbath = {
  outside(B) {
    const { K } = B,
      c = stone(B);
    ringSlab(B, K.stone, B.L.stone, 5.66, 4.95, SILL - 0.015, SILL - 0.015, N, { uv: 2 });
    const low = many(B, Object.assign(plaster(B), { n: N, r: 5.2, y0: SILL, y1: 3.0, holes: (i) => (i ? [] : [GATE]) }));
    gate(B, low[0], 2.9);
    low.forEach((put, i) => {
      if (i)
        put(
          K.tiles,
          sculpt(12, 5, (a, b, d) => [a * put.half * 1.08, b * 0.55, Math.max(0, d) * 0.12]),
          glaze(B, i % 2 ? 0 : 3),
          0,
          SILL + 0.35,
          0,
          null,
          soft,
        ); // (waves)
      if (i > 1 && i < N - 1 && i % 2 === 0) eye(B, put, 0, 1.95, 0.34, i);
    });
    // a roof of scales, that rises to a snout: something large asleep, and blowing
    const m = B.lite ? 14 : 28;
    B.put(K.tiles, loft([{ y: 3.6, r: 0.55 }, { y: 3.3, r: 1.3 }, { y: 2.5, r: 3.1 }, { y: 1.3, r: 4.7 }, { y: 0, r: 5.6 }], { seg: m, fold: wavy(9, 0, 0.02) }), glaze(B, 0), 0, 2.95, 0, null, { edge: 0 }); // prettier-ignore
    if (!B.lite)
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 20 - j * 4; i++) {
          // prettier-ignore
          const a = ((i + (j % 2) / 2) / (20 - j * 4)) * TAU,
        [y, r, up] = [[3.5, 5.33, 0.75], [4.35, 4.75, 0.95], [5.15, 3.75, 1.15], [5.8, 2.5, 1.3]][j]; // prettier-ignore
          B.put(
            K.tiles,
            sculpt(9, 5, (p, q, d) => [p * 0.6, d * 0.09, q * 0.42]),
            glaze(B, (i + j) % 3),
            Math.sin(a) * r,
            y,
            Math.cos(a) * r,
            { ry: a, rx: up },
            soft,
          );
        }
    for (const s of [-1, 1]) {
      // two eyes over the door, shut
      B.put(
        K.tiles,
        sculpt(12, 9, (a, b, d) => [a * 0.62, b * 0.55, d * 0.55]),
        glaze(B, 1),
        s * 1.35,
        4.15,
        4.6,
        null,
        soft,
      );
      B.put(
        K.plain,
        raw(new THREE.TorusGeometry(0.42, 0.06, 5, 14, Math.PI)).rotateZ(Math.PI),
        '#3a3040',
        s * 1.35,
        4.2,
        5.1,
        { rx: -0.2 },
        flat,
      );
    }
    B.put(K.plain, raw(new THREE.TorusGeometry(0.6, 0.14, 7, 20)).rotateX(Math.PI / 2), tone(c, 1.05), 0, 6.55, 0, null, soft);
    B.smoke(0, 6.9, 0);
    B.smoke(0.2, 7.2, 0.1);
    perch(B, 3.4, 4.6, 3.2);
    return 8;
  },
  // the pool, and what is at the bottom of it
  deep(B, G) {
    const { K } = B,
      R = DEEP[0],
      deep = DEEP[1];
    B.put(K.tiles, raw(new THREE.CylinderGeometry(R, R, 1.2, 36, 1, true)), glaze(B, 0), 0, deep + 0.6, 0, null, {
      edge: 0,
      double: true,
    });
    disc(B, K.tiles, mix(glaze(B, 0), '#bfe8dc', 0.45), R, deep, 0.04, 36);
    // the fish at the bottom
    const up = deep + 0.03,
      f = (g, col, x, z, ry) => B.put(K.tiles, raw(g), col, x, up, z, { ry: ry || 0 }, { edge: 0.4 });
    const body = [];
    for (let i = 0; i <= 24; i++)
      body.push([Math.cos((i / 24) * TAU) * 1.55, Math.sin((i / 24) * TAU) * 0.82 * (1 - 0.18 * Math.cos((i / 24) * TAU))]);
    const flatShape = (pts) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.03, bevelEnabled: false }).rotateX(-Math.PI / 2); // prettier-ignore
    f(flatShape(body), glaze(B, 1), 0.25, 0, 0.25);
    f(flatShape([[-1.1, 0], [-2.3, 0.85], [-1.95, 0], [-2.3, -0.85]]), glaze(B, 2), 0.25, 0, 0.25); // prettier-ignore
    for (const s of [-1, 1]) f(flatShape([[0.3, s * 0.65], [-0.5, s * 1.35], [-0.35, s * 0.62]].slice()[s > 0 ? 'slice' : 'reverse']()), glaze(B, 2), 0.25, 0, 0.25); // prettier-ignore
    B.put(K.plain, raw(new THREE.CircleGeometry(0.2, 16)).rotateX(-Math.PI / 2), '#fff8ea', 1.25, up + 0.045, -0.55, null, flat);
    B.put(K.plain, raw(new THREE.CircleGeometry(0.1, 12)).rotateX(-Math.PI / 2), '#22202c', 1.28, up + 0.05, -0.55, null, flat);
    for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) B.put(K.plain, raw(new THREE.TorusGeometry(0.26, 0.035, 4, 12, Math.PI)).rotateX(-Math.PI / 2), '#fff4e0', 0.55 - i * 0.5, up + 0.045, j * 0.36 - 0.1 + i * 0.13, { ry: 1.8 }, flat); // prettier-ignore
    // the water: nothing but its light, lying on top
    for (let i = 0; i < (B.lite ? 5 : 16); i++) {
      const a = i * 2.4,
        q = R * 0.9 * Math.sqrt((i + 0.5) / 16);
      B.put(K.plain, raw(new THREE.TorusGeometry(0.2 + (i % 4) * 0.09, 0.012, 3, 18, 2 + (i % 3))).rotateX(-Math.PI / 2).scale(1.4, 1, 1), '#eafaf4', Math.sin(a) * q, -0.16, Math.cos(a) * q, { ry: a }, flat); // prettier-ignore
    }
    G.holes.push({ r: R, y: 0.0 });
  },
  within(B, G) {
    const { K } = B,
      { X, Z } = G,
      c = stone(B),
      R = DEEP[0];
    // the floor stops at the water
    ringSlab(B, K.pave || K.stone, mix(c, '#fff4e0', 0.3), 5.3, R + 0.02, 0, 0.12, 36, { uv: 2.4 });
    B.put(K.tiles, raw(new THREE.TorusGeometry(R + 0.12, 0.17, 7, 44)).rotateX(Math.PI / 2), glaze(B, 2), 0, 0.06, 0, null, soft);
    B.smoke(0.6, -0.1, 0.4);
    B.smoke(-1.1, -0.1, -0.8);
    many(B, Object.assign(plaster(B), { inside: true, n: N, r: 5.05, y0: 0, y1: 2.6, holes: (i) => (i ? [] : [GATE]) })).forEach(
      (put, i) => {
        if (!i) return;
        put(K.tiles, P.box(put.half * 2 + 0.02, 1.15, 0.05), glaze(B, i % 2 ? 0 : 3), 0, 0.58, 0.02, null, { edge: 0 });
        put(
          K.tiles,
          sculpt(12, 5, (a, b, d) => [a * put.half * 1.02, b * 0.3, d * 0.04]),
          glaze(B, i % 2 ? 0 : 3),
          0,
          1.15,
          0.03,
          null,
          { edge: 0 },
        );
        if (i % 3 === 1 && i !== N - 1) put(K.glow, raw(new THREE.CircleGeometry(0.3, 14)).scale(1, 0.78, 1), '#fff0c8', 0, 2.0, 0.02, null, flat), put(K.tiles, raw(new THREE.TorusGeometry(0.32, 0.08, 6, 16)).scale(1, 0.78, 0.6), glaze(B, i), 0, 2.0, 0.03, null, soft); // prettier-ignore
      },
    );
    // the vault stands on legs like the ribs of something, and is full of small round holes of light
    const v = [{ y: 3.5, r: 0.5 }, { y: 3.2, r: 1.25 }, { y: 2.4, r: 3.0 }, { y: 1.2, r: 4.5 }, { y: 0, r: 5.15 }].slice().reverse(); // prettier-ignore
    B.put(K.vault, loft(v, { seg: 30 }), mix(c, '#cfe8dc', 0.35), 0, 2.6, 0, null, { edge: 0, double: true });
    B.put(K.glow, raw(new THREE.CircleGeometry(0.52, 16)).rotateX(Math.PI / 2), '#fffbe8', 0, 6.08, 0, null, flat);
    for (let i = 0; i < 7; i++) {
      const a = ((i + 0.5) / 7) * TAU,
        [s, k] = [Math.sin(a), Math.cos(a)];
      B.put(K.plain, tube([[s * 3.5, 0, k * 3.5, 0.24], [s * 3.55, 1.2, k * 3.55, 0.15], [s * 3.3, 3.2, k * 3.3, 0.14], [s * 2.2, 5.0, k * 2.2, 0.1], [s * 0.6, 6.0, k * 0.6, 0.08]], { seg: 9, smooth: 3 }), tone(c, 1.08), 0, 0, 0, null, soft); // prettier-ignore
      B.put(
        K.tiles,
        loft(
          [
            { y: 0.5, r: 0.24 },
            { y: 0.25, r: 0.34 },
            { y: 0, r: 0.36 },
          ],
          { seg: 10 },
        ),
        glaze(B, i),
        s * 3.5,
        0,
        k * 3.5,
        null,
        soft,
      );
      for (let j = 0; j < 3; j++) {
        const q = a + TAU / 14 + (j - 1) * 0.12,
          [y, r] = [[4.35, 4.1], [5.05, 2.95], [5.65, 1.75]][j]; // prettier-ignore
        B.face(Math.sin(q) * r, Math.cos(q) * r, q + Math.PI)(
          K.glow,
          raw(new THREE.CircleGeometry(0.16 - j * 0.02, 10)),
          '#fff4cc',
          0,
          y,
          0.12,
          { rx: 0.7 + j * 0.25 },
          flat,
        );
      }
    }
    lantern(B, 2.9, 2.6, 2.9, 4.4, 2);
    lantern(B, -2.9, 2.6, -2.9, 4.4, 3);
  },
};

/* ---------- the market under the leaning columns ---------- */
const LEAN = [[3, 2], [5, 2], [3, 4], [5, 4], [3, 6], [5, 6], [3, 8], [5, 8]]; // prettier-ignore
const columnmarket = {
  outside(B, G) {
    const { K } = B,
      { X, Z } = G,
      c = stone(B),
      y1 = 3.8 + SILL,
      [x0, x1, z0, z1] = [X(0.1), X(8.9), Z(0.1), Z(11.9)],
      r = seeded(7);
    // the ground under it, and round it a low bed one cannot step over
    slabOf(B, K.pave || K.stone, mix(c, B.L.stone, 0.45), [X(0.9), SILL - 0.3, Z(0.9)], [X(8.1), SILL, Z(11.9)], {
      uv: 2.4,
      edge: 0,
    });
    const beds = [[x0, z0, x1, Z(0.95)], [x0, Z(0.95), X(0.95), z1], [X(8.05), Z(0.95), x1, z1], [X(0.95), Z(11.05), X(3.8), z1], [X(5.2), Z(11.05), X(8.05), z1]]; // prettier-ignore
    for (const [a, b, p, q] of beds) {
      slabOf(B, K.stone, mix(c, B.L.stone, 0.3), [a, 0, b], [p, SILL + 0.55, q], { uv: 2, edge: 0.5 });
      const long = p - a > q - b,
        n = Math.round((long ? p - a : q - b) / (B.lite ? 1.6 : 0.62));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          x = long ? a + t * (p - a) : (a + p) / 2 + (r() - 0.5) * 0.4,
          z = long ? (b + q) / 2 + (r() - 0.5) * 0.4 : b + t * (q - b),
          s = 0.28 + r() * 0.2;
        B.put(
          K.plain,
          sculpt(7, 5, (u, v, w) => [u * s, v * s * 0.85, w * s]),
          ['#5c8a44', '#6f9f50', '#4c7a40'][i % 3],
          x,
          SILL + 0.7,
          z,
          null,
          { edge: 0, ink: 0.4 },
        );
        if (i % 2) B.put(K.plain, P.blob(0.08), B.C.flowers[i % B.C.flowers.length], x + 0.1, SILL + 0.98, z + 0.1, null, flat);
      }
    }
    // the columns: each leans the way it is pushed, thick below, with broken tile up to the shoulder
    const col = (x, z, dx, dz, i, w) => {
      const [bx, bz] = [x + dx, z + dz],
        k = w || 1;
      B.put(K.wall, tube([[bx, SILL, bz, 0.4 * k], [bx - dx * 0.35, 1.5, bz - dz * 0.35, 0.3 * k], [x, 2.9, z, 0.3 * k], [x - dx * 0.15, 3.5, z - dz * 0.15, 0.55 * k], [x - dx * 0.2, y1 - 0.2, z - dz * 0.2, 1.05 * k]], { seg: B.lite ? 9 : 14, smooth: 3 }), tone(c, 1.04), 0, 0, 0, null, { edge: 0, uv: 2 }); // prettier-ignore
      B.put(K.tiles, tube([[bx * 1.0, SILL, bz, 0.44 * k], [bx - dx * 0.2, SILL + 0.65, bz - dz * 0.2, 0.39 * k], [bx - dx * 0.33, SILL + 1.15, bz - dz * 0.33, 0.35 * k]], { seg: B.lite ? 9 : 14, smooth: 2 }), glaze(B, i), 0, 0, 0, null, { edge: 0 }); // prettier-ignore
    };
    LEAN.forEach(([x, y], i) => col(X(x + 0.5), Z(y + 0.5), 0.1 * Math.sin(i * 2.7), 0.1 * Math.cos(i * 1.7), i));
    // (those on the edge lean in hard)
    const edge = [];
    for (const y of [0.5, 3, 5.5, 8, 11.3]) edge.push([0.55, y, -0.55, 0], [8.45, y, 0.55, 0]);
    for (const x of [3, 6]) edge.push([x, 0.5, 0, -0.5]);
    for (const x of [2.6, 6.4]) edge.push([x, 11.45, 0, 0.4]);
    edge.forEach(([x, y, dx, dz], i) => col(X(x), Z(y), dx * 0.75, dz * 0.75, i + 1, 0.95));
    // ---- the roof: a slab with a hole over the stair, hollowed beneath between the columns
    const holes = [[X(1), Z(2), X(2), Z(7)]]; // prettier-ignore
    const [hx0, hz0, hx1, hz1] = holes[0];
    for (const [a, b, p, q] of [
      [x0, z0, x1, hz0],
      [x0, hz0, hx0, hz1],
      [hx1, hz0, x1, hz1],
      [x0, hz1, x1, z1],
    ]) {
      // prettier-ignore
      slabOf(B, K.pave || K.stone, mix('#e8d8b8', c, 0.5), [a, y1 - 0.06, b], [p, y1, q], { uv: 2.4, edge: 0 });
      slabOf(B, K.wall, c, [a, y1 - 0.34, b], [p, y1 - 0.06, q], { uv: 4, edge: 0 });
    }
    for (const [x, y, i] of [
      [4.5, 3.5, 0],
      [4.5, 5.5, 1],
      [4.5, 7.5, 2],
      [6.9, 3.5, 3],
      [6.9, 5.5, 4],
      [6.9, 7.5, 5],
      [4.5, 10, 1],
      [2.4, 9.6, 3],
      [6.9, 10, 0],
    ]) {
      // prettier-ignore
      // a sun of broken plates in each hollow
      const s = 0.62;
      B.put(
        K.tiles,
        sculpt(16, 7, (a, b, d) => [a * s, Math.min(0, b) * 0.16, d * s]),
        glaze(B, i),
        X(x),
        y1 - 0.33,
        Z(y),
        null,
        soft,
      );
      if (!B.lite) for (let j = 0; j < 9; j++) B.put(K.tiles, sculpt(6, 4, (a, b, d) => [a * 0.07, b * 0.05, d * 0.2]), glaze(B, i + 1), X(x) + Math.sin((j / 9) * TAU) * (s + 0.2), y1 - 0.36, Z(y) + Math.cos((j / 9) * TAU) * (s + 0.2), { ry: (j / 9) * TAU }, flat); // prettier-ignore
    }
    // ---- the long bench: one ribbon of broken plates round three sides and a half, in and out
    const line = [];
    const run = (a, b, p, q, n, nx, nz) => {
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          w = 0.22 * Math.sin(t * TAU * Math.round(Math.hypot(p - a, q - b) / 2.6)) * Math.min(1, 6 * Math.min(t, 1 - t));
        line.push([a + (p - a) * t + nx * w, b + (q - b) * t + nz * w, nx, nz]);
      }
    };
    const m = B.lite ? 14 : 34,
      e = 0.52 * T;
    run(x0 + e, z1 - e, x0 + e, z0 + e, m, 1, 0);
    run(x0 + e, z0 + e, x1 - e, z0 + e, m, 0, 1);
    run(x1 - e, z0 + e, x1 - e, z1 - e, m, -1, 0);
    run(x1 - e, z1 - e, x0 + e, z1 - e, m, 0, -1);
    const sec = [[0.62, 0], [0.62, 0.42], [0.55, 0.47], [0.05, 0.42], [-0.02, 0.5], [-0.16, 0.98], [-0.26, 1.04], [-0.36, 0.96], [-0.3, 0.0]]; // prettier-ignore
    B.put(K.tiles, grid(sec.length, line.length - 1, false, (i, j) => {
      const [x, z, nx, nz] = line[j];
      return [x + nx * (sec[i][0] - 0.1), y1 + sec[i][1], z + nz * (sec[i][0] - 0.1)];
    }), glaze(B, 2), 0, 0, 0, null, { edge: 0, double: true }); // prettier-ignore
    for (let j = 0; j < line.length; j += B.lite ? 6 : 3) {
      const [x, z, nx, nz] = line[j];
      B.put(
        K.tiles,
        sculpt(7, 5, (a, b, d) => [a * (0.16 + Math.abs(nz) * 0.14), b * 0.1, d * (0.16 + Math.abs(nx) * 0.14)]),
        glaze(B, j),
        x - nx * 0.36,
        y1 + 1.02,
        z - nz * 0.36,
        null,
        soft,
      );
    }
    // the edge from the street: a frill, and mouths for the rain
    for (let j = 1; j < line.length; j += B.lite ? 8 : 4) {
      const [x, z, nx, nz] = line[j];
      B.put(
        K.plain,
        sculpt(8, 6, (a, b, d) => [a * 0.3, b * 0.24, d * 0.3]),
        tone(c, 1.05),
        x - nx * 0.62,
        y1 - 0.3,
        z - nz * 0.62,
        null,
        soft,
      );
    }
    // ---- a rail about the stair, and the stair
    for (const [a, b, p, q] of [
      [hx1 + 0.06, hz0, hx1 + 0.06, hz1],
      [hx0, hz1 + 0.06, hx1 + 0.06, hz1 + 0.06],
    ]) {
      // prettier-ignore
      const n = Math.round(Math.hypot(p - a, q - b) / 0.45);
      for (let i = 0; i <= n; i++) B.put(K.plain, tube([[0, 0, 0, 0.03], [0.05 * Math.sin(i * 2), 0.5, 0.05 * Math.cos(i * 2), 0.03], [0, 1.0, 0, 0.03]], { seg: 5, smooth: 2 }), iron(B), a + ((p - a) * i) / n, y1, b + ((q - b) * i) / n, null, flat); // prettier-ignore
      stick(B, K.plain, iron(B), a, y1 + 1.0, b, p, y1 + 1.0, q, 0.07);
    }
    flights(B, G, K.stone, mix(c, B.L.stone, 0.3), SILL);
    slabOf(B, K.wall, c, [X(1.98), SILL, Z(2.2)], [X(2.1), 1.9, Z(5.6)], { uv: 4, edge: 0 });
    // ---- the stalls: oranges, and other round things, in baskets under a cloth
    for (const [y, i] of [
      [4, 0],
      [7, 1],
    ]) {
      // prettier-ignore
      const [a, p, b, q] = [X(7.08), X(7.95), Z(y + 0.05), Z(y + 1.95)];
      slabOf(B, K.wood, tone(B.L.wood, 1.1), [a, SILL + 0.62, b], [p, SILL + 0.72, q], soft);
      for (const u of [b + 0.1, q - 0.1]) for (const v of [a + 0.1, p - 0.1]) B.put(K.wood, P.box(0.1, 0.62, 0.1), B.L.wood, v, SILL + 0.31, u, null, flat); // prettier-ignore
      for (let j = 0; j < 3; j++) {
        const z = b + ((j + 0.5) * (q - b)) / 3,
          hue = [['#f0962e', '#e8c03a', '#c8402e'], ['#7aa83a', '#f0962e', '#8a4a8a']][i][j]; // prettier-ignore
        B.put(
          K.plain,
          loft(
            [
              { y: 0.26, r: 0.36 },
              { y: 0.1, r: 0.32 },
              { y: 0, r: 0.24 },
            ],
            { seg: 12, bottom: true },
          ),
          '#c8a060',
          (a + p) / 2,
          SILL + 0.72,
          z,
          null,
          soft,
        );
        for (let o = 0; o < (B.lite ? 4 : 13); o++) {
          const u = o * 2.4,
            d = 0.27 * Math.sqrt((o + 0.4) / 13);
          B.put(
            K.plain,
            P.ball(0.095, 8, 6),
            o % 4 ? hue : tone(hue, 1.12),
            (a + p) / 2 + Math.sin(u) * d,
            SILL + 1.0 + (0.27 - d) * 0.6,
            z + Math.cos(u) * d,
            null,
            flat,
          );
        }
      }
      B.put(K.cloth, grid(5, 8, false, (s, t) => [a - 0.5 + (s / 4) * (p - a + 0.5), 2.3 + SILL - 0.18 * Math.sin((s / 4) * Math.PI) + (s / 4) * 0.35 + 0.04 * Math.sin(t * 1.6), b - 0.2 + (t / 8) * (q - b + 0.4)]), i ? glaze(B, 1) : B.C.cloth[0], 0, 0, 0, null, { edge: 0, double: true }); // prettier-ignore
      for (const u of [b - 0.15, q + 0.15]) stick(B, K.wood, B.L.wood, a - 0.45, SILL, u, a - 0.45, 2.3 + SILL, u, 0.07);
    }
    crown(B, X(4.5), y1, Z(6), 1.6, 1.4);
    return y1 + 1.5;
  },
};
export { columnmarket, glassworks, modelhouse, mosaicbath };
