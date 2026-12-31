/* The 3D scene: lights, models, and the static and moving parts of the world. */
import * as THREE from 'three';
import { farLand } from './farland.js';
import { farCaster, nearCaster, freshShadows, hillShade, initShadows, setShadows } from './shadows.js';
import { makeRenderer } from './engine.js';
import { smooth, $, FR, G, HALF, P, R, TOWN_TS, TS, V, clamp, setGeometry } from './ctx.js';
const clampI = (i, n) => (i < 0 ? 0 : i > n ? n : i);
import { EW, MARGIN, PAD, SINK, makeTerrainG } from './terrain.js';
import { Q, SET } from './quality.js';
import { PF, perfBuild } from './perf.js';
import { surface } from './paint.js';
import { groundsMaterial, kindsOf, plainTint, specialKind } from './grounds.js';
import { signOf, climateOf } from './buildings.js';
import { roadsGroup, roadsOn } from './roads.js';
import { fieldsGroup } from './fields.js';
import { hamletGroup, wildWell, townGroupG, hasCommons, ownCommons, styleOf } from './buildings.js';
import { facing, levelGroup, levelPart, usePools } from './levels.js';
import { dk } from './furniture.js';
import { ruinG } from './ruins.js';
import { stonesGroup } from './script.js';
import * as FX from './fx.js';
import { LANDMARKS } from './landmarks.js';
import { makeGrass } from './grass.js';
import { makeTurf, tread } from './land/turf.js';
import { plantWoods } from './land/woods.js';
import { plantStones, stoneMat, stoneModel } from './land/stones.js';
import { HEATHER, STRAW, barren, groundColours } from './land/country.js';
import { streamGroup } from './land/streams.js';
import { besides, plantWonders, reachOf, wonderModel } from './land/strange.js';
import { soilMaterial, soilTextures } from './land/soil.js';
import { clearing, countryAt, grassAsker, groundReader, layAt, roadLattice } from './land/lay.js';
import { makeScatter, rockMat, rockModel, spireModel } from './rocks.js';
import './land/small.js';
import { seaSheet, waterMesh } from './water.js';
import { blob, fire, pillar, water } from './fx.js';
import { PROPS, tent } from './props.js';
import { addOutline } from './outline.js';
import { bodyOnRoad, bodyOf, drawPeople } from './residents.js';
import { crowdGroup } from './crowd.js';
import { drawYard } from './yard.js';
import { stallsIn } from './market.js';
import { living } from './people.js';
import { feastOf } from './folk/feast.js';
import { feastThings, graveMesh } from './folk/customs.js';
import { skaters } from './folk/skate.js';
import { LONG, SHADE, SIZE, HIGH, looksOf, matePlace, meetingPlace, printsMesh } from './beasts.js';
import { perilsMesh, whoIsHere } from './perils.js';
import { clearActors, creatureActor, markKilled, personActor, settleActors, shiftActors, track } from './actors.js';
R.on('killed', (s, d) => d && d.c && markKilled(d.c.id));
import { edged, kit, kitMat, linesOn } from './kit.js';
import { celMat } from './cel.js';
import { smoothNormals } from './outline.js';
import { share } from './weld.js';
import { lookFrom, makeLOD, makeLODs, makeSpread, treeMat, treeModel, updateLOD } from './plants.js';
import { asThing, stuffMat, thingsG, thingsGroup } from './things.js';
import { TH, feline } from './themeflag.js';
import { catBed, cardboard } from './catworld.js';
import { FURS } from './catkit.js';
import { bridgeMesh } from './bridges.js';
import { curledCat } from './catfoes.js';
import { nearSpots } from './neighbours.js';
import { markG, markKey } from './folk/marks/index.js';
import { homeGroup, homeLight, homesAt } from './homestead.js';
import { drawMate } from './company.js';
import { drawFollowing } from './following.js';
import { BOARDS, HOUSE_TS, houseG, houseGroup, houseOrigin, houseReady } from './rooms.js';
import { NEXT, sendAhead } from './ahead.js';
import { store } from './stores.js';

/* ---------- scene ---------- */
const renderer = makeRenderer($('c'), Q.aa);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.ratio));
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(70, 1, 0.3, 3000);
camera.rotation.order = 'YXZ';
const hemi = new THREE.HemisphereLight(0xdfe7ee, 0x5a554c, 0.75),
  sun = new THREE.DirectionalLight(0xfff1dc, 0.9),
  lamp = new THREE.PointLight(0xffc477, 0, 45, 1.6);
scene.add(hemi, sun, lamp, sun.target);
initShadows({ sun, lamp, scene, camera, renderer }); // the sun's shadows (shadows.js)
const shadowsOn = () => !!Q.shadows;
scene.fog = new THREE.Fog(0xb9c7d1, 40, 600);
scene.background = new THREE.Color(0xb9c7d1);
let staticGroup = null,
  dynGroup = null;
// A plain surface in one colour, cel-shaded, with inner lines where its shape has corners (withLines gives it those).
const std = (color, extra) =>
  celMat(Object.assign({ color, vertexColors: false }, extra || {}), {
    edge: linesOn() ? 0.02 : 0,
    surf: !!(extra && extra.map),
  });
