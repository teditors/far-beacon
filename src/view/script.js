/* The script of the lost people on screen (commission 11): the signs drawn as line art from the shapes the rules make
   (rules/glyphs.js), the pictures cut beside them, the stones that stand on the land, and the Notebook.

   A sign in any text is one private character (R.signChar); signed(text) turns such a text into nodes, with each sign as
   a small drawing. ctx.js's el() asks it for every text, so the log, the buttons and the windows need not know. */
import * as THREE from 'three';
import { plainLit } from './cel.js';
import { P as PL, R, V, el, setSigner } from './ctx.js';
import { feline } from './themeflag.js';
import { openSketches } from './sketchbook.js';
import { P, kit, kitMat } from './kit.js';
import { surface } from './paint.js';
import { Q } from './quality.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs, kids) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  (kids || []).forEach((c) => c && e.appendChild(c));
  return e;
};
/* ---------- a sign ---------- */
function signSvg(id, cls) {
  const g = R.signShape(V.S, id, feline());
  return svg('svg', { viewBox: '-6 -6 112 112', class: 'sign ' + (cls || ''), role: 'img', 'aria-label': signName(id) }, [
    svg('path', {
      d: g.line,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': g.w,
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round',
    }),
    g.fill && svg('path', { d: g.fill, fill: 'currentColor' }),
  ]);
}
const signName = (id) => {
  const b = R.notebook(V.S);
  return b.k[id] ? R.wordOf(V.S, id) : b.g[id] ? R.wordOf(V.S, b.g[id]) + ', a guess' : 'a sign you cannot read';
};
const HAS = /[\ue000-\ue0ff]/;
function signed(text) {
  if (!V.S || !HAS.test(text)) return null;
  const out = [];
  let run = '';
  for (const ch of text) {
    const id = HAS.test(ch) ? R.signOfChar(ch) : null;
    if (!id) run += ch;
    else {
      if (run) out.push(document.createTextNode(run));
      run = '';
      out.push(signSvg(id, 'inline'));
    }
  }
  if (run) out.push(document.createTextNode(run));
  return out;
}
setSigner(signed);
/* A line of signs as the traveller reads it: each a drawing with the word under it, known, guessed (marked by a
   question mark and a dotted line, not by colour alone) or bare. on(id): tapped. mark: the sign to ring. */
function lineEl(t, on, mark, size) {
  return el(
    'div',
    { cls: 'signs' + (size ? ' ' + size : '') },
    R.readLine(V.S, t).map((x) =>
      el(
        on ? 'button' : 'span',
        Object.assign(
          { cls: 'glyph ' + x.state + (x.id === mark ? ' ring' : '') },
          on ? { type: 'button', on: () => on(x.id) } : {},
        ),
        [signSvg(x.id), x.state !== 'raw' && el('i', { text: x.text })],
      ),
    ),
  );
}

