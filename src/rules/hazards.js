/* What the land can do to you (commission 12): thin ice, soft ground, loose rock, rivers in flood, grass fires. Content:
   content/hazards.js. Switch: `hazards`.

   Nothing runs while you are away and nothing is stored about the land: where the ground is bad, when a river rises and
   where a fire is at any minute all follow from the seed and the clock (hazardAt), so a sign is always true. From the next
   tile you see what it is; on it, you have a moment (moments.js) to answer it.

   Kept in s.haz: at    where you stood before your last step      seen  { 'area:tile': kind } what you know of, for the map
     way   { 'area:tile': 1 } bad ground you have found the way over    told  what was last said about a flood or fire
     done  floods and fires that you have had your moment with          out   fires that a storm has put out */
import { C, H, TERR, W, biomeOf, byId, emit, idx, on, say, stream } from './core.js';
import { inOverworld, mapOf } from './areas.js';
import { VEC, windAt, windWord } from './beasts.js';
import { ACTIONS, NOTES, SWITCHES } from './hooks.js';
import { dirTo, groundHere, siteHere } from './map.js';
import { ENDS, startMoment } from './moments.js';
import { fogNow } from './astray.js';
import { climate } from './perils.js';
import { SYSTEMS, advance } from './systems.js';

SWITCHES.push(['hazards', 'The land: thin ice, soft ground, rockfall, floods and grass fires']);
const X = () => C.hazards.kinds;
const hz = (s) => (s.haz = s.haz || { seen: {}, way: {}, done: [], told: {} });
const keyOf = (area, i) => area + ':' + i;
const dayAt = (t) => Math.floor((t + 360) / 1440);
const at = (day, hour) => day * 1440 - 360 + hour * 60; // that hour of that day, on the clock of the game
const hourOf = (t) => ((((t + 360) % 1440) + 1440) % 1440) / 60;
const within = (h, [a, b]) => (a < b ? h >= a && h < b : h >= a || h < b);
const biomeAt = (s, area) => byId(C.biomes, s.areas[area].biome) || biomeOf(s);
const like = (name, part) => !!part && new RegExp(part).test(name);

