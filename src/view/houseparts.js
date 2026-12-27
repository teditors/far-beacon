/* The parts of buildings (commission 10): windows, doors, roofs, chimneys, snow, lanterns and the hanging signs that say
   what a house is. buildings.js puts them together; each part is what a builder would have made: a window has a frame,
   a sill and bars, a door boards and iron straps, a roof rafters, end boards and a ridge.

   Every function takes a `face`: a place on a wall and which way it looks (face(x, z, ry) below), and adds its pieces
   to the kits of buildings.js: wood, stone (with drawn surfaces), plain (flat colour: paint, snow, flowers, iron),
   glass (window panes) and glow (flames). On Fallback (Q.lite) the small pieces are left out. */
import { P, kit, kitMat, raw } from './kit.js';
import { patch } from './cel.js';
import { fine, grid, loft, sculpt, tube } from './shape.js';
import { addOutline } from './outline.js';
import { Q } from './quality.js';

const IRON = '#3c3c44',
  BRASS = '#d0a040';
// a point turned by ry about the y axis, as three turns things
const turn = (lx, lz, ry) => [lx * Math.cos(ry) + lz * Math.sin(ry), -lx * Math.sin(ry) + lz * Math.cos(ry)];
/* A place on a wall: x across it (to the right as you face the wall's front from inside, as turn() has it), y up, z out
   of it. Returns put(kit, geometry, colour, x, y, z, options): options.rx, rz, s... turn and size the piece. */
function face(ox, oz, ry) {
  return (k, geo, col, x, y, z, o, opts) => {
    const [ax, az] = turn(x, z, ry);
    if (o && (o.rx || o.rz)) {
      raw(geo);
      // turned in its own frame first, then with the wall
      if (o.rz) geo.rotateZ(o.rz);
      if (o.rx) geo.rotateX(o.rx);
    }
    k.add(
      geo,
      col,
      { x: ox + ax, y, z: oz + az, ry: ry + ((o && o.ry) || 0), sx: o && o.sx, sy: o && o.sy, sz: o && o.sz },
      opts,
    );
  };
}

/* ---------- glass: by day it holds the sky, with a slanting glint; at night a lit room shows ---------- */
const NIGHT = { value: 0 };
let GLASS = null;
function glassMat() {
  if (GLASS) return GLASS;
  GLASS = patch(new THREE.MeshBasicMaterial({ vertexColors: true }), 'glass', (sh) => {
    sh.uniforms.gNight = NIGHT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vG;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = uv;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vG;\nuniform float gNight;')
      .replace(
        '#include <color_fragment>',
        `float gs = fract((vG.x + vG.y * 0.7) * 0.9);
vec3 gd = mix(vec3(0.20, 0.27, 0.36), vec3(0.55, 0.68, 0.78), step(0.42, gs) * step(gs, 0.62) + step(0.7, gs) * step(gs, 0.75));
diffuseColor.rgb = mix(gd, vColor * mix(0.82, 1.0, step(0.5, fract(vG.y * 0.32))), smoothstep(0.25, 0.75, gNight));`,
      );
  });
  GLASS.extensions = { derivatives: true };
  GLASS.dispose = () => {};
  return GLASS;
}

/* A window: w wide, h high, its middle at height y. o: trim (frame), shutter (colour, or none), flowers (colours), lit,
   lattice (a wooden screen, in hot lands), box (a colour for its flower box). */
