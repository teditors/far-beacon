/* The benchmark (commission 14): Menu, Settings, "Run the benchmark". About a minute of fixed scenes in fixed worlds, seen
   from a camera that always takes the same way, then a report to copy and paste. It is how this game is measured on a
   real phone, since the workshop it is built in has no graphics card.

   - Your own run is put aside in memory and given back afterwards. Nothing of the benchmark's worlds is ever saved
     (save, keepPage and the codex ask V.bench in run.js).
   - The automatic step down (perf.js) and the resolution that gives way are off while it runs, so what is measured is
     the level that was chosen.
   - Each scene is flown through twice. First as the game runs, frame by frame, as fast as the screen asks for them: the
     smoothness you see. Then a few frames are each waited for until the graphics chip has truly finished: the whole
     cost of a frame, which shows how much room is left when the screen itself is the limit. Last some are drawn flat out
     (`flat`), and in two scenes that is done again with one part of the picture after another left out.
   - The first scene is flown again at the end: slower then means the phone grew warm. The long run goes round for ten
     minutes and says how each round did.
   To add a scene: an entry in SCENES. Changing one makes old reports hard to compare, so add rather than change. */
import * as THREE from 'three';
import { EYE, P, R, TOWN_TS, V, el } from './ctx.js';
import { autoQuality, PF } from './perf.js';
import { Q, SET } from './quality.js';
import { buildDynamic, renderer, scene } from './scene.js';

/* global __MARK__ */
const MARK = typeof __MARK__ === 'undefined' ? '' : __MARK__; // which piece this build has: the newest in JOURNAL.md, put in by tools/build.js
const at = (h) => h * 60 - 360; // the hour of the day as the rules count it
/* Where to stand and look: of a ring of spots near the traveller and sixteen ways to look from each, the one with the
   longest clear sight over dry land. */
