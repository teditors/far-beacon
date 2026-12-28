// Commission 12, the game of the land: it is kept apart from the creatures every region has always had, it is the same
// however you come to it, old saves find it there, what the birds and the hoof prints say is true, going up to the
// harmless ones never costs a wound, one that takes to you keeps by you and hears hunters first, and with the switch off
// none of it is there.
const fs = require('fs'),
  path = require('path');
const { Rules: R } = require('./lib');
const errs = [],
  done = [];
const need = (c, m) => c || (errs.length < 25 && errs.push(m));
const W = R.W,
  cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)),
  form = (s, c) => R.spOf(s, c).form,
  game = (s) => s.areas[s.area].game || [];
// Meet it, and strike until it is dead.
function kill(s, c) {
  const there = () => R.living(s).some((q) => q === c);
  for (let i = 0; i < 200 && there() && !s.over; i++) {
    if (!s.combat) R.startMeeting(s, c);
    s.player.hp = s.player.hpMax;
    s.combat.gap = 1;
    c.hp = 1;
    R.attack(s);
  }
}
const worlds = [];
for (let seed = 1; seed <= 40; seed++) worlds.push(R.newGame(seed));

// who lives there, and that nobody else has changed
{
  const count = {};
  for (const s of worlds) {
    const off = R.newGame(s.seed, { wildlife: true });
    need(!game(off).length && R.living(off).length === off.creatures.length, 'switched off, there is game in the land');
    for (const k of ['terrain', 'sites', 'species', 'quest'])
      need(JSON.stringify(s[k]) === JSON.stringify(off[k]), 'seed ' + s.seed + ': ' + k + ' differs with the game there');
    need(s.creatures.length === off.creatures.length && !s.creatures.some((c) => c.game), 'the game is among the creatures');
    need(
      JSON.stringify(game(s)) === JSON.stringify(game(R.newGame(s.seed))),
      'seed ' + s.seed + ': the game is not the same twice',
    );
    const ids = R.living(s).map((c) => c.id);
    need(new Set(ids).size === ids.length, 'two creatures with one id');
    for (const c of game(s)) {
      count[form(s, c)] = (count[form(s, c)] || 0) + 1;
      need(!R.kindFor(s, c).shuns || cheb(c, s.player) >= 1, 'game starts under your feet');
    }
  }
  for (const k of ['grazer', 'bird', 'fox', 'boar']) need(count[k] > 8, 'hardly any ' + k + ' in 40 lands: ' + count[k]);
  const odd = (count.lantern || 0) + (count.hill || 0);
  need(odd >= 3 && odd <= 18, 'impossible beasts in 40 lands: ' + odd);
  done.push(
    Object.keys(count)
      .map((k) => count[k] + ' ' + k)
      .join(', ') + ' in 40 lands',
  );
}

// the journal has a line for each kind you have seen, and none before
for (const s of worlds.slice(0, 8)) {
  need(!R.gameMet(s).length || (s.wild && Object.keys(s.wild.know).length), 'the journal knows what you have not seen');
  const c = game(s).find((q) => R.kindFor(s, q).tame);
  if (!c) continue;
  R.startMeeting(s, c, 'calm');
  need(
    R.gameMet(s).some((t) => t.startsWith(R.spOf(s, c).name)),
    'the journal has no word on what you met',
  );
}

