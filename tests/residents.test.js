/* The people of the towns (commission 11): followed through whole days in towns of every size and climate. Everybody is
   always somewhere, can be reached, and is in nobody's way; what they do fits the hour; and talk, trust and shut doors
   work. Usage: node tests/residents.test.js [worlds] */
const { Rules: R } = require('./lib');
const C = R.C,
  W = R.W,
  N = +process.argv[2] || 40;
let bad = 0;
const ok = (cond, msg) => {
  if (!cond && ++bad < 25) console.log('  not so: ' + msg);
};
const count = { towns: 0, people: 0, looks: 0, climates: new Set(), sizes: new Set(), knowers: 0 };

for (let i = 0; i < N; i++) {
  const seed = 40 + i * 71,
    s = R.newGame(seed);
  for (const id of Object.keys(s.areas).filter((a) => s.areas[a].kind === 'town')) {
    if (!s.areas[id].map) continue;
    const t = R.townById(s, id),
      map = R.mapOf(s, id),
      people = R.peopleOf(s, id),
      bs = R.buildingsOf(s, id),
      indoors = R.interiorsOn(s, id),
      reach = (T, from) => {
        const seen = new Set([from]),
          q = [from];
        while (q.length) {
          const k = q.pop();
          for (const n of [k - 1, k + 1, k - W, k + W])
            if (n >= 0 && n < W * R.H && !seen.has(n) && T[n] !== R.WALL && Math.abs((n % W) - (k % W)) < 2)
              seen.add(n), q.push(n);
        }
        return seen;
      },
      street = reach(map.terrain, 20 * W + 18),
      doors = new Set(bs.flatMap((b) => [b.door.oy * W + b.door.ox])),
      rooms = {};
    count.towns++;
    count.people += people.length;
    count.sizes.add(t.size);
    count.climates.add(s.areas[t.area || 'overworld'].biome);
    if (people.some((p) => p.signs.length)) count.knowers++;
    ok(people.length >= 5, seed + ' ' + id + ': hardly anyone lives here (' + people.length + ')');
    ok(new Set(people.map((p) => p.name)).size === people.length, seed + ' ' + id + ': two people have one name');
    ok(
      people.some((p) => p.name === t.elder) && people.some((p) => p.name === t.merchant),
      seed + ': the elder or merchant is nobody',
    );
    ok(
      people.some((p) => p.signs.length),
      seed + ' ' + id + ': nobody here knows a sign',
    );
    for (const b of bs) {
      if (!indoors) continue;
      const L = R.houseLayout(s, id, b);
      rooms[b.id] = { L, seen: reach(L.terrain, L.entry.y * W + L.entry.x), ways: new Set(L.open.map((o) => o[0])) };
      // its other floors (commission 17: that every tile of them can be got to is for storeys.test.js to say)
      for (const n in L.floors || {})
        if (+n) {
          const F = L.floors[n],
            all = F.terrain.map((q, k) => (q === R.WALL ? -1 : k)).filter((k) => k >= 0);
          rooms[R.sheetId(b.id, n)] = { L: F, seen: new Set(all), ways: new Set() };
        }
      // nobody is given a place to stand, or a pallet, where furniture is (C15.5)
      const sp = R.spotsOf(L),
        solid = L.things.filter((t) => R.thingKind(t.k).fixed && !['rug', 'icon', 'cobweb', 'tapestry', 'curtain'].includes(t.k)),
        off = (q, t) => [Math.abs(t.x + t.px - q.x - q.px) * 1.3, Math.abs(t.y + t.pz - q.y - q.pz) * 1.3];
      for (const q of sp.pallets)
        for (const t of solid) {
          const [a, c] = off(q, t),
            [w, l] = q.ry ? [c, a] : [a, c];
          ok(w > 0.7 || l > 1.2, seed + ' ' + b.id + ': a pallet on a ' + t.k);
        }
      for (const q of sp.hearth)
        if (q.pose === 'warm')
          for (const t of solid)
            ok(['hearth', 'stove'].includes(t.k) || Math.hypot(...off(q, t)) > 0.4, seed + ' ' + b.id + ': warms at a ' + t.k);
      if (L.empty) ok(!people.some((p) => p.home === b.id), seed + ': somebody lives in an empty house');
    }
    // a day and a night, every ten minutes: day two, so that the night before is a real one too
    const last = {};
    for (let m = 0; m < 1440; m += 10) {
      const time = 1440 + m,
        h = (time / 60 + 6) % 24,
        beds = new Set();
      for (const p of people) {
        const w = R.whereIs(s, p, time),
          who = seed + ' ' + id + ' ' + p.name + ' at ' + h.toFixed(1) + ': ';
        count.looks++;
        ok(w && w.doing, who + 'nowhere');
        if (w.area === id) {
          const k = w.y * W + w.x;
          ok(street.has(k), who + 'cannot be reached in the street');
          ok(!map.sites[k] || w.walking || !['elder', 'inn', 'shop'].includes(map.sites[k].kind), who + 'stands on a place');
          if (!w.walking) ok(!doors.has(k), who + 'stands in a doorway');
        } else if (w.area) {
          const r = rooms[w.area],
            k = w.y * W + w.x;
          ok(r, who + 'in no house');
          if (!r) continue;
          ok(!r.ways.has(k), who + 'stands in a way through');
          // near enough to speak to from somewhere you can stand (rules/residents.js: near)
          let close = false;
          for (let y = w.y - 2; y <= w.y + 2; y++)
            for (let x = w.x - 2; x <= w.x + 2; x++)
              if (r.seen.has(y * W + x) && Math.hypot(w.x + w.px - x, w.y + w.pz - y) <= 2.3) close = true;
          ok(close, who + 'cannot be reached in the house');
          if (w.pose === 'lie' && !w.pallet) {
            const bk = w.area + k + w.px.toFixed(2) + w.pz.toFixed(2);
            ok(!beds.has(bk), who + 'two in one place in bed');
            beds.add(bk);
          }
        }
        if ((h > 1 && h < 4.5) || h === 23.9) ok(!w.awake || w.doing === 'watch', who + 'awake in the dead of night');
        // nobody jumps: from one look to the next no further than they can walk, unless they were behind a door
        const was = last[p.id];
        if (was && was.area === id && w.area === id) ok(Math.abs(was.x - w.x) + Math.abs(was.y - w.y) <= 21, who + 'jumped');
        last[p.id] = w;
      }
      for (const kind of ['healer', 'shop', 'smith', 'temple', 'mapmaker'])
        if (h > 10 && h < 17 && people.some((p) => p.keeper === kind)) {
          const k = people.find((p) => p.keeper === kind);
          ok(!indoors || R.whereIs(s, k, time).area === k.work, seed + ': the ' + kind + ' is not at work at ' + h.toFixed(1));
        }
    }
    // the same whoever asks and whenever
    const p = people[people.length >> 1];
    ok(
      JSON.stringify(R.whereIs(s, p, 5000)) === JSON.stringify(R.whereIs(R.newGame(seed), p, 5000)),
      seed + ': a day is not the same twice',
    );
  }
}

