/* What else the lost people wrote (commission 11): the part of their script that opens doors and turns guardians aside.
   Content: content/carvings.js. Same switch as the script itself (`script`), and the same rule: everything is made from
   the seed and from what a place already has, on streams of its own, so no land moves and old saves have it too.

     sealed doors   one in each country with ruins, one beside the door of the locked place, and one on the first level of
                    a deep dungeon. Pictures stand round it and a line of signs says which three to press, in what order
                    (and, now and then, which one not to). Behind it: a room, the locked place without its key, or a
                    stair straight to the bottom. (s.script.o: doors opened, by id)
     weak points    every species fears one of four things (weakOf). For a guardian it is written: in the ruins of the
                    country a great beast lives in, and at the way into a place with something at the bottom of it.
                    Whoever has copied the line down can try what they take it to say, in the fight itself (scare)
     levels         in the locked place, dungeons, sky places and under the sea, a wall near the way in says where the way
                    on is, or on the last level where the hoard is
     other worlds   a line about how they came there
     old lore       a town that keeps it teaches some signs and a trait or two, where it once told everything */
import { C, W, H, FLOOR, WALL, byId, emit, idx, on, say, stream } from './core.js';
import { areaRec, enterArea } from './areas.js';
import { AXES, learn } from './civ.js';
import { clog, foe, spOf, turn, hurt } from './combat.js';
import { deepById, levelId, levelRec } from './deeps.js';
import { genItem, itemName } from './items.js';
import { makeArtifact } from './artifacts.js';
import { gainXp } from './progress.js';
import { reveal, sightRadius } from './map.js';
import { heldIn } from './route.js';
import { findSite } from './quest.js';
import { ACTIONS, LORE } from './hooks.js';
import { advance } from './systems.js';
import {
  KEEPERS,
  MARKERS,
  agree,
  book,
  copy,
  homeSeed,
  isKnown,
  markHere,
  marksIn,
  peek,
  readNew,
  tellSigns,
  tellWay,
  tokens,
  wayWords,
} from './script.js';

const X = () => C.carvings;

/* ---------- what a guardian fears ---------- */
const weakOf = (s, spi) => {
  const list = X().weak;
  if (typeof spi === 'string') return list[Math.floor(stream(homeSeed(s), 'weak:' + spi)() * list.length)]; // wildlife.js
  return list[Math.floor(stream(homeSeed(s), 'weak:' + s.species[spi].name)() * list.length)];
};
const weakLine = (s, spi, where) => ({
  t: [where === 'land' ? 'beast' : 'keeper', 'fear', weakOf(s, spi).id],
  weak: spi,
  text: X().weakText[where].replace('{says}', weakOf(s, spi).says),
});
// The great beasts of a country, worked out once (book.w) since they may be dead later and the wall still says it.
function beastsOf(s, area, m) {
  const b = book(s);
  b.w = b.w || {};
  if (!b.w[area]) {
    const list = [];
    for (const c of m.creatures || []) if (c.key || c.lair || (c.plot && s.species[c.sp].rare === 'elder')) list.push(c.sp);
    b.w[area] = [...new Set(list)].sort((x, y) => x - y).slice(0, 3);
  }
  return b.w[area];
}
// What waits at the bottom (or the top) of the place a level belongs to: a species, or null.
function guardOf(s, rec) {
  if (rec.kind === 'vault') return s.quest.guardSp;
  const bottom =
    rec.kind === 'deep'
      ? rec.deep + '.' + rec.levels
      : rec.kind === 'sky'
        ? rec.sky + '.' + rec.levels
        : rec.water + '.' + rec.levels;
  // a trouble's own villain stands there, promised or already come
  const held = heldIn(s, bottom).find((h) => h.creature);
  if (held) return held.creature.sp;
  const bm = s.areas[bottom] && (bottom === s.area ? { creatures: s.creatures } : s.areas[bottom].map);
  const c = bm && bm.creatures.find((q) => q.plot || q.warden);
  if (c) return c.sp;
  if (rec.kind === 'deep') {
    const l = (s.deepSpecies || {})[rec.theme];
    return l ? l[l.length - 1] : null;
  }
  if (rec.kind === 'sky') {
    const l = (s.skySpecies || {})[rec.place],
      kd = byId(C.sky.kinds, rec.place);
    return l && kd && kd.prize ? l[l.length - 1] : null;
  }
  return null;
}
// The things this foe may fear, as far as the traveller has read: [the thing, whether they are certain].
function known(s) {
  const c = foe(s),
    b = peek(s),
    out = new Map();
  if (!c) return [];
  for (const id in b.n)
    for (const l of b.n[id].l) {
      if (l.weak !== c.sp) continue;
      const w = tokens(l)[2],
        as = b.k[w] ? w : b.g[w],
        way = as && byId(X().weak, as);
      if (way) out.set(way.id, !!b.k[w]);
    }
  return [...out];
}
// It was true, so a guess is certain now.
function confirmWeak(s, spi) {
  const b = peek(s);
  for (const n in b.n || {}) for (const l of b.n[n].l) if (l.weak === spi) agree(s, tokens(l));
}
const canPay = (s, w) => Object.keys(w.cost).every((k) => s.player[k] >= w.cost[k]);
ACTIONS.push((s, st, a) => {
  if (!s.combat) return;
  for (const [id, sure] of known(s)) {
    const w = byId(X().weak, id);
    if (canPay(s, w))
      a.push({ id: 'scare', arg: id, label: w.label, hint: (sure ? 'as is written' : 'your guess') + ', ' + w.hint });
  }
});
function scare(s, id) {
  if (!known(s).some(([k]) => k === id)) return false;
  return turn(s, () => {
    const w = byId(X().weak, id),
      c = foe(s),
      sp = spOf(s, c),
      it = (t) => t.replace('{it}', sp.name);
    if (!canPay(s, w)) return false;
    for (const k in w.cost) s.player[k] = Math.max(0, s.player[k] - w.cost[k]);
    if (weakOf(s, c.sp).id !== id) return clog(s, it(w.fails));
    if (s.combat.scared) return clog(s, 'The ' + sp.name + ' has seen that now, and only blinks.');
    s.combat.scared = 1;
    s.combat.cowed = X().cowed.turns;
    if (!c.scared) c.ac -= X().cowed.ac;
    c.scared = 1;
    const id0 = c.id;
    emit(s, 'scared', { sp: c.sp, id });
    hurt(s, c, Math.max(1, Math.round(c.hpMax * X().cowed.share)), it(w.does) + ' It is hurt');
    confirmWeak(s, c.sp);
    gainXp(s, 10);
    return id0;
  });
}

