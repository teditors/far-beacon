/* The stone of the land (commission 15): rock lies the way it breaks in each country, and where it would lie.

   - OUTCROPS stand out of the steep ground, in beds that step back into the hill; SCREE lies in fans at the foot of it.
   - BOULDERS lie about in the open; and here and there stands something to steer by: a tor of piled slabs in a green land, a
     hoodoo with its cap in a hot one, leaning shards in the cold, columns of basalt in the ash.
   - All are made of slabs: rough many-sided blocks with a worn edge, few corners each. What is drawn on them (beds, seams, the moss or
     the snow lying on top) is painted by where they are in the land, like the cliffs, so great and small ones match. */
import * as THREE from 'three';
import { HALF, R, TS, clamp } from '../ctx.js';
import { Q } from '../quality.js';
import { kit } from '../kit.js';
import { celMat, patch } from '../cel.js';
import { dice } from '../plants.js';
import { LAND } from './now.js';
import { stonesIn } from './streams.js';
import { countryOf, rowOf } from './country.js';
import { store } from '../stores.js';

/* A slab standing on y = 0: n sides, r across, h high, its outline and its worn upper edge its own. top: how much of its width the top
   keeps; lean: how far the top is shifted (x, z). */
function slab(k, r, o) {
  const n = o.n || 7,
    ring = [],
    pos = [],
    turn = r() * 6;
  for (let i = 0; i < n; i++) {
    const a = turn + ((i + (r() - 0.5) * 0.7) / n) * 6.283,
      q = 0.78 + r() * 0.36;
    ring.push([Math.cos(a) * q, Math.sin(a) * q]);
  }
  const top = o.top === undefined ? 0.86 : o.top,
    [lx, lz] = o.lean || [0, 0],
    layers = o.sharp
      ? [
          [1, 0],
          [top, 1],
        ]
      : [
          [0.94, 0],
          [1.04, 0.4 + r() * 0.2],
          [top * 1.06, 0.86],
          [top * 0.86, 1],
        ],
    tilt = [(r() - 0.5) * 0.16, (r() - 0.5) * 0.16],
    at = (l, i) => {
      const [s, y] = layers[l],
        p = ring[i % n];
      const x = p[0] * s + lx * y,
        z = p[1] * s + lz * y;
      return [x * o.r, (y + (l === layers.length - 1 ? x * tilt[0] + z * tilt[1] : 0)) * o.h, z * o.r * (o.deep || 1)];
    };
  for (let l = 0; l < layers.length - 1; l++)
    for (let i = 0; i < n; i++) {
      const a = at(l, i),
        b = at(l, i + 1),
        c = at(l + 1, i),
        d = at(l + 1, i + 1);
      pos.push(...a, ...c, ...b, ...b, ...c, ...d);
    }
  const L = layers.length - 1;
  for (let i = 1; i < n - 1; i++) pos.push(...at(L, 0), ...at(L, i + 1), ...at(L, i));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const t = 0.93 + r() * 0.14;
  k.add(
    g,
    new THREE.Color(t, t, t).getHex(),
    { x: o.x || 0, y: o.y || 0, z: o.z || 0, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0 },
    { edge: 0, ink: 0 },
  );
}
/* The forms. Each about a metre across (its instance is scaled); -z is into the hill. d: 0 far, 1 near. */
const FORMS = {
  boulder(k, r, d) {
    slab(k, r, { r: 0.95, h: 1.05, y: -0.25, n: d ? 7 : 5, sharp: !d, top: 0.62, rz: 0.12 });
    if (d) slab(k, r, { r: 0.4, h: 0.42, x: 0.9, y: -0.1, z: 0.5, n: 6, top: 0.6 });
  },
  outcrop(k, r, d) {
    const n = d ? 6 : 3;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      slab(k, r, {
        r: 0.85 - 0.2 * t + r() * 0.15,
        deep: 0.75,
        h: 1.25 / n + 0.12,
        x: (r() - 0.5) * 0.9,
        y: -0.45 + t * 1.0,
        z: 0.35 - t * 0.8,
        n: d ? 7 : 5,
        sharp: !d,
        top: 0.93,
        rz: 0.07,
        rx: -0.06,
      });
    }
    if (d)
      for (let i = 0; i < 3; i++)
        slab(k, r, { r: 0.2 + r() * 0.12, h: 0.26, x: (r() - 0.5) * 2, y: -0.32, z: 0.95 + r() * 0.4, n: 6, top: 0.65 });
  },
  scree(k, r, d) {
    for (let i = 0; i < (d ? 15 : 5); i++) {
      const s = 0.08 + r() * r() * 0.24,
        a = (r() - 0.5) * 1.9,
        q = 0.15 + Math.sqrt(r()) * 1.2;
      slab(k, r, {
        r: d ? s : s * 1.7,
        h: s * 1.0,
        x: Math.sin(a) * q,
        y: -s * 0.3,
        z: Math.cos(a) * q - 0.6,
        n: 5,
        sharp: s < 0.17 || !d,
        top: 0.6,
        rx: (r() - 0.5) * 0.6,
        rz: (r() - 0.5) * 0.6,
      });
    }
  },
  tor(k, r, d) {
    const n = d ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      slab(k, r, {
        r: (1.0 - 0.42 * t) * (0.82 + r() * 0.32),
        h: 1.02 / n + 0.03,
        x: (r() - 0.5) * 0.22,
        y: -0.04 + t * (1 - 1 / n),
        z: (r() - 0.5) * 0.22,
        n: d ? 8 : 5,
        sharp: !d,
        top: 0.95,
      });
    }
    if (d)
      for (let i = 0; i < 4; i++)
        slab(k, r, {
          r: 0.25 + r() * 0.2,
          h: 0.1,
          x: Math.cos(i * 1.7) * 1.25,
          y: -0.01,
          z: Math.sin(i * 1.7) * 1.25,
          n: 6,
          top: 0.7,
        });
  },
  shards(k, r, d) {
    for (let i = 0; i < (d ? 7 : 4); i++) {
      const a = i * 2.4,
        q = i ? 0.3 + 0.12 * i : 0,
        h = i ? 0.8 - i * 0.08 : 1;
      slab(k, r, {
        r: 0.36 - i * 0.02,
        deep: 0.55,
        h,
        x: Math.cos(a) * q,
        y: -0.05,
        z: Math.sin(a) * q,
        n: 5,
        sharp: true,
        top: 0.16,
        lean: [0.9 + r() * 0.5, 0.3],
        ry: r() * 0.5,
      });
    }
  },
  columns(k, r, d) {
    const w = d ? 0.21 : 0.42;
    for (let j = -2; j <= 2; j++)
      for (let i = -2; i <= 2; i++) {
        if (!d && (i % 2 || j % 2)) continue;
        const x = (i + (j & 1) * 0.5) * 0.36,
          z = j * 0.312,
          q = Math.hypot(x, z);
        if (q > 0.86) continue;
        slab(k, r, { r: w * 1.12, h: Math.max(0.12, 1 - q * 0.75 - r() * 0.28), x, y: -0.04, z, n: 6, sharp: true, top: 0.98 });
      }
  },
  hoodoo(k, r, d) {
    for (const [w, h, y] of [
      [0.62, 0.22, -0.03],
      [0.44, 0.24, 0.16],
      [0.34, 0.22, 0.38],
      [0.29, 0.2, 0.57],
      [0.62, 0.17, 0.75],
      [0.4, 0.09, 0.9],
    ])
      slab(k, r, { r: w, h, x: (r() - 0.5) * 0.08, y, z: (r() - 0.5) * 0.08, n: d ? 8 : 5, sharp: !d, top: 0.9 });
  },
};
const MODELS = store('stones', 160);
function stoneModel(name, v, d) {
  const key = name + v + ':' + d;
  if (MODELS.has(key)) return MODELS.get(key);
  const k = kit();
  FORMS[name](k, dice(name.length * 31 + v * 7 + 3), d);
  const g = k.build();
  g.kept = true;
  g.dispose = () => {};
  MODELS.set(key, g);
  return g;
}

