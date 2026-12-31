/* The people of the towns (commission 11): every building where somebody lives has a household, by name, age, trade and
   kin, and everyone in it has a day: they sleep in their beds, eat together, walk to work, stand at the well, sit by the
   fire. Content: content/residents.js. Switch: `residents` (off, the people at the doors and in the streets are the ones
   of townlife.js, as they were).

   Nobody is stored. Who lives where (peopleOf) comes from the seed, on a stream of its own; where a person is at any
   hour (whereIs) is worked out from the person and the time alone, so nothing runs while you are away and an old save's
   town has always been lived in. A storm is the one thing that changes a day: whoever would be out in it goes home.
   What passes between a person and you is kept: s.folk[town][person] = [trust, the day you last talked, talks, the day
   you last gave them something, 1 if they told you their signs, 1 if they told you a secret].

   A person: { id, town, home (building id), name, age: 'child' | 'grown' | 'old', role (words), job (an entry of the
   content's trades or keepers), keeper (the kind of door they keep) or null, seed, kin (their household) }.
   Where they are: { area (the town, a house, or null: out of sight), x, y (tile), px, pz (from its middle, in tiles),
   h (height), ry, pose, doing, awake, walking }. Nobody ever stands in anyone's way: people are not walls. */
import { C, FLOOR, H, W, WALL, byId, emit, idx, on, say, srand, stream } from './core.js';
import { allTowns, areaRec, curTown, groundOf, inTown, mapOf, townById } from './areas.js';
import { buildingsOf, houseLayout, interiorsOn } from './houses.js';
import { ABSENT, ACTIONS, LAST_ACTIONS, NOTES, TALK_MORE, HABITS, EMPTIES } from './hooks.js';
import { itemName } from './items.js';
import { gainXp } from './progress.js';
import { advance } from './systems.js';
import { rumour } from './townlife.js';
import { standsIn } from './stands.js';
import { PEOPLE, baseOf, sheetId } from './storeys.js';
import { thingKind } from './things.js';
import { isKnown, met, signChar, tellSigns, wordOf } from './script.js';

