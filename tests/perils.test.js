// Commission 12, part three: the troubles of the journey. Signs are true, the odds told in words are the odds, nothing
// kills somebody who came to it whole, there is always a way out, what is drawn follows from the seed, a save in the
// middle of any of it loads, and with their switches off nothing of them is left.
const { Rules: R } = require('./lib');
const errs = [],
  done = [];
const need = (c, m) => c || (errs.length < 30 && errs.push(m));
let a0 = 777;
const rnd = () => ((a0 = (a0 * 16807) % 2147483647) - 1) / 2147483646;
const W = R.W;
let heardOf = () => {},
  begins = () => {};
R.on('momentAnswered', (s, d) => heardOf(d));
R.on('momentBegun', (s, d) => begins(d));
const fresh = (seed, off) => {
  const s = R.newGame(seed, off || {});
  R.setCharacter(s, R.makeChar(rnd, s));
  return s;
};
const word = (p) => R.C.encounters.odds.find(([at]) => p >= at)[1];
const MOMENTS = Object.assign({}, R.C.hazards.moments, R.C.plans.moments);

// 1. The content: every answer is well formed, and every stage has a way out that anybody has.
for (const id in MOMENTS) {
  const M = MOMENTS[id];
  need(M.last && M.last.over && M.last.text, id + ' has no end');
  M.answers.forEach((a) => {
    need(a.yes && a.yes.text && (a.yes.over || a.yes.stage || a.yes.drop), id + '/' + a.id + ': yes changes nothing');
    need(a.sure || (a.no && a.no.text), id + '/' + a.id + ': no words for no');
    if (a.yes.ill || (a.no && a.no.ill)) need(R.C.ills.list[a.yes.ill || a.no.ill], id + ': no such illness');
  });
  M.stages.forEach((_, n) => {
    const free = M.answers.filter(
      (a) => !a.needs && a.base + ((a.at || {})[n] || 0) > 0 && !(a.cost && Object.keys(a.cost).some((k) => k !== 'stamina')),
    );
    need(
      free.length >= (n + 1 < M.stages.length || M.stages.length < 3 ? 2 : 1) - (M.answers.some((a) => a.sure) ? 1 : 0),
      id + ' at ' + n + ': only ' + free.length + ' ways out for somebody with nothing',
    );
  });
}

