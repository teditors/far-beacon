/* The neighbours of a home (commission 13, rules/callers.js), as they are seen on the land: a small shut-up cottage for each
   family, on ground near the house that nothing else wants, with something of their work beside it; and what else has come to
   stand there: the bowl by the water, and the white stones when a town has moved its boundary to your door.

   Everything is placed as from the home (homestead.js): x to its right, z out of its front.
   nearSpots(S, at)             where they stand: [{ x, z, ry, q (the neighbour) }]
   nearGroup(S, at, lift)       all of it, or null
   nearKey(S, at)               changes when something here does
   nearWall(S, at, a, b)        is that point in one of their walls? */
import { HALF, R, TS } from './ctx.js';
import { P, kit, kitMat } from './kit.js';
import { corners, dice, finish, kits, now, roof, styleOf } from './buildings.js';
import { chimney, doorAt, face, lantern, windowAt } from './houseparts.js';
import { PROPS } from './props.js';
import { Q } from './quality.js';

const W = 5.2,
  D = 4.4,
  WALL = 2.7;
const WORK = { smith: 'anvil', weaver: 'clothline', baker: 'barrel', herbwife: 'planter', tanner: 'crates', sawyer: 'woodpile' };
const off = (S) => !!(S.off && S.off.stay);
const list = (S, at) => (off(S) || !at.h.near ? [] : at.h.near);

