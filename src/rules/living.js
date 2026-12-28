/* A living from the land (commission 13): every town lacks something, and would pay well to have it brought. Content:
   content/stay.js (living). Switch: `stay`.

   What it lacks follows from the land and the seed (wantOf) and is never stored: a good that is really made in another town,
   or a thing that somebody with a bench could make. Each time you bring it the price goes up a little, and after the third their own
   carter will go by the way you showed them; your part of that waits in the town, never at home.
   Kept on a town's record, optional: asks { c: times brought, day: not before, told: 1, route: the time you were last paid } */
import { C, clock, say, stream } from './core.js';
import { allTowns, areaRec, curTown, homePos, inTown, townArea, townId } from './areas.js';
import { PAGE_LINES, stayOff } from './book.js';
import { ACTIONS, NOTES } from './hooks.js';
import { dirFrom, siteHere } from './map.js';
import { doorNow } from './residents.js';
import { gainXp } from './progress.js';
import { goodOf, goodSellAt, townMakes } from './trade.js';

const X = () => C.stay.living;
// What town t lacks: { kind: 'goods' | 'item', id, n, from: the town that makes it } or null.
function wantOf(s, t) {
  const r = stream(s.seed, 'want:' + townId(t)),
    roll = r(),
    pick = r(),
    many = X().n[0] + Math.floor(r() * (X().n[1] - X().n[0] + 1)),
    here = homePos(s, townArea(s, t), t.x, t.y),
    far = (o) => ((p) => Math.hypot(p.x - here.x, p.y - here.y))(homePos(s, townArea(s, o), o.x, o.y)),
    others = allTowns(s).filter((o) => o !== t && !o.realm && s.areas[townArea(s, o)]).sort((a, b) => far(a) - far(b)), // prettier-ignore
    open = C.trade.goods
      .filter((g) => !townMakes(s, t, g))
      .map((g) => ({ g, from: others.find((o) => townMakes(s, o, g)) }))
      .filter((q) => q.from);
  if (open.length && roll >= X().craftChance) {
    const q = open[Math.floor(pick * open.length)];
    return { kind: 'goods', id: q.g.id, n: many, from: q.from };
  }
  const k = X().crafts[Math.floor(pick * X().crafts.length)];
  return { kind: 'item', id: k.item, n: 1, what: k.what, pay: k.pay };
}
const asksOf = (t) => t.asks || {};
function payFor(s, t, w) {
  const up = X().step * Math.min(X().most, asksOf(t).c || 0);
  return Math.round(w.kind === 'item' ? w.pay * (1 + up) : goodSellAt(s, t, w.id) * w.n * (X().bonus + up));
}
const whatOf = (w) => (w.kind === 'item' ? w.what : w.n + ' ' + goodOf(w.id).name.toLowerCase());
const mine = (s, w) =>
  w.kind === 'goods'
    ? (s.player.goods || {})[w.id] || 0
    : s.player.items.filter((i) => i.base === w.id && !i.eq && !i.art).length;
const inStock = (t, w) => w.kind === 'item' && (t.stock || []).some((i) => i.base === w.id);
// At the shop, over the counter or at its door, while it is open.
function atShop(s) {
  if (stayOff(s) || s.realm || s.combat || !s.char) return null;
  const rec = areaRec(s),
    shop = rec.kind === 'house' ? rec.b.kind === 'shop' : inTown(s) && (siteHere(s) || {}).kind === 'shop';
  return shop && !curTown(s).realm && doorNow(s, rec.kind === 'house' ? rec.town : s.area, 'shop') !== 'shut' ? curTown(s) : null;
}
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
const share = (s, t) => Math.min(X().route.most, Math.floor(((s.time - asksOf(t).route) / 1440) * X().route.each));
function wantInfo(s) {
  const t = atShop(s),
    w = t && wantOf(s, t);
  if (!t) return null;
  const a = (t.asks = t.asks || {}),
    L = X(),
    pay = payFor(s, t, w),
    o = { town: t.name, merchant: t.merchant, what: whatOf(w), pay, day: a.day, n: mine(s, w) },
    at = w.from && homePos(s, townArea(s, w.from), w.from.x, w.from.y),
    here = homePos(s, townArea(s, t), t.x, t.y),
    rests = clock(s).day < (a.day || 0) || inStock(t, w),
    text = [],
    opt = [];
  a.told = 1;
  if (a.route !== undefined) {
    const n = share(s, t);
    if (n > 0) opt.push({ id: 'part', label: fill(L.route.has, { n }), go: 'Take' });
    else text.push(L.route.none);
  }
  if (rests) text.push(fill(L.rest, Object.assign(o, { day: a.day || clock(s).day + L.days })));
  else {
    if (a.c) text.push(fill(L.again, o));
    text.push(fill(L.asks, Object.assign({ why: w.from ? fill(L.why.good, { from: w.from.name, dir: dirFrom(here, at.x, at.y) }) : L.why.craft }, o))); // prettier-ignore
    opt.push({
      id: 'give',
      label: fill(L.give.label, o),
      go: L.give.go,
      note: o.n >= w.n ? null : o.n ? fill(L.give.part, o) : L.give.none,
      off: o.n >= w.n ? undefined : 1,
    });
  }
  if (w.from && (a.c || 0) >= L.route.at && a.route === undefined)
    opt.push({ id: 'route', label: L.route.label, go: L.route.go, note: L.route.note });
  return { title: fill(L.title, o), note: null, text, options: opt };
}
function wantUse(s, id) {
  const t = atShop(s),
    w = t && wantOf(s, t);
  if (!t || s.over || !wantInfo(s).options.some((o) => o.id === id && !o.off)) return false;
  const a = t.asks,
    p = s.player;
  if (id === 'part') {
    p.coin += share(s, t);
    a.route = s.time;
    return true;
  }
  if (id === 'route') {
    a.route = s.time;
    say(s, X().route.done, 'good');
    return true;
  }
  const pay = payFor(s, t, w);
  if (w.kind === 'goods') p.goods[w.id] -= w.n;
  else p.items.splice(p.items.findIndex((i) => i.base === w.id && !i.eq && !i.art), 1); // prettier-ignore
  p.coin += pay;
  a.c = (a.c || 0) + 1;
  a.day = clock(s).day + X().days;
  say(s, fill(X().done, { merchant: t.merchant, pay }), 'good');
  if (a.c <= 3) gainXp(s, 10);
  return true;
}
ACTIONS.push((s, st, a) => {
  const t = atShop(s);
  if (t) a.push({ id: 'townAsk', section: 'want', label: fill(X().label, { town: t.name }), hint: X().hint });
});
const routes = (s) => (stayOff(s) ? [] : allTowns(s).filter((t) => asksOf(t).route !== undefined));
NOTES.push((s) => {
  const N = X().note;
  if (stayOff(s) || s.realm) return [];
  return allTowns(s)
    .filter((t) => asksOf(t).told)
    .map((t) => {
      const w = wantOf(s, t),
        o = { town: t.name, What: whatOf(w).replace(/^./, (c) => c.toUpperCase()), pay: payFor(s, t, w), day: asksOf(t).day },
        rests = clock(s).day < (asksOf(t).day || 0);
      return {
        label: fill(N.label, o),
        text: fill(rests ? N.later : N.text, o) + (asksOf(t).route !== undefined ? ' ' + N.route : ''),
      };
    });
});
PAGE_LINES.push((s) => {
  const n = routes(s).length;
  return n ? [n === 1 ? X().page.one : fill(X().page.more, { n })] : [];
});

export { wantInfo, wantOf, wantUse };
