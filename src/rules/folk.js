/* The peoples of a world, from content/folk.js (commission 14). Nothing is stored: who a town's people are follows from
   the world's seed and the town's race (t.race), so old worlds have them too and nothing in them moves.
     worldFolk(s)      the cultures of this world, each with its own name and palette
     raceFolk(s, id)   the culture of a race, as four parts { bones, skin, body, habits }; a hybrid's are its parents', mixed
     folkAt(s, town)   everything about a town's people: parts, palette, land, name, condition, odd (the impossible town)
   In new worlds a town's race is one of those the world offers, and one whose culture would live in that land (SETTLERS).
   In old ones the race stays, and a culture that would never live there gives way to another of the world's. */
import { C, byId, on, say, stream } from './core.js';
import { FOLK_MORE, HABITS, LATE, NOTES, SETTLERS, SKETCHERS, STRANGERS, TALK_MORE } from './hooks.js';
import { allTowns, curTown, inTown, regionId, townArea, townById, withTown } from './areas.js';
import { offerOf } from './roster.js';
import { ensureBiomes } from './biomegen.js';
import { firstTownRegion } from './plot.js';
import { peopleOfBiome, roadBook, stopOf, tourPeoples } from './tour.js';
import { forPeople, forTown, paletteOf, palettesOf } from './palettes.js';
import { feel, nowAt as whereNow, peopleOf } from './residents.js';
import { advance } from './systems.js';

const F = () => C.folk;
const culture = (id) => byId(F().cultures, id);
const pickOf = (r, a) => a[Math.floor(r() * a.length) % a.length];
const PARTS = ['bones', 'skin', 'body', 'habits'];

// the climate of a biome, which is its land (townlooks.js has those of the hand-made biomes)
function landOf(biomeId) {
  const b = byId(C.biomes, biomeId);
  return (b && b.parts && b.parts.climate) || C.townLooks.biomeClimate[biomeId] || 'temperate';
}
const townLand = (s, t) => {
  const rec = s.areas[townArea(s, t)];
  return landOf((rec && rec.biome) || s.biome);
};
// the biome of a region that may not have been built yet
function biomeAt(s, id) {
  const { cols, rows, sketch } = s.world;
  for (let cy = 0; cy < rows; cy++)
    for (let cx = 0; cx < cols; cx++) if (regionId(s, cx, cy) === id) return sketch[cy * cols + cx].biome;
  return s.biome;
}
const fits = (c, land) => (c.home.includes(land) ? 2 : c.no.includes(land) ? 0 : 1);

/* ---------- the peoples of one world ---------- */
/* Which roll of peoples a world was made with is written in it (world.folk): 2 since commission 15. A world made before has none
   written, and keeps the peoples it had: only those without a `since`. */
