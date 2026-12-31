// The Almanac: every menu the game rolls from, and every option on it, written out from src/content/ into ALMANAC.md.
// Usage: node tools/almanac.js           rewrite ALMANAC.md
//        node tools/almanac.js --check   fail if ALMANAC.md is out of date (tools/check.js runs this)
// A new content menu gets a section below. Anything in CONTENT that no section covers is listed at the end, so a new
// menu is never silently left out.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { buildRules } = require('./build.js');
const R = require(process.env.BUILT ? '../build/rules.cjs' : buildRules()).Rules;
const C = R.C;

const covered = new Set();
const use = (...keys) => keys.forEach((k) => covered.add(k));
const out = [];
const line = (t = '') => out.push(t);
const cell = (v) =>
  String(v === undefined || v === null ? '' : v)
    .replace(/\|/g, '/')
    .replace(/\n/g, ' ');
function table(head, rows) {
  line('| ' + head.join(' | ') + ' |');
  line('| ' + head.map(() => '---').join(' | ') + ' |');
  for (const r of rows) line('| ' + r.map(cell).join(' | ') + ' |');
  line();
}
const pct = (v) => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
// One modifier as a short, exact phrase: "waterDrain x0.5", "carryCap +2", "waterCap at most 4 (night)".
function mod(m) {
  let t =
    m.op === 'mul'
      ? m.stat + ' x' + +m.value.toFixed(3)
      : m.op === 'max'
        ? m.stat + ' at most ' + m.value
        : m.stat + ' ' + (m.value >= 0 ? '+' : '') + m.value;
  if (m.when) t += ' (' + m.when + ')';
  if (m.needsFuel) t += ' (needs fuel)';
  return t;
}
const mods = (list) => (list && list.length ? list.map(mod).join('; ') : '');
const fields = (o, skip) =>
  Object.keys(o)
    .filter((k) => !skip.includes(k) && o[k] !== undefined && o[k] !== false)
    .map((k) =>
      o[k] === true
        ? k
        : k + ' ' + (Array.isArray(o[k]) ? o[k].join('/') : typeof o[k] === 'object' ? JSON.stringify(o[k]) : o[k]),
    )
    .join(', ');

const sections = [];
const section = (title, keys, fn) => sections.push({ title, keys, fn });

/* ---------------- sections, one per menu ---------------- */

section('Tuning', ['tun', 'offer', 'slots'], () => {
  line('The numbers every world starts from. The Tinker panel edits them live; world traits may change them per world.');
  line();
  const T = C.tun;
  table(
    ['Number', 'Value'],
    Object.keys(T).map((k) => [k, typeof T[k] === 'object' ? JSON.stringify(T[k]) : T[k]]),
  );
  line('Each world offers ' + C.offer.races + ' races and ' + C.offer.classes + ' classes to choose from.');
  line();
  table(
    ['Equipment slot', 'Holds'],
    C.slots.map((s) => [s[1], s[2]]),
  );
});

section('Abilities', ['abilities'], () => {
  line('Rolled 4d6, drop the lowest. What a score of 8, 12 and 16 does:');
  line();
  table(
    ['Ability', 'Governs', 'At 8', 'At 12', 'At 16'],
    C.abilities.map((a) => [a.name, a.does, mods(a.mods(8)), mods(a.mods(12)), mods(a.mods(16))]),
  );
});

section('Races', ['races'], () => {
  line('A world offers ' + C.offer.races + ' of these.');
  line();
  table(
    ['Race', 'Ability changes', 'Trait', 'Modifiers', 'Names'],
    C.races
      .filter((r) => !r.hybrid)
      .map((r) => [
        r.name + (r.exotic ? ' (exotic)' : ''),
        Object.keys(r.adj)
          .map((k) => k + ' ' + (r.adj[k] > 0 ? '+' : '') + r.adj[k])
          .join(', '),
        r.text,
        mods(r.mods),
        r.names.length,
      ]),
  );
});

section('Classes', ['classes'], () => {
  line('A world offers ' + C.offer.classes + ' of these.');
  line();
  table(
    ['Class', 'Hit die', 'Casts from', 'Kit', 'In a fight', 'Modifiers'],
    C.classes.map((c) => [
      c.name + (c.exotic ? ' (exotic)' : ''),
      'd' + c.hd,
      c.caster ? c.caster + ' (' + c.manaPer + ' mana a level)' : '',
      c.kit.join(', '),
      c.fight,
      mods(c.mods),
    ]),
  );
});

section('Biomes', ['biomes'], () => {
  line('Each region of the world is one of these. Day, night and storm give cold and warmth per hour.');
  line();
  table(
    ['Biome', 'Hills', 'Mountains', 'Springs', 'Foul', 'Day cold/warm', 'Night cold/warm', 'Storm', 'Sky'],
    C.biomes.map((b) => [
      b.name,
      pct(b.hills).replace('+', ''),
      pct(b.mountains).replace('+', ''),
      b.springs,
      pct(b.foul).replace('+', ''),
      b.day.cold + '/' + b.day.warm + (b.day.mods.length ? ' ' + mods(b.day.mods) : ''),
      b.night.cold + '/' + b.night.warm + (b.night.mods.length ? ' ' + mods(b.night.mods) : ''),
      b.storm.name + ', cold ' + b.storm.cold + (b.storm.mods.length ? ', ' + mods(b.storm.mods) : ''),
      hex(b.sky),
    ]),
  );
  table(
    ['Biome', 'Ground', 'Name', 'Share', 'Minutes', 'Stamina', 'Other'],
    C.biomes.flatMap((b) =>
      ['forest', 'river', 'special'].map((k) => {
        const g = b[k];
        return [
          b.name,
          k,
          g.name,
          g.frac !== undefined ? pct(g.frac).replace('+', '') : g.count + ' rivers',
          g.moveMin,
          g.moveSta,
          [fields(g, ['name', 'frac', 'count', 'moveMin', 'moveSta', 'mods', 'tree']), mods(g.mods)].filter(Boolean).join('; '),
        ];
      }),
    ),
  );
});

section('Gods', ['gods'], () => {
  line(
    'The hand-written gods. Each world has one shrine. They are the fallback under the rolled gods below, for saves older than those.',
  );
  line();
  table(
    ['God', 'Terms', 'Modifiers'],
    C.gods.map((g) => [g.name, g.terms, mods(g.mods)]),
  );
});

section('Lost peoples', ['civ'], () => {
  line('A lost people is five traits, one from each menu below, plus a name built from its style.');
  line();
  const P = C.civ;
  line('### What they built (habit)');
  line();
  table(
    ['Habit', 'Ruin', 'Sign', 'Effect', 'Numbers'],
    P.habit.map((h) => [h.label, h.ruin, h.sign, h.text, fields(h, ['id', 'label', 'ruin', 'sign', 'text'])]),
  );
  line('### How long ago (age)');
  line();
  table(
    ['Age', 'Sign', 'Effect', 'Numbers'],
    P.age.map((h) => [h.label, h.sign, h.text, fields(h, ['id', 'label', 'sign', 'text'])]),
  );
  line('### How they ended (doom)');
  line();
  table(
    ['Doom', 'Sign', 'Effect', 'Numbers'],
    P.doom.map((h) => [h.label, h.sign, h.text, fields(h, ['id', 'label', 'sign', 'text'])]),
  );
  line('### Their sign (affinity): the mark on their gear');
  line();
  table(
    ['Sign', 'Effect', 'Modifiers', 'Colour'],
    P.affinity.map((h) => [h.name, h.text, mods(h.mods), hex(h.color)]),
  );
  line('### Who they were (style)');
  line();
  table(
    ['Style', 'Favoured finds', 'Name parts', 'Stone'],
    P.style.map((h) => [
      h.label,
      h.favors.join(', '),
      h.a.join('/') + ' + ' + h.b.join('/') + ' + ' + h.c.map((x) => x || '-').join('/'),
      hex(h.stone),
    ]),
  );
});

section('Creatures', ['creature'], () => {
  const K = C.creature;
  line(
    'A species is a form, a name from its biome, a temper and, ' +
      Math.round(K.rareChance * 100) +
      '% of the time, a rare trait. ' +
      K.speciesPerWorld +
      ' species per biome; ' +
      K.count +
      ' creatures in the home region.',
  );
  line();
  table(
    ['Form', 'Hit points', 'Armor', 'To hit', 'Damage', 'XP', 'Special'],
    K.forms.map((f) => [
      f.name,
      f.hp[0] + ' +' + f.hp[1] + '/tier',
      f.ac,
      '+' + f.hit,
      f.dice[0] + 'd' + f.dice[1],
      f.xp,
      f.text,
    ]),
  );
  table(
    ['Temper', 'Behaviour'],
    K.tempers.map((t) => [t.id, t.text]),
  );
  table(
    ['Rare', 'Effect'],
    K.rares.map((t) => [t.name, t.text]),
  );
  table(
    ['Biome', 'Name prefixes'],
    Object.keys(K.prefix).map((k) => [k, K.prefix[k].join(', ')]),
  );
});

section('How creatures live', ['beasts', 'kinds'], () => {
  const B = C.beasts,
    clockAt = (h) => String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00');
  line(
    'Commission 12. The forms below keep a day of their own: where one is at any hour follows from the world, the clock and what you did to it, and its prints lie where it went. ' +
      'It may see, hear or smell you (the wind carries your smell), and what it does then comes from its reason that day.',
  );
  line();
  table(
    ['Form', 'Days it may keep', 'Together', 'Tiles an hour', 'From its den', 'Sees, hears, smells (tiles)'],
    Object.keys(C.kinds).map((k) => {
      const q = C.kinds[k];
      return [k, q.habits.join(', '), q.pack.join(' to '), q.pace, q.range, [q.sight, q.hear, q.scent].join(', ')];
    }),
  );
  table(
    ['Day', 'What it is like', 'Its stops'],
    Object.keys(B.habits).map((k) => [k, B.habits[k].text, B.habits[k].stops.map((q) => clockAt(q[0]) + ' ' + q[2]).join(', ')]),
  );
  table(
    [
      'Reason',
      'Mood when it notices you',
      'How set on it (more is harder to turn)',
      'What watching it shows',
      'Tempers (weight)',
    ],
    Object.keys(B.reasons).map((k) => [
      k,
      B.moods[B.reasons[k].mood].word,
      B.reasons[k].will,
      B.reasons[k].text,
      Object.keys(B.whys)
        .filter((t) => B.whys[t][k])
        .map((t) => t + ' ' + B.whys[t][k])
        .join(', '),
    ]),
  );
  table(
    ['Ground', 'Keeps a print (hours)'],
    Object.keys(B.holds).map((k) => [k, B.holds[k]]),
  );
});

section('The game of the land', ['wildlife'], () => {
  const L = C.wildlife,
    of = (q) => (q.n ? q.n.join(' to ') : 'one, in ' + Math.round(q.chance * 100) + '% of lands');
  line(
    'Commission 12. What lives beside the creatures every land has always had, most of it harmless. Hunters go where the herds graze, and the birds go where a hunter has been.',
  );
  line();
  table(
    ['Kind', 'It may look like', 'In a land', 'Its band', 'What it leaves', 'In Super Feline Mode'],
    Object.keys(C.kinds)
      .filter((k) => C.kinds[k].game)
      .map((k) => {
        const q = C.kinds[k],
          names = [...new Set(q.names)];
        return [
          k,
          names.join(', '),
          L.herds[k] ? of(L.herds[k]) : 'impossible: one of these in ' + Math.round(L.odd.chance * 100) + '% of lands',
          q.pack.join(' to '),
          q.track,
          names.map((n) => R.themed(n, 'feline')).join(', '),
        ];
      }),
  );
  line(
    '- A herd that knows you: lie down among it for ' +
      L.herd.mins / 60 +
      ' hours (+' +
      L.herd.warmth +
      ' warmth, +' +
      L.herd.stamina +
      ' stamina, and no weather reaches you).',
  );
  line(
    '- A scrounger won over ' +
      L.friends.after +
      ' times goes with you in its own land, and hears a hunter ' +
      L.friends.hears +
      ' tiles off.',
  );
  line('- On the walking hill: an hour gives ' + L.hill.water + ' water once a day, warmth, and it may have moved.');
  line(
    '- Under the birds: ' +
      L.carcass.mats
        .map((m) =>
          Object.keys(m)
            .map((k) => m[k] + ' ' + k)
            .join(' and '),
        )
        .join(', or ') +
      '.',
  );
  line();
});

