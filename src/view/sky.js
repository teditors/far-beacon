/* Light and weather, behind the quality setting (quality.js): a sky that darkens toward the top with a sun and a moon
   in it, and rain, snow, hail, dust, ash or falling stars while a storm blows. Each is one mesh, updated each frame
   from numbers the frame already has; Fallback has the sky alone, in a plainer shader. */
import { feline } from './themeflag.js';
import { sunWhiskers } from './catworld.js';
import { P, R, V, mulberry } from './ctx.js';
import { Q } from './quality.js';
import { camera, scene } from './scene.js';
import { NOW } from './mood.js';
import { hideSkyline, updateSkyline } from './skyline.js';

const SKY_R = 1800;
let dome = null,
  whisk = null,
  fall = null,
  fallKind = '',
  fallN = 0;
/* The dome: one shader draws the whole sky in clean steps, a few bands from the horizon (exactly the fog's colour, so the
   land fades into it) up to the zenith, wider and warmer round the sun; the sun as a disc in two rings of light; the
   moon with its seas, in its own soft ring; and stars at night. */
const DU = {
  cH: { value: new THREE.Color() }, // the horizon
  cM: { value: new THREE.Color() }, // the band between
  cZ: { value: new THREE.Color() }, // the zenith
  cG: { value: new THREE.Color() }, // the glow about the sun
  sunD: { value: new THREE.Vector3() },
  moonD: { value: new THREE.Vector3() },
  k: { value: new THREE.Vector4() }, // glow, sun, moon, stars
};
/* Fallback's dome: rows of corners where the bands begin and end, each corner with its colour, so a pixel has only the
   sun and the moon to look for. */
