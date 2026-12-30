/* The ground under one's feet (commission 15, in place of the material in grounds.js; which kinds a point of the land is
   still comes from kindsOf there). Everything here is paint: it costs no corners at all.

   - TWELVE SURFACES in three textures of four channels, drawn in code: grass, sand, rock, snow | earth, gravel, mud, crust |
     fallen leaves, moss, stalks, ripples. Each channel is a height of a sort: above 0.68 is drawn light, below 0.32 dark.
   - SURFACES GROW INTO EACH OTHER: where two meet, the higher point wins, so the edge of a meadow is made of tufts and
     stones stand out of the mud. No edge is a drawn curve.
   - THREE SIZES of difference: the grain under your boots, patches a few strides wide, and broad lands of lusher and drier
     growth. Two readings of each grain, one turned and larger, take turns, so that no repeat shows.
   - WHAT LIES THERE (the attribute `lay`): 0 how far one is under trees (leaves, moss), 1 how near water (dark, damp), 2 how
     worn (by a road), 3 what country it is: over a half dry (straw for moss, gold for green), under a half burnt (ash in
     drifts, and here and there a crack with the fire still in it).
   - WET (weather.js): the ground darkens, shines low against the sky, and the hollows fill; rain opens rings on them. */
import * as THREE from 'three';
import { Q } from '../quality.js';
import { celMat, patch } from '../cel.js';
import { groundsTextures, sinking } from '../grounds.js';
import { UNITS as U, board, dataTexture, heights, noiseField, stones, toByte, REACH } from '../paint.js';
import { WIND } from '../kit.js';
import { LAND } from './now.js';

