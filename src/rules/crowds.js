/* Who is about besides those who live here (commission 16): people from the farms round a town on its market day, guests of
   an evening in the inn, and whoever comes to a feast (customs.js). They have no names, no days and no opinions, and nothing
   in play depends on them; they are worked out from the seed, the day and the hour, so nothing is stored and an old save has
   them too. What draws them, all at once: view/crowd.js.

     crowdIn(s, area)   null, or { kind, key, folk, stalls }
       folk    [{ x, y, px, pz (a tile, and from its middle in tiles), ry, act, h (a seat's height), on (the seat), age,
                seed, n }], act: 'stand' | 'talk' | 'browse' | 'sell' | 'sit' | 'dance' | 'cheer'
       stalls  [{ x, y, px, pz, ry, n }]
     CROWDS             functions (s, area, out) for pieces that bring people somewhere: they return true when they have

   Nobody is ever in the way. In a town all this stands where four tiles meet, while those who live there keep to the middles of
   the tiles; and in a house only on seats that nobody of the town will want that evening, or on the floor out of every way. */
import { C, FLOOR, H, W, idx, on, say } from './core.js';
import { SWITCHES } from './hooks.js';
import { areaRec, curTown, groundOf, inTown, mapOf, townById } from './areas.js';
import { standsIn } from './stands.js';
import { buildingsOf, houseLayout } from './houses.js';
import { folkAt } from './folk.js';
import { lonely } from './conditions.js';
import { clockDay, clockHour, hashOf, nowAt, peopleOf, spotsOf, townFolk, whereIs, yardOf } from './residents.js';

const CROWDS = [];
SWITCHES.push(['customs', 'How they live: market days, full inns, food, music, festivals, mourning']);
const TS = 35 / 9; // metres to a tile of the town
const sizeOf = (t) => (t && t.size) || 'village';
const X = () => C.crowds;

/* ---------- market day ---------- */
const marketOn = (s, town, day) => {
  const every = X().market.every;
  return day % every === Math.floor(hashOf(s.seed, town, 'market') * every);
};
const marketNow = (s, town) => {
  const h = clockHour(s.time),
    [from, to] = X().market.hours;
  return (
    !lonely(s, townById(s, town)) && marketOn(s, town, clockDay(s.time)) && h >= from && h < to && !(s.weather && s.weather.storm)
  );
};
// where four free tiles meet, the nearest to the middle first: [{ x, y }], the tile up and left of the meeting
function corners(s, town) {
  const F = townFolk(s, town);
  if (!F) return [];
  const y = yardOf(s, F);
  const free = new Set(y.square.concat(y.street).map((q) => q.x + ',' + q.y)),
    out = [];
  for (const q of y.square)
    if ([1, 0].every((a) => [1, 0].every((b) => free.has(q.x + a + ',' + (q.y + b))))) out.push({ x: q.x, y: q.y });
  return out;
}
// a point in metres from a corner, as a tile and an offset
const at = (c, dx, dz, more) => Object.assign({ x: c.x, y: c.y, px: 0.5 + dx / TS, pz: 0.5 + dz / TS }, more);
// some people standing together round a corner, all within `r` metres of it
function knot(c, n, h, r, act, list) {
  for (let i = 0; i < n; i++) {
    const a = h * 6.283 + (i / n) * 6.283 + (hashOf(h, i) - 0.5) * 0.4,
      q = n === 1 ? 0 : r * (0.92 + 0.16 * hashOf(h, i, 'r'));
    list.push(at(c, Math.sin(a) * q, Math.cos(a) * q, { ry: a + Math.PI, act: act || (n > 1 ? 'talk' : 'stand') }));
  }
}
const finish = (s, area, day, list) =>
  list.map((q, i) => {
    const seed = Math.floor(hashOf(s.seed, area, day, i) * 99991),
      k = hashOf(seed, 'age');
    return Object.assign({ age: k < 0.14 && q.act !== 'sell' ? 'child' : k < 0.3 ? 'old' : 'grown', seed, n: i, h: 0 }, q);
  });