function openView() {
  const T = V.terrain,
    wat = V.base && V.base.waterAt,
    wet = (x, z) => wat && wat(x, z) > T.height(x, z) - 0.2,
    x0 = P.x,
    z0 = P.z;
  let best = null;
  for (let q = 0; q < 17; q++) {
    const qa = q * 2.4,
      qr = q ? 14 + q * 7 : 0,
      px = x0 + Math.cos(qa) * qr,
      pz = z0 + Math.sin(qa) * qr;
    if (wet(px, pz)) continue;
    const h0 = T.height(px, pz);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      let v = -qr * 0.1,
        open = true;
      for (const d of [6, 12, 20, 32, 48, 70, 100, 150, 220]) {
        const x = px - Math.sin(a) * d,
          z = pz - Math.cos(a) * d,
          h = T.height(x, z);
        if (d < 110 && wet(x, z)) v -= 14;
        if (h > h0 + 1.2 + d * 0.03) (v -= open && d < 60 ? 40 : 0), (open = false);
        if (open) v += 8;
      }
      if (!best || v > best.v) best = { v, x: px, z: pz, yaw: a };
    }
  }
  return best || { x: x0, z: z0, yaw: P.yaw };
}
const jump = (group, n, pick) => {
  const p = R.places(V.S).filter((q) => q.group === group && (!pick || q.label.includes(pick)))[n || 0];
  return !!p && R.jumpTo(V.S, p.id) !== false;
};
// a camera's way: from a spot, walking `go` metres and turning `turn` (radians) in the time there is
const walk = (from, go, turn, pitch) => (t) => {
  const yaw = from.yaw + turn * (t - 0.5),
    d = go * t;
  return { x: from.x - Math.sin(from.yaw) * d, z: from.z - Math.cos(from.yaw) * d, yaw, pitch: pitch || 0 };
};
const street = (hour, go) => () => {
  if (!jump('Towns')) return null;
  V.S.time = at(hour);
  return () => {
    const me = { x: P.x, z: P.z - 30, yaw: -0.2 };
    return walk(me, go || 14, 1.2, 0.03);
  };
};
const land = (pick, hour, storm) => () => {
  if (!jump('Regions', 0, pick)) return null;
  V.S.time = at(hour);
  V.S.weather.storm = !!storm;
  return () => walk(openView(), 40, 0.9, -0.03);
};
// (commission 15) in the thick of a wood: the tile with the most trees about it
const thicket = (hour, storm) => () => {
  if (!jump('Regions', 0)) return null;
  const S = V.S,
    t = R.mapOf(S, S.area).terrain;
  let best = null;
  for (let y = 3; y < R.H - 3; y++)
    for (let x = 3; x < R.W - 3; x++) {
      let n = t[y * R.W + x] === 3 ? 0 : -99;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) n += t[(y + j) * R.W + x + i] === 3 ? 1 : 0;
      if (!best || n > best.n) best = { n, x, y };
    }
  S.player.x = best.x;
  S.player.y = best.y;
  S.time = at(hour);
  S.weather.storm = !!storm;
  return () => walk({ x: P.x, z: P.z, yaw: 0.4 }, 26, 1.6, 0.02);
};
// (commission 16) the first feast there is, from the edge of the square, with everybody dancing
const feast = (hour) => () => {
  if (!jump('Towns')) return null;
  const S = V.S,
    t = R.curTown(S);
  let d = 1;
  while (d < 60 && !R.feastDay(S, t, d)) d++;
  if (d === 60) return null;
  S.time = d * 1440 + at(hour);
  // the well stands in the middle of the middle tile, and the camera goes a quarter round it
  const c = 18.5 * TOWN_TS - (R.W * TOWN_TS) / 2;
  return () => (t) => {
    const a = -0.7 + t * 1.5;
    return { x: c + Math.sin(a) * 11, z: c + Math.cos(a) * 11, yaw: a, pitch: -0.06 };
  };
};
// ...and the evening on which the most strangers sit in an inn, from its door
const fullInn = (hour) => () => {
  const S = V.S,
    inns = R.places(S).filter((q) => q.group === 'Houses' && /inn/i.test(q.label));
  if (!inns.length || R.jumpTo(S, inns[0].id) === false) return null;
  let best = { n: -1, t: S.time };
  for (let d = 0; d < 12; d++) {
    S.time = d * 1440 + at(hour);
    const c = R.crowdIn(S, S.area),
      n = c ? c.folk.length : 0;
    if (n > best.n) best = { n, t: S.time };
  }
  S.time = best.t;
  return () => (t) => ({ x: P.x, z: P.z, yaw: P.yaw + Math.sin(t * Math.PI * 2) * 0.9, pitch: -0.12 });
};
// (commission 17) in the great building of a town: on floor n, going from tile (x, y) of its plan toward (x1, y1), looking `way`
const great = (hour, roof) => () => {
  if (!jump('Towns')) return null;
  const S = V.S,
    b = R.buildingsOf(S, S.area).find((q) => q.great && q.kind === 'elder');
  if (!b) return null;
  S.time = at(hour);
  S.player.x = b.door.ox;
  S.player.y = b.door.oy;
  if (!R.move(S, b.door.x - b.door.ox, b.door.y - b.door.oy)) return null;
  const L = Object.values(R.floorsOf(S, S.areas[S.area].town, b)).find((F) => (roof ? F.sky : !F.n)),
    ts = TOWN_TS / 3,
    at0 = (i) => (i + 0.5) * ts - (R.W * ts) / 2;
  if (!roof) {
    const from = { x: at0(L.entry.x), z: at0(L.entry.y - 1), yaw: 0 };
    return () => walk(from, 9, 0.9, 0.25);
  }
  // a quarter round, from the open tile of the roof nearest the front
  let best = null;
  for (let k = 0; k < R.W * R.H; k++) if (L.terrain[k] === R.FLOOR) best = { x: k % R.W, y: Math.floor(k / R.W) };
  S.player.x = best.x;
  S.player.y = best.y;
  R.climb(S, L.n);
  return () => (t) => ({ x: at0(best.x), z: at0(best.y), yaw: Math.PI + (t - 0.5) * 2.4, pitch: -0.12 });
};
// name, the world, what to do in it: gives a function which, once all is built, gives the camera's way
const SCENES = [
  { name: 'Open land, afternoon', seed: 11, make: land('Moor', 15) },
  { name: 'Forest, morning', seed: 11, make: land('Taiga', 9) },
  { name: 'Evening, far sight', seed: 11, make: land('Salt', 19.2) },
  { name: 'Storm', seed: 222, make: land('(1, 1)', 13, true) },
  { name: 'Green land, day', seed: 12, set: { land: 'temperate' }, make: land('', 14) },
  { name: 'Green wood, rain', seed: 12, set: { land: 'temperate' }, make: thicket(11, true), parts: true },
  { name: 'Town, day', seed: 11, make: street(13), parts: true },
  { name: 'Town, night', seed: 11, make: street(22) },
  // on foot: at every tile what can change is put out anew, as when you play (the other scenes only glide by)
  { name: 'Town, on foot', seed: 11, make: street(13, 28), steps: true },
  {
    name: 'A room',
    seed: 11,
    make: () => {
      if (!jump('Houses', 2)) return null;
      V.S.time = at(11);
      return () => (t) => ({ x: P.x, z: P.z, yaw: t * Math.PI * 2, pitch: -0.12 });
    },
  },
  {
    name: 'A dungeon',
    seed: 31,
    make: () => (jump('Below') ? () => (t) => ({ x: P.x, z: P.z, yaw: P.yaw0 + t * Math.PI * 2, pitch: -0.05 }) : null),
  },
  // commission 16: as many people as there ever are
  { name: 'A feast in the square', seed: 11, set: { folk: 'afronauts', cond: 'none' }, make: feast(20.5) },
  { name: 'A full inn', seed: 11, set: { folk: 'burghers', cond: 'none' }, make: fullInn(20) },
  // commission 17: a high room full of light, and the dearest view there is
  { name: 'Inside a great building', seed: 11, set: { folk: 'curves', land: 'temperate', cond: 'none' }, make: great(15.5) },
  { name: 'From its roof', seed: 11, set: { folk: 'curves', land: 'temperate', cond: 'none' }, make: great(16, true) },
];

