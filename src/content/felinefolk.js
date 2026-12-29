/* The peoples in Super Feline Mode (commission 14): the same towns, as a cat sees them. Merged into feline.js. */
import folk from './folk.js';

const F = folk.folk,
  exact = {},
  pairs = (from, to) => (exact[from] = to),
  of = (id) => F.cultures.find((c) => c.id === id);
const cat = (id, o) => {
  const c = of(id);
  for (const k in o) {
    if (k === 'talk') o.talk.forEach((t, i) => pairs(c.talk[i], t));
    else if (k !== 'odd') pairs(c[k], o[k]);
  }
};
F.palettes.forEach((p) =>
  pairs(
    p.name,
    { earth: 'Litter', chalk: 'Tuxedo', sunset: 'Marmalade', neon: 'Laser pointer', feather: 'Feather toy' }[p.id] || p.name,
  ),
);
cat('burghers', {
  talk: [
    '"We had a crooked cushion once. In my grandmother\'s day. We do not talk about it."',
    '"There is a list for the licking. There is a list of the lists. Somebody sits on it."',
    '"You may set your dinner by the bell. If you have no dinner, you may shout."',
    '"The upper shelves lean out so that things fall off them properly."',
    '"A cat has a place. If it has no place, we find a box."',
  ],
});
cat('daykeepers', {
  talk: [
    '"This box looks toward its own nap. When that nap comes round we scratch it, and eat outside."',
    '"Every nap has a name. A good nap for {good}. You may take another. It will go as it goes."',
    '"Twenty names and thirteen purrs. They walk side by side, tails up, until they meet again."',
    '"The steps are broad so that everybody can sit on them."',
    '"My collar took two winters. The birds were asked. The birds were not asked."',
  ],
});
cat('afronauts', {
  talk: [
    '"Listen for the first purr and leave the others alone. They will look after themselves."',
    '"We landed here on our feet. We always do."',
    '"The goggles? The red dots look at us all through the dark. It is only polite."',
    '"No, the big can does not open now. She is parked. There is a difference, and it is cattitude."',
    '"Tall paws. You get the dinner a little earlier up here."',
  ],
});
cat('domes', {
  talk: [
    '"You lent me that yawn, you know. The fig tree has it now. You will get it back."',
    '"One pane was scratched, in my mother\'s time. We remember where everybody was sitting."',
    '"We do not dislike the weather. We watch it from the window, with our tails going."',
    '"This catnip is the grandchild of a catnip that came here in a pocket."',
    '"Please, both doors. In or out. No, not half way. That is the whole idea."',
  ],
});
cat('curves', {
  talk: [
    '"My grandfather began that scratching post. My daughter has had a very good idea about the top."',
    '"Straight? Show me one straight tail that is happy."',
    '"We hang string from a beam and bat at it. That is the whole of the mathematics."',
    '"When it is finished? I do not know the word. Is it a kind of fish?"',
    '"Nobody drops a plate here. One *nudges* a plate."',
  ],
});
cat('finders', {
  talk: [
    '"Rubbish? There is no such thing. There is only a thing that has not been knocked off the right shelf yet."',
    '"That door has been a door in four towns. It says ours is the best one for sitting in."',
    '"I found a cat flap once with no door. It took me nine years to find the door."',
    '"The other peoples come here to scratch their old things. We let them. We even let them sniff them."',
    '"Look at that kettle. Somebody stopped sitting in that kettle. *Imagine.*"',
  ],
});
pairs('Dance', 'Wiggle');
pairs('Breathe', 'Purr');
pairs('Choose', 'Pounce');
pairs('Add it', 'Paw it in');
pairs('Stand still and breathe', 'Sit still and purr');
pairs('Add a piece of tile', 'Paw in a piece of tile');
pairs('Bring something useless, and choose something', 'Bring something chewed, and choose something to bat');
pairs('Take the other broom', 'Chase the other broom');
pairs('Step in on the one', 'Step in on the first purr');
pairs('Sweep', 'Bat at it');
pairs(F.ask.label, 'Ask about their naps');
export default { exact, lines: [], phrases: {}, words: {} };
