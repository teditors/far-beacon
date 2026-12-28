/* Kinds of creature (commission 12), one file each. A new kind is a new file here: its day, what it notices, what it is
   like in each mood, what it does when you meet it, and what works on it. Read by rules/beasts.js (its days and signs)
   and rules/encounters.js (meetings). Whatever a kind leaves out is as in content/beasts.js and content/encounters.js.

   its days   habits: the days it may keep (content/beasts.js), one for each species; pack [least, most]; pace: tiles an
              hour; range: how far from its den it goes; drinksWithin: tiles; sight, hear, scent: how many tiles off it
              notices you, at best; light: how much further it sees somebody who carries one; haunts: kinds of place it
              visits; follows: how far off it still comes after you;
              one, many, call, smell, den, coming, stop, out: words; track: what its prints are called; print: their shape
   its looks  moods, reasons: words of its own for them
              whys: its own reasons and their weights (else content/beasts.js); feels: { reason: mood }
   game       it lives in the land beside the creatures every region has always had (content/wildlife.js says how many).
              body: hit points, armour, blows and experience, as the forms of content/creatures.js; names: by its cut;
              sole: it has no first name; tame: it can be come up to; shuns: it runs when it notices you; reach: how
              many tiles off it stops you (1 unless told; 0 on its own spot only; -1 never); deaf: it notices nobody;
              flies; gift: what comes of making friends with it (rules/wildlife.js)
   meetings   meets: { mood: { far, close, near: what it may do } }; acts: what those are (as in content/encounters.js);
              ease: { flag: how much easier everything is then }; ends: words of its own for how a meeting ends;
              answers: { id: false (no use at all) or what differs: add (to the base chance), and any field of the answer };
              own: answers for this kind only */
import hound from './hound.js';
import brute from './brute.js';
import serpent from './serpent.js';
import wight from './wight.js';
import grazer from './grazer.js';
import bird from './bird.js';
import fox from './fox.js';
import boar from './boar.js';
import lantern from './lantern.js';
import hill from './hill.js';
export default { kinds: { hound, brute, serpent, wight, grazer, bird, fox, boar, lantern, hill } };
