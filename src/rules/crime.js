/* Theft, for real (commission 11): in a house where people live (residents.js), taking a thing is theft, and you are
   caught only if somebody could see you. Switch: `crime` (off, or with nobody at home, the old rule of theft.js: always
   seen, always put back). Lines: content/residents.js, `crime`.

   Who sees (eyesOn): somebody awake with a clear line to you, facing your way or close enough to touch, with light to see
   by; or somebody in the street right outside, by day. The button to take a thing says how it stands ("Lark is looking",
   "asleep", "nobody sees"), so stealing is a choice and never a surprise. A sleeper may wake.

   Seen, you choose (answerCaught): put it back, pay for it, lean on a friendship, or keep it and go. It costs you with the
   one who saw, their house, and the town. s.name[town] is what a town thinks of you: it changes prices, half of a bad name
   reaches the towns next door, and it fades by itself; paying what you owe or a day's work at the elder's clears it, and so
   does giving a thing back. The elder will always see you, wood and water never cost more, and nobody is ever fought.
   A stolen thing remembers its house (item.thing.from): the merchant of its own town knows it on sight. */
import { C, W, WALL, clock, emit, on, say, srand } from './core.js';
import { allTowns, areaRec, curTown } from './areas.js';
import { houseOf, HOUSE_SCALE } from './houses.js';
import { ACTIONS, LAST_ACTIONS, NOTES, SELL_CHECKS, SWITCHES } from './hooks.js';
import { itemName } from './items.js';
import { siteHere } from './map.js';
import { SOURCES, stat } from './stats.js';
import { advance } from './systems.js';
import { TAKE_CHECKS, takeThing, thingValue } from './things.js';
import {
  TALK_MORE,
  bumpName,
  clockDay,
  clockHour,
  feel,
  hashOf,
  levelOf,
  livedIn,
  nameIn,
  peopleIn,
  peopleOf,
  personById,
  residentsOn,
} from './residents.js';

const X = () => C.residents.crime;
SWITCHES.push(['crime', 'Theft that can go unseen, and a name to lose']);
const crimeOn = (s) => residentsOn(s) && !(s.off && s.off.crime);
const inHome = (s) => crimeOn(s) && areaRec(s).kind === 'house' && livedIn(s, s.area);
const townKey = (t) => (t && t.id) || 'town';

/* ---------- who sees ---------- */
function clear(L, ax, ay, bx, by) {
  const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2;
  for (let i = 1; i < n; i++)
    if (L.terrain[Math.round(ay + ((by - ay) * i) / n) * W + Math.round(ax + ((bx - ax) * i) / n)] === WALL) return false;
  return true;
}
const facing = (w, dx, dy) => (Math.sin(w.ry) * dx + Math.cos(w.ry) * dy) / (Math.hypot(dx, dy) || 1) > 0.25;
// Everybody who could see you now: [{ p, how: 'looking' | 'window' }], and the sleepers in the room.
function eyesOn(s) {
  const out = { see: [], asleep: [] };
  if (!inHome(s)) return out;
  const L = houseOf(s, s.area),
    { x, y } = s.player,
    room = L.cells[y * W + x],
    here = peopleIn(s, s.area),
    day = clock(s).isDay,
    // at night a room is lit by whoever sits up in it, or by your own light
    lit = day || stat(s, 'nightSight', 0) > 0 || here.some((e) => e.w.awake && L.cells[e.w.y * W + e.w.x] === room);
  for (const { p, w } of here) {
    const dx = x - (w.x + w.px),
      dy = y - (w.y + w.pz),
      d = Math.hypot(dx, dy);
    if (!w.awake) {
      if (L.cells[w.y * W + w.x] === room) out.asleep.push(p);
    } else if (clear(L, w.x, w.y, x, y) && (d < 1.3 || (facing(w, dx, dy) && (lit || d < 2.5))))
      out.see.push({ p, how: 'looking' });
  }
  if (day) {
    // through a window: somebody within a few steps of the wall you stand at
    const tx = L.ox + (x + 0.5) / HOUSE_SCALE,
      ty = L.oy + (y + 0.5) / HOUSE_SCALE;
    for (const { p, w } of peopleIn(s, areaRec(s).town)) {
      const dx = tx - (w.x + 0.5),
        dy = ty - (w.y + 0.5);
      if (Math.hypot(dx, dy) < 2.6 && facing(w, dx, dy)) out.see.push({ p, how: 'window' });
    }
  }
  return out;
}
const eyesWord = (e) =>
  e.see.length
    ? e.see[0].p.name + (e.see[0].how === 'window' ? ' is at the window' : ' is looking')
    : e.asleep.length
      ? e.asleep[0].name + ' is asleep'
      : 'nobody sees';
// Somebody asleep may hear: less if you are quiet about it (a rogue's gift: the stat 'quiet').
function mayWake(s, chance) {
  const e = eyesOn(s);
  if (!e.asleep.length || srand(s) >= chance * (1 - Math.min(0.8, stat(s, 'quiet', 0)))) return null;
  const p = e.asleep[0];
  s.woken = {
    who: p.town + '|' + p.id,
    kind: p.keeper || null,
    until: s.time + 30,
  };
  return p;
}

