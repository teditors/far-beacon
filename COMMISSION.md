# The fifteenth commission: six peoples, mixed, in a land worth crossing

This branch, `commission/15`, is Andrew's fifteenth commission, and the **second of three** on two big things at once:
living cultures that can be mixed, and a complete graphical upgrade. Commission 14 (v0.26) gave the frame, three
peoples, the new engine, light and air. It is merged, and he is pleased with it.

| Commission | Cultures | Graphics |
| --- | --- | --- |
| 14, done | The frame; burghers, daykeepers, Afronauts; one mixed pair | The engine, light and air |
| **15, this one** | **Three more peoples; mixing for all, with reasons** | **The land**: ground, rock, forests, grass, water, weather |
| 16 | Conditions beyond Default; secret habits; more palettes; music, food, festivals, burials | **Life**: people and animals up close, movement, crowds, rooms and furniture, effects |

Leave 16's work to 16.

**This file overrides the Git section of CLAUDE.md for this branch.** Everything else in CLAUDE.md applies, including
pieces with switches. Read `ARCHITECTURE.md` (above all "How to add a culture"), `ART.md` and the summary of
commission 14 in `JOURNAL.md` first. Carry the journal on under "Commission 15", newest first.

What follows says what it should feel like and what must hold. How to get there is yours to decide.

# Part one: the land

**The feeling:** you leave the road because of something you see, and an hour later you have forgotten where you were
going.

## What is wrong now

From pictures of v0.26 on High (`python3 tools/look.py now high`). Look for yourself too. The sky, the light and the
towns have run ahead, and the land now looks like the backdrop to them:

- **The ground is a flat sheet of one colour.** Grass is a few stalks and painted claw marks on a bright lawn. Snow is
  an even blue-grey. Between things there is nothing.
- **Trees are few kinds and simple**: smooth spires with a fringe. There is no forest you could be *in*.
- **Hills are lumps** on the horizon. Little stands between the grass at your feet and the far distance: no middle
  ground.
- **Water** is a dull green sheet by the bridge; ice is dark blue with blurred white spokes. The small spring is the
  best of it.
- **Rocks** are good near to, and all alike. The cactus looks blown up like a balloon.
- **Hail** is a few big white balls.

## What to aim for

Andrew wants High to be really impressive, and to push it much further than it is. The style stays as `ART.md` has it:
cel shaded, drawn detail, realistic forms, easily recognizable. Not photographs, and no noise.

1. **Shape first.** Ridges, gullies, terraces, cliffs with layers, hollows, overhangs, dunes, drifts, shores with a
   real edge. The rules know the land by tiles; between them the view may shape as it likes, so long as what can be
   walked, seen from afar and stood on stays the same.
2. **The ground**: distinct at a glance for every biome, changing as you walk: worn paths, bare earth, stones, moss,
   roots, leaves, puddles, tracks, edges where one ground meets another. No visible tiling (he has rejected it
   before).
3. **Grass and undergrowth** as real clumps, thick where it should be, moving in the wind in waves, bending as you
   pass, with flowers, ferns, heather, reeds and seed heads by country and by season.
4. **Forests you can be inside**: several species in each woodland, old and young, fallen trunks, stumps, saplings,
   light falling through; a clear silhouette for each species. Special trees worth walking to.
5. **Rock**: kinds of stone that belong to their country, scree, boulders, outcrops and stacks, cracks and strata,
   moss and snow on the right side.
6. **Water**: rivers that run and break round stones, still ponds that mirror, a sea with swell and surf, clear
   shallows, waterfalls where the land drops, ice you believe in (and thin ice you can tell from thick).
7. **Weather that touches the land**: ground darkens and shines when wet, snow gathers and drifts, dust blows, rain
   rings on water, trees strain in a gale. Hail, rain and snow drawn at a believable size.
8. **The middle distance**: something to walk toward in every direction. Copses, crags, a lone tree, a bend of the
   river, all truly there when you arrive.
9. **The strange countries**, sky places, sea floors and other worlds get the same care. They are where the game can
   surprise most.

