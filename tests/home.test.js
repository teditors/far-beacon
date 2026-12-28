/* A home and company on the road (commission 13). A home can be made on any sensible ground and never on ground that
   something else needs; it takes nothing away from its tile; nothing built or put on its shelf is ever lost; it earns
   nothing. Company comes, goes where you go, waits where it does not, and goes home. Usage: node tests/home.test.js [worlds] */
const { Rules: R } = require('./lib');
const W = R.W,
  N = +process.argv[2] || 60;
let bad = 0;
const ok = (cond, msg) => {
  if (!cond && ++bad && bad < 25) console.log('  not so: ' + msg);
};
let seed0 = 5;
const rnd = () => {
  seed0 = (seed0 + 0x6d2b79f5) | 0;
  let t = Math.imul(seed0 ^ (seed0 >>> 15), seed0 | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rich = (s) => {
  const p = s.player;
  p.fuel = 30;
  p.mats = { hide: 9, salvage: 9 };
  p.goods = { timber: 3, cloth: 3, furs: 3 };
  p.water = 6;
  p.warmth = 90;
  p.hp = p.hpMax;
  s.combat = null;
  s.moment = null;
  s.over = null;
};
const again = (s, tag) => {
  const b = R.deserialize(R.serialize(s));
  ok(b.state, tag + ': a save with it does not load: ' + b.error);
  return b.state;
};
const kept = (s) => JSON.stringify([s.homes[0].parts, s.homes[0].laid, s.homes[0].shelf, s.homes[0].i, s.homes[0].area]);
const ids = (s) => R.actions(s).map((a) => a.id + (a.arg || '') + (a.section || ''));
const count = { tiles: 0, homes: 0, lights: 0, away: new Set(), company: {}, words: new Set() };

/* ---------- where it may stand ---------- */
for (let w = 0; w < N; w++) {
  const s = R.newGame(700 + w * 13);
  R.setGodMode(s, true);
  let can = 0;
  for (let i = 0; i < W * R.H; i++) {
    s.player.x = i % W;
    s.player.y = Math.floor(i / W);
    count.tiles++;
    if (!R.canSettle(s)) continue;
    can++;
    const st = s.sites[i];
    ok((!s.road[i] || st) && R.passable(s, s.player.x, s.player.y), 'a home on a road or in a wall, world ' + s.seed);
    ok(
      !st || !['vault', 'beacon', 'shrine', 'town', 'hamlet', 'gate', 'door'].includes(st.kind),
      'a home on a ' + (st && st.kind),
    );
    ok(!R.inTownBlock(s, s.player.x, s.player.y), 'a home in a town');
    ok(!(s.quest.keyArea === s.area && s.quest.keyTile === i && !st), 'a home on the key');
  }
  ok(can > 200, 'hardly anywhere to live in world ' + s.seed + ': ' + can);
}

/* ---------- making one, on every kind of ground, and what it leaves alone ---------- */
for (let w = 0; w < N; w++) {
  const s = R.newGame(1700 + w * 7);
  R.setGodMode(s, true);
  const p = s.player,
    spots = [];
  for (let i = 0; i < W * R.H; i++) {
    p.x = i % W;
    p.y = Math.floor(i / W);
    if (R.canSettle(s)) spots.push(i);
  }
  const sites = spots.filter((i) => s.sites[i]),
    i = w % 2 && sites.length ? sites[Math.floor(rnd() * sites.length)] : spots[Math.floor(rnd() * spots.length)];
  p.x = i % W;
  p.y = Math.floor(i / W);
  rich(s);
  ok(!R.actions(s).some((a) => a.section === 'home'), 'a home offered before you have even stopped');
  R.survey(s);
  rich(s);
  ok(
    R.actions(s).some((a) => a.section === 'home'),
    'no home offered where one can be made',
  );
  const before = ids(s),
    tag = 'world ' + s.seed + ' at ' + (s.sites[i] ? s.sites[i].kind : 'open ground');
  const info = R.homeInfo(s);
  ok(info && info.text.length === 2 && info.options.length === 1, tag + ': the place says nothing of itself');
  const xp = p.xp + p.level * 1e4;
  ok(R.homeUse(s, 'build', 'hearth'), tag + ': no hearth');
  ok(!R.homeUse(s, 'build', 'bed'), tag + ': a bed before a roof');
  rich(s);
  // brought a piece at a time, over two visits
  if (!s.sites[i] || !['cave', 'ruin', 'shelter'].includes(s.sites[i].kind)) {
    p.mats = {};
    p.goods = {};
    p.fuel = 8; // (enough for walls, or for a roof of boughs, and not for both)
    ok(R.homeUse(s, 'build', 'roof') && !s.homes[0].parts.roof, tag + ': half a roof is not a roof');
    ok(p.fuel === 4, tag + ': the wood was not laid by');
    ok(!R.homeUse(s, 'build', 'roof') || s.homes[0].parts.roof, tag + ': the same thing asked for twice');
    p.mats = { hide: 2 };
    ok(R.homeUse(s, 'build', 'roof') && s.homes[0].parts.roof, tag + ': the rest did not finish it');
    ok(p.mats.hide === 0 && p.fuel === 4, tag + ': paid wrongly for the roof');
    rich(s);
  } else ok(R.homeUse(s, 'build', 'roof') && s.homes[0].parts.roof, tag + ': no roof');
  rich(s);
  ok(R.homeUse(s, 'build', 'bed'), tag + ': no bed');
  rich(s);
  ok(p.xp + p.level * 1e4 === xp || s.homes[0].found === 'signs', tag + ': building it earned something');
  count.homes++;
  const after = ids(s);
  for (const a of before) ok(after.includes(a) || /home|fire|melt|Beast|Prints/.test(a), tag + ': it takes away "' + a + '"');
  ok(R.inShelter(s) && R.atFire(s), tag + ': no shelter or fire at home');
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const x = p.x + dx,
      y = p.y + dy;
    if (x < 0 || y < 0 || x >= W || y >= R.H || !R.passable(s, x, y)) continue;
    rich(s);
    ok(R.move(s, dx, dy) && p.x === x && p.y === y, tag + ': the way out is blocked');
    rich(s);
    ok(R.move(s, -dx, -dy) && R.homeHere(s), tag + ': the way back is blocked');
  }
  // something for the shelf, from here and from a long way off
  const own = R.outdoorRec(s).id,
    far = Object.keys(s.areas).find((id) => s.areas[id].kind === 'region' && id !== own && !id.includes(':'));
  let x0 = p.xp + p.level * 1e4;
  p.items.push({ id: 90001, base: 'th_cup', known: true, thing: { k: 'cup' }, got: [own, 1] });
  p.items.push({ id: 90002, base: 'th_shell', known: true, thing: { k: 'shell' }, got: [far, 2] });
  p.items.push({ id: 90003, base: 'th_doll', known: true, thing: { k: 'doll' }, got: [far, 2] });
  ok(R.homeUse(s, 'shelve', 90001) && p.xp + p.level * 1e4 === x0, tag + ': a thing from the doorstep earned something');
  ok(R.homeUse(s, 'shelve', 90002) && p.xp + p.level * 1e4 > x0, tag + ': a thing from far off taught nothing');
  x0 = p.xp + p.level * 1e4;
  R.homeUse(s, 'unshelve', 90002);
  R.homeUse(s, 'shelve', 90002);
  R.homeUse(s, 'shelve', 90003);
  ok(p.xp + p.level * 1e4 === x0 && s.homes[0].shelf.length === 3, tag + ': the same country taught twice');
  // a night in it, and what that does for the next day only
  s.time += (1440 + 21 * 60 - 360 - (s.time % 1440)) % 1440;
  R.sleep(s);
  ok(s.fresh && s.fresh.bed && s.fresh.until > s.time, tag + ': a night at home did nothing');
  s.over = null;
  const st = R.stat(s, 'staminaCost', 1);
  const until = s.fresh.until;
  s.time = until + 1;
  ok(R.stat(s, 'staminaCost', 1) > st, tag + ': the night at home never wears off');
  /* ---------- nothing is ever lost ---------- */
  let q = again(s, tag);
  const was = kept(s);
  ok(kept(q) === was, tag + ': changed by saving');
  for (const id of Object.keys(q.areas)
    .filter((a) => q.areas[a].kind === 'region')
    .slice(0, 5)) {
    R.travelTo(q, id, 18, 18);
    rich(q);
    R.rest(q);
  }
  q = again(q, tag);
  ok(kept(q) === was, tag + ': changed by travelling');
  // back in the dark: its window, and then the door
  const h = q.homes[0];
  q.over = null;
  R.travelTo(q, h.area, Math.max(1, Math.min(34, (h.i % W) + (h.i % W > 18 ? -5 : 5))), Math.floor(h.i / W));
  rich(q);
  q.weather.storm = false;
  q.weather.changeAt = 1e9;
  q.time += (1440 + 23 * 60 - 360 - (q.time % 1440)) % 1440;
  const n0 = q.log.length ? q.log[q.log.length - 1] : null;
  R.rest(q);
  if (R.lightSeen(q)) {
    const said = q.log.slice(q.log.indexOf(n0) + 1).filter((l) => /your own window/.test(l.msg)).length;
    ok(said === 1, tag + ': the window is not seen (' + said + ')');
    rich(q);
    R.rest(q);
    ok(q.log.filter((l) => /your own window/.test(l.msg)).length <= 1, tag + ': the window is told twice');
    count.lights++;
  }
  q.time += Math.floor(rnd() * 12) * 1440; // (a short journey, or a long one)
  R.travelTo(q, h.area, h.i % W, Math.floor(h.i / W));
  rich(q);
  R.survey(q);
  ok(
    q.homes[0].trips === 1 && q.homes[0].left === undefined,
    tag +
      ': not come home ' +
      JSON.stringify([q.homes[0].trips, q.homes[0].left, q.homes[0].last, q.realm, q.area, R.homeHere(q) !== null]),
  );
  for (const l of q.homes[0].last || []) count.away.add(l.slice(0, 40)), ok(!/[{}]|undefined/.test(l), 'bad words: ' + l);
  // you die, far away; whoever comes next finds it as it was
  R.travelTo(q, 'overworld', 18, 18);
  R.setGodMode(q, false);
  q.over = { won: false, text: '' };
  const lives = R.nextTraveller(q, R.makeChar(rnd, q));
  if (lives) {
    ok(kept(q) === was, tag + ': lost with its maker');
    const h2 = q.homes[0];
    R.travelTo(q, h2.area, h2.i % W, Math.floor(h2.i / W));
    rich(q);
    R.survey(q);
    ok(q.homes[0].last && /lived here/.test(q.homes[0].last[0]), tag + ': the next traveller is not told whose it was');
    rich(q);
    ok(
      R.homeInfo(q).options.some((o) => o.id === 'page'),
      tag + ': the next traveller has no use of it',
    );
  } else ok(false, tag + ': no next traveller');
  // switched off, it is as if there were none, and nothing is thrown away
  q.off.home = true;
  ok(!R.homeOf(q) && !R.actions(q).some((a) => a.section === 'home') && kept(q) === was, tag + ': not off when off');
}

/* ---------- company ---------- */
// Somebody of a calling, asked in their own town as a player would ask.
function ask(seed, call) {
  const s = R.newGame(seed),
    q = R.C.company.callings.find((k) => k.id === call),
    who = R.peopleOf(s, 'town').find((x) => x.age === 'grown' && !x.keeper && x.job && q.jobs.includes(x.job.id));
  if (!who) return null;
  R.setGodMode(s, true);
  const p = s.player,
    d = R.townDoor(s);
  R.travelTo(s, R.townArea(s), d.x, d.y);
  if (!R.move(s, 0, -1) || s.area !== 'town') return null;
  s.weather.storm = false;
  s.weather.changeAt = 1e9;
  for (let h = 0; h < 48 && !R.peopleNear(s).some((e) => e.p.id === who.id); h++) {
    s.time += 30;
    let v = R.nowAt(s, who);
    if (!v.area) continue;
    if (v.area !== 'town' && v.area !== s.area) {
      const b = R.buildingsOf(s, 'town').find((x) => x.id === v.area);
      p.x = b.door.ox;
      p.y = b.door.oy;
      R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy);
      v = R.nowAt(s, who);
    }
    if (v.area === s.area) (p.x = v.x), (p.y = v.y);
  }
  if (!R.meet(s, who.id)) return null;
  const mine = () => R.talkInfo(s).options.filter((o) => o.id === 'company');
  if (!mine().length) return null;
  p.coin = 0;
  R.talkUse(s, 'company', 'ask');
  ok(/days, then/.test(R.talkInfo(s).text.join(' ')), 'no terms given: ' + R.talkInfo(s).text);
  R.talkUse(s, 'company', 'go');
  ok(!R.mateOf(s) || !mine, 'came for nothing');
  p.coin = 50;
  R.meet(s, who.id);
  R.talkUse(s, 'company', 'ask');
  R.talkUse(s, 'company', 'go');
  ok(R.mateOf(s) && p.coin < 50, 'they did not come, or were not paid');
  return { s, who };
}
const saidOf = (s) => s.log.map((l) => l.msg);
for (const { id: call } of R.C.company.callings) {
  let done = 0;
  for (let seed = 1; seed < 90 && done < 4; seed++) {
    const got = ask(seed * 3, call);
    if (!got) continue;
    done++;
    const { s, who } = got,
      p = s.player,
      tag = call + ' in world ' + s.seed,
      home = 'town';
    ok(R.talkInfo(s) === null, tag + ': still standing there to be talked to');
    ok(R.nowAt(s, who).area === null && !R.peopleIn(s, home).some((e) => e.p.id === who.id), tag + ': in two places at once');
    const drain = R.stat(s, 'waterDrain', 1),
      them = s.company;
    s.company = [];
    ok(drain > R.stat(s, 'waterDrain', 1) * 1.2, tag + ': they drink nothing');
    s.company = them;
    // two days of wandering anywhere, with everything that happens on the way
    R.setGodMode(s, false);
    const places = ['overworld'];
    const walked = new Set();
    let waited = 0;
    for (let i = 0; i < 700 && !s.over && R.mateOf(s); i++) {
      rich(s);
      p.fuel = 2;
      p.mats = {};
      p.goods = {}; // (and light enough to walk)
      p.hp = p.hpMax = 300;
      walked.add(s.area + p.x + ',' + p.y);
      p.stamina = 80;
      if (i === 60) {
        R.setGodMode(s, true);
        const deep = R.places(s).find((q) => /Dungeon|Vault|Below|Deep/i.test(q.group));
        if (deep) R.jumpTo(s, deep.id);
        R.setGodMode(s, false);
      }
      if (i === 75) {
        R.setGodMode(s, true);
        R.travelTo(s, places[0], 18, 20);
        R.setGodMode(s, false);
      }
      const r = rnd();
      if (s.combat || r < 0.12) {
        const a = R.actions(s).filter((x) => typeof R[x.id] === 'function');
        const x = a[Math.floor(rnd() * a.length)];
        if (x) R[x.id](s, x.arg);
      } else {
        const d = [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ][Math.floor(i / 12 + rnd() * 1.4) % 4];
        R.move(s, d[0], d[1]);
      }
      for (const m of saidOf(s).slice(-6))
        if (m.includes(who.name))
          count.words.add(m.replace(/\w+/, '').slice(0, 60)), ok(!/\{\w+\}|undefined/.test(m), 'bad words: ' + m);
      const c = R.mateOf(s);
      if (!c) break;
      if (c.waits) waited++;
      if (R.mateHere(s)) {
        const info = R.companyInfo(s);
        ok(
          info && info.options.length && !/\{\w+\}|undefined|NaN/.test(JSON.stringify(info)),
          tag + ': bad window ' + JSON.stringify(info),
        );
        ok(!['vault', 'deep', 'sky', 'sea'].includes(R.areaRec(s).kind), tag + ': came along to a ' + R.areaRec(s).kind);
      }
      if (i % 90 === 0) {
        const b = again(s, tag);
        ok(b && JSON.stringify(b.company) === JSON.stringify(s.company), tag + ': company changed by saving');
      }
    }
    ok(walked.size > 60, tag + ': hardly walked: ' + walked.size);
    ok(waited > 3, tag + ': never waited at a door');
    count.company[call] = (count.company[call] || 0) + 1;
    if (R.mateOf(s)) {
      // and home again in the end, of their own accord
      rich(s);
      R.setGodMode(s, true);
      R.travelTo(s, 'overworld', 18, 20);
      s.time = s.company[0].until + 1500;
      s.weather.storm = false;
      if (s.company[0].waits) R.rest(s);
      rich(s);
      R.rest(s);
    }
    ok(!R.mateOf(s) || s.over, tag + ': never went home');
    ok(R.nowAt(s, who) && R.peopleOf(s, 'town').some((x) => x.id === who.id), tag + ': not at home again');
    // if you die, they are told of at home
    s.company = [{ town: 'town', id: who.id, name: who.name, role: who.role, seed: who.seed, call, since: s.time, until: s.time + 999, wish: 'ruin', said: {}, told: [], lands: [], last: 0 }]; // prettier-ignore
    s.over = { won: false, text: '' };
    if (R.nextTraveller(s, R.makeChar(rnd, s))) ok(!R.mateOf(s), tag + ': the dead have company');
    s.off.company = true;
    ok(!R.mateOf(s), tag + ': not off when off');
  }
  ok(done >= 3, 'hardly ever a ' + call + ' to ask: ' + done);
}
// a wish is granted on the spot it was for, once: a kind of place, and a great beast's den, which need not be a place
for (const wish of ['shrine', 'den']) {
  const s = R.newGame(4),
    who = R.peopleOf(s, 'town').find((x) => x.age === 'grown' && !x.keeper),
    i = 20 * W + 20;
  R.setGodMode(s, true);
  s.sites[i] = wish === 'den' ? null : { kind: wish };
  if (wish === 'den') Object.assign(s.creatures[0], { lair: 1, x: 20, y: 20 });
  s.company = [{ town: 'town', id: who.id, name: who.name, role: who.role, seed: who.seed, call: 'way', since: s.time, until: s.time + 2000, wish, said: {}, told: [], lands: [], last: 0 }]; // prettier-ignore
  s.player.x = 20;
  s.player.y = 20;
  const until = s.company[0].until;
  for (let k = 0; k < 2; k++) {
    s.combat = s.moment = null;
    R.rest(s);
  }
  ok(s.company[0] && s.company[0].seen && s.company[0].until === until + 1440, 'the wish to see a ' + wish + ' is not granted');
}
// a mason shows you a sign at a ruin you go through together
{
  let shown = 0;
  for (let w = 0; w < 6; w++) {
    const s = R.newGame(60 + w),
      who = R.peopleOf(s, 'town').find((x) => x.age === 'grown' && !x.keeper),
      i = Object.keys(s.sites).find((k) => s.sites[k].kind === 'ruin');
    if (i === undefined) continue;
    R.setGodMode(s, true);
    s.company = [{ town: 'town', id: who.id, name: who.name, role: who.role, seed: who.seed, call: 'stone', since: s.time, until: s.time + 9000, wish: 'vault', said: {}, told: [], lands: [], last: 0 }]; // prettier-ignore
    R.travelTo(s, s.area, i % W, Math.floor(i / W));
    s.combat = s.moment = null;
    s.weather.storm = false;
    const n = Object.keys(R.notebook(s).k).length;
    if (!R.search(s)) continue;
    ok(Object.keys(R.notebook(s).k).length > n, 'a mason showed no sign in world ' + s.seed);
    shown++;
  }
  ok(shown > 2, 'hardly a ruin gone through with a mason: ' + shown);
}
// nobody, however small, sets out with more than they can carry
{
  const s = R.newGame(42429);
  for (let k = 0; k < 1500; k++) {
    R.setCharacter(s, R.makeChar(rnd, s));
    ok(R.weight(s) <= R.carryCap(s) + 1e-9, s.char.race + ' ' + s.char.cls + ' sets out overloaded');
  }
}
ok(count.lights > N * 0.5, 'the window is hardly ever seen: ' + count.lights);
ok(count.words.size > 20, 'company says little: ' + count.words.size);
ok(count.away.size > 7, 'little goes on at home: ' + count.away.size);
console.log(
  count.homes + ' homes in ' + 2 * N + ' worlds, ' + count.lights + ' windows seen in the dark, ' + count.away.size + ' kinds of news at the door; company ' + JSON.stringify(count.company) + ', ' + count.words.size + ' things said', // prettier-ignore
);
if (process.env.SHOW) console.log([...count.words].join('\n'));
console.log(bad ? 'home problems: ' + bad : 'home ok');
process.exit(bad ? 1 : 0);
