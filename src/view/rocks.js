/* Rocks, and the small things of the land (commission 10).

   - ROCKS lie tile by tile where they always did (scene.js), in three details like the trees: close ones have planes,
     cracks and corners, far ones twenty faces. What lies up on them says what land it is: snow in the cold, moss in the
     green lands, bare stone where it is hot. The great ones stand as spires in strata.
   - THE SCATTER is what grows and lies within a few dozen metres of the traveller besides grass (grass.js): stones,
     shrubs, flowers, ferns, stumps and fallen logs, toadstools, cactus, driftwood. Which of them, and how many, is the
     land's own (LANDS). Placed from where each patch is in the world, so nothing moves as you walk; only a picture. */
import { countryOf, rowOf } from './land/country.js';
import * as THREE from 'three';
import { R, mulberry } from './ctx.js';
import { P, gem, kit, kitMat, raw } from './kit.js';
import { patch } from './cel.js';
import { linesOn } from './edges.js';
import { surface } from './paint.js';
import { Q } from './quality.js';
import { grid, sculpt, tube } from './shape.js';
import { dk, tools } from './furniture.js';
import { crag, dice } from './masonry.js';
import { PARTS } from './levelparts.js';
import { asThing, stuffMat } from './things.js';
import { SEEN, inView } from './plants.js';
import { store } from './stores.js';

const PI = Math.PI;
/* ---------- rocks ---------- */
const MODELS = store('rocks', 160);
const kept = (key, make) => {
  key += '|' + Q.label;
  if (MODELS.has(key)) return MODELS.get(key);
  const g = make();
  g.kept = true;
  g.dispose = () => {};
  MODELS.set(key, g);
  return g;
};
// a stone about a metre across, d: 2 close, 1 mid, 0 far
const rockModel = (d) =>
  kept('rock' + d, () => {
    const k = kit();
    k.add(boulder(d === 2 && !Q.lite ? 2 : d ? 1 : 0), 0xffffff, {}, { flat: true, uv: 3.2, ink: 0 });
    return k.build();
  });
/* A boulder: a ball cut by planes, so that it has faces and corners like broken rock whatever way up it lies. */
function boulder(detail) {
  const g = gem(detail),
    p = g.attributes.position,
    r = dice(77),
    cuts = [];
  for (let i = 0; i < 11; i++) {
    const a = r() * 2 * PI,
      y = r() * 2 - 1,
      q = Math.sqrt(1 - y * y);
    cuts.push([Math.cos(a) * q, y, Math.sin(a) * q, 0.66 + r() * 0.22]);
  }
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const w = 1 + 0.1 * Math.sin(x * 3 + 1.3) * Math.cos(z * 2.7) + 0.05 * Math.sin(y * 5);
    (x *= w), (y *= w), (z *= w);
    for (const [cx, cy, cz, d] of cuts) {
      const over = x * cx + y * cy + z * cz - d;
      if (over > 0) (x -= cx * over), (y -= cy * over), (z -= cz * over);
    }
    p.setXYZ(i, x * 1.12, y * 1.0, z * 1.12);
  }
  return raw(g);
}
/* A spire: a stack of ledges a little out of line, one unit across and two high (its instance is stretched about four
   times upward), its foot in the ground. */
const spireModel = (d) =>
  kept('spire' + d, () => {
    const k = kit(),
      r = dice(5),
      n = d ? 7 : 4;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        w = (1.05 - 0.48 * t) * (0.9 + r() * 0.2) * (i === n - 2 ? 0.8 : 1),
        h = (d ? 2.3 : 1.7) / n,
        g = crag(1, 1, 1, i * 3 + 2, 0.5);
      if (!d) g.copy(raw(gem(0)));
      k.add(
        g.scale(w, h, w * 0.92),
        dk(0xffffff, 0.92 + (i % 2) * 0.1),
        { x: (r() - 0.5) * 0.16, y: -0.95 + t * 1.85, z: (r() - 0.5) * 0.16, ry: r() * 3 },
        { flat: true, uv: 1.6, ink: 0 },
      );
    }
    return k.build();
  });