function plainDome() {
  const rows = [-0.4, 0];
  for (let w = 0; w < 9; w++) rows.push((w + 0.3) / 9, (w + 0.7) / 9);
  rows.push(1);
  const pos = [],
    idx = [],
    N = 32;
  rows.forEach((v, r) => {
    const y = v < 0 ? v : v * v,
      q = Math.sqrt(Math.max(0, 1 - y * y));
    for (let c = 0; c <= N; c++) {
      const a = (c / N) * Math.PI * 2;
      pos.push(Math.sin(a) * q * SKY_R, y * SKY_R, Math.cos(a) * q * SKY_R);
      const i = r * (N + 1) + c;
      if (r && c < N) idx.push(i, i + 1, i - N - 1, i + 1, i - N, i - N - 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: DU,
      defines: { LITE: '' },
      side: THREE.DoubleSide,
      depthWrite: false,
      vertexShader: `varying vec3 vD; varying vec3 vC; uniform vec3 cH; uniform vec3 cM; uniform vec3 cZ;
void main() {
  vD = position; float v = floor(sqrt(max(0.0, position.y / ${SKY_R.toFixed(1)})) * 9.0 + 0.5) / 9.0;
  vC = v < 0.4 ? mix(cH, cM, v * 2.5) : mix(cM, cZ, (v - 0.4) * 1.67);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.999999;
}`,
      fragmentShader: `varying vec3 vD; varying vec3 vC; uniform vec3 cG; uniform vec3 sunD; uniform vec3 moonD; uniform vec4 k;
void main() {
  vec3 c = vC; float l = dot(vD, vD);
  if (k.x > 0.0) {
    float s = dot(vD, sunD); s = s > 0.0 ? s * s / l : 0.0;
    c = mix(c, cG, (0.2 * step(0.774, s) + 0.24 * step(0.931, s)) * k.x);
    c = mix(c, vec3(1.0, 0.98, 0.9), step(0.9972, s) * k.y);
  }
  if (k.z > 0.0) { float s = dot(vD, moonD); c = mix(c, vec3(0.92, 0.94, 1.0), step(0.9986 * l, s * s) * step(0.0, s) * k.z); }
  gl_FragColor = vec4(c, 1.0);
}`,
    }),
  );
  m.renderOrder = 70;
  m.frustumCulled = false;
  return m;
}
function makeDome() {
  if (Q.lite) return plainDome();
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(SKY_R, 32, 16),
    new THREE.ShaderMaterial({
      uniforms: DU,
      defines: {},
      side: THREE.BackSide,
      depthWrite: false,
      extensions: { derivatives: true },
      vertexShader:
        'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.999999; }', // behind everything
      fragmentShader: `varying vec3 vD;
uniform vec3 cH; uniform vec3 cM; uniform vec3 cZ; uniform vec3 cG; uniform vec3 sunD; uniform vec3 moonD; uniform vec4 k;
float cut(float e, float v) { float w = fwidth(v) * 0.7 + 1e-5; return smoothstep(e - w, e + w, v); }
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main() {
  vec3 d = normalize(vD);
  float up = max(0.0, d.y), s = dot(d, sunD);
  // a height that dips toward the sun and wavers a little, so the bands are drawn, not ruled
  float t = pow(up, 0.6) - k.x * 0.1 * max(0.0, s) * max(0.0, s) + 0.006 * sin(d.x * 9.0 + d.z * 7.0) * up;
  float n = 9.0, f = max(0.0, t) * n, i = floor(f);
  t = (i + smoothstep(0.3, 0.7, f - i)) / n;
  t *= smoothstep(0.0, 0.05, up); // the horizon itself is the fog
  vec3 c = t < 0.4 ? mix(cH, cM, t / 0.4) : mix(cM, cZ, min(1.0, (t - 0.4) / 0.6));
  // light about the sun, in rings
  float ang = acos(clamp(s, -1.0, 1.0));
  float g = 0.2 * (1.0 - smoothstep(0.42, 0.52, ang)) + 0.2 * (1.0 - smoothstep(0.24, 0.29, ang)) + 0.24 * (1.0 - smoothstep(0.115, 0.135, ang));
  c = mix(c, cG, g * k.x);
  c = mix(c, mix(cG, vec3(1.0, 0.98, 0.9), 0.75), (1.0 - cut(0.052, ang)) * k.y);
  // the moon
  float ma = acos(clamp(dot(d, moonD), -1.0, 1.0));
  if (k.z > 0.0 && ma < 0.3) {
    c = mix(c, vec3(0.6, 0.68, 0.9), k.z * (0.1 * (1.0 - smoothstep(0.13, 0.17, ma)) + 0.12 * (1.0 - smoothstep(0.07, 0.085, ma))));
    vec3 a = normalize(cross(moonD, vec3(0.0, 1.0, 0.0))), b = cross(a, moonD);
    vec2 q = vec2(dot(d, a), dot(d, b)) / 0.036;
    float sea = min(min(length((q - vec2(-0.3, 0.25)) * vec2(1.0, 1.3)) - 0.34, length(q - vec2(0.28, -0.22)) - 0.26), min(length(q - vec2(0.3, 0.42)) - 0.17, length(q - vec2(-0.25, -0.45)) - 0.15));
    vec3 mc = mix(vec3(0.74, 0.79, 0.9), vec3(0.96, 0.97, 1.0), cut(0.0, sea));
    c = mix(c, mc, (1.0 - cut(0.036, ma)) * k.z);
  }
  // the stars, each a small round point, some brighter
  if (k.w > 0.0 && d.y > 0.0) {
    vec3 p = d * 62.0, cell = floor(p);
    float h = hash(cell);
    if (h > 0.952) {
      vec3 o = cell + 0.5 + (vec3(hash(cell + 3.0), hash(cell + 7.0), hash(cell + 11.0)) - 0.5) * 0.5;
      float r = length(p - o), size = 0.05 + 0.11 * pow(fract(h * 97.0), 4.0), w = fwidth(r);
      float st = (1.0 - smoothstep(size - w * 0.5, size + w, r)) * min(1.0, size * 1.6 / max(w, 1e-4));
      c = mix(c, mix(vec3(0.75, 0.83, 1.0), vec3(1.0, 0.93, 0.8), fract(h * 31.0)), st * k.w * smoothstep(0.02, 0.25, d.y) * step(0.05, ma));
    }
  }
  gl_FragColor = vec4(c, 1.0);
}`,
    }),
  );
  m.renderOrder = 70; // after all that is solid, so only the sky you can see is drawn
  m.frustumCulled = false;
  return m;
}
const ZENITH_DAY = new THREE.Color(0x4f86cf),
  ZENITH_NIGHT = new THREE.Color(0x060a18),
  GLOW_LOW = new THREE.Color(0xffb070),
  GLOW_HIGH = new THREE.Color(0xfff4dc),
  zen = new THREE.Color(),
  haze = new THREE.Color(),
  sd = new THREE.Vector3();
