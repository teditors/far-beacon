/* The script of the lost people (commission 11): signs that stand for words, cut in stone all over the land, which the
   traveller works out from where they stand. Content: content/script.js; the shapes: glyphs.js.

   Nothing written is stored. Each region's marks (marksIn) are made from the seed and from the places the region already
   has, on a stream of their own, so no land moves and an old save's country has always been written on. A mark is
   { id, area, k (its tile), kind, lines }, and a line { t: the signs in order, scene | claim | axis }:
     spring, cave, cache   the one sign over such a place (a foul spring's is another sign)
     ruin       the name of the building over its door, two pictures with captions, jars counted, and a line that says
                something: a hidden spring, cache or shelter near by, or what became of them (one trait of civ.js)
     stone      a standing stone on the land, pointing the way: what, which way, how many squares of the map
     picture    a standing stone with a picture and its caption
     slab       the flat stone over a hidden place: it is there whether or not anyone has read where

   What the player has done is s.script: n (notes: what was seen, by mark id), g (guesses: sign -> word), k (signs known
   for certain, and how), r (lines read), f (hidden places found). It belongs to the world, so the next traveller has it.
   A guess is made certain by the world agreeing (finding the place a line speaks of) or when three right ones are held
   at once (checkSet), never one at a time. When every sign of a line is certain it is read: its place goes on the map, or
   the trait is learned. */
import { C, W, H, byId, emit, idx, on, say, stream } from './core.js';
import { areaRec, inOverworld, mapOf, townInRegion } from './areas.js';
import { learn, trait } from './civ.js';
import { glyphOf } from './glyphs.js';
import { genItem } from './items.js';
import { SITE_NAME } from './map.js';
import { mark } from './quest.js';
import { gainXp, roll } from './progress.js';
import { ACTIONS, NOTES } from './hooks.js';
import { advance } from './systems.js';

const X = () => C.script;
SITE_NAME.slab = 'marked stone';
const homeSeed = (s) => (s.realm && s.realms && s.realms.home ? s.realms.home.seed : s.seed);
const SET = 3; // how many right guesses, held together, are certain
const DIRS = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
const NUM = ['', 'one', 'two', 'three', 'four', 'five'];
const numWords = (n) => (n <= 5 ? [NUM[n]] : ['five'].concat(numWords(n - 5)));
const tellNum = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n);

/* ---------- the signs of this world ---------- */
const LEX = new Map();
// { [id]: { id, word, group, parts, n } } for this world's people, and the ids in order.
function lexicon(s) {
  const seed = homeSeed(s),
    key = seed + '|' + s.civ.habit;
  if (LEX.has(key)) return LEX.get(key);
  const r = stream(seed, 'script'),
    pick = (a) => a[Math.floor(r() * a.length)],
    sky = pick(X().skies),
    b = X().buildings[s.civ.habit] || X().buildings.cistern,
    by = {},
    ids = [];
  for (const w of X().words) {
    const parts = w.parts === 'sky' ? sky[w.id] : w.parts === 'building' ? b.parts : w.parts ? pick(w.parts) : null;
    by[w.id] = { id: w.id, word: w.id === 'building' ? b.word : w.word, group: w.group, parts, n: w.n || 0 };
    ids.push(w.id);
  }
  const lex = { by, ids, plain: ids.filter((id) => !by[id].parts && !by[id].n) };
  if (LEX.size > 8) LEX.clear();
  LEX.set(key, lex);
  return lex;
}
const wordOf = (s, id) => (lexicon(s).by[id] || {}).word || id;
// A sign's shape, for the view.
function signShape(s, id, cat) {
  const L = lexicon(s),
    w = L.by[id];
  return glyphOf({
    seed: homeSeed(s),
    style: cat ? 'cat' : s.civ.style,
    habit: s.civ.habit,
    words: L.plain,
    id,
    parts: w.parts,
    n: w.n,
  });
}
// In any text a sign is one private character, which the view draws as the sign itself.
const BASE = 0xe000;
const signChar = (id) => String.fromCharCode(BASE + X().words.findIndex((w) => w.id === id));
const signOfChar = (ch) => {
  const w = X().words[ch.charCodeAt(0) - BASE];
  return w ? w.id : null;
};