// what lies on top of a stone: snow, moss or nothing, as the land's climate has it
const CAPS = { cold: [0xb4c2d4, 0.5], wet: [0x7f9c52, 0.72], temperate: [0x86a058, 0.8] };
const climate = (b) => (b.parts && b.parts.climate) || { salt: 'hot', moor: 'wet', taiga: 'cold' }[b.id] || 'temperate';
function rockMat(b, colour, close) {
  const cap = CAPS[climate(b)],
    m = kitMat({ color: colour, map: close && !Q.lite ? surface('rock') : null }, { edge: close && linesOn() ? 0.02 : 0 });
  if (!cap) return m;
  return patch(m, 'cap', (sh) => {
    sh.uniforms.capC = { value: new THREE.Color(cap[0]) };
    sh.uniforms.capE = { value: cap[1] };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCap;').replace(
      '#include <project_vertex>',
      `#include <project_vertex>
#ifdef USE_INSTANCING
  mat3 capM = mat3(instanceMatrix);
  vCap = normalize(capM * (normal / vec3(dot(capM[0], capM[0]), dot(capM[1], capM[1]), dot(capM[2], capM[2])))).y;
#else
  vCap = normal.y;
#endif`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vCap; uniform vec3 capC; uniform float capE;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, capC, step(capE, vCap));',
      );
  });
}

