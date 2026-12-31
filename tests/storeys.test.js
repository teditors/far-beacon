/* Storeys (commission 17; rules/storeys.js): the ground floors of old worlds are as they were, every great building can be walked from its
   cellar to its roof and out again, and nobody who lives there ever stands in the air, in a wall or in another. */
const fs = require('fs'),
  path = require('path'),
  { Rules: R } = require('./lib');
const { W, WALL, FLOOR } = R;
let bad = 0;
const fail = (...a) => (bad++ < 12 && console.log('PROBLEM', ...a), null);
const t0 = Date.now();
const part = process.argv[2]; // (old | halls | walk | folk: one part alone)

/* ---------- old worlds ---------- */
const sum = (t) => {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0;
  return h;
};
let old = 0;
if (!part || part === 'old') {
  const was = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/v28-houses.json'), 'utf8'));
  for (const f of Object.keys(was)) {
    const s = R.deserialize(fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8')).state;
    if (!s) { fail(f, 'does not load'); continue; } // prettier-ignore
    for (const [town, list] of Object.entries(was[f])) {
      if (town === 'folk') {
        for (const [id, race, folk] of list) {
          const t = R.townById(s, id);
          if (t.race !== race || R.folkAt(s, t).id !== folk) fail(f, id, 'has other people now');
        }
        continue;
      }
      const bs = R.buildingsOf(s, town);
      if (bs.length !== list.length) fail(f, town, 'has', bs.length, 'buildings, not', list.length);
      for (const [hid, , ground, stuff] of list) {
        const q = { id: hid, terrain: ground, things: stuff },
          b = bs.find((x) => x.id === q.id),
          L = b && R.houseLayout(s, town, b);
        if (!L) { fail(f, q.id, 'is gone'); continue; } // prettier-ignore
        old++;
        const terrain = sum(L.terrain.map((v) => (v === WALL ? 1 : 0)).join('')),
          things = sum(L.things.map((t) => [t.id, t.k, t.x, t.y].join()).join(';'));
        if (terrain !== q.terrain || things !== q.things) fail(f, q.id, 'is not the house it was');
      }
    }
  }
}

/* ---------- the plans of the great buildings ---------- */
const world = (of, seed) => R.newGame(seed, {}, R.C.works[of] ? { folk: R.C.works[of].of, work: of } : { folk: of });
const greats = [];
// (and the other kinds of building of content/works, which are made in the same way)
const only = process.argv[3];
for (const of of Object.keys(R.C.halls).concat(Object.keys(R.C.works)).filter((id) => !only || id === only || (R.C.works[id] || {}).of === only))
  for (let seed = 1, n = R.C.halls[of] ? 0 : 1; seed < 30 && n < 2; seed++) {
    const s = world(of, seed);
    for (const t of R.allTowns(s)) {
      const id = t.id || 'town',
        rec = s.areas[id];
      if (n >= 2 || !rec || rec.kind !== 'town' || !R.mapOf(s, id)) continue;
      const b = R.buildingsOf(s, id).find((x) => x.great === of);
      if (b) greats.push({ of, seed, s, id, b, floors: R.floorsOf(s, id, b) }), n++;
    }
  }
const seen = {};
if (!part || part === 'halls')
  for (const { of, s, id, b, floors } of greats) {
    if (b.great !== of || b.door.side !== 's') fail(of, 'has the great building of', b.great, b.door.side);
    const r = R.floorsReached(floors);
    seen[of] = r.seen;
    if (r.lost.length) fail(of, 'has', r.lost.length, 'tiles nobody can get to:', JSON.stringify(r.lost.slice(0, 5)));
    if (R.C.halls[of] && !Object.values(floors).some((L) => L.sky)) fail(of, 'has no roof to stand on');
    // the way to the door is open, and the square lies before it
    const T = R.mapOf(s, id).terrain;
    for (const dy of R.C.halls[of] ? [0, 1, 2] : [0, 1]) if (T[(b.door.oy + dy) * W + b.door.ox] === WALL) fail(of, 'has something before its door');
  }

/* ---------- walking there: a real traveller, at random, with the rules ---------- */
let steps = 0,
  climbs = 0;
if (!part || part === 'walk')
  for (const { of, s, b, id, floors } of greats) {
    const go = R.places(s).find((p) => p.id === 'house:' + b.id);
    if (go) go.go(s);
    else continue;
    let x = 7 + s.seed;
    const dice = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 8) / 16777216,
      been = new Set();
    let d = [0, -1],
      left = 0,
      up = true;
    // (begun now and then at the foot of a stair, or the dice would never find it)
    const foot = (floors[0].stair || [])[0];
    for (let i = 0; i < 4000 && left < 40; i++) {
      if (foot && s.area === b.id && i % 150 === 0)
        (s.player.x = foot[0]), (s.player.y = foot[1]), (d = floors[0].lift[foot[1] * W + foot[0]].to);
      s.player.stamina = 100;
      if (dice() < (s.area === b.id ? 0.25 : 0.1)) d = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]][Math.floor(dice() * 8)]; // prettier-ignore
      const L = floors[+(s.area.split('@')[1] || 0)],
        q = L.lift[s.player.y * W + s.player.x];
      if (q && q.from && dice() < 0.9) d = up ? q.to : q.from; // (on a stair one mostly goes on)
      const was = s.area,
        can = R.canStep(s, s.player.x + d[0], s.player.y + d[1]),
        ok = R.move(s, d[0], d[1]);
      if (can && !ok) fail(of, 'refuses a step it had allowed, on', s.area, s.player.x, s.player.y, d.join());
      if (!ok) { d = dice() < 0.5 ? [d[1], -d[0]] : [-d[1], d[0]]; continue; } // prettier-ignore
      steps++;
      if (dice() < 0.01) up = !up;
      if (s.area === id) {
        left++;
        go.go(s);
        continue;
      }
      if (s.area !== was) climbs++;
      const n = +(s.area.split('@')[1] || 0),
        k = s.player.y * W + s.player.x;
      been.add(n);
      if (floors[n].terrain[k] !== FLOOR) fail(of, 'has the traveller in a wall on floor', n, s.player.x, s.player.y);
      if (Object.keys(s.areas).filter((a) => a.startsWith('h:')).length > Object.keys(floors).length)
        fail(of, 'keeps more floors than there are');
      if (i % 400 === 0) {
        const s2 = R.deserialize(R.serialize(s)).state;
        if (!s2 || s2.area !== s.area || s2.player.x !== s.player.x) fail(of, 'is not where it was after a save');
      }
    }
    // and out from the top at once, whatever happens
    s.player.x = b.door.x - (b.x0 - 2);
    const s3 = R.deserialize(R.serialize(s)).state;
    s3.time += 1440 * 20;
    if (!s3.areas[b.id] && s3.area !== id) fail(of, 'has lost its ground floor under the traveller');
    go.go(s);
    s.player.stamina = 100;
    R.move(s, 0, 1);
    if (s.area !== id) fail(of, 'does not let go:', s.area);
    if (been.size < Math.min(2, Object.keys(floors).length)) fail(of, 'was never climbed in', steps, 'steps');
  }

