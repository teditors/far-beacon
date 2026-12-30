/* The home on the land (commission 13, rules/home.js): a small house in the country's own style, open to the front, so
   that the fire, the bed and what stands on the shelf are seen as you come up to it. It is drawn as far as it is built:
   the stones of the hearth, then walls and a roof round them (of what was brought for them), then the bed.
   What is added to it later stands round it (homeyard.js). Places you have moved out of stand too, with no fire and no light.
   At night its window shows from a long way off (homeLight).

   homesAt(S)        every place of yours in sight, home first; each: { h (its record), lived (is it home?), x, z (metres, in the frame of the region the player is in), ry, tx, ty (its tile) }
   homeGroup(S, at, lift)   the model, its foot at y = 0 */
import * as THREE from 'three';
import { HALF, R, TS, V } from './ctx.js';
import { P, kit, kitMat } from './kit.js';
import { corners, dice, finish, kits, now, roof, styleOf } from './buildings.js';
import { NIGHT, chimney, face, lantern, windowAt } from './houseparts.js';
import { PROPS } from './props.js';
import { fire, pillar } from './fx.js';
import { Q } from './quality.js';
import { thingsGroup } from './things.js';
import { nearGroup, nearKey, nearWall } from './neighbours.js';
import { homeGraves, SHRINE, TOWER_LAMP, yard, yardWalls } from './homeyard.js';
import { store } from './stores.js';

const W = 6.4, // across the front
  D = 5.2,
  WALL = 2.75,
  FLOOR = 0.14;
// Where on its tile it stands: in the open near the middle; by a place of the land beside it, turned as that is (scene.js
// placeG), so that it never stands in a cave's mouth.
const SPOT = { '': [-4, -5], spring: [-9, 5], other: [-9, 9.5] };
// land: the land being built (terrain.js), if not the one the traveller stands in.
const homesAt = (S, land) =>
  S && !S.realm
    ? R.placesOf(S)
        .map((h) => placeAt(S, h, land))
        .filter(Boolean)
    : [];
function placeAt(S, h, land) {
  const a = S.areas[h.area],
    here = land || R.outdoorRec(S);
  if (!a || !here || here.cx === undefined || R.isLevel(S)) return null;
  // the short way round the world
  const near = (d, n) => R.wrap(d + Math.floor(n / 2), n) - Math.floor(n / 2),
    dx = near(a.cx - here.cx, S.world.cols),
    dy = near(a.cy - here.cy, S.world.rows);
  if (Math.abs(dx) > 1 || Math.abs(dy) > 1) return null;
  const by = SPOT[h.site] || SPOT.other,
    turn = h.site && h.site !== 'spring' ? (h.i % 7) * 0.9 : 0,
    ox = by[0] * Math.cos(turn) + by[1] * Math.sin(turn),
    oz = -by[0] * Math.sin(turn) + by[1] * Math.cos(turn),
    tx = (h.i % R.W) + dx * R.W,
    ty = Math.floor(h.i / R.W) + dy * R.H;
  return {
    h,
    lived: R.livesIn(S, h),
    tx,
    ty,
    x: (tx + 0.5) * TS - HALF + ox,
    z: (ty + 0.5) * TS - HALF + oz,
    ry: h.site && h.site !== 'spring' ? turn + 0.45 : Math.atan2(6 - ox, 7 - oz),
  };
}
// Is a point in one of its walls? (the open front is not one)
function homeWall(at, x, z) {
  const c = Math.cos(at.ry),
    s = Math.sin(at.ry),
    dx = x - at.x,
    dz = z - at.z,
    a = dx * c - dz * s,
    b = dx * s + dz * c,
    out = (v, half) => Math.abs(v) < half + 0.35;
  if (V.S && nearWall(V.S, at, a, b)) return true;
  for (const q of yardWalls(at.h)) if (out(a - q.x, q.w) && out(b - q.z, q.d)) return true;
  if (!at.h.parts.roof) return false;
  if (!out(a, W / 2) || !out(b, D / 2)) return false;
  if (Math.abs(a) > W / 2 - 0.45 || b < -D / 2 + 1.1) return true; // the sides, and the back with its hearth
  return b > D / 2 - 0.45 && a < -W / 2 + 2.9;
}

