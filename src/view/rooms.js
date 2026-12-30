/* The insides of buildings (commission 7: the interiors piece). The rules give a house as a layout (rules/houses.js):
   a grid three tiles to a town tile, the room each tile belongs to, the inner walls with their doorways, and the door.
   Here it becomes a room in the style: a floor of boards (beaten earth in a poor house, stone in a temple or a hall),
   walls of plaster, logs or stone by the climate and the town, a beamed ceiling, door frames, and windows: sky and
   hills by day, the night's blue after dark, and the sun through those on its side lying in panes across the floor. The walls stand a little inside the building's outer walls, so nothing of the
   outside (its windows, posts and beams) shows within. One group a house, kept, a few draw calls.
   A house's grid lies over the town's: its tile (0, 0) is the town tile (ox, oy). houseOrigin gives where the middle
   of its grid lies in the town's frame, so the view can stand it exactly where the building is. */
import { whole } from './ahead.js';
import * as THREE from 'three';
import { R, TOWN_TS } from './ctx.js';
import { P, kit, kitMat, raw } from './kit.js';
import { surface } from './paint.js';
import { NIGHT, face } from './houseparts.js';
import { insideOf } from './folk/inside.js';
import { hallG, hallReady } from './folk/halls/room.js';
import { hallFor } from './folk/halls/index.js';
import { patch } from './cel.js';
import { grid, sculpt } from './shape.js';
import { rnd } from './paint.js';
import { Q } from './quality.js';
import { addOutline } from './outline.js';
import { MUSIC_KEYS } from './sound.js';
import { store } from './stores.js';

// each kind of room has its own tune (content/music.js): a hall's march, a temple's chorale, a rich house's minuet
const TUNES = { elder: 'hall', temple: 'temple', inn: 'inn', shop: 'shop', smith: 'smithy', mapmaker: 'library' };
MUSIC_KEYS.push((S, rec) => {
  if (rec.kind !== 'house') return null;
  const L = R.houseOf(S, S.area);
  if (!L) return 'in:home';
  return 'in:' + (L.empty ? 'abandoned' : TUNES[L.kind] || (L.grade >= 2 ? 'rich' : 'home'));
});

const HT = TOWN_TS / 3, // metres a house tile
  HH = (R.W * HT) / 2,
  TH = (R.W * TOWN_TS) / 2,
  INSET = 0.45, // the walls' faces stand this far inside the building's block
  CEIL = 2.9,
  BOARDS = 0.09; // how high the floor lies in the house's own frame: what stands in a house stands on it (over the town's ground, which goes on under it)
// where the middle of a house's grid lies, in the town's frame (metres from the town's middle)
const houseOrigin = (L) => ({ x: (L.ox + R.W / 6) * TOWN_TS - TH, z: (L.oy + R.W / 6) * TOWN_TS - TH });
const tileC = (i) => (i + 0.5) * HT - HH;

