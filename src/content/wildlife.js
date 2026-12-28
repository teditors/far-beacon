/* The game of the land (commission 12, the `wildlife` piece): the creatures that live beside the seven every region has
   always had, most of them harmless. What each is like is in content/kinds/. Read by rules/wildlife.js.

   herds     by kind: how many of them a region has, [least, most], or chance: how likely it is that there is one
   odd       the impossible beasts: at most one in a region, this often; home: how often in the country you start in
   treats    what each will take from the hand: materials, in order; else your supper, if it eats that
   friends   how often a scrounger must be fed (or won over) before it goes with you, and how far off it hears a hunter
   herd      an hour's sleep among a herd that knows you: minutes, and what it gives
   carcass   what the birds have left where something was killed, once a day: materials; early: hours you have */
export default {
  wildlife: {
    herds: {
      grazer: { n: [1, 2] },
      bird: { chance: 0.8 },
      fox: { chance: 0.6 },
      boar: { chance: 0.55 },
    },
    odd: { chance: 0.16, home: 0.22, kinds: ['lantern', 'hill'] },
    treats: { grazer: { mats: ['herbs'] }, fox: { mats: ['bone', 'hide'], supper: 1 }, lantern: { fuel: 1 } },
    friends: { after: 2, hears: 5 },
    herd: { mins: 120, warmth: 35, stamina: 40 },
    hill: { mins: 60, warmth: 15, stamina: 25, water: 3 },
    carcass: { mats: [{ bone: 1 }, { bone: 1, hide: 1 }, { bone: 2 }] },
  },
};
