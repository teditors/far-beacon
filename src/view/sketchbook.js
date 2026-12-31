/* The sketchbook, drawn (commission 17; what is in it: rules/sketchbook.js). A page is not kept: what was seen is built again, by itself, and drawn in ink and
   wash, in the manner of somebody who sits on a wall with a small box of colours and has twenty minutes.
     startSketches(open)     the window it is shown in (ui.js)
     openSketches(n)         turn to page n, the last one if none is given
   One pass of a shader makes both: the lines, from where one thing stops before another and where a colour ends, gone over twice by a hand that is not a
   ruler; and the wash, which does not know exactly where the lines are, dries darker at its edge, and leaves the paper bare where the light falls. The lines are there first. */
import * as THREE from 'three';
import { P, R, V, el } from './ctx.js';
import { camera, dispose, renderer, scene, sun } from './scene.js';
import { lightOutdoors, lightRoom } from './light.js';
import { setCel, setBands } from './cel.js';
import { setOutline } from './outline.js';
import { standingG, setNight } from './buildings.js';
import { markG } from './folk/marks/index.js';
import { levelModel } from './levels.js';
import { FOLKDRESS } from './folkdeeps.js';
import { figure } from './residents.js';

const W = 880,
  H = 640,
  KEEP = 8; // pages kept drawn while the game runs
const btn = (label, fn, cls) => el('button', { type: 'button', cls: cls || 'small', on: fn, text: label });
let show = null,
  at = 0;
const drawn = new Map(); // what -> { ink, wash }
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- what stands on a page ---------- */
const BELOW = {
  lettercellar: [['drawers', 0, -2, 0], ['drawers', 4, -2, 0], ['drawerladder', 1.2, -1.9, 0], ['copydesk', 3.6, -0.3, -0.3], ['lettersacks', -1.0, -0.6, 0.4]],
  skywell: [['days', -2, -2.6, 0], ['days', 2, -2.6, 0], ['nightwell', 0, 1, 0], ['firebowl', -2.9, 0, 0], ['dayface', 3, -0.6, -0.4]],
  rootgarden: [['bigroot', 0, -1, 0], ['bigroot', 3.4, -2, 2], ['rootlamp', -2, 0, 0], ['toadstools', 2, 0.6, 0], ['readingspot', -0.8, 1.4, 0.4], ['sprouts', 3.4, 1, 0], ['sprouts', -3.2, 1.4, 1]],
  lowerdeck: [['deckwall', -2, -2, 0], ['consoles', 2, -2, 0], ['bassbox', -3, -0.6, 0.4], ['seedpod', 3.4, -0.8, -0.3], ['mirrorlamp', 0.4, 0, 0], ['dancefloor', 0, 1.6, 0]],
  belly: [['brokenwave', -2, -2, 0], ['brokenwave', 2, -2, 0], ['whalerib', 0, -0.4, 0], ['wavebench', 1.4, -1, 0], ['droplamp', -1.5, -0.6, 0], ['krillbowl', -0.2, 1.6, 0]],
  lostrooms: [['lostshelves', -2, -2, 0], ['lostshelves', 2, -2, 0], ['umbrellas', -2.6, 0, 0], ['lostbear', 0.4, -0.4, 0.2], ['glovetree', 2.4, 0.4, 0], ['clockheap', -1, 1.4, 0.4]],
}; // prettier-ignore
const num = (c) => (typeof c === 'string' ? parseInt(c.slice(1), 16) : c);
const TURN = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };
/* A generator that gives { group, yaw, pitch, room, kept } */
function* modelOf(page) {
  const S = V.S;
  if (page.kind === 'b' || page.kind === 'h') {
    const t = R.townById(S, page.place),
      l = t && S.areas[page.place] ? R.buildingsOf(S, page.place) : [],
      b = l.find((q) => (page.kind === 'b' ? q.great === page.id : q.kind === 'inn'));
    if (!b) return null;
    const group = yield* standingG(S, page.place, b);
    return { group, yaw: TURN[b.door.side] + 0.5, pitch: 0.13, land: R.folkAt(S, t).land };
  }
  if (page.kind === 'm') {
    const q = R.markById(page.id),
      rec = S.areas[page.place],
      biome = (rec && R.byId(R.C.biomes, rec.biome)) || R.biomeOf(S);
    if (!q) return null;
    const palette = (R.worldFolk(S).of[q.of] || {}).palette || 'earth';
    return { group: yield* markG(S, Object.assign({ palette }, q), biome), yaw: 0.45, pitch: 0.12, land: R.landOf(biome.id) };
  }
  if (page.kind === 'p') {
    const all = R.peopleOf(S, page.place).filter((q) => !q.keeper),
      one = all.filter((q) => q.age === 'grown'),
      group = new THREE.Group(),
      who = [one[0], one.find((q) => q !== one[0] && q.kin !== one[0].kin) || all[1], all.find((q) => q.age === 'child') || all.find((q) => q.age === 'old')];
    who.filter(Boolean).forEach((p, i) => {
      const m = figure(p, { pose: 'stand' }, 'mild');
      m.position.set([-0.55, 0.45, -0.05][i], 0, [0, -0.25, 0.55][i]);
      m.rotation.y = [0.35, -0.3, 0.05][i];
      group.add(m);
      if (m.userData.actor === undefined) m.updateMatrixWorld(true);
    });
    return { group, yaw: 0.1, pitch: 0.07, room: true, land: 'floor' };
  } // prettier-ignore
  if (page.kind === 'd') {
    const group = new THREE.Group(),
      th = R.C.folkDeeps.themes.find((q) => q.id === page.id),
      D = FOLKDRESS[page.id];
    for (const [name, x, z, ry] of BELOW[page.id] || []) {
      yield;
      const m = levelModel(name, 0, th && th.look && num(th.look.stone), D && D.wall);
      m.position.set(x, 0, z);
      m.rotation.y = ry;
      group.add(m);
    }
    return { group, yaw: 0.12, pitch: 0.16, room: true, land: 'floor' };
  }
  return null;
}

