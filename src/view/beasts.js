/* How living creatures look (commission 12): the colour of their eyes and how they stand for each mood and for what they
   are about to do, where they stand in a meeting, those that run with them, and the prints they leave on the ground.
   What they feel and where they have been comes from the rules (rules/beasts.js, rules/encounters.js). */
import * as THREE from 'three';
import { P, R, V, toTile } from './ctx.js';
import { Q } from './quality.js';

// eyes at a glance: red hunts you, orange warns you off, yellow is afraid or on its guard, green is only curious
const EYES = { hunting: 0xff3b2f, angry: 0xff3b2f, warning: 0xff9a2a, wary: 0xffe06a, afraid: 0xffe06a, curious: 0x9fe39f, asleep: 0x2a2420, unaware: 0xe8dcc0 }; // prettier-ignore
const EYE_IDLE = 0xe8dcc0;
/* How each mood and act stands. low: how far the body sinks (metres); rest: down until the body lies on the ground (heights.js); lean: forward (+) or back; stiff: legs do not
   stir; ears: laid back (-) or pricked (+), lift: the tail up or tucked under; snort: it can be seen to blow; shake: a tremble; tail: how fast it goes; tilt: the head and body cocked; pace: it shifts from foot to foot;
   sway: it moves from side to side; arms: how far both arms are up, one: one of them; flat: how much of its height it
   keeps lying down. A kind's own way of doing it stands under 'kind:mood'. */
