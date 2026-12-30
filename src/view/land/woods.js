/* What stands in a wood, and what stands alone (commission 15). The rules say where a wood is (its tiles) and what its chief tree is; here
   that tree has company: other kinds, old ones and young, dead ones and fallen ones, more of them in the thick of it and fewer
   in its clearings; and outside, bushes at the wood's edge, copses, willows by the water, now and then one great tree alone in a
   meadow. All of it is thrown with the tile's own dice, so it is there from whichever side one comes. */
import { climateOf, countryOf, rowOf } from './country.js';
import * as THREE from 'three';
import { HALF, R, TS, clamp } from '../ctx.js';
import { Q } from '../quality.js';
import { shapeOf } from '../plants.js';
import { feline } from '../themeflag.js';
import './trees.js';
import './farther.js';

/* A wood by its chief tree. Each kind: [shape (null: the chief tree itself), share, height, width (both times the chief tree's own), leaf
   colour, how far it goes that way]. more: how many trees for each the rules name. great: one very old tree to so many tiles. */
const WOODS = {
  birch: {
    more: 1.7,
    great: 7,
    kinds: [
      [null, 0.4, 1.35, 1.3],
      ['beech', 0.2, 1.75, 2.1, 0x5c8c3a, 0.6],
      ['sapling', 0.14, 0.5, 0.6, 0x8ab04a, 0.6],
      ['bush', 0.18, 0.24, 1.0, 0x4e7c38, 0.7],
      ['snag', 0.03, 0.7, 0.9],
      ['windfall', 0.05, 0.15, 3.4],
    ],
    old: ['oak', 1.7, 4.6, 0x4c7a34, 0.7],
  },
  broad: {
    more: 1.6,
    great: 6,
    kinds: [
      [null, 0.3, 1.3, 1.4],
      ['beech', 0.26, 1.7, 1.9, 0x5c8c3a, 0.6],
      ['birch', 0.1, 1.2, 1.1, 0x8ab04a, 0.6],
      ['sapling', 0.12, 0.5, 0.6, 0x8ab04a, 0.5],
      ['bush', 0.16, 0.24, 1.0, 0x4e7c38, 0.7],
      ['windfall', 0.06, 0.15, 3.2],
    ],
    old: ['oak', 1.6, 4.4, 0x4c7a34, 0.6],
  },
  conifer: {
    more: 1.55,
    great: 9,
    kinds: [
      [null, 0.46, 1.4, 1.25],
      ['scots', 0.17, 1.5, 1.3, 0x4c6c48, 0.7],
      ['firling', 0.2, 0.3, 0.62, 0x47705a, 0.5],
      ['larch', 0.08, 1.3, 1.0, 0x7c8c48, 0.7],
      ['snag', 0.04, 0.5, 0.55],
      ['windfall', 0.05, 0.09, 2.3],
    ],
    old: ['conifer', 2.1, 2.1, 0x2c4a3c, 0.6],
  },
  fern: {
    more: 1.4,
    great: 8,
    kinds: [
      [null, 0.6, 0.8, 0.95],
      ['beech', 0.14, 4.2, 1.9, 0x568a3e, 0.8],
      ['bush', 0.1, 0.55, 0.8, 0x44702f, 0.7],
      ['sapling', 0.08, 1.3, 0.5, 0x7ca848, 0.7],
      ['snag', 0.03, 1.5, 0.5],
      ['windfall', 0.05, 0.3, 2.3],
    ],
    old: ['oak', 4, 3.1, 0x46702f, 0.8],
  },
  thorn: {
    more: 1.8,
    great: 16,
    kinds: [
      [null, 0.68, 1.25, 1.3],
      ['bush', 0.18, 0.7, 1.4, 0x7a7c48, 0.6],
      ['snag', 0.08, 1.8, 0.7],
      ['windfall', 0.06, 0.3, 3],
    ],
    old: ['scots', 5.2, 4, 0x6c7c40, 0.8],
  },
  dead: {
    more: 1.9,
    great: 14,
    kinds: [
      [null, 0.66, 1.4, 1.5],
      ['snag', 0.2, 0.9, 1.5],
      ['windfall', 0.14, 0.16, 5.5],
    ],
    old: ['dead', 2.6, 4],
  },
  grass: {
    more: 2.4,
    great: 0,
    kinds: [
      [null, 0.94, 1.2, 1.1],
      ['bush', 0.06, 1.3, 1.1, 0x8c9450, 0.6],
    ],
  },
};
/* The same woods in a harder country, where they are something else: by chief tree and climate. */
const ELSEWHERE = {
  // a park of flat-topped trees over thorn, and somewhere in it a giant
  'thorn hot': {
    more: 1.5,
    great: 9,
    kinds: [
      ['acacia', 0.08, 2.9, 3.6, 0x7f8c42, 0.8],
      [null, 0.4, 1.25, 1.3, 0x8a8450, 0.4],
      ['candelabra', 0.28, 2.3, 1.9, 0x5f8a4e, 0.9],
      ['bush', 0.12, 0.7, 1.4, 0x8c8a4c, 0.7],
      ['snag', 0.06, 1.8, 0.7],
      ['windfall', 0.06, 0.3, 3],
    ],
    old: ['baobab', 5.4, 5.6, 0x7c9048, 0.85],
  },
  'thorn steppe': {
    more: 1.5,
    great: 10,
    kinds: [
      ['windbent', 0.32, 2.5, 2.6, 0x7e8f45, 0.8],
      [null, 0.34, 1.25, 1.3, 0x8c8a4a, 0.5],
      ['bush', 0.22, 0.7, 1.4, 0x8f9048, 0.7],
      ['snag', 0.06, 1.8, 0.7],
      ['windfall', 0.06, 0.3, 3],
    ],
    old: ['acacia', 4.6, 9, 0x8a9444, 0.8],
  },
  'thorn ashen': {
    more: 1.6,
    great: 9,
    kinds: [
      [null, 0.5, 1.3, 1.3, 0x5c5450, 0.6],
      ['charred', 0.28, 2.4, 1.2, 0x2c2729, 0.5],
      ['snag', 0.12, 1.8, 0.7],
      ['windfall', 0.1, 0.3, 3],
    ],
    old: ['charred', 6, 3.2, 0x2c2729, 0.6],
  },
  // a burnt forest: black boles standing close, white ones here and there that the fire has stripped
  'dead ashen': {
    more: 2.8,
    great: 7,
    kinds: [
      ['charred', 0.46, 1.5, 2.1, 0x2c2729, 0.5],
      [null, 0.2, 1.5, 1.5, 0x3a3436, 0.6],
      ['dead', 0.14, 1.3, 1.4, 0xb8b0a4, 0.85],
      ['snag', 0.08, 0.9, 1.5],
      ['windfall', 0.12, 0.16, 5.5],
    ],
    old: ['charred', 2.7, 5.2, 0x2c2729, 0.6],
  },
  'dead hot': {
    more: 1.8,
    great: 9,
    kinds: [
      [null, 0.5, 1.3, 1.5, 0xc0b098, 0.75],
      ['candelabra', 0.12, 0.8, 2.6, 0x5f8a4e, 0.9],
      ['snag', 0.18, 0.9, 1.5],
      ['bush', 0.08, 0.3, 1.6, 0x8c8a4c, 0.8],
      ['windfall', 0.12, 0.16, 5.5],
    ],
    old: ['baobab', 1.9, 7.6, 0x7c9048, 0.9],
  },
  // a frozen forest, with young firs coming up between the bones of it
  'dead cold': {
    more: 2.7,
    great: 9,
    kinds: [
      [null, 0.62, 1.4, 1.5, 0xb9b2aa, 0.8],
      ['windbent', 0.14, 0.7, 2.6, 0x55705c, 0.9],
      ['snag', 0.14, 0.9, 1.5],
      ['windfall', 0.1, 0.16, 5.5],
    ],
    old: ['dead', 2.2, 3.6, 0xb9b2aa, 0.8],
  },
  'conifer taiga': {
    more: 1.55,
    great: 8,
    kinds: [
      [null, 0.26, 1.4, 1.25],
      ['snowfir', 0.34, 1.25, 1.2, 0x35544a, 0.5],
      ['scots', 0.1, 1.5, 1.3, 0x4c6c48, 0.7],
      ['firling', 0.2, 0.3, 0.62, 0x47705a, 0.5],
      ['snag', 0.05, 0.5, 0.55],
      ['windfall', 0.05, 0.09, 2.3],
    ],
    old: ['snowfir', 2.1, 2, 0x2c4a3c, 0.6],
  },
};
// birches on a moor: small, and always in autumn, with thorn and wind-bent things between
ELSEWHERE['birch moor'] = {
  more: 1.5,
  great: 18,
  kinds: [
    [null, 0.5, 0.95, 1.05, 0xa88a3c, 0.8],
    ['windbent', 0.22, 0.6, 1.7, 0x7a7440, 0.9],
    ['sapling', 0.12, 0.42, 0.6, 0xb0903e, 0.9],
    ['bush', 0.1, 0.2, 0.9, 0x6b6a3c, 0.8],
    ['snag', 0.06, 0.6, 0.9],
  ],
  old: ['windbent', 1.1, 3.2, 0x6e6c3e, 0.9],
};
// at the edge of where trees can live: low, bent and bare, with the wind always from one side
ELSEWHERE['conifer cold'] = {
  more: 1.2,
  great: 14,
  kinds: [
    ['dead', 0.3, 0.42, 0.42, 0xb9b2aa, 0.9],
    ['windbent', 0.3, 0.3, 0.8, 0x55705c, 0.8],
    ['firling', 0.2, 0.2, 0.5, 0x47705a, 0.5],
    ['snag', 0.14, 0.34, 0.45, 0xa8a29a, 0.8],
    ['windfall', 0.06, 0.09, 2.3],
  ],
  old: ['dead', 0.8, 1, 0xb9b2aa, 0.9],
};
const LEANS = 0.9; // which way the wind has bent the trees that it bends (radians)
/* What stands outside the woods, by climate: edge: bushes at a wood's border, to a tile; copse and lone: the chance that a tile has a few
   trees together, or one alone. bank: willows by water. */