/* ---------- bad ground ---------- */
// The kind of bad ground a tile is at time t, or null: worked out once for each land and kept while the page is open.
const LANDS = new WeakMap();
function groundOf(s, area) {
  const m = mapOf(s, area),
    have = LANDS.get(m.terrain);
  if (have) return have;
  const b = biomeAt(s, area),
    out = new Map(),
    K = X();
  for (let i = 0; i < W * H; i++) {
    const t = TERR[m.terrain[i]];
    if (m.sites[i] || (m.road && m.road[i]) || t === 'plain' || t === 'forest') continue;
    for (const id of ['ice', 'sand', 'rock']) {
      const o = K[id].on;
      let is = t === 'river' ? like(b.river.name, o.rivers) : t === 'special' ? like(b.special.name, o.specials) : false;
      if (t === 'mountain') is = !!o.mountains;
      if (t === 'hill' && o.foothills) is = [i + 1, i - 1, i + W, i - W].some((j) => TERR[m.terrain[j]] === 'mountain');
      if (is && stream(s.seed, 'bad:' + id + ':' + area + ':' + i)() < K[id].share) {
        out.set(i, id);
        break;
      }
    }
  }
  LANDS.set(m.terrain, out);
  return out;
}
/* ---------- rivers that rise ---------- */
// The flood of that day in that country: { from, to } in minutes, or null.
function floodOf(s, area, day) {
  const K = X().flood,
    b = biomeAt(s, area);
  if (!like(b.river.name, K.rivers)) return null;
  const r = stream(s.seed, 'flood:' + area + ':' + day);
  if (day < 2 || r() >= K.chance) return null;
  const from = at(day, K.from[0] + r() * (K.from[1] - K.from[0]));
  return { id: area + ':' + day, from, to: from + K.mins };
}
const floodNow = (s, area, t) => {
  const f = floodOf(s, area, dayAt(t));
  return f && t >= f.from && t < f.to ? f : null;
};
/* ---------- grass fires ---------- */
const FIRES = new Map();
const burnable = (b, t) => t === 'plain' || t === 'hill' || t === 'forest';
// The fire of that day in that country: { id, from, wind, reach: Map(tile => the minute it gets there) }, or null.
function fireOf(s, area, day) {
  const K = X().fire,
    b = biomeAt(s, area),
    key = s.seed + '|' + area + '|' + day;
  if (FIRES.has(key)) return FIRES.get(key);
  let out = null;
  const r = stream(s.seed, 'fire:' + area + ':' + day);
  if (day >= 2 && !b.melt && r() < (K.chance[climate(s, b)] || 0)) {
    const m = mapOf(s, area),
      from = at(day, K.from[0] + r() * (K.from[1] - K.from[0])),
      wind = windAt(s, from),
      start = [];
    for (let i = 0; i < W * H; i++) {
      const x = i % W,
        y = Math.floor(i / W);
      if (x > 3 && y > 3 && x < W - 4 && y < H - 4 && burnable(b, TERR[m.terrain[i]]) && !m.sites[i] && !(m.road && m.road[i]))
        start.push(i);
    }
    if (start.length > 80) {
      const o = start[Math.floor(r() * start.length)],
        [wx, wy] = VEC[wind],
        reach = new Map([[o, from]]),
        q = [o];
      // the soonest first: the wind carries it one way quickly, and the other way hardly at all
      while (q.length) {
        let n = 0;
        for (let k = 1; k < q.length; k++) if (reach.get(q[k]) < reach.get(q[n])) n = k;
        const i = q.splice(n, 1)[0],
          t = reach.get(i),
          x = i % W,
          y = Math.floor(i / W);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = x + dx,
            ny = y + dy,
            j = idx(nx, ny);
          if (
            nx < 1 ||
            ny < 1 ||
            nx >= W - 1 ||
            ny >= H - 1 ||
            !burnable(b, TERR[m.terrain[j]]) ||
            m.sites[j] ||
            (m.road && m.road[j])
          )
            continue;
          if (Math.max(Math.abs(nx - (o % W)), Math.abs(ny - Math.floor(o / W))) > K.reach) continue;
          const c = -(dx * wx + dy * wy) / Math.hypot(wx, wy), // 1 down the wind, -1 against it
            when = t + (c >= 0 ? K.step[1] + (K.step[0] - K.step[1]) * c : K.step[1] + (K.step[2] - K.step[1]) * -c);
          if (when > from + K.lasts || hourOf(when) < 6 || (reach.has(j) && reach.get(j) <= when)) continue;
          reach.set(j, when);
          if (!q.includes(j)) q.push(j);
        }
      }
      out = { id: area + ':' + day, from, wind, reach, to: Math.max(...reach.values()) + K.burns };
    }
  }
  if (FIRES.size > 60) FIRES.clear();
  FIRES.set(key, out);
  return out;
}
const fireNow = (s, area, t) => {
  if (s.haz && (s.haz.out || []).includes(area + ':' + dayAt(t))) return null;
  const f = fireOf(s, area, dayAt(t));
  return f && t >= f.from && t < f.to ? f : null;
};
const alight = (f, i, t) => f.reach.has(i) && t >= f.reach.get(i) && t < f.reach.get(i) + X().fire.burns;
const scorched = (f, i, t) => f.reach.has(i) && t >= f.reach.get(i) + X().fire.burns;

/* ---------- what is wrong with a tile ---------- */
function hazardAt(s, area, i, t) {
  if (s.off.hazards) return null;
  const m = mapOf(s, area),
    fire = fireNow(s, area, t);
  if (fire && alight(fire, i, t)) return { kind: 'fire', id: 'fire:' + fire.id + ':' + i };
  if (TERR[m.terrain[i]] === 'river' && !m.sites[i] && !(m.road && m.road[i])) {
    const f = floodNow(s, area, t);
    if (f) return { kind: 'flood', id: 'flood:' + f.id, to: f.to };
  }
  const id = groundOf(s, area).get(i);
  if (!id || (X()[id].hours && !within(hourOf(t), X()[id].hours))) return null;
  if (s.haz && s.haz.way[keyOf(area, i)]) return null;
  return { kind: id, id: null };
}
// What you can see of it round where you stand, for the view and the bot: [{ x, y, kind }].
function hazardsNear(s, far) {
  const out = [],
    p = s.player;
  if (s.off.hazards || !inOverworld(s)) return out;
  for (let y = Math.max(0, p.y - far); y <= Math.min(H - 1, p.y + far); y++)
    for (let x = Math.max(0, p.x - far); x <= Math.min(W - 1, p.x + far); x++) {
      const h = hazardAt(s, s.area, idx(x, y), s.time);
      if (h) out.push({ x, y, kind: h.kind });
    }
  return out;
}