// Every model in a finished group whose material draws inner lines gets the numbers for them (kit.js edged).
function withLines(group) {
  group.traverse((o) => {
    if (!o.isMesh || !o.material.defines || !o.material.defines.CEL_EDGE || o.geometry.attributes.edge) return;
    const g = edged(o.geometry);
    if (g !== o.geometry && !o.geometry.kept) o.geometry.dispose();
    o.geometry = g;
  });
  return group;
}
// Shapes with few sides (a four-sided roof, a six-sided tower, a rock) read as cut faces, not as a blur: each face gets
// its own normals. Run over a finished group; shared geometry (marked kept) is left alone.
const FACETED = {
  ConeGeometry: 8,
  CylinderGeometry: 8,
  IcosahedronGeometry: 99,
  OctahedronGeometry: 99,
  DodecahedronGeometry: 99,
};
function facet(group) {
  group.traverse((o) => {
    const g = o.geometry;
    if (!o.isMesh || !g || g.faceted || g.kept) return;
    const most = FACETED[g.type];
    if (!most || (g.parameters && g.parameters.radialSegments > most)) return;
    const n = g.index ? g.toNonIndexed() : g;
    n.computeVertexNormals();
    n.faceted = true;
    if (n !== g) {
      g.dispose();
      o.geometry = n;
    }
  });
  return group;
}
// unlit; lights skip the fog, dark or coloured things pass fog = true so they fade with distance like the land (C7.1)
const glow = (color, opacity, fog) =>
  new THREE.MeshBasicMaterial({ color, fog: !!fog, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
const box = (w, h, d, mat, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
};
const dispose = (g) => {
  if (!g) return;
  scene.remove(g);
  g.traverse((o) => {
    if (o.isInstancedMesh && o.dispose && !o.userData.crowd) o.dispose(); // its own instance buffers
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      if (o.material.map) o.material.map.dispose();
      o.material.dispose();
    }
  });
};
// a well of no people in particular (the switch off, islands, and lands whose people cannot be drawn)
const oldWell = () => LANDMARKS.well();
// Everything that stands in the land: the landmarks of landmarks.js, and those that need more of the scene.
const BUILD = {
  ...LANDMARKS,
  // someone at a small fire in the wilds (only the ashes, once they have gone on)
  wayfarer(S, st) {
    const g = LANDMARKS.wayfarer(S, st),
      n = [...(st.name || 'who')].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973; // each their own, by their name
    if (st.gone) return g;
    const who = person(0x6a5a40, 0x8a7a5a, n, null, undefined, bodyOnRoad(st.name));
    who.position.set(1.75, 0, 0.55);
    who.rotation.y = -1.9;
    g.add(who);
    // Super Feline Mode (C9.6): a stray curled up by the fire, closer to it than is wise
    if (feline()) {
      const cat = new THREE.Mesh(curledCat(FURS[n % FURS.length]), kitMat());
      cat.position.set(-1.1, 0, 0.9);
      cat.scale.setScalar(1.3);
      cat.rotation.y = 0.8;
      g.add(cat);
    }
    return g;
  },
  // the well at the start (a town's is made with the town: folk/commons.js)
  well(S, st, at) {
    return cachedModel(
      'well' + S.seed + ':' + (at.biome && at.biome.id) + JSON.stringify([S.gen, S.off]),
      () => wildWell(S, at.biome) || oldWell(),
    );
  },
  // a few small houses round a well, in the region's own style (buildings.js)
  hamlet(S, st, at) {
    return cachedModel('hamlet' + S.seed + ':' + at.seed + JSON.stringify([S.gen, S.off]), () => {
      const g = hamletGroup(S, at.biome, at.seed);
      return hasCommons(styleOf(S, null, at.biome)) ? g : g.add(oldWell());
    });
  },
  // what the people of a land leave on it (commission 17: folk/marks), each made once and copied
  *mark(S, st, at) {
    const key = markKey(st, at.biome);
    let made = null;
    if (!MODELS.has(modelKey(key))) made = yield* markG(S, st, at.biome);
    return cachedModel(key, () => made);
  },
  *oldhouse(S, st, at) {
    return yield* BUILD.mark(S, st, at);
  },
  *wonder(S, st, at) {
    return yield* BUILD.mark(S, st, at);
  },
  // built as its people built, then aged (ruins.js); of cardboard in Super Feline Mode (C9)
  *ruin(s, site, at) {
    const key = 'ruin' + s.seed + ':' + at.seed;
    let made = null;
    if (!MODELS.has(modelKey(key))) {
      made = yield* ruinG(s, at.seed);
      if (feline()) made = cardboard(made, at.seed);
      yield;
    }
    return cachedModel(key, () => made);
  },
};
/* Built models of places (towns, ruins, hamlets) kept between builds: after a border is crossed most of the same places
   are still in view, so they are reused rather than built again. A model's geometry and materials are shared by every
   copy and survive dispose(); the oldest are let go when there are too many. The key holds whatever the model is made
   from (the world's seed, the site, the quality and the theme). */
const MODELS = store('places'); // (thin, below, says how much)
const HEAVY = 75; // megabytes of them that are kept besides those in view (a town is about twenty-five)
function weightOf(m) {
  const seen = new Set();
  let n = 0;
  m.traverse((o) => {
    if (!o.geometry || seen.has(o.geometry)) return;
    seen.add(o.geometry);
    for (const k in o.geometry.attributes) n += o.geometry.attributes[k].array.byteLength;
    if (o.geometry.index) n += o.geometry.index.array.byteLength;
  });
  return n / 1e6;
}
const noop = () => {};
const modelKey = (key) => key + '|' + Q.label + '|' + JSON.stringify(SET.off) + '|' + (TH.id || ''); // C9: a theme dresses models
function cachedModel(key, make) {
  key = modelKey(key);
  let m = MODELS.get(key);
  if (m)
    MODELS.delete(key), MODELS.set(key, m); // the last used stand at the end
  else {
    m = make();
    m.traverse((o) => {
      if (o.isMesh && !o.isInstancedMesh && !o.geometry.kept) share(o.geometry);
      if (o.geometry) (o.geometry.dispose = noop), (o.geometry.kept = true);
      if (o.material) o.material.dispose = noop;
    });
    m.userData.weight = weightOf(m);
    MODELS.set(key, m);
  }
  return m.clone();
}
// Once a new land stands complete in the old one's place: of the models that are not in it, the longest unused are let go
// when there is too much of them.
function thin() {
  const seen = new Set();
  staticGroup.traverse((o) => o.geometry && seen.add(o.geometry));
  const spare = [...MODELS].filter(([, m]) => {
    let used = false;
    m.traverse((o) => (used = used || seen.has(o.geometry)));
    return !used;
  });
  let all = spare.reduce((n, [, m]) => n + m.userData.weight, 0);
  for (const [k, m] of spare) {
    if (all <= HEAVY && MODELS.size <= 48) break;
    MODELS.delete(k);
    all -= m.userData.weight;
    // a land being made ready may still hold it: from now on it goes when that land goes
    m.traverse((o) => {
      if (!o.geometry) return;
      delete o.geometry.dispose;
      o.geometry.dispose();
    });
  }
}
const FLAT = { height: () => 0 };
// The town or a level of the locked place, as a group centred on its own middle: a floor, and a block for every wall
// tile that borders open floor. The town has no ceiling, so it can stand out of doors and be seen from far off.
function interiorGroup(map, rec, ts, id) {
  const group = new THREE.Group(),
    town = rec.kind === 'town',
    size = R.W * ts,
    T = map.terrain,
    at = (t) => (t + 0.5) * ts - size / 2,
    isWall = (x, y) => x < 0 || y < 0 || x >= R.W || y >= R.H || T[y * R.W + x] === R.WALL;
  if (town) {
    // built in its own style (buildings.js), with the hearth smoke over it as before
    return cachedModel(townKey(id), () => {
      let q;
      const gen = townG(map, id, ts);
      do q = gen.next();
      while (!q.done);
      return q.value;
    });
  }
  const look = R.levelLook(V.S) || { stone: 0x6a6660, floor: 0x3e3a35 };
  return cachedModel(['level', V.S.seed, rec.id].join(':'), () => levelGroup(V.S, rec, map, look, ts));
}
const townKey = (id) => 'town' + V.S.seed + ':' + (id || 'town') + ':' + (V.S.realm || '') + folkKey(id);
// whose town it is: the same world can be made again with another people chosen
function folkKey(id) {
  const t = R.townById(V.S, id || 'town'),
    f = t && R.folkAt(V.S, t);
  return f
    ? ':' +
        [
          f.parts.bones,
          f.parts.skin,
          f.palette,
          f.land,
          f.tiles || 0,
          f.how || '',
          f.two ? f.two.id + f.two.palette : '',
          f.condition,
          f.after || '',
          f.hides || '',
        ].join()
    : '';
}
function* townG(map, id, ts) {
  const g = yield* townGroupG(V.S, id || 'town', map, ts),
    size = R.W * ts;
  hearthSmoke(g, map, ts, (t) => (t + 0.5) * ts - size / 2);
  return g;
}
// hearth smoke over the hall and the inn, to find the town by from far off
function hearthSmoke(group, map, ts, at) {
  for (const k in map.sites) {
    const st = map.sites[k];
    if (st.kind !== 'elder' && st.kind !== 'inn') continue;
    const sm = pillar('smoke', 170, 3.4, 0xe4e0d8);
    sm.position.set(
      at(k % R.W) + (st.kind === 'inn' ? 3 * ts : 0),
      7,
      at(Math.floor(k / R.W)) - (st.kind === 'elder' ? 3 * ts : 0),
    );
    group.add(sm);
  }
}
// Things inside that can change: people, stairs, traps, and anything lying on the floor.
function person(color, hat, seed, outfit, what, body) {
  // a jointed person who breathes, looks about and walks (actors.js), each dressed and built their own way
  const g = new THREE.Group();
  g.add(personActor(color, hat, seed || color, outfit, what, climateOf(R.biomeOf(V.S)), body));
  g.add(blob(0.5));
  return g;
}
// People who mean you harm (C12): dressed by what they are, each a little their own.
const FOES = {
  raiders: [0x6a4a34, 0x3a3a40],
  siege: [0x7a2e2a, 0x7e8794],
  tyrant: [0x3a3f58, 0x7e8794],
  cult: [0x4a2a4e, 0x2a1e30],
};
function foeActor(s, c) {
  const p = s.plots.find((q) => q.id === c.plot),
    lead = R.sortOf(s, c) === 'leader',
    [cloth, hat] = FOES[p && p.kind] || FOES[/cult/.test(p && p.kind) ? 'cult' : 'raiders'];
  return personActor(
    cloth,
    hat,
    hashStr(R.spOf(s, c).name) + c.id * 31,
    null,
    (/cult/.test(p && p.kind) ? 'cult' : 'foe') + (lead ? 'lead' : ''),
    climateOf(R.biomeOf(s)),
  );
}
// a tent of a colour, its open end to +z, as three meshes (props.js)
const tentModel = (col, s) => kitted((K) => tent(K, 0, 0, 0, 0, col, s));
function kitted(fill) {
  const K = { cloth: kit(), wood: kit(), plain: kit() },
    g = new THREE.Group();
  fill(K);
  for (const [k, mat] of [
    [K.cloth, kitMat({ map: surface('cloth'), side: THREE.DoubleSide })],
    [K.wood, kitMat({ map: surface('wood') })],
    [K.plain, kitMat({ side: THREE.DoubleSide })],
  ]) {
    if (!k.count) continue;
    const m = new THREE.Mesh(k.build(), mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    addOutline(m, 2, 60);
  }
  return g;
}
// What stands where somebody needs you, or where a thief has made camp (C12, rules/plans.js): the tent, the cart in the
// mud, the old shaft under its rotten boards.
function roadPlace(kind) {
  if (kind === 'child') return tentModel(0xb08a5a, 1.25);
  if (kind === 'camp') return tentModel(0x5e6054, 0.75);
  if (kind === 'mired') {
    const g = kitted((K) => PROPS.cart(K, {}, null, 0, 0, 0));
    g.position.y = -0.42; // to the axle, and over on one side
    g.rotation.set(0.1, 0.6, 0.3);
    return new THREE.Group().add(g);
  }
  return kitted((K) => {
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2;
      if (i === 4) continue; // where it has fallen in
      K.plain.add(new THREE.BoxGeometry(0.72, 0.5 + 0.2 * ((i * 7) % 3), 0.42), i % 2 ? '#8a857a' : '#a09a8c', {
        x: Math.sin(a) * 1.45,
        y: 0.25,
        z: Math.cos(a) * 1.45,
        ry: a,
      });
    }
    K.plain.add(new THREE.CylinderGeometry(1.3, 1.3, 0.04, 20), '#0c0a0c', { y: 0.12 }, { ink: 0, edge: 0 });
    for (const [x, ry, rz] of [
      [-0.8, 0.1, 0.03],
      [-0.35, -0.08, -0.04],
      [0.75, 0.3, 0.22],
    ])
      K.wood.add(new THREE.BoxGeometry(0.34, 0.07, 3), '#7a5a3a', { x, y: 0.62, ry, rz }, { uv: 1 });
  });
}
// one of the made parts of levelparts.js, standing by itself
function part(name, more) {
  const g = new THREE.Group(),
    look = R.levelLook(V.S),
    m = levelPart(
      name,
      0,
      Object.assign({ ts: 4, h: 5, c: look ? dk(look.stone, 1.4) : 0xa49c8c, wood: !!look && look.kit === 'planks' }, more),
    );
  if (m.prop) {
    const q = new THREE.Mesh(asThing(m.prop), stuffMat());
    q.castShadow = q.receiveShadow = true;
    g.add(q);
    addOutline(q, 2, 60);
  }
  return g;
}
const KEEPERS = ['elder', 'inn', 'shop'];
function postSign(g, id) {
  const m = signOf(id, 0.9);
  m.position.set(1.5, 2.5, -0.6);
  m.rotation.y = 0.4;
  g.add(m, box(0.14, 3.3, 0.14, std(0x5a4030), 1.5, 1.65, -1.05));
}
function interiorSite(st, ts, inTown, k) {
  const g = new THREE.Group(),
    look = R.levelLook(V.S),
    roofed = !!look && look.ceiling !== false;
  // (the keepers themselves are inside, or drawn where their day has them: residents.js)
  if (KEEPERS.includes(st.kind) || R.byId(R.C.townLife.services, st.kind)) {
    if (st.kind === 'inn') g.add(part('barrels').translateX(1.4));
    if (st.kind === 'shop') g.add(part('crates').translateZ(-1.1));
    // no house of their own to hang it on: the sign stands on a post
    if (!R.interiorsOn(V.S, V.townId) && R.byId(R.C.townLife.services, st.kind)) postSign(g, st.kind);
  } else if ((st.kind === 'well' || st.kind === 'gate') && inTown && ownCommons(V.S, V.townId)) {
    // (made with the town: folk/commons.js)
  } else if (st.kind === 'well') g.add(oldWell());
  else if (st.kind === 'grave') g.add((inTown && graveMesh(V.townId, +k || 0)) || part('grave'));
  else if ((st.kind === 'exit' || st.kind === 'gate') && inTown) g.add(part('gate', { ts }));
  else if (st.kind === 'exit' || st.kind === 'stairsUp') {
    g.add(part('up', { roofed }));
    const beam = pillar('beam', roofed ? 6 : 14, 1.7, st.kind === 'exit' ? 0xfff1c0 : 0xe0a84a, 0.35);
    beam.position.set(0, 0, -1.2);
    g.add(beam);
  } else if (st.kind === 'stairsDown') {
    // (the well itself is part of the level's floor)
  } else if (st.kind === 'trap' && (st.sprung || st.seen)) g.add(part('trap', { sprung: !!st.sprung, dye: st.sprung ? 1 : 0 }));
  else if (st.kind === 'landing') g.add(part('landing'));
  else if (st.kind === 'skyway') {
    g.add(part('skyway'), pillar('beam', 30, 2.0, 0xffe6a0, 0.4));
  } else if (st.kind === 'trader') g.add(person(0x3a6a9a, 0xd8dde4, k, null, 'trader'));
  // a plot's places, when a plot puts them down below, up above or under the water
  else if (st.kind === 'throne') g.add(part('throne'));
  else if (st.kind === 'stone') g.add(part('monolith'));
  else if (st.kind === 'herbs') g.add(part('herbs'));
  else if (st.kind === 'den') g.add(part('nest'), part('bones').translateX(1.2));
  else if (st.kind === 'camp' || st.kind === 'lost') g.add(tentModel(st.kind === 'camp' ? 0x9a7448 : 0x8a9a6a, 0.8));
  else if (st.kind === 'cellar') g.add(part('hatch'));
  else if (st.kind === 'ruin') g.add(part('ruinbit'));
  else if (st.kind === 'spring' || st.kind === 'pool') {
    const w = water(ts * 0.36, st.known && st.foul);
    w.position.y = 0.08;
    g.add(w);
  }
  return g;
}
// The sheet of the building one is on (rules/storeys.js), and how high the floor of a sheet is at a point of the house's own frame
let sheetOf = { area: null };
function sheetHere() {
  if (sheetOf.area !== V.S.area || sheetOf.S !== V.S) sheetOf = { S: V.S, area: V.S.area, L: R.houseOf(V.S, V.S.area) };
  return sheetOf.L;
}
const floorUnder = (L, x, z) => (L && (L.lift || L.y) ? R.floorAt(L, x / HOUSE_TS + R.W / 2, z / HOUSE_TS + R.H / 2) : 0);
// Which frame the player is in: the region's own, or (inside the town) one centred on the town. Nothing is rebuilt
// when this changes; the same scene is simply looked at from the other origin.
function applyFrame() {
  const kind = R.areaRec(V.S).kind,
    inTown = (kind === 'town' || kind === 'house') && V.townAt,
    house = kind === 'house' && V.townAt ? houseOrigin(R.houseOf(V.S, V.S.area)) : null;
  if (R.isLevel(V.S)) return;
  const was = { x: FR.x, y: FR.y, z: FR.z };
  FR.x = inTown ? V.townAt.x + (house ? house.x : 0) : 0;
  FR.y = inTown ? V.townAt.y : 0;
  FR.z = inTown ? V.townAt.z + (house ? house.z : 0) : 0;
  setGeometry(house ? 'house' : inTown ? 'town' : 'region'); // a house (C7): its own grid, where the building stands
  // everyone remembered moves with the frame, however it moved (the gate, an action, a jump): they walk on
  if (was.x !== FR.x || was.y !== FR.y || was.z !== FR.z) shiftActors(was.x - FR.x, was.z - FR.z, was.y - FR.y);
  const sh = V.shift || { x: 0, z: 0 };
  staticGroup.position.set(-FR.x - sh.x, -FR.y, -FR.z - sh.z);
  V.terrain = !inTown
    ? V.base
    : { height: (x, z) => V.base.height(x + FR.x, z + FR.z) - FR.y + (house ? floorUnder(sheetHere(), x, z) : 0) }; // (up on a gallery one stands as high as it is)
  freshShadows();
}
// all: with the far places too, rather than a little later (buildLate)
function buildStatic(all) {
  setShadows();
  const t0 = performance.now();
  buildStaticInner();
  if (all) while (late) buildLate(1000);
  perfBuild(performance.now() - t0);
}
function buildStaticInner() {
  pending = late = null;
  V.raw = null;
  V.shift = { x: 0, z: 0 };
  if (R.isLevel(V.S)) {
    dispose(staticGroup);
    staticGroup = new THREE.Group();
    shut = false;
    scene.add(staticGroup);
    V.townAt = V.townId = null;
    V.towns = [];
    setGeometry('vault');
    FR.x = FR.y = FR.z = 0;
    V.base = V.terrain = FLAT;
    staticGroup.add(interiorGroup(V.S, R.areaRec(V.S), G.ts));
    thin();
    usePools(V.S, R.areaRec(V.S));
    return;
  }
  const g = buildLand(V.S, true);
  let r;
  while (!(r = g.next()).done);
  install(r.value);
  if (r.value.far.length || Q.farland) late = { gen: laterG(r.value), at: performance.now() };
  else thin();
}
/* A new land is on screen as soon as what stands near the player is built. The places further off (LATER metres) follow
   over the next few frames, nearest first, so that a new world does not keep anyone waiting. */
const LATER = 130;
let late = null;
function* laterG(land) {
  if (Q.farland) yield* beyondG(land);
  yield* farPlacesG(land);
}
// what lies beyond the drawn land, to the end of sight (farland.js), on High
function* beyondG(land) {
  const far = yield* farLand(V.S, land.base);
  yield* sendAhead(renderer, far);
  land.group.add(far);
}
function* farPlacesG(land) {
  for (const make of land.far) {
    const g = yield* make();
    if (g) {
      yield* sendAhead(renderer, dressed(g));
      g.visible = !shut || g.userData.townGroup === V.townId; // (one may have gone indoors meanwhile)
      land.group.add(g);
    }
    yield;
  }
}
function buildLate(budget) {
  const t0 = performance.now();
  budget = Math.max(budget, Math.min(60, (t0 - late.at) / 4)); // a slow device has few frames, and gives more of each
  late.at = t0;
  while (performance.now() - t0 < budget) {
    const r = late.gen.next();
    if (r.done) return (late = null), thin();
    if (r.value === NEXT) return;
  }
}
/* Inside a building (C7), only the town is drawn of the land: through the door you see the street and the houses
   across it, and nothing of the land behind the walls costs anything. */
let shut = false;
/* how: '' out of doors; 'in' a room; 'stair' or 'high' where one sees out over the land from within a great building (commission 17); 'roof' on top of it */
let hallView = '';
function indoorView(on, how) {
  if (!staticGroup) return;
  if (hallView !== how) drawHall((hallView = how));
  if (on === shut) return;
  shut = on;
  for (const o of staticGroup.children) o.visible = !on || o.userData.townGroup === V.townId;
}
/* A great building's outside is put away while one is in its rooms, and its rooms while one is on its roof */
function drawHall(how) {
  const base = R.houseBase(V.S.area || '');
  if (staticGroup)
    staticGroup.traverse((o) => {
      if (!o.userData.great) return;
      const mine = how && o.userData.great === base;
      o.visible = !mine || how === 'roof' || how === 'stair' || how === 'under';
      // (from within the lines round it would be seen from behind)
      o.traverse((q) => {
        if (q.userData.outline) (q.visible = !(mine && how === 'stair')), (q.userData.kept = mine && how === 'stair');
      });
    });
  for (const g of dynGroup ? dynGroup.children : []) if (g.userData.hall && g.userData.room === base) for (const q of g.children) if (q.userData.within) q.visible = how !== 'roof'; // prettier-ignore
}
// Put a finished land on screen in place of the old one.
function install(res) {
  late = null;
  shut = false;
  hallView = '?';
  dispose(staticGroup);
  staticGroup = res.group;
  scene.add(staticGroup);
  V.base = res.base;
  V.towns = res.towns;
  V.raw = null;
  V.shift = { x: 0, z: 0 };
  townsHere();
  applyFrame();
}
// The town of the player's region, which can be walked into, in the frame the player is in.
function townsHere() {
  const t = R.townInRegion(V.S, R.outdoorRec(V.S).id),
    id = t ? t.id || 'town' : null,
    w = (V.towns || []).find((x) => x.id === id);
  V.townAt = w ? { x: w.x - V.shift.x, y: w.y, z: w.z - V.shift.z } : null;
  V.townId = w ? id : null;
}
/* Crossing a border without a hitch. The old land is still the right land: the new region lay in its margin. So it
   stays on screen, moved one region over, while the new land is built a few milliseconds a frame (stepBuild, called
   from the frame loop); then the two are swapped. rx, rz: how many regions across and down the player moved. */
let pending = null;
function buildStaticSoon(rx, rz) {
  if (R.isLevel(V.S) || !V.base || V.base === FLAT) return buildStatic();
  if (!V.raw) V.raw = V.base; // the land the old group was built with, and its frame
  const d = { x: V.shift.x + rx * 2 * HALF, z: V.shift.z + rz * 2 * HALF },
    o = V.raw;
  V.shift = d;
  V.base = {
    land: o.land,
    height: (x, z) => o.height(x + d.x, z + d.z),
    level: (x, z) => o.level(x + d.x, z + d.z),
    share: o.share && o.share.map((f) => (x, z) => f(x + d.x, z + d.z)),
    waterAt: o.waterAt && ((x, z) => o.waterAt(x + d.x, z + d.z)),
  };
  townsHere();
  applyFrame();
  late = null;
  pending = {
    gen: (function* () {
      const land = yield* buildLand(V.S, false);
      if (Q.farland) yield* beyondG(land); // (before the lands are swapped, so the horizon never blinks)
      yield* sendAhead(renderer, land.group);
      return land;
    })(),
    busy: 0,
  };
}
// Spend up to `budget` milliseconds on the land being built; swap it in when it is done.
function stepBuild(budget) {
  openRoom();
  if (!pending && late) return buildLate(budget), true;
  if (!pending) return false;
  const t0 = performance.now();
  let r;
  do r = pending.gen.next();
  while (!r.done && r.value !== NEXT && performance.now() - t0 < budget);
  pending.busy += performance.now() - t0;
  pending.slices = (pending.slices || 0) + 1;
  pending.longest = Math.max(pending.longest || 0, performance.now() - t0);
  if (!r.done) return true;
  const busy = pending.busy,
    longest = pending.longest,
    slices = pending.slices;
  pending = null;
  install(r.value);
  thin();
  perfBuild(busy);
  // a build spread over frames: its total, how many frames it took, and the most any one frame spent on it
  PF.parts = { spread: busy, frames: slices, longest };
  buildDynamic();
  return true;
}
// Where in a tile of the open land the player is put (placePlayer in run.js), in metres from its corner.
const ARRIVE = [20, 21];
// The land of the region the player is in (with its margin of the regions around), built into a group of its own and
// returned with its height field and towns, touching nothing else: so it can be built all at once, or a little each
// frame while the old land stays on screen (buildStaticSoon). It yields every so often.
function* buildLand(S, timed) {
  const group = new THREE.Group();
  let tp = performance.now();
  const part = (k) => {
    if (!timed) return;
    const n = performance.now();
    PF.parts[k] = n - tp;
    tp = n;
  };
  const base = yield* makeTerrainG(S);
  part('land');
  yield;
  const T = base,
    land = T.land,
    pal = land.biomes.map((b) => ({
      spec: specialKind(b),
      cold: /cold|polar|tundra/.test(climateOf(b)),
      cols: groundColours(b),
      barren: barren(b),
      straw: climateOf(b) === 'steppe',
      heath: b.id === 'moor' && !Q.lite,
      lush: new THREE.Color(b.lush !== undefined ? b.lush : b.id === 'taiga' ? 0x5d7a78 : 0x5f8a45),
    })),
    newLand = !Q.lite, // (src/view/land/; on Low the older, lighter one)
    paved = new THREE.Color(0x8c8a86),
    c = new THREE.Color(),
    cb = new THREE.Color(),
    lush = new THREE.Color(),
    centre = (t) => (t + 0.5) * TS - HALF,
    springs = land.sites.filter((q) => q.st.kind === 'spring').map((q) => ({ x: centre(q.x), z: centre(q.y) }));
  // each spring, listed under every tile it greens, so a point looks only at the springs near it
  const springsNear = {},
    NONE = [];
  for (const sp of springs)
    for (let dz = -2; dz <= 2; dz++)
      for (let dx = -2; dx <= 2; dx++) {
        const k = T.etile(sp.x + dx * TS, sp.z + dz * TS);
        (springsNear[k] = springsNear[k] || []).push(sp);
      }
  for (const k in springsNear) springsNear[k] = [...new Set(springsNear[k])];
  if (newLand)
    for (const p of pal)
      if (!p.cold && !p.barren) p.straw ? p.cols[3].lerp(STRAW, 0.8) : p.cols[3].lerp(cb.copy(p.lush).multiplyScalar(0.62), 0.65); // a wood's floor is green, whatever its trees
  const bed = new THREE.Color(),
    MUD = new THREE.Color(0x3a3226);
  // The colour of the ground at a point: each biome's own palette, mixed where two biomes meet.
  let roadFar = null;
  const here = { forest: 0, water: 0, special: 0, spec: 'earth', cold: false, road: 0 },
    chars = true, // the ground with character (grounds.js), and roads of their own (C8.3, C8.4)
    roadsDrawn = roadsOn();
  const colourAt = (x, z) => {
    const l = T.level(x, z),
      mv = [T.masks[0](x, z), T.masks[1](x, z), T.masks[2](x, z)];
    let total = 0,
      most = 0;
    c.setRGB(0, 0, 0);
    lush.setRGB(0, 0, 0);
    for (let b = 0; b < pal.length; b++) {
      const w = pal.length === 1 ? 1 : T.share[b](x, z);
      if (w < 0.002) continue;
      const cols = pal[b].cols;
      if (l <= 1) cb.copy(cols[0]).lerp(cols[1], Math.max(0, l));
      else cb.copy(cols[1]).lerp(cols[2], Math.min(1, l - 1));
      if (pal[b].heath) cb.lerp(HEATHER, 0.85 * smooth(clamp((T.tint(x * 2.3 + 311, z * 2.3) - 0.38) * 9, 0, 1)));
      for (let mi = 0; mi < 3; mi++)
        if (mv[mi] > 0)
          // under real water the bed is dark mud, the water itself drawn over it (water.js)
          cb.lerp(
            mi === 1 && T.water && (!newLand || T.water.mask(x, z) > 0.01)
              ? bed.copy(cols[4]).multiplyScalar(0.3).lerp(MUD, 0.5)
              : cols[3 + mi],
            mv[mi] * (mi === 0 ? 0.7 : 1),
          );
      c.r += cb.r * w;
      c.g += cb.g * w;
      c.b += cb.b * w;
      if (w > most) (most = w), (here.spec = pal[b].spec), (here.cold = pal[b].cold);
      lush.r += pal[b].lush.r * w;
      lush.g += pal[b].lush.g * w;
      lush.b += pal[b].lush.b * w;
      total += w;
    }
    c.multiplyScalar(1 / total);
    lush.multiplyScalar(1 / total);
    here.forest = mv[0];
    here.water = mv[1];
    here.special = mv[2];
    here.road = T.roadAt(x, z) && !roadsDrawn ? 1 : 0;
    if (here.road) c.lerp(paved, 0.85);
    if (chars) {
      // the land's colour wanders more: warmer and cooler, lighter and darker, over a few hundred metres
      const t1 = T.tint(x, z),
        t2 = T.tint(x * 0.31 + 977, z * 0.31 - 311);
      c.multiplyScalar(0.84 + 0.3 * t1);
      c.r *= 0.94 + 0.12 * t2;
      c.b *= 1.06 - 0.12 * t2;
    } else c.multiplyScalar(0.88 + 0.2 * T.tint(x, z));
    for (const s of springsNear[T.etile(x, z)] || NONE) {
      const dx = s.x - x,
        dz = s.z - z;
      if (dx > 34 || dx < -34 || dz > 34 || dz < -34) continue;
      const d = Math.hypot(dx, dz);
      if (d < 34) c.lerp(lush, (1 - d / 34) * 0.8);
    }
    // the storybook palette: the land's colours a little richer than life
    const L = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b,
      f = 1 + 0.35 * clamp((0.85 - L) / 0.35, 0, 1); // pale snow and salt stay pale
    c.setRGB(L + (c.r - L) * f, L + (c.g - L) * f, L + (c.b - L) * f);
    return c;
  };
  // One ground mesh from a height grid. The coarse one leaves out the middle, where the fine one lies.
  // One ground mesh from a height grid, laid out the way three's PlaneGeometry would be (rows down the z axis), but
  // built directly: no normals (flat shading takes each face's from the screen) and nothing to rotate afterwards. The
  // coarse one leaves out the middle, where the fine one lies.
  const ground = function* (g, sink, hollow) {
    const n = g.n,
      N1 = n + 1,
      cnt = N1 * N1,
      P = new Float32Array(cnt * 3),
      UV = new Float32Array(cnt * 2),
      col = new Float32Array(cnt * (Q.lite ? 4 : 3)),
      keep = HALF - g.cell * 1.5,
      inner = (x, z) => Math.abs(x) < keep && Math.abs(z) < keep;
    const NR = new Float32Array(cnt * 3),
      SF = new Float32Array(cnt * 4),
      SF2 = new Float32Array(cnt * 4),
      LY = newLand ? new Uint8Array(cnt * 4) : null,
      k8 = new Float32Array(8),
      H = (ix, iz) => g.h[clampI(iz, n) * N1 + clampI(ix, n)];
    for (let iz = 0; iz <= n; iz++) {
      const z = -g.half + iz * g.cell;
      for (let ix = 0; ix <= n; ix++) {
        const x = -g.half + ix * g.cell,
          k = iz * N1 + ix;
        P[k * 3] = x;
        P[k * 3 + 1] = g.h[k] - sink;
        P[k * 3 + 2] = z;
        UV[k * 2] = ix / n;
        UV[k * 2 + 1] = 1 - iz / n;
        if (hollow && Math.abs(x) < keep - g.cell && Math.abs(z) < keep - g.cell) continue; // never drawn
        const c = colourAt(x, z);
        let shade = 1;
        // a smooth normal from the slope across the neighbouring points, so the land shows no triangles
        const hx = H(ix + 1, iz) - H(ix - 1, iz),
          hz = H(ix, iz + 1) - H(ix, iz - 1),
          d = 2 * g.cell,
          nl = Math.hypot(hx, d, hz);
        NR[k * 3] = -hx / nl;
        NR[k * 3 + 1] = d / nl;
        NR[k * 3 + 2] = -hz / nl;
        // painted shading baked into the colour: hollows a little darker, crests a little lighter, and steep ground
        // toward bare earth, as a painter would lay it in
        const around = (H(ix + 2, iz) + H(ix - 2, iz) + H(ix, iz + 2) + H(ix, iz - 2)) / 4,
          bulge = clamp((g.h[k] - around) / (g.cell * 0.9), -1, 1),
          steep = 1 - d / nl;
        shade = 1 + bulge * 0.16 - steep * 0.22;
        kindsOf(c, steep, here, k8); // what kind of ground this is (grounds.js)
        if (newLand && here.forest > 0 && !here.cold) {
          // (commission 15) a wood's floor is as much moss and grass as it is earth
          const e = k8[4] * 0.6;
          k8[4] -= e;
          k8[0] += e;
        }
        if (newLand && here.water > 0 && !(T.water && T.water.mask(x, z) > 0.01)) (k8[1] += k8[6]), (k8[6] = 0); // a dry wash is sand, not mud
        if (LY) countryAt(T, x, z, here.forest, k8);
        if (Q.lite) {
          // Fallback: the kinds' tints go into the colour here, and how grassy it is beside it
          col.set(plainTint([c.r * shade, c.g * shade, c.b * shade], k8), k * 4);
          col[k * 4 + 3] = k8[0] > 0.5 ? 1 : 0;
          continue;
        }
        SF.set(k8.subarray(0, 4), k * 4);
        SF2.set(k8.subarray(4, 8), k * 4);
        if (LY) layAt(T, hollow ? null : roadFar, x, z, LY, k * 4);
        col[k * 3] = c.r * shade;
        col[k * 3 + 1] = c.g * shade;
        col[k * 3 + 2] = c.b * shade;
      }
      if (iz & 1) yield; // every two rows: the fine ground of Medium and High is long (C6)
    }
    // the triangles, square by square: each square is its own mesh over the same points, so that what lies behind the
    // traveller is not drawn at all
    const SQ = 5,
      side = Math.ceil(n / SQ),
      squares = [];
    for (let sz = 0; sz < n; sz += side)
      for (let sx = 0; sx < n; sx += side) {
        const idx = new Uint32Array(side * side * 6),
          ez = Math.min(n, sz + side),
          ex = Math.min(n, sx + side);
        let m = 0,
          lo = 1e9,
          hi = -1e9;
        for (let iz = sz; iz < ez; iz++)
          for (let ix = sx; ix < ex; ix++) {
            const a = iz * N1 + ix,
              b = a + N1,
              c = b + 1,
              d = a + 1,
              za = -g.half + iz * g.cell,
              xa = -g.half + ix * g.cell,
              zb = za + g.cell,
              xd = xa + g.cell;
            lo = Math.min(lo, g.h[a]);
            hi = Math.max(hi, g.h[a]);
            // in the coarse ground, a triangle wholly under the fine ground is left out
            if (!hollow || !(inner(xa, za) && inner(xa, zb) && inner(xd, za))) {
              idx[m++] = a;
              idx[m++] = b;
              idx[m++] = d;
            }
            if (!hollow || !(inner(xa, zb) && inner(xd, zb) && inner(xd, za))) {
              idx[m++] = b;
              idx[m++] = c;
              idx[m++] = d;
            }
          }
        if (!m) continue;
        const wx = ((ex - sx) * g.cell) / 2,
          wz = ((ez - sz) * g.cell) / 2,
          wy = (hi - lo) / 2 + 4;
        squares.push({
          index: new THREE.BufferAttribute(idx.slice(0, m), 1),
          ball: new THREE.Sphere(
            new THREE.Vector3(-g.half + sx * g.cell + wx, (hi + lo) / 2 - sink, -g.half + sz * g.cell + wz),
            Math.hypot(wx, wy, wz),
          ),
        });
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
    yield;
    geo.setAttribute('color', new THREE.BufferAttribute(col, Q.lite ? 4 : 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(NR, 3));
    if (!Q.lite) {
      geo.setAttribute('surf', new THREE.BufferAttribute(SF, 4));
      geo.setAttribute('surf2', new THREE.BufferAttribute(SF2, 4));
      if (LY) geo.setAttribute('lay', new THREE.BufferAttribute(LY, 4, true));
    }
    const mat = newLand ? soilMaterial(hollow) : groundsMaterial();
    for (const q of squares) {
      const part = new THREE.BufferGeometry();
      for (const k in geo.attributes) part.setAttribute(k, geo.attributes[k]);
      part.setIndex(q.index);
      part.boundingSphere = q.ball;
      const gm = new THREE.Mesh(part, mat);
      gm.userData.ground = !hollow; // only the fine ground takes shadows (they never reach the far land)
      gm.userData.farGround = hollow;
      gm.renderOrder = hollow ? 61 : 60; // after what stands on it, so only the ground you can see is painted (the sky: 70)
      group.add(gm);
    }
    return { n, half: g.half, cell: g.cell, col, sf: SF };
  };
  // the roads, each its own narrow made way with its edges (roads.js), where the old grey tiles were
  if (roadsDrawn) {
    yield;
    const snow = new THREE.Color(0.845, 0.907, 0.995),
      rd = roadsGroup(S, T, (x, z) => {
        const c = colourAt(x, z);
        return here.cold && c.g > 0.7 ? c.lerp(snow, 0.72) : c; // (snow is whiter than its land's colour: grounds.js)
      });
    group.add(rd.group);
    T.roadNear = rd.near;
    T.deck = rd.deck;
    if (newLand) roadFar = roadLattice(T, rd.each);
    for (const b of rd.bridges) rd.group.add(bridgeMesh(b.pts, b.w, b.stone, (x, z) => T.height(x, z)));
    part('roads');
  }
  const fineLay = yield* ground(T.fine, 0, false),
    coarseLay = yield* ground(T.coarse, SINK, true);
  if (T.water) {
    // rivers, lakes and the sea over their beds (water.js), tinted with each land's own water colour
    const tint = (x, z, out) => {
      out.setRGB(0, 0, 0);
      let tot = 0;
      for (let b = 0; b < pal.length; b++) {
        const w = pal.length === 1 ? 1 : T.share[b](x, z);
        if (w < 0.002) continue;
        out.r += pal[b].cols[4].r * w;
        out.g += pal[b].cols[4].g * w;
        out.b += pal[b].cols[4].b * w;
        tot += w;
      }
      return out.multiplyScalar(1 / (tot || 1));
    };
    yield;
    for (const [g, sink, hollow] of [
      [T.fine, 0, false],
      [T.coarse, SINK, true],
    ]) {
      const w = yield* waterMesh(T, g, sink, hollow, HALF - g.cell * 1.5, tint);
      if (w) group.add(...w);
      yield;
    }
  }
  part('ground');
  // Rocks and trees, tile by tile, from a source that depends only on where the tile is in the world.
  const m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    v = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    rocks = pal.map(() => []),
    spires = pal.map(() => []),
    trees = pal.map(() => []),
    treesNear = pal.map(() => []),
    tints = pal.map(() => ({ n: [], f: [] }));
  // every town in view (a world may have several); V.townAt is the one in the player's region, which can be walked into
  const townHalf = (R.W * TOWN_TS) / 2,
    towns = land.sites
      .filter((q) => q.st.kind === 'town')
      .map((q) => ({
        id: q.st.town || 'town',
        here: q.here,
        x: centre(q.x),
        y: T.height(centre(q.x), centre(q.y)),
        z: centre(q.y),
      }));
  // fields round the towns (fields.js), where no tree or rock stands
  const fd = fieldsGroup(S, T, towns, townHalf);
  group.add(fd.group);
  T.inField = fd.inField;
  if (fd.lods.length) group.userData.lods = (group.userData.lods || []).concat(fd.lods);
  const homes = homesAt(S, land); // nothing grows through a home (commission 13)
  const cottages = homes.flatMap((q) =>
    nearSpots(S, q).map((n) => ({
      x: q.x + n.x * Math.cos(q.ry) + n.z * Math.sin(q.ry),
      z: q.z - n.x * Math.sin(q.ry) + n.z * Math.cos(q.ry),
    })),
  );
  const nearSite = (x, z) => {
    if (cottages.some((q) => Math.hypot(q.x - x, q.z - z) < 6.5)) return true;
    if (fd.inField(x, z) || homes.some((q) => Math.hypot(q.x - x, q.z - z) < (q.h.parts.stable ? 16 : 11))) return true;
    for (const t of towns) if (Math.abs(x - t.x) < townHalf + 4 && Math.abs(z - t.z) < townHalf + 4) return true;
    const site = land.siteAt[T.etile(x, z)];
    return site && Math.hypot(centre(site.x) - x, centre(site.y) - z) < (PAD[site.st.kind] || 8) + 3;
  };
  const put = (list, x, z, sx, sy, lift, rx, ry, rz) => {
    e.set(rx, ry, rz);
    q.setFromEuler(e);
    sc.set(sx, sy, sx);
    v.set(x, T.height(x, z) + lift, z);
    m.compose(v, q, sc);
    for (let i = 0; i < 16; i++) list.push(m.elements[i]);
  };
  for (let ey = 0; ey < EW; ey++) {
    if ((ey & 3) === 3) yield;
    for (let ex = 0; ex < EW; ex++) {
      const x = ex - MARGIN,
        y = ey - MARGIN,
        en = ey * EW + ex,
        bi = land.biome[en],
        bio = land.biomes[bi],
        r = T.tileRand(x, y, 1),
        x0 = x * TS - HALF,
        z0 = y * TS - HALF,
        far = x < -8 || y < -8 || x >= R.W + 8 || y >= R.H + 8,
        rockShare = far ? Q.rocksF : Q.rocksN;
      if (newLand) continue; // (its trees and stones: land/woods.js, land/stones.js)
      for (let n = Math.floor((bio.rocky !== undefined ? bio.rocky : bio.id === 'salt' ? 0.62 : 0.35) + r()); n > 0; n--) {
        const px = x0 + r() * TS,
          pz = z0 + r() * TS,
          s = 0.3 + r() * r() * (1.5 + T.level(px, pz) * 1.6),
          sy = s * (0.6 + r() * 0.6),
          rx = r() * 3,
          ry = r() * 6.28,
          rz = r() * 3;
        // the same dice are rolled at every quality, so a rock that is drawn is always in the same place
        if (r() < rockShare && !nearSite(px, pz)) put(rocks[bi], px, pz, s, sy, s * 0.2, rx, ry, rz);
      }
      if (r() < 0.0125) {
        const px = x0 + r() * TS,
          pz = z0 + r() * TS,
          s = 1.8 + r() * 1.6,
          sy = s * (3 + r() * 2.5);
        if (!nearSite(px, pz)) put(spires[bi], px, pz, s, sy, s, r() * 0.15, r() * 6.28, r() * 0.15);
      }
      if (land.terrain[en] !== 3) continue;
      const tr = bio.forest.tree;
      for (let j = 0, n = Math.ceil(tr.n * (far ? Q.treesF : Q.treesN)); j < n; j++) {
        const px = x0 + r() * TS,
          pz = z0 + r() * TS,
          hgt = tr.h[0] + r() * (tr.h[1] - tr.h[0]),
          wd = tr.w * (0.7 + r() * 0.6),
          ry = r() * 6.28;
        if (nearSite(px, pz) || (T.roadNear && T.roadNear(px, pz) < 4)) continue; // (nor in the way of a road)
        if (Math.hypot(px - x0 - ARRIVE[0], pz - z0 - ARRIVE[1]) < 6) continue; // nor in the eye of who arrives here
        // a shaped tree stands from its foot, leans a little, and is a shade lighter or darker than its neighbours
        const lean = (r() - 0.5) * 0.08,
          band = Math.ceil(Q.treeNear / TS),
          near = Q.treeNear > 0 && x >= -band && y >= -band && x < R.W + band && y < R.H + band, // could come near
          shade = 0.85 + r() * 0.3;
        e.set(lean, ry, -lean);
        q.setFromEuler(e);
        sc.set(wd, hgt, wd);
        v.set(px, T.height(px, pz) - 0.3, pz);
        m.compose(v, q, sc);
        const list = near ? treesNear[bi] : trees[bi];
        for (let i = 0; i < 16; i++) list.push(m.elements[i]);
        (near ? tints[bi].n : tints[bi].f).push(shade, shade * (0.95 + r() * 0.1), shade * 0.95);
      }
    }
  }
  const free = (x, z, wide) =>
      !nearSite(x, z) && !(T.roadNear && T.roadNear(x, z) < 3.4 + wide) && !(T.water && T.water.mask(x, z) > 0.02),
    stoneOf = (bi) => pal[bi].cols[2].clone().lerp(new THREE.Color(0xa8a094), 0.35),
    byBiome = (bi) => ({ leaf: pal[bi].lush.getHex(), stone: stoneOf(bi).getHex() }),
    // what makes a country strange stands first; its trees and stones keep clear of that
    wonders = newLand ? yield* plantWonders({ S, T, EW, MARGIN, land, arrive: ARRIVE, ok: free, colours: byBiome }) : null,
    clearOf = wonders ? besides(wonders) : null,
    ofLand = { T, EW, MARGIN, land, arrive: ARRIVE, ok: (x, z, wide) => free(x, z, wide) && clearOf(x, z, wide) },
    woods = newLand ? yield* plantWoods(ofLand) : null,
    stones = newLand ? yield* plantStones({ ...ofLand, colours: pal.map((_, bi) => stoneOf(bi).getHex()) }) : null;
  const running = newLand && streamGroup(T);
  if (running) group.add(running);
  if (wonders) {
    group.userData.wonders = wonders; // (for looking at: tools/strange.py)
    for (const w of wonders) {
      for (const d of [0, 1]) yield wonderModel(w.name, w.c, d);
      const lod = makeLODs(group, (d) => [wonderModel(w.name, w.c, d ? 1 : 0), stuffMat()], w.list, w.tint, reachOf());
      if (lod) (group.userData.lods = group.userData.lods || []).push(lod);
    }
  }
  // grass and flowers round the player (grass.js), re-scattered as they walk (treesNear)
  const homeSpots = homes.concat(cottages);
  const turf = newLand
    ? yield* makeTurf(
        group,
        T,
        soilTextures().macro,
        grassAsker(
          T,
          groundReader(T, fineLay, coarseLay),
          clearing(T, roadFar, towns, townHalf, homeSpots, fd.inField),
          pal.map((p) => p.spec),
        ),
      )
    : null;
  const gr = newLand
    ? turf
    : makeGrass(
        group,
        T,
        pal.map((p) => p.lush),
        towns.concat(homes.map((q) => ({ x: q.x, z: q.z, half: 4.4 }))),
        townHalf,
        S.seed,
      );
  if (gr) group.userData.grass = gr;
  group.userData.scatter = makeScatter(
    group,
    T,
    S.seed,
    (x, z) =>
      !nearSite(x, z) &&
      !(T.water && T.water.mask(x, z) > 0.05) &&
      !(T.roadNear && T.roadNear(x, z) < 4) &&
      (!clearOf || clearOf(x, z, 0.3)),
  );
  part('trees');
  const instances = (geom, mat, list, tint) => {
    if (!list.length) return;
    const inst = new THREE.InstancedMesh(geom, mat, list.length / 16);
    inst.instanceMatrix.array.set(list);
    if (tint) inst.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(tint), 3);
    inst.frustumCulled = false; // its instances are spread over the whole land
    group.add(inst);
    if (tint) (group.userData.lods = group.userData.lods || []).push(makeSpread(inst));
  };
  yield;
  for (let bi = 0; bi < pal.length; bi++) {
    // rocks: the stone of the land's own colour, a shade lighter
    const bio = land.biomes[bi],
      stone = stoneOf(bi),
      white = (list) => new Float32Array((list.length / 16) * 3).map((_, i) => 0.88 + 0.24 * ((Math.floor(i / 3) * 0.618) % 1));
    for (const [list, model, reach] of [
      [rocks[bi], rockModel, { close: Q.treeClose, near: 150 }],
      [spires[bi], spireModel, { close: 130, near: 420 }],
    ]) {
      const set = makeLODs(group, (d) => [model(d), rockMat(bio, stone, d === 2)], list, white(list), reach);
      if (set) (group.userData.lods = group.userData.lods || []).push(set);
    }
    if (woods) continue;
    const forest = land.biomes[bi].forest;
    // each tree model is worth a pause of its own
    for (const d of [0, 1, 2]) {
      yield;
      if (trees[bi].length + treesNear[bi].length && (d < 2 || Q.treeClose)) treeModel(forest, d);
    }
    instances(treeModel(forest, 0), treeMat(forest, 0), trees[bi], tints[bi].f);
    const lod = makeLOD(group, forest, treesNear[bi], tints[bi].n);
    if (lod) (group.userData.lods = group.userData.lods || []).push(lod);
  }
  if (stones)
    for (const s of stones.values()) {
      yield;
      const mat = stoneMat(s.climate),
        lod = makeLODs(group, (d) => [stoneModel(s.name, s.v, d ? 1 : 0), mat], s.list, s.tint, { close: 1e-6, near: 260 });
      if (lod) (group.userData.lods = group.userData.lods || []).push(lod);
    }
  if (woods)
    for (const w of woods.values()) {
      if (!w.near.length && !w.far.length) continue;
      for (const d of [0, 1, 2])
        if (d < 2 || Q.treeClose) {
          yield;
          treeModel(w.forest, d);
        }
      instances(treeModel(w.forest, 0), treeMat(w.forest, 0), w.far, w.farTint);
      const lod = makeLOD(group, w.forest, w.near, w.nearTint);
      if (lod) (group.userData.lods = group.userData.lods || []).push(lod);
    }
  // a place's model, standing where it is (null: nothing to see)
  function* placeG(site, x, z) {
    const st = site.st;
    if (st.kind === 'town') {
      // the town itself, wall by wall, standing where it is
      const id = st.town || 'town',
        tw = towns.find((t) => t.id === id);
      if (!S.areas[id] || !R.mapOf(S, id) || !tw) return null;
      if (!MODELS.has(modelKey(townKey(id)))) {
        // seen for the first time: built a house at a time, then kept
        const made = yield* townG(R.mapOf(S, id), id, TOWN_TS);
        cachedModel(townKey(id), () => made);
        yield;
      }
      const g = interiorGroup(R.mapOf(S, id), S.areas[id], TOWN_TS, id);
      g.position.set(tw.x, tw.y, tw.z);
      g.userData.townGroup = id;
      return g;
    }
    if (!BUILD[st.kind]) return null; // a kind of place with no model yet is still on the map
    const built = BUILD[st.kind](S, st, {
        biome: land.biomes[land.biome[(site.y + MARGIN) * EW + site.x + MARGIN]],
        seed: S.seed ^ Math.imul(site.k + 1, 2654435761) ^ (land.cx * 977 + land.cy * 131),
      }),
      g = built.next ? yield* built : built; // (a ruin is built in steps)
    yield;
    g.position.set(x, T.height(x, z), z);
    if (st.kind !== 'beacon') g.rotation.y = st.ry !== undefined ? st.ry : (site.k % 7) * 0.9;
    g.traverse((o) => o.isMesh && !o.isInstancedMesh && !Object.hasOwn(o.geometry, 'dispose') && share(o.geometry)); // (not what is kept and drawn elsewhere)
    return g;
  }
  const far = [],
    kind = R.areaRec(S).kind,
    inTown = kind === 'town' || kind === 'house',
    me = timed && (inTown ? towns.find((t) => t.here) : { x: centre(S.player.x), z: centre(S.player.y) }), // where the player is
    off = (q) => (me ? Math.hypot(centre(q.x) - me.x, centre(q.y) - me.z) : 0);
  for (const site of land.sites.slice().sort((a, b) => off(a) - off(b))) {
    if (site.st.kind !== 'spring') yield;
    const st = site.st,
      x = centre(site.x),
      z = centre(site.y);
    if (st.kind === 'spring') {
      if (site.here) continue; // the springs of this region can change, and are drawn with the moving things
      const w = new THREE.Mesh(
        new THREE.CircleGeometry(4.6, 12).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x3f8fc0 }),
      );
      w.position.set(x, T.height(x, z) + 0.3, z);
      group.add(w);
      continue;
    }
    if (off(site) > LATER) {
      far.push(() => placeG(site, x, z));
      continue;
    }
    const g = yield* placeG(site, x, z);
    if (g) group.add(g);
  }
  yield;
  dressed(group);
  part('places');
  return { group, base, towns, far };
}
// The last touches to a finished group: cut faces, inner lines, what throws a shadow and what takes one.
function dressed(group) {
  withLines(facet(group));
  if (shadowsOn()) {
    const hills = [];
    group.traverse((o) => {
      if (!o.isMesh || o.material.transparent || o.material.isMeshBasicMaterial) return;
      const land = o.userData.farGround || o.userData.ground;
      if (o.userData.farGround && !Q.cascades) return;
      o.receiveShadow = !o.userData.unshaded;
      if (o.userData.turf || o.userData.noShade || o.userData.caster) return;
      if (land) return Q.cascades && hills.push(o);
      if (o.isInstancedMesh && o.userData.near) nearCaster(o);
      else if (!o.isInstancedMesh && !o.userData.flat) o.castShadow = true;
      else if (Q.cascades) farCaster(o); // the land's far trees and rocks: only into the widest box
    });
    for (const o of hills) o.parent.add(hillShade(o));
  }
  return group;
}
// Trees near the player in their full shape, the rest in their far one (plants.js). Called every frame; it does work
// only when the player has walked a little way. The land's group may be shifted (a border just crossed) or seen from
// the town's frame, so the player is put into the land's own coordinates first.
/* Models that are not drawn from far off (userData.seen, in metres): contours that have thinned to nothing (outline.js),
   and on Fallback small things. Looked over every few frames. */
