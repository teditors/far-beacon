/* What falls in a storm, as drawn shapes (commission 10): rain in slanting streaks that splash where they land, round
   flakes of snow, bouncing hail, long wisps of dust, tumbling flakes of ash with sparks among them, falling stars. Each kind is one mesh of small
   cards in a box of air that goes about with the traveller; the shader moves them, so a frame costs the processor
   nothing. A card never gets thinner than a pixel or so: it fades instead, so nothing glitters. */
import * as THREE from 'three';
import { P, V } from './ctx.js';
import { Q, lookOn } from './quality.js';
import { camera, scene } from './scene.js';
import { feline } from './themeflag.js';

/* box: half the width of the box of air they fall in; vel: metres a second; long and wide: the card, in metres; n: how many, for each one of Q.weather; sway: how far it
   rocks as it falls; draw: its shape (below); a, b: its light and its dark colour; look: how much it shows */
const FALL = {
  rain: { box: 13, vel: [3.2, -21, 1.2], long: 1.3, wide: 0.017, n: 1, sway: 0, draw: 0, a: 0xe2edf5, b: 0x9db4c8, look: 0.8 },
  hail: { box: 12, vel: [2, -15, 1], long: 0.1, wide: 0.1, n: 0.6, sway: 0, draw: 1, a: 0xffffff, b: 0x9fb2c6, look: 1 },
  snow: { box: 14, vel: [2.6, -1.9, 1], long: 0.095, wide: 0.095, n: 1.2, sway: 0.5, draw: 1, a: 0xffffff, b: 0xb9cbe2, look: 1 },
  dust: { box: 20, vel: [10, -0.25, 3], long: 3.6, wide: 0.42, n: 0.35, sway: 0.5, draw: 2, a: 0xf0d3a4, b: 0xb98f5e, look: 0.6 },
  ash: { box: 15, vel: [1.6, -1.2, 0.8], long: 0.11, wide: 0.11, n: 0.8, sway: 0.6, draw: 3, a: 0x6b6460, b: 0x38322f, look: 1 },
  stars: { box: 30, vel: [14, -30, 6], long: 5, wide: 0.16, n: 0.03, sway: 0, draw: 4, a: 0xfffbe8, b: 0xffd98a, look: 1 },
};
// (commission 15) as large as such things are: rain in fine threads, hail like peas, snow in small flakes
const TRUE = {
  rain: {
    box: 13,
    vel: [3.2, -17, 1.2],
    long: 0.42,
    wide: 0.0048,
    n: 1.9,
    sway: 0,
    draw: 0,
    a: 0xdfe8f0,
    b: 0xa9bccd,
    look: 0.62,
  },
  hail: { box: 10, vel: [2, -14, 1], long: 0.021, wide: 0.021, n: 1.1, sway: 0, draw: 1, a: 0xffffff, b: 0xb6c6d8, look: 1 },
  snow: { box: 12, vel: [2.6, -1.7, 1], long: 0.03, wide: 0.03, n: 2, sway: 0.5, draw: 1, a: 0xffffff, b: 0xcfdbea, look: 1 },
};
const CAT = {
  rain: { box: 13, vel: [1, -9, 0.4], long: 0.13, wide: 0.13, n: 0.5, sway: 0.1, draw: 3, a: 0xa08a78, b: 0x5e4c40, look: 1 }, // a hairball shower
  hail: { box: 12, vel: [2, -15, 1], long: 0.12, wide: 0.12, n: 0.6, sway: 0, draw: 1, a: 0xc98a4a, b: 0x7a4a24, look: 1 }, // of kibble
};
let fall = null,
  splash = null,
  key = '';
