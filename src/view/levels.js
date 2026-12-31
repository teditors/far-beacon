/* Levels (commissions 5 and 10): dungeons, the locked place, places in the sky and under the water. The rules give a
   level as a grid of wall, floor and open air; its look (LOOKS, content) names a `kit` and its colours, and what kind of
   place it is (mine, crypt, castle, wreck...) says how it is built and dressed:

   - WALLS: built ones are panels (levelparts.js PANELS), one for each side of a wall tile that can be seen, plain or
     with a niche, an arch, a drain...; rock ones are one skin of stone, pushed in and out by a field that is the same
     wherever two pieces meet, so there are no seams. A wall tile standing alone is a pillar.
   - PLACES in the sky end in an edge: a lip, a parapet or a rail, rock hanging beneath, and clouds far below.
   - DRESSING stands against walls and in corners, never in the way, and never where the rules have put something.
   - LAMPS stand a few steps apart, and what they light is worked out once (pools.js).

   Everything comes from the seed and the level's id, so a level looks the same each time. It is merged into a few meshes
   in blocks of tiles, so that what is behind you is not drawn. DRESS below says what each kind of place has. */
import * as THREE from 'three';
import { R, mulberry } from './ctx.js';
import { P, kit, linesOn, raw } from './kit.js';
import { celMat, patch } from './cel.js';
import { grid } from './shape.js';
import { addOutline } from './outline.js';
import { surface } from './paint.js';
import { asThing, merge, stuffMat } from './things.js';
import { dk, mix, tools } from './furniture.js';
import { FLATS, LAMPS, PANELS, PARTS } from './levelparts.js';
import { FOLKDRESS } from './folkdeeps.js';
import { pillar } from './fx.js';
import { setPools } from './pools.js';
import { seaSheet } from './water.js';
import { treeMat, treeModel } from './plants.js';
import { Q } from './quality.js';
import { moreOf, oddTouches } from './land/oddplaces.js';
import { store } from './stores.js';

const H = 5, // how high a level's roof is
  BLOCK = 8; // tiles to a block
/* walls: the surface of the wall; panels: [name, how often]; floor: its surface, and metres to a repeat; lamps: which, and
   how many metres apart; props: [name, how often, where]: 'wall' (its back to one), 'corner', 'open' (floor away from the
   walls), 'roof'; lift: how much lighter the place's stone is drawn than its colour in the content (lamps darken it).
   edge: what stands at the drop; under: what hangs beneath. */