let glance = 0;
const _at = new THREE.Vector3();
function seenOnly(px, pz) {
  if (glance++ % 8) return;
  for (const g of [staticGroup, dynGroup])
    if (g)
      g.traverse((o) => {
        const far = o.userData.seen;
        if (!far || o.userData.kept) return;
        const ball = o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere);
        _at.copy(ball.center).applyMatrix4(o.matrixWorld);
        o.visible = Math.hypot(_at.x - px, _at.z - pz) - ball.radius < far + 4;
      });
}
function treesNear(force) {
  const lods = (staticGroup && staticGroup.userData.lods) || [];
  if (!staticGroup) return;
  seenOnly(P.x, P.z);
  lookFrom(P.yaw, P.pitch, camera.fov, camera.aspect);
  const x = P.x - staticGroup.position.x,
    z = P.z - staticGroup.position.z;
  for (const rec of lods) updateLOD(rec, x, z, Q.treeNear, force);
  if (staticGroup.userData.grass) staticGroup.userData.grass.update(x, z, force);
  if (staticGroup.userData.scatter) staticGroup.userData.scatter.update(x, z, force);
}
const HP = new Map(); // creatures' health when last drawn, to see a hit land
const hashStr = (s) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};
const REEDS = { name: 'reeds', tree: { color: 0x6f8f48 } }; // round a spring, drawn as a clump of grass
// Everything that can change, for every area in view: outdoors that is the region and, if it stands here, the town.
// walking: called for a step taken, so that what is dear and new may come a few frames later.
function buildDynamic(walking) {
  // indoors the shadows out in the street are drawn once and kept, not made again each frame
  renderer.shadowMap.autoUpdate = !R.underRoof(V.S);
  hallView = '?';
  renderer.shadowMap.needsUpdate = true;
  sheetOf = { area: null };
  clearActors();
  dispose(dynGroup);
  dynGroup = new THREE.Group();
  scene.add(dynGroup);
  rooms = [];
  if (R.isLevel(V.S))
    drawArea(V.S.area, 'vault'); // any level below or above the world
  else {
    const rec = R.outdoorRec(V.S);
    drawArea(rec.id, 'region');
    drawHome();
    if (V.townAt && V.townId && V.S.areas[V.townId]) drawArea(V.townId, 'town');
    if (V.townAt && V.townId) drawHouses(walking); // inside a building, and the rooms seen through the open doors near you (C7)
    // the creatures of the regions round about, near the borders (built ahead by the rules; never built here)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nid = R.regionId(V.S, R.wrap(rec.cx + dx, V.S.world.cols), R.wrap(rec.cy + dy, V.S.world.rows));
        if (nid !== rec.id && V.S.areas[nid] && V.S.areas[nid].map !== undefined && R.mapOf(V.S, nid))
          drawArea(nid, 'region', { x: dx * 2 * HALF, z: dy * 2 * HALF });
      }
  }
  if (!R.isLevel(V.S)) {
    const T = V.base && V.terrain === V.base ? V.base : null;
    const ground = (x, z) =>
      Math.max(
        V.terrain.height(x, z),
        T && T.waterAt ? T.waterAt(x, z) - 0.5 : -Infinity,
        T && T.deck ? T.deck(x, z) : -Infinity,
      );
    drawMate(dynGroup, ground);
    drawFollowing(dynGroup, ground); // the mule, what it pulls, and those at home
  }
  flattenGrass();
  facet(dynGroup);
  settleActors(dynGroup);
}
// Your home and any place you have lived in, wherever they stand in sight: in this region or the next (commission 13).
function drawHome() {
  if (!V.base) return;
  for (const at of homesAt(V.S)) {
    const y = V.base.height(at.x, at.z),
      c = Math.cos(at.ry),
      s = Math.sin(at.ry),
      lift = (x, z) => V.base.height(at.x + x * c + z * s, at.z - x * s + z * c) - y;
    for (const g of [homeGroup(V.S, at, lift), at.lived ? homeLight(at.h, lift) : null]) {
      if (!g) continue;
      g.position.set(at.x - FR.x, y - FR.y, at.z - FR.z);
      g.rotation.y = at.ry;
      dynGroup.add(g);
    }
  }
}
// nb: for a neighbouring region, its offset in metres; only its creatures near the border are drawn, so that they are
// already there, and walking, when the border is crossed.
/* The rooms of the buildings about the traveller (C7, rooms.js): the one they are in, and any whose door is near enough
   to see in at, each with its things, standing where the building is. */
