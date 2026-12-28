// An honest bot: walks tile by tile toward its goal, drinks at water it has seen, rests, sleeps, uses the town, fights or flees.
const { Rules } = require('./lib');
const ROAD = require('./journey'); // what it does about the troubles of the journey (C12)
{
  let a = 12345;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
} // repeatable runs
const HOME = require('./settler'); // a home, if it wants one (C13): SETTLE=1
const MATES = require('./fellow'); // somebody to go with, and a mule (C13): MATE=1, MULE=1
const R = Rules,
  W = 36;
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
// Every place is given in the frame of the region the bot stands in, so places in other regions lie off its edges and
// the bot walks toward them across borders.
const loc = (s, p) => (p && p.area ? R.localPos(s, p.area, p.x, p.y) : p);
const door = (s) => {
  const d = R.townDoor(s);
  return R.localPos(s, R.townArea(s), d.x, d.y);
}; // the tile below the town's south side, where the road comes in
// The hours the town keeps (C11): is this door open to it now? The elder can be woken; for a shop it does not wait.
const openNow = (s, kind) => {
  const id = R.curTown(s).id || 'town',
    d = R.doorNow(s, id, kind);
  if (d === 'shut' && kind === 'elder') R.knock(s, kind);
  return R.doorNow(s, id, kind) !== 'shut';
};
let trail = [];
// The world's great trouble, when it is not the relic: where its next step is, in this region's frame.
const plotMain = (s) => {
  const m = R.mainPlot(s);
  return m && m.kind !== 'relic' ? m : null;
};
const townDoorOf = (s, id) => {
  const t = R.townById(s, id) || s.town,
    d = R.townDoor(s, t);
  return R.localPos(s, R.townArea(s, t), d.x, d.y);
};
// The great trouble's next place, by its route (rules/route.js): below, above, under the water or through a door, the
// route gives the next place to stand and what to do there (act); a town is walked into from its door.
// What the great trouble wants now: its goal, or its giver's town when its way needs wings the traveller lacks (the
// elder gives each new traveller what the last one was given).
const plotGoalFor = (s, m) => {
  if (!m.known) return { town: m.giver };
  const g = R.plotGoal(s, m);
  if (g && !g.town) {
    const rt = R.route(s, g);
    if (rt && rt.fly && !R.canFly(s)) return { town: m.giver };
  }
  return g;
};
function plotTarget(s, m) {
  const g = plotGoalFor(s, m);
  if (!g) return null;
  const rt = R.route(s, g);
  if (!rt) return null;
  if (rt.town) return Object.assign(townDoorOf(s, rt.town), { town: rt.town });
  if (rt.x === undefined) return null;
  return { x: rt.x, y: rt.y, act: rt.act, fly: rt.fly, id: g.cid, here: rt.here };
}
// Do what a route asks at the place it led to: take off first if it needs wings, drink gills before going under, light
// a torch before going down into the dark.
function doAct(s, t) {
  const p = s.player;
  if (t.fly && !R.aloft(s)) {
    if (s.weather.storm) {
      R.rest(s);
      return true;
    }
    if (p.stamina < 22) {
      R.rest(s);
      return true;
    }
    R.takeOff(s);
  }
  if (t.act === 'enterWater' && !R.breathes(s)) {
    const g = p.items.find((i) => i.base === 'gills');
    if (g) R.useItem(s, g.id);
  }
  if ((t.act === 'enterDeep' || t.act === 'goDown' || t.act === 'enterWater') && !R.stat(s, 'nightSight', 0)) {
    const tc = p.items.find((i) => i.base === 'torch');
    if (tc) R.useItem(s, tc.id);
  }
  if (t.act === 'leaveTown') return R.move(s, 0, 1);
  const ok = R[t.act] && R[t.act](s);
  if (R.aloft(s) && t.act !== 'takeOff') R.land(s);
  return ok;
}
function target(s) {
  const pm = plotMain(s);
  if (pm) {
    const t = plotTarget(s, pm);
    if (t) return t;
  }
  const q = s.quest,
    v0 = R.findSite(s, 'vault'),
    v = Object.assign({ st: v0.st }, loc(s, v0));
  const loose = (b) => {
    const l = R.findLoose(s, b);
    if (!l) return null;
    return s.areas[l.area].kind === 'region' ? loc(s, l) : v;
  };
  if (!R.hasItem(s, 'relic')) {
    const l = loose('relic');
    if (l) return l;
  }
  if (!R.hasItem(s, 'key') && !R.hasItem(s, 'relic') && !v.st.open) {
    const l = loose('key');
    if (l) return l;
  }
  if (R.hasItem(s, 'relic')) return loc(s, q.dest === 'beacon' ? s.goal : R.findSite(s, 'shrine'));
  if (v.st.open || R.hasItem(s, 'key')) return v;
  if (!q.told) return door(s);
  if (q.key === 'beast') {
    const b = R.beastOf(s);
    if (b) return Object.assign(loc(s, b), { id: b.c.id });
    return v;
  }
  if (q.key === 'ruin') return loc(s, R.keyRuin(s));
  return v;
}
// Water it knows of: seen springs and wells here and in the regions around, in this region's frame.
function farWater(s) {
  let best = null,
    bd = 1e9;
  for (const id in s.areas) {
    if (id === s.area || s.areas[id].kind !== 'region' || !s.areas[id].map) continue;
    const m = s.areas[id].map;
    for (const k in m.sites) {
      const st = m.sites[k];
      if (!st.seen || st.kind !== 'spring' || (st.known && st.foul)) continue;
      const p = R.localPos(s, id, k % W, Math.floor(k / W)),
        d = dist(p, s.player);
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
  }
  return best ? { p: best, d: bd } : null;
}
// Every water it knows of, here and in the regions around, in this region's frame.
function allWater(s) {
  const out = [];
  for (const id in s.areas) {
    if (id === s.area || s.areas[id].kind !== 'region' || !s.areas[id].map) continue;
    const m = s.areas[id].map;
    for (const k in m.sites) {
      const st = m.sites[k];
      if (st.seen && st.kind === 'spring' && !(st.known && st.foul && s.player.fuel < 1))
        out.push(R.localPos(s, id, k % W, Math.floor(k / W)));
    }
  }
  for (const k in s.sites) {
    const st = s.sites[k];
    if (
      st.seen &&
      (st.kind === 'well' || st.kind === 'hamlet' || (st.kind === 'spring' && !(st.known && st.foul && s.player.fuel < 1)))
    )
      out.push({ x: k % W, y: Math.floor(k / W) });
  }
  return out;
}
const p0coin = (s) => s.player.coin;
function knownWater(s) {
  let best = null,
    bd = 1e9;
  {
    const f = farWater(s);
    if (f) {
      best = f.p;
      bd = f.d;
    }
  }
  for (const k in s.sites) {
    const st = s.sites[k];
    if (!st.seen) continue;
    const ok =
      st.kind === 'well' ||
      st.kind === 'town' ||
      (st.kind === 'wayfarer' && st.way === 'waterseller' && !st.gone && st.have > 0 && p0coin(s) >= 2) ||
      (st.kind === 'spring' && !(st.known && st.foul && s.player.fuel < 1)) ||
      (st.kind === 'ruin' && st.water > 0.5);
    if (!ok) continue;
    const p = st.kind === 'town' ? door(s) : { x: k % W, y: Math.floor(k / W) },
      d = dist(p, s.player);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  for (let i = 0; i < W * W; i++)
    if (s.seen[i] && s.terrain[i] === 4 && R.terrainInfo(s, 4).drink) {
      const p = { x: i % W, y: Math.floor(i / W) },
        d = dist(p, s.player);
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
  return best ? { p: best, d: bd } : null;
}
function step(s, to) {
  const t = ROAD.reckon(s, to);
  const p = s.player,
    out = (o) => o.x < 0 || o.y < 0 || o.x >= W || o.y >= W; // outdoors the bot may step over a region's edge
  const opts = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
    .map(([dx, dy]) => ({ dx, dy, x: p.x + dx, y: p.y + dy }))
    .filter((o) => (out(o) ? R.inOverworld(s) : R.passable(s, o.x, o.y)));
  if (!opts.length) return false;
  for (const o of opts) {
    const mc = out(o) ? { mins: 15 } : R.moveCost(s, o.x, o.y);
    const hostile = s.creatures.some(
      (c) => c.seen && !c.bound && s.species[c.sp].rare !== 'docile' && c.x === o.x && c.y === o.y && !(t.id && c.id === t.id),
    );
    // it keeps clear of what it can see (C12), unless it is one that only hits
    const near =
      !BRAWL && !out(o)
        ? s.creatures.filter(
            (c) =>
              R.livesWild(s, c) &&
              !(t.id && c.id === t.id) &&
              Math.max(Math.abs(c.x - o.x), Math.abs(c.y - o.y)) <= 1 &&
              R.canSee(s, c),
          ).length
        : 0;
    o.score =
      near * 45 +
      dist(o, t) * 20 +
      mc.mins +
      ROAD.dread(s, o.x, o.y) +
      (hostile ? 400 : 0) +
      (trail.includes(o.y * W + o.x) ? +(process.env.TP || 70) : 0);
  }
  trail.push(p.y * W + p.x);
  if (trail.length > 10) trail.shift();
  opts.sort((a, b) => a.score - b.score);
  return R.move(s, opts[0].dx, opts[0].dy);
}
function maintain(s, stats) {
  const p = s.player,
    st = R.siteHere(s);
  if (st) {
    if (
      st.kind === 'spring' ||
      st.kind === 'well' ||
      st.kind === 'hamlet' ||
      st.kind === 'town' ||
      (st.kind === 'ruin' && st.water > 0.05)
    ) {
      if (st.kind === 'spring' && st.known && st.foul) {
        if (p.fuel >= 1) R.boil(s);
      } else if (st.kind === 'ruin' && st.foulWater) {
        if (p.fuel >= 1) R.boil(s);
      } else R.fill(s);
    }
    if (['ruin', 'cave', 'cache'].includes(st.kind) && !st.searched && p.stamina > 35) {
      R.search(s);
      stats.searches++;
    }
  }
  const d = R.depotHere(s);
  if (d) {
    for (const it of d.items.slice()) {
      const b = R.byId(R.C.bases, it.base);
      if (
        b.quest ||
        b.consumable ||
        (R.slotOf(it) &&
          !p.items.some((i) => i.eq === R.slotOf(it)) &&
          R.weight(s) + R.itemWeight(s, it) < R.carryCap(s) * 0.7) ||
        it.base === 'waterskin'
      )
        R.takeItem(s, it.id);
    }
    if (d.fuel) R.transfer(s, 'fuel', -9);
    if (d.water) R.transfer(s, 'water', -9);
  }
  if (!st && R.groundHere(s).drink && p.water < R.waterCap(s) - 0.5) R.fill(s);
  if (R.groundHere(s).gather && p.fuel < HOME.wood(s)) R.gather(s);
  if (R.biome) 0;
  if (R.biomeOf(s).melt && p.water < 1.5 && p.fuel >= 2) R.melt(s);
  if (p.warmth < 35 && p.fuel >= 1) R.fire(s);
  // what the road has taught it (C12): dew at dawn, the low ground when it is short, and ways to keep warm
  if (!s.combat) {
    const can = (id) => R.actions(s).some((a) => a.id === id);
    if (p.water < R.waterCap(s) - 1 && can('gatherDew')) R.gatherDew(s);
    // digging: in a dry wash anybody can, in low ground whoever has learned it; when short of water it goes a little way for it
    const spade = () => (can('dig') ? R.dig(s) : can('digLow') ? R.digLow(s) : false);
    if (p.water < R.waterCap(s) * 0.6 && p.stamina > 20) spade();
    if (!s.over && !s.combat && !s.moment && p.water < 4 && p.stamina > 25 && R.inOverworld(s)) {
      const wash = R.terrainInfo(s, 4).dig,
        low = R.knows(s, 'low');
      let at = null;
      for (let y = Math.max(1, p.y - 5); y <= Math.min(W - 2, p.y + 5); y++)
        for (let x = Math.max(1, p.x - 5); x <= Math.min(W - 2, p.x + 5); x++) {
          const i = y * W + x;
          if (
            !s.seen[i] ||
            ROAD.dread(s, x, y) ||
            !((wash && s.terrain[i] === 4 && !s.dug[i] && !s.sites[i]) || (low && R.lowAt(s, x, y)))
          )
            continue;
          if (!at || dist({ x, y }, p) < dist(at, p)) at = { x, y };
        }
      const kw = at && knownWater(s);
      if (at && !(kw && kw.d <= dist(at, p) + 2)) {
        for (let k = 0; k < 9 && !s.over && !s.combat && !s.moment && (p.x !== at.x || p.y !== at.y); k++)
          if (!bfsStep(s, at.x, at.y)) break;
        if (!s.over && !s.combat && !s.moment && p.x === at.x && p.y === at.y) while (p.water < 5 && p.stamina > 14 && spade());
      }
    }
    if (st && st.foul && p.fuel < 2 && can('strain')) R.strain(s);
    if (p.warmth < 65 && can('stuffClothes')) R.stuffClothes(s);
    if (p.warmth < 25 && p.fuel < 1 && p.stamina > 15 && can('burrow')) {
      R.burrow(s);
      while (!s.over && !s.combat && !s.moment && s.weather.storm && p.water > 1.2 && R.inShelter(s)) R.rest(s);
    }
  }
  // crafting: more water first, then a cloak, a light for the locked place, and bandages
  // near a great one it looks about, and watches it, if it can spare the hour (C12)
  if (!s.combat && s.player.water > 1.5 && s.player.warmth > 40) {
    const q = R.actions(s).find((a) => a.id === 'traceGreat' || a.id === 'watchGreat');
    if (q) {
      stats.learnt = (stats.learnt || 0) + 1;
      R[q.id](s);
    }
  }
  if (!s.combat && !NO.crafting) {
    const ok = (id) => {
      const r = R.recipes(s).find((x) => x.r.id === id);
      return r && r.ok;
    };
    if (R.waterCap(s) < 12 && ok('waterskin')) R.craft(s, 'waterskin');
    else if (ok('furcloak') && !p.items.some((i) => i.base === 'furcloak')) R.craft(s, 'furcloak');
    else if (!R.stat(s, 'nightSight', 0) && !p.items.some((i) => i.base === 'torch') && p.fuel >= 3 && ok('torch'))
      R.craft(s, 'torch');
    else if (p.items.filter((i) => i.base === 'bandage').length < 2 && ok('bandage')) R.craft(s, 'bandage');
  }
  // freezing in a storm in the open, where no fire will light: make for the nearest trees or shelter
  if (p.warmth < 40 && s.weather.storm && !R.inShelter(s) && !R.groundHere(s).blind && R.inOverworld(s)) {
    let best = null,
      bd = 9;
    for (let y = Math.max(0, p.y - 6); y <= Math.min(W - 1, p.y + 6); y++)
      for (let x = Math.max(0, p.x - 6); x <= Math.min(W - 1, p.x + 6); x++) {
        const i = y * W + x,
          st = s.sites[i];
        if ((s.terrain[i] === 3 && R.terrainInfo(s, 3).blind) || (st && ['cave', 'ruin', 'well'].includes(st.kind))) {
          const d = Math.abs(x - p.x) + Math.abs(y - p.y);
          if (d < bd) {
            bd = d;
            best = { x, y };
          }
        }
      }
    if (best) {
      for (let k = 0; k < bd && !s.over && !s.combat; k++) if (!bfsStep(s, best.x, best.y)) break;
      if (p.fuel >= 1 && !s.combat) R.fire(s);
    }
  }
  if (s.weather.storm && !R.inShelter(s) && !R.groundHere(s).blind && p.warmth < 60) {
    const ok = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].find(([dx, dy]) => {
      const x = p.x + dx,
        y = p.y + dy;
      return x >= 0 && y >= 0 && x < 36 && y < 36 && s.terrain[y * 36 + x] === 3;
    });
    if (ok) R.move(s, ok[0], ok[1]);
  }
  // a water-carrier by the road: buy what fits
  if (st && st.kind === 'wayfarer' && st.way === 'waterseller' && !st.gone) {
    for (let i = 0; i < 6 && p.water < R.waterCap(s) - 1 && p.coin >= 2; i++) R.useService(s, 'water');
  }
  if (R.atTown(s) && st && st.kind === 'elder' && !s.quest.told && openNow(s, 'elder')) {
    R.talkElder(s);
    stats.town = R.clock(s).day;
  }
  if (R.atTown(s) && st && st.kind === 'shop' && !openNow(s, 'shop')) {
    stats.shopped = true;
    stats.shut = (stats.shut || 0) + 1;
  } else if (R.atTown(s) && st && st.kind === 'shop') {
    stats.shopped = true;
    if (!R.stat(s, 'nightSight', 0)) {
      const l = s.town.stock.find((i) => i.base === 'lantern');
      if (l && p.coin >= R.itemValue(l)) {
        R.buy(s, l.id);
        R.equip(s, l.id);
      }
    }
    for (const it of p.items.slice())
      if (!it.eq && R.slotOf(it) && p.items.some((i) => i.eq === R.slotOf(it) && i !== it)) R.sell(s, it.id);
    while (p.fuel < 4 && p.coin >= 2 && s.town.fuel > 0) R.buyFuel(s);
    const sv = s.town.stock.find((i) => i.base === 'salve');
    if (sv && p.coin >= R.itemValue(sv) + 5) R.buy(s, sv.id);
    HOME.shop(s);
    // trade: sell spare materials and any goods this town does not make; buy a little of what it makes cheap
    if (!NO.trade) {
      const m = p.mats || {};
      for (const k of ['bone', 'salvage', 'herbs']) while ((m[k] || 0) > (HOME.HOW ? HOME.KEEP.mats : 2) && R.sellMat(s, k));
      for (const g of R.market(s)) {
        if (HOME.HOW && HOME.KEEP.goods.includes(g.id) && g.have < 3) continue;
        if (!g.made) while (g.have-- > 0) R.sellGood(s, g.id);
      }
      const mk = R.market(s)
        .filter((g) => g.made && g.stock > 0)
        .sort((a, b) => a.buy - b.buy)[0];
      for (let i = 0; mk && i < 2 && p.coin >= mk.buy + 15 && R.weight(s) + mk.wt < R.carryCap(s) * 0.6; i++) R.buyGood(s, mk.id);
    }
  }
  if (R.atTown(s) && st && st.kind === 'inn') {
    stats.rested = true;
    while (openNow(s, 'shop') === false && p.fuel < 4 && p.coin >= 2 && s.town.fuel > 0) R.buyFuel(s);
    if (p.hp < p.hpMax * 0.7 && p.coin >= 5) R.inn(s);
  }
  // tired, at night, under a roof of some kind and with water in hand: this is where to sleep
  if (!R.clock(s).isDay && p.stamina < 70 && p.water > 3 && R.inOverworld(s) && !s.combat) {
    if (!R.inShelter(s) && R.actions(s).some((a) => a.id === 'burrow')) R.burrow(s);
    if (!s.over && !s.combat && !s.moment && (R.inShelter(s) || (p.stamina < 45 && !s.weather.storm && p.warmth > 50)))
      R.sleep(s);
  }
  if (p.stamina < 25 || (p.hp < p.hpMax * 0.5 && R.inShelter(s))) {
    if (R.inShelter(s) && R.areaRec(s).kind !== 'vault') R.sleep(s);
    else R.rest(s);
  }
  // too heavy to walk: drop spare gear first, then pour out water
  for (const it of p.items.slice()) {
    if (R.weight(s) <= R.carryCap(s)) break;
    const b = R.byId(R.C.bases, it.base);
    if (!it.eq && !b.quest && it.base !== 'waterskin' && it.base !== 'campkit') R.leaveItem(s, it.id);
  }
  if (R.weight(s) > R.carryCap(s)) p.water = Math.max(0, p.water - (R.weight(s) - R.carryCap(s)) - 0.1);
}
// READ=1: a bot that also reads. It looks at the carvings near its way, works out what it can from them, opens the doors it
// can read and uses what is written about guardians. It never goes far for any of it. KNOW=1: it can read from the start,
// to see what reading is worth when learning costs nothing.
const READ = process.env.READ ? require('./reader') : null;
// A meeting with a creature (C12): the thoughtful bot presses the best of the buttons it is shown, and binds its wounds when
// there is room to. BRAWL=1: a bot that always attacks, to see what thinking is worth.
const BRAWL = !!process.env.BRAWL;
// how the great ones and the people in the way ended (C12)
const GONE = {};
R.on('quit', (s, d) => (GONE[d.how] = (GONE[d.how] || 0) + 1));
R.on('killed', (s, d) => d.c && R.sortOf(s, d.c) && R.sortOf(s, d.c) !== 'plain' && (GONE.killed = (GONE.killed || 0) + 1));
const LEAVES = ['back', 'run', 'door', 'slip', 'vanish', 'ford', 'wide', 'roadsong', 'hole', 'tree', 'pack'];
function meeting(s, stats) {
  let g = 0;
  stats.meets = (stats.meets || 0) + 1;
  while (s.combat && !s.over && g++ < 80) {
    if (BRAWL) {
      R.attack(s);
      continue;
    }
    // with a great one, or people in its way (C12), it means to stay until they are gone, unless it is badly hurt
    const all = R.actions(s),
      leaves = (q) => q.id === 'answer' && LEAVES.includes(q.arg),
      go = all.filter(leaves).sort((x, y) => y.p - x.p)[0],
      firm = ['great', 'leader', 'post'].includes(R.sortOf(s, R.foe(s))),
      a = !firm ? all[0] : (s.player.hp < s.player.hpMax * 0.45 && go) || all.find((q) => !leaves(q)) || all[0];
    if (!R[a.id](s, a.arg)) R.attack(s);
  }
}
function fight(s, stats) {
  let g = 0;
  if (s.combat.enc) return meeting(s, stats);
  while (s.combat && !s.over && g++ < 80) {
    const p = s.player,
      a = R.actions(s).map((x) => x.id),
      f = R.foe(s);
    if (p.hp <= p.hpMax * 0.3) {
      const salve = p.items.find((i) => i.base === 'salve' || i.base === 'bandage');
      if (salve) {
        R.useItem(s, salve.id);
        continue;
      }
      if (a.includes('mend') && p.mana >= 3) {
        R.mend(s);
        continue;
      }
      if (!s.quest || f.bound || f.key) {
      }
      R.flee(s);
      stats.flees++;
      continue;
    }
    {
      const mv = R.actions(s).find((x) => x.id === 'classMove' && x.arg !== 'vanish');
      if (mv && p.stamina > 30 && R.classMove(s, mv.arg)) continue;
    } // a class's own fight move, when it can afford one
    if (READ && !s.combat.scared) {
      const w = R.actions(s).find((x) => x.id === 'scare');
      if (w && R.scare(s, w.arg)) {
        stats.scared = (stats.scared || 0) + 1;
        continue;
      }
    }
    if (a.includes('firebolt') && p.mana >= 2) R.firebolt(s);
    else if (a.includes('smite') && p.mana >= 2) R.smite(s);
    else if (a.includes('power') && p.stamina > 30) R.power(s);
    else R.attack(s);
  }
}
// Inside the town or the locked place: walk the shortest open path, one step per turn.
function bfsStep(s, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= W || ty >= W) return step(s, { x: tx, y: ty }); // a target in another region: walk toward its edge
  const prev = new Array(W * W).fill(-1),
    start = s.player.y * W + s.player.x,
    goal = ty * W + tx,
    q = [start];
  prev[start] = start;
  while (q.length && prev[goal] < 0) {
    const i = q.shift();
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = (i % W) + dx,
        y = Math.floor(i / W) + dy,
        j = y * W + x;
      if (R.passable(s, x, y) && prev[j] < 0) {
        prev[j] = i;
        q.push(j);
      }
    }
  }
  if (prev[goal] < 0) return false;
  let j = goal;
  while (prev[j] !== start && j !== start) j = prev[j];
  if (j === start) return true;
  return R.move(s, (j % W) - s.player.x, Math.floor(j / W) - s.player.y);
}
function interior(s, stats) {
  const p = s.player,
    rec = R.areaRec(s),
    at = (k) => {
      const f = R.findHere(s, k);
      return f;
    },
    onIt = (f) => f && f.x === p.x && f.y === p.y;
  if (rec.kind === 'town') {
    const pm = plotMain(s),
      pg = pm && plotGoalFor(s, pm),
      here = R.curTown(s),
      hid = here.id || 'town';
    if (pg && pg.town === hid) {
      const e = at('elder');
      if (onIt(e)) {
        openNow(s, 'elder');
        R.talkElder(s);
        const ch = R.plotChoices(s);
        if (ch.length) R.choosePlot(s, ch[0].plot, (ch.find((c) => c.id === 'peace') || ch[0]).id);
        if (R.plotGoal(s, pm) && R.plotGoal(s, pm).town === hid && !stats.talkedAgain) {
          stats.talkedAgain = true;
        } else stats.talkedAgain = false;
        if (!stats.talkedAgain) return;
      } else {
        if (!bfsStep(s, e.x, e.y)) R.rest(s);
        return;
      }
    }
    let t =
      !s.quest.told && here === s.town && !pm
        ? at('elder')
        : !stats.shopped
          ? at('shop')
          : p.hp < p.hpMax * 0.7 && p.coin >= 5 && !stats.rested
            ? at('inn')
            : { x: 18, y: R.H - 1, st: { kind: 'out' } }; // out by the south edge, where the road comes in
    if (p.water < R.waterCap(s) * 0.95 && !stats.drank) {
      t = at('well');
      if (onIt(t)) {
        R.fill(s);
        stats.drank = true;
        return;
      }
    }
    if (onIt(t) && t.st.kind === 'out') {
      R.move(s, 0, 1);
      return;
    }
    if (!onIt(t)) {
      if (!bfsStep(s, t.x, t.y)) R.rest(s);
    }
    return;
  }
  // a dungeon, a sky place, a place under the water: follow the great trouble's route, or go back out
  if (rec.kind !== 'vault') {
    const pm = plotMain(s),
      tg = pm ? plotTarget(s, pm) : null;
    {
      const pa = R.actions(s).find((a) => a.id === 'plotAct');
      if (pa && R.plotAct(s, pa.arg)) return;
    }
    if (p.hp < p.hpMax * 0.35 && !s.combat) {
      R.rest(s);
      return;
    }
    // water: a pool it has seen down here, or else back out before it is too late
    if (p.water < R.waterCap(s) * 0.4) {
      let best = null,
        bd = 1e9;
      for (const k in s.sites) {
        const st = s.sites[k];
        if ((st.kind === 'spring' && !(st.known && st.foul)) || st.kind === 'well') {
          const dd = Math.abs((k % W) - p.x) + Math.abs(Math.floor(k / W) - p.y);
          if (dd < bd) {
            bd = dd;
            best = { x: k % W, y: Math.floor(k / W) };
          }
        }
      }
      for (const k in s.depots) {
        const d = s.depots[k];
        if (d.water > 0.5 && s.seen[k]) {
          const dd = Math.abs((k % W) - p.x) + Math.abs(Math.floor(k / W) - p.y);
          if (dd < bd) {
            bd = dd;
            best = { x: k % W, y: Math.floor(k / W) };
          }
        }
      }
      if (best) {
        if (!bfsStep(s, best.x, best.y)) R.rest(s);
        return;
      }
      if (p.water < R.waterCap(s) * 0.25) {
        const out = R.route(s, { town: s.town.id || 'town' });
        if (out && out.x !== undefined) {
          if (onIt(out)) {
            doAct(s, out);
            return;
          }
          if (!bfsStep(s, out.x, out.y)) R.rest(s);
          return;
        }
      }
    }
    if (tg && tg.x !== undefined && !tg.town) {
      if (onIt(tg)) {
        if (tg.act) {
          doAct(s, tg);
          return;
        }
        R.rest(s);
        return;
      }
      if (!bfsStep(s, tg.x, tg.y)) R.rest(s);
      return;
    }
    const out = R.route(s, { town: s.town.id || 'town' });
    if (out && out.x !== undefined) {
      if (onIt(out)) {
        doAct(s, out);
        return;
      }
      if (!bfsStep(s, out.x, out.y)) R.rest(s);
      return;
    }
    R.rest(s);
    return;
  }
  // the locked place
  if (!R.stat(s, 'nightSight', 0) && !R.hasItem(s, 'relic')) {
    stats.darkness = (stats.darkness || 0) + 1;
  }
  let relicAt = null;
  for (const k in s.depots) if (s.depots[k].items.some((i) => i.base === 'relic')) relicAt = { x: k % W, y: Math.floor(k / W) };
  let t;
  if (R.hasItem(s, 'relic') || (!R.stat(s, 'nightSight', 0) && p.fuel <= 0)) t = at('stairsUp') || at('exit');
  else if (relicAt) t = relicAt;
  else t = at('stairsDown');
  if (!t) t = at('stairsUp') || at('exit');
  if (onIt(t)) {
    const k = t.st && t.st.kind;
    if (k === 'stairsDown') R.goDown(s);
    else if (k === 'stairsUp' || k === 'exit') R.goUp(s);
    return;
  }
  if (p.hp < p.hpMax * 0.35) {
    R.rest(s);
    return;
  }
  if (!bfsStep(s, t.x, t.y)) R.rest(s);
}
// NO=<switch>,... plays with those switches off (the ones a piece being tried out has, hooks.js SWITCHES), from world
// creation on, to compare it against the game without it
const NO = {};
for (const k of (process.env.NO || '').split(',').filter(Boolean)) NO[k] = true;
// SET=sky=1,doors=1 plays worlds made with those world settings (content/worldset.js)
const SET = R.parseSet(process.env.SET);
// THEME=feline plays every world in Super Feline Mode (C9), turning every line of the log and the goal into its words
// as a player would read them: the bot must do exactly as well, since the rules never read the theme
const THEME = process.env.THEME || null;
let themedLines = 0;
function play(seed) {
  trail = [];
  const s = R.newGame(seed, NO, SET);
  if (THEME) R.setTheme(s, THEME);
  if (READ && process.env.KNOW)
    R.tellSigns(
      s,
      R.C.script.words.map((w) => w.id),
    );
  let seenLog = 0;
  const stats = { seed, searches: 0, flees: 0, fights: 0, town: null, deaths: [], dungeon: null, stuck: false };
  let guard = 0,
    born = 0,
    lastTarget = null,
    lastD = 1e9,
    noProg = 0;
  while (guard++ < 2500) {
    if (s.over) {
      if (s.over.won) break;
      stats.deaths.push({
        cause: s.over.cause + (s.over.by ? ':' + s.over.by : ''),
        how: s.over.by,
        day: R.clock(s).day,
        goal: R.objective(s).text,
        cls: s.char.cls,
        lvl: s.player.level,
        with: ROAD.badWay(s),
        hours: (s.time - born) / 60, // how long this one had been on the road
        lore: Object.keys((s.lore || { k: {} }).k).length,
      });
      if (R.livesLeft(s) <= 0) break;
      R.nextTraveller(s, R.makeChar(Math.random, s));
      born = s.time;
      continue;
    }
    if (process.env.TRACE && +process.env.TRACE === seed && guard % (+process.env.TRACEN || 10) === 0) {
      const tg = R.inOverworld(s) ? target(s) : null;
      console.log(
        guard,
        s.area,
        s.player.x,
        s.player.y,
        'w',
        s.player.water.toFixed(1),
        'st',
        s.player.stamina | 0,
        'hp',
        Math.round(s.player.hp),
        'wm',
        Math.round(s.player.warmth),
        'ld',
        R.weight(s).toFixed(1) + '/' + R.carryCap(s),
        't',
        tg && JSON.stringify(tg),
        R.objective(s).text,
      );
    }
    if (THEME) {
      for (; seenLog < s.log.length; seenLog++) R.themed(s.log[seenLog].msg, R.themeOf(s)), themedLines++;
      if (s.log.length < seenLog) seenLog = s.log.length;
      R.themed(R.objective(s).text, R.themeOf(s));
    }
    if (s.moment) {
      ROAD.moment(s);
      continue;
    }
    if (s.combat) {
      stats.fights++;
      fight(s, stats);
      continue;
    }
    maintain(s, stats);
    if (s.over || s.combat || s.moment) continue;
    if (ROAD.care(s, stats)) continue;
    if (MATES.fellow(s, stats)) continue;
    if (HOME.settle(s, stats)) continue;
    if (!R.inOverworld(s)) {
      interior(s, stats);
      continue;
    }
    if (s.area !== stats.lastArea) {
      trail = [];
      stats.lastArea = s.area;
    }
    const p = s.player,
      v0 = R.findSite(s, 'vault'),
      v = Object.assign({ st: v0.st }, loc(s, v0)),
      here = R.siteHere(s);
    // flying: toward a place that needs wings anyway, take to the air when rested and the sky is clear; come down to
    // drink, to rest, or for anything else
    {
      const tg = target(s);
      if (R.aloft(s)) {
        if (!(tg && tg.fly) || p.stamina < 30 || p.water < R.waterCap(s) * 0.3) R.land(s);
      } else if (
        tg &&
        tg.fly &&
        R.canFly(s) &&
        !s.weather.storm &&
        p.stamina > 70 &&
        p.water > R.waterCap(s) * 0.5 &&
        dist(p, tg) > 4
      ) {
        R.takeOff(s);
        stats.flights = (stats.flights || 0) + 1;
      }
    }
    {
      const tg = target(s);
      if (tg && tg.town && p.x === tg.x && p.y === tg.y) {
        stats.shopped = false;
        stats.rested = false;
        stats.drank = false;
        trail = [];
        R.move(s, 0, -1);
        continue;
      }
      if (tg && tg.act && p.x === tg.x && p.y === tg.y) {
        // going in somewhere: full water first, and rested
        if (
          ['enterDeep', 'flyUp', 'enterWater'].includes(tg.act) &&
          p.water < R.waterCap(s) * 0.5 &&
          !stats.refill &&
          knownWater(s) &&
          knownWater(s).d <= 4
        ) {
          stats.refill = true;
        } // water right by: fill up first
        else if (['enterDeep', 'enterWater'].includes(tg.act) && p.stamina < 50 && p.water > 2 && !s.combat) {
          R.rest(s);
          continue;
        } else {
          stats.acts = (stats.acts || 0) + 1;
          if (!doAct(s, tg)) R.rest(s);
          continue;
        }
      }
    }
    {
      const d = door(s);
      if (
        p.x === d.x &&
        p.y === d.y &&
        ((!s.quest.told && !plotMain(s)) ||
          p.water < R.waterCap(s) * 0.85 ||
          (!R.stat(s, 'nightSight', 0) && (v.st.open || R.hasItem(s, 'key'))))
      ) {
        stats.shopped = false;
        stats.rested = false;
        stats.drank = false;
        trail = [];
        R.move(s, 0, -1);
        continue;
      }
    }
    if (v.x === p.x && v.y === p.y && !R.hasItem(s, 'relic') && v.st.open && !R.stat(s, 'nightSight', 0)) {
      const tc = p.items.find((i) => i.base === 'torch');
      if (tc) R.useItem(s, tc.id);
    }
    if (v.x === p.x && v.y === p.y && !R.hasItem(s, 'relic')) {
      if (!v.st.open) R.unlock(s);
      if (v.st.open && p.water < R.waterCap(s) * 0.7) {
        stats.refill = true;
      } else if (v.st.open) {
        if (!R.stat(s, 'nightSight', 0)) {
          stats.noLight = (stats.noLight || 0) + 1;
        } else {
          if (p.hp < p.hpMax * 0.6) {
            R.sleep(s);
          }
          R.enterVault(s);
          if (!stats.dungeon) stats.dungeon = R.clock(s).day;
          continue;
        }
      }
    }
    if (R.siteHere(s) && R.siteHere(s).kind === 'shrine' && R.hasItem(s, 'relic')) R.offer(s);
    {
      const pa = R.actions(s).find((a) => a.id === 'plotAct');
      if (pa && R.plotAct(s, pa.arg)) continue;
    }
    // water safety: if water won't get us to the target, go to known water first
    let t = target(s);
    if (stats.refill) {
      const kw0 = knownWater(s);
      if (kw0 && p.water < R.waterCap(s) * 0.9) t = kw0.p;
      else stats.refill = false;
    }
    if (
      !R.stat(s, 'nightSight', 0) &&
      !p.items.some((i) => i.base === 'torch') &&
      (v.st.open || R.hasItem(s, 'key')) &&
      !R.hasItem(s, 'relic')
    )
      t = door(s);
    const wr = R.stat(s, 'waterDrain', s.tun.waterPerHour) * 0.4,
      need = dist(p, t) * wr,
      kw = knownWater(s);
    const back = kw ? kw.d * wr : 0;
    // once it decides to go for water it keeps to that water (held in home-region coordinates, so a border does not
    // make it change its mind), until it has drunk or found the place dry
    {
      const wp = R.worldPos(s),
        toLocal = (g) => ({ x: g.x - wp.x + p.x, y: g.y - wp.y + p.y });
      if (stats.wg) {
        const l = toLocal(stats.wg);
        if (p.water >= R.waterCap(s) - 0.5 || (l.x === p.x && l.y === p.y && ++stats.wgAt > 3)) stats.wg = null;
        else t = l;
      } else if (kw && kw.d > 0 && p.water < R.waterCap(s) - 0.3 && p.water < Math.min(need, back + 1.2) + 0.3) {
        t = kw.p;
        stats.wg = { x: kw.p.x - p.x + wp.x, y: kw.p.y - p.y + wp.y };
        stats.wgAt = 0;
      } else {
        // a long way to go: hop to the reachable water that is nearest the target
        const range = p.water / wr - 2,
          dt = dist(p, t);
        if (dt > range) {
          let best = null;
          for (const w of allWater(s)) {
            const a = dist(p, w),
              b = dist(w, t);
            if (a > 0 && a <= range && b < dt - 3 && (!best || b < dist(best, t))) best = w;
          }
          if (best) {
            t = best;
            stats.wg = { x: best.x - p.x + wp.x, y: best.y - p.y + wp.y };
            stats.wgAt = 0;
          }
        }
      }
    }
    if (
      READ &&
      !R.aloft(s) &&
      p.water > R.waterCap(s) * 0.5 &&
      !stats.wg &&
      !stats.refill &&
      !s.weather.storm &&
      p.stamina > 30
    ) {
      if (READ.here(s, stats)) continue;
      const off = READ.detour(s, stats, +process.env.READ > 1 ? +process.env.READ : 4);
      if (off && bfsStep(s, off.x, off.y)) continue;
    }
    {
      const d = stats.wg ? null : ROAD.detour(s) || HOME.homeward(s);
      if (d) t = d;
    }
    // near the walled town a greedy walk gets caught on the wall, so there the bot plans its way round
    const tr = R.townInRegion(s, s.area),
      nearTown = !!tr && Math.max(Math.abs(p.x - tr.x), Math.abs(p.y - tr.y)) <= 5;
    if (!(nearTown ? bfsStep(s, t.x, t.y) : step(s, t))) {
      R.rest(s);
    }
    const dd = dist(p, t);
    if (t === lastTarget && dd >= lastD) {
      if (++noProg > 40) {
        stats.stuck = true;
        break;
      }
    } else noProg = 0;
    lastTarget = t;
    lastD = dd;
  }
  stats.won = !!(s.over && s.over.won);
  stats.sure = Object.keys(R.notebook(s).k).length;
  stats.days = R.clock(s).day;
  stats.travellers = s.travellers;
  stats.shape = s.quest.key + '/' + s.quest.vault.id + '/' + s.quest.dest;
  stats.plot = (R.mainPlot(s) || { kind: 'relic' }).kind;
  stats.biome = s.biome;
  stats.lastGoal = R.objective(s).text;
  stats.dead = (s.lost || []).length;
  stats.mateCount = (stats.mates || []).length;
  return stats;
}
const N = +process.argv[2] || 150,
  res = [];
