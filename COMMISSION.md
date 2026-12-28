# The twelfth commission: the wild answers back

This branch, `commission/12`, is Andrew's twelfth commission. Commissions 1 to 11 are merged into `main` (v0.12 to
v0.22). He is pleased with the last one, which added depth instead of breadth. This one does the same for **danger**:
what lives in the wild, how you deal with it, and what can go wrong on a long journey.

**This file overrides the Git section of CLAUDE.md for this branch.** Everything else in CLAUDE.md applies, including
pieces with switches. Read `ARCHITECTURE.md`, `ART.md` and the summary of commission 11 in `JOURNAL.md` first. Carry the
journal on under "Commission 12", newest first.

What follows says what it should feel like and what must hold. How to get there is yours to decide.

## What Andrew wants from the game

Exploration over combat. Every world different, with always the chance of something new. Survival that makes a journey
tense. Freedom, and creativity over balance, so long as nothing breaks the game. Early on he said that the combat "sucks"
and that fixing it could wait. **It has waited long enough.** He does not want a fighting game: he wants danger that is
interesting to an explorer.

## What is there now

- **A fight is a menu.** `rules/combat.js`: you and a creature stand on one tile and trade blows until one falls or flees.
  Most turns the best move is Attack, or Flee. Where you are, the weather, the light and what you carry hardly matter.
- **Creatures are four forms** (hound, brute, wight, serpent) with a name, a temper and perhaps a special. They wait where
  they were put, and walk straight at you if they are hunters. They do not eat, drink, sleep, fear anything, leave signs or
  notice one another. Named beasts, lairs and the troubles' foes are built on the same thing.
- One good exception: what a guardian fears (`carvings.js`, commission 11), which you learn by reading.
- **The journey asks one question.** In 300 worlds of the bot on v0.22, 725 travellers died: 50% of thirst, 19% of cold, 31% in
  fights. A bot is not a person, but it is water, from the first hour to the last.

## 1. Living creatures

**The feeling:** you find prints at a spring, and decide to fill your skins somewhere else.

- **They live there.** Each kind has a day: where it sleeps, drinks, feeds and roams, and what it avoids. Herds, lone
  hunters, scavengers, things that only come out in fog. Grazers and small life as well as threats, most of it harmless.
- **You can read them.** Prints, droppings, scratched trees, bones, a smell on the wind, birds going up, a call at dusk. Signs
  are true and tell you what, which way, how long ago and how many. The Map or notebook may keep what you have learned.
- **They notice you** by sight, hearing and scent, as their kind does: wind, noise, light, cover, blood and a fire all count.
  They can be unaware, curious, wary, warning, hunting or afraid, and **you can see which** from how they stand and move.
- **They have reasons.** Hungry, guarding young, cornered, sick, territorial, playful. Most would rather not fight.
- **They notice each other.** Hunters follow herds, scavengers follow hunters, and you can use that.
- **More kinds, built from parts**, so that each world has its own: body, senses, habit, fear, liking, one oddity. An
  impossible beast now and then. Each must be recognizable at a glance, as commission 10 demanded.
- Best kept cheap: as with the townspeople, where a creature is should follow from the seed, the clock and what you have done
  to it, not from a simulation that runs while you are away.

## 2. Encounters that are decisions

**The feeling:** a hound is a problem with five answers, and you had time to choose one.

- **It starts before the first blow.** Most meetings begin at a distance, with the creature's mood in plain sight, and most can
  be ended there: go round, wait, back away slowly, climb, cross water, stand tall, throw food, make a noise, light a torch,
  lay a trap, lead it to something worse, tame it. What works follows from what it is and where you both stand.
- **The place matters.** High ground, trees, water, a doorway, deep snow, the dark, a storm, the wind.
- **What you carry matters.** Torch, rope, spear, bow, salt, bait, a cloak, a pot to bang. Prefer new uses for the things the
  game already has over new things.
- **If it comes to blows, keep it short and clear.** The creature shows what it is about to do; you choose an answer to that.
  Distance counts. A fight should be over in a few choices and leave a mark: a wound, a lost pack, a limp, a grudge.
- **Fleeing is a skill**, not a roll of the dice: drop something, break the line of sight, get to water or a door.
- **Every class has its own way.** Keep what makes each one itself (fight moves, spells, song, stealth) and give each at
  least one good answer that is not a blow. Frail classes should have the cleverest ones.
