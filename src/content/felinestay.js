/* Super Feline Mode's words for the reasons to stay (commission 13): who comes to the Box, what goes wrong with it, the cats
   next door, what the colonies lack, and the last page. Written beside the texts they stand for, as in felinehome.js. */
import S from './stay.js';
import A from './after.js';

const exact = {},
  lines = [];
const pairs = (text, cat) => {
  const parts = text.match(/\{\w+\}/g);
  if (!parts) return void (exact[text] = cat);
  let re = text.replace(/[.*+?^$()|[\]\\]/g, '\\$&'),
    line = cat;
  parts.forEach((p, i) => {
    re = re.replace(p, '(.+?)');
    line = line.replace(p, '$' + (i + 1));
  });
  lines.push([re, line]);
};
const s = S.stay,
  who = (id) => s.callers.find((q) => q.id === id) || s.woes.find((q) => q.id === id);
// text, what they say (or how it stands), and then each option: label, what comes of it
const door = (id, role, text, says, opts) => {
  const q = who(id);
  if (role) pairs(q.role, role);
  pairs(q.text, text);
  if (says) pairs(q.says || q.note, says);
  for (const [k, label, done] of opts || []) {
    const o = q.options.find((x) => x.id === k);
    pairs(o.label, label);
    if (done) pairs(o.say, done);
  }
};

pairs(s.button, '{name} is at the flap');
pairs(s.gone, '{name} has slunk off. The mat still smells of them.');
door('pedlar', 'a stray with a sack', 'A stray is sitting on your mat with a sack, as if it were their mat.', '"I saw a warm Box from the path. A warm Box means a bowl, and a bowl means somebody short of something."', [['news', 'Ask what they have sniffed', '"Paths. Weather. A dog that could open a flap."']]); // prettier-ignore
door('pilgrim', 'an old tom', 'An old tom is asleep against your Box, in a perfect circle.', '"I can sleep out here," says the old tom, not opening an eye. "I only say so because it is raining on my ear."', [['in', 'Let them have half the cushion', 'They take all of the cushion. In the morning they show you a place on the map with one claw.'], ['out', 'Push a blanket at them', 'They knead it for an hour, and leave it on the mat with a feather on top.']]); // prettier-ignore
door('family', 'a litter', 'There is a whole litter on the path, with a cushion, and a ball, looking at your lid.', '"I am {name}, the {craft}," says the biggest. "They said in {town} that there was a Box out here with sun on it. We thought: where there is one."', [['yes', '"There is sun for everybody"', 'By dark they have a Box up. By the next dark they have an opinion about where you sit.'], ['wait', '"Come by after my nap"', '"We will go round by the south, then," they say. Your nap is long, and they know it.'], ['no', '"This is my sun"', '{name} looks at the sun, and at you, and nods. "I would have, too."']]); // prettier-ignore
door('hiding', 'somebody under the sofa', 'The Box is very quiet, the way it is when there are eyes under something.', '"Please," say two eyes under the sofa. "Only until it is dark."', [['ask', 'Ask what they knocked over', '"A vase," say the eyes. "It was the wrong vase."'], ['hide', 'Say nothing, and sit in front of them', 'You wash one leg for a long time. In the morning there is nobody under the sofa. The bowl has been licked very clean.'], ['go', 'Hiss, a little', 'They go out through a gap that no cat could go through. It takes no time at all.']]); // prettier-ignore
door('askers', 'a very well brushed cat', 'Two very well brushed cats are sitting in your garden. One of them is looking at your high place through the window.', '"Somebody came this way," says the one with the collar. "Thin. Quick paws. You would remember."', [['no', 'Blink, slowly', '"No," says the one with the collar, looking at the two bowls. They are a long time going down the path, and look back twice.'], ['yes', 'Point with your tail', 'The treats are new, and all of the same kind. You bury them, and later you move where you buried them.']]); // prettier-ignore
door(
  'thanks',
  null,
  'Under the sofa, where somebody sat once, there is a parcel, and a great deal of fur. "It was a horrible vase."',
);
door('letter', null, 'There is a note under the flap. "I used to sit there. I am owed {owed} treats for it. I will come by. I am sorry about the garden, if that was the garden. {name}."'); // prettier-ignore
door('creditor', 'who wrote the note', 'Somebody small is waiting by your garden, staring at a point just beside you.', '"{owed} treats," says {name}. "I did not make the rule. I only sat there first."', [['pay', 'Pay up', '{name} rubs one cheek on the corner of the Box, very exactly, and says that now it is yours, down to the middle.'], ['later', '"I am asleep"', '"Yes," says {name}. "It is hardly ever a good time." They drink some of your water, from the good bowl.'], ['no', '"I sat here second, and better"', '{name} looks at you for a full minute. "I shall have to tell people that you are a dog," they say.']]); // prettier-ignore
door('rival', 'an explorer, they say', 'Somebody is lying on your cushion.', '"{name}," they say, not moving. "You will have heard of me. {lands} rooms, I have been in. How many is it with you? No, do not get up."', [['where', 'Ask what you slept through', '"Oh, there is a place." They pat it on your map. "I will look in again. Do try and get out."'], ['feet', 'Look at the paws', 'They look at them too. After a while they put them away underneath. "I will look in again," they say.']]); // prettier-ignore
door('rival2', null, '{name} is on your mat, with a new bell.', '"{lands} rooms, it is now," says {name}. "And you?"');
{
  const [more, less] = who('rival2').options;
  pairs(more.say, 'There is a long silence. The bell does not ring. "Which way did you go?" says {name}, quite differently.');
  pairs(less.say, '"It is a good Box," says {name} kindly. "I can see how one would not want to leave it."');
}
door('kin', 'somebody from {town}', 'Somebody is sitting at the end of the path with their tail round their feet. They have come from {town}, by themselves.', '"You are the one that {lost} went with," they say. "I only want to know where."', [['tell', 'Tell them, slowly', 'You sit with them, very close, and not looking. It takes until the sun has gone off the cushion. They ask you to say one part again.'], ['part', 'Say that it was like falling asleep', '"Yes," they say. "They always were." They lean on you for a moment, and do not ask the other thing.']]); // prettier-ignore
door('song', 'a yowler', 'Somebody is going by on the fence, yowling. It is about you. It is wrong in most places.', '"Is this the Box?" says {name}. "I had it as a castle. It yowled better."', [['right', 'Correct the yowling', 'You take out the dragon, and the dogs, and nine of the ten nights. What is left is quite short, and you find that you have to wash.'], ['leave', 'Leave it, it is flattering', 'You are nine feet long in it. You give {name} a treat, and stretch, to help.']]); // prettier-ignore

