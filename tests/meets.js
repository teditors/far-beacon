// Meetings by the thousand (commission 12): ordinary travellers put before ordinary creatures, all over the land, at every
// hour. Two of them: one always attacks, the other presses the best of the buttons it is shown. Prints who dies of it,
// which answers are used and how they turn out, by the creature's mood and by the ground, and whether the odds told in
// words are the odds. Usage: node tests/meets.js [meetings]. `--check` fails if what must hold does not.
// `--classes`: every class in turn, as many meetings for each, and how each one's own answers do. NO=callings: without them.
const { Rules: R } = require('./lib');
let CALM = false;
const N = +process.argv.find((a) => /^\d+$/.test(a)) || 2400,
  CHECK = process.argv.includes('--check'),
  CLASSES = process.argv.includes('--classes'),
  NO = Object.fromEntries(
    (process.env.NO || '')
      .split(',')
      .filter(Boolean)
      .map((k) => [k, true]),
  );
let a0 = 777 + (+process.env.OFF || 0); // OFF=<n>: other meetings
const rnd = () => {
  a0 = (a0 + 0x6d2b79f5) | 0;
  let t = Math.imul(a0 ^ (a0 >>> 15), a0 | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Math.random = rnd;
const tally = {},
  bump = (t, k, ok) => {
    const o = (tally[t] = tally[t] || {}),
      q = (o[k] = o[k] || [0, 0]);
    q[0]++;
    if (ok) q[1]++;
  };
// The same meeting for each bot: a world, a traveller, a creature beside them, an hour, a store of odds and ends.
// Worlds are slow to make and meetings quick, so a few dozen worlds serve for all: only what a meeting can change is put
// back between them.
const WORLDS = new Map(),
  CHANGES = Object.keys(R.newGame(1)).filter(
    (k) => !['terrain', 'elev', 'sites', 'road', 'seen', 'areas', 'world', 'towns', 'town', 'tun'].includes(k),
  ),
  keep = (s) =>
    JSON.stringify(
      Object.assign(
        { game: s.areas.overworld.game || [] },
        Object.fromEntries(CHANGES.concat('wild', 'lightUntil').map((k) => [k, s[k] === undefined ? null : s[k]])),
      ),
    ),
  putBack = (s, text) => {
    const o = JSON.parse(text);
    s.areas.overworld.game = o.game;
    delete o.game;
    for (const k in o)
      if (o[k] === null && ['wild', 'lightUntil', 'combat'].includes(k)) delete s[k];
      else s[k] = o[k];
  };
function setUp(k) {
  const w = 1 + (k % 36) * 7;
  if (!WORLDS.has(w)) {
    const s0 = R.newGame(w, NO);
    WORLDS.set(w, { s: s0, text: keep(s0) });
  }
  const s = WORLDS.get(w).s;
  putBack(s, WORLDS.get(w).text);
  if (CLASSES || k % 3) {
    const ch = R.makeChar(rnd, s);
    if (CLASSES) ch.cls = R.C.classes[Math.floor(k / 3) % R.C.classes.length].id;
    R.setCharacter(s, ch);
  }
  const tame = (c) => R.kindFor(s, c).tame,
    all = R.living(s).filter((c) => R.livesWild(s, c)),
    hounds = all.filter((c) => (CALM ? tame(c) : R.kindFor(s, c).meets && !tame(c)));
  if (!hounds.length) return null;
  const c = hounds[k % hounds.length],
    p = s.player;
  s.time = Math.floor(rnd() * 6 * 1440);
  s.weather.storm = rnd() < 0.12;
  s.weather.changeAt = s.time + 600;
  p.level = 1 + Math.floor(rnd() * 3);
  for (let l = 1; l < p.level; l++) p.hpMax += 5;
  p.hp = Math.max(1, Math.round(p.hpMax * (0.5 + 0.5 * rnd())));
  p.stamina = 30 + rnd() * 70;
  p.fuel = Math.floor(rnd() * 4);
  p.water = 2 + rnd() * 3;
  p.mats = rnd() < 0.3 ? { bone: 1 } : {};
  if (rnd() < 0.3) p.items.push(R.makeItem(s, 'salve', null, null, true));
  if (rnd() < 0.4) p.items.push(R.makeItem(s, 'cloak', null, null, true));
  for (let g = 0; g < 200; g++) {
    p.x = 2 + Math.floor(rnd() * 32);
    p.y = 2 + Math.floor(rnd() * 32);
    if (R.passable(s, p.x, p.y) && !s.sites[p.y * R.W + p.x]) break;
  }
  c.den = c.den || [c.x, c.y];
  c.x = p.x;
  c.y = p.y;
  return { s, c };
}
let current = null;
// the answers that are a class's own
const ownOf = (id) => R.C.callings.answers.filter((a) => a.cls === id).map((a) => a.id);
const fares = {}, // each class's own answers, by kind of creature: tried, worked
  seenOwn = {}; // by class: turns, turns with one of its own among the first four buttons
R.on('answered', (s, d) => {
  if (!current) return;
  bump('answer', d.id, d.ok);
  if (!CALM) {
    bump('class ' + s.char.cls, d.id, d.ok);
    if (ownOf(s.char.cls).includes(d.id)) {
      const f = R.spOf(s, d.c).form,
        q = (fares[d.id] = fares[d.id] || {});
      q[f] = q[f] || [0, 0, 0];
      q[f][0]++;
      q[f][1] += d.ok ? 1 : 0;
    }
  }
  bump('odds', R.C.encounters.odds.find(([at]) => d.chance >= at)[1], d.ok);
  tally.exact = tally.exact || [0, 0];
  tally.exact[0] += d.chance;
  tally.exact[1] += d.ok ? 1 : 0;
  bump('mood ' + d.m, d.id, d.ok);
  bump('kind ' + R.spOf(s, d.c).form, d.id, d.ok);
  bump('why ' + d.why, d.id, d.ok);
  bump(
    'ground ' + ['plain', 'hill', 'mountain', 'forest', 'river', 'special'][s.terrain[s.player.y * R.W + s.player.x]],
    d.id,
    d.ok,
  );
});
R.on('metEnd', (s, d) => current && bump('end', d.how, true));
function play(s, bot) {
  let turns = 0;
  const lines = [];
  while (s.combat && !s.over && turns++ < 60) {
    const acts = R.actions(s);
    if (!acts.length) throw new Error('nothing to do in a meeting');
    if (bot !== 'think') {
      R.attack(s);
      continue;
    }
    const pick = acts[0],
      w = (seenOwn[s.char.cls] = seenOwn[s.char.cls] || [0, 0]);
    w[0]++;
    if (acts.some((a) => !a.more && a.id === 'answer' && ownOf(s.char.cls).includes(a.arg))) w[1]++;
    lines.push(pick.label);
    if (!R[pick.id](s, pick.arg)) throw new Error('a button that does nothing: ' + pick.label);
  }
  return { turns, lines };
}
const res = {
  brawl: { n: 0, dead: 0, turns: 0, hurt: 0, wounds: 0 },
  think: { n: 0, dead: 0, turns: 0, hurt: 0, wounds: 0 },
};
const kinds = {}; // by kind of creature: meetings, dead when always striking, dead when thinking, health lost thinking
const byClass = {}; // by class: meetings, dead when always striking, dead when thinking, health lost thinking, turns, killed it
const by = {}; // the thoughtful one, by the mood it met
const whole = {
  brawl: [0, 0],
  think: [0, 0],
};
for (let k = 0; k < N; k++) {
  const m = setUp(k);
  if (!m) continue;
  const text = keep(m.s),
    cid = m.c.id,
    s = m.s;
  for (const bot of ['brawl', 'think']) {
    putBack(s, text);
    const c = R.living(s).find((q) => q.id === cid);
    c.x = s.player.x;
    c.y = s.player.y;
    const hp = s.player.hp,
      well = hp >= s.player.hpMax * 0.9;
    s.moment = null; // (this one is about creatures: the land lets go of you first)
    R.startMeeting(s, c);
    if (!s.combat || !s.combat.enc) throw new Error('no meeting began');
    current = bot === 'think' ? 1 : null;
    const m0 = s.combat && s.combat.m;
    const g = play(s, bot),
      r = res[bot];
    r.n++;
    r.turns += g.turns;
    r.dead += s.over ? 1 : 0;
    {
      const q = (kinds[R.spOf(s, c).form] = kinds[R.spOf(s, c).form] || [0, 0, 0, 0, 0]);
      if (bot === 'think')
        q[0]++, (q[2] += s.over ? 1 : 0), (q[3] += Math.max(0, hp - s.player.hp) / s.player.hpMax), (q[4] += g.turns);
      else q[1] += s.over ? 1 : 0;
    }
    {
      const q = (byClass[s.char.cls] = byClass[s.char.cls] || [0, 0, 0, 0, 0, 0]);
      if (bot === 'think') {
        q[0]++;
        q[2] += s.over ? 1 : 0;
        q[3] += Math.max(0, hp - s.player.hp) / s.player.hpMax;
        q[4] += g.turns;
        q[5] += R.living(s).some((o) => o.id === cid) ? 0 : 1;
      } else q[1] += s.over ? 1 : 0;
    }
    r.hurt += Math.max(0, hp - s.player.hp) / s.player.hpMax;
    r.wounds += (s.player.wounds || []).length;
    if (bot === 'think') {
      const w = (by[m0] = by[m0] || [0, 0, 0]);
      w[0]++;
      w[1] += s.over ? 1 : 0;
      w[2] += Math.max(0, hp - s.player.hp) / s.player.hpMax;
    }
    if (well) whole[bot][0]++, (whole[bot][1] += s.over ? 1 : 0);
    if (g.turns >= 60) throw new Error('a meeting that never ends');
  }
}
// Going up to the harmless ones: how it ends for somebody who presses the best button.
CALM = true;
const calm = {};
for (let k = 0; k < N / 4; k++) {
  const m = setUp(k);
  if (!m) continue;
  const s = m.s,
    c = m.c,
    f = R.spOf(s, c).form;
  c.x = s.player.x;
  c.y = s.player.y;
  const mats = rnd() < 0.5 ? { herbs: 1, bone: 1 } : {};
  s.player.mats = mats;
  const treat = !!mats.bone;
  R.startMeeting(s, c, 'calm');
  let turns = 0,
    how = '';
  const got = (_, d) => (how = d.how);
  R.on('metEnd', got);
  while (s.combat && !how && !s.over && turns++ < 60) {
    // (when it is over something else may come, which is another meeting)
    const a = R.actions(s)[0];
    if (!R[a.id](s, a.arg)) throw new Error('a button that does nothing: ' + a.label);
  }
  if (turns >= 60) throw new Error('a quiet meeting that never ends');
  if (s.over && how !== 'bolted')
    throw new Error(
      'killed by a harmless ' +
        f +
        ': ' +
        s.log
          .slice(-6)
          .map((l) => l.msg)
          .join(' / '),
    );
  const q = (calm[f + (treat ? ', with something in the hand' : '')] =
    calm[f + (treat ? ', with something in the hand' : '')] || {});
  q.n = (q.n || 0) + 1;
  q.turns = (q.turns || 0) + turns;
  q[how] = (q[how] || 0) + 1;
}
const pc = (a, b) => ((100 * a) / Math.max(1, b)).toFixed(1) + '%';
for (const b in res) {
  const r = res[b];
  console.log(
    b.padEnd(6),
    r.n +
      ' meetings, dead ' +
      pc(r.dead, r.n) +
      ' (came whole: ' +
      pc(whole[b][1], whole[b][0]) +
      '), turns ' +
      (r.turns / r.n).toFixed(1) +
      ', health lost ' +
      pc(r.hurt, r.n) +
      ', wounds ' +
      pc(r.wounds, r.n),
  );
}
console.log(
  'by mood met: ' +
    Object.keys(by)
      .map((k) => k + ' ' + by[k][0] + ', dead ' + pc(by[k][1], by[k][0]) + ', health lost ' + pc(by[k][2], by[k][0]))
      .join('; '),
);
for (const k in kinds) {
  const q = kinds[k];
  console.log(
    'kind ' +
      k +
      ': ' +
      q[0] +
      ' meetings, dead striking ' +
      pc(q[1], q[0]) +
      ', thinking ' +
      pc(q[2], q[0]) +
      ', health lost ' +
      pc(q[3], q[0]) +
      ', turns ' +
      (q[4] / q[0]).toFixed(1),
  );
}
const ownShare = (id) => {
  const o = tally['class ' + id] || {},
    own = ownOf(id);
  let n = 0,
    ok = 0,
    all = 0;
  for (const k in o) {
    all += o[k][0];
    if (own.includes(k)) (n += o[k][0]), (ok += o[k][1]);
  }
  return { n, ok, all };
};
if (CLASSES)
  for (const { id, hd } of R.C.classes) {
    const q = byClass[id],
      o = ownShare(id);
    if (q)
      console.log(
        (id + ' d' + hd).padEnd(16),
        q[0] + ' meetings, dead striking ' + pc(q[1], q[0]) + ', thinking ' + pc(q[2], q[0]) + ', health lost ' + pc(q[3], q[0]),
        '| turns ' + (q[4] / q[0]).toFixed(1) + ', killed it ' + pc(q[5], q[0]),
        '| own answers ' +
          pc(o.n, o.all) +
          ' of its choices, worked ' +
          pc(o.ok, o.n) +
          ', shown first ' +
          pc(seenOwn[id][1], seenOwn[id][0]) +
          ' of turns',
      );
  }
if (CLASSES)
  for (const id in fares)
    console.log(
      'own ' + id.padEnd(10),
      Object.keys(fares[id])
        .sort()
        .map((f) => f + ' ' + Math.round((100 * fares[id][f][1]) / fares[id][f][0]) + '% of ' + fares[id][f][0])
        .join(', '),
    );
for (const k of Object.keys(calm).sort())
  console.log(
    'going up to a ' +
      k +
      ': ' +
      calm[k].n +
      ' times, ' +
      (calm[k].turns / calm[k].n).toFixed(1) +
      ' turns: ' +
      Object.keys(calm[k])
        .filter((h) => h !== 'n' && h !== 'turns')
        .map((h) => h + ' ' + pc(calm[k][h], calm[k].n))
        .join(', '),
  );
const show = (t, min) => {
  const o = tally[t] || {},
    sum = Object.values(o).reduce((a, q) => a + q[0], 0);
  console.log(
    t.padEnd(16) +
      Object.keys(o)
        .sort((a, b) => o[b][0] - o[a][0])
        .filter((k) => o[k][0] >= (min || 0.03) * sum)
        .map((k) => k + ' ' + Math.round((100 * o[k][0]) / sum) + '% (' + Math.round((100 * o[k][1]) / o[k][0]) + ')')
        .join('  '),
  );
};
console.log('of the thoughtful one: share of its choices (how often it worked)');
for (const t of Object.keys(tally).sort()) if (t !== 'exact' && (CLASSES || !t.startsWith('class '))) show(t);
if (CHECK) {
  const errs = [],
    odds = R.C.encounters.odds;
  odds.forEach(([at, w], i) => {
    const q = (tally.odds || {})[w],
      top = i ? odds[i - 1][0] : 1;
    if (!q || q[0] < 60) return;
    const got = q[1] / q[0],
      slack = 2.6 * Math.sqrt(0.25 / q[0]);
    if (got < at - slack || got > top + slack) errs.push('"' + w + '" came true ' + pc(q[1], q[0]) + ' of ' + q[0]);
  });
  if (res.think.dead * 2 > res.brawl.dead)
    errs.push('thinking does not beat hitting: ' + res.think.dead + ' dead against ' + res.brawl.dead);
  const o = tally.answer,
    sum = Object.values(o).reduce((a, q) => a + q[0], 0);
  for (const k in o) if (o[k][0] > sum * 0.4) errs.push('one answer for everything: ' + k + ', ' + pc(o[k][0], sum));
  for (const f in kinds) {
    const [n, hit, thought] = kinds[f];
    if (n > 150 && hit > n * 0.1 && thought * 2 > hit)
      errs.push('thinking does not beat hitting a ' + f + ': ' + thought + ' dead against ' + hit);
    const a = tally['kind ' + f] || {},
      all = Object.values(a).reduce((x, q) => x + q[0], 0);
    for (const k in a)
      if (all > 300 && a[k][0] > all * 0.45) errs.push('one answer for every ' + f + ': ' + k + ', ' + pc(a[k][0], all));
  }
  // each class reaches for its own ways, and never for one of them only; what is bad on one kind is good on another
  if (CLASSES && !NO.callings)
    for (const { id } of R.C.classes) {
      const o = ownShare(id),
        [turns, shown] = seenOwn[id],
        most = Math.max(...ownOf(id).map((k) => ((tally['class ' + id] || {})[k] || [0])[0]));
      if (shown < turns * 0.4) errs.push('a ' + id + ' seldom sees an answer of its own: ' + pc(shown, turns) + ' of turns');
      if (o.n < o.all * 0.06) errs.push('a ' + id + ' has no use for its own answers: ' + pc(o.n, o.all));
      if (most > o.all * 0.45) errs.push('a ' + id + ' does one thing for everything: ' + pc(most, o.all));
      if (byClass[id][2] > byClass[id][0] * 0.12)
        errs.push('a ' + id + ' dies of meetings: ' + pc(byClass[id][2], byClass[id][0]));
    }
  if (errs.length) {
    console.log('meetings problems:\n  ' + errs.join('\n  '));
    process.exit(1);
  }
  console.log('meetings ok');
}
