/* The gallery (commission 10): any one model, alone on a plain floor, for tools/gallery.py and for looking at a model
   while working on it. Not part of the game: window.__g.gallery.list() names them, .show(name, view) draws one. */
import { wonderModel } from './land/strange.js';
import { WONDERS } from './land/wonders.js';
import * as THREE from 'three';
import { P, R, V } from './ctx.js';
import { camera, hemi, lamp, renderer, scene, sun } from './scene.js';
import { lightIndoors, lightOutdoors, lightRoom } from './light.js';
import { setBands, setCel } from './cel.js';
import { setOutline } from './outline.js';
import { animateActors, creatureActor, forgetActors, personActor, track } from './actors.js';
import { EYES, STANCE } from './beasts.js';
import { held } from './residents.js';
import { SHAPES, treeModel, treeMat } from './plants.js';
import { LANDMARKS } from './landmarks.js';
import { SCATTER, rockMat, rockModel, scatterModel, spireModel } from './rocks.js';
import { asThing, modelGeo, stuffMat, thingsGroup } from './things.js';
import { madeBy } from './folk/inside.js';
import { coloursOf, stuffOf } from './folk/colour.js';
import { BOUND, PLANTS, fieldModel } from './fields.js';
import { bridgeMesh } from './bridges.js';
import { ruinGroup } from './ruins.js';
import { fire } from './fx.js';
import { bothModel, buildingModel, commonModel, now } from './buildings.js';
import { markG } from './folk/marks/index.js';
import { feline } from './themeflag.js';
import { FURS } from './catkit.js';
import { curledCat } from './catfoes.js';
import { PANELS, PARTS } from './levelparts.js';
import { levelModel } from './levels.js';
import { draw } from './post.js';

const PEOPLE = {
    elder: [0x8a2c2c, 0x5a1c1c, 'robe'],
    inn: [0x7a5a2e, 0, 'apron'],
    shop: [0x2f5f8f, 0, 'coat'],
    trader: [0x3a6a9a, 0xd8dde4],
  },
  FOLK = [0x7a4a3a, 0x3f5f7f, 0x5f7f4f, 0x8a6a3a, 0x6a4a6a, 0x9a5a3a, 0x4a6a6a, 0x8a3a3a],
  FORMS = {
    hound: [0x8a6a4a, 0x5a5a62, 0xb8a080, 0x3a3a42],
    brute: [0x7a6a5a, 0x5a6a4a, 0x8a4a3a, 0x6a7a8a],
    wight: [0x9ab0c0, 0x8a7ab0, 0xb0c0a0, 0xc0a0a0],
    serpent: [0x6a8a3a, 0x9a6a3a, 0x4a6a8a, 0x8a3a4a],
    grazer: [0xb09060, 0x8a8a80, 0x9a6a40, 0x6a5040],
    bird: [0x5a5a62, 0x7a6a5a, 0x9a9aa0, 0x5a5a62],
    fox: [0xb06a3a, 0xa08a60, 0x6a5040, 0xd0b080],
    boar: [0x6a5040, 0x7a6a5a, 0xa08070, 0x4a4240],
    lantern: [0x8aa0b0],
    hill: [0x7a7a5a],
  };
let stage = null,
  floor = null;