// old saves find it there, and play on
for (const f of fs.readdirSync(path.join(__dirname, 'fixtures'))) {
  const got = R.deserialize(fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8'));
  if (!got.state) continue;
  const s = got.state;
  R.actions(s);
  for (let i = 0; i < 12 && !s.over && !s.combat; i++) R.move(s, i % 3 ? 1 : 0, i % 3 ? 0 : 1);
  if (R.inOverworld(s) && !s.over) need(s.areas[s.area].game, f + ': an old save has no game after a few steps');
  const back = R.deserialize(R.serialize(s)).state;
  need(
    back && JSON.stringify(back.areas.overworld.game) === JSON.stringify(s.areas.overworld.game),
    f + ': the game is not kept in a save',
  );
}
done.push('old saves');

// hunters follow herds, birds follow hunters, hoof prints lead to water; killing one changes nobody's past
{
  let hunts = 0,
    byHerd = 0,
    feeds = 0,
    after = 0,
    drinks = 0;
  for (const s of worlds) {
    const all = R.living(s).filter((c) => R.livesWild(s, c)),
      path1 = (c) => {
        const out = [];
        for (let t = 2000; t < 2000 + 2 * 1440; t += 20) out.push(R.whereBeast(s, s.area, c, t));
        return out;
      },
      was = new Map(all.map((c) => [c, path1(c)]));
    const herds = all.filter((c) => form(s, c) === 'grazer'),
      hunters = all.filter((c) => !c.game);
    was.forEach((p, c) => {
      p.forEach((w, i) => {
        if (!c.game && w.doing === 'hunt') {
          hunts++;
          if (herds.some((h) => was.get(h).some((q) => q.doing === 'graze' && q.x === w.x && q.y === w.y))) byHerd++;
        }
        if (form(s, c) === 'bird' && w.doing === 'feed' && hunters.length) {
          feeds++;
          if (
            hunters.some((h) =>
              was
                .get(h)
                .slice(0, i + 1)
                .some((q) => q.x === w.x && q.y === w.y),
            )
          )
            after++;
        }
        if (form(s, c) === 'grazer' && w.doing === 'drink') {
          const st = s.sites[w.y * W + w.x];
          drinks++;
          need((st && st.kind === 'spring') || s.terrain[w.y * W + w.x] === 4, 'a herd drinks where there is no water');
        }
      });
    });
    if (hunters.length > 1 && s.seed <= 12) {
      // one is killed: the others' last two days stay as they were
      s.time = 2000 + 2 * 1440;
      const c = hunters[0];
      kill(s, c);
      need(!R.living(s).includes(c), 'the killed one is still there');
      for (const o of R.living(s))
        if (was.has(o) && !o.ep)
          need(
            JSON.stringify(path1(o)) === JSON.stringify(was.get(o)),
            'seed ' + s.seed + ': a death changed where the ' + form(s, o) + ' had been',
          );
    }
  }
  need(byHerd / hunts > 0.12, 'hunters seldom hunt where herds graze: ' + byHerd + ' of ' + hunts);
  need(after / feeds > 0.6, 'birds are not where hunters have been: ' + after + ' of ' + feeds);
  need(drinks > 50, 'herds do not drink: ' + drinks);
  done.push(
    Math.round((100 * byHerd) / hunts) +
      '% of hunting by a herd’s grass, ' +
      Math.round((100 * after) / feeds) +
      '% of birds where a hunter was',
  );
}

// one that takes to you: it comes along, is there after a save, warns you, and gives you more room in a meeting
{
  let friends = 0,
    warned = 0,
    room = 0;
  for (let seed = 1; seed <= 60 && friends < 12; seed++) {
    const s = R.newGame(seed),
      fox = game(s).find((c) => form(s, c) === 'fox');
    if (!fox) continue;
    s.weather.storm = false;
    for (let k = 0; k < 2; k++) {
      fox.x = s.player.x;
      fox.y = s.player.y;
      fox.on = null;
      R.startMeeting(s, fox, 'calm');
      s.combat.used = {};
      for (let i = 0; i < 40 && s.combat; i++) {
        s.combat.m = 'curious';
        s.combat.act = 'sit';
        s.combat.gap = 1;
        const hp = s.player.hp;
        R.answer(s, 'touch');
        need(s.player.hp >= hp, 'hurt by a fox that sat still');
      }
      need(!s.combat, 'the fox never made up its mind');
    }
    if (!fox.friend) continue;
    friends++;
    need(R.friendOf(s) === fox, 'the friend is not known as one');
    for (let i = 0; i < 40 && !s.over; i++) {
      s.player.hp = s.player.hpMax;
      s.player.water = 6;
      if (s.combat) {
        if (R.foe(s) === fox) need(false, 'met by its own fox');
        if (s.combat.gap >= 3) room++;
        s.combat = null;
        continue;
      }
      const d = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ][(i >> 3) % 4];
      R.move(s, d[0], d[1]);
      if (s.log.some((l) => /has stopped, and is looking/.test(l.msg))) warned++;
      if (R.inOverworld(s) && s.areas[s.area].game && s.areas[s.area].game.includes(fox) && fox.on && !s.combat)
        need(cheb(fox, s.player) <= 2, 'the friend is ' + cheb(fox, s.player) + ' tiles behind');
    }
    const back = R.deserialize(R.serialize(s)).state;
    need(back && back.areas.overworld.game.some((c) => c.friend), 'a friend is lost in a save');
  }
  need(friends >= 6, 'hardly anybody makes friends: ' + friends);
  need(warned > 0, 'a friend never warned of anything');
  done.push(friends + ' friends made');
}

