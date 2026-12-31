/* The Grand Tour (commission 17): a world with every people in it. It is asked for when the world is made (the setting `tour`), and all of it is
   planned from the seed before any land is built:
     tourPlan(seed, world)   { peoples, cells, stops }: which country each region is, and which town each stop on the way is to be
   A country for each people, in the land that suits it best, one after another along a way that passes through every region of the world once:
   their own town, the wild country with their wonder in it, a town that something has befallen, and then a town where they and the next people met, by each of the
   ways of meeting in turn; and at the end of it a town where it ought not to be. How many peoples, ways and conditions there are is read from the content, and so
   is the size of the world, so whatever is added there is on the tour by itself.
   Then the towns are built like any others (moretowns.js), and one great road is laid from each to the next. The rest of the game asks:
     stopOf(s, town)     its stop, or null: { kind: 'own' | 'met' | 'cond' | 'odd', people, other, how, cond, land }
     peopleOfBiome(s, biome)   whose a kind of country is
   In the save: world.tour, the ids of its towns in the order of the road. A world with none is not a tour. */
import { C, H, W, byId, idx, on, say, stream } from './core.js';
import { HOME, curTown, homePos, inTown, regionId, townArea, townById, townId, worldPos, wrap } from './areas.js';
import { dirFrom } from './map.js';
import { LATE } from './hooks.js';

