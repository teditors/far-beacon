/* Where the two meet (commission 11): what the people of the towns have to do with the lost people's writing. Content:
   content/ties.js. Switch: `ties` (needs `script` and `residents`).

   A tie is made from what is there: who lives in a town (residents.js) and what is really cut in the country round it
   (script.js, carvings.js), on a stream of its own. The story's town has two and some others one, so each world has its
   own few. Nothing is stored but what has passed: s.ties[id] = { flags }.
     rhyme    somebody old sings, of an evening, the order of the pictures round a sealed door
     lintel   a line over a family's door that they cannot read; read it to them and it turns out to be true
     stone    a stone in both tongues, in a private room: ask as a friend, pay, bring something of theirs, or go when nobody
              is looking
     grave    a family's mark, two signs they do not understand, that is also on a grave, with where they came from
     halves   two who know half each of where something lies, and have not spoken for years
   A tie: { id, kind, town, who (person ids) ... }. The talk is offered through TALK_MORE, the town's gossip through RUMOURS. */
import { C, FLOOR, W, H, WALL, idx, say, srand, stream } from './core.js';
import { allTowns, areaRec, curTown, mapOf, townArea } from './areas.js';
import { buildingsOf, houseLayout, interiorsOn } from './houses.js';
import { ACTIONS, NOTES, RUMOURS, SWITCHES } from './hooks.js';
import { genItem, itemName } from './items.js';
import { gainXp } from './progress.js';
import { mark } from './quest.js';
import { stat, waterCap } from './stats.js';
import { advance } from './systems.js';
import { crimeOn, eyesOn } from './crime.js';
import {
  TALK_MORE,
  bumpName,
  clockHour,
  feel,
  hashOf,
  levelOf,
  peopleIn,
  peopleOf,
  personById,
  residentsOn,
} from './residents.js';
import {
  KEEPERS,
  MARKERS,
  MORE_LINES,
  canRead,
  copy,
  hiddenIn,
  isKnown,
  markHere,
  marksIn,
  peek,
  scriptOn,
  showPlace,
  tellSigns,
  tellWay,
  tokens,
  wayWords,
  wordOf,
} from './script.js';
import { isOpen } from './carvings.js';

const X = () => C.ties;
SWITCHES.push(['ties', 'What the townspeople have to do with the old writing']);
const tiesOn = (s) => scriptOn(s) && residentsOn(s) && !(s.off && s.off.ties);
const keyOf = (t) => (t && t.id) || 'town';
const flags = (s, t) => (s.ties && s.ties[t.id]) || {};
const flag = (s, t, f) => {
  s.ties = s.ties || {};
  (s.ties[t.id] = s.ties[t.id] || {})[f] = 1;
};
const at = (k) => ({ x: k % W, y: Math.floor(k / W) });

/* ---------- which ties a town has ---------- */
const MADE = new Map();
// The ties of a town, or none if it has not been built yet.
function tiesIn(s, town) {
  if (!tiesOn(s) || !s.areas[town]) return [];
  const t = allTowns(s).find((q) => keyOf(q) === town),
    map = t && mapOf(s, town);
  if (!t || !map || !map.terrain || !interiorsOn(s, town)) return [];
  const key = [s.seed, s.realm || '', town, Object.values(s.civ).join()].join('|'),
    have = MADE.get(key);
  if (have && have.T === map.terrain) return have.list;
  const r = stream(s.seed, 'ties:' + town),
    M = X().most,
    n = town === 'town' ? M.town : r() < (t.size === 'hamlet' ? M.hamlet : M.other) ? 1 : 0,
    kinds = Object.keys(MAKE),
    list = [],
    used = new Set();
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const area = townArea(s, t);
  // (its marks are read from the land round it: never while that land is still being made)
  if (n && (!s.areas[area] || (area !== s.area && !s.areas[area].map))) return [];
  for (const kind of kinds) {
    if (list.length >= n) break;
    const o = MAKE[kind](s, t, town, area, r, used);
    if (!o) continue;
    const tie = Object.assign({ id: kind + ':' + town, kind, town, area }, o);
    for (const w of tie.who) used.add(personById(s, town, w).home);
    list.push(tie);
  }
  if (MADE.size > 30) MADE.delete(MADE.keys().next().value);
  MADE.set(key, { T: map.terrain, list });
  return list;
}
const homesOf = (s, town, used) =>
  buildingsOf(s, town).filter((b) => b.kind === 'house' && !used.has(b.id) && peopleOf(s, town).some((p) => p.home === b.id));