The rare and exotic biomes should be the ones he tells people about. Nothing here may hide what the game needs seen:
prints, signs, creatures, springs, doors, thin ice and bad ground stay readable, and better drawn if you can.

# Part two: the peoples

## Three more

Each needs a signature you know from a mile away, a great building, three or more kinds of house, street things,
clothes, rooms, a habit you can join, its lands and its impossible towns: all that the guide lists. The words here are
ours; the game never says them.

- **The curve-builders** (ours: Gaudí). After Catalan modernism: walls that swell like waves, leaning pillars like
  trees, roofs like the backs of dragons, mosaic of broken tile, chimneys like helmeted figures, iron like seaweed.
  *From a mile away:* tall honeycombed spires, no two alike, with scaffolding on them. **Obsession: no straight lines,
  and nothing is ever finished.** Every day somebody adds a tile. You may add one, and it is still there when you come
  back. In the spirit of the work, not copies of real buildings.
  *Impossible:* on the ice, where it is all carved of ice, melts each summer and is begun again, and they find this
  quite usual.
- **The dome people** (ours: dome world). Great clear bubbles of glass triangles with a green garden inside each,
  joined by round passages; quiet, pale, exact people in soft layered suits, who grow everything. *From a mile away:*
  a cluster of soap bubbles, lit green from within at night. **Obsession: the air.** Every door is two doors, and you
  wait between them. Must never be taken for Afronauts: these are inward, still and full of leaves, where those are
  loud and chrome. **At home in the cold**, the heat and the ash, which cures commission 14's one imbalance (too many
  Afronauts in the cold).
  *Impossible:* sealed tight in the mildest meadow there is, against perfectly good air. "You have been *breathing*
  it?"
- **The finders** (ours: Dumpster Diver). Towns made from what everybody else threw away, by people who are clever,
  proud and good at it. Walls of doors, roofs of signs, a tower of chairs, a boat upside down. Patched, layered,
  bright clothes with many pockets. *From a mile away:* a leaning heap with a crow's nest and a hundred flags.
  **Obsession: nothing is rubbish.** Bring them something useless and choose something from the heap. **What they
  build with comes from the other peoples of this very world**: a stepped gable, a chrome fin, a carved serpent, a
  pane of dome. So they are different in every world, and a hint of who else lives there. Ingenious, never squalid,
  and never a joke about poverty.
  *Impossible:* in an untouched wilderness, where nobody has ever thrown anything away. They have found one spoon. It
  is in a museum.

Three to five peoples in a world now, so that a player learns them.

## Mixing, with reasons

All six can now be mixed: thirty ways, counting which parent gives the shapes and which the surfaces. **How they met
decides how they mix**, and a player should be able to work out which it was by looking:

| How they met | What you see |
| --- | --- |
| **Marriage** (what exists now) | Shapes of one, surfaces of the other, everywhere, and **one new thing neither parent had** |
| **Conquest** | The rulers' great building, wall and gates, standing among the others' houses; and two opinions about it |
| **Trade** | Whole houses of both, side by side, along a road or a shore; signs in both styles; the best market in the country |
| **Ruins** | One people living in what another left: washing lines on a stair to the sky, a garden in a fallen ship |

- **Rare enough to be a find**: about one town in eight, and only where both parents live in the same world, so that
  you can know them first.
- Marriage goes with hybrid races, as now. The others are something that happened to a town, whatever its race.
- People talk about it, differently in each case, in a line or two. An elder can tell how it came about. The lost
  people's script or a road may remember it.
- **Look at all thirty.** Where a pair looks like a mistake, mend the parts, not the pair. The best pairs should look
  like something somebody meant.

## The frame

Commission 14 left advice at the end of its summary. Do these here: `odd` made of parts that can be put together
instead of a list of special cases; the village well, the gate beams and the town wall given to the peoples and the
land. Furniture by people waits for 16. If all else is done and good, let the shapes say something of the **town
plan** in new worlds (narrow crooked lanes, a ring, one long street, how close the houses stand): towns now have very
wide, empty streets. That is a change to the rules: keep it a piece of its own, last.

