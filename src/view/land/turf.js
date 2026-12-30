/* Grass, seed heads and wildflowers (commission 15, in place of grass.js).

   THE IDEA. The land's lie (its height, its slope, how far it is to the nearest road or water) and its growth (the colour
   of what grows, and how much) are written once into two small pictures, a point for each corner of the ground. Grass is
   then drawn from a few patches of blades made once, set down like tiles round the traveller; the graphics chip reads the
   pictures, stands every tuft on the ground, and hides those that should not be there. So walking costs the processor
   next to nothing, and only patches that are in view are drawn at all.

   - THREE RINGS: close by, tufts of bending blades; further, fewer and broader ones; far off, tussocks. A tuft gives way to
     the next ring's at a distance of its own, by shrinking into the ground, so nothing pops.
   - ONE WITH THE GROUND: a blade starts in the ground's own colour and has its light, so a meadow is a surface and not a
     crowd of sticks. Far off its tips lose their brightness, and nothing glitters.
   - THE WIND goes over it in waves that can be seen coming; it parts round the traveller's legs.
   - THE SWARD differs from place to place: cropped lawn, knee-high grass, stands of seed heads, drifts of one flower.
   - Prints and other marks on the ground (`tread`) have the grass about them trodden flat, so that they are seen. */
import * as THREE from 'three';
import { R, WORLD, clamp, mulberry } from '../ctx.js';
import { Q } from '../quality.js';
import { WIND } from '../kit.js';
import { celMat, patch } from '../cel.js';
import { SEEN, inView } from '../plants.js';
import { LAND } from './now.js';
import { countryOf, marshy, rowOf } from './country.js';
import { latticeOf } from './lay.js';

const TREAD = 64; // points across the picture of what has been trodden, one to a metre

/* ---------- the pictures of the land ---------- */
/* What grows in a land of each climate. n: how much; tall: how high (metres); tip: what colour the blades turn to; dry: how
   far they go that way; seeds: seed heads; flowers: how much of the land has them, and which: [shape, colour] where shape 0 is
   a daisy, 1 a spire of bells, 2 an umbel of small white ones, 3 a poppy. */
const SWARD = {
  temperate: { n: 1, tall: 0.42, tip: 0xc9d65f, dry: 0.3, seeds: 0.4, flowers: 0.5 },
  wet: { n: 1, tall: 0.46, tip: 0xa8c66a, dry: 0.22, seeds: 0.3, flowers: 0.3 },
  steppe: { n: 1, tall: 0.72, tip: 0xe6c468, dry: 1.25, seeds: 0.9, flowers: 0.25 },
  hot: { n: 0.34, tall: 0.4, tip: 0xdcc084, dry: 1.5, seeds: 0.3, flowers: 0.06 },
  ashen: { n: 0.2, tall: 0.26, tip: 0x5c5452, dry: 1.7, seeds: 0.1, flowers: 0 },
  cold: { n: 0.16, tall: 0.36, tip: 0xcdbb8c, dry: 1.2, seeds: 0.2, flowers: 0 },
  salt: { n: 0.14, tall: 0.3, tip: 0xc9b98c, dry: 1.4, seeds: 0.2, flowers: 0 },
  moor: { n: 1, tall: 0.5, tip: 0xa8925c, dry: 0.5, seeds: 0.7, flowers: 0 },
};
const climate = countryOf;
/* lie: height, slope (x, z), metres clear of anything that keeps grass off. grow: the blades' own colour, and how much grows.
   sort: how tall, seed heads, flowers, under trees.   lay(x, z, i): what scene.js has already worked out for a point. */