const X = () => C.residents;
const HM = 60;
const hourOf = (time) => ((((time + 6 * HM) % 1440) + 1440) % 1440) / HM; // the clock starts at six in the morning
const dayOf = (time) => Math.floor((time + 6 * HM) / 1440);
const hash = (...a) => {
  let h = 2166136261;
  for (const ch of a.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const pickBy = (list, h) => list[Math.floor(h * list.length) % list.length];

/* ---------- who lives here ---------- */
const TOWNS = new Map();
const HARD = ['dwarf', 'orc', 'stonekin', 'halfgiant', 'highlander', 'ghoulkin', 'scalekin'];
function townFolk(s, townId) {
  const t = townById(s, townId),
    map = t && s.areas[townId] && mapOf(s, townId);
  if (!map || !map.terrain) return null;
  const key = [s.seed, s.realm || '', townId].concat(EMPTIES.map((e) => e.key(s, townId))).join('|'),
    have = TOWNS.get(key);
  if (have && have.T === map.terrain) return have;
  const r = stream(s.seed, 'residents:' + townId),
    pick = (a) => a[Math.floor(r() * a.length)],
    F = {
      T: map.terrain,
      town: townId,
      people: [],
      by: {},
      homes: {},
      keeper: {},
      paths: new Map(),
      stands: standsIn(s, townId),
      indoors: interiorsOn(s, townId),
    },
    bs = buildingsOf(s, townId),
    race = byId(C.races, t.race),
    names = race.names.concat(X().names[HARD.some((h) => t.race.includes(h)) ? 'hard' : 'soft']),
    taken = new Set([t.elder, t.merchant]),
    site = (b) => (b.door && map.sites[idx(b.door.ox, b.door.oy)]) || {};
  for (const b of bs) if (site(b).name) taken.add(site(b).name);
  const nameOf = () => {
    for (let i = 0; i < 40; i++) {
      const n = pick(names);
      if (!taken.has(n)) return taken.add(n), n;
    }
    return pick(names) + ' the Younger';
  };
  const trades = X().trades,
    total = trades.reduce((a, e) => a + e.w, 0),
    trade = () => {
      let q = r() * total;
      for (const e of trades) if ((q -= e.w) < 0) return e;
      return trades[0];
    };
  const add = (home, i, o) => {
    const p = Object.assign({ id: home.id.split(':').pop() + '.' + i, town: townId, home: home.id, keeper: null }, o);
    p.seed = Math.floor(r() * 1e9);
    F.people.push(p);
    F.by[p.id] = p;
    (F.homes[home.id] = F.homes[home.id] || []).push(p);
    if (p.keeper) F.keeper[p.keeper] = p;
    return p;
  };
  // the keepers of doors live over their work, or in one of the town's houses if there is one free
  const lived = bs.filter(
      (b) => b.kind === 'house' && (F.indoors ? !houseLayout(s, townId, b).empty : !EMPTIES.some((e) => e.of(s, townId, b))),
    ),
    free = lived.slice(),
    ROOMY = ['elder', 'inn', 'healer', 'shop', 'trainer'];
  for (const b of bs) {
    if (b.kind === 'house' || !X().keepers[b.kind]) continue;
    const roomy = ROOMY.includes(b.kind),
      home = roomy || free.length < 2 ? b : free.shift(),
      name = b.kind === 'elder' ? t.elder : b.kind === 'shop' ? t.merchant : site(b).name || nameOf(),
      job = X().keepers[b.kind];
    family(home, { name, age: b.kind === 'elder' ? 'old' : 'grown', job, keeper: b.kind, work: b.id, role: job.name });
  }
  for (const b of free) {
    const job = trade();
    family(b, { name: nameOf(), age: 'grown', job, role: job.name });
  }
  // the head of a house, and who else is in it
  function family(home, head) {
    const h = add(home, 0, head),
      small = head.keeper && head.keeper !== 'inn' && home.id === head.work;
    h.rel = 'head';
    let i = 1;
    if (r() < (small ? 0.35 : 0.8)) {
      const job = head.keeper === 'inn' ? head.job : trade();
      add(home, i++, {
        name: nameOf(),
        age: h.age,
        rel: 'spouse',
        job,
        role: head.keeper === 'inn' ? 'who cooks at the inn' : job.name,
      });
    }
    if (h.age !== 'old')
      for (let n = small ? Math.floor(r() * 2) : Math.floor(r() * 3.2); n > 0; n--)
        add(home, i++, { name: nameOf(), age: 'child', rel: 'child', job: null, role: 'a child' });
    if (r() < (small ? 0.12 : 0.34))
      add(home, i++, {
        name: nameOf(),
        age: 'old',
        rel: 'parent',
        job: X().elders[0],
        role: pick(['an old woman', 'an old man']),
      });
  }
  // somebody walks the streets at night where there is something to watch
  if (['town', 'city'].includes(t.size) || map.walled || t.walled) {
    const g =
      F.people.find((p) => p.age === 'grown' && !p.keeper && p.rel === 'head') ||
      F.people.find((p) => p.age === 'grown' && !p.keeper);
    if (g) (g.job = byId(trades, 'watch')), (g.role = 'the watch');
  }
  // every town has somebody who can teach a first sign of use
  for (const p of F.people) {
    p.kin = F.homes[p.home];
    p.signs = [];
    if (p.age !== 'child' && p.job) {
      const chance = p.age === 'old' ? 0.7 : 0.4;
      if (hash(p.seed, 'knows') < chance) p.signs = p.job.signs.slice(0, 1 + Math.floor(hash(p.seed, 'signs') * 3));
    }
  }
  if (!F.people.some((p) => p.signs.length)) {
    const p = F.people.find((q) => q.age !== 'child' && q.job);
    if (p) p.signs = p.job.signs.slice(0, 2);
  }
  if (TOWNS.size > 12) TOWNS.delete(TOWNS.keys().next().value);
  TOWNS.set(key, F);
  return F;
}
const peopleOf = (s, townId) => {
  const F = townFolk(s, townId);
  return F ? F.people : [];
};
PEOPLE.of = peopleOf;
const personById = (s, townId, id) => {
  const F = townFolk(s, townId);
  return (F && F.by[id]) || null;
};
// "my sister's boy" is more than a family of the seed can bear: what p calls q
function kinWord(p, q) {
  if (p.home !== q.home) return q.name;
  const f = hash(q.seed, 'g') < 0.5;
  if (q.rel === 'child')
    return p.rel === 'child'
      ? (f ? 'my sister ' : 'my brother ') + q.name
      : p.rel === 'parent'
        ? 'little ' + q.name
        : 'my ' + (f ? 'girl ' : 'boy ') + q.name;
  if (p.rel === 'child')
    return q.rel === 'parent'
      ? q.role === 'an old woman'
        ? 'Gran'
        : 'Grandad'
      : q.rel === 'head'
        ? f
          ? 'my mother'
          : 'my father'
        : f
          ? 'my mother'
          : 'my da';
  if (q.rel === 'parent') return q.role === 'an old woman' ? 'my mother' : 'my old father';
  if (p.rel === 'parent') return 'my ' + (f ? 'daughter ' : 'son ') + q.name;
  return 'my ' + pickBy(['better half', 'dear', 'other half'], hash(p.home)) + ' ' + q.name;
}

/* ---------- the places a day is spent in ---------- */
/* What a house offers: { beds, seats (at a table), hearth, work, stand }, each a list of places { x, y, px, pz, h, ry,
   pose }. Worked out from its furniture (houses.js), the same every time. */
const SPOTS = new WeakMap();
const TS = 1.3; // metres to a house tile
function spotsOf(L) {
  if (SPOTS.has(L)) return SPOTS.get(L);
  const out = { beds: [], table: [], hearth: [], work: {}, stand: [], pallets: [] },
    th = L.things || [],
    floor = (k) => k >= 0 && k < W * H && L.terrain[k] === FLOOR,
    busy = new Set(),
    doorways = new Set(L.open.map((o) => o[0]));
  for (const t of th)
    if (thingKind(t.k).fixed && !['rug', 'chair', 'stool', 'bench', 'pew', 'icon', 'cobweb'].includes(t.k))
      busy.add(idx(t.x, t.y));
  const from = (t, f, a, more) => {
      // f metres before the piece and a to its side, as a tile and an offset from its middle
      const X0 = t.x + 0.5 + t.px + (Math.sin(t.ry) * f + Math.cos(t.ry) * a) / TS,
        Y0 = t.y + 0.5 + t.pz + (Math.cos(t.ry) * f - Math.sin(t.ry) * a) / TS,
        x = Math.floor(X0),
        y = Math.floor(Y0);
      return Object.assign({ x, y, px: X0 - x - 0.5, pz: Y0 - y - 0.5, h: 0, ry: t.ry + Math.PI, pose: 'stand' }, more);
    },
    // on the floor, out of the doorways, and not where another piece stands (a stool before the fire)
    solid = th.filter((t) => thingKind(t.k).fixed && !['rug', 'icon', 'cobweb', 'tapestry', 'curtain'].includes(t.k)),
    can = (q, own) =>
      floor(idx(q.x, q.y)) &&
      !doorways.has(idx(q.x, q.y)) &&
      !solid.some((t) => t !== own && Math.hypot(t.x + t.px - q.x - q.px, t.y + t.pz - q.y - q.pz) * TS < 0.42);
  const tables = th.filter((t) => t.k === 'table' || t.k === 'longtable');
  for (const t of th) {
    if (t.taken) continue; // (storeys.js)
    if (t.k === 'bed') {
      out.beds.push(
        from(t, 0, 0.235, {
          h: 0.55,
          ry: t.ry,
          pose: 'lie',
          on: t,
          alone: from(t, 0, 0, { h: 0.55, ry: t.ry, pose: 'lie', on: t }),
        }),
        from(t, 0, -0.235, { h: 0.55, ry: t.ry, pose: 'lie', on: t, second: 1 }),
      );
    } else if (t.k === 'cot') out.beds.push(from(t, 0, 0, { h: 0.45, ry: t.ry, pose: 'lie', on: t }));
    else if (['chair', 'stool', 'bench'].includes(t.k)) {
      // a seat faces its table, if there is one near
      const tx = t.x + t.px,
        tz = t.y + t.pz,
        tb = tables.map((b) => [Math.hypot(b.x + b.px - tx, b.y + b.pz - tz), b]).sort((a, b) => a[0] - b[0])[0],
        near = tb && tb[0] < 2.2,
        ry = near
          ? t.k === 'bench'
            ? t.ry + (Math.sin(t.ry) * (tb[1].x + tb[1].px - tx) + Math.cos(t.ry) * (tb[1].y + tb[1].pz - tz) < 0 ? Math.PI : 0)
            : t.ry
          : t.ry,
        h = thingKind(t.k).top;
      const at = (a) => from(t, 0, a, { h, ry, pose: 'sit', on: t });
      const list = t.k === 'bench' ? [at(0.3), at(-0.3)] : [at(0)];
      (near ? out.table : out.hearth).push(...list);
    } else if (t.k === 'hearth' || t.k === 'stove') {
      for (const a of [0.55, -0.55]) {
        const q = from(t, 1.15, a, { pose: 'warm' });
        if (can(q, t)) out.hearth.push(q);
      }
    }
    if (
      [
        'forge',
        'anvil',
        'bench_w',
        'loom',
        'wheel',
        'counter',
        'altar',
        'lectern',
        'bookcase',
        'shelf',
        'rack',
        'stove',
        'cupboard',
        'barrel',
        'table',
      ].includes(t.k)
    ) {
      const q = from(t, t.k === 'anvil' || t.k === 'lectern' ? 0.7 : t.k === 'table' ? 0.95 : 0.85, 0, { pose: 'work' });
      if (can(q, t)) (out.work[t.k] = out.work[t.k] || []).push(q);
    }
  }
  for (let k = 0; k < W * H; k++) {
    if (!floor(k) || doorways.has(k) || busy.has(k)) continue;
    const x = k % W,
      y = Math.floor(k / W);
    // not in a doorway, nor the tile before one: nobody is ever in the way in
    if ([...doorways].some((d) => Math.abs((d % W) - x) + Math.abs(Math.floor(d / W) - y) <= 1)) continue;
    out.stand.push({ x, y, px: 0, pz: 0, h: 0, ry: ((x * 7 + y * 13) % 8) * 0.785, pose: 'stand', room: L.cells[k] });
  }
  // where a pallet can be laid: two free tiles in a row in one room, clear of every chair and of every other pallet
  const open = new Map(out.stand.map((q) => [idx(q.x, q.y), q])),
    laid = new Set(),
    clear = (x, y, along) =>
      !solid.some((t) => {
        const a = Math.abs(t.x + t.px - x) * TS,
          b = Math.abs(t.y + t.pz - y) * TS;
        return a < (along ? 1.25 : 0.75) && b < (along ? 0.75 : 1.25);
      }),
    // nor where somebody stands to warm their hands before they go to bed themselves (unless there is nowhere else)
    warm = out.hearth.filter((h) => h.pose === 'warm'),
    trod = (x, y, along) =>
      warm.some(
        (h) => Math.abs(h.x + h.px - x) * TS < (along ? 1.25 : 0.7) && Math.abs(h.y + h.pz - y) * TS < (along ? 0.7 : 1.25),
      );
  for (const again of [false, true])
    for (const [k, q] of again && out.pallets.length ? [] : open)
      for (const [dx, dy] of [
        [0, 1],
        [1, 0],
      ]) {
        const e = k + dx + dy * W,
          r = open.get(e);
        if (laid.has(k) || laid.has(e) || !r || r.room !== q.room || !clear(q.x + dx / 2, q.y + dy / 2, dx)) continue;
        if (!again && trod(q.x + dx / 2, q.y + dy / 2, dx)) continue;
        laid.add(k).add(e);
        out.pallets.push({ x: q.x, y: q.y, px: dx / 2, pz: dy / 2, h: 0, ry: dx ? Math.PI / 2 : 0, pose: 'lie', pallet: 1 });
      }
  SPOTS.set(L, out);
  return out;
}
/* ...and of a building with several floors, all of them together, the ground floor's first; those of another floor say which (up) */
const ALL = new WeakMap();
function spotsIn(L) {
  if (!L.floors) return spotsOf(L);
  if (ALL.has(L)) return ALL.get(L);
  const out = { beds: [], table: [], hearth: [], work: {}, stand: [], pallets: [] };
  for (const n of Object.keys(L.floors).sort((a, b) => Math.abs(a) - Math.abs(b))) {
    if (L.floors[n].sky) continue;
    const q = spotsOf(L.floors[n]),
      up = (e) => (+n ? Object.assign({}, e, { up: +n }, e.alone ? { alone: Object.assign({}, e.alone, { up: +n }) } : null) : e);
    for (const k of ['beds', 'table', 'hearth', 'stand', 'pallets']) if (k !== 'stand' || !+n) out[k].push(...q[k].map(up));
    for (const k in q.work) (out.work[k] = out.work[k] || []).push(...q.work[k].map(up));
  }
  ALL.set(L, out);
  return out;
}
// the open ground of a town where people stand about: round the well, in the square, by a door
function yardOf(s, F) {
  if (F.yard) return F.yard;
  const m = mapOf(s, F.town),
    taken = standsIn(s, F.town),
    c = 18,
    G = groundOf(s.areas[F.town]), // (nobody idles out on the common)
    clear = (x, y) => {
      const k = idx(x, y);
      if (x < 1 || y < 1 || x > W - 2 || y > H - 2 || Math.min(x, y) < G.lo || Math.max(x, y) > G.hi || m.terrain[k] !== FLOOR)
        return false;
      const st = m.sites[k];
      if ((st && st.kind !== 'folk') || taken.has(k)) return false;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const st2 = m.sites[idx(x + dx, y + dy)];
        if (st2 && !['folk', 'well', 'grave'].includes(st2.kind)) return false; // never before a door
      }
      return !F.doors.has(k);
    };
  F.doors = new Set();
  for (const b of buildingsOf(s, F.town)) F.doors.add(idx(b.door.ox, b.door.oy)).add(idx(b.door.x, b.door.y));
  const well = [],
    square = [],
    street = [],
    gate = [],
    graves = [];
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      if (!clear(x, y)) continue;
      const d = Math.max(Math.abs(x - c), Math.abs(y - c)),
        q = { x, y, px: 0, pz: 0, h: 0, ry: Math.atan2(c - x, c - y), pose: 'stand' };
      if (d === 1) well.push(Object.assign(q, { px: (c - x) * 0.3, pz: (c - y) * 0.3 }));
      else if (d <= 4) square.push(q);
      else if (Math.abs(x - c) <= 1 && y > 27) gate.push(q);
      else if (Math.abs(x - c) <= 1 || Math.abs(y - c) <= 1) street.push(q);
      if ([idx(x + 1, y), idx(x - 1, y)].some((k) => m.sites[k] && m.sites[k].kind === 'grave')) graves.push(q);
    }
  F.yard = {
    well,
    square: square.length ? square : well,
    street: street.length ? street : square,
    gate: gate.length ? gate : street,
    graves,
  };
  return F.yard;
}
/* The way through a town's streets from one tile to another: a list of tiles, the shortest there is. Kept, since the
   same people walk the same ways every day. */
