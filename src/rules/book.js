/* The book of a world (commission 13): what is remembered of who was here and what they did, and the last page made of it when
   the world is finished or left. Content: content/after.js (book). Switch: `stay`.

   Most of the page is read off the world as it stands (homes, shelves, signs, countries). What nothing else keeps is in
   s.book, which is optional and begins the first time anything is done in a world:
     who    [{ n, name, from, to, how, by, land }]: every traveller there has been, by number; how and where they died
     met, kills, saved      counts        tamed, great   names of creatures that know you, and of great ones that went home
     mates  names of those who walked with you         deep   { name, level }: the furthest down anybody went */
import { C, aOrAn, byId, clock, on, theName } from './core.js';
import { outdoorRec } from './areas.js';
import { charTitle } from './character.js';
import { spOf } from './combat.js';
import { folkOf } from './companions.js';
import { companyOff, mateOf } from './company.js';
import { deepById } from './deeps.js';
import { cap, homeHas, homeOf, listed, placesOf, homeSteps } from './home.js';
import { itemName } from './items.js';
import { SWITCHES } from './hooks.js';
import { mainPlot, plotsOf } from './plots.js';
import { muleOf } from './mule.js';
import { regionName } from './regionrares.js';
import { lexicon, peek as notebook } from './script.js';

SWITCHES.push(['stay', 'Reasons to stay']);
const X = () => C.book;
const stayOff = (s) => !!(s.off && s.off.stay);
const bookOf = (s) => (s.book = s.book || { who: [], met: 0, kills: 0, saved: 0, tamed: [], great: [], mates: [] });
const once = (list, name) => list.includes(name) || list.push(name);

/* ---------- what is written down as it happens ---------- */
on('did', (s) => {
  if (!s.char || !s.player || stayOff(s)) return;
  const b = bookOf(s),
    n = s.travellers || 1;
  let w = b.who[b.who.length - 1];
  if (!w || w.n !== n) {
    // (the number tells how many went before, in a world that is older than its book)
    w = { n, name: charTitle(s.char), from: clock(s).day };
    b.who.push(w);
  }
  if (s.over && !s.over.won && !w.to) {
    Object.assign(w, { to: clock(s).day, how: s.over.cause || '' });
    if (s.over.by) w.by = s.over.by;
    if (!s.realm) w.land = regionName(s, outdoorRec(s));
  }
  const c = mateOf(s);
  if (c) once(b.mates, c.name);
});
on('killed', (s, d) => {
  if (stayOff(s) || !s.char) return;
  const b = bookOf(s);
  b.kills++;
  b.met++;
});
on('metEnd', (s, d) => {
  if (stayOff(s) || !s.char) return;
  const b = bookOf(s);
  b.met++;
  if (d.how === 'tamed' && d.c) once(b.tamed, theName(spOf(s, d.c).name));
});
on('quit', (s, d) => !stayOff(s) && s.char && once(bookOf(s).great, theName(spOf(s, d.c).name)));
on('momentEnd', (s, d) => {
  if (!stayOff(s) && d.over === 'saved' && s.char) bookOf(s).saved++;
});
on('levelEntered', (s, d) => {
  if (stayOff(s) || !d.deep || !s.char) return;
  const b = bookOf(s),
    q = deepById(s, d.deep);
  if (q && (!b.deep || d.level > b.deep.level)) b.deep = { name: q.name, level: d.level };
});

/* ---------- counting ---------- */
const landsSeen = (s) => Object.values(s.areas).filter((a) => a.kind === 'region' && a.visited && !a.id.includes(':')).length;
const landsOf = (s) => {
  const w = (s.realms && s.realms.home && s.realms.home.world) || s.world;
  return w.cols * w.rows;
};
const signsSeen = (s) => [Object.keys(notebook(s).k).length, lexicon(s).ids.length];

