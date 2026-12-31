/* The Grand Tour (commission 17; rules/tour.js): its words. */
export default {
  tour: {
    name: 'The Grand Tour',
    // in the choice of ways to play: a wanderer's world, with everybody in it
    text: 'Wandering, in a world with every people in it, each in the land they like best, and one great road that goes by them all.',
    begin:
      'You have a road book with you, and it has one road in it. It goes by {n} towns, and every people there is lives beside it. Begin at {first}.',
    next: 'The great road goes on from here to {name}, to the {way}.',
    last: 'The great road ends here. It does not look like a road that has ended. It looks like one that has sat down.',
    note: 'The great road',
    been: ' (you have been there)',
    // by the kind of stop, for the road book
    stops: {
      own: 'home of {one}',
      met: 'where {one} and {two} came together',
      cond: 'of {one}; the road book says only: go and see',
      odd: 'of {one}, and marked with three question marks',
    },
  },
};