const cultures = (roll) => C.folk.cultures.filter((c) => (c.since || 1) <= roll);
const climates = () => C.biomeGen.climates.map((c) => c.id);
const pickOf = (r, a) => a[Math.floor(r() * a.length) % a.length];
function shuffled(r, a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const waysOf = () => Object.keys(C.mixing.ways);
const meetings = (n) => Math.max(waysOf().length, n - 1);
// Regions enough for home, every stop, and as much wild country as there are wonders.
function tourSize() {
  const n = C.folk.cultures.length,
    all = 1 + n + n + meetings(n) + C.conditions.list.length + 1,
    cols = Math.ceil(Math.sqrt(all));
  return { cols, rows: Math.max(3, Math.ceil(all / cols)) };
}
const tourPeoples = (seed, roll) => shuffled(stream(seed, 'tour:peoples'), cultures(roll).map((c) => c.id)); // prettier-ignore

let kept = {};
function tourPlan(seed, world) {
  const key = [seed, world.cols, world.rows, world.folk].join();
  if (kept.key === key) return kept.plan;
  const r = stream(seed, 'tour'),
    peoples = tourPeoples(seed, world.folk),
    culture = (id) => byId(C.folk.cultures, id),
    ways = shuffled(r, waysOf()),
    conds = shuffled(r, C.conditions.list),
    n = peoples.length,
    way = [];
  peoples.forEach((id, i) => {
    const c = culture(id),
      next = peoples[(i + 1) % n],
      land = pickOf(r, c.home),
      own = { people: id, land };
    way.push(Object.assign({ kind: 'own' }, own), Object.assign({ wild: 1, wonder: id }, own));
    for (let k = i; k < conds.length; k += n) way.push(Object.assign({ kind: 'cond', cond: conds[k].id }, own));
    for (let k = i; k < meetings(n); k += n) {
      // where they met: in a land that both can live in, and like if there is one
      const q = culture(next),
        both = climates().filter((l) => !c.no.includes(l) && !q.no.includes(l)),
        best = both.filter((l) => c.home.includes(l) && q.home.includes(l));
      way.push({ kind: 'met', how: ways[k % ways.length], people: id, other: next, land: best.length ? pickOf(r, best) : both.includes(land) || !both.length ? land : pickOf(r, both) }); // prettier-ignore
    }
  });
  const odd = pickOf(r, peoples.filter((id) => Object.keys(culture(id).odd || {}).length)); // prettier-ignore
  way.push({ kind: 'odd', people: odd, land: pickOf(r, Object.keys(culture(odd).odd)) });
  // the first town is the story's, and stands where the story puts it; the way starts at home and goes to and fro, through every other region once
  const at = LATE.firstTownRegion({ seed, world }),
    { cx: hx, cy: hy } = world.home,
    order = [];
  for (let j = 0; j < world.rows; j++)
    for (let i = 0; i < world.cols; i++)
      order.push([wrap(hx + (j % 2 ? world.cols - 1 - i : i), world.cols), wrap(hy + j, world.rows)]);
  const cells = {},
    put = (cx, cy, q) => (cells[regionId({ world }, cx, cy)] = Object.assign({ cx, cy }, q)),
    free = order.filter(([x, y]) => ![HOME, at].includes(regionId({ world }, x, y))),
    first = way.shift(),
    [ax, ay] = order.find(([x, y]) => regionId({ world }, x, y) === at);
  put(hx, hy, { people: first.people, land: first.land, wild: 1 });
  put(ax, ay, first);
  // what is left over is more wild country, here and there on the way
  const over = free.length - way.length;
  let k = 0;
  free.forEach(([x, y], i) => {
    const more = over > 0 && Math.floor(((i + 1) * over) / free.length) > Math.floor((i * over) / free.length),
      before = way[Math.max(0, k - 1)];
    put(x, y, more || k >= way.length ? { people: before.people, land: before.land, wild: 1 } : way[k++]);
  });
  const stops = [at].concat(free.map(([x, y]) => regionId({ world }, x, y))).filter((id) => cells[id].kind);
  kept = { key, plan: { peoples, cells, stops } };
  return kept.plan;
}
const planOf = (s) => (s.world && s.world.tour && !s.realm ? tourPlan(s.seed, s.world) : null);
// whose a kind of country is
function peopleOfBiome(s, biome) {
  const p = planOf(s),
    c = p && Object.values(p.cells).find((q) => s.world.sketch[q.cy * s.world.cols + q.cx].biome === biome);
  return c ? c.people : null;
}
// (the first town is founded at home and then moved: it has no id)
function stopOf(s, t) {
  const p = planOf(s);
  if (!p || !t) return null;
  const c = p.cells[t.id ? townArea(s, t) : p.stops[0]];
  return c && c.kind ? c : null;
}

/* ---------- the land ---------- */
// (moretowns.js puts it among the SKETCHERS, after those that give any world its lands)
function tourLand(seed, world, off, set) {
  if (!set || !set.tour) return;
  world.tour = [];
  world.folk = world.folk || 4;
  const plan = tourPlan(seed, world),
    r = stream(seed, 'tour:land'),
    taken = {}, // a country of a kind belongs to one people, so that a land is known by who lives in it
    of = (l, id) => {
      const at = climates().indexOf(l),
        n = (plan.peoples.indexOf(id) % 5) * 2,
        made = C.biomes.filter((b) => !b.gen && !b.sea && C.townLooks.biomeClimate[b.id] === l && (taken[b.id] = taken[b.id] || id) === id);
      return made.map((b) => b.id).concat([n, n + 1].map((i) => 'g' + (seed >>> 0) + '_' + (10 * (at + 1) + i)));
    }; // prettier-ignore
  for (const c of Object.values(plan.cells)) world.sketch[c.cy * world.cols + c.cx].biome = pickOf(r, of(c.land, c.people));
  LATE.ensureBiomes(seed, world.sketch);
}

/* ---------- the road ---------- */
/* The easiest way from one town's door to the next's, over tiles of the whole world, which wraps: round the mountains and the water where it can. */
function easiest(s, a, b) {
  const w = s.world,
    WW = w.cols * W,
    HH = w.rows * H,
    maps = {},
    map = (gx, gy) => {
      const cx = Math.floor(gx / W),
        cy = Math.floor(gy / H),
        id = regionId(s, cx, cy);
      return maps[id] || (maps[id] = id === HOME && s.area === HOME ? s : LATE.regionMap(s, { id, cx, cy }));
    },
    cost = (gx, gy) => {
      const m = map(gx, gy),
        k = idx(gx % W, gy % H),
        t = m.terrain[k],
        st = m.sites[k];
      if (st && st.kind === 'town') return 400;
      let c = m.road[k] ? 0.7 : [1, 1.8, 14, 1.4, 5, 6][t] || 1.2;
      if (st) c += 3;
      for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) {
        const y = (gy % H) - j, x = (gx % W) + i, q = y >= 0 && x >= 0 && x < W && m.sites[idx(x, y)];
        if (q && q.kind === 'town' && (i || j < 3)) c += 30; // (up to a town's gate and not through its houses)
      }
      return c;
    }, // prettier-ignore
    from = a.y * WW + a.x,
    to = b.y * WW + b.x,
    far = (i) => {
      const dx = Math.abs((i % WW) - b.x),
        dy = Math.abs(Math.floor(i / WW) - b.y);
      return Math.min(dx, WW - dx) + Math.min(dy, HH - dy);
    },
    best = new Map([[from, 0]]),
    came = new Map(),
    done = new Set(),
    open = [[], []]; // a heap: [how far in all, tile]
  const less = (i, j) => open[0][i] < open[0][j],
    swap = (i, j) => { for (const l of open) [l[i], l[j]] = [l[j], l[i]]; }, // prettier-ignore
    push = (f, i) => {
      open[0].push(f), open[1].push(i);
      for (let k = open[0].length - 1; k && less(k, (k - 1) >> 1); k = (k - 1) >> 1) swap(k, (k - 1) >> 1);
    },
    pop = () => {
      const n = open[0].length - 1,
        i = open[1][0];
      swap(0, n);
      open[0].pop(), open[1].pop();
      for (let k = 0; ; ) {
        let q = k;
        for (const c of [2 * k + 1, 2 * k + 2]) if (c < n && less(c, q)) q = c;
        if (q === k) break;
        swap(k, q);
        k = q;
      }
      return i;
    };
  push(far(from), from);
  while (open[0].length) {
    const i = pop();
    if (i === to) break;
    if (done.has(i)) continue;
    done.add(i);
    const x = i % WW,
      y = Math.floor(i / WW);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      // prettier-ignore
      const nx = wrap(x + dx, WW),
        ny = wrap(y + dy, HH),
        j = ny * WW + nx;
      if (done.has(j)) continue;
      const d = best.get(i) + cost(nx, ny);
      if (best.has(j) && best.get(j) <= d) continue;
      best.set(j, d);
      came.set(j, i);
      push(d + far(j) * 0.7, j);
    }
  }
  const out = [];
  for (let i = to; i !== undefined; i = came.get(i)) out.push([i % WW, Math.floor(i / WW)]);
  return out.reverse();
}
const gate = (s, t) => {
  const rec = s.areas[townArea(s, t)];
  return { x: rec.cx * W + t.x, y: rec.cy * H + t.y + 3 };
};
// Lay it, when all the towns stand, and mark it on the map: it is in the road book (moretowns.js calls this).
function layTour(s, towns) {
  const w = s.world;
  w.tour = towns.map(townId);
  const all = [];
  for (let i = 1; i < towns.length; i++) all.push(...easiest(s, gate(s, towns[i - 1]), gate(s, towns[i])));
  LATE.roadAlong(s, all);
  const see = (gx, gy) => {
    const x = wrap(gx, w.cols * W),
      y = wrap(gy, w.rows * H),
      cx = Math.floor(x / W),
      cy = Math.floor(y / H),
      id = regionId(s, cx, cy),
      m = id === s.area ? s : LATE.regionMap(s, { id, cx, cy });
    if (m.seen) m.seen[idx(x % W, y % H)] = 1;
  };
  for (const [x, y] of all) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) see(x + i, y + j);
  for (const t of towns) {
    const g = gate(s, t);
    for (let j = -6; j <= 1; j++) for (let i = -3; i <= 3; i++) see(g.x + i, g.y + j);
  }
  say(s, C.tour.begin.replace('{n}', towns.length).replace('{first}', towns[0].name), 'good');
}