/* ---------- the page ---------- */
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
const some = (list, n) => listed(list.length > n ? list.slice(0, n).concat(list.length - n + ' more') : list, ' and '); // prettier-ignore
const count = (T, n, o) => fill(n === 1 ? T.one : T.more, Object.assign({ n }, o));
// The lines of a world's page: { title, lines, text }. more: lines another piece has to add before the end (after.js, callers.js).
const PAGE_LINES = [];
function lastPage(s) {
  const T = X(),
    b = s.book || bookOf({}),
    out = [],
    add = (t) => t && out.push(t),
    day = clock(s).day,
    n = s.travellers || 1,
    ended = s.after || (s.over && s.over.won ? { day, ending: s.over.ending } : null),
    civ = s.civ && s.civ.name ? s.civ.name : 'Others';
  add(fill(T.world, { biome: byId(C.biomes, s.areas.overworld.biome).name, n: landsOf(s), Civ: cap(civ) }));
  // who
  const who = b.who.length || !s.char ? b.who : [{ n, name: charTitle(s.char), from: day }],
    told = who.length > 5 ? who.slice(0, 4).concat(who.slice(-1)) : who,
    before = who.length ? who[0].n - 1 : 0;
  if (before) add(count(T.older, before));
  told.forEach((w, i) => {
    if (i === 4) add(fill(T.more, { n: who.length - 4 }));
    const last = w === who[who.length - 1],
      end = w.to
        ? fill(T.how[w.how] || T.how[''], { to: w.to, by: w.by && aOrAn(w.by) }) + (w.land ? fill(T.where, { land: w.land }) : '')
        : last && ended
          ? T.lives
          : last
            ? T.still
            : '';
    add(fill(i || w.from > 1 ? T.came : T.first, { who: w.name, from: w.from }) + end + '.');
  });
  // the great trouble
  const main = mainPlot(s);
  if (ended && ended.ending) add(fill(T.ending, { end: ended.ending, day: ended.day }));
  else if (ended) add(fill(T.relic, { relic: s.quest.relic, dest: s.quest.dest, day: ended.day }));
  else if (main && main.known && main.kind !== 'relic') add(fill(T.undone, { trouble: byId(C.plots.kinds, main.kind).name }));
  else if (s.quest && s.quest.told) add(fill(T.undone, { trouble: 'The old story of the ' + s.quest.relic }));
  else add(T.unheard);
  const sides = plotsOf(s).filter((p) => p.done && p !== main).length;
  if (sides) add(count(T.sides, sides));
  // the house
  const h = homeOf(s),
    folk = h && !companyOff(s) ? folkOf(h) : [];
  if (h) {
    const parts = homeSteps()
        .concat(C.home.more)
        .filter((q) => homeHas(h, q.id))
        .map((q) => q.name.replace(/^./, (c) => c.toLowerCase())),
      places = placesOf(s).length;
    add(fill(places > 1 ? T.homes : T.home, { n: places, name: h.name, day: h.since, parts: some(parts, 6) }));
    const shelf = h.shelf.map((e) => {
      const a = s.areas[e.from];
      return 'the ' + itemName(e.item) + (a && a.kind === 'region' && a.id !== h.area ? ' from ' + regionName(s, a) : '');
    });
    if (shelf.length) add(fill(T.shelf, { things: some(shelf, 3) }));
  }
  // who was with them
  const lost = companyOff(s) ? [] : (s.lost || []).map((q) => q.name),
    went = b.mates.filter((q) => !lost.includes(q) && !folk.some((f) => f.name === q));
  if (went.length) add(fill(T.with, { names: some(went, 3) }));
  if (folk.length) add(count(T.folk, folk.length, { names: some(folk.map((q) => q.name), 3) })); // prettier-ignore
  if (lost.length) add(count(T.lost, lost.length, { names: some(lost, 3) }));
  const m = muleOf(s);
  if (m && m.name) add(fill(T.mule, { name: m.name }));
  // what they saw, and what they let be
  const [k, of] = signsSeen(s);
  add(
    fill(T.seen, { n: landsSeen(s), of: landsOf(s) }) +
      (k ? fill(T.signs, { n: k, of }) : '') +
      (b.deep ? fill(T.deep, { name: b.deep.name, level: T.levels[Math.min(b.deep.level, T.levels.length) - 1] }) : '') +
      '.',
  );
  if (b.met === 1 && !b.kills) add(T.met.one);
  else if (b.met) add(fill(b.kills ? T.met.some : T.met.none, { n: b.met, k: b.kills }));
  if (b.tamed.length) add(cap(fill(T.tamed, { names: some(b.tamed, 2) })));
  if (b.great.length) add(cap(fill(T.great, { names: some(b.great, 2) })));
  if (b.saved) add(count(T.saved, b.saved));
  for (const f of PAGE_LINES) for (const l of f(s) || []) add(l);
  if (s.after && day > s.after.day) add(day - s.after.day === 1 ? T.afterOne : fill(T.after, { n: day - s.after.day }));
  // the last line
  const lit = homeHas(h, 'roof'),
    end = folk.length ? 'folk' : lit && ended ? 'lamp' : lit ? 'heir' : h ? 'home' : ended ? 'after' : '';
  add(fill(T.close[end], { name: folk.length ? folk[0].name : '' }));
  const sign = fill(T.sign, { seed: (s.realms && s.realms.home && s.realms.home.seed) || s.seed }) + (s.cheated ? T.cheat : '');
  return { title: T.title, lines: out, sign, text: out.join('\n') + '\n' + sign };
}

export { PAGE_LINES, bookOf, landsOf, landsSeen, lastPage, signsSeen, stayOff };