/* ---------- measuring ---------- */
const frame = () => new Promise((done) => requestAnimationFrame(done)),
  wait = (ms) => new Promise((done) => setTimeout(done, ms)),
  sorted = (a) => Float64Array.from(a).sort(),
  part = (a, q) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0),
  ms = (v) => v.toFixed(1);
// wait until the graphics chip has done all it was given: reading one point back makes it finish
const px = new Uint8Array(4);
const settle = () => {
  const gl = renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
};
const RUN = { on: false, stop: false, way: null, t: 0, sync: false, cost: [], work: [] };
// called by the frame loop (run.js) round the drawing of every frame while the benchmark runs
function benchBefore() {
  if (!RUN.way) return;
  const c = RUN.way(RUN.t);
  P.x = c.x;
  P.z = c.z;
  P.yaw = c.yaw;
  P.pitch = c.pitch;
  if (V.terrain) P.y = V.terrain.height(P.x, P.z) + EYE;
  RUN.t0 = performance.now();
}
function benchAfter() {
  RUN.was = RUN.took || 0;
  RUN.took = performance.now() - RUN.t0;
  if (!RUN.sync) return;
  RUN.work.push(performance.now() - RUN.t0);
  settle();
  RUN.cost.push(performance.now() - RUN.t0);
}
// the whole cost of some frames along the way, each waited for; RUN.work: our own part of it, before the chip is done
async function weigh(n, most) {
  RUN.cost = [];
  RUN.work = [];
  RUN.sync = true;
  const c0 = performance.now();
  for (let i = 0; i < n && !RUN.stop && performance.now() - c0 < most; i++) (RUN.t = i / n), await frame();
  RUN.sync = false;
  return sorted(RUN.cost);
}
/* FLAT OUT: so many frames drawn one after the other with no wait between, then waited for once: the time each takes when phone and
   graphics chip both work as hard as they can. Between frames that are waited for one by one a phone finds time to rest, and lets
   its chip run slower: less to draw is then not less time, and what a part costs cannot be seen. */
