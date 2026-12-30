/* The air, and shade where things meet (commission 14), on High. All of it is worked out from the finished picture's depth
   (how far each point is), in small pictures of their own, and laid over the scene in the finish (post.js):
   - CONTACT: under eaves, in corners, at the foot of trees and people the light gathers less. Half size.
   - SHAFTS: the sun's light in the air itself, stopped wherever something throws a shadow into it, so it comes through
     leaves, doors and the gaps between houses in beams. Quarter size, read from the sun's middle box of shadow.
   - MIST: lies in the low ground and thins with height, most at dawn, at evening, and in wet lands.
   - HAZE: the air toward the sun takes the sun's own colour.
   - THE EYE: comes slowly to a dark room or a bright field, as eyes do.
   setAir({...}) each frame from run.js says how much of each there is. */
import * as THREE from 'three';
import { SUNS } from './shadows.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/* what the passes share: where each point of the picture stands in the world */
const A = {
  depth: { value: null },
  lens: { value: new THREE.Vector4() }, // near, far, half the width and half the height at one metre
  eye: { value: new THREE.Vector3() },
  turn: { value: new THREE.Matrix3() }, // from the view to the world
  sunW: { value: new THREE.Vector3(0, 1, 0) },
  sunC: { value: new THREE.Color() },
  mist: { value: new THREE.Vector4(0, 10, 0, 0) }, // height of its top layer, how thick it lies, how dense, how much toward the sun
  mistC: { value: new THREE.Color() },
  shaftK: { value: 0 },
  contactK: { value: 1 },
  inkC: { value: new THREE.Color(0.2, 0.2, 0.3) },
};
const DEPTH = `
uniform highp sampler2D depth; uniform vec4 lens; uniform vec3 eye; uniform mat3 turn;
float far1(vec2 uv) { return lens.x * lens.y / (lens.y - texture2D(depth, uv).r * (lens.y - lens.x)); }
vec3 seen(vec2 uv, float d) { return vec3((uv * 2.0 - 1.0) * lens.zw * d, -d); }
float grainy(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;
const pass = (uniforms, fragmentShader) =>
  new THREE.ShaderMaterial({
    uniforms: Object.assign(uniforms, A),
    vertexShader: VERT,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
const contact = pass(
  { px: { value: new THREE.Vector2() } },
  `${DEPTH} uniform vec2 px; varying vec2 vUv;
void main() {
  float d = far1(vUv);
  if (d > 140.0) { gl_FragColor = vec4(1.0, d, 0.0, 1.0); return; }
  vec3 p = seen(vUv, d);
  // which way the surface faces, from the nearer neighbour on each side (so edges do not smear)
  float l = far1(vUv - vec2(px.x, 0.0)), r = far1(vUv + vec2(px.x, 0.0)), b = far1(vUv - vec2(0.0, px.y)), t = far1(vUv + vec2(0.0, px.y));
  vec3 dx = abs(l - d) < abs(r - d) ? p - seen(vUv - vec2(px.x, 0.0), l) : seen(vUv + vec2(px.x, 0.0), r) - p;
  vec3 dy = abs(b - d) < abs(t - d) ? p - seen(vUv - vec2(0.0, px.y), b) : seen(vUv + vec2(0.0, px.y), t) - p;
  vec3 n = normalize(cross(dx, dy));
  float a = grainy(gl_FragCoord.xy) * 6.2832, sum = 0.0;
  const int N = 9;
  for (int i = 0; i < N; i++) {
    float k = (float(i) + 0.5) / float(N), m = 0.08 + 1.7 * k * k, an = a + float(i) * 2.39996;
    vec2 o = vec2(cos(an), sin(an)) * min(m / (d * lens.w), 0.16) * 0.5;
    o.x *= lens.w / lens.z;
    vec2 q = vUv + o;
    vec3 v = seen(q, far1(q)) - p;
    float vv = dot(v, v), reach = m * 1.6;
    sum += max(0.0, dot(v, n) / sqrt(vv + 1e-5) - 0.1 - 0.0025 * d) * smoothstep(1.0, 0.3, vv / (reach * reach));
  }
  float ao = clamp(1.0 - 2.1 * sum / float(N), 0.0, 1.0);
  gl_FragColor = vec4(mix(ao, 1.0, smoothstep(60.0, 140.0, d)), d, 0.0, 1.0);
}`,
);
/* evens out the grain, never across an edge. The pass before left each point's depth beside its value, so both come in one
   reading; and four readings between the points, set like a pinwheel round the middle, take in seventeen of them. (It read each of
   sixteen points and its depth in the great picture, 33 readings: the dearest thing in the air. Commission 15.) */
const even = pass(
  { src: { value: null }, px: { value: new THREE.Vector2() } },
  `uniform sampler2D src; uniform vec2 px; varying vec2 vUv;
