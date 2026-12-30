/* What comes along behind (commission 13, rules/mule.js, rules/companions.js): the mule with its packs, the cart or the
   sledge it pulls, the beast that lives in your stable; and those who live at your home, and the stones of those who died.
   As with company (company.js) the rules only say that they are there. The mule walks in your own footsteps, a little way
   back, so that it is never where you could not have been; the cart in the mule's.

   drawFollowing(group, ground)   with everything else that can change (scene.js buildDynamic)
   followFrame(dt)                each frame, before the actors move */
import * as THREE from 'three';
import { FR, P, R, TS, HALF, V } from './ctx.js';
import { SHIFTS, creatureActor, track } from './actors.js';
import { blob } from './fx.js';
import { P as S3, kit, kitMat } from './kit.js';
import { homesAt } from './homestead.js';
import { nearSpots } from './neighbours.js';
import { cartParts } from './homeyard.js';
import { figure } from './residents.js';
import { graveMesh } from './folk/customs.js';
import { feline } from './themeflag.js';
import { Q } from './quality.js';

const T = { trail: [], mule: null, ride: null, pet: null, px: 0, pz: 0, v: 0, still: 0 };
const KEPT = {};
// A model made once and kept from one drawing of the scene to the next.
function keep(id, make) {
  if (!KEPT[id]) {
    const k = kit();
    make(k);
    KEPT[id] = k.build();
    KEPT[id].dispose = () => {};
    KEPT[id].kept = true;
  }
  return new THREE.Mesh(KEPT[id], kitMat());
}
// A point so many metres back along the way you came.
function back(far) {
  const from = T.hold || P; // hold: a place to be drawn from instead (tools/look.py)
  let x = from.x,
    z = from.z,
    left = far;
  for (let i = T.trail.length - 1; i >= 0; i--) {
    const q = T.trail[i],
      d = Math.hypot(q.x - x, q.z - z);
    if (d >= left && d > 0) return { x: x + ((q.x - x) * left) / d, z: z + ((q.z - z) * left) / d };
    left -= d;
    x = q.x;
    z = q.z;
  }
  return { x, z };
}
const start = () => {
  // nothing behind you yet: they stand where you would have come from, if you came the way you look
  const fx = Math.sin(P.yaw),
    fz = Math.cos(P.yaw);
  T.trail = [9, 7.5, 6, 4.5, 3, 1.5].map((d) => ({ x: P.x + fx * d, z: P.z + fz * d }));
};
function drawFollowing(group, ground) {
  const S = V.S,
    kind = R.areaRec(S).kind;
  T.mule = T.ride = T.pet = null;
  T.ground = ground;
  if (kind === 'house' || R.isLevel(S)) return;
  if (kind === 'region') drawHomeFolk(group), drawStones(group);
  if (S.player.aloft || S.realm) return;
  const m = R.muleOf(S),
    r = R.rideOf(S),
    pet = R.petNow(S),
    last = T.trail[T.trail.length - 1];
  if (!m && !r && !pet) return void (T.trail = []);
  if (!last || (!T.hold && Math.hypot(last.x - P.x, last.z - P.z) > 12)) start();
  const put = (mesh, key, far, shadow, speed) => {
    const g = new THREE.Group(),
      at = back(far);
    g.add(mesh);
    if (!Q.lite) g.add(blob(shadow));
    g.position.set(at.x, ground(at.x, at.z), at.z);
    g.rotation.y = Math.atan2((T.hold || P).x - at.x, (T.hold || P).z - at.z);
    group.add(g);
    return track(g, mesh, { key, near: 30, speed, ground, rise: false });
  };
  if (m) {
    const coat = [0x8a7a6c, 0x6e5a4a, 0xa89684, 0x5c5450][m.name.length % 4];
    T.mule = feline()
      ? creatureActor('hound', 0xffffff, 0x6a4a2a, null, 1, 1)
      : creatureActor('mule', coat, 0x2a1c14, null, 1, r ? 1 : 0);
    T.mule = put(T.mule, 'p:mule', 4.4, 0.9, 2.6);
    T.mule.far = 4.4;
  }
  if (r && r.pulls) {
    const g = new THREE.Group();
    g.add(keep('ride:' + r.q.id, (k) => cartParts(k, r.q.id)));
    T.ride = { g, far: r.q.id === 'sailcart' || !m ? 3 : r.q.id === 'sledge' ? 7 : 6.3 };
    group.add(g);
    place();
  }
  if (pet) T.pet = Object.assign(put(petActor(pet), 'p:pet', 2.2, 0.4, 3), { far: 2.2 });
}
const petActor = (pet) => {
  const b = R.byId(R.C.biomes, V.S.areas[R.homeOf(V.S).area].biome),
    m = creatureActor('fox', b.creature || 0xa8683a, 0xffd070, null, 1, +(String(pet.sp).split('|')[3] || 0));
  m.scale.setScalar(1.1);
  return m;
};
// The cart stands on its two wheels and looks along the way it is going, up hill and down.
function place() {
  const q = T.ride,
    a = back(q.far - 0.9),
    b = back(q.far + 0.9),
    ya = T.ground(a.x, a.z),
    yb = T.ground(b.x, b.z),
    long = Math.hypot(a.x - b.x, a.z - b.z) || 1;
  q.g.position.set((a.x + b.x) / 2, (ya + yb) / 2, (a.z + b.z) / 2);
  q.g.rotation.order = 'YXZ';
  if (long > 0.3) q.g.rotation.set(-Math.atan2(ya - yb, long), Math.atan2(a.x - b.x, a.z - b.z), 0);
}
SHIFTS.push((dx, dz) => {
  for (const q of T.trail) (q.x += dx), (q.z += dz);
  T.px += dx;
  T.pz += dz;
  for (const a of [T.mule, T.pet]) if (a) (a.to.x += dx), (a.to.z += dz);
  if (T.ride) (T.ride.g.position.x += dx), (T.ride.g.position.z += dz);
});
function followFrame(dt) {
  if (!V.S || !(T.mule || T.ride || T.pet)) return;
  if (T.hold) {
    for (const a of [T.mule, T.pet]) if (a) Object.assign(a.to, back(a.far)), Object.assign(a.g.position, back(a.far));
    return;
  }
  const last = T.trail[T.trail.length - 1],
    gone = last ? Math.hypot(P.x - last.x, P.z - last.z) : 99;
  if (gone > 12) start();
  else if (gone > 0.5) {
    T.trail.push({ x: P.x, z: P.z });
    if (T.trail.length > 40) T.trail.shift();
    T.still = 0;
  } else T.still += dt;
  const went = Math.hypot(P.x - T.px, P.z - T.pz);
  T.px = P.x;
  T.pz = P.z;
  if (dt > 0 && went < 5) T.v += (went / dt - T.v) * Math.min(1, dt * 5);
  for (const a of [T.mule, T.pet]) {
    if (!a) continue;
    const g = a.g.position,
      to = back(a.far),
      d = Math.hypot(to.x - g.x, to.z - g.z);
    if (d > 30) g.set(to.x, T.ground(to.x, to.z), to.z);
    if (T.still > 0.4 && d < 2.5)
      (a.to.x = g.x), (a.to.z = g.z); // you have stopped: near enough is near enough
    else {
      a.to.x = to.x;
      a.to.z = to.z;
      a.speed = Math.max(1.2, T.v * 0.95 + d * 1.5);
    }
    const pull = a === T.mule && T.ride && T.ride.g.position; // between the shafts it looks along the way
    a.face = pull ? Math.atan2(g.x - pull.x, g.z - pull.z) : Math.atan2(P.x - g.x, P.z - g.z);
  }
  if (T.ride && T.still < 0.6) place();
}