/* ---------- taking, and being seen ---------- */
let CAUGHT = null, // what was seen, until you answer
  LETTING = false;
TAKE_CHECKS.unshift((s, t, rec, name) => {
  if (!t.own || LETTING || !inHome(s)) return false;
  let e = eyesOn(s),
    who = e.see[0];
  if (!who) {
    const p = mayWake(s, 0.1);
    if (!p) return false;
    who = { p, how: 'woke' };
  }
  const p = who.p,
    lv = levelOf(s, p),
    worth = Math.max(1, Math.round(thingValue(t.k, t))),
    fine = Math.max(2, worth * 2);
  s.stats.caught = (s.stats.caught || 0) + 1;
  CAUGHT = {
    area: s.area,
    time: s.time,
    thing: t.id,
    who: p.id,
    town: p.town,
    name,
    worth,
    fine,
    lv,
  };
  // what it costs whatever you answer
  feel(s, p, lv >= 4 ? -2 : -1);
  const line = X()[p.age === 'child' ? 'child' : who.how][Math.floor(hashOf(p.seed, s.stats.caught) * 3) % 3];
  say(s, p.name + ' sees you lift the ' + name + '.', 'bad');
  const options = [{ id: 'back', label: 'Put it back', note: 'and say sorry' }];
  if (s.player.coin >= fine)
    options.push({
      id: 'pay',
      label: 'Offer to pay',
      note: fine + ' coin, and it is yours',
    });
  if (lv >= 4)
    options.push({
      id: 'friend',
      label: 'Ask them to let it go',
      note: 'you are friends. For now.',
    });
  options.push({
    id: 'keep',
    label: 'Keep it and go',
    note: 'the whole town will hear',
  });
  emit(s, 'caught', {
    title: 'Seen',
    text: line.replace('{who}', p.name).replace('{thing}', name),
    options,
  });
  return true;
});
function answerCaught(s, id) {
  const c = CAUGHT;
  CAUGHT = null;
  if (!c || s.over || c.area !== s.area || c.time !== s.time) return false;
  const p = personById(s, c.town, c.who),
    let_ = () => {
      LETTING = true;
      try {
        return takeThing(s, c.thing);
      } finally {
        LETTING = false;
      }
    };
  if (!p) return false;
  if (id === 'pay' && s.player.coin >= c.fine) {
    if (!let_()) return false;
    s.player.coin -= c.fine;
    delete s.player.items[s.player.items.length - 1].thing.from;
    say(s, p.name + ' counts it twice. The ' + c.name + ' is yours.');
  } else if (id === 'friend' && c.lv >= 4) {
    feel(s, p, -2);
    say(s, '"Once," says ' + p.name + '. "I will forget it once." You put it back.');
  } else if (id === 'keep') {
    if (!let_()) return false;
    feel(s, p, -5);
    bumpName(s, c.town, c.worth > 15 ? -4 : -3);
    say(s, p.name + ' shouts after you. By evening all of ' + curTown(s).name + ' will know.', 'bad');
  } else {
    if (c.lv < 4) bumpName(s, c.town, -1);
    say(s, 'You put the ' + c.name + ' back where it was. ' + p.name + ' watches you do it.');
  }
  return true;
}
// A thing taken unseen remembers where it is from, and a house that keeps losing things begins to wonder.
on('took', (s, { t, item, rec }) => {
  if (!t.own || !crimeOn(s) || rec.kind !== 'house') return;
  item.thing.from = s.area;
  if (LETTING) return;
  const gone = ((s.taken && s.taken[s.area]) || []).length;
  if (gone < 3) return;
  const p = peopleOf(s, rec.town).find((q) => q.home === s.area || q.work === s.area);
  if (p) feel(s, p, -2);
  if (gone === 3) say(s, 'That is the third thing gone from here. They will begin to wonder who has been in.', 'bad');
});
// Walking about in a sleeping house: somebody may sit up. Friends may come and go, and an inn is an inn.
on('did', (s, d) => {
  if (d.id !== 'move' || !inHome(s) || s.over) return;
  const h = clockHour(s.time);
  if (h > 5.5 && h < 22) return;
  if (areaRec(s).b.kind === 'inn' || peopleIn(s, s.area).some((e) => levelOf(s, e.p) >= 4)) return;
  const p = mayWake(s, 0.03);
  if (!p) return;
  feel(s, p, -1);
  say(s, '"Who is there?" ' + p.name + ' is sitting up.', 'bad');
});

