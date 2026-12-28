# The thirteenth commission: a place to come back to

This branch, `commission/13`, is Andrew's thirteenth commission. Commissions 1 to 12 are merged into `main` (v0.12 to
v0.24). Exploring now has mysteries to read, people to know and creatures to understand. What it lacks is **somewhere that
is yours**: a home you build, company on the road, and a reason to go on living in a world you have come to know.

**This file overrides the Git section of CLAUDE.md for this branch.** Everything else in CLAUDE.md applies, including
pieces with switches. Read `ARCHITECTURE.md`, `ART.md` and the summaries of commissions 11 and 12 in `JOURNAL.md` first.
Carry the journal on under "Commission 13", newest first.

What follows says what it should feel like and what must hold. How to get there is yours to decide.

## What Andrew wants from the game

Exploration over combat. Every world different, with always the chance of something new. Survival that makes a journey
tense. Freedom, and creativity over balance, so long as nothing breaks the game. From the start he has wanted the run to be
**repeated trips out from a base, and trips to move the base**, with something of Kenshi in it: hardships that come from the
land and from money, not from an enemy army. He also knows Kenshi is far too big to remake. Aim for the feeling, small.

## What is there now

- **The camp** (`s.camp`, `packCamp`, `makeCamp` in `rules/actions.js`): one tent, pitched in a cave, a ruin or at the well. It
  gives warmth, better rest and study. Things can be left on its tile. It never grows, and nothing happens there.
- **A lean-to** from crafting, and a bed at an inn. **A mule** is an item in the pack that lets you carry 10 more.
- **An animal friend** (`TAMELY.friend`, `rules/wildlife.js`) follows you a little. Commission 12 left it as the place to attach more.
- **Trade** (`rules/trade.js`): goods cheap where they are made and dear where they are not, carried on your back.
- **People** with names, days, trust and trades (`rules/residents.js`), who never leave their town.
- **A dead traveller's successor** starts again at the well. The world remembers; nothing you built is there, as nothing can be.
- **Winning ends the run.**

## 1. A home

**The feeling:** you come over the last hill in the dusk, and there is a light in your window.

- **Anywhere sensible.** A cave, a ruin made whole, a clearing by a spring, an island, a house in a town bought or earned, a
  stranger place now and then. **Where** should be the interesting choice: water, shelter, wood, roads, neighbours, beasts, the
  view, what the old people left in the ground there. Let the land tell you what a place is good and bad for.
- **It grows with you**, in steps you can see: hearth, bed, roof, walls, store, well or cistern, garden, workbench, shelves, a
  tower, a shrine, a stable. Each does one clear thing you will feel on the next journey. Few and meaningful, not a hundred.
- **Built from what you bring back.** This is what journeys are for: timber, stone, hides, tools, a rare thing from a deep place.
  Things you found can be put on shelves and seen there. What you have read, tamed and learned can show too.
- **It is drawn in the world**, in the style of its country and its materials, and seen from far off. No building menu on a
  grid: choose what to add, and it is fitted to the place well.
- **It lives a little while you are away.** The garden grows, snow drifts at the door, something has been at the stores,
  somebody has left a note. Worked out when you come back, as the townspeople's days are, never simulated.
- **It can be moved or left.** Moving the base is part of the game: what can be carried, what must stay, what is waiting if you
  return years later. More than one place is allowed, but one is home.
- **It outlives you.** The next traveller can inherit it, with its shelves, garden and grave. This may be the best thing here.

## 2. Company

**The feeling:** somebody else is awake at the fire, and says what you were thinking about the weather.

- **A few people who will come with you**, one at a time or perhaps two: hired, befriended, rescued, or owing you something.
  Real people of this world, from its towns and roads, with the trust they already have or have not.
- **A companion changes how you travel** more than how you fight: a hunter reads prints, a mason reads numbers, a healer sees the
  fever coming, a guide does not get lost, a singer lifts a bad night. Each has something they want, fear or will not do.
- **They cost something**: water, wages, patience, a promise. They have opinions about what you do, in few words, and may leave,
  stay, or settle at your home and make it more of a place.
- **They never become work.** No orders to give each turn, no pack to manage for them, no walking into walls. If they fall
  behind, they catch up. They can be hurt or lost, but never through the game's own clumsiness.
- **Animals too**: the mule becomes a real mule that walks behind you, carries, drinks and has moods. A cart, a sledge, a boat or
  something odd where the country suits it. The animal friend may live at home.

## 3. Reasons to stay

**The feeling:** you meant to leave at dawn, and there is one more thing.