for (let i = 1; i <= N; i++) {
  const t0 = Date.now();
  res.push(play(i * 13 + (+process.env.OFF || 5)));
  if (Date.now() - t0 > 3000) console.log('slow seed', i * 13 + 5, Date.now() - t0);
}
const won = res.filter((r) => r.won);
const sumOf = (k) => res.reduce((a, r) => a + (r[k] || 0), 0);
console.log(
  'won',
  won.length,
  '/',
  N,
  ' avg days',
  (won.reduce((a, r) => a + r.days, 0) / Math.max(1, won.length)).toFixed(1),
  ' avg travellers used',
  (won.reduce((a, r) => a + r.travellers, 0) / Math.max(1, won.length)).toFixed(2),
);
const deaths = {},
  goals = {},
  cls = {};
for (const r of res)
  for (const d of r.deaths) {
    const k = d.cause.replace(/:.*(Brute|Hound|Wight|Serpent)$/, ':$1');
    deaths[k] = (deaths[k] || 0) + 1;
    goals[d.goal.split(',')[0].replace(/the [A-Z].*/, '')] = (goals[d.goal] || 0) + 1;
    cls[d.cls] = (cls[d.cls] || 0) + 1;
  }
console.log('deaths by cause', JSON.stringify(deaths));
if (THEME) console.log('theme', THEME + ':', themedLines, 'log lines turned into its words');
// which causes come early and which late: thirst should teach the game and then step back (C12)
{
  const all = res.flatMap((r) => r.deaths),
    of = (l) => {
      const n = {};
      for (const d of l) {
        const k = d.cause.replace(/:.*/, '');
        n[k] = (n[k] || 0) + 1;
      }
      return Object.keys(n)
        .sort((a, b) => n[b] - n[a])
        .map((k) => k + ' ' + Math.round((100 * n[k]) / l.length) + '%')
        .join(', ');
    };
  console.log('causes', all.length + ':', of(all));
  for (const [a, b] of [
    [0, 24],
    [24, 72],
    [72, 1e9],
  ]) {
    const l = all.filter((d) => d.hours >= a && d.hours < b);
    if (l.length) console.log('  after ' + a + ' h on the road', l.length + ':', of(l));
  }
}
{
  const all = res.flatMap((r) => r.deaths),
    n = {};
  for (const d of all) for (const w of d.with) n[w] = (n[w] || 0) + 1;
  console.log(
    'perils: died while',
    Object.keys(n)
      .map((k) => k + ' ' + Math.round((100 * n[k]) / all.length) + '%')
      .join(', '),
    JSON.stringify(ROAD.SEEN),
  );
}
console.log('deaths during goal', JSON.stringify(goals));
console.log('deaths by class', JSON.stringify(cls));
console.log(
  'stuck',
  res.filter((r) => r.stuck).length,
  ' lost worlds',
  res.filter((r) => !r.won && !r.stuck).length,
  ' avg fights',
  (res.reduce((a, r) => a + r.fights, 0) / N).toFixed(1),
  ' flees',
  (res.reduce((a, r) => a + r.flees, 0) / N).toFixed(1),
);
const byBiome = {};
for (const r of res) {
  byBiome[r.biome] = byBiome[r.biome] || [0, 0];
  byBiome[r.biome][0]++;
  if (r.won) byBiome[r.biome][1]++;
}
console.log('wins by biome', JSON.stringify(byBiome));
const byKey = {};
for (const r of res) {
  const k = r.shape.split('/')[0];
  byKey[k] = byKey[k] || [0, 0];
  byKey[k][0]++;
  if (r.won) byKey[k][1]++;
}
console.log('wins by key holder', JSON.stringify(byKey));
const byPlot = {};
for (const r of res) {
  byPlot[r.plot] = byPlot[r.plot] || [0, 0];
  byPlot[r.plot][0]++;
  if (r.won) byPlot[r.plot][1]++;
}
console.log('wins by great trouble', JSON.stringify(byPlot));
console.log(
  'great ones and people in the way',
  JSON.stringify(GONE),
  ' looked into',
  res.reduce((a, r) => a + (r.learnt || 0), 0),
);
console.log(
  'stuck examples',
  res
    .filter((r) => r.stuck)
    .slice(0, 4)
    .map((r) => r.seed + ' ' + r.lastGoal)
    .join(' | '),
);
if (READ) {
  const sum = (k) => res.reduce((a, r) => a + (r[k] || 0), 0);
  console.log(
    'read: copied',
    sum('copied'),
    ' signs sure',
    sum('sure'),
    ' stones lifted',
    sum('slabs'),
    ' doors opened',
    sum('doors'),
    ' guardians scared',
    sum('scared'),
  );
}
console.log(
  'meetings',
  sumOf('meets'),
  ' slain by hounds',
  res.reduce((a, r) => a + r.deaths.filter((d) => /hound/i.test(d.how || '')).length, 0),
);
HOME.tell(res);
MATES.tell(res);
console.log('noLight runs', res.filter((r) => r.noLight).length);
// DEATHS=1 lists every world's deaths: where each traveller was going, and what killed them
if (process.env.DEATHS)
  for (const r of res)
    console.log(r.seed, r.won ? 'WON' : 'lost', r.deaths.map((d) => d.cause + ' @ ' + d.goal.slice(0, 60)).join(' | '));
