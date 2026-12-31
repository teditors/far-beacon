/* The curve-builders' cathedral (commission 17): a wood of stone columns that branch and hold up a roof of leaves, light in every colour through broken glass, a
   gallery among the branches, a winding stair, and a roof one walks among the towers. The window at the far end has no glass in it yet. The plan is content/halls.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { grid, loft, sculpt, tube } from '../../shape.js';
import { mix, tone } from '../colour.js';
import { comb } from '../broken.js';
import { glaze, iron, scaffold, stone } from '../curves.js';
import { stick } from '../stick.js';
import { edges, paneOf, outline, prism, SILL, slabBox, slabs, soft, stairs, wallOf } from './kit.js';

const TAU = Math.PI * 2;
const flat = { edge: 0, ink: 0 };
const BAYS = [5, 8, 11, 14]; // the middles of the bays, down the plan
const COLS = [4, 10];
const ROWS = [3, 6, 9, 12, 15];
const TOP = 14.2; // the foot of the vault
// cold where the sun comes in of a morning, warm where it does of an evening, and every bay a little further on
const GLASS = {
  w: [['#2a7fb8', '#8fe0d8'], ['#1f9a8c', '#a8e8a0'], ['#2f8f58', '#d8ec8a'], ['#3a6ec0', '#7ad0e8']], // prettier-ignore
  e: [['#c8402c', '#ffb45a'], ['#d8702a', '#ffe08a'], ['#b02f4c', '#ff9a6a'], ['#d89a2a', '#fff0a8']], // prettier-ignore
};
/* Openings, for the outside and the inside alike: side ('e', 'w' or 'n', 's'), at (tiles along the plan), y (their foot), w, h, as; clear: no glass; c: colours */
function windows() {
  const out = [];
  for (const side of ['e', 'w'])
    BAYS.forEach((at, i) => {
      if (!(side === 'w' && at > 13) && !(side === 'e' && at === 8))
        out.push({ side, at, y: 1.5, w: 1.35, h: 2.7, as: 'eye', c: GLASS[side][(i + 1) % 4] });
      out.push({ side, at, y: 7.0, w: 2.1, h: 5.6, as: 'eye', c: GLASS[side][i] });
    });
  out.push({ side: 's', at: 7.5, y: 7.5, w: 4.4, h: 4.4, as: 'circle', c: ['#d8455a', '#ffd070'], rose: 1 });
  out.push({ side: 'n', at: 7.5, y: 1.3, w: 4.6, h: 10.6, as: 'round', tall: 1.5, clear: 1 });
  return out;
}
const petals = (B) => (B.lite ? 6 : 11);