/* ---------- what is written in a region ---------- */
const KIND_LABEL = { spring: 'water', well: 'water', cave: 'cave', cache: 'gift' };
const MARKS = new Map();
/* MARKERS: by the kind of an area, functions (s, rec, map, { list, hidden }) that add what else is cut there (carvings.js:
   to a country's marks once they are made, and to the levels of other places, which have none but these). KEEPERS, by kind
   too: (s, rec, map) => what must be worked out once and kept in the book for that, asked for before anything is made. */
const MORE_LINES = []; // (s, mark) => lines found on it besides, by whoever looks (ties.js)
const MARKERS = {},
  KEEPERS = {};
const theMarks = (s, area) => {
  const rec = s.areas[area],
    land = rec && rec.kind === 'region';
  if (!rec || (!land && !MARKERS[rec.kind]) || (area !== s.area && !rec.map)) return { list: [], hidden: [] };
  const [base, others] = land ? asFound(s, area) : [[], []],
    kept = KEEPERS[rec.kind] ? KEEPERS[rec.kind](s, rec, mapOf(s, area)) : '',
    // (and who its people were, in case two worlds share a seed)
    key = [homeSeed(s), s.seed, area, base.join(';'), others.join()].concat(kept, Object.values(s.civ).join()).join('|');
  if (MARKS.has(key)) return MARKS.get(key);
  const out = land ? makeMarks(s, rec, mapOf(s, area), base, others) : { list: [], hidden: [] };
  if (MARKERS[rec.kind]) MARKERS[rec.kind](s, rec, mapOf(s, area), out);
  if (MARKS.size > 40) MARKS.delete(MARKS.keys().next().value);
  MARKS.set(key, out);
  return out;
};
/* The places of a region the marks are worked out from, and the tiles other places take. Kept from the first time they
   are asked for (book.b), since a trouble may put a place down or take one away later, and what is written must not move
   when it does. In a string, for the save: "tile kind-letter foul?" of each, then the others' tiles. */
