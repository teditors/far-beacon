/* How people carry themselves (commission 16, switch `life`): what actors.js asks for each person in each frame.

     act(a, dt, t, c)   sets the arms, trunk, face and cloth of one person: walking in a way of their own, standing as
                        people stand, talking with whoever they are with
     pairUp(live)       who is talking with whom, looked at twice a second
     holdIn(a, thing)   something in their right hand from now on; it goes where the hand goes
   All of it is theatre: nothing here is known to the rules, and nobody ends more than a step from where they are.

   A gesture is 14 numbers, G below: where the arms, the trunk and the head go. Whatever is asked for is eased toward, so
   any gesture may follow any other. To add one: an entry in GESTURES, and its name in IDLE or TALK. */
import * as THREE from 'three';

const { sin, cos, abs, max, min, PI } = Math;
//        shoulders fwd  opened      forearm in   elbows      twist side stoop weight tilt nod
const G = ['shL', 'shR', 'ouL', 'ouR', 'inL', 'inR', 'elL', 'elR', 'twist', 'side', 'stoop', 'weight', 'tilt', 'nod'];
const REST = { shL: 0.03, shR: 0.03, ouL: 0.05, ouR: 0.05, inL: 0.25, inR: 0.25, elL: 0.12, elR: 0.12 };
const GESTURES = {
  left: { weight: 0.045, side: 0.05, elL: 0.3, tilt: -0.05 },
  right: { weight: -0.045, side: -0.05, elR: 0.3, tilt: 0.05 },
  hips: { shL: -0.32, shR: -0.32, ouL: 0.8, ouR: 0.8, inL: 1.15, inR: 1.15, elL: 1.3, elR: 1.3, weight: 0.035 },
  onehip: { shR: -0.32, ouR: 0.8, inR: 1.15, elR: 1.3, weight: -0.05, side: -0.05 },
  folded: { shL: 0.32, shR: 0.42, ouL: 0.02, ouR: 0.02, inL: 1.4, inR: 1.4, elL: 1.35, elR: 1.35, weight: 0.03 },
  behind: { shL: -0.5, shR: -0.5, ouL: 0.12, ouR: 0.12, inL: 1.2, inR: 1.2, elL: 0.35, elR: 0.35, stoop: -0.03 },
  chin: { shL: 0.3, inL: 1.35, elL: 1.35, shR: 0.75, inR: 0.7, elR: 1.95, tilt: 0.08, nod: 0.08 },
  scratch: { shR: 1.5, ouR: 0.45, inR: 0.9, elR: 2.0, tilt: -0.14, nod: 0.12, go: (g, t) => (g.elR += sin(t * 11) * 0.12) },
  stretch: { shL: 2.75, shR: 2.75, ouL: 0.3, ouR: 0.3, inL: 0.5, inR: 0.5, elL: 0.5, elR: 0.5, stoop: -0.14, nod: -0.3, once: 2.6, gape: 0.7 }, // prettier-ignore
  sky: { nod: -0.42, stoop: -0.06, shL: -0.3, shR: -0.3, inL: 1, inR: 1 },
  shoe: { nod: 0.5, stoop: 0.12, weight: 0.05, shR: 0.1 },
  wave: { shR: 2.35, ouR: 0.5, inR: 0, elR: 0.5, tilt: 0.06, once: 2.2, go: (g, t) => (g.ouR += sin(t * 9) * 0.28) },
  // said with the hands
  open: { shL: 0.35, shR: 0.35, ouL: 0.25, ouR: 0.25, inL: 0.1, inR: 0.1, elL: 1.15, elR: 1.15 },
  tell: { shR: 0.5, ouR: 0.18, inR: 0.4, elR: 1.35, weight: 0.03 },
  count: { shL: 0.4, inL: 0.7, elL: 1.4, shR: 0.4, inR: 0.7, elR: 1.45, nod: 0.12 },
  point: { shR: 1.35, ouR: 0.35, elR: 0, inR: 0, twist: -0.25 },
  shrug: { ouL: 0.4, ouR: 0.4, shL: 0.2, shR: 0.2, inL: -0.3, inR: -0.3, elL: 1.4, elR: 1.4, tilt: 0.14, once: 1.6, brow: 1 },
};
const IDLE = 'left right left right hips onehip folded behind chin scratch stretch sky shoe folded'.split(' '),
  TALK = 'open tell tell count point shrug open onehip'.split(' '),
  HEAR = 'left right folded chin hips behind'.split(' ');
const hash = (a, b) => {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 77, 0xc2b2ae35);
  h ^= h >>> 15;
  return ((Math.imul(h, 0x2c1b3c6d) ^ (h >>> 13)) >>> 0) / 4294967296;
};
const isPerson = (a) => !!a.u.aBody;

