# The fourteenth commission: peoples you can tell apart, in a world worth looking at

This branch, `commission/14`, is Andrew's fourteenth commission, and the **first of about three** on two big things at
once:

- **Living cultures**, each with its own buildings, clothes, things and colours, that can later be mixed with one
  another.
- **A complete graphical upgrade.** The game runs "smooth as butter" on High on Andrew's Pixel 11 XL, and he wants it
  pushed much further: "make High really impressive" and "make everything bigger". He plays Red Dead Redemption's
  phone version on it, and that is the class of picture he has in mind for scale, light and depth. **The old limits on
  page size and High's cost are lifted.**

**Before anything else:** merge `main` into this branch. It should then be v0.25 or later, with commission 13 (home,
company, reasons to stay) in it. If it is not, tell Andrew and wait: this work touches the same files.

**This file overrides the Git section of CLAUDE.md for this branch.** Everything else in CLAUDE.md applies, including
pieces with switches. Read `ARCHITECTURE.md`, `ART.md`, and the summaries of commissions 10, 11 and 13 in `JOURNAL.md`
first. Carry the journal on under "Commission 14", newest first.

## The whole idea, so that you build for it

A people is put together from independent parts:

> **culture** (one, or two mixed) + **the land** they live in + **condition** + **palette**

- **Culture** is itself made of parts, so that a mixed culture can take whole parts from each parent instead of half
  the models of both, which would look like a flea market:
  - **bones**: the shapes of buildings and roofs, the great building, the skyline
  - **skin**: materials, pattern, carving, doors, windows, signs
  - **body**: clothes, hats, hair, ornaments
  - **habits**: manners, greetings, food, music, burials, one obsession
- **Palette** is rolled apart from culture, and is a rule rather than a list: "black and white, and one red thing in
  each town".
- **The land** gives materials and problems, and each culture answers them in its own way.
- **Condition** is what has happened to them (castaway, in exile, gone rich, last three families). **Default, meaning
  nothing has happened, is a condition too, and by far the commonest.**

| Commission | Cultures | Graphics |
| --- | --- | --- |
| **14, this one** | The frame, with all the parts above; three cultures done superbly; one mixed pair as proof | **The engine, light and air**: a current renderer, shadows, sky, distance |
| 15 | Three more (Gaudí, dome world, Dumpster Diver); mixing for all, with reasons (conquest, trade, ruins, marriage) | **The land**: ground, rock, forests, grass, water, weather |
| 16 | Conditions beyond Default; secret habits; more palettes; music, food, festivals, burials | **Life**: people and animals up close, movement, crowds, rooms, effects |

Build the frame so that 15 and 16 are mostly new data and new models. Do not build them now.

## What is there now

- **A town looks like its climate.** `styleOf` in `view/buildings.js` takes nearly everything from
  `C.townLooks.climates`. The trade adds street props, the custom adds banners and lanterns. Every cold town is logs
  and shingles.
- **"Culture" in the rules** (`content/towns.js`: a trade, a custom, sometimes a rare) is how a town behaves, not how
  it looks. Keep it. Give the new thing another name in the code, so that the two are never confused.
- **Every town already has a race** (`t.race`, from `makeTownRec`), used only for people's names. It is drawn from the
  five oldest races, whatever races the world offers to travellers.
- **Hybrid races exist** (`rules/roster.js` makes one for every pair of usual races), but none has a town.
- The lost people have a style of their own (`civ.js`). They stay as they are for now, apart from the living.

## 1. The engine, light and air

**The feeling:** you come over a ridge in the evening, and stop, because you want to look.

Do this first, since every new model should be made for the new light.

- **A current Three.js.** The game is on r128, from 2021, loaded from a CDN. Move to the current release (0.188 when
  this was written), bundled into the page with esbuild. This overrides every "stay on r128" in the older notes.
  Colour and light units changed along the way: get the picture back to where it was first, prove it with before and
  after pictures, and commit that alone before improving anything.
- **WebGL 2 or WebGPU?** Three.js puts its new work into `WebGPURenderer`, which falls back to WebGL 2 by itself, but
  our own shaders would need rewriting for it. Try it on a small scene and decide on evidence: what it gains, what it
  costs, how sure it is on phones. Andrew's phone may or may not offer WebGPU, so the benchmark below should say. A
  solid WebGL 2 picture is worth more than a fragile WebGPU one.
- **Light**: soft sun shadows from near to far (cascades), shade where things meet, light bounced from ground and
  walls, real lamps and fires that throw light and shadow at night, sun coming through leaves, doors and dust.
- **Air and distance**: haze that takes the colour of the hour, fog lying in valleys, shafts of light, clouds with
  depth that shade the land, a night sky worth staying up for, and a much longer view, with mountains, woods and towns
  standing properly at the far end of it.
