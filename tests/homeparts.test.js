/* A home that grows (commission 13, rules/homeparts.js). Everything that can be added is paid for once, does its one thing,
   and only for somebody who has been away; the land's word on what is in its ground is true; what is put by, packed up,
   left behind or inherited is all there. Usage: node tests/homeparts.test.js [worlds] */
const { Rules: R } = require('./lib');
const W = R.W,
  N = +process.argv[2] || 40,
  X = R.C.home;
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
const calm = (s) => {
  const p = s.player;
  s.combat = s.moment = null;
  s.over = null;
  p.hp = p.hpMax;
  p.water = 5;
  p.warmth = 95;
  p.stamina = 95;
  s.weather.storm = false;
  s.weather.changeAt = s.time + 1e6;
};
const rich = (s) => {
  calm(s);
  s.player.fuel = 40;
  s.player.mats = { hide: 20, salvage: 20, herbs: 9, bone: 4 };
  s.player.goods = { timber: 9, cloth: 9, furs: 3, tools: 9, salt: 3, remedies: 2 };
};
const old = (s, id) => s.player.items.push({ id, base: 'th_cup', known: true, thing: { k: 'cup', old: 1 }, got: [s.area, 1] });
const xp = (s) => s.player.xp + s.player.level * 1e4;
const said = (s, n) => s.log.slice(-n).map((l) => l.msg).join(' '); // prettier-ignore
const again = (s) => {
  const b = R.deserialize(R.serialize(s));
  ok(b.state, 'a save does not load: ' + b.error);
  return b.state;
};
// everything there is of the player's in one place, for counting
const all = (h) => JSON.stringify([h.area, h.i, h.parts, h.shelf, h.store, h.kept, h.found, h.graves]);
const total = (s, k, id) =>
  ((s.player[k] || {})[id] || 0) + (s.homes || []).reduce((a, h) => a + (((h.store || {})[k] || {})[id] || 0), 0);
// does a word for a direction ('north-east') lead there, more or less?
const points = (a, b, dir) =>
  (b.x - a.x) * (/east/.test(dir) - /west/.test(dir)) + (b.y - a.y) * (/south/.test(dir) - /north/.test(dir)) > 0;
const settle = (s, want) => {
  const spots = [];
  for (let i = 0; i < W * R.H; i++) {
    s.player.x = i % W;
    s.player.y = Math.floor(i / W);
    if (R.canSettle(s) && (!want || want(i))) spots.push(i);
  }
  if (!spots.length) return false;
  const i = spots[Math.floor(rnd() * spots.length)];
  s.player.x = i % W;
  s.player.y = Math.floor(i / W);
  return true;
};
const away = (s, days) => {
  const h = R.homeHere(s),
    at = [h.area, h.i];
  calm(s);
  const far = Object.keys(s.areas).find((id) => s.areas[id].kind === 'region' && id !== h.area && !id.includes(':'));
  R.travelTo(s, far, 18, 18);
  calm(s);
  R.rest(s);
  s.time += days * 1440;
  calm(s);
  R.travelTo(s, at[0], at[1] % W, Math.floor(at[1] / W));
  calm(s);
  R.rest(s);
  calm(s);
};
const count = { built: {}, found: {}, seen: {}, none: 0, moves: 0, heirs: 0, told: 0, plain: 0 };