/* ---------- pictures ---------- */
// small carved figures, each in a 100 x 100 box, as one path of lines
const FIG = {
  sun: 'M50 30a20 20 0 1 0 .1 0M50 8v12M50 80v12M8 50h12M80 50h12M20 20l9 9M71 71l9 9M80 20l-9 9M29 71l-9 9',
  moon: 'M62 14a38 38 0 1 0 0 72a30 30 0 0 1 0-72',
  tree: 'M50 96V52M50 74l-14-12M50 66l13-12M50 54c-30 0-36-20-22-30c4-22 40-22 44 0c14 10 8 30-22 30',
  hill: 'M2 92C24 86 34 30 52 30s26 56 46 62M40 58l8-8l7 9l8-7',
  house: 'M14 94V46L50 14L86 46V94zM40 94V66h20v28',
  flame: 'M50 94c-26 0-30-26-14-42c2 10 8 10 9 4c-3-18 4-34 14-44c0 18 22 34 20 56c-1 16-14 26-29 26',
  person: 'M50 8a11 11 0 1 0 .1 0M50 30v34M50 64L36 96M50 64l14 32M28 58l22-20l22 20',
  child: 'M50 38a10 10 0 1 0 .1 0M50 58v20M50 78l-9 18M50 78l9 18M34 74l16-12l16 12',
  fright: 'M50 8a11 11 0 1 0 .1 0M50 30v34M50 64L32 92M50 64l20 28M24 14l26 28l26-28',
  spear: 'M50 8a11 11 0 1 0 .1 0M50 30v34M50 64L38 96M50 64l12 32M30 60l20-20l26 8M76 2v94M70 14l6-12l6 12',
  staff: 'M46 8a11 11 0 1 0 .1 0M46 30l-3 34M43 64L26 94M43 64l20 30M24 52l22-14l22 16M70 26v70',
  lying: 'M8 74a9 9 0 1 0 .1 0M18 83h40M58 83h34M30 83l12-9l10 9',
  shut: 'M24 96V22a26 20 0 0 1 52 0V96zM50 6V96M16 56h68M16 64h68',
  open: 'M24 96V22a26 20 0 0 1 52 0V96zM24 22l-16 10V98l16-2M40 60h22M44 46l14-6M44 74l14 6',
  slab: 'M10 60L26 44H78L92 60zM10 60v10H92V60',
  pot: 'M34 30h32M38 30c-24 14-20 60 0 60h24c20 0 24-46 0-60M44 20h12',
  pool: 'M8 60c8-14 76-14 84 0c-8 16-76 16-84 0M24 58c8-6 12 6 20 0s12 6 20 0',
  sheaf:
    'M50 96V20M50 96C40 70 30 50 26 26M50 96c10-26 20-46 24-70M38 66h24M50 20l-6-12M50 20l6-12M26 26l-8-8M26 26l2-12M74 26l8-8M74 26l-2-12',
  rot: 'M50 96C48 60 40 40 20 44M50 96C52 60 62 40 82 46M50 96V44c0-14 10-16 14-6M20 44l-4 14M82 46l4 14M64 38l4 12',
  road: 'M4 96L44 20M96 96L56 20M50 90V76M50 64V54M50 44v-8',
  block: 'M14 94V58H86V94zM22 58V48H78V58',
  jar: 'M38 16h24M42 16v10C20 36 20 90 42 92h16c22-2 22-56 0-66V16',
  heron:
    'M30 30L4 34L30 22c8-10 20-2 18 8c-2 12 0 14 4 18c18 0 34 8 40 20c-20 6-38 4-46-8c-6-10-4-18-6-28M58 74l-2 22M66 74v22M56 96h16',
  bear: 'M10 52c4-14 14-14 18-18l4-8l8 6c16-6 40-4 48 12c6 12 4 34 4 50H78l-2-20c-10 4-20 4-28 0l-2 20H32l-2-26c-12 0-20-6-20-16',
  ibex: 'M16 46l12-10c2-22 18-32 34-26c-14 0-24 10-24 26h8c12 6 30 4 42 8l4 10l-6 42M36 54l6 14v28M50 66v30M78 62v34M16 46l6 8h14',
  owl: 'M26 14l10 8h28l10-8c8 30 8 66-24 80c-32-14-32-50-24-80M38 34a7 7 0 1 0 .1 0M62 34a7 7 0 1 0 .1 0M46 50l4 8l4-8M36 72l8 6l6-6l6 6l8-6M42 92v6M58 92v6',
  ox: 'M12 24c0 14 6 18 14 18M44 22c0 14-6 20-18 20M18 42c-4 14 2 22 10 22s12-8 12-18c16 0 38-4 48 4c6 6 4 30 4 46M34 64v32M46 70v26M76 70v26',
};
// each scene: the figures in it, [figure, x, y, size] in a 200 x 110 frame; 'beast' is the people's own
const PICS = {
  cairn: [
    ['slab', 70, 8, 60],
    ['pot', 78, 58, 44],
  ],
  grave: [
    ['slab', 60, 4, 80],
    ['lying', 62, 24, 76],
  ],
  well: [
    ['tree', 60, 0, 80],
    ['pool', 62, 58, 76],
  ],
  noon: [
    ['sun', 78, 0, 46],
    ['hill', 52, 24, 96],
  ],
  home: [
    ['person', 20, 14, 86],
    ['child', 70, 22, 78],
    ['house', 112, 10, 86],
  ],
  hunt: [
    ['fright', 26, 14, 86],
    ['beast', 100, 24, 78],
  ],
  shut: [['shut', 60, 8, 92]],
  ajar: [['open', 60, 8, 92]],
  night: [
    ['moon', 84, 0, 38],
    ['tree', 64, 34, 74],
  ],
  hearth: [
    ['house', 44, 0, 108],
    ['flame', 82, 62, 36],
  ],
  burn: [
    ['fright', 30, 14, 86],
    ['flame', 104, 14, 84],
  ],
  field: [
    ['child', 40, 14, 88],
    ['sheaf', 104, 14, 88],
  ],
  den: [
    ['hill', 30, -22, 140],
    ['beast', 76, 62, 44],
  ],
  way: [
    ['road', 20, 26, 84],
    ['house', 100, 8, 70],
  ],
  pass: [
    ['hill', 20, 8, 100],
    ['road', 62, 4, 60],
  ],
  sun: [
    ['sun', 26, 16, 76],
    ['moon', 106, 16, 76],
  ],
  taint: [
    ['pool', 14, 40, 84],
    ['beast', 108, 26, 78, 1],
  ],
  taintgrain: [['rot', 60, 8, 92]],
  guest: [
    ['person', 26, 10, 90],
    ['pot', 82, 48, 38],
    ['child', 116, 14, 86],
  ],
  walker: [
    ['staff', 24, 12, 88],
    ['road', 96, 14, 88],
  ],
  warden: [
    ['spear', 28, 10, 90],
    ['shut', 100, 6, 94],
  ],
  altar: [
    ['block', 56, 24, 88],
    ['flame', 74, 8, 52],
  ],
};
function pictureSvg(scene) {
  const beast = V.S.civ.affinity;
  return svg(
    'svg',
    { viewBox: '0 0 200 116', preserveAspectRatio: 'xMinYMid meet', class: 'carved', 'aria-hidden': 'true' },
    (PICS[scene] || []).map(([f, x, y, z, over]) => {
      const flip = over
        ? 'translate(' + x + ' ' + (y + z) + ') scale(' + z / 100 + ' ' + -z / 100 + ')'
        : 'translate(' + x + ' ' + y + ') scale(' + z / 100 + ')';
      return svg('path', {
        d: FIG[f === 'beast' ? (FIG[beast] ? beast : 'ox') : f],
        transform: flip,
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': (3.4 * 100) / z,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
    }),
  );
}
const jarsSvg = (n) =>
  svg(
    'svg',
    { viewBox: '0 0 ' + n * 44 + ' 60', class: 'carved low', 'aria-hidden': 'true' },
    Array.from({ length: n }, (_, i) =>
      svg('path', {
        d: FIG.jar,
        transform: 'translate(' + (i * 44 - 4) + ' 2) scale(.54)',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 6,
      }),
    ),
  );

/* ---------- windows ---------- */
let show = null; // ui.js's openModal, given when it starts
const btn = (label, fn, cls) => el('button', { type: 'button', cls: cls || 'small', on: fn, text: label });
const toks = (l) => (Array.isArray(l.t) ? l.t : l.t.split(' '));
// One line cut in stone: its picture if it has one, the signs, and what it says if it can be read.
function carving(note, l, on) {
  const mean = R.canRead(V.S, toks(l)) ? R.meaning(V.S, note, l) : null;
  return el('div', { cls: 'cut' }, [
    l.scene && pictureSvg(l.scene),
    l.jars && jarsSvg(l.jars),
    lineEl(toks(l), on),
    mean && el('p', { cls: 'read', text: '“' + mean + '”' }),
  ]);
}
// Everything cut into the place underfoot.
function openCarvings(id) {
  const n = R.notebook(V.S).n[id];
  if (!n) return;
  const raw = [...new Set(n.l.flatMap(toks))].filter((w) => !R.notebook(V.S).k[w]).length;
  const seal = n.d !== 'inner' && R.sealHere(V.S);
  show(
    {
      ruin: 'Cut in the walls',
      wall: 'Cut in the wall',
      seal: 'A sealed door',
      gate: 'Signs on the door',
      inner: 'The room behind the door',
      lintel: 'Over the door',
      two: 'In two tongues',
    }[n.d] || 'Cut in the stone',
    [
      el(
        'div',
        { cls: 'slab' },
        n.l.map((l) => carving(n, l, (w) => openSign(w, () => openCarvings(id)))),
      ),
      n.d === 'inner' && behind && el('p', { text: behind }),
      seal && sealEl(seal, id),
      el('p', {
        cls: 'note',
        text: raw
          ? 'Tap a sign to see where you have met it, and to note a guess. All this is in your Notebook now.'
          : 'You can read every sign of it.',
      }),
      btn('Notebook', () => openNotebook()),
    ],
  );
}
/* The door itself: the pictures round it, three to press in the order its line gives. */
let pressed = [];
const figSvg = (f) =>
  svg('svg', { viewBox: '-4 -4 108 108', class: 'fig', 'aria-hidden': 'true' }, [
    svg('path', {
      d: FIG[f],
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 4.4,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
  ]);
const FIG_OF = { fire: 'flame', stone: 'slab', gift: 'pot', water: 'pool', grain: 'sheaf' };
function sealEl(d, id) {
  const X = R.C.carvings.doors;
  if (R.sealOpen(V.S, d.id))
    return el('p', {
      text: d.kind === 'room' ? 'The door stands open. The room behind it is bare now.' : 'The door stands open.',
    });
  if (pressed.of !== d.id) (pressed = []), (pressed.of = d.id);
  const beast = FIG[V.S.civ.affinity] ? V.S.civ.affinity : 'ox',
    song = R.songOf(V.S, d.id),
    again = () => box.replaceWith(sealEl(d, id));
  const box = el('div', { cls: 'seal' }, [
    el('p', {
      text:
        wrong === d.id
          ? 'The stones sink, grind, and slowly come back. That is not what it asks.'
          : 'A door of stone with no handle. Eight pictures stand round it, each on a stone that gives a little under your hand. The last line above is cut over it.',
    }),
    song && el('p', { cls: 'note', text: song.who + ' sang: “' + song.text + '”' }),
    el(
      'div',
      { cls: 'ring' },
      d.ring.map((w) => {
        const n = pressed.indexOf(w),
          [, words] = X.ring.find((q) => q[0] === w);
        return el(
          'button',
          {
            type: 'button',
            cls: 'press' + (n >= 0 ? ' in' : ''),
            title: words,
            on: () => {
              if (n >= 0) pressed.splice(n, 1);
              else if (pressed.length < X.press) pressed.push(w);
              again();
            },
          },
          [figSvg(FIG_OF[w] || (w === 'beast' ? beast : w)), el('i', { text: n >= 0 ? String(n + 1) : words })],
        );
      }),
    ),
    el('div', { cls: 'row' }, [
      pressed.length === X.press
        ? btn('Press these three', () => {
            const p = pressed.slice();
            pressed = [];
            tryDoor(d, p, id);
          })
        : el('span', { cls: 'note', text: 'Choose three, in order. If they are wrong it takes half an hour to settle.' }),
    ]),
  ]);
  return box;
}
let press = () => {}; // ui.js's way of doing a thing, given when it starts
let wrong = null, // the door that has just refused
  behind = ''; // and what was behind the one that has just opened
R.on('sealTried', (s, d) => (behind = d.text || ''));
function tryDoor(d, picks, id) {
  press(() => R.trySeal(V.S, picks));
  if (V.S.over || V.S.combat) return;
  const open = R.sealOpen(V.S, d.id);
  wrong = open ? null : d.id;
  openCarvings(open && R.notebook(V.S).n[d.id + ':in'] ? d.id + ':in' : id);
  wrong = null;
  behind = '';
}
let tab = 'signs';
const tabsOf = () =>
  el('div', { cls: 'row tabs' }, [
    btn(R.C.sketchbook.name, () => openNotebook('sketches'), 'small' + (tab === 'sketches' ? ' sel' : '')),
    btn('Signs', () => openNotebook('signs'), 'small' + (tab === 'signs' ? ' sel' : '')),
    btn('Copied', () => openNotebook('copied'), 'small' + (tab === 'copied' ? ' sel' : '')),
  ]);
function openNotebook(which) {
  tab = which || tab;
  if (tab === 'sketches') return openSketches(undefined, tabsOf()); // (commission 17: sketchbook.js)
  const S = V.S,
    b = R.notebook(S),
    M = R.met(S),
    ids = Object.keys(M),
    sure = ids.filter((id) => b.k[id]).concat(Object.keys(b.k).filter((id) => !M[id])),
    open = ids.filter((id) => !b.k[id]).sort((x, y) => (b.g[x] ? 1 : 0) - (b.g[y] ? 1 : 0) || M[y].length - M[x].length),
    held = Object.keys(b.g).length;
  const tile = (id) =>
    el(
      'button',
      {
        type: 'button',
        cls: 'glyph tile ' + (b.k[id] ? 'known' : b.g[id] ? 'guess' : 'raw'),
        on: () => openSign(id, () => openNotebook('signs')),
      },
      [
        signSvg(id),
        el('i', { text: b.k[id] ? R.wordOf(S, id) : b.g[id] ? R.wordOf(S, b.g[id]) + '?' : 'met ' + M[id].length + '×' }),
      ],
    );
  const body = [tabsOf()];
  if (!ids.length && !sure.length)
    body.push(
      el('p', {
        text: 'Empty so far. The lost people cut signs in stone: over springs, on ruins, on stones that stand by themselves. Whatever you find is copied here.',
      }),
    );
  else if (tab === 'signs') {
    if (open.length) {
      body.push(
        el('h3', { text: 'Not sure of' }),
        el('div', { cls: 'grid' }, open.map(tile)),
        el('p', {
          cls: 'note',
          text: held
            ? 'Guesses held: ' + held + '. When three of them are right you will know it.'
            : 'Each sign is a word. Tap one, see where you met it, and guess. When three guesses are right you will know it.',
        }),
      );
    }
    if (sure.length) body.push(el('h3', { text: 'Sure of' }), el('div', { cls: 'grid' }, sure.map(tile)));
  } else {
    const rank = (n) => (n.l.some((l) => l.claim || l.axis || l.text) ? 0 : n.d === 'stone' || n.d === 'picture' ? 1 : 2),
      list = Object.keys(b.n).sort((x, y) => rank(b.n[x]) - rank(b.n[y]) || b.n[y].at - b.n[x].at);
    for (const id of list.slice(0, 60)) {
      const n = b.n[id];
      if (rank(n) === 2) continue;
      body.push(
        el('div', { cls: 'copied' }, [
          el('p', { cls: 'note', text: placeOf(n) }),
          el(
            'div',
            { cls: 'slab' },
            n.l.map((l) => carving(n, l, (w) => openSign(w, () => openNotebook('copied')))),
          ),
        ]),
      );
    }
    if (body.length === 1)
      body.push(el('p', { text: 'Nothing copied yet but single signs. Ruins and standing stones have more to say.' }));
  }
  show('Notebook', body);
}
// "On the wall of a ruin, 4 east and 2 north of here" (or in which country)
function placeOf(n) {
  const S = V.S,
    kind =
      n.who ||
      {
        ruin: 'A ruin',
        stone: 'A standing stone',
        picture: 'A picture stone',
        slab: 'A flat stone',
        wall: 'A wall',
        seal: 'A sealed door',
        gate: 'The door of the locked place',
        inner: 'A sealed room',
        lintel: 'A door in a town',
        two: 'A stone in two tongues',
      }[n.d] ||
      'A stone';
  if (n.a !== S.area) return kind + (R.regionName && S.areas[n.a] ? ', in ' + country(n.a) : '');
  const dx = (n.k % R.W) - S.player.x,
    dy = Math.floor(n.k / R.W) - S.player.y;
  return (
    kind +
    (dx || dy
      ? ', ' +
        [dx ? Math.abs(dx) + (dx > 0 ? ' east' : ' west') : '', dy ? Math.abs(dy) + (dy > 0 ? ' south' : ' north') : '']
          .filter(Boolean)
          .join(' and ') +
        ' of you'
      : ', here')
  );
}
const country = (a) => {
  const rec = V.S.areas[a],
    b = rec && R.byId(R.C.biomes, rec.biome);
  const below =
    rec && { vault: 'the locked place', deep: 'a dungeon', sky: 'a place in the sky', sea: 'a place under the water' }[rec.kind];
  return below ? below : a === 'overworld' ? 'your first country' : b ? b.name : 'another country';
};
function openSign(id, back) {
  const S = V.S,
    b = R.notebook(S),
    L = R.lexicon(S),
    seen = R.met(S)[id] || [],
    known = b.k[id],
    again = () => openSign(id, back),
    parts = L.by[id].parts;
  const body = [
    el('div', { cls: 'signhead ' + (known ? 'known' : b.g[id] ? 'guess' : 'raw') }, [
      signSvg(id, 'big'),
      el('div', null, [
        el('strong', { text: known ? R.wordOf(S, id) : b.g[id] ? R.wordOf(S, b.g[id]) + '?' : 'Not known' }),
        el('p', {
          cls: 'note',
          text: known
            ? { set: 'You worked it out.', world: 'You worked it out, and the land agreed.', told: 'You were told.' }[known]
            : b.g[id]
              ? 'Your guess.'
              : 'What might it mean?',
        }),
        parts &&
          el('div', { cls: 'row' }, [
            el('span', { cls: 'note', text: 'Two signs joined:' }),
            lineEl(parts, (w) => openSign(w, again), null, 'mini'),
          ]),
      ]),
    ]),
  ];
  // where it was met: the telling places first, the same kind of place only once with how often
  const kinds = new Map();
  for (const e of seen) {
    const key = e.line.scene || (toks(e.line).length > 1 ? e.id + e.line.t : e.note.d + e.line.t),
      have = kinds.get(key);
    if (have) have.n++;
    else kinds.set(key, { n: 1, e });
  }
  const list = [...kinds.values()].sort((x, y) => rankSeen(x.e) - rankSeen(y.e)).slice(0, 14);
  body.push(
    el('h3', { text: 'Where you met it' }),
    el(
      'div',
      { cls: 'metlist' },
      list.map(({ n, e }) => {
        const inl = e.line.way ? R.inLine(S, e.note) : [];
        return el('div', { cls: 'met' }, [
          el('p', {
            text: R.whereMet(S, e.note, e.line) + (n > 1 ? ' (' + n + ' times)' : '') + (e.line.scene || e.line.jars ? '' : '.'),
          }),
          e.line.scene && pictureSvg(e.line.scene),
          e.line.jars && jarsSvg(e.line.jars),
          lineEl(toks(e.line), (w) => w !== id && openSign(w, again), id, 'mini'),
          inl.length
            ? el('p', {
                cls: 'note',
                text:
                  'Your map shows, straight from it: ' +
                  inl
                    .slice(0, 3)
                    .map((q) => q.what + ' ' + R.tellNum(q.n) + ' ' + q.dir)
                    .join('; ') +
                  '.',
              })
            : e.line.way
              ? el('p', { cls: 'note', text: 'Your map shows nothing yet straight from it.' })
              : null,
        ]);
      }),
    ),
  );
  if (!known) {
    body.push(el('h3', { text: 'Your guess' }));
    for (const [g, label] of R.C.script.groups)
      body.push(
        el('p', { cls: 'note tight', text: label }),
        el(
          'div',
          { cls: 'row words' },
          L.ids
            .filter((w) => L.by[w].group === g && !b.k[w])
            .map((w) => {
              const by = Object.keys(b.g).find((x) => b.g[x] === w && x !== id);
              return btn(
                R.wordOf(S, w),
                () => {
                  const was = Object.keys(b.k).length;
                  R.guessSign(V.S, id, b.g[id] === w ? null : w);
                  after();
                  if (Object.keys(R.notebook(V.S).k).length > was) openFits(was, back);
                  else again();
                },
                'small word' + (b.g[id] === w ? ' sel' : by ? ' used' : ''),
              );
            }),
        ),
      );
  }
  body.push(el('div', { cls: 'row foot' }, [btn('Back', () => (back || openNotebook)(), 'primary')]));
  show(known ? 'A sign' : 'A sign to work out', body);
}
const rankSeen = (e) => (e.line.scene ? 0 : e.line.way || e.line.jars ? 1 : toks(e.line).length === 1 ? 0 : 2);
// Three guesses fell into place: show them, and whatever can be read now.
function openFits(was, back) {
  const S = V.S,
    b = R.notebook(S),
    ids = Object.keys(b.k).slice(was),
    now = [];
  for (const id in b.n)
    for (const l of b.n[id].l)
      if ((l.claim || l.axis || l.text) && R.canRead(S, toks(l)) && toks(l).some((w) => ids.includes(w))) now.push([b.n[id], l]);
  show('It all fits', [
    lineEl(ids, null, null, 'large'),
    el('p', { text: 'You are sure of ' + (ids.length === 1 ? 'this' : 'these') + ' now.' }),
    now.length ? el('h3', { text: 'And now you can read' }) : null,
    now.length
      ? el(
          'div',
          { cls: 'slab' },
          now.map(([n, l]) => carving(n, l)),
        )
      : null,
    el('div', { cls: 'row foot' }, [btn('Go on', () => (back || openNotebook)(), 'primary')]),
  ]);
}
let after = () => {};
const startScript = (openModal, refresh, act) => ((show = openModal), (after = refresh), (press = act));

/* ---------- the stones on the land ---------- */
let ATLAS = null,
  atlasFor = '';
const COLS = 6;
// every sign of this world on one sheet, drawn once
function atlas() {
  const S = V.S,
    key = [S.seed, S.realm || '', feline() ? 1 : 0, Q.label].join('|');
  if (ATLAS && atlasFor === key) return ATLAS;
  if (ATLAS) ATLAS.map.dispose();
  const px = Q.lite ? 64 : 128,
    c = document.createElement('canvas'),
    ids = R.lexicon(S).ids;
  c.width = c.height = px * COLS;
  const g = c.getContext('2d');
  ids.forEach((id, i) => {
    const q = R.signShape(S, id, feline());
    g.setTransform((px * 0.8) / 100, 0, 0, (px * 0.8) / 100, (i % COLS) * px + px * 0.1, Math.floor(i / COLS) * px + px * 0.1);
    g.strokeStyle = g.fillStyle = '#fff';
    g.lineWidth = q.w * 1.15;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(new Path2D(q.line));
    if (q.fill) g.fill(new Path2D(q.fill));
  });
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 4;
  const mat = plainLit(
    new THREE.MeshLambertMaterial({
      map,
      color: 0x2b2320,
      transparent: true,
      alphaTest: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  mat.dispose = () => {};
  ATLAS = { map, mat, ids };
  atlasFor = key;
  return ATLAS;
}
/* A stone with signs cut in both its faces, added to a kit and to a list of cut signs: rows of sign ids from the top.
   o: { x, y, z, ry, w, h, flat } */
function stoneAt(K, cuts, rows, o) {
  const t = 0.34,
    col = o.col;
  if (o.flat) K.add(P.box(o.w, 0.22, o.h), col, { x: o.x, y: o.y + 0.08, z: o.z, ry: o.ry });
  else {
    K.add(P.box(o.w, o.h, t), col, { x: o.x, y: o.y + o.h / 2 - 0.3, z: o.z, ry: o.ry });
    K.add(P.box(o.w * 0.72, 0.24, t * 0.9), col, { x: o.x, y: o.y + o.h - 0.24, z: o.z, ry: o.ry });
    K.add(P.box(o.w * 1.25, 0.3, t * 2.2), col, { x: o.x, y: o.y, z: o.z, ry: o.ry });
  }
  const wide = Math.max(...rows.map((r) => r.length)),
    z = Math.min((o.w * 0.92) / wide, (o.h * 0.84) / rows.length);
  rows.forEach((r, j) =>
    r.forEach((id, i) => {
      const u = (i - (r.length - 1) / 2) * z,
        v = ((rows.length - 1) / 2 - j) * z + (o.flat ? 0 : o.lift || 0.08);
      if (o.flat) cuts.push({ id, z, m: [o.x + u, o.y + 0.2, o.z - v, -Math.PI / 2, 0] });
      else
        for (const side of [0, Math.PI]) {
          const a = o.ry + side,
            d = t / 2 + 0.012;
          cuts.push({
            id,
            z,
            m: [o.x + Math.cos(a) * u + Math.sin(a) * d, o.y + o.h / 2 - 0.3 + v, o.z - Math.sin(a) * u + Math.cos(a) * d, 0, a],
          });
        }
    }),
  );
}
function cutsGeo(cuts, ids) {
  const n = cuts.length,
    pos = new Float32Array(n * 18),
    nor = new Float32Array(n * 18),
    uv = new Float32Array(n * 12),
    v = new THREE.Vector3(),
    e = new THREE.Euler();
  cuts.forEach((c, q) => {
    const i = ids.indexOf(c.id),
      u0 = (i % COLS) / COLS,
      v0 = 1 - (Math.floor(i / COLS) + 1) / COLS;
    e.set(c.m[3], c.m[4], 0, 'YXZ');
    [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ].forEach(([a, b], j) => {
      v.set(a * c.z, b * c.z, 0).applyEuler(e);
      pos.set([v.x + c.m[0], v.y + c.m[1], v.z + c.m[2]], (q * 6 + j) * 3);
      v.set(0, 0, 1).applyEuler(e);
      nor.set([v.x, v.y, v.z], (q * 6 + j) * 3);
      uv.set([u0 + (a + 0.5) / COLS, v0 + (b + 0.5) / COLS], (q * 6 + j) * 2);
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}
// A door of stone in its frame, eight blank stones round it and its line over it; open, only the dark behind it.
function sealedDoor(K, cuts, t, [x, y, z], ry, col, open) {
  const put = (w, h, d, u, v, f, c) =>
    K.add(P.box(w, h, d), c, {
      x: x + Math.cos(ry) * u + Math.sin(ry) * f,
      y: y + v,
      z: z - Math.sin(ry) * u + Math.cos(ry) * f,
      ry,
    });
  put(0.5, 3.1, 0.6, -1.2, 1.4, 0, col);
  put(0.5, 3.1, 0.6, 1.2, 1.4, 0, col);
  put(3.3, 0.95, 0.66, 0, 3.2, 0, col);
  put(1.9, 2.9, 0.2, 0, 1.3, open ? -0.2 : 0.05, open ? 0x0c0a09 : new THREE.Color(col).multiplyScalar(0.86).getHex());
  for (let i = 0; i < 8; i++) put(0.26, 0.26, 0.1, i % 2 ? 1.2 : -1.2, 0.5 + (i >> 1) * 0.62, 0.32, 0x8d8478);
  const rows = t.length > 4 ? [t.slice(0, Math.ceil(t.length / 2)), t.slice(Math.ceil(t.length / 2))] : [t],
    cell = 0.42;
  rows.forEach((r, j) =>
    r.forEach((id, i) => {
      const u = (i - (r.length - 1) / 2) * cell * 1.3,
        f = 0.345;
      cuts.push({
        id,
        z: cell,
        m: [
          x + Math.cos(ry) * u + Math.sin(ry) * f,
          y + 3.2 + ((rows.length - 1) / 2 - j) * cell,
          z - Math.sin(ry) * u + Math.cos(ry) * f,
          0,
          ry,
        ],
      });
    }),
  );
}
// A board of stone over a family's door, on the wall the door is in (m.side: which way the door looks).
function overDoor(K, cuts, m, at, col, ts) {
  const [dx, dz] = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }[m.side],
    [x, y, z] = at(m.k, -dx * (ts / 2 - 0.1), -dz * (ts / 2 - 0.1)),
    ry = Math.atan2(dx, dz),
    t = m.lines[0].t,
    cell = 0.42,
    h = 2.62;
  K.add(P.box(t.length * cell + 0.3, cell + 0.16, 0.16), col, { x, y: y + h, z, ry });
  t.forEach((id, i) => {
    const u = (i - (t.length - 1) / 2) * cell;
    cuts.push({
      id,
      z: cell * 0.92,
      m: [x + Math.cos(ry) * u + Math.sin(ry) * 0.09, y + h, z - Math.sin(ry) * u + Math.cos(ry) * 0.09, 0, ry],
    });
  });
}
// Signs (or a sealed door) against the nearest wall of a tile below ground; where there is none, on a stone of their own.
function onWall(S, area, m, at, K, cuts, col, ts) {
  const map = R.mapOf(S, area),
    wall = [
      [0, -1],
      [-1, 0],
      [1, 0],
      [0, 1],
    ].find(([dx, dz]) => (m.wall ? m.k + dx + dz * R.W === m.wall : map.terrain[m.k + dx + dz * R.W] === R.WALL)),
    [dx, dz] = wall || [0, -1],
    // (in a house the wall is the far side of the next tile, where the furniture stands)
    reach = m.kind === 'two' ? ts * 1.2 : ts / 2 - (m.door ? 0.3 : 0.1),
    ry = Math.atan2(-dx, -dz);
  if (m.door) return sealedDoor(K, cuts, m.door.t, at(m.k, dx * reach, dz * reach), ry, col, R.sealOpen(S, m.door.id));
  const rows = m.lines.slice(-2).flatMap((l) => rowsOf(l.t)),
    cell = m.kind === 'two' ? 0.3 : 0.4,
    wide = Math.max(...rows.map((r) => r.length)),
    [x, y, z] = at(m.k, dx * reach, dz * reach);
  const two = m.kind === 'two';
  if (two && !R.stoneBare(V.S, m)) {
    // an iron shutter over the face of it, with bars and a lock
    const w = wide * cell + 0.3,
      h = rows.length * cell + 0.55,
      put = (bw, bh, bt, u, v, d, c) =>
        K.add(P.box(bw, bh, bt), c, { x: x - dx * d + Math.cos(ry) * u, y: y + v, z: z - dz * d - Math.sin(ry) * u, ry });
    put(w, h, 0.06, 0, h / 2 + 0.12, 0.21, 0x3c4048);
    for (const v of [0.22, 0.78]) put(w + 0.08, 0.1, 0.1, 0, h * v + 0.12, 0.23, 0x24262c);
    put(0.2, 0.24, 0.12, w * 0.32, h / 2 + 0.12, 0.25, 0x9a7a3a);
  }
  stoneAt(K, cuts, rows, {
    x,
    y,
    z,
    ry,
    w: wide * cell + (two ? 0.15 : 0.4),
    h: rows.length * cell + (two ? 0.75 : 0.9),
    lift: two ? 0.17 : 0,
    col,
  });
}
const KEPT = {}; // by the kind of place: a town, its country and a house of it are drawn together
// The stones of the region the traveller is in, as one group of two meshes, kept until something about them changes.
// at(k, dx, dz): a tile and an offset in metres to [x, y, z]; frame: where the view's origin is, in words.
function stonesGroup(S, area, at, frame, ts) {
  const marks = R.marksIn(S, area),
    found = Object.keys(R.notebook(S).f).filter((h) => h.startsWith(area + ':')),
    key = [
      S.seed,
      area,
      frame,
      marks.length,
      marks.filter((m) => m.kind === 'two' && R.stoneBare(S, m)).length,
      found.join(),
      Object.keys(R.notebook(S).o || {}).length,
      feline() ? 1 : 0,
      Q.label,
    ].join('|');
  const slot = S.areas[area].kind,
    old = KEPT[slot];
  if (old && old.key === key) return old.g;
  if (old) old.g.traverse((o) => o.geometry && THREE.BufferGeometry.prototype.dispose.call(o.geometry));
  delete KEPT[slot];
  if (!marks.length) return null;
  const A = atlas(),
    K = kit(),
    cuts = [],
    style = R.trait(S, 'style'),
    look = S.areas[area].kind === 'region' ? null : R.levelLook(S), // below ground a stone is of the place
    col = new THREE.Color((look && look.stone) || style.stone).lerp(new THREE.Color(0xb8b0a4), 0.45).getHex();
  for (const m of marks) {
    if (m.kind === 'slab') {
      if (found.includes(m.id)) continue;
      const [x, y, z] = at(m.k, 0, 0);
      stoneAt(K, cuts, [m.lines[0].t], { x, y, z, ry: 0, w: 2, h: 2, flat: 1, col });
      continue;
    }
    if (m.kind === 'lintel') {
      overDoor(K, cuts, m, at, col, ts);
      continue;
    }
    if (m.kind === 'wall' || m.kind === 'seal' || m.kind === 'two') {
      onWall(S, area, m, at, K, cuts, col, ts);
      continue;
    }
    if (m.door)
      sealedDoor(
        K,
        cuts,
        m.door.t,
        at(m.k, m.kind === 'gate' ? 7 : -9.5, m.kind === 'gate' ? 8 : 9.5),
        0.3,
        col,
        R.sealOpen(S, m.door.id) && m.kind !== 'gate',
      );
    if (m.kind === 'gate') continue;
    const wayside = m.kind === 'stone' || m.kind === 'picture',
      off =
        m.kind === 'ruin'
          ? [9.5, 9.5]
          : m.kind === 'spring'
            ? [6.4, 4.2]
            : m.kind === 'well'
              ? [4.4, 3.2]
              : m.kind === 'cave'
                ? [5.2, 9]
                : wayside
                  ? [0, 0]
                  : [3.4, 1.4],
      [x, y, z] = at(m.k, off[0], off[1]),
      main = m.kind === 'ruin' ? [m.lines[0].t, (m.lines.find((l) => l.claim || l.axis) || m.lines[1]).t] : [m.lines[0].t],
      rows = m.kind === 'stone' ? m.lines[0].t.map((w) => [w]) : main.flatMap(rowsOf),
      wide = Math.max(...rows.map((r) => r.length)),
      cell = m.kind === 'stone' ? 0.72 : wide > 2 ? 0.62 : wide > 1 ? 0.7 : 1;
    stoneAt(K, cuts, rows, {
      x,
      y,
      z,
      ry: ((m.k * 37) % 60) / 100 - 0.3,
      w: wide * cell + 0.4,
      h: rows.length * cell + 0.75,
      col,
    });
  }
  const g = new THREE.Group(),
    stone = new THREE.Mesh(K.build(), kitMat({ map: surface('plaster') })),
    signs = new THREE.Mesh(cutsGeo(cuts, A.ids), A.mat);
  stone.castShadow = stone.receiveShadow = !Q.lite;
  stone.geometry.dispose = signs.geometry.dispose = () => {};
  stone.geometry.kept = signs.geometry.kept = true;
  stone.material.dispose = () => {};
  g.add(stone, signs);
  KEPT[slot] = { g, key };
  return g;
}
const rowsOf = (t) =>
  t.length <= 3 ? [t] : t.length === 4 ? [t.slice(0, 2), t.slice(2)] : [t.slice(0, 3)].concat(rowsOf(t.slice(3)));

export { signSvg, signed, openNotebook, openCarvings, startScript, stonesGroup, stoneAt, cutsGeo, atlas };
