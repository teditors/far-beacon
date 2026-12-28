/* Who comes to your door, the troubles a house has, and neighbours (commission 13). Content: content/stay.js. Switch: `stay`.

   Nothing here runs while you are away. Who is there is settled as you come in at the door (COMING, home.js), from the seed and
   how often you have come home, so it cannot be had by waiting: somebody comes because you have been somewhere. Nobody has to be
   answered: whoever is left standing goes on by themselves after a day. No trouble takes away anything you built.

   Kept, all optional:
     s.caller = { id, t, name, seed, climate, town, used, ... }    who is at the door now, and what they have to do with
     s.due    = [{ id, t, ...the same }]                           who will come, not before t
     s.woe    = { id, home, t, due, done, who }                    a trouble of the house, over on day `due`
   In a home's record (home.js):
     near  [{ id: craft, name, seed, climate, day, trip }]  the neighbours; trip: the return on which you last bought from them
     place its name, once it is one     called { id: day }  who has been     alone 1 if you said so     deed 1 if it is yours in writing
     bowl  1 with a bowl by the water   chill  the return on which the frost had been in */
import { C, byId, clock, emit, on, say, stream } from './core.js';
import { allTowns, ensureRegion, homePos, mapOf, townArea, townById, townId, townInRegion, worldPos } from './areas.js';
import { PAGE_LINES, landsOf, landsSeen, signsSeen, stayOff } from './book.js';
import { folkOf } from './companions.js';
import { companyOff } from './company.js';
import { COMING, FAR, MORE, PAGES, USES, cap, homeHas, homeHere, homeOf, homeSenses, homeSpot, listed, livesIn, openTo } from './home.js'; // prettier-ignore
import { ACTIONS } from './hooks.js';
import { genItem, itemName, makeItem } from './items.js';
import { dirFrom } from './map.js';
import { climate } from './perils.js';
import { gainXp } from './progress.js';
import { mark } from './quest.js';
import { bumpName, feel, personById } from './residents.js';
import { advance } from './systems.js';
import { rumour } from './townlife.js';
import { goodOf } from './trade.js';
import { nearestUnknown } from './wayfarers.js';

const X = () => C.stay;
const callerOf = (s) => (s.caller && !stayOff(s) ? s.caller : null);
const entry = (id) => byId(X().callers, id);
const lost = (s) => (companyOff(s) ? [] : (s.lost || []).filter((q) => !q.told));
const people = (s, h) => (companyOff(s) ? [] : folkOf(h)).concat(h.near || []);
const pickOf = (r, l) => l[Math.floor(r() * l.length) % l.length];