function* landPictures(T, ask) {
  const { cell, ring, n, half } = latticeOf(T),
    lie = new Float32Array(n * n * 4),
    grow = new Uint8Array(n * n * 4),
    sort = new Uint8Array(n * n * 4),
    H = new Float32Array(n * n),
    sward = T.land.biomes.map((b) => rowOf(SWARD, countryOf(b))),
    bog = T.land.biomes.map(marshy),
    tips = sward.map((s) => new THREE.Color(s.tip)),
    c = new THREE.Color();
  for (let j = 0, k = 0; j < n; j++) {
    for (let i = 0; i < n; i++, k++) H[k] = T.height(-half + i * cell, -half + j * cell);
    if ((j & 31) === 31) yield;
  }
  for (let j = 0, k = 0; j < n; j++) {
    const z = -half + j * cell;
    for (let i = 0; i < n; i++, k++) {
      const x = -half + i * cell,
        hx = (H[k + (i < n - 1 ? 1 : 0)] - H[k - (i ? 1 : 0)]) / (2 * cell),
        hz = (H[k + (j < n - 1 ? n : 0)] - H[k - (j ? n : 0)]) / (2 * cell),
        q = ask(x, z, i - ring, j - ring, Math.hypot(hx, hz)),
        s = sward[q.b];
      lie[k * 4] = H[k];
      lie[k * 4 + 1] = -hx;
      lie[k * 4 + 2] = -hz;
      lie[k * 4 + 3] = q.clear;
      c.setRGB(q.c.r, q.c.g, q.c.b).lerp(tips[q.b], s.dry * 0.45);
      grow[k * 4] = clamp(c.r, 0, 1) * 255;
      grow[k * 4 + 1] = clamp(c.g, 0, 1) * 255;
      grow[k * 4 + 2] = clamp(c.b, 0, 1) * 255;
      grow[k * 4 + 3] = clamp(q.grass * s.n, 0, 1) * 255;
      sort[k * 4] = clamp(s.tall * (1 + 0.8 * q.damp), 0, 1) * 255;
      sort[k * 4 + 1] = s.seeds * (1 - q.wood) * 255;
      sort[k * 4 + 2] = clamp(s.flowers * (q.special === 'grass' ? 2.2 : 1) * (1 - 0.6 * q.wood), 0, 1) * 255;
      sort[k * 4 + 3] = (q.wood * 0.45 + (bog[q.b] ? 0.55 : 0)) * 255; // (under trees, and whether it is a wet country's)
    }
    if ((j & 7) === 7) yield;
  }
  const tex = (d, type, filter) => {
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, type);
    t.minFilter = t.magFilter = filter;
    t.needsUpdate = true;
    return t;
  };
  // is there anything to grow between these places? (a patch of bare snow or sand is not drawn at all)
  // (blooms: or any flower)
  const some = (map, at, x0, z0, x1, z1) => {
    const to = (v) => clamp((v + half) / cell, 0, n - 1),
      i1 = Math.ceil(to(x1)),
      j1 = Math.ceil(to(z1));
    for (let j = Math.floor(to(z0)); j <= j1; j++)
      for (let i = Math.floor(to(x0)); i <= i1; i++) if (map[(j * n + i) * 4 + at] > 4) return true;
    return false;
  };
  return {
    grows: (...box) => some(grow, 3, ...box),
    blooms: (...box) => some(sort, 2, ...box) && some(grow, 3, ...box),
    lie: tex(lie, THREE.FloatType, THREE.NearestFilter),
    grow: tex(grow, THREE.UnsignedByteType, THREE.LinearFilter),
    sort: tex(sort, THREE.UnsignedByteType, THREE.LinearFilter),
    at: new THREE.Vector4(half, cell, n, 0),
  };
}

/* ---------- the patches ---------- */
/* A patch of `size` metres with so many tufts of so many blades. For each point of a blade: position = across (-1, 0, 1), how
   far up (0 to 1), its tone; cl = where its tuft stands, and two dice of the tuft's; bl = which way the blade leans, how far,
   how long it is and how broad. */
const PATCHES = {};
function patchGeo(name, o) {
  if (PATCHES[name]) return PATCHES[name];
  const r = mulberry(o.seed),
    pos = [],
    cl = [],
    bl = [],
    idx = [],
    side = Math.ceil(Math.sqrt(o.tufts));
  let v = 0;
  for (let t = 0; t < side * side; t++) {
    // (a loose grid, so that no patch has a hole or a crowd in it)
    const x = ((t % side) + 0.08 + r() * 0.84) * (o.size / side),
      z = (Math.floor(t / side) + 0.08 + r() * 0.84) * (o.size / side),
      d1 = r(),
      d2 = r();
    for (let b = 0; b < o.blades; b++) {
      const a = (b / o.blades) * 6.283 + d1 * 6 + (r() - 0.5) * 1.1,
        lean = 0.22 + r() * 0.5,
        len = 0.62 + r() * 0.5,
        wide = o.wide * (0.8 + r() * 0.5),
        tone = 0.88 + r() * 0.24,
        put = (across, up) => {
          pos.push(across, up, tone);
          cl.push(x, z, d1, d2);
          bl.push(a, lean, len, wide);
          return v++;
        };
      if (o.bend) {
        const p = [put(-0.55, 0), put(0.55, 0), put(-0.95, 0.45), put(0.95, 0.45), put(0, 1)];
        idx.push(p[0], p[1], p[2], p[2], p[1], p[3], p[2], p[3], p[4]);
      } else idx.push(put(-1, 0), put(1, 0), put(0, 1));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(0.577), 3));
  g.setAttribute('color', new THREE.Uint8BufferAttribute(new Uint8Array(pos.length).fill(255), 3, true));
  g.setAttribute('cl', new THREE.Float32BufferAttribute(cl, 4));
  g.setAttribute('bl', new THREE.Float32BufferAttribute(bl, 4));
  g.setIndex(idx);
  g.dispose = () => {};
  return (PATCHES[name] = g);
}
/* A patch of flowers: stalks with heads of four shapes. position: a point of the flower at its own size; cl as above (the second
   die is the shape, in quarters); bl: what it is: 0 stalk, 1 petal, 2 heart. */