/* ---------- the scatter ---------- */
// a mass of leaves: a rounded lump with leaf points standing out of it
const lump = (T, x, y, z, s, c, r) => {
  T.p(
    sculpt(18, 11, (a, b, e) => {
      const k = s * (0.86 + 0.14 * Math.sin(a * 9 + x * 7) * Math.sin(e * 9 + z * 5) + 0.1 * Math.sin(b * 11));
      return [a * k, Math.max(-0.3, b) * k * 0.86, e * k];
    }),
    c,
    { x, y, z },
    { edge: 0 },
  );
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4,
      up = 0.08 + 0.88 * ((i * 0.618) % 1),
      q = Math.sqrt(1 - up * up);
    T.p(
      raw(P.cone(0.1 * s + 0.03, 0.34 * s, 4).scale(1, 1, 0.35)),
      dk(c, [0.88, 1.12, 1.24][i % 3]),
      {
        x: x + Math.cos(a) * q * s * 0.95,
        y: y + up * s * 0.82,
        z: z + Math.sin(a) * q * s * 0.95,
        rz: -Math.cos(a) * q * 1.1,
        rx: Math.sin(a) * q * 1.1,
      },
      { edge: 0, ink: 0 },
    );
  }
};
const SCATTER = {
  stones(T, r, o) {
    for (let i = 0; i < 5; i++) {
      const s = [0.42, 0.26, 0.2, 0.13, 0.1][i],
        a = i * 2.2 + r();
      T.s(
        crag(s, s * 0.72, s * 0.9, i * 4.1, 0),
        dk(o.stone, 0.92 + r() * 0.2),
        { x: i ? Math.cos(a) * (0.35 + i * 0.1) : 0, y: s * 0.28, z: i ? Math.sin(a) * (0.35 + i * 0.1) : 0, ry: a },
        { flat: true },
      );
    }
  },
  shrub(T, r, o) {
    for (const [x, z, s] of [
      [0, 0, 0.46],
      [0.42, 0.12, 0.33],
      [-0.36, 0.2, 0.3],
      [0.05, -0.38, 0.3],
    ])
      lump(T, x, s * 0.5, z, s, dk(o.leaf, 0.9 + r() * 0.2), r);
  },
  berries(T, r, o) {
    SCATTER.shrub(T, r, o);
    for (let i = 0; i < 12; i++) {
      const a = r() * 6.28;
      T.p(
        P.ball(0.035, 6, 5),
        0xd8384a,
        { x: Math.cos(a) * 0.44, y: 0.22 + r() * 0.36, z: Math.sin(a) * 0.44 },
        { edge: 0, ink: 0 },
      );
    }
  },
  dry(T, r) {
    // a dry bush: bare twigs fanned from one foot
    for (let i = 0; i < 11; i++) {
      const a = i * 0.57 + r() * 0.3,
        l = 0.42 + r() * 0.35,
        out = 0.35 + r() * 0.4;
      T.p(
        tube(
          [
            [0, 0, 0, 0.028],
            [Math.cos(a) * out * 0.4, l * 0.55, Math.sin(a) * out * 0.4, 0.018],
            [Math.cos(a + 0.25) * out, l, Math.sin(a + 0.25) * out, 0.006],
          ],
          { seg: 4, smooth: 2 },
        ),
        i % 2 ? 0x9a7a4e : 0xb8965e,
        {},
        { edge: 0, ink: 0 },
      );
      T.p(
        raw(P.cone(0.05, 0.14, 4).scale(1, 1, 0.4)),
        0xc8b070,
        { x: Math.cos(a + 0.25) * out, y: l, z: Math.sin(a + 0.25) * out, rz: -Math.cos(a) * 0.8, rx: Math.sin(a) * 0.8 },
        { edge: 0, ink: 0 },
      );
    }
  },
  cactus(T, r) {
    // a ribbed column with two arms, its spines pale, a flower at the top
    const G = 0x5f9458,
      fold = (n) => (a, b, e) => 1 + 0.1 * Math.cos(Math.atan2(e, a) * n),
      col = (x, z, rr, y0, y1) =>
        T.p(
          sculpt(18, 9, (a, b, e) => {
            const q = fold(9)(a, b, e),
              t = (b + 1) / 2,
              k = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 6))));
            return [
              (a / Math.max(0.05, Math.hypot(a, e))) * rr * k * q,
              y0 + t * (y1 - y0),
              (e / Math.max(0.05, Math.hypot(a, e))) * rr * k * q,
            ];
          }),
          G,
          { x, z },
          { edge: 0 },
        );
    col(0, 0, 0.2, -0.1, 1.55);
    for (const [s, y, up] of [
      [1, 0.6, 0.62],
      [-1, 0.85, 0.5],
    ]) {
      T.p(
        tube(
          [
            [s * 0.12, y, 0, 0.1],
            [s * 0.42, y, 0, 0.11],
            [s * 0.47, y + 0.16, 0, 0.11],
          ],
          { seg: 9, smooth: 3 },
        ),
        G,
        {},
        { edge: 0 },
      );
      col(s * 0.47, 0, 0.115, y + 0.08, y + up);
    }
    T.p(P.cone(0.09, 0.13, 6), 0xf0709a, { y: 1.6 }, { flat: true, edge: 0 });
  },
  pear(T, r) {
    // a prickly pear: flat pads growing one out of another
    const pad = (x, y, z, s, ry, rz) => {
      T.p(
        sculpt(12, 8, (a, b, e) => [a * s * 0.8, b * s, e * s * 0.2]),
        dk(0x6fa060, 0.9 + r() * 0.2),
        { x, y, z, ry, rz },
        { edge: 0 },
      );
      T.p(P.ball(0.05, 7, 5), 0xd84a6a, { x: x - Math.sin(rz) * s, y: y + Math.cos(rz) * s, z }, { edge: 0, ink: 0 });
    };
    pad(0, 0.24, 0, 0.3, 0.3, 0);
    pad(0.2, 0.62, 0.02, 0.22, 0.6, -0.5);
    pad(-0.2, 0.6, 0.05, 0.24, 0, 0.45);
    pad(0.02, 0.3, 0.26, 0.24, 1.5, 0.1);
    pad(-0.34, 0.95, 0.06, 0.16, 0.4, 0.3);
  },
  flowers(T, r, o) {
    PARTS.flowers(T, r, o);
  },
  fern(T, r, o) {
    // fronds arching out of one crown, each a row of leaflets shrinking to a curled tip
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + r() * 0.25,
        l = 0.55 + r() * 0.25,
        up = 0.42 + r() * 0.2,
        n = 9;
      T.p(
        grid(3, n, false, (q, k) => {
          const t = k / n,
            w = (q - 1) * 0.12 * Math.sin(PI * Math.min(1, t * 0.86 + 0.14)) * (k % 2 ? 1 : 0.55),
            d = 0.04 + t * l,
            y = up * Math.sin(Math.min(1, t * 1.15) * PI * 0.72) * (1 - 0.25 * t) + Math.abs(q - 1) * -0.03;
          return [Math.cos(a) * d - Math.sin(a) * w, y, Math.sin(a) * d + Math.cos(a) * w];
        }),
        dk(o.leaf, 0.88 + (i % 3) * 0.13),
        {},
        { edge: 0, ink: 0 },
      );
    }
  },
  toadstools(T) {
    for (const [x, z, h, s] of [
      [0, 0, 0.24, 0.17],
      [0.22, 0.1, 0.16, 0.11],
      [-0.15, 0.2, 0.12, 0.09],
    ]) {
      T.p(P.cyl(s * 0.26, s * 0.36, h, 8), 0xf2e8d4, { x, y: h / 2, z }, { edge: 0 });
      T.p(
        sculpt(12, 6, (a, b, e) => [a * s, Math.max(-0.12, b) * s * 0.75, e * s]),
        0xc8402e,
        { x, y: h, z },
        { edge: 0 },
      );
      for (let i = 0; i < 5; i++)
        T.p(
          P.ball(s * 0.14, 6, 4),
          0xfaf4e8,
          { x: x + Math.cos(i * 1.4) * s * 0.55, y: h + s * 0.58, z: z + Math.sin(i * 1.4) * s * 0.55, sy: 0.5 },
          { edge: 0, ink: 0 },
        );
    }
  },
  stump(T, r) {
    T.w(P.cyl(0.3, 0.38, 0.42, 12), 0x7a5a3e, { y: 0.2 });
    T.w(P.cyl(0.27, 0.27, 0.02, 12), 0xd8b482, { y: 0.42 });
    for (const q of [0.18, 0.09])
      T.p(raw(new THREE.TorusGeometry(q, 0.008, 3, 14).rotateX(PI / 2)), 0xa8804e, { y: 0.432 }, { edge: 0, ink: 0 });
    for (let i = 0; i < 5; i++)
      T.w(
        tube(
          [
            [Math.cos(i * 1.26) * 0.25, 0.16, Math.sin(i * 1.26) * 0.25, 0.1],
            [Math.cos(i * 1.26 + 0.2) * 0.68, -0.03, Math.sin(i * 1.26 + 0.2) * 0.68, 0.03],
          ],
          { seg: 6 },
        ),
        0x6e5036,
        {},
        { edge: 0 },
      );
    T.p(
      sculpt(10, 5, (a, b, e) => [a * 0.2, b * 0.09, e * 0.16]),
      0x7f9c52,
      { x: 0.26, y: 0.32, z: 0.1, rz: -0.9 },
      { edge: 0 },
    );
  },
  log(T) {
    T.w(raw(P.cyl(0.2, 0.25, 2.2, 11).rotateZ(PI / 2)), 0x7a5a40, { y: 0.2 }, { uv: 1.4 });
    for (const s of [-1, 1])
      T.w(raw(P.cyl(s > 0 ? 0.18 : 0.22, s > 0 ? 0.18 : 0.22, 0.02, 11).rotateZ(PI / 2)), 0xd0a878, { x: s * 1.1, y: 0.2 });
    T.w(
      tube(
        [
          [0.3, 0.3, 0, 0.07],
          [0.45, 0.62, 0.12, 0.04],
        ],
        { seg: 6 },
      ),
      0x6e5036,
      {},
    );
    T.p(
      sculpt(12, 5, (a, b, e) => [a * 0.6, b * 0.1, e * 0.19]),
      0x7f9c52,
      { x: -0.35, y: 0.38 },
      { edge: 0 },
    );
  },
  drift(T, r) {
    // a low drift of snow with a twig out of it
    T.p(
      sculpt(14, 6, (a, b, e) => [a * 0.95, Math.max(-0.1, b) * 0.24 * (1 - 0.35 * a), e * 0.55]),
      0xaebccf,
      {},
      { edge: 0 },
    );
    T.p(
      tube(
        [
          [0.1, 0, 0, 0.02],
          [0.2, 0.4, 0.05, 0.012],
          [0.12, 0.62, 0.1, 0.005],
        ],
        { seg: 4, smooth: 2 },
      ),
      0x5a4a40,
      {},
      { edge: 0, ink: 0 },
    );
    T.p(
      tube(
        [
          [0.17, 0.3, 0.04, 0.012],
          [0.36, 0.5, 0, 0.004],
        ],
        { seg: 4 },
      ),
      0x5a4a40,
      {},
      { edge: 0, ink: 0 },
    );
  },
  charred(T, r) {
    T.p(
      tube(
        [
          [0, -0.1, 0, 0.16],
          [0.03, 0.5, 0, 0.11],
          [0.12, 0.95, 0.05, 0.03],
        ],
        { seg: 7 },
      ),
      0x2c2628,
      {},
      { flat: true },
    );
    T.p(
      tube(
        [
          [0.03, 0.45, 0, 0.05],
          [-0.3, 0.8, 0.1, 0.012],
        ],
        { seg: 5 },
      ),
      0x2c2628,
      {},
    );
    for (let i = 0; i < 4; i++)
      T.p(
        raw(P.cone(0.09, 0.4 - i * 0.06, 4)),
        0x3a3440,
        { x: Math.cos(i * 1.7) * 0.5, y: 0.12, z: Math.sin(i * 1.7) * 0.5, rz: Math.cos(i) * 0.4 },
        { flat: true, gloss: 0.8 },
      );
  },
  rushes(T) {
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7,
        d = 0.05 + (i % 3) * 0.07,
        h = 0.7 + (i % 4) * 0.13;
      T.p(
        tube(
          [
            [Math.cos(a) * d, 0, Math.sin(a) * d, 0.02],
            [Math.cos(a) * d * 2.2, h, Math.sin(a) * d * 2.2, 0.008],
          ],
          { seg: 4 },
        ),
        i % 2 ? 0x7a9a4a : 0x8fae58,
        {},
        { edge: 0, ink: 0 },
      );
      if (i % 3 === 0)
        T.p(
          P.cyl(0.032, 0.032, 0.17, 7),
          0x7a4e2c,
          { x: Math.cos(a) * d * 2.1, y: h * 0.94, z: Math.sin(a) * d * 2.1 },
          { edge: 0, ink: 0 },
        );
    }
  },
};
/* What lies about in a land of each climate, in the open and in a wood: names, and how often (a patch of 6 m holds one
   with the chance of all together). */