function list() {
  const out = [];
  for (const k in PEOPLE) out.push('person-' + k);
  for (const s of R.C.townLife.services) out.push('person-' + s.id);
  for (let i = 0; i < 8; i++) out.push('person-folk' + i);
  for (const f in FORMS) for (let i = 0; i < FORMS[f].length; i++) out.push('creature-' + f + i);
  if (feline())
    for (const n of ['dustbunny0', 'housecat0', 'housecat1', 'housecat2', 'curled0', 'curled3']) out.push('creature-' + n);
  for (const s in SHAPES) out.push('tree-' + s);
  for (const k of R.C.things.kinds) out.push('thing-' + k.id);
  for (const l of 'beacon shrine cave den well door wayfarer camp shelter lost stone herbs cache'.split(' '))
    out.push('land-' + l);
  for (const n in SCATTER) out.push('scatter-' + n);
  for (const n in WONDERS) out.push('wonder-' + n);
  for (const n of Object.keys(PLANTS).concat(Object.keys(BOUND), 'gate', 'scarecrow')) out.push('field-' + n);
  out.push('bridge-wood', 'bridge-stone');
  for (const c of ['hot', 'wet', 'cold']) out.push('rock-' + c, 'rock-spire' + c);
  for (const l of ['castle', 'barrow', 'temple']) out.push('land-vault~' + l);
  for (const l of ['wreck', 'raft', 'seacave', 'merhall', 'drowned']) out.push('land-seaplace~' + l);
  for (const l of ['castle', 'city', 'isle', 'moon']) out.push('land-shadow~' + l);
  for (const k in PANELS) out.push('panel-' + k);
  for (const k in PARTS) out.push('level-' + k);
  for (const [i, h] of R.C.civ.habit.entries())
    for (const [j, st] of R.C.civ.style.entries())
      out.push(
        [
          'ruin',
          st.id,
          h.id,
          ['recent', 'old', 'ancient'][(i + j) % 3],
          R.C.civ.doom[(i * 2 + j) % 5].id,
          R.C.civ.affinity[(i + 2 * j) % 5].id,
        ].join('-'),
      );
  out.push('fire');
  for (const c of ['temperate', 'cold', 'hot', 'wet', 'steppe', 'ashen']) out.push('building-' + c);
  for (const k of ['elder', 'inn', 'shop']) out.push('building-temperate-' + k);
  for (const s of R.C.townLife.services) out.push('building-cold-' + s.id);
  return out;
}
// mood: whose eyes are the colour of what it feels, as in the game (beasts.js)
function make(name, mood) {
  let what = name.slice(name.indexOf('-') + 1);
  const [fam, ...rest] = name.split('-'),
    n = +(rest.join('-').match(/\d+$/) || [0])[0];
  if (fam === 'person') {
    if (PEOPLE[what]) return personActor(PEOPLE[what][0], PEOPLE[what][1], what.length * 7 + 3, PEOPLE[what][2], what, 'mild');
    const sv = R.byId(R.C.townLife.services, what);
    if (sv) return personActor(sv.color, sv.hat, what.length * 11 + 2, null, what, 'mild');
    return personActor(FOLK[n % 8], 0, 101 + n * 37, null, null, ['mild', 'cold', 'hot'][n % 3]);
  }
  if (fam === 'creature') {
    const form = what.replace(/\d+$/, '');
    if (form === 'curled') return new THREE.Mesh(asThing(curledCat(FURS[n])), stuffMat());
    return creatureActor(
      form,
      (FORMS[form] || FORMS.hound)[n],
      EYES[mood] ||
        (form === 'housecat' ? [0xe08a3a, 0x8f8f98, 0x26252a, 0xf2efe8][n] : [0xffb030, 0x60d0ff, 0xff4030, 0xa0ff60][n]),
      null,
      n + 16,
      R.C.kinds[form] && R.C.kinds[form].game ? n : undefined,
    );
  }
  if (fam === 'wonder')
    // wonder-<name>, or wonder-<name>~0 as drawn further off (land/strange.js)
    return new THREE.Mesh(
      wonderModel(what.split('~')[0], { leaf: 0x6a8a4a, stone: 0x9a948a }, what.includes('~') ? +what.split('~')[1] : 1),
      stuffMat(),
    );
  if (fam === 'tree') {
    // tree-<shape>, or tree-<shape>~1 and ~0 for how it is drawn further off
    const d = what.includes('~') ? +what.split('~')[1] : 2;
    what = what.split('~')[0];
    const f = {
        name: what,
        tree: { shape: what, color: { conifer: 0x2f5a3a, dead: 0x7a6a5a, birch: 0x8aa04a, cattree: 0xb09070 }[what] || 0x5a7a3a },
      },
      h = SHAPES[what].aspect * (what === 'grass' || what === 'fern' ? 0.6 : 1.3),
      m = new THREE.Mesh(treeModel(f, d), treeMat(f, d)),
      w = h / SHAPES[what].aspect;
    m.scale.set(w, h, w);
    return m;
  }
  if (fam === 'own') {
    // own-<people>-<kind>~<grade>[~<palette>]: a thing as that people makes it (folk/furniture.js)
    const [who, kind] = what.split('~')[0].split('-'),
      [, g, pal] = what.split('~'),
      folk = { land: 'temperate', palette: pal || 'earth', parts: { skin: who, bones: who } },
      own = madeBy(
        who,
        coloursOf({ folk }, () => 0.3, { cx: 0 }),
        stuffOf(folk),
      );
    return new THREE.Mesh(asThing(modelGeo(kind, 0x8a6440, false, { g: g ? +g : 1, x: n || 0 }, own)), stuffMat());
  }
  if (fam === 'thing')
    return thingsGroup(V.S, 'gallery:' + name, 4, () => [0, 0, 0], '', [
      { k: what.replace(/~.*/, ''), x: 0, y: 0, g: what.includes('~') ? +what.split('~')[1] : 1 },
    ]);
  if (fam === 'scatter')
    return new THREE.Mesh(
      scatterModel(
        what,
        {
          cactus: 'hot',
          pear: 'hot',
          dry: 'hot',
          drift: 'cold',
          charred: 'ashen',
          tumbleweed: 'steppe',
          tundra: 'cold',
          umbrellas: 'wet',
        }[what] || 'temperate',
      ),
      stuffMat(),
    );
  if (fam === 'field') {
    // (a clump alone says little: a small stand of the crop, two lengths of a wall)
    const g = new THREE.Group(),
      put = (x, z, ry) => {
        const m = new THREE.Mesh(fieldModel(what, 2), stuffMat());
        m.position.set(x, 0, z);
        m.rotation.y = ry || 0;
        g.add(m);
      };
    if (BOUND[what]) for (const i of [-1, 0, 1]) put(0, i * BOUND[what].step);
    else if (PLANTS[what] && what !== 'hay') for (let i = 0; i < 9; i++) put((i % 3) * 1.1 - 1.1, Math.floor(i / 3) - 1, i * 3.1);
    else put(0, 0);
    return g;
  }
  if (fam === 'bridge') {
    const g = new THREE.Group(),
      pts = [];
    for (let z = -8; z <= 8; z += 2) pts.push({ x: 0, z, y: 2.2 });
    g.add(bridgeMesh(pts, what === 'stone' ? 4.4 : 3.2, what === 'stone', () => 0));
    return g;
  }
  if (fam === 'rock') {
    const c = what.replace('spire', ''),
      m = new THREE.Mesh(
        (c === what ? rockModel : spireModel)(2),
        rockMat({ parts: { climate: c } }, { hot: 0xb08a60, wet: 0x8a8c88, cold: 0x8a96a2 }[c], true),
      );
    if (c !== what) m.scale.set(1, 4, 1);
    return m;
  }
  if (fam === 'land') {
    // land-<kind>; land-vault~castle, land-shadow~moon, land-seaplace~raft: which of them
    const [kind, sub] = what.split('~'),
      S = Object.assign({}, V.S, { skies: [{ id: 'g', kind: sub }], seaPlaces: [{ id: 'g', kind: sub }] });
    if (kind === 'vault' && sub) S.quest = Object.assign({}, S.quest, { vault: Object.assign({}, S.quest.vault, { id: sub }) });
    return LANDMARKS[kind](S, { kind, name: '', sky: 'g', place: 'g', k: 1 });
  }
  // a piece of a level: a stretch of its wall, or a thing that stands in it (~n: the nth of its kind)
  if (fam === 'panel' || fam === 'level')
    return levelModel(what.replace(/~.*/, ''), what.includes('~') ? +what.split('~')[1] : 0);
  if (fam === 'ruin') {
    const [style, habit, age, doom, affinity] = rest;
    return ruinGroup(
      Object.assign({}, V.S, { civ: Object.assign({}, V.S.civ, { style, habit, age, doom, affinity }) }),
      4242 + name.length,
    );
  }
  // building-<climate>[-<elder, inn, shop, or a trade>]
  if (fam === 'building') {
    const own = ['elder', 'inn', 'shop'].includes(rest[1]);
    return buildingModel(V.S, rest[0], own ? rest[1] : null, own ? null : rest[1]);
  }
  // body-<culture>-<palette>[-<elder, inn, a service, child, old>][~n]: one of a people, n another throw
  if (fam === 'body') {
    const [who, palette, k] = what.replace(/~.*/, '').split('-'),
      n = +(what.split('~')[1] || 0),
      own = PEOPLE[k];
    return personActor(own ? own[0] : FOLK[n % 8], own ? own[1] : 0, 101 + n * 37, own ? own[2] : null, k, 'mild', {
      body: who,
      palette: R.paletteOf(palette),
    });
  }
  // folk-<culture, or bones*skin>-<land>-<palette>[-<elder, inn, shop, or a trade>][~n]: a people's building, n another throw
  if (fam === 'folk') {
    const [who, land, palette, k] = what.replace(/~.*/, '').split('-'),
      [bones, skin] = [who.split('*')[0], who.split('*').pop()],
      own = ['elder', 'inn', 'shop'].includes(k);
    return buildingModel(V.S, land, own ? k : null, own ? null : k, {
      parts: R.mixOf(bones, skin),
      palette,
      land,
      n: +(what.split('~')[1] || 0),
    });
  }
  // both-<bones*skin>-<land>-<palette>: what a marriage of two peoples has made that neither had
  if (fam === 'both') {
    const [who, land, palette] = what.replace(/~.*/, '').split('-');
    return bothModel(V.S, land, { parts: R.mixOf(...who.split('*')), palette, land });
  }
  // well-, arch- and bank-<bones*skin>-<land>-<palette>: what a town has in common (folk/commons.js)
  if (fam === 'well' || fam === 'arch' || fam === 'bank') {
    const [who, land, palette] = what.replace(/~.*/, '').split('-'),
      [a, b] = [who.split('*')[0], who.split('*').pop()];
    return commonModel(V.S, fam, land, { parts: R.mixOf(a, b), palette, land });
  }
  // mark-<id>-<land>[-<palette>]: what a people leaves on its land (folk/marks)
  if (fam === 'mark') {
    const [id, land, palette] = what.split('-');
    for (const of in R.C.marks.peoples) {
      const P = R.C.marks.peoples[of],
        q = [...P.marks, P.ruin, P.wonder].find((m) => m.id === id);
      if (q) return now(markG(V.S, Object.assign({ of, palette: palette || 'earth' }, q), { id: '', parts: { climate: land } }));
    }
  }
  if (fam === 'fire') return fire(1);
  return null;
}
/* Draw model `name`. view: { yaw (0 the front), pitch, dist (times what fits it, or metres with `real`), light: 'day',
   'room', 'night' or 'dark', size: [w, h] }. Returns the picture as a data URL. */