function pathOf(F, a, b) {
  const key = a + '>' + b;
  if (F.paths.has(key)) return F.paths.get(key);
  // the distances to b, kept too: most ways lead to a few doors
  F.fields = F.fields || new Map();
  let D = F.fields.get(b);
  if (!D) {
    D = new Int16Array(W * H).fill(-1);
    D[b] = 0;
    const q = [b];
    for (let i = 0; i < q.length; i++) {
      const k = q[i],
        x = k % W;
      for (const n of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W])
        if (n >= 0 && n < W * H && D[n] < 0 && F.T[n] !== WALL && !F.stands.has(n)) (D[n] = D[k] + 1), q.push(n);
    }
    F.fields.set(b, D);
  }
  const out = [a];
  if (D[a] >= 0)
    for (let k = a; k !== b; ) {
      const x = k % W,
        n = [k - W, k + W, x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1].filter((j) => j >= 0 && j < W * H && D[j] === D[k] - 1);
      k = n.includes(2 * k - out[out.length - 2]) ? 2 * k - out[out.length - 2] : n[0]; // straight on where it can
      out.push(k);
    }
  else out.push(b);
  F.paths.set(key, out);
  return out;
}

/* ---------- a day ---------- */
const STEP = 0.5; // minutes to a tile of street, the same as yours
/* A person's day d as a list of [hour it starts, what they do], from the hour they wake. What: 'sleep', 'meal', 'work',
   'hearth', 'well', 'square', 'inn', 'play', 'home', 'watch'. */
