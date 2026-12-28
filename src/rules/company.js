/* Company on the road (commission 13): one of a town's own people comes with you for some days. Content:
   content/company.js. Switch: `company`.

   They have no place of their own in the rules: they are wherever you are out of doors and in towns, so they are never
   lost, stuck, or in your way (where they are seen to walk is view/company.js). Below ground, above the land and in other
   worlds they do not come: they wait where you went in, and are there when you come out. They are not commanded, carry
   nothing and do not fight. While they are away their own town is without them.

   Here: asking them, the road, and talk. What they think of you, being hurt, lost and found, those who owe you something
   and those who come to live at your home are in companions.js, which hangs itself on the lists below.

   Kept in s.company = [one, or none]:
     town, id, name, role, seed, climate   who they are (residents.js)       call   which calling of the content
     since, until    when they set out, and how long they mean to stay       wish, seen   the kind of place, and if they saw it
     said    what they have said already ({ occasion: day })                  last   when they last spoke
     lands   regions they have seen                     told    beasts they have pointed out                                     waits  1 while you are where they do not go
     stop    'area:tile' where you last stopped: there is time to talk there
     like, day, hurt, astray, owes   (companions.js) */
import { C, TERR, W, byId, clock, idx, on, say } from './core.js';
import { HOME, areaRec, inOverworld, inTown, townById } from './areas.js';
import { feel, hashOf, levelOf, personById } from './residents.js';
import { ABSENT, ACTIONS, GUIDES, NOTES, SWITCHES, TALK_MORE } from './hooks.js';
import { dirTo, here, inShelter } from './map.js';
import { canSettle, homeHere, homeOf, homeSenses } from './home.js';
import { livesWild, living, whereBeast } from './beasts.js';
import { climate } from './perils.js';
import { gainXp } from './progress.js';
import { newSigns, tellSigns } from './script.js';
import { SOURCES } from './stats.js';
import { rumour } from './townlife.js';
import { spOf } from './combat.js';

SWITCHES.push(['company', 'Company on the road']);
const X = () => C.company;
const off = (s) => !!(s.off && s.off.company);
const mateOf = (s) => (!off(s) && s.company && s.company[0]) || null;
const callOf = (c) => byId(X().callings, c.call);
// Do they come where you are now?
const goes = (s) => !(mateOf(s) || {}).astray && dry(s);
const dry = (s) => !s.realm && !s.player.aloft && ['region', 'town', 'house'].includes(areaRec(s).kind);
const mateHere = (s) => {
  const c = mateOf(s);
  return c && goes(s) ? c : null;
};
const ON_WAY = [], // (s, c, d) => true: something has happened, and is enough for one step. Before anything else is said
  TALKS = [], // (s, c, options): more to say to them     TALK_USES: { id: (s, c, tell) => done }
  TALK_USES = {},
  OFFERS = [], // { info(s), use(s, id) } while nobody is with you, but somebody would be
  ON_PART = []; // (s, c, person): they are going home
const fill = (s, c, t, more) => {
  const town = townById(s, c.town) || s.town,
    own = c.lives && homeOf(s), // (one who lives with you goes back there)
    q = Object.assign({ name: c.name, town: own ? own.name : town.name, days: X().days, wish: X().wish[c.wish] }, more);
  return t.replace(/\{(\w+)\}/g, (m, k) => (q[k] === undefined ? m : q[k]));
};
const pickOne = (list, ...h) => (Array.isArray(list) ? list[Math.floor(hashOf(...h) * list.length) % list.length] : list);
const cap = (t) => t.replace(/^./, (x) => x.toUpperCase());
// Something said on the way: only now and then, and each thing at most once a day (`once`: at most once).
function remark(s, c, what, text, now) {
  const d = clock(s).day;
  if (!now && s.time - (c.last || -1e9) < X().quiet) return false;
  if (c.said[what] === d) return false;
  c.said[what] = d;
  c.last = s.time;
  say(s, fill(s, c, text.startsWith('"') ? '{name}: ' + text : text));
  return true;
}
const says = (s, c, what, now) => remark(s, c, what, pickOne(X().says[what], c.seed, what, clock(s).day), now);

/* ---------- asking them ---------- */
const callingFor = (p) =>
  p.keeper || p.age !== 'grown' || !p.job ? null : X().callings.find((q) => q.jobs.includes(p.job.id)) || null;