const grownIn = (s, town, used) => peopleOf(s, town).filter((p) => p.age !== 'child' && !used.has(p.home));
const pickOf = (r, list) => (list.length ? list[Math.floor(r() * list.length)] : null);
const MAKE = {
  rhyme(s, t, town, area, r, used) {
    const mk = [area, 'overworld']
        .flatMap((a) => (s.areas[a] ? marksIn(s, a) : []))
        .find((m) => m.door && m.door.kind === 'room'),
      all = grownIn(s, town, used).filter((p) => p.keeper !== 'elder'),
      p =
        pickOf(
          r,
          all.filter((q) => q.age === 'old'),
        ) || pickOf(r, all);
    return mk && p ? { who: [p.id], door: mk.door.id, at: mk.area, k: mk.k } : null;
  },
  lintel(s, t, town, area, r, used) {
    const b = pickOf(r, homesOf(s, town, used));
    if (!b) return null;
    const v = pickOf(r, X().lintel.kinds);
    return {
      who: headOf(s, town, b),
      home: b.id,
      k: idx(b.door.ox, b.door.oy),
      side: b.door.side,
      line: { t: v.t, text: v.text },
      v: v.id,
    };
  },
  stone(s, t, town, area, r, used) {
    // the richest house there is
    let best = null,
      most = 0;
    for (const b of homesOf(s, town, used)) {
      const L = houseLayout(s, town, b),
        n = L.grade * 10 + L.rooms.length;
      if (L.rooms.length > 1 && n > most && stoneSpot(L) !== null) (most = n), (best = b);
    }
    if (!best) return null;
    const from = X().stone.from.slice(),
      signs = [];
    while (signs.length < X().stone.signs) signs.push(from.splice(Math.floor(r() * from.length), 1)[0]);
    return { who: headOf(s, town, best), home: best.id, signs };
  },
  grave(s, t, town, area, r, used) {
    const b = pickOf(r, homesOf(s, town, used)),
      marks = marksIn(s, area),
      pics = marks.filter((m) => m.kind === 'picture'),
      ruins = marks.filter((m) => m.kind === 'ruin'),
      mk = pickOf(r, pics),
      name = pickOf(r, X().grave.names);
    if (!b || !mk || !ruins.length) return null;
    const d = (m) => Math.hypot(at(m.k).x - at(mk.k).x, at(m.k).y - at(mk.k).y),
      ruin = ruins.slice().sort((x, y) => d(x) - d(y))[0];
    return {
      who: headOf(s, town, b),
      home: b.id,
      k: idx(b.door.ox, b.door.oy),
      side: b.door.side,
      name,
      stone: mk.k,
      ruin: ruin.k,
    };
  },
  halves(s, t, town, area, r, used) {
    const all = grownIn(s, town, used),
      a = pickOf(r, all),
      b =
        a &&
        pickOf(
          r,
          all.filter((q) => q.home !== a.home && q.age === a.age),
        ),
      h = pickOf(r, hiddenIn(s, area));
    if (!b || !h) return null;
    return {
      who: [a.id, b.id],
      hid: h.id,
      from: h.from,
      k: h.k,
      years: pickOf(r, X().halves.years),
      over: pickOf(r, X().halves.over),
    };
  },
};
const headOf = (s, town, b) =>
  peopleOf(s, town)
    .filter((p) => p.home === b.id && p.age !== 'child')
    .map((p) => p.id);
// Every tie the traveller could know of: those of the towns that are built, nearest first is not needed.
const allTies = (s) => allTowns(s).flatMap((t) => tiesIn(s, keyOf(t)));

