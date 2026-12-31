/* Run control: saving, starting, acting, and the per-frame loop. */
import * as THREE from 'three';
import { veerNow } from './perils.js';
import {
  $,
  CODEX,
  EYE,
  FR,
  G,
  HALF,
  KEY,
  OLD_KEYS,
  P,
  R,
  TOWN_TS,
  TS,
  V,
  VIEW,
  clamp,
  lerp,
  smooth,
  tileX,
  toTile,
} from './ctx.js';
import {
  indoorView,
  applyFrame,
  buildDynamic,
  buildStatic,
  buildStaticSoon,
  camera,
  hemi,
  landGroups,
  lamp,
  renderer,
  scene,
  staticGroup,
  stepBuild,
  sun,
  treesNear,
} from './scene.js';
import { forgetWorld } from './stores.js';
import { keepPage } from './page.js';
import { closeModal, lock, openCreate, render, showEnd } from './ui.js';
import { Q, SET } from './quality.js';
import { aimSun } from './shadows.js';
import { farLights } from './farland.js';
import { cloudShade } from './clouds.js';
import { lampsNow, noLamps } from './lamps.js';
import { setAir } from './air.js';
import { perfBuild, perfFrame, perfSave, perfWork } from './perf.js';
import { hideSky, kindOf, skyBand, updateSky } from './sky.js';
import { guard } from './oops.js';
import { lightIndoors, lightOutdoors, lightRoom } from './light.js';
import { dayInside } from './folk/halls/light.js';
import { turnAll } from './folk/halls/turning.js';
import { inMark, turnLand } from './folk/marks/index.js';
import { WIND } from './kit.js';
import { setClocks, setNight } from './buildings.js';
import { setBeat } from './folk/beat.js';
import { glide } from './folk/skate.js';
import { mateFrame } from './company.js';
import { followFrame } from './following.js';
import { homesAt, inWall } from './homestead.js';
import { forgetCrowds, moveCrowds } from './crowd.js';
import { animateActors, forgetActors, shiftActors } from './actors.js';
import { updateSound } from './sound.js';
import { catFrame } from './catpov.js';
import { updateFx } from './fx.js';
import { moteFrame } from './motes.js';
import { flickerPools } from './pools.js';
import { updateLevels } from './levels.js';
import { setWaterSky } from './water.js';
import { landWeather } from './land/weather.js';
import { setSoilSky } from './land/soil.js';
import { warmSurfaces } from './paint.js';
import { draw as drawFrame, setQuiet } from './post.js';
import { updateLook } from './mood.js';
import { benchAfter, benchBefore } from './benchmark.js';
import { CEL, fogBandsOn, setBands, setCel } from './cel.js';
import { setOutline } from './outline.js';