const VIEWS = [0.15, 0.5, 0.85]; // where along the way
function flatOut(n) {
  const t0 = performance.now();
  for (let i = 0; i < n; i++) {
    RUN.t = VIEWS[Math.floor((i / n) * VIEWS.length)];
    benchBefore();
    RUN.draw();
  }
  settle();
  return (performance.now() - t0) / n;
}
const middle = (a) => part(sorted(a), 0.5);
/* What a frame's cost is made of: flat out, with one thing left out at a time. What is then saved is what that thing costs. All
   the ways are gone through in turn, several times over, each beside the whole picture, so that a phone growing warm weighs on
   all alike; how far the middle turns lie apart says how much to believe. Gives { whole, parts: [[name, saved, give or take]] }. */
async function partsOf(secs) {
  const hurried = secs < 1, // (the test)
    turns = hurried ? 1 : 5,
    each = hurried ? 3 : 6, // (six: once round for all three boxes of shadow, shadows.js)
    map = renderer.shadowMap,
    was = renderer.getPixelRatio(),
    size = (k) => (renderer.setPixelRatio(was * k), renderer.setSize(window.innerWidth, window.innerHeight, false)),
    keep = { air: Q.air, auto: map.autoUpdate },
    never = () => false;
  // Put out of the picture by what the drawing asks of each model, as `visible` and the layers are set anew by the game itself
  // whenever the view turns.
  const leave = (which) => {
    const gone = [];
    return [
      () => {
        const far = (o) => !!o && (!!o.userData.farLand || far(o.parent));
        scene.traverse((o) => {
          if ((o.isMesh || o.isPoints || o.isSprite) && which(o, far(o))) (o.layers.test = never), gone.push(o);
        });
      },
      () => {
        for (const o of gone.splice(0)) delete o.layers.test;
      },
    ];
  };
  const ways = [
    ['half the points', () => size(0.707), () => size(1)],
    ['shadows', () => ((map.autoUpdate = false), (map.needsUpdate = false)), () => (map.autoUpdate = keep.auto)],
    ['grass', ...leave((o) => o.userData.turf)],
    ['trees and plants', ...leave((o, far) => o.isInstancedMesh && !o.userData.turf && !o.userData.roadEdge && !far)],
    ['far country', ...leave((o, far) => far || o.userData.farGround)],
  ];
  if (keep.air) ways.push(['air', () => (Q.air = false), () => (Q.air = keep.air)]);
  if (V.S.weather.storm) ways.push(['what falls', ...leave((o) => o.name === 'falling')]);
  const whole = [],
    saved = ways.map(() => []);
  const weighed = async (off, on) => {
    try {
      if (off) off();
      flatOut(1); // (pictures of a new size and new shaders are made here, not in what is timed)
      await frame();
      return flatOut(each);
    } finally {
      if (on) on();
    }
  };
  let before = await weighed(); // (the whole picture between any two ways serves both)
  for (let k = 0; k < turns && !RUN.stop; k++)
    for (let i = 0; i < ways.length && !RUN.stop; i++) {
      const w = (i + k) % ways.length,
        without = await weighed(ways[w][1], ways[w][2]),
        after = await weighed();
      whole.push(after);
      saved[w].push((before + after) / 2 - without);
      before = after;
    }
  return {
    whole: middle(whole),
    parts: ways.map(([name], i) => {
      const a = sorted(saved[i]);
      return [name, part(a, 0.5), (part(a, 0.75) - part(a, 0.25)) / 2]; // (give or take: the middle half of the turns)
    }),
  };
}
/* What held the picture up, when it stood still for long: our own drawing, something else that kept the page busy (the
   browser tidying its memory, say), new shaders, or the page being out of sight; none of these: the phone or its graphics. */
