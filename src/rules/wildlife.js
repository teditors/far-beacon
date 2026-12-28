/* The game of the land (commission 12): herds, birds, scroungers, boars and, now and then, something impossible. Content:
   content/wildlife.js (how many) and content/kinds/ (what each is like). Switch: `wildlife`.

   They live as the other beasts do (beasts.js): where one is follows from the seed, the clock and what you did, and its
   prints are true. They are kept apart from the creatures a region has always had, in its record's `game`, made the first
   time you are near, so that nothing that picks a creature for a task or a story picks a deer. On each, besides what
   beasts.js keeps: game: 1; fed: how often you have won it over; friend: 1 if it goes with you; feed: { x, y, day } where
   birds were at a carcass when you came. In s.wild: alarm, when birds last told everybody where you were.

   Hunters go where herds graze, birds go where hunters have been, and everything within earshot hears the birds. */
import { C, W, H, WALL, clock, idx, on, say, srand, stream } from './core.js';
import { inOverworld, townInRegion } from './areas.js';
import {
  TAMELY,
  away,
  canSee,
  carries,
  cheb,
  engage,
  howMany,
  kindFor,
  kindOf,
  letGo,
  living,
  livesWild,
  lying,
  mark,
  open,
  peekWild,
  seenKind,
  told,
  whereBeast,
} from './beasts.js';
import { gameHere, spOf, startCombat } from './combat.js';
import { pointOut, treatOf } from './encounters.js';
import { ACTIONS, SWITCHES } from './hooks.js';
import { addMats } from './crafting.js';
import { dirTo, passable } from './map.js';
import { waterCap } from './stats.js';
import { advance } from './systems.js';

const X = () => C.wildlife;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const the = (s, c) => 'the ' + spOf(s, c).name;
const isKind = (s, c, k) => !!kindOf(s, c) && spOf(s, c).form === k;

/* ---------- who lives here ---------- */
TAMELY.populate = (s, id, m) => {
  const rec = s.areas[id],
    r = stream(s.seed, 'game:' + id),
    town = townInRegion(s, id),
    home = id === 'overworld',
    out = [],
    list = [];
  rec.game = out;
  if (!m.creatures.length) return; // a land where nothing lives
  for (const k in X().herds) {
    const q = X().herds[k],
      n = q.n ? q.n[0] + Math.floor(r() * (q.n[1] - q.n[0] + 1)) : r() < q.chance ? 1 : 0;
    for (let i = 0; i < n; i++) list.push(k);
  }
  if (r() < (home ? X().odd.home : X().odd.chance)) list.push(X().odd.kinds[Math.floor(r() * X().odd.kinds.length)]);
  list.forEach((k, i) => {
    const K = C.kinds[k],
      cut = Math.floor(stream(s.seed, 'cut:' + rec.biome + ':' + k)() * 4),
      pre = C.creature.prefix[rec.biome] || ['Wild'],
      name = K.sole
        ? K.names[cut]
        : pre[Math.floor(stream(s.seed, 'pre:' + rec.biome + ':' + k)() * pre.length)] + ' ' + K.names[cut];
    for (let tries = 0; tries < 80; tries++) {
      const x = 2 + Math.floor(r() * (W - 4)),
        y = 2 + Math.floor(r() * (H - 4)),
        at = idx(x, y);
      if (!open(m, town, x, y) || m.sites[at] || m.terrain[at] === 4) continue;
      if (home && s.start && cheb({ x, y }, s.start) < 6) continue;
      if (out.some((c) => cheb(c, { x, y }) < 4)) continue;
      const hp = K.body.hp[0];
      out.push({
        id: 1e6 + 10 * ((rec.cx || 0) + (rec.cy || 0) * 40) + i,
        sp: 'game|' + k + '|' + name + '|' + cut,
        game: 1,
        x,
        y,
        tier: 1,
        hp,
        hpMax: hp,
        ac: K.body.ac,
        hit: K.body.hit + 1,
        add: 0,
        cool: 0,
        seen: false,
      });
      break;
    }
  });
};