const OUTSIDE = {
  temperate: {
    edge: 1.7,
    copse: 0.035,
    lone: 0.018,
    bank: 0.16,
    lonely: ['oak', 11, 7.5, 0x5c8a3c],
    few: ['birch', 'broad', 'bush'],
  },
  wet: {
    edge: 1.5,
    copse: 0.03,
    lone: 0.012,
    bank: 0.24,
    lonely: ['willow', 8, 4.6, 0x7a9a52],
    few: ['willow', 'bush', 'birch'],
  },
  steppe: { edge: 0.8, copse: 0.022, lone: 0.014, bank: 0.12, lonely: ['acacia', 7.5, 6.4, 0x8a9444], few: ['bush', 'windbent'] },
  hot: {
    edge: 0.6,
    copse: 0.016,
    lone: 0.012,
    bank: 0.05,
    lonely: ['baobab', 9, 5, 0x7c9048],
    few: ['thorn', 'acacia', 'candelabra'],
  },
  ashen: { edge: 0, copse: 0.02, lone: 0.014, bank: 0, lonely: ['charred', 12, 3.2, 0x2c2729], few: ['charred', 'dead', 'snag'] },
  cold: {
    edge: 1,
    copse: 0.022,
    lone: 0.012,
    bank: 0,
    lonely: ['dead', 6, 1.6, 0xb9b2aa],
    few: ['snag', 'windbent', 'dead'],
  },
  salt: { edge: 0.3, copse: 0.006, lone: 0.008, bank: 0, lonely: ['dead', 5.5, 1.8, 0xc9c0b0], few: ['snag', 'thorn', 'dead'] },
  moor: {
    edge: 0.6,
    copse: 0.012,
    lone: 0.016,
    bank: 0.05,
    lonely: ['windbent', 4.6, 3, 0x6b7448],
    few: ['windbent', 'thorn', 'birch'],
  },
  taiga: {
    edge: 1.2,
    copse: 0.3,
    lone: 0.12,
    bank: 0,
    lonely: ['snowfir', 14, 4, 0x35544a],
    few: ['snowfir', 'conifer', 'firling'],
  },
};