let TEX = null;
const packed = (px, a, b, c, d) => {
  const out = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    out[i * 4] = toByte(a[i]);
    out[i * 4 + 1] = toByte(b[i]);
    out[i * 4 + 2] = toByte(c[i]);
    out[i * 4 + 3] = toByte(d[i]);
  }
  const t = dataTexture(out, px);
  t.dispose = () => {};
  return t;
};
// one channel of a texture made anew, the others kept
const instead = (tex, ch, h) => {
  const d = tex.image.data;
  for (let i = 0; i < h.length; i++) d[i * 4 + ch] = toByte(h[i]);
  tex.needsUpdate = true;
};
function soilTextures() {
  const T = groundsTextures(),
    px = T.px;
  if (TEX && TEX.px === px) return TEX;
  const mid = noiseField(px, 12, 12),
    fine = noiseField(px, 40, 14);
  // grass, seen from above: small tufts, each a rosette of short blades, dark where they meet
  let B = board(px, 1913);
  B.each((x, y, i) => (B.T[i] = 0.5 + (fine[i] - 0.5) * 0.22));
  for (let k = 0; k < 560; k++) {
    // (a tuft: a few short blades from one foot, some catching the light, some in the shade of the rest)
    const x = B.r() * U,
      y = B.r() * U,
      a0 = B.r() * 6.283;
    for (let b = 0; b < 4; b++) {
      const a = a0 + b * 1.45 + B.r() * 0.7,
        l = (3 + B.r() * 4) * (U / 256),
        o = 0.6 * (U / 256);
      B.stroke(
        b < 2 ? B.D : B.L,
        x + Math.cos(a) * o,
        y + Math.sin(a) * o,
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
        1.15 * (U / 256),
        0.2,
      );
    }
  }
  instead(T.a, 0, heights(B));
  // earth: crumbs and small clods, a crack here and there, stones pressed into it
  B = board(px, 41);
  const crumb = stones(px, 26, B.r, 1);
  B.each((x, y, i) => {
    const c = crumb(x / B.k - 0.5, y / B.k - 0.5);
    B.T[i] = 0.5 + (mid[i] - 0.5) * 0.34 + (c.b - 0.5) * 0.12;
    if (c.b > 0.55) B.D[i] = Math.min(REACH, 0.7 - ((c.d2 - c.d1) * B.k) / 2 + (mid[i] - 0.6) * 5);
  });
  for (let k = 0; k < 7; k++) B.crack(B.D, B.r() * U, B.r() * U, B.r() * 6.3, 10, 6, 1.1, 1.3);
  for (let k = 0; k < 46; k++) {
    const x = B.r() * U,
      y = B.r() * U,
      w = 0.8 + B.r() * B.r() * 3.4;
    B.stroke(B.D, x, y + w * 0.5, x + w, y + w * 0.5, w, w * 0.8);
    B.stroke(B.L, x, y - w * 0.35, x + w, y - w * 0.35, w * 0.72, w * 0.5);
  }
  instead(T.b, 0, heights(B));
  // fallen leaves: lying over each other every way, some light, some dark, the rib drawn on the larger
  B = board(px, 87);
  B.each((x, y, i) => (B.T[i] = 0.4 + (mid[i] - 0.5) * 0.2));
  for (let k = 0; k < 420; k++) {
    const x = B.r() * U,
      y = B.r() * U,
      a = B.r() * 6.283,
      l = 3.2 + B.r() * 4,
      c = Math.cos(a),
      s = Math.sin(a),
      f = k % 9 < 5 ? B.L : B.D;
    B.stroke(f, x - c * l * 0.5, y - s * l * 0.5, x, y, 0.2, l * 0.27);
    B.stroke(f, x, y, x + c * l * 0.5, y + s * l * 0.5, l * 0.27, 0.1);
  }
  const leaves = heights(B, 2);
  // moss: cushions, soft and round, close together
  B = board(px, 93);
  const cush = stones(px, 15, B.r, 0.95),
    cell = U / 15;
  B.each((x, y, i) => {
    const c = cush(x / B.k - 0.5, y / B.k - 0.5),
      d = ((c.d2 - c.d1) * B.k) / 2;
    B.T[i] = 0.44 + 0.2 * Math.min(1, d / (cell * 0.4)) + (fine[i] - 0.5) * 0.24;
    B.D[i] = 0.4 - d;
    B.L[i] = Math.min(1.4 - Math.abs(d - 3), (c.dy * B.k) / 3 - 0.8);
  });
  const moss = heights(B, 3);
  // stalks: straw and dead stems lying, mostly one way
  B = board(px, 95);
  for (let k = 0; k < 260; k++) {
    const x = B.r() * U,
      y = B.r() * U,
      a = 0.5 + (B.r() - 0.5) * 1.5,
      l = 10 + B.r() * 16;
    B.stroke(k % 3 ? B.L : B.D, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.75, 0.3);
  }
  const stalks = heights(B);
  // ripples: what still water and wind-smoothed ground share
  const rip = new Float32Array(px * px);
  for (let i = 0; i < rip.length; i++) rip[i] = mid[i] * 0.6 + fine[i] * 0.4;
  return (TEX = { px, a: T.a, b: T.b, c: packed(px, leaves, moss, stalks, rip), macro: T.macro });
}

const RINGS = `
// rain on still water: rings that open and are gone, a new place each time
float rings(vec2 p, float t) {
  float m = 0.0;
  for (int i = 0; i < 2; i++) {
    vec2 q = p * (2.1 + float(i) * 0.9) + float(i) * vec2(3.7, 1.3), c = floor(q);
    float s = fract(sin(dot(c, vec2(12.99, 78.23)) + float(i)) * 43758.5), ph = t * 1.7 + s * 7.0, k = floor(ph), a = ph - k;
    vec2 o = 0.3 + 0.4 * fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3))) + k * 5.31) * 43758.5);
    float r = distance(q - c, o), w = fwidth(q.x) + 0.012;
    m = max(m, (1.0 - smoothstep(w, w * 2.2, abs(r - a * 0.3))) * (1.0 - a) * step(0.3, fract(s * 13.0 + k * 0.37)));
  }
  return m;
}`;
const SKYNOW = { value: new THREE.Color(0xa8c4dc) }; // what a puddle mirrors
const setSoilSky = (c) => SKYNOW.value.copy(c);