const LETTER = { spring: 's', well: 'w', cave: 'c', cache: 'g', ruin: 'r' };
const KIND = Object.fromEntries(Object.entries(LETTER).map(([k, v]) => [v, k]));
const FOUND = new Map();
function asFound(s, area) {
  const b = book(s);
  b.b = b.b || {};
  if (!b.b[area]) {
    const m = mapOf(s, area),
      base = [],
      others = [];
    for (const k in m.sites) {
      const st = m.sites[k];
      if (st.slab) continue;
      if (LETTER[st.kind] && !st.star && !st.sky) base.push(k + LETTER[st.kind] + (st.foul ? '!' : ''));
      else others.push(+k);
    }
    b.b[area] = base.join(' ') + '|' + others.join(' ');
  }
  const str = b.b[area];
  if (!FOUND.has(str)) {
    if (FOUND.size > 60) FOUND.clear();
    const [l, o] = str.split('|').map((x) => x.split(' ').filter(Boolean));
    FOUND.set(str, [
      l.map((e) => [parseInt(e, 10), KIND[e.match(/[a-z]/)[0]], e.endsWith('!') ? 1 : 0]).sort((x, y) => x[0] - y[0]),
      o.map(Number),
    ]);
  }
  return FOUND.get(str);
}
const marksIn = (s, area) => theMarks(s, area).list;
const hiddenIn = (s, area) => theMarks(s, area).hidden;
// Which region this is, counting outward from the first one: 0 is the first of its neighbours.
function nearness(s, rec) {
  const w = s.world,
    off = (a, b, n) => Math.min((a - b + n) % n, (b - a + n) % n),
    order = [];
  for (let y = 0; y < w.rows; y++)
    for (let x = 0; x < w.cols; x++) order.push([Math.max(off(x, w.home.cx, w.cols), off(y, w.home.cy, w.rows)), y * w.cols + x]);
  order.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return order.findIndex((o) => o[1] === rec.cy * w.cols + rec.cx) - 1;
}
function makeMarks(s, rec, m, base, others) {
  const r = stream(s.seed, 'script:' + rec.id),
    home = rec.id === 'overworld',
    town = townInRegion(s, rec.id),
    list = [],
    hidden = [],
    used = new Set(base.map((b) => b[0])),
    at = (k) => ({ x: k % W, y: Math.floor(k / W) }),
    c = home ? s.start : { x: 18, y: 18 },
    free = (x, y) => {
      if (x < 2 || y < 2 || x > W - 3 || y > H - 3) return false;
      const k = idx(x, y),
        t = m.terrain[k];
      if (used.has(k) || others.includes(k) || t === 2 || t > 3) return false;
      return !(town && Math.abs(x - town.x) <= 4 && Math.abs(y - town.y) <= 4);
    },
    add = (k, kind, lines) => {
      const mk = { id: rec.id + ':' + k, area: rec.id, k, kind, lines };
      list.push(mk);
      return mk;
    };
  const ruins = [];
  for (const [k, kind, foul] of base) {
    if (kind === 'ruin') ruins.push(k);
    else add(k, kind, [{ t: [kind === 'spring' && foul ? 'foul' : KIND_LABEL[kind]] }]);
  }
  const far = (k) => Math.hypot(at(k).x - c.x, at(k).y - c.y);
  ruins.sort((a, b) => far(a) - far(b) || a - b);
  // pictures: the home country's ruins show the first ones, the lands about go on from there
  const scenes = X().scenes,
    n = scenes.length;
  let next = home ? 0 : Math.floor(r() * n);
  const picture = () => {
    const sc = scenes[next++ % n];
    return { t: sc.t, scene: sc.id };
  };
  const wants = home ? ['water', 'gift', 'past', 'house', 'past', 'water', 'past'] : ['gift', 'past', 'water', 'house', 'past'],
    axes = ['affinity', 'style', 'doom', 'age'];
  let ax = home ? 0 : Math.floor(r() * 4),
    turn = home ? 0 : Math.floor(r() * wants.length);
  for (const k of ruins) {
    const lines = [{ t: ['building'], name: 1 }, picture(), picture()],
      jars = 1 + Math.floor(r() * 5);
    lines.push({ t: ['grain'].concat(numWords(jars)), jars });
    const want = wants[turn++ % wants.length],
      h = want === 'past' ? null : hide(want, k, home && !hidden.length);
    if (h) lines.push({ t: h.t, claim: h.id });
    else {
      const axis = axes[ax++ % 4];
      lines.push({ t: pastOf(s, axis).t, axis });
    }
    add(k, 'ruin', lines);
  }
  // a hidden place near ruin k: what is there, under what, and how far off
  function hide(what, k, first) {
    const p = at(k);
    for (let i = 0; i < 80; i++) {
      const one = first && i < 60,
        dx = one ? 0 : Math.floor(r() * 11) - 5,
        dy = one ? 0 : Math.floor(r() * 11) - 5,
        d = Object.values(DIRS)[Math.floor(r() * 4)],
        q = 2 + Math.floor(r() * 3),
        x = p.x + (one ? d[0] * q : dx),
        y = p.y + (one ? d[1] * q : dy);
      if (!free(x, y) || Math.abs(x - p.x) + Math.abs(y - p.y) < 2) continue;
      const h = idx(x, y),
        ter = m.terrain[h],
        cover = ter === 1 ? 'hill' : ter === 3 ? 'tree' : 'stone';
      if (what === 'house' && ter !== 1 && i < 60) continue;
      used.add(h);
      const o = {
        id: rec.id + ':' + h,
        area: rec.id,
        k: h,
        what,
        cover,
        from: k,
        t: [what, 'under', cover].concat(wayWords(x - p.x, y - p.y)),
      };
      o.dx = x - p.x;
      o.dy = y - p.y;
      hidden.push(o);
      add(h, 'slab', [{ t: [what] }]);
      return o;
    }
    return null;
  }
  // standing stones, each pointing along one line to something near it; the home country's cover every direction
  const goals = base.filter((b) => b[1] !== 'well' && !(home && b[2])).sort((a, b) => far(a[0]) - far(b[0])),
    names = Object.keys(DIRS),
    stones = home ? 6 : 3;
  // the way the first hidden place lies comes first, so that its line can be read with what stands about here
  const lead = hidden[0] && home ? hidden[0].t[3] : names[Math.floor(r() * 4)],
    order = [lead].concat(names.filter((d) => d !== lead)),
    pointed = new Set();
  for (let i = 0; i < stones; i++) {
    const dir = order[i % 4],
      from = home ? 0 : Math.floor(r() * goals.length);
    for (let j = 0, done = false; j < goals.length * 4 && !done; j++) {
      const [k, kind, foul] = goals[(from + j) % goals.length],
        p = at(k),
        q = 2 + Math.floor(r() * 4),
        x = p.x - DIRS[dir][0] * q,
        y = p.y - DIRS[dir][1] * q;
      if (pointed.has(k) || !free(x, y)) continue;
      used.add(idx(x, y));
      pointed.add(k);
      done = true;
      add(idx(x, y), 'stone', [
        { t: [kind === 'ruin' ? 'building' : foul ? 'foul' : KIND_LABEL[kind]].concat([dir], numWords(q)), way: [dir, q] },
      ]);
    }
  }
  // and stones with a picture on them: the lands about share out the later pictures between them, nearest first, so that
  // no sign is without its picture
  if (!home) next = (((n - 3 - 3 * nearness(s, rec)) % n) + n) % n;
  for (let i = 0, got = 0; i < 200 && got < (home ? 5 : 3); i++) {
    const a = r() * 6.283,
      d = home ? 3 + got * 2.4 + r() * 2 : r() * 15,
      x = Math.round(c.x + Math.cos(a) * d),
      y = Math.round(c.y + Math.sin(a) * d);
    if (!free(x, y)) continue;
    used.add(idx(x, y));
    got++;
    add(idx(x, y), 'picture', [picture()]);
  }
  return { list, hidden };
}
const wayWords = (dx, dy) =>
  (dx ? [dx > 0 ? 'east' : 'west'].concat(numWords(Math.abs(dx))) : []).concat(
    dy ? [dy > 0 ? 'south' : 'north'].concat(numWords(Math.abs(dy))) : [],
  );