/* ---------- what is cut because of them ---------- */
const nameWords = (s, t) => t.name.map((w) => wordOf(s, w).replace(/^./, (c) => c.toUpperCase())).join(' ');
const ruinWord = (s) => wordOf(s, 'building');
MARKERS.town = (s, rec, m, out) => {
  for (const t of tiesIn(s, rec.id)) {
    if (t.kind !== 'lintel' && t.kind !== 'grave') continue;
    const line = t.line || { t: t.name, text: X().grave.over.replace('{name}', nameWords(s, t)) };
    out.list.push({ id: rec.id + ':' + t.k, area: rec.id, k: t.k, kind: 'lintel', side: t.side, lines: [line] });
  }
};
KEEPERS.town = (s, rec) => (tiesOn(s) ? '1' : '');
// The back room: a tile of floor in the room farthest from the door, before a stretch of bare outer wall: { k, wall }.
function stoneSpot(L) {
  const last = L.rooms.length - 1,
    busy = new Set(L.things.map((t) => idx(t.x, t.y))),
    ways = new Set(L.open.map((o) => o[0]));
  let best = null,
    most = 0;
  for (let k = 0; k < W * H; k++) {
    if (L.terrain[k] !== FLOOR || L.cells[k] !== last || busy.has(k) || ways.has(k)) continue;
    for (const q of [k - W, k - 1, k + 1, k + W]) {
      if (L.terrain[q] !== WALL || L.cells[q] < 0 || busy.has(q) || L.cells[2 * q - k] >= 0) continue;
      // as clear of the furniture as may be
      const room = Math.min(3, ...L.things.map((t) => Math.hypot(t.x - at(q).x, t.y - at(q).y)));
      if (room > most) (most = room), (best = { k, wall: q });
    }
  }
  return best;
}
const stoneIn = (s, rec) => rec.kind === 'house' && tiesIn(s, rec.town).find((t) => t.kind === 'stone' && t.home === rec.id);
MARKERS.house = (s, rec, m, out) => {
  const t = stoneIn(s, rec);
  if (!t) return;
  const b = buildingsOf(s, rec.town).find((q) => q.id === rec.id),
    at = b && stoneSpot(houseLayout(s, rec.town, b));
  if (at)
    out.list.push({
      id: rec.id + ':' + at.k,
      area: rec.id,
      k: at.k,
      wall: at.wall,
      kind: 'two',
      lines: [{ t: t.signs, two: 1 }],
      tie: t.id,
    });
};
KEEPERS.house = KEEPERS.town;
/* The grave: one more line on a stone that already stands in the country, there for whoever looks at it once the family's
   town is known (the town is made from the land, so its ties cannot be part of making the land's marks). */
const graveLine = (s, t) => {
  const dx = at(t.ruin).x - at(t.stone).x,
    dy = at(t.ruin).y - at(t.stone).y;
  return {
    t: ['dead', ...t.name, 'go', 'building'].concat(wayWords(dx, dy)),
    text: X().grave.text.replace('{name}', nameWords(s, t)).replace('{ruin}', ruinWord(s)).replace('{way}', tellWay(dx, dy)),
    grave: t.id,
  };
};
MORE_LINES.push((s, mk) =>
  mk.kind === 'picture'
    ? allTies(s)
        .filter((t) => t.kind === 'grave' && t.area === mk.area && t.stone === mk.k)
        .map((t) => graveLine(s, t))
    : [],
);

