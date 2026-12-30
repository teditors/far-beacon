/* Things (commission 7): beds, tables, cups, books, bones... the ordinary objects the rules put in rooms, ruins and
   levels (rules/things.js). Their models are in furniture.js (what stands on the floor) and trinkets.js (what can be
   picked up); here they are put in their places. All the things of a place are merged into two meshes, furniture and small things, so a full room is
   two draw calls (three with the furniture's outline); small things fold away to nothing beyond a few tens of metres
   (the vertex shader collapses each onto its own middle), so a level's far cups cost nothing and never crawl.
   Merged meshes are kept per place and what has been taken, so walking about rebuilds nothing. */
import { whole } from './ahead.js';
import * as THREE from 'three';
import { feline } from './themeflag.js';
import { FURS } from './catkit.js';
import { curledCat } from './catfoes.js';
import { WIND, kit, kitMat, linesOn } from './kit.js';
import { patch } from './cel.js';
import { addOutline } from './outline.js';
import { share } from './weld.js';
import { Q, lookOn } from './quality.js';
import { R } from './ctx.js';
import { dyeOf, ownOf } from './folk/inside.js';
import { OWN } from './folk/furniture.js';
import { BROKEN, MODELS as FURNITURE, SKIN, tools } from './furniture.js';
import { TRINKETS } from './trinkets.js';
import { surface } from './paint.js';
import { topOf } from './heights.js';
import { store } from './stores.js';

const C = (hex) => new THREE.Color(hex);
const MODELS = Object.assign({}, TRINKETS, FURNITURE);

/* ---------- a place's things, merged ---------- */
const GEOS = store('things', 500); // a model by kind, colour and age: its geometry, kept
// old things: greyer and darker, as if dust lay on them
function dusty(g) {
  const c = g.attributes.color.array;
  for (let i = 0; i < c.length; i += 3) {
    const l = (c[i] + c[i + 1] + c[i + 2]) / 3;
    c[i] = (c[i] * 0.5 + l * 0.5) * 0.85;
    c[i + 1] = (c[i + 1] * 0.5 + l * 0.5) * 0.85;
    c[i + 2] = (c[i + 2] * 0.5 + l * 0.5) * 0.82;
  }
}
/* own: whose house it stands in (ownOf in folk/inside.js), for a people that makes this kind of thing its own way */
function modelGeo(id, col, old, t, own) {
  t = t || {};
  const mine = own && !(old && BROKEN[id]) && OWN[own.skin] && OWN[own.skin][id];
  if (mine) return ownGeo(mine, id, old, t, own);
  const key = Q.label + ':' + id + ':' + col + ':' + (old ? 1 : 0) + (':' + (t.g === undefined ? '' : t.g) + ':' + (t.dom || ''));
  let g = GEOS.get(key);
  if (g) return g;
  const kd = R.thingKind(id),
    k = kit(),
    m = MODELS[(kd && kd.model) || id] || MODELS.crate;
  const what = (kd && kd.model) || id,
    thing = { g: t.g, old, dom: t.dom };
  (old && kd && kd.fixed && BROKEN[what] ? BROKEN[what] : m)(tools(k), col, thing);
  g = k.build();
  if (old) dusty(g);
  GEOS.set(key, g);
  return g;
}
// two or three that are not alike, for those who never make the same thing twice
const nth = (t) => Math.abs((t.x || 0) * 7 + (t.y || 0) * 3 + Math.round((t.px || 0) * 5)) % 12;
function ownGeo(make, id, old, t, own) {
  const n = own.skin === 'finders' || own.skin === 'curves' ? nth(t) : 0,
    key =
      Q.label +
      ':' +
      id +
      ':own:' +
      own.key +
      ':' +
      (t.g === undefined ? 1 : t.g) +
      ':' +
      n +
      (old ? 'old' : '') +
      (t.big ? 'big' : '');
  let g = GEOS.get(key);
  if (g) return g;
  const k = kit();
  make(tools(k), Object.assign({ n, g: t.g === undefined ? 1 : t.g, old, big: t.big }, own.F));
  g = k.build();
  if (old) dusty(g);
  GEOS.set(key, g);
  return g;
}
const colourOf = (t, mark) => {
  const kd = R.thingKind(t.k);
  let c = kd.grades && kd.gcol && t.g !== undefined ? kd.gcol[t.g] : kd.col || '#8a6a4a';
  c = parseInt(c.slice(1), 16);
  if (t.dom && R.C.pantheon) {
    const d = R.C.pantheon.domains.find((x) => x.id === t.dom); // the god's own colour on its shrine
    if (d) c = d.color;
  }
  if (t.ware && mark !== undefined) c = C(c).lerp(C(mark), 0.45).getHex(); // in the lost people's own colour
  return c;
};
const _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _v = new THREE.Vector3(),
  _n = new THREE.Vector3(),
  _s = new THREE.Vector3(1, 1, 1),
  _y = new THREE.Vector3(0, 1, 0);