section('Meetings with creatures', ['encounters'], () => {
  const E = C.encounters,
    plain = (t) =>
      t
        .replace(/\{(\w+)\}/g, 'your $1')
        .replace('your food', 'food')
        .replace('the your', 'your')
        .replace('your your', 'your')
        .replace('your door', 'a door or cave')
        .replace('your metal', 'metal'),
    pct = (v) => Math.round(v * 100) + '%';
  line(
    'Commission 12. A meeting starts at a distance. The creature shows what it is about to do; if your answer works, that does not happen. A blow lands or not, and it does it all the same. ' +
      'The four best answers for the moment are shown first, the rest under More.',
  );
  line();
  table(
    ['Answer', 'Base chance', 'Distances', 'Cost or need', 'If it works'],
    E.answers.map((a) => [
      plain(a.label),
      pct(a.base) + (a.fear ? ' (sure on those that fear it)' : ''),
      (a.gaps || [1, 2, 3, 4]).join(', '),
      [a.cls && 'a ' + a.cls, a.hint && plain(a.hint), a.needs && !a.hint && plain('needs ' + a.needs)]
        .filter(Boolean)
        .join(', '),
      plain(a.yes.text),
    ]),
  );
  line('**Going up to one that means no harm**');
  line();
  table(
    ['What you do', 'Base chance', 'Distances', 'If it works', 'If not'],
    E.calm.map((a) => [
      plain(a.label).replace('your treat', 'something it likes'),
      pct(a.base),
      (a.gaps || [1, 2, 3, 4]).join(', '),
      plain(a.yes.text).replace('your treat', 'it'),
      a.no ? plain(a.no.text).replace('your treat', 'it') : '',
    ]),
  );
  for (const f in C.kinds) {
    const K = C.kinds[f];
    if (!K.meets) continue;
    line('**The ' + f + '**');
    line();
    table(
      ['It is about to', 'How it shows', 'If you do not stop it'],
      Object.keys(K.acts).map((k) => [k, K.acts[k].text, K.acts[k].said]),
    );
    const own = (K.own || []).map((a) => [plain(a.label), pct(a.base), plain(a.yes.text)]),
      not = Object.keys(K.answers || {}).filter((k) => K.answers[k] === false),
      base = (k) => plain(E.answers.find((a) => a.id === k).label),
      more = Object.keys(K.answers || {}).filter((k) => K.answers[k] && Math.abs(K.answers[k].add || 0) >= 0.2);
    if (own.length) table(['Works on a ' + f + ' only', 'Base chance', 'If it works'], own);
    if (more.length)
      line(
        'Better or worse than usual: ' +
          more
            .map((k) => base(k) + ' (' + (K.answers[k].add > 0 ? '+' : '−') + pct(Math.abs(K.answers[k].add)) + ')')
            .join(', ') +
          '.',
      );
    if (not.length) line('No use at all: ' + not.map(base).join(', ') + '.');
    line();
  }
  table(
    ['Words for the odds', 'At least'],
    E.odds.map(([at, w]) => [w, pct(at)]),
  );
  table(
    ['Wound', 'What it does'],
    Object.keys(E.wounds)
      .filter((k) => E.wounds[k].mods)
      .map((k) => [E.wounds[k].name, E.wounds[k].text]),
  );
});

section('What each calling can do in a meeting', ['callings'], () => {
  const X = C.callings,
    pct = (v) => Math.round(v * 100) + '%',
    plain = (t) => t.replace(/\{(\w+)\}/g, 'your $1'),
    kinds = Object.keys(C.kinds).filter((k) => C.kinds[k].meets && !C.kinds[k].tame),
    costOf = (a) =>
      Object.keys(a.cost || {})
        .map((k) => a.cost[k] + ' ' + k)
        .concat(a.needs ? 'needs ' + a.needs : [])
        .join(', ');
  line(
    'Commission 12. Besides the answers everybody has, each class has its own, and none is good against every kind of creature. ' +
      'If it is at least an even chance, one of them is always among the four large buttons.',
  );
  line();
  table(
    ['Class', 'What it does', 'Cost or need', ...kinds.map((k) => 'Base, ' + k), 'If it works', 'What differs'],
    X.answers.map((a) => [
      R.byId(C.classes, a.cls).name,
      plain(a.label),
      costOf(a),
      ...kinds.map((k) => {
        const b = R.callingAnswers(a.cls, k).find((q) => q.id === a.id);
        return b ? pct(b.base) : 'no';
      }),
      a.yes.text,
      kinds
        .filter((k) => a.kinds && a.kinds[k] && a.kinds[k].label)
        .map((k) => k + ': ' + a.kinds[k].label.charAt(0).toLowerCase() + a.kinds[k].label.slice(1))
        .join('; '),
    ]),
  );
  line('**Going up to one that means no harm**');
  line();
  table(
    ['Class', 'What it does', 'Base chance', 'If it works'],
    X.calm.map((a) => [R.byId(C.classes, a.cls).name, a.label, pct(a.base), a.yes.text]),
  );
});

section('Packs, and warnings that come after you', ['packs'], () => {
  const X = C.packs,
    plain = (t) => t.replace(/\{(\w+)\}/g, 'something');
  line('Commission 12. Hounds that hunt in twos and threes split up; a creature on its own ground may come after you.');
  line();
  table(
    ['What they do', 'How it shows'],
    Object.keys(X.acts).map((k) => [k, X.acts[k].text]),
  );
  table(
    ['Answer', 'Base chance', 'If it works'],
    X.answers.map((a) => [plain(a.label), Math.round(a.base * 100) + '%', plain(a.yes.text)]),
  );
});

section('The great ones, and people who mean you harm', ['great', 'foes'], () => {
  const X = C.great,
    M = C.foes.person,
    pct = (v) => Math.round(v * 100) + '%',
    plain = (t) => t.replace(/\{it\}/g, 'one').replace(/\{(\w+)\}/g, 'your $1'),
    times = (q) => (q.times > 1 ? q.times + ' times' : 'once');
  line(
    'Commission 12. Great beasts, guardians and the foes of the great troubles: each wants something, has a flaw, and fears ' +
      'something (see the script). All three can be found out, and there is always an end that is not a killing.',
  );
  line();
  line(
    'What they want is told in the towns, or seen by watching from two to four tiles off. Give it to them, and they go for good.',
  );
  line();
  for (const who of ['beast', 'person'])
    table(
      [
        who === 'beast' ? 'A beast wants' : 'One who leads wants',
        'Base chance',
        'It must work',
        'What they say of it in the towns',
      ],
      X.wants[who].map((q) => [plain(q.label) + (q.hint ? ' (' + plain(q.hint) + ')' : ''), pct(q.base), times(q), q.tale]),
    );
  line('Where it can be got at is told by the signs it leaves. If you get there, your next blow counts double.');
  line();
  for (const who of ['beast', 'person'])
    table(
      ['Flaw of a ' + who, 'Base chance', 'The sign'],
      X.flaws[who].map((q) => [q.label, pct(q.base), q.sign]),
    );
  line('Brigands, cultists and besiegers are people. What they do:');
  line();
  table(
    ['What they do', 'How it shows'],
    Object.keys(M.acts).map((k) => [k, M.acts[k].text]),
  );
  table(
    ['What can be said and done to people only', 'Base chance', 'If it works'],
    M.own.map((a) => [plain(a.label), pct(a.base), a.yes.text]),
  );
});