/* ---------- ink and wash ---------- */
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  FRAG = `uniform sampler2D src; uniform sampler2D dep; uniform vec2 px; uniform vec2 nf; uniform float seed; uniform vec3 sky; uniform float inside; uniform vec4 foot; uniform vec3 earth; uniform float soft; uniform float asp; uniform float k; uniform float view; uniform float fine; varying vec2 vUv;
    float h2(vec2 p){ p = fract(p * vec2(123.34, 345.45) + seed * 0.37); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fbm(vec2 p){ return n2(p) * 0.5 + n2(p * 2.1 + 3.7) * 0.27 + n2(p * 4.3 + 9.1) * 0.15 + n2(p * 8.7 + 1.3) * 0.08; }
    float far(vec2 u){ float d = texture2D(dep, u).x; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
    float on(vec2 u){ return step(texture2D(dep, u).x, 0.99999); }
    float lum(vec2 u){ return dot(texture2D(src, u).rgb, vec3(0.3, 0.59, 0.11)); }
    // how much of a line there is at u: where the depth breaks, where a colour ends, and the ink that is in the picture already
    float line(vec2 u, float w){
      vec2 a = vec2(px.x * w, 0.0), b = vec2(0.0, px.y * w);
      float d = far(u), e = abs(far(u + a) + far(u - a) - 2.0 * d) + abs(far(u + b) + far(u - b) - 2.0 * d),
        rim = abs(on(u + a) - on(u - a)) + abs(on(u + b) - on(u - b)),
        l = lum(u), g = length(vec2(lum(u + a) - lum(u - a), lum(u + b) - lum(u - b)));
      vec3 c = abs(texture2D(src, u + a).rgb - texture2D(src, u - a).rgb) + abs(texture2D(src, u + b).rgb - texture2D(src, u - b).rgb);
      return clamp(max(rim, max(smoothstep(0.012, 0.05, e / max(d, 0.1)), max(smoothstep(0.22, 0.6, g) * 0.8, smoothstep(0.5, 1.3, c.r + c.g + c.b) * 0.6)) * on(u)), 0.0, 1.0); }
    void main(){
      vec2 p = vec2(vUv.x * asp, vUv.y) * k, sq = vec2(1.0 / asp, 1.0) / k; // (sq: a length on the paper, in the picture)
      // a hand: slow drift, and a small shake
      vec2 w1 = ((vec2(n2(p * 7.0), n2(p * 7.0 + 31.0)) - 0.5) * 0.0062 + (vec2(n2(p * 46.0), n2(p * 46.0 + 17.0)) - 0.5) * 0.0016) * sq,
        w2 = ((vec2(n2(p * 5.0 + 71.0), n2(p * 5.0 + 53.0)) - 0.5) * 0.0105 + (vec2(n2(p * 38.0 + 11.0), n2(p * 38.0 + 7.0)) - 0.5) * 0.0018) * sq;
      float press = 0.66 + 0.62 * n2(p * 11.0 + 5.0), lift = smoothstep(0.2, 0.42, fbm(p * 9.0 + 40.0)),
        ink = max(line(vUv + w1, 0.85 * fine) * press, line(vUv + w2, 0.7 * fine) * 0.42 * lift);
      // hatching in the shade, along one slope
      float o = on(vUv), l = lum(vUv + w1), hatch = soft * smoothstep(0.62, 0.9, sin((p.x + p.y * 0.8 + (n2(p * 6.0) - 0.5) * 0.02) * 330.0) * 0.5 + 0.5) * smoothstep(0.34, 0.14, l) * o;
      ink = clamp(max(ink, hatch * 0.5 * lift), 0.0, 1.0) * (0.86 + 0.14 * h2(floor(p * 700.0)));
      // the wash: loose, granular, lighter than life, dark where it dried last
      vec2 z = (vec2(fbm(p * 5.0 + 13.0), fbm(p * 5.0 + 29.0)) - 0.5) * 0.024 * sq;
      vec3 c = vec3(0.0); float m = 0.0;
      for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; vec2 q = vUv + z + vec2(cos(a), sin(a)) * sq * 0.0056 * (i % 2 == 0 ? 1.0 : 0.45); float k = on(q); c += texture2D(src, q).rgb * k; m += k; }
      c /= max(m, 1.0); m /= 8.0;
      float cl = dot(c, vec3(0.3, 0.59, 0.11)), grain = n2(p * 190.0) * 0.5 + n2(p * 90.0) * 0.5, pool = fbm(p * 3.4 + 60.0);
      c = mix(vec3(cl), c, 1.2);
      c = pow(clamp(c, 0.0, 1.0), vec3(0.7)) * 1.03; // thin colour, with the paper shining through it
      cl = dot(c, vec3(0.3, 0.59, 0.11));
      vec3 paper = vec3(0.985, 0.965, 0.915);
      float edge = smoothstep(0.0, 0.55, m) * (1.0 - smoothstep(0.55, 1.0, m)), thick = 0.6 + 0.42 * pool + 0.2 * edge + (grain - 0.5) * 0.2;
      thick *= 1.0 - smoothstep(0.62, 0.95, cl) * 0.75 * smoothstep(0.36, 0.6, fbm(p * 7.0 + 8.0)); // the paper left bare in the light
      vec3 wash = mix(paper, max(c, vec3(0.1)), clamp(thick, 0.0, 1.0) * smoothstep(0.12, 0.5, m));
      // and behind it a little sky, put in with the largest brush
      vec2 s = (vUv - vec2(0.5, 0.66)) * mix(vec2(1.0, 1.55), vec2(0.5, 0.5), view);
      float f = length(s) + (fbm(p * 3.0 + 90.0) - 0.5) * 0.34, blue = (1.0 - smoothstep(0.36, 0.46, f)) * (1.0 - m) * (1.0 - inside), dry = smoothstep(0.3, 0.42, f) * (1.0 - smoothstep(0.42, 0.47, f));
      wash = mix(wash, sky, blue * (0.3 + 0.38 * pool + 0.22 * dry + (grain - 0.5) * 0.14));
      // the ground it stands on, and its shadow, to one side
      vec2 g = (vUv - foot.xy) / foot.zw;
      float gr = length(g * vec2(0.86, 0.72)) + (fbm(p * vec2(4.0, 9.0) + 50.0) - 0.5) * 0.7, land = (1.0 - smoothstep(0.9, 1.06, gr)) * (1.0 - m),
        gdry = smoothstep(0.78, 0.95, gr) * (1.0 - smoothstep(0.95, 1.05, gr)), shade = (1.0 - smoothstep(0.72, 0.84, length((g - vec2(0.3, -0.12)) * vec2(1.0, 1.15)) + (fbm(p * 9.0 + 20.0) - 0.5) * 0.3)) * (1.0 - m);
      wash = mix(wash, earth, land * (0.34 + 0.4 * pool + 0.25 * gdry + (grain - 0.5) * 0.16) * smoothstep(0.24, 0.4, fbm(p * vec2(5.0, 16.0) + 77.0)));
      wash = mix(wash, earth * vec3(0.55, 0.52, 0.72), shade * (0.42 + 0.3 * pool));
      // a view runs out before the paper does, the wash sooner than the lines
      vec2 rim = min(vUv, 1.0 - vUv) * vec2(asp, 1.0) * k;
      float r0 = min(rim.x, rim.y) + (fbm(p * 6.0 + 33.0) - 0.5) * 0.13;
      wash = mix(paper, wash, mix(1.0, smoothstep(0.05, 0.075, r0), view));
      ink *= mix(1.0, smoothstep(0.03, 0.06, r0 + (n2(p * 40.0) - 0.5) * 0.03), view);
      gl_FragColor = vec4(wash, ink); }`;
