// Commission 12: living creatures and meetings with them. What the land shows is true (every print is where a creature
// really was, and points the way it went), no creature jumps, what a creature shows is what it does, an answer that works
// stops it, nobody whole dies of one blow, nobody is without a way out, the first four buttons say their odds in words
// that fit, saves keep a meeting, an old fight goes on as an old fight.
const { Rules: R } = require('./lib');
const errs = [],
  done = [];
const need = (c, m) => c || (errs.length < 25 && errs.push(m));
const W = R.W;
const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
let a0 = 4242;
const rnd = () => ((a0 = (a0 * 16807) % 2147483647) - 1) / 2147483646;
const wildIn = (s) => R.living(s).filter((c) => R.livesWild(s, c));
const worlds = [];
for (let seed = 1; worlds.length < 14; seed++) {
  const s = R.newGame(seed);
  if (wildIn(s).length) worlds.push([seed, s]);
}

// nobody starts beside a hound (that the land itself has not changed is the state test's snapshot to say)
for (const [seed, s] of worlds)
  for (const c of s.creatures) need(c.key || cheb(c, s.player) >= 7, 'seed ' + seed + ': a creature starts too close');
done.push('a start with nothing near');

// no creature jumps, or stands where nothing can; every print is true
let prints = 0,
  moved = 0;
for (const [seed, s] of worlds) {
  s.weather.storm = false;
  for (const c of wildIn(s)) {
    let was = null;
    const places = new Set();
    for (let t = 1000; t < 1000 + 4 * 1440; t += 10) {
      const w = R.whereBeast(s, s.area, c, t),
        ter = s.terrain[w.y * W + w.x];
      places.add(w.x + ',' + w.y);
      need(ter !== 2 && ter < R.WALL, 'seed ' + seed + ': a beast stands where it cannot (' + ter + ')');
      if (was && t % 1440 !== 1000)
        need(
          cheb(was, w) <= (R.kindFor(s, c).flies ? 2 : 1),
          'seed ' + seed + ': a beast jumped ' + cheb(was, w) + ' tiles in ten minutes, at ' + t,
        );
      was = w;
    }
    if (places.size > 3) moved++;
  }
  s.time = 5000 + seed * 137;
  for (const c of wildIn(s)) Object.assign(c, pick(R.whereBeast(s, s.area, c, s.time)));
  for (let y = 0; y < R.H; y++)
    for (let x = 0; x < W; x++)
      for (const g of R.signsAt(s, x, y)) {
        prints++;
        const w = R.whereBeast(s, s.area, g.c, g.t);
        need(w.x === x && w.y === y, 'seed ' + seed + ': a print where its maker never was');
        need(g.age <= 36 && g.t <= s.time, 'seed ' + seed + ': a print from the future or too old');
        if (g.dir >= 0) {
          const n = R.whereBeast(s, s.area, g.c, g.t + 10),
            a = (g.dir * Math.PI) / 4;
          need((n.x - x) * Math.cos(a) + (n.y - y) * Math.sin(a) > 0, 'seed ' + seed + ': a print points the wrong way');
        }
        if (g.doing === 'drink') {
          const st = s.sites[y * W + x];
          need(
            (st && st.kind === 'spring') || s.terrain[y * W + x] === 4,
            'seed ' + seed + ': prints at water that is not there',
          );
        }
      }
}
function pick(w) {
  return { x: w.x, y: w.y };
}
need(prints > 300, 'only ' + prints + ' prints in ' + worlds.length + ' lands');
need(moved > worlds.length, 'the beasts hardly go anywhere: ' + moved);
done.push(prints + ' prints true');

// a storm wipes them out
{
  const s = worlds[0][1];
  const count = () => {
    let n = 0;
    for (let y = 0; y < R.H; y++) for (let x = 0; x < W; x++) n += R.signsAt(s, x, y).length;
    return n;
  };
  const before = count();
  s.wild = s.wild || { know: {}, marks: [], told: {} };
  s.wild.rain = s.time;
  need(before > 0 && count() === 0, 'prints outlast the rain');
  delete s.wild.rain;
}

// meetings: thousands of turns, any button
let turns = 0,
  bites = 0,
  stopped = 0,
  meets = 0;