function windowAt(K, put, x, y, w, h, o) {
  put(K.glass, P.box(w, h, 0.05), o.lit ? o.lit : '#1c2440', x, y, 0.01);
  if (Q.lite) return;
  const t = o.trim;
  for (const s of [-1, 1]) put(K.wood, P.box(0.11, h + 0.1, 0.16), t, x + s * (w / 2 + 0.03), y, 0.05);
  put(K.wood, P.box(w + 0.34, 0.15, 0.2), t, x, y + h / 2 + 0.07, 0.06);
  put(o.stone ? K.stone : K.wood, P.box(w + 0.4, 0.1, 0.3), o.stone || t, x, y - h / 2 - 0.04, 0.09, null, { uv: 1.5 });
  if (o.lattice) {
    for (let i = 1; i < 4; i++) put(K.wood, P.box(0.045, h, 0.045), t, x - w / 2 + (i * w) / 4, y, 0.06);
    for (let i = 1; i < 4; i++) put(K.wood, P.box(w, 0.045, 0.045), t, x, y - h / 2 + (i * h) / 4, 0.07);
  } else {
    put(K.wood, P.box(0.055, h, 0.06), t, x, y, 0.05);
    put(K.wood, P.box(w, 0.055, 0.06), t, x, y + h * 0.12, 0.05);
  }
  if (o.shutter)
    for (const s of [-1, 1]) {
      const sx = x + s * (w / 2 + 0.33);
      put(K.wood, P.box(0.46, h + 0.06, 0.05), o.shutter, sx, y, 0.06, null, { uv: 0.9 });
      for (const q of [-0.3, 0.3]) put(K.wood, P.box(0.44, 0.08, 0.04), o.shutter, sx, y + q * h, 0.1);
    }
  if (o.flowers) {
    put(K.wood, P.box(w + 0.2, 0.2, 0.26), t, x, y - h / 2 - 0.16, 0.24);
    for (let i = 0; i < 5; i++) {
      const fx = x + (i - 2) * (w / 5);
      put(
        K.plain,
        sculpt(6, 4, (a, b, c) => [a * 0.13, b * 0.12, c * 0.13]),
        i % 2 ? '#4f8a3c' : '#639a44',
        fx,
        y - h / 2 - 0.02,
        0.24,
        null,
        { ink: 0 },
      );
      put(K.plain, P.blob(0.07), o.flowers[i % o.flowers.length], fx + 0.03, y - h / 2 + 0.09 + (i % 2) * 0.04, 0.27, null, {
        ink: 0,
      });
    }
  }
}

/* A door leaf, w wide and h high, its foot at y0: boards, three straps of iron, a ring to pull. Its middle at x. */
function leafAt(K, put, x, y0, w, h, col, z, back) {
  if (Q.lite) return put(K.wood, P.box(w, h, 0.09), col, x, y0 + h / 2, z, null, { uv: 1.5 });
  const n = 4;
  for (let i = 0; i < n; i++)
    put(K.wood, P.box(w / n - 0.02, h, 0.08 + (i % 2) * 0.015), col, x - w / 2 + ((i + 0.5) * w) / n, y0 + h / 2, z, null, {
      uv: 1.3,
    });
  for (const q of [0.14, 0.82]) put(K.plain, P.box(w * 0.86, 0.08, 0.03), IRON, x + (back ? 0.05 : -0.05), y0 + h * q, z + 0.065);
  put(K.plain, new THREE.TorusGeometry(0.07, 0.018, 5, 10), IRON, x + w * 0.36, y0 + h * 0.45, z + 0.075);
}
/* A doorway in a wall: its posts and lintel, a step, and the leaf: shut, or (open) swung back against the wall. */
function doorAt(K, put, x, o) {
  const w = o.open ? 1.2 : 1.24,
    h = 2.32;
  if (o.open) {
    leafAt(K, put, x - w - 0.12, 0.34, w, h - 0.28, o.paint, 0.14, true);
    put(K.stone, P.box(1.6, 0.14, 0.6), o.stone, x, 0.35, 0.34, null, { uv: 1.2 });
  } else {
    leafAt(K, put, x, 0.3, w, h - 0.05, o.paint, 0.06);
    put(K.stone, P.box(1.7, 0.3, 0.7), o.stone, x, 0.15, 0.4, null, { uv: 1.2 });
  }
  for (const s of [-1, 1])
    put(K.wood, P.box(0.17, h + 0.3, 0.26), o.trim, x + s * (w / 2 + 0.08), h / 2 + 0.15, 0.08, null, { uv: 1.5 });
  put(K.wood, P.box(w + 0.62, 0.26, 0.32), o.trim, x, h + 0.42, 0.1, null, { uv: 1.5 });
  if (o.hood && !Q.lite) {
    // a little roof over the door on two brackets
    for (const s of [-1, 1]) put(K.wood, P.box(0.1, 0.62, 0.1), o.trim, x + s * 0.82, h + 0.32, 0.36, { rx: 0.75 });
    put(K.roof, P.box(2.2, 0.12, 1.05), o.roof, x, h + 0.82, 0.5, { rx: 0.42 }, { slope: true, uv: 2 });
  }
}

