# Far Beacon: how the code is put together

A first-person survival-exploration roguelike that runs in a browser. This file is the map of the code:
read it before changing anything large.

## The one rule that matters most

**The rules never touch the screen, and the view never decides anything.**

- `src/rules/` is the game: plain data in, plain data out. It runs in Node with no browser, which is
  what lets the tests play thousands of games in seconds.
- `src/view/` draws the state and turns taps and keys into calls on `Rules`. If you find yourself
  writing an `if` about game outcomes in the view, it belongs in the rules.
- `src/content/` is data. Most new things (a biome, an item, a creature form, a trait) are a new
  entry here and no code.

## Layout

```
src/
  content/      data only, one theme per file; index.js merges them into CONTENT
  rules/        the game logic, as ES modules
    core.js       constants, lookups, named random streams, events, the clock
    stats.js      the modifier stack: every number goes through stat()
    systems.js    things that happen as time passes (thirst, cold, weather...)
    worldgen.js   newGame(seed): builds a world
    areas.js      the overworld, the town and each dungeon level as separate maps, and moving between them
    interiors.js  generators for the town and the levels of the locked place
    map.js        questions about the map: where you are, what you can see
    actions.js    everything the player does outside a fight
    combat.js     creatures and turn-based fights
    beasts.js     creatures with days of their own, and the signs they leave
    encounters.js meetings: what a creature is about to do, and your answers
    callings.js   what each class can do in a meeting that is not a blow
    packs.js      packs that split up, and warnings that follow you
    great.js      great beasts and human foes: what they want, their flaw, ends that are not killings
    perils.js     what the troubles of the journey share: one at a time, and what the climate is
    moments.js    a trouble with buttons that is not a creature: from bad to worse, a stage at a time
    hazards.js    thin ice, soft ground, loose rock, floods and grass fires
    astray.js     fog, and losing your way
    ills.js       illness and injury, and what ends them
    plans.js      a thief who follows you, somebody who needs you now
    roadlore.js   what the road teaches about water and cold
    home.js       a place on the land made your own: where, its steps, its shelf, its light, coming back to it
    homeparts.js  what is added to it (store, well, garden, workbench, tower, shrine), moving, and graves
    company.js    somebody from a town who comes with you for some days
    companions.js what they think of you; hurt, lost, owing you something, living at your home
    mule.js       the mule, what it pulls, and the beast in your stable
    book.js       what is remembered of a world, and the last page made of it
    after.js      living on when the great trouble is over: the quiet aims, the stone by the gate
    callers.js    who comes to your door, the troubles a house has, neighbours, the bowl by the water
    living.js     what each town lacks and would pay for
    wildlife.js   the game of the land: herds, birds, scroungers, boars, and the impossible ones
    quest.js      the rolled quest, the town, the locked place
    character.js  rolling characters, setting out, the next traveller
    civ.js        the lost people's traits
    items.js / equipment.js / progress.js
    save.js       saving, loading and save migrations
    index.js      the public Rules object; the view and tests use only this
  view/         Three.js scene, HUD, panels and input
  shell.html    the page; the build inlines the bundle into it
  main.js       browser entry point
tests/          see "Checking your work"
tools/build.js  builds dist/index.html (one self-contained page) and build/rules.cjs (for tests)
tools/check.js  runs every test
tools/same.py   is the picture still the same? photographs two built pages and compares them
```

## How the pieces talk (the Lego rules)

1. **Systems never call each other.** They read shared state and announce events with `emit()`;
   anyone interested listens with `on()`.
2. **Things are built from parts.** An item is a base plus affixes plus an optional people's mark.
3. **Every number passes through one modifier stack** (`stat()` in stats.js). Gear, affixes, race,
   class, abilities, terrain, weather, gods and shelter are all *sources* in `SOURCES`. A new
   feature that changes numbers should be a new source, not a special case.
4. **A piece being tried out can be switched off** (`s.off[id]`), and the game still runs without it. Once it is merged
   into the main game for good, its switch and its "off" code are removed.
5. **Tuning happens live**: the Tinker panel edits `s.tun` while you play.
6. **Build a general brick only when its second use arrives.**

## Areas

The overworld, the town and each level (of the locked place, a dungeon, a sky place or a place in the water: see below) are separate maps on the same 36 x 36 grid. The map the
player is in sits at the top of the state (`s.terrain`, `s.sites`, `s.depots`, `s.creatures`, `s.seen`...), so most
rules never need to know where they are. Every other area is parked in `s.areas[id].map` until the player goes back.
`enterArea` and `leaveArea` in areas.js do the swapping; an interior's map is generated the first time it is entered.

- `s.area` names where the player is; `areaRec(s)` gives its record (`kind`, `indoor`, `dark`, `level`, `from`).
- Quest places live on the overworld. Use `worldMap(s)` and `worldPos(s)` for them, never `s.sites`, which is
  whatever area the player is in.
- The view shows the same grid at two scales: 28 m tiles outdoors, 4 m tiles inside (`setGeometry` in view/ctx.js).
- New kinds of interior: add a generator to `GENERATORS` in interiors.js and an entry point in quest.js or actions.js.

## The world

The outdoors is a grid of regions (`s.world`: `cols`, `rows`, `home`, and a `sketch` with each region's biome and
danger). The size is stored per world and rolled from the seed (the `worldsize` piece, from 2 x 3 to 7 x 7); nothing
may assume 3 x 3. Each region is an area of kind `region`, parked like
any other; the home region keeps the id `overworld`, the rest are `r<cx>_<cy>`, built by `GENERATORS.region` the
first time the player arrives.

- The world wraps in both directions. `move()` in actions.js is the only place a border is crossed
  (`switchRegion`), which is where seamless borders will be added later.
- Landforms come from `worldNoise` (world.js), which repeats at the world's size, so land lines up across borders.
- `crossings(seed, world, cx, cy)` (world.js) says where rivers and roads cross each of a region's four edges. Both
  neighbours get the same answer, and nothing else may put a river or road on a region's outermost tiles.
- Mountain and hill thresholds are measured over the whole world, and biome fractions blend within 6 tiles of a border.
- The eight regions around the player's are built ahead (`ensureAround`), unvisited, so the view can draw them. The
  view (terrain.js) cuts one square of land from the nine regions: the player's at full detail plus a 22-tile margin
  at half detail. Rocks, trees and ground noise are placed from world position, so they do not move at a border.
- The town is built at world creation (`ensureTown`) and stands on the 5 x 5 outdoor tiles around its site, which
  are impassable outdoors (`inTownBlock`). `move()` north from `townDoor(s)` enters it at `TOWN_GATE`; `move()` south
  off the map from the gateway leaves it. The view draws the town's own grid in place and only shifts its origin
  (`FR`, `applyFrame`) when the player goes through the gate; nothing is rebuilt.
- Since commission 2 (the `plot` piece) the quest places are spread over the regions around home: `s.town.area`,
  `s.goal.area`, `s.quest.keyArea` / `beastArea`, and the locked place's site lives in its region's map. Use
  `findSite(s, kind)` (returns `area`), `townArea(s)`, `keyRuin(s)`, `beastOf(s)` and `mark(s, x, y, area)`; never
  assume the home region. `localPos(s, area, x, y)` gives a place in the frame of the region the player is in, and
  `homePos` in home coordinates, for directions.
- Several towns: `s.town` is the story's (area `'town'`), others are in `s.towns` (`id` = area id, `area` = region).
  Use `curTown(s)` in anything that happens in a town, `allTowns(s)`, `townById`, `townInRegion`, and `withTown(s, t,
  fn)` to run one-town code for another town. `addTown(s, cx, cy, r)` (moretowns.js) makes one.
- Plots (`plots.js`, content in `content/plots.js`): `s.plots`, each a list of steps over roles placed at creation. One is
  `main` (the great trouble: finishing it wins, `s.over.ending`). The relic's story is the plot of kind `relic`, run by
  quest.js as before; `PLOT_HOOKS` in quest.js lets plots.js take over the story town's talk and the goal line.
  `plotGoal(s, p)` says where a plot wants you next (the bot uses it). A new plot is a content entry using the role
  and step kinds listed at the top of content/plots.js.
- `s.camp` is `{ area, i }`; use `campHere(s)`. `s.biome` is the biome of the region the player is in.
- `inOverworld(s)` means "outdoors, in any region".

## Below, above, under the water and beyond (commission 4)

Every place you walk into is an area; commission 4 added four kinds of level and a second kind of world.

- **Levels** are areas of kind `deep` (dungeons, `deeps.js`, ids `d<n>.<level>`), `sky` (places in the sky, `sky.js`,
  `s<n>.<level>`), `sea` (places on and under the water, `sea.js`, `w_<region>_<n>.<level>`), and the old `vault`
  (the locked place, `vault<level>`). Each is built the first time it is reached, by its `GENERATORS[kind]`, from its
  own stream. `R.isLevel(s)` / `R.levelLook(s)` (from `LOOKS`) are all the view needs: it draws any level from its look
  (stone, floor, glow, background, `void` for an island in the air, `water` for a floating town). A piece's levels
  take the stair actions through `LEVELS[kind]` (goDown) and say how they are entered through `ENTRANCES`.
- **Ground values**: `WALL` 6 and `FLOOR` 7 inside, `VOID` 8 (open air round a sky place: nothing walks or is drawn
  there), `DEEP` 9 (deep water outdoors, drawn as water: crossed only with `s.player.swims` or aloft). `passable`
  stays cheap: it reads `s.player.swims`, which the sea piece keeps up to date on every action.
