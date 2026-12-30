/* What one walks on (commission 16), for the sound of a step (sound.js) and for what it throws up (motes.js):
   'grass' | 'snow' | 'sand' | 'stone' | 'water' | 'wood' | 'moss' | 'tile' | 'plates' (metal, or something like it). */
import { R, V } from './ctx.js';
import { lookOn } from './quality.js';

// how each people paves its streets, and what is on its floors at home
const PAVED = {
  burghers: ['stone', 'wood'],
  daykeepers: ['stone', 'stone'],
  afronauts: ['plates', 'plates'],
  domes: ['moss', 'wood'],
  curves: ['tile', 'tile'],
  finders: ['wood', 'wood'],
};
const LAND = { cold: 'snow', hot: 'sand', ashen: 'sand', steppe: 'sand' };
// S: the game; look: how the level one is in looks, if one is in one; x, y: the tile (yours, if left out)
function underfoot(S, look, x, y) {
  const rec = R.areaRec(S),
    px = x === undefined ? S.player.x : x,
    py = y === undefined ? S.player.y : y,
    ter = S.terrain[py * R.W + px],
    own = lookOn('motes') && !(S.off && S.off.folk);
  if (rec.kind === 'house' && own) {
    const t = R.townById(S, rec.town || (rec.id || '').split(':')[0]);
    return (t && (PAVED[R.folkAt(S, t).parts.skin] || PAVED.burghers)[1]) || 'wood';
  }
  if (look) return look.kit === 'planks' ? 'wood' : look.void && !look.kit ? 'grass' : 'stone';
  if (rec.kind === 'town') {
    if (!own) return 'stone';
    const G = R.groundOf(rec);
    if (px >= G.lo && px <= G.hi && py >= G.lo && py <= G.hi)
      return (PAVED[R.folkAt(S, R.curTown(S)).parts.skin] || PAVED.burghers)[0];
  } else if (ter === 4 || ter === R.DEEP) return 'water';
  const b = R.biomeOf(S),
    climate = (b.parts && b.parts.climate) || { salt: 'hot', taiga: 'cold', moor: 'wet' }[b.id] || 'temperate';
  return LAND[climate] || (ter === 2 ? 'stone' : 'grass');
}
export { underfoot };
