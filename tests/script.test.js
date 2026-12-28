/* The script of the lost people (commission 11): it can always be worked out, what is written is true, the signs can be
   told apart, and reading it does what it says. Usage: node tests/script.test.js [worlds] */
const { Rules: R } = require('./lib');
const C = R.C,
  N = +process.argv[2] || 200;
let bad = 0;
const ok = (cond, msg) => {
  if (cond) return;
  if (++bad < 25) console.log('  not so: ' + msg);
};
const ids = C.script.words.map((w) => w.id);
const at = (k) => ({ x: k % 36, y: Math.floor(k / 36) });

/* ---------- what a player could think each sign stands for, from where it was seen ---------- */
function evidence(s, area) {
  const out = [];
  for (const m of R.marksIn(s, area)) {
    if (m.kind === 'slab') continue; // found only by reading, or by luck
    for (const l of m.lines) {
      let shown = null;
      if (l.scene) {
        const sc = C.script.scenes.find((x) => x.id === l.scene);
        shown = sc.t.concat(sc.also || []);
      } else if (l.name) shown = ['building', 'house', 'door'];
      else if (l.jars) shown = ['gift'].concat(l.t);
      else if (l.way)
        shown = l.t; // (‘road’ or ‘go’ would be on every one of them, and no sign but the way changes)
      else if (!l.claim && !l.axis && !l.text)
        shown = { spring: ['water'], well: ['water'], cave: ['cave', 'hill', 'under', 'door'], cache: ['gift', 'stone'] }[m.kind];
      if (l.t.length === 1 && l.t[0] === 'foul') shown = ['water', 'foul', 'bad'];
      if (shown) out.push({ t: l.t, shown: new Set(shown), scene: l.scene, place: m.id, m });
    }
  }
  return out;
}
/* Work the signs out: each can be only a word that every place it was met allows, that no other sign has, and whose
   picture was never shown without it. Counting strokes speak for themselves. */