const tellWay = (dx, dy) =>
  [
    dx ? tellNum(Math.abs(dx)) + (dx > 0 ? ' east' : ' west') : '',
    dy ? tellNum(Math.abs(dy)) + (dy > 0 ? ' south' : ' north') : '',
  ]
    .filter(Boolean)
    .join(' and ');
// What became of them: the line for a trait of this people.
function pastOf(s, axis) {
  const h = X().history[axis],
    e = h[s.civ[axis]] || h.any;
  return {
    t: e.t,
    text: e.text.replace('{Beast}', trait(s, 'affinity').name).replace('{beast}', trait(s, 'affinity').name.toLowerCase()),
  };
}

/* ---------- what the traveller knows ---------- */
const book = (s) => s.script || (s.script = { n: {}, g: {}, k: {}, r: {}, f: {} });
const peek = (s) => s.script || { n: {}, g: {}, k: {}, r: {}, f: {} };
const isKnown = (s, id) => !!peek(s).k[id];
/* A line as the traveller can read it: [{ id, state: 'known' | 'guess' | 'raw', text }], text being the sign itself when
   nothing is known of it. */
const readLine = (s, t) => {
  const b = peek(s);
  return t.map((id) =>
    b.k[id]
      ? { id, state: 'known', text: wordOf(s, id) }
      : b.g[id]
        ? { id, state: 'guess', text: wordOf(s, b.g[id]) + '?' }
        : { id, state: 'raw', text: signChar(id) },
  );
};
const lineText = (s, t) =>
  readLine(s, t)
    .map((x) => x.text)
    .join(' ');
