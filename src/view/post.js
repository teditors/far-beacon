/* The finish (C5.19), Low and up: the scene is drawn into a picture of its own (multisampled, so edges stay smooth),
   then finished on the way to the screen, like a painting varnished:
   - bloom: what is brightest (the sun and its glow, fires, lamps, lit windows, glints on water) bleeds a soft light
     round itself, made from a quarter-size copy blurred twice;
   - grading: a touch more contrast and colour, the light warmed and the shadows cooled, the storybook palette;
   - a vignette: the corners darkened a little, to hold the eye in the middle.
   Three small extra passes a frame.
   The look's own grade (above, `grade`) is in the last pass. */
import * as THREE from 'three';
import { Q } from './quality.js';
import { NOW } from './mood.js';
import { AIR, AIR_OVER, drawAir, freeAir } from './air.js';

const postOn = () => !!Q.post;

let T = null; // the render targets, sized to the screen
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)),
  qScene = new THREE.Scene(),
  qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
qScene.add(quad);
quad.frustumCulled = false;
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const bright = new THREE.ShaderMaterial({
  uniforms: { src: { value: null } },
  vertexShader: VERT,
  fragmentShader: `uniform sampler2D src; varying vec2 vUv;
    void main(){ vec4 t = texture2D(src, vUv); vec3 c = t.rgb; float m = max(c.r, max(c.g, c.b)), s = m - min(c.r, min(c.g, c.b));
      // bright and coloured: fire, lamps, lit windows, the sun's own glow; not white snow or cloud, nor anything that is
      // only lit by the sun, whatever its colour (cel.js writes 0 in alpha there)
      gl_FragColor = vec4(c * smoothstep(0.86, 1.0, m) * smoothstep(0.4, 0.62, s) * t.a, 1.0); }`,
  depthTest: false,
  depthWrite: false,
});
const blur = new THREE.ShaderMaterial({
  uniforms: { src: { value: null }, dir: { value: new THREE.Vector2() } },
  vertexShader: VERT,
  fragmentShader: `uniform sampler2D src; uniform vec2 dir; varying vec2 vUv;
    void main(){ vec3 c = texture2D(src, vUv).rgb * 0.227;
      c += (texture2D(src, vUv + dir * 1.385).rgb + texture2D(src, vUv - dir * 1.385).rgb) * 0.316;
      c += (texture2D(src, vUv + dir * 3.231).rgb + texture2D(src, vUv - dir * 3.231).rgb) * 0.070;
      gl_FragColor = vec4(c, 1.0); }`,
  depthTest: false,
  depthWrite: false,
});
/* The grade (C6): from the look in force (mood.js) when there is one: its saturation and contrast, the darks leaning
   toward its lift colour and the lights toward its gain colour, and the darks lifted a little into the lift colour, so
   shade is never black but the colour of the air. Without a look, the storybook grade of commission 5. */