for (let w = 0; w < N; w++) {
  const s = R.newGame(4100 + w * 11);
  R.setGodMode(s, true);
  const sites = ['cave', 'ruin', 'spring', 'well'];
  const dig = X.under.finds[w % 8]; // half of them where there is something in the ground, one kind after another
  const holds = (i) => (R.homeUnder(s, s.area, i) || {}).id === (dig || {}).id;
  if (!(dig && settle(s, holds)) && !settle(s, w % 3 ? null : (i) => s.sites[i] && sites.includes(s.sites[i].kind)) && !settle(s))
    continue;
  const p = s.player,
    st = R.siteHere(s),
    tag = 'world ' + s.seed + ' at ' + (st ? st.kind : R.C.home.where.grounds && 'open ground'),
    x0 = xp(s);
  rich(s);
  /* ---------- what the ground holds ---------- */
  const told = R.homeSenses(s).old,
    under = R.homeUnder(s, s.area, p.y * W + p.x);
  ok(told === !!under, tag + ': the land says one thing of its ground and holds another');
  for (const id of ['hearth', 'roof', 'bed']) {
    rich(s);
    ok(R.homeUse(s, 'build', id), tag + ': no ' + id);
  }
  const h = s.homes[0];
  ok(!!h.found === told, tag + ': found ' + h.found + ', told of ' + told);
  ok(!R.homeSenses(s).old, tag + ': the ground still promises something');
  if (h.found) count.found[h.found] = (count.found[h.found] || 0) + 1;
  if (h.found === 'cellar') ok(h.parts.store && h.store, tag + ': a cellar that is no store');
  if (h.found === 'cistern') ok(h.parts.well, tag + ': a cistern that is no well');
  if (h.found === 'bones') ok(h.graves.length === 1, tag + ': no stone for whoever lies here');
  const x1 = xp(s);
  /* ---------- each addition ---------- */
  ok(!R.homeOpen(s, h).some((q) => q.asks), tag + ': a stable offered to somebody with no beast');
  p.items.push({ id: 987654, base: 'mule', known: true }); // (a stable is for somebody who has one)
  const offered = R.homeOpen(s, h).map((q) => q.id);
  for (const q of X.more) {
    const no = (q.not || []).some(
      (k) => k === h.site || k === ['plain', 'hill', 'mountain', 'forest', '', 'special'][s.terrain[h.i]],
    );
    if (!h.parts[q.id]) ok(offered.includes(q.id) !== no, tag + ': ' + q.id + (no ? ' offered' : ' not offered'));
    if (no) ok(!R.homeUse(s, 'build', q.id), tag + ': a ' + q.id + ' where none can be');
  }
  // with nothing, nothing; the window says so and has no more than a few buttons
  calm(s);
  Object.assign(p, { mats: {}, goods: {}, fuel: 0 });
  p.items = p.items.filter((it) => !it.thing);
  for (const pg of ['main', 'add', 'add2', 'store', 'shelf']) {
    R.homePage(pg);
    const info = R.homeInfo(s);
    ok(info && info.options.length <= 6 && !/\{\w+\}|undefined|NaN|\[object/.test(JSON.stringify(info)), tag + ': bad window ' + pg + ' ' + JSON.stringify(info)); // prettier-ignore
    if (pg.startsWith('add'))
      ok(info.options.filter((o) => o.id === 'build').length <= X.offers && info.options.every((o) => o.id !== 'build' || o.off), tag + ': something for nothing'); // prettier-ignore
  }
  R.homePage();
  for (const id of offered) ok(!R.homeUse(s, 'build', id), tag + ': built ' + id + ' of nothing');
  for (const id of offered) {
    rich(s);
    old(s, 91000);
    const q = X.more.find((k) => k.id === id),
      n0 = q.needs.filter((n) => !(n.open && ['cave', 'ruin', 'shelter'].includes(h.site))),
      had = JSON.stringify([p.mats, p.goods, p.fuel, p.items.length]);
    ok(R.homeUse(s, 'build', id) && h.parts[id], tag + ': cannot build ' + id);
    ok(!n0.length || JSON.stringify([p.mats, p.goods, p.fuel, p.items.length]) !== had, tag + ': ' + id + ' cost nothing');
    ok(!R.homeUse(s, 'build', id), tag + ': ' + id + ' twice');
    ok(id !== 'shrine' || (h.kept.shrine.id === 91000 && !p.items.some((it) => it.id === 91000)), tag + ': the old thing went astray'); // prettier-ignore
    p.items = p.items.filter((it) => it.id !== 91000);
    count.built[id] = (count.built[id] || 0) + 1;
  }
  ok(xp(s) === x1 && x1 === x0 + (h.found === 'signs' ? x1 - x0 : 0), tag + ': building taught something: ' + (x1 - x0) + ' and ' + (xp(s) - x1)); // prettier-ignore
  /* ---------- standing at home earns nothing ---------- */
  calm(s);
  Object.assign(p, { mats: {}, goods: {}, fuel: 2 });
  const items0 = p.items.length,
    c0 = p.coin,
    x2 = xp(s),
    lore = () => Object.keys((s.lore || { k: {} }).k).length * 10, // (what days out of doors teach anybody, anywhere)
    l0 = lore();
  for (let k = 0; k < 60; k++) {
    calm(s);
    R.rest(s);
    s.time += 180;
    if (h.parts.tower && k === 1) R.homeUse(s, 'climb');
  }
  ok(
    !p.mats.herbs && p.items.length === items0 && p.coin === c0 && xp(s) - x2 === lore() - l0,
    tag +
      ': a week at home earned something ' +
      JSON.stringify([p.mats, p.items.length - items0, p.coin - c0, xp(s) - x2]) +
      said(s, 3),
  );
  /* ---------- away, and home ---------- */
  s.player.wounds = [{ id: 'leg', until: s.time + 1e6 }];
  p.items = p.items.filter((it) => it.eq);
  away(s, 6.5);
  ok(h.trips === 1, tag + ': not come home');
  if (h.parts.garden) {
    const b = p.items.filter((it) => it.base === 'basket');
    ok(p.mats.herbs >= 3 && p.mats.herbs <= 5 && b.length === 2, tag + ': the garden gave ' + p.mats.herbs + ' and ' + b.length); // prettier-ignore
    p.stamina = 20;
    ok(R.useItem(s, b[0].id) && p.stamina === 55, tag + ': the basket does nothing');
    p.mats.herbs = 0;
    R.rest(s);
    ok(!p.mats.herbs, tag + ': picked twice');
    // with no room, it waits
    p.fuel = 500;
    away(s, 4.5);
    ok(!p.mats.herbs && h.ripe > 4, tag + ': the garden was picked into a full pack');
    p.fuel = 0;
    calm(s);
    R.rest(s);
    ok(p.mats.herbs > 0, tag + ': the garden did not wait');
  }
  if (h.parts.shrine) {
    s.player.wounds = [{ id: 'leg', until: s.time + 1e6 }];
    const was = h.mended;
    calm(s);
    R.sleep(s);
    ok(!s.player.wounds.length && h.mended === h.trips && was !== h.trips, tag + ': the shrine mends nothing');
    s.player.wounds = [{ id: 'leg', until: s.time + 1e6 }];
    calm(s);
    R.sleep(s);
    ok(s.player.wounds.length === 1, tag + ': the shrine mends every night');
    s.player.wounds = [];
  }
  if (h.parts.tower) {
    calm(s);
    const u = R.homeUnseen(s);
    ok(R.homeUse(s, 'climb'), tag + ': the tower cannot be climbed after a journey');
    if (u) {
      const m = R.mapOf(s, u.area);
      ok(m.sites[u.i].seen && m.seen[u.i] && new RegExp(u.dir).test(said(s, 5)), tag + ': what the tower shows is not there');
      const at = R.localPos(s, u.area, u.i % W, Math.floor(u.i / W));
      ok(points(p, at, u.dir), tag + ': the tower points the wrong way');
      count.seen[u.kind] = (count.seen[u.kind] || 0) + 1;
    } else count.none++;
    ok(!R.homeUse(s, 'climb'), tag + ': climbed twice for one journey');
  }
  if (h.parts.well) {
    p.water = 1;
    p.items = p.items.filter((it) => it.eq);
    p.items.push({ id: 91500, base: 'waterskin', known: true });
    ok(R.actions(s).some((a) => a.id === 'homeFill') && R.homeFill(s) && p.water > 2, tag + ': the well is dry');
  }
  if (h.parts.bench) {
    p.mats = { hide: 2, salvage: 2 };
    p.fuel = 1;
    p.items = p.items.filter((it) => it.base !== 'framepack');
    const cap = R.carryCap(s);
    ok(R.craft(s, 'framepack') && R.carryCap(s) === cap + 8, tag + ': no frame pack from the bench');
    ok(xp(s) - x2 < 60, tag + ': the bench teaches');
  }
  if (h.parts.store) {
    rich(s);
    const t0 = ['hide', 'salvage'].map((k) => total(s, 'mats', k)).concat(['timber', 'tools'].map((k) => total(s, 'goods', k)));
    ok(R.homeUse(s, 'putBy') && !p.mats.hide && !p.goods.timber && !R.homeUse(s, 'putBy'), tag + ': not all put by');
    ok(R.homeUse(again(s), 'takeAll'), tag + ': the store is lost in a save');
    away(s, 3);
    ok(R.homeUse(s, 'takeAll') && p.mats.hide, tag + ': the store is empty');
    const t1 = ['hide', 'salvage'].map((k) => total(s, 'mats', k)).concat(['timber', 'tools'].map((k) => total(s, 'goods', k)));
    ok(JSON.stringify(t0) === JSON.stringify(t1), tag + ': the store does not keep what is in it');
  }
  /* ---------- moving ---------- */
  rich(s);
  R.homeUse(s, 'putBy');
  const was = R.homePacked(h),
    m0 = JSON.stringify([was.mats, was.goods]);
  calm(s);
  p.mats = {};
  p.goods = {};
  ok(was.words && R.homeUse(s, 'packUp'), tag + ': cannot pack up');
  const gain = JSON.stringify([p.mats, p.goods]);
  ok(gain === m0 && !h.parts.bed && h.parts.hearth && h.parts.roof, tag + ': packed ' + m0 + ', carried ' + gain);
  ok(!R.homeUse(s, 'packUp'), tag + ': packed twice');
  const left = all(h),
    first = [h.area, h.i];
  ok(!R.canSettle(s), tag + ': a home on a home');
  p.x += p.x > 18 ? -2 : 2;
  ok(!R.canSettle(s), tag + ': a home on the doorstep of another');
  p.x = first[1] % W;
  // (sometimes over the border)
  if (w % 2) R.travelTo(s, Object.keys(s.areas).find((id) => s.areas[id].kind === 'region' && id !== h.area && !id.includes(':')), 18, 18); // prettier-ignore
  if (!settle(s)) continue;
  rich(s);
  R.survey(s);
  rich(s);
  ok(
    R.actions(s).some((a) => a.section === 'home' && a.label === X.move.offer.label),
    tag + ': no offer of another place',
  );
  ok(R.homeUse(s, 'build', 'hearth') && s.homes.length === 2 && s.homes[0] !== h, tag + ': the new place is not home');
  count.moves++;
  ok(all(h) === left, tag + ': the old place lost something');
  ok(R.livesIn(s, s.homes[0]) && !R.livesIn(s, h), tag + ': two homes at once');
  const s2 = again(s);
  ok(all(s2.homes[1]) === left && s2.homes.length === 2, tag + ': the old place is not in the save');
  // back at the old one: a roof but no fire, all its things, and it can be home again
  s.time += 12 * 1440;
  R.travelTo(s, first[0], first[1] % W, Math.floor(first[1] / W));
  calm(s);
  s.camp = null;
  R.rest(s);
  ok(R.homeHere(s) === h && R.inShelter(s) && !R.atFire(s), tag + ': the old place is warm, or no shelter');
  ok(h.last && h.last.length, tag + ': nothing is said of the old place');
  R.homePage();
  const info = R.homeInfo(s);
  ok(info.options.some((o) => o.id === 'live') && !info.options.some((o) => o.id === 'build') && !R.homeUse(s, 'build', 'bed'), tag + ': the old place can be built on'); // prettier-ignore
  ok(!/\{\w+\}|undefined/.test(JSON.stringify(info)), tag + ': bad words at the old place');
  ok(R.homeUse(s, 'live') && s.homes[0] === h && R.atFire(s), tag + ': cannot live there again');
  ok(all(h) === left, tag + ': something was lost by coming back');
  /* ---------- dying, and who comes next ---------- */
  rich(s);
  R.homeUse(s, 'build', 'bed');
  if (h.parts.store) R.homeUse(s, 'putBy');
  const who = s.char.name,
    kept = all(h),
    n = (h.graves || []).length;
  R.setGodMode(s, false);
  // out of the door on foot, and there it ends
  const step = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => R.passable(s, p.x + a, p.y + b)); // prettier-ignore
  calm(s);
  p.fuel = 0;
  p.mats = {};
  p.goods = {};
  if (!step || !R.move(s, step[0], step[1])) continue;
  calm(s);
  p.stamina = 0.01;
  p.water = 0;
  for (let k = 0; k < 40 && !s.over; k++) {
    s.combat = s.moment = null;
    p.water = 0;
    p.stamina = 0.01;
    R.survey(s);
  }
  if (!s.over || !R.nextTraveller(s, R.makeChar(rnd, s))) continue;
  count.heirs++;
  ok(h.graves && h.graves.length === n + 1 && h.graves[n].name === who && h.graves[n].how === 'thirst', tag + ': no stone for ' + who + ': ' + JSON.stringify(h.graves)); // prettier-ignore
  const g = h.graves.pop();
  if (!h.graves.length && !n) delete h.graves;
  ok(all(h).replace(',null]', ',[]]').replace(',[]]', '') === kept.replace(',null]', ',[]]').replace(',[]]', ''), tag + ': the heir finds less than was left'); // prettier-ignore
  (h.graves = h.graves || []).push(g);
  const q = again(s);
  R.setGodMode(q, true);
  R.travelTo(q, h.area, h.i % W, Math.floor(h.i / W));
  calm(q);
  R.rest(q);
  const L = (q.homes[0].last || []).join(' ');
  ok(L.includes(who) && /water/.test(L) && !/\{\w+\}|undefined/.test(L), tag + ': the heir is told ' + L);
  if (/last page/.test(L)) count.told++;
  R.homePage();
  ok(R.homeInfo(q).text.join(' ').includes('stones by the path'), tag + ': the heir does not see the stones');
  calm(q);
  R.sleep(q);
  ok(q.homes[0].who === q.char.name, tag + ': the heir does not live there');
}

