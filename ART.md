# Far Beacon: the art direction

The style guide for everything drawn (rewritten in commission 10). Read it before adding a building, a creature, a
place, a thing or a palette. The numbers live in `src/content/looks.js`; how they are drawn is in `src/view/` (see
ARCHITECTURE.md, "The look"). Pictures, before and after, are in `docs/look/`.

## In one line

**A drawn world, lit like a real one.** Cel-shaded: clear steps of light, crisp shadows, tinted lines, drawn surfaces.
Realistic in proportion, build and light. When these pull apart, the order is: **recognizable, then cel shaded, then
realistic, then detailed.** If a stranger cannot name it at a glance, it is not finished.

## The rules

1. **Everything can be named without its label.** Start from the two or three things a person would draw to say "goat"
   or "loom" (the horns and beard, the frame and threads), build those first and make them a little too big. Then the
   proportions, then the detail. Check it alone in the gallery, close and small.
2. **Light falls in steps.** Shade, half, full: three at home, two in other worlds, with an edge one pixel wide at any
   distance. Shadows things cast belong to the same steps: where a shadow falls, the light is simply the shade.
   On High they are soft at the edge by about a hand's breadth, never more: a drawn edge, not a blur.
3. **Shade is a colour, not black.** It has its own hue, from the look: blue, lilac, grey-green. The sun is warm. Where
   things meet (under eaves, in corners, at the foot of a tree) the shade gathers, in the same colour; and the sunny
   ground throws a little of its own colour up under what stands on it.
4. **Lines are tinted and thin.** The contour is the dark of the thing's own colour, leaning toward the look's `ink`;
   inner lines run only where a shape really turns a corner. Thicker near, thinner far, then gone. **Never** a line
   across a face, a box round a person, a line over everything, or an outline that shimmers.
5. **Surfaces are drawn.** Two to four flat tones, joints and a few deliberate marks (a knot, a crack, a course of
   bricks), cut crisp at any size. No noise, no blur, no photograph, and no repeat that shows. Grain runs along the
   wood.
6. **Real builds.** A table has legs and a rail, a chimney stands on its hearth, a roof has eaves, a beast's knees bend
   the right way, a person is seven and a half heads tall. Exaggerate what names it, not everything.
7. **Distance is colour.** Things fade toward the fog in steps, so ridges stack in bands; far hills carry the bands on
   to the horizon. On High the far land is the real one, and its mountains are gathered into long ranges, drawn a little
   taller than they are: never a row of needles. Lines and marks go first, then the steps of light, and last the silhouette.
8. **Rich, not candy.** The palette, light and fog carry the mood. Saturation a little above life, whites chalky,
   blacks coloured, nothing blown out by day. It is a lonely journey: beautiful, eerie or bleak, never childish.
9. **Firelight is the bright warm thing at night.** Lamps, windows and fires glow in pools of light with drawn edges. In a
   room the light stands at the fire and wavers a little. Only what gives light glows; sunlit ground never does.
10. **The air is part of the picture.** Haze takes the colour of the hour and the sun's own toward the sun; mist lies in the
   low ground; beams come through leaves and doors. All of it in soft steps, and never so much that the land is lost.
11. **The night is worth staying up for**: the river of stars with its dark rifts, a star that falls now and then, northern
   lights in the cold lands. Steps here too; nothing flashes.
12. **Playability wins.** A person or a foe stands out from the land in every palette, at every hour.

## Other worlds

- Two hard bands, a weak sun and a strong fill (`sunK` 0.65, `fillK` 1.45): little shading, flat colour.
- Pale: saturation 0.72, the picture washed 16% toward the palette's paper colour (`wash`).
- The same thin lines as home and no more: ink over everything was tried in commission 6 and taken out.
- A palette of their own, rolled per world (peach and teal, Sable noon, mint and rose, lilac desert, ochre and slate,
  cold paper, ember and bone).

## Palettes

Layers, in order (each names only what it changes, and pulls by `k`):

| Layer | Examples |
| --- | --- |
| climate by day | temperate clear and green; wet grey-green and soft; hot bleached gold, lilac shade; cold steel blue; ashen ash and ember; steppe wide and straw-gold |
| the world's turn | every colour turned in hue and saturation by the world's seed within a range per climate (one world's taiga steel blue, another's violet-grey) |
| rare look | a whole world (5%) or a country (4%): sepia, all reds, verdigris, the violet hour, ivory, indigo noon |
| another world | its own style (two bands, pale) and its own palette |
| the year | drought bleached, hard winter blue, long summer golden, long nights violet... |
| the great trouble | faintly everywhere (20%): tyrant iron red, plague fevered yellow, deep king violet... |
| a curse | strongly on the cursed country (75%): sickly green |
| rare country | burned ash-grey with an ember sun, hallowed gold, silent drained, glowing teal shade... |
| weather | every storm grey, then rain, snow, dust, hail, ash or star-fall |
| hour | dusk gold with a rose horizon and violet zenith; night deep blue |