SKETCHERS.push((seed, world) => (world.folk = 4)); // (3: since commission 16, when things began to befall them: conditions.js; 4: since commission 17, with great buildings one can climb: storeys.js)
let kept = { key: null };
function worldFolk(s) {
  const gen = s.gen || {},
    roll = (s.world && s.world.folk) || 1,
    key =
      roll +
      (s.world && s.world.tour ? 'T' : '') +
      '|' +
      s.seed +
      '|' +
      (gen.folk || '') +
      '|' +
      (gen.palette || '') +
      '|' +
      F().cultures.length;
  if (kept.key === key) return kept;
  const r = stream(s.seed, 'folk'),
    pool = F().cultures.filter((c) => (c.since || 1) <= roll),
    [lo, hi] = roll > 1 ? F().perWorldNow : F().perWorld,
    want = Math.min(pool.length, lo + Math.floor(r() * (hi - lo + 1))),
    list = [];
  while (list.length < want) list.push(pool.splice(Math.floor(r() * pool.length), 1)[0].id);
  // some people for every land: the last comers give way to one who can live where the others will not
  for (const land in F().lands)
    if (!list.some((id) => fits(culture(id), land))) {
      const c = pool.find((q) => fits(q, land));
      if (c) list.push(c.id);
    }
  if (s.world && s.world.tour) list.splice(0, list.length, ...tourPeoples(s.seed, roll)); // (the Grand Tour: everybody)
  if (gen.folk) list.splice(0, list.length, ...String(gen.folk).split(/[+*]/).filter(culture));
  const of = {};
  for (const id of F().cultures.map((c) => c.id)) {
    const q = stream(s.seed, 'folk:' + id),
      n = culture(id).names;
    of[id] = {
      id,
      name: pickOf(q, n.a) + pickOf(q, n.b),
      palette: forPeople(s, gen.palette || pickOf(q, palettesOf(s)).id, id),
      first: pickOf(q, n.a),
      last: pickOf(q, n.b),
    };
  }
  return (kept = { key, list, of });
}
// which culture a race of this world has; hybrids: both their parents'
function raceCultures(s, raceId) {
  const W = worldFolk(s),
    one = (id) => pickOf(stream(s.seed, 'folk:race:' + id), W.list);
  const m = /^hy-/.test(raceId) && byId(C.races, raceId);
  if (!m) return [one(raceId)];
  const ids = C.races.filter((q) => !q.hybrid).map((q) => q.id),
    a = ids.find((p) => ids.some((q) => raceId === 'hy-' + p + '-' + q)),
    b = a && raceId.slice(4 + a.length);
  return a ? [one(a), one(b)] : [one(raceId)];
}
const mixable = (a, b) => a !== b && F().mixes.some((m) => m.includes(a) && m.includes(b));
// The four parts of a mix. One parent gives the bones and the habits, the other the skin and the clothes: shapes from one,
// surfaces from the other, never half the models of both.
const mixOf = (a, b) => ({ bones: a, skin: b, body: b, habits: a });
const pure = (id) => ({ bones: id, skin: id, body: id, habits: id });
function raceFolk(s, raceId) {
  const forced = String((s.gen || {}).folk || '').split('*'); // 'burghers*afronauts': that mix, for Tinker
  if (forced.length === 2 && culture(forced[0]) && culture(forced[1]))
    return s.gen.how && s.gen.how !== 'marriage' ? pure(forced[0]) : mixOf(forced[0], forced[1]); // (meeting.js has the others)
  const [a, b] = raceCultures(s, raceId);
  if (!b || a === b || !(s.world.mixed || mixable(a, b))) return pure(a); // (any two may marry, in a world made since commission 15)
  return stream(s.seed, 'folk:race:' + raceId)() < 0.5 ? mixOf(a, b) : mixOf(b, a);
}
const cans = (parts, land) => Math.min(...[parts.bones, parts.skin].map((id) => fits(culture(id), land)));

const nearOf = (W, parts) => {
  const l = W.list.filter((id) => id !== parts.bones && id !== parts.skin);
  // (in a world of one people, asked for on the new world screen, things have come from further off)
  return (l.length ? l : ['burghers', 'daykeepers', 'afronauts', 'domes', 'curves'].filter((id) => id !== parts.bones && id !== parts.skin)).map((id) => ({ id, palette: W.of[id].palette })); // prettier-ignore
};
/* Everything about the people of a town. */
// (peoples: who they are and how they met, and nothing of what befell them or what they hide)
function folkAt(s, t, peoples) {
  t = t || s.town;
  const W = worldFolk(s),
    land = townLand(s, t),
    forced = !!(s.gen && s.gen.folk);
  const stop = stopOf(s, t);
  let parts = stop ? (stop.how === 'marriage' ? mixOf(stop.people, stop.other) : pure(stop.people)) : raceFolk(s, t.race);
  const odd = (t.odd && culture(parts.bones).odd[land]) || null;
  if (!odd && !forced && !stop && !cans(parts, land)) {
    // nobody lives where they never would, but for the one impossible town
    const other = W.list.find((id) => fits(culture(id), land));
    if (other) parts = pure(other);
  }
  const { bones, skin } = parts,
    mixed = bones !== skin,
    own = W.of[bones];
  const f = {
    parts,
    mixed,
    id: mixed ? bones + '*' + skin : bones,
    name: 'the ' + (mixed ? own.first + W.of[skin].last : own.name),
    palette: forTown(s, mixed ? W.of[skin].palette : own.palette, t),
    land,
    condition: 'default',
    odd,
    near: nearOf(W, parts), // the other peoples of this world: what the finders have to build with
    tiles: t.tiles || 0, // the pieces the player has added to the curve-builders' bench
  };
  if (peoples) f.bare = true;
  for (const more of FOLK_MORE) more(s, t, f, W); // how two peoples met there (meeting.js), and what befell them (conditions.js)
  return f;
}
// The people of the open land of a biome (its hamlets): the culture of this world that is most at home there.
function folkOfLand(s, biome) {
  const mine = peopleOfBiome(s, biome.id), // (on the Grand Tour every country is somebody's)
    W = worldFolk(s),
    land = landOf(biome.id) === 'temperate' && biome.parts ? biome.parts.climate : landOf(biome.id),
    best = Math.max(...W.list.map((id) => fits(culture(id), land))),
    id =
      mine ||
      pickOf(
        stream(s.seed, 'folk:of:' + biome.id),
        W.list.filter((q) => fits(culture(q), land) === best),
      );
  return {
    parts: pure(id),
    near: nearOf(W, pure(id)),
    mixed: false,
    id,
    name: 'the ' + W.of[id].name,
    palette: W.of[id].palette,
    land,
    condition: 'default',
    odd: null,
  };
}