function flowerGeo(o) {
  if (PATCHES.flowers) return PATCHES.flowers;
  const r = mulberry(91),
    pos = [],
    cl = [],
    bl = [];
  const side = Math.ceil(Math.sqrt(o.tufts));
  for (let t = 0; t < side * side; t++) {
    const x = ((t % side) + r()) * (o.size / side),
      z = (Math.floor(t / side) + r()) * (o.size / side),
      kind = t % 4,
      d1 = r(),
      put = (p, w, tone) => {
        for (const q of p) pos.push(...q), cl.push(x, z, d1, (kind + 0.5) / 4), bl.push(w, tone, 0, 0);
      },
      h = [0.42, 0.62, 0.7, 0.5][kind] * (0.8 + r() * 0.4),
      turn = r() * 6;
    put(
      [
        [-0.007, 0, 0],
        [0.007, 0, 0],
        [0, h, 0],
      ],
      0,
      0.8,
    );
    if (kind === 1) {
      // a spire: bells in rings, smaller toward the top
      for (let i = 0; i < 7; i++) {
        const y = h * (0.45 + 0.09 * i),
          s = 0.055 * (1 - i * 0.1),
          a = turn + i * 2.1;
        for (const e of [0, 3.14]) {
          const cx = Math.cos(a + e),
            cz = Math.sin(a + e);
          put(
            [
              [cx * 0.004 - cz * s * 0.6, y, cz * 0.004 + cx * s * 0.6],
              [cx * 0.004 + cz * s * 0.6, y, cz * 0.004 - cx * s * 0.6],
              [cx * s * 1.3, y - s * 1.1, cz * s * 1.3],
            ],
            1,
            0.85 + 0.05 * i,
          );
        }
      }
      continue;
    }
    const n = [7, 0, 9, 5][kind],
      R1 = [0.075, 0, 0.075, 0.085][kind],
      cup = [0.012, 0, 0.035, 0.055][kind],
      tx = (r() - 0.5) * 0.5,
      tz = (r() - 0.5) * 0.5, // which way the head nods
      at = (a, q, y) => [Math.cos(a) * q, h + y + Math.cos(a) * q * tx + Math.sin(a) * q * tz, Math.sin(a) * q];
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * 6.283,
        w = kind === 3 ? 0.66 : 0.36;
      if (kind === 2) {
        const q = i ? R1 * (0.55 + 0.45 * (i % 2)) : 0,
          s = 0.019;
        put([at(a, q, 0), [0, h - 0.1, 0], at(a + 0.08, q, 0)], 0, 1);
        const m = at(a, q, 0.008);
        put(
          [
            [m[0] - s, m[1], m[2] - s * 0.6],
            [m[0], m[1] + 0.006, m[2] + s],
            [m[0] + s, m[1], m[2] - s * 0.6],
          ],
          1,
          1,
        );
      } else {
        // a petal: broad in the middle, blunt at its end
        const o = at(a, 0.006, 0),
          up = i % 2 ? 0.006 : 0,
          l = at(a - w, R1 * 0.66, cup * 0.45 + up),
          r2 = at(a + w, R1 * 0.66, cup * 0.45 + up),
          e = at(a - w * 0.42, R1, cup + up),
          f = at(a + w * 0.42, R1, cup + up),
          tone = i % 2 ? 1 : 0.9;
        put([o, l, r2], 1, tone * 0.92);
        put([l, e, r2], 1, tone);
        put([e, f, r2], 1, tone * 1.05);
      }
    }
    if (kind !== 2)
      for (let i = 0; i < 3; i++) put([at(i * 2.1, 0.022, 0.018), at((i + 1) * 2.1, 0.022, 0.018), [0, h + 0.03, 0]], 2, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(0.577), 3));
  g.setAttribute('color', new THREE.Uint8BufferAttribute(new Uint8Array(pos.length).fill(255), 3, true));
  g.setAttribute('cl', new THREE.Float32BufferAttribute(cl, 4));
  g.setAttribute('bl', new THREE.Float32BufferAttribute(bl, 4));
  g.dispose = () => {};
  return (PATCHES.flowers = g);
}