function market(s, town, out) {
  const day = clockDay(s.time),
    t = townById(s, town),
    [many, stalls] = X().market.sizes[sizeOf(t)] || X().market.sizes.village,
    at0 = corners(s, town)
      .map((c) => [Math.hypot(c.x - 17.5, c.y - 17.5) * 0.4 + hashOf(s.seed, town, day, c.x, c.y), c]) // round the middle, near together
      .sort((a, b) => a[0] - b[0])
      .map((e) => e[1]),
    took = [],
    free = (c, d) => took.every((q) => Math.max(Math.abs(q.x - c.x), Math.abs(q.y - c.y)) >= d),
    folk = [];
  out.stalls = [];
  for (const c of at0) {
    if (out.stalls.length >= stalls) break;
    if (!free(c, 2)) continue;
    took.push(c);
    const h = hashOf(town, day, c.x, c.y, 'turn'),
      ry = Math.floor(h * 4) * (Math.PI / 2),
      s1 = Math.sin(ry),
      c1 = Math.cos(ry),
      put = (a, f, more) => folk.push(at(c, a * c1 + f * s1, -a * s1 + f * c1, more)),
      n = 1 + Math.floor(hashOf(h, 'n') * 2.4);
    out.stalls.push(at(c, 0, 0, { ry, n: out.stalls.length }));
    put(0.1, -0.85, { ry, act: 'sell' });
    for (let i = 0; i < n; i++) put((i - (n - 1) / 2) * 0.78, 0.98 + 0.1 * (i % 2), { ry: ry + Math.PI, act: 'browse' });
  }
  for (const c of at0) {
    if (folk.length >= many) break;
    if (!free(c, 1)) continue;
    took.push(c);
    const h = hashOf(town, day, c.x, c.y, 'knot');
    knot(c, h < 0.12 ? 1 : h < 0.55 ? 2 : h < 0.85 ? 3 : 4, h, h < 0.55 ? 0.42 : 0.62, null, folk);
  }
  out.kind = 'market';
  out.folk = finish(s, town, day, folk);
  // they come through the morning and go through the afternoon
  const [from, to] = X().market.hours,
    hr = clockHour(s.time);
  out.folk = out.folk.filter((q) => {
    const k = hashOf(q.seed, 'when');
    return q.act === 'sell' || (hr >= from + k * 1.5 && hr < to - (1 - k) * 1.5);
  });
  return true;
}
CROWDS.push((s, area, out) => {
  const rec = s.areas[area];
  return rec && rec.kind === 'town' && marketNow(s, area) && market(s, area, out);
});