door('frost', null, 'There is a cold spot by the flap that was not there before. A great cold is coming, by day {due}. It would want 6 warm things by the radiator to keep it out.', 'A great cold by day {due}.', [['wood', 'Hoard warm things against the cold', 'You heap them up, and lie on top, to be sure. It is a good heap.']]); // prettier-ignore
pairs(
  who('frost').kept,
  'The cold came, and sat outside the flap for two nights, and was not let in. It is not nice, being the one outside.',
);
pairs(who('frost').not, 'The cold has been in. The water has a lid on it. By evening the radiator has seen to it.');
pairs(who('frost').night, 'The cushion is damp. It is a nap like any other nap.');
door('den', null, 'Something has moved in under the Box. There are small voices in it, and one that is not small. It will not bother you if you do not go near. It does not let you nap, either.', 'Something has its small ones under the Box.', [['feed', 'Leave it a treat', 'You put it down and go in, and look out of the window as if at something else. In the morning it is gone.'], ['round', 'Nap at the other end', 'It is colder, at the other end, but there is a moth.']]); // prettier-ignore
pairs(who('den').kept, 'Nobody is under the Box. There are prints of all sizes going away from it, and one small set that comes as far as the flap, and sits down, and goes after the rest.'); // prettier-ignore
pairs(who('den').not, 'It has moved its small ones in the night, by the neck, past your window.');
pairs(
  who('den').night,
  'There were voices under the Box all night, saying one thing over and over. You know that thing. It is "food".',
);
door('sick', null, '{ill} is hot, and will not come out from under the blanket. It is not the dangerous kind. It would be shorter with a pill, or a few green things.', '{ill} is under the blanket.', [['cure', 'Give them the pill', 'It takes two of you and a towel. {ill} tells you what it tasted like, for an hour.'], ['sit', 'Sit on them', 'You sit on them until morning, purring. It is very good for people. {ill} asks whether you have been fed. You say that you have not.']]); // prettier-ignore
pairs(who('sick').kept, '{ill} is up, and says that the purring was too loud, and that they will not forget it.');
pairs(who('sick').not, '{ill} is up again, and thinner, and is not speaking to you.');
door('stones', null, 'There is a line across your garden that was not there before, and it smells. {town} says that it has always been here. It has not.', '{town} has sprayed right up to your flap.', [['read', 'Show them the old scratches', 'You take them to the old post at the corner, and sniff it, loudly. Nobody says anything. It is a good deal older than they are.'], ['fence', 'Build a fence that both can sit on', 'By evening there is somebody on it. By dark there is somebody at each end of it.']]); // prettier-ignore
pairs(who('stones').kept, 'Two cats from {town} are on the fence, not looking at you, in a friendly way.');
pairs(who('stones').not, 'The smell has come a step nearer. You step over it. So does everybody.');