// 2. The odds words are what happens, and nobody whole is killed; every state on the way saves and loads.
{
  const s0 = fresh(5),
    text = R.serialize(s0),
    tally = {},
    used = {};
  let tries = 0,
    saves = 0;
  for (const id in MOMENTS)
    for (let i = 0; i < 130; i++) {
      const s = R.deserialize(text).state,
        p = s.player;
      s.time = 3000 + 37 * i;
      s.rng = (i * 7919 + id.length * 104729) >>> 0;
      Object.assign(p, {
        stamina: 25 + rnd() * 70,
        water: 1 + rnd() * 5,
        fuel: Math.floor(rnd() * 4),
        warmth: 70,
        coin: Math.floor(rnd() * 20),
      });
      p.hp = p.hpMax;
      p.mats = { herbs: Math.floor(rnd() * 3) };
      if (rnd() < 0.3) p.items.push({ id: 90003, base: 'staff', known: true });
      if (rnd() < 0.4 && !p.items.some((i) => i.eq === 'cloak'))
        p.items.push({ id: 90004, base: 'cloak', known: true, eq: 'cloak' });
      if (rnd() < 0.4) p.items.push({ id: 90001, base: 'rope', known: true });
      if (id !== 'asked') s.plan = null;
      else s.plan = { id: 'need', t: s.time, case: 'shaft', at: [s.area, p.x + 3, p.y], by: s.time + 300 };
      need(R.startMoment(s, id, {}), id + ' did not begin');
      for (let t = 0; t < 40 && s.moment && !s.over; t++) {
        const v = R.momentView(s),
          btn = R.actions(s);
        need(v && v.tell && !/[{}]|undefined|null/.test(v.tell + v.name), id + ': bad words: ' + (v && v.tell));
        need(
          btn.length >= 1 && btn.every((b) => b.id === 'answerMoment' && !/[{}]|undefined/.test(b.label + b.hint)),
          id + ' at ' + s.moment.n + ': bad buttons',
        );
        need(btn.filter((b) => !b.more).length <= 4, id + ': more than four buttons');
        if (i % 9 === 0) {
          const back = R.deserialize(R.serialize(s)).state;
          saves++;
          need(
            back && back.moment && JSON.stringify(R.actions(back)) === JSON.stringify(btn),
            id + ': a save in the middle of it comes back different',
          );
        }
        const b = btn[Math.floor(rnd() * btn.length)];
        let heard = null;
        const n = s.moment.n;
        heardOf = (d) => (heard = d);
        need(R.answerMoment(s, b.arg), id + '/' + b.arg + ' did nothing');
        need(heard && heard.n === n, 'not heard of');
        if (b.p < 1) {
          const k = word(b.p);
          need(b.hint.startsWith(k), id + '/' + b.arg + ' says ' + b.hint + ' at ' + b.p);
          (tally[k] = tally[k] || [0, 0, 0])[0]++;
          tally[k][1] += heard.ok ? 1 : 0;
          tally[k][2] += b.p;
        }
        (used[id] = used[id] || {})[b.arg] = 1;
        tries++;
      }
      need(!s.moment || s.over, id + ' does not end');
      need(!s.over, id + ' killed somebody who came to it whole: ' + JSON.stringify(s.over));
    }
  for (const k in tally) {
    const [n, ok, p] = tally[k];
    if (n > 80)
      need(
        Math.abs(ok / n - p / n) < 0.075,
        '"' + k + '" came true ' + Math.round((100 * ok) / n) + '%, and says ' + Math.round((100 * p) / n) + '%',
      );
  }
  for (const id in MOMENTS) for (const a of MOMENTS[id].answers) need(used[id][a.id], id + ': nobody could ever answer ' + a.id);
  // somebody with nothing left at all still has an answer, at every stage, whatever the hour
  for (const id in MOMENTS)
    MOMENTS[id].stages.forEach((_, n) => {
      const s = R.deserialize(text).state;
      Object.assign(s.player, { stamina: 0, water: 0, fuel: 0, warmth: 0, coin: 0, hp: 1, items: [], mats: {} });
      s.weather.storm = true;
      if (id === 'asked')
        s.plan = { id: 'need', t: s.time, case: 'shaft', at: [s.area, s.player.x + 3, s.player.y], by: s.time + 300 };
      R.startMoment(s, id, {});
      s.moment.n = n;
      need(R.actions(s).length >= 1, id + ' at ' + n + ': a trap for somebody with nothing left');
    });
  done.push(tries + ' answers to ' + Object.keys(MOMENTS).length + ' moments, ' + saves + ' saves in the middle');
}