/* ---------- a walk of one's own ----------
   quick: steps to the metre; swing, bob: how far legs go and how much they rise and fall; stoop; roll: over each hip */
const WALKS = {
  child: { quick: 1.45, swing: 1.2, bob: 1.7, stoop: 0, roll: 0.6, arms: 1.3 },
  old: { quick: 1.25, swing: 0.62, bob: 0.5, stoop: 0.24, roll: 1.5, arms: 0.35, g: { shL: -0.45, inL: 1.2, elL: 0.6 } },
  carry: { quick: 1.1, swing: 0.72, bob: 0.6, stoop: 0.05, roll: 1.4, arms: 0.15, g: { side: 0.12, ouL: 0.45 } },
  late: { quick: 0.95, swing: 1.35, bob: 1.5, stoop: 0.17, roll: 0.4, arms: 1.2, g: { elL: 0.9, elR: 0.9 } },
  plain: { quick: 1, swing: 1, bob: 1, stoop: 0.02, roll: 1, arms: 1 },
  easy: { quick: 0.92, swing: 0.95, bob: 0.8, stoop: -0.04, roll: 1.6, arms: 1.1 },
  brisk: { quick: 1.12, swing: 1.05, bob: 0.9, stoop: 0.07, roll: 0.6, arms: 0.9, g: { elL: 0.35, elR: 0.35 } },
  musing: { quick: 0.9, swing: 0.85, bob: 0.7, stoop: 0.07, roll: 1, arms: 0, g: { shL: -0.5, shR: -0.5, inL: 1.2, inR: 1.2, elL: 0.35, elR: 0.35, nod: 0.1 } }, // prettier-ignore
};
function gait(a) {
  const who = a.mesh.userData.actor;
  if (a.poseName === 'carry') return WALKS.carry;
  if (who.age === 'child') return WALKS.child;
  if (who.age === 'old') return WALKS.old;
  if (a.speed > a.base * 1.5) return WALKS.late;
  return [WALKS.plain, WALKS.easy, WALKS.brisk, WALKS.plain, WALKS.musing][who.seed % 5];
}

/* ---------- who is with whom ---------- */
const FREE = new Set(['', 'stand', 'walk']);
let looked = -9;
const idle = (a) => isPerson(a) && FREE.has(a.poseName) && !a.fight && !a.going;
function pairUp(live, now) {
  if (abs(now - looked) < 0.5) return;
  looked = now;
  const free = live.filter(idle);
  for (const a of live)
    if (a.mate && (!free.includes(a) || !free.includes(a.mate) || !live.includes(a.mate) || far(a, a.mate) > 5)) part(a);
  for (const a of free) {
    if (a.mate) continue;
    let best = null,
      bd = 4.6;
    for (const b of free) {
      if (b === a || b.mate) continue;
      const d = far(a, b);
      if (d < bd && abs(a.g.position.y - b.g.position.y) < 0.6) (bd = d), (best = b);
    }
    if (!best) continue;
    a.mate = best;
    best.mate = a;
    a.since = best.since = now;
    a.first = 1;
    best.first = 0;
    // a step or two toward one another, if they stand about in the open
    if (a.roam && best.roam && bd > 1.25) {
      const A = a.g.position,
        B = best.g.position,
        k = min(0.42, (bd - 1.15) / 2 / bd);
      a.to.set(A.x + (B.x - A.x) * k, a.anchor.y, A.z + (B.z - A.z) * k);
      best.to.set(B.x + (A.x - B.x) * k, best.anchor.y, B.z + (A.z - B.z) * k);
      a.speed = best.speed = a.base * 0.45;
    }
  }
}
const far = (a, b) => Math.hypot(a.g.position.x - b.g.position.x, a.g.position.z - b.g.position.z);
function part(a) {
  if (a.mate) a.mate.mate = null;
  a.mate = null;
}
/* Room to pass: whoever stands is put a little aside for you, and for one another. Returns metres [x, z]; it is laid over
   where they are, and never moves them further than this, so nobody ends up in a wall. */
const ROOM = 0.62,
  MOST = 0.34;
