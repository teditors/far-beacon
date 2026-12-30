/* The words of Wandering (commission 17; rules/wander.js). */
export default {
  wander: {
    turned: 'You put down what was hurrying you. Nothing here will harm you now, and nothing is late.',
    arrive: 'You take the way you know, and it is over sooner than you thought. {town}.',
    // how to choose it
    choice: {
      ordinary: { name: 'A journey', text: 'Water, weather, creatures and a great trouble to mend. Things can go wrong.' },
      wander: {
        name: 'Wandering',
        text: 'The same world, with nothing in it to harm or hurry you. Go where you like, look at things, and go straight back to any town you have been to.',
      },
    },
    settings:
      'Wandering: nothing in this world harms or hurries you any more, and you can go straight to any town you have been to. Once turned, it stays so.',
    // after what they are and where
    beasts: [
      'They look up, and go on with what they were doing.',
      'You are looked at, and let be.',
      'Nothing here is afraid of you.',
    ],
  },
};
