# The eighteenth commission: one world

This branch, `commission/18`, is Andrew's eighteenth commission. Commissions 1 to 17 are merged (v0.29). The game is
made of separate flat maps, cleverly stitched, and the stitches have begun to show: a town can only be a level sheet,
the map forgets the country when you walk in at a gate, and "the whole map" is one square of nine. In his words:
**"just generally try to make the world seem like a unified whole."**

It was to have been the six new peoples. They wait for 19, because half of them cannot stand on a flat sheet. Only the
cliff people come now, as the proof.

| Commission | What |
| --- | --- |
| **18, this one** | Super Feline Mode goes; one map of the whole world; towns on real ground; the seams; the cliff people |
| 19 | Egypt, the hanging people, the people on the move, the Brutalists, ecological steampunk |

**This file overrides the Git section of CLAUDE.md for this branch.** Everything else in CLAUDE.md applies, including
pieces with switches. Read `ARCHITECTURE.md`, `ART.md` and the summary of commission 17 in `JOURNAL.md` first (above
all "What 18 should know", and "Left out" under C17.9). Carry the journal on under "Commission 18", newest first.

What follows says what it should feel like and what must hold. How to get there is yours to decide.

# 1. Take out Super Feline Mode

Andrew wants it gone: all of it, not switched off. Do this first, and commit it alone. Every later piece is then
smaller, since nothing needs a cat's version any more.

- About half a megabyte of source: `content/feline*.js`, the mode's `view/cat*.js`, `view/theme*.js`,
  `view/folk/cats.js`, `rules/theme.js`, `assets/cat-songs/`, `tools/catsongs.js` and its part of `tools/site.sh`, the
  switch `felineroll`, the checkbox in Settings and on the new world screen, the splash, the cat's words and music,
  `FELINE=1` in the tools, and the tests. Then every hook that only it used: look for `feline`, `themeOf`, `perch`,
  `crown`, `warped`.
- **Look before deleting a file by its name**: ordinary cats live in the towns (`housecat`, `view/yard.js`) and they
  stay.
- **A saved feline world loads as an ordinary one**, with its land, people, things and home as they were under their
  plain names. Freeze such a save as a fixture first. No world is ever lost to this.
- Seeds that used to roll it make the same land as ever, in plain dress. `tests/snapshot.json` does not change.
- Clean the documents: the exception in `CLAUDE.md`, `ARCHITECTURE.md`, "How to add a culture" and "How to add a
  condition", How to play, the Almanac. The journal and changelog are history and stay.
- Report what it saved: page size, memory, start. Be honest if memory hardly moves.

**For later, not now:** Andrew may like the traveller to adopt a cat, from a pet shop in a town or as an orphaned
kitten found on the road. `TAMELY.friend` is the place for it. Write that in the journal's list of ideas and leave it
there.

# 2. One map

**The feeling:** you spread it on a table, and it is all there: the street you stand in, the valley outside the gate,
and the far side of the world.

## What is wrong now

- **In a town, `openMap` in `view/ui.js` draws only the town's own grid.** It is a different drawing from the world
  map, with other colours, no zoom and no way out to the country.
- **"Reveal the whole map" reveals one region.** It calls `reveal(V.S, 18, 18, 60, true)`, which marks `s.seen` of the
  map you happen to be in. The world map, moreover, leaves out any region whose land has not been made yet
  (`S.areas[id]` without a map), so marking alone would not show the rest.

## What to make

- **One map, everywhere**, that zooms from the whole world to the street you are in without a break. Opened in a town,
  it shows the town *in its country*, with you in it. Pinch and drag as on any phone map, and the buttons too.
- **Towns in place, to scale**: from afar a mark and a name; nearer, the walls and blocks; near, houses, doors,
  trades, square, gates. Buildings with floors show the floor you are on. Below ground, the level is drawn with the
  land faint above it, so that you know where under the world you are.