const ends = {};
for (let k = 0; k < 700; k++) {
  const [seed, s] = worlds[k % worlds.length],
    hs = wildIn(s).filter((c) => R.kindFor(s, c).meets && !R.kindFor(s, c).tame),
    c = hs[k % hs.length];
  s.over = null;
  s.combat = null;
  if (k % 4 === 0) R.setCharacter(s, R.makeChar(rnd, s));
  const p = s.player;
  s.time = 2000 + Math.floor(rnd() * 5000);
  Object.assign(c, { hp: c.hpMax, ep: [], on: null, fed: 0, paid: 0 });
  p.x = c.x;
  p.y = c.y;
  p.wounds = [];
  p.stamina = 80;
  p.water = 5;
  p.warmth = 100;
  p.hp = p.hpMax;
  R.startMeeting(s, c);
  const e0 = s.combat;
  if (!e0) continue;
  need(e0.enc && e0.gap >= 2, 'seed ' + seed + ': a meeting begins with teeth at your throat');
  meets++;
  let was = null;
  for (let i = 0; i < 40 && s.combat && !s.over; i++) {
    const v = R.meetView(s),
      act = s.combat.act,
      A = R.actOf(s, act),
      btn = R.actions(s),
      first = btn.filter((b) => !b.more);
    need(v.tell === A.text, 'the panel tells something else than what it is about to do');
    need(btn.length >= 3 && first.length <= 4, 'seed ' + seed + ': ' + btn.length + ' buttons, ' + first.length + ' first');
    need(
      btn.some((b) => b.id === 'answer' && b.p >= 0.12),
      'seed ' + seed + ': no way out of a meeting but blows (' + v.m + ', ' + act + ')',
    );
    for (const b of btn)
      if (b.id === 'answer' && !/^untried/.test(b.hint)) {
        const w = R.C.encounters.odds.find(([at]) => b.p >= at)[1];
        need(b.hint.startsWith(w), 'a button says "' + b.hint + '" for ' + b.p.toFixed(2));
      }
    const b = btn[Math.floor(rnd() * btn.length)],
      hp = p.hp,
      had = (p.wounds || []).length,
      copy = i === 1 && k % 10 === 0 ? R.deserialize(R.serialize(s)).state : null;
    const old = s.combat;
    R[b.id](s, b.arg);
    turns++;
    if (copy) {
      // a meeting saved and loaded goes on the same
      R[b.id](copy, b.arg);
      need(
        JSON.stringify(copy.combat) === JSON.stringify(s.combat) && copy.player.hp === p.hp,
        'a loaded meeting goes on differently',
      );
    }
    const d = old.did;
    if (d && d !== was) {
      was = d;
      need(d.act === act, 'it showed ' + act + ' and did ' + d.act);
      if (!d.done) stopped++;
      const mended = b.arg && b.id === 'classMove'; // some class moves cost or give health
      if (!mended && b.id !== 'mend') {
        if (s.combat && (!d.done || !d.blow)) need(p.hp >= hp, 'hurt by a creature that did not strike (' + act + ')');
        if (p.hp < hp) bites++;
        if ((p.wounds || []).length > had)
          need(A.does.wound && p.wounds[p.wounds.length - 1].id === A.does.wound, 'a wound that ' + act + ' does not give');
      }
    }
    if (s.over && hp >= p.hpMax * 0.7) need(false, 'seed ' + seed + ': killed from ' + hp + '/' + p.hpMax + ' by one ' + act);
  }
  need(!s.combat || s.over, 'seed ' + seed + ': a meeting that never ends');
  ends[s.over ? 'dead' : c.hp <= 0 || !s.creatures.includes(c) ? 'killed' : 'parted'] =
    (ends[s.over ? 'dead' : c.hp <= 0 || !s.creatures.includes(c) ? 'killed' : 'parted'] || 0) + 1;
  s.over = null;
  s.combat = null;
  if (!s.creatures.includes(c)) s.creatures.push(c);
}
need(turns > 1200 && bites > 60 && stopped > 200, 'too little happened: ' + [turns, bites, stopped]);
done.push(
  meets +
    ' meetings (' +
    Object.keys(ends)
      .map((k) => ends[k] + ' ' + k)
      .join(', ') +
    ')',
);

// what lives below ground still comes at you: ordinary creatures there have no days to follow, and must not stand like stones
{
  let there = 0,
    met = 0;
  for (let seed = 1; seed < 80 && there < 12; seed++) {
    const s = R.newGame(seed);
    s.godMode = true;
    const pl = R.places(s).find((q) => /^deep/.test(q.id) || /dungeon/i.test(q.group || ''));
    if (!pl) continue;
    R.jumpTo(s, pl.id);
    s.godMode = false;
    if (R.areaRec(s).kind !== 'deep') continue;
    for (const c of s.creatures.slice()) {
      if (!R.livesWild(s, c) || c.cool > 1e6) continue;
      const from = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].find(([dx, dy]) => R.passable(s, c.x - dx, c.y - dy));
      if (!from) continue;
      s.combat = s.over = null;
      s.player.hp = s.player.hpMax = 99;
      s.player.x = c.x - from[0];
      s.player.y = c.y - from[1];
      there++;
      R.move(s, from[0], from[1]);
      if (s.combat) met++;
    }
  }
  need(there >= 12, 'too few creatures below ground: ' + there);
  need(met > there * 0.8, 'creatures below ground let you walk over them: ' + met + ' of ' + there + ' minded');
  done.push(met + ' of ' + there + ' below ground mind being stepped on');
}

// a fight begun in the old way (an old save, in the middle of a fight) goes on in the old way to its end
{
  const [seed] = worlds[1],
    s = R.newGame(seed),
    c = s.creatures.find((q) => !q.key && !q.bound);
  s.player.x = c.x;
  s.player.y = c.y;
  s.combat = { cid: c.id, lines: [], round: 0 };
  const t = R.deserialize(R.serialize(s)).state;
  need(t && t.combat && !t.combat.enc && !R.meetView(t), 'an old fight became a meeting on loading');
  for (let i = 0; i < 80 && t.combat && !t.over; i++) {
    need(
      R.actions(t).some((b) => b.id === 'attack') && R.actions(t).some((b) => b.id === 'flee'),
      'an old fight without its buttons',
    );
    R.attack(t);
  }
  need(!t.combat, 'an old fight does not end');
}
done.push('old fights end the old way');

if (errs.length) {
  console.log('beasts problems:\n  ' + errs.join('\n  '));
  process.exit(1);
}
console.log('beasts ok: ' + done.join(', '));