const LANDS = {
  temperate: {
    open: { stones: 0.09, shrub: 0.09, berries: 0.03, flowers: 0.13 },
    wood: { shrub: 0.1, fern: 0.16, stump: 0.05, log: 0.05, toadstools: 0.08, stones: 0.05 },
  },
  wet: {
    open: { stones: 0.1, rushes: 0.12, shrub: 0.06, fern: 0.08, flowers: 0.05 },
    wood: { fern: 0.2, log: 0.06, stump: 0.05, toadstools: 0.1 },
  },
  steppe: { open: { stones: 0.1, dry: 0.12, flowers: 0.06, shrub: 0.03 }, wood: { dry: 0.12, stones: 0.08, stump: 0.05 } },
  hot: {
    open: { stones: 0.09, dry: 0.09, cactus: 0.045, pear: 0.045 },
    wood: { dry: 0.16, cactus: 0.06, pear: 0.06, stones: 0.06 },
  },
  ashen: { open: { stones: 0.12, charred: 0.08, dry: 0.04 }, wood: { charred: 0.14, stones: 0.1 } },
  cold: { open: { stones: 0.08, drift: 0.13 }, wood: { drift: 0.1, stump: 0.06, log: 0.05, stones: 0.05 } },
};
const LEAF = {
  temperate: 0x5f9440,
  wet: 0x4f8a4c,
  steppe: 0x98984a,
  hot: 0x9a9448,
  ashen: 0x6a6a4a,
  cold: 0x5a7a5e,
  salt: 0x9a9a7c,
  moor: 0x6b7a40,
};
const REACH_AT = { Low: [34, 0.75], Medium: [46, 1], High: [70, 1] }; // metres round the traveller, and the share of it all
const OPTS = (c) => ({
  leaf: rowOf(LEAF, c),
  grass: rowOf(LEAF, c),
  stone: { hot: 0xb89a74, cold: 0x98a4b0, ashen: 0x5c5860, steppe: 0xa89a80, salt: 0xc8bca4, taiga: 0x98a4b0 }[c] || 0x98948a,
  c: 0x98948a,
});
const scatterModel = (name, c) =>
  kept('scatter:' + name + c, () => {
    const k = kit(),
      T = tools(k);
    T.weed = (g, col, e) => T.p(g, col, e || {}, { edge: 0, ink: 0 }); // (on land it does not sway as in water)
    SCATTER[name](T, dice(name.length * 7 + 1), OPTS(c));
    return asThing(k.build());
  });