function planOf(s, p, d) {
  if (p.plan && p.plan.d === d) return p.plan.list;
  const j = (k, spread) => (hash(p.seed, d, k) - 0.5) * 2 * spread, // a little different every day
    house = (k, spread) => (hash(p.home, d, k) - 0.5) * 2 * spread, // the household keeps its hours together
    up = 6.3 + house('up', 0.5),
    supper = 18.9 + house('supper', 0.4),
    bed = 21.6 + house('bed', 0.5),
    job = p.job || {},
    list = [];
  if (job.id === 'watch') {
    // he sleeps by day, eats with the rest, and walks at night
    list.push(
      [5.5 + j('in', 0.3), 'sleep'],
      [14 + j('up', 0.5), 'home'],
      [16 + j('sq', 0.5), 'square'],
      [supper, 'meal'],
      [supper + 0.8, 'hearth'],
      [20.6, 'watch'],
    );
  } else if (p.keeper) {
    const [from, to] = X().hours[p.keeper],
      open = p.keeper === 'inn' ? 6 : from,
      close = p.keeper === 'inn' ? 23.5 : to,
      wake = Math.min(up, open - 0.6);
    list.push([wake, 'meal'], [open - 0.25, 'work']);
    if (p.keeper === 'inn') list.push([close, 'sleep']);
    else {
      list.push([close, 'home']);
      if (supper > close + 0.2) list.push([supper, 'meal']);
      list.push([Math.max(supper, close) + 0.9, 'hearth'], [bed + j('bed', 0.3), 'sleep']);
    }
  } else if (p.age === 'child') {
    list.push(
      [up + 0.2, 'meal'],
      [7.6 + j('a', 0.4), hash(p.seed, d, 'chore') < 0.5 ? 'well' : 'home'],
      [9 + j('b', 0.5), 'play'],
    );
    list.push([12.2 + house('noon', 0.2), 'meal'], [13 + j('c', 0.3), hash(p.seed, d, 'pm') < 0.3 ? 'home' : 'play']);
    list.push([17.6 + j('e', 0.3), 'home'], [supper, 'meal'], [supper + 0.8, 'hearth'], [bed - 1.2 + j('bed', 0.3), 'sleep']);
  } else if (p.age === 'old') {
    list.push(
      [up - 0.7, 'hearth'],
      [up + 0.2, 'meal'],
      [8.5 + j('a', 0.6), 'home'],
      [10 + j('b', 0.5), hash(p.seed, d, 'am') < 0.6 ? 'square' : 'home'],
    );
    list.push(
      [12.2 + house('noon', 0.2), 'meal'],
      [13 + j('c', 0.3), 'hearth'],
      [15.5 + j('d', 0.6), hash(p.seed, d, 'pm') < 0.4 ? 'well' : 'home'],
    );
    list.push([17 + j('e', 0.3), 'hearth'], [supper, 'meal'], [supper + 0.8, 'hearth'], [bed - 0.6 + j('bed', 0.3), 'sleep']);
  } else {
    const away = job.where === 'away',
      out = hash(p.seed, d, 'eve');
    list.push([up, 'meal'], [up + 0.8 + j('go', 0.2), 'work']);
    if (!away) list.push([12.2 + house('noon', 0.2), 'meal'], [13 + j('c', 0.2), 'work']);
    list.push([17.2 + j('e', 0.4), out < 0.35 ? 'well' : out < 0.65 ? 'square' : 'home'], [supper, 'meal']);
    list.push(
      [supper + 0.8, hash(p.seed, d, 'inn') < (p.rel === 'head' ? 0.3 : 0.18) ? 'inn' : 'hearth'],
      [bed + j('bed', 0.3), 'sleep'],
    );
  }
  // a late supper puts the evening off: each thing begins after the one before it, and a day always ends in bed
  for (let i = 1; i < list.length; i++) list[i][0] = Math.max(list[i][0], list[i - 1][0] + 0.25);
  for (const f of HABITS) for (const e of f.plan(s, p.town, p, d) || []) between(list, e);
  p.plan = { d, list };
  return list;
}
// Something that has its own hour, put into a day: what they were at goes on after it, unless the next thing has begun.
function between(list, [from, to, what]) {
  const WALK = 0.6; // hours: nobody is sent on while still on the way to something else
  let was = null;
  for (const e of list) if (e[0] < to) was = e[1];
  const before = list.filter((e, i) => e[0] < from && (i === 0 || e[0] <= from - WALK)),
    rest = list.filter((e) => e[0] >= to);
  if (!before.length || was === null) return; // not up yet
  if (!rest.length || rest[0][0] > to + WALK) rest.unshift([to, was]);
  list.splice(0, list.length, ...before, [from, what], ...rest);
}
const WORDS = {
  sleep: 'asleep',
  meal: 'at the table',
  work: 'at work',
  hearth: 'by the fire',
  well: 'at the well',
  square: 'in the square',
  inn: 'at the inn',
  play: 'at play',
  home: 'at home',
  watch: 'on watch',
  away: 'out in the fields',
};
const wordFor = (what) => WORDS[what] || HABITS.map((f) => f.word(what)).find(Boolean);
// Where one thing is done: { at (the town tile it is at, or the door it is behind), spot, area }.
function placeOf(s, F, p, what, d) {
  const inHouse = (id, spot, doing) => {
      const b = F.house(id);
      return {
        at: idx(b.door.ox, b.door.oy),
        area: F.indoors ? (spot && spot.up ? sheetId(id, spot.up) : id) : null,
        spot,
        doing,
      };
    },
    yard = yardOf(s, F),
    n = p.kin.indexOf(p),
    out = (list, doing, pose) => {
      const q = pickBy(list, hash(p.seed, d, what));
      return { at: idx(q.x, q.y), area: F.town, spot: pose ? Object.assign({}, q, { pose }) : q, doing };
    };
  F.house =
    F.house ||
    ((id) => {
      F.houses = F.houses || new Map(buildingsOf(s, F.town).map((b) => [b.id, b]));
      return F.houses.get(id);
    });
  const L = (id) => (F.indoors ? houseLayout(s, F.town, F.house(id)) : null),
    S = (id) => (F.indoors ? spotsIn(L(id)) : { beds: [], table: [], hearth: [], work: {}, stand: [], pallets: [] }),
    stand = (sp, k, more) => {
      const c = sp.stand.length
        ? sp.stand[Math.floor(hash(p.seed, k) * sp.stand.length)]
        : { x: 18, y: 18, px: 0, pz: 0, h: 0, ry: 0 };
      return Object.assign({}, c, more);
    };
  const home = S(p.home);
  if (what === 'sleep') {
    // the grown share the first bed, the rest take the others; with no bed left, a pallet on the floor
    const order = p.kin
        .slice()
        .sort((a, b) => (a.age === 'child') - (b.age === 'child') || (a.rel === 'parent') - (b.rel === 'parent')),
      i = order.indexOf(p),
      pair = p.kin.some((q) => q.rel === 'spouse');
    const beds = home.beds.filter((b) => !b.second || pair);
    // two to a bed only for the pair, and for children
    const floor = home.pallets.length && home.pallets[(i - beds.length) % home.pallets.length],
      spot = (!pair && beds[i] && beds[i].alone) || beds[i] || floor || stand(home, 'pallet' + n, { pose: 'lie', pallet: 1 });
    return inHouse(p.home, spot, what);
  }
  if (what === 'meal')
    return inHouse(p.home, home.table[n] || home.hearth[n] || stand(home, 'meal' + n, { pose: 'feast' }), what);
  if (what === 'hearth') return inHouse(p.home, home.hearth[n] || home.table[n] || stand(home, 'fire' + n), what);
  if (what === 'home') {
    const w = ['stove', 'table', 'shelf', 'cupboard', 'barrel', 'loom'].flatMap((k) => home.work[k] || []);
    return inHouse(
      p.home,
      w.length && p.age !== 'child' ? w[Math.floor(hash(p.seed, d, 'home') * w.length)] : stand(home, 'home' + d),
      what,
    );
  }
  if (what === 'well') return out(yard.well, 'well', hash(p.seed, d) < 0.6 ? 'carry' : 'stand');
  if (what === 'square') return out(yard.square, 'square');
  if (what === 'play') return out(yard.square, 'play', 'play');
  if (what === 'watch') return { at: watchWay(s, F)[0], area: F.town, spot: null, doing: 'watch' };
  if (what === 'inn') {
    const i = F.keeper.inn;
    if (!i) return inHouse(p.home, home.hearth[n] || stand(home, 'fire' + n), 'hearth');
    const sp = S(i.work),
      seats = sp.table.concat(sp.hearth);
    return inHouse(i.work, seats.length ? seats[Math.floor(hash(p.seed, d, 'seat') * seats.length)] : stand(sp, 'inn'), 'inn');
  }
  for (const f of HABITS) {
    const o = f.where(s, p.town, p, what, d);
    if (!o) continue;
    if (o.place) return o.place; // (on some floor of the great building: storeys.js)
    if (o.at === 'square') return out(yard.square, what, o.pose);
    // before their own door, each a step or two to the side of it, so that nobody stands in the way in
    const b = F.house(p.home),
      along = b.door.side === 'n' || b.door.side === 's',
      T = F.T,
      free = [1, -1, 2, -2, 3, -3]
        .map((k) => [b.door.ox + (along ? k : 0), b.door.oy + (along ? 0 : k)])
        .filter(([x, y]) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && T[idx(x, y)] === FLOOR && !F.doors.has(idx(x, y)));
    if (!free.length) return out(yard.square, what, o.pose);
    const [x, y] = free[n % free.length];
    return {
      at: idx(x, y),
      area: F.town,
      doing: what,
      spot: { x, y, px: 0, pz: 0, h: 0, ry: hash(p.seed, d) * 6.283, pose: o.pose },
    };
  }
  // work
  if (p.keeper || (p.job === X().keepers.inn && F.keeper.inn)) {
    const id = p.work || F.keeper.inn.work,
      sp = S(id),
      kinds = {
        smith: ['anvil', 'forge'],
        shop: ['counter', 'shelf'],
        inn: ['counter', 'barrel', 'stove'],
        temple: ['altar'],
        mapmaker: ['lectern', 'table', 'bookcase'],
        healer: ['table', 'shelf', 'stove'],
        elder: ['lectern', 'table'],
        trainer: ['rack', 'table'],
        stable: ['barrel', 'rack'],
      }[p.keeper || 'inn'],
      w = kinds.flatMap((k) => sp.work[k] || []),
      first = p.keeper ? w[0] : w[w.length - 1];
    if (p.keeper === 'elder' && sp.table.length) return inHouse(id, sp.table[0], 'work');
    return inHouse(id, first ? Object.assign({}, first, { pose: p.job.pose }) : stand(sp, 'work', { pose: p.job.pose }), 'work');
  }
  const w = p.job.where;
  if (w === 'away') return { at: idx(18, H - 1), area: null, spot: null, doing: 'away' };
  if (w === 'well') return out(yard.well, 'work', 'work');
  if (w === 'square')
    return out(yard.graves.length && p.job.id === 'gravedigger' ? yard.graves : yard.square, 'work', p.job.pose);
  if (w === 'street' || w === 'gate') return out(yard[w], 'work', p.job.pose);
  const list = ['loom', 'wheel', 'bench_w', 'table', 'shelf'].flatMap((k) => home.work[k] || []);
  return inHouse(p.home, list[0] || stand(home, 'work', { pose: 'work' }), 'work');
}
// Where a person is at a time: see the top of the file. Only the seed and the time matter.
function whereIs(s, p, time) {
  const F = townFolk(s, p.town),
    t = time === undefined ? s.time : time;
  let d = dayOf(t),
    h = hourOf(t),
    list = planOf(s, p, d),
    i = list.length - 1;
  while (i >= 0 && list[i][0] > h) i--;
  let start,
    what,
    before,
    d0 = d;
  if (i < 0) {
    // still yesterday's last thing
    d0 = d - 1;
    list = planOf(s, p, d0);
    i = list.length - 1;
    h += 24;
  }
  [start, what] = list[i];
  before = i > 0 ? [list[i - 1][1], d0] : [planOf(s, p, d0 - 1).slice(-1)[0][1], d0 - 1];
  p.plan = null; // (one day is kept at a time; asking about the day before may have changed it)
  const memo = p.places || (p.places = new Map()),
    place = (w, day) => {
      const k = w + day;
      if (!memo.has(k)) {
        if (memo.size > 24) memo.clear();
        memo.set(k, placeOf(s, F, p, w, day));
      }
      return memo.get(k);
    };
  const to = place(what, d0),
    since = (h - start) * HM; // minutes since they set out
  let from = place(before[0], before[1]);
  if (before[0] === 'watch') {
    // from wherever the round had got to
    const began = planOf(s, p, before[1]).find((e) => e[1] === 'watch')[0];
    p.plan = null;
    from = Object.assign({}, from, { at: roundAt(s, F, p, (start + (d0 - before[1]) * 24 - began) * HM) });
  }
  if (from.at !== to.at || from.area !== to.area) {
    const way = pathOf(F, from.at, to.at),
      n = Math.floor(since / STEP);
    if (n < way.length - 1) {
      const a = way[n],
        b = way[n + 1];
      return {
        area: F.town,
        x: a % W,
        y: Math.floor(a / W),
        px: 0,
        pz: 0,
        h: 0,
        ry: Math.atan2((b % W) - (a % W), Math.floor(b / W) - Math.floor(a / W)),
        pose: from.doing === 'well' || to.doing === 'well' ? 'carry' : 'walk',
        doing: 'walk',
        to: to.doing,
        awake: true,
        walking: true,
      };
    }
  }
  if (what === 'watch') {
    // round and round the streets, a tile a minute or so
    const a = roundAt(s, F, p, since);
    return {
      area: F.town,
      x: a % W,
      y: Math.floor(a / W),
      px: 0,
      pz: 0,
      h: 0,
      ry: 0,
      pose: 'lamp',
      doing: 'watch',
      awake: true,
      walking: true,
    };
  }
  const q = to.spot || { x: to.at % W, y: Math.floor(to.at / W), px: 0, pz: 0, h: 0, ry: 0, pose: 'stand' };
  return Object.assign({}, q, {
    area: to.area,
    doing: to.doing,
    awake: what !== 'sleep',
    walking: false,
    pose: what === 'meal' && q.pose === 'sit' ? 'eat' : q.pose,
  });
}
// where the watch has got to, so many minutes after setting out from home
function roundAt(s, F, p, mins) {
  const way = watchWay(s, F),
    b = F.house(p.home),
    lead = (pathOf(F, idx(b.door.ox, b.door.oy), way[0]).length - 1) * STEP;
  return way[Math.floor(Math.max(0, mins - lead) / 1.5) % way.length];
}
function watchWay(s, F) {
  if (F.watch) return F.watch;
  const y = yardOf(s, F),
    far = (dx, dy) => y.street.slice().sort((a, b) => b.x * dx + b.y * dy - (a.x * dx + a.y * dy))[0] || y.square[0],
    pts = [far(0, -1), far(1, 0), far(0, 1), far(-1, 0)].map((q) => idx(q.x, q.y)),
    out = [];
  pts.forEach((a, i) => out.push(...pathOf(F, a, pts[(i + 1) % 4]).slice(0, -1)));
  return (F.watch = out.length ? out : [idx(18, 20)]);
}
// Where a person is now: their day, but nobody stays out in a storm.
// Somewhere else altogether: on the road with you (company.js).
const gone = (s, p) => ABSENT.some((f) => f(s, p));
const AWAY = {
  area: null,
  x: 18,
  y: H - 1,
  px: 0,
  pz: 0,
  h: 0,
  ry: 0,
  pose: 'stand',
  doing: 'away',
  awake: true,
  walking: false,
};
function nowAt(s, p) {
  if (gone(s, p)) return AWAY;
  const w = whereIs(s, p, s.time);
  if (s.woken && s.woken.who === p.town + '|' + p.id && s.time < s.woken.until && !w.awake)
    return Object.assign({}, atHome(s, p, 'home'), { woken: 1 });
  if (s.weather && s.weather.storm && w.area === p.town && w.doing !== 'watch' && !(w.walking && w.to === 'sleep'))
    return atHome(s, p, 'hearth');
  return w;
}
function atHome(s, p, what) {
  const F = townFolk(s, p.town),
    q = placeOf(s, F, p, what, dayOf(s.time));
  return Object.assign({}, q.spot, { area: q.area, doing: q.doing, awake: true, walking: false });
}
/* Everybody in an area now: [{ p, w }]. The view asks each time it draws, so the last answer is kept. */
let LAST = null;
function peopleIn(s, area) {
  const rec = s.areas[area],
    townId = rec
      ? rec.kind === 'town'
        ? area
        : rec.kind === 'house'
          ? rec.town
          : null
      : area.startsWith('h:')
        ? area.slice(2, area.lastIndexOf(':'))
        : null;
  if (!townId) return [];
  const key = [
    s.seed,
    s.realm || '',
    townId,
    s.time,
    s.weather && s.weather.storm,
    s.woken ? s.woken.until : '',
    s.company && s.company.length ? s.company[0].id : '',
    (s.homes || []).map((h) => (h.folk || []).map((q) => q.id).join()).join(), // (those who live with you: companions.js)
    (s.lost || []).length,
  ].join('|');
  if (!LAST || LAST.key !== key || LAST.T !== (townFolk(s, townId) || {}).T)
    LAST = { key, T: (townFolk(s, townId) || {}).T, all: peopleOf(s, townId).map((p) => ({ p, w: nowAt(s, p) })) };
  return LAST.all.filter((e) => e.w.area === area);
}