/* ---------- codex: what you have learned across every run ---------- */
let codex = {};
try {
  codex = JSON.parse(localStorage.getItem(CODEX) || '{}') || {};
} catch (e) {
  codex = {};
}
R.on('learned', (s, d) => {
  if (V.bench) return;
  if (d.axis === 'god') return;
  codex[d.axis + ':' + d.id] = 1;
  try {
    localStorage.setItem(CODEX, JSON.stringify(codex));
  } catch (e) {}
});
const codexTotal = R.AXES.reduce((n, a) => n + R.C.civ[a].length, 0);
/* ---------- run control ---------- */
function save() {
  if (V.bench) return; // the benchmark's worlds are nobody's run (benchmark.js)
  try {
    // a world that has ended well is kept while you may still go on living in it (commission 13)
    if (!V.S || (V.S.over && (V.S.over.won ? !R.canStay(V.S) : R.livesLeft(V.S) <= 0))) localStorage.removeItem(KEY);
    else {
      const text = R.serialize(V.S);
      perfSave(text.length);
      localStorage.setItem(KEY, text);
    }
  } catch (e) {
    /* storage is optional */
  }
}
function load() {
  for (const k of [KEY].concat(OLD_KEYS)) {
    let t = null;
    try {
      t = localStorage.getItem(k);
    } catch (e) {}
    if (!t) continue;
    const res = R.deserialize(t);
    if (res.state) return res.state;
  }
  return null;
}
function placePlayer() {
  const indoor = R.indoors(V.S);
  P.x = tileX(V.S.player.x) + (indoor ? 0 : 6);
  P.z = tileX(V.S.player.y) + (indoor ? 0 : 7);
  P.y = V.terrain.height(P.x, P.z) + EYE;
  P.pitch = 0;
  P.walked = 0;
  // face somewhere useful: indoors, the open direction with the most floor ahead; outdoors, toward the town
  if (indoor) {
    // face the longest open view, but never back toward the door or stair you just came through
    let best = 0,
      bestRun = -1;
    [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ].forEach(([dx, dy], i) => {
      const st = V.S.sites[(V.S.player.y + dy) * R.W + V.S.player.x + dx];
      if (st && (st.kind === 'exit' || st.kind === 'stairsUp')) return;
      let run = 0;
      while (run < 12 && R.passable(V.S, V.S.player.x + dx * (run + 1), V.S.player.y + dy * (run + 1))) run++;
      if (run > bestRun) {
        bestRun = run;
        best = i;
      }
    });
    P.yaw = [0, -Math.PI / 2, Math.PI, Math.PI / 2][best];
  } else {
    // face the town, wherever in the world it stands
    const t = R.localPos(V.S, R.townArea(V.S), V.S.town.x, V.S.town.y);
    P.yaw = Math.atan2(-(tileX(t.x) - P.x), -(tileX(t.y) - P.z));
  }
  shown.t = V.S.time;
  shown.area = V.S.area;
  shown.land = landKey();
  shown.home = homeKey();
}
// What has to be built to show where the player is: a level of the locked place, or a region (with its town).
let FAR = 0;
// how far the camera sees (FAR: as far as ever)
function seeTo(d) {
  FAR = Q.farland ? 7600 : 3000;
  d = d || FAR;
  if (Math.abs(camera.far - d) < 0.5) return;
  camera.far = d;
  camera.updateProjectionMatrix();
}
const landKey = () => (R.isLevel(V.S) ? V.S.area : R.outdoorRec(V.S).id),
  homeKey = () =>
    R.placesOf(V.S)
      .map((h) => h.id + (h.near || []).length)
      .sort()
      .join();
function enter(state) {
  if (!V.bench) keepPage(V.S); // the page of the world you are leaving (commission 13)
  V.S = state;
  forgetActors();
  forgetCrowds();
  forgetWorld(); // (commission 16) nothing made for the world before is kept
  warmSurfaces();
  buildStatic();
  buildDynamic();
  placePlayer();
  lock(false);
  closeModal();
  render.stamp = '';
  render();
  save();
}
const randomSeed = () => 10000 + Math.floor(Math.random() * 90000),
  start = (seed, set) => {
    const s = R.newGame(seed, {}, set);
    if (set && set.feline) R.setTheme(s, 'feline'); // commission 9: chosen on the new world screen
    enter(s);
    openCreate(false);
  };
// After anything that might move the player into another area, rebuild the scene for where they are now.
function sync() {
  if (shown.area !== V.S.area && R.houseBase(shown.area || '') === R.houseBase(V.S.area)) shown.area = V.S.area; // up or down a stair: nothing moves but the floor underfoot (commission 17)
  if (shown.area !== V.S.area) {
    if (shown.land !== landKey()) buildStatic();
    else applyFrame(); // in or out of the town: the same scene, seen from the other origin
    placePlayer();
  } else if (shown.home !== homeKey()) {
    // a home has been made: its ground is levelled and cleared (commission 13)
    shown.home = homeKey();
    buildStatic();
  }
}
// A button moved you to another tile of the same place (backing away from a creature): just inside it, from where you were.
function stepAside() {
  const near = (v, t) => clamp(v, tileX(t) - G.ts / 2 + 3, tileX(t) + G.ts / 2 - 3);
  P.x = near(P.x, V.S.player.x);
  P.z = near(P.z, V.S.player.y);
}
function act(fn) {
  if (!V.S || V.S.over) return;
  const at = [V.S.area, V.S.player.x, V.S.player.y];
  guard('that action', fn);
  if (V.S.area === at[0] && (V.S.player.x !== at[1] || V.S.player.y !== at[2])) stepAside();
  guard('moving to the new place', () => sync());
  guard('drawing what is here', () => buildDynamic());
  guard('the panel', () => render());
  save();
  if (V.S.over) showEnd();
}