/* ---------- talk ---------- */
const nm = (s, t, i) => personById(s, t.town, t.who[i]).name;
const townOf = (s, t) => allTowns(s).find((q) => keyOf(q) === t.town) || s.town;
const fill = (s, t, text, more) => {
  const o = Object.assign({ town: townOf(s, t).name, ruin: ruinWord(s) }, more);
  return text
    .replace(/\{(\w+)\}/g, (a, k) => (o[k] !== undefined ? o[k] : a))
    .replace(/(^"|[.!?] "?)([a-z])/g, (a, b, c) => b + c.toUpperCase());
};
// from the town's middle to a tile of its country, or of another
function wayFrom(s, t, area, k) {
  const g = townOf(s, t);
  if (area === townArea(s, g)) return tellWay(at(k).x - g.x, at(k).y - g.y);
  return 'in ' + (area === 'overworld' ? 'the first country you saw' : 'the next country') + ', a long way out';
}
const house = (s, t) => peopleOf(s, t.town).filter((p) => p.home === t.home);
const verse = (s, t) => {
  const mk = marksIn(s, t.at).find((m) => m.k === t.k),
    d = mk && mk.door,
    R = X().rhyme;
  if (!d) return '';
  const no = d.t[d.t.indexOf('not') + 1],
    [a, b, c] = d.answer.map((w) => R.words[w]);
  return (
    R.verse.replace('{a}', a).replace('{b}', b).replace('{c}', c) + (d.t.includes('not') ? R.not.replace('{d}', R.words[no]) : '')
  );
};
const noted = (s, id) => peek(s).n[id];
const canTell = (s, t) => {
  if (t.kind === 'lintel') return !!noted(s, t.town + ':' + t.k) && canRead(s, t.line.t);
  const n = noted(s, t.area + ':' + t.stone),
    l = n && n.l.find((q) => q.grave === t.id);
  return !!l && canRead(s, tokens(l));
};
const theirs = (s) => s.player.items.find((i) => i.mark && !i.eq && !i.thing) || null;
const paidFor = (s) => s.player.coin >= X().stone.price;
TALK_MORE.push({
  options(s, p, lv) {
    if (!tiesOn(s) || p.age === 'child' || lv < 2) return [];
    const out = [],
      put = (t, arg, label, go, note) => out.push({ id: 'tie', arg: t.kind + '.' + arg, label, go, note });
    for (const t of tiesIn(s, p.town)) {
      const f = flags(s, t),
        mine = t.who.includes(p.id);
      if (!mine) continue;
      if (t.kind === 'rhyme' && !isOpen(s, t.door)) put(t, 'sing', 'Ask for the old song', 'Ask', f.heard ? 'again' : null);
      if (t.kind === 'halves') {
        const i = t.who.indexOf(p.id),
          other = nm(s, t, 1 - i);
        if (!f[i ? 'b' : 'a'])
          put(t, 'ask', 'Ask about ' + other, 'Ask', f.cold && lv < 3 ? 'they do not know you well enough' : null);
        else if (f.a && f.b && !f.done) put(t, 'word', 'Carry word from ' + other, 'Tell');
      }
      if ((t.kind === 'lintel' || t.kind === 'grave') && !f.done) {
        if (canTell(s, t))
          put(
            t,
            'tell',
            t.kind === 'lintel' ? 'Tell them what is written over the door' : 'Tell them whose grave has their mark',
            'Tell',
          );
        else
          put(t, 'ask', t.kind === 'lintel' ? 'Ask about the writing over the door' : 'Ask about the mark of the house', 'Ask');
      }
      if (t.kind === 'stone' && !f.leave && !f.done) {
        put(t, 'ask', 'Ask to see the stone in two tongues', 'Ask', f.asked && lv < 4 ? 'only a friend may' : null);
        if (f.asked && paidFor(s)) put(t, 'pay', 'Offer to pay for a look', 'Pay', X().stone.price + ' coin');
        if (f.asked && theirs(s)) put(t, 'swap', 'Give the ' + itemName(theirs(s)), 'Give', 'a thing of the old people');
      }
    }
    return out;
  },
  use(s, p, id, arg, lv) {
    if (id !== 'tie' || !arg) return null;
    const [kind, what] = arg.split('.'),
      t = tiesIn(s, p.town).find((q) => q.kind === kind && q.who.includes(p.id));
    return t ? USE[kind](s, t, p, what, lv) : null;
  },
});
const pickBy = (list, ...h) => list[Math.floor(hashOf(...h) * list.length) % list.length];
const warm = (s, t, n) => house(s, t).forEach((q) => feel(s, q, n));
const USE = {
  rhyme(s, t, p) {
    const h = clockHour(s.time),
      [lo, hi] = X().rhyme.hours;
    if (h < lo || h > hi) return X().rhyme.early;
    flag(s, t, 'heard');
    mark(s, at(t.k).x, at(t.k).y, t.at);
    return fill(s, t, X().rhyme.say, { who: p.name, verse: verse(s, t), way: wayFrom(s, t, t.at, t.k) }) + ' It is on your map.';
  },
  halves(s, t, p, what, lv) {
    const H = X().halves,
      i = t.who.indexOf(p.id),
      other = nm(s, t, 1 - i),
      h = hiddenIn(s, t.area).find((q) => q.id === t.hid),
      o = { who: p.name, other, years: t.years, over: t.over };
    if (what === 'word') {
      flag(s, t, 'done');
      for (const w of t.who) feel(s, personById(s, t.town, w), 4);
      bumpName(s, t.town, 1);
      gainXp(s, 20);
      return fill(s, t, H.word, o);
    }
    if (lv < 3) {
      flag(s, t, 'cold');
      return fill(s, t, H.cold, o);
    }
    flag(s, t, i ? 'b' : 'a');
    let text = i
      ? fill(s, t, H.b, Object.assign(o, { cover: C.script.cover[h.cover], way: tellWay(h.dx, h.dy) }))
      : fill(s, t, H.a, Object.assign(o, { way: wayFrom(s, t, t.area, t.from) }));
    if (flags(s, t).a && flags(s, t).b) {
      showPlace(s, t.area, t.hid);
      gainXp(s, 10);
      text += ' ' + fill(s, t, H.both, o);
    }
    return text;
  },
  lintel(s, t, p, what) {
    if (what === 'ask') return pickBy(X().lintel.ask, p.seed, 'lintel');
    flag(s, t, 'done');
    warm(s, t, 6);
    bumpName(s, t.town, t.v === 'gift' ? 1 : 3);
    gainXp(s, 25);
    const v = X().lintel.kinds.find((q) => q.id === t.v),
      o = { who: p.name };
    if (t.v === 'gift') {
      const it = genItem(s, { civ: true, relic: true, noConsumables: true });
      it.known = true;
      o.coin = 10 + Math.floor(hashOf(p.seed, 'step') * 10);
      s.player.coin += o.coin;
      s.player.items.push(it);
      o.item = itemName(it);
    } else if (t.v === 'water') s.player.water = Math.max(s.player.water, waterCap(s));
    else
      tellSigns(
        s,
        ['door', 'fear', 'keeper', 'gift', 'child', 'stone', 'under', 'dead', 'open', 'road']
          .filter((q) => !isKnown(s, q))
          .slice(0, 3),
        p.name + ' shows you',
      );
    return '“' + v.text + '” ' + fill(s, t, v.done, o);
  },
  grave(s, t, p, what) {
    const G = X().grave;
    if (what === 'ask') {
      flag(s, t, 'asked');
      return fill(s, t, pickBy(G.ask, p.seed, 'grave') + ' ' + G.uncle, { way: wayFrom(s, t, t.area, t.stone) });
    }
    flag(s, t, 'done');
    warm(s, t, 6);
    bumpName(s, t.town, 4);
    gainXp(s, 30);
    // what their people left, at the place they came from
    const m = mapOf(s, t.area),
      d = m.depots[t.ruin] || (m.depots[t.ruin] = { water: 0, fuel: 0, items: [] }),
      it = genItem(s, { civ: true, relic: true, noConsumables: true });
    it.known = true;
    d.items.push(it);
    mark(s, at(t.ruin).x, at(t.ruin).y, t.area);
    return fill(s, t, G.done, { who: p.name, name: nameWords(s, t) }) + ' The place is on your map.';
  },
  stone(s, t, p, what, lv) {
    const S = X().stone,
      o = { who: p.name };
    if (what === 'ask') {
      flag(s, t, 'asked');
      if (lv < 4) return S.ask;
      flag(s, t, 'leave');
      return S.leave;
    }
    if (what === 'pay') {
      if (!paidFor(s)) return null;
      s.player.coin -= S.price;
      flag(s, t, 'leave');
      return fill(s, t, S.paid, o);
    }
    const it = theirs(s);
    if (!it) return null;
    s.player.items = s.player.items.filter((q) => q !== it);
    feel(s, p, 3);
    flag(s, t, 'leave');
    return fill(s, t, S.swap, o);
  },
};