/* ---------- inside ---------- */
function within(B, G) {
  const { K } = B,
    c = mix(stone(B), '#fff4e0', 0.4),
    L0 = G.floors[0],
    L1 = G.floors[1],
    E = 0.86, // the face of the walls, in tiles from the outside
    xw = G.X(E),
    xe = G.X(G.w - E),
    zn = G.Z(E),
    zs = G.Z(G.d - E),
    wins = windows(),
    beams = [];
  K.wall.cur = 'plaster:1';
  // the floor, pale stone, and the way through it in broken tile: a line that winds and comes back
  slabs(G, L0, slabBox(B, G, K.pave, mix(B.L.stone, '#f2e2c4', 0.62)), { t: 0.12 });
  river(B, G);
  // the walls
  const holes = (side, u) => wins.filter((q) => q.side === side).map((q) => Object.assign({}, q, { u: u(q.at) }));
  const face = (a, b, side, u, more, t) => {
    const hs = holes(side, u),
      put = wallOf(B, K.wall, c, a, b, 0, TOP + 1.4, hs.concat(more || []), { t: t || 0.62 });
    for (const q of hs) glaze1(B, G, put, q, side, beams);
    return put;
  };
  const west = face([xw, zs], [xw, zn], 'w', (at) => zs - G.Z(at)),
    north = face([xw, zn], [xe, zn], 'n', (at) => G.X(at) - xw),
    east = face([xe, zn], [xe, zs], 'e', (at) => G.Z(at) - zn),
    south = face(
      [xe, zs],
      [xw, zs],
      's',
      (at) => xe - G.X(at),
      [{ u: xe - G.X(7.5), y: 0, w: 1.3, h: 2.5, as: 'round', tall: 1.3 }],
      1.15,
    );
  // ribs up the walls between the windows, that bend over into the vault
  for (const [put, s] of [[west, -1], [east, 1]]) // prettier-ignore
    for (const at of [1.4, ...ROWS.map((r) => r + 0.5), 18]) {
      const u = s < 0 ? zs - G.Z(at) : G.Z(at) - zn;
      if (s < 0 && at > 15.6) continue; // (the stair is there)
      put(K.plain, tube([[u, 0, 0.02, 0.36], [u + 0.05, 2.4, 0, 0.2], [u - 0.06, 6, 0, 0.17], [u, 11, 0.08, 0.2], [u, 14.3, 0.7, 0.32]], { seg: 7, smooth: 3 }), c, 0, 0, 0, null, soft); // prettier-ignore
    }
  // broken tile up to the knee, its edge a wave
  for (const put of [west, east, south])
    for (const [a, b] of put === south ? [[0, xe - G.X(7.5) - 0.9], [xe - G.X(7.5) + 0.9, put.len]] : [[put === west ? 5.6 : 0, put.len]]) // prettier-ignore
      put(K.tiles, raw(grid(2, Math.max(4, Math.round((b - a) / 0.6)), false, (r, i, n = Math.max(4, Math.round((b - a) / 0.6))) => [a + ((b - a) * i) / n, r ? 0 : 0.8 + 0.2 * Math.sin(i * 0.9), 0.03])), glaze(B, put === east ? 0 : 2), 0, 0, 0, null, soft); // prettier-ignore
  // ...and the bare bones of the window that is not finished
  const bw = 4.6,
    uc = G.X(7.5) - xw;
  for (const [x0, x1] of [[-0.24, -0.1], [0.02, 0.05], [0.26, 0.12]]) // prettier-ignore
    north(K.plain, tube([[uc + x0 * bw, 1.2, -0.35, 0.16], [uc + x0 * bw * 1.1, 5, -0.35, 0.1], [uc + x1 * bw, 11.4, -0.35, 0.13]], { seg: 6, smooth: 3 }), c, 0, 0, 0, null, soft); // prettier-ignore
  for (const [y, w, d] of [[3.6, 0.5, 0.3], [8.2, 0.48, -0.35]]) north(K.plain, tube([[uc - w * bw, y, -0.35, 0.12], [uc, y + d, -0.35, 0.08], [uc + w * bw, y + 0.2, -0.35, 0.12]], { seg: 6, smooth: 3 }), c, 0, 0, 0, null, soft); // prettier-ignore
  // the trees
  for (const r of ROWS) for (const q of COLS) tree(B, G.X(q + 0.5), G.Z(r + 0.5), q + r, c);
  vault(B, G, c);
  // the gallery: a floor among the branches, its edge a wave, iron like weed along it
  const [t, u] = [tone(c, 1.0), mix(B.L.wood, '#b98a52', 0.5)];
  slabs(G, L1, slabBox(B, G, K.wood, u, { along: true, uv: 1.4 }), { t: 0.12 });
  slabs(G, L1, (x0, y0, x1, y1, y) => slabBox(B, G, K.plain, tone(c, 1.06), {})(x0, y0, x1, y1, y - 0.12, 0.2), { t: 0.12 });
  edges(G, L1, (run, len) => (lip(B, run, len, L1.y, t), rail(B, run, len, L1.y)));
  // the stair is walled off, with a mouth at each floor; what is within is the shaft's
  const mouthsN = [0, L1.y].map((y) => mouth(G.X(4.54) - G.X(3.5), y));
  wallOf(B, K.wall, c, [G.X(4.54), G.Z(16.46)], [G.X(0.8), G.Z(16.46)], 0, TOP + 0.4, mouthsN, { t: 0.62 });
  wallOf(B, K.wall, c, [G.X(4.54), G.Z(20.2)], [G.X(4.54), G.Z(16.46)], 0, TOP + 0.4, [mouth(G.Z(20.2) - G.Z(17.5), L1.y)], {
    t: 0.62,
  });
  // a room with a window into the church, where the master hangs his chains
  wallOf(
    B,
    K.wall,
    c,
    [G.X(10.55), G.Z(15.5)],
    [G.X(10.55), G.Z(19.1)],
    0,
    L1.y - 0.2,
    [{ u: 2.3, y: 0.9, w: 2.2, h: 2.5, as: 'eye' }],
    { t: 0.5, back: true },
  );
  wallOf(B, K.wall, c, [G.X(14.2), G.Z(19.05)], [G.X(10.5), G.Z(19.05)], 0, L1.y - 0.2, [], {});
  chains(B, G.X(12.5), G.Z(17.5), L1.y - 0.35);
  model(B, G.X(7.5), G.Z(1.5), c);
  organ(B, G.X(8.5), L1.y, G.Z(18.5));
  // lamps like drops, on the trees
  for (const r of ROWS)
    for (const q of COLS) {
      const s = q < 7 ? 1 : -1,
        x = G.X(q + 0.5) + s * 0.95,
        z = G.Z(r + 0.5);
      B.put(K.plain, tube([[-s * 0.6, 3.5, 0, 0.05], [-s * 0.2, 3.85, 0, 0.04], [0, 3.6, 0, 0.03]], { seg: 5, smooth: 2 }), iron(B), x, 0, z, null, flat); // prettier-ignore
      B.put(K.glow, sculpt(9, 7, (a, b, d) => [a * 0.17 * (1 - b * 0.35), b * 0.27, d * 0.17 * (1 - b * 0.35)]), B.C.light, x, 3.35, z, null, flat); // prettier-ignore
      B.light(x, 3.35, z);
    }
  return { beams };
}
// the glass in an opening, and what it throws on the floor
function glaze1(B, G, put, q, side, beams) {
  const { K } = B,
    pts = outline(q, q.rose ? 14 : 9);
  // a lip round it
  const rim = pts.concat([pts[0]]).map(([u, y], i) => [u, y, 0.02, 0.13 + 0.03 * Math.sin(i * 1.9)]);
  put(K.plain, tube(rim, { seg: 6 }), tone(stone(B), 1.02), 0, 0, 0, null, soft);
  if (q.clear) return;
  const lo = q.y,
    ca = new THREE.Color(q.c[0]),
    cb = new THREE.Color(q.c[1]),
    g = paneOf(pts, 0),
    p = g.attributes.position,
    col = [];
  for (let i = 0; i < p.count; i++) {
    const k = (p.getY(i) - lo) / q.h,
      e = ca.clone().lerp(cb, q.rose ? Math.min(1, Math.hypot(p.getX(i) - q.u, p.getY(i) - lo - q.h / 2) / (q.w / 2)) : k);
    col.push(e.r, e.g, e.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  put(K.stain, g, '#ffffff', 0, 0, -0.42, null, { edge: 0, ink: 0, own: true });
  if (q.rose) {
    // petals of other glass, and stone between them
    const n = petals(B);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        s = q.w * 0.5;
      put(K.stain, raw(new THREE.CircleGeometry(0.5, 9)).scale(s * 0.62, s * 0.3, 1), ['#ffb43c', '#e8404a', '#3f8fd0', '#58b06a'][i % 4], q.u + Math.cos(a) * s * 0.6, lo + q.h / 2 + Math.sin(a) * s * 0.6, -0.38, { rz: a }, flat); // prettier-ignore
      put(K.plain, tube([[0, 0, 0, 0.05], [s * 0.5, 0.1, 0, 0.04], [s, 0, 0, 0.09]], { seg: 5, smooth: 2 }), tone(stone(B), 1.02), q.u, lo + q.h / 2, -0.3, { rz: a + TAU / n / 2 }, soft); // prettier-ignore
    }
  } else put(K.plain, tube([[q.u, lo + 0.05, -0.36, 0.1], [q.u + 0.08, lo + q.h / 2, -0.36, 0.045], [q.u, lo + q.h - 0.05, -0.36, 0.1]], { seg: 6, smooth: 3 }), tone(stone(B), 1.02), 0, 0, 0, null, soft); // prettier-ignore
  beams.push({
    pts: pts.filter((_, i) => i % 2 === 0).map(([u, y]) => put.world(u, y, -0.2)),
    c: q.c,
    out: put.out,
    half: [G.X(G.w - 1), G.Z(G.d - 1)],
    floor: 0,
  });
}
/* A column like a tree: a trunk whose flutes turn one way and the other, a knot, and branches that go up into the leaves */
function tree(B, x, z, i, c) {
  const { K } = B,
    k = [6, 8, 7][i % 3],
    trunk = ['#e6d2b4', '#cfc0b4', '#dcc0a0'][i % 3],
    col = mix(c, trunk, 0.6);
  B.put(
    K.plain,
    loft(
      [7.2, 6.2, 5, 3.6, 2.2, 1, 0.35, 0].map((y, j) => ({ y, r: [0.4, 0.33, 0.35, 0.38, 0.42, 0.46, 0.56, 0.74][j] })),
      { seg: 16, fold: (a, t) => 1 + 0.07 * Math.sin(a * k + t * 7) + 0.05 * Math.sin(a * k - t * 9) },
    ),
    col,
    x,
    0,
    z,
    null,
    soft,
  );
  B.put(
    K.plain,
    sculpt(12, 8, (a, b, d) => [a * 0.62, b * 0.85, d * 0.62]),
    tone(col, 1.06),
    x,
    7.6,
    z,
    null,
    soft,
  );
  const n = B.lite ? 4 : 6;
  for (let j = 0; j < n; j++) {
    const a = (j / n) * TAU + i * 0.7,
      R = 1.15 + 0.5 * ((j * 3 + i) % 3) * 0.5,
      bx = Math.sin(a),
      bz = Math.cos(a);
    B.put(K.plain, tube([[bx * 0.2, 7.7, bz * 0.2, 0.3], [bx * 0.5, 10, bz * 0.5, 0.2], [bx * R, 12.6, bz * R, 0.17], [bx * R * 1.35, 14.1, bz * R * 1.35, 0.3]], { seg: 6, smooth: 2 }), col, x, 0, z, null, soft); // prettier-ignore
    if (B.lite) continue;
    B.put(K.plain, tube([[bx * 0.75, 11.2, bz * 0.75, 0.13], [bx * 0.7 + bz * 0.8, 13, bz * 0.7 - bx * 0.8, 0.1], [bx * 0.6 + bz * 1.2, 14.2, bz * 0.6 - bx * 1.2, 0.16]], { seg: 5, smooth: 1 }), col, x, 0, z, null, soft); // prettier-ignore
  }
}
/* The vault: leaves of stone, drawn down to where the branches come up, and between them stars of gold that let the day in */
function vault(B, G, c) {
  const { K } = B,
    nx = B.lite ? 20 : 34,
    nz = B.lite ? 28 : 48,
    x0 = G.X(0.8),
    x1 = G.X(G.w - 0.8),
    z0 = G.Z(0.8),
    z1 = G.Z(G.d - 0.8),
    heads = [];
  for (const r of ROWS) for (const q of COLS) heads.push([G.X(q + 0.5), G.Z(r + 0.5)]);
  const y = (x, z) => {
    let d = 9;
    for (const [a, b] of heads) d = Math.min(d, Math.hypot(x - a, z - b));
    return (
      TOP +
      0.55 -
      1.0 * Math.exp((-d * d) / 1.9) +
      0.28 * Math.abs(Math.sin(d * 2.3)) +
      0.12 * Math.sin(x * 2.6) * Math.sin(z * 2.2)
    );
  };
  B.put(K.vault, raw(grid(nz + 1, nx, false, (r, i) => {
    const x = x1 + ((x0 - x1) * i) / nx,
      z = z0 + ((z1 - z0) * r) / nz;
    return [x, y(x, z), z];
  })), mix(c, '#fff6e2', 0.4), 0, 0, 0, null, flat); // prettier-ignore
  // leaves of stone round the head of every branching, two rings of them, each one hanging a little
  const leaf = (len, wide) => raw(grid(4, 4, false, (r, i) => {
    const t = r / 3,
      u = (i / 4) * 2 - 1,
      w = wide * Math.sin(Math.PI * (0.12 + 0.88 * t) ** 0.8) + 0.01;
    return [-u * w, 0.16 * Math.abs(u) - 0.24 * Math.sin(t * Math.PI) - 0.1 * t, len * (0.25 + t)];
  })); // prettier-ignore
  heads.forEach(([hx, hz], h) => {
    for (const [m, len, wide, up, tint] of B.lite ? [[8, 0.95, 0.42, 0.1, 0.97]] : [[13, 1.15, 0.36, 0.2, 0.94], [9, 0.75, 0.34, -0.02, 1.04]]) // prettier-ignore
      for (let i = 0; i < m; i++) B.put(K.vault, leaf(len, wide), tone(mix(c, i % 3 ? '#fff3d8' : '#f2dca8', 0.5), tint), hx, TOP + up, hz, { ry: (i / m) * TAU + h }, flat); // prettier-ignore
  });
  const n = B.lite ? 7 : 12;
  for (const at of [2, ...BAYS, 17])
    for (const [q, s] of [
      [7.5, 1],
      [2.4, 0.62],
      [12.6, 0.62],
    ]) {
      // prettier-ignore
      if (at === 17 && q < 7) continue;
      const x = G.X(q),
        z = G.Z(at);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          p = [[-0.12, 0.35], [0, 1.15], [0.12, 0.35]].map(([u, v]) => [Math.sin(a) * v * s + Math.cos(a) * u * s * 1.6, Math.cos(a) * v * s - Math.sin(a) * u * s * 1.6]); // prettier-ignore
        const g = new THREE.BufferGeometry();
        g.setAttribute(
          'position',
          new THREE.Float32BufferAttribute([p[0][0], 0, p[0][1], p[1][0], 0, p[1][1], p[2][0], 0, p[2][1]], 3),
        );
        g.computeVertexNormals();
        B.put(K.tiles, raw(g), '#e8b43c', x, TOP + 0.3, z, null, flat);
      }
      B.put(K.stain, raw(new THREE.CircleGeometry(0.42 * s, 14)).rotateX(Math.PI / 2), '#fff2c0', x, TOP + 0.28, z, null, flat);
    }
}
// the edge of the gallery: a lip that goes in and out
function lip(B, [x0, z0, x1, z1], len, y, c) {
  const n = Math.max(3, Math.round(len / 0.8)),
    nx = -(z1 - z0) / len,
    nz = (x1 - x0) / len;
  B.put(B.K.plain, tube(Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      o = 0.04 + 0.05 * Math.sin(i * 1.7);
    return [x0 + (x1 - x0) * t - nx * o, y - 0.15, z0 + (z1 - z0) * t - nz * o, 0.24];
  }), { seg: 7 }), c, 0, 0, 0, null, soft); // prettier-ignore
}
// iron that grew under the sea, to lean on
function rail(B, [x0, z0, x1, z1], len, y) {
  const c = iron(B),
    put = B.face((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)),
    n = Math.max(2, Math.round(len / 1.1)),
    pts = [];
  for (let i = 0; i <= n * 2; i++)
    pts.push([-len / 2 + (i / (n * 2)) * len, 1.02 + 0.07 * Math.sin(i * 1.4), 0.03 * Math.sin(i * 2.1), 0.034]);
  put(B.K.plain, tube(pts, { seg: 6, smooth: 1 }), tone(c, 1.15), 0, y, 0, null, flat);
  for (let i = 0; i < n * (B.lite ? 1 : 2); i++) {
    const u = -len / 2 + ((i + 0.5) / (n * (B.lite ? 1 : 2))) * len,
      s = i % 2 ? 1 : -1;
    put(B.K.plain, tube([[u, 1.03, 0, 0.018], [u + s * 0.2, 0.66, 0.07, 0.022], [u - s * 0.16, 0.3, 0.03, 0.018], [u, 0, 0, 0.032]], { seg: 5, smooth: 1 }), c, 0, y, 0, null, flat); // prettier-ignore
  }
}
// a river of broken tile down the middle of the floor, that turns round itself before the end
function river(B, G) {
  const { K } = B,
    n = B.lite ? 40 : 90,
    pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (t < 0.62) pts.push([0.55 * Math.sin(t * 17), 11.2 - t * 18.2, 0.34 + 0.1 * Math.sin(t * 23)]);
    else {
      const a = (t - 0.62) * 27,
        r = 2.3 * (1 - (t - 0.62) / 0.42);
      pts.push([
        Math.sin(a) * r * 0.95 - 0.5 * Math.sin((1 - t) * 1),
        -2.2 - 0.1 - Math.cos(a) * r + 2.3,
        0.32 * (1 - (t - 0.62) * 1.6),
      ]);
    }
  }
  for (const [w, c, y] of [[1.35, glaze(B, 2), 0.012], [0.8, glaze(B, 0), 0.02]]) // prettier-ignore
    B.put(K.tiles, raw(grid(pts.length, 1, false, (r, i) => {
      const a = pts[Math.max(0, r - 1)],
        b = pts[Math.min(pts.length - 1, r + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        s = (i ? 1 : -1) * pts[r][2] * w;
      return [pts[r][0] - ((b[1] - a[1]) / l) * s, y, pts[r][1] + ((b[0] - a[0]) / l) * s];
    })), c, 0, 0, 0, null, flat); // prettier-ignore
}
const mouth = (u, y) => ({ u, y, w: 1.08, h: 2.35, as: 'round', tall: 1.4 });
/* The winding stair within its walls, with a mouth at each floor and eyes to the open air */
function shaft(B, G) {
  const { K } = B,
    c = mix(stone(B), '#fff4e0', 0.4),
    top = G.at('roof').y,
    y1 = G.at('gallery').y,
    y2 = G.at('stair').y,
    X = G.X,
    Z = G.Z,
    step = tone(c, 0.96);
  // within
  const a = 0.96,
    b = 4.06,
    n = 16.94,
    s = 20.04,
    eye = (u, y) => ({ u, y, w: 0.95, h: 1.5, as: 'eye' });
  // (each goes so that its face looks in)
  K.wall.cur = 'plaster:1';
  wallOf(B, K.wall, c, [X(a), Z(n)], [X(b), Z(n)], 0, top + 3, [mouth(X(3.5) - X(a), 0), mouth(X(3.5) - X(a), y1)], { t: 0.05 });
  wallOf(B, K.wall, c, [X(b), Z(n)], [X(b), Z(s)], 0, top + 3, [mouth(Z(17.5) - Z(n), y1), mouth(Z(17.5) - Z(n), top)], {
    t: 0.05,
  });
  wallOf(B, K.wall, c, [X(b), Z(s)], [X(a), Z(s)], 0, top + 3, [eye(2, y1 + 3.2), eye(2, y2 + 3.3)], { t: 0.7 });
  wallOf(B, K.wall, c, [X(a), Z(s)], [X(a), Z(n)], 0, top + 3, [eye(2, y1 + 4.9), eye(2, y2 + 5.0)], { t: 0.7 });
  for (const L of G.list) {
    if (!L.stair) continue;
    stairs(G, L, (pts, y, i) =>
      B.put(i % 2 ? K.stone : K.plain, prism(pts, y - 0.3, y), i % 2 ? mix(B.L.stone, c, 0.6) : step, 0, 0, 0, null, soft),
    );
  }
  // the landings, and the post it all winds about, in broken tile
  for (const y of [y1, y2, top])
    B.put(K.tiles, P.box(G.T, 0.3, G.T), glaze(B, Math.round(y)), X(3.5), y - 0.15, Z(17.5), null, soft);
  B.put(K.tiles, loft([{ y: top + 1.1, r: 0.1 }, { y: top + 0.9, r: 0.3 }, { y: top + 0.6, r: 0.62 }, { y: 0, r: 0.62 }], { seg: 12, top: true, fold: (p, t) => 1 + 0.05 * Math.sin(p * 3 + t * 60) }), glaze(B, 1), X(2.5), 0, Z(18.5), null, soft); // prettier-ignore
  for (const y of [2.6, y1 + 3.4, y2 + 3.4]) {
    B.put(
      K.glow,
      sculpt(8, 6, (p, q, r) => [p * 0.14, q * 0.22, r * 0.14]),
      B.C.light,
      X(1.15),
      y,
      Z(17.2),
      null,
      flat,
    );
    B.light(X(1.25), y, Z(17.3));
  }
}
/* The master's chains: the church upside down, in strings with little weights on them, and a glass on the floor under it to see it the right way up in */
function chains(B, x, z, top) {
  const { K } = B,
    n = B.lite ? 5 : 9;
  B.put(K.wood, raw(new THREE.TorusGeometry(1.35, 0.05, 5, 22)).rotateX(Math.PI / 2), B.L.wood, x, top - 0.25, z, null, soft);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI,
      deep = 1.5 + 1.1 * Math.abs(Math.sin(i * 1.9 + 0.4)),
      pts = [];
    for (let j = 0; j <= 10; j++) {
      const t = j / 5 - 1;
      pts.push([Math.sin(a) * t * 1.33, top - 0.25 - deep * (1 - Math.abs(t) ** 2.6), Math.cos(a) * t * 1.33]);
    }
    for (let j = 0; j < 10; j++)
      stick(
        B,
        K.plain,
        '#6a5a4a',
        x + pts[j][0],
        pts[j][1],
        z + pts[j][2],
        x + pts[j + 1][0],
        pts[j + 1][1],
        z + pts[j + 1][2],
        0.022,
      );
    if (!B.lite) for (let j = 1; j < 10; j += 2) B.put(K.plain, sculpt(5, 4, (p, q, r) => [p * 0.05, q * 0.08, r * 0.05]), glaze(B, i + j), x + pts[j][0], pts[j][1] - 0.1, z + pts[j][2], null, flat); // prettier-ignore
  }
  B.put(K.chrome, raw(new THREE.CircleGeometry(1.0, 24)).rotateX(-Math.PI / 2), '#cfe4ee', x, 0.02, z, null, flat);
  B.put(K.tiles, raw(new THREE.TorusGeometry(1.05, 0.08, 6, 24)).rotateX(Math.PI / 2), glaze(B, 0), x, 0.04, z, null, soft);
}
// what it will be when it is done, as high as a man, on a block of stone
function model(B, x, z, c) {
  const { K } = B;
  B.put(
    K.stone,
    loft(
      [
        { y: 0.8, r: 0.85 },
        { y: 0.6, r: 0.75 },
        { y: 0, r: 0.95 },
      ],
      { seg: 12, top: true },
    ),
    B.L.stone,
    x,
    0,
    z,
    null,
    soft,
  );
  B.put(K.wood, P.box(1.3, 0.05, 1.0), B.L.wood, x, 0.83, z, null, soft);
  for (const [u, v, h, r] of [[-0.42, 0.3, 0.75, 0.1], [0.42, 0.3, 0.8, 0.1], [0, 0, 1.45, 0.16], [-0.4, -0.3, 0.7, 0.1], [0.4, -0.3, 0.9, 0.11], [0.2, 0.32, 0.5, 0.07], [-0.2, 0.32, 0.55, 0.07]]) // prettier-ignore
    B.put(K.plain, loft([{ y: h, r: 0.01 }, { y: h * 0.75, r: r * 0.6 }, { y: h * 0.3, r: r * 0.95 }, { y: 0, r }], { seg: 7 }), mix(c, '#ffffff', 0.4), x + u, 0.86, z + v, null, flat); // prettier-ignore
  B.put(K.plain, P.box(1.05, 0.34, 0.8), mix(c, '#ffffff', 0.4), x, 1.02, z, null, soft);
}
// pipes like something from the sea floor, over the door
function organ(B, x, y, z) {
  const { K } = B,
    n = B.lite ? 7 : 13;
  B.put(K.wood, loft([{ y: 1.25, rx: 1.0, rz: 0.5, n: 4 }, { y: 0.9, rx: 0.95, rz: 0.45, n: 4 }, { y: 0, rx: 1.0, rz: 0.52, n: 4 }], { seg: 14, top: true }), B.C.door, x, y, z, null, soft); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1,
      h = 3.4 - 1.7 * Math.abs(u) + 0.35 * Math.sin(i * 2.3),
      r = 0.075 + 0.03 * Math.sin(i * 1.7);
    B.put(K.chrome, loft([{ y: h, r: r * 1.7 }, { y: h * 0.86, r }, { y: 0.3, r: r * 0.9 }, { y: 0, r: r * 0.35 }], { seg: 8 }), i % 2 ? '#d8b45a' : '#c8d0d4', x + u * 0.9, y + 1.2, z + 0.28 - 0.2 * Math.abs(u), null, flat); // prettier-ignore
  }
}