// Merge placed models into one geometry, each vertex knowing its model's middle (for folding far things away).
function merge(list) {
  for (const e of list) if (e.g.index) e.g = e.g.toNonIndexed(); // (one that shares its corners: weld.js)
  let n = 0;
  for (const e of list) n += e.g.attributes.position.count;
  const pos = new Float32Array(n * 3),
    nor = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    mid = new Float32Array(n * 3),
    uv = new Float32Array(n * 2),
    edge = linesOn() ? new Int16Array(n * 4) : null,
    ink = list.some((e) => e.g.attributes.ink) ? new Float32Array(n) : null;
  let o = 0;
  for (const e of list) {
    const p = e.g.attributes.position.array,
      nn = e.g.attributes.normal.array,
      cc = e.g.attributes.color.array,
      c = p.length / 3;
    _q.setFromAxisAngle(_y, e.ry);
    _v.set(e.x, e.y, e.z);
    _m.compose(_v, _q, _s);
    for (let i = 0; i < c; i++) {
      _n.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).applyMatrix4(_m);
      pos[(o + i) * 3] = _n.x;
      pos[(o + i) * 3 + 1] = _n.y;
      pos[(o + i) * 3 + 2] = _n.z;
      _n.set(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]).applyQuaternion(_q);
      nor[(o + i) * 3] = _n.x;
      nor[(o + i) * 3 + 1] = _n.y;
      nor[(o + i) * 3 + 2] = _n.z;
      mid[(o + i) * 3] = e.x;
      mid[(o + i) * 3 + 1] = e.y;
      mid[(o + i) * 3 + 2] = e.z;
    }
    col.set(cc, o * 3);
    if (e.plain) uv.fill(SKIN.plain, o * 2, (o + c) * 2);
    else uv.set(e.g.attributes.uv.array, o * 2);
    if (ink) {
      if (e.g.attributes.ink) ink.set(e.g.attributes.ink.array, o);
      else ink.fill(1, o, o + c);
    }
    if (edge && e.g.attributes.edge) edge.set(e.g.attributes.edge.array, o * 4);
    o += c;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (ink) g.setAttribute('ink', new THREE.BufferAttribute(ink, 1));
  g.setAttribute('mid', new THREE.BufferAttribute(mid, 3));
  if (edge) g.setAttribute('edge', new THREE.BufferAttribute(edge, 4, true));
  g.computeBoundingSphere();
  return g;
}
// small things fold away beyond `far` metres: each model's points all go to its middle, so it vanishes whole
const FOLD = { value: 40 };
/* The one material of everything here: a part's surface is chosen by how far along u its texture lies (SKIN in
   furniture.js): wood, stone, cloth, a plain colour, or fire, which gives its own light and flickers. */
function stuff(f, key, extra) {
  const m = kitMat({ map: surface('grain', 0), side: THREE.DoubleSide }, f);
  return patch(m, key, (sh) => {
    sh.uniforms.mapStone = { value: surface('stone', 1) };
    sh.uniforms.mapCloth = { value: surface('cloth', 0) };
    sh.uniforms.windTime = WIND.time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float windTime;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
if (uv.x > ${SKIN.plain + 300}.0 && uv.x < ${SKIN.fire - 400}.0) { float up = min(1.0, max(0.0, position.y) * 0.35); transformed.x += sin(windTime * 0.9 + position.y * 0.9 + position.z * 0.5) * 0.3 * up; transformed.z += cos(windTime * 0.7 + position.y * 0.7 + position.x * 0.5) * 0.18 * up; } // weed, in the slow water
if (uv.x > ${SKIN.fire - 400}.0) transformed.x += sin(windTime * 9.0 + position.y * 23.0 + position.x * 3.0) * 0.007;`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D mapStone;\nuniform sampler2D mapCloth;')
      .replace(
        '#include <map_fragment>',
        THREE.ShaderChunk.map_fragment.replace(
          'vec4 tx = texture2D( map, vMapUv );',
          `vec4 tx = vMapUv.x > ${SKIN.plain - 200}.0 ? vec4( 0.5, 1.0, 0.0, 0.0 ) : vMapUv.x > ${SKIN.cloth - 150}.0 ? texture2D( mapCloth, vMapUv ) : vMapUv.x > ${SKIN.stone - 150}.0 ? texture2D( mapStone, vMapUv ) : texture2D( map, vMapUv );`,
        ),
      )
      .replace(
        '#include <opaque_fragment>',
        `if ( vMapUv.x > ${SKIN.fire - 400}.0 ) (outgoingLight = diffuseColor.rgb), (celShine = 1.0);\n#include <opaque_fragment>`,
      );
    if (extra) extra(sh);
  });
}
let SMALL = null,
  BIG = null,
  madeFor = ''; // the quality they were made for