/* ---------- an evening at the inn ---------- */
const WANTED = { key: '', set: null };
// the seats that somebody of the town sits on in this house, at any time of the evening
function wanted(s, town, id, day) {
  const key = [s.seed, s.realm || '', id, day].join();
  if (WANTED.key !== key) {
    const set = new Set(),
      [from, to] = X().inn.hours,
      zero = Math.floor(day) * 1440 - 360;
    for (const p of peopleOf(s, town))
      for (let h = from - 0.5; h <= to + 0.5; h += 0.5) {
        const w = whereIs(s, p, zero + h * 60);
        if (w.area === id && !w.walking) set.add(place(w));
      }
    WANTED.key = key;
    WANTED.set = set;
  }
  return WANTED.set;
}
const place = (q) => [q.x + q.px, q.y + q.pz].map((v) => Math.round(v * 20)).join();
const HOUSE = 1.3; // metres to a tile of a house
CROWDS.push((s, area, out) => {
  const rec = s.areas[area];
  if (!rec || rec.kind !== 'house' || !rec.b || rec.b.kind !== 'inn' || lonely(s, townById(s, rec.town))) return false;
  const h = clockHour(s.time),
    [from, to] = X().inn.hours;
  if (h < from || h >= to) return false;
  const day = clockDay(s.time),
    L = houseLayout(s, rec.town, rec.b),
    sp = spotsOf(L),
    not = wanted(s, rec.town, area, day),
    most = X().inn.sizes[sizeOf(townById(s, rec.town))] || 5,
    full = marketOn(s, rec.town, day) ? 1.6 : 0.6 + hashOf(s.seed, area, day, 'full') * 0.6, // after market the house is full
    list = [],
    free = (q) => !not.has(place(q)),
    room = (q) => L.cells[q.y * 36 + q.x],
    front = L.rooms.findIndex((r) => r.purpose === 'taproom'); // the guests keep to the room that is for guests
  for (const q of sp.table.concat(sp.hearth))
    if (q.pose === 'sit' && free(q) && room(q) === front) list.push(Object.assign({}, q, { act: 'sit' }));
  list.sort((a, b) => hashOf(day, a.x, a.y, a.px) - hashOf(day, b.x, b.y, b.px));
  // and some stand in twos with a cup, a good way from every seat, door and work place
  const taken = sp.table.concat(sp.hearth, ...Object.values(sp.work)),
    gap = (q, r) => taken.every((e) => Math.hypot(e.x + e.px - q.x, e.y + e.pz - q.y) * HOUSE > r),
    stand = sp.stand.filter((q) => q.room === front && gap(q, 1.15) && free(q)),
    pairs = [];
  for (const q of stand.sort((a, b) => hashOf(day, a.x, a.y) - hashOf(day, b.x, b.y)))
    if (pairs.length < 3 && pairs.every((e) => Math.abs(e.x - q.x) + Math.abs(e.y - q.y) > 1)) {
      pairs.push(q);
      const a = hashOf(day, q.x, q.y, 'a') * 6.283;
      for (const e of [0, Math.PI])
        list.push({ x: q.x, y: q.y, px: (Math.sin(a + e) * 0.38) / HOUSE, pz: (Math.cos(a + e) * 0.38) / HOUSE, ry: a + e + Math.PI, act: 'talk', cup: 1 }); // prettier-ignore
    }
  out.kind = 'inn';
  out.folk = finish(s, area, day, list)
    .slice(0, Math.round(most * full))
    .map((q) => Object.assign(q, { age: q.age === 'child' ? 'grown' : q.age }))
    .filter((q) => h >= from + hashOf(q.seed, 'in') * 1.5 && h < to - hashOf(q.seed, 'out') * 1.5);
  return out.folk.length > 0;
});

/* ---------- the animals of a town ----------
   animalsIn(s, town): [{ kind, n, seed, x, y, px, pz, ry, mood, with }]: where each is now. mood: 'asleep' | 'lies' | 'scratch' |
   'graze' | 'about' | 'sits'; with: the person it goes with. How many of what each people keeps: content/crowds.js, yard. */
let HERD = null;
/* The herd on the common (commission 16; ground.js): together, by day somewhere out on the grass and another place tomorrow, by night asleep close under the houses;
   never on the ways in, nor where something stands. */