// what lies on top of the stone, and from how level it must be
const CAPS = {
  cold: [0xaebccf, 0.55],
  wet: [0x5f7f34, 0.62],
  temperate: [0x6f8f3e, 0.74],
  steppe: [0x9a9450, 0.9],
  hot: [0, 2],
  ashen: [0x3a3838, 0.86],
  moor: [0x77803c, 0.8],
  stream: [0x4d5a3a, 0.96], // (standing in a river: wet, with a little weed)
};
const MATS = {};
function stoneMat(climate) {
  const key = climate + Q.label;
  if (MATS[key]) return MATS[key];
  const m = celMat({ vertexColors: true }, {}),
    hi = Q.outline > 2;
  if (hi) m.defines = Object.assign(m.defines || {}, { STONE_HI: '' }); // (its cracks and flecks: High only)
  m.dispose = () => {};
  return (MATS[key] = patch(m, 'stone' + (hi ? '-hi' : ''), (sh) => {
    const c = rowOf(CAPS, climate);
    Object.assign(sh.uniforms, {
      stCap: { value: new THREE.Color(c[0]) },
      stE: { value: c[1] },
      lWet: LAND.wet,
      lSnow: LAND.snow,
    });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSt, vStN;').replace(
      '#include <project_vertex>',
      `#include <project_vertex>
#ifdef USE_INSTANCING
  vSt = (instanceMatrix * vec4(transformed, 1.0)).xyz;
  mat3 stM = mat3(instanceMatrix);
  vStN = normalize(stM * (normal / vec3(dot(stM[0], stM[0]), dot(stM[1], stM[1]), dot(stM[2], stM[2]))));
#else
  vSt = transformed; vStN = normal;
#endif`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vSt, vStN; uniform vec3 stCap; uniform float stE, lWet, lSnow;
float stH(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float stNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(stH(i), stH(i + vec2(1, 0)), f.x), mix(stH(i + vec2(0, 1)), stH(i + vec2(1, 1)), f.x), f.y); }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  // beds, by height: each a tone, a dark seam between; a few cracks down; what lies on top
  float along = abs(vStN.x) > abs(vStN.z) ? vSt.z : vSt.x, w1 = stNoise(vec2(along * 0.7, vSt.y * 0.5)), w2 = 0.5;
  #ifdef STONE_HI
    w2 = stNoise(vSt.xz * 2.3 + vSt.y);
  #endif
  float by = vSt.y * 1.55 + w1 * 0.9 + along * 0.1, bn = floor(by), bf = by - bn, h = stH(vec2(bn, 3.0));
  float aw = fwidth(by) * 0.8 + 0.01, seen = 1.0 - smoothstep(0.25, 0.7, aw), side = smoothstep(0.85, 0.6, abs(vStN.y));
  float tone = 0.94 + 0.12 * h;
  tone *= 1.0 - 0.34 * (1.0 - smoothstep(0.07 - aw, 0.07 + aw, bf)) * step(0.3, h);
  tone *= 1.0 + 0.12 * smoothstep(0.86 - aw, 0.86 + aw, bf);
  #ifdef STONE_HI
  float cx = along * 1.1 + h * 7.0 + w1 * 0.8, cf = abs(fract(cx) - 0.5), cw = fwidth(cx) * 0.7 + 0.01;
  tone *= 1.0 - 0.3 * smoothstep(0.485 - cw, 0.485 + cw, cf) * step(0.55, stH(vec2(floor(cx), bn)));
  #endif
  diffuseColor.rgb *= mix(1.0, tone, seen * side); // (each stone's colour comes with it: its land's own)
  diffuseColor.rgb *= 1.0 + 0.1 * cutS(0.66, w2) - 0.1 * (1.0 - cutS(0.3, w2));
  float cap = cutS(stE, vStN.y + (w2 - 0.5) * 0.34);
  diffuseColor.rgb = mix(diffuseColor.rgb, stCap * (0.9 + 0.2 * cutS(0.5, w2)), cap);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.71, 0.78), cutS(0.6, vStN.y + (w2 - 0.5) * 0.3) * smoothstep(0.1, 0.5, lSnow));
  diffuseColor.rgb *= 1.0 - 0.24 * lWet;
}`,
      );
  }));
}

/* Which forms a climate has: how often a tile has a boulder; what stands to steer by (form, height, width), and how often. */
const LIE = {
  temperate: {
    loose: 0.32,
    mark: 0.012,
    marks: [
      ['tor', 7, 3],
      ['outcrop', 4, 5],
    ],
  },
  wet: {
    loose: 0.3,
    mark: 0.012,
    marks: [
      ['tor', 5.5, 3.4],
      ['boulder', 4, 3.6],
    ],
  },
  steppe: {
    loose: 0.24,
    mark: 0.012,
    marks: [
      ['tor', 8, 3],
      ['shards', 7, 3.4],
    ],
  },
  hot: {
    loose: 0.4,
    mark: 0.022,
    marks: [
      ['hoodoo', 10, 3.4],
      ['hoodoo', 7, 2.6],
      ['tor', 9, 4],
    ],
  },
  ashen: {
    loose: 0.45,
    mark: 0.022,
    marks: [
      ['columns', 8, 5],
      ['shards', 8, 3.6],
    ],
  },
  cold: {
    loose: 0.3,
    mark: 0.014,
    marks: [
      ['shards', 9, 4],
      ['tor', 7, 3.4],
    ],
  },
  salt: {
    loose: 0.1,
    mark: 0.01,
    marks: [
      ['outcrop', 3.5, 6],
      ['hoodoo', 6, 2.6],
    ],
  },
  moor: {
    loose: 0.55,
    mark: 0.05,
    marks: [
      ['tor', 8, 4],
      ['tor', 5.5, 3.2],
      ['boulder', 3.4, 3.8],
    ],
  },
};

/* Puts out the stones of the land; colours: each biome's own stone. Returns a Map: key -> { name, v, climate, list, tint }. */
function* plantStones({ T, EW, MARGIN, land, colours, ok, arrive }) {
  const lists = new Map(),
    m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    v = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    tone = colours.map((c) => new THREE.Color(c)),
    cl = land.biomes.map(countryOf);
  const lay = (bi, name, r, px, pz, w, h, ry, sink, wet) => {
    const va = r() < 0.5 || Q.outline < 3 ? 0 : 1, // (two of each form on High, one below)
      kind = wet && cl[bi] !== 'cold' && cl[bi] !== 'taiga' ? 'stream' : cl[bi],
      key = name + va + kind;
    let L = lists.get(key);
    if (!L) lists.set(key, (L = { name, v: va, climate: kind, list: [], tint: [] }));
    e.set((r() - 0.5) * 0.1, ry === null ? r() * 6.283 : ry, (r() - 0.5) * 0.1);
    q.setFromEuler(e);
    sc.set(w, h, w);
    v.set(px, T.height(px, pz) - (sink || 0) * h, pz);
    m.compose(v, q, sc);
    for (let i = 0; i < 16; i++) L.list.push(m.elements[i]);
    const t = 0.9 + r() * 0.18,
      c = tone[bi];
    L.tint.push(t * c.r, t * c.g, t * c.b * (0.97 + r() * 0.05));
  };
  const slope = (x, z, out) => {
    out[0] = (T.height(x + 3, z) - T.height(x - 3, z)) / 6;
    out[1] = (T.height(x, z + 3) - T.height(x, z - 3)) / 6;
    return Math.hypot(out[0], out[1]);
  };
  const g = [0, 0];
  for (let ey = 1; ey < EW - 1; ey++) {
    if (ey & 1) yield;
    for (let ex = 1; ex < EW - 1; ex++) {
      const x = ex - MARGIN,
        y = ey - MARGIN,
        en = ey * EW + ex,
        t = land.terrain[en],
        bi = land.biome[en],
        o = rowOf(LIE, cl[bi]);
      if (t === R.DEEP) continue;
      if (t === 4) {
        if (T.water && T.water.streams)
          stonesIn(
            T,
            x,
            y,
            T.tileRand(x, y, 23),
            x < -8 || y < -8 || x >= R.W + 8 || y >= R.H + 8 ? Q.rocksF * 0.5 : Q.rocksN,
            (px, pz, w, h, sink) => lay(bi, 'boulder', T.tileRand(x, y, 24 + Math.floor(px * 7)), px, pz, w, h, null, sink, true),
          );
        continue;
      }
      const r = T.tileRand(x, y, 16),
        x0 = x * TS - HALF,
        z0 = y * TS - HALF,
        far = x < -8 || y < -8 || x >= R.W + 8 || y >= R.H + 8,
        share = far ? Q.rocksF * 0.6 : Q.rocksN,
        rocky = land.biomes[bi].rocky,
        may = (px, pz, wide) => ok(px, pz, wide) && Math.hypot(px - x0 - arrive[0], pz - z0 - arrive[1]) >= 4 + wide;
      // where the ground is steep, its rock comes through; at the foot of it lies what has fallen
      for (let i = 0; i < 4; i++) {
        const px = x0 + r() * TS,
          pz = z0 + r() * TS,
          roll = r(),
          s = slope(px, pz, g),
          down = Math.atan2(-g[0], -g[1]);
        if (roll > share * (t === 2 ? 0.8 : 0.6)) continue;
        if (s > 0.42 && s < 1.5) {
          const w = 1.5 + r() * r() * 4.2;
          if (may(px, pz, w)) lay(bi, 'outcrop', r, px, pz, w, w * (0.6 + r() * 0.45), down + (r() - 0.5) * 0.6, 0.05);
        } else if (s > 0.12 && s <= 0.42) {
          const up = T.height(px + (g[0] / s) * 9, pz + (g[1] / s) * 9) - T.height(px, pz);
          if (up > 5 && may(px, pz, 2))
            lay(bi, r() < 0.75 ? 'scree' : 'boulder', r, px, pz, 1.6 + r() * 2.2, 1.6 + r() * 1.6, down, 0.02);
        }
      }
      if (r() < (rocky !== undefined ? rocky : o.loose) * share) {
        const px = x0 + r() * TS,
          pz = z0 + r() * TS,
          s = 0.35 + r() * r() * 1.7;
        if (may(px, pz, s)) lay(bi, 'boulder', r, px, pz, s, s * (0.65 + r() * 0.5), null, 0.05);
      }
      if (r() < o.mark && t !== 3) {
        const [name, h, w] = o.marks[Math.floor(r() * o.marks.length)],
          px = x0 + (0.2 + r() * 0.6) * TS,
          pz = z0 + (0.2 + r() * 0.6) * TS,
          k = 0.75 + r() * 0.55;
        if (may(px, pz, w)) lay(bi, name, r, px, pz, w * k, h * k, null, 0.03);
      }
    }
  }
  return lists;
}
export { plantStones, stoneModel, stoneMat, FORMS as STONES };