/* ---------- a name, and getting it back ---------- */
// it fades: a point every two days
on('did', (s) => {
  if (!s.name) return;
  const d = clockDay(s.time);
  if (s.nameDay === undefined || s.nameDay > d) s.nameDay = d;
  while (s.nameDay + 2 <= d) {
    s.nameDay += 2;
    for (const k in s.name) if (s.name[k] < 0) s.name[k]++;
  }
});
SOURCES.push({
  id: 'crime',
  label: 'your name in town',
  fn: (s, out) => {
    if (!s.name || !crimeOn(s)) return;
    const k = areaRec(s).kind;
    if (k !== 'town' && k !== 'house') return;
    const n = nameIn(s, townKey(curTown(s)));
    if (!n) return;
    // never wood: a cold night does not ask what you did
    const up = n < 0 ? Math.min(1.5, 1 - n * 0.06) : 1 - Math.min(0.12, n * 0.02);
    for (const q of ['town.buy', 'town.innPrice', 'town.appraisePrice']) out.push({ stat: q, op: 'mul', value: up });
    if (n < 0)
      out.push({
        stat: 'town.sellRate',
        op: 'mul',
        value: Math.max(0.6, 1 + n * 0.04),
      });
  },
});
const atElder = (s) => {
  const rec = areaRec(s),
    st = siteHere(s);
  return (rec.kind === 'house' && rec.b.kind === 'elder') || (rec.kind === 'town' && st && st.kind === 'elder');
};
const owed = (s) => (crimeOn(s) && s.name && Math.min(0, s.name[townKey(curTown(s))] || 0)) || 0;
const price = (n) => -n * 4;
function amends(s, how) {
  const n = owed(s),
    k = townKey(curTown(s)),
    pl = s.player;
  if (!n || s.over || !atElder(s)) return false;
  if (how === 'pay') {
    if (pl.coin < price(n)) return false;
    pl.coin -= price(n);
    s.name[k] = 0;
    say(s, 'The elder puts the coin in a box and shuts it. "Then that is that."', 'good');
  } else {
    const w = pl.water;
    for (let i = 0; i < 6 && !s.over; i++) advance(s, 60, 'rest'), (pl.water = Math.max(pl.water, w));
    if (s.over) return true;
    s.name[k] = Math.min(0, n + 4);
    say(s, 'You split wood and mend a wall till your hands are raw. People stop to watch, then stop to talk.', 'good');
  }
  return true;
}
ACTIONS.push((s, st, a) => {
  const n = owed(s);
  if (!n || s.combat || !atElder(s)) return;
  if (s.player.coin >= price(n))
    a.push({
      id: 'amends',
      arg: 'pay',
      label: 'Pay what you owe the town',
      hint: price(n) + ' coin',
    });
  a.push({
    id: 'amends',
    arg: 'work',
    label: 'Work it off',
    hint: '6 h, to mend your name',
  });
});
LAST_ACTIONS.push((s, a) => {
  if (!inHome(s) || !a.some((x) => x.id === 'takeThing')) return a;
  const word = eyesWord(eyesOn(s));
  return a.map((x) =>
    x.id === 'takeThing'
      ? Object.assign({}, x, {
          label: x.label.replace(/^Take/, 'Steal'),
          hint: word,
        })
      : x,
  );
});
// giving a stolen thing back, to anybody of its house
TALK_MORE.push({
  options: (s, p) =>
    crimeOn(s)
      ? s.player.items
          .filter((i) => i.thing && i.thing.from && (i.thing.from === p.home || i.thing.from === p.work))
          .slice(0, 2)
          .map((i) => ({
            id: 'giveback',
            arg: i.id,
            label: 'Give back the ' + itemName(i),
            go: 'Give',
          }))
      : [],
  use: (s, p, id, arg) => {
    if (id !== 'giveback') return null;
    s.player.items = s.player.items.filter((i) => i.id !== arg);
    feel(s, p, 2);
    if ((s.name && s.name[p.town]) < 0) bumpName(s, p.town, 2);
    return X().back[Math.floor(hashOf(p.seed, arg) * X().back.length)];
  },
});
// the merchant knows whose it is
SELL_CHECKS.push((s, it) => {
  const from = crimeOn(s) && it.thing && it.thing.from,
    t = curTown(s);
  if (!from || from.slice(2, from.lastIndexOf(':')) !== townKey(t)) return false;
  const p = peopleOf(s, townKey(t)).find((q) => q.home === from || q.work === from);
  s.player.items = s.player.items.filter((i) => i !== it);
  bumpName(s, townKey(t), -2);
  say(
    s,
    t.merchant + ' turns it over. "This is ' + (p ? p.name + '’s' : 'from down the street') + '." They keep it, and look at you.',
    'bad',
  );
  return true;
});
const NAMEWORDS = [
  [-7, 'a thief, and everybody says so'],
  [-3, 'bad'],
  [-1, 'doubtful'],
  [2, null],
  [5, 'good'],
  [99, 'as good as one of their own'],
];
NOTES.push((s) => {
  if (!crimeOn(s)) return [];
  return allTowns(s)
    .map((t) => [t, nameIn(s, townKey(t))])
    .map(([t, n]) => [t, n, (NAMEWORDS.find(([at]) => n <= at) || [])[1]])
    .filter((e) => e[2])
    .slice(0, 4)
    .map(([t, n, w]) => ({
      label: 'Your name in ' + t.name,
      text: 'It is ' + w + '.' + (n < 0 ? ' It will fade; or pay what you owe, or work it off, at the elder’s.' : ''),
    }));
});
export { answerCaught, amends, crimeOn, eyesOn, eyesWord, inHome };