// moments: trouble with buttons (commission 12, part three)
function momentTable(id, M) {
  const plain = (t) => (t || '').replace(/\{(\w+)\}/g, 'your $1').replace(/your (ask|far|dir|hours|who)/g, '...'),
    after = (r) =>
      !r
        ? ''
        : [
            r.over &&
              { back: 'back where you were', on: 'across', clear: 'over', go: 'you follow', gave: 'over', no: 'over' }[r.over],
            r.stage > 0 && 'worse',
            r.stage < 0 && 'better',
            r.hp && 'hurts',
            r.ill && C.ills.list[r.ill].name,
          ]
            .filter(Boolean)
            .join(', ');
  line(
    '**' + M.name + '.** ' + M.stages.filter((t) => !/^\{\w+\}$/.test(t)).join(' *Then:* ') + ' *At the worst:* ' + M.last.text,
  );
  line();
  table(
    ['Answer', 'It costs or needs', 'Base chance', 'Later', 'If it works', 'If not'],
    M.answers.map((a) => [
      plain(a.label),
      [plain(a.hint), a.needs].filter(Boolean).join('; '),
      a.sure ? 'certain' : Math.round(a.base * 100) + '%',
      Object.values(a.at || {})
        .map(pct)
        .join(' '),
      after(a.yes),
      after(a.no),
    ]),
  );
}
section('What the road teaches', ['roadlore'], () => {
  line('Commission 12. Thirst teaches the game, and then steps back: each of these is learned once, by doing, and handed on.');
  line();
  const from = {
    springs: 'springs drunk from',
    foul: 'foul water drunk or cleaned',
    dug: 'water dug for, snow melted',
    dry: 'times dry',
    nights: 'nights out of doors',
    days: 'days on the road',
    asked: 'townspeople asked',
    chilled: 'times shivering badly',
  };
  table(
    ['Lore', 'Learned from any of', 'What you can do from then on', 'Modifiers'],
    C.roadlore.lore.map((q) => [
      q.name,
      Object.entries(q.from)
        .map(([k, n]) => n + ' ' + (from[k] || k))
        .join(', '),
      q.text,
      mods(q.mods),
    ]),
  );
});
section('What the land can do to you', ['hazards'], () => {
  const K = C.hazards.kinds;
  line('Commission 12. Each can be seen from the next tile (or from far off), and is on the map once seen.');
  line();
  table(
    ['Trouble', 'Where', 'How much of it', 'When', 'The sign'],
    Object.keys(K).map((k) => {
      const q = K[k];
      return [
        q.known,
        q.on ? Object.keys(q.on).join(', ') : q.rivers ? 'rivers and washes' : 'grass, scrub and wood; not roads, rock or water',
        q.share
          ? Math.round(q.share * 100) + '%'
          : typeof q.chance === 'number'
            ? Math.round(q.chance * 100) + '% of days'
            : 'by climate, up to 40% of days',
        q.hours ? q.hours.join(' to ') + ' h' : q.from ? 'begins ' + q.from.join(' to ') + ' h' : 'always',
        q.sign || q.far,
      ];
    }),
  );
  line(
    'If you step on it all the same, it is a moment: it gets worse with every try that fails, and there are several ways out.',
  );
  line();
  for (const id in C.hazards.moments) momentTable(id, C.hazards.moments[id]);
});
section('Illness and injury', ['ills'], () => {
  line('Commission 12. They change how you travel, and each can be treated. A warning always comes at half the way there.');
  line();
  table(
    ['Trouble', 'What it does', 'Hours if left', 'Modifiers'],
    Object.values(C.ills.list).map((q) => [q.name, q.text, q.hours, mods(q.mods)]),
  );
  table(
    ['Comes of', 'Brings', 'The warning'],
    Object.entries(C.ills.exposure).map(([k, q]) => [k, C.ills.list[q.ill].name, q.sign]),
  );
});
section('A home', ['home'], () => {
  const X = C.home;
  line('Commission 13. A place on the land made your own. Rest, sleep or survey anywhere sensible and it is offered.');
  line();
  table(
    ['Step', 'It wants (any one of each)', 'Hours', 'What it gives'],
    X.steps.map((q) => [
      q.name,
      q.needs
        .map((n) => n.any.map((a) => a.say).join(' or ') + (n.open ? ' (not in ' + X.walled.join(', ') + ')' : ''))
        .join('; '),
      q.mins / 60,
      q.gives,
    ]),
  );
  line('After the bed, in any order, as many as the place has room for:');
  line();
  table(
    ['Added later', 'It wants (one of each)', 'Hours', 'What it gives', 'Not at'],
    X.more.map((q) => [
      q.name,
      q.needs
        .map((n) => n.any.map((a) => a.say).join(' or ') + (n.open ? ' (not in ' + X.walled.join(', ') + ')' : ''))
        .join('; '),
      q.mins / 60,
      q.gives,
      (q.not || []).join(', '),
    ]),
  );
  line(
    'Made only at a workbench: ' +
      C.crafting.recipes
        .filter((r) => r.bench)
        .map((r) => r.name)
        .join(', ') +
      '.',
  );
  line();
  table(
    ['In the ground, found when the roof goes up', 'What is said'],
    X.under.finds.map((f) => [f.part ? 'a ' + f.part + ', for nothing' : f.id, f.text]),
  );
  line('There is something in ' + X.under.chance * 100 + '% of the ground, ' + X.under.near * 100 + '% near a ruin, and the land says so beforehand.'); // prettier-ignore
  line();
  line('Up to ' + X.move.most + ' places may be kept in a world. One is home: the lamp burns there. The others keep all that is in them.'); // prettier-ignore
  line();
  table(['A good place', 'What the land says'], Object.entries(X.sense.good));
  table(['A bad place', 'What the land says'], Object.entries(X.sense.bad));
  table(
    ['While you were away', 'Days gone', 'Needs', 'Where'],
    X.away.map((q) => [
      q.text,
      q.min + (q.max ? ' to ' + q.max : ' or more'),
      q.old ? 'a place you have left' : q.need || q.after || '',
      (q.climate || ['anywhere']).join(', '),
    ]),
  );
  table(
    ['Its light', 'What is said'],
    ['window', 'hearth', 'theirs'].map((k) => [k, X.light[k]]),
  );
});
section('Company on the road', ['company'], () => {
  const X = C.company;
  line('Commission 13. Somebody from a town comes with you for ' + X.days + ' days. A day costs, from a stranger to a friend: ' + Object.values(X.wage).join(', ') + ' coin.'); // prettier-ignore
  line();
  table(
    ['Who', 'They', 'Would like to see', 'Do not care for'],
    X.callings.map((q) => [q.jobs.join(', '), q.does, q.wishes.map((w) => X.wish[w]).join(', '), q.minds]),
  );
  table(
    ['When', 'They say (one of)'],
    Object.entries(X.says)
      .filter(([, v]) => Array.isArray(v))
      .map(([k, v]) => [k, v.join(' / ')]),
  );
  line('What they see you do counts, once a day each. At ' + X.thinks.warn + ' they warn you; at ' + X.thinks.leave + ' they go home. Some callings think otherwise.'); // prettier-ignore
  line();
  table(
    ['What you did', 'Counts', 'They say', 'Who thinks otherwise'],
    Object.entries(X.thinks.deeds).map(([k, v]) => [
      k,
      v.n,
      v.text,
      X.callings
        .filter((q) => q.thinks && q.thinks[k])
        .map((q) => q.jobs[0] + ' (' + q.thinks[k].n + ')')
        .join(', '),
    ]),
  );
  line('**Hurt**: ' + Math.round(X.hurt.chance * 100) + '% of the blows meant for you are taken by them, and half of the harm comes back to you. Not seen to, they go home after ' + X.hurt.goes.hours + ' h. Hit again before it is mended (' + X.hurt.heals + ' h), at ' + Math.round(X.hurt.again * 100) + '%, they die.'); // prettier-ignore
  line();
  line('**Living at your home**: up to ' + X.lives.most + '. What each has done while you were away:');
  line();
  table(
    ['Who', 'At home', 'After (days away)', 'What'],
    X.callings.map((q) => [q.jobs.join(', '), X.lives.does[q.skill], X.lives.by[q.skill].days, X.lives.by[q.skill].text]),
  );
});
section('Reasons to stay', ['stay', 'after'], () => {
  const X = C.stay,
    A = C.after,
    opts = (q) => (q.options || []).map((o) => o.label + (o.note ? ' (' + o.note + ')' : '')).join(' / ');
  line('Commission 13. Coming home after ' + X.call.days + ' days or more, to a house with its lamp lit, there is somebody or something new ' + X.call.chance * 100 + '% of the time. Whoever is not answered goes on after ' + X.call.hours + ' h.'); // prettier-ignore
  line();
  table(
    ['Who comes', 'How often', 'Comes home before', 'What you find', 'What you can say'],
    X.callers.map((q) => [q.role, q.first ? 'after another' : q.w + (q.once ? ', once' : ''), q.trips || 0, q.text, opts(q)]),
  );
  table(
    ['A trouble of the house', 'How often', 'Days', 'What is said', 'What can be done', 'If it is', 'If not'],
    X.woes.map((q) => [q.id, q.w + (q.once ? ', once' : ''), q.days.join(' to '), q.text, opts(q), q.kept, q.not]),
  );
  line('Up to ' + X.near.most + ' neighbours; with that many the place gets a name. Each lit window shows ' + X.near.far + ' tiles further. Each has one thing to sell, each time you have been away:'); // prettier-ignore
  line();
  table(
    ['Neighbour', 'Sells', 'Coin'],
    X.near.crafts.map((q) => [q.role, Object.values(q.sells)[0], q.price]),
  );
  line('A bowl by the water, on a road or with neighbours: ' + X.bowl.each + ' coin for a day away, up to ' + X.bowl.most + '.'); // prettier-ignore
  line();
  line('**What a town lacks**: ' + X.living.n.join(' to ') + ' of a good made in another town, at ' + X.living.bonus + ' times its price there, or (' + X.living.craftChance * 100 + '%) a thing from a bench. ' + X.living.step * 100 + '% more each time, up to ' + X.living.most + ' times; it wants the same again after ' + X.living.days + ' days. After ' + X.living.route.at + ', its carter goes your way: ' + X.living.route.each + ' coin a day for you there, up to ' + X.living.route.most + '.'); // prettier-ignore
  line();
  table(
    ['From a bench', 'Coin'],
    X.living.crafts.map((q) => [q.what, q.pay]),
  );
  table(
    ['After the ending', 'What it is', 'When it is done'],
    A.aims.map((q) => [q.name, q.text, q.done]),
  );
});
section('The mule, and what it pulls', ['mule'], () => {
  const X = C.mule;
  line('Commission 13. Bought at a stable. Names: ' + X.names.join(', ') + '.');
  line();
  table(
    ['Mood', 'How often', 'What is seen'],
    X.moods.map((q) => [q.id, q.w, q.says.join(' / ')]),
  );
  line('It says that it is thirsty after ' + X.dry.asks + ' h without sweet water, and goes slowly after ' + X.dry.sulks + ' h.');
  line();
  table(
    ['Behind you', 'Made in', 'Carry', 'A step takes', 'What it is'],
    X.rides.map((q) => [
      q.name + (q.price ? ' (' + q.price + ' coin at a stable)' : ''),
      (q.lands || ['anywhere']).join(', '),
      '+' + q.carry,
      Object.entries(q.on)
        .map(([k, v]) => k + ' x' + v)
        .join(', ') + (q.else ? ', where it is not made for x' + q.else : ''),
      q.text,
    ]),
  );
});
section('Losing your way', ['astray'], () => {
  const X = C.astray;
  line('Commission 12. Walk blind for long and you are no longer where your map says. Any of these puts it right.');
  line();
  table(
    ['Climate', 'Chance of fog on a morning'],
    Object.entries(X.fog.chance).map(([k, v]) => [k, Math.round(v * 100) + '%']),
  );
  table(
    ['What makes you unsure', 'The warning'],
    Object.keys(X.warn).map((k) => [k, X.warn[k]]),
  );
  table(
    ['Way to find out', 'Base chance', 'What helps and hinders'],
    Object.values(X.ways).map((w) => [
      w.label,
      w.base === undefined ? 'certain, in time' : Math.round(w.base * 100) + '%',
      Object.entries(w.flags || {})
        .map(([k, v]) => k + ' ' + pct(v))
        .join(', '),
    ]),
  );
  table(
    ['What tells you', 'What is said'],
    Object.entries(X.right).filter(([, v]) => v),
  );
});
section('People with plans', ['plans'], () => {
  const X = C.plans;
  line('Commission 12. Somebody who needs you now, and somebody who wants what you carry: never both at once.');
  line();
  table(
    ['Who comes running', 'If you come too late'],
    X.need.cases.map((c) => [c.who, c.late]),
  );
  table(
    ['Signs of a thief, in order'],
    X.thief.signs.map((q) => [q.text]),
  );
  table(
    ['Before they come', 'Hint'],
    ['wait', 'shake', 'tie'].map((k) => [X.thief[k].label, X.thief[k].hint]),
  );
  for (const id in X.moments) momentTable(id, X.moments[id]);
});

section('Items', ['bases', 'value', 'flasks', 'affixes'], () => {
  line(
    'An item is a base, up to one prefix and one suffix, and sometimes a lost people\'s mark. "Weight" is how often it turns up.',
  );
  line();
  table(
    ['Item', 'Slot', 'Carry wt', 'Find weight', 'Price', 'Does'],
    C.bases.map((b) => [
      b.name,
      b.slot || '',
      b.wt,
      b.w,
      C.value[b.id] !== undefined ? C.value[b.id] : '',
      [
        b.weapon ? b.weapon.dice[0] + 'd' + b.weapon.dice[1] + (b.weapon.finesse ? ' finesse' : '') : '',
        mods(b.mods),
        b.use ? JSON.stringify(b.use) : '',
        b.mystery ? 'one of the flasks below' : '',
        b.quest || '',
      ]
        .filter(Boolean)
        .join('; '),
    ]),
  );
  line('### Flasks (a flask is one of these, unknown until drunk or studied)');
  line();
  table(
    ['Flask', 'Effect'],
    C.flasks.map((f) => [f.name, JSON.stringify(f.use)]),
  );
  line('### Affixes');
  line();
  table(
    ['Affix', 'Place', 'Fits', 'Cursed', 'Modifiers'],
    C.affixes.map((a) => [
      a.name,
      a.pos === 'pre' ? 'prefix' : 'suffix',
      a.for === 'gear' ? 'any gear' : a.for.join(', '),
      a.cursed ? 'yes' : '',
      [mods(a.mods), a.wtMul !== undefined ? 'weight x' + a.wtMul : ''].filter(Boolean).join('; '),
    ]),
  );
});

section('The town', ['town'], () => {
  const T = C.town;
  table(
    ['Number', 'Value'],
    [
      ['Name parts', T.a.join('/') + ' + ' + T.b.join('/')],
      ['Always stocked', T.staples.join(', ')],
      ['Extra stock', T.stock + ' rolled items'],
      ['Fuel', T.fuel + ' at ' + T.fuelPrice + ' coin'],
      ['A bed', T.innPrice + ' coin'],
      ['Appraisal', T.appraisePrice + ' coin'],
      ['Sells at', Math.round(T.sellRate * 100) + '% of price'],
    ],
  );
});

section('The quest', ['quest'], () => {
  const Q = C.quest;
  table(
    ['Slot', 'Options'],
    [
      ['Who holds the key', Q.keys.join(', ')],
      ['The locked place', Q.vaults.map((v) => v.name + ' (guards: ' + v.guard + ')').join(', ')],
      ['The relic', Q.relics.join(', ') + ' (of the lost people)'],
      ['Where it goes', Q.dests.join(', ')],
      ['Beast names', Q.beastNames.join(', ')],
      ['Levels of the locked place', Q.floors.join(', ') + '; the last is always guard'],
    ],
  );
});