const LOOKS = {
  // walls and floor by climate, then by the building
  temperate: { wall: 'plaster', wcol: '#e8dcc0', floor: 'wood', fcol: '#a87e56' },
  cold: { wall: 'logs', wcol: '#c09060', floor: 'wood', fcol: '#9a7450' },
  wet: { wall: 'stone', wcol: '#a8a294', floor: 'wood', fcol: '#7a5c40' },
  hot: { wall: 'adobe', wcol: '#d8b48a', floor: 'tiles', fcol: '#b8704a' },
  steppe: { wall: 'plaster', wcol: '#d8c8a0', floor: 'dirt', fcol: '#a08060' },
  ashen: { wall: 'stone', wcol: '#8a8278', floor: 'stone', fcol: '#6a625a' },
};
function lookOf(L) {
  const lk = Object.assign({}, LOOKS[L.climate] || LOOKS.temperate);
  if (L.kind === 'temple' || L.kind === 'elder') Object.assign(lk, { floor: 'stone', fcol: '#b8b0a0' });
  if (L.grade === 0 && L.kind === 'house') Object.assign(lk, { floor: 'dirt', fcol: '#8a7058' });
  if (L.empty) lk.wcol = '#a89c88';
  return lk;
}
/* What is seen through a window from inside, pane by pane: by day a bright sky over pale hills, at night deep blue. */
let PANE = null;
function paneMat() {
  if (PANE) return PANE;
  PANE = patch(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'pane', (sh) => {
    sh.uniforms.gNight = NIGHT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vG;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = uv;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vG;\nuniform float gNight;')
      .replace(
        '#include <color_fragment>',
        `float hl = 1.28 + 0.07 * sin(vG.x * 2.3 + 1.0) + 0.03 * sin(vG.x * 7.0);
vec3 pd = mix(vec3(0.63, 0.75, 0.62), mix(vec3(0.95, 0.97, 0.94), vec3(0.74, 0.87, 0.96), step(1.62 + 0.05 * sin(vG.x * 5.0), vG.y)), step(hl, vG.y));
vec3 pn = mix(vec3(0.07, 0.10, 0.17), vec3(0.13, 0.18, 0.33), step(hl, vG.y));
diffuseColor.rgb = mix(pd, pn, smoothstep(0.3, 0.7, gNight));`,
      );
  });
  PANE.dispose = () => {};
  return PANE;
}
// the sun through a window: its panes laid out on the floor, gone at night
let SUNNY = null;
function sunnyMat() {
  if (SUNNY) return SUNNY;
  SUNNY = patch(
    new THREE.MeshBasicMaterial({
      color: 0xffe2a6,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
    'sunny',
    (sh) => {
      sh.uniforms.gNight = NIGHT;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float gNight;')
        .replace('#include <color_fragment>', 'diffuseColor.a = 0.3 * (1.0 - smoothstep(0.1, 0.5, gNight));');
    },
  );
  SUNNY.dispose = () => {};
  return SUNNY;
}
const SUN = { x: 160 / 230, z: -190 / 230 }; // how far the room's sun (light.js) carries a point as it falls a metre
// furniture that would stand before a window: half its width
const TALL = {
  hearth: 0.85,
  shelf: 0.55,
  cupboard: 0.55,
  bookcase: 0.6,
  tapestry: 0.85,
  forge: 0.75,
  rack: 0.6,
  loom: 0.7,
  bench_w: 0.7,
  robes: 0.65,
  drying: 0.6,
  nets: 0.75,
  sideboard: 0.7,
  curtain: 0.65,
  stove: 0.45,
};
const CURTAINS = ['#b0483c', '#4a6e96', '#c89a3c', '#5f8a52', '#8a4a6a'];
const BUILT = store('rooms', 12);
/* A house's room, as a group in the house's own frame (its grid's middle at the origin). */
const keyOf = (S, id, own) => [id, S.seed, Q.label, own ? JSON.stringify(own) : ''].join('|');
const isHall = (L) => L.great && hallFor(L.great);
const houseReady = (S, id, L) => (isHall(L) ? hallReady(S, id) : BUILT.has(keyOf(S, id, insideOf(S, id, L))));
const houseGroup = (S, id, L) => whole(houseG(S, id, L));
// (a little at a time, for a house come upon in walking: scene.js, openRoom)
function* houseG(S, id, L) {
  if (isHall(L)) return yield* hallG(S, id, L); // (commission 17)
  const own = insideOf(S, id, L), // walls, floor and windows in the manner of the people whose house it is (folk/inside.js)
    key = keyOf(S, id, own);
  if (BUILT.has(key)) return BUILT.get(key);
  const lk = Object.assign(lookOf(L), own),
    walls = kit(),
    floor = kit(),
    ceil = kit(),
    wood = kit(),
    cloth = kit(),
    pane = kit(),
    glow = kit(),
    ks = { wood, cloth, pane, glow },
    sunny = [],
    sunSpots = [], // (motes.js)
    dice = rnd((S.seed ^ (id.length * 7919) ^ (L.ox * 131 + L.oy * 17)) >>> 0),
    curtain =
      L.empty || L.grade === 0 || L.kind === 'temple' || L.kind === 'smith' || (own && !own.curtain)
        ? null
        : own
          ? own.curtain
          : CURTAINS[Math.floor(dice() * CURTAINS.length)],
    W = R.W,
    cells = L.cells;
  // the footprint
  let x0 = W,
    y0 = W,
    x1 = -1,
    y1 = -1;
  for (let k = 0; k < W * W; k++)
    if (cells[k] >= 0) {
      const x = k % W,
        y = Math.floor(k / W);
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  const left = x0 * HT - HH + INSET,
    right = (x1 + 1) * HT - HH - INSET,
    top = y0 * HT - HH + INSET,
    bot = (y1 + 1) * HT - HH - INSET,
    cx = (left + right) / 2,
    cz = (top + bot) / 2,
    w = right - left,
    d = bot - top;
  floor.add(P.box(w + 0.6, 0.1, d + 0.6), lk.fcol, { x: cx, y: 0.04, z: cz }, { uv: 1.0, jitter: 0.04 });
  ceil.add(P.box(w + 0.6, 0.12, d + 0.6), own ? own.ccol : '#9a7450', { x: cx, y: CEIL + 0.06, z: cz }, { uv: 2 });
  if (own && own.ceiling) own.ceiling(ks, w, d, cx, cz);
  if (own && own.below && !L.empty) own.below(ks, w, d, cx, cz);
  // beams across the shorter span
  const along = w < d;
  for (
    let i = 1, n = own && !own.beam ? 0 : Math.max(2, Math.round((along ? d : w) / (own && own.round ? 0.8 : 1.6)));
    i < n;
    i++
  ) {
    const o = (along ? top : left) + (i * (along ? d : w)) / n;
    wood.add(
      own && own.round
        ? raw(P.cyl(0.09, 0.09, along ? w : d, 7))[along ? 'rotateZ' : 'rotateX'](Math.PI / 2)
        : P.box(along ? w : 0.2, 0.24, along ? 0.2 : d),
      own ? own.beam : '#6a4a32',
      along ? { x: cx, y: CEIL - 0.11, z: o } : { x: o, y: CEIL - 0.11, z: cz },
    );
  }
  // the outer walls, with the door's gap and windows
  const door = L.entry,
    doorX = tileC(door.x),
    doorZ = tileC(door.y),
    T = 0.14; // a wall's thickness
  /* A window seen from inside, at q along a wall that lies at `at`; s: which way the room is. */
  const WW = 0.86,
    WH = 1.0,
    WY = 1.58;
  const windowIn = (horiz, at, q, s) => {
    const put = (k, g, c, u, y, out, o) =>
      k.add(g, c, horiz ? { x: q + u, y, z: at + s * out } : { x: at + s * out, y, z: q + u, ry: Math.PI / 2 }, o);
    if (own)
      own.windowOn(
        face(horiz ? q : at + (s * T) / 2, horiz ? at + (s * T) / 2 : q, horiz ? (s > 0 ? 0 : Math.PI) : (s * Math.PI) / 2),
        ks,
        { w: WW, h: WH, y: WY },
      );
    else {
      put(pane, new THREE.PlaneGeometry(WW, WH), 0xffffff, 0, WY, T / 2 + 0.006, { edge: 0 });
      for (const e of [-1, 1])
        put(wood, P.box(0.09, WH + 0.1, 0.1), '#8a6038', (e * (WW + 0.08)) / 2, WY, T / 2 + 0.02, { along: true });
      put(wood, P.box(WW + 0.3, 0.11, 0.12), '#8a6038', 0, WY + WH / 2 + 0.05, T / 2 + 0.03, { along: true });
      put(wood, P.box(WW + 0.34, 0.06, 0.26), '#9a7048', 0, WY - WH / 2 - 0.03, T / 2 + 0.1, { along: true });
      put(wood, P.box(0.04, WH, 0.05), '#8a6038', 0, WY, T / 2 + 0.02, { along: true });
      put(wood, P.box(WW, 0.04, 0.05), '#8a6038', 0, WY + 0.1, T / 2 + 0.02, { along: true });
    }
    if (curtain && !Q.lite) {
      put(wood, P.box(WW + 0.66, 0.035, 0.035), '#5a3a24', 0, WY + WH / 2 + 0.17, T / 2 + 0.13, { along: true });
      for (const e of [-1, 1])
        put(
          cloth,
          grid(5, 10, false, (r, c) => {
            const u = c / 10,
              y = [0.68, 0.3, -0.05, -0.35, -0.72][r],
              pinch = [1, 0.9, 0.62, 0.8, 0.95][r];
            return [e * (0.74 - 0.36 * u * pinch), y, Math.sin(u * Math.PI * 5) * 0.025];
          }),
          curtain,
          0,
          WY,
          T / 2 + 0.13,
          { edge: 0, uv: 0.9 },
        );
      if (dice() < 0.4) {
        // a plant in a pot on the sill
        put(cloth, P.cyl(0.07, 0.05, 0.12, 9), '#b8683c', 0.18, WY - WH / 2 + 0.06, T / 2 + 0.13, { edge: 0 });
        for (let i = 0; i < 7; i++)
          put(
            cloth,
            sculpt(6, 4, (a, b, c) => [
              a * 0.05 + Math.sin(i * 2.4) * 0.07,
              b * 0.04 + 0.05 + (i % 3) * 0.04,
              c * 0.05 + Math.cos(i * 2.4) * 0.05,
            ]),
            i % 3 ? '#5a8a44' : '#74a452',
            0.18,
            WY - WH / 2 + 0.12,
            T / 2 + 0.13,
            { edge: 0 },
          );
      }
    }
    // on the sunny side, its light on the floor: each of the four panes, as far in as the sun carries it
    if ((horiz ? SUN.z * s : SUN.x * s) <= 0) return;
    sunSpots.push(
      horiz
        ? [q, WY, at + s * 0.15, q + SUN.x * WY, at + s * 0.1 + SUN.z * WY]
        : [at + s * 0.15, WY, q, at + s * 0.1 + SUN.x * WY, q + SUN.z * WY],
    );
    const cell = (x, z) => cells[Math.floor((z + HH) / HT) * W + Math.floor((x + HH) / HT)],
      land = (u, y) => (horiz ? [q + u + SUN.x * y, at + s * 0.1 + SUN.z * y] : [at + s * 0.1 + SUN.x * y, q + u + SUN.z * y]),
      home = horiz ? cell(q, at + s * 0.4) : cell(at + s * 0.4, q);
    for (const [y0, y1] of [
      [WY - WH / 2 + 0.03, WY + 0.08],
      [WY + 0.12, WY + WH / 2 - 0.02],
    ])
      for (const [u0, u1] of [
        [-WW / 2 + 0.04, -0.03],
        [0.03, WW / 2 - 0.04],
      ]) {
        const c = [land(u0, y0), land(u1, y0), land(u1, y1), land(u0, y1)];
        if (c.every(([x, z]) => cell(x, z) === home && x > left + 0.1 && x < right - 0.1 && z > top + 0.1 && z < bot - 0.1))
          for (const i of [0, 1, 2, 0, 2, 3]) sunny.push(c[i][0], 0.103, c[i][1]);
      }
  };
  const wallLine = (ax, az, bx, bz, gaps, windows) => {
    // a straight wall from a to b (one of x or z the same), with gaps [centre, width] along it
    const horiz = az === bz,
      lo = horiz ? Math.min(ax, bx) : Math.min(az, bz),
      hi = horiz ? Math.max(ax, bx) : Math.max(az, bz),
      cuts = gaps.slice().sort((a, b) => a[0] - b[0]);
    let p = lo;
    // a frame on the face of this wall that looks to side s, at m along it
    const facing = (m, s) => face(horiz ? m : ax + (s * T) / 2, horiz ? az + (s * T) / 2 : m, horiz ? (s > 0 ? 0 : Math.PI) : (s * Math.PI) / 2); // prettier-ignore
    const piece = (from, to, y0, y1) => {
      if (to - from < 0.02) return;
      const m = (from + to) / 2,
        len = to - from;
      walls.add(
        P.box(horiz ? len : T, y1 - y0, horiz ? T : len),
        lk.wcol,
        horiz ? { x: m, y: (y0 + y1) / 2, z: az } : { x: ax, y: (y0 + y1) / 2, z: m },
        { uv: 2.2, shade: (yy) => 0.86 + 0.14 * yy },
      );
      if (own && !L.empty)
        for (const s of windows ? [Math.sign(horiz ? cz - az : cx - ax)] : [-1, 1]) own.wallOn(facing(m, s), ks, len, y0 === 0);
    };
    for (const [c, gw] of cuts) {
      piece(p, c - gw / 2, 0, CEIL);
      piece(c - gw / 2, c + gw / 2, 2.15, CEIL); // the lintel over a doorway
      if (own && own.over && !L.empty) own.over(facing(c, windows ? Math.sign(horiz ? cz - az : cx - ax) : 1), ks);
      // the frame
      for (const sg of [-1, 1])
        wood.add(
          P.box(horiz ? 0.1 : T + 0.06, 2.15, horiz ? T + 0.06 : 0.1),
          own ? own.frame : '#7a5636',
          horiz ? { x: c + (sg * gw) / 2, y: 1.075, z: az } : { x: ax, y: 1.075, z: c + (sg * gw) / 2 },
        );
      wood.add(
        P.box(horiz ? gw + 0.2 : T + 0.06, 0.12, horiz ? T + 0.06 : gw + 0.2),
        own ? own.frame : '#7a5636',
        horiz ? { x: c, y: 2.15, z: az } : { x: ax, y: 2.15, z: c },
      );
      p = c + gw / 2;
    }
    piece(p, hi, 0, CEIL);
    // a skirting board along the foot, and a rail under the ceiling
    for (const [y, h, t] of [
      [0.07, 0.14, T + 0.05],
      [CEIL - 0.07, 0.12, T + 0.07],
    ]) {
      let q = lo;
      for (const [c, gw] of cuts.concat([[hi + 0.5, 1]])) {
        const to = y < 1 ? c - gw / 2 : hi;
        if (to - q > 0.05)
          wood.add(
            P.box(horiz ? to - q : t, h, horiz ? t : to - q),
            own ? own.trim : '#6a4a32',
            horiz ? { x: (q + to) / 2, y, z: az } : { x: ax, y, z: (q + to) / 2 },
            { along: true },
          );
        q = c + gw / 2;
        if (y > 1) break;
      }
    }
    if (windows)
      for (let q = lo + 1.4; q < hi - 1.2; q += 2.8) {
        // clear of the doorways, and not behind a hearth or a tall piece of furniture: moved along a little if need be
        const shut = (q) =>
          q < lo + 0.75 ||
          q > hi - 0.75 ||
          cuts.some(([c, gw]) => Math.abs(q - c) < gw / 2 + 0.9) ||
          (L.things || []).some((t) => {
            const tx = tileC(t.x) + (t.px || 0) * HT,
              tz = tileC(t.y) + (t.pz || 0) * HT;
            return (
              TALL[t.k] &&
              Math.abs((horiz ? tz : tx) - (horiz ? az : ax)) < 1 &&
              Math.abs((horiz ? tx : tz) - q) < TALL[t.k] + 0.55
            );
          });
        const w = [0, 0.45, -0.45, 0.9, -0.9].map((o) => q + o).find((v) => !shut(v));
        if (w !== undefined) windowIn(horiz, horiz ? az : ax, w, horiz ? Math.sign(cz - az) : Math.sign(cx - ax));
      }
  };
  const gapOn = (side) => (L.side === side ? [[side === 'n' || side === 's' ? doorX : doorZ, 1.1]] : []);
  wallLine(left, top, right, top, gapOn('n'), true);
  yield;
  wallLine(left, bot, right, bot, gapOn('s'), true);
  yield;
  wallLine(left, top, left, bot, gapOn('w'), true);
  yield;
  wallLine(right, top, right, bot, gapOn('e'), true);
  yield;
  // inner walls: where a tile of one room meets the next, with the doorways the rules opened in them
  const lines = new Map(); // a wall line's key -> { horiz, at, from, to, gaps }
  for (let k = 0; k < W * W; k++) {
    if (cells[k] < 0) continue;
    const x = k % W,
      y = Math.floor(k / W);
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
    ]) {
      const n = k + dy * W + dx;
      if (cells[n] < 0 || cells[n] === cells[k]) continue;
      const horiz = dy === 1,
        at = horiz ? (y + 1) * HT - HH : (x + 1) * HT - HH,
        key = (horiz ? 'h' : 'v') + at.toFixed(2),
        e = lines.get(key) || { horiz, at, from: Infinity, to: -Infinity, gaps: [] };
      const a = (horiz ? x : y) * HT - HH;
      e.from = Math.min(e.from, a);
      e.to = Math.max(e.to, a + HT);
      // a doorway: the rules opened this tile of the inner wall
      if (L.open.some(([t, ox, oy]) => (t === k || t === n) && ox === dx && oy === dy && t !== L.open[0][0]))
        e.gaps.push([a + HT / 2, 1.1]);
      lines.set(key, e);
    }
  }
  for (const e of lines.values()) {
    const from = Math.max(e.from, e.horiz ? left : top),
      to = Math.min(e.to, e.horiz ? right : bot);
    if (e.horiz) wallLine(from, e.at, to, e.at, e.gaps, false);
    else wallLine(e.at, from, e.at, to, e.gaps, false);
    yield;
  }
  const g = new THREE.Group(),
    add = (k, mat, line) => {
      if (k.empty) return;
      const m = new THREE.Mesh(k.build(), mat);
      m.geometry.dispose = () => {};
      g.add(m);
      if (line) addOutline(m, 2, 20);
    };
  add(floor, kitMat({ map: surface(lk.floor, 1) }));
  yield;
  add(walls, kitMat({ map: surface(lk.wall, 1) }));
  yield;
  add(ceil, kitMat({ map: surface(own ? own.ceil : 'wood', 2) }));
  yield;
  add(wood, kitMat({ map: surface('grain', 1) }), true);
  yield;
  add(cloth, kitMat({ map: surface('cloth', 1), side: THREE.DoubleSide }));
  yield;
  add(pane, paneMat());
  yield;
  add(glow, new THREE.MeshBasicMaterial({ vertexColors: true }));
  yield;
  g.userData.sunSpots = sunSpots;
  if (sunny.length) {
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sunny, 3));
    sg.dispose = () => {};
    g.add(new THREE.Mesh(sg, sunnyMat()));
  }
  g.userData.room = id;
  BUILT.set(key, g);
  return g;
}
export { BOARDS, houseG, houseGroup, houseOrigin, houseReady, HT as HOUSE_TS, INSET as HOUSE_INSET };