/* ---------- per-frame ---------- */
const input = { fx: 0, fy: 0, keys: {} },
  shown = { t: 0, far: 600 },
  skyC = new THREE.Color(),
  dayC = new THREE.Color(),
  mixC = new THREE.Color(),
  duskC = new THREE.Color(0xd99a6c),
  nightC = new THREE.Color(0x121827),
  stormC = new THREE.Color(0x8d8f8c),
  sunDir = new THREE.Vector3();
// does the town you are in keep a beat (the Afronauts: folk/beat.js)? Asked every frame, so kept by town
let beatOf = { key: '' };
function townBeat() {
  const S = V.S,
    key = S.seed + S.area + JSON.stringify(S.off) + JSON.stringify(S.gen || 0);
  if (beatOf.key !== key) beatOf = { key, yes: R.folkAt(S, R.curTown(S)).parts.habits === 'afronauts' };
  return beatOf.yes;
}
const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(dt, now) {
  if (V.bench || !V.S || V.S.over || !$('modal').hidden) return;
  const k = input.keys;
  let fx = input.fx,
    fy = input.fy;
  if (V.S.combat || V.S.moment || V.pose) {
    fx = fy = 0;
    input.keys.w = input.keys.s = input.keys.a = input.keys.d = input.keys.arrowup = input.keys.arrowdown = false;
  }
  if (k.w || k.arrowup) fy += 1;
  if (k.s || k.arrowdown) fy -= 1;
  if (k.d) fx += 1;
  if (k.a) fx -= 1;
  if (k.arrowleft || k.q) P.yaw += 1.9 * dt;
  if (k.arrowright || k.e) P.yaw -= 1.9 * dt;
  let mag = Math.hypot(fx, fy);
  if (mag < 0.05) return;
  P.yaw += veerNow(V.S) * dt * Math.min(1, mag); // with nothing to see one walks in a curve (C12)
  if (mag > 1) {
    fx /= mag;
    fy /= mag;
    mag = 1;
  }
  const sn = Math.sin(P.yaw),
    cs = Math.cos(P.yaw),
    dx = -sn * fy + cs * fx,
    dz = -cs * fy - sn * fx,
    mc = R.moveCost(V.S, V.S.player.x, V.S.player.y),
    indoor = R.indoors(V.S),
    sp = VIEW.speed * (indoor ? 0.65 : clamp(mc.base / mc.mins, 0.3, 1.15));
  // outdoors you can walk off the edge of a region, into its neighbour
  const inTown = R.areaRec(V.S).kind === 'town',
    open = R.inOverworld(V.S) || inTown,
    lim = open ? G.half + 1 : G.half - 1,
    tileOf = open ? (x) => Math.floor((x + G.half) / G.ts) : toTile;
  let nx = clamp(P.x + dx * sp * dt, -lim, lim),
    nz = clamp(P.z + dz * sp * dt, -lim, lim);
  // Never wedged (C9, after Andrew was stuck in a town after a nap): standing on a tile no one can stand on, or more
  // than a tile from where the rules have you, means the view and the rules have drifted apart. Step back to the
  // middle of your own tile, and say so in the console, so the cause can be found.
  if (indoor) {
    const tx0 = toTile(P.x),
      tz0 = toTile(P.z),
      standable = R.passable(V.S, tx0, tz0) || R.doorAt(V.S, tx0, tz0),
      far = Math.abs(tx0 - V.S.player.x) > 1 || Math.abs(tz0 - V.S.player.y) > 1;
    if (!standable || far) {
      if (!standable) R.outOfWalls(V.S); // (the rules have you in a wall too: god mode was put off in one)
      console.warn('unwedged: view at tile', tx0, tz0, 'rules at', V.S.player.x, V.S.player.y, 'in', V.S.area);
      P.x = tileX(V.S.player.x);
      P.z = tileX(V.S.player.y);
      V.blockedUntil = 0;
      return;
    }
  }
  // walls: keep a little distance from them, and slide along them instead of stopping dead
  const inHouse = R.areaRec(V.S).kind === 'house',
    pad = inHouse ? 0.35 : indoor ? 0.6 : 0,
    // a building's door (C7) is a wall to everything but the traveller walking through it
    open1 = (tx, tz) => (inHouse && R.canStep(V.S, tx, tz)) || (!inHouse && R.passable(V.S, tx, tz)) || R.doorAt(V.S, tx, tz),
    blocked = (x, z) =>
      inHouse
        ? !open1(toTile(x + Math.sign(x - P.x) * pad), toTile(P.z)) ||
          !open1(toTile(P.x), toTile(z + Math.sign(z - P.z) * pad)) ||
          !open1(toTile(x), toTile(z))
        : !open1(toTile(x + Math.sign(x - P.x) * pad), toTile(z)) || !open1(toTile(x), toTile(z + Math.sign(z - P.z) * pad));
  if (indoor && blocked(nx, nz)) {
    if (!blocked(nx, P.z)) nz = P.z;
    else if (!blocked(P.x, nz)) nx = P.x;
    else return;
  }
  // the town from outside: you walk straight in wherever its edge is open; its walls and the houses on its edge are solid
  let enterAt = null;
  const townTile = (x, z) => {
    if (indoor || !V.townAt || !V.townId || !V.S.areas[V.townId]) return null;
    const h = (R.W * TOWN_TS) / 2,
      tx = Math.floor((x - V.townAt.x + h) / TOWN_TS),
      tz = Math.floor((z - V.townAt.z + h) / TOWN_TS);
    return tx >= 0 && tz >= 0 && tx < R.W && tz < R.H ? { x: tx, y: tz } : null;
  };
  const tm = !indoor && V.townAt && V.townId ? R.mapOf(V.S, V.townId) : null,
    wall = (x, z) => {
      const t = townTile(x, z);
      return !!(t && tm && tm.terrain[t.y * R.W + t.x] === R.WALL);
    };
  if (tm && !V.S.godMode && wall(nx, nz)) {
    if (!wall(nx, P.z)) nz = P.z;
    else if (!wall(P.x, nz)) nx = P.x;
    else return;
  }
  // your own walls (commission 13), unless you are standing in one: then any way out will do
  const mine = indoor ? [] : homesAt(V.S);
  if (mine.length && inWall(mine, nx, nz) && !inWall(mine, P.x, P.z)) {
    if (!inWall(mine, nx, P.z)) nz = P.z;
    else if (!inWall(mine, P.x, nz)) nx = P.x;
    else return;
  }
  // what a people has left on its land (commission 17), in the same way
  if (!indoor && !townTile(nx, nz)) {
    const bars = (x, z) => inMark(V.S, x, z, HALF, TS);
    if (bars(nx, nz) && !bars(P.x, P.z)) {
      if (!bars(nx, P.z)) nz = P.z;
      else if (!bars(P.x, nz)) nx = P.x;
      else return;
    }
  }
  enterAt = townTile(nx, nz);
  const tx = tileOf(nx),
    tz = tileOf(nz);
  if (tx !== V.S.player.x || tz !== V.S.player.y || R.strayed(V.S)) {
    if (now < V.blockedUntil) return;
    const before = V.S.log.length,
      wasArea = V.S.area,
      ok = R.move(V.S, tx - V.S.player.x, tz - V.S.player.y, enterAt);
    if (!ok) {
      V.blockedUntil = now + 1500;
      render();
      return;
    }
    if (V.S.area !== wasArea && (inTown || R.areaRec(V.S).kind === 'town') && shown.land === landKey()) {
      // through the town gate, either way: nothing moves but the origin
      const was = { x: FR.x, y: FR.y, z: FR.z };
      applyFrame();
      nx += was.x - FR.x;
      nz += was.z - FR.z;
      P.y += was.y - FR.y;
      shown.area = V.S.area;
    } else if (V.S.area !== wasArea && R.inOverworld(V.S)) {
      // crossed a border: same heading, same stride, on the facing edge of the next region. The new land is built over
      // the next few frames while the old one, moved over, stays on screen (buildStaticSoon), so there is no hitch.
      buildStaticSoon(Math.floor(tx / R.W), Math.floor(tz / R.H));
      shown.area = V.S.area;
      shown.land = landKey();
      nx -= Math.floor(tx / R.W) * 2 * G.half;
      nz -= Math.floor(tz / R.H) * 2 * G.half;
      shiftActors(-Math.floor(tx / R.W) * 2 * G.half, -Math.floor(tz / R.H) * 2 * G.half); // the creatures walk on
    }
    sync();
    buildDynamic(true);
    render();
    save();
    if (V.S.over) {
      showEnd();
      return;
    }
  }
  P.walked += Math.hypot(nx - P.x, nz - P.z);
  P.x = nx;
  P.z = nz;
}
const DIRN = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const INK_BELOW = [0.1, 0.1, 0.15]; // the lines' colour underground
/* The air of this hour and this land (air.js, High): beams strongest when the sun is low; mist in the low ground at dawn and
   evening, and all day in a wet land; none in a storm, which has its own air. */
