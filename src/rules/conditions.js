/* What has happened to a town's people, from content/conditions.js (commission 16, switch `conditions`). It is written in the town's record as it is
   founded (t.cond, new worlds only: world.folk 3), whatever its people or its race; and so is what the traveller did about it:

     t.deed   { way, heard, to (the town something is taken to), got (it was handed over there), day (the day it was done) }
     folkAt(s, t).condition   its id, or 'default'      .after   the way it was settled, once there is something to see of it
     conditionOf(s, t)        { c, way, done, seen }: the entry in the content, the way taken, whether it is done, and whether it shows yet
     deedsNow(s)              what the traveller has promised, for the journal

   A condition may leave houses empty (EMPTIES) and keep strangers away (lonely). The elder tells of it and offers the two ways out; both are worth the same. */
import { C, byId, on, say, stream } from './core.js';
import { EMPTIES, FOLK_MORE, NOTES, RUMOURS, SETTLERS, SWITCHES, TALK_MORE, TOWN_MAKERS } from './hooks.js';
import { allTowns, curTown, mapOf, regionId, townArea, townById, townId } from './areas.js';
import { buildingsOf } from './houses.js';
import { cultureFits, folkAt, worldFolk } from './folk.js';
import './townlife.js';
import './meeting.js'; // (which settles its towns first: a town has one story, not two)
import { itemName, makeItem } from './items.js';
import { dirFrom } from './map.js';
import { gainXp } from './progress.js';
import { bumpName, feel } from './residents.js';
import { STANDS, spotFor } from './stands.js';
import { advance } from './systems.js';

SWITCHES.push([
  'conditions',
  'What has befallen a people: castaways, exiles, the rich, the last, the waiting (made with a new world)',
]);
const X = () => C.conditions;
const pickOf = (r, a) => a[Math.floor(r() * a.length) % a.length];
const DAY = (s) => Math.floor((s.time + 360) / 1440);
const keyOf = (t) => t.id || 'town';

/* ---------- which towns ---------- */
SETTLERS.push((s, t) => {
  if ((s.world.folk || 1) < 3 || (s.off && s.off.conditions)) return;
  const gen = s.gen || {};
  if (gen.cond) return void (gen.cond !== 'none' && befall(t, byId(X().list, gen.cond)));
  if (t.odd || t.how) return;
  const r = stream(s.seed, 'folk:befell:' + keyOf(t));
  if (r() >= X().chance) return;
  const f = folkAt(s, t),
    strange = cultureFits(f.parts.bones, f.land) < 2,
    had = allTowns(s)
      .filter((q) => q !== t)
      .map((q) => q.cond),
    w = X().list.map((c) => (c.notHome && !t.id ? 0 : (c.w * (strange ? c.away || 1 : 1)) / (had.includes(c.id) ? 6 : 1)));
  let x = r() * w.reduce((a, b) => a + b, 0);
  befall(
    t,
    X().list[
      Math.max(
        0,
        w.findIndex((q) => q > 0 && (x -= q) < 0),
      )
    ],
  );
});
function befall(t, c) {
  t.cond = c.id;
  if (c.size && !t.want) t.want = c.size; // (townlife.js rolls the size next, unless one is wanted)
}
// fewer doors with a trade behind them than a town of that size would have
const fewer = (s, t) => {
  const c = t.cond && byId(X().list, t.cond);
  if (c && c.services !== undefined && t.services) t.services = t.services.slice(0, c.services);
};
on('worldBorn', (s) => fewer(s, s.town));
TOWN_MAKERS.push((s, t) => fewer(s, t));
function conditionOf(s, t) {
  const c = t && t.cond && !(s.off && s.off.conditions) && byId(X().list, t.cond),
    cul = c && (t === s.town ? s.townCulture : t.culture);
  if (!c || (cul && cul.rare === 'unfallen')) return null; // (the people who never fell are nobody else's, and nothing befell them)
  const way = (t.deed && byId(c.deed.ways, t.deed.way)) || null,
    done = !!way && t.deed.day !== undefined;
  return { c, way, done, seen: done && DAY(s) >= t.deed.day + way.days };
}
FOLK_MORE.push((s, t, f, W) => {
  const q = conditionOf(s, t);
  if (!q) return;
  const { c, way, seen } = q,
    before = f.says,
    list = (seen ? way.says : c.says).concat(c.by[f.parts.habits] || []);
  f.condition = c.id;
  if (seen) f.after = way.id;
  f.befell = fill(s, t, (seen ? way.seen : c.seen).replace(/\{one\}/g, f.mixed ? f.name : 'the ' + W.of[f.parts.bones].name));
  // asked about their ways, every other time they speak of it (or, where two peoples married, of that)
  f.says = (p, day) =>
    (p.seed + day) % 2 ? before && before(p, day - 1) : fill(s, t, list[((p.seed >> 2) + (day >> 1)) % list.length]);
});