function paintDome(skyColor, sunPos, day, storm) {
  if (NOW.look) zen.copy(NOW.look.c.zenith);
  else
    zen
      .copy(ZENITH_NIGHT)
      .lerp(ZENITH_DAY, day)
      .lerp(skyColor, storm ? 0.85 : 0.35);
  // the band between: the zenith lightened toward the horizon's brightness, keeping its own hue (a straight mix of a
  // warm horizon and a blue zenith would pass through a muddy green)
  const lz = zen.r * 0.3 + zen.g * 0.59 + zen.b * 0.11,
    lh = skyColor.r * 0.3 + skyColor.g * 0.59 + skyColor.b * 0.11;
  haze.copy(zen).multiplyScalar(Math.min(2.5, (lz * 0.45 + lh * 0.55) / Math.max(0.02, lz)));
  haze.lerp(skyColor, 0.25);
  sd.copy(sunPos).normalize();
  const low = 1 - Math.min(1, Math.max(0, sd.y) * 2.5); // 1 when the sun is on the horizon
  DU.cH.value.copy(skyColor);
  DU.cM.value.copy(haze);
  DU.cZ.value.copy(zen);
  DU.cG.value.copy(GLOW_HIGH).lerp(GLOW_LOW, low);
  DU.sunD.value.copy(sd);
  DU.moonD.value.set(-sd.x, Math.abs(sd.y), -sd.z).normalize();
  DU.k.value.set(
    storm ? 0 : day * (0.7 + 0.5 * low),
    storm ? 0 : Math.max(0, Math.min(1, day * 1.5)),
    storm ? 0 : Math.max(0, 1 - day * 1.7),
    storm ? 0 : Math.max(0, 1 - day * 2.2),
  );
}
// What falls in a storm, from its name.
function kindOf(name) {
  const n = (name || '').toLowerCase();
  if (/snow|blizzard/.test(n)) return 'snow';
  if (/hail/.test(n)) return 'hail';
  if (/dust|sand|gale|wind/.test(n)) return 'dust';
  if (/ash/.test(n)) return 'ash';
  if (/star/.test(n)) return 'stars';
  if (/fog/.test(n)) return '';
  return 'rain';
}
const FALL = {
  rain: { color: 0x9fb4c8, size: 0.12, speed: 26, drift: 1, n: 1 },
  hail: { color: 0xe8eef2, size: 0.2, speed: 18, drift: 1, n: 0.6 },
  snow: { color: 0xffffff, size: 0.22, speed: 2.2, drift: 1.6, n: 1 },
  dust: { color: 0xc9a77a, size: 0.18, speed: 0.6, drift: 9, n: 1 },
  ash: { color: 0x4a4744, size: 0.2, speed: 1.5, drift: 2, n: 0.8 },
  stars: { color: 0xffe9a8, size: 0.6, speed: 40, drift: 4, n: 0.05 },
};
const BOX = 40;
function makeFall(kind) {
  const f = FALL[kind],
    n = Math.max(1, Math.round(Q.weather * f.n)),
    pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * BOX * 2;
    pos[i * 3 + 1] = Math.random() * BOX;
    pos[i * 3 + 2] = (Math.random() - 0.5) * BOX * 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: f.color, size: f.size, transparent: true, opacity: 0.85, depthWrite: false }),
  );
  m.frustumCulled = false;
  fallN = n;
  return m;
}
/* Clouds: heaps of round billows, each drawn once as a picture of its own form (which way each point of it faces, and
   how far it is from the edge), so the shader can light it from where the sun really stands, in clean steps: a lit
   side, a body, a shaded underside. They stand in a ring high round the traveller and drift with the wind, in the air's
   colours. Medium has a dozen and more, High two dozen, Low fewer; Fallback none. */