const BUSY = [];
let hid = 0;
function watch() {
  const onHide = () => document.hidden && hid++;
  document.addEventListener('visibilitychange', onHide);
  let o = null;
  try {
    o = new PerformanceObserver((l) => l.getEntries().forEach((e) => BUSY.push([e.startTime, e.duration])));
    o.observe({ entryTypes: ['longtask'] });
  } catch (e) {}
  return () => (document.removeEventListener('visibilitychange', onHide), o && o.disconnect());
}
const shaders = () => (renderer.info.programs || []).length;
async function whyHeld(h) {
  await wait(60); // (the browser tells of a long task a little later)
  const busy = BUSY.reduce((n, [t, d]) => n + Math.max(0, Math.min(t + d, h.to) - Math.max(t, h.from)), 0);
  return (
    Math.round(h.ms) +
    ' ms, ' +
    (h.at / 1000).toFixed(1) +
    ' s in: our drawing ' +
    Math.round(h.work) +
    ' ms, page busy ' +
    Math.round(busy) +
    ' ms, new shaders ' +
    h.made +
    ', page hidden ' +
    (h.hid ? 'yes' : 'no')
  );
}
async function fly(scene, enter, secs, say) {
  const t0 = performance.now(),
    s = R.newGame(scene.seed, {}, scene.set);
  R.setTheme(s, null);
  s.weather.storm = false;
  s.weather.changeAt = 1e9;
  R.setGodMode(s, true);
  RUN.way = null;
  enter(s);
  s.creatures.forEach((c) => (c.cool = 999));
  const make = scene.make();
  if (!make) return null;
  RUN.refresh();
  P.yaw0 = P.yaw;
  const build = performance.now() - t0,
    way = make();
  // everything is drawn once from all along the way before it is timed: shaders made, textures sent
  for (let i = 0; i <= 8 && !RUN.stop; i++) (RUN.t = i / 8), (RUN.way = way), await frame(), await frame();
  settle();
  await wait(250);
  const dts = [];
  let last = 0,
    trod = '',
    held = null,
    made = shaders(),
    hid0 = hid,
    calls = 0,
    tris = 0;
  const begun = performance.now(),
    long = secs * 1000;
  while (!RUN.stop) {
    const now = await frame();
    if (last) dts.push(now - last);
    if (last && now - last > 200 && (!held || now - last > held.ms))
      held = {
        ms: now - last,
        from: last,
        to: now,
        at: last - begun,
        work: Math.max(RUN.took, RUN.was),
        made: shaders() - made,
        hid: hid > hid0,
      };
    made = shaders();
    hid0 = hid;
    last = now;
    calls = Math.max(calls, renderer.info.render.calls);
    tris = Math.max(tris, renderer.info.render.triangles);
    const p = (performance.now() - begun) / long;
    if (p >= 1) break;
    RUN.t = p;
    if (say) say(p);
    if (scene.steps) {
      const tile = Math.floor(P.x / TOWN_TS) + ',' + Math.floor(P.z / TOWN_TS);
      if (tile !== trod) (trod = tile), buildDynamic(true);
    }
  }
  const c = await weigh(24, Math.min(1500, secs * 1000)),
    ours = part(sorted(RUN.work), 0.5),
    flat = [],
    a = sorted(dts),
    turns = secs < 1 ? 1 : 5;
  for (let i = 0; i < turns && !RUN.stop; i++) flat.push(flatOut(6)), await frame();
  const parts = scene.parts && !RUN.stop ? await partsOf(secs) : null;
  return {
    name: scene.name,
    build,
    n: a.length,
    mid: part(a, 0.5),
    p95: part(a, 0.95),
    worst: a.length ? a[a.length - 1] : 0,
    slow: a.length ? dts.filter((d) => d > 34).length / a.length : 0,
    cost: part(c, 0.5),
    ours,
    flat: middle(flat),
    parts,
    held: held && (await whyHeld(held)),
    costWorst: part(c, 0.95),
    calls,
    tris,
  };
}

