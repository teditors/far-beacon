/* A home that grows (commission 13): what is added to it once there is a bed, what was in its ground, moving to another
   place, and the stones of those who lived there. Content: content/home.js (`more` and what follows it). Switch: `home`.

   Each addition does one thing, for the next journey, and none of them earns anything while you stand there: the garden
   grows by the days you were away, the tower shows one new place for each time you come home, the shrine mends what you
   brought back with you on the first night.

   Kept in a home's record (home.js), beside what is told there:
     store      { mats, goods }: what is put by, by the same names as in the pack
     ripe       days the garden has grown and not been picked
     looked, mended   the return (`trips`) on which the tower was last climbed, and the shrine last slept by
     kept       the things built into it, whole ({ shrine: item })
     found      what was in the ground, by the id in the content
     went       { day, goal } what you were setting out to do when you last left
     fell       what killed whoever lives here, until the next one comes        graves  [{ name, day, how }] */
import { C, W, byId, clock, on, say } from './core.js';
import { localPos, mapOf, outdoorRec, regionId, wrap } from './areas.js';
import { topUp } from './actions.js';
import { makeItem, weight } from './items.js';
import { ACTIONS, BENCHES } from './hooks.js';
import { dirFrom } from './map.js';
import { goodOf } from './trade.js';
import { objective } from './quest.js';
import { carryCap } from './stats.js';
import { peek as notebook, newSigns, tellSigns } from './script.js';
import { advance } from './systems.js';
import {
  BUILT,
  COMING,
  MORE,
  PAGES,
  USES,
  cap,
  homeHas,
  homeHere,
  homeOf,
  homePage,
  homeSenses,
  homeWants,
  listed,
  livesIn,
  openTo,
  placesOf,
  stepOption,
  underAt,
} from './home.js';

const X = () => C.home;
{
  const b = X().base;
  if (!C.bases.some((q) => q.id === b.id)) {
    C.bases.push(Object.assign({}, b, { value: undefined }));
    C.value[b.id] = b.value;
  }
}
const nameOf = (kind, id) => ((kind === 'mats' ? byId(C.crafting.mats, id) : goodOf(id)) || { name: id }).name.toLowerCase();
// { hide: 2 } and { cloth: 1 } in words
const counted = (o) =>
  listed(
    ['mats', 'goods'].flatMap((k) =>
      Object.keys(o[k] || {})
        .filter((id) => o[k][id] > 0)
        .map((id) => o[k][id] + ' ' + nameOf(k, id)),
    ),
    ' and ',
  );
const page = (id, label, go, note) => ({ id: 'page', arg: id, label, go, note });

/* ---------- what is in the ground ---------- */
BUILT.push((s, h, q) => {
  if (q.id === 'roof') {
    const f = h.found ? null : underAt(s, h.area, h.i);
    if (!f) return;
    h.found = f.id;
    dug(s, h, f);
  }
  if (q.id === 'store' && !h.store) h.store = { mats: {}, goods: {} };
});
function dug(s, h, f) {
  let id = f.id;
  // there is water here already: then it is a cellar
  if (id === 'cistern' && ['spring', 'well'].includes(h.site)) f = byId(X().under.finds, (id = h.found = 'cellar'));
  const signs = id === 'signs' ? newSigns(s, s.area) : [];
  if (id === 'signs' && !signs.length) f = byId(X().under.finds, (id = h.found = 'bones'));
  say(s, f.text, 'good');
  if (f.part) h.parts[f.part] = { t: s.time, mat: { old: 1 } };
  if (f.part === 'store') h.store = { mats: {}, goods: {} };
  if (id === 'signs') tellSigns(s, [signs[0]], 'It says');
  if (id === 'bones') (h.graves = h.graves || []).push({ name: '', day: 0, how: '' });
}

