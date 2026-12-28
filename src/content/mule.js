/* The mule (commission 13): once an item in the pack, now a beast that walks behind you, with a name, an opinion and a thirst.
   Rules: rules/mule.js.
   names     one is given with it                    moods  one for each day: words, now and then, and what it does (mods) while it lasts
   dry       how long it goes without water before it says so (`asks`, hours) and before it hardly goes (`sulks`); it drinks by itself
             wherever there is sweet water, so this only comes up in dry country. `gives`: what it costs to let it drink from your skins
   feels     what it knows before you do: bad ground you cannot see for weather or dark, and things about in the night
   rides     what can go behind it, or carry you along: where it is made for (`lands`: climates; none: anywhere), whether it wants
             the mule, mods, and ground it is good or bad on (`on`: { ground: how much longer a step takes }). `open`: only by day in
             open land. One at a time. Made at a workbench of your own; a cart can be bought at a stable
   stable    the beast that follows you may stay there too, and comes out with you on the first day (`rested`: what a night in it does for the mule) */
export default {
  mule: {
    names: ['Turnip', 'Bishop', 'Thursday', 'Aunt', 'Gravel', 'Pudding', 'Mercy', 'Old Tax', 'Button', 'Reason', 'Nettle', 'Dumpling', 'Sergeant', 'Plum', 'Perhaps', 'Bucket'], // prettier-ignore
    met: 'They say that its name is {name}, and that it knows.',
    moods: [
      { id: 'steady', w: 5, says: ['{name} walks with its head low, thinking of nothing at all.'] },
      {
        id: 'glad',
        w: 2,
        says: [
          '{name} is in a good temper, for a mule: it has bitten nobody.',
          '{name} trots a few steps, and looks round to see who did that.',
        ],
        mods: [{ stat: 'moveTime', op: 'mul', value: 0.95 }],
      },
      {
        id: 'set',
        w: 2,
        says: [
          '{name} stops in the middle of the way, and considers it. You wait. There is nothing else to be done.',
          '{name} has decided that this is far enough, and then, after some time, that it is not.',
        ],
        mods: [{ stat: 'moveTime', op: 'mul', value: 1.05 }],
      },
      { id: 'proud', w: 1, says: ['{name} will not look at you today. You go over what you may have said.'] },
      { id: 'hungry', w: 1, says: ['{name} has eaten something that was on your sleeve. It may have been the sleeve.'] },
    ],
    dry: {
      asks: 34,
      sulks: 60,
      gives: 1.5,
      asked: '{name} has put its nose against the water skin, and leaves it there.',
      sulky: '{name} will go no faster than this until it has had something to drink.',
      mods: [{ stat: 'moveTime', op: 'mul', value: 1.2 }],
      button: { label: 'Let {name} drink', hint: '1.5 of your water' },
      said: '{name} drinks out of your hat, all of it, and breathes on you.',
      drinks: '{name} drinks for a long time, and lifts its head, and drinks again.',
    },
    feels: {
      ground: '{name} has stopped, and will not put a foot to the {dir}. There is something wrong with the ground there.',
      about: '{name} has both ears to the {dir}, and has stopped chewing.',
      far: 4,
    },
    down: '{name} looks at the way down, and at you, and begins on the grass.',
    up: '{name} is where you left it, and pretends not to have worried.',
    storm: '{name} turns its back to the weather and lets it get on with it.',
    note: '{name} walks behind you and carries 10 for you.',
    thirsty: ' It has not drunk for a good while.',
    rested: {
      hours: 20,
      mods: [{ stat: 'moveTime', op: 'mul', value: 0.92 }],
      note: ' It has slept in its own stable, and steps out like a colt.',
    },
    rides: [
      {
        id: 'cart',
        name: 'Cart',
        mule: true,
        price: 45,
        carry: 14,
        on: { hill: 1.2, mountain: 1.45, forest: 1.3, river: 1.3, special: 1.15 },
        text: 'Carry 14 more. Good on roads and on the flat, slow anywhere else. It wants a mule.',
        does: 'The cart comes along behind, and says the same thing over and over with one wheel.',
        needs: { salvage: 4, hide: 1, fuel: 5 },
        mins: 240,
      },
      {
        id: 'sledge',
        name: 'Sledge',
        lands: ['cold'],
        carry: 9,
        on: { plain: 0.85, river: 0.85 },
        else: 1.35,
        text: 'Carry 9 more, and quicker over flat snow. Where there is no snow it is a heavy box.',
        does: 'The sledge runs over the crust with a sound like a long breath.',
        needs: { salvage: 2, hide: 2, fuel: 4 },
        mins: 180,
      },
      {
        id: 'sailcart',
        name: 'Sail Cart',
        lands: ['hot', 'steppe', 'ashen'],
        carry: 6,
        open: true,
        on: { plain: 0.72, special: 0.85, hill: 1.35, mountain: 1.6, forest: 1.5, river: 1.3 },
        else: 1.2,
        text: 'Three wheels and a blanket for a sail. Carry 6 more, and fly over open flat ground by day. Everywhere else you pull it, and the mule watches.',
        does: 'The wind takes hold of the blanket, and the ground begins to go by. {mule}',
        mule2: '{name} runs behind, shouting.',
        needs: { salvage: 4, hide: 3, fuel: 3 },
        mins: 240,
      },
    ],
    one: 'You have one thing on wheels or runners already, and only so many hands.',
    noMule: 'You put your back to it, and it does not move. It wants a mule.',
    stable: {
      pet: '{what} goes in at the stable door as if it had been built for it, turns round twice, and lies down. It seems to live here now.',
      petHome: '{what} comes out of the stable to see who it is. It is you, and that will do.',
      hears: '{what} has come out with you this morning. It stops, and looks {dir}: {n}.',
      note: 'In the stable: {names}.',
    },
  },
};
