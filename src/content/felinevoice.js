/* Super Feline Mode's own voice (commission 9): what a cat would actually say, rather than the words swapped.
   lines   [pattern, line]: a whole line of the game (as the base game writes it, a regular expression from start to
           end) rewritten by a cat. $1, $2... are the pattern's groups, each turned into cat words by themselves (names,
           places, creatures). The lines players meet most come first; a line no pattern matches is turned word by word.
   quips   the cat's inner monologue, by event: a thought shown now and then in a bubble when something happens (the
           player's action by its id, 'kill', 'hurt', 'storm', 'thirsty', 'levelUp', 'town', 'death', 'win', 'idle').
           The view picks one (view/catpov.js); the rules never see them. */
export default {
  lines: [
    // meetings with creatures (C12)
    [
      'You leave the (.+) its ground, and are back where you came from\\.',
      'You let the $1 keep its patch. You did not want it. You are back where you started, which was your plan.',
    ],
    [
      'Creatures have days of their own: they sleep, graze or hunt, and go to water\\. Their prints on the ground show where they went and how long ago, and the wind in the top panel carries your smell away from you or to them\\. When you meet one, the large words say what it is about to do\\. Pick an answer: if it works, that does not happen\\. Backing away, food, fire, noise, a tree or a stream can end a meeting as well as a blow can, and teach you as much\\. No two kinds mind the same things, and every class has a way of its own: yours is under Traveller, further down\\.',
      'Everybody here has a day of their own: they nap, or prowl, or stand about being furniture, and go to the bowl. Their prints show where they went and how long ago, and the breeze in the top panel carries your smell (lovely) away from you or to them. When you meet one, the large words say what it is about to do. Pick an answer: if it works, that does not happen. Leaving backwards, a snack, the glow, yowling, the curtains or even the BATH can end it as well as a bap can, and you will be just as smug. No two of them are scared of the same thing.',
    ],
    [
      'Most of what lives here means you no harm\\. The prints of a herd lead to water, and hunters follow herds\\. Birds wheel where something was killed, and shout when anything moves, you as well\\. Go up to a grazing creature with the wind in your face, slowly, and stop when its head comes up; it may come to know you\\.',
      'Most of what lives here has no claws at all. Dents in the carpet lead to the bowl, and Woofers follow footstools. BIRDS go round where somebody dropped something, and tell on everybody, you as well. To get on a footstool: breeze in your whiskers, tummy to the rug, and FREEZE when it looks. It may come to know your bottom.',
    ],
    ['You go back a step at a time, and it lets you\\.', 'You leave, one paw at a time, looking at something else. It lets you.'],
    ['You go back a step, and it comes with you\\.', 'You take one paw back. It takes one paw forward. Rude.'],
    [
      'You make yourself as big as you can and roar at it\\. It thinks again\\.',
      'You go FLOOF and yowl like a kettle. It thinks again.',
    ],
    ['You shout and wave\\. It is not impressed\\.', 'You floof. It has seen bigger floof.'],
    [
      'You throw (.+)\\. It stops, smells it, and forgets you\\.',
      'You push $1 off the edge. It stops, sniffs it, and forgets you exist.',
    ],
    ['You throw (.+)\\. It steps over it\\.', 'You push $1 at it. It steps over it. Who steps over food?'],
    [
      'You swing the flame between you\\. It gives ground, its eyes on the fire\\.',
      'You swing the glow about. It backs off, following the dot with its eyes.',
    ],
    ['You run until you cannot hear it any more\\.', 'Zoomies. All of them. You stop when you forget why.'],
    ['You run, and it runs\\. It is better at it\\.', 'You zoom, and it zooms. Its zoomies are better.'],
    [
      'You are up among the branches before it gets there\\.',
      'You are up the curtains before it gets there. Nobody can make you come down.',
    ],
    ['The bough breaks and you are down again\\.', 'The curtain rail gives. You meant to do that.'],
    ['You wade in to the waist and out on the far side\\.', 'You go through the bath. The BATH. We shall never speak of it.'],
    ['You do not move at all\\. It cannot make up its mind about you\\.', 'You loaf. It cannot tell if you are a cushion.'],
    ['You step aside and it goes by you, all legs\\.', 'You ooze sideways and it goes by, all paws, into the skirting board.'],
    ['You are there, and then you are not\\.', 'You are there, and then you are under the sofa. You are liquid.'],
    ['The (.+) turns away\\. It has had enough of you\\.', 'The $1 turns away and washes, as if that was the plan. You win.'],
    ['The (.+) carries it off\\. It will know you again\\.', 'The $1 carries it off, tail up. It will rub on you next time.'],
    ['You have put the (.+) behind you\\. Keep moving\\.', 'The $1 is behind you. Keep trotting. Do not look bothered.'],
    ['It springs\\.', 'POUNCE.'],
    ['It rushes at you, and stops short with its teeth bare\\.', 'It charges, skids, and pretends the floor was slippery.'],
    // where the scratches and the townspeople meet (C11)
    [
      '(.+) looks into the fire and sings it low: "(.+)" Then: "My grandmother had it from hers\\. It goes with the shut door in the (.+), (.+) of the town\\."(.*)',
      '$1 stares at the fire, then yowls, low: "$2" Then: "My grandmother had it from hers. It goes with the SHUT DOOR in the $3, $4 of the town."$5',
    ],
    [
      '"That one\\? It is an evening song\\. Come when the lamps are lit\\."',
      '"That one? It is for yowling at night. Come back when somebody is trying to sleep."',
    ],
    [
      '"(.*)Old (.+) sings a thing of an evening\\. Something about touching this and then that\\. Nobody knows what it is for\\."',
      '"$1Old $2 yowls a thing of an evening. Something about batting this and then that. Nobody knows what it is for."',
    ],
    [
      '"It was there when my great-grandfather came\\. Nobody has ever been able to read it\\."',
      '"It was there when my great-grandfather was carried in by the scruff. We sharpen beside it, never on it."',
    ],
    [
      '"We whitewash round it\\. It would be bad luck to whitewash over it\\."',
      '"I rub my cheek on it every morning. I could not tell you why."',
    ],
    [
      '"My mother said it is a blessing\\. Her mother said it is a curse\\. That is all I know\\."',
      '"My mother said it is a blessing. Her mother said it is about fish. That is all I know."',
    ],
    [
      '"(.*)There is old writing over (.+)’s door\\. They would give a good deal to know what it says\\."',
      '"$1There are old scratches over $2’s door. They would give a whole tin to know what it says."',
    ],
    [
      '“(.+)” (.+) looks at you, then at the doorstep, then fetches a bar\\. Under the step is a pot\\. They count it out on the table and push a third of it across to you: (.+) coin, and (.+)\\.',
      '“$1” $2 looks at you, then at the doorstep, and digs like it is a flowerbed. Under the step is a pot. They bat a third of it across the table to you, one by one: $3 shinies, and $4.',
    ],
    [
      '“(.+)” (.+) has the floor up before you have finished\\. .+',
      '“$1” $2 has the floor up before you have finished. An hour later there is a wet black hole, and then the whole street is sitting round it, dabbing. You drink first. Nobody falls in. Nobody admits to falling in.',
    ],
    [
      '“(.+)” "Keepers," says (.+)\\. "We were the keepers\\." .+',
      '“$1” "Keepers," says $2. "We were the keepers. We guarded the door. I KNEW I was guarding something." They show you marks their mother used to knead into the blanket, and never explained.',
    ],
    [
      '"Who told you about that\\?" A pause\\. "It is not a thing I show\\. .+',
      '"Who told you about that?" Washing. More washing. "I do not show it. Half is their scratches and half is ours. It cost my father a whole windowsill."',
    ],
    [
      '"You, yes\\. It is in the back room\\. Take your time\\."(.*)',
      '"You, yes. It is in the back room. I shall sit on it a moment first. There."$1',
    ],
    [
      '(.+) puts the coin away before saying, "The back room\\. Do not touch it\\."',
      '$1 sits on the shinies before saying, "The back room. No sharpening."',
    ],
    [
      '(.+) turns it to the light for a long while\\. "Theirs," they say\\. "Go on through\\. Look as long as you like\\."',
      '$1 sniffs it from every side for a long while. "Theirs," they say. "Go on through. Stare as long as you like."',
    ],
    [
      '(.+) steps between you and the stone\\. "Not that\\. That is not for visitors\\."',
      '$1 sits down in front of the stone, very wide. "Not that. That is not for visitors."',
    ],
    [
      'An iron shutter is over the stone, and it is locked\\. (.+) will have the key\\.',
      'An iron shutter is over the stone. Shut. You put a paw under it as far as the elbow. $1 will have the key.',
    ],
    [
      'The key rings against its nail\\. "Out," says (.+), sitting up\\. "Out of my house\\."',
      'The key goes TING, and $1 is awake and arched like a bridge. "Out. Out of my house."',
    ],
    [
      'The same words twice, in their writing and in ours\\. You copy them down\\.(.*)',
      'The same words twice, in their scratches and in ours. You copy them down, and only sit on the page once.$1',
    ],
    [
      '"(.*)(\\b\\S+) has a stone with two kinds of writing on it, in the back room\\. Ask to see it and they change the subject\\."',
      '"$1$2 has a stone with two kinds of scratches on it, in the back room. Ask to see it and they start washing."',
    ],
    [
      '"That is our mark\\. We put it on the bread, .+" "My uncle said (.+)"',
      '"That is our mark. We knead it into the bread and the blanket and, once, the dog. I could not tell you why." "My uncle said $1"',
    ],
    [
      '"It is just our mark\\. .+" "My uncle said (.+)"',
      '"It is just our mark. I rub it on everything. Nobody else smells of that one." "My uncle said $1"',
    ],
    [
      '(.+) asks you to say it again\\. Then they call the rest of the house in, and you say it a third time\\. "(.+)," says .+\\. "So that is what it means\\." By evening the whole of (.+) knows .+(The place is on your map\\.)',
      '$1 asks you to say it again. Then they call the rest of the litter in, and you say it a third time. "$2," says $1. "So that is what it means." They bump your forehead, one after another. By evening the whole of $3 knows whose kittens they are, and who read it to them. "They will have buried something there. Dig." $4',
    ],
    [
      '"(.*)(\\b\\S+)’s people put the same two signs on everything\\. Ask them why and they shrug\\."',
      '"$1$2’s litter rub the same two signs on everything. Ask them why and they look at the wall."',
    ],
    [
      '"(.+)\\? We do not speak\\. (.+) years now\\. It was over (.+)\\."',
      '"$1? We hiss. $2 years now. It was over $3. And a sunbeam."',
    ],
    [
      '"We found something once, (.+) and I, before all that\\. A flat stone with a sign on it\\. It was near the (.+) that is (.+) of the town\\. .+"(.*)',
      '"We found something once, $1 and I, when we still shared a box. A flat stone with a scratch on it. It was near the $2 that is $3 of the town. Where, exactly, $1 would remember. I will not be asking."$4',
    ],
    [
      '"There was a flat stone, yes, with a sign on it\\. Under (.+), (.+) of the door of some old ([^.]+)\\. Which one, only (.+) could tell you, and .+ can keep it\\."(.*)',
      '"There was a flat stone, yes. I sat on it. Under $1, $2 of the door of some old $3. Which one, only $4 could tell you, and $4 can choke on it like a hairball."$5',
    ],
    [
      '(.+) says nothing for a while\\. "(.+) said that\\?" They get their coat\\. .+',
      '$1 says nothing for a while. "$2 said that?" They go out by the window. When you next look they are sitting in the street, exactly four feet apart, not looking at each other. By dark it is two feet.',
    ],
    [
      '"(.*)(\\b\\S+) and (\\S+) have not spoken for (.+) years\\. They used to go out to the ruins together, those two\\."',
      '"$1$2 and $3 have not touched noses for $4 years. They used to go out to the ruins together, those two."',
    ],
    // doors that open to a reader, and what a guardian fears (C11): the lost cats left scratches on everything
    [
      'The three stones sink, and the door swings in on its own weight\\. (.+)',
      'The three stones sink. The door opens. A shut door has LOST to you. $1',
    ],
    [
      'The stones sink, grind, and slowly come back\\. That is not what it asks\\.',
      'The stones sink, grind, and slowly come back. You bat at them again out of spite. That is not it.',
    ],
    [
      'A door of stone with no handle\\. Eight pictures stand round it, each on a stone that gives a little under your hand\\. The last line above is cut over it\\.',
      'A SHUT DOOR. The worst thing there is. Eight pictures stand round it, each on a stone that gives a little under your paw. The last row of scratches above is meant for it.',
    ],
    ['Signs are cut in the wall here\\.', 'Somebody sharpened their claws on this wall, and meant something by it.'],
    [
      'A shut door of stone, with pictures round it and a line of signs\\.',
      'A shut door of stone, with pictures round it and a row of scratches. You sit down and stare at it.',
    ],
    ['Choose three, in order\\. .+', 'Bat three of them, in order. Get it wrong and it sulks for half an hour.'],
    ['Press these three', 'Bat these three'],
    ['Throw fire at it', 'Knock a candle over at it'],
    ['Throw water over it', 'Tip a water bowl over it'],
    ['Strike stone on stone', 'Push a stone off a ledge'],
    ['Lie down like the dead', 'Flop over, dead'],
    [
      'You empty a skin over it\\. The (.+) steams and writhes\\. It is hurt for (\\d+)\\.(.*)',
      'You tip a whole bowl over it. The $1 is WET. You have never seen such misery. Hurt for $2.$3',
    ],
    [
      'You lie down like the dead\\. The (.+) will not come near, and turns its side to you\\. It is hurt for (\\d+)\\.(.*)',
      'You flop over, dead. The $1 leans in to check. You were not dead. Hurt for $2.$3',
    ],
    [
      'You strike stone on stone\\. The (.+) cringes from the sound\\. It is hurt for (\\d+)\\.(.*)',
      'You push a stone off a ledge, looking right at it. The $1 cringes. Hurt for $2.$3',
    ],
    [
      'You fling burning brands\\. The (.+) shrieks and backs away\\. It is hurt for (\\d+)\\.(.*)',
      'You knock every candle over. The $1 shrieks and backs away. Hurt for $2.$3',
    ],
    // the people of the towns (C11): what they say to a stranger, to a friend, at their door, at supper
    ['(.+) has stopped talking\\. "Put the (.+) down\\."', '$1 has stopped purring. "Drop the $2. DROP it."'],
    [
      'A knock on the glass\\. (.+) is looking in at you, and at the (.+)\\.',
      'A paw on the glass. $1 is staring in at you, and at the $2.',
    ],
    [
      'A board creaks\\. (.+) sits up in bed and looks at you, and at the (.+)\\.',
      'A board creaks. $1 opens one eye at you, and at the $2.',
    ],
    ['"Who is there\\?" (.+) is sitting up\\.', '"Who is there?" $1 is up, and twice the usual size.'],
    [
      '(.+) shouts after you\\. By evening all of (.+) will know\\.',
      '$1 hisses after you. By evening all of $2 will have smelled it.',
    ],
    ['"Do I know you\\?"', '"Do I know you? Hold still. I need to smell your face."'],
    ['"You are not from (.+)\\."', '"You are not from $1. You smell of OUTSIDE."'],
    ['"Another traveller\\. Wipe your feet\\."', '"Another stray. Lick your paws first."'],
    ['"Lost, are you\\? They usually are\\."', '"Lost, are you? Shout in the hallway at three. It works for me."'],
    ['"You came across that country on foot\\?"', '"You came all that way without being carried once?"'],
    ['"Mm\\?"', '"Mrrp?"'],
    ['"You again\\."', '"You again. (Slow blink.)"'],
    ['"Still alive, then\\."', '"Still on one of the nine, then."'],
    ['"There you are! Sit, sit\\."', '"There you are! Loaf, loaf."'],
    ['"You look thin\\. Are you eating\\?"', '"You look thin. I too have never been fed, not once."'],
    ['"Good\\. I was hoping it was you\\."', '"Good. I was hoping it was you. I shall now pretend I was not."'],
    ['"Come in, come in\\. You do not need to knock\\."', '"Come in. Or stand in the doorway for an hour. I will understand."'],
    ['"I kept you a place\\."', '"I kept you the warm spot. I kept it warm by sitting on it."'],
    ['"Back so soon\\?"', '"Back so soon? The door has barely stopped being yowled at."'],
    ['"I know who you are\\. Keep your hands where I can see them\\."', '"I know who you are. Keep your paws off the counter."'],
    ['"There is a bowl if you want one\\."', '"There is a bowl if you want one. The middle of it is mine."'],
    ['"You have caught us at the table\\."', '"You have caught us ON the table. We were never here."'],
    ['"Pull up a stool\\."', '"Pull up a radiator."'],
    ['"Mind the bucket\\."', '"Mind the bucket. I am going to sit in it."'],
    ['"It is late to be about\\."', '"It is three in the morning. Run up and down with me."'],
    ['"For me\\? Well\\."', '"For me? (Pushes it off the table.) I love it."'],
    ['"For ME\\?"', '"For MEOW?"'],
    [
      'A long silence, then a bolt\\. "Do you know what hour it is\\?"',
      'A long silence, then one eye. "Do you know which nap you have interrupted?"',
    ],
    ['They do not know you\\.', 'They have not smelled you before.'],
    ['They know your face\\.', 'They know your smell.'],
    ['They are glad to see you\\.', 'Their tail goes up when they see you.'],
    ['They would trust you with the key\\.', 'They would show you their belly. (Do not touch the belly.)'],
    ['They do not trust you\\.', 'Their ears are flat.'],
    ['They will not talk to you\\.', 'They are facing the wall, at you.'],
    ['You rest for an hour\\.', 'You curl into a croissant and nap for an hour. It was not enough. It is never enough.'],
    [
      'You are too exhausted to go on\\. Rest first\\.',
      'Your legs have filed a formal complaint. Nap first. Naps are not optional.',
    ],
    ['You are nearly out of water\\.', 'The kibble bowl is VISIBLY EMPTY IN THE MIDDLE. This is an emergency. Yowl accordingly.'],
    [
      'You collapse, dry as the ground\\. The land keeps you\\.',
      'You flop over, dry as old kibble. The carpet keeps you. That is one of your lives, gone.',
    ],
    [
      'You warm yourself at a small fire\\.',
      'You loaf beside a small sunbeam until your fur is too hot to touch, and then a little longer.',
    ],
    [
      'Paved road underfoot\\. The going is fast and easy\\.',
      'A catwalk underpaw. You strut. Everyone is watching. (Nobody is watching.)',
    ],
    [
      'You need (\\d+) fuel to light a fire\\.',
      'You need $1 catnip to summon a sunbeam. You stare at where one should be. It does not come.',
    ],
    [
      'You study the land\\. Higher ground would show more\\.',
      'You stare at nothing for a long time, as cats do. Higher up would show more. Higher up is always better.',
    ],
    ['You study the land and add it to your map\\.', 'You stare meaningfully at the horizon, then sniff it into your map.'],
    ['You are shivering badly\\.', 'You are shivering badly. Where is a lap when you need one? Where is ANY lap?'],
    ['An? (.+) breaks over you\\.', 'A $1 bursts over you. You flatten your ears and take it personally.'],
    ['The (.+) passes\\.', 'The $1 passes. You groom yourself back to dignity, one indignant lick at a time.'],
    ['You can see nothing through the (.+)\\.', 'You can see nothing through the $1. You squint at it resentfully.'],
    [
      'Somewhere to the (\\S+) there is a town\\. Find it: its people know what this land is waiting for\\.',
      'Somewhere to the $1 there is a colony. Find it: its cats know what this territory is waiting for (dinner, probably).',
    ],
    ['The cold takes you in your sleep\\.', 'The chill takes you in your sleep. No lap was found. A life is spent.'],
    [
      'You sleep (\\d+) hours and wake rested\\.',
      'You sleep $1 hours, a light nap by any cat standard, and wake demanding breakfast.',
    ],
    ['You fill up at the well\\.', 'You fill up at the food bowl, eating only from the middle, as is proper.'],
    ['You melt snow for (\\d+) water\\.', 'You melt fluff into $1 kibble. It is wet kibble now. Disgusting. You eat it anyway.'],
    [
      'You gather wood: (\\d+) fuel\\.',
      'You sharpen your claws on a tree trunk for a while and come away with $1 catnip. Worth it.',
    ],
    ['And with the wood, (\\d+) herbs\\.', 'And, stuck in your fur, $1 sprigs of catnip. You roll in them. Obviously.'],
    [
      'You enter (.+)\\. It breaks the wind, and hides the land\\.',
      'You slink into $1. It stops the draught and hides you: perfect for ambushing ankles.',
    ],
    ['Dawn, day (\\d+)\\. (.*)', 'Breakfast time, caturday $1. You yowl until the sun gets up. $2'],
    [
      'A spring\\. You cannot tell if it is sweet until you taste it\\.',
      'A kibble bowl. You cannot tell if it is yummy until you sniff it, sniff it again, walk off, and come back.',
    ],
    ['You taste it and gag\\. This spring is foul\\. (.*)', 'You taste it and make the face. This bowl is yucky. $1'],
    ['Sweet water\\. You fill up\\.', 'Yummy kibble. You fill up, then push the bowl a little to the left for no reason.'],
    ['The (.+) hits you for (\\d+)\\. You fall\\.', 'The $1 swats you for $2. You fall, and not on your feet. Embarrassing.'],
    ['The (.+) hits you for (\\d+)\\.(.*)', 'The $1 bops you for $2. Rude.$3'],
    ['The (.+) misses you\\.', 'The $1 misses you. You were never there. You are a cat.'],
    ['You strike camp\\. The kit is on your back: (.*)', 'You fold up the cat bed and carry it, sulking: $1'],
    ['You make camp\\. (.*)', 'You knead the cat bed until it is exactly right. $1'],
    ['You need (\\d+) fuel to melt snow\\.', 'You need $1 catnip to melt fluff. Fluff should melt on its own. It does not.'],
    ['You sight: (.*)', 'Your ears swivel: $1'],
    ['A hard winter\\. (.*)', 'A hard radiator season. Laps are scarce. $1'],
    [
      'Hail hurts out in the open\\. Get under cover\\.',
      'It is raining kibble and it HURTS. Get under something. A table. A box. Anything.',
    ],
    [
      'You are carrying too much to move\\. Leave something here\\.',
      'You are carrying too much to move. Drop something off a ledge, as a cat should.',
    ],
    [
      'You fill up with foul water and feel it at once\\.',
      'You eat the yucky kibble and feel it at once. A hairball is on its way.',
    ],
    // the town's people, the elder, the graves, the shop (C9.5)
    [
      '"You came across the open ground alone\\? Then listen\\. The beacon is dying\\. It was lit with the (.+), and the (.+) locked that away in the (.+) before the end\\."',
      '"You came across the open ground ALONE? With your little paws? Then listen. The Red Dot is fading. It was lit with the $1, and the $2 shut it in the $3 before the end, which was rude of them. Nobody shuts a cat out of anything."',
    ],
    [
      '"You came across the open ground alone\\? Then listen\\. The shrine has stood empty since the (.+) took from it the (.+), and the (.+) locked that away in the (.+) before the end\\."',
      '"You came across the open ground ALONE? Then listen. The sunbeam shrine has been empty since the $1 took the $2 from it, and the $3 shut it in the $4. An empty shrine is just a cold windowsill."',
    ],
    [
      '"Bring it out, and carry it to the (.+)\\. I have marked both on your map, and the springs our people use on the way\\."',
      '"Fetch it, and carry it to the $1 in your mouth, as is traditional. I have marked both on your sniff map, and the kibble bowls we use on the way. Do not drop it on anyone\'s pillow."',
    ],
    [
      '"Here is the key\\. We have kept it three generations, and not one of us has dared use it\\."',
      '"Here is the tin opener. We have kept it three litters, and not one of us has dared open the tin. Mostly because we have no thumbs."',
    ],
    [
      '"The key is gone\\. The (.+) took the last warden, key and all\\. Its lair is marked too\\. I am sorry\\."',
      '"The tin opener is gone. The $1 took the last lap-warden, tin opener and all. Its lair is marked too. I would go myself, but I am very busy lying here."',
    ],
    [
      '"Fine weather for it, if you like weather\\."',
      '"Fine weather for it, if you like weather. I prefer a windowsill and a view of weather."',
    ],
    [
      '"Mind the well, it is deeper than it looks\\."',
      '"Mind the food bowl. It is emptier than it looks. It is always emptier than it looks."',
    ],
    [
      '"The ruins\\? Leave them be\\. Nothing good ever came out of a ruin\\."',
      '"The cardboard ruins? Leave them be. Well. Sit in them first. Then leave them be."',
    ],
    [
      '"My grandmother saw the beacon lit, once\\. She said it turned the clouds gold\\."',
      '"My grandmother saw the Red Dot lit, once. She chased it for eleven years. She never caught it. None of us ever catch it."',
    ],
    ['"Buy something, or get out of my light\\."', '"Buy something, or get out of my sunbeam."'],
    [
      '"They say the old people could talk to the springs\\."',
      '"They say the old breed could open doors by themselves. Witchcraft."',
    ],
    [
      'They went out for water and did not come back\\.',
      'Went out for kibble. Did not come back. Probably being fed by another family.',
    ],
    ['Beloved\\. Lost in the (.+)\\.', 'Beloved. Lost in the $1. Had it coming: went outside on purpose.'],
    ['Killed by an? (.+)\\.', 'Bested by a $1. Eight lives ago. We do not talk about it.'],
    [
      'Walked to the (\\S+) to see what was there\\.',
      'Walked to the $1 to see what was there. It was a box. They are still in it.',
    ],
    ['Kept the well for forty years\\.', 'Guarded the food bowl for forty years. Never once let it be half full.'],
    ['Taken by the cold in a hard winter\\.', 'Taken by the chill in a hard radiator season. Could not find a lap.'],
    ['She found the (\\S+) and never told us where\\.', 'She found the $1 and never told us where. Typical cat.'],
    [
      '"Watch out for the (.+?)\\. (.+)"',
      '"Watch out for the $1. $2 I saw one once. I went up the curtains and stayed there for a day."',
    ],
    [
      '"Our god is (.+)\\. Its terms are these: (.+) Its shrine is marked on your map\\."',
      '"Our Cat God is $1. It demands: $2 Also tuna. Its sunbeam shrine is marked on your sniff map."',
    ],
    [
      '"You have learned all you will learn from me\\. Go and use it\\."',
      '"You have learned all I will teach. Now go and ignore it, as cats do."',
    ],
    [
      'A bed, a fire and a meal\\. You wake whole\\.',
      'A cat bed, a radiator and a whole tin of tuna. You wake purring. You were brushed in your sleep and did not even mind.',
    ],
    [
      'The key turns\\. Cold air comes up the stair\\.',
      'The tin opener bites, and turns, and turns. The lid lifts. A smell of very old tuna comes up the stair.',
    ],
    ['You cannot afford that\\.', 'You cannot afford that. You stare at it until someone gives it to you. Nobody does.'],
    ['You cannot afford a bed\\.', 'You cannot afford a bed. You will sit in the box it came in instead.'],
    ['You buy the (.+) for (\\d+) coin\\.', 'You trade $2 treats for the $1. You will ignore it and play with the bag.'],
    ['You sell the (.+) for (\\d+) coin\\.', 'You swap the $1 for $2 treats. It was beneath you anyway.'],
    ['No one here will buy that\\.', 'No one here will buy that. Their loss. You leave it on their doorstep anyway.'],
    [
      'It is black as pitch inside\\. You need a light: (.*)',
      'It is dark inside, which is fine, you are a cat, but the RULES say you need a light: $1',
    ],
    [
      'You climb out into the (daylight|night)\\.',
      'You squeeze out through the gap into the $1, and at once want to go back in.',
    ],
    // the troubles' endings (C9.6): the payoff, as a cat sees it
    [
      'You lay the horn of the (.+) on the table in (.+)\\. By morning the herds are out on the hills again, and the roads are walked without fear\\.',
      'You lay the squeaky horn of the $1 on the table in $2, then knock it off the table, then lay it on again. By morning the hills are safe for napping, and the catwalks are strutted without fear.',
    ],
    [
      '(.+) is home\\. (.+) lights every lamp it has\\.',
      '$1 is down from the tree at last. $2 lights every warm lamp it has, and nobody sits in front of them but you.',
    ],
    [
      '(.+) is home, thin and sunburnt and alive\\.',
      '$1 is home, thin and sunburnt and alive, and demanding dinner as if nothing had happened.',
    ],
    [
      'The black stone cracks from top to foot\\. By the time you are back in (.+), there is green along the ditches\\.',
      'The bath drains with a horrible gurgle. The Bath Curse is lifted. By the time you are back in $1, there is catgrass along the ditches and nobody is wet.',
    ],
    [
      'The feverwort is boiled in every pot in (.+)\\. In three days the bell for the dead stops ringing\\.',
      'The fevermint is steeped in every bowl in $1. In three days nobody has to go to the Vet. The cat carrier is put back in the attic, where it belongs, forever.',
    ],
    [
      'You set the iron crown on the table in (.+)\\. Nothing comes up out of the ground at night any more\\.',
      'You set the paper crown of the Vacuum King on the table in $1. Nothing roars out from under the sofa at night any more. You sit in the crown.',
    ],
    [
      'The castle in the sky drifts away on the wind, empty\\. In (.+) they bring in the harvest, and keep all of it\\.',
      'The castle of cushions drifts away on the draught, empty, its Vacuum Tyrant unplugged. In $1 they bring in the kibble harvest, and keep all of it, and give you the first bowl.',
    ],
    [
      'The pearl-moss is steeped in every kettle in (.+)\\. The coughing stops\\.',
      'The Secret Pudding is shared out in every bowl in $1. The hairballs stop. Somebody licks the spoon. It was you.',
    ],
    [
      '(.+) is home, and will not stop talking about the other sky\\. (.+) bricks up the door\\.',
      '$1 is back inside, and will not stop meowing about the other side of the door. $2 bricks up the cat flap. $1 sits by it, yowling, every night.',
    ],
    [
      'The feud is over, one way or another\\. (.+) and (.+) will remember who you were\\.',
      'The war between the indoor cats and the outdoor cats is over, one way or another. $1 and $2 will remember who you were, and pretend they do not.',
    ],
    [
      'The charter is read aloud in both squares\\. (.*)',
      'The treaty of the fence is read aloud in both squares, slowly, with a lot of tail-flicking. $1',
    ],
    [
      'The bales are in (.+) in time\\. The merchants there know your name now, and sell to you for less\\.',
      'The crunchy cat cookies are in $1 in time, and only slightly nibbled. The Pet Shop there knows your name now, and gives you treats for less.',
    ],
    [
      'The sigil goes into the well of (.+), and the masks go into the fire\\.',
      'The cucumber goes into the compost of $1, and the Cult of the Cucumber goes up the curtains and is never seen again.',
    ],
    [
      'The warband scatters without its captain\\. (.+) opens its gates and comes out into the fields for the first time in a month\\.',
      'The dogs scatter without their Alpha. $1 opens its cat flaps and comes out to sun itself in the fields for the first time in a month.',
    ],
    [
      'The bell of (.+) rings again at noon\\. They ring it once more for you\\.',
      'The jingle bell of $1 rings again at noon. They found who stole the crunchy cat cookies (it was the dog). They ring it once more for you.',
    ],
    [
      'You set the (.+) on the shrine\\. Something that was held breath for an age lets go\\.',
      'You set the $1 on the sunbeam shrine. Something that has held its breath for an age lets go, and purrs.',
    ],
    // the troubles' requests (C9.6): what the cats who need you say
    [
      '"Something has come down out of the (.+): the (.+)\\. It takes the herds, and it took the last three who went after it\\. Its den is marked on your map\\. Kill it, and bring us its horn, so we know\\."',
      '"Something has come down out of the $1: the $2. It eats out of OUR bowls, and it sucked up the last three who went after it. Its den is marked on your sniff map. Unplug it, and bring us its squeaky horn, so we know. And so we can play with it."',
    ],
    [
      '"They took (.+), my sister\'s child, on the road\\. Raiders, camped in the (.+); I have marked it\\. We have no one who can fight\\. Bring (.+) home\\."',
      '"$1, my sister\'s kitten, is stuck up a tree, and the dogs from next door are camped round it in the $2; I have marked it. We have no one who can fight: we are all very busy napping. Bring $3 down."',
    ],
    [
      '"(.+) went out to the (.+) for herbs four days ago and has not come back\\. Somewhere about here, on your map\\. Take water: they will have none\\."',
      '"$1 went out to the $2 for catnip four days ago and has not come back. They are probably rolling in it. Somewhere about here, on your sniff map. Take kibble: they will have eaten all theirs."',
    ],
    [
      '"Since the black stone stood up in the (.+), nothing there grows, the water there turns, and the cold there is wrong\\. Our priests can bless salt enough to break it; take it, and pour it on the stone\\. Then come back and tell us\\."',
      '"Since the Bath appeared in the $1, nothing there grows, the kibble there goes soggy, and everything is WET. Our sunbeam priests can bless enough litter to soak it up; take it, and pour it in the bath. Then come back and tell us. From a distance. Dry."',
    ],
    [
      '"The sweating sickness is in (.+)\\. Our healer says one herb will break it, feverwort, and it grows only in the (.+), far from here\\. The place is on your map\\. Be quick: every day we bury someone\\."',
      '"The hairball sickness is in $1. If it is not cured, the humans will take us ALL to the Vet. Our groomer says one herb will cure it, fevermint, and it grows only in the $2. The place is on your sniff map. Be quick: the cat carrier has been seen."',
    ],
    [
      '"There is a dungeon in the (.+), and at the bottom of it something sits on a throne and calls itself king\\. Its creatures come up at night\\. Go down, all the way down\\. Bring me its crown\\."',
      '"There is a space under the sofa in the $1, and at the very bottom of it something sits on a cushion and calls itself the Vacuum King. It roars at night. Go down, all the way down. Bring me its paper crown. I will sit in it."',
    ],
    [
      '"Look up\\. That castle in the sky is the hold of (.+), who takes our harvest in tithe and our children for its guard\\. No one can reach it\\. But my grandfather could fly, once, in this\\."',
      '"Look up. That castle of cushions on the top shelf is the hold of $1, the Vacuum Tyrant, who sucks up our kibble and our toys from under the fridge. No one can reach the top shelf. But my grandfather could jump, once, in this."',
    ],
    [
      '"The coughing sickness is in (.+)\\. Only pearl-moss eases it, and it grows only at the back of the sea caves, under the water\\. Take these: they let you breathe the sea for a while\\."',
      '"The hairball cough is in $1. Only the Secret Pudding cures it, and it is kept at the back of the bath cupboard, UNDER THE WATER. Take these: they let you breathe bathwater for a while. I am so sorry."',
    ],
    [
      '"(.+) found the old door, and went through it, and has not come back\\. Nobody here will follow\\. You are a traveller: go through, find (.+), bring (.+) home\\. Take water: who knows what they drink there\\."',
      '"$1 found the old cat flap, and went through it, and now they are on the OTHER SIDE and want to come back in, and then out, and then in. Nobody here will follow. Go through, find $2, bring $3 home. Take kibble: who knows what they eat out there."',
    ],
    [
      '"(.+) has stolen water from our spring for the last time\\. You are a stranger: go and hear their lies if you must, then come back and tell me whose side you are on\\."',
      '"The outdoor cats of $1 have eaten from our bowl for the last time. You are a stranger: go and hear their hisses if you must, then come back and tell me whose side you are on. Indoor. The answer is indoor."',
    ],
    [
      '"Our carter broke his leg, and (.+) is waiting on these bales\\. Carry them there before (\\d+) days are out, and they will pay you, and we will owe you\\."',
      '"Our delivery cat sat down and will not get up, and $1 is waiting on these crunchy cat cookies. Carry them there before $2 days are out, without eating any, and they will pay you, and we will owe you."',
    ],
    [
      '"People go out at night now and do not come back, and those who do come back wear masks\\. They follow (.+), who keeps a camp in the (.+)\\. Bring me the sigil off its neck\\."',
      '"Cats go out at night now and come back staring at cucumbers. They follow $1, Prophet of the Cucumber, who keeps a camp in the $2. Bring me the sigil off its neck. Do not look at the cucumber."',
    ],
    [
      '"You came through that\\? They have camped round (.+) for a month: (.+) and its warband\\. While (.+) lives they will not leave\\. Kill it, and the rest will scatter\\."',
      '"You came through THAT? The dogs have camped round $1 for a month, barking: $2 and its pack. While $3 barks they will not leave. Chase it off, and the rest will scatter."',
    ],
    [
      '"Our bell is gone from the tower, and the (.+) has it: it was seen dragging it into the (.+)\\. A town without its bell does not know when to wake or when to grieve\\. Bring it back\\."',
      '"Our jingle bell is gone, and our crunchy cat cookies with it, and the $1 has them: it was seen dragging them into the $2. A colony without its bell does not know when it is dinner time. Bring them back. Especially the cookies."',
    ],
    [
      '"The sweating sickness is in (.+)\\. The only feverwort left in this land was in the hoard of the (.+), which keeps it with the bones of the last healer who went looking\\. Its den is marked\\."',
      '"The hairball sickness is in $1, and the cat carrier has been seen. The only fevermint left in this territory is in the hoard of the $2, under the sofa with the bones of the last groomer who went looking. Its den is marked."',
    ],
    // the wayfarers at their fires (C9.6)
    [
      '"Water, sweet and cold, carried from a spring you will never find\\. Two coin the measure, and I have six\\."',
      '"Kibble, crunchy and fresh, from a bowl you will never find. Two treats the measure, and I have six. Do not ask where the bowl is. It is mine."',
    ],
    [
      '"I have walked every hill of this country\\. For a little coin I will draw it on your map, springs and all\\."',
      '"I have sniffed every cushion of this country. For a few treats I will rub it onto your sniff map, bowls and all."',
    ],
    [
      '"I go where the old stories go\\. Sit with me a while, and I will tell you what I have seen on the road\\."',
      '"I go where the sunbeams go. Sit with me a while, and I will tell you what I have seen from windowsills. Mostly birds."',
    ],
    [
      '"Hides, bone: I buy them all, and I sell bandages to the ones who bleed for them\\."',
      '"Mouse hides, fish bones: I buy them all, and I sell cones of shame to the ones who get scratched for them."',
    ],
    [
      '"Water\\. Please\\. I lost my skin at the river and I have not drunk in two days\\."',
      '"Kibble. Please. My bowl fell in the river and I have not eaten in two HOURS. I am wasting away. Look at me."',
    ],
    // How to play, in Menu: how to be a cat (C9.7)
    [
      'Your goal is on the top panel, with a direction when you know one\\..*',
      'Your current obsession is on the top panel, with the way to it when you can be bothered to know it. It begins with finding the colony, whose kettle steam you can smell from far off. Phone: left paw prowls, right paw looks about disdainfully. Computer: W A S D to prowl, drag the view or use Q and E to turn your nose up at things.',
    ],
    [
      'Time only passes when you walk or act, so stop whenever you want to think\\..*',
      "Time only passes when you prowl or do something, so you may sit and stare at a wall for as long as you like (you will). Critters are rare and usually seen before they pounce; a scrap is swat by swat, and scarpering is often the dignified choice. A critter's eyes tell its mood: red hunts you, orange guards its patch, yellow wants to be left alone (relatable). Kibble runs down as you prowl. Chill drains purr at night and in hissy fits. Pep keeps you going when either runs out. You have nine lives. The game will only give you a few of them. This is an injustice.",
    ],
    [
      'You cannot carry enough water to cross in one go\\..*',
      'You cannot carry enough kibble to cross in one go, no matter how sad your face. Look for green carpet and milk bowls, rummage in cardboard ruins and cupboards, leave kibble and catnip in stashes from the Toy box screen, and drag your cat bed forward to a cupboard or a ruin. Sit in every box you pass. This is not a rule. It is simply correct.',
    ],
    [
      'Each world has a few peoples in it, and each builds its towns its own way.*',
      'Each litter has a few breeds in it, and each builds its colonies its own way: you will soon know whose colony it is from its ears, long before you reach it. In some colonies two breeds share the boxes: it shows, and everybody has an opinion about whose sofa it was. Each has its own outfits (undignified), its own rooms, and one thing it cares for more than is quite reasonable, which is the correct amount. Ask them about their ways, and when they are at it, wander in and sit down in the middle. What you know of them is in your Notebook, under your paw.',
    ],
    [
      'Now and then something has happened to a town.*',
      'Now and then something has happened to a colony, and you can smell it from the road: it fell off something high, or it is far from its own sofa, or it has come into fish, or there is almost nobody left to sit on. The boss cat will tell you about it, and may have something to ask. Not everything that has happened to a colony is told so readily. If something in one does not add up, stare at it. Go away. Come back and stare at it at another hour.',
    ],
    [
      'Every town has its market day, and its feasts.*',
      'Every colony has its day of dangling things for sale, and two big dinners of its own, turn about; cats on the road will tell you where the next one is. There is a contest anyone may enter (you will say you did not want to win), and zoomies after dark. Cats who can stand you may ask you to dinner. They say goodbye to their own as well, each breed in its own way, and nobody minds if you sit with them.',
    ],
    [
      'The ground matters\\..*',
      'The carpet matters. Each patch has its own cat trees, dripping taps and odd ground: some hide you, some give kibble or catnip, some are quick and some are wet (unacceptable). The line under the meters says what is under your paws.',
    ],
    [
      'There is more than the land\\..*',
      'There is more than the territory. Cat flaps in cupboards, ruins and colony cellars go down under the sofa, harder and richer the deeper you go; it is dark, which is fine, you are a cat, but take a glow-mouse anyway. Something may float on the top shelf over a shadow with no fluff cloud to cast it: you need a way to leap, and leaping is quick but tiring, chilly and grounded by hissy fits. Deep bathwater needs a cardboard boat or a way to breathe it (why would you). And rarely a cat flap of old pebble leads to another litter. The obsession line always points the next step: a cat flap, a shadow, a door that you will want to be on the other side of, and then on this side of, and then the other.',
    ],
  ],
  quips: {
    rest: [
      'Eighteen hours a day is a minimum, not a goal.',
      'I am not sleeping. I am charging.',
      'A short nap. Then a medium nap. Then the main nap.',
      'This spot was warm before me. It is mine now.',
      'Wake me if something interesting falls off something.',
    ],
    sleep: [
      'Goodnight, world. I will be up at four to yell at you.',
      'Zzz. (Twitching. Chasing something. Winning.)',
      'Do not disturb. Ever.',
    ],
    makeCamp: ['If I fits, I sits. I fits.', 'Knead, knead, knead, turn, turn, flop.', 'Home is wherever I lie down in the way.'],
    fill: [
      'Only from the middle. The edges are for peasants.',
      'I demand a fresh bowl. This one is three seconds old.',
      'Wet. Ugh. Fine.',
    ],
    search: [
      'Is it food? Is it a box? Is it a box with food?',
      'I shall knock everything onto the floor to check.',
      'Nothing here. Knocking it over anyway.',
    ],
    survey: ['Staring at nothing. Deeply.', 'I saw something. You will never know what.', 'The horizon owes me money.'],
    attack: ['SWAT.', 'Bap.', 'Claws are a love language.', 'Get bopped.', 'Hiss first, ask questions never.'],
    flee: ['Strategic zoomies.', 'I was leaving anyway.', 'Not running. Relocating with urgency.'],
    kill: [
      'I will leave its body on your pillow, as a gift.',
      'Another one for the collection.',
      'And THAT is why we do not touch the tail.',
      'Victory. Now to sit on its face.',
    ],
    hurt: ['How DARE.', 'This is a formal grudge now.', 'I will remember this at three in the morning.'],
    storm: [
      'The sky is having a hissy fit. Relatable.',
      'Wet. From ABOVE. Unacceptable.',
      'I am going under the bed of the world.',
    ],
    thirsty: [
      'The bowl. Is. Empty. Somebody fix this.',
      'I can see the bottom of the bowl. I am in crisis.',
      'Feed me or I knock the world off the table.',
    ],
    levelUp: [
      'I have grown wiser. I will now ignore you more efficiently.',
      'Level up. Still will not come when called.',
      'I have achieved new heights. Of the bookshelf.',
    ],
    town: [
      'So many laps. So little time.',
      'Which of these humans is the softest?',
      'I will now sit on the one person here who is allergic.',
    ],
    buy: ['Treats well spent.', 'Put it on my tab. I do not have a tab. I have claws.'],
    sell: ['It was beneath me anyway.', 'Sold. I was going to knock it off the table.'],
    goDown: ['Down the dark hole? Obviously. Curiosity has never once killed anyone.', 'Ooh, a dark hole. Must investigate.'],
    unlock: ['A tin, opened. The tuna of destiny awaits.', 'The tin opener sings. I come running.'],
    idle: [
      'What if I just knocked that over.',
      'I have been staring at this wall for an hour. It knows what it did.',
      'Is that a bug? No. Yes. No.',
      'My tail is plotting against me.',
      'I could go outside. I could also stay inside. I want both. At once.',
      'Somewhere, a cucumber is waiting.',
      'The red dot is out there. I can feel it.',
    ],
    death: ['Eight lives left. Probably. I lost count.', 'I meant to do that.'],
    win: ['I caught the red dot. It is in my paws. ...It is on my paws. Where did it go.', 'Purrfect.'],
  },
};