const STANCE = {
  asleep: { ears: -0.35, lift: -0.15, rest: 1, stiff: 1, tail: 0.3 },
  drink: { ears: 0.1, low: 0.12, lean: 0.3, stiff: 1, tail: 2 },
  unaware: {},
  hunting: { ears: 0.32, lift: 0.15, low: 0.2, lean: 0.1, tail: 0.6, pace: 0.25 },
  angry: { ears: -1.15, lift: 0.55, snort: 1, low: 0.1, lean: 0.08, tail: 1, pace: 0.3, shake: 0.4 },
  warning: { ears: -0.9, lift: 0.95, snort: 1, low: -0.05, lean: -0.04, stiff: 1, tail: 0.5, shake: 1 },
  wary: { ears: 0.3, lift: 0.25, low: 0.03, stiff: 1, tail: 1 },
  curious: { ears: 0.38, lift: 0.85, tilt: 0.16, tail: 13, pace: 0.2 },
  afraid: { ears: -1.25, lift: -0.75, low: 0.22, lean: -0.12, tail: 0.3, sway: 0.35, shake: 0.5 },
  spring: { ears: -1.1, lift: 0.3, low: 0.34, lean: -0.16, stiff: 1, tail: 0.4, shake: 0.7 },
  throat: { ears: -0.5, lift: 0.3, low: 0.1, lean: -0.42, stiff: 1, tail: 0.4, shake: 0.5 },
  snap: { ears: -1.2, lift: 0.4, low: 0.26, lean: 0.24, tail: 0.6, shake: 0.4 },
  grab: { low: 0.02, lean: 0.06, tail: 0.6, sway: 0.25 },
  circle: { ears: 0.3, lift: 0.1, low: 0.16, lean: 0.06, tail: 0.6, sway: 1.6, pace: 0.4 },
  bluff: { ears: -0.7, lift: 0.8, snort: 1, low: -0.06, lean: 0.1, stiff: 0, pace: 0.7, tail: 1, shake: 0.6 },
  // packs, and warnings that come after you (packs.js)
  dare: { ears: -0.4, lift: 0.7, low: -0.02, lean: 0.06, pace: 0.5, tail: 0.5, shake: 0.5 },
  part: { low: 0.2, lean: 0.06, tail: 0.6, sway: 1.2, pace: 0.4 },
  lure: { low: -0.05, lean: 0.12, pace: 0.5, tail: 1, shake: 1.4 },
  together: { low: 0.3, lean: -0.06, stiff: 1, tilt: 0.1, tail: 0.3 },
  cutoff: { low: 0.06, sway: 1.6, pace: 0.5, tail: 0.5 },
  // a wolf about its business has its nose to the ground; asleep, on its paws (commission 17)
  'hound:unaware': { nod: 0.5, tail: 2 },
  'hound:asleep': { rest: 1, nod: 0.75, stiff: 1, tail: 0.3 },
  'hound:curious': { nod: -0.15, tilt: 0.16, tail: 13, pace: 0.2 },
  // the brute
  'brute:asleep': { rest: 1, lean: -1.42, stiff: 1 }, // on its back
  'brute:drink': { lean: 0.35, stiff: 1, arms: 0.5 },
  'brute:hunting': { lean: 0.12, pace: 0.3 },
  'brute:angry': { lean: 0.12, pace: 0.4, arms: 0.4, shake: 0.4 },
  'brute:warning': { lean: 0.1, arms: 0.9, shake: 1 },
  'brute:curious': { lean: 0.22, tilt: 0.1 },
  'brute:afraid': { lean: -0.12, arms: 2.2, sway: 0.3 },
  stone: { lean: -0.16, one: 2.5, stiff: 1 },
  smash: { lean: -0.2, arms: 2.75, stiff: 1, shake: 0.5 },
  sweep: { lean: 0.12, one: 1.5, tilt: 0.12, stiff: 1 },
  clutch: { lean: 0.2, arms: 1.35, sway: 0.2 },
  drum: { lean: 0.2, arms: 0.7, shake: 2 },
  shake: { lean: -0.05, arms: 1.9, shake: 1.6 },
  listen: { lean: 0.18, stiff: 1, tilt: 0.12 },
  reach: { lean: 0.25, one: 1.4 },
  poke: { lean: 0.3, one: 1.5 },
  // the serpent
  'serpent:asleep': { flat: 0.3, stiff: 1 },
  'serpent:unaware': { flat: 0.55, pace: 0.3 },
  'serpent:drink': { flat: 0.4, lean: 0.05, stiff: 1 },
  'serpent:bask': { flat: 0.32, stiff: 1 },
  'serpent:hunting': { flat: 0.75, pace: 0.5 },
  'serpent:curious': { flat: 0.9, sway: 0.3, pace: 0.2 },
  'serpent:warning': { sway: 0.12, pace: 0.2, shake: 1 },
  'serpent:afraid': { flat: 0.6, sway: 0.4 },
  slide: { flat: 0.6, pace: 0.7 },
  vanish: { flat: 0.18, pace: 0.7 },
  sway: { sway: 0.75, tilt: 0.12 },
  strike: { lean: -0.3, low: 0.05, stiff: 1, shake: 0.5 },
  wrap: { flat: 0.7, sway: 1.3, pace: 0.8 },
  rear: { lean: -0.14, low: -0.06, sway: 0.25, shake: 1 },
  // the wight
  'wight:asleep': { lean: 0.16, stiff: 1, low: 0.15 },
  'wight:drink': { lean: 0.1, stiff: 1 },
  'wight:hunting': { lean: 0.1, arms: 0.5 },
  'wight:angry': { lean: 0.12, arms: 0.8, shake: 0.5 },
  'wight:warning': { one: 1.05, stiff: 1 },
  'wight:curious': { lean: 0.14, tilt: 0.1 },
  'wight:afraid': { lean: -0.05, arms: 1.5, stiff: 1 },
  name: { lean: 0.05, low: -0.12, stiff: 1 },
  stare: { lean: -0.12, low: -0.12, stiff: 1, shake: 0.3 },
  touch: { lean: 0.12, one: 0.9 },
  embrace: { lean: 0.1, arms: 0.75, low: -0.08 },
  palm: { one: 1.05, stiff: 1 },
  ask: { lean: 0.14, one: 0.7, tilt: 0.08 },
};
// The game of the land (wildmodels.js). nod: the head down; peck: how fast it bobs; fly: how high, in metres.
Object.assign(STANCE, {
  'grazer:unaware': { nod: 1.15, stiff: 1, tail: 2 },
  'grazer:drink': { nod: 1.25, stiff: 1, tail: 2 },
  'grazer:asleep': { rest: 1, nod: 0.2, stiff: 1, tail: 0.3 },
  'grazer:wary': { stiff: 1, tail: 1 },
  'grazer:afraid': { lean: -0.08, low: 0.08, shake: 0.6, tail: 9 },
  lookout: { stiff: 1, tail: 1.5 },
  graze: { nod: 1.15, stiff: 1, tail: 2 },
  bolt: { lean: -0.1, low: 0.12, stiff: 1, shake: 0.7 },
  stand: { nod: 0.3, stiff: 1, tail: 1.5 },
  sniffing: { nod: 0.55, lean: 0.1, stiff: 1 },
  paw: { nod: 0.6, pace: 0.5 },
  butt: { nod: 0.95, lean: 0.08, low: 0.08, stiff: 1, shake: 0.5 },
  'bird:asleep': { low: 0.05, nod: 0.5, stiff: 1 },
  'bird:unaware': { nod: 0.9, peck: 5, stiff: 1 },
  'bird:drink': { nod: 0.8, peck: 1.2, stiff: 1 },
  'bird:afraid': { fly: 11 },
  wheel: { fly: 19 },
  'fox:asleep': { flat: 0.55, rest: 1, nod: 0.5, stiff: 1, tail: 0.2 },
  'fox:unaware': { nod: 0.45, tail: 2, tilt: 0.06 },
  'fox:curious': { nod: -0.2, tilt: 0.14, tail: 6 },
  'fox:friend': { tilt: 0.06, tail: 9 },
  trot: { pace: 0.3, tail: 4 },
  circlesit: { lean: -0.42, low: 0.02, stiff: 1, tail: 3 },
  sit: { lean: -0.42, low: 0.02, nod: -0.25, stiff: 1, tail: 8 },
  pilfer: { nod: 0.8, stiff: 1, tail: 10 },
  nip: { nod: 0.3, lean: 0.1, stiff: 1, shake: 0.6 },
  'boar:asleep': { flat: 0.6, rest: 1, stiff: 1 },
  'boar:curious': { nod: -0.35, tilt: 0.12, tail: 9, pace: 0.2 },
  'boar:unaware': { nod: 0.6, peck: 2, stiff: 1, tail: 5 },
  'boar:warning': { low: 0.02, pace: 0.4, shake: 1, tail: 8 },
  clack: { nod: -0.2, stiff: 1, shake: 1.5 },
  scrape: { nod: 0.35, pace: 0.9, shake: 0.6 },
  toss: { nod: 0.55, low: 0.05, stiff: 1, shake: 0.6 },
  snuffle: { nod: 0.45, peck: 3, pace: 0.2 },
  root: { nod: 0.55, peck: 2, stiff: 1 },
  'lantern:unaware': { nod: 0.35, stiff: 0, pace: 0.15 },
  'lantern:asleep': { stiff: 1 },
  shine: { nod: 0.35, stiff: 1 },
  beckon: { nod: 0.6, pace: 0.2 },
  bow: { nod: 0.95, stiff: 1 },
  'hill:asleep': { rest: 1, stiff: 1 },
  'hill:unaware': { pace: 0.12 },
});
// People as foes (content/foes.js).
Object.assign(STANCE, {
  'person:hunting': { lean: 0.1, pace: 0.3, one: 0.6 },
  'person:angry': { lean: 0.1, pace: 0.3, one: 0.9, shake: 0.3 },
  'person:warning': { lean: -0.03, one: 1.1, stiff: 1 },
  'person:wary': { stiff: 1, tilt: 0.04 },
  'person:curious': { lean: 0.05, tilt: 0.07 },
  'person:afraid': { lean: -0.12, arms: 0.5, sway: 0.35, shake: 0.4 },
  beaten: { low: 0.42, lean: 0.14, one: 1, stiff: 1 },
  kneel: { low: 0.42, lean: 0.14, one: 1, stiff: 1 },
  halt: { one: 1.5, stiff: 1 },
  level: { lean: 0.1, one: 1.35, stiff: 1 },
  signal: { one: 2.7, tilt: 0.05 },
  close: { lean: 0.12, pace: 0.5, one: 0.7 },
  hurl: { lean: -0.18, one: 2.5, stiff: 1 },
  rush: { lean: 0.24, low: 0.1, pace: 0.7, one: 1.7 },
  feint: { lean: 0.06, sway: 0.8, pace: 0.4, one: 1.2 },
  hack: { lean: -0.12, one: 2.7, stiff: 1, shake: 0.3 },
  jab: { lean: 0.16, one: 1.45, low: 0.08 },
  shove: { lean: 0.22, arms: 1.45 },
  weigh: { tilt: 0.08, stiff: 1 },
  ease: { lean: 0.04, tilt: 0.05 },
  edge: { lean: -0.12, sway: 0.7, pace: 0.3, arms: 0.4 },
});
// what a kind has a way of its own for, it still says with its ears and its tail as all of them do
for (const k in STANCE) {
  const all = STANCE[k.split(':')[1]];
  if (all)
    for (const q of ['ears', 'lift', 'snort']) if (STANCE[k][q] === undefined && all[q] !== undefined) STANCE[k][q] = all[q];
}
// How large each is drawn, its shadow, and which lie along the slope they are on.
const SIZE = { person: 1.12, wight: 0.85, grazer: 1.25, fox: 1.15, boar: 1.2, bird: 1.3, lantern: 1.3, hill: 1.5 },
  SHADE = { person: 0.5, hound: 0.9, brute: 1.4, wight: 0.7, serpent: 1.1, bird: 0.3, fox: 0.45, hill: 3 },
  LONG = ['serpent', 'hound', 'grazer', 'boar', 'fox', 'lantern'];