const wageFor = (lv) => X().wage[Math.max(2, Math.min(5, lv))] * X().days;
const wishFor = (s, p, q) => pickOne(q.wishes, p.seed, 'wish');
let ASKED = null; // whom you have just asked (only while their window is open)
TALK_MORE.push({
  options(s, p, lv) {
    const q = off(s) ? null : callingFor(p);
    if (!q || lv < 2) return [];
    const pay = wageFor(lv);
    if (ASKED === p.town + '|' + p.id && !mateOf(s))
      return [
        {
          id: 'company',
          arg: 'go',
          label: X().ask.go,
          go: 'Go',
          price: pay || undefined,
          note: X().ask.note.replace('{does}', q.does),
        },
      ];
    return [{ id: 'company', arg: 'ask', label: X().ask.label, go: 'Ask', note: 'They ' + q.does + '.' }];
  },
  use(s, p, id, arg, lv) {
    const q = callingFor(p);
    if (id !== 'company' || !q || off(s)) return null;
    if (mateOf(s)) return X().ask.busy;
    const pay = wageFor(lv),
      wish = wishFor(s, p, q);
    if (arg === 'ask') {
      ASKED = p.town + '|' + p.id;
      const A = X().ask;
      return A.terms
        .replace('{days}', ['No', 'One', 'Two', 'Three', 'Four', 'Five'][X().days])
        .replace('{pay}', pay ? A.paid.replace('{pay}', pay) : A.free)
        .replace('{wish}', X().wish[wish]);
    }
    if (s.player.coin < pay) return X().ask.poor;
    ASKED = null;
    s.player.coin -= pay;
    join(s, p);
    say(s, X().ask.off, 'good');
    say(s, p.name + ': ' + q.first);
    return X().ask.off;
  },
});
// Somebody sets out with you: p is one of a town's people, or somebody who lives with you (companions.js).
function join(s, p, more) {
  const q = p.call ? byId(X().callings, p.call) : callingFor(p);
  s.company = [
    Object.assign(
      {
        town: p.town,
        id: p.id,
        name: p.name,
        role: p.role,
        seed: p.seed,
        climate: p.climate || climate(s),
        call: q.id,
        since: s.time,
        until: s.time + X().days * 1440,
        wish: wishFor(s, p, q),
        said: {},
        told: [],
        lands: [(townById(s, p.town) || s.town).area || HOME],
        last: s.time,
      },
      more,
    ),
  ];
}
ABSENT.push((s, p) => {
  const c = mateOf(s);
  return !!c && c.town === p.town && c.id === p.id;
});
function partWith(s, words, warmth) {
  const c = mateOf(s);
  if (!c) return false;
  s.company = [];
  const p = personById(s, c.town, c.id);
  for (const f of ON_PART) f(s, c, p);
  if (p && warmth) feel(s, p, warmth);
  say(s, fill(s, c, words));
  return true;
}

/* ---------- on the way ---------- */
SOURCES.push({
  id: 'mate',
  fn(s, out) {
    const c = s.company && s.company.length ? mateHere(s) : null;
    if (!c) return;
    for (const m of X().more) out.push(m);
    if (!c.hurt) for (const m of callOf(c).mods) out.push(m);
  },
});
GUIDES.push((s) => {
  const c = s.company && s.company.length ? mateHere(s) : null;
  return c && !c.hurt && callOf(c).skill === 'way' ? 'friend' : null;
});
const SKILL = {
  way() {},
  mend() {}, // (what they do is in their mods, and in companions.js)
  // a night out of doors, or a bad one, goes by better
  song(s, c, d) {
    if (d.id !== 'sleep' || homeHere(s) || !inOverworld(s)) return;
    s.player.stamina = Math.min(100, s.player.stamina + 15);
    s.player.warmth = Math.min(100, s.player.warmth + 15);
    says(s, c, 'song', true);
  },
  // signs cut on the stones of this region that you do not know yet, one for each ruin you go through together
  stone(s, c, d) {
    if (d.id !== 'search' || d.site !== 'ruin') return;
    const left = newSigns(s, s.area);
    if (!left.length) return;
    say(s, fill(s, c, X().says.signs));
    tellSigns(s, [left[Math.floor(hashOf(c.seed, s.time) * left.length) % left.length]], c.name + ' shows you');
  },
  beasts(s, c, d) {
    if (d.id !== 'move' || !inOverworld(s)) return;
    const p = s.player,
      away = (b) => Math.max(Math.abs(b.x - p.x), Math.abs(b.y - p.y)),
      b = living(s)
        .filter((q) => !q.game && !q.friend && !c.told.includes(q.id) && livesWild(s, q) && away(q) <= 6 && away(q) >= 2)
        .sort((x, y) => away(x) - away(y))[0];
    if (!b) return;
    const D = X().says.doing,
      doing = whereBeast(s, s.area, b, s.time).doing;
    if (
      remark(
        s,
        c,
        'beast' + b.id,
        fill(s, c, X().says.beast, { what: cap(spOf(s, b).name), dir: dirTo(s, b.x, b.y), doing: D[doing] || D[''] }),
      )
    )
      c.told = c.told.concat(b.id).slice(-20);
  },
  water(s, c, d) {
    if (d.id !== 'move' || !inOverworld(s)) return;
    const p = s.player;
    for (let y = p.y - 1; y <= p.y + 1; y++)
      for (let x = p.x - 1; x <= p.x + 1; x++) {
        const st = x >= 0 && x < W && y >= 0 && s.sites[idx(x, y)];
        if (!st || st.kind !== 'spring' || st.known) continue;
        st.known = true;
        st.seen = true;
        c.last = s.time;
        say(s, fill(s, c, st.foul ? X().says.foul : X().says.sweet), 'good');
      }
  },
};
const minds = (s, what) =>
  what === 'night'
    ? !clock(s).isDay && inOverworld(s)
    : what === 'town'
      ? areaRec(s).kind === 'town' && s.area !== mateOf(s).town
      : inOverworld(s) && TERR[s.terrain[here(s)]] === what;
