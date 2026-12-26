# The tenth commission: a new look

This branch, `commission/10`, is Andrew's tenth commission. Commissions 1 to 9 are merged into `main` (v0.12 to v0.20).
He wants **a big graphical overhaul: everything upgraded to a cel-shaded look that is still detailed, realistic and
easily recognizable, on every level of graphics.** You are better at this than the models that drew the game so far.
Treat what is there as a first draft you may replace, not a style you must respect.

**This file overrides the Git section, and part of "How features are built", of CLAUDE.md for this branch.** The rest of
CLAUDE.md applies. Read `ART.md`, "The look" in `ARCHITECTURE.md` and the summary of commission 8 in `JOURNAL.md` first.
Carry the journal on under "Commission 10", newest first.

## What he is asking for

- **Cel shaded.** Light falls in clear, clean-edged bands of colour. Shade is a chosen colour, not a darker grey.
  Highlights are shapes. It should look drawn on purpose, in the land and the water as much as in the people.
- **Still detailed.** Detail comes from form and from drawn marks: a roof of separate tiles, planks with ends and nails,
  folds in a coat, bark in ridges, cracks and chips. Not from noise, blur or grain.
- **Realistic.** Believable proportions, construction and materials. A person has a person's build and a face; a house
  stands up for a reason; a tree branches as its kind does. Not chibi, not toy blocks, not low-poly.
- **Easily recognizable.** You know what a thing is at a glance, on a phone, without its label.

When these pull against each other: recognizable first, then cel shaded, then realistic, then detailed.

## What is wrong now

From pictures of v0.20 on High. Look for yourself too: `python3 tools/look.py now high`.

- **Two styles in one picture.** Things have soft toon bands, but the land is lit smoothly under blurry, photographic
  noise. The bands are so soft that little reads as cel shaded at all.
- **People** are the weakest thing in the game, and the thing you look at most. Black balls for eyes, no mouth or brows, a
  helmet of hair, a polygonal jaw, a flat slab of a body, ball shoulders, tube arms, stubs for hands.
- **Creatures** cannot be told from objects. The one in the `creature` picture is two brown lumps, like a mushroom.
- **Trees** are stacked cones with visible facets, even up close on High.
- **Snow and salt** burn out to pure white: no form, no drifts, no shadows.
- **Furniture and things** are plain boxes in one flat colour. A shop counter is an orange block.
- **Rooms** are long, dim and bare, with one plank or brick pattern running over everything.
- **Dungeons and places under the sea** are a flat brick wall in near darkness.
- **Places in the sky** are an empty green plain to a straight horizon, with no sense of height.
- **Town squares** are wide stretches of grey speckle.
- **Ruins** can be a grid of lumps rather than something that was once a building.
- **Clouds** are blurred white smudges. **Water** up close is a smooth, featureless gradient.

## 1. First, one scene done completely

Before spreading out, take **one town street with a townsperson, a tree, a creature, open land and sky** all the way to
the new standard, on all four levels of graphics. This is where the style is decided, so spend real time on it: try
several versions, look at the pictures, compare them, and be hard on them. Do the same for one lit room.

Then rewrite `ART.md` as the new style guide, replace its old rules where they no longer hold, and put before and after
pictures in `docs/look/`. Commit and push as the first milestone. **Do not wait for approval: carry on.** Andrew may look
at it on his phone and comment; if he does, his comments come first.

## 2. The light and the line

One shared way of lighting for **everything**: land, water, plants, buildings, people, things, clouds, levels.

- Two or three clear bands with crisp edges, kept smooth at the pixel. Shade in its own hue, from the palette. A
  highlight shape on metal, glass, wet stone and eyes; a rim of light where it helps a figure stand out. Shadows that
  things cast should belong to the same bands.
- Lines used as an artist would: outer contours, and inner lines where a form turns or two materials meet. Tinted, not
  plain black. Thicker near and on the outside, gone in the distance.
- Drawn surfaces: painted patterns with clean shapes in two to four tones. No blurry noise anywhere.
- Exposure under control: snow, salt, sand and cloud keep form and colour at noon; night, caves and deep water stay
  moody but readable.
- Keep the strongest thing the game has, its palettes: the hour, the climate, the weather and the rare looks.

## 3. Everything in it

Go family by family, most looked-at first. Suggested order:

1. **People**: real proportions and posture, faces with eyes, brows, nose and mouth, hands, hair with shape, clothes
   with folds, layers, belts and trim. Race, class, trade and culture should show. Expressions, blinking and a natural
   walk if you can.
2. **Creatures**: each form an animal or a thing you could name, with anatomy, a clear silhouette and its own way of
   moving. A hound is a hound. Species of one form should differ in more than colour.
3. **Trees and plants**: each woodland a species you recognize; crowns with masses of leaves and light through them;
   undergrowth, flowers, reeds and grass in drawn clumps.
4. **The land**: rock with planes and cracks, cliffs with strata, snow with drifts and blue shade, sand with ripples,
   shores, paths, scree. Shapes in the land, not only patterns on it.
5. **Buildings and towns**: timber, stone, thatch and tile you can name; doors, windows, eaves, chimneys and signs with
   depth; each culture plainly different; squares and streets with something in them.