- **Rewards for the other ways.** Driving off, slipping past, calming or outwitting is worth as much as killing. Killing has
  its uses (hides, a troubled town's thanks) and sometimes its price.
- **Great beasts and the troubles' foes** get the most from this: something to learn about each before you face it, from signs,
  from townspeople or from the old script, and at least two ways to win. What commission 11 wrote about guardians' fears
  should fit into this as one way among several.
- **People as foes** (brigands, cultists, besiegers) can be talked to, paid, fooled, frightened or joined for a while.
- On a phone: **three or four large buttons at a time**, the best ones for this moment, each saying in words how likely it is
  and what it costs. The rest one tap away. Messages stay short.

## 3. A journey that changes

**The feeling:** in the first days you count sips. Later you have water sorted out, and something else keeps you awake.

- **Thirst teaches the game, then steps back.** Keep the early tension, which Andrew likes, and let skill, gear, knowledge and
  friends make water a solved problem for somebody who has earned it.
- **Other troubles take turns.** Choose a few and do them well, for example:
  - **Losing your way:** fog, blowing snow, sandstorms, thick forest, magnetic hills; the map grows unsure of where you are,
    and landmarks, stars, rivers, the beacon and the old people's stones put you right.
  - **Wounds and illness** that change how you travel rather than drain a bar, and can be treated.
  - **The land itself:** thin ice, floods, quicksand, rockfall, grass fire, heat at noon. Always with a sign beforehand.
  - **People with plans:** a rival after the same thing, a creditor, a thief who follows you, somebody who needs you at once.
- They come from the place, the season and the story, and seldom two at a time. **No new meter to watch** and no hunger: what is
  wrong with you is told in words and in how the world looks and sounds.
- Every one can be seen coming by somebody who pays attention, and has more than one way out.

## Not in this commission

**A home of your own** (building, carts, hired companions, trade routes) is meant for the next one. An animal that takes to
you is welcome here, but keep it small, and leave a clean place for the rest to attach.

## How to go about it

1. **A thin slice first.** One creature, a hound, in one country: its day, its signs, its moods, five ways to deal with it, and a
   short fight if it comes to that. Play it on a phone-sized screen. **Replace the old fight only when the new one is more
   fun**, and if it is not, change the design before building more.
2. Then the other forms and new kinds, the classes, the great beasts and the human foes, a piece at a time.
3. Then the journey's other troubles.
4. Then the poses and movements, sounds, Almanac, How to play, and Super Feline Mode, where every new beast, mood and message
   needs its cat's version (its foes are not animals, so think about what a wary Vacuum looks like).

Suggested switches: `beasts`, `encounters`, `perils`. With `encounters` off the old fight should still work, so that the two
can be compared. **Do not stop to ask:** make the most interesting reasonable choice, record it, carry on. If Andrew sends
notes from playing, those come first.

## What must hold

- **Thinking beats hitting.** Run two bots over the same worlds: one that always attacks, one that uses what it can see. The
  thoughtful one must lose clearly fewer travellers to creatures. If it does not, the choices are decoration.
- **No single best answer.** Record which answers are used and how they turn out, by creature and by place. If one works nearly
  everywhere, change it.
- **Everything is fair.** A test checks that signs are true, that what a creature shows is what it does, that odds told in
  words match what happens, and that nothing kills a healthy traveller without a warning they could have acted on.
- **No meeting is a trap.** Every encounter can be got out of alive by some means from any reasonable state.
- **The game can still be won** as it is now: the bot wins at least 8% of 150 worlds in each of three seed sets. With `perils`
  on, no one cause should make up more than about 40% of its deaths.
- **Peaceful is possible.** A world can be won without killing anything that is not itself the great trouble. Where the trouble
  is a beast or a tyrant, look for an ending that is not a killing.
- **Old saves load**, also ones saved in the middle of a fight. Prefer optional fields; if the save's shape must change, add a
  migration and fixtures. **Existing worlds keep their land, towns and troubles.** Creatures may change.
- **It stays quick on a phone.** Measure with `tools/bench.py` before and after, with a herd in sight. Aim for no more than 10%
  on Low and Medium, and nothing on Fallback.
- No downloaded assets, network calls or outside services.
- `node tools/check.js --quick` after every change; `node tools/check.js` before every commit.

## Git on this branch

- Commit to `commission/12` only. Never commit to or push `main`, and never push `version/*` branches.
- Merge `main` into `commission/12` at the start of each session and before each large piece.
- Commit after each working step and push often. Every push publishes a playable copy at
  https://teditors.github.io/far-beacon/
- For parallel sessions, give each its own branch off this one (`commission/12-<piece>`) and merge it back. Finish the thin
  slice first; after that part 3 can go beside parts 1 and 2.
- Start a new session between large pieces rather than letting one grow very long: read this file and the top of the
  journal, and carry on.

## When you finish

Write a summary at the top of "Commission 12" in `JOURNAL.md`: the pieces in order with their switches and commits, the
numbers before and after (the two bots, causes of death, frames), your three best, what is still weak, what you would do
next, and a CHANGELOG row for the merge into `main`. Include **three meetings told move by move**, as a player would live
them: one avoided, one outwitted and one gone wrong, so that Andrew can judge whether it is fun. Add pictures to
`docs/look/`: prints at a spring, a herd, a creature giving warning, and an encounter with its buttons.