const GAPS = [0, 4.2, 7, 11, 17]; // metres, by the distance of a meeting
// tall ones stand further off, so that there is room on the screen for all of them, and small ones nearer
const TALL = { person: 1.15, brute: 1.6, wight: 1.25, fox: 0.55, boar: 0.85, grazer: 0.9, lantern: 1.9 };
let leapt = ''; // the last turn whose leap has been shown

// { mood, eye, stance, roam } for a creature of the area `id`, or null for one that does not live this way.
function looksOf(s, id, c) {
  const e = s.combat && s.combat.enc && s.combat.cid === c.id ? s.combat : null;
  if (!e && !R.livesWild(s, c)) return null;
  const w = e ? null : R.whereBeast(s, id, c, s.time),
    kind = R.formFor(s, c),
    mood = e
      ? e.m
      : c.on
        ? c.on.m
        : w.doing === 'sleep'
          ? 'asleep'
          : w.doing === 'drink' || w.doing === 'bask'
            ? w.doing
            : 'unaware';
  const st = (e && STANCE[e.act]) || STANCE[kind + ':' + mood] || STANCE[mood] || STANCE.unaware,
    roam = mood === 'unaware' ? 8 : 0,
    young = R.whyOf(s, c) === 'young';
  return {
    mood,
    eye: EYES[mood] || EYE_IDLE,
    stance: st,
    roam: kind === 'hill' ? 1.5 : st.fly ? 9 : roam,
    // the others of its band: { stance, roam, size }. Some of a herd keep their heads up, some of the birds are in the air
    // over what the rest are eating, and the young are small.
    mate: (n) => ({
      stance:
        kind === 'bird' && w && w.doing === 'feed' && n % 2
          ? STANCE.wheel
          : kind === 'grazer' && mood === 'unaware' && n % 3 === 1
            ? STANCE.lookout
            : st,
      roam: kind === 'bird' && mood !== 'asleep' ? 14 : roam,
      size: young && kind !== 'bird' && n >= (kind === 'boar' ? 1 : 2) ? (kind === 'boar' ? 0.4 : 0.6) : 0.94 - n * 0.03,
    }),
  };
}
// Where the creature you have met stands, and whether it has just leapt at you: { d, side, leap }.
function meetingPlace(s) {
  const e = s.combat;
  if (!e || !e.enc) return null;
  const key = e.cid + ':' + e.round + ':' + s.time,
    d = e.did,
    leap = d && d.done && d.act !== 'lure' && leapt !== key ? (d.act === 'bluff' ? 'bluff' : d.blow ? 'blow' : null) : null;
  leapt = key;
  let far = GAPS[e.gap] * (TALL[R.formFor(s, R.foe(s))] || 1);
  // within walls it stands no further off than the room goes, on the way you look
  if (!R.inOverworld(s)) {
    far *= 0.7;
    let open = 1.6;
    while (open < far && R.passable(s, toTile(P.x - Math.sin(P.yaw) * (open + 1)), toTile(P.z - Math.cos(P.yaw) * (open + 1))))
      open += 0.4;
    far = Math.min(far, open);
  }
  return { d: far, side: e.flank && R.inOverworld(s) ? 0.24 : 0, leap };
}
// Where the others of its band stand in a meeting, or null if this one is not there: { a (round from where you look), r }.
// Those that have gone round you are behind; the one that is going is on its way, at the edge of what you see.
function matePlace(s, k, d) {
  const e = s.combat,
    side = k % 2 ? 1 : -1;
  if (e.band === undefined) return { a: side * 0.3, r: d + 3.5 };
  if (k > e.band) return null;
  if (k > e.band - e.behind) return { a: Math.PI + side * 0.5, r: Math.max(4, d * 0.8) };
  if (e.act === 'part' && k === e.band - e.behind) return { a: side * 0.62, r: d + 1 };
  return { a: side * 0.3, r: d + 3.5 };
}

