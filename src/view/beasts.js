/* How living creatures look (commission 12): the colour of their eyes and how they stand for each mood and for what they
   are about to do, where they stand in a meeting, those that run with them, and the prints they leave on the ground.
   What they feel and where they have been comes from the rules (rules/beasts.js, rules/encounters.js). */
import { P, R, V } from './ctx.js';
import { Q } from './quality.js';
import { drawPaw } from './catsplash.js';

// eyes at a glance: red hunts you, orange warns you off, yellow is afraid or on its guard, green is only curious
const EYES = { hunting: 0xff3b2f, angry: 0xff3b2f, warning: 0xff9a2a, wary: 0xffe06a, afraid: 0xffe06a, curious: 0x9fe39f };
const EYE_IDLE = 0xe8dcc0,
  EYE_SHUT = 0x2a2420;
/* How each mood and act stands. low: how far the body sinks (metres); lean: forward (+) or back; stiff: legs do not
   stir; shake: a tremble; tail: how fast it goes; tilt: the head and body cocked; pace: it shifts from foot to foot;
   sway: it moves from side to side. */
const STANCE = {
  asleep: { low: 0.62, lean: 0, stiff: 1, tail: 0.3 },
  drink: { low: 0.12, lean: 0.3, stiff: 1, tail: 2 },
  unaware: {},
  hunting: { low: 0.2, lean: 0.1, tail: 0.6, pace: 0.25 },
  angry: { low: 0.1, lean: 0.08, tail: 1, pace: 0.3, shake: 0.4 },
  warning: { low: -0.05, lean: -0.04, stiff: 1, tail: 0.5, shake: 1 },
  wary: { low: 0.03, stiff: 1, tail: 1 },
  curious: { tilt: 0.16, tail: 13, pace: 0.2 },
  afraid: { low: 0.22, lean: -0.12, tail: 0.3, sway: 0.35, shake: 0.5 },
  spring: { low: 0.34, lean: -0.16, stiff: 1, tail: 0.4, shake: 0.7 },
  throat: { low: 0.1, lean: -0.42, stiff: 1, tail: 0.4, shake: 0.5 },
  snap: { low: 0.26, lean: 0.24, tail: 0.6, shake: 0.4 },
  grab: { low: 0.02, lean: 0.06, tail: 0.6, sway: 0.25 },
  circle: { low: 0.16, lean: 0.06, tail: 0.6, sway: 1.6, pace: 0.4 },
  bluff: { low: -0.06, lean: 0.1, stiff: 0, pace: 0.7, tail: 1, shake: 0.6 },
};
const GAPS = [0, 4.2, 7, 11, 17]; // metres, by the distance of a meeting
let leapt = ''; // the last turn whose leap has been shown

// { mood, eye, stance, roam } for a creature of the area `id`, or null for one that does not live this way.
function looksOf(s, id, c) {
  if (!R.livesWild(s, c)) return null;
  const e = s.combat && s.combat.enc && s.combat.cid === c.id ? s.combat : null,
    w = e ? null : R.whereBeast(s, id, c, s.time),
    mood = e ? e.m : c.on ? c.on.m : w.doing === 'sleep' ? 'asleep' : w.doing === 'drink' ? 'drink' : 'unaware';
  return {
    mood,
    eye: EYES[mood] || (mood === 'asleep' ? EYE_SHUT : EYE_IDLE),
    stance: (e && STANCE[e.act]) || STANCE[mood],
    roam: { asleep: 0, drink: 0, unaware: 8 }[mood] || 0,
  };
}
// Where the creature you have met stands, and whether it has just leapt at you: { d, side, leap }.
function meetingPlace(s) {
  const e = s.combat;
  if (!e || !e.enc) return null;
  const key = e.cid + ':' + e.round + ':' + s.time,
    d = e.did,
    leap = d && d.done && leapt !== key ? (d.act === 'bluff' ? 'bluff' : d.blow ? 'blow' : null) : null;
  leapt = key;
  return { d: GAPS[e.gap], side: e.flank ? 0.24 : 0, leap };
}

/* ---------- prints ---------- */
const MAX = 260,
  REACH = 2; // tiles round you
let tex = null,
  geo = null,
  mat = null;
