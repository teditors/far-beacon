# Commission 18

The brief (`COMMISSION.md`): one world. Newest first.

## Ideas for later

- **A cat for the traveller** (Andrew, in the brief of 18: he *may* like it, and not now). From a pet shop in a town, or an orphaned kitten found on the road, that comes along from then on. `TAMELY.friend` (`rules/beasts.js`, `rules/wildlife.js`) is the place for it: an animal that goes with you is `c.friend` there. The model exists (`view/housebeasts.js`).

## C18.2 The map's two mistakes

**What it is.** The two things that were wrong with the map, mended simply, before the map itself is made anew (next).

- **Opened in a town, the map shows the country with the town in it**, and you in its streets, or in the house you are in. It opens near; pinching out goes on to the whole world without a break. A town you have walked in is drawn to scale, with its houses and doors; one you have only seen or been told of is a mark and a name.
- **"Reveal the whole map" reveals the whole world**: every country and every town, in a world of any size, and the same from a street, a room or a cellar.
- In god mode a tap on a town goes to the street that was tapped.
- Traps that have not been found are no longer on the map of a level. (They always were. Nobody had said.)

**How.** `rules/chart.js`: a *chart* is a country or a town made light. For countries nobody has been to, the world is copied, the copy makes them, a few in each frame, they are charted, and the copy is thrown away. So nothing is kept but the charts (about half a megabyte for the largest world), the save grows by a line for each town, and the map cannot be wrong, as it is made by the
same rules that make the land. A 7 by 7 world takes a fifth of a second here.

**Something found on the way.** *Which towns there are depends on the order you visit the countries in*: a new town avoids the names of the others, and leans away from peoples that have many towns already. So two players of one seed could find different people in the same far village. That is fair enough in itself, but a map of the whole world would have been wrong by the time
you got there (10 of 229 countries). So once the whole map is known, what it says is kept (`s.mapped`), and each town is founded as the map has it, whichever way you come.

**How it is held.** `tests/chart.test.js`: 40 worlds of five sizes, charted, and then visited in another order: every tile, height, road, place, landmark, street, house and door is what the map said; looking changes nothing in the world; a step in the street or through a door is that step on the map.

**Switch** none: the old way was a mistake. `onemap` comes with the new map.

## C18.1 Super Feline Mode goes

**What it is.** The mode is taken out, all of it: the words, the faces, the foes, the sounds, the splash, the cat's eye, the kibble, the songs, its checkboxes, the one world in fifty that rolled it.

**What it changes in play.** Nothing in an ordinary world: twelve scenes photographed before and after, on High, with the clock and the dice held still, are the same to the last pixel. **A saved feline world loads as an ordinary one**, with its land, towns, people, things and home as they
were, under their plain names: the mode never was anything but words and looks, so there was nothing to translate. Seeds that used to roll it make the same land as ever. `tests/snapshot.json` is untouched.

**The cats that stay.** The dogs and cats of the towns were drawn in the mode's own file (`catfoes.js`), and the paw prints on the ground came from its splash. They live in `view/housebeasts.js` and `view/beasts.js` now, the same models (18 animals in four towns compared, point by point).

**What it saved.**

| | v0.29 | now |
| --- | --- | --- |
| The page | 3768 KB | 3353 KB (11% less) |
| The page as it is sent, packed | 1289 KB | 1150 KB |
| Source | 32 files, 517 KB | gone |
| Memory on High, two worlds, on average / at most | 232 / 351 MB | 230 / 347 MB |
| First sight of the game, here | 2.1 s | 2.1 s |

So the page is smaller, and **memory and start hardly move**: what was not used was never built. What is really saved is work. Every line written from now on needs no cat's version, and the longest list of words in the project is gone.

**How it is held.** `tests/plain.test.js`: seven saves of v0.29, frozen before anything was touched (a feline world that was asked for, with a home and a shelf; one that rolled it; one that refused it; a Grand Tour; a village, a town and a city), each with a digest of what it was, written by v0.29 itself.
The browser test loads the feline one through the menu and reads the screen. The last three are for the ground of this commission: those towns have to stay as flat as they are.

**Kept as history**: this journal, the changelog, and the pictures in `docs/look/feline/`.

**Switch** none. `felineroll` is gone, and for now there is no switch at all.

# Commission 17

**On merging (v0.29):** Andrew merged all of it. The five switches (`storeys`, `works`, `corners`, `marks`, `wander`) went, with every check of them. An old save keeps its towns as they were founded: no new kinds of building, no kind of town, no marks on its land, as what a world was made with is written in it. What is new in it is
the camera, and that it can be turned to wandering from Settings. The brief itself (`COMMISSION.md`) can be had from the commit `2f9bde6`. **Not yet done by anybody**: listening to it, and saying how a stair feels on the phone.

The brief (`COMMISSION.md`): go inside, and look up. Newest first. Finished and merged.

## Summary of commission 17

One can go in, and up. Every people's great building is inside what it promises outside, floor over floor, to a roof with a view. Each people has four more things to build, its marks on the land, one wonder that is seen from a long way off, and something under its towns.
Half of the towns are now of a kind (hamlets are not: 54 of 105 larger places in thirty worlds). There is a way to play that wants nothing of you, a tour past everything there is, a sketchbook that fills by itself, and a camera.

| Piece | What you see | Switch | Commit |
| --- | --- | --- | --- |
| C17.1 | floors, stairs, galleries, roofs; the cathedral one can climb | `storeys` (new worlds), merged in v0.29 | `afe9d58` |
| C17.2 | Wandering: no thirst, no cold, no quest, nobody means you harm | `wander`, merged in v0.29 | `afe9d58` |
| C17.3 | the other five great buildings, inside and up | `storeys`, merged in v0.29 | `afe9d58` |
| C17.4 | twenty-four more things to build, four for each people | `works` (new worlds), merged in v0.29 | `fe8b018` |
| C17.5 | milestones, bridges, old houses grown over, six wonders, six undergrounds | `marks` (new worlds), merged in v0.29 | `a99b351` |
| C17.6 | the Grand Tour | `wander`, merged in v0.29 | `a99b351` |
| C17.7 | the sketchbook | `wander`, merged in v0.29 | `a99b351` |
| C17.8 | a picture to keep, at the hour you like; Quiet | `wander` (Quiet), merged in v0.29 | `a99b351` |
| C17.9 | harbours, rivers, courts, gardens, long walls, landing grounds; benches | `corners` (new worlds), merged in v0.29 | `06c017f` |
| C17.10 | looked at by somebody else: fire that burns, floors that hold still, animals whose ears tell the truth | none | `34b1b58` |
| C17.11 | the buttons stay in a Grand Tour, and come back when put away | none | `064d2bb` |

**The outside test**, held by agents who had never seen the game, on pictures with nothing on them but a number or a letter (`tools/insides.py`):

| | Which inside belongs to which outside | Whose it is |
| --- | --- | --- |
| Rounds 1 and 2 (one judge, the same places in other colours) | 12 of 12 | 12 of 12 |
| Round 3 (a fresh judge, other rooms, higher up, and in black and white) | 6 of 6 | 6 of 6 |

All sure. Round 2 proves less than it seems, as the judge said, having seen the same rooms in round 1. Asked where they would most like to walk in, one said the great garden and one the cathedral, each with the other as second.

**The three naming tests that commission 16 left** (`tools/naming2.py`):

| | Wanted | Got |
| --- | --- | --- |
| Whose chair, table, bed, chest or lamp is this | 8 in 10 | 30 of 30 |
| What has befallen this town | 8 in 10 | 15 of 15 |
| In which mood is this animal | 8 in 10 | 16 of 21, and 21 of 21 after mending (another judge) |

Take a little off all three: the judges noticed that each answer comes equally often and used it for the doubtful ones. The town of the last families was the hardest of the conditions ("could pass for ordinary towns"), and *wary* against *curious* the hardest of the moods.

**Measured**, drawn in software here.

| | v0.28 | now |
| --- | --- | --- |
| Low, a frame / a build of the scene | 166 / 1128 ms | 177 / 1189 ms (+7%) |
| Medium | 191 / 1261 ms | 193 / 1294 ms |
| High | 445 / 1828 ms | 447 / 1762 ms |
| Things drawn at once: Low, Medium, High | 233, 283, 377 | 281, 333, 426 |
| Memory on High over three worlds, on average / at most | 244 / 329 MB | 246 / 352 MB, not growing |
| A save | 66 KB | 67 KB |
| The page | 3.2 MB | 3.8 MB |
| The bot, 300 worlds, two sets | 70 and 65 wins | 72 and 69 wins |

That is 45 and 47 in a hundred.

**From Andrew**: "In grand tour mode I lose the menu and other buttons." Mended in C17.11. Then a benchmark on High, below. What I would still like is to hear whether going up a stair feels right on the phone, since I have only climbed them in pictures.

**On his phone** (Pixel 11 Pro XL, High, his report of C17.11): 16.7 ms in the middle everywhere, and inside every limit of the brief for frames. *Before* is his last report of commission 16.

| Scene | 95% | worst | >34 | cost | cost before | flat | flat before | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.8 | 42 | 0% | 34.3 | 34.3 | 22.1 | 22.7 | 359 | 1.64M |
| Forest, morning | 16.8 | 42 | 0% | 33.7 | 36.5 | 19.9 | 22.3 | 423 | 1.40M |
| Evening, far sight | 16.8 | 33 | 0% | 30.6 | 34.5 | 18.4 | 19.2 | 392 | 1.30M |
| Storm | 16.8 | 42 | 0% | 28.5 | 31.6 | 16.2 | 17.3 | 402 | 1.18M |
| Green land, day | 16.8 | 33 | 0% | 37.7 | 42.1 | 26.1 | 26.9 | 434 | 2.49M |
| Green wood, rain | 24.9 | 33 | 0% | 38.7 | 42.2 | 28.6 | 30.1 | 356 | 2.21M |
| Town, day | 16.8 | 33 | 0% | 33.1 | 35.5 | 19.2 | 21.1 | 490 | 2.24M |
| Town, night | 16.8 | 33 | 0% | 36.3 | 37.7 | 24.7 | 26.7 | 529 | 2.38M |
| Town, on foot | 25.1 | 67 | 3% | 33.3 | 35.3 | 19.8 | 22.1 | 498 | 2.34M |
| A room | 16.8 | 34 | 0% | 29.2 | 28.0 | 12.7 | 13.6 | 173 | 566k |
| A dungeon | 16.8 | 17 | 0% | 17.6 | 21.0 | 7.5 | 8.2 | 68 | 239k |
| A feast in the square | 16.8 | 33 | 0% | 38.6 | 40.5 | 25.1 | 26.3 | 573 | 2.56M |
| A full inn | 16.8 | 33 | 0% | 31.1 | 31.2 | 16.2 | 16.9 | 163 | 711k |
| Inside a great building | 16.8 | 42 | 1% | 28.8 | new | 15.4 | new | 132 | 836k |
| From its roof | 16.8 | 33 | 0% | 38.5 | new | 25.7 | new | 598 | 2.91M |

Over the thirteen scenes that both reports have, a frame costs 32.5 ms, where it was 34.6, and 19.7 flat out, where it was 21.0. The two new ones hold as well: inside the cathedral, and on its roof with the whole town below. *Town, on foot* has 3% of slow frames, and 2% before (reports have given it 0 to 3 since commission 15).
In the open land, the wood and the storm the one worst frame was 42 ms, where it was 25. The first picture came after 4.7 s, where the last report had 3.6 and two before it 4.9 and 5.3. The brief wants it no later than before, and one report cannot say; here the page of v0.28 and this one start equally fast, six times each.
476 models, 215 textures, heap 468 MB (548, 344 and 497). Green wood (28.5 flat out), saved by leaving out: trees and plants 11.8, half the points 5.4, grass 3.4, air 3.1.

**The three best.** The people of the glass have a wood indoors, and one climbs the tallest tree in it until one's head is outside the glass. The Grand Tour, which knows nothing of what it shows but reads it from the content, so that whatever is added later is on it by itself. And the sketchbook, whose pages are drawn
from the very things one stood before.

**Still weak.**
- **An ordinary house still has one floor.** The brief allowed it an upstairs or a cellar, and I built the towns instead. What it would take is under C17.10.
- No town in terraces and no monastery (C17.9 says why).
- Low draws a fifth more things at once than it did, though it takes only 7% longer here.
- The town of the last families is still quiet rather than sad.
- An animal asleep lies like a loaf with its legs gone into the ground. It reads (3 of 3), but it is not curled up. The wolves show their teeth in every mood.
- The dance floor of the Afronauts is dull in the two grey palettes, and the great hall of the burghers a little empty when nobody dines there.
- I have not heard a note of it, as before.

**What 18 should know.**
1. **A plan is letters.** A building with floors is a list of little maps (`content/halls.js`, `content/works/`). Floors in mid air, stairs down from the door, broad ramps, sunken floors and roofs under the open sky all work today: the hanging people and the insides of the cliff people are plans, not engine work.
2. **The ground of a town is one flat sheet.** That is the one thing in the way of a town that is a cliff. C17.9 says what it takes. Do it first, and on one town.
3. **A town that walks** needs only its place in the region to follow from the day: a house is found by its town and its door, never by where the town lies. What stands in the way is the road that leads there and the map that remembers it. I have not tried it.
4. **What turns is cheap** (one matrix each), so a skyline of sails can be had. What is transparent is not cheap.
5. **A new people comes with eight things**, in "How to add a culture": its look, its habits, a great building with its inside, four things to build, its marks and one wonder, its underground, what stands between its houses, and its words. The Tour, the sketchbook, the Almanac and the picture take it up by themselves.
6. **Look at the thirty mixtures from within, and early** (`tools/mixes.py`). A people that keeps to itself never shows what breaks when another's hands are let in.
7. **Hold the outside test at the thin slice**, not at the end. The judges named the right people every time, but their asides (brown fires, a floor in two colours) were things I had looked at and not seen, and it took their 16 of 21 to show that a fox's mood had never reached its ears.

**Twenty days in the great buildings** (`DAYS=20 node tests/storeys.test.js folk`): 57,460 looks at who is there and where, in 36 buildings. Nobody in a wall, nobody in anybody's place.

**Pictures** in `docs/look/c17/`: `great-buildings` (outside, twice inside, and the view from the roof), `mixtures-inside`, `twenty-four-more`, `kinds-of-town`, `six-wonders`, `sketchbook`, `grand-tour-map`, `animals-moods`.

## C17.11 The buttons come back

**From Andrew**: "In grand tour mode I lose the menu and other buttons."

It was Quiet (C17.8), the eye at the end of the buttons, and wrong three times over. The eye showed in ordinary journeys too, where a touch did nothing one could see but was remembered; so the next Grand Tour began with everything put away. It was kept for good, in every world. And the only way back was a faint eye.

- The eye shows only to a wanderer, where it does something.
- Quiet belongs to the game in hand: a new world, or the page opened again, has all its buttons.
- While it is quiet the eye says **Show buttons**.

The eye showed because its style bore the name of the old script's signs (`.sign`), which are always drawn; and the signs in the Notebook had been drawn smaller for the same reason. The two buttons now have a name of their own (`.toolsign`). The browser test does all of the above.

**Switch** none.

## C17.10 Looked at by somebody else

**What it is.** The brief asked for judges who had never seen the game. They passed everything but the moods of the animals at the first try, and said what looked wrong besides. What came of that, and of the tools made for it:

- **The great fires of the daykeepers burn.** They were brown cones by day; now they lick and throw sparks, like every other fire in the game.
- **Floors hold still.** In the attic of the town hall a black floor and a brown one flickered through each other, 3 mm apart. `tools/shimmer.py` now looks for such places in every great building and all twenty-four others, and found a few more.
- **There is a floor under every stair.** In the windmill, the crane and the round house of the sky one saw grass there.
- **The cathedral can belong to finders' hands.** A cathedral whose weathervanes were made by the finders did not open at all: a vane was chosen by half a number. `tools/mixes.py` goes into all 180 buildings of the 36 peoples and mixtures; nothing else broke.
- **Foxes, boars and deer say what they feel with ears and tail**, as wolves did. The line that gave it to them ran before they were there, so since C16.9 a curious fox never lifted its tail. Wolves about their business have their nose to the ground, and lie down with it on their paws.
- The map says what the small gold ring is: something great that you have seen.

**Left out: an upstairs in ordinary houses.** What it would take: only houses of 4 by 3 and more have the room (a stair eats three tiles, and beds and table are placed by their people's own habit); a boxed stair and a second sheet in `layoutOf` for new worlds; the room drawn with a hole in its ceiling, and the one above with a hole in
its floor; the outside's windows where the upper floor has them; the family asleep upstairs, so that their day leads over the stair; and the tests of C17.1 over all of it. `halls/kit.js` has every part. It is a good first piece for whoever wants to learn how the floors work.

**Switch** none.

## C17.9 Kinds of town, and what stands between the houses

**What it is.** About half of the villages, towns and cities are now of a kind, each for the peoples whom it suits. One is told so on walking in, and the elder has a word about it.

- **A harbour**, brimful, with boats moored in it and a light at its far corner. In the desert too, and there it is best: the nearest sea is a long way off, and nobody seems to mind.
- **A river through the town**: footbridges to lean on, and a street that crosses it between houses, which stand on the bridge itself on brackets over the water.
- **A court**: an arcade round the square, each people's own arch (round, stepped, leaning, of struts), one walks under its roof and looks at a garden in four beds.
- **A garden suburb**: a hedge about every house, trees in the corners, one path in.
- **A long wall** that goes right through and never went round anything, all doors for the finders, all broken tile for the people of the curve. What is written on it can be read, one thing after another.
- **A landing ground**: the square painted in rings, lamps in the ground, kept free for the next ship.

**In every town**: places to sit, two to six, their backs to a house, each turned to something: a fountain, a statue, a tree, the water. **Sit down here** and half an hour goes by, and one sees something small. Each people's bench, statue and fountain is its own: the goose who gave the alarm, somebody of stone who watches the days,
she who found the way here by ear, the first bean, a thing nobody has said what it is, a horse made of ladders and a barrel. Where there is no wall, a stone in the ground is worth reading.

**What it changes in play.** One goes round a hedge. Nothing to win.

**How.** `content/towncorners.js`; `rules/towncorners.js` keeps the ground free before the first house is set and works out the rest afterwards, never stored. Nothing is put down that would cut anything off: it asks each time, and `tests/corners.test.js` asks again in 500 towns. `view/folk/corners.js` draws it: shapes by the bones, surfaces by the skin,
so towns of two peoples have it too. `python3 tools/corners.py quay:burghers:high,court:curves:arch out.jpg`.

**Choices.** The water is brimful, not sunk, as the ground of a town is one flat sheet and cannot be cut into.

**Left out.** A hill town in terraces, for the same reason: rules and view both take a town for flat, so do the townsfolk's feet, doors and shadows. What it would take: a height for each tile in the town's record, `groundAt` in place of 0 wherever something is set down, retaining walls and steps along every edge, and doors that ask for the height
before them. It is commission 18's first job if it wants cliffs, and the storeys inside (C17.1) already show how one walks up. Also a monastery: the court is the nearest thing to it.

**Switch** `corners` (new worlds; old ones keep their towns). **Commit** `06c017f`.

## C17.8 A picture to keep, and Quiet

**What it is.** The camera button stops the world. A slider takes the light from dawn through noon to the stars; the sky can be cleared, misted, or given the land's own storm; one can go nearer. "Take it" shows the picture, as one sees it or in ink and wash, with the town's name and the day beneath,
and "Keep it" saves it to the phone. **Quiet** (the eye, for wanderers) takes everything off the screen until one touches it.

**What it changes in play.** Nothing at all: the hour and the sky are only the picture's, and are put back.

**How.** `view/picture.js`; `V.pose` in run.js holds what the picture asks for, so the state is never touched.

**Switch** `wander` (Quiet); the camera is everybody's. **Commit** `a99b351`, as are C17.6 and C17.7.

## C17.7 The sketchbook

**What it is.** What one looks at, one draws. A page for every people, for every building worth a page, every mark and wonder, every stair down, and each people's town: ink and wash, on paper, by the light of the hour it was seen in, with a line underneath in the traveller's own hand. A great building's page is in two halves,
**as it looks outside and as it is cut open**, floor on floor, with small people in it. The Notebook opens on it for a wanderer. What is still blank shows how many there are and not what they are.

**What it changes in play.** Nothing to do for it and nothing to win. Looking is enough.

**How.** `rules/sketchbook.js` says what has been seen (at most 40 bytes a page in the save: what, where, when), `content/sketchbook.js` has the words, `view/sketchbook.js` draws the page afresh from the very same models as the world, through one shader that makes ink of the edges and wash of the light. No pictures are stored. `tools/sketches.py` prints any page.
Pages come of the content, so commission 18's peoples and buildings have theirs already.

**Weak.** The great wheel is drawn without its seats, which are hung on it only while it turns.

## C17.6 The Grand Tour

**What it is.** One button on the very first screen, and a third choice when a world is made. A world with **every people in it**, each in the land they like best, and one great road by them all, from the first town to the last. It goes from people to people: first
their own city, then the wild country beside it with their wonder in it, then a town that something has befallen, and then, on the border, the town where they and the next people met: by marriage, by conquest, at a market, or one in what the other left. At the very end
is a town where it ought not to be. With six peoples that is 17 towns in a world of 5 x 5, a fair walk apart (the middle one 56 tiles). You have a road book, so that the road and its towns are on the map from the first day; the Notebook lists the towns in order; each town tells
the way to the next.

**What it changes in play.** Only worlds that are asked for. It is a wanderer's world from the first screen and from the choice of ways.

**How.** `rules/tour.js` plans all of it from the seed before any land is made. It counts peoples, ways of meeting and conditions in the content, and so the size of the world too: **commission 18's peoples will be on it by themselves**, twelve of them in a world of 6 x 7. Who lives where does not
hang on races there (there are only ten). A kind of country belongs to one people, so hamlets and marks agree with the towns. The road finds the easiest way over the land, round mountains and water, and enters each town by its gate. In the save: the towns' ids in order (`world.tour`).
`tests/tour.test.js` asks 25 tours for everything above, counted from the content too. The largest save is 580 KB, made in under 0.4 s.

**Choices.** No sea on it, and no rare people who never fell: a tour should keep its promises. A town that something has befallen is one of its own people alone, so that one thing is seen at a time.

## C17.5 Out in the country

**What it is.** You have not met anybody yet, and you already know something about them.

- **Marks**, five for each people, beside the road or out in the wild: a signpost with seven arms, a chair for the weather house, a stile; a stone for one day of the count, a step for a fire, a tree kept for its shade; a glass bell over one small flower, white hives that hum, a cup
  for the rain; a mast with a gold ear, a signpost that gives the way home in thousands of years, a stack of speakers as high as a house; a bench shaped like a lizard, an arch that leans, a frog one drinks from; a door that stands by itself, a man made of pans, a bath full of flowers with its tap dripping, an armchair at the top of a ladder.
- **Ruins of their own**, grown over: a mill, a temple, a glass house left open, a landing pod, a row of chimneys, a heap. The lost people's are as they were.
- **One wonder for each people**, far from any town and seen from a long way off, at least one in every world and seldom all: a great bridge over dry land, waiting for its river; a serpent of stone in three rings round a hill of stairs; the first tree, that went through the roof of the first dome; a golden
  groove standing on its edge, as high as a hill, that plays in a west wind; a dragon of broken tiles, asleep; and a great wheel of other people's things, whose seats go round. Seen, it has a gold ring on the map. People in towns tell which way it is.
- **What they have under their towns**, by a stair in the street, all of it lit and nobody there who means harm: a cellar with a copy of every letter ever written to the sea; the way the sun goes at night; the garden beneath the garden; the ship they came in, with a floor to dance on;
  a cellar that is the inside of a whale; and the rooms where everything lost goes, the umbrellas together, and the single gloves.

**What it changes in play.** Nothing to win. Marks stand off the road and are walked round. Dungeons are where they were, and as they were.

**How.** `content/marks.js` and `content/folkdeeps.js`; `rules/marks.js` works out what stands where from the seed, so nothing is in the save but which have been told of; `view/folk/marks/` draws them with the same materials as the houses. A wonder levels the land about itself, gently. To look at them:
`tools/marks.py`, `tools/deeps.py`, and the gallery's `mark-<id>-<land>`.

**Choices.** What the golden groove is, is not explained. The dragon does not wake.

**Switch** `marks` (new worlds). **Commit** `a99b351`.

## C17.4 Twenty-four more things to build

**What it is.** Each people builds four more kinds of house because it is that people, each with an inside worth going into and somebody in it doing something.

- **The burghers**: a windmill whose sails and stones turn, with a walk round it; a crane worked by somebody walking uphill in a wheel; a print shop with a hundred sheets drying; a court of twelve doors, twelve benches and twelve cushions.
- **The daykeepers**: a ball court with steps to sit on; a round house of the sky with the days cut in its wall; a house of steam; a house of one long folded book that goes all the way round the room.
- **The dome people**: a house of seeds, all drawers, with a cold room beneath; a water house; a house of butterflies; a round kitchen with one place more than there are people.
- **The Afronauts**: a songhouse; a barber's, with forty heads of hair; a house of home, where it is dark and then the stars of the other place come out; a workshop of loud things, where the building itself is strung.
- **The people of the curve**: a house of hanging strings over a mirror, and in the mirror stands a cathedral; a glassworks, hot on one side and coloured on the other; a bath with a fish as large as a boat at the bottom; a market under leaning columns, with a long bench of broken plates on its roof.
- **The finders**: a museum of what nobody knows the use of (one will know most of it); a theatre in an upturned boat; a house that lends, with the shape of each thing painted behind its nail; and twelve bathtubs, no two from the same people.

**What it changes in play.** Nothing but where one can go. A village has one or two, a town two or three, a city four and more, a hamlet perhaps one. Cities have one or two houses fewer for it. A town of two peoples builds some of either's, each whole.

**How.** `content/works/` is written just as `content/halls.js` is, and everything that reads the one reads the other. `rules/works.js` says which a town has, and writes it in the town's record as it is founded. The drawing kit for them is `view/folk/works/kit.js`.
A pool, a mirror or a way down to a cellar is drawn under the ground by a part called `deep` (`folk/halls/room.js`): it is drawn first, with a hole over it that has a depth but no colour, so that the town's ground does not cover it. `gen.work` puts one kind in every town, to look at it: `python3 tools/look.py`, views `windmill!11` (from the street at eleven) and `windmill@1;4;5;0;0;11`.

**Choices.** The mirror is not a mirror: a true one would draw the room twice. What stands in it is built upside down beneath the floor, which nobody would do who had a choice, and is how it was really done: hung upside down, and looked at in a glass.

**Switch** `works` (new worlds). Old saves keep their towns. **Commit** `fe8b018`.

## C17.3 Every people's great building

**What it is.** The other five have the inside that their outside promises, each quite another thing to climb.

- **The daykeepers**: under the pyramid a low hall of twenty painted days, and within it, as the real ones have, an older and smaller temple with its colours still on. One comes out at the top between two bright houses beside a fire that is never let go out.
- **The burghers**: a town hall of six floors, all of it in order. A scale one could weigh a cow in, a council hall under a ceiling of painted squares, a gallery for the pipers, an attic with last year's giants and the dragon, the clock from behind (the hands go round the wrong way), and the bell.
- **The dome people**: a wood under glass, as light as out of doors, with the real sky and town round about it. Up a stair round the tallest tree to hanging bridges between the crowns, to the top of the leaves, and out through the glass on to the bubble.
- **The Afronauts**: they never moved out of the ship. One walks in *under* it, between its legs; the ramp is down. A round hall with a floor lit from below and a ball of mirrors, a ring to look down from, a bridge with all the stars hung in the middle of the room, and the deck between the fins.
- **The finders**: a heap about a ship's mast, with a stair of old doors. At the bottom everything is sorted, by colour, once round the rainbow. Over that one table goes all the way round. Then a room whose corners are the best corners of four other peoples' houses; an upturned boat; and at the top a nest woven of oars and ladders, the highest place there is to stand.

**What it changes in play.** Nothing but where one can go. Townsfolk use all of it: they weigh and wind the clock, garden, dance, sort, sit down to table together, and look out from the top.

**New for a plan** (`content/halls.js`): `glass` (under a roof one sees the sky through), `under` (beneath it but out of doors), broad stairs, steps, turning things (`folk/halls/turning.js`), and a seat that somebody's task is done in is nobody else's.

**Found on the way.** The upturned boats on finders' houses had been drawn inside out since commission 15, which is why they were black. The people who never fell have no such building: they build in a stone of their own. A second world of the same seed with other people in it was given the first one's rooms; no longer.

**Switch** `storeys`, as below. **Commit** `afe9d58`.

## C17.2 Wandering

**What it is.** A second way to play, offered beside the first when a world is made ("A journey" or "Wandering"), and in Settings for a world already begun, for good. Nothing harms and nothing hurries: no thirst, cold, wounds, illness, fights, bad ground, no one
following, no losing your way. Beasts look up and let you be. The meters are gone from the screen, and where the goal was it says where you are. The map has a row of the towns you have been to: one tap, and you are there, whether you stand in a house, down a stair or on a roof.
Everything else is as it is, the great trouble too, for whoever cares to mend it. It is not god mode: walls are walls, and the world is not marked.

**Choices.** A wanderer can hold their breath for as long as they like, so that the floor of the sea is one more place to look at. One steps off an edge of the sky and comes down like a leaf. A beast one goes up to of one's own will may still snap, and it does nothing.
The goal is still in the Notebook.

**How.** `wandering(s)` and `spared(s)` in `core.js`; everything that would do harm asks one of them where it begins, and systems that only harm say `harm: true`. `rules/wander.js`, words in `content/wander.js`. `tests/wander.test.js` sends sixty wanderers about at random.

**Switch** `wander` (rules). State `s.wander`; old saves have none and are journeys. **Commit** `afe9d58`.

## C17.1 A thin slice: the cathedral one can climb

**What it is.** The curve-builders' great building has the inside its outside promised: a wood of stone columns that branch into a vault of leaves fourteen metres up, light in every colour through broken glass, a gallery among the branches,
a winding stair in one of the towers, and a roof one walks about on, with a bench round its edge and the whole land beneath. The window at the far end has no glass in it yet, so what one sees through it is what is there. Where the sun really is, the glass
burns, and its colours lie on the floor and creep across it through the day: cold ones of a morning, warm ones of an evening.

**What it changes in play.** Nothing is easier or harder. In worlds made from now on (`world.folk` 4) the curve-builders' towns, but not their hamlets, have it, north of the square. Its masons go up to work on the last tower, some of the town stand in the gallery, and
of an evening some go up to look at the view. In worlds made from now on the towns of the steppe can also be walked into; they had been tents, then houses with no door.

**How floors work** (`rules/storeys.js`; read this before building anything with a stair). Each floor is a sheet: an area of its own over the very same grid as the ground floor, so nothing moves when one climbs but the height. There is one rule for walking, for halls, stairs, ramps
and steps alike: from a tile one may step to the next, on whatever floor, if the two are at the same height where they meet. So there is no button for stairs and nobody can fall: an edge that does not meet is an edge one does not cross. A great building is a drawing in letters
(`content/halls.js`), and the outside, the inside, the townsfolk and the test all read that one drawing. A floor that turns out unreachable fails the test (`tests/storeys.test.js`); `tests/climb.py` walks up and down each of them in the real game, then anywhere at all.

**Choices.** A sheet for each floor, rather than one map with a height in it, because two floors lie over each other. Walls of the inside and outside are drawn apart, with the building's outside put away while one is in it, so neither pays for the other. In a town of two peoples where the old ones left ruins, the hall is the old broken one, as before.
There is no separate `insides` switch: what is drawn and what is walked on are one plan, and showing one without the other would put people in walls.

**Switch** `storeys` (rules). **Old saves** keep every town and every ground floor tile for tile (fixtures of v0.28). **Commit** `afe9d58`.

# Commission 16

**On merging (v0.28):** Andrew merged all of it. The nine switches (`customs`, `conditions`, `hidden`, `ground` in the rules, `life`, `furnish`, `motes`, `coats`, `marsh` in the look) went, with every check of them. An old save keeps its towns as they were founded, with nothing befallen and
nothing hidden, as what a world was made with is written in it; its people get their faces, furniture, markets and feasts. The brief itself (`COMMISSION.md`) can be had from the commit `c8b040b`. **Not yet done by anybody**: listening to it, and the naming tests.

The brief (`COMMISSION.md`): life, and what became of the peoples. Finished and merged.

## Summary of commission 16

The towns are lived in. People have faces, moods and things to do, and stand together; every fourth day is market day, and the inn is full after five. Each people has its own furniture, food, music, feasts and way with its dead.
To one town in five something has happened, and one in twenty has something it would rather not mention.

| Piece | What you see | Switch | Commit |
| --- | --- | --- | --- |
| C16.1 | Low and the memory given back | none | `8b39d90` |
| C16.2 | people up close, market day, a full inn, animals of the town | `life` (look), `customs` (rules), merged in v0.28 | `9a6521a` |
| C16.3 | whose chair is this: furniture of each people, rooms lived in | `furnish` (look), `customs`, merged in v0.28 | `d141719` |
| C16.4 | what has befallen them: castaways, exiles, gone rich, the last families, expecting somebody | `conditions` (new worlds), merged in v0.28 | `451eb1c` |
| C16.5 | five more palettes, each a rule | none (new worlds) | `451eb1c` |
| C16.6 | what a town hides | `hidden` (new worlds), merged in v0.28 | `451eb1c` |
| C16.7 | food, music, feasts, mourning | `customs`, merged in v0.28 | `c1a28d7` |
| C16.8 | a hamlet small and a city large, with a common | `ground` (new worlds), merged in v0.28 | `e99d5e1` |
| C16.9 | breath, sparks, dust, splashes; coats, ears and tails; steps by floor | `motes`, `coats` (look), merged in v0.28 | `e99d5e1` |
| C16.10 | wet country told from green; wooden floors that differ | `marsh` (look), `furnish`, merged in v0.28 | `e99d5e1` |
| C16.11 | feasts told of at a fire in the wilds; How to play; the whole Almanac | `customs`, merged in v0.28 | `15e057b` |
| C16.12 | nobody is anybody's double | `life`, merged in v0.28 | `cf0a4c7` |
| C16.13 | fewer stops while you walk | none | `5730826` |

**Measured**, drawn in software here, turn about on one machine.

| | v0.26 | v0.27 | now |
| --- | --- | --- | --- |
| Medium, the land / a street | | 137 / 162 ms | 127 / 160 ms |
| Low, the land / a street | 115 / 138 ms | | 117 / 136 ms |
| Fallback, the land / a street | | 28 / 38 ms | 29 / 38 ms |
| Medium, what the people add to a feast / a full inn | | | 7 / 13% |
| High, the same | | | 0 / 27% |
| Memory, High: first world, its town / third world, its town | | 377 / 592 MB | 326 / 329 MB |
| The page | 2.5 MB | 2.8 MB | 3.1 MB |
| The bot, 600 worlds, four sets | | 278 wins | 269 wins |
| Doubles in a town of thirty | | 12 | 0 |

The bot by set, v0.27 and now: 69 and 70, 74 and 72, 70 and 71, 65 and 56. That is 46.3 and 44.8 in a hundred, a point and a half less, nearly all of it in the last set. Three sets of four say nothing has changed; I have not looked for
a cause in the fourth.

`tests/snapshot.json` has not changed: what is new is rolled beside what was there. Saves of v0.25, v0.26 and v0.27 load, and keep their towns, their peoples and their four palettes.

**From Andrew**: two benchmarks on his phone. The first, on Medium, showed stops in the town on foot and in the full inn, whose cause was found (C16.13). The second, on High, holds every limit: 16.7 ms in the middle everywhere, at most 2% of frames over 34, the dearest `flat` 30.1, and
the first picture after 3.6 s (4.6 before).

**The three best.** The castaways: a town hall up a tree, and nobody in a hurry to be rescued. The furniture, by which you know whose house you are in from any one thing in it. And a feast come upon after dark, with its lanterns over the square,
which somebody at a fire told you of three days before.

**Still weak.**
- The naming tests (whose chair, which condition, which mood) have not been held by anybody who has not seen the game. I made the pictures, so my own eyes do not count; `docs/look/c16/` has what is needed.
- I have measured the music and the sounds, and not heard them.
- A stranger in the crowd is simply there when the clock moves on, or gone.
- Nobody carries a table through a door, or quarrels out loud. What stands on the shelves is still everybody's.
- The town of the last families is quiet rather than sad.
- The beacon's light is as it was, and there are no spells in the game to draw.

**What I would do next.**
1. The end of the game: the beacon, and what the land looks like when it is lit. It is the one great moment that has never had a piece of its own.
2. Strangers who arrive by the road and leave by it.
3. Conditions and secrets that touch each other's towns: exiles whose old home you can visit; a caravan between two feasts.
4. Ears: an hour of Andrew's listening, and then the instruments again.

**Pictures** in `docs/look/c16/`, on High: `people-then-and-now`, `rooms-then-and-now`, `whose-chair`, `conditions`, `palettes`, `feasts`, `animals-moods`, `green-and-wet`.

## The whole game, as it is now

*Commissions 14 to 16 were one thing in three parts, so here is a page on the whole.*

**What it is.** You walk, in the first person, through a country that has never existed before, looking for what was lost and carrying it to where it belongs. Water is what you think about first. The land is worked out from a number: two to seven lands
across, nine kinds of country, about seven towns, a great trouble and some smaller ones, and a vanished people whose 36 signs can really be read. When you die the world stays, and somebody else sets out in it and finds what you left.
It plays without a hurry: time passes when you do something. It fits in one page of three megabytes that asks for nothing from anywhere.

**A new player's first hour.**
- *Five minutes*: choose somebody to be. A field, a wind, smoke on the horizon. A meter that says water.
- *Fifteen*: the first animal. It has seen you, and its ears say what it thinks of it. You find out that backing away is an answer.
- *Twenty-five*: a town, known by its roofs before one is in it. Somebody tells you what is wrong with the land; somebody else will not stop talking about clocks. With luck it is market day.
- *Forty*: night, a fire, a sign over a spring that you have now seen twice, and a guess at what it means.
- *Sixty*: too little water and one hill too many; or a cellar with a stair in it. Most first travellers do not come back. The second one starts with the first one's map, and that is when it takes hold.

**What holds it together.** Everything is a story one may leave alone. The peoples are each a little too fond of one thing. Trouble can be seen coming, and there is more than one way out. What one learns stays learned.

**Where it is still thin.**
- *The ending.* The relic is carried home, the beacon is lit, there is a page to read; the land itself hardly notices.
- *The first ten minutes* explain by a page of text under Menu, and not by what happens. That page has grown long (twenty paragraphs, two more in this commission).
- *Below ground* there is less than above: levels have looks, but nobody lives in them, and the peoples have not been down there.
- *The sea and the other worlds* are rare, and had their last care in commission 4 and 10.
- *Fights* that do come to blows are plainer than the meetings before them.
- *Numbers*: hides, trade goods, relics, coin. There is more to carry than there are reasons to choose.
- *What it is like to hear.* All sound was made without ears.

The pieces, newest first.

## C16.13 Fewer stops while you walk

**What it is.** Andrew's report (Pixel 11 Pro XL, **Medium**, every copy of the game starts there; the build called itself C16.7, a label nobody had changed since). The middle is 16.7 ms everywhere, and twelve of the thirteen scenes have no more than 5% of frames
over 34. *Town, on foot* has 7%, and *A full inn* 5% with a worst of 83.

| Scene | middle | 95% | worst | >34 | cost | ours | flat | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 25.0 | 58 | 2% | 18.1 | 4.7 | 9.6 | 150 | 434k |
| Forest, morning | 16.7 | 25.0 | 83 | 1% | 18.2 | 5.9 | 9.4 | 180 | 455k |
| Evening, far sight | 16.7 | 33.3 | 67 | 3% | 17.2 | 5.6 | 8.1 | 156 | 339k |
| Storm | 16.7 | 24.9 | 58 | 1% | 17.3 | 6.2 | 7.8 | 119 | 385k |
| Green land, day | 16.7 | 33.2 | 50 | 1% | 24.2 | 6.8 | 11.8 | 239 | 724k |
| Green wood, rain | 16.7 | 33.4 | 50 | 2% | 23.5 | 6.6 | 10.9 | 188 | 635k |
| Town, day | 16.7 | 33.4 | 67 | 4% | 20.3 | 7.1 | 10.0 | 329 | 786k |
| Town, night | 16.7 | 33.4 | 58 | 3% | 22.5 | 7.9 | 10.1 | 338 | 795k |
| Town, on foot | 16.7 | 41.7 | 83 | 7% | 21.1 | 6.6 | 10.5 | 327 | 835k |
| A room | 16.7 | 25.1 | 50 | 1% | 14.7 | 5.3 | 7.1 | 166 | 329k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 8.5 | 1.5 | 4.4 | 37 | 106k |
| A feast in the square | 16.7 | 25.0 | 42 | 2% | 24.4 | 7.7 | 11.7 | 529 | 1.40M |
| A full inn | 16.7 | 41.6 | 83 | 5% | 18.2 | 4.5 | 8.3 | 127 | 483k |

First picture 3.3 s. First scene again 21.5 (was 18.1). 387 models, 81 textures, heap 670 MB.

**What it was.** Not the crowd. For some seconds after you arrive anywhere the game goes on building the towns and ruins of the land around, a little in every frame; but the least it could do at a time was a whole house, which is 30 to 70 ms. It did so in v0.27 as well.

**What changes in play.** The picture stands still less often in the first seconds after arriving. What is far off comes into sight a little later.

- Houses, squares and what stands in them are laid part by part (`inPieces` in `view/kit.js`); a ruin is built in steps, and its stone painted in one of its own. Fourteen towns of all six peoples are the same to the last byte as before.
- A finished town was looked through twice for corners it could share, for nothing. Once now. Each frame gives 5 ms to building, not 10.
- Measured here on Medium: steps of over 16 ms in the inn's world 40 before, 11 now; in the street's 21 and 6. The slowest twentieth of frames while turning in the inn, our own work: 40 ms before, 25 now.
- The benchmark's button says which level it will measure, and its report takes the piece's name from this journal.

**Left**: a barrow and a beast's den are still built in one go (30 to 45 ms, once each). **Switch**: none, as nothing looks different.

**Confirmed on High** (Andrew's second report, the same phone, C16.13). `Flat before` and `>34 before` are from the last report of v0.27.

| Scene | middle | 95% | worst | >34 | >34 before | cost | ours | flat | flat before | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 16.8 | 25 | 0% | 6% | 34.3 | 6.7 | 22.7 | 24.4 | 354 | 1.60M |
| Forest, morning | 16.7 | 16.8 | 25 | 0% | 3% | 36.5 | 8.1 | 22.3 | 20.5 | 420 | 1.48M |
| Evening, far sight | 16.7 | 16.8 | 25 | 0% | 0% | 34.5 | 7.2 | 19.2 | 19.1 | 367 | 1.26M |
| Storm | 16.7 | 16.8 | 25 | 0% | 0% | 31.6 | 6.9 | 17.3 | 17.3 | 344 | 1.09M |
| Green land, day | 16.7 | 16.8 | 25 | 0% | 4% | 42.1 | 6.3 | 26.9 | 26.7 | 393 | 2.48M |
| Green wood, rain | 16.7 | 25.0 | 50 | 0% | 0% | 42.2 | 7.4 | 30.1 | 30.0 | 319 | 2.15M |
| Town, day | 16.7 | 16.8 | 33 | 0% | 5% | 35.5 | 7.6 | 21.1 | 21.3 | 522 | 2.40M |
| Town, night | 16.7 | 16.8 | 33 | 0% | 0% | 37.7 | 8.2 | 26.7 | 27.2 | 513 | 2.34M |
| Town, on foot | 16.7 | 25.1 | 67 | 2% | 2% | 35.3 | 8.4 | 22.1 | 22.6 | 474 | 2.29M |
| A room | 16.7 | 16.8 | 33 | 0% | 0% | 28.0 | 5.2 | 13.6 | 13.6 | 164 | 551k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 0% | 21.0 | 1.9 | 8.2 | 8.3 | 65 | 226k |
| A feast in the square | 16.7 | 16.8 | 42 | 0% | new | 40.5 | 9.2 | 26.3 | new | 531 | 2.40M |
| A full inn | 16.7 | 16.8 | 33 | 0% | new | 31.2 | 5.9 | 16.9 | new | 134 | 767k |

Mean cost 34.6. First picture 3.6 s. First scene again 35.2 (was 34.3). 548 models, 344 textures, heap 497 MB. Green wood (30.0 flat out), saved by leaving out: trees and plants 12.8, half the points 5.3, grass 3.5, air 3.1. Town by day (22.1): trees and plants 4.3, air 3.7,
half the points 2.7.

**What it says.** Everything the brief asks of the phone holds: 16.7 ms in the middle everywhere, no more than 2% of frames over 34, no freezes, and nothing `flat` above about 30. Drawing costs what it did, within a millisecond, but for the forest morning, which is 1.8 dearer (and still far from the
limit). The slow frames went: the open land and the town by day had 6 and 5 in a hundred. A feast with all its people is cheaper than the green wood, in which it is still the trees. It is one run, and one differs from the next.

---

## C16.12 Nobody's double

**What it is.** In a town of thirty people, twelve were the doubles of somebody else: the same face, skin, hair, coat and all. It had been so since the people of v0.21, and nobody had counted. A person's look
is worked out by asking their number many questions, and the way it was asked made all the answers hang together. Now each question has an answer of its own: no doubles.

**What changes in play.**

- **New worlds**: everyone is somebody. A white beard under a fur hat, a hooked nose, a square jaw, one who frowns and one who is pleased.
- **Older worlds**: the people you know keep their colours, hair and clothes, and get faces of their own.
- Faces differ more than in C16.2: how broad and how long, the jaw from pointed to square, hollow cheeks or full ones, eyes nearer or further apart, heavy brows, wide mouths and small ones, and not everybody smiles.
- **A mistake put right**: a child's straw bed on the floor could lie where the parents stand to warm their hands.

**Where.** `dressOf` and `faceOf` in `view/people.js` (`die`), `spotsOf` in `rules/residents.js`. `tests/rest.test.js` counts doubles in twenty towns. **Switch**: with `life`.

**Verdict.** Three lines of arithmetic did more for the faces than all the modelling. Look at `docs/look/c16/people-then-and-now.jpg`.

---

## C16.11 Told on the road, and kept in the book

**What changes in play.**

- **Whoever you meet at a fire in the wilds tells you of the next feast** within six days, in the words of the people who hold it, and it goes into your notebook. Until now only townspeople knew.
- **Where everyone is brother and sister, everyone's hair is one colour**, straw or copper. The clue always said so; it was not true.
- **Menu, How to play**: what ears and tails mean, what may have befallen a town, that not everything is told so readily, and feasts, suppers and burials. Super Feline Mode has words of its own for all of it.
- **On Fallback the stalls, tables and lanterns of a market or a feast are drawn.** One walked into them there without seeing them.

**The Almanac** has every menu in it now: what a room gets by its use, what else the lost people wrote, and the last page, which had been waiting since commissions 8, 11 and 13.

**Where.** `rules/customs.js` (`tellOf`, `STRANGERS`), `view/residents.js` (`kinHair`), `view/ui.js`, `content/felinevoice.js`, `tools/almanac.js`. Tests in `tests/customs.test.js`. **Switch**: with `customs`.

---

## C16.10 Left from 15: wet country, and floors

**What changes in play.** (All of it look only, so old worlds have it too, on Low and up.)

- **A wet country is not a green one with pools any more.** Dark green in the hollows, russet with sedge on the rises; tufts of cotton grass and brown rushes; irises, loosestrife and marsh marigolds where a green
  country has poppies. You can tell which you are in with your back to the water.
- **Wooden floors differ.** Among the burghers: boards, a herringbone, or squares painted on and worn off again. Among the finders no two boards were the same thing before.

**Where.** `view/land/country.js` (`marshy`, `SEDGE`), `view/land/turf.js` (`bog`: carried with "under trees" in one channel, so nothing more is read from the land's pictures), `view/folk/inside.js` (`herring`, `squares`), `inside-more.js`.

**Switches** (look): `marsh`; the floors go with `furnish`.

**Verdict.** The two countries were the oldest complaint on the list and took forty lines. The high moor, which is a country of its own, is as it was.

---

## C16.9 Breath, sparks, dust, and what an animal thinks of you

**What changes in play.**

- **In the cold you see breath**: theirs, the dogs', and your own under your eyes. An animal that means it blows, whatever the weather.
- **Sparks fly when the hammer meets the anvil.** The broom moves dust, the spade earth. A dish on the table steams. Feet throw up snow and sand, and splash in water, with a ring on it. Dust turns in the sun that
  falls through a window. All drawn shapes with an edge and two tones; they tear or shrink away, nothing is a blur.
- **Your steps sound like what you walk on**: cobbles, the daykeepers' slabs, the afronauts' plates, the domes' moss, the curve-builders' tile, the finders' boards; and indoors each people's own floor.
- **Animals have coats**: strokes of fur combed back, feathers, scales, in ink on their own colour.
- **Their ears and tails talk.** Pricked and forward: it has noticed you. Laid flat, tail up: it is warning you. Flat, and the tail tucked under: it is afraid. Pricked, with the tail high and going: it is only curious.
  An ear flicks now and then for no reason.
- The smith does not bring his hammer to supper, nor the innkeeper a tankard to bed.

**Cost.** All that flies is one mesh of 240 cards (90 on Low, none on Fallback). Whoever sends one up writes it once and the shader does the rest; with nothing in the air it is not drawn. The coats are a few lines in the
shader of the animal itself, on Medium and High.

**Where.** `view/motes.js`, `view/underfoot.js`, `view/actors.js` (`COAT`, `aMien`), `view/beasts.js` (`ears`, `lift`, `snort` in STANCE). To see the moods of a creature side by side: `tools/film.py` with `"mood"`.

**Switches** (look): `motes`, `coats`. With reduced motion nothing flies.

**Choices.** There are no spells in this game to draw, so there are none here. The beacon keeps its beam.

**A mistake put right.** A town built in another people's ruins did not know its new size, and its paving came out as nothing at all. The benchmark's own test found it.

**Verdict.** The ears do more than the fur.

---

## C16.8 A hamlet is small and a city large

**What it is.** Every town used to fill the same square of a hundred and forty metres, wall and all, so that a hamlet was a city with gaps in it. Now each takes up as much ground as its size asks for, and the land comes up to the last house.

**What changes in play.**

- A hamlet is about 90 metres across with eight small houses, a village 105, a town 125 with thirteen, and a city all of 140 with seventeen. If there is a wall, it goes round the houses.
- You come to a small town over its common, by a track with grass between the ruts, past haystacks, hives and fruit trees; in other lands firs and firewood, reeds, palms and jars, dead trees.
- A herd grazes out there, in another place each day, and lies close under the houses at night: sheep, geese where it is wet, goats where it is hot. One sheep in seven is black.

**Numbers.** 90 worlds: mean width 23, 27, 32 and 36 tiles. The test walks to every door and every free tile of every town and finds a way. Nobody lives, stands or strolls out on the common except the herd.

**Where.** `content/townplans.js` (`ground`), `rules/townplan.js`, `rules/ground.js`, `view/folk/common.js`, `view/yard.js` (sheep, geese). `tests/ground.test.js`.

**Switch**: `ground` (new worlds only: `world.ground`). Older worlds keep the towns they have.

**Choices.** The block of land a town stands on stays as large as it was, because the roads, the borders and the way in from the open land all count on it; only what is inside it changed. A town on the old cross plan is now laid out by the same rules as the others.

**Verdict.** Coming up the track to a walled hamlet is one of the best views in the game. A town and a city still look much alike in size: the block is the limit.

---

## C16.7 How they live

**What it is.** Food, music, feasts and mourning, for all six peoples, made up for them and nobody else's. Eighteen dishes, six instruments with a tune and a dance each, twelve feasts, and six ways of burying the dead. Where two peoples have married, it
is shared out: one parent's tune on the other's instrument, one's feast with the other's cooking.

**What changes in play.**

- **Feasts.** Each town has two, turn about, one every twenty days on days of its own. You hear of them on the road up to six days before, and the journal keeps the date. On the day there are lights and people from all around, a contest before noon that you
  may enter, a long table, a procession round the well in the afternoon, and dancing after dark. A contest won is worth 25 coins and lost is worth the telling; it is the same everywhere.
- **Supper.** People who know you a little ask you to sit down, once a day in a town: warmth, water, a little rest, and what they are having. It stands on the table, too, whatever they are having.
- **Music.** Each people's own, in its own town, also for the Burghers, who had none. At a feast it is quicker and has feet in it, and the dancers keep to it.
- **The dead.** Every people's graves are its own: a scrubbed stone, a small stair, a gold disc, a bell of glass, a wave of tile, a post with the best thing they ever found. Now and then there is a burial, and one may stand with them. Travellers of yours who
  lie at your home lie as the nearest town would have it, and a companion who died on the road does too, once you have told their people.
- **What one hears.** Talk in the street by the hour, more on a market day and most at a feast; the inn through its wall of an evening; a river from further off, and one that comes down between hills further still.

**Numbers.** 108 towns followed through both feasts at eight hours: between 14 and 44 people, nobody in a wall, before a door or in one another, and the way round the well clear.

**Where.** `content/customs.js`, `rules/customs.js`, `view/folk/customs.js`, `view/crowd.js` (dances, procession), `view/score.js` and `view/sound.js`; `content/felinecustoms.js` (cats have twelve other feasts, among them the Pushing Off of the Plates).
Tests: `tests/feasts.test.js`.

**Switch**: `customs` (the same as for markets and guests, C16.2).

**Choices.** Feasts are counted from the town's own first day, so old worlds have them too. A feast that falls on a market day takes its place. Two feasts of the Daykeepers were changed while they were being made, because they came too near to ceremonies
that people really hold.

**Verdict.** The processions, and the companion's grave. I have measured the music but not heard it: whether the instruments please the ear is for Andrew to say.

---

## C16.6 They are such nice people

(What they hide is not told here. It is at the end of this entry, under a heading that says so.)

**What it is.** About one town in twenty hides something, and nobody says it. It shows in small wrong things: in the square, in the street, at the inn, in the hall, and in how people answer when you say that something is a little odd. There are eight
different secrets. Most are harmless.

**What changes in play.**

- Nothing tells you that a town has a secret. You notice something odd, and the journal keeps it. Never more than two things a day, so it pays to come back.
- With three, you may say to anybody what you think they are hiding. There are three guesses, one of them right, and one a day.
- Found out, it is yours to settle: two ways, worth the same, and what you chose stands in the square from the next day. Other towns have a rumour about it before, and gossip afterwards.
- A town with no secret never shows a clue.

**Numbers.** 51 of 1115 towns. The test finds out and settles every one of them on all the peoples that may have it, checks that each can be worked out by looking alone, and that nobody can come to harm without having been warned, or die of it at all.

**Where.** `content/hidden.js`, `rules/hidden.js`, `view/folk/hidden.js`, `content/felinehidden.js` (cats have secrets too, and they are other ones), `tests/hidden.test.js`.

**Switch**: `hidden`.

**Choices.** The grim one is never given to the Daykeepers or the Afronauts, nor to anyone married to them; never to the town you begin in; no children in it, and nobody dies.

**Verdict.** The best thing in the commission so far, I think, and the cheapest.

### SPOILERS: what they hide

They eat their guests (they can be talked into beans); they are all one woman's children; none can read; the elder has been dead for years and they take turns; the well is dry and they carry water at night; they hide a tax collector in a crate marked
turnips; none of them is from there; they worship you, and are embarrassed. In Super Feline Mode they eat your *dinner*, there is a dog in the box, and you are taken for the one with the tin opener.

---

## C16.5 Colours that follow a rule

**What it is.** Five more palettes, and each one is a rule you can work out by walking about. **One plant**: everything dyed with it, once, twice or ten times over (blue, red, yellow or violet, the same in all the towns of that people).
**The hour of founding**: first light, noon, late afternoon or midnight, and each town has its own. **Two that never touch**: always something white between. **Deeper inward**: nearly white at the edge of town, and darker with each house toward
the square. **Painted this year**: all faded to dust, except one house in five, and a few doors.

**What changes in play.** What one is told on coming in says the rule, and people have a word to say about it. In a town that grows deeper inward the colours tell you the way to the square. What has befallen a town bends its palette further: gilt for the
rich, bleached for castaways, dusty where the last families live.

**Where.** `content/palettes.js`, `rules/palettes.js`, `coloursOf` in `view/folk/colour.js`. New worlds only (`world.folk` 3); an old one keeps the four it could have. Tests in `tests/conditions.test.js`.

**Switch**: none; choose one on the new world screen (*Their colours*).

**Verdict.** Two that never touch is the best of them, on stepped gables above all. Weak: gardeners under glass show little of any palette.

---

## C16.4 What has befallen them

**What it is.** Something has happened to the people of about one town in five. Five things can: they were **shipwrecked** here and have made themselves comfortable, with hulls for roofs and the hall up a tree; they are **in exile**, build as
one builds at home, and have painted the horizon of home on canvas round the town; they have **suddenly grown rich**, and nothing they ordered is finished; they are **the last three families** in a town built for a hundred; or they
are **expecting somebody**, with the carpet out and a chair that nobody may sit in, and have been for years. Every one works on all six peoples and on any two of them married.

**What changes in play.**

- You see it from the gate, everyone in town talks about it in the manner of their own people, and other towns tell of it.
- The elder has a question they cannot settle alone: finish the boat, or turn it over and eat under it? There are always two answers and they are worth the same. Some take an afternoon's work, some a walk to another town and back.
- What you chose stands in the square from the next day or the day after, and they speak of it. In the last families' town, one of the ways brings people back.
- **A mistake put right**: on the new world screen, choosing a people, a land or a palette did nothing. It does now, and there is a new choice, *What has befallen them*.

**Numbers.** Of 787 towns in 110 worlds nothing had befallen 80%; castaways 44, exiles 37, expecting 29, rich 28, last families 18. The test does every deed on nine peoples and follows the townsfolk round what stands in the square, for twenty
days on three of them. Drawn in software, a town costs what it did, within about a tenth on Medium: ordinary 160 ms, castaway 164, expecting 168, rich 176.

**Worlds made before** have none of it: this belongs to `world.folk` 3. Saves of v0.26 and v0.27 are tested for having the same peoples as they had.

**Where.** `content/conditions.js`, `rules/conditions.js`, `rules/stands.js` (solid things in a square), `view/folk/conditions.js` and a file for each; "How to add a condition" in ARCHITECTURE.md. `tests/conditions.test.js`.

**Switch**: `conditions`.

**Choices.** What an exile's town is drawn as standing in is the land they came from, so its gardens are of there. The carpet and the canvas are never in a doorway or on a road out. The people who never fell have none.

**Verdict.** The castaways and the painted horizon are the best of it. Weak: the last families' town is quiet more than it is sad, and wants sound.

---

## C16.3 Whose chair is this? Rooms people live in

**What it is.** Every people makes its own furniture: chair, stool, bench, table, bed, chest, counter, shelf, hearth and rug, and a lamp that hangs over the table. Hearts are cut in the boards of one, another sits in shells on one leg, a third has
never bought a chair in its life and has made it of a barrel. The rooms are lived in: seats drawn up to the fire on a rug, a second table where the floor was empty, a mat by the bed, a bench along a bare wall.

**What changes in play.**

- You can tell whose house you are in from any one thing in it. In a town of two peoples the furniture is that of whoever lives there. What is old and broken looks as it did.
- More seats, so more places to sit down in an inn. Things to take are where they were.
- **A mistake put right**: everything indoors, people too, stood nine centimetres in the floor, and rugs lay under it and were never seen.

**How a room stays passable.** A new seat or table is put down only if the whole house could still be walked with all of them standing there as walls, and never within a step of a doorway. In 251 houses of 24 towns no corner is cut off; about 28% of the
floor has something on it. The test does the same over twelve worlds.

**What it costs.** Two inns drawn in software, v0.27 and now: Medium 106 and 115 ms; Low 90 and 92, v0.26 95.

**Where.** `view/folk/furniture.js` (`OWN[skin][kind]`, `RUG`, `LAMP`), `ownOf` in `view/folk/inside.js`, `rules/cosy.js` with its numbers in `content/crowds.js`. `tests/rest.test.js` lies down in all their beds and holds every piece to the size the
rules expect; `tests/customs.test.js` has the rooms.

**Switches**: `furnish` (look: the furniture), `customs` (rules: how rooms are arranged). Fallback keeps the plain furniture.

**Choices.** The new things in a room have dice of their own and are worked out as the house is, so nothing in an old world moves and nothing is saved. Beds keep their height, since people climb into them.

**Verdict.** The curve-builders' chairs are the best of it. Weak: the pots, barrels and books on the shelves are still everybody's.

---

## C16.2 People up close, market day, and a full inn

**What it is.** People you can look in the face. They have a nose, a chin, eyebrows and a build of their own, lines or freckles or a beard, and a mood that shows in the brow. They breathe, look about them, scratch, fold their arms,
nod while the other talks. They walk with their whole body, and at the anvil or the broom the body does the work. Every fourth day is market day.

**What changes in play.**

- **Market**, every fourth day from nine to four, in the square: ten strangers in a hamlet, forty in a city, sellers behind trestles with six kinds of wares, people browsing and standing in twos and threes. The log says so
  once when you are there.
- **The inn** fills after five, with guests on seats nobody of the town wants that evening, and a few standing with a cup.
- **Animals of the town**: hens, a cat, a dog by its door, a goat, by the habits of the people, each with a mood in ears and tail.
- People step round a crowd, and round you.

**How a crowd is cheap.** Strangers are not people in the rules: `crowdIn(s, area)` says where they stand and what they do, from the seed and the day, and nothing is saved. They are drawn as copies of three to eight bodies, dressed and coloured
one by one in the shader, and moved there too. Beyond 8 m a body with a tenth of the corners takes over; a resident does the same beyond 11 m. What is out of the picture is not sent.
Drawn in software on High, a market with forty strangers takes 5% longer than without them and a full inn 28%.

**Where.** `view/people.js` (faces, builds), `view/life.js` (gestures, moods, turning to one another), `view/actors.js`, `view/crowd.js`, `view/market.js`, `view/yard.js`, `view/coarse.js`; `rules/crowds.js` and `content/crowds.js`; `tests/customs.test.js` follows
twenty days of markets, inns and yards. `python3 tools/film.py` makes a strip of pictures of people moving.

**Switches**: `life` (look: the people), `customs` (rules: markets, guests, animals). Low draws people as it did.

**Choices.** A stranger cannot be spoken to: they are the crowd, and the people of the town are who you know. A guest never takes a chair a resident means to sit on. Animals do nothing in the rules yet.

**Verdict.** The best of it is standing at the edge of a market and seeing that people talk with one another and not at you. Weak: a stranger who comes when the clock moves on is simply there.

---

## C16.1 Given back: Low, and the memory

**What it is.** No new thing to see. Whoever begins many worlds without closing the page no longer fills the phone, and Low costs what it did in v0.26.

**What was kept, and why.** Every maker of models keeps what it has made, which is right, and nothing was ever let go, which is not: colours, peoples and places differ from world to world, so each world added its own.
By the fourth world 15 000 models were alive and 900 of them in use. Now there is one kind of store for them all (`view/stores.js`): it holds so many, what was used longest ago goes first, and a new world empties them.
In the rules the same for the heights of old worlds and the natures of old great ones.

| `tools/memory.py`, High, heap and buffers after tidying up | v0.27 | now |
| --- | --- | --- |
| First world, its land / its town | 149 / 377 MB | 126 / 351 MB |
| Second world, its land / its town | 410 / 455 MB | 200 / 297 MB |
| Third world, its land / its town | 489 / 592 MB | 221 / 353 MB |

What is left over the first world is one place's worth, not one more for each. The land still keeps more in the third world than in the first, as a store may hold what it has room for.

**Low.** Drawn in software, the open land in two worlds: v0.26 108 ms, v0.27 117, now 103. In the street 135, 133, 134, which is within what two runs differ by. It comes from a third fewer stones, a fifth fewer trees in a wood, and
single boughs to 120 m (was 170); grass reaches 26 m (was 32). Side by side one sees it if one counts.

**Tools.** `python3 tools/memory.py high 4 who` walks through four worlds, has the browser tidy up, and says what is left and which store holds it.

**Switch**: none.

---

# Commission 15

**On merging (v0.27):** Andrew merged all of it. The five switches (`morefolk`, `mixing`, `townplan` in new worlds, `land`, `commons` in the look) went, with every check of them. An old save keeps
the peoples and the town plans it was made with, as what a world was made with is written in it; the land it sees is the new one. Low still draws the older, lighter land. The brief itself (`COMMISSION.md`) can be had from the commit `f5848bd`.

The brief (`COMMISSION.md`): a land worth leaving the road for, and three more peoples in it. Finished and merged.

## Summary of commission 15

The land is drawn anew, in nine countries you can tell apart. Six peoples live in it instead of three, any two of them may share a town, and you can see how they met. New towns are laid out by
the people who build them.

| Piece | What you see | Switch | Commit |
| --- | --- | --- | --- |
| C15.1 | the land, a first slice: grass, woods, weather that lies on the ground | `land` (look), merged in v0.27 | `29e7b14` |
| C15.2 | three more peoples: glass gardens, broken tile, nothing thrown away | `morefolk` (rules, new worlds), merged in v0.27 | `f506af5` |
| C15.3 | towns of two peoples: married, conquered, trading, or living in what was left | `mixing` (rules, new worlds), merged in v0.27 | `dc0e16e` |
| C15.4 | the other five countries, each its own | `land`, merged in v0.27 | `0fd0fa2` |
| C15.5 | nobody sinks into the bed (Andrew's pictures) | none | `50d9621` |
| C15.6 | strange countries that are strange; isles, sea caves and reefs | `land`, merged in v0.27 | `24ccdb3` |
| C15.7 | rivers run, and fall | `land`, merged in v0.27 | `d949f72` |
| C15.8 | the salt flats, the high moor and the taiga, their own lands | `land`, merged in v0.27 | `4c6d174` |
| C15.9 | a well and a gate to each people, drifts against the walls, six more impossible towns | `commons` (look), merged in v0.27 | `77af668` |
| C15.10 | towns in rings, crooked lanes or one long street | `townplan` (rules, new worlds), merged in v0.27 | `635750b` |
| C15.11 | weighed against v0.26, and mended | none | `5fa700b` |
| C15.12 | no invisible wall outside a house in god mode (Andrew's report) | none | `40cd0df` |
| C15.13 | the green country lighter to draw, and no freeze when a far town is finished (Andrew's benchmark) | none | `442ff45` |
| C15.14 | grass that is not in the picture costs less; the benchmark takes the green land apart | none | `775866a` |
| C15.15 | nothing drawn behind one's back, and cheaper air | none | `0fe28a6` |
| C15.16 | the benchmark says truly what a frame is made of | none | `3841132` |
| C15.17 | in a wood, leaves hidden behind leaves need no painting | none | `1797b16` |

**Measured**, v0.26 and now, drawn in software here (all of it in C15.11). *High on the phone: Andrew's reports are under C15.13 (on C15.11), C15.14 (on C15.13), C15.15 (on C15.14), C15.16 (on C15.15) and C15.17 (on C15.16, and on itself at its end).*

| | v0.26 | now |
| --- | --- | --- |
| A frame across the land, Low / Medium / High | 134 / 150 / 366 ms | 150 / 170 / 418 ms |
| A frame in a street, Low / Medium / High | 146 / 182 / 397 ms | 162 / 198 / 433 ms |
| Memory of the page at its most, two worlds, High | 450 MB | 396 MB |
| Memory kept, eight places in four worlds, High (C15.17) | 554 MB, at most 739 | 576 MB, at most 713 |
| The page | 2.5 MB | 2.8 MB |
| The bot, 600 worlds, four sets | 283 wins | 294 wins (283 without `townplan`, the same in each set) |
| Whose town is it? near to, on the skyline | 36 of 36, 12 of 12 (three peoples) | 72 of 72, 22 of 24 (six) |
| Which two peoples, and how did they meet? | | 12 of 12, 12 of 12 |
| Which of nine countries is it? | | 25 of 27 |

**Asked for and not reached**: on the phone the open land had 6% of slow frames in the last report where about 5 was asked (2 and 4% in the two before). Low was to cost about what it did, and costs a tenth to an eighth more. By the sea Medium is 26% dearer, looking the dearest way; the limit was 25%.

**From Andrew**: five pictures of sleepers sinking into beds and floors (C15.5); a benchmark on High (C15.13): nine of eleven scenes at the full rate, the green country and
its wood not, and two freezes, all of which C15.13 is about; an invisible wall in god mode (C15.12). Then C15.13 on the phone: the freezes are gone, the green country and
its wood are still at 25 ms where 16.7 was asked (C15.14). C15.14 changed little; what the green land
is made of is known since (C15.15). With C15.15 ten scenes of eleven
are at the full rate; the green wood is at 25 ms, and green land and the town by day have 6 and 7% of slow frames where 5 was asked (C15.16).
With C15.16, the same game, the green wood is at 16.8 with 6% of slow frames; it is the trees that cost there.
With C15.17 every scene is at the full rate, and the green wood has no slow frames to speak of.

**The three best.** Walking into a wood instead of past one: it is dark, there are things underfoot, and it closes behind you. The finders, who build with pieces of whoever else lives in that
world, so that a town tells you about people you have not met. And a town living in the grey ruins of another people's, with its washing out.

**Still weak.** *The furniture is everybody's*, still: red carved chairs under a glass dome. A town stands on as wide a square of bare ground as ever, however close its houses. A green and a wet country
are alike when no pool is in sight. A wood's floor is dark brown nearly everywhere. Rivers under ice do not fall, and falls make no sound.

**What commission 16 should change.**
1. Furniture asked for from the skin, as walls and wells are now: `chair`, `table`, `bed`, `chest`, `lamp` would do most of it.
2. The size of a town's ground, so that a hamlet is small: rules, roads and land have to change together.
3. The sound of water: a fall one can hear before one sees it.
4. Low, which should get some of its time back: grass and stones are where to look first.

**Pictures** in `docs/look/c15/`, on High: `open-land-then-and-now`, `woods-then-and-now`, `thirty-mixtures` (streets) and `thirty-mixtures-halls`, a sheet for each new people, `how-they-met`,
`town-plans`, `impossible-towns`.

The pieces, newest first.

## C15.17 Leaves behind leaves

**Andrew's report on C15.16** (Pixel 11 Pro XL, High, 1079 x 2242; the game is that of C15.15):

| Scene | middle | 95% | worst | over 34 ms | cost | ours | flat | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 33.4 | 67 | 4% | 37.6 | 7.0 | 24.9 | 352 | 1.62M |
| Forest, morning | 16.7 | 25.0 | 58 | 1% | 35.4 | 9.1 | 22.1 | 421 | 1.41M |
| Evening, far sight | 16.7 | 16.8 | 25 | 0% | 35.0 | 9.1 | 19.5 | 374 | 1.26M |
| Storm | 16.7 | 25.1 | 42 | 1% | 27.9 | 8.2 | 17.2 | 360 | 1.09M |
| Green land, day | 16.7 | 41.6 | 50 | 6% | 43.3 | 7.7 | 31.7 | 372 | 2.45M |
| Green wood, rain | 16.8 | 41.7 | 83 | 6% | 47.9 | 9.2 | 34.8 | 330 | 2.18M |
| Town, day | 16.7 | 33.4 | 58 | 5% | 32.0 | 7.0 | 20.5 | 475 | 2.50M |
| Town, night | 16.7 | 16.8 | 33 | 0% | 39.9 | 10.6 | 27.1 | 631 | 3.00M |
| Town, on foot | 16.7 | 25.1 | 75 | 3% | 40.9 | 10.9 | 22.5 | 561 | 2.82M |
| A room | 16.7 | 16.8 | 42 | 0% | 27.5 | 6.8 | 13.4 | 136 | 672k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 19.9 | 2.1 | 8.0 | 64 | 225k |

Mean cost 35.2. First scene again 40.4 (was 37.6). First picture 4.9 s. 980 models, 200 textures, heap 853 MB.
Saved by leaving out, ms of a frame drawn flat out: *green wood* (35.2): trees and plants 16.5, half the points 7.8, air 3.8, grass 3.7, far country 1.1, shadows 0.5, rain nothing (all give or take less than 1). *Town by day* (21.3): air 2.9, half the points 2.7, grass 2.0, trees and plants 1.3, shadows 1.0, far country 0.

**What it says.** The turns agree with each other now. In the wood it is the trees, four times anything else; not the rain, nor the shadows. And `flat` need not be under 16.7 for the full rate, as C15.16 has it: scenes hold it at 27, probably because phone and chip work on two frames at once.

**Why the trees, probably.** Where one walks up to a tree its leaves part before the eye. The material for that may leave points out, and the graphics chip of a phone cannot know beforehand which: so it has to paint leaf behind leaf behind leaf, where otherwise it would paint only the foremost. All trees within 300 m had that material, and those within 50 m
had it for their outlines too, though leaves part only within a few metres of the eye.

**What was done.** The close trees that the eye can reach before they are sorted again are drawn apart (`beside`, plants.js), and only they can part. Of the trees and their middling forms in view that was 12 to 19 on a walk of 25 m through the thick of the green wood, where it had been 300 to 580. On Medium the same. On Low, where there are no close trees, all is as before.
It costs up to eight more draws.

**Measured here.** Old and new side by side at 24 steps of that walk, at every fifth looking up into the crowns: they differ no more than the old one does from itself. What it saves only the phone can tell.

**Andrew's report on C15.17** (the same phone, level and size):

| Scene | middle | 95% | worst | over 34 ms | cost | ours | flat | flat in C15.16 | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 41.6 | 58 | 6% | 40.1 | 7.5 | 24.4 | 24.9 | 352 | 1.62M |
| Forest, morning | 16.7 | 25.2 | 50 | 3% | 37.1 | 9.5 | 20.5 | 22.1 | 427 | 1.41M |
| Evening, far sight | 16.7 | 16.8 | 25 | 0% | 36.3 | 8.3 | 19.1 | 19.5 | 373 | 1.26M |
| Storm | 16.7 | 33.3 | 58 | 0% | 32.9 | 9.4 | 17.3 | 17.2 | 360 | 1.09M |
| Green land, day | 16.7 | 33.4 | 50 | 4% | 41.8 | 7.9 | **26.7** | 31.7 | 379 | 2.46M |
| Green wood, rain | 16.7 | 25.0 | 75 | 0% | 41.7 | 9.1 | **30.0** | 34.8 | 336 | 2.19M |
| Town, day | 16.7 | 41.7 | 58 | 5% | 34.5 | 7.6 | 21.3 | 20.5 | 474 | 2.49M |
| Town, night | 16.7 | 16.8 | 33 | 0% | 40.7 | 10.8 | 27.2 | 27.1 | 629 | 3.01M |
| Town, on foot | 16.7 | 33.2 | 92 | 2% | 41.5 | 10.6 | 22.6 | 22.5 | 589 | 2.95M |
| A room | 16.7 | 16.8 | 33 | 0% | 26.4 | 7.1 | 13.6 | 13.4 | 136 | 672k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 19.2 | 1.8 | 8.3 | 8.0 | 64 | 225k |

Green wood (30.1 flat out), saved by leaving out: trees and plants 12.1 (was 16.5), half the points 5.3, air 3.8, grass 3.3, far country 0.9, shadows and rain nothing. Town by day (21.8): trees and plants 4.1, air 2.7, half the points 2.5, grass 1.4, shadows 1.0.
First scene again 37.6 (was 40.1). First picture 4.6 s. 980 models, 200 textures, heap 853 MB.

**What it says.** The two green scenes came down by 5 ms flat out, the woodland morning by 1.6, and where there are few trees nothing changed: it was the leaves. `flat` differs by less than 1 ms from one run to the next where nothing was altered, so it is the column to compare by from now on; `cost` still swings by 3 to 5.

**Memory.** What the phone gives as heap has been anything from 273 to 1144 MB, as it counts what the browser has not tidied up yet. Measured here with the tidying forced, on one journey through eight places in four worlds: v0.26 keeps 554 MB on average and 739 at most, this 576 and 713. A tenth more was allowed.
In both, what is kept grows from world to world (about 400 to 720 MB over four). Not looked into; it matters to one who begins many worlds without closing the page.

---

## C15.16 A benchmark that tells the truth about parts

**Andrew's report on C15.15** (Pixel 11 Pro XL, High, 1079 x 2242, as the first report on C15.14):

| Scene | middle | 95% | worst | over 34 ms | cost | cost in C15.14 | ours | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 25.0 | 58 | 2% | 35.8 | 39.8 | 8.4 | 415 | 1.83M |
| Forest, morning | 16.7 | 25.0 | 67 | 1% | 35.9 | 37.8 | 9.1 | 420 | 1.41M |
| Evening, far sight | 16.7 | 16.8 | 25 | 0% | 36.5 | 35.2 | 8.9 | 375 | 1.26M |
| Storm | 16.7 | 25.0 | 42 | 0% | 32.4 | 39.3 | 8.6 | 360 | 1.09M |
| Green land, day | 16.7 | 41.7 | 75 | 6% | 42.8 | 47.4 | 7.4 | 372 | 2.46M |
| Green wood, rain | **25.0** | 25.1 | 92 | 1% | 43.2 | 42.9 | 8.7 | 371 | 2.25M |
| Town, day | 16.7 | 41.6 | 58 | 7% | 33.9 | 37.6 | 7.1 | 487 | 2.49M |
| Town, night | 16.7 | 16.8 | 42 | 0% | 44.9 | 44.6 | 11.4 | 629 | 3.00M |
| Town, on foot | 16.7 | 16.8 | 42 | 0% | 41.0 | 44.6 | 10.0 | 601 | 3.06M |
| A room | 16.7 | 16.8 | 25 | 0% | 30.3 | 36.2 | 7.3 | 138 | 664k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 18.8 | 17.6 | 1.7 | 64 | 225k |

Mean cost 36.0 (was 38.5). First scene again 39.2 (was 35.8). First picture 5.3 s. 984 models, heap 670 MB.
Andrew ran C15.14 a second time too, in a window a tenth lower (1079 x 2018): green land 16.7 at a cost of 44.2, green wood 25.0 at 43.8, mean cost 36.6. So the same game differs by some 2 or 3 ms from one run to the next, and the green land stands at the very edge.

**What it says.** Most scenes outdoors came down by 2 to 7 ms, the green wood not at all. That is about what two runs can differ by, but it is the same way in most of them.

**The parts were not to be believed.** What leaving a thing out of the green land saved, in the three reports: grass 3.6, -0.9, -4.0; trees and plants 6.3, -4.4, 0.7; air 6.7, 0.7, -1.0. What C15.15 says of them, that they are good to 2 or 3 ms and that there is no one culprit, does not hold. Two reasons:

- *Trees came back.* They were hidden by their layers, and the game sets those anew whenever the view turns, which it did all through the measuring.
- *A phone at rest is a slow phone* (likely, not proven). Each frame was waited for by itself, with a pause before the next. With less to do the chip can run slower, and takes as long as before.

**What was done.** Frames are drawn *flat out*, six at a time with no pause, and the time is shared among them. There is a column for it, `flat`: under 16.7 means that the full rate can be held. In the green wood and in the town by day each part is left out in turn, five times over, between two turns of the
whole picture, and the report gives what was saved and how far the turns lie apart. Rain is one of the parts now. What is hidden stays hidden. The benchmark takes about a minute longer. The game itself is as it was in C15.15.

---

## C15.15 Nothing behind one's back, and cheaper air

**Andrew's report on C15.14** (Pixel 11 Pro XL, High, 1079 x 2242):

| Scene | middle | 95% | worst | over 34 ms | cost | cost in C15.13 | ours | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 41.6 | 58 | 5% | 39.8 | 43.6 | 7.1 | 340 | 1.80M |
| Forest, morning | 16.7 | 25.1 | 67 | 2% | 37.8 | 37.1 | 9.8 | 409 | 1.57M |
| Evening, far sight | 16.7 | 16.8 | 50 | 0% | 35.2 | 36.0 | 9.3 | 368 | 1.43M |
| Storm | 16.7 | 25.1 | 50 | 1% | 39.3 | 34.5 | 8.6 | 360 | 1.26M |
| Green land, day | **24.9** | 33.3 | 50 | 3% | 47.4 | 48.5 | 6.7 | 354 | 3.06M |
| Green wood, rain | **25.0** | 33.4 | 108 | 1% | 42.9 | 47.8 | 8.9 | 329 | 2.81M |
| Town, day | 16.7 | 41.7 | 58 | 5% | 37.6 | 38.1 | 7.0 | 485 | 2.79M |
| Town, night | 16.7 | 25.0 | 42 | 0% | 44.6 | 41.6 | 12.2 | 626 | 3.33M |
| Town, on foot | 16.7 | 25.0 | 75 | 2% | 44.6 | 43.1 | 11.3 | 584 | 3.20M |
| A room | 16.7 | 16.8 | 33 | 0% | 36.2 | 32.4 | 7.3 | 136 | 758k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 17.6 | 19.9 | 1.8 | 64 | 225k |

Cost of the green land: as it is 46.8, half the points 39.6, shadows not redrawn 46.0, no air 40.1, no finish or air 42.7, no grass 43.2, no trees or plants 40.5, no far country 42.4, sky only 17.0. Of the town by day: 40.0, 38.3, 42.6, 33.9, 36.4, sky only 15.4.
First scene again 42.6 (was 39.8). First picture 6.1 s. 956 models, heap 803 MB.

**What it says.** There is no one culprit. The air takes 6.7 ms, trees and plants 6.3, the far country 4.4, the grass 3.6, redrawing the shadows next to nothing. (The parts are good to 2 or 3 ms: "no finish or air" cannot cost more than "no air".) The guess at the grass was wrong, and
the large change to it that C15.14 talks of is not worth making. Some 7 ms have to go, and they have to come from several places.

**What was done**, all of it meant to leave the picture as it was:

- *The air* (all scenes outdoors; 6.1 ms in town). Its evening-out read 33 points for each point of its picture, half of them in the great picture of depths. The pass before now leaves the depth beside its value, and five readings do.
- *Roads, rivers and falls in squares* (`parts.js`). Each was one model as wide as the land, always partly in view, so all of it was worked out in every frame: one road alone had 166 000 triangles.
- *Kerbs and wakes in squares too*, six thousand stones and six hundred wakes. Kerbs stop at 400 m, where they are a point high, and throw no shade into the widest box, one of whose points is broader than a kerb.
- *Bushes, ferns and toadstools* are sorted by whether they are in view, as trees are. All that lay within 70 m all round was drawn, at up to 3300 triangles each.

**Measured here**, mean of four ways one can look, thousands of triangles in view: green land 1674 before, 1270 after; green wood 1852, 1429; a town 1099, 870; green land on Medium 725, 557. Some 20 to 40 more calls to draw, as the price of the squares. The old picture and the new were laid over
each other in all four places: they differ by no more than the old one from itself on a second visit. *What it gives in milliseconds is for the phone to say; two guesses at it were wrong already.*

---

## C15.14 Grass that is not in the picture

**Andrew's report on C15.13** (Pixel 11 Pro XL, High, 1079 x 2242):

| Scene | middle | 95% | worst | over 34 ms | cost | cost in C15.11 | ours | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 33.3 | 58 | 4% | 43.6 | 38.4 | 10.0 | 399 | 2.02M |
| Forest, morning | 16.7 | 25.0 | 58 | 1% | 37.1 | 39.3 | 8.9 | 408 | 1.59M |
| Evening, far sight | 16.7 | 16.8 | 34 | 0% | 36.0 | 33.3 | 9.2 | 398 | 1.55M |
| Storm | 16.7 | 25.1 | 42 | 1% | 34.5 | 32.8 | 8.9 | 359 | 1.26M |
| Green land, day | **24.9** | 33.4 | 50 | 2% | 48.5 | 44.4 | 6.7 | 354 | 3.07M |
| Green wood, rain | **25.0** | 33.4 | 100 | 2% | 47.8 | 48.2 | 8.8 | 362 | 2.87M |
| Town, day | 16.7 | 41.7 | 83 | 7% | 38.1 | 37.6 | 7.3 | 471 | 2.77M |
| Town, night | 16.7 | 25.0 | 42 | 0% | 41.6 | 43.3 | 10.1 | 593 | 3.18M |
| Town, on foot | 16.7 | 16.8 | 42 | 1% | 43.1 | 39.9 | 10.2 | 598 | 3.36M |
| A room | 16.7 | 16.8 | 33 | 0% | 32.4 | 26.7 | 7.4 | 136 | 758k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 19.9 | 17.5 | 2.2 | 64 | 225k |

Town by day, cost: as it is 38.8, half the points 34.7, shadows not redrawn 39.7, no air 35.4, no finish or air 37.9, sky only 15.9. First scene again 44.6 (was 43.6). First picture 4.4 s. 974 models, heap 273 MB (was 905; the next report has 803, so this says when the browser last tidied up, and nothing of the game).

**What it says.** The two freezes are gone (333 to 58 ms, 242 to 42). The green wood came up from 33 to 25 ms, the green land not at all. *C15.13 had the wrong cause*: it took a quarter to a third of the triangles out of the green country, and the cost
stayed where it was. The phone was slower this time (the dungeon and the room, not touched, cost 14% and 21% more), but that does not account for it. "Shadows not redrawn" saves nothing in town either. What the dear scenes have in common is *grass*: moor 43.6,
green land 48.5, green wood 47.8; with little or none, salt 36.0, taiga 37.1, storm 34.5. That is a guess with some grounds, not a measurement.

**What was done.**

- *A tuft asks first whether it is wanted.* Each corner of each blade read the land's pictures seven times or more, and only then found that its tuft stood beside the picture, or belonged to the next ring. Now both are asked before anything is read. Drawn in software, the grass alone
  takes 60 to 38 ms, 79 to 62, 163 to 121 and 48 to 46 in four views. No blade is different: the four pictures were laid over each other.
- *The benchmark takes the green land apart*: without grass, without trees and plants, without the far country, beside what it did for the town. The next report says which of them it is.

**Against the guess**: the same lines from a short, rough run in software here: as it is 265, no grass 247, no trees or plants 136. Software is no measure of the phone's chip, but if the phone says the same, it is the trees and plants, and the grass can be left as it is.

**If it is the grass**, what is left to do is to work each tuft out once and not at each of its corners (a small picture with a row for each patch, filled when the patch comes into view). That is a large change to `turf.js` for a cost that has not been measured, so it waits for the report.

---

## C15.13 The green country lighter, and nothing sent all at once

**Andrew's report on C15.11** (Pixel 11 Pro XL, High, drawn at 1079 x 2242; phone at 53% battery):

| Scene | middle | 95% | worst | over 34 ms | cost | cost in C14.15 | ours | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 50.0 | 333 | 8% | 38.4 | 28.6 | 8.2 | 436 | 2.31M |
| Forest, morning | 16.7 | 25.0 | 42 | 0% | 39.3 | 29.0 | 8.5 | 472 | 2.44M |
| Evening, far sight | 16.7 | 16.8 | 33 | 0% | 33.3 | 27.2 | 8.5 | 396 | 1.54M |
| Storm | 16.7 | 33.3 | 50 | 3% | 32.8 | 22.4 | 8.2 | 406 | 1.61M |
| Green land, day | **25.0** | 41.6 | 58 | 6% | 44.4 | (new) | 9.3 | 404 | 4.14M |
| Green wood, rain | **33.3** | 33.4 | 33 | 0% | 48.2 | (new) | 8.9 | 388 | 4.27M |
| Town, day | 16.8 | 50.0 | 67 | 11% | 37.6 | 33.8 | 8.9 | 514 | 2.95M |
| Town, night | 16.7 | 25.1 | 33 | 0% | 43.3 | 38.2 | 10.4 | 628 | 3.39M |
| Town, on foot | 16.7 | 16.8 | 242 | 1% | 39.9 | 33.7 | 9.5 | 608 | 3.49M |
| A room | 16.7 | 16.8 | 50 | 0% | 26.7 | 27.4 | 6.6 | 130 | 673k |
| A dungeon | 16.7 | 16.7 | 17 | 0% | 17.5 | 19.3 | 2.0 | 64 | 225k |

Town by day, cost: as it is 40.6, half the points 34.7, shadows not redrawn 39.2, no air 33.7, no finish or air 38.7, sky only 17.2. First scene again 39.1 (was 38.4): no warmth. Held up: open land 333 ms, 313 of them our drawing, no new
shaders; town on foot 242 ms, 69 our drawing, the page busy for 241. First picture 4.9 s. Heap 905 MB (reports before it: 1144, 1020, 712).

**What it says.** The new land costs about 10 ms more a frame than the old. The phone keeps its 60 frames up to a cost of about 40, so most of that is hidden, but not in the green country and its wood. Against what was asked: two scenes of eleven are
not at the full rate, open land, green land and the town by day have more than 5% of slow frames, and two freezes are far longer than 50 ms.

**What it was.**

- *Half of what a green country drew was trees throwing shade.* Every tree was drawn into the sun's three boxes in the shape in which it is seen, single leaves and all, wherever its shade fell. A fern has 3300 triangles, and was drawn four times.
- *A town finished far off went to the graphics chip in one frame*: 22 MB in 650 pieces in the first scene here.
- *The insides of houses near the way were built in the very step that brought them near*: 60 to 100 ms for each (v0.26 did the same).

**What was done.**

- *Who throws the shade* (`casters.js`): trees and stones have shapes of their own for it. Only those whose shade can fall in a box are drawn into it, the near ones dappled, the others as a bare silhouette. Ferns and the like throw shade in the nearest box only.
- *Trims on High*: single leaves to 50 m (was 64), grass to 106 m (was 120), flowers to 34 m (was 44), the farthest treetops of 20 triangles (were 30).
- *Sent ahead* (`ahead.js`): what is built while one plays goes to the chip a little each frame, before it is shown. So does the land across a border, which used to arrive whole.
- *A room come upon in walking is made ready out of sight*, 3 ms in each frame, and put in its house when it is done. (One whole house to a frame was tried first, and measured: no better, as it is one house that takes that long.)
- *Found on the way*: for one who sees in the dark (god mode too) the ground turned from blue to pale in one frame as the last lamp of a town was left behind, since commission 14: their own light was of two kinds. It is of one kind now, so open land at
  night is a little bluer for them. And `tools/unseen.py` and `tools/shared.py`, which prove that nothing in view is left out, could pass on a picture that was still moving: they let it come to rest first, and fail if it has not.

**Measured here** (thousands of triangles, the wood of world 12, mean of a frame and the most in one): 3060 and 4270 before, 1890 and 2800 after. In open green land 2610 and 3850 before, 1980 and 3020 after. In the first scene of the benchmark no frame of the
flight now sends more than 3.4 MB (22 before). Walking 75 m down a street with nothing drawn, the longest frames of the page's own work were 133, 103, 85, 83 and 71 ms, and are 86, 55, 35, 34 and 30. The two left are the
day's creatures being given their places, and a person seen for the first time. Before and after were laid side by side in the wood and the meadow: the shade lies where it lay. *What this gives the phone only the phone can say.*

---

## C15.12 Out of a house through its wall, and you are in the street

**Andrew's report**: "Exploring a town on God mode, I hit a point where I was unable to go forward, like there was an invisible wall" (seed 27042, Pelbuling, with a picture; the panel says "Wall", and offers the stablehand's mule out in the street).

**What it was.** In god mode one can walk through the wall of a house as well as through its door. Only the door put the traveller back in the town. Through a wall they were still "in the stable" as the rules saw it, on the stable's own small map, which
ends two or three steps from its walls: there they stopped, with nothing to be seen. Made again here to the very picture. It is as old as houses one can walk into (commission 7), and only god mode could meet it.

**What was done.** Past the walls of a house the traveller is in the town, on the town's tile at that place, and the view goes on without a jump. A save made while stuck comes free at the next step. Two of the same family: putting god mode off
while inside a wall set nobody free (now: onto the nearest floor), and a town's outer wall let a god out but not in. The test walks out through all four walls of every house of three towns.

---

## C15.11 Weighed, and mended

**Weighed against v0.26** with `tools/bench.py`, both twice, turn about, drawn in software (milliseconds a frame):

| | v0.26 | now | |
| --- | --- | --- | --- |
| Low, across the land | 131, 136 | 148, 153 | 12% more |
| Medium, across the land | 147, 153 | 165, 175 | 13% more |
| High, across the land | 355, 377 | 414, 422 | 14% more |
| Medium, a street | 173, 191 | 194, 203 | 9% more |
| High, a street | 382, 411 | 422, 444 | 9% more |
| Medium, by the sea | 178, 184 | 225, 233 | 26% more |
| Medium, another world | 128, 130 | 155, 160 | 22% more |
| Building the land, Medium | 800, 894 | 986, 1068 | 21% more |

- **By the sea** was over the brief's 25%. The finest ripples and the foam are now left out where nobody could see them, and flowers that do not grow somewhere are no longer worked out (grass never was).
  The benchmark, which turns a little way from north, the dearest way to look, still says about 26%; looking all four ways it is about 15% (175 and 202 ms).
- **The wood that was 31% too dear in C15.1** is 1 to 3% dearer now. A wet country's wood is a third dearer than in v0.26, because there is a wood now; it costs what other woods do.
- **One frame in Low** costs an eighth more, not "about as now". Low draws the new land too, thinly.

**Mended.**
- *Super Feline Mode*: since C15.5 many a cat asleep indoors could not be seen: it lay at no height at all, in the gap between two boards of its bed. The browser test now looks into six rooms for it.
- *Flicker*: the edge of the square lay in one plane with the lawns round it in three peoples' towns, and doors on the finders' walls with each other. `tools/fighting.py` no longer lists what is
  buried in a wall or under a roof, so what it lists can be seen: the burghers' long list was nearly all of that kind.

**Looked at**: Super Feline Mode on all six peoples, in the street, at the well, at the gate and indoors: ears, tails, clothes and cats sit where they should.

## C15.10 The plan of a town

**What it is.** Every town was the same cross of four very wide streets with ten houses scattered along it. **Now the people who build a town also lay
it out**, in new worlds:

- **One long street**, shoulder to shoulder, with whoever came late behind (the burghers mostly; sometimes the finders and the Afronauts).
- **A ring** round the square, every door facing the well (the Afronauts and the domes mostly).
- **Crooked lanes**, houses anyhow and close, narrow gaps between (the curve-builders and the finders mostly).
- **The cross** as it was (the daykeepers mostly, whose canals need broad streets).

The elder has a sentence for each. Main streets may be half as wide as they were. Bigger towns have a few more houses: a hamlet 8, a village 10, a market town 12
and a city 14 (they had about 8, 9, 9 and 10). Everyone with a trade always has a door of their own; in the old cross one now and then found no room.

**A change to the rules, so a piece of its own.** Old worlds, and towns already standing, keep their streets. `tests/snapshot.json` did not change.
**Switch**: `townplan` (new worlds only). **Code**: `src/rules/townplan.js` (a hook in `townlife.js`, and which side a door is on in `houses.js`), `src/content/townplans.js`.

**How it plays**: the bot wins 294 of 600 worlds with it and 283 without (49% and 47%, on four sets of worlds): within what was allowed, and about what chance does. **What it costs**: a town of the burghers', the
curve-builders' and the domes' has 5 to 22% more triangles on Medium than with C15.9, since more of its houses stand in view; its frames take up to about a fifth longer looking along the street, and the same or
up to a tenth longer in the square (measured with cities of 16, before they were cut to 14).

**Still weak.** Beyond its houses a town still stands on a square of bare ground as large as before. That square is the same in the rules, the roads and the land
round it, so making it smaller is a piece for another day.

**With it**: *How to play* says that a town is known from how it is laid out too, and that two peoples may share one; in Super Feline Mode the cats of the six
new impossible towns of C15.9 have words of their own; `ART.md` has a part on towns and peoples and one on the land.

## C15.9 What a town has in common, and towns that ought not to be

**What it is.** Every people had the same well, the same wooden beam between its gate towers, and a wall that stood on any ground alike. **Now
each has its own**, in its own shapes and surfaces, so a town of two peoples mixes these too:

- **The well** in the square, at the first camp and in the hamlets: swept, with a crank and a roof; three steps up to a stone frame and a clay jar; a chrome ring that
  *receives* its water; a leaf of glass that catches the rain; a wave of broken tile with a bough of stone over it; a wheel, a kettle and somebody's umbrella.
- **Over the gate**: a room with a grating's teeth, a stepped arch with the day's sign, a ring of lamps, two stalks with leaves, a hung chain turned
  over, a ladder with boots on strings.
- **The land lays something on both**: snow and icicles, an awning, moss, ash and a storm lamp, streamers, or a garland. **And against the wall**, outside:
  drifts of snow, sand or ash, reeds, long grass, bushes.

**The impossible towns are made of parts now.** Each was a special case in the code; now its story in the content lists what it is made of (`swept`,
`sinking`, `sealed`, `['museum', { show: 'frog' }]`), and any of them can be put together. **Six new ones came of it**, one for each people: heaps of ash with
numbers on, and a fan to blow the rest back; ten green shoots under ten glass bells; a sunken town under a painted moon; a second bubble to keep the frogs
out, and the one that got in; a whole town of sand, patted smooth; and a complete collection of snow. The seven old ones look as they did.

Only the picture changes, but for which town is impossible in the one new world in fifty that has one. **Switch**: `commons` (the look) for wells, gates and
walls; the impossible towns have none, as nothing else could stand there. **Code**: `src/view/folk/commons.js`; `oddparts.js` (the parts), `odd.js`, `oddlook.js`.
To look at them: `python3 tools/gallery.py well-curves*finders-hot-earth~1` (or `arch-`, `bank-`), and `tools/look.py folk:finders:cold!:earth:case,bell,well,bank,gate`.

**What it costs**: about 2% more triangles in a town on High; the time a frame takes, and the time it takes to build one, are the same within the noise on Low, Medium and High.

**Still weak.** The home's own well (which you build) is still the plain one. The gate towers themselves carry no snow.

## C15.8 Nine countries, not six

**What it is.** The naming test for the land: someone who has seen nothing but pictures says which of nine kinds of country each shows. The first
round got **15 of 27**. The six climates did well, but the three countries written by hand, where most worlds begin, were drawn as copies: the
salt flats as desert, the high moor as wet country, the taiga as tundra. **Each is now its own land:**

- **The salt flats** are white and flat, cracked into plates, with crusts of salt and red glasswort, and dead trees far apart.
- **The high moor** is heather: purple hillsides, rough gold grass, bog cotton, tors, and small birches in autumn colour.
- **The taiga** has firs everywhere, not only in the woods.
- To set them apart, **the open cold** has almost no firs: bare dead trees, dwarf ones bent by the wind, snow in the lee of things. **Desert woods** are
  cactus and dead wood instead of acacias, and **a steppe's woods** stand on straw.

**Put right on the way**: dry river beds were painted as wet mud where any water lay near (dark smears under the mesas); pale ground in warm
countries was taken for snow; fallen logs were mossy in deserts and ash.

**The test**: 15 of 27, then 22, then **25 of 27 (93%)**, each time on new worlds, on Medium, by someone new. Before the last round two of
the descriptions they were given were made clearer (cold: "nearly treeless"; green: "some conifers"), which may have helped a little.
The two missed: a birch wood under a mauve sky (a rare look) taken for ash, and a bare hill in the taiga.

Only the picture changes. **Switch**: `land`. **Code**: `src/view/land/country.js` says which country a biome is; the tables in `form.js`, `turf.js`,
`stones.js`, `woods.js` and `small.js` may have a row for it. **What it costs**: less on High
(the moor 324 to 273 ms a frame on the test machine, the taiga 258 to 211), and on Medium and Low the same within the noise, which is wide (Medium's taiga
gave 95, 105 and 134 against 104 to 108). After the last round the heather was thinned by a third, and room was made for all of it on High, where it had been running out.

**Still weak.** Green and wet countries are close when no pool is in sight. A wood's floor is dark brown in most countries.

## C15.7 Running water

**What it is.** Rivers stood as still as ponds. **Now they run**: the ripples go down the river, faster where it drops more, and white water breaks
round stones that stand in the stream, with a tail trailing from each.

**Where a river drops more than a metre from one reach to the next it falls**, all at once and the whole width of it, over a ledge with boulders on
its lip into a pool that is white at the foot. There are one to three in a green or wet country, up to three metres high, and you often find them at the
head of a small gorge. A river never stands higher than it did, so its banks still hold it; and there are none under a road or by a place.

Only the picture changes. **Switch**: `land`. **Code**: `src/view/land/streams.js`, asked by `terrain.js`; the current is in `waters.js` (High only: it costs
one more reading). `python3 tools/land.py temperate@12 day fall,river` photographs a fall and a stone.

**What it costs**: nothing that can be told from the noise, on High, Medium and Low, by the water and in the open (471 and 435 ms, 170 and 170, 144 and 147).

**Still weak.** Frozen rivers do not fall. A fall makes no sound of its own.

## C15.6 The strange countries

**What it is.** The rules have long had strange countries: one that glows, one that is hollow, a bitter one, an empty one, bogs and salt pans, and
eight other worlds. Most were a wash of colour over the usual land. **Now each has something that stands nowhere else**, thirty-two of them,
seen from far enough off to walk to:

- **Glowing**: trees hung with lights, and caps that light the grass at night. **Hollow**: arches one walks through, and stone flutes.
  **Heavy**: great balls that have sunk into the ground. **Sweet**: trees all blossom. **Bitter**: sulphur in dripping steps, bristling with needles.
  **Empty**: a few robed watchers, who are stone. **Teeming**: trees with more hives and nests than leaves. **Sacred**: a ring of stones.
  **Parched**: the ribs of something. **Rich**: golden trees. **Drowned**: trees on stilts. **Burned**: a chimney and a hearth, and no house.
- **Strange**: trees that coil, and parasols. **Great-wooded**: a tree of forty metres.
- **Odd grounds**: terraces of coloured hot water, glass crystals, salt pillars, bog oaks with lights about them, flowers one looks up at,
  small burning vents, and waves that froze as they broke.
- **Other worlds**: glass trees; islands in the air; sundials the size of a mill; a door at the top of a stair with light behind it; trees standing on
  their heads; looking glasses taller than a house; moons that came down, one with a ladder against it; a hand above the ash.

**The places in the sky and under the sea** got the same care. An isle has long grass moving in the wind, ferns, a ragged edge, and other isles
adrift around it. The moon has wide craters and needles of blue glass. Sea caves, sea halls, wrecks and drowned halls have banks of coral, anemones,
kelp that goes up out of the light, and shoals of small fish going round. (The floor round the pillars' feet in the sea halls was never laid: it is now.)

Only the picture changes: nothing hides a sign, a spring or a creature, they keep off roads and places, and trees and stones keep off them.
**Switch**: `land`. **Code**: `src/view/land/strange.js` (`HERE`: which country has what), `wonders.js`, `farwonders.js`, `oddplaces.js` (sky and sea); `python3 tools/strange.py`
photographs any of them.

**What it costs**, on this machine: 3 to 4% of a frame in the countries fullest of them, on High and on Medium. Places in the sky and under the sea
cost up to a third more on Medium, and are still less than half of open country. Low has the countries' sights only; Fallback has none of it.

## C15.5 Nobody sinks into the bed

From Andrew's pictures: heads lost in pillows, somebody half under the floor, a blanket's stripes dipping through the blanket, a well whose
crank was joined to nothing.

**The cause was one habit.** Each pose had a height written down for it (a bed is 0.55 m, a cot 0.45), and every new people, hairdo, bed and
cushion made it a little more wrong. **Now nothing is written down: it is measured.** Any model can be asked how high its upper side is at
any point, and a sleeper is lowered until their own back touches that, their head lifted until it lies on the pillow.

- **A blanket falls over whoever is in bed**, shaped by who is under it, in the bed's own colour, with the sheet turned down.
- **Somebody without a bed has a straw pallet**, laid where there is room for one. They lay on (in) the bare floor.
- One alone in a bed lies in the middle of it. Nobody goes to bed in shoulder wings, a scarf, or holding a hammer.
- **Toys and books left on a bed** stood up through the sleeper. They stand on the floor at its foot now. Cups and plates lie on the real top of
  their table; on a straw bed they had floated a hand's breadth in the air.
- Somebody eating with no chair left ate sitting on nothing, shins through the floor. They stand now. Nobody warms themselves standing in a stool.
- **Super Feline Mode** had it worse: cats asleep inside the sleepers. A cat gets off a bed somebody goes to, and theirs sleeps on their feet. Cats shut their eyes.
- **Sleeping animals** lie on their bellies: a hound asleep was up to 17 cm in the ground, a deer stood 20 cm over it.
- Stripes are woven into the blanket and follow its folds; mattresses no longer show through the side. The well's crank has an axle, through both posts.

**So that it stays so**: `tests/rest.test.js` lays seven kinds of dress, at every age, on every bed at every check (504 sleepers, cats among them), and
`python3 tools/sinking.py` walks into houses of every people at night, at supper, in the evening and at work, measures everybody, and
photographs whoever is wrong. The last sweep before this was pushed: 119 asleep in houses of all six peoples, nobody wrong; the one before it, with
suppers and work, about 1,500 looked at.

No switch: these are faults mended. **Code**: `src/view/heights.js`, `rest.js`, `things.js` (`settle`), `actors.js`, `src/rules/residents.js` (`pallets`).

## C15.4 The other countries, each its own

**What it is.** The five countries that were only the green one in other colours now have trees, ground and small things of their own.

- **Hot**: flat-topped acacias, now and then a baobab one can steer by, tall ribbed cactuses with arms, barrel cactuses in flower,
  century plants, red towers that ants have built. Sand is sand, without green marks in it.
- **Steppe**: deep golden grass to the knee; trees the wind has bent, all the same way; tumbleweed.
- **Burnt**: a forest of black boles with a few stripped white ones, ash blown into drifts, black glass, slag, and **embers still alive in the
  cracks of the ground**, best seen at night. They swell and fade slowly, and harm nobody.
- **Cold**: firs under loads of snow, snow on the forest floor, blades of ice standing out of the ground, and low red shrubs.
- **Wet**: leaves one could shelter under, by the bog.

Only the picture changes. **Switch**: `land`, as before. **Code**: `src/view/land/farther.js`, `small.js`, `woods.js` (`ELSEWHERE`), `soil.js`, `lay.js`.

**Medium and Low were too dear, and are not now.** `tools/bench.py`, milliseconds a frame drawn in software here, the first two measured in one run
and the last two in another:

| | v0.26 | before this piece was trimmed | v0.26 again | now |
| --- | --- | --- | --- | --- |
| Medium | 156 | 233 | 171 | 197 (+15%) |
| Low | 140 | 210 | 158 | 168 (+6%) |

So C15.1 to C15.3 may well have been over the brief's quarter on Medium too. What did it: trees of nearly one colour are drawn together, stones carry their colour with them instead of being
drawn country by country, bare patches are not asked for grass at all, and the ground below High is read four times a point and not six,
with its cliffs in beds but not in blocks. Woods below High are a little thinner (0.62 and 0.45 of High's, were 0.7 and 0.55), and grass reaches 44 and 32 m (was 54 and 40).
High keeps everything, and gains by the first three.

**Two faults mended.** Standing exactly over a corner of the ground, one saw a large flat dark patch before one's feet (it was in v0.26 too). And
cliffs' colours showed the ground's triangles near to.

**Still weak.** Cold open tundra without snow is plain. The biome naming test has not been held yet.

**Please run the benchmark** on High (it says `C15.4`), with the phone cool.

## C15.3 Towns of two peoples, and how they met

**What it is.** Any two of the six may now share a town, and you can tell by looking how that came about.

- **Marriage.** Shapes of one, surfaces of the other, and in the square **one new thing that neither had**, a different one for each pair: a clock with fins that will leave at noon, a clock that has
  melted, a tree of stone with glass fruit, a band with nobody in it, a dragon made of other people's teacups. Fifteen in all.
- **Conquest.** The rulers' great building, wall and gates among the others' houses, their banner over every door. Asked, half the town grumbles and the other half cannot see why.
- **Trade.** Whole houses of both, side by side; stalls, signs, lamps and clothes of both. The shop has four more things to sell.
- **Ruins.** Grey broken walls with dark windows, vines and fallen stone, and in each hole the warm new roof of somebody else, smoke, lamps and washing.

People speak of it when asked about their ways, and **the elder can tell how the town came to be**.

**How often.** About one town in eight (244 of 1969 in 300 worlds: 94 marriages, 57 markets, 48 ruins, 45 conquests), and only of two peoples who both live in that world. The two never wear the same palette.

**Switch**: `mixing` (Tinker, new worlds only), on trial. Older worlds have what they had: only hybrids of Burghers and Afronauts mix there. **Code**: `src/content/mixing.js`, `src/rules/meeting.js`, `src/view/folk/meeting.js`, `src/view/folk/both.js`.
The new world screen can ask for any pair and any way of meeting.

**Choices.** A ruin is the same house as ever, with everything above a jagged line pressed down to that line: so every people's ruins came free, and are their own. A town that was taken always has a wall, which one in
four has otherwise.

**Can one tell?** A fresh pair of eyes, shown twelve unnamed towns of two (Medium), named both peoples 12 times in 12, how they met 12 in 12 and who was who 12 in 12. The same test of the six peoples by
themselves: near to 72 of 72 in all four palettes, a town on the skyline 22 of 24; both misses were among six pictures the tool had taken from under the ground, and those taken again (and six more)
were 12 of 12, though one of those was a guess, the town being behind trees. Weakest: a town of the day keepers against one of the Afronauts, walled and far off.

**What it costs** (`tools/townbench.py`, Medium, a frame in the square, software drawing): Burghers alone 234 ms; a market 256, a conquest 248, a marriage 242, ruins 243 (290 before what has fallen was left out altogether).
The bot wins 33 of 60 with it and 33 of 60 without: it changes nothing the bot does.

**Mended on the way.** On another people's roofs the dome people's cupola hung in the air; the finders' walls broke where nobody had said who their neighbours were; the ruins had clock hands and
window panes hanging where the wall was gone; black sherds on white roofs were only noise from across a street. `tools/fighting.py` no longer fills its list with the buried edge of the paving, and
takes any way of meeting, as `tools/townbench.py` does.

## C15.2 Three more peoples

**What it is.** Three peoples more, each whole: houses, great building, street, wall, clothes, rooms, music, a habit to join and an impossible town.
(The names are ours; the game never says them.)

- **The dome people.** Bubbles of glass triangles with a garden pressed against every pane, that moves behind the bars as you walk by, and glows green
  at night. Two doors, one behind the other, with a small room of glass between. Pale layered suits, a leaf at the collar, a seedling under a bell on the back. Twice a day the vents
  turn and everybody stands still and breathes; you may too. At home in cold, heat and ash. *Impossible:* in a mild green meadow, sealed tight, with a second bubble going up over the whole square
  and the flowers outside each under a glass of its own.
- **The curve-builders.** Tall spires full of holes, some lit at night, one always unfinished, with scaffolding and a crane. Walls that swell, windows like eyes, a roof like a dragon's back,
  chimneys in helmets, all in broken tile. A bench winds round the square. **You may add a piece of tile to it, and it is there when you come back**, one for each time. *Impossible:* on the ice,
  all of it carved of ice, begun again each autumn.
- **The finders.** A leaning heap with a crow's nest and its flags. Walls of doors, a boat for a roof, a cistern on legs, a stack of chairs. **They build with pieces of the other peoples of
  this very world**: a stepped gable, a chrome fin, a serpent's head, a bubble, a piece of spire, and windows the way those others make them. So they look different in
  every world, and tell you who else is in it. *Impossible:* where nobody ever threw anything away. They have one spoon. It is in a museum.

**What it changes in play.** Each new world has 3 to 5 of the six peoples (it was 2 or 3 of three). Nothing is worth more with one than with another: the gain from
joining in is the same. **Old worlds keep their peoples**: which roll a world was made with is written in it, and three saves frozen from v0.26 check every town.

**Switch**: `morefolk` (Tinker, new worlds only), on trial. **Code**: `src/content/morefolk.js`; `src/view/folk/` `domes`, `curves`, `finders`, each with `-town` and `wear-`; `bubble.js`, `broken.js`.

**What it costs.** Medium, drawn in software, milliseconds a frame in the square and in a street (`tools/townbench.py`):

| | old three | dome people | curve-builders | finders |
| --- | --- | --- | --- | --- |
| square | 225, 198, 196 | 195 | 232 | 217 |
| street | 214, 202, 193 | 194 | 239 | 209 |

**Choices.** The gardens, the broken tile, the honeycomb and the nailed boards are painted by shaders on plain shapes, which is why these towns cost about what the old ones do. The brief wanted a thin
version of all three first; they came out nearly whole, so what is left is finish, not substance.

**Not done yet.** The naming test by somebody who has not seen them (`tools/naming.py` makes the sheets with all six now): I made them, so my own eyes do not count. Mixed towns are
still only the old pair. In the finders' habit you choose from the heap in words only.

## C15.1 The land, a first slice

**What it is.** The land is drawn anew, with one country (the green, temperate one) carried furthest and the other five in the same
hand but not yet finished. Only the picture changes: where one can walk, how far one sees and what stands where are the rules' own.

**What you see.**

- *Shape*: gullies run down the hills, high ground rises in ledges of bedded rock, meadows have hollows and knolls, sand and
  snow lie in dunes and drifts. Roads keep to easy ground.
- *Ground*: twelve surfaces with large patches over them, so that nothing repeats in sight; moss, litter and bare earth in woods.
- *Grass that is grass*: blades in tufts, cropped here and deep there. The wind goes over it in waves; it parts round your legs, and lies flat
  about prints, creatures, things let fall and bad ground, so that it hides none of them. Flowers grow in drifts by country.
- *Woods to be in*: big trees, young ones, bushes, stumps and fallen trunks, thick or thin; lone oaks and copses outside; willows by water.
- *Stones by country*: boulders, outcrops, scree, tors, shards, columns, hoodoos.
- *Water*: clear at the edge and dark in the deep, with ripples that drift, thin foam, and new ice.
- *Weather*: rain darkens the ground, fills the hollows and rings on the puddles; snow settles. Rain, hail and snow fall at a believable size.
- *Roads* that simply stop now peter out, and where turf has an old road back it is the land's own turf.

**Switch**: `land` (Tinker, the look), on trial. Fallback keeps the old land. **Code**: `src/view/land/`.

**What it costs**, drawn in software here (milliseconds a frame, seed 12, v0.26 and now):

| | open | wood | at one's feet |
| --- | --- | --- | --- |
| Medium | 116, 131 | 153, 169 | 100, 114 |
| High | 311, 330 | 408, 477 | 273, 331 |

Seed 11 on Medium costs more: 102 and 129, 137 and 179, 88 and 116, so a wood there is 31% dearer, over the brief's 25%. **To be brought down**.
`tools/bench.py` itself has not been run to the end for v0.26 and now: these are from a shorter measure at three places.
More is drawn in one go than before (High about 200 to 270 draws in the open and in woods, was 130 to 190). What a phone makes of it only the phone can say.

**Choices.** Medium and Low have thinner grass and woods 0.7 and 0.55 as thick as High's. The benchmark has two new scenes at its
end of the land part, *Green land, day* and *Green wood, rain*; the old scenes are the same, so that reports can be compared.

**Crossing a border** takes a little more building than before: 2.7 s of work in all on Medium here (was 2.5), its longest step 73 ms (was 66),
so on this slow machine the next country is there after 20 s where it was 15.

**The browser test** plays a random world, and once its traveller died of thirst in a meeting and was then asked to walk over a border. It is now given
back its life first.

**Still weak.** Bare earth in dry and burnt countries is much alike. Tree crowns are angular far off. Dead woods in the cold are thin. Next: each of the
other five countries, one at a time.

**Please run the benchmark** on High (it says `C15.1`), with the phone cool.

---

# Commission 14

**On merging (v0.26):** Andrew merged all of it. The two switches (`peoples` in the run, `folk` in the look) went, with every check of them; the same bot
plays the same 40 worlds with the same result. An old save with it switched off has it on again. The older way of building stays for one kind of town: those of the people who never fell.
Not yet tried when it was merged: the benchmark on the phone with C14.16, and the long run, to see how High does on a warm phone. The brief itself (`COMMISSION.md`) can be had from the commit `d126e7a`.

The brief (COMMISSION.md): peoples you can tell apart, in a world worth looking at. Finished and merged. Pieces, newest first.

**From Andrew, playing v0.25:** he noticed that you veer off your line when walking blind (`veer` in `src/content/astray.js`), took it for a bug, and loves it. **It stays.**

## Summary

Towns belong to peoples now. You can tell whose a town is from its skyline, what land it stands in from its street, and all of it in four schemes of colour, on a new engine and in a new light.

| Piece | What you see | Switch | Commit |
| --- | --- | --- | --- |
| C14.1 | the same picture on Three.js 0.188, now inside the page | none | `4ac0bf3` |
| C14.2 | Menu, Settings, Run the benchmark; High is not lost quietly | none | `c34e796` |
| C14.3 | long views, real shade, lamps, mist, night skies (High) | none | `e3e55cd` |
| C14.4 | two peoples, a thin slice, and the first mixed pair | `peoples` (rules), `folk` (look), merged in v0.26 | `76fe0c3` |
| C14.5 | the burghers, whole | the same | `768527e` |
| C14.6 | the Afronauts, whole, and music on the one | the same | `46b14cc` |
| C14.7 | the daykeepers, whole; towns drawn more cheaply | the same | `9d69a9c` |
| C14.8 | six lands in the streets; four impossible towns | the same | `b7d6595` |
| C14.9 | rooms of their own | the same | `86f8a97` |
| C14.10 | Super Feline Mode on every people, wayfarers, How to play | the same | `7a4821c` |
| C14.11 | the naming test and what it changed | the same | `7fe1c92` |
| C14.12 | no more freeze at every step in a town (after Andrew's first report) | none | `19e6849` |
| C14.13 | what is behind you is not drawn | none | `e0e62d7` |
| C14.14 | surfaces no longer flicker | none | `5edeaa6` |
| C14.15 | lighter towns, less kept in memory | none | `7fd8c90` |
| C14.16 | no hitch as a town comes into sight | none | `d126e7a` |

**Measured**, v0.25 and now, drawn in software here. *High can only be measured on the phone: Andrew's first report is in C14.12.*

| | v0.25 | now |
| --- | --- | --- |
| A frame in the open, Fallback / Low / Medium | 32.5 / 137.7 / 151.5 ms | 32.1 / 135.1 / 156.7 ms |
| Triangles there, Low / Medium | 511 / 682 thousand | 609 / 866 thousand |
| From opening the page to a world on the screen (three tries) | 5.8 to 6.3 s | 5.5 to 6.9 s |
| The page | 2.8 MB, and Three.js fetched from outside | 2.5 MB (made small), nothing fetched |
| The bot, 150 worlds, two sets of seeds, `peoples` off and on | 68, 72 wins | 68, 72 wins |
| The naming test, near and from the skyline alone | | 36 of 36, 12 of 12 |

In the middle of a town Low costs about what the same town costs with `folk` off, and up to a fifth more in the dry, wet, ash and grass lands (C14.7, C14.8).

**The three best.** The town square at eight in the evening, when a whole town comes down on the same beat as the lamps and the music. The mixed pair: a stepped gable with portholes looks like something
somebody meant. And the burghers in the waste, who have nearly finished sweeping it.

**Still weak.** *Too many Afronauts*: only they live in the cold, and there is much cold. *The furniture is everybody's*: red carved chairs in a ship. The village well is the same everywhere, and so are the beams over
the gates. The walls of a town take only their stone from the land. The burghers cost the most to draw. From far off a pale daykeepers' town is the hardest to know. The burghers' ruffs and tall hats
are nearer 1600 than 1500. Shadows do not sway with the trees.

**What commission 15 should change in the frame.**
1. Another people for the cold first; that alone settles the balance.
2. Furniture asked for from the skin, as walls are: `chair`, `table`, `bed`, `chest`, `lamp` would do most of it.
3. The town plan is still one for all. The bones could say how wide a street is, and where the great building stands.
4. `odd` in the frame is a list of special cases (`lean`, `plain`, `town`); with four more peoples it wants to be parts one can put together.
5. *Condition* is in the frame and has one value. The ground for it is ready: `fixes.js` and `lands.js` already change a finished town from outside.

---

## C14.16 A town coming into sight no longer stops the picture

**The eleven seconds of the last report**: Andrew had turned the screen off. No fault of the game.

**Andrew's report on C14.15** (High, a clean run, drawn at 1079 x 2242):

| Scene | middle | 95% | worst | over 34 ms | cost | ours | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 50.1 | 217 | 8% | 28.6 | 6.2 | 278 | 2.06M |
| Forest, morning | 16.7 | 25.0 | 200 | 3% | 29.0 | 6.5 | 262 | 2.29M |
| Evening, far sight | 16.7 | 16.8 | 33 | 0% | 27.2 | 5.8 | 262 | 2.54M |
| Storm | 16.7 | 50.1 | 400 | 12% | 22.4 | 5.2 | 234 | 1.55M |
| Town, day | 16.7 | 41.8 | 233 | 6% | 33.8 | 7.3 | 401 | 2.89M |
| Town, night | 16.7 | 25.0 | 42 | 0% | 38.2 | 8.7 | 499 | 3.22M |
| Town, on foot | 16.7 | 16.8 | 158 | 2% | 33.7 | 7.6 | 548 | 3.63M |
| A room | 16.7 | 16.8 | 25 | 0% | 27.4 | 6.1 | 147 | 764k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 19.3 | 2.0 | 64 | 225k |

Town by day, cost: as it is 41.0, half the points 33.5, shadows not redrawn 34.6, no air 34.3, no finish or air 38.9, sky only 16.1. First scene again 29.3 (was 28.6): no warmth to speak of. Mean cost 28.8 (was 29.8). Heap 712 MB
(was 1020). First picture 4.2 s (was 2.5 s; runs have ranged from 2.1 to 4.8).

**What it says.** Every scene has the screen's full rate as its middle. The cost of a frame hardly fell with the shared corners (about a millisecond, within what two runs differ by); the memory did. What is left to feel is the hitches: the new lines
say 217 to 400 ms, the page busy, not our drawing, no new shaders.

**What it was.** Places further off are built a little each frame after the land is on screen, but some of the steps were not little: all the walls of a town joined, outlined, cut up and packed at once (471 ms in the storm's world here; C14.15 had
made these steps longer), and a town's whole outer wall raised at once (up to 319 ms).

**What was done.** A town's parts are sorted by the square of ground they stand on before they are joined (`lots` in kit.js), and each square is joined, outlined and packed in steps of its own. The outer wall goes up a few lengths at a time. The
longest step here is now 65 ms, and the whole takes no longer than before.

**Please run the benchmark again** on High: the "Held up in ..." lines should be gone or much shorter.

---

## C14.15 Lighter towns, and less kept in memory

**Andrew's report on C14.14** (High; the first with what is behind you left out):

| Scene | middle | 95% | worst | over 34 ms | cost | ours | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 25.0 | 108.3 | 11335 | 20% | 30.1 | 5.8 | 269 | 2.00M |
| Forest, morning | 16.7 | 16.8 | 42 | 0% | 24.4 | 5.7 | 238 | 1.88M |
| Evening, far sight | 16.7 | 16.8 | 33 | 0% | 27.8 | 6.2 | 304 | 2.38M |
| Storm | 16.7 | 33.4 | 225 | 4% | 26.0 | 5.8 | 238 | 1.58M |
| Town, day | 16.7 | 41.7 | 117 | 5% | 35.1 | 7.3 | 422 | 2.94M |
| Town, night | 16.7 | 25.1 | 25 | 0% | 39.2 | 8.1 | 509 | 3.25M |
| Town, on foot | 16.7 | 16.8 | 67 | 2% | 34.8 | 7.4 | 506 | 3.28M |
| A room | 16.7 | 16.8 | 17 | 0% | 29.8 | 6.0 | 144 | 699k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 20.8 | 1.9 | 67 | 243k |

Town by day, cost: as it is 36.7, half the points 38.1, shadows not redrawn 36.9, no air 35.3, no finish or air 33.1, sky only 15.5. First scene again: cost 43.0 (was 30.1). Heap 1020 MB.

**What it says.** The town at night runs at the screen's full rate for the first time (16.7, was 25.0), and walking in town is smooth (95% of frames within 16.8, was 50.0). Half the points save nothing, nor do the shadows: the
cost is in the number of corners and models, not in the painting. And two things are not explained: one stall of **eleven seconds** in the first scene, and that same scene dearer at the end than at the start.

**What was done.**

- *Shared corners* (`share` in weld.js). Every triangle of a town had three corners of its own. Those that are alike in everything are now one, in finished towns, hamlets, ruins, landmarks and furniture. `tools/shared.py` (now in the full check) draws the same moment both ways: no difference. A land with all its far towns takes about 0.75 s more to
  build here (5.0 to 5.8 s), nearly all of it after the first picture, a little each frame. Frames cost the same here, where there is no graphics card; what it gives a phone the next report will say.
- *Old places are let go sooner* (`thin` in scene.js). Up to 48 places were kept whatever their size, thirteen whole towns among them. Now those in view stay, and 75 MB of others.
- The same journey through three worlds holds 457 MB of models here, was 687.
- *The benchmark tells what a stall was*: a line "Held up in ..." says how much of it was our drawing, how much something else that kept the page busy, whether shaders were made, and whether the page was out of sight.

**Not known**: what the eleven seconds were. (Also seen once here, and not again in 46 starts and 5,300 worlds: a page of the readable build that failed as it opened, "undefined is not iterable".) They could not be brought about here. Less memory may help, if it was the browser tidying up; the new line will say if it happens again.

**Please run the benchmark again** on High, with the phone cool and the game in front throughout.

---

## C14.14 Surfaces that flickered

**Andrew, on C14.12**: "Walking in towns isn't choppy anymore. Some surfaces seem to flicker."

**What it was.** Where two faces of different colours lie in exactly one plane, the graphics chip cannot tell which is in front, and the answer changes as one walks: the underside of the Afronauts' upper decks, the tops of their
drums, beams let into walls. `tools/fighting.py` counts such faces in a town. Before, over a thousand square metres of them in some towns, most of it hidden between storeys. Each part of a town is now a hair larger or smaller
than its neighbours (up to a centimetre), so there is always one in front. What lies on the ground was layered by hand and is left alone. What the tool still finds is mostly inside walls and under snow.

**His two reports on C14.12** (High; the second in brackets where it differs by more than a little):

| Scene | middle | 95% | worst | over 34 ms | cost | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 33.3 | 92 | 2% | 31.8 (29.3) | 228 | 2.41M |
| Forest, morning | 16.7 | 25.1 | 67 | 1% | 29.4 (31.9) | 244 | 2.91M |
| Evening, far sight | 16.7 | 16.8 | 42 | 0% | 31.0 | 275 | 2.90M |
| Storm | 16.7 | 33.4 | 208 | 3% | 31.0 | 252 | 1.98M |
| Town, day | 16.7 | 33.2 | 150 | 3% | 39.0 (34.5) | 312 | 3.81M |
| Town, night | 25.0 | 33.3 | 92 | 1% | 42.9 | 383 | 4.42M |
| Town, on foot | 16.7 | 50.0 | 125 | 5% | 38.2 | 379 | 4.15M |
| A room | 16.7 | 16.8 | 17 | 0% | 26.4 | 121 | 965k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 18.8 | 64 | 225k |

Page to first picture 2.6 s and 2.1 s; heap 1144 MB. The same thing measured twice differs by up to 4 ms, so a smaller gain than that proves nothing.

**The old page in the phone.** He chose the new build and got the one before: the list of builds was fresh, the game itself came out of the browser's store. The list's links now name the commit, so that this cannot happen
(`tools/site.sh`; it is `main` that publishes, so only once this is merged).

---

## C14.13 What is behind you is not drawn

**Andrew asked**: "are interiors and obscured NPCs/objects being rendered, maybe?" Yes, though they were not the weight. Counted in the benchmark's town by day, High, of 2.8 million triangles a frame (a mean; the report gives
the most): people and all other things that move some 40 thousand, rooms seen through doors under 30 thousand, trees 990 thousand, the houses 1.3 million with their lines and shadows. The trees all round were drawn whichever way one looked,
and a town was one piece: all of it or nothing. A phone held upright sees 37 degrees of the 360.

**What is new.** Trees, rocks and crops are sorted by whether they are in view (`lookFrom`, plants.js), those out of view kept only for the shade they throw into it. A town is cut into squares (`squares`, buildings.js), the far
woods into slices, and the rooms are left out when behind one. The picture is the same: `tools/unseen.py` draws the same moment with everything and with only what is in view, and compares them point by point; it is now one of the checks.

| The benchmark on High, the most triangles in a frame | before (the phone's report) | now |
| --- | --- | --- |
| Open land | 2.40M | 1.13M |
| Forest | 2.91M | 1.20M |
| Town by day | 3.81M | 1.71M |
| Town by night | 4.42M | 3.01M |
| A room | 737k | 419k |

(The "now" was counted here, on a smaller screen of nearly the same shape.)

*What stands hidden behind a house* is still sent, though not painted: the chip sorts that out by itself. Leaving it out as well would take a rule for what hides what. Whether that is worth it, the next report can say.

**The benchmark says more**: "ours" is the part of a frame's cost that is our own work and not the graphics chip's; and for the town by day it takes the frame apart: with half the points, without new shadows, without the air, without the
finish, with the sky alone. That says where to cut next.

> **Andrew, please run it once more**, on High. The line that begins "Town, day, cost ms" is the one that matters.

---

## C14.12 No more freeze at every step

**Andrew's first report** (C14.11, Pixel 11 Pro XL, High): "When playing, the town scenes are very slow."

| Scene | middle | 95% | worst | over 34 ms | cost | draws | triangles |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Open land, afternoon | 16.7 | 33.4 | 217 | 5% | 31.8 | 228 | 2.40M |
| Forest, morning | 16.7 | 33.3 | 100 | 2% | 30.1 | 243 | 2.91M |
| Evening, far sight | 16.7 | 16.8 | 50 | 0% | 29.6 | 271 | 2.89M |
| Storm | 16.7 | 33.5 | 250 | 4% | 30.4 | 252 | 1.98M |
| Town, day | 16.7 | 41.8 | 75 | 7% | 36.4 | 313 | 3.81M |
| Town, night | 25.0 | 33.4 | 108 | 1% | 43.7 | 382 | 4.42M |
| A room | 16.7 | 16.8 | 17 | 0% | 28.4 | 116 | 737k |
| A dungeon | 16.7 | 16.8 | 17 | 0% | 16.7 | 64 | 225k |

Drawn at 1079 x 2242, page to first picture 4.8 s, no warmer at the end (32.8 against 31.8), WebGPU offered, heap 1144 MB.

**What it was.** At every tile you cross, all that can change is put out anew. Among it were the springs of the land, and each spring's ring of stones was *made* anew, seven springs and some 190 ms each time. A tile of the
land is 28 m, and nobody noticed; a tile of a town is under 4 m, so in a town the game stood still twice a second. It has done so since before v0.25. A spring is now made once and copied: 10 to 15 ms a
step, here. The benchmark could not see it, as its camera glides and takes no steps; it has a new scene, **Town, on foot**, which does. (Its "screen asks for a frame every" also drew the game meanwhile, and so said
25 ms; mended.)

---

## C14.11 The naming test, and what it changed

**The test** (`tools/naming.py`): 36 pictures of houses, streets and people and 12 skylines, every people in every palette, in four lands, on Medium, shuffled and numbered. A fresh agent that had never seen
the game was told in words which three peoples there are and had to say whose each picture is. **Near: 36 of 36. Skylines: 12 of 12** (asked for: 9 in 10 and 8 in 10). The same places turn up for each people, which helps
a clever guesser a little. It was least sure of the daykeepers: their *people* judged alone, and their skyline when pale.

**What it changed.** The daykeepers' women have a woven panel on the breast and a band down to the hem instead of buttons and a sash, and their hair stands up in two clear loops; more men wear the cloak, some have feathers
in the topknot, and the European belt is gone. Their windows have poles and a rolled mat, not shining panes. The lamps let into the Afronauts' roads have a rim: by day they looked like stains.

**Left as it is.** The great smoke over every town is a signpost of the rules (it is how you find the first one), so it stays the same for all.

**Also mended.** Tests started side by side could read a half-written build and fall over.

**Pictures** in `docs/look/c14/`, on High: `then-and-now`, one sheet for each people, `culture-by-land`, `culture-by-palette`, `mixed-pair`, `impossible-towns`.

> **Andrew, please run the benchmark on High once more**, in this version: Menu, Settings, **Run the benchmark**, then **Copy the report**. With the Long run too, if the phone can lie still for ten minutes. High is
> the one thing nobody but you can measure.

---

## C14.10 Cats, wayfarers, and a page in How to play

**What it is.** The peoples reach the last corners. *In Super Feline Mode* every people's houses have ears (on the top step of the gable, on the dome, one on each of the two houses at the top of the great
stair) and cats sit where a cat would: on a step of the gable, on the rim of the saucer, on the corner of a flat roof. Hats sit up between the ears instead of being sunk in the head, a feather crest too,
and the cats of the ship wear star glasses over round eyes. *Wayfarers* at their fires are now of one of the world's peoples, dressed like them, and the talk says by what you know them. *How to play* has
a paragraph on the peoples, and the Almanac says what each does together and when.

**Also mended.** The six old stones round the square of a town that keeps the old lore were drawn as brick posts, and looked like something forgotten by the builders. They are rough stones now, with the
people's sign cut in. All wayfarers used to have the same face; each has their own now.

**Switches.** `peoples` and `folk`, as before; no new state in the save.

---

## C14.9 Inside: a room belongs to its people too

**What it is.** Walk in at a door and you are still among the same people. *Burghers:* panelling to the elbow in the colour of the door, lozenges in a band under the ceiling, panes set in lead, folded
shutters, scrubbed boards. *Afronauts:* smooth white, three stripes running round the room and a great ring of them on the floor, portholes, lamps let into the ceiling, a star over each door. *Daykeepers:*
the foot of the wall in the colour of the house, a line of discs, stepped frets under round poles, windows set deep in stone, a cloth drawn aside in each doorway.

It follows the surface, the palette and the land, like the outside, so a mixed people has the rooms of the parent whose walls it has. Rugs, hangings and curtains are dyed in the town's colours. The
furniture itself is the same for all, as the brief allows. A house that has stood empty has the colours under years of dust, and no pattern.

**Also mended.** A leg of the ship came down through the ceiling of the room below.

**Weak.** The chairs: heavy, wooden and red, in a ship. Furniture for each people is work for commission 16.

---

## C14.8 The land comes into the town, and four towns that should not be there

**What it is.** Until now a town in the desert and a town in the bog differed by their light. Now you see where you are from the street:

| Land | What it does to a town |
| --- | --- |
| Dry | sails of cloth hung across the streets, throwing shade you can walk in; palms; sand between the houses |
| Wet | plank walks beside the streets, puddles, reeds, porches over the doors, damp up the walls |
| Cold | snow swept into banks along the streets, icicles, woodpiles, and somebody has made a snowman |
| Ash | ropes from post to post to hold on to when it blows, a lamp on each post, earth heaped against the walls |
| Grass | tall streamers that show the wind, tall grass, hay |
| Green | grass, trees, flowers at the foot of the walls |

Each is built once, and carries the sign of the people who put it up: a parted lozenge, a star in a ring, a day with steps going up to it. A new people only has to say what its sign looks like.

**The colours of the ground are now those of this ground.** In the "Earth" palette the walls and roofs are ochre in the dry country, moss and lime in the wet, slate and dark wood in the cold, straw in the grass
country, soot and rust in the ash. The Afronauts take no notice, as ever.

**The impossible towns** (about one world in fifty; ask for one with World settings, "A town where it ought not to be"):

- *Burghers on the ice.* Every house leans, each its own way. The town hall is straight. It has been measured.
- *Burghers in the salt waste.* The sand is swept into heaps, in rows, with a number on each.
- *Daykeepers on the ice.* The gardens are frozen fast in the canals, and the gardeners pole past on skates.
- *Afronauts where nobody landed.* No ship: the hall is a green hill with portholes and a tree on it. Over the square hang a painted sun and painted clouds, to show how the weather is done.

A test sees to it that every people has such a land, with words and a look for it.

**Also mended.** The square and its wheel, and the middle of the streets, were laid half a tile off the well.

**What it costs.** On Medium about a twentieth. On Low, towns in the dry and ash country take about a tenth longer to draw than with the peoples off; elsewhere the same.

**Weak.** The wall round a town and the gates take nothing from the land but their stone.

---

## C14.7 The daykeepers, whole: stairs into the sky, and a day for every house

**What it is.** The third people, after Mexica building at its height. Their hall is a stair into the sky: four painted stages, a broad double stair up the front with serpents looking out at its
foot, two bright houses at the top and a fire between them that is never let out. Ordinary houses are rooms in steps, two rooms with a roof on pillars between them, or a small platform with a stair of its own.
Flat roofs with stepped teeth, red feet to the walls, rows of discs, cloth for doors. In wet, mild and cold lands a narrow canal runs down each side of the streets, with gardens afloat in basins; where water is
dear, a painted band instead. The square is the wheel of the twenty days, and you walk on it.

**Their obsession, in play.** Every house has the sign of a day over its door (twenty signs, drawn for this in blocks of seven by seven). When that day comes round, about one house in twenty a day,
it is hung with flowers, there are petals on the step and food on a cloth, and its people eat outside from noon until two. They are the same days the rules count: read the sign, ask what day it is, and
you know whose turn it is tomorrow.

**What they wear.** Woven cloth with banded hems, cloaks knotted on one shoulder, collars, discs at the ears, hair wound up or cut straight. Long green feathers are only for the one who counts the
days. No skulls, no sacrifices, and I took feathers off everyone else after a first look, as they had begun to look like a costume.

**Any shapes under any surface.** All nine pairs of the three peoples now build (`daykeepers*afronauts`: a platform with portholes; `afronauts*daykeepers`: a ship with a fan of feathers for fins), though
only the one pair is rolled in worlds.

**What it costs.** `tools/townbench.py` is new: a town of each people against the same town with their look off. The first count was bad (Medium drew up to 2.2 million triangles). Now, in milliseconds
of slow software drawing, standing in the square:

| | off | burghers | Afronauts | daykeepers |
| --- | --- | --- | --- | --- |
| Fallback | 35 | 42 | 38 | 38 |
| Low | 142 | 148 | 138 | 142 |
| Medium | 154 | 188 | 168 | 173 |

What did it: flat paint has a layer of its own that is drawn once, not again for its outline and its shadow; below High slender things have no shadow; Low has the shapes and bands without the small things.

**Also mended.** Making the same world again with another people showed the old people's town. A house changed its colour with the quality level.

**Please run the benchmark again** when you have a minute (Menu, Settings, Run the benchmark): the peoples are all in now, and High is what I can least judge from here.

**Weak.** The well in the middle is still everybody's, and so are the lone stone pillars in the streets. The burghers are the dearest to draw.

---

## C14.6 The Afronauts, whole: everything on the one

**What it is.** Their streets, their square and their beat. The square is a floor of coloured tiles, lit from under at night, with stacks of speakers at its corners and a mirror ball on a bent mast.
Three stripes run down each street and open round a star. Beside the houses: egg chairs, dishes that listen to the sky, tall glasses with something warm moving in them, a round little car on fat wheels.
A walled town has a smooth fence with a line of light, and rockets for gate posts.

**Their obsession, in play.** The town has one beat, ninety-two to the minute, and everything is on it: lamps and lit floors swell on the first beat of each bar, hammers fall on it, feet fall on it as
people walk, and so does the music, which begins its bars there. At eight in the evening most of the town is in the square, dancing, down together on every beat and arms up on the one. You can step in.

**The music is original**, composed by the game's own composer as before (`strut` in `src/content/music.js`): a bass that leans on the first beat and answers off it, a reed of electricity, a dry
little set of drums. Each of their towns has its own tune. The day-counters have theirs as well: a clay flute over a log drum.

**Careful with light.** The lamps swell once a bar, less than once in two seconds, by about a third; a check in `tests/pieces.test.js` listens to a minute of it. With reduced motion asked for they do
not swell at all.

**Weak.** By day the lit tiles of the floor look dull. The well in the middle is still a village well.

---

## C14.5 The burghers, whole: streets, walls, and seven o'clock

**What it is.** The burghers' towns now have streets of their own, not only houses: cobbles with a gutter as straight as a ruler, stalls in two rows that face each other, clipped trees in pairs, brooms on
a rack by size, a board with the rules, and a tall striped maypole with the guilds' shields. A town with a wall has one with a roofed wooden walk along the top, and timbered gate towers under pointed
roofs. The hamlets on the land are built by whichever people of this world is most at home there.

**Their obsession, in play.** At seven and at six the clock strikes, every household sends somebody out with a broom, and the street is swept. You can take the other broom.

**The hook under it.** What a people does together is data (`habit` in `src/content/folk.js`) and goes into the people's days (`HABITS`), so the others have theirs too, from now on in the rules: the
day-counters eat in the street before the houses whose day it is, and the Afronauts dance in the square at eight. Joining in takes a quarter of an hour, can be done once a day in a town, and is worth
the same with everyone. Keepers of doors never leave them for it, and nobody stands in a doorway: `tests/pieces.test.js` follows them for twenty days.

**The frame.** A culture has a fifth thing now, `town` (`src/view/folk/street.js`): paving, square, things, wall and gate. It goes with the bones, and asks the skin for its walls and roofs: so in a mixed
town the gate towers wear chrome domes and the brooms are still on their rack.

**Weak.** The stalls and carts are everybody's, in their colours. Nothing yet happens if you leave a mess.

---

## C14.4 The peoples, a thin slice: two of them, told apart from the road

> **Andrew, one more run of the benchmark, please** (High, the first line says C14.4). Its two town scenes are the ones this changes. And if you have the time, walk into two or three towns: can you say
> whose each one is before you reach the gate?

**What it is.** A town now has a culture, and the frame that makes one (`src/content/folk.js`, `src/rules/folk.js`, `src/view/folk/`): *bones* (shapes), *skin* (surfaces), *body* (clothes and hair)
and *habits*, in the materials of the *land* it stands in, coloured by a *palette*. Two cultures are drawn so far, small: a few houses, one great building, people of all ages.

- **Burghers.** Narrow gables like stairs, shoulder to shoulder; beams in the walls; upper floors that lean out; window boxes; a hall with a clock that shows the right time. Ruffs, breeches, winged caps.
- **Afronauts.** Domes on legs, round windows, chrome and stripes; the ship they came in is the town hall, with its fins over the roofs. Star glasses, great hair, flares, tall shoes, capes.
- **Both at once.** The children of the two (a hybrid race) build with one parent's bones under the other's skin: stepped gables in chrome and rainbows, or a half-timbered ship. Either way round.
- **The third**, the day-counting people, exists in the rules (names, words, lands) but is not drawn yet: its towns still look as they did in v0.25.

**In play.** Each world has two or three cultures (now and then one more, for a land where the others would not live), and gives each race one. The first time you come into a town you are told who they
are, by the name they use for themselves; later only a line at the gate, once a day. *Ask about their ways* is new in a talk. The journal keeps every people you have met. The new world screen can
choose culture, land and palette.

**What changed in worlds.** *New* worlds: a town's race is one the world offers and that would live in that land, so its elder, merchant and people have other names than the same seed gave before
(`tests/snapshot.json` was rewritten for this, on purpose). If nobody on offer would live in a land, one fixed neighbouring race per culture does. Nothing else moves: over 60 seeds, made with the switch
on and off, only names differ. *Old* worlds keep their towns, races, names and troubles; their towns get the new look, worked out from the race they had.

**Numbers.** 400 worlds, 2588 towns: 1325 Afronaut, 728 day-counters, 501 burgher, 34 mixed; 15 worlds with an impossible town (1 in 27 here; the chance of trying is 1 in 50 for every world, and
over 20,000 seeds it is 1 in 51 to 53, so these seeds are lucky). The bot, 150 worlds each of three seed sets, wins 68, 72 and 80 with the peoples and 68, 72 and 80 without, with the same deaths:
the rules use a town's race for names only.

**Choices.** The great building of a black and white town has the one red door in it. Neon only burns at night. A wide burgher plot is a row of two or three narrow houses. Wide roofs and jetties stay above
your head, so no street is narrower than before.

**Weak.** *Too many Afronauts*: they alone can live in the cold, and there is much cold. The street things, town walls, hamlets and rooms are still everybody's. Their one beat, the sweeping
and the freshly painted houses are told and not yet seen.

**Switches:** `peoples` (rules: `NO=peoples` in the playtest) and *Towns built the way their people build* in the look.

---

## C14.3 The new light, on High

> **Andrew, please run the benchmark again**, on High, with this version (its first line says C14.3), and once **Long run** if you have ten minutes and a charger. If the picture is not
> at 60, the parts below are switched one by one in `src/view/quality.js` under `high`, and the report says which scene is the heavy one.

**What it is.** High is no longer Medium with more of everything: it is lit in its own way.

- **Shadows from your feet to the hills.** Three boxes of shadow, fine near you and coarse far off (`shadows.js`). The hills throw them too, long ones in the evening. The edge is soft
  by a hand's breadth.
- **The air** (`air.js`). Shade gathers where things meet; the sun comes through leaves and between houses in beams; mist lies in the low ground at dawn and dusk; the haze toward the sun is
  the sun's colour; your eyes take a second or two to get used to a dark room or a bright field.
- **The real land out to the horizon** (`farland.js`). What stands five kilometres off is really there, read off the same noise the regions are cut from: walk to that range and you will come
  to it. Woods as clumps, towns as roofs with lit windows at night. The mountains are drawn up a little and gathered into ranges, as a painter does.
- **Lamps and fires give real light** (`lamps.js`), the nearest with shadows. Underground your lantern is held out to one side, so that what comes at you throws a shadow behind it.
- **Clouds** shade themselves and shine at the edge against the sun, and **their shadows pass over the land** (this on Medium as well).
- **The night.** The river of stars with its dark rifts, a falling star now and then, and northern lights over the cold lands.
- **Quiet moments.** Stand still for a while, or meet somebody face to face, and what lies far behind goes soft.

**In play.** Nothing in the rules changes. By day on High you see about four times as far, so a far mountain can be steered by. In storm, fog and at night you see as far as before: that is
a rule of the game and not of the picture.

**What it costs, drawn in software here** (a stand-in for a weak device; High can only be measured on the phone). Frame time in ms, v0.25 and now:

| Level | v0.25 | now |
| --- | --- | --- |
| Fallback | 30.5 | 29.8 |
| Low (two worlds, measured by turns) | 133, 167 | 133, 167 |
| Medium | 149 | 155 |

**Choices.** The sun's boxes are redrawn every frame, every second and every sixth. Fire inside a house does not light the street but for the nearest, whose light the walls stop. The painted
ridges stay on Low and Medium. *Still weak:* shadows do not sway with the trees; the seam where the drawn land ends can be found by somebody who looks for it from a height.

---

## C14.2 A benchmark in the game, and High is held on to

> **Andrew, please run this one** on your phone, on High: Menu, Settings, **Run the benchmark**, wait about a minute, **Copy the report**, paste it to Claude. It measures the
> picture as it was in v0.25, on the new engine: the number everything after it is compared with.

**What it is.** Eight fixed scenes in fixed worlds (open land, a forest, evening, a storm, a town by day and by night, a room, a dungeon), seen from a camera that always takes the
same way, and then a report: device, graphics chip, whether the browser offers WebGPU, size of the picture, frame times (middle, 95 in 100, worst), draw calls, triangles, memory, load
time. "Cost" is a frame waited for until the chip has truly finished it, so it shows how much room is left even when the screen holds the rate at 60. The first scene is flown again
at the end, to see whether the phone grew warm; **Long run** goes on for ten minutes more. Your own game waits, and nothing of the benchmark's worlds is saved.

**High is not lost quietly.** When 60 frames a second are not held, the picture first gets a little less sharp by itself, in three steps down to 70% along each side, and sharp again
once there is room. If fewer points do not help, it goes back to sharp. Only when that is not enough does a level go, as before; and then a note says so and stays until it is
answered: **Keep High** goes back and never lowers it again. `tests/watch.test.js` plays the watch on made-up devices.

**WebGL 2 or WebGPU: WebGL 2.** The same small scene (600 moving boxes with shadows) in both of Three.js 0.188's renderers, here, without a graphics card, so only our own work is measured:

| | `WebGLRenderer` | `WebGPURenderer` (fallen back to WebGL 2) |
| --- | --- | --- |
| Our own work a frame | 3.3 ms | 20.1 ms |
| First frame | 133 ms | 433 ms |
| Code in the page | 744 KB | 1122 KB |

- *Gain*: compute shaders and cheaper draw calls, where WebGPU is really there. Nothing in this commission's list needs them.
- *Cost*: the new renderer takes none of our shaders. The cel light rewrites Three's own (13 places), on top of 20 patches and 16 whole shaders, and all of it would be written again in
  another language.
- *Certainty*: a phone without WebGPU would fall back to something six times slower than now. The report says whether this phone offers it. The question can be asked again when that is known.

---

## C14.1 A new engine under the same picture

**What it is.** The game drew with a Three.js from 2021 (r128), fetched from another site each time. It now draws with the current one (0.188), which is inside the page, on WebGL 2.
**In play.** Nothing looks different, on purpose: the new light needs this under it. The page needs nothing from the network any more to start.

**Is it the same picture?** `tools/same.py` (new) freezes the clock and the dice, photographs the 53 scenes of `tools/look.py` in both pages, and subtracts one from the other. The
v0.25 page against itself gives exactly nought.

| Level | Scenes | Furthest apart, of 255 | Points more than 8 apart, in any scene |
| --- | --- | --- | --- |
| Fallback | 52 | 0.9 | none |
| Low | 53 | 1.1 | none |
| Medium | 53 | 1.1 | none |
| High | 53 | 1.1 | none |

48 of the scenes on every level are within a tenth of one step. The furthest apart is always the dungeon: one step of brightness, a matter of rounding, which nobody can see.

Pictures: `docs/look/c14/engine/` (left v0.25, middle now, right the difference, four times as strong).

**Size.** 2315 KB with Three.js inside; v0.25 was 2751 KB and fetched another 600. The build now shrinks the code (`--plain` leaves it readable).

**Choices made.**
- Colours stay the game's own numbers: Three's newer colour management is off. Light and colour can be done properly where it shows, in our own shaders.
- Shadows are read with the device's own comparison, so High's fine shadow edge takes four readings instead of sixteen.
- No switch, as the brief says: v0.25 is there to compare with.

---

# Commission 13

**On merging (v0.25):** Andrew merged all of it. The three switches (`home`, `company`, `stay`) went, with every check of them and the
tests of them off; 50 worlds played at random, with homes, company and callers, are the same, step for step. An old save with one switched off has it on
again. The brief itself (`COMMISSION.md`) can be had from the commit `44cdbd8`.

The brief (COMMISSION.md): a place to come back to. A home, company on the road, and reasons to stay. Finished
and merged. Pieces, newest first.

## Summary

**Done.** All three parts of the brief are built: a home (part 1), company (part 2), reasons to stay (part 3). From its lists these are left out: a boat of your own,
a house in a town, stranger places to live (a wreck, an island), and an inn.

**The pieces, in order**

| Piece | Switch | Commit |
| --- | --- | --- |
| C13.1 A home: a hearth, a roof and a bed | `home`, merged in v0.25 | `0a18bd1` |
| C13.2 Company: somebody from a town for a few days | `company`, merged in v0.25 | `0a18bd1` |
| C13.3 The home grows: six things to add, moving, what is in the ground, graves | `home`, merged in v0.25 | `284f493` |
| C13.4 Company widened: opinions, being hurt, dying, losing each other, debts, living with you | `company`, merged in v0.25 | `84cfc6c` |
| C13.5 A mule with a name, a cart, a sledge, a cart with a sail, a stable | `company`, merged in v0.25 | `84cfc6c` |
| C13.6 Callers, neighbours, troubles of a house, a living, life after the ending, the last page | `stay`, merged in v0.25 | `bf5888b` |

**Before and after**

| | v0.24 | now |
| --- | --- | --- |
| Wins of 150 worlds, three sets (a bot that has no home and asks nobody) | 77, 65, 61 | 77, 65, 61 |
| Wins of a bot that settles, builds and takes company, the same worlds | | 75, 82, 61 (79, 84, 59 before C13.6) |
| A frame with a full home, three neighbours and company in sight, against the same view without: Low / Medium / Fallback | | +5% / +7% / one step of the display more, 58 ms for 50 |
| The page | 2459 KB | 2754 KB |

(The first row was counted at C13.3, and is the same as v0.24 when that is counted the old way. Also put right on the way: two ways the browser test could fail by chance, both
older than this commission. A trouble on the road that began just as it left the town moved its traveller, and in a hot world a long meeting let them die of thirst. And a third
failure that was a real old bug: about one traveller in 300, a small and weak one, set out carrying more than they could and could not take a step. They now leave a little wood at home.)

**Three best**: coming over the snow in the dark to your own lit window. The next traveller opening your door and reading what you meant to do that day. The last page, because every line of it is true.

**Still weak**
- **Nobody has played it for an evening.** How often somebody is at the door (`call.chance` in `src/content/stay.js`) and how often company is hurt (`hurt.chance` in `company.js`) are guesses.
- The test bot is a poor judge of this part. It seldom goes home and back, so it met six people at its door in 40 worlds; almost everything about callers, neighbours and troubles
  is tested by itself, not in whole games.
- People at a home stand or work in one pose. Neighbours have a craft and a name but no conversation of their own.
- The page is 46 KB under the 2.8 MB that was asked for. The next commission must take something out, or let the build shrink the code.
- The best homes are still by water. A home on a bare hill has its view and little else.
- The browser test, which walks a new random world each time, failed once in four runs at a wayfarer whose button was not there. That step is older than this piece, and I could not make it
  happen again in 79 worlds. The test now says which world it was, if it comes back.

**Next**: play it. Then a boat you can live near and a wreck to live in, since `C.home` can take a new kind of ground without new rules. Then let neighbours talk like townspeople.

### The story of one home

World 1044, played by the bot that settles. What is in quotation marks is the game's.

*Day 1. Callum, a highlander wizard, on the High Moor.* The first stone goes down beside the well where they woke: "You set the stones in a ring and light the first fire. It draws well. This is
home now." It rains. By evening there are walls of gathered wood: "You hang a lamp in the window and go out to see how it looks." They dry three herbs for a bed that has no frame yet.

*Day 2.* Callum is out after dark. "There is a light in the dark to the north-west. It is your own window." Then: "Nothing has moved. The cup is where you put it
down." What they have brought makes a bed, and a fence round four rows. "There is nothing to see yet. You look at it for some time."

*Day 3.* "You wake in your own bed, and lie a moment to know it." The errand is a great serpent far off in the salt flats, so Callum lights a second fire down there. "The lamp at the house by the well is out now. It will
keep." On day 4 there is a dust storm, then a fever, then a salt brute, and Callum does not get up.

*Day 5. Isla, a highlander delver.* "Callum kept a house to the west. They said to leave the lamp in the window." Isla opens the shutters and puts the lamp back: "This is home again." They sleep two hours in the bed
that Callum made, and write the same errand in the book. On day 7 they are out on the flats with no water left. "You collapse, dry as the ground."

*Day 7. Saba, a plainsfolk witch.* There is fog on the moor. "Somebody lived here: Isla. The fire is out, but the lamp is not, and the bed is made. It is yours now, if you like." There is a new stone by the path: "Isla. They went
out for water." The book on the table is open at the last page: "Day 5. Rid the salt flats of the Old Dust Serpent. I have left the lamp." It rains again. Saba sleeps two hours, fills up at the well, and goes. On day 12 they lay the
horn on the table in Stoneby.

### One last page

As the game writes it, from world 1434 (the same bot):

> Snowbound Taiga, 49 countries wide. The Ozalut lived here once.  
> Morag the highlander-forest-born knight set out from the well, and died of the cold on day 2, in Rime Pans.  
> Hazel the orc-forest-born necromancer set out from the well on day 3, and lived to see the end of it.  
> The Ember of the Ozalut was carried to the beacon, and that was the end of it, on day 12.  
> They lived in 2 places, the last of them the house by the water. It had a hearth, a roof and walls, a bed and a garden.  
> They saw 4 of 49 countries, and could read 2 of the 36 old signs.  
> They met 8 creatures and killed none.  
> The lamp is in the window.  
> Far Beacon, seed 1434

(Morag never got further than a ring of stones. Hazel found it: "Somebody meant to live here: Morag. They got as far as this.")

## C13.6 Reasons to stay (switch `stay`)

**What it is.** The last part of the brief: people come to your door, a house has troubles of its own, others may build beside you, every town lacks something, and a
world no longer stops when it is won.

**What it changes.**
- **Somebody at the door.** When you come home after most of a day or more, there may be somebody there: a pedlar, a pilgrim with no shoes, a traveller with their feet on your
  table who has been in more countries than you, somebody holding their breath under it. What you say can come back days later. If you do not answer, they go. If you left somebody under the
  stones, one of their family may walk to your house to ask where.
- **Neighbours.** A family with a handcart may ask to build beside you. You can say yes, later, or that you came here to be alone (nobody asks again). Up to three; each has a craft and one
  thing to sell each time you come home, and their windows make your light carry further. With three, somebody puts up a board with a name on it, and your home is a place.
- **Trouble that fits a house.** A hard frost that wants six wood by the hearth; something with young under the bank; somebody ill; a town that moves its white boundary stones
  up to your door; a debt that came with the ground. All are told days ahead, something can be done about each, and the worst any of them does is spoil one night's rest, or your sleep until it
  is over. **None can take anything you built.**
- **A living.** Every shop will tell you what its town lacks. Mostly it is something really made in another town, sometimes a thing that wants a workbench. It pays well over the market, a little more
  each time, and then wants nothing for four days. The third time you may show their own carter the way you go, and some coin waits for you there from then on. The journal keeps a list.
- **A bowl by the water**, if you live at a spring or have a well, with a road or neighbours near: a coin for each day you were away, and now and then a button.
- **After the ending** you can stay. There is a stone by the gate of the town you helped, the people there talk of it, and the goal line offers quieter things, three at a time,
  made from what this world still has: the family you have to tell, the house, the countries you never saw, the signs you cannot read. A new world is still the first button.
- **The last page.** Every world has one, in Menu at any time and when it ends: who set out and how they died, what was put right, the house and what stood on its shelf, who walked
  with you. Only things that happened, never more than about thirty short lines, with a button to copy it. The browser keeps the pages of the last eight worlds.

**Choices made.**
- **One switch for all of it.** They lean on each other: neighbours make the bowl possible, the ending makes the singer possible, everything feeds the page.
- Who comes is drawn from the seed and how often you have come home, only as you walk in. You cannot make somebody come by waiting, and nothing happens at home while you are away except what
  you are told of on the step.
- No raid and no upkeep. Neighbours never leave because you were away too long: that would punish exploring.
- A town's lack is worked out from the land each time and never stored, so old worlds have it too.
- The aims after the ending are counted, not ticked off. If you had already seen every country, it is not offered.
- Winning used to delete the save. It is now kept until you begin another world, so closing the page on the end window loses nothing.
- Not built from the brief's list: an inn of your own. The bowl and the neighbours do that job with less to look after.

**Before and after**

| The bot, wins of 150 worlds | `OFF=5` | `1005` | `5005` | Of 450 |
| --- | --- | --- | --- | --- |
| Ordinary, before and now | 77 | 65 | 61 | 203 |
| Settles and takes company, before | 79 | 84 | 59 | 222 |
| The same, now, and answers the door | 75 | 82 | 61 | 218 |

The difference is well inside the usual swing: a home with visitors is richer, not stronger.

| With a full home, three neighbours, two people in it, company, a mule and a cart | Low | Medium | Fallback |
| --- | --- | --- | --- |
| A frame with all of it | 246 ms | 258 ms | 58 ms |
| The same without the neighbours | 250 ms | 258 ms | 58 ms |
| None of it | 233 ms | 242 ms | 50 ms |

The neighbours cost nothing that can be measured (17 more things drawn on Low). Everything of this commission together costs 5% on Low and 7% on Medium, under the 10% asked for. **On Fallback the brief asks for
nothing, and it is one step of the display more** in a yard with everything in it; people outside the cottages are left out there since this was measured.

Pictures in `docs/look/c13/`: `neighbours`, `neighbours-at-dusk`, `at-the-door`, `last-page`.

**Verdict.** I like the rival best: they come back, they have counted, and the only answer is to have gone further than they did. The troubles are the least sure part. They
are gentle by design, and may turn out to be only something to read.

## C13.5 The mule, and what it pulls (switch `company`)

**What it is.** The pack mule was a line in the pack. Now it walks behind you, in your own footsteps, with a name (Bishop, Thursday, Old Tax, Perhaps)
and a mood for each day.

**What it changes.**
- It **knows things**. It will not put a foot on bad ground, and says which way that lies, even where you could not see it. At night or in fog its ears
  point at what is out there.
- It **drinks**, by itself, wherever there is sweet water, snow or rain. Only in dry country does it ever come up: after a day and a half it puts its
  nose to your water skin, and you may let it drink, or go more slowly from the third day on.
- It can **pull something**, one thing at a time:

| | Where from | Carries | Is good for |
| --- | --- | --- | --- |
| Cart | 45 coin at a stable, or your own workbench | +14 | roads and flat country; a nuisance in hills and woods |
| Sledge | your workbench, in the cold | +9 | quicker than walking over flat snow, a heavy box anywhere else |
| Sail cart | your workbench, in hot, open or ashen land | +6 | flies over open flat ground by day; it needs no mule, who runs behind, shouting |

- **A stable** is the seventh thing a home can have. It is only offered to somebody with a beast. A mule that has slept in it steps out quicker for a day, and a
  wild creature that follows you may move in. It then comes out with you on the first day and hears things.

**Choices made.** Like company it has no place in the rules, so it cannot be lost or stuck, and it waits at any door it cannot go through. Nothing bad ever
happens to it. I tried a stable that let a rested mule carry more, and took it out: when it wore off, you were overloaded and could not move.

**Verdict.** The mule stopping dead in the fog is my favourite thing in this piece. It is useful, and it is in character.

## C13.4 Company widened (switch `company`)

**What it is.** The people who walk with you are now people: they have opinions, they can be hurt, and they can end up living in your house.

**What it changes.**
- **They think something of what you do.** A theft, killing what was only eating grass, letting something go, saving a stranger, walking past one. Each
  is one line, once a day. A hunter does not mind a kill; a goatherd minds it a great deal. They warn you once, and then they go home.
- **They can be hurt.** Now and then one of them takes a blow meant for you. It wants seeing to: a herb, a bandage, or half a day by a fire. Leave it and they
  go home, slowly. If they are hit again before it has mended they may die, and you pile the stones. The stones stay there, and somebody in their
  town may still have to be told.
- **You can lose each other** when you lose your way. A fire brings them in; otherwise they find you.
- **Somebody you save may owe you some days**, and comes for nothing.
- **Two more will come**: a washer, who sees a fever coming and mends bites, and a candler, who sings.
- **They may come to live at your home**, two at most, if they think well of you. You see them at work by day and by the hearth in the evening. Each does
  one thing while you are away: a cheese for the road, dried hides, a spring on your map, or a part of the house that you had left unfinished. They can
  walk with you again whenever you ask, they move when you move, and they are at the door when the next traveller comes.

**Choices made.**
- A person is always in exactly one place: their town, with you, at your home, or under a stone. A test counts them, through saves, moves and deaths.
- They only die by a second blow, in a later fight, on top of a wound that you were told about: whoever has just been hurt keeps back until the fight is over.
- (The bot found a fault my own test had hidden. In 173 trips nobody was ever hurt, because the blow was only looked for after the fight had ended. A blow now says so
  itself, `struck` in `combat.js`, and the test fights real fights.)
- "Afraid" became "has opinions". Somebody who is afraid all the time is tiresome company, and each calling already has a kind of country it dislikes.
- What they do at home needs you to have been *away*, as with the garden.

**Before and after**

Wins of 150 worlds, three sets. Counted with `tools/winrate.sh`, which plays each set in three parts. It gives 77, 65, 61 where the one
long run used until now gave 72, 61, 57; I have not looked into why. The version before this piece, counted again the same way, gives the same 77, 65, 61.

| The bot | `OFF=5` | `1005` | `5005` | Of 450 |
| --- | --- | --- | --- | --- |
| Ordinary, before this piece (C13.3) | 77 | 65 | 61 | 203 |
| Ordinary, now | 77 | 65 | 61 | 203 |
| Settles (`SETTLE=1`) | 65 | 72 | 61 | 198 |
| Settles and takes company (`MATE=1`) | 79 | 84 | 59 | 222 |
| The same, and buys a mule (`MULE=1`) | 80 | 84 | 59 | 223 |

| Whom it took (settling, `MATE=1`) | Worlds | Won |
| --- | --- | --- |
| Nobody | 296 | 47% |
| Goatherd, carter | 64 | 45% |
| Mason | 47 | 53% |
| Washer | 36 | 61% |
| Hunter, fisher, candler | 12 together | too few to say |

- Company helps a bot somewhat, in two sets of three. A third of worlds had any at all, and no calling is clearly best; the washer is the one to watch.
- The bot bought a mule in 23 worlds and won 17, but only a traveller who is doing well has the coin, so that says little about the mule.
- These were counted with companions hurt by 1 blow in 6. Blows are rare for a bot that talks its way out: 8 landed in 30 trips, and it bound one wound in 172. So it is
  now 1 in 3. The company rows have not been counted again since.
- It never got anybody to live at its home: three days is short to be liked, for a bot that does nothing to be liked. That part is only tested by itself.

| With a full home, two people in it, company, a mule and a cart, against without | Frame | Things drawn |
| --- | --- | --- |
| Low | no difference seen | 94, 75 without |
| Medium | no difference seen | 102, 82 without |
| Fallback | 54 ms, 50 without | 60, 49 without |

(The frames are counted in whole steps of the display, so a small cost would not show on Low and Medium; on Fallback one measurement in four took a step more. The brief asks
for nothing there. Shadows under those who follow, and people further than 35 m, are already left out on Fallback.)

**Verdict.** Tested by long play of the rules and seen in pictures, not yet played for an evening by a person. What I am least sure of is how often they are hurt: 1 blow in 3
that lands on you. It is one number in `src/content/company.js` (`hurt.chance`).

## C13.3 The home grows (switch `home`)

**What it is.** After the bed, a home can have six things more, in any order, and each wants something from further off:

| Added | It wants | What it does |
| --- | --- | --- |
| A store | timber or wood, and salt or salvage | all you carry for building and trade goes down at once, and you build from what is in it |
| A well | iron tools or salvage, and something for the bucket | sweet water at your own door (not at a spring, where you have it already) |
| A garden | herbs or remedies, and a fence | herbs, and a basket for the road, by the days you were *away* |
| A workbench | tools or salvage, and timber or wood | four things that cannot be made on the road: a frame pack, a rope, a spyglass, leather |
| A tower | two timber, and tools or salvage | shows you one place you have never been, once each time you come back; your light is seen much further off |
| A shrine | an old thing from a ruin or from below | mends wounds and sickness on the first night back from a journey |

Also:
- **Something may be in the ground.** The land hints at it before you settle, most often near a ruin. When the roof goes up you find it: a cellar,
  a cistern, signs of the old people, or somebody who lived here before.
- **You can move.** Make a home somewhere else and that one becomes home. What was good in the old one can be taken down and carried. Up to four
  places may be kept; the others stand dark with everything still in them, and you can go back to live there.
- **Whoever died there has a stone by the path**, with their name on it. The next traveller finds a last page: where the one before was going when the door shut.
- **On the wall**, once you know a few of the old signs, they are chalked up.
- A home can now be made **from the land alone**: a roof of boughs, a bed of dried herbs. It shows: a green, rougher roof.

**Before and after**

| | C13.2 | now |
| --- | --- | --- |
| Wins of 150 worlds, three sets, the ordinary bot (no home, no company) | 72, 61, 57 | 72, 61, 57 |
| Wins of the settling bot, the same worlds | | 65, 73, 62 |
| A frame with a home grown full and company in sight, against the same view without: Low / Medium | +2% / +0% | +0% / -5% (noise) |
| The same on Fallback | +0% | 2 to 3 ms of 45: 11 more things to draw, no more for the grown home than for the first three steps |
| The page | 2531 KB | 2580 KB |

(The C13.1 measure on Fallback read whole screen refreshes and so said nothing; taken as an average there is a small cost, and it was there before this
piece. The house is drawn in flat colours there now, which takes three draw calls off it.)

**What the settling bot does.** `SETTLE=1 node tests/playtest.js 150` (`tests/settler.js`): it wants a place with water, walls, wood or a road by it, works on it for
its first three days, builds from what it happens to carry and what a town sells, goes home for the night when it is near, and settles again when its road has taken
it a long way.

| How it chooses (first 75 worlds of `OFF=5`) | Wins | Where it settled first |
| --- | --- | --- |
| `near`: the first place that will do | 42 | always the starting well |
| `well`: only a good place, with a roof in hand | 40 | the well 35, a spring 15, open plain 7, ruin, forest, mountain; nowhere 10 |
| `far`: never where it began | 42 | a spring 35, hill 11, plain 9, forest 6, ruin, cave, mountain; nowhere 7 |

So a home is worth about what it costs in days (a win takes a day or two longer), and no way of choosing is best. Over the three full sets it wins 200 of 450 against
190, which is within luck. It builds a roof in one world of three, a garden in one of seven, and almost never the rest: it does not go looking for them. A tower or a
shrine is for a person who wants one.

**Found on the way.**
- *A real mistake in C13.2:* a mason in your company never taught you any sign, because the rule read the wrong field. They do now, and a test asks.
- The first settling bot had a fire and never a roof: only one traveller in forty has a hide, since meetings stopped ending in kills (C12), and few have three
  salvage. A person playing would have been stopped at the same place. Hence the boughs and the herbs.
- Wood wanted for two things was counted twice, so the window could say you had enough when you had not.
- The browser test could let its traveller die of thirst at a border. It gives them water now.

**Choices made.**
- At most three things are offered at once, first those you have everything for. The rest are behind "Something else".
- Nothing is earned by staying in: a test spends a week indoors and looks for any gain.
- The garden is never spoiled and never wants watering. It stops growing at twelve days, and waits.
- The tower looks once a journey, so it sends you out.
- No stable: there is nothing yet to put in it. It comes with the animals.

**Verdict.** The home now looks like somebody's, and each addition is a reason to go somewhere: a town for tools, a ruin for the old thing. The tower is the
best of them, because it answers "where shall I go?" with one place and no more. The last page is the line I would keep if I could keep one. Weak: the garden is
mostly decoration, and there is nobody at home but you. That is the next piece. Pictures in `docs/look/c13/`: the same home at three ages, grown in hot and cold country,
the tower at dusk, a place left behind, and the window. Not yet played for an evening by a person.

## C13.2 Company on the road (switch `company`)

**What it is.** Talk to a goatherd, carter, mason, hunter or fisher in any town, and you can ask them to come with you. They name their terms
(three days; coin by how well they know you, nothing from a friend; and something they would like to see) and come. You see them walk a
little ahead of you.

**What it changes.** How you travel, not how you fight:

| Who | On the road |
| --- | --- |
| Goatherd, carter | you do not lose your way, and hills are easier |
| Mason | ruins searched in half the time, and a sign you did not know at each one you search together |
| Hunter | names a creature, where it is and what it is about, before it has seen you |
| Fisher | tells sweet water from foul by looking |

They drink a quarter as much again as you do alone, and you rest a little better with somebody by. Each has a kind of country they do not
care for, says so, and stays a little less long for it. If you pass what they wanted to see, they stay a day more and like you better. When
their time is up they part from you at the next town, or a day later wherever you are.

**Choices made.**
- They have no place in the rules, only with you, so there is nothing to manage and nobody to lose behind a rock. The view finds them somewhere
  to walk: ahead and to one side, or in your own footsteps where a wall is in the way.
- Nobody comes below ground, into the air, or to another world. They wait at the door, and are glad to see you.
- While they are with you they are missing from their own town.
- Only callings that belong out of doors will come. Of 132 towns in 20 worlds, 16 have nobody who would.
- They do not fight. (They could not be hurt either, until C13.4.)

**Verdict.** Seen in pictures and in long walks by the tests, not yet played for an evening by a person. I expect the hunter to be the best of them:
somebody says quietly where the brute is before you have seen it. The goatherd is the most useful and has the least to say.

## C13.1 A home (switch `home`)

**What it is.** Rest or look about you anywhere sensible (open ground, a wood, a hill, a cave, a ruin, a spring, a well, a shelter) and you can make a
home there. Before you decide, the land tells you what is good and bad about the place. Then three steps: **a hearth** (a fire that
stays in), **a roof and walls** (shelter, a shelf, a lamp in the window), **a bed** (you wake whole, and the next day's walking is easier).
What you lack can be brought a piece at a time. It is built in the style of its country, and it is on the map.

**What it changes.**
- A night at home is felt on the road for most of a day after it: cold bites less, and with a bed the walking costs less.
- After dark its light is seen from far off, from a hill further still, and it sets you right if you had lost your way.
- What you find can stand on the shelf, and is seen there. The first thing from each other country teaches you a little. That is the
  only thing a home ever pays, and it is paid for travelling.
- When you come back, something has gone on: snow against the door, prints once round the house, a bird under the roof, a note with news in it.
- When you die it stays. The next traveller is told of a house with the lamp left lit, and whose it was.

**Choices made.**
- No grid and no list of buildings: one next step at a time, and it is fitted for you.
- Never on a road, in a town, or on the place of the quest's key; at a cave or a spring it stands beside it and leaves everything there as it was.
- Nothing decays, and nothing has to be kept up.
- Half a cave or ruin is a house already: it wants only a roof. That is why one might live in a worse place.
- One home for now; the state is a list, so that there can be more.

**Verdict.** Coming over the snow in the dark to a lit window is what the brief asked for, and the pictures of it have that feeling (`docs/look/c13/`). Whether it lasts, only playing it will say. Three steps are
soon done: eight wood and four hides are enough for all of it. The wider home should want things from further off.

# Commission 12

**On merging the rest (v0.24):** Andrew merged all of it. The eight switches (`callings`, `packs`, `great`, `hazards`, `ills`, `astray`,
`plans`, `roadlore`) went, with every check of them and the tests of them off; 94 worlds played at random are the same, step for step. An
old save with one switched off has it on again, and one saved in the middle of an old fight finishes that fight. The numbers below with a switch
off, and the brief itself (`COMMISSION.md`), can be had from the commit `146d277`.

**On merging the first part (v0.23):** Andrew merged what was finished: C12.1 to C12.3. The three switches (`beasts`,
`encounters`, `wildlife`) went, with every check of them; sixty worlds played at random are the same, step for step. The old
fight stays, for great beasts, guardians, a trouble's foes and everything below ground, until they get their own piece. An
old save with one switched off has it on again. The rest came with v0.24.

The brief (COMMISSION.md): the wild answers back. Danger with depth: creatures with days, signs and moods; meetings that are
decisions; a journey that changes. Finished and merged. Pieces, newest first.

## Summary

**Done.** All three parts of the brief are built: living creatures (part 1), encounters (part 2), a journey that changes (part 3). From its
lists the rival and the creditor are left out; C12.7 says why.

**The pieces, in order**

| Piece | Switch | Commit |
| --- | --- | --- |
| C12.1 The hound: a day, prints, senses, a meeting | merged in v0.23 | `2e67e93` |
| C12.2 The brute, the serpent, the wight | merged in v0.23 | `4c4d8bb` |
| C12.3 Herds, birds, a scrounger, the impossible | merged in v0.23 | `4c4d8bb` |
| C12.4 An answer of its own for every class | `callings`, merged in v0.24 | `eba1454` |
| C12.5 Packs split up, warnings follow you | `packs`, merged in v0.24 | `d502e23` |
| C12.6 The great beasts, and people who mean you harm | `great`, merged in v0.24 | `8a9460b` |
| C12.7 The troubles of the journey | `hazards` `ills` `astray` `plans` `roadlore`, merged in v0.24 | `163757d`, `146d277` |

**Before and after**

| | v0.22 | now |
| --- | --- | --- |
| Wins of 150 worlds, three sets | 31, 15, 15 | 72, 61, 57 |
| Always strikes / reads the creature: dies of a meeting (`meets.js`) | 65% (the old fight) | about 42% / about 3% |
| Always strikes / reads: share of deaths by creatures in whole games | not measured | 47% / 14% |
| Always strikes / reads: worlds won | not measured | 24% / 42% |
| Thirst, of all deaths | about 60% (measured at C12.6) | 42% |
| A frame with a herd, Fallback | 44.5 to 50 ms (C12.6) | 44.5 ms |
| A frame with a herd, Low | 150 ms (C12.6) | 150 ms |
| A frame with a herd, Medium | 156 to 161 ms (C12.6) | 150 to 172 ms |

(Frames are drawn in software here, and slow; only the comparison counts. Against v0.22 the first part cost up to 3% on Medium, see C12.3.)

**Three best**: asking about a great beast in a town, hearing that it only wants to go home, and pointing the way. The wight. The print laid over your own.

**Still weak**: thirst is a little over the 40% that was asked for. The game is kinder than it was to somebody who pays attention. Hounds are still the most
of what meets you. People in a moment stand in one pose. Nobody but a test bot and pictures has played part three: how often a trouble should come is a
guess until you have.

**Next**: play it, and turn the `chance` of each trouble up or down (`content/plans.js`, `hazards.js`, `astray.js`). Then a rival who is after the same thing: `s.plan` and the moments are ready for one. Then the home and
companions, from `TAMELY.friend`.

### Three meetings, move by move

All three were played by the test bots; the words are the game's.

**One avoided.** *Aelin, a monk with 13 health, on flat ground. A gilded pine serpent has gathered itself into a coil and lies still.*
1. "It stands and watches what you will do." Aelin shouts (*likely*). "You shout and wave. It is stone deaf." So much for that, and it is something to remember.
2. Its tail comes up and buzzes: "It keeps to its stones." The best button now is to back away (*all but sure*). "You go back a step at a time, and it lets you."
3. The same again. A blizzard is coming up. "You have put the Gilded Pine Serpent behind you. Keep moving."

Nobody was hurt. It cost the way Aelin wanted to go, and a little time that the blizzard will want back.

**One outwitted.** *Isla, a hunter with 13 health. A heath brute beats the ground with both fists: this is its place.*
1. "It comes on its knuckles, three steps, and puts its head on one side to see if you will run." A hunter can *read how it stands*. "The weight, the
   ears, what it looks at and what it will not look at. You have hunted this before." It fears the sound of stone.
2. Now there is a button that was not there before: *strike stone on stone, all but sure*. "You crack two stones together. It cringes from the sound."
3. "It is looking past you for a way out." Isla could stay and drive it off. Isla runs. "You run until you cannot hear it any more."

Thirteen health, no blow struck, and every brute of that kind is a smaller trouble from now on.

**One gone wrong.** *Thalos, a cleric with 10 health. Four sun boars, one in front, every bristle up.*
1. "It scrapes the ground with one hoof. The next thing it does will be to charge." Two buttons said *likely* and *very likely*: step back from the young ones,
   or back away. Thalos waves fire (*untried*). "It waits for it to pass. It has run out of patience."
2. "It is about to charge, in a straight line." Thalos draws a ring with the staff (*even chance*). "The line is not closed when it comes." Six damage, and a
   bitten leg.
3. "It has one tusk beside your knee: it is going to jerk its head up." Four health left. Throwing down the warming draught was an *even chance*. Thalos strikes, and
   misses. "Up goes its head."

It was lost at the first choice, where the good answers were on the buttons and Thalos tried something else.

## C12.7 The troubles of the journey

Commits: `163757d`, `146d277` (balance, the places on the road, a trap mended). Switches: `hazards`, `ills`, `astray`, `plans`, `roadlore`. Pictures: `dark-ice.jpg`, `grass-fire.jpg`, `flood.jpg`,
`thin-ice-moment.jpg`, `who-follows.jpg`, `cart-in-the-mud.jpg`, `lost-map.jpg`, `raccoon.jpg` in `docs/look/c12/`. Their menus: five sections of the Almanac, from "What the road teaches".

**What it changes in play**
- **Thirst teaches, and steps back** (`roadlore`). Nine things are learned by doing: drink at three new springs and you can tell water by the green;
  run dry once and you know what can be sucked out of roots; sleep three nights out of doors and you can gather the dew. Straining, digging in low
  places, small sips; and against the cold, grass in the coat, a bed, a hole out of the wind. The Notebook keeps them for whoever comes after you.
- **The land** (`hazards`). Ice that is thin at midday, ground that shines, slopes with fresh scars, rivers that rise after rain in the hills, grass
  fires that go with the wind. You are told from the next tile, and it is drawn on the ground and marked on the map. Step on it all the same and you are
  in a *moment*: large words say what is happening and what comes next, and the buttons say how likely each way out is.
- **Losing your way** (`astray`). Fog in the mornings, and a warning the evening before. In fog, storm, deep wood, starless dark or hills with iron
  in them you grow less sure of your way, are warned, and then are lost: the map shows where you *think* you are, and the goal has no direction. A
  road, a river, a known place, the beacon, the stars, your own prints or waiting puts you right.
- **What is wrong with you** (`ills`). Frozen feet, too much sun, snow in the eyes, a turned ankle, fever, burned hands. Each gives a warning half way
  there, each changes how you travel, and each can be treated. None is a bar.
- **People with plans** (`plans`). Somebody runs up who needs you *now*: a shaft, a sick child, a man under a cart, so many hours off. You may say no, and
  it costs nothing but that. And if you carry coin, somebody may follow you: a print on your print, a thread of smoke. Lie in wait, lose them, tie the pack to
  your wrist, or be robbed in your sleep and go and get it back.
- All of it in Super Feline Mode: a mopped floor, a bottomless litter tray, a wobbly bookcase, the bath running over, the garden sprinkler, and a raccoon.
- Sounds: ice that talks, stones that skip before the slope comes, a fire heard before it is here, and in fog the whole world further off.

**Choices made**
- *One thing at a time.* A new trouble waits while you are ill, lost, hunted or followed.
- *Where bad ground is follows from the seed and the clock*, like the prints of beasts, so a sign is never false and old worlds have it.
- *A moment is like a meeting, with nobody in it*: the same panel and the same words for the odds. It gets worse a stage at a time. No single one of them
  kills somebody who came to it whole; they cost warmth, things, and a day.
- *Fever is the only illness that kills*, and only somebody who walks on with it.
- *A thief never takes water or fuel*, and what was taken can always be had back.
- *Left out*: the rival and the creditor. Both want a story of their own (somebody who is also after the relic would touch every plot).
- *Being tired never takes a way out away*, it only makes it less likely. (The first version, `163757d`, left somebody with no strength and little
  water in front of a grass fire with no button at all. A test now puts a traveller with nothing whatever into every stage of every moment.)

**Numbers**

| Bot's wins of 150 worlds | `OFF=5` | `1005` | `5005` | Causes of death, together |
| --- | --- | --- | --- | --- |
| Before (C12.6) | 47 | 39 | 41 | thirst 60%, cold 31%, creatures 9% (about) |
| Now | 72 | 61 | 57 | thirst 42%, cold 37%, creatures and people 14%, fever 6%, the land under 1% |

- The same bot on 50 worlds of each set: 65% wins with only what the road teaches, 22% with only the troubles, 42% with both (that one of 150).
- A bot that reads no signs and presses any button (`HEEDLESS=1`): 32% wins and 326 deaths in 150 worlds, against 42% and 275.
- Seven in ten who die are ill when they do. Illness is how the journey kills now, mostly by leaving you slower when the cold comes.
- Of 83 people the bot reached in time, 75 were saved. A thief is met about once in three worlds.
- Frames: see the summary. A grass fire in sight costs four more draw calls and nothing that can be measured.

**Verdict**
- Best: the print laid over your own print; and a map that is wrong, and knows it.
- Better than hoped: "I cannot. Not today." It costs nothing, and is the hardest button in the game.
- Weak: thirst is still just over the 40% that was asked. In a salt flat or an ash land nothing you have learned is enough, and the bot walks
  in all the same.
- Weak: the game is kinder than it was to somebody who pays attention: 42% of worlds won, where the same bot with all five switches off wins 30%. If that is too kind, make the lessons slower: `from` in `content/roadlore.js`.
- Weak: the bot was caught by a grass fire in 34 of 450 worlds and by a flood in 61. It always got out alive.

## C12.6 The great beasts, and people who mean you harm

Commit: `8a9460b`. Switch: `great`. Pictures: `great-beast.jpg`, `leader.jpg`, `brigand-kneels.jpg`, `below.jpg` in `docs/look/c12/`.
Its menus: "The great ones, and people who mean you harm" in the Almanac.

**What it changes in play**
- *Every fight is a meeting now.* Great beasts, guardians, tyrants, captains, brigands, cultists and whatever lives in a dungeon show what they
  are about to do, and you answer.
- *Each great one has three things to find out*: what it **fears** (the old script), what it **wants**, and its **flaw**. Ask in the towns, watch it from
  two to four tiles off, look for its signs, or look it over when you stand before it. The notebook keeps what you learn.
- *It can be sent away for good.* A beast may have iron in its shoulder, or be hungry, or sleepless, or lost, or calling for one that is dead. A
  captain may want to be heard out, or to be told that they can go home. Give them that, and they go, and the trouble is over.
- *Get at the flaw*, and your next blow counts double.
- *It is hard to drive off and easy to leave.* It wears down over several meetings, and remembers you.
- *Brigands are people*, and look it. Pay them, say their captain sent you, threaten them with the town, or join them for a day and walk out with their
  captive. At a third of their health they give up, and you may let them go.
- Goals no longer say "Kill". They say "Rid the moor of the Tall Brute", because there are other ways.
- **Mended: creatures below ground stood still.** Since C12.1 (and so in v0.23) ordinary creatures in dungeons never moved and never fought. They do again.

**Choices made**
- *What it wants comes from its name and the seed*, so an elder can tell you of one that nobody has seen yet, and it never changes.
- *Gone for good counts as dead* for every trouble, the key, the warden and the heart of a dungeon.
- *After 14 rounds a great one is tired of you*, and lies down again: no fight goes on for ever.
- *Nobody's gender is told*: every human foe is "they".
- An old save in the middle of an old fight ends it the old way.

**Numbers**
- `node tests/greats.js 260`, how often the traveller dies: against great beasts 69% by hitting, 13% by thinking, 4% knowing what it wants. Leaders: 52%,
  2%, 3%. Followers: 32%, 0%, 0%. Below ground: 45%, 12%.
- The great one is gone for good (dead or left) in 30% by hitting, 45% by thinking, 70% knowing. Leaders: 48%, 41%, 76%.
- No answer is more than 26% of the choices against any of the four sorts (the ten gifts, one for each wish, counted apart).
- The bot's wins of 150 (`OFF=5`, `1005`, `5005`): 47, 39, 41. With `NO=great`: 31, 27, 27 (dungeons are harder now that what lives there
  moves). About nine in ten of the great ones and people it dealt with left alive.

**Verdict**
- The best of the commission so far: to ask in a town, hear that the beast has been trying to go home, and point the way.
- Weak: the bot wins more often than before, so the world is a little kinder to a traveller who asks. The perils of the journey should take that back.
- Weak: leaders and followers are gentle to a traveller who talks. If brigands feel tame, look at `ask` and `pay` in `content/foes.js`.
- Weak: a great one in a deep wood cannot be watched (8 of 49); there it is the signs or the town.
- Weak: indoors the camera often has room for only half of a brute.

## C12.5 Packs split up, and a warning can come after you

Commit: `d502e23`. Switch: `packs`. Pictures: `pack-parts.jpg`, `pack-behind.jpg` in `docs/look/c12/`. Its menus: "Packs, and
warnings that come after you" in the Almanac.

**What it changes in play**
- *Hounds hunting together no longer stand in one place.* One of them turns off to the side, and you are told so and see it go. Leave
  it, and it is behind you. Then the one in front makes a noise while the other bites, or they come from both sides at once.
- *Four new answers*: turn on the one behind you, get your back against a tree, a rock or a door, stare down the one that leads, or go
  on the way that is left open. Get your back to something and they must all come round to the front again.
- Kill the one that leads and the others are gone. Turn on one and there is one fewer.
- *A warning is no longer a free way out.* A hound, brute or tusker on its own ground may come on a step to see if you turn your back:
  back away then and it follows, stand still and it stops. Or it may go round and stand on the way you came by, with the other way open.
- The panel says how many are behind you, and the bodies stand where the words say they do.

**Choices made**
- *What each act does is still told before it does it*, the blow from behind too.
- *One foe, several bodies.* A pack has one set of hit points and one will, as before; what is new is where its bodies are. Real separate
  hounds would each need a turn, and the panel would be a list.
- The wight and the serpent do not dare: one keeps to its place, and the other cannot chase.
- `SHOWS` (hooks.js) is a new hook: a piece can change what a creature does next. The next piece uses it too.

**Numbers**
- `node tests/meets.js 2400`: thinking dies of 3.2% of meetings, always striking of 41.8%. Hound 3.7%, brute 4.2%, wight 0.9%, serpent 4.2%,
  tusker 1.1%.
- Of the choices made when a creature warns you off, backing away is 33%, and was 42%.
- The bot's wins of 150 (`OFF=5`, `1005`, `5005`): 36, 34, 30. With C12.4 alone: 39, 32, 29.

**Verdict**
- A pack is now another sort of trouble than one hound, and where you stand when it finds you matters. Best: getting your back to a
  tree with two of them out of sight.
- Weak: in the third set hounds killed 20 travellers, and six to eight in the others. It may be chance; it is the thing to watch.
- Weak: only hounds go in packs. Human bands could use the same rules.

## C12.4 Callings: a way of its own for every class

Commit: `eba1454`. Switch: `callings`. Pictures: `a-lullaby.jpg`, `lay-it-to-rest.jpg`, `its-own-tongue.jpg` in `docs/look/c12/`. Its
menus: "What each calling can do in a meeting" in the Almanac.

**What it changes in play**
- All 25 classes have something to do in a meeting that is not a blow and that nobody else can do. The *wizard* sends their
  likeness off the other way. The *bard* sings a troll to sleep. The *merchant* sells it a pebble, and is paid. The *delver* strings a
  rope across its way. The *herbalist* sees to one that is sick. The *lamplighter* lights the old dead home, and the *gravedigger*
  lays them to rest. The *nomad* and the *pilgrim* simply go on their way, where anybody else must back off.
- The *hunter* reads how a creature stands and learns what its kind fears, for good.
- If it is at least an even chance, one of your own answers is always among the four large buttons. What your class can do is told when
  you choose it, and under Traveller in the Menu.
- None is good against everything. A serpent is deaf, so roaring, singing and talking are lost on it. A likeness has no warmth, so a
  wight is not fooled. The old dead often have an answer of their own: a salute, an order, two coins put back.
- *Going up to the harmless*: the druid says good day, and the hunter comes up behind the wind.

**Choices made**
- *What always worked now has odds.* The bard's lullaby, the witch's hex, the lamplighter's flare and the scout's vanishing were certain, and
  the rogue's slipping away nearly so: pressed every time, no bard or scout ever died in a meeting. In an old fight (great beasts, dungeons)
  they are as they were.
- *The rogue got a second trick*, throwing their voice, in exchange.
- *A failed guard still counts*: when the fighter, knight or duelist get it wrong, the blow that follows is blunted.
- *One laid to rest stays down ten days*, and is not dead: nothing that counts killings counts it.
- *Data only*: an answer is an entry in `content/callings.js`, with what differs for each kind of creature.
- Also mended: in Super Feline Mode the buttons lay over the last line of the panel.

**Numbers**
- `node tests/meets.js 3000 --classes`, three sets, 360 meetings a class: each class uses its own answers for 12 to 41% of its choices, and
  they work 59 to 83% of the time. Pressing the best button, between 1 and 5% of each class die of a meeting; always striking, 22 to 55%.
- Classes with a hit die of d6 or less die of 3.1% of meetings, the sturdier ones of 2.7%; always striking, 45% and 37%.
- Of the choices made when a creature warns you off, backing away is 42%, and was 51%.
- The bot's wins of 150 (`OFF=5`, `1005`, `5005`): 39, 32, 29 with it; 36, 29, 29 without (`NO=callings`).
- Deaths in those games: creatures 140 of 1022 with it, 113 of 1030 without. The likely reason is the four classes that lost a certain way out.
  Thirst is still 54%: the perils of the journey are to change that.

**Verdict**
- The class you choose now changes how you meet things, not only what you hit them with. Best: the pebble, and digging for a wight while it
  watches.
- Weak: the bard and the merchant are still the most fragile (5%). The wizard's light and the votary's kneeling are seldom the best button.
- Weak: great beasts, guardians and everything below ground are still the old fight, where none of this is there. That is the next piece but one.

## C12.3 The game of the land: herds, birds, a scrounger, and something impossible

Commit: `4c4d8bb`. Pictures: `docs/look/c12/`. Its menus: "The game of the land" in the Almanac.

**What it changes in play**
- **Herds** (oryx, rams, deer, shaggy oxen, by the land). They graze, drink and sleep, some with their heads up while the
  rest eat. They run when they notice you. Their prints lead to water, and reading them says which way it is.
- **Hunters follow herds.** One stop in six of a hunter's hunting is where a herd grazes, so a herd is a warning too; and with
  a hunter after you, you can put the herd between you.
- **Birds** are where a hunter killed that day, wheeling over the place, a few hours late. Something is left under them. Walk
  in on them and they go up shouting: for twenty minutes everything hears you from further off. They go up for others too,
  so birds rising ahead mean something is moving there.
- **The scrounger** (a fox, jackal, marten or fennec) trails after you for what you drop, and helps itself while you rest. Win it over
  twice and it goes with you in its own country. It hears hunters five tiles off, and gives you more room when you meet one.
- **The tusker** eats roots and means no harm, and is the worst thing in the wood to surprise. It goes in a straight line: get a
  tree behind you.
- **Impossible**, about one land in six: the *lantern stag*, which goes about at night with a light between its antlers and takes you
  somewhere if you can lay a hand on it; and the *walking hill*, a tortoise with a tree and a pool on its back. Climb up and
  rest. When you climb down you are somewhere else.
- **Going up to one that means no harm** is a meeting of another sort: it is you who comes nearer, and what must not happen
  is that it runs. Watch its head: go when it grazes, freeze when it listens. A herd that knows you lets you sleep among it,
  and no weather reaches you there.

**Choices made**
- *The game is kept apart from the seven creatures each land always had.* Those are who the quests, carvings and stories pick
  from, and a deer cannot steal a relic. Land, towns and troubles are the same; old saves find the game there.
- *Nobody's past changes.* A hunter's day may hang on a herd's and the birds' on a hunter's, so one that is killed is still
  counted for the days it lived. Without that, a death moved the prints of the others.
- *No taming.* The scrounger keeps to its own land and does not fight or carry. A companion that crosses borders would start
  from `TAMELY.friend`.
- Killing one of a herd gives hide and bone, and the rest are gone for hours and forget that they knew you.

**Numbers**
- 40 lands: 58 herds, 30 flocks, 28 scroungers, 16 tuskers, 8 impossible. 89% of the birds' feeding is where a hunter had been.
- Going up to one, always pressing the first button: it ends well two times in three, in three to five turns, nobody hurt.
- The bot's wins of 150 (`OFF=5`, `1005`, `5005`): 37, 27, 27, with C12.2 alone 32, 29, 25, and v0.22 31, 15, 15.
- A frame with six grazers a tile off, against v0.22 looking at one hound: Fallback 55.5 and 55.5 ms, Low 188.9 and 188.9, Medium 200.0 and
  194.5 (3% more).

**Verdict**
- The land feels lived in, and most of it leaves you alone. Best: a herd's prints when you are thirsty.
- Weak: the bot never goes up to anything, so how much a friend or a herd is worth in a whole game is not measured. The game
  is a little easier than v0.22 for it, all from creatures killing less; the perils of the journey are to take that up.
- Weak: a band still acts as one body in a meeting. Birds on the ground cast the shadow of open wings.

## C12.2 The brute, the serpent and the wight

Commit: `4c4d8bb`.

**What it changes in play**: each of the old four minds different things, so the hound's answers do not carry over.
- *The brute* is slow and not clever. Run; ask it a riddle; throw a stone past it; throw it coins; duck under its arm. Climbing is
  a mistake: it shakes you out.
- *The serpent* is deaf and cannot chase. Noise is no use, stamping is. Do not meet its eyes; put your cloak over it. It lies in
  the sun by day, and its venom keeps you from resting well.
- *The wight* keeps to old places at night and comes to a light. Speak to it gently; put out your lamp; lay two coins down for its
  eyes; stop your ears when it says your name. One that was spoken to points at something you had not found before it goes.

**Choices made**
- *One file for each kind* (`src/content/kinds/`): its day, its senses, its words, what it does and what works on it. The common
  answers are one list, and a kind says only how it differs.

**Numbers** (`node tests/meets.js`, always striking against pressing the best button): the brute kills 49% and 4%, the wight 52%
and 1%, the serpent 45% and 1%, the hound 29% and 3%, the tusker 41% and 1%. The most used answer is another for each: running
and backing off from a brute, speaking to a wight, backing from a serpent and a hound.

**Verdict**: the wight is the best meeting in the game so far. The serpent is still mostly left alone, which is right for a serpent.

## C12.1 The hound: a thin slice

Commit: `2e67e93`. Pictures: `docs/look/c12/`. Two halves: creatures (days, prints, senses) and meetings.
Only hounds so far, in every country that has them.

**What it changes in play**
- A hound has a day: some sleep till dusk, some hunt at first and last light, all of them go to water. Where one is at
  three in the afternoon is where it would be, whether you look or not.
- Its prints lie on the ground where it went, pointing the way it went, darker the fresher they are. Snow and mud keep them
  long, a road hardly at all, and a storm wipes them out. "Read the prints" marks them on the map as an arrow.
- It may see, hear or smell you. The wind, in the top panel, carries your smell or hides it. You can watch it first, and
  learn why it is as it is today: hungry, fed, guarding young, sick, playful, shy.
- A meeting starts at a distance. The large words say what it is about to do, its body shows it too, and four large buttons
  answer it with the odds in words and the cost. If the answer works, what it was about to do does not happen.
- About twenty answers, by where you stand and what you carry: back away, shout, throw it food, fire, bang on a pot, climb a
  tree, wade a stream, make for a door, throw down something, set a spear, step aside, give it your cloak...
- A bite can leave a limp or a torn arm for a day and a half, unless you bind it.

**Choices made**
- *Where a creature is comes from the seed and the clock*, so nothing runs while you are away, saves stay small, and a sign
  cannot be false: the print is asked of the creature's own past.
- *Backing away takes you back the way you came.* At first it was the answer to every warning, and free. Now it costs you
  the ground you wanted, so the hound in the pass is a question.
- *One hidden number* (how set on it the creature is), told in words, in place of a bar to fill.
- What a creature fears (from the old carvings) shows as "untried" until you have tried it or read it.
- A traveller who comes to it at seven tenths of their health or more is never killed by a single act.
- The best four answers come first and the rest are one tap away. Blows are not put first against one that is not after you.

**Numbers**

| | v0.22 | now |
| --- | --- | --- |
| The bot's wins of 150: `OFF=5`, `1005`, `5005` | 31, 15, 15 | 27, 14, 21 |
| Deaths by hound in those | 14, 20, 23 | 3, 13, 13 |
| A frame with a pack in sight, Fallback | 50.0 to 55.5 ms | 55.6 ms |
| A frame with a pack in sight, Low | 188.9 ms | 188.9 ms |
| A frame with a pack in sight, Medium | 194.5 ms | 205.5 ms |

- `node tests/meets.js`: the same 1534 meetings played three ways. Always striking in the old fight, 65% die; always striking
  now, 41%; pressing the best of the buttons shown, 4%.
- Of its choices, 33% are backing away, 19% shouting, 8% a set spear, 7% fire, then twenty others. By the water it fords, in
  the woods it climbs, near a town it makes for the houses.
- In whole games, on the same three sets: the bot that reads the creature had 355 meetings and lost 29 travellers to hounds;
  the one that always strikes had 214 and lost 85. It is one death in twelve against two in five.

**Verdict**
- Better than the old fight, so it replaces it for hounds. The best of it is before the meeting: prints not an hour old, a
  smell on the wind, and deciding to go round.
- Weak: a creature that warns you off is still mostly answered by backing away (nine times in ten); packs only make it
  harder, they do not act as a pack; classes other than the rogue have only their old fight moves as answers of their own.

# Commission 11

**On merging (v0.22):** Andrew merged all of it. The four switches of the run (`script`, `residents`, `crime`, `ties`) went,
with every check of them and the code that only ran with one off: the old townsfolk who stood in the streets, keepers drawn
at their doors, and the rule that you are always seen in a house (it still holds on clouds, rafts and in merfolk halls). The
bot's 150 games are the same, move for move. An old save with one switched off has it on again. The bot's numbers below with
a switch off can be had from the branch `commission/11` or the commit `10b586c`.

The brief (COMMISSION.md): depth, not breadth. A script of the lost people that the player learns to read by evidence,
people at home in the towns with days of their own, and the two meeting. Pieces, newest first.

## The whole of it

| | Piece | Switch | Commit |
| --- | --- | --- | --- |
| C11.1 | The signs of the lost people | `script` | `db1de38` |
| C11.2 | People at home | `residents` | `af64a54` |
| C11.3 | Theft that can go unseen | `crime` | `a495a5c` |
| C11.4 | More to read: sealed doors, guardians, the way below | `script` | `f5082dc` |
| C11.5 | Where the signs and the people meet | `ties` | `38710b3` |

**The three best**
1. The mark of the house: a walk across the country to tell one family where they came from.
2. Sealed doors: a line you read in your head, with something behind it.
3. A town at supper time. Everybody is where they would be, and you can watch them for a reason.

**Before and after** (v0.21 and now)

| | v0.21 | now |
| --- | --- | --- |
| A frame, open land, Low | 157.3 ms | 151.7 ms |
| A frame, a street, Low | 159.9 ms | 154.6 ms |
| A frame, a house, Low | 75.1 ms | 68.9 ms |
| A frame, open land, Medium | 178.4 ms | 161.5 ms |
| A frame, a street, Medium | 174.6 ms | 167.6 ms |
| A frame, a house, Medium | 83.3 ms | 80.5 ms |
| The bot's wins of 150: `OFF=5`, `1005`, `5005` | 30, 23, 18 | 31, 15, 15 |
| and `OFF=9005`, `15005`, `22005` | 26, 20\*, 22\* | 21, 20, 19 |

\* measured as today's game with all four switches off.

- Every set is at 10% or more; the floor was 8%. In all, 139 of 900 before and 121 now. That gap is small enough to be
  chance, but it leans one way, and most of it goes when the people are switched off (20 and 19 in the two low sets). If it
  is real I have not found the cause: making the bot wait for a shut shop changed nothing.
- **Does reading pay?** Two more bots, on the two low sets. One reads what is near its way and works it out as a player would
  (`READ=1`): 13 and 18. One can read from the start (`KNOW=1`): 18 and 18. So for a bot in a hurry it neither helps nor
  hurts. It seldom stays long enough to read a whole line (17 stones lifted in 150 worlds): about 5 or 6 signs a world. What reading gives a player is places,
  finds and people more than wins.
- Frames are timed on a software renderer, so only the comparison means anything: no slower anywhere. Triangles are up by 6%
  at most (open land on Medium). Fallback, timed
  twice each: 28.8 ms before and 29.4 now, with two draw calls more for the carved stones, which are part of the game.
- The script can be worked out in all of 200 worlds; the first useful line needs about four places within ten squares.

**What is still weak**
- A bot cannot say whether any of this is fun. That needs somebody playing it.
- Reading is slow to pay if you only pass through. The first stones give numbers and directions, not finds.
- The stone in two tongues is easy with 25 coin. It may be too cheap.
- People talk about each other very little, apart from the few in C11.5.
- What a guardian fears is hardly used by the bots (one time in 300 worlds), so its strength in a fight has only been
  checked by the tests, not by play.

**What I would do next**
- Let a family's story go on: visit the ruin with them, or have somebody move house because of what you read.
- A second hand of the script, older or in another world, that shares half its signs.
- Play five worlds by hand and set the prices and rewards from that.

## One world's script, from beginning to end

World 15, as it really plays (type 15 as the seed). A cold land in a lean year. Squares are counted
from the camp. The signs are written here as `[words]`; the player sees only shapes. `docs/look/c11/notebook.jpg` is this
world's notebook part of the way through.

1. **The camp's well.** One sign cut in the kerb. The same sign is over the next spring, and the next. *That is **water**.*
2. **A standing stone, 3 east.** Three signs: `[water] [?] [three strokes]`. The strokes count themselves. There is a spring
   three squares north of the stone, so the middle one is **north**. Three right guesses together, and the notebook says "It
   all fits".
3. **Two more stones**, south and east, work the same way: **south**, **west**, and the numbers. One north of the camp shows
   the sign for **five**, which is not strokes.
4. **Pictures.** A figure with its hands up before a flame: three signs, and no telling yet which is which. A child with a
   sheaf: two signs. A hill with a bear under it. A long road to a house, and under that picture a longer line. Copy it and
   go on.
5. **A ruin, 14 north.** A tree with a pool in its roots: `[water] [?] [?]`. A sun over a hill: `[?] [?] [?]`. The sign in the
   middle of the first was in the bear's picture too, and both are of something **under** something. So the pool's other sign
   is **tree**, and the bear's hill is **hill**. Three jars cut in a row, and a sign with the three: the child's sheaf,
   **grain**.
6. The same ruin has **a shut stone door** with eight pictures round it, and over it `[?] [?] [grain] [?] [?]`. One of the three
   to press, then. Not enough yet.
7. **A picture 11 east, 9 south:** a road over a hill. Known: hill. The first ruin's sun over a hill has the same sign in the
   middle, so that is **over**, and the others are **sun** and **road**. The long road to a house gives **house**.
8. **A ruin 12 south:** a pot under a flat stone, somebody lying under a flat stone. **Stone**, **the dead**, **gift**. And at last
   a line that can be read whole: `[water] [under] [stone] [south] [three]`. *"Water lies under a stone, three south of here."*
   It is on the map. Lift the stone and it is there.
9. **Marrowholt, of an evening.** Somebody says old Maud sings something about touching this and then that. Ask her after
   dark: *"First touch the beard that grows in fields; then touch the plate that is eaten and grows back; and last of all the
   loaf nobody can cut."* Grain, moon, stone. The door says `[?] [?] [grain] [?] [stone]`: it agrees, and the gap is the
   **moon**. Fourteen north again, press the sheaf, the crescent, the flat stone, and the door swings in: coin, a staff of
   theirs, and an inner wall to read.
10. **Lorien the hunter's house** has two signs on everything. *"It is just our mark. Nobody else has that one."* The two signs
    are **tree** and **child**. An uncle saw them on a stone out in the country. It is the stone with the road and the house.
11. **Back to the longer line under that picture:** `[dead] [tree] [child] [?] [the ruin's sign] [?] [five] [one] [north] [five]
    [five]`. The first gap is made of *person* and *road* joined: **go**. The second is *sun* and *over* joined, the quarter
    where the sun comes up: **east**. *"Here lie the people of Tree Child. They came from the cistern, six east and ten north of
    here."* There is a ruin exactly there.
12. **Go and tell Lorien.** They ask you to say it again, then call the rest of the house in. By evening the whole town knows
    where that family is from and who read it to them. Prices are kinder, the household are friends, and something was left
    at the ruin.

Reading all of it took fifteen places. After step 8 two more lines come by themselves: a cache under a tree, and shelter for
the night.

## C11.5 Where the signs and the people meet

**What it is.** The townspeople live with the old writing and cannot read it. What they have can teach you, and what you have
learnt can matter to them. A world's first town has two of these, other towns one or none.

**In play.** You hear of them as town talk ("Bree and Primula have not spoken for four years").
- **The old song.** Somebody old sings of an evening: "First touch the box that eats a family at night; then touch the one who
  does not knock..." It is the answer to a sealed door, by riddle, for somebody who cannot read a sign of it yet.
- **Over the door.** Signs over a family's door that nobody there can read. Copy them, work them out, and tell the family:
  there is a pot under the step, or water under the house, or they were keepers.
- **The stone in two tongues**, in a back room, behind an iron shutter: eight signs with their meaning. Its owner will not
  show it to a stranger. Be a friend, pay 25 coin, give them a thing of the old people, or come at night while they sleep
  with the key by the bed. It may ring on its nail.
- **The mark of the house.** A family puts two signs on everything and does not know why. A stone in the country has the same
  two. Read it, and you can tell them which ruin their people came from. The whole town hears of it, and something was left
  for them there.
- **Two who do not speak.** Each knows half of where a hidden place is and will not ask the other. Hear both and you have it.
  Then you can carry word between them.

**Choices made.**
- Everything is made from what is really there: the song from a door's own answer, the grave from a ruin on the map, the two
  halves from a hidden place. So nothing can be told that is not so.
- By day the shutter keeps the stone, because most back rooms are empty then and it would have been free for the taking.
- They are not needed for anything, and none can be lost for good. An owner you woke can still be asked.

**Checked** (`tests/ties.test.js`, the first town of 52 worlds): each kind is played to its end from what is said and read: the
song opens its door, the grave's way leads to a ruin, one half is never enough, nobody is told what has not been read, the
stone is copied only while its owners sleep.

**Commit** `38710b3`. **Switch.** `ties`. It needs `script` and `residents`. Off, the towns are as they were.

**Where.** `content/ties.js`, `rules/ties.js`; the board over a door, the stone and its shutter in `view/script.js`.

**Verdict.** The mark of the house is the best thing in the commission: a long walk to say one sentence to somebody.

## C11.4 More to read

**What it is.** Reading now opens doors, wins fights and shows the way below ground.

**In play.**
- **Sealed doors.** One ruin in each country has a stone door with eight pictures round it and a line of signs over it. The
  line names three pictures to press, in order, and sometimes one to leave alone. A wrong press costs half an hour. Behind
  it: coin, a good relic, and signs on the inner wall.
- The first country's inner wall tells you which country near by holds the best thing they made: a named artifact, behind a
  door of its own.
- **The locked place opens to a reader**, without its key. Any place three levels deep or more has a sealed door on its first
  level with a stair straight to the bottom.
- **What a guardian fears** is written in the country a great beast lives in, and at the way into a dungeon: fire, water, the
  sound of stone, or the dead. Once you have copied the line, your reading of it is a button in the fight. Right, and the
  thing is hurt, holds off for two turns and is easier to hit. Wrong, and you have lost a turn.
- Walls in the locked place, dungeons, sky places and sea caves say where the way on is, or where the hoard lies.
- People of the sky, of drowned places and of other worlds have a line about how they came there.
- An elder who kept the old lore used to tell you all five traits. Now they tell one and draw three signs. The people who
  never fell tell two and draw six.
- A line read rings quietly, and a sealed door grinds.

**Choices made.**
- The door shows pictures and its line is in signs, so matching shapes is no help: you have to know what they mean. Three of
  eight in order is 336 ways, so trying them all would take a week.
- A guess about a guardian can be tried in the fight without being sure. If it works, the sign is certain.
- Shape of the thing: nothing here is needed. The key still opens the locked place, and every stair is still there.

**Checked** (`tests/script.test.js`, 50 worlds with every level built): 808 doors each ask for what they open to, 653 lines on
guardians and 1,150 ways on are all true, and one can climb out again from the bottom of a straight stair.

**Commit** `f5082dc`. **Switch.** `script`. Off, none of this is there and the elder tells everything as before.

**Where.** `content/carvings.js`, `rules/carvings.js`, the door in `view/script.js`.

**Verdict.** The door is the best use of the script so far: a sum you do in your head, with something behind it.

## C11.3 Theft that can go unseen

**What it is.** In a house where people live, taking something is stealing, and you are caught only if somebody could see
you: awake, with a clear view, facing your way or close by, with light enough, or looking in at the window by day.

**In play.**
- The button says how it stands before you press it: "Steal the pot. Hester is looking", "is asleep", "nobody sees".
- Seen, you choose: put it back, pay double, ask a friend to forget it, or keep it and go.
- Keep it and the town hears. Goods and beds cost more there, the merchant gives less, and half of it reaches the towns next
  door. Wood and water never cost more, and the elder always sees you.
- The name fades in a week or so. Sooner: pay what you owe or work six hours at the elder's, or give the thing back.
- A sleeper may wake, and somebody may sit up as you walk about at night. A quiet class or cloak helps.
- Take a third thing from one house and they begin to wonder. The merchant of the same town knows whose it is.

**Choices made.**
- Doors are not locked at night: being heard is the risk, and it is more fun than a lock.
- The next traveller does not inherit a bad name.
- By day most rooms are empty and most things can be had. What stops you is what the family says afterwards.

**Checked** (`tests/residents.test.js`): in three towns at four hours, what the button says and what happens agree every
time; each answer costs what it should; paying, working and waiting each clear a name; a thief can still see the elder.

**Commit** `a495a5c`. **Switch.** `crime`. Off, or with `residents` off, the old rule holds: always seen, always put back.

**Where.** `rules/crime.js`, lines in `content/residents.js` (`crime`).

**Verdict.** Small, and it makes the hours matter: the family's day is now something you watch for a reason.

## C11.2 People at home

**What it is.** Everybody in a town has a name, a household, a trade and a day. They sleep in their beds, eat together, walk
to work, carry water from the well, sit by the fire, go to the inn, and are home before dark. Bigger towns have a watch who
walks the streets at night with a lamp. When it storms they go in.

**In play.**
- Walk up to anyone awake, in the street or in their house, and talk. They say something short that fits them, the hour, the
  weather, the year and the trouble the land is in. They seldom repeat themselves.
- They remember you. How they feel is told in words ("They do not know you"). Coming back, a bundle of wood, or something
  they like from your pack warms them.
- About half the grown people know a sign or two of the old script, by their trade: a mason the numbers, a fisher water, the
  mapmaker the quarters of the sky. A stranger gets a shrug; somebody who knows you shows you one, a friend all of theirs.
- Doors keep hours. The shop shuts at eight in the evening. The inn never shuts, and sells wood when the shop does not. The
  elder gets up if you knock, and so does the healer, for two coin.
- You cannot lie down in somebody's front room any more. A friend finds you a bed for nothing.

**Choices made.**
- Nobody is simulated. Where a person is comes from the seed and the clock alone, so an old save's town has always been
  lived in, and nothing runs while you are away.
- The streets draw as many people as they did before, the nearest first, so a phone does no more work.
- The keepers of doors are inside at work, and their buttons are still at the door, so no errand is longer than it was.
- People are not walls: nobody can stand in your way.
- The shop first shut at half past six. The bot missed it often enough to matter a little, so it is open till eight.

**Checked** (`tests/residents.test.js`): 5376 people in 265 towns and 65 kinds of land followed for a day and a night,
every ten minutes: always somewhere, always near enough to speak to, never in a doorway, never two in one place in bed,
nobody up in the dead of night but the watch.

**Commit** `af64a54`. **Switch.** `residents`. Off, the old townsfolk stand in the streets and the keepers at their doors.

**Where.** `content/residents.js`, `rules/residents.js`, `view/residents.js`, poses in `view/actors.js`.

**Verdict.** A town is somewhere people live now, and coming back to one means something. Weak: in a day's visit nobody
becomes a friend without a gift, which may be right.

## C11.1 The signs of the lost people

**What it is.** A script of 36 signs, one for each word, different in every world. They are cut over springs and caves, on the
walls of ruins and on standing stones, some beside a picture that shows what they say.

**In play.**
- Look at the carvings and they are copied into the Notebook. Tap a sign to see everywhere you met it, and note a guess.
- A guess is never marked right or wrong by itself. Three right ones held together are certain, or the world agrees: you go
  where a line sent you, and it is there.
- When all of a line is read it does something. It puts a hidden spring, a cache or a shelter on the map, under a flat stone
  that was always there, or it tells what became of the lost people. Searching a ruin no longer simply tells you that.
- The notebook belongs to the world: the next traveller has it.

**Choices made.**
- Each sign is a word, not a letter: a language cannot be worked out on a phone in an evening, thirty-six words can.
- Signs joined from two others (moon and fire...) can be guessed from their parts.
- A line is always made from a place that is there, never the other way round, so no inscription can be wrong.
- Scholars, scribes and the like start with two signs.

**Checked** (`tests/script.test.js`, 200 worlds): a solver that uses only what a player can see works out all 36 signs in the
lands about and about 29 in the first country. The first useful line needs about four places within ten squares. 5195
claims, all true.

**Switch.** `script`. **Commit** `db1de38`.

**Verdict.** The working out holds up: a first line comes clear in an hour or two of walking and the spring is there. It has
been played only by Claude and by a solver, so whether it is fun on a phone is for Andrew to say.

# Commission 10

**On merging (v0.21):** Andrew merged all of it. The two switches of the look (the lines and the glow, in Settings) went,
with every check of them; whoever had one off has it on again.

The brief (COMMISSION.md): a big graphical overhaul to a cel-shaded look that is still detailed, realistic and easily
recognized, on every level of graphics. When those conflict: recognizable, then cel shaded, then realistic, then
detailed. Only the look changes: the rules, the worlds and the saves are as they were. Families, newest first below.

## Summary

**What the player sees.** The whole game is a drawn world now: light in clear steps with crisp shadows, thin tinted lines,
surfaces drawn as shapes instead of blurry noise, and nearly every model made anew so that it can be named at a
glance. All four quality levels have the look.

**The families, in order.**

| Piece | Family | Commit |
| --- | --- | --- |
| C10.1 | the light, the lines, people, creatures, trees, ground, sky, towns | `4e069bd` |
| C10.2 | rooms, furniture and 110 things | `861b92a` |
| C10.3 | dungeons, places under the sea and in the sky | `11756ea` |
| C10.4 | ruins | `e4ab926` |
| C10.5 | landmarks, camps, fires | `7a5f0a4` |
| C10.6 | the land: rock, snow, stones, what grows and lies about | `3457712` |
| C10.7 | water, ice, storms, smoke | `eaa4621` |
| C10.8 | fields, bridges, Super Feline Mode's foes | `a912956` |
| C10.9 | the naming test and what it changed; quick new worlds | `87a0b9a` |
| C10.10 | the squint test: the glow, trees that part | `b691bb8`, `8a37657` |

**The naming test** (Medium, names removed, helpers who had not seen the game): on the models both versions have, 106.5
of 137 before and 135 of 137 now (78% and 99%); with the kinds that could not be shown before, 225 of 228. Before anything
was redone it was 219 of 228 (96%). Only what failed was asked again, so the last figures flatter a little. By family in
C10.9.

**Speed** against v0.20 on the same machine (a slow software renderer; a frame's time changes by a tenth from run to run,
more on Fallback, whose frames are short). Land is the mean of three worlds; the rooms are an elder's hall and a house;
levels are the mean of eight kinds.

| Level | Land | Hall | House | Levels | Allowed |
| --- | --- | --- | --- | --- | --- |
| Fallback | +32% | +13% | +9% | +31% | about the same |
| Low | -3% | -21% | -6% | +11% | +10% |
| Medium | -1% | -12% | -7% | +11% | +25% |
| High | -13% | -27% | -31% | +20% | +50% |

**Fallback is over its budget**: about 7 ms more a frame here on open land. A finer measurement put it at 12%, so take the
figure as between the two, and try it on a real weak phone before trusting either. The page is 1.7 MB (allowed 2.5). A new world appears in 0.6 s
here, as before; what stands further than 130 m follows over the next second or so.

**The three best.** Rooms (windows with the day outside, hearthlight, things one can name); the land with its beds of
rock, blue-shaded snow and drawn water; people and beasts, who were pegs and pebbles.

**Still weak.**

- Fallback's speed, above; its rooms and night squares are also rather bright.
- The stablehand is taken for a farmer. The trainer's sign was redrawn after its second failure and not asked again.
- Merfolk's halls cost the most of any level (+37% on Medium); mines and warrens are dark.
- Ferns are crude close to; springs far off are flat blue discs; one side of some roofs has no snow.
- It has only been seen in a software renderer. The colours and the speed want a look on a real phone.

## C10.10 The squint test: nothing burns out in the sun

**The squint test.** All 72 scenes of `tools/look.py` were shrunk to thumbnails, in colour and in black and white. Most
read; what did not has been put right.

**Glow only from what shines.** The soft glow used to be taken from anything bright and coloured, so sunlit yellow ground, a
road or a lamplit floor burned out into a blank glare. Now each surface says whether it gives light of its own (fire,
lamps, lit windows, the sun), and only that glows, a little more strongly than before.

**A clear view.** No tree stands where the player arrives in a place, and walking up to a tree its leaves part before the eye
instead of filling the screen with dark. Snow on High is no longer strewn with autumn leaves.

**Quicker.** Contours that have thinned to nothing in the distance are no longer drawn: a sixth of all triangles on Medium.

**Pictures.** The `sea` and kibble sea shots now stand on the shore (`SHORE` in `tools/look.py`).

**Where.** `cel.js` (`celShine`, `laid`), `post.js`, `things.js`, `actors.js`, `grounds.js`, `roads.js`, `plants.js`
(`parting`), `scene.js` (`seenOnly`, `ARRIVE`), `grass.js`. Commit: "Nothing burns out in the sun, and trees part before
you". A second one mends roofs that C10.9's quicker boxes had turned black on one side, and lets the joints of far walls and
roofs fade to a tone.

## C10.9 The naming test, and new worlds as quick as before

**The naming test.** One picture of each model on Medium, names removed, was shown to helper agents that had not seen the
game, for v0.20 and for now. What the first round got wrong was redone and shown to another.

| Family | v0.20 | First round | After redoing |
| --- | --- | --- | --- |
| People, by their trade | 4.5 of 12 | 9 of 12 | 11 of 12 |
| Buildings, by climate, kind and sign | 9 of 15 | 13 of 15 | 14 of 15 |
| Creatures | 4 of 4 | 4 of 4 | |
| Trees and plants | 7 of 7 | 7 of 7 | |
| Landmarks and fires | 7 of 7 | 17 of 17 | |
| Furniture and things | 75 of 92 | 89 of 92 | 92 of 92 |
| Pieces of levels | (not models) | 47 of 48 | |
| Fields, bridges, rocks, what lies about | (not models) | 33 of 33 | |

Some of it is judgement ("market trader" for a shopkeeper counts), the v0.20 pictures are a little washed out by the
gallery's lamp, and only what failed was asked again. Still taken for something else: the stablehand (a farmer). The
trainer's sign failed twice; it has been drawn a third time since and not asked again yet.

**Redone.** More people have their trade in their hand: the shopkeeper a pair of scales, the innkeeper a foaming
tankard, the stablehand a hay fork, the mapmaker an unrolled map. The trainer's sign is a shield on crossed swords, the
mapmaker's a map one can read. Bowls hold their stew (their painted rim used to close them like a lid), plates have the
end of a meal on them, a fishing float is red and white with its line.

**New worlds.** One took three times as long to appear as in v0.20 (1.8 s against 0.6 s here). Now what is near the
player is built first and the places further than 130 m follow within the next moments, nearest first; and boxes, balls and
the finding of corners are quicker to make. It is 0.6 s again.

**Movement.** Walking through three lands and a town, frame by frame: the part of the picture that flickers is a third of
what it was in two of the lands (0.5% against 2.0%, 2.1% against 6.1%) and about the same in the third (0.23% against
0.17%) and in town (0.35% against 0.37%).

**Where.** `people.js`, `houseparts.js`, `trinkets.js`, `scene.js` (`farPlacesG`), `weld.js` (new), `kit.js`, `gallery.js`
(buildings alone). Commit: "Everyone carries their trade, and new worlds appear as fast as before".

## C10.8 Farms, bridges and the household foes

**What it is.** The fields round a town are farmed: ridges and furrows, and on them real crops in rows, by climate (wheat,
barley, millet, cabbages, turnips, flax in flower, beans on poles), hay cut and stacked, or bare ploughland. Round them
drystone walls with their coping, leafy hedges, mud walls showing their bricks, or post-and-rail; a five-barred gate
standing open toward the town, and one scarecrow to a town. None on Fallback, as before.

**Bridges you can cross.** Tracks go over water on planked bridges with rails and trestles standing in the river; paved
roads on stone arches with parapets. They were rungs hanging in the air. And you now walk over them, as do others: before,
you waded through the river beside your own bridge. (Only where the eye is: the rules are as they were.)

**Super Feline Mode's foes** are modelled like the wild ones: four breeds of dog with a lolling tongue, an upright vacuum
cleaner with glaring headlights, a half-full spray bottle, a very long cucumber, a dust bunny that has found a button; and the
town's cats and the sleeping ones are cats all round. Kibble is drawn piece by piece, with no rows in it.

**Also.** No tree stands in the middle of a road. Conifers are green in their shade, not black. Snow has small wind marks
where it was a blank sheet. Town smoke no longer twists like a rope.

**Where.** `fields.js` (rewritten), `bridges.js` and `catfoes.js` (new), `roads.js`, `water.js`, `plants.js`, `grounds.js`.
Open land against v0.20: Low -1%, Medium +8%. Commit: "Farms with crops in rows and bridges you can cross".

## C10.7 Water, weather and smoke

**What it is.** Water is drawn: a drifting net of light strokes, thick and thin and broken, over three depths, with the sky
mirrored further out and a line of foam that follows the bank exactly (each point of the surface knows how far it is from the
shore) and a second, broken one washing in. Frozen water is plates of clear blue with white cracks between them, and snow
blown over it in drifts.

**Storms look like what they are.** Rain falls in slanting streaks and splashes where it lands; snow is round flakes that
rock as they fall; hail is ice; dust goes by in long wisps; ash tumbles with sparks among it; stars fall with tails. They
come in gusts. The clouds gather, broad, low and dark, before and during a storm. By night the lantern lights the
nearest drops. In Super Feline Mode it rains hairballs and hails kibble. Fallback has a little of each too (it had none).

**Smoke.** A town's smoke is one plume edged in billows, torn to wisps toward the top, where it was a string of beads;
the chimneys' puffs each turn their own way.

**Also.** Fallback's snow is white, not minty, and its ice has its drifts.

**Where.** `water.js`, `weather.js` (new, taken out of `sky.js` and moved wholly to the graphics card), `sky.js`, `fx.js`
(smoke), `buildings.js` (chimneys). Commit: "Water, ice and storms drawn as shapes".

**Speed.** On Medium the open land stands at +7% against v0.20 with it (it was +6%).

**Pictures.** `docs/look/`: `sea`, `ice`, `rain`, `blizzard`.

## C10.6 The land

**What it is.** The land has shapes in it now, not only patterns on it. Steep ground is rock lying in beds, each its own
tone, with a lit lip and a dark seam, split here and there, so mesas have strata and river cliffs have ledges. Snow is white
with blue hollows whatever the land's own colour. Rocks have planes and cracks, with snow or moss on top where the climate
has it, and the great ones stand as spires. Springs lie in a bank of stones. An old road's slabs read as slabs.

**Underfoot.** Within a few dozen metres there is more than grass: stones, shrubs, berries, flowers, ferns, stumps, fallen
logs, toadstools, bulrushes, cactus and prickly pear, dry bushes, snowdrifts, burnt stumps. Which of them, and how many, is
the climate's own, in the open and in woods.

**In play.** None of it is in the way and none of it can be picked up. It keeps off roads, water, fields, towns and sites.

**Where.** `rocks.js` (rocks, spires, the scatter), `grounds.js` (cliffs, snow), `fx.js` (springs), `roads.js`. Commit: "A land
with bones in it".

**Speed.** The ground is now cut into squares, so what lies behind you is not drawn, and trees past 170 m on Medium (300 m on
High) are drawn as a few plain masses with a real silhouette where they used to be one diamond. In the open against v0.20:
Low about +16%, Medium +6% (it was +29% before those two), High +16%, all inside the brief. **Fallback is over**: about 30% (17 ms
to 22 ms a frame here), partly the drawn sky and ground, partly more in view; the timings on this machine wobble by as much
as is left to find, so it wants a real weak phone to judge. A new land takes about 0.95 s to build where it took 0.4 s.

**Pictures.** `docs/look/`: `dunes`, `snow`, `meadow`, in `v20` and `c10-low`, `c10-medium`, `c10-high`.

## C10.5 Landmarks and camps

**What it is.** Everything that stands alone in the land and is walked to is modelled anew, so that you know it from the
next hill. The beacon is a lighthouse of an older people: buttressed foot, lit slits, a gallery, a lantern house of slim
pillars under a bronze dome with the fire in it. The locked place is a real castle (four round towers, a gatehouse with its
grating down, a keep), a long barrow (turf mound, kerb stones, a slab ajar, rings cut in it) or a stepped temple. Also the
god's shrine, caves and dens, wells with a windlass, doors to other worlds with a sky wheeling in them, raiders' camps, a
wayfarer's fire, lean-tos, caches, the black stone; from the shore, wrecks, raft towns, merfolk's halls and drowned
pillars; overhead, castles, cities, isles and the moon. Fires have a flame in flat tones that licks and throws sparks.

**In play.** Nothing moved. The barrow wears the turf of its own land.

**Super Feline Mode.** The beacon is a proper cat tower: rope wound coil on coil, plush platforms, a cat's own house, toys.
Ruins are cardboard overgrown with yarn, with taped boxes about, some with a round door that has ears. The camp's bed and
the cat trees match.

**Where.** `landmarks.js`, `masonry.js` (walls as sheets of stones, round stones, crags: shared with the ruins), `fx.js`
(the fire), `catworld.js`. The box models they replace are gone from `scene.js`. Commit: "Landmarks you know from the next
hill".

**Speed**, turning beside a camp, a cave, a castle, a temple and a shrine, against v0.20: Fallback +11% (runs differ by as
much), Low +7%, Medium +7%, High -10%.

## C10.4 Ruins

**What it is.** A ruin was a building first. Each is now built whole, the way its people built, and then aged: a wall is a
sheet of stones from which stones go missing, so it breaks along ragged courses, corners stand longest, and you look through
the gap at the far side of the hall. Five buildings (a cistern with its fountain, a watchtower with floors and a winding
stair, a tomb with a porch and a sealed slab, a storehouse with loft and rafters, a waystation's arch over the road) by
five peoples (stepped brick with glazed tile; fieldstone between upright slabs; white walls leaning inward under a red
band, with strings of flags; columns and red tiles; dark stone and carved timber). The people's beast (heron, bear, ibex,
owl, ox) is carved and painted on a stone by the way in and over it, where there was only a coloured lump.

**In play.** The five signs the game tells you to read (age, habit, style, doom, beast) can all be read from a distance.

**Where.** `ruins.js`. Commit: the one after this family's name in the log ("Ruins that show what they were").

**Speed**, turning beside a ruin, against v0.20: Fallback +0%, Low +15% (one noisy run), Medium -1%.

**Choices.** Fire bowls at a tomb are cold: nobody has lit them for a hundred years. The door of a roofed ruin is dark, since
the inside is not modelled.

## C10.3 Levels: dungeons, drowned places and places in the sky

**What it is.** Every level says what kind of place it is before you read its name. A mine has timbers, ore carts and
veins; a crypt niches, tombs and candles; a cistern arches over dark water; fungus caves giant toadstools that light them; a
hold banners, carpets and a floor medallion; a warren roots and nests. Under the sea: shafts of light, weed that sways,
coral, a wreck's ribs, merfolk's halls roofed with shells. In the sky: an edge with a balustrade, battlements or a grassy
lip, broken rock hanging below it, and a sea of heaped clouds a long way down; the raft has rope rails and water all round.
The castle, barrow and temple of the quest have their own walls and floors.

**Light.** Lamps throw pools of light in the same clear steps as the sun does (`pools.js`: one small picture of a level's
lamps seen from above, read by everything that is drawn). They flicker, on Medium and High. Deep places stay dark between
their lamps, and what you carry still matters.

**In play.** Nothing moved: walls, doors, stairs and what can be taken are where they were. The dressing is only a picture:
most of it stands against walls or in corners, but a few things (a crypt's tombs, a fallen column, a moon's boulders, a
wreck's mast) stand on open floor, and the traveller walks through them.

**Where.** `levels.js` (which level is dressed with what), `levelparts.js` (the panels and the parts), `pools.js`.

**Choices.** Nothing past the edge of what your light shows is drawn, which pays for the rest. Fallback has the panels, the
lamps and the floor, but few of the small things. The stairs up are wood where a place is built of wood.

**Speed.** Under a roof the sun no longer throws shadows, which nobody could see and which cost a fifth of the frame. A
level's furniture is cut into blocks, so what is behind you is not drawn. The mean hides one weak spot: open places in the
sky (the city, the isle) cost about a quarter to a third more than before on Low, 60% on Medium and up to twice on High,
since they had almost nothing in them. The first time you enter a level it takes about a quarter of a second to build on
this slow machine (it was a fiftieth); after that it is kept.

## C10.2 Rooms, furniture and small things

**What it is.** Every one of the 110 things that stand in rooms or can be picked up is modelled anew, so that it can be
named without its label: chairs with rush seats, looms with a web on them, books with spines, a loaf with a crust. Rooms
have a day outside: windows with panes, sills, curtains and pot plants show the sky of the hour and lay a patch of sun on
the floor. The hearth lights the room and wavers a little; a house with no fire is lit by what the traveller carries.
Skirting boards, beams and joined planks. The outer walls no longer poke through the inner ones.

**In play.** Nothing moved: what can be taken, opened or walked round is where it was.

**Where.** `furniture.js` (what stands on the floor), `trinkets.js` (what can be picked up), `things.js` (puts them in their
places), `rooms.js`.

**Speed.** What stands on the ground is now drawn before the ground, and furniture before the room, so nothing is painted
that will be covered. Fallback has a land and a sky shader of its own. A town that comes into sight is built a house at a
time: it used to stop the game for a quarter of a second.

**Choices.** A window is left out, or moved along a little, where a hearth or a tall cupboard would stand in front of it. On
Fallback, curtains, rivets and crumbs go. Indoors the town outside is drawn after the room and its shadows are kept from
frame to frame, which pays for the finer furniture.

## C10.1 The first pass: light, lines, people, creatures, trees, ground, sky and towns

**What it is.** One light for everything (`cel.js`): clear steps with crisp edges, cast shadows in the same steps, shade
with a hue of its own, a rim on figures, drawn highlights. Tinted contours that thin with distance, and inner lines only at
real corners (`outline.js`, `edges.js`). Surfaces drawn as shapes rather than noise (`paint.js`). On that: people with
faces, hands and clothes (`people.js`), four creature bodies (`creatures.js`), trees with limbs and leaf clumps, ground,
far hills, clouds, and towns with real windows, doors, roofs and street furniture (`houseparts.js`, `props.js`).

**Switch.** Lines (Settings, "Lines: contours and inner lines"). Commit `4e069bd`.

**Choices.** Lines are never drawn on faces. Fallback has the bands and the drawn surfaces too, in a cheaper shader.

# Commission 9

**On merging (v0.20):** Andrew merged all of it, and asked for the option switches of everything already incorporated
to go, except Super Feline Mode's. Removed: 42 switches of the run (Tinker) and 25 of the look (Settings), every check
of them, the code that only ran with one off (the flat old light, plain cones for trees, box creatures, unlit water),
and the tests of pieces switched off. The rules' dice are untouched: the world snapshot and the bot's games are the
same as before. `liveOff` (hooks.js) turns a retired switch back on in an old save; whoever had sound off by its switch
is muted instead. `felineroll` stays. The machinery stays too, for new pieces on trial. The "Switch" columns and lines
in the older parts of this journal are history.

The brief (COMMISSION.md): Super Feline Mode. The same game, but every word, face, foe and sound is about cats, so that
nobody could doubt the developer has a troubling obsession with them. A theme layer rather than edits everywhere; a
switch; a rare roll that makes a world feline whether asked or not. Pieces, newest first below.

## Summary

Seven pieces, newest first below. The first three and a commit of polish made the mode; the fourth came after Andrew
said "Get catty". Every check passes,
the full one with the browser test, which now chooses Super Feline Mode on the new world screen, taps the splash away,
finds cat words where the plain ones were, tries the cat songs, and turns the mode off again to find every word back.
No save migration: the choice is one optional field (`s.theme`), and a rolled world stores nothing.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C9.1 | The theme layer: every word on every screen catted (breeds, callings, kibble, naps, catnip, treats, the Red Dot, the Laser Pointer, hissy fits and furricanes, the Vacuum Tyrant, the Cult of the Cucumber), names catted by their syllables, a flashy splash of flying cats, pink paw-printed panels | the world's `theme` (new world screen, Settings); `felineroll` | pearl |
| C9.2 | Cat faces on everyone, the foes a cat fears (the dog next door, the vacuum cleaner, the spray bottle, the cucumber, dust bunnies), a scratching-post beacon, a cat-bed camp with a warm laptop, cardboard ruins, cat-eared roofs, cat trees, a whiskered sun | the same | pearl |
| C9.3 | A cat soundtrack (the score meows, mrrows, trills and purrs; foes woof, whirr and psst; you hiss and purr) and the player for Andrew's own cat songs, outside the one-file game | the same; device setting `catSongs` | solid |
| (polish) | A paw print for you on the maps, a party for a win, the end screens' words | | small |
| C9.4 | Being a cat: ears, a swiping paw and naps in the view (whiskers and blinks later cut, C9.8); paw prints behind you; 3 a.m. zoomies; 36 lines rewritten in a cat's own voice; an inner monologue in thought bubbles; cats asleep on the beds and tables | the same | pearl |
| C9.5 | The world talks like a cat: the elder's tale, townsfolk, epitaphs, the god's terms, the inn, the shop and every trouble's ending in a cat's own voice (82 lines in all); a cat asleep in your camp bed, strays by the wayfarers' fires; big cats sitting on two roofs in five; a cat walking the streets with most townsfolk | the same | solid |
| C9.6 | Every trouble's giver and every wayfarer asks in a cat's voice (102 lines in all), checked by the theme test | the same | solid |
| C9.7 | Menu's How to play rewritten as How to be a cat | the same | small, but read by everyone |
| C9.8 | Whiskers and blinking taken out of the cat's-eye view, at Andrew's word | | a needed cut |
| C9.9 | Water drawn as heaps of kibble; a self-rescue when the view and the rules drift apart (a stuck-after-a-nap report) | | pearl (kibble), a safety net |

**The bot, with the mode on and off** (`THEME=feline node tests/playtest.js 150`, three seed sets of 150): off 30, 14
and 20 wins (20%, 9%, 13%); on 30, 14 and 20. Not merely within noise: the same worlds, won and lost the same way,
every one, since the rules never read the theme (and tests/theme.test.js checks that the same moves make the same
world with it on and off). With the mode on the bot also turned every log line it saw into cat words as it played
(about 11,800 lines a set) without a fault.

**Size.** The page grew by about 27 KB (1,085 to 1,112 KB): the dictionary, the splash, the catted models and the cat
voices. Andrew's songs never go in it.

**My three best jokes.**
1. **The whole quest is chasing the red dot.** The beacon is the Red Dot, its tower a scratching post with a laser for
   a beam, the relic a Laser Pointer (when it is a lens: otherwise a jingle bell, a paper crown or a squeaky horn), and
   the key a tin opener for the sealed tuna tin. The last line becomes: "You set the Laser Pointer of the Tokhirutfluff
   in the Red Dot. The sunbeam catches, and turns, and holds." and then "The Laser Pointer of the Tokhirutfluff is
   home, and purring"
2. **The serpent is a cucumber.** It lies in the grass with googly eyes, hisses, drains your pep, and has a cult.
3. **The household things have opinions.** A vase (soon to be knocked over), a box (IF I FITS), a hand mirror (who is
   THAT cat?), a kitchen knife (not a toy), a ball of yarn (MINE), a broom (sworn enemy), a heap of fallen plaster (it
   was like that); the inn is a Cat Café, the shop a Pet Shop, the coin treats, and the bandages cones of shame.

**What I would do next** (1 to 3 of the first list are done in C9.4).
1. More lines in a cat's voice: the troubles' own steps and endings, the wayfarers, the lost people's lore.
2. A cat flap in every door, scratch marks on the walls, a knocked-over cup by every table.
3. The troubles' steps on the goal line, and the lore of the lost peoples, in a cat's voice.
4. A second theme through the same layer (Andrew may have one in mind); the dictionary, kit and sound bank are its
   whole shape.
5. Merge, so `tools/site.sh` on `main` copies Andrew's songs beside the published pages, then add the songs.

**CHANGELOG row for the merge into `main`** (ready to paste, with the version that merge gets):

| v0.20 | Commission 9: Super Feline Mode, a total conversion to cats with the rules untouched. Chosen on the new world screen or in Settings, or rolled by itself in about one world in fifty, it dresses every word (breeds for races, Meowladins and Clawgues, kibble for water, naps, catnip, treats, the Red Dot and the Laser Pointer, hissy fits and furricanes, the Vacuum Tyrant, the Cult of the Cucumber), every face (cat heads on everyone), every foe (the dog next door, vacuum cleaners, spray bottles, cucumbers, dust bunnies), the land (a scratching-post beacon, cat-bed camps, cardboard ruins, cat-eared roofs, cat trees, a whiskered sun) and the sound (a score of meows, trills and purrs), with a splash of flying cats. You are a cat: a swiping paw in the view, paw prints behind you, 3 a.m. zoomies, a thought bubble of cat opinions, the commonest lines rewritten in a cat's own voice, and a cat asleep on every bed. An optional full soundtrack of Andrew's own cat songs is published beside the game and fetched only when turned on. Turning it off restores everything. See `JOURNAL.md` |

## C9.9: kibble that looks like kibble, and never wedged

**Kibble.** Andrew: "if water = kibble it should look like kibble." In the mode every water surface (rivers, lakes,
the sea, pools by springs and in levels) is drawn as a heap of kibble instead (`kibbleMat` in view/water.js, chosen by
`waterMat` when the world is feline): pieces about 30 cm across in two jumbled layers, in a few browns (and some
fish-flavoured pink ones), round, ringed with a hole, or star-shaped, shaded as if rounded, dark gaps between them,
drifting slowly where the water would run. Opaque, no reflections (kibble does not mirror the sky); deep water is a
darker heap, ice is frost-dried pale. One material on every quality level. Pictures: `feline-kibble-river`,
`feline-kibble-sea` in docs/look/feline.

**Stuck in a town after a nap.** Andrew napped in a town and could not move afterwards ("possibly wedged between a
building and the innkeeper"). I could not make it happen: in the rules, resting or sleeping at every open tile next to
the inn, elder, shop and townsfolk of 40 towns (1,379 tries), and at every open tile inside 52 buildings (4,000 tries),
always left a way to walk on; in the browser, napping and sleeping by the inn, the elder and the shop and then walking
in all four directions worked. Townsfolk and their cats never block the way (they are not solid in the rules). So the
likeliest cause is the view and the rules drifting apart, the view's position ending up on a tile the rules do not let
anyone stand on, where every step is refused. The view now heals that by itself (run.js): indoors, if where you stand
is not somewhere you can stand, or is more than a tile from where the rules have you, it puts you back in the middle of
your own tile and writes a line in the console ("unwedged: ..."), so if it happens again the cause can be found. With
Andrew's saved run (Menu, Saved game: "Copy this run") the real cause can be checked.

**Commit and switch.** C9.9; the mode's switches (the rescue is for everyone).

## C9.8: no whiskers, no blinking

Andrew tried the cat's-eye view and asked for the whiskers and the blinking to go: they did not work. Taken out: the
whiskers at the bottom corners of the view, the slow blink, and the eyelids that closed for a nap (a nap still shows its
z's). The paw that swipes, the ears in a fight (wide screens), the thought bubbles, the paw prints and the zoomies stay.
The browser test now looks for the paw instead of the whiskers.

## C9.7: How to be a cat

Menu's "How to play" (in the mode, "How to be a cat") is rewritten whole, five paragraphs, by a cat: "Phone: left paw
prowls, right paw looks about disdainfully"; "you may sit and stare at a wall for as long as you like (you will)"; "yellow
wants to be left alone (relatable)"; "You have nine lives. The game will only give you a few of them. This is an
injustice."; "Sit in every box you pass. This is not a rule. It is simply correct."; "some are wet (unacceptable)";
"it is dark, which is fine, you are a cat, but take a glow-mouse anyway"; "a door that you will want to be on the other
side of, and then on this side of, and then the other." Five more lines (107 in all), each matched by the start of its
paragraph so the rest may change without breaking it.

**Commit and switch.** C9.7; the mode's switches.

## C9.6: every trouble asks in a cat's voice

The givers of all fifteen troubles now ask as cats would (20 more lines, 102 in all). The great beast "eats out of OUR
bowls"; the captive is "my sister's kitten, stuck up a tree, and the dogs from next door are camped round it... We have
no one who can fight: we are all very busy napping"; the Bath Curse ("nothing there grows, the kibble there goes soggy,
and everything is WET... Then come back and tell us. From a distance. Dry."); the sickness ("If it is not cured, the
humans will take us ALL to the Vet... Be quick: the cat carrier has been seen."); the Vacuum King "sits on a cushion"
under the sofa; the Vacuum Tyrant "sucks up our kibble and our toys from under the fridge"; the Secret Pudding is kept
"UNDER THE WATER. Take these: they let you breathe bathwater for a while. I am so sorry."; the lost child went through
the cat flap "and now they are on the OTHER SIDE and want to come back in, and then out, and then in"; the feud ("whose
side you are on. Indoor. The answer is indoor."); the delivery, "without eating any"; the Prophet of the Cucumber ("Do
not look at the cucumber."); the dogs' siege; and the stolen bell and cookies ("Especially the cookies."). The five
wayfarers at their fires too ("I have not eaten in two HOURS. I am wasting away. Look at me.").

**Tests.** tests/theme.test.js now checks that every trouble's request (and its hoard variant) and ending, and every
wayfarer's talk, is matched by a whole line in the cat's own words, so a change to the base game's text that breaks a
pattern is caught rather than silently falling back to word swaps.

**Commit and switch.** C9.6; the mode's switches.

## C9.5: the world talks like a cat, and cats everywhere

**More lines in a cat's own voice** (31 more in `content/felinevoice.js`, 67 in all): the elder's tale ("You came across
the open ground ALONE? With your little paws? Then listen. The Red Dot is fading... Nobody shuts a cat out of
anything."), the elder's errand ("carry it to the beacon in your mouth, as is traditional... Do not drop it on anyone's
pillow"), the key ("We have kept it three litters, and not one of us has dared open the tin. Mostly because we have no
thumbs."), every townsperson's idle line, the god's terms ("It demands: Never waste kibble. Also tuna."), the warnings
about creatures ("I saw one once. I went up the curtains and stayed there for a day."), every epitaph in the graveyard
("Walked to the north to see what was there. It was a box. They are still in it."; "Bested by a Chilly-nose Woofer.
Eight lives ago. We do not talk about it."), the inn ("A cat bed, a radiator and a whole tin of tuna. You wake purring.
You were brushed in your sleep and did not even mind."), the shop ("You trade 12 treats for the Glow-mouse. You will
ignore it and play with the bag."), the tin opened at the locked place, and the dark below ("which is fine, you are a
cat, but the RULES say you need a light").

**Every trouble ends as a cat would tell it** (15 more lines, 82 in all). The great beast's horn is laid on the table
"then knocked off the table, then laid on again"; the kitten "is down from the tree at last"; the Bath Curse ends as "the
bath drains with a horrible gurgle"; the sickness with "nobody has to go to the Vet. The cat carrier is put back in the
attic, where it belongs, forever"; the Vacuum King's paper crown ("You sit in the crown"); the Vacuum Tyrant's castle of
cushions drifts away "unplugged"; the Secret Pudding ("Somebody licks the spoon. It was you."); the feud between the
indoor cats and the outdoor cats; the crunchy cat cookies delivered "only slightly nibbled"; the Cult of the Cucumber
"goes up the curtains and is never seen again"; and the stolen cookies: "it was the dog".

**Cats in the wilds.** A cat already asleep in your camp's cat bed (as there always is in any bed you want), and a stray
curled up at every wayfarer's fire, closer to it than is wise.

**Cats on the roofs.** About two roofs in five have a big cat sitting on the ridge (or on a flat roof), facing the
street, tail down the slope, in one of the eight furs: twice life size, so they read from the street as cats. Chosen
from the building's place, never from the town's own random stream, so nothing else about the town moves. In their own
mesh (one draw call a town, outlined).

**Cats in the streets.** Two townsfolk in three have a cat of their own, a real knee-high cat in one of the eight
furs, tail up like a question mark, that walks the streets near them, wanders, stops, and turns to look at you, on the
same joints and walking as the people (a new form, `housecat`, in catkit.js; known by its person's name, so it walks on
from where it was when the scene is rebuilt).

**Commit and switch.** C9.5; the mode's switches.

## C9.4: being a cat (a cat's-eye view, a cat's own voice, cats on everything)

Andrew, after the first three: "Get catty." The journal's "what next", done where it needed no one's input.

**A cat's-eye view** (`view/catpov.js`, styles in shell.html, view only). In the mode you can tell you are a cat:
whiskers at the bottom corners of the view, swaying (and fast and pink during the zoomies); ears that peek in at the
top on wide screens and flatten back for the length of a fight; a paw (ginger, pink toe beans) that swipes across the
view, claws out, every time you strike, cast or smite, and gives a smug little bat when you win; a slow blink every
seven to twenty seconds when nothing is happening (the cat "I love you", to nobody); eyelids that close, with z's, when
you nap, sleep or make camp. **Paw prints** follow you over the ground, a print to each side of the way you went, the
last 220 of them, shrinking as they age (one instanced mesh, one draw call; they move with the scene's frame like the
creatures do, through a new `SHIFTS` hook in actors.js, and are swept away when you go somewhere else).

**The zoomies.** Between two and five in the morning, now and then, you run at more than twice the pace for five
seconds, for no reason at all, and say so. View only: the steps cost what they always cost; the rules never know.

**A cat's own voice** (`content/felinevoice.js`). The lines a player meets most are no longer word-swapped but
rewritten by a cat: `lines`, a pattern and its rewrite, applied before any word is turned, the pattern's groups
(names, storms, places) turned by themselves. "You rest for an hour." is "You curl into a croissant and nap for an hour.
It was not enough. It is never enough." Nearly out of water: "The kibble bowl is VISIBLY EMPTY IN THE MIDDLE. This is an
emergency. Yowl accordingly." A storm "bursts over you. You flatten your ears and take it personally", and when it
passes "you groom yourself back to dignity, one indignant lick at a time." A foe's blow: "The Chilly-nose Woofer bops
you for 4. Rude." A miss: "You were never there. You are a cat." Dying of thirst: "You flop over, dry as old kibble.
The carpet keeps you. That is one of your lives, gone." Thirty-six such lines in all. (Venom, by the word table, is
now cucumber juice: "Cucumber juice saps you.")

**The inner monologue.** When something happens (a nap, a swat, a kill, being hurt, a storm, an empty bowl, a town, a
new level, a dark hole to go down, the end) or nothing has happened for 25 seconds, the cat now and then thinks out
loud in a bubble: "Eighteen hours a day is a minimum, not a goal." "I will leave its body on your pillow, as a gift."
"Strategic zoomies." "So many laps. So little time." "I have been staring at this wall for an hour. It knows what it
did." "Somewhere, a cucumber is waiting." Content (`quips` by event), picked by the view, at most one every seven
seconds; never in the log or the save.

**Cats on everything.** In every room, a cat asleep (curled, nose under its tail, in one of the eight furs) on nearly
every bed and on about a third of the tables, chests, benches, rugs and counters: any furniture with a top big enough
to curl up on and low enough to reach (not chair backs). Seeded by the thing, so the same cats are always on the same
furniture. Merged with the furniture: no extra draw calls. Picture: `docs/look/feline/feline-dwelling.jpg`.

**Fixes found on the way.** "Breaks" (the noun in country names like "Red Breaks") had been turned everywhere, so storms
"sofa cracked" over you; the theme now has `cased` words that change only with a capital. "tell" no longer turns into
"mew" ("You cannot mew if it is yummy"). A group in a rewritten line never gets a flourish.

**Tests.** tests/theme.test.js counts the rewritten lines' words as the theme's own; the browser test finds the
whiskers in the mode and finds them gone when it is turned off. In a browser by hand: the thought bubble after a nap,
the swipe in a fight, the paw prints behind a walk, cats on a laid table.

**Commit and switch.** C9.4; the mode's switches.

## C9.3: a cat soundtrack, and Andrew's cat songs

**What it is.** The score keeps its tunes and their shapes; in the mode its instruments meow. The sound bank is content
(`sounds` in content/feline.js): the harpsichord, lute and pipe become **meows** (a buzzy voice through two formant
filters that open "m-e" and close "-ow", gliding up and back down at the note's pitch: a long note a full meow, a short
one a mew, a very short one a chirp), the bass a **mrrow** an octave down with a rolled start, the organ a **trill**
(the "brrrp" a cat greets you with), and the pads and drones under the land's airs a **purr** (a low rumble pulsed about
25 times a second). Bells stay bells: they are on collars now. The voices are made like every other sound, with Web
Audio, in `view/catsound.js`.

The world's sounds too: the dog next door woofs, the vacuum cleaner winds up, the spray bottle goes psst-psst, the
cucumber hisses, and when a fight begins you hiss back. A nap, a sleep, making camp or lighting a fire purrs; filling
up trills; searching meows; a kill chirps; every button chirps.

**Andrew's songs** (`view/catsongs.js`, `tools/catsongs.js`, `assets/cat-songs/`). An optional full soundtrack for the
mode from Andrew's own audio files, kept out of the one-file game: the page does not grow by a byte. Put the files in
`assets/cat-songs/` (any of mp3, ogg, opus, m4a, wav, flac, webm; titles from the file names, or a `songs.json` for
titles and order: see its README). `node tools/catsongs.js <dir>` copies them beside a built page with a list
(`cat-songs/index.json`), and `tools/site.sh` does that for every published copy. In the mode, Menu, Settings offers
"Andrew's cat songs (full soundtrack, loaded separately)"; nothing is fetched until it is ticked. Then the songs play
in a shuffled loop at the music volume, the composed score falls silent under them, and the note under the box says
how many there are and which is playing (his titles are left uncatted). With no list, no songs or a page opened from
the disk it says "No songs found next to this page" and the meowed score plays on. A device setting
(`SET.catSongs`), not the run's.

**One thing to know.** The site is rebuilt by `tools/site.sh` as it is on `main`, so the songs are copied beside the
published pages only once this commission is merged (or if `node tools/catsongs.js` is run into a copy by hand).

**Tests.** In a browser, served over HTTP with a made-up three-second purr as the only song: the list was read, the
song played ("1 song: now Test purr"), and with no list the note said so (a check by hand, not committed: no audio file
is committed). The browser test ticks the box in the mode and finds "No songs" from the page on the disk. Sound starts
and runs in the mode (the browser test's sound check).

**Choices made.** Meows replace the plucked and blown voices rather than join them: a harpsichord under a meow is two
melodies, and the brief asks for a cat soundtrack. Bells kept, as collar bells. The purr under the land's airs plays
on the bar's root rather than every note of its chord: three purrs at once is a motorboat.

**Commit and switch.** C9.3; the mode's switches, and the device setting for the songs.

## C9.2: cat faces, cat foes, and a catted land

**What it is** (`view/catkit.js`, `view/catworld.js`, through the models' own makers). When the world is feline
(`view/themeflag.js`, set by the theme layer), the view builds its models catted:

- **Everyone has a cat's head**: townsfolk, wayfarers, every person drawn. A round head in one of eight furs (ginger,
  grey, black, white, cream, brown tabby, blue-grey, tortoiseshell brown, by the person's seed), ears with pink
  insides, a muzzle and chin, a pink nose, three whiskers a side, almond eyes with slit pupils that shine in the dark
  (the eyes' joint, always bright), paws for hands, and a tail from the small of the back that swishes on the tail's
  joint. Hats sit between the ears. Same joints, so they walk, glance and turn to watch you as before.
- **The foes are what a cat fears**: the hound is the dog next door (floppy ears, a red collar with a gold tag, a
  lolling tongue, a wagging tail); the brute is an upright vacuum cleaner on wheels with a red bag, a handle, two
  ribbed hoses for arms and a glaring headlight; the wight is a floating spray bottle with a red trigger head that
  watches you, water sloshing in it and a mist about it; the serpent is a bumpy cucumber with googly eyes; and the
  docile ones are dust bunnies, grey fluff with long ears. The temper still shows in their eyes.
- **The land**: the beacon is a 30 m scratching-post tower wrapped in sisal, with carpeted platforms, a bed at the top
  and a toy on a string, its beam the red laser dot; your camp is a round pink cat bed with a paw print on its
  cushion, a warm laptop glowing beside the fire; ruins are cardboard (their stones the colour of old boxes, big boxes
  with tape and open flaps among them); town roofs have cat ears at each end of the ridge; every tall tree is a cat
  tree (a sisal post with round carpeted platforms in the woodland's own colour, a bed on top, a toy on a string); and
  the sun has whiskers and ears.

**What it changes in play.** Nothing in the rules. Turning the mode on or off rebuilds the scene (the theme is in the
models' cache keys), once.

**Pictures** (`python3 tools/look.py feline medium`, in `docs/look/feline/`): a cat-faced townsperson up close and from
a few steps, a street of cat-eared roofs, a town, the dog next door, the vacuum cleaner, the spray bottle, the cucumber,
a dust bunny, the cat-bed camp by day and night, the scratching-post beacon among cat trees, a cardboard ruin, and the
whiskered sun.

**Choices made.** The brief's list of foes is longer than the game's four forms; the docile ones gave a fifth (dust
bunnies). The bath became the curse (the Bath Curse) rather than a foe, since a spray bottle is the better wight: it
floats, it is clear, and its touch is cold. The vet is a trouble (the trip to the Vet) rather than a model.
Furniture and the ground are left as they are: the rooms are a cat's paradise already, and paw prints on the ground
would cost a shader pass for a joke the land's words already make.

**Commit and switch.** C9.2; the same switches as C9.1.

## C9.1: the theme layer, every word catted, and a splash

**What it is.** A theme is content: `src/content/feline.js` holds Super Feline Mode as a dictionary (whole texts,
phrases, words), a list of name styles and a few flourishes. `src/rules/theme.js` turns any text into the theme's
words (`R.themed(text, id)`: pure, cached, tested in Node) and says which theme a world wears (`R.themeOf(s)`).
`src/view/theme.js` is the one place it is applied: a watcher on the page catches every piece of text as it is shown
(HUD, log, every panel, button, option, placeholder and the page's title) and puts the cat words in its place, keeping
the original beside it, so turning the mode off puts every word back. The screens never know a theme exists.

How a text is turned: a whole-text match first ("The tyrant in the sky" is "The Vacuum Tyrant on the Top Shelf"),
then phrases ("the well" is "the food bowl", "light a fire" is "find a sunbeam"), then each word (water is kibble,
plurals and possessives found by themselves, a capital kept), then names: a word built from the syllables content
makes names from (towns, elders, gods, lost peoples) gets a cat name in one of nine styles, the same every time
("Ashford" becomes "Ashfordpaws" or "Sir Ashford" or "Mewashford"). "A" and "an" are mended ("an elf" is "a Siamese").
A text in which nothing changed gets a flourish ("Mrrp.", "*slow blink*", "Prrrt?"), so nothing the player reads is
left as it was.

**What it changes in play.** Nothing in the rules: the mode is words, and a world played with it on and off is the
same world (tested). What the player sees: every race a breed (Tabby, Munchkin, Siamese, Singapura, Half-alley-cat,
Scottish Fold, Norwegian Forest Cat, Turkish Van, Abyssinian, Maine Coon, Sphynx, Savannah, Bengal, Bombay, Stray,
Smoke Persian, Cornish Rex, Ragdoll, British Shorthair, Somali, Fishing Cat...), every class catted (Scrapcat,
Rangefur, Clawgue, Purrist, Whiskard, Meowladin should one ever appear, Furbarian, Meownk, Caterwauler, Purrchant,
Necromeowncer, Litter-scooper...), abilities (Swat, Pawsterity, Catstitution, Curiosity, Whiskerdom, Purrsonality),
the meters (Fluff, Zoomies, Kibble, Purr, Pep), catnip for fuel, treats for coin, naps for rest, a cat bed for the
tent and a cardboard box for shelter, sunbeams for fires, the Red Dot for the beacon, the Laser Pointer for the relic,
a tin opener for the key and a tuna tin for the locked place. Foes: the Woofer (the dog next door), the Vacuum Cleaner,
the Spray Bottle and the Cucumber; the docile ones are dust bunnies. Storms are hissy fits, blizzards furricanes, rain a hairball shower, dust storms litter
storms, falling stars falling laser dots. Towns are colonies with a Top Cat, a Cat Café and a Pet Shop. The troubles:
the Great Vacuum, a kitten up a tree, the Bath Curse, the trip to the Vet, the Vacuum King under the Sofa, the Secret
Pudding, the Crunchy Cat Cookies delivery, the Cult of the Cucumber, indoor cats against outdoor cats. The legendary
treasures: the Golden Feather Wand, the Infinite Box, the Bottomless Bowl, the Ninth Life, the Warm Laptop of Legend.

**Turning it on.** On the new world screen ("Super Feline Mode (everything is cats)") and in Menu, Settings ("Super
Feline Mode, for this world"); the choice is `s.theme` ('feline', or 'none' to refuse it), optional, so no save
migration. And about one world in fifty simply is feline, rolled from the seed on its own stream, so nothing else in
the world changes and nothing is stored: switch `felineroll` (Tinker, and `NO=felineroll`). The journal says which.

**The splash** (`view/catsplash.js`). When a world turns feline (chosen, toggled on, rolled, or a feline run loaded),
a full-screen party: cats in nine coats (ginger and grey tabbies, tuxedo, calico, Siamese points, black, cream, brown,
and a lilac one) flying in superhero capes with tails waving, spinning cat heads with crowns, bows, bells and now and
then sunglasses, slow blinks, balls of yarn unspooling, fish, mice with twitching tails, feathers, red laser dots
darting about, emoji cats and toys, paw prints raining down over a turning pink sunburst, and SUPER FELINE MODE in
wobbling rainbow letters. Seven seconds or a tap. All drawn in code. With reduced motion asked for, a still card.

**The page.** In the mode the panels take a pink trim and a faint pattern of paw prints, the top card grows two cat
ears, and every panel's title starts with =^.^=.

**Tests.** `tests/theme.test.js` (in `check.js`): every string in content, every string literal in the rules and the
screens (ui.js, shell.html), the log of 25 worlds played at random (over 600 lines), the goal line, the journal's notes
and every creature's and town's name is turned, and none of them may still hold a word from the base game's names
(every word in a race, class, item, creature, place, weather or trouble name, and the core words: water, fire, tent,
camp, rest...) unless the theme itself uses it. With no theme every text is exactly itself. Also: about 40 of 2000
worlds roll feline, `NO=felineroll` stops it, a rolled world loads feline, choosing and refusing work, and the same
moves give the same world with the mode on and off. The browser test chooses the mode on the new world screen, sees
the splash and taps it away, finds Kibble, Purr, Meownu and the Red Dot on the screen and no Water or Warmth, then
turns the mode off in Settings and finds every word back. (It also refuses the mode for its own walk, since a world
it rolls could be feline.) The Almanac has a section listing every renaming.

**Choices made.** A watcher on the page rather than a call at each of the hundreds of places text is set: the brief
asks for a theme layer, and this is the one place every word passes. Names are turned by their syllables rather than
replaced, so a cat name still tells two towns apart. Parenthetical asides ("box (IF I FITS)", "vase (soon to be
knocked over)") on household things, where a cat's opinion is the joke.

**Commit and switch.** C9.1, switches: the world's `theme` (Settings, new world screen) and `felineroll`.

# Commission 8

The brief (COMMISSION.md): character. Surfaces you can tell apart at a glance and no visible tiling, roads that look
made, made things that read as made, rooms furnished by what they are for, High pushed much further, and two bugs (the
traveller at the fire, small towns that are only a menu). Pieces with switches, as before.

## Summary

Seven entries, newest first below, in six commits (C8.6 and C8.7 went in together). Every check passes, the full one
with the browser test, which now also sits down at a wayfarer's fire and checks the answer shows. No save migration:
the new state is optional (a town record's `hamlet`, `talk`, `told`; a thing's `of`), and old saves load, their
hamlets becoming towns as they do.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C8.1 | The traveller at the fire answers: every choice in a talking window shows what it brought, and a "Go on" when they leave | (fix) | a needed fix |
| C8.2 | Hamlets on the land are small towns you walk into: elder, inn, shop, a service, dwellings with rooms | `steads` | pearl |
| C8.3 | Ground with character: eight kinds you can tell apart, crisp lined edges, no tiling, patches, flowers, chalky whites | `grounds` | pearl |
| C8.4 | Roads that look made: cobbled streets with kerbs, the lost people's old slab roads half buried, rutted tracks, bridges | `roads` | pearl |
| C8.5 | Rooms furnished by use: real floors, rooms by wealth, altars and pews, laid tables, things where they belong, broken abandoned houses, the god's shrine; poor and rich furniture | `rooms`, `furniture` | pearl, and a long-hidden bug found |
| C8.6 | High pushed: more land and trees, deeper grass, stones and leaves, finer ground; grass green from behind; lighter rooms; Low and Medium kept as cheap | (quality) | solid |
| C8.7 | Fields round the towns, bounded by walls, hedges or fences by climate | `fields` | small pearl |

**Numbers, before and after** (`python3 tools/bench.py fallback low medium high rooms`, software renderer, three
seeds, about 8% noise; before is v0.18 measured the same day): frame ms Fallback 63.7 → 66.8, Low 361 → 368, Medium
360 → 379, High 465 → 894; draw calls the same or fewer below High (Medium 145 → 141), High 154 → 161; triangles Low
583k → 595k, Medium 595k → 607k, High 768k → 1,090k. The land takes about 100 ms more to build on Low and Medium (in
slices over frames). A full room is a little cheaper on every level for more things (C8.6). The largest save with every
region visited: 153 → 180 KB (the hamlets' streets). The bot: 30 / 150 (20%), 28 / 150 (19%) and 20 / 150 (13%) over three seed sets of 150, every piece
on (floor: 8%).

**My three best.**
1. **The floor under the plinth (C8.5)**: since commission 7 every room's floor was the building's solid stone
   plinth, grey slabs half a metre up, with the furniture sunk in it. Cutting the plinth to a ring round the walls
   gave every room its own boards, earth, stone or tiles, and made everything in it stand where it should: the single
   biggest change to how the interiors look, and one line of cause.
2. **Hamlets as towns (C8.2)**: the brief's bug fixed by making them what the game already knew how to make, without
   moving anything else in a world: rolled where they always were, made towns once the world exists.
3. **Roads as their own ribbons (C8.4)**: a narrow made way along a smoothed line with an edge and a verge is the
   difference between a grey square and a road; three kinds and bridges come almost free once the line exists.

**What I would do next.**
1. Town streets in the same spirit as the roads: the squares and lanes inside towns are one paving; give them kerbs,
   gutters, a worn middle, and steps to the doors.
2. People in the rooms (still from commission 7): a cook at the hearth, a priest at the altar, a family at the laid
   table. The rooms now say where each would stand.
3. The ground on High could take a little relief (a normal from the grain) and the water a shoreline of foam and reeds.
4. Upper floors and cellars; and the steppe's tents opened, now that rooms are made by use (a round room is a ring of
   wall tiles round a hearth).
5. On the Pixel: walk an open field and a road on High with the meter on, and compare Medium with v0.18.

**About the browser test.** Its walk over a border, and once its walk into a house, failed now and then all
commission, with no page error: in some rolled worlds the character, carrying what the test had bought and picked up
and a full skin of water, was over their carry limit and could not move. The test now leaves the extras behind and
carries four measures for those walks; its assertions say
what they saw when they fail.

**CHANGELOG row for the merge into `main`** (ready to paste, with the version that merge gets):

| v0.19 | Commission 8: character. The ground has eight kinds you can tell apart at a glance (grass, sand, rock, snow, earth, gravel, mud, salt crust) with crisp lined edges, no visible tiling, patches of lush and dry grass, bare earth and flowers. Roads look made: cobbled streets with kerbs near towns, the lost people's old slab roads half under the turf, rutted tracks with waymarks, bridges over rivers; fields with walls, hedges or fences round every town. Rooms are furnished by what they are for: real floors (they were hidden under the building's plinth), rooms by wealth, altars with the god's own shrine and pews, tables laid, pots by the hearth, abandoned houses broken and cobwebbed, poor and rich beds, tables, chairs and chests. High pushed much further (more land, deeper grass, stones and leaves underfoot, finer ground); Low and Medium as cheap as before. Fixes: the traveller at the fire answers, and hamlets on the land are small towns you walk into. See `JOURNAL.md` |

## C8.7: fields round the towns

**What it is** (`view/fields.js`). Round every town in sight lie five to nine fields, squared to the town's streets,
on level open ground away from water, woods, roads and other places: ploughed in rows of a crop of the climate (wheat,
barley, cabbages, flax in flower and fallow in temperate lands; hay in the wet; barley and turnips in the cold;
millet and watered beans in the heat; grazing on the steppe), each bounded by what its people build with: a drystone
wall in the cold, wet and ashen lands, a hedge in temperate ones, a low mud-brick wall in the heat, a post-and-rail
fence on the steppe, with a gap for the gate on the side toward the town. Trees, rocks and grass keep off them. View
only: the rules know nothing of them and they never block the way. A town now sits in worked land, so it reads as a
place people live from, and it answers "field boundaries" in the brief's list of made things.

**Cost.** One mesh for the fields' ground and one instanced mesh per kind of boundary (four draw calls at most); 4 m
cells and plain hedges below High, 2 m cells and rounder hedges on High; only towns within about 560 m (900 m on High).
Not on the hidden Fallback.

**Switch.** `fields` (Settings, the look). Picture: `docs/look/after/fields.jpg`.

## C8.6: High pushed further, and the cheaper levels kept as they were

**What changed on High** (`quality.js`): more land drawn (30 tiles round the region, was 26), trees whole out to
720 m (560), a deeper and denser ring of grass and flowers (74 m and 42,000 tufts; 56 m and 20,000), and **stones and
fallen leaves underfoot** (`pebbles`, grass.js: up to 9,000 small stones, lit as balls, and leaves under trees, most
where little grass grows). High alone reads the ground's macro per pixel, adds a second, turned reading of the grain,
a finer one close to, and the meadow's flowers; and has finer roads (a point every 1.2 m, close-set kerbs) and fields.

**For every level:**
- **Grass blades are green from behind** (kit.js `frontLit`): three's two-sided Lambert material lit a blade's back as
  if it faced the ground, so half of every tuft was black: the dark spikes all over the fields in the pictures.
- **Rooms a little lighter** (run.js): the sky's light through the windows and the lamp are stronger indoors, so what
  is in a room reads.

**Keeping Low and Medium as they were.** Measured as the work went (the probe below), the new ground, roads and fields
first cost Low and Medium about 45% more frame time on this renderer. Brought back: on Low and Medium the ground's
macro noise is given to each point of the land (`macroAt`) rather than read per pixel, and there is no finer reading
or flowers, so the ground is two texture reads a pixel as before; roads are laid coarser with longer kerb stones, and
their edges and the fields only near the player's region; hedges are plainer; the hidden Fallback keeps the old grey
road tiles and has no fields. The macro's tile is 168 m (a region is six) and the grain's 4.8 m (210 to a region), so
neither jumps when the land is rebuilt across a border.

**Numbers** (`python3 tools/bench.py fallback low medium high rooms`, software renderer at 412 x 915, seeds 11 / 222 /
3333, about 8% noise; before is v0.18 measured the same day):

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| before, Fallback | 80 | 75 | 110,521 | 63.7 |
| after, Fallback | 74 | 70 | 109,635 | 66.8 |
| before, Low | 307 | 124 | 583,226 | 361.3 |
| after, Low | 447 | 124 | 594,852 | 367.6 |
| before, Medium | 320 | 145 | 595,388 | 359.5 |
| after, Medium | 418 | 141 | 606,908 | 378.9 |
| before, High | 343 | 154 | 767,856 | 464.7 |
| after, High | 539 | 161 | 1,089,715 | 893.7 |

Low and Medium draw within the noise of before (+2% and +5%), with the same draw calls. Their land takes about 100 ms
more to build (the ground's eight kinds and macro per point, the roads and fields), but it is built in slices over
frames while the old land stands, so it is not a pause. High spends about twice the frame of before on this
renderer, which is where Andrew asked for it to go; on the Pixel the software renderer's cost per texture read and per
pixel is far higher than a phone GPU's, so expect much less. **A full room** (seed 11's elder's hall, 68 things, and a
house, 97 things): 108 / 113 ms on Low (was 113 / 113), 110 / 116 on Medium (121 / 118), 145 / 148 on High (153 /
152): more things, a little cheaper, since the room's floor is no longer hidden under the building's plinth.

**Switches.** None of its own: the quality levels, and `grass`, `grounds`, `roads`, `fields` (Settings).

## C8.5: rooms furnished by what they are for

**What it was.** Commission 7's rooms had the right kinds of things, but placed at random along the walls and over
the floor, in big bare rooms; and every room's floor was the building's own solid stone plinth, grey slabs drawn half
a metre above the real floor, with the furniture standing sunk into it (`docs/look/before/dwelling-*.jpg`).

**What changed.**
- **The floor** (view): a building you walk into stands on a plinth round its foot only, so inside you see the room's
  own floor: boards in a house, earth in a poor one, stone in a temple or a hall, tiles in the heat; boards narrower.
- **Rooms by wealth and kind** (`rules/rooms.js`, `content/rooms.js`): a poor dwelling a living room with the hearth,
  a sleeping room, a store and a workroom; a middling one a kitchen of its own as well; a rich one a dining room and a
  study besides. A temple has a **nave** and a **vestry**, a mapmaker's house its **stacks**. Rooms are about 5 m a side
  now (four tiles, was five), so a house has more of them, each fuller. A fire only where people sit, cook or sleep.
- **Placed by function**: an altar against the far wall from the door; pews (or a library's bookcases) in rows with an
  aisle up the middle from the door; nothing in front of a doorway; a table where there is room round it, with a chair
  on every side there is room for, facing it, and a place laid before each in a living room, kitchen, dining room, hall
  or taproom (a plate, and a cup where they have them). **What goes with each piece**: pots and a kettle on the floor
  before the hearth with firewood beside it and a stool facing it; a nightstand or a chest beside a bed; a stool at the
  workbench; an anvil before the forge with a bucket; the god's shrine and candlesticks on the altar; scales and a
  ledger on the counter; a jug on the washstand.
- **Small things where they belong** (`near`): pots by the hearth, plates on the table, tools on the bench, books in the
  bookcase, candles on the nightstand and the altar; buckets, brooms and baskets on the floor against a wall.
- **Abandoned houses**: some furniture gone, the rest broken (a bed fallen in, a table on a short leg, chairs on their
  side, a chest's lid flung back, a cupboard's door hanging, pews collapsed), cobwebs, fallen plaster and boards,
  shards; one thing in two such houses has come through whole.
- **The god's place**: the shrine on a temple's altar is the world's god's own, by its domain (a bowl of still water, a
  cairn, a lidless eye, an ever-burning brazier, a staff and sandals, a broken shield, a sheaf, an open eye), in its
  colour; holy symbols in its temple are named for it ("holy symbol of Tethael").
- **More things, with variants** (`view/furniture.js`): new furniture (nightstand, sideboard, pew, washstand, cradle,
  tall candlestand, vestments) and small things (candlestick in tin, brass or silver; ladle, ledger, scales, censer,
  offerings); a poor, a middling and a rich bed (straw pallet, wooden bed, four-poster with curtains), table (trestle,
  plank, turned legs with a linen runner), chair (stool-like, ladder-back, carved with arms and a cushion), chest (rope
  hasp, iron-bound, painted with a domed lid) and lamp (clay oil lamp, lamp, candelabrum); broken versions as above.

**Also.** A hamlet in an old save whose region's map was packed away could not become a town (C8.2: it read the packed
map); it reads it unpacked now.

**Switches.** `rooms` (Tinker; `NO=rooms`: commission 7's furnishing), and the look's `furniture` (Settings: the plain
models). Tests (pieces.test.js, `rooms`): in 16 worlds every temple has its altar, the shrine of the god on it and pews;
most tables have two seats or more; fewer than one small thing in twenty lies loose in the middle of a floor; rich
houses have a dining room or a study; every abandoned house is cobwebbed and old; NO=rooms furnishes as before.
Pictures: `docs/look/{before,after}/dwelling-1.jpg` to `dwelling-3.jpg`, `empty-house.jpg`, `temple.jpg`,
`shop.jpg`, `smithy.jpg`.

## C8.4: roads that look made, and bridges

**What it was.** A road was its whole 28 m tile painted grey: as wide as a field, blocky, a staircase wherever it ran
on a slant (the rules lay roads tile by tile), and hard to tell from bare ground (`docs/look/before/road.jpg`).

**What it is now** (`src/view/roads.js`). Each road is its own narrow ribbon laid on the land along a smoothed line
through its tiles (three passes of corner cutting turn the staircase into a road that runs on the slant and bends),
with a made surface, an edge, and a verge of trodden ground that fades into the land. Three kinds:
- **A street** within about 110 m of a town's block: rows of rounded setts with dark joints, lit on top, worn lighter
  down the middle, and a kerb of dressed stones along both sides (4.2 m).
- **An old road of the lost people**, in a world where they were road-builders: big slabs in staggered courses, turf
  in the joints, whole stretches half-buried under the grass (or sand, or snow: the ground's own colour), an edge that
  wanders where stones are missing, and edge blocks still standing in places, some tipped or sunk (4.8 m).
- **A track** where they were not (the plot's old ways): beaten earth with two dark wheel ruts, a strip of grass
  between them that thins where the wheels wander, a wide trodden verge, and now and then a leaning waymark post (3.2 m).
- **Bridges**: where a road crosses a stream or a river it rises on ramps to a deck a little above the water, with
  stone parapets for a street or an old road, and a rail on posts over a deck of planks for a track.

The ribbons are one mesh per kind; the kerbs, blocks, posts, parapets, rails and planks are instanced: at most nine
draw calls for every road in sight, and a few thousand triangles. Building them takes about 25 ms of the land's build
(one slice of it). Grass no longer grows on the made way (`roadNear`), but does on the rest of the old road tile.

**Switch.** `roads` (Settings, the look): off, the old grey tiles. Tests (pieces.test.js, `the ground`): a staircase
of road tiles becomes one smooth line close to its tiles, a straight road stops at a town's block, and two roads make
two lines. Pictures: `docs/look/{before,after}/road.jpg`, `road-2.jpg`, and after only `road-old.jpg`,
`road-old-2.jpg`, `road-town.jpg`, `bridge.jpg`.

## C8.3: ground with character

**What it was.** The ground had one texture of four grains (grass, grains, rock, snow) repeated every 5 m, mixed by
weights read from the colour, with a finer copy close to. In an open field the repeat showed plainly, and sand, earth,
mud, gravel and salt were all "grains": told apart only by their colour. Salt flats and snow were blown out to white in
the sun.

**What it is now** (`src/view/grounds.js`).
- **Eight kinds** in two textures: grass (clumps of blades, lit tips, shaded roots), sand (long bent wind ripples with a
  lit crest and a shaded lee), rock (broad plates of their own tone split by dark cracks), snow (drifts and glitter),
  earth (clods lit on top, cracks between), gravel (round pebbles packed close, each lit above and shaded below), mud
  (dark pools with light rims, streaks), crust (a salt or ash pan's big pale polygons with raised dark cracks). Each
  pattern has its own scale and shape, exaggerated, and each kind its own tint over the biome's colour (sand warm, rock
  cool, mud dark, earth russet).
- **Which kind** comes from the colour (so generated biomes work), the slope (cliffs are rock), and the rules: a bog is
  mud, a salt pan or ash field crust, a frozen lake snow, scree gravel, a wood's floor earth and leaf, a stream's banks
  mud (`kindsOf`, `specialKind`).
- **No tiling**: a macro texture of four noises over a 190 m tile slides where the grain is read by up to 1.7 m, so the
  repeat never lines up; on High a second reading, turned 37 degrees and at 1.6 times the scale, is blended in by the
  noise as well. The land's own colour also wanders more (warmer and cooler, lighter and darker, over a few hundred m).
- **Patches a painter would lay in**: lusher and drier grass in drifts of 20 to 40 m, sharp-edged bare earth through
  the grass, and close to, in a meadow's low patches, a few round dots of flowers (white, yellow, violet).
- **Edges**: where two kinds meet, the weights are nudged by noise and cubed, so the stronger kind wins with a crisp,
  wobbling edge; a thin darker line runs along it.
- **Chalky, not white**: pale ground's lightness is eased above one half, so salt shows its polygons and snow its
  drifts in full sun (ART.md: whites stay chalky).

**Cost.** Five texture reads a pixel of ground on Low and Medium (two before), seven on High; the vertex data grows by
four numbers a point. Measured with the rest at the end.

**Switch.** `grounds` (Settings, the look): off, the ground of commission 7. Tests (pieces.test.js, `the ground`): the
colour and context of a point give the right kind (green grass, pale warm sand, pale salt where hot and snow where
cold, brown earth, a cliff rock, a bog mud), the weights sum to one, and the hand-made biomes' special grounds read as
crust, mud and snow. Pictures: `docs/look/{before,after}/field-near.jpg`, `field-far.jpg`, `field-knolls.jpg`,
`field-moor.jpg`, `salt-day.jpg`, `taiga-day.jpg`.

## C8.2: hamlets are real places (steads)

**What it was.** A hamlet on the land was four little houses you could not enter round a well, and a menu (a bed by
the fire, a bundle of wood, a few potions, a rumour): a town in name only.

**What it is now.** Every hamlet is a small town of its own, of the size the town life piece already knew as a
hamlet: lanes and a little square, an elder with news and errands, an inn with a bed, a shop, one more service (a
healer, a priest, a mapmaker...), a few dwellings, every building one you walk into with rooms and things like any
town's, and its own culture, people and tune (the hamlet's musette). It stands on its 5 x 5 block of the land like any
town, is told as a hamlet the first time you walk in ("Coldcroft, a hamlet. Smoke from three chimneys, a dog, a well
with a bucket on a chain. Every door is open to a traveller."), and keeps the hamlet's name.

**How.** `rules/steads.js`, imported last. The hamlet is still rolled where it always was (with its region), so no
world changes as it is made; once the world exists (`worldBorn`, last of all), every hamlet becomes a town through
`townAt` (split out of `addTown` in moretowns.js, so the two make towns the same way) at the size asked for
(`want`, read by town life's `rollLife`). A region built later has its hamlet made a town as it is built. Where the
hamlet's own tile has no room for a block (a spring beside it, water), the nearest place within five tiles that has
room is used; a hamlet in a region that already has a town, or with no room near, is gone (its region's town stands in
for it). Things left on the block go to the tile below its gate, as when towns first got blocks. **Old saves**: their
hamlets become towns as they load (`AFTER_LOAD`), except one the traveller is standing among, which waits until they
have walked off. No change to the shape of the state (a town record has three optional fields, `hamlet`, `talk`,
`told`), so no migration.

Some 3 to 5 hamlets a world. The largest save with every region visited goes from 153 to 180 KB (a town's streets are
kept like any town's).

**Also.** A bed at an inn now gives drink through the night: a traveller with nine measures of water died of thirst in
an inn's bed in a hot land while the tests walked through more towns than before.

**Switch.** `steads` (at creation, and in play: no more hamlets become towns). Tests (pieces.test.js, `steads`): in 16
worlds every hamlet is a town of size hamlet with a site on the land, a hall, an inn, a shop and a dwelling to walk into
and plenty of rooms; none is left a menu; an old save's hamlets become towns; NO=steads keeps them hamlets. The
more-towns test now walks into each of them too. Picture: `docs/look/after/hamlet.jpg`.

**Verdict.** The fix the brief asked for, and more places worth finding.

## C8.1: the traveller at the fire answers

**What it was.** At a wayfarer's fire, "Sit and listen" (and any choice after which the wayfarer moves on: a measure of
water that was the last, the map, sharing water with the lost traveller) did its work in the rules, but the window
asked the rules again what the wayfarer offered, got nothing (they had gone on), and returned without changing: the
same window, the same "Yes", and the answer hidden in the log behind it. It looked like nothing happened.

**What changed.** A choice in any of these windows (a wayfarer, a hamlet, a town's healer, priest, trainer, smith,
mapmaker or stable, the sky's people) now shows what it brought at the top of the window, in italics: the pilgrim's
news, the price paid, "You cannot afford that". When the person has gone on, the window stays on what they said, with
a "Go on" button. The browser test now sits down at a wayfarer's fire, takes the first choice and checks the answer is
in the window.

**Switch.** None (a fix).

# Commission 7

**On merging (v0.18):** Andrew kept everything except the ink lines over everything in other worlds (C6.5, switch
`ink`), which he felt did not work. They were taken out on the merge: the ink pass in `post.js`, the look's `line`, the
inked rims of the sun and moon, the flat land, and the wisps that kept grass out of the ink. Other worlds keep their own
palettes, two bands, the wash and the paper grain, and their clouds again. Outlines keep the look's `ink` colour as their tint.

The brief (COMMISSION.md): visual fixes Andrew found on his Pixel 9 (townspeople's outlines, far shimmer, black boxes
far off), more music (a harpsichord and Baroque pieces, a tune for each kind of place and event), and the main work:
buildings you can walk into, full of ordinary things you can pick up, with theft in houses and secret value in
abandoned places. Pieces with switches, as before.

**Measuring.** As commission 6: `python3 tools/bench.py fallback low medium high` and `python3 tools/look.py`, with
`CHROME=/opt/pw-browsers/chromium` (the full `node tools/check.js` needs it too for the browser test in a cloud session).

## Summary

Seven entries, newest first below, in four commits (C7.4 to C7.6 went in together: they were built and checked as one,
each with its own switch). Every check passes, the full one with the browser test, which now walks into a house through
its door, takes something (and, seen, is made to put it back first), and walks out. No save migration: the new state
(`s.taken`, areas of kind `house`, `s.stats.caught`) is optional, and old saves load as they were.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C7.1 | Outlines only outside the figure (stencil), thin; caves fade into the air far off; bands and far outlines that do not crawl | `outlines` | a needed fix |
| C7.2 | A harpsichord, Baroque dances and a tune of its own for every kind of place; pieces for a discovery, a win and a death | `sound` | pearl |
| C7.3 | Ninety kinds of ordinary things in levels and round ruins and caves, made from the seed, to pick up, carry, eat, light or sell | `things` | groundwork, and a pleasure to poke about in |
| C7.4 | Every town building is a place you walk into, with rooms that suit it, drawn where it stands | `interiors` | pearl |
| C7.5 | Taking in someone's house is seen and undone; a window says who saw you | `theft` | small, replaceable |
| C7.6 | Some old things are secretly valuable, until a merchant appraises them | `secrets` | small pearl |
| C7.7 | Inside a building only the town of the land is drawn; measurements | (none) | pearl for the phone |

**Numbers, before and after** (`python3 tools/bench.py fallback low medium high rooms`, software renderer at 412 x 915,
seeds 11 / 222 / 3333; slow in absolute terms, comparable across rows, about 8% noise). Before is the end of
commission 6.

| | build ms | draw calls | triangles | frame ms | page |
| --- | --- | --- | --- | --- | --- |
| before, Fallback | 82 | 73 | 106,484 | 75.4 | 818 KB |
| after, Fallback | 74 | 75 | 110,521 | 72.9 | 935 KB |
| before, Low | 362 | 124 | 578,686 | 401.7 | |
| after, Low | 389 | 124 | 583,226 | 403.9 | |
| before, Medium | 381 | 146 | 590,024 | 405.6 | |
| after, Medium | 362 | 145 | 595,389 | 401.0 | |
| before, High | 389 | 154 | 762,489 | 513.3 | |
| after, High | 435 | 153 | 767,854 | 525.0 | |

Outdoors nothing changed but a few thousand triangles of old things round the ruins. **A full room** (seed 11's
elder's hall, 54 things, and a house of four rooms, 86 things):

| | the room's draw calls | the room's triangles | the whole frame inside: calls, triangles, ms |
| --- | --- | --- | --- |
| Fallback | 7 | 4,502 / 9,312 | 67 / 58 calls; 135k / 145k; 112 / 119 ms (before C7.7) |
| Low | 7 | 4,502 / 9,312 | 120 / 95 calls; 698k / 705k; 555 / 538 ms (before C7.7) |
| Medium | 8 to 9 | 6,766 / 14,232 | 144 / 104 calls; 709k / 722k; 526 / 552 ms (before C7.7) |
| Medium, after C7.7 | 9 | 7,114 / 14,796 | **65 / 68 calls; 29k / 47k; 183 / 199 ms** |
| High | 8 | 6,766 / 14,232 | 148 / 106 calls; 976k / 978k; 735 / 733 ms (before C7.7) |

A room is cheap (walls, floor, ceiling, woodwork, window glow, furniture, small things, two outlines); what cost was the
land behind its walls, which C7.7 stops drawing indoors: inside a building is now the cheapest place in the game.

**Saves and memory** (Node, a world's every place visited by god mode, three worlds): a new world's save is the same
(77 / 57 / 56 KB); after every place, 157 → 159, 108 → 109 and 124 → 126 KB (the god-mode jumps into a house each leave
an area a few hundred bytes, which C7.4's `forgetHouses` now removes); thirty things taken add 0.3 to 0.9 KB (about 30
bytes each). Making every thing of a whole world at once (3,500 to 5,000 things in every level and round every ruin,
and 41 to 57 buildings' rooms) costs some 2 to 8 MB of memory more than before; in play only the places near you are
made, and the caches keep at most 64 places' things and 32 houses.

The bot: 30 / 150 (20%), 19 / 150 (13%) and 22 / 150 (15%) over three seed sets, every piece on (floor: 8%).

**My three best.**
1. **The town's buildings opened (C7.4)**: no loading, no jump, the same trick as the town's gate. The room is made
   from the seed, drawn where the building stands within its walls, and forgotten when you leave; the house's trade,
   wealth, climate and year decide its rooms and things, so a hamlet's cottage and a city merchant's house really are
   different places, and none of it is stored.
2. **Tunes with identity (C7.2)**: a theme per place, varied each time round, so the city's minuet is the city's, and
   the Baroque's own devices (sequence, walking bass, a lament over a chromatic bass) make it sound composed, for a few
   oscillators.
3. **Outlines in the stencil (C7.1)**: one line of state per material fixed the masks on faces for good, for nothing.

**What I would do next.**
1. People inside: the smith at the forge, the innkeeper at the counter, a family at the table (the actors exist; they
   need a place to stand and a reason).
2. A real crime system in place of C7.5: unseen at night or with the household asleep, a fine or a night in the cells,
   a bad name in the town that raises its prices.
3. Rooms in the steppe's tents and the hamlets on the land; upper floors and cellars.
4. More things for the strange places (the moon's, other worlds'), and the lost people's wares drawn in their own
   style (their marks and shapes), not only their colour.
5. On the Pixel: walk into a few houses with the meter on; if the room's things cost, `FOLD` in view/things.js is the
   lever.

**CHANGELOG row for the merge into `main`** (ready to paste, with the version that merge gets):

| v0.18 | Commission 7: rooms full of things. Every building in a town is a place you walk into through its open door, with rooms that suit it (a house's living room, bedroom, kitchen and workroom; the inn's taproom; the elder's hall; the temple's chapel; the smithy), furnished by the town's trade, size, climate and the year. Ninety kinds of ordinary things in rooms, levels, ruins and caves, made from the seed and never stored, to pick up and carry, eat, light or sell; taking in someone's house is seen; some old things are secretly valuable until appraised. Music: a harpsichord, Baroque dances and a tune of its own for every kind of place, and pieces for a discovery, a win and a death. Fixes: thin outlines only round the outside of people (no masks on faces), caves that fade into the distance, less shimmer far off. See `JOURNAL.md` |

## C7.7: indoors, only the town; measurements

**What it is.** Inside a building the land behind its walls was still drawn: 700,000 triangles to look at a wall. Now,
while the traveller is in a house, only the town of the whole land is drawn (`indoorView` in scene.js, each frame, a
flag on the land's parts); through the open door you see the street and the houses across it, and haze beyond. The frame
inside a house went from 526 to 183 ms on Medium on this renderer, 144 to 65 draw calls. Also: `tools/bench.py rooms`
measures a full room on each quality; `tools/nofog.py` lists dark things that skip the fog; `tools/look.py` has the new
pictures (`person-*`, `things-*`, `house-*`).

**About the browser test.** It now takes eight minutes here, so `tools/check.js` gives that step twenty (it was cut off
at ten once); and its walk over a border starts 5 m from the edge instead of 14, since on this software renderer the
walk manages about a metre a second (frames are capped at 0.05 s of walking each), so 15 seconds was borderline. It
failed that way twice in this commission, both times with no error but the timeout; neither is a fault in the game.

## C7.6: secret value

**What it is.** A few old things are not what they seem. In ruins, caves, dungeons and empty houses, about one old
thing in twenty-five that could be one (rings, cups, bowls, plates, statuettes, lockets, vases, urns, books, scrolls,
maps, dolls, combs, holy symbols, skulls, paintings, lutes, flutes, mirrors, bones) is a secret: a dull ring that is
**old gold** (60), a cracked bowl **of rare Tokhirut make** (40), a mouldering book that is a **lost book of the
Tokhirut** (50), a rag doll **with a gem hidden in it** (45), **a saint's bones** (35), a painting **by a master's
hand** (55). It is picked up as its plain self, and a merchant who has not looked at it pays as for anything unknown
(3 coin). **Appraised** in a town (the shop's "appraise", 4 coin), it takes its true name and worth. Studying it by the
fire or a wizard's spell learns nothing (there is nothing to study in a bowl); the merchant's eye does. The lost
people's name comes from the world's own (`s.civ`), so their wares and their secrets are theirs.

Which things are secrets is rolled with the rest of a place's things (`THING_FINISH`), from the seed; the roll is
always drawn, so turning the piece off leaves every place exactly as it was. Some 25 to 30 secrets a world.

**Switch.** `secrets`.

## C7.5: theft

**What it is.** In someone's house or shop, and in the places people live (a cloud city, a merfolk hall, a floating
town), every thing belongs to someone. Taking one: you are always seen, a window says who saw you ("Tamsin, the smith,
sees you lift the iron hammer. 'That is not yours.' You put it back where it was."), the thing stays, and the journal
counts the times. The owner is named where the town knows them (the elder, the merchant, the person at a service's
door) and otherwise is the woman or the man of the house, a child, an old man by the hearth. Where nobody lives
(ruins, caves, dungeons, the wild, an empty house) things are anyone's.

**Choices.** Kept deliberately small, as the brief asks: one check on taking (`TAKE_CHECKS` in things.js) and one
event (`'caught'`) the view shows as a window. A real crime system (being unseen at night, a fine, a bad name in the
town, the watch) can replace this module without touching anything else.

**Switch.** `theft` (off: take anything anywhere).

## C7.4: buildings you can walk into

**What it is.** Every building in a town is a place you walk into, with no menu and no jump.
- **The door** (rules/houses.js): each block of wall in a town's grid is a building (as the view has always drawn
  them); one beside the elder's, inn's, shop's or a service's door is theirs, the rest are houses, and each has its
  door on the side facing a main street. The building's wall there is open: a doorway with its door standing open
  against the wall, a step, a lintel (buildings.js). Walk into it and you are inside (`MOVES` in hooks.js, run at the
  start of `move()`); walk back out of it and you are in the street before it.
- **Inside**: the building's own small map (an area of kind `house`), three tiles to a town tile (about 1.3 m), over a
  window of the town round the building. Its outer ring is the room's edge, where furniture stands against the walls;
  inner walls with doorways part it into rooms of five to eight tiles a side, both ways for a big building, as many as
  its kind has: a house a living room, a bedroom, a kitchen and a store or workroom; the inn a taproom, kitchen and
  bedrooms; the elder's hall a hall and a study; the temple a chapel; the healer a sickroom; the smith a smithy; the
  mapmaker a study; the stable a stable and store. What stands in a room's middle (a table, a counter, an anvil) is in
  the way, so long as every corner can still be reached.
- **What it holds** follows from the building, the town's trade (looms in the weavers' town, drying racks among the
  herbalists, anvils among the smiths, nets and floats and dried fish in a town by the water), its size and so its
  wealth (a hamlet's cot and rush mat and wooden cups; a city's curtained bed, fine carpet, tapestry, painting and
  silver), its climate (a stove and firewood in the cold, water jars in the heat), the year (no food in a lean year,
  firewood in a hard winter, candles in the long dark), and in the unfallen town the lost people's own wares under
  their mark. About one house in fourteen stands empty, its things old, dusty and free to take.
- **Seamless**: the view (rooms.js) draws the room where the building stands, within its outer walls, with the town
  round it: a floor of boards (earth in a poor house, stone in a hall or a temple), walls of plaster, logs, stone or
  adobe by climate, a beamed ceiling, windows bright by day and glowing at night, door frames. Walking through the door
  only moves the frame's origin (as the town's gate does); nothing is rebuilt. The rooms of the buildings whose doors
  are near you are drawn too, so you see in through an open door before you step through it. Inside, the light is the
  sky's through the windows and a warm lamp, and the score plays the room's own tune (a march in the hall, a chorale in
  the temple, a gigue at the inn, a minuet in a rich house, a drifting air in an empty one).
- **Memory and saves**: nothing of a house is stored. Its layout and things are made from the seed when wanted; the
  house's area is forgotten when you walk out, unless you put something down there. A save made inside a house loads
  inside it. Measured below (C7.7).

**Not done.** Tents (a steppe town) stay closed: a round tent and a square room do not fit; hamlets on the land have
no interiors yet. Upper floors are not walked (a house's upper storey is roof space as before).

**Switch.** `interiors` (off: solid buildings, as before). God mode lists the story town's hall, inn and a house
("Houses"). Tests (pieces.test.js, `interiors`): in 25 worlds' towns every building has a door into a street and rooms
with things, every floor tile can be reached from the door, a house is the same twice, walking in and out puts you
where you should be, a save inside a house loads, a house left is forgotten, and the switch closes the doors. The
browser test walks in through a door, takes something (and, seen, is made to put it back), and walks out.
Pictures: `docs/look/after/house-hall.jpg`, `house-home.jpg`, `house-inn.jpg`, `house-door.jpg`.

## C7.3: things in levels, ruins and caves, and picking them up

**What it is.** The first half of the commission's main work: ordinary things, made in code and in the style, put
where they belong, that you can pick up.
- **Ninety kinds** (`content/things.js`): furniture (beds, tables, benches, chests, shelves, hearths, barrels, crates,
  rugs, tapestries, looms, spinning wheels, anvils, forges, altars, lecterns, coffins, ore carts...), the kitchen
  (cups, plates, bowls, jugs, pots, pans, kettles, spoons, knives, bread, cheese, apples, dried fish, herbs), light
  (candles, oil lamps), tools (brooms, buckets, hammers, tongs, saws, scythes, picks, shovels, horseshoes, chains,
  nets and floats, spindles and yarn), and keepsakes (books, scrolls, maps, paintings, vases, dolls, wooden horses,
  flutes, lutes, drums, statuettes, holy symbols, lockets, rings, combs, mirrors, dice, urns, bones, skulls, shells,
  coral, old helmets and shields). Many come in three grades by wealth (a wooden, pewter or silver cup), old ones have
  a word of their own (cracked, rusted, mouldering, moth-eaten), and the lost people's wares carry their name and a
  touch of their colour.
- **Where they are**: every level has its theme's things (a crypt's coffins, urns, bones and candles; a mine's carts,
  picks and lamps; a wreck's barrels, bottles and maps; a merfolk hall's shells and coral; a cloud city's vases and
  flutes; a sky castle's racks, shields and silver cups), furniture against the walls and small things on it or on
  the floor; round every ruin and cave a few old things lie a stone's throw off. All of it **from the seed**:
  `thingsIn` makes a place's things the same every time, and only `s.taken` (ids per place) is saved. A world's 70 or
  so levels and regions hold some thousands of things; a save holds a few bytes for each one taken.
- **Picking up**: standing by things, up to three buttons offer the nearest ("Take the cracked Tokhirut bowl", with
  its weight); taking makes an item of the same name and weight, so the carry limit applies (too heavy: refused).
  Most are worth a coin or two, bones and skulls nothing; food can be eaten (bread, cheese, apples, dried fish,
  mushrooms), herbs make a poultice, a candle or an oil lamp lights the dark for an hour or three, a jug of water is
  drunk. Put down, a thing lies where it was dropped, drawn as itself (not a crate). There is nothing to study in a
  cup: studying and the wizard's identifying pass things by.
- **Drawing** (`view/things.js`): sixty-odd models from the kit, a few strong shapes each, banded like everything
  else; a place's things are merged into two meshes (furniture, outlined on Medium and up; small things, which fold
  away to nothing past 28 to 40 m in the vertex shader, so far cups neither cost nor crawl). Kept per place and what is
  left, so walking rebuilds nothing.

Hooks for the next pieces: `THING_MAKERS` (houses), `TAKE_CHECKS` (theft), `THING_FINISH` (secret value),
`ITEM_NAMES` / `ITEM_VALUES`. Tests (pieces.test.js, `things`): every name in the content is a thing, furniture has a
size and the rest can be carried, things are the same twice and never stored, ids are unique, nothing stands in a wall,
taking makes the right item and weight, a taken thing stays gone after loading, a thing put down is kept, the carry
limit holds, and the switch makes none. Pictures: `docs/look/after/things-level.jpg`, `things-ruin.jpg`.

**Switch.** `things` (Tinker; `NO=things`), and `thingsDrawn` (Settings) to compare the drawing.

## C7.2: a harpsichord, Baroque dances, and a tune for every place

**What it is.** The score is composed now, not wandered. `src/view/score.js` writes it a bar at a time from
`content/music.js`:
- **A theme per place**, rolled from the place's key (`town:city`, `land:cold:night:taiga`, `deep:crypt`,
  `sea:merhall`, `elsewhere:<world>`...): a motif and its answer (two bars of rhythm and melodic shape), a third shape,
  and two chord progressions. The tune states the motif over the A part's chords, carries it through them in sequence,
  and closes with a trilled cadence; then the B part (to the fifth, the relative, or round the circle of fifths); then A
  again. **Each time round it varies**: passing notes, an octave up, the shape turned over, trills and turns on long
  notes, rests. So the city's minuet is recognisably the city's, every visit, and does not wear thin.
- **Baroque dances**: minuet, sarabande, gigue (in threes), gavotte, bourrée, musette (over a drone), air, chorale,
  march, with a bass of a note a beat, a walking line to the next chord, long notes or a drone, and an inner voice in
  thirds and sixths under the tune (simple counterpoint). The land keeps slow airs (`drift`) over the old washes and
  drone, but now each biome by day and by night has its own air in its climate's mode (hot lands in a hijaz mode,
  cold days lydian, ashen phrygian...).
- **Voices** (sound.js): a **harpsichord** (one oscillator with the spectrum of a string plucked near its end, a filter
  that closes as it dies, the damper falling when the note ends: cheap), a lute (the old pluck), an organ for temples,
  chorales and crypts, a wooden pipe for wet lands and steppes, the old bells and pads.
- **Who plays what**: hamlets a musette on the lute, villages a bourrée, towns a gavotte and cities a minuet on the
  harpsichord; the unfallen town a sarabande in the dorian mode, a pilgrims' town a chorale on the organ; a cloud city
  a lydian minuet, a sky castle a sarabande, a merfolk hall a sarabande, a floating town a gigue; crypts an organ
  sarabande, mines a lute air, the locked place a harpsichord sarabande in the minor; fights in a driving four with
  drums, and a lair's beast or a named foe on a harpsichord in the harmonic minor. Halls, temples, libraries, inns,
  shops, smithies, rich and poor homes and abandoned buildings have entries ready for the interiors piece.
- **Events**: a discovery (a trait of the lost people learned, a plot's step done) gets a rising trilled figure; a
  win a run up the scale and a full close; a death a lament over the falling chromatic bass (the Baroque's own sign of
  mourning). The score bows out under them for a moment.

The Almanac lists every dance and place (`The score`). Tests (pieces.test.js, `the score`): every place's dance, mode
and voice exist, every rhythm fills its bar, themes are stable and distinct, every tune plays 64 bars of good notes and
varies, and the city has its minuet. In the browser the music's level is what it was (peak about 0.05).

**Cost.** A note is one to three oscillators living a second or so; a minuet with its bass and inner voice is about
eight notes a second. Scheduled a bar ahead, ten times a second, as before.

**Switch.** `sound` (Settings), as before; the music volume.

**Verdict.** Pearl, I think: the town now sounds like a town in an old storybook. Andrew: listen in a city and a
hamlet, and at night on the land.

## C7.1: outlines that stay outside the figure, far things that fade and do not crawl

**What it was.** Andrew's screenshot (`docs/bugs/c7-townsperson-outlines.jpg`) showed a townsperson with fat dark
lines, a dark shell round the head and a hexagonal mask round the eyes and nose. Reproduced in `docs/look/before/
person-close.jpg`: C6.4's inverted hull is drawn for every part of a merged model, so the hull of a small part sunk
into a bigger one (an eye, the nose, the buckle) pokes out of the face as a dark ring of its own. And the line was
1 + 1.1 x the look's strength wide, about two CSS pixels: five of a Pixel 9's.

**What changed.**
- **Outlines only outside the silhouette** (outline.js): everything outlined marks the stencil where it is drawn, and
  the outline is drawn after it only where the stencil is clear. So a line follows the outside of a figure (or a house,
  a tree) and can never fall on a face, an arm across the body, or a part sunk into another. The finish's picture and
  the ink's depth keep a stencil now (post.js). No extra draw calls.
- **Thinner**: about one CSS pixel (0.55 + 0.5 x the look's strength), two or three of a phone's.
- Eyes and noses have a few more faces, so they read as round, not hexagonal.
- **No black boxes far off**: cave mouths were drawn unlit *and without fog*, so every cave in sight stayed pitch black
  at any distance while the land round it faded. Unlit things now take fog unless they are lights (landmarks.js,
  scene.js `glow`). `tools/nofog.py` lists every dark opaque material that skips the fog in four worlds' places: 600 to
  900 before (all cave mouths), none after.
- **Less crawl far off**: the toon bands soften from 60 m and are smooth light past 200 m (toon.js), since a band's
  edge finer than a pixel on a far tree crawls as you turn; outlines on buildings and ruins are gone by 70 m (was
  90) and on landmarks by 80 m (was 120). Textures already had mipmaps.
- The stray diagonal line at the left of Andrew's picture: I could not reproduce it; it looks like one more poke of a
  hull past the near plane, which the stencil also stops where it would cross the figure.

Pictures: `docs/look/{before,after}/person-close.jpg`, `person-near.jpg`.

**Switch.** `outlines` (Settings), as before.

**Verdict.** A needed fix; the stencil is the right tool and cost nothing.

# Commission 6

The brief (COMMISSION.md): an art direction. Painted atmosphere as the base (Firewatch, Journey: palette, light and
fog do the work; distance is colour), the best touches of toon (soft bands, light tinted outlines on things), and a
clean-line comic look (Sable, Moebius) for other worlds; the look as data that can be rolled; today's High as the new
minimum, with new Medium and High above it and a hidden fallback.

**Measuring.** `python3 tools/bench.py fallback low medium high` (seeds 11 / 222 / 3333, software renderer at 412 x 915
and a device pixel ratio of 1, so the pixel ratio of a level does not show in it), and `python3 tools/look.py` for the
pictures in `docs/look/`. This machine is slower again than commission 5's: its High (now Low) measured 312 ms a frame
there and 396 ms here. Set `CHROME=/opt/pw-browsers/chromium` in a cloud session.

| before (v0.16) | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| old Low (now Fallback) | 97 | 77 | 106,492 | 111.8 |
| old High (now Low) | 369 | 117 | 571,366 | 395.9 |

The page was 774 KB.

## Summary

Nine entries, newest first below. Every check passes (the full one, with the browser test). The rules are untouched;
everything is in `src/view/`, `src/content/looks.js` (read only by the view) and the tools. No save changes. The page
went from 774 KB to 818 KB.

**The style as built.** Painted atmosphere at home: each place has a small palette rolled in layers (climate, this
world's turn of it, rare looks, the year, troubles, curses, rare countries, weather, dusk and night) that sets the sun,
the shade's fill, the sky, the fog and the colour grade; distance fades into the air in soft steps and on into rings of
far hills; shade is the colour of the air, never black. Toon touches: soft two- or three-band light on people,
creatures, buildings, ruins, rocks and trees, and thin outlines tinted from each thing's own colour. Through a door,
clean line: ink on everything, land included, two hard bands, pale washed palettes of their own on flat land, empty
skies, an inked sun, and music in a whole-tone scale. All of it in data and with switches; `ART.md` is the style guide.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C6.1 | Old High is the new Low; new Medium and High; a hidden Fallback that comes by itself; pictures in `docs/look/` | (settings) | groundwork |
| C6.2 | The look in data: palettes in layers from climate, world, rare looks, year, troubles, curses, rare countries, weather, hour | `look` | pearl |
| C6.3 | Soft toon bands on things; distance fading in steps | `toon`, `fogbands` | small pearl |
| C6.4 | Thin tinted outlines on people, creatures, buildings, ruins, landmarks, near trees; a fix to switching quality | `outlines` | pearl |
| C6.5 | Other worlds in clean line: ink on everything, pale palettes, empty skies; a paper grain; ART.md | `ink`, `paper` | pearl |
| C6.6 | Far hills in bands beyond the drawn land | `skyline` | small pearl |
| C6.7 | Stones without facets; flat land and an inked sun in other worlds | (`toon`, `ink`) | pearl (flat land) |
| C6.8 | At most 60 frames a second, 30 with Save battery, 10 behind a panel | (setting) | pearl for the phone |
| C6.9 | Music for other worlds and cursed lands; dusty reds; clouds in the air's colour; smoother border builds | (`sound`) | small pearl |

**Numbers, before and after** (`python3 tools/bench.py fallback low medium high`, software renderer at 412 x 915,
seeds 11 / 222 / 3333; slow in absolute terms, comparable across rows; about 8% noise). "Before" is v0.16's levels by
their new names, measured cleanly (C6.4 found the benchmark had been carrying settings from one level to the next):

| | build ms | draw calls | triangles | frame ms | page |
| --- | --- | --- | --- | --- | --- |
| before, old Low (now Fallback) | 78 | 73 | 106,484 | 74.8 | 774 KB |
| after, Fallback | 82 | 73 | 106,484 | 75.4 | 818 KB |
| before, old High (now Low) | 369 | 117 | 571,366 | 395.9 | |
| after, Low | 362 | 124 | 578,686 | 401.7 | |
| after, Medium | 381 | 146 | 590,024 | 405.6 | |
| after, High | 389 | 154 | 762,489 | 513.3 | |

Low, the new least, costs what old High did (the look is colour, a few instructions a pixel, and two extra draw calls
for the far hills). Medium adds the buildings' outlines and the paper for about 1%. High adds 30%: the near trees'
outlines (170,000 triangles, cheap on a phone's chip, dear on this renderer), finer shadows and more grass, and draws
at 2.5 pixels per point (which the benchmark at a pixel ratio of 1 does not show). Against all that, the frame cap
(C6.8) halves the work on a 120 Hz phone. Another world on Medium: 268 ms a frame here. **Andrew: on the Pixel, turn
the meter on and compare High and Medium in a forest and in a town; if High runs warm, `outline: 2` and `ratio: 2` in
quality.js's High are the levers, and "Save battery" in Settings halves the work again.**

**My three best.**
1. **The look as layered data (C6.2)**: a palette is a few colours and numbers per layer, each pulling the look its
   own way by its own amount, resolved in plain arithmetic that is tested in Node. It is why a drought, a curse, a
   storm at dusk and a rare violet world all come out coherent without anyone painting each case, and why a new
   mood is one entry in `looks.js`.
2. **Clean line through the door (C6.5, C6.7)**: ink from the bend of one-over-distance (no false lines on slanted
   ground), wisps that the ink does not see, flat land and a washed palette: one full-screen pass, and stepping
   through a door really is turning the page into another artist's book.
3. **Tinted outlines with joints (C6.4)**: the inverted hull reuses each model's own joints and sway, so people,
   creatures and trees keep their thin line as they walk and bend, in the dark of their own colour, for one draw
   call each.

**What I would do next.**
1. Measure on the Pixel (above), and tune High's levers from it.
2. Build a newly seen town or ruin a part at a time, so crossing into a country with one never holds a frame (C6.9).
3. Other worlds: hatching in the shade (a screen pattern in the ink pass), and stranger skies (two suns, banded
   skies) as more of the realm's palettes.
4. The look in levels: dungeons and sky places still use commission 5's fixed colours; give each kind of level a
   palette layer in `looks.js`.
5. A cursed country is coloured but not yet changed in shape: withered trees and a low sickly mist would carry it
   further.

**CHANGELOG row for the merge into `main`** (ready to paste, with the version that merge gets):

| v0.17 | Commission 6: an art direction. Painted atmosphere: every place has a palette rolled from its climate, the world, the year, troubles, curses, rare countries, the weather and the hour; distance fades in steps into bands of far hills; rare worlds in sepia or all reds. Toon touches: soft bands of light and thin tinted outlines on people, creatures, buildings and things. Other worlds in clean line: ink on everything, pale flat palettes of their own, empty skies, music of their own. Old High is the new Low, with new Medium and High above it and a hidden Fallback that comes by itself when frames stay slow; at most 60 frames a second, 30 with Save battery. ART.md is the style guide; pictures before and after in docs/look/. |

## C6.9: music for other worlds and cursed lands, rare looks seen, and smoother border builds

**What it is.**
- **Two moods of the score** (sound.js): through a door, *elsewhere*, on a whole-tone scale with no home key at all,
  slow and swelling, as the look turns to another artist's book; and on a cursed country, *blight*, a low phrygian
  drone with sparse bells.
- **Rare looks in the pictures**: a sepia world and an all-reds one (`rare-sepia`, `rare-reds`). All reds read as candy
  pink; it is now a dusty red (zenith #6e3c3a, saturation 0.95).
- **Clouds take the air's colour**: 30% of the horizon, so a sepia or red world's clouds are not pure white.
- **Fieldstones** are twenty-faced again, lit as the balls they stand for (`round` in the kit: each normal points out
  from the middle), a quarter of the work of C6.7's eighty faces for nearly the same look.
- **Border builds in finer slices**: the ground now pauses every two rows and the height field every four, since
  Medium draws the old High's finer ground; a slice is a few milliseconds again.
- `docs/look/README.md` lists the pictures.

**About the browser test.** A town or ruin seen for the first time is built in one step (it is cached after), and at
Medium (the old High) that can take 150 ms on this software renderer; before C6.4 the test unknowingly crossed on a
"lite" Medium. Measured old page on High against new on Medium, same worlds: building the places costs the same (20 to
47 ms both), so this is the level, not the look. The test's bound for one step is 250 ms now, and says why. **Next
thing worth doing for the phone**: build a newly seen town or ruin a part at a time.

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 82 | 73 | 106,484 | 75.4 |
| Low | 362 | 124 | 578,686 | 401.7 |
| Medium | 381 | 146 | 590,024 | 405.6 |
| High | 389 | 154 | 762,489 | 513.3 |

**Verdict.** Small pearl (the music through the door).

## C6.8: a cooler phone, and the browser test kept honest

**What it is.**
- **A frame cap** (run.js): a phone's screen may ask for 120 frames a second (the Pixel 9's does), and the game drew
  every one. Now it draws at most 60, or 30 with **"Save battery: 30 frames a second"** (Menu, Settings, a setting of
  the device), and 10 while a panel is open over the scene (the pack, the map, a town's shop: nothing moves behind
  them). The skipped frames cost nothing. For a long session this is the biggest saving of heat and battery there is:
  half the work at 60, three quarters at 30, with the look unchanged.
- The automatic step down ignores the slow frames behind a panel, and choosing a quality by hand no longer turns the
  watching back on when it was turned off (the tests turn it off).
- **Outlines are built faster**: the smoothing of normals for the outlines used a text key per point; it uses a number
  now. A town's build no longer holds a frame for 170 ms on the software renderer; a border crossed is built over 68
  frames at most 8 ms each.

**Fix to the browser test.** Since C6.4's fix to switching quality, the test's Medium is a real Medium (before, it had
kept Fallback's "lite" towns), so building the next region over several frames takes longer than the six seconds the
test waited on this software renderer; it waits up to thirty now. I should have run the full check (with the browser
test) before every commit since C6.1, not the quick one; from here on it is.

**Switch.** The setting "Save battery".

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 79 | 73 | 106,484 | 69.8 |
| Low | 343 | 124 | 590,406 | 392.8 |
| Medium | 367 | 146 | 613,465 | 404.6 |
| High | 412 | 154 | 785,930 | 518.5 |

(The benchmark measures a slow software renderer, never near the cap, so the cap does not show here.)

**Verdict.** Pearl for the phone: Andrew, with the meter on, High should read about 60 fps where it read up to 120.

## C6.7: stones without facets, flat land through the door, an inked sun

**What it is.**
- **Rocks** (from Low): the same twenty faces as before (there are thousands of them), but a little squashed and
  dented, with their normals smoothed, so their light falls in the toon's soft bands instead of cut facets. A first
  try with eighty faces each looked rounder but put 213,000 triangles on the land (16% on the frame here), so it was
  taken back.
- **Fieldstone ruins** (the "rough" style of building): their blocks are rounded stones softly banded, not a heap of
  dice.
- **Other worlds' land** is drawn in flat colour: the ground's painted grain is flattened 75% toward its plain colour
  while the ink is on (`setGroundFlat`, paint.js), so the clean line has clean colour to sit on.
- **An inked rim** round the sun and the moon in other worlds.

**Switches.** Part of `toon` (rocks, stones) and `ink` (flat land, rims).

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 84 | 73 | 106,484 | 74.7 |
| Low | 346 | 124 | 590,406 | 409.8 |
| Medium | 348 | 146 | 613,464 | 412.8 |
| High | 398 | 154 | 785,930 | 531.3 |

(12,000 triangles more than C6.6 is the rounded fieldstones of ruins in view.)

**Verdict.** Pearl for the flat land in other worlds (it is what made them look drawn rather than filtered); small for
the rest.

## C6.6: far hills in bands

**What it is** (`skyline.js`). Beyond the land that is drawn, two to four rings of ridges (Low 2, Medium 3, High 4) at
860 to 1,750 m stand against the sky, each a step further into the air, so hills stack in bands like a Firewatch vista.
The land drawn nearer has already faded into the air by its edge, so the rings are only a little darker and cooler
than the horizon (24%, 17%, 11%, 7% of the way to a tone of the shade and the zenith): they rise above the land's own
skyline and stand across open water as far coasts. Their ridge lines are a few sine waves from the region's seed,
sharper and taller where the land is mountainous. They follow the traveller like the sky, take their colour from the
look each frame (night darkens them with everything else), fade away in a storm or fog, and in other worlds the ink
draws their edges, which gives the Moebius horizon of pencil ridges. A few hundred triangles each.

Also: the browser pictures' sea is now a coast in the sea world, with a separate picture under the sea; and "before"
pictures were taken for every new view.

**Switch.** `skyline` ("Far hills in bands").

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 79 | 73 | 106,484 | 71.0 |
| Low | 383 | 124 | 578,686 | 401.3 |
| Medium | 389 | 146 | 590,024 | 401.7 |
| High | 395 | 154 | 762,489 | 506.3 |

**Verdict.** Small pearl: quiet by day, lovely across water and in other worlds.

## C6.5: other worlds in clean line, and paper

**What it is.** Through a door, the look itself changes, as if stepping into another artist's book (Sable, Moebius).
- **Ink lines on everything**, land included (`post.js`): the scene is drawn into a picture that keeps its depth, and
  the last pass draws a thin ink line wherever the depth jumps (a silhouette: a hill against the sky, a house against a
  hill) or bends (a crease: where a wall meets the ground). It looks at one over the distance, which changes evenly
  across any flat surface, so a plain or a wall seen at a slant gets no false lines however far it runs; only edges
  and creases do. Lines are about a pixel and a half wide on a phone, in the palette's ink, and drawn lighter with
  distance, so far ridges are a faint pencil line and near things a firm one. That picture is not multisampled: the
  ink covers the edges.
- **The style** (the realm layer in content): two almost hard bands, a weak sun and a strong fill (flat colour, little
  shading), saturation 0.72, the picture washed 16% toward the palette's paper colour, a stronger paper grain, a small
  vignette, the eye seeing a quarter further, **no clouds** (big empty skies), and one of seven palettes per world
  (peach and teal, Sable noon, mint and rose, lilac desert, ochre and slate, cold paper, ember and bone).
- **Wisps**: grass, reeds, ferns and twiggy scrub would be scribbled black by the ink, every blade an edge; while the
  ink is on they are drawn after everything solid without writing their depth, so the ink never sees them.
- **Paper** (Medium and High, everywhere): a fine speckle and soft brush dabs on the slant, fixed to the screen, over
  the whole picture, a little stronger in the midtones; flat colour reads as paint on paper. 4.5% at most at home,
  more in other worlds.
- `ART.md`: the style guide (the rules, the toon touches, clean line, the palettes and how to make one, how to make a
  building, creature, tree or place, the quality levels).
- The browser pictures now go through the door (three other worlds).

**Switches.** `ink` ("Ink lines in other worlds"), `paper` ("A painted grain over the picture"); the finish's switch is
now "Bloom and colour grading" (it runs from Low).

**Numbers.** Home unchanged (the paper is a few instructions a pixel). Another world on Medium (bench `places`):

| place (Medium) | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| other world, in clean line | 896 | 60 | 519,862 | 268.0 |
| dungeon level | 9 | 14 | 36,440 | 89.3 |
| sky castle | 5 | 17 | 20,171 | 162.7 |
| open sea | 1,260 | 97 | 619,015 | 476.0 |
| under the sea | 6 | 6 | 14,264 | 59.7 |

**Verdict.** Pearl, the one Andrew asked for: stepping through the door now feels like turning the page into another
book. What I would still do: flatten the land's painted grain in other worlds, and draw the sun as an ink circle.

## C6.4: light outlines, and a fix to switching quality

**What it is** (`outline.js`). A thin line round people and creatures (from Low), buildings, ruins and landmarks (from
Medium) and the trees about you (High), never round the land. It is the inverted hull: each outlined model gets a
copy of itself drawn from the inside, pushed out along its normals averaged where its parts meet (so the line closes
round corners), in the dark of the thing's own colour leaning toward the look's ink: a dark brown line round a brown
house, a blue-grey one round a blue coat; in other worlds it leans all the way to the ink. The push grows with
distance, so the line stays about one and a half to two pixels wide on any screen, and fades away past 60 m for
people, 90 m for buildings, 45 m for trees, so far things stay soft. People and creatures' outlines move with their
joints, and the trees' sway with them (the sway is one shared piece of shader now, `swayPatch`). One draw call more
per outlined mesh: a person or creature is two, a town about fourteen, a forest's outlines one.

**Fix.** Changing the quality kept any setting of the last level the new one does not name: going from High to Low
kept High's shadows and finish, from Low to Medium kept Low's "lite" towns. Now nothing lingers. This also skewed the
benchmark: it changes level as it goes, so earlier rows here (and in commission 5) measured Fallback with Medium's
extras, and Medium and High with lite towns. The rows below are clean; Fallback really costs about 75 ms a frame here.

**Switch.** `outlines` ("Light outlines on people, creatures and nearby things").

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 78 | 73 | 106,484 | 74.8 |
| Low | 346 | 122 | 578,046 | 394.0 |
| Medium | 385 | 143 | 589,064 | 395.3 |
| High | 405 | 150 | 761,209 | 513.9 |

High's extra 170,000 triangles are the near trees' outlines (a copy of every near tree); on a phone's graphics chip
that is cheap, on this software renderer it shows. If it is dear on the Pixel, `outline: 2` in quality.js's High drops
them.

**Verdict.** Pearl: a person in the street now reads against the cobbles at a glance.

## C6.3: soft bands of light, and distance in steps

**What it is** (`toon.js`).
- **Soft bands.** From Low up, people, creatures, buildings, ruins, landmarks, trees and the plain props are drawn with a
  toon material: the sun's light on them falls in bands (three by default: shade, half-lit, full sun; two in other
  worlds), with soft edges, while the sky's fill light stays smooth beneath, so the shade side of a house or a person is
  the colour of the sky's light rather than a ramp to black. Form reads at a glance on a small screen; nothing looks
  like a cartoon for small children. The bands are one 64-pixel texture, rewritten when the look's `bands` or `soft`
  change (another world's are two and almost hard). The land and the levels' walls keep their smooth light.
- **Distance in steps.** The fog no longer fades far things in one smooth ramp but in five soft steps, so ridges at
  different distances sit in distinct bands of haze, the way hills stack in a painting. Every material's fog goes
  through one shared piece of shader (`fog_fragment`, patched once at start); the frame turns the steps on by giving
  the fog a negative near distance, which nothing else reads, so it costs no new uniform and nothing is recompiled when
  it changes. Outdoors and with the look on only.
- The browser pictures gain a street close up and a creature close up (`tools/look.py`), and the meter and the pictures
  name the look's layers (`__g.look()`).
- Wet lands' sky is a softer grey-blue (it read as green).

**Switches.** `toon` ("Soft bands of light on people, creatures and things"), `fogbands` ("Distance fading in steps").

**Numbers.** Per-pixel light on things instead of per-vertex: within the noise on this renderer.

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 102 | 77 | 106,492 | 116.4 |
| Low | 374 | 117 | 571,746 | 394.9 |
| Medium | 356 | 116 | 571,744 | 397.5 |
| High | 394 | 121 | 648,133 | 464.4 |

**Verdict.** Pearl, small: the change is felt more than seen, a house's shaded wall a cool flat blue-grey.

## C6.2: the look in data: palettes rolled from the land, the hour and the world

**What it is.** How a place looks is now content (`src/content/looks.js`), resolved by a small pure module
(`src/view/look.js`, no Three.js, tested in Node) and put into the frame by `mood.js`. A look is a palette (the sky
overhead and at the horizon, the fog, the sun, the shade's fill light, the light bounced from the ground, the clouds,
the colour grade's lift and gain, the ink) and a few numbers of style (sun and fill strength, saturation, contrast,
bands, softness, how far the eye sees, ink lines, outlines, paper grain, vignette; the later pieces use these). It is
built in layers, each naming only what it changes and how hard it pulls:

1. **the climate by day**: temperate clear and green, wet grey-green and soft, hot bleached gold with lilac shade (the
   Journey trick: warm light, cool violet shade), cold steel blue, ashen ash and ember, steppe wide and straw-gold;
2. **this world's turn of it**: every colour of the climate turned in hue and saturation by a roll of the world's seed,
   within a range per climate that leans toward pleasing turns (a taiga steel blue in one world, violet-grey in another;
   a desert toward rose rather than lime);
3. **a rare look** for a whole world (5%) or one country away from home (4%): sepia, all reds, verdigris, the violet
   hour, ivory, indigo noon;
4. **another world's** style and palette (C6.4 makes the style);
5. **the year** (a drought bleaches, a hard winter blues, a long summer gilds, a year of long nights turns violet...);
6. **the great trouble**, faintly everywhere (20%: a tyrant's iron red, a plague's fevered yellow, the deep king's
   violet), and **a curse** strongly on the cursed country (75%, sickly green);
7. **the country's rare trait** (burned lands ash-grey with an ember sun, hallowed ones gold, silent ones drained of
   colour, glowing ones teal in the shade...);
8. **the weather**: every storm greys, then rain, snow, dust, hail, ash or star-fall adds its own;
9. **dusk** (gold, with a rose horizon and a violet zenith) and **night** (deep blue).

The light takes its sun, shade and bounce colours from it; the sky dome its zenith (with a pale band between horizon
and zenith, so a gold horizon and a blue zenith do not mix to mud); the fog and the far land its horizon; the clouds
their colour; the finish (Low and up) its grade: saturation, contrast, the darks leaning toward the lift colour and
lifted a little into it (shade the colour of the air, never black), the lights toward the gain colour, the vignette.
Near a border the looks of the biomes either side are mixed by their share of the land, as the sky was. Indoors and in
levels nothing changes. With the meter on, the look's layers are named under it ("look: Steel blue, Hard blue, Gold
dusk (turned 12°)").

**Switch.** `look` ("Palettes rolled from the land, the hour and the world"), in Menu, Settings. Its menus are in
the Almanac ("The look"); `tests/pieces.test.js` checks that every climate, year, rare country and trouble it names is
real, that a world always rolls the same look and worlds differ, that night is dark, dusk warm, storms grey, curses
green, other worlds in clean line, and that rare looks come about as often as they should.

**Numbers.** Colour only: the same draw calls and triangles; frames within the noise.

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 87 | 77 | 106,492 | 111.9 |
| Low | 388 | 117 | 571,746 | 411.4 |
| Medium | 366 | 116 | 571,744 | 397.9 |
| High | 362 | 121 | 648,132 | 472.7 |

**Verdict.** Pearl, and the base of everything after it.

## C6.1: the levels moved up, a fallback that comes by itself, and pictures for the phone

**What it is.**
- **The levels** (quality.js): what was High is now **Low**, the least the game offers. **Medium** and **High** sit
  above it and will carry the new look's extras as they come (outlines, far hills, a painted grain); High already draws
  at up to 2.5 screen pixels per point instead of 2, a little more land (26 tiles round), trees in full shape to 560 m,
  grass to 56 m and a shadow map twice as fine each way (4096). The old Low lives on as **Fallback**, hidden from the
  buttons unless it is in use.
- **Saved settings** move with them: a device that was on old Low goes to Fallback, old Medium to the new Low, old High
  to the new High. A new player starts on Medium.
- **The fallback comes by itself** (perf.js `autoQuality`): when frames stay under about 22 a second for twelve seconds
  of play, the game steps down a level and says so in a note ("The game was running slowly, so the graphics are now
  Low. Menu, Settings to change it."). A single long frame, a scene being built or a hidden page counts for nothing, and
  there is a grace of eight seconds after every change. The benchmark and the tests turn it off (software drawing is
  slow); the browser test checks the step down and its note.
- **Pictures** (`tools/look.py`, `tools/sheet.py`): nineteen views (each biome by day and night, dusk, three towns and
  one at night, a ruin, a storm, a dungeon, a sky castle, the sea and two other worlds) taken in god mode at phone size,
  looking the way the land is most open. The "before" set is in `docs/look/before/` (211 KB).

**Switch.** None (settings). **Numbers.** Unchanged for each preset; Medium measures as Low for now.

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Fallback | 97 | 77 | 106,492 | 111.8 |
| Low | 369 | 117 | 571,366 | 395.9 |
| Medium | 359 | 116 | 571,364 | 391.2 |
| High | 385 | 121 | 647,753 | 468.1 |

**Verdict.** Groundwork.

# Commission 5

## Summary

Twenty entries, newest last in the table (C5.12 to C5.15 are a second pass Andrew asked for: movement, variety of
textures, water; C5.16 to C5.20 a third: townsfolk that walk, sharper textures, and High pushed harder): light first (the brief's "matters most"), then textures, trees, towns and
levels, ruins, people and creatures, sound, fire and water, landmarks and shadows. Every check passes; the rules are
untouched apart from content: a `kit` name on each level's look and a new `content/townlooks.js`, both read only by
the view. No save changes. The page went from 621 KB to 730 KB.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C5.1 | Smooth land, warm sun and cool shade, a deepening sky, blue moonlight; Lambert light everywhere | `light` | pearl |
| C5.2 | Painted ground (grass, sand, rock, snow grains in one texture) and surface textures made in code | `paint` | pearl |
| C5.3 | Trees with shapes per woodland, swaying, near and far by distance; the modelling kit | `plants` | pearl |
| C5.4 | Towns built by climate, trade and custom; levels with walls of their own | `towns` | pearl |
| C5.5 | Ruins built in their people's style, aged and marked by their doom; places kept between builds | `ruins` | pearl |
| C5.6 | People and creatures as jointed models that walk, breathe, look, lunge and flinch | `actors` | pearl |
| C5.7 | A generative score that follows where you are; wind, rain, water, footsteps, creatures, blows | `sound` | pearl |
| C5.8 | Campfires that glow at night, rippling springs, blob shadows | `fx` | pearl, small |
| C5.9 | Landmarks: a beacon tower, a stone ring, rock caves, castles, barrows, temples, wells, doors | `landmarks` | small pearl |
| C5.10 | Real-time sun shadows, High only | `shadows` | maybe |
| C5.11 | Lantern light on dark floors again; the browser test photographs the new look | (fix, tests) | fix |
| C5.12 | (second pass) Nobody teleports: catch-up walking, feet on the ground, idle wandering, rising in, falling when killed, creatures across borders | `actors` | pearl |
| C5.13 | Every house of its own stuff: three variants of each texture, rubble, logs, shingle, adobe, picked per building, weathered | `towns`, `paint` | pearl |
| C5.14 | Real water: levelled, in carved beds, rippling, mirroring the sky, glinting, foaming; ice; dry washes stay dry | `water` | pearl |
| C5.15 | Smoke from every chimney, worked on the graphics card | `towns` | small pearl |
| C5.16 | (third pass) Townsfolk really walk: tracked by identity, moved with the view's frame, forgotten with their world | `actors` | fix |
| C5.17 | Sharper textures: up to 256 px, crisp bevelled blocks, planks, logs, thatch; dirt streets, cobbled plazas; a detail layer on the land | `paint` | pearl |
| C5.18 | High pushed harder: grass and wildflowers underfoot, clouds and the sun's glow, soft wide shadows, finer and further land | `grass`, `clouds` | pearl |
| C5.19 | The finish on High: bloom, colour grading, a vignette | `post` | pearl |
| C5.20 | People of their own: outfits, hair, beards, cloaks, builds | `actors` | pearl |

**The style**, in short: a painted storybook of about 2005. Chunky readable shapes, smooth soft shading on land and
living things, cut facets on stone and roofs, colours a little richer than life, warm sun and cool shade, fog in the
sky's colour, firelight the only bright warm thing at night (in full above).

**Numbers, before and after** (`python3 tools/bench.py low medium high`, software renderer at 412 x 915, seeds 11 / 222
/ 3333; slow in absolute terms, comparable across rows; frame times swing about 8% between runs):

| | build ms | draw calls | triangles | frame ms | page |
| --- | --- | --- | --- | --- | --- |
| before, Low | 54 | 67 | 81,780 | 89.4 | 621 KB |
| after, Low | 73 | 65 | 105,353 | 73.3 | 730 KB |
| before, Medium (default) | 93 | 81 | 151,882 | 144.1 | |
| after, Medium | 105 | 82 | 197,275 | 129.7 | |
| before, High | 176 | 91 | 283,906 | 209.9 | |
| after, High (with shadows) | 226 | 92 | 343,102 | 231.5 | |

Low and Medium are **cheaper a frame than before** and look entirely different: Lambert light (per vertex) costs less
than the standard material did, and pays for the trees, towns and people. High costs about a tenth more, all of it
the shadows (C5.10), which can be switched off. Builds are 10 to 20 ms dearer the first time a place is in view;
places are then reused. Inside places, every kind is cheaper than before (C5.11's table): a floating castle 186 to 58
ms, a dungeon level 70 to 49. The sound costs a handful of oscillators. **After the third pass** High is deliberately heavier (C5.18, C5.19): on this software renderer 312 ms a frame and
577,198 triangles against 210 and 283,906 before the commission; Medium and Low are unchanged by it.
**Andrew: on the Pixel, turn the meter on and
compare High with and without "Real-time shadows", and send the numbers for a floating castle and a town at night.**

**My three best.**
1. **The modelling kit with joints in the shader (C5.3, C5.6)**: one small brick that every model is made of. A forest
   is one draw call, a town seven, a person or a creature one however many limbs it has, and moving the limbs costs
   the processor five numbers a frame. It is why the look got richer while the frame got cheaper.
2. **Towns from culture (C5.4)**: a town's look is data, read from its climate, trade and custom, so a desert town of
   traders under striped awnings and a northern town of pious log houses with a steeple are told apart at a glance,
   and a new culture is a content entry.
3. **Ruins aged block by block (C5.5)**: building a ruin as its people built it and letting age and doom take it apart
   makes all five traits of the lost people readable before you search, which is gameplay the game always had and
   never showed.

**What I would do next.**
1. Measure on the Pixel (above), and if High's shadows are dear there, default them off.
2. Water: done in C5.14. Next would be rivers that visibly flow downstream (their direction is known from the
   levels) and a cheaper water shader on Medium if the open sea stutters on the Pixel.
3. More life in towns: townsfolk wander about their spot but do not yet go anywhere (that wants a little of the
   rules: a destination); carts; washing that moves in the wind (the sway is there to use).
4. The music: a second instrument family per biome and short themes for finding a place, a town's welcome and a win.
5. The sky places (isles, cloud cities) seen from below are still the old shapes; give them the kit too.

**CHANGELOG row for the merge into `main`** (ready to paste, with the version that merge gets):

| v0.16 | Commission 5: how the game looks and sounds. A painted storybook style: smooth land in warm sun and cool shade, a deepening sky and blue moonlight; textures made in code; trees with shapes that sway; towns built by their climate, trade and custom, glowing at night; levels with walls of their own; ruins in their people's style, aged and marked by their doom; landmarks; people and creatures that walk, breathe, look round, lunge and flinch; campfires, springs and shadows; real-time shadows on High; a generative score that follows where you are and the sounds of the world. Every piece has a switch in Menu, Settings; Low and Medium are cheaper a frame than before. |

## The style

**A painted storybook, about 2005.** Chunky, readable shapes with a little exaggeration (round crowns, steep roofs,
leaning towers), smooth soft shading rather than facets on land and living things, but cut facets on stone, roofs and
rock. Colours a little richer than life, never neon; whites stay chalky. Light is warm where the sun falls and cool in
the shade, with an orange sun low in the sky and blue moonlight at night; the sky deepens overhead and glows round the
sun, and fog in the sky's colour gives depth. Textures, where there are any, are soft painted blotches and strokes made
in code, never photographs. Firelight and lanterns are the only bright warm things at night. Every visual piece is
held to this; when in doubt, simpler and rounder.

**Switches for the look** live with the graphics quality (Menu, Settings), as settings of the device rather than of
the run, since a piece of the look never changes the game: `LOOK_SWITCHES` and `lookOn(id)` in `src/view/quality.js`.

**Measuring.** `python3 tools/bench.py low medium high` (seeds 11 / 222 / 3333, software renderer at 412 x 915). This
machine is slower than the one commission 4 measured on, so the "before" row below is re-measured here, at the start:

| before (v0.15) | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Low | 54 | 67 | 81,780 | 89.4 |
| Medium | 93 | 81 | 151,882 | 144.1 |
| High | 176 | 91 | 283,906 | 209.9 |

The page was 621 KB. (Set `CHROME=/opt/pw-browsers/chromium` for the bench and the browser test in a cloud session.)

## C5.20: people of their own

**What it is.** Every person used to be the same figure in another colour. Now each is dressed and built their own
way (`personModel` and `personActor` in actors.js), from their seed:
- **Outfits**: a belted tunic with a buckle; a long robe to the ankles with a rope belt (the elder always); a tunic
  under an apron with sleeves rolled to bare forearms (the innkeeper always); a coat over trousers of a second colour,
  with a collar (the shopkeeper always). Townsfolk and trades are any of them.
- **Hair**: cropped, long to the shoulders, a bun, a braid, or bald with a fringe; a beard on some; a hat for those
  whose trade wears one.
- **A cloak** down the back of some, in a second colour from a list of earthy dyes.
- **Build**: a little taller or shorter, broader or slighter.
- **The figure itself** is better made: thighs and shins, rounded shoulders, upper arms and forearms, hands, a nose.

Still one draw call each, jointed as before (the legs and arms swing as one piece from hip and shoulder).

Also: the plaza's cobbles have softer joints, so they read as stones rather than dark lines.

**Switch.** Part of `actors`.

**Numbers.** A person is about 900 to 1,100 triangles (measured): a street of fifteen is some 15,000, small beside the land. Page 774 KB.

**Verdict.** Pearl: a street of townsfolk reads as people, not as copies.

## C5.19: the finish (High)

**What it is.** On High the scene is drawn into a picture of its own (multisampled, so edges stay as smooth as
before), then finished on the way to the screen (`post.js`), like a painting varnished:
- **bloom**: what is brightest (the sun and its glow, fires, lamps, lit windows, glints on water) bleeds a soft light
  round itself, from a quarter-size copy of the brightest parts blurred across and down;
- **grading**: a touch more colour and contrast, the light warmed and the shadows cooled, the storybook palette;
- **a vignette**: the corners a little darker, to hold the eye.

The three.js of this game (r128) has no ready post-processing in its core, so this is four small hand-written passes
(bright parts, blur, blur, finish), about 60 lines. The meter and the benchmark still report the scene's own draw calls
and triangles (plus the four passes).

**Switch.** `post` ("Bloom and colour grading (High)"); only on High (`Q.post`).

**Numbers.** High 288 ms build, 119 calls, 577,198 triangles, 312.0 ms a frame (300.2 without): 4%.

**Verdict.** Pearl: a lit window at night and a low sun now glow the way the style always meant them to.

## C5.18: High pushed harder

**Asked by Andrew**: High runs without trouble on the Pixel, so loosen the reins and make High very good; players on
lesser devices can choose Medium or Low.

**What it is.**
- **Grass and wildflowers underfoot** (`grass.js`): tufts of seven fine blades, knee-high, and here and there a flower
  (yellow, red, white, violet, orange), scattered from where each patch lies in the world within 45 m of the traveller on
  High (up to 14,000 tufts) and 26 m on Medium (4,000), re-scattered every few metres walked, thinning toward the edge of
  the ring so it fades rather than stops, swaying in the wind. How much grows is the land's: lush in temperate and wet
  lands, thicker in woods and flower meadows (where the flowers are), sparse and straw-coloured in hot lands, almost none
  in the cold; none on water, roads, mountains, high ground or in towns. Two draw calls in all.
- **Clouds** (`sky.js`): soft heaps of white drawn in code, a ring of them high round the traveller (24 on High, 12 on
  Medium) drifting slowly, gold and rose at dawn and dusk, grey under a storm, faint at night; and a glow round the sun.
- **Shadows on High** are soft-edged now (PCF soft), from a map twice as fine each way (2048), reaching 110 m instead
  of 70.
- **The land on High** is finer (a vertex every 3.5 m instead of 4.7: rounder hills, smoother light) and drawn further
  (24 tiles of neighbouring land instead of 22); trees keep their full shape out to 420 m instead of 260.
- Tall grass and fern woodlands are lit as if their blades faced the sky, so they no longer go black edge-on to the sun.

**Switches.** `grass` ("Grass and flowers underfoot"), `clouds` ("Clouds and the sun's glow"); the rest is the High
preset in quality.js.

**Numbers** (software renderer):

| | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Low | 75 | 73 | 106,484 | 68.6 |
| Medium | 97 | 97 | 199,798 | 135.0 |
| High, before (C5.17) | 186 | 103 | 349,705 | 208.1 |
| High, now | 285 | 111 | 571,206 | 300.2 |

High is 45% dearer here, on purpose: most of it is the grass and the finer land, triangles a phone's graphics chip
draws easily but this software renderer does not. Medium and Low are as they were. **Andrew: please run High with the
meter on in a grassy land and in a town.** If it is too much, the levers are in quality.js's `high`: `grassMax` and
`grass` (the grass), `fine` (the land), `treeNear` (full trees).

**Verdict.** Pearl: walking through a meadow of swaying grass with flowers under drifting clouds is the most alive the
land has looked.

## C5.17: sharper textures

**Asked by Andrew**: some town textures, especially, were muddy: big softened brown pixels.

**Why they were.** Every texture was 64 x 64 pixels stretched over three to five metres of wall or street, and built
mostly from soft low-frequency noise: up close each pixel was several centimetres of blur.

**What it is now** (`paint.js`):
- **Size by quality**: 64 pixels on Low, 128 on Medium, 256 on High, covering the same metres, so High is four times
  finer each way. Sharper filtering at a slant too (anisotropic: 4 on Medium, 8 on High).
- **Crisp shapes, not blotches**: blocks of stone, brick, shingle and tile have a bevel (light along the top edge,
  shade below, a dark joint), each its own tone; planks have grain, knots and dark gaps; logs are rounded with dark
  seams; thatch is crowded straws in layers whose lips shade the layer below; plaster is smooth with hairline cracks;
  all over noise at every scale from coarse to the pixel (fBm) and a fine grit, so they read at any distance.
- **Streets**: packed dirt with grit and a scatter of pebbles; the plaza is **cobbles** (rounded stones set close).
- **The land's grain** is 256 pixels on High, and close up a second, finer pass of it is laid over (a detail texture),
  so the ground at your feet stays crisp.
- **Made ahead**: rubble and cobbles first took 170 to 200 ms each at High's size; finding the nearest stone on a
  jittered grid brought every texture under 45 ms, and they are now made one at a time in idle moments after a world
  starts, so the first town seen does not wait for them.

**Numbers.** Low 67 ms build, 73 calls, 106,484 triangles, 68.5 ms a frame; Medium 105 / 94 / 199,376 / 132.7; High 186
/ 103 / 349,705 / 208.1: no measurable cost a frame. Textures in memory on High: at most 39 of 256 x 256 (about 10 MB
with their mipmaps). Page 757 KB.

**Verdict.** Pearl.

## C5.16: townsfolk really walk (fix)

**Asked by Andrew**: the townsfolk disappeared and reappeared in another place every so often.

**What was wrong.** Two faults of mine, the first since C5.6. (1) The people of a town were never tracked at all: their
figure sits one level deeper in the scene than the lookup searched, so every townsperson, and the elder, innkeeper and
shopkeeper too, was redrawn from scratch at each step: a tile's jump each time the rules moved them. C5.12's walking
only ever reached creatures. (2) Townsfolk had no lasting identity in the tracking, only "the nearest remembered
spot", and stale memories of others' old spots could be matched, while one left unmatched vanished.

**The fix.** The figure is found wherever it is in its place's group; each townsperson is known by the record the rules keep
for them as they move (not by name: two may share one), so they walk from where they were to where they now are, at a walk,
and wander about their spot between steps; nobody vanishes unless they really leave.

**Tested.** The browser test now walks the traveller up and down a town street twelve steps and checks that no
townsperson moves more than 1.5 m between frames and none disappears (measured: at most 0.57 m a frame, 9 people
throughout). The fault had slipped through because nothing measured it; now something does.

Two more found while testing it across eight worlds: when the scene's frame moved between the land and a town by any
way but walking through the gate (an action, a jump, a load), what was remembered of everyone was not moved with it,
so they lurched (sideways, and up or down by the town's height); the shift now lives in the one function that moves the frame (`applyFrame`). And memories outlived
their world: a new world's elder "walked" in from where the last world's elder had stood; entering a world now
forgets them (`forgetActors`).

Also fixed: building the water (C5.14) ran in one slice of the land's spread-out build, so crossing a border could
take a 50 ms hitch on this machine (the browser test caught it); it now pauses every sixteen rows like the rest.

**Verdict.** Fix.

## C5.15: smoke from the chimneys

**What it is.** Every chimney in a town smokes: a few soft puffs over it that rise, swell, drift downwind with a little
wander and fade, over and over. All of it is worked out on the graphics card from the shared clock (a few lines in the
points shader), so a whole town's smoke is one draw call and costs the processor nothing; on Low there is none. The
smiths' and charcoal-burners' smoke is darker (their `smoke` colour in townlooks.js). The tall hearth columns over the
hall and the inn stay, to find a town by from far off.

Also: the streets' packed earth uses the smoothest plaster variant, without the dark crack marks that read as smudges.

**Switch.** Part of `towns`.

**Numbers.** One draw call and a few dozen points a town. Page 751 KB.

**Verdict.** Small pearl: a town looks lived in from outside its walls.

## C5.14: real water

**Asked by Andrew**: realistic water, not blue land.

**What it is.** Rivers, lakes and the sea are now water lying in a bed (`terrain.js`, `water.js`):

- **Levels and beds.** Every river, lake and sea tile gets a water level: the ground's height at its middle, evened
  out with the water round it (many times over for deep water, so lakes and seas lie flat; never raised, so water
  settles rather than climbs), then spread a little under the banks. The ground beneath is carved: about a metre under
  a river, a few under the sea, sloping up to the banks, and painted as dark mud. Walking into a river you wade (the
  eye stays above the surface); on deep water, by boat or swimming, you are at its surface.
- **The surface** is a mesh of its own over the same grid as the ground, only where there is water, and its shader
  does the rest per pixel: crossing waves stir the normal so the light breaks on it; at a low angle it mirrors the
  sky's colour (the fog's, so it matches the horizon), looking down you see into it; the sun leaves a glint; light
  dapples it; it fades clear at the banks with a soft moving line of foam; shallow water is clear and tinted with each
  land's own water colour, deep water darker and nearly opaque; deep water swells in long slow waves.
- **Ice and dry beds.** A frozen river is pale, still and opaque; a dry wash stays dry ground, as its name says.
- **Springs** and the open sea round a floating town use the same water.

**Efficiency.** On Low the water is a plain see-through surface lit per vertex (no ripples, Fresnel or glints); the far
water is always plain (ripples cannot be seen there). Building it is a few smoothing passes over the tile grid and one
mesh over the grid cells that touch water.

**Switch.** `water` ("Real water"); off, the land goes back to blue ground.

**Numbers** (Medium; this machine swings about 10% between runs): on land 149 ms build, 93 calls, 205,399 triangles,
140.7 ms a frame (water out of sight costs nothing a frame; building it adds about 15 ms). The open sea, where water
fills the screen: 51 calls, 199,901 triangles, about 160 ms a frame against about 127 before, the dearest view in the
game now. **Andrew: look at a lake or the sea on Medium and High with the meter on**; if it stutters, the plain water
could be used on Medium too (one line in water.js, `rich`).

**Verdict.** Pearl: rivers run in their valleys and catch the sky.

## C5.13: every house of its own stuff

**Asked by Andrew**: variety in textures; not every building in a town sharing one.

**What it is.** Every painted surface now comes in three variants (other sizes of block, brick, plank, tile or shingle,
another seed), and there are four new ones: **rubble** (rough stones of every size in mortar), **logs** (rounded logs
laid one on another), **shingle** (short boards in staggered rows) and **adobe** (smoothed mud over big bricks, flecked
with straw). Each climate in `content/townlooks.js` now lists the walls and roofs a house may be built of
(`wallMix`, `roofMix`, also in the Almanac), and every building picks one of each, in one of the variants, along with
its own colour:

| Climate | Walls | Roofs |
| --- | --- | --- |
| hot | plaster, adobe, brick | flat plaster or adobe |
| temperate | plaster (timber-framed), brick, stone | thatch, tiles |
| wet | dressed stone, rubble | thatch, shingle |
| cold | logs, planks | shingle, tiles |
| ashen | stone, rubble, brick | tiles, shingle |
| steppe | felt | felt |

Walls are grimier toward the foot, by a different amount on each house. A walled town's mud wall is adobe. Each ruin's
stone is a variant of its people's, so two ruins of one people are kin but not twins.

**How, cheaply.** A town keeps one kit per texture and variant it uses (`switchKit` in buildings.js routes a house's
parts to its choice), so a town is a few more draw calls (about 8 more with two towns in view), and no more textures
are made than are used: each is 64 x 64, made the first time it is asked for.

**Numbers.** Medium 110 ms build, 91 calls (83 before), 203,151 triangles, 130.8 ms a frame. Page 739 KB.

**Verdict.** Pearl: a street of log houses and plank houses under shingles and tiles reads as built over time by
different hands.

## C5.12: nobody teleports

**Asked by Andrew** after the first pass: natural movement for townsfolk and monsters, never a jump.

**What it is.** The tracking of people and creatures (`actors.js`, C5.6) now covers every way someone could pop:

- **Far moves.** Someone moved several tiles by the rules (while you rested, say) used to snap if more than 120 m
  away. Now they always walk from where they were drawn, faster the further they have to go (there in about three
  seconds), leaning into the hurry, their stride quickening.
- **The ground.** Outdoors their feet follow the ground on the way, over hills rather than through them.
- **Between your actions** everyone used to stand frozen until you did something. Now creatures amble about their
  spot (up to 7 m outdoors, under a metre indoors) and townsfolk shuffle about theirs, pausing a few seconds, turning to
  watch you when you come near. This is the view only: the rules' positions do not change.
- **Comings and goings.** Someone new rises into view instead of appearing; a creature that leaves sinks away; a
  creature you kill topples over and sinks (the rules' 'killed' event).
- **Borders and gates.** Creatures in the eight regions round about are drawn now too, within 360 m of you, so they
  are there before you cross; and when the scene's frame moves (a border crossed, a town gate passed), what is
  remembered of everyone moves with it, so they walk on across it instead of jumping.

**Switch.** Part of `actors`.

**Numbers.** Medium 126 ms build, 83 calls, 203,217 triangles, 137.9 ms a frame (this machine's runs swing about 8%;
the same page measured 130 to 146 today). A few more creatures in view; nothing else.

**Verdict.** Pearl: the land is never still and nobody blinks from place to place.

## C5.11: the new look in the browser test's pictures, and a fix for dark floors

**What it is.** `python3 tests/smoke.py --shots` now also photographs the new look close up (`build/shots/`): a ruin
(12), a creature (13) and your camp at night (14), beside its old pictures of the town, the levels and the places in
the sky and water. Those pictures caught a bug of my own: in dark levels the floor was black. Light worked out per
vertex (Lambert, from C5.1) only lights a level's floor at its corners, and the floor was one big square, so the
traveller's lantern never reached it. Floors and ceilings of levels now have a vertex every two metres, and the
lantern's pool shows again. (Lighting levels per pixel instead fixed it too, but doubled their frame time.)

Two flaky steps of the browser test (older than this commission, but met more often on this slower machine) are
steadier: the fight is skipped if the random world has no hostile creature in reach, and the test waits for the eye
to settle in the town's gateway before measuring it.

**Numbers, inside places on Medium** (`bench.py places`, v0.15 in brackets): dungeon level 8 calls, 35,356 triangles,
48.7 ms (70.2); sky castle 8 / 18,437 / 57.7 (185.6); open sea 49 / 186,181 / 126.8 (144.9); under the sea 2 / 14,256 /
26.4 (43.3); another world 31 / 176,794 / 101.1 (104.5).

**Verdict.** Fix.

## C5.10: real-time shadows, on High only

**What it is.** On High the sun casts real shadows (three's shadow map, 1024 square, in a 140 m box that follows the
player): houses, ruins, landmarks and the near trees throw them onto the near ground and onto each other. Everything
else keeps its baked shading and blob shadows. The sun's light now shines from the same direction wherever the player
is (it moves with them), which is what lets its shadow box follow.

**Cost, and the choices that cut it.** The first try (everything casting, soft filtering, all the ground receiving)
cost High 65% a frame (187 to 309 ms). Now only places and near trees cast (not the land's far trees and rocks), only
the fine ground receives, and the filtering is the plain one: High costs 19% more (187 to 219 ms), a little more than
High cost before this commission (210). Low and Medium are untouched: no shadow map at all.

**Switch.** `shadows` ("Real-time shadows (High only)").

**Numbers.** Low 73 ms build, 65 calls, 105,353 triangles, 66.5 ms a frame; Medium 107 / 82 / 197,275 / 123.9; High 198
/ 92 / 343,102 / 219.4. Page 730 KB.

**Verdict.** Maybe: it works and is honest about the sun, but on the software renderer it is the dearest thing in the
commission for a modest gain. **Andrew: try High on the Pixel with the meter on, with and without this switch.** If it
costs much there, turn its default off (one line in quality.js).

## C5.9: landmarks in the style

**What it is.** The places you steer by are rebuilt with the kit (`src/view/landmarks.js`), so they belong to the same
painted world as the towns and ruins:

- **The beacon** is a great tower of stone courses tapering upward, battlements round a brazier at the top, its fire
  (the same flickering fire as a camp, three times the size) and glowing orb under the beam, and a door at its foot.
- **The god's shrine** is a ring of five standing stones joined by lintels round an altar, the god's light hanging
  over it in its own colour with a soft halo.
- **Caves** are heaps of faceted rock round a dark arched mouth with a lintel stone (dens keep their bones).
- **The locked place**: a castle is curtain walls with battlements, four round towers with conical roofs and a keep;
  a barrow is a turf mound ringed by standing stones with a stone doorway; a temple is a stepped pyramid with a stair
  up its face and a pillared house on top.
- **Wells** (in towns, hamlets and at home) have a ring of stones, two posts, a windlass, a little roof and a bucket.
- **Doors to other worlds** stand between two pillars of courses under a capped lintel.

**Switch.** `landmarks` ("Landmarks in the style").

**Numbers.** Unchanged within the noise (a landmark is two or three draw calls). Page 729 KB.

**Verdict.** Small pearl: the goal on the skyline is now a tower worth walking toward.

## C5.8: fire, water and shadows

**What it is.** The small living things of the look (`src/view/fx.js`):

- **Fire**: your camp has a cloth tent with a fire before it, and every wayfarer sits by one: a ring of stones,
  crossed logs, three flames that flicker, and a warm halo that grows at night and pulses with the flames. The plots'
  camps burn the same way. With the towns' lamps and windows, it is the warm light at night the brief asked for, done
  with glowing shapes and halos rather than real lights, which would cost every vertex on screen.
- **Water**: springs are pools with a muddy rim and ripples that drift slowly across them; foul ones, once known, are
  murky green. The reeds round them are the grass tufts of C5.3.
- **Shadows**: everyone stands in a soft round shadow, sized to their form, so people and creatures sit on the ground
  rather than float over it. A blob shadow is one small quad each: real shadows are left for later (see the summary).

**Switch.** `fx` ("Fire, water and shadows"). With reduced motion asked for, the flames and ripples hold still.

**Numbers.** Graphics unchanged away from camps (a fire is four or five draw calls). Page 720 KB.

**Verdict.** Pearl, small: a camp at night is now the warmest thing in the land, which is what a camp should be.

## C5.7: sound and a generative score

**What it is.** The game has sound (`src/view/sound.js`), all made in the browser with the Web Audio API: no files.

- **The score** is generative: a slow random walk over a mode, mostly by step with the odd leap and many rests, over
  a drone and a soft pad that moves through a few chords a phrase. It never repeats and is original by construction.
  Where you are sets its mood (`MOODS`): open land by day is a bell over a pentatonic; night a sparser, lower aeolian;
  a town a brighter major with a plucked string and a gentle pulse; below ground a deep phrygian drone with rare bells;
  the sky a high lydian; the sea a swelling mixolydian; a storm a dark drone; a fight a quick phrygian pluck over drums.
  Each land has its own key, so crossing into another shifts the music a little. Moods crossfade over a few seconds.
  Everything sits in a small hall of reverb made from decaying noise.
- **The world**: wind that gusts, stronger high up and in storms and almost gone below ground; rain on the land in a
  wet storm (softer inside a town); running water near a river, spring or well; the murmur of a town with a hammer or a
  snatch of a tune now and then; a fire crackling at your camp; footsteps a stride apart that sound like the ground
  (grass, sand, snow, stone, wooden decks, splashing water); creatures' voices when near (a hound's howl, a brute's
  grunt, a wight's moan, a serpent's hiss), and a cry when a fight starts; the swish of a blow, a thud when it lands, a
  grunt when you are hurt, three bells for a kill; a soft click on every button.

**For the phone.** Sound starts only after the first tap or key, as phones require, and stops while the page is
hidden. Menu, Settings has Music and Sounds volumes and a Mute; they are settings of the device. The score schedules a
bar at a time and the world is looked at ten times a second, so at any moment there are a handful of oscillators and
four looping filtered noises: a small fraction of a phone's processor.

**Switch.** `sound` ("Sound and music"); also Mute. The browser test checks that sound starts after the first tap.

**Choices.** No tunes from anywhere: the music is only modes, a random walk and phrase lengths. The footsteps read the
ground from the climate (snow in the cold, sand in hot, ashen and steppe lands) and the tile (water, mountain stone);
inside a level from its kit (wooden decks, stone).

**Numbers.** Graphics unchanged. Page 713 KB.

**Verdict.** Pearl: the land is no longer silent, and a town is heard before it is seen.

## C5.6: people and creatures that move

**What it is.** Everyone you meet is a jointed model now (`src/view/actors.js`), and moves:

- **People** (the elder, the innkeeper, the shopkeeper, the trades of town life, traders, townsfolk) are about 1.8 m
  tall: legs and boots, a tunic flaring to the knee with a belt, arms with hands, a neck, a head with eyes, and a hat
  in their trade's colour or hair. Skin and hair vary person to person; townsfolk wear one of eight colours.
- **Creatures**: the hound is a rounded body on four legs with a muzzle, pricked ears and a tail; the brute a hulking
  biped with a hump of shoulders, long arms with heavy fists and bared teeth; the wight a hooded robe tapering to
  nothing, long thin arms, faintly see-through, floating and bobbing; the serpent eight segments that ripple as it goes,
  its head raised. Their eyes still carry their temper's colour and still glow in the dark and through fog.
- **Walking**: when the rules move someone between two builds of the scene (a creature hunting you, townsfolk
  wandering), they walk from where they were drawn to where they now are, turned the way they go, legs swinging in a
  diagonal gait for four-legged things and the body bobbing in the stride. Townsfolk, who have no lasting id, take the
  nearest place one of them was last seen.
- **Idle**: a slow breath, a glance about now and then, and the head turning to watch the traveller when near.
- **Fighting**: the creature you fight crouches with its arms half raised, lunges at you every couple of seconds, and
  flinches back when your blow lands (its health dropped since the last build).

**How.** Each model is merged with the kit, every part tagged with the joint it hangs from and where that joint is.
A few lines added to the vertex shader turn legs and arms about the hip and shoulder, the head and tail about the
neck, and ripple a serpent, from five numbers per actor. So an actor is one draw call however many limbs it has
(the old models were six or seven), and moving them costs the processor only those five numbers a frame. With reduced
motion asked for by the device, nothing swings or walks.

**Switch.** `actors` ("People and creatures that move").

**Numbers.** Low 57 ms build, 58 calls, 104,805 triangles, 66.9 ms a frame; Medium 97 / 75 / 196,617 / 125.5; High 168
/ 83 / 342,018 / 188.1. No change away from people; in a town fewer draw calls than before (one per person instead of
two or three). Page 696 KB.

**Verdict.** Pearl: a hound trotting toward you over the dunes reads as a threat in a way a sliding box never did.

## C5.5: ruins with character, and places kept between builds

**What it is.** A ruin is now built the way its people built and then aged and marked by how they ended
(`src/view/ruins.js`), so all five traits of the lost people can be read from a distance:

- **Style** is what they built with: river-valley builders lay big mud bricks and add a stepped stair; steppe riders
  pile rough boulders low; highland monastics taper pale walls and string prayer flags over them; sea traders raise
  columns of stone drums under lintels (fallen drums lie beside the short ones); forest clans set dark stone with timber
  beams, and moss comes thick.
- **Habit** is the plan: a walled cistern of dark still water with steps down; a round tower; a low tomb with a slab
  roof and pillars at the door; a long granary (with its roof when recent, bare beams when not); a road's gateway with
  paving running through.
- **Age** is how much stands: recent ruins keep their full height and roofs; long-fallen ones stand to the eaves with
  ragged tops; ancient ones are stumps a course or two high. Walls are laid as courses of blocks, so age takes blocks
  away (what stood on a lost block mostly comes down with it) and the fallen ones lie about the foot. Moss grows with
  age, heaviest near the ground.
- **Doom**: plague leaves pale poles with rags round the ruin (and paler stone); fire blackens it, soot heaviest at
  the top; famine leaves clay jars at the doors, some tipped over; war a ring of sharpened stakes leaning outward; a
  quiet end leaves the door standing open. These follow the signs the game's text already gives for each doom.
- **Affinity**: their sign is carved on a stele by the door, in their colour.

**Places kept between builds.** Towns, ruins and hamlets are now made once and reused (`cachedModel` in scene.js):
after crossing a border most of the same places are still in view, so the new land's build reuses them (places part
of the build: 70 to 95 ms the first time, 4 to 6 ms after). The key holds the world's seed, the site, the quality and
the look's switches, so nothing stale is shown; the oldest of 48 models are let go.

**Kit.** Parts used again and again (a block, a drum) are prepared once (`PREP` in kit.js).

**Switch.** `ruins` ("Ruins with character").

**Numbers.** Low 58 ms build, 59 calls, 104,747 triangles, 63.2 ms a frame; Medium 93 / 77 / 196,559 / 122.3; High 179
/ 85 / 341,960 / 186.9. Draw calls are down about ten (the old ruins were a dozen separate meshes each; a new one is
four). Page 682 KB.

**Verdict.** Pearl: a burnt tower of mud brick and a mossy ring of boulders with stakes round it tell two different
stories before you search them.

## C5.4: towns with culture, and levels with their own walls

**What it is.** Every block of wall in a town's grid is now a building (`src/view/buildings.js`), built of what its
land's climate offers and dressed by its people, from data in the new `src/content/townlooks.js` (for the view only;
the rules never read it; an Almanac section lists it):

- **Climate** decides what a town is built of: hot lands have ochre plaster houses with flat roofs, parapets and cloth
  shades and banked mud walls; temperate lands timber-framed plaster under thatch with shutters and a log palisade;
  wet lands grey stone under steep thatch; cold lands log houses with steep shingle roofs carrying snow; ashen lands
  dark stone under low hipped roofs; the steppe round felt tents with domed tops, a coloured band and a smoke ring.
- **Trade** puts things in the streets: anvils with glowing forges and woodpiles for smiths, planters for herbalists,
  clothes lines of dyed cloth for weavers, charcoal kilns for burners, striped market stalls, crates and carts for
  traders; and how many houses have chimneys, and the shop's awning.
- **Custom** colours it: banners (the god's own colour for the pious), how many street lamps, window boxes of flowers
  for the hospitable, fenced yards and a watchtower on the hall for the suspicious, a steeple with a gilded ball for
  the pious, standing stones round the plaza for keepers of lore.
- **Rare** towns: the people who never fell build in the lost people's own stone under their sign; pilgrims' towns
  are whitewashed, with prayer flags across the streets.
- The **elder's hall** has two storeys and banners by its door, the **inn** a hanging sign and two lanterns, the
  **shop** an awning; doors face the plaza. A walled town's wall follows its climate (battlemented stone, a log
  palisade or mud), with a tower by every gate. The streets are packed earth and the plaza is paved.
- **At night** every window glows warm and every lamp, forge and kiln has a soft halo (one shared material whose
  brightness follows the hour, and a single point sprite per town for the halos).

Each town is merged into seven meshes (ground, walls, roofs, woodwork, stone, cloth, lights) plus its halos: about
eight draw calls a town, a few thousand triangles. Hamlets use the same kit in their region's style.

**Levels.** Each level's look in content now names a `kit` (`src/view/levels.js`): dressed stone (crypts, drowned
shrines), battlements (floating castles, old holds), brick (cisterns), rough faceted rock (isles, the moon, sea caves,
fungus caverns, warrens), propped rock (mines), white walls under gilded domes (cloud cities), boarded walls on posts
(floating towns, wrecks), and rounded coral pillars capped with shell (merfolk halls). Each is still one instanced
draw call for all the walls; floors and ceilings take the kit's surface.

**Choices.** Town looks are content rather than code so they can be tinkered with like any menu. A town reads its
climate from its region's biome (`parts.climate` for generated biomes, `biomeClimate` for the hand-made ones). On Low
(`Q.lite`) towns leave out shutters, flowers and street props.

**Switch.** `towns` ("Towns built in their own style"), which also covers the level kits.

**Numbers** (land, away from a town: unchanged in frame time): Low 72 ms build, 68 calls, 102,779 triangles, 63.0 ms a
frame; Medium 124 / 87 / 199,441 / 122.6; High 228 / 96 / 344,460 / 189.5. In sight of a town add about 8 draw calls
and 3 to 8 thousand triangles. Builds are 10 to 30 ms dearer for the towns in view. Inside places on Medium
(`bench.py places`), before (v0.15) and after:

| place | calls before / after | triangles before / after | frame ms before / after |
| --- | --- | --- | --- |
| dungeon level | 18 / 18 | 3,312 / 13,712 | 70.2 / 36.7 |
| sky castle | 11 / 11 | 16,581 / 18,261 | 185.6 / 51.1 |
| open sea | 50 / 51 | 142,265 / 183,383 | 144.9 / 116.3 |
| under the sea | 2 / 2 | 3,890 / 3,890 | 43.3 / 19.8 |
| other world | 24 / 29 | 139,352 / 176,130 | 104.5 / 102.2 |

Lambert light more than pays for the extra shape. Page 670 KB.

**Verdict.** Pearl: a desert town, a northern log town and a steppe camp no longer look like the same kit of boxes.

## C5.3: trees with shapes, near and far

**What it is.** Every kind of woodland has a shape of its own (`src/view/plants.js`): pines are three tiers of cone on
a short trunk; birches pale trunks under four soft clumps; thorn scrub a low faceted bush with twigs; dead wood a
bare trunk with crooked branches; fern brakes a ring of arching fronds; tall grass a tuft of blades; anything else a
round-crowned broadleaf. Crowns are darker underneath, each tree is a shade lighter or darker than its neighbours and
leans a little, and the tops sway in the wind, harder in a storm (a few lines added to the vertex shader, one shared
clock). The reeds round a spring are tufts of the same grass.

Models are built with a new **kit** (`src/view/kit.js`): a model is put together from simple parts (box, cone, ball,
blob), each with its own colour and place, merged into one geometry with the colours in its vertices, so one model
is one draw call and a forest of them, instanced, is one too. Buildings, people and creatures will use the same kit.

The shape comes from a woodland's name (`tree.shape` in content wins if given), so the generated biomes, which reuse
the named woodlands, needed nothing new.

**Near and far.** Full shapes everywhere tripled the triangles (Medium 152k to 400k, frame 119 to 173 ms). So each
shape has a far version (a single cone or blob, close to the old cost), and only trees within `Q.treeNear` metres of
the player (140 on Medium, 260 on High, none on Low) take the full one. The trees that could come that near are kept
in a list and re-sorted into a near and a far instanced mesh every 25 m walked (under a millisecond); the rest of the
land's trees are one static far mesh.

**Switch.** `plants` ("Trees with shapes").

**Numbers.** Low 89 ms build (noise: 64 to 89 between runs), 67 calls, 101,360 triangles, 65.3 ms a frame; Medium 94 /
85 / 194,167 / 127.7; High 196 / 96 / 342,154 / 193.8. Against C5.1, Medium costs 7% more a frame, still well under
the 144 ms it cost before this commission. Page 631 KB.

**Verdict.** Pearl: the land stops looking like a field of traffic cones, and the near/far trick keeps it cheap.

## C5.2: painted ground, and textures made in code

**What it is.** `src/view/paint.js` makes every texture when the page starts, from seeded noise and brush strokes: no
image files. The ground has one 128 x 128 texture whose four channels are four kinds of grain: grass (short upright
blades over a mottle), grains for sand, salt, mud and ash (speckle and wind ripples), rock (broad facets and cracks)
and snow or still water (soft drifts and glitter). Each point of the land carries four weights, read from its colour
and slope (`surfaceOf`), and the ground's shader mixes the four by them: every kind of ground gets its own grain for
one texture fetch. The grain fades with distance, where it would only shimmer. The same file makes 64 x 64 grey
textures for built and worn things (stone in courses, brick, planks, thatch, roof tiles, cloth, plaster), multiplied
into a surface's own colour, so a culture keeps its colours; they are used from C5.4 on.

Reading the kind of ground from its colour rather than from the biome means generated biomes and rare strange-hued
lands get the right grain with no content change.

**Switch.** `paint` ("Painted textures"); on Low there is no grain at all, as before (`Q.grain`).

**Numbers.** Low 64 ms build, 67 calls, 81,780 triangles, 61.6 ms a frame; Medium 92 / 81 / 152,038 / 119.1; High
203 / 91 / 284,062 / 180.5. No measurable cost against C5.1. Page 618 KB.

**Verdict.** Pearl: near ground now reads as grass, sand or snow at a glance, for nothing.

## C5.1: light, and land without triangles

**What it is.** The land is smooth: each point of the ground has a normal from the slope around it, so light rolls over
hills instead of picking out triangles. All surfaces use Lambert materials (light worked out per vertex), the cheapest
light three.js has, in place of the standard material with flat shading. A new `light.js` sets the sun, sky light and
moon: the hemisphere light is sky blue from above and warm brown from below; the sun is orange when low and nearly
white when high; at night the same light becomes a pale blue moon opposite the sun. The sky dome now deepens to blue
overhead and glows round the sun (orange at dawn and dusk), its few vertices recoloured each frame. Painted shading is
baked into the ground's colours as it is built: hollows a touch darker, crests lighter, steep slopes toward bare earth;
and the land's colours are made a little richer (pale snow and salt left pale). Roofs, towers and rocks with few sides
keep cut faces (`facet()` in scene.js gives them per-face normals).

**In play.** The shape of the land reads at a glance: which way a slope faces, where the hollows are. Dawn and dusk
are warm, night is blue rather than black.

**Switch.** `light` (Menu, Settings: "Warm sun and cool shade"), which brings back the old light and flat ground.

**Numbers** (after; before is at the top):

| after C5.1 | build ms | draw calls | triangles | frame ms |
| --- | --- | --- | --- | --- |
| Low | 60 | 67 | 81,780 | 67.0 |
| Medium | 85 | 81 | 152,038 | 119.8 |
| High | 196 | 91 | 284,062 | 180.6 |

Frames are cheaper on every setting (Lambert is cheaper than the standard material); builds are a few ms dearer for
the normals and baked shading, within the noise. Page 613 KB.

**Verdict.** Pearl: the biggest visible gain for the least cost, and it pays for itself in frame time.

# Commission 4

## Summary

Nine entries, in the order the brief asked: the testing tools first, then dungeons, the sky, the sea, other worlds,
and the plot using them all; then fixtures, the door's model and the benchmark of the new places. Every check passes,
old saves load (no `VERSION` bump: every new field is optional; saves from v0.14 and from inside each new place are
now fixtures), and the bot wins as often as before.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C4.1 | God mode (unseen, unhurt, through walls, any door, flying, breathing water) with a jump list and a tap on the map; world settings folded under "New world" | (tools) | pearl, for testing |
| C4.2 | Dungeons: six themes, 1 to 4 levels, deeper is harder and richer, a Heart and a prize, an artifact in the deepest; the locked place and the odd levels fit in; far maps packed in memory | `deeps` | pearl |
| C4.3 | The sky: ways to fly and what flying costs; drifting isles, floating castles, cloud cities, a low moon over their shadows | `sky` | pearl |
| C4.4 | The sea: whole sea regions with islands, lakes, deep water, coracles and gills; floating towns, wrecks, merfolk halls, sea caves, drowned shrines | `sea` | pearl |
| C4.5 | Other worlds: rare doors to worlds of their own seed, stranger, made only where touched | `realms` | pearl, rare |
| C4.6 | The plot goes below, above, under and beyond; four new troubles; routes to anywhere; every door used; the bot follows routes | `plots` | pearl |
| C4.7 | Fixtures from v0.14 and from inside the new places; the door drawn; how to play; `bench.py places` | (tests, view) | small |
| C4.8 | Kin: the windborn fly by nature, the merrow breathe water; offered only where the sky or the sea is | `kin` | maybe-to-pearl |
| C4.9 | Other worlds have dungeons of their own; the plot's places inside levels are drawn | `realms`, (view) | small |
| C4.10 | Fix: a floating town's trader froze the screen (Andrew) | | fix |
| C4.11 | No more black screens (errors shown, the game runs on, a rescue); an explorer fuzz through every kind of place | (view, tests) | pearl |
| C4.12 | Wayfarers: water-carriers, mapmakers, pilgrims, trappers and the lost, at fires in the wilds | `wayfarers` | pearl |
| C4.13 | Old worlds deepen: a world made before gains its dungeons and sky places once | `deepen` | small, for Andrew's game |
| C4.14 | A gold ring on the map where the goal leads next | (view) | pearl, on a phone |

**The limits** (node, `--expose-gc`; god mode walking every place):
- **How deep a dungeon can go**: as deep as you like, as far as the rules go. Each walked level adds about **2.1 KB to
  the save** and **34 KB to the heap** (far levels packed) and takes 0.4 to 2 ms to build. A 200-level dungeon walked
  to the bottom: 483 KB save, 7 MB heap, 44 ms to load; 500 levels: 1.1 MB, 17 MB, 128 ms. Browser storage (about
  5 MB) bites first: **about 1000 walked levels in a world** before a save is at risk. Ordinary dungeons are 1 to 4
  levels and the plot's 2 to 4, for play, not memory; the depth setting goes to 16.
- **How many places a world can hold**: the largest world the settings allow (7 x 7, four times the dungeons, 16
  deep, sky, sea, doors, five more towns) held **323 places in 321 areas** (49 regions, 8 towns, 241 dungeon levels,
  sky, water and another world). A fresh one saves in **128 KB** and takes 109 ms to make; with **every place walked
  it saves in 662 KB**, holds **8.5 MB of heap** and loads in 70 ms. An ordinary 7 x 7 world fully walked: 108 areas,
  266 KB, 5.9 MB. Unwalked places cost a few numbers each: a level is built only when reached, another world only
  where touched.
- **How big a save gets**: a fresh ordinary world 64 KB (59 before this commission: the stairs, shadows and doors);
  a fully walked ordinary 7 x 7 world 266 KB; the largest possible world fully walked 662 KB. All well inside 5 MB.
- **Memory**: packing far maps cuts the heap by about two fifths (a 7 x 7 world with every dungeon walked: 6.5 MB
  packed, 9.4 MB if everything were kept as lists; four times the dungeons: 11.3 MB against 19.7). A door to another
  world costs 15 KB of save fresh and nothing more until walked.

**Performance, before and after** (`tools/bench.py`, software renderer at 412 x 915, seeds 11 / 222 / 3333; slow in
absolute terms, comparable across rows):

| | build ms | draw calls | triangles | frame ms | save, fresh world |
| --- | --- | --- | --- | --- | --- |
| before, Low | 39 | 70 | 80,974 | 61.1 | 59 KB |
| after, Low | 50 | 67 | 81,806 | 60.7 | 64 KB |
| before, Medium (default) | 61 | 83 | 150,419 | 101.4 | 59 KB |
| after, Medium | 71 | 80 | 151,161 | 100.0 | 64 KB |
| before, High | 118 | 89 | 282,865 | 151.5 | 59 KB |
| after, High | 118 | 90 | 283,930 | 141.6 | 64 KB |

Outdoors nothing measurable changed (a shadow's floating place is one or two draw calls, in the regions that have
one). The builds are a few ms slower, within the noise of the software renderer. **Inside the new places, on Medium**
(`python3 tools/bench.py places`): a dungeon level 18 draw calls / 3k triangles / 30 ms a frame; a floating castle 11
/ 17k / 85 ms (the whole sky is drawn behind it); the open sea 50 / 142k / 106 ms (as land); under the sea 2 / 4k /
22 ms; another world 24 / 139k / 72 ms. None costs more than ordinary land. **Andrew: with the meter on, visit a
floating castle in god mode on the Pixel and send the numbers**: it is the one place whose cost is fill rate (a lot
of open sky), which the software renderer cannot judge.

**Bot win rate** (`node tests/playtest.js 150`, every piece on, default settings), sets 5 / 1000 / 2000: **32, 28, 21
(81 / 450, 18%)** at the end (30, 29, 23 before the kin), against 86 / 450 (19%) at the start. The floor is 8%. With a new trouble forced (40 worlds each):
the tyrant 2, the king under the hill 2, the drowned cure 1, lost beyond the door 2: the bot can do them all, but
they are long, hard journeys, so they are rare as great troubles.

**My three best.**
1. **Routes (C4.6)**: one function that knows the way from anywhere to anything, through stairs, shadows, sea caves
   and doors. The goal line, the bot and the tests all use it, and every new kind of place only has to say how it is
   entered. It is what makes the new places part of the game rather than side rooms.
2. **Levels built when reached, and far maps packed (C4.2)**: the reason a world can hold hundreds of places and stay
   under 10 MB, and why a 500-level dungeon is possible at all.
3. **Other worlds by swapping the world (C4.5)**: a whole second world for one small module, because every region rule
   already read `s.world` and `s.seed`; it cost no rewrite of the land, the view or the map.

**What I would do next.**
1. Measure a floating castle and the open sea on the Pixel (above), and if the sky is costly, draw less of it.
2. Give other worlds sky places and a stranger year (two moons, long nights) of their own (dungeons: done in C4.9).
3. Done in C4.8: a flying race and a merfolk race.
4. Teach the bot to cross deep water by boat and to trade for a coracle, so the playtest measures the sea; and to
   prepare better for long journeys (it dies of thirst on the way to most of the new troubles).
5. Models for the plot's sites inside levels (a throne, a cage), and textures for dungeon walls.
6. When merging to main as v0.15, a CHANGELOG row (I left CHANGELOG.md alone, as the earlier commissions did): "The
   fourth commission. God mode and world settings; dungeons below the world in six kinds; ways to fly and places in
   the sky; seas, lakes, boats and places under the water; rare doors to other worlds; troubles that go below, above,
   under and beyond, with a goal line that finds the way. See `JOURNAL.md`."

**Parallel sessions.** I did not use them: every piece leaned on the one before (the plot on all four kinds of
place, routes on every level), so they would have waited on each other.

---

Newest entry first. Performance numbers are from `tools/bench.py` (a real browser on a software renderer at 412 x 915,
seeds 11 / 222 / 3333): slow in absolute terms, but comparable before and after. Bot win rates from
`node tests/playtest.js 150`, seed sets 5 / 1000 / 2000 unless stated. Commission 4's own checks are in
`tests/c4.test.js` (part of `node tools/check.js`).

## C4.14: a ring on the map where the goal leads

**Why.** On a phone the goal line's compass word ("north-east") is all there is to steer by, and with stairs,
shadows, doors and other regions in the way it is easy to lose the thread.

**What it is.** The map screen (outdoors and inside any level or town) draws a **gold ring** at the next place the goal
leads: the town to find, the stair down, the shadow to fly up from, the door, the den. Off the edge of the map window,
the ring sits on the edge, on the line toward it. `R.goalMark(s)` gives it, from the route (C4.6) for any trouble and
from the old story's own steps for the relic. The map's key says so.

**Also fixed.** `findSite` (asked every time the goal line is drawn) unpacked every region map it looked through, which
could have undone the packing of far maps (C4.2); it now reads only their sites. In a test walk it made no difference
(the locked place was found early), but a far-off locked place would have unpacked every map before it.

**Commits.** "A gold ring on the map where the goal leads next".

## C4.13: old worlds deepen

**Why.** Andrew's game in progress was made before commission 4, so it would never have a dungeon or a sky place in it.

**What it is** (`deepen` piece, `rules/deepen.js`). When a save from a world made before commission 4 loads, it rolls
its dungeons and its places in the sky once, exactly as a new world would, from its own seed (so the same save always
gains the same): stairs are put in caves and ruins of regions already walked as well as those to come, shadows on the
ground, and a way to fly in a shop or the deepest dungeon. The log says "This land is deeper than you knew: 3 stairs go
down into the dark somewhere in it, and something hangs in its sky." Seas and doors cannot be added (a sea is chosen
before any land is made, and a door belongs to the plot) and its troubles stay as they were; wayfarers come by
themselves in every region built from now on. Worlds made now are marked (`s.deep`), so it happens once. A new hook,
`AFTER_LOAD` (save.js), runs after a save is loaded and upgraded. Every old fixture (v6 to v9) gains 3 to 16
dungeons and loads twice the same.

**Commits.** "Old worlds deepen: a world made before gains its dungeons and sky places once". Switch: `deepen`.

## C4.12: wayfarers

**Why.** Half of all deaths are thirst on the long legs between towns, and the land between towns has no people in
it; the new places are found only by stumbling on them. So: chance meetings that help with both.

**What it is** (`wayfarers` piece, `content/wayfarers.js`, `rules/wayfarers.js`). About one region in three away from
home has someone at a small fire (seen from a way off by its flame), put there when the region is first built:
- a **water-carrier**: water at 2 coin the measure, six measures, then gone;
- a **wandering mapmaker**: for 12 coin, this region and the eight round it drawn on your map, every spring marked
  sweet or foul;
- a **pilgrim**: free, tells you where the nearest thing you have not found lies (a dungeon's stair, a shadow in the
  sky, a place in the water, a door) and marks it;
- a **trapper**: buys hides (3) and bone (2), sells bandages (5);
- rarely, a **lost traveller** who needs two of your water and pays it back in coin and experience.
Once dealt with (all but the trapper) they move on and leave their ashes.

**In play.** A reason to walk toward a distant flame; a way to buy your way across a dry leg; the pilgrim makes the
places of commission 4 findable. The bot buys water from carriers it passes. Bot win rate 30, 27, 20 (77 / 450) with
them, 32, 28, 21 (81) with `NO=wayfarers`: within the noise; the bot rarely passes a fire.

**Commits.** "Wayfarers in the wilds". Switch: `wayfarers` (as regions are built).

## C4.11: no more black screens, and a fuzz that goes everywhere

After Andrew's freeze at Saltholm (C4.10), two things so that a fault like it can neither hide nor strand anyone.
- **A safety net in the view** (`src/view/oops.js`). The frame loop asks for the next frame first, and walking,
  building and drawing each run guarded; so do actions and the panels, and errors anywhere else on the page are
  caught too. Whatever goes wrong, the game keeps running and a note at the top says what happened, with **Copy the
  error** (to send on) and Close. After an error (or in god mode) Menu offers **Rescue: back to the well**, which
  brings the traveller out of wherever they are, any world, to the well at home, at no cost (`R.rescue`). Tested by
  putting the Saltholm fault back: the note appeared, the game ran on, and the rescue brought the traveller home.
- **An explorer fuzz** (`tests/explore.js`, in `node tools/check.js`). Twelve worlds made to have everything; in each,
  eighteen places reached by god mode, one kind at a time (regions, towns, dungeons, the sky, the water, other
  worlds), then 60 steps of random play there as a mortal: every button offered is pressed, every dialog opened and
  one of its options taken, everything the screen asks for each frame is asked for, and the world is saved and
  loaded. About 9,000 steps in 11 seconds; it finds the Saltholm fault at once when it is put back, and found nothing
  else.

**Commits.** "No more black screens: errors are shown and the game runs on; a fuzz that goes everywhere".

## C4.10: fix: talking to a floating town's trader froze the screen

**From Andrew** (god mode, Saltholm): talking to the figure on the floating town froze the screen, and teleporting
anywhere after left it black until the browser was reopened. The talk button looked its trader up among the sky's
places first, and a sea place is not one of them, so drawing the buttons threw an error on every frame. Fixed in
`traderOf` (sky.js): a sky place's trader, else the sea's. The merfolk halls had the same fault. `tests/c4.test.js`
now talks to the raft-master.

**Commits.** "Talking to a floating town's trader no longer freezes the screen".

## C4.9: dungeons in other worlds

**What it is.** Each other world rolls one or two dungeons of its own (any theme, 2 to 4 levels), their stairs in
caves of that world, so another world is worth exploring for itself and not only for the plot's errand. They are
ordinary dungeons in `s.deeps` (with `realm`), built only when reached; god mode jumps into them across the door, and
the goal line from the bottom of one says "Go back through the door, home" and points up the stair.

**Commits.** "Other worlds have dungeons of their own". Switch: `realms` (and `deeps`).

## C4.8: kin of the new places

**What it is.** The two races the brief half-suggested (`kin` piece, `content/kin.js`, `rules/kin.js`):
- **Windborn**: light-boned and feathered at the arms; they **fly by nature** (no wings to borrow, so a world's sky is
  open to them from the start), at 1.6 times the effort of boots, and carry 4 less. +2 DEX, -2 STR.
- **Merrow**: of the sea-people; they **breathe water** (deep water and the places under it are open to them from the
  first step) and need a fifth less to drink, but walk slowly on dry ground. +2 CON, -1 DEX.
- Each is offered, beside the usual races, in about half the worlds that have places in the sky (windborn) or a sea
  (merrow), and never otherwise (32 of 150 test worlds offer one); the first log line says so.

**In play.** A way in to the new places without waiting for the shop or the dungeon, at a price on the ground. Bot
win rate 32, 28, 21 (81 / 450, 18%; it plays them like anyone else).

**Commits.** "Windborn and merrow: kin of the sky and the sea". Switch: `kin` (at creation).

## C4.7: saves kept, a door to see, and the new places measured

**What it is.** Housekeeping after the pieces.
- **Fixtures**: four saves made by v0.14 (the game on main: walked about, in another town, in the locked place, a
  trouble told) and five made inside the new places (down a dungeon, in the sky, flying, under the sea, beyond a
  door) are now in `tests/fixtures/`, so the state test proves Andrew's current game keeps loading, and any later
  format change must keep these loading too. `tools/once/make-fixtures.js` makes the new places' ones.
- **The door** has a model: two stone posts and a lintel, with another sky glowing through (violet going out, pale
  blue coming home). The map marks doors, thrones and cellars.
- **How to play** (Menu) tells of dungeons, the sky, deep water and doors in one paragraph.
- The plot's places inside levels are drawn: a throne for a villain, a black stone, an herb patch, bones at a den, a
  tent for a camp or the lost, and a town's cellar stair.
- `python3 tools/bench.py places` measures a dungeon level, a floating castle, the open sea, a place under it and
  another world; the browser smoke test now visits one of each kind of new place.

**Commits.** "Saves from v0.14 ... kept as fixtures", "Doors you can see, how to play tells of the new places, and the
benchmark measures them".

## C4.6: the plot goes below, above, under the water and beyond

**What it is.** The troubles of commission 3 now use the new places, four new troubles only make sense with them,
and there is one way of finding the way to anywhere.
- **A place role can lie anywhere**: `where` on a plot's place is the land, the bottom of a **dungeon**, the top of a
  **sky place**, the far end of a place **under the water**, or a region **beyond a door**, with weights; only what
  the world has is chosen. The great beast's den is sometimes at the bottom of a dungeon or beyond a door; raiders
  camp in a dungeon or another world; the lost wander beyond a door; the black stone of a curse may stand on a
  floating isle or in another world (its curse falls on the region below, or there); the sickness's herb may grow in
  another world or up in the sky.
- **Four new troubles**:
  - **The king under the hill**: a dungeon of the plot's own (2 to 4 levels), and at its bottom, on a throne,
    something that calls itself king. The elder gives torches and a salve.
  - **The tyrant in the sky**: a floating castle (made for the plot if the world has none), whose lord takes the
    harvest. The elder gives the Cloak of the West Wind: fly up, climb the keep, kill the tyrant, bring its seal.
  - **The drowned cure**: pearl-moss grows only at the back of a sea cave, under the water (only in worlds with a
    sea). The elder gives three draughts of gills and a torch.
  - **Lost beyond the door**: a child went through the old door. Only in worlds with a door, and **every door is
    used**: a door no other trouble reached gets this one, from a town without a trouble of its own.
- **Things promised to maps not yet built** (`rules/route.js`): a plot's site, item or villain at the bottom of a
  dungeon is held (`s.held`) until that level is first built, then put at its far end, with its guard beside it
  (`'mapBuilt'` from areas.js, `'heldPlaced'` back to the plot). Nothing is built early, so the memory budget holds.
- **Routes**: `route(s, goal)` says where to go next from wherever you stand to any place: down a dungeon's stairs, up
  a castle's (flying up from its shadow first), into a sea cave (gills first), through a door, or back out the way you
  came. Each kind of level says how it is entered (`ENTRANCES`). The goal line's direction follows it, so it points to
  the stair, the shadow or the door, never off into the earth.
- **The elder re-equips**: a new traveller who comes back to the giver is given again what the last one was given
  (it lies with the body); otherwise one death in the sky would end the world.
- Places the plot sends you to are a tier gentler than the late-game places you find for yourself, and the plot's
  dungeon has its villain at the bottom instead of the theme's Heart: you are sent there, not drawn there late.
- Water on the way: as for any trouble, sure springs are put along the leg to the place's way in (the stair, the
  shadow, the door) and the elder marks them.

**The bot** now follows routes: to the way in, taking off for a shadow (and flying toward it when rested), drinking
gills before diving, lighting a torch for the dark, following the stairs down and the way back out, drinking from
pools and springs inside, and going back to the giver for wings it has lost. With the trouble forced (`SET=trouble=`,
40 worlds): the tyrant 2, the king 2, the drowned cure 1, lost beyond the door 2. These are much harder journeys than
the land's troubles (the bot mostly dies of thirst on the way, or to the tier 3 and 4 creatures at the top), so
they are rarer as great troubles (weight 1 each against 12 for the rest).

**Tests.** `tests/c4.test.js` follows each new trouble's route leg by leg (teleporting along each leg and taking each
step's action) to its end and checks it wins; `tests/plots.test.js` leaves troubles that are away from the land to it.

**Commits.** "The plot goes below, above, under and beyond". Switch: `plots` (as before).

## C4.5: other worlds

**What it is.** Doors to other worlds (`realms` piece, `content/realms.js`, `rules/realms.js`).
- Rarely (the `doors` setting, 8% by default; 16 of 300 test worlds) a **door of old stone** stands alone in a region
  of the world, and through it lies **another world**: a grid of 2 x 3 to 3 x 4 regions made from **a seed of its
  own**, like home but stranger: about two in three of its regions are countries of its own (generated biomes), and
  half hold something strange (rare regions; home has 15%). It has **one town of its own** (its own people, elder,
  inn and shop). Now and then a world has a second or third door, each to a world of its own.
- Step through and you come out of the other world's door, under another sky. Its map, its directions and its
  dangers are its own; the goal line says "Go back through the door, home" when what you need is at home. Step back
  through to come home. A traveller who dies there leaves their body there; the next one sets out from the well at
  home as always. Saves made on the far side load on the far side.
- **How it works**: while you are in another world its sketch and seed stand in `s.world` and `s.seed`, and its
  regions are named after it (`o1:r2_0`), so every rule about regions (land, borders, rivers, roads, creatures,
  towns, the view, the map) works there unchanged and nothing collides with home. `setRealm`, `withRealm` and
  `enterRealm` in areas.js swap the two; nothing else knows. The plot uses every door (next entry).

**Memory.** Only what is touched is made: a fresh world with a door saves in 76 KB instead of 61 (the far side's
arrival region, its neighbours and its town); walking every region of the other world brings it to 116 KB, and far
maps there are packed like any others, so the heap stays near where it was (1.4 MB for the new world either way).
The other world never doubles the cost of the game.

**Shared bricks.** `OBJECTIVES` in hooks.js (a goal in another world goes by its door; the plots and the old story
both ask it), `realmOf(s, area)`, `regionRec`; `sketchOf` now answers safely for a region of another world.

**Choices made without asking.** Other worlds share home's year, god and lost people (each is one per state and
swapping them would reach into many pieces); they are stranger through their countries and rare regions. They have
no dungeons, sky places or doors of their own yet: easy to add, since those pieces only need to run for the far
side's regions. Another world's town has no trouble of its own (the plot decides what happens there). The jump list
has every region of every other world and each door.

**Commits.** "Doors to other worlds". Switch: `realms` (at creation).

## C4.4: the sea, lakes, and under the water

**What it is.** Real water, and places on it and under it (`sea` piece, `content/sea.js`, `rules/sea.js`).
- **How seas fit the region grid**: a sea is whole regions. Before any land is made, a world that has a sea (the
  `sea` setting, 40% by default) turns a patch of 2 to 4 neighbouring regions in the far country into the new biome
  **Open Sea**. Because biomes already blend within six tiles of a border, the land next to a sea turns to shallows
  and marsh at the coast on its own. When a sea region is built, everything two tiles or more from high ground becomes
  **deep water**, so hills and mountains stand out of it as islands; the outermost ring stays shallow, so a
  neighbour's river or road is never cut off. A sea region that would have no fresh water gets a rock with a
  rain-pool in the middle. Small worlds (all regions next to home) have no sea, so the story's places never fall in
  it. **Lakes** come anyway: about one region in four with sweet water has one, deep in the middle with a wadeable
  margin of sweet water.
- **Deep water** is a ground of its own (`DEEP`), drawn as water: no one walks on it without a **coracle** (a round
  hide boat you carry, weight 5: the cost is hauling it over land), a way to **breathe water** (a **Diving Helm**, worn
  as a tool, or a **Draught of Gills**, 12 hours), or wings. Walking along the bottom is twice as slow as paddling.
  With no way to breathe, under the water or swimming in deep water, you lose 3 health an hour and can drown (a new
  cause of death). The town nearest the sea sells a coracle and two draughts of gills; the Journal says so.
- **Places**: on the water a **floating town** (one per sea: boats lashed together, a raft-master who sells helms,
  gills and boats, and a bed) and the masts of **wrecks**; under it **merfolk halls** (they trade, and lend a bed),
  **sea caves** (their mouths on the shore, two dark levels of eels, a prize at the bottom), sunken **wrecks** (the
  captain's strongbox) and, in some lakes, a **drowned shrine**. Under-water levels have their own look (blue or green
  water instead of a ceiling); the floating town is drawn on the sea.

**In play.** Nothing sends you to sea yet (the plot will). Bot win rates: see the end of the commission (the bot
never needs deep water, and no story place stands in a sea).

**Shared bricks.** `DEEP` and `s.player.swims` (kept up to date on every action, so `passable` stays cheap); `LEVELS`
is now keyed by the kind of level (`LEVELS.deep`, `LEVELS.sea`); SKETCHERS now get the world settings; the dungeons'
layouts are exported and reused under the sea; the cloud city's trader code serves any trader site.

**Choices made without asking.** The floating town is a level reached from the water, with a trader, not a full town
with an elder: towns stand on a block of land, and a sea town of that kind can come later. No merfolk race yet (it
needs a place in the roster, and is best added with a plot that wants it). Creatures never step onto deep water, so
a boat is safe from all but what lives in the places.

**Commits.** With the sky: "The sky and the sea". Switch: `sea` (at creation).

## C4.3: the sky

**What it is.** Flying, and places that float above the world (`sky` piece, `content/sky.js`, `rules/sky.js`).
- **Ways to fly**, never rolled as ordinary finds: **Boots of the Updraft** (hard work), the **Cloak of the West
  Wind** (and warmer), a **Flying Carpet** (easier, and carries more) and a **Griffin's Bridle** (a tame griffin does
  the work: the easiest). Anything with the new stat `fly` works, so a race or a god could give it later.
- **Flying** ("Take to the air", outdoors): every kind of ground, river, marsh or mountain, costs the same short time,
  and nothing on the ground can reach you; you see further and survey wider. But each tile costs stamina (times the
  item's `flyEffort`), it is 4 colder an hour and 1.2 times as thirsty up there, a storm throws you down (2 to 6
  damage), below 8 stamina you must land, and aloft you can do nothing but look about: drinking, searching, gathering,
  fires, sleep and towns all need the ground. Water, shelter and every place worth finding stay on the ground, so
  flying is a fast, expensive way between them, not a way round the game. The view lifts you 28 metres while aloft.
- **Places in the sky**, in about one world in four (the world setting), one to three of them over the far country:
  a **drifting isle** (ruins to search, a rain-pool), a **floating castle** (three levels: the bailey, then up the
  keep to its lord, a tier 4 elder, and its treasure, with a Griffin's Bridle), a **cloud city** (people: the
  windwright trades and has a bed for the night) and, now and then, a **low moon** (two levels down into its craters,
  very cold, everything weighs less, tier 4 and 5 creatures, and an artifact of its own at the bottom).
  Each hangs high over a **shadow** on the ground "though there is no cloud to cast it", and is drawn up there, seen
  from far off. Fly over the shadow and up. On the place, the edge of the island is open air (a new ground,
  `VOID`, that nothing walks on and the view does not draw); its creatures start at tier 3. You leave from the landing:
  fly down, or, if you have lost your way of flying, jump (a long fall: six tenths of your health).
- **A world with sky places always has a way to fly within reach**: Boots of the Updraft in one town's shop (half
  the time; the Journal says so), or with the deepest dungeon's prize. So the sky is late-game: money or a dungeon
  first.

**In play.** Nothing sends you up yet (the plot will). Bot win rate unchanged (see the numbers at the end of the
commission). The floating places cost one draw call each outdoors, only in the regions that have them.

**Shared bricks.** `COSTS` (a piece changes what a step costs: flying), `LOOKS` (a piece's levels' looks for the
view, including a title), the terrain `VOID` (open air), `traderOf` / a `trader` site any piece's level can hold
(the sea's will use it), and the view now draws any level with `look.void` as an island: slabs where you can stand,
rock hanging under them, sky all round.

**Choices made without asking.** No flying race yet (a race needs names, a text and its place in the roster; it can
come with the plot that needs it). Flying is not allowed in storms, and a storm that starts while you are aloft
throws you down, which is the main brake on it. Sky places are areas reached from a site, like dungeons, rather than
regions of their own: a floating island is smaller than a region and needs no borders.

**Commits.** With the sea: "The sky and the sea". Switch: `sky` (at creation).

## C4.2: dungeons, and the memory to hold them

**What it is.** Angband-style dungeons below the world (`deeps` piece, `content/deeps.js`, `rules/deeps.js`).
- A world rolls its dungeons when it is made: about one region in two has one (a few have two, the world setting
  scales it), and about a third of towns have a **cellar stair**. Each has a **theme**, a name and a depth of 1 to 4
  levels (the setting caps it). Six themes, each with its own layout, creatures and dangers:
  **old mine** (long timbered drifts, brutes and hounds, traps), **crypt** (rooms and corridors, wights, many traps,
  bone), **flooded cistern** (pillared halls in black water: slow and cold, serpents, pools to drink),
  **fungus cavern** (open caverns that glow, so no light is needed; herbs, and water drains slower),
  **dwarf-hold** (square halls cut true, tier 2 from the start, the most traps and coin), and **warren** (gnawed
  caves crowded with hounds).
- The stair is put in a cave or a ruin (or a new cave of its own) when that region is first built, or against a house
  wall in a town. Standing on it: "Go down into the Gnawed Ways". A dark dungeon needs a light, as the locked place
  does.
- **Deeper is harder and richer**: creatures gain about a tier every level and a half (to tier 8 at most), each level
  has a store-room or two whose items are finer the deeper they lie, and the bottom has the **Heart** (an elder of the
  theme, guarding its prize) and a prize room: coin, a superb item and, in the deepest dungeon of the world, a
  **named artifact of its own** (a fourth, made for the deep).
- **The locked place fits in**: it keeps its own generator and story, but its levels share the rest: the jump list,
  the odd levels, the look, the stair actions. The **odd levels** of commission 1 (flooded, ossuary, archive,
  sleepers) now turn up on any dungeon's levels too (30% of levels above the bottom).
- **Memory.** Levels are built the first time you reach them, from their own stream, so an unwalked dungeon costs a
  few numbers. And maps away from the traveller are kept **packed** in memory, as saves already pack them: only the
  map you are in, the regions round it, their towns and the level above you are kept as plain lists
  (`coolDown` in areas.js, `rules/grids.js`); anything that asks for a far map through `mapOf`, `buildArea` or
  `ensureRegion` gets it unpacked.

**Numbers** (node, `--expose-gc`; a 7 x 7 world, every region visited and every dungeon level walked by god mode):

| | areas | levels | heap, far maps packed | heap, all unpacked | save |
| --- | --- | --- | --- | --- | --- |
| usual dungeons | 116 | 61 | 6.5 MB | 9.4 MB | 334 KB |
| four times as many, 16 deep | 277 | 222 | 11.3 MB | 19.7 MB | 617 KB |

**How deep can a dungeon go?** One dungeon walked to the bottom: each level takes 0.4 to 2 ms to build, adds about
2.1 KB to the save and 34 KB to the heap (packed). 200 levels: 483 KB save, 7 MB heap, 44 ms to load; 500 levels:
1.1 MB save, 17 MB heap, 128 ms to load. The save is the limit that bites first (browser storage holds about 5 MB),
so about 1000 walked levels in all; I keep ordinary dungeons to 1 to 4 and plot dungeons to 4 to 7, for play, not
memory. Two scaling bugs found by measuring: creatures per level and their tier grew without end (now capped at four
extra and tier 8), and creature ids could collide between dungeons past level 10.

**In play.** Dungeons are optional: nothing sends you down yet (the plot will, in a later entry). Bot win rate with
every piece on, sets 5 / 1000 / 2000: 30, 27, 30 (87 / 450, 19%), unchanged. **Frame cost**: none outdoors (one
more cave in some regions); a level is drawn like the locked place, about the same draw calls.

**Shared bricks.** `LEVELS` in hooks.js (the stair actions for levels a piece owns); `levelLook(s)` and `isLevel(s)`
(the view draws any level from its look: stone, floor, glow, background); `levelTitle(s)`; `applyQuirk` and
`rollQuirk` exported from floors.js; `makeArtifact` from artifacts.js; `freezeMap`/`thawMap`/`coolDown`; each held
thing a plot leaves in a dungeon goes in `d.held` and is placed when its level is built (used in a later entry).

**Choices made without asking.** No new creature forms (the view would need models): each theme names the four
forms its own way (Tunnel Brute, Crypt Wight, Spore Hound), with an elder Heart at the bottom. The locked place is
not moved into `s.deeps`: its story and its old saves depend on its ids; it is listed beside the dungeons instead.
Levels alternate where you arrive (an end on odd levels, anywhere on even), so a level is crossed, not just entered.

**Commits.** "Dungeons below the world: six kinds, deeper and richer, and far maps packed away". Switch: `deeps`
(at creation).

## C4.1: god mode and world settings

**What it is.** The two testing tools the brief asked for first.
- **God mode**, a checkbox at the top of the Tinker panel (Menu). The traveller is unseen by creatures (they never
  start a fight), never thirsts, freezes, tires or bleeds, walks through walls, carries anything, sees in the dark,
  steps over traps, opens any locked door, and counts as flying and breathing water for the pieces still to come.
  While it is on, the Tinker panel has a **jump list** (every region by country and position, every town, and every
  place later pieces add: dungeon levels, sky places, sea places, other worlds), and **a tap on the world map** jumps
  to the tapped tile. The clock line says "God mode" while it is on. A world that has ever used it is marked for good
  (`s.cheated`, saved): the end screen says the win or loss does not count, and the Journal notes it.
- **World settings**: "New world" now opens a small screen with the seed and a folded-away "World settings" (closed by
  default, so an ordinary new world is one more tap): size, which races and classes may appear and how many, how many
  other towns, dungeons (none, few, usual, many) and how deep, how often sky places, a sea and doors to other worlds
  appear (and how many doors), and which great trouble. They are plain settings, `newGame(seed, off, set)`, kept in
  `s.gen` only where they differ from the defaults (`content/worldset.js`), so ordinary worlds store nothing and are
  unchanged. The playtest takes them too: `SET=sky=1,doors=1,size=3x3 node tests/playtest.js 50`.

**Shared bricks.** `PLACES` in hooks.js (a piece adds the places god mode can jump to); `settings`, `genOf(s)` and
`parseSet` in `rules/worldset.js`; TUNERS and `'worldBorn'` now receive the settings. A test file of its own for this
commission, `tests/c4.test.js`.

**Choices made without asking.** God mode is a state flag, not a Tinker switch in `s.off`, because it must be marked
on the world when used and switches are not. Settings the later pieces read (dungeons, depth, sky, sea, doors) are in
the screen from the start; each piece honours its own as it arrives. The size setting keeps a world at least 2 x 3,
so the story's places fit. The new world screen remembers its choices until the page is reloaded.

**Commits.** "God mode and world settings: test any place, make any world". Switch: none (testing tools).

---

# Commission 3

## Summary

Eight entries, in the order Andrew asked: the phone budget first, then worlds of any size, many towns and many plots,
crafting and trade, a little light and weather, and two small things of my own. Every check passes, old saves load
(no `VERSION` bump was needed: every new field is optional), and the bot wins more often than before.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C3.1 | Performance meter, graphics quality (Low / Medium / High), cheaper trees and ground, saves a third the size | (view, save) | pearl |
| C3.2 | Worlds of varying size, 2 x 3 to 7 x 7, odd shapes included | `worldsize` | pearl |
| C3.3 | More towns: one to five others, each with its own people, culture, shop and streets | `moretowns` | pearl |
| C3.4 | Many plots: a great trouble that decides how the world is won (relic, beast, curse, sickness, cult, siege), and other towns' troubles (captive, lost, feud, caravan, theft...), linked | `plots` | pearl |
| C3.5 | Crafting: hide, bone, salvage and herbs into waterskins, torches, bandages, a fur cloak, a shelter | `crafting` | pearl |
| C3.6 | Trade between towns: goods cheap where made, dear elsewhere, moved by the year | `trade` | pearl, if people trade |
| C3.7 | Light, sky and weather: shaded sky, sun and moon, ground grain, rain and snow; eyes show temper | (view) | maybe-to-pearl |
| C3.8 | Townsfolk tell of other towns' troubles; the dead keep their materials | `plots`, `crafting` | small |
| C3.9 | After Andrew's phone numbers: the meter shows work per frame; crossing a border is built over many frames, no hitch | (view) | pearl |

**Performance, before and after** (`tools/bench.py`, software renderer at 412 x 915, three seeds; slow in absolute
terms, comparable across rows):

| | build ms (border hitch) | draw calls | triangles | frame ms | save, fresh world |
| --- | --- | --- | --- | --- | --- |
| before (one setting) | 156 | 123 | 355,691 | 180 | 107 KB |
| after, High | 141 | 89 | 282,865 | 156 | 59 KB |
| after, Medium (default) | 74 | 83 | 150,193 | 105 | 59 KB |
| after, Low | 44 | 70 | 80,974 | 60 | 59 KB |

The fresh-world save grew from 36 KB (after C3.1's packing) to 59 KB because worlds now build more regions at
creation for their towns and plots; a fully explored 7 x 7 world saves in about 160 KB, against a few MB allowed.
The sky, grain and weather of C3.7 cost three draw calls and nothing measurable in frame time. **Andrew: turn on
Menu, Settings, "Show the performance meter" on the Pixel 9 and send the numbers**, on Medium and on High; that is
the real budget, and I could not measure it.

**Bot win rate** (`node tests/playtest.js 150`, every piece on), sets 5 / 1000 / 2000: 28, 27, 31 (86 / 450, 19%),
against 53 / 450 (12%) at the start of the commission. The floor was 8%. The rise is the plots: a great trouble other
than the relic (a curse, a sickness) is usually a shorter journey than key, locked place and beacon, and the bot
wins 10% of relic worlds as before. The bot now plays any great trouble, makes things, and trades a little.

**My three best.**
1. **Many plots (C3.4)**: a world is about something different each time, the old story is a third of the game, and
   the other towns have a reason to be visited. It is also built so that a new plot is mostly data.
2. **The performance meter and quality setting (C3.1)**: it turns "runs comfortably" into numbers, made the default
   twice as cheap, and every later piece was measured against it.
3. **Crafting (C3.5)**: small, and it ties fights and searches to staying alive; a shelter in the right place
   changes a long leg.

**What I would do next.**
1. Measure on the Pixel 9 and set the default quality from the numbers; if Medium is comfortable, try a longer view.
2. Teach the bot side troubles and trade runs, so the playtest measures the whole game, not just the great trouble.
3. Balance the great troubles against each other (the curse is won 37% of the time, the cult 7%), and add a few more
   (a dragon's hoard to buy back, a flood, a lost caravan), now that a plot is mostly data.
4. Done in C3.9: crossing a border no longer hitches.
5. Textures on walls and buildings, from the same cheap pattern as the ground's grain; people who travel the roads
   between towns (caravans you can meet).
6. When merging to main as v0.14, a CHANGELOG row (I left CHANGELOG.md alone, as the earlier commissions did until
   their merge): "The third commission. A performance meter and graphics quality; worlds from 2 x 3 to 7 x 7; up to
   six towns; a great trouble per world (relic, beast, curse, sickness, cult, siege) and side troubles in other
   towns; crafting; trade between towns; a shaded sky and weather. See `JOURNAL.md`."

**Order.** As recommended. "Any number of towns" came before plots (C3.3 before C3.4), as my earlier note said it
should; crafting before trade, so materials could be sold.

---

Newest entry first. Performance numbers are from `tools/bench.py` (a real browser on a software renderer at 412 x 915,
seeds 11 / 222 / 3333): slow in absolute terms, but comparable before and after. Bot win rates from
`node tests/playtest.js 150`, seed sets 5 / 1000 / 2000 unless stated.

## C3.9: margin on the phone: the meter shows the work, and borders no longer hitch

**From Andrew's phone** (Pixel 11 XL, High and Medium): 60 fps, 16.7 ms a frame, worst 19 ms, 103 / 28 draw calls,
281k / 148k triangles, a scene build of 94 / 104 ms, a 31 KB save, 15 MB of heap. He plays on High without trouble.

**What it showed.** Both settings sit exactly on the screen's 60 frames a second, so the frame time cannot show the
margin: the phone waits for the screen either way. The one real cost is the build: crossing a border froze the game
for about a tenth of a second (six frames).

**What changed.**
- The meter now shows **work**: the milliseconds each frame actually spends (moving, the rules, handing the scene to
  the GPU), as a share of the frame, and the worst of the last half second. That is the margin. (The GPU's own time is
  not visible to the page; if the work is low and the frame rate still drops, that is where the time went.) After a
  build it also shows its parts (land, ground, trees, places), or for a build spread over frames, its total, how many
  frames it took and the most any one frame spent on it.
- **Crossing a border no longer hitches.** The old land is the right land for a moment: the new region lay in its
  margin. So it stays on screen, moved one region over, while the new land is built a few milliseconds a frame (at
  most 5 ms of work a frame, `BUILD_BUDGET` in run.js) and swapped in when done (`buildStaticSoon` / `stepBuild` in
  scene.js; the land build is now a generator, `buildLand`, that pauses every few rows). The swap cannot be seen. On
  the test machine a crossing used to stop one frame for 74 ms (Medium) or 141 ms (High); now it is spread over 17 or
  30 frames, none spending more than 6 ms on it. Entering a town or the locked place, loading and changing quality
  still build at once (they change the scene anyway).
- The ground mesh is built directly instead of through three's PlaneGeometry, with no unused normals and nothing to
  rotate afterwards, which also made the whole build about a quarter faster.

**For Andrew to check:** with the meter on, the second line should read a few milliseconds of work (a few percent of
the frame) while walking, and crossing a border should no longer show a long worst frame.

**Commits.** "No hitch at borders, and the meter shows the work each frame". No switch: the view.

## C3.8: word of other towns' troubles, and what the dead carried

Two small things of my own. **Townsfolk talk of other towns' troubles** you have not heard yet ("Have you been to
Greyby? They have trouble there: the cult, they say.") and the town goes on your map, so the side troubles of C3.4
find you instead of waiting to be stumbled on. A new hook, `RUMOURS` in hooks.js, lets any piece add a rumour.
**Materials and trade goods now lie with a fallen traveller's body**, with their coin and gear, and the next
traveller takes them up when they find it (C3.5 had them lost). Bot unchanged. Switches: `plots`, `crafting`.

## C3.7: light, sky and weather

**What it is.** Small visual gains, all behind the quality setting (none on Low):
- **A sky** that darkens toward the top instead of one flat colour, meeting the fog exactly at the horizon, with a
  **sun** crossing it by day and a pale **moon** by night (hidden in a storm).
- **Grain on the ground**: a soft speckle every six metres, so near ground reads as ground and you can feel yourself
  move over flat country.
- **Weather you can see**: rain, snow, hail, dust, ash or falling stars while a storm blows, chosen from the storm's
  name (a blizzard snows, a dust storm blows dust sideways), 700 on Medium and 1600 on High, falling round you.
- **Creatures' eyes show their temper**: red hunts you, orange guards its ground, yellow keeps to itself, green will
  not fight. Told in How to play.

**Cost, measured** (`tools/bench.py medium-plain medium`, same build and worlds): 80 to 83 draw calls, 149,849 to
150,193 triangles, frame time within the noise (120.7 ms plain, 115.8 ms with them, on the software renderer). The
storm's points are one draw call updated in JavaScript.

**Commits.** "Light, sky and weather". No switch: it is the view, under Settings.

**Choices made without asking.** No real lighting changes (shadows, fog colour shifts) and no textures on walls or
buildings yet: the grain shows how cheap a texture is, and walls could take one next. Weather particles use plain
random numbers in the view, which is allowed there (the rules never see them).

**Verdict: maybe-to-pearl.** Modest, as asked; the snow in particular changes how a blizzard feels.

## C3.6: trade between towns

**What it is.** Every town's shop now has a **Market** of six trade goods: furs, salt, timber, iron tools, cloth and
remedies. A town sells cheap (about 0.6 of the price) what its country or its people make, and pays dear (about 1.45)
for what they do not: furs where the nights are cold, salt where there are salt pans or hot days, timber in wooded
country or where the people burn charcoal, tools in the hills or from smiths, cloth from weavers or sheep hills,
remedies from herbalists or flower meadows. Each town's prices wander 15% from the seed, and the year moves some (a
hard winter makes furs 1.6 times as dear, a drought remedies 1.4). The merchant tells you where the town's own goods
fetch the most. Goods weigh something (timber 2, furs 1, remedies 0.3), so a trade run is a choice against water.
Materials from crafting sell in every town.

**In play.** Coin now has a use besides the shop's gear, and more ways to earn it: carry five furs bought at 5 from
a cold-country town to a warm one that pays 11, sell the hides and bone of your kills, and the side troubles' pay.
In 15 test worlds, at least 10 have a trade worth making between their towns. Bot win rate unchanged (30, 28, 30):
it sells spare materials and goods the town does not make, and buys a little of what it does, but it only visits the
story's town, so it never completes a run.

**Commits.** "Trade between towns". Switch: `trade` (in play).

**Choices made without asking.** Prices are worked out when asked, not stored: they follow the town's culture and the
year with nothing to migrate. Only what each town has left of its own goods is stored (`t.goods`, from the seed the
first time you ask). A town that does not make a good never sells it, so goods move one way, from where they are
made to where they are wanted.

**Verdict: pearl, if people trade.** It needs the other towns to be worth walking to, which the side troubles give.

## C3.5: crafting

**What it is.** The land now gives materials, carried in the pack: **hide** and **bone** from what you kill (a hound
leaves a hide, a brute a hide and a bone, a wight two bones, a serpent a hide; more from a tier 3 creature),
**salvage** (cloth, cord, pitch) from searching ruins and caches, bone from caves, and **herbs** half the time you
gather wood. Wood is your fuel. Pack has a **Make** list, survival first:
- Waterskin (2 hide): 3 more water. Hide boots (2 hide). Fur cloak (3 hide, 1 bone): the cold bites half as hard.
- Torch (1 wood, 1 salvage): light for 8 hours, enough for the locked place without a lantern.
- Bandages (1 herb, 1 salvage): 6 health, in a fight too. Healing salve (2 herbs, 1 wood). Warming draught (1 herb, 1 wood).
- Bone spear (2 bone, 1 wood).
- Shelter (3 wood, 1 hide): a hide-roofed lean-to where you stand, drawn in the land, that shelters you from storms
  and lets you sleep, for good. A shelter on the road is a camp you never have to carry.

**In play.** Fights now pay in something useful, ruins in more than a chance of an item, and a long leg can be
broken with a shelter. Bot win rate, sets 5 / 1000 / 2000: 30, 28, 30 (88 / 450, 20%); with `NO=crafting` 26, 24,
34 (84). The bot makes waterskins first, then a fur cloak, a torch when it has no light, and bandages, and uses
bandages like salves.

**Commits.** "Crafting". Switch: `crafting` (in play).

**Shared bricks.** `WEIGHTS` in hooks.js (anything else the traveller carries that weighs something); `use.light` on a
consumable (hours of light); a `shelter` site counts as shelter; `emit` is on the Rules object for tests.

**Choices made without asking.** Materials are counts (`s.player.mats`), not items, so the pack does not fill with
forty hides. They are lost when a traveller dies (the body keeps its items, coin and water, not its materials): a
small loss, and it keeps depots simple. Wood stays fuel rather than becoming a material of its own, so a recipe
that needs wood competes with your fires, which is the point.

**Verdict: pearl.** Small, and it ties fighting and searching to surviving.

## C3.4: many plots

**What it is.** The story is no longer always the relic. Every world now has one **great trouble**, told by the elder
of the story's town, and finishing it wins the world with an ending that fits it. It is one of six: the old story of
the relic (a third of worlds), a great beast, a curse on the land, a sickness, a cult, or a siege. Each of the other
towns may have a **trouble of its own** (one to three in a world), told by its elder when you walk in, which you can
take up or leave and which pays in coin: someone held captive by raiders, someone lost in the wild, a feud between two
towns, a caravan's bales to carry before a day, something stolen, and the kinds that can also be great troubles.

What each asks:
- **The great beast**: kill it in its den, bring its horn home.
- **Held captive**: kill the raiders at their camp, free the captive, lead them home.
- **Lost in the wild**: find them, share two measures of water, lead them home.
- **The curse**: take the blessed salt from the elder, pour it on the black stone; while the stone stands, its whole
  country is cursed (the cold bites harder, water runs out faster).
- **The sickness**: gather feverwort far away, bring it to the healer's town.
- **The feud**: hear the other town, then choose: side with one (the other will barely deal with you, and sells at
  1.6 times the price), or find the old boundary charter in a ruin and make peace (both sell to you for less).
- **The caravan**: carry heavy bales to another town by a set day, or they are worthless.
- **The cult**: kill its leader at the cult's camp, bring the sigil.
- **The siege**: kill the captain camped under the town; the warband scatters.
- **Something stolen**: kill the thief, bring back the town's bell.

**Links between plots.** When a world has a sickness and a great beast, the cure is in the beast's hoard 60% of the
time (the elder says so). A feud sets one town against you for good. Finishing a side trouble tells you of the next
town's trouble a third of the time. In a world whose great trouble is not the relic, the elder tells the relic's
story on your second talk, and carrying it home pays 60 coin instead of winning.

**In play.** The top panel follows the great trouble; Menu has a **Troubles** list with every trouble you know of
and a Follow button. The new places (a den with bones at its mouth, raiders' tents with a fire, a lean-to, a black
standing stone, a herb patch, a siege camp) are drawn and mapped, and told as you reach them. Elders mark the places
and the sure springs on the way; the great trouble gets an old road, as the relic's story does.

**Bot win rate**, sets 5 / 1000 / 2000: 26, 24, 34 (84 / 450, 19%), against 44 before. The bot plays the great
trouble whatever it is (`plotGoal`), which the curse and sickness make easier than the relic: the curse wins 37% of
its worlds, the relic 10%, the cult 7%. It never takes up side troubles.

**Commits.** "Many plots". Switch: `plots` (at creation: the relic's story alone).

**How it works.** `src/content/plots.js` describes each plot as **roles** (a place with a kind of site, a creature or
a few, a person, an item, a town, a curse) and **steps** (`talk`, `kill`, `take`, `bring`, `free`, `lead`, `use`,
`choose`), with branches after a choice. `src/rules/plots.js` knows how to place each kind of role and how each kind
of step is done; a new plot that uses them is only data. Plot state is `s.plots` (each with `step`, `roles`, `known`,
`done`), `s.track` and `s.curses`; old saves have none and play the relic as before. quest.js cannot import plots.js
(it would be a cycle), so plots.js fills `PLOT_HOOKS` in quest.js (the story town's talk, the goal line, whether the
relic wins). `tests/plots.test.js` plays every plot of 120 worlds to its end.

**Choices made without asking.**
- The old story stays in every world: many pieces hang off the locked place and the relic (odd levels, relic natures,
  the vault's artifact), and it gives a world with another great trouble a second, optional journey.
- The great trouble's places keep to the ring of regions round home, as the relic's chain does. With them up to two
  regions out, in danger-2 country, the bot won 14 / 150; with the ring, 21. Side troubles may go further.
- The great beast, the cult's leader and the siege's captain are tier 2 elders, not tier 3: at tier 3 the bot won 1
  beast world in 30.
- Water for every plot: sure springs every seven tiles from the asking town to each place, marked when the elder
  tells you. Without them thirst killed the bot on almost every plot leg.
- Side troubles pay 20 to 45 coin and 60 experience; coin will have more uses with the economy (next).

**Verdict: pearl.** It changes what a world is about. The relic is now a third of the game, and the other troubles
make the other towns matter.

## C3.3: more towns

**What it is.** A world now has other towns besides the town of the story: one more for about every four or five
regions (one to five), never at home and never two in one region. Each is made the same way as the first: its own
name, elder and merchant, a shop, a size from hamlet to city with its own services and lessons, its own culture
(traders, smiths, herbalists...) and its own streets. You walk into it from any side like the first. Its elder has
news and, until you have heard the story, sends you to the town that knows what the land needs, and marks it.

**In play.** The far country has somewhere to go: a bed, a shop and a healer two regions from the story's town. Bot
does not visit them, but the extra towns' shops roll items from the play stream, which reshuffles later dice: sets
5 / 1000 / 2000 give 14, 12, 18 (44 / 450, 10%), against 53 before; within the swing between seed sets, and above the
floor. This is the ground for the plots (next).

**Commits.** "More towns". Switch: `moretowns` (at creation).

**How it works.** `s.town` stays the story's town (area `'town'`); the others are in `s.towns`, each with an `id`
(`t_<region>`, also its area id) and `area` (its region). `curTown(s)` is the town you are in (or the one in your
region); the shop, inn, elder, services and the cultures' talk all use it. `withTown(s, t, fn)` runs code written for
the one town with `s.town` (and `s.townCulture`) standing for another, which is how a new town gets its size,
services, culture (`TOWN_MAKERS` in hooks.js) and streets without copying any of that code. Extra towns' random
streams carry their id, so the story town's streets are unchanged in every existing world. The view draws every town
among the nine regions and lets you walk into the one in your region (`V.townId`).

**Choices made without asking.** An elder of another town does not tell the story; the story belongs to the first
town. A new town never stands within seven tiles of the beast with the key or a lair's keeper.

**Verdict: pearl.** A prerequisite that is also a feature.

## C3.2: worlds of varying size

**What it is.** The number of regions across and down is now rolled from the seed: a small world (2 or 3 by 3), an
ordinary one (3 or 4 each way), a long one (2 or 3 by 5 to 7, either way round), a broad one (4 or 5 by 4 to 6) or,
rarely, a vast one (6 or 7 each way). A 4 x 7 world is as likely as a 5 x 5. At most 49 regions. The rare wide year
still makes exactly 5 x 5. The world's shape is told at the start (unless it is ordinary) and listed in the Journal.

**In play.** Small worlds put the far country a step away; long and vast ones have land beyond the story to wander
into, with its lairs, rare countries and the far artifact (always in the farthest region). Bot win rate, sets 5 / 1000
/ 2000: 20, 18, 15 (53 / 450, 12%); with `NO=worldsize` 20, 19, 11 (50 / 450).

**Budget.** Drawing costs the same in any size of world: only the player's region and its eight neighbours are ever
built for the view. What grows is the save, with what you explore: a 7 x 7 world with every region visited saves in
162 KB (it would have been about 500 KB before C3.1's packing). Making a 7 x 7 world takes 50 ms in Node.

**Commits.** "Worlds of varying size". Switch: `worldsize` (at creation; off gives the old 3 x 3).

**Shared brick.** `TUNERS` in hooks.js: functions run in `newGame` after the year sets the tuning numbers and before
the world is sketched. `s.world.shape` names the shape (optional).

**Choices made without asking.**
- The first try let the plot's chain of regions (town, key, locked place, destination) wander away from home in large
  worlds, into regions of danger 2 and 3: the bot's win rate fell to 22 / 450 (5%). The chain now keeps to the ring of
  regions round home where it can, as it always did in a 3 x 3 world, and the win rate came back. Plots that go
  further afield are for C3.3.
- No world is narrower than 2 regions, so a region never borders itself.
- The artifacts and rare-region tests no longer assume every region is built at creation; in a large world a region
  is built (and its artifact placed) when you first get near.
- Errands at the inn now build the regions round the town if they are not yet built, and try a few times before
  saying there is no work: in a large world the first errand rolled could point into an unbuilt region.
  `ensureRegion(s, cx, cy)` (areas.js) builds any region on demand.

**Verdict: pearl.** Cheap, and every world now has a different map.

## C3.1: a performance meter, a quality setting, and a cheaper game

**What it is.** Menu now has a **Settings** section, kept per device rather than per run:
- **Graphics quality**, Low / Medium (the default) / High. It sets the screen resolution (1x, 1.5x, 2x pixels), edge
  smoothing (off on Low, applied on the next page load), how much of the neighbouring land is drawn (12 / 17 / 22 tiles
  round the region), how fine the ground is, and how many trees and rocks stand in it. Fog by day never reaches past
  the land that is drawn, so Low looks hazier rather than cut off.
- **Show the performance meter**: a small box in the bottom-left corner with frames per second, the average and worst
  frame time over the last half second, draw calls, triangles, how long the last scene build took (the hitch when you
  cross a border), the save's size and, in Chrome, the memory in use. Andrew can read it off his phone and send it.

**What it costs, measured** (`tools/bench.py`; the save is a fresh world plus its eight neighbours):

| | build ms | draw calls | triangles | frame ms (software) | save |
| --- | --- | --- | --- | --- | --- |
| before | 156 | 123 | 355,691 | 180 | 107 KB |
| after, High | 147 | 123 | 285,685 | 160 | 36 KB |
| after, Medium | 68 | 105 | 155,935 | 106 | 36 KB |
| after, Low | 54 | 89 | 86,934 | 76 | 36 KB |

The largest save in the state test (every region of every test world) went from 266 KB to 85 KB.

**Where the cost was.** Half the triangles were trees: ten thousand cones of 18 triangles each, of which only 6 can be
seen (the base is never visible, and six more were degenerate slivers at the tip). Trees are now 6-triangle cones.
The other half is the ground: two height grids, fine and coarse. Building the land was mostly colouring the ground,
which checked every spring in view for every vertex; springs are now bucketed by tile. The coarse grid no longer
computes heights under the fine one. The save was mostly three grids per region (ground, height, seen) written as
lists of 1296 numbers; they are now written as a short run-length text (`packGrid` in save.js). Old saves load as
they are; no version bump was needed because the state in memory is unchanged.

**Commits.** "Performance meter, graphics quality, smaller saves". No switch: it is the view and the save format.

**Choices made without asking.**
- Medium is the default, not High: a Pixel 9 can likely run High, but the meter will say, and Medium is a safe
  first impression on any phone.
- Rocks and trees roll the same dice at every quality, so a tree that is drawn on Low stands in the same place on High.
- The smoke test now turns the meter on, switches to Low, reads the meter, and switches back.
- `tools/bench.py` is the measuring stick for the rest of this commission (`CHROME=` picks a browser, as in the smoke
  test).

**Verdict: pearl.** It makes the phone budget a number.

---

# Commission 2

## Summary

Twelve entries: Andrew's six asks first, then my own. Every check passes; the bot still wins.

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| C2.1 | Open towns: no Enter or Leave buttons, most towns unwalled, walled ones with several gates | (change) | pearl |
| C2.2 | Town life: hamlet to city, generated streets, healer, temple, trainer, smith, mapmaker, stable, townsfolk with rumours, graveyards | `townlife` | pearl |
| C2.3 | Many races and classes: 2 to 12 races and 8 to 20 classes per world, 45 hybrids, fight moves, kill gains | `roster` | pearl |
| C2.4 | The plot across the world: town, key, locked place and destination in a chain of regions, roads and springs, a travelling bot | `plot` | pearl (needs easing) |
| C2.5 | One map: the world as a single continuous map, pan and zoom | (change) | pearl |
| C2.6 | Hamlets in the country between places | `hamlets` | pearl |
| C2.7 | Easier legs: springs every seven tiles | (balance) | |
| C2.8 | Finer things far from home: Fine and Superb items | `tiers` | pearl |
| C2.9 | Rare countries that change the land: Drowned, Dry, Burned | `regionrares` | maybe |
| C2.10 | Frail classes set out with an extra waterskin and coin | `roster` | (balance) |
| C2.11 | In a quarter of worlds the town is at home | `plot` | (balance) |
| C2.12 | Townsfolk wander the streets | `townlife` | maybe |

**Bot win rate, commission 2's switchable pieces on vs off** (`NO=townlife,roster,plot,hamlets,tiers`), sets 5 /
1000 / 2000: on 9, 16, 9 (34 / 450, 8%) before C2.10 and C2.11, 18, 17, 13 (48 / 450, 11%) after; off 24, 35, 32 (91 / 450, 20%). Almost all of the difference is the plot
across the world (C2.4) and the frailer new classes (C2.3). The game is now a journey; it is clearly harder, and the
bot, which now travels between regions, still wins about one world in twelve.

**My three best.** The plot across the world (C2.4), because it turns a map into a journey and gives every other piece
a reason to exist; town life (C2.2), because the town became a place; and the roster (C2.3), because the character
screen is now different every world and the new classes play differently in a fight.

**What I would do next.**
1. Ease the journey for people as well as the bot: some worlds with the town in the home region, a "first night"
   shelter on the road, or a third waterskin for frail classes. Then measure again.
2. More than one town: the hamlets (C2.6) show the way; full towns in other regions would need the town code to take
   a town id instead of the one 'town' area.
3. People who move beyond the town: travellers on the roads (townsfolk now wander, C2.12).
4. Named streams for items made at generation time, so pieces stop shifting each other's play dice.
5. Class balance: frail classes (d6, a dagger) die far more; give them more water, coin or a better start.

---

Newest entry first. Baseline before any piece (bot, sets 5 / 1000 / 2000): 17, 32, 25 (74 / 450).

## C2.12: townsfolk wander

Part of C2.2: as you walk about a town, its townsfolk wander the streets, a step at a time, never onto a door, a grave,
the well or you. Their rumours go with them. No change for the bot. Switch: `townlife`.

## C2.11: sometimes the town is at home

A variation of C2.4: in a quarter of worlds the town stands in the home region, near the well, and the chain of
regions (key, locked place, destination) starts from home. It varies the shape of the journey and eases it. Bot win
rate, sets 5 / 1000 / 2000: 18, 17, 13 (48 / 450, 11%), up from 40. Switch: part of `plot`.

## C2.10: frail classes set out better provided

A balance change to C2.3: a class with a hit die of d6 or less (Wizard, Rogue, Bard, Merchant, Scout, Herbalist,
Druid, Necromancer, Witch...) sets out with an extra waterskin, its skins topped up and 10 more coin. Bot win rate,
sets 5 / 1000 / 2000: 12, 15, 13 (40 / 450), up from 34. Switch: part of `roster`.

## C2.9: rare countries that change the land

**What it is.** Three new rare countries (C1 piece 5) that change the land itself rather than a number: **Drowned**
(nearly half the flat ground has gone under, bog and standing water everywhere), **Dry** (every spring has failed but
the sure one) and **Burned** (a great fire took every wood: no wood to gather and no cover from the wind). The change
never touches a region's outer rows, so its borders still meet its neighbours'.

**In play.** Crossing into such a country changes how you travel through it, which matters now that the story
crosses the world. Bot win rate, sets 5 / 1000 / 2000: see the summary (no change expected: rare regions are 15% of
regions away from home).

**Commits.** "Rare countries that change the land". Switch: `regionrares`, as before.

**Verdict: maybe.** The idea of rares that change the rules of the land is right; these three are the simplest.

## C2.8: finer things far from home

**What it is.** An item with affixes (or a lost people's mark) found away from home is finer: its tier is 1 plus the
distance of the region from home, plus one on the deepest level of the locked place, at most 3. A Fine item's affixes
do half again as much, a Superb item's twice as much, curses included ("Superb Keen Sword": to hit +2; "Fine
Threadbare Cloak": the cold bites even harder). The fineness shows in the name even before the item is studied, and
it is worth more in town.

**In play.** Now that the story crosses the world (C2.4), the far country pays for the risk. Bot win rate, sets 5 /
1000 / 2000: 9, 16, 10 (35; 37 before: no change).

**Commits.** "Finer things far from home". Switch: `tiers` (when an item is found).

**Shared brick.** `ITEM_HOOKS` in hooks.js: a piece may finish any item `genItem` makes. `itemAffixes` scales a finer
item's modifiers, so everything that reads affixes (stats, descriptions) sees the scaled numbers.

**Choices made without asking.** Tiers scale the existing affixes rather than adding new "greater" affixes: the
menu stays one list, and the Almanac needs only a rule. This is the commission-1 idea "item tiers by distance",
alongside far finds (C1 piece 15), which gives more items far away.

**Verdict: pearl.**

## C2.7: easier legs

A balance change to C2.4: sure springs along the legs of the journey every seven tiles instead of nine. Bot win rate,
sets 5 / 1000 / 2000: 11, 16, 10 (37 / 450, 8%), up from 17. I also tried putting every leg's springs on the map from
the start instead of having the elder mark them: no better (34), so the elder still marks them. Still half the old
win rate (72 without the plot); the next easing would be the town in the home region in some worlds.

## C2.6: hamlets

**What it is.** About half the regions away from home have a hamlet: a few turf-roofed houses round a well, by a road
when there is one. You can draw water there, sleep under a roof, pay 3 coin for a bed by the fire (eight hours, you
wake whole), buy wood, a salve, a tonic, a draught or a waterskin, and hear a rumour that marks a real place (the same
rumours as the townsfolk of C2.2). Told when you first walk in, listed in the Journal, drawn as houses round a well,
and marked on the map.

**In play.** The country between the places of the story has people in it, and the long legs of C2.4 have somewhere
to stop. Bot win rate, sets 5 / 1000 / 2000: 7, 5, 5 (17, against 19 before: the bot does not seek them out).

**Commits.** "Hamlets". Switch: `hamlets` (when a region is built; in play it stops the trading and beds).

**Shared bricks.** `TALK` in hooks.js: `{ info(s), use(s, option, arg) }` for anyone a piece puts in the world; the
one dialog (`serviceInfo` / `useService`) asks them first. `arrive()` no longer says anything for a kind of place it
does not know, so a piece's own kind of place can speak for itself.

**Verdict: pearl.** Cheap, and the world feels inhabited.

## C2.5: one map

**What it is.** Outdoors, the Map screen is now the whole world as one continuous map, drawn tile by tile from every
region you have seen, with fog where you have not been, the roads, every place you know of, your camp and you.
There is no grid of squares and no border lines (you see a border only where the land itself changes). It is
centred on you and wraps around like the world. Drag to look around; + and - zoom from a close view to more than the
whole world; "Centre on me" brings it back. Inside the town or the locked place the map shows that place as before.

**In play.** You can see the whole journey at once: the road to the town, the springs the elder marked across three
regions, the locked place two countries away. No change for the bot.

**Commits.** "One map". No switch: it replaces the old map screen.

**Choices made without asking.** The zoom and pan are kept between openings of the map (in the view, not the save).
The rare-country marks of C1 piece 5 are gone from the map with the grid; rare countries are still told in the log
and the Journal.

**Verdict: pearl.**

## C2.4: the plot across the world

**What it is.** The quest's places no longer all lie in the home region. You set out from the well at home; the town
is in a region next to it, the key (in a ruin, or carried by the beast) in the next, the locked place in the next and
the beacon or shrine in the next: a chain of regions, each sharing an edge with the one before, every place on the
side of its region nearest the place before it. Old paved roads join them, one leg to the next, carrying across region
borders, and sure springs lie every nine tiles or so along each leg: those on the way to the town are on your map
from the start, the elder marks the rest. The opening line, the objective, directions and the compass all point
across regions. Nothing about the world's size is assumed: the chain is built from neighbouring regions, and a region
with no room for a place passes it on to the next.

**In play.** The game is now a journey across the land instead of a tour of one map, which is what the other pieces
(rare regions, lairs, generated biomes) were waiting for. It is much harder. Bot win rate, sets 5 / 1000 / 2000:
8, 6, 5 with it; 22, 25, 25 without (19 vs 72 out of 450). The bot still wins sometimes.

**The bot now travels.** Places are given to it in the frame of the region it stands in (`localPos`), so it walks
off a region's edge toward them; it remembers water seen in the regions around; it commits to one water target
(held in home coordinates, so a border does not change its mind); it hops from spring to spring when a target is
beyond its water; and it makes for trees or shelter when freezing in a storm where no fire will light. Its
path-finder no longer loops forever on a target in another region.

**Commits.** "The plot across the world". Switch: `plot` (at creation).

**Choices made without asking.**
- Roads on every leg, and springs along them, after measuring: without roads almost every bot died of thirst or cold
  on the way to the town. Roads that run along a border are laid on both sides of it, so roads still line up.
- The beast clears the creatures near where it is put, and may stand in a Silent region (it came from elsewhere).
- Old saves keep their old layout (everything at home); `area` fields default to home.
- `travelTo(s, area, x, y)` was added for tests and tinkering; the tests use it to reach places in other regions.

**Verdict: pearl**, with a balance warning: it needs easing (more water, or the town in the home region in some
worlds) before it reaches main.

## C2.3: many races and classes

**What it is.** A world now offers 2 to 12 races and 8 to 20 classes (it was 3 and 3), drawn with usual ones three
times as likely as an exotic one, and the first traveller is one of them. New races: Gnome, Highlander, Riverfolk
(wades rivers fast and never gets chilled doing it), Plainsfolk and Forest-born; exotic Ghoul-kin (foul water does not
hurt, every kill heals), Half-giant, Scalekin, Crowfolk and Wispborn (creatures do not hunt you, mana comes back as
you walk). Every pair of usual races also has a **hybrid** (45 of them: Dwarf-elf, Gnome-riverfolk...), made from
half of each parent. New classes, each with something of its own in a fight or on the road:
- Knight (Shield wall blunts the next blow), Barbarian (Rage: a huge blow paid in blood), Monk (Flurry: two
  strikes), Hunter (Aimed shot; every kill gives water and strength), Bard (Lullaby: the creature loses its turn;
  cheaper in town), Merchant (40 coin, buys cheap and sells dear), Scout (Vanish: always escape), Herbalist (wounds
  mend as you walk, foul water is harmless), Pilgrim, Druid (Thorns and Regrow), Sapper (Firepot burns fuel to burn
  the creature), Duelist (Riposte);
- exotic: Necromancer (Drain life heals you by the damage; kills restore you), Witch (Hex), Dowser (water skins fill
  a little by themselves), Lamplighter (the lantern burns no oil; Flare), Gravedigger.

**In play.** The character screen is a real choice now, and different every world. Bot win rate, sets 5 / 1000 /
2000: 23, 18, 22 with it; 21, 35, 27 without (63 vs 83). Harder: many new classes are frail (d6 hit dice, a dagger),
and the bot picks at random. The bot now uses a class's fight move when it can afford it.

**Commits.** "Many races and classes". Switch: `roster`.

**Shared bricks.** `emit(s, 'killed', { sp, tier })` from combat; `s.combat.ward` (a blow blunted); `strike` takes a
`hit` bonus; new stats `wetSafe`, `foulSafe` and `moveTime.river`; the actions hook now also runs in a fight; the
view passes a button's `arg` to its action (`classMove(s, id)`).

**Choices made without asking.**
- New races and classes are added to the content lists by the piece's module, marked `roster`; the old draw and the
  town's people still use only the old ones, so `NO=roster` gives back the old game exactly.
- Regenerating creatures (C1 piece 6) now heal 1 a round, not 2: a frail class could not out-damage a plated,
  regenerating guardian. The quest test now finishes a fight that goes on too long.

**Verdict: pearl.** Balance needs a look later (perhaps frail classes start with more water or coin).

## C2.2: town life

**What it is.** A town now has a size: a hamlet, a village, a market town or a city. Its layout is generated:
main streets run out from the square to the edges (a ring road in towns and cities), and buildings stand on lots
along both sides of each street, so no two towns look alike. Beside the elder, the inn and the shop there are
services, each a building with a person at the door under a painted sign:
- **the healer** (all wounds, cold and weariness, for 6 coin);
- **the priest** of a temple to this world's god, who tells you the god's terms, marks the shrine, and gives a
  day's blessing;
- **the old campaigner**, who teaches lessons from a menu (foraging, the long march, swordwork, sleeping rough...),
  at most three per traveller, which die with them;
- **the smith**, who hones a weapon to Keen, reinforces armor, or strips a curse;
- **the mapmaker**, who sells a map of this country or of the lands beyond;
- **the stablehand**, who sells a pack mule (carry 10 more).

A hamlet has one service, a city six. The town's culture (C1 piece 8) decides some of them: smiths always have a
smithy, herbalists a healer, pious towns and pilgrims a temple, traders and lore-keepers a mapmaker. Townsfolk
stand about the streets with names and trades, and each has something to say: a rumour that marks a real place
(a lair, the far artifact, a sweet spring, the shrine, a rare country), a trait of the lost people, a warning about
a creature, or just talk. Villages and bigger have a graveyard with epitaphs that name this world's storms and
creatures. Bigger towns sell more and are more often walled.

**In play.** The town is somewhere to spend coin and time, and something to read. Bot win rate, sets 5 / 1000 /
2000: 21, 36, 27 with it; 24, 31, 27 without (84 vs 82). The bot uses only the elder, the shop and the inn.

**Commits.** "Town life". Switch: `townlife`.

**Shared bricks.** `ACTIONS` in hooks.js: a piece can add buttons for where the player stands. `serviceInfo(s)` and
`useService(s, option, arg)` let the view show any person's talk and offers with one generic dialog.

**Choices made without asking.**
- The elder's hall is always the first lot on the north street, so "the hall on the north side of the square" stays
  true.
- Service prices go through the stat stack (`town.heal`, `town.bless`...), so town cultures can change them later.
- The pack mule is a new item base with no slot (it works while you have it), added by this piece's module.
- Lessons are stored on the character (`s.char.lessons`), the blessing as `s.blessUntil`; both optional.

**Verdict: pearl.** It is the biggest single change to what a town is. Next: people who move about, and a market.

## C2.1: open towns, walked into from any side, with no buttons

**What it is.** The "Enter <town>" and "Leave <town>" buttons are gone. Three towns in four have no wall at all: walk
into the town's block from any side and you are in its streets; walk off any edge and you are back outside, on the
matching spot. One town in four is walled, with a gate wherever a main street meets the wall: always the south one,
and one to three more. A walled town's wall (and any house on an open town's edge) is solid from outside: you slide
along it.

**In play.** The town is part of the land now, not a door. Bot win rate unchanged (8 / 40 in the check run).

**Commits.** "Open towns". No switch: this changes something that already existed.

**How it works.** The town's map still exactly fills its 5 x 5 outdoor block. `townEntry` and `townExit` (areas.js)
map an outdoor tile and side to the matching edge tile of the town, and back. The view passes the exact town tile it
is about to step onto (`move(s, dx, dy, at)`) so the picture and the rules agree, and its wall collision outdoors is
now "is the town tile here a wall".

**Choices made without asking.**
- A walled town always has its south gate, so `townDoor` (the tile below it) still always leads in; the bot and the
  tests use it.
- Old saves keep their old walled town with one gate; you leave it by walking out through that gate. No migration.

# Journal of commission/1

## Summary (end of the first session)

Fifteen pieces, each in one commit with its own content file, its own rules module and its own switch. Every check
passes, the bot still wins, and old saves still load (no VERSION bump was needed: every new state field is optional).

| # | Piece | Switch | Verdict |
| --- | --- | --- | --- |
| 1 | The Almanac (`ALMANAC.md`, generated, checked for staleness) | | pearl |
| 2 | The year: drought, hard winter, long nights; rare wide world, two moons, the long dark | `year` | pearl |
| 3 | Rolled gods: gift, cost, vow, on a budget; rare generous, twin, jealous | `godslots` | pearl |
| 4 | Named artifacts: three per world (shop, beside the relic, far country) | `artifacts` | pearl |
| 5 | Rare regions: glowing, silent, teeming, bitter, hallowed... | `regionrares` | maybe |
| 6 | Creature specials: plated, thief, regenerating, nocturnal, coward, huge... | `specials` | pearl |
| 7 | Exotic races and classes: Lostborn, Votary and others | `exotics` | maybe |
| 8 | Town cultures: trade and custom; rare pilgrims, the people who never fell | `towns` | pearl / maybe |
| 9 | Errands at the inn, with liars who show a tell | `errands` | pearl |
| 10 | Odd weather: hail, ash, fog, warm wind, falling stars | `oddweather` | maybe |
| 11 | Generated biomes from climate, landform, water, woodland, ground | `biomegen` | pearl |
| 12 | Odd levels below: flooded, ossuary, archive, sleeping guardians | `floors` | maybe |
| 13 | The relic's nature: the Ember warms, the Lens sees in the dark | `relics` | pearl |
| 14 | Lairs: a unique creature on a hoard | `lairs` | maybe |
| 15 | Far finds: richer searches away from home | `farfinds` | maybe |

**Bot win rate, every piece on vs every piece off** (`NO=` all fifteen switches), five seed sets of 150 worlds:
on 17, 32, 25, 31, 29 (134, 18%); off 24, 29, 21, 28, 20 (122, 16%). The pieces that made the game harder (the year,
specials) are roughly balanced by the ones that made it easier (odd levels). The bot never leaves the home region,
never swears a pact, never asks for errands and never shops for artifacts, so it measures only part of what changed.

**My three best.** Generated biomes (11): every world now has countries no other world has. Rolled gods with vows (3):
the slot-and-budget pattern at its cleanest, and vows are a new kind of rule. Errands (9): the first reason to leave
home on purpose, which several other pieces (rare regions, lairs, far finds, the far artifact, the wide world) were
waiting for.

**What I would do next.**
1. Teach the bot to travel (take errands, visit a neighbouring region), so the playtest can measure the outer world.
2. Towns beyond home, each with a rolled culture from piece 8 (and its own errands), placed by the world sketch.
3. Real item tiers by distance (greater affixes far from home) instead of piece 15's extra items.
4. Give generation-time item rolls their own named streams, so pieces stop shifting each other's play dice.
5. More slots for generated biomes, and a rare that changes the rules of the land (rivers you can walk on, ground that
   moves), not only its colour.

**Lifting pieces into main.** Piece 2 carries the shared bricks (`hooks.js`, `newGame(seed, off)`, the `worldBorn`
event, `NO=` in the playtest); lift it first. Pieces 3 and 10 add `godMakers` and `stormMakers` to core.js, piece 3 the
`did` event in rules/index.js, piece 8 the town prices through the stat stack, piece 11 `SKETCHERS`, `LOADERS` and the
`byId` index. The rest only add files plus a line or two in `content/index.js`, `rules/index.js`, `tools/almanac.js`,
`tests/content.test.js` and `tests/pieces.test.js`.

---

Newest entry first. Win rates are from the playtest bot (`node tests/playtest.js 150`, seed set 0 unless stated).
Baseline before any piece: **24 / 150** (16%).

## Piece 15: far finds

**What it is.** The further from home, the less picked-over the land: for each region of distance, a search of a
ruin, cave or cache has a 45% chance of turning up one more good item, and the log says so ("Far from home, the old
things are less picked over").

**In play.** The commission's "item tiers that grow with distance from home", in its simplest form: a reward for
travel that the player can feel. No change for the bot, which stays home (set 5: 17 / 150, as before).

**Commits.** "Far finds". Switch: `farfinds`.

**Choices made without asking.** Extra items rather than stronger affixes, because it needs no change to items.js and
it is plain to see. Real tiers (greater affixes far away) would be the next step.

**Verdict: maybe.** Simple and right in spirit; tiers would be better.

## Piece 14: lairs

**What it is.** About a third of the regions away from home hold a lair: a creature that is the only one of its kind
("the One-Eyed Cinder Brute"), always an elder, tier 2 or 3, lying in a cave on a hoard of 20 to 40 coin and two good
items. You are told what it is when you first see it, and when it is dead; the Journal lists the ones you have met.

**In play.** Another reason to go out, and a fight you can choose to pick. Bot win rate over five seed sets
(5 / 1000 / 2000 / 3000 / 4000): 17, 32, 25, 31, 29 with lairs; 30, 24, 33, 26, 28 without (134 vs 141). The bot
never leaves home, so the difference is noise: building neighbours with lairs shifts the play dice (items in hoards
are rolled from the play stream), which reshuffles every later roll.

**Commits.** "Lairs". Switch: `lairs` (when a region is built).

**Choices made without asking.**
- A Silent region (piece 5) never gets a lair: the lair checks for it, and does nothing if that piece is absent.
- Hoard items come from the play stream, like every other found item, rather than a named stream. A later cleanup
  could give generation-time items their own stream so pieces stop shifting each other's dice.

**Verdict: maybe.** Good with errands (piece 9) and the wide world; on its own it is a little hidden.

## Piece 13: the relic's nature

**What it is.** The relic now does something while you carry it, matching its name: an Ember is warm in your hands
(cold bites half as hard), a Lens lets you see in the dark and further when you survey (so you can climb out of the
locked place even if your lantern is dry), a Horn sounds when you strike, a Crown guards you but weighs on every step,
a Bell keeps creatures from hunting you. Told when you first pick it up.

**In play.** The walk home with the relic is different in each world, and the relic feels like a thing, not a token.
Bot win rate, sets 5 / 1000 / 2000: 30, 24, 33 with it; 28, 24, 33 without (87 vs 85).

**Commits.** "The relic's nature". Switch: `relics`.

**Choices made without asking.** The nature follows the relic's first word, which the quest already rolls, so nothing
new is rolled or stored, and every relic name has a nature (the content test checks).

**Verdict: pearl.** Five lines of content, and it turns the most important object in the game into something.

## Piece 12: odd levels below

**What it is.** A level of the locked place (any but the last) is now sometimes something other than guards, loot or
traps: flooded (knee-deep black water, slow and very cold, but three pools you can drink from), an ossuary (three
more guardians standing up out of the bones), or an archive (a carved plan by the door shows the whole level, and two
good items lie on the shelves). Rarely, the guardians of a level are asleep and nothing will wake them. Told as you
arrive.

**In play.** The locked place is less the same three rooms every time. Bot win rate, sets 5 / 1000 / 2000: 28, 24, 33
with odd levels; 16, 20, 30 without (85 vs 66). Clearly easier, mostly from the archive's plan and the flooded
level's water (the bot dies of thirst below more than of anything else). I left it: it offsets the harder pieces.

**Commits.** "Odd levels below". Switch: `floors`.

**Choices made without asking.**
- About a quarter of the upper levels are odd (30% chance, 8% of it the sleeping rare); the last level is never odd,
  so the relic's level stays as it was.
- The world snapshot was updated: the locked place's list of levels changes for some seeds.

**Verdict: maybe.** Good variety cheaply; the balance shift is worth watching.

## Piece 11: generated biomes

**What it is.** Every world makes two countries of its own from slots: a climate (hot, temperate, cold, wet, ashen,
steppe), a landform (flat, rolling, rugged, broken), water (dry washes, streams, frozen rivers, clear brooks,
brackish creeks), woodland (thorn scrub, birch, pine, dead wood, fern brake, tall grass) and special ground (salt pan,
bog, frozen lake, ash field, flower meadow, hot springs, glass plain). Water, woodland and ground are drawn only from
those that suit the climate, and each slot brings its own colour, so the palette follows from the land. Names come
from the slots: "Cinder Fells", "Ash Teeth", "Weeping Wolds". One in eight is rare: strange-hued (violet grass,
green stone, a tinted sky) or great-wooded (giant trees, more of them). Half the regions away from home, and a
quarter of home regions, are one of these; the hand-written three still appear everywhere else. New kinds of ground
have new effects: hot springs warm you while you stand in them, a flower meadow makes rest go further, a glass plain
lets you see further.

**In play.** No two worlds share a map of countries any more. Bot win rate, sets 5 / 1000 / 2000: 16, 20, 30 with
generated biomes; 16, 22, 26 without (66 vs 64: no change).

**Commits.** "Generated biomes". Switch: `biomegen` (it acts when a world is made; `NO=biomegen` in the playtest).

**Shared bricks.**
- `SKETCHERS` (hooks.js): run in newGame right after the world sketch is made and before any land is built, so a
  piece can change what regions are. `LOADERS`: run on loading a save, before anything else.
- `byId` now keeps an index per list (it was a linear search, and generated biomes made the biome list grow).
- The view reads two optional biome fields, `lush` and `rocky`, instead of testing for 'taiga' and 'salt'.

**Choices made without asking.**
- A generated biome is rebuilt from the seed whenever it is needed and added to `C.biomes`, so every lookup finds
  it; only its id ('g<seed>_<n>') is stored. The world sketch and the starting biome draw only from the hand-written
  biomes, so their random draws do not change, and this piece gives out generated ones afterwards.
- The ashen palette was brightened after a screenshot: it was nearly black at dawn.
- The world snapshot was updated: terrain, sites and creatures change for seeds whose regions are now generated.

**Verdict: pearl.** It is the first row of the commission's table and it changes what every world looks and plays
like. The next step is more slots per climate and a rare that changes the rules of the land, not only its colour.

## Piece 10: odd weather

**What it is.** About one storm in seven is not the biome's own: a hailstorm (hurts out in the open, so get under
cover), a fall of ash from a clear sky (dries you out), a thick fog, a warm wind (warms you through, and dries you),
or a shower of falling stars, one of which comes down a few tiles away and is marked on your map: a smoking crater
with something good in it. Strange weather you have seen is listed in the Journal.

**In play.** Storms stop being a fixed tax, and the shower of stars is a little gift from the sky. Bot win rate, sets
5 / 1000 / 2000: 16, 22, 26 with it; 15, 24, 23 without (64 vs 62: no change).

**Commits.** "Odd weather". Switch: `oddweather`.

**Shared brick.** `stormOf(s)` in core.js, with `stormMakers` (a piece can supply the storm now blowing). Every place
that used `biomeOf(s).storm` now uses `stormOf(s)`; the "storm passes" message names the storm before it changes.

**Choices made without asking.**
- Whether a storm is odd is worked out from the seed and the time the storm ends, so nothing is stored for it and a
  reload gives the same storm. Only the fallen star is stored, as an ordinary cache site with `star: true`.
- Hail never takes you below 1 hit point: it is a reason to find shelter, not a way to die.

**Verdict: maybe.** Hail and the stars are good; ash, fog and the warm wind are thin. Weather that changes the land
(a flood that fills dry washes, a freeze that lets you walk on rivers) would be the next step.

## Piece 9: errands at the inn

**What it is.** At the inn you can ask about work. Someone at the long table (a carter, a widow, an old soldier...)
sends you into one of the regions next to home: kill a named species that has been taking their goats, fetch their
father's ledger from a ruin, or go and see a cave nobody has visited in years. The place is marked on that region's
map, the direction is given, the Journal keeps it, and you are paid at the inn on your return: coin and, half the
time, a good item. One asker in seven is lying and is gone when you come back; they always show a tell ("an old
soldier who will not meet your eye", "a scribe whose purse looks very thin").

**In play.** The first reason in the game to leave the home region on purpose, which is what rare regions, the far
artifact and the wide world were waiting for. Bot win rate unchanged (the bot never asks).

**Commits.** "Errands at the inn". Switch: `errands`.

**Choices made without asking.**
- One errand at a time, each a single step and a return; chains of steps and escorts are left for later.
- The liar is honest about the work (the creature, the ledger and the cave are real), only not about the pay, so a
  player who reads the tell can still choose to go for the item or the experience.
- A new item base, `parcel` (never found by chance, cannot be sold), carries what you fetch.
- Errands are rolled from the play stream when you ask, not at world creation.

**Verdict: pearl.** Small, and it gives the wider world a purpose. Next: more kinds (deliver, escort, find out), chains,
and errands that send you two regions out.

## Piece 8: town cultures

**What it is.** The town's living people are now a trade and a custom. Trades: smiths (weapons and armor cheaper, and
more of them), herbalists (cheap salves and draughts), weavers, charcoal-burners (cheap, plentiful fuel) or traders
(they buy at a better price). Customs: hospitable (a bed costs almost nothing), suspicious of strangers (everything
costs more, but the elder marks every spring near the town), pious (the elder marks the shrine and tells the god's
terms), keepers of old lore (the elder tells you everything about the lost people) or thrifty. One town in eight is
rare: a town of pilgrims (free beds, the shrine marked), or **the people who never fell**: the town is of the lost
people themselves, named in their tongue, with their own marked gear in the shop, and the elder says "You think the
Urashki are gone? We are the Urashki. We only stopped building." You are told the town's culture at the gate.

**In play.** The town is no longer the same shop in every world, and the elder's first talk gives different help.
Bot win rate, sets 5 / 1000 / 2000: 15, 24, 23 with cultures; 16, 23, 21 without (62 vs 60: no change).

**Commits.** "Town cultures". Switch: `towns`.

**Shared bricks.** The town's prices now go through the stat stack as `town.innPrice`, `town.fuelPrice`,
`town.appraisePrice`, `town.sellRate`, `town.buy` and `town.buy.<weapon|armor|consumable|gear>`, read with
`priceOf(s, key)` and `buyPrice(s, item)` in quest.js; `sellPrice(item, s)` takes the state. The shop screen uses them.

**Choices made without asking.**
- "Lost-people slots reused for the living" is done only for the rare unfallen town (name, people, marked gear). A
  living culture with its own five traits would be the next step, once there are towns beyond home.
- The elder's extra help happens on the first talk only, after the quest is given.

**Verdict: pearl** for the unfallen town; **maybe** for the trades and customs, which are useful but quiet.

## Piece 7: exotic races and classes

**What it is.** One world in five offers an exotic race in place of one of the usual three, and one in five an exotic
class. Races: the Lostborn (descended from this world's lost people, named in their tongue, quick and lucky in their
ruins), the Ashborn (cold hardly touches you, water burns away), the Saltkin (little water, cruel cold), the Mothfolk
(see in the dark, carry little) and the Stone-kin (armored and strong, slow). Classes: the Votary (sets out already
sworn to this world's god, and always knows where its shrine is), the Delver (a ruin-robber) and the Nomad.

**In play.** The character screen is sometimes a surprise, and two of the exotics are tied to the world itself: the
Lostborn to its lost people, the Votary to its rolled god (and its vow). Bot win rate, sets 5 / 1000 / 2000: 16, 23,
21 with exotics; 22, 23, 16 without (60 vs 61: no change).

**Commits.** "Exotic races and classes". Switch: `exotics`.

**Choices made without asking.**
- The exotics are pushed into `C.races` and `C.classes` when the module loads, marked `exotic`, so every lookup finds
  them; the offer draw and the town's people filter them out, so no existing world's offer or town changes.
- The first traveller of a world (made in newGame) is never exotic; the character screen and later travellers can be.
- The idea of hybrid races (half-this, half-that) is left for later: the texts would need writing per pair.

**Verdict: maybe.** The Votary and the Lostborn are the good ones; the other three are plain stat bundles.

## Piece 6: creature specials

**What it is.** Half of all species now have a special besides their form: plated (hard to hit), a thief (each hit
spills your water), regenerating, strikes twice, nocturnal (hunts only at night, sleeps by day), frost, venom, swift
(almost impossible to outrun), a coward (badly hurt, it runs), a hoarder (carries coin), or huge (twice the hit
points). It is told when you first sight one and when you first fight it, and listed under "Creatures met".

**In play.** Four forms times eleven specials times three tempers: a "Mist Hound" is no longer one thing. Bot win
rate, sets 5 / 1000 / 2000: 22, 23, 16 with specials; 21, 23, 25 without. Somewhat harder (61 vs 69 over 450 worlds),
mostly from huge brutes and plated creatures.

**Commits.** "Creature specials". Switch: `specials`.

**Choices made without asking.**
- Nothing is stored: a species' special is worked out from the seed and its name, so saves need no change and it is
  identical after loading. The named beast that holds the key never gets one, so its fight stays as it was.
- The hooks are inside combat.js (eight small edits: making a creature, its blows, fleeing, cowardice, coin, hunting
  by night only, and the texts). This is the least liftable piece so far; it touches the same function as nothing else.
- The world snapshot was updated (`--update`): creatures' hit points and armor change for existing seeds.

**Verdict: pearl.** Cheap variety in the part of the game that most needs surprise.

## Piece 5: rare regions

**What it is.** A region away from home sometimes (15%, about one or two per world) is a rare country: Glowing (you can
see by the ground at night), Heavy (every step is harder), Sweet-watered or Bitter (every spring sweet, or all foul
save one), Silent (no creatures at all), Teeming (six more), Hallowed (rest restores half again), Parched, Rich (every
cache full) or Hollow (storms bite twice as hard). Its name goes before the biome, "Silent Snowbound Taiga", you are
told as you walk in, it is listed in the Journal, and a violet mark appears on its square of the world map.

**In play.** Travel away from home has surprises, good and bad, and they are told plainly. Bot win rate unchanged
(21 / 23 / 25 on sets 5 / 1000 / 2000): the bot stays at home, and home is never rare.

**Commits.** "Rare regions". Switch: `regionrares`.

**Choices made without asking.**
- Home is never rare, so the quest's region stays readable; rares are a reason to travel.
- One small view change: the violet mark on the world map, for rare countries you have walked into.

**Verdict: maybe.** It works and it is cheap, but in a 3 x 3 world you seldom go far enough to meet one. It will be
worth more once there are reasons to travel (side quests, the far artifact, towns beyond home).

## Piece 4: named artifacts

**What it is.** Every world has three artifacts, each a common thing with a power no affix has, named for the lost
people: "Dewcatcher, Waterskin of the Urashki" fills itself with water; "Hush, Cloak of the Temug" means creatures
never hunt you; "Emberheart" keeps you from ever growing colder than a hearth would let you; "Longstride" boots,
"Peakwalker" rope, a Tireless pack that gives stamina back as you walk, a Starglass, a Widowmaker blade, a Bulwark.
One is for sale in the town's shop (about 50 to 60 coin), one lies beside the relic at the bottom of the locked place,
and one is in a cache in the farthest country. You are told when you step onto one and when you first hold one.

**In play.** A reason to save coin, a reward for the deepest level, and a reason to go far from home. Bot win rate,
three seed sets (5 / 1000 / 2000): 21, 23, 25 with artifacts; 20, 28, 20 without. Noise: the bot neither buys them
nor goes far, and the one by the relic is picked up only at the very end.

**Commits.** "Named artifacts". Switch: `artifacts` (rolls none at creation; at runtime, switches their powers off).

**Choices made without asking.**
- Three per world, each power different. The far one goes in the cache nearest the middle of a region at the
  greatest distance from home (any neighbour in a 3 x 3 world).
- Artifacts are always known: a named thing should not be a mystery.
- Generators are wrapped from the piece's own module (`GENERATORS.vault`, `GENERATORS.region`) rather than edited.
  Small edits elsewhere: `itemName` and `describeItem` (items.js), `itemValue` (quest.js), and one condition in
  `stepCreatures` (combat.js) for the new `quiet` stat.

**Verdict: pearl.** Named things are what people remember from a roguelike run.

## Piece 3: rolled gods

**What it is.** The god of a world is no longer one of three: it is rolled from a gift, a cost and, half the time, a
vow ("You must never light a fire", "never run from a fight", "never disturb the ruins of the dead"). Its name and
shrine colour come from the gift's domain (water, heights, night, hearth, road, war, harvest, sight): "Karna, Who
Counts the Slain: Blows glance off you. You see less far when you survey. You must never run from a fight." Break a
vow and the god turns away: the gift is gone and the cost stays. One god in eight is rare: a generous god (no cost),
twin gods (two gifts, two costs), or a jealous god (two gifts and a vow, no cost).

**In play.** Each shrine is a real decision, different every world, and a vow changes how you play for the rest of
that traveller's life. The budget (gift + cost + vow = 1, give or take 1) keeps gods mildly worth swearing to.
Bot win rate unchanged (20 / 150 on set 5, 28 on set 1000), because the bot never swears a pact.

**Commits.** "Gods are rolled from a gift, a cost and a vow". Switch: `godslots` (the hand-written god of
content/gods.js comes back).

**Shared bricks.** `godMakers` in core.js (a piece can supply the world's god), and every player action is announced
as `emit(s, 'did', { id, site })` from the wrapper in rules/index.js.

**Choices made without asking.**
- The written gods stay as the fallback, and `s.god` is still rolled from them, so the switch and old saves work.
- A cost may not touch any stat its gift touches, so a god never gives and takes the same thing.
- When a small gift and a vow already meet the budget, the vow is the god's only price.
- The ideas "a dead god", "rival gods" and "a god only reachable far from home" are not done; the far god needs
  sites placed in other regions, which I would do after towns beyond home exist.
- tests/pieces.test.js is new: one block per piece checking its own promises (budget, vow breaking, the switch).

**Verdict: pearl.** It is the commission's slot pattern in its purest form, and vows are a new kind of rule.

## Piece 2: the year

**What it is.** Every world has a year: a drought, a hard winter, a still year, long nights, a lean year, and so on.
One world in seven gets a rare year instead: a wide world (5 x 5 regions), two moons (you can see at night), thin
air, heavy ground, or the long dark (the sun is up only from ten until four). The year is announced in the first
lines of the log and listed in the Journal under "This world".

**In play.** The weather, light and water budget of a world now differ from world to world even when the biome is the
same. Bot win rate: seed set 5: 20 / 150 with the year, 24 without; set 1000: 28 vs 29. A little harder on average,
as expected, since several years are pure hardship.

**Commits.** "Every world has a year". Switch: `year` (in the Tinker panel; `NO=year` in the playtest turns it off from
world creation on).

**Shared bricks this piece added** (later pieces use them, so lift this piece first):
- `src/rules/hooks.js`: `NOTES` (lines for the Journal's "This world"), `SWITCHES` (extra Tinker switches).
- `newGame(seed, off)`: switches passed in apply while the world is made too, and end up in `s.off`.
- `emit(s, 'worldBorn', { rnd, off })` at the end of `newGame`, so a piece can roll and announce its part.
- A piece adds a stat source with `SOURCES.push` from its own module.
- `clock()` reads `s.tun.dawn` and `s.tun.dusk` when present.
- `tests/playtest.js` reads `NO=a,b` to switch pieces off.

**Choices made without asking.**
- New state fields are optional (`s.year` absent means no year), so old saves keep loading with no VERSION bump. I
  will follow this rule in every piece where I can: it keeps pieces independent of each other's migrations.
- The year's changes to tuning numbers (storm gap, lantern fuel, world size, dawn and dusk) are made once, into `s.tun`,
  so the Tinker panel shows them. The runtime switch turns off only the year's modifiers; `NO=year` turns off all of it.
- The game still starts at 6:00, so in a year of long nights or the long dark you set out in the dark.

**Verdict: pearl.** Small, cheap, felt from the first line of the log. The wide world in particular is a genuinely
different game, once there is more to do away from home.

## Piece 1: the Almanac

**What it is.** `ALMANAC.md` is a catalogue of every menu the game rolls from and every option on it, with the numbers
that matter. It is written by `node tools/almanac.js` straight from `src/content/`, so it cannot drift: `tools/check.js`
now runs `node tools/almanac.js --check` and fails if the file is out of date.

**In play.** Nothing changes. Win rate unchanged (24 / 150).

**Commits.** "Almanac: a generated catalogue of every menu the game rolls from". No switch (it is a document).

**Choices made without asking.**
- Modifiers are written exactly (`waterDrain x0.5`, `carryCap +2`) rather than in the game's friendlier wording, because the
  Almanac is for the designer, not the player.
- A content key that no section covers is listed under "Not yet catalogued", so a new menu shows up even before it gets
  its own section.

**Verdict: pearl.** Cheap, and it makes every later piece reviewable at a glance.