const airSun = new THREE.Color(),
  airMist = new THREE.Color();
let mistY = null;
function airNow(h, day, dusk, storm, foggy, lk) {
  const house = R.underRoof(V.S),
    // the low ground hereabouts: a little above the lowest of a ring of points, followed slowly
    T = V.base;
  let low = 1e9;
  if (T && T.height)
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236,
        d = i % 2 ? 60 : 160;
      low = Math.min(low, T.height(P.x + FR.x + Math.sin(a) * d, P.z + FR.z + Math.cos(a) * d) - FR.y);
    }
  if (low < 1e8) mistY = mistY === null || Math.abs(low - mistY) > 60 ? low : lerp(mistY, low, 0.01);
  const early = Math.max(0, 1 - Math.abs(h - 6.6) / 2.2),
    late = Math.max(0, 1 - Math.abs(h - 20) / 2.5),
    wet = lk && lk.names.includes('wet') ? 0.35 : 0;
  airSun.copy(lk ? lk.c.sun : sun.color).multiplyScalar(day > 0.02 ? 1 : 0.35);
  airMist.copy(scene.fog.color).lerp(airSun, 0.12);
  setAir({
    sunDir: sun.position,
    sunC: airSun,
    ink: lk ? lk.ink : null,
    shafts: storm || foggy ? 0 : house ? 0.5 : (0.55 + 0.6 * dusk) * (day > 0.02 ? 1 : 0.4),
    mist:
      house || storm ? null : { y: (mistY || 0) + 2, thick: 9, dense: 0.0022 * Math.max(wet, early, late * 0.8, 0.08), sun: 1 },
    mistC: airMist,
  });
}
let fogAt = { t: -1 };
function frame() {
  const pose = V.pose, // looking for a picture (picture.js): its own hour, and its own weather
    stormy = pose && pose.sky ? pose.sky === 'storm' : V.S.weather.storm;
  shown.t = lerp(shown.t, pose ? pose.time : V.S.time, pose ? 0.16 : 0.06);
  const h = ((360 + shown.t) / 60) % 24,
    b = R.biomeOf(V.S),
    day = smooth(clamp((h - 5) / 2, 0, 1)) * (1 - smooth(clamp((h - 18.5) / 2, 0, 1))),
    dusk = Math.max(0, 1 - Math.abs(h - 6) / 1.3, 1 - Math.abs(h - 19.4) / 1.5);
  dayC.setHex(b.sky);
  if (V.base.share && V.base.share.length > 1) {
    // near a border the sky shades from one biome's into the next
    dayC.setRGB(0, 0, 0);
    V.base.share.forEach((f, i) => {
      const w = f(P.x + FR.x, P.z + FR.z);
      mixC.setHex(V.base.land.biomes[i].sky);
      dayC.r += mixC.r * w;
      dayC.g += mixC.g * w;
      dayC.b += mixC.b * w;
    });
  }
  skyC
    .copy(nightC)
    .lerp(dayC, day)
    .lerp(duskC, dusk * 0.55);
  if (fogAt.t !== V.S.time || fogAt.a !== V.S.area) fogAt = { t: V.S.time, a: V.S.area, on: R.fogNow(V.S) };
  const foggy = pose && pose.sky ? pose.sky === 'mist' : fogAt.on, // fog over the land (C12)
    look = R.levelLook(V.S),
    lk = updateLook(
      day,
      dusk,
      { x: P.x + FR.x, z: P.z + FR.z },
      stormy ? kindOf((R.stormOfNow(V.S) || {}).name) : foggy ? 'fog' : null,
    ); // the palette in force (C6); null indoors
  if (R.isDark(V.S) || look) {
    // underground: no sky, and you see only as far as your light reaches (a level with a glow of its own is lit by it)
    const lit = R.stat(V.S, 'nightSight', 0) > 0,
      bg = look && look.bg !== undefined ? look.bg : lit ? 0x0b0c16 : 0x050608,
      glowing = look && !look.dark;
    scene.background.setHex(bg);
    scene.fog.color.setHex(bg);
    shown.far = lerp(shown.far, glowing ? look.far || 34 : lit ? 26 : 6, 0.1);
    scene.fog.far = shown.far;
    scene.fog.near = 1;
    const under = !glowing ? (lit ? 'dark' : 'black') : !look.void ? 'glow' : look.bg < 0x303030 ? 'moon' : 'sky';
    lightIndoors(under, look && look.glow ? look.glow : 0xdfe7ee, 0.24 + 0.55 * ((look && look.light) || 0.45));
    setCel(INK_BELOW, sun.position);
    aimSun(look && look.void); // under a roof no sun throws shadows: a fifth of the frame saved
    setBands(3, 0.2);
    setOutline(null, window.innerHeight);
    setNight((nightNow = 1));
    lamp.intensity = { dark: 0.8, black: 0.3, glow: 0.34 }[under] || 0; // by day up there the lantern is not seen
    lamp.distance = lit || glowing ? 26 : 6;
    lamp.position.set(P.x, P.y + 0.8, P.z);
    const lantern = Q.lampShade && (under === 'dark' || under === 'black');
    // the lantern is held out to one side, so that what stands about throws its shadow on the walls
    if (lantern) lamp.position.set(P.x - Math.cos(P.yaw) * 0.55, P.y + 0.15, P.z + Math.sin(P.yaw) * 0.55);
    // past the last of the light there is nothing to see, so nothing there is drawn
    seeTo(look && look.void ? FAR : shown.far + 2);
    setAir({ sunDir: sun.position, sunC: sun.color, ink: INK_BELOW, shafts: 0, mist: null });
    cloudShade(0);
    CEL.celBounce.value.setRGB(0, 0, 0);
    if (Q.lampShade) noLamps(lamp, lantern);
    hideSky();
    return finishFrame();
  }
  lamp.distance = 45;
  seeTo(FAR);
  const storm = stormy;
  WIND.time.value = still ? 0 : performance.now() / 1000;
  WIND.strength.value = lerp(WIND.strength.value, storm ? 2.6 : 1, 0.02);
  landWeather(frameDt); // the land wets and dries (commission 15)
  if (lk) skyC.copy(lk.c.fog);
  else if (storm) skyC.lerp(stormC, 0.6).multiplyScalar(0.5 + 0.5 * day);
  scene.background.copy(skyC);
  scene.fog.color.copy(skyC);
  const sight = R.stat(V.S, 'nightSight', 0) > 0,
    // on High the land goes on to the horizon (farland.js), and by day the air is as clear as it is wide
    long = Q.farland && !storm && !foggy && day > 0.3,
    far = long
      ? lerp(620, 3000, smooth(clamp((day - 0.3) / 0.5, 0, 1))) * (lk ? lk.reach : 1)
      : Math.min((storm ? 85 : foggy ? 46 : lerp(sight ? 260 : 110, 620, day)) * (lk ? lk.reach : 1), Q.margin * TS * 0.95); // never past the drawn land
  shown.far = lerp(shown.far, far, 0.05);
  scene.fog.far = shown.far;
  scene.fog.near = foggy ? 2 : Math.min(40, shown.far * 0.2);
  if (lk && fogBandsOn()) scene.fog.near = -Math.max(0.01, scene.fog.near); // in steps (cel.js)
  if (Q.farland) {
    // the long view's own way (cel.js): the air thickens evenly
    scene.fog.near = -1000;
    scene.fog.far = shown.far + Math.min(shown.far * 0.2, 124);
  }
  if (lk) setBands(lk.bands, lk.soft);
  else setBands(3, 0.2);
  setOutline(lk, window.innerHeight);
  lightOutdoors(h, day, dusk, !!storm, sight, lk);
  if (R.underRoof(V.S)) dayInside(sun.position, day, !!storm), lightRoom(day);
  turnLand(staticGroup, performance.now() / 1000);
  if (V.S && ['house', 'town'].includes(R.areaRec(V.S).kind)) {
    const dayHour = R.clock(V.S).hour + R.clock(V.S).min / 60;
    turnAll('town', performance.now() / 1000, dayHour); // (sails)
    if (V.S.area !== V.townId) turnAll(R.houseBase(V.S.area), performance.now() / 1000, dayHour);
  }
  setCel(lk ? lk.ink : null, sun.position);
  // the sun shines the same way from wherever the player is, so its shadows follow them
  aimSun(true);
  nightNow = clamp(1 - day * 1.3 + (storm ? 0.3 : 0), 0, 1);
  setNight(nightNow);
  setClocks(shown.t + 360);
  glide(performance.now());
  if (V.S) setBeat(V.S.areas[V.S.area] && V.S.areas[V.S.area].kind === 'town' && townBeat());
  if (Q.farland) farLights(nightNow);
  const sa = ((h - 6) / 14) * Math.PI;
  sunDir.set(-Math.cos(sa) * 300, Math.max(20, Math.sin(sa) * 300), 120);
  lamp.intensity = sight && day < 0.5 ? (Q.lampShade ? 0.5 : 0.8) * (1 - day * 2) : 0;
  lamp.position.set(P.x, P.y + 0.3, P.z);
  if (R.underRoof(V.S)) {
    // indoors (C7, C10): the sky's light comes in at the windows and the door; the lamp stands where a fire burns
    // nearest, wavering a little, or if the house has none goes with the traveller
    let f = null,
      fd = 7;
    for (const q of V.fires || []) {
      const d = Math.hypot(q.x - P.x, q.z - P.z);
      if (d < fd) (fd = d), (f = q);
    }
    if (f) {
      const t = still ? 0 : performance.now() / 1000;
      lamp.intensity = (0.5 + 0.35 * nightNow) * (1 + 0.05 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1));
      lamp.distance = 8.5;
      lamp.position.set(f.x, f.y, f.z);
    } else {
      lamp.intensity = 0.26 + 0.34 * nightNow;
      lamp.distance = 14;
      lamp.position.set(P.x, P.y + 0.9, P.z);
    }
  }
  // the light the ground throws back, in the ground's own colour; and the clouds' shadows
  CEL.celBounce.value.setRGB(0, 0, 0);
  if (Q.air)
    CEL.celBounce.value
      .setHex(parseInt(String(b.colors[0]).slice(1), 16))
      .multiply(sun.color)
      .multiplyScalar(0.55 * day);
  const house = R.underRoof(V.S);
  if (house && Q.lampShade) noLamps(lamp, lamp.distance === 8.5); // (the room's own fire: below)
  cloudShade(storm || foggy || house ? 0 : 0.8 * smooth(clamp((day - 0.2) / 0.6, 0, 1)), still ? 0 : performance.now() / 1000);
  if (Q.lampShade && !house) lampsNow(landGroups(), nightNow, lamp, frameDt, performance.now() / 1000, still, sight);
  updateSky(skyC, sunDir, day, storm ? R.stormOfNow(V.S) : foggy ? { name: 'fog' } : null, frameDt);
  if (Q.air) airNow(h, day, dusk, storm, foggy, lk);
  setWaterSky(mixC.copy(scene.fog.color).lerp(skyBand(), 0.6)); // the sky a little above the horizon
  setSoilSky(mixC);
  finishFrame();
}
function finishFrame() {
  const within = R.areaRec(V.S).kind === 'house',
    from = within && R.houseOf(V.S, V.S.area);
  indoorView(
    within && !from.out && !from.sky,
    !within || !from.great ? '' : from.sky ? 'roof' : from.under ? 'under' : from.glass ? 'glass' : from.out ? 'stair' : 'in',
  );
  treesNear();
  if (!still) guard('company', () => (mateFrame(frameDt), followFrame(frameDt))); // who walks with you, and behind you (commission 13)
  animateActors(frameDt, P.x, P.z, still);
  moveCrowds(frameDt, P.x, P.z, still);
  guard('motes', () => moteFrame(frameDt, performance.now() / 1000, still)); // breath, dust, sparks (commission 16)
  guard('the cat', () => catFrame(frameDt, still)); // C9: whiskers, paw prints (catpov.js)
  if (!V.bench) guard('sound', () => updateSound(frameDt));
  updateFx(frameDt, nightNow, still);
  if (!still) flickerPools(performance.now() / 1000), updateLevels(performance.now() / 1000);
  const target = eyeLevel(still);
  P.y = lerp(P.y, target, Math.abs(target - P.y) > 3 ? 0.06 : 0.35); // rise and fall slowly
  if (V.aim && (V.S.combat || V.S.moment)) {
    // a meeting (C12): the eye goes to the creature, into the room the panels leave
    P.pitch = lerp(P.pitch, V.aim.pitch, still ? 1 : 1 - Math.exp(-frameDt * 7));
    if ((V.aim.left -= frameDt) <= 0) V.aim = null;
  }
  camera.position.set(P.x + 0.031, P.y, P.z + 0.017); // (never straight above a corner of the ground: the faces that meet there would lose their paint)
  camera.rotation.set(P.pitch, P.yaw, 0);
  if (Q.air) {
    const at = P.x + P.z + P.yaw * 9 + P.pitch * 9;
    rest = Math.abs(at - restAt) < 0.004 ? rest + frameDt : 0;
    restAt = at;
    setQuiet(!V.bench && (V.S.moment || V.S.combat || rest > 7));
  }
  const deg = ((((-P.yaw * 180) / Math.PI) % 360) + 360) % 360;
  $('facing').textContent = R.believed(V.S) ? 'Facing somewhere' : 'Facing ' + DIRN[Math.round(deg / 45) % 8] + (V.wind || '');
  drawFrame(renderer, scene, camera, frameDt); // through the finish on High (post.js)
  if (V.take) {
    const f = V.take;
    V.take = null;
    f();
  }
  if (!V.firstPicture) V.firstPicture = performance.now();
  perfFrame(renderer, capOf() < 30); // a slow panel frame says nothing about the device
}
let rest = 0, // how long the traveller has stood still, for the quiet (post.js)
  restAt = 0;
