/* The palettes of the peoples (content/folk.js, content/palettes.js). What a people or a town has is written as an id, 'earth' or 'dye~red': the palette, and which
   of its kinds. paletteOf(id) is all of it as one object, whose own id is the palette's
   (and whose `key` is the whole of it, where it has kinds). */
import { C, byId, stream } from './core.js';

const all = () => C.folk.palettes;
// those of a world: the ones with a `since` belong to a later roll of peoples (world.folk)
const palettesOf = (s) => all().filter((p) => (p.since || 1) <= ((s.world && s.world.folk) || 1));
const made = {};
function paletteOf(id) {
  if (made[id]) return made[id];
  const [own, kind] = String(id).split('~'),
    p = byId(all(), own) || all()[0];
  return (made[id] = p.kinds ? Object.assign({}, p, byId(p.kinds, kind) || p.kinds[0], { id: p.id, key: id, kinds: null }) : p);
}
const kindFrom = (s, own, name) => {
  const l = byId(all(), own).kinds;
  return l ? own + '~' + l[Math.floor(stream(s.seed, name)() * l.length)].id : own;
};
const bare = (id) => String(id).split('~')[0];
// the kind a people has in this world, and that of one town of it
const forPeople = (s, id, people) => (id.includes('~') ? id : kindFrom(s, id, 'folk:kind:' + people));
const forTown = (s, id, t) =>
  byId(all(), bare(id)).per !== 'town' || String((s.gen || {}).palette).includes('~') // (or one kind of it was asked for)
    ? id
    : kindFrom(s, bare(id), 'folk:kind:town:' + (t.id || 'town'));

export { bare, forPeople, forTown, paletteOf, palettesOf };