/* ---------- roofs ---------- */
/* Snow lying on a roof's slope: from the ridge down to a wavering edge, with a thick rounded lip. len along the ridge,
   run how far down it lies; w(t) from 0 to 1 varies the edge. Lies in x (down the slope), y (up out of it), z (along). */
function snowSheet(len, run, seed) {
  const n = Math.max(6, Math.round(len * (Q.lite ? 0.6 : 1.5))),
    edge = (c) => {
      const t = c / n;
      return run * (0.86 + 0.09 * Math.sin(t * 9 + seed) + 0.08 * Math.sin(t * 23 + seed * 2.3));
    };
  return grid(5, n, false, (r, c) => {
    const e = edge(c),
      z = ((n / 2 - c) / n) * len;
    if (r === 0) return [-0.05, 0.16, z];
    if (r === 1) return [e * 0.5, 0.17, z];
    if (r === 2) return [e - 0.16, 0.18, z];
    if (r === 3) return [e - 0.01, 0.1, z];
    return [e - 0.03, -0.02, z];
  });
}
/* A gable roof over a block w by d at (cx, cz), its walls wallH high; the ridge along the longer side. */
function gableRoof(K, o) {
  const { cx, cz, w, d, wallH, col, trim, pitch } = o,
    along = d >= w,
    span = along ? w : d,
    len = (along ? d : w) + 1.1,
    h = (span + 1) * pitch * 0.5,
    ry = along ? 0 : Math.PI / 2,
    half = (span + 1.4) / 2,
    slope = Math.hypot(half, h),
    a = Math.atan2(h, half),
    thick = o.thatch ? 0.42 : 0.2,
    put = face(cx, cz, ry);
  put(K.wall, P.prism(span, h * (span / (span + 1.4)), (along ? d : w) - 0.02), o.wcol, 0, wallH, 0, null, { uv: 3 });
  for (const s of [-1, 1]) {
    // the slab, in its own frame: x down the slope from the ridge, y out of it
    const slab = (geo, x, y, z) => raw(geo).translate(x, y, z).rotateZ(-a).scale(s, 1, 1),
      flip = (g) => {
        // mirrored: turn the triangles about again
        if (s > 0) return g;
        const ix = g.index ? g.index.array : null;
        if (ix) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
        else
          for (const k in g.attributes) {
            // no index: each triangle's first two points change places
            const { array: v, itemSize: n } = g.attributes[k];
            for (let t = 0; t < v.length; t += n * 3) for (let i = t; i < t + n; i++) [v[i], v[i + n]] = [v[i + n], v[i]];
          }
        return g;
      },
      top = wallH + h + 0.02;
    put(K.roof, flip(slab(P.box(slope + 0.1, thick, len), slope / 2, thick / 2, 0)), col, 0, top, 0, null, {
      slope: true,
      uv: o.thatch ? 2.6 : 2,
      jitter: 0.04,
    });
    if (o.snow)
      put(K.plain, flip(slab(snowSheet(len - 0.1, slope * 0.58, cx + s), 0, thick - 0.12, 0)), '#eef4f8', 0, top, 0, null, {});
    if (Q.lite) continue;
    for (const e of [-1, 1]) {
      // the boards along the gable's edge; in cold lands they cross over the ridge
      const over = o.cross ? 0.7 : 0;
      put(
        K.wood,
        flip(slab(P.box(slope + 0.16 + over, 0.3, 0.1), slope / 2 - over / 2, thick / 2 - 0.06, (e * len) / 2)),
        trim,
        0,
        top,
        0,
        null,
        { uv: 1.5 },
      );
    }
    // rafters' ends under the eaves
    for (let i = 1, n = Math.round(len / 1.3); i < n; i++)
      put(K.wood, flip(slab(P.box(0.9, 0.14, 0.12), slope - 0.5, -0.08, -len / 2 + (i * len) / n)), trim, 0, top, 0);
    if (o.snow)
      for (let i = 0, n = Math.round(len / 0.9); i < n; i++) {
        const q = Math.abs(Math.sin(i * 12.9 + cx * 3.1 + s)); // icicles, some long, some none
        if (q > 0.35)
          put(
            K.plain,
            P.cone(0.05, 0.25 + q * 0.4, 4),
            '#dcecf6',
            s * (half + 0.0),
            wallH - 0.12 - q * 0.2,
            -len / 2 + ((i + 0.5) * len) / n,
            { rx: Math.PI },
            { ink: 0 },
          );
      }
  }
  if (o.thatch) {
    // a thatched ridge: a thick roll with its pegs
    put(
      K.roof,
      tube(
        [
          [0, 0, -len / 2 - 0.1, 0.3],
          [0, 0.04, 0, 0.3],
          [0, 0, len / 2 + 0.1, 0.3],
        ],
        { seg: 7 },
      ),
      dark(col, 0.8),
      0,
      wallH + h + thick + 0.02,
      0,
      null,
      { uv: 2 },
    );
  } else put(K.wood, P.box(0.34, 0.2, len + 0.16), trim, 0, wallH + h + thick + 0.12, 0, null, { uv: 2 });
  return { ridge: wallH + h + thick, len, ry, along, h };
}
const _c = new THREE.Color();
const dark = (c, k) => '#' + _c.set(c).multiplyScalar(k).getHexString();
/* A four-sided roof coming to a point (towers) or, over a long block, to a short ridge. */
function hipRoof(K, o) {
  const { cx, cz, w, d, y, h, col } = o,
    a = w / 2 + 0.6,
    b = d / 2 + 0.6,
    rx = Math.max(0, a - b) * 0.95,
    rz = Math.max(0, b - a) * 0.95,
    v = [
      [-a, 0, b],
      [a, 0, b],
      [a, 0, -b],
      [-a, 0, -b],
      [-rx, h, rz],
      [rx, h, rz],
      [rx, h, -rz],
      [-rx, h, -rz],
    ],
    pos = [];
  for (const [p, q, r, s] of [
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
  ])
    for (const i of [p, q, r, p, r, s]) pos.push(...v[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  K.roof.add(g, col, { x: cx, y, z: cz }, { flat: true, slope: true, uv: 2 });
  K.wood.add(P.box(2 * a + 0.04, 0.16, 2 * b + 0.04), o.trim, { x: cx, y: y - 0.06, z: cz }, { uv: 2 }); // the eaves
  if (Q.lite) return;
  if (rx || rz) K.wood.add(P.box(2 * rx + 0.3, 0.18, 2 * rz + 0.3), o.trim, { x: cx, y: y + h, z: cz }, { uv: 2 });
  else {
    K.plain.add(P.cyl(0.05, 0.08, 0.7, 6), IRON, { x: cx, y: y + h + 0.25, z: cz });
    K.plain.add(P.ball(0.14, 8, 6), BRASS, { x: cx, y: y + h + 0.6, z: cz }, { gloss: 0.6 });
  }
}
// A chimney: the stack, a wider cap and two clay pots.
function chimney(K, x, z, y0, y1, col) {
  K.stone.add(P.box(0.95, y1 - y0, 0.85), col, { x, y: (y0 + y1) / 2, z }, { uv: 1.8 });
  K.stone.add(P.box(1.18, 0.2, 1.08), col, { x, y: y1, z }, { uv: 1.8 });
  if (!Q.lite) for (const s of [-1, 1]) K.plain.add(P.cyl(0.15, 0.19, 0.45, 8), '#b06a48', { x: x + s * 0.24, y: y1 + 0.3, z });
}
// Where logs cross at a corner of a log house: their round ends, standing out by turns.
function logEnds(K, cx, cz, w, d, h, col) {
  if (Q.lite || (Q.outline || 0) < 2) return;
  const n = Math.round(h / 0.5);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      for (let i = 0; i < n; i++) {
        const y = ((i + 0.5) * h) / n,
          x = cx + sx * (w / 2 - 0.05),
          z = cz + sz * (d / 2 - 0.05),
          out = i % 2;
        K.wood.add(
          P.cyl(0.24, 0.24, 0.5, 7),
          col,
          out ? { x: x + sx * 0.2, y, z, rz: Math.PI / 2 } : { x, y, z: z + sz * 0.2, rx: Math.PI / 2 },
          { uv: 1 },
        );
        K.plain.add(
          P.cyl(0.17, 0.17, 0.02, 7),
          '#c89a62',
          out ? { x: x + sx * 0.455, y, z, rz: Math.PI / 2 } : { x, y, z: z + sz * 0.455, rx: Math.PI / 2 },
          { ink: 0 },
        );
      }
}

/* ---------- light ---------- */
/* A lantern hanging at (x, y, z), y its middle: a cap, a glowing glass in four posts, a base. */
function lantern(K, x, y, z, s) {
  s = s || 1;
  K.glow.add(P.box(0.24 * s, 0.32 * s, 0.24 * s), 0xffd27a, { x, y, z });
  K.lamps.push(x, y, z);
  if (Q.lite) return;
  K.plain.add(P.cone(0.26 * s, 0.2 * s, 4), IRON, { x, y: y + 0.27 * s, z, ry: Math.PI / 4 });
  K.plain.add(P.box(0.34 * s, 0.05 * s, 0.34 * s), IRON, { x, y: y - 0.18 * s, z });
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    K.plain.add(P.box(0.035 * s, 0.34 * s, 0.035 * s), IRON, { x: x + a * 0.13 * s, y, z: z + b * 0.13 * s });
  K.plain.add(new THREE.TorusGeometry(0.06 * s, 0.014 * s, 4, 8), IRON, { x, y: y + 0.42 * s, z });
}

/* ---------- what a house is: the sign over its door ----------
   Each picture is a few plain shapes that say the trade at a glance, standing out from a painted board on both sides.
   ICONS[id](add): add(geometry, colour, x, y, z, turn about z) in the board's own frame, about a metre across. */
const disc = (r, d) => raw(P.cyl(r, r, d, 14)).rotateX(Math.PI / 2);
const ICONS = {
  // a foaming mug
  inn(add) {
    add(P.box(0.36, 0.42, 0.12), '#d8963c', -0.05, -0.05);
    for (const x of [-0.17, -0.05, 0.07]) add(P.box(0.03, 0.4, 0.14), '#8a5a2c', x, -0.05);
    add(new THREE.TorusGeometry(0.12, 0.035, 5, 10), '#d8963c', 0.2, -0.05);
    for (const [x, y, r] of [
      [-0.18, 0.2, 0.1],
      [-0.05, 0.24, 0.12],
      [0.09, 0.2, 0.1],
    ])
      add(P.ball(r, 8, 6), '#fff6e0', x, y);
  },
  // a crown: whoever leads the town
  hall(add) {
    add(P.box(0.58, 0.16, 0.12), '#f2c84a', 0, -0.2);
    for (const [x, h] of [
      [-0.24, 0.3],
      [0, 0.4],
      [0.24, 0.3],
    ]) {
      add(P.cone(0.13, h, 4), '#f2c84a', x, -0.12 + h / 2);
      add(P.ball(0.05, 8, 6), '#e04a3a', x, -0.1 + h);
    }
  },
  // a pair of scales
  shop(add) {
    add(P.box(0.04, 0.56, 0.08), BRASS, 0, 0);
    add(P.box(0.7, 0.045, 0.08), BRASS, 0, 0.24);
    add(P.box(0.3, 0.05, 0.1), BRASS, 0, -0.28);
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) add(P.box(0.018, 0.3, 0.03), BRASS, s * 0.31 + q * 0.06, 0.1, 0, q * 0.4);
      add(new THREE.SphereGeometry(0.15, 10, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), BRASS, s * 0.31, -0.02);
    }
  },
  // an anvil under a hammer
  smith(add) {
    add(P.box(0.5, 0.13, 0.12), '#4a4e58', 0.02, -0.08);
    add(P.cone(0.075, 0.22, 6), '#4a4e58', -0.32, -0.07, 0, Math.PI / 2);
    add(P.box(0.18, 0.14, 0.1), '#4a4e58', 0.02, -0.2);
    add(P.box(0.36, 0.08, 0.12), '#4a4e58', 0.02, -0.3);
    add(P.box(0.05, 0.42, 0.07), '#8a5a34', 0.16, 0.18, 0, -0.9);
    add(P.box(0.13, 0.24, 0.13), '#8a909c', -0.02, 0.24, 0, -0.9 + Math.PI / 2);
  },
  // a mortar with its pestle, and a green leaf
  healer(add) {
    add(
      loft(
        [
          { y: 0.06, r: 0.24, rz: 0.1 },
          { y: -0.12, r: 0.2, rz: 0.09 },
          { y: -0.24, r: 0.09, rz: 0.06 },
          { y: -0.3, r: 0.17, rz: 0.08 },
        ],
        { seg: 12, top: true, bottom: true },
      ),
      '#e8e2d4',
      0,
      0,
    );
    add(P.cyl(0.04, 0.055, 0.42, 7), '#b08a5a', 0.14, 0.18, 0, -0.5);
    for (const [x, a] of [
      [-0.16, 0.5],
      [-0.04, 0.05],
    ])
      add(
        sculpt(8, 5, (p, q, r) => [p * 0.08, q * 0.2, r * 0.05]),
        '#4f9a48',
        x,
        0.24,
        0,
        a,
      );
  },
  // a sun with its rays: the god's house
  temple(add) {
    add(disc(0.2, 0.1), '#f2c84a', 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      add(P.cone(0.065, i % 2 ? 0.14 : 0.2, 4), '#f2c84a', Math.sin(a) * 0.32, Math.cos(a) * 0.32, 0, -a);
    }
  },
  // a round shield before two crossed swords, their hilts below it
  trainer(add) {
    add(disc(0.235, 0.06), '#e0b040', 0, 0.05, 0.05);
    add(disc(0.195, 0.08), '#c03a2c', 0, 0.05, 0.05);
    add(disc(0.065, 0.13), '#e0b040', 0, 0.05, 0.05);
    for (const s of [-1, 1]) {
      const a = s * 0.78,
        at = (d) => [Math.sin(a) * -d, Math.cos(a) * d + 0.05]; // d along the blade from the shield's middle
      add(P.box(0.06, 0.72, 0.035), '#dfe4ec', ...at(0.06), 0, a);
      add(raw(P.cone(0.042, 0.1, 4).rotateY(Math.PI / 4)), '#dfe4ec', ...at(0.47), 0, a);
      add(P.box(0.22, 0.05, 0.07), '#e0b040', ...at(-0.3), 0, a);
      add(P.box(0.05, 0.14, 0.06), '#7a4a2c', ...at(-0.39), 0, a);
      add(P.ball(0.045, 7, 5), '#e0b040', ...at(-0.48), 0);
    }
  },
  // a map: green land and blue sea on parchment with rolled ends, a dotted road, a red cross
  mapmaker(add) {
    add(P.box(0.7, 0.56, 0.05), '#f4e6bc', 0, 0);
    for (const s of [-1, 1]) add(raw(P.cyl(0.055, 0.055, 0.78, 8).rotateZ(Math.PI / 2)), '#c8a860', 0, s * 0.3);
    const flat = (w, h) => sculpt(9, 6, (p, q, r) => [p * w * (1 + 0.2 * q), q * h, r * 0.035]);
    add(flat(0.17, 0.17), '#6aa84f', -0.13, 0.03);
    add(flat(0.13, 0.08), '#4a90c0', 0.18, -0.14);
    for (let i = 0; i < 4; i++) add(P.box(0.05, 0.03, 0.09), '#5a3a20', -0.12 + i * 0.085, -0.04 + i * 0.045, 0, 0.5);
    for (const a of [0.8, -0.8]) add(P.box(0.055, 0.24, 0.1), '#d02a20', 0.22, 0.13, 0, a);
  },
  // a horseshoe
  stable(add) {
    add(new THREE.TorusGeometry(0.22, 0.055, 6, 16, Math.PI * 1.5), '#9aa0ac', 0, 0.02, 0, -Math.PI * 0.25);
    for (const s of [-1, 1]) add(P.box(0.13, 0.08, 0.13), '#9aa0ac', s * 0.17, -0.17);
  },
};
const BOARD = {
  hall: '#6a2c3c',
  inn: '#3f5f8a',
  shop: '#7a3230',
  smith: '#e2c890',
  healer: '#2f5a4a',
  temple: '#34487e',
  trainer: '#28384e',
  mapmaker: '#3c5a78',
  stable: '#7a4a2c',
};
/* The sign itself, hung from a bracket: its board's middle at (0, y, 0), swinging clear of the wall behind it (-z). */
function signOf(id, scale) {
  const icon = ICONS[id];
  if (!icon) return null;
  const k = kit(),
    b = BOARD[id] || '#5a4030',
    s = scale || 1;
  k.add(P.box(1.0, 1.0, 0.07), b);
  for (const [w, h, x, y] of [
    [1.12, 0.08, 0, 0.5],
    [1.12, 0.08, 0, -0.5],
    [0.08, 1.08, 0.52, 0],
    [0.08, 1.08, -0.52, 0],
  ])
    k.add(P.box(w, h, 0.13), '#5a3c24', { x, y });
  for (const f of [0, Math.PI])
    icon((geo, col, x, y, z, a) =>
      k.add(
        raw(geo)
          .rotateZ(a || 0)
          .translate(x, y, 0.075 + (z || 0))
          .rotateY(f),
        col,
        null,
        { ink: 0 },
      ),
    );
  for (const x of [-0.32, 0.32]) k.add(P.cyl(0.02, 0.02, 0.24, 5), IRON, { x, y: 0.64 });
  k.add(P.box(1.3, 0.07, 0.07), IRON, { y: 0.77 });
  k.add(P.box(0.06, 0.06, 0.5), IRON, { y: 0.77, z: -0.25 });
  const m = new THREE.Mesh(k.build(), kitMat());
  addOutline(m, 1, 60);
  m.scale.setScalar(s);
  m.castShadow = true;
  return m;
}
export {
  BRASS,
  ICONS,
  IRON,
  NIGHT,
  chimney,
  dark,
  doorAt,
  face,
  fine,
  gableRoof,
  glassMat,
  hipRoof,
  lantern,
  logEnds,
  signOf,
  snowSheet,
  turn,
  windowAt,
};