on('did', (s, d) => {
  if (!s.company || !s.company.length || !s.char || !s.player || off(s)) return;
  const c = mateOf(s);
  if (d.id === 'nextTraveller') return void partWith(s, X().says.told);
  if (s.over || s.combat || s.moment) return;
  for (const f of ON_WAY) if (f(s, c, d) || !mateOf(s)) return;
  if (['rest', 'sleep', 'survey', 'makeCamp'].includes(d.id)) c.stop = s.area + ':' + here(s);
  if (c.astray) return;
  if (!goes(s)) {
    if (!c.waits) {
      c.waits = 1;
      say(s, c.name + ': ' + X().says.down);
    }
    return;
  }
  if (c.waits) {
    delete c.waits;
    c.last = s.time;
    say(s, c.name + ': ' + X().says.up);
    return;
  }
  const q = callOf(c),
    p = s.player,
    st = s.sites[here(s)];
  // what they came to see
  if (
    !c.seen &&
    inOverworld(s) &&
    ((st && st.kind === c.wish) || (c.wish === 'den' && s.creatures.some((b) => b.lair && b.y * W + b.x === here(s))))
  ) {
    c.seen = 1;
    c.until += 1440;
    c.last = s.time;
    say(s, c.name + ': ' + X().says.wish, 'good');
    const who = personById(s, c.town, c.id);
    if (who) feel(s, who, 3);
    gainXp(s, 15);
    return;
  }
  if (!c.hurt) SKILL[q.skill](s, c, d);
  // time to go home: at a good place for it, or when it has been long enough
  const own = areaRec(s).kind === 'town' && s.area === c.town;
  if (s.time > c.until && (own || inTown(s) || s.time > c.until + 1440)) return void partWith(s, X().says.bye, 2);
  if (s.time > c.until - 480 && remarkOnce(s, c, 'soon')) return;
  if (d.id !== 'move' && d.id !== 'sleep') return;
  if (homeHere(s)) return void (remarkOnce(s, c, 'home') || 0);
  if (inOverworld(s) && !c.lands.includes(s.area)) {
    c.lands.push(s.area);
    if (says(s, c, 'land')) return;
  }
  if (minds(s, q.minds) && remark(s, c, 'mind', q.mind)) return void (c.until -= 360); // it tells on them, once a day
  if (p.hp < p.hpMax * 0.35) return void says(s, c, 'hurt');
  if (p.water < 1.5) return void says(s, c, 'thirst');
  if (s.weather.storm && inOverworld(s) && !inShelter(s)) return void says(s, c, 'storm');
  if (p.stamina < 25) return void says(s, c, 'tired');
  if (!clock(s).isDay && inOverworld(s)) return void says(s, c, 'night');
});
function remarkOnce(s, c, what) {
  if (c.said[what]) return false;
  return says(s, c, what, true);
}