/* ---------- the window ---------- */
MORE.push((s, h, opt, text) => {
  const M = X().move;
  if (!livesIn(s, h)) {
    text.splice(0, text.length, M.old.replace('{name}', homeOf(s).name), ...(h.last || []));
    opt.push({ id: 'live', label: M.back.label, go: M.back.go, note: M.back.note });
  }
  const signs = Object.keys(notebook(s).k).length,
    named = (h.graves || []).filter((g) => g.name);
  if (homeHas(h, 'roof') && signs >= X().wallAt) text.push(X().wall.replace('{n}', signs));
  if (named.length) text.push(X().grave.stones.replace('{names}', listed(named.map((g) => g.name), ' and '))); // prettier-ignore
  if (homeHas(h, 'store')) {
    const c = counted(h.store || {});
    opt.push(page('store', X().store.label, X().store.go, c ? X().store.has.replace('{what}', c) : null));
  }
  if (homeHas(h, 'tower') && h.looked !== h.trips)
    opt.push({ id: 'climb', label: X().tower.label, go: X().tower.go, note: X().tower.note });
  const more = homeHas(h, 'bed') ? openTo(s, h) : [];
  if (more.length)
    opt.push(page('add', X().add.label, X().add.go, more.length > 1 ? X().add.note.replace('{n}', more.length) : X().add.one));
  if (livesIn(s, h) && packed(h).words)
    opt.push({ id: 'packUp', label: M.pack.label, go: M.pack.go, note: M.pack.note.replace('{what}', cap(packed(h).words)) });
});
// What could be added, a few at a time: first what you have all of, then what you have some of, then the rest.
const byHave = (s, h) => {
  const f = homeSenses(s),
    rank = (q) => {
      const w = homeWants(s, h, q);
      return (w.all ? 0 : w.have.length ? 1 : 2) - (q.id === 'well' && f.dry ? 0.5 : 0);
    };
  return openTo(s, h)
    .map((q, i) => [rank(q), i, q])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map((q) => q[2]);
};
const adding = (skip) => (s, h) => {
  const all = byHave(s, h),
    n = X().offers,
    from = skip < all.length ? skip : 0,
    opt = all.slice(from, from + n).map((q) => stepOption(s, h, q));
  if (!all.length) return null;
  if (all.length > n) opt.push(page(from ? 'add' : 'add2', X().also.label, X().also.go));
  opt.push(page('main', 'That will do', 'Back'));
  return { title: X().add.label, note: cap(h.name), text: [], options: opt };
};
PAGES.add = adding(0);
PAGES.add2 = adding(3);
PAGES.store = (s, h) => {
  if (!homeHas(h, 'store')) return null;
  const S = X().store,
    c = counted(h.store || {}),
    mine = counted(s.player),
    opt = [];
  if (mine) opt.push({ id: 'putBy', label: S.put.label, go: S.put.go, note: cap(mine) + '.' });
  if (c) opt.push({ id: 'takeAll', label: S.take.label, go: S.take.go, note: cap(c) + '.' });
  opt.push(page('main', 'That will do', 'Back'));
  return { title: S.title, note: null, text: [c ? S.has.replace('{what}', c) : S.none], options: opt };
};
function shift(s, h, from, to, words) {
  const c = counted(from);
  if (!c) return false;
  for (const k of ['mats', 'goods']) {
    const a = from[k] || {},
      b = (to[k] = to[k] || {});
    for (const id in a) {
      if (a[id] > 0) b[id] = (b[id] || 0) + a[id];
      delete a[id];
    }
  }
  say(s, words.replace('{what}', c));
  return true;
}
const storeOf = (h) => (h.store = h.store || { mats: {}, goods: {} });
USES.putBy = (s, a, h) => homeHas(h, 'store') && shift(s, h, s.player, storeOf(h), X().store.put.done);
USES.takeAll = (s, a, h) => homeHas(h, 'store') && shift(s, h, storeOf(h), s.player, X().store.take.done);

/* ---------- the well, the bench, the garden, the tower, the shrine ---------- */
ACTIONS.push((s, st, a) => {
  if (s.combat || s.moment || !homeHas(homeHere(s), 'well')) return;
  a.push({ id: 'homeFill', label: X().well.label, hint: X().well.hint });
});
function homeFill(s) {
  if (s.over || !homeHas(homeHere(s), 'well')) return false;
  advance(s, 15, 'rest');
  if (s.over) return true;
  topUp(s);
  say(s, X().well.text);
  return true;
}
BENCHES.push((s) => homeHas(homeHere(s), 'bench'));
// What the garden has ready: by the days you were away, never by the days you were not.
function ripeOf(s, h) {
  const G = X().garden,
    d = h.ripe || 0,
    herbs = Math.min(G.most, Math.floor(d / G.days));
  return { herbs: herbs && herbs + (homeSenses(s).water || homeHas(h, 'well') ? G.wet : 0), baskets: Math.min(G.baskets, Math.floor(d / G.basket)) }; // prettier-ignore
}
function pick(s, h) {
  const g = homeHas(h, 'garden') ? ripeOf(s, h) : { herbs: 0 };
  if (!g.herbs) return null;
  const wt = g.herbs * byId(C.crafting.mats, 'herbs').wt + g.baskets * X().base.wt;
  if (weight(s) + wt > carryCap(s)) return X().garden.full;
  h.ripe = 0;
  const m = (s.player.mats = s.player.mats || {});
  m.herbs = (m.herbs || 0) + g.herbs;
  for (let i = 0; i < g.baskets; i++) s.player.items.push(makeItem(s, X().base.id, null, null, true));
  const b = ['', 'a basket for the road', 'two baskets for the road'][g.baskets];
  return X().garden.ripe.replace('{what}', listed([g.herbs + ' herbs', b].filter(Boolean), ' and '));
}
// The nearest place in the lands about (of some kinds only, if given) that you have neither been to nor seen: { area, i, kind, d, dir }.
function unseen(s, kinds) {
  const rec = outdoorRec(s);
  let best = null;
  const done = new Set();
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const id = regionId(s, wrap(rec.cx + dx, s.world.cols), wrap(rec.cy + dy, s.world.rows)),
        a = s.areas[id],
        m = a && (id === s.area || a.map) && !done.has(id) ? mapOf(s, id) : null;
      done.add(id);
      if (!m) continue;
      for (const k in m.sites) {
        const st = m.sites[k];
        if (st.seen || st.visited || m.seen[k] || !X().tower.what[st.kind] || (kinds && !kinds.includes(st.kind))) continue;
        const p = localPos(s, id, k % W, Math.floor(k / W)),
          d = Math.hypot(p.x - s.player.x, p.y - s.player.y);
        if (d > 3 && (!best || d < best.d)) best = { area: id, i: +k, kind: st.kind, st, m, d, dir: dirFrom(s.player, p.x, p.y) };
      }
    }
  return best;
}
USES.climb = (s, a, h) => {
  const T = X().tower;
  if (!homeHas(h, 'tower') || h.looked === h.trips) return false;
  advance(s, T.mins, 'rest');
  if (s.over) return true;
  if (s.weather.storm) return say(s, T.storm), true; // (you can climb it again)
  h.looked = h.trips;
  const u = unseen(s);
  if (!u) return say(s, T.none), true;
  u.st.seen = true;
  u.m.seen[u.i] = 1;
  say(s, T.sees.replace('{dir}', u.dir).replace('{far}', T.far[u.d < 9 ? 0 : u.d < 26 ? 1 : 2]).replace('{what}', T.what[u.kind]), 'good'); // prettier-ignore
  return true;
};