/* ---------- the shader ---------- */
const SHARED = {
  tLie: { value: null },
  tGrow: { value: null },
  tSort: { value: null },
  tMac: { value: null },
  tTread: { value: null },
  tAt: { value: new THREE.Vector4() },
  tTreadAt: { value: new THREE.Vector4(0, 0, 1, 0) },
  tMe: { value: new THREE.Vector3() },
  tPx: { value: 0.001 }, // how broad a point of the screen is, a metre away
};
// the lie of the land under a point, between the three corners of the ground's own triangle: exactly what is walked on
const LIE = `
uniform sampler2D tLie, tGrow, tSort, tMac, tTread; uniform vec4 tAt, tTreadAt; uniform vec3 tMe; uniform float tPx; uniform float windTime, windStrength;
vec4 lieAt(vec2 p) {
  vec2 q = clamp((p + tAt.x) / tAt.y, vec2(0.0), vec2(tAt.z - 1.001)); ivec2 i = ivec2(q); vec2 f = q - vec2(i);
  vec4 b = texelFetch(tLie, i + ivec2(1, 0), 0), c = texelFetch(tLie, i + ivec2(0, 1), 0);
  if (f.x + f.y <= 1.0) { vec4 a = texelFetch(tLie, i, 0); return a + (b - a) * f.x + (c - a) * f.y; }
  vec4 d = texelFetch(tLie, i + ivec2(1, 1), 0); return d + (c - d) * (1.0 - f.x) + (b - d) * (1.0 - f.y);
}
float h11(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
// the wind goes over the land in waves: 0 to 1 at a place, with a slower swell in it
float gustAt(vec2 p) {
  float t = windTime, s = 0.65 + 0.35 * windStrength;
  float a = sin(p.x * 0.11 + p.y * 0.045 - t * 1.25 * s + 1.7 * sin(p.y * 0.052 + t * 0.13)) * 0.5 + 0.5;
  float b = sin(p.x * 0.31 - p.y * 0.13 - t * 2.2 * s + sin(p.y * 0.19)) * 0.5 + 0.5;
  return a * a * (0.72 + 0.28 * b);
}`;
// where the patch's tuft stands: each patch is turned its own way, and its dice are thrown again (instanceColor: turn, two numbers)
const STAND = `
  vec2 cs = instanceColor.x < 0.25 ? cl.xy : instanceColor.x < 0.5 ? vec2(PATCH - cl.y, cl.x) : instanceColor.x < 0.75 ? vec2(PATCH) - cl.xy : vec2(cl.y, PATCH - cl.x);
  vec2 foot = instanceMatrix[3].xz + cs;
  float d1 = fract(cl.z + instanceColor.y), d2 = fract(cl.w + instanceColor.z);
  float away = distance(foot, tMe.xz);
  vec3 at = vec3(foot.x, -9999.0, foot.y), bc = vec3(0.0), tn = vec3(0.0, 1.0, 0.0);
  // This ring's turn, by the tuft's own dice; and is it in the picture at all, from side to side? Both are asked before
  // anything is read from the land's pictures: that is what costs, at every corner of every blade.
  // (The eye never leans over, so how far a thing is to the side does not depend on its height. How deep it lies does, when
  // one looks up or down: hence the margin.)
  float ring = RINGS;
  vec2 ey = foot + modelMatrix[3].xz - cameraPosition.xz;
  vec2 fore = -vec2(viewMatrix[0].z, viewMatrix[2].z);
  float side = abs(dot(vec2(viewMatrix[0].x, viewMatrix[2].x), ey)) * projectionMatrix[0][0];
  if (ring > 0.0 && side < max(0.0, dot(fore, ey)) + 4.0 + 60.0 * abs(viewMatrix[1].z)) {
  vec4 lie = lieAt(foot); vec2 guv = ((foot + tAt.x) / tAt.y + 0.5) / tAt.z;
  vec4 grow = textureLod(tGrow, guv, 0.0), sort = textureLod(tSort, guv, 0.0), mac = textureLod(tMac, foot / 168.0, 0.0);
  tn = normalize(vec3(lie.y, 1.0, lie.z));
  float bog = step(0.52, sort.w); sort.w = (sort.w - 0.55 * bog) / 0.45;
  vec4 trod = textureLod(tTread, (foot - tTreadAt.xy) * tTreadAt.z, 0.0);`;