/* ---------- the model ---------- */
// What was brought shows: walls of cut timber are the country's own, walls of gathered wood are logs; the roof by its cover.
const COVER = { hide: '#9a7048', furs: '#7a5a40', cloth: null, salvage: '#8a7a62', wood: '#6a6a3e' };
const shelfThing = (e) => {
  const it = e.item,
    b = R.byId(R.C.bases, it.base) || {};
  if (it.thing) return Object.assign({}, it.thing);
  // a thing with no model of its own stands as the nearest that has one
  const k =
    b.slot === 'weapon'
      ? 'knife'
      : b.slot === 'shield'
        ? 'shield'
        : b.slot === 'head'
          ? 'helmet'
          : it.art
            ? 'statuette'
            : 'keepsake';
  return { k, g: 2 };
};
const inWall = (list, x, z) => list.some((at) => homeWall(at, x, z));
const BIG = 1.7;
function shelfList(h) {
  const out = [];
  (h.shelf || []).forEach((e, i) => {
    const t = shelfThing(e),
      x = 1.24 + (i % 4) * 0.48;
    // (put up a little larger than life, to be known from the door)
    out.push(
      Object.assign(
        {
          x: 0,
          y: 0,
          px: x / BIG,
          pz: (-D / 2 + 0.38) / BIG,
          h: (FLOOR + (i < 4 ? 1.12 : 1.72) + 0.03) / BIG,
          ry: ((i * 7) % 5) * 0.2 - 0.4,
        },
        t,
      ),
    );
  });
  return out;
}
function homeModel(S, at, lift) {
  const h = at.h,
    lived = at.lived,
    rec = S.areas[h.area],
    biome = R.byId(R.C.biomes, rec.biome),
    st = Object.assign({}, styleOf(S, null, biome)),
    K = kits(st),
    r = dice(S.seed ^ (h.i * 7919)),
    g = new THREE.Group(),
    hx = -0.15,
    hz = -D / 2 + 0.55;
  // Fallback: all in flat colours, at one draw call where there would be four
  if (Q.lite) for (const k of ['wood', 'stone', 'roof']) K[k].add = (...q) => (K.plain.add(...q), K[k]);
  if (st.roof === 'dome') st.roof = 'gable'; // the round tents of the steppe do not open to the front
  const built = h.parts.roof;
  if (built) {
    const mat = built.mat || {},
      wallTex = mat.walls === 'wood' && Q.label !== 'Fallback' ? 'logs' : (st.wallMix || [st.walls])[0],
      wcol = wallTex === 'logs' ? '#86643e' : st.wall[0],
      col = COVER[mat.cover] || st.roofCol[0],
      hot = st.climate === 'hot',
      lit = lived ? '#ffcf80' : null,
      win = (put, x, y) =>
        windowAt(K, put, x, y, hot ? 0.8 : 0.95, hot ? 0.95 : 1.05, {
          trim: st.trim,
          lit,
          stone: null,
          shutter: null,
        });
    K.wall.cur = wallTex + ':0';
    K.roof.cur =
      (mat.cover === 'cloth' || mat.cover === 'hide'
        ? 'cloth'
        : mat.cover === 'wood'
          ? 'thatch'
          : (st.roofMix || [st.roofTex])[0]) + ':0';
    // the footing goes down into the slope, so that it never stands in the air
    K.stone.add(P.box(W + 0.5, 1.8, D + 0.5), st.plinth, { y: FLOOR - 0.92 }, { uv: 2 });
    K.wood.add(P.box(W - 0.2, 0.06, D - 0.2), '#8a6844', { y: FLOOR }, { uv: 2 });
    const wall = (w, hgt, d, x, y, z) => K.wall.add(P.box(w, hgt, d), wcol, { x, y, z }, { uv: 3, edge: 0 }),
      t = 0.2,
      mid = FLOOR + WALL / 2;
    wall(W, WALL, t, 0, mid, -D / 2 + t / 2);
    wall(t, WALL, D, -W / 2 + t / 2, mid, 0);
    wall(t, WALL, D, W / 2 - t / 2, mid, 0);
    // the front: a wall with the window in it, then open to the right, under a beam on a post
    wall(2.7, WALL, t, -W / 2 + 1.35, mid, D / 2 - t / 2);
    wall(W - 2.7, 0.35, t, 1.35, FLOOR + WALL - 0.175, D / 2 - t / 2);
    for (const x of [-W / 2 + 2.78, W / 2 - 0.1])
      K.wood.add(P.box(0.2, WALL, 0.24), st.trim, { x, y: mid, z: D / 2 - 0.08 }, { uv: 1.5 });
    win(face(0, D / 2, 0), -W / 2 + 1.35, FLOOR + 1.6);
    win(face(-W / 2, 0, -Math.PI / 2), 0.4, FLOOR + 1.6);
    win(face(W / 2, 0, Math.PI / 2), 0.2, FLOOR + 1.6);
    win(face(0, -D / 2, Math.PI), W / 2 - 1.4, FLOOR + 1.6);
    if (wallTex !== 'logs') corners(K, st, 0, 0, W, D, WALL + FLOOR, wallTex);
    const top = roof(K, st, r, 0, 0, W, D, WALL + FLOOR, wcol, col);
    chimney(K, hx, -D / 2 - 0.2, -0.8, Math.max(WALL + 1.3, st.roof === 'flat' ? WALL + 1.5 : top + 0.5), st.plinth);
    // the shelf: two boards on pegs
    for (const y of [1.12, 1.72]) {
      K.wood.add(P.box(2, 0.06, 0.42), '#7a5836', { x: 1.98, y: FLOOR + y, z: -D / 2 + 0.38 }, { uv: 1.5 });
      for (const x of [1.15, 2.8])
        K.wood.add(P.box(0.07, 0.2, 0.3), '#5e4228', { x, y: FLOOR + y - 0.12, z: -D / 2 + 0.36 }, { uv: 1 });
    }
    // the lamp in the window
    if (lived) lantern(K, -W / 2 + 1.35, FLOOR + 1.45, D / 2 - 0.45, 1);
    if (lived && h.parts.bed) lantern(K, W / 2 - 0.1, FLOOR + 2.1, D / 2 + 0.3, 0.9); // and one by the door, once somebody sleeps here
    PROPS.woodpile(K, st, r, W / 2 + 1.3, h.parts.bench ? -2.3 : -0.6, 0);
    slate(K, S);
    yard(K, st, r, h, lift, lived);
  } else {
    // the first evening: a fire in a ring, wood by it, and something to sit on
    PROPS.woodpile(K, st, r, -2.6, -1.6, 0.5);
    K.wood.add(P.cyl(0.24, 0.26, 1.9, 9), '#6e4e34', { x: 1.9, y: 0.24, z: 0.4, rx: Math.PI / 2, ry: 0.3 }, { uv: 1 });
    if (h.laid && h.laid.roof && h.laid.roof.walls)
      for (let i = 0; i < 6; i++) // what has been brought for the walls, stacked
        K.wood.add(P.box(3, 0.16, 0.34), i % 2 ? '#a88050' : '#96703f', { x: -0.4, y: 0.1 + 0.17 * Math.floor(i / 2), z: -3 + (i % 2) * 0.38, ry: 0.04 * (i % 3) }, { uv: 1.5 }); // prettier-ignore
  }
  now(finish(K, st, g));
  const graves = built && homeGraves(h, lift);
  if (graves) g.add(graves);
  // the hearth: jambs and a mantel in the house, a ring of stones before there is one
  if (lived) {
    const f = fire(built ? 0.62 : 1, !!built);
    f.position.set(built ? hx : 0, built ? FLOOR + 0.12 : 0.05, built ? hz : 0);
    g.add(f);
  }
  const beside = nearGroup(S, at, lift); // the neighbours, and what they bring (neighbours.js)
  if (beside) g.add(beside);
  if (built) {
    const k = kit(),
      c = st.plinth;
    for (const s of [-1, 1]) k.add(P.box(0.36, 1.15, 0.8), c, { x: hx + s * 0.72, y: FLOOR + 0.57, z: hz }, { edge: 0.6 });
    k.add(P.box(1.86, 0.3, 0.86), c, { x: hx, y: FLOOR + 1.28, z: hz });
    k.add(P.box(1.3, WALL - 1.4, 0.5), c, { x: hx, y: FLOOR + 1.4 + (WALL - 1.4) / 2, z: hz - 0.15 });
    k.add(P.box(1.9, 0.12, 1.2), c, { x: hx, y: FLOOR + 0.04, z: hz + 0.15 });
    k.add(P.box(1.1, 1.1, 0.06), '#2a2220', { x: hx, y: FLOOR + 0.6, z: hz - 0.34 }, { edge: 0, ink: 0 });
    g.add(new THREE.Mesh(k.build(), kitMat()));
  }
  return g;
}
// The signs you know, chalked on a board by the window.
const signsKnown = (S) => Object.keys(R.notebook(S).k).length;
function slate(K, S) {
  const n = Math.min(12, signsKnown(S));
  if (n < R.C.home.wallAt || Q.lite) return;
  const x = -W / 2 + 0.24,
    z = 0.95 + 0.6;
  K.wood.add(P.box(0.06, 1, 1.3), '#5e4228', { x, y: FLOOR + 1.62, z }, { uv: 1 });
  K.plain.add(P.box(0.02, 0.88, 1.18), '#2c3238', { x: x + 0.035, y: FLOOR + 1.62, z }, { ink: 0, edge: 0 });
  const line = (dz, dy, len, turn) =>
    K.plain.add(
      P.box(0.012, 0.026, len),
      '#e8e6dc',
      { x: x + 0.05, y: FLOOR + 1.62 + dy, z: z + dz, rx: turn },
      { ink: 0, edge: 0 },
    );
  for (let i = 0; i < n; i++) {
    const dz = -0.42 + (i % 4) * 0.28,
      dy = 0.28 - Math.floor(i / 4) * 0.28;
    line(dz, dy, 0.18, i * 1.1);
    line(dz + 0.03, dy - 0.02, 0.12, i * 1.1 + 1.3);
  }
}
const KEEP = store('homes', 6); // the models of your places, by the place
function homeGroup(S, at, lift) {
  const h = at.h,
    key = [S.seed, Object.keys(h.parts), h.laid && JSON.stringify(h.laid), at.lived, (h.graves || []).length, Math.min(4, h.trips || 0), !!(h.store && JSON.stringify(h.store).match(/[1-9]/)), Math.min(12, signsKnown(S)), nearKey(S, at), Q.label].join('|'); // prettier-ignore
  const KEPT = KEEP.get(h.id) || KEEP.set(h.id, { key: '', g: null }).get(h.id);
  if (KEPT.key !== key) {
    KEPT.key = key;
    KEPT.g = homeModel(S, at, lift);
    KEPT.g.traverse((o) => {
      // kept from one drawing of the scene to the next (scene.js throws away what it drew last)
      if (o.geometry) (o.geometry.dispose = () => {}), (o.geometry.kept = true);
      if (o.material) o.material.dispose = () => {};
    });
  }
  const g = new THREE.Group();
  if (KEPT.g.parent) KEPT.g.parent.remove(KEPT.g);
  g.add(KEPT.g);
  const add = (id, list, size) => {
    const tg =
      list.length && thingsGroup(S, id, 1, (t) => [t.px, 0, t.pz], h.id + list.map((t) => t.k + (t.g || 0)).join(), list);
    if (!tg) return;
    tg.scale.setScalar(size);
    g.add(tg);
  };
  add('home:shelf', shelfList(h), BIG);
  if (h.parts.bed)
    add(
      'home:bed',
      [{ k: 'bed', g: 1, x: 0, y: 0, px: (-W / 2 + 0.95) / 1.15, pz: (-D / 2 + 1.35) / 1.15, h: FLOOR / 1.15, ry: 0 }],
      1.15,
    );
  if (h.kept && h.kept.shrine) {
    const big = 2;
    add('home:shrine', [Object.assign({ x: 0, y: 0, px: SHRINE.x / big, pz: SHRINE.z / big, h: (lift(SHRINE.x, SHRINE.z) + SHRINE.y) / big, ry: 0.3 }, shelfThing({ item: h.kept.shrine }))], big); // prettier-ignore
  }
  return g;
}
// Its light, seen from far off through the dark: a warm star that never quite shrinks to nothing, and by day its smoke.
let STAR = null;
function starTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    q = x.createRadialGradient(32, 32, 1, 32, 32, 32);
  q.addColorStop(0, 'rgba(255,236,190,1)');
  q.addColorStop(0.16, 'rgba(255,205,120,0.95)');
  q.addColorStop(0.4, 'rgba(255,160,70,0.28)');
  q.addColorStop(1, 'rgba(255,140,50,0)');
  x.fillStyle = q;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