/* ---------- the device ---------- */
async function device() {
  const gl = renderer.getContext(),
    ext = gl.getExtension('WEBGL_debug_renderer_info'),
    size = renderer.getDrawingBufferSize(new THREE.Vector2());
  let gpu = 'no';
  if (navigator.gpu) {
    try {
      // (asked for no longer than two seconds: some phones never answer)
      const a = await Promise.race([navigator.gpu.requestAdapter(), wait(2000)]);
      gpu = a
        ? 'yes (' +
          [a.info && a.info.vendor, a.info && a.info.architecture, a.isFallbackAdapter && 'software'].filter(Boolean).join(', ') +
          ')'
        : 'offered, but no adapter';
    } catch (e) {
      gpu = 'offered, but failed: ' + e.message;
    }
  }
  let model = '';
  try {
    const h = navigator.userAgentData && (await navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']));
    if (h && h.model) model = h.model + ', ' + navigator.userAgentData.platform + ' ' + h.platformVersion;
  } catch (e) {}
  return [
    'Device: ' + (model ? model + ' | ' : '') + navigator.userAgent,
    'Graphics: ' +
      (ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) +
      ' | WebGL 2 | WebGPU: ' +
      gpu,
    'Screen: ' +
      window.innerWidth +
      ' x ' +
      window.innerHeight +
      ' at ' +
      (window.devicePixelRatio || 1).toFixed(2) +
      ', drawn at ' +
      size.x +
      ' x ' +
      size.y,
  ];
}
// how often the screen asks for a frame, with nothing to draw
async function screenRate() {
  const t = [];
  RUN.idle = true; // (run.js: no picture is drawn meanwhile)
  for (let i = 0; i < 24; i++) t.push(await frame());
  RUN.idle = false;
  return part(sorted(t.slice(1).map((v, i) => v - t[i])), 0.5);
}

/* ---------- the report ---------- */
const kilo = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : Math.round(n / 1e3) + 'k');
const line = (r) =>
  r.name.padEnd(22) +
  (ms(r.mid) + ' ms').padStart(8) +
  (ms(r.p95) + '').padStart(7) +
  (Math.round(r.worst) + '').padStart(6) +
  (Math.round(r.slow * 100) + '%').padStart(6) +
  (ms(r.cost) + '').padStart(8) +
  (ms(r.ours) + '').padStart(6) +
  (ms(r.flat) + '').padStart(7) +
  (r.calls + '').padStart(7) +
  kilo(r.tris).padStart(8) +
  (Math.round(r.build) + '').padStart(7);
function report(head, rate, list, again, rounds, stopped) {
  const m = renderer.info.memory,
    heap = performance.memory ? ', heap ' + Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : '',
    out = [
      'Far Beacon benchmark, ' +
        (typeof GAME_VERSION === 'string' ? GAME_VERSION : '') +
        ', ' +
        MARK +
        (stopped ? ' (stopped early)' : ''),
      ...head,
      'Level: ' +
        Q.label +
        (SET.battery ? ', battery saving on (not used here)' : '') +
        (SET.fell ? ' | the game lowered it by itself from ' + SET.fell : ''),
      'Screen asks for a frame every ' + ms(rate) + ' ms',
      'Start: page to first picture ' +
        (V.firstPicture ? (V.firstPicture / 1000).toFixed(1) + ' s' : 'not known') +
        ', first land built in ' +
        Math.round(PF.first || 0) +
        ' ms',
      '',
      'Scene'.padEnd(22) +
        'middle'.padStart(8) +
        '95%'.padStart(7) +
        'worst'.padStart(6) +
        '>34ms'.padStart(6) +
        'cost'.padStart(8) +
        'ours'.padStart(6) +
        'flat'.padStart(7) +
        'draws'.padStart(7) +
        'tris'.padStart(8) +
        'build'.padStart(7),
      ...list.map(line),
    ];
  if (list.length) {
    const c = list.map((r) => r.cost),
      w = list.reduce((a, b) => (b.cost > a.cost ? b : a));
    out.push(
      '',
      'Dearest scene: ' +
        w.name +
        ', ' +
        ms(w.cost) +
        ' ms a frame. Mean cost ' +
        ms(c.reduce((a, b) => a + b, 0) / c.length) +
        ' ms.',
    );
  }
  for (const r of list)
    if (r.parts)
      out.push(
        r.name +
          ', flat out ' +
          ms(r.parts.whole) +
          ' ms a frame; saved by leaving out: ' +
          r.parts.parts.map(([n, v, d]) => n + ' ' + ms(v) + ' (+-' + ms(d) + ')').join(', '),
      );
  for (const r of list) if (r.held) out.push('Held up in ' + r.name + ': ' + r.held);
  if (again && list[0])
    out.push(
      'First scene again at the end: ' + ms(again.mid) + ' ms, cost ' + ms(again.cost) + ' (was ' + ms(list[0].cost) + ')',
    );
  if (rounds)
    out.push(
      'Ten minutes, round by round (middle/95%/cost ms): ' +
        rounds.map((r) => [ms(r.mid), ms(r.p95), ms(r.cost)].join('/')).join('  '),
    );
  out.push('In memory: ' + m.geometries + ' models, ' + m.textures + ' textures' + heap);
  return out.join('\n');
}

