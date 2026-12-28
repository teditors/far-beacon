/* The mule, what it pulls, and the beast that lives in your stable (commission 13). Content: content/mule.js. Switch: `company`.

   The mule is still the thing it always was in the pack (townlife.js: carry 10 more), so it is bought, sold and left behind as
   before, and an old save's mule is this one. What is new is that it is somebody. Like company it has no place in the rules:
   it is behind you out of doors and in towns, and waits where you go in. It drinks wherever there is water, by itself.

   s.mule = { it: the item, name, drank: when, last: when it was last spoken of, day: the day its mood was told, said: { what: day },
     fresh: until when it is rested, waits: 1 }        s.pet = { until, told: [beasts] }: who has come out with you for the day
   In a home's record: pet { sp, name, day }: who lives in the stable. */
import { C, W, byId, clock, on, say } from './core.js';
import { areaRec, inOverworld, inTown } from './areas.js';
import { blindBy } from './astray.js';
import { cheb, howMany, kindFor, livesWild, living, lying } from './beasts.js';
import { spOf } from './combat.js';
import { hazardsNear, knowGround } from './hazards.js';
import { ACTIONS, NOTES, SERVICES } from './hooks.js';
import { ASKS, COMING, MORE, cap, homeHas, homeHere, homeOf, listed, livesIn } from './home.js';
import { makeItem } from './items.js';
import { dirTo, groundHere, siteHere } from './map.js';
import { climate } from './perils.js';
import { hashOf } from './residents.js';
import { SOURCES } from './stats.js';
import { friendOf } from './wildlife.js';

const X = () => C.mule;
const off = (s) => !!(s.off && s.off.company);
for (const q of X().rides) {
  C.bases.push({ id: q.id, name: q.name, wt: 0, w: 0, plain: true, mods: [], about: q.text });
  C.value[q.id] = q.price || 20;
  C.crafting.recipes.push({ id: q.id, name: q.name, bench: true, lands: q.lands, needs: q.needs, mins: q.mins, makes: q.id, text: q.text }); // prettier-ignore
}
const item = (s) => s.player && s.player.items.find((i) => i.base === 'mule');
const outside = (s) => !s.realm && !s.player.aloft && ['region', 'town'].includes(areaRec(s).kind);
// Your mule, if you have one: { name, ... }, whether it is by you or waits outside (`waits`).
const muleOf = (s) => (!off(s) && s.mule && item(s) ? s.mule : null);
const dryFor = (s, m) => (s.time - m.drank) / 60;
const fill = (m, t, more) => {
  const q = Object.assign({ name: m ? m.name : 'the mule' }, more);
  return t.replace(/\{(\w+)\}/g, (a, k) => (q[k] === undefined ? a : q[k]));
};
// Its mood today: it follows from the mule and the day.
function moodOf(s, m) {
  const l = X().moods;
  let r = hashOf(s.seed, m.name, clock(s).day, 'mood') * l.reduce((a, q) => a + q.w, 0);
  for (const q of l) if ((r -= q.w) < 0) return q;
  return l[0];
}
// What goes with you on wheels or runners: { q (its content), pulls: whether anything pulls it }, or null.
function rideOf(s) {
  const it = !off(s) && s.player.items.find((i) => X().rides.some((q) => q.id === i.base)),
    q = it && byId(X().rides, it.base);
  return q ? { q, pulls: !q.mule || !!item(s) } : null;
}
const GROUNDS = ['plain', 'hill', 'mountain', 'forest', 'river', 'special'];
SOURCES.push({
  id: 'mule',
  fn(s, out) {
    const m = s.mule && muleOf(s),
      r = rideOf(s);
    if (m && outside(s)) {
      for (const k of moodOf(s, m).mods || []) out.push(k);
      if (dryFor(s, m) > X().dry.sulks) for (const k of X().dry.mods) out.push(k);
      if (m.fresh > s.time) for (const k of X().rested.mods) out.push(k);
    }
    if (!r || !r.pulls) return;
    out.push({ stat: 'carryCap', op: 'add', value: r.q.carry }); // (it holds as much while it waits for you)
    if (!inOverworld(s) || s.player.aloft) return;
    const own = (!r.q.lands || r.q.lands.includes(climate(s))) && (!r.q.open || clock(s).isDay);
    for (const g of GROUNDS) {
      const v = (own && r.q.on[g]) || (r.q.else && !(own && r.q.on[g]) ? r.q.else : 1);
      if (v !== 1) out.push({ stat: 'moveTime.' + g, op: 'mul', value: v });
    }
  },
});