/* ---------- what they do about you ---------- */
const flee = (s, c, mins) => {
  if (!c.on) engage(s, c, 'afraid');
  away(s, c);
  letGo(s, c, mins);
};
TAMELY.notices = (s, c, d, m) => {
  const K = kindFor(s, c),
    see = canSee(s, c),
    where = () => ' to the ' + dirTo(s, c.x, c.y);
  c.seen = c.seen || see;
  if (see) seenKind(s, c).seen = 1;
  if (K.flies) {
    if (d > 1) return;
    // up they go, and everything within a mile knows where you are
    const w = whereBeast(s, s.area, c, s.time);
    if (d === 0 && w.doing === 'feed' && c.took !== clock(s).day) c.feed = { x: c.x, y: c.y, day: clock(s).day };
    flee(s, c, 60);
    s.wild.alarm = s.time;
    return say(s, cap(the(s, c)) + 's go up all at once, shouting. Everything for miles knows where you are.', 'bad');
  }
  if (c.fed && K.gift === 'herd') {
    if (d <= 1 && !told(s, 'know:' + c.id, 600)) say(s, 'The heads come up, and go down again. This herd knows you.', 'good');
    return;
  }
  if (m === 'warning') {
    if (d === 0) return startCombat(s, c, true);
    if (see && !told(s, 'off:' + c.id, 180))
      say(s, cap(the(s, c)) + where() + ' has young ones with it, and has turned to face you. Go round.');
    return;
  }
  if (K.shuns) {
    if (m === 'curious' && d <= 1) {
      if (!told(s, 'look:' + c.id, 180)) say(s, cap(the(s, c)) + ' looks at you, and does not run. You could go up to it.');
      return;
    }
    if (m === 'wary' && d <= 1) return; // it has gone still, and you may yet come up to it
    if (see || d <= 1) say(s, cap(the(s, c)) + (d ? where() : '') + ' has noticed you. ' + K.bolts);
    return flee(s, c, 45);
  }
  if (m !== 'curious') {
    if (see && !told(s, 'off:' + c.id, 240)) say(s, cap(the(s, c)) + where() + ' looks at you, and is not there any more.');
    return flee(s, c, 60);
  }
  engage(s, c, 'curious');
  if (d <= 1) TAMELY.sits(s, c);
  else if (see && !told(s, 'come:' + c.id, 240)) say(s, cap(the(s, c)) + where() + ' has seen you, and comes along behind.');
};
// One that follows you for what you drop, close by now.
TAMELY.sits = (s, c) => {
  mark(s, c);
  if (cheb(c, s.player) <= 1 && !told(s, 'sit:' + c.id, 300))
    say(s, cap(the(s, c)) + ' sits down a little way off, and looks at your pack.');
};
// It has helped itself to something it likes.
TAMELY.pilfer = (s, c) => {
  const t = treatOf(s, c),
    p = s.player;
  if (!t || t.fuel) return false;
  if (t.mat) p.mats[t.mat]--;
  else p.items = p.items.filter((i) => i !== t.item);
  c.fed = (c.fed || 0) + 1;
  say(s, cap(t.name) + ' is gone from your pack.', '');
  return true;
};
// The herd runs from what is behind you.
TAMELY.scatter = (s) => {
  for (const c of gameHere(s)) if (isKind(s, c, 'grazer') && cheb(c, s.player) <= 1) flee(s, c, 60);
};