/* What it has left standing in the square: two tiles, side by side, that nobody walks through (stands.js); null where there is no room. */
function placeOf(s, t) {
  const m = conditionOf(s, t) && s.areas[keyOf(t)] && mapOf(s, keyOf(t));
  return m && m.terrain ? spotFor(m, t.name.length % 4) : null;
}
STANDS.push((s, town) => placeOf(s, townById(s, town)));

/* ---------- houses with nobody in them ---------- */
const HOMES = { key: '', set: null };
const homesKey = (s, town) => {
  const q = conditionOf(s, townById(s, town));
  return q && q.c.homes ? q.c.homes + (q.seen && q.way.homes ? q.way.homes : 0) : 0;
};
EMPTIES.push({
  key: homesKey,
  // the nearest to the hall are lived in, and all others are not
  of(s, town, b) {
    const n = homesKey(s, town);
    if (!n) return undefined;
    const key = [s.seed, s.realm || '', town, n].join('|');
    if (HOMES.key !== key) {
      const bs = buildingsOf(s, town),
        hall = bs.find((q) => q.kind === 'elder') || bs[0],
        far = (q) => Math.hypot(q.door.x - hall.door.x, q.door.y - hall.door.y);
      HOMES.set = new Set(
        bs
          .filter((q) => q.kind === 'house')
          .sort((p, q) => far(p) - far(q))
          .slice(0, n)
          .map((q) => q.id),
      );
      HOMES.key = key;
    }
    return !HOMES.set.has(b.id);
  },
});
// whether somebody lives in the house with this id, where a condition has emptied some; true elsewhere
const livedAt = (s, town, id) => {
  const b = homesKey(s, town) && buildingsOf(s, town).find((q) => q.id === id);
  return !b || b.kind !== 'house' || !EMPTIES.some((e) => e.of(s, town, b));
};
const lonely = (s, t) => {
  const q = conditionOf(s, t);
  return !!q && q.c.strangers === false;
};