**What people make has palettes of its own** (commissions 14 and 16): nine for towns (`content/folk.js`, `content/palettes.js`), each with a rule that can be worked out by walking about: the colours of the
ground hereabouts, everything dyed with one plant, two that never touch, deeper toward the square. The same few colours come back on roofs, doors, cloth and lanterns, so that a town looks painted by one hand;
what has happened to a town bends them all at once.

**Making a palette.** Pick the mood in two words. Choose the horizon first (it is also the fog: everything far turns
to it), then a zenith of the same family but deeper (avoid a blue zenith over a yellow horizon without a pale band:
the sky shader adds one), a sun warmer than the horizon, and a shade cooler than it (a complementary nudge: gold light,
lilac shade). The lift is a very dark version of the shade; the gain a very light version of the sun. Check it with
the meter on (it names the layers) and `python3 tools/look.py`. Keep it readable: a person must stand out against the
land in it.

## Surfaces and made things

- **Every kind of ground reads at a glance**: grass, sand, rock, snow, earth, gravel, mud and salt crust each have
  their own pattern and tint; where two meet the edge is crisp. A new biome needs no art: its colours and its special
  ground's name choose the kinds (`view/grounds.js`).
- **The land is made of a few big things, then small ones** (commission 15, `view/land/`): a shape to walk toward, patches as wide
  as a field, then tufts and stones. Grass takes its colour from the ground it stands in, darkest at the foot, and loses its contrast with distance.
  It may never hide a print, a creature, a thing on the ground or bad ground: whatever must be seen goes on the list in `flattenGrass` (scene.js).
- **Made things are straight and jointed**: roads have a made edge, bridges a parapet or a rail, fields a wall, a hedge
  or a fence by climate; furniture has legs, boards and handles you can count.
- **Use shows**: a room is furnished for what it is for (a table laid, pots by the fire, pews before the altar); an
  abandoned place is broken, tipped and cobwebbed, not merely darker.
- **Rooms have a day outside**: windows show the sky of the hour and lay a patch of sun on the floor. A window never
  stands behind a hearth or a tall cupboard.

## Towns and peoples

- **Whose town it is, you know from the skyline.** One sentence for each: stepped gables and a clock; painted stairs; chrome domes on their feet; a
  bubble of glass with a garden in it; a wave of broken tile; doors and wheels nailed to one another. No two may need an "and" to be told apart.
- **Four things decide a town, and each keeps to its own part of the picture.** The people who made its *bones* give the outline (and the plan of the streets),
  the people who made its *skin* give what everything is covered with, the *land* lies on top and against it (snow, awnings, moss, ash, streamers),
  and the *palette* gives the few colours. If one of them starts to do another's work the mixtures turn to porridge.
- **Two peoples in one town is a story, not a blend.** It shows how they met: two kinds of house side by side, a smooth new wall round old houses, shutters and
  signs of another make, or people living in what somebody else left.
- **Every people is a little too fond of one thing**, and that is where the joke is: in what they do, never in how they are drawn.
- **What has happened to a town shows from the gate** (commission 16): one or two large signs (a tail fin over the roofs, a hall gilded to half its height, one street swept), and small ones for whoever walks
  in. It bends the colours and what stands about, and leaves the bones alone: one still knows whose town it is. No town is a joke at the cost of those who live there.
- **A chair says whose room it is.** Each people makes a chair in its own way: turned legs and a heart cut in the back; laid in courses like their stairs; a white shell on one foot; a thin white
  frame with something growing under it; grown rather than joined; a ladder, a barrel and a door. Table, bed, chest and lamp follow the chair. (`view/folk/furniture.js`)
- **A great building keeps its promise inside** (commission 17). What one saw from the street is what one stands in: the ship's curve, the glass, the leaning trees. Each has one thing to lift one's head for, and one place to look down from, and the way up is in sight from the door. Light comes from somewhere: a window, a
  lamp, a hole in the roof; never from everywhere.
- **From the roof the town is a map of itself.** Roofs are seen from above now: a back that nobody was meant to see is somebody's view.
- **Out in the country a people is known by its smallest things**: a milestone, a chair, a bell over a flower. One wonder for each, a single shape against the sky, and never explained.
- **Old things of theirs are grown over, not broken.** Moss, a tree through the floor, a bird's nest in the horn. Nobody died here; they went somewhere else.
- **Between the houses, something to sit on and something to look at**, and the two face each other.
- **Water in a town is brimful and still**, with one line of light on it. It is there to be looked at.
- **The sketchbook is one hand**: ink where there is an edge, wash where there is light, paper everywhere else. Two or three colours to a page. A great building is cut open like a doll's house, with small people in it.