- **A living from the land**: a trade route that pays because you know a safe way; a spring you own and sell from; making what a
  town lacks. A few good openings per world, made from what is really there, not a spreadsheet.
- **Neighbours**: people come because you are there. A pedlar, a pilgrim, a family who want to settle, somebody hiding, the
  creditor or rival that commission 12 left out. Your home may in time become a hamlet, if you let it.
- **Trouble that fits a home**: a hard winter, a beast with young nearby, a boundary, a debt, a sickness. Always foreseeable,
  never a raid that destroys what you built while you were away, and never a punishment for exploring.
- **Life after the ending.** When the great trouble is over, let the player go on living in that world if they wish, and let the
  world show what they did. Offer quieter goals from the world itself: read everything the old people wrote, see every
  country, bring somebody home. Beginning a new world must stay as easy as now.
- **A last page.** When a world is finished or left, a short account of it made from what really happened: who, where, how long,
  what was built, read, tamed and lost. Something he would want to send to somebody, as text to copy.

## Keep in mind

- **Home must send you out, not keep you in.** Everything that makes it better comes from somewhere else, and standing at home
  earns nothing. If the best way to play is to stay and tidy, change the design.
- **Never a chore.** Nothing needs doing every day. Nothing decays if ignored, beyond a little snow. No meters, no upkeep lists.
- **All of it can be ignored.** A traveller with a tent and no friends can still win, and have as good a time.
- **It must not make the game easy.** The bot already wins about 42% of worlds, up from about 14%. A home should let you reach
  further and harder places, rather than make near ones safer.

## How to go about it

1. **A thin slice first.** One place made into a home with three steps, one thing brought back from a journey, one night away and
   a return at dusk; and one companion for one trip. Play it on a phone-sized screen. If coming home is not a small
   pleasure, change the design before building more.
2. Then widen the home, then company, then the reasons to stay, a piece at a time.
3. Then the look, sounds, Almanac, How to play and Super Feline Mode (whose homes surely involve boxes).

Suggested switches: `home`, `company`, `stay`. The game must play properly with each off. **Do not stop to ask:** make the
most interesting reasonable choice, record it, carry on. If Andrew sends notes from playing, those come first.

## What must hold

- **Old saves load**, with their camp where it was. Prefer optional fields; if the save's shape must change, add a migration and
  fixtures. **Existing worlds keep their land, towns and troubles.**
- **Nothing you build is ever lost to a fault.** Test it: build, save, load, travel to the far side of the world, die, inherit,
  move the base, and find every thing where it should be. The player's things must survive the packing away of far maps.
- **A home blocks nothing**: no road, door, quest place, spring or sealed door, whatever is built where. Test over many seeds.
- **Companions are never stuck, lost or in the way**, across borders, doors, stairs, water, sky, other worlds and encounters. Test
  with long random walks.
- **The game stays about as hard as it is.** The bot, playing as it does now, wins within a few points of v0.24 in three sets of
  150 worlds. A second bot that settles and builds should reach further, not simply win far more.
- **No one plan is always best** for where to settle or whom to take. Record what the settling bot chooses and how it goes.
- **It stays quick on a phone.** Measure with `tools/bench.py` before and after, with a full-grown home and a companion in sight. Aim
  for no more than 10% on Low and Medium and nothing on Fallback. The page is 2.4 MB now: keep it under 2.8.
- **Compact text**, large buttons, and never more than a few at once.
- No downloaded assets, network calls or outside services.
- `node tools/check.js --quick` after every change; `node tools/check.js` before every commit.

## Git on this branch

- Commit to `commission/13` only. Never commit to or push `main`, and never push `version/*` branches.
- Merge `main` into `commission/13` at the start of each session and before each large piece.
- Commit after each working step and push often. Every push publishes a playable copy at
  https://teditors.github.io/far-beacon/
- For parallel sessions, give each its own branch off this one (`commission/13-<piece>`) and merge it back. Finish the thin
  slice first; after that parts 1 and 2 can go side by side.
- Start a new session between large pieces rather than letting one grow very long: read this file and the top of the
  journal, and carry on.

## When you finish

Write a summary at the top of "Commission 13" in `JOURNAL.md`: the pieces in order with their switches and commits, the
numbers before and after (both bots, frames, page size), your three best, what is still weak, what you would do next, and a
CHANGELOG row for the merge into `main`. Include **the story of one home**, from the first stone to the second traveller who
inherits it, as it really played, and one last page as the game writes it. Add pictures to `docs/look/`: the same home at
three ages, a light in the window at dusk, and a companion on the road.