/* ---------- at home ---------- */
// Where each of those who live with you is about, by the hour: from the house, as in homeyard.js.
const ABOUT = {
  way: [-3.6, 4.6, 'stand'],
  stone: [4.4, 3.4, 'work'],
  beasts: [2.4, 5.6, 'work'],
  water: [-3.2, 3.6, 'carry'],
  mend: [0.9, 4.4, 'work'],
  song: [-1.2, 3.5, 'stand'],
};
function drawHomeFolk(group) {
  const S = V.S,
    hour = R.clock(S).hour;
  for (const at of homesAt(S)) {
    if (!at.lived || Math.hypot(at.x - P.x, at.z - P.z) > (Q.lite ? 35 : 70) || !V.base) continue;
    const c = Math.cos(at.ry),
      s = Math.sin(at.ry),
      stand = (x, z, up, mesh, key, o) => {
        const g = new THREE.Group(),
          wx = at.x + x * c + z * s,
          wz = at.z - x * s + z * c;
        g.add(mesh);
        if (!Q.lite) g.add(blob(0.45));
        g.position.set(wx - FR.x, (up === null ? V.base.height(wx, wz) : V.base.height(at.x, at.z) + up) - FR.y, wz - FR.z);
        g.rotation.y = at.ry + (o.ry || 0);
        group.add(g);
        track(g, mesh, Object.assign({ key, near: 20, speed: 1.4, rise: false }, o));
      };
    // whoever has come to the door (callers.js), and the neighbours by theirs
    const who = at.h === R.homeHere(S) && R.callerOf(S),
      person = (q, pose) => figure({ seed: q.seed, age: 'grown', keeper: null }, { pose }, q.climate);
    if (who) stand(-0.4, 4.1, null, person(who, 'stand'), 'p:caller:' + who.seed, { pose: 'stand', ry: 0.25 });
    if (!Q.lite && hour >= 7 && hour < 20 && !S.weather.storm)
      nearSpots(S, at).forEach((n, i) => {
        const a = n.ry + 0.35; // a step out of their own door
        stand(n.x + Math.sin(a) * 4.2, n.z + Math.cos(a) * 4.2, null, person(n.q, i % 2 ? 'stand' : 'work'), 'p:near:' + n.q.id, { pose: i % 2 ? 'stand' : 'work', ry: a }); // prettier-ignore
      });
    if (at.h.pet && !R.petNow(S)) stand(1.3, 1.2, at.h.parts.roof ? 0.14 : null, petActor(at.h.pet), 'p:pet', { roam: 0.2 });
    if (hour >= 23 || hour < 6) continue; // asleep
    R.folkOf(at.h).forEach((q, i) => {
      const call = R.byId(R.C.company.callings, q.call),
        eve = hour >= 19 || hour < 8 || S.weather.storm,
        [x, z, pose] = eve ? [0.75 - i * 1.7, -0.75, 'warm'] : ABOUT[call.skill];
      stand(x + (eve ? 0 : i * 0.9), z, eve ? 0.14 : null, figure({ seed: q.seed, age: 'grown', keeper: null }, { pose }, q.climate), 'p:home:' + q.id, { pose, ry: eve ? Math.PI : 0.3 }); // prettier-ignore
    });
  }
}
// The stones you piled over somebody; and the one by the gate of the town you helped, once it is over (after.js).
function drawStones(group) {
  const S = V.S,
    by = R.stoneAt(S);
  if (by && by.area === S.area && V.base) {
    const x = (by.x + 0.5) * TS - HALF + 6,
      z = (by.y + 0.5) * TS - HALF - 2,
      m = keep('afterstone', (k) => {
        k.add(S3.box(1.9, 0.5, 1.2), '#7e7a72', { y: 0.05 });
        k.add(S3.box(1.25, 2.3, 0.42), '#a8a296', { y: 1.35, rx: -0.03 });
        k.add(S3.blob(0.62), '#a8a296', { y: 2.45, sz: 0.34, sy: 0.6 });
        for (let i = 0; i < 4; i++) k.add(S3.box(0.85 - (i % 3) * 0.16, 0.05, 0.03), '#5a564e', { y: 1.95 - i * 0.27, z: 0.22 });
        for (let i = 0; i < 5; i++) k.add(S3.blob(0.12), ['#e8d058', '#d8604a', '#f0ece0'][i % 3], { x: -0.5 + i * 0.25, y: 0.36, z: 0.42 }); // prettier-ignore
      });
    m.position.set(x - FR.x, V.base.height(x, z) - FR.y, z - FR.z);
    group.add(m);
  }
  for (const q of S.lost || []) {
    if (q.area !== S.area || !V.base) continue;
    const x = ((q.i % R.W) + 0.5) * TS - HALF + 4,
      z = (Math.floor(q.i / R.W) + 0.5) * TS - HALF - 5,
      // (commission 16) once their own people know, it is a grave as they make them
      own = q.told && graveMesh(q.town, 0),
      m =
        own ||
        keep('cairn', (k) => {
          for (let i = 0; i < 17; i++) {
            const a = i * 2.4,
              r = i < 11 ? 0.55 + (i % 3) * 0.16 : 0.24;
            k.add(S3.blob(0.3), i % 2 ? '#8e8a82' : '#a09a8e', { x: Math.cos(a) * r, y: i < 11 ? 0.1 : 0.42, z: Math.sin(a) * r * 1.7, sx: 1.1, sy: 0.75, sz: 1, ry: i }); // prettier-ignore
          }
          k.add(S3.box(0.5, 1.5, 0.16), '#7e7a72', { y: 0.6, z: -1.25, rx: -0.06 });
        });
    m.position.set(x - FR.x, V.base.height(x, z) - FR.y, z - FR.z);
    group.add(m);
  }
}

export { drawFollowing, followFrame, T as FOLLOWING };