- **The land drawn as a map worth looking at**: height shaded, woods, water, roads, borders of peoples, names of
  countries, rivers and hills lettered along them. By hand, in the spirit of the sketchbook. It should still be read
  at a glance outdoors on a phone.
- **Reveal the whole map shows the whole world**: every region, at once, the towns and wonders too, in a world of any
  size up to 7 by 7, and the same from wherever it is pressed: in a town, a house, a cellar. Do not build every
  region's full map and keep it in memory to do so: draw the unvisited ones from something light, or make them a few
  at a time and let them go. Show progress if it takes longer than a second.
- **What is unknown stays unknown** in the ordinary game: you see what you have seen, been told or been sold. Being
  lost (`R.believed`) still makes the map unsure. Wandering and the Grand Tour keep what they show now.
- God mode's tap to jump works on all of it, towns included; a wanderer may tap a town he knows.
- Other worlds have their own sheet, and the map says which world it is.

# 3. Towns on real ground

**The feeling:** you climb to the upper town by a hundred steps, turn round, and see the roofs you came from, and the
river, and the hills you crossed yesterday.

- **Each tile of a town has a height**, which comes from the land it stands on. Commission 17 says what it takes: a
  height in the town's record, `groundAt` in place of 0 wherever something is set down, retaining walls and steps
  along the edges, and doors that ask for the height before them. Rules, view, feet, shadows, animals, companions,
  crowds, smoke, feasts and water all have to know it.
- **The town is part of the country.** It no longer levels a pad and sits on it: streets follow the slope, the river
  comes in at one side and goes out at the other, the field path becomes the lane, and the last houses stand among the
  first trees.
- **Towns choose ground that suits them**: on a hill for the view, in a valley by the water, down a slope in terraces,
  along a ridge, round a bay, in the lap of a mountain. Flat towns still exist, in flat country. Each people has its
  preference, and its own way with a slope: the daykeepers' terraces, the burghers' steps and retaining walls, the
  curve-builders' ramps, the finders' ladders.
- **Height is used**: stairs, switchbacks, bridges between upper and lower town, houses entered from above on one side
  and below on the other, a view from every turning.
- **The cliff people**, the first new people since commission 15 and the proof that all this works. *From a mile
  away:* nothing, until the cliff has windows. A town that is an upright face: doors, ledges, ladders and stairs cut
  in the rock, smoke from holes, washing and gardens on the sills, the great hall deep inside with one shaft of light.
  They come with everything that "How to add a culture" asks for. The obsession is yours to find; something about
  thresholds, echoes or looking down. Draw on the real craft of rock-cut towns in many countries, and copy no one
  place.
- Their child with each of the other peoples must hold too, or be declined for a good reason: that is twelve more
  mixtures.

# 4. The seams

Walk the world as a player would and **write down every place where it stops being one world**, then mend them in
order of how much they show. Make the list first; it goes in the journal. Likely ones, to be looked into:

- going in and out of a gate: does the light, weather, sound, distance, crowd or ground change in one step? Do you see
  from inside the same hills as from outside, and from the hill the same town, people and lights in it as when you are
  there?
- the edge between two regions, and between two kinds of country: a hard line, grass that changes at once, a river or
  road that kinks, a wood that stops;
- things that exist in one map and not the next: somebody who leaves by the gate and is gone, an animal that stops at
  the border, a companion who jumps, your smoke, your tracks;
- doors, stairs and cellars: the same hour, weather and noise within as without;
- words: "the land", "the region", "the area" where a country has a name, and directions that are true across borders;
- the far distance: what you see on the horizon is what is there when you arrive, across the edge where the world
  wraps too.

**Strangers who come and go by the road** belong here: townsfolk and travellers leave by one gate and are met on the
road, or arrive at the next town.

# How to go about it

1. Super Feline Mode out. Push.
2. The map: first the two mistakes mended simply (the whole world revealed, and the country shown from in town), so
   that Andrew has it at once. Push. Then the one good map.
3. **A thin slice of real ground**: one town of the burghers or the daykeepers on a hillside, walked by you and lived
   in for twenty days by its people. Push, and ask Andrew to walk it. Get the rules right here: everything rests on
   them.
