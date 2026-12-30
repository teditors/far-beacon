/* The small things that fly about, as drawn shapes (commission 16): breath in the cold, steam off a dish, dust under a broom or a foot, sparks from the anvil, drops and rings
   where something treads in water, and specks of dust where the sun falls into a room. Never a blur: each has an edge, two tones, and goes by tearing or shrinking.

   All of them are one mesh of little cards. Whoever sends one up writes it into the next place in the ring, once; the shader does the rest (where it is, how large, how
   worn), so a frame in which nothing is sent up costs the processor nothing, and one with nothing in the air is not drawn at all.
     send(kind, x, y, z, vx, vy, vz, { life, size, c })     one of them
     moteFrame(dt, t, still)                                every frame: who breathes, treads, hammers and sweeps near you (from actors.js's list)
     steams(mesh, y)                                        a thing that steams for as long as it is in the scene
     (and in a house, dust where the sun comes in: rooms.js leaves the places with the room) */
import * as THREE from 'three';
import { P, R, V, toTile } from './ctx.js';
import { LOOK_SWITCHES, Q, lookOn } from './quality.js';
import { scene } from './scene.js';
import { NIGHT } from './houseparts.js';
import { ACTORS } from './actors.js';
import { underfoot } from './underfoot.js';

LOOK_SWITCHES.push(['motes', 'Breath, steam, sparks, dust and splashes']);

const PUFF = 0, // breath, steam, dust
  SPARK = 1,
  DROP = 2,
  RING = 3,
  SPECK = 4; // dust in the sun
const DUST = { sand: 0xd8b888, snow: 0xf2f6fc, stone: 0xb8b0a4, wood: 0xc0a888, tile: 0xcdbfae, plates: 0xb0b4bc };
let mesh = null,
  next = 0,
  most = 0,
  over = 0, // when the last of them will be gone
  now = 0;