- **Other worlds** (`realms.js`): `s.realms` holds each world beyond a door ({ id, seed, world, name }); while the
  traveller is there, its sketch and seed stand in `s.world` and `s.seed` (`setRealm`, `withRealm`, `enterRealm` in
  areas.js) and its regions are named `<realm>:r<cx>_<cy>`, so every region rule works there unchanged. `realmOf(s,
  area)` says which world an area is in. A goal in another world is reached through its door (`OBJECTIVES`).
- **Held things and routes** (`route.js`): `hold(s, areaId, thing)` promises a site, item or creature to a map not yet
  built; it is put there when the map is built (`'mapBuilt'` from areas.js) and announced (`'heldPlaced'`). `route(s,
  goal)` gives the next place to stand and the action to take there to reach any goal from anywhere; the goal line,
  the bot and the tests all use it. A plot's place can be `where` the land, a dungeon's bottom, a sky place's top, a
  place under the water, or a region beyond a door.
- **Memory** (`grids.js`, `coolDown` in areas.js): maps away from the traveller keep their grids packed, as saves do;
  `mapOf`, `buildArea` and `ensureRegion` unpack a map for whoever asks. Read far maps through them, never
  `s.areas[id].map` directly.
- **Testing tools** (`godmode.js`, `worldset.js`): god mode (`s.godMode`, and `s.cheated` once used) and the jump
  list, which every piece fills through `PLACES`; world settings are plain options, `newGame(seed, off, set)`, kept
  in `s.gen` where they differ from `content/worldset.js`, and read with `genOf(s)` (the playtest takes `SET=`).

## Things and rooms (commission 7)

- **Things** (`rules/things.js`, content `content/things.js`, drawn by `view/things.js`): ordinary objects in rooms,
  ruins, caves and levels. Never stored: `thingsIn(s, area)` makes an area's things from the seed whenever asked (the
  same every time, cached), `s.taken[area]` lists the ids of those taken (an id is the tile and its place in that
  tile's list), and `thingsLeft` is what the view draws. Each kind of area has a maker in `THING_MAKERS` (levels by
  their theme or kind, regions round their ruins and caves, houses from the interiors piece); `furnish(s, spec, room,
  o)` places a room's furniture along its walls and in its middle and sets small things on their tops or the floor.
  A thing taken is an item of base `th_<kind>` with `item.thing` (kind, grade, age, people's mark, secret); its name
  and worth come through `ITEM_NAMES` / `ITEM_VALUES` (hooks.js). `TAKE_CHECKS` may stop a taking (theft),
  `THING_FINISH` may change a thing as it is made (secret value). The view merges a place's things into two meshes
  (furniture, small things), kept per place and what is left; small things fold away with distance in the shader.
- **Interiors** (`rules/houses.js`, drawn by `view/rooms.js`): `buildingsOf(s, town)` finds a town's buildings, their
  kinds and doors; walking into a door (`MOVES` in hooks.js, first thing in `move()`) enters an area of kind `house`, a
  grid three tiles to a town tile laid over the town (`layoutOf`: rooms, inner walls, furniture that blocks, things,
  all from the seed; nothing stored, and the area is deleted on leaving unless something was put down in it). The view
  shifts the frame's origin to the house's grid (`applyFrame`, `houseOrigin`), as it does at the town's gate, and
  draws the room within the building's walls, which have a doorway (`open` in buildings.js). `doorAt` tells the view a
  door is walkable. Rooms near the player are drawn too, to be seen through their doors. Indoors only the town of
  the land is drawn (`indoorView` in scene.js).
- **Theft** (`rules/theft.js`): the old rule, always seen: only for places that are not houses since commission 11.
- **Secret value** (`rules/secrets.js`): rolled in `THING_FINISH`, revealed by appraisal through `ITEM_NAMES` /
  `ITEM_VALUES`.

## Commission 8: hamlets, ground, roads, fields, rooms by use

- **Steads** (`rules/steads.js`, imported last): once a world is made, each hamlet the regions rolled becomes a small
  town (`townAt` in moretowns.js, with `size: 'hamlet'`); a region built later has its hamlet made a town as it is
  built; old saves convert as they load (`AFTER_LOAD`). A town record may carry `hamlet`, `talk`, `told`.
- **Rooms by use** (`rules/rooms.js`, data `content/rooms.js`, merged into `C.things` in content/index.js):
  `furnishByUse` furnishes houses (`furnish` still does ruins and levels): `far` and `rows` placement, seats round
  tables, `groups` (what goes with a piece), `near` (where a small thing belongs), abandoned houses. A dwelling's rooms
  come from `plans` by wealth. The view draws furniture in `view/furniture.js` and small things in `view/trinkets.js`.
- **The ground** (`view/grounds.js`): eight kinds in two textures; `kindsOf` gives each point of the land its weights
  (`surf`, `surf2` attributes) and `macroAt` its macro noise on Low and Medium (`mac`); High reads the macro per pixel.
- **Roads** (`view/roads.js`): `roadLines` turns the road tiles into smoothed lines; `roadsGroup` lays the ribbons
  (street, old, track) and the instanced edges and lists the `bridges`, which scene.js builds (`view/bridges.js`); `T.roadNear`
  tells grass, trees and fields where the way is, and `T.deck(x, z)` how high a bridge stands, for whoever is on it.
- **Fields** (`view/fields.js`): fields round towns in sight, built with the land; `T.inField` keeps trees, rocks and
  grass off them. A crop is an entry in `PLANTS`, a wall or hedge one in `BOUND`; both are drawn through `makeLODs`.

## Themes: Super Feline Mode (commission 9)

A theme dresses a world as something else without touching a rule. It is content (`content/feline.js`, in
`C.themes`): a dictionary of renamings (whole texts, phrases, words), name styles, flourishes, a sound bank, a rare
chance. The rules only say which theme a world wears and turn text into it; the view applies it everywhere.

- **Which theme**: `themeOf(s)` (rules/theme.js). `s.theme` is the player's choice ('feline', or 'none' to refuse);
  with none, a theme with a `rare` chance rolls from the seed on its own stream (`theme:<id>`), unless `s.off[<id>roll]`.
  Nothing is stored for a rolled world, so no save changes. `setTheme(s, id)` chooses.
- **Words**: `themed(text, id)` (pure, cached; tested in Node by tests/theme.test.js). The view never calls it itself:
  `view/theme.js` watches the page (a MutationObserver on text, and the placeholder, title and aria-label attributes,
  and the page's title) and turns every text as it appears, keeping the original beside it, so switching off puts every
  word back. `syncTheme()` runs after every `render()`; when the theme changes it turns or restores the page, sets
  `TH.id` (`view/themeflag.js`), marks `body.theme-feline` (CSS in shell.html) and calls `onThemeChange` listeners
  (ui.js rebuilds the scene and shows the splash, `view/catsplash.js`). Text that must not be turned sits under an
  element with `data-notheme`. New text needs nothing: it is turned because it is shown.
- **Models**: the view's model makers read `feline()` (themeflag.js) and use the catted kit: `view/catkit.js` (cat
  heads, tails), `view/catfoes.js` (the feline foes and the town's cats, on the same joints as actors.js) and `view/catworld.js` (the beacon, the camp, ruins,
  roofs, cat trees, the sun). The theme is in `cachedModel`'s key (scene.js) and in actors' and trees' model keys.
- **Sound**: sound.js asks `bank()` (the theme's `sounds`): each instrument of the score becomes a voice in
  `view/catsound.js` (meow, mrrow, trill, purr), the foes' calls and events (nap, fight, click) become cat sounds.
- **Andrew's songs**: `view/catsongs.js` plays audio files from `cat-songs/` beside the page (list in
  `cat-songs/index.json`), fetched only when the player turns the soundtrack on; `tools/catsongs.js <dir>` copies
  `assets/cat-songs/` there, and `tools/site.sh` does it for every published copy. The score falls silent under them.
- **A cat's own voice**: `lines` (content/felinevoice.js) rewrite whole lines before any word is turned (a pattern and
  its rewrite; the groups are turned by themselves); `quips` are the inner monologue, picked by `view/catpov.js` on
  events and shown in a bubble. `cased` words change only with their capital.