const MATS = {};
function soilMaterial(far) {
  const key = Q.label + (far ? '-far' : '');
  if (MATS[key]) return MATS[key];
  const T = soilTextures(),
    hi = Q.ratio > 2,
    near = !far;
  const m = celMat({}, { ground: true });
  m.dispose = () => {}; // (kept from land to land)
  return (MATS[key] = patch(m, 'soil' + (hi ? '-hi' : '') + (far ? '-far' : ''), (sh) => {
    Object.assign(sh.uniforms, {
      gA: { value: T.a },
      gB: { value: T.b },
      gC: { value: T.c },
      gM: { value: T.macro },
      lWet: LAND.wet,
      lRain: LAND.rain,
      lSnow: LAND.snow,
      lSky: SKYNOW,
      windTime: WIND.time,
    });
    sh.vertexShader = sinking(
      sh.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute vec4 surf, surf2, lay;\nvarying vec4 vSurf, vSurf2, vLay, vLie;\nvarying vec2 vGround;',
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvSurf = surf; vSurf2 = surf2; vLay = lay;\nvGround = position.xz / 4.8;\nvLie = vec4(normal, position.y);',
        ),
    );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D gA, gB, gC, gM; uniform float lWet, lRain, lSnow, windTime; uniform vec3 lSky;
varying vec4 vSurf, vSurf2, vLay, vLie; varying vec2 vGround;
float pool = 0.0, sheen = 0.0, ember = 0.0;
float hash1(float n) { return fract(sin(n * 91.345) * 47453.545); }
float maxOf(vec4 v) { return max(max(v.x, v.y), max(v.z, v.w)); }
${near && hi ? RINGS : ''}`,
      )
      .replace('#include <color_fragment>', `#include <color_fragment>\n${paint(near, hi)}`)
      .replace(
        '#include <fog_fragment>',
        `// still water lies in the hollows and has the sky in it; wet ground shines low against the light
if (pool + sheen > 0.0) {
  float look = abs(dot(normalize(vViewPosition), normalize(vNormal)));
  float mir = pool * (0.26 + 0.3 * smoothstep(0.62, 0.55, look)) * (1.0 - 0.6 * smoothstep(25.0, 90.0, length(vViewPosition))) + sheen * 0.42 * smoothstep(0.34, 0.06, look);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, lSky, mir);
  ${near && hi ? 'if (lRain > 0.02 && pool > 0.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, min(vec3(1.0), lSky * 1.35 + 0.08), rings(vGround * 4.8, windTime) * lRain * 0.55);' : ''}
}
gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.34, 0.07) * (0.82 + 0.18 * sin(windTime * 0.6 + vGround.x * 1.7)), ember);
#include <fog_fragment>`,
      );
  }));
}
const TINTS = `w1.x * vec3(0.97, 1.02, 0.9) + w1.y * vec3(1.05, 0.99, 0.84) + w1.z * vec3(0.9, 0.94, 1.02) + w1.w * vec3(1.02, 1.04, 1.08)
  + w2.x * vec3(1.03, 0.88, 0.74) + w2.y * vec3(0.95, 0.96, 1.0) + w2.z * vec3(0.7, 0.66, 0.62) + w2.w * vec3(1.07, 1.05, 1.02)`;
const paint = (near, hi) => `
vec4 M = texture2D(gM, vGround * (4.8 / 168.0)), M2 = texture2D(gM, vGround * (4.8 / 43.0) + 0.37);
// the grains: read where the macro has slid them${hi ? ', and in places from a second reading, larger and turned' : ''}
vec2 uv = vGround + (M.rg - 0.5) * 0.7;
vec4 A = texture2D(gA, uv), B = texture2D(gB, uv);
${hi ? 'vec4 C = texture2D(gC, uv); A.x = texture2D(gA, uv * 2.7).x; // (grass is the finest of them)' : 'vec4 C = vec4(B.x, A.z, B.y, A.w);'}
${
  hi
    ? `vec2 uv2 = mat2(0.8, -0.6, 0.6, 0.8) * vGround * 0.43 + 0.37;