const canRead = (s, t) => t.every((id) => isKnown(s, id));
// The mark on tile k of the area the traveller is in, or underfoot.
const markAt = (s, k) => marksIn(s, s.area).find((m) => m.k === k) || null;
const markHere = (s) => markAt(s, idx(s.player.x, s.player.y));
const packLine = (l) => {
  const o = { t: l.t.join(' ') };
  for (const f of ['scene', 'claim', 'axis', 'jars', 'way', 'name', 'who', 'text', 'weak', 'spot', 'site', 'grave'])
    if (l[f] !== undefined) o[f] = l[f];
  return o;
};
const tokens = (l) => l.t.split(' ');
// Write a mark down: from then on it can be read anywhere. Returns true if it was new.
function copy(s, mk) {
  const b = book(s),
    lines = mk.lines.concat(...MORE_LINES.map((f) => f(s, mk))).map(packLine),
    had = b.n[mk.id];
  // (a stone looked at before may have a line that meant nothing then)
  if (had && had.l.length >= lines.length) return false;
  if (had) had.l.push(...lines.slice(had.l.length));
  else b.n[mk.id] = { a: mk.area, k: mk.k, d: mk.kind, l: lines, at: Math.round(s.time) };
  readNew(s);
  return true;
}
// Every sign the traveller has seen, with each place it was met: { id: [{ note, line }] }, in the order first met.
function met(s) {
  const out = {},
    b = peek(s);
  for (const id of Object.keys(b.n).sort((x, y) => b.n[x].at - b.n[y].at))
    for (const l of b.n[id].l) for (const w of new Set(tokens(l))) (out[w] = out[w] || []).push({ id, note: b.n[id], line: l });
  return out;
}
const sayTo = (s, text, tone) => {
  // with whatever the step itself said, since only the newest line is on the screen
  const last = s.log[s.log.length - 1];
  if (last && last.t === s.time && last.msg.length < 170) (last.msg += ' ' + text), tone && (last.tone = tone);
  else say(s, text, tone);
};
// Signs become certain: say so once, then read whatever that opens. how: 'set', 'world', 'told'
function know(s, ids, how, lead) {
  const b = book(s),
    fresh = [...new Set(ids)].filter((id) => !b.k[id]);
  if (!fresh.length) return [];
  for (const id of fresh) {
    b.k[id] = how;
    delete b.g[id];
    for (const g in b.g) if (b.g[g] === id) delete b.g[g]; // that word is taken now
  }
  say(s, lead + ' ' + fresh.map((id) => signChar(id) + ' ' + wordOf(s, id)).join(', ') + '.', 'good');
  gainXp(s, 3 * fresh.length);
  emit(s, 'signs', { ids: fresh, how });
  readNew(s);
  return fresh;
}
const LEAD = { set: 'It all fits:', world: 'So that is what it says:', told: 'Now you know the sign' };
/* The traveller's guess for a sign (word null: none). A word stands for one sign only. Three right guesses held together
   are certain, for they could hardly all fit by chance; with fewer than three signs left in the whole script, those. */
function guessSign(s, id, word) {
  const b = book(s),
    L = lexicon(s);
  if (!L.by[id] || b.k[id] || (word && (!L.by[word] || b.k[word]))) return false;
  for (const g in b.g) if (b.g[g] === word) delete b.g[g];
  if (word) b.g[id] = word;
  else delete b.g[id];
  const right = Object.keys(b.g).filter((g) => b.g[g] === g),
    left = L.ids.filter((x) => !b.k[x]).length;
  if (right.length >= Math.min(SET, left)) know(s, right, 'set', LEAD.set);
  return true;
}
// Someone tells the traveller what signs mean.
// The signs cut on the stones of a land that you do not know yet, for somebody who can show you one.
const newSigns = (s, area) =>
  [...new Set(marksIn(s, area).flatMap((m) => (m.lines || []).flatMap((l) => l.t || [])))].filter((id) => !isKnown(s, id));