/* ---------- making friends ---------- */
TAMELY.tamed = (s, c) => {
  const g = kindFor(s, c).gift,
    p = s.player;
  c.fed = (c.fed || 0) + 1;
  if (g === 'leads') {
    s.lightUntil = Math.max(s.lightUntil || 0, s.time + 120); // its light stays with you a while
    if (!pointOut(s)) {
      p.stamina = 100;
      say(s, 'You are not tired any more.', 'good');
    } else pointOut(s);
    return;
  }
  if (g === 'herd') return say(s, 'You could lie down among them.', 'good');
  if (g !== 'friend') return;
  if (c.fed >= X().friends.after) join(s, c);
  else say(s, 'It will be looking out for you.', 'good');
};
function join(s, c) {
  if (friendOf(s)) return say(s, 'It looks at the one you have with you already, and keeps its distance.');
  c.friend = 1;
  if (!c.on) engage(s, c, 'friend');
  c.on.m = 'friend';
  say(s, cap(the(s, c)) + ' has decided that you are going the same way.', 'good');
}
const friendOf = (s) => gameHere(s).find((c) => c.friend && kindOf(s, c)) || null;
TAMELY.withYou = (s) => {
  const c = friendOf(s);
  return c && c.on && cheb(c, s.player) <= 1 ? c : null;
};
TAMELY.friend = (s, c, d) => {
  const p = s.player;
  if (!c.on) {
    if (d > 6) return;
    engage(s, c, 'friend');
    say(s, cap(the(s, c)) + ' comes out of nowhere in particular, and falls in beside you.', 'good');
  } else if (d > 8) return letGo(s, c, 0); // you went by ways it cannot go
  if (passable(s, p.x, p.y) && s.terrain[idx(p.x, p.y)] < WALL) {
    c.x = p.x;
    c.y = p.y;
  }
  mark(s, c);
  // it hears what is about before you do
  for (const q of living(s)) {
    if (q === c || !livesWild(s, q) || kindFor(s, q).tame || kindFor(s, q).flies || kindFor(s, q).deaf || lying(s, q)) continue;
    const far = cheb(q, p);
    if (far <= X().friends.hears && far > 0 && !told(s, 'hears:' + q.id, 180)) {
      q.seen = true;
      return say(s, cap(the(s, c)) + ' has stopped, and is looking ' + dirTo(s, q.x, q.y) + ': ' + howMany(s, q) + '.', 'bad');
    }
  }
};
// While you rest, one that has followed you may see to its own supper.
on('did', (s, d) => {
  if (s.off.wildlife || s.off.beasts || s.over || s.combat || !['rest', 'sleep', 'camp'].includes(d.id) || !inOverworld(s))
    return;
  const c = gameHere(s).find((q) => q.on && q.on.m === 'curious' && isKind(s, q, 'fox') && cheb(q, s.player) <= 1);
  if (c && srand(s) < 0.4 && TAMELY.pilfer(s, c)) {
    say(s, 'There are small neat prints all round where you lay.');
    if (c.fed >= X().friends.after) join(s, c);
    else flee(s, c, 90);
  }
});

/* ---------- what the birds say ---------- */
TAMELY.birds = (s) => {
  const p = s.player;
  for (const c of gameHere(s)) {
    if (!isKind(s, c, 'bird') || cheb(c, p) > 6 || cheb(c, p) < 2 || lying(s, c)) continue;
    const by = living(s).find((q) => q !== c && !q.game && livesWild(s, q) && cheb(q, c) <= 1 && !canSee(s, q));
    if (by && !told(s, 'up:' + c.id, 200)) {
      say(s, 'Birds go up to the ' + dirTo(s, c.x, c.y) + '. Something is moving there.', 'bad');
      return true;
    }
    const w = whereBeast(s, s.area, c, s.time);
    if (w.doing === 'feed' && !told(s, 'wheel:' + c.id, 700)) {
      say(s, 'Birds wheel over one place to the ' + dirTo(s, c.x, c.y) + '. Something was killed there.');
      return true;
    }
  }
  return false;
};

/* ---------- what you can do about them ---------- */
const near = (s, ok) =>
  gameHere(s)
    .filter((c) => livesWild(s, c) && cheb(c, s.player) <= 1 && ok(kindFor(s, c), c))
    .sort((a, b) => cheb(a, s.player) - cheb(b, s.player))[0] || null;
const toMeet = (s) => near(s, (K, c) => K.tame && !c.friend && !lying(s, c) && canSee(s, c));
const herdHere = (s) => near(s, (K, c) => K.gift === 'herd' && c.fed && !lying(s, c));
const hillHere = (s) => near(s, (K, c) => K.deaf && cheb(c, s.player) === 0);
const leavings = (s) =>
  gameHere(s).find((c) => c.feed && c.feed.x === s.player.x && c.feed.y === s.player.y && c.feed.day === clock(s).day) || null;