// 3. Walking about: bad ground is told from the next tile before anybody who can see steps on it, and only there does it
// strike; a river tells before it rises; fog is foretold; the same land is the same after loading.
{
  let steps = 0,
    struck = 0,
    foretold = 0,
    blind = 0,
    lost = 0,
    right = 0,
    fogs = 0;
  for (let k = 0; k < 16; k++) {
    const s = fresh(300 + k, { plans: true, encounters: true });
    let last = 0,
      begun = null;
    begins = (d) => (begun = d);
    for (let n = 0; n < 420 && !s.over; n++) {
      const p = s.player;
      Object.assign(p, { water: 5, warmth: 90, stamina: 90, hp: p.hpMax });
      p.wounds = [];
      if (s.combat) {
        // (this walk is not about creatures: look about, as one does when they have gone)
        s.combat = null;
        R.survey(s) || R.rest(s);
        continue;
      }
      if (s.moment) {
        R.answerMoment(s, R.actions(s)[0].arg);
        continue;
      }
      if (!R.inOverworld(s)) {
        if (!R.leaveTown(s)) break;
        continue;
      }
      if (rnd() < 0.2) last = Math.floor(rnd() * 4);
      const [dx, dy] = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ][last],
        x = p.x + dx,
        y = p.y + dy,
        inside = x >= 0 && y >= 0 && x < W && y < W,
        couldSee = !s.weather.storm && !R.fogNow(s) && !R.groundHere(s).blind && !R.siteHere(s),
        area = s.area,
        key = s.area + ':' + (y * W + x),
        knew = !!(s.haz && s.haz.seen[key]),
        was = R.lostNow(s);
      begun = null;
      if (n > 0 && inside && couldSee && s.haz && s.haz.now && !(s.haz.now[1] === p.x && s.haz.now[2] === p.y)) continue;
      if (!R.move(s, dx, dy)) {
        last = Math.floor(rnd() * 4);
        continue;
      }
      steps++;
      if (begun) {
        struck++;
        const h = MOMENTS[begun.id];
        need(!!h, 'no such moment');
        if (['ice', 'sand', 'rock'].includes(begun.id)) {
          if (!couldSee || !inside || n < 2) blind++;
          else {
            // thin ice may have softened since you looked: then it was not bad when you stood beside it
            const wasBad = R.hazardAt(s, area, y * W + x, s.time - 90);
            need(knew || !wasBad, begun.id + ' without a sign at ' + key + ' on step ' + n + ' of ' + (300 + k));
            if (knew) foretold++;
          }
        }
      }
      if (!was && R.lostNow(s)) {
        lost++;
        need(s.way.warned, 'lost without a warning');
        need(R.blindBy(s), 'lost with everything in sight');
      }
      if (was && !R.lostNow(s)) right++;
      if (R.fogNow(s)) fogs++;
      const then = R.lostNow(s) && was && R.seenThen(s, s.area);
      if (R.siteHere(s) && then && then[s.player.y * W + s.player.x])
        need(
          !R.lostNow(s) || s.combat || s.moment,
          'lost at a place one knows: ' + R.siteHere(s).kind + ' ' + (300 + k) + '/' + n,
        );
    }
    if (s.over) need(false, 'somebody whole died of ' + s.over.cause);
    const back = R.deserialize(R.serialize(s)).state;
    need(
      JSON.stringify(R.hazardsNear(back, 6)) === JSON.stringify(R.hazardsNear(s, 6)),
      'the bad ground is elsewhere after loading',
    );
    need(R.fogNow(back) === R.fogNow(s) && !!R.lostNow(back) === !!R.lostNow(s), 'fog or being lost does not survive loading');
  }
  need(struck > 40 && foretold > 15, 'bad ground struck only ' + struck + ' times, foretold ' + foretold);
  need(lost > 5 && right >= lost - 16, 'lost ' + lost + ' times, and right again ' + right);
  done.push(
    steps +
      ' steps: bad ground ' +
      struck +
      ' (' +
      foretold +
      ' seen first, ' +
      blind +
      ' unseen in fog, storm or wood), lost ' +
      lost +
      ', right again ' +
      right +
      ', in fog ' +
      fogs,
  );
}

// 4. Rivers rise and fires burn when and where they are said to.
{
  let floods = 0,
    fires = 0,
    days = 0;
  for (let seed = 1; seed < 40; seed++) {
    const s = R.newGame(seed);
    for (let day = 2; day < 12; day++) {
      days++;
      const f = R.floodOf(s, 'overworld', day);
      if (f) {
        floods++;
        const i = s.terrain.findIndex((t, j) => t === 4 && !s.sites[j] && !s.road[j]);
        if (i >= 0) {
          const g = R.hazardAt(s, 'overworld', i, f.from + 10),
            b = R.hazardAt(s, 'overworld', i, f.from - 5);
          need(g && (g.kind === 'flood' || g.kind === 'fire'), 'a river did not rise when it was said to');
          need(!b || b.kind !== 'flood', 'a river rose before its time');
        }
      }
      const noon = day * 1440 - 360 + 16 * 60,
        q = R.fireNow(s, 'overworld', noon);
      if (q) {
        fires++;
        for (const i of q.reach.keys()) {
          need([0, 1, 3].includes(s.terrain[i]) && !s.sites[i] && !s.road[i], 'fire on ground that does not burn');
          if (R.alight(q, i, noon)) need(R.hazardAt(s, 'overworld', i, noon).kind === 'fire', 'a flame that is not a fire');
        }
        need(q.reach.size < 420, 'a fire that covers the country');
      }
    }
  }
  need(floods > 5 && fires > 5, 'floods ' + floods + ', fires ' + fires);
  done.push('floods on ' + floods + ' and fires on ' + fires + ' of ' + days + ' days');
}