/* ---------- words ---------- */
function townOfHome(s, h) {
  const at = homeSpot(s, h);
  let best = null;
  for (const t of allTowns(s)) {
    if (t.realm || !s.areas[townArea(s, t)]) continue;
    const p = homePos(s, townArea(s, t), t.x, t.y),
      d = Math.hypot(p.x - at.x, p.y - at.y);
    if (!best || d < best.d) best = { d, t };
  }
  return best && best.t;
}
function fill(s, q, text) {
  const t = q.town && townById(s, q.town),
    n = landsSeen(s),
    craft = q.craft && byId(X().near.crafts, q.craft),
    o = {
      name: q.name,
      town: t ? t.name : 'the town',
      craft: craft && craft.role,
      owed: q.owed,
      lands: q.lands,
      mine: n + (n === 1 ? ' country' : ' countries'),
      lost: q.lost,
      ill: q.who && q.who.name,
      due: q.due,
    };
  return text.replace(/\{(\w+)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
}

/* ---------- who comes ---------- */
const NEEDS = {
  bed: (s, h) => homeHas(h, 'bed'),
  roof: (s, h) => homeHas(h, 'roof'),
  hearth: (s, h) => homeHas(h, 'hearth'),
  room: (s, h) => !h.alone && (h.near || []).length < X().near.most,
  people: (s, h) => people(s, h).length > 0,
  town: (s, h) => !!townInRegion(s, h.area) && !townInRegion(s, h.area).realm,
  nodeed: (s, h) => !h.deed,
  untold: (s) => lost(s).length > 0,
  after: (s) => !!s.after,
  elsewhere: (s) => landsSeen(s) < landsOf(s) - 1,
};
const fits = (s, h, q) =>
  !q.first &&
  q.w > 0 &&
  !(q.once && (h.called || {})[q.id]) &&
  !(h.lastCall === q.id) &&
  (h.trips || 0) >= (q.trips || 0) &&
  (q.needs || []).every((n) => NEEDS[n](s, h)) &&
  (!q.climates || q.climates.includes(climate(s))) &&
  !(s.due || []).some((d) => d.id === q.id);
// Somebody with a name, and whatever they have to do with you.
function someone(s, h, q, r) {
  const t = townOfHome(s, h),
    c = { id: q.id, t: s.time, name: pickOf(r, X().names), seed: Math.floor(r() * 1e9), climate: climate(s), used: [] };
  if (t) c.town = townId(t);
  if (q.id === 'family') {
    const have = (h.near || []).map((k) => k.id);
    c.craft = pickOf(r, X().near.crafts.filter((k) => !have.includes(k.id))).id; // prettier-ignore
  }
  if (q.id === 'letter') c.owed = 18 + Math.floor(r() * 5) * 2;
  if (q.id === 'rival') c.lands = Math.min(landsOf(s) - 1, landsSeen(s) + 1);
  if (q.id === 'kin') {
    const k = lost(s)[0];
    Object.assign(c, { lost: k.name, lostId: k.id, town: k.town });
  }
  if (q.wares) {
    // the first of their goods is one your house could do with
    const G = C.trade.goods.map((g) => g.id),
      use = openTo(s, h).flatMap((k) => k.needs.flatMap((n) => n.any.map((a) => a.goods))).filter(Boolean), // prettier-ignore
      out = use.length ? [pickOf(r, use)] : [];
    while (out.length < q.wares) {
      const g = pickOf(r, G);
      if (!out.includes(g)) out.push(g);
    }
    c.wares = out;
  }
  return c;
}
// Somebody is at the door, or has been and left something.
function comes(s, h, c, out) {
  const q = entry(c.id);
  (h.called = h.called || {})[q.id] = clock(s).day;
  h.lastCall = q.id;
  out.push(fill(s, c, q.text));
  if (!q.left) {
    s.caller = Object.assign(c, { t: s.time, used: [] });
    emit(s, 'atDoor', { id: q.id });
    return;
  }
  for (const e of q.does || []) effect(s, h, c, e, (l) => out.push(l));
  if (q.later) sendOn(s, c, q.later);
}
function sendOn(s, c, L) {
  const r = stream(s.seed, 'later:' + c.seed + ':' + s.time),
    n = Object.assign({}, c, { id: L.id, t: Math.round(s.time + 1440 * (L.days[0] + r() * (L.days[1] - L.days[0]))) });
  delete n.used;
  (s.due = s.due || []).push(n);
}
COMING.push((s, h, days, out) => {
  if (stayOff(s) || !livesIn(s, h)) return;
  const N = X().near;
  if (h.owner !== (s.travellers || 1)) {
    // whoever was coming was coming to see somebody else
    delete s.caller;
    delete s.woe;
    s.due = (s.due || []).filter((d) => d.id === 'creditor');
    if ((h.near || []).length) out.push(fill(s, h.near[0], N.heir));
    return;
  }
  if (h.bowl && days >= 1) {
    const n = Math.min(X().bowl.most, Math.floor(days * X().bowl.each)),
      m = X().bowl.more;
    s.player.coin += n;
    out.push(
      X()
        .bowl.has.replace('{n}', n)
        .replace('{more}', m[(h.trips * 7 + n) % m.length]),
    );
  }
  if (s.woe && s.woe.home !== h.id) delete s.woe;
  if (woeOver(s, h, (l) => out.push(l)) || days < X().call.days || callerOf(s)) return;
  const due = (s.due || []).filter((d) => d.t <= s.time).sort((a, b) => a.t - b.t)[0];
  if (due) {
    s.due = s.due.filter((d) => d !== due);
    return void comes(s, h, due, out);
  }
  const r = stream(s.seed, 'caller:' + h.id + ':' + h.trips);
  if (r() >= X().call.chance) return;
  const l = X().callers.filter((q) => fits(s, h, q)).concat(s.woe ? [] : X().woes.filter((q) => fits(s, h, q))); // prettier-ignore
  let n = l.reduce((a, q) => a + q.w, 0) * r();
  const q = l.find((k) => (n -= k.w) < 0);
  if (!q) return;
  if (entry(q.id)) return void comes(s, h, someone(s, h, q, r), out);
  // a trouble of the house
  (h.called = h.called || {})[q.id] = clock(s).day;
  h.lastCall = q.id;
  s.woe = { id: q.id, home: h.id, t: s.time, due: clock(s).day + q.days[0] + Math.floor(r() * (q.days[1] - q.days[0] + 1)) };
  const t = townOfHome(s, h);
  if (t) s.woe.town = townId(t);
  if ((q.needs || []).includes('people')) {
    const p = pickOf(r, people(s, h));
    s.woe.who = { id: p.id, name: p.name, town: p.call ? p.town : undefined };
  }
  out.push(fill(s, s.woe, q.text));
});

/* ---------- what comes of it ---------- */
const nearestTown = (s, c) => (c.town && townById(s, c.town) ? c.town : null);
function effect(s, h, c, e, tell) {
  const [id, arg] = e.split(':'),
    n = +arg;
  const DO = {
    coin: () => (s.player.coin += n),
    xp: () => gainXp(s, n),
    name: () => nearestTown(s, c) && bumpName(s, c.town, n),
    rumour: () => tell(rumour(s)),
    mark() {
      const t = s.realm ? null : nearestUnknown(s);
      if (!t) return;
      if (!mapOf(s, t.area)) {
        const k = t.area.match(/r(\d+)_(\d+)$/);
        if (k) ensureRegion(s, +k[1], +k[2]);
      }
      mark(s, t.x, t.y, t.area);
      tell('It is ' + t.what + ', to the ' + dirFrom(worldPos(s), t.at.x, t.at.y) + '.');
    },
    neighbour() {
      (h.near = h.near || []).push({ id: c.craft, name: c.name, seed: c.seed, climate: c.climate, day: clock(s).day, trip: h.trips }); // prettier-ignore
      if (h.near.length < X().near.most || h.place) return;
      const N = X().near,
        r = stream(s.seed, 'place:' + h.id);
      h.place = pickOf(r, N.a) + pickOf(r, N.b);
      h.was = h.name;
      h.name = h.place;
      tell(N.named.replace('{place}', h.place));
    },
    alone: () => (h.alone = 1),
    deed: () => (h.deed = 1),
    more: () => (c.owed += 4),
    boast: () => (c.lands = Math.min(landsOf(s) - 1, Math.max(c.lands + (c.id === 'rival' ? 0 : 1), 2))),
    old() {
      const it = genItem(s, { relic: true, noConsumables: true });
      it.known = true;
      s.player.items.push(it);
      tell('In it: ' + itemName(it) + ', and a little coin.');
    },
    spyglass() {
      const have = s.player.items.some((i) => i.base === 'spyglass');
      s.player.items.push(makeItem(s, have ? 'compass' : 'spyglass', null, null, true));
      tell('They leave you their ' + (have ? 'compass' : 'spyglass') + '. "I shall not be needing it to look behind me."');
    },
    told() {
      const q = (s.lost || []).find((k) => k.town === c.town && k.id === c.lostId),
        p = q && personById(s, q.town, q.id);
      if (q) q.told = clock(s).day;
      if (p) for (const k of p.kin) feel(s, k, 3);
    },
    spared: () => gainXp(s, 8),
    liked() {
      const w = c.who,
        p = w && w.town && personById(s, w.town, w.id);
      if (p) feel(s, p, 2);
      gainXp(s, 5);
    },
  };
  DO[id]();
}
// What an option costs you, if you have it: { pay(), coin } or null.
function costOf(s, c, o) {
  const p = s.player;
  for (const a of o.any || [o.cost || {}]) {
    const coin = a.coin === 'owed' ? c.owed : a.coin || 0,
      lack =
        p.coin < coin ||
        p.fuel < (a.fuel || 0) ||
        p.water < (a.water || 0) ||
        ['mats', 'goods'].some((k) => Object.keys(a[k] || {}).some((id) => ((p[k] || {})[id] || 0) < a[k][id])) ||
        (a.item && !p.items.some((i) => i.base === a.item && !i.eq));
    if (lack) continue;
    return {
      pay() {
        p.coin -= coin;
        p.fuel -= a.fuel || 0;
        p.water -= a.water || 0;
        for (const k of ['mats', 'goods']) for (const id in a[k] || {}) p[k][id] -= a[k][id];
        if (a.item) p.items.splice(p.items.findIndex((i) => i.base === a.item && !i.eq), 1); // prettier-ignore
      },
    };
  }
  return null;
}
const IF = {
  further: (s, c) => landsSeen(s) > c.lands,
  nearer: (s, c) => landsSeen(s) <= c.lands,
  reads: (s) => signsSeen(s)[0] >= 6,
};
const openOpts = (s, c, l) => l.filter((o) => (!o.if || IF[o.if](s, c)) && !(o.once && (c.used || []).includes(o.id)));
const asOption = (s, c, o, id) => ({
  id: id || o.id,
  arg: id ? o.id : undefined,
  label: fill(s, c, o.label),
  go: o.go,
  note: o.note && fill(s, c, o.note),
  price: o.cost && o.cost.coin ? c.owed || o.cost.coin : undefined,
  off: costOf(s, c, o) || (o.cost && o.cost.coin) ? undefined : 1,
});
// One of them is chosen: true if it was done.
function choose(s, h, c, o) {
  const k = costOf(s, c, o);
  if (!k) {
    say(s, 'You cannot afford that.');
    return false;
  }
  k.pay();
  if (o.mins) advance(s, o.mins, 'rest');
  if (s.over) return true;
  say(s, fill(s, c, o.say), 'good');
  for (const e of o.does || []) effect(s, h, c, e, (l) => say(s, l, 'good'));
  if (o.later) sendOn(s, c, o.later);
  return true;
}

/* ---------- at the door ---------- */
// Whoever is there, if you are: { caller, home } or null.
const atDoor = (s) => {
  const c = callerOf(s),
    h = c && homeHere(s);
  return h && livesIn(s, h) && !s.over ? { c, h } : null;
};
const wareOf = (s, id) => Math.round(goodOf(id).price * entry('pedlar').dear);
function callerInfo(s) {
  const d = atDoor(s);
  if (!d) return null;
  const q = entry(d.c.id),
    opt = (d.c.wares || []).map((g) => ({
      id: 'ware',
      arg: g,
      label: goodOf(g).name,
      price: wareOf(s, g),
      note: goodOf(g).text,
    }));
  return {
    title: cap(d.c.name) + ', ' + fill(s, d.c, q.role),
    note: null,
    text: [fill(s, d.c, q.says)],
    options: opt.concat(openOpts(s, d.c, q.options).map((o) => asOption(s, d.c, o))),
    person: 1,
  };
}
function callerUse(s, id, arg) {
  const d = atDoor(s);
  if (!d) return false;
  if (id === 'ware') {
    const p = s.player;
    if (!(d.c.wares || []).includes(arg)) return false;
    if (p.coin < wareOf(s, arg)) return say(s, 'You cannot afford that.'), false;
    p.coin -= wareOf(s, arg);
    (p.goods = p.goods || {})[arg] = (p.goods[arg] || 0) + 1;
    d.c.wares = d.c.wares.filter((g) => g !== arg);
    say(s, goodOf(arg).name + ', and the string it was tied with, for nothing.');
    leaves(s);
    return true;
  }
  const o = openOpts(s, d.c, entry(d.c.id).options).find((k) => k.id === id);
  if (!o || !choose(s, d.h, d.c, o)) return false;
  if (o.stays) {
    d.c.used.push(o.id);
    leaves(s);
  } else delete s.caller;
  return true;
}
// Whoever has nothing more to say or to sell goes on.
function leaves(s) {
  if (callerInfo(s).options.length) return;
  say(s, X().gone.replace('{name}', s.caller.name));
  delete s.caller;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.moment || !s.caller || !s.char) return;
  const d = atDoor(s);
  if (d)
    a.push({ id: 'townAsk', section: 'caller', label: X().button.replace('{name}', d.c.name), hint: fill(s, d.c, entry(d.c.id).role) }); // prettier-ignore
});