let clouds = null;
const CU = {
  lit: { value: new THREE.Color() },
  mid: { value: new THREE.Color() },
  low: { value: new THREE.Color() },
  air: { value: new THREE.Color() },
  sun: { value: new THREE.Vector3() }, // toward the sun: across, up, toward the eye
  op: { value: 1 },
};
function cloudTexture(seed) {
  const w = 256,
    h = 128,
    r = mulberry(seed),
    balls = [],
    // billows heaped along a flat base: big ones in the middle, small ones about the edges and on top
    add = (x, y, q) => balls.push([x, y, q]);
  const n = 5 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      hump = Math.sin(Math.PI * t) ** 0.8;
    add(34 + t * 188 + (r() - 0.5) * 12, 40 + hump * 8, 13 + hump * (17 + r() * 13));
  }
  const m = balls.length;
  for (let i = 0; i < 26; i++) {
    const [x, y, q] = balls[Math.floor(r() * m)],
      a = -0.25 + r() * (Math.PI + 0.5);
    add(x + Math.cos(a) * q * 0.86, y + Math.sin(a) * q * 0.86, q * (0.26 + r() * 0.3));
  }
  // the heap as one soft skin: the billows' heights melted together, then which way that skin faces
  const N = w * h,
    ht = new Float32Array(N),
    ed = new Float32Array(N),
    d = new Uint8Array(N * 4),
    base = (x) => 30 + 3 * Math.sin(x * 0.07 + seed) + 1.5 * Math.sin(x * 0.19); // the flat foot
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sum = 0,
        edge = -1e9;
      for (const [bx, by, q] of balls) {
        const dx = x - bx,
          dy = (y - by) * 1.08,
          l2 = dx * dx + dy * dy;
        if (l2 < q * q) sum += Math.pow(q * q - l2, 2);
        edge = Math.max(edge, q - Math.sqrt(l2));
      }
      ht[y * w + x] = Math.pow(sum, 0.25);
      ed[y * w + x] = Math.min(edge, (y - base(x)) * 0.9);
    }
  const at = (x, y) => ht[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))],
    avg = (x, y) => (at(x - 2, y) + at(x + 2, y) + at(x, y - 2) + at(x, y + 2) + 2 * at(x, y)) / 6;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let nx = (avg(x - 3, y) - avg(x + 3, y)) / 6,
        ny = (avg(x, y - 3) - avg(x, y + 3)) / 6;
      const l = Math.hypot(nx, ny, 0.8),
        i = (y * w + x) * 4;
      (nx /= l), (ny /= l);
      d[i] = 128 + nx * 120;
      d[i + 1] = 128 + ny * 120;
      d[i + 2] = Math.max(0, Math.min(255, 128 + ed[y * w + x] * 10));
      d[i + 3] = Math.max(0, Math.min(255, (y - base(x)) * 3)); // height above the foot
    }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
