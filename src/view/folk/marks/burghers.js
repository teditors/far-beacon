/* What the burghers leave on their land (content/marks.js) */
import { grid, loft } from '../../shape.js';
import { slab } from '../cut.js';
import { P, THREE, ball, flat, ivy, lump, mix, moss, raw, ringAt, soft, stick, tone, tree, tube, tufts, turning } from './kit.js';

const brick = (B) => B.C.walls[0];
const white = '#f4ecd8';
const roofOn = (B, x, y, z, w, d, h, c, ry) => B.put(B.K.tiles, raw(new THREE.CylinderGeometry(0.02, 1, 1, 4, 1).rotateY(Math.PI / 4).scale(w * 0.72, h, d * 0.72)), c, x, y + h / 2, z, { ry: ry || 0 }, soft); // prettier-ignore

function milestone(B) {
  const { K } = B;
  B.put(K.plain, slab([[-0.42, 0], [0.42, 0], [0.42, 1.1], [0.3, 1.4], [0, 1.52], [-0.3, 1.4], [-0.42, 1.1]], 0.34), mix(B.L.stone, white, 0.45), 0, 0, 0, null, soft); // prettier-ignore
  const f = B.face(0, 0.18, 0);
  f(K.plain, P.box(0.62, 0.5, 0.02), white, 0, 1.0, 0.01, null, flat);
  for (let i = 0; i < 3; i++) {
    f(K.plain, P.box(0.34, 0.05, 0.02), '#4a4a52', -0.1, 1.14 - i * 0.14, 0.03, null, flat);
    f(K.plain, P.box(0.09, 0.07, 0.02), B.C.paint || B.C.trim || '#a8402e', 0.2, 1.14 - i * 0.14, 0.03, null, flat);
  }
  B.put(K.stone, P.box(1.3, 0.16, 0.9), B.L.stone, 0, 0.06, 0, null, soft);
  tufts(B, 0.7, 1.4, 12, true);
}
function fingerpost(B) {
  const { K } = B,
    cols = B.C.cloth;
  B.put(K.wood, P.box(0.2, 3.9, 0.2), white, 0, 1.95, 0, null, soft);
  for (let i = 0; i < 7; i++) {
    const a = i * 1.9 + 0.3,
      y = 3.6 - i * 0.29,
      f = B.face(Math.sin(a) * 0.1, Math.cos(a) * 0.1, a - Math.PI / 2);
    f(K.wood, slab([[0, -0.12], [1.05, -0.12], [1.25, 0], [1.05, 0.12], [0, 0.12]], 0.06), i === 6 ? cols[0] : white, 0, y, 0, i === 6 ? { rz: -0.25 } : null, soft); // prettier-ignore
    if (!B.lite) f(K.plain, P.box(0.7, 0.05, 0.08), '#4a4a52', 0.52, y, 0, i === 6 ? { rz: -0.25 } : null, flat);
  }
  roofOn(B, 0, 3.9, 0, 0.6, 0.6, 0.3, B.C.roofs[0]);
  ball(B, K.plain, B.C.metal, 0, 4.3, 0, 0.1);
  tufts(B, 0.3, 1.1, 10, true);
}
function weatherhouse(B) {
  const { K } = B;
  B.put(K.wood, P.box(0.3, 1.5, 0.3), B.L.wood, 0, 0.75, 0, null, soft);
  B.put(K.wood, P.box(1.7, 0.14, 1.3), B.L.wood, 0, 1.5, 0, null, soft);
  B.put(K.wall, P.box(1.4, 1.25, 1.0), brick(B), 0, 2.2, 0, null, { edge: 0, uv: 2 });
  for (const s of [-1, 1]) B.put(K.tiles, P.box(1.05, 0.1, 1.4), B.C.roofs[0], s * 0.42, 3.14, 0, { rz: -s * 0.78 }, soft);
  const f = B.face(0, 0.5, 0);
  f(
    K.plain,
    slab(
      [
        [-0.7, 0],
        [0.7, 0],
        [0, 0.7],
      ],
      0.04,
    ),
    white,
    0,
    2.82,
    -0.02,
    null,
    soft,
  );
  f(K.plain, raw(new THREE.CircleGeometry(0.21, 20)), white, 0, 3.05, 0.04, null, flat);
  for (const [w, h, a] of [[0.03, 0.16, 0.6], [0.025, 0.2, 2.2]]) f(K.plain, P.box(w, h, 0.01), '#22222a', Math.sin(a) * h * 0.4, 3.05 + Math.cos(a) * h * 0.4, 0.055, { rz: -a }, flat); // prettier-ignore
  for (const s of [-1, 1]) {
    f(
      K.plain,
      slab(
        [
          [-0.2, 0],
          [0.2, 0],
          [0.2, 0.55],
          [0, 0.75],
          [-0.2, 0.55],
        ],
        0.03,
      ),
      '#3a3038',
      s * 0.36,
      1.62,
      0.01,
      null,
      flat,
    );
    // the two who live there: one with an umbrella, one with a hat
    const out = s > 0 ? 0.42 : 0.1;
    B.put(
      K.plain,
      loft(
        [
          { y: 0.42, r: 0.05 },
          { y: 0, r: 0.13 },
        ],
        { seg: 9 },
      ),
      B.C.cloth[s > 0 ? 1 : 2],
      s * 0.36,
      1.62,
      0.5 + out,
      null,
      soft,
    );
    ball(B, K.plain, '#e8c0a0', s * 0.36, 2.12, 0.5 + out, 0.08);
    if (s < 0) B.put(K.plain, raw(P.cone(0.24, 0.14, 10)), B.C.cloth[0], s * 0.36, 2.3, 0.5 + out, null, soft);
    else B.put(K.plain, P.cyl(0.14, 0.14, 0.03, 10), '#e8d08a', s * 0.36, 2.19, 0.5 + out, null, soft);
  }
  tufts(B, 0.8, 1.7, 12, true);
}
function stile(B) {
  const { K } = B;
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const x = s * (2.0 + i * 1.05);
      lump(B, x, 0.1, 0.12 * Math.sin(i * 2.2), [0.85, 1.35 + 0.18 * Math.sin(i * 3 + s), 0.6], moss(B, i + 1));
      if (i % 2) B.put(K.plain, P.blob(0.1), B.C.flowers[i % B.C.flowers.length], x + 0.2, 1.2, 0.55, null, flat);
    }
  for (const s of [-1, 1]) B.put(K.wood, P.box(0.2, 1.9, 0.2), B.L.wood, s * 1.15, 0.95, 0, null, soft), ball(B, K.plain, white, s * 1.15, 1.98, 0, 0.14); // prettier-ignore
  for (const y of [0.55, 1.05]) B.put(K.wood, P.box(2.3, 0.14, 0.08), B.L.wood, 0, y, 0, null, { along: true, edge: 0 });
  for (const s of [-1, 1]) {
    B.put(K.wood, P.box(1.1, 0.08, 0.4), tone(B.L.wood, 1.15), 0, 0.42, s * 0.5, null, soft);
    for (const x of [-0.42, 0.42]) B.put(K.wood, P.box(0.1, 0.42, 0.3), B.L.wood, x, 0.2, s * 0.5, null, soft);
  }
}
function sails(q, r, cloth) {
  const { K } = q;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2,
      t = (k, g, c, u, v, z) =>
        q.put(
          k,
          raw(g)
            .translate(u, v, z || 0)
            .rotateZ(a),
          c,
          0,
          0,
          0,
          null,
          soft,
        );
    t(K.wood, P.box(0.1 * r * 0.5, r, 0.09 * r * 0.5), white, 0, r / 2);
    t(K.cloth, P.box(r * 0.26, r * 0.76, 0.03), cloth || '#f6eeda', r * 0.16, r * 0.58, 0.03);
    for (let j = 0; j < 4; j++) t(K.wood, P.box(r * 0.3, 0.03 * r * 0.6, 0.05), q.L.wood, r * 0.15, r * (0.24 + j * 0.22), 0.05);
  }
  q.put(K.plain, raw(P.cyl(0.09 * r, 0.09 * r, 0.3, 10)).rotateX(Math.PI / 2), q.C.metal, 0, 0, 0.06, null, soft);
}
function windpump(B) {
  const { K } = B;
  B.put(K.wood, loft([{ y: 3.3, rx: 0.55, rz: 0.55, n: 6 }, { y: 0, rx: 1.15, rz: 1.15, n: 6 }], { seg: 24, top: true }), tone(B.L.wood, 0.85), 0, 0.3, 0, null, { edge: 0, uv: 1.4 }); // prettier-ignore
  B.put(K.stone, P.box(2.7, 0.4, 2.7), brick(B), 0, 0.2, 0, null, { uv: 1.2, edge: 0 });
  roofOn(B, 0, 3.6, 0, 1.6, 1.6, 0.9, B.C.roofs[0]);
  stick(B, K.wood, B.L.wood, 0, 3.75, 0, 0, 3.75, 1.25, 0.12);
  turning(B, [0, 3.75, 1.3], { speed: 0.7 }, (q) => sails(q, 2.1));
  // the ditch, and the spout
  B.put(K.plain, P.box(1.1, 0.04, 7), '#5a94a8', 2.4, 0.03, 0, null, flat);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) lump(B, 2.4 + s * 0.72, 0, -3 + i * 1.2, [0.3, 0.2, 0.7], moss(B, i)); // prettier-ignore
  B.put(K.wood, P.box(1.9, 0.1, 0.34), B.L.wood, 1.7, 0.75, 0.4, { rz: -0.14 }, soft);
  for (let i = 0; i < 9; i++) stick(B, K.plain, moss(B, i), 1.7 + (i % 2) * 1.5, 0, -3 + i * 0.7, 1.75 + (i % 2) * 1.5, 0.9 + (i % 3) * 0.2, -3 + i * 0.7, 0.03); // prettier-ignore
}
function oldmill(B) {
  const { K } = B,
    n = 14,
    c = mix(brick(B), B.L.stone, 0.4);
  // what is left of a round wall, broken off higher and lower
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      h = [0.7, 1.2, 3.0, 4.4, 5.2, 4.6, 5.6, 4.9, 3.2, 3.9, 2.0, 1.0, 0.5, 0.4][i],
      f = B.face(Math.sin(a) * 3, Math.cos(a) * 3, a);
    if (i === 0) continue; // (the door)
    f(K.wall, P.box(1.42, h, 0.55), c, 0, h / 2, 0, null, { uv: 2, edge: 0 });
    f(K.wall, P.box(0.7, 0.5, 0.5), c, i % 2 ? 0.3 : -0.3, h + 0.2, 0, null, { uv: 2, edge: 0 });
    if (i % 3 !== 1) ivy(B, f, 0, h, 1.2, h * 0.7, 9);
  }
  tree(B, 0, 0, 8.4, { w: 0.34 });
  // one sail still leaning on it, and the stone
  B.put(K.wood, P.box(0.18, 6, 0.14), tone(B.L.wood, 0.8), 3.3, 2.5, 1.6, { rz: 0.32, ry: 0.5 }, soft);
  for (let i = 0; i < 5; i++) B.put(K.wood, P.box(1.1, 0.07, 0.07), tone(B.L.wood, 0.8), 3.35 - i * 0.22, 2.0 + i * 0.75, 1.75 - i * 0.02, { rz: 0.32, ry: 0.5 }, soft); // prettier-ignore
  B.put(K.stone, raw(P.cyl(0.95, 0.95, 0.3, 20)), B.L.stone, -1.7, 0.75, 3.7, { rx: 1.1 }, { uv: 2, edge: 0 });
  lump(B, -1.7, 0.1, 4.1, [1.2, 0.4, 0.6], moss(B));
  tufts(B, 3.4, 5.5, 34, true);
}
/* Five arches of a bridge, and a street on it. Along its own x */
function drybridge(B) {
  const { K } = B,
    n = 5,
    w = 12, // from pier to pier
    half = (n * w) / 2,
    deck = (x) => 9.5 + 2.2 * Math.cos((x / half) * 1.35),
    red = brick(B),
    st = mix(B.L.stone, white, 0.3);
  // each arch cut out of its piece of wall, both faces and the inside
  for (let i = 0; i < n; i++) {
    const x0 = -half + i * w,
      xm = x0 + w / 2,
      top = [deck(x0), deck(x0 + w)],
      pts = [[-w / 2, 0], [-w / 2, top[0]], [0, deck(xm)], [w / 2, top[1]], [w / 2, 0], [w / 2 - 2.0, 0]]; // prettier-ignore
    const m = B.lite ? 8 : 16,
      R = w / 2 - 2.0;
    for (let j = 0; j <= m; j++) {
      const a = (j / m) * Math.PI;
      pts.push([Math.cos(a) * R, 2.2 + Math.sin(a) * (deck(xm) - 4.1)]);
    }
    pts.push([-(w / 2 - 2.0), 0]);
    B.put(K.wall, slab(pts, 6.4), red, xm, 0, 0, null, { uv: 3, edge: 0 });
    for (const s of [-1, 1]) {
      // the ring of the arch, in white, and a key in it
      const ring = Array.from({ length: m + 1 }, (_, j) => [
        xm + Math.cos((j / m) * Math.PI) * R,
        2.2 + Math.sin((j / m) * Math.PI) * (deck(xm) - 4.1),
        s * 3.25,
        0.26,
      ]);
      B.put(K.plain, tube(ring, { seg: 6 }), st, 0, 0, 0, null, soft);
      B.put(K.plain, P.box(0.7, 1.1, 0.5), st, xm, deck(xm) - 1.7, s * 3.3, null, soft);
      // cutwaters, for the water
      if (i) B.put(K.stone, slab([[-1.6, 0], [1.6, 0], [0, 1.9]], 3.4), B.L.stone, x0, 1.7, s * 3.1, { rx: Math.PI / 2, ry: s > 0 ? 0 : Math.PI }, { uv: 2, edge: 0 }); // prettier-ignore
    }
  }
  for (const s of [-1, 1]) {
    // the ramps down to the field, for those who come to look
    B.put(K.wall, slab([[0, 0], [12, 0], [0, deck(half)]].map(([a, b]) => [a * s, b]).slice()[s > 0 ? 'slice' : 'reverse'](), 5.2), red, s * half, 0, 0, null, { uv: 3, edge: 0 }); // prettier-ignore
    // along the edge of the deck
    const rail = Array.from({ length: 25 }, (_, j) => [
      -half + (j / 24) * 2 * half,
      deck(-half + (j / 24) * 2 * half) + 0.7,
      s * 3.1,
      0.14,
    ]);
    B.put(K.plain, tube(rail, { seg: 6 }), st, 0, 0, 0, null, soft);
  }
  B.put(K.pave || K.stone, grid(3, 24, false, (r, q) => [-half + (q / 24) * 2 * half, deck(-half + (q / 24) * 2 * half) + 0.06, 3.2 - r * 3.2]), B.L.stone, 0, 0, 0, null, { edge: 0, uv: 3 }); // prettier-ignore
  // the houses: tall and thin and each a colour, on both sides, hanging out over the edge, with room to walk between
  let k = 0;
  for (let i = 0; i < 2 * n - 1; i++) {
    const x = -half + 7 + (i * (2 * half - 14)) / (2 * n - 2);
    for (const s of [-1, 1]) {
      k++;
      if ((i === n - 1 && s > 0) || k % 7 === 3) continue; // (a gap to look out by)
      const h = 6.2 + ((k * 5) % 4) * 1.15,
        y = deck(x) - 0.3,
        c = B.C.walls[k % B.C.walls.length],
        z = s * 2.75,
        g = 4.6 + ((k * 3) % 3) * 0.5;
      B.put(K.wall, P.box(g, h, 2.7), c, x, y + h / 2, z, null, { uv: 3, edge: 0 });
      const step = [[-g / 2, 0], [g / 2, 0], [g / 2, 0.7], [g / 3, 0.7], [g / 3, 1.5], [g / 6, 1.5], [g / 6, 2.3], [-g / 6, 2.3], [-g / 6, 1.5], [-g / 3, 1.5], [-g / 3, 0.7], [-g / 2, 0.7]]; // prettier-ignore
      B.put(K.wall, slab(step, 0.3), c, x, y + h, z + s * 1.2, null, { uv: 3, edge: 0 });
      for (const q of [-1, 1])
        B.put(
          K.tiles,
          P.box(g * 0.62, 0.12, 2.5),
          B.C.roofs[k % B.C.roofs.length],
          x + q * g * 0.24,
          y + h + 0.95,
          z - s * 0.1,
          { rz: -q * 0.75 },
          soft,
        );
      const f = B.face(x, z + s * 1.36, s > 0 ? 0 : Math.PI);
      for (let a = 0; a < 3; a++) for (const u of [-1, 0, 1]) {
          const lit = k === 9 && a === 1 && u === 0;
          f(K.plain, P.box(0.95, 1.35, 0.05), white, u * 1.4, y + 1.6 + a * 1.9, 0.02, null, flat);
          f(lit ? K.glow : K.glass, P.box(0.74, 1.12, 0.06), lit ? '#ffd27a' : B.C.light, u * 1.4, y + 1.6 + a * 1.9, 0.04, null, flat);
        } // prettier-ignore
      if (k % 3 === 0) stick(B, K.wood, B.L.wood, x, y + h + 1.3, z + s * 1.3, x, y + h + 1.3, z + s * 2.5, 0.14); // (a beam to lift things by, from the boats)
      // struts to the bridge
      for (const u of [-1, 1])
        stick(B, K.wood, B.L.wood, x + u * g * 0.4, y - 1.2, s * 3.1, x + u * g * 0.4, y + 0.05, s * 4.0, 0.18);
    }
  }
  // boats, made fast, in the grass
  for (const [x, z, ry] of [
    [-21, 7, 0.4],
    [7.5, 8.5, -0.3],
    [22, -7.5, 0.2],
  ]) {
    // prettier-ignore
    B.put(K.wood, grid(9, 8, false, (r, q) => {
      const t = r / 8, a = (q / 8) * Math.PI, m = Math.sin(Math.min(1, 0.2 + t * 1.6, 0.05 + (1 - t) * 2.4) * Math.PI / 2) ** 0.8;
      return [(t - 0.5) * 5.5, 0.95 - Math.sin(a) ** 0.8 * 0.85, Math.cos(a) * 0.95 * m];
    }), B.C.cloth[Math.abs(Math.round(x)) % B.C.cloth.length], x, 0, z, { ry }, { edge: 0, double: true, uv: 1.6 }); // prettier-ignore
    stick(B, K.plain, '#d8c49a', x, 0.9, z, x * 0.96, 2.4, z > 0 ? 3.4 : -3.4, 0.05);
  }
  ringAt(B, K.plain, B.C.metal, 0, 3.0, 3.7, 0.4, 0.06);
  tufts(B, 5, 40, 60, true);
}
export { drybridge, fingerpost, milestone, oldmill, sails, stile, weatherhouse, windpump };
