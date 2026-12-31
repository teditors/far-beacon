// Checks for the commission's pieces: each one's own promises, in a few lines each.
const { Rules: R, goPlace } = require('./lib');
const errs = [];
const need = (c, m) => {
  if (!c) errs.push(m);
};
const findSeed = (fn, from = 1) => {
  for (let i = from; i < from + 3000; i++) {
    const s = R.newGame(i);
    if (fn(s)) return s;
  }
  return null;
};

// ---------- god mode walks out of a house through any of its walls, and is in the street there (C15.12: Andrew met the end of the
// house's own little map as a wall no one could see); and nobody is left inside a wall when it is put off ----------
{
  let walls = 0;
  for (const seed of [27042, 11, 12]) {
    const s = R.newGame(seed);
    R.setGodMode(s, true);
    for (const b of R.buildingsOf(s, 'town'))
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        // prettier-ignore
        R.jumpTo(s, 'town:town');
        s.player.x = b.door.ox;
        s.player.y = b.door.oy;
        R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy);
        need(s.area === b.id, seed + ': did not get into ' + b.id);
        for (let i = 0; i < 30 && s.area === b.id; i++) need(R.move(s, dx, dy), seed + ': stopped by nothing in ' + b.id);
        const p = s.player,
          off = Math.max(b.x0 - p.x, p.x - b.x1, b.y0 - p.y, p.y - b.y1);
        need(s.area === 'town' && off === 1, seed + ': came out of a wall of ' + b.id + ' at ' + [s.area, p.x, p.y]);
        walls++;
      }
    // a save from before, far outside the walls and still "in" the house: any step, or none, brings the traveller out
    const b = R.buildingsOf(s, 'town')[0];
    s.player.x = b.door.ox;
    s.player.y = b.door.oy;
    R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy);
    s.player.x = s.player.y = 0;
    const old = R.deserialize(R.serialize(s)).state;
    need(R.strayed(old) && R.move(old, 0, 0) && old.area === 'town' && !R.strayed(old), seed + ': an old save stays shut out');
    // mortal again inside a wall
    R.jumpTo(s, 'town:town');
    s.player.x = b.x0 + 1;
    s.player.y = b.y0 + 1;
    R.setGodMode(s, false);
    need(R.passable(s, s.player.x, s.player.y), seed + ': left inside a wall when god mode went off');
  }
  need(walls > 60, 'only ' + walls + ' walls walked out through');
}