function fresh() {
  if (madeFor !== Q.label) SMALL = BIG = null;
  madeFor = Q.label;
}
function smallMat() {
  fresh();
  if (SMALL) return SMALL;
  SMALL = stuff({ edge: linesOn() ? 0.005 : 0 }, 'thingsSmall', (sh) => {
    sh.uniforms.thFar = FOLD;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 mid;\nuniform float thFar;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nif (distance((modelMatrix * vec4(mid, 1.0)).xyz, cameraPosition) > thFar) transformed = mid;',
      );
  });
  SMALL.dispose = () => {};
  return SMALL;
}
function bigMat() {
  fresh();
  if (BIG) return BIG;
  BIG = stuff({ edge: linesOn() ? 0.008 : 0 }, 'thingsBig');
  BIG.dispose = () => {};
  return BIG;
}

const BUILT = store("rooms' things", 24); // a place's merged things, by place, what is left and the quality
/* The things of area `id` (and what was dropped there), as a group in the area's own frame. pos(t) gives a thing's place:
   [x, y, z] of its tile's middle plus its offset, in metres. ts: metres a tile. */
/* Small things lie on what is really under them: the rules know only about how high each kind of furniture is (content/things.js, `top`), the
   model knows exactly (heights.js). What was left on a bed stands on the floor at its foot: somebody sleeps there. */