/* ---------- prints ---------- */
const MAX = 260, // of each shape
  REACH = 2; // tiles round you
const oval = (g, x, y, a, b, turn) => (g.beginPath(), g.ellipse(x, y, a, b, turn || 0, 0, Math.PI * 2), g.fill());
// the print of a paw r wide: the pad and four toes
function paw(c, x, y, r) {
  c.fillStyle = '#ffffff';
  for (const [dx, dy, w, h] of [
    [0, 0.35, 0.5, 0.4],
    [-0.55, -0.25, 0.18, 0.22],
    [-0.2, -0.6, 0.18, 0.22],
    [0.2, -0.6, 0.18, 0.22],
    [0.55, -0.25, 0.18, 0.22],
  ]) {
    c.beginPath();
    c.ellipse(x + dx * r, y + dy * r, r * w, r * h, 0, 0, Math.PI * 2);
    c.fill();
  }
}
/* How each is drawn on a 64 by 64 square, toes up the page. size: metres across; step: metres from one to the next;
   apart: how far to each side of the line they fall. */
const SHAPES = {
  paw: { size: 0.72, step: 1.5, apart: 0.24, draw: (g) => paw(g, 32, 34, 22) },
  foot: {
    size: 1.25,
    step: 2.4,
    apart: 0.5,
    draw(g) {
      oval(g, 32, 42, 15, 19);
      oval(g, 32, 28, 18, 11);
      for (const [x, y, r] of [
        [15, 15, 6],
        [27, 9, 6.5],
        [40, 10, 6],
        [51, 18, 5],
      ])
        oval(g, x, y, r, r * 1.2);
    },
  },
  trail: {
    size: 1.7,
    step: 1.6,
    apart: 0,
    draw(g) {
      // one bend of a long body: each joins the next
      g.strokeStyle = '#ffffff';
      g.lineWidth = 9;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(32, 66);
      g.bezierCurveTo(4, 50, 4, 40, 32, 32);
      g.bezierCurveTo(60, 24, 60, 14, 32, -2);
      g.stroke();
    },
  },
  bare: {
    size: 0.62,
    step: 1.3,
    apart: 0.18,
    pale: true, // rime, not mud
    draw(g) {
      oval(g, 31, 50, 9, 10);
      oval(g, 34, 28, 11, 13);
      oval(g, 28, 40, 6, 12);
      for (let i = 0; i < 5; i++) oval(g, 24 + i * 5.4, 10 + i * i * 0.7, 3.8 - i * 0.4, 4.6 - i * 0.4);
    },
  },
  hoof: {
    size: 0.5,
    step: 1.1,
    apart: 0.22,
    draw(g) {
      oval(g, 22, 32, 9, 22, 0.12);
      oval(g, 42, 32, 9, 22, -0.12);
    },
  },
  round: { size: 2.6, step: 4.5, apart: 2, draw: (g) => oval(g, 32, 32, 28, 30) },
  // the lantern stag's: a hoof print with a little light left in it
  glow: {
    size: 0.5,
    step: 1.3,
    apart: 0.2,
    glow: true,
    draw(g) {
      oval(g, 22, 32, 9, 22, 0.12);
      oval(g, 42, 32, 9, 22, -0.12);
    },
  },
  bird: {
    size: 0.6,
    step: 0.8,
    apart: 0.14,
    draw(g) {
      g.strokeStyle = '#ffffff';
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (const [x, y] of [
        [32, 6],
        [10, 16],
        [54, 16],
        [32, 60],
      ]) {
        g.beginPath();
        g.moveTo(32, 40);
        g.lineTo(x, y);
        g.stroke();
      }
    },
  },
};
const PARTS = {};
function parts(id) {
  if (PARTS[id]) return PARTS[id];
  const cv = document.createElement('canvas'),
    q = SHAPES[id];
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  g.fillStyle = '#ffffff';
  q.draw(g);
  const geo = new THREE.PlaneGeometry(q.size, q.size),
    mat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
      fog: true,
    });
  geo.rotateX(-Math.PI / 2);
  geo.kept = mat.kept = true;
  geo.dispose = mat.dispose = () => {};
  return (PARTS[id] = { geo, mat });
}
/* The prints near you, one instanced mesh for each shape of print: from the middle of each tile it crossed to the middle of the next. Fresh ones
   are dark and whole; old ones fade into the ground. at(i): the middle of a tile in the scene; ground(x, z): its height. */
