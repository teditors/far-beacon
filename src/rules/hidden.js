/* What a town hides (commission 16, switch `hidden`), from content/hidden.js: do not read that file if you would rather find out. Written in the town's record as it is founded
   (t.secret, an id; new worlds only: world.folk 3, and never in a town that has another story), and so is what the traveller knows of it:

     t.hid    { saw: [numbers of the clues noticed], asked (the day anybody was last asked), wrong (the day of a wrong guess), day (found out), way, done (day), shown, ate }
     hidesOf(s, t)      { c, know, way, seen }: the entry in the content, whether it is found out, the way it was settled, and whether that shows yet; null for most towns
     folkAt(s, t).hides  its id, for the view, and .after once there is something to see of how it was settled

   A clue is noticed where it is (`at`), one at a time and not all in one day's walk; or by saying to somebody that things are odd. Every clue is true, and shows in the journal.
   With enough of them the traveller may say what they think: one of three guesses is right. What is found out stays so. */
import { C, byId, on, say, stream } from './core.js';
import { FOLK_MORE, NOTES, RUMOURS, SETTLERS, SWITCHES, TALK_MORE } from './hooks.js';
import { allTowns, areaRec, curTown, mapOf, townById } from './areas.js';
import { among, conditionOf } from './conditions.js';
import { folkAt } from './folk.js';
import { itemName, makeItem } from './items.js';
import { gainXp } from './progress.js';
import { bumpName, feel } from './residents.js';
import { STANDS, spotFor } from './stands.js';

SWITCHES.push(['hidden', 'What a town hides, about one in twenty: things to notice, and to find out (made with a new world)']);
const X = () => C.hidden;
const DAY = (s) => Math.floor((s.time + 360) / 1440);
const HOUR = (s) => Math.floor(((s.time + 360) % 1440) / 60);
const keyOf = (t) => t.id || 'town';
const pickOf = (r, a) => a[Math.floor(r() * a.length) % a.length];
const fill = (t, text, p) =>
  text
    .replace(/\{elder\}/g, t.elder)
    .replace(/\{town\}/g, t.name)
    .replace(/\{name\}/g, p ? p.name : t.elder);

/* ---------- which towns ---------- */
// whether it may be hidden by these people: some of it is never told of some peoples, nor of a mixture with them
const may = (c, f) => !(c.never || []).some((id) => Object.values(f.parts).includes(id) || (f.two && f.two.id === id));
SETTLERS.push((s, t) => {
  if ((s.world.folk || 1) < 3 || (s.off && s.off.hidden)) return;
  const want = (s.gen || {}).hid,
    r = stream(s.seed, 'folk:hidden:' + keyOf(t));
  if (want === 'none' || t.odd || t.cond || (!want && r() >= X().chance)) return;
  const f = folkAt(s, t),
    had = allTowns(s).map((q) => q.secret),
    l = X().list.filter((c) => may(c, f) && (want ? c.id === want : !had.includes(c.id) && !(c.notHome && !t.id)));
  let x = r() * l.reduce((a, c) => a + c.w, 0);
  const c = l.find((q) => (x -= q.w) < 0) || l[0];
  if (c) t.secret = c.id;
});
function hidesOf(s, t) {
  const c = t && t.secret && !(s.off && s.off.hidden) && !conditionOf(s, t) && byId(X().list, t.secret),
    cul = c && (t === s.town ? s.townCulture : t.culture);
  if (!c || (cul && cul.rare === 'unfallen') || !may(c, folkAt(s, t, true))) return null;
  const h = t.hid || {},
    way = byId(c.ways, h.way) || null;
  return { c, know: h.day !== undefined, way, seen: !!way && DAY(s) > h.done };
}
FOLK_MORE.push((s, t, f) => {
  // (folkAt is asked by hidesOf too, for the peoples alone)
  if (!t.secret || f.bare) return;
  const q = hidesOf(s, t);
  if (!q) return;
  f.hides = q.c.id;
  if (!q.seen) return;
  const before = f.says;
  f.after = q.way.id;
  f.befell = fill(t, q.way.seen);
  f.says = (p, day) => ((p.seed + day) % 2 ? before && before(p, day - 1) : fill(t, q.way.says[(p.seed >> 2) % 2], p));
});
// what of it stands in the square, on two tiles that nobody walks through
function hiddenAt(s, t) {
  const m = hidesOf(s, t) && s.areas[keyOf(t)] && mapOf(s, keyOf(t));
  return m && m.terrain ? spotFor(m, t.name.length % 4) : null;
}
STANDS.push((s, town) => hiddenAt(s, townById(s, town)));

