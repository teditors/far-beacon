/* Water: rivers, lakes and the sea as a surface of their own over a carved bed (terrain.js), drawn rather than
   simulated (commission 10). The surface is a mesh over the same grid as the ground, only where there is water, and its
   shader draws on it, in clean shapes:
   - the depths in three steps with wandering edges: clear and pale at the banks, deep and dark in the middle;
   - waves: light and dark flecks, cut from the crossing of a few slow waves, drifting;
   - the sky, mirrored at a low angle, in two steps broken up by the waves; and the sun's road, in bright shapes;
   - foam: a line along the bank and a second one washing in;
   - swell: deep water rises and falls in long slow waves;
   - ice: a frozen river is still, pale plates and white cracks.
   Fallback leaves out the flecks, the foam and the sun. */
import { Q } from './quality.js';
import { WIND } from './kit.js';
import { celMat, patch } from './cel.js';
import { feline } from './themeflag.js';

const SKY = { value: new THREE.Color(0xa8c4dc) };

const MATS = {};
// the shared material: near water with all its drawing, far water with less of it
function waterMat(far) {
  if (feline()) return kibbleMat(); // C9: in Super Feline Mode, water is kibble, and looks it
  const rich = !Q.lite,
    key = (rich ? 'rich' : 'plain') + (far ? '-far' : '');
  if (MATS[key]) return MATS[key];
  const m = celMat({ transparent: true, depthWrite: false }, { ground: true });
  patch(m, 'water-' + key, (sh) => {
    sh.uniforms.wTime = WIND.time;
    sh.uniforms.wSky = SKY;
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec3 wa;\nvarying vec3 vWa;\nvarying vec2 vWp;\nuniform float wTime;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vWa = wa;
vWp = position.xz;
${far ? '' : 'transformed.y += (sin(position.x * 0.045 + wTime * 0.7) + sin(position.z * 0.06 - wTime * 0.55)) * 0.22 * wa.y * (1.0 - wa.z);'}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vWa;\nvarying vec2 vWp;\nuniform float wTime;\nuniform vec3 wSky;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float ice = vWa.z, calm = 1.0 - ice, tm = wTime;
vec2 p = vWp;
// slow, crossing waves: a height whose crests are cut out as shapes
vec2 q = p + vec2(sin(p.y * 0.31 + tm * 0.35), cos(p.x * 0.27 - tm * 0.3)) * 1.1;
float h1 = sin(q.x * 0.85 + tm * 0.7 + 1.3 * sin(q.y * 0.55)) * sin(q.y * 1.15 - tm * 0.55 + 1.1 * sin(q.x * 0.42));
float h2 = sin(q.x * 2.1 - tm * 0.9 + sin(q.y * 1.7)) * sin(q.y * 2.9 + tm * 0.8 + sin(q.x * 1.3));
float hh = h1 * 0.65 + h2 * 0.35;
// the depths, in steps with wandering edges
float dp = vWa.y + (hh * 0.05 + 0.02 * sin(p.x * 0.13 + p.y * 0.17)) * calm;
float d1 = cutS(0.22, dp), d2 = cutS(0.62, dp);
diffuseColor.rgb *= mix(1.16, mix(1.0, 0.82, d2), d1) * mix(vec3(1.0), vec3(0.92, 1.06, 1.04), (1.0 - d1) * calm);
diffuseColor.a = mix(mix(0.62, mix(0.82, 0.94, d2), d1), 1.0, ice);
// how squarely one looks down into it, and so how much it mirrors the sky, in two steps broken up by the waves
float look = abs(dot(normalize(vViewPosition), normalize(vNormal)));
float mir = 0.55 * cutS(0.0, 0.42 + hh * 0.16 * calm - look) + 0.3 * cutS(0.0, 0.17 + hh * 0.07 * calm - look);
mir *= 1.0 - ice * 0.75;
${
  rich
    ? `// light and dark flecks on the waves
float near = 1.0 - smoothstep(30.0, 90.0, vViewPosition.z);
diffuseColor.rgb *= 1.0 - 0.13 * cutS(0.3, -hh) * calm;
float crest = cutS(0.47, hh) * calm * (0.35 + 0.65 * near);
diffuseColor.rgb = mix(diffuseColor.rgb, wSky, crest * 0.42);
// the shore: a line of foam at the edge, and a second, broken one washing in
float sh0 = vWa.x + hh * 0.05 * calm;
float foam = (1.0 - cutS(0.2, sh0)) * calm;
float wash = 0.34 + 0.12 * sin(tm * 0.8 + p.x * 0.2 + p.y * 0.16);
foam = max(foam, cutS(0.0, 0.028 - abs(sh0 - wash) + 0.02 * h2) * calm * 0.75);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.84, 0.86), foam);
diffuseColor.a = max(diffuseColor.a, foam);
mir *= 1.0 - foam;
// ice: pale plates, a few white cracks
if (ice > 0.02) {
  float cr = abs(sin(p.x * 0.31 + 1.7 * sin(p.y * 0.23)) * sin(p.y * 0.29 + 1.3 * sin(p.x * 0.19)));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.95, 1.0) * 0.72, ice * 0.6);
  diffuseColor.rgb *= 1.0 + 0.2 * ice * (1.0 - cutS(0.02, cr));
  diffuseColor.rgb *= 1.0 - 0.1 * ice * cutS(0.5, cr);
}`
    : ''
}
diffuseColor.a *= cutS(0.09, vWa.x);`,
      )
      .replace(
        '#include <fog_fragment>',
        `// the mirrored sky takes no shade of its own
gl_FragColor.rgb = mix(gl_FragColor.rgb, wSky, mir * calm);
gl_FragColor.a = max(gl_FragColor.a, mir * step(0.09, vWa.x));
${
  rich
    ? `// the sun's road: bright shapes where the waves would throw it back
#if NUM_DIR_LIGHTS > 0
{
  vec3 up = normalize(vNormal);
  vec3 n2 = normalize(up + (viewMatrix * vec4(cos(q.x * 0.85 + tm * 0.7), 0.0, cos(q.y * 1.15 - tm * 0.55), 0.0)).xyz * 0.09 + (viewMatrix * vec4(h2, 0.0, h1, 0.0)).xyz * 0.07);
  float sp = dot(n2, normalize(directionalLights[0].direction + normalize(vViewPosition)));
  float gl = cutS(0.9965, sp) * calm;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, min(vec3(1.0), directionalLights[0].color * 1.5 + 0.25), gl * 0.9);
  gl_FragColor.a = max(gl_FragColor.a, gl * step(0.09, vWa.x));
}
#endif`
    : ''
}
#include <fog_fragment>`,
      );
  });
  m.dispose = () => {};
  return (MATS[key] = m);
}
/* Kibble (C9, Super Feline Mode): wherever there is water, a heap of kibble instead, drawn per pixel on the same
   surface: crunchy pieces in a few browns, round, some with a hole, some star-shaped, tumbling slowly downstream in
   rivers, shaded as if rounded, dark gaps between them; opaque, and only thinning at the very edge of the bank. No
   reflections: kibble does not mirror the sky. The water's own depth and ice still choose the shade (deep is darker,
   frozen is pale: frost-dried). One material for every quality. */