function solve(E, L) {
  const done = {};
  for (let on = true; on; ) {
    on = false;
    const taken = new Set(Object.values(done));
    for (const id of L.ids) {
      if (done[id]) continue;
      if (L.by[id].n && L.by[id].n < 5) {
        done[id] = id;
        on = true;
        break;
      }
      const seen = E.filter((e) => e.t.includes(id));
      if (!seen.length) continue;
      let can = [...seen[0].shown].filter((w) => !taken.has(w) && seen.every((e) => e.shown.has(w)));
      can = can.filter((w) => !E.some((e) => e.scene && !e.t.includes(id) && e.t.includes(w)));
      const p = L.by[id].parts;
      if (p && p.every((q) => done[q])) can = can.filter((w) => L.by[w].parts); // made of two signs, so not a plain word
      if (can.length === 1) {
        done[id] = can[0];
        on = true;
        break;
      }
    }
  }
  return done;
}
const tally = { home: 0, all: 0, first: 0, places: 0, far: 0, claims: 0, counted: 0 };
for (let i = 0; i < N; i++) {
  const seed = 100 + i * 37,
    s = R.newGame(seed),
    L = R.lexicon(s),
    regions = Object.keys(s.areas).filter((a) => s.areas[a].kind === 'region'),
    home = evidence(s, 'overworld'),
    near = solve(home, L),
    all = solve(
      regions.flatMap((a) => evidence(s, a)),
      L,
    );
  const cut = new Set(regions.flatMap((a) => R.marksIn(s, a).flatMap((m) => m.lines.flatMap((l) => l.t))));
  // (a land without one foul spring has no use for that sign, and never shows it)
  for (const id of ids)
    ok(all[id] === id || !cut.has(id), seed + ': the sign for ' + id + ' cannot be worked out (' + all[id] + ')');
  tally.home += Object.keys(near).length;
  tally.all += Object.keys(all).length;
  // the first hidden place: can it be read with what the first country shows, and how far must one go?
  const claims = R.marksIn(s, 'overworld').filter((m) => m.lines.some((l) => l.claim)),
    readable = claims.filter((m) => m.lines.every((l) => !l.claim || l.t.every((w) => near[w] === w)));
  ok(claims.length, seed + ': nothing useful is written in the first country');
  ok(readable.length, seed + ': nothing useful can be read in the first country');
  if (readable.length) {
    tally.first++;
    // walking outward until it is enough, then leaving out every place that was not needed
    const d = (e) => Math.hypot(at(e.m.k).x - s.start.x, at(e.m.k).y - s.start.y),
      order = home.slice().sort((a, b) => d(a) - d(b)),
      enough = (E) => {
        const got = solve(E, L);
        return readable.some((m) => m.lines.every((l) => !l.claim || l.t.every((w) => got[w] === w)));
      };
    let lo = 1,
      hi = order.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (enough(order.slice(0, mid))) hi = mid;
      else lo = mid + 1;
    }
    let need = order.slice(0, lo);
    tally.far += d(order[lo - 1]);
    if (i % 4 === 0) {
      for (const pl of [...new Set(need.map((e) => e.place))].reverse()) {
        const less = need.filter((e) => e.place !== pl);
        if (enough(less)) need = less;
      }
      tally.places += new Set(need.map((e) => e.place)).size;
      tally.counted++;
    }
  }
  // every claim is true
  for (const a of regions) {
    const map = R.mapOf(s, a),
      hidden = R.hiddenIn(s, a);
    for (const m of R.marksIn(s, a))
      for (const l of m.lines) {
        const p = at(m.k);
        if (l.claim) {
          tally.claims++;
          const h = hidden.find((x) => x.id === l.claim);
          ok(h, seed + ': a line speaks of nothing');
          if (!h) continue;
          // read the way back out of the signs themselves
          let x = p.x,
            y = p.y,
            dir = null;
          for (const w of l.t.slice(3)) {
            const v = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] }[w];
            if (v) dir = v;
            else (x += dir[0] * L.by[w].n), (y += dir[1] * L.by[w].n);
          }
          ok(y * 36 + x === h.k, seed + ' ' + a + ': the way written does not lead to the place');
          ok(map.terrain[h.k] < 4 && map.terrain[h.k] !== 2, seed + ' ' + a + ': a hidden place cannot be walked to');
          ok({ stone: 0, hill: 1, tree: 3 }[l.t[2]] === map.terrain[h.k], seed + ' ' + a + ': it is not under what it says');
          ok(!map.sites[h.k], seed + ' ' + a + ': something stands on a hidden place');
        }
        if (l.way) {
          const [dir, n] = l.way,
            v = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] }[dir],
            st = map.sites[(p.y + v[1] * n) * 36 + p.x + v[0] * n],
            what = { water: 'spring', foul: 'spring', cave: 'cave', gift: 'cache', building: 'ruin' }[l.t[0]];
          ok(st && st.kind === what, seed + ' ' + a + ': a standing stone points at nothing');
          if (st && st.kind === 'spring') ok(!!st.foul === (l.t[0] === 'foul'), seed + ': a stone is wrong about the water');
        }
        if (m.kind === 'spring') ok(!!map.sites[m.k].foul === (l.t[0] === 'foul'), seed + ': the sign over a spring is wrong');
        if (l.axis) ok(R.pastOf(s, l.axis).t === l.t, seed + ': the past is told wrongly');
      }
  }
}