function drawHouses(walking) {
  const S = V.S,
    here = R.areaRec(S),
    inHouse = here.kind === 'house',
    list = [];
  V.fires = [];
  const base = R.houseBase(S.area); // (whichever floor of it one is on)
  if (inHouse) {
    const here = R.houseOf(S, S.area),
      L = here && here.floors ? here.floors[0] : here,
      o = L && houseOrigin(L),
      hh = (R.W * HOUSE_TS) / 2;
    list.push({ id: base, L });
    // where a fire burns in this house: the room's light comes from there (run.js)
    for (const F of L ? Object.values(L.floors || { 0: L }) : [])
      for (const t of (!F.empty && F.things) || []) {
        const h = { hearth: 0.75, forge: 1.2, stove: 0.6, candlestand: 1.6, altar: 1.5 }[t.k];
        if (h)
          V.fires.push({
            x: (t.x + 0.5 + (t.px || 0)) * HOUSE_TS - hh + V.townAt.x + o.x - FR.x + Math.sin(t.ry || 0) * 0.55,
            y: h + V.townAt.y + 0.08 + BOARDS - FR.y + (F.y || 0),
            z: (t.y + 0.5 + (t.pz || 0)) * HOUSE_TS - hh + V.townAt.z + o.z - FR.z + Math.cos(t.ry || 0) * 0.55,
          });
      }
  }
  if (R.interiorsOn(S, V.townId)) {
    const tsz = TOWN_TS,
      th = (R.W * tsz) / 2;
    for (const b of R.buildingsOf(S, V.townId)) {
      if (inHouse && b.id === base) continue;
      // whoever is up on the roof of a great building is seen from everywhere
      if (b.great && !inHouse) drawRoof(b);
      const dx = (b.door.x + 0.5) * tsz - th + V.townAt.x - FR.x - P.x,
        dz = (b.door.y + 0.5) * tsz - th + V.townAt.z - FR.z - P.z;
      if (dx * dx + dz * dz < (inHouse ? 14 * 14 : 22 * 22)) list.push({ id: b.id, L: R.houseLayout(S, V.townId, b) });
    }
  }
  for (const { id, L } of list.slice(0, 4)) {
    if (!L) continue;
    // a room not seen yet, come upon in walking: made ready over the next frames (openRoom)
    if (walking && id !== base && !S.areas[id] && !houseReady(S, id, L)) rooms.push([id, L]);
    else putRoom(id, L, inHouse);
  }
  if (inHouse) for (const c of dynGroup.children) if (c.userData.things === base) c.renderOrder = -6;
}
// the rooms come upon in walking: made ready out of sight, a few milliseconds each frame, and put in their houses when done
let rooms = [],
  making = null; // { id, gen }