void main() {
  vec2 c = texture2D(src, vUv).rg; float s = c.r * 0.25, w = 0.25;
  for (int i = 0; i < 4; i++) {
    vec2 o = i == 0 ? vec2(-1.5, -0.5) : i == 1 ? vec2(0.5, -1.5) : i == 2 ? vec2(1.5, 0.5) : vec2(-0.5, 1.5);
    vec2 q = texture2D(src, vUv + o * px).rg;
    float k = 1.0 / (1.0 + 40.0 * abs(q.g - c.g) / c.g);
    s += q.r * k; w += k;
  }
  gl_FragColor = vec4(s / w, 0.0, 0.0, 1.0);
}`,
);
const shafts = pass(
  { box: { value: null }, boxM: { value: new THREE.Matrix4() }, bias: { value: 0 } },
  `${DEPTH} precision highp sampler2DShadow; uniform sampler2DShadow box; uniform mat4 boxM; varying vec2 vUv;
void main() {
  float d = min(far1(vUv), 90.0);
  vec3 way = turn * seen(vUv, 1.0);
  float lit = 0.0, j = grainy(gl_FragCoord.xy);
  const int N = 16;
  for (int i = 0; i < N; i++) {
    float k = (float(i) + j) / float(N);
    vec4 c = boxM * vec4(eye + way * d * k * k, 1.0);
    vec3 q = c.xyz / c.w;
    float inside = step(max(abs(q.x - 0.5), abs(q.y - 0.5)), 0.49);
    lit += mix(1.0, texture(box, vec3(q.xy, q.z - 0.0004)), inside) * (2.0 * k);
  }
  gl_FragColor = vec4(lit / float(N) * smoothstep(0.0, 60.0, d), d, 0.0, 1.0);
}`,
);
/* the eye: the mean brightness of the picture, followed slowly in a picture of one point */
const eyeMat = pass(
  { src: { value: null }, rate: { value: 0.05 } },
  `uniform sampler2D src; uniform float rate; varying vec2 vUv;