/* ---------- doors, guardians and the places below: every line of them is true ---------- */
{
  const n = { doors: 0, weak: 0, ways: 0, seals: 0, levels: 0, gates: 0, words: new Set() };
  const step = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
  // follow the way written at the end of a line, from tile k
  const follow = (L, k, t) => {
    let { x, y } = at(k),
      dir = null;
    for (const w of t) {
      if (step[w]) dir = step[w];
      else if (L.by[w].n && dir) (x += dir[0] * L.by[w].n), (y += dir[1] * L.by[w].n);
    }
    return { x, y };
  };
  const door = (tag, d) => {
    ok(new Set(d.ring).size === 8, tag + ': eight different pictures stand round a door');
    // what the line says, read as it stands: press these, and not the one after a ‘not’
    const say = d.t.slice(2),
      press = say.filter((w, i) => w !== 'not' && say[i - 1] !== 'not');
    ok(
      d.t[0] === 'open' && d.t[1] === 'door' && press.join() === d.answer.join(),
      tag + ': a door asks for one thing and wants another',
    );
    ok(
      d.answer.every((w) => d.ring.includes(w)),
      tag + ': a door asks for a picture it does not have',
    );
  };
  for (let i = 0; i < Math.max(20, N / 4); i++) {
    const seed = 300 + i * 41,
      s = R.newGame(seed),
      L = R.lexicon(s);
    R.setCharacter(s, Object.assign(R.makeChar(Math.random, s), { cls: 'fighter' }));
    const look = (area) => {
      const map = R.mapOf(s, area),
        rec = s.areas[area];
      for (const m of R.marksIn(s, area)) {
        const tag = seed + ' ' + area + ' ' + m.kind;
        if (m.door) n.doors++, m.kind === 'gate' && n.gates++, m.kind === 'seal' && n.seals++, door(tag, m.door);
        if (rec.kind !== 'region')
          ok(map.terrain[m.k] === R.FLOOR && !map.sites[m.k], tag + ': a wall with signs cannot be walked up to');
        for (const l of m.lines) {
          l.t.forEach((w) => (n.words.add(w), ok(L.by[w], tag + ': no such sign as ' + w)));
          if (l.weak !== undefined) {
            n.weak++;
            ok(R.weakOf(s, l.weak).id === l.t[2], tag + ': a guardian does not fear what is written');
            const here = rec.kind === 'region' ? map : R.mapOf(s, bottomOf(area, rec));
            if (rec.kind === 'region' || here)
              ok(
                here.creatures.some((c) => c.sp === l.weak),
                tag + ': the guardian that is written of is not there',
              );
          }
          if (l.spot !== undefined) {
            n.ways++;
            const p = follow(L, m.k, l.t.slice(l.t[0] === 'gift' ? 1 : 2)),
              k = p.y * 36 + p.x,
              st = map.sites[k];
            ok(k === l.spot, tag + ': the way written does not lead there');
            ok(
              l.t[0] === 'gift' ? map.depots[k] : st && ['stairsDown', 'skyway'].includes(st.kind),
              tag + ': there is nothing where the way leads',
            );
          }
        }
      }
    };
    const bottomOf = (area, rec) => (rec.kind === 'vault' ? 'vault' + rec.levels : area.replace(/\d+$/, rec.levels));
    for (const a of Object.keys(s.areas)) if (s.areas[a].kind === 'region') look(a);
    s.godMode = true;
    const seen = new Set();
    for (const p of R.places(s)) {
      if (!/^(vault|deep|sky|sea):/.test(p.id)) continue;
      p.go(s);
      const top = s.area;
      // on the way there every level above was made too
      for (const a of Object.keys(s.areas))
        if (['vault', 'deep', 'sky', 'sea'].includes(s.areas[a].kind) && (a === top || s.areas[a].map)) seen.add(a);
    }
    for (const a of seen) {
      n.levels++;
      const rec = s.areas[a],
        b = bottomOf(a, rec);
      if (b === s.area || (s.areas[b] && s.areas[b].map)) look(a);
    }
  }
  console.log(
    `${n.doors} sealed doors (${n.seals} to a straight stair, ${n.gates} on the locked place), ${n.weak} lines on what a guardian fears, ${n.ways} ways on in ${n.levels} levels`,
  );
  ok(n.seals > 5 && n.gates > 5 && n.weak > 50 && n.ways > 50, 'there is enough of everything to have tested it');
}