function show(name, view) {
  view = view || {};
  const w = (view.size || [320, 320])[0],
    h = (view.size || [320, 320])[1];
  if (!stage) {
    V.S && (V.galleryS = V.S);
    stage = new THREE.Group();
    floor = new THREE.Mesh(
      new THREE.CircleGeometry(60, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xa89f90, fog: false }), // (what lies down goes a little into it, as into the ground)
    );
    floor.receiveShadow = true;
  }
  for (const c of scene.children) if (!c.isLight && c !== sun.target && c !== stage) c.visible = false;
  if (stage.userData.name !== name || view.fresh) {
    stage.clear();
    const m = make(name);
    if (!m) return null;
    stage.add(floor, m);
    m.traverse((o) => {
      if (o.isMesh && !o.userData.outline) o.castShadow = o.receiveShadow = true;
      if (o.material && o.material.userData.u && view.phase !== undefined) {
        o.material.userData.u.aPhase.value = view.phase;
        o.material.userData.u.aSwing.value = view.swing === undefined ? 0.55 : view.swing;
      }
    });
    stage.userData.name = name;
    stage.userData.box = new THREE.Box3().setFromObject(m);
    scene.add(stage);
  }
  const b = stage.userData.box,
    mid = b.getCenter(new THREE.Vector3()),
    s = b.getSize(new THREE.Vector3()),
    yaw = view.yaw || 0,
    // (what lies flat is looked down on, as you would)
    pitch = view.pitch === undefined ? (s.y < 0.45 * Math.max(s.x, s.z) && s.y < 0.6 ? 0.75 : 0.12) : view.pitch,
    old = [camera.aspect, camera.fov, camera.near];
  if (view.at !== undefined) mid.y = b.min.y + s.y * view.at;
  camera.aspect = w / h;
  camera.fov = view.fov || 30;
  camera.near = Math.min(old[2], s.length() * 0.3);
  camera.updateProjectionMatrix();
  const fit =
      Math.max(s.y * 0.56 + 0.05, (Math.hypot(s.x, s.z) * 0.5) / camera.aspect + 0.05) / Math.tan((camera.fov * Math.PI) / 360),
    d = view.real || fit * (view.dist || 1) + Math.min(s.z, s.x) * 0.3;
  camera.position.set(
    mid.x + Math.sin(yaw) * Math.cos(pitch) * d,
    mid.y + Math.sin(pitch) * d,
    mid.z + Math.cos(yaw) * Math.cos(pitch) * d,
  );
  camera.lookAt(mid);
  P.x = 0;
  P.z = 0;
  P.y = 1.7;
  scene.background = scene.background || new THREE.Color();
  scene.background.setHex({ room: 0x6a5a4a, night: 0x1a2238, dark: 0x101014 }[view.light] || 0xa8c0d4);
  scene.fog.color.copy(scene.background);
  scene.fog.near = 200;
  scene.fog.far = 900;
  lamp.intensity = 0;
  if (view.light === 'room') lightRoom(1);
  else if (view.light === 'dark') {
    lightIndoors('dark');
    lamp.intensity = 1;
    lamp.distance = 20;
    lamp.position.copy(camera.position);
  } else lightOutdoors(view.light === 'night' ? 23 : 10, view.light === 'night' ? 0 : 1, 0, false, false, null);
  if (view.light !== 'night') sun.position.set(-110, 220, 190);
  setCel(null, sun.position);
  setBands(3, 0.2);
  setOutline(null, h);
  sun.target.position.set(0, 0, 0);
  sun.target.updateMatrixWorld();
  hemi.visible = true;
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  draw(renderer, scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  [camera.aspect, camera.fov, camera.near] = old;
  camera.updateProjectionMatrix();
  return url;
}
/* People (and creatures) as they move, for tools/film.py: who: [{ name, x, z, ry, pose, gesture, walk: [x, z], held, mood }], times: seconds at
   which a picture is wanted; view as in show(). Returns the pictures. */