float turn = smoothstep(0.46, 0.54, M2.g + (A.x - 0.5) * 0.3);
vec4 A2 = texture2D(gA, uv2); A2.x = texture2D(gA, uv2 * 4.3).x; A = mix(A, A2, turn); B = mix(B, texture2D(gB, uv2), turn); C = mix(C, texture2D(gC, uv2 * 1.7), turn);`
    : ''
}
// how far off: fine marks run together there, and the middle sizes speak
float dst = length(vViewPosition), fine = 1.0 - smoothstep(22.0, 90.0, dst);
// kinds that meet grow into each other: whichever stands higher at this point wins
vec4 w1 = vSurf * (0.3 + 0.75 * vec4(M.a, M.g, 1.0 - M.a, M.b) + 0.75 * A), w2 = vSurf2 * (0.3 + 0.75 * vec4(1.0 - M.g, M.a, M.b, 1.0 - M.b) + 0.75 * B);
w1 *= w1; w2 *= w2; w1 *= w1 * w1; w2 *= w2 * w2;
float wt = dot(w1, vec4(1.0)) + dot(w2, vec4(1.0)) + 1e-6; w1 /= wt; w2 /= wt;
// bare earth through the grass, its edge made of tufts; and where feet have gone by the road
float bare = smoothstep(0.0, 0.05, M.b + (M2.b - 0.5) * 0.16 - 0.625 - (A.x - 0.5) * 0.12 + vLay.z * 0.55) * w1.x;
w2.x += bare; w1.x -= bare;
float grain = dot(A, w1) + dot(B, w2);
vec3 tint = ${TINTS};
// broad lands of lusher and drier growth, and within them patches a few strides wide
float pf = M.r + (M2.r - 0.5) * 0.16 + (grain - 0.5) * 0.16;
float p1 = smoothstep(0.4, 0.44, pf), p2 = smoothstep(0.55, 0.59, pf), p3 = smoothstep(0.57, 0.61, M2.g + (grain - 0.5) * 0.2), p4 = smoothstep(0.42, 0.38, M2.r + (grain - 0.5) * 0.2);
tint *= mix(mix(vec3(0.95), vec3(1.0), p1), vec3(1.05), p2);
tint *= mix(vec3(1.0), mix(mix(vec3(1.06, 0.97, 0.88), vec3(1.0), p1), vec3(0.86, 0.98, 0.86), p2), w1.x);
tint *= 1.0 + (p3 * 0.075 - p4 * 0.085) * (1.0 - 0.5 * w1.w);
tint = mix(tint, tint * vec3(1.05, 1.0, 0.92), p3 * w1.x * 0.7);
diffuseColor.rgb *= tint;
{ float bl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.13, 0.95, 0.73) * bl * 0.7, clamp(bare, 0.0, 1.0) * 0.85); }
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), 0.2 * w1.x); // grass is never neon
diffuseColor.r *= 1.0 - 0.07 * w1.x;
diffuseColor.b = max(diffuseColor.b, 0.3 * min(diffuseColor.r, diffuseColor.g) * w1.x);
float white = smoothstep(0.5, 0.66, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))) * w2.w; // salt, not ash
float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
float knee = mix(0.5, 0.34, w1.x);
if (lum > knee) diffuseColor.rgb *= (knee + (lum - knee) * 0.4) / lum;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.665, 0.73), 0.72 * w1.w);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.72, 0.73) * (0.94 + 0.1 * p2), 0.9 * white);
// under trees: fallen leaves in drifts over moss and earth
float open = 1.0 - w1.w;
float dry = clamp(vLay.w * 2.0 - 1.02, 0.0, 1.0), burnt = clamp(1.0 - vLay.w * 2.0, 0.0, 1.0);
if (dry + burnt > 0.0) { // dry country: grass goes to straw and gold. burnt country: charcoal, with pale ash blown into drifts
  float bl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.36, 1.06, 0.5) * bl, min(1.0, dry * 1.5) * 0.62 * w1.x * (0.6 + 0.4 * p1));
  float drift = smoothstep(0.0, 0.05, M.r * 0.55 + M2.g * 0.5 - 0.53 - (grain - 0.5) * 0.12) * burnt;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.95, 0.96) * bl * 0.78, burnt * 0.8);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.425, 0.43), drift * 0.62);
  ember = burnt * (1.0 - drift) * (w2.w + w1.z * 0.6 + w2.x * 0.5) * smoothstep(0.55, 0.62, M2.a) * smoothstep(0.27, 0.2, grain) * (1.0 - smoothstep(30.0, 80.0, dst));
}
float litter = 0.0, mossy = 0.0, wild = max(vLay.x, vLay.y);
if (wild > 0.02) {
litter = smoothstep(0.02, 0.09, vLay.x) * smoothstep(0.0, 0.06, vLay.x * 1.2 + (M2.b - 0.5) * 1.3 + (C.x - 0.5) * 0.7 - 0.5) * open;
mossy = smoothstep(0.0, 0.05, max(vLay.x * 0.8, vLay.y * 0.7) + (M2.g - 0.5) * 1.5 + (C.y - 0.5) * 0.5 - 0.62) * open * (1.0 - litter) * smoothstep(0.03, 0.2, wild) * (1.0 - dry) * (1.0 - burnt);
float L0 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
vec3 leafC = mix(vec3(1.3, 0.92, 0.56), vec3(1.12, 0.96, 0.62), smoothstep(0.45, 0.55, M2.a)) * (0.13 + 0.6 * L0);
leafC = mix(mix(leafC, vec3(1.18, 0.98, 0.66) * (0.12 + 0.66 * L0), dry), vec3(0.92, 0.88, 0.9) * (0.05 + 0.6 * L0), burnt);
litter *= 1.0 - 0.35 * dry;
diffuseColor.rgb = mix(diffuseColor.rgb, leafC, litter * 0.88);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 1.12, 0.42) * (0.1 + 0.72 * L0), mossy * 0.8);
diffuseColor.rgb *= 1.0 - 0.14 * vLay.x * open;
grain = mix(grain, C.x, litter); grain = mix(grain, C.y, mossy);
}
// the drawing: a light tone and a dark one and two between, each kind as strong as suits it
float lt = cutS(mix(0.68, 0.62, w1.x), grain), dk = 1.0 - cutS(mix(0.32, 0.38, w1.x), grain);
float kl = dot(w1, vec4(0.17, 0.1, 0.12, 0.09)) + dot(w2, vec4(0.16, 0.2, 0.3, 0.09)) + litter * 0.1;
float kd = dot(w1, vec4(0.17, 0.13, 0.26, 0.1)) + dot(w2, vec4(0.22, 0.34, 0.26, 0.24)) + litter * 0.12;
vec3 lie = normalize(vLie.xyz);
vec3 gp = vec3(vGround.x * 4.8, vLie.w, vGround.y * 4.8), gn = normalize(cross(dFdy(gp), dFdx(gp)) + 1e-9);
float steep = max(1.0 - lie.y, (1.0 - abs(gn.y)) * 0.85 * smoothstep(5.0, 16.0, dst)); // (near to, a face's own slope would show its edges)
float cliff = smoothstep(-0.012, 0.012, steep - 0.225 + (M.a - 0.5) * 0.09 + (M2.r - 0.5) * 0.1 - (grain - 0.5) * 0.07) * (1.0 - w1.w * 0.6);
if (cliff > 0.0) {
  // steep ground is rock in beds of unequal thickness: each its own tone, a lit lip, a dark seam under it, split from top to bottom
  // into blocks, some standing forward; weather streaks run down it, and moss or grass sits on the ledges
  float run = abs(lie.x) > abs(lie.z) ? vGround.y : vGround.x, by = vLie.w * 0.36 + 0.42 * sin(vLie.w * 0.62 + M.r * 5.0) + (M.g - 0.5) * 1.3 + (M2.a - 0.5) * 0.35 + (M.r - 0.5) * 3.0;
  float bw = clamp(fwidth(vLie.w) * 0.5 + 0.004, 0.004, 0.5), bed = floor(by), bf = by - bed, h = hash1(bed), h2 = hash1(bed + 31.0);
${
  hi
    ? `  float jx = run * (0.8 + h * 1.6) + h * 17.0 + (M.a - 0.5) * 0.9 + sin(vLie.w * 1.9 + h * 9.0) * 0.07, jw = clamp(fwidth(run) * 2.0 + 0.004, 0.004, 0.5), jn = floor(jx), jf = jx - jn, jh = hash1(jn + bed * 7.3);
  float seen = (1.0 - smoothstep(0.25, 0.5, max(bw, jw * 0.6))) * (0.3 + 0.7 * smoothstep(0.24, 0.42, steep)); // (beds seen from above would look like planks)
  float tone = 0.9 + 0.13 * floor(h * 3.0) + (jh > 0.72 ? -0.1 : jh < 0.2 ? 0.09 : 0.0);