section('The year', ['year'], () => {
  const Y = C.year;
  line(
    'Every world has a year. ' +
      Math.round(Y.rareChance * 100) +
      '% of worlds roll from the rare menu instead. "Chance" is the share of worlds that get it.',
  );
  line();
  const tot = (l) => l.reduce((a, e) => a + (e.w || 1), 0);
  const row = (e, share) => [
    e.name,
    (share * 100).toFixed(1) + '%',
    e.text,
    [
      mods(e.mods),
      Object.keys(e.tun || {})
        .map((k) => k + ' ' + (e.tun[k][0] === 'mul' ? 'x' : '= ') + JSON.stringify(e.tun[k][1]))
        .join('; '),
      e.day ? 'day ' + e.day[0] + ':00 to ' + e.day[1] + ':00' : '',
    ]
      .filter(Boolean)
      .join('; '),
  ];
  table(
    ['Year', 'Chance', 'Text', 'Effect'],
    Y.common.map((e) => row(e, ((1 - Y.rareChance) * (e.w || 1)) / tot(Y.common))),
  );
  line('### Rare years');
  line();
  table(
    ['Year', 'Chance', 'Text', 'Effect'],
    Y.rare.map((e) => row(e, (Y.rareChance * (e.w || 1)) / tot(Y.rare))),
  );
});

section('Rolled gods', ['pantheon'], () => {
  const P = C.pantheon;
  line(
    'A god is a gift, a cost and, ' +
      Math.round(P.vowChance * 100) +
      '% of the time, a vow, chosen so that its total worth is ' +
      P.target +
      ' give or take ' +
      P.spread +
      '. A cost never touches what the gift does. ' +
      Math.round(P.rareChance * 100) +
      '% of gods are rare. The gift names the god and colours its shrine.',
  );
  line();
  table(
    ['Gift', 'Domain', 'Worth', 'Text', 'Modifiers'],
    P.gifts.map((g) => [g.id, g.domain, g.worth, g.text, mods(g.mods)]),
  );
  table(
    ['Cost', 'Worth', 'Text', 'Modifiers'],
    P.costs.map((g) => [g.id, g.worth, g.text, mods(g.mods)]),
  );
  table(
    ['Vow', 'Worth', 'Text', 'Broken by'],
    P.vows.map((g) => [g.id, g.worth, g.text, g.breaks.join(', ') + (g.at ? ' at a ' + g.at : '')]),
  );
  table(
    ['Rare god', 'Text'],
    P.rares.map((g) => [g.name, g.text]),
  );
  table(
    ['Domain', 'Shrine colour', 'Titles'],
    P.domains.map((d) => [d.id, hex(d.color), d.titles.join('; ')]),
  );
  line('Names: ' + P.names.a.join('/') + ' + ' + P.names.b.join('/') + ', then a title from the domain.');
  line();
});

section('Named artifacts', ['artifacts'], () => {
  const A = C.artifacts;
  line(
    A.count +
      ' per world, each with a different power: one for sale in the town (' +
      A.value +
      ' coin on top of its base), one beside the relic, one in a cache in the farthest region. Named "<Name>, <Base> of the <lost people>".',
  );
  line();
  table(
    ['Power', 'Names', 'Can be', 'Does', 'Modifiers', 'Each hour'],
    A.powers.map((p) => [p.id, p.names.join('; '), p.for.join(', '), p.text, mods(p.mods), p.tick ? JSON.stringify(p.tick) : '']),
  );
});

section('Rare regions', ['regionRares'], () => {
  const X = C.regionRares;
  line(
    'Each region except home has a ' +
      Math.round(X.chance * 100) +
      '% chance of one of these. Its name goes before the biome ("Glowing High Moor"), and you are told on walking in.',
  );
  line();
  table(
    ['Rare', 'Text', 'Modifiers', 'When built'],
    X.list.map((x) => [x.name, x.text, mods(x.mods), x.gen ? fields(x.gen, []) : '']),
  );
});

section('Creature specials', ['specials'], () => {
  const X = C.specials;
  line(
    Math.round(X.chance * 100) +
      '% of species have one of these besides their form (never the named beast). Told when you first see or fight one.',
  );
  line();
  table(
    ['Special', 'Text', 'Numbers'],
    X.list.map((x) => [x.id, x.text, fields(x, ['id', 'text'])]),
  );
});

section('Exotic races and classes', ['exotics', 'exoticRaces', 'exoticClasses'], () => {
  const X = C.exotics;
  line(
    'The races and classes marked "(exotic)" above are offered only now and then: ' +
      Math.round(X.raceChance * 100) +
      '% of worlds offer one exotic race, and ' +
      Math.round(X.classChance * 100) +
      '% one exotic class, in place of one of the usual three. The Lostborn take their names from the lost people of the world; the Votary sets out already sworn to its god.',
  );
  line();
});

section('Town cultures', ['townCulture'], () => {
  const X = C.townCulture;
  line(
    'The living people of the town: one trade and one custom, and ' +
      Math.round(X.rareChance * 100) +
      "% of the time a rare culture as well. Their numbers act on the town's prices (town.* stats); told at the gate.",
  );
  line();
  const row = (x) => [
    x.name,
    x.text,
    mods(x.mods),
    [
      x.stock ? '+' + x.stock.n + ' of ' + x.stock.bases.join('/') : '',
      x.fuel ? '+' + x.fuel + ' fuel' : '',
      x.elder ? 'elder: ' + x.elder : '',
      x.marked ? x.marked + ' marked items' : '',
    ]
      .filter(Boolean)
      .join('; '),
  ];
  table(['Trade', 'Text', 'Modifiers', 'Other'], X.trades.map(row));
  table(['Custom', 'Text', 'Modifiers', 'Other'], X.customs.map(row));
  table(['Rare', 'Text', 'Modifiers', 'Other'], X.rares.map(row));
});

section('How towns look', ['townLooks'], () => {
  const X = C.townLooks;
  line(
    "For the view only (commission 5): a town is built of what its land's climate offers, dressed by its trade and coloured by its custom. The hand-made biomes' climates: " +
      Object.entries(X.biomeClimate)
        .map(([b, c]) => b + ' ' + c)
        .join(', ') +
      '.',
  );
  line();
  table(
    ['Climate', 'Walls', 'Roof', 'Storeys', 'Town wall'],
    Object.entries(X.climates).map(([id, c]) => [
      id,
      (c.wallMix || [c.walls]).join('/') + (c.timber ? ', timber-framed' : ''),
      c.roof + ' of ' + (c.roofMix || [c.roofTex]).join('/') + (c.snow ? ', snow' : ''),
      c.storeys.join('/'),
      c.outer,
    ]),
  );
  table(
    ['Trade', 'In the streets', 'Chimneys', 'Awnings'],
    Object.entries(X.trades).map(([id, c]) => [id, c.props.join(', '), Math.round(c.chimneys * 100) + '%', c.awning]),
  );
  table(
    ['Custom', 'Banners', 'Lamps', 'Other'],
    Object.entries(X.customs).map(([id, c]) => [
      id,
      c.banners.join(', ') || 'none',
      String(c.lanterns),
      ['flowers', 'fences', 'tower', 'shrine', 'stones'].filter((k) => c[k]).join(', '),
    ]),
  );
  table(
    ['Rare', 'Changes'],
    Object.entries(X.rares).map(([id, c]) => [id, Object.keys(c).join(', ')]),
  );
});

section('Things', ['things'], () => {
  const X = C.things;
  line(
    'Commission 7: the ordinary things in rooms, ruins, caves and levels, made from the seed when a place is seen ' +
      '(src/rules/things.js) and never stored; only what is taken is kept. Furniture stays put; the rest can be carried. ' +
      'Old things (in ruins, caves, levels and empty houses) are worth half, and ' +
      Math.round(X.secrets.chance * 100) +
      '% of those that could be are secretly valuable.',
  );
  line();
  table(
    ['Thing', 'Weight', 'Worth', 'Grades', 'Old', 'Use'],
    X.kinds.map((k) => [
      k.name,
      k.fixed ? 'furniture' : k.wt,
      k.fixed ? '' : k.value,
      k.grades ? k.grades.join(' / ') : '',
      k.fixed ? '' : k.old || X.oldWord,
      k.use
        ? Object.entries(k.use)
            .map(([a, b]) => a + ' ' + b)
            .join(', ')
        : '',
    ]),
  );
  line();
  const list = (l) => (l || []).map(([k]) => k).join(', ');
  table(
    ['Room', 'Along the walls', 'In the middle', 'Small things'],
    Object.entries(X.rooms).map(([k, r]) => [k, list(r.wall), list(r.middle), list(r.small)]),
  );
  line();
  table(
    ['Building', 'Rooms, the first by the door'],
    Object.entries(X.buildings).map(([k, r]) => [k, r.join(', ')]),
  );
  line();
  table(
    ['Place', 'Furniture', 'Things', 'Abandoned'],
    Object.entries(X.places).map(([k, r]) => [k, list(r.wall), list(r.small), r.old ? 'yes' : 'lived in']),
  );
  line();
  table(
    ['Secret', 'Hidden in', 'Appraised as', 'Worth'],
    X.secrets.list.map((x) => [x.id, x.of.join(', '), x.name, x.value]),
  );
  line();
});
section('The score', ['music'], () => {
  const X = C.music;
  line(
    'For the view only (commission 7): a tune for each kind of place, composed bar by bar from a theme rolled from the ' +
      "place's name (src/view/score.js), so a place always sounds like itself and never quite the same. A place with " +
      'no entry of its own takes the nearest along its name. Events: ' +
      Object.keys(X.events).join(', ') +
      '.',
  );
  line();
  table(
    ['Dance', 'Beats a bar', 'Tempo', 'Bass'],
    Object.entries(X.dances).map(([k, d]) => [k, d.beats + (d.sub === 3 ? ' (in threes)' : ''), d.tempo, d.bass]),
  );
  line();
  table(
    ['Place', 'Dance', 'Mode', 'Key', 'Voice', 'Also'],
    Object.entries(X.places).map(([k, p]) => [
      k,
      p.dance,
      p.mode,
      p.root,
      p.voice,
      ['inner', 'pad', 'drone', 'drums'].filter((f) => p[f]).join(', '),
    ]),
  );
  line();
});
section('The look', ['looks'], () => {
  const X = C.looks,
    sw = (e) =>
      ['zenith', 'horizon', 'sun', 'shade', 'lift', 'gain']
        .filter((k) => e[k])
        .map((k) => k + ' ' + e[k])
        .join(', ');
  line(
    'For the view only (commission 6): the palette and style a place is seen in, built in layers: the climate by day, ' +
      "this world's turn of it, a rare look, another world's style, the year, the great trouble (faintly, " +
      Math.round(X.troubleK * 100) +
      '%), a curse (' +
      Math.round(X.curseK * 100) +
      "%), the country's rare trait, the weather, dusk and night. See ART.md. Hand-made biomes' climates: " +
      Object.entries(X.biomeClimate)
        .map(([b, c]) => b + ' ' + c)
        .join(', ') +
      '.',
  );
  line();
  table(
    ['Climate', 'Mood', 'Varies by world', 'Colours'],
    Object.entries(X.climates).map(([id, c]) => [
      id,
      c.name,
      c.vary ? 'hue ' + c.vary.hue[0] + '° to +' + c.vary.hue[1] + '°, saturation ±' + Math.round(c.vary.sat * 100) + '%' : 'no',
      sw(c),
    ]),
  );
  line(
    'Rare looks: a whole world ' +
      Math.round(X.worldChance * 100) +
      '% of the time, otherwise one country ' +
      Math.round(X.countryChance * 100) +
      '% of the time (never home).',
  );
  line();
  table(
    ['Rare look', 'Pull', 'Colours'],
    X.odd.map((e) => [e.name, Math.round(e.k * 100) + '%', sw(e)]),
  );
  const st = X.realm.style;
  line(
    'Other worlds: ' +
      st.name +
      ' (' +
      st.bands +
      ' bands, sun ' +
      st.sunK +
      ', fill ' +
      st.fillK +
      ', saturation ' +
      st.sat +
      '), in one of these palettes, by the world:',
  );
  line();
  table(
    ['Palette', 'Colours', 'Outline tint'],
    X.realm.palettes.map((e) => [e.name, sw(e), e.ink]),
  );
  const layers = [
    ['Hour', 'dusk', X.dusk],
    ['Hour', 'night', X.night],
  ]
    .concat(Object.entries(X.weather).map(([k, e]) => ['Weather', k, e]))
    .concat(Object.entries(X.years).map(([k, e]) => ['Year', k, e]))
    .concat(Object.entries(X.troubles).map(([k, e]) => ['Trouble', k, e]))
    .concat(Object.entries(X.rares).map(([k, e]) => ['Rare country', k, e]));
  table(
    ['Layer', 'Of', 'Name', 'Pull', 'Changes'],
    layers.map(([a, b, e]) => [
      a,
      b,
      e.name,
      e.k === undefined ? '-' : Math.round(e.k * 100) + '%',
      Object.keys(e)
        .filter((k) => k !== 'name' && k !== 'k')
        .join(', '),
    ]),
  );
});