const BLADE = `
  // the sward: cropped here, deep there
  float deep = smoothstep(0.34, 0.68, mac.g * 0.7 + mac.a * 0.3);
  float tall = sort.x * mix(0.46, 1.25, deep) * (0.75 + 0.5 * d1);
  float dens = grow.a * mix(1.15, 0.92, sort.w);
  float bare = smoothstep(0.585, 0.64, mac.b); // (where bare earth shows through: soil.js)
  float keep = step(d2, dens * (1.0 - 0.93 * bare)) * smoothstep(0.15, 0.7 + d1 * 0.8, lie.w);
  keep *= ring;
  if (keep > 0.01) { // (what does not grow is not worked out)
  float seed = step(0.86, fract(d1 * 7.3 + d2 * 3.1)) * step(1.0 - max(sort.y, bog * 0.8), deep * 0.9 + 0.1); // a tuft of seed heads
  float cotton = bog * seed * step(d1, 0.62); // (in a wet country: cotton grass, and rushes)
  tall *= 1.0 + 0.55 * seed;
  tall *= keep * mix(1.0, 0.22, trod.r) * mix(1.0, 0.62, smoothstep(1.6, 0.4, lie.w));
  float up = position.y, len = bl.z * tall, wide = bl.w * mix(1.0, 0.62, seed) * (1.0 + 2.2 * cotton * step(0.6, up));
  float ang = bl.x + d2 * 6.283; vec2 dir = vec2(cos(ang), sin(ang));
  // the wind's wave bends it over, and it shivers
  float gust = gustAt(foot), str = 0.32 + 0.3 * windStrength;
  vec2 wd = vec2(0.925, 0.38);
  vec2 lean = dir * bl.y * (0.6 + 0.4 * d1) + wd * (gust * str + 0.06 * sin(windTime * (3.1 + d1) + d2 * 20.0) * windStrength);
  // it parts round the traveller's legs
  vec2 off = foot - tMe.xz; float od = length(off); lean += off / max(od, 0.05) * 1.5 * smoothstep(1.15, 0.25, od);
  lean *= 1.0 + 2.0 * trod.r;
  float ll = length(lean); lean *= min(1.0, 1.35 / max(ll, 0.01)); ll = min(ll, 1.35);
  at = vec3(foot.x, lie.x - 0.03, foot.y);
  at.xz += dir * 0.05 * (1.0 + bl.y) + lean * len * up * up * 0.8;
  at.y += len * up * (1.0 - 0.32 * ll * ll * up * 0.55);
  // its flat side is half turned to the eye, and it is never thinner than a point of the screen
  vec3 eye = cameraPosition - modelMatrix[3].xyz;
  vec2 to = normalize(at.xz - eye.xz + 1e-4), acr = normalize(mix(vec2(-dir.y, dir.x), vec2(-to.y, to.x) * sign(dot(vec2(-dir.y, dir.x), vec2(-to.y, to.x)) + 1e-4), 0.55));
  float far = distance(at, eye);
  wide = max(wide * min(1.0, tall * 4.0), far * tPx * 1.5) * step(0.012, len);
  at.xz += acr * position.x * wide * 0.5;
  // colour: the ground's at the foot, lighter to the tip, less so far off; a patch of the land is lusher or drier as the ground is
  float pr = mac.r, p1 = smoothstep(0.38, 0.46, pr), p2 = smoothstep(0.53, 0.61, pr);
  vec3 lushT = mix(mix(vec3(1.06, 0.97, 0.88), vec3(1.0), p1), vec3(0.86, 0.98, 0.86), p2);
  vec3 base = grow.rgb * lushT; base.b = max(base.b, 0.3 * min(base.r, base.g)); base *= vec3(0.93, 1.0, 1.0);
  float bl0 = dot(base, vec3(0.3, 0.59, 0.11)); if (bl0 > 0.34) base *= (0.34 + (bl0 - 0.34) * 0.4) / bl0;
  float near = 1.0 - smoothstep(FADE0, FADE1, far);
  vec3 tipC = mix(base * 1.09, base * vec3(1.34, 1.3, 1.08) + vec3(0.035, 0.035, 0.012), 0.15 + 0.85 * near);
  tipC = mix(tipC, mix(vec3(0.86, 0.74, 0.46), mix(vec3(0.42, 0.27, 0.16), vec3(0.95, 0.95, 0.9), cotton), bog), seed * (0.4 + 0.3 * near + 0.3 * bog));
  float sedge = bog * (1.0 - seed) * smoothstep(0.4, 0.56, mac.g * 0.6 + mac.r * 0.4); // sedge, in drifts
  tipC = mix(tipC, vec3(0.62, 0.45, 0.2), sedge * 0.62); base = mix(base, vec3(0.34, 0.29, 0.15), sedge * 0.4);
  bc = mix(base * mix(0.97, 0.76, near), tipC, up * up * 0.35 + up * 0.65);
  if (cotton > 0.5 && up < 0.6) bc = base * 0.92;
  bc *= mix(1.0, position.z, 0.15 + 0.85 * near) * (1.0 + 0.16 * gust * up * near);
  bc *= 1.0 - 0.2 * lWet * (1.0 - 0.5 * up);
  }}`;