const STANDERS = []; // functions giving others who stand about, { X, Z } (crowd.js)
function aside(a, live, px, pz) {
  let x = 0,
    z = 0;
  const p = a.g.position,
    from = (qx, qz, r) => {
      const dx = p.x - qx,
        dz = p.z - qz,
        d = Math.hypot(dx, dz);
      if (d < r && d > 0.001) (x += (dx / d) * (r - d)), (z += (dz / d) * (r - d));
    };
  from(px, pz, 0.95);
  for (const b of live)
    if (b !== a && isPerson(b) && abs(b.g.position.x - p.x) < ROOM) from(b.g.position.x, b.g.position.z, ROOM);
  for (const f of STANDERS) for (const b of f()) if (abs(b.X - p.x) < ROOM) from(b.X, b.Z, ROOM);
  const l = Math.hypot(x, z);
  return l > MOST ? [(x / l) * MOST, (z / l) * MOST] : [x, z];
}

/* ---------- one person, one frame ---------- */
const want = {};
// c: { moving, still, near (metres to you), beat, live, px, pz, storm }
function act(a, dt, t, c) {
  const u = a.u,
    who = a.mesh.userData.actor,
    L = a.life || (a.life = { v: {}, n: 0, until: 0, what: 'left', mood: [0, 0, 0, 0], met: 0, ax: 0, az: 0, yaw: a.yaw }),
    seed = who.seed,
    free = FREE.has(a.poseName) && !a.fight && !c.moving && !c.beat;
  for (const k of G) want[k] = 0;
  let smile = (hash(seed, 1) - 0.35) * 0.5,
    gape = 0,
    brow = 0,
    frown = hash(seed, 2) < 0.2 ? 0.35 : 0,
    swing = null;
  if (c.moving || a.fight) {
    const w = gait(a),
      s = sin(a.phase),
      k = min(1, a.swing * 1.6);
    swing = w;
    want.stoop = w.stoop;
    want.twist = s * 0.13 * k * w.arms;
    want.weight = cos(a.phase) * 0.017 * w.roll;
    want.side = cos(a.phase) * 0.03 * w.roll;
    want.ouL = want.ouR = 0.05;
    if (w.g) for (const g in w.g) want[g] += w.g[g];
  } else if (free) {
    let list = IDLE;
    const m = a.mate;
    if (m) {
      // turn about: a breath of so many seconds each, the listener nodding, and now and then both of them laughing
      const turn = Math.floor((t - a.seed + (a.first ? a.seed : m.seed)) / 3.7 + 0.001),
        k = (a.first ? a.seed : m.seed) | 0,
        mine = hash(k, turn) < 0.5 === !!a.first,
        fun = hash(k, turn + 900) < 0.16;
      list = mine ? TALK : HEAR;
      L.talking = mine;
      if (fun) (smile = 1.1), (gape = 0.45 + 0.35 * abs(sin(t * 8))), (want.stoop = 0.05 * abs(sin(t * 8)));
      else if (mine) {
        const syll = sin(t * 13) * sin(t * 5.3 + seed) + 0.25;
        gape = max(0, syll) * 0.62;
        brow = max(0, sin(t * 0.9 + seed)) * 0.6;
        want.nod = syll * 0.05;
      } else {
        want.nod = max(0, sin(t * 4.4)) * (hash(k, turn + 50) < 0.6 ? 0.13 : 0);
        smile += 0.35;
      }
      if (L.turn !== turn) (L.turn = turn), (L.until = 0);
    } else if (c.near < 5 && !L.met && !c.still && who.age !== 'old') {
      // you come up: a hand raised, by those who are glad to see anyone
      L.met = 1;
      if (hash(seed, 3) < 0.45) (L.what = 'wave'), (L.from = t), (L.until = t + 2.2);
    }
    if (c.near > 14) L.met = 0;
    if (t >= L.until) {
      const next = list[Math.floor(hash(seed, ++L.n) * list.length)];
      L.what = next;
      L.from = t;
      L.until = t + (GESTURES[next].once || (m ? 1.8 + hash(seed, L.n + 300) * 2.6 : 3 + hash(seed, L.n + 300) * 7));
    }
    const g = GESTURES[c.still ? 'left' : L.what];
    for (const k of G) want[k] += g[k] !== undefined ? g[k] : REST[k] || 0;
    if (g.go && !c.still) g.go(want, t);
    if (g.gape) gape = max(gape, g.gape * sin((min(1, (t - L.from) / g.once) || 0) * PI));
    if (g.brow) brow = 1;
    if (L.what === 'wave' || (c.near < 4 && !m)) smile = max(smile, 0.8);
    // the right hand is not free
    if (a.held || who.full) (want.shR = 0.1), (want.ouR = 0.06), (want.inR = 0.2), (want.elR = a.held ? 0.1 : 0.45);
    if (who.age === 'old') want.stoop += 0.16;
    // to and fro on the feet, and breath in the shoulders
    want.side += sin(t * 0.6 + seed) * 0.012;
    want.stoop += sin(t * 1.8) * 0.008;
  } else if (a.pose && !a.pose.lie) {
    if (who.age === 'old') want.stoop += 0.14;
    const sits = a.pose.v[0] > 0.5;
    if (sits) {
      // leaning in, leaning back, a word to whoever is beside them
      const k = Math.floor(t / 6);
      want.stoop += [0.02, 0.12, -0.05, 0.06][Math.floor(hash(seed, k) * 4)];
      want.twist += (hash(seed, k + 40) - 0.5) * 0.3;
      want.inL = want.inR = 0.35;
      if (a.poseName === 'eat') gape = max(0, sin(t * 1.5 + 0.6)) * 0.3;
      else if (c.company && hash(seed, Math.floor(t / 4)) < 0.4) gape = max(0, sin(t * 13) * sin(t * 5.3 + seed) + 0.25) * 0.6;
    } else if (a.pose.toil) a.pose.toil(want, t, L);
  }
  // under a cloak the arms keep closer in
  if (who.cloak) (want.ouL *= 0.35), (want.ouR *= 0.35), (want.shL = max(want.shL, -0.05)), (want.shR = max(want.shR, -0.05));
  // eased toward
  const v = L.v,
    q = c.still ? 1 : min(1, dt * (c.moving ? 9 : 4.2));
  for (const k of G) {
    const to = want[k];
    v[k] = v[k] === undefined ? to : v[k] + (to - v[k]) * q;
  }
  u.aOut.value.set(v.ouR, v.ouL, v.inR, v.inL); // (the right arm is the shader's first, on the side of less x)
  u.aBend.value.set(v.elR, v.elL, v.tilt, 0);
  u.aBody.value.set(v.twist, v.side, v.stoop, v.weight);
  if (!a.stance) u.aNod.value = v.nod;
  L.arms = [v.shR, v.shL];
  // the face
  if (u.aMood) {
    const m = u.aMood.value,
      f = min(1, dt * 7);
    m.x += (smile - m.x) * f;
    m.y += (gape - m.y) * min(1, dt * 22);
    m.z += (brow - m.z) * f;
    m.w += (frown - m.w) * f;
  }
  // hems and cloaks lag behind, go wide in a turn, and stir in the wind
  const cl = u.aCloth.value,
    spin = ((((a.yaw - L.yaw + PI) % (PI * 2)) + PI * 2) % (PI * 2)) - PI;
  L.yaw = a.yaw;
  const back = c.moving ? -min(0.13, 0.03 + a.speed * 0.035) : 0,
    wide = dt > 0 ? max(-0.12, min(0.12, (-spin / dt) * 0.03)) : 0;
  cl.x += (wide - cl.x) * min(1, dt * 5);
  cl.y += (back - cl.y) * min(1, dt * 4);
  cl.z = c.still ? 0 : (c.moving ? 0.02 : 0.007) + (c.storm ? 0.045 : 0);
  cl.w = c.still ? 0 : t;
  // aside, for whoever passes
  if (!c.still && (free || c.moving)) {
    const [x, z] = aside(a, c.live, c.px, c.pz);
    L.ax += (x - L.ax) * min(1, dt * 5);
    L.az += (z - L.az) * min(1, dt * 5);
  } else if (!free) (L.ax *= 1 - min(1, dt * 5)), (L.az *= 1 - min(1, dt * 5));
  return swing;
}

