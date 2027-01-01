/* CONTENT: every biome, people, god, creature, item and quest part is data. Adding an entry needs no code change.
   Each file below holds one theme; this file merges them into the single CONTENT object the rules read. */
import tuning from './tuning.js';
import characters from './characters.js';
import biomes from './biomes.js';
import gods from './gods.js';
import peoples from './peoples.js';
import creatures from './creatures.js';
import items from './items.js';
import quest from './quest.js';
import years from './years.js';
import pantheon from './pantheon.js';
import artifacts from './artifacts.js';
import regionRares from './regionrares.js';
import specials from './specials.js';
import exotics from './exotics.js';
import towns from './towns.js';
import errands from './errands.js';
import weather from './weather.js';
import biomeparts from './biomeparts.js';
import floors from './floors.js';
import relics from './relics.js';
import lairs from './lairs.js';
import farfinds from './farfinds.js';
import townlife from './townlife.js';
import roster from './roster.js';
import hamlets from './hamlets.js';
import tiers from './tiers.js';
import worldSize from './worldsize.js';
import moreTowns from './moretowns.js';
import plots from './plots.js';
import crafting from './crafting.js';
import trade from './trade.js';
import worldSet from './worldset.js';
import deeps from './deeps.js';
import sky from './sky.js';
import sea from './sea.js';
import realms from './realms.js';
import kin from './kin.js';
import wayfarers from './wayfarers.js';
import townLooks from './townlooks.js';
import folk from './folk.js';
import mixing from './mixing.js';
import townplans from './townplans.js';
import looks from './looks.js';
import music from './music.js';
import things from './things.js';
import rooms from './rooms.js';
import carvings from './carvings.js';
import ties from './ties.js';
import script from './script.js';
import residents from './residents.js';
import beasts from './beasts.js';
import packs from './packs.js';
import roadlore from './roadlore.js';
import hazards from './hazards.js';
import ills from './ills.js';
import astray from './astray.js';
import plans from './plans.js';
import great from './great.js';
import foes from './foes.js';
import encounters from './encounters.js';
import callings from './callings.js';
import kinds from './kinds/index.js';
import wildlife from './wildlife.js';
import mule from './mule.js';
import home from './home.js';
import company from './company.js';
import after from './after.js';
import stay from './stay.js';
import crowds from './crowds.js';
import conditions from './conditions.js';
import customs from './customs.js';
import hidden from './hidden.js';
import halls from './halls.js';
import works from './works/index.js';
import marks from './marks.js';
import landnames from './landnames.js';
import folkDeeps from './folkdeeps.js';
import tour from './tour.js';
import sketchbook from './sketchbook.js';
import towncorners from './towncorners.js';
import picture from './picture.js';
import wander from './wander.js';

export const CONTENT = Object.assign(
  {},
  tuning,
  characters,
  biomes,
  gods,
  peoples,
  creatures,
  items,
  quest,
  years,
  pantheon,
  artifacts,
  regionRares,
  specials,
  exotics,
  towns,
  errands,
  weather,
  biomeparts,
  floors,
  relics,
  lairs,
  farfinds,
  townlife,
  roster,
  hamlets,
  tiers,
  worldSize,
  moreTowns,
  plots,
  crafting,
  trade,
  worldSet,
  deeps,
  sky,
  sea,
  realms,
  kin,
  wayfarers,
  townLooks,
  folk,

  mixing,
  townplans,
  looks,
  music,
  things,
  rooms,
  carvings,
  ties,
  script,
  residents,
  beasts,
  packs,
  roadlore,
  hazards,
  ills,
  astray,
  plans,
  great,
  foes,
  encounters,
  callings,
  kinds,
  wildlife,
  home,
  company,
  mule,
  after,
  stay,
  crowds,
  conditions,
  customs,
  hidden,
  halls,
  works,
  marks,
  landnames,
  folkDeeps,
  tour,
  sketchbook,
  towncorners,
  picture,
  wander,
);
// Rooms by use (C8.5) adds its furniture, small things and rooms to the things' own lists, so every piece sees them.
{
  const T = CONTENT.things,
    U = CONTENT.roomsByUse;
  for (const k of U.kinds) if (!T.kinds.some((e) => e.id === k.id)) T.kinds.push(k);
  Object.assign(T.sizes, U.sizes);
  for (const id in U.rooms) if (!T.rooms[id]) T.rooms[id] = U.rooms[id];
}