- **Being a cat** (`view/catpov.js`, `catFrame` every frame from run.js): the overlay (ears, the paw, the nap's z's,
  the bubble; page elements over the scene, never taking a tap), the paw-print trail (one instanced mesh that moves with
  the frame through actors.js's `SHIFTS`), and the zoomies (view speed only). Cats asleep on furniture are added where
  things.js builds a room (`catOn`, the curled cat in catfoes.js).
- **Another theme** is another entry in `themes` with the same fields; models and sounds for it would read `TH.id`.

## The lost people's script, and people at home (commission 11)

- **The script** (`rules/script.js`, content `content/script.js`, shapes `rules/glyphs.js`, drawn by `view/script.js`):
  `lexicon(s)` gives this world's 36 signs, `marksIn(s, area)` the marks cut in a region. Both are worked out from the
  seed and from the places that are there; only what the player has done is kept, in `s.script` (it belongs to the world,
  so the next traveller has it). Every line that says something is made from a real place or a real trait, never the
  other way round, so none can be false. `tests/script.test.js` solves worlds by evidence alone and checks every claim.
- **What else is written** (`rules/carvings.js`, content `content/carvings.js`): `MARKERS[kind]` in script.js lets a piece add
  marks to a kind of area (a country, or a level of any place) and `KEEPERS[kind]` says what must be worked out once and
  kept, so that a line does not change when a beast dies. A mark with a `door` is a sealed door: `sealHere`, `trySeal`,
  `takeShaft`; opened ones are in `s.script.o`. `weakOf(s, species)` is what a species fears; `scare` uses it in a fight,
  offered only for lines the traveller has copied. `LORE` (hooks.js) is what an elder who keeps the old lore says.
- **Where the two meet** (`rules/ties.js`, content `content/ties.js`): `tiesIn(s, town)` makes a town's few out of who lives
  there and what is really cut round it, from a stream of its own; `USE[kind]` is what happens when you talk of it, through
  `TALK_MORE`. Kept: `s.ties[id]`, a few flags each. `MORE_LINES` (script.js) adds a line to a stone that already stands,
  worked out when it is looked at, because a town is made after the marks of its country.
- **What flies about** (`view/motes.js`): breath, steam, dust, sparks, drops, rings, specks in the sun: one instanced mesh, a ring of places. `send(kind, x, y, z, vx, vy, vz, { life, size, c })` puts one in the air;
  `steams(mesh, y)` makes a thing steam while it is in the scene. `view/underfoot.js` says what is walked on, for this and for the sound of a step: a new people adds its paving and its floor to `PAVED`.
- **An animal's coat and mien** (`view/actors.js`): `COAT` says fur, feather or scale for each kind of model. A part added to a model with `bend: { pivot, w: () => -1 }` is an ear; `ears` and `lift` in a stance (beasts.js) move ears and tail.
- **The ground of a town** (`rules/townplan.js`, `rules/ground.js`, content `townPlans.ground`, drawn by `view/folk/common.js`): a town's map always fills the same block of land, but the town takes up only as much of it as its size asks
  for. `rec.ground` is half its width in tiles and `groundOf(rec)` gives its first and last tile; everything that used to mean the edge of the map (the wall, the paving, the lamps) asks that. Outside it lies the common, with
  things to walk round (`commonOf`, through `STANDS`) and a herd (`herdOf` in crowds.js). A town without a `ground` (older worlds) fills its map.
- **How they live** (`rules/customs.js`, content `content/customs.js`, drawn by `view/folk/customs.js`): nothing about a feast is kept but what you did there. `feastDay(s, t, day)` and `burialNow(s, area)` are rolled from the
  town and the day, and put their people into the square through `CROWDS`, like a market. The section `custom` of the actions (`customInfo`, `customUse`) is everything one can do: contest, table, procession, music, standing at a grave.
  The dancers follow the tune: `sound.js` tells `folk/beat.js` when each bar begins.
- **Crowds** (`rules/crowds.js`, content `content/crowds.js`, drawn by `view/crowd.js`): strangers who are not kept anywhere. `crowdIn(s, area)` gives where they stand, sit and sell, from
  the seed and the day; a kind of gathering is a function in `CROWDS` (market, inn). `animalsIn(s, town)` does the same for hens, cats, dogs and goats. The view draws all strangers as a few instanced bodies whose colours and
  movements are made in the shader (`crowd()` in `view/actors.js`); what they do is one of `DOES` in `view/crowd.js`. A resident who meets a crowd steps round it (`STANDERS` in `view/life.js`).
- **People at home** (`rules/residents.js`, content `content/residents.js`, drawn by `view/residents.js`): `peopleOf(s,
  town)` is who lives there, `whereIs(s, person, time)` where they are and in what pose. Both are functions of the seed
  and the time: nothing runs while you are away. `peopleIn(s, area)` is what the view draws. `doorNow` and `knock` are
  opening hours. Kept: `s.folk[town][person]` (what has passed between you) and `s.name[town]` (what the town thinks of
  you). They are not obstacles and hold up no quest: the inn never shuts, the elder and the healer get up.
- **Theft** (`rules/crime.js`): `eyesOn(s)` says who could see you take something now, and the button shows it. Seen, the
  `'caught'` event carries `options`, answered with `answerCaught`. `s.name[town]` is what a town thinks of you: a source
  of modifiers on its prices, half of a bad one known next door (`nameIn`), fading by itself, cleared by `amends` at the
  elder's. `item.thing.from` is the house a stolen thing came from; `SELL_CHECKS` lets a merchant refuse it. `TALK_MORE`
  (residents.js) is how other pieces add things to ask of people.
- **Poses**: `track(..., { pose })` in `view/actors.js`; `POSES` lists them. Sitting is done in the shader (`aPose`), lying
  down by turning the whole figure. **How high** a bed, a pillow, a seat or a table is comes from its model, not from a number: `topOf(geo)`
  in `view/heights.js` is a height map of any model, and `view/rest.js` lays a person on it, lifts the head onto the pillow, and lets a blanket
  fall over them. Small things settle on what is really under them (`settle` in things.js), and a sleeping animal lies on its belly
  (`rest` in beasts.js). `tests/rest.test.js` lays every people on every bed; `python3 tools/sinking.py` goes into houses and measures
  everybody there. A new bed, seat, people or thing to wear needs nothing more, but what one would not wear in bed goes in `IN_BED_NO` (people.js).
- `LAST_ACTIONS` (hooks.js): `(s, list) => list`, a last look at the buttons when all are gathered, to take some away.

## Living creatures, and meetings with them (commission 12)

Three pieces. **A kind is one file in `content/kinds/`** (its fields are listed in `index.js` there):
its days and senses, its moods and reasons in its own words, what it does in a meeting, how the common answers fare against
it, its own answers, and how it ends. Great beasts, guardians and a trouble's foes still wait where they were put and are
fought in the old way (`kindOf`).

**Creatures** (`content/beasts.js`, `rules/beasts.js`)
- *Nothing runs while you are away.* `whereBeast(s, area, c, t)` works out where a creature is at any time from the seed, the
  clock and what you have done to it: its habit gives a day's stops (den, water, hunt), and it walks the shortest way
  between them. `placeBeasts` puts those near you there after each thing you do.
- *Signs cannot be false.* A print is asked for, not stored: `signsAt(s, x, y)` looks at where each creature has been in the
  last day and a half (`tracksOf`), how long that ground keeps a print (`holds`), and when a storm last washed it (`s.wild.rain`).
- *When it notices you* (`senses`: sight, hearing, and scent on the wind), its mood comes from its reason that day (`whyOf`).
  From then on where it goes is written down in `c.ep`, so the same function still answers for its past.
- What you have learned of a kind is in `s.wild.know`, by the species' name; prints you have read are in `s.wild.marks`.

**Meetings** (`content/encounters.js`, `rules/encounters.js`)
- A meeting is `s.combat` with `enc` set, so everything that asks whether there is a fight still gets its answer. `combat.js`
  asks each of `MEETINGS` (hooks.js) whether it takes a fight on; none does, and it is the old fight.
- **The one rule:** the creature shows what it is about to do (`act`). If your answer works, that does not happen. A blow
  lands or not, and it does it all the same.
- `chanceOf` gives one chance, used both for the words on the button and for the throw. `meetActions` sorts the answers by
  chance and worth: the first four are shown, the rest have `more`.
- To add an answer, an act, a mood or a wound: an entry in the content. `answersTo(form)` is the common list with a kind's
  changes and its own answers put in.
- **Each class's own answers** are in `content/callings.js` and come in through the `ANSWERS` hook (hooks.js), as they
  differ for the kind of creature (`kinds`, the same fields as a kind's `answers`; `differ` puts the two together). One may
  stand in place of a fight move (`takes`) or of a common answer (`instead`). If it is at least an even chance, one of
  them is always among the four large buttons. To add one: an entry there, its line in `says`, and its cat's version in
  `content/felinecallings.js`.
- **What a creature does next can be changed by a piece**, through the `SHOWS` hook: more acts, another list to choose from,
  what an act or an answer leads to, more to know when the chances are worked out. `rules/packs.js` is the first: a pack is
  one foe (one set of hit points, one will) with `band` bodies more than the one in front, and `behind` of them round your back.
- The parts of a `SHOWS` entry are listed in hooks.js. The larger ones: `takes` (it wants the meeting with this foe), `form` (what sort
  of thing it is, where that is not its body: `formFor`), `why`, `begin` / `begun`, `list`, `flags`, `fare`, `soft` (how much less an answer
  moves it), `comes` (another outcome) and `end` (its own words and worth).
- *Going up to one that means no harm* is a meeting too, with `calm` set: another list of answers, and what must not happen
  is that it runs.

**The great ones and human foes** (`content/great.js`, `content/foes.js`, `rules/great.js`)
- `sortOf(s, c)` says which: `great` (a beast with a key, a lair, a trouble or a vault), `leader` and `post` (people of a trouble, marked
  `people` in content/plots.js), `plain` (whatever lives below ground), or null (it lives wild).
- `natureOf(s, name, person)` gives what it wants and its flaw, from the seed and the name alone, so the towns can tell of one that has not
  been made yet. What you know is in `s.wild.know[name]` (`want`, `flaw`, `fear`, and `guess`: what you read that it fears).
- **There is always an end that is not a killing.** An end in `seals` emits `quit`, and whoever listens to `killed` for the sake of a story
  must listen to `quit` too (plots.js, deeps.js do). `spoils` (combat.js) leaves the key either way.
- How far you have got with one is kept on it (`grit`, `gritAt`, `granted`), and mends a little each day.
- `s.truce` { plot, until }: those of that trouble take you for one of theirs (`oneOf`, which is in plots.js because great.js must be
  loaded after whatever makes the lands).
- People are drawn as people (`foeActor`, scene.js), but in Super Feline Mode, where they are the dogs from next door.

**The game of the land** (`content/wildlife.js`, `rules/wildlife.js`)
- Herds, birds, scroungers, boars and the impossible beasts are kept in their region's record, `s.areas[id].game`, made by
  `TAMELY.populate` the first time you are near (so old saves get them). They are **not** in `s.creatures`, and their species
  is spelled out in `c.sp` and not in `s.species`, so nothing that picks a creature for a task or a story picks a deer.
  Whatever wants everything alive asks `living(s)` or `livingIn(s, id)`; `spOf`, `formOf` and `foe` know both sorts.
- A hunter's hunting may be a herd's grazing, and the birds' feeding a hunter's hunting (`stopOfAnother`). A creature that
  is killed is kept a few days in the record's `past`, so that no other's prints change with it.
- `TAMELY` (beasts.js) is the list of what beasts.js asks of wildlife.js: who lives here, what the harmless do about you.
- **To add a kind:** its file in `content/kinds/` with `game: 1`, `body` and `names`; how many in `content/wildlife.js`; a
  model in `view/wildmodels.js` and, for Super Feline Mode, `view/catwild.js` with its words in `content/felinegame.js`.
- **For companions and carts later:** an animal that goes with you is `c.friend` on its record, moved by `TAMELY.friend`. It
  stays in its own land; one that crosses borders, carries or fights starts there.

**The troubles of the journey** (`rules/perils.js` and the six files beside it; content in the files of the same names)
- **These modules are imported last, at the end of `rules/index.js`, and by nothing that is loaded before them.** An early file that
  imports one of them changes the order in which the generators are made, and with it every world. Early files reach them through
  the lists in `hooks.js`: `MOMENTS` (its buttons take the place of all others), `SIGHTS` (what fog hides), `SHELTERS`, `SKY_WORDS`.
- **A moment** is `s.moment` { id, n, d, lines }: `n` is the stage, `d` what whoever began it wants to know at its end. While there
  is one, nothing else can be done, as in a fight, and never both (`startCombat` and `startMoment` refuse). `answerMoment(s, id)` is the
  only way on. What it is comes from `C.hazards.moments` or `C.plans.moments`; `ENDS[id]` says what follows when it is over.
  **To add one:** an entry in a content file (its form is at the top of `content/hazards.js`), a `startMoment`, and a sign beforehand.
- **Where bad ground is follows from the seed and the clock** (`hazardAt(s, area, i, t)`), and is not stored: only what you have seen of it is
  (`s.haz.seen`). So a sign cannot be wrong, and old worlds have it too.
- **Being lost** is `s.way.lost` { dx, dy, map }: how far the map is out, and what you had seen before. Whatever tells the player where
  something is must ask `believed(s)` or `lostNow(s)` first.
- **Ills** stand in `player.wounds` with an `ill`, so all that reads or heals wounds knows them. `expose(s, kind, mins)` is how they come on.
- **One plan at a time** in `s.plan`; `planMark(s)` is where it wants you.
- `s.lore` is what has been learned, kept by the world and not the traveller, as the notebook is.

**A home** (commission 13; `rules/home.js`, `rules/homeparts.js`, `content/home.js`, `view/homestead.js`, `view/homeyard.js`)
- `s.homes` is a list: the first is where you live, the others are places you have lived in. Ask `homeOf(s)` (the first), `homeHere(s)`
  (any of yours you stand in) and `livesIn(s, h)`. A place left keeps everything and still shelters, but has no fire, lamp or news. Its record holds the area and tile, the
  steps that are built (`parts`), what has been laid by for the next (`laid`) and the shelf, whose items are whole items. **Nothing here is
  ever taken away by the rules**: not by death, time or weather. `item.got` is [region, day], where a thing was first picked up.
- A step is an entry in `C.home.steps`: what it wants (each need has one or more ways to meet it) and what it gives. What it *does* is
  a source, a hook or a listener in `home.js` that asks `has(h, 'bed')`.
- After the bed come the additions, `C.home.more`, in any order, by the same machinery (`openTo` lists what a place has room for).
  `homeparts.js` hangs itself on lists in `home.js`: `PAGES` (a window by name), `MORE` (lines and buttons on the first page), `USES` (what a
  button does), `BUILT` and `COMING` (just built, just come in). **To add one:** an entry in `more`, what it does in `homeparts.js`, its
  model in `homeyard.js`, its words in `content/felinehome.js`.
- `BENCHES` (hooks.js) says whether there is a workbench here; a recipe with `bench: true` is only shown where there is.
- What lies in the ground of a tile (`underAt`) is asked of the seed and never stored; the land hints at it before you settle.
- **Nothing is earned by staying:** the garden counts the days you were away, the tower looks once for each time you come back, the shrine
  mends once a journey. A test spends a week indoors and looks for a gain.
- It is a fire and a shelter through two lists in hooks.js, `HEARTHS` and `SHELTERS`. Ask `atFire(s)` or `inShelter(s)`, not whether there is a camp.
- `GUIDES` (hooks.js) is asked at every step before you can go astray, and puts you right if you have: a lit window, somebody who knows the way.
- What went on while you were away is chosen in `comeIn` when you come back, from `C.home.away`; nothing is simulated.
- The rules know only the tile. `homesAt(S)` says where on it each house stands, clear of what the place already has; `inWall` is what
  one walks into. The far light is a sprite of its own, since the house itself is only drawn from the next region.

**Company** (`rules/company.js`, `content/company.js`, `view/company.js`)
- `s.company` holds one person, or none: a resident of a town (`town`, `id`), who is away from there while they walk with you
  (`ABSENT` in hooks.js). **They have no position in the rules**, so they cannot be lost or stuck. `mateHere(s)` is null where they do not
  go (below ground, other worlds, the air), and `mateOf(s)` is whoever it is, wherever.
- Where they are seen to walk is worked out each frame in the view and saved nowhere: ahead and to one side, or along your own steps where a wall is in the way.
- A calling is an entry in `C.company.callings`; what it sees to is one function in `SKILL`.
- What they think, being hurt, lost and found, owing you, and living at your home are in `rules/companions.js`, which hangs itself on the lists
  `company.js` exports (`ON_WAY`, `TALKS`, `TALK_USES`, `OFFERS`, `ON_PART`). A person is always in exactly one place: their town, `s.company`, a home's
  `folk`, or `s.lost` (`ABSENT` keeps them out of the town). `tests/company.test.js` counts.

**The mule** (`rules/mule.js`, `content/mule.js`, `view/following.js`)
- It is still the item `mule` in the pack; `s.mule` is who it is (name, when it drank). What it pulls is an item too (`rides` in the content add their own bases and recipes).
- A tame beast may live in the stable of a home (`h.pet`) and comes out with you for a day (`s.pet`).
- `view/following.js` keeps your last steps and puts the mule, the cart and the pet so many metres back along them, so they are never where you could not have been.
  It also draws who lives at a home, by the hour, and the stones of those who died.

**Reasons to stay** (commission 13; `rules/book.js`, `after.js`, `callers.js`, `living.js`, `content/stay.js`, `content/after.js`, `view/neighbours.js`, `view/page.js`)
- These modules come **last** in `rules/index.js` and hang themselves on the lists of the others, as `homeparts.js` does.
- `callers.js` runs once, as you come in at the door (`COMING`), from the seed and how often you have come home; nothing goes on while you are away. A
  caller is an entry in `C.stay.callers`: tests in `needs`, `options` with a `cost`, what each `does` (a word in `effect`), and who comes `later`. Who is there is `s.caller`, who will come `s.due`, a
  trouble of the house `s.woe`. **To add one:** an entry, and its words in `content/felinestay.js`. No trouble may take away anything built.
- What a town lacks (`wantOf`) is asked of the seed and the land, never stored; the town keeps only how often you have brought it (`t.asks`).
- `s.book` is filled by listeners with what nothing else remembers. `lastPage(s)` reads that and the world and changes nothing. A piece adds a line with `PAGE_LINES`.
- After a win, `s.over` stands until the player goes: `stayOn(s)` turns it into `s.after` and play goes on. The aims are counted from the world each time (`COUNT` in
  `after.js`) and take the goal line through `PLOT_HOOKS.objective` and `goal`, unless a trouble is followed.
- The cottages stand where `nearSpots` finds dry ground clear of roads and sites, always the same. Pages of finished worlds are kept in the browser (`farbeacon.pages`), eight at most.

The view asks `meetView(s)` for the panel, and `view/beasts.js` turns mood and act into a stance (how low, which way it
leans, whether it shakes), the colour of the eyes, and the prints on the ground (one instanced mesh, none on Fallback).

## The peoples (commission 14)

Who builds a town, and how it looks. Nothing is stored but `town.race` (and `town.odd`, `met`, `metDay`): `folkAt(s, town)` in `src/rules/folk.js` works the rest out from the seed and
the race, so it can be asked of any save.

- `src/content/folk.js`: cultures (lands, names, words, the impossible towns), palettes, which pairs mix.
- `src/rules/folk.js`: which cultures a world has, which race has which, `mixOf`; settling a new town (`SETTLERS` hook). The first town is settled by the land the quest will move it to
  (`firstTownRegion` in `plot.js`).
- `src/view/folk/frame.js`: a building is the **bones** of one culture calling the **skin** of a culture (maybe another) for every surface. Bones never draw a wall themselves; a skin answers every
  name in `SKIN`. That is why two cultures mix without a line written for the pair.
- `src/view/folk/colour.js`: palette and land to colours (a palette may have `lands`: other colours in each). `fixes.js`: what a land asks of any house. `lands.js`: what it does to the streets and yards.
  `commons.js`: the well, the arch over a gate, and what the land lays on them and against the wall.
  `oddparts.js`: what an impossible town can be made of (`PARTS`); its story in the content lists the parts, `odd.js` puts them in the streets, and whoever builds the thing itself asks `oddHas(folk, id)` (`oddlook.js`); `skate.js`: the gardeners on the ice.
- `cats.js`: Super Feline Mode's ears (`crown`) and roof cats (`perch`); the bones say where, and it does nothing otherwise.
- `furniture.js`: their furniture, `OWN[skin][kind](T, F)` with the tools of `view/furniture.js`, on y = 0 and facing z; `RUG` and `LAMP`. `ownOf` in `inside.js` says whose a house's is, `things.js` asks for it, and a kind they do
  not have falls back to the plain model. How a room is arranged beyond its walls is `rules/cosy.js`. **Things in a house stand on `BOARDS`** (`view/rooms.js`), 9 cm over the house's own frame.
- `inside.js`: rooms, for `view/rooms.js`: `INSIDE[skin]` gives walls, floor, windows, doorways; `dyeOf` the colour of the cloth in them. `wear.js`: clothes, hats, hair.
- One people's files: `<id>.js` (bones and skin of the houses), `<id>-town.js` (the streets, the square, the things standing about, the wall and gate), `wear-<id>.js` (clothes and hair; the
  first two are in `wear.js`). Shared shapes: `cut.js`, `gable.js`, `flight.js` (stairs), `glyph.js` (the twenty day signs), `stick.js`, `street.js`. What moves or changes with the day is made apart from
  the town, which is built once: `feast.js` (the house whose day it is), `beat.js` (the pulse of the lamps).
- **Kits and their cost** (`kits` in `buildings.js`): `K.plain`, `wood`, `stone` and `chrome` are drawn again for the outline and the shadow. Paint given `{ edge: 0, ink: 0 }` goes to a flat layer
  that is not; below High neither do slender pieces. `Q.plainFolk` (Low) sets `B.lite`: shapes and bands without the small things; `Q.lite` (Fallback) is stricter. Paving goes in from the top
  layer down. `python3 tools/townbench.py` measures each people's town against the same town with their look off. `python3 tools/fighting.py` finds faces that
  share a plane and would flicker (a town's kits keep their parts a hair apart, `hair` in kit.js).
  Finished models share their equal corners (`share` in weld.js), so they have an index: give them no more changes, or merge from the kit's own.
  Built places are kept by weight (`cachedModel` and `thin` in scene.js).
- A room you can walk into is the building's plain rectangle with its door where the rules put it: bones may do as they like above `H0` (3.3 m) and nothing outside the rectangle below it.
- `python3 tools/look.py folk:<peoples>:<lands>:<palettes>:<views>` draws a grid of any of them; `a*b` is a mix.

- Surfaces painted by a shader, so that a whole roof or bubble is one plain shape (commission 15): `folk/bubble.js` (glass with a garden behind it: kits `bubble` and `panes`), `folk/broken.js` (broken tile, soft
  stone full of holes, boards over one another: kits `tiles`, `comb`, `patch`). Each fades into its mean colour where its pieces would be smaller than a point of the screen: keep it so, or it crawls.
- The finders build with what the other peoples of the world left: `folkAt(...).near` lists them, and `from(B, i)` in `finders.js` is a building as one of those would make it.

- **Towns of two peoples** (commission 15; the words and the numbers are in `content/mixing.js`). `rules/meeting.js` says which towns and how they met: `folkAt(s, t).how` (`marriage`, `conquest`, `trade`, `ruins`),
  `.two` (the second people: id, name, palette), `.seen`. A marriage comes of a hybrid race; the others are written in the town as it is founded (`t.how`, `t.other`).
  `view/folk/meeting.js` builds them from the parts the peoples have already and names none of them: `twos` says whose a house is (outside, its rooms and whoever lives there), `buildMet` makes a building,
  `shared` says which people makes the paving, the wall, the lamps and the things in the street. `view/folk/both.js` has the one new thing of each marriage, by pair: **a new people needs one with every other**,
  there and in `things` (a test checks). To see one: `python3 tools/look.py 'folk:burghers*domes=ruins:hot:earth:hall,street,plaza'`; the new things: `python3 tools/gallery.py 'both-domes*curves-hot-earth~1'`.

- **The plan of a town** (commission 15): `rules/townplan.js` gives a town of a new world (`world.plans`) its lots in place of the cross that `townlife.js` lays out (`TOWN_PLANS` hook), by how its
  builders lean (`content/townplans.js`), and writes the plan in the area record (`rec.plan`), where `houses.js` reads which way doors face (`doorScore`). The two main streets, three tiles wide, are open in every plan:
  the paving in `view/folk/*-town.js`, the road and the gates count on them. A new plan is an entry in `PLANS` that calls `G.take(x, y, w, h)` for each house it would like; `take` refuses what does not fit.

### How to add a culture, step by step

Copy the nearest one and change it a piece at a time: the game runs after every step, because a culture without its shapes gives way to the old look. Give yourself one sentence first: *what do
you see from a mile away?* If that needs an "and", think again.

1. **The words** (`src/content/morefolk.js`, a new entry; it joins `cultures` in `folk.js`; the comment at the top says what each field is). `id`; `ours` (the game never shows it to a player, apart from the new world screen); `home`, `stretch`
   and `no`, which between them name each of the six lands once; `odd`, an impossible town for every land in `no` (or, for a people who can live anywhere, for the one where they would be strangest),
   each with what is `seen` and at least two lines that find nothing odd in it; `names`; `seen`, `known`, `manner`, `greet`, `does`, `arrive`, `talk`; and `habit`, their one obsession: hours, who does it, and how the
   traveller joins in. The gain from joining is the same for every people. Run `node tests/pieces.test.js`: it says what is missing.
2. **The bones** (`src/view/folk/<id>.js`, `bones.house(B)` and `bones.great(B)`; both return how high they reach). The ground storey is always `B.mass({ y: 0, w: B.w, h: B.H0, d: B.d, ground: true })`; above `B.H0` do as you like.
   Ask `B.skin` for every surface and never name a stuff or a colour here: that is what lets another people wear these bones. Three kinds of house or more, chosen with `B.r`. Say where a cat
   would sit and where the ears go (`perch`, `crown`).
3. **The skin** (same file, `skin`): answer every name in `SKIN` (`frame.js`). Colours come from `B.C` (the palette) and `B.L` (the land), never written out, or the palettes stop working. `motif` is
   their sign: it goes on sails, streamers and stones.
4. **The street** (`src/view/folk/<id>-town.js`, `town`): `paving`, `square`, `things`, `wall`, `gate`; and in `commons.js` a `WELL` and an `ARCH`; and how they lay out a town in `src/content/townplans.js`. Keep clear of doors and of the middle of the streets: `T.free(x, y)` knows.
5. **The clothes** (`src/view/folk/wear-<id>.js`): `dress` rolls who wears what, `on` builds it; hats and hair of their own go in `HATS_OF` and `HAIR_OF` in `wear.js`. Men, women, old, young, and the keepers of
   doors. Cats wear them too: what goes on the head goes through `warped(perched, ...)`.
6. **The rooms** (`src/view/folk/inside.js` and `inside-more.js`, an entry in `INSIDE`): walls, floor, windows, doorways. Their furniture goes in `folk/furniture.js`; what is left out is the plain one.
7. **The impossible town** (`odd` in the content: `parts`, `seen`, `says`; the parts are in `src/view/folk/oddparts.js`, and a new one is only needed if none there will do): what they did about it. *Whoever adds a culture adds its impossible lands*; a test checks.
8. **The habit** needs a pose in `POSES` (`actors.js`) if it is a new one, named in the habit's `pose`.
9. **How they live** (`src/content/customs.js`, an entry in `of`; the comment at its top says what each field is): three dishes (`DISH`), a tune (`folk:<id>` in `music.js`, on a voice nobody else has), a way of dancing (`STEPS` in
   `crowd.js`), two feasts with a contest (`CONTEST`) and something to carry (`FLOAT`), and how they bury their dead (`GRAVE`); those shapes are in `src/view/folk/customs.js`. Their children with other peoples follow by themselves. `node tests/feasts.test.js` says
   what is missing.
10. **Which worlds have it**: give it a `since` one higher than the last, and let the sketcher in `rules/folk.js` write that number into new worlds (`world.folk`). A world keeps the roll
   it was made with, so nobody's towns change hands in an old save (`tests/fixtures/three-peoples.json` checks).
11. **Sign it in**: `FOLK` in `frame.js`, `WEAR` in `wear.js`, and, if its children with another people are to be mixed, a pair in `mixes`. In Super Feline Mode their `talk` is said by cats: `src/content/felinefolk.js`.
11. **Look at it**, small first: `python3 tools/look.py 'folk:<id>,burghers:cold,hot:earth,neon:far,hall,street,person' medium out.jpg`. If you cannot tell people, land and palette apart at the size of a stamp, change the shape and
    not the detail. Then the other palettes, `<id>*burghers` and `burghers*<id>`, `FELINE=1`, the four ways of meeting (`<id>*burghers=conquest`, `=trade`, `=ruins`), the views `room`, `elder` and `inn`, a `!` after a land for the impossible town, and `low` and `fallback`.
12. **Their great building, to walk in** (commission 17): an entry in `src/content/halls.js`, one letter a tile, floor by floor; its top comment is the whole language (stairs a b c, broad stairs ^, floors a step higher, holes, a roof, `glass`, `under`). The bones' `great` outside and the
    room inside (`src/view/folk/halls/<id>.js`) are both made from that plan, so they agree. One sentence first: *what does one see on lifting one's head?* Give people something to do on every floor (`tasks`). `node tests/storeys.test.js` walks all of it; `python3 tests/climb.py` does so in the browser, and
    says where one would look into a wall. Look: `tools/look.py`, views `great,nave,vault,above,roof`.
13. **Four kinds of building of their own** (`src/content/works/<id>.js`, drawn in `src/view/folk/works/<id>.js` with the parts in `kit.js`): the same language. Ask what only *they* would build. View `windmill!11` stands before one at eleven o'clock, `windmill@0;4;5;0;0;11` stands in it.
14. **Their country** (`src/content/marks.js`, `src/view/folk/marks/<id>.js`): five marks, an old house grown over, and one wonder that can be told from half a mile. `tools/marks.py`. And **what is under their towns** (`src/content/folkdeeps.js`, `src/view/folkdeeps.js`): `tools/deeps.py`.
15. **Between their houses** (`src/content/towncorners.js`: which kinds of town they like, and what is written on their walls; `OF` in `src/view/folk/corners.js`: a bench, a statue, a fountain). `tools/corners.py`. What is left out is made as the burghers make it.
16. **Their pages**: the sketchbook and the Grand Tour take them up by themselves. Give the great building its `outside` name in `src/content/sketchbook.js`, and look at the pages with `tools/sketches.py`.
17. **Weigh it**: `python3 tools/townbench.py`. On Low it should cost what the others do. Then `node tools/almanac.js` and `node tools/check.js`.

- **Palettes** (`content/folk.js`, `content/palettes.js`, commission 16): each a rule. One that has `kinds` is written with its kind, `dye~red`; `R.paletteOf(id)` (`rules/palettes.js`) is the whole of it, so never look one up in the
  list. A rule that is more than a choice from lists (`deep`, `apart`, `fresh`) is a function in `view/folk/colour.js`. A new one needs `since`: the next roll of peoples.

### Floors, and other ways up (commission 17)

A floor is a **sheet**: a map over the very grid of the ground floor, and an area of its own whose id is the building's with `@1`, `@2`, `@-1` after it. Tile (5, 7) of one lies straight above tile (5, 7) of another, so nothing moves when one climbs but the height. There is one rule for walking, in a hall, on a
stair, a ramp or a sunken floor (`stepTo` in `rules/storeys.js`): from one tile one may step to the next, on whatever sheet, if both are at the same height where they meet. So there is no button for stairs, and nobody can fall: an edge that does not meet is an edge one does not cross. Townsfolk, companions and
animals walk by the same rule, and `floorAt(L, x, y)` gives the height of any point.

- `rules/storeys.js` turns a plan into sheets; `rules/works.js` says which buildings a town has; `rules/houses.js` asks both. Nothing of it is in a save but which buildings a town was founded with.
- `view/folk/halls/` draws them. The floor one is on, the ones one sees from it, and, from a roof (`sky`, `out`), the town and the land, which are drawn from above by `view/land/` as they are from a hill. A part called `deep` (`halls/room.js`) goes under the ground.
- **What a coming people can lean on**: a sheet need not be over solid ground, so floors in mid air, bridges between them and rooms *down* from the door (`first: -3`) are plans like any other. Things that turn cost one matrix each (`userData.turn`, `halls/turning.js`, `folk/marks/index.js`): a skyline of sails is affordable.
- **What it cannot yet do**: the ground of a *town* is one flat sheet (journal, C17.9), and a town stands where it stands. A house one can enter is an area found by its town's id and its door, never by where the town lies, so a town that walks needs only its place in the region to come from the day, and `move()` and the map to ask for it.

### Kinds of town, marks, the Tour, the sketchbook (commission 17)

| File | What it does |
| --- | --- |
| `rules/towncorners.js` | a kind of town (harbour, river, court, garden, wall, landing ground) keeps ground free before the first house is set; benches and what they look at are worked out afterwards, never stored, and refused where they would cut anything off |
| `rules/marks.js` | what a people leaves on its land, worked out from the seed; the one wonder of each |
| `rules/folkdeeps.js` | what they have under their towns, as layouts of ordinary deeps |
| `rules/wander.js` | the choice of wandering: `s.wander`; whatever harms, hurries or runs out asks `wandering(s)` (`rules/core.js`) |
| `rules/tour.js` | the Grand Tour: a world planned from the content before any land is made |
| `rules/sketchbook.js`, `view/sketchbook.js` | which pages one has, and a page drawn afresh from the models |
| `view/picture.js` | a picture to keep, and Quiet; `V.pose` holds the hour and sky of the picture, never the state |

Tools for looking at it all: `tools/insides.py` (insides and outsides without names, with a key, for a judge who has never seen the game), `tools/naming2.py` (the same for furniture, conditions and moods), `tools/mixes.py` (goes into every great and special building of all 36 peoples and mixtures and says what will not open),
`tools/shimmer.py` (level surfaces that share a height and would flicker), `tools/sketches.py` (pages of the sketchbook), `tools/corners.py` and `tools/marks.py`. `DAYS=20 node tests/storeys.test.js folk` follows those who live in the great buildings for twenty days.

`LATE` in `hooks.js` is where a module that is loaded early can ask something of a later one. **The order of the imports in `rules/index.js` is the order in which worlds are made**: importing a late module from an early one changes every new world, silently.

### How to add a condition

A condition is what has happened to a people. It must work on every culture and on every marriage of two, so it is made of what they all have: walls, roofs, doors, a square. Say in one sentence *what do
you see from the gate?* and *what can they not settle by themselves?*

1. **The words** (an entry in `list` in `src/content/conditions.js`; the comment at its top says what each field is): what is `seen`; one line `by` each culture, which only they would say; four that anybody may
   `say`; a `rumour`; and the `deed`, with two `ways` out of it that are equally good. A way may take hours and materials, or send the traveller to another town with something to carry and perhaps back.
   The rules (`rules/conditions.js`) do the rest: which towns, the talk with the elder, what is carried, the reward, the note in the journal, what they say afterwards.
2. **The look** (`src/view/folk/<id>.js`, entered in `COND` in `folk/conditions.js`, whose top comment lists the hooks): `bend` their colours, `building` round what their own people would build, `town` for the
   streets, `centre` for the thing in the square, in three states: before, and after each of the ways. Take colours from `B.C` and `B.L`, and shared shapes from `folk/bits.js`. The ground storey stays as it was.
3. **Run** `node tests/conditions.test.js`: it walks both ways of it on nine peoples and follows the townsfolk round the thing in the square. Then `node tools/almanac.js`, and look at it on three peoples at least
   (Menu, new world, *What has befallen them*).

Things to know: `conditionOf(s, t)` gives `{ c, way, done, seen }` and `folkAt(s, t)` has `.condition`, `.after`, `.befell`. **`STANDS`** (`rules/stands.js`) is anything solid in a square that is not a house: nobody walks through it, you
neither. **`EMPTIES`** (`hooks.js`) is a rule for houses that nobody lives in. A town with a story already (impossible, or of two peoples who met) has no condition, nor do the people who never fell.

**What a town hides** works much the same way: `content/hidden.js` (it gives them away), `rules/hidden.js` (`t.secret`, `t.hid`, `hidesOf(s, t)`), `HIDE` in `view/folk/hidden.js` for the thing in the square, `tests/hidden.test.js`.
A new one needs a clue in the square, the street, the inn and the hall, three that are said, a guess, an answer, and two ways to settle it. Every clue must be true, and none may be the kind of thing any town might show.
(`rules/secrets.js` is something else and older: old things that are worth more than they look.)

## The look (commission 6)

The art direction is in `ART.md`. What a place looks like is content (`content/looks.js`): layers of palette and style
for the climate, the world's turn of it, rare looks, other worlds, the year, troubles, rare countries, the weather and
the hour. `view/look.js` resolves them with plain numbers (no Three.js, tested in Node); `view/mood.js` puts the result
in `NOW.look` each frame, which light.js, sky.js, run.js (fog) and post.js (the grade) read; null means "do as
commission 5 did" (indoors).

| Module | What it does |
| --- | --- |
| `look.js` | resolves the look's layers into numbers (pure, tested in tests/pieces.test.js) |
| `mood.js` | the look for this frame (`NOW.look`), blended across borders |
| `cel.js` | the light everything is drawn with (commission 10; opaque surfaces write in alpha whether they shine, `celShine`, which is all the glow in `post.js` is taken from): `celMat(options, features)` gives steps of light with shadows in the same steps, a rim, drawn highlights, inner lines and drawn surfaces; `patch(mat, key, fn)` adds to a material's shader (never set `onBeforeCompile`); fog in steps; `CEL_LITE` is Fallback's cheaper version |
| `outline.js` | thin tinted contours by the inverted hull (`addOutline`), with an actor's joints or a tree's sway; a part's `ink` scales its contour |
| `edges.js` | how far each point of a model is from its corners, which cel.js draws the inner lines from |
| `weld.js` | finds the points of a model that stand in the same place; a fast table used by `edges.js` and `outline.js` |
| `shape.js` | shapes for the kit beyond boxes and cones: lofts, sculpted balls, tubes, soft corners |
| `skyline.js` | rings of far hills beyond the drawn land (Low, Medium) |
| `farland.js` | on High instead: the real land out to 5 km, from `R.landform` (worldgen.js), which reads the lie of the land anywhere without making its region; with woods, towns and their lights |
| `shadows.js` | the sun's shadows: one box round the traveller, or on High three (`Q.cascades`) from near and fine to far and coarse, each redrawn as often as it needs; hills cast through hidden back faces |
| `casters.js` | on High, who throws the shade: trees and stones as simple shapes of their own, sorted by which box of shadow their shade can fall in, on layers the eye does not see |
| `parts.js` | models as wide as the land cut into squares (`inParts`, `bySquare`), so that only the squares in view are drawn: roads, water, falls, kerbs |
| `ahead.js` | what is built while one plays is sent to the graphics chip a little each frame before it is shown; a builder that yields `NEXT` goes on in the next frame. Rooms and their things are made the same way (`houseG`, `thingsG`, and `openRoom` in `scene.js`); `whole` runs such a builder to its end |
| `air.js` | High: small pictures made from the depth of the finished one (shade where things meet, beams, mist, the eye growing used to the light), laid over it in post.js |
| `lamps.js` | High: the nearest lamps and fires light what is round them, the nearest of all with shadows |
| `clouds.js` | Medium, High: the shadows of clouds, one picture from above that every cel material reads |
| `post.js` | the finish: the glow, the look's grade and wash; on High the air, and in a quiet moment (`setQuiet`: standing still a while, or face to face) a soft far ground |
| `gallery.js` | every model alone, for `tools/gallery.py` and the naming test |

A new land (`buildStatic` in `scene.js`) is on screen as soon as the ground and what stands within 130 m of the player are built;
the further places follow over the next frames, nearest first (`farPlacesG`, `buildLate`). Tools that need everything at
once call `__g.buildStatic()`, which waits for them. Crossing a border builds the whole land a little each frame, as before.
A model with `userData.seen` is not drawn beyond that many metres (`seenOnly`).

`tools/look.py` photographs the look into `docs/look/` (before and after); `tools/sheet.py` makes a contact sheet;
`tools/gallery.py` photographs models alone.

## The look (commission 5)

The view is painted in one style (a storybook of about 2005: see the top of JOURNAL.md's commission 5) and built from
a few shared bricks. A new piece of the look may have a switch while it is being tried out, a setting of the device rather
than of the run (`LOOK_SWITCHES` and `lookOn(id)` in quality.js, listed in Menu, Settings); it goes when the piece is
merged. What a level of quality draws is decided by `Q` alone.

Three.js comes from npm (`devDependencies`) and is bundled into the page: a module that draws starts with
`import * as THREE from 'three';`. The build shrinks the code (`node tools/build.js --plain` leaves it readable, for debugging).
Colours are the game's own numbers from start to end: `engine.js` turns off Three's conversions, so `0xd0a060` in a model
is that colour on the screen under full light. `cel.js` rewrites pieces of Three's own shaders (`THREE.ShaderChunk`), so **after
moving to another version of Three.js**, compare before and after: `python3 tools/same.py old.html new.html medium`.

| Module | What it does |
| --- | --- |
| `engine.js` | the renderer: the WebGL 2 context, and colours left as they are; loaded before anything else that draws |
| `benchmark.js` | Menu, Settings, Run the benchmark: fixed scenes, then a report to copy (`V.bench` stands while it runs, and nothing is saved) |
| `light.js` | the sun, the sky's light and the moon, by the hour |
| `land/` | the new land (commission 15): `form.js` its shape, `lay.js` what lies where (wood, damp, worn, dry or burnt: `countryAt`), `soil.js` the ground, `turf.js` grass and flowers (`tread` lays it flat), `trees.js`, `farther.js` (the trees of hot, dry, burnt and cold countries) and `woods.js` trees and how they stand together (`WOODS` by chief tree, `ELSEWHERE` for the same wood in a harder climate, `OUTSIDE` for what stands alone), `small.js` the small things of each climate (cactuses, slag, ice), `stones.js`, `waters.js`, `weather.js` what weather does to it, `now.js` the numbers the shaders share |
| `grounds.js` | the ground's eight kinds, the macro noise, crisp edges and flowers (C8.3) |
| `roads.js` | roads as their own ribbons with made edges (C8.4) |
| `bridges.js` | bridges: planks on trestles, or stone arches (C10.8) |
| `fields.js` | fields round the towns: ridges, crops in rows, walls, hedges or fences, gates (C8.7, C10.8) |
| `catfoes.js` | Super Feline Mode's foes and cats (C9, C10.8) |
| `furniture.js` | all furniture, poor and rich versions, broken ones, and the skins things are made of (wood, stone, cloth, plain, fire) |
| `trinkets.js` | all small things: cups, books, tools, food, bones |
| `houseparts.js`, `props.js` | what buildings.js and landmarks are made from: doors, windows, chimneys, roofs; carts, barrels, stalls, tents |
| `people.js` | people and what they wear (`dressOf`) |
| `creatures.js` | every creature's body |
| `paint.js` | every texture, made in code: drawn surfaces (stone, brick, wood, grain, thatch, tiles, cloth, plaster) as distance fields that cel.js cuts crisp at any size |
| `kit.js` | the modelling kit: a model is parts (box, cone, ball...) with colours and places, merged into one geometry (one draw call; instanced, a whole forest is one); parts can hang from joints; `swaying` bends tops in the wind |
| `plants.js` | a shape for each woodland, near and far versions, sorted as the player walks and turns: by distance, and by whether they are in view (`updateLOD`, `lookFrom`; `python3 tools/unseen.py` proves that nothing is missed). Leaves part before the eye only on the trees within its reach, which are drawn apart (`beside`): a material that can `discard` is dear on a phone, so keep it off whatever fills the screen |
| `buildings.js` | towns and hamlets from their climate, trade and custom (data: `content/townlooks.js`); windows and lamps glow at night (`setNight`) |
| `levels.js` | levels: walls, floors, edges, sky and clouds below, and what each kind of place is dressed with (`DRESS`) |
| `levelparts.js` | what levels are dressed with: wall panels, arches, pillars, stairs, lamps, tombs, carts, weed, coral |
| `pools.js` | the pools of light lamps throw: one small picture of a level from above, which `cel.js` reads |
| `ruins.js` | ruins from the lost people's five traits: whole buildings made of sheets of stones, then aged |
| `landmarks.js` | what stands alone in the land: the beacon, shrine, caves, the locked place, wells, doors, camps, places in the water and the sky seen from the land |
| `weather.js` | what falls in a storm, as small cards moved by the shader, and the splashes of rain (`FALL`: each kind) |
| `rocks.js` | rocks and spires in three details, and the scatter of small things near the traveller (`LANDS`: what each climate has) |
| `masonry.js` | what ruins and landmarks are built with: a wall as a sheet of stones, round stones, crags, small things gathered into one mesh |
| `land/strange.js`, `wonders.js`, `farwonders.js` | what stands only in a strange country or another world: `HERE` says which trait has what, `WONDERS` has the models; `python3 tools/strange.py` photographs them (C15.6) |
| `land/country.js` | which country a biome is drawn as: its climate, or one of the three written by hand (salt, moor, taiga); `rowOf` finds its row in a table of the look (C15.8) |
| `land/streams.js` | running water: which way each river goes, its falls and pools, the stones in it and the white water round them (C15.7) |
| `land/oddplaces.js` | what the new land adds to places in the sky and under the sea: `MORE` says which place has what more, the rest is grass, drifting isles and shoals (C15.6) |
| `heights.js`, `rest.js` | how high any model's upper side is, and people lying and sitting on it without sinking (C15.5) |
| `actors.js` | makes people and creatures move, their joints worked in the vertex shader; they walk from where they were drawn (never jump), wander, rise in, fall when killed; `shiftActors` when the frame moves |
| `fx.js` | fires, drawn columns of smoke and light (`pillar`), pools of water and blob shadows |
| `water.js` | rivers, lakes and the sea: a surface over beds carved by terrain.js (`T.water`, `waterAt`), rippling and mirroring the sky in its shader |
| `sound.js` | the voices (harpsichord, lute, organ, pipe, bells, pads, drums) and the sounds of the world, Web Audio only, started by the first tap |
| `score.js` | the composer (C7.2): Baroque dances and slow airs from a theme per place (content/music.js), bar by bar, as notes; event pieces; pure, tested in Node |

Rules for the look: generate, never ship files (textures, models and sounds are all code); anything costly reads `Q`
and is lighter or absent on Low; models of places are kept between builds (`cachedModel` in scene.js), so their key
must hold everything they are made from; measure with `python3 tools/bench.py low medium high places` before and
after. To add a building style, a creature's look or a tree shape, see "Adding things".

## When something goes wrong

`src/view/oops.js` is the safety net: the frame loop asks for its next frame before anything else, and walking,
building, drawing, actions and panels each run through `guard()`, so an error never freezes the page or leaves it
black. It is shown in a note with a button to copy it, and Menu then offers `R.rescue` (back to the well). Errors
the player sends on are worth a test in `tests/explore.js` or `tests/c4.test.js`.

## The phone budget

The game must run on a phone. `src/view/quality.js` holds the graphics presets (Low / Medium / High, and a hidden
Fallback below them; since commission 6 Low is what was High) and the device's settings (`farbeacon.settings` in
browser storage, not in the run). `perf.js` watches the frames: when
60 a second are not held the resolution gives way first, in three steps, and comes back when there is room; only when that is
not enough does it step the quality down a level (`autoQuality`), and ui.js says so in a note with a way back. Anything visual that costs reads `Q` (the preset in
use) rather than a constant: `terrain.js` takes the drawn margin and the ground's fineness from it (`setDetail`), the
scene takes tree and rock density, the renderer its pixel ratio. `src/view/perf.js` is the on-screen meter. Measure a
change with `python3 tools/bench.py fallback low medium high` before and after, and photograph it with
`python3 tools/look.py` (pictures in `docs/look/`). Whatever is put out in `buildDynamic` is put out again at every tile walked, and a town's tiles are under 4 m: keep its models, never make them there. Saves write map grids as run-length text
(`packGrid` in save.js).

## Plugging a piece in

A self-contained piece (the year, for example) lives in its own module and plugs itself in without editing shared
lines: it pushes a stat source onto `SOURCES` (stats.js), a system onto `SYSTEMS`, lines for the Journal onto `NOTES`
and, while it is being tried out, a Tinker switch onto `SWITCHES` (hooks.js), and listens for `'worldBorn'`, emitted at the end of `newGame`. Its
content goes in its own file in `src/content/` and gets a section in `tools/almanac.js`. `newGame(seed, off)` takes
switches that apply while the world is made, so a piece can be compared against the game without it
(`NO=<switch> node tests/playtest.js 150`). When the piece is merged for good the switch is removed with every check
of it, and `liveOff` (hooks.js) turns it back on in saves that had it off; only `felineroll` stays. New state fields are optional where possible, so old saves need no migration.

More hooks, added by later pieces on the commission/1 branch:

| Hook | Where | What it lets a piece do |
| --- | --- | --- |
| `emit(s, 'did', { id, site })` | rules/index.js | react to any player action (vows, errands, being told things) |
| `godMakers` | core.js | supply the world's god (rolled gods) |
| `stormMakers`, `stormOf(s)` | core.js | supply the storm now blowing (odd weather) |
| `SKETCHERS` | hooks.js | change what regions are before any land is built (generated biomes) |
| `LOADERS` | hooks.js | rebuild what is derived from the seed when a save loads |
| wrapping `GENERATORS.region` / `.vault` | the piece's module | add to a region or a level as it is built (artifacts, lairs, odd levels) |
| `town.*` stats | quest.js `priceOf`, `buyPrice` | change the town's prices through the stat stack (town cultures) |
| `ACTIONS` | hooks.js | add buttons for where the player stands, in or out of a fight (town people, fight moves) |
| `TALK` | hooks.js | people a piece puts in the world, shown by the one dialog `serviceInfo` / `useService` |
| `ITEM_HOOKS` | hooks.js | finish an item `genItem` has just made (tiers by distance) |
| `emit(s, 'killed', ...)` | combat.js | react to a kill (gains on a kill) |
| `PLACES` | hooks.js | places god mode can jump to |
| `COSTS` | hooks.js | change what a step costs (flying, deep water) |
| `LOOKS` | hooks.js | how a level a piece owns is drawn, and its title |
| `LEVELS`, `ENTRANCES` | hooks.js | the stair down for a kind of level; how a level is entered from its parent |
| `OBJECTIVES` | hooks.js | turn a goal into the way to it first (another world's door) |
| `emit(s, 'mapBuilt' / 'heldPlaced')` | areas.js, route.js | add to a map as it is built; learn where a held thing went |
| `AFTER_LOAD` | hooks.js | change a save once it has loaded and been upgraded (old worlds deepen) |

Each piece's checks are a block in `tests/pieces.test.js`, and its menus a section in `tools/almanac.js`.

## State

The whole game is one plain object `s` (see `newGame` in worldgen.js). It is saved as JSON, so it
must stay plain data: no functions, no class instances, no references between objects other than
ids and tile indices. Content is never copied into the state; the state stores ids and looks content
up with `byId`.

Randomness:
- **World generation** draws from *named streams* (`stream(seed, 'terrain')`, `'sites'`, `'quest'`...).
  Each part of the world has its own, so adding a step to one part does not reshuffle the others.
  New generation code should take a new stream name rather than borrow an existing one.
- **Play** draws from `srand(s)`, a stream stored in the state, so a loaded save continues exactly
  as it would have.

## Changing the save format

The state carries a version, `s.v`, equal to `VERSION` in core.js. If you change the shape of the
state in a way old saves would not survive:

1. bump `VERSION`;
2. add a migration to `MIGRATIONS` in save.js that upgrades a save from the old version;
3. run the checks. A save that cannot be upgraded is refused with a readable message rather than
   breaking the page.

Players can copy a run out of Menu and paste it into another device.

## Adding things

| To add | Do this |
| --- | --- |
| An item base or affix | an entry in content/items.js, a value in content/tuning.js |
| A thing (a cup, a loom) | an entry in `kinds` in content/things.js (a size if it is furniture), a model in `TRINKETS` in view/trinkets.js or `MODELS` in view/furniture.js, and its name in the rooms or places that hold it |
| A culture of the living peoples | "How to add a culture, step by step", above |
| A trait of the lost peoples | an entry in the right list in content/peoples.js, then make the rules read its fields in civOf() |
| A creature form | an entry in content/creatures.js, and a model in view/creatures.js |
| A way towns look | an entry (climate, trade or custom) in content/townlooks.js; a new street prop is a function in `PROPS` in view/buildings.js |
| A tree shape | a function in `SHAPES` in view/plants.js, and `tree.shape` on the woodland in content |
| A look for a level | a `kit` name on its `look` in content (view/levels.js lists them) |
| A tune for a kind of place | an entry in `places` in content/music.js (its dance, mode, key and voice); `placeKey` in view/sound.js (or a function pushed onto its `MUSIC_KEYS`) names where the traveller is |
| A biome | an entry in content/biomes.js (the content test lists every field it needs), and name prefixes in content/creatures.js |
| A god | an entry in content/gods.js |
| A new kind of modifier | use a new stat name in content, read it with stat() in the rules, and add it to the known list in tests/content.test.js |
| A system that runs over time | an entry in SYSTEMS in systems.js |
| A player action | a function in actions.js, an entry in actions() so it gets a button, and export it from index.js |

## Checking your work

```
node tools/build.js          build the page into dist/index.html
node tools/check.js --quick  build plus the fast tests (about 2 seconds)
node tools/check.js          everything, including a 40-world playtest and the browser test (about 45 seconds)
```

| Test | What it catches |
| --- | --- |
| content.test.js | broken references in data, unknown stat names, missing biome fields |
| state.test.js | non-deterministic worlds, saves that load differently, broken world invariants; warns when world generation changes for existing seeds (accept with `--update`) |
| fuzz.js | crashes and impossible values under random play, with save and reload along the way |
| quest.js | every rolled quest shape can actually be completed |
| explore.js | random play in every kind of place (reached by god mode) in worlds made to have everything, pressing every button and opening every dialog, saving and loading: catches anything the screen could trip over |
| c4.test.js | commission 4: god mode, world settings, dungeons, packed maps, the sky, the sea, other worlds, and each trouble that goes below, above, under or beyond followed by its route to the end |
| beasts.test.js | commission 12: every print is where a creature really was, none jumps, what one shows is what it does, no meeting kills from full health at a blow or leaves no way out, saves keep a meeting |
| callings.test.js | commission 12: every class has an answer of its own that is not a blow, none is as good against every kind, each costs, teaches and gives what it says |
| packs.test.js | commission 12: one goes behind only when it said so, a blow from behind comes only from one that is there, each of the four answers does what it says |
| great.test.js | commission 12: a great one's nature never changes, can be watched and traced, and given what it wants it goes and its trouble moves on; the key stays behind; one can join those who follow, for a day; an old fight in a save goes on as one |
| perils.test.js | commission 12: every stage of every moment has a way out for somebody with nothing, the odds in words are the odds, nobody whole is killed, bad ground is told of from the next tile, floods and fires come when they were said to, illness gives a sign first, a robbery can be undone |
| company.test.js | what companions think, being hurt, dying, lost and found, living at home; the mule: nobody ever in two places |
| stay.test.js | the last page has no holes and invents nothing, staying after the end, everybody who can come to the door, troubles of the house, what towns lack |
| home.test.js, homeparts.test.js | homes and company: made, lived in, moved, left to an heir, saved and loaded, never lost, never in the way |
| settler.js | a bot that wants a home: `SETTLE=1 node tests/playtest.js 150` says where it settled, what it built and how it went |
| journey.js | what the playtest's bot does about all that; `HEEDLESS=1` ignores every sign, to show what paying attention is worth |
| greats.js | thousands of meetings with great beasts, leaders, followers and things below ground, by a bot that hits, one that thinks and one that has asked about. `--check` fails if thinking or knowing does not pay, or one answer is best |
| wildlife.test.js | commission 12: herds, birds and the rest are kept apart from the old creatures, old saves find them, hunters follow herds and birds hunters, a death changes nobody's past, a friend keeps by you |
| meets.js | thousands of meetings: a bot that always strikes against one that reads the creature (`--classes`: every class in turn, and how its own answers do; `NO=callings`: without them). `--check` fails if thinking does not pay, if one answer is best for everything, or if the odds in words are not the odds |
| playtest.js | a bot plays honestly and reports win rate and causes of death; a balance thermometer, not a pass or fail |
| watch.test.js | commission 14: slow frames cost sharpness first, a level last, and nothing flickers between two |
| benchmark.py | the benchmark in the game, hurried: every scene, the report, and nothing of the run touched |
| smoke.py | the built page in a real browser: create, walk, panels, town, a fight, four troubles of the road, reload, with no page errors |

## Where this is going

Planned next, in order, so changes now should not paint us into a corner:

1. **Areas.** Done in v0.8: see "Areas" above.
2. **Regions.** Started in v0.9: see "The world" above. Borders agree since v0.10, and can be seen across since v0.11. Still to do: walk-in doors and stairs for the locked place, a 5 x 5 world, towns and roads beyond
   the home region, water guaranteed along routes, and borders you can see across (seamless travel).
3. **Generated biomes** with a rare-trait slot, then side quests, creatures, races and classes,
   and unique items, all as content menus.

## Versions and git

Work goes onto `main`, one commit per working step, with all checks passing. A milestone gets a version:
set `version` in package.json, build, commit, then push that commit as the branch `version/vX.Y` (and tag it
`vX.Y` locally). Version branches are never moved. CHANGELOG.md lists them. To roll back, restore an old
version's files as a new commit on `main`, so history is never rewritten.

`tools/once/` holds the scripts that split the original single-file game into modules. They are a
record, not part of the build.