// lying among a herd, climbing the hill, what the birds left, and one of a herd killed
{
  let slept = 0,
    climbed = 0,
    found = 0,
    fell = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const s = R.newGame(seed),
      get = (k) => game(s).find((c) => form(s, c) === k);
    s.weather.storm = false;
    const go = (c, t) => {
      const w = R.whereBeast(s, s.area, c, t);
      s.time = t;
      s.player.x = c.x = w.x;
      s.player.y = c.y = w.y;
      s.combat = null;
      return w;
    };
    const has = (id) => R.actions(s).some((a) => a.id === id);
    const herd = get('grazer');
    if (herd) {
      go(herd, 1600);
      need(!has('lieWithHerd'), 'a herd that does not know you lets you lie down');
      herd.fed = 1;
      if (has('lieWithHerd') && !s.over) {
        s.player.warmth = 40;
        R.lieWithHerd(s);
        if (!s.over && !s.combat) need(s.player.warmth > 40, 'a herd is not warm');
        slept++;
      }
      const n = herd.n;
      if (!s.over && n > 1 && fell < 10) {
        go(herd, s.time);
        kill(s, herd);
        const left = game(s).filter((c) => c.id === herd.id);
        need(left.length === 1 && left[0].n === n - 1, 'one of ' + n + ' fell and ' + (left[0] && left[0].n) + ' are left');
        fell++;
      }
    }
    const hill = get('hill');
    if (hill && !s.over) {
      go(hill, 2500);
      if (has('climbHill')) R.climbHill(s), climbed++;
      need(s.terrain[s.player.y * W + s.player.x] !== 2, 'the hill has set you down inside a mountain');
    }
    const bird = get('bird');
    if (bird && !s.over && found < 10)
      for (let t = 3000; t < 4400; t += 20)
        if (R.whereBeast(s, s.area, bird, t).doing === 'feed') {
          go(bird, t);
          bird.on = null;
          bird.ep = [];
          bird.feed = { x: bird.x, y: bird.y, day: R.clock(s).day };
          const m = Object.values(s.player.mats || {}).reduce((a, b) => a + b, 0);
          need(has('takeLeavings'), 'nothing under the birds');
          if (R.takeLeavings(s) && !s.over)
            need(Object.values(s.player.mats).reduce((a, b) => a + b, 0) > m, 'the birds left nothing');
          need(!has('takeLeavings'), 'the birds leave it twice');
          found++;
          break;
        }
  }
  need(slept > 10 && climbed > 2 && found > 5 && fell > 5, 'too few tried: ' + [slept, climbed, found, fell]);
  done.push('herd, hill and birds give what they say');
}

if (errs.length) {
  console.log('wildlife problems:\n  ' + errs.join('\n  '));
  process.exit(1);
}
console.log('wildlife ok: ' + done.join('; '));
