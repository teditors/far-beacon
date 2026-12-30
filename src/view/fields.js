/* Fields round the towns (commission 8, "made things"; redrawn in commission 10): the land a town lives from, worked and
   bounded. Round every town in sight lie a handful of fields, squared to the town's streets, on level open ground away
   from water, woods, roads and other places: ploughed in ridges, with a crop of the climate standing in rows on them
   (wheat, barley, millet, cabbages, turnips, flax, beans on poles) or cut for hay and stacked, or lying fallow. Each is
   bounded by what its people build with: a drystone wall in the cold and the wet, a hedge in temperate lands, a mud-brick
   wall in the heat, a post-and-rail fence on the steppe; with a gate standing open on the side toward the town, and
   one scarecrow to a town. View only: the rules know nothing of them, and they never block the way.
   The ground of all the fields is one mesh; crops and boundaries are instanced, in three details like the trees
   (plants.js makeLODs), and crops end some way off, where the ground's own colour says enough. */
import * as THREE from 'three';
import { R, mulberry } from './ctx.js';
import { celMat, patch } from './cel.js';
import { P, kit, raw } from './kit.js';
import { Q } from './quality.js';
import { climateOf } from './buildings.js';
import { dk, tools } from './furniture.js';
import { asThing, stuffMat } from './things.js';
import { loft } from './shape.js';
import { crag, dice } from './masonry.js';
import { makeLODs } from './plants.js';
import { leafLump } from './rocks.js';
import { store } from './stores.js';

const fieldsOn = () => !Q.lite;
const PI = Math.PI;