const FLOWER = `
  // each sort grows in drifts of its own
  float kind = floor(cl.w * 4.0), m1 = textureLod(tMac, foot / 97.0 + kind * vec2(0.31, 0.17), 0.0).g, m2 = textureLod(tMac, foot / 41.0 + kind * 0.43, 0.0).r;
  float drift = smoothstep(0.62 - 0.24 * sort.z, 0.78 - 0.2 * sort.z, m1 * 0.65 + m2 * 0.35);
  float deep = smoothstep(0.34, 0.68, mac.g * 0.7 + mac.a * 0.3);
  float keep = step(d2, drift * step(0.02, sort.z) * smoothstep(0.1, 0.4, grow.a)) * step(1.2, lie.w) * (1.0 - trod.r);
  keep *= ring;
  if (keep > 0.01) { // (what does not grow is not worked out)
  float gust = gustAt(foot), sc = keep * (0.8 + 0.4 * d1) * mix(0.75, 1.25, deep);
  float an = d2 * 6.283, ca = cos(an), sa = sin(an);
  vec3 loc = position * sc; float up = position.y;
  loc.xz = mat2(ca, sa, -sa, ca) * loc.xz * (1.0 + 0.5 * smoothstep(8.0, 30.0, away));
  vec2 off = foot - tMe.xz; float od = length(off);
  vec2 lean = vec2(0.925, 0.38) * (0.1 + gust * (0.12 + 0.14 * windStrength)) + off / max(od, 0.05) * 0.9 * smoothstep(1.15, 0.25, od) + vec2(sin(windTime * 2.3 + d1 * 30.0), cos(windTime * 1.9 + d2 * 30.0)) * 0.03 * windStrength;
  at = vec3(foot.x, lie.x - 0.02, foot.y) + loc; at.xz += lean * up * up * sc * 1.4; at.y -= dot(lean, lean) * up * sc * 0.5;
  // which colour: one to a drift
  float pick = h11(floor(m1 * 3.0) + kind * 5.0 + floor(textureLod(tMac, foot / 520.0, 0.0).b * 6.0));
  vec3 pet = kind < 0.5 ? (pick < 0.45 ? vec3(0.95, 0.94, 0.9) : pick < 0.8 ? vec3(0.96, 0.8, 0.25) : vec3(0.92, 0.66, 0.78))
    : kind < 1.5 ? (pick < 0.4 ? vec3(0.5, 0.42, 0.82) : pick < 0.75 ? vec3(0.78, 0.42, 0.68) : vec3(0.38, 0.5, 0.86))
    : kind < 2.5 ? vec3(0.93, 0.93, 0.86) : (pick < 0.7 ? vec3(0.86, 0.25, 0.18) : vec3(0.95, 0.55, 0.2));
  // irises and loosestrife where poppies would be
  if (bog > 0.5) pet = kind < 0.5 ? vec3(0.97, 0.8, 0.2) : kind < 1.5 ? vec3(0.72, 0.34, 0.66) : kind < 2.5 ? pet : pick < 0.6 ? vec3(0.42, 0.38, 0.8) : vec3(0.95, 0.82, 0.3);
  bc = bl.x < 0.5 ? grow.rgb * bl.y : bl.x < 1.5 ? pet * bl.y : (kind < 2.5 ? vec3(0.86, 0.6, 0.16) : vec3(0.18, 0.13, 0.16));
  bc *= 1.0 - 0.12 * lWet;
  }}`;