function herdOf(s, rec, town) {
  if (!rec.ground || rec.ground > 14 || (s.off && s.off.ground)) return [];
  const t = townById(s, town),
    [kind, most] = X().yard.herds[folkAt(s, t).land] || X().yard.herds.temperate,
    { lo, hi } = groundOf(rec),
    T = mapOf(s, town),
    solid = standsIn(s, town),
    h = clockHour(s.time),
    night = h < 6.5 || h >= 19.5,
    day = clockDay(s.time) - (h < 6.5 ? 1 : 0),
    clear = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && T.terrain[idx(x, y)] === FLOOR && !T.sites[idx(x, y)] && !solid.has(idx(x, y)) && Math.min(Math.abs(x - 18), Math.abs(y - 18)) > 1; // prettier-ignore
  let best = null;
  for (let y = 1; y < H - 2; y++)
    for (let x = 1; x < W - 2; x++) {
      const out = Math.max(lo - x - 1, x - hi, lo - y - 1, y - hi); // how far out: the two tiles by two of a herd must all be outside
      if (out < 1 || (night && out > 1)) continue;
      if (![0, 1].every((a) => [0, 1].every((b) => clear(x + a, y + b)))) continue;
      const v = hashOf(s.seed, town, 'herd', night ? 'n' : day, x, y);
      if (!best || v > best.v) best = { v, x, y };
    }
  if (!best) return [];
  const out = [];
  for (let i = 0; i < most; i++) {
    const k = hashOf(s.seed, town, 'herd', i),
      a = i * 2.4 + k,
      r = (night ? 0.17 : 0.27) * Math.sqrt(i + 0.6), // in tiles, from where the four meet
      gx = best.x + 0.5 + Math.sin(a) * r,
      gy = best.y + 0.5 + Math.cos(a) * r,
      x = Math.min(best.x + 1, Math.max(best.x, Math.round(gx))),
      y = Math.min(best.y + 1, Math.max(best.y, Math.round(gy)));
    out.push({ kind, n: 100 + i, seed: Math.floor(k * 9973) * 4 + (i % 7 === 5 ? 3 : i % 3), x, y, px: gx - x, pz: gy - y, ry: k * 6.283 + Math.floor(s.time / 40) * 0.7, mood: night ? 'asleep' : hashOf(k, Math.floor(s.time / 12)) < 0.75 ? 'graze' : 'about' }); // prettier-ignore
  }
  return out;
}
function animalsIn(s, town) {
  const rec = s.areas[town];
  if (!rec || rec.kind !== 'town' || (s.off && s.off.customs)) return [];
  const storm = s.weather && s.weather.storm,
    key = [s.seed, s.realm || '', town, s.time, storm].join('|');
  if (HERD && HERD.key === key && HERD.areas === s.areas) return HERD.out;
  const F = townFolk(s, town),
    out = [];
  if (F) {
    const t = townById(s, town),
      keeps = X().yard.keeps[folkAt(s, t).parts.habits] || X().yard.keeps.other,
      by = X().yard.sizes[sizeOf(t)] || 1,
      h = clockHour(s.time),
      night = h < 6 || h >= 20.5,
      y = yardOf(s, F),
      free = new Set(y.square.concat(y.street).map((q) => q.x + ',' + q.y)),
      // corners beyond the square, where nobody holds a market
      far = y.street
        .filter((q) => [1, 0].every((a) => [1, 0].every((b) => free.has(q.x + a + ',' + (q.y + b)))))
        .sort((a, b) => hashOf(s.seed, town, a.x, a.y, 'yard') - hashOf(s.seed, town, b.x, b.y, 'yard')),
      doors = buildingsOf(s, town).filter((b) => b.kind === 'house'),
      about = peopleOf(s, town).filter((p) => p.age !== 'old' && !p.keeper);
    let c = 0;
    for (const [kind, many] of Object.entries(keeps)) {
      const n = Math.round(many * by);
      if (!n) continue;
      if (kind === 'hen') {
        // a few hens to a corner, in one flock; at dusk they are in
        if (night || storm) continue;
        for (let i = 0; i < n; i++) {
          const f = far[(c + Math.floor(i / 5)) % (far.length || 1)];
          if (!f) break;
          const k = hashOf(s.seed, town, kind, i),
            // they drift about their corner with the hours
            a = k * 6.283 + Math.floor(s.time / 20) * 1.7,
            r = 0.45 + 0.65 * hashOf(k, 'r');
          out.push(at(f, Math.sin(a) * r, Math.cos(a) * r, { kind, n: i, seed: Math.floor(k * 9973), ry: k * 40, mood: hashOf(k, Math.floor(s.time / 10)) < 0.65 ? 'scratch' : 'about' })); // prettier-ignore
        }
        c += Math.ceil(n / 5);
        continue;
      }
      for (let i = 0; i < n; i++) {
        const k = hashOf(s.seed, town, kind, i),
          seed = Math.floor(k * 9973),
          q = { kind, n: i, seed, ry: k * 6.283, mood: 'about' };
        if (kind === 'dog' && about.length) {
          // with somebody, if they are out; else before their door
          const p = about[(Math.floor(k * about.length) + i) % about.length],
            w = !storm && nowAt(s, p),
            b = doors.find((d) => d.id === p.home) || doors[0];
          if (w && w.area === town) {
            const a = w.ry + 2.1 + k;
            out.push(Object.assign(q, { x: w.x, y: w.y, px: w.px + (Math.sin(a) * 0.95) / TS, pz: w.pz + (Math.cos(a) * 0.95) / TS, with: p.id, ry: w.ry, mood: w.walking || w.pose === 'play' ? 'about' : 'sits' })); // prettier-ignore
          } else if (b && !storm && !out.some((e) => e.x === b.door.ox && e.y === b.door.oy)) {
            const dx = b.door.ox - b.door.x,
              dy = b.door.oy - b.door.y;
            // beside the door, not before it
            out.push(Object.assign(q, { x: b.door.ox, y: b.door.oy, px: -dx * 0.28 + dy * 0.36, pz: -dy * 0.28 + dx * 0.36, ry: Math.atan2(dx, dy), mood: night ? 'asleep' : 'lies' })); // prettier-ignore
          }
          continue;
        }
        if (storm) continue;
        if (kind === 'cat') {
          const hop = Math.floor(s.time / 90 + k * 9),
            f = far[Math.floor(hashOf(k, hop) * far.length)];
          if (f && !out.some((e) => e.x === f.x && e.y === f.y))
            out.push(at(f, (k - 0.5) * 1.2, (hashOf(k, 2) - 0.5) * 1.2, Object.assign(q, { mood: night ? 'about' : hashOf(k, hop, 'm') < 0.5 ? 'asleep' : 'sits' }))); // prettier-ignore
          continue;
        }
        // goats and the like, a pair to a corner by the last houses
        const f = far.length && far[(c + (i >> 1)) % far.length];
        if (f) out.push(at(f, i % 2 ? 0.75 : -0.75, i % 2 ? 0.3 : -0.3, Object.assign(q, { mood: night ? 'asleep' : 'graze' })));
      }
      if (kind === 'goat') c += Math.ceil(n / 2);
    }
  }
  if (F && !storm) out.push(...herdOf(s, rec, town));
  HERD = { key, areas: s.areas, out };
  return out;
}

