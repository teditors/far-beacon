/* Which parts the impossible town of these people is made of (commission 15; the parts themselves are in oddparts.js). A file of its
   own, as those who build a house, mix a colour or lay a street ask it too. */
const none = {};
/* The options of part `id` if this town has it ({} if it was given none), else null. */
function oddHas(folk, id) {
  const l = folk && folk.odd && folk.odd.parts;
  if (!l) return null;
  for (const p of l) {
    if (p === id) return none;
    if (p[0] === id) return p[1];
  }
  return null;
}
export { oddHas };