## People and animals up close

- **A face is read in the order brows, mouth, eyes.** Bones differ first (how broad, how long, the nose, the chin), then skin and hair, then clothes. Nobody may look like anybody who lives or has lived.
- **Nobody stands still, and nobody stands like the next one.** Weight on one leg, a shift, a look. A movement has a beginning and an end: what is lifted has weight, and the foot that stands does not slide.
- **People doing something look at it, and at each other**; you are looked at when you come near, and then they go on.
- **An animal's mood is in its ears and its tail**, before its teeth: pricked and forward, noticed; flat with the tail up, a warning; flat with the tail under, fear; pricked with the tail going, curious.
- **A coat is a few strokes** of its own colour made darker, laid the way it grows. Never a fringe, never a texture.
- **Far off, fewer triangles and the same outline.** A crowd is one movement for each thing people do, started at different moments.

## What flies about

- Breath, steam, dust, sparks, drops: **drawn shapes with an edge and two tones** (`view/motes.js`). They grow, tear and are gone, and never fade like a blur. Few of them, always from a cause one can see.
- Nothing flashes more than three times a second. Under reduced motion nothing flies.

## The land

- **A country is known by what stands in it, not by its colour**: a shape on the horizon, a kind of tree, what lies underfoot, and one thing that is only found there.
- **Strange things are few, large and quiet.** One of them to a view. They stand where they can be walked to, and never look like something the game wants you to use.
- **Water goes somewhere**: it runs in steps of light the way the ground falls, is white where it drops, and still where it is wide. Under reduced motion it lies calm.

## Making new things

- **A model**: the kit (`kit.js`) and the shapes in `shape.js` (turned, bent, rounded and drawn-out forms), colours in
  the vertices, `celMat` or `kitMat` (cel.js) for the light. The kit works out the inner lines from the corners by
  itself. For one part: `edge: 0` for no inner lines, `ink: 0` for no contour, `along` to run wood grain along it.
- **A material**: always `celMat`, and change its shader only with `patch(mat, key, fn)`. A plain three.js material
  will look like it came from another game.
- **A thing for a room**: small ones in `trinkets.js`, furniture in `furniture.js`, with the skins there (wood, stone,
  cloth, plain, fire). Give furniture a `BROKEN` version if it can stand in an abandoned house.
- **A creature** (`creatures.js`) or **a person** (`people.js`): silhouette first; the way it stands and moves says as
  much as its horns. Eyes that glow are bone 8. Faces have features, not lines.
- **Someone with a trade** (`dressOf` in `people.js`) carries what they work with in the right hand: an outfit alone
  says little (scales, a tankard, a map and a hammer took the trades from 9 to 11 of 12 in the naming test).
- **A tree shape**: a function in `SHAPES` in `plants.js`: a trunk with a flare and limbs, and a crown of clumps with
  leaf shapes at the edge.
- **A palette**: an entry in `content/looks.js` (see above). It appears in the Almanac.
- **Then look at it**: `python3 tools/gallery.py <names> <quality> <views> out.jpg` shows models alone, and
  `python3 tools/look.py` shows them in the world. Look at Low as well as High, and at the small size as well as close.
- **Then ask**: show the pictures without their names to someone who has not seen the code. And shrink a scene to a
  thumbnail in black and white: does it still read?

## Quality levels

All four have the look: steps of light, drawn surfaces and the same models.

| Level | What it draws |
| --- | --- |
| Fallback (hidden) | two steps of sun and one shade, drawn surfaces, simpler models and a plainer sky; no contours, no cast shadows, no grass, no finish; chosen by itself when frames stay slow |
| Low | three steps, inner lines, contours on people and creatures, cast shadows, the look's palettes, the finish and grade |
| Medium | Low, and contours on buildings, furniture, ruins and landmarks, more far hills, the shadows of clouds passing over the land |
| High | Medium, a finer picture (2.5 pixels per point), more land, whole trees further off, deeper grass, stones and leaves underfoot, contours on near trees; and since commission 14 the new light: sun shadows from the foot of the grass to the hills, shade where things meet, beams, mist, lamps and fires that throw light and shadow, shadows of clouds, the real land out to the horizon, eyes that grow used to the dark |

Prefer what costs little per pixel: colour, fog and steps are free; a full-screen pass is one texture read per pixel
per tap. Measure with `python3 tools/bench.py fallback low medium high rooms`.
