/* Water: rivers, lakes and the sea as a surface of their own over a carved bed (terrain.js), drawn rather than
   simulated (commission 10). The surface is a mesh over the same grid as the ground, only where there is water, and its
   shader draws on it, in clean shapes:
   - the depths in three steps with wandering edges: clear and pale at the banks, deep and dark in the middle;
   - waves: a net of light strokes, thick and thin and broken, that drifts and stretches; darker troughs between;
   - the sky, mirrored at a low angle, in two steps broken up by the waves; and the sun's road, in bright shapes;
   - foam: a line that follows the bank exactly (each point knows how far it is from the shore), and a second, broken
     one washing in;
   - swell: deep water rises and falls in long slow waves;
   - ice: clear blue plates with white cracks between them, and snow blown over them in drifts.
   What is too fine to draw at a distance is left out there, so nothing glitters. Fallback has the depths, the sky and the
   foam. */
import * as THREE from 'three';
import { Q } from './quality.js';
import { lakeMat } from './land/waters.js';
import { WIND } from './kit.js';
import { celMat, patch } from './cel.js';
import { feline } from './themeflag.js';
import { inParts } from './parts.js';

const SKY = { value: new THREE.Color(0xa8c4dc) };

const MATS = {};
// the shared material: near water with all its drawing, far water with less of it
function waterMat(far) {
  if (feline()) return kibbleMat(); // C9: in Super Feline Mode, water is kibble, and looks it
  if (!Q.lite) return lakeMat(far, SKY); // (commission 15)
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
        '#include <common>\nattribute vec3 wa;\nattribute float shore;\nvarying vec3 vWa;\nvarying float vSh;\nvarying vec2 vWp;\nuniform float wTime;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vWa = wa;
vSh = shore;
vWp = position.xz;
${far ? '' : 'transformed.y += (sin(position.x * 0.045 + wTime * 0.7) + sin(position.z * 0.06 - wTime * 0.55)) * 0.22 * wa.y * (1.0 - wa.z);'}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vWa;\nvarying float vSh;\nvarying vec2 vWp;\nuniform float wTime;\nuniform vec3 wSky;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float ice = smoothstep(0.02, 0.3, vWa.z), calm = 1.0 - ice, tm = wTime;
vec2 p = vWp;
// slow, crossing waves: a height whose crests are cut out as shapes
vec2 q = p + vec2(sin(p.y * 0.31 + tm * 0.35), cos(p.x * 0.27 - tm * 0.3)) * 1.1;
float h1 = sin(q.x * 0.85 + tm * 0.7 + 1.3 * sin(q.y * 0.55)) * sin(q.y * 1.15 - tm * 0.55 + 1.1 * sin(q.x * 0.42));
float h2 = sin(q.x * 2.1 - tm * 0.9 + sin(q.y * 1.7)) * sin(q.y * 2.9 + tm * 0.8 + sin(q.x * 1.3));
float hh = h1 * 0.65 + h2 * 0.35;
float fine = (1.0 - smoothstep(0.1, 0.45, fwidth(hh))) * calm; // less of them where they would be finer than a pixel
hh *= fine;
// the depths, in steps with wandering edges
float dp = vWa.y + (hh * 0.05 + 0.02 * sin(p.x * 0.13 + p.y * 0.17)) * calm;
float d1 = cutS(0.22, dp) * cutS(1.5, vSh + hh * 0.5 + 0.4 * sin(p.x * 0.4 + p.y * 0.33)), d2 = cutS(0.62, dp);
diffuseColor.rgb *= mix(1.2, mix(1.0, 0.82, d2), d1) * mix(vec3(1.0), vec3(0.92, 1.06, 1.04), (1.0 - d1) * calm);
diffuseColor.a = mix(mix(0.58, mix(0.84, 0.95, d2), d1), 1.0, ice);
// how squarely one looks down into it, and so how much it mirrors the sky, in two steps broken up by the waves
float look = abs(dot(normalize(vViewPosition), normalize(vNormal)));
float mir = 0.45 * cutS(0.0, 0.36 + hh * 0.16 * fine - look) + 0.25 * cutS(0.0, 0.13 + hh * 0.07 * fine - look);
mir *= 1.0 - ice * 0.75;
// (snow blown over the ice, thickest by the bank)
float drift = sin(p.x * 0.11 + 1.4 * sin(p.y * 0.13)) * sin(p.y * 0.17 + 1.2 * sin(p.x * 0.09)) + 0.18 * sin(p.x * 0.6 + p.y * 0.35) + 0.9 * (1.0 - smoothstep(0.0, 3.0, vSh));
${
  rich
    ? `// the troughs, a shade darker, and a net of light strokes along the crests, thick and thin and broken
diffuseColor.rgb *= 1.0 - 0.1 * cutS(0.26, -h1 * fine);
float n1 = sin(q.x * 0.95 + tm * 0.35 + 1.7 * sin(q.y * 0.62 + tm * 0.21)), n2 = sin(q.y * 1.3 - tm * 0.3 + 1.6 * sin(q.x * 0.55 - tm * 0.17));
float net = min(abs(n1), abs(n2)), nw = max(0.0, 0.05 + 0.13 * h2 + 0.03 * h1) * fine;
float crest = (1.0 - cutS(nw, net)) * step(0.012, nw);
diffuseColor.rgb = mix(diffuseColor.rgb, mix(wSky, diffuseColor.rgb * 1.5, 0.35), crest * 0.5);
// ice: plates of clear blue, white cracks between them, scratches, and snow blown over in drifts
if (ice > 0.02) {
  vec2 c = p * 0.17 + 0.35 * vec2(sin(p.y * 0.21), sin(p.x * 0.19)), ci = floor(c), cf = c - ci;
  float e1 = 9.0, e2 = 9.0, id = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 o = vec2(float(i), float(j)), k = ci + o;
    vec2 r = o + 0.15 + 0.7 * fract(sin(vec2(dot(k, vec2(127.1, 311.7)), dot(k, vec2(269.5, 183.3)))) * 43758.5453) - cf;
    float d = dot(r, r);
    if (d < e1) { e2 = e1; e1 = d; id = fract(sin(dot(k, vec2(12.9, 78.2))) * 4375.5); } else e2 = min(e2, d);
  }
  float gap = sqrt(e2) - sqrt(e1);
  vec3 iced = mix(vec3(0.42, 0.62, 0.78), vec3(0.6, 0.78, 0.9), 0.35 * id + 0.65 * (1.0 - d2));
  float scr = sin(dot(p, vec2(0.6, 1.9)) + 2.0 * id) * sin(p.x * 0.33 + id * 9.0);
  iced = mix(iced, vec3(0.72, 0.87, 0.96), 0.7 * cutS(0.93, scr));
  iced = mix(iced, iced * 0.8, 1.0 - cutS(0.11, gap));
  iced = mix(iced, vec3(0.9, 0.96, 1.0), 1.0 - cutS(0.045, gap));
  iced = mix(iced, vec3(0.6, 0.7, 0.84), cutS(0.24, drift));
  iced = mix(iced, vec3(0.76, 0.82, 0.9), cutS(0.3, drift));
  diffuseColor.rgb = mix(diffuseColor.rgb, iced, ice);
  mir *= 1.0 - ice * cutS(0.24, drift);
}`
    : `// ice, plainer: clear blue and drifts of snow
diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.42, 0.6, 0.76), vec3(0.62, 0.68, 0.77), cutS(0.24, drift)), ice);`
}
// the shore: a line of foam along the bank, and a second, broken one washing in
float sh0 = vSh + 0.16 * sin(p.x * 1.3 + p.y * 0.9 + tm * 0.5) + hh * 0.2;
float foam = (1.0 - cutS(0.36, sh0)) * calm;
${
  rich
    ? `float wash = 1.35 + 0.45 * sin(tm * 0.7 + p.x * 0.2 + p.y * 0.16);
foam = max(foam, cutS(0.0, 0.1 - abs(sh0 - wash) + 0.16 * h2) * fine * 0.8);`
    : ''
}
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.91, 0.94), foam);
diffuseColor.a = max(diffuseColor.a, foam * 0.95);
mir *= 1.0 - foam;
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
  float gl = cutS(0.9965, sp) * calm * smoothstep(0.15, 0.7, fine);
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
  // pieces about 30 cm across (kibble for giants, so it reads from a distance), three jumbled layers of them, each lying
  // at its own angle so no rows show, drifting where the water would run; far off they run together into flat browns
  vec2 drift = vec2(wTime * 0.12, wTime * 0.05) * (1.0 - vWa.z) * (1.0 - vWa.y * 0.7);
  float far = smoothstep(0.12, 0.4, max(fwidth(vWp.x), fwidth(vWp.y)));
  vec3 kib = vec3(0.17, 0.095, 0.055); // the dark between the pieces
  for (int L = 0; L < 3; L++) {
    float n = float(L), an = 0.6 + n * 1.13;
    vec2 q = mat2(cos(an), -sin(an), sin(an), cos(an)) * (vWp + drift) * (2.5 + n * 0.23) + n * vec2(3.71, 8.13);
    vec2 c = floor(q), f = fract(q) - 0.5;
    float h = fract(sin(dot(c + n * 31.7, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(h * 91.7), h3 = fract(h * 37.3);
    vec2 d = f - (vec2(h2, h3) - 0.5) * 0.18;
    float rot = h * 6.28, cs = cos(rot), sn = sin(rot);
    vec2 e = mat2(cs, -sn, sn, cs) * d;
    float a = atan(e.y, e.x), r = length(e * vec2(1.0, h2 > 0.6 ? 1.35 : 1.0));
    float size = 0.375 + (h > 0.7 ? 0.05 * cos(a * 5.0) : h < 0.18 ? 0.05 * cos(a * 2.0) : 0.0); // stars and bones
    float in1 = cutS(0.0, size - r);
    if (h > 0.18 && h < 0.42) in1 *= cutS(0.1, r); // some have a hole
    vec3 brown = h3 < 0.36 ? vec3(0.66, 0.4, 0.19) : h3 < 0.7 ? vec3(0.54, 0.3, 0.14) : h3 < 0.88 ? vec3(0.76, 0.52, 0.27) : vec3(0.63, 0.29, 0.19);
    // rounded: a light side and a shaded one, cut clean, and a dark rim
    brown *= 1.0 - 0.26 * cutS(0.1, d.y + d.x * 0.5) + 0.2 * cutS(0.14, -d.y - d.x * 0.5);
    brown *= 1.0 - 0.45 * cutS(-0.035, r - size);
    kib = mix(kib, brown, in1);
  }
  float swell = sin(vWp.x * 0.11 + 2.0 * sin(vWp.y * 0.07) + wTime * 0.1) * sin(vWp.y * 0.13 + 1.3 * sin(vWp.x * 0.05));
  kib = mix(kib, mix(vec3(0.47, 0.27, 0.135), vec3(0.58, 0.35, 0.18), cutS(0.1, swell)), far);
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
    shore = [],
    col = [],
    tri = [],
    run = [],
    c = new THREE.Color(),
    q = [0, 0, 0],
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
    const in_ = W.streams && W.streams.nudge(x, z);
    if (in_) pos.push(in_[0], W.level(x, z) - sink, in_[1]);
    else pos.push(x, W.level(x, z) - sink, z);
    if (W.streams) run.push(...W.streams.run(x, z, q));
    wa.push(Math.min(1, m[k] * 1.6), deep, ice);
    // how far from the shore, in metres (less than nothing on land), from the depth over the bed and how steep that is
    const H = (i, j) => g.h[Math.max(0, Math.min(n, j)) * N1 + Math.max(0, Math.min(n, i))],
      steep = Math.hypot(H(ix + 1, iz) - H(ix - 1, iz), H(ix, iz + 1) - H(ix, iz - 1)) / (2 * g.cell);
    shore.push(Math.max(-6, Math.min(6, (W.level(x, z) - g.h[k]) / Math.max(0.12, steep))));
    colourAt(x, z, c);
    if (ice > 0) c.lerp(new THREE.Color(0xc8dae6), ice);
    else c.multiplyScalar(1 - 0.3 * deep);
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
  geo.setAttribute('shore', new THREE.Float32BufferAttribute(shore, 1));
  if (run.length) geo.setAttribute('run', new THREE.Float32BufferAttribute(run, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const nrm = new Float32Array(pos.length);
  for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setIndex(tri);
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, waterMat(hollow)); // far water needs no ripples: the plain material
  mesh.renderOrder = 2; // after the ground and things on it, being see-through
  return inParts(mesh, hollow ? 900 : 300, 1);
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
  geo.setAttribute('shore', new THREE.BufferAttribute(new Float32Array(n).fill(6), 1));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(geo, waterMat());
}
/* Still water in a town, a harbour or a stretch of river (commission 17, folk/corners.js): rects [x0, z0, x1, z1] in one mesh, a hand under the edge of the quay. */
function basinSheet(rects, color, ice) {
  const pos = [],
    wa = [],
    shore = [],
    run = [],
    col = [],
    tri = [],
    c = new THREE.Color(color);
  for (const [x0, z0, x1, z1] of rects) {
    const nx = Math.max(1, Math.round((x1 - x0) / 1.3)),
      nz = Math.max(1, Math.round((z1 - z0) / 1.3)),
      at = pos.length / 3;
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + ((x1 - x0) * i) / nx,
          z = z0 + ((z1 - z0) * j) / nz,
          edge = Math.min(x - x0, x1 - x, z - z0, z1 - z);
        pos.push(x, 0.27, z);
        wa.push(1, 0.12, ice);
        shore.push(Math.min(6, edge + 0.3));
        run.push(0, 0, 0);
        col.push(c.r, c.g, c.b);
        if (i < nx && j < nz) {
          const a = at + j * (nx + 1) + i;
          tri.push(a, a + nx + 1, a + 1, a + nx + 1, a + nx + 2, a + 1);
        }
      }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); // prettier-ignore
  geo.setAttribute('wa', new THREE.Float32BufferAttribute(wa, 3));
  geo.setAttribute('shore', new THREE.Float32BufferAttribute(shore, 1));
  geo.setAttribute('run', new THREE.Float32BufferAttribute(run, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(tri);
  const mesh = new THREE.Mesh(geo, waterMat());
  mesh.renderOrder = 2;
  return mesh;
}
export { basinSheet, waterMesh, seaSheet, setWaterSky, waterMat };