void main() {
  float s = 0.0, w = 0.0;
  for (int j = 0; j < 8; j++) for (int i = 0; i < 6; i++) {
    vec2 q = (vec2(float(i), float(j)) + 0.5) / vec2(6.0, 8.0);
    float k = 1.0 - length(q - 0.5) * 0.9; // what one looks at counts most
    s += k * dot(texture2D(src, q).rgb, vec3(0.3, 0.59, 0.11)); w += k;
  }
  gl_FragColor = vec4(vec3(s / w), rate);
}`,
);
eyeMat.transparent = true; // (blended over what the eye saw before, by its alpha)

/* Laid over the scene in the finish: `airOver(c, uv)` takes the scene's colour and gives it back with all of this. */
const OVER = `${DEPTH}
uniform sampler2D contactT; uniform sampler2D shaftT; uniform sampler2D eyeT;
uniform vec3 sunW; uniform vec3 sunC; uniform vec4 mist; uniform vec3 mistC; uniform float shaftK; uniform float contactK; uniform vec3 inkC;
vec3 airOver(vec3 c, vec2 uv) {
  float z = texture2D(depth, uv).r, d = lens.x * lens.y / (lens.y - z * (lens.y - lens.x));
  vec3 way = turn * seen(uv, 1.0); float len = length(way), toSun = max(0.0, dot(way / len, sunW));
  // where things meet: toward the ink's colour, in a soft step
  float ao = texture2D(contactT, uv).r;
  float k = smoothstep(0.96, 0.35, ao) * contactK;
  c *= mix(vec3(1.0), 0.42 + 0.35 * inkC, k);
  // mist, thinner with height: how much of it lies along the way
  if (mist.z > 0.0) {
    float D = min(d, 1500.0) * len, a = exp(-max(0.0, eye.y - mist.x) / mist.y), dy = way.y / len * D / mist.y;
    float thick = mist.z * a * D * (abs(dy) < 1e-3 ? 1.0 : (1.0 - exp(-clamp(dy, -8.0, 40.0))) / dy);
    float m = 1.0 - exp(-thick);
    m = mix(m, (floor(m * 6.0) + smoothstep(0.3, 0.7, fract(m * 6.0))) / 6.0, 0.5); // in soft steps, like the rest
    c = mix(c, mix(mistC, sunC, 0.6 * pow(toSun, 4.0) * mist.w), m * 0.85);
  }
  // the air toward the sun, and the beams in it
  float s = texture2D(shaftT, uv).r;
  c += sunC * shaftK * s * (0.02 + 0.26 * pow(toSun, 3.0) + 0.45 * pow(toSun, 14.0)) * max(vec3(0.0), 1.0 - c);
  return c;
}
float eyeGain() { return clamp(1.0 + 0.5 * (0.4 - texture2D(eyeT, vec2(0.5)).r), 0.88, 1.16); }
`;
const AIR = Object.assign({ contactT: { value: null }, shaftT: { value: null }, eyeT: { value: null } }, A);

let T = null;
function targets(w, h) {
  if (T && T.w === w && T.h === h) return T;
  freeAir();
  const opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, format: THREE.RedFormat },
    both = Object.assign({}, opt, { format: THREE.RGFormat, type: THREE.HalfFloatType }), // (a value, and how far off)
    make = (d, o) => new THREE.WebGLRenderTarget(Math.max(1, w >> d), Math.max(1, h >> d), o);
  T = {
    w,
    h,
    a: make(1, both),
    b: make(1, opt),
    s: make(2, both),
    t: make(2, opt),
    eye: new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }),
    fresh: true,
  };
  return T;
}
function freeAir() {
  if (T) for (const k of ['a', 'b', 's', 't', 'eye']) T[k].dispose();
  T = null;
}
/* Work the small pictures out. run(material, target) draws one pass; main: the scene's picture, with its depth. */
function drawAir(run, main, camera, w, h, dt) {
  const t = targets(w, h),
    tan = Math.tan((camera.fov * Math.PI) / 360);
  A.depth.value = main.depthTexture;
  A.lens.value.set(camera.near, camera.far, tan * camera.aspect, tan);
  A.eye.value.copy(camera.position);
  A.turn.value.setFromMatrix4(camera.matrixWorld);
  contact.uniforms.px.value.set(2 / w, 2 / h);
  run(contact, t.a);
  even.uniforms.src.value = t.a.texture;
  even.uniforms.px.value.set(2 / w, 2 / h);
  run(even, t.b);
  AIR.contactT.value = t.b.texture;
  const mid = SUNS[1],
    map = mid.castShadow && mid.shadow.map;
  if (map && A.shaftK.value > 0) {
    shafts.uniforms.box.value = map.depthTexture;
    shafts.uniforms.boxM.value.copy(mid.shadow.matrix);
    run(shafts, t.s);
    even.uniforms.src.value = t.s.texture;
    even.uniforms.px.value.set(4 / w, 4 / h);
    run(even, t.t);
  }
  AIR.shaftT.value = t.t.texture;
  eyeMat.uniforms.src.value = main.texture;
  eyeMat.uniforms.rate.value = t.fresh ? 1 : 1 - Math.exp(-dt * 1.4);
  t.fresh = false;
  run(eyeMat, t.eye);
  AIR.eyeT.value = t.eye.texture;
}
/* Each frame: o { sunDir, sunC, shafts, contact, ink, mist: { y, thick, dense, sun }, mistC } */
function setAir(o) {
  A.sunW.value.copy(o.sunDir).normalize();
  A.sunC.value.copy(o.sunC);
  A.shaftK.value = o.shafts || 0;
  A.contactK.value = o.contact === undefined ? 1 : o.contact;
  if (o.ink) A.inkC.value.setRGB(o.ink[0], o.ink[1], o.ink[2]);
  const m = o.mist;
  if (m) A.mist.value.set(m.y, m.thick, m.dense, m.sun);
  else A.mist.value.z = 0;
  if (o.mistC) A.mistC.value.copy(o.mistC);
}
export { AIR, OVER as AIR_OVER, drawAir, freeAir, setAir };