const tellSigns = (s, ids, who) => know(s, ids, 'told', who ? who + ':' : 'You learn:');
// The world agrees: of the signs in a line, those guessed right are certain now.
function agree(s, t) {
  const b = book(s),
    right = t.filter((id) => b.g[id] === id);
  return right.length ? know(s, right, 'world', LEAD.world) : [];
}
// The smooth reading of a line of a note, once every sign of it is certain (or in the test, always).
function meaning(s, note, l) {
  if (l.axis) return pastOf(s, l.axis).text;
  if (l.text) return l.text;
  if (l.claim) {
    const h = s.areas[note.a] && hiddenIn(s, note.a).find((x) => x.id === l.claim);
    if (h)
      return X()
        .says[h.what].replace('{cover}', X().cover[h.cover])
        .replace('{way}', tellWay(h.dx, h.dy) + ' of here');
  }
  return null;
}
// Lines that can now be read whole, among everything copied: each is told once, and does what it does.
function readNew(s) {
  const b = book(s);
  for (const id in b.n)
    b.n[id].l.forEach((l, i) => {
      const rid = id + '#' + i;
      if (b.r[rid] || !(l.claim || l.axis || l.text) || !canRead(s, tokens(l))) return;
      b.r[rid] = 1;
      const text = meaning(s, b.n[id], l);
      if (text)
        say(s, 'You can read it now: “' + text + '”' + (l.claim || l.spot || l.site ? ' It is on your map.' : ''), 'good');
      gainXp(s, 10);
      showLine(s, b.n[id], l);
      if (l.axis) learn(s, l.axis);
      emit(s, 'readLine', { id, line: l });
    });
}
// What a line speaks of goes on the map: a hidden place, a spot of a level, or a place in another country.
function showLine(s, note, l) {
  if (l.claim) onMap(s, note.a, l.claim);
  if (l.spot !== undefined && s.areas[note.a] && (note.a === s.area || s.areas[note.a].map)) {
    const m = mapOf(s, note.a);
    if (m.seen) m.seen[l.spot] = 1;
    if (m.sites[l.spot]) m.sites[l.spot].seen = true;
  }
  if (l.site) {
    const [area, k] = l.site.split(':');
    if (s.areas[area]) mark(s, k % W, Math.floor(k / W), area);
  }
}
// A hidden place that was read of goes on the map, as a marked stone.
function onMap(s, area, hid) {
  if (!s.areas[area] || (area !== s.area && !s.areas[area].map) || peek(s).f[hid]) return;
  const h = hiddenIn(s, area).find((x) => x.id === hid),
    m = mapOf(s, area);
  if (!h) return;
  m.seen[h.k] = 1;
  if (!m.sites[h.k]) m.sites[h.k] = { kind: 'slab', slab: 1, seen: true };
  else m.sites[h.k].seen = true;
}
// Everything read before, put on the map again (a new traveller's map is blank, but the notebook is not).
function remap(s) {
  const b = peek(s);
  for (const id in b.n) b.n[id].l.forEach((l, i) => b.r[id + '#' + i] && showLine(s, b.n[id], l));
}