# How to go about it

1. **A thin slice of the land**: one country, near, middle and far, by day, evening and rain, as good as you can make
   it on High. Compare several tries. Then what it leaves on the lower levels. Push it, and ask Andrew for a benchmark
   run without waiting for it.
2. **A thin slice of the peoples**: one house, the great building and two people each of the three, small, beside the
   old three. Tell them apart at the size of a stamp.
3. Then the two parts can go side by side, in parallel sessions if you like: they hardly share files. The dome people
   first (the cold needs them), the finders last (they need everyone else's pieces).
4. Then mixing, then the strange countries, then the frame, then Almanac, How to play and Super Feline Mode, which
   must sit properly on every people.

Suggested switches: `morefolk` and `mixing` (rules), `land` (look). **Do not stop to ask:** make the most interesting
reasonable choice, record it, carry on. If Andrew sends notes or benchmark reports, those come first.

# What must hold

- **Speed on his phone.** His last report (Pixel 11 Pro XL, High, C14.15) had every scene at the screen's full rate in
  the middle, but with towns the dearest, hitches of 200 to 400 ms while places were being built, and 712 MB in use.
  C14.16 should have mended the hitches; it has not been run there yet. So:
  - every scene keeps a middle of 16.7 ms on High, with no more than about 5% of frames over 34;
  - nothing holds the page up for more than about 50 ms once a world is on the screen;
  - memory does not grow by more than about a tenth.
  The land has to pay for its beauty: distance levels, instances, what is out of sight not drawn, points shared. His
  reports say the cost is in the number of corners and models more than in the painting, so spend on surfaces before
  spending on shapes.
- **Lower levels**: Medium up to a quarter more than v0.26 in `tools/bench.py`; Low and Fallback about as now, and
  still the same land.
- **The page** under 10 MB, and a world on the screen about as soon as now.
- **Old saves keep their peoples.** Who lives where is worked out from the seed and the list of cultures, so **adding
  to that list would change every town in every saved world**. Prevent it: a world made before this keeps the roll of
  three it was made with, and new worlds say which roll they use. Test it with saves from v0.26. (Freeze fixtures
  first.)
- **Existing worlds keep their land, towns and troubles** in the rules: `tests/snapshot.json` changes only where new
  worlds roll new peoples, and you say so.
- **The naming test** again, with six peoples: 9 in 10 near to and 8 in 10 from the skyline, on Medium, in every
  palette. For mixed towns, a fresh agent should name both parents 8 times in 10, and how they met 7 times in 10. And
  for the land: tell which biome from an unlabelled picture, 9 in 10.
- **No shimmer, crawl, flicker or popping** as one walks, above all in grass, leaves and water. Compare frames in
  sequence; use `tools/fighting.py` and `tools/unseen.py`.
- **The bot plays the same games**, or within a point or two where new worlds have other towns. Say which and why.
- **Nothing flashes** more than three times a second; calm where the device asks for less motion.
- No people is simply better to visit than another. No downloaded models, textures or sounds, no network calls or
  outside services.
- `node tools/check.js --quick` after every change; `node tools/check.js` before every commit.

# Git on this branch

- Commit to `commission/15` only. Never commit to or push `main`, and never push `version/*` branches.
- Merge `main` into `commission/15` at the start of each session and before each large piece.
- Commit after each working step and push often. Every push publishes a playable copy at
  https://teditors.github.io/far-beacon/
- For parallel sessions, give each its own branch off this one (`commission/15-land`, `commission/15-domes`) and merge
  it back.
- Start a new session between large pieces rather than letting one grow very long: read this file and the top of the
  journal, and carry on.

# When you finish

Write a summary at the top of "Commission 15" in `JOURNAL.md`: the pieces in order with their switches and commits,
the numbers before and after, Andrew's reports, your three best, what is still weak, what 16 should change, and a
CHANGELOG row for the merge into `main`. Bring `ART.md` and "How to add a culture" up to date. Add pictures to
`docs/look/`: every biome before and after on High, each new people, one town of each way of meeting, and **a grid of
all thirty mixtures**.