6. **Rooms, furniture and things**: every kind of thing remodelled so that it needs no label. Rooms with light from
   windows and fires, rugs, shelves, and corners worth looking at.
7. **Levels**: dungeons with arches, pillars, rubble and pools of light; drowned places with shafts of light, weed and
   silt; sky places with an edge, a drop and clouds below; ruins that show what they were.
8. **Sky, water and weather**: clouds with drawn shapes and lit sides, a sun and moon worth looking at, water with
   shaped ripples, foam and reflections, rain, snow and dust that suit the style.
9. **The rest**: landmarks, the beacon, roads, bridges, fields, camps, effects, other worlds, and **Super Feline Mode**,
   whose cat heads, foes, kibble and towers must sit properly on the new models.

Go beyond this list wherever you see something better.

## 4. Every level of graphics

**All four levels (Fallback, Low, Medium, High) get the new look.** The style itself, meaning bands, colour, good shapes
and recognizable models, is not a High feature. Levels differ in *how much* there is: distance, density, fineness of the
models, shadow quality, extra lines and effects.

- **Fallback** is for weak devices: simple but clearly the same game, with bands and silhouettes.
- **Low** should already look like the pictures you are proud of, with less in them.
- **Medium** is the default and the one most worth judging.
- **High** can go far. Andrew plays on a Pixel 9.

Measure with `python3 tools/bench.py fallback low medium high rooms` before you start and after each family, and record
the numbers. Against v0.20: Fallback about the same frame time, Low up to 10% more, Medium up to 25%, High up to 50%.
These are targets measured on a slow software renderer, so use judgement: draw calls and full-screen passes cost a phone
more than triangles do. Build models once and reuse them; use instances and simpler distant versions. The page should
stay under 2.5 MB and a new world should not take noticeably longer to appear.

## 5. How to judge your own work

Looking at pictures is the job here, not a check at the end.

- **A gallery.** Make a tool that photographs every model alone (each person type, creature form, tree, building style,
  piece of furniture and thing), front and three-quarter, close and small, on each level.
- **The naming test.** Show gallery pictures, with the names removed, to a fresh agent that has not seen the code, and
  ask what each one is. Redo whatever it gets wrong. Aim for 9 in 10 on Medium. Record the score by family, before and
  after. A few helper agents are fine for this.
- **The squint test.** At the size of a thumbnail, does the scene still read? In black and white?
- **Movement.** Walk through scenes and compare frames in sequence: nothing may shimmer, crawl or pop.
- **A second look.** When a family is done, look at it again after doing two others, and fix what now looks weak.
- Fix or extend `tools/look.py` where its framing hides the subject (several shots face a wall, water or empty ground).

## Already decided by Andrew

- **No ink lines over everything in other worlds.** Tried, disliked, removed. Other worlds may differ by palette and by
  how the light falls.
- He has rejected **lines across faces**, **shimmering outlines** and **black boxes** round people. Check people close up
  and while walking.
- **No visible tiling** of the ground, and every kind of ground distinct at a glance.
- **Roads look made**, and rooms are furnished for their purpose. Keep both.

## Switches, for this commission only

Rewriting every model behind a switch would mean keeping two games, so do not. **The "before" is v0.20 itself**, playable
beside this branch at https://teditors.github.io/far-beacon/. Instead:

- **One family, one commit** (or a short run of them, listed in the journal), so that Andrew can turn down a family
  without losing the rest.
- **Remove the old code** as each family is replaced.
- A `LOOK_SWITCHES` switch only where it is cheap and he may well want to compare: at least **the lines**, and any
  full-screen effect.

## Guardrails

- **Only the look changes.** `src/rules/` stays as it is: the same seed makes the same world (`tests/snapshot.json`
  unchanged) and the bot plays the same games. If a better picture truly needs a new fact from the rules, derive it in
  the view from the seed. No save changes.
- **Playability wins**: what can be walked through, picked up, entered or fought stays where it is and stays obvious.
  Text and panels stay readable; restyle the panels to match only if it is clearly better.
- **Everything is made in code.** No downloaded models, textures or fonts, no network calls, no copies of other games'
  characters or art. Stay on Three.js r128.
- `node tools/check.js --quick` after every change; `node tools/check.js` before every commit.
- **Do not stop to ask.** Make the most interesting reasonable choice, record it, carry on.

## Git on this branch

- Commit to `commission/10` only. Never commit to or push `main`, and never push `version/*` branches.
- Merge `main` into `commission/10` at the start of each session.
- Push after each family. Every push publishes a playable copy.
- For parallel sessions, give each its own branch off this one (`commission/10-<family>`) and merge it back. Finish
  parts 1 and 2 first, so that everyone draws in the same style.
- This is a long job. Start a new session between families rather than letting one grow very long: read this file,
  `ART.md` and the top of the journal, and carry on.

## When you finish

Write a summary at the top of "Commission 10" in `JOURNAL.md`: the families in order with their commits, naming-test
scores and numbers before and after, your three best, what is still weak, and a CHANGELOG row for the merge into `main`.
Update `ART.md`, `ARCHITECTURE.md` and the pictures in `docs/look/` (before and after, on Low, Medium and High).