/* ---------- the stone in two tongues, in its room ---------- */
const stoneHere = (s) => {
  const mk = markHere(s);
  return (mk && mk.kind === 'two' && tiesIn(s, areaRec(s).town).find((t) => t.id === mk.tie)) || null;
};
// Whether its shutter is off, for the view: once you have leave, or have had the key.
const bare = (s, mk) => {
  const f = (s.ties && s.ties[mk.tie]) || {};
  return !!(f.leave || f.done);
};
/* A shutter is over it, and its owner keeps the key by them. With leave it stands open. Without: nothing while they are out or
   up, and at night, while they sleep, the key hangs by the bed. Returns { open, who, word } for the button. */
function shutter(s, t) {
  if (flags(s, t).leave) return { open: true, word: 'with leave' };
  const p = personById(s, t.town, t.who[0]),
    here = peopleIn(s, s.area),
    up = here.find((e) => e.w.awake && (e.p.home === t.home || !crimeOn(s))),
    seen = up || (crimeOn(s) && eyesOn(s).see[0]);
  if (seen) return { open: false, who: seen.p, word: seen.p.name + ' is up' };
  const q = here.find((e) => t.who.includes(e.p.id) && !e.w.awake);
  if (!q) return { open: false, word: 'shuttered: ' + p.name + ' has the key' };
  return { open: true, asleep: q.p, word: q.p.name + ' is asleep, the key by the bed' };
}
ACTIONS.push((s, st, a) => {
  if (s.combat || areaRec(s).kind !== 'house') return;
  const t = stoneHere(s);
  if (!t || flags(s, t).done) return;
  const o = shutter(s, t);
  a.push({ id: 'copyStone', label: 'Copy the stone in two tongues', hint: (o.open ? '30 min, ' : '') + o.word });
});
function copyStone(s) {
  const t = stoneHere(s);
  if (!t || s.over || flags(s, t).done) return false;
  const o = shutter(s, t),
    S = X().stone;
  if (!o.open) {
    if (o.who) {
      feel(s, o.who, -1);
      say(s, fill(s, t, S.barred, { who: o.who.name }), 'bad');
    } else say(s, fill(s, t, S.shut, { who: nm(s, t, 0) }));
    return true;
  }
  if (o.asleep && srand(s) < S.wake * (1 - Math.min(0.8, stat(s, 'quiet', 0)))) {
    // the key rings on its nail
    s.woken = { who: t.town + '|' + o.asleep.id, kind: null, until: s.time + 30 };
    feel(s, o.asleep, -3);
    bumpName(s, t.town, -2);
    say(s, fill(s, t, S.woke, { who: o.asleep.name }), 'bad');
    return true;
  }
  advance(s, 30, 'rest');
  if (s.over) return true;
  flag(s, t, 'done');
  copy(s, markHere(s));
  gainXp(s, 15);
  tellSigns(s, t.signs, S.copied);
  return true;
}