/* ---------- sealed doors ---------- */
/* A door: { id, t (its line), ring (the pictures round it, by sign), answer (three of them, in order), kind }. words: the
   signs it may use, if it should keep to some. */
function makeDoor(s, id, kind, words) {
  const r = stream(s.seed, 'seal:' + id),
    D = X().doors,
    all = D.ring.map((q) => q[0]),
    from = words && words.length >= D.press + 1 ? words.slice() : all.slice(),
    draw = (list) => list.splice(Math.floor(r() * list.length), 1)[0],
    answer = [];
  for (let i = 0; i < D.press; i++) answer.push(draw(from));
  const no = r() < D.notChance ? draw(from) : null,
    ring = answer.concat(no || []),
    rest = all.filter((w) => !ring.includes(w));
  while (ring.length < D.shown) ring.push(draw(rest));
  for (let i = ring.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [ring[i], ring[j]] = [ring[j], ring[i]];
  }
  const t = ['open', 'door', ...answer],
    at = 3 + Math.floor(r() * 3);
  if (no) t.splice(at, 0, 'not', no);
  const word = (w) => D.ring.find((q) => q[0] === w)[1],
    said = answer.map(word);
  if (no) said.splice(at - 2, 0, 'not ' + word(no));
  return { id, kind, t, ring, answer, text: 'Open the door: ' + said.join(', ') + '.' };
}
const doorLine = (d) => ({ t: d.t, seal: d.id, text: d.text });
const isOpen = (s, id) => !!(peek(s).o || {})[id];
// The sealed door where the traveller stands, or null.
function sealHere(s) {
  const mk = markHere(s);
  return (mk && mk.door) || null;
}
// Press three of the pictures. Returns true if anything came of it.
function trySeal(s, picks) {
  const d = sealHere(s);
  if (!d || s.over || isOpen(s, d.id) || !Array.isArray(picks) || picks.length !== X().doors.press) return false;
  copyHere(s);
  if (picks.join() !== d.answer.join()) {
    advance(s, X().doors.wrong, 'rest');
    if (!s.over) say(s, 'The stones sink, grind, and slowly come back. That is not what it asks.');
    emit(s, 'sealTried', { id: d.id, open: false });
    return true;
  }
  const b = book(s);
  (b.o = b.o || {})[d.id] = 1;
  gainXp(s, 25);
  let text = X().inside[d.kind];
  if (d.kind === 'vault') {
    const v = findSite(s, 'vault');
    if (v) v.st.open = true;
  } else if (d.kind === 'room') text = openRoom(s, d);
  say(s, X().inside.open + ' ' + text, 'good');
  emit(s, 'sealTried', { id: d.id, open: true, text });
  if (d.kind === 'room') readNew(s);
  agree(s, d.t);
  return true;
}
function copyHere(s) {
  const mk = markHere(s);
  if (mk) copy(s, mk);
}
const leave = (s, it) => {
  const k = idx(s.player.x, s.player.y),
    d = s.depots[k] || (s.depots[k] = { water: 0, fuel: 0, items: [] });
  d.items.push(it);
};
/* Behind a door in a country's ruin: something of theirs, coin, and an inner wall. The first country's wall says where the
   best thing they made is: behind the door of another country near by. */