/* ---------- signs ---------- */
const canLook = (s) => !s.weather.storm && !groundHere(s).blind && !fogNow(s);
function remember(s, i, kind) {
  const Z = hz(s),
    k = keyOf(s.area, i);
  if (Z.seen[k] === kind) return false;
  const all = Object.keys(Z.seen);
  if (all.length >= C.hazards.fresh) delete Z.seen[all[0]];
  Z.seen[k] = kind;
  return true;
}
function look(s) {
  const p = s.player,
    Z = hz(s);
  // the river you stand on or beside, before it rises
  const beside = [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].filter(([dx, dy]) => {
      const x = p.x + dx,
        y = p.y + dy;
      return x >= 0 && y >= 0 && x < W && y < H && TERR[s.terrain[idx(x, y)]] === 'river';
    }),
    F = beside.length ? floodOf(s, s.area, dayAt(s.time)) : null,
    K = X().flood;
  if (F && s.time < F.to && s.time >= F.from - K.warn) {
    const up = s.time >= F.from,
      key = F.id + (up ? 'up' : '');
    if (Z.told.flood !== key) {
      Z.told.flood = key;
      emit(s, 'hazardSeen', { kind: 'flood' });
      const left = F.to - s.time;
      say(
        s,
        !up
          ? /wash/.test(biomeOf(s).river.name)
            ? K.dry
            : K.sign
          : K.up
              .replace('{dir}', beside[0][0] || beside[0][1] ? dirTo(s, p.x + beside[0][0], p.y + beside[0][1]) : 'side of you')
              .replace('{hours}', left > 90 ? 'two hours or so' : left > 40 ? 'an hour or so' : 'less than an hour'),
        'bad',
      );
    }
  }
  if (!canLook(s)) return;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const x = p.x + dx,
        y = p.y + dy;
      if ((!dx && !dy) || x < 0 || y < 0 || x >= W || y >= H) continue;
      const h = hazardAt(s, s.area, idx(x, y), s.time);
      if (!h || h.kind === 'flood' || h.kind === 'fire') continue;
      if (remember(s, idx(x, y), h.kind) && Z.told[h.kind] !== s.time) {
        Z.told[h.kind] = s.time; // one line for each kind at a time
        say(s, X()[h.kind].sign.replace('{dir}', dirTo(s, x, y)), 'bad');
        emit(s, 'hazardSeen', { kind: h.kind });
      }
    }
}
// Where the nearest flame is: { d, x, y } or null.
function nearestFlame(s, f) {
  const p = s.player;
  let best = null;
  for (const i of f.reach.keys()) {
    if (!alight(f, i, s.time)) continue;
    const x = i % W,
      y = Math.floor(i / W),
      d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y));
    if (!best || d < best.d) best = { d, x, y };
  }
  return best;
}
function smell(s) {
  const f = fireNow(s, s.area, s.time),
    Z = hz(s),
    K = X().fire;
  if (!f) return;
  const q = nearestFlame(s, f);
  if (!q || q.d > 12) return;
  const p = s.player,
    when = f.reach.get(idx(p.x, p.y)),
    near = q.d <= 3 && when !== undefined && when > s.time;
  if (near && Z.told.fire !== f.id + 'near') {
    Z.told.fire = f.id + 'near';
    say(s, K.near.replace('{dir}', dirTo(s, q.x, q.y)), 'bad');
  } else if (!Z.told.fire || !Z.told.fire.startsWith(f.id)) {
    Z.told.fire = f.id;
    say(
      s,
      K.far
        .replace('{dir}', dirTo(s, q.x, q.y))
        .replace('{wind}', windWord(s))
        .replace('{way}', when !== undefined && when > s.time ? K.toward : K.off),
      'bad',
    );
  }
}