function makeClouds() {
  const g = new THREE.Group(),
    n = (Q.outline || 0) >= 3 ? 26 : (Q.outline || 0) >= 2 ? 18 : 13,
    texes = [7, 19, 41, 77, 103].map(cloudTexture),
    geo = new THREE.PlaneGeometry(1, 0.5);
  const mats = texes.map(
    (map) =>
      new THREE.ShaderMaterial({
        uniforms: Object.assign({ map: { value: map } }, CU),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        extensions: { derivatives: true },
        vertexShader:
          'varying vec2 vUv; varying float vFar; void main() { vUv = uv; vFar = modelMatrix[1][0]; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform sampler2D map; uniform vec3 lit; uniform vec3 mid; uniform vec3 low; uniform vec3 air; uniform vec3 sun; uniform float op; varying vec2 vUv;
float cut(float e, float v) { float w = fwidth(v) * 0.75 + 0.004; return smoothstep(e - w, e + w, v); }
void main() {
  vec4 t = texture2D(map, vUv);
  float a = cut(0.5, t.b);
  if (a < 0.01) discard;
  vec3 n = vec3((t.rg - 0.5) * 2.1, 0.0);
  n.z = sqrt(max(0.0, 1.0 - dot(n.xy, n.xy)));
  float l = dot(n, sun) * 0.8 + t.a * 0.5 - 0.12;
  vec3 c = mix(low, mid, cut(0.1, l));
  c = mix(c, lit, cut(0.52, l));
  c = mix(air, c, 0.55 + 0.45 * smoothstep(0.0, 0.5, t.a)); // sinking into the air toward its foot
  gl_FragColor = vec4(c, a * op);
}`,
      }),
  );
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mats[i % mats.length]),
      a = (i / n) * Math.PI * 2 + (i % 3) * 0.4,
      far = ((i * 37) % 7) / 6,
      w = (300 + ((i * 53) % 5) * 95) * (1 + far * 0.5);
    m.userData.a = a;
    m.userData.d = 950 + far * 650;
    m.userData.h = 190 + ((i * 29) % 6) * 62 - far * 40;
    m.scale.set(i % 2 ? w : -w, w * (0.72 + ((i * 13) % 4) * 0.1), 1);
    m.renderOrder = -8 - far * 0.5;
    m.frustumCulled = true;
    g.add(m);
  }
  scene.add(g);
  return g;
}
const cTint = new THREE.Color(),
  cAir = new THREE.Color(),
  fwd = new THREE.Vector3();
function updateClouds(on, skyColor, sunPos, day, storm, dt) {
  if (on && !clouds) clouds = makeClouds();
  if (!clouds) return;
  clouds.visible = on;
  if (!on) return;
  const t = performance.now() / 1000;
  if (NOW.look) {
    const c = NOW.look.c;
    cTint.copy(c.cloud).lerp(c.sun, 0.25 * day);
    CU.lit.value.copy(cTint).multiplyScalar(storm ? 0.95 : 1);
    CU.mid.value.copy(cTint).lerp(c.shade, 0.32).lerp(c.horizon, 0.15);
    CU.low.value.copy(cTint).lerp(c.shade, 0.72).lerp(c.horizon, 0.12);
  } else {
    CU.lit.value.setRGB(1, 1, 1);
    CU.mid.value.setRGB(0.86, 0.9, 0.96);
    CU.low.value.setRGB(0.68, 0.74, 0.86);
  }
  CU.air.value.copy(DU.cM.value).lerp(skyColor, 0.4);
  CU.op.value = (storm ? 1 : 0.96) * (0.55 + 0.45 * day);
  // the sun as the clouds before the eye see it: across the view, up, and toward us
  camera.getWorldDirection(fwd);
  const day1 = day > 0.02 ? 1 : -1,
    l = Math.hypot(sunPos.x, sunPos.y, sunPos.z),
    hx = -fwd.z,
    hz = fwd.x,
    hl = Math.hypot(hx, hz) || 1;
  CU.sun.value
    .set(
      (day1 * (sunPos.x * hx + sunPos.z * hz)) / hl / l,
      Math.abs(sunPos.y) / l,
      (-day1 * (sunPos.x * fwd.x + sunPos.z * fwd.z)) / l,
    )
    .normalize();
  for (const m of clouds.children) {
    const a = m.userData.a + t * 0.004; // drifting round, slowly
    m.position.set(
      camera.position.x + Math.cos(a) * m.userData.d,
      camera.position.y + m.userData.h,
      camera.position.z + Math.sin(a) * m.userData.d,
    );
    m.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
  }
}
// Called every frame outdoors: sky colour, how far round the sun is (0 dawn to 1 dusk, day 0..1), and the storm.
function updateSky(skyColor, sunPos, day, storm, dt) {
  const on = Q.sky && !R.isDark(V.S);
  updateSkyline(on, scene.fog ? scene.fog.far : 600); // far hills (C6)
  if (on && dome && !!dome.material.defines.LITE !== !!Q.lite) {
    // the quality was changed: another sky
    scene.remove(dome, whisk);
    dome = null;
  }
  if (on && !dome) {
    dome = makeDome();
    whisk = new THREE.Group();
    whisk.userData.cat = sunWhiskers(whisk, 95, 0xfff2c8); // C9: the sun has whiskers in Super Feline Mode
    scene.add(dome, whisk);
  }
  if (dome) {
    dome.visible = on;
    whisk.visible = on && feline() && !storm && day > 0.2;
    if (on) {
      dome.position.copy(camera.position);
      paintDome(skyColor, sunPos, day, storm);
      whisk.position
        .copy(sunPos)
        .normalize()
        .multiplyScalar(SKY_R * 0.95)
        .add(camera.position);
      whisk.lookAt(camera.position);
    }
  }
  updateClouds(on && !Q.lite, skyColor, sunPos, day, storm, dt);
  // what falls in the storm
  const kind = Q.weather > 0 && storm && !R.indoors(V.S) ? kindOf(storm.name) : '';
  if (kind !== fallKind || (fall && fallN !== Math.max(1, Math.round(Q.weather * (FALL[kind] || { n: 1 }).n)))) {
    if (fall) {
      scene.remove(fall);
      fall.geometry.dispose();
      fall.material.dispose();
      fall = null;
    }
    fallKind = kind;
    if (kind) scene.add((fall = makeFall(kind)));
  }
  if (fall) {
    const f = FALL[kind],
      a = fall.geometry.attributes.position,
      p = a.array,
      wind = Math.sin(performance.now() / 3000) * f.drift;
    for (let i = 0; i < p.length; i += 3) {
      p[i + 1] -= f.speed * dt;
      p[i] += wind * dt;
      p[i + 2] += f.drift * 0.3 * dt;
      if (p[i + 1] < 0) p[i + 1] += BOX;
      if (p[i] > BOX) p[i] -= 2 * BOX;
      if (p[i] < -BOX) p[i] += 2 * BOX;
      if (p[i + 2] > BOX) p[i + 2] -= 2 * BOX;
    }
    a.needsUpdate = true;
    fall.position.set(P.x, P.y - BOX * 0.4, P.z);
  }
}
function hideSky() {
  hideSkyline();
  if (dome) dome.visible = whisk.visible = false;
  if (clouds) clouds.visible = false;
  if (fall) fall.visible = false;
}
function showFall() {
  if (fall) fall.visible = true;
}
export { updateSky, hideSky, showFall, kindOf };