/* ---------- settling a new world ---------- */
/* Run as a town is founded: its race becomes one this world really has, whose people would live in this land. The dice that
   made the town are not touched: the names of its elder and merchant come from a stream of their own. */
SETTLERS.push((s, t) => {
  const land = t.id ? townLand(s, t) : landOf(biomeAt(s, firstTownRegion(s))), // the first town is made at home, and moved by the quest
    r = stream(s.seed, 'folk:town:' + (t.id || 'town')),
    offer = offerOf(s.seed, s.gen)
      .races.map((id) => byId(C.races, id))
      .filter((q) => !q.exotic), // (those have no towns of their own)
    rolled = stream(s.seed, 'folk:odd')() < (s.gen && s.gen.odd >= 0 ? s.gen.odd : F().odd);
  const stop = stopOf(s, t);
  if (stop) {
    // on the Grand Tour it is known beforehand who lives where, and how; the race is one of this world's, of both parents where they married
    const both = stop.how === 'marriage';
    if (stop.kind === 'own') t.want = 'city';
    return settle(s, t, pickOf(r, C.races.filter((q) => !q.exotic && !q.kin && !!q.hybrid === both)), r, stop.kind === 'odd'); // prettier-ignore
  }
  if (rolled && !allTowns(s).some((q) => q !== t && q.odd)) {
    const strange = offer.filter((q) => {
      const p = raceFolk(s, q.id);
      return p.bones === p.skin && culture(p.bones).odd[land];
    });
    if (strange.length) return settle(s, t, pickOf(r, strange), r, true);
  }
  // more where they are at home; fewer of mixed blood; and fewer of a people that has many towns here already
  const has = allTowns(s)
      .filter((q) => q !== t)
      .map((q) => raceFolk(s, q.race).bones),
    many = (id) => has.filter((q) => q === id).length,
    w = offer.map((q) => {
      const p = raceFolk(s, q.id);
      return (cans(p, land) ** 2 * (q.hybrid ? (s.world.mixed ? C.mixing.hybrids : 0.5) : 1)) / (1 + many(p.bones));
    }),
    all = w.reduce((a, b) => a + b, 0);
  if (!all) {
    // nobody on offer would live here: neighbours do, the same ones in all of this world's land that is like it
    const plain = C.races.filter((q) => !q.exotic && !q.hybrid && !q.kin && cans(raceFolk(s, q.id), land));
    if (!plain.length) return;
    const id = raceFolk(s, pickOf(stream(s.seed, 'folk:land:' + land), plain).id).bones;
    return settle(
      s,
      t,
      pickOf(
        stream(s.seed, 'folk:others:' + id),
        plain.filter((q) => raceFolk(s, q.id).bones === id),
      ),
      r,
    );
  }
  let x = r() * all;
  settle(s, t, offer[w.findIndex((q) => (x -= q) < 0)] || offer[0], r);
});
function settle(s, t, race, r, odd) {
  if (!race) return;
  t.race = race.id;
  if (odd) t.odd = 1;
  t.elder = pickOf(r, race.names);
  for (let i = 0; i < 20 && (i === 0 || t.merchant === t.elder); i++) t.merchant = pickOf(r, race.names);
}
// A world of one land, if the new world screen asks for it: its countries are all made from that climate (biomegen.js).
SKETCHERS.push((seed, world, off, set) => {
  const at = C.biomeGen.climates.findIndex((c) => set && c.id === set.land);
  if (at < 0) return;
  world.sketch.forEach((e, i) => (e.biome = 'g' + (seed >>> 0) + '_' + (10 * (at + 1) + (i % 2))));
  ensureBiomes(seed, world.sketch);
});

