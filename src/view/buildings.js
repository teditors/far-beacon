/* Towns and hamlets, built in their own style (commission 5; drawn anew in commission 10). The rules give a town as a
   grid of wall and floor tiles; every block of wall is a building. Here each block becomes a house of its town's climate
   (what it is built of, its roof), dressed by the town's trade (what stands in the streets) and coloured by its custom
   (banners, lanterns, flowers, fences), from the data in content/townlooks.js. The elder's hall, the inn and the shop
   each get their marks. The parts of a house (windows, doors, roofs, signs) are in houseparts.js, what stands in the
   streets in props.js. All of a town is merged by surface into a dozen meshes: a dozen draw calls a town.
   At night its windows and lamps glow (setNight, called each frame). */
import * as THREE from 'three';
import { R, TOWN_TS } from './ctx.js';
import { P, WIND, inPieces, kit, kitMat, raw } from './kit.js';
import { share } from './weld.js';
import { patch } from './cel.js';
import { addOutline, outlineOn, smoothNormals } from './outline.js';
import { surface } from './paint.js';
import { Q } from './quality.js';
import { feline } from './themeflag.js';
import { roofCat, roofEars } from './catworld.js';
import { FURS } from './catkit.js';
import {
  NIGHT,
  chimney,
  dark,
  doorAt,
  face,
  gableRoof,
  glassMat,
  hipRoof,
  lantern,
  logEnds,
  signOf,
  turn,
  windowAt,
} from './houseparts.js';
import { PROPS, flag, lamp } from './props.js';
import { pulse } from './folk/beat.js';
import { drawn, folkBuilding, folkLamp, start } from './folk/frame.js';
import { turningOf } from './folk/halls/turning.js';
import { hallFor } from './folk/halls/index.js';
import { stainMat, vaultMat } from './folk/halls/light.js';
import { commonArch, commonBank, commonWell } from './folk/commons.js';
import { bubbleMat } from './folk/bubble.js';
import { combMat, patchMat, tileMat } from './folk/broken.js';
import { landFor } from './folk/conditions.js';
import { landTown } from './folk/lands.js';
import { basinSheets, cornerTown } from './folk/corners.js';
import { commonLand } from './folk/common.js';
import { fallen, marry, shared } from './folk/meeting.js';
import { folkThing, streets, townOf, wallBlock, loreStone } from './folk/street.js';

// small seeded dice for one town
function dice(seed) {
  let a = seed | 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.pick = (list) => list[Math.floor(r() * list.length) % list.length];
  return r;
}
const hash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h | 0;
};
const hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');

/* ---------- the style of a town ---------- */
function climateOf(biome) {
  const L = R.C.townLooks;
  return (biome && biome.parts && biome.parts.climate) || (biome && L.biomeClimate[biome.id]) || 'temperate';
}
function styleOf(S, townId, biome) {
  const L = R.C.townLooks,
    t = townId ? R.townById(S, townId) : null,
    culture = t ? (t === S.town ? S.townCulture : t.culture) : null,
    area = t && t.area;
  if (!biome) biome = area && S.areas[area] ? R.byId(R.C.biomes, S.areas[area].biome) : R.biomeOf(S);
  const climate = climateOf(biome),
    st = Object.assign({ climate }, L.climates[climate] || L.climates.temperate),
    tr = (culture && L.trades[culture.trade]) || {},
    cu = (culture && L.customs[culture.custom]) || {},
    ra = (culture && culture.rare && L.rares[culture.rare]) || {};
  Object.assign(st, {
    props: tr.props || ['barrel', 'crates'],
    chimneys: tr.chimneys !== undefined ? tr.chimneys : 0.3,
    awning: tr.awning || '#8a5a3a',
    banners: cu.banners || ['#8a3a2a'],
    lanterns: cu.lanterns !== undefined ? cu.lanterns : 1,
    flowers: !!cu.flowers,
    fences: !!cu.fences,
    tower: !!cu.tower,
    shrine: !!cu.shrine,
    stones: !!cu.stones,
  });
  for (const k in ra) st[k] = ra[k];
  if (ra.walls) st.wallMix = [ra.walls];
  if (ra.lost) {
    // the people who never fell build in their own stone, under their own sign
    const stone = R.trait(S, 'style').stone;
    st.walls = 'stone';
    st.wall = [stone, stone];
    st.banners = [R.trait(S, 'affinity').color];
  }
  st.banners = st.banners.map((c) => (c === 'god' ? hex(R.godOf(S).color) : c));
  st.biome = biome;
  // the people who live there, if they have a culture that can be drawn (commission 14): see folk/frame.js
  if ((t || !townId) && !ra.lost) {
    const f = t ? R.folkAt(S, t) : R.folkOfLand(S, biome); // (a hamlet is of the people who like that land best)
    landFor(f);
    if (drawn(f.parts)) (st.folk = f), (st.banners = R.paletteOf(f.palette).cloth);
  }
  return st;
}

/* ---------- materials shared by every town: flames and lamp halos change with the hour ---------- */
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
GLOW.dispose = () => {};
const NEON = new THREE.MeshBasicMaterial({ vertexColors: true });
NEON.dispose = () => {};
/* The hands of a town's clocks: two boxes a face, turned to the hour on the graphics card, so that a town can be copied
   and kept as it is (setClocks: each frame, from the game's own time). */