/* ---------- on the land ---------- */
const hiddenHere = (s) => {
  if (!inOverworld(s)) return null;
  const k = idx(s.player.x, s.player.y);
  return hiddenIn(s, s.area).find((h) => h.k === k && !peek(s).f[h.id]) || null;
};
const ONE = {
  spring: 'Cut over it, a sign:',
  well: 'A sign is cut in the well’s kerb:',
  cave: 'Cut beside the mouth, a sign:',
  cache: 'On the top stone, a sign:',
  slab: 'A flat stone lies here, cut with a sign:',
  stone: 'A standing stone:',
  picture: 'A standing stone with a picture:',
};
// Marks with more than one line are looked at on purpose; walking up to one only says that it is there.
const MANY = {
  ruin: '',
  wall: 'Signs are cut in the wall here.',
  seal: 'A shut door of stone, with pictures round it and a line of signs.',
  lintel: '',
  two: '',
  gate: 'Round the lock stand small pictures, and over them a line of signs.',
};
function noticed(s) {
  const mk = markHere(s);
  if (!mk) return;
  if (MANY[mk.kind] !== undefined) {
    if (MANY[mk.kind] && !peek(s).n[mk.id]) sayTo(s, MANY[mk.kind]);
    return;
  }
  const b = peek(s),
    st = s.sites[mk.k],
    t = mk.lines[0].t;
  // a sign that is known is as good as a taste
  if (st && st.kind === 'spring' && !st.known && t[0] === 'foul' && isKnown(s, 'foul')) {
    st.known = true;
    sayTo(s, 'The sign over it says foul water. You leave it alone.', 'bad');
  }
  if (!b.n[mk.id]) {
    copy(s, mk);
    const many = Object.values(b.n).filter((n) => n.d === mk.kind).length;
    if (mk.kind === 'slab' || !canRead(s, t) || many < 2)
      sayTo(s, ONE[mk.kind] + ' ' + lineText(s, t) + '.' + (many < 3 && !canRead(s, t) ? ' You copy it down.' : ''));
  }
}
on('did', (s, d) => {
  if (s.over) return;
  if (['move', 'setCharacter', 'nextTraveller', 'enterDeep', 'enterVault', 'goDown'].includes(d.id)) {
    if (d.id === 'nextTraveller') remap(s);
    if (d.id === 'setCharacter' || d.id === 'nextTraveller') scholar(s);
    noticed(s);
  }
});
// Some callings have seen a sign or two before.
const SCHOLARS = {
  wizard: ['sun', 'moon'],
  pilgrim: ['road', 'house'],
  gravedigger: ['dead', 'stone'],
  necromancer: ['dead', 'moon'],
  dowser: ['water', 'under'],
  cleric: ['fire', 'gift'],
};
function scholar(s) {
  const l = s.char && SCHOLARS[s.char.cls];
  if (l) tellSigns(s, l, 'From your old trade you know two signs of the lost people');
}
// Copy down everything cut into the place underfoot.
function readMarks(s) {
  const mk = markHere(s);
  if (!mk || s.over) return false;
  if (!peek(s).n[mk.id]) {
    advance(s, 15, 'rest');
    if (s.over) return true;
    copy(s, mk);
    gainXp(s, 5);
  } else copy(s, mk);
  return true;
}
function liftSlab(s) {
  const h = hiddenHere(s);
  if (!h || s.over) return false;
  advance(s, 15, 'rest');
  if (s.over) return true;
  book(s).f[h.id] = 1;
  const other = s.sites[h.k] && !s.sites[h.k].slab; // something else has come to stand here since
  if (h.what === 'water' && !other) {
    s.sites[h.k] = { kind: 'spring', foul: false, known: true, sure: true, seen: true, visited: true, slab: 1 };
    say(s, 'You heave the stone over. Under it, cold and clear: a spring no map shows.', 'good');
  } else if (h.what === 'house' && !other) {
    s.sites[h.k] = { kind: 'shelter', seen: true, slab: 1 };
    say(s, 'The stone is a door. Behind it a dry room, cut to sleep in. It keeps out wind and weather.', 'good');
  } else {
    if (!other) delete s.sites[h.k];
    const d = s.depots[h.k] || (s.depots[h.k] = { water: 0, fuel: 0, items: [] }),
      it = genItem(s, { civ: true, relic: true }),
      n = roll(s, 3, 8);
    d.items.push(it);
    s.player.coin += n;
    say(s, 'Under the stone, wrapped in waxed cloth: ' + n + ' coin, and something of theirs. Open Pack to take it.', 'good');
  }
  gainXp(s, 15);
  // every copied line that spoke of this place has now been seen to be true
  const b = peek(s);
  for (const id in b.n) for (const l of b.n[id].l) if (l.claim === h.id) agree(s, tokens(l));
  emit(s, 'unhid', { id: h.id, what: h.what });
  return true;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.player.aloft) return;
  const mk = markHere(s);
  if (hiddenHere(s)) a.push({ id: 'liftSlab', label: 'Lift the flat stone', hint: '15 min' });
  if (mk && mk.kind !== 'two' && (MANY[mk.kind] !== undefined || mk.kind === 'picture' || mk.kind === 'stone'))
    a.push({
      id: 'readMarks',
      label:
        {
          ruin: 'Look at the carvings',
          wall: 'Look at the carvings',
          seal: 'Look at the sealed door',
          gate: 'Look at the signs on the door',
          lintel: 'Look at the signs over the door',
        }[mk.kind] || 'Look at the stone',
      hint: peek(s).n[mk.id] ? 'in your notebook' : '15 min',
    });
});
NOTES.push((s) => {
  const b = peek(s),
    n = Object.keys(b.k).length,
    seen = Object.keys(met(s)).length;
  return seen
    ? [
        {
          label: 'Their script',
          text: 'You have met ' + seen + ' of their signs and are sure of ' + n + '. The Notebook has them all.',
        },
      ]
    : [];
});

