// What a bot does that wants a home (C13): SETTLE=1 node tests/playtest.js 150. It stops where the land is good, builds a
// piece at a time from what it happens to carry, goes in for the night when it is near, and moves when it has gone a long
// way. SETTLE=far never settles where it began; SETTLE=near takes the first place that will do; SETTLE=well waits for a good one. It keeps count of where it settled
// and what came of it.
const { Rules: R } = require('./lib');
const W = 36;
const HOW = process.env.SETTLE;
const KEEP = { mats: 5, goods: ['timber', 'cloth', 'furs', 'tools', 'salt', 'remedies'] };
const GOOD = { water: 2, walls: 1.5, wood: 1, road: 1, view: 0.5, old: 1, dry: -2, wild: -3, bare: -0.5, wind: -1 };
const free = (s) => !s.over && !s.combat && !s.moment && R.inOverworld(s) && !s.realm && !R.aloft(s);
const score = (s) => {
  const f = R.homeSenses(s);
  return Object.keys(GOOD).reduce((a, k) => a + (f[k] ? GOOD[k] : 0), 0);
};
const homeAt = (s) => {
  const h = R.homeOf(s);
  if (!h || !s.areas[h.area] || !R.inOverworld(s) || s.realm) return null;
  const p = R.localPos(s, h.area, h.i % W, Math.floor(h.i / W));
  return { h, x: p.x, y: p.y, d: Math.abs(p.x - s.player.x) + Math.abs(p.y - s.player.y) };
};
// What it could build now, or bring something toward (never its last wood).
const buildable = (s, h) =>
  R.homeOpen(s, h).find((q) => R.homeWants(s, h, q).all) ||
  R.homeOpen(s, h).find((q) => R.homeWants(s, h, q).have.some((n) => !n.any.some((a) => a.fuel)));
// It has something to make a roof of: until then, a home would only be a fire.
const cover = (s) => {
  const m = s.player.mats || {},
    g = s.player.goods || {};
  return (m.hide || 0) >= 2 || (m.salvage || 0) >= 3 || g.cloth || g.furs || s.player.fuel >= 5;
};
// How much wood it likes to carry: more, while there is something to be built with it.
const wood = (s) => {
  const H = HOW ? homeAt(s) : null;
  return H && H.d < 12 && R.homeOpen(s, H.h).length ? 8 : HOW && cover(s) ? 7 : 4;
};
// The first days in a new place go into its roof and its bed, as long as there is water.
const working = (s, H) =>
  H && H.d < 8 && R.clock(s).day - H.h.since < 3 && !R.homeHas(H.h, 'bed') && s.player.water > 3 && !s.weather.storm;