function homeLight(h, lift) {
  const g = new THREE.Group(),
    smoke = pillar('smoke', 90, 1.9, 0xe8e4dc);
  smoke.position.set(-0.15, WALL + 2.5, -D / 2);
  g.add(smoke);
  if (!STAR) {
    STAR = new THREE.SpriteMaterial({
      map: starTex(),
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
    });
    STAR.dispose = () => {};
    STAR.map.dispose = () => {};
  }
  const s = new THREE.Sprite(STAR);
  if (h.parts.tower) s.position.set(TOWER_LAMP.x, lift(TOWER_LAMP.x, TOWER_LAMP.z) + TOWER_LAMP.y, TOWER_LAMP.z);
  else s.position.set(-W / 2 + 1.35, FLOOR + 1.6, D / 2 + 0.5);
  s.frustumCulled = false;
  const at = new THREE.Vector3();
  s.onBeforeRender = (r, sc, cam) => {
    const d = at.setFromMatrixPosition(s.matrixWorld).distanceTo(cam.position);
    s.scale.setScalar(Math.max(1.6, d * 0.06));
    STAR.opacity = NIGHT.value * Math.min(1, Math.max(0, (d - 9) / 25)); // close to, the window itself is enough
  };
  g.add(s);
  return g;
}

export { homeGroup, homeLight, homesAt, inWall };
