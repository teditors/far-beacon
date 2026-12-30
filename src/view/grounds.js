/* Ground with character: eight kinds of ground you can tell apart at a glance, drawn in clean shapes (commission 10
   drew them anew; the kinds are commission 8's).

   - EIGHT KINDS, in two textures of four channels each, all made in code: grass (blades in tufts), sand (wind ripples),
     rock (broad planes, cracks), snow (drifts with blue hollows) | earth (clods, cracks, pebbles), gravel (round stones),
     mud (wet pools with a pale rim), crust (a salt or ash pan's plates). A channel holds a height of a sort: what stands
     above 0.68 is drawn in the kind's light tone, what lies below 0.32 in its dark one, cut crisp at any size, so the
     ground is always two to four flat tones and never a speckle.
   - WHICH KIND each point of the land is (kindsOf) comes from its colour (the biome's palette, so generated biomes work),
     how steep it is, and what the rules say lies there: a bog is mud, a salt pan crust, a frozen lake snow, scree gravel,
     a wood's floor earth and leaf, a stream's bank mud.
   - NO TILING: a macro texture (one 168 m tile) slides where the grain is read, so its repeat never lines up; on High a
     second, larger and turned reading is laid in between. The same macro paints the land in broad flat patches: lusher
     and drier grass, bare earth, drifts.
   - CLIFFS: steep ground is rock lying in beds, drawn by height, so a hillside has strata and a cliff has ledges.
   - EDGES: where two kinds meet, the weights are sharpened and wobbled by noise, so a sand bank or a bare patch has a
     crisp, irregular edge, with a thin darker line along it.

   Cost: three texture reads a pixel (five on High, one on Fallback). */
import * as THREE from 'three';
import { lerp } from './ctx.js';
import { Q } from './quality.js';
import { CEL, celMat, patch } from './cel.js';
import { REACH, UNITS as U, board, heights, noiseField, dataTexture, stones, toByte } from './paint.js';