// The first good places round the house, going outward: dry, free of roads and of anything that stands on the land, and not on
// top of what the home has round it itself. Always the same ones, so a family stays where it has built.
const SPOTS = new Map();
function nearSpots(S, at) {
  const l = list(S, at);
  if (!l.length) return [];
  const key = S.seed + at.h.id;
  if (!R.mapOf(S, at.h.area)) return [];
  if (SPOTS.size > 8) SPOTS.clear();
  if (!SPOTS.has(key)) SPOTS.set(key, findSpots(S, at));
  const all = SPOTS.get(key);
  return l.slice(0, all.length).map((q, i) => Object.assign({ q }, all[i]));
}
function findSpots(S, at) {
  const rec = R.mapOf(S, at.h.area),
    c = Math.cos(at.ry),
    s = Math.sin(at.ry),
    hx = at.h.i % R.W,
    hy = Math.floor(at.h.i / R.W),
    out = [];
  // is the tile at that point one to build on? (metres from the middle of the home's own tile)
  const free = (x, z) => {
    const tx = Math.floor(x / TS + 0.5),
      ty = Math.floor(z / TS + 0.5),
      X = hx + tx,
      Y = hy + ty,
      i = Y * R.W + X;
    if (X < 0 || Y < 0 || X >= R.W || Y >= R.H) return false;
    if (['river', 'deep', 'mountain', 'wall', 'void', 'special'].includes(R.TERR[rec.terrain[i]])) return false;
    const dx = x - tx * TS,
      dz = z - ty * TS,
      mid = Math.hypot(dx, dz);
    if (rec.sites[i]) return mid > 9 && i === at.h.i;
    // (a road goes from middle to middle, and so do you)
    return mid > (rec.road && rec.road[i] ? 11 : 4);
  };
  const ox = at.x - ((at.tx + 0.5) * TS - HALF),
    oz = at.z - ((at.ty + 0.5) * TS - HALF);
  for (const far of [17, 20, 23, 26])
    for (const a of [2.05, -2.05, 2.75, -1.35, 1.35, -2.75, 3.4]) {
      const x = Math.sin(a) * far,
        z = Math.cos(a) * far;
      if (out.some((q) => Math.hypot(q.x - x, q.z - z) < 11)) continue;
      const wx = ox + x * c + z * s,
        wz = oz - x * s + z * c;
      if (![[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([u, v]) => free(wx + u, wz + v))) continue; // prettier-ignore
      out.push({ x, z, ry: Math.atan2(-x, 7 - z) }); // its door towards the yard they share
      if (out.length === 3) return out;
    }
  return out;
}
function nearWall(S, at, a, b) {
  for (const q of nearSpots(S, at)) {
    const c = Math.cos(q.ry),
      s = Math.sin(q.ry),
      dx = a - q.x,
      dz = b - q.z;
    if (Math.abs(dx * c - dz * s) < W / 2 + 0.35 && Math.abs(dx * s + dz * c) < D / 2 + 0.35) return true;
  }
  return false;
}
const stonesUp = (S, at) => at.lived && S.woe && S.woe.id === 'stones' && !S.woe.done && S.woe.home === at.h.id && !off(S);
const nearKey = (S, at) =>
  off(S) ? '' : (at.h.near || []).map((q) => q.id).join() + (at.h.bowl ? 'b' : '') + (stonesUp(S, at) ? 's' : '');

function cottage(S, at, n, i) {
  const biome = R.byId(R.C.biomes, S.areas[at.h.area].biome),
    st = Object.assign({}, styleOf(S, null, biome)),
    K = kits(st),
    r = dice(n.q.seed),
    g = new THREE.Group(),
    hot = st.climate === 'hot',
    wallTex = (st.wallMix || [st.walls])[i % (st.wallMix || [1]).length] || st.walls,
    wcol = st.wall[(i + 1) % st.wall.length],
    col = st.roofCol[(i + 1) % st.roofCol.length];
  if (Q.lite) for (const k of ['wood', 'stone', 'roof', 'wall']) K[k].add = (...q) => (K.plain.add(...q), K[k]);
  if (st.roof === 'dome') st.roof = 'gable';
  K.wall.cur = wallTex + ':0';
  K.roof.cur = (st.roofMix || [st.roofTex])[0] + ':0';
  K.stone.add(P.box(W + 0.4, 1.9, D + 0.4), st.plinth, { y: -0.8 }, { uv: 2 });
  K.wall.add(P.box(W, WALL, D), wcol, { y: WALL / 2 + 0.1 }, { uv: 3, edge: 0 });
  const o = { trim: st.trim, lit: '#ffcf80', stone: null, shutter: null },
    front = face(0, D / 2, 0);
  windowAt(K, front, -1.3, 1.65, hot ? 0.7 : 0.85, 0.95, o);
  windowAt(K, face(W / 2, 0, Math.PI / 2), 0, 1.65, 0.8, 0.9, o);
  if (!Q.lite) windowAt(K, face(-W / 2, 0, -Math.PI / 2), 0, 1.65, 0.8, 0.9, o);
  const paints = ['#3f6a78', '#7a3f34', '#4f6a3c', '#8a6a2c'];
  doorAt(K, front, 0.95, { paint: paints[(n.q.seed + i) % paints.length], trim: st.trim, stone: st.plinth });
  if (!Q.lite) corners(K, st, 0, 0, W, D, WALL + 0.1, wallTex);
  const top = roof(K, st, r, 0, 0, W, D, WALL + 0.1, wcol, col);
  chimney(K, -W / 2 + 0.9, -D / 2 + 0.7, 0.5, Math.max(WALL + 1.3, top + 0.4), st.plinth);
  lantern(K, 0.05, 2.1, D / 2 + 0.25, 0.8);
  if (!Q.lite) (PROPS[WORK[n.q.id]] || PROPS.woodpile)(K, st, r, W / 2 + 1.7, 0.6, 0.2);
  now(finish(K, st, g));
  return g;
}
function nearGroup(S, at, lift) {
  if (!nearKey(S, at)) return null;
  const g = new THREE.Group(),
    k = kit();
  nearSpots(S, at).forEach((n, i) => {
    const c = cottage(S, at, n, i);
    c.position.set(n.x, lift(n.x, n.z), n.z);
    c.rotation.y = n.ry;
    g.add(c);
  });
  let any = false;
  if (at.h.bowl && !off(S)) {
    // a flat stone, a bowl and a cup, by the path to the water
    const x = -3.2,
      z = 6.6,
      y = lift(x, z);
    k.add(P.box(1.1, 0.6, 0.8), '#8e8a82', { x, y: y + 0.1, z, ry: 0.3 }, { edge: 0.4 });
    k.add(P.cyl(0.26, 0.15, 0.16, 10), '#7a5836', { x: x - 0.18, y: y + 0.48, z });
    k.add(P.cyl(0.08, 0.07, 0.15, 7), '#b8743c', { x: x + 0.3, y: y + 0.47, z: z + 0.1 });
    any = true;
  }
  if (stonesUp(S, at)) {
    for (let i = -5; i <= 5; i++) {
      const x = i * 2.3 + ((i * 7) % 3) * 0.2,
        z = 9.2 + ((i * 5) % 4) * 0.12;
      k.add(P.blob(0.42), '#ece8de', { x, y: lift(x, z) + 0.16, z, sx: 1.15, sy: 0.8, ry: i });
    }
    any = true;
  }
  if (any) g.add(new THREE.Mesh(k.build(), kitMat()));
  return g;
}

export { nearGroup, nearKey, nearSpots, nearWall };