/* ---------- talk, trust, doors ---------- */
{
  const s = R.newGame(11);
  R.setCharacter(s, Object.assign(R.makeChar(Math.random, s), { cls: 'fighter' }));
  R.setGodMode(s, true);
  R.jumpTo(s, 'town:town');
  R.setGodMode(s, false);
  const door = (kind) => {
      const f = Object.keys(s.sites).find((k) => s.sites[k].kind === kind);
      s.player.x = f % W;
      s.player.y = Math.floor(f / W);
    },
    at = (h) => (s.time = 1440 + ((h - 6 + 24) % 24) * 60),
    has = (id, section) =>
      R.actions(s).some((a) => a.id === id && (section === undefined || a.section === section || a.arg === section));
  s.weather = { storm: false, changeAt: 1e9 };
  door('shop');
  at(11);
  ok(has('townAsk', 'shop'), 'the shop is open at eleven');
  at(23);
  ok(!has('townAsk', 'shop') && has('knock', 'shop'), 'the shop is shut at night');
  R.knock(s, 'shop');
  ok(!has('townAsk', 'shop'), 'the merchant does not get up');
  door('inn');
  ok(has('townAsk', 'inn'), 'the inn is open at night');
  door('elder');
  at(2);
  ok(!has('townAsk', 'elder') && has('knock', 'elder'), 'the elder is asleep at two');
  R.knock(s, 'elder');
  ok(has('townAsk', 'elder'), 'the elder gets up when you knock');
  // somebody to talk to: a first meeting, a gift, their signs
  const p = R.peopleOf(s, 'town').find((q) => q.signs.length && q.age === 'grown');
  at(11);
  s.player.fuel = 9;
  const go = () => {
    const w = R.nowAt(s, p);
    if (w.area !== s.area && w.area !== 'town') {
      const b = R.buildingsOf(s, 'town').find((x) => x.id === w.area);
      s.player.x = b.door.ox;
      s.player.y = b.door.oy;
      R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy);
    }
    const v = R.nowAt(s, p);
    s.player.x = v.x;
    s.player.y = v.y;
  };
  for (let h = 7; h < 20 && !R.peopleNear(s).some((e) => e.p.id === p.id); h += 0.5) at(h), R.nowAt(s, p).area && go();
  ok(
    R.actions(s).some((a) => a.section === 'person:' + p.id),
    'somebody near can be talked to',
  );
  R.meet(s, p.id);
  let info = R.talkInfo(s);
  ok(info && info.text.length && info.title.startsWith(p.name), 'they say something');
  ok(info && info.options.some((o) => o.id === 'signs'), 'the notebook can be shown');
  const known = () => Object.keys(R.notebook(s).k).length,
    k0 = known();
  R.talkUse(s, 'signs');
  ok(known() === k0, 'a stranger is told nothing');
  R.talkUse(s, 'give', 'wood');
  ok(R.levelOf(s, p) >= 3, 'a gift makes a friendlier face (' + R.trustOf(s, p) + ')');
  R.talkUse(s, 'signs');
  ok(known() === k0 + 1, 'then they show a sign');
  ok(!R.talkInfo(s).options.some((o) => o.id === 'give'), 'one gift a day');
  const back = R.deserialize(R.serialize(s)).state;
  ok(
    JSON.stringify(back.folk) === JSON.stringify(s.folk) && R.trustOf(back, R.personById(back, 'town', p.id)) === R.trustOf(s, p),
    'they remember you after a save',
  );
  // everything they can say reads well: no holes left in it, and short enough for a phone
  const said = new Set();
  R.setGodMode(s, true);
  R.jumpTo(s, 'town:town');
  R.setGodMode(s, false);
  for (let d = 0; d < 60; d++)
    for (const q of R.peopleOf(s, 'town')) {
      s.time = 1440 * d + ((d * 97) % 900);
      const w = R.nowAt(s, q);
      if (!w.awake || !w.area) continue;
      s.folk = { town: { [q.id]: [(d % 5) * 3 - 1, -1, d, -1, 0, 0] } }; // strangers, and friends
      for (const l of R.sayingsOf(s, q, w)) said.add(l);
    }
  for (const l of said) ok(!/[{}]|undefined|null/.test(l) && l.length < 170, 'badly said: ' + l);
  ok(said.size > 150, 'they have little to say (' + said.size + ')');
  count.said = said.size;
}
/* ---------- theft (rules/crime.js) ---------- */
{
  const fresh = (seed) => {
      const s = R.newGame(seed);
      R.setCharacter(s, Object.assign(R.makeChar(Math.random, s), { cls: 'fighter' }));
      s.weather = { storm: false, changeAt: 1e9 };
      s.player.stamina = 100;
      return s;
    },
    enter = (s, b) => {
      R.setGodMode(s, true);
      R.jumpTo(s, 'town:town');
      R.setGodMode(s, false);
      s.player.x = b.door.ox;
      s.player.y = b.door.oy;
      R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy);
    },
    seenBy = { looking: 0, window: 0, asleep: 0, nobody: 0 };
  let took = null,
    caught = 0;
  // every owned thing of three towns at four hours: the button says how it stands, and what happens agrees
  for (const seed of [11, 30, 40])
    for (const h of [3, 10.5, 15, 19.5]) {
      const base = fresh(seed);
      for (const b of R.buildingsOf(base, 'town').slice(0, 7)) {
        const s = fresh(seed);
        s.time = 1440 + ((h - 6 + 24) % 24) * 60;
        enter(s, b);
        if (!R.livedIn(s, s.area)) continue;
        for (const t of R.thingsIn(s, s.area)
          .filter((x) => x.own && !R.thingKind(x.k).fixed)
          .slice(0, 4)) {
          s.player.x = t.x;
          s.player.y = t.y;
          s.player.items = [];
          const e = R.eyesOn(s),
            a = R.actions(s).find((x) => x.id === 'takeThing' && x.arg === t.id);
          ok(!a || (/^Steal/.test(a.label) && a.hint === R.eyesWord(e)), seed + ': the button does not say who sees');
          seenBy[e.see.length ? e.see[0].how : e.asleep.length ? 'asleep' : 'nobody']++;
          const n = s.stats.caught || 0;
          R.takeThing(s, t.id);
          const was = (s.stats.caught || 0) > n,
            got = s.player.items.length === 1;
          ok(was !== got, seed + ': neither caught nor away with it');
          ok(!e.see.length || was, seed + ': seen, and got away with it');
          ok(e.see.length || e.asleep.length || !was, seed + ': caught with nobody there');
          if (was) R.answerCaught(s, 'back'), caught++;
          else {
            ok(s.player.items[0].thing.from === s.area, 'a stolen thing forgets where it is from');
            took = took || { s, t };
          }
        }
      }
    }
  ok(seenBy.looking && seenBy.nobody && seenBy.asleep, 'not every way of being seen came up: ' + JSON.stringify(seenBy));
  // the answers, and what they cost
  const scene = () => {
    for (let seed = 11; seed < 60; seed++) {
      const s = fresh(seed);
      s.time = 1440 + 13.2 * 60;
      for (const b of R.buildingsOf(s, 'town')) {
        enter(s, b);
        if (!R.livedIn(s, s.area)) continue;
        for (const t of R.thingsIn(s, s.area).filter((x) => x.own && !R.thingKind(x.k).fixed)) {
          s.player.x = t.x;
          s.player.y = t.y;
          if (R.eyesOn(s).see.length) return { s, t };
        }
      }
    }
  };
  const name = (s) => (s.name && s.name.town) || 0;
  for (const how of ['back', 'pay', 'keep']) {
    const { s, t } = scene();
    s.player.coin = 500;
    s.player.items = [];
    let said = null;
    R.on('caught', (x, d) => x === s && (said = d));
    R.takeThing(s, t.id);
    ok(said && said.text && !/[{}]/.test(said.text) && said.options.some((o) => o.id === how), 'no answer "' + how + '"');
    R.answerCaught(s, how);
    ok((s.player.items.length === 1) === (how !== 'back'), how + ': the thing is in the wrong place');
    ok(how === 'pay' ? s.player.coin < 500 && !name(s) : name(s) < 0, how + ': the wrong price (' + name(s) + ')');
    ok(!R.answerCaught(s, 'keep'), how + ': answered twice');
    if (how !== 'keep') continue;
    // a bad name: dearer goods, wood as before, the elder still there, and three ways back
    const clean = fresh(s.seed),
      n0 = name(s);
    R.jumpTo(clean, 'town:town');
    s.areas[s.area] && R.setGodMode(s, true);
    R.jumpTo(s, 'town:town');
    R.setGodMode(clean, true);
    R.jumpTo(clean, 'town:town');
    R.setGodMode(s, false);
    R.setGodMode(clean, false);
    ok(R.stat(s, 'town.buy', 1) > R.stat(clean, 'town.buy', 1), 'a bad name costs nothing');
    ok(R.priceOf(s, 'fuelPrice') === R.priceOf(clean, 'fuelPrice'), 'a bad name makes wood dearer');
    const e = R.findHere(s, 'elder');
    s.player.x = e.x;
    s.player.y = e.y;
    ok(
      R.actions(s).some((a) => a.id === 'townAsk' && a.section === 'elder') || R.actions(s).some((a) => a.id === 'knock'),
      'the elder is closed to a thief',
    );
    ok(
      R.actions(s).some((a) => a.id === 'amends'),
      'no way to make it right',
    );
    const copy = R.deserialize(R.serialize(s)).state;
    ok(R.amends(copy, 'pay') && !name(copy), 'paying does not clear a name');
    const w = R.deserialize(R.serialize(s)).state;
    ok(R.amends(w, 'work') && name(w) > n0 && !w.over, 'work does not mend a name');
    const f = R.deserialize(R.serialize(s)).state;
    f.time += 1440 * 20;
    f.player.water = 9;
    R.emit(f, 'did', { id: 'rest' });
    R.emit(f, 'did', { id: 'rest' });
    f.nameDay -= 20;
    R.emit(f, 'did', { id: 'rest' });
    ok(!name(f), 'a bad name never fades');
  }
  console.log('theft: ' + JSON.stringify(seenBy) + ', caught ' + caught);
}
console.log(
  `${N} worlds, ${count.towns} towns of ${count.sizes.size} sizes in ${count.climates.size} lands, ${count.people} people followed for a day (${count.looks} looks); ` +
    `${count.said} different things said in one town`,
);
if (bad) {
  console.log(bad + ' things not so');
  process.exit(1);
}
console.log('residents ok');