/* ---------- what one may do about it ---------- */
// the town something is to be taken to: one of the same people if there is one, and near
function thereOf(s, t) {
  if (t.deed && t.deed.to) return townById(s, t.deed.to);
  const mine = folkAt(s, t).parts.bones,
    [x, y] = cell(s, townArea(s, t)),
    { cols, rows } = s.world,
    gap = (q) => {
      const [a, b] = cell(s, townArea(s, q)),
        dx = Math.abs(a - x),
        dy = Math.abs(b - y);
      return Math.min(dx, cols - dx) + Math.min(dy, rows - dy) + (folkAt(s, q).parts.bones === mine ? 0 : 1.5);
    };
  return (
    allTowns(s)
      .filter((q) => keyOf(q) !== keyOf(t) && !q.realm)
      .sort((a, b) => gap(a) - gap(b) || (keyOf(a) < keyOf(b) ? -1 : 1))[0] || null
  );
}
function cell(s, area) {
  const { cols, rows } = s.world;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (regionId(s, x, y) === area) return [x, y];
  return [0, 0];
}
function fill(s, t, text, p) {
  const there = /\{there\}/.test(text) && thereOf(s, t);
  return text
    .replace(/\{elder\}/g, t.elder)
    .replace(/\{town\}/g, t.name)
    .replace(/\{there\}/g, there ? there.name : 'the next town')
    .replace(/\{name\}/g, p ? p.name : t.elder);
}
const mine = (s, t, back) => s.player.items.find((i) => i.deed && i.deed.town === keyOf(t) && !!i.deed.back === !!back) || null;
function hand(s, t, name, back) {
  const it = makeItem(s, 'token', null, null, true);
  it.name = fill(s, t, name);
  it.deed = { town: keyOf(t) };
  if (back) it.deed.back = 1;
  s.player.items.push(it);
  say(s, 'You are carrying: ' + it.name + '.', 'good');
}
const drop = (s, it) => (s.player.items = s.player.items.filter((i) => i !== it));
// what a way costs, and whether you have it
const lacks = (s, w) =>
  Object.entries(w.needs || {}).filter(([k, n]) => (k === 'fuel' ? s.player.fuel : (s.player.mats || {})[k] || 0) < n);
const nameOfNeed = ([k, n]) => n + ' ' + (k === 'fuel' ? 'wood' : byId(C.crafting.mats, k).name.toLowerCase());
// some hours in good company: they see to it that one is warm and has something to drink, and nobody comes to harm of it
function among(s, minutes) {
  const pl = s.player,
    { water, hp } = pl;
  for (let left = minutes; left > 0 && !s.over; left -= 30) {
    pl.hp = Math.max(pl.hp, 1.5);
    advance(s, Math.min(30, left), 'rest');
    pl.water = Math.max(pl.water, water);
    pl.warmth = 100;
    pl.hp = Math.max(pl.hp, hp);
  }
}
function finish(s, t, p, w) {
  t.deed.day = DAY(s);
  const G = X().gain,
    r = stream(s.seed, 'folk:thanks:' + keyOf(t)),
    it = makeItem(s, pickOf(r, G.gifts), null, null, true);
  bumpName(s, keyOf(t), G.name);
  for (const q of p && p.town === keyOf(t) ? p.kin : []) feel(s, q, q === p ? 3 : 1);
  gainXp(s, G.xp);
  // (a town that is told of somewhere else sends its thanks with whoever told it)
  s.player.items.push(it);
  say(
    s,
    (w.carry && !w.carry.back ? 'For your trouble: ' : 'They will not let you go without something: ') + itemName(it) + '.',
    'good',
  );
}
// the deeds that wait at this town: something was to be brought here
const waiting = (s, at) =>
  allTowns(s).filter((t) => {
    const q = t.deed && t.deed.to === keyOf(at) && !t.deed.got && conditionOf(s, t);
    return q && !q.done && mine(s, t);
  });