let T = null;
function tools() {
  if (T) return T;
  const opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat },
    main = new THREE.WebGLRenderTarget(W, H, Object.assign({ samples: 4 }, opt)),
    out = new THREE.WebGLRenderTarget(W, H, opt);
  main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
  const mat = new THREE.ShaderMaterial({
      uniforms: { src: { value: main.texture }, dep: { value: main.depthTexture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, nf: { value: new THREE.Vector2() }, seed: { value: 0 }, sky: { value: new THREE.Color() }, inside: { value: 0 }, soft: { value: 1 }, asp: { value: W / H }, k: { value: 1 }, view: { value: 0 }, fine: { value: 1 }, foot: { value: new THREE.Vector4() }, earth: { value: new THREE.Color() } },
      vertexShader: VERT,
      fragmentShader: FRAG,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    }),
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat),
    q = new THREE.Scene();
  quad.frustumCulled = false;
  q.add(quad);
  return (T = { main, out, mat, q, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), eye: new THREE.PerspectiveCamera(28, W / H, 0.1, 2000) });
} // prettier-ignore
// the ground of a page, by its land
const EARTH = {
  temperate: [0.66, 0.74, 0.44],
  wet: [0.52, 0.68, 0.48],
  hot: [0.9, 0.74, 0.46],
  steppe: [0.84, 0.76, 0.46],
  cold: [0.74, 0.82, 0.92],
  ashen: [0.66, 0.62, 0.62],
  floor: [0.72, 0.62, 0.54],
};
// and the sky of an hour
const skyAt = (hour) =>
  hour < 5 || hour > 21 ? [0.47, 0.54, 0.74] : hour < 8 ? [0.98, 0.8, 0.68] : hour > 18 ? [0.97, 0.7, 0.55] : [0.56, 0.76, 0.88];