// (commission 15) stones and flowers have their own way now (land/stones.js, land/turf.js), and bushes mostly stand with the trees
const FEWER = { flowers: 0, stones: 0, shrub: 0.35, berries: 0.7 };
const EXTRA = {}; // what land/small.js adds
const landsNow = () => {
  if (Q.lite) return LANDS;
  const out = {};
  for (const c of ['salt', 'moor', 'taiga']) if (EXTRA[c]) out[c] = { open: { ...EXTRA[c].open }, wood: { ...EXTRA[c].wood } };
  for (const c in LANDS) {
    out[c] = {};
    for (const w of ['open', 'wood']) {
      out[c][w] = {};
      for (const n in LANDS[c][w]) if (FEWER[n] !== 0) out[c][w][n] = LANDS[c][w][n] * (FEWER[n] || 1);
      const more = (EXTRA[c] && EXTRA[c][w]) || {};
      for (const n in more)
        if (more[n]) out[c][w][n] = more[n];
        else delete out[c][w][n];
    }
  }
  return out;
};
/* The scatter of one land: adds its meshes to `group` and returns { update(x, z, force) }, or null. ok(x, z): whether
   anything may lie there. */
function makeScatter(group, T, seed, ok) {
  const rs = REACH_AT[Q.label];
  if (!rs) return null;
  const LANDS = landsNow(),
    [rad, share] = rs,
    CELL = 6,
    lands = T.land.biomes.map((b) => (LANDS[countryOf(b)] ? countryOf(b) : climate(b))),
    sets = {},
    cells = (Math.PI * rad * rad) / (CELL * CELL); // room for as many as could ever lie in sight
  for (const c of new Set(lands))
    for (const where of ['open', 'wood'])
      for (const name in LANDS[c][where]) {
        const key = name + ':' + (/shrub|berries|flowers|fern|stones/.test(name) ? c : '');
        LANDS[c].keys = LANDS[c].keys || {};
        LANDS[c].keys[name] = key;
        if (sets[key]) continue;
        const g = scatterModel(name, c),
          often = Math.max(...Object.values(LANDS).map((l) => Math.max(l.open[name] || 0, l.wood[name] || 0))),
          most = Math.ceil(24 + cells * often * share * 1.7 * 1.3),
          m = new THREE.InstancedMesh(g, stuffMat(), most);
        m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3);
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        m.frustumCulled = false;
        m.count = 0;
        m.userData.near = true; // casts a shadow (scene.js)
        m.userData.grass = true;
        group.add(m);
        sets[key] = { m, n: 0, M: new Float32Array(most * 16), C: new Float32Array(most * 3) }; // (M, C: all that lie about, seen or not)
      }
  const mat = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    v = new THREE.Vector3(),
    sc = new THREE.Vector3();
  let at = null,
    eye = -1;
  /* What is in view goes first and is all the eye draws; then what lies so near that its shade may fall into view (shadows.js). A
     phone sees a tenth of what lies round it. */
  const sort = () => {
    eye = SEEN.n;
    for (const k in sets) {
      const { m, n, M, C } = sets[k],
        most = Q.cascades ? 45 : Infinity,
        A = m.instanceMatrix.array,
        B = m.instanceColor.array;
      let j = 0,
        seen = 0;
      for (const wanted of [true, false]) {
        for (let i = 0; i < n; i++) {
          const dx = M[i * 16 + 12] - at.x,
            dz = M[i * 16 + 14] - at.z;
          if (inView(dx, dz) !== wanted || (!wanted && Math.hypot(dx, dz) > most)) continue;
          for (let q = 0; q < 16; q++) A[j * 16 + q] = M[i * 16 + q];
          for (let q = 0; q < 3; q++) B[j * 3 + q] = C[i * 3 + q];
          j++;
        }
        if (wanted) seen = j;
      }
      m.count = seen;
      m.userData.shade = [j, j, j];
      m.layers.mask = j ? 1 : 0;
      for (const [b, w] of [
        [m.instanceMatrix, 16],
        [m.instanceColor, 3],
      ]) {
        b.clearUpdateRanges();
        if (j) b.addUpdateRange(0, j * w), (b.needsUpdate = true);
      }
    }
  };
  return {
    update(px, pz, force) {
      if (!force && at && Math.abs(at.x - px) + Math.abs(at.z - pz) < 5) return eye === SEEN.n ? undefined : sort();
      at = { x: px, z: pz };
      for (const k in sets) sets[k].n = 0;
      for (let j = Math.floor((pz - rad) / CELL); j <= Math.floor((pz + rad) / CELL); j++)
        for (let i = Math.floor((px - rad) / CELL); i <= Math.floor((px + rad) / CELL); i++) {
          const r = mulberry(
              (seed ^ Math.imul(i + T.land.cx * 1024, 961748927) ^ Math.imul(j + T.land.cy * 1024, 982451653)) | 0,
            ),
            x = (i + r()) * CELL,
            z = (j + r()) * CELL,
            d = Math.hypot(x - px, z - pz);
          if (d > rad) continue;
          const e0 = T.etile(x, z),
            ter = T.land.terrain[e0];
          if (ter === 4 || ter === R.DEEP || ter === 2 || T.level(x, z) > 1.7) continue;
          const c = lands[T.land.biome[e0]],
            list = LANDS[c][ter === 3 ? 'wood' : 'open'];
          let roll = r() / (share * 1.7),
            name = null;
          for (const n in list)
            if ((roll -= list[n]) < 0) {
              name = n;
              break;
            }
          if (!name || !ok(x, z)) continue;
          const m = sets[LANDS[c].keys[name]];
          if (m.n * 3 >= m.C.length) continue;
          // the farthest shrink into the ground rather than stop
          const s = (0.8 + r() * 0.55) * Math.min(1, (rad - d) / (rad * 0.18));
          const y = T.height(x, z);
          if (Math.abs(T.height(x + 1, z) - y) + Math.abs(T.height(x, z + 1) - y) > 0.8) continue; // too steep to lie on
          e.set((r() - 0.5) * 0.1, r() * 6.28, (r() - 0.5) * 0.1);
          q.setFromEuler(e);
          sc.setScalar(Math.max(0.01, s));
          v.set(x, y - 0.05, z);
          mat.compose(v, q, sc);
          mat.toArray(m.M, m.n * 16);
          const t = 0.88 + r() * 0.24;
          m.C.set([t, t, t * 0.97], m.n * 3);
          m.n++;
        }
      sort();
    },
  };
}
export { EXTRA, climate, lump as leafLump, makeScatter, rockMat, rockModel, scatterModel, spireModel, SCATTER };
