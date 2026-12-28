/* Theft where people live but in no house of their own (commission 7): a cloud city, a merfolk hall, a floating town. You are
   always seen there, and made to put it back, and a window says so. In the houses of a town it is crime.js (commission 11).
   Where nobody lives (ruins, caves, dungeons, the wild, an empty house), things are free to take. */
import { emit, say } from './core.js';
import { inHome } from './crime.js';
import { NOTES } from './hooks.js';
import { TAKE_CHECKS } from './things.js';

const PLACE_PEOPLE = { city: 'a cloud-dweller', merhall: 'one of the merfolk', raft: 'a raftsman' };
TAKE_CHECKS.push((s, t, rec, name) => {
  if (!t.own || inHome(s)) return false;
  const who = PLACE_PEOPLE[rec.place] || 'someone';
  s.stats.caught = (s.stats.caught || 0) + 1;
  say(s, 'You lift the ' + name + ', and ' + who + ' sees you. You put it back.', 'bad');
  emit(s, 'caught', {
    title: 'Seen',
    text:
      who.charAt(0).toUpperCase() +
      who.slice(1) +
      ' sees you lift the ' +
      name +
      '. "That is not yours." You put it back where it was. In a place where people live, what lies about belongs to someone; in ruins and empty places it is anyone’s.',
  });
  return true;
});
NOTES.push((s) =>
  !s.stats.caught
    ? []
    : [
        {
          label: 'Seen',
          text: 'You have been caught lifting things ' + s.stats.caught + ' time' + (s.stats.caught === 1 ? '' : 's') + '.',
        },
      ],
);
