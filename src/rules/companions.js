/* More of company (commission 13): what they think of what you do, being hurt, losing each other in bad weather, somebody
   who owes you, and coming to live at your home. Content: content/company.js. Switch: `company`.

   Kept on whoever is with you (s.company[0], company.js):
     like     what they think of you by now      day    { deed: the day they last had something to say about it }
     hurt     { t: since when, bound: when you saw to it, worse: 1 }
     astray   { until: when they find you }, while you have lost each other
     owes     1 if they came because you saved somebody: they want no pay
     hp, fought   how you stood after the last thing you did, and whether that was in a fight
   s.owing = a person of a town who offers to come: { town, id, until }
   s.lost  = [{ town, id, name, area, i, day, told }]: those who died on the road with you. They have a stone where it was
   In a home's record (home.js): folk [{ town, id, name, role, seed, climate, call, day }]: who lives there. Their own town is
   without them. They earn nothing while you stand there: what they have done is worked out from the days you were away. */
import { C, W, byId, clock, on, say, srand } from './core.js';
import { allTowns, areaRec, inOverworld, outdoorRec, townById, townInRegion } from './areas.js';
import {
  OFFERS,
  ON_PART,
  ON_WAY,
  TALKS,
  TALK_USES,
  callOf,
  callingFor,
  companyFill,
  companyJoin,
  companyOff,
  mateHere,
  mateOf,
  partWith,
} from './company.js';
import { ABSENT, ACTIONS, NOTES, TALK_MORE } from './hooks.js';
import {
  BUILT,
  COMING,
  FAR,
  MORE,
  PAGES,
  USES,
  cap,
  homeHas,
  homeHere,
  homeOf,
  homeWants,
  listed,
  livesIn,
  openTo,
  placesOf,
} from './home.js';
import { homeUnseen } from './homeparts.js';
import { makeItem } from './items.js';
import { atFire, here } from './map.js';
import { feel, hashOf, levelOf, peopleOf, personById } from './residents.js';
import { SOURCES } from './stats.js';
import { advance } from './systems.js';

const X = () => C.company;
const inn = (s) => areaRec(s).kind === 'town' || areaRec(s).kind === 'house';

/* ---------- what they think ---------- */
// They have seen you do something: one line, and it counts, once a day for each kind of thing.
function thinks(s, deed) {
  const c = mateHere(s),
    T = X().thinks;
  if (!c || s.over) return;
  const own = (callOf(c).thinks || {})[deed],
    q = own || T.deeds[deed],
    day = clock(s).day;
  if (!q || (c.day = c.day || {})[deed] === day) return;
  c.day[deed] = day;
  const was = c.like || 0;
  c.like = Math.max(-9, Math.min(9, was + q.n));
  c.last = s.time;
  say(s, companyFill(s, c, q.text), q.n > 0 ? 'good' : '');
  if (was > T.warn && c.like <= T.warn && c.like > T.leave) say(s, companyFill(s, c, T.warned), 'bad');
}
on('killed', (s, d) => thinks(s, d.c && d.c.game ? 'game' : 'kill'));
on('metEnd', (s, d) => ['tamed', 'fed', 'tended', 'rest', 'paid'].includes(d.how) && thinks(s, 'spared'));
on('took', (s, d) => d.t && d.t.own && thinks(s, 'theft'));
on('caught', (s) => thinks(s, 'theft'));
on('signs', (s) => thinks(s, 'signs'));
const RESCUES = ['shaft', 'child', 'mired'];
on('momentEnd', (s, d) => {
  if (RESCUES.includes(d.id)) thinks(s, d.over === 'saved' ? 'saved' : d.over === 'left' ? 'left' : '');
  if (d.id === 'asked' && d.over === 'no') thinks(s, 'left');
  if (RESCUES.includes(d.id) && d.over === 'saved') offer(s);
});
// what they have come to think of you goes home with them
ON_PART.push((s, c, p) => p && c.like && feel(s, p, Math.max(-3, Math.min(3, Math.round(c.like / 2)))));