/* ---------- what is said of it, and what is remembered ---------- */
RUMOURS.push((s, out) => {
  if (!tiesOn(s)) return;
  const here = keyOf(curTown(s));
  for (const t of allTies(s)) {
    if (flags(s, t).done || (t.kind === 'rhyme' && (flags(s, t).heard || isOpen(s, t.door)))) continue;
    const line = () => {
      const text = fill(s, t, X()[t.kind].talk, {
        who: nm(s, t, 0),
        other: t.kind === 'halves' ? nm(s, t, 1) : '',
        years: t.years,
      });
      return t.town === here ? text : text.replace(/^"/, '"In ' + townOf(s, t).name + ', now. ');
    };
    out.push(line);
    if (t.town === here) out.push(line, line); // their own town talks of it most
  }
});
NOTES.push((s) => {
  if (!tiesOn(s) || !s.ties) return [];
  const out = [];
  for (const t of allTies(s)) {
    const f = flags(s, t),
      where = ' (' + townOf(s, t).name + ')';
    if (t.kind === 'rhyme' && f.heard && !isOpen(s, t.door))
      out.push({
        label: 'The old song',
        text: verse(s, t) + ' ' + nm(s, t, 0) + ' sang it' + where + '; it goes with a sealed door.',
      });
    if (t.kind === 'halves' && (f.a || f.b) && !f.done)
      out.push({
        label: 'Two who do not speak',
        text:
          f.a && f.b
            ? nm(s, t, 0) +
              ' and ' +
              nm(s, t, 1) +
              where +
              ' have each told you their half. Somebody might carry word between them.'
            : nm(s, t, f.a ? 0 : 1) +
              where +
              ' told you half of where a stone lies. ' +
              nm(s, t, f.a ? 1 : 0) +
              ' knows the rest.',
      });
    if (t.kind === 'grave' && f.asked && !f.done)
      out.push({
        label: 'A mark on a house',
        text:
          nm(s, t, 0) +
          ' and their people' +
          where +
          ' put two old signs on everything and do not know why. A stone in the country has them too.',
      });
  }
  return out;
});
// The song that goes with a door, if it has been heard (for the window of the door itself).
const songOf = (s, door) => {
  const t = tiesOn(s) && s.ties && allTies(s).find((q) => q.kind === 'rhyme' && q.door === door && flags(s, q).heard);
  return t ? { who: nm(s, t, 0), text: verse(s, t) } : null;
};

export { tiesOn, tiesIn, allTies, copyStone, songOf, bare };