/* ---------- a trouble of the house ---------- */
const woeOf = (s, h) => (s.woe && !stayOff(s) && h && s.woe.home === h.id ? s.woe : null);
// Is it over? Then it is seen how it went.
function woeOver(s, h, tell) {
  const w = woeOf(s, h);
  if (!w || clock(s).day < w.due) return false;
  const q = byId(X().woes, w.id);
  delete s.woe;
  tell(fill(s, w, w.done ? q.kept : q.not));
  if (!w.done && q.after) h.chill = h.trips;
  return true;
}
MORE.push((s, h, opt, text) => {
  if (stayOff(s) || !livesIn(s, h)) return;
  const w = woeOf(s, h);
  if (w && !w.done) {
    text.push(fill(s, w, byId(X().woes, w.id).note));
    opt.unshift(...openOpts(s, w, byId(X().woes, w.id).options).map((o) => asOption(s, w, o, 'woe')));
  }
  if ((h.near || []).length)
    opt.push({ id: 'page', arg: 'near', label: X().near.page, go: 'See', note: X().near.note.replace('{names}', listed(h.near.map((q) => q.name), ' and ')) }); // prettier-ignore
  if (h.place) text.push(X().near.place.replace('{place}', h.place));
  if (mayBowl(s, h)) opt.push({ id: 'bowl', label: X().bowl.label, go: X().bowl.go, note: X().bowl.note });
});
USES.woe = (s, id, h) => {
  const w = woeOf(s, h),
    o = w && !w.done && openOpts(s, w, byId(X().woes, w.id).options).find((k) => k.id === id);
  if (!o || !choose(s, h, w, o)) return false;
  if (s.woe === w) w.done = 1;
  return true;
};