function openRoom(s, d) {
  const r = stream(s.seed, 'room:' + d.id),
    b = book(s),
    I = X().inside,
    area = s.area,
    k = idx(s.player.x, s.player.y),
    note = { a: area, k, d: 'inner', l: [], at: Math.round(s.time) };
  let text = '';
  if (b.best === d.id) {
    const A = s.artifacts || {},
      have = s.player.items.concat(s.town.stock, A.vault || [], (A.region && A.region.item) || []),
      it = makeArtifact(s, r, have.map((q) => q.art).filter(Boolean));
    it.known = true;
    leave(s, it);
    text = I.best.replace('{item}', itemName(it));
  } else {
    const n = I.coin[0] + Math.floor(r() * (I.coin[1] - I.coin[0] + 1)),
      it = genItem(s, { civ: true, relic: true, noConsumables: true });
    it.known = true;
    s.player.coin += n;
    leave(s, it);
    text = I.room.replace('{coin}', n).replace('{item}', itemName(it));
  }
  // the inner wall: what became of them, and (at home) where to go next
  const scenes = C.script.scenes,
    sc = scenes[Math.floor(r() * scenes.length)],
    ax = AXES.filter((a) => a !== 'habit'),
    axis = ax.find((a) => !s.civKnown[a]) || ax[Math.floor(r() * ax.length)],
    h = C.script.history[axis],
    line = (l) => note.l.push(Object.assign({}, l, { t: l.t.join(' ') }));
  line({ t: sc.t, scene: sc.id });
  if (area === 'overworld' && !b.best) {
    const best = bestDoor(s);
    if (best) {
      b.best = best.door;
      line({
        t: ['gift', 'not', 'open', 'door', 'road'].concat(wayWords(best.dx, best.dy)),
        text: X().best.replace(
          '{way}',
          tellWay(best.dx, best.dy).replace(/^(\w+)/, '$1 ' + (Math.abs(best.dx || best.dy) === 1 ? 'country' : 'countries')),
        ),
        site: best.area + ':' + best.k,
      });
    }
  }
  line({ t: (h[s.civ[axis]] || h.any).t, axis });
  b.n[d.id + ':in'] = note;
  return text;
}
// Of the countries round the first one, one whose sealed door is still shut: { area, k, door, dx, dy }.
function bestDoor(s) {
  const w = s.world,
    off = (a, b, n) => ((a - b + n + Math.floor(n / 2)) % n) - Math.floor(n / 2),
    r = stream(s.seed, 'best'),
    opts = [];
  for (const id of Object.keys(s.areas).sort()) {
    const rec = s.areas[id];
    if (rec.kind !== 'region' || rec.realm || id === 'overworld' || !rec.map) continue;
    const dx = off(rec.cx, w.home.cx, w.cols),
      dy = off(rec.cy, w.home.cy, w.rows);
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 1) continue;
    const mk = marksIn(s, id).find((m) => m.door && m.door.kind === 'room');
    if (mk && !isOpen(s, mk.door.id)) opts.push({ area: id, k: mk.k, door: mk.door.id, dx, dy });
  }
  return opts.length ? opts[Math.floor(r() * opts.length)] : null;
}
// Down the stair behind a sealed door, to the last level (or as far as it goes), by way of every level between.
const SHAFT = 9;
function takeShaft(s) {
  const d = sealHere(s),
    rec = areaRec(s);
  if (s.over || !d || d.kind !== 'shaft' || !isOpen(s, d.id)) return false;
  advance(s, 15, 'rest');
  if (s.over) return true;
  const to = Math.min(rec.levels, rec.level + SHAFT),
    v = rec.kind === 'vault' ? findSite(s, 'vault') : null,
    dg = v ? null : deepById(s, rec.deep);
  for (let n = rec.level; n < to; n++) {
    const down = Object.keys(s.sites).find((q) => s.sites[q].kind === 'stairsDown');
    if (down === undefined) break;
    s.player.x = down % W;
    s.player.y = Math.floor(down / W);
    if (v)
      enterArea(s, 'vault' + (n + 1), {
        kind: 'vault',
        indoor: true,
        dark: true,
        level: n + 1,
        levels: v.st.floors.length,
        floor: v.st.floors[n],
      });
    else enterArea(s, levelId(dg, n + 1), levelRec(s, dg, n + 1));
  }
  reveal(s, s.player.x, s.player.y, sightRadius(s), true);
  if (dg) emit(s, 'levelEntered', { deep: dg.id, level: areaRec(s).level });
  say(s, 'Down and down, with the walls close on both sides. Level ' + areaRec(s).level + ' of ' + rec.levels + '.');
  return true;
}
ACTIONS.push((s, st, a) => {
  if (s.combat) return;
  const d = sealHere(s);
  if (d && d.kind === 'shaft' && isOpen(s, d.id))
    a.push({
      id: 'takeShaft',
      label: 'Take the straight stair down',
      hint: 'to level ' + Math.min(areaRec(s).levels, 1 + SHAFT),
    });
});