const tint = new THREE.Color();
function make(n) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [k, w] of [['at', 4], ['go', 4], ['is', 4], ['c', 3]]) // prettier-ignore
    g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * w), w).setUsage(THREE.DynamicDrawUsage));
  g.attributes.at.array.fill(-1e6);
  g.instanceCount = n;
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, light: { value: new THREE.Color(1, 1, 1) } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      // at: where from, and when; go: how fast, and how long it lasts; is: kind, size, its own number
      vertexShader: `attribute vec4 at, go, is; attribute vec3 c; uniform float t; varying vec2 v; varying vec3 vC; varying float k, age, r;
void main() {
  float s = t - at.w;
  age = s / go.w; k = is.x; r = is.z; v = position.xy; vC = c;
  if (age < 0.0 || age >= 1.0) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  float drag = k < 0.5 ? 1.6 : 0.0, fall = k < 0.5 || k > 2.5 ? 0.0 : k < 1.5 ? 5.5 : 9.0;
  vec3 p = at.xyz + go.xyz * (drag > 0.0 ? (1.0 - exp(-drag * s)) / drag : s);
  p.y -= 0.5 * fall * s * s;
  if (k < 0.5) p.y += 0.05 * s;
  if (k > 3.5) p += 0.05 * vec3(sin(s * 0.7 + r * 40.0), sin(s * 0.5 + r * 70.0), cos(s * 0.6 + r * 20.0));
  float w = is.y;
  if (k < 0.5) w *= 0.45 + 0.85 * sqrt(age);
  else if (k < 2.5) w *= 1.0 - 0.75 * age * age;
  else if (k < 3.5) w *= 0.2 + 0.8 * sqrt(age);
  vec4 q = viewMatrix * vec4(p, 1.0);
  if (k > 0.5 && k < 2.5) { // drawn out along the way it flies
    vec2 f = (viewMatrix * vec4(go.xyz - vec3(0.0, fall * s, 0.0), 0.0)).xy;
    float l = length(f); f = l > 0.001 ? f / l : vec2(0.0, 1.0);
    q.xy += (f * position.y * (1.0 + min(l, 4.0) * (k < 1.5 ? 0.9 : 0.35)) + vec2(f.y, -f.x) * position.x) * w;
  } else if (k > 2.5 && k < 3.5) q = viewMatrix * vec4(p + vec3(position.x, 0.0, position.y) * w, 1.0);
  else q.xy += position.xy * w;
  gl_Position = projectionMatrix * q;
}`,
      fragmentShader: `uniform vec3 light; varying vec2 v; varying vec3 vC; varying float k, age, r;
float cut(float e, float x) { float w = fwidth(x) * 0.8 + 1e-4; return smoothstep(e - w, e + w, x); }
void main() {
  float d = length(v), m; vec3 c = vC * light;
  if (k < 0.5) { // three or four heaps, lit from above, worn through from below
    float a = atan(v.y, v.x) + r * 6.28, e = 0.64 + 0.16 * abs(sin(a * 2.0 + r * 9.0)) + 0.09 * sin(a * 5.0 - r * 20.0);
    float worn = sin(v.x * 4.0 + r * 30.0) * sin(v.y * 4.6 + r * 50.0 + age * 2.0) * 0.5 + 0.5;
    m = (1.0 - cut(e, d)) * cut(age * 1.25 - 0.2, worn + 0.12) * 0.62 * smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.75, 1.0, age));
    c *= mix(0.84, 1.0, cut(-0.05, v.y + 0.25 * v.x + 0.12 * sin(a * 3.0)));
  } else if (k < 1.5) { m = 1.0 - cut(0.8, d); c = mix(vec3(1.0, 0.93, 0.6), vec3(1.0, 0.38, 0.08), smoothstep(0.1, 0.8, age + d * 0.3)); }
  else if (k < 2.5) { m = (1.0 - cut(0.8, d)) * 0.85; c = mix(c, vec3(1.0) * light, cut(0.1, v.y)); }
  else if (k < 3.5) { m = (1.0 - cut(0.12 * (1.0 - age) + 0.02, abs(d - 0.84))) * (1.0 - age) * 0.8; }
  else { m = (1.0 - cut(0.7, d)) * sin(age * 3.14159) * 0.55; c = vC; }
  if (m < 0.012) discard;
  gl_FragColor = vec4(c, m);
}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 4;
  m.visible = false;
  m.name = 'motes';
  return m;
}
function send(kind, x, y, z, vx, vy, vz, o) {
  if (!mesh) return;
  const i = next,
    { at, go, is, c } = mesh.geometry.attributes,
    { life, size } = o;
  next = (next + 1) % most;
  at.setXYZW(i, x, y, z, now + (o.wait || 0));
  go.setXYZW(i, vx, vy, vz, life);
  is.setXYZW(i, kind, size, Math.random(), 0);
  tint.setHex(o.c === undefined ? 0xffffff : o.c);
  c.setXYZ(i, tint.r, tint.g, tint.b);
  for (const a of [at, go, is, c]) a.addUpdateRange(i * a.itemSize, a.itemSize), (a.needsUpdate = true);
  over = Math.max(over, now + (o.wait || 0) + life);
}
const some = (a) => (Math.random() - 0.5) * 2 * a;

/* ---------- what sends them up ---------- */
// a breath, from a mouth at x, y, z that looks along yaw
function breath(x, y, z, yaw, big) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  for (let i = 0; i < 2; i++)
    send(PUFF, x, y, z, s * (0.5 - i * 0.14) + some(0.04), 0.1 + i * 0.05, c * (0.5 - i * 0.14) + some(0.04), { life: 1.5 + i * 0.35, size: (0.1 + i * 0.035) * big, c: 0xf4f8ff, wait: i * 0.16 }); // prettier-ignore
}
// how far before and above its feet an animal's nose is
const MUZZLE = { hound: [0.95, 1.05], fox: [0.55, 0.5], grazer: [0.85, 1.35], boar: [0.95, 0.55], brute: [1.0, 2.3], dog: [0.95, 1.05], goat: [0.85, 1.35], sheep: [0.75, 0.75] }; // prettier-ignore
function snort(a, big) {
  const m = MUZZLE[a.mesh.userData.actor.kind],
    k = a.mesh.scale.y,
    p = a.g.position;
  breath(p.x + Math.sin(a.yaw) * m[0] * k, p.y + m[1] * k, p.z + Math.cos(a.yaw) * m[0] * k, a.yaw, big);
}
// where a foot comes down on `on`; n: how much of it
function tread(on, x, y, z, n) {
  if (on === 'water') {
    send(RING, x, y + 0.02, z, 0, 0, 0, { life: 1.1, size: 0.5 * n, c: 0xe4f2fa });
    for (let i = 0; i < 4 * n; i++) send(DROP, x + some(0.1), y + 0.03, z + some(0.1), some(0.9), 1.2 + Math.random() * 1.1, some(0.9), { life: 0.42, size: 0.016 + Math.random() * 0.012, c: 0xb8dcec }); // prettier-ignore
  } else if (on === 'sand' || on === 'snow')
    for (let i = 0; i < 2; i++) send(PUFF, x + some(0.08), y + 0.05, z + some(0.08), some(0.25), 0.16, some(0.25), { life: 0.8 + Math.random() * 0.4, size: 0.11 * n, c: DUST[on] }); // prettier-ignore
}
function sparks(x, y, z, yaw) {
  for (let i = 0; i < 9; i++) {
    const a = yaw + some(1.5),
      f = 0.6 + Math.random() * 1.5;
    send(SPARK, x, y, z, Math.sin(a) * f, 0.7 + Math.random() * 1.7, Math.cos(a) * f, { life: 0.35 + Math.random() * 0.4, size: 0.0085 + Math.random() * 0.006 }); // prettier-ignore
  }
}
const STEAM = [];
const steams = (obj, y) => (Q.lite || STEAM.push({ obj, y, next: 0 }), obj);
// (rooms.js leaves with each house where the sun comes into it: [x, y, z at the window, x, z on the floor], in the house's own frame)
let SUNNY = null,
  looked = 0;
const sunIn = () => {
  SUNNY = null;
  scene.traverse((o) => {
    if (!o.userData.sunSpots || !o.visible) return;
    o.updateWorldMatrix(true, false);
    const M = o.matrixWorld;
    SUNNY = {
      group: o,
      next: 0,
      spots: o.userData.sunSpots.map((q) => [
        new THREE.Vector3(q[0], q[1], q[2]).applyMatrix4(M),
        new THREE.Vector3(q[3], 0.1, q[4]).applyMatrix4(M),
      ]),
    };
  });
};
const inScene = (o) => {
  while (o.parent) o = o.parent;
  return o === scene;
};

/* ---------- every frame ---------- */
const at = new THREE.Vector3();
let trod = 0,
  mine = 0;
const cold = (S, rec) => {
  if (rec.kind === 'house' || R.levelLook(S)) return false;
  const b = R.biomeOf(S),
    climate = (b.parts && b.parts.climate) || { salt: 'hot', taiga: 'cold', moor: 'wet' }[b.id] || 'temperate',
    h = R.clockHour(S.time);
  return climate === 'cold' || (['steppe', 'temperate'].includes(climate) && (h < 7 || h >= 23));
};
function moteFrame(dt, t, still) {
  const S = V.S,
    n = still || Q.lite || !lookOn('motes') ? 0 : Q.outline >= 2 ? 240 : 90;
  now = t;
  if (n !== most) {
    if (mesh) scene.remove(mesh), mesh.geometry.dispose(), mesh.material.dispose();
    mesh = n ? make(n) : null;
    if (mesh) scene.add(mesh);
    (most = n), (next = 0), (over = 0);
  }
  if (!mesh || !S) return;
  if (mesh.parent !== scene) scene.add(mesh);
  const rec = R.areaRec(S),
    inside = rec.kind === 'house',
    look = R.levelLook(S),
    chill = cold(S, rec),
    T = V.terrain,
    wetAt = (x, z) => !inside && !look && T && T.water && T.water.mask(x, z) > 0.4;
  let budget = 14; // (never many begun in one frame)
  for (const a of ACTORS) {
    const g = a.g,
      dx = g.position.x - P.x,
      dz = g.position.z - P.z,
      far = Math.hypot(dx, dz);
    if (far > 16 || budget <= 0) continue;
    const actor = a.mesh.userData.actor || {},
      person = actor.kind === 'person',
      s = Math.sin(a.yaw),
      c = Math.cos(a.yaw),
      tall = a.mesh.scale.y;
    // the blow falls; the broom moves the dust
    if (a.life && a.life.hit && far < 14) {
      const hot = a.craft === 'smith';
      if (a.poseName === 'hammer' && hot) sparks(g.position.x + s * 0.52, g.position.y + 0.86, g.position.z + c * 0.52, a.yaw);
      else if (a.poseName === 'hammer' || a.poseName === 'dig') {
        const y = a.poseName === 'dig' ? 0.06 : 0.75;
        for (let i = 0; i < 2; i++) send(PUFF, g.position.x + s * 0.55, g.position.y + y, g.position.z + c * 0.55, some(0.3), 0.2, some(0.3), { life: 0.7, size: 0.08, c: 0xc8b8a0 }); // prettier-ignore
      }
      budget -= 9;
      a.life.hit = false;
    }
    if (a.poseName === 'brush' && far < 11 && (a.dusty = (a.dusty || 0) + dt) > 0.75) {
      a.dusty = Math.random() * 0.2;
      send(PUFF, g.position.x + s * 0.7 + some(0.15), g.position.y + 0.06, g.position.z + c * 0.7 + some(0.15), s * 0.4 + some(0.2), 0.12, c * 0.4 + some(0.2), { life: 1.1, size: 0.12, c: 0xcbb898 }); // prettier-ignore
      budget--;
    }
    // breath, out of the nose or the mouth
    if (chill && far < 10 && !a.fight && (a.puff = (a.puff === undefined ? Math.random() * 3 : a.puff) - dt) < 0) {
      a.puff = 2.6 + Math.random() * 1.6;
      const lies = a.pose && a.pose.lie;
      if (person && !lies) breath(g.position.x + s * 0.17, g.position.y + 1.52 * tall, g.position.z + c * 0.17, a.yaw, 1);
      else if (MUZZLE[actor.kind] && !(a.stance && a.stance.rest)) snort(a, 0.8);
      budget -= 2;
    }
    // one that means it blows, whatever the weather
    if (a.stance && a.stance.snort && far < 12 && MUZZLE[actor.kind] && (a.blew = (a.blew || 0.5) - dt) < 0) {
      a.blew = 1.5 + Math.random();
      snort(a, 1.1);
      budget -= 2;
    }
    // feet
    if (a.going && far < 13) {
      const k = Math.floor(a.phase / Math.PI);
      if (k !== a.trod) {
        a.trod = k;
        const wet = wetAt(g.position.x, g.position.z),
          on = wet ? 'water' : inside || look ? '' : underfoot(S, look, toTile(g.position.x), toTile(g.position.z));
        if (on === 'water' || on === 'sand' || on === 'snow') tread(on, g.position.x, wet ? T.water.level(g.position.x, g.position.z) : g.position.y, g.position.z, 0.8), budget-- ; // prettier-ignore
      }
    }
  }
  // your own: a breath under your eyes, and the water about your legs
  if (chill && (mine -= dt) < 0) {
    mine = 3.6 + Math.random();
    breath(P.x - Math.sin(P.yaw) * 0.6, P.y - 0.24, P.z - Math.cos(P.yaw) * 0.6, P.yaw + Math.PI, 0.75);
  }
  if (P.walked - trod > 0.85 || P.walked < trod) {
    trod = P.walked;
    const x = P.x - Math.sin(P.yaw) * 0.7,
      z = P.z - Math.cos(P.yaw) * 0.7;
    if (wetAt(x, z)) tread('water', x, T.water.level(x, z), z, 1.3);
  }
  for (let i = STEAM.length - 1; i >= 0; i--) {
    const q = STEAM[i];
    if (t < q.next) continue;
    q.next = t + 0.5 + Math.random() * 0.4;
    if (!inScene(q.obj)) {
      STEAM.splice(i, 1);
      continue;
    }
    q.obj.getWorldPosition(at);
    if (Math.hypot(at.x - P.x, at.z - P.z) > 12) continue;
    send(PUFF, at.x + some(0.07), at.y + q.y, at.z + some(0.07), some(0.03), 0.2 + Math.random() * 0.08, some(0.03), { life: 1.8, size: 0.095, c: 0xf6f2ea }); // prettier-ignore
  }
  // dust in the sun, from the window down to the light on the floor
  if (inside && t > looked && !(SUNNY && inScene(SUNNY.group))) (looked = t + 1.5), sunIn();
  if (SUNNY && inside && t > SUNNY.next && NIGHT.value < 0.3) {
    SUNNY.next = t + 0.22;
    const near = SUNNY.spots.filter((q) => Math.hypot(q[1].x - P.x, q[1].z - P.z) < 7);
    if (near.length) {
      const [from, to] = near[Math.floor(Math.random() * near.length)];
      at.lerpVectors(from, to, 0.1 + 0.85 * Math.random());
      send(SPECK, at.x + some(0.32), at.y + some(0.3), at.z + some(0.32), some(0.02), 0.012, some(0.02), { life: 6, size: 0.004 + Math.random() * 0.004, c: 0xffe9b8 }); // prettier-ignore
    }
  }
  mesh.visible = now < over;
  mesh.material.uniforms.t.value = now;
  const l = inside ? 0.92 : 0.3 + 0.7 * (1 - NIGHT.value);
  mesh.material.uniforms.light.value.setRGB(l, l * 0.985, inside ? l * 0.93 : Math.min(1, l * 1.06));
}
export { moteFrame, send, steams, tread, PUFF, SPARK };