/* ---------- what stands on them: each a clump of about a metre, d: 2 close, 1 mid ---------- */
const plain = { edge: 0, ink: 0 };
// a stand of corn: stalks leaning a little, each with its ear
const corn = (ear, h, long) => (T, r, d, c) => {
  const n = d > 1 ? 13 : 4;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      q = 0.4 * Math.sqrt((i + 0.5) / n),
      x = Math.sin(a) * q * 0.7,
      z = Math.cos(a) * q * 1.25,
      hh = h * (0.86 + r() * 0.24),
      lx = (r() - 0.5) * 0.28,
      lz = (r() - 0.5) * 0.28,
      wide = d > 1 ? 1 : 2.6;
    T.p(
      raw(P.cone(0.022 * wide, hh, 3)),
      dk(c, 0.82 + r() * 0.2),
      { x: x + (lx * hh) / 2, y: hh / 2, z: z + (lz * hh) / 2, rz: -lx, rx: lz },
      plain,
    );
    T.p(
      raw(d > 1 ? P.ball(1, 5, 4).scale(0.04, long / 2, 0.04) : P.cyl(0.02, 0.09, long * 1.2, 3)),
      dk(ear, 0.9 + r() * 0.25),
      { x: x + lx * hh, y: hh * 0.97, z: z + lz * hh, rz: -lx * 2.4, rx: lz * 2.4 },
      plain,
    );
    if (d > 1 && i % 3 === 0)
      T.p(raw(P.cone(0.03, 0.42, 3).scale(1, 1, 0.3)), dk(c, 0.95), { x: x + 0.1, y: hh * 0.45, z, rz: -0.9, ry: a }, plain);
  }
};
// leaves round a heart, lying open: a cabbage, a turnip's top
const rosette = (T, c, x, z, s, n, up, d, r) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI + r() * 0.4;
    T.p(
      raw(
        P.ball(1, d > 1 ? 7 : 4, d > 1 ? 4 : 3)
          .scale(0.13 * s, 0.03 * s, 0.2 * s)
          .translate(0, 0, 0.17 * s)
          .rotateX(-up),
      ),
      dk(c, i % 2 ? 0.86 : 1.06),
      { x, y: 0.05 * s, z, ry: a },
      { edge: 0 },
    );
  }
};
const PLANTS = {
  wheat: corn(0xecc760, 0.95, 0.2),
  barley: corn(0xdcd08a, 0.8, 0.26),
  millet: corn(0xc88f48, 1.25, 0.3),
  cabbage(T, r, d, c) {
    for (const z of [-0.26, 0.27]) {
      rosette(T, c, (r() - 0.5) * 0.1, z, 0.8, d > 1 ? 7 : 4, 0.3, d, r);
      T.p(P.ball(0.15, d > 1 ? 9 : 5, d > 1 ? 7 : 4), dk(c, 1.24), { y: 0.14, z }, { edge: 0 });
    }
  },
  turnip(T, r, d, c) {
    for (const z of [-0.27, 0.26]) {
      T.p(P.ball(0.09, d > 1 ? 8 : 5, d > 1 ? 6 : 4), 0xb884a8, { y: 0.03, z }, { edge: 0 });
      rosette(T, c, 0, z, 1.05, d > 1 ? 6 : 4, 1.0, d, r);
    }
  },
  flax(T, r, d) {
    const n = d > 1 ? 16 : 7;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        q = 0.42 * Math.sqrt((i + 0.5) / n),
        h = 0.5 + r() * 0.2,
        x = Math.sin(a) * q * 0.75,
        z = Math.cos(a) * q * 1.2;
      T.p(raw(P.cone(d > 1 ? 0.015 : 0.03, h, 3)), 0x7fa05a, { x, y: h / 2, z }, plain);
      T.p(raw(P.ball(d > 1 ? 0.055 : 0.08, 5, 3).scale(1, 0.55, 1)), i % 4 ? 0x6f96dc : 0x9ab6ec, { x, y: h, z }, plain);
    }
  },
  // beans climbing three poles tied at the top
  beans(T, r, d, c) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * 2 * PI;
      T.w(raw(P.cyl(0.018, 0.024, 1.75, 5)), 0x9a7a50, {
        x: Math.sin(a) * 0.17,
        y: 0.84,
        z: Math.cos(a) * 0.17,
        rz: Math.sin(a) * 0.2,
        rx: -Math.cos(a) * 0.2,
      });
    }
    for (let i = 0; i < (d > 1 ? 22 : 8); i++) {
      const t = (i + 0.5) / (d > 1 ? 22 : 8),
        a = i * 2.4,
        q = 0.36 * (1 - t) + 0.06;
      T.p(
        raw(P.ball(1, 5, 3).scale(0.12, 0.03, 0.1)),
        dk(c, 0.85 + r() * 0.35),
        { x: Math.sin(a) * q, y: 0.12 + t * 1.45, z: Math.cos(a) * q, rx: 0.5 * Math.cos(a), rz: -0.5 * Math.sin(a) },
        plain,
      );
      if (d > 1 && i % 4 === 1)
        T.p(
          raw(P.cone(0.02, 0.2, 4)),
          0xa8c060,
          { x: Math.sin(a) * q * 1.15, y: 0.05 + t * 1.4, z: Math.cos(a) * q * 1.15, rx: PI },
          plain,
        );
    }
  },
  // a haycock: a heap built round a pole, raked down in layers
  hay(T, r, d, c) {
    T.p(
      loft(
        [
          { y: 0, r: 0.9 },
          { y: 0.35, r: 1.02 },
          { y: 0.9, r: 0.92 },
          { y: 1.45, r: 0.6 },
          { y: 1.85, r: 0.2 },
          { y: 1.95, r: 0.02 },
        ],
        { seg: d > 1 ? 16 : 8, fold: (a, u) => 1 + 0.05 * Math.sin(a * 7 + u * 9) + 0.04 * Math.sin(a * 13) },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.w(P.cyl(0.03, 0.04, 0.7, 5), 0x7a5c3c, { y: 2.1 });
    if (d > 1)
      for (let i = 0; i < 34; i++) {
        const a = i * 2.4,
          t = (i + 0.5) / 34,
          q = 1.0 * Math.sqrt(1 - t * 0.86);
        T.p(
          raw(P.cone(0.035, 0.5, 3)),
          dk(c, i % 3 ? 0.8 : 1.16),
          { x: Math.sin(a) * q, y: 0.12 + t * 1.45, z: Math.cos(a) * q, rx: PI - 0.45 * Math.cos(a), rz: 0.45 * Math.sin(a) },
          plain,
        );
      }
  },
};
/* ---------- what bounds them: each a length of it, lying along z ---------- */
const BOUND = {
  drystone: {
    step: 1.2,
    make(T, r, d) {
      const C = [0xa29c90, 0x938d80, 0xb0aa9c, 0x8a857a];
      if (d < 2) T.s(P.box(0.5, 0.72, 1.24), 0x9a9488, { y: 0.34 });
      else
        for (let j = 0; j < 3; j++) {
          let z = -0.62;
          while (z < 0.5) {
            const l = 0.26 + r() * 0.26,
              w = 0.56 - j * 0.07;
            T.s(P.box(w + r() * 0.06, 0.255, l - 0.015), C[Math.floor(r() * 4)], {
              x: (r() - 0.5) * 0.05,
              y: 0.12 + j * 0.24,
              z: z + l / 2,
              rz: (r() - 0.5) * 0.06,
              ry: (r() - 0.5) * 0.1,
            });
            z += l;
          }
        }
      // the coping: thin stones on edge, leaning
      const n = d > 1 ? 7 : 3;
      for (let i = 0; i < n; i++)
        T.s(P.box(0.4 + r() * 0.08, 0.24 + r() * 0.09, 1.1 / n), C[Math.floor(r() * 4)], {
          y: 0.83,
          z: ((i + 0.5) / n - 0.5) * 1.2,
          rx: 0.28 + r() * 0.12,
        });
    },
  },
  hedge: {
    step: 1.5,
    make(T, r, d) {
      const c = 0x5a8238;
      if (d < 2)
        for (const z of [-0.42, 0.42])
          T.p(P.blob(0.72, 1), dk(c, z > 0 ? 1 : 0.92), { y: 0.5, z, sx: 0.74, sy: 1.0, sz: 1.05 }, { edge: 0 });
      else
        for (const [z, s, x] of [
          [-0.5, 0.6, 0.05],
          [0.05, 0.68, -0.06],
          [0.55, 0.6, 0.04],
        ])
          leafLump(T, x, 0.36, z, s * 1.12, dk(c, 0.92 + r() * 0.16), r);
      if (d > 1) for (const z of [-0.4, 0.3]) T.w(P.cyl(0.05, 0.07, 0.6, 5), 0x5e4632, { y: 0.1, z });
    },
  },
  mudwall: {
    step: 1.5,
    make(T, r, d) {
      const c = 0xa27f55;
      T.p(P.box(0.46, 0.92, 1.54), c, { y: 0.44 }, { edge: 0 });
      T.p(raw(P.cyl(0.29, 0.29, 1.54, 8).rotateX(PI / 2)), dk(c, 1.08), { y: 0.9, sy: 0.6 }, { edge: 0 });
      if (d < 2) return;
      // where the plaster has come off: bricks
      for (const e of [-1, 1]) {
        const z0 = (r() - 0.5) * 0.8,
          y0 = 0.2 + r() * 0.35;
        for (let i = 0; i < 5; i++)
          T.p(P.box(0.03, 0.1, 0.21), dk(0x80593a, 0.9 + r() * 0.2), {
            x: e * 0.23,
            y: y0 + Math.floor(i / 2) * 0.12,
            z: z0 + (i % 2) * 0.23 + (Math.floor(i / 2) % 2) * 0.11,
          });
      }
    },
  },
  fence: {
    step: 2.4,
    make(T, r, d) {
      T.w(P.box(0.15, 1.45, 0.15), 0x6a5038, { y: 0.55, z: -1.2, rz: (r() - 0.5) * 0.06 });
      for (const y of [0.42, 0.76, 1.08])
        T.w(P.box(0.06, 0.13, 2.5), dk(0x8a6a46, 0.9 + r() * 0.2), {
          x: 0.09,
          y: y + (r() - 0.5) * 0.03,
          rx: (r() - 0.5) * 0.03,
        });
      if (d > 1)
        for (const y of [0.42, 0.76, 1.08]) T.m(P.cyl(0.018, 0.018, 0.03, 5), 0x4a4640, { x: 0.13, y, z: -1.18, rz: PI / 2 });
    },
  },
};
// a five-barred gate, standing open: 4 m wide, its posts either side of the gap (along z)
function gate(T) {
  const W = 0x8a6a46,
    a = 1.15, // how far it is swung
    at = (u, y) => ({ x: Math.sin(a) * u, y, z: -1.95 + Math.cos(a) * u, ry: a });
  for (const z of [-2.05, 2.05]) {
    T.w(P.box(0.24, 1.75, 0.24), 0x6a5038, { y: 0.72, z });
    T.w(raw(P.cone(0.2, 0.16, 4).rotateY(PI / 4)), 0x6a5038, { y: 1.67, z });
  }
  for (let i = 0; i < 5; i++) T.w(P.box(0.05, 0.1, 3.7), dk(W, 0.92 + (i % 3) * 0.06), at(1.95, 0.3 + i * 0.22));
  for (const u of [0.14, 1.95, 3.76]) T.w(P.box(0.08, 1.12, 0.1), dk(W, 0.86), at(u, 0.72));
  T.w(raw(P.box(0.05, 0.09, 3.7).rotateX(-0.24)), dk(W, 0.96), Object.assign(at(1.95, 0.74), { x: Math.sin(a) * 1.95 + 0.04 }));
}
// a scarecrow: old clothes on a cross, a sack for a head, a hat
function scarecrow(T) {
  T.w(P.cyl(0.045, 0.055, 2.1, 6), 0x7a5c3c, { y: 1.0 });
  T.w(P.cyl(0.035, 0.04, 1.7, 6), 0x7a5c3c, { y: 1.42, rx: PI / 2 });
  T.c(
    loft(
      [
        { y: 0.72, r: 0.31 },
        { y: 1.0, r: 0.25 },
        { y: 1.42, r: 0.23 },
        { y: 1.55, r: 0.1 },
      ],
      { seg: 14, fold: (a) => 1 + 0.07 * Math.sin(a * 6) },
    ),
    0x7a5a78,
    {},
    { edge: 0 },
  );
  for (const e of [-1, 1]) {
    T.c(raw(P.cyl(0.1, 0.075, 0.6, 8).rotateX(PI / 2)), 0x7a5a78, { y: 1.42, z: e * 0.44 });
    for (let i = 0; i < 5; i++)
      T.p(
        raw(P.cone(0.014, 0.26, 3)),
        0xe0bc60,
        { y: 1.42 + (i - 2) * 0.03, z: e * 0.86, rx: e * (PI / 2 + (i - 2) * 0.16) },
        plain,
      );
  }
  T.c(P.box(0.04, 0.16, 0.16), 0xc08a40, { x: 0.27, y: 1.05, z: 0.08, rx: 0.2 });
  T.c(P.ball(0.17, 12, 9), 0xd8b888, { y: 1.76, sy: 1.12 });
  for (const e of [-1, 1]) T.p(P.ball(0.026, 6, 5), 0x2a2420, { x: 0.155, y: 1.79, z: e * 0.06 }, plain);
  T.p(P.box(0.02, 0.02, 0.14), 0x4a3428, { x: 0.16, y: 1.68 }, plain);
  T.c(P.cyl(0.3, 0.33, 0.035, 14), 0xc89a48, { y: 1.9 });
  T.c(P.cyl(0.13, 0.17, 0.2, 12), 0xc89a48, { y: 2.0 });
  for (let i = 0; i < 9; i++)
    T.p(raw(P.cone(0.016, 0.24, 3)), 0xe0bc60, { x: Math.sin(i) * 0.26, y: 0.66, z: Math.cos(i) * 0.26, rx: PI }, plain);
}
const KEPT = store('fields', 90);
const model = (key, make) => {
  key += '|' + Q.label;
  if (KEPT.has(key)) return KEPT.get(key);
  const k = kit();
  make(tools(k), dice(key.length * 13 + 3));
  const g = asThing(k.build());
  g.kept = true;
  g.dispose = () => {};
  KEPT.set(key, g);
  return g;
};
const fieldModel = (what, d) =>
  model(what + d, (T, r) => {
    if (BOUND[what]) BOUND[what].make(T, r, d);
    else if (what === 'gate') gate(T);
    else if (what === 'scarecrow') scarecrow(T);
    else PLANTS[what](T, r, d, LEAF[what]);
  });
const LEAF = {
  wheat: 0xd0a848,
  barley: 0xc0b068,
  millet: 0xa89a50,
  cabbage: 0x7fa86a,
  turnip: 0x6f9a48,
  flax: 0,
  beans: 0x6a9a44,
  hay: 0xb4954c,
};

// crops by climate: [what stands on it (or nothing), the colour of the ridges, of the furrows, chance]
const CROPS = {
  temperate: [
    ['wheat', 0xb89448, 0x8a6a3c, 3],
    ['barley', 0xb0a058, 0x86703e, 2],
    ['cabbage', 0x7a5c3a, 0x5c422a, 2],
    ['flax', 0x7a7a48, 0x5c5034, 1],
    [null, 0x8a6a44, 0x5e452c, 1.5], // ploughed, and fallow
  ],
  wet: [
    ['hay', 0x9aa858, 0x82944c, 3],
    ['barley', 0xa89c58, 0x6e6038, 1.5],
    [null, 0x6a5038, 0x46362a, 1],
  ],
  cold: [
    ['barley', 0xa89c60, 0x6e6042, 2],
    ['turnip', 0x6a5440, 0x4c3c30, 2],
    [null, 0x7a6a50, 0x564638, 1.5],
  ],
  hot: [
    ['millet', 0xb09050, 0x8e6c40, 3],
    ['beans', 0x9a7444, 0x74542f, 1.5],
    [null, 0xb08a58, 0x86643c, 1.5],
  ],
  steppe: [['hay', 0xb8a460, 0x9e8c50, 1]],
  ashen: [[null, 0x6a6050, 0x443c34, 1]],
};
const BOUNDS = { temperate: 'hedge', wet: 'drystone', cold: 'drystone', hot: 'mudwall', steppe: 'fence', ashen: 'drystone' };

let GROUND = null;
// ploughed ground: ridges a metre and a bit apart, the sunny side light, the furrow dark, a few clods
function groundMat() {
  if (GROUND) return GROUND;
  const m = celMat({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, { ground: true });
  patch(m, 'field', (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 fr;\nattribute vec3 col2;\nvarying vec4 vFr;\nvarying vec3 vC2;',
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFr = fr; vC2 = col2;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vFr;\nvarying vec3 vC2;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec2 q = vFr.xy;
  float wob = 0.05 * sin(q.y * 1.9 + q.x) + 0.03 * sin(q.y * 4.7 - q.x * 2.0), a = fract(q.x / ${ROW.toFixed(2)} + wob), e = abs(a - 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vC2, cutS(0.27, e));
  diffuseColor.rgb *= 1.0 - 0.22 * cutS(0.42, e);
  diffuseColor.rgb *= 1.0 + 0.14 * cutS(0.0, 0.05 - abs(a - 0.36));
  float cl = sin(q.x * 7.3 + 2.0 * sin(q.y * 3.1)) * sin(q.y * 6.1 + 2.0 * sin(q.x * 2.7));
  diffuseColor.rgb *= 1.0 - 0.16 * cutS(0.8, cl) + 0.1 * cutS(0.84, -cl);
  // its edge ragged, where the plough turned
  float rim = min(vFr.z, vFr.w) + 0.35 * sin(q.x * 1.7 + 2.0 * sin(q.y * 0.9)) * sin(q.y * 1.3);
  if (rim < 0.4) discard;
}`,
      );
  });
  m.dispose = () => {};
  return (GROUND = m);
}
const ROW = 1.25; // metres from ridge to ridge

/* The fields round the towns of the drawn land: { group, inField(x, z), lods (for updateLOD) }. T: the land (terrain.js); towns: [{ x, z }]
   their middles; townHalf: half a town's width in metres. */
function fieldsGroup(S, T, towns, townHalf) {
  const group = new THREE.Group(),
    fields = [];
  if (!fieldsOn() || !towns.length) return { group, inField: () => false, lods: [] };
  const land = T.land,
    clear = (x, z) => {
      const e = T.etile(x, z),
        ter = land.terrain[e];
      if (ter !== 0 || land.siteAt[e]) return false;
      if (T.water && T.water.mask(x, z) > 0.02) return false;
      if (T.roadNear ? T.roadNear(x, z) < 5 : T.roadAt(x, z)) return false;
      for (const t of towns) if (Math.abs(x - t.x) < townHalf + 6 && Math.abs(z - t.z) < townHalf + 6) return false;
      return true;
    };
  const hi = !!Q.shadows && Q.ratio > 2,
    reach = hi ? 900 : 560, // only the towns near enough to see their fields
    cell = hi ? 2 : 2.8;
  for (const t of towns) {
    if (Math.max(Math.abs(t.x), Math.abs(t.z)) > reach) continue;
    const r = mulberry((S.seed ^ Math.imul(Math.round(t.x) + 9973, 2654435761) ^ Math.imul(Math.round(t.z) + 7919, 40503)) | 0),
      bio = land.biomes[land.biome[T.etile(t.x, t.z)]],
      cl = climateOf(bio),
      crops = CROPS[cl] || CROPS.temperate,
      bound = BOUNDS[cl] || 'hedge',
      want = 5 + Math.floor(r() * 5);
    for (let tries = 0; tries < 60 && fields.filter((f) => f.town === t).length < want; tries++) {
      const a = r() * Math.PI * 2,
        d = townHalf + 14 + r() * 80,
        cx = t.x + Math.cos(a) * d,
        cz = t.z + Math.sin(a) * d,
        w = 18 + r() * 16,
        h = 12 + r() * 12,
        f = { town: t, x0: cx - w / 2, x1: cx + w / 2, z0: cz - h / 2, z1: cz + h / 2, bound };
      // on clear ground at its corners, middle and edges, nearly level, and apart from the others
      const pts = [];
      for (const u of [0, 0.5, 1]) for (const v of [0, 0.5, 1]) pts.push([f.x0 + (f.x1 - f.x0) * u, f.z0 + (f.z1 - f.z0) * v]);
      if (!pts.every(([x, z]) => clear(x, z))) continue;
      const hs = pts.map(([x, z]) => T.height(x, z));
      if (Math.max(...hs) - Math.min(...hs) > 3.5) continue;
      if (fields.some((o) => o.x0 < f.x1 + 4 && o.x1 > f.x0 - 4 && o.z0 < f.z1 + 4 && o.z1 > f.z0 - 4)) continue;
      // its crop, which way its rows run, and its gate: on the side toward the town
      let tot = crops.reduce((s, c) => s + c[3], 0) * r();
      f.crop = crops.find((c) => (tot -= c[3]) < 0) || crops[0];
      f.rowsX = r() < 0.5;
      f.gate = Math.abs(t.x - cx) > Math.abs(t.z - cz) ? (t.x > cx ? 'e' : 'w') : t.z > cz ? 's' : 'n';
      f.r = r;
      fields.push(f);
    }
  }
  if (!fields.length) return { group, inField: () => false, lods: [] };
  // the ground of every field: a grid on the land, with how far each point is across the rows, along them, and from the edge
  const pos = [],
    col = [],
    col2 = [],
    fr = [],
    idx = [],
    cA = new THREE.Color(),
    cB = new THREE.Color();
  for (const f of fields) {
    const w = f.x1 - f.x0,
      h = f.z1 - f.z0,
      nx = Math.max(2, Math.round(w / cell)),
      nz = Math.max(2, Math.round(h / cell)),
      base = pos.length / 3;
    cA.setHex(f.crop[1]);
    cB.setHex(f.crop[2]);
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const u = (w * i) / nx,
          v = (h * j) / nz,
          x = f.x0 + u,
          z = f.z0 + v;
        pos.push(x, T.height(x, z) + 0.1, z);
        col.push(cA.r, cA.g, cA.b);
        col2.push(cB.r, cB.g, cB.b);
        fr.push(f.rowsX ? u : v, f.rowsX ? v : u, Math.min(u, w - u), Math.min(v, h - v));
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = base + j * (nx + 1) + i,
          b = a + nx + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('col2', new THREE.Float32BufferAttribute(col2, 3));
  geo.setAttribute('fr', new THREE.Float32BufferAttribute(fr, 4));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, groundMat());
  ground.receiveShadow = true;
  ground.userData.fields = fields;
  group.add(ground);
  // what stands on them and round them: a list of places for each model
  const sets = {},
    m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    v = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    put = (what, x, z, yaw, s, lie, lift) => {
      const L = (sets[what] = sets[what] || { list: [], tint: [] }),
        // lying along the land's slope
        dx = Math.sin(yaw) * 0.6,
        dz = Math.cos(yaw) * 0.6;
      e.set(lie ? -Math.atan2(T.height(x + dx, z + dz) - T.height(x - dx, z - dz), 1.2) : 0, yaw, 0, 'YXZ');
      q.setFromEuler(e);
      v.set(x, T.height(x, z) + (lift || 0), z);
      sc.setScalar(s);
      if (lie > 1) sc.z = lie - 1;
      m.compose(v, q, sc).toArray(L.list, L.list.length);
      const t = 0.92 + 0.16 * frac(x * 1.7 + z * 2.3);
      L.tint.push(t, t, t);
    },
    scared = new Set();
  for (const f of fields) {
    const what = f.crop[0],
      w = f.x1 - f.x0,
      h = f.z1 - f.z0,
      [across, along] = f.rowsX ? [w, h] : [h, w],
      place = (a, b) => (f.rowsX ? [f.x0 + a, f.z0 + b] : [f.x0 + b, f.z0 + a]);
    if (what === 'hay') {
      for (let i = 0; i < 6; i++) {
        const [x, z] = place(across * (0.22 + 0.28 * (i % 3)) + f.r() * 2, along * (0.28 + 0.44 * (i % 2)) + f.r() * 2);
        put('hay', x, z, f.r() * 6, 0.85 + f.r() * 0.3, 0);
      }
    } else if (what) {
      const gap = { cabbage: 1.1, turnip: 1.1, beans: 1.7 }[what] || (hi ? 0.85 : 1.05),
        rows = Math.floor((across - 1.6) / ROW),
        first = Math.ceil(1 / ROW);
      for (let i = first; i < rows + first; i++)
        for (let b = 1.2 + f.r() * 0.4; b < along - 1.1; b += gap * (0.9 + f.r() * 0.2)) {
          const [x, z] = place((i + 0.5) * ROW, b);
          if ((i + 0.5) * ROW > across - 1 || f.r() < 0.05) continue; // (here and there one failed)
          put(what, x, z, (f.rowsX ? 0 : PI / 2) + (f.r() < 0.5 ? PI : 0) + (f.r() - 0.5) * 0.4, 0.85 + f.r() * 0.3, 0, 0.06);
        }
    }
    if (what && what !== 'hay' && !scared.has(f.town)) {
      scared.add(f.town);
      const [x, z] = place(across * 0.5 + 0.6, along * 0.4);
      put('scarecrow', x, z, { e: 0, w: PI, s: -PI / 2, n: PI / 2 }[f.gate] + 0.2, 1, 0);
    }
    const B = BOUND[f.bound];
    for (const [side, ax, az, bx, bz] of [
      ['n', f.x0, f.z0, f.x1, f.z0],
      ['s', f.x0, f.z1, f.x1, f.z1],
      ['w', f.x0, f.z0, f.x0, f.z1],
      ['e', f.x1, f.z0, f.x1, f.z1],
    ]) {
      const len = Math.hypot(bx - ax, bz - az),
        yaw = Math.atan2(bx - ax, bz - az),
        run = (s0, s1) => {
          const n = Math.max(1, Math.round((s1 - s0) / B.step)),
            l = (s1 - s0) / n;
          for (let i = 0; i < n; i++) {
            const t = (s0 + (i + 0.5) * l) / len;
            put(
              f.bound,
              ax + (bx - ax) * t,
              az + (bz - az) * t,
              yaw + (f.bound !== 'fence' && f.r() < 0.5 ? PI : 0),
              1,
              1 + l / B.step,
            );
          }
        };
      if (side === f.gate) {
        run(0, len / 2 - 2.05);
        run(len / 2 + 2.05, len);
        put('gate', (ax + bx) / 2, (az + bz) / 2, yaw + (side === 'n' || side === 'e' ? 0 : PI), 1, 0);
      } else run(0, len);
    }
  }
  const lods = [];
  for (const what in sets) {
    const crop = !!PLANTS[what] && what !== 'hay',
      set = makeLODs(group, (d) => [fieldModel(what, Math.max(1, d)), stuffMat()], sets[what].list, sets[what].tint, {
        close: Math.min(38, Q.treeClose),
        near: crop ? 50 + 30 * Q.outline : 420,
        ends: true,
      });
    if (set && crop) set.lods[1].userData.near = false; // only the clumps close by cast a shadow
    if (set) lods.push(set);
  }
  const inField = (x, z) => fields.some((f) => x > f.x0 - 1.5 && x < f.x1 + 1.5 && z > f.z0 - 1.5 && z < f.z1 + 1.5);
  return { group, inField, lods, count: fields.length };
}
const frac = (a) => a - Math.floor(a);
export { fieldModel, fieldsGroup, fieldsOn, BOUND, PLANTS };