/* ---------- a bowl by the water, and the neighbours ---------- */
const mayBowl = (s, h) =>
  !stayOff(s) &&
  !h.bowl &&
  homeHas(h, 'bed') &&
  (h.site === 'spring' || homeHas(h, 'well')) &&
  (homeSenses(s).road || (h.near || []).length > 0);
USES.bowl = (s, a, h) => {
  if (!mayBowl(s, h) || !livesIn(s, h)) return false;
  h.bowl = 1;
  say(s, X().bowl.done, 'good');
  return true;
};
const craftOf = (q) => byId(X().near.crafts, q.id);
const sold = (k) => k.sells.item || k.sells.goods || k.sells.mats;
const soldName = (k) => (k.sells.item ? byId(C.bases, k.sells.item) : k.sells.goods ? goodOf(k.sells.goods) : byId(C.crafting.mats, k.sells.mats)).name.toLowerCase(); // prettier-ignore
PAGES.near = (s, h) => {
  const N = X().near,
    l = stayOff(s) ? [] : h.near || [];
  if (!l.length) return null;
  const has = (q) => q.trip !== h.trips,
    w = (q, t) => fill(s, q, t.replace('{role}', craftOf(q).role).replace('{day}', q.day).replace('{say}', craftOf(q).say).replace('{what}', soldName(craftOf(q)))); // prettier-ignore
  return {
    title: N.page,
    note: cap(h.name),
    text: l.map((q) => w(q, has(q) ? N.since : N.sold)),
    options: l
      .filter(has)
      .map((q) => ({ id: 'nearBuy', arg: q.id, label: cap(w(q, N.buy)), price: craftOf(q).price }))
      .concat({ id: 'page', arg: 'main', label: 'That will do', go: 'Back' }),
    person: 1,
  };
};
USES.nearBuy = (s, id, h) => {
  const q = (h.near || []).find((k) => k.id === id && k.trip !== h.trips),
    p = s.player,
    k = q && craftOf(q);
  if (!q || stayOff(s)) return false;
  if (p.coin < k.price) return say(s, 'You cannot afford that.'), false;
  p.coin -= k.price;
  q.trip = h.trips;
  if (k.sells.item) p.items.push(makeItem(s, k.sells.item, null, null, true));
  else {
    const o = k.sells.goods ? (p.goods = p.goods || {}) : (p.mats = p.mats || {});
    o[sold(k)] = (o[sold(k)] || 0) + 1;
  }
  say(s, fill(s, q, X().near.got), 'good');
  return true;
};
FAR.push((s, h) => (stayOff(s) ? 0 : (h.near || []).length * X().near.far));