function parts() {
  if (geo) return;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  drawPaw(cv.getContext('2d'), 32, 34, 22, 0, '#ffffff');
  tex = new THREE.CanvasTexture(cv);
  geo = new THREE.PlaneGeometry(0.72, 0.72);
  geo.rotateX(-Math.PI / 2);
  mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.78, fog: true });
  geo.kept = mat.kept = true;
  geo.dispose = mat.dispose = () => {};
}
/* The prints near you, one instanced mesh: from the middle of each tile it crossed to the middle of the next. Fresh ones
   are dark and whole; old ones fade into the ground. at(i): the middle of a tile in the scene; ground(x, z): its height. */
function printsMesh(s, at, ground) {
  if (Q.label === 'Fallback' || s.off.beasts || !R.inOverworld(s)) return null;
  parts();
  const M = new THREE.Matrix4(),
    QU = new THREE.Quaternion(),
    E = new THREE.Euler(),
    S = new THREE.Vector3(),
    T = new THREE.Vector3(),
    C = new THREE.Color(),
    N = new THREE.Vector3(),
    UP = new THREE.Vector3(0, 1, 0),
    TILT = new THREE.Quaternion();
  const mesh = new THREE.InstancedMesh(geo, mat, MAX),
    p = s.player,
    STEP = 1.5;
  let n = 0;
  // one print at (px, pz), turned to `yaw`; fade 0 (fresh) to 1 (old)
  const lay = (px, pz, yaw, fade, big) => {
    if (n >= MAX || Math.hypot(px - P.x, pz - P.z) > 46) return;
    N.set(ground(px - 0.4, pz) - ground(px + 0.4, pz), 0.8, ground(px, pz - 0.4) - ground(px, pz + 0.4)).normalize();
    QU.setFromEuler(E.set(0, yaw, 0)).premultiply(TILT.setFromUnitVectors(UP, N));
    const k = (1 - fade * 0.35) * (big || 1);
    mesh.setMatrixAt(n, M.compose(T.set(px, ground(px, pz) + 0.05, pz), QU, S.set(k, 1, k)));
    mesh.setColorAt(n, C.setRGB(0.1 + fade * 0.3, 0.07 + fade * 0.27, 0.05 + fade * 0.22));
    n++;
  };
  for (let y = p.y - REACH; y <= p.y + REACH; y++)
    for (let x = p.x - REACH; x <= p.x + REACH; x++) {
      if (x < 0 || y < 0 || x >= R.W || y >= R.H) continue;
      const st = s.sites[y * R.W + x],
        pool = st && st.kind === 'spring' ? 7.2 : 0; // the bare rim of a pool: no prints in the water
      for (const g of R.signsAt(s, x, y).slice(0, 3)) {
        const [x0, , z0] = at(y * R.W + x),
          a = (Math.max(0, g.dir) * Math.PI) / 4,
          ux = Math.cos(a),
          uz = Math.sin(a),
          lane = (g.c.id % 5) * 0.9 - 1.8, // each its own line
          fade = Math.min(1, g.age / 20);
        if (pool && g.doing === 'drink')
          // where they came down to drink: a trodden stretch of the rim, every print toward the water
          for (let k = 0; k < 10 + 7 * (g.c.n || 1); k++) {
            const b = a + Math.sin(k * 2.4) * 0.85,
              r = pool - 0.4 + (k % 4) * 0.75 + Math.sin(k * 5.1) * 0.25;
            lay(
              x0 + Math.cos(b) * r,
              z0 + Math.sin(b) * r,
              Math.atan2(Math.cos(b), Math.sin(b)) + Math.sin(k * 3.3) * 0.5,
              fade,
              1.1,
            );
          }
        if (g.dir < 0) continue;
        const far = 28 * (g.dir % 2 ? Math.SQRT2 : 1);
        for (let k = 0; k * STEP < far; k++) {
          if (pool && k * STEP < pool) continue;
          const off = lane + (k % 2 ? 0.24 : -0.24);
          lay(x0 + ux * k * STEP - uz * off, z0 + uz * k * STEP + ux * off, Math.atan2(-ux, -uz), fade);
        }
      }
    }
  if (!n) return null;
  mesh.count = n;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.name = 'prints';
  return mesh;
}
export { GAPS, looksOf, meetingPlace, printsMesh };