`
    : '  float jh = 0.5, seen = (1.0 - smoothstep(0.25, 0.5, bw)) * (0.3 + 0.7 * smoothstep(0.24, 0.42, steep)), tone = 0.9 + 0.13 * floor(h * 3.0);'
}
  tone *= 1.0 + 0.2 * smoothstep(0.84 - bw, 0.84 + bw, bf);
  tone *= 1.0 - 0.42 * (1.0 - smoothstep(0.09 + 0.08 * h2 - bw, 0.09 + 0.08 * h2 + bw, bf));
${
  hi
    ? `  tone *= 1.0 - 0.34 * (1.0 - smoothstep(0.035 - jw, 0.035 + jw, min(jf, 1.0 - jf))) * step(0.35, jh);
  tone *= 1.0 - 0.1 * smoothstep(0.55, 0.6, texture2D(gM, vec2(run * 0.35, vLie.w * 0.006)).g);
  tone *= 1.0 + (0.1 * cutS(0.62, A.z) - 0.2 * (1.0 - cutS(0.34, A.z))) * fine;
`
    : ''
}
  float gl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  vec3 face = mix(diffuseColor.rgb, gl * vec3(1.08, 1.0, 0.9), 0.62) * mix(1.0, 0.92 + 0.16 * h2, seen);
  float ledge = smoothstep(0.72, 0.8, bf + (M2.b - 0.5) * 0.9) * step(0.45, h2) * w1.x;
  lt *= 1.0 - cliff; dk *= 1.0 - cliff;
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(face * mix(1.0, tone, seen), diffuseColor.rgb, ledge * 0.8 * seen), cliff);
  celBump += cliff * seen * ((h - 0.5) * 0.18 + (jh - 0.5) * 0.3) * (1.0 - ledge);
  litter *= 1.0 - cliff;
}
diffuseColor.rgb *= 1.0 + lt * kl;
diffuseColor.rgb *= 1.0 - dk * kd * mix(vec3(1.05, 1.0, 0.82), vec3(2.0, 1.35, 0.55), w1.w);
// fresh snow where none lies as a rule: on what faces up, first in the hollows of the grain
float fresh = smoothstep(0.0, 0.08, lSnow * 1.25 - 0.2 - (grain - 0.4) * 0.7 - steep * 1.6 - vLay.x * 0.25) * open * step(0.01, lSnow);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.71, 0.78), fresh * 0.92);
// damp by the water, dark in the rain; and the hollows fill
float damp = max(vLay.y * 0.75, lWet) * (1.0 - fresh) * (1.0 - w1.w * 0.8);
diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.74, 0.78), damp * (0.55 + 0.45 * (w2.x + w2.y + w2.z + litter)));
if (lWet > 0.02) {
sheen = lWet * (1.0 - fresh) * (0.35 + 0.65 * max(max(w2.x, w2.y), w2.z)) * (0.75 + 0.5 * cutS(0.5, grain));
  float hollow = M2.b * 0.55 + M.a * 0.2 + M.b * 0.25 + (w2.x + w2.z) * 0.05 + vLay.z * 0.14 - w1.x * 0.035;
  float fill = lWet * 0.2 + hollow - 0.765 - steep * 3.2 - (grain - 0.5) * 0.045;
  pool = cutS(0.0, fill) * step(0.05, lWet) * (1.0 - fresh) * (1.0 - cliff);
  float rim = cutS(-0.02, fill) * step(0.05, lWet) * (1.0 - cliff) - pool;
  diffuseColor.rgb *= 1.0 - 0.28 * max(rim, 0.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.52, 0.52), pool);
}
celBump += (M.g - 0.5) * (0.2 * w1.w + 0.16 * w1.y + 0.06) + (grain - 0.5) * 0.1 * fine * (1.0 - pool);`;
export { soilMaterial, soilTextures, setSoilSky, RINGS };