section('Errands', ['errands'], () => {
  const X = C.errands;
  line(
    'Work at the inn, one errand at a time, in a region next to home. ' +
      Math.round(X.liarChance * 100) +
      '% of those who ask are lying and will not pay; they always show a tell. An honest errand pays coin and, ' +
      Math.round(X.itemChance * 100) +
      '% of the time, a good item.',
  );
  line();
  table(
    ['Errand', 'Offer', 'Coin'],
    X.kinds.map((k) => [k.id, k.text, k.reward.join(' to ')]),
  );
  table(
    ['Slot', 'Options'],
    [
      ['Who asks', X.givers.join(', ')],
      ['Tells of a liar', X.tells.join('; ')],
      ['Victims', X.kinds[0].victims.join(', ')],
      ['Things to fetch', X.kinds[1].things.join(', ')],
    ],
  );
});

section('Odd weather', ['oddWeather'], () => {
  const X = C.oddWeather;
  line(
    Math.round(X.chance * 100) + "% of storms are one of these instead of the biome's own. Cold is per hour (negative warms).",
  );
  line();
  table(
    ['Weather', 'Cold', 'Text', 'Modifiers', 'Other'],
    X.list.map((w) => [
      w.name,
      w.cold,
      w.text,
      mods(w.mods),
      [w.hurt ? w.hurt + ' hit points an hour in the open' : '', w.star ? 'leaves a fallen star holding an item' : '']
        .filter(Boolean)
        .join('; '),
    ]),
  );
});

section('Generated biomes', ['biomeGen'], () => {
  const X = C.biomeGen;
  line(
    'Every world makes ' +
      X.perWorld +
      ' biomes of its own from these slots. Each region away from home is one of them ' +
      Math.round(X.regionChance * 100) +
      '% of the time, the home region ' +
      Math.round(X.homeChance * 100) +
      '%. Water, woodland and ground are drawn only from those that suit the climate. ' +
      Math.round(X.rareChance * 100) +
      '% of generated biomes are rare. The name is a word of the climate and a noun of the landform.',
  );
  line();
  table(
    ['Climate', 'Words', 'Day cold/warm', 'Night cold/warm', 'Storm', 'Other'],
    X.climates.map((c) => [
      c.id,
      c.words.join(', '),
      c.day.cold + '/' + c.day.warm + (c.day.mods.length ? ' ' + mods(c.day.mods) : ''),
      c.night.cold + '/' + c.night.warm,
      c.storm.name + ', cold ' + c.storm.cold + (c.storm.mods.length ? ', ' + mods(c.storm.mods) : ''),
      c.melt ? 'snow melts for ' + c.melt : '',
    ]),
  );
  table(
    ['Landform', 'Hills', 'Mountains', 'Nouns'],
    X.landforms.map((l) => [l.id, pct(l.hills).replace('+', ''), pct(l.mountains).replace('+', ''), l.nouns.join(', ')]),
  );
  table(
    ['Water', 'Climates', 'Springs', 'Foul', 'River', 'Minutes', 'Stamina', 'Other'],
    X.waters.map((w) => [
      w.id,
      w.climates.join(', '),
      w.springs,
      pct(w.foul).replace('+', ''),
      w.river.name,
      w.river.moveMin,
      w.river.moveSta,
      [fields(w.river, ['name', 'count', 'moveMin', 'moveSta', 'mods']), mods(w.river.mods)].filter(Boolean).join('; '),
    ]),
  );
  table(
    ['Woodland', 'Climates', 'Share', 'Minutes', 'Stamina', 'Other'],
    X.woodlands.map((w) => [
      w.forest.name,
      w.climates.join(', '),
      pct(w.forest.frac).replace('+', ''),
      w.forest.moveMin,
      w.forest.moveSta,
      [fields(w.forest, ['name', 'frac', 'moveMin', 'moveSta', 'mods', 'tree']), mods(w.forest.mods)].filter(Boolean).join('; '),
    ]),
  );
  table(
    ['Ground', 'Climates', 'Share', 'Minutes', 'Stamina', 'Other'],
    X.grounds.map((w) => [
      w.special.name,
      w.climates.join(', '),
      pct(w.special.frac).replace('+', ''),
      w.special.moveMin,
      w.special.moveSta,
      [fields(w.special, ['name', 'frac', 'moveMin', 'moveSta', 'mods']), mods(w.special.mods)].filter(Boolean).join('; '),
    ]),
  );
  table(
    ['Rare', 'Name word', 'Text'],
    X.rares.map((r) => [r.id, r.word, r.text]),
  );
});

section('Odd levels below', ['floorKinds'], () => {
  const X = C.floorKinds;
  line(
    'Each level of the locked place above the last is one of these ' +
      Math.round((X.chance - X.rareChance) * 100) +
      '% of the time, and the rare one ' +
      Math.round(X.rareChance * 100) +
      '%, instead of a guard, loot or trap level.',
  );
  line();
  table(
    ['Level', 'Text', 'Numbers', 'Modifiers'],
    [...X.list, X.rare].map((k) => [
      k.id + (k === X.rare ? ' (rare)' : ''),
      k.text,
      fields(k, ['id', 'text', 'mods']),
      mods(k.mods),
    ]),
  );
});

section("The relic's nature", ['relicNatures'], () => {
  line('What the relic does while you carry it, by the first word of its name. Told when you first pick it up.');
  line();
  table(
    ['Relic', 'Text', 'Modifiers'],
    Object.keys(C.relicNatures).map((k) => [k, C.relicNatures[k].text, mods(C.relicNatures[k].mods)]),
  );
});

section('Lairs', ['lairs'], () => {
  const X = C.lairs;
  line(
    Math.round(X.chance * 100) +
      '% of regions away from home have a lair: a creature that is the only one of its kind (always elder, tier 2 or 3, guards its ground) in a cave, on ' +
      X.hoard.coin.join(' to ') +
      ' coin and ' +
      X.hoard.items +
      ' good items. Named: ' +
      X.names.join(', ') +
      ', then a name of its biome and its form.',
  );
  line();
});

section('Far finds', ['farFinds'], () => {
  line(
    'For each region of distance from home, a search of a ruin, cave or cache has a ' +
      Math.round(C.farFinds.chance * 100) +
      '% chance of one more good item.',
  );
  line();
});

section('Town life', ['townLife'], () => {
  const X = C.townLife;
  line(
    'The size of a town sets how many services and townsfolk it has, how much is for sale, and how likely a wall is. Every town has the elder, the inn and the shop; services are added from those its culture calls for (always), then at random.',
  );
  line();
  table(
    ['Size', 'Chance weight', 'Services', 'Townsfolk', 'Extra stock', 'Walled', 'Graveyard'],
    X.sizes.map((z) => [z.name, z.w, z.services, z.folk, z.stock, pct(z.walled).replace('+', ''), z.graveyard ? 'yes' : '']),
  );
  table(
    ['Service', 'Person', 'Always in a town of', 'Text'],
    X.services.map((v) => [v.id, v.role, v.always.join(', '), v.text]),
  );
  table(
    ['Price', 'Coin'],
    Object.keys(X.prices).map((k) => [k, X.prices[k]]),
  );
  line(
    'A trainer offers ' +
      X.lessonsOffered +
      ' lessons, and a traveller learns at most ' +
      X.maxLessons +
      '. Lessons die with the traveller.',
  );
  line();
  table(
    ['Lesson', 'Price', 'Text', 'Modifiers'],
    X.lessons.map((l) => [l.name, l.price, l.text, mods(l.mods)]),
  );
  line('A blessing lasts ' + X.blessing.hours + ' hours: ' + mods(X.blessing.mods) + '. A pack mule: ' + mods(X.mule.mods) + '.');
  line();
  line(
    'Townsfolk tell rumours that mark real places (a lair, the far artifact, a sweet spring, the shrine, a rare country), teach a trait of the lost people, or warn of a creature; otherwise one of ' +
      X.flavour.length +
      ' lines of talk. Graves carry one of ' +
      X.epitaphs.length +
      ' epitaphs.',
  );
  line();
});

section('The roster', ['roster'], () => {
  const X = C.roster,
    hy = C.races.filter((r) => r.hybrid);
  line(
    'A world offers ' +
      X.offer.races.join(' to ') +
      ' races and ' +
      X.offer.classes.join(' to ') +
      ' classes, drawn with weights: usual ' +
      X.offer.weights.usual +
      ', hybrid ' +
      X.offer.weights.hybrid +
      ', exotic ' +
      X.offer.weights.exotic +
      '. The first traveller is one of them.',
  );
  line();
  line(
    'A frail class (hit die d' +
      X.frail.hd +
      ' or less) sets out with ' +
      X.frail.items.join(', ') +
      ', ' +
      X.frail.coin +
      ' more coin and its skins topped up.',
  );
  line();
  line(
    'Hybrids (' +
      hy.length +
      "), one for every pair of usual races, with half of each parent's modifiers: " +
      hy.map((r) => r.name).join(', ') +
      '.',
  );
  line();
  const extra = (e) =>
    [
      e.start ? 'starts with ' + JSON.stringify(e.start) : '',
      e.tick ? 'each hour ' + JSON.stringify(e.tick) : '',
      e.onKill ? 'on a kill ' + JSON.stringify(e.onKill) : '',
    ]
      .filter(Boolean)
      .join('; ');
  table(
    ['Race', 'Kind', 'Beyond its modifiers'],
    C.races.filter((r) => !r.hybrid && extra(r)).map((r) => [r.name, r.exotic ? 'exotic' : 'usual', extra(r)]),
  );
  table(
    ['Class', 'Fight moves', 'Beyond its modifiers'],
    C.classes
      .filter((c) => c.moves || extra(c))
      .map((c) => [c.name, (c.moves || []).map((m) => m.label + ' (' + m.hint + ')').join('; '), extra(c)]),
  );
});

section('Hamlets', ['hamlets'], () => {
  const X = C.hamlets;
  line(
    Math.round(X.chance * 100) +
      '% of regions away from home have a hamlet: a well, shelter, a bed for ' +
      X.bed +
      ' coin, wood for ' +
      X.fuel +
      ', and a rumour. Named ' +
      X.a.join('/') +
      ' + ' +
      X.b.join('/') +
      '.',
  );
  line();
  table(
    ['Goods', 'Price'],
    X.goods.map((g) => [g.base, g.price]),
  );
});

section('Tiers by distance', ['tiers'], () => {
  line(
    'An item with affixes found in a region away from home is finer: tier 1 + the distance of that region from home (+1 on the deepest level of the locked place), at most ' +
      C.tiers.max +
      ". A Fine (2) or Superb (3) item's affixes, curses included, do " +
      C.tiers.step * 100 +
      '% more per tier above the first. Its fineness shows even before it is studied, and adds 8 coin of value per tier.',
  );
  line();
});