function settle(t, x, y, z, stands) {
  for (const [f, geo, [fx, fy, fz]] of stands) {
    const dx = x - fx,
      dz = z - fz,
      s = Math.sin(f.ry || 0),
      c = Math.cos(f.ry || 0),
      lx = dx * c - dz * s,
      lz = dx * s + dz * c;
    if (Math.abs(lx) > 0.9 || Math.abs(lz) > 1.05) continue;
    const top = topOf(geo),
      h = top.at(lx, lz);
    if (h < 0.1 || h > t.h + 0.16 || h < t.h - 0.4) continue; // (not on this one, or on a shelf half way up it)
    if (!/^(bed|cot)$/.test(f.k)) return [x, fy + h - t.h, z];
    const a = Math.max(-0.3, Math.min(0.3, lx)),
      b = top.z1 + 0.17;
    return [fx + a * c + b * s, fy - t.h, fz - a * s + b * c];
  }
  return [x, y, z];
}
// Super Feline Mode (C9): a cat asleep on a bed (nearly always), and on many a table, chest, bench and rug: any
// furniture with a top big enough to curl up on and low enough to reach. Seeded by the thing, the same every time.
function catOn(list, t, geo, x, y, z, taken) {
  if (taken && taken.has(t.id)) return; // somebody is in it
  if (!geo.boundingBox) geo.computeBoundingBox();
  const b = geo.boundingBox,
    map = topOf(geo),
    top = Math.max(...[-0.12, 0, 0.12].flatMap((u) => [-0.12, 0, 0.12].map((v) => map.at(u, v)))), // where it is to lie, not the headboard's height
    wide = Math.min(b.max.x - b.min.x, b.max.z - b.min.z);
  if (!Number.isFinite(top) || top > 1.3 || wide < 0.42 || /chair|stool|pew|throne|coffin|anvil/.test(t.k)) return;
  const h = Math.abs((t.x * 73856093) ^ (t.y * 19349663) ^ (String(t.k).length * 83492791) ^ Math.round((t.px || 0) * 1000)),
    bed = /bed|cot|cradle/.test(t.k);
  if ((h % 100) / 100 > (bed ? 0.9 : 0.35)) return;
  list.push({ plain: true, g: curledCat(FURS[(h >> 7) % FURS.length]), x, y: y + top, z, ry: ((h >> 3) % 628) / 100 });
}
// the model of a thing that stands in area `id`, in the colours it has there
function geoOf(S, id, t) {
  const dye = dyeOf(S, id),
    own = dye && dye(t),
    mark = R.C.civ && S.civ ? (R.trait(S, 'affinity') || {}).color : undefined;
  return modelGeo(t.k, own === undefined || own === null ? colourOf(t, mark) : own, t.old, t, ownOf(S, id));
}
const thingsGroup = (...a) => whole(thingsG(...a));
function* thingsG(S, id, ts, pos, frame, list) {
  const left = list || R.thingsLeft(S, id),
    map = list ? null : R.mapOf(S, id),
    dropped = [];
  // things put down again lie where they were left, as they would on any floor
  for (const k in (map && map.depots) || {})
    map.depots[k].items.forEach((it, i) => {
      if (!it.thing) return;
      const a = i * 2.4 + 0.5;
      dropped.push(
        Object.assign(
          {
            x: +k % R.W,
            y: Math.floor(+k / R.W),
            px: (Math.cos(a) * 0.12 * 4) / ts,
            pz: (Math.sin(a) * 0.12 * 4) / ts,
            h: 0,
            ry: a,
            k: it.thing.k,
          },
          it.thing,
        ),
      );
    });
  if (!left.length && !dropped.length) return null;
  // (Super Feline Mode: a cat gets off the bed somebody goes to)
  const abed = feline() && !list ? R.peopleIn(S, id).filter((e) => e.w.pose === 'lie' && e.w.on) : [],
    taken = new Set(abed.map((e) => e.w.on.id));
  const key = [
    id,
    S.seed,
    left.length,
    dropped.length,
    Q.label,
    S.realm || '',
    S.gen ? JSON.stringify(S.gen) : '',
    frame,
    ts,
    feline() ? 'cat' + [...taken].join() : '',
    lookOn('furnish') ? '' : 'plain',
  ].join('|');
  let g = BUILT.get(key);
  if (!g) {
    const made = ownOf(S, id),
      dye = dyeOf(S, id), // the cloth in a house is in the colours of its people
      mark = R.C.civ && S.civ ? (R.trait(S, 'affinity') || {}).color : undefined,
      big = [],
      small = [];
    const all = left.concat(dropped).filter((t) => R.thingKind(t.k)),
      stands = [];
    for (const t of all)
      if (R.thingKind(t.k).fixed && R.thingKind(t.k).top) {
        stands.push([t, geoOf(S, id, t), pos(t)]);
        yield;
      }
    for (const t of all) {
      const kd = R.thingKind(t.k);
      let [x, y, z] = pos(t);
      if (!kd.fixed && t.h > 0.2) [x, y, z] = settle(t, x, y, z, stands);
      const own = dye && dye(t),
        geo = modelGeo(t.k, own === undefined || own === null ? colourOf(t, mark) : own, t.old, t, made);
      (kd.fixed ? big : small).push({ g: geo, x, y: y + (t.h || 0), z, ry: t.ry || 0 });
      // over a table, and over a rug people sit round, hangs a lamp of theirs
      if (
        made &&
        !t.old &&
        (/^(table|longtable)$/.test(t.k) || (t.big && !all.some((e) => e.k === 'table' && e.x === t.x && e.y === t.y)))
      )
        big.push({ g: ownGeo(OWN[made.skin].lamp, 'lamp', false, { x: t.x, y: t.y }, made), x, y, z, ry: t.ry || 0 });
      if (kd.fixed && feline()) catOn(big, t, geo, x, y + (t.h || 0), z, taken); // C9: a cat asleep on it, often
      yield;
    }
    g = new THREE.Group();
    g.userData.things = id;
    // a large place's things are cut into blocks, so that what is behind you is not drawn
    const cut = big.length + small.length > 60 ? ts * 9 : 0,
      split = (list) => {
        if (!cut) return [list];
        const by = new Map();
        for (const e of list) {
          const k = Math.floor(e.x / cut) + ',' + Math.floor(e.z / cut);
          (by.get(k) || by.set(k, []).get(k)).push(e);
        }
        return [...by.values()];
      };
    for (const list of big.length ? split(big) : []) {
      const m = new THREE.Mesh(merge(list), bigMat());
      g.add(m);
      yield;
      addOutline(m, 2, 30);
      yield;
    }
    for (const list of small.length ? split(small) : []) {
      g.add(new THREE.Mesh(merge(list), smallMat()));
      yield;
    }
    const parts = [];
    g.traverse((o) => parts.push(o));
    for (const o of parts) {
      o.frustumCulled = !!cut;
      if (!o.geometry) continue;
      share(o.geometry).dispose = () => {};
      yield;
    }
    BUILT.set(key, g);
  }
  FOLD.value = Q.lite ? 18 : (Q.outline || 0) >= 2 ? 40 : 28;
  if (g.parent) g.parent.remove(g);
  return g;
}
const stuffMat = bigMat;
// a model by itself, ready for stuffMat
const asThing = (g) =>
  g.userData.thing || (g.userData.thing = Object.assign(merge([{ g, x: 0, y: 0, z: 0, ry: 0 }]), { dispose() {} }));
export { asThing, geoOf, modelGeo, merge, stuffMat, thingsG, thingsGroup, MODELS as THING_MODELS };