/* ---------- something in the hand ---------- */
const M = new THREE.Matrix4(),
  T = new THREE.Matrix4(),
  P = new THREE.Vector3();
const about = (x, y, z, turn) => {
  M.multiply(T.makeTranslation(x, y, z));
  M.multiply(turn);
  M.multiply(T.makeTranslation(-x, -y, -z));
};
/* Where the shader (actors.js, joint) has put the right hand (joint 3), as a matrix for something modelled where the hand is
   at rest. sh: how far out the shoulder is. */
const R1 = new THREE.Matrix4();
function handAt(a, sh) {
  const u = a.u,
    p = u.aPose.value,
    o = u.aOut.value,
    b = u.aBody.value,
    s = sin(u.aPhase.value),
    sw = u.aSwing.value,
    arm = u.aArm.value,
    e = -sh - 0.042;
  M.identity();
  // the trunk, then the shoulder, then the elbow (the last named moves first)
  M.multiply(T.makeTranslation(b.w * 0.65, 0, 0));
  about(0, 1, 0, R1.makeRotationY(b.x));
  about(0, 1, 0, R1.makeRotationZ(b.y));
  about(0, 1, 0, R1.makeRotationX(b.z));
  about(-sh, 1.405, -0.004, R1.makeRotationZ(-o.x));
  about(-sh, 1.405, -0.004, R1.makeRotationX(-s * sw * 0.8 - arm - p.y));
  about(e, 1.135, -0.012, R1.makeRotationY(o.z));
  about(e, 1.135, -0.012, R1.makeRotationX(-0.18 - sw * (0.5 - 0.35 * s) - arm * 0.4 - p.w - u.aBend.value.x));
  return M;
}
// thing: a mesh whose origin is where the hand holds it. upright: it hangs or stands by itself (a bucket, a lamp)
function holdIn(a, thing, upright) {
  a.held = thing;
  thing.userData.upright = upright;
  thing.matrixAutoUpdate = false;
}
function carryHeld(a) {
  const sh = a.mesh.userData.actor.sh || 0.168,
    m = handAt(a, sh),
    h = a.held;
  P.set(-sh - 0.052, 0.83, 0.035).applyMatrix4(m);
  if (h.userData.upright) h.matrix.makeRotationFromEuler(h.rotation).setPosition(P);
  else h.matrix.copy(m).setPosition(P);
  h.matrixWorldNeedsUpdate = true;
}

