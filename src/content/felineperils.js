/* Super Feline Mode's words for the troubles of the journey (commission 12, part three). Thin ice is a floor that has just
   been mopped, soft ground a litter tray without a bottom, loose rock the top of the bookcase, a flood the bath running
   over, a grass fire the garden sprinkler, fog the steam from the bath; the thief is a raccoon.
   Written beside the texts they stand for (`pairs`), so that a text can be changed in one place: a text with {parts}
   becomes a pattern, any other an exact one. A text left out here gets its words changed one by one, like any other. */
import hz from './hazards.js';
import il from './ills.js';
import lo from './astray.js';
import pl from './plans.js';
import rl from './roadlore.js';

const exact = {},
  lines = [];
const pairs = (text, cat) => {
  if (!text || !cat) return;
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
// q: { name, mood, opens, stages, last, a: { answer: [label, hint, yes, no] } }
const moment = (M, q) => {
  pairs(M.name, q.name);
  pairs(M.mood, q.mood);
  pairs(M.opens, q.opens);
  (q.stages || []).forEach((t, i) => pairs(M.stages[i], t));
  pairs(M.last.text, q.last);
  for (const id in q.a) {
    const A = M.answers.find((x) => x.id === id),
      [label, hint, yes, no] = q.a[id];
    pairs(A.label, label);
    pairs(A.hint, hint);
    pairs(A.yes.text, yes);
    if (A.no) pairs(A.no.text, no);
  }
};
const H = hz.hazards,
  I = il.ills,
  L = lo.astray,
  P = pl.plans,
  T = rl.roadlore;

/* ---------- the land ---------- */
pairs(H.kinds.ice.known, 'wet tiles');
pairs(
  H.kinds.ice.sign,
  'To the {dir} the tiles are shiny, and they squeak. Somebody has just mopped there. By prowl-time it will be dry again.',
);
pairs(H.kinds.sand.known, 'deep litter');
pairs(
  H.kinds.sand.sign,
  'To the {dir} the litter is very smooth, and there is no pawprint on it. Every cat has gone round. Cats know.',
);
pairs(H.kinds.rock.known, 'wobbly shelf');
pairs(
  H.kinds.rock.sign,
  'To the {dir} the books are leaning. A bottle cap rolls off the top while you look, and nobody pushed it.',
);
pairs(H.kinds.flood.known, 'bath running over');
pairs(
  H.kinds.flood.sign,
  'The milk has gone soapy, and carries a rubber duck. Somebody has left the tap on upstairs. In a nap this will be a BATH.',
);
pairs(
  H.kinds.flood.dry,
  'A cool draught comes down the drain, and behind it a sound like a bath being emptied. All of it. This way. Leave.',
);
pairs(H.kinds.flood.up, 'To the {dir} the bath is running over, fast and full of bubbles. Somebody will notice in {hours}.');
pairs(H.kinds.fire.known, 'the sprinkler');
pairs(H.kinds.fire.far, 'Spray to the {dir}, going up in a great curve. The {wind} is behind it, and {way}.');
pairs(
  H.kinds.fire.near,
  'You can hear it now, to the {dir}: tss, tss, tss, tss. It does not go over pebbles, or the path, or where it has been.',
);
pairs(H.look.label, 'See which way the sprinkler goes');
pairs(H.look.open, 'It will not reach the {dir}. Go that way: {tiles}. Go as if you had always meant to.');
pairs(H.look.shut, 'It is all round. The part that is wet already is the way out. Oh no.');
const M = H.moments;
moment(M.ice, {
  name: 'Freshly mopped floor',
  mood: 'under your beans',
  stages: [
    'One paw goes a little further than you sent it. One more step like that, and all four will.',
    'Your back legs are overtaking you. You have made this look deliberate for as long as you can. The next thing is the bucket.',
    'You are in the bucket. You are in the BUCKET, up to the chest, and it is wet, and somebody may have seen.',
  ],
  last: 'You do not know how you got out. You are behind the sofa, half your size and twice as angry.',
  a: {
    back: [
      'Back, in your own pawprints',
      '',
      'Bean by bean, holding your whiskers still. Nobody slides.',
      'You put one bean beside the print, and off it goes.',
    ],
    crawl: [
      'Lie flat and pour yourself across',
      '',
      'You go over as a liquid, pushing the toy box before you.',
      'It is slippery lying down as well. Now your tummy knows it too.',
    ],
    dash: [
      'Zoom for the far rug',
      '',
      'Your legs go for some time before you do. Then you do.',
      'Four strides, and the fifth is a sofa leg.',
    ],
    pole: [
      'Hook the {pole} over the edge of the bucket',
      '',
      'It holds. One paw, and then the other, and then a great deal of shaking.',
      'It slides away over the wet tiles. Ting, ting, ting.',
    ],
    throw: [
      'Let {spare} go for a slide',
      'it goes in the bucket',
      'It goes in, and you do not. You watch it, as if you had wanted to see that.',
      'It goes in, and that has not helped, but it was quite interesting.',
    ],
    break: [
      'Tip the bucket over from inside',
      'long and very wet',
      'You lean, and it leans, and the whole of it goes over, and you walk out with the tide.',
      'It is a heavy bucket. You are a small cat.',
    ],
    kick: [
      'All four legs at once, straight up',
      '',
      'You leave the bucket the way toast leaves a toaster.',
      'The rim is wet too. Of course it is.',
    ],
  },
});
moment(M.sand, {
  name: 'The bottomless litter tray',
  mood: 'has your paw',
  stages: [
    'It takes your paw, and does not give it back. If you sit here it will have the leg as well.',
    'You are in to the elbows, all four. Every shake puts you deeper.',
    'It has you by the tummy, and it is patient. Much more, and you come out without your toy box.',
  ],
  last: 'You get out in the end, a bean at a time, without what was in your mouth, and with litter in places you will find next week.',
  a: {
    back: [
      'Pull it out, and shake it',
      '',
      'It lets go with a sound like a kiss. You shake that paw for as long as you like.',
      'You shake one paw free, and the other three go in.',
    ],
    flat: [
      'Roll over, and be a rug',
      '',
      'You lie down on it as if it were a sunbeam, and draw your paws up slowly. It holds you.',
      'You lie back. It is not a sunbeam.',
    ],
    pole: [
      'Feel for the rim with the {pole}',
      '',
      'There is a rim under it, no wider than a windowsill. You are very good at windowsills. You remember where it is.',
      'It goes down, and down, and finds nothing. Who fills this thing?',
    ],
    rope: [
      'Swat your string round something',
      '',
      'It catches. You climb it, claw over claw. It is what string is for.',
      'It comes back, and you nearly forget everything else and chase it.',
    ],
    throw: [
      'Drop {spare}',
      'it is the tray’s now',
      'You are lighter without that. You come up by a whisker.',
      'You watch it go under, with interest. You have not come up at all.',
    ],
    thrash: [
      'DIG. DIG. DIG.',
      '',
      'You dig until it is somewhere else, and come out on the other side with an expression.',
      'The more you dig, the more of it there is.',
    ],
  },
});
moment(M.rock, {
  name: 'The wobbly bookcase',
  mood: 'above your ears',
  stages: [
    'Bottle caps come skipping down past you. Something up there is only just at rest. You know that feeling. You have often been the reason.',
    'A dictionary goes by, open at D, and the whole shelf has begun to lean. It is coming down.',
  ],
  last: 'It goes over you like a laundry cart. When it is quiet you dig yourself out of the encyclopaedias, holding up one paw for everybody to see.',
  a: {
    back: [
      'Go back on beans-tip',
      '',
      'You go back as if somebody were asleep up there. They snooze on.',
      'Your tail. It was your tail. It touched one paperback.',
    ],
    wait: [
      'Sit under the desk till it is done',
      '',
      'It comes down in its own time, and past you. You wash one paw. Then you go on.',
      'It is a smaller desk than it looked.',
    ],
    shout: [
      'Push something off, and stand back',
      '',
      'One paw, one bottle cap, and the entire shelf. It is the best thing you have ever done. It is quite safe now.',
      'You push it. It was nearer than you thought.',
    ],
    dash: [
      'Zoom under it',
      '',
      'You go by with your ears flat, and it goes by behind you.',
      'One of them finds you. It was poetry.',
    ],
    pack: [
      'Get down, with the toy box over your ears',
      '',
      'You sit small under it and listen to it being hit by novels. Then you go on, a little deaf.',
      'You get in the box. The box is not enough. You did not know that could happen.',
    ],
  },
});
moment(M.flood, {
  name: 'The bath is running over',
  mood: 'and it is getting higher',
  stages: [
    'It is at your knees, and it is WARM, and there are bubbles. In a moment it will be at your tummy.',
    'Your feet are off the floor. A sponge goes by. You are going where the sponge goes.',
  ],
  last: 'It rolls you over the bath mat for as long as it likes, and leaves you in a room you have not seen before, clean. CLEAN.',
  a: {
    back: [
      'Get out, now, up anything',
      '',
      'You go straight up the towels. Behind you the bath takes the place where you sat.',
      'The towel comes away in your claws.',
    ],
    brace: [
      'Lean on the {pole} and wade across',
      '',
      'You go over on two legs, like a person, and nobody must ever know.',
      'It takes your legs from under you, all four.',
    ],
    rope: [
      'Tie yourself to the taps',
      '',
      'You sit on the taps, tied on like washing, until somebody pulls the plug.',
      'What you tied it to is a loofah.',
    ],
    swim: [
      'Leap for the other side',
      '',
      'You very nearly do not touch it. You come out on the side you wanted, wet to the knees and livid.',
      'You get as far as the middle, which is the wettest part.',
    ],
    float: [
      'Sit in it like a duck, and let it take you',
      '',
      'You sit in it with your feet before you, fending off the soap, and at the door it puts you out.',
      'The soap finds you first.',
    ],
    branch: [
      'Catch hold of the shower curtain',
      '',
      'You catch it, and ping, ping, ping go the rings, and it holds.',
      'It comes with you, ping, ping, ping, ping.',
    ],
  },
});
moment(M.fire, {
  name: 'The sprinkler',
  mood: 'tss tss tss tss',
  stages: [
    'There is spray in the air now. It is a hundred steps off, and comes round faster than you walk. Next it will be all round you.',
    'It is on three sides, taller than you are, and there is a drop on your nose. In a moment it will be here.',
  ],
  last: 'It goes over you. All the way over. Afterwards you sit on the wet lawn, half the cat you were, and nobody had better say anything.',
  a: {
    across: [
      'Zoom across the draught, not before it',
      '',
      'It is long, and not very wide. You zoom along the edge of it, and round the end.',
      'It is wider than your whiskers.',
    ],
    burn: [
      'Roll your own patch flat, and sit in it',
      '',
      'You sit where there is nothing left to water, looking smug. It goes round you.',
      'It will not lie flat. Then it does, on the wrong side of you.',
    ],
    wet: [
      'Through it, under your cosy cape',
      '',
      'Over your ears with it, pick the lowest place, and zoom. Four strides, and it is behind you.',
      'You meet it at its very wettest, and come back out.',
    ],
    dig: [
      'Dig a hole and put your face in it',
      '',
      'What you cannot see is not there. It goes over you with a noise like a bath.',
      'The lawn is as hard as a table.',
    ],
    before: [
      'Zoom before it',
      '',
      'You zoom until you have forgotten why, and it is dry there.',
      'You zoom, and it comes round, and it does not get sleepy.',
    ],
  },
});

/* ---------- what is wrong with you ---------- */
const ILL = {
  feet: [
    'cold beans',
    'Your beans are white, and you cannot feel them: every step costs more, and you cannot zoom. A sunbeam will bring them back.',
    'Your beans tingle like fizzy milk. It means that they are yours again.',
  ],
  sun: [
    'too much sunbeam',
    'You stayed in the sunbeam too long. You will never admit it. You crunch more and prowl slower. Three naps in the shade, or kibble dust on your head.',
    'The carpet lies still again.',
  ],
  glare: [
    'flash in your eyes',
    'Somebody has taken your photograph, with the flash: you see no further than your whiskers. Bind them and nap, or wait for the dark.',
    'You can look at things again, and do, for a long time, for no reason.',
  ],
  ankle: [
    'a sore paw',
    'You hold up one paw. It is a very sore paw. Everybody must be told. Bandage it, or give it a caturday and a half. A feather wand helps.',
    'You have forgotten which paw it was.',
  ],
  fever: [
    'hairball fever',
    'You go hot and cold and make the noise: naps do you half the good, and you are always peckish. Catnip tea, a groomer, or ten naps somewhere dry. Prowl on with it, and it will wear you down.',
    'Hrrk. There it is, on the rug. You feel wonderful.',
  ],
  burns: [
    'wet paws',
    'All four of them are wet. You cannot swat properly, or dig, or think. Licking, or two caturdays.',
    'Dry, and fluffier than before.',
  ],
};
for (const id in ILL) {
  const q = I.list[id];
  pairs(q.name, ILL[id][0]);
  for (const n of ['Your ' + q.name, q.name[0].toUpperCase() + q.name.slice(1)])
    pairs(n, 'What is wrong with you: ' + ILL[id][0]);
  pairs(q.text, ILL[id][1]);
  pairs(q.well, ILL[id][2]);
}
pairs(
  I.list.fever.worse,
  'Your legs go their own way, and there is a mouse beside you who is not there. Lie down, or this is where it ends.',
);
pairs(I.list.fever.end, 'You sit down to look at a spot on the wall, and forget what it was.');
pairs(
  I.exposure.sun.sign,
  'It is a very good sunbeam. It is perhaps too good. A few more naps of this without shade and it will have you.',
);
pairs(
  I.exposure.glare.sign,
  'Everything is far too white, and your eyes are two thin lines. Something over them, or a cloudy caturday, or the evening.',
);
pairs(I.exposure.feet.sign, 'You have stopped feeling your beans. They want a sunbeam before long.');
pairs(I.exposure.chill.sign, 'You have begun to sneeze, very small, very often. You want to be cosy and dry, soon.');
pairs(
  I.exposure.foul.sign,
  'That kibble sits in you like a bottle cap. If you crunch more of the same there will be a hairball.',
);
pairs(I.exposure.wound.sign, 'The scratch is hot, and you cannot stop licking it. It wants a bandage, and perhaps a cone.');
pairs(I.treat.brew.label, 'Make catnip tea');
pairs(I.treat.brew.said, 'It is disgusting. You keep it down, looking at everybody.');
pairs(I.treat.soak.label, 'Tip the bowl over your own head');
pairs(I.treat.soak.said, 'You sit there with it running off your whiskers. You feel better. Nobody saw.');
pairs(I.treat.shade.label, 'Lie under the sofa');

/* ---------- not knowing where you are ---------- */
const F = L.fog,
  WAYS = L.ways;
pairs(F.eve, 'The evening is still, and somebody is running a hot bath. It will all be steam in the morning.');
pairs(F.comes, 'Steam has come up from the bath. The territory stops ten steps away. Where has it gone? Who took it?');
pairs(F.goes, 'Somebody has opened a window. The steam thins, and there is the territory again, exactly where you left it.');
pairs(
  L.stone.text,
  'The fridge magnet is walking round and round. There is a great deal of fridge in these cushions: do not trust it here.',
);
const again = 'You are less sure of why you came in here than you were.';
pairs(L.warn.fog, 'You have passed that slipper before, or its brother. ' + again + ' Stop, or turn back.');
pairs(L.warn.storm, 'You have been walking with your eyes shut and your ears flat. ' + again + ' Stop, or turn back.');
pairs(L.warn.wood, 'Every chair leg is like the last one. ' + again + ' Stop, or turn back.');
pairs(L.warn.dark, 'No little lights, and nothing under them. ' + again + ' Stop, or turn back.');
pairs(L.warn.stone, 'You have gone round this cushion twice, or there are two. ' + again);
pairs(
  L.lost,
  'You came in here for something. What was it? And where is here? The map is no help until something on it is in front of you.',
);
pairs(L.unsure, 'You have forgotten why you came in here');
pairs(
  L.note,
  'You wandered off your map. What you have sniffed since is not on it yet: it will be, when you remember where you are.',
);
pairs(WAYS.bearings.label, 'Sit, and stare at nothing');
pairs(WAYS.bearings.yes, 'You stare at the corner of the ceiling for a long time. Of course. So this is here.');
pairs(WAYS.bearings.no, 'You stare at the corner of the ceiling for a long time. It is a nice corner.');
pairs(WAYS.prints.label, 'Follow your own smell back');
pairs(WAYS.prints.yes, 'Sniff by sniff you go your own way backward, until it comes to a place you have sat on.');
pairs(WAYS.prints.no, 'You follow somebody for an hour, and catch up with your own tail.');
pairs(WAYS.wait.label, 'Loaf till it lifts');
pairs(WAYS.wait.yes, 'You loaf, all four paws put away, and it lifts. It always does, for a cat.');
pairs(WAYS.wait.still, 'You have loafed as long as you dare. It is still there.');
pairs(L.right.road, 'A garden path. You have rolled on this path. The map lies down flat again, and you lie down on the map.');
pairs(L.right.water, 'Running milk, and only one river it can be. Now you know where you are.');
pairs(L.right.place, 'You have sat on this. The map lies down flat again.');
pairs(L.right.beacon, 'The red dot. Low down, and not moving. As if you could ever not know where that was.');
pairs(L.right.land, 'You remember. You were here before, being magnificent.');
pairs(L.right.told, 'You mrrp at them, and they put your paw on the map. It is not where you had it.');

/* ---------- people with plans ---------- */
const N = P.need,
  TH = P.thief,
  Q = P.moments;
const CASES = {
  shaft: [
    'a queen with one mitten',
    '"My brother is down the laundry chute. I can hear him, and he is getting quieter. It is {far} to the {dir}, and I give him {hours}."',
    'The chute has been shut, and there is a sock laid on it. You came too late for this one.',
  ],
  child: [
    'a tom out of breath',
    '"It is the little one. She is all hot, and does not chase the string. We are {far} to the {dir}. If nobody comes in {hours} I do not know."',
    'The box has been folded flat, and there is a ball of wool beside it. You came too late for this one.',
  ],
  mired: [
    'a kitten dragging half a leash',
    '"The laundry cart is on Grandpaw, and the big dog is no help. {far} to the {dir}. He says he can hold it {hours}."',
    'There are wheel marks, and marks of many paws, and nobody. Some other cat came, or none did.',
  ],
};
for (const c of N.cases) CASES[c.id].forEach((t, i) => pairs([c.who, c.ask, c.late][i], t));
pairs(N.on, 'You have given your paw on it. It is {far} to the {dir}, and there are {hours} left.');
pairs(N.taught, 'They have nothing to give, so they groom your ear and tell you something: {lore}');
pairs(N.paid, 'They have nothing, and give you half of it: {coin} treats.');
pairs(
  TH.signs[0].text,
  'You look back, and there is a little hand print on top of your pawprint. Hand. With fingers. Some raccoon goes where you go.',
);
pairs(
  TH.signs[1].text,
  'Behind you, as far off as this morning, a dustbin lid goes clang. One dustbin, one raccoon. They are waiting for you to nap.',
);
pairs(TH.note, 'A raccoon is following you. They have kept their distance so far, and will until you nap out of doors.');
pairs(TH.gone, 'You look back many times, and there is no raccoon. They have found somebody with fish.');
pairs(
  TH.stole,
  'You wake, and the toy box is open. {loot} gone. The little hand prints go off to the {dir}, and they are fresh: {far}, no more.',
);
pairs(TH.caught, 'The string on your paw goes tight. There is a small hand in your toy box.');
pairs(TH.on, 'Whoever robbed you has a dustbin {far} to the {dir}. They will move on in {hours}.');
pairs(TH.late, 'The dustbin is empty. A few bones, and a hand print pointing at the horizon. That is gone for good.');
pairs(TH.wait.label, 'Sit behind the door until they come round it');
pairs(TH.wait.hint, '1 nap, then you meet');
pairs(TH.shake.label, 'Leave no pawprints: go along the top of the fence');
pairs(TH.shake.yes, 'You go along the fence and never look back. When you do, there is nobody.');
pairs(TH.shake.no, 'You go along the fence for a whole nap. A nap later a dustbin goes clang.');
pairs(TH.tie.label, 'Nap with a string from the toy box to your paw');
pairs(
  TH.tie.said,
  'You tie the toy box to your paw, and lie down on what is left of the string. Then you play with it. Then you nap.',
);
moment(Q.asked, {
  name: 'Somebody zooming',
  mood: 'needs a cat now',
  opens: 'Somebody is zooming toward you over the open carpet, tail like a bottle brush: {who}.',
  last: 'They look at you a moment longer, and zoom on.',
  a: {
    go: ['"Mrrow. Coming."', '', 'They zoom ahead, and look back to see that you follow. For once, you do.'],
    physic: [
      'Give them your catnip for it',
      '',
      'You show them how much. They zoom back with it held very carefully in their mouth.',
    ],
    no: ['"I was just about to nap."', '', 'They blink slowly, as if they had known it, and zoom on.'],
  },
});
moment(Q.shaft, {
  name: 'The laundry chute',
  mood: 'a small mew, a long way down',
  stages: [
    'The mew answers when you mew, though not at once. The lid is loose. It will stand one try, perhaps two.',
    'The lid has gone in, and there is a tumble dryer turning down there. The mew says: hurry. One more slip and there will be no way down.',
  ],
  last: 'The lid goes, and the hinge with it. You mew for a long time. It is his sister who puts a paw on you to stop.',
  a: {
    rope: [
      'Let your string down',
      '',
      'He cannot resist it. He grabs it with everything he has, and up he comes, still biting it.',
      'He has it, and then he sees his own tail.',
    ],
    climb: [
      'Climb down to him, tail first',
      '',
      'Cats do not climb down. You climb down. You come up with him by the scruff.',
      'A sock comes away. You hang by the other sock, and climb back up.',
    ],
    talk: [
      'Mew him up, claw by claw',
      '',
      '"Left paw. Higher. There." It takes a whole nap, and you are hoarse at the end of it, and he is up.',
      'He is half way when he stops to wash, and then he is not half way.',
    ],
    cloak: [
      'Knot your cosy cape into a line',
      '',
      'It is a tail’s length short. He leaps for it. You have him.',
      'A knot slips. You were kneading it.',
    ],
    leave: [
      'Tell her that no cat could do it',
      '',
      'She does not answer. She is lying with one paw down the chute, as far as it goes.',
    ],
  },
});
moment(Q.child, {
  name: 'A small cardboard box',
  mood: 'the kitten is hot',
  stages: [
    'She is five or so, in weeks, and hot as a radiator, and looks through the string. It will turn tonight, one way or the other.',
    'She has stopped mewing, which is worse. Whatever is done has to be done now.',
  ],
  last: 'Toward morning she is cooler, and then she is cold. They tuck the string in with her. Nobody says that it was you.',
  a: {
    herbs: [
      'Make catnip tea, and make her lap it',
      '',
      'She spits out half of it and hates you, and that is the first good sign. In a nap she is asleep, on you.',
      'None of it stays down. It is on you as well.',
    ],
    water: [
      'Lick her ears, all prowl-time long',
      '',
      'Lick, breathe, lick, breathe. When it gets light she bites your nose.',
      'It dries as fast as you lick. It is not enough.',
    ],
    sweat: [
      'Curl up round her, very tight',
      '',
      'It breaks all at once, like a pillow, and she sleeps, and you cannot move your leg.',
      'She only gets hotter. So do you.',
    ],
    sing: [
      'Purr. The big one.',
      '',
      'You purr from the floor up. She holds on to it all night, the way one holds on to a blanket. It is enough.',
      'She does not hear it. You go on purring for a while, all the same.',
    ],
    leave: ['Say that you are not that sort of cat', '', 'They thank you for coming, and lick your ear.'],
  },
});
moment(Q.mired, {
  name: 'The cart on Grandpaw',
  mood: 'an old tom under the wheel',
  stages: [
    '"Do not sit there," says the old tom, up to his whiskers. The wheel sinks while you look. It will be on his tummy soon.',
    'He is not grumbling now, and he has grumbled since he was a kitten. He can only get half a breath.',
  ],
  last: 'You are all still pushing when the kitten lets go first. She was nearest.',
  a: {
    pole: [
      'Lever the wheel up with the {pole}',
      '',
      'It bends like a fishing rod, and the wheel comes up by a whisker, and the kitten has him out by the scruff.',
      'It goes into the rug as easily as the cart did.',
    ],
    unload: [
      'Take the laundry out first',
      '',
      'Forty warm towels, and nobody lies down on even one of them. Then it is only a cart, and you lift it.',
      'Somebody has fallen asleep in the towels. It was you.',
    ],
    lift: ['Put your back under it, and arch', '', 'It is the arch of your life. He is out.', 'It is like lifting a sofa.'],
    ox: [
      'Hiss at the big dog',
      '',
      'The big dog leaves. It was tied to the cart. The cart leaves too.',
      'It wags, and sits down. On the cart.',
    ],
    leave: [
      'Trot off for help, and do not come back',
      '',
      'You mrrp that you will fetch somebody. The old tom looks at you, and knows.',
    ],
  },
});
moment(Q.follower, {
  name: 'The raccoon who follows you',
  mood: 'caught red-handed',
  opens: 'A thin raccoon comes round the corner with their nose on your pawprints, and stops a step away from you.',
  stages: [
    'One small hand is out to the side, near a fork. They have not decided yet, and they look a week hungry. Next they will scamper, or not.',
    'They have the fork out, and hold it badly. They will not use it unless you make them. One more wrong mew and they will be off with whatever is nearest.',
  ],
  last: 'They go past you like a dropped sausage, and something of yours goes with them.',
  a: {
    share: [
      'Share your sunbeam and your kibble',
      '',
      'They wash every piece first, in your water. "I would have taken all of it," they say, and then tell you what they know of the road.',
      '"What do you want for it?" The nose twitches. They do not come any nearer.',
    ],
    pay: [
      'Give them five treats to go home',
      '',
      'They count them, on fingers, showing off. Then they go. You watch until they are over the fence.',
      'They bite one, to see. "Is that what it is worth to you?"',
    ],
    words: [
      'Stare. Do not blink. Keep staring.',
      '',
      'You are better at this than anybody alive. They pull up their mask, too late, and go another way.',
      'They stare back. They have a mask on. It is hard to tell who is winning.',
    ],
    loom: [
      'Arch, and go up like a loaf',
      '',
      'There turns out to be a good deal of you. They remember that there is a dustbin elsewhere.',
      'They look at how you are arching, and draw the fork.',
    ],
    knife: [
      'Bat the fork away',
      '',
      'It is under the sofa now, with everything else. You both look at where it went. They go.',
      'You find the pointy end of it.',
    ],
  },
});
moment(Q.camp, {
  name: 'The raccoon’s dustbin',
  mood: 'snoozing, one eye open',
  opens: 'A dustbin on its side, a stripy tail hanging out of it, and your things under the tail.',
  stages: [
    'They snooze like somebody who has to. A crisp packet lies between you and the toy box. If they wake they will be gone with it.',
    'They are up on one elbow, looking straight at you, with a hand on your toy box. The next thing is that they scamper.',
  ],
  last: 'They are up and over the fence with it before you have finished your wiggle. This time there is no trail.',
  a: {
    lift: [
      'Take it, on silent beans',
      '',
      'You breathe when they breathe. You are a long way off before you sit on it.',
      'You know where the crisp packet is. You sit on it all the same.',
    ],
    wake: [
      'Put a paw on their nose',
      '',
      'They hold it out before you have finished the boop. "I was going to," they say, and perhaps they were.',
      '"What toy box?" they say, sitting on it.',
    ],
    trade: [
      'Offer kibble and catnip for it',
      '',
      'They think about it for as long as it takes to be ashamed. You eat from the same bowl, and take your things.',
      'They want more than that, and look about them for a fence.',
    ],
    rush: [
      'Sit on it',
      '',
      'They pull, and you sit there. After a while they stop pulling. Nobody has ever won against that.',
      'They are awake at once, and all fingers.',
    ],
    leave: ['Let the raccoon keep it', '', 'You look at how thin the tail is, and go away as quietly as you came.'],
  },
});

/* ---------- what the road teaches ---------- */
const LORE = {
  green: [
    'Reading the catgrass',
    'You know the smell of it now: greener catgrass, birdies low in the evening. No bowl near you will hide.',
    'By caturday, on open carpet, you can tell where there is a bowl within eight tiles.',
  ],
  sips: [
    'Small crunches',
    'You have stopped eating because the bowl was there. You are not proud of how long it took.',
    'You get through a tenth less kibble.',
  ],
  dry: [
    'Looking at an empty bowl',
    'You have sat before an empty bowl, mewing, and are still here: mouth shut, tail round your feet.',
    'When you are out of kibble you last a third as long again, and you know what can be licked off the skirting board. It is not good for you.',
    'Lick the skirting board',
    'It tastes of socks and floor polish, and it is something: {got} of kibble.',
  ],
  strain: [
    'Paw and patience',
    'Yucky kibble, pushed about with one paw until only the good bits are left. It takes patience and nothing else.',
    'You can sort yucky kibble clean without any catnip.',
    'Paw out the good bits',
    'You leave the bits you did not like on the floor, in a row, for somebody to find. You are full.',
  ],
  dew: [
    'Licking the lawn',
    'More than once now you have woken with your floof wet through. This time you lick it off, and stop, and think.',
    'At first light, after a clear prowl-time, you can lick the lawn.',
    'Lick the lawn',
    'You go over the lawn blade by blade, with your eyes shut: {got} of kibble. You will not be taking questions.',
  ],
  low: [
    'Digging where it is squashy',
    'There is always something under the squashy part. You know now where to put the claws.',
    'You can dig on flat carpet beside a milk river or at the foot of a cushion, once in a place.',
    'Dig where it is squashy',
    'A paw’s length down it is dark, and then there is somebody’s secret supper: {got} of kibble.',
  ],
  stuffed: [
    'Fluff in the floof',
    'You remember what grandmaw did: lint, or feathers, or a bit of the good jumper, tucked in under the fur.',
    'Where anything grows you can tuck it into your floof: for twelve naps you lose a quarter less purr.',
    'Tuck fluff into your floof',
    'It itches, and you look like two cats, and you are cosier already.',
  ],
  bed: [
    'Turning round three times',
    'You turn round once, and again, and then once more, and lie down. You should have done it the first prowl-time.',
    'You nap a fifth better, wherever you lie.',
  ],
  burrow: [
    'If it fits, you sits',
    'A mouse caught out in this would not stand up in it. It would find a very small place. So will you.',
    'Anywhere outdoors you can dig yourself a box, in fluff or in litter, and be out of the draught. It lasts a caturday.',
    'Dig a box, and get in it',
    'It is no bigger than you are. It is perfect.',
  ],
};
for (const q of T.lore) {
  const c = LORE[q.id];
  pairs(q.name, c[0]);
  pairs('What the road has taught you: ' + q.name.toLowerCase(), 'What the prowl has taught you: ' + c[0].toLowerCase());
  pairs(q.learned, c[1]);
  pairs(q.text, c[2]);
  if (q.act) pairs(q.act.label, c[3]);
  pairs(q.said || (q.act && q.act.said), c[4]);
}
pairs(T.lore.find((q) => q.id === 'stuffed').spent, 'The fluff in your floof has gone to dander.');
pairs(T.ask.label, 'Mrrp at their bowl until they tell you where it is from');
pairs(T.ask.told, '"There is a bowl to the {dir}. Everybody here has eaten from it." They sit on that part of your map.');
export default { exact, lines };