// Whoever is at the door gets the first answer it can afford; a trouble of the house is seen to if it can be; and the neighbour
// with salve is bought from.
function door(s, stats) {
  const p = s.player,
    I = R.callerInfo(s),
    c = s.caller;
  if (I) {
    const o = I.options.find((k) => k.id !== 'ware' && !k.off && !(k.price > p.coin));
    if (o && R.callerUse(s, o.id, o.arg)) {
      stats.met = (stats.met || 0) + 1;
      stats.who = Object.assign(stats.who || {}, { [c.id]: 1 });
      return true;
    }
  }
  if (s.woe && !s.woe.done && p.stamina > 30) {
    R.homePage();
    const o = R.homeInfo(s).options.find((k) => k.id === 'woe' && !k.off && k.arg !== 'sit');
    if (o && (!/wood/.test(o.note || '') || p.fuel >= 9) && R.homeUse(s, 'woe', o.arg)) return true;
  }
  const h = R.homeOf(s),
    q = (h.near || []).find((k) => k.id === 'herbwife' && k.trip !== h.trips);
  return !!q && p.coin >= 15 && !p.items.some((i) => i.base === 'salve') && R.homeUse(s, 'nearBuy', q.id);
}
// Something to do about a home, where the bot stands: true if it did it.
function settle(s, stats) {
  if (!HOW || !free(s)) return false;
  const p = s.player,
    at = R.homeHere(s),
    H = homeAt(s),
    use = (id, arg) => R.homeUse(s, id, arg);
  if (at) {
    if (!R.livesIn(s, at)) return use('live');
    if (door(s, stats)) return true;
    if (p.water < 2 && !R.homeHas(at, 'well')) return false;
    if (R.homeHas(at, 'well') && p.water < R.waterCap(s) - 0.5) return R.homeFill(s);
    const q = buildable(s, at);
    if (q && (p.fuel >= 1 || q.id !== 'garden') && use('build', q.id)) {
      stats.built = stats.built || {};
      if (R.homeHas(at, q.id)) stats.built[q.id] = 1;
      return true;
    }
    if (R.homeHas(at, 'tower') && at.looked !== at.trips && use('climb')) return true;
    // a night in: when it is dark, or the day has been long
    const tired = p.stamina < 45 || p.hp < p.hpMax * 0.6 || (!R.clock(s).isDay && !(s.fresh && s.fresh.until > s.time + 600));
    if (tired && p.water > 2.5) {
      stats.nights = (stats.nights || 0) + 1;
      return R.sleep(s);
    }
    return false;
  }
  // working on it: wood from close by, while the first three steps are not done
  if (working(s, H) && R.groundHere(s).gather && p.fuel < 10 && p.stamina > 30 && R.weight(s) < R.carryCap(s) * 0.8) {
    stats.chores = (stats.chores || 0) + 1;
    if (R.gather(s)) return true;
  }
  // a new place: a good one, with the wood for its fire and some to spare, and not while there is one in reach
  if (p.fuel < 2 || p.water < 3 || s.weather.storm || p.stamina < 25 || (H && H.d < 26)) return false;
  if (HOW === 'far' && !H && R.homeSenses(s).start) return false;
  R.homePage();
  if (!R.homeInfo(s)) return false;
  if (HOW !== 'near' && !cover(s)) return false;
  if (score(s) < (HOW === 'near' ? 0.5 : HOW === 'well' ? 3.5 : 2)) return false;
  if (!use('build', 'hearth')) return false;
  const h = R.homeOf(s);
  stats.homes = (stats.homes || []).concat(h.site || R.TERR[s.terrain[h.i]]);
  return true;
}
// In a shop: what its home (or the home it would like) still wants, one thing a visit, and only from what it can spare.
function shop(s) {
  if (!HOW) return;
  const w = R.wantInfo(s);
  for (const o of (w && w.options) || []) if (!o.off) R.wantUse(s, o.id);
  const h = R.homeOf(s),
    want = (h ? R.homeOpen(s, h) : R.homeSteps().slice(1)).flatMap((q) =>
      (h ? R.homeWants(s, h, q).left : q.needs).filter((n) => !n.any.some((a) => a.fuel)).flatMap((n) => n.any),
    );
  for (const a of want) {
    const m = a.goods && R.market(s).find((g) => g.id === a.goods);
    if (m && m.stock > 0 && m.have < a.n && s.player.coin >= m.buy + 12 && R.weight(s) + m.wt < R.carryCap(s) * 0.7)
      return R.buyGood(s, m.id);
  }
}
// Somewhere to turn aside to: home, when it is near and there is a reason.
function woods(s) {
  let best = null;
  for (let y = Math.max(1, s.player.y - 6); y <= Math.min(W - 2, s.player.y + 6); y++)
    for (let x = Math.max(1, s.player.x - 6); x <= Math.min(W - 2, s.player.x + 6); x++) {
      const i = y * W + x,
        d = Math.abs(x - s.player.x) + Math.abs(y - s.player.y);
      if (s.seen[i] && R.passable(s, x, y) && R.terrainInfo(s, s.terrain[i]).gather && (!best || d < best.d)) best = { x, y, d };
    }
  return best && best.d ? best : null;
}
function homeward(s) {
  const H = HOW && free(s) ? homeAt(s) : null,
    p = s.player;
  if (H && !H.d && working(s, H)) return woods(s);
  if (!H || !H.d || H.d > 9 || p.water < 2 + H.d * 0.25) return null;
  const night = !R.clock(s).isDay && !(s.fresh && s.fresh.until > s.time);
  if ((night && p.stamina < 75) || p.stamina < 30 || p.hp < p.hpMax * 0.5) return H;
  if (buildable(s, H.h) && H.d <= 6) return H;
  return H.d < 8 && working(s, H) ? woods(s) : null;
}
function tell(res) {
  if (!HOW) return;
  const by = {},
    n = (k) => res.reduce((a, r) => a + (r[k] || 0), 0),
    parts = {};
  for (const r of res) {
    for (const k in r.built || {}) parts[k] = (parts[k] || 0) + 1;
    const k = (r.homes || ['none'])[0];
    by[k] = by[k] || [0, 0];
    by[k][0]++;
    if (r.won) by[k][1]++;
  }
  console.log('settled first at (worlds, wins)', JSON.stringify(by));
  const who = {};
  for (const r of res) for (const k in r.who || {}) who[k] = (who[k] || 0) + 1;
  console.log('at the door', n('met'), JSON.stringify(who));
  console.log('homes', res.reduce((a, r) => a + (r.homes || []).length, 0), ' nights at home', n('nights'), ' built', JSON.stringify(parts)); // prettier-ignore
}
module.exports = { HOW, KEEP, wood, homeward, settle, shop, tell };