/* ---------- the people who never fell ---------- */
// (they build in a stone of their own, and have no great building of anybody else's)
if (!part || part === 'halls')
  for (const seed of [9, 12]) {
    const s = R.newGame(seed, {});
    for (const t of R.allTowns(s)) {
      const id = t.id || 'town',
        cul = t === s.town ? s.townCulture : t.culture;
      if (!cul || cul.rare !== 'unfallen' || !R.mapOf(s, id)) continue;
      if (R.buildingsOf(s, id).some((b) => b.great)) fail(seed, id, 'of the people who never fell has a great building of another people');
    }
  }

/* ---------- those who live there ---------- */
let looks = 0;
const used = {};
if (!part || part === 'folk')
  for (const { of, s, id, b, floors } of greats) {
    for (let t = 0; t < 1440 * (+process.env.DAYS || 2); t += 24) {
      s.time = t;
      const at = {};
      for (const p of R.peopleOf(s, id)) {
        const w = R.whereIs(s, p, t);
        if (!w.area || !w.area.startsWith(b.id)) continue;
        looks++;
        const n = +(w.area.split('@')[1] || 0),
          k = w.y * W + w.x;
        (used[of] = used[of] || {})[n + ':' + w.doing] = ((used[of] || {})[n + ':' + w.doing] || 0) + 1;
        if (!floors[n]) { fail(of, 'has', p.name, 'on floor', n); continue; } // prettier-ignore
        if (w.pose !== 'lie' && w.pose !== 'sit' && w.pose !== 'eat' && floors[n].terrain[k] !== FLOOR)
          fail(of, p.name, w.doing, 'stands in a wall on', n, w.x - 6, w.y - 6);
        const key = n + '|' + Math.round((w.x + w.px) * 3) + ',' + Math.round((w.y + w.pz) * 3);
        if (at[key] && w.doing !== 'sleep') fail(of, p.name, 'and', at[key], 'in one place', w.doing, key);
        at[key] = p.name;
      }
    }
  }
console.log(JSON.stringify(used));
console.log(
  `storeys ${bad ? 'FAILED: ' + bad : 'ok'}: ${old} old ground floors as they were, ${greats.length} great buildings, tiles ${JSON.stringify(seen)}, ${steps} steps, ${climbs} climbs, ${looks} looks at who is there`,
);
process.exit(bad ? 1 : 0);