// Does anybody live or work in this house?
const livedIn = (s, id) => {
  const rec = s.areas[id],
    F = rec && rec.kind === 'house' && townFolk(s, rec.town);
  return !!F && F.people.some((p) => p.home === baseOf(id) || p.work === baseOf(id));
};

/* ---------- doors that are shut ---------- */
const keeperOf = (s, townId, kind) => {
  const F = townFolk(s, townId);
  return (F && F.keeper[kind]) || null;
};
// Is the door of a kind open now: 'open', 'shut' (nobody at work: they may be woken), or null if nobody keeps it.
function doorNow(s, townId, kind) {
  const p = keeperOf(s, townId, kind);
  if (!p) return null;
  if (kind === 'inn') return 'open';
  if (s.woken && s.woken.kind === kind && s.woken.who === p.town + '|' + p.id && s.time < s.woken.until) return 'open';
  const w = nowAt(s, p),
    [from, to] = X().hours[kind],
    h = hourOf(s.time);
  return (h >= from && h < to) || (w.awake && w.doing === 'work') ? 'open' : 'shut';
}
const clockWord = (h) => {
  const n = Math.floor(h);
  return (n > 12 ? n - 12 : n) + (h % 1 ? ' and a half' : '');
};
const NAMES = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
const hourWord = (h) => (h % 1 ? 'half past ' : '') + NAMES[Math.floor(h) % 12];
const KNOCK = 2; // coin, for getting somebody out of bed
/* Knock at a shut door: whoever keeps it gets up, for a little coin or a little of their good will, and it is open for
   an hour. The merchant will not (the inn has wood, and the shop opens in the morning), but nobody is ever left without
   the elder, a healer, a bed, water or fire. */