section('Crafting', ['crafting'], () => {
  const X = C.crafting;
  line(
    'Materials are carried in the pack and weigh something; wood is your fuel. Kills leave ' +
      Object.keys(X.kills)
        .map((f) => f + 's ' + JSON.stringify(X.kills[f]))
        .join(', ') +
      ' (one more of each from a tier 3 creature); searching a ruin, cache or cave gives ' +
      JSON.stringify(X.search) +
      '; gathering wood finds herbs ' +
      Math.round(X.herbChance * 100) +
      '% of the time.',
  );
  line();
  table(
    ['Material', 'Weight', 'Value', 'Notes'],
    X.mats.map((m) => [m.name, m.wt, m.value, m.text]),
  );
  table(
    ['Recipe', 'Needs', 'Minutes', 'Makes'],
    X.recipes.map((r) => [
      r.name,
      Object.keys(r.needs)
        .map((k) => r.needs[k] + ' ' + (k === 'fuel' ? 'wood' : k))
        .join(', '),
      r.mins,
      r.text,
    ]),
  );
});

section('Trade', ['trade'], () => {
  const X = C.trade;
  line(
    'A town that makes a good sells it at ' +
      X.made +
      ' of its price and has ' +
      X.stock.join(' to ') +
      ' to sell; one that does not pays ' +
      X.wanted +
      " times. Each town's prices wander " +
      Math.round(X.wander * 100) +
      '% either way, and a town buys from you at ' +
      X.spread +
      ' of its own price. Materials from crafting sell in every town at their value.',
  );
  line();
  table(
    ['Good', 'Price', 'Weight', 'Made where'],
    X.goods.map((g) => [g.name, g.price, g.wt, JSON.stringify(g.made)]),
  );
  table(
    ['Year', 'Prices'],
    Object.keys(X.year).map((y) => [y, JSON.stringify(X.year[y])]),
  );
});

section('Plots', ['plots'], () => {
  const X = C.plots;
  line(
    "Every world has one great trouble, told by the elder of the story's town; finishing it wins the world, with its own ending. When it is not the relic, the old story is still there, told on the next talk, and carrying the relic home pays " +
      X.relicSide.coin +
      ' coin. Each other town may have a trouble of its own (' +
      X.side.join(' to ') +
      ' in a world), paying ' +
      X.reward.coin.join(' to ') +
      ' coin. A sickness and a great beast in one world: ' +
      Math.round(X.linkChance * 100) +
      "% of the time the cure is in the beast's hoard. Finishing a side trouble tells you of the next one " +
      Math.round(X.chainChance * 100) +
      '% of the time. A town you crossed in a feud sells at ' +
      X.hostile.buy +
      ' times the price; one you helped at ' +
      X.friend.buy +
      '.',
  );
  line();
  table(
    ['Plot', 'As the great trouble', 'As a side trouble', 'Steps'],
    X.kinds.map((k) => [
      k.name,
      k.main || '',
      k.side || '',
      k.steps ? k.steps.map((st) => st.text).join('; ') + (k.branches ? '; then by the side chosen' : '') : k.text,
    ]),
  );
  line();
  table(
    ['Place', 'Told'],
    Object.keys(X.sites).map((k) => [X.sites[k].name, X.sites[k].text]),
  );
});

section('More towns', ['moreTowns'], () => {
  const X = C.moreTowns;
  line(
    'Besides the town of the story, one more town for about every ' +
      X.perRegions +
      ' regions (at least ' +
      X.least +
      ', at most ' +
      X.most +
      '), never at home and never two in a region. Each is made like the first: a name, an elder, a merchant, a shop, a size and services (town life), a culture (town cultures) and its own streets.',
  );
  line();
});

section('The size of the world', ['worldSize'], () => {
  const X = C.worldSize;
  line(
    'Rolled from the seed before the land is made (a year that sets the size, such as the wide world, wins). At most ' +
      X.most +
      ' regions. Turned on its side means the across and down ranges may swap.',
  );
  line();
  table(
    ['Shape', 'Weight', 'Across', 'Down', 'On its side', 'Told'],
    X.shapes.map((e) => [e.name, e.w, e.cols.join(' to '), e.rows.join(' to '), e.swap ? 'yes' : '', e.text]),
  );
});

section('World settings', ['worldSet'], () => {
  const X = C.worldSet;
  line(
    'The choices on the new world screen (folded away: an ordinary world uses the defaults). They are plain settings passed into `newGame(seed, off, set)`, and the playtest takes them as `SET=key=value,...`.',
  );
  line();
  const label = { size: 'cols, rows' };
  table(
    ['Setting', 'Default', 'Offered'],
    Object.keys(X.menus).map((k) => [
      label[k] || k,
      k === 'size' ? 'rolled' : JSON.stringify(X.defaults[k]),
      X.menus[k].map((o) => o[1]).join('; '),
    ]),
  );
  line();
});

section('Dungeons', ['deeps'], () => {
  const X = C.deeps;
  line(
    'Places below the world, rolled when the world is made: about ' +
      X.perRegion +
      ' a region at the usual setting, and a cellar under ' +
      Math.round(X.townChance * 100) +
      '% of towns. Each goes ' +
      X.depth.join(' to ') +
      ' levels down (the world setting caps it; a dungeon the plot uses goes ' +
      X.plotDepth.join(' to ') +
      '). A level is built the first time you reach it. ' +
      Math.round(X.quirkChance * 100) +
      '% of levels above the bottom are odd levels (see Odd levels below). The bottom holds a store-room and a Heart, an elder of the theme; the deepest dungeon of a world also holds a named artifact.',
  );
  line();
  table(
    ['Theme', 'Entered from', 'Layout', 'Dark', 'Creatures', 'Tier (level 1, per level)', 'Per level', 'Traps', 'Pools', 'Told'],
    X.themes.map((t) => [
      t.name,
      t.entry.join(', '),
      t.layout,
      t.dark === false ? 'no (it glows)' : 'yes',
      t.creature.join(' / ') + ' ' + t.forms.join(', '),
      t.tier.join(', '),
      t.per,
      t.traps,
      t.pools,
      t.text,
    ]),
  );
  line();
});

section('The sky', ['sky'], () => {
  const X = C.sky;
  line(
    'Places in the sky come in about 1 world in ' +
      Math.round(1 / X.chance) +
      ' (the world setting), ' +
      X.places.join(' to ') +
      " of them, over the far country, each marked on the ground by a shadow with no cloud to cast it. Flying: aloft, every kind of ground costs the same short time, nothing on the ground can reach you, and you can fly up to a sky place from its shadow; but each tile costs stamina (times the item's flyEffort), you are " +
      X.cold +
      ' colder an hour and use ' +
      X.thirst +
      ' times the water, a storm throws you down (' +
      X.fall.join(' to ') +
      ' damage), below ' +
      X.lowStamina +
      " stamina you must land, and you must land to drink, search, gather, make a fire or sleep. A world with sky places always has a way to fly within reach: Boots of the Updraft in a town's shop, or with the deepest dungeon's prize.",
  );
  line();
  table(
    ['Flying item', 'Slot', 'Weight', 'Does'],
    X.items.map((b) => [
      b.name,
      b.slot,
      b.wt,
      b.mods.map((m) => m.stat + ' ' + (m.op === 'mul' ? 'x' : '+') + m.value).join(', '),
    ]),
  );
  line();
  table(
    ['Place', 'Levels', 'Weight', 'Creatures', 'Tier', 'Told'],
    X.kinds.map((k) => [
      k.name + (k.rare ? ' (rare)' : ''),
      k.levels,
      k.weight,
      k.creature.join(' / ') + (k.forms.length ? ' ' + k.forms.join(', ') : 'people'),
      k.tier || '',
      k.text,
    ]),
  );
  line();
});

section('The sea', ['sea'], () => {
  const X = C.sea;
  line(
    'In about ' +
      Math.round(X.chance * 100) +
      '% of worlds big enough to have country far from home (the world setting), ' +
      X.regions.join(' to ') +
      ' neighbouring far regions are open sea, with islands where the land stands high. ' +
      Math.round(X.lakeChance * 100) +
      '% of other regions with sweet water have a lake: deep in the middle, a wadeable margin. Deep water needs a boat (a coracle, carried), a way to breathe water (a diving helm, or a draught of gills for ' +
      X.breathHours +
      ' hours) or wings; walking along the bottom is twice as slow. Under water with no way to breathe you lose ' +
      X.drown +
      ' health an hour. The town nearest the sea sells ' +
      X.shop.join(', ') +
      '.',
  );
  line();
  table(
    ['Item', 'Weight', 'Price', 'Does'],
    X.items.map((b) => [
      b.name,
      b.wt,
      X.value[b.id],
      b.boat
        ? 'crosses deep water'
        : b.use
          ? 'breathe water for ' + b.use.breathe + ' hours'
          : b.mods.map((m) => m.stat).join(', '),
    ]),
  );
  line();
  table(
    ['Place', 'Where', 'Levels', 'Creatures', 'Told'],
    X.kinds.map((k) => [
      k.name,
      (k.lake ? 'a lake' : k.coast ? 'a sea shore' : 'the sea') + (k.under ? ', under the water' : ', on the water'),
      k.levels,
      k.forms.length ? k.creature.join(' / ') + ' ' + k.forms.join(', ') : k.trader ? 'people: ' + k.trader.name : '',
      k.text,
    ]),
  );
  line();
});

section('Other worlds', ['realms'], () => {
  const X = C.realms;
  line(
    'Rarely (the doors world setting) a world has a door of old stone in one of its regions, and through it lies another world: made from a seed of its own, ' +
      X.sizes.map((z) => z.join(' x ')).join(', ') +
      ' regions, its countries its own ' +
      Math.round(X.genChance * 100) +
      '% of the time and something strange in ' +
      Math.round(X.rareChance * 100) +
      '% of its regions, with one town of its own. A second door (and a third) comes ' +
      Math.round(X.moreDoors * 100) +
      '% of the time. Only the regions you or the plot touch are made. The plot always uses a door.',
  );
  line();
  line('Names: ' + X.names.join(', ') + '.');
  line();
});

section('Kin of the new places', ['kin'], () => {
  const X = C.kin;
  line(
    'Two rare races, offered beside the usual ones (each ' +
      Math.round(X.chance * 100) +
      '% of the time) only in a world that has what they were born to.',
  );
  line();
  table(
    ['Race', 'In a world with', 'Abilities', 'Does'],
    X.races.map((r) => [
      r.name,
      r.kin === 'sky' ? 'places in the sky' : 'a sea',
      Object.keys(r.adj)
        .map((k) => (r.adj[k] > 0 ? '+' : '') + r.adj[k] + ' ' + k)
        .join(', '),
      r.text,
    ]),
  );
  line();
});

section('Wayfarers', ['wayfarers'], () => {
  const X = C.wayfarers;
  line(
    'People at a small fire in the wilds, in ' +
      Math.round(X.chance * 100) +
      '% of regions away from home, put there when the region is first built. Once dealt with, each moves on.',
  );
  line();
  table(
    ['Wayfarer', 'Weight', 'Offers', 'Says'],
    X.kinds.map((k) => [k.name, k.weight, Object.keys(k.offers).join(', '), k.talk]),
  );
  line();
});

section('The script of the lost people', ['script'], () => {
  const X = C.script;
  line(
    'Signs that stand for words, cut over springs, on ruins and on standing stones (commission 11). Each world draws its own; ' +
      'a sign with parts is two others joined, by one of the recipes here.',
  );
  line();
  table(
    ['Word', 'Group', 'Made of'],
    X.words.map((w) => [
      w.word || 'their own kind of ruin',
      (X.groups.find((g) => g[0] === w.group) || [])[1],
      w.parts === 'sky'
        ? [...new Set(X.skies.map((k) => k[w.id].join(' + ')))].join(' or ')
        : w.parts === 'building'
          ? Object.values(X.buildings)
              .map((b) => b.word + ': ' + b.parts.join(' + '))
              .join('; ')
          : w.parts
            ? w.parts.map((p) => p.join(' + ')).join(' or ')
            : '',
    ]),
  );
  line('Pictures with captions, which teach them:');
  line();
  table(
    ['Picture', 'Caption'],
    X.scenes.map((q) => [q.text.replace('{beast}', 'their beast'), q.t.join(' ')]),
  );
  line('What became of them, one line for each trait:');
  line();
  table(
    ['Trait', 'Of', 'Signs', 'Read'],
    Object.keys(X.history).flatMap((ax) =>
      Object.keys(X.history[ax]).map((k) => [ax, k, X.history[ax][k].t.join(' '), X.history[ax][k].text]),
    ),
  );
});