/* ---------- on the land ---------- */
// Added to a country's marks once they are made: see makeMarks in script.js.
KEEPERS.region = (s, rec, m) => beastsOf(s, rec.id, m).join();
MARKERS.region = (s, rec, m, out) => {
  const ruins = out.list.filter((q) => q.kind === 'ruin'),
    pics = out.list.filter((q) => q.kind === 'picture'),
    home = rec.id === 'overworld';
  // the door: in the first country a little way out, elsewhere in the first ruin there is
  const at = ruins[home ? 1 : 0] || ruins[0];
  if (at) {
    const ring = X().doors.ring.map((q) => q[0]),
      shown = home ? ring.filter((w) => out.list.some((q) => q.lines.some((l) => l.scene && l.t.includes(w)))) : null;
    at.door = makeDoor(s, at.id, 'room', shown);
    at.lines.push(doorLine(at.door));
  }
  // what the great beasts here fear, in the farthest ruin first
  beastsOf(s, rec.id, m).forEach((spi, i) => {
    const mk = ruins[ruins.length - 1 - (i % Math.max(1, ruins.length))] || pics[i % Math.max(1, pics.length)];
    if (mk) mk.lines.push(weakLine(s, spi, 'land'));
  });
  if (s.realm) {
    const B = X().beyond,
      l = B[s.civ.doom] || B.any,
      mk = ruins[0] || pics[0];
    if (mk) mk.lines.push({ t: l.t, text: l.text });
  }
  // the locked place: its door has a line of its own
  for (const k in m.sites)
    if (m.sites[k].kind === 'vault') {
      const door = makeDoor(s, rec.id + ':' + k, 'vault');
      out.list.push({ id: door.id, area: rec.id, k: +k, kind: 'gate', lines: [doorLine(door)], door });
    }
};

/* ---------- below, above and under the water ---------- */
/* A level's marks. Where they are cut is worked out the first time and kept (book.b), as for a country:
   "the wall's tile . the way on . down, up or gift . the sealed door's tile or - . the species at the bottom, on level 1" */