/* ---------- being hurt ---------- */
SOURCES.push({
  id: 'matehurt',
  fn(s, out) {
    const c = s.company && s.company.length ? mateHere(s) : null;
    if (c && c.hurt) for (const m of X().hurt.mods) out.push(m);
  },
});
// You have just been hit for so much: it may be that they were in the way of it.
function inTheWay(s, c, lost) {
  const U = X().hurt,
    p = s.player;
  if (lost < U.least || srand(s) >= (c.hurt ? U.again : U.chance)) return false;
  p.hp = Math.min(p.hpMax, p.hp + Math.ceil(lost / 2));
  say(s, companyFill(s, c, U.took), 'bad');
  if (c.hurt) return falls(s, c);
  c.hurt = { t: s.time, back: 1 }; // (they keep back for the rest of this fight)
  say(s, companyFill(s, c, U.after), 'bad');
  return true;
}
on('struck', (s, d) => {
  const c = s.company && s.company.length ? mateHere(s) : null;
  if (c && !(c.hurt && c.hurt.back)) inTheWay(s, c, d.dmg);
});
function falls(s, c) {
  (s.lost = s.lost || []).push({ town: c.town, id: c.id, name: c.name, area: s.area, i: here(s), day: clock(s).day });
  s.company = [];
  say(s, companyFill(s, c, X().hurt.dies), 'bad');
  return true;
}
const binding = (s) => s.player.items.find((i) => ['bandage', 'salve'].includes(i.base)) || null;
// How their wound could be seen to here: { hint, mins, pay } or null.
function care(s) {
  const T = X().hurt.see,
    m = s.player.mats || {},
    kit = binding(s);
  if ((m.herbs || 0) >= 1) return { hint: T.herb, mins: 20, pay: () => m.herbs-- };
  if (kit)
    return {
      hint: T.kit.replace('{what}', byId(C.bases, kit.base).name.toLowerCase()),
      mins: 20,
      pay: () => s.player.items.splice(s.player.items.indexOf(kit), 1),
    };
  return atFire(s) || inn(s) ? { hint: T.none, mins: 240, pay() {} } : null;
}
TALKS.push((s, c, opt) => {
  const q = c.hurt && !c.hurt.bound && care(s);
  if (q) opt.push({ id: 'bind', label: X().hurt.see.label, go: 'Do', note: q.hint });
});
TALK_USES.bind = (s, c, tell) => {
  const q = c.hurt && !c.hurt.bound && care(s);
  if (!q) return false;
  q.pay();
  advance(s, q.mins, 'rest');
  if (s.over) return true;
  c.hurt.bound = s.time;
  c.like = Math.min(9, (c.like || 0) + 1);
  tell(companyFill(s, c, X().hurt.seen));
  return true;
};
const isIll = (w) => !!C.ills.list[w.id];
ON_WAY.push((s, c, d) => {
  if (!c.hurt) return false;
  delete c.hurt.back;
  const U = X().hurt,
    h = c.hurt;
  if (h.bound !== undefined) {
    if (s.time < h.bound + U.heals * 60) return false;
    delete c.hurt;
    say(s, companyFill(s, c, U.well), 'good');
    return true;
  }
  if (s.time > h.t + U.goes.hours * 60) {
    c.like = (c.like || 0) - 2;
    say(s, companyFill(s, c, U.goes.text), 'bad');
    return partWith(s, X().says.bye);
  }
  if (!h.worse && s.time > h.t + U.worse.hours * 60) {
    h.worse = 1;
    say(s, companyFill(s, c, U.worse.text), 'bad');
    return true;
  }
  return false;
});
// who knows about wounds sees to yours, once for each day it is there to be seen
ON_WAY.push((s, c, d) => {
  const w = (s.player.wounds || []).find((q) => !isIll(q));
  if (callOf(c).skill !== 'mend' || !w || c.hurt || !mateHere(s) || !['rest', 'sleep'].includes(d.id)) return false;
  if ((c.day = c.day || {}).yours === clock(s).day) return false;
  c.day.yours = clock(s).day;
  w.until -= (w.until - s.time) / 2;
  s.player.hp = Math.min(s.player.hpMax, s.player.hp + Math.ceil(s.player.hpMax * 0.15));
  say(s, companyFill(s, c, X().hurt.yours), 'good');
  return true;
});