section('Sealed doors, and what guardians fear', ['script'], () => {
  const X = C.carvings;
  line(
    'More that is written (`rules/carvings.js`). A sealed door stands in a ruin of each country, by the door of the locked place ' +
      'and on the first level of a place three deep or more. ' +
      X.doors.shown +
      ' pictures stand round it; its line names ' +
      X.doors.press +
      ' to press in order, and sometimes one to leave alone. A wrong press costs ' +
      X.doors.wrong +
      ' minutes.',
  );
  line();
  table(
    ['Picture on a door', 'Sign'],
    X.doors.ring.map(([w, t]) => [t, w]),
  );
  line('Every species fears one of these. For a guardian it is written down, and can be tried in the fight.');
  line();
  table(
    ['Fears', 'What you do', 'Costs'],
    X.weak.map((w) => [w.id, w.label, w.hint]),
  );
  line('Lines cut in other worlds, above and under the water:');
  line();
  table(
    ['Where', 'Signs', 'Read'],
    Object.keys(X.places)
      .map((k) => [k, X.places[k].t.join(' '), X.places[k].text])
      .concat(
        Object.keys(X.beyond).map((k) => [
          'another world, ' + (k === 'any' ? 'otherwise' : 'their end: ' + k),
          X.beyond[k].t.join(' '),
          X.beyond[k].text,
        ]),
      ),
  );
});

section('Where the signs and the people meet', ['ties'], () => {
  const X = C.ties;
  line(
    'Made for each world out of who lives in a town and what is cut in the country round it (`rules/ties.js`): up to ' +
      X.most.town +
      ' in the town of the story, and one in some of the others. Each is something the townspeople have and cannot read, or know and cannot use.',
  );
  line();
  table(
    ['What the town says', 'What it is'],
    [
      [X.rhyme.talk, 'an evening song that is the answer to a sealed door'],
      [X.lintel.talk, 'signs over a door; read them to the family'],
      [
        X.stone.talk,
        X.stone.signs +
          ' signs with their meaning: for a friend, ' +
          X.stone.price +
          ' coin, a thing of the old people, or while they sleep',
      ],
      [X.grave.talk, 'a grave in the country with the same mark tells where they came from'],
      [X.halves.talk, 'each knows half of where a hidden place is'],
    ],
  );
  line('Over a door:');
  line();
  table(
    ['Signs', 'Read'],
    X.lintel.kinds.map((k) => [k.t.join(' '), k.text]),
  );
  line('In the old song each picture of a door has another name:');
  line();
  table(['Picture', 'In the song'], Object.entries(X.rhyme.words));
});

section('The people of the towns', ['residents'], () => {
  const X = C.residents,
    kinds = X.trades.concat(X.elders).map((t) => [t.name, t.w || '', t.where, t.signs.join(', '), t.likes.join(', ')]);
  line(
    'Everyone who lives in a town has a name, a household, a trade and a day of their own (commission 11): `rules/residents.js`. ' +
      'Some know a few signs of the lost people, by their work.',
  );
  line();
  table(['Trade', 'How often', 'Works', 'Signs', 'Likes'], kinds);
  table(
    ['Keeper of a door', 'Open', 'Signs', 'Likes'],
    Object.keys(X.keepers).map((k) => [
      X.keepers[k].name,
      X.hours[k][1] - X.hours[k][0] >= 24 ? 'always' : X.hours[k].join(' to '),
      X.keepers[k].signs.join(', '),
      X.keepers[k].likes.join(', '),
    ]),
  );
  table(
    ['Trust', 'From'],
    X.trust.map((t) => ['They ' + t.text, t.at]),
  );
  line('What they say, by what is going on:');
  line();
  table(
    ['When', 'Lines'],
    Object.keys(X.say).map((k) => [k, X.say[k].length]),
  );
});

section('Towns of two peoples', ['mixing'], () => {
  const X = C.mixing,
    of = (id) => C.folk.cultures.find((c) => c.id === id).ours,
    all = Object.values(X.shares).reduce((a, b) => a + b, 0);
  line(
    'About one town in eight is of two peoples, both of whom live elsewhere in the same world. A town of a hybrid race is a marriage; of the others ' +
      Math.round(X.chance * 100) +
      '%' +
      ' are one of the rest (' +
      Object.entries(X.shares)
        .map(([k, n]) => k + ' ' + Math.round((n / all) * 100) + '%')
        .join(', ') +
      '). {one} are those whose town it is, {two} the others.',
  );
  line();
  table(['How they met', 'What you see', 'What is said of it', 'How it came about'], Object.values(X.ways).map((w) => [w.name, w.seen, w.says.concat(w.other || []).join(' '), w.elder])); // prettier-ignore
  line();
  line('What a marriage has made that neither of the two had:');
  line();
  table(
    ['Of', 'In the square'],
    Object.entries(X.things).map(([k, v]) => [k.split('+').map(of).join(' and '), v]),
  );
});

section('The peoples of the towns', ['folk'], () => {
  const F = C.folk,
    of = (id) => F.cultures.find((c) => c.id === id).ours;
  line(
    'Each world has ' +
      F.perWorldNow.join(' to ') +
      ' of these cultures (or one more, where a land would be empty), and gives each of its races one. A world made before commission 15 keeps the ' +
      F.perWorld.join(' or ') +
      ' it had, of the first three. ' +
      'The names here are ours; the game never says them. A hybrid race whose parents are of two peoples has the shapes and habits of one and the surfaces and clothes of the other (in a world made before commission 15, only of ' +
      F.mixes.map((m) => m.map(of).join(' and ')).join(', or of ') +
      ').',
  );
  line();
  table(
    ['Culture', 'At home in', 'Can manage in', 'Never in', 'What you see', 'Their one obsession'],
    F.cultures.map((c) => [c.ours, c.home.join(', '), c.stretch.join(', '), c.no.join(', ') || 'nowhere', c.seen, c.does]),
  );
  table(
    ['Culture', 'What they do together', 'When', 'Join in'],
    F.cultures.map((c) => [
      c.ours,
      c.habit.word,
      c.habit.hours.map(([a, b]) => a + ' to ' + b).join(', '),
      c.habit.join.label + ': ' + c.habit.join.note,
    ]),
  );
  line('About one world in ' + Math.round(1 / F.odd) + ' has one town where no such town ought to be:');
  line();
  table(
    ['Culture', 'Land', 'What you find'],
    F.cultures.flatMap((c) => Object.keys(c.odd).map((l) => [c.ours, l, c.odd[l].seen])),
  );
  const P = C.townPlans;
  line(
    'In worlds made since commission 15 a town is laid out by the people who gave it its shapes, a hamlet with ' +
      P.houses.hamlet +
      ' buildings and a city with ' +
      P.houses.city +
      ':',
  );
  line();
  table(
    ['Culture', 'A cross of streets', 'One long street', 'A ring', 'Crooked lanes'],
    F.cultures.map((c) => {
      const l = P.leans[c.id],
        all = Object.values(l).reduce((a, b) => a + b, 0);
      return [c.ours, ...['cross', 'street', 'ring', 'lanes'].map((k) => (l[k] ? Math.round((l[k] / all) * 100) + '%' : ''))];
    }),
  );
  table(
    ['Palette', 'Its rule'],
    F.palettes.map((p) => [p.name + (p.kinds ? ' (' + p.kinds.map((k) => k.id).join(', ') + ')' : ''), p.rule]),
  );
  line(
    'Days of the count: numbers 1 to ' +
      F.days.numbers +
      ', and ' +
      F.days.names.map((n) => n[0] + ' (' + n[1] + ')').join(', ') +
      '.',
  );
  line();
});
section('What has befallen a people', ['conditions'], () => {
  const X = C.conditions,
    all = X.list.reduce((a, c) => a + c.w, 0);
  line(
    'In worlds made since commission 16, something has happened to the people of about one town in ' +
      Math.round(1 / X.chance) +
      ' (switch `conditions`). It works on every people and every marriage of two, shows in their houses and their square, and leaves them something they cannot settle alone. ' +
      'There are two ways out, worth the same: ' +
      X.gain.xp +
      ' xp, a better name in that town (+' +
      X.gain.name +
      ') and one of these: ' +
      X.gain.gifts.join(', ') +
      '. What was settled is there to be seen from the next day or the day after.',
  );
  line();
  table(
    ['Condition', 'Of these', 'What you see', 'What is told elsewhere'],
    X.list.map((c) => [c.name, Math.round((c.w / all) * 100) + '%', c.seen, c.rumour]),
  );
  table(
    ['Condition', 'Way out', 'What it takes', 'Afterwards'],
    X.list.flatMap((c) => c.deed.ways.map((w) => [c.name, w.label, w.note, w.seen])),
  );
  table(
    ['Condition'].concat(C.folk.cultures.map((c) => c.ours)),
    X.list.map((c) => [c.name].concat(C.folk.cultures.map((q) => c.by[q.id]))),
  );
});
section('The ground of a town', ['townPlans', 'crowds'], () => {
  const X = C.townPlans,
    G = X.ground,
    Y = C.crowds.yard,
    sizes = Object.keys(G.half),
    lands = Object.keys(G.common);
  return [
    'How a people lays out its towns is told above. Since commission 16 a hamlet is small and a city large (switch `ground`, new worlds): the wall goes round the houses, and what is left of the land the town stands on is common.',
    '',
    table(
      ['Size', 'Tiles across, at least', 'Houses', 'At a feast', 'At the inn, at most', 'Strangers on a market day', 'Stalls'],
      sizes.map((z) => [z, 2 * G.half[z], G.houses[z], C.customs.sizes[z], C.crowds.inn.sizes[z], ...C.crowds.market.sizes[z]]),
    ),
    '',
    table(
      ['Land', 'On the common', 'Grazing there'],
      lands.map((l) => [l, Object.keys(G.common[l]).join(', '), Y.herds[l][1] + ' ' + Y.herds[l][0]]),
    ),
    '',
    table(
      ['People', 'Animals about the house'],
      C.folk.cultures.map((c) => [
        c.ours,
        Object.entries(Y.keeps[c.id] || Y.keeps.other)
          .map(([k, n]) => k + ' ' + n)
          .join(', '),
      ]),
    ),
  ];
});
section('How they live', ['customs'], () => {
  const X = C.customs,
    of = C.folk.cultures.map((c) => [c, X.of[c.id]]);
  return [
    'Every people has its own table, its own music and way of dancing, two feasts a year (turn about, one every ' +
      X.every +
      ' days, in every town on days of its own) and its own way with its dead (switch `customs`). Where two peoples live as one, the feasts, the tune and the graves come from the one whose habits they are, ' +
      'the food and the instrument from the other. A feast is heard of on the road up to ' +
      X.soon +
      ' days before. All feasts are worth the same.',
    '',
    table(
      ['People', 'On the table', 'They play', 'They dance'],
      of.map(([c, q]) => [c.ours, q.food.map((f) => f.name).join(', '), q.played, q.dance]),
    ),
    '',
    table(
      ['People', 'Feast', 'What one may try', 'The procession'],
      of.flatMap(([c, q]) => q.feasts.map((f) => [c.ours, f.name, f.contest.label, f.walk.label])),
    ),
    '',
    'On a feast day: the contest from ' +
      X.hours.contest.join(' to ') +
      ', the long table from ' +
      X.hours.table.join(' to ') +
      ', the procession from ' +
      X.hours.walk.join(' to ') +
      ', dancing from ' +
      X.hours.dance.join(' to ') +
      '.',
    '',
    table(
      ['People', 'Their dead'],
      of.map(([c, q]) => [c.ours, q.dead.line]),
    ),
  ];
});
section('What towns hide (this gives them away)', ['hidden'], () => {
  const X = C.hidden;
  line(
    'In worlds made since commission 16, about one town in twenty hides something (switch `hidden`; a town that has another story hides nothing). It shows in small wrong things, all true, at most two in a day; ' +
      X.need +
      ' of them, and one may say what one thinks: three guesses, one a day. Found out, it is settled in one of two ways, worth the same as the ways out of what has befallen a people. ' +
      'The journal keeps what one has noticed. **If you would rather find them, read no further in this section.**',
  );
  line();
  table(
    ['What they hide', 'Never of', 'Clues', 'Ways'],
    X.list.map((c) => [
      c.name,
      (c.never || []).map((id) => C.folk.cultures.find((q) => q.id === id).ours).join(', '),
      c.clues.length,
      c.ways.map((w) => w.label).join('; '),
    ]),
  );
});
section('What a room gets by its use', ['roomsByUse', 'cosy'], () => {
  const X = C.roomsByUse,
    share = (n) => Math.round(n * 100) + '%',
    where = { side: 'beside it', front: 'before it', on: 'on it', hearth: 'on the floor before it' };
  line('Rooms are furnished for what they are for, and what belongs together stands together.');
  line();
  table(
    ['A dwelling that is', 'Its rooms, the first by the door'],
    Object.values(X.plans).map((l, i) => [['poor', 'neither poor nor rich', 'rich'][i], l.join(', ')]),
  );
  table(
    ['Other buildings', 'Their rooms'],
    Object.entries(X.buildings).map(([k, l]) => [k, l.join(', ')]),
  );
  table(
    ['With', 'Goes'],
    Object.entries(X.groups).map(([k, l]) => [k, l.map(([id, n, w]) => id + ' ' + where[w] + ' (' + share(n) + ')').join(', ')]),
  );
  table(['Small thing', 'Belongs by, in order of liking'], Object.entries(X.near).map(([k, l]) => [k, l.join(', ')])); // prettier-ignore
  line('On the floor, never on a table: ' + X.floor.join(', ') + '.');
  line();
  table(['God of', 'What stands on the altar'], Object.entries(X.icons));
  line('An empty house has lost ' + share(X.abandoned.gone) + ' of its furniture, and gained: ' + X.abandoned.wall.concat(X.abandoned.small).map(([k]) => k).join(', ') + '.'); // prettier-ignore
  line();
  line('Where a floor is left empty a group is set there: one for every ' + C.cosy.each + ' tiles, ' + C.cosy.most + ' at most. How often it is a table with seats, and not a rug with seats round it:'); // prettier-ignore
  line();
  table(
    ['Room', 'A table'],
    Object.entries(C.cosy.table).map(([k, n]) => [k, share(n)]),
  );
});
section('What else the lost people wrote', ['carvings'], () => {
  const X = C.carvings;
  table(
    ['A guardian may fear', 'It costs', 'As it is written'],
    X.weak.map((w) => [w.label, w.hint, w.says]),
  );
  line('A sealed door has ' + X.doors.shown + ' pictures round it, and opens to the ' + X.doors.press + ' its line names:');
  line();
  table(['Sign', 'The picture'], X.doors.ring);
  table(
    ['Cut in another world', 'What it says'],
    Object.entries(X.beyond).map(([k, l]) => [k, l.text]),
  );
  table(
    ['Cut where you come into', 'What it says'],
    Object.entries(X.places).map(([k, l]) => [k, l.text]),
  );
  line('A town that keeps the old lore teaches signs, the most useful first: ' + X.lore.order.join(', ') + '.');
  line();
});
section('The last page', ['book'], () => {
  const X = C.book,
    all = (v) => (typeof v === 'string' ? [v] : Object.values(v).flatMap(all));
  line('When a world is over, or whenever you ask for the page so far, it is told from these, and only from what is true of it.');
  line();
  table(
    ['Of', 'What may be said'],
    Object.entries(X).map(([k, v]) => [k, all(v).join(' / ')]),
  );
});
section('Themes: Super Feline Mode', ['themes'], () => {
  for (const t of C.themes) {
    const T = (x) => R.themed(x, t.id);
    line(
      '**' +
        t.name +
        '** (`' +
        t.id +
        '`): the same rules, every word in its own. Rolled by itself in about 1 world in ' +
        Math.round(1 / t.rare) +
        ' (switch `' +
        t.id +
        'roll`). ' +
        Object.keys(t.exact).length +
        ' whole texts, ' +
        Object.keys(t.phrases).length +
        ' phrases and ' +
        Object.keys(t.words).length +
        ' words are renamed; names built from content get a name in its style (' +
        t.nameStyles.join(', ') +
        '); a text with nothing renamed gets a flourish (' +
        t.flourishes.join(' ') +
        ').',
    );
    line();
    table(
      ['Race', 'As a cat'],
      C.races.filter((r) => !/-/.test(r.id)).map((r) => [r.name, T(r.name)]),
    );
    table(
      ['Class', 'As a cat'],
      C.classes.map((c) => [c.name, T(c.name)]),
    );
    table(
      ['Creature', 'As a cat sees it'],
      C.creature.forms.map((f) => [f.name, T(f.name)]),
    );
    table(
      ['Trouble', 'As a cat'],
      C.plots.kinds.map((k) => [k.name, T(k.name)]),
    );
    table(
      ['Item', 'As a cat'],
      C.bases.map((b) => [b.name, T(b.name)]),
    );
    table(['Whole text', 'Becomes'], Object.entries(t.exact));
    table(['Phrase', 'Becomes'], Object.entries(t.phrases));
    table(['Word', 'Becomes'], Object.entries(t.words));
    if (t.cased) table(['Word (with its capital)', 'Becomes'], Object.entries(t.cased));
    if (t.lines)
      table(
        ['Line (pattern)', "In the cat's own words"],
        t.lines.map(([re, l]) => ['`' + re + '`', l]),
      );
    if (t.quips)
      table(
        ['When', 'The cat thinks (one of)'],
        Object.entries(t.quips).map(([ev, l]) => [ev, l.join(' / ')]),
      );
  }
});