const card = (n) => {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const o = new Float32Array(n * 4);
  for (let i = 0; i < o.length; i++) o[i] = Math.random();
  g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4));
  g.instanceCount = n;
  return g;
};
const put = (geo, mat) => {
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = 75; // before the sky and everything else
  m.name = 'falling'; // (benchmark.js)
  scene.add(m);
  return m;
};
function makeFall(f, n) {
  return put(
    card(n),
    new THREE.ShaderMaterial({
      uniforms: {
        at: { value: new THREE.Vector3() },
        go: { value: new THREE.Vector3() }, // how far the air has carried them
        vel: { value: new THREE.Vector3(...f.vel) },
        size: { value: new THREE.Vector4(f.wide, f.long, f.sway, 0.0011) },
        a: { value: new THREE.Color(f.a) },
        b: { value: new THREE.Color(f.b) },
        light: { value: new THREE.Color() },
        t: { value: 0 },
        look: { value: f.look },
      },
      defines: { DRAW: f.draw },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `attribute vec4 o; uniform vec3 at, go, vel; uniform vec4 size; uniform float t; varying vec2 v; varying float k, r, lamp;
void main() {
  vec3 B = vec3(${f.box}.0, ${(f.box * 0.7).toFixed(1)}, ${f.box}.0);
  vec3 p = mod(o.xyz * 2.0 * B + go * (0.75 + 0.5 * o.w) - at, 2.0 * B) - B;
  p.xz += size.z * vec2(sin(t * (1.0 + o.w) + o.x * 40.0), cos(t * (0.8 + o.w) + o.z * 40.0));
  float d = length(p), w = size.x * (0.7 + 0.6 * o.w), thin = d * size.w;
  vec3 to = p / max(d, 0.01);
#if DRAW == 0 || DRAW == 2 || DRAW == 4
  vec3 up = normalize(vel);                  // laid along the way it flies
  vec3 side = normalize(cross(up, to) + 1e-4);
#else
  float s = o.x * 6.28 + t * (o.w - 0.5) * 3.0; // facing the eye, turning over
  vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), to) + 1e-4), u = cross(to, e);
  vec3 side = e * cos(s) + u * sin(s), up = u * cos(s) - e * sin(s);
#endif
  k = min(1.0, w / thin) * smoothstep(${f.draw ? '0.7, 2.2' : '1.6, 4.0'}, d) * (1.0 - smoothstep(0.7, 1.0, d / B.x));
  w = max(w, thin);
#if DRAW == 0 || DRAW == 2 || DRAW == 4
  float l = size.y * (0.6 + 0.8 * o.w) * 0.5;
#else
  float l = w;
#endif
  lamp = smoothstep(4.0, 12.0, d); // (the near ones are always well lit, at night by the lantern)
  v = position.xy; r = o.w * 7.0 + o.x;
  gl_Position = projectionMatrix * viewMatrix * vec4(at + p + side * position.x * w + up * position.y * l, 1.0);
}`,
      fragmentShader: `uniform vec3 a, b, light; uniform float look; varying vec2 v; varying float k, r, lamp;
float cut(float e, float x) { float w = fwidth(x) * 0.7 + 1e-4; return smoothstep(e - w, e + w, x); }
void main() {
  float m, hi = 0.0; vec3 glow = vec3(0.0);
#if DRAW == 0
  m = (1.0 - v.x * v.x) * (0.35 + 0.65 * smoothstep(-1.0, 0.9, v.y)); hi = step(0.5, fract(r));
#elif DRAW == 1
  float q = length(v); m = 1.0 - cut(0.86, q); hi = 1.0 - cut(0.62, length(v - vec2(-0.12, 0.3)));
#elif DRAW == 2
  float y = v.x - 0.34 * sin(v.y * 3.0 + r * 5.0) ; m = 1.0 - cut(0.2 * (1.0 - v.y * v.y), abs(y)); hi = step(0.0, y);
#elif DRAW == 3
  float q = length(v) + 0.16 * sin(atan(v.y, v.x) * 3.0 + r * 9.0) + 0.09 * sin(atan(v.y, v.x) * 7.0 + r); m = 1.0 - cut(0.74, q); hi = cut(0.1, v.y - v.x * 0.5);
  EMBER
#else
  vec2 h = vec2(v.x, (v.y - 0.93) * 15.0);
  m = max(1.0 - cut(0.85, length(h)), (1.0 - cut(0.5 * smoothstep(-1.0, 0.93, v.y), abs(v.x))) * smoothstep(-1.0, 0.8, v.y) * step(v.y, 0.93)); hi = cut(0.2, v.y);
#endif
  m *= k * look;
  if (m < 0.01) discard;
  vec3 c = mix(b, a, hi)${f.draw === 4 ? '' : ' * mix(vec3(1.0, 0.97, 0.9), light, lamp)'};
  gl_FragColor = vec4(mix(c, glow, step(0.01, glow.r)), m);
}`.replace(
        'EMBER',
        f === FALL.ash ? 'if (fract(r * 3.7) > 0.88) glow = mix(vec3(1.0, 0.35, 0.08), vec3(1.0, 0.75, 0.3), hi);' : '',
      ),
    }),
  );
}
/* Where rain and hail land: rings that open on the ground and are gone, each somewhere new every time. */
const SPL = 0.42; // seconds each one lasts
function makeSplash(n) {
  const g = card(n),
    p = new Float32Array(n * 4);
  g.setAttribute('p', new THREE.InstancedBufferAttribute(p, 4).setUsage(THREE.DynamicDrawUsage));
  const m = put(
    g,
    new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, light: { value: new THREE.Color() } },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute vec4 p; uniform float t; varying vec2 v; varying float age, far;
void main() {
  age = clamp((t - p.w) / ${SPL}, 0.0, 1.0); v = position.xy;
  vec4 q = viewMatrix * vec4(p.xyz + vec3(position.x, 0.0, position.y) * 0.22, 1.0);
  far = 1.0 - smoothstep(7.0, 13.0, -q.z);
  gl_Position = projectionMatrix * q;
}`,
      fragmentShader: `uniform vec3 light; varying vec2 v; varying float age, far;
void main() {
  float r = length(v), w = fwidth(r) * 0.8, e = 0.15 + 0.8 * age, th = 0.13 * (1.0 - age);
  float m = smoothstep(th + w, th - w, abs(r - e)) * (1.0 - age) * far;
  if (m < 0.01) discard;
  gl_FragColor = vec4(vec3(0.86, 0.92, 0.97) * light, m);
}`,
    }),
  );
  m.userData.next = 0;
  return m;
}
function land(m, now) {
  const at = m.geometry.attributes.p,
    a = at.array,
    n = a.length / 4,
    T = V.terrain;
  // a few of them each frame, in turn, so that all have had their time
  const due = Math.min(n, Math.ceil(((now - (m.userData.last || now)) / SPL) * n));
  for (let j = 0; j < due; j++) {
    const i = (m.userData.next = (m.userData.next + 1) % n) * 4,
      t = Math.random() * Math.PI * 2,
      d = 1.4 + Math.random() * 10,
      x = P.x + Math.sin(t) * d,
      z = P.z + Math.cos(t) * d,
      wet = T.water && T.water.mask(x, z) > 0.3 ? T.water.level(x, z) : -1e9;
    a[i] = x;
    a[i + 1] = Math.max(T.height(x, z), wet) + 0.05;
    a[i + 2] = z;
    a[i + 3] = now - Math.random() * 0.05;
  }
  if (due) at.needsUpdate = true;
  m.userData.last = now;
}
const drop = (m) => {
  if (!m) return null;
  scene.remove(m);
  m.geometry.dispose();
  m.material.dispose();
  return null;
};
/* Every frame out of doors. kind: what falls ('' for nothing); light: the colour of the light it falls through. */
function updateFall(kind, light, dt) {
  const f = (feline() && CAT[kind]) || (lookOn('land') && !Q.lite && TRUE[kind]) || FALL[kind],
    n = f ? Math.round(Q.weather * f.n) : 0,
    k = n ? kind + n + (feline() ? 'c' : '') : '';
  if (k !== key) {
    fall = drop(fall);
    splash = drop(splash);
    key = k;
    if (k) {
      fall = makeFall(f, n);
      if (!Q.lite && ((kind === 'rain' && !feline()) || kind === 'hail')) splash = makeSplash(Math.round(n / 6));
    }
  }
  if (!fall) return;
  const u = fall.material.uniforms,
    now = performance.now() / 1000;
  u.at.value.copy(camera.position);
  // the wind comes in gusts
  const gust = 1 + 0.35 * Math.sin(now * 0.5) + 0.2 * Math.sin(now * 1.3);
  u.go.value.x += f.vel[0] * gust * dt;
  u.go.value.y += f.vel[1] * dt;
  u.go.value.z += f.vel[2] * gust * dt;
  u.vel.value.set(f.vel[0] * gust, f.vel[1], f.vel[2] * gust);
  u.t.value = now % 1000;
  u.light.value.copy(light);
  fall.visible = true;
  if (splash) {
    splash.visible = true;
    const t = now % 1000;
    land(splash, t);
    splash.material.uniforms.t.value = t;
    splash.material.uniforms.light.value.copy(light);
  }
}
function hideFall() {
  if (fall) fall.visible = false;
  if (splash) splash.visible = false;
}
export { hideFall, updateFall };