/* ---------- outside ---------- */
const N = 12; // how square the body is
const ripple = (a, k, p) => 1 + 0.012 * Math.sin(a * k + p) + 0.006 * Math.sin(a * k * 2.3 + p * 1.7);
function outside(B, G) {
  const { K, w, d } = B,
    c = stone(B),
    roof = G.at('roof').y + SILL;
  B.mass({ y: 0, w, h: B.H0, d, ground: true, bare: true, great: true });
  B.skin.edge(B, { w, d, y: B.H0 });
  // the walls, in three storeys that swell and draw in
  K.wall.cur = 'plaster:1';
  const ring = (y, q, e) => ({ y, rx: (w / 2) * q + (e || 0), rz: (d / 2) * q + (e || 0), n: N }),
    band = (y0, y1, p) => B.put(K.wall, loft([ring(y1, 1.0, 0.06), ring(y0 + (y1 - y0) * 0.7, 1.0, 0.14), ring(y0 + (y1 - y0) * 0.35, 1, 0.08), ring(y0, 1.0, -0.06)], { seg: 64, exact: true, fold: (a) => ripple(a, 14, p) }), c, 0, 0, 0, null, { uv: 4, edge: 0 }); // prettier-ignore
  band(B.H0, 6.4, 1);
  band(6.4, 13.4, 2.1);
  band(13.4, roof - 0.3, 3.3);
  for (const [y, e] of [[6.4, 0.24], [13.4, 0.3], [roof - 0.3, 0.42]]) B.put(K.plain, loft([ring(y + 0.2, 1, e * 0.6), ring(y + 0.08, 1, e), ring(y - 0.12, 1, e), ring(y - 0.25, 1, 0)], { seg: 64, exact: true, fold: (a) => ripple(a, 14, y) }), tone(c, 1.05), 0, 0, 0, null, soft); // prettier-ignore
  // where the light goes in
  for (const q of windows()) {
    const s = { e: Math.PI / 2, w: -Math.PI / 2, s: 0, n: Math.PI }[q.side],
      x = q.side === 'e' ? w / 2 : q.side === 'w' ? -w / 2 : G.X(q.at),
      z = q.side === 's' ? d / 2 : q.side === 'n' ? -d / 2 : G.Z(q.at),
      put = B.face(x, z, s),
      y = q.y + SILL;
    if (q.rose) rose(B, put, y + q.h / 2, q.w);
    else if (q.clear) {
      // no glass: what is dark within shows through its bones
      const pts = outline(Object.assign({}, q, { u: 0, y }));
      put(K.plain, paneOf(pts, 0.24), '#4a4658', 0, 0, 0, null, flat);
      put(
        K.plain,
        tube(
          pts.concat([pts[0]]).map(([a, b]) => [a, b, 0.24, 0.28]),
          { seg: 7 },
        ),
        tone(c, 1.03),
        0,
        0,
        0,
        null,
        soft,
      );
      for (const k of [-0.24, 0.02, 0.27]) put(K.plain, tube([[k * q.w, y, 0.3, 0.2], [k * q.w * 0.9, y + q.h * 0.4, 0.3, 0.13], [k * q.w * 0.4, y + q.h * 0.96, 0.3, 0.16]], { seg: 6, smooth: 2 }), tone(c, 1.03), 0, 0, 0, null, soft); // prettier-ignore
      scaffold(B, x, z - 0.2, 3.4, 0, 12);
    } else tall(B, put, y, q);
  }
  // pillars that lean on it like the knees of a tree
  for (const s of [-1, 1])
    for (const r of [2.0, 6.5, 9.5, 12.5, 15.5]) {
      const z = G.Z(r),
        X = (s * w) / 2;
      B.put(K.plain, tube([[X + s * 1.15, 0, z, 0.42], [X + s * 0.75, 3.4, z, 0.3], [X + s * 0.25, 8, z, 0.3], [X, 13.2, z, 0.34]], { seg: 7, smooth: 3 }), tone(c, 0.97), 0, 0, 0, null, soft); // prettier-ignore
      B.skin.finial(B, X + s * 0.55, 5.9, z, 0.7, Math.round(r));
    }
  // the porch: three great lips one within the other
  for (const [k, r, z] of [[1.7, 0.42, 0.5], [2.35, 0.5, 0.25]]) // prettier-ignore
    B.put(K.plain, tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * k * (i % 12 ? 1 : 1.12), Math.sin(a) ** 0.8 * (k * 2.05) + 0.02, d / 2 + z, r * (1 + 0.12 * Math.sin(i * 1.9))]; }), { seg: 8, smooth: 1 }), tone(c, k > 2 ? 0.96 : 1.03), B.doorX, 0, 0, null, soft); // prettier-ignore
  top(B, G, roof, c);
  return roof + 21;
}
// a tall eye of coloured glass, seen from the street
function tall(B, put, y, q) {
  const { K } = B,
    pts = outline(Object.assign({}, q, { u: 0, y }), 8);
  put(K.glass, paneOf(pts, 0.2), mix(q.c[1], '#ffc266', 0.45), 0, 0, 0, null, flat);
  put(K.plain, tube(pts.concat([pts[0]]).map(([a, b], i) => [a, b, 0.2, 0.17 + 0.03 * Math.sin(i * 2.2)]), { seg: 6 }), tone(stone(B), 0.93), 0, 0, 0, null, soft); // prettier-ignore
  put(K.plain, tube([[0, y, 0.24, 0.13], [0.06, y + q.h / 2, 0.24, 0.06], [0, y + q.h, 0.24, 0.13]], { seg: 6, smooth: 2 }), tone(stone(B), 0.93), 0, 0, 0, null, soft); // prettier-ignore
}
function rose(B, put, y, w) {
  const { K } = B,
    n = petals(B);
  put(K.glass, raw(new THREE.CircleGeometry(w / 2, 24)), '#ffb46a', 0, y, 0.2, null, flat);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    put(K.plain, tube([[0, 0, 0, 0.09], [w * 0.25, 0.12, 0, 0.06], [w * 0.5, 0, 0, 0.12]], { seg: 5, smooth: 2 }), tone(stone(B), 0.96), 0, y, 0.24, { rz: a }, soft); // prettier-ignore
  }
  put(K.plain, raw(new THREE.TorusGeometry(w / 2, 0.24, 8, 30)), tone(stone(B), 0.9), 0, y, 0.22, null, soft);
  put(K.tiles, raw(new THREE.TorusGeometry(w / 2 + 0.36, 0.16, 6, 30)), glaze(B, 0), 0, y, 0.2, null, soft);
}
/* The roof, which is walked on: a floor of tile that rises in steps to the great tower, a bench round the edge like the back of a snake, and the towers */
function top(B, G, y, c) {
  const { K } = B,
    L = G.at('roof'),
    X = G.X,
    Z = G.Z;
  slabs(
    G,
    L,
    (x0, y0, x1, y1, h, t, zone) =>
    B.put(zone === 'way' ? K.tiles : K.pave, P.box((x1 - x0) * G.T, t, (y1 - y0) * G.T), zone === 'way' ? glaze(B, 2) : mix(B.L.stone, c, 0.5), (X(x0) + X(x1)) / 2, h + SILL - t / 2, (Z(y0) + Z(y1)) / 2, null, { uv: 2.2, edge: 0 }), // prettier-ignore
    { t: 0.3, under: 0.98, zone: (x, z, l) => (l === '1' || l === '2' ? 'way' : '') },
  );
  // the bench: seat, back and rim, all in one long line of tile
  const n = B.lite ? 48 : 120,
    at = (i, r, h) => {
      const a = (i / n) * TAU,
        s = Math.sin(a),
        k = Math.cos(a),
        e = 2 / 14,
        wave = 0.16 * Math.sin(a * 13);
      return [Math.sign(s) * Math.abs(s) ** e * (G.W / 2 - 0.3 - r - wave), y + h, Math.sign(k) * Math.abs(k) ** e * (G.D / 2 - 0.3 - r - wave)];
    },
    PROFILE = [[-0.42, -0.5], [-0.36, 0.7], [-0.3, 1.02], [-0.1, 1.1], [0.06, 1.0], [0.14, 0.62], [0.24, 0.47], [0.62, 0.46], [0.72, 0.38], [0.66, 0]]; // prettier-ignore
  const part = (from, to, col) =>
    B.put(K.tiles, raw(grid(to - from + 1, n, true, (r, i) => at(n - i, ...PROFILE[from + r]))), col, 0, 0, 0, null, soft);
  part(0, 4, glaze(B, 0));
  part(4, 7, mix(glaze(B, 1), '#fff6e0', 0.35));
  part(7, 9, glaze(B, 3));
  // the towers: over the stair (with its way out on the roof), its twin, the great one, and the one that is not finished
  stairTower(B, G, X(2.5), y, Z(18.5), c);
  spire(B, X(12.5), y - 0.2, Z(18.5), 3.1, 17, 1);
  spire(B, X(7.5), y - 0.1, Z(9.5), 2.55, 22, 2);
  spire(B, X(11.5), y - 0.2, Z(3.5), 2.15, 15, 4, 0.52);
  scaffold(B, X(11.5), Z(3.5), 2.75, y, y + 9.5);
  crane(B, X(11.5), y + 8.4, Z(3.5), 3.2);
  scaffold(B, X(7.5), Z(9.5), 2.6, y + 11, y + 15);
  // chimneys in helmets, that look over the edge
  for (const [u, v, s, i] of [[1.6, 9.4, 1.0, 1], [13.4, 13.6, 0.95, 2], [1.7, 1.8, 0.9, 0]]) helmet(B, X(u), y, Z(v), s, i); // prettier-ignore
}
const bend = (i) => 0.25 * Math.sin(i * 2.4);
function spire(B, x, y, z, r, h, i, done, gap) {
  const wall = B.skin.wall(B, null),
    k = 5 + (i % 4),
    fat = 0.55 + ((i * 7) % 5) * 0.08,
    up = done || 1,
    rows = B.lite ? 8 : 16,
    from = gap || 0,
    size = (t) => r * Math.max(0.06, (1 - t ** 2.3) ** fat) * (1 + 0.04 * Math.sin(t * 9 + i)),
    at = (t, a) => {
      const v = from + (1 - t) * (up - from),
        q = size(v) * (1 + 0.05 * Math.cos(a * k + v * 1.6));
      return [x + Math.sin(a) * q + bend(i) * r * v * v, y + v * h, z + Math.cos(a) * q];
    };
  B.put(B.K.comb, comb(rows, B.lite ? 12 : 26, at, k * 3, Math.max(5, Math.round((h * (up - from)) / 1.35))), i % 3 ? wall.c : tone(wall.c, 0.95), 0, 0, 0, null, { ownUv: true, edge: 0 }); // prettier-ignore
  if (!done) B.skin.finial(B, x + bend(i) * r, y + h * 0.985, z, Math.min(1.5, r * 0.5), i);
  return size;
}
// the tower over the stair: hollow, with a mouth on the roof, toward the great tower
function stairTower(B, G, x, y, z, c) {
  const { K } = B,
    r = 3.15,
    h = 17,
    foot = 3.0, // how high the part with the mouth in it is
    way = Math.atan2(2, -1), // where the mouth is, round it
    half = 0.27;
  spire(B, x, y, z, r, h, 3, 0, foot / h);
  const n = B.lite ? 14 : 28,
    p = (a, v) => {
      const q = r * (1 + 0.05 * Math.cos(a * 8 + v)) * (1 + 0.04 * Math.sin((v / h) * 9 + 3));
      return [x + Math.sin(a) * q, y - 0.2 + v, z + Math.cos(a) * q];
    };
  B.put(
    K.plain,
    raw(grid(4, n, false, (row, i) => p(way + half + ((TAU - 2 * half) * i) / n, (foot + 0.25) * (1 - row / 3)))),
    c,
    0,
    0,
    0,
    null,
    soft,
  );
  const lintel = 2.62;
  B.put(
    K.plain,
    raw(grid(2, 4, false, (row, i) => p(way - half + (half * 2 * i) / 4, row ? lintel : foot + 0.25))),
    c,
    0,
    0,
    0,
    null,
    soft,
  );
  // lips round the mouth
  const pts = [[-1, 0], [-1.02, 1.2], [-0.85, 2.2], [0, 2.75], [0.85, 2.2], [1.02, 1.2], [1, 0]].map(([u, v], i) => [...p(way + u * half * 1.05, v + 0.2), 0.2 + 0.05 * (i % 2)]); // prettier-ignore
  B.put(K.plain, tube(pts, { seg: 7, smooth: 2 }), tone(c, 1.04), 0, 0, 0, null, soft);
  // the way through the wall
  B.put(K.tiles, P.box(G.T * 1.3, 0.3, G.T), glaze(B, 1), G.X(4.45), y - 0.14, G.Z(17.5), null, soft);
}
function helmet(B, x, y, z, s, i) {
  const c = tone(stone(B), 1.03);
  B.put(B.K.plain, loft([{ y: 1.5, r: 0.28 }, { y: 0.9, r: 0.24 }, { y: 0.4, r: 0.38 }, { y: -0.2, r: 0.46 }], { seg: 10, fold: (a, t) => 1 + 0.16 * Math.sin(a * 3 + t * 5) }), c, x, y, z, { s }, soft); // prettier-ignore
  B.put(
    B.K.plain,
    sculpt(11, 8, (a, b, d) => [a * 0.42, b * 0.42 + 0.1 * Math.max(0, b), d * 0.42]),
    tone(c, 1.03),
    x,
    y + 1.8 * s,
    z,
    { s },
    soft,
  );
  for (const e of [-1, 1]) B.put(B.K.plain, raw(new THREE.CircleGeometry(0.1, 9)).scale(1, 1.7, 1), '#2b2630', x + e * 0.17 * s, y + 1.8 * s, z + 0.41 * s, { s, ry: e * 0.35 }, flat); // prettier-ignore
  B.put(B.K.tiles, loft([{ y: 0.72, r: 0.02 }, { y: 0.46, r: 0.14 }, { y: 0.22, r: 0.38 }, { y: 0.06, r: 0.5 }], { seg: 10, fold: (a, t) => 1 + 0.12 * t * Math.sin(a * 4) }), glaze(B, i + 1), x, y + 1.95 * s, z, { s }, soft); // prettier-ignore
}
function crane(B, x, y, z, s) {
  const { K, L } = B,
    c = mix(L.wood, '#c08a4a', 0.5);
  stick(B, K.wood, c, x, y - 1, z, x, y + s * 1.7, z, 0.2);
  stick(B, K.wood, c, x - s * 1.9, y + s * 1.7, z + 0.6, x + s * 0.8, y + s * 1.2, z - 0.2, 0.16);
  stick(B, K.wood, tone(c, 0.8), x, y + s * 1.7, z, x - s * 1.9, y + s * 1.7, z + 0.6, 0.07);
  stick(B, K.wood, '#4a4038', x - s * 1.85, y + s * 1.68, z + 0.6, x - s * 1.85, y + s * 0.2, z + 0.6, 0.04);
  B.put(
    K.stone,
    sculpt(7, 5, (a, b, d) => [a * 0.5, Math.max(-0.5, b) * 0.4, d * 0.5]),
    B.L.stone,
    x - s * 1.85,
    y + s * 0.1,
    z + 0.6,
    null,
    soft,
  );
}
export { outside, shaft, within };