/* ---------------- writing it out ---------------- */

/* What one can go into and climb (commission 17): each building with its floors, and who is in it */
const climbs = (list) => {
  for (const [id, H] of list) {
    line('**' + H.name + '** (`' + id + '`' + (H.of ? ', ' + H.of : '') + (H.near ? ', by the ' + H.near : '') + '). ' + H.says);
    line();
    for (const f of H.floors)
      line('- ' + (f.y > 0 ? '+' : '') + f.y + ' m: ' + f.name + (f.sky ? ', under the open sky' : f.glass ? ', under glass' : f.under ? ', out of doors' : '') + (f.says && f.says !== H.says ? '. ' + f.says : ''));
    for (const t of H.tasks || [])
      line('- ' + t.n + ' at most, ' + t.hours.map((h) => h.join(' to ')).join(' and ') + ': ' + t.word);
    line();
  }
};
section('Great buildings', ['halls'], () => {
  line('One to a people, in its towns but not its hamlets, north of the square. Each can be climbed to the top.');
  line();
  climbs(Object.entries(C.halls));
});
section('Other kinds of building', ['works'], () => {
  line('What a people builds because it is that people. A village has one or two of its four, a town two or three, a city four and more, a hamlet perhaps one; a town of two peoples has some of either\'s.');
  line();
  climbs(Object.entries(C.works));
});
section('What the peoples leave on their land', ['marks'], () => {
  line(
    'In worlds made since commission 17: up to ' + C.marks.perRegion + ' marks in a region, of the people whose land it is (a third of them of the other people, where two live together), an old house of theirs in ' +
      Math.round(C.marks.ruins * 100) + '% of regions, and for each people of the world a ' + Math.round(C.marks.wonder * 100) + '% chance of its one wonder, far from any town.',
  );
  line();
  table(
    ['People', 'What', 'Where', 'What it says'],
    Object.entries(C.marks.peoples).flatMap(([of, P]) =>
      [...P.marks.map((m) => [of, m.name, m.by === 'road' ? 'by a road' : 'out in the fields', m.says]), [of, '**' + P.ruin.name + '**', 'old, and grown over', P.ruin.says], [of, '**' + P.wonder.name + '**', 'the wonder', P.wonder.says]],
    ),
  );
});
section('What each people has under its towns', ['folkDeeps'], () => {
  line('One level each, lit, by a stair in the street, and nobody there who means harm. How likely, by the size of the town: ' + Object.entries(C.folkDeeps.chance).map(([k, v]) => k + ' ' + Math.round(v * 100) + '%').join(', ') + '.');
  line();
  table(
    ['People', 'What', 'Called', 'What it says'],
    C.folkDeeps.themes.map((t) => [t.of, t.name, t.names.join(', '), t.text]),
  );
});
section('The Grand Tour', ['tour'], () => {
  line(C.tour.text + ' The towns on its road:');
  line();
  line('- a city for each of the ' + C.folk.cultures.length + ' peoples, in a land they like, with their great building; and somewhere the one wonder of each');
  for (const k of Object.keys(C.mixing.ways)) line('- a town of two peoples who came together so: ' + k);
  for (const c of C.conditions.list) line('- a town of this condition: ' + c.id);
  line('- one town where it ought not to be');
  line();
});
section('Kinds of town, and places to sit', ['townCorners'], () => {
  const X = C.townCorners;
  line('About ' + Math.round(X.chance * 100) + ' in 100 towns are of a kind. One can sit down in ' + Object.entries(X.seats).map(([k, n]) => n + ' places in a ' + k).join(', ') + '.');
  line();
  for (const k of X.kinds) {
    const who = Object.keys(X.leans).filter((f) => X.leans[f][k.id]);
    line('- **' + k.id + '** (from a ' + k.from + (k.no.length ? '; not where it is ' + k.no.join(', ') : '') + '; built by the ' + who.join(', ') + '): ' + k.come + ' *' + k.seen + '*');
  }
  line();
  for (const k in X.sit) line('- What one sees from a bench, ' + (k === 'any' ? 'wherever it stands' : k === 'night' ? 'at night' : 'before: ' + k) + ': ' + X.sit[k].join(' / '));
  line();
  for (const k in X.read) line('- On the walls of the ' + k + ': ' + X.read[k].join(' / '));
  line();
});
section('The sketchbook, a picture to keep, and Quiet', ['sketchbook', 'picture', 'quiet'], () => {
  line('A page is drawn by coming near: a great building or one of the other kinds (one for each people), an inn, somebody, a mark or a wonder of the land, what is under a town. What is said: ' + C.sketchbook.drawn.join(' / '));
  line();
  line('A picture: ' + [C.picture.asSeen, C.picture.inked].join(', ') + '. A wanderer may choose the hour, and: ' + Object.values(C.picture.sky).join(', ') + ', or what falls in that land.');
  line();
  line(C.quiet.note + ' ' + [C.quiet.card, C.quiet.tools, C.quiet.acts].join('; ') + '.');
  line();
});
section('Wandering', ['wander'], () => {
  for (const c of Object.values(C.wander.choice)) line('- **' + c.name + '**: ' + c.text);
  line();
});

function render() {
  out.length = 0;
  covered.clear();
  line('# The Almanac');
  line();
  line('Every menu Far Beacon rolls from, and every option on it. Generated by `node tools/almanac.js` from `src/content/`;');
  line('do not edit by hand. `node tools/check.js` fails when it is out of date.');
  line();
  line('Contents: ' + sections.map((s) => s.title).join(', ') + '.');
  line();
  for (const s of sections) {
    use(...s.keys);
    line('## ' + s.title);
    line();
    s.fn();
  }
  const left = Object.keys(C).filter((k) => !covered.has(k));
  if (left.length) {
    line('## Not yet catalogued');
    line();
    line('These content menus have no section in tools/almanac.js yet: ' + left.join(', ') + '.');
    line();
  }
  return out.join('\n').replace(/\n+$/, '\n');
}

const file = path.join(ROOT, 'ALMANAC.md');
const text = render();
if (process.argv.includes('--check')) {
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (old !== text) {
    console.log('ALMANAC.md is out of date: run node tools/almanac.js');
    process.exit(1);
  }
  console.log('almanac ok: ' + sections.length + ' sections');
} else {
  fs.writeFileSync(file, text);
  console.log('wrote ALMANAC.md: ' + sections.length + ' sections, ' + text.split('\n').length + ' lines');
}