/* ---------- too much, and too far ---------- */
ON_WAY.push((s) => {
  if (s.player.water <= 0) thinks(s, 'dry');
  return false;
});
ON_WAY.push((s, c) => {
  if ((c.like || 0) > X().thinks.leave || !mateHere(s) || s.combat) return false;
  return partWith(s, X().thinks.left);
});
// Whoever came from your own home stays there when the days are up.
ON_WAY.push((s, c) => !!c.lives && s.time > c.until && livesIn(s, homeHere(s)) && partWith(s, X().lives.back));
on('strayed', (s, d) => {
  const c = mateHere(s),
    A = X().astray;
  if (!c || !inOverworld(s) || callOf(c).skill === 'way' || !['fog', 'storm', 'dark'].includes(d.why)) return;
  if (srand(s) >= A.chance) return;
  c.astray = { until: s.time + 60 * (A.hours[0] + srand(s) * (A.hours[1] - A.hours[0])) };
  say(s, companyFill(s, c, A.gone), 'bad');
});
ON_WAY.unshift((s, c, d) => {
  if (!c.astray) return false;
  const lit = d.id === 'fire' || atFire(s) || inn(s);
  if (!lit && s.time < c.astray.until) return false;
  delete c.astray;
  c.last = s.time;
  say(s, companyFill(s, c, lit && !inn(s) ? X().astray.fire : X().astray.back), 'good');
  return true;
});

/* ---------- somebody who owes you ---------- */
function offer(s) {
  if (companyOff(s) || mateOf(s) || s.over) return;
  const near = townInRegion(s, outdoorRec(s).id),
    towns = (near ? [near] : []).concat(allTowns(s).filter((t) => t !== near));
  for (const t of towns.slice(0, 4)) {
    const id = t.id || 'town',
      l = s.areas[id] ? peopleOf(s, id).filter((p) => callingFor(p) && !ABSENT.some((f) => f(s, p))) : [];
    if (!l.length) continue;
    const p = l[Math.floor(hashOf(s.seed, 'owes', s.time) * l.length) % l.length];
    s.owing = { town: id, id: p.id, until: s.time + X().owes.hours * 60 };
    feel(s, p, 3);
    say(s, owed(s, p, X().owes.text), 'good');
    return;
  }
}
const owed = (s, p, t) => companyFill(s, { town: p.town, name: p.name }, t, { role: p.role });
const owingNow = (s) => {
  const o = s.owing;
  if (!o || companyOff(s) || mateOf(s) || s.time > o.until || !inOverworld(s) || s.player.aloft) return null;
  const p = personById(s, o.town, o.id);
  return p && !ABSENT.some((f) => f(s, p)) ? p : null;
};
OFFERS.push({
  info(s) {
    const p = owingNow(s),
      O = X().owes;
    if (!p) return null;
    return {
      title: owed(s, p, O.title),
      note: 'They ' + callingFor(p).does + '.',
      text: ['"Three days," they say. "I will drink half of what you drink, and I will not talk before noon."'],
      options: [
        { id: 'owes', label: owed(s, p, O.label), go: O.go },
        { id: 'free', label: O.no.label, go: O.no.go },
      ],
      person: 1,
    };
  },
  use(s, id) {
    const p = owingNow(s);
    delete s.owing;
    if (!p) return false;
    if (id === 'free') {
      feel(s, p, 3);
      say(s, owed(s, p, X().owes.no.done), 'good');
      return true;
    }
    companyJoin(s, p, { owes: 1, like: 3 });
    say(s, p.name + ': ' + callingFor(p).first);
    return true;
  },
});
ACTIONS.push((s, st, a) => {
  const p = s.owing && !s.combat && !s.moment && owingNow(s);
  if (p) a.push({ id: 'townAsk', section: 'company', label: owed(s, p, X().owes.label), hint: X().owes.hint });
});