/* ---------- what is told of them ---------- */
// how the town is laid out, where that is worth a word (townplan.js)
function laidOut(s, t) {
  const rec = s.areas[(t || s.town).id || 'town'],
    text = rec && rec.plan && C.townPlans.seen[rec.plan];
  const sort = LATE.sortSeen(s, rec); // (or what kind of town it is: towncorners.js)
  return sort || text ? ' ' + (sort || text) : '';
}
const seenOf = (f) => (f.mixed ? culture(f.parts.skin).seen : culture(f.parts.bones).seen);
function tellOf(s, t) {
  const f = folkAt(s, t),
    c = culture(f.parts.habits),
    skin = culture(f.parts.skin);
  return (
    'These are ' +
    f.name +
    '. ' +
    (f.how
      ? culture(f.how === 'ruins' ? f.two.id : f.parts.bones).seen + '. ' + f.seen + ' '
      : f.mixed
        ? c.seen + '; and yet: ' + skin.seen.charAt(0).toLowerCase() + skin.seen.slice(1) + '. '
        : seenOf(f) + '. ') +
    (f.befell ? f.befell + ' ' : '') +
    c.manner +
    ' ' +
    (f.odd ? f.odd.seen : c.does) +
    (paletteOf(f.palette).seen ? ' ' + paletteOf(f.palette).seen : '') +
    laidOut(s, t)
  );
}
// The time as the clock on a hall would show it, and the day of the daykeepers' count.
function clockSays(s) {
  const m = Math.floor((((s.time + 360) % 1440) + 1440) % 1440);
  return ((Math.floor(m / 60) + 11) % 12) + 1 + ':' + String(m % 60).padStart(2, '0');
}
function dayCount(s, day) {
  const d = day === undefined ? Math.floor((s.time + 360) / 1440) : day,
    N = F().days,
    at = Math.floor(stream(s.seed, 'folk:days')() * N.numbers * N.names.length) + d,
    [name, good] = N.names[at % N.names.length];
  return { n: (at % N.numbers) + 1, i: at % N.names.length, name, good, text: (at % N.numbers) + 1 + ' ' + name };
}
const filled = (s, text) =>
  text.replace('{clock}', clockSays(s)).replace('{day}', dayCount(s).text).replace('{good}', dayCount(s).good);