- **The finish**: exposure that adjusts as eyes do, a careful bloom, smooth edges without shimmer, depth of field in
  quiet moments only.
- **The style stays**: cel shaded, detailed, realistic in its forms and easily recognizable, as commission 10 set out.
  Clean bands and drawn detail, now with the light, depth and richness of a big modern game. Not photographs, and not
  plastic. Update `ART.md`.

**Levels of graphics.** High is the one to astonish with, on a phone like Andrew's: aim for 60 frames a second there,
never under 30, and still so after twenty minutes, when a phone has grown warm. Let the resolution give way a little
before anything else does. Medium may cost up to half as much again as now. Low and Fallback stay about as fast as
they are: they are the way back for weaker devices.

**Measuring.** This workspace has no graphics card, so frame times here say little about High. **Build a benchmark
into the game** (Menu, Settings): about a minute's fly-through of fixed scenes at the chosen level, then a short
report that Andrew can copy and paste: device, renderer, resolution, frame times (middle, worst), draw calls,
triangles, memory, load time. Put it in early, and ask for a run at each milestone in the journal, without waiting for
it. Make sure the automatic step down (`perf.js`) does not quietly take him off High.

## 2. The frame

- **Each world pairs its races with cultures**, from the seed. In one world the dwarves are burghers, in the next they
  are Afronauts. No race is tied to a culture for good. Few cultures in one world, three to five once there are
  enough, so that a player learns them.
- **A town has the culture of its race.** Towns of new worlds should draw their race from the races that world really
  has.
- **A hybrid race has the mixed culture of its parents' races.** This is the natural home of mixing. Prepare it now;
  use it for the one pair below.
- Worked out from the seed and the race, not stored, so that old worlds gain it too without shifting.
- **Its own name in the world.** The game never says "Aztec" or "burgher": each people has a name of its own, made
  from parts, and is known by what you see. The words here are for us.
- On the new world screen or in Tinker, a way for Andrew to choose the culture, palette and land of a world, so that
  he can see any of them.
- `tools/gallery.py` and `tools/look.py` learn to photograph any culture in any land and palette, as a grid.

## 3. The land

Do not make a version of every culture for every climate. Three layers:

1. **Materials from the land**: the same steps are cut stone on the moor, mud brick in the desert and, in the one
   impossible town, packed snow on the ice.
2. **Shared fixes**, built once and decorated by each culture in its own way: stilts for wet ground, steep or cleared
   roofs for snow, shade cloth and thick walls for heat, windbreaks, half-buried floors for storms.
3. **A home, a stretch and a no** for each culture: lands it belongs in, lands it can manage in, and lands it would
   never choose. The world is put together to respect this.

**The impossible town.** In about one world in fifty, one town stands in a land its culture would never choose, **any
such pairing there is**, and always with a story that nobody there finds strange. Silly by accident is a bug; silly
with a reason is what people remember. Make it a list that grows by itself: every culture names its "no" lands, and
gives each a line or two on what they did about it. To begin with, for example:

- **Burghers on the ice:** a neat half-timbered town, sinking a little, with frozen geraniums in the window boxes,
  where nobody will discuss it.
- **Burghers in the salt waste:** they sweep it. All day. It is nearly done.
- **The Aztec-inspired people on the ice:** floating gardens frozen fast in the canals, and gardeners still poling
  between them on skates.
- **The Afronauts have no impossible land**, so theirs is the other way about: the one town where nobody landed, in
  the mildest green country there is, insisting that the weather is a special effect.

For commission 15, to be remembered then: a dome world sealed tight in a perfect meadow, against perfectly good air;
Dumpster Divers in an untouched wilderness, with nothing anybody has ever thrown away. **Whoever adds a culture adds
its impossible lands**: say so in the "how to add a culture" guide, and have a test check that each has some.

## 4. Three cultures

Chosen because they are as unlike each other as can be. Each needs **a signature you know from a mile away**, before
any detail; a great building; three or more ordinary houses; doors, windows and signs; street things; clothes, hats
and hair for men, women, old and young; and **one obsession** that shows in play as well as in looks.

- **The burghers.** A German market town of about 1500: half-timber, high stepped gables, jetties, a town hall with a
  clock, guild signs, window boxes, everything swept. Obsession: order. Nearest to what exists, so do it first.
- **The Aztec-inspired people.** Mexica building at its height: stepped platforms, broad stairs, painted stucco,
  carved serpents, canals and floating gardens where there is water, featherwork, woven cloaks. Obsession: the
  calendar; every building faces a day. Draw on the real architecture and craft, which are magnificent. **Not** the
  film cliché: no sacrifices as decoration.
