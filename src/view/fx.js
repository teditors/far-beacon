/* Fire, water and shadow (commission 5): the small living things of the look.
   - fire(): a ring of stones, crossed logs and a flame in flat tones that licks and throws sparks, with a warm halo that shows at night. Camps,
     wayfarers' fires.
   - water(): a pool whose ripples drift, for springs and pools (foul water is murky green).
   - blob(): a shadow under someone's feet, so people and creatures stand on the ground rather than float over it.
   - pillar(): the smoke over a town and the beacon's beam, seen from far off.
   updateFx() moves the flames, smoke and light each frame; things removed from the scene are forgotten. */
import * as THREE from 'three';
import { P as PT, kit, raw } from './kit.js';
import { tools } from './furniture.js';
import { stuffMat } from './things.js';
import { addOutline } from './outline.js';
import { crag } from './masonry.js';
import { waterMat } from './water.js';
import { R, V } from './ctx.js';
import { Q } from './quality.js';
import { store } from './stores.js';

const live = [];
const T = { value: 0 };
const NIGHT = { value: 0 };
const canvasTex = (draw, n) => {
  const c = document.createElement('canvas');
  c.width = c.height = n || 64;
  draw(c.getContext('2d'), c.width);
  const t = new THREE.CanvasTexture(c);
  t.dispose = () => {};
  return t;
};
let HALO_T = null,
  BLOB_M = null;
const haloTex = () =>
  HALO_T ||
  (HALO_T = canvasTex((g, n) => {
    const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    r.addColorStop(0, 'rgba(255,200,120,1)');
    r.addColorStop(0.3, 'rgba(255,150,60,0.45)');
    r.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, n, n);
  }));
/* A flame, drawn on one upright sheet that turns to the traveller: tongues that lick and break off, in three flat tones,
   with sparks going up. w and h its size in metres. */