const free = (s) => !s.over && !s.combat && !s.off.beasts && !s.off.wildlife && inOverworld(s) && !s.player.aloft;
function approach(s) {
  const c = free(s) && !s.off.encounters && toMeet(s);
  if (!c) return false;
  startCombat(s, c, 'calm');
  return true;
}
function lieWithHerd(s) {
  const c = free(s) && herdHere(s),
    p = s.player,
    G = X().herd;
  if (!c) return false;
  // no weather reaches you among them: you are never colder than you were
  for (let m = 0; m < G.mins && !s.over; m += 15) {
    const was = p.warmth;
    advance(s, 15, 'rest');
    p.warmth = Math.min(100, Math.max(was, p.warmth) + (G.warmth * 15) / G.mins);
  }
  if (s.over) return true;
  p.stamina = Math.min(100, p.stamina + G.stamina);
  say(s, 'You sleep with your back against something large and warm. It never stops chewing.', 'good');
  return true;
}
function climbHill(s) {
  const c = free(s) && hillHere(s),
    p = s.player,
    G = X().hill;
  if (!c) return false;
  const day = clock(s).day;
  advance(s, G.mins, 'rest');
  if (s.over) return true;
  p.warmth = Math.min(100, p.warmth + G.warmth);
  p.stamina = Math.min(100, p.stamina + G.stamina);
  const pool = c.pool !== day;
  if (pool) (c.pool = day), (p.water = Math.min(Math.max(p.water, waterCap(s)), p.water + G.water));
  const w = whereBeast(s, s.area, c, s.time),
    moved = cheb(w, p) === 1 && passable(s, w.x, w.y);
  if (moved) (p.x = w.x), (p.y = w.y);
  c.x = w.x;
  c.y = w.y;
  say(
    s,
    'You climb up through the grass and lie under the tree.' +
      (pool ? ' There is rain in a hollow of the shell, and you fill your skins.' : ' The pool is still dry from this morning.') +
      (moved ? ' When you climb down, you are somewhere else.' : ''),
    'good',
  );
  return true;
}
function takeLeavings(s) {
  const c = free(s) && leavings(s);
  if (!c) return false;
  advance(s, 10, 'rest');
  delete c.feed;
  c.took = clock(s).day;
  if (s.over) return true;
  const list = X().carcass.mats;
  addMats(s, list[Math.floor(srand(s) * list.length)], 'The birds have left: ');
  return true;
}
ACTIONS.push((s, st, a) => {
  if (!free(s)) return;
  const c = toMeet(s);
  if (c && !s.off.encounters)
    a.push({
      id: 'approach',
      label: 'Go up to ' + the(s, c),
      hint: carries(s, s.player, c) > 0.5 ? 'quietly, but it has the wind' : 'quietly',
    });
  if (herdHere(s)) a.push({ id: 'lieWithHerd', label: 'Lie down among the herd', hint: '2 h, warm' });
  if (hillHere(s)) a.push({ id: 'climbHill', label: 'Climb up on the hill', hint: '1 h' });
  if (leavings(s)) a.push({ id: 'takeLeavings', label: 'See what the birds left', hint: '10 min' });
});
/* A blow that would kill one of a herd: the rest are gone before it has fallen. */
on('killed', (s, d) => {
  const c = d.c;
  if (!c || !c.game || (c.n || 1) < 2) return;
  const left = Object.assign({}, c, { n: c.n - 1, hp: c.hpMax, fed: 0, ep: (c.ep || []).slice(), on: null });
  delete left.friend;
  s.areas[s.area].game = gameHere(s).concat(left); // (the one that fell is taken out by the fight itself)
  flee(s, left, 120);
});
SWITCHES.push(['wildlife', 'Herds, birds and other game, that can be watched, followed, fed or come up to']);

// What you know of the game you have met, for the journal.
const gameMet = (s) => {
  const know = peekWild(s).know,
    out = {};
  for (const id in s.areas)
    for (const c of s.areas[id].game || []) {
      const sp = spOf(s, c);
      if ((know[sp.name] || {}).seen) out[sp.name] = sp.name + ': ' + C.kinds[sp.form].body.text;
    }
  return Object.values(out);
};
export { gameMet, approach, climbHill, friendOf, lieWithHerd, takeLeavings };