const n = s.near;
pairs(n.page, 'The cats next door');
pairs(n.named, 'Somebody has scratched a word on the post where the path begins. It says {place}. You had not known that it was a place. You rub your cheek on it.'); // prettier-ignore
pairs(
  n.heir,
  'The cats next door come out to look at you. {name} brings half a mouse. "You will want to know where things are."',
);
pairs(n.got, '{name} drops it at your feet, and looks the other way.');
pairs(s.bowl.label, 'Put a bowl out');
pairs(s.bowl.note, 'for whoever drinks here');
pairs(s.bowl.done, 'You put a bowl out by the water, and sit next to it for a while, so that it is clear whose bowl it is.');
const l = s.living;
pairs(l.label, 'What does {town} meow for?');
pairs(l.title, 'What {town} is meowing for');
pairs(
  l.asks,
  '"What we want," says {merchant}, "and cannot reach, is {what}. {why} I would give {pay} treats for it, and purr."',
);
pairs(l.again, '"You know the way now," says {merchant}. "I have put more in the bowl, before you ask."');
pairs(l.rest, '"We are full, thanks to you. Ask us after day {day}. We will have forgotten."');
pairs(l.done, '{merchant} pushes them over one at a time, for the pleasure of it: {pay} treats.');

const b = A.book,
  a = A.after;
pairs(b.title, 'The last page (sat on)');
pairs(b.older.one, 'There was somebody on the cushion before them. It was still warm.');
pairs(b.unheard, 'If anything was wrong in the world, nobody woke them for it.');
pairs(b.close.lamp, 'The Box is warm.');
pairs(b.close.heir, 'The Box is warm. The next one will find the flap open.');
pairs(b.close[''], 'The bowl is where it was, and so is the sun.');
pairs(a.stay.label, 'Stay on this cushion');
pairs(
  a.begin,
  'It is over, and it is morning. Nobody wants you to do anything. You find that you are looking out of the window.',
);
pairs(a.title, 'Still to do, if you feel like it');
pairs(a.none, 'There is nothing left that this world asks of you. You could have a nap.');
const aim = (id, name, text, done) => {
  const q = a.aims.find((x) => x.id === id);
  pairs(q.name, name);
  pairs(q.text, text);
  pairs(q.done, done);
};
aim('tell', 'Sit with their families', 'Somebody did not come back with you, and their people are still at the window.', 'There is nobody left at the window. It does not make it lighter. It makes it finished.'); // prettier-ignore
aim('home', 'Finish the Box', 'There is always one more thing to drag in.', 'There is nothing more to drag into the Box. You walk round it twice, and sit in a different one.'); // prettier-ignore
aim('folk', 'Bring a human home', 'Somebody from a colony, with warm knees.', 'There are knees in the Box.');
aim('lands', 'Sit in every room', 'Go once into every room there is.', 'You have sat in every room there is. All the doors were open. You asked for them to be opened anyway.'); // prettier-ignore
aim(
  'troubles',
  'Look into the other troubles',
  'There are colonies that still cannot nap.',
  'As far as you know, everybody napped today.',
);
aim('signs', 'Read all the scratches', 'Learn every one of the old scratches.', 'You know all their scratches now. It was mostly about dinner.'); // prettier-ignore
aim('unknown', 'Go where no cat has been', 'There are ways down, and up, and through, that you have not sniffed.', 'You have been down every stair and through every door, and wanted to go back out of each of them at once.'); // prettier-ignore

export default { exact, lines, phrases: {}, words: {} };
