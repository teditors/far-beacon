/* Packs that split up, and warnings that are not so easily walked away from (commission 12, the `packs` piece). Read by
   rules/packs.js. Fields as in content/encounters.js, and besides:

   shows     what a pack does instead, by kind, mood and distance: lone (nobody is behind you yet), split (somebody is)
   dares     what a creature on its own ground may also do about you, by kind and distance
   acts      does.part: one of them goes round behind you; does.rear: the blow comes from behind; does.cut: it stands on
             the way you came by
   answers   needs: `band` (there are others with it), `behind` (one of them has gone round you), `backing` (something to
             put your back to), `cutoff` (it stands on the way back).  yes.gather: they come round to the front again, and
             stay there for so many turns; yes.fewer: one of them has had enough
   where     words for the panel: how many are behind you */
export default {
  packs: {
    shows: {
      hound: {
        hunting: {
          far: { lone: ['part', 'part', 'stalk'], split: ['part', 'stalk'] },
          close: { lone: ['part', 'spring'], split: ['lure', 'spring'] },
          near: { lone: ['throat', 'snap', 'grab'], split: ['lure', 'together', 'snap'] },
        },
        angry: {
          far: { lone: ['part', 'stalk'], split: ['stalk'] },
          close: { lone: ['spring', 'part'], split: ['lure', 'spring'] },
          near: { lone: ['snap', 'grab'], split: ['lure', 'together'] },
        },
      },
    },
    dares: {
      hound: { far: ['dare', 'dare', 'cutoff'], close: ['dare'] },
      brute: { far: ['dare', 'cutoff'], close: ['dare'] },
      boar: { far: ['dare'], close: [] },
    },
    acts: {
      part: {
        text: 'One of them turns off to the side, low and quick: they mean to get round you.',
        does: { part: 1 },
        said: 'One of them has got behind you.',
      },
      lure: {
        text: 'The one in front makes a great noise and comes no nearer. It is the one behind you that will come.',
        does: { blow: 0, wound: 'leg', rear: 1 },
        said: 'It takes you from behind.',
      },
      together: {
        text: 'They have stopped, and look at one another, not at you: they will come from both sides at once.',
        does: { blow: 2, wound: 'arm', rear: 1 },
        said: 'They come together.',
      },
      dare: {
        text: 'It comes on a step, and stops, and comes on another: it wants to see if you will turn your back.',
        does: { in: 1, will: 0.5 },
        said: 'It is a step nearer, and thinks the better of itself for it.',
      },
      cutoff: {
        text: 'It is working its way round you, to stand where you came from. The other way it leaves open.',
        does: { cut: 1 },
        said: 'It stands on the way you came by. The way ahead is open.',
      },
    },
    kinds: {
      brute: {
        dare: {
          text: 'It comes on its knuckles, three steps, and puts its head on one side to see if you will run.',
          said: 'It is three steps nearer, and pleased about it.',
        },
        cutoff: {
          text: 'It is walking round you, to sit down in the way you came by. The other way it leaves open.',
          said: 'It has sat down in the way you came by. The way ahead is open.',
        },
      },
      boar: {
        dare: {
          text: 'It trots at you, stops, snorts, and trots again: it wants to see if you will turn your back.',
          said: 'It is nearer, and louder.',
        },
      },
    },
    answers: [
      {
        id: 'turnon',
        label: 'Turn on the one behind you',
        needs: 'behind',
        base: 0.48,
        stat: { str: 0.03, cha: 0.03 },
        flags: { dark: -0.08, lit: 0.1, slow: -0.08 },
        act: { lure: 0.22, together: -0.12, spring: -0.2, snap: -0.1 },
        yes: { fewer: 1, will: -1.2, text: 'You spin round with a yell. It was not supposed to be seen, and it runs.' },
        no: { text: 'You spin round. Now it is the other one that is behind you.' },
        worth: 0.95,
        wears: 0.1,
      },
      {
        id: 'backto',
        label: 'Get your back against {backing}',
        needs: 'backing',
        base: 0.72,
        stat: { dex: 0.03 },
        flags: { behind: 0.05, slow: -0.1 },
        act: { part: 0.15, lure: -0.05, together: -0.12, spring: -0.15 },
        yes: {
          gather: 3,
          will: -1,
          text: 'You have {backing} at your back, and there is no behind. They have to come round to the front.',
        },
        no: { text: 'You go backwards, and there is one of them where {backing} should be.' },
        worth: 0.8,
        wears: 0.15,
      },
      {
        id: 'leader',
        label: 'Stare down the one that leads',
        needs: 'band',
        gaps: [2, 3, 4],
        base: 0.42,
        stat: { cha: 0.05, wis: 0.03 },
        flags: { lit: 0.08, high: 0.08, cloak: 0.05 },
        mood: { warning: 0.12 },
        why: { young: -0.2 },
        act: { part: 0.16, dare: 0.15, lure: -0.2, spring: -0.2 },
        yes: {
          gap: 1,
          will: -2.2,
          text: 'You look at that one and at nothing else. It is the first to look away, and the others saw.',
        },
        no: { text: 'You look it in the eye. It looks back, and the others spread out.' },
        worth: 0.88,
        wears: 0.14,
      },
      {
        id: 'onward',
        label: 'Go on, the way it leaves you',
        hint: 'further into its country',
        needs: 'cutoff',
        gaps: [2, 3, 4],
        base: 0.74,
        why: { young: -0.25 },
        act: { dare: -0.15, bluff: 0.1 },
        yes: { end: 'passed', text: 'You go on, not fast, and do not look round. It walks behind you for a while, and stops.' },
        no: { text: 'You go on, and it does not like the way you do it.' },
        worth: 0.92,
        wears: 0.1,
      },
    ],
    // how the common answers fare against these (added to their base chance)
    fare: {
      back: { dare: -0.34, part: -0.05, lure: -0.2, together: -0.2, cutoff: -0.1 },
      run: { dare: -0.25, part: -0.1, lure: -0.15, together: -0.15, cutoff: -0.05 },
      still: { dare: 0.24, lure: -0.2, together: -0.25, part: -0.1 },
      tall: { dare: 0.24, part: 0.05, lure: -0.25, together: -0.2 },
      metal: { dare: 0.1, together: -0.1 },
      kick: { lure: -0.25, together: -0.2 },
      cloak: { lure: -0.35, together: -0.25 },
      fire: { together: -0.1, lure: -0.15 },
      tree: { together: -0.15 },
    },
    cutoff: -0.35, // backing away, when it stands on the way back
    where: ['', 'One is behind you.', 'Two are behind you.', 'They are all round you.'],
    fell: 'The others see it fall, and are gone.',
  },
};
