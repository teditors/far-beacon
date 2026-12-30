/* The strange countries (commission 15): what makes a country one to tell people about. The rules already say which are strange: a
   country's rare trait (content/regionrares.js), a made country's (content/biomeparts.js, `rares`), an odd ground, another world by its name.
   Here each has things that stand nowhere else (wonders.js, farwonders.js). Only the picture knows of them: nothing here changes play.

   HERE: trait -> [[wonder, how often a tile of open land has one, smallest and largest size, where]]. where: 'open' (the usual), 'wood',
   'any' of the two, or 'ground' (only on the country's own odd ground). */
import * as THREE from 'three';
import { HALF, R, TS } from '../ctx.js';
import { kit } from '../kit.js';
import { tools } from '../furniture.js';
import { asThing } from '../things.js';
import { Q } from '../quality.js';
import { WONDERS } from './wonders.js';
import './farwonders.js';
import { store } from '../stores.js';

const HERE = {
  // a country's rare trait
  glowing: [['lightbearer', 0.07, 0.8, 1.4, 'any'], ['glowcaps', 0.13, 0.7, 1.3, 'any']],
  heavy: [['sunken', 0.05, 0.7, 1.6]],
  sweet: [['blossom', 0.1, 0.75, 1.35, 'any']],
  bitter: [['sulphur', 0.05, 0.7, 1.4]],
  empty: [['watchers', 0.025, 0.8, 1.3]],
  teeming: [['hivetree', 0.07, 0.8, 1.35, 'any']],
  sacred: [['ring', 0.01, 0.85, 1.1]],
  parched: [['ribs', 0.014, 0.8, 1.6]],
  dry: [['ribs', 0.006, 0.6, 1.2]],
  rich: [['golden', 0.08, 0.8, 1.25, 'any']],
  drowned: [['stilted', 0.11, 0.8, 1.4, 'any']],
  burned: [['hearthstack', 0.012, 0.9, 1.1]],
  hollow: [['arch', 0.016, 0.8, 1.7], ['flute', 0.03, 0.7, 1.4]],
  // a made country's
  strange: [['coil', 0.09, 0.7, 1.4, 'any'], ['parasol', 0.05, 0.7, 1.5, 'any']],
  giant: [['colossus', 0.02, 0.8, 1.15, 'any']],
  // odd grounds
  hotsprings: [['terraces', 0.12, 0.8, 1.3, 'ground']],
  glass: [['prisms', 0.09, 0.35, 1.0, 'ground']],
  saltpan: [['saltpillar', 0.07, 0.7, 1.4, 'ground']],
  bog: [['bogoak', 0.07, 0.8, 1.3, 'ground']],
  meadow: [['greatflower', 0.12, 0.6, 1.2, 'ground']],
  ashfield: [['fumarole', 0.08, 0.7, 1.4, 'ground']],
  lake: [['frozenwave', 0.05, 0.7, 1.3, 'ground']],
  // other worlds, by their names (content/realms.js)
  'the Glass Country': [['glasstree', 0.085, 0.8, 1.7, 'any'], ['prisms', 0.051, 0.5, 1.3]],
  Underheaven: [['skyisle', 0.051, 0.7, 2.2, 'any']],
  'the Hollow World': [['arch', 0.037, 0.9, 2.6], ['parasol', 0.051, 0.8, 1.9, 'any']],
  'the Land of Long Shadows': [['gnomon', 0.024, 0.6, 1.4], ['watchers', 0.02, 0.9, 1.4]],
  Elsewhere: [['doorway', 0.031, 0.9, 1.2], ['upsidedown', 0.051, 0.8, 1.4, 'any']],
  'the Mirror Marches': [['mirror', 0.034, 0.8, 1.5], ['upsidedown', 0.051, 0.8, 1.4, 'any']],
  'the Country Behind the Sky': [['moonlet', 0.02, 0.5, 1.6], ['skyisle', 0.027, 0.7, 1.7, 'any']],
  'the Ashen Reach': [['hand', 0.024, 0.8, 1.9], ['fumarole', 0.051, 0.7, 1.3]],
}; // prettier-ignore