/* ---------- the textures ---------- */
let TEX = null;
function pack(px, a, b, c, d) {
  const out = new Uint8Array(px * px * 4);
  for (let i = 0; i < px * px; i++) {
    out[i * 4] = toByte(a[i]);
    out[i * 4 + 1] = toByte(b[i]);
    out[i * 4 + 2] = toByte(c[i]);
    out[i * 4 + 3] = toByte(d[i]);
  }
  const t = dataTexture(out, px);
  t.dispose = () => {}; // made once, for every build
  return t;
}
function textures() {
  const px = Q.texPx >= 256 ? 256 : 128;
  if (TEX && TEX.px === px) return TEX;
  const mid = noiseField(px, 12, 12),
    big = noiseField(px, 4, 11);
  // grass: tufts of blades, each blade a tapering stroke, light ones over dark roots
  let B = board(px, 1913);
  for (let k = 0; k < 120; k++) {
    const x = B.r() * U,
      y = B.r() * U,
      n = 2 + Math.floor(B.r() * 3),
      dark = B.r() < 0.5;
    for (let b = 0; b < n; b++) {
      const lean = (b - (n - 1) / 2) * 3.4 + (B.r() - 0.5) * 2,
        len = 8 + B.r() * 8;
      B.stroke(dark ? B.D : B.L, x + (b - n / 2) * 1.6, y, x + lean * 1.6, y - len, 1.25, 0.2);
    }
  }
  const grass = heights(B);
  // sand: long wind ripples, broken here and there, a lit crest and a shaded lee
  B = board(px, 5);
  B.each((x, y, i) => {
    const ph = (y / U) * 7 + big[i] * 1.9 + mid[i] * 0.55,
      w = (ph - Math.floor(ph)) * (U / 7),
      brk = (mid[i] - 0.42) * 26; // where the ripple dies out
    B.L[i] = Math.min(1.5 - Math.abs(w - 14), brk);
    B.D[i] = Math.min(2.4 - Math.abs(w - 19), brk + 2);
  });
  for (let k = 0; k < 14; k++) B.spot(B.D, B.r() * U, B.r() * U, 1 + B.r());
  const sand = heights(B);
  // rock: broad planes, each its own tone, some split by cracks, with a lit upper edge
  B = board(px, 21);
  const plates = stones(px, 4, B.r, 0.95);
  B.each((x, y, i) => {
    const c = plates(x / B.k - 0.5, y / B.k - 0.5),
      d = ((c.d2 - c.d1) * B.k) / 2 + (mid[i] - 0.5) * 5;
    B.T[i] = c.b < 0.25 ? 0.26 : c.b > 0.75 ? 0.74 : 0.5;
    if (c.b > 0.3) B.D[i] = Math.max(B.D[i], 1.2 - d);
  });
  for (let k = 0; k < 9; k++) B.crack(B.D, B.r() * U, B.r() * U, B.r() * 6.3, 12, 5, 1.9, 1.2);
  const rock = heights(B, 2);
  // snow: broad drifts, a hollow of blue shade under the lip of each, a few glints
  B = board(px, 31);
  B.each((x, y, i) => {
    const ph = (y / U) * 2 + big[i] * 1.6 + mid[i] * 0.25,
      w = (ph - Math.floor(ph)) * (U / 2),
      brk = (mid[i] * 0.4 + big[i] * 0.6 - 0.46) * 60;
    B.D[i] = Math.min(6 - Math.abs(w - 40), brk);
    B.L[i] = Math.min(2.2 - Math.abs(w - 30), brk);
  });
  // (and small marks the wind left between them, so no stretch of snow is a blank sheet)
  for (let k = 0; k < 46; k++) {
    const x = B.r() * U,
      y = B.r() * U,
      l = 4 + B.r() * 9;
    B.stroke(k % 3 ? B.D : B.L, x, y, x + l, y + (B.r() - 0.5) * 3, 0.9 + B.r() * 0.5, 0.3);
  }
  for (let k = 0; k < 22; k++) B.spot(B.D, B.r() * U, B.r() * U, 0.7 + B.r() * 0.7);
  const snow = heights(B, 3);
  // earth: clods between broken cracks, and pebbles, each with its own shade
  B = board(px, 41);
  const clods = stones(px, 8, B.r, 1);
  B.each((x, y, i) => {
    const c = clods(x / B.k - 0.5, y / B.k - 0.5);
    if (c.b > 0.35) B.D[i] = Math.min(1.1 - ((c.d2 - c.d1) * B.k) / 2 - (mid[i] - 0.5) * 4, REACH);
  });
  for (let k = 0; k < 34; k++) pebble(B, B.r() * U, B.r() * U, 1.5 + B.r() * 2.6);
  const earth = heights(B);
  // gravel: round stones packed close, each with a crescent of light, dark between
  B = board(px, 51);
  const peb = stones(px, 13, B.r, 0.95),
    cell = U / 13;
  B.each((x, y, i) => {
    const c = peb(x / B.k - 0.5, y / B.k - 0.5),
      d = Math.min(((c.d2 - c.d1) * B.k) / 2 - 1.5, cell * 0.62 - c.d1 * B.k);
    B.J[i] = Math.min(REACH, d + 1);
    B.T[i] = 0.44 + 0.13 * c.b;
    B.L[i] = Math.min(1.6 - Math.abs(d - 2.6), (c.dy * B.k) / 3 - 0.4);
  });
  const gravel = heights(B, 2);
  // mud: dark wet pools with a pale rim, and drag marks
  B = board(px, 61);
  B.each((x, y, i) => {
    const p = (mid[i] * 0.55 + big[i] * 0.45 - 0.55) * 110;
    B.D[i] = p;
    B.L[i] = 1.3 - Math.abs(p + 4.5);
  });
  for (let k = 0; k < 14; k++) {
    const x = B.r() * U,
      y = B.r() * U;
    B.stroke(B.L, x, y, x + 9 + B.r() * 12, y + (B.r() - 0.5) * 4, 1, 0.2);
  }
  const mud = heights(B);
  // crust: a salt or ash pan, big pale plates with thin cracks and curled, lit rims
  B = board(px, 71);
  const pans = stones(px, 5, B.r, 0.8);
  B.each((x, y, i) => {
    const c = pans(x / B.k - 0.5, y / B.k - 0.5),
      d = ((c.d2 - c.d1) * B.k) / 2 + (mid[i] - 0.5) * 2;
    B.J[i] = Math.min(REACH, d - 1.1);
    B.L[i] = Math.min(1.1 - Math.abs(d - 4.2), (c.dy * B.k) / 4);
    B.T[i] = c.b < 0.2 ? 0.42 : 0.52;
  });
  const crust = heights(B, 2);
  // the macro (one tile of 168 m): r broad patches, g a middle noise, b patches of another kind, a small wobble
  const M = 256,
    m1 = noiseField(M, 7, 61),
    m2 = noiseField(M, 19, 62),
    m3 = noiseField(M, 11, 63),
    m4 = noiseField(M, 64, 64),
    mac = new Uint8Array(M * M * 4);
  for (let i = 0; i < M * M; i++) {
    mac[i * 4] = toByte(m1[i] * 0.7 + m2[i] * 0.3);
    mac[i * 4 + 1] = toByte(m2[i]);
    mac[i * 4 + 2] = toByte(m3[i] * 0.75 + m4[i] * 0.25);
    mac[i * 4 + 3] = toByte(m4[i]);
  }
  const macro = dataTexture(mac, M);
  macro.dispose = () => {};
  TEX = { px, a: pack(px, grass, sand, rock, snow), b: pack(px, earth, gravel, mud, crust), macro };
  return TEX;
}
// a stone on the ground: a lit top and a shaded foot
function pebble(B, x, y, w) {
  B.stroke(B.D, x, y + 1.1, x + w, y + 1.1, w, w * 0.8);
  B.stroke(B.L, x, y - 0.6, x + w, y - 0.6, w * 0.8, w * 0.6);
}