TALK_MORE.push({
  options(s, p) {
    if (p.keeper !== 'elder') return [];
    const t = townById(s, p.town),
      out = [];
    if (!t) return out;
    for (const o of waiting(s, t)) {
      const w = conditionOf(s, o).way.carry.there;
      out.push({ id: 'deedThere', arg: keyOf(o), label: w.label, go: w.go, note: w.note });
    }
    const q = conditionOf(s, t);
    if (!q || q.done) return out;
    const { c, way } = q;
    if (way) {
      if (way.carry.back && mine(s, t, true)) out.push({ id: 'deedBack', label: way.carry.back.label, go: way.carry.back.go });
      else if (t.deed.got ? way.carry.back && !mine(s, t, true) : !mine(s, t))
        out.push({ id: 'deedLost', label: 'Say that you have lost what they gave you', go: 'Say it', note: 'It happens.' });
      return out;
    }
    if (!thereOf(s, t) && c.deed.ways.some((w) => w.carry && w.carry.back)) return out; // (there is nowhere to take it)
    out.push(Object.assign({ id: 'deedAsk' }, c.deed.ask));
    if (t.deed && t.deed.heard)
      for (const w of c.deed.ways)
        if (!w.carry || thereOf(s, t))
          out.push({ id: 'deedDo', arg: w.id, label: fill(s, t, w.label), go: w.go, note: fill(s, t, w.note) });
    return out;
  },
  use(s, p, id, arg) {
    if (!/^deed/.test(id)) return null;
    const t = townById(s, p.town),
      q = conditionOf(s, t);
    if (id === 'deedThere') {
      const o = townById(s, arg),
        w = conditionOf(s, o).way;
      drop(s, mine(s, o));
      o.deed.got = 1;
      feel(s, p, 1);
      if (w.carry.back) hand(s, o, w.carry.back.item, true);
      else finish(s, o, null, w);
      return fill(s, o, w.carry.there.text, p);
    }
    if (id === 'deedAsk') {
      t.deed = t.deed || {};
      t.deed.heard = 1;
      return fill(s, t, q.c.deed.elder, p);
    }
    if (id === 'deedLost') {
      const w = q.way;
      if (t.deed.got) hand(s, t, w.carry.back.item, true);
      else hand(s, t, w.carry.item);
      return t.deed.got
        ? '"It came by the carter, this morning, with your name on it," says ' +
            p.name +
            '. "You must have put it down somewhere. Here: now you may give it to me."'
        : '"I thought that you might," says ' + p.name + ', "so I made two."';
    }
    if (id === 'deedBack') {
      drop(s, mine(s, t, true));
      finish(s, t, p, q.way);
      return fill(s, t, q.way.text, p);
    }
    const w = byId(q.c.deed.ways, arg),
      short = lacks(s, w);
    if (short.length)
      return (
        '"It wants ' +
        Object.entries(w.needs).map(nameOfNeed).join(' and ') +
        '," says ' +
        p.name +
        '. "We shall be here. That is rather the point."'
      );
    t.deed = Object.assign(t.deed || {}, { way: w.id });
    if (w.carry) {
      t.deed.to = keyOf(thereOf(s, t));
      hand(s, t, w.carry.item);
      return fill(s, t, w.off, p);
    }
    for (const [k, n] of Object.entries(w.needs || {})) k === 'fuel' ? (s.player.fuel -= n) : (s.player.mats[k] -= n);
    among(s, w.hours * 60);
    finish(s, t, p, w);
    return fill(s, t, w.text, p);
  },
});

/* ---------- what is told ---------- */
// coming back to a town that has changed, one sees it, once
on('did', (s) => {
  const t = s.areas[s.area] && s.areas[s.area].kind === 'town' && curTown(s),
    q = t && conditionOf(s, t);
  if (!q || !q.seen || t.deed.shown) return;
  t.deed.shown = 1;
  say(s, fill(s, t, q.way.seen), 'good');
});
RUMOURS.push((s, out) => {
  const here = keyOf(curTown(s));
  for (const t of allTowns(s)) {
    const q = keyOf(t) !== here && !t.met && conditionOf(s, t);
    if (q) out.push(() => fill(s, t, q.c.rumour));
  }
});
const deedsNow = (s) =>
  allTowns(s).flatMap((t) => {
    const q = conditionOf(s, t);
    if (!q || !q.way || q.done) return [];
    const to = townById(s, t.deed.to),
      go = t.deed.got ? t : to;
    return [{ town: t, to: go, back: !!t.deed.got }];
  });
NOTES.push((s) =>
  deedsNow(s).map((d) => ({
    label: 'Promised at ' + d.town.name,
    text: d.back
      ? 'You have what ' + d.town.name + ' sent you for. Take it back to ' + d.town.elder + '.'
      : 'Take what you were given to the elder of ' + d.to.name + '.',
  })),
);
export { among, conditionOf, deedsNow, livedAt, lonely, placeOf, thereOf };
