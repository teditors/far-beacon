// Great beasts, guardians and human foes by the hundred (commission 12): the same meetings for three travellers. One always
// strikes; one presses the best of the buttons and knows nothing; one has first found out what the foe wants and where its
// flaw is. Each means to be rid of it, and leaves when badly hurt. Usage: node tests/greats.js [meetings]. `--check` fails if
// thinking does not beat hitting, if knowing does not pay, or if one answer is best for all of them. OFF=<n>: other meetings.
const { Rules: R } = require('./lib');
const N = +process.argv.find((a) => /^\d+$/.test(a)) || 900,
  CHECK = process.argv.includes('--check');
let a0 = 4177 + (+process.env.OFF || 0);
const rnd = () => {
  a0 = (a0 + 0x6d2b79f5) | 0;
  let t = Math.imul(a0 ^ (a0 >>> 15), a0 | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Math.random = rnd;
// Every foe of every sort in some dozens of worlds: [world as text, creature's id, sort]
const found = [],
  WANT = { great: 36, leader: 24, post: 24, plain: 24 },
  have = { great: 0, leader: 0, post: 0, plain: 0 };
const look = (s, per) => {
  const text = R.serialize(s),
    n = {};
  for (const c of s.creatures) {
    const k = R.sortOf(s, c);
    if (!k || have[k] >= WANT[k] || (n[k] = (n[k] || 0) + 1) > per) continue;
    have[k]++;
    found.push([text, c.id, k]);
  }
};
for (let seed = 1; seed < 160 && Object.keys(WANT).some((k) => have[k] < WANT[k]); seed++) {
  const s = R.newGame(seed * 3 + (+process.env.OFF || 0));
  s.godMode = true;
  look(s, 2);
  const text = R.serialize(s),
    ids = R.places(s).map((p) => p.id),
    lands = (s.plots || []).flatMap((p) => Object.values(p.roles || {}).map((r) => r && r.left > 0 && 'region:' + r.area)),
    some = (re) => ids.filter((i) => re.test(i)).sort(() => rnd() - 0.5)[0],
    deep = some(/^deep/),
    last = deep && ids.filter((i) => i.startsWith(deep.replace(/\d+$/, ''))).pop();
  for (const id of new Set([...lands, some(/^region/), some(/^vault/), deep, last, some(/^sky/)])) {
    if (!id || !ids.includes(id)) continue;
    const t = R.deserialize(text).state;
    if (R.jumpTo(t, id)) look(t, 2);
  }
}
// Travellers of every class, made beforehand
const PEOPLE = [];
for (let i = 0; i < 50; i++) {
  const s = R.newGame(9000 + i),
    ch = R.makeChar(rnd, s);
  ch.cls = R.C.classes[i % R.C.classes.length].id;
  R.setCharacter(s, ch);
  PEOPLE.push(JSON.stringify([s.char, s.player]));
}
const tally = {},
  bump = (t, k, ok) => {
    const q = ((tally[t] = tally[t] || {})[k] = (tally[t] || {})[k] || [0, 0]);
    q[0]++;
    if (ok) q[1]++;
  };
let bot = null,
  sort = null,
  how = null,
  quit = false;
const odds = {};
R.on('answered', (s, d) => {
  if (bot === null) return;
  const w = R.C.encounters.odds.find(([at]) => d.chance >= at)[1];
  (odds[w] = odds[w] || [0, 0])[0]++;
  if (d.ok) odds[w][1]++;
  if (bot === 'brawl') return;
  const wants = d.id === 'grant' ? ':' + R.natureOf(s, R.spOf(s, d.c).name, sort === 'leader').want.id : '';
  bump(bot + ' ' + sort, d.id + wants, d.ok);
});
R.on('metEnd', (s, d) => (how = how || d.how));
R.on('quit', () => (quit = true));
const LEAVES = ['back', 'run', 'door', 'slip', 'vanish', 'ford', 'wide', 'roadsong', 'hole', 'tree', 'pack'];
function play(s, c) {
  let g = 0;
  const p = s.player;
  while (s.combat && !s.over && !how && g++ < 60) {
    if (bot === 'brawl') {
      R.attack(s);
      continue;
    }
    const all = R.actions(s),
      low = p.hp < p.hpMax * 0.45,
      go = all.filter((a) => a.id === 'answer' && LEAVES.includes(a.arg)).sort((a, b) => b.p - a.p)[0],
      stay = all.find((a) => !(a.id === 'answer' && LEAVES.includes(a.arg)));
    const a = low && go ? go : stay || go;
    if (!R[a.id](s, a.arg)) throw new Error('a button that does nothing: ' + a.label);
  }
  if (g >= 60) throw new Error('a meeting that never ends');
}
const res = {};
let killedWhole = 0;
for (let k = 0; k < N; k++) {
  const [text, id, S] = found[Math.floor(rnd() * found.length)],
    seed = 1 + Math.floor(rnd() * 1e9),
    lv = 2 + Math.floor(rnd() * 3),
    hpAt = 0.75 + rnd() * 0.25,
    r0 = a0,
    who = PEOPLE[Math.floor(rnd() * PEOPLE.length)];
  for (const b of ['brawl', 'think', 'know']) {
    a0 = r0;
    const s = R.deserialize(text).state,
      c = s.creatures.find((q) => q.id === id);
    s.godMode = false;
    [s.char, s.player] = JSON.parse(who);
    const p = s.player;
    s.rs = seed;
    p.level = lv;
    p.hpMax += (lv - 1) * 6;
    p.hp = Math.ceil(p.hpMax * hpAt);
    Object.assign(p, {
      stamina: 80,
      water: 4,
      fuel: 3,
      warmth: 90,
      coin: 6 + Math.floor(rnd() * 16),
      mats: rnd() < 0.5 ? { bone: 2 } : {},
    });
    p.x = c.x;
    p.y = c.y;
    const free = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].find(([x, y]) => R.passable(s, c.x + x, c.y + y));
    s.wild = s.wild || { know: {}, marks: [], told: {} };
    if (free) s.wild.from = [s.area, c.x + free[0], c.y + free[1]];
    if (b === 'know' && ['great', 'leader'].includes(S)) s.wild.know[R.spOf(s, c).name] = { great: 1, want: 1, flaw: 1 };
    bot = b;
    sort = S;
    how = null;
    quit = false;
    R.startMeeting(s, c);
    if (!s.combat || !s.combat.enc) throw new Error('no meeting began with a ' + S);
    const hp = p.hp;
    play(s, c);
    const q = ((res[S] = res[S] || {})[b] = res[S][b] || { n: 0, dead: 0, killed: 0, quit: 0, part: 0, hurt: 0, how: {} });
    q.n++;
    if (s.over) q.dead++;
    else if (quit) q.quit++;
    else if (c.hp <= 0) q.killed++;
    else q.part++;
    if (how) q.how[how] = (q.how[how] || 0) + 1;
    q.hurt += Math.max(0, hp - s.player.hp) / p.hpMax;
  }
}
const pc = (a, b) => ((100 * a) / Math.max(1, b)).toFixed(0) + '%';
console.log(
  'foes: ' +
    Object.keys(have)
      .map((k) => have[k] + ' ' + k)
      .join(', '),
);
for (const S in res)
  for (const b in res[S]) {
    const q = res[S][b];
    console.log(
      (S + ' ' + b).padEnd(14),
      q.n +
        ' meetings: dead ' +
        pc(q.dead, q.n) +
        ', killed it ' +
        pc(q.killed, q.n) +
        ', it went for good ' +
        pc(q.quit, q.n) +
        ', parted ' +
        pc(q.part, q.n) +
        ', health lost ' +
        pc(q.hurt, q.n),
      ' ' +
        Object.entries(q.how)
          .sort((x, y) => y[1] - x[1])
          .slice(0, 7)
          .map(([k, n]) => k + ' ' + n)
          .join(', '),
    );
  }
for (const t in tally) {
  const o = tally[t],
    sum = Object.values(o).reduce((a, q) => a + q[0], 0);
  console.log(
    t.padEnd(14) +
      Object.keys(o)
        .sort((a, b) => o[b][0] - o[a][0])
        .filter((k) => o[k][0] >= 0.03 * sum)
        .map((k) => k + ' ' + pc(o[k][0], sum) + ' (' + pc(o[k][1], o[k][0]) + ')')
        .join('  '),
  );
}
if (CHECK) {
  const errs = [];
  for (const S in res) {
    const { brawl, think, know } = res[S],
      won = (q) => (q.killed + q.quit) / q.n;
    if (think.dead * 1.6 > brawl.dead)
      errs.push(S + ': thinking does not beat hitting: ' + think.dead + ' dead against ' + brawl.dead);
    if (['great', 'leader'].includes(S) && (won(know) < won(think) + 0.05 || know.dead > think.dead * 1.3 + 3))
      errs.push(S + ': knowing does not pay: ' + pc(won(know), 1) + ' against ' + pc(won(think), 1));
    for (const b of ['think', 'know']) {
      const o = tally[b + ' ' + S] || {},
        sum = Object.values(o).reduce((a, q) => a + q[0], 0);
      for (const k in o)
        if (sum > 200 && o[k][0] > sum * 0.45) errs.push('one answer for every ' + S + ': ' + k + ', ' + pc(o[k][0], sum));
    }
  }
  const list = R.C.encounters.odds;
  list.forEach(([at, w], i) => {
    const q = odds[w];
    if (!q || q[0] < 80) return;
    const top = i ? list[i - 1][0] : 1,
      slack = 2.6 * Math.sqrt(0.25 / q[0]);
    if (q[1] / q[0] < at - slack || q[1] / q[0] > top + slack)
      errs.push('"' + w + '" came true ' + pc(q[1], q[0]) + ' of ' + q[0]);
  });
  if (errs.length) {
    console.log('greats problems:\n  ' + errs.join('\n  '));
    process.exit(1);
  }
  console.log('greats ok');
}