/* ---------- asked by the view ---------- */
let LAST = null;
function crowdIn(s, area) {
  const key = [s.seed, s.realm || '', area, s.time, s.weather && s.weather.storm].join('|');
  if (LAST && LAST.key === key && LAST.areas === s.areas) return LAST.out;
  let out = null;
  if (s.areas[area] && !(s.off && s.off.customs))
    for (const f of CROWDS) {
      const o = { kind: '', folk: [], stalls: [] };
      if (f(s, area, o)) {
        out = o;
        break;
      }
    }
  LAST = { key, areas: s.areas, out };
  return out;
}
// It is worth a word when one comes on a market day.
on('did', (s) => {
  if (s.over || (s.off && s.off.customs) || !inTown(s) || areaRec(s).kind !== 'town') return;
  const t = curTown(s),
    id = t.id || 'town',
    day = clockDay(s.time);
  if (t.marketSaid === day || !marketNow(s, id) || (crowdIn(s, id) || {}).kind !== 'market') return; // (a feast goes before a market)
  t.marketSaid = day;
  say(s, X().market.says[Math.floor(hashOf(s.seed, id, day) * X().market.says.length)]);
});
const isMarket = (s, town) => marketNow(s, town);
export { CROWDS, animalsIn, corners, knot, at as nearCorner, finish as withAges, crowdIn, marketOn, isMarket };
