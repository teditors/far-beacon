// The sketchbook (commission 17, rules/sketchbook.js): it fills by walking about, a page for each thing and never two; it is small in the save, is there
// after a reload, and passes to the next traveller; and every page there can be has a name, a line and a place.
const { Rules: R } = require('./lib');
const need = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
let pages = 0,
  bytes = 0;
const kinds = {};
for (let seed = 1; seed <= 6; seed++) {
  const s = R.newGame(seed, {}, { tour: 1, wander: 1 });
  s.godMode = true;
  let n = seed;
  const r = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
  const amble = (steps) => {
    let d = DIRS[0];
    for (let i = 0; i < steps; i++) {
      if (r() < 0.12) d = DIRS[Math.floor(r() * 4)];
      const x = s.player.x;
      const y = s.player.y;
      R.move(s, d[0], d[1]);
      if (s.moment) s.moment = null;
      if (s.player.x === x && s.player.y === y) d = DIRS[Math.floor(r() * 4)];
    }
  };
  for (const t of s.world.tour) R.jumpTo(s, 'town:' + t), amble(260);
  for (const d of s.deeps.filter((q) => q.quiet).slice(0, 4)) R.jumpTo(s, 'deep:' + d.id + ':1'), amble(6);
  for (const t of s.world.tour.slice(0, 5)) {
    R.jumpTo(s, 'town:' + t);
    const rec = s.areas[s.area];
    if (!rec) continue;
    amble(500);
  }
  const all = R.bookOf(s);
  need(all.length === s.sketches.length, seed + ': a page nobody can name: ' + JSON.stringify(s.sketches.filter((e) => !R.pageOf(s, e))));
  need(new Set(s.sketches.map((e) => e[0])).size === s.sketches.length, seed + ': something drawn twice');
  need(all.length > 12, seed + ': only ' + all.length + ' pages after so long a walk');
  for (const p of all) {
    kinds[p.kind] = (kinds[p.kind] || 0) + 1;
    need(p.name && p.line && p.where && !/[{}]|undefined|null/.test(p.name + p.line + p.where), seed + ': a page badly printed: ' + JSON.stringify(p));
    need(R.townById(s, p.place) || s.areas[p.place] || s.deeps.some((d) => d.id === p.place), seed + ': a page from nowhere');
  }
  pages += all.length;
  bytes = Math.max(bytes, JSON.stringify(s.sketches).length / all.length);
  // reloaded, and handed on
  const back = R.deserialize(R.serialize(s)).state;
  need(JSON.stringify(R.bookOf(back)) === JSON.stringify(all), seed + ': the book is not the same after a reload');
  s.over = { won: false, cause: 'test' };
  need(R.nextTraveller(s, Object.assign({}, back.char, { name: 'Somebody Else' })) !== false, seed + ': nobody could follow');
  need(s.sketches.length === all.length, seed + ': the next traveller has not the book');
  need(R.bookOf(s).every((p) => p.where.includes(', by ')), seed + ': it does not say who drew it');
}
for (const k of 'bhpd') need(kinds[k], 'no page of the kind ' + k + ': ' + JSON.stringify(kinds));
// every page there can be
const s = R.newGame(3, {}, { tour: 1 }),
  t = s.world.tour[0],
  say = (what) => R.pageOf(s, [what, t, 600, 'Ada']);
let n = 0;
for (const f of R.C.folk.cultures) {
  for (const what of ['h:' + f.id, 'p:' + f.id, 'b:' + f.id + ':' + f.id]) need(say(what) && say(what).name, 'no page for ' + what), n++;
  const P = R.C.marks.peoples[f.id];
  for (const m of [...P.marks, P.ruin, P.wonder]) need(say('m:' + m.id).line, 'no page for ' + m.id), n++;
}
need(R.pageOf(s, ['b:nosuch:x', t, 0, '']) === null, 'a building that is no more should have no page');
console.log('sketchbook ok: ' + pages + ' pages in 6 worlds (' + JSON.stringify(kinds) + '), at most ' + Math.round(bytes) + ' bytes each; ' + n + ' others can be printed');