- **The Afronauts.** A joyful tribute to the space-age funk of the 1970s, and to Afrofuturism more widely. They did
  not build here, they *landed* here: the ship is the town hall. Chrome, star-shaped glasses, platform boots, capes,
  enormous hair, lights. Their palette ignores the land's completely, and they can live anywhere, as the ship brings
  its own weather. Obsession: everything happens on the one: lamps, hammers and footsteps share a beat, set to
  original music. **An original creation**: no band or song names, lyrics, borrowed melodies, copies of a real stage
  set, spaceship, logo or album cover, and nobody recognizable. The whole town wears star glasses, so it is a fashion
  and not a portrait. Warm and stylish, never a caricature.

**Palettes**: at least four to begin with, each with its rule: earth, black and white with one red thing, sunset,
neon. Any culture must survive any palette and still be itself; the Afronauts may bend the rule. Mind that people,
doors and paths stay readable in all of them.

**One mixed pair**: take any two of the three and mix them both ways round (bones of one with the skin of the other,
then the reverse). They must look like two different peoples, and each like something somebody meant. If they do not,
the parts are cut in the wrong places: change the frame now, while it is cheap.

## How to go about it

1. **The engine**: the new Three.js with the same picture, then the benchmark, then light, air and distance on one
   good view. Push it, so that Andrew can run the benchmark. Then carry on.
2. **A thin slice of the peoples.** The burghers and the Afronauts: one house, the great building and two people each,
   in two lands and two palettes. Look at the grid at the size of a thumbnail. If you cannot tell culture, land and
   palette apart at a glance, change the frame.
3. Then mix those two, small, before building the rest.
4. Then finish the three cultures one at a time, then the lands, then the palettes.
5. Then the insides of houses as far as walls, doors, windows, cloth and colours go; new furniture can wait. Then
   Almanac, How to play, and Super Feline Mode, which must still sit properly on every people.

Suggested switches: `peoples` (rules) and one look switch for the new towns; with them off, towns look as they do now.
The new engine needs no switch: v0.25 is there to compare with. **Do not stop to ask:** make the most interesting
reasonable choice, record it, carry on. If Andrew sends notes from playing, those come first.

## What must hold

- **The naming test**, as in commission 10: a fresh agent sees unlabelled pictures of towns, houses and people, and
  sorts them by culture. At least 9 in 10 on Medium, in every palette, and 8 in 10 from the skyline alone.
- **Towns work as before.** Streets, doors, plots, rooms and quests stay where the rules put them; the new shapes are
  fitted to the plots there are. Nothing new blocks a way. A different town plan for each culture is for later.
- **Old saves load, and existing worlds keep their land, towns, people and troubles**; their towns may change their
  looks.
- **The bot plays the same games**, or within a point or two if town races change in new worlds. Say which, and why.
- **The page** may grow to about 10 MB, but must start quickly: a world on the screen within about five seconds on a
  good phone. Let the build minify the published code (that alone takes about 1 MB off), and make heavy things after
  the first picture rather than before it.
- **Every level works**, on WebGL 2 as well: the tests, pictures and gallery run on all four, and Low and Fallback are
  not noticeably slower than v0.25 in `tools/bench.py`.
- **Nothing flashes fast enough to harm anybody**: never more than three flashes a second, and calm when the device
  asks for less motion.
- Only the look, the names and a few habits change. No bonuses that make one people simply better to visit.
- No downloaded models, textures or sounds, no network calls or outside services. Three.js itself comes from npm, into
  the page.
- `node tools/check.js --quick` after every change; `node tools/check.js` before every commit.

## Git on this branch

- Commit to `commission/14` only. Never commit to or push `main`, and never push `version/*` branches.
- Merge `main` into `commission/14` at the start of each session and before each large piece.
- Commit after each working step and push often. Every push publishes a playable copy at
  https://teditors.github.io/far-beacon/
- For parallel sessions, give each its own branch off this one (`commission/14-<culture>`) and merge it back, but only
  once the thin slice and the first mixing are done.
- Start a new session between large pieces rather than letting one grow very long: read this file and the top of the
  journal, and carry on.

## When you finish

Write a summary at the top of "Commission 14" in `JOURNAL.md`: the pieces in order with their switches and commits,
the numbers before and after, your three best, what is still weak, what 15 should change in the frame, and a CHANGELOG
row for the merge into `main`. Add to `ARCHITECTURE.md` **how to add a culture**, step by step, as Andrew will want
to. Include Andrew's benchmark reports, if he sent any. Add pictures to `docs/look/`: the same six views in v0.25 and
now, on High; each culture's street and people, the grid of culture by land and by palette, and the mixed pair both
ways round.