const CAVE = { rock: true, wall: 'rock', floor: 'dirt', rep: 5, lift: 1.5 };
const HALL = { wall: 'stone', floor: 'stone', rep: 2.2, lift: 1.45, arches: true, coffers: true };
const DRESS = {
  mine: Object.assign({}, CAVE, {
    lamps: [
      ['lantern', 9],
      ['lampstand', 13],
    ],
    timbers: true,
    props: [
      ['rubble', 5, 'corner'],
      ['crates', 3, 'wall'],
      ['barrels', 2, 'wall'],
      ['orecart', 2, 'wall'],
      ['ore', 6, 'wall'],
      ['tools', 3, 'wall'],
      ['stalagmite', 2, 'corner'],
    ],
  }),
  crypt: Object.assign({}, HALL, {
    panels: [
      ['plain', 5],
      ['niche', 2.5],
      ['slab', 2],
      ['arch', 1],
    ],
    lamps: [
      ['candles', 8],
      ['brazier', 15],
    ],
    props: [
      ['tomb', 3, 'open'],
      ['medallion', 2, 'floor'],
      ['bones', 3, 'corner'],
      ['urns', 4, 'wall'],
      ['rubble', 2, 'corner'],
      ['roots', 2, 'roof'],
    ],
  }),
  cistern: Object.assign({}, HALL, {
    wall: 'brick',
    panels: [
      ['plain', 5],
      ['drain', 2],
      ['arch', 2],
      ['grille', 1],
    ],
    lamps: [['shaft', 12]],
    damp: 0x3f6a52,
    water: 0x2a5660,
    props: [
      ['puddle', 9, 'open'],
      ['grating', 4, 'floor'],
      ['puddle', 5, 'corner'],
      ['rubble', 2, 'corner'],
      ['barrels', 1, 'wall'],
      ['bones', 1, 'corner'],
    ],
  }),
  fungus: Object.assign({}, CAVE, {
    lamps: [
      ['toadstools', 8],
      ['toadstools', 11],
    ],
    damp: 0x5f9a58,
    water: 0x2f6a5c,
    props: [
      ['stalagmite', 3, 'corner'],
      ['puddle', 3, 'open'],
      ['fernlike', 6, 'wall'],
      ['stalactite', 5, 'roof'],
      ['roots', 3, 'roof'],
    ],
  }),
  hold: Object.assign({}, HALL, {
    panels: [
      ['plain', 6],
      ['banner', 3],
      ['arms', 1.3],
      ['arch', 1.5],
      ['grille', 0.8],
    ],
    lamps: [
      ['torch', 9],
      ['brazier', 14],
    ],
    dyes: [0x9a2f30, 0x2f4f86, 0x3f6a44],
    carpets: true,
    props: [
      ['statue', 2, 'wall'],
      ['medallion', 1.5, 'floor'],
      ['crates', 2, 'wall'],
      ['barrels', 2, 'wall'],
      ['rubble', 2, 'corner'],
      ['column', 1, 'open'],
    ],
  }),
  warren: Object.assign({}, CAVE, {
    lamps: [['shaft', 13]],
    shaft: 0xffe6b0,
    props: [
      ['burrow', 6, 'wall'],
      ['nest', 4, 'corner'],
      ['bones', 5, 'corner'],
      ['roots', 7, 'roof'],
      ['rubble', 3, 'corner'],
      ['boulder', 2, 'wall'],
    ],
  }),
  // in the sky
  isle: Object.assign({}, CAVE, {
    wall: 'stone',
    panels: [
      ['plain', 4],
      ['arch', 2],
    ],
    rock: false,
    lift: 1.05,
    ruined: true,
    grass: true,
    edge: 'lip',
    trees: { name: 'isle', tree: { shape: 'broad', color: 0x6a9a48 } },
    props: [
      ['tuft', 30, 'any'],
      ['flowers', 14, 'any'],
      ['boulder', 3, 'corner'],
      ['column', 2, 'open'],
      ['rubble', 3, 'corner'],
      ['statue', 1, 'wall'],
    ],
  }),
  castle: Object.assign({}, HALL, {
    lift: 1,
    coffers: false,
    panels: [
      ['plain', 5],
      ['banner', 2.5],
      ['arch', 1.5],
    ],
    top: 'merlons',
    edge: 'parapet',
    dyes: [0x9a2f30, 0x2f4f86, 0x6a3f86],
    props: [
      ['statue', 2, 'wall'],
      ['barrels', 2, 'wall'],
      ['crates', 1.5, 'wall'],
      ['potted', 1, 'wall'],
      ['medallion', 2, 'floor'],
      ['rubble', 1.5, 'corner'],
    ],
  }),
  city: Object.assign({}, HALL, {
    wall: 'plaster',
    rep: 4,
    lift: 0.98,
    coffers: false,
    arches: false,
    panels: [
      ['houseWindow', 5],
      ['houseDoor', 2.2],
    ],
    house: true,
    top: 'dome',
    edge: 'balustrade',
    cloudy: true,
    dyes: [0x4a86b8, 0xd8785a, 0x6a9a78, 0x8a6ab8, 0xd8a848],
    props: [
      ['medallion', 4, 'floor'],
      ['potted', 6, 'wall'],
      ['lamppost', 3, 'corner'],
      ['crates', 1.5, 'wall'],
      ['urns', 1.5, 'wall'],
    ],
  }),
  moon: Object.assign({}, CAVE, {
    floor: 'plaster',
    rep: 9,
    lift: 1.05,
    edge: 'lip',
    stars: true,
    low: true,
    props: [
      ['crater', 12, 'open'],
      ['boulder', 5, 'open'],
    ],
  }),
  raft: Object.assign({}, HALL, {
    wall: 'wood',
    floor: 'wood',
    rep: 3,
    lift: 1.15,
    coffers: false,
    arches: false,
    boards: true,
    panels: [
      ['boards', 3],
      ['port', 3],
    ],
    edge: 'roperail',
    dyes: [0xc84a3a, 0x3f6ea0, 0xd8a848],
    props: [
      ['barrels', 4, 'wall'],
      ['crates', 4, 'wall'],
      ['net', 3, 'wall'],
      ['sail', 1.6, 'corner'],
      ['lamppost', 1, 'corner'],
    ],
  }),
  // under the water
  merhall: Object.assign({}, HALL, {
    wall: 'shell',
    floor: 'dirt',
    rep: 5,
    lift: 1.25,
    panels: [
      ['plain', 4],
      ['arch', 3],
    ],
    lamps: [
      ['pearl', 10],
      ['shaft', 14],
    ],
    coffers: false,
    sunk: true,
    silt: 0xc8bc8a,
    props: [
      ['medallion', 2, 'floor'],
      ['corals', 8, 'any'],
      ['bigshell', 3, 'wall'],
      ['kelp', 5, 'corner'],
      ['starfish', 5, 'open'],
      ['seagrass', 9, 'any'],
      ['amphorae', 2, 'wall'],
    ],
  }),
  seacave: Object.assign({}, CAVE, {
    lamps: [['shaft', 11]],
    sunk: true,
    silt: 0x9a9674,
    props: [
      ['kelp', 12, 'any'],
      ['seagrass', 10, 'any'],
      ['corals', 3, 'corner'],
      ['boulder', 3, 'wall'],
      ['starfish', 3, 'open'],
      ['stalactite', 4, 'roof'],
      ['bones', 1, 'corner'],
    ],
  }),
  wreck: Object.assign({}, HALL, {
    wall: 'wood',
    floor: 'wood',
    rep: 3,
    lift: 1.5,
    arches: false,
    coffers: false,
    beams: true,
    panels: [
      ['ribs', 4],
      ['port', 1.5],
      ['boards', 1],
    ],
    lamps: [['shaft', 11]],
    sunk: true,
    wet: true,
    props: [
      ['barrels', 3, 'corner'],
      ['crates', 3, 'wall'],
      ['chestOpen', 1.5, 'wall'],
      ['anchor', 1.2, 'wall'],
      ['mast', 1.2, 'open'],
      ['seagrass', 7, 'any'],
      ['kelp', 4, 'corner'],
      ['corals', 2, 'corner'],
      ['starfish', 2, 'open'],
    ],
  }),
  drowned: Object.assign({}, HALL, {
    panels: [
      ['plain', 4],
      ['arch', 3],
      ['slab', 1],
    ],
    lamps: [['shaft', 11]],
    coffers: false,
    sunk: true,
    damp: 0x5a8a5c,
    silt: 0x7f7e62,
    props: [
      ['kelp', 9, 'any'],
      ['seagrass', 9, 'any'],
      ['column', 2.5, 'open'],
      ['statue', 2, 'wall'],
      ['amphorae', 3, 'wall'],
      ['rubble', 3, 'corner'],
      ['starfish', 1, 'open'],
    ],
  }),
};
Object.assign(DRESS, FOLKDRESS); // (commission 17: what each people has under its towns)
DRESS['vault:castle'] = DRESS.hold;
DRESS['vault:barrow'] = DRESS.crypt;
DRESS['vault:temple'] = Object.assign({}, DRESS.crypt, {
  panels: [
    ['plain', 4],
    ['arch', 4],
    ['slab', 1],
  ],
  lamps: [
    ['brazier', 11],
    ['brazier', 14],
  ],
  props: [
    ['statue', 4, 'wall'],
    ['column', 2, 'open'],
    ['urns', 3, 'wall'],
    ['puddle', 2, 'open'],
    ['roots', 3, 'roof'],
  ],
});
const BY_KIT = {
  mine: 'mine',
  rock: 'warren',
  brick: 'cistern',
  castle: 'hold',
  marble: 'city',
  planks: 'raft',
  coral: 'merhall',
  stone: 'crypt',
};
// which dress a level wears: by its theme or its place, or failing that by its kit
function dressOf(S, rec, look) {
  const id = rec.kind === 'vault' ? 'vault:' + ((S.quest && S.quest.vault) || {}).id : rec.theme || rec.place;
  return DRESS[id] || DRESS[BY_KIT[look.kit]] || DRESS.crypt;
}