function film(who, times, view) {
  show(who[0].name, view); // (sets the stage up)
  stage.clear();
  stage.add(floor);
  forgetActors();
  for (const w of who) {
    const g = new THREE.Group(),
      m = make(w.name, w.mood);
    g.add(m);
    if (w.held) m.add((w.thing = held(w.held)));
    g.position.set(w.x || 0, 0, w.z || 0);
    g.rotation.y = w.ry || 0;
    if (w.small) m.scale.multiplyScalar(w.small);
    stage.add(g);
    m.traverse((o) => o.isMesh && !o.userData.outline && (o.castShadow = o.receiveShadow = true));
    if (/^(own|thing)-/.test(w.name)) continue; // (furniture stands still)
    const a = track(g, m, { pose: w.pose, high: w.pose === 'sit' || w.pose === 'eat' ? 0.47 : 0, held: w.thing, roam: w.roam || 0, speed: w.speed || 1.5, rise: false, stance: w.mood && (STANCE[w.name.replace(/^creature-|\d+$/g, '') + ':' + w.mood] || STANCE[w.mood]) }); // prettier-ignore
    if (w.walk) a.to.set(w.walk[0], 0, w.walk[1]);
    if (w.gesture) a.life = { v: {}, n: 0, until: 1e9, from: 0, what: w.gesture, mood: [], met: 1, ax: 0, az: 0, yaw: a.yaw };
  }
  stage.userData.name = 'film';
  const v = view || {};
  stage.userData.box = new THREE.Box3(
    new THREE.Vector3(...(v.from || [-1, 0, -0.5])),
    new THREE.Vector3(...(v.to || [1, 1.85, 0.5])),
  );
  const out = [];
  let t = 0;
  for (const until of times) {
    for (; t < until; t += 1 / 30) animateActors(1 / 30, ...(v.you || [0, 40]), false);
    out.push(show('film', v));
  }
  forgetActors();
  return out;
}
export const gallery = { list, show, film, make };