const G = {
  sat: { value: 1.1 },
  contrast: { value: 1.06 },
  liftT: { value: new THREE.Vector3(0.97, 0.99, 1.05) },
  gainT: { value: new THREE.Vector3(1.04, 1.0, 0.95) },
  liftC: { value: new THREE.Vector3(0, 0, 0) },
  vignette: { value: 0.55 },
  gainC: { value: new THREE.Vector3(1, 1, 1) },
  wash: { value: 0 },
};
const FU = Object.assign(
  {
    src: { value: null },
    glow: { value: null },
    strength: { value: 0.8 },
    soft: { value: null }, // the scene, blurred, for what is out of focus
    quiet: { value: 0 }, // how much of a quiet moment it is (High): 0 all is sharp
  },
  G,
);
const finishMat = (air) =>
  new THREE.ShaderMaterial({
    uniforms: air ? Object.assign({}, FU, AIR) : FU,
    vertexShader: VERT,
    fragmentShader: `${air ? AIR_OVER : ''}uniform sampler2D src; uniform sampler2D glow; uniform float strength; varying vec2 vUv;
    uniform float sat; uniform float contrast; uniform vec3 liftT; uniform vec3 gainT; uniform vec3 liftC;
    uniform float vignette; uniform vec3 gainC; uniform float wash; uniform sampler2D soft; uniform float quiet;
    ${
      air
        ? `// in a quiet moment what one looks at is sharp, and what lies well behind it or close before it is not
    vec3 lens1(vec2 uv) {
      vec3 c = texture2D(src, uv).rgb;
      if (quiet <= 0.0) return c;
      float f = min(min(far1(vec2(0.5, 0.5)), far1(vec2(0.5, 0.42))), min(far1(vec2(0.47, 0.46)), far1(vec2(0.53, 0.46)))), d = far1(uv);
      f = clamp(f, 1.2, 60.0);
      float k = d > f ? smoothstep(0.35, 0.95, 1.0 - f / d) * smoothstep(40.0, 9.0, f) : smoothstep(0.45, 0.85, 1.0 - d / f);
      return mix(c, texture2D(soft, uv).rgb, k * quiet);
    }`
        : ''
    }
    void main(){
      vec3 c = ${air ? 'airOver(lens1(vUv), vUv) * eyeGain()' : 'texture2D(src, vUv).rgb'} + texture2D(glow, vUv).rgb * strength;
      float l = dot(c, vec3(0.3, 0.59, 0.11));
      c = mix(vec3(l), c, sat);                                   // colour
      c = (c - 0.5) * contrast + 0.5;                             // contrast
      c *= mix(liftT, gainT, smoothstep(0.15, 0.8, l));           // the lights and the darks each lean their way
      c += liftC * (1.0 - smoothstep(0.0, 0.45, l));              // shade the colour of the air, never black
      c = mix(c, gainC, wash);                                    // washed pale toward the paper (other worlds)
      vec2 d = vUv - 0.5; c *= 1.0 - dot(d, d) * vignette;        // the vignette
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
    depthTest: false,
    depthWrite: false,
  });
const finish = finishMat(false);
let finishAir = null; // with the air laid over it (air.js), on High
// a colour as a tint to multiply by: its hue at luminance 1, pulled toward white (k: how much of it)
const tint = (v, c, k) => {
  const l = Math.max(0.02, c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11);
  v.set(1 + (c[0] / l - 1) * k, 1 + (c[1] / l - 1) * k, 1 + (c[2] / l - 1) * k);
};
function grade(lk) {
  if (!lk) {
    G.sat.value = 1.1;
    G.contrast.value = 1.06;
    G.liftT.value.set(0.97, 0.99, 1.05);
    G.gainT.value.set(1.04, 1.0, 0.95);
    G.liftC.value.set(0, 0, 0);
    G.vignette.value = 0.55;
    G.wash.value = 0;
    return;
  }
  G.sat.value = lk.sat;
  G.contrast.value = lk.contrast;
  tint(G.liftT.value, lk.lift, 0.1);
  tint(G.gainT.value, lk.gain, 0.45);
  G.liftC.value.set(lk.lift[0], lk.lift[1], lk.lift[2]).multiplyScalar(0.35);
  G.vignette.value = lk.vignette;
  G.gainC.value.set(lk.gain[0], lk.gain[1], lk.gain[2]);
  G.wash.value = lk.wash || 0;
}
function targets(renderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2()),
    w = size.x,
    h = size.y;
  if (T && T.w === w && T.h === h) return T;
  if (T) for (const k of ['main', 'a', 'b', 'c', 'd']) if (T[k]) T[k].dispose();
  const opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat },
    main = new THREE.WebGLRenderTarget(w, h, Object.assign({ samples: 4 }, opt));
  // depth in 24 bits: with fewer, a window's pane or a rug's pattern would sink into what it lies on
  main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  const qw = Math.max(1, w >> 2),
    qh = Math.max(1, h >> 2);
  T = { w, h, main, a: new THREE.WebGLRenderTarget(qw, qh, opt), b: new THREE.WebGLRenderTarget(qw, qh, opt), qw, qh };
  return T;
}
const pass = (renderer, mat, to) => {
  quad.material = mat;
  renderer.setRenderTarget(to);
  renderer.render(qScene, qCam);
};
// Draw a frame: through the finish when it is on, else straight to the screen. Returns the draw calls and triangles
// of the scene itself, for the meter.
function draw(renderer, scene, camera, dt) {
  if (!postOn()) {
    renderer.render(scene, camera);
    return null;
  }
  const t = targets(renderer),
    to = t.main;
  grade(NOW.look);
  renderer.setRenderTarget(to);
  renderer.render(scene, camera);
  const info = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  const ac = renderer.autoClear;
  bright.uniforms.src.value = to.texture;
  pass(renderer, bright, t.a);
  blur.uniforms.src.value = t.a.texture;
  blur.uniforms.dir.value.set(1 / t.qw, 0);
  pass(renderer, blur, t.b);
  blur.uniforms.src.value = t.b.texture;
  blur.uniforms.dir.value.set(0, 1 / t.qh);
  pass(renderer, blur, t.a);
  if (Q.air) {
    if (!finishAir) finishAir = finishMat(true);
    drawAir((mat, into) => pass(renderer, mat, into), to, camera, t.w, t.h, dt || 0.016);
    FU.quiet.value += (quietWant - FU.quiet.value) * (1 - Math.exp(-(dt || 0.016) * (quietWant ? 1.2 : 6)));
    if (FU.quiet.value < 0.01) FU.quiet.value = quietWant ? 0.01 : 0;
    if (FU.quiet.value > 0) {
      if (!t.c) (t.c = t.a.clone()), (t.d = t.a.clone());
      for (let i = 0; i < 4; i++) {
        blur.uniforms.src.value = i ? (i % 2 ? t.c : t.d).texture : to.texture;
        blur.uniforms.dir.value.set(i % 2 ? 0 : (1 + i * 0.35) / t.qw, i % 2 ? (1 + i * 0.35) / t.qh : 0);
        pass(renderer, blur, i % 2 ? t.d : t.c);
      }
      FU.soft.value = t.d.texture;
    }
  } else freeAir();
  FU.src.value = to.texture;
  FU.glow.value = t.a.texture;
  pass(renderer, Q.air ? finishAir : finish, null);
  renderer.autoClear = ac;
  // the meter and the benchmark read the scene's own numbers, not the last little pass's
  renderer.info.render.calls = info.calls + (Q.air ? 9 : 4);
  renderer.info.render.triangles = info.triangles + (Q.air ? 18 : 8);
  return info;
}
// a quiet moment, 0 or 1: standing still a while, or face to face with someone
let quietWant = 0;
const setQuiet = (k) => (quietWant = k ? 1 : 0);
export { draw, postOn, setQuiet };