const HANDS = [0, 1].map(() => {
  const at = { value: 0 },
    m = patch(new THREE.MeshBasicMaterial({ color: 0x22222a }), 'hand', (sh) => {
      sh.uniforms.handAt = at;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float handAt;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.xy = mat2(cos(handAt), sin(handAt), -sin(handAt), cos(handAt)) * transformed.xy;',
        );
    });
  m.dispose = () => {};
  return { at, m };
});
function handsOf(list) {
  const g = new THREE.Group();
  for (const { x, y, z, ry, s } of list)
    [
      [0.13, 0.52],
      [0.08, 0.76],
    ].forEach(([w, l], i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w * s, l * s, 0.04).translate(0, l * s * 0.42, 0.02 * i), HANDS[i].m);
      m.position.set(x, y, z);
      m.rotation.y = ry || 0;
      g.add(m);
    });
  return g;
}
// minutes: the time of day, 0 at midnight
function setClocks(minutes) {
  HANDS[0].at.value = (-Math.PI * 2 * (minutes % 720)) / 720;
  HANDS[1].at.value = (-Math.PI * 2 * (minutes % 60)) / 60;
}
let HALO = null;
function haloMat() {
  if (HALO) return HALO;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  // light falling off in three clear rings
  for (const [q, o] of [
    [62, 0.12],
    [40, 0.2],
    [20, 0.42],
  ]) {
    g.fillStyle = 'rgba(255,190,100,' + o + ')';
    g.beginPath();
    g.arc(64, 64, q, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  HALO = new THREE.PointsMaterial({
    map: tex,
    size: 5,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0,
  });
  HALO.dispose = () => {};
  return HALO;
}
// night: 0 by day, 1 at night. Windows go from glass to warm light, the halos round lamps fade in.
function setNight(night) {
  NIGHT.value = night;
  const one = pulse(); // in a town of the Afronauts all of it swells on the one
  GLOW.color.setScalar((0.72 + 0.28 * night) * one);
  NEON.color.setScalar((0.32 + 0.68 * night) * one);
  if (HALO) {
    HALO.opacity = night * 0.85 * one;
    HALO.visible = night > 0.05;
  }
}

/* Smoke from the chimneys: a few soft puffs over each, rising, growing, drifting with the wind and fading, all of it
   worked out on the graphics card from the time, so a whole town's smoke is one draw call and costs the processor
   nothing. */
let PUFF = null;
function smokeOf(at, color) {
  const n = 9,
    pos = new Float32Array((at.length / 3) * n * 3),
    seed = new Float32Array((at.length / 3) * n);
  for (let c = 0, q = 0; c < at.length; c += 3)
    for (let i = 0; i < n; i++, q++) {
      pos.set([at[c], at[c + 1], at[c + 2]], q * 3);
      seed[q] = i / n + (c % 7) * 0.13;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  if (!PUFF) {
    // a puff as it is drawn: a few billows, light above, shaded below
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    for (const [col, dy, k] of [
      ['rgb(206,208,216)', 2, 1],
      ['rgb(255,255,255)', -3, 0.86],
    ]) {
      x.fillStyle = col;
      for (const [px, py, q] of [
        [32, 32, 17],
        [19, 36, 11],
        [45, 36, 11],
        [25, 24, 11],
        [40, 23, 12],
      ]) {
        x.beginPath();
        x.arc(px, py + dy, q * k, 0, Math.PI * 2);
        x.fill();
      }
    }
    PUFF = new THREE.CanvasTexture(c);
  }
  const m = new THREE.PointsMaterial({
    map: PUFF,
    color: color || 0xcfcac2,
    size: 4,
    transparent: true,
    depthWrite: false,
    opacity: 0.8,
  });
  patch(m, 'smoke', (sh) => {
    sh.uniforms.sTime = WIND.time;
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float seed;\nuniform float sTime;\nvarying float vFade;\nvarying float vTurn;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
float ph = fract(sTime * 0.08 + seed);
transformed.y += ph * 13.0;
transformed.x += ph * ph * 6.0 + sin(sTime * 0.7 + seed * 9.0) * 0.6;
transformed.z += ph * ph * 2.0;
vFade = min(1.0, sin(ph * 3.14159) * 1.4);
vTurn = 1.1 * sin(seed * 41.0) + ph * 0.8;`,
      )
      .replace('gl_PointSize = size;', 'gl_PointSize = size * (0.4 + ph * 1.7 + 0.35 * fract(seed * 7.3));');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFade;\nvarying float vTurn;')
      .replace(
        '#include <map_particle_fragment>',
        `vec2 pc = gl_PointCoord - 0.5; // each puff turned its own way, so that no two in a row are alike
diffuseColor *= texture2D(map, vec2(pc.x * cos(vTurn) - pc.y * sin(vTurn), -pc.x * sin(vTurn) - pc.y * cos(vTurn)) + 0.5);`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vFade;');
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}

/* ---------- one town ---------- */
const FH = 3.1; // metres a storey

// A kit for each wall and roof texture a town uses (keyed 'name:variant'); K.wall and K.roof send parts to the one the
// building being made has chosen (K.wall.cur), so every house can be of its own stuff at one draw call per texture.
function switchKit(table, cur) {
  const self = {
    cur,
    add(...a) {
      (table[self.cur] = table[self.cur] || kit(true)).add(...a);
      return self;
    },
  };
  return self;
}
/* Flat paint with no line round it or in it goes to a kit of its own (decal), which is drawn once: not again for its
   outline, nor for its shadow. Below High a thin board of it is only its front. */
function paintKit(plain, decal) {
  const self = {
    get empty() {
      return plain.empty;
    },
    build: (some) => plain.build(some),
    lots: (...a) => plain.lots(...a),
    slight: plain.slight,
    add(g, c, at, o) {
      if (!o || o.ink !== 0 || o.edge !== 0) return plain.add(g, c, at, o), self;
      const q = g.type === 'BoxGeometry' && g.parameters;
      if (q && Q.label !== 'High') {
        const t = Math.min(q.width, q.height, q.depth);
        if (t < 0.12 && t === q.depth) g = raw(new THREE.PlaneGeometry(q.width, q.height)).translate(0, 0, t / 2);
        else if (t < 0.12 && t === q.height)
          g = raw(new THREE.PlaneGeometry(q.width, q.depth))
            .rotateX(-Math.PI / 2)
            .translate(0, t / 2, 0);
      }
      decal.add(g, c, at, o);
      return self;
    },
  };
  return self;
}
/* Below High, what is slender (beams, frames, rails, small balls) goes to a second kit of the same stuff that throws no
   shadow and has no line drawn round it: it keeps its inner lines, and costs a third. */
const _box = new THREE.Box3();
function twoKits(main, slight) {
  const self = {
    get empty() {
      return main.empty;
    },
    slight,
    build: (some) => main.build(some),
    lots: (...a) => main.lots(...a),
    add(g, c, at, o) {
      if (Q.label === 'High') return main.add(g, c, at, o), self;
      let l;
      const q = g.type === 'BoxGeometry' && g.parameters;
      if (q) l = [q.width, q.height, q.depth];
      else {
        if (!g.boundingBox) g.computeBoundingBox();
        const v = _box.copy(g.boundingBox);
        l = [v.max.x - v.min.x, v.max.y - v.min.y, v.max.z - v.min.z];
      }
      l.sort((a, b2) => a - b2);
      (l[1] < 0.42 ? slight : main).add(g, c, at, o);
      return self;
    },
  };
  return self;
}
function kits(st) {
  const walls = {},
    roofs = {},
    decal = kit(true),
    two = () => (st.folk ? twoKits(kit(true), kit(true)) : kit(true));
  return {
    decal,
    ground: kit(true),
    cobble: kit(true),
    pave: kit(true), // slabs of stone underfoot: put in what lies on top first, so that nothing under it is painted twice
    walls,
    roofs,
    wall: switchKit(walls, st.walls + ':0'),
    roof: switchKit(roofs, st.roofTex + ':0'),
    wood: two(),
    stone: two(),
    cloth: kit(true),
    vault: kit(true), // what is overhead indoors, lit from below by the floor (the same)
    stain: kit(true), // coloured glass seen from within (folk/halls/light.js)
    plain: st.folk ? paintKit(two(), decal) : kit(true), // flat colour: paint, iron, snow, flowers, fruit
    glass: kit(true), // window panes
    bubble: kit(true), // glass with a garden painted behind it, in triangles (folk/bubble.js)
    panes: kit(true), // ...and flat, in a wall or a roof
    tiles: kit(true), // broken tile set in white (folk/broken.js)
    patch: kit(true), // ...boards and signs over one another
    comb: kit(true), // ...and soft stone full of holes
    glow: kit(true), // flames and lanterns
    chrome: two(), // polished metal
    neon: kit(true), // edges that are dark by day and alight at night
    clocks: [], // { x, y, z, ry, s }: clock faces, whose hands show the hour (setClocks)
    cats: kit(true), // C9: cats on the roofs, in their own colours
    lamps: [],
    smoke: [],
    signs: [], // { id, at }: the signs over doors (houseparts.js signOf)
  };
}
// what this building is made of: one of its climate's wall and roof textures, in one of three variants
function choose(K, st, r) {
  const mix = st.wallMix || [st.walls],
    rmix = st.roofMix || [st.roofTex];
  K.wall.cur = r.pick(mix) + ':' + Math.floor(r() * 3);
  K.roof.cur = r.pick(rmix) + ':' + Math.floor(r() * 3);
}
// The kits made into meshes, each with its painted surface.
/* A big model cut into squares of ground, each a mesh of its own: then the half of a town behind one's back is not drawn, nor
   the far side of it into the shadows of a lamp. Small ones stay whole, as every mesh costs something too. */
const SQUARE = 47, // metres
  WHOLE = 9000; // triangles
function* finish(K, st, group) {
  /* line: outlined (C6), for the houses and what stands in the streets, never the streets themselves. Each square is joined, its
     outline worked out and its like corners shared in steps of their own, so that a town coming into sight stops nothing. */
  const add = function* (k, mat, line, late) {
    if (!k.empty)
      for (const lot of k.lots(SQUARE, WHOLE)) {
        const g = k.build(lot);
        yield;
        if (line && outlineOn(2)) smoothNormals(g), yield;
        const m = new THREE.Mesh(share(g), mat);
        if (late) m.renderOrder = late; // the streets after the houses on them, so only what can be seen is painted
        group.add(m);
        if (line) addOutline(m, 2, 70);
        yield;
      }
    if (k.slight && !k.slight.empty)
      for (const lot of k.slight.lots(SQUARE, WHOLE)) {
        const n = new THREE.Mesh(share(k.slight.build(lot)), mat);
        n.userData.flat = true; // casts no shadow (scene.js)
        group.add(n);
        yield;
      }
  };
  yield;
  yield* add(K.ground, kitMat({ map: surface('dirt', 0) }), false, 56);
  yield* add(K.cobble, kitMat({ map: surface('cobble', 0) }), false, 55);
  yield* add(K.pave, kitMat({ map: surface('stone', 0) }), false, 54);
  for (const key in K.walls) {
    yield;
    yield* add(K.walls[key], kitMat({ map: surface(key.split(':')[0], +key.split(':')[1]) }), true);
  }
  for (const key in K.roofs) {
    yield;
    yield* add(K.roofs[key], kitMat({ map: surface(key.split(':')[0], +key.split(':')[1]) }), true);
  }
  yield;
  yield* add(K.wood, kitMat({ map: surface('wood') }), true);
  yield;
  yield* add(K.stone, kitMat({ map: surface('stone') }), true);
  yield;
  yield* add(K.cloth, kitMat({ map: surface('cloth'), side: THREE.DoubleSide }));
  yield* add(K.plain, kitMat({ side: THREE.DoubleSide }), true);
  yield* add({ empty: true, slight: K.decal }, kitMat({ side: THREE.DoubleSide }));
  yield* add(K.cats, kitMat(), true);
  yield;
  yield* add(K.glass, glassMat());
  if (!K.vault.empty) yield* add(K.vault, vaultMat());
  if (!K.stain.empty) yield* add(K.stain, stainMat());
  if (!K.bubble.empty) yield* add(K.bubble, bubbleMat(false), true);
  if (!K.panes.empty) yield* add(K.panes, bubbleMat(true));
  if (!K.tiles.empty) yield* add(K.tiles, tileMat(), true);
  if (!K.patch.empty) yield* add(K.patch, patchMat(), true);
  if (!K.comb.empty) yield* add(K.comb, combMat(), true);
  yield* add(K.glow, GLOW);
  yield* add(K.neon, NEON);
  yield* add(K.chrome, kitMat({ side: THREE.DoubleSide }, { chrome: true }), true);
  if (K.clocks.length) group.add(handsOf(K.clocks));
  for (const { id, at } of K.signs) {
    // hung out over the street beside the door, to be seen from along it
    const m = signOf(id, 1.15);
    if (!m) continue;
    const [ox, oz] = turn(1.9, 0.75, at.ry);
    m.position.set(at.x + ox, 3.5, at.z + oz);
    m.rotation.y = at.ry + Math.PI / 2;
    group.add(m);
  }
  if (K.smoke.length && !Q.lite) group.add(smokeOf(K.smoke, st.smoke));
  if (K.lamps.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(K.lamps, 3));
    const pts = new THREE.Points(g, haloMat());
    pts.frustumCulled = false;
    pts.userData.lamps = true; // they light what is near them (lamps.js)
    group.add(pts);
  }
  return group;
}

// along a face, as turn() measures it, which way the x (s, n) or z (e, w) of the world runs
const FACE_SIGN = { s: 1, n: -1, e: -1, w: 1 };
// what doors and shutters are painted with, by climate
const PAINT = {
  temperate: ['#4f7a6a', '#9a4438', '#4a688e', '#b08a3a', '#6a4a2e'],
  cold: ['#8e3a30', '#3f6478', '#c09038', '#4c6a4a'],
  wet: ['#5a6a3e', '#7a4030', '#45606e', '#5c4630'],
  hot: ['#2f86a0', '#3a7a9a', '#a85a38', '#7a5230'],
  ashen: ['#6a2e2a', '#4a4454', '#5a4a34'],
  steppe: ['#b05030', '#c8963c', '#4a6a7a'],
};
const PETALS = [
  ['#e04a4a', '#f8e8e0'],
  ['#f0c040', '#e87a3a'],
  ['#d86ab0', '#f4d8ec'],
  ['#7a7ae0', '#f0f0ff'],
];
/* A building on a block of ground: cx, cz its middle, w along x, d along z (metres), door: the side its door is on
   ('n', 's', 'e', 'w'), kind: 'elder', 'inn', 'shop' or a house. */
function building(K, st, r, b) {
  const { cx, cz, kind, w, d } = b;
  // (dice of its own, so that a house is the same house at every quality)
  if (st.folk) return folkBuilding(K, st, dice(hash([st.seed, Math.round(cx * 4), Math.round(cz * 4)].join())), b);
  if (st.roof === 'dome') return tents(K, st, r, b);
  choose(K, st, r);
  const made = K.wall.cur.split(':')[0], // what its walls are of
    storeys = kind === 'elder' ? 2 : kind ? Math.max(1, r.pick(st.storeys)) : r.pick(st.storeys),
    wallH = storeys * FH + 0.4,
    wcol = r.pick(st.wall),
    trim = st.trim,
    paint = r.pick(PAINT[st.climate] || PAINT.temperate),
    petals = r.pick(PETALS),
    roofCol = r.pick(st.roofCol),
    wopt = { uv: 3, jitter: 0.04 },
    doorOff = b.doorOff || 0;
  // the footing: solid under a house that is shut; round the foot only where you can walk in (inside is its own floor)
  if (!b.open) K.stone.add(P.box(w + 0.3, 0.6, d + 0.3), st.plinth, { x: cx, y: 0.3, z: cz }, { uv: 2 });
  else {
    for (const sz of [-1, 1])
      K.stone.add(P.box(w + 0.3, 0.6, 0.3), st.plinth, { x: cx, y: 0.3, z: cz + sz * (d / 2) }, { uv: 2 });
    for (const sx of [-1, 1])
      K.stone.add(P.box(0.3, 0.6, d + 0.3), st.plinth, { x: cx + sx * (w / 2), y: 0.3, z: cz }, { uv: 2 });
  }
  if (!b.open) K.wall.add(P.box(w, wallH, d), wcol, { x: cx, y: wallH / 2, z: cz }, wopt);
  else {
    // a building you can walk into (C7): four walls, with a doorway where its door is, and nothing inside (the room
    // is drawn by rooms.js, a little within these walls)
    const t = 0.18, // (thin enough to stay behind the room's own walls)
      gw = 1.2,
      gh = 2.4;
    for (const [side, fx, fz, len, ry] of [
      ['s', 0, d / 2 - t / 2, w, 0],
      ['n', 0, -d / 2 + t / 2, w, 0],
      ['e', w / 2 - t / 2, 0, d - 2 * t, Math.PI / 2],
      ['w', -w / 2 + t / 2, 0, d - 2 * t, Math.PI / 2],
    ]) {
      const seg = (p, q, y0, y1) => {
        if (q - p < 0.01) return;
        const [ox, oz] = turn((p + q) / 2, 0, ry);
        K.wall.add(
          P.box(q - p, y1 - y0, t),
          wcol,
          { x: cx + fx + ox, y: (y0 + y1) / 2, z: cz + fz + oz, ry },
          { uv: 3, edge: 0 },
        );
      };
      // along the face, measured the way turn() measures it
      const o = side === b.door ? (side === 'n' || side === 's' ? doorOff : -doorOff) : null;
      if (o === null) seg(-len / 2, len / 2, 0, wallH);
      else {
        seg(-len / 2, o - gw / 2, 0, wallH);
        seg(o + gw / 2, len / 2, 0, wallH);
        seg(o - gw / 2, o + gw / 2, gh, wallH);
      }
    }
  }
  if (made === 'logs') logEnds(K, cx, cz, w, d, wallH, wcol);
  if (st.timber && made === 'plaster') timbers(K, st, cx, cz, w, d, wallH, storeys);
  else if (made !== 'logs') corners(K, st, cx, cz, w, d, wallH, made);
  // windows and the door, on every face
  const lite = Q.lite,
    hot = st.climate === 'hot',
    faces = [
      ['s', 0, d / 2, w, 0],
      ['n', 0, -d / 2, w, Math.PI],
      ['e', w / 2, 0, d, Math.PI / 2],
      ['w', -w / 2, 0, d, -Math.PI / 2],
    ];
  for (const [side, fx, fz, len, ry] of faces) {
    const n = Math.max(1, Math.floor(len / 3.4)),
      put = face(cx + fx, cz + fz, ry),
      along = doorOff * FACE_SIGN[side];
    for (let s = 0; s < storeys; s++)
      for (let i = 0; i < n; i++) {
        const o = -len / 2 + ((i + 0.5) * len) / n;
        if (s === 0 && side === b.door && Math.abs(o - along) < 2) continue; // the door is here
        if (r() < 0.12) continue;
        windowAt(K, put, o, s * FH + 1.95, hot ? 0.72 : 0.92, hot ? 0.95 : 1.14, {
          trim,
          lit: r() < 0.72 ? r.pick(['#ffcf80', '#ffc266', '#ffd998']) : null,
          lattice: hot,
          stone: made === 'stone' || made === 'brick' || made === 'rubble' ? st.plinth : null,
          shutter: !lite && (st.climate === 'temperate' || st.climate === 'cold' || st.climate === 'wet') && n < 8 ? paint : null,
          flowers: st.flowers && s === 0 ? petals : null,
        });
      }
    if (side === b.door) {
      doorAt(K, put, along, {
        open: b.open,
        paint,
        trim: hot ? trim : dark(trim, 1.1),
        stone: st.plinth,
        hood: !kind && !hot && st.climate !== 'ashen',
        roof: roofCol,
      });
      const [ox, oz] = turn(along, 0, ry);
      b.doorAt = { x: cx + fx + ox, z: cz + fz + oz, ry };
    }
  }
  const top = roof(K, st, r, cx, cz, w, d, wallH, wcol, roofCol);
  if (r() < st.chimneys || kind === 'inn') {
    const x = cx + w * 0.25,
      z = cz - d * 0.15,
      h = st.roof === 'flat' ? wallH + 1.6 : Math.max(wallH + 1.4, top + 0.7);
    chimney(K, x, z, wallH - 0.2, h, st.plinth);
    K.smoke.push(x, h + 0.7, z);
  }
  if (kind) dress(K, st, r, b, wallH, roofCol);
  else if (b.sign && b.sign !== 'house' && b.doorAt) K.signs.push({ id: b.sign, at: b.doorAt }); // a trade's own house
  if (st.fences && !kind) yard(K, st, r, b);
}
// Dark beams over the plaster: posts at the corners and between, a beam at each storey, and slanting braces.
function timbers(K, st, cx, cz, w, d, wallH, storeys) {
  const t = st.timber;
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    K.wood.add(P.box(0.34, wallH, 0.34), t, { x: cx + (sx * w) / 2, y: wallH / 2, z: cz + (sz * d) / 2 }, { uv: 2 });
  for (let s = 1; s <= storeys; s++) K.wood.add(P.box(w + 0.16, 0.28, d + 0.16), t, { x: cx, y: s * FH + 0.2, z: cz }, { uv: 2 });
  for (const [fx, fz, len, ry] of [
    [0, d / 2, w, 0],
    [0, -d / 2, w, Math.PI],
    [w / 2, 0, d, Math.PI / 2],
    [-w / 2, 0, d, -Math.PI / 2],
  ]) {
    const put = face(cx + fx, cz + fz, ry),
      n = Math.max(1, Math.floor(len / 3.4));
    for (let i = 1; i < n; i++) put(K.wood, P.box(0.24, wallH, 0.2), t, -len / 2 + (i * len) / n, wallH / 2, 0, null, { uv: 2 });
    if (Q.lite) continue;
    // a brace in each corner of the wall, storey by storey
    for (let s = 0; s < storeys; s++)
      for (const e of [-1, 1])
        put(K.wood, P.box(0.2, 1.75, 0.14), t, e * (len / 2 - 0.62), s * FH + 2.55, 0, { rz: e * -0.62 }, { uv: 2 });
  }
}
// The corners of a stone or brick house: long and short blocks by turns. Clay and boards get a plain post.
function corners(K, st, cx, cz, w, d, wallH, made) {
  if (Q.lite || made === 'plaster' || made === 'adobe') return;
  const wood = made === 'wood',
    n = wood ? 1 : Math.round(wallH / 0.62);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = cx + (sx * w) / 2,
        z = cz + (sz * d) / 2;
      if (wood) K.wood.add(P.box(0.3, wallH, 0.3), st.trim, { x, y: wallH / 2, z }, { uv: 2 });
      else
        for (let i = 1; i < n; i++) {
          const a = i % 2 ? 0.72 : 0.32, // (the short side stays behind the room's own walls)
            b = i % 2 ? 0.32 : 0.72;
          K.stone.add(
            P.box(a, wallH / n - 0.03, b),
            st.plinth,
            { x: x - sx * (a / 2 - 0.07), y: ((i + 0.5) * wallH) / n, z: z - sz * (b / 2 - 0.07) },
            { uv: 5, jitter: 0.08 },
          );
        }
    }
}
// A low fence of pointed pales round a yard.
function yard(K, st, r, b) {
  const fw = b.w + 1.6,
    fd = b.d + 1.6;
  for (const [x, z, len, ry] of [
    [0, fd / 2, fw, 0],
    [0, -fd / 2, fw, 0],
    [fw / 2, 0, fd, Math.PI / 2],
    [-fw / 2, 0, fd, Math.PI / 2],
  ]) {
    const put = face(b.cx + x, b.cz + z, ry),
      near =
        b.doorAt &&
        Math.hypot(b.cx + x - b.doorAt.x, b.cz + z - b.doorAt.z) < 0.6 + Math.max(b.w, b.d) / 2 &&
        Math.abs(Math.cos(ry - b.doorAt.ry)) > 0.9,
      [gx] = near ? turn(b.doorAt.x - b.cx - x, b.doorAt.z - b.cz - z, -ry) : [1e9],
      rail = (p, q) => {
        if (q - p > 0.1)
          for (const y of [0.3, 0.72]) put(K.wood, P.box(q - p, 0.08, 0.06), st.trim, (p + q) / 2, y, 0, null, { uv: 1.5 });
      };
    if (near) rail(-len / 2, gx - 0.9), rail(gx + 0.9, len / 2);
    else rail(-len / 2, len / 2);
    for (let i = 0, n = Math.round(len / (Q.lite ? 1.6 : 0.42)); i <= n; i++) {
      const o = -len / 2 + (i * len) / n;
      if (Math.abs(o - gx) < 0.9) continue; // the way in to the door
      put(K.wood, P.box(0.14, 0.95, 0.05), st.trim, o, 0.47, 0.05, null, { uv: 1.5 });
    }
  }
}
// C9: a number from a place, for choosing roof cats without drawing from the town's own stream
const cat0 = (x, z) => Math.abs((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663));
// The roof over a building: its climate's shape. Returns how high it reaches.
function roof(K, st, r, cx, cz, w, d, wallH, wcol, col) {
  if (st.roof === 'flat') {
    K.roof.add(P.box(w + 0.2, 0.3, d + 0.2), col, { x: cx, y: wallH + 0.15, z: cz }, { uv: 3 });
    if (feline() && cat0(cx, cz) % 100 < 35)
      roofCat(
        K.cats,
        cx + w * 0.25,
        wallH + 0.3,
        cz + d * 0.25,
        ((cat0(cx, cz) >> 5) % 628) / 100,
        FURS[(cat0(cx, cz) >> 12) % FURS.length],
      ); // C9
    for (const [x, z, a, b] of [
      [0, d / 2, w + 0.2, 0.32],
      [0, -d / 2, w + 0.2, 0.32],
      [w / 2, 0, 0.32, d],
      [-w / 2, 0, 0.32, d],
    ])
      K.wall.add(P.box(a, 0.75, b), wcol, { x: cx + x, y: wallH + 0.52, z: cz + z }, { uv: 3 });
    if (!Q.lite) {
      // the roof's beams show through the walls, as they do in a clay house, and its corners rise a little
      for (const [along, len, side] of [
        [true, w, d],
        [false, d, w],
      ])
        for (let i = 0, n = Math.round(len / 1.5); i < n; i++)
          for (const s of [-1, 1]) {
            const o = -len / 2 + ((i + 0.5) * len) / n,
              e = s * (side / 2 + 0.22);
            K.wood.add(
              P.cyl(0.11, 0.11, 0.55, 7),
              st.trim,
              along
                ? { x: cx + o, y: wallH - 0.25, z: cz + e, rx: Math.PI / 2 }
                : { x: cx + e, y: wallH - 0.25, z: cz + o, rz: Math.PI / 2 },
              { uv: 1 },
            );
          }
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          K.wall.add(
            P.box(0.62, 1.15, 0.62),
            wcol,
            { x: cx + (sx * (w - 0.1)) / 2, y: wallH + 0.6, z: cz + (sz * (d - 0.1)) / 2 },
            { uv: 3 },
          );
    }
    // a rooftop shade of cloth on some
    if (r() < 0.4) {
      const cloth = st.awning === 'stripes' ? '#c8b080' : st.awning;
      for (const sx of [-1, 1])
        for (const sz of [-0.32, 0.06])
          K.wood.add(P.box(0.12, 2.1 - sz, 0.12), st.trim, { x: cx + sx * w * 0.24, y: wallH + 1.3, z: cz + d * sz });
      K.cloth.add(P.box(w * 0.52, 0.06, d * 0.44), cloth, { x: cx, y: wallH + 2.3, z: cz - d * 0.13, rx: 0.1 });
    }
    return wallH + 1.2;
  }
  if (st.roof === 'hip') {
    const h = Math.min(w, d) * st.pitch * 0.5 + 0.6;
    hipRoof(K, { cx, cz, w, d, y: wallH, h, col, trim: st.trim });
    return wallH + h;
  }
  // gable or steep: the ridge runs along the longer side
  const g = gableRoof(K, {
    cx,
    cz,
    w,
    d,
    wallH,
    wcol,
    col,
    trim: st.trim,
    pitch: st.pitch,
    snow: st.snow,
    cross: st.climate === 'cold',
    thatch: K.roof.cur.startsWith('thatch'),
  });
  gableEnds(K, st, cx, cz, w, d, wallH, g);
  if (feline()) {
    roofEars(K, cx, cz, wallH + g.h, g.len, g.along, col); // C9: cat ears on the ridge
    const hh = cat0(cx, cz);
    if (hh % 100 < 40) {
      // and now and then a cat on it, somewhere along the ridge, facing the street (seeded by place: no draw from r)
      const f = (((hh >> 8) % 100) / 100 - 0.5) * (g.len - 1.5),
        [ox, oz] = turn(0, f, g.ry);
      roofCat(
        K.cats,
        cx + ox,
        g.ridge + 0.1,
        cz + oz,
        g.ry + ((hh >> 4) % 2 ? Math.PI / 2 : -Math.PI / 2),
        FURS[(hh >> 12) % FURS.length],
      );
    }
  }
  return g.ridge;
}
// High in each gable: a small window, and beams where the house has them.
function gableEnds(K, st, cx, cz, w, d, wallH, g) {
  const half = (g.along ? d : w) / 2,
    span = g.along ? w : d;
  for (const e of [0, 1]) {
    const ry = g.ry + e * Math.PI,
      [ox, oz] = turn(0, half - 0.01, ry),
      put = face(cx + ox, cz + oz, ry);
    if (g.h > 2.2) windowAt(K, put, 0, wallH + g.h * 0.36, 0.62, 0.7, { trim: st.trim, lit: e ? '#ffcf80' : null });
    if (!st.timber || Q.lite || !K.wall.cur.startsWith('plaster')) continue;
    put(K.wood, P.box(span * 0.62, 0.2, 0.14), st.timber, 0, wallH + g.h * 0.13, 0, null, { uv: 2 });
    put(K.wood, P.box(0.2, g.h * 0.34, 0.14), st.timber, 0, wallH + g.h * 0.72, 0, null, { uv: 2 });
    for (const s of [-1, 1])
      put(K.wood, P.box(0.18, g.h * 0.34, 0.14), st.timber, s * span * 0.2, wallH + g.h * 0.28, 0, null, { uv: 2 });
  }
}
// Round tents (the steppe): as many as fit along the block, each with a dome of felt, ropes over it, a painted door and
// a smoke hole.
function tents(K, st, r, b) {
  choose(K, st, r);
  const { cx, cz, w, d } = b,
    along = w >= d,
    span = Math.min(w, d),
    n = Math.max(1, Math.round((along ? w : d) / span));
  for (let i = 0; i < n; i++) {
    const o = -((along ? w : d) / 2) + ((i + 0.5) * (along ? w : d)) / n,
      x = cx + (along ? o : 0),
      z = cz + (along ? 0 : o),
      rad = span / 2 - 0.3,
      h = 2.6 + (b.kind ? 1 : 0),
      up = (rad + 0.15) * (st.pitch + 0.25),
      col = r.pick(st.wall),
      band = r.pick(st.banners.length ? st.banners : ['#9a4a3a']),
      paint = r.pick(PAINT.steppe),
      seg = Q.lite ? 14 : 24;
    K.wall.add(P.cyl(rad, rad, h, seg), col, { x, y: h / 2, z }, { uv: 2 });
    K.roof.add(
      new THREE.SphereGeometry(rad + 0.15, seg, 6, 0, Math.PI * 2, 0, Math.PI / 2),
      r.pick(st.roofCol),
      { x, y: h, z, sy: st.pitch + 0.25 },
      { uv: 2 },
    );
    K.wood.add(P.cyl(0.55, 0.62, 0.35, 10), st.trim, { x, y: h + up, z }, { uv: 1 });
    // a band of colour round the tent, with a pattern
    K.plain.add(P.cyl(rad + 0.04, rad + 0.04, 0.5, seg, 1, true), band, { x, y: h - 0.45, z }, { edge: 0 });
    if (!Q.lite)
      for (let q = 0; q < seg; q++) {
        const a = ((q + 0.5) / seg) * Math.PI * 2;
        K.plain.add(
          P.box(0.22, 0.22, 0.03),
          '#f0e4c4',
          { x: x + Math.sin(a) * (rad + 0.05), y: h - 0.45, z: z + Math.cos(a) * (rad + 0.05), ry: a, rz: Math.PI / 4 },
          { ink: 0 },
        );
        if (q % 3) continue;
        // ropes over the dome
        const c = Math.cos(a),
          s = Math.sin(a);
        for (const [f0, f1] of [
          [0, 0.33],
          [0.33, 0.66],
          [0.66, 0.92],
        ]) {
          const p0 = [Math.cos((f0 * Math.PI) / 2) * (rad + 0.19), h + Math.sin((f0 * Math.PI) / 2) * up],
            p1 = [Math.cos((f1 * Math.PI) / 2) * (rad + 0.19), h + Math.sin((f1 * Math.PI) / 2) * up],
            l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
          K.plain.add(
            P.box(0.05, l, 0.05),
            '#8a6a44',
            {
              x: x + (s * (p0[0] + p1[0])) / 2,
              y: (p0[1] + p1[1]) / 2,
              z: z + (c * (p0[0] + p1[0])) / 2,
              ry: a,
              rx: -Math.atan2(p0[0] - p1[0], p1[1] - p0[1]),
            },
            { ink: 0 },
          );
        }
      }
    // the door, looking out as the block's does
    const ry = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[b.door] || 0,
      [dx, dz] = turn(0, rad - 0.05, ry),
      put = face(x + dx, z + dz, ry);
    doorAt(K, put, 0, { paint, trim: st.trim, stone: st.plinth });
    if (i === Math.floor(n / 2)) b.doorAt = { x: x + dx, z: z + dz, ry };
  }
  if (b.kind) dress(K, st, r, b, 3);
}
// The marks of the three buildings that matter: banners and a tower or steeple on the hall, lanterns, a table and
// barrels at the inn, an awning over crates of goods at the shop; and over each door its sign.
function dress(K, st, r, b, wallH, roofCol) {
  const at = b.doorAt || { x: b.cx, z: b.cz + b.d / 2, ry: 0 },
    put = (lx, lz) => {
      const [ox, oz] = turn(lx, lz, at.ry);
      return [at.x + ox, at.z + oz];
    };
  if (b.kind === 'elder') {
    for (const sg of [-1, 1]) {
      const [x, z] = put(sg * 2.4, 0.7),
        col = st.banners.length ? st.banners[((sg + 1) / 2) % st.banners.length] : '#8a7a6a',
        [bx, bz] = turn(0, 0.09, at.ry);
      K.wood.add(P.cyl(0.08, 0.1, 6.2, 7), st.trim, { x, y: 3.1, z });
      K.wood.add(P.box(1.4, 0.09, 0.09), st.trim, { x, y: 5.9, z, ry: at.ry });
      K.plain.add(P.ball(0.15, 8, 6), '#d0a040', { x, y: 6.3, z }, { gloss: 0.6 });
      flag(K, x + bx, 5.85, z + bz, 1.15, 2.7, col, at.ry, '#f0dc9a');
    }
    if (st.tower) {
      // a watchtower at one corner
      const x = b.cx - b.w / 2 + 2,
        z = b.cz - b.d / 2 + 2,
        h = wallH + 6;
      K.stone.add(P.box(3.6, h, 3.6), st.plinth, { x, y: h / 2, z }, { uv: 2.4 });
      K.stone.add(P.box(4.1, 0.5, 4.1), st.plinth, { x, y: h - 0.2, z }, { uv: 2.4 });
      hipRoof(K, { cx: x, cz: z, w: 3.9, d: 3.9, y: h, h: 3, col: roofCol, trim: st.trim });
      for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const [ox, oz] = turn(0, 1.8, ry);
        windowAt(K, face(x + ox, z + oz, ry), 0, h - 1.5, 0.7, 1.1, { trim: st.trim, lit: '#ffcf80' });
      }
    }
    if (st.shrine) {
      // a steeple over the hall, with a gilded ball
      K.wall.add(P.box(2.6, 5, 2.6), r.pick(st.wall), { x: b.cx, y: wallH + 2.5, z: b.cz }, { uv: 3 });
      hipRoof(K, { cx: b.cx, cz: b.cz, w: 2.7, d: 2.7, y: wallH + 5, h: 5.4, col: roofCol || r.pick(st.roofCol), trim: st.trim });
      for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const [ox, oz] = turn(0, 1.3, ry);
        windowAt(K, face(b.cx + ox, b.cz + oz, ry), 0, wallH + 3.6, 0.6, 1.2, { trim: st.trim, lit: '#ffe09a' });
      }
    }
  } else if (b.kind === 'inn') {
    for (const s of [-1, 1]) {
      const [x, z] = put(s * 1.35, 0.42),
        [wx, wz] = put(s * 1.35, 0.2);
      K.plain.add(P.box(0.06, 0.06, 0.5), '#3c3c44', { x: wx, y: 2.95, z: wz, ry: at.ry });
      lantern(K, x, 2.5, z, 1.25);
    }
    const [bx, bz] = put(-3.4, 1.0),
      [tx, tz] = put(3.5, 1.2);
    PROPS.barrel(K, st, r, bx, bz, at.ry);
    PROPS.table(K, st, r, tx, tz, at.ry);
  } else if (b.kind === 'shop') {
    // an awning over the front, in stripes, its edge cut in scallops
    const n = 7,
      cols = st.awning === 'stripes' ? ['#efe6d0', '#c04a3a'] : ['#efe6d0', st.awning];
    for (let i = 0; i < n; i++) {
      const lx = -2.45 + ((i + 0.5) * 4.9) / n,
        [x, z] = put(lx, 1.05),
        [ex, ez] = put(lx, 2.02);
      K.cloth.add(P.box(4.9 / n, 0.06, 2.1), cols[i % 2], { x, y: 3.24, z, ry: at.ry, rx: 0.36 }, { edge: 0 });
      flag(K, ex, 2.9, ez, 4.9 / n, 0.36, cols[i % 2], at.ry);
    }
    for (const s of [-1, 1]) {
      const [x, z] = put(s * 2.35, 1.95);
      K.wood.add(P.box(0.12, 2.9, 0.12), st.trim, { x, y: 1.45, z });
      const [gx, gz] = put(s * 1.75, 1.15);
      PROPS.goods(K, st, r, gx, gz, at.ry, s > 0 ? 0 : 2);
    }
  }
  K.signs.push({ id: b.kind === 'elder' ? 'hall' : b.kind, at });
}

// The blocks of wall in a town's grid (the outer ring apart): each is a building.
function blocks(map, walled, G) {
  const W = R.W,
    H = R.H,
    T = map.terrain,
    seen = new Uint8Array(W * H),
    out = [],
    ring = (x, y) => walled && R.onEdge(G, x, y);
  for (let i = 0; i < W * H; i++) {
    const x0 = i % W,
      y0 = Math.floor(i / W);
    if (seen[i] || T[i] !== R.WALL || ring(x0, y0)) continue;
    const b = { x0, y0, x1: x0, y1: y0 },
      stack = [i];
    seen[i] = 1;
    while (stack.length) {
      const k = stack.pop(),
        x = k % W,
        y = Math.floor(k / W);
      b.x0 = Math.min(b.x0, x);
      b.x1 = Math.max(b.x1, x);
      b.y0 = Math.min(b.y0, y);
      b.y1 = Math.max(b.y1, y);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx,
          ny = y + dy,
          n = ny * W + nx;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[n] || T[n] !== R.WALL || ring(nx, ny)) continue;
        seen[n] = 1;
        stack.push(n);
      }
    }
    out.push(b);
  }
  return out;
}

/* The whole town, as a group centred on its own middle (as interiorGroup in scene.js draws it). It is a good deal of
   work, so it can be built a little each frame: it yields between houses, and finally gives the group. */
function* townGroupG(S, townId, map, ts) {
  const st = styleOf(S, townId),
    r = dice(hash((townId || 'town') + ':' + S.seed)),
    K = kits(st),
    group = new THREE.Group(),
    W = R.W,
    size = W * ts,
    G = R.groundOf(S.areas[townId || 'town']), // how much of the map the town takes up (commission 16)
    span = (G.hi - G.lo + 1) * ts,
    at = (t) => (t + 0.5) * ts - size / 2,
    edge = (t) => t * ts - size / 2,
    T = map.terrain,
    walled = !!(S.areas[townId] && S.areas[townId].walled),
    c = 18;
  st.span = span;
  st.seed = S.seed + ':' + (townId || 'town');
  // the ground: streets of packed earth, the plaza paved
  K.ground.add(P.box(span, 0.1, span), st.ground, { y: 0.03 }, { uv: 2.5, jitter: 0.04 });
  // buildings you can walk into (C7): the rules say where each one's door is
  const ruled = R.interiorsOn && R.interiorsOn(S, townId || 'town') ? R.buildingsOf(S, townId || 'town') : [];
  const sills = new Set(ruled.map((b) => b.door.oy * W + b.door.ox));
  const own = townOf(st), // what this people puts between its houses, if it has its own (folk/street.js)
    stands = R.standsIn(S, townId || 'town'),
    open = (x, y) =>
      x >= G.lo &&
      y >= G.lo &&
      x <= G.hi &&
      y <= G.hi &&
      T[y * W + x] !== R.WALL &&
      !map.sites[y * W + x] &&
      !stands.has(y * W + x),
    town =
      own &&
      streets(K, st, r, { ts, c, W, lo: G.lo, hi: G.hi, span, at, open, free: (x, y) => open(x, y) && !sills.has(y * W + x) });
  // what has befallen them stands on two tiles of the square (rules/conditions.js)
  const whoseTown = S.town.id === townId || !townId ? S.town : R.townById(S, townId),
    place = town && (R.placeOf(S, whoseTown) || R.hiddenAt(S, whoseTown));
  if (place) town.place = { x: (at(place[0].x) + at(place[1].x)) / 2, z: at(place[0].y), ry: 0 };
  const whose = own && shared(town, st, streets); // which people makes what, in a town of two
  if (own) yield* inPieces(() => townOf(whose.paving.st).paving(whose.paving));
  else K.cobble.add(P.box(13 * ts, 0.1, 13 * ts), st.plinth, { y: 0.06 }, { uv: 3, jitter: 0.03 });
  // buildings
  const kindAt = {};
  for (const k in map.sites) {
    const s = map.sites[k];
    if (s.kind === 'elder' || s.kind === 'inn' || s.kind === 'shop') kindAt[k] = s.kind;
  }
  for (const b of blocks(map, walled, G)) {
    yield;
    const rb = ruled.find((x) => x.x0 === b.x0 && x.y0 === b.y0);
    if (rb) {
      const cx = (edge(b.x0) + edge(b.x1 + 1)) / 2,
        cz = (edge(b.y0) + edge(b.y1 + 1)) / 2,
        // the door: the middle of its tile, along the face, from the face's middle
        off = rb.door.side === 'n' || rb.door.side === 's' ? at(rb.door.x) - cx : at(rb.door.y) - cz;
      const house = {
        cx,
        cz,
        w: (b.x1 - b.x0 + 1) * ts - 0.5,
        d: (b.y1 - b.y0 + 1) * ts - 0.5,
        kind: ['elder', 'inn', 'shop'].includes(rb.kind) ? rb.kind : null,
        sign: rb.kind === 'work' ? 'house' : rb.kind,
        home: rb.id,
        dark: !R.livedAt(S, townId || 'town', rb.id),
        door: rb.door.side,
        doorOff: off,
        open: true,
      };
      if (rb.great && st.folk && hallFor(rb.great)) {
        // the great building, in a group of its own, as it is put away while one is inside it (folk/halls)
        const own = kits(st),
          its = new THREE.Group();
        for (const k of ['lamps', 'smoke', 'signs', 'clocks']) own[k] = K[k];
        Object.assign(house, { great: rb.great, floors: R.floorsOf(S, townId || 'town', rb) });
        yield* inPieces(() => folkBuilding(own, st, diceOfHall(S, rb.id), house));
        for (const k of ['lamps', 'smoke', 'signs', 'clocks']) own[k] = [];
        yield* finish(own, st, its);
        // (what turns on it: sails)
        if (house.turning && house.turning.length) {
          const turns = yield* turningOf(house.turning, 'town|' + rb.id, function* (make, to) {
            const k = kits(st);
            make(start(k, st, diceOfHall(S, rb.id), { cx: 0, cz: 0, w: house.w, d: house.d, door: 's', kind: 'elder' }));
            yield* finish(k, st, to);
          });
          turns.position.set(cx, 0, cz);
          its.add(turns);
        }
        its.userData.great = rb.id;
        group.add(its);
        continue;
      }
      yield* inPieces(() => building(K, st, r, house));
      continue;
    }
    // which special building is this (its site is on the floor beside it), and which way its door faces
    let kind = null,
      door = null;
    for (let x = b.x0 - 1; x <= b.x1 + 1 && !kind; x++)
      for (let y = b.y0 - 1; y <= b.y1 + 1 && !kind; y++) {
        const k = kindAt[y * W + x];
        if (!k) continue;
        kind = k;
        door = y > b.y1 ? 's' : y < b.y0 ? 'n' : x > b.x1 ? 'e' : 'w';
      }
    const cx = (edge(b.x0) + edge(b.x1 + 1)) / 2,
      cz = (edge(b.y0) + edge(b.y1 + 1)) / 2;
    if (!door) {
      const dx = c - (b.x0 + b.x1) / 2,
        dy = c - (b.y0 + b.y1) / 2;
      door = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : dy > 0 ? 's' : 'n';
    }
    const house = { cx, cz, w: (b.x1 - b.x0 + 1) * ts - 0.5, d: (b.y1 - b.y0 + 1) * ts - 0.5, kind, door };
    yield* inPieces(() => building(K, st, r, house));
  }
  yield;
  // the outer wall, and towers by each gate
  if (walled) yield* outerWall(K, st, r, map, ts, at, G, own && whose.wall, own && whose.old);
  if (own && !Q.lite) yield* inPieces(() => own.square(town));
  if (own) yield* inPieces(() => whose.after());
  // the well
  if (own)
    for (const k in map.sites)
      if (map.sites[k].kind === 'well') commonWell(town, wallBlock(town, at(k % W), at(Math.floor(k / W)), 0));
  if (own) yield* inPieces(() => landTown(town)); // what the land has done to it
  if (own) yield* inPieces(() => commonLand(town, S, townId || 'town')); // and what lies round it
  if (own) {
    // what stands between the houses, and what kind of town it is (folk/corners.js)
    const small = function* (x, z, ry, i) {
      const [w, d] = [ts - 0.35, ts - 0.35];
      yield* inPieces(() => building(K, st, dice(i * 7919 + 13), { cx: x, cz: z, w, d, kind: null, door: Math.sin(ry) > 0.5 ? 'e' : Math.sin(ry) < -0.5 ? 'w' : 's' }));
    }; // prettier-ignore
    yield* cornerTown(town, S, townId || 'town', small);
    const sheets = basinSheets(S, townId || 'town', at, ts);
    if (sheets) group.add(sheets);
  }
  yield;
  // street lamps along the main streets, and the trade's things beside the houses
  yield* inPieces(() => {
    let lit = 0;
    const step = Math.max(2, Math.round(5 / Math.max(0.3, st.lanterns))),
      light = (x, z) => (st.folk ? folkLamp(K, own ? whose.lamp(lit++) : st, r, x, z) : lamp(K, st, x, z));
    for (let i = G.lo + 3; i < G.hi - 2; i += step)
      for (const [x, y] of [
        [c - 2, i],
        [c + 2, i],
        [i, c - 2],
        [i, c + 2],
      ])
        if (open(x, y) && (Math.abs(x - c) > 6 || Math.abs(y - c) > 6)) light(at(x), at(y));
    for (const [x, y] of [
      [c - 6, c - 6],
      [c + 6, c - 6],
      [c - 6, c + 6],
      [c + 6, c + 6],
    ])
      if (open(x, y)) light(at(x), at(y));
    let placed = 0;
    for (let tries = 0; tries < 300 && placed < (Q.lite ? 0 : 14); tries++) {
      const x = 2 + Math.floor(r() * (W - 4)),
        y = 2 + Math.floor(r() * (W - 4));
      if (!open(x, y) || Math.abs(x - c) <= 1 || Math.abs(y - c) <= 1 || (Math.abs(x - c) <= 6 && Math.abs(y - c) <= 6)) continue;
      // beside a house
      const by = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].find(([dx, dy]) => T[(y + dy) * W + x + dx] === R.WALL);
      if (!by) continue;
      const name = st.props[placed % st.props.length];
      if (own && placed % 3) folkThing(whose.thing(placed), placed, at(x), at(y), Math.atan2(-by[0], -by[1]));
      else PROPS[name](K, st, r, at(x), at(y), by[0] ? Math.PI / 2 : 0);
      placed++;
    }
    // standing stones round the plaza for keepers of lore
    if (st.stones)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        if (own) {
          loreStone(town, at(c) + Math.cos(a) * 5 * ts, at(c) + Math.sin(a) * 5 * ts, Math.atan2(-Math.cos(a), -Math.sin(a)), i);
          continue;
        }
        K.stone.add(
          P.box(0.9, 2.6 + r() * 1.2, 0.6),
          '#8a887e',
          { x: Math.cos(a) * 5 * ts, y: 1.4, z: Math.sin(a) * 5 * ts, ry: a },
          { uv: 1.5 },
        );
      }
    // prayer flags on lines across the streets for pilgrims
    if (st.flags)
      for (let i = 0; i < 4; i++) {
        const y0 = at(c - 9 + i * 6);
        K.plain.add(P.box(6.4, 0.03, 0.03), '#d8d0c0', { x: at(c), y: 5.02, z: y0 }, { ink: 0 });
        for (let f = 0; f < 8; f++) flag(K, at(c) - 2.6 + f * 0.75, 5, y0, 0.5, 0.75, st.banners[f % st.banners.length], 0);
      }
  });
  return yield* finish(K, st, group);
}
// A walled town's wall: stone with battlements, a log palisade, or banked mud, by climate; towers at the gates.
function* outerWall(K, st, r, map, ts, at, G, town, old) {
  K.wall.cur = (st.outer === 'mud' ? 'adobe' : st.walls) + ':0';
  K.roof.cur = st.roofTex + ':0';
  const W = R.W,
    T = map.terrain,
    { lo, hi } = G,
    onRing = (x, y) => R.onEdge(G, x, y),
    cloth = st.banners.length ? st.banners[0] : '#8a3a2a';
  for (let i = 0; i < W * W; i++) {
    const x = i % W,
      y = Math.floor(i / W);
    if (!onRing(x, y)) continue;
    if (T[i] !== R.WALL) {
      // an arch over each gate (folk/commons.js)
      const s = map.sites[i];
      if (!town || !s || s.kind !== 'gate') continue;
      const B = wallBlock(town, at(x), at(y), y === lo ? Math.PI : y === hi ? 0 : x > lo ? Math.PI / 2 : -Math.PI / 2);
      if (old) fallen(at(x), at(y), () => commonArch(town, B, ts));
      else commonArch(town, B, ts);
      continue;
    }
    if (y % 4 === 0 && x % 4 === 0) yield; // a few lengths at a time
    const px = at(x),
      pz = at(y),
      nearGate = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => {
        const nx = x + dx,
          ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < W && ny < W && onRing(nx, ny) && T[ny * W + nx] !== R.WALL;
      }),
      lies = y === lo || y === hi, // the wall runs along x here
      out = lies ? [0, y > lo ? 1 : -1] : [x > lo ? 1 : -1, 0]; // away from the town
    if (town) {
      const B = wallBlock(town, px, pz, Math.atan2(out[0], out[1])),
        corner = (x === lo || x === hi) && lies;
      const theirs = townOf(town.st),
        run = () => (nearGate || corner ? theirs.gate(town, B, ts * 1.1, nearGate) : theirs.wall(town, B, ts));
      if (old) fallen(px, pz, run);
      else run();
      if (!nearGate && !corner) commonBank(town, B, ts);
      continue;
    }
    if (st.outer === 'palisade') {
      // pointed logs side by side, bound by two rails
      for (let k = 0; k < 4; k++) {
        const o = ts * (-0.375 + k * 0.25),
          h = 5.5 + ((x * 7 + y * 3 + k * 5) % 4) * 0.28,
          col = ['#7a5836', '#6a4a2e', '#866240'][(x + y + k * 2) % 3],
          p = { x: px + (lies ? o : 0), z: pz + (lies ? 0 : o) };
        K.wood.add(P.cyl(0.52, 0.52, h + 3, Q.lite ? 5 : 8), col, Object.assign({ y: (h - 3) / 2 }, p), { uv: 1.5 });
        K.wood.add(P.cone(0.52, 1.1, Q.lite ? 5 : 8), '#b08a5a', Object.assign({ y: h + 0.55 }, p), { uv: 1.5 });
      }
      for (const yy of [1.5, 4.2])
        K.wood.add(P.box(lies ? ts : 1.3, 0.3, lies ? 1.3 : ts), '#5a3e26', { x: px, y: yy, z: pz }, { uv: 1.5 });
    } else {
      const mud = st.outer === 'mud',
        h = mud ? 5 : 6,
        col = mud ? st.wall[0] : st.plinth,
        kt = mud ? K.wall : K.stone;
      kt.add(P.box(ts + 0.02, h + 3, ts + 0.02), col, { x: px, y: (h - 3) / 2, z: pz }, { uv: 2.5, edge: 0 });
      // the wall's lip, and the teeth of its battlements toward the land
      if (!Q.lite)
        kt.add(P.box(ts + (lies ? 0 : 0.4), 0.35, ts + (lies ? 0.4 : 0)), col, { x: px, y: h - 0.1, z: pz }, { uv: 2.5 });
      for (const o of [-0.25, 0.25])
        kt.add(
          P.box(lies ? ts * 0.28 : 0.7, 1.1, lies ? 0.7 : ts * 0.28),
          col,
          { x: px + (lies ? o * ts : out[0] * (ts / 2 - 0.3)), y: h + 0.6, z: pz + (lies ? out[1] * (ts / 2 - 0.3) : o * ts) },
          { uv: 2.5 },
        );
    }
    if (nearGate) {
      // a gate tower: slits, a crown of stone, a pointed roof, and the town's banner to the road
      const h = 9,
        tw = ts * 1.1,
        ry = Math.atan2(out[0], out[1]);
      K.stone.add(P.box(tw, h + 3, tw), st.plinth, { x: px, y: (h - 3) / 2, z: pz }, { uv: 2.5 });
      K.stone.add(P.box(tw + 0.6, 0.7, tw + 0.6), st.plinth, { x: px, y: h - 0.35, z: pz }, { uv: 2.5 });
      hipRoof(K, { cx: px, cz: pz, w: tw + 0.2, d: tw + 0.2, y: h, h: 3.6, col: r.pick(st.roofCol), trim: st.trim });
      for (const a of [ry, ry + Math.PI]) {
        const [ox, oz] = turn(0, tw / 2 + 0.03, a),
          put = face(px + ox, pz + oz, a);
        put(K.plain, P.box(0.28, 1.3, 0.05), '#23242c', 0, h - 1.7, 0);
        if (a === ry) flag(K, px + ox * 1.05, h - 2.7, pz + oz * 1.05, 1.5, 3, cloth, a, '#f0dc9a');
      }
    }
  }
}

// a great building's dice: the same for its outside and its inside, or they would not be of a colour
const diceOfHall = (S, id) => dice(hash(id + ':' + S.seed));
// all of it at once
const now = (gen) => {
  let q;
  do q = gen.next();
  while (!q.done);
  return q.value;
};
const townGroup = (...a) => now(townGroupG(...a));

/* A hamlet on the land: four or five small houses of the region's style round a well, a woodpile and a lamp. */
function hamletGroup(S, biome, seed) {
  const st = styleOf(S, null, biome),
    r = dice(seed),
    K = kits(st),
    group = new THREE.Group();
  st.props = ['woodpile', 'barrel'];
  if (!st.folk) st.banners = [];
  for (const [x, z, a] of [
    [-6, -4, 0.3],
    [5, -5, -0.4],
    [6, 5, 1.2],
    [-5, 6, 2],
  ]) {
    const w = 4.5 + r() * 2 + a * 0,
      d = 3.6 + r() * 1.5;
    building(K, Object.assign({}, st, { storeys: [1] }), r, {
      cx: x,
      cz: z,
      w,
      d,
      door: Math.abs(x) > Math.abs(z) ? (x > 0 ? 'w' : 'e') : z > 0 ? 'n' : 's',
    });
  }
  PROPS.woodpile(K, st, r, 0, -8, 0.4);
  if (st.folk) folkLamp(K, st, r, 2.4, 2.4);
  else lamp(K, st, 2.4, 2.4);
  if (hasCommons(st)) alone(K, st, r, (T) => commonWell(T, wallBlock(T, 0, 0, 0)));
  return now(finish(K, st, group));
}
/* One of a town's own buildings alone, as its people build it, with its door on the side it has there: a great one, of the other kinds, or any
   other (rb as rules/houses.js has it). For the sketchbook (sketchbook.js). */
function* standingG(S, townId, rb) {
  const st = styleOf(S, townId),
    K = kits(st),
    group = new THREE.Group(),
    house = {
      cx: 0,
      cz: 0,
      w: (rb.x1 - rb.x0 + 1) * TOWN_TS - 0.5,
      d: (rb.y1 - rb.y0 + 1) * TOWN_TS - 0.5,
      kind: ['elder', 'inn', 'shop'].includes(rb.kind) ? rb.kind : null,
      sign: rb.kind,
      door: rb.door.side,
      doorOff: 0,
    };
  if (rb.great && st.folk && hallFor(rb.great)) {
    Object.assign(house, { great: rb.great, open: true, floors: R.floorsOf(S, townId, rb) });
    yield* inPieces(() => folkBuilding(K, st, diceOfHall(S, rb.id), house));
    yield* finish(K, st, group);
    if (house.turning && house.turning.length)
      group.add(
        yield* turningOf(house.turning, 'book|' + rb.id, function* (make, to) {
          const k = kits(st);
          make(start(k, st, diceOfHall(S, rb.id), { cx: 0, cz: 0, w: house.w, d: house.d, door: 's', kind: 'elder' }));
          yield* finish(k, st, to);
        }),
      );
    return group;
  }
  yield* inPieces(() => building(K, st, dice(rb.id.length * 977 + rb.x0 * 31), house));
  yield* finish(K, st, group);
  return group;
}
// One building alone, for the gallery: a house (kind null) or an 'elder', 'inn' or 'shop' of a climate, or a trade's house.
function buildingModel(S, climate, kind, sign, folk) {
  const st = Object.assign(styleOf(S, null, { id: '', parts: { climate } }), { props: ['barrel'], folk }),
    K = kits(st),
    r = dice(climate.length * 977 + (kind || sign || '').length * 31 + ((folk && folk.n) || 0) * 7919),
    group = new THREE.Group();
  building(K, st, r, { cx: 0, cz: 0, w: kind ? 10.5 : 7.5, d: 7.5, kind: kind || null, door: 's', sign });
  const it = finish(K, st, group);
  while (!it.next().done);
  return group;
}
// fn(T) for a thing by itself, with no town round it
function alone(K, st, r, fn) {
  fn(streets(K, st, r, { ts: 4, c: 0, W: 1, at: () => 0, open: () => true, free: () => true }));
}
// Whether a town (or a hamlet, with its style) has a well and gates of its own people's making (folk/commons.js).
const hasCommons = (st) => !!st.folk;
// The well where a journey begins, made by the people who live in that land; null if they have no wells of their own.
function wildWell(S, biome) {
  const st = styleOf(S, null, biome),
    K = kits(st),
    group = new THREE.Group();
  if (!hasCommons(st)) return null;
  alone(K, st, dice(3), (T) => commonWell(T, wallBlock(T, 0, 0, 0)));
  return now(finish(K, st, group));
}
const ownCommons = (S, townId) => hasCommons(styleOf(S, townId));
// A well, a gate's arch or a length of wall alone, for the gallery.
function commonModel(S, what, land, folk) {
  const st = Object.assign(styleOf(S, null, { id: '', parts: { climate: land } }), { folk }),
    K = kits(st),
    group = new THREE.Group();
  alone(K, st, dice(5), (T) => {
    const B = (x) => wallBlock(T, x, 0, 0),
      own = townOf(st);
    if (what === 'well') return commonWell(T, B(0));
    if (what === 'arch') commonArch(T, B(0), 3.9);
    for (const x of what === 'arch' ? [-1, 1] : [-1, 0, 1]) {
      if (what === 'arch') own.gate(T, B(x * 3.9), 4.3, true);
      else own.wall(T, B(x * 3.9), 3.9), commonBank(T, B(x * 3.9), 3.9);
    }
  });
  return now(finish(K, st, group));
}
// The thing in the square of a marriage of two peoples, alone (folk/both.js).
function bothModel(S, land, folk) {
  const st = Object.assign(styleOf(S, null, { id: '', parts: { climate: land } }), { folk }),
    K = kits(st),
    group = new THREE.Group(),
    T = streets(K, st, dice(5), { ts: 4, c: 0, W: 1, at: () => 0, open: () => true, free: () => true });
  T.st.folk = Object.assign({ two: { id: folk.parts.skin } }, folk);
  marry(T, true);
  return now(finish(K, st, group));
}
export {
  wildWell,
  standingG,
  bothModel,
  commonModel,
  ownCommons,
  hasCommons,
  townGroup,
  townGroupG,
  hamletGroup,
  styleOf,
  setNight,
  setClocks,
  PROPS,
  climateOf,
  GLOW,
  signOf,
  buildingModel,
};
// for a house put together elsewhere (homestead.js)
export { corners, dice, diceOfHall, finish, kits, now, roof };