/* ---------- on the way ---------- */
// Is there something here for it to drink? (snow will do, and so will rain)
const wet = (s) => {
  const st = siteHere(s),
    g = groundHere(s);
  return (
    inTown(s) ||
    (inOverworld(s) &&
      (!!g.drink ||
        climate(s) === 'cold' ||
        (s.weather.storm && climate(s) !== 'hot' && climate(s) !== 'ashen') ||
        (!!st && (st.kind === 'well' || (st.kind === 'spring' && !st.foul))) ||
        homeHas(homeHere(s), 'well')))
  );
};
// One line about it, at most so often, and each thing once a day.
function tell(s, m, what, text, more, tone) {
  const d = clock(s).day;
  if (m.said[what] === d || (s.time - m.last < 200 && !tone)) return false;
  m.said[what] = d;
  m.last = s.time;
  say(s, fill(m, text, more), tone);
  return true;
}
on('did', (s, d) => {
  if (off(s) || !s.char || !s.player) return;
  if (d.id === 'nextTraveller') return void (delete s.mule, delete s.pet);
  const it = item(s);
  if (!it) return void delete s.mule;
  if (s.over) return;
  if (!s.mule || s.mule.it !== it.id) {
    const n = X().names;
    s.mule = {
      it: it.id,
      name: n[Math.floor(hashOf(s.seed, it.id, 'mule') * n.length) % n.length],
      drank: s.time,
      last: s.time,
      said: {},
    };
    say(s, fill(s.mule, X().met));
    return;
  }
  const m = s.mule;
  if (s.combat || s.moment) return;
  if (!outside(s)) {
    if (!m.waits && !s.player.aloft) say(s, fill(m, X().down));
    m.waits = 1;
    return;
  }
  if (m.waits) {
    delete m.waits;
    m.drank = Math.max(m.drank, s.time - X().dry.asks * 60); // (it has found itself something in the meantime)
    if (!s.player.aloft) say(s, fill(m, X().up));
    return;
  }
  if (wet(s)) {
    const was = dryFor(s, m);
    m.drank = s.time;
    if (was > X().dry.asks) return void say(s, fill(m, X().dry.drinks), 'good');
  }
  if (d.id !== 'move' || !inOverworld(s)) return;
  const F = X().feels,
    dry = dryFor(s, m);
  // bad ground that you cannot see from where you stand
  if (!s.godMode) {
    const g = hazardsNear(s, 1).find(
      (h) =>
        (h.x !== s.player.x || h.y !== s.player.y) && !['flood', 'fire'].includes(h.kind) && knowGround(s, h.y * W + h.x, h.kind),
    );
    if (g) return void say(s, fill(m, F.ground, { dir: dirTo(s, g.x, g.y) }), 'bad');
  }
  if (dry > X().dry.sulks && tell(s, m, 'sulky', X().dry.sulky, null, 'bad')) return;
  if (dry > X().dry.asks && tell(s, m, 'asked', X().dry.asked)) return;
  if (!clock(s).isDay || blindBy(s)) {
    const b = living(s).find(
      (q) =>
        !q.seen &&
        !q.friend &&
        livesWild(s, q) &&
        !kindFor(s, q).tame &&
        !lying(s, q) &&
        cheb(q, s.player) <= F.far &&
        cheb(q, s.player) > 1,
    );
    if (b && tell(s, m, 'about', F.about, { dir: dirTo(s, b.x, b.y) })) return;
  }
  if (s.weather.storm && tell(s, m, 'storm', X().storm)) return;
  const r = rideOf(s);
  if (r && !m.said[r.q.id] && r.pulls && s.time - m.last > 60) {
    m.said[r.q.id] = clock(s).day;
    m.last = s.time;
    return void say(s, r.q.does.replace('{mule}', fill(m, r.q.mule2 || '')));
  }
  const mood = moodOf(s, m);
  if (clock(s).hour >= 9 && hashOf(m.name, Math.floor(s.time / 60)) < 0.25)
    tell(s, m, 'mood', mood.says[clock(s).day % mood.says.length]);
});
// Without a mule, a thing that wants one stays where it is.
on('did', (s, d) => {
  if (d.id !== 'move' || s.over || off(s) || !s.player) return;
  const r = rideOf(s);
  if (r && !r.pulls && s.lone !== clock(s).day) (s.lone = clock(s).day), say(s, X().noMule, 'bad');
});
const thirsty = (s) => {
  const m = !s.over && !s.combat && muleOf(s);
  return m && outside(s) && !wet(s) && dryFor(s, m) > X().dry.asks && s.player.water > X().dry.gives + 0.5 ? m : null;
};
function waterMule(s) {
  const m = thirsty(s);
  if (!m) return false;
  s.player.water -= X().dry.gives;
  m.drank = s.time;
  say(s, fill(m, X().dry.said), 'good');
  return true;
}
ACTIONS.push((s, st, a) => {
  const m = s.mule && thirsty(s);
  if (m) a.push({ id: 'waterMule', label: fill(m, X().dry.button.label), hint: X().dry.button.hint });
});
NOTES.push((s) => {
  const m = muleOf(s),
    r = rideOf(s);
  if (!m && !r) return [];
  const t = m
    ? fill(m, X().note) + (dryFor(s, m) > X().dry.asks ? X().thirsty : '') + (m.fresh > s.time ? X().rested.note : '')
    : '';
  return [{ label: m ? 'Your mule' : r.q.name, text: (t + (r ? ' ' + r.q.name + ': ' + r.q.text : '')).trim() }];
});