/* ---------- running it ---------- */
const CSS =
  'position:fixed;inset:0;z-index:45;display:flex;flex-direction:column;justify-content:flex-end;padding:16px;touch-action:none;';
/* hooks: { enter, refresh, restore } from ui.js, which may know both this and the run. long: the ten minutes' run. */
async function runBenchmark(hooks, long) {
  if (RUN.on) return;
  Object.assign(RUN, { on: true, stop: false, way: null, sync: false, refresh: hooks.refresh, draw: hooks.draw });
  const mine = { S: V.S, P: Object.assign({}, P) },
    label = el('span', { text: 'Benchmark' }),
    stop = el('button', { type: 'button', text: 'Stop' }),
    bar = el('div', null, [label, stop]),
    veil = el('div', { id: 'bench-veil', 'data-notheme': '1' }, [bar]);
  veil.style.cssText = CSS;
  bar.style.cssText =
    'display:flex;justify-content:space-between;align-items:center;gap:12px;background:#1d2430e8;color:#eef;border-radius:10px;padding:8px 12px;font:13px/1.4 system-ui,sans-serif';
  stop.addEventListener('click', () => (RUN.stop = true));
  document.body.appendChild(veil);
  // nothing but the picture on the screen
  const bare = el('style', { text: 'body > *:not(#c):not(#bench-veil) { visibility: hidden !important; }' });
  document.head.appendChild(bare);
  const list = [],
    failed = [];
  let head = [],
    rate = 0,
    again = null,
    rounds = null,
    lock = null;
  V.bench = RUN;
  const watched = autoQuality(null, false),
    unwatch = watch();
  try {
    try {
      lock = navigator.wakeLock && (await navigator.wakeLock.request('screen'));
    } catch (e) {}
    label.textContent = 'Benchmark: looking at the device';
    head = await device();
    rate = await screenRate();
    const secs = SET.benchSecs || 4;
    for (let i = 0; i < SCENES.length && !RUN.stop; i++) {
      label.textContent = 'Benchmark ' + (i + 1) + ' of ' + SCENES.length + ': ' + SCENES[i].name;
      await frame();
      const r = await fly(SCENES[i], hooks.enter, secs);
      if (r && !RUN.stop) list.push(r);
      else if (!RUN.stop) failed.push(SCENES[i].name);
    }
    if (long) {
      // round and round, two scenes, for ten minutes
      rounds = [];
      const end = performance.now() + 600000;
      while (!RUN.stop && performance.now() < end) {
        label.textContent = 'Long run: ' + Math.max(1, Math.ceil((end - performance.now()) / 60000)) + ' minutes to go';
        const r = await fly(SCENES[rounds.length % 2 ? 4 : 0], hooks.enter, 26);
        if (r) rounds.push(r);
      }
    } else if (!RUN.stop) {
      label.textContent = 'Benchmark: the first scene again';
      again = await fly(SCENES[0], hooks.enter, secs);
    }
  } finally {
    const stopped = RUN.stop;
    Object.assign(RUN, { on: false, way: null, sync: false });
    const text = report(head, rate, list, again, rounds, stopped) + (failed.length ? '\nNot found: ' + failed.join(', ') : '');
    if (lock) lock.release().catch(() => {});
    unwatch();
    veil.remove();
    bare.remove();
    hooks.restore(mine.S, mine.P); // (while V.bench stands, so that nothing of it is saved)
    V.bench = null;
    autoQuality(null, watched);
    hooks.show(text);
  }
}
export { runBenchmark, benchBefore, benchAfter, SCENES as BENCH_SCENES };