/* ---------- rock ---------- */
const hash = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
// how far the rock at a point is pushed, in metres each way: the same for every piece that has a corner there
function shove(x, y, z, k) {
  const a = Math.sin(x * 0.61 + z * 0.37 + y * 0.9) + Math.sin(x * 0.23 - z * 0.71 + 2.1),
    b = Math.sin(z * 0.57 - x * 0.31 + y * 0.8 + 1.3) + Math.sin(z * 0.27 + x * 0.66 + 4),
    X = Math.round(x * 16),
    Y = Math.round(y * 16),
    Z = Math.round(z * 16);
  return [
    (a * 0.2 + (hash(X, Y, Z) - 0.5) * 0.62) * k,
    (hash(Y, Z, X) - 0.5) * 0.4 * k,
    (b * 0.2 + (hash(Z, X, Y) - 0.5) * 0.62) * k,
  ];
}
// a sheet of rock from a to b across (corners in x, z) and y0 to y1 up; at(u, v) may give any other sheet
function sheet(nu, nv, at, col, k) {
  const g = grid(
    nv + 1,
    nu,
    false,
    (r, c) => {
      const p = at(c / nu, 1 - r / nv),
        d = shove(p[0], p[1], p[2], k === undefined ? 1 : typeof k === 'function' ? k(c / nu, 1 - r / nv) : k);
      return [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
    },
    {},
  );
  return g;
}

/* ---------- a cached model of a panel or a part ---------- */
const MADE = store('level parts', 260);
function made(name, v, o) {
  const key = [
    name,
    v,
    Q.label,
    o.c,
    o.sprung ? 1 : 0,
    o.ts,
    o.dye || '',
    o.grass || '',
    o.water || '',
    o.of || '',
    o.wood ? 1 : 0,
    o.floor || '',
    o.roofed || '',
    linesOn(),
  ].join('|');
  let m = MADE.get(key);
  if (m) return m;
  const wall = kit(),
    prop = kit(),
    T = tools(prop),
    r = mulberry(v * 7919 + name.length * 101 + name.charCodeAt(0));
  T.weed = (g, c) => prop.add(g, c, {}, { skin: 1400, edge: 0, ink: 0 }); // (things.js sways it)
  // what is of the same stuff as the walls is drawn with them: they match, and their material is the cheaper one
  const own = { stone: 's', brick: 's', wood: 'w' }[o.of];
  if (own)
    T[own] = (g, c, e, more) =>
      wall.add(g, c, e || {}, Object.assign({ uv: 1.6, along: own === 'w' }, more, { skin: undefined }));
  if (PANELS[name])
    PANELS[name]((g, c, x, y, z, more) => wall.add(g, c, { x, y, z }, Object.assign({ uv: o.uv || 2 }, more)), T, o);
  else if (PARTS[name]) PARTS[name](T, r, o);
  m = { wall: wall.empty ? null : wall.build(), prop: prop.empty ? null : prop.build() };
  MADE.set(key, m);
  return m;
}

/* ---------- materials ---------- */
const levelMat = (o, f) => celMat(o, Object.assign({ surf: !!o.map, edge: linesOn() ? 0.02 : 0 }, f));

// which way a stair at tile i is come to: the side with the longest open way (its foot, or its first step, is there)
function facing(map, i) {
  const x = i % R.W,
    y = Math.floor(i / R.W),
    open = (a, b) => {
      const t = a < 0 || b < 0 || a >= R.W || b >= R.H ? R.WALL : map.terrain[b * R.W + a];
      return t !== R.WALL && t !== R.VOID;
    };
  let best = 0,
    most = -1;
  for (const [dx, dy, ry] of [
    [0, 1, 0],
    [1, 0, Math.PI / 2],
    [0, -1, Math.PI],
    [-1, 0, -Math.PI / 2],
  ]) {
    let n = 0;
    while (n < 6 && open(x + dx * (n + 1), y + dy * (n + 1))) n++;
    if (!open(x - dx, y - dy) && n) n += 3; // best with a wall behind it
    if (n > most) (most = n), (best = ry);
  }
  return best;
}

/* ---------- a whole level ---------- */
function levelGroup(S, rec, map, look, ts) {
  const g = new THREE.Group(),
    D = moreOf(dressOf(S, rec, look), rec.theme || rec.place),
    W = R.W,
    T = map.terrain,
    size = W * ts,
    voidy = !!look.void,
    r = mulberry([...rec.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, S.seed | 0)),
    at = (t) => (t + 0.5) * ts - size / 2,
    get = (x, y) => (x < 0 || y < 0 || x >= W || y >= R.H ? (voidy ? R.VOID : R.WALL) : T[y * W + x]),
    isWall = (x, y) => get(x, y) === R.WALL,
    open = (x, y) => get(x, y) !== R.WALL && get(x, y) !== R.VOID,
    air = (x, y) => get(x, y) === R.VOID,
    stone = dk(look.stone, D.lift),
    floorC = dk(D.silt || look.floor, D.silt ? 1 : D.lift),
    roof = look.ceiling !== false,
    blocks = new Map(),
    carpets = new Set(),
    lamps = [],
    faceOf = (i) => facing(map, i),
    busy = new Set(Object.keys(map.sites || {}).map(Number));
  for (const k in map.depots || {}) busy.add(+k);
  for (const t of (R.thingsLeft && R.thingsLeft(S, rec.id)) || []) busy.add(t.y * W + t.x);
  const block = (x, y) => {
    const k = Math.floor(x / BLOCK) + ',' + Math.floor(y / BLOCK);
    let b = blocks.get(k);
    if (!b) blocks.set(k, (b = { wall: [], prop: [], rock: D.rock || voidy ? kit() : null, floor: kit() }));
    return b;
  };
  // stand model `name` at a point of the level, facing ry
  const put = (name, x, y, px, pz, ry, more) => {
    const o = Object.assign(
        {
          ts,
          h: H,
          c: stone,
          floor: floorC,
          built: !D.rock,
          water: D.water,
          grass: D.grass && look.floor,
          wood: D.wall === 'wood',
          of: D.wall,
          roofed: roof,
        },
        more,
      ),
      few =
        {
          pillar: 1,
          pier: 1,
          archway: 1,
          carpet: 1,
          grating: 1,
          medallion: 1,
          merlons: 1,
          parapet: 1,
          balustrade: 1,
          torch: 1,
          lantern: 1,
          brazier: 1,
          pearl: 1,
          lamppost: 1,
          dome: 1,
          up: 1,
          down: 1,
          net: 1,
          anchor: 1,
        }[name] || (PANELS[name] ? 1 : 4),
      m = made(name, Math.floor(r() * few), o),
      b = block(x, y),
      e = { x: px, y: 0, z: pz, ry: ry || 0 };
    if (m.wall) b.wall.push(Object.assign({ g: m.wall }, e));
    if (m.prop) b.prop.push(Object.assign({ g: m.prop }, e));
  };
  const pickFrom = (list) => {
    let n = r() * list.reduce((a, e) => a + e[1], 0);
    for (const e of list) if ((n -= e[1]) < 0) return e[0];
    return list[0][0];
  };

  // ---- the sides of walls that can be seen
  const faces = [],
    SIDES = [
      [0, 1, 0],
      [1, 0, Math.PI / 2],
      [0, -1, Math.PI],
      [-1, 0, -Math.PI / 2],
    ];
  for (let y = 0; y < R.H; y++)
    for (let x = 0; x < W; x++) {
      if (!isWall(x, y)) continue;
      const near = SIDES.filter(([dx, dy]) => !isWall(x + dx, y + dy));
      if (near.length === 4 && !D.rock && !D.house && !D.boards) {
        put('pillar', x, y, at(x), at(y), 0);
        continue;
      }
      for (const [dx, dy, ry] of near)
        faces.push({ x, y, dx, dy, ry, px: at(x) + (dx * ts) / 2, pz: at(y) + (dy * ts) / 2, fx: x + dx, fy: y + dy });
    }
  // rock is one skin: its foot spreads, its head leans in under the roof
  const low = D.low ? 2.4 : H + (roof ? 0.5 : -0.6),
    wide = D.low ? 2 : 3,
    tall = Q.lite ? 2 : D.low ? 2 : 4;
  for (const f of faces) {
    const b = block(f.x, f.y),
      tx = f.dy, // along the wall
      tz = -f.dx;
    if (D.rock) {
      const tone = 0.92 + 0.16 * hash(f.x, f.y, f.dx);
      b.rock.add(
        sheet(
          wide,
          tall,
          (u, v) => [f.px + tx * (u - 0.5) * ts, v * low - (v === 0 ? 0.3 : 0), f.pz + tz * (u - 0.5) * ts],
          null,
          (u, v) => (v === 0 ? 0.6 : 1),
        ),
        D.damp ? mix(stone, D.damp, 0.25 + 0.25 * hash(f.y, f.x, 3)) : stone,
        {},
        { flat: true, uv: 4, shade: (t) => tone * (0.8 + 0.3 * t), edge: Q.lite ? 0 : undefined },
      );
    } else {
      const out = air(f.fx, f.fy);
      let name = out ? (D.house ? 'houseWindow' : 'plain') : pickFrom(D.panels);
      if (D.boards && out) name = 'boards';
      if (voidy && !D.house && !D.boards && name === 'arch' && !open(f.fx, f.fy)) name = 'plain';
      f.name = name;
      put(name, f.x, f.y, f.px, f.pz, f.ry, {
        dye: D.dyes
          ? D.dyes[(D.house ? f.x * 3 + Math.floor(f.y / 6) * 7 + Math.floor(f.x / 6) : Math.floor(r() * 9)) % D.dyes.length]
          : undefined,
      });
      if (D.damp && !Q.lite) {
        // damp climbs the foot of the wall
        b.floor.add(
          P.plane(ts, 0.5),
          dk(D.damp, 0.8),
          { x: f.px + f.dx * 0.19, y: 0.24, z: f.pz + f.dy * 0.19, ry: f.ry },
          { uv: 5, edge: 0 },
        );
      }
    }
  }
  // outer corners get a pier
  if (!D.rock && !D.house)
    for (let y = 0; y <= R.H; y++)
      for (let x = 0; x <= W; x++) {
        const q = [isWall(x - 1, y - 1), isWall(x, y - 1), isWall(x - 1, y), isWall(x, y)],
          n = q.filter(Boolean).length,
          lone = (a, b) => SIDES.every(([dx, dy]) => !isWall(a + dx, b + dy));
        if (n !== 1) continue;
        const i = q.indexOf(true),
          a = x - 1 + (i % 2),
          b = y - 1 + (i >> 1);
        if (lone(a, b) && !D.boards) continue;
        put(
          'pier',
          a < 0 ? 0 : Math.min(W - 1, a),
          b < 0 ? 0 : Math.min(W - 1, b),
          x * ts - size / 2 + (i % 2 ? 0.12 : -0.12),
          y * ts - size / 2 + (i >> 1 ? 0.12 : -0.12),
          0,
        );
      }

  // ---- arches and timbers across the ways
  for (let y = 1; y < R.H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      if (!open(x, y)) continue;
      const ns = isWall(x - 1, y) && isWall(x + 1, y),
        ew = isWall(x, y - 1) && isWall(x, y + 1);
      if (ns === ew || air(x, y)) continue;
      const [ax, ay] = ns ? [0, 1] : [1, 0],
        mouth = (s) =>
          open(x + ax * s, y + ay * s) &&
          (ns ? open(x - 1, y + s) || open(x + 1, y + s) : open(x + s, y - 1) || open(x + s, y + 1));
      if (D.arches && (mouth(1) || mouth(-1))) {
        const s = mouth(1) ? 1 : -1;
        put('archway', x, y, at(x) + ax * s * (ts / 2 - 0.4), at(y) + ay * s * (ts / 2 - 0.4), ns ? 0 : Math.PI / 2);
      }
      if (D.timbers && (x * 3 + y * 5) % 3 === 0) put('timbers', x, y, at(x), at(y), ns ? 0 : Math.PI / 2);
    }

  // ---- the floor, tile by tile (a stair down leaves its tile open)
  const wells = new Set();
  for (const k in map.sites || {}) if (['stairsDown', 'cellar'].includes(map.sites[k].kind) && !voidy) wells.add(+k);
  const rough = D.rock && !D.low;
  for (let y = 0; y < R.H; y++)
    for (let x = 0; x < W; x++) {
      if (!open(x, y)) {
        // under a wall by the drop, and round the foot of a pillar, the floor runs on
        if (!isWall(x, y) || !(voidy || (!D.rock && SIDES.every(([dx, dy]) => open(x + dx, y + dy))))) continue;
      }
      const b = block(x, y),
        i = y * W + x;
      if (wells.has(i)) put('down', x, y, at(x), at(y), faceOf(i));
      else {
        const tone = 0.95 + 0.1 * hash(x, y, 1);
        if (rough && !Q.lite) {
          b.floor.add(
            grid(3, 2, false, (q, c) => {
              const px = at(x) + (c / 2 - 0.5) * ts,
                pz = at(y) + (q / 2 - 0.5) * ts;
              return [px, 0.05 * (Math.sin(px * 1.1 + pz * 0.6) + Math.sin(pz * 1.3 - px * 0.4)) - 0.03, pz];
            }),
            dk(floorC, tone),
            {},
            { uv: D.rep, edge: 0 },
          );
        } else b.floor.add(raw(P.plane(ts, ts).rotateX(-Math.PI / 2)), floorC, { x: at(x), z: at(y) }, { uv: D.rep, edge: 0 });
      }
      // ---- the roof
      if (roof) {
        if (rough)
          b.rock.add(
            sheet(
              Q.lite ? 1 : 2,
              Q.lite ? 1 : 2,
              (u, v) => [at(x) + (u - 0.5) * ts, H + 0.35, at(y) + (v - 0.5) * ts],
              null,
              1.25,
            ),
            dk(stone, 0.62),
            {},
            { flat: true, uv: 4, edge: 0 },
          );
        else {
          b.floor.add(
            raw(P.plane(ts, ts).rotateX(Math.PI / 2)),
            dk(stone, 0.62),
            { x: at(x), y: H, z: at(y) },
            { uv: 3, edge: 0 },
          );
          // ribs across the roof, from wall to wall
          if (D.coffers && !Q.lite)
            for (const [dx, dy] of [
              [1, 0],
              [0, 1],
            ])
              if (open(x + dx, y + dy) && (dx ? x : y) % 2 === 0)
                b.floor.add(
                  P.box(dx ? 0.42 : ts, 0.42, dx ? ts : 0.42),
                  dk(stone, 0.78),
                  { x: at(x) + (dx * ts) / 2, y: H - 0.2, z: at(y) + (dy * ts) / 2 },
                  { uv: 3 },
                );
        }
      }
    }
  // under water there is no roof but the ship's own beams
  if (D.beams)
    for (let y = 0; y < R.H; y += 2)
      for (let x = 0; x < W; x++)
        if (open(x, y))
          block(x, y).floor.add(P.box(ts, 0.34, 0.34), dk(stone, 0.9), { x: at(x), y: H - 0.3, z: at(y) }, { uv: 2 });

  // ---- a carpet down the longest straight way of each hall
  if (D.carpets)
    for (let n = 0; n < 3; n++) {
      let best = null;
      for (let y = 1; y < R.H - 1; y++)
        for (let x = 1; x < W - 1; x++)
          for (const [dx, dy] of [
            [1, 0],
            [0, 1],
          ]) {
            let k = 0;
            while (
              k < 9 &&
              open(x + dx * k, y + dy * k) &&
              !busy.has((y + dy * k) * W + x + dx * k) &&
              !carpets.has((y + dy * k) * W + x + dx * k)
            )
              k++;
            if (!best || k > best.k) best = { k, x, y, dx, dy };
          }
      if (!best || best.k < 4) break;
      for (let k = 0; k < best.k; k++) {
        const x = best.x + best.dx * k,
          y = best.y + best.dy * k;
        carpets.add(y * W + x);
        put('carpet', x, y, at(x), at(y), best.dx ? Math.PI / 2 : 0, { dye: D.dyes[0] });
      }
    }

  // ---- ribs across a way that winds, and what stands in the very middle (folkdeeps.js)
  if (D.ribs)
    for (let x = 2; x < W - 1; x += 3)
      for (let y = 1; y < R.H - 1; y++) {
        if (!open(x, y) || !isWall(x, y - 1)) continue;
        let n = 1;
        while (open(x, y + n)) n++;
        if (n < 5) put(D.ribs, x, y, at(x), at(y) + ((n - 1) * ts) / 2, Math.PI / 2, { ts: n * ts });
      }
  if (D.middle) {
    put(D.middle, W >> 1, W >> 1, at(W >> 1), at(W >> 1), 0);
    busy.add((W >> 1) * W + (W >> 1));
  }

  // ---- lamps, a few steps apart
  const taken = new Set([...busy, ...carpets]),
    far = (x, z, d) => lamps.every((l) => Math.hypot(l.x - x, l.z - z) > d);
  for (const [kind, apart] of D.lamps || []) {
    const L = LAMPS[kind],
      mid = L.on === 'floor' && lamps.length; // (the first sort stands by the walls, a second out in the hall)
    if (L.on === 'wall') {
      for (const f of faces) {
        if (!open(f.fx, f.fy) || !['plain', undefined].includes(f.name)) continue;
        const x = f.px + f.dx * (D.rock ? 0.35 : 0.02),
          z = f.pz + f.dy * (D.rock ? 0.35 : 0.02);
        if (!far(x, z, apart)) continue;
        put(kind, f.fx, f.fy, x, z, f.ry);
        f.lamp = true;
        lamps.push({ x: x + f.dx * 0.45, z: z + f.dy * 0.45, r: L.r, color: L.color, k: L.k, high: L.high });
      }
    } else {
      const spots = [];
      for (let y = 1; y < R.H - 1; y++)
        for (let x = 1; x < W - 1; x++) {
          if (!open(x, y)) continue;
          const n = SIDES.filter(([dx, dy]) => isWall(x + dx, y + dy));
          if (
            L.on === 'air' || mid
              ? n.length === 0 && !taken.has(y * W + x)
              : n.length > 0 && n.length < 3 && !taken.has(y * W + x)
          )
            spots.push([x, y, n, hash(x, y, 9)]);
        }
      spots.sort((a, b) => a[3] - b[3]);
      for (const [x, y, n] of spots) {
        // against its wall, or in the corner of two
        let px = at(x),
          pz = at(y);
        if (mid) (px += 1.2), (pz += 1.2);
        else if (L.on === 'floor') for (const [dx, dy] of n) (px += dx * (ts / 2 - 1.0)), (pz += dy * (ts / 2 - 1.0));
        if (!far(px, pz, apart)) continue;
        if (L.on === 'floor') {
          put(kind, x, y, px, pz, r() * 6);
          taken.add(y * W + x);
        } else {
          // light falling from a grating, a crack or the surface of the water
          const m = pillar('beam', H + 3, 1.5, D.shaft || (D.sunk ? look.glow || L.color : L.color), 0.32);
          m.position.set(px, -0.1, pz);
          g.add(m);
        }
        lamps.push({ x: px, z: pz, r: L.r, color: L.on === 'air' && D.shaft ? D.shaft : L.color, k: L.k, high: L.high });
      }
    }
  }

  // ---- dressing
  const against = [],
    corners = [],
    middles = [];
  for (let y = 1; y < R.H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      if (!open(x, y) || taken.has(y * W + x)) continue;
      const n = SIDES.filter(([dx, dy]) => isWall(x + dx, y + dy)),
        drop = SIDES.some(([dx, dy]) => air(x + dx, y + dy));
      if (n.length === 1) against.push([x, y, n]);
      else if (n.length === 2 && n[0][0] + n[1][0] !== 0 && n[0][1] + n[1][1] !== 0) corners.push([x, y, n]);
      else if (n.length === 0 && !drop) middles.push([x, y, n]);
    }
  const total = against.length + corners.length + middles.length,
    many = (Q.lite ? 0.5 : 1) * (voidy ? 0.45 : 0.5) * (D.fuller || 1);
  const sum = D.props.reduce((a, e) => a + e[1], 0);
  for (const [name, w, where] of D.props) {
    if (!PARTS[name]) continue;
    let n = Math.round((total * many * w) / sum);
    const from =
      where === 'wall'
        ? against
        : where === 'corner'
          ? corners.length > 3
            ? corners
            : against
          : where === 'open' || where === 'floor'
            ? middles
            : where === 'roof'
              ? null
              : null;
    for (let tries = 0; n > 0 && tries < n * 6; tries++) {
      const list = from || [against, corners, middles][Math.floor(r() * 3)];
      if (!list.length) continue;
      const [x, y, near] = list[Math.floor(r() * list.length)],
        i = y * W + x,
        soft = where === 'roof' || FLATS.includes(name);
      if (taken.has(i) && !soft) continue;
      let px = at(x),
        pz = at(y),
        ry = r() * 6.28;
      if (where !== 'floor' && (where === 'roof' || soft || (where !== 'wall' && where !== 'corner' && !near.length))) {
        px += (r() - 0.5) * ts * 0.7;
        pz += (r() - 0.5) * ts * 0.7;
      }
      if (!soft && near.length) {
        const [dx, dy] = near[0],
          deep = { burrow: 0.05, ore: 0.1, tools: 0.35, net: 0.4, anchor: 0.45 }[name];
        px =
          at(x) +
          dx * (ts / 2 - (deep === undefined ? 1.05 : deep)) +
          (near[1] ? near[1][0] * (ts / 2 - 1.15) : dy * (r() - 0.5) * 1.6);
        pz =
          at(y) +
          dy * (ts / 2 - (deep === undefined ? 1.05 : deep)) +
          (near[1] ? near[1][1] * (ts / 2 - 1.15) : dx * (r() - 0.5) * 1.6);
        ry = Math.atan2(-dx, -dy);
        if (['orecart', 'crates', 'barrels'].includes(name)) ry += name === 'orecart' ? Math.PI / 2 : 0;
      }
      if (!soft) taken.add(i);
      put(name, x, y, px, pz, ry, { dye: D.dyes && D.dyes[Math.floor(r() * D.dyes.length)] });
      n--;
    }
  }

  // ---- trees, on an isle that has them
  if (D.trees) {
    const spots = [];
    for (const [x, y, n] of [...middles, ...against]) if (hash(x, y, 21) < 0.07 && !taken.has(y * W + x)) spots.push([x, y, n]);
    const sort = treeModel(D.trees, (Q.outline || 0) >= 3 ? 2 : 1),
      t = new THREE.InstancedMesh(sort, treeMat(D.trees, (Q.outline || 0) >= 3 ? 2 : 1, true), Math.max(1, spots.length)),
      e = new THREE.Object3D();
    t.count = spots.length;
    spots.forEach(([x, y], i) => {
      const h = 5 + 4 * hash(x, y, 22);
      e.position.set(at(x) + 1.3 * (hash(x, y, 23) - 0.5), -0.05, at(y) + 1.3 * (hash(x, y, 24) - 0.5));
      e.rotation.y = 6.3 * hash(x, y, 25);
      e.scale.set(h * 0.62, h, h * 0.62);
      e.updateMatrix();
      t.setMatrixAt(i, e.matrix);
    });
    t.frustumCulled = false;
    if (spots.length) g.add(t);
  }

  // ---- what stands on the walls, and the edge of a place in the sky
  if (voidy) {
    for (let y = 0; y < R.H; y++)
      for (let x = 0; x < W; x++) {
        if (isWall(x, y)) {
          const b = block(x, y);
          // the top of the wall
          if (!D.rock)
            b.floor.add(P.box(ts, 0.3, ts), D.house ? 0xf0ead8 : dk(stone, 1.05), { x: at(x), y: H + 0.0, z: at(y) }, { uv: 3 });
          else
            b.rock.add(
              sheet(2, 2, (u, v) => [at(x) + (u - 0.5) * ts, low, at(y) + (0.5 - v) * ts], null, 1),
              dk(stone, 1.12),
              {},
              { flat: true, uv: 4 },
            );
          if (D.top === 'dome' && (x + y * 2) % 3 === 0)
            put('dome', x, y, at(x), at(y), 0, { dye: D.dyes[Math.floor(x / 6 + y / 6) % D.dyes.length] });
          if (D.top === 'merlons')
            for (const [dx, dy, ry] of SIDES)
              if (!isWall(x + dx, y + dy)) put('merlons', x, y, at(x) + (dx * ts) / 2, at(y) + (dy * ts) / 2, ry);
          if (D.boards) b.floor.add(P.box(ts + 0.5, 0.16, ts + 0.5), 0x9a6a48, { x: at(x), y: H + 0.2, z: at(y) }, { uv: 2 });
        }
        if (air(x, y)) continue;
        const b = block(x, y);
        for (const [dx, dy, ry] of SIDES) {
          if (!air(x + dx, y + dy)) continue;
          const px = at(x) + (dx * ts) / 2,
            pz = at(y) + (dy * ts) / 2,
            tx = dy,
            tz = -dx;
          if (open(x, y) && D.edge && D.edge !== 'lip') put(D.edge, x, y, px, pz, ry);
          if (look.water) {
            // the logs and barrels the deck floats on
            b.floor.add(P.box(dx ? 0.3 : ts, 1.5, dx ? ts : 0.3), dk(stone, 0.7), { x: px, y: -0.77, z: pz }, { uv: 2 });
            continue;
          }
          // rock falling away beneath, inward as it goes
          const drop = 5 + 9 * hash(x, y, 5),
            soil = D.grass ? 0x8a6a48 : stone;
          b.rock.add(
            sheet(
              2,
              3,
              (u, v) => {
                const t = 1 - v,
                  k = (t * t * 0.7 + t * 0.2) * ts;
                return [
                  px + tx * (u - 0.5) * ts - dx * k,
                  -t * (drop * (0.6 + 0.4 * Math.sin(u * 3.14))) - 0.02,
                  pz + tz * (u - 0.5) * ts - dy * k,
                ];
              },
              null,
              (u, v) => (v === 1 ? 0 : 1.5),
            ),
            soil,
            {},
            { flat: true, uv: 4, shade: (t) => 0.62 + 0.42 * t },
          );
          if (D.edge === 'lip') {
            // a turf or a dust lip that hangs over it
            b.rock.add(
              sheet(
                4,
                2,
                (u, v) => {
                  const t = 1 - v;
                  return [
                    px + tx * (u - 0.5) * ts + dx * (0.12 + 0.35 * Math.sin(t * 2.2)),
                    t ? -t * (0.35 + 0.5 * hash(Math.round(u * 4) + x, y, 7)) : 0.04,
                    pz + tz * (u - 0.5) * ts + dy * (0.12 + 0.35 * Math.sin(t * 2.2)),
                  ];
                },
                null,
                0,
              ),
              dk(floorC, D.grass ? 1.12 : 1.05),
              {},
              { uv: 3, edge: 0, shade: (t) => 0.75 + 0.3 * t },
            );
            b.floor.add(
              P.box(dx ? 0.5 : ts, 0.04, dx ? ts : 0.5),
              dk(floorC, 1.08),
              { x: px + dx * 0.1, y: 0.02, z: pz + dy * 0.1 },
              { uv: D.rep, edge: 0, ink: 0 },
            );
          }
        }
        // the underside: rock hanging in points
        if (!look.water && !Q.lite && hash(x, y, 2) < 0.3 && [1, 0, -1].every((a) => [1, 0, -1].every((c) => !air(x + a, y + c))))
          b.rock.add(
            raw(new THREE.ConeGeometry(ts * 0.95, 7 + 14 * hash(x, y, 4), 6, 1, true).rotateX(Math.PI)),
            dk(stone, 0.62),
            { x: at(x), y: -9 - 6 * hash(x, y, 6), z: at(y) },
            { flat: true, uv: 5, edge: 0 },
          );
      }
    g.add(D.stars ? starDome(look) : look.water ? skyDome(look, true) : skyDome(look, false));
    if (!look.water && !D.stars) g.add(cloudSea(D.cloudy ? -7 : -26));
    if (look.water) {
      // a town that floats: the sea all round, a little below the decks
      const sea = seaSheet(W * ts * 6, 0x2f6f9a);
      sea.position.y = -0.9;
      g.add(sea);
    }
  }
  if (D.sunk && !Q.lite) g.add(bubbles(size, r, open, at));
  oddTouches(g, { place: rec.theme || rec.place, voidy, sunk: D.sunk, r, ts, at, open, air, busy, floorC, stone, W, H: R.H });

  // ---- merged, block by block
  const wallMat = levelMat({ map: surface(D.wall, 1) }),
    rockMat = levelMat({ map: surface('rock', 1) }),
    floorMat = levelMat({ map: surface(D.floor, 0) }, { edge: 0 }); // (no corners to draw on a floor: a cheaper shader)
  const mesh = (geo, mat, line, order) => {
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = order; // what stands in front first, so little is painted that will be covered
    geo.computeBoundingSphere();
    g.add(m);
    if (line) addOutline(m, 2, 40);
    m.receiveShadow = false;
    return m;
  };
  for (const b of blocks.values()) {
    if (b.wall.length) mesh(merge(b.wall), wallMat, true, 50);
    if (b.prop.length) mesh(merge(b.prop), stuffMat(), true, 1);
    if (b.rock && !b.rock.empty) mesh(b.rock.build(), rockMat, false, 51);
    if (!b.floor.empty) mesh(b.floor.build(), floorMat, false, 60);
  }
  // what the lamps light, kept beside the model (scene.js keeps models by the same names)
  const solid = (x, z) => isWall(Math.floor((x + size / 2) / ts), Math.floor((z + size / 2) / ts));
  POOLS.set(S.seed + ':' + rec.id, { list: lamps, size, blocked: solid });
  return g;
}

/* ---------- the open sky round a place in it ---------- */
/* Heaped clouds, drawn once into a texture that repeats: r how deep inside the nearest puff, g how squarely its light
   side is toward you, b a soft noise for the clouds overhead. Reading it is far cheaper than working it out a pixel. */
let PUFFS = null;
function puffs() {
  if (PUFFS) return PUFFS;
  const N = 256,
    C = 12, // cells across
    out = new Uint8Array(N * N * 4),
    h = (x, y, k) => hash(((x % C) + C) % C, ((y % C) + C) % C, k),
    soft = (x, y, n) => {
      // value noise of n cells across, repeating
      const X = (x / N) * n,
        Y = (y / N) * n,
        i = Math.floor(X),
        j = Math.floor(Y),
        u = X - i,
        v = Y - j,
        s = u * u * (3 - 2 * u),
        t = v * v * (3 - 2 * v),
        g = (a, b) => hash(a % n, b % n, n);
      return (g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t;
    };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let deep = 0,
        lit = 0;
      for (const [n, k, w] of [
        [1, 1, 1],
        [2, 5, 0.42],
      ]) {
        const px = (x / N) * C * n,
          py = (y / N) * C * n,
          i = Math.floor(px),
          j = Math.floor(py);
        let b = 0,
          l = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const ox = h((i + dx) % (C * n), j + dy, k),
              oy = h(i + dx, (j + dy) % (C * n), k + 1),
              ex = i + dx + ox - px,
              ey = j + dy + oy - py,
              r = 0.62 + 0.42 * ox,
              q = 1 - Math.hypot(ex, ey) / r;
            if (q > b) (b = q), (l = (ex * 0.6 - ey * 0.5) / r);
          }
        deep += b * w;
        lit += l * w;
      }
      out.set(
        [
          255 * Math.min(1, deep / 1.42),
          127 + 110 * lit,
          255 * (soft(x, y, 6) * 0.6 + soft(x, y, 14) * 0.28 + soft(x, y, 32) * 0.12),
          255,
        ],
        (y * N + x) * 4,
      );
    }
  PUFFS = new THREE.DataTexture(out, N, N, THREE.RGBAFormat);
  PUFFS.wrapS = PUFFS.wrapT = THREE.RepeatWrapping;
  PUFFS.magFilter = THREE.LinearFilter;
  PUFFS.minFilter = THREE.LinearMipmapLinearFilter;
  PUFFS.generateMipmaps = true;
  PUFFS.needsUpdate = true;
  PUFFS.dispose = () => {};
  return PUFFS;
}
const CLOUD_T = { value: 0 };
const domeMat = (frag, uniforms) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    defines: Q.lite ? { LITE: '' } : {},
    uniforms,
    vertexShader:
      'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = vec4(p.xy, p.w * 0.99999, p.w); }',
    fragmentShader: `varying vec3 vD;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
${frag}`,
  });