/* ---------- a save from before any of this (the thin slice) ---------- */
{
  const s = R.newGame(4242);
  R.setGodMode(s, true);
  settle(s);
  for (const id of ['hearth', 'roof', 'bed']) rich(s), R.homeUse(s, 'build', id);
  const h = s.homes[0];
  for (const k of ['who', 'store', 'graves', 'found', 'went', 'ripe']) delete h[k];
  delete h.parts.store;
  delete h.parts.well;
  const q = again(s);
  rich(q);
  ok(q.homes[0].parts.bed && R.homeUse(q, 'build', 'store') && R.homeUse(q, 'putBy'), 'an old home cannot grow');
  away(q, 5);
  ok(q.homes[0].trips === 1 && q.homes[0].last.length, 'an old home is not come home to');
}
/* ---------- long random lives among several places: nothing on a shelf or in a store goes missing ---------- */
for (let w = 0; w < Math.ceil(N / 5); w++) {
  let s = R.newGame(9000 + w * 17);
  R.setGodMode(s, true);
  let id = 95000;
  const mine = new Map(); // item id -> where it should be
  for (let round = 0; round < 6; round++) {
    const regs = Object.keys(s.areas).filter((a) => s.areas[a].kind === 'region' && !a.includes(':'));
    R.travelTo(s, regs[Math.floor(rnd() * regs.length)], 18, 18);
    if ((s.homes || []).length < 4 && settle(s))
      for (const k of ['hearth', 'roof', 'bed', 'store']) rich(s), R.homeUse(s, 'build', k);
    else if (s.homes) {
      const h = s.homes[Math.floor(rnd() * s.homes.length)];
      R.travelTo(s, h.area, h.i % W, Math.floor(h.i / W));
      calm(s);
      R.homeUse(s, 'live');
    }
    const h = R.homeHere(s);
    if (!h) continue;
    calm(s);
    s.player.mats = {};
    s.player.goods = {};
    s.player.fuel = 0;
    old(s, ++id);
    if (R.homeUse(s, 'shelve', id)) mine.set(id, h.area + ':' + h.i);
    for (let k = 0; k < 60; k++) {
      calm(s);
      const a = R.actions(s).filter((x) => typeof R[x.id] === 'function' && !/Ask$/.test(x.id));
      const x = a[Math.floor(rnd() * a.length)];
      if (rnd() < 0.3 && x) R[x.id](s, x.arg);
      else {
        const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)]; // prettier-ignore
        R.move(s, d[0], d[1]);
      }
    }
    s.time += Math.floor(rnd() * 20) * 1440;
    s = again(s);
    const now = new Map((s.homes || []).flatMap((q) => q.shelf.map((e) => [e.item.id, q.area + ':' + q.i])));
    for (const [k, at] of mine) ok(now.get(k) === at, 'world ' + s.seed + ': a thing on a shelf is gone');
  }
  ok(s.homes.length <= X.move.most, 'more places than there can be');
  count.plain++;
}
for (const q of X.more) ok(count.built[q.id] > N * 0.25, 'hardly ever a ' + q.id + ': ' + count.built[q.id]);
if (N >= 40) for (const f of X.under.finds) ok(count.found[f.id], 'never found in the ground: ' + f.id);
ok(count.heirs > N * 0.4 && count.told > count.heirs * 0.6, 'few heirs, or no last page: ' + count.heirs + ', ' + count.told);
ok(count.moves > N * 0.7, 'few moves: ' + count.moves);
console.log('built ' + JSON.stringify(count.built) + '; in the ground ' + JSON.stringify(count.found) + '; from the tower ' + JSON.stringify(count.seen) + ', nothing new ' + count.none + '; ' + count.moves + ' moves, ' + count.heirs + ' heirs, ' + count.told + ' last pages'); // prettier-ignore
console.log(bad ? 'home parts problems: ' + bad : 'home parts ok');
process.exit(bad ? 1 : 0);