/* ---------- when it has you ---------- */
function strikes(s, stepped) {
  const p = s.player,
    i = idx(p.x, p.y),
    h = hazardAt(s, s.area, i, s.time),
    Z = hz(s);
  if (!h || (h.id && Z.done.includes(h.id))) return;
  // bad ground asks only when you step on it; a flood or a fire comes to you
  if (!h.id && !stepped) return;
  if (h.id) Z.done = Z.done.concat(h.id).slice(-30);
  remember(s, i, h.kind);
  startMoment(s, X()[h.kind].moment, { kind: h.kind, k: keyOf(s.area, i), from: Z.at || null });
}
const ENDED = (s, over, d, R) => {
  const Z = hz(s),
    p = s.player,
    f = d.from;
  if (R.way) (Z.way[d.k] = 1), delete Z.seen[d.k];
  if (over !== 'back' || s.over) return;
  if (f && f[0] === s.area && Math.max(Math.abs(f[1] - p.x), Math.abs(f[2] - p.y)) === 1) {
    p.x = f[1];
    p.y = f[2];
    s.lastGround = s.terrain[idx(p.x, p.y)];
  }
};
for (const id of ['ice', 'sand', 'rock', 'flood', 'fire']) ENDS[id] = ENDED;
on('did', (s, d) => {
  if (s.off.hazards || s.over || !s.player || s.godMode || d.id === 'answerMoment') return;
  if (!inOverworld(s) || s.player.aloft) return;
  const p = s.player,
    Z = hz(s),
    was = Z.now;
  if (d.id === 'move') Z.at = was;
  Z.now = [s.area, p.x, p.y];
  if (s.combat || s.moment) return;
  if (siteHere(s)) return smell(s);
  strikes(s, d.id === 'move');
  if (s.moment) return;
  look(s);
  smell(s);
});
// Out of it again: look about you at once, for the next step may be as bad.
on('momentEnd', (s) => {
  if (s.off.hazards || s.over || !s.player || !inOverworld(s) || s.player.aloft) return;
  hz(s).now = [s.area, s.player.x, s.player.y];
  if (!siteHere(s)) look(s);
});
SYSTEMS.push({
  id: 'hazards',
  fn(s) {
    // rain or snow puts a grass fire out, and it stays out
    if (!s.weather.storm || !inOverworld(s)) return;
    const f = fireOf(s, s.area, dayAt(s.time)),
      Z = hz(s);
    if (f && s.time >= f.from && !/dust|ash|gale/.test(biomeOf(s).storm.name) && !(Z.out || []).includes(f.id))
      Z.out = (Z.out || []).concat(f.id).slice(-9);
  },
});

/* ---------- which way does the fire go? ---------- */
function watchFire(s) {
  const f = fireNow(s, s.area, s.time);
  if (!f || s.over || s.combat) return false;
  advance(s, 5, 'rest');
  if (s.over) return true;
  const p = s.player,
    L = C.hazards.look;
  let best = null;
  for (let y = Math.max(0, p.y - 8); y <= Math.min(H - 1, p.y + 8); y++)
    for (let x = Math.max(0, p.x - 8); x <= Math.min(W - 1, p.x + 8); x++) {
      const i = idx(x, y),
        d = Math.abs(x - p.x) + Math.abs(y - p.y);
      if (!d || s.terrain[i] >= 6 || f.reach.has(i)) continue;
      if (!best || d < best.d) best = { d, x, y };
    }
  say(
    s,
    best
      ? L.open
          .replace('{dir}', dirTo(s, best.x, best.y))
          .replace('{tiles}', best.d < 3 ? 'it is not far' : best.d < 6 ? 'some way' : 'a good way')
      : L.shut,
    best ? 'good' : 'bad',
  );
  return true;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.moment || s.off.hazards || !inOverworld(s) || s.player.aloft) return;
  const f = fireNow(s, s.area, s.time),
    q = f && nearestFlame(s, f);
  if (q && q.d <= 7) a.push({ id: 'watchFire', label: C.hazards.look.label, hint: C.hazards.look.hint });
});
NOTES.push((s) => {
  if (s.off.hazards || !s.haz) return [];
  const n = {};
  for (const k in s.haz.seen) if (k.startsWith(s.area + ':')) n[s.haz.seen[k]] = (n[s.haz.seen[k]] || 0) + 1;
  const parts = Object.keys(n).map((k) => X()[k].known + ' (' + n[k] + ')');
  return parts.length
    ? [{ label: 'Bad ground you know of in this country', text: 'Marked on your map: ' + parts.join(', ') + '.' }]
    : [];
});

export { alight, fireNow, floodOf, hazardAt, hazardsNear, scorched, watchFire };