// 5. Illness: always a sign first; what ends it ends it; and it can only kill somebody who walks on with it.
{
  const E = R.C.ills.exposure;
  for (const k in E) {
    const s = fresh(9),
      n0 = s.log.length;
    let signed = 0;
    for (let m = 0; m < E[k].at * 3 && !R.illsOf(s).length; m += 20) {
      R.expose(s, k, 20);
      if (!signed && s.log.some((l) => l.msg === E[k].sign)) signed = m + 20;
    }
    need(signed && R.illsOf(s)[0] && R.illsOf(s)[0].id === E[k].ill, k + ' never makes anybody ill, or gives no sign');
    need(s.log.length >= n0 + 2, k + ' says nothing');
  }
  const ill = (id) => {
    const s = fresh(9);
    Object.assign(s.player, { water: 6, fuel: 5, warmth: 90, stamina: 60, mats: { herbs: 2 } });
    R.fallIll(s, id);
    return s;
  };
  let s = ill('fever');
  need(R.actions(s).some((a) => a.id === 'brewHerbs') && R.brewHerbs(s) && !R.illsOf(s).length, 'herbs do not end a fever');
  s = ill('sun');
  need(R.actions(s).some((a) => a.id === 'soakHead') && R.soakHead(s) && !R.illsOf(s).length, 'water over the head does nothing');
  s = ill('feet');
  need(R.fire(s) && !R.illsOf(s).length, 'a fire does not warm the feet');
  s = ill('ankle');
  s.player.items.push({ id: 90002, base: 'bandage', known: true });
  need(R.useItem(s, 90002) && !R.illsOf(s).length, 'a bandage does not bind an ankle');
  s = ill('fever');
  s.player.hp = s.player.hpMax;
  for (let h = 0; h < 10 && !s.over; h++) (s.player.water = 6), (s.combat = null), R.rest(s);
  need(!s.over && s.player.hp >= s.player.hpMax - 1, 'a fever wears down somebody who lies still');
  const plain = R.stat(fresh(9), 'moveTime', 100);
  need(R.stat(ill('ankle'), 'moveTime', 100) > plain, 'an ankle does not slow');
  done.push(Object.keys(E).length + ' ways to fall ill, each with a sign');
}