function printsMesh(s, at, ground) {
  if (Q.label === 'Fallback' || !R.inOverworld(s)) return null;
  const M = new THREE.Matrix4(),
    QU = new THREE.Quaternion(),
    E = new THREE.Euler(),
    S = new THREE.Vector3(),
    T = new THREE.Vector3(),
    C = new THREE.Color(),
    N = new THREE.Vector3(),
    UP = new THREE.Vector3(0, 1, 0),
    TILT = new THREE.Quaternion();
  const p = s.player,
    by = {}; // shape -> { mesh, n }
  let now = null,
    shape = null;
  const take = (id) => {
    shape = SHAPES[id] || SHAPES.paw;
    if (!by[id]) {
      const { geo, mat } = parts(SHAPES[id] ? id : 'paw');
      by[id] = { mesh: new THREE.InstancedMesh(geo, mat, MAX), n: 0 };
    }
    now = by[id];
  };
  // one print at (px, pz), turned to `yaw`; fade 0 (fresh) to 1 (old)
  const lay = (px, pz, yaw, fade, big) => {
    if (now.n >= MAX || Math.hypot(px - P.x, pz - P.z) > 46) return;
    N.set(ground(px - 0.4, pz) - ground(px + 0.4, pz), 0.8, ground(px, pz - 0.4) - ground(px, pz + 0.4)).normalize();
    QU.setFromEuler(E.set(0, yaw, 0)).premultiply(TILT.setFromUnitVectors(UP, N));
    const k = (1 - fade * 0.35) * (big || 1);
    now.mesh.setMatrixAt(now.n, M.compose(T.set(px, ground(px, pz) + 0.05, pz), QU, S.set(k, 1, k)));
    if (shape.glow) C.setRGB(1.0 - fade * 0.3, 0.85 - fade * 0.3, 0.45 - fade * 0.2);
    else if (shape.pale) C.setRGB(0.86 - fade * 0.25, 0.93 - fade * 0.25, 0.98 - fade * 0.25);
    else C.setRGB(0.1 + fade * 0.3, 0.07 + fade * 0.27, 0.05 + fade * 0.22);
    now.mesh.setColorAt(now.n++, C);
  };
  for (let y = p.y - REACH; y <= p.y + REACH; y++)
    for (let x = p.x - REACH; x <= p.x + REACH; x++) {
      if (x < 0 || y < 0 || x >= R.W || y >= R.H) continue;
      const st = s.sites[y * R.W + x],
        pool = st && st.kind === 'spring' ? 7.2 : 0; // the bare rim of a pool: no prints in the water
      for (const g of R.signsAt(s, x, y).slice(0, 3)) {
        take(R.kindFor(s, g.c).print);
        const STEP = shape.step,
          [x0, , z0] = at(y * R.W + x),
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
          const off = lane + (k % 2 ? shape.apart : -shape.apart);
          lay(x0 + ux * k * STEP - uz * off, z0 + uz * k * STEP + ux * off, Math.atan2(-ux, -uz), fade);
        }
      }
    }
  const out = new THREE.Group();
  for (const id in by) {
    const { mesh, n } = by[id];
    if (!n) continue;
    mesh.count = n;
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    mesh.name = 'prints';
    out.add(mesh);
  }
  return out.children.length ? out : null;
}
// About how tall each stands, for the eye (ui.js aimAt).
const HIGH = { brute: 2.9, wight: 2.4, serpent: 1.5, grazer: 1.7, fox: 0.7, boar: 1.1, lantern: 3.4, person: 1.8 };
export { EYES, GAPS, STANCE, HIGH, LONG, SHADE, SIZE, looksOf, matePlace, meetingPlace, printsMesh };