function knock(s, kind) {
  const t = curTown(s),
    p = keeperOf(s, townIdOf(t), kind);
  if (!p || s.over || doorNow(s, townIdOf(t), kind) !== 'shut') return false;
  advance(s, 5, 'rest');
  if (s.over) return true;
  const w = nowAt(s, p);
  if (kind !== 'elder' && kind !== 'healer') {
    say(s, p.name + ' calls through the shutter: "We open at ' + hourWord(X().hours[kind][0]) + '. Go to bed."');
    return true;
  }
  s.woken = { who: p.town + '|' + p.id, kind, until: s.time + 60 };
  const pay = !w.awake && kind === 'healer' && s.player.coin >= KNOCK;
  if (pay) s.player.coin -= KNOCK;
  else if (!w.awake) feel(s, p, -1);
  say(
    s,
    (w.awake ? '"Out of hours, but come in."' : pickBy(X().wake, hash(p.seed, dayOf(s.time)))) +
      (pay ? ' ' + p.name + ' takes ' + KNOCK + ' coin for the hour.' : ''),
  );
  emit(s, 'knocked', { id: p.id, town: p.town });
  return true;
}
const townIdOf = (t) => (t && t.id) || 'town';

/* ---------- you and them ---------- */
const NEW = () => [0, -1, 0, -1, 0, 0];
const memo = (s, p) => {
  const f = s.folk || (s.folk = {}),
    t = f[p.town] || (f[p.town] = {});
  return t[p.id] || (t[p.id] = NEW());
};
const recall = (s, p) => (s.folk && s.folk[p.town] && s.folk[p.town][p.id]) || NEW();
// What a town thinks of you (crime.js, deeds): its own opinion, and half of the worst its neighbours have to say.
function nameIn(s, townId) {
  if (!s.name) return 0;
  const own = s.name[townId] || 0,
    t = townById(s, townId),
    a = t && s.areas[t.area || 'overworld'];
  let bad = 0;
  if (a && a.cx !== undefined)
    for (const o of allTowns(s)) {
      const n = s.name[o.id || 'town'] || 0,
        b = n < bad && o !== t && s.areas[o.area || 'overworld'];
      if (!b || b.cx === undefined) continue;
      const way = (d, n) => Math.min(Math.abs(d), n - Math.abs(d));
      if (Math.max(way(a.cx - b.cx, s.world.cols), way(a.cy - b.cy, s.world.rows)) <= 1) bad = n;
    }
  return own + Math.ceil(bad / 2);
}
// How a person feels about you: their own reasons, half of their household's, and the town's.
function trustOf(s, p) {
  let t = recall(s, p)[0];
  for (const q of p.kin) if (q !== p) t += Math.max(-1, Math.min(1, recall(s, q)[0] / 4));
  return Math.floor(t + nameIn(s, p.town));
}
const trustWord = (s, p) => {
  const t = trustOf(s, p);
  return (
    X()
      .trust.filter((e) => t >= e.at && !(e.id === 'shut' && t >= -5))
      .slice(-1)[0] || (t <= -6 ? X().trust[0] : X().trust[1])
  );
};
const LEVELS = ['shut', 'cold', 'stranger', 'known', 'liked', 'friend'];
const levelOf = (s, p) => {
  const t = trustOf(s, p);
  return t <= -6 ? 0 : t < 0 ? 1 : t < 2 ? 2 : t < 5 ? 3 : t < 9 ? 4 : 5;
};
function feel(s, p, n) {
  const m = memo(s, p);
  m[0] = Math.max(-12, Math.min(14, m[0] + n));
}
const bumpName = (s, townId, n) => {
  s.name = s.name || {};
  s.name[townId] = Math.max(-12, Math.min(6, (s.name[townId] || 0) + n));
};
/* What they say: two short lines, chosen by who they are, how they feel about you, what they are at, the hour, the sky,
   the year, the trouble and the family; a different pair each day and each time you come back. */