function kibbleMat() {
  if (MATS.kibble) return MATS.kibble;
  const m = celMat({ transparent: true, depthWrite: true }, { ground: true });
  patch(m, 'kibble', (sh) => {
    sh.uniforms.wTime = WIND.time;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 wa;\nvarying vec3 vWa;\nvarying vec2 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWa = wa;\nvWp = position.xz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWa;\nvarying vec2 vWp;\nuniform float wTime;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  // pieces about 30 cm across (kibble for giants, so it reads from a distance), in two jumbled layers so they pile up,
  // drifting where the water would run
  vec2 drift = vec2(wTime * 0.12, wTime * 0.05) * (1.0 - vWa.z) * (1.0 - vWa.y * 0.7);
  vec3 kib = vec3(0.16, 0.09, 0.05); // the dark between the pieces
  for (int L = 0; L < 2; L++) {
    vec2 q = (vWp * 3.2 + drift) * (L == 0 ? 1.0 : 1.13) + (L == 0 ? vec2(0.0) : vec2(0.5, 0.37));
    vec2 c = floor(q);
    vec2 f = fract(q) - 0.5;
    float h = fract(sin(dot(c + float(L) * 31.7, vec2(12.9898, 78.233))) * 43758.5453);
    vec2 o = (vec2(fract(h * 17.0), fract(h * 29.0)) - 0.5) * 0.3;
    float rot = h * 6.28;
    vec2 d2 = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * (f - o);
    float a = atan(d2.y, d2.x);
    float r = length(d2 * vec2(1.0, 1.0 + h * 0.5));
    float edge = 0.46 + (h > 0.72 ? 0.08 * cos(a * 5.0) : 0.0); // some are stars
    float piece = smoothstep(edge + 0.04, edge - 0.04, r);
    if (h < 0.28) piece *= smoothstep(0.06, 0.11, r); // some have a hole
    vec3 brown = mix(vec3(0.42, 0.24, 0.11), vec3(0.78, 0.5, 0.25), fract(h * 7.0));
    brown = mix(brown, vec3(0.62, 0.32, 0.2), step(0.85, fract(h * 3.0))); // a few fish-flavoured ones
    float round = clamp(1.0 - r / max(edge, 0.01), 0.0, 1.0);
    brown *= 0.7 + 0.45 * round - 0.22 * smoothstep(0.0, 0.3, d2.y); // lit from above, as if rounded
    kib = mix(kib, brown, piece);
  }
  kib *= mix(1.0, 0.72, vWa.y * (1.0 - vWa.z)); // deep: a deeper heap, darker
  kib = mix(kib, vec3(0.86, 0.8, 0.72), vWa.z * 0.55); // frozen: frost-dried
  diffuseColor.rgb = kib;
  diffuseColor.a = smoothstep(0.0, 0.25, vWa.x);
}`,
      );
  });
  m.dispose = () => {};
  return (MATS.kibble = m);
}
// the sky's colour now, for the water to mirror (run.js, every frame)
function setWaterSky(c) {
  SKY.value.copy(c);
}

/* A water surface over one of the land's height grids (terrain.js `fine` or `coarse`): a vertex wherever a cell
   touches water, at the water's level. colourAt(x, z, out) gives the water's tint there (the land's river colour).
   hollow: leave out the middle, where the fine grid's water lies. */
function* waterMesh(T, g, sink, hollow, keep, colourAt) {
  const W = T.water,
    n = g.n,
    N1 = n + 1,
    idx = new Int32Array(N1 * N1).fill(-1),
    m = new Float32Array(N1 * N1),
    pos = [],
    wa = [],
    col = [],
    tri = [],
    c = new THREE.Color(),
    inner = (x, z) => Math.abs(x) < keep && Math.abs(z) < keep;
  for (let iz = 0; iz <= n; iz++) {
    for (let ix = 0; ix <= n; ix++) m[iz * N1 + ix] = W.mask(-g.half + ix * g.cell, -g.half + iz * g.cell);
    if ((iz & 15) === 15) yield; // a pause now and then, for a build spread over frames
  }
  const vert = (ix, iz) => {
    const k = iz * N1 + ix;
    if (idx[k] >= 0) return idx[k];
    const x = -g.half + ix * g.cell,
      z = -g.half + iz * g.cell,
      deep = W.deep(x, z),
      ice = W.ice(x, z);
    idx[k] = pos.length / 3;
    pos.push(x, W.level(x, z) - sink, z);
    wa.push(Math.min(1, m[k] * 1.6), deep, ice);
    colourAt(x, z, c);
    if (ice > 0) c.lerp(new THREE.Color(0xc8dae6), ice);
    else c.multiplyScalar(1 - 0.45 * deep);
    col.push(c.r, c.g, c.b);
    return idx[k];
  };
  for (let iz = 0; iz < n; iz++) {
    if ((iz & 15) === 15) yield;
    for (let ix = 0; ix < n; ix++) {
      const a = iz * N1 + ix;
      if (m[a] <= 0.01 && m[a + 1] <= 0.01 && m[a + N1] <= 0.01 && m[a + N1 + 1] <= 0.01) continue;
      const x = -g.half + ix * g.cell,
        z = -g.half + iz * g.cell;
      if (hollow && inner(x, z) && inner(x + g.cell, z + g.cell)) continue;
      const v00 = vert(ix, iz),
        v10 = vert(ix + 1, iz),
        v01 = vert(ix, iz + 1),
        v11 = vert(ix + 1, iz + 1);
      tri.push(v00, v01, v10, v01, v11, v10);
    }
  }
  if (!tri.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('wa', new THREE.Float32BufferAttribute(wa, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const nrm = new Float32Array(pos.length);
  for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setIndex(tri);
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, waterMat(hollow)); // far water needs no ripples: the plain material
  mesh.renderOrder = 2; // after the ground and things on it, being see-through
  mesh.frustumCulled = false;
  return mesh;
}
// A sheet of open water (the sea round a floating town): size metres across, deep and swelling.
function seaSheet(size, color) {
  const seg = 48,
    geo = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2),
    n = geo.attributes.position.count,
    wa = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    c = new THREE.Color(color).multiplyScalar(0.7);
  for (let i = 0; i < n; i++) {
    wa.set([1, 1, 0], i * 3);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('wa', new THREE.BufferAttribute(wa, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(geo, waterMat());
}
export { waterMesh, seaSheet, setWaterSky, waterMat };
