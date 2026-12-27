# The eleventh commission: the dead speak, and the living are home

This branch, `commission/11`, is Andrew's eleventh commission. Commissions 1 to 10 are merged into `main` (v0.12 to
v0.21). The game now has far more to see than reasons to look closely. This commission adds **depth, not breadth**: it
makes what is already there matter more. It has two halves that feed each other:

1. **The script of the lost people**, which the player learns to read. Knowledge becomes the main reward of exploring.
2. **People who live in the towns**, in the rooms that commissions 7 and 8 furnished for them. Some of them know things.

**This file overrides the Git section of CLAUDE.md for this branch.** Everything else in CLAUDE.md applies, including
pieces with switches (commission 10's exception is over). Read `ARCHITECTURE.md`, `ART.md` and the summaries of
commissions 7, 8 and 10 in `JOURNAL.md` first. Carry the journal on under "Commission 11", newest first.

What follows says what it should feel like and what must hold. How to get there is yours to decide.

## What Andrew wants from the game

Exploration over combat. Every world different, with always the chance of something new. Survival that makes a journey
tense. Freedom, and creativity over balance, so long as nothing breaks the game. When he chose exploration he worried
that it would lack strategy; this commission is the answer to that worry.

## What is there now

- `rules/civ.js`: each world has a lost people with five rolled traits (habit, age, style, affinity, doom). They are
  told outright, one line at a time (`learn`), and in some towns the elder tells all five at once. Nothing is worked out.
- What is learned already outlives a character, because the world does. Keep that.
- Books, scrolls, archives and tablets exist as objects, and none can be read.
- `rules/houses.js` and `rooms.js`: every building can be entered and its rooms have purposes, but nobody is inside.
  Named people stand at their doors at all hours; townsfolk wander near one spot.
- `rules/theft.js`: you are always seen, and always put the thing back. It was written to be replaced.

## 1. The script

**The feeling:** you come back to a wall you could not read ten hours ago, and now you can, and it tells you where the
water is.

- **A script for each world**, made from its seed: signs drawn in code, in the people's own style (a tomb-carver's hand is
  not a road-builder's). Signs that stand for words suit this better than an alphabet, since a cipher of English is dull and
  does not suit a phone. Perhaps 25 to 40 signs, with some built from others, so that knowing two suggests a third.
- **Learned by working it out.** The evidence is in the world: a sign over every spring, a sign on each kind of ruin, tallies
  beside jars, the same line on two graves, a picture with a caption, a stone in two scripts, a rhyme a grandmother
  remembers. The player notes a guess for a sign; guesses are confirmed by the world agreeing with them or in small sets,
  not one at a time by trying every answer. Being told a sign outright should be the rarer way.
- **Half-reading is the fun part.** A line shows the signs you know in words, your guesses marked as guesses, and the rest
  as signs. A line with one gap should tempt a guess.
- **Everything written is true and about this world.** No filler. An inscription is made from real facts: a spring that is
  not on the map, what lies behind a door, how a guardian was bound, why the people fell, where the road goes. If a text is
  ever false, that must be deliberate, rare and possible to discover.
- **Reading pays.** At least: hidden water and shelter; sealed doors that open to whoever can read them; a guardian's
  weakness you can use; caches and named artifacts; a shorter or different way through the great trouble; and what really
  happened to them, told in pieces and worth knowing for itself. The five traits become things you discover this way.
- **Never a wall.** A player who ignores the script can still win. Nothing needed for the great trouble may need reading.
- **It lasts.** Signs, guesses and copied inscriptions belong to the world, so the next traveller inherits them, perhaps as
  the last one's notebook. A new world has a new script, but the skill of working one out carries over.
- **A notebook** made for a phone: tap a sign to see everywhere you have met it and to note a guess; copied inscriptions
  can be read again anywhere. Signs large enough to tell apart, and never told apart by colour alone.
- Towns that keep the old lore, wizards, pilgrims, gravediggers and the like should have some advantage, without giving it
  all away. An elder who now tells everything should give a good start instead.

Go beyond this list. Other worlds, dungeons, drowned halls and the people who never fell may each have something to say.

## 2. People at home

**The feeling:** you walk into a house at dusk and a family is at the table; they stop talking and look at you.

- **Residents.** Every lived-in building has the people who belong in it: a smith at the forge, a cook at the hearth, a
  priest at the altar, a family at supper, someone asleep. Each has a name, an age, a trade, a home, and relations in
  the town. Enough people to feel lived in, not a crowd.
- **A day.** They sleep, eat, work, shop, pray and drink by the hour, the weather and the town's customs, and walk between.
  Best made as a pure function of the seed and the time (where is this person now?), so that nothing need be stored.
- **Opening hours.** Shops and services close at night, but never so that it kills: the inn is always open, a healer can be
  woken, and knocking late costs something. Thirst and cold must not get harsher because a door is shut.
- **Something to say.** What they say follows from who they are, the hour, the town's trouble, the weather, the season, and
  what you have done. Short lines, varied, no walls of text. A person met twice remembers it.
- **Being liked.** Small favours, gifts, keeping a promise and helping with a trouble earn trust, and trust opens things: a
  bed, a price, a warning, a secret, a sign of the script. Keep it readable: words, not a meter of numbers.
- **Real theft**, replacing `theft.js`. You are caught only if someone could see you: awake, in the room or at the window,
  facing your way, with light enough. Being caught has a cost that fits the thing: hand it back, a fine, worse prices, a
  bad name that travels to near towns and fades. Always a way back: pay, return it, do a service. The elder and the
  great trouble are never closed to you for good. Abandoned places stay free to take from.
- **No fighting townsfolk**, and children are only ever ordinary children in a household.
- They are drawn in commission 10's look, with its actors: seated, sleeping, working, eating and carrying poses.

## 3. Where the two meet

This is the heart of it. A few examples, to be bettered:

- A mason knows the signs for numbers from cutting stone. A fisher's family has carved a sign over the door for
  generations without knowing what it says, and you can tell them.
- The only stone in two scripts in the country is in a rich man's private room. Ask, earn it, buy it, or go at night.
- An old woman at the inn sings a rhyme only in the evening. Its verses are the order of the signs on a sealed door.
- Reading a grave tells someone where their family came from, and the town treats you differently afterwards.
- Two people each know half of something and have not spoken for years.

Make these from parts, as the plots are made, so that each world has its own few and they are not the same every time.

## How to go about it

1. **A thin slice first.** One ruin with an inscription, a handful of signs to work out, and a hidden spring that is really
   there when you have read it. One house with a family that keeps hours, and one of them who knows a sign. Play it as a
   newcomer would, on a phone-sized screen. If working it out is not fun, change the design before building more.
2. Then widen each half, a piece at a time, and then the meeting of the two.
3. Update the look, sound, Almanac and How to play. Super Feline Mode must work with all of it: people's words are turned as
   any text is, the script needs a cat's version, and the main new lines deserve a cat's own voice.

Suggested switches: `script`, `residents`, `crime`, and one for the meeting of the halves. The game must play properly with
each one off. **Do not stop to ask:** make the most interesting reasonable choice, record it, carry on. If Andrew sends
notes from playing v0.21, those come first.

## What must hold

- **The script can always be solved.** Write a test that works it out using only evidence a player could find, over at least
  200 seeds: which signs can be deduced, from how many places, and how far from home. No world may be unsolvable, and the
  first useful reading should come early, about an hour or two into a world.
- **What is written is true.** A test checks every inscription's claim against the world, over many seeds.
- **People are where they should be.** A test follows a town through a day and a night in several climates: everyone has
  somewhere to be, can get there, and blocks no door, stair, narrow way or quest.
- **The bot still wins at least 8%** of 150 worlds in each of three seed sets, with everything on, and is not noticeably
  worse than v0.21 on the same sets. Teach it opening hours. A second bot that reads would show whether reading pays.
- **Old saves load** and gain the new things. Derive from the seed on streams of your own, as `things.js` does, and store
  only what the player has done. Prefer optional fields; if the save's shape must change, add a migration and fixtures.
- **Existing worlds do not shift.** The same seed gives the same land, towns and troubles with the pieces on or off.
- **It stays quick on a phone.** Measure with `tools/bench.py`, streets and rooms included, before and after. Aim for no
  more than 10% on Low and Medium. Fallback was already slower than hoped in commission 10: do not add to it.
- **Compact text.** Andrew plays on a phone and wants messages short.
- No downloaded assets, network calls or outside services. No language model in the game: every line is made from parts.
- `node tools/check.js --quick` after every change; `node tools/check.js` before every commit.

## Git on this branch

- Commit to `commission/11` only. Never commit to or push `main`, and never push `version/*` branches.
- Merge `main` into `commission/11` at the start of each session and before each large piece.
- Commit after each working step and push often. Every push publishes a playable copy at
  https://teditors.github.io/far-beacon/
- For parallel sessions, give each its own branch off this one (`commission/11-<piece>`) and merge it back. The two halves
  suit this once the thin slice is done.
- Start a new session between large pieces rather than letting one grow very long: read this file and the top of the
  journal, and carry on.

## When you finish

Write a summary at the top of "Commission 11" in `JOURNAL.md`: the pieces in order with their switches and commits, the
numbers before and after, your three best, what is still weak, what you would do next, and a CHANGELOG row for the merge
into `main`. Include **one world's script worked out from beginning to end**, step by step, as a player would do it, so that
Andrew can see whether it is fun. Add pictures to `docs/look/`: an inscription, the notebook, a family at supper, a town
at night.