const domeMesh = (mat) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 16), mat);
  m.frustumCulled = false;
  m.renderOrder = 70; // only where nothing else is
  return m;
};
// day: the sky deepening upward in steps, the sun, a few drawn clouds
function skyDome(look, sea) {
  return domeMesh(
    domeMat(
      `uniform vec3 low; uniform vec3 high; uniform float tm; uniform sampler2D puffs;
void main(){ vec3 d = normalize(vD); float up = d.y;
  float t = clamp(up * 1.5 + 0.12, 0.0, 1.0), s = floor(t * 7.0), f = fract(t * 7.0), w = fwidth(t * 7.0);
  vec3 c = mix(low, high, (s + smoothstep(1.0 - w * 2.0, 1.0, f)) / 7.0);
  vec3 sd = normalize(vec3(-0.45, 0.62, 0.35)); float a = dot(d, sd), aw = fwidth(a);
  c = mix(c, vec3(1.0, 0.97, 0.82), 0.35 * smoothstep(0.985 - aw, 0.985 + aw, a)); c = mix(c, vec3(1.0, 0.99, 0.9), smoothstep(0.9965 - aw, 0.9965 + aw, a));
#ifndef LITE
  if (up > 0.02) { vec2 q = d.xz / (up + 0.18) * 0.21 + tm * 0.0012; float n = texture2D(puffs, q).b, nw = fwidth(n) + 0.004, k = smoothstep(0.02, 0.2, up);
    c = mix(c, mix(low, vec3(1.0), 0.6), smoothstep(0.58 - nw, 0.58 + nw, n) * k); c = mix(c, vec3(1.0), smoothstep(0.65 - nw, 0.65 + nw, n) * k); }
#endif
  gl_FragColor = vec4(c, 1.0); }`,
      {
        low: { value: new THREE.Color(mix(look.bg, 0xffffff, sea ? 0.25 : 0.45)) },
        high: { value: new THREE.Color(mix(look.bg, 0x2f6ab8, 0.65)) },
        tm: CLOUD_T,
        puffs: { value: puffs() },
      },
    ),
  );
}
// the moon's: black, stars of three sizes, and the world hanging over the edge
function starDome() {
  return domeMesh(
    domeMat(
      `void main(){ vec3 d = normalize(vD); vec3 c = vec3(0.02, 0.025, 0.06);
  for (int i = 0; i < 3; i++) { float s = 26.0 + float(i) * 22.0; vec3 a = abs(d); vec2 q = a.y > a.x && a.y > a.z ? d.xz / a.y : a.x > a.z ? d.yz / a.x + 5.0 : d.xy / a.z + 11.0;
    q *= s; vec2 id = floor(q), f = fract(q) - 0.5; float h = h2(id + float(i) * 17.0); vec2 o = vec2(h2(id + 3.0), h2(id + 9.0)) * 0.6 - 0.3; float r = length(f - o), w = fwidth(r);
    c += step(0.86, h) * (1.0 - smoothstep(0.075 - w, 0.075 + w, r)) * mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.9, 0.7), h2(id + 5.0)) * (1.0 - float(i) * 0.25); }
  vec3 e = normalize(vec3(0.55, 0.32, -0.75)); float a = dot(d, e), w = fwidth(a) + 1e-5, on = smoothstep(0.972 - w, 0.972 + w, a);
  c = mix(c, vec3(0.25, 0.45, 0.8), 0.35 * smoothstep(0.964 - w, 0.964 + w, a));
  if (on > 0.0) { vec3 x = normalize(cross(e, vec3(0.0, 1.0, 0.0))), y = cross(x, e); vec2 p = vec2(dot(d, x), dot(d, y)) / 0.235; float z = sqrt(max(0.0, 1.0 - dot(p, p)));
    float n = n2(p * 3.0 + 4.0) * 0.6 + n2(p * 7.0 + 1.0) * 0.4, nw = fwidth(n) + 0.004; vec3 b = mix(vec3(0.16, 0.42, 0.75), vec3(0.42, 0.66, 0.38), smoothstep(0.52 - nw, 0.52 + nw, n));
    float cl = n2(p * vec2(3.0, 7.0) + 20.0), cw = fwidth(cl) + 0.004; b = mix(b, vec3(0.96), smoothstep(0.62 - cw, 0.62 + cw, cl));
    float l = dot(vec3(p, z), normalize(vec3(-0.6, 0.5, 0.6))), lw = fwidth(l) + 0.004; b *= mix(vec3(0.14, 0.16, 0.34), vec3(1.0), 0.5 * smoothstep(0.0 - lw, 0.0 + lw, l) + 0.5 * smoothstep(0.3 - lw, 0.3 + lw, l)); c = mix(c, b, on); }
  gl_FragColor = vec4(c, 1.0); }`,
      {},
    ),
  );
}
// clouds far below, in heaped shapes of three tones, drifting
function cloudSea(y) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      defines: Q.lite ? { LITE: '' } : {},
      uniforms: { tm: CLOUD_T, puffs: { value: puffs() }, sky: { value: new THREE.Color(0xcfe2f4) } },
      vertexShader:
        'varying vec2 vP; varying float vF; void main(){ vP = position.xz; vec4 v = modelViewMatrix * vec4(position, 1.0); vF = -v.z; gl_Position = projectionMatrix * v; }',
      fragmentShader: `uniform float tm; uniform vec3 sky; uniform sampler2D puffs; varying vec2 vP; varying float vF;
void main(){
#ifdef LITE
  gl_FragColor = vec4(mix(mix(vec3(0.72, 0.8, 0.92), vec3(0.99, 0.99, 0.97), step(0.52, texture2D(puffs, vP * 0.0036).g)), sky, smoothstep(120.0, 700.0, vF)), 1.0);
#else
  vec4 a = texture2D(puffs, vP * 0.0036 + vec2(tm * 0.0016, 0.0)), b = texture2D(puffs, vP * 0.0011 + vec2(tm * 0.0009, 0.3));
  float h = a.r * 1.1 + (b.b - 0.5) * 0.9, l = a.g * 2.3 - 1.15, w = fwidth(l) + 0.01, hw = fwidth(h) + 0.01, far = smoothstep(120.0, 700.0, vF);
  vec3 c = mix(vec3(0.62, 0.72, 0.86), vec3(0.83, 0.89, 0.96), smoothstep(0.18 - hw, 0.18 + hw, h));
  c = mix(c, vec3(0.99, 0.99, 0.97), smoothstep(0.05 - w, 0.05 + w, l) * smoothstep(0.3 - hw, 0.3 + hw, h));
  gl_FragColor = vec4(mix(c, sky, far), 1.0);
#endif
}`,
    }),
  );
  m.position.y = y;
  m.renderOrder = 65;
  return m;
}
// strings of bubbles going up from the bed
const BUB_T = CLOUD_T;
function bubbles(size, r, open, at) {
  const p = [],
    s = [];
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * R.W),
      y = Math.floor(r() * R.H);
    if (!open(x, y)) continue;
    const px = at(x) + (r() - 0.5) * 2.5,
      pz = at(y) + (r() - 0.5) * 2.5;
    for (let j = 0; j < 9; j++) p.push(px, j / 9, pz), s.push(0.5 + r() * 0.9);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { tm: BUB_T },
      vertexShader:
        'attribute float s; uniform float tm; varying float vK; void main(){ vec3 p = position; float t = fract(p.y + tm * 0.09 * (0.7 + 0.3 * s)); p.y = t * 5.5; p.x += sin(t * 14.0 + s * 9.0) * 0.12; vec4 v = modelViewMatrix * vec4(p, 1.0); vK = 1.0 - smoothstep(12.0, 24.0, -v.z); gl_PointSize = s * 95.0 / max(0.5, -v.z); gl_Position = projectionMatrix * v; }',
      fragmentShader:
        'varying float vK; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q), w = fwidth(r); float ring = smoothstep(0.34 - w, 0.34, r) * (1.0 - smoothstep(0.46 - w, 0.46, r)); float hi = 1.0 - smoothstep(0.09 - w, 0.09, length(q - vec2(-0.14, -0.14))); float a = (ring * 0.7 + hi) * vK; if (a < 0.02) discard; gl_FragColor = vec4(0.8, 0.96, 0.96, a * 0.8); }',
    }),
  );
  m.frustumCulled = false;
  return m;
}
// one part by itself, for the gallery
function levelModel(name, v, c, how) {
  const g = new THREE.Group(),
    house = /^house/.test(name),
    wood = ['boards', 'port', 'ribs'].includes(name),
    m = made(name, v || 0, {
      ts: 4,
      h: 5,
      c: c !== undefined ? c : house ? 0xf0ead8 : wood ? 0x9a7450 : 0x9a9488,
      dye: house ? 0x4a86b8 : 0x9a2f30,
      floor: 0x8a8276,
    });
  for (const [geo, mat] of [
    [m.wall, levelMat({ map: surface(how ? how : house ? 'plaster' : wood ? 'wood' : 'stone', 1) })],
    [m.prop, stuffMat()],
  ]) {
    if (!geo) continue;
    const q = new THREE.Mesh(asThing(geo), mat);
    addOutline(q, 2, 60);
    g.add(q);
  }
  return g;
}
const POOLS = store('pools of light', 40);
// light the level you are in with its own lamps (none: no pools)
const usePools = (S, rec) => setPools(rec ? POOLS.get(S.seed + ':' + rec.id) : null);
const updateLevels = (t) => (CLOUD_T.value = t);
export { facing, levelModel, levelGroup, usePools, updateLevels, dressOf, made as levelPart };