4. Then towns everywhere, then the cliff people, then the seams. The list of seams can be made at any time, and mended
   alongside.

Suggested switches: `onemap` (look), `ground2` or a better name for towns with height (new worlds), `cliff` (new
worlds), `seams` only if something may reasonably be turned off. **If it grows too large, finish fewer things well**,
in the order above, and leave the cliff people to 19 rather than hurry them. **Do not stop to ask:** make the most
interesting reasonable choice, record it, carry on. If Andrew sends notes or benchmark reports, those come first.

# What must hold

- **Nobody is ever stuck, falls, floats or sinks**: you, companions, animals, townsfolk, carts, things put down.
  Random walks through at least 500 towns on every kind of slope; twenty days of their people; every door, trade,
  stair and quest place reached on foot from every gate. Andrew noticed houses floating and sunk at the very
  beginning: look for that on purpose, with pictures of every building's foot.
- **Steps are climbed without thinking**: no jumping button, no catching on edges, and the camera goes up smoothly.
  Ways up are plain to see on a phone.
- **Old saves load and keep what they have**: their towns stay flat where they are, with every thing and person in
  place; the map works for them too. New ground is for new worlds, by a new roll. Freeze fixtures from v0.29 first,
  and from a feline world and a Grand Tour.
- **The map is true**: a test compares it with the world over many seeds, towns, floors and wraps. Opening it takes
  under half a second on a good phone, and dragging does not stutter.
- **Speed on his phone** (Pixel 11 Pro XL, High). In the last report every scene ran at the full rate, with at most 3%
  of slow frames. Keep a middle of 16.7 ms, no more than 5% over 34, and nothing above about 30 by `flat` (now: green
  wood 28.6, green land 26.1, from a roof 25.7, a feast 25.1). Add **a hill town from below** and **from its top** to
  the benchmark. Hill towns show more at once than flat ones: plan for it.
- **Lower levels**: Medium up to a fifth more than now in `tools/bench.py`; Low back to v0.28 if you can (it crept up
  by 7%); Fallback as now.
- **Memory** not growing from world to world, and no higher than now after one, also after the whole map has been
  revealed. **The page** smaller than now once the cats are gone, and under 10 MB at the end.
- **The ordinary game plays as it did**: the bot wins within two or three points of v0.29. Slopes may cost a little
  effort, no more. Say what changed, and why.
- **The naming test** for the cliff people, near to and from afar, held by agents who have not seen the game, at the
  thin slice and not at the end.
- No people is simply better to visit than another. Nothing flashes more than three times a second. No lines across
  faces, no black boxes round people, no shimmer.
- No downloaded models, textures or sounds, no network calls or outside services.
- `node tools/check.js --quick` after every change; `node tools/check.js` before every commit.

# Git on this branch

- Commit to `commission/18` only. Never commit to or push `main`, and never push `version/*` branches.
- Merge `main` into `commission/18` at the start of each session and before each large piece.
- Commit after each working step and push often. Every push publishes a playable copy at
  https://teditors.github.io/far-beacon/
- For parallel sessions, give each its own branch off this one (`commission/18-map`, `commission/18-ground`) and merge
  it back. The map and the ground hardly share files once the cats are out.
- Start a new session between large pieces rather than letting one grow very long: read this file and the top of the
  journal, and carry on.

# When you finish

Write a summary at the top of "Commission 18" in `JOURNAL.md`: the pieces in order with their switches and commits,
the numbers before and after, what the cats weighed, the list of seams with what became of each, Andrew's reports,
your three best, what is still weak, **what 19 should know** (floors in mid air over a gorge; a town whose place
follows from the day; a skyline that turns), and a CHANGELOG row for the merge into `main`. Bring `ARCHITECTURE.md` up
to date on how ground, towns and the map now work. Add pictures to `docs/look/`: the map at four distances, a hill
town of each people from below and above, the cliff by day and by night, and seams before and after.