const LEVEL_KINDS = ['vault', 'deep', 'sky', 'sea'];
for (const kind of LEVEL_KINDS) {
  KEEPERS[kind] = (s, rec, m) => {
    const b = book(s);
    b.b = b.b || {};
    if (b.b[rec.id] === undefined) b.b[rec.id] = sited(s, rec, m);
    return b.b[rec.id];
  };
  MARKERS[kind] = (s, rec, m, out) => {
    const b = book(s);
    if (!b.b[rec.id]) return;
    const [wall, to, way, seal, guard] = b.b[rec.id].split('.'),
      k = +wall,
      dx = (+to % W) - (k % W),
      dy = Math.floor(+to / W) - Math.floor(k / W),
      lines = [],
      place = X().places[rec.place],
      sp = guard ? +guard : null;
    if (rec.level === 1 && place) lines.push({ t: place.t, text: place.text });
    if (sp !== null && s.species[sp]) lines.push(weakLine(s, sp, 'deep'));
    if (way !== '-')
      lines.push({
        t: { down: ['road', 'under'], up: ['road', 'up'], gift: ['gift'] }[way].concat(wayWords(dx, dy)),
        text: X().ways[way].replace('{way}', tellWay(dx, dy)),
        spot: +to,
      });
    if (lines.length) out.list.push({ id: rec.id + ':' + k, area: rec.id, k, kind: 'wall', lines });
    if (seal && seal !== '-') {
      const door = makeDoor(s, rec.id + ':' + seal, 'shaft');
      out.list.push({ id: door.id, area: rec.id, k: +seal, kind: 'seal', lines: [doorLine(door)], door });
    }
  };
}
function sited(s, rec, m) {
  if (rec.kind === 'sky' && !X().places[rec.place]) return ''; // a city's people have their own ways of saying things
  if (rec.kind === 'sea' && !X().places[rec.place]) return '';
  if (!rec.entry) return '';
  const start = idx(rec.entry.x, rec.entry.y),
    sites = Object.keys(m.sites),
    on = sites.find((k) => m.sites[k].kind === 'stairsDown' || (m.sites[k].kind === 'skyway' && !m.sites[k].back)),
    hoard =
      on === undefined &&
      Object.keys(m.depots || {}).find((k) => {
        const d = m.depots[k];
        return d.prize || d.skyPrize || d.seaPrize || d.items.some((i) => i.base === 'relic');
      }),
    to = on !== undefined ? +on : hoard ? +hoard : null,
    way = to === null ? '-' : on === undefined ? 'gift' : rec.kind === 'sky' ? 'up' : 'down';
  // walking out from the way in
  const from = new Array(W * H).fill(-1),
    far = new Array(W * H).fill(-1),
    q = [start],
    open = (i) => m.terrain[i] === FLOOR,
    busy = (i) => m.sites[i] || (m.depots || {})[i];
  far[start] = 0;
  for (let h = 0; h < q.length; h++)
    for (const j of [q[h] + 1, q[h] - 1, q[h] + W, q[h] - W])
      if (j >= 0 && j < W * H && open(j) && far[j] < 0) {
        far[j] = far[q[h]] + 1;
        from[j] = q[h];
        q.push(j);
      }
  // on the way to what the line speaks of, at the first place from which it can be said in few enough signs
  let wall = null;
  if (to !== null && far[to] > 0) {
    const path = [];
    for (let i = to; i >= 0 && i !== start; i = from[i]) path.unshift(i);
    wall = path.find(
      (i) => i !== to && !busy(i) && wayWords((to % W) - (i % W), Math.floor(to / W) - Math.floor(i / W)).length <= 7,
    );
  }
  if (wall === null || wall === undefined) wall = q.find((i) => i !== start && !busy(i));
  if (wall === undefined) return '';
  // a sealed door against a wall, on the first level of anything three deep or more
  let seal = '-';
  if (rec.level === 1 && rec.levels >= 3 && (rec.kind === 'vault' || rec.kind === 'deep')) {
    const r = stream(s.seed, 'shaft:' + rec.id),
      by = q.filter(
        (i) => far[i] >= 5 && i !== wall && !busy(i) && [i + 1, i - 1, i + W, i - W].some((j) => m.terrain[j] === WALL),
      );
    if (by.length) seal = by[Math.floor(r() * by.length)];
  }
  return [wall, to === null ? wall : to, wall === to ? '-' : way, seal, rec.level === 1 ? (guardOf(s, rec) ?? '') : ''].join('.');
}

/* ---------- a town that keeps the old lore ---------- */
LORE.push((s, sp) => {
  const L = X().lore,
    n = s.town.lost ? L.lost : L.town,
    r = stream(s.seed, 'lore:' + s.town.name),
    name = (t) => t.replace(/\{name\}/g, s.civ.name),
    axes = ['affinity', 'style', 'age', 'doom'].filter((a) => !s.civKnown[a]),
    signs = L.order.filter((id) => !isKnown(s, id)).slice(0, n.signs);
  s.known.civ = true;
  sp.push(name(s.town.lost ? L.lostSays : L.says));
  for (let i = 0; i < n.traits && axes.length; i++) learn(s, axes.splice(Math.floor(r() * axes.length), 1)[0]);
  if (signs.length) tellSigns(s, signs, s.town.elder + ' draws you ' + (signs.length === 1 ? 'a sign' : 'some signs'));
  sp.push(L.more);
  return true;
});

export { confirmWeak, known, weakOf, scare, sealHere, trySeal, takeShaft, isOpen, makeDoor, guardOf, beastsOf };