// Pieces merged for good have no switch: one an old save (or a caller) had turned off is on again; the only
// switch left is Super Feline Mode's.
{
  const trial = ['storeys', 'works', 'corners', 'marks', 'wander']; // (commission 17: these go when it is merged)
  need(
    R.SWITCHES.map(([id]) => id)
      .filter((id) => !trial.includes(id))
      .join() === 'felineroll',
    'switches left: ' + R.SWITCHES.map(([id]) => id).join(' '),
  );
  const all = {
      year: true,
      plots: true,
      thirst: true,
      script: true,
      residents: true,
      crime: true,
      ties: true,
      beasts: true,
      encounters: true,
      wildlife: true,
      callings: true,
      packs: true,
      great: true,
      hazards: true,
      ills: true,
      astray: true,
      plans: true,
      roadlore: true,
      home: true,
      company: true,
      stay: true,
      peoples: true,
      morefolk: true,
      mixing: true,
      townplan: true,
      customs: true,
      conditions: true,
      hidden: true,
      ground: true,
      felineroll: true,
    },
    s = R.newGame(5, all);
  need(
    Object.keys(s.off).join() === 'felineroll' && s.year && s.plots && R.peopleOf(s, 'town').length,
    'a retired switch still switches something off',
  );
  s.off = Object.assign({}, all);
  const back = R.deserialize(R.serialize(s)).state;
  need(Object.keys(back.off).join() === 'felineroll', 'a retired switch came back with an old save');
}
// The peoples (commission 14): a culture for every race, worked out and never stored; each culture whole, with lands it would
// never choose and a story for each; towns in lands their people would live in, but for the impossible one.
{
  const F = R.C.folk,
    lands = Object.keys(F.lands);
  for (const c of F.cultures) {
    need(Object.keys(c.odd).length, c.id + ' has no impossible land');
    for (const l of c.no) need(c.odd[l], c.id + ' would never live in ' + l + ', and has no story of doing it');
    for (const l in c.odd)
      need(lands.includes(l) && c.odd[l].seen && c.odd[l].says.length > 1, c.id + ': an empty story in ' + l);
    const all = c.home.concat(c.stretch, c.no);
    need(all.length === lands.length && new Set(all).size === lands.length, c.id + ' does not say how it is with every land');
    for (const k of ['seen', 'manner', 'greet', 'does', 'arrive']) need(c[k], c.id + ' has no ' + k);
    need(c.talk.length > 3 && c.names.a.length > 4 && c.names.b.length > 3, c.id + ' has too little to say');
    // our own words for them are never the game's
    const told = JSON.stringify([c.names, c.seen, c.manner, c.greet, c.does, c.arrive, c.talk, c.odd]).toLowerCase();
    for (const w of ['aztec', 'mexica', 'burgher', 'afronaut', 'german'])
      need(!told.includes(w), c.id + ' says "' + w + '" in the game');
  }
  for (const l of lands)
    need(
      F.cultures.some((c) => c.home.includes(l) || c.stretch.includes(l)),
      'nobody lives in ' + l,
    );
  let odd = 0,
    mixed = 0;
  for (let i = 1; i <= 80; i++) {
    const s = R.newGame(i),
      ts = [s.town].concat(s.towns || []),
      offered = s.offer.races;
    for (const t of ts) {
      const f = R.folkAt(s, t),
        c = R.byId(F.cultures, f.parts.bones);
      need(t.odd || !c.no.includes(f.land), 'seed ' + i + ': ' + c.id + ' in ' + f.land + ' for no reason');
      if (f.mixed) mixed++;
      if (t.odd) odd++, need(f.odd, 'seed ' + i + ': an impossible town with no story');
      need(t.elder !== t.merchant, 'seed ' + i + ': one name for two');
    }
    need(ts.filter((t) => t.odd).length < 2, 'seed ' + i + ': two impossible towns');
    const others = new Set(ts.map((t) => t.race).filter((id) => !offered.includes(id)));
    need(others.size <= 3, 'seed ' + i + ': towns of ' + others.size + ' races this world does not offer');
    if (i < 12) {
      // nothing is stored, and an old world has them too, where they were
      const was = ts.map((t) => R.folkAt(s, t).name).join(),
        b = R.deserialize(R.serialize(s)).state;
      need(
        [b.town]
          .concat(b.towns || [])
          .map((t) => R.folkAt(b, t).name)
          .join() === was,
        'seed ' + i + ': other people after loading',
      );
      const o = R.newGame(i, { peoples: true });
      need(
        [o.town]
          .concat(o.towns || [])
          .map((t) => t.x + ',' + t.y)
          .join() === ts.map((t) => t.x + ',' + t.y).join(),
        'seed ' + i + ': the peoples moved a town',
      );
    }
  }
  need(odd < 8, odd + ' impossible towns in 80 worlds');
  // the peoples of commission 15 live only in worlds made since: an older one keeps the peoples it had, in every town
  const told = JSON.parse(require('fs').readFileSync(__dirname + '/fixtures/three-peoples.json', 'utf8'));
  for (const file in told) {
    const o = R.deserialize(require('fs').readFileSync(__dirname + '/fixtures/' + file, 'utf8')).state,
      now = R.allTowns(o).map((t) => [
        t.id || 'town',
        t.race,
        R.folkAt(o, t).id,
        R.folkAt(o, t).name,
        R.folkAt(o, t).palette,
        t.odd || 0,
      ]);
    need(JSON.stringify(now) === JSON.stringify(told[file]), file + ': the towns have other people now');
  }
  let more = 0;
  for (let i = 1; i <= 60; i++) {
    const s = R.newGame(i),
      l = R.worldFolk(s).list;
    need(l.length >= 3 && l.length <= 6, 'seed ' + i + ': ' + l.length + ' peoples in one world');
    if (l.some((id) => R.byId(F.cultures, id).since)) more++;
  }
  need(more > 25, 'the new peoples are in only ' + more + ' of 60 worlds');
  // towns of two peoples: about one in eight, both of them living in that world, and what is said fits how they met
  const M = R.C.mixing;
  let all = 0;
  const met = { marriage: 0, conquest: 0, trade: 0, ruins: 0 };
  for (let i = 1; i <= 90; i++) {
    const s = R.newGame(i * 13);
    for (const t of R.allTowns(s)) {
      const f = R.folkAt(s, t),
        l = R.worldFolk(s).list;
      all++;
      if (!f.how) continue;
      met[f.how]++;
      const tell = R.tellOf(s, t);
      need(!f.odd && f.two.id !== f.parts.bones && l.includes(f.two.id) && l.includes(f.parts.bones), 'seed ' + i * 13 + ': two peoples who do not both live there'); // prettier-ignore
      need(f.how === 'marriage' || f.two.palette !== f.palette, 'seed ' + i * 13 + ': two peoples of one colour');
      need(!/[{}]|undefined/.test(tell) && tell.includes(f.two.name.slice(4)), 'seed ' + i * 13 + ': badly told: ' + tell);
      need(M.things[R.pairOf(f)], 'nothing new was made by ' + R.pairOf(f));
    }
  }
  const share = Object.values(met).reduce((a, b) => a + b, 0) / all;
  need(share > 0.07 && share < 0.19 && Object.values(met).every((n) => n > all * 0.004), 'towns of two peoples: ' + JSON.stringify(met) + ' of ' + all); // prettier-ignore
  for (const how of ['conquest', 'trade', 'ruins']) {
    const w = R.newGame(5, {}, { folk: 'domes*curves', how }),
      g = R.folkAt(w, w.town),
      elder = R.peopleOf(w, 'town').find((p) => p.keeper === 'elder');
    need(
      g.how === how && g.parts.bones === 'domes' && !g.mixed && g.two.id === 'curves',
      'asked for ' + how + ' and got ' + g.how,
    );
    need(elder, 'nobody to tell how a town came about');
    if (how === 'conquest') need(w.areas.town.walled, 'a town was taken, and has no wall');
    const back = R.deserialize(R.serialize(w)).state;
    need(R.folkAt(back, back.town).how === how, how + ' is forgotten in a save');
  }
  const s = R.newGame(3, {}, { folk: 'burghers*afronauts', palette: 'neon', land: 'cold', odd: 0 }),
    f = R.folkAt(s, s.town);
  need(
    R.folkOfLand(s, R.biomeOf(s)).id && R.folkOfStranger(s, 'Anna').name,
    'a world of one mixed people has nobody in its hamlets or on its roads',
  );
  need(
    f.mixed && f.parts.bones === 'burghers' && f.parts.skin === 'afronauts' && f.palette === 'neon' && f.land === 'cold',
    'the new world screen is not listened to',
  );
  need(R.newGame(3, {}, { folk: 'burghers', land: 'cold', odd: 1 }).town.odd, 'no impossible town when asked for one');
  // what they do together: at its hour, the ones who should, out of doors and never in a doorway; keepers keep their hours
  for (const c of F.cultures) {
    const h = c.habit,
      w = R.newGame(4, {}, { folk: c.id }),
      doors = new Set(R.buildingsOf(w, 'town').flatMap((b) => [b.door.ox + ',' + b.door.oy, b.door.x + ',' + b.door.y]));
    let seen = 0;
    for (let d = 1; d <= 20; d++)
      for (const [a, b] of h.hours) {
        w.time = ((a + b) / 2 - 6) * 60 + 1440 * d;
        for (const p of R.peopleOf(w, 'town')) {
          const q = R.nowAt(w, p);
          if (q.doing !== h.what) continue;
          seen++;
          need(!p.keeper, c.id + ': a keeper left the door for ' + h.what);
          need(q.area === 'town' && !doors.has(q.x + ',' + q.y), c.id + ': ' + h.what + ' in a doorway');
          if (h.who === 'house') need(R.houseDay(w, p.home) === R.dayCount(w, d).i, c.id + ': a feast on the wrong day');
        }
      }
    // (of a feast of the house, each house has one in twenty days: whoever has no door to keep, once, or nearly all of them)
    const enough = h.who === 'house' ? 0.8 * R.peopleOf(w, 'town').filter((p) => !p.keeper && !(p.job && p.job.id === 'watch')).length : 10;
    need(seen > Math.min(10, enough), c.id + ': nobody was seen ' + h.word + ' in twenty days');
    // and it is worth exactly as much with every people
    w.time = ((h.hours[0][0] + h.hours[0][1]) / 2 - 6) * 60 + 1440;
    const at = () => R.peopleOf(w, 'town').find((p) => R.nowAt(w, p).doing === h.what);
    for (let d = 1; d < 30 && !at(); d++) w.time += 1440;
    const p = at(),
      q = R.nowAt(w, p);
    const now = w.time;
    R.setGodMode(w, true);
    R.jumpTo(w, 'town:town');
    Object.assign(w.player, { x: q.x, y: q.y });
    w.time = now;
    need(R.meet(w, p.id), c.id + ': nobody to join');
    const t0 = w.time,
      was = w.folk.town[p.id][0];
    need(R.talkUse(w, 'joinIn') && w.time - t0 === 15, c.id + ': joining in took ' + (w.time - t0));
    need(w.folk.town[p.id][0] - was === 2, c.id + ': joining in was worth ' + (w.folk.town[p.id][0] - was));
    need(!R.talkInfo(w).options.some((o) => o.id === 'joinIn'), c.id + ': joined in twice in a day');
  }
  // the day count: every day another, and two hundred and sixty of them
  const days = new Set();
  for (let d = 0; d < 260; d++) days.add(R.dayCount(s, d).text);
  need(days.size === 260 && R.dayCount(s, 260).text === R.dayCount(s, 0).text, 'the count of days is ' + days.size);
}
// The year: every world has one, and a wide world is 5 x 5.
{
  for (let i = 1; i <= 60; i++) need(R.newGame(i).year, 'seed ' + i + ' has no year');
  const w = findSeed((s) => s.year === 'wide');
  need(w && w.world.cols === 5 && w.world.sketch.length === 25, 'a wide world is not 5 x 5');
  const ln = findSeed((s) => s.year === 'longnight');
  need(ln && !R.clock(Object.assign({}, ln, { time: 60 })).isDay, 'a year of long nights still has daylight at 7:00');
}
// Rolled gods: near their budget, and breaking a vow takes the gift away but leaves the cost.
{
  const P = R.C.pantheon,
    w = (list, id) => R.byId(list, id).worth;
  for (let i = 1; i <= 300; i++) {
    const g = R.newGame(i).godRoll;
    if (g.rare) continue;
    const tot =
      g.gifts.reduce((a, id) => a + w(P.gifts, id), 0) +
      g.costs.reduce((a, id) => a + w(P.costs, id), 0) +
      (g.vow ? w(P.vows, g.vow) : 0);
    need(Math.abs(tot - P.target) <= P.spread, 'seed ' + i + ': god worth ' + tot + ' is off budget');
  }
  const s = findSeed((s) => s.godRoll.vow === 'nofire' && !s.godRoll.rare);
  need(s, 'no world with a vow against fire');
  if (s) {
    const shrine = R.findSite(s, 'shrine');
    goPlace(s, shrine);
    need(R.pact(s), 'could not swear');
    const gift = R.byId(P.gifts, s.godRoll.gifts[0]).mods[0],
      before = R.godOf(s).mods.length;
    s.player.fuel = 3;
    s.player.warmth = 50;
    need(R.fire(s) && s.pactBroken, 'lighting a fire did not break the vow');
    need(R.godOf(s).mods.length < before && !R.godOf(s).mods.includes(gift), 'the gift survived a broken vow');
    need(R.godOf(s).mods.length === before - R.byId(P.gifts, s.godRoll.gifts[0]).mods.length, 'the cost went with the gift');
  }
}
// Artifacts: one in the shop, one in a far region's cache, one with the relic; their powers work.
{
  for (let i = 1; i <= 20; i++) {
    const s = R.newGame(i);
    need(s.town.stock.filter((x) => x.art).length === 1, 'seed ' + i + ': no artifact in the shop');
    // in a world larger than 3 x 3 the far region may not be built yet: walk there, and it is placed as it is built
    if (s.artifacts.region) {
      const a = s.artifacts.region,
        cx = +a.id.slice(1).split('_')[0],
        cy = +a.id.split('_')[1];
      need(!(s.areas[a.id] && s.areas[a.id].map), 'seed ' + i + ': the far artifact was not placed when its region was built');
      R.switchRegion(s, cx, cy, { x: 18, y: 18 });
    }
    need(!s.artifacts.region, 'seed ' + i + ': the far artifact was not placed when its region was built');
    let n = 0;
    for (const id in s.areas)
      if (s.areas[id].map)
        for (const k in s.areas[id].map.depots) n += s.areas[id].map.depots[k].items.filter((x) => x.art).length;
    for (const k in s.depots) n += s.depots[k].items.filter((x) => x.art).length;
    need(n === 1, 'seed ' + i + ': the far artifact is in ' + n + ' places');
    const v = R.findSite(s, 'vault');
    goPlace(s, v);
    v.st.open = true;
    s.player.fuel = 5;
    s.player.items.push(Object.assign({}, s.town.stock[0], { base: 'lantern', id: 999, eq: 'tool' }));
    need(R.enterVault(s), 'seed ' + i + ': could not enter the vault');
    for (let lv = 1; lv < v.st.floors.length; lv++) {
      const st = R.findHere(s, 'stairsDown');
      s.player.x = st.x;
      s.player.y = st.y;
      s.combat = null;
      R.goDown(s);
    }
    const relicD = Object.values(s.depots).find((d) => d.items.some((x) => x.base === 'relic'));
    need(relicD && relicD.items.some((x) => x.art), 'seed ' + i + ': no artifact beside the relic');
  }
  const s = findSeed((s) => s.town.stock.some((x) => x.art === 'stride'));
  const it = s.town.stock.find((x) => x.art === 'stride'),
    before = R.stat(s, 'moveTime', 1);
  s.player.items.push(it);
  it.eq = R.slotOf(it);
  need(R.stat(s, 'moveTime', 1) < before, 'Longstride does not speed you');
}
// Rare regions: never home, built as promised, and told when you walk in.
{
  const mapOf = (s, id) => (id === s.area ? s : s.areas[id].map);
  let seen = {};
  for (let i = 1; i <= 120; i++) {
    const s = R.newGame(i);
    need(!s.regionRares.overworld, 'seed ' + i + ': the home region is rare');
    for (const id in s.regionRares) {
      if (!s.areas[id] || !mapOf(s, id)) continue; // not built yet (a wide world)
      const m = mapOf(s, id),
        rr = s.regionRares[id],
        springs = Object.values(m.sites).filter((x) => x.kind === 'spring');
      seen[rr] = 1;
      if (rr === 'empty') need(!m.creatures.filter((c) => !c.key).length, 'seed ' + i + ': a silent region has creatures');
      if (rr === 'sweet')
        need(
          springs.every((x) => !x.foul),
          'seed ' + i + ': a sweet-watered region has a foul spring',
        );
      if (rr === 'bitter')
        need(
          springs.every((x) => x.foul || x.sure),
          'seed ' + i + ': a bitter region has a sweet spring',
        );
      if (rr === 'dry')
        need(
          springs.every((x) => x.sure),
          'seed ' + i + ': a dry region has an ordinary spring',
        );
      if (rr === 'burned')
        need(
          !m.terrain.some((t, k) => t === 3 && k % R.W > 1 && k % R.W < R.W - 2 && k > 2 * R.W && k < R.W * (R.H - 2)),
          'seed ' + i + ': a burned region has woods',
        );
      if (rr === 'teeming') need(m.creatures.length > 5, 'seed ' + i + ': a teeming region has few creatures');
    }
  }
  need(Object.keys(seen).length === R.C.regionRares.list.length, 'not every rare region turned up in 120 worlds');
  const homeRare = (s) => Object.keys(s.regionRares).find((k) => s.regionRares[k] === 'heavy' && !k.includes(':')); // not another world's
  const s = findSeed(homeRare);
  const id = homeRare(s),
    before = R.stat(s, 'staminaCost', 1);
  R.switchRegion(s, +id.slice(1).split('_')[0], +id.split('_')[1], { x: 18, y: 18 }); // built now if it was not yet
  const rec = s.areas[id];
  s.player.stamina = 100;
  s.creatures = [];
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    if (R.move(s, dx, dy)) break;
  need(rec.rareTold && s.log.some((l) => /rare country/.test(l.msg)), 'walking into a rare region did not tell you');
  need(R.stat(s, 'staminaCost', 1) > before * 1.2 || R.stat(s, 'staminaCost', 1) > 1.2, 'a heavy region is not heavy');
}
// Creature specials: the same in every save, and used in a fight.
{
  let any = 0;
  for (let i = 1; i <= 30; i++) {
    const s = R.newGame(i);
    for (const sp of s.species) {
      const a = R.specialOf(s, sp).id,
        b = R.specialOf(R.deserialize(R.serialize(s)).state, sp).id;
      need(a === b, 'seed ' + i + ': a special changed on reload');
      if (a) any++;
    }
  }
  need(any > 20, 'too few species have specials');
  const s = findSeed((s) => s.creatures.some((c) => R.specialOf(s, s.species[c.sp]).id === 'thief'));
  const c = s.creatures.find((c) => R.specialOf(s, s.species[c.sp]).id === 'thief');
  s.player.x = c.x;
  s.player.y = c.y;
  s.player.water = 6;
  s.player.hp = 999;
  s.player.hpMax = 999;
  s.combat = { cid: c.id, lines: [], round: 0 };
  for (let k = 0; k < 30 && s.combat; k++) {
    const w = s.player.water;
    R.flee(s);
    if (s.player.water < w) break;
    s.combat = { cid: c.id, lines: [], round: 0 };
  }
  need(s.player.water < 6, 'a thief never spilled your water');
}
// Exotic races and classes: offered now and then, never as a town's people, and a votary sets out sworn.
{
  let n = 0;
  for (let i = 1; i <= 100; i++) {
    const s = R.newGame(i);
    need(!R.byId(R.C.races, s.town.race).exotic, 'seed ' + i + ': a town of an exotic race');
    if ([...s.offer.races, ...s.offer.classes].some((id) => R.byId([...R.C.races, ...R.C.classes], id).exotic)) n++;
  }
  need(n > 15, 'exotics offered in ' + n + ' of 100 worlds');
  const s = findSeed((s) => s.offer.classes.includes('votary'));
  s.pact = null;
  const ch = R.makeChar(Math.random, s);
  ch.cls = 'votary';
  R.setCharacter(s, ch);
  need(s.pact === s.god, 'a votary does not set out sworn');
  const lb = findSeed((s) => s.offer.races.includes('lostborn'));
  const nm = R.nameFor(Math.random, 'lostborn', lb),
    st = R.byId(R.C.civ.style, lb.civ.style);
  need(
    st.a.some((a) => nm.startsWith(a)),
    'a Lostborn name does not come from the lost people: ' + nm,
  );
}
// Town cultures: prices follow the culture, and the people who never fell tell all.
{
  const s = findSeed((s) => s.townCulture.custom === 'hospitable');
  need(R.priceOf(s, 'innPrice') < R.C.town.innPrice, 'a hospitable town does not lower the price of a bed');
  const u = findSeed((s) => s.townCulture.rare === 'unfallen');
  need(u && u.town.stock.filter((x) => x.mark).length >= 3, 'the people who never fell sell no marked gear');
  // walk in, find the elder, talk
  const d = R.townDoor(u);
  goPlace(u, { area: R.townArea(u), x: d.x, y: d.y });
  u.creatures = [];
  need(R.move(u, 0, -1) && u.area === 'town', 'could not enter the town');
  const el = R.findHere(u, 'elder');
  u.player.x = el.x;
  u.player.y = el.y;
  need(R.talkElder(u), 'could not talk to the elder');
  need(
    Object.keys(u.civKnown).length >= 2 && Object.keys(u.script.k).length >= 6,
    'the people who never fell did not tell something of what they were, and teach some signs',
  );
}
// Errands: offered at the inn, done by playing, paid at the inn (or not, by a liar).
{
  let paid = 0,
    lied = 0,
    kinds = {};
  for (let i = 1; i <= 40; i++) {
    const s = R.newGame(i),
      d = R.townDoor(s);
    goPlace(s, { area: R.townArea(s), x: d.x, y: d.y });
    s.creatures = [];
    R.move(s, 0, -1);
    const inn = R.findHere(s, 'inn');
    s.player.x = inn.x;
    s.player.y = inn.y;
    need(R.askErrand(s) && s.errand, 'seed ' + i + ': no errand offered');
    if (!s.errand) continue;
    const e = s.errand,
      m = s.areas[e.area].map;
    kinds[e.kind] = 1;
    // do it by hand: kill the creature, take the parcel, or stand on the spot
    if (e.kind === 'slay') m.creatures = m.creatures.filter((c) => c.id !== e.cid);
    if (e.kind === 'fetch') {
      const dep = m.depots[e.y * R.W + e.x];
      need(dep && dep.items.some((x) => x.errand), 'seed ' + i + ': the parcel is not where it was said to be');
      s.player.items.push(dep.items.find((x) => x.errand));
    }
    if (e.kind === 'find') {
      e.done = true;
    }
    R.rest(s);
    need(e.done, 'seed ' + i + ': a ' + e.kind + ' errand did not get done');
    const coin = s.player.coin;
    need(R.claimErrand(s), 'seed ' + i + ': could not claim');
    if (s.player.coin > coin) paid++;
    else if (e.liar) lied++;
    else errs.push('seed ' + i + ': an honest errand did not pay');
    need(!s.player.items.some((x) => x.errand), 'seed ' + i + ': the parcel stayed in the pack');
  }
  need(
    Object.keys(kinds).length === 3 && paid > 20,
    'errands: kinds ' + Object.keys(kinds) + ', paid ' + paid + ', lied ' + lied,
  );
}
// Odd weather: some storms are odd, the same after a reload, and a shower of stars leaves something to find.
{
  let odd = 0,
    storms = 0,
    star = false;
  for (let i = 1; i <= 30 && !star; i++) {
    const s = R.newGame(i);
    s.player.water = 99;
    s.player.stamina = 1e6;
    s.player.warmth = 100;
    s.creatures = [];
    for (let h = 0; h < 24 * 12 && !s.over; h++) {
      const before = s.weather.storm;
      R.rest(s);
      s.player.water = 6;
      s.player.warmth = 100;
      if (s.weather.storm && !before) {
        storms++;
        if (R.biomeOf(s).storm.name !== R.stormOfNow(s).name) odd++;
      }
      if (Object.values(s.sites).some((x) => x.star)) star = true;
    }
  }
  need(storms > 10 && odd > 0, 'odd weather: ' + odd + ' odd of ' + storms + ' storms');
  need(star, 'no shower of falling stars left a star in 30 worlds of 12 days');
}
// Generated biomes: given to regions, rebuilt from the seed on load, every one complete.
{
  let n = 0;
  for (let i = 1; i <= 80; i++) {
    const s = R.newGame(i),
      ids = new Set(s.world.sketch.map((e) => e.biome).filter((id) => /^g/.test(id)));
    n += ids.size;
    for (const id of ids) {
      const b = R.byId(R.C.biomes, id);
      for (const k of ['forest', 'river', 'special', 'day', 'night', 'storm']) need(b[k], id + ' is missing ' + k);
      need(b.colors.length === 6 && b.colors.every((c) => /^#[0-9a-f]{6}$/.test(c)), id + ' has bad colours');
      need(R.C.creature.prefix[id], id + ' has no creature names');
    }
  }
  need(n > 80, 'only ' + n + ' generated biomes in use over 80 worlds');
  const s = findSeed((s) => R.biomeOf(s).gen),
    text = R.serialize(s);
  const keep = R.C.biomes.slice();
  R.C.biomes.length = 0;
  R.C.biomes.push(...keep.filter((b) => !b.gen)); // as a fresh page would have them
  const back = R.deserialize(text);
  need(
    back.state && R.biomeOf(back.state) && R.biomeOf(back.state).name === R.biomeOf(s).name,
    'a generated biome did not come back on load',
  );
  R.C.biomes.length = 0;
  R.C.biomes.push(...keep);
}
// Odd levels: each kind turns up, is built as promised and is told on arrival.
{
  for (const kind of ['flooded', 'ossuary', 'archive', 'sleepers']) {
    const s = findSeed((s) => R.findSite(s, 'vault').st.floors[0] === kind);
    need(s, 'no world has a first level of kind ' + kind);
    if (!s) continue;
    const v = R.findSite(s, 'vault');
    goPlace(s, v);
    v.st.open = true;
    s.player.fuel = 5;
    s.creatures = [];
    s.player.items.push({ id: 998, base: 'lantern', known: true, carried: 0, eq: 'tool' });
    need(R.enterVault(s) && R.areaRec(s).floor === kind, kind + ': could not go in');
    need(
      s.log.slice(-3).some((l) => l.msg === R.C.floorKinds.list.concat(R.C.floorKinds.rare).find((k) => k.id === kind).text),
      kind + ': not told on arrival',
    );
    if (kind === 'flooded') need(Object.values(s.depots).filter((d) => d.water >= 3).length >= 3, 'flooded: no pools');
    if (kind === 'ossuary') need(s.creatures.length >= 4, 'ossuary: too few guardians');
    if (kind === 'archive') need(s.seen.filter(Boolean).length > 60, 'archive: the level is not revealed');
    if (kind === 'sleepers')
      need(
        s.creatures.every((c) => c.cool > 1e6 || c.warden),
        'sleepers: a guardian is awake',
      );
  }
}
// The relic's nature: acts only while carried, and is told on pickup.
{
  const s = findSeed((s) => s.quest.relic.startsWith('Ember'));
  const before = R.stat(s, 'cold', 1);
  const relic = { id: 997, base: 'relic', known: true, carried: 0, label: s.quest.relic };
  R.depotHere(s, true).items.push(relic);
  need(R.takeItem(s, 997) && R.stat(s, 'cold', 1) < before, 'carrying the Ember does not warm you');
  need(s.quest.natureTold, "the relic's nature was not told");
}
// Lairs: some regions have one, on a cave with a hoard; killing it is told.
{
  let n = 0;
  for (let i = 1; i <= 30; i++) {
    const s = R.newGame(i);
    for (const id in s.areas) {
      const m = s.areas[id].map;
      if (!m || !m.creatures) continue;
      for (const c of m.creatures.filter((c) => c.lair)) {
        n++;
        const k = c.y * R.W + c.x;
        need(
          m.sites[k] && m.sites[k].kind === 'cave' && m.depots[k] && m.depots[k].items.length >= 2 && m.depots[k].coin > 0,
          'seed ' + i + ': a lair without a hoard',
        );
      }
    }
  }
  need(n > 30, 'only ' + n + ' lairs in 30 worlds');
}
// Far finds: searching away from home sometimes turns up more.
{
  let extra = 0;
  for (let i = 1; i <= 40; i++) {
    const s = R.newGame(i),
      id = Object.keys(s.areas).find((k) => s.areas[k].kind === 'region' && k !== 'overworld'),
      rec = s.areas[id];
    R.switchRegion(s, rec.cx, rec.cy, { x: 18, y: 18 });
    s.creatures = [];
    for (const k in s.sites)
      if (['cave', 'cache'].includes(s.sites[k].kind)) {
        s.player.x = k % R.W;
        s.player.y = Math.floor(k / R.W);
        s.player.water = 6;
        s.player.stamina = 100;
        const n = s.log.length;
        R.search(s);
        if (s.log.slice(n).some((l) => /less picked over/.test(l.msg))) extra++;
      }
  }
  need(extra > 10, 'far finds turned up extra only ' + extra + ' times');
}
// Town life: sizes, people at their doors, services that do what they say, rumours, and the switch.
{
  const sizes = {},
    used = {};
  for (let i = 1; i <= 40; i++) {
    const s = R.newGame(i),
      m = R.mapOf(s, 'town');
    s.time = 5 * 60; // eleven in the morning: every door is open (C11)
    sizes[s.town.size] = 1;
    for (const id of s.town.services)
      need(
        Object.values(m.sites).some((x) => x.kind === id),
        'seed ' + i + ': no door for the ' + id,
      );
    need(m.terrain[(R.H - 1) * R.W + 18] !== R.WALL, 'seed ' + i + ': the south way in is walled');
    // walk in, then visit everyone
    const d = R.townDoor(s);
    goPlace(s, { area: R.townArea(s), x: d.x, y: d.y });
    s.creatures = [];
    need(R.move(s, 0, -1) && s.area === 'town', 'seed ' + i + ': could not walk in');
    s.player.coin = 999;
    for (const k in s.sites) {
      const st = s.sites[k];
      if (!R.C.townLife.services.some((x) => x.id === st.kind)) continue;
      s.player.x = k % R.W;
      s.player.y = Math.floor(k / R.W);
      s.time = 5 * 60;
      const info = R.serviceInfo(s);
      need(info && info.text.length, 'seed ' + i + ': ' + st.kind + ' has nothing to say');
      need(
        R.actions(s).some((a) => a.id === 'townAsk'),
        'seed ' + i + ': no button to talk to the ' + st.kind,
      );
      for (const o of info.options.slice(0, 2)) {
        const coin = s.player.coin;
        need(
          R.useService(s, o.id, o.arg) && s.player.coin === coin - o.price,
          'seed ' + i + ': ' + o.id + ' at the ' + st.kind + ' did not work',
        );
        used[o.id] = 1;
      }
    }
  }
  need(Object.keys(sizes).length === 4, 'not every town size turned up: ' + Object.keys(sizes));
  for (const k of ['heal', 'bless', 'learn', 'mapHome', 'mule']) need(used[k], 'no service ' + k + ' was ever used');
}
// The roster: many races and classes per world, moves that work, gains on a kill.
{
  for (let i = 1; i <= 60; i++) {
    const s = R.newGame(i),
      o = s.offer;
    need(
      o.races.length >= 2 && o.races.length <= 12 && o.classes.length >= 8 && o.classes.length <= 20,
      'seed ' + i + ': offers ' + o.races.length + ' races and ' + o.classes.length + ' classes',
    );
    need(
      o.races.includes(s.char.race) && o.classes.includes(s.char.cls),
      'seed ' + i + ': the first traveller is not of this world',
    );
  }
  // every class with moves: each move can be used in a fight
  for (const cls of R.C.classes.filter((c) => c.moves)) {
    const s = R.newGame(7),
      c = s.creatures[0];
    s.char.cls = cls.id;
    s.player.mana = s.player.manaMax = 20;
    s.player.fuel = 5;
    s.player.stamina = 100;
    s.player.hp = s.player.hpMax = 50;
    for (const m of cls.moves) {
      s.combat = { cid: c.id, lines: [], round: 0 };
      c.hp = c.hpMax = 999;
      need(
        R.actions(s).some((a) => a.id === 'classMove' && a.arg === m.id),
        cls.id + ': no button for ' + m.id,
      );
      need(R.classMove(s, m.id), cls.id + ': ' + m.id + ' did not work');
    }
  }
  const s = R.newGame(9),
    c = s.creatures[0];
  s.char.cls = 'hunter';
  s.player.water = 0;
  s.combat = { cid: c.id, lines: [], round: 0 };
  c.hp = 1;
  for (let k = 0; k < 50 && s.combat; k++) {
    s.player.hp = 50;
    R.attack(s);
    c.hp = Math.min(c.hp, 1);
  }
  need(s.player.water >= 1, 'a hunter got no water from a kill');
  {
    const f = R.newGame(11),
      ch = R.makeChar(Math.random, f);
    ch.cls = 'merchant';
    R.setCharacter(f, ch);
    need(f.player.items.filter((i) => i.base === 'waterskin').length >= 3, 'a frail class set out without its extra waterskin');
  }
}
// The plot across the world: the town, the locked place, the destination and the key each in a region other than home,
// along a chain of neighbouring regions, with water and a road on the way, and directions that point the right way.
{
  let spread = 0,
    homeTown = 0;
  for (let i = 1; i <= 60; i++) {
    const s = R.newGame(i),
      v = R.findSite(s, 'vault'),
      g = s.quest.dest === 'beacon' ? s.goal : R.findSite(s, 'shrine');
    const areas = [v.area, g.area];
    need(
      areas.every((a) => a && a !== 'overworld'),
      'seed ' + i + ': a place stayed home: ' + areas,
    );
    if (R.townArea(s) === 'overworld') homeTown++;
    if (new Set(areas.concat([R.townArea(s)])).size === 3) spread++; // a region with no room for one sends it on to the next
    if (s.quest.key === 'ruin') need(R.keyRuin(s).area !== 'overworld', 'seed ' + i + ': the key ruin is at home');
    if (s.quest.key === 'beast') need(R.beastOf(s) && R.beastOf(s).area !== 'overworld', 'seed ' + i + ': the beast is at home');
    // the objective points at the town, and the well has a known spring and a road on the way out
    const l = R.localPos(s, R.townArea(s), s.town.x, s.town.y),
      dir = R.objective(s).dir;
    const want = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][
      ((Math.round(Math.atan2(l.y - s.player.y, l.x - s.player.x) / (Math.PI / 4)) % 8) + 8) % 8
    ];
    need(dir === want, 'seed ' + i + ': the objective says ' + dir + ' but the town is ' + want);
    need(Object.keys(s.road).length > 0, 'seed ' + i + ': no road out from home');
  }
  need(spread >= 54, 'places in three different regions in only ' + spread + ' of 60 worlds');
  need(homeTown >= 5 && homeTown <= 30, 'the town stayed home in ' + homeTown + ' of 60 worlds');
}
// A hamlet not yet made a town (an old save's, while the traveller stands on it): water, shelter, a bed and goods.
{
  const s = R.newGame(1),
    k = s.player.y * R.W + s.player.x;
  s.sites[k] = { kind: 'hamlet', name: 'Testham', talk: '"Well met."' };
  s.player.water = 0;
  s.player.coin = 50;
  s.creatures = [];
  need(R.inShelter(s), 'a hamlet is not shelter');
  need(R.fill(s) && s.player.water > 1, 'no water at a hamlet');
  need(
    R.actions(s).some((a) => a.section === 'hamlet'),
    'no button to talk in a hamlet',
  );
  const info = R.serviceInfo(s);
  need(info && info.options.length >= 3, 'a hamlet has nothing to offer');
  s.player.hp = 1;
  need(R.useService(s, 'bed') && s.player.hp === s.player.hpMax, 'a bed in a hamlet did not heal');
}
// Steads (C8.2): every hamlet on the land is a small town you walk into, with its elder, inn and shop and buildings
// with rooms; none is left a menu; an old save's hamlets become towns as it loads.
{
  let n = 0,
    left = 0,
    rooms = 0;
  const fs = require('fs'),
    path = require('path');
  for (let i = 1; i <= 16; i++) {
    const s = R.newGame(i);
    for (let cy = 0; cy < s.world.rows; cy++) for (let cx = 0; cx < s.world.cols; cx++) R.ensureRegion(s, cx, cy);
    for (const id in s.areas) {
      const m = s.areas[id].kind === 'region' && !s.areas[id].realm ? R.mapOf(s, id) : null;
      if (m) for (const k in m.sites) if (m.sites[k].kind === 'hamlet') left++;
    }
    for (const t of (s.towns || []).filter((t) => t.hamlet)) {
      n++;
      need(t.size === 'hamlet', t.name + ' is a ' + t.size + ', not a hamlet');
      need(R.mapOf(s, t.area).sites[t.y * R.W + t.x].town === t.id, t.name + ' has no site on the land');
      const bs = R.buildingsOf(s, t.id);
      need(
        ['elder', 'inn', 'shop'].every((k) => bs.some((b) => b.kind === k)) && bs.some((b) => b.kind === 'house'),
        t.name + ' lacks a hall, an inn, a shop or a dwelling to walk into',
      );
      for (const b of bs) rooms += R.houseLayout(s, t.id, b).rooms.length;
    }
  }
  need(n >= 20 && !left, 'steads: ' + n + ' hamlets made towns in 16 worlds, ' + left + ' left as menus');
  need(rooms > n * 8, 'steads: only ' + rooms + ' rooms in ' + n + ' hamlets');
  // an old save: its hamlets were menus; loaded, they are towns
  let old = 0;
  for (const f of fs.readdirSync(path.join(__dirname, 'fixtures')).filter((f) => f.startsWith('save-v9'))) {
    const raw = fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8');
    if (!raw.includes('"hamlet"')) continue;
    const st = R.deserialize(raw).state;
    old += (st.towns || []).filter((t) => t.hamlet).length;
  }
  need(old > 0, "no old save's hamlet became a town");
}
// Tiers: finds away from home are finer, and a finer affix does more.
{
  const s = R.newGame(3),
    id = Object.keys(s.areas).find((k) => s.areas[k].kind === 'region' && k !== 'overworld');
  goPlace(s, { area: id, x: 18, y: 18 });
  let fine = 0;
  for (let i = 0; i < 40; i++) {
    const it = R.genItem(s, { relic: true, noConsumables: true });
    if (it.tier === 2) fine++;
  }
  need(fine > 20, 'only ' + fine + ' of 40 finds a region away were fine');
  const a = { id: 1, base: 'sword', pre: 'keen', known: true },
    b = Object.assign({}, a, { tier: 3 });
  need(
    R.itemAffixes(b)[0].mods[0].value === 2 && R.itemAffixes(a)[0].mods[0].value === 1,
    'a superb affix does not do twice as much',
  );
  need(/^Superb /.test(R.itemName(b)), 'a superb item is not named so');
}
// Worlds of varying size: sizes vary, odd shapes happen, and none is too large.
{
  const sizes = new Set();
  let odd = 0;
  for (let i = 1; i <= 120; i++) {
    const s = R.newGame(i),
      w = s.world;
    sizes.add(w.cols + 'x' + w.rows);
    if (Math.abs(w.cols - w.rows) >= 3) odd++;
    need(
      w.cols >= 2 && w.rows >= 2 && w.cols * w.rows <= R.C.worldSize.most && w.sketch.length === w.cols * w.rows,
      'seed ' + i + ': a world of ' + w.cols + ' x ' + w.rows,
    );
    need(s.year !== 'wide' || (w.cols === 5 && w.rows === 5), 'seed ' + i + ': a wide year is not 5 x 5');
  }
  need(sizes.size >= 10 && odd >= 3, 'too little variety in world sizes: ' + [...sizes].join(' '));
}
// More towns: every world has others, each in its own region, each can be walked into and used like the first.
{
  let towns = 0,
    cultures = 0;
  for (let i = 1; i <= 12; i++) {
    const s = R.newGame(i);
    need((s.towns || []).length >= 1, 'seed ' + i + ': no other town');
    need(
      new Set(R.allTowns(s).map((t) => t.area || 'overworld')).size === R.allTowns(s).length,
      'seed ' + i + ': two towns in one region',
    );
    for (const t of (s.towns || []).filter((t) => !t.realm)) {
      // another world's town is walked into from there (c4.test.js)
      towns++;
      if (t.culture) cultures++;
      const d = R.townDoor(s, t);
      goPlace(s, { area: t.area, x: d.x, y: d.y });
      s.creatures = [];
      s.player.stamina = 100;
      s.player.coin = 100;
      s.player.items = s.player.items.filter((it) => it.eq); // what was bought in the last town would be too heavy
      s.player.water = Math.max(s.player.water, 6); // and the nights at the inns thirsty
      need(
        R.move(s, 0, -1) && R.areaRec(s).kind === 'town' && s.area === t.id && R.curTown(s) === t,
        'seed ' + i + ': could not walk into ' + t.name,
      );
      const el = R.findHere(s, 'elder'),
        shop = R.findHere(s, 'shop'),
        inn = R.findHere(s, 'inn');
      need(el && shop && inn, 'seed ' + i + ': ' + t.name + ' lacks an elder, a shop or an inn');
      if (!el || !shop || !inn) continue;
      s.player.x = el.x;
      s.player.y = el.y;
      need(
        R.talkElder(s) && t.speech.length && !s.quest.told,
        'seed ' + i + ': the elder of ' + t.name + ' said nothing, or told the story',
      );
      need(s.town.speech.length === 0 || s.town !== t, 'the story town spoke instead');
      s.player.x = shop.x;
      s.player.y = shop.y;
      const n = t.stock.length;
      need(R.buy(s, t.stock[0].id) && t.stock.length === n - 1, 'seed ' + i + ': could not buy in ' + t.name);
      s.player.x = inn.x;
      s.player.y = inn.y;
      s.player.hp = 1;
      need(R.inn(s) && s.player.hp === s.player.hpMax, 'seed ' + i + ': no bed in ' + t.name);
      s.player.x = 18;
      s.player.y = 35;
      R.move(s, 0, 1);
      need(s.area === t.area, 'seed ' + i + ': could not walk out of ' + t.name);
    }
  }
  need(cultures === towns, 'some other towns have no culture');
}
// Crafting: kills, searches and gathering give materials; each recipe makes what it says; a torch lights the dark.
{
  const s = R.newGame(4);
  s.creatures = [];
  const c =
    s.areas[Object.keys(s.areas).find((k) => s.areas[k].kind === 'region' && s.areas[k].map && s.areas[k].map.creatures.length)]
      .map.creatures[0];
  R.emit(s, 'killed', { sp: c.sp, tier: c.tier, c });
  need(
    Object.values(s.player.mats || {}).some((n) => n > 0),
    'a kill gave no materials',
  );
  const before = R.weight(s);
  s.player.mats = { hide: 9, bone: 9, salvage: 9, herbs: 9 };
  need(R.weight(s) > before + 5, 'materials weigh nothing');
  s.player.fuel = 20;
  for (const r of R.C.crafting.recipes) {
    if (r.makes === 'shelter' || r.lands) continue; // (what is only made in some lands: company.test.js)
    if (r.bench) {
      // (some things want a workbench, which is part of a home)
      delete s.homes;
      s.player.mats = { hide: 9, bone: 9, salvage: 9, herbs: 9 };
      need(!R.craft(s, r.id), r.id + ' was made with no bench');
      s.homes = [{ id: 'h', area: s.area, i: s.player.y * R.W + s.player.x, name: 'x', since: 0, owner: 1, parts: {}, laid: {}, shelf: [], been: {} }]; // prettier-ignore
      for (const k of ['hearth', 'roof', 'bed', 'bench']) s.homes[0].parts[k] = { t: 0, mat: {} };
    }
    const n = s.player.items.length;
    need(R.craft(s, r.id) && s.player.items.length === n + 1 && s.player.items[n].base === r.makes, 'could not make ' + r.id);
  }
  delete s.homes;
  s.player.mats = { hide: 9, bone: 9, salvage: 9, herbs: 9 };
  const torch = s.player.items.find((i) => i.base === 'torch');
  s.player.items.forEach((i) => {
    if (i.base === 'lantern') delete i.eq;
  });
  const dark = R.stat(s, 'nightSight', 0);
  R.useItem(s, torch.id);
  need(R.stat(s, 'nightSight', 0) > dark, 'a torch gives no light');
  // a shelter, on open ground
  let k = 0;
  while (s.sites[k] || s.terrain[k] === 2 || s.terrain[k] >= 4) k++;
  s.player.x = k % R.W;
  s.player.y = Math.floor(k / R.W);
  need(!R.inShelter(s) && R.craft(s, 'shelter') && R.inShelter(s), 'a shelter is not shelter');
  // a traveller's materials lie with the body
  s.player.mats = { hide: 3 };
  s.over = { won: false, cause: 'thirst' };
  const at = s.player.y * R.W + s.player.x,
    area = s.area;
  R.nextTraveller(s, R.makeChar(Math.random, s));
  const body = R.mapOf(s, area).depots[at];
  need(body && body.mats && body.mats.hide === 3 && !(s.player.mats || {}).hide, 'materials did not stay with the body');
}
// Trade: a town sells cheap what it makes and buys dear what it does not; goods weigh; a profit is to be had.
{
  let profit = 0,
    worlds = 0;
  for (let i = 1; i <= 15; i++) {
    const s = R.newGame(i),
      prices = {};
    for (const t of R.allTowns(s)) {
      const d = R.townDoor(s, t);
      R.travelTo(s, t.area || 'overworld', d.x, d.y);
      s.creatures = [];
      R.move(s, 0, -1);
      for (const g of R.market(s)) (prices[g.id] = prices[g.id] || []).push(g);
      s.player.x = 18;
      s.player.y = 35;
      R.move(s, 0, 1);
    }
    let best = 0;
    for (const id in prices) {
      const made = prices[id].filter((g) => g.made),
        want = prices[id].filter((g) => !g.made);
      if (made.length && want.length)
        best = Math.max(best, Math.max(...want.map((g) => g.sell)) - Math.min(...made.map((g) => g.buy)));
    }
    if (best > 0) worlds++;
    profit += best;
  }
  need(worlds >= 10, 'only ' + worlds + ' of 15 worlds have a trade worth making');
  const s = R.newGame(2),
    t = s.town,
    d = R.townDoor(s);
  R.travelTo(s, t.area || 'overworld', d.x, d.y);
  s.creatures = [];
  R.move(s, 0, -1);
  const g = R.market(s).find((x) => x.made && x.stock > 0);
  if (g) {
    s.player.coin = 100;
    const w = R.weight(s);
    need(R.buyGood(s, g.id) && s.player.coin === 100 - g.buy && R.weight(s) > w, 'could not buy ' + g.id);
    need(
      R.sellGood(s, g.id) && s.player.coin === 100 - g.buy + g.sell && g.sell < g.buy,
      'selling back did not pay less than buying',
    );
  }
  s.player.mats = { hide: 2 };
  need(R.sellMat(s, 'hide') && s.player.mats.hide === 1, 'could not sell a hide');
}
// Things (commission 7): made from the seed the same every time, in levels and round ruins and caves, never stored;
// taking one makes an item of it, remembered by id; the switch makes none.
{
  const X = R.C.things,
    kinds = new Set(X.kinds.map((k) => k.id));
  const all = [X.rooms, X.places, X.trades, X.climates, X.years];
  for (const group of all)
    for (const k in group)
      for (const f of ['wall', 'middle', 'small'])
        for (const [id] of group[k][f] || []) need(kinds.has(id), 'things: ' + k + ' names no thing ' + id);
  for (const k in X.buildings) for (const room of X.buildings[k]) need(X.rooms[room], 'things: ' + k + ' has no room ' + room);
  for (const sec of X.secrets.list) for (const id of sec.of) need(kinds.has(id), 'things: a secret names no thing ' + id);
  for (const k of X.kinds) {
    if (k.fixed) need(X.sizes[k.id], 'things: furniture ' + k.id + ' has no size');
    else need(k.wt > 0 && k.value >= 0 && R.byId(R.C.bases, 'th_' + k.id), 'things: ' + k.id + ' cannot be carried');
  }
  let levels = 0,
    regions = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const s = R.newGame(seed);
    R.setGodMode(s, true);
    for (const p of R.places(s)) {
      if (p.group !== 'Below' && p.group !== 'Regions' && p.group !== 'Above' && p.group !== 'Water') continue;
      R.jumpTo(s, p.id);
      const a = R.thingsIn(s, s.area),
        b = R.thingsIn(s, s.area);
      need(a === b || JSON.stringify(a) === JSON.stringify(b), 'things are not the same twice');
      need(new Set(a.map((t) => t.id)).size === a.length, 'two things share an id in ' + s.area);
      for (const t of a) {
        need(
          t.x >= 0 && t.y >= 0 && t.x < R.W && t.y < R.H && Math.abs(t.px) <= 0.75 && Math.abs(t.pz) <= 0.75,
          'a thing out of place',
        );
        need(
          R.passable(s, t.x, t.y) || R.areaRec(s).kind === 'region' || s.terrain[t.y * R.W + t.x] === R.FLOOR,
          'a thing in a wall',
        );
      }
      if (R.areaRec(s).kind === 'region') regions += a.length;
      else levels += a.length;
    }
    need(!JSON.stringify(R.serialize(s)).includes('"k":"cup"'), 'things are stored in the save');
  }
  need(levels > 200 && regions > 200, 'too few things: ' + levels + ' in levels, ' + regions + ' round ruins and caves');
  // taking: an item of the same name, gone from the place, remembered across a save, and weighing what it should
  const s = R.newGame(11);
  R.setGodMode(s, true);
  R.jumpTo(s, R.places(s).find((p) => p.group === 'Below').id);
  s.godMode = false;
  const t = R.thingsLeft(s, s.area).find((x) => !R.thingKind(x.k).fixed),
    w0 = R.weight(s);
  s.player.x = t.x;
  s.player.y = t.y;
  const btn = R.actions(s).find((a) => a.id === 'takeThing' && a.arg === t.id);
  need(btn, 'no button to take a thing in reach');
  need(R.takeThing(s, t.id), 'could not take a thing');
  const it = s.player.items[s.player.items.length - 1];
  need(
    it.thing && it.thing.k === t.k && btn.label.toLowerCase().includes(R.itemName(it).toLowerCase()),
    'the item is not the thing: ' + R.itemName(it),
  );
  need(Math.abs(R.weight(s) - w0 - R.thingKind(t.k).wt) < 1e-6, 'a thing weighs nothing');
  need(!R.thingsLeft(s, s.area).some((x) => x.id === t.id) && !R.takeThing(s, t.id), 'a thing taken is still there');
  const back = R.deserialize(R.serialize(s)).state;
  need(!R.thingsLeft(back, back.area).some((x) => x.id === t.id), 'a taken thing comes back after loading');
  // put down, it lies there as an item
  need(R.leaveItem(s, it.id) && s.depots[s.player.y * R.W + s.player.x].items.some((i) => i.thing), 'a thing put down is lost');
  // too heavy: refused
  s.player.items.push(...Array.from({ length: 40 }, () => R.makeItem(s, 'th_pick')));
  const heavy = R.thingsLeft(s, s.area).find((x) => !R.thingKind(x.k).fixed && x.x === s.player.x && x.y === s.player.y);
  if (heavy) need(!R.takeThing(s, heavy.id), 'took a thing past the carry limit');
}
// Interiors (commission 7): every building of a town has a door on a street and rooms inside; walking into the door
// is being inside, walking out of it is the street again; the house is the same every time, and forgotten when left.
{
  let houses = 0,
    rooms = 0,
    worlds = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const s = R.newGame(seed);
    R.setGodMode(s, true);
    for (const p of R.places(s).filter((q) => q.group === 'Towns')) {
      R.jumpTo(s, p.id);
      if (!R.interiorsOn(s, s.area)) continue;
      worlds++;
      const bs = R.buildingsOf(s, s.area),
        town = s.area;
      need(bs.length >= 3, 'a town with few buildings: ' + bs.length);
      need(
        ['elder', 'inn', 'shop'].every((k) => bs.some((b) => b.kind === k)),
        'a town whose hall, inn or shop has no door',
      );
      for (const b of bs) {
        need(s.terrain[b.door.y * R.W + b.door.x] === R.WALL && R.passable(s, b.door.ox, b.door.oy), 'a door into nowhere');
        const L = R.houseLayout(s, town, b),
          L2 = R.houseLayout(s, town, b);
        need(JSON.stringify(L.things) === JSON.stringify(L2.things), 'a house is not the same twice');
        houses++;
        rooms += L.rooms.length;
        // every floor tile can be reached from the door
        const seen = new Set([L.entry.y * R.W + L.entry.x]),
          q = [...seen];
        while (q.length) {
          const k = q.pop();
          for (const n of [k - 1, k + 1, k - R.W, k + R.W]) if (L.terrain[n] === R.FLOOR && !seen.has(n)) seen.add(n), q.push(n);
        }
        need(
          L.terrain.every((v, k) => v !== R.FLOOR || seen.has(k)),
          'a room that cannot be reached in ' + b.id,
        );
        need(b.great || L.things.length >= 6, 'an empty room: ' + b.id + ' has ' + L.things.length + ' things');
      }
      // walk in through one door and out again
      s.godMode = false;
      const b = bs.find((x) => x.kind === 'house') || bs[0];
      s.player.x = b.door.ox;
      s.player.y = b.door.oy;
      need(R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy) && s.area === b.id, 'could not walk into ' + b.id);
      need(R.indoors(s) && R.curTown(s) && s.player.x === R.houseOf(s, s.area).entry.x, 'not inside the door');
      const back = R.deserialize(R.serialize(s)).state;
      need(back.area === b.id && R.houseOf(back, back.area), 'a save inside a house does not load');
      const L = R.houseOf(s, s.area),
        ex = L.exit % R.W,
        ey = Math.floor(L.exit / R.W);
      need(R.move(s, ex - s.player.x, ey - s.player.y) && s.area === town, 'could not walk out of ' + b.id);
      need(s.player.x === b.door.ox && s.player.y === b.door.oy, 'not in the street before the door after walking out');
      need(!s.areas[b.id], 'a house left with nothing put down in it is kept in the save');
      s.godMode = true;
    }
  }
  need(
    worlds >= 20 && houses > 150 && rooms > houses * 1.5,
    'interiors: ' + worlds + ' towns, ' + houses + ' buildings, ' + rooms + ' rooms',
  );
}
// Rooms by use (C8.5): a temple's nave has its altar, the god's shrine on it and pews before it; a table has its
// seats and its places laid; small things stand where they belong, never loose in the middle of a floor; a rich
// dwelling has a dining room or a study; an abandoned house is broken, cobwebbed and old.
{
  let naves = 0,
    shrines = 0,
    tables = 0,
    seated = 0,
    loose = 0,
    smalls = 0,
    rich = 0,
    richRooms = 0,
    empties = 0,
    ruined = 0;
  for (let seed = 1; seed <= 16; seed++) {
    const s = R.newGame(seed);
    R.setGodMode(s, true);
    for (const p of R.places(s).filter((q) => q.group === 'Towns')) {
      R.jumpTo(s, p.id);
      if (!R.interiorsOn(s, s.area)) continue;
      for (const b of R.buildingsOf(s, s.area)) {
        const L = R.houseLayout(s, s.area, b),
          fixedAt = new Set(L.things.filter((t) => R.thingKind(t.k).fixed).map((t) => t.y * R.W + t.x));
        if (b.kind === 'temple') {
          naves++;
          const altar = L.things.find((t) => t.k === 'altar'),
            icon = L.things.find((t) => t.k === 'icon');
          if (altar && icon && icon.dom && icon.h > 0.5 && L.things.some((t) => t.k === 'pew')) shrines++;
          for (const t of L.things.filter((t) => t.k === 'holy')) need(t.of, 'a holy symbol in a temple is not of its god');
        }
        for (const t of L.things.filter((t) => t.k === 'table' && !t.old)) {
          tables++;
          const near = L.things.filter(
            (u) => ['chair', 'stool'].includes(u.k) && Math.hypot(u.x + u.px - t.x - t.px, u.y + u.pz - t.y - t.pz) < 1.6,
          );
          if (near.length >= 2) seated++;
        }
        for (const t of L.things) {
          if (R.thingKind(t.k).fixed || t.h > 0) continue;
          smalls++;
          const k = t.y * R.W + t.x;
          // on the floor: by a wall, or by the furniture it belongs to
          if (
            L.terrain[k] !== R.WALL &&
            ![k, k - 1, k + 1, k - R.W, k + R.W].some((q) => fixedAt.has(q) || L.terrain[q] === R.WALL)
          )
            loose++;
        }
        if (b.kind === 'house' && L.grade === 2 && L.rooms.length >= 3) {
          rich++;
          if (L.rooms.some((r) => ['dining', 'study'].includes(r.purpose))) richRooms++;
        }
        if (L.empty) {
          empties++;
          if (L.things.some((t) => ['cobweb', 'rubble', 'planks'].includes(t.k)) && L.things.filter((t) => !t.old).length <= 1)
            ruined++;
        }
      }
    }
  }
  need(naves >= 5 && shrines === naves, 'rooms: ' + shrines + ' of ' + naves + ' temples have an altar with the shrine and pews');
  need(tables > 50 && seated / tables > 0.8, 'rooms: only ' + seated + ' of ' + tables + ' tables have two seats or more');
  need(
    smalls > 200 && loose / smalls < 0.05,
    'rooms: ' + loose + ' of ' + smalls + ' small things loose in the middle of a floor',
  );
  need(!rich || richRooms / rich > 0.8, 'rooms: ' + richRooms + ' of ' + rich + ' rich houses have a dining room or a study');
  need(empties >= 3 && ruined === empties, 'rooms: ' + ruined + ' of ' + empties + ' abandoned houses look abandoned');
}
// Theft where people live but in no house of their own (houses: residents.test.js): in a cloud city, a merfolk hall or a
// floating town, taking a thing is seen and undone.
{
  let s = null;
  for (let seed = 1; seed <= 20 && !s; seed++) {
    const w = R.newGame(seed);
    R.setGodMode(w, true);
    for (const p of R.places(w).filter((p) => p.group === 'Above' || p.group === 'Water')) {
      R.jumpTo(w, p.id);
      if (R.thingsIn(w, w.area).some((x) => x.own && !R.thingKind(x.k).fixed)) {
        s = w;
        break;
      }
    }
  }
  need(s, 'nobody lives in the sky or on the water');
  s.godMode = false;
  const seen = [];
  R.on('caught', (st, d) => st === s && seen.push(d));
  const t = R.thingsLeft(s, s.area).find((x) => x.own && !R.thingKind(x.k).fixed),
    n = s.player.items.length;
  s.player.x = t.x;
  s.player.y = t.y;
  need(R.takeThing(s, t.id) && s.player.items.length === n && seen.length === 1 && seen[0].text, 'theft was not seen');
  need(
    R.thingsLeft(s, s.area).some((x) => x.id === t.id),
    'a thing put back is gone',
  );
  // things where nobody lives are nobody's
  for (let seed = 1; seed <= 3; seed++) {
    const w = R.newGame(seed);
    R.setGodMode(w, true);
    R.jumpTo(w, R.places(w).find((p) => p.group === 'Below').id);
    need(!R.thingsIn(w, w.area).some((x) => x.own), 'a dungeon has owned things');
  }
}
// Secret value: some old things are worth far more once a town's merchant has looked at them; never in a lived-in house.
{
  let found = null,
    old = 0,
    secrets = 0;
  for (let seed = 1; seed <= 8 && !found; seed++) {
    const s = R.newGame(seed);
    R.setGodMode(s, true);
    for (const p of R.places(s)) {
      if (p.group !== 'Below' && p.group !== 'Regions') continue;
      R.jumpTo(s, p.id);
      for (const t of R.thingsIn(s, s.area)) {
        if (t.old && !R.thingKind(t.k).fixed) old++;
        if (!t.sec) continue;
        secrets++;
        need(t.old && !t.own, 'a secret in a lived-in place');
        if (!found) found = { s, t, pid: p.id };
      }
    }
  }
  need(found && secrets > old * 0.01 && secrets < old * 0.1, 'secrets: ' + secrets + ' of ' + old + ' old things');
  const { s, t, pid } = found;
  R.jumpTo(s, pid);
  s.godMode = false;
  s.player.x = t.x;
  s.player.y = t.y;
  need(R.takeThing(s, t.id), 'could not take a secret');
  const it = s.player.items[s.player.items.length - 1],
    plain = R.itemName(it),
    low = R.itemValue(it);
  need(!it.known && R.secretOf(it), 'a secret is known on finding');
  // to a town, to the merchant
  s.godMode = true;
  R.jumpTo(s, R.places(s).find((p) => p.group === 'Towns').id);
  const f = R.findHere(s, 'shop');
  s.player.x = f.x;
  s.player.y = f.y;
  s.player.coin = 50;
  need(R.appraise(s, it.id), 'could not have a secret appraised');
  need(
    R.itemName(it) !== plain && R.itemValue(it) > low * 5,
    'appraised, a secret is still ' + R.itemName(it) + ' worth ' + R.itemValue(it),
  );
  need(!R.study(s, it.id), 'a thing could be studied');
}
// The look (commission 6, view only): built from layers of content/looks.js by src/view/look.js, which needs no screen.
async function lookChecks() {
  const L = await import('../src/view/look.js'),
    X = R.C.looks;
  let plain = 1;
  while (L.oddLook(plain, 'r1_1')) plain++; // a world and a country with no rare look
  const ctx = (o) =>
    Object.assign(
      {
        seed: plain,
        biome: 'x',
        climate: 'temperate',
        biomeSky: null,
        region: 'r1_1',
        year: '',
        trouble: '',
        cursed: false,
        rare: '',
        realm: null,
      },
      o,
    );
  const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  // every climate a biome can have has a look, and every year, rare country, trouble and fall of weather named is real
  for (const cl of R.C.biomeGen.climates) need(X.climates[cl.id], 'no look for the climate ' + cl.id);
  for (const b of ['salt', 'moor', 'taiga']) need(X.climates[X.biomeClimate[b]], 'no look for the biome ' + b);
  const ids = (list) => new Set(list.map((e) => e.id));
  const years = ids(R.C.year.common.concat(R.C.year.rare)),
    rares = ids(R.C.regionRares.list),
    kinds = ids(R.C.plots.kinds);
  for (const k in X.years) need(years.has(k), 'the look names a year that is not one: ' + k);
  for (const k in X.rares) need(rares.has(k), 'the look names a rare country that is not one: ' + k);
  for (const k in X.troubles) need(k === 'curse' || kinds.has(k), 'the look names a trouble that is not one: ' + k);
  for (const k in X.weather)
    need(['storm', 'rain', 'snow', 'dust', 'hail', 'ash', 'stars', 'fog'].includes(k), 'odd weather look ' + k);
  // the same world always looks the same; worlds differ (one's taiga steel blue, another's violet-grey)
  const a = L.lookFor(ctx({ climate: 'cold' }), 1, 0, null),
    b = L.lookFor(ctx({ climate: 'cold' }), 1, 0, null);
  need(L.toHex(a.zenith) === L.toHex(b.zenith), 'the same world rolled two looks');
  const zen = new Set();
  for (let seed = 1; seed <= 40; seed++) zen.add(L.toHex(L.lookFor(ctx({ seed, climate: 'cold' }), 1, 0, null).zenith));
  need(zen.size > 20, 'worlds do not vary their look: ' + zen.size + ' skies in 40 worlds');
  // the hour, the weather and the troubles each do what they say
  const day = L.lookFor(ctx(), 1, 0, null),
    night = L.lookFor(ctx(), 0, 0, null),
    dusk = L.lookFor(ctx(), 0.6, 1, null);
  need(lum(night.horizon) < lum(day.horizon) * 0.4, 'night is not dark');
  need(dusk.sun[2] < day.sun[2] - 0.15 && dusk.horizon[0] > dusk.horizon[2], 'dusk is not warm');
  const storm = L.lookFor(ctx(), 1, 0, 'rain');
  need(storm.sat < day.sat - 0.1 && storm.names.includes('Grey storm'), 'a storm is not grey');
  const cursed = L.lookFor(ctx({ cursed: true }), 1, 0, null);
  need(cursed.horizon[1] > cursed.horizon[2] + 0.05 && cursed.names.includes('Sickly green'), 'a cursed land is not green');
  // another world is drawn in a style of its own: two bands; and in a palette of its own
  const realm = L.lookFor(ctx({ realm: 99 }), 1, 0, null);
  need(Math.round(realm.bands) === 2 && realm.names.includes('Another book'), 'another world does not have its own style');
  const pals = new Set();
  for (let seed = 1; seed <= 60; seed++) pals.add(L.realmPalette(seed).name);
  need(pals.size >= X.realm.palettes.length - 1, 'other worlds roll only ' + pals.size + ' palettes');
  // rare looks come about as often as they should, and never to home
  let worlds = 0,
    countries = 0;
  for (let seed = 1; seed <= 2000; seed++) {
    const o = L.oddLook(seed, 'overworld');
    if (o) worlds++;
    else if (L.oddLook(seed, 'r2_3')) countries++;
  }
  need(worlds > 2000 * X.worldChance * 0.5 && worlds < 2000 * X.worldChance * 1.6, 'rare world looks: ' + worlds + ' in 2000');
  need(countries > 1900 * X.countryChance * 0.5 && countries < 1900 * X.countryChance * 1.6, 'rare country looks: ' + countries);
  // from a real world: its year and its great trouble are read
  const s = R.newGame(11),
    c = L.lookContext(R, s);
  need(
    c.year === s.year && c.trouble === R.mainPlot(s).kind && c.climate,
    'the look does not read the world: ' + JSON.stringify(c),
  );
  need(L.lookFor(c, 1, 0, null).names.length >= 1, 'a real world has no look');
}
// The score (commission 7, view only): src/view/score.js composes from content/music.js with no sound.
// The signs of the daykeepers' days (commission 14): one for each name, all different, seven by seven.
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../src/view/folk/glyph.js'), 'utf8'),
    signs = src.match(/'[#.|]{55}'/g) || [];
  need(
    signs.length === R.C.folk.days.names.length && new Set(signs).size === signs.length,
    'the days have ' + signs.length + ' signs',
  );
  need(
    signs.every((g) =>
      g
        .slice(1, -1)
        .split('|')
        .every((row) => row.length === 7),
    ),
    'a sign is not seven by seven',
  );
}
// Peoples and lands (commission 14): every people has lands it is at home in, and some it would never choose or where a town of
// theirs is stranger still, with a look and lines for each; about one world in fifty has such a town, and only one.
{
  const F = R.C.folk;
  for (const c of F.cultures) {
    const odd = Object.keys(c.odd || {});
    need(c.home.length && odd.length, c.id + ' names no home, or no impossible town');
    for (const l of c.no)
      need(c.odd[l], c.id + ' would never live in the ' + l + ' land, and has nothing to say for the town that does');
    for (const l of odd)
      need(
        F.lands[l] && c.odd[l].seen && c.odd[l].says.length > 1,
        c.id + ': the impossible town in the ' + l + ' land lacks words',
      );
    for (const l of [...c.home, ...c.stretch, ...c.no]) need(F.lands[l], c.id + ': no such land: ' + l);
    for (const l in F.lands)
      need(
        [c.home, c.stretch, c.no].filter((q) => q.includes(l)).length === 1,
        c.id + ' does not say once what it thinks of the ' + l + ' land',
      );
  }

  // (a town whose region has no room moves to the next one, where it may not be strange any more: then other people live in it)
  const strangeIn = (seed, set) => {
    const s = R.newGame(seed, null, set);
    return [s.town, ...(s.towns || [])].filter((t) => t && R.folkAt(s, t).odd).map((t) => R.folkAt(s, t));
  };
  const rooms =
    require('fs').readFileSync(require('path').join(__dirname, '../src/view/folk/inside.js'), 'utf8') +
    require('fs').readFileSync(require('path').join(__dirname, '../src/view/folk/inside-more.js'), 'utf8');
  for (const c of F.cultures)
    need(rooms.includes('\n  ' + c.id + '(I) {'), c.id + ' has no rooms of its own (view/folk/inside.js)');
  let some = 0;
  for (let i = 0; i < 150; i++) {
    const l = strangeIn(31000 + i);
    need(l.length < 2, 'two impossible towns in world ' + (31000 + i));
    some += l.length;
  }
  need(some <= 9, some + ' of 150 worlds have an impossible town');
  let asked = 0;
  for (const c of F.cultures)
    for (const land in c.odd) {
      const l = strangeIn(500 + land.length, { folk: c.id, land, odd: 1 });
      if (l.length)
        asked++,
          need(
            l[0].id === c.id && l[0].land === land && l[0].odd.says.length > 1,
            'asked for ' + c.id + ' in the ' + land + ' land, got ' + l[0].id + ' ' + l[0].land,
          );
    }
  need(asked >= 3, 'an impossible town asked for does not come');
}
// The plan of a town (commission 15): each people lays out its towns as it leans to; in every plan whoever has a trade has one door
// of their own, every door can be walked to, and the road and the gates come in by open streets. Off, or in an old world, the cross.
{
  const P = R.C.townPlans,
    W = R.W,
    plans = {};
  for (const c of R.C.folk.cultures) need(P.leans[c.id], 'town plans: ' + c.id + ' does not say how it lays out a town');
  for (const id in P.leans)
    for (const k in P.leans[id]) need(k === 'cross' || P.seen[k], 'town plans: nothing is said of a town laid out as ' + k);
  for (const z of R.C.townLife.sizes) need(P.houses[z.id], 'town plans: no number of houses for ' + z.id);
  for (let i = 0; i < 40; i++) {
    const s = R.newGame(52000 + i);
    for (const t of [s.town, ...(s.towns || [])]) {
      const id = t.id || 'town',
        m = R.mapOf(s, id),
        plan = s.areas[id].plan || 'cross',
        who = 'town plans: seed ' + (52000 + i) + ' ' + id + ' (' + plan + ')',
        bones = R.folkAt(s, t).parts.bones,
        bs = R.buildingsOf(s, id),
        seen = new Set([18 * W + 18]),
        todo = [...seen];
      plans[plan] = (plans[plan] || 0) + 1;
      need(P.leans[bones][plan] || plan === 'cross' || (s.areas[id].sort && R.C.townCorners.kinds.some((k) => k.id === s.areas[id].sort.id && k.plan === plan)), who + ': ' + bones + ' never lay out a town like that');
      if (plan === 'cross') continue;
      for (const k of ['elder', 'inn', 'shop', ...t.services])
        need(bs.filter((b) => b.kind === k).length === 1, who + ': ' + bs.filter((b) => b.kind === k).length + ' doors of ' + k);
      need(
        bs.some((b) => b.kind === 'house'),
        who + ': nobody only lives there',
      );
      const G = R.groundOf(s.areas[id]); // (a wall goes round its ground: C16.8)
      for (let k = Math.max(1, G.lo + 1); k < Math.min(W - 1, G.hi); k++)
        for (const q of [18 * W + k, k * W + 18]) need(m.terrain[q] !== R.WALL, who + ': a house in the middle of a main street');
      while (todo.length) {
        const q = todo.pop();
        for (const d of [1, -1, W, -W]) {
          const n = q + d;
          if (n < 0 || n >= W * W || (Math.abs(d) === 1 && Math.floor(n / W) !== Math.floor(q / W))) continue;
          if (m.terrain[n] !== R.WALL && !seen.has(n)) seen.add(n), todo.push(n);
        }
      }
      for (const b of bs) need(seen.has(b.door.oy * W + b.door.ox), who + ': no way to the door of a ' + b.kind);
    }
  }
  for (const k of ['cross', ...Object.keys(P.seen)])
    need(plans[k] > 5, 'town plans: ' + (plans[k] || 0) + ' towns laid out as ' + k);
}
async function scoreChecks() {
  // the beat the Afronauts' lamps swell to (commission 14): the music's own tempo, and never a flash
  const B = await import('../src/view/folk/beat.js'),
    now = performance.now;
  let t = 0;
  performance.now = () => t;
  need(Math.abs(B.SPB - 60 / R.C.music.dances.strut.tempo) < 1e-9, 'the lamps and the music do not share a beat');
  need(B.pulse() === 1, 'lamps swell where there is no beat');
  B.setBeat(true);
  let ups = 0,
    dir = 0,
    turn = B.pulse(),
    least = 9,
    most = 0;
  for (t = 0; t < 60000; t += 1000 / 60) {
    const v = B.pulse();
    (least = Math.min(least, v)), (most = Math.max(most, v));
    // a flash is a rise and fall of a tenth or more
    if (dir <= 0 && v > turn + 0.1) (dir = 1), ups++, (turn = v);
    else if (dir >= 0 && v < turn - 0.1) (dir = -1), (turn = v);
    else if (dir > 0 ? v > turn : v < turn) turn = v;
  }
  need(
    ups / 60 < 1 && least > 0.6 && most < 1.15,
    'the lamps flash: ' + ups + ' a minute, ' + least.toFixed(2) + ' to ' + most.toFixed(2),
  );
  B.setBeat(false);
  performance.now = now;
  const S = await import('../src/view/score.js'),
    X = R.C.music;
  for (const k in X.places) {
    const p = X.places[k];
    need(X.dances[p.dance], 'music: ' + k + ' names no dance');
    need(X.modes[p.mode], 'music: ' + k + ' names no mode');
    need(['harpsichord', 'lute', 'bell', 'organ', 'pipe', 'wah', 'reed', 'log', 'glass', 'harp', 'pan'].includes(p.voice), 'music: ' + k + ' has an unknown voice'); // prettier-ignore
  }
  for (const k in X.dances)
    for (const c of X.dances[k].cells) {
      const d = X.dances[k];
      need(c.reduce((a, u) => a + Math.abs(u), 0) === d.beats * d.sub, 'music: a ' + k + ' rhythm does not fill its bar');
    }
  // a place's theme is its own (the same each time), different places differ, and it falls back along its key
  const sig = (key) => JSON.stringify(S.themeOf(X, key).shapes);
  need(sig('town:city') === sig('town:city'), 'a theme is not the same twice');
  const keys = ['town:city', 'town:hamlet', 'land:cold:day:taiga', 'land:cold:day:x9', 'deep:crypt', 'sea:merhall', 'fight'];
  need(new Set(keys.map(sig)).size === keys.length, 'two places share a theme');
  need(S.placeOf(X, 'town:city:salt') === X.places['town:city'] && S.placeOf(X, 'nowhere') === X.places.land, 'fallback');
  // a people's tune (commission 16): one to a town, on the other parent's instrument where there are two, quicker at a feast and slower at a burial
  {
    const sound = require('fs').readFileSync(require('path').join(__dirname, '../src/view/sound.js'), 'utf8');
    for (const v of ['reed', 'log', 'glass', 'harp', 'pan'])
      need(new RegExp('^  ' + v + '(:|\\()', 'm').test(sound), 'music: nothing plays the ' + v);
    const f = S.makeTune(X, 'feast:curves+domes:town', 7),
      d = S.makeTune(X, 'burial:curves+domes:town', 7),
      own = S.makeTune(X, 'folk:curves:town', 7);
    need(
      f.place.voice === X.places['folk:domes'].voice && own.place.voice === X.places['folk:curves'].voice,
      'music: the wrong instrument',
    );
    need(sig('feast:curves+domes:town') === sig('folk:curves:town') && sig('burial:curves:town') === sig('folk:curves:town'), 'music: another tune at a feast'); // prettier-ignore
    need(
      S.nextBar(f).spb < S.nextBar(own).spb && S.nextBar(d).spb > 1.3 * S.nextBar(own).spb,
      'music: a feast no quicker than a burial',
    );
  }
  // tunes play: notes in range, a bar fills its beats, the towns are on the harpsichord, the tune varies as it repeats
  for (const k of Object.keys(X.places).concat([
    'land:hot:night:salt',
    'elsewhere:r2',
    'feast:curves+domes:town',
    'burial:finders:town',
  ])) {
    const tu = S.makeTune(X, k, 7);
    let n = 0;
    const firsts = [];
    for (let b = 0; b < 64; b++) {
      const bar = S.nextBar(tu);
      need(bar.spb > 0.2 && bar.spb < 1.5, 'music: ' + k + ' tempo');
      for (const x of bar.notes) {
        n++;
        need(
          x.m >= 24 && x.m <= 100 && x.t >= 0 && x.t + x.d <= bar.beats + 1e-6 && x.d > 0,
          'music: a bad note in ' + k + ': ' + JSON.stringify(x),
        );
      }
      if (b % 16 === 0) firsts.push(JSON.stringify(bar.notes.filter((x) => x.voice === tu.place.voice).map((x) => x.m)));
    }
    need(n > 40, 'music: ' + k + ' hardly plays (' + n + ' notes in 64 bars)');
    need(new Set(firsts).size > 1, 'music: ' + k + ' never varies');
  }
  need(
    X.places['town:city'].voice === 'harpsichord' && X.dances[X.places['town:city'].dance].beats === 3,
    'the city has no minuet',
  );
  for (const e of ['discovery', 'win', 'death']) need(S.eventPiece(X, e, 3).length >= 6, 'music: no piece for ' + e);
}
// Ground with character (C8.3, view only): which of the eight kinds a point of land is.
async function groundChecks() {
  const G = await import('../src/view/grounds.js'),
    k = (hex, steep, ctx) => {
      const c = { r: ((hex >> 16) & 255) / 255, g: ((hex >> 8) & 255) / 255, b: (hex & 255) / 255 },
        out = G.kindsOf(
          c,
          steep || 0,
          Object.assign({ forest: 0, water: 0, special: 0, spec: 'earth', cold: false }, ctx),
          new Float32Array(8),
        );
      need(Math.abs(out.reduce((a, b) => a + b, 0) - 1) < 1e-5, 'ground: weights do not sum to 1');
      return G.KINDS[out.indexOf(Math.max(...out))];
    };
  need(k(0x6f9a4a) === 'grass', 'ground: green is not grass');
  need(k(0xdccfa6) === 'sand', 'ground: pale warm is not sand');
  need(
    k(0xf1ecdf) === 'crust' && k(0xf1ecdf, 0, { cold: true }) === 'snow',
    'ground: pale is not salt where hot, snow where cold',
  );
  need(k(0x7a5a3a) === 'earth', 'ground: brown is not earth');
  need(k(0x6f9a4a, 0.9) === 'rock', 'ground: a cliff is not rock');
  need(k(0x6f9a4a, 0, { special: 1, spec: 'mud' }) === 'mud', 'ground: a bog is not mud');
  const spec = (id) => G.specialKind(R.byId(R.C.biomes, id));
  // roads (C8.4): a staircase of road tiles becomes one smooth line near the tiles, none inside a town's block
  const RD = await import('../src/view/roads.js'),
    EW = R.W + 4,
    road = new Uint8Array(EW * EW),
    tiles = [];
  for (let k = 0; k < 14; k++) tiles.push([4 + Math.ceil(k / 2), 6 + Math.floor(k / 2)]); // a diagonal, as the rules lay one
  for (let x = 20; x <= 30; x++) tiles.push([x, 20]); // and a straight road into a town at (30, 20)
  for (const [x, y] of tiles) road[(y + 2) * EW + x + 2] = 1;
  const lines = RD.roadLines({ land: { road, sites: [{ x: 28, y: 20, st: { kind: 'town' } }] } }),
    tc = (t) => (t + 0.5) * 28 - (R.W * 28) / 2;
  need(lines.length === 2, 'roads: ' + lines.length + ' lines for two roads');
  for (const ln of lines)
    for (const p of ln.pts) {
      const d = Math.min(...tiles.map(([x, y]) => Math.hypot(tc(x) - p.x, tc(y) - p.z)));
      need(d < 20, 'roads: a point of a line is ' + d.toFixed(1) + ' m from its tiles');
      need(!(p.x > tc(25.5) && Math.abs(p.z - tc(20)) < 20), "roads: a road runs into a town's block");
    }
  const diag = lines.find((l) => l.pts.length > 40);
  need(diag, 'roads: the diagonal was not smoothed');
  need(spec('salt') === 'crust' && spec('moor') === 'mud' && spec('taiga') === 'snow', 'ground: special grounds read wrong');
}
// The land (C15.1, view only): the shape laid over the hills is gentle where it must be, the same each time, and never far from the plain height.
async function landChecks() {
  const F = await import('../src/view/land/form.js'),
    EW = R.W + 4,
    n = EW * EW,
    bump = (per, salt) => (x, z) => 0.5 + 0.5 * Math.sin(x / (3 + per) + salt) * Math.cos(z / (4 + per) - salt),
    at = (g) => (x, z) => {
      const i = Math.max(0, Math.min(EW - 1, Math.floor(x / 28 + EW / 2))),
        j = Math.max(0, Math.min(EW - 1, Math.floor(z / 28 + EW / 2)));
      return g[j * EW + i];
    },
    road = new Uint8Array(n),
    mid = Math.floor(EW / 2);
  for (let y = 0; y < EW; y++) road[y * EW + mid] = 1;
  for (const climate in F.FORMS) {
    const make = () => {
        const g = F.landForm({
          land: { biomes: [{ id: 'x', parts: { climate } }], biome: new Uint8Array(n), road },
          EW,
          noise: bump,
          field: at,
        });
        let r;
        do r = g.next();
        while (!r.done);
        return r.value;
      },
      form = make(),
      again = make(),
      most = F.FORMS[climate].gully * 1.5 + F.FORMS[climate].step + 8;
    let off = 0,
      onRoad = 0;
    for (let k = 0; k < 900; k++) {
      const x = ((k * 37) % (EW * 28)) - EW * 14,
        z = ((k * 101) % (EW * 28)) - EW * 14,
        l = (k % 20) / 10,
        h = l * 40,
        y = form(x, z, l, h);
      need(Number.isFinite(y) && y === again(x, z, l, h), 'the land: ' + climate + ' is not the same twice, or no number');
      off = Math.max(off, Math.abs(y - h));
      if (k % 20 < 3) onRoad = Math.max(onRoad, Math.abs(form(14, z, l, h) - h));
    }
    need(off > 0.8 && off < most, 'the land: ' + climate + ' is shaped by ' + off.toFixed(1) + ' m, of at most ' + most);
    need(onRoad < 1.5, 'the land: ' + climate + ' heaves its roads by ' + onRoad.toFixed(1) + ' m');
  }
}
// The strange countries (C15.6, view only): everything that stands in one exists, is of a trait the rules know, and is not too costly to draw.
async function strangeChecks() {
  const out = require('path').join(__dirname, '../build/strange.cjs');
  require('esbuild').buildSync({
    stdin: {
      contents: `export { HERE, wonderModel } from './src/view/land/strange.js'; export { WONDERS } from './src/view/land/wonders.js'; export { MORE } from './src/view/land/oddplaces.js'; export { PARTS } from './src/view/levelparts.js';`,
      resolveDir: require('path').join(__dirname, '..'),
    },
    bundle: true,
    format: 'cjs',
    platform: 'node',
    outfile: out,
    logLevel: 'error',
  });
  const { HERE, WONDERS, wonderModel, MORE, PARTS } = require(out),
    known = JSON.stringify([R.C.regionRares, R.C.biomeGen, R.C.realms]),
    used = new Set();
  // the places in the sky and under the sea have more to dress them with, all of it real
  const places = [...R.C.sky.kinds, ...R.C.sea.kinds].map((k) => k.id);
  for (const id in MORE) {
    need(places.includes(id), 'strange countries: no such place as ' + id);
    for (const [name] of MORE[id].props) need(PARTS[name], 'strange countries: no ' + name + ' for ' + id);
  }
  for (const of in HERE) {
    need(known.includes('"' + of + '"'), 'strange countries: the rules know of no ' + of);
    for (const [name, often, lo, hi] of HERE[of]) {
      need(WONDERS[name], 'strange countries: no ' + name + ' for ' + of);
      need(
        often > 0 && often <= 0.15 && lo <= hi,
        'strange countries: ' + name + ' in ' + of + ' is too common, or its sizes are the wrong way round',
      );
      used.add(name);
    }
  }
  for (const r of R.C.regionRares.list) need(HERE[r.id], 'strange countries: nothing stands in a ' + r.id + ' country');
  for (const name in WONDERS) {
    need(used.has(name), 'strange countries: ' + name + ' stands nowhere');
    for (const d of [1, 0]) {
      const g = wonderModel(name, { leaf: 0x6a8a4a, stone: 0x9a948a }, d),
        p = g.attributes.position.array,
        tris = p.length / 9;
      need(p.every(Number.isFinite), 'strange countries: ' + name + ' has a point that is nowhere');
      need(tris < (d ? 9000 : 1500), 'strange countries: ' + name + (d ? '' : ' far off') + ' has ' + tris + ' triangles');
    }
  }
}
// Running water (C15.7, view only): a river goes downhill, falls only where it may, and never stands higher than it did.
async function streamChecks() {
  const out = require('path').join(__dirname, '../build/streams.cjs');
  require('esbuild').buildSync({
    entryPoints: [require('path').join(__dirname, '../src/view/land/streams.js')],
    bundle: true,
    format: 'cjs',
    platform: 'node',
    outfile: out,
    logLevel: 'error',
  });
  const { streamsOf } = require(out),
    TS = 28,
    HALF = (R.W * TS) / 2,
    MARGIN = 2,
    EW = R.W + MARGIN * 2,
    grid = () => new Float32Array(EW * EW),
    wk = new Uint8Array(EW * EW),
    wl = grid(),
    X = 20;
  // straight down the map, level but for a drop of two metres at row 15 and another, under a road, at row 28
  for (let y = 0; y < EW; y++) (wk[y * EW + X] = 1), (wl[y * EW + X] = 10 - y * 0.02 - (y > 15 ? 2 : 0) - (y > 28 ? 2 : 0));
  for (let y = 0; y < EW; y++) for (const d of [-2, -1, 1, 2]) wl[y * EW + X + d] = wl[y * EW + X];
  const field = (g) => (x, z) => {
      const fx = Math.max(0, Math.min(EW - 1.001, (x + HALF) / TS - 0.5 + MARGIN)),
        fz = Math.max(0, Math.min(EW - 1.001, (z + HALF) / TS - 0.5 + MARGIN)),
        i = Math.floor(fx),
        j = Math.floor(fz),
        a = fx - i,
        b = fz - j;
      return (
        (g[j * EW + i] * (1 - a) + g[j * EW + i + 1] * a) * (1 - b) +
        (g[(j + 1) * EW + i] * (1 - a) + g[(j + 1) * EW + i + 1] * a) * b
      );
    },
    st = streamsOf({ EW, MARGIN, wk, deepT: grid(), wl, field, barred: (e) => Math.floor(e / EW) === 28 }),
    before = field(wl);
  need(st.falls.length === 1, 'running water: ' + st.falls.length + ' falls where one should be');
  const f = st.falls[0];
  if (!f) return;
  need(Math.abs(f.up - f.dn - 2) < 0.1, 'running water: a fall of ' + (f.up - f.dn) + ' m where the river drops 2');
  let was = 1e9;
  for (let s = -40; s <= 60; s += 0.5) {
    const h = st.level(f.x, f.z + s);
    need(h <= before(f.x, f.z + s) + 1e-3, 'running water: it stands above its banks ' + s + ' m from a fall');
    need(h <= was + 1e-3, 'running water: it climbs ' + s + ' m from a fall');
    need(st.pool(f.x, f.z + s) >= 0, 'running water: a pool that is a hump');
    was = h;
  }
  need(f.up - st.level(f.x, f.z + 4) > 1.9, 'running water: the fall is a slope');
  const run = st.run(f.x, f.z + 60, [0, 0, 0]);
  need(run[1] > 0.1 && Math.abs(run[0]) < 0.05, 'running water: the current does not go down the river: ' + run);
}
// Countries (C15.8, view only): every biome is drawn as a country, and the three written by hand each as their own.
async function countryChecks() {
  const path = require('path'),
    out = path.join(__dirname, '../build/country.cjs');
  require('esbuild').buildSync({
    entryPoints: [path.join(__dirname, '../src/view/land/country.js')],
    bundle: true,
    format: 'cjs',
    platform: 'node',
    outfile: out,
    logLevel: 'error',
  });
  const { climateOf, countryOf, rowOf } = require(out),
    own = ['salt', 'moor', 'taiga'];
  for (const id of own) {
    const b = R.byId(R.C.biomes, id);
    need(b && countryOf(b) === id, 'countries: ' + id + ' is drawn as ' + (b && countryOf(b)));
    need(rowOf({ temperate: 1, [climateOf(b)]: 2 }, id) === 2, 'countries: ' + id + ' has nothing to stand in for it');
    need(rowOf({ temperate: 1, [climateOf(b)]: 2, [id]: 3 }, id) === 3, 'countries: ' + id + ' does not use its own row');
  }
  for (const c of R.C.biomeGen.climates) {
    need(countryOf({ id: 'g1_1', parts: { climate: c.id } }) === c.id, 'countries: a made biome is not drawn by its climate');
    need(!own.includes(c.id), 'countries: a climate shares its name with a country: ' + c.id);
  }
}
// What a town has in common (commission 15): every people has a well, a gate's arch and an answer from every land; and every
// impossible town lists parts that exist (oddparts.js), each with a choice that exists, and no two towns the same.
async function commonsChecks() {
  const path = require('path'),
    out = path.join(__dirname, '../build/commons.cjs');
  require('esbuild').buildSync({
    stdin: {
      contents: `export { ARCH, BANK, DRESS, WELL } from './src/view/folk/commons.js'; export { KEPT, PARTS, SHOWN, STUFFS } from './src/view/folk/oddparts.js'; export { oddHas } from './src/view/folk/oddlook.js';`,
      resolveDir: path.join(__dirname, '..'),
    },
    bundle: true,
    format: 'cjs',
    platform: 'node',
    outfile: out,
    logLevel: 'error',
  });
  const { ARCH, BANK, DRESS, WELL, KEPT, PARTS, SHOWN, STUFFS, oddHas } = require(out),
    F = R.C.folk,
    seen = {},
    used = new Set(),
    choice = { museum: ['show', SHOWN], underglass: ['of', KEPT], carved: ['of', STUFFS], blocks: ['of', STUFFS] };
  for (const l in F.lands) need(DRESS[l] && BANK[l], 'commons: the ' + l + ' land has nothing to say to a well or a wall');
  for (const c of F.cultures) {
    need(WELL[c.id] && ARCH[c.id], 'commons: ' + c.id + ' has no well or no arch');
    for (const l in c.odd) {
      const who = c.id + ' in the ' + l + ' land',
        parts = c.odd[l].parts || [],
        key = JSON.stringify(parts);
      need(parts.length, 'impossible towns: nothing to see of ' + who);
      need(!seen[key], 'impossible towns: ' + who + ' is just like ' + seen[key]);
      seen[key] = who;
      for (const p of parts) {
        const [id, o] = typeof p === 'string' ? [p, {}] : p,
          ask = choice[id];
        used.add(id);
        need(PARTS[id], 'impossible towns: ' + who + ' wants "' + id + '", which nobody has made');
        need(oddHas({ odd: c.odd[l] }, id), 'impossible towns: ' + who + ' cannot tell that it has ' + id);
        if (ask) need(ask[1][o[ask[0]]], 'impossible towns: ' + who + ': no ' + id + ' of ' + o[ask[0]]);
        if (PARTS[id] && PARTS[id].canals)
          need(c.id === 'daykeepers', 'impossible towns: ' + who + ' has no canals for its ' + id);
      }
    }
  }
  for (const id in PARTS) need(used.has(id), 'impossible towns: nobody uses ' + id);
}
lookChecks()
  .catch((e) => errs.push('the look: ' + (e.stack || e)))
  .then(() => groundChecks())
  .catch((e) => errs.push('the ground: ' + (e.stack || e)))
  .then(() => landChecks())
  .catch((e) => errs.push('the land: ' + (e.stack || e)))
  .then(() => strangeChecks())
  .catch((e) => errs.push('the strange countries: ' + (e.stack || e)))
  .then(() => countryChecks())
  .catch((e) => errs.push('countries: ' + (e.stack || e)))
  .then(() => commonsChecks())
  .catch((e) => errs.push('what a town has in common: ' + (e.stack || e)))
  .then(() => streamChecks())
  .catch((e) => errs.push('running water: ' + (e.stack || e)))
  .then(() => scoreChecks())
  .catch((e) => errs.push('the score: ' + (e.stack || e)))
  .then(() => {
    if (errs.length) {
      console.log('piece problems:\n  ' + errs.join('\n  '));
      process.exit(1);
    }
    console.log(
      'pieces ok: year, rolled gods, artifacts, rare regions, creature specials, exotics, towns, errands, odd weather, generated biomes, odd levels, relic natures, lairs, far finds, town life, roster, plot, hamlets, steads, tiers, world size, more towns, crafting, trade, the look, the ground, the land, strange countries, running water, countries, the commons, town plans, the score, things, interiors, rooms, theft, secrets',
    );
  });