/* ---------- work that looks like work ----------
   toil(want, t, L): the arms and trunk at the work, in time; L.hit is set for the frame in which the blow falls */
const beatOf = (t, every, L) => {
  const k = t / every,
    n = Math.floor(k);
  L.hit = L.blow !== undefined && n !== L.blow && n % 6 !== 0;
  L.blow = n;
  return n % 6 === 0 ? -1 : k - n; // every sixth is a rest
};
const TOIL = {
  // up slowly, down hard, a small bounce
  hammer(w, t, L) {
    const k = beatOf(t, 0.95, L),
      up =
        k < 0
          ? 0.25
          : k < 0.12
            ? 0.12 * sin((k / 0.12) * PI)
            : k < 0.78
              ? sin(((k - 0.12) / 0.66) * (PI / 2))
              : 1 - ((k - 0.78) / 0.22) ** 2;
    Object.assign(w, { shR: 0.42 + 1.35 * up, elR: 0.35 + 1.15 * up, ouR: 0.12, inR: 0.3, shL: 0.5, elL: 0.8, inL: 0.55 });
    w.stoop += 0.2 - 0.14 * up;
    w.twist = 0.18 * up;
    w.nod = 0.2;
  },
  sweep(w, t) {
    const s = sin(t * 2.6);
    Object.assign(w, { shR: 0.55, elR: 0.75, inR: 0.5 + 0.35 * s, ouR: 0.12 + 0.12 * s, shL: 0.85, elL: 1.0, inL: 0.95, twist: 0.34 * s, side: 0.05 * s, weight: 0.04 * s, nod: 0.24 }); // prettier-ignore
    w.stoop += 0.16;
  },
  wash(w, t) {
    const s = sin(t * 5.5) * max(0, min(1, 1.5 * sin(t * 0.8) + 0.9));
    Object.assign(w, {
      shR: 0.75 + 0.16 * s,
      shL: 0.75 - 0.16 * s,
      elR: 0.45,
      elL: 0.45,
      inR: 0.5,
      inL: 0.5,
      nod: 0.25,
      twist: 0.06 * s,
    });
    w.stoop += 0.5;
  },
  dig(w, t, L) {
    const k = beatOf(t, 2.6, L),
      s = k < 0 ? 0 : k < 0.35 ? k / 0.35 : k < 0.6 ? 1 : max(0, 1 - (k - 0.6) / 0.25);
    Object.assign(w, { shR: 0.35 + 0.45 * (1 - s), elR: 0.5, inR: 0.4, shL: 0.75 + 0.2 * (1 - s), elL: 0.7, inL: 0.8, twist: k > 0.55 ? 0.45 * sin(min(1, (k - 0.55) / 0.35) * PI) : 0, nod: 0.25 }); // prettier-ignore
    w.stoop += 0.12 + 0.34 * s;
  },
  // fine work with both hands, looked at closely, and now and then looked at from further off
  make(w, t, L) {
    const s = sin(t * 4.1) * 0.12,
      c = cos(t * 3.3) * 0.12,
      look = sin(t * 0.37) > 0.75;
    Object.assign(w, { shR: 0.3 + s, shL: 0.3 + c, elR: 0.72 - s, elL: 0.72, inR: 0.55 + c, inL: 0.55 + s, nod: look ? 0.05 : 0.3, tilt: look ? 0.16 : 0.04 }); // prettier-ignore
    w.stoop += look ? 0 : 0.12;
  },
};
export { STANDERS, TOIL, act, gait, pairUp, part, holdIn, carryHeld, isPerson, hash as lifeHash };