function openRoom() {
  if (!rooms.length) return;
  const n = Math.max(0, making ? rooms.findIndex((r) => r[0] === making.id) : 0), // (what was begun is finished first)
    [id, L] = rooms[n],
    inHouse = R.areaRec(V.S).kind === 'house';
  if (!making || making.id !== id)
    making = {
      id,
      gen: (function* () {
        yield* houseG(V.S, id, L);
        if (!inHouse && !Q.lite) yield* thingsG(...roomThings(id, L));
      })(),
    };
  const t0 = performance.now();
  while (performance.now() - t0 < 3)
    if (making.gen.next().done) {
      const had = dynGroup.children.length;
      rooms.splice(n, 1);
      making = null;
      putRoom(id, L, inHouse);
      for (const g of dynGroup.children.slice(had)) facet(g);
      return;
    }
}
function putRoom(id, L, inHouse) {
  const S = V.S,
    o = houseOrigin(L),
    g = houseGroup(S, id, L);
  g.position.set(V.townAt.x + o.x - FR.x, V.townAt.y + 0.08 - FR.y, V.townAt.z + o.z - FR.z);
  if (g.parent) g.parent.remove(g);
  dynGroup.add(g);
  // the room you are in is drawn first, its furniture before its walls: what they hide need not be coloured
  const mine = id === R.houseBase(S.area);
  g.renderOrder = mine ? -5 : 0;
  if ((inHouse || Q.lite) && !mine) return; // from across a street you see the room, not the cups on its table
  // every floor of it that can be seen from here: on the roof that is the roof, in the rooms all of them, from the street the lowest
  const here = mine && R.houseOf(S, S.area);
  for (const F of Object.values(L.floors || { 0: L })) {
    if (!mine && F.n) continue;
    if (mine && here.sky ? !F.sky : F.sky && !here.out) continue;
    drawFloor(R.sheetId(id, F.n), F);
  }
}
function drawFloor(id, L) {
  if (V.S.areas[id]) return drawArea(id, 'house', null, L);
  const tg = L.things.length && thingsGroup(...roomThings(id, L));
  if (tg) dynGroup.add(tg);
  if (L.n) drawPeople(dynGroup, id, HOUSE_TS, floorPoint(L), blob, climateOf(R.biomeOf(V.S)), 6, P);
}
// the roof of a great building as it is seen from the town
function drawRoof(b) {
  if (Q.lite) return;
  for (const F of Object.values(R.floorsOf(V.S, V.townId, b))) if (F.sky) drawFloor(R.sheetId(b.id, F.n), F);
}
// a tile of a floor (and an offset in metres) as a point in the frame the player is in
const floorPoint = (L) => {
  const o = houseOrigin(L),
    hh = (R.W * HOUSE_TS) / 2;
  return (k, dx, dz) => {
    const x = ((k % R.W) + 0.5) * HOUSE_TS - hh + (dx || 0),
      z = (Math.floor(k / R.W) + 0.5) * HOUSE_TS - hh + (dz || 0);
    return [x + V.townAt.x + o.x - FR.x, V.townAt.y + 0.08 + BOARDS + floorUnder(L, x, z) - FR.y, z + V.townAt.z + o.z - FR.z];
  };
};
// a house not walked into: its things straight from its layout, less any taken before
function roomThings(id, L) {
  const S = V.S,
    at = floorPoint(L),
    gone = new Set((S.taken && S.taken[id]) || []);
  return [
    S,
    id,
    HOUSE_TS,
    (t) => at(t.y * R.W + t.x, t.px * HOUSE_TS, t.pz * HOUSE_TS),
    [FR.x, FR.y, FR.z].join(),
    L.things.filter((t) => !gone.has(t.id)),
  ];
}
/* The grass lies flat about whatever must be seen (commission 15, land/turf.js): prints, bad ground, what has been let fall, and
   the creatures themselves. */
