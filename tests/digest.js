/* What a world is, in a few numbers, by its plain names: the land, the towns with their houses, people and the things in the rooms, and what the
   traveller has, lives in and remembers. Two saves with the same digest are the same world. (tools/once/make-v29-fixtures.js, tests/plain.test.js) */
const sum = (v) => {
  const t = typeof v === 'string' ? v : JSON.stringify(v);
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0;
  return h;
};
module.exports = (R, s) => {
  const land = {};
  for (const id of Object.keys(s.areas).sort()) {
    const m = id === s.area ? s : R.mapOf(s, id);
    if (m && m.terrain) land[id] = sum([Array.from(m.terrain), Array.from(m.elev || []), m.sites]);
  }
  const towns = R.allTowns(s).map((t) => {
    const id = t.id || 'town',
      made = s.areas[id] && (s.areas[id].map || s.area === id),
      b = made ? R.buildingsOf(s, id) : [];
    return [
      id,
      t.name,
      t.size || '',
      R.folkAt(s, t).id,
      b.length,
      sum(b.map((q) => [q.id, q.kind, q.door])),
      made ? sum(R.peopleOf(s, id).map((p) => [p.name, p.role, p.home])) : 0,
      made ? sum(b.slice(0, 6).map((q) => R.houseLayout(s, id, q).things.map((t2) => [t2.id, t2.k, t2.x, t2.y]))) : 0,
    ];
  });
  return {
    land: sum(land),
    regions: Object.keys(land).length,
    towns,
    species: sum(s.species.map((q) => [q.name, q.form])),
    pack: s.player.items.map((it) => R.itemName(it)),
    who: [s.player.name, s.player.race, s.player.cls, s.player.x, s.player.y, s.area, s.time],
    homes: sum(s.homes || []),
    shelf: (s.homes || []).map((h) => h.shelf),
    log: sum(s.log.map((l) => l.msg)),
  };
};