// 6. People with plans: they come on some days, one at a time; what was taken can be had back; saying no costs nothing.
{
  const came = {};
  let robbed = 0,
    backAgain = 0,
    saved = 0;
  for (let k = 0; k < 36; k++) {
    const s = fresh(700 + k, { hazards: true, astray: true, ills: true });
    s.player.coin = 60;
    for (let n = 0; n < 260 && !s.over; n++) {
      const p = s.player;
      Object.assign(p, { water: 6, warmth: 90, stamina: 90, hp: p.hpMax, fuel: 3 });
      s.combat = null;
      if (s.moment) {
        const id = s.moment.id,
          coin = p.coin,
          a = R.actions(s);
        if (id === 'asked') came.need = (came.need || 0) + 1;
        const pick = id === 'asked' ? (k % 2 ? 'go' : 'no') : a[0].arg,
          hp = p.hp;
        R.answerMoment(s, pick);
        if (pick === 'no') need(p.coin === coin && p.hp === hp && !s.plan, 'saying no costs something');
        continue;
      }
      if (!R.inOverworld(s)) {
        if (!R.leaveTown(s)) break;
        continue;
      }
      const m = R.planMark(s),
        th = R.planOf(s, 'thief');
      if (m && m.area === s.area) {
        need(R.passable(s, m.x, m.y) && !R.siteHere(s), 'somebody waits where nobody can stand');
        p.x = m.x;
        p.y = m.y - 1 >= 0 ? m.y : m.y;
        const had = th && th.loot;
        R.survey(s) || R.rest(s);
        if (s.moment && had) {
          let c0 = p.coin;
          for (let t = 0; t < 30 && s.moment; t++) R.answerMoment(s, R.actions(s)[0].arg);
          if (p.coin > c0 || !had.coin) backAgain++;
        } else if (s.moment) {
          for (let t = 0; t < 30 && s.moment; t++) R.answerMoment(s, R.actions(s)[0].arg);
          saved++;
        }
        continue;
      }
      if (th && !th.seen) (th.seen = 1), (came.thief = (came.thief || 0) + 1);
      if (th && th.n >= 2 && !th.loot && !R.siteHere(s)) {
        const c = p.coin;
        need(
          R.actions(s).some((a) => a.id === 'waitFor') && R.actions(s).some((a) => a.id === 'shakeOff'),
          'no way to be rid of a thief',
        );
        R.sleep(s);
        s.combat = null;
        if (s.plan && s.plan.loot) {
          robbed++;
          need(p.coin < c, 'robbed of nothing');
          need(p.water > 0 && p.items.some((i) => i.base === 'waterskin'), 'a thief who takes the water');
        }
        continue;
      }
      if (
        !R.move(
          s,
          ...[
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ][Math.floor(rnd() * 4)],
        )
      )
        continue;
    }
  }
  need(came.need > 5 && came.thief > 5, 'who came: ' + JSON.stringify(came));
  need(robbed > 3 && backAgain > 1, 'robbed ' + robbed + ', had it back ' + backAgain);
  need(saved > 2, 'nobody was ever helped');
  done.push('people: ' + JSON.stringify(came) + ', robbed ' + robbed + ', had it back ' + backAgain + ', helped ' + saved);
}

// 7. What the road teaches: learned by doing, and it does what it says.
{
  const s = fresh(12),
    L = R.C.roadlore.lore,
    t = R.deserialize(R.serialize(s)).state; // the same traveller, untaught
  let n = 0;
  while (R.teachMe(s)) n++;
  need(n === L.length && L.every((q) => R.knows(s, q.id)), 'not everything can be taught');
  need(R.stat(s, 'waterDrain', 1) < R.stat(t, 'waterDrain', 1), 'small sips save nothing');
  s.player.water = 0.4;
  const roots = R.actions(s).find((a) => a.id === 'suckRoots');
  if (roots) need(R.suckRoots(s) && s.player.water > 1, 'nothing in the roots');
  s.player.warmth = 30;
  if (R.actions(s).some((a) => a.id === 'burrow')) need(R.burrow(s) && R.inShelter(s), 'a hole that is no shelter');
  done.push(n + ' things to learn');
}

// 8. With the switches off there is nothing of it.
{
  const off = { astray: true, hazards: true, ills: true, plans: true, roadlore: true };
  let began = 0;
  begins = () => began++;
  for (let k = 0; k < 5; k++) {
    const s = fresh(40 + k, off);
    for (let n = 0; n < 300 && !s.over; n++) {
      Object.assign(s.player, { water: 5, warmth: 90, stamina: 90, hp: s.player.hpMax });
      s.combat = null;
      if (!R.inOverworld(s) && !R.leaveTown(s)) break;
      R.move(
        s,
        ...[
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ][Math.floor(rnd() * 4)],
      );
    }
    need(
      !R.lostNow(s) && !R.fogNow(s) && !R.illsOf(s).length && !s.plan && !R.hazardsNear(s, 9).length,
      'something is left with the switches off',
    );
  }
  need(!began, 'a moment began with the switches off');
  done.push('the switches');
}
if (errs.length) {
  console.log('perils problems:\n  ' + errs.join('\n  '));
  process.exit(1);
}
console.log('perils ok: ' + done.join('; '));
