/* Fire, water and shadow (commission 5): the small living things of the look.
   - fire(): a ring of stones, crossed logs and flames that flicker, with a warm halo that shows at night. Camps,
     wayfarers' fires.
   - water(): a pool whose ripples drift, for springs and pools (foul water is murky green).
   - blob(): a shadow under someone's feet, so people and creatures stand on the ground rather than float over it.
   - pillar(): the smoke over a town and the beacon's beam, seen from far off.
   updateFx() moves the flames and the ripples each frame; things removed from the scene are forgotten. */
import { P as PT, kit, kitMat } from './kit.js';
import { surface } from './paint.js';
import { waterMat } from './water.js';
import { R, V } from './ctx.js';
import { Q } from './quality.js';

const live = [];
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
  BLOB_M = null,
  FLAME_M = null;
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
// A campfire: stones, logs, three flames and a halo, about a metre across.
function fire(scale) {
  const g = new THREE.Group(),
    k = kit();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    k.add(PT.blob(0.22, 0), 0x6a645c, { x: Math.cos(a) * 0.75, y: 0.1, z: Math.sin(a) * 0.75, ry: a }, { flat: true });
  }
  for (const a of [0.3, 1.9, 3.4]) k.add(PT.cyl(0.09, 0.11, 1.2, 5), 0x4a3424, { y: 0.18, rz: Math.PI / 2 - 0.25, ry: a });
  k.add(PT.cyl(0.5, 0.55, 0.06, 8), 0x2a1a14, { y: 0.03 });
  g.add(new THREE.Mesh(k.build(), kitMat({ map: surface('stone') })));
  if (!FLAME_M) {
    FLAME_M = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.9, depthWrite: false });
    FLAME_M.dispose = () => {};
  }
  const flames = [];
  for (const [x, z, h, c] of [
    [0, 0, 1.1, 0xffa040],
    [0.18, 0.1, 0.8, 0xffd070],
    [-0.15, -0.1, 0.7, 0xff7a20],
  ]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1, 6), FLAME_M.clone());
    m.material.color.setHex(c);
    m.position.set(x, h / 2 + 0.1, z);
    m.scale.y = h;
    m.userData.h = h;
    g.add(m);
    flames.push(m);
  }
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
  live.push({ kind: 'fire', g, flames, halo, seed: Math.random() * 10 });
  return g;
}
// A pool of water, r metres across, murky if foul.
function water(r, foul) {
  // the same water as rivers and the sea (water.js): rippling, mirroring the sky, clear at the rim
  const geo = new THREE.CircleGeometry(r, 20, 0, Math.PI * 2).rotateX(-Math.PI / 2),
    n = geo.attributes.position.count,
    wa = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    c = new THREE.Color(foul ? 0x5f5a2a : 0x3a86b8);
  for (let i = 0; i < n; i++) {
    const d = Math.hypot(geo.attributes.position.getX(i), geo.attributes.position.getZ(i)) / r;
    wa.set([d > 0.99 ? 0.5 : 1, foul ? 0.6 : 0.3, 0], i * 3);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('wa', new THREE.BufferAttribute(wa, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const g = new THREE.Group(),
    rim = new THREE.Mesh(
      new THREE.RingGeometry(r * 0.96, r * 1.12, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: foul ? 0x4a4628 : 0x6a7a5a, transparent: true, opacity: 0.7, depthWrite: false }),
    ),
    m = new THREE.Mesh(geo, waterMat());
  rim.position.y = -0.02;
  m.renderOrder = 2;
  g.add(m, rim);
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
   - smoke: heaped puffs rising, bending with the wind, thinning to nothing: a town's hearth or a camp, found from far
     away and gone near to (there the chimneys' own smoke tells enough);
   - beam: the beacon's light, a bright core in two softer sheaths, with slow glints climbing it.
   h high, w wide at its foot (metres), of colour c. */
const T = { value: 0 };
function pillar(kind, h, w, c, o) {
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
        },
        defines: { [kind.toUpperCase()]: '' },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        extensions: { derivatives: true },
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
        fragmentShader: `uniform vec3 col; uniform vec2 size; uniform float T; uniform float NIGHT; uniform float op; varying vec2 vP; varying float vD;
float cut(float e, float v) { float w = fwidth(v) * 0.8 + 1e-4; return smoothstep(e - w, e + w, v); }
float h1(float n) { return fract(sin(n * 91.7) * 4375.5); }
void main() {
  float f = vP.y / size.y;
#ifdef SMOKE
  // puffs one above another, each drawn as a ball: a lit top, a shaded foot
  float step_ = size.x * 1.15, y = vP.y - T * 1.6, a = 0.0, lit = 0.0;
  for (int i = 2; i >= -2; i--) { // from the top down, each lying before the one above
    float n = floor(y / step_) + float(i), cy = (n + 0.5) * step_ + T * 1.6, k = cy / size.y;
    float r = size.x * (0.66 + 1.3 * k + 0.35 * h1(n)), cx = size.x * (3.0 * k * k + 0.5 * k * sin(n * 1.7) + (h1(n + 3.0) - 0.5) * 0.5);
    vec2 d = vec2(vP.x - cx, vP.y - cy) / r;
    float q = 1.0 - length(d);
    if (q > 0.0) { a = max(a, q); lit = d.y + d.x * 0.35 + 0.25; }
    else if (q > -0.02) a = max(a, q);
  }
  float al = cut(0.02, a) * (1.0 - smoothstep(0.35, 0.95, f)) * smoothstep(0.0, 0.03, f) * smoothstep(90.0, 170.0, vD) * 0.8;
  if (al < 0.01) discard;
  gl_FragColor = vec4(col * mix(0.8, 1.0, cut(0.0, lit)) * mix(1.0, 0.45, NIGHT), al * op);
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
    f.flames.forEach((m, j) => {
      const s = 1 + w * (0.18 * Math.sin(t * 11 + j * 2 + f.seed) + 0.1 * Math.sin(t * 23 + j));
      m.scale.set(1 + w * 0.08 * Math.sin(t * 7 + j), m.userData.h * s, 1 + w * 0.08 * Math.cos(t * 9 + j));
    });
    f.halo.material.opacity = (0.2 + 0.7 * night) * (1 + w * 0.12 * Math.sin(t * 13 + f.seed));
    f.halo.scale.setScalar(5 + 4 * night);
  }
}
export { fire, water, blob, updateFx, pillar };