/* ---------- a cart, at the stable of a town ---------- */
SERVICES.push({
  options(s, st, opt) {
    const q = X().rides.find((k) => k.price);
    if (st.kind === 'stable' && !off(s) && item(s) && !rideOf(s))
      opt.push({ id: 'ride', arg: q.id, label: 'Buy a ' + q.name.toLowerCase(), price: q.price, note: q.text });
  },
  use(s, id, arg) {
    if (id !== 'ride') return false;
    s.player.items.push(makeItem(s, arg, null, null, true));
    say(s, 'They put ' + (muleOf(s) ? muleOf(s).name : 'your mule') + ' between the shafts, and it looks round at you as if you had been overheard.', 'good'); // prettier-ignore
    return true;
  },
});

/* ---------- the stable at home, and who lives in it ---------- */
ASKS.beast = (s) => !off(s) && (!!item(s) || !!friendOf(s));
const petNow = (s) => {
  const h = homeOf(s);
  return !off(s) && h && h.pet && s.pet && s.pet.until > s.time ? h.pet : null;
};
on('did', (s, d) => {
  if (off(s) || s.over || !s.char || !s.homes || !s.homes.length) return;
  const h = homeOf(s),
    at = homeHere(s),
    S = X().stable;
  if (at && livesIn(s, at) && d.id === 'sleep' && homeHas(at, 'stable')) {
    if (muleOf(s)) s.mule.fresh = s.time + X().rested.hours * 60;
    const f = friendOf(s),
      c = f && cheb(f, s.player) <= 6 ? f : null; // (it goes about a little in the night)
    if (!h.pet && c) {
      const name = spOf(s, c).name;
      h.pet = { sp: c.sp, name, day: clock(s).day };
      // it is no longer one of the wild things of the land
      s.areas[s.area].game = s.areas[s.area].game.filter((q) => q !== c);
      say(s, S.pet.replace('{what}', 'The ' + name), 'good');
    }
    if (h.pet) s.pet = { until: s.time + X().rested.hours * 60, told: [] };
    return;
  }
  const t = petNow(s);
  if (!t || d.id !== 'move' || s.combat || s.moment || !inOverworld(s) || s.player.aloft) return;
  const b = living(s).find((q) => {
    if (s.pet.told.includes(q.id) || q.friend || !livesWild(s, q) || lying(s, q)) return false;
    const K = kindFor(s, q),
      far = cheb(q, s.player);
    return !K.tame && !K.flies && !K.deaf && far > 0 && far <= C.wildlife.friends.hears;
  });
  if (!b) return;
  s.pet.told = s.pet.told.concat(b.id).slice(-20);
  b.seen = true;
  say(
    s,
    S.hears
      .replace('{what}', 'The ' + t.name)
      .replace('{dir}', dirTo(s, b.x, b.y))
      .replace('{n}', howMany(s, b)),
    'bad',
  );
});
COMING.push((s, h, days, out) => {
  if (!off(s) && h.pet && livesIn(s, h) && days >= 1 && h.trips % 3 === 1) out.push(X().stable.petHome.replace('{what}', 'The ' + h.pet.name)); // prettier-ignore
});
MORE.push((s, h, opt, text) => {
  if (off(s) || !homeHas(h, 'stable') || !livesIn(s, h)) return;
  const n = [muleOf(s) && muleOf(s).name, h.pet && 'the ' + h.pet.name].filter(Boolean);
  if (n.length) text.push(cap(X().stable.note.replace('{names}', listed(n, ' and '))));
});

export { muleOf, petNow, rideOf, waterMule };