/* ---------- the signs can be told apart, in every hand ---------- */
{
  // each sign as strokes on a small grid; no two alike in one world
  const grid = (g) => {
    const cells = new Set(),
      put = (x, y) => cells.add(Math.round(x / 6) + ',' + Math.round(y / 6));
    const nums = (d) => d.match(/[A-Za-z]|-?[\d.]+/g) || [];
    for (const d of [g.line, g.fill]) {
      let c = null,
        last = null;
      const T = nums(d);
      for (let i = 0; i < T.length; ) {
        if (/[A-Za-z]/.test(T[i])) c = T[i++];
        if (c === 'Z') {
          c = null;
          continue;
        }
        if (c === 'a') {
          const r = +T[i];
          i += 7;
          for (let q = 0; q < 8; q++) put(last[0] + r + Math.cos(q * 0.785) * r, last[1] + Math.sin(q * 0.785) * r);
          continue;
        }
        const p = [+T[i], +T[i + 1]];
        i += 2;
        if (c !== 'M' && last)
          for (let k = 0; k <= 12; k++) put(last[0] + ((p[0] - last[0]) * k) / 12, last[1] + ((p[1] - last[1]) * k) / 12);
        else put(p[0], p[1]);
        last = p;
        if (c === 'M') c = 'L';
      }
    }
    return cells;
  };
  let least = 1e9;
  for (let i = 0; i < 60; i++) {
    const s = R.newGame(900 + i * 13);
    for (const cat of [false, true]) {
      const G = ids.map((id) => grid(R.signShape(s, id, cat)));
      for (let a = 0; a < ids.length; a++)
        for (let b = a + 1; b < ids.length; b++) {
          let same = 0;
          for (const c of G[a]) if (G[b].has(c)) same++;
          // how many of the grid's cells one has and the other has not: a stroke or two at least
          const apart = G[a].size + G[b].size - 2 * same;
          least = Math.min(least, apart);
          if (C.script.words[a].n && C.script.words[b].n) continue; // one stroke and two are told apart by counting
          ok(apart >= 7, 'world ' + s.seed + ': ' + ids[a] + ' and ' + ids[b] + ' look alike (' + apart + ')');
        }
    }
  }
}