/* ---------- which kinds a point is ---------- */
// The kind a biome's special ground is, from its name (generated biomes name theirs from the same lists).
function specialKind(biome) {
  const n = ((biome && biome.special && biome.special.name) || '').toLowerCase();
  if (/bog|marsh|mire|fen|swamp|mud|reed/.test(n)) return 'mud';
  if (/salt|pan|crust|ash|glass|cinder/.test(n)) return 'crust';
  if (/ice|frozen|snow|glacier/.test(n)) return 'snow';
  if (/scree|stone|rock|boulder|gravel|shingle/.test(n)) return 'gravel';
  if (/meadow|flower|moss|heath/.test(n)) return 'grass';
  return 'earth';
}
const KINDS = ['grass', 'sand', 'rock', 'snow', 'earth', 'gravel', 'mud', 'crust'];
/* Eight weights summing to 1 (out: a Float32Array of 8), for a point of colour c and steepness steep (0 flat, 1 a cliff),
   with ctx: { forest, water, special (the masks 0..1), spec (the special's kind), cold (a cold climate), road }. */
function kindsOf(c, steep, ctx, out) {
  out.fill(0);
  const L = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b,
    max = Math.max(c.r, c.g, c.b),
    min = Math.min(c.r, c.g, c.b),
    sat = max > 0 ? (max - min) / max : 0,
    warm = c.r - c.b;
  // from the colour
  if (c.g >= c.r * 0.97 && c.g >= c.b * 0.9 && sat > 0.12)
    out[0] += 1; // green: grass
  else if (L > 0.72 && sat < 0.2)
    out[ctx.cold ? 3 : 7] += 1; // pale and grey: snow, or salt where it is not cold
  else if (c.b > c.r * 1.25 && c.b > c.g)
    out[3] += 0.8; // blue-white: snow
  else if (warm > 0.12 && L > 0.55)
    out[1] += 1; // warm and light: sand
  else if (warm > 0.06 && sat > 0.18)
    out[4] += 1; // brown: earth
  else if (sat < 0.15 && L < 0.45)
    out[2] += 0.7; // dark grey: rock
  else (out[5] += 0.6), (out[4] += 0.4); // the rest: stony earth
  // steep ground is bare rock
  const cliff = Math.min(1, Math.max(0, (steep - 0.25) * 3));
  out[2] += cliff * 1.5;
  // what the rules say lies here
  if (ctx.forest > 0) (out[4] += ctx.forest * 0.7), (out[0] += ctx.forest * 0.3);
  if (ctx.special > 0) out[KINDS.indexOf(ctx.spec)] += ctx.special * 2;
  if (ctx.water > 0) out[6] += ctx.water * 1.5; // a stream's bed and banks
  if (ctx.road) out[5] += 2; // the old ground under a road, where the road is not drawn as its own
  let t = 0;
  for (let i = 0; i < 8; i++) t += out[i];
  for (let i = 0; i < 8; i++) out[i] /= t || 1;
  return out;
}

/* ---------- the material ---------- */
// Past where the haze has closed over it the land sinks away, so that a hill cut off at the edge of what is drawn never
// stands against the sky like a wall.
const SINK = `
{
  float gone = distance((modelMatrix * vec4(transformed, 1.0)).xz, cameraPosition.xz) / fogFar;
  transformed.y -= 260.0 * smoothstep(0.93, 1.06, gone);
}
#include <project_vertex>`;
const sinking = (vs) =>
  vs.replace('#include <common>', '#include <common>\nuniform float fogFar;').replace('#include <project_vertex>', SINK);