/* ---------- what is said on the way ---------- */
const onTour = (s) => !!(s.world && s.world.tour && s.world.tour.length && !s.realm);
const towards = (s, t) => {
  const p = homePos(s, townArea(s, t), t.x, t.y);
  return dirFrom(worldPos(s), p.x, p.y);
};
on('did', (s) => {
  if (!onTour(s) || !inTown(s) || s.over) return;
  const t = curTown(s),
    i = s.world.tour.indexOf(townId(t));
  if (i < 0 || t.toured) return;
  t.toured = 1;
  const n = townById(s, s.world.tour[i + 1]);
  say(s, n ? C.tour.next.replace('{name}', n.name).replace('{way}', towards(s, n)) : C.tour.last);
});
// (who they are is given by folk.js, which this module must not ask for)
function roadBook(s, nameOf) {
  if (!onTour(s)) return null;
  return s.world.tour
    .map((id) => townById(s, id))
    .filter(Boolean)
    .map((t, i) => {
      const q = stopOf(s, t) || { kind: 'own' };
      return i + 1 + '. ' + t.name + ', ' + C.tour.stops[q.kind].replace('{one}', nameOf(q.people)).replace('{two}', q.other ? nameOf(q.other) : '') + (t.toured ? C.tour.been : '') + '.'; // prettier-ignore
    });
}
export { layTour, tourLand, onTour, peopleOfBiome, roadBook, stopOf, tourPeoples, tourPlan, tourSize };