/* ---------- talking to them ---------- */
let SAID = null; // the last answer, shown in their window (only while it is open)
const placeWords = (s) => {
  const f = homeSenses(s),
    S = C.home.sense,
    of = (o) => Object.keys(o).find((k) => f[k]),
    g = of(S.good),
    b = of(S.bad);
  return [g && S.good[g], b && S.bad[b]].filter(Boolean);
};
function companyInfo(s) {
  const c = mateHere(s);
  if (!c) {
    const o = !mateOf(s) && OFFERS.find((q) => q.info(s));
    return o ? o.info(s) : null;
  }
  const T = X().talk,
    days = Math.max(0, Math.ceil((c.until - s.time) / 1440)),
    d = clock(s).day,
    opt = [];
  for (const f of TALKS) f(s, c, opt);
  if (inOverworld(s)) opt.push({ id: 'place', label: T.place, go: 'Ask' });
  if (c.said.news !== d) opt.push({ id: 'news', label: T.news, go: 'Ask' });
  if (c.until - s.time < X().days * 1440) {
    const p = personById(s, c.town, c.id),
      pay = c.owes ? 0 : wageFor(p ? levelOf(s, p) : 3);
    opt.push({ id: 'stay', label: T.stay, go: 'Ask', price: pay || undefined, note: fill(s, c, T.stayNote) });
  }
  opt.push({ id: 'part', label: T.part, go: 'Part', note: fill(s, c, T.partNote) });
  return {
    title: c.name + ', ' + c.role,
    note: 'They ' + callOf(c).does + '.',
    text:
      SAID && SAID.t === s.time
        ? SAID.w
        : [
            stateOf(s, c) +
              fill(s, c, days > 1 ? T.left[1] : T.left[0], { n: days }) +
              ' ' +
              fill(s, c, c.seen ? T.seen : T.wants),
          ],
    options: opt,
    person: 1,
  };
}
function companyUse(s, id) {
  const c = mateHere(s);
  if (s.over) return false;
  if (!c) {
    const o = !mateOf(s) && OFFERS.find((q) => q.info(s));
    return o ? o.use(s, id) : false;
  }
  const T = X().talk,
    d = clock(s).day,
    tell = (...w) => (SAID = { t: s.time, w });
  if (TALK_USES[id]) return TALK_USES[id](s, c, tell);
  if (id === 'place') {
    const w = placeWords(s);
    tell('"' + (w.join(' ') || 'It is a place.') + '"', ...(canSettle(s) && w.length ? [X().says.hearth] : []));
    return true;
  }
  if (id === 'news') {
    if (c.said.news === d) return false;
    c.said.news = d;
    tell(rumour(s));
    return true;
  }
  if (id === 'stay') {
    const p = personById(s, c.town, c.id),
      pay = c.owes ? 0 : wageFor(p ? levelOf(s, p) : 3);
    if (s.player.coin < pay) return tell(X().ask.poor), false;
    s.player.coin -= pay;
    c.until = Math.max(s.time, c.until) + X().days * 1440;
    delete c.said.soon;
    tell(fill(s, c, T.stays));
    return true;
  }
  if (id === 'part') return partWith(s, X().says.sent, 1);
  return false;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.moment || !s.company || !s.company.length || !s.char) return;
  const c = mateHere(s);
  if (c && (c.stop === s.area + ':' + here(s) || homeHere(s) || areaRec(s).kind === 'house'))
    a.push({ id: 'townAsk', section: 'company', label: fill(s, c, X().talk.label), hint: c.role });
});
// Anything that is the matter with them, in words.
const stateOf = (s, c) =>
  (c.astray ? X().astray.note + ' ' : '') + (c.hurt ? (c.hurt.bound ? X().hurt.bound : X().hurt.note) + ' ' : '');
NOTES.push((s) => {
  const c = s.company && s.company.length ? mateOf(s) : null;
  if (!c) return [];
  const T = X().talk,
    days = Math.max(1, Math.ceil((c.until - s.time) / 1440));
  return [
    {
      label: 'With you',
      text:
        c.name + ', ' + c.role + '. They ' + callOf(c).does + '. ' + (c.waits ? fill(s, c, T.waits) + ' ' : '') + stateOf(s, c) + fill(s, c, days > 1 ? T.left[1] : T.left[0], { n: days }) + ' ' + fill(s, c, c.seen ? T.seen : T.wants), // prettier-ignore
    },
  ];
});

export {
  OFFERS,
  ON_PART,
  ON_WAY,
  TALKS,
  TALK_USES,
  callOf,
  callingFor,
  companyInfo,
  companyUse,
  fill as companyFill,
  join as companyJoin,
  mateHere,
  mateOf,
  off as companyOff,
  partWith,
};