let last = performance.now();
let frameDt = 0.016,
  nightNow = 0;
const BUILD_BUDGET = 5; // milliseconds a frame for building the land after crossing a border
/* Heat and battery (C6): a phone's screen may ask for 120 frames a second; the game draws at most 60, or 30 with "Save
   battery" (Menu, Settings), and 10 while a panel is open over the scene. The skipped frames cost nothing. */
const capOf = () => (V.bench ? 1000 : !$('modal').hidden ? 10 : SET.battery ? 30 : 60);
function loop(now) {
  requestAnimationFrame(loop); // first, so that nothing that goes wrong below can stop the game
  if (now - last < 1000 / capOf() - 3 || (V.bench && V.bench.idle)) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  frameDt = dt;
  last = now;
  if (V.S) {
    const t0 = performance.now();
    guard('walking', () => tick(dt, now));
    guard('building the land', () => stepBuild(BUILD_BUDGET));
    if (V.bench) benchBefore();
    guard('drawing', () => frame());
    if (V.bench) benchAfter();
    perfWork(performance.now() - t0);
  }
}

// how high the eye belongs, where one stands
function eyeLevel(still) {
  // over water you stand in it, and on deep water (a boat, swimming) you are at its surface
  const land = V.base && V.terrain === V.base ? V.base : {},
    wat = Math.max(
      land.waterAt ? land.waterAt(P.x, P.z) - 0.5 : -Infinity,
      land.deck ? land.deck(P.x, P.z) : -Infinity, // a bridge is walked on
    );
  return Math.max(V.terrain.height(P.x, P.z), wat) + EYE + (R.aloft(V.S) ? 28 : still ? 0 : Math.sin(P.walked * 1.7) * 0.05); // flying: high above the land
}
// The hour and the eye as they will be when they have come to rest: for the tools that compare pictures.
function settle() {
  shown.t = V.S.time;
  P.y = eyeLevel(true);
}
export {
  sync,
  finishFrame,
  codex,
  codexTotal,
  save,
  settle,
  load,
  placePlayer,
  enter,
  randomSeed,
  start,
  act,
  input,
  shown,
  skyC,
  dayC,
  duskC,
  nightC,
  stormC,
  still,
  tick,
  DIRN,
  frame,
  last,
  loop,
};
