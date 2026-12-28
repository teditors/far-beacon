/* Reasons to stay (commission 13): the last page, life after the ending, who comes to the door, the troubles of a house,
   neighbours, and what the towns lack. A page can always be written, says only what happened, and has no holes in it; nobody at
   the door has to be answered; no trouble takes away anything built; standing at home earns nothing.
   Usage: node tests/stay.test.js [worlds] */
const { Rules: R } = require('./lib');
const W = R.W,
  N = +process.argv[2] || 24,
  C = R.C,
  X = C.stay;
let bad = 0;
const ok = (cond, msg) => {
  if (!cond && ++bad && bad < 25) console.log('  not so: ' + msg);
};
let r0 = 7;
const rnd = () => (r0 = (r0 * 16807) % 2147483647) / 2147483647;
const again = (s, tag) => {
  const b = R.deserialize(R.serialize(s));
  ok(b.state, tag + ': a save with it does not load: ' + b.error);
  return b.state;
};
const clean = (t, tag) => ok(!/[{}]|undefined|NaN|null|\[object|  /.test(t), tag + ': a hole in "' + t + '"');
const calm = (s) => {
  const p = s.player;
  p.hp = p.hpMax;
  p.warmth = 90;
  p.water = 6;
  p.stamina = 100;
  s.combat = s.moment = null;
  s.weather.storm = 0;
};
const seen = { callers: {}, left: {}, woes: {}, aims: {}, lines: new Set(), opts: new Set() };

// A traveller with a home on some ground where one can be made, with these parts in it.
const PARTS = ['hearth', 'roof', 'bed', 'garden', 'well'];
function settled(seed, parts = PARTS) {
  const s = R.newGame(seed);
  R.setGodMode(s, true);
  const p = s.player;
  for (let k = 0; k < W * R.H; k++) {
    const i = (k * 389 + seed * 31) % (W * R.H);
    p.x = i % W;
    p.y = Math.floor(i / W);
    if (p.x < 3 || p.y < 3 || p.x > W - 4 || p.y > R.H - 4 || !R.canSettle(s) || s.sites[i]) continue;
    const way = [[1, 0], [0, 1], [-1, 0], [0, -1]].find(([a, b]) => R.passable(s, p.x + a, p.y + b)); // prettier-ignore
    if (!way) continue;
    p.fuel = 9;
    calm(s);
    if (!R.homeUse(s, 'build', 'hearth')) continue;
    const h = R.homeOf(s);
    for (const q of parts) h.parts[q] = h.parts[q] || { t: s.time, mat: {} };
    s.way = way;
    return s;
  }
  throw new Error('nowhere to live in world ' + seed);
}
// Out of the door, so many days gone, and in again.
function away(s, days) {
  const [a, b] = s.way;
  calm(s);
  ok(R.move(s, a, b), 'the way out is blocked, world ' + s.seed);
  calm(s);
  s.time += Math.round(days * 1440);
  ok(R.move(s, -a, -b) && R.homeHere(s), 'the way in is blocked, world ' + s.seed);
  calm(s);
}
const said = (s) => (R.homeOf(s).last || []).join('\n');
const built = (h) => JSON.stringify([Object.keys(h.parts).sort(), h.laid, h.shelf, h.i, h.area]);
function pageOk(s, tag) {
  const p = R.lastPage(s);
  ok(p.lines.length >= 5 && p.lines.length <= 32, tag + ': a page of ' + p.lines.length + ' lines');
  for (const l of p.lines) {
    clean(l, tag);
    ok(/^["“A-Z0-9]/.test(l) && /[.!?"]$/.test(l), tag + ': not a sentence: "' + l + '"');
    seen.lines.add(l.replace(/[A-Z0-9][\w']*/g, '#'));
  }
  ok(p.text.includes(p.sign) && p.sign.includes(String(s.seed)), tag + ': no way back to that world on its page');
  return p;
}

/* ---------- the page of a world nobody did anything in, and of one that ended ---------- */
for (let w = 0; w < N; w++) {
  const s = R.newGame(300 + w * 17),
    tag = 'world ' + s.seed,
    was = JSON.stringify(s);
  pageOk(s, tag);
  ok(JSON.stringify(s) === was, tag + ': reading the page changes the world');
  R.survey(s);
  R.move(s, 0, 1) || R.move(s, 1, 0) || R.move(s, 0, -1);
  pageOk(s, tag);
  // it ends well: by its own trouble, or the old story
  const main = R.mainPlot(s);
  ok(!R.stayOn(s) && !R.canStay(s), tag + ': staying before it is over');
  s.over = main && main.kind !== 'relic' ? { won: true, ending: 'It is over.', plot: main.kind } : { won: true };
  if (main) main.done = main.known = true;
  const land = JSON.stringify([s.areas.overworld.sites, s.areas.overworld.terrain, s.world]);
  const fin = pageOk(s, tag + ' ended');
  ok(!/undone|unheard/.test(fin.text), tag + ': ended, and not');
  ok(R.stayOn(s) && !s.over && s.after, tag + ': you cannot stay');
  ok(!R.stayOn(s), tag + ': staying twice');
  ok(!s.player.items.some((i) => i.base === 'relic' || i.base === 'key'), tag + ': the relic is still in the pack');
  ok(land === JSON.stringify([s.areas.overworld.sites, s.areas.overworld.terrain, s.world]), tag + ': staying changes the land');
  const b = again(s, tag);
  ok(b.after && b.after.day === s.after.day, tag + ': a save forgets that it ended');
  pageOk(s, tag + ' after');
  if (w % 3) {
    // (to see what comes after those: the house is finished, and then somebody lives in it)
    const all = Object.fromEntries(R.C.home.steps.concat(R.C.home.more).map((q) => [q.id, { t: 0, mat: {} }]));
    s.homes = [{ id: 'h', area: s.area, i: s.player.y * W + s.player.x, name: 'the house', high: 0, site: '', since: 1, by: 'x', owner: s.travellers || 1, parts: all, laid: {}, shelf: [], been: {}, trips: 1, left: 0 }]; // prettier-ignore
    if (w % 3 === 2) s.homes[0].folk = [{ town: 'town', id: 'x', name: 'Una', role: 'weaver', seed: 1, climate: 'temperate', call: 'water', day: 1 }]; // prettier-ignore
  }
  for (const a of s.world && w % 2 ? Object.values(s.areas) : []) if (a.kind === 'region') a.visited = true;
  // something quiet to do, which says what it is and where
  const l = R.aims(s);
  ok(l.length >= 2 && l.length <= C.after.offers, tag + ': ' + l.length + ' aims');
  ok(l.filter((a) => a.on).length === 1, tag + ': not one aim on the goal line');
  for (const a of l) {
    seen.aims[a.id] = 1;
    clean(a.name + ' ' + a.text, tag);
    ok(a.n < a.of, tag + ': an aim that is done is offered: ' + a.id);
    ok(R.followAim(s, a.id) && R.aims(s).find((q) => q.on).id === a.id, tag + ': cannot follow ' + a.id);
    const o = R.objective(s);
    clean(o.text, tag);
    ok(o.text.startsWith(C.after.goal), tag + ': the goal line says "' + o.text + '"');
    const g = R.goalMark(s);
    ok(!g || Number.isFinite(g.x + g.y), tag + ': a mark nowhere, for ' + a.id);
  }
  ok(!R.followAim(s, 'nothing'), tag + ': an aim that is not there');
  // the stone by the gate
  const at = R.stoneAt(s);
  ok(at && s.areas[at.area], tag + ': no stone');
  R.travelTo(s, at.area, at.x, at.y);
  R.travelTo(s, at.area, at.x, at.y + 1);
  calm(s);
  if (R.passable(s, at.x, at.y + 1) && R.move(s, 0, -1) && s.player.x === at.x && s.player.y === at.y)
    ok(s.after.read === 1 && s.log.some((q) => /stone/.test(q.msg || q)), tag + ': the stone cannot be read');
  // the actions still work, and it can be lost again without an end to it
  ok(R.actions(s).length > 0, tag + ': nothing to do after the ending');
  s.over = { won: false, cause: 'cold' };
  pageOk(s, tag + ' and then died');
}

/* ---------- travellers one after another ---------- */
{
  const s = settled(41);
  for (let k = 0; k < 7; k++) {
    s.time += 3 * 1440;
    R.survey(s);
    s.player.hp = 0;
    s.over = { won: false, cause: ['cold', 'thirst', 'slain', 'fever', 'land', 'drowned', 'x'][k], by: 'wolf' };
    R.emit(s, 'did', { id: 'survey' });
    const p = pageOk(s, 'traveller ' + (k + 1));
    ok(k > 3 || p.text.split(s.book.who[k].name.split(' ')[0]).length > 1, 'traveller ' + (k + 1) + ' is not on the page');
    s.tun.lives = 99;
    ok(R.nextTraveller(s, R.makeChar(rnd, s)), 'nobody comes after traveller ' + (k + 1));
    calm(s);
  }
  ok(s.book.who.length >= 7, 'the book forgot somebody: ' + s.book.who.length);
}

/* ---------- who comes to the door ---------- */
for (let w = 0; w < N; w++) {
  const s = settled(900 + w * 11),
    h = R.homeOf(s),
    tag = 'home in world ' + s.seed;
  s.lost = w % 3 ? [] : [{ id: 0, town: R.townId(R.allTowns(s)[0]), name: 'Ansel' }];
  if (w % 4 === 0) s.after = { t: 0, day: 1, who: 'X', plot: 'relic', town: 'town', done: [] };
  const was = built(h);
  for (let k = 0; k < 26; k++) {
    const before = JSON.stringify(s.due || []);
    away(s, 1 + (k % 3) * 0.7);
    clean(said(s), tag);
    const c = s.caller;
    if (s.woe) seen.woes[s.woe.id] = 1;
    if (k % 5 === 4) again(s, tag);
    if (!c) {
      for (const d of JSON.parse(before)) if (!(s.due || []).some((q) => q.id === d.id && q.t === d.t)) seen.left[d.id] = 1;
    } else {
      seen.callers[c.id] = 1;
      const q = X.callers.find((o) => o.id === c.id);
      ok(q && !q.left, tag + ': nobody is at the door, and is');
      const a = R.actions(s).find((o) => o.section === 'caller');
      ok(a, tag + ': no way to talk to ' + c.id);
      if (a) clean(a.label + a.hint, tag);
      const kinds = [];
      for (let n = 0; n < 6 && s.caller === c; n++) {
        const I = R.callerInfo(s);
        clean(I.title + ' ' + I.text.join(' '), tag);
        ok(I.options.length && I.options.length < 6, tag + ': ' + c.id + ' has ' + I.options.length + ' things to say');
        for (const o of I.options) clean(o.label + ' ' + (o.note || ''), tag);
        s.player.coin = 60;
        const l = I.options.filter((o) => !o.off),
          o = l[(k + n + w) % l.length],
          num = s.log.length;
        ok(R.callerUse(s, o.id, o.arg), tag + ': ' + c.id + ' ' + o.id + ' cannot be done');
        seen.opts.add(c.id + ' ' + o.id);
        kinds.push(o.id);
        for (const m of s.log.slice(num ? -4 : 0)) clean(m.msg || m.text || String(m.m || ''), tag);
        ok(s.player.coin >= 0, tag + ': in debt');
        calm(s);
      }
      if (k % 7 === 6 && s.caller) {
        // left standing, they go
        s.time += X.call.hours * 60 + 10;
        R.survey(s);
        ok(!s.caller, tag + ': ' + c.id + ' stays for ever');
      }
      delete s.caller;
    }
    ok(built(h) === was, tag + ': something built was lost');
    // a trouble: sometimes seen to, sometimes not
    if (s.woe && !s.woe.done && k % 2) {
      const l = R.homeInfo(s).options.filter((o) => o.id === 'woe');
      ok(l.length, tag + ': nothing to be done about ' + s.woe.id);
      s.player.fuel = 9;
      s.player.mats = { hide: 2, herbs: 3 };
      const id = s.woe.id,
        o = R.homeInfo(s).options.find((q) => q.id === 'woe' && !q.off);
      if (o) {
        ok(R.homeUse(s, 'woe', o.arg), tag + ': ' + id + ' ' + o.arg + ' cannot be done');
        ok(!s.woe || s.woe.done, tag + ': ' + id + ' is not seen to');
        seen.opts.add(id + ' ' + o.arg);
      }
      calm(s);
    }
    ok((h.near || []).length <= X.near.most, tag + ': too many neighbours');
    if ((h.near || []).length) {
      R.homeUse(s, 'page', 'near');
      const P = R.homeInfo(s);
      clean(P.text.join(' ') + P.options.map((o) => o.label).join(' '), tag);
      const o = P.options.find((q) => q.id === 'nearBuy');
      if (o) {
        s.player.coin = 20;
        ok(R.homeUse(s, 'nearBuy', o.arg), tag + ': the neighbour will not sell');
        ok(!R.homeUse(s, 'nearBuy', o.arg), tag + ': the neighbour sells twice');
      }
      R.homeUse(s, 'page', 'main');
    }
    const coin = s.player.coin;
    if (R.homeInfo(s).options.some((o) => o.id === 'bowl')) R.homeUse(s, 'bowl');
    R.sleep(s);
    calm(s);
    ok(s.player.coin === coin, tag + ': staying at home earns coin');
    s.over = null;
    if (!R.homeHere(s)) break;
  }
  if ((h.near || []).length === X.near.most) ok(h.place && h.name === h.place, tag + ': three neighbours and no name');
  pageOk(s, tag);
}
/* ---------- what the towns lack ---------- */
let wants = 0,
  crafts = 0;
for (let w = 0; w < N; w++) {
  const s = R.newGame(500 + w * 23);
  R.setGodMode(s, true);
  for (const t of R.allTowns(s)) {
    if (t.realm) continue;
    const q = R.wantOf(s, t),
      tag = 'what ' + t.name + ' lacks, world ' + s.seed;
    wants++;
    ok(q && JSON.stringify(R.wantOf(s, t)) === JSON.stringify(q), tag + ': not the same twice');
    if (q.kind === 'item') {
      crafts++;
      ok(C.bases.some((b) => b.id === q.id), tag + ': no such thing as ' + q.id); // prettier-ignore
    } else {
      const g = C.trade.goods.find((k) => k.id === q.id);
      ok(!R.townMakes(s, t, g) && R.townMakes(s, q.from, g) && q.from !== t, tag + ': carried from nowhere');
    }
  }
}
{
  // brought to the home town again and again: it pays, then rests; and the way is shown
  const s = R.newGame(523);
  R.setGodMode(s, true);
  s.time = 10 * 60 + 1440;
  const t = R.allTowns(s)[0],
    d = R.townDoor(s, t);
  R.travelTo(s, R.townArea(s, t), d.x, d.y);
  ok(R.enterTown(s, d.x, d.y - 1), 'no way into the town');
  const i = +Object.keys(s.sites).find((k) => s.sites[k] && s.sites[k].kind === 'shop');
  s.player.x = i % W;
  s.player.y = Math.floor(i / W);
  const q = R.wantOf(s, t),
    stock = () =>
      q.kind === 'item' ? s.player.items.push(R.makeItem(s, q.id, null, null, true)) : (s.player.goods = { [q.id]: q.n });
  t.stock = (t.stock || []).filter((k) => k.base !== q.id);
  const pays = [];
  for (let k = 0; k < 5; k++) {
    const day = R.clock(s).day;
    s.time = (day - 1) * 1440 + 11 * 60;
    calm(s);
    ok(R.actions(s).some((a) => a.section === 'want'), 'the shop does not say what is lacking'); // prettier-ignore
    s.player.goods = {};
    s.player.items = s.player.items.filter((o) => o.base !== q.id);
    if (k < 2) ok(!R.wantUse(s, 'give'), 'paid for nothing');
    stock();
    const c = s.player.coin;
    ok(R.wantUse(s, 'give'), 'it will not take what it asked for');
    pays.push(s.player.coin - c);
    stock();
    ok(!R.wantUse(s, 'give'), 'it wants the same again at once');
    for (const l of R.wantInfo(s).text) clean(l, 'the want');
    if (k === 2 && q.kind === 'goods') {
      ok(R.wantUse(s, 'route') && !R.wantUse(s, 'route') && !R.wantUse(s, 'part'), 'the carter');
    }
    for (const n of R.worldNotes(s)) clean(n.label + ' ' + n.text, 'the notes');
    s.time += (X.living.days + 1) * 1440;
    if (k === 3 && q.kind === 'goods') {
      const c2 = s.player.coin;
      s.time = (R.clock(s).day - 1) * 1440 + 11 * 60;
      ok(R.wantUse(s, 'part') && s.player.coin - c2 <= X.living.route.most, 'the carter owes you something');
      ok(!R.wantUse(s, 'part'), 'and pays it twice');
    }
  }
  ok(pays[0] < pays[2] && pays[4] <= pays[3] + 1, 'the price goes ' + pays);
  again(s, 'after trading');
  pageOk(s, 'after trading');
}

/* ---------- everything has been seen ---------- */
for (const q of X.callers) ok((q.left ? seen.left : seen.callers)[q.id] || (q.left && !q.first), 'nobody ever met: ' + q.id); // prettier-ignore
for (const q of X.woes) ok(seen.woes[q.id], 'a trouble that never comes: ' + q.id);
ok(Object.keys(seen.aims).length >= 5, 'aims seen: ' + Object.keys(seen.aims));
console.log(
  (bad ? 'FAILED: ' + bad : 'ok') +
    ': ' + N * 2 + ' worlds; ' + seen.lines.size + ' kinds of line on a page; at the door: ' + Object.keys(seen.callers).length + ', left there: ' + Object.keys(seen.left).length + ', troubles: ' + Object.keys(seen.woes).length + ', answers tried: ' + seen.opts.size + '; ' + wants + ' towns lack something, ' + crafts + ' of them a thing from a bench', // prettier-ignore
);
process.exit(bad ? 1 : 0);