const MODELS = store('strange', 120);
function wonderModel(name, c, d) {
  const key = name + (WONDERS[name].own ? ':' + c.leaf + ':' + c.stone : '') + ':' + d;
  if (MODELS.has(key)) return MODELS.get(key);
  const k = kit();
  WONDERS[name].make(tools(k), c, d);
  const g = asThing(k.build());
  g.dispose = () => {}; // (kept from land to land)
  g.userData.wonder = name;
  MODELS.set(key, g);
  return g;
}
// what makes this country strange: the traits it has, nearest to the bone first
function traitsOf(S, id, b) {
  const out = [],
    rr = R.regionRareOf(S, id),
    realm = S.realm && S.realms && S.realms[S.realm];
  if (realm) out.push(realm.name);
  if (rr) out.push(rr.id);
  if (b.parts && b.parts.rare) out.push(b.parts.rare);
  if (b.parts && b.parts.ground) out.push(b.parts.ground);
  return out.filter((t) => HERE[t]);
}
/* Puts them out. As plantStones (stones.js); colours(bi): { leaf, stone }. Returns lists: { name, of (the trait), c, list, tint }. */
function* plantWonders({ S, T, EW, MARGIN, land, ok, arrive, colours }) {
  const lists = new Map(),
    known = new Map(),
    m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    v = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    // what stands in the country so many regions across and down from here
    country = (dx, dy) => {
      const k = dx + ',' + dy;
      if (!known.has(k)) {
        const id = R.regionId(S, R.wrap(land.cx + dx, S.world.cols), R.wrap(land.cy + dy, S.world.rows));
        known.set(
          k,
          traitsOf(S, id, R.byId(R.C.biomes, S.areas[id].biome)).flatMap((of) =>
            HERE[of].map((e) => [...e.slice(0, 4), e[4], of]),
          ),
        );
      }
      return known.get(k);
    };
  for (let ey = 1; ey < EW - 1; ey++) {
    if ((ey & 3) === 1) yield;
    for (let ex = 1; ex < EW - 1; ex++) {
      const x = ex - MARGIN,
        y = ey - MARGIN,
        all = country(Math.floor(x / R.W), Math.floor(y / R.H));
      if (!all.length) continue;
      const en = ey * EW + ex,
        t = land.terrain[en],
        where = t === 0 || t === 1 ? 'open' : t === 3 ? 'wood' : R.TERR[t] === 'special' ? 'ground' : '';
      if (!where) continue;
      const r = T.tileRand(x, y, 19),
        x0 = x * TS - HALF,
        z0 = y * TS - HALF;
      for (const [name, often, lo, hi, at, of] of all) {
        const dice = r(),
          W = WONDERS[name],
          px = x0 + (0.15 + r() * 0.7) * TS,
          pz = z0 + (0.15 + r() * 0.7) * TS,
          s = lo + r() * r() * (hi - lo),
          turn = r(),
          up = W.up ? W.up[0] + r() * (W.up[1] - W.up[0]) : 0;
        if (dice > often || !(at === 'any' ? where !== 'ground' : (at || 'open') === where)) continue;
        const wide = W.r * s;
        if (!up && (!ok(px, pz, wide) || Math.hypot(px - x0 - arrive[0], pz - z0 - arrive[1]) < 4 + wide)) continue;
        // (not over an edge: the lowest of the ground it stands on)
        let lowest = 1e9,
          highest = -1e9;
        for (const [i, j] of [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          // prettier-ignore
          const h = T.height(px + i * wide * 0.7, pz + j * wide * 0.7);
          (lowest = Math.min(lowest, h)), (highest = Math.max(highest, h));
        }
        if (!up && highest - lowest > 0.9 + wide * 0.22) continue;
        const bi = land.biome[en],
          key = name + (W.own ? bi : '');
        let L = lists.get(key);
        if (!L) lists.set(key, (L = { name, of, c: colours(bi), list: [], tint: [] }));
        e.set(0, W.turn === undefined ? turn * 6.283 : W.turn, 0);
        q.setFromEuler(e);
        sc.setScalar(s);
        v.set(px, up ? T.height(px, pz) + up : lowest * 0.7 + T.height(px, pz) * 0.3 - 0.05, pz);
        m.compose(v, q, sc);
        for (let i = 0; i < 16; i++) L.list.push(m.elements[i]);
        const k = 0.92 + r() * 0.16;
        L.tint.push(k, k, k);
        break; // (one to a tile)
      }
    }
  }
  return [...lists.values()];
}
// is there room beside them, at a point, for something so wide?
function besides(W) {
  const at = new Map(),
    key = (x, z) => Math.floor(x / TS) * 4096 + Math.floor(z / TS);
  for (const w of W) {
    const o = WONDERS[w.name];
    if (o.up) continue;
    for (let i = 0; i < w.list.length; i += 16) {
      const x = w.list[i + 12],
        z = w.list[i + 14],
        k = key(x, z);
      if (!at.has(k)) at.set(k, []);
      at.get(k).push([x, z, o.r * Math.hypot(w.list[i], w.list[i + 2])]);
    }
  }
  return (x, z, wide) => {
    if (!at.size) return true;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const [a, b, r] of at.get(key(x + i * TS, z + j * TS)) || [])
          if (Math.hypot(a - x, b - z) < r + (wide || 0) * 1.6) return false;
    return true;
  };
}
// how far off each is drawn whole
const reachOf = () => ({ close: 1e-6, near: Q.outline > 2 ? 150 : 70 });
export { HERE, besides, plantWonders, reachOf, traitsOf, wonderModel };