// how much of a tuft this ring draws at a distance
const BLADE_RINGS = (inner) =>
  '(smoothstep(0.0, 1.0, (mix(RING1a, RING1b, d1) - away) / (RING1b * 0.08) + 0.5)' +
  (inner ? ' * smoothstep(0.0, 1.0, (away - mix(RING0a, RING0b, d1)) / (RING0b * 0.08) + 0.5))' : ')');
const FLOWER_RINGS = 'smoothstep(0.0, 1.0, (mix(RING1a, RING1b, d1) - away) / 3.0)';
const f1 = (v) => v.toFixed(2);
const MATS = {};
function turfMat(name, body, defs) {
  const key = name + Q.label;
  if (MATS[key]) return MATS[key];
  const m = celMat({ side: THREE.DoubleSide }, { ground: true, front: true });
  Object.assign(m.defines, defs);
  m.dispose = () => {}; // (kept from land to land)
  return (MATS[key] = patch(m, 'turf-' + key, (sh) => {
    Object.assign(sh.uniforms, SHARED, { windTime: WIND.time, windStrength: WIND.strength, lWet: LAND.wet });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 cl, bl; uniform float lWet;${LIE}`)
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>\n${STAND.replace('RINGS', body === FLOWER ? FLOWER_RINGS : BLADE_RINGS(defs.RING0b))}${body}\nvColor.rgb = bc;`,
      )
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = tn;')
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed = vec3(at.x - instanceMatrix[3].x, at.y, at.z - instanceMatrix[3].z);',
      );
  }));
}

/* ---------- the turf of one land ---------- */
let trodden = null;
const treadMap = () => {
  if (!trodden) {
    trodden = new THREE.DataTexture(new Uint8Array(TREAD * TREAD * 4), TREAD, TREAD, THREE.RGBAFormat);
    trodden.minFilter = trodden.magFilter = THREE.LinearFilter;
    trodden.needsUpdate = true;
    trodden.dispose = () => {};
  }
  return trodden;
};
let spots = [];
/* What lies on the ground and must be seen (prints, a thing let fall, bad ground): [x, z, metres round it], in the land's own
   coordinates. Called whenever such things are put out anew. */
function tread(list) {
  spots = list;
  treadAt = null;
}
let treadAt = null;
function drawTread(x, z) {
  if (treadAt && Math.abs(treadAt.x - x) + Math.abs(treadAt.z - z) < 10) return;
  const t = treadMap(),
    d = t.image.data,
    ox = Math.round(x) - TREAD / 2,
    oz = Math.round(z) - TREAD / 2;
  treadAt = { x, z };
  d.fill(0);
  for (const [sx, sz, r] of spots) {
    if (Math.abs(sx - x) > TREAD / 2 - 2 - r || Math.abs(sz - z) > TREAD / 2 - 2 - r) continue;
    for (let j = Math.floor(sz - r - 1 - oz); j <= sz + r + 1 - oz; j++)
      for (let i = Math.floor(sx - r - 1 - ox); i <= sx + r + 1 - ox; i++) {
        const k = (j * TREAD + i) * 4,
          v = clamp(1.3 - Math.hypot(i + 0.5 + ox - sx, j + 0.5 + oz - sz) / (r + 0.5), 0, 1);
        d[k] = Math.max(d[k], v * 255);
      }
  }
  t.needsUpdate = true;
  SHARED.tTreadAt.value.set(ox, oz, 1 / TREAD, 0);
}
/* ask(x, z, i, j, slope): what is known of a point of the land (scene.js): { b its biome, c its colour, grass 0 to 1, clear metres
   to the nearest road, water, town or field, damp, wood, special }. macro: the ground's own macro picture (soil.js), so that
   grass and ground are lush and dry in the same places. */