/* ---------- noticing ---------- */
const know = (t) => (t.hid = t.hid || { saw: [] });
function notice(s, t, i) {
  const h = know(t),
    first = !h.saw.length;
  h.saw.push(i);
  h.next = s.time + 40; // (one does not notice everything at once)
  if (first) gainXp(s, 2);
  if (h.saw.length === X().need) say(s, 'You begin to have an idea about ' + t.name + '. You could say it to somebody.', 'good');
}
// which of the places in the content one is in now
function placesOf(s, t) {
  const rec = areaRec(s);
  if (rec.kind === 'house') return [{ elder: 'elder', inn: 'inn', shop: 'shop' }[rec.b.kind]];
  if (rec.kind !== 'town') return [];
  const at = hiddenAt(s, t),
    near = at && Math.min(...at.map((q) => Math.max(Math.abs(q.x - s.player.x), Math.abs(q.y - s.player.y)))) <= 4,
    h = HOUR(s);
  return (near ? ['square'] : []).concat(h >= 22 || h < 5 ? ['night'] : ['street']);
}
on('did', (s) => {
  const rec = areaRec(s);
  if (s.over || s.combat || (rec.kind !== 'town' && rec.kind !== 'house')) return;
  const t = rec.kind === 'town' ? curTown(s) : townById(s, rec.town),
    q = t && t.secret && hidesOf(s, t);
  if (!q) return;
  if (q.seen && !t.hid.shown) return void ((t.hid.shown = 1), say(s, fill(t, q.way.seen), 'good'));
  const h = t.hid;
  if (q.know || (h && s.time < h.next)) return;
  // a day's walk shows two at most
  if (h && h.today === DAY(s) && h.n >= 2) return;
  const at = placesOf(s, t),
    i = q.c.clues.findIndex((c, k) => at.includes(c.at) && !(h && h.saw.includes(k)));
  if (i < 0) return;
  const k = know(t);
  if (k.today !== DAY(s)) (k.today = DAY(s)), (k.n = 0);
  k.n++;
  say(s, fill(t, q.c.clues[i].text));
  notice(s, t, i);
});