const TINT = (
  a,
  b,
) => `${a}.x * vec3(0.97, 1.02, 0.9) + ${a}.y * vec3(1.05, 0.99, 0.84) + ${a}.z * vec3(0.9, 0.94, 1.02) + ${a}.w * vec3(1.02, 1.04, 1.08)
  + ${b}.x * vec3(1.03, 0.88, 0.74) + ${b}.y * vec3(0.95, 0.96, 1.0) + ${b}.z * vec3(0.7, 0.66, 0.62) + ${b}.w * vec3(1.07, 1.05, 1.02)`;
/* Fallback's: a shader of its own, since the land fills half the picture. The kinds' tints are worked out once, when the
   land is built (plainTint), and the slope to the sun, the haze and the lantern at the corners; a pixel reads one
   texture (broad flat patches, bare earth through the grass) and cuts the light into the same bands as cel.js. */
const TINTS = [
  [0.97, 1.02, 0.9],
  [1.05, 0.99, 0.84],
  [0.9, 0.94, 1.02],
  [1.02, 1.04, 1.08],
  [1.03, 0.88, 0.74],
  [0.95, 0.96, 1.0],
  [0.7, 0.66, 0.62],
  [1.07, 1.05, 1.02],
];
// the colour of a corner (c: r, g, b) under the kinds k (eight shares), changed in place
function plainTint(c, k) {
  const grey = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) * 0.16 * k[0];
  for (let e = 0; e < 3; e++) {
    let t = 0;
    for (let i = 0; i < 8; i++) t += k[i] * TINTS[i][e];
    c[e] = (c[e] * (1 - 0.16 * k[0]) + grey) * t;
  }
  const lum = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11,
    f = lum > 0.5 ? (0.5 + (lum - 0.5) * 0.4) / lum : 1;
  // (snow is white, and a little blue, whatever the land's own colour)
  for (let e = 0; e < 3; e++) c[e] = lerp(c[e] * f, [0.64, 0.7, 0.8][e], 0.8 * Math.min(1, k[3]));
  return c;
}
let PLAIN = null;
function plainGround(T) {
  if (PLAIN) return PLAIN;
  PLAIN = new THREE.ShaderMaterial({
    lights: true,
    fog: true,
    uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]), {
      gM: { value: T.macro },
      celE: CEL.celE,
      celSunW: CEL.celSunW,
    }),
    vertexShader: `#include <common>
attribute vec4 color; uniform vec3 celSunW; uniform float fogNear; uniform float fogFar;
varying vec4 vCol; varying vec4 vG; varying vec2 vS;
#if NUM_POINT_LIGHTS > 0
struct PointLight { vec3 position; vec3 color; float distance; float decay; }; uniform PointLight pointLights[NUM_POINT_LIGHTS];
varying float vP;
#endif
void main() {
  vS = vec2(position.y * 0.21, 1.0 - normal.y);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  #if NUM_POINT_LIGHTS > 0
    vP = 1.0 - distance(pointLights[0].position, mv.xyz) / max(0.01, pointLights[0].distance);
  #endif
  vCol = color;
  vG = vec4(position.xz / 168.0, dot(normal, celSunW) / max(0.05, celSunW.y) - 0.45, smoothstep(abs(fogNear), fogFar, -mv.z));
  mv.xyz -= viewMatrix[1].xyz * (260.0 * smoothstep(0.93, 1.06, length(mv.xyz) / fogFar));
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform sampler2D gM; uniform vec4 celE; uniform vec3 fogColor; uniform float fogNear;
struct DirectionalLight { vec3 direction; vec3 color; }; uniform DirectionalLight directionalLights[1];
struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; }; uniform HemisphereLight hemisphereLights[1];
varying vec4 vCol; varying vec4 vG; varying vec2 vS;
#if NUM_POINT_LIGHTS > 0
struct PointLight { vec3 position; vec3 color; float distance; float decay; }; uniform PointLight pointLights[NUM_POINT_LIGHTS];
varying float vP;
#endif
void main() {
  vec4 M = texture2D(gM, vG.xy);
  vec4 s = clamp((vec4(vG.zz, M.rb) - vec4(celE.xy, 0.5, 0.62)) * vec4(25.0, 25.0, 20.0, 25.0) + 0.5, 0.0, 1.0);
  vec3 light = hemisphereLights[0].skyColor + directionalLights[0].color * mix(celE.z * s.x, 1.0, s.y);
  #if NUM_POINT_LIGHTS > 0
    light += pointLights[0].color * (0.5 * step(0.15, vP) + 0.5 * step(0.5, vP));
  #endif
  vec3 c = min(vCol.rgb * light * (0.95 + 0.09 * s.z - vec3(-0.18, 0.14, 0.34) * (s.w * vCol.a)) * (1.0 - 0.16 * step(0.24, vS.y) * step(0.5, fract(vS.x + M.g))), vec3(1.0));
  float b = vG.w * 5.0, i = floor(b);
  gl_FragColor = vec4(mix(c, fogColor, fogNear < 0.0 ? (i + clamp((b - i) * 3.3 - 1.15, 0.0, 1.0)) * 0.2 : vG.w), 0.0);
}`,
  });
  PLAIN.dispose = () => {}; // kept for the next land
  return PLAIN;
}
function groundsMaterial() {
  const T = textures();
  if (Q.lite) return plainGround(T);
  const mat = celMat({}, { ground: true }),
    hi = !!Q.shadows && Q.ratio > 2; // High: a second, larger reading
  return patch(mat, 'grounds' + (hi ? '-hi' : ''), (sh) => {
    sh.uniforms.gA = { value: T.a };
    sh.uniforms.gB = { value: T.b };
    sh.uniforms.gM = { value: T.macro };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 surf;\nattribute vec4 surf2;\nvarying vec4 vSurf;\nvarying vec4 vSurf2;\nvarying vec2 vGround;\nvarying vec4 vLie;',
      )
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvSurf = surf;\nvSurf2 = surf2;\nvGround = position.xz / 4.8;\nvLie = vec4(normal, position.y);',
      );
    sh.vertexShader = sinking(sh.vertexShader);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D gA; uniform sampler2D gB; uniform sampler2D gM;
varying vec4 vSurf; varying vec4 vSurf2; varying vec2 vGround; varying vec4 vLie;
float hash1(float n) { return fract(sin(n * 91.345) * 47453.545); }
float maxOf(vec4 v) { return max(max(v.x, v.y), max(v.z, v.w)); }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec4 M = texture2D(gM, vGround * (4.8 / 168.0));
// crisp, wobbling edges between kinds: each weight nudged by noise, then raised, so the stronger kind wins
vec4 w1 = vSurf * (0.55 + 0.9 * vec4(M.a, M.g, 1.0 - M.a, M.b));
vec4 w2 = vSurf2 * (0.55 + 0.9 * vec4(1.0 - M.g, M.a, M.b, 1.0 - M.b));
w1 = w1 * w1 * w1; w2 = w2 * w2 * w2; w1 *= w1; w2 *= w2;
float wt = dot(w1, vec4(1.0)) + dot(w2, vec4(1.0)) + 1e-6;
w1 /= wt; w2 /= wt;
// bare earth in patches through the grass, sharp-edged
float bare = cutS(0.62, M.b) * w1.x;
w2.x += bare; w1.x -= bare;
// the grain, read where the macro has slid it, so it never repeats in line
vec2 uv = vGround + (M.rg - 0.5) * 2.2;
float grain = dot(texture2D(gA, uv), w1) + dot(texture2D(gB, uv), w2);
${
  hi
    ? `vec2 uv2 = mat2(0.8, -0.6, 0.6, 0.8) * vGround * 0.27 + 0.37;
float g2 = dot(texture2D(gA, uv2), w1) + dot(texture2D(gB, uv2), w2);
grain = mix(grain, g2, cutS(0.56, M.g) * 0.999);`
    : ''
}
// each kind's own tint over the biome's colour
vec3 tint = ${TINT('w1', 'w2')};
// broad patches in flat tones: lusher and drier grass, lighter and darker ground
float pf = M.r + (grain - 0.5) * 0.09 + (M.a - 0.5) * 0.05;
float p1 = cutS(0.42, pf), p2 = cutS(0.57, pf);
tint *= mix(mix(vec3(0.95), vec3(1.0), p1), vec3(1.05), p2);
tint *= mix(vec3(1.0), mix(mix(vec3(1.1, 1.03, 0.8), vec3(1.0), p1), vec3(0.84, 0.96, 0.86), p2), w1.x);
diffuseColor.rgb *= tint;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), 0.16 * w1.x); // grass is never neon
// pale ground (salt, snow, chalk, sand) keeps room above it for the light: its lightness is eased past 0.5
float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
if (lum > 0.5) diffuseColor.rgb *= (0.5 + (lum - 0.5) * 0.4) / lum;
// snow is white, whatever the land's own colour under it, and blue where it lies in hollows
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.665, 0.73), 0.72 * w1.w);
// the drawing: a light tone and a dark one, each kind as strong as suits it
float lt = cutS(0.68, grain), dk = 1.0 - cutS(0.32, grain);
float kl = dot(w1, vec4(0.2, 0.1, 0.12, 0.09)) + dot(w2, vec4(0.14, 0.2, 0.3, 0.09));
float kd = dot(w1, vec4(0.2, 0.13, 0.26, 0.1)) + dot(w2, vec4(0.24, 0.34, 0.26, 0.24));
// steep ground is rock, and rock lies in beds: each bed its own tone, a lit lip above and a dark seam below, split
// here and there from top to bottom
vec3 lie = normalize(vLie.xyz);
vec3 gp = vec3(vGround.x * 4.8, vLie.w, vGround.y * 4.8), gn = normalize(cross(dFdy(gp), dFdx(gp)) + 1e-9);
float cliff = cutS(0.235, max(1.0 - lie.y, (1.0 - abs(gn.y)) * 0.85) + (M.a - 0.5) * 0.12) * (1.0 - w1.w * 0.6);
if (cliff > 0.0) {
  float run = abs(lie.x) > abs(lie.z) ? vGround.y : vGround.x, by = vLie.w * 0.3 + 0.42 * sin(vLie.w * 0.62 + M.r * 5.0) + (M.g - 0.5) * 1.3 + (M.a - 0.5) * 0.45 + (M.r - 0.5) * 3.0;
  float bw = clamp(fwidth(vLie.w) * 0.42 + 0.004, 0.004, 0.5), bed = floor(by), bf = by - bed, h = hash1(bed);
  float jx = run * (0.7 + h * 1.1) + h * 17.0 + (M.a - 0.5) * 0.9 + sin(vLie.w * 1.9 + h * 9.0) * 0.07, jw = clamp(fwidth(run) * 2.0 + 0.004, 0.004, 0.5), jn = floor(jx), jf = jx - jn, jh = hash1(jn + bed * 7.3);
  float seen = 1.0 - smoothstep(0.25, 0.5, max(bw, jw * 0.6)); // too far off to draw: one tone
  float tone = 0.94 + 0.2 * floor(h * 3.0) * 0.5 + (jh > 0.8 ? -0.07 : 0.0) + 0.07 * cutS(0.6, M.a);
  tone *= 1.0 + 0.16 * smoothstep(0.8 - bw, 0.8 + bw, bf);
  tone *= 1.0 - 0.34 * (1.0 - smoothstep(0.1 - bw, 0.1 + bw, bf));
  tone *= 1.0 - 0.3 * (1.0 - smoothstep(0.045 - jw, 0.045 + jw, abs(jf - 0.5))) * step(0.72, jh) * step(bf, 0.45 + jh * 0.4);
  float gl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  vec3 face = mix(diffuseColor.rgb, gl * vec3(1.06, 0.99, 0.9), 0.55);
  lt *= 1.0 - cliff; dk *= 1.0 - cliff;
  diffuseColor.rgb = mix(diffuseColor.rgb, face * mix(1.0, tone, seen), cliff);
  celBump += cliff * seen * (h - 0.5) * 0.18;
}
diffuseColor.rgb *= 1.0 + lt * kl;
diffuseColor.rgb *= 1.0 - dk * kd * mix(vec3(1.05, 1.0, 0.82), vec3(2.0, 1.35, 0.55), w1.w);
// a thin darker line where two kinds meet
float edge = 1.0 - max(maxOf(w1), maxOf(w2));
diffuseColor.rgb *= 1.0 - 0.16 * cutS(0.4, edge);
// snow and sand lie in drifts: the light's bands wander over them
celBump += (M.g - 0.5) * (0.2 * w1.w + 0.16 * w1.y + 0.06);`,
      );
  });
}

export { sinking, groundsMaterial, kindsOf, plainTint, specialKind, KINDS, textures as groundsTextures };