function lines(s, p, w) {
  const Y = X().say,
    m = recall(s, p),
    lv = levelOf(s, p),
    d = dayOf(s.time),
    h = hourOf(s.time),
    fill = (t) => {
      const kin = p.kin.filter((q) => q !== p),
        others = peopleOf(s, p.town).filter((q) => q.home !== p.home && q.age !== 'child'),
        know = others.filter((q) => q.signs.length),
        seen = t.includes('asking after') ? kin.filter((q) => recall(s, q)[2]) : kin,
        k = seen.length ? pickBy(seen, hash(p.seed, d, m[2], 'kin')) : null,
        o =
          (t.includes('signs') || t.includes('marks')) && know.length
            ? pickBy(know, hash(p.seed, d, 'who'))
            : others.length
              ? pickBy(others, hash(p.seed, d, m[2], 'who'))
              : null;
      return t
        .replace(/\{kin\}/g, k ? kinWord(p, k) : 'the neighbour')
        .replace(/\{other\}/g, o ? o.name : 'somebody')
        .replace(/\{town\}/g, curTown(s).name)
        .replace(/\{beast\}/g, beastName(s, p))
        .replace(/(^"|[.!?] )([a-z])/g, (a, b, c) => b + c.toUpperCase());
    },
    // on through the list from talk to talk, so nobody says a thing twice until they have said the rest
    pick = (list, k) => list[(Math.floor(hash(p.seed, k) * list.length) + d + m[2]) % list.length];
  if (lv === 0) return [pick(Y.shut, 'a')];
  const out = [];
  if (p.age === 'child' && lv > 1) return [fill(pick(X().children.say, 'a'))];
  const greet =
    lv === 1
      ? Y.cold
      : m[1] === d && m[2] > 0
        ? Y.again
        : s.travellers > 1 && m[2] === 0 && hash(p.seed, 'before') < 0.4
          ? Y.before
          : Y[LEVELS[lv]];
  out.push(fill(pick(greet, 'a')));
  if (lv === 1) return out;
  // what is on their mind: everything that fits, weighed, and one of it taken
  const pool = [],
    put = (list, n) => list && list.length && pool.push([list, n]);
  put(p.job && p.job.say, 3);
  if (w.doing === 'meal') put(Y.meal, 3);
  if (w.doing === 'hearth') put(Y.hearth, 2);
  if (w.walking && w.doing !== 'watch') put(Y.walk, 2);
  if (w.doing === 'well') put(Y.well, 2);
  if (w.doing === 'inn') put(Y.inn, 3);
  if (h < 7) put(Y.dawn, 2);
  if (h > 21 || h < 5) put(Y.night, 3);
  if (s.weather.storm) put(Y.storm, 5);
  else if (s.weather.changeAt - s.time < 180) put(Y.clouds, 2);
  else put(Y.fair, 0.7);
  if (s.year === 'lean') put(Y.lean, 1.2);
  else if (s.year === 'drought') put(Y.dry, 1.2);
  else if (['hardwinter', 'longnight', 'longdark'].includes(s.year)) put(Y.frost, 2);
  if (s.quest && s.quest.told) put(Y[s.mended ? 'mended' : 'trouble'], s.mended ? 5 : 1.5);
  if (((s.taken && s.taken[p.home]) || []).length) put(Y.robbed, 3);
  if (lv >= 3) put(p.kin.length > 1 ? Y.family : Y.alone, 3), put(Y.gossip, 2);
  if (!p.signs.length && lv >= 2) put(Y.knower, 1.5);
  let q = hash(p.seed, d, m[2], 'b') * pool.reduce((a, e) => a + e[1], 0);
  for (const [list, n] of pool)
    if ((q -= n) < 0) {
      out.push(fill(pick(list, 'c')));
      break;
    }
  return out;
}
const beastName = (s, p) => {
  const sp = (s.species || []).filter((x) => !x.named && x.rare !== 'docile');
  return sp.length ? pickBy(sp, hash(p.seed, 'beast')).name : 'wolves';
};
// The person the window is open on: not part of the world, forgotten as soon as you move.
let WITH = null;
const withWhom = (s) => {
  if (!WITH || WITH.time !== s.time || WITH.area !== s.area) return null;
  const p = personById(s, WITH.town, WITH.id);
  return p && !gone(s, p) ? p : null;
};
const same = (s) => WITH && ((WITH.time = s.time), (WITH.area = s.area));
// Come up to somebody: the first time in a day it warms them a little to you.
function meet(s, id) {
  const e = near(s).find((q) => q.p.id === id);
  if (!e || s.over) return null;
  const p = e.p,
    m = memo(s, p),
    d = dayOf(s.time);
  WITH = { town: p.town, id, area: s.area, time: s.time, lines: lines(s, p, e.w), w: e.w };
  if (m[1] !== d && levelOf(s, p) > 0) {
    if (m[1] < 0) gainXp(s, 2);
    m[0] = Math.min(14, m[0] + 1);
    m[1] = d;
  }
  m[2]++;
  emit(s, 'talked', { id, town: p.town });
  return p;
}
// What they say and what can be asked of them: { title, note, text, options } for the window.
function talkInfo(s) {
  const p = withWhom(s);
  if (!p) return null;
  const m = recall(s, p),
    lv = levelOf(s, p),
    d = dayOf(s.time),
    opt = [],
    grown = p.age !== 'child';
  if (lv > 1) {
    if (grown && m[6] !== d)
      opt.push({ id: 'news', label: 'Ask for news', go: 'Ask', note: lv > 2 ? null : 'they may not say much to a stranger' });
    if (grown && Object.keys(met(s)).length && !(m[4] && !newSigns(s, p).length))
      opt.push({
        id: 'signs',
        label: 'Show them your notebook',
        go: 'Show',
        note: p.signs.length && lv > 2 ? 'they lean in' : null,
      });
    if (m[3] !== d) {
      if (grown && s.player.fuel >= 1)
        opt.push({ id: 'give', arg: 'wood', label: 'Give a bundle of wood', go: 'Give', note: '1 fuel' });
      const g = gift(s, p);
      if (g) opt.push({ id: 'give', arg: g.id, label: 'Give the ' + itemName(g), go: 'Give', note: 'they keep looking at it' });
    }
    if (lv >= 4 && grown && s.areas[s.area].kind === 'house' && baseOf(s.area) === p.home)
      opt.push({ id: 'bed', label: 'Ask to sleep here', go: 'Ask', note: 'a bed for nothing; wake whole' });
  }
  for (const x of TALK_MORE) opt.push(...x.options(s, p, lv));
  return {
    title: p.name + ', ' + p.role,
    note: 'They ' + trustWord(s, p).text,
    text: WITH.said ? WITH.said : WITH.lines,
    options: opt,
    person: 1,
  };
}
// something in the pack they would like
const gift = (s, p) => {
  const likes = (p.age === 'child' ? X().children.likes : (p.job && p.job.likes) || []).concat(
    p.age === 'child' ? [] : ['bread', 'apple', 'cheese'],
  );
  return s.player.items.find((i) => i.thing && !i.eq && likes.includes(i.thing.k || i.thing)) || null;
};
const newSigns = (s, p) => p.signs.filter((id) => !isKnown(s, id));
function talkUse(s, id, arg) {
  const p = withWhom(s);
  if (!p || s.over) return false;
  const o = talkInfo(s).options.find((x) => x.id === id && (arg === undefined || x.arg === arg));
  if (!o) return false;
  let more = null;
  const said = [],
    m = memo(s, p),
    d = dayOf(s.time),
    lv = levelOf(s, p),
    tell = (t) => said.push(t),
    pick = (list) => pickBy(list, hash(p.seed, d, id));
  if (id === 'news') {
    m[6] = d;
    tell(lv > 2 || hash(p.seed, d, 'news') < 0.6 ? rumour(s) : pick(X().ask.stranger).replace(/signs|marks/, 'news'));
  } else if (id === 'signs') {
    if (lv < 3 && !(p.age === 'old' && lv > 1))
      tell(p.signs.length ? pick(X().ask.stranger) + ' ' + X().ask.hint : pick(X().ask.none));
    else if (!p.signs.length) tell(pick(X().ask.none) + ' ' + knowerLine(s, p));
    else {
      const left = newSigns(s, p),
        n = lv >= 4 ? left.length : 1,
        now = left.slice(0, n);
      if (!now.length) tell(pick(X().ask.done));
      else {
        tell(pick(X().ask.give) + ' ' + now.map((q) => signChar(q) + ' is ' + wordOf(s, q)).join(', ') + '.');
        tellSigns(s, now, p.name + ' shows you');
      }
      if (left.length <= n) m[4] = 1;
    }
  } else if (id === 'give') {
    m[3] = d;
    if (arg === 'wood') {
      s.player.fuel = Math.max(0, s.player.fuel - 1);
      tell(pick(X().wood));
    } else {
      s.player.items = s.player.items.filter((i) => i.id !== arg);
      tell(pick(p.age === 'child' ? X().thanksChild : X().thanks));
    }
    feel(s, p, 2);
  } else if (TALK_MORE.some((x) => (more = x.use(s, p, id, arg, lv)))) {
    tell(more);
  } else if (id === 'bed') {
    WITH = null;
    return sleepAt(s, p);
  }
  if (lv >= 5 && !m[5]) {
    m[5] = 1;
    tell(
      'Then, lower: "' +
        pickBy(X().secrets, hash(p.seed, 'secret')).replace(/^./, (c) => c.toUpperCase()) +
        '. You did not hear it from me."',
    );
  }
  WITH.said = said;
  same(s);
  return true;
}
const knowerLine = (s, p) => {
  const k = peopleOf(s, p.town).filter((q) => q !== p && newSigns(s, q).length);
  return k.length ? '"' + pickBy(k, hash(p.seed, dayOf(s.time), 'k')).name + ' might. Ask there."' : '';
};
// A bed in a friend's house: the same as the inn's, for nothing.
function sleepAt(s, p) {
  const pl = s.player,
    w = pl.water;
  for (let i = 0; i < 8 && !s.over; i++) advance(s, HM, 'rest'), (pl.water = Math.max(pl.water, w)), (pl.warmth = 100);
  if (s.over) return true;
  pl.hp = pl.hpMax;
  pl.mana = pl.manaMax;
  pl.stamina = 100;
  say(s, p.name + ' finds you a blanket. You sleep like one of the family, and wake whole.', 'good');
  return true;
}

/* ---------- on the screen ---------- */
// Who is near enough to speak to: across a room, or an arm or two away in the street.
function near(s) {
  const rec = areaRec(s);
  if (rec.kind !== 'town' && rec.kind !== 'house') return [];
  const far = rec.kind === 'house' ? 2.3 : 1.5,
    p = s.player,
    out = [];
  for (const e of peopleIn(s, s.area)) {
    const d = Math.hypot(e.w.x + e.w.px - p.x, e.w.y + e.w.pz - p.y);
    if (d <= far) out.push(Object.assign({ d }, e));
  }
  return out.sort((a, b) => a.d - b.d);
}
ACTIONS.push((s, st, a) => {
  if (s.combat) return;
  const rec = areaRec(s);
  if (rec.kind !== 'town' && rec.kind !== 'house') return;
  const seen = near(s);
  for (const { p, w } of seen.filter((e) => e.w.awake).slice(0, 3))
    a.push({
      id: 'townAsk',
      section: 'person:' + p.id,
      label: 'Talk to ' + p.name,
      hint: p.role + (wordFor(w.doing) && w.doing !== 'work' ? ', ' + wordFor(w.doing) : ''),
    });
  // inside, the keeper of the place does business over the counter
  if (rec.kind === 'house' && rec.b.kind !== 'house') {
    const k = keeperOf(s, rec.town, rec.b.kind);
    if (k && doorNow(s, rec.town, rec.b.kind) === 'open')
      a.push({
        id: 'townAsk',
        section: rec.b.kind,
        label: BUSINESS[rec.b.kind] || 'Ask ' + k.name + ' for help',
        hint: k.name + ', ' + k.role,
      });
  }
});
const BUSINESS = {
  elder: 'Ask the elder’s counsel',
  inn: 'Ask for a bed',
  shop: 'Buy and sell',
  healer: 'Ask for healing',
  temple: 'Ask the priest',
  trainer: 'Ask for a lesson',
  smith: 'Have something mended',
  mapmaker: 'Look at the maps',
  stable: 'Ask about a mule',
};
// The buttons at a door: as they were while it is open; a knock when it is not.
LAST_ACTIONS.push((s, a) => {
  // nobody lies down in somebody else's front room (a friend finds you a bed: talkUse; the inn sells one)
  if (areaRec(s).kind === 'house' && livedIn(s, s.area)) return a.filter((x) => x.id !== 'sleep');
  if (!inTown(s)) return a;
  const id = s.area,
    out = [];
  for (const x of a) {
    if (x.id !== 'townAsk' || !X().hours[x.section]) out.push(x);
    else if (doorNow(s, id, x.section) !== 'shut') {
      const k = keeperOf(s, id, x.section);
      out.push(k ? Object.assign({}, x, { label: BUSINESS[x.section], hint: k.name + ', ' + k.role }) : x);
    } else {
      const k = keeperOf(s, id, x.section),
        wake = x.section === 'elder' || x.section === 'healer';
      out.push({
        id: 'knock',
        arg: x.section,
        label: wake ? 'Knock for ' + k.name : 'Shut',
        hint: k.role + (wake ? ', out of hours' : ' opens at ' + hourWord(X().hours[x.section][0])),
      });
    }
  }
  return out;
});
on('did', (s, d) => {
  if (d.id === 'move') WITH = null;
  if (d.id === 'nextTraveller' && s.folk) {
    // a new face: they have heard of the last one, no more
    for (const t in s.folk) for (const k in s.folk[t]) (s.folk[t][k][0] = Math.min(0, s.folk[t][k][0])), (s.folk[t][k][1] = -1);
    // and a bad name dies with who earned it
    for (const t in s.name || {}) s.name[t] = Math.max(0, s.name[t]);
  }
});
// The trouble mended is felt by everyone; so is a good turn done for the town.
on('plotDone', (s, d) => {
  const p = (s.plots || []).find((q) => q.id === d.id);
  s.mended = 1;
  for (const id of (p && p.friends) || []) bumpName(s, id, 3);
});
NOTES.push((s) => {
  if (!s.folk) return [];
  const out = [];
  for (const t of allTowns(s)) {
    const id = townIdOf(t),
      ks = Object.keys(s.folk[id] || {}).filter((k) => s.folk[id][k][2] > 0);
    if (!ks.length || !s.areas[id]) continue;
    const people = ks.map((k) => personById(s, id, k)).filter(Boolean),
      dear = people.filter((p) => levelOf(s, p) >= 4).map((p) => p.name);
    out.push({
      label: 'People you know in ' + t.name,
      text:
        people.length +
        (people.length === 1 ? ' person' : ' people') +
        ' to nod to.' +
        (dear.length ? ' Glad to see you: ' + dear.join(', ') + '.' : ''),
    });
  }
  return out;
});

export { TALK_MORE };
export {
  nameIn,
  lines as sayingsOf,
  livedIn,
  townFolk,
  yardOf,
  peopleOf,
  personById,
  peopleIn,
  whereIs,
  nowAt,
  spotsOf,
  keeperOf,
  doorNow,
  knock,
  near as peopleNear,
  meet,
  talkInfo,
  talkUse,
  trustOf,
  trustWord,
  levelOf,
  feel,
  bumpName,
  kinWord,
  hourWord,
  hourOf as clockHour,
  dayOf as clockDay,
  hash as hashOf,
  recall as folkMemory,
};