/* ---------- those who live with you ---------- */
const folkOf = (h) => (h && h.folk) || [];
ABSENT.push(
  (s, p) =>
    !companyOff(s) &&
    ((s.lost || []).some((q) => q.town === p.town && q.id === p.id) ||
      placesOf(s).some((h) => folkOf(h).some((q) => q.town === p.town && q.id === p.id))),
);
TALKS.push((s, c, opt) => {
  const h = homeHere(s);
  if (!livesIn(s, h) || !homeHas(h, 'bed') || folkOf(h).length >= X().lives.most) return;
  opt.push({ id: 'settle', label: X().lives.ask.label, go: X().lives.ask.go });
});
TALK_USES.settle = (s, c, tell) => {
  const h = homeHere(s),
    L = X().lives,
    p = personById(s, c.town, c.id);
  if (!livesIn(s, h) || !homeHas(h, 'bed') || folkOf(h).length >= L.most) return false;
  if ((c.like || 0) < L.like && !(p && levelOf(s, p) >= 5)) return tell(L.ask.no), false;
  s.company = [];
  (h.folk = h.folk || []).push({ town: c.town, id: c.id, name: c.name, role: c.role, seed: c.seed, climate: c.climate, call: c.call, day: clock(s).day }); // prettier-ignore
  if (p) feel(s, p, 3);
  say(s, companyFill(s, c, L.yes), 'good');
  return true;
};
MORE.push((s, h, opt) => {
  if (companyOff(s) || !folkOf(h).length) return;
  opt.push({
    id: 'page',
    arg: 'folk',
    label: X().lives.page,
    go: 'See',
    note: X().lives.note.replace('{names}', listed(folkOf(h).map((q) => q.name), ' and ')), // prettier-ignore
  });
});
PAGES.folk = (s, h) => {
  const L = X().lives,
    l = companyOff(s) ? [] : folkOf(h);
  if (!l.length) return null;
  return {
    title: L.title,
    note: cap(h.name),
    text: l.map((q) => companyFill(s, q, L.since, { role: q.role, day: q.day, does: L.does[callOf(q).skill] })),
    options: (mateOf(s) ? [] : l.map((q) => ({ id: 'along', arg: q.id, label: companyFill(s, q, L.along.label), go: L.along.go })))
      .concat({ id: 'page', arg: 'main', label: 'That will do', go: 'Back' }), // prettier-ignore
    person: 1,
  };
};
USES.along = (s, id, h) => {
  const q = folkOf(h).find((k) => k.id === id);
  if (!q || mateOf(s) || companyOff(s)) return false;
  h.folk = h.folk.filter((k) => k !== q);
  companyJoin(s, q, { owes: 1, like: X().lives.like, lives: h.id });
  say(s, companyFill(s, q, X().lives.along.yes), 'good');
  return true;
};
// What each has done while you were away, in a line.
const DONE = {
  way(s, h, q, B) {
    s.player.items.push(makeItem(s, C.home.base.id, null, null, true));
    return B.text;
  },
  stone(s, h, q, B) {
    // one thing toward whatever could be added next, from what lies about: wood or stone, never what must be brought
    const step = openTo(s, h).find((k) => homeWants(s, h, k).left.some((n) => n.any.some((a) => a.fuel))),
      n = step && homeWants(s, h, step).left.find((k) => k.any.some((a) => a.fuel));
    if (!n) return B.none;
    ((h.laid = h.laid || {})[step.id] = h.laid[step.id] || {})[n.id] = 'wood';
    return B.text.replace('{what}', n.what + ', for ' + step.name.toLowerCase());
  },
  beasts(s, h, q, B, days) {
    const n = Math.min(B.most, Math.floor(days / B.days)),
      m = homeHas(h, 'store') && h.store ? h.store.mats : (s.player.mats = s.player.mats || {});
    m.hide = (m.hide || 0) + n;
    return B.text.replace('{n}', ['no', 'one', 'two', 'three'][n]).replace('one good hides', 'one good hide');
  },
  water(s, h, q, B) {
    const u = homeUnseen(s, ['spring']);
    if (!u) return B.none;
    u.st.seen = true;
    u.st.known = true;
    u.m.seen[u.i] = 1;
    return B.text.replace('{dir}', u.dir);
  },
  mend(s, h, q, B) {
    s.player.items.push(makeItem(s, 'salve', null, null, true));
    return B.text;
  },
  song: (s, h, q, B) => B.text, // (and the lamp is seen from further off: FAR)
};
COMING.push((s, h, days, out) => {
  const l = companyOff(s) || !livesIn(s, h) ? [] : folkOf(h);
  if (!l.length) return;
  if (h.owner !== (s.travellers || 1)) return void out.push(companyFill(s, l[0], X().lives.heir));
  // one of them has something to show for it, by turns; nothing for a walk round the house
  const q = l[(h.trips || 0) % l.length],
    k = callOf(q).skill,
    B = X().lives.by[k];
  if (days >= B.days) out.push(companyFill(s, q, DONE[k](s, h, q, B, days)));
});
FAR.push((s, h) => (!companyOff(s) && folkOf(h).some((q) => q.call === 'song') ? 5 : 0));
// They come over when you move, once there is a roof to come to.
BUILT.push((s, h, step) => {
  if (step.id !== 'roof' || companyOff(s)) return;
  for (const o of placesOf(s))
    if (o !== h)
      for (const q of folkOf(o).splice(0)) {
        (h.folk = h.folk || []).push(q);
        say(s, companyFill(s, q, X().lives.moves), 'good');
      }
});
// One who walks with you from your own home goes back to it, not to the town they came from.
ON_PART.push((s, c) => {
  const h = c.lives && (placesOf(s).find((q) => q.id === c.lives) || homeOf(s));
  if (!h || (c.like || 0) < 0) return;
  (h.folk = h.folk || []).push({ town: c.town, id: c.id, name: c.name, role: c.role, seed: c.seed, climate: c.climate, call: c.call, day: clock(s).day }); // prettier-ignore
});