const hash = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
// The model alone, on nothing, in the light of a clear morning: then the pass. Everything of the scene that is changed is put back, or is set anew by the next frame.
function picture(page, m) {
  const t = tools(),
    hidden = [],
    box = new THREE.Box3(),
    bg = scene.background,
    old = { target: renderer.getRenderTarget(), auto: renderer.autoClear, x: P.x, y: P.y, z: P.z, alpha: renderer.getClearAlpha(), sh: renderer.shadowMap.autoUpdate };
  for (const c of scene.children) if (!c.isLight && c !== sun.target && c.visible) (c.visible = false), hidden.push(c);
  scene.add(m.group);
  m.group.updateMatrixWorld(true);
  m.group.traverse((o) => {
    if (o.isMesh) o.receiveShadow = false;
    if ((o.isMesh && !o.userData.outline) || o.isInstancedMesh) box.expandByObject(o);
  });
  const mid = box.getCenter(new THREE.Vector3()),
    s = box.getSize(new THREE.Vector3()),
    wide = Math.abs(Math.cos(m.yaw)) * s.x + Math.abs(Math.sin(m.yaw)) * s.z,
    k = Math.tan((t.eye.fov * Math.PI) / 360),
    d = Math.max(s.y / 2 / k / 0.8, wide / 2 / k / t.eye.aspect / 0.82) + (Math.abs(Math.sin(m.yaw)) * s.x + Math.abs(Math.cos(m.yaw)) * s.z) * 0.42;
  t.eye.near = Math.max(0.05, d * 0.12);
  t.eye.far = d * 3 + 50;
  t.eye.position.set(mid.x + Math.sin(m.yaw) * Math.cos(m.pitch) * d, mid.y + Math.sin(m.pitch) * d, mid.z + Math.cos(m.yaw) * Math.cos(m.pitch) * d);
  t.eye.lookAt(mid.x, mid.y - s.y * 0.02, mid.z);
  t.eye.updateProjectionMatrix();
  t.eye.updateMatrixWorld();
  Object.assign(P, { x: t.eye.position.x, y: t.eye.position.y, z: t.eye.position.z });
  scene.background = null;
  scene.fog.near = 1e5;
  scene.fog.far = 2e5;
  if (m.room) lightRoom(1);
  else lightOutdoors(10, 1, 0, false, false, null);
  sun.position.set(t.eye.position.x - mid.x - d * 0.8, d * 1.1, t.eye.position.z - mid.z + d * 0.2);
  setCel(null, sun.position);
  setBands(3, 0.2);
  setOutline(null, H);
  setNight(0);
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearAlpha(0);
  renderer.autoClear = true;
  renderer.setRenderTarget(t.main);
  renderer.render(scene, t.eye);
  const U = t.mat.uniforms,
    hour = ((((page.time + 360) % 1440) + 1440) % 1440) / 60;
  U.nf.value.set(t.eye.near, t.eye.far);
  U.seed.value = (hash(page.what) % 97) / 9.7;
  U.sky.value.set(...skyAt(hour));
  U.inside.value = page.kind === 'd' ? 1 : 0;
  U.soft.value = page.kind === 'p' ? 0 : 1;
  // where its foot is on the page: the corners of its floor
  let fx0 = 9, fx1 = -9, fy0 = 9, fy1 = -9;
  for (const x of [box.min.x, box.max.x]) for (const z of [box.min.z, box.max.z]) {
    const v = new THREE.Vector3(x, Math.max(box.min.y, Math.min(0, box.max.y)), z).project(t.eye);
    (fx0 = Math.min(fx0, v.x / 2 + 0.5)), (fx1 = Math.max(fx1, v.x / 2 + 0.5)), (fy0 = Math.min(fy0, v.y / 2 + 0.5)), (fy1 = Math.max(fy1, v.y / 2 + 0.5));
  }
  U.foot.value.set((fx0 + fx1) / 2, (fy0 + fy1) / 2, Math.max(0.12, ((fx1 - fx0) / 2) * 1.12), Math.max(0.035, ((fy1 - fy0) / 2) * 1.25));
  U.earth.value.set(...(EARTH[m.land] || EARTH.temperate));
  renderer.setRenderTarget(t.out);
  renderer.render(t.q, t.cam);
  const raw = new Uint8Array(W * H * 4);
  renderer.readRenderTargetPixels(t.out, 0, 0, W, H, raw);
  // back as it was
  scene.remove(m.group);
  for (const c of hidden) c.visible = true;
  scene.background = bg;
  renderer.setRenderTarget(old.target);
  renderer.autoClear = old.auto;
  renderer.setClearAlpha(old.alpha);
  renderer.shadowMap.autoUpdate = old.sh;
  Object.assign(P, { x: old.x, y: old.y, z: old.z });
  return raw;
} // prettier-ignore
/* The view as it stands, in ink and wash (picture.js): the whole scene is the thing drawn, and the sky is what is behind it. */
function inkView(asp) {
  const t = tools(),
    w = Math.round(asp > 1 ? 1500 : 1500 * asp),
    h = Math.round(w / asp),
    main = t.main.clone(),
    out = t.out.clone(),
    U = t.mat.uniforms,
    old = { src: U.src.value, dep: U.dep.value, target: renderer.getRenderTarget(), auto: renderer.autoClear, alpha: renderer.getClearAlpha(), sh: renderer.shadowMap.autoUpdate, bg: scene.background },
    grey = V.pose && V.pose.sky ? V.pose.sky !== 'clear' : V.S.weather.storm,
    hour = ((((V.pose ? V.pose.time : V.S.time) + 360) / 60) % 24 + 24) % 24;
  main.setSize(w, h);
  out.setSize(w, h);
  main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  scene.background = null;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearAlpha(0);
  renderer.autoClear = true;
  renderer.setRenderTarget(main);
  renderer.render(scene, camera);
  Object.assign(U.src, { value: main.texture });
  Object.assign(U.dep, { value: main.depthTexture });
  U.px.value.set(1 / w, 1 / h);
  U.nf.value.set(camera.near, camera.far);
  U.seed.value = (V.S.time % 97) / 9.7;
  U.sky.value.set(...(grey ? [0.66, 0.67, 0.72] : skyAt(hour)));
  Object.assign(U.inside, { value: 0 });
  U.foot.value.set(9, 9, 0.01, 0.01);
  U.asp.value = asp;
  U.k.value = Math.max(1, 1.5 / Math.max(asp, 0.75));
  U.fine.value = 1.15;
  U.view.value = 1;
  U.soft.value = 0.55;
  renderer.setRenderTarget(out);
  renderer.render(t.q, t.cam);
  const raw = new Uint8Array(w * h * 4),
    c = el('canvas');
  renderer.readRenderTargetPixels(out, 0, 0, w, h, raw);
  c.width = w;
  c.height = h;
  const x2 = c.getContext('2d'),
    D = x2.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((h - 1 - y) * w + x) * 4,
        o = (y * w + x) * 4,
        a = raw[i + 3] / 255;
      D.data[o] = raw[i] + (46 - raw[i]) * a;
      D.data[o + 1] = raw[i + 1] + (38 - raw[i + 1]) * a;
      D.data[o + 2] = raw[i + 2] + (52 - raw[i + 2]) * a;
      D.data[o + 3] = 255;
    }
  x2.putImageData(D, 0, 0);
  scene.background = old.bg;
  renderer.setRenderTarget(old.target);
  renderer.autoClear = old.auto;
  renderer.setClearAlpha(old.alpha);
  renderer.shadowMap.autoUpdate = old.sh;
  U.src.value = old.src;
  U.dep.value = old.dep;
  U.px.value.set(1 / W, 1 / H);
  U.asp.value = W / H;
  U.k.value = U.fine.value = 1;
  U.view.value = 0;
  main.depthTexture.dispose();
  main.dispose();
  out.dispose();
  return c;
} // prettier-ignore
// Two sheets: the wash, on its paper, and the ink over it; and the strokes that say it stands on the ground.
function sheets(page, raw) {
  const make = () => {
      const c = el('canvas');
      c.width = W;
      c.height = H;
      return c;
    },
    wash = make(),
    ink = make(),
    a = wash.getContext('2d'),
    b = ink.getContext('2d'),
    A = a.createImageData(W, H),
    B = b.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = ((H - 1 - y) * W + x) * 4,
        o = (y * W + x) * 4,
        // the picture runs out before the paper does
        rim = Math.min(1, Math.min(x, y, W - x, H - y) / 26);
      A.data[o] = 250 + (raw[i] - 250) * rim;
      A.data[o + 1] = 245 + (raw[i + 1] - 245) * rim;
      A.data[o + 2] = 232 + (raw[i + 2] - 232) * rim;
      A.data[o + 3] = 255;
      B.data[o] = 46;
      B.data[o + 1] = 38;
      B.data[o + 2] = 52;
      B.data[o + 3] = raw[i + 3] * rim;
    }
  a.putImageData(A, 0, 0);
  b.putImageData(B, 0, 0);
  return { wash, ink };
}
// Draw a page over the next frames, a little in each, and give its sheets to `then`.
function draw(page, then) {
  if (drawn.has(page.what)) return then(drawn.get(page.what));
  const it = modelOf(page),
    S = V.S;
  let m = null;
  const step = () => {
    if (V.S !== S || page !== turned) return; // (turned over before it was done)
    const t0 = performance.now();
    try {
      while (performance.now() - t0 < 9) {
        const q = it.next();
        if (q.done) {
          m = q.value;
          if (!m) return then(null);
          return requestAnimationFrame(() => {
            const p = sheets(page, picture(page, m));
            dispose(m.group);
            drawn.set(page.what, p);
            if (drawn.size > KEEP) drawn.delete(drawn.keys().next().value);
            then(p);
          });
        }
      }
    } catch (e) {
      console.error(e);
      return then(null);
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
let turned = null,
  world = null;

/* ---------- the book ---------- */
function openSketches(n, tabs) {
  const S = V.S,
    pages = R.bookOf(S),
    B = R.C.sketchbook;
  if (world !== S.seed) drawn.clear(), (world = S.seed);
  if (!pages.length) return show(B.name, [tabs, el('p', { text: B.empty })]);
  at = Math.max(0, Math.min(pages.length - 1, n === undefined ? pages.length - 1 : n));
  const page = (turned = pages[at]),
    leaf = el('div', { cls: 'leaf' }),
    go = (k, text) => {
      const b = btn(text, () => openSketches(at + k, tabs));
      if (!pages[at + k]) b.disabled = true;
      return b;
    };
  draw(page, (p) => {
    if (turned !== page || !p) return;
    leaf.append(p.wash, p.ink);
    if (calm()) return leaf.classList.add('done');
    p.wash.getBoundingClientRect(); // (so that it is seen to come)
    leaf.classList.add('done');
  });
  show(B.name, [
    tabs,
    leaf,
    el('h3', { cls: 'leaf-name', text: page.name.charAt(0).toUpperCase() + page.name.slice(1) }),
    el('p', { cls: 'note', text: page.where }),
    el('p', { text: page.line }),
    el('div', { cls: 'row foot' }, [go(-1, 'Page before'), go(1, 'Next page')]),
    pages.length > 2
      ? el('details', null, [
          el('summary', { text: 'All that is in it' }),
          el(
            'div',
            { cls: 'row' },
            pages.map((q, i) => btn(q.name, () => openSketches(i, tabs), 'small' + (i === at ? ' sel' : ''))),
          ),
        ])
      : null,
  ]);
}
const startSketches = (open) => (show = open);
export { inkView, openSketches, startSketches };