const flat = [];
function flattenGrass() {
  const off = staticGroup ? staticGroup.position : { x: 0, z: 0 },
    M = new THREE.Matrix4();
  dynGroup.traverse((o) => {
    if (o.name === 'prints')
      for (let i = 0; i < o.count; i++) o.getMatrixAt(i, M), flat.push([M.elements[12], M.elements[14], 0.5]);
    else if (/^peril:(sand|rock|scorched)/.test(o.name)) flat.push([o.position.x, o.position.z, TS * 0.4]);
  });
  tread(flat.map(([x, z, r]) => [x - off.x, z - off.z, r]));
  flat.length = 0;
}
function drawArea(id, kind, nb, L) {
  const map = R.mapOf(V.S, id),
    current = id === V.S.area,
    indoor = kind !== 'region',
    ts = kind === 'town' ? TOWN_TS : kind === 'house' ? HOUSE_TS : kind === 'vault' ? G.ts : TS,
    half = (R.W * ts) / 2,
    off = indoor ? ts / 28 : 1;
  // a tile of this area, plus an offset in metres, as a point in the frame the player is in
  const at =
    kind === 'house'
      ? floorPoint(L)
      : (k, dx, dz) => {
          let x = ((k % R.W) + 0.5) * ts - half + (dx || 0) + (nb ? nb.x : 0),
            z = (Math.floor(k / R.W) + 0.5) * ts - half + (dz || 0) + (nb ? nb.z : 0),
            y = 0;
          if (kind === 'town') {
            x += V.townAt.x;
            z += V.townAt.z;
            y = V.townAt.y + 0.08;
          } else if (kind === 'region') y = Math.max(V.base.height(x, z), V.base.deck ? V.base.deck(x, z) : -Infinity);
          return [x - FR.x, y - FR.y, z - FR.z];
        };
  const ground = (x, z) => V.terrain.height(x, z);
  // where a creature's feet are: on the ground, on a bridge, on ice, or wading (as you do: run.js)
  const land = V.base && V.terrain === V.base ? V.base : {},
    wade = R.biomeOf(V.S).river.wet ? 0.5 : 0.03,
    footing = indoor
      ? kind === 'house'
        ? (x, z) => ground(x, z) - floorUnder(sheetHere(), x, z) + 0.08 + BOARDS + floorUnder(L, x, z)
        : ground
      : (x, z) =>
          Math.max(ground(x, z), land.waterAt ? land.waterAt(x, z) - wade : -Infinity, land.deck ? land.deck(x, z) : -Infinity);
  if (!indoor && !nb)
    for (const k in map.sites) {
      const st = map.sites[k];
      if (st.kind !== 'spring') continue;
      const [x, y, z] = at(+k),
        w = water(4.6, st.known && st.foul);
      w.position.set(x, y + 0.3, z);
      dynGroup.add(w);
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + (+k % 5),
          d = 5.5 + (i % 3) * 1.6,
          rx = x + Math.cos(a) * d,
          rz = z + Math.sin(a) * d,
          c = new THREE.Mesh(treeModel(REEDS, 2), treeMat(REEDS, 2, true));
        c.scale.set(1.3, 2.2 + (i % 3) * 0.6, 1.3);
        c.position.set(rx, ground(rx, rz) - 0.2, rz);
        dynGroup.add(c);
      }
    }
  if (indoor)
    for (const k in map.sites) {
      const st = map.sites[k],
        [x, y, z] = at(+k);
      if (st.kind === 'folk') continue; // the people of the town are drawn where their day has them
      const g = interiorSite(st, ts, kind === 'town', +k);
      g.position.set(x, y, z);
      if (st.kind === 'elder' || st.kind === 'inn' || st.kind === 'shop') g.rotation.y = Math.atan2(P.x - x, P.z - z);
      else if (kind !== 'town' && ['exit', 'stairsUp', 'throne', 'stone', 'grave'].includes(st.kind))
        g.rotation.y = facing(map, +k);
      dynGroup.add(g);
      let who = null; // the person's figure, within the group of their place
      g.traverse((o) => (who = who || (o.userData.actor ? o : null)));
      if (who) track(g, who, { key: 'site:' + id + ':' + k });
    }
  // the people of the town, in its streets and in its rooms (C11)
  if (kind === 'town' || kind === 'house') {
    let cap = 6;
    if (kind === 'town') {
      cap = 3;
      for (const k in map.sites) if (map.sites[k].kind === 'folk' || R.byId(R.C.townLife.services, map.sites[k].kind)) cap++;
      if (living()) cap = Q.outline ? 24 : 12; // (far ones are drawn from few triangles)
    }
    if (L && L.great) cap = 12;
    drawPeople(dynGroup, id, ts, at, blob, climateOf(R.biomeOf(V.S)), cap, P);
    // and who is about besides (C16): the market, the guests of the inn
    const own = bodyOf(kind === 'town' ? id : R.areaRec(V.S).town);
    if (living()) {
      const cg = crowdGroup(id, at, ts, own, climateOf(R.biomeOf(V.S)), [FR.x, FR.y, FR.z, V.shift ? V.shift.x + ',' + V.shift.z : ''].join(), P); // prettier-ignore
      if (cg) dynGroup.add(cg);
      if (kind === 'town') drawYard(dynGroup, id, at, ts, P);
    }
    // (their stalls and tables on every level of graphics: one walks round them on all of them)
    const sg = kind === 'town' && stallsIn(id, at, ts, own && own.palette);
    if (sg) dynGroup.add(sg);
    const ft = kind === 'town' && !nb && feastThings(id, at, ts, own); // a feast in the square
    if (ft) dynGroup.add(ft);
    const feast = kind === 'town' && !nb && feastOf(V.S, id);
    if (feast) dynGroup.add(feast); // the house whose day it is
    const ice = kind === 'town' && !nb && skaters(V.S, id, bodyOf(id));
    if (ice) dynGroup.add(ice); // and the gardeners of the one frozen town
  }
  // the stones their signs are cut in (C11)
  if (!nb) {
    const sg = stonesGroup(V.S, id, at, [FR.x, FR.y, FR.z, V.shift ? V.shift.x + ',' + V.shift.z : ''].join(), ts);
    if (sg) dynGroup.add(sg);
  }
  const camp = !nb && V.S.camp && V.S.camp.area === id ? V.S.camp.i : null;
  // the things of the place (C7): furniture, cups, bones..., and things put down again where they were left
  if (!nb) {
    const tg = thingsGroup(
      V.S,
      id,
      ts,
      (t) => at(t.y * R.W + t.x, t.px * ts, t.pz * ts),
      [FR.x, FR.y, FR.z, V.shift ? V.shift.x + ',' + V.shift.z : ''].join(), // where the frame stands: built in it
    );
    if (tg) dynGroup.add(tg);
  }
  for (const k in nb ? {} : map.depots) {
    if (+k === camp) continue;
    const d = map.depots[k];
    if (d.items.length && d.items.every((i) => i.thing) && !(d.water > 0) && !(d.fuel > 0)) continue; // drawn as themselves
    const relic = d.items.some((i) => i.base === 'relic'),
      [x, y, z] = at(+k, 3.5 * off, 2.5 * off);
    if (!indoor) flat.push([x, z, 1.4]);
    if (relic) {
      dynGroup.add(box(1.2, 1, 1.2, std(0x77716a), x, y + 0.5, z));
      const r = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), glow(0xffd27a, 1));
      r.position.set(x, y + 1.45, z);
      dynGroup.add(r);
    } else dynGroup.add(box(1.2, 1, 1.2, std(0x8a5a2b), x, y + 0.5, z));
  }
  if (!nb && !indoor) {
    const pm = printsMesh(V.S, at, ground); // where the beasts have gone (C12)
    if (pm) dynGroup.add(pm);
    const pr = perilsMesh(V.S, at, (x, z) => Math.max(footing(x, z), land.waterAt ? land.waterAt(x, z) : -Infinity), roadPlace); // bad ground, fire and smoke, and who has come up to you (C12)
    if (pr) dynGroup.add(pr);
    const w = whoIsHere(V.S);
    if (w) {
      const g = person(w.cloth, w.hat, w.seed);
      g.position.set(w.x, (V.meetY = footing(w.x, w.z)), w.z);
      g.rotation.y = Math.atan2(P.x - w.x, P.z - w.z);
      dynGroup.add(g);
    }
  }
  for (const c of kind === 'region' ? R.livingIn(V.S, id) : map.creatures) {
    const fighting = current && V.S.combat && V.S.combat.cid === c.id;
    if (c.bound && !fighting) continue;
    if (nb) {
      // a neighbour's creature: only those near enough to see
      const [cx, , cz] = at(c.y * R.W + c.x);
      if (Math.hypot(cx - P.x, cz - P.z) > 360) continue;
    }
    const sp = R.spOf(V.S, c),
      g = new THREE.Group(),
      col = sp.rare === 'gilded' ? 0xd9a520 : sp.rare === 'docile' ? 0x7fae7a : R.biomeOf(V.S).creatureTint,
      k = (sp.rare === 'elder' ? 1.45 : 1) * (0.9 + c.tier * 0.12),
      form = R.formFor(V.S, c),
      man = form === 'person' && !feline(), // people are drawn as people; a cat's foes stay what they are
      wild = kind === 'region' || (fighting && V.S.combat.enc) ? looksOf(V.S, id, c) : null, // how it feels and stands (C12), if it lives that way
      place = fighting ? meetingPlace(V.S) : null,
      // its eyes tell its mood, or its temper, at a glance: red hunts you, orange guards its ground, yellow keeps to itself
      eye = new THREE.MeshBasicMaterial({
        color: wild
          ? wild.eye
          : sp.rare === 'docile'
            ? 0x9fe39f
            : sp.temper === 'hunter'
              ? 0xff3b2f
              : sp.temper === 'skittish'
                ? 0xffe06a
                : 0xff9a2a,
        fog: false,
      });
    g.add(man ? foeActor(V.S, c) : creatureActor(sp.form, col, eye.color.getHex(), sp.rare, hashStr(sp.name || sp.form), sp.cut));
    g.add(blob(SHADE[man ? form : sp.form] || 1));
    g.scale.setScalar(man ? SIZE.person * (R.sortOf(V.S, c) === 'leader' ? 1.08 : 1) : k * (SIZE[sp.form] || 1.1));
    let x, y, z;
    if (fighting) {
      const far = place ? place.d : indoor ? 3 : 7.5,
        to = P.yaw + (place ? place.side : 0);
      x = P.x - Math.sin(to) * far;
      z = P.z - Math.cos(to) * far;
      if (!place) P.pitch = 0; // in a meeting the eye goes to it (ui.js aimAt)
      y = footing(x, z);
      g.rotation.y = P.yaw;
    } else {
      [x, y, z] = at(c.y * R.W + c.x, -4 * off, -5 * off);
      g.rotation.y = Math.atan2(P.x - x, P.z - z);
    }
    // stand on the lowest ground under the body, so nothing hovers on a slope
    if (!indoor)
      for (const [ox, oz] of [
        [1.2, 0],
        [-1.2, 0],
        [0, 1.2],
        [0, -1.2],
      ])
        y = Math.min(y, footing(x + ox, z + oz));
    const long = !man && LONG.includes(sp.form); // a long body lies along the slope instead (actors.js)
    if (long && !indoor) y = footing(x, z);
    g.position.set(x, y, z);
    if (!indoor) flat.push([x, z, 2.2]);
    if (place) (V.meetY = y), (V.meetD = place.d), (V.meetH = HIGH[man ? form : sp.form] || 1.4); // for the eye (ui.js aimAt)
    dynGroup.add(g);
    // walks from where it was drawn; in a fight it lunges, and flinches when hurt
    const hurt = HP.has(c.id) && c.hp < HP.get(c.id);
    HP.set(c.id, c.hp);
    track(g, g.children[0], {
      key: 'c:' + c.id,
      speed: 4.5,
      fight: fighting && !place,
      stance: wild && wild.stance,
      leap: place && place.leap,
      reach: place ? place.d : 0,
      watch: !!place,
      within: place ? 9 : 0,
      hurt,
      roam: wild ? wild.roam : indoor ? 0.8 : 7,
      // outdoors its feet keep to the ground as it goes (the lowest point under its body, as when it stands)
      ground: indoor
        ? null
        : long
          ? footing
          : (gx, gz) => Math.min(footing(gx + 1.2, gz), footing(gx - 1.2, gz), footing(gx, gz + 1.2), footing(gx, gz - 1.2)),
      lies: long && !indoor,
    });
    // those that run with it stand a little way behind (C12); Fallback leaves them to the words
    for (let k = 1; wild && Q.label !== 'Fallback' && k < (c.n || 1); k++) {
      const m = new THREE.Group(),
        a = c.id * 2.1 + k * 2.4,
        by = place ? matePlace(V.S, k, place.d) : null,
        mx = by ? P.x - Math.sin(P.yaw + by.a) * by.r : x + Math.cos(a) * 4.5,
        mz = by ? P.z - Math.cos(P.yaw + by.a) * by.r : z + Math.sin(a) * 4.5;
      if (place && !by) continue; // it has had enough
      const mate = wild.mate(k);
      m.add(creatureActor(sp.form, col, eye.color.getHex(), sp.rare, hashStr(sp.name || sp.form), sp.cut));
      m.add(blob((SHADE[sp.form] || 1) * 0.95));
      m.scale.setScalar(g.scale.x * mate.size);
      m.position.set(mx, footing(mx, mz), mz);
      m.rotation.y = place ? Math.atan2(P.x - mx, P.z - mz) : g.rotation.y;
      dynGroup.add(m);
      track(m, m.children[0], {
        key: 'c:' + c.id + ':' + k,
        speed: 4.5,
        stance: mate.stance,
        watch: !!place,
        within: place ? 9 : 0,
        roam: mate.roam,
        ground: footing,
        lies: true,
      });
    }
  }
  if (camp !== null && feline()) {
    // Super Feline Mode (C9): a cat bed where the tent stood, a warm laptop and the fire (a sunbeam, they say)
    const [x, y, z] = at(camp, 5, 3),
      bed = catBed(),
      // and a cat already asleep in it, as there always is in any bed you want
      cat = new THREE.Mesh(curledCat(FURS[(V.S.seed + camp) % FURS.length]), kitMat());
    bed.position.set(x, y, z);
    cat.position.set(x + 0.2, y + 1.12, z - 0.2);
    cat.scale.setScalar(3);
    cat.rotation.y = 2.2;
    dynGroup.add(bed, cat);
    const f = fire(1);
    f.position.set(x - 3.5, ground(x - 3.5, z + 3) + 0.05, z + 3);
    dynGroup.add(f);
  } else if (camp !== null) {
    // your camp: the tent of cloth, and a fire before it that lights up the night
    const [x, y, z] = at(camp, 5, 3),
      f = fire(1),
      sm = pillar('smoke', 150, 2.6, 0xf2f0ea);
    f.position.set(x - 3.5, ground(x - 3.5, z + 3) + 0.05, z + 3);
    dynGroup.add(tentModel(0xd9a24a, 1.45).translateX(x).translateY(y).translateZ(z), f);
    sm.position.set(x - 3.5, y + 2, z + 3);
    dynGroup.add(sm);
  }
}
function resize() {
  const w = window.innerWidth,
    h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

const landGroups = () => [staticGroup, dynGroup];
export {
  landGroups,
  indoorView,
  renderer,
  scene,
  camera,
  hemi,
  sun,
  lamp,
  staticGroup,
  dynGroup,
  std,
  glow,
  box,
  dispose,
  BUILD,
  buildStatic,
  buildStaticSoon,
  stepBuild,
  buildDynamic,
  applyFrame,
  resize,
  treesNear,
  shadowsOn,
};
