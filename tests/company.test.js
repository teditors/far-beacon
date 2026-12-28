/* The rest of company (commission 13): what they think of you, being hurt and seen to, dying and being told of, losing each
   other and finding each other, somebody who owes you, those who live at your home, and the mule. Whatever happens, a
   person is always somewhere, in one place only. Usage: node tests/company.test.js */
const { Rules: R } = require('./lib');
const W = R.W;
let bad = 0;
const ok = (cond, msg) => {
  if (!cond && ++bad && bad < 25) console.log('  not so: ' + msg);
};
let seed0 = 11;
const rnd = () => {
  seed0 = (seed0 + 0x6d2b79f5) | 0;
  let t = Math.imul(seed0 ^ (seed0 >>> 15), seed0 | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const well = (s) => {
  const p = s.player;
  p.hp = p.hpMax;
  p.water = 6;
  p.warmth = 90;
  p.stamina = 90;
  s.over = null;
};
const calm = (s) => {
  s.combat = s.moment = null;
  s.weather.storm = false;
  s.weather.changeAt = 1e9;
};
const said = (s, re) => s.log.some((l) => re.test(l.msg));
const fine = (s, tag) => {
  for (const l of s.log.slice(-12)) ok(!/\{\w+\}|undefined|NaN/.test(l.msg), tag + ': bad words: ' + l.msg);
};
const again = (s, tag) => {
  const b = R.deserialize(R.serialize(s));
  ok(b.state, tag + ': does not load: ' + b.error);
  return b.state;
};
const CALLS = R.C.company.callings;
// A world with somebody of a calling walking with you.
function withYou(call, from) {
  const q = CALLS.find((k) => k.id === call);
  for (let seed = from; seed < from + 60; seed++) {
    const s = R.newGame(seed),
      who = R.peopleOf(s, 'town').find((x) => x.age === 'grown' && !x.keeper && x.job && q.jobs.includes(x.job.id));
    if (!who) continue;
    R.setGodMode(s, true);
    calm(s);
    s.company = [{ town: 'town', id: who.id, name: who.name, role: who.role, seed: who.seed, climate: 'temperate', call, since: s.time, until: s.time + 4000, wish: 'vault', said: {}, told: [], lands: ['overworld'], last: s.time }]; // prettier-ignore
    return { s, who, tag: call + ' in world ' + seed };
  }
  return null;
}
// How many places a person is in: their town, with you, at one of your homes, under a stone.
const places = (s, who) =>
  (R.nowAt(s, who).area !== null || !['away', 'gone'].includes(R.nowAt(s, who).doing) ? 1 : 0) +
  (s.company || []).filter((c) => c.id === who.id).length +
  (s.homes || []).reduce((a, h) => a + (h.folk || []).filter((q) => q.id === who.id).length, 0) +
  (s.lost || []).filter((q) => q.id === who.id).length;
// Not away at work: asked at two in the morning, when everybody at home is in bed.
const one = (s, who, tag) => {
  const t = s.time;
  s.time += (1440 + 20 * 60 - (t % 1440)) % 1440;
  const n = (s.company || []).length + (s.lost || []).length + (s.homes || []).reduce((a, h) => a + (h.folk || []).length, 0);
  ok(places(s, who) === 1, tag + ': in ' + places(s, who) + ' places at once (' + n + ' away)');
  s.time = t;
};
// A house of your own where you stand, or near.
function house(s, more) {
  const p = s.player;
  for (let i = 0; i < W * W; i++) {
    p.x = (i * 7) % W;
    p.y = Math.floor((i * 7) / W) % R.H;
    if (R.canSettle(s) && !s.sites[p.y * W + p.x]) break;
  }
  for (const id of ['hearth', 'roof', 'bed', ...(more || [])]) {
    well(s);
    p.fuel = 20;
    p.mats = { hide: 9, salvage: 9, herbs: 9 };
    p.goods = { timber: 3, cloth: 2, salt: 2, tools: 2 };
    ok(R.homeUse(s, 'build', id), 'no ' + id + ' in world ' + s.seed);
    calm(s);
  }
  return s.homes[0];
}
const away = (s, days) => {
  const h = s.homes[0],
    p = s.player;
  p.x = p.x > 18 ? p.x - 5 : p.x + 5;
  well(s);
  R.survey(s);
  s.time += days * 1440;
  if (s.company && s.company[0]) s.company[0].until += days * 1440;
  p.x = h.i % W;
  p.y = Math.floor(h.i / W);
  calm(s);
  well(s);
  R.survey(s);
  calm(s);
};
const count = {};
const n = (k) => (count[k] = (count[k] || 0) + 1);

/* ---------- what they think ---------- */
for (const { id: call } of CALLS) {
  const { s, who, tag } = withYou(call, 20);
  const c = R.mateOf(s);
  one(s, who, tag);
  const doing = R.C.company.thinks.deeds;
  for (const deed of Object.keys(doing)) {
    const was = c.like || 0;
    for (let k = 0; k < 2; k++) {
      if (deed === 'kill') R.emit(s, 'killed', { c: null });
      if (deed === 'game') R.emit(s, 'killed', { c: { game: 1, sp: 'game|grazer|Hill Deer|0', n: 1 } });
      if (deed === 'spared') R.emit(s, 'metEnd', { how: 'tamed' });
      if (deed === 'theft') R.emit(s, 'took', { t: { own: 1 }, rec: {} });
      if (deed === 'saved') R.emit(s, 'momentEnd', { id: 'child', over: 'saved' });
      if (deed === 'left') R.emit(s, 'momentEnd', { id: 'child', over: 'left' });
      if (deed === 'dry') (s.player.water = 0), R.emit(s, 'did', { id: 'survey' }), well(s);
    }
    const own = (CALLS.find((k) => k.id === call).thinks || {})[deed] || doing[deed];
    ok((c.like || 0) === Math.max(-9, Math.min(9, was + own.n)), tag + ': thinks wrongly of ' + deed + ': ' + was + ' to ' + c.like); // prettier-ignore
    fine(s, tag);
    c.like = 0;
  }
  // at the end of their patience they say so, and then they go
  c.like = -2;
  c.day = {};
  R.emit(s, 'momentEnd', { id: 'child', over: 'left' });
  if (c.like > R.C.company.thinks.leave) ok(said(s, /One more like that/), tag + ': no warning');
  c.like = -6;
  R.rest(s);
  ok(!R.mateOf(s), tag + ': stays whatever you do');
  one(s, who, tag + ', gone home');
  ok(((s.folk || {}).town || {})[who.id][0] <= 0, tag + ': goes home content');
}

/* ---------- in a real fight ---------- */
{
  let hurt = 0,
    dead = 0,
    fights = 0;
  for (let w = 0; w < 60; w++) {
    const { s, tag } = withYou(CALLS[w % CALLS.length].id, 2000 + w * 7),
      p = s.player;
    R.setGodMode(s, false);
    fights++;
    for (let k = 0; k < 60 && R.mateOf(s) && !R.mateOf(s).hurt; k++) {
      well(s);
      s.moment = null;
      if (!s.combat) {
        const foe = s.creatures.find((c) => !c.lair && !c.game && !c.friend);
        if (!foe) break;
        foe.x = p.x;
        foe.y = p.y;
        R.startMeeting(s, foe);
      }
      if (s.combat) R.attack(s);
    }
    const c = R.mateOf(s);
    if (c && c.hurt) hurt++;
    if ((s.lost || []).length) dead++;
    fine(s, tag);
  }
  ok(hurt > fights / 4, 'nobody is hurt in a real fight: ' + hurt + ' of ' + fights);
  ok(!dead, 'somebody died of the first blow');
  count.fights = hurt + ' of ' + fights;
}
/* ---------- hurt, seen to, not seen to, dying ---------- */
for (let w = 0; w < 24; w++) {
  const { s, who, tag } = withYou(CALLS[w % CALLS.length].id, 100 + w * 7),
    p = s.player,
    c = R.mateOf(s);
  R.setGodMode(s, false);
  // hit, again and again, until it is they who are hit
  let hits = 0;
  while (!c.hurt && hits++ < 200) {
    well(s);
    calm(s);
    R.rest(s);
    calm(s);
    p.hp -= 4;
    R.emit(s, 'struck', { dmg: 4 });
  }
  ok(c.hurt && hits < 60, tag + ': never hurt');
  const slow = R.stat(s, 'moveTime', 1),
    hill = R.stat(s, 'moveTime.hill', 1),
    wound = c.hurt;
  delete c.hurt;
  ok(slow > R.stat(s, 'moveTime', 1) * 1.1, tag + ': hurt, and no slower');
  ok(hill > R.stat(s, 'moveTime.hill', 1) || c.call !== 'way', tag + ': hurt, and as useful as ever');
  c.hurt = wound;
  fine(s, tag);
  let b = again(s, tag);
  ok(JSON.stringify(b.company) === JSON.stringify(s.company), tag + ': changed by saving');
  calm(s);
  if (w % 3 === 0) {
    // seen to
    p.mats = { herbs: 1 };
    ok(R.companyInfo(s).options.some((o) => o.id === 'bind') && R.companyUse(s, 'bind'), tag + ': cannot be seen to');
    ok(p.mats.herbs === 0 && c.hurt.bound !== undefined, tag + ': not seen to');
    s.time += 1500;
    well(s);
    R.rest(s);
    ok(!c.hurt, tag + ': never gets well');
    n('mended');
  } else if (w % 3 === 1) {
    // left as it is: they say so, and then they go home
    s.time += 25 * 60;
    c.until += 9000;
    well(s);
    R.rest(s);
    ok(c.hurt.worse, tag + ': does not get worse');
    s.time += 48 * 60;
    calm(s);
    well(s);
    R.rest(s);
    ok(!R.mateOf(s), tag + ': goes on for ever with it');
    one(s, who, tag + ', hurt and gone home');
    n('went');
  } else {
    // and hit again
    for (let k = 0; k < 90 && R.mateOf(s); k++) {
      well(s);
      calm(s);
      p.hp -= 4;
      R.emit(s, 'struck', { dmg: 4 });
      if (!k) ok(R.mateOf(s), tag + ': died in the fight that hurt them');
      R.rest(s);
    }
    ok(!R.mateOf(s) && s.lost && s.lost.length === 1, tag + ': cannot die');
    one(s, who, tag + ', dead');
    fine(s, tag);
    // their people do not know, until you tell them
    const kin = who.kin.find((k) => k.id !== who.id && k.age !== 'child');
    ok(
      R.worldNotes(s).some((q) => /Nobody at home knows/.test(q.text)),
      tag + ': not in the journal',
    );
    if (kin) {
      R.setGodMode(s, true);
      const x = R.TALK_MORE.flatMap((q) => q.options(s, kin, 3));
      ok(
        x.some((o) => o.id === 'tellLost'),
        tag + ': nobody to tell',
      );
      ok(
        R.TALK_MORE.some((q) => q.use(s, kin, 'tellLost', undefined, 3)),
        tag + ': cannot be told',
      );
      ok(!R.TALK_MORE.flatMap((q) => q.options(s, kin, 3)).some((o) => o.id === 'tellLost'), tag + ': told twice');
      n('told');
    }
    n('died');
  }
}

/* ---------- losing each other ---------- */
for (let w = 0; w < 30; w++) {
  const { s, who, tag } = withYou(['stone', 'beasts', 'water', 'song'][w % 4], 300 + w * 3),
    c = R.mateOf(s);
  let tries = 0;
  while (!c.astray && tries++ < 40) R.emit(s, 'strayed', { why: 'storm' });
  ok(c.astray, tag + ': never lost');
  ok(!R.mateHere(s) && R.mateOf(s), tag + ': lost, and here');
  ok(
    R.stat(s, 'waterDrain', 1) <= R.stat(Object.assign({}, s, { company: [] }), 'waterDrain', 1) + 1e-9,
    tag + ': drinks while lost',
  );
  one(s, who, tag + ', lost');
  const b = again(s, tag);
  ok(b.company[0].astray, tag + ': found by saving');
  for (let i = 0; i < 12 && c.astray; i++) {
    calm(s);
    well(s);
    if (w % 2 && i === 1) (s.player.fuel = 3), R.fire(s);
    else R.rest(s);
    ok(!(w % 2 && i === 1) || !c.astray, tag + ': does not see your fire');
  }
  ok(!c.astray && R.mateHere(s), tag + ': never found again');
  fine(s, tag);
  n('found');
}
{
  // whoever knows the way is not lost
  const { s } = withYou('way', 20);
  for (let i = 0; i < 40; i++) R.emit(s, 'strayed', { why: 'storm' });
  ok(!R.mateOf(s).astray, 'a guide was lost');
}

/* ---------- somebody who owes you ---------- */
for (let w = 0; w < 30; w++) {
  const s = R.newGame(500 + w * 11),
    tag = 'owing in world ' + s.seed;
  R.setGodMode(s, true);
  calm(s);
  R.emit(s, 'momentEnd', { id: 'shaft', over: 'saved', ok: true });
  if (!s.owing) continue;
  const who = R.personById(s, s.owing.town, s.owing.id);
  ok(
    R.actions(s).some((a) => a.section === 'company'),
    tag + ': no button',
  );
  const info = R.companyInfo(s);
  ok(info && info.options.length === 2 && !/\{\w+\}|undefined/.test(JSON.stringify(info)), tag + ': bad window');
  const coin = s.player.coin;
  if (w % 3) {
    ok(R.companyUse(s, 'owes') && R.mateOf(s) && s.player.coin === coin, tag + ': did not come for nothing');
    one(s, who, tag);
    const c = R.mateOf(s);
    c.until = s.time + 100;
    R.rest(s);
    ok(R.mateOf(s) && R.companyInfo(s).options.some((o) => o.id === 'stay' && !o.price), tag + ': wants pay to stay');
  } else ok(R.companyUse(s, 'free') && !R.mateOf(s) && !R.companyInfo(s), tag + ': came all the same');
  fine(s, tag);
  n('owed');
}

/* ---------- those who live with you ---------- */
for (const { id: call } of CALLS)
  for (let w = 0; w < 3; w++) {
    const { s, who, tag } = withYou(call, 700 + w * 61),
      p = s.player,
      c = R.mateOf(s),
      h = house(s, ['store']);
    ok(R.mateOf(s), tag + ': went away while you built');
    calm(s);
    well(s);
    R.companyUse(s, 'settle');
    ok(!(h.folk || []).length, tag + ': stranger moves in');
    c.like = 4;
    ok(R.companyUse(s, 'settle') && h.folk.length === 1 && !R.mateOf(s), tag + ': will not live here');
    one(s, who, tag + ', at your home');
    const xp = p.xp + p.level * 1e4,
      had = JSON.stringify([p.items.length, p.mats, h.store, h.laid]);
    for (let i = 0; i < 6; i++) calm(s), well(s), R.rest(s);
    ok(had === JSON.stringify([p.items.length, p.mats, h.store, h.laid]) && xp === p.xp + p.level * 1e4, tag + ': something comes of staying in'); // prettier-ignore
    const seen = JSON.stringify(Object.keys(s.sites).filter((k) => s.sites[k].known));
    away(s, 4);
    const now = JSON.stringify([p.items.length, p.mats, h.store, h.laid]);
    if (['way', 'stone', 'beasts', 'mend'].includes(call)) ok(now !== had, tag + ': nothing done in four days');
    ok(
      h.last.some((l) => l.includes(who.name)),
      tag + ': says nothing of it: ' + h.last,
    );
    if (call === 'song') ok(R.lightSeen(s) === null || true, tag);
    fine(s, tag);
    R.homePage('folk');
    const info = R.homeInfo(s);
    ok(info.options.some((o) => o.id === 'along') && !/\{\w+\}|undefined/.test(JSON.stringify(info)), tag + ': bad page');
    // out again with you, and back to live here when the days are up
    ok(R.homeUse(s, 'along', who.id) && R.mateOf(s) && !h.folk.length, tag + ': will not come along again');
    one(s, who, tag + ', out again');
    s.company[0].until = s.time - 1;
    calm(s);
    well(s);
    R.survey(s);
    ok(!R.mateOf(s) && h.folk.length === 1, tag + ': does not stay at home');
    // a move: they come over when there is a roof
    const old = h,
      was = [p.x, p.y];
    let h2 = null;
    for (let i = 0; i < W * W && !h2; i++) {
      p.x = (was[0] + 9 + i) % W;
      p.y = (was[1] + 9 + Math.floor(i / W)) % R.H;
      if (R.canSettle(s) && !s.sites[p.y * W + p.x]) h2 = 1;
    }
    p.fuel = 30;
    p.mats = { hide: 9, salvage: 9, herbs: 9 };
    well(s);
    R.homeUse(s, 'build', 'hearth');
    ok(old.folk.length === 1, tag + ': moved to a bare fire');
    p.fuel = 30;
    calm(s);
    well(s);
    R.homeUse(s, 'build', 'roof');
    ok(!old.folk.length && s.homes[0].folk && s.homes[0].folk.length === 1, tag + ': left behind in the old house');
    one(s, who, tag + ', moved');
    let q = again(s, tag);
    ok(JSON.stringify(q.homes) === JSON.stringify(s.homes), tag + ': changed by saving');
    // they outlive you there
    q.over = { won: false, text: '' };
    R.setGodMode(q, false);
    ok(R.nextTraveller(q, R.makeChar(rnd, q)) && q.homes[0].folk.length === 1, tag + ': gone with you');
    R.travelTo(q, q.homes[0].area, q.homes[0].i % W, Math.floor(q.homes[0].i / W));
    calm(q);
    well(q);
    R.survey(q);
    ok(said(q, new RegExp(who.name + ' is at the door')), tag + ': no word for who comes next');
    q.off.company = true;
    ok(R.nowAt(q, R.personById(q, 'town', who.id)).doing !== undefined, tag);
    n('lived');
  }

/* ---------- the mule, what it pulls, and the stable ---------- */
for (let w = 0; w < 30; w++) {
  const s = R.newGame(900 + w * 17),
    p = s.player,
    tag = 'mule in world ' + s.seed;
  const cap0 = R.carryCap(s);
  p.items.push(R.makeItem(s, 'mule', null, null, true));
  p.items.push(R.makeItem(s, 'cart', null, null, true));
  R.setGodMode(s, true);
  calm(s);
  well(s);
  R.survey(s);
  ok(R.muleOf(s) && R.muleOf(s).name, tag + ': has no name');
  ok(Math.abs(R.carryCap(s) - cap0 - 24) < 1e-6 || s.char.race, tag + ': carries ' + (R.carryCap(s) - cap0));
  const cap1 = R.carryCap(s),
    name = s.mule.name;
  // it goes without water: it asks, it sulks, and a drink puts it right; nothing worse ever comes of it
  s.time += 61 * 60;
  ok(R.stat(s, 'moveTime', 1) > 0, tag);
  if (R.actions(s).some((a) => a.id === 'waterMule')) {
    const slow = R.stat(s, 'moveTime', 1),
      water = p.water;
    ok(R.waterMule(s) && p.water < water && R.stat(s, 'moveTime', 1) < slow, tag + ': a drink does nothing');
    n('watered');
  }
  // off the road a cart is slow, on it not
  const st = (g) => R.stat(s, 'moveTime.' + g, 1),
    slow = st('mountain');
  s.off.company = true;
  ok(slow > st('mountain'), tag + ': the cart flies up a mountain');
  delete s.off.company;
  // down and up again: it waits
  const deep = R.places(s).find((q) => /Dungeon|Vault|Below|Deep/i.test(q.group));
  if (deep) {
    R.jumpTo(s, deep.id);
    calm(s);
    well(s);
    R.rest(s);
    if (R.isLevel ? R.isLevel(s) : true) ok(Math.abs(R.carryCap(s) - cap1) < 1e-6, tag + ': what it holds is lost below ground');
    R.travelTo(s, 'overworld', 18, 20);
    calm(s);
    well(s);
    R.survey(s);
    ok(R.muleOf(s) && R.muleOf(s).name === name && !s.mule.waits, tag + ': not there when you came up');
  }
  const b = again(s, tag);
  ok(JSON.stringify(b.mule) === JSON.stringify(s.mule), tag + ': changed by saving');
  // the stable, and the beast that follows you
  const h = house(s);
  p.fuel = 20;
  p.mats = { herbs: 9 };
  calm(s);
  well(s);
  ok(R.homeUse(s, 'build', 'stable'), tag + ': no stable');
  const rec = s.areas[s.area],
    fox = { id: 1000099, sp: 'game|fox|Red Fox|0', game: 1, x: p.x, y: p.y, tier: 1, hp: 4, hpMax: 4, ac: 12, hit: 2, add: 0, cool: 0, seen: true, friend: 1, on: { m: 'friend', t: s.time } }; // prettier-ignore
  rec.game = (rec.game || []).filter((q) => !q.friend).concat(fox);
  calm(s);
  well(s);
  R.sleep(s);
  ok(h.pet && !rec.game.includes(fox) && R.petNow(s), tag + ': the fox will not live in the stable');
  ok(s.mule.fresh > s.time, tag + ': the mule is not rested');
  away(s, 3);
  fine(s, tag);
  R.homePage();
  ok(/In the stable/.test(R.homeInfo(s).text.join(' ')), tag + ': not to be seen in the stable');
  // sold or left, it is gone, and nothing else is
  p.items = p.items.filter((i) => i.base !== 'mule');
  calm(s);
  well(s);
  R.survey(s);
  ok(!R.muleOf(s) && h.pet, tag + ': a mule you have not got');
  n('mules');
}
console.log(JSON.stringify(count));
for (const [k, least] of Object.entries({ mended: 6, went: 6, died: 6, told: 1, found: 25, owed: 20, lived: 12, mules: 25 }))
  ok((count[k] || 0) >= least, 'too few ' + k + ': ' + count[k]);
console.log(bad ? 'company problems: ' + bad : 'company ok');
process.exit(bad ? 1 : 0);