function flame(w, h) {
  const g = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { T, seed: { value: Math.random() * 40 }, size: { value: new THREE.Vector2(w, h) } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `uniform vec2 size; varying vec2 q;
void main() {
  vec4 o = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float k = length(modelMatrix[1].xyz);
  vec2 to = normalize(cameraPosition.xz - o.xz + 1e-4);
  q = vec2(position.x * 2.0, position.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(o.xyz + vec3(to.y, 0.0, -to.x) * position.x * size.x * k + vec3(to.x, 0.0, to.y) * 0.12 * k + vec3(0.0, position.y * size.y * k, 0.0), 1.0);
}`,
        fragmentShader: `uniform float T; uniform float seed; varying vec2 q;
float cut(float e, float v) { float w = fwidth(v) * 0.8 + 1e-4; return smoothstep(e - w, e + w, v); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float t = T * 1.7 + seed, y = q.y * 1.06, v = -1.0;
  // three tongues, the middle one tallest, each swaying and breaking up as it climbs
  for (int i = 0; i < 3; i++) {
    float f = float(i) - 1.0, tall = i == 1 ? 1.0 : 0.62 + 0.1 * sin(t * 2.0 + f), z = y / tall;
    float x = q.x - f * 0.3 * (1.0 + 0.5 * y) + (n2(vec2(seed + f * 7.0, z * 1.8 - t)) - 0.5) * 0.8 * z;
    float wide = (i == 1 ? 0.52 : 0.4) * pow(max(1.0 - z, 0.0), 0.7) * smoothstep(-0.2, 0.16, z) + 0.001;
    v = max(v, (1.0 - abs(x) / wide) * step(z, 0.995) - n2(vec2(x * 4.5 + seed + f, z * 3.4 - t * 1.6)) * (0.1 + 0.6 * z) + 0.05);
  }
  vec3 c = mix(vec3(0.93, 0.33, 0.09), vec3(1.0, 0.62, 0.15), cut(0.22, v));
  c = mix(c, vec3(1.0, 0.93, 0.6), cut(0.52, v));
  float a = cut(0.0, v) * step(0.0001, 1.0 - y);
  vec2 g = vec2(q.x * 3.0, y * 3.0 - t * 0.8), i = floor(g);
  float s = h2(i), d = length(fract(g) - 0.5 - 0.25 * vec2(sin(t + s * 9.0), 0.0));
  float sp = (1.0 - cut(0.075, d)) * step(0.8, s) * step(0.35, y) * (1.0 - smoothstep(0.7, 1.0, y)) * step(abs(q.x), 0.7);
  c = mix(c, vec3(1.0, 0.75, 0.3), sp);
  a = max(a, sp);
  if (a < 0.02) discard;
  gl_FragColor = vec4(c, a);
}`,
      }),
    );
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h / 2, 0), h * 0.6 + w); // (the shader turns its sheet)
  m.renderOrder = 3;
  return m;
}
// every fire that burns now, as groups (lamps.js)
const burning = () => live.filter((q) => q.kind === 'fire').map((q) => q.g);
// A campfire: a ring of stones, logs leaned together, embers, the flame and its halo, about a metre across. bare: only
// the fire itself, for a bowl or a lantern.
function fire(scale, bare) {
  const g = new THREE.Group();
  if (!bare) {
    const k = kit(),
      T_ = tools(k);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2,
        r = 0.2 + ((i * 5) % 3) * 0.03;
      T_.s(PT.blob(r, 1), [0x8a847a, 0x9a9488, 0x7a746c][i % 3], {
        x: Math.cos(a) * 0.76,
        y: 0.08,
        z: Math.sin(a) * 0.76,
        ry: a * 3,
        sy: 0.75,
      });
    }
    T_.p(PT.cyl(0.56, 0.62, 0.07, 12), 0x3a2c28, { y: 0.02 }, { ink: 0, edge: 0 });
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257 + 0.3;
      T_.w(raw(PT.cyl(0.055, 0.085, 0.95, 7).rotateX(0.95)), i % 2 ? 0x5a4030 : 0x6e4e36, {
        x: Math.sin(a) * -0.3,
        y: 0.27,
        z: Math.cos(a) * -0.3,
        ry: a,
      });
    }
    for (let i = 0; i < 6; i++)
      T_.f(PT.blob(0.09, 0), i % 2 ? 0xf0641c : 0xffa030, { x: Math.cos(i * 1.9) * 0.24, y: 0.09, z: Math.sin(i * 1.9) * 0.24 });
    const m = new THREE.Mesh(k.build(), stuffMat());
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    addOutline(m, 2, 40);
  }
  const f = flame(1.25, 1.75);
  f.position.y = bare ? 0 : 0.08;
  g.add(f);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex(),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.6,
    }),
  );
  halo.position.y = 0.9;
  halo.scale.setScalar(6);
  g.add(halo);
  g.scale.setScalar(scale || 1);
  live.push({ kind: 'fire', g, halo, seed: Math.random() * 10 });
  return g;
}
/* A pool of water, r metres across, murky if foul. All pools of a size are alike, so each is made once and then copied:
   the springs of the land are put out anew at every step the traveller takes (scene.js, buildDynamic). */