function* makeTurf(group, T, macro, ask) {
  const o = Q.turf;
  if (!o) return null;
  const pics = yield* landPictures(T, ask),
    [r0, r1, r2] = o.rings,
    k = o.thick,
    fades = { FADE0: f1(r1 * 0.35), FADE1: f1(r2 * 0.85) },
    ringDefs = (a, b) =>
      Object.assign({ RING1a: f1(b * 0.74), RING1b: f1(b) }, a ? { RING0a: f1(a * 0.74), RING0b: f1(a) } : {}, fades),
    sets = [
      ['close' + Q.label, 4, { seed: 3, size: 4, tufts: 190 * k, blades: 5, wide: 0.032, bend: true }, 0, r0],
      ['mid' + Q.label, 8, { seed: 5, size: 8, tufts: 300 * k, blades: 4, wide: 0.06 }, r0, r1],
      ['far' + Q.label, 16, { seed: 7, size: 16, tufts: 340 * k, blades: 3, wide: 0.21 }, r1, r2],
    ].map(([name, size, g, a, b]) => {
      const most = Math.ceil((Math.PI * (b + size * 1.5) ** 2) / size / size) + 24,
        m = new THREE.InstancedMesh(
          patchGeo(name, g),
          turfMat(name, BLADE, Object.assign({ PATCH: f1(size) }, ringDefs(a, b))),
          most,
        );
      return { m, size, from: a * 0.7, to: b, most };
    });
  if (o.flowers) {
    const size = 8,
      b = o.flowers;
    const most = Math.ceil((Math.PI * (b + size * 1.5) ** 2) / size / size) + 24;
    sets.push({
      m: new THREE.InstancedMesh(
        flowerGeo({ size, tufts: 100 }),
        turfMat('flowers', FLOWER, Object.assign({ PATCH: f1(size) }, ringDefs(0, b))),
        most,
      ),
      size,
      from: 0,
      to: b,
      most,
      what: 'blooms',
    });
  }
  for (const q of sets) {
    q.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(q.most * 3), 3);
    q.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    q.m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    q.m.frustumCulled = false;
    q.m.count = 0;
    q.m.receiveShadow = true;
    q.m.renderOrder = 59; // (before the ground it stands on, after all that hides it)
    q.m.userData.turf = q.m.userData.flat = true;
    group.add(q.m);
  }
  const wrapX = T.land.cx * WORLD,
    wrapZ = T.land.cy * WORLD,
    hash = (i, j, n) => {
      const h = Math.imul(i ^ 0x5bd1, 374761393) ^ Math.imul(j ^ 0x3a7f, 668265263) ^ Math.imul(n, 2246822519);
      return (Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296;
    };
  let at = null,
    eye = -1;
  const rec = {
    dispose() {
      for (const t of [pics.lie, pics.grow, pics.sort]) t.dispose();
    },
    update(x, z, force) {
      Object.assign(SHARED.tLie, { value: pics.lie });
      SHARED.tGrow.value = pics.grow;
      SHARED.tSort.value = pics.sort;
      SHARED.tMac.value = macro;
      SHARED.tTread.value = treadMap();
      SHARED.tAt.value.copy(pics.at);
      SHARED.tMe.value.set(x, 0, z);
      SHARED.tPx.value = rec.px || 0.0015;
      drawTread(x, z);
      if (!force && at && eye === SEEN.n && Math.abs(at.x - x) + Math.abs(at.z - z) < 2) return;
      at = { x, z };
      eye = SEEN.n;
      for (const q of sets) {
        const L = q.size,
          M = q.m.instanceMatrix.array,
          C = q.m.instanceColor.array,
          far = q.to + L * 0.71 + 2,
          near = Math.max(0, q.from - L * 0.71 - 2);
        let n = 0;
        for (let j = Math.floor((z - far) / L); j <= Math.floor((z + far) / L); j++)
          for (let i = Math.floor((x - far) / L); i <= Math.floor((x + far) / L); i++) {
            const dx = (i + 0.5) * L - x,
              dz = (j + 0.5) * L - z,
              d = Math.hypot(dx, dz);
            if (d > far || d < near || n >= q.most || !inView(dx, dz, L * 0.71 - 8)) continue;
            if (!pics[q.what || 'grows'](i * L, j * L, (i + 1) * L, (j + 1) * L)) continue;
            const o = n * 16;
            M.fill(0, o, o + 16);
            M[o] = M[o + 5] = M[o + 10] = M[o + 15] = 1;
            M[o + 12] = i * L;
            M[o + 14] = j * L;
            const wi = R.wrap(i + Math.round(wrapX / L), 1 << 20),
              wj = R.wrap(j + Math.round(wrapZ / L), 1 << 20);
            C[n * 3] = hash(wi, wj, 1);
            C[n * 3 + 1] = hash(wi, wj, 2);
            C[n * 3 + 2] = hash(wi, wj, 3);
            n++;
          }
        q.m.count = n;
        q.m.visible = n > 0;
        for (const [b, w] of [
          [q.m.instanceMatrix, 16],
          [q.m.instanceColor, 3],
        ])
          b.clearUpdateRanges(), b.addUpdateRange(0, n * w), (b.needsUpdate = true);
      }
    },
  };
  return rec;
}
export { makeTurf, tread, SWARD, climate as swardClimate };