/* ---------- playing it ---------- */
{
  const s = R.newGame(11);
  R.setCharacter(s, Object.assign(R.makeChar(Math.random, s), { cls: 'fighter' }));
  const start = JSON.stringify(R.mapOf(s, 'overworld').sites);
  ok(R.notebook(s).n['overworld:' + (s.start.y * 36 + s.start.x)], 'the sign on the first well is copied as you set out');
  const ruin = R.marksIn(s, 'overworld').find((m) => m.kind === 'ruin' && m.lines.some((l) => l.claim));
  R.travelTo(s, 'overworld', at(ruin.k).x, at(ruin.k).y);
  ok(
    R.actions(s).some((a) => a.id === 'readMarks'),
    'a ruin’s carvings can be looked at',
  );
  R.readMarks(s);
  const line = ruin.lines.find((l) => l.claim),
    h = R.hiddenIn(s, 'overworld').find((x) => x.id === line.claim);
  // guesses: a wrong one is never told, two right ones are not either, three are
  R.guessSign(s, line.t[0], 'fire');
  R.guessSign(s, line.t[1], line.t[1]);
  ok(!Object.keys(s.script.k).length, 'one right guess is not told');
  R.guessSign(s, line.t[0], line.t[0]);
  ok(!Object.keys(s.script.k).length, 'two right guesses are not told');
  R.guessSign(s, line.t[2], line.t[2]);
  ok(Object.keys(s.script.k).length === 3, 'three right guesses are certain');
  ok(!s.sites[h.k], 'half a line does not put the place on the map');
  // the world agrees: found by walking there on a guess
  R.guessSign(s, line.t[3], line.t[3]);
  R.travelTo(s, 'overworld', at(h.k).x, at(h.k).y);
  ok(
    R.actions(s).some((a) => a.id === 'liftSlab'),
    'the hidden place is there whether or not it was read',
  );
  R.liftSlab(s);
  ok(s.script.k[line.t[3]], 'finding the place makes a right guess certain');
  ok(!R.actions(s).some((a) => a.id === 'liftSlab'), 'it is found once');
  // everything read puts the rest on the map, and the next traveller has the notebook
  for (const m of R.marksIn(s, 'overworld')) {
    if (m.kind !== 'ruin') continue;
    R.travelTo(s, 'overworld', at(m.k).x, at(m.k).y);
    R.readMarks(s);
  }
  R.tellSigns(s, ids);
  const slabs = () => Object.keys(s.sites).filter((k) => s.sites[k].kind === 'slab' && s.sites[k].seen).length,
    n = slabs();
  ok(n >= 2, 'what is read goes on the map (' + n + ')');
  ok(Object.keys(s.civKnown).length >= 1, 'what became of them is learned by reading');
  const back = R.deserialize(R.serialize(s)).state;
  ok(JSON.stringify(back.script) === JSON.stringify(s.script), 'the notebook is saved');
  s.over = { won: false, cause: 'thirst' };
  R.nextTraveller(s, R.makeChar(Math.random, s));
  ok(slabs() === n && Object.keys(s.script.n).length > 4, 'the next traveller inherits it');
  ok(start !== '', '');
  // a sealed door: a wrong press costs time, the right one opens it, and the first room says where the best one is
  {
    const q = R.newGame(11);
    R.setCharacter(q, Object.assign(R.makeChar(Math.random, q), { cls: 'fighter' }));
    q.godMode = true;
    const go = (area, k) => {
        if (q.area !== area) R.jumpTo(q, 'region:' + area);
        q.player.x = k % 36;
        q.player.y = Math.floor(k / 36);
      },
      room = R.marksIn(q, 'overworld').find((m) => m.door && m.door.kind === 'room');
    go('overworld', room.k);
    const d = R.sealHere(q),
      wrong = d.answer.slice().reverse(),
      then = q.time,
      coin = q.player.coin;
    ok(R.trySeal(q, wrong) && !R.sealOpen(q, d.id) && q.time > then, 'a wrong press costs time and opens nothing');
    ok(R.trySeal(q, d.answer) && R.sealOpen(q, d.id), 'the right three open it');
    ok(q.player.coin > coin && q.depots[room.k].items.length, 'there is something behind it');
    ok(!R.trySeal(q, d.answer), 'it opens once');
    const inner = R.notebook(q).n[d.id + ':in'],
      to = inner && inner.l.find((l) => l.site);
    ok(to, 'the inner wall says where the best thing is');
    R.tellSigns(q, ids);
    if (to) {
      const [area, k] = to.site.split(':');
      ok(R.mapOf(q, area).sites[k].seen, 'reading it marks the place');
      go(area, +k);
      R.trySeal(q, R.sealHere(q).answer);
      ok(
        q.depots[k].items.some((it) => it.art),
        'and there lies a thing with a name of its own',
      );
    }
    // the locked place, without its key
    const v = R.findSite(q, 'vault'),
      va = v.area || 'overworld';
    go(va, v.y * 36 + v.x);
    ok(!v.st.open && R.sealHere(q), 'the locked place has a line of its own');
    R.trySeal(q, R.sealHere(q).answer);
    ok(R.findSite(q, 'vault').st.open, 'the locked place opens to a reader without its key');
    // the straight stair, and the way back up from the bottom of it
    let tried = 0;
    for (const p of R.places(q)) {
      if (!/^(deep|vault):.*1$/.test(p.id) || tried > 3) continue;
      p.go(q);
      const seal = R.marksIn(q, q.area).find((m) => m.kind === 'seal'),
        levels = R.areaRec(q).levels;
      if (!seal) continue;
      tried++;
      q.player.x = at(seal.k).x;
      q.player.y = at(seal.k).y;
      ok(!R.takeShaft(q), 'a shut door is no way down');
      R.trySeal(q, R.sealHere(q).answer);
      ok(R.takeShaft(q) && R.areaRec(q).level === Math.min(levels, 10), 'the straight stair goes to the bottom');
      let up = 0;
      while (!['region', 'town'].includes(R.areaRec(q).kind) && up++ < 30) {
        const ex = Object.keys(q.sites).find((j) => ['exit', 'stairsUp'].includes(q.sites[j].kind));
        q.player.x = at(ex).x;
        q.player.y = at(ex).y;
        R.goUp(q);
      }
      ok(up <= levels, 'and one can climb out again');
    }
    ok(tried, 'a deep place has a straight stair');
    const again = R.deserialize(R.serialize(q)).state;
    ok(R.sealOpen(again, d.id), 'opened doors are saved');
  }
  // what a guardian fears, used in the fight
  {
    const q = R.newGame(11);
    R.setCharacter(q, Object.assign(R.makeChar(Math.random, q), { cls: 'fighter' }));
    const c = q.creatures[0],
      w = R.weakOf(q, c.sp).id,
      no = C.carvings.weak.find((x) => x.id !== w).id;
    q.player.fuel = q.player.water = 3;
    c.hp = c.hpMax = 60;
    q.player.hp = q.player.hpMax = 60;
    q.combat = { cid: c.id, lines: [], round: 0 };
    const can = () =>
      R.actions(q)
        .filter((a) => a.id === 'scare')
        .map((a) => a.arg);
    ok(!can().length && !R.scare(q, w), 'nothing to try before a line about it is copied');
    R.notebook(q).n.x = { a: 'overworld', k: 1, d: 'ruin', at: 0, l: [{ t: 'beast fear ' + w, weak: c.sp, text: 'It.' }] };
    ok(!can().length, 'nothing to try before a guess is made');
    R.guessSign(q, w, no);
    ok(can().join() === no, 'a guess can be tried');
    R.scare(q, no);
    ok(c.hp === 60 && !q.script.k[w], 'a wrong guess does nothing');
    R.guessSign(q, w, w);
    const ac = c.ac,
      hp = q.player.hp;
    R.scare(q, w);
    ok(c.hp < 60 && c.ac < ac && q.player.hp === hp, 'what it fears hurts it and holds it off');
    ok(q.script.k[w], 'and the sign is certain now');
    const left = c.hp;
    R.scare(q, w);
    ok(c.hp === left, 'it works once in a fight');
  }
  // a town that keeps the old lore teaches some signs and some of the story, not all
  {
    let seen = 0;
    for (let i = 0; i < 400 && seen < 6; i++) {
      const q = R.newGame(2000 + i);
      if (!q.townCulture || !(q.townCulture.custom === 'lore' || q.townCulture.rare === 'unfallen')) continue;
      seen++;
      R.setCharacter(q, Object.assign(R.makeChar(Math.random, q), { cls: 'fighter' }));
      const before = Object.keys(q.script.k).length;
      q.godMode = true;
      R.jumpTo(q, R.places(q).find((p) => p.id.startsWith('town')).id);
      const e = Object.keys(q.sites).find((k) => q.sites[k].kind === 'elder');
      q.player.x = at(e).x;
      q.player.y = at(e).y;
      R.talkElder(q);
      const signs = Object.keys(q.script.k).length - before,
        told = Object.keys(q.civKnown).length;
      ok(
        signs >= 3 && signs <= 6 && told >= 1 && told < 5,
        'an elder who keeps the lore gives a start (' + signs + ' signs, ' + told + ' traits)',
      );
    }
    ok(seen, 'some towns keep the old lore');
  }
  // off: nothing is there, and nothing breaks
  const o = R.newGame(11, { script: true });
  ok(!R.marksIn(o, 'overworld').length && !R.scriptOn(o), 'switched off, nothing is written');
  const on = R.newGame(11);
  for (const x of [o, on]) delete x.off, delete x.script;
  ok(R.serialize(o) === R.serialize(on), 'the land is the same with it on or off');
}
const f1 = (v) => (v / N).toFixed(1);
console.log(
  `${N} worlds: ${f1(tally.all)} of ${ids.length} signs can be worked out in the lands about, ${f1(tally.home)} in the first country; ` +
    `the first useful line needs ${(tally.places / tally.counted).toFixed(1)} places within ${f1(tally.far)} squares; ${tally.claims} claims checked`,
);
if (bad) {
  console.log(bad + ' things not so');
  process.exit(1);
}
console.log('script ok');