/* ---------- moving ---------- */
// What can be taken down and carried: { mats, goods } as it was brought (but not what was only wood), and in words.
function packed(h) {
  const out = { mats: {}, goods: {} };
  for (const id of X().move.pack.parts) {
    const part = h.parts[id],
      q = X()
        .steps.concat(X().more)
        .find((k) => k.id === id);
    if (!part || !part.mat || part.mat.old === 1) continue;
    for (const n of q.needs) {
      const a = n.any.find((k) => (k.mat || k.goods) && (k.mat || k.goods) === part.mat[n.id]);
      if (a) {
        const o = out[a.mat ? 'mats' : 'goods'],
          k = a.mat || a.goods;
        o[k] = (o[k] || 0) + a.n;
      }
    }
  }
  return Object.assign(out, { words: counted(out) });
}
USES.packUp = (s, a, h) => {
  const P = X().move.pack,
    got = packed(h);
  if (!livesIn(s, h) || !got.words) return false;
  advance(s, P.mins, 'rest');
  if (s.over) return true;
  for (const id of P.parts) delete h.parts[id];
  const w = got.words;
  for (const k of ['mats', 'goods']) {
    const to = (s.player[k] = s.player[k] || {});
    for (const id in got[k]) to[id] = (to[id] || 0) + got[k][id];
  }
  say(s, P.done.replace('{what}', w));
  return true;
};
USES.live = (s, a, h) => {
  if (livesIn(s, h) || !placesOf(s).includes(h)) return false;
  s.homes.splice(s.homes.indexOf(h), 1);
  s.homes.unshift(h);
  h.owner = s.travellers || 1;
  h.who = s.char.name;
  homePage();
  say(s, X().move.back.done, 'good');
  return true;
};

/* ---------- coming in, and who lived here ---------- */
COMING.push((s, h, days, out) => {
  const G = X().grave,
    heir = h.owner !== (s.travellers || 1);
  if (heir) {
    const g = (h.graves || []).filter((q) => q.name).slice(-1)[0];
    if (g) out.push(G.here.replace('{name}', g.name).replace('{words}', G.words[g.how] || G.words['']));
    if (h.went && livesIn(s, h)) out.push(G.went.replace('{day}', h.went.day).replace('{goal}', h.went.goal));
  }
  if (homeHas(h, 'garden') && livesIn(s, h)) {
    h.ripe = Math.min(12, (h.ripe || 0) + days);
    const t = pick(s, h);
    if (t) out.push(t);
  }
});
on('did', (s, d) => {
  if ((s.off && s.off.home) || !s.homes || !s.homes.length || !s.char || !s.player) return;
  const h = homeOf(s),
    at = homeHere(s);
  if (d.id === 'nextTraveller') {
    // whoever fell lived in the last place that was home
    if (h.fell !== undefined && h.who) (h.graves = h.graves || []).push({ name: h.who, day: clock(s).day, how: h.fell });
    delete h.fell;
    return;
  }
  if (s.over) {
    if (!s.over.won && h.owner === (s.travellers || 1)) h.fell = s.over.cause || '';
    return;
  }
  if (at !== h) {
    // the door has just shut behind you: what you mean to do, for whoever may read it
    if (!h.went && h.left !== undefined && h.owner === (s.travellers || 1))
      h.went = { day: clock(s).day, goal: objective(s).text };
    return;
  }
  delete h.went;
  if (h.ripe >= X().garden.days && d.id !== 'move') {
    const t = pick(s, h); // there was no room for it before
    if (t && t !== X().garden.full) say(s, t, 'good');
  }
  if (d.id === 'sleep' && homeHas(h, 'shrine') && h.mended !== h.trips) {
    h.mended = h.trips;
    if ((s.player.wounds || []).length) {
      s.player.wounds = [];
      say(s, X().shrine.mend, 'good');
    }
  }
});

export { homeFill, packed as homePacked, unseen as homeUnseen };