const GREEN = {
  temperate: 0x6a9440,
  wet: 0x5c8848,
  steppe: 0x96964a,
  hot: 0x8c8450,
  ashen: 0x4a4038,
  cold: 0x3c5c4c,
  salt: 0x9a8f70,
  moor: 0x6b7448,
};
const SIZE = {
  birch: [7, 1.7],
  broad: [6.5, 2.5],
  bush: [1.6, 1.4],
  willow: [6, 3.3],
  sapling: [3, 0.9],
  thorn: [1.8, 1.5],
  dead: [6, 1],
  snag: [4, 1],
  conifer: [11, 2.7],
  firling: [2.6, 1.1],
  acacia: [5, 3.8],
  candelabra: [3.6, 1.6],
  windbent: [4, 2.7],
  charred: [6.5, 1.6],
  snowfir: [7.5, 2.1],
};

/* Puts out the trees of the land. o: { T, EW, MARGIN, land, ok(x, z), clear(x, z) }. Yields as it goes; returns the lists: a Map from a
   key to { forest (what plants.js takes), near: matrices, tint, far... } */
function* plantWoods({ T, EW, MARGIN, land, ok, arrive }) {
  const lists = new Map(),
    m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    v = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    band = Math.ceil(Q.treeNear / TS),
    a = new THREE.Color(),
    // (a kind whose colour is near to one that stands here already is drawn with it: each list is a draw call of its own, or six)
    apart = Q.outline > 2 ? 14 : 44,
    unlike = (a, b) => Math.hypot((a >> 16) - (b >> 16), ((a >> 8) & 255) - ((b >> 8) & 255), (a & 255) - (b & 255)),
    known = {},
    listOf = (shape, color) => {
      const kin = (known[shape] = known[shape] || []),
        same = kin.find((c) => unlike(c, color) < apart);
      if (same === undefined) kin.push(color);
      else color = same;
      const key = shape + ':' + color;
      let L = lists.get(key);
      if (!L)
        lists.set(key, (L = { forest: { name: '', tree: { shape, color } }, near: [], nearTint: [], far: [], farTint: [] }));
      return L;
    },
    // the chief tree of each biome, and its company
    woods = land.biomes.map((b) => {
      const f = b.forest,
        chief = feline() ? shapeOf(f) : shapeOf(f),
        kind = chief === 'cattree' ? 'broad' : chief,
        w = ELSEWHERE[kind + ' ' + countryOf(b)] || ELSEWHERE[kind + ' ' + climateOf(b)] || WOODS[kind] || WOODS.broad,
        tone = (hex, k) => (hex === undefined ? f.tree.color : a.set(f.tree.color).lerp(new THREE.Color(hex), k).getHex());
      return {
        tree: f.tree,
        w,
        kinds: w.kinds.map(([shape, share, h, wd, col, k]) => ({
          L: listOf(shape || chief, tone(col, k)),
          share,
          h,
          w: wd,
          flat: shape === 'windfall',
        })),
        old: w.old && { L: listOf(w.old[0], tone(w.old[3], w.old[4])), h: w.old[1], w: w.old[2] },
      };
    }),
    outs = land.biomes.map((b) => {
      const c = countryOf(b),
        o = rowOf(OUTSIDE, c),
        green = rowOf(GREEN, c);
      return {
        o,
        c,
        lonely: listOf(o.lonely[0], o.lonely[3]),
        few: o.few.map((s) => ({ s, L: listOf(s, green) })),
        willow: listOf('willow', green),
        bush: listOf('bush', green),
      };
    });
  const stand = (L, near, r, px, pz, h, w, lean) => {
    const lx = lean ? (r() - 0.5) * lean : 0,
      turn = r();
    e.set(lx, L.forest.tree.shape === 'windbent' ? LEANS + (turn - 0.5) * 0.7 : turn * 6.283, lean ? (r() - 0.5) * lean : 0);
    q.setFromEuler(e);
    sc.set(w, h, w);
    v.set(px, T.height(px, pz) - Math.min(0.3, h * 0.05), pz);
    m.compose(v, q, sc);
    const list = near ? L.near : L.far,
      shade = 0.86 + r() * 0.28;
    for (let i = 0; i < 16; i++) list.push(m.elements[i]);
    (near ? L.nearTint : L.farTint).push(shade * (0.94 + r() * 0.14), shade * (0.96 + r() * 0.08), shade * 0.95);
  };
  const terr = (ex, ey) => (ex < 0 || ey < 0 || ex >= EW || ey >= EW ? -1 : land.terrain[ey * EW + ex]);
  for (let ey = 0; ey < EW; ey++) {
    if (ey & 1) yield;
    for (let ex = 0; ex < EW; ex++) {
      const x = ex - MARGIN,
        y = ey - MARGIN,
        en = ey * EW + ex,
        t = land.terrain[en],
        bi = land.biome[en];
      if (t === 4 || t === R.DEEP || t === 2) continue;
      const r = T.tileRand(x, y, 15),
        x0 = x * TS - HALF,
        z0 = y * TS - HALF,
        far = x < -8 || y < -8 || x >= R.W + 8 || y >= R.H + 8,
        near = Q.treeNear > 0 && x >= -band && y >= -band && x < R.W + band && y < R.H + band,
        may = (px, pz, wide) => ok(px, pz, wide) && Math.hypot(px - x0 - arrive[0], pz - z0 - arrive[1]) >= 5 + wide;
      if (t === 3) {
        const W = woods[bi],
          tr = W.tree,
          thick = 0.55 + 0.9 * clamp((T.tint(x0 * 0.6 + 40, z0 * 0.6) - 0.25) * 2, 0, 1); // clearings, and the thick of it
        let n = tr.n * W.w.more * thick * (Q.woods || 1) * (far ? Q.treesF : Q.treesN);
        n = Math.floor(n + r());
        if (W.old && r() < 1 / W.w.great) {
          const px = x0 + (0.25 + r() * 0.5) * TS,
            pz = z0 + (0.25 + r() * 0.5) * TS;
          if (may(px, pz, 3))
            stand(W.old.L, near, r, px, pz, tr.h[1] * W.old.h * (0.8 + r() * 0.3), tr.w * W.old.w * (0.85 + r() * 0.3), 0.03);
          n -= 2;
        }
        const side = Math.ceil(Math.sqrt(Math.max(1, n)));
        for (let j = 0; j < n; j++) {
          // (scattered, but not two in one place)
          const px = x0 + ((j % side) + 0.1 + r() * 0.8) * (TS / side),
            pz = z0 + (Math.floor(j / side) + 0.1 + r() * 0.8) * (TS / side),
            age = 0.72 + r() * r() * 0.62,
            hh = tr.h[0] + r() * (tr.h[1] - tr.h[0]);
          let roll = r(),
            k = W.kinds[0];
          for (const c of W.kinds)
            if ((roll -= c.share) < 0) {
              k = c;
              break;
            }
          if (!may(px, pz, k.flat ? 2 : 0.5)) continue;
          stand(k.L, near, r, px, pz, hh * k.h * age, tr.w * k.w * (0.75 + r() * 0.5) * (0.6 + 0.4 * age), k.flat ? 0.05 : 0.09);
        }
        continue;
      }
      const o = outs[bi];
      if (T.level(x0 + 14, z0 + 14) > 1.7) continue;
      let wood = 0,
        wet = 0;
      for (const [i, j] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const u = terr(ex + i, ey + j);
        if (u === 3) wood++;
        if (u === 4) wet++;
      }
      const some = (L, s, n, spread) => {
        const cx = x0 + (0.2 + r() * 0.6) * TS,
          cz = z0 + (0.2 + r() * 0.6) * TS;
        for (let i = 0; i < n; i++) {
          const b = r() * 6.283,
            d = Math.sqrt(r()) * spread,
            px = cx + Math.cos(b) * d,
            pz = cz + Math.sin(b) * d,
            g = SIZE[s],
            k = 0.7 + r() * 0.6;
          if (may(px, pz, 1)) stand(L, near, r, px, pz, g[0] * k, g[1] * k * (0.85 + r() * 0.3), 0.08);
        }
      };
      if (wood) some(o.bush, 'bush', Math.floor(o.o.edge * Math.min(2, wood) * (far ? 0.5 : 1) + r()), 13);
      if (wet && r() < o.o.bank) some(o.willow, 'willow', 1 + Math.floor(r() * 2), 8);
      if (t !== 0) continue;
      const dice = r();
      if (dice < o.o.lone) {
        const [, h, w] = o.o.lonely,
          px = x0 + TS * (0.3 + r() * 0.4),
          pz = z0 + TS * (0.3 + r() * 0.4),
          k = 0.85 + r() * 0.35;
        if (may(px, pz, 4)) stand(o.lonely, near, r, px, pz, h * k, w * k, 0.05);
      } else if (dice < o.o.lone + o.o.copse) {
        const f = o.few[Math.floor(r() * o.few.length)];
        some(f.L, f.s, 3 + Math.floor(r() * 4), 8);
      }
    }
  }
  return lists;
}
export { plantWoods, WOODS, OUTSIDE };