/* ---------- for the notebook ---------- */
// Where a line was met, in words.
function whereMet(s, note, l) {
  const sc = l.scene && byId(X().scenes, l.scene);
  if (sc) return 'A picture: ' + sceneText(s, sc);
  if (l.jars)
    return (
      tellNum(l.jars).replace(/^./, (c) => c.toUpperCase()) + (l.jars === 1 ? ' jar' : ' jars') + ' cut in a row, and beside them'
    );
  if (l.who) return l.who;
  if (l.name) return 'Over the door of a ' + (s.known.civ ? wordOf(s, 'building') : 'ruin');
  return (
    {
      spring: 'Over a spring',
      well: 'On the kerb of a well',
      cave: 'Beside the mouth of a cave',
      cache: 'On a cache',
      slab: 'On a flat stone in the ground',
      stone: 'On a standing stone',
      ruin: 'On the wall of a ruin',
      wall: 'On a wall far from the sun',
      seal: 'On a sealed door',
      gate: 'On the door of the locked place',
      inner: 'In a room behind a sealed door',
      lintel: 'Over a family’s door',
      two: 'On a stone in two tongues',
    }[note.d] || 'On a stone'
  );
}
const sceneText = (s, sc) => sc.text.replace('{beast}', X().beastPic[s.civ.affinity] || 'a beast');
// What the map shows in a straight line from a standing stone: [{ what, dir, n }], nearest first.
function inLine(s, note) {
  if (!s.areas[note.a] || (note.a !== s.area && !s.areas[note.a].map)) return [];
  const m = mapOf(s, note.a),
    out = [];
  for (const dir in DIRS)
    for (let n = 1; n <= 9; n++) {
      const x = (note.k % W) + DIRS[dir][0] * n,
        y = Math.floor(note.k / W) + DIRS[dir][1] * n,
        st = x >= 0 && y >= 0 && x < W && y < H && m.sites[idx(x, y)];
      if (st && st.seen && ['spring', 'ruin', 'cave', 'cache', 'well', 'slab'].includes(st.kind))
        out.push({ what: st.kind, dir, n });
    }
  return out.sort((a, b) => a.n - b.n);
}

export {
  MORE_LINES,
  onMap as showPlace,
  KEEPERS,
  MARKERS,
  agree,
  readNew,
  isKnown,
  lexicon,
  wordOf,
  signShape,
  signChar,
  signOfChar,
  marksIn,
  hiddenIn,
  markHere,
  markAt,
  book,
  peek,
  met,
  readLine,
  lineText,
  canRead,
  meaning,
  guessSign,
  newSigns,
  tellSigns,
  readMarks,
  liftSlab,
  whereMet,
  inLine,
  sceneText,
  copy,
  tokens,
  know,
  pastOf,
  tellNum,
  wayWords,
  tellWay,
  homeSeed,
};