on('did', (s, d) => {
  if (stayOff(s) || !s.char || !s.player || s.over || !(s.caller || s.woe || s.homes)) return;
  const h = homeOf(s),
    at = h && homeHere(s) === h;
  if (s.caller && (!h || s.time > s.caller.t + X().call.hours * 60)) {
    const c = s.caller,
      q = entry(c.id);
    delete s.caller;
    if (at) say(s, X().gone.replace('{name}', c.name));
    // a debt does not go away because nobody came to the door
    if (c.id === 'creditor') sendOn(s, c, q.options.find((o) => o.later).later);
  }
  if (!at || d.id !== 'sleep') return;
  const w = woeOf(s, h),
    q = w && !w.done && byId(X().woes, w.id);
  if (s.fresh && q && q.while === 'bed' && s.fresh.bed) {
    delete s.fresh.bed;
    say(s, q.night);
  }
  if (s.fresh && h.chill === h.trips) {
    delete s.fresh;
    delete h.chill;
    say(s, byId(X().woes, 'frost').night);
  }
  woeOver(s, h, (l) => say(s, l, 'good'));
});
PAGE_LINES.push((s) => {
  const h = homeOf(s),
    n = ((h && h.near) || []).length;
  return [n && (n === 1 ? X().near.page2.one : X().near.page2.more.replace('{n}', ['Two', 'Three'][n - 2] || n)), h && h.place && C.book.hamlet.replace('{name}', h.place)]; // prettier-ignore
});

export { atDoor, callerInfo, callerOf, callerUse, comes as sendCaller, someone as rollCaller, townOfHome, woeOf };