const POOLS = store('pools', 24);
function water(r, foul) {
  const key = [r, !!foul, Q.label].join();
  if (!POOLS.has(key)) {
    const g = poolModel(r, foul);
    g.traverse((o) => {
      if (!o.geometry) return;
      o.geometry.dispose = () => {};
      o.geometry.kept = true;
    });
    POOLS.set(key, g);
  }
  return POOLS.get(key).clone();
}
function poolModel(r, foul) {
  // the same water as rivers and the sea (water.js): rippling, mirroring the sky, clear at the rim
  const geo = new THREE.CircleGeometry(r, 28, 0, Math.PI * 2).rotateX(-Math.PI / 2),
    n = geo.attributes.position.count,
    wa = new Float32Array(n * 3),
    shore = new Float32Array(n),
    col = new Float32Array(n * 3),
    c = new THREE.Color(foul ? 0x5f5a2a : 0x3a86b8);
  for (let i = 0; i < n; i++) {
    const d = Math.hypot(geo.attributes.position.getX(i), geo.attributes.position.getZ(i)) / r;
    wa.set([d > 0.99 ? 0.5 : 1, foul ? 0.6 : 0.3, 0], i * 3);
    shore[i] = (1 - d) * r;
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('wa', new THREE.BufferAttribute(wa, 3));
  geo.setAttribute('shore', new THREE.BufferAttribute(shore, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // its bank: a ring of damp earth and stones of every size set round it, a few standing in the water
  const g = new THREE.Group(),
    m = new THREE.Mesh(geo, waterMat()),
    k = kit(),
    T_ = tools(k),
    n2 = Q.lite ? 12 : Math.round(9 + r * 4.5);
  k.add(
    raw(new THREE.RingGeometry(r * 0.95, r * 1.1, 28).rotateX(-Math.PI / 2)),
    foul ? 0x5a5230 : 0x7a6a50,
    { y: -0.03 },
    { edge: 0, ink: 0 },
  );
  for (let i = 0; i < n2; i++) {
    const a = (i / n2) * Math.PI * 2,
      j = ((i * 7) % 5) / 5,
      s = r * (0.055 + 0.075 * j),
      d = r * (1.03 + 0.06 * (((i * 3) % 4) / 4));
    T_.p(crag(s, s, s, i * 2.3, 0), [0xa49e92, 0x948e84, 0xb2ac9e, 0x88837c][i % 4], {
      x: Math.cos(a) * d,
      y: s * 0.12,
      z: Math.sin(a) * d,
      ry: i * 1.7,
      sy: 0.62,
      sx: 1.25,
    });
  }
  for (const [a, d] of [
    [0.8, 0.72],
    [1.1, 0.8],
    [3.9, 0.76],
  ])
    T_.p(
      crag(r * 0.06, r * 0.06, r * 0.06, a, 0),
      0x948e84,
      { x: Math.cos(a) * r * d, y: 0.02, z: Math.sin(a) * r * d, ry: a * 5, sy: 0.6 },
      { flat: true },
    );
  const bank = new THREE.Mesh(k.build(), stuffMat());
  bank.castShadow = bank.receiveShadow = true;
  addOutline(bank, 2, 40);
  m.renderOrder = 2;
  g.add(m, bank);
  return g;
}
// The shadow under someone's feet where the sun casts none (Fallback, indoors): one flat dark round, r metres across.
function blob(r) {
  if (!BLOB_M) {
    BLOB_M = new THREE.MeshBasicMaterial({
      color: 0x1a1c30,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    BLOB_M.dispose = () => {};
  }
  const m = new THREE.Mesh(new THREE.CircleGeometry(r * 0.62, 20).rotateX(-Math.PI / 2), BLOB_M);
  m.scale.z = 0.8;
  m.position.y = 0.05;
  m.renderOrder = 1;
  m.userData.blob = true;
  m.visible = !Q.shadows || !R.areaRec(V.S) || R.areaRec(V.S).kind === 'house' || R.isDark(V.S) || !!R.levelLook(V.S);
  return m;
}
/* A tall pillar seen from far off, drawn on one upright sheet that always faces the traveller:
   - smoke: one plume edged in climbing billows, bending with the wind, torn to wisps: a town's hearth or a camp, found from far
     away and gone near to (there the chimneys' own smoke tells enough);
   - beam: the beacon's light, a bright core in two softer sheaths, with slow glints climbing it.
   h high, w wide at its foot (metres), of colour c. */
function pillar(kind, h, w, c, o, from) {
  const g = new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0),
    m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: {
          T,
          NIGHT,
          col: { value: new THREE.Color(c) },
          size: { value: new THREE.Vector2(w, h) },
          op: { value: o === undefined ? 1 : o },
          near: { value: from || 90 }, // smoke is seen from this far on, and fully at nearly twice that
        },
        defines: { [kind.toUpperCase()]: '' },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `uniform vec2 size; varying vec2 vP; varying float vD;
void main() {
  vec3 o = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec2 to = normalize(cameraPosition.xz - o.xz + 1e-4);
  vD = distance(cameraPosition.xz, o.xz);
#ifdef SMOKE
  float wide = size.x * 7.0; // room for the smoke to swell and lean
#else
  float wide = size.x * 4.6;
#endif
  vec3 p = o + vec3(to.y, 0.0, -to.x) * position.x * wide + vec3(0.0, position.y * size.y, 0.0);
  vP = vec2(position.x * wide, position.y * size.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,
        fragmentShader: `uniform vec3 col; uniform vec2 size; uniform float T; uniform float NIGHT; uniform float op; uniform float near; varying vec2 vP; varying float vD;
float cut(float e, float v) { float w = fwidth(v) * 0.8 + 1e-4; return smoothstep(e - w, e + w, v); }
void main() {
  float f = vP.y / size.y;
#ifdef SMOKE
  // one plume, its two edges heaped in billows that climb it, leaning with the wind, torn to wisps toward the top
  float y = vP.y - T * 2.0, fr = 0.62 / size.x;
  float cx = size.x * (3.2 * f * f + 1.1 * f * sin(y * 0.05) + 0.25 * sin(y * 0.021));
  float side = vP.x > cx ? 1.0 : 0.0, bil = sqrt(abs(sin(y * fr + side * 0.35 + 0.7 * sin(y * fr * 0.37 + side))));
  float r = size.x * (0.4 + 1.7 * f) * (0.7 + 0.45 * bil), x = (vP.x - cx) / r;
  float torn = sin(y * 0.17 + x * 1.3) * sin(y * 0.071 - x * 2.1 + 2.0) + 1.5 - 2.3 * f;
  float al = (1.0 - cut(1.0, abs(x))) * cut(0.0, torn) * smoothstep(0.0, 0.03, f) * (1.0 - smoothstep(0.55, 0.95, f)) * smoothstep(near, near * 1.9, vD) * 0.85;
  if (al < 0.01) discard;
  gl_FragColor = vec4(col * mix(0.86, 1.0, cut(-0.25, x + 0.22 * sin(y * fr * 2.0 + x * 1.6))) * mix(1.0, 0.45, NIGHT), al * op);
#else
  float x = abs(vP.x) / (size.x * (1.0 + 0.6 * f)), up = 1.0 - smoothstep(0.25, 1.0, f);
  float b = 0.24 * (1.0 - cut(1.35, x)) + 0.3 * (1.0 - cut(0.72, x)) + 0.4 * (1.0 - cut(0.3, x));
  float gl = cut(0.86, fract(vP.y / 46.0 - T * 0.22 + 0.12 * x)); // a glint climbing it
  b += gl * 0.16 * (1.0 - cut(0.72, x));
  if (b < 0.01) discard;
  gl_FragColor = vec4(mix(col, vec3(1.0, 0.97, 0.86), (1.0 - cut(0.3, x)) * 0.75 + gl * 0.2), b * up * op * mix(0.75, 1.0, NIGHT));
#endif
}`,
      }),
    );
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h / 2, 0), Math.hypot(h / 2, w * 3.5)); // (the shader turns and widens its sheet)
  m.renderOrder = 3;
  m.userData.pillar = true;
  return m;
}
const inScene = (o) => {
  while (o.parent) o = o.parent;
  return o.isScene;
};
let t = 0;
// night: 0 by day to 1; still: the device asks for reduced motion
function updateFx(dt, night, still) {
  t += dt;
  NIGHT.value = night;
  if (!still) T.value = t;
  for (let i = live.length - 1; i >= 0; i--) {
    const f = live[i];
    if (!inScene(f.g)) {
      live.splice(i, 1);
      continue;
    }
    const w = still ? 0 : 1;
    f.halo.material.opacity = (0.2 + 0.7 * night) * (1 + w * 0.12 * Math.sin(t * 13 + f.seed));
    f.halo.scale.setScalar(5 + 4 * night);
  }
}
export { burning, fire, flame, water, blob, updateFx, pillar };