/* ---------- those who died ---------- */
const kinLost = (s, p) => (s.lost || []).find((q) => !q.told && q.town === p.town && (personById(s, q.town, q.id) || {}).home === p.home); // prettier-ignore
TALK_MORE.push({
  options(s, p) {
    const q = !companyOff(s) && p.age !== 'child' && kinLost(s, p);
    return q ? [{ id: 'tellLost', label: X().lost.tell.label.replace('{name}', q.name), go: X().lost.tell.go, note: X().lost.tell.note }] : []; // prettier-ignore
  },
  use(s, p, id) {
    const q = id === 'tellLost' && kinLost(s, p);
    if (!q) return null;
    q.told = clock(s).day;
    for (const k of p.kin) feel(s, k, 2);
    return X().lost.told;
  },
});
on('did', (s, d) => {
  if (d.id !== 'move' || !s.lost || !s.lost.length || s.over || companyOff(s)) return;
  const q = s.lost.find((k) => k.area === s.area && k.i === here(s));
  if (q) say(s, companyFill(s, q, X().lost.stone));
});
NOTES.push((s) =>
  companyOff(s)
    ? []
    : (s.lost || []).map((q) => ({
        label: 'Lost',
        text: companyFill(s, q, X().lost.note, { day: q.day }) + (q.told ? '' : X().lost.untold),
      })),
);

export { folkOf };