/* ---------- asking, guessing, deciding ---------- */
// three guesses, the true one among them, in an order of this town's own
function guesses(s, t, c) {
  const r = stream(s.seed, 'folk:guess:' + keyOf(t)),
    others = X().list.filter((q) => q !== c),
    out = [c];
  while (out.length < 3) out.splice(Math.floor(r() * (out.length + 1)), 0, others.splice(Math.floor(r() * others.length), 1)[0]);
  return out;
}
function settle(s, t, p, w) {
  const h = t.hid,
    G = C.conditions.gain,
    it = makeItem(s, pickOf(stream(s.seed, 'folk:hush:' + keyOf(t)), G.gifts), null, null, true);
  h.way = w.id;
  among(s, w.hours * 60);
  h.done = DAY(s);
  bumpName(s, keyOf(t), G.name);
  for (const q of p.kin) feel(s, q, q === p ? 3 : 1);
  gainXp(s, G.xp);
  s.player.items.push(it);
  say(s, 'They will not let you go without something: ' + itemName(it) + '.', 'good');
}
TALK_MORE.push({
  options(s, p) {
    const t = p.age !== 'child' && townById(s, p.town),
      q = t && t.secret && hidesOf(s, t);
    if (!q || q.way) return [];
    const { c } = q,
      h = t.hid || { saw: [] },
      out = [];
    if (q.know) return c.ways.map((w) => ({ id: 'hidDo', arg: w.id, label: w.label, go: w.go, note: w.note + ' Three hours.' }));
    if (c.dinner && (p.keeper === 'inn' || p.keeper === 'elder') && h.ate !== DAY(s))
      out.push(Object.assign({ id: 'hidDine' }, c.dinner.ask, { note: h.ate === undefined ? c.dinner.note : c.dinner.warned }));
    if (h.saw.length && h.asked !== DAY(s) + ':' + p.id && c.clues.some((k, i) => k.at === 'talk' && !h.saw.includes(i)))
      out.push(Object.assign({ id: 'hidAsk' }, X().ask));
    if (h.saw.length >= X().need && h.wrong !== DAY(s))
      for (const g of guesses(s, t, c)) out.push(Object.assign({ id: 'hidSay', arg: g.id, label: g.guess }, X().guess));
    return out;
  },
  use(s, p, id, arg) {
    if (!/^hid/.test(id)) return null;
    const t = townById(s, p.town),
      { c } = hidesOf(s, t),
      h = know(t);
    if (id === 'hidAsk') {
      const i = c.clues.findIndex((k, j) => k.at === 'talk' && !h.saw.includes(j));
      h.asked = DAY(s) + ':' + p.id;
      notice(s, t, i);
      return fill(t, c.clues[i].text, p);
    }
    if (id === 'hidDine') return dine(s, t, p, c);
    if (id === 'hidSay') {
      if (arg !== c.id) {
        h.wrong = DAY(s);
        return fill(t, X().wrong[(p.seed + DAY(s)) % X().wrong.length], p);
      }
      h.day = DAY(s);
      gainXp(s, 10);
      say(s, fill(t, X().found), 'good');
      return fill(t, c.true, p);
    }
    const w = byId(c.ways, arg);
    settle(s, t, p, w);
    return fill(t, w.text, p);
  },
});
// An invitation. The first is a warning and nothing else; whoever comes back for more loses a night and some of their strength, and never their life.
function dine(s, t, p, c) {
  const h = t.hid,
    warned = h.ate !== undefined;
  h.ate = DAY(s);
  if (!warned) {
    among(s, 60);
    return fill(t, c.dinner.first, p);
  }
  among(s, ((29 - HOUR(s)) % 24 || 24) * 60); // (until five in the morning)
  h.ate = DAY(s);
  s.player.hp = Math.max(1, s.player.hp - Math.round(s.player.hpMax * 0.25));
  return fill(t, c.dinner.again, p);
}

/* ---------- what is told of it, and what one has written down ---------- */
RUMOURS.push((s, out) => {
  const here = keyOf(curTown(s));
  for (const t of allTowns(s)) {
    const q = keyOf(t) !== here && t.secret && hidesOf(s, t);
    if (!q) continue;
    if (q.way) out.push(() => fill(t, q.way.gossip));
    else if (!t.met) out.push(() => fill(t, q.c.rumour));
  }
});
NOTES.push((s) =>
  allTowns(s).flatMap((t) => {
    const q = t.hid && t.hid.saw.length && hidesOf(s, t);
    if (!q) return [];
    const text = q.know
      ? q.c.name + '. ' + (q.way ? fill(t, q.way.seen) : 'What is to become of it is for you to say, to anybody there.')
      : t.hid.saw.map((i) => fill(t, q.c.clues[i].text)).join(' ');
    return [{ label: q.know ? 'What they hid in ' + t.name : 'Odd things in ' + t.name, text }];
  }),
);
export { hiddenAt, hidesOf };