on('did', (s) => {
  if (!inTown(s)) return;
  const t = curTown(s),
    day = Math.floor((s.time + 360) / 1440);
  if (t.metDay === day) return;
  t.metDay = day;
  withTown(s, t, () => {
    const c = culture(folkAt(s, t).parts.habits);
    if (!t.met) say(s, tellOf(s, t) + ' ' + c.greet, 'good');
    else if (inTown(s)) say(s, filled(s, c.arrive));
    t.met = true;
  });
});
// Asked about their ways they answer, each with their own few things to say; in the impossible town, about that.
TALK_MORE.push({
  options: (s, p) => (p.age !== 'child' && townById(s, p.town) ? [Object.assign({ id: 'askWays' }, F().ask)] : []),
  use(s, p, id) {
    if (id !== 'askWays') return null;
    const f = folkAt(s, townById(s, p.town)),
      list = f.odd ? f.odd.says : culture(f.parts.habits).talk,
      day = Math.floor((s.time + 360) / 1440),
      met = f.says && f.says(p, day);
    if (met) return met;
    const dyed = !f.odd && paletteOf(f.palette).says;
    if (dyed && (p.seed + day) % 6 === 0) return dyed[Math.floor((p.seed + day) / 6) % dyed.length];
    return filled(s, list[(p.seed + day) % list.length]);
  },
});
/* ---------- what they do together ---------- */
const DAY = (s) => Math.floor((s.time + 360) / 1440);
const habitAt = (s, town) => {
  const t = townById(s, town);
  return t ? culture(folkAt(s, t).parts.habits).habit : null;
};
// the day of the count a house looks toward, for the daykeepers: one of the twenty names
const houseDay = (s, home) => Math.floor(stream(s.seed, 'folk:day:' + home)() * F().days.names.length);
HABITS.push({
  plan(s, town, p, d) {
    const h = habitAt(s, town);
    if (!h || p.keeper || (p.job && p.job.id === 'watch')) return null; // doors keep their hours
    const grown = p.kin.filter((q) => q.age !== 'child' && !q.keeper && !(q.job && q.job.id === 'watch')),
      goes =
        h.who === 'one'
          ? grown[d % (grown.length || 1)] === p
          : h.who === 'house'
            ? houseDay(s, p.home) === dayCount(s, d).i
            : (p.seed + d * 7) % 5 > 0;
    return goes ? h.hours.map(([a, b]) => [a, b, h.what]) : null;
  },
  word: (what) => (F().cultures.find((c) => c.habit.what === what) || { habit: {} }).habit.word,
  where(s, town, p, what) {
    const h = habitAt(s, town);
    return h && h.what === what ? h : null;
  },
});
// The hour at which it begins is told to whoever is in the town.
on('did', (s) => {
  if (!inTown(s) || s.over) return;
  const t = curTown(s),
    h = habitAt(s, t.id || 'town'),
    hour = Math.floor((s.time + 360) / 60),
    text = h && h.rings[hour % 24];
  if (!text || t.rang === hour || (h.who === 'house' && !someFeast(s, t))) return;
  t.rang = hour;
  say(s, filled(s, text));
});
const someFeast = (s, t) => peopleOf(s, t.id || 'town').some((p) => houseDay(s, p.home) === dayCount(s).i && !p.keeper);
// Do it with them: once a day in a town, a quarter of an hour, and the same good will from any people.
TALK_MORE.push({
  options(s, p, lv) {
    const h = lv > 0 && habitAt(s, p.town),
      t = h && townById(s, p.town);
    return t && t.joined !== DAY(s) && whereNow(s, p).doing === h.what
      ? [{ id: 'joinIn', label: h.join.label, go: h.join.go, note: h.join.note }]
      : [];
  },
  use(s, p, id) {
    const h = id === 'joinIn' && habitAt(s, p.town);
    if (!h) return null;
    const t = townById(s, p.town);
    t.joined = DAY(s);
    if (h.what === 'tile') t.tiles = (t.tiles || 0) + 1; // it stays (view/folk/curves-town.js)
    for (const q of p.kin) feel(s, q, q === p ? 2 : 1);
    advance(s, 15, 'rest');
    return filled(s, h.join.text.replace('{name}', p.name));
  },
});
// Someone met on the road is of one of this world's peoples too, and dressed like them.
function folkOfStranger(s, name) {
  const W = worldFolk(s),
    id = pickOf(stream(s.seed, 'folk:road:' + name), W.list);
  return { id, name: W.of[id].name, palette: W.of[id].palette };
}
STRANGERS.push((s, name) => {
  const f = folkOfStranger(s, name);
  return f && 'One of the ' + f.name + ', by ' + culture(f.id).known + ', and a long way from home.';
});
// the road book of the Grand Tour (tour.js)
NOTES.push((s) => {
  const W = worldFolk(s),
    book = roadBook(s, (id) => 'the ' + W.of[id].name);
  return book ? [{ label: C.tour.note, text: book.join(' ') }] : [];
});
NOTES.push((s) =>
  allTowns(s)
    .filter((t) => t.met)
    .map((t) => ({ label: folkAt(s, t).name.replace(/^t/, 'T') + ' of ' + t.name, text: tellOf(s, t) })),
);

const cultureFits = (id, land) => fits(culture(id), land);
export {
  culture as cultureOf,
  cultureFits,
  townLand,
  clockSays,
  dayCount,
  houseDay,
  folkAt,
  folkOfLand,
  folkOfStranger,
  landOf,
  mixOf,
  raceFolk,
  tellOf,
  worldFolk,
  PARTS as FOLK_PARTS,
};
