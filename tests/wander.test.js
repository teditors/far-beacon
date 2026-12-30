// Wandering (commission 17, rules/wander.js): nothing harms, nothing presses, and any town one has been to is one tap away.
const { R } = require('./lib');
let bad = 0;
const ok = (c, t) => {
    if (!c && bad++ < 20) console.log('  not so: ' + t);
  },
  n = { worlds: 0, steps: 0, meetings: 0, towns: 0, gone: 0, seas: 0 },
  pick = (a) => a[Math.floor(Math.random() * a.length)];
const right = (s, who) => {
  const p = s.player;
  ok(!s.over || s.over.won, who + ': it ended badly: ' + JSON.stringify(s.over));
  ok(!s.moment, who + ': a trouble: ' + (s.moment && s.moment.id));
  ok(!s.plan, who + ': somebody plans something');
  ok(!R.believed(s), who + ': lost');
  ok(!(p.wounds || []).length || n.just, who + ': a wound');
  ok(p.hp >= p.hpMax - 0.01 || n.just, who + ': hurt, ' + p.hp + ' of ' + p.hpMax);
};
for (let i = 0; i < 60; i++) {
  // half of them made so, half turned to it on the way, with whatever was going on
  const made = i % 2 === 0;
  let s = R.newGame(700 + i, {}, made ? { wander: 1, sea: 1, sky: 0.6 } : { sea: 1 });
  const who = 'world ' + (700 + i);
  n.worlds++;
  ok(!!s.wander === made && R.wandering(s) === made, who + ': the choice was not kept');
  R.setCharacter(s, R.makeChar(Math.random, s));
  let way = [0, 1],
    met = false;
  for (let k = 0; k < 500 && !s.over; k++) {
    if (!made && k === 120) {
      if (s.over) break;
      ok(R.turnToWandering(s) && !R.turnToWandering(s), who + ': cannot be turned');
      ok(!s.combat && !s.moment, who + ': the fight went on');
    }
    const free = R.wandering(s),
      fight = !!s.combat;
    if (Math.random() < 0.1) way = pick([[0, 1], [0, -1], [1, 0], [-1, 0]]); // prettier-ignore
    n.just = false;
    if (Math.random() < 0.72 && !s.combat) {
      if (!R.move(s, way[0], way[1])) way = [way[1], -way[0]];
    } else {
      const a = pick(R.actions(s));
      if (a && !['pactAsk', 'townAsk', 'readMarks'].includes(a.id)) {
        if (a.id === 'approach') met = true;
        R[a.id](s, a.arg);
        n.just = !!a.id && !!s.combat; // (what one goes up to may snap, and that is given back as the hour goes on)
      }
    }
    if (free) {
      n.steps++;
      if (s.combat && !fight) n.meetings++;
      ok(!s.combat || met || fight, who + ': set upon by something');
      if (!s.combat) met = false;
      right(s, who);
      ok(s.player.water > 0.5 && s.player.warmth > 50 && s.player.stamina > 40, who + ': thirst, cold or weariness');
      if (R.areaRec(s).kind === 'sea') n.seas++;
    }
    if (k % 90 === 89) s = R.deserialize(R.serialize(s)).state;
  }
}
// the towns: those walked into are offered, and only those; from anywhere, and one arrives in the street
for (let i = 0; i < 12; i++) {
  const s = R.newGame(40 + i, {}, { wander: 1, towns: 3, size: '3x3' }),
    who = 'towns of ' + (40 + i);
  R.setCharacter(s, R.makeChar(Math.random, s));
  ok(!R.roadsHome(s).length, who + ': a town is offered that nobody has been to');
  const all = R.places(s).filter((p) => p.group === 'Towns');
  const been = [];
  s.godMode = true;
  for (const p of all) if (R.jumpTo(s, p.id) !== false) been.push(p.id.slice(5));
  s.godMode = false;
  n.towns += been.length;
  ok(R.roadsHome(s).length === been.length - 1, who + ': ' + R.roadsHome(s).length + ' offered of ' + been.length);
  for (const id of been) {
    if (s.area === id) continue;
    ok(R.goToTown(s, id) && s.area === id, who + ': did not come to ' + id);
    ok(s.terrain[s.player.y * R.W + s.player.x] !== R.WALL, who + ': in a wall');
    n.gone++;
    // ...out of a house of that town too
    const b = R.buildingsOf(s, id).find((q) => q.great) || R.buildingsOf(s, id)[0];
    s.player.x = b.door.ox;
    s.player.y = b.door.oy;
    R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy);
  }
  s.wander = false;
  ok(!R.roadsHome(s).length && !R.goToTown(s, been[0]), who + ': one can go straight there on a journey');
}
if (bad) {
  console.log(bad + ' things not so', JSON.stringify(n));
  process.exit(1);
}
console.log('wander ok: ' + JSON.stringify(n));
