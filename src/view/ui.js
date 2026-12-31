/* HUD, panels and screens, input and start-up. */
import { MATE } from './company.js';
import { mapGlyph, whoIsHere } from './perils.js';
import { GAPS } from './beasts.js';
import { gallery } from './gallery.js';
import { ACTORS } from './actors.js';
import { sunk } from './rest.js';
import { $, G, P, R, V, VIEW, clamp, el, f1 } from './ctx.js';
import { guard, showError, errors } from './oops.js';
import {
  act,
  codex,
  codexTotal,
  enter,
  frame,
  input,
  load,
  loop,
  placePlayer,
  randomSeed,
  save,
  settle,
  start,
  sync,
  tick,
} from './run.js';
import { box, buildDynamic, buildStatic, renderer, resize, scene, treesNear } from './scene.js';
import { LOOK_SWITCHES, ORDER, Q, QUALITY, SET, lookChanged, lookOn, saveSettings, setQuality } from './quality.js';
import { PF, autoQuality } from './perf.js';
import { runBenchmark } from './benchmark.js';
import { NOW } from './mood.js';
import { toHex } from './look.js';
import { setVolume, soundState } from './sound.js';
import { syncTheme, onThemeChange } from './theme.js';
import { catSplash, drawPaw } from './catsplash.js';
import { quiet, quietChoices, startPicture, unpose, usual } from './picture.js';
import { startSketches } from './sketchbook.js';
import { openCarvings, openNotebook, startScript } from './script.js';
import { homesAt } from './homestead.js';
import { SEEN } from './plants.js';
import { SUNS } from './shadows.js';
import { FOLLOWING } from './following.js';
import { keepPage, pageBody, pages } from './page.js';
import { setCatSongs, songsNote, loadList } from './catsongs.js';
import { storesNow } from './stores.js';

/* ---------- HUD and panels ---------- */
function meter(id, v, max, txt) {
  $(id + '-bar').style.width = clamp((v / max) * 100, 0, 100) + '%';
  $(id + '-val').textContent = txt;
  $(id).classList.toggle('low', v / max <= 0.25);
}
// The pitch that puts a creature `gap` off in the middle of what the panels leave of the screen (C12).
function aimAt(gap, panel) {
  const h = window.innerHeight,
    top = document.querySelector('.tools').getBoundingClientRect().bottom,
    room = (top + panel.getBoundingClientRect().top) / 2,
    focal = h / 2 / Math.tan((35 * Math.PI) / 180);
  return (
    -Math.atan(clamp((P.y - (V.meetY || 0) - (V.meetH || 1.4) / 2) / (V.meetD || GAPS[gap]), -1, 1)) -
    Math.atan((h / 2 - room) / focal)
  );
}
// Where a wanderer is, in a few words: the house, the town, or the land and its towns
function whereNow() {
  const S = V.S,
    rec = R.areaRec(S),
    town = R.curTown(S),
    land = S.areas[R.outdoorRec(S).id],
    b = land && R.byId(R.C.biomes, land.biome);
  return [rec.kind === 'house' || !town ? rec.name : '', town && town.name, !town && b && b.name].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) || 'Far from anywhere'; // prettier-ignore
}
function render() {
  if (!V.S) return;
  const c = R.clock(V.S),
    p = V.S.player,
    cap = R.waterCap(V.S),
    wt = R.weight(V.S),
    cc = R.carryCap(V.S),
    fc = R.isDark(V.S) ? 'Underground' : R.indoors(V.S) ? R.forecast(V.S) + ' outside the walls' : R.forecast(V.S);
  $('when').textContent =
    'Day ' +
    c.day +
    ', ' +
    String(c.hour).padStart(2, '0') +
    ':' +
    String(c.min).padStart(2, '0') +
    (V.S.godMode ? ' · God mode' : '');
  $('sky').textContent = fc;
  $('sky').className = 'chip' + (R.indoors(V.S) ? '' : V.S.weather.storm ? ' bad' : fc === 'Storm close' ? ' warn' : '');
  const ob = R.objective(V.S);
  const lost = R.believed(V.S), // you do not know where you are, so not which way anything is (C12)
    due = R.planMark(V.S);
  let b =
    'Goal: ' +
    ob.text +
    (lost ? ' · You are not sure where you are' : ob.dir ? (ob.dir === 'here' ? ' (here)' : ', ' + ob.dir) : '');
  if (due) b += ' · ' + due.short;
  else if (R.planNote(V.S)) b += ' · Somebody follows you';
  const wf = R.wellfinder(V.S);
  if (wf && !lost) b += ' · Spring ' + wf;
  const sb = R.shrineBearing(V.S);
  if (sb && !lost) b += ' · Shrine ' + sb;
  // a wanderer is told where they are, and what might be done here only by the Notebook
  const free = R.wandering(V.S);
  document.body.classList.toggle('wandering', free);
  quiet();
  if (free) b = whereNow();
  $('bearing').textContent = b;
  meter('m-hp', p.hp, p.hpMax, Math.ceil(p.hp) + '/' + p.hpMax);
  $('m-mana').style.visibility = p.manaMax ? 'visible' : 'hidden';
  meter('m-mana', p.mana, Math.max(1, p.manaMax), Math.floor(p.mana) + '/' + p.manaMax);
  $('lvl').textContent = 'Level ' + p.level + ' · ' + p.xp + '/' + R.xpFor(p.level) + ' xp';
  const fo = R.foe(V.S),
    fc2 = $('fight');
  const mo = R.momentView(V.S); // a trouble with buttons that is not a creature (C12, moments.js)
  fc2.hidden = !fo && !mo;
  fc2.classList.toggle('moment', !!mo);
  const mv = fo && !mo ? R.meetView(V.S) : null; // a meeting (C12): its mood, how far off it is and what it is about to do
  document.body.classList.toggle('meeting', !!mv || !!mo);
  for (const k of ['foe-mood', 'foe-tell', 'foe-will']) $(k).hidden = !mv && !(mo && k !== 'foe-will');
  if (mv) {
    $('foe-mood').textContent = mv.mood;
    $('foe-mood').className = { hunting: 'hot', angry: 'hot', warning: 'warm', wary: 'warm' }[mv.m] || 'calm';
    $('foe-tell').textContent = mv.tell;
    $('foe-will').textContent =
      mv.where.charAt(0).toUpperCase() + mv.where.slice(1) + '. ' + (mv.round ? mv.round + ' ' : '') + mv.will;
  }
  if (mo) {
    $('foe-name').textContent = mo.name;
    $('foe-val').textContent = '';
    $('foe-mood').textContent = mo.mood;
    $('foe-mood').className = mo.of > 1 ? (mo.n ? 'hot' : 'warm') : 'calm';
    $('foe-tell').textContent = mo.tell;
    const fl = $('foe-log');
    fl.textContent = '';
    mo.lines.slice(-2).forEach((l) => fl.appendChild(el('li', { text: l })));
  } else if (fo) {
    $('foe-name').textContent = R.spOf(V.S, fo).name;
    $('foe-bar').style.width = clamp((fo.hp / fo.hpMax) * 100, 0, 100) + '%';
    $('foe-val').textContent = fo.hp + '/' + fo.hpMax;
    const fl = $('foe-log');
    fl.textContent = '';
    V.S.combat.lines.slice(mv ? -2 : -3).forEach((l) => fl.appendChild(el('li', { text: l })));
  }
  meter('m-water', p.water, Math.max(cap, 1), f1(p.water) + '/' + f1(cap));
  meter('m-warm', p.warmth, 100, Math.round(p.warmth));
  meter('m-stam', p.stamina, 100, Math.round(p.stamina));
  $('load').textContent = 'Load ' + f1(wt) + '/' + f1(cc) + (wt > cc ? ' too heavy' : wt / cc > 0.5 ? ' slow' : '');
  $('load').classList.toggle('bad', wt > cc);
  $('fuel').textContent = 'Fuel ' + f1(p.fuel) + ' · Armor ' + R.playerAC(V.S) + ' · Coin ' + p.coin;
  const st = R.siteHere(V.S);
  $('place').textContent =
    (st ? 'At ' + R.aOrAn(R.siteName(V.S, st)) : ((n) => n.charAt(0).toUpperCase() + n.slice(1))(R.groundHere(V.S).name)) +
    (R.atCamp(V.S) ? ' (camp)' : '') +
    R.woundWords(V.S)
      .map((w) => ' · ' + w)
      .join('');
  $('place').classList.toggle('bad', !!R.woundWords(V.S).length);
  V.wind = R.inOverworld(V.S) ? ' · ' + R.windWord(V.S).replace(/north-?|south-?|east|west/g, (w) => w[0].toUpperCase()) : ''; // which way your smell goes (C12)
  const box = $('actions');
  box.textContent = '';
  const all = R.actions(V.S),
    mm = mv || mo,
    turn = mo
      ? mo.id + ':' + mo.n + ':' + mo.lines.length + ':' + V.S.time
      : mv
        ? V.S.combat.cid + ':' + V.S.combat.round + ':' + V.S.time
        : '';
  const fresh = render.turn !== turn;
  if (fresh) (render.turn = turn), (render.more = false);
  const offered = mm && all.some((a) => a.more) ? all.filter((a) => !!a.more === !!render.more) : all;
  offered.forEach((a) =>
    box.appendChild(
      el(
        'button',
        {
          cls:
            'act' +
            (usual(a) ? ' usual' : '') +
            (a.p !== undefined && !(mo && a.p === 1) ? ' odds' + (a.p >= 0.58 ? 2 : a.p >= 0.35 ? 1 : 0) : ''),
          type: 'button',
          on: () =>
            a.id === 'pactAsk'
              ? openPact()
              : a.id === 'townAsk'
                ? openTown(a.section)
                : a.id === 'readMarks'
                  ? openMarks()
                  : act(() => R[a.id](V.S, a.arg)),
        },
        [el('span', { text: a.label }), el('small', { text: a.hint })],
      ),
    ),
  );
  if (offered !== all)
    box.appendChild(
      el(
        'button',
        {
          cls: 'act wide',
          type: 'button',
          on: () => {
            render.more = !render.more;
            render();
          },
        },
        [el('span', { text: render.more ? 'Back' : 'Something else' })],
      ),
    );
  const above = () => (fc2.style.bottom = mo || (V.S.combat && V.S.combat.enc) ? box.offsetHeight + 24 + 'px' : '');
  above();
  if (mm) requestAnimationFrame(above); // again when a theme has put its own, longer words on the buttons
  if (mv && fresh) V.aim = { pitch: aimAt(mv.gap, fc2), left: 0.9 };
  // (C12) somebody has come up to you: the same
  const who = mo && whoIsHere(V.S) ? mo.id : null;
  if (who && who !== render.who) V.aim = { pitch: aimAt(0, fc2), left: 0.9 };
  render.who = who;
  $('btn-pack').classList.toggle('has', !!R.depotHere(V.S));
  $('btn-pack').textContent = R.depotHere(V.S) ? 'Pack +' : 'Pack';
  const lg = $('log'),
    newest = V.S.log[V.S.log.length - 1],
    stamp = newest ? V.S.seed + ':' + newest.t + ':' + newest.msg : '';
  if (stamp !== render.stamp) {
    render.stamp = stamp;
    lg.textContent = '';
    if (newest) {
      lg.appendChild(el('li', { cls: (newest.tone || '') + ' new', text: newest.msg }));
      clearTimeout(render.timer);
      render.timer = setTimeout(
        () => {
          lg.textContent = '';
        },
        newest.tone === 'bad' ? 9000 : 6000,
      );
    }
  }
  syncTheme(); // commission 9: the world's theme, on every word (view/theme.js)
}
// A world that turns feline: the scene is rebuilt with cat faces and cat foes, and a splash celebrates it.
onThemeChange((id, was) => {
  guard('redrawing for the theme', () => {
    buildStatic();
    buildDynamic();
  });
  if (id === 'feline' && !was) {
    const t = R.themeById(id),
      rolled = R.themeRolled(V.S);
    catSplash({
      title: 'SUPER FELINE MODE',
      sub: rolled ? t.announceRolled + '. ' + t.rolledNote : t.announce + '. ' + t.chosenNote,
    });
  }
});
function openModal(title, body) {
  $('modal-title').textContent = title;
  const b = $('modal-body');
  b.textContent = '';
  body.forEach((n) => n && b.appendChild(n));
  $('modal').hidden = false;
  input.fx = input.fy = 0;
  input.keys = {};
}
startPicture(openModal, closeModal); // a picture to keep, and Quiet (commission 17)
startSketches(openModal); // the sketchbook (commission 17)
// The script (C11): look at what is cut here, copy it down, and show it
startScript(
  openModal,
  () => {
    render();
    save();
  },
  (fn) => act(fn),
);
function openMarks() {
  act(() => R.readMarks(V.S));
  const mk = !V.S.over && !V.S.combat && !V.S.moment && R.markHere(V.S);
  if (mk) openCarvings(mk.id);
}
// Seen taking something in someone's house (C7, the theft piece): a window says so
R.on('caught', (s, d) =>
  openModal(
    d.title,
    [el('p', { text: d.text })].concat(
      // seen by somebody (C11): what do you do? Shutting the window is putting it back
      (d.options || []).map((o) =>
        el('div', { cls: 'row' }, [
          btn(o.label, () => {
            closeModal();
            act(() => R.answerCaught(V.S, o.id));
          }),
          el('span', { cls: 'note', text: o.note }),
        ]),
      ),
    ),
  ),
);
function closeModal() {
  $('modal').hidden = true;
}
function lock(b) {
  V.locked = b;
  $('modal-close').hidden = b;
}
function openCreate(next) {
  let ch = R.makeChar(Math.random, V.S);
  const paint = () => {
    const race = R.byId(R.C.races, ch.race),
      cls = R.byId(R.C.classes, ch.cls),
      says = R.callingSays(V.S, ch.cls), // what it can do that is not a blow (C12)
      adj = Object.keys(race.adj)
        .map((k) => (race.adj[k] > 0 ? '+' : '') + race.adj[k] + ' ' + k.toUpperCase())
        .join(', ');
    const pick = (ids, key, all) =>
      el(
        'div',
        { cls: 'row' },
        ids.map((id) =>
          btn(
            R.byId(all, id).name,
            () => {
              ch[key] = id;
              if (key === 'race') ch.name = R.nameFor(Math.random, id, V.S);
              paint();
            },
            'small' + (id === ch[key] ? ' sel' : ''),
          ),
        ),
      );
    openModal(next ? 'The next traveller' : 'A traveller sets out', [
      el('p', {
        cls: 'note',
        text:
          'Traveller ' +
          (V.S.travellers + (next ? 1 : 0)) +
          ' of the ' +
          V.S.tun.lives +
          ' this world can send. Only some peoples and callings are found in any one world.',
      }),
      el('div', { cls: 'row' }, [
        el('strong', { text: ch.name }),
        btn('Another name', () => {
          ch.name = R.nameFor(Math.random, ch.race, V.S);
          paint();
        }),
      ]),
      // the other ways to play, on the very first screen: wandering, and the Grand Tour (commission 17)
      next || V.S.wander
        ? null
        : el(
            'div',
            { cls: 'ways' },
            [
              ['wander', R.C.wander.choice.wander, { wander: 1 }],
              ['tour', R.C.tour, { wander: 1, tour: 1 }],
            ].map(([k, w, set]) =>
              el(
                'button',
                { type: 'button', id: 'first-' + k, cls: 'way', on: () => start(k === 'tour' ? randomSeed() : V.S.seed, set) },
                [el('strong', { text: w.name }), el('span', { text: w.text })],
              ),
            ),
          ),
      el('h3', { text: 'Race' }),
      pick(V.S.offer.races, 'race', R.C.races),
      el('p', { cls: 'note', text: race.text + ' ' + adj + '.' }),
      el('h3', { text: 'Class' }),
      pick(V.S.offer.classes, 'cls', R.C.classes),
      el('p', { cls: 'note', text: cls.text + ' Hit die d' + cls.hd + '. In a fight: ' + cls.fight }),
      says ? el('p', { cls: 'note', text: 'Meeting a creature: ' + says }) : null,
      el('h3', { text: 'Abilities' }),
      el(
        'ul',
        { cls: 'items scores' },
        R.charSheet(ch).map((a) =>
          el('li', { cls: 'item' }, [
            el('div', null, [el('strong', { text: a.name + ' ' + a.score }), el('p', { text: a.text })]),
          ]),
        ),
      ),
      el('div', { cls: 'row' }, [
        btn('Roll again', () => {
          ch.abil = R.rollAbilities(Math.random);
          paint();
        }),
        btn(
          'Begin',
          () => {
            lock(false);
            closeModal();
            if (next) R.nextTraveller(V.S, ch);
            else R.setCharacter(V.S, ch);
            buildStatic();
            placePlayer();
            buildDynamic();
            render.stamp = '';
            render();
            save();
          },
          'primary',
        ),
      ]),
    ]);
    lock(true);
  };
  paint();
}
const btn = (label, fn, cls) => el('button', { type: 'button', cls: cls || 'small', on: fn, text: label });
function itemRow(it, side) {
  const b = R.byId(R.C.bases, it.base),
    acts = [];
  if (side === 'me') {
    if (R.slotOf(it))
      acts.push(
        it.eq
          ? btn('Take off', () => {
              act(() => R.unequip(V.S, it.id));
              openPack();
            })
          : btn(
              'Wear',
              () => {
                act(() => R.equip(V.S, it.id));
                openPack();
              },
              'small sel',
            ),
      );
    if (!it.known && !it.thing && V.S.char.cls === 'wizard' && !V.S.combat)
      acts.push(
        btn('Identify, 2 mana', () => {
          act(() => R.identify(V.S, it.id));
          openPack();
        }),
      );
    if (b.consumable)
      acts.push(
        btn(
          b.use && b.use.light
            ? 'Light'
            : b.thing && b.use && b.use.stamina
              ? 'Eat'
              : b.thing && b.use && b.use.hp
                ? 'Use'
                : 'Drink',
          () => {
            act(() => R.useItem(V.S, it.id));
            if (!V.S.over) openPack();
          },
        ),
      );
    if (!it.known && !it.thing && R.atFire(V.S))
      acts.push(
        btn('Study ' + f1(2 * R.stat(V.S, 'studyTime', 1)) + ' h', () => {
          act(() => R.study(V.S, it.id));
          if (!V.S.over) openPack();
        }),
      );
    acts.push(
      btn('Leave', () => {
        act(() => R.leaveItem(V.S, it.id));
        openPack();
      }),
    );
  } else
    acts.push(
      btn('Take', () => {
        act(() => R.takeItem(V.S, it.id));
        openPack();
      }),
    );
  return el('li', { cls: 'item' + (it.known && R.isCursed(it) ? ' cursed' : '') }, [
    el('div', null, [
      el('strong', { text: R.itemName(it) }),
      el('span', {
        cls: 'wt',
        text:
          f1(R.itemWeight(V.S, it)) + ' wt' + (side === 'me' && R.slotOf(it) ? (it.eq ? ' · worn' : ' · packed, no effect') : ''),
      }),
      el('p', { text: R.describeItem(V.S, it) }),
    ]),
    el('div', { cls: 'row' }, acts),
  ]);
}
function resRow(kind, label) {
  const d = R.depotHere(V.S);
  return el('li', { cls: 'item' }, [
    el('div', null, [
      el('strong', { text: label }),
      el('p', {
        text:
          'Carrying ' +
          f1(V.S.player[kind]) +
          (kind === 'water' ? ' of ' + f1(R.waterCap(V.S)) : '') +
          ' · stored here ' +
          f1(d ? d[kind] : 0),
      }),
    ]),
    el('div', { cls: 'row' }, [
      btn('Leave 1', () => {
        act(() => R.transfer(V.S, kind, 1));
        openPack();
      }),
      btn('Take 1', () => {
        act(() => R.transfer(V.S, kind, -1));
        openPack();
      }),
      btn('Take all', () => {
        act(() => R.transfer(V.S, kind, -99));
        openPack();
      }),
    ]),
  ]);
}
// Materials you carry, and what you could make of them (crafting).
function craftRows() {
  const list = R.recipes(V.S);
  if (!list.length) return [];
  const m = V.S.player.mats || {},
    have = R.C.crafting.mats.filter((x) => m[x.id] > 0);
  return [
    el('h3', { text: 'Materials' }),
    el('p', {
      cls: 'note',
      text:
        (have.length ? have.map((x) => m[x.id] + ' ' + x.name.toLowerCase()).join(', ') + ', and ' : '') +
        Math.floor(V.S.player.fuel) +
        ' wood (your fuel). Hides and bone come from kills, salvage from ruins and caches, herbs from gathering wood.',
    }),
    el('h3', { text: 'Make' }),
    el(
      'ul',
      { cls: 'items' },
      list.map(({ r, ok }) =>
        el('li', { cls: 'item' }, [
          el('div', null, [
            el('strong', { text: r.name }),
            el('p', {
              text:
                r.text +
                ' Needs ' +
                Object.keys(r.needs)
                  .map((k) => r.needs[k] + ' ' + (k === 'fuel' ? 'wood' : R.byId(R.C.crafting.mats, k).name.toLowerCase()))
                  .join(', ') +
                '; ' +
                r.mins +
                ' min.',
            }),
          ]),
          ok
            ? btn('Make', () => {
                act(() => R.craft(V.S, r.id));
                if (r.makes === 'shelter') buildStatic(); // it stands in the land from now on
                if (!V.S.over) openPack();
              })
            : el('span', { cls: 'wt', text: '' }),
        ]),
      ),
    ),
  ];
}
// The market: trade goods, cheap where they are made and dear where they are not, and materials to sell.
function marketRows(t, re) {
  const rows = R.market(V.S);
  if (!rows.length) return [];
  const made = rows.filter((m) => m.made),
    tip = made.length ? R.bestMarket(V.S, made[0].id) : null,
    m = V.S.player.mats || {},
    mats = (R.C.crafting ? R.C.crafting.mats : []).filter((x) => m[x.id] > 0);
  return [
    el('h3', { text: 'Market' }),
    el('p', {
      cls: 'note',
      text:
        (made.length
          ? t.name + ' makes ' + made.map((x) => x.name.toLowerCase()).join(' and ') + ', and sells it cheap.'
          : t.name + ' makes nothing to trade, and pays well for what others make.') +
        (tip && tip.t !== t ? ' ' + t.merchant + ': "' + made[0].name + ' fetch the most in ' + tip.t.name + '."' : ''),
    }),
    el(
      'ul',
      { cls: 'items' },
      rows.map((g) =>
        el('li', { cls: 'item' }, [
          el('div', null, [
            el('strong', { text: g.name + (g.have ? ' (you have ' + g.have + ')' : '') }),
            el('p', { text: g.text + ' ' + g.wt + ' wt each.' + (g.made ? ' Made here: ' + g.stock + ' left.' : '') }),
          ]),
          el('div', { cls: 'row' }, [
            g.stock > 0
              ? btn(
                  'Buy ' + g.buy,
                  re(() => R.buyGood(V.S, g.id)),
                )
              : null,
            g.have > 0
              ? btn(
                  'Sell ' + g.sell,
                  re(() => R.sellGood(V.S, g.id)),
                )
              : null,
          ]),
        ]),
      ),
    ),
    ...(mats.length
      ? [
          el('h3', { text: 'Materials' }),
          el(
            'div',
            { cls: 'row' },
            mats.map((x) =>
              btn(
                'Sell ' + x.name.toLowerCase() + ' (' + m[x.id] + '), ' + x.value + ' each',
                re(() => R.sellMat(V.S, x.id)),
              ),
            ),
          ),
        ]
      : []),
  ];
}
function openPack() {
  const d = R.depotHere(V.S);
  openModal('Pack', [
    el('p', {
      cls: 'note',
      text:
        'Load ' +
        f1(R.weight(V.S)) +
        ' of ' +
        f1(R.carryCap(V.S)) +
        '. Past half, you walk slower and tire faster. Anything you leave stays at this spot as a depot. Gear only works while worn: one weapon, armor, cloak, boots and pack, and two tools.',
    }),
    el('h3', { text: 'Stored at this spot' }),
    d && d.items.length
      ? el(
          'ul',
          { cls: 'items' },
          d.items.map((it) => itemRow(it, 'here')),
        )
      : el('p', { cls: 'note', text: 'No gear here.' }),
    el('ul', { cls: 'items' }, [resRow('water', 'Water (1 wt each)'), resRow('fuel', 'Fuel (0.5 wt each)')]),
    ...craftRows(),
    el('h3', { text: 'Carrying' }),
    V.S.player.items.length
      ? el(
          'ul',
          { cls: 'items' },
          V.S.player.items.map((it) => itemRow(it, 'me')),
        )
      : el('p', { cls: 'note', text: 'Nothing.' }),
  ]);
}
function openPact() {
  const g = R.godOf(V.S);
  openModal('The shrine of ' + g.name, [
    el('p', { text: g.terms }),
    el('p', { cls: 'note', text: 'A pact lasts until you die. It cannot be undone.' }),
    el('div', { cls: 'row' }, [
      btn(
        'Swear the pact',
        () => {
          closeModal();
          act(() => R.pact(V.S));
        },
        'primary',
      ),
      btn('Walk away', closeModal),
    ]),
  ]);
}
// The town's people, one at a time: section is 'elder', 'inn' or 'shop', matching where you are standing.
// Anyone else in town: what they say and what they offer, from R.serviceInfo.
// What was said while an action ran (the 'log' event), so a window can answer in place of the log behind it.
let heard = null;
R.on('log', (s, d) => heard && heard.push(d));
function listening(fn) {
  heard = [];
  try {
    act(fn);
    return heard;
  } finally {
    heard = null;
  }
}
// said: what the last choice brought, shown at the top. Once someone has gone on (a wayfarer met at a fire), their
// window stays open on what they said, with a button to go on, instead of doing nothing (C8.1).
// Someone at home or in the street (C11, rules/residents.js): the same window, on what they say.
function openPerson(id) {
  act(() => R.meet(V.S, id));
  openService(null, '', R.talkInfo, R.talkUse);
}
function openService(said, lastTitle, ask, use) {
  const info = (ask || R.serviceInfo)(V.S),
    words = (said || []).map((d) => el('p', { cls: 'said ' + (d.tone || ''), text: d.msg }));
  if (!info) {
    if (words.length) openModal(lastTitle || '', [...words, el('div', { cls: 'row' }, [btn('Go on', closeModal, 'primary')])]);
    else closeModal();
    return;
  }
  openModal(info.title, [
    info.note ? el('p', { cls: 'note', text: info.note }) : null,
    ...words,
    ...info.text.map((t) => el('p', { text: t })),
    info.options.some((o) => o.price) ? el('p', { cls: 'note', text: 'You have ' + V.S.player.coin + ' coin.' }) : null,
    el(
      'ul',
      { cls: 'items' },
      info.options.map((o) =>
        el('li', { cls: 'item' }, [
          el('div', null, [el('strong', { text: o.label }), o.note ? el('p', { text: o.note }) : null]),
          el('div', { cls: 'row' }, [
            o.off
              ? null
              : btn(
                  o.price ? o.price + ' coin' : o.go || 'Yes',
                  () => {
                    const said = listening(() => (use || R.useService)(V.S, o.id, o.arg));
                    if (!V.S.over) openService(said, info.title, ask, use);
                  },
                  'small' + (o.price && V.S.player.coin >= o.price ? ' sel' : ''),
                ),
          ]),
        ]),
      ),
    ),
  ]);
}
function openTown(section) {
  if (section.startsWith('person:')) return openPerson(section.slice(7));
  if (section === 'company') return openService(null, '', R.companyInfo, R.companyUse);
  if (section === 'caller') return openService(null, '', R.callerInfo, R.callerUse); // somebody at your door
  if (section === 'want') return openService(null, '', R.wantInfo, R.wantUse); // what a town lacks
  if (section === 'custom') return openService(null, '', R.customInfo, R.customUse); // a feast, a burial, a grave
  if (section === 'home') return R.homePage(), openService(null, '', R.homeInfo, R.homeUse); // commission 13
  if (!['elder', 'inn', 'shop'].includes(section)) return openService();
  const t = R.curTown(V.S);
  if (section === 'elder' && (!V.S.quest.told || t !== V.S.town)) act(() => R.talkElder(V.S));
  const p = V.S.player,
    T = R.C.town,
    race = R.byId(R.C.races, t.race).name.toLowerCase(),
    re = (fn) => () => {
      act(fn);
      if (!V.S.over) openTown(section);
    };
  const stock = t.stock.map((it) =>
    el('li', { cls: 'item' }, [
      el('div', null, [
        el('strong', { text: R.itemName(it) }),
        el('span', { cls: 'wt', text: f1(R.itemWeight(V.S, it)) + ' wt' }),
        el('p', { text: R.describeItem(V.S, it) }),
      ]),
      el('div', { cls: 'row' }, [
        btn(
          'Buy, ' + R.buyPrice(V.S, it),
          re(() => R.buy(V.S, it.id)),
          'small' + (p.coin >= R.buyPrice(V.S, it) ? ' sel' : ''),
        ),
      ]),
    ]),
  );
  const mine = p.items
    .filter((it) => R.sellPrice(it, V.S) > 0)
    .map((it) =>
      el('li', { cls: 'item' }, [
        el('div', null, [el('strong', { text: R.itemName(it) }), el('span', { cls: 'wt', text: it.eq ? 'worn' : '' })]),
        el('div', { cls: 'row' }, [
          it.known
            ? null
            : btn(
                'Appraise, ' + R.priceOf(V.S, 'appraisePrice'),
                re(() => R.appraise(V.S, it.id)),
              ),
          btn(
            'Sell, ' + R.sellPrice(it, V.S),
            re(() => R.sell(V.S, it.id)),
          ),
        ]),
      ]),
    );
  const coin = el('p', { cls: 'note', text: 'You have ' + p.coin + ' coin.' });
  if (section === 'elder')
    openModal(t.elder + ', elder of ' + t.name, [
      ...(t.speech.length
        ? t.speech.map((l) => el('p', { text: l }))
        : [el('p', { cls: 'note', text: 'An old ' + race + ' looks up from a table covered in maps.' })]),
      el('div', { cls: 'row' }, [
        btn(
          V.S.quest.told ? 'Ask what to do now' : 'Talk',
          re(() => R.talkElder(V.S)),
          'small',
        ),
      ]),
      ...R.plotChoices(V.S).map((o) =>
        el('div', { cls: 'row' }, [
          btn(
            o.label,
            re(() => R.choosePlot(V.S, o.plot, o.id)),
          ),
        ]),
      ),
    ]);
  else if (section === 'inn')
    openModal('The inn', [
      el('p', { text: 'A fire, a long table, and rooms upstairs.' }),
      coin,
      el('div', { cls: 'row' }, [
        btn(
          'A bed for the night, ' + R.priceOf(V.S, 'innPrice') + ' coin',
          re(() => R.inn(V.S)),
          'primary',
        ),
        el('span', { cls: 'note', text: 'Eight hours. Restores everything.' }),
      ]),
      // after hours the inn sells wood off its own pile, so nobody goes cold for a shut shop (C11)
      R.doorNow(V.S, t.id || 'town', 'shop') === 'shut'
        ? el('div', { cls: 'row' }, [
            btn(
              'Fuel, ' + R.priceOf(V.S, 'fuelPrice') + ' coin each (' + t.fuel + ' left)',
              re(() => R.buyFuel(V.S)),
            ),
            el('span', { cls: 'note', text: 'The shop is shut. The inn has wood.' }),
          ])
        : null,
      el('h3', { text: 'Work' }),
      el('p', { text: R.errandInfo(V.S).text }),
      el('div', { cls: 'row' }, [
        R.errandInfo(V.S).canAsk
          ? btn(
              'Ask about work',
              re(() => R.askErrand(V.S)),
            )
          : null,
        R.errandInfo(V.S).canClaim
          ? btn(
              'Claim your pay',
              re(() => R.claimErrand(V.S)),
              'primary',
            )
          : null,
      ]),
    ]);
  else
    openModal(t.merchant + "'s shop", [
      coin,
      el('div', { cls: 'row' }, [
        btn(
          'Fuel, ' + R.priceOf(V.S, 'fuelPrice') + ' coin each (' + t.fuel + ' left)',
          re(() => R.buyFuel(V.S)),
        ),
      ]),
      el('h3', { text: 'For sale' }),
      el('ul', { cls: 'items' }, stock),
      el('h3', { text: 'Your goods' }),
      mine.length ? el('ul', { cls: 'items' }, mine) : el('p', { cls: 'note', text: 'Nothing they would buy.' }),
      ...marketRows(t, re),
    ]);
}
// Going on in a world that has had its ending.
function stayHere() {
  if (!R.stayOn(V.S)) return;
  lock(false);
  closeModal();
  buildDynamic();
  render();
  save();
}
function openPage() {
  openModal('The page so far', [...pageBody(btn, R.lastPage(V.S)), el('div', { cls: 'row' }, [btn('Back', () => openMenu())])]);
}
function openPages() {
  openModal(
    'Worlds before this one',
    pages()
      .flatMap((q) => [
        el('h3', { text: 'Seed ' + q.seed + ', to day ' + q.day + (q.won ? ', ended well' : '') }),
        ...pageBody(btn, q),
      ])
      .concat(el('div', { cls: 'row' }, [btn('Back', () => openMenu())])),
  );
}
function showEnd() {
  // Super Feline Mode (C9): a win is a party
  if (V.S.over && V.S.over.won && R.themeOf(V.S) === 'feline')
    setTimeout(() => catSplash({ title: 'PURRFECT VICTORY', sub: 'The cats are pleased. Briefly.', ms: 5000 }), 300);
  const c = R.clock(V.S),
    won = V.S.over.won,
    left = R.livesLeft(V.S),
    who = R.charTitle(V.S.char),
    // (after the ending there is nothing left that has to be done)
    dist = V.S.after ? '' : ', with this still undone: ' + R.objective(V.S).text.toLowerCase(),
    lostTo = V.S.after
      ? 'No one is left to send. The world goes on without you, as it did before.'
      : 'No one is left to send, and this world is lost.';
  // the last page of it, and the ways on (commission 13)
  const page = pageBody(btn, R.lastPage(V.S));
  keepPage(V.S);
  const ways = el('div', { cls: 'row' }, [
    btn('New world', () => openNewWorld(), 'primary'),
    R.canStay(V.S) ? btn('Stay in this world', stayHere, 'primary') : null,
    btn('Same world again', () => start(V.S.seed, V.S.wander ? Object.assign({}, V.S.gen, { wander: 1 }) : undefined)),
  ]);
  if (won)
    openModal(
      V.S.over.ending ? R.byId(R.C.plots.kinds, V.S.over.plot).name + ': the end' : 'The ' + V.S.quest.relic + ' is home',
      [
        el('p', {
          text: V.S.over.ending || who + ' carried it to the ' + V.S.quest.dest + '.',
        }),
        ways,
        R.canStay(V.S) ? el('p', { cls: 'note', text: 'Stay, and the world goes on, and knows what you did in it.' }) : null,
        ...page,
      ],
    );
  else if (left > 0)
    openModal(
      V.S.over.cause === 'slain'
        ? 'Slain by ' + R.aOrAn(V.S.over.by)
        : { thirst: 'Dead of thirst', fever: 'Dead of fever', land: 'Taken by the land' }[V.S.over.cause] || 'Frozen',
      [
        el('p', { text: who + ' died on day ' + c.day + dist + '.' }),
        el('p', {
          text:
            'The world goes on. What was learned of ' +
            (V.S.known.civ ? R.civOf(V.S).name : 'its people') +
            ' is now common knowledge, camp and depots stay where they are, and the body lies with its goods, its purse and its map. ' +
            left +
            ' more ' +
            (left === 1 ? 'traveller' : 'travellers') +
            ' can be sent.',
        }),
        el('div', { cls: 'row' }, [
          btn('Send another traveller', () => openCreate(true), 'primary'),
          btn('Abandon this world', () => start(randomSeed())),
        ]),
      ],
    );
  else
    openModal(V.S.after ? 'The last of them' : 'The beacon goes dark', [
      el('p', { text: who + ' died on day ' + c.day + dist + '. ' + lostTo }),
      el('div', { cls: 'row' }, [btn('New world', () => openNewWorld(), 'primary')]),
      ...page,
    ]);
  lock(true);
}
const MAPC = {
  shadow: '#1d2430',
  landing: '#e0a84a',
  skyway: '#e0a84a',
  trader: '#3a6a9a',
  seaplace: '#7fd0e0',
  wayfarer: '#f0a040',
  door: '#b48ce0',
  throne: '#c0612f',
  cellar: '#3b332c',
  spring: '#2f7fb5',
  cave: '#3b332c',
  ruin: '#7b4a8c',
  cache: '#8a6a1f',
  slab: '#e8dcc0',
  shrine: '#b8443c',
  well: '#2f7fb5',
  beacon: '#d98a1c',
  town: '#f2e2a0',
  vault: '#15171c',
  exit: '#e0a84a',
  stairsUp: '#e0a84a',
  stairsDown: '#e0a84a',
  elder: '#b8443c',
  inn: '#8a6a1f',
  shop: '#2f7fb5',
  hamlet: '#d8c9a0',
  trap: '#e0302a',
  den: '#5a2a22',
  camp: '#c0612f',
  lost: '#e8d27a',
  stone: '#111111',
  herbs: '#6fae4f',
  siege: '#c0612f',
  shelter: '#a07a4a',
};
const INDOOR_COLS = { 6: '#3a3631', 7: '#9a948a', 8: '#9cc4ec' };
// The map screen. Indoors: the town or the level you are on. Outdoors: the whole world as one continuous map, drawn from
// every region you have seen, centred on you; it wraps around like the world. Drag to pan, + and - to zoom.
const mapView = { zoom: 54, dx: 0, dy: 0 }; // tiles across the canvas, and how far it has been panned from you
// For a wanderer: straight to any town one has been to (rules/wander.js)
function goTo() {
  if (!R.wandering(V.S)) return null;
  const towns = R.roadsHome(V.S);
  if (!towns.length) return el('p', { cls: 'note', text: 'Every town you have been to will be offered here, one tap away.' });
  return el(
    'div',
    { cls: 'row', id: 'go-to' },
    [el('span', { cls: 'note', text: 'Go straight to' })].concat(
      towns.map((t) =>
        btn(t.name, () => {
          closeModal();
          act(() => R.goToTown(V.S, t.id));
        }),
      ),
    ),
  );
}
function openMap() {
  const rec = R.areaRec(V.S),
    indoor = R.indoors(V.S);
  if (!indoor) return openWorldMap();
  const cv = el('canvas', { id: 'mapcv', 'aria-label': 'Your map so far' });
  openModal(rec.kind === 'town' ? R.curTown(V.S).name : R.levelTitle(V.S), [
    goTo(),
    cv,
    el('p', {
      cls: 'note',
      text:
        rec.kind === 'town'
          ? "White dot: you. Red: the elder's hall. Brown: the inn. Blue: the shop. Gold: a gate."
          : 'Only what your light has shown you. White dot: you. Gold: stairs and the way out. Black dot: something left lying. Red: a trap. Red dot: a creature you can see. Gold ring: where your goal leads next.',
    }),
  ]);
  const css = cv.clientWidth,
    dpr = window.devicePixelRatio || 1;
  cv.width = cv.height = Math.round(css * dpr);
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ts = css / R.W;
  g.fillStyle = '#10151d';
  g.fillRect(0, 0, css, css);
  for (let y = 0; y < R.H; y++)
    for (let x = 0; x < R.W; x++) {
      const i = y * R.W + x;
      if (!V.S.seen[i]) continue;
      g.fillStyle = INDOOR_COLS[V.S.terrain[i]] || '#9a948a';
      g.fillRect(x * ts, y * ts, ts + 0.5, ts + 0.5);
      const st = V.S.sites[i];
      if (st && MAPC[st.kind]) {
        g.fillStyle = MAPC[st.kind];
        g.fillRect(x * ts - 1, y * ts - 1, ts + 2, ts + 2);
      }
      if (V.S.depots[i]) {
        g.fillStyle = '#000';
        g.beginPath();
        g.arc((x + 0.5) * ts, (y + 0.5) * ts, ts * 0.3, 0, 7);
        g.fill();
      }
    }
  for (const c of R.living(V.S))
    if (c.seen && Math.max(Math.abs(c.x - V.S.player.x), Math.abs(c.y - V.S.player.y)) <= 4) {
      g.fillStyle = dotOf(c);
      g.beginPath();
      g.arc((c.x + 0.5) * ts, (c.y + 0.5) * ts, 4, 0, 7);
      g.fill();
    }
  const gm = R.goalMark(V.S);
  if (gm) goalAt(g, (gm.x + 0.5) * ts, (gm.y + 0.5) * ts);
  youAt(g, ((P.x + G.half) / G.ts) * ts, ((P.z + G.half) / G.ts) * ts);
}
// A creature on the map: red, or the colour of dry grass if it means no harm (C12).
const dotOf = (c) => (c.game && !R.kindFor(V.S, c).whys.territorial ? '#e8d8a0' : '#e0302a');
// Your home on the map: a lit house. A place you have moved out of: a dark one.
function houseAt(g, x, y, dark) {
  g.beginPath();
  g.moveTo(x - 9, y - 1);
  g.lineTo(x, y - 10);
  g.lineTo(x + 9, y - 1);
  g.lineTo(x + 6, y - 1);
  g.lineTo(x + 6, y + 8);
  g.lineTo(x - 6, y + 8);
  g.lineTo(x - 6, y - 1);
  g.closePath();
  g.lineWidth = 2;
  g.strokeStyle = '#141a22';
  g.fillStyle = dark ? '#6a6460' : '#c8683a';
  g.stroke();
  g.fill();
  g.fillStyle = dark ? '#2a2e38' : '#ffd880';
  g.fillRect(x - 2.5, y + 0.5, 5, 5);
}
// The next place the goal line points to: a gold ring.
function goalAt(g, px, py) {
  g.beginPath();
  g.arc(px, py, 9, 0, 7);
  g.lineWidth = 3;
  g.strokeStyle = '#ffd24a';
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = '#141a22';
  g.beginPath();
  g.arc(px, py, 11, 0, 7);
  g.stroke();
}
function youAt(g, px, py) {
  if (R.themeOf(V.S) === 'feline') {
    // C9: you are a paw print on the map, pointing the way you face
    g.save();
    g.translate(px, py);
    g.rotate(-P.yaw);
    g.lineWidth = 1.5;
    g.strokeStyle = '#141a22';
    drawPaw(g, 0, 0, 9, 0, '#ff8ac0');
    g.restore();
    return;
  }
  g.beginPath();
  g.arc(px, py, 4.5, 0, 7);
  g.fillStyle = '#fff';
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = '#141a22';
  g.stroke();
  g.beginPath();
  g.moveTo(px, py);
  g.lineTo(px - Math.sin(P.yaw) * 12, py - Math.cos(P.yaw) * 12);
  g.strokeStyle = '#fff';
  g.stroke();
}
function openWorldMap() {
  const cv = el('canvas', { id: 'worldcv', 'aria-label': 'Your map of the world so far' });
  cv.style.touchAction = 'none';
  const zoom = (f) => () => {
    mapView.zoom = Math.max(18, Math.min(V.S.world.cols * R.W * 1.5, Math.round(mapView.zoom * f)));
    drawWorldMap(cv);
  };
  openModal('Map', [
    goTo(),
    cv,
    el('div', { cls: 'row' }, [
      btn('+', zoom(1 / 1.5)),
      btn('-', zoom(1.5)),
      btn('Centre on me', () => {
        mapView.dx = mapView.dy = 0;
        drawWorldMap(cv);
      }),
    ]),
    el('p', {
      cls: 'note',
      text:
        (V.S.godMode ? 'God mode: tap anywhere to go there. ' : '') +
        'The world as you have seen it. Drag to look around; it wraps around, like the world. White dot: you. Gold: camp and the well. Blue: water. Grey: paved road. Purple: ruin. Dark: cave. Red: shrine. Orange: beacon. Pale yellow: town. Black square: the locked place. Black dot: something left lying. Red dot: a creature you can see. White arrow: prints you have read, and the way they went. Gold ring: where your goal leads next, and, smaller, something great you have seen. Orange triangle: bad ground you know of. Blue ring: somebody you mean to find.' +
        (R.believed(V.S) ? ' You are not sure where you are: somewhere inside the dashed ring. ' + R.C.astray.note : ''),
    }),
  ]);
  // drag to pan
  let drag = null;
  cv.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, dx: mapView.dx, dy: mapView.dy };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const ts = cv.clientWidth / mapView.zoom;
    mapView.dx = drag.dx - (e.clientX - drag.x) / ts;
    mapView.dy = drag.dy - (e.clientY - drag.y) / ts;
    drawWorldMap(cv);
  });
  cv.addEventListener('pointerup', (e) => {
    // in god mode a tap (not a drag) jumps to the tapped place
    const tap = drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6;
    drag = null;
    if (!tap || !V.S.godMode || !mapView.last) return;
    const r = cv.getBoundingClientRect(),
      L = mapView.last;
    act(() => R.jumpMap(V.S, L.x0 + (e.clientX - r.left) / L.ts, L.y0 + (e.clientY - r.top) / L.ts));
    closeModal();
  });
  drawWorldMap(cv);
}
function drawWorldMap(cv) {
  cv.style.width = '100%';
  cv.style.display = 'block';
  const css = cv.clientWidth || 300;
  cv.style.height = css + 'px';
  const S = V.S,
    w = S.world,
    WW = w.cols * R.W,
    HH = w.rows * R.H,
    dpr = window.devicePixelRatio || 1,
    n = mapView.zoom,
    ts = css / n,
    wrapN = (v, m) => ((v % m) + m) % m;
  cv.width = cv.height = Math.round(css * dpr);
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#10151d';
  g.fillRect(0, 0, css, css);
  // where you are, in world tiles from the home region's corner, and the corner of the window
  const wp = R.worldPos(S),
    fx = R.inOverworld(S) ? (P.x + G.half) / G.ts - S.player.x : 0.5,
    fy = R.inOverworld(S) ? (P.z + G.half) / G.ts - S.player.y : 0.5,
    lost = R.believed(S), // you are drawn where you think you are (C12)
    offX = lost ? lost.dx : 0,
    offY = lost ? lost.dy : 0,
    youX = wp.x + fx + offX,
    youY = wp.y + fy + offY,
    x0 = youX + mapView.dx - n / 2,
    y0 = youY + mapView.dy - n / 2;
  mapView.last = { x0, y0, ts };
  const regions = {};
  const regionAt = (gx, gy) => {
    const rx = Math.floor(gx / R.W),
      ry = Math.floor(gy / R.H),
      cx = wrapN(w.home.cx + rx, w.cols),
      cy = wrapN(w.home.cy + ry, w.rows),
      id = R.regionId(S, cx, cy);
    if (!(id in regions)) {
      const rec = S.areas[id],
        m = rec ? R.mapOf(S, id) : null;
      regions[id] =
        m && m.terrain ? { m, cols: R.byId(R.C.biomes, rec.biome).colors, id, seen: lost && R.seenThen(S, id) } : null; // what you have seen since is not on it yet
    }
    return { r: regions[id], x: gx - rx * R.W, y: gy - ry * R.H };
  };
  for (let sy = Math.floor(y0); sy < y0 + n + 1; sy++)
    for (let sx = Math.floor(x0); sx < x0 + n + 1; sx++) {
      const { r, x, y } = regionAt(sx, sy);
      if (!r) continue;
      const i = y * R.W + x,
        m = r.m;
      if (!(r.seen || m.seen)[i]) continue;
      const px = (sx - x0) * ts,
        py = (sy - y0) * ts;
      g.fillStyle = m.terrain[i] === R.DEEP ? '#1d4e78' : r.cols[m.terrain[i]] || '#555';
      g.fillRect(px, py, ts + 0.6, ts + 0.6);
      if (m.road[i]) {
        g.fillStyle = '#8c8a86';
        g.fillRect(px + ts * 0.25, py + ts * 0.25, ts * 0.5, ts * 0.5);
      }
      const wonder = r.id && S.areas[r.id] && R.marksOf(S, r.id)[i];
      if (wonder && wonder.kind === 'wonder') {
        // (commission 17) a wonder that has been seen: a gold ring, larger than any place
        g.strokeStyle = '#f4c84a';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(px + ts / 2, py + ts / 2, Math.max(ts * 0.9, 5), 0, 7);
        g.stroke();
      }
      const st = m.sites[i];
      if (st && MAPC[st.kind]) {
        const big = Math.max(ts + 2, 5);
        g.fillStyle = st.kind === 'spring' && st.known && st.foul ? '#6f6a35' : MAPC[st.kind];
        g.fillRect(px + ts / 2 - big / 2, py + ts / 2 - big / 2, big, big);
      }
      if (m.depots[i] && !(S.camp && S.camp.area === r.id && S.camp.i === i)) {
        g.fillStyle = '#000';
        g.beginPath();
        g.arc(px + ts / 2, py + ts / 2, Math.max(1.5, ts * 0.3), 0, 7);
        g.fill();
      }
      if (S.camp && S.camp.area === r.id && S.camp.i === i) {
        g.fillStyle = '#e0a84a';
        g.beginPath();
        g.moveTo(px + ts / 2 - 6, py + ts + 2);
        g.lineTo(px + ts / 2, py - 6);
        g.lineTo(px + ts / 2 + 6, py + ts + 2);
        g.closePath();
        g.fill();
      }
    }
  // home (commission 13): a small house with a light in it, on whatever map, seen or not
  if (!S.realm)
    for (const h of R.placesOf(S).slice().reverse()) {
      const at = R.homeSpot(S, h);
      houseAt(g, wrapN(at.x + 0.5 - x0, WW) * ts, wrapN(at.y + 0.5 - y0, HH) * ts, !R.livesIn(S, h));
    }
  // creatures you can see, near you
  if (R.inOverworld(S))
    for (const c of R.living(S))
      if (c.seen && Math.max(Math.abs(c.x - S.player.x), Math.abs(c.y - S.player.y)) <= 4) {
        g.fillStyle = dotOf(c);
        g.beginPath();
        g.arc((wp.x + offX + c.x - S.player.x + 0.5 - x0) * ts, (wp.y + offY + c.y - S.player.y + 0.5 - y0) * ts, 4, 0, 7);
        g.fill();
      }
  // the prints you have read (C12): a small arrow the way each went, fading with age
  for (const q of R.peekWild(S).marks) {
    const rec = S.areas[q.a];
    if (!rec || rec.cx === undefined) continue;
    const mx = wrapN((rec.cx - w.home.cx) * R.W + q.x + 0.5 - x0, WW),
      my = wrapN((rec.cy - w.home.cy) * R.H + q.y + 0.5 - y0, HH);
    if (mx > n || my > n) continue;
    g.save();
    g.globalAlpha = S.time - q.t < 36 * 60 ? 1 : 0.45;
    g.translate(mx * ts, my * ts);
    g.rotate(((q.dir < 0 ? 0 : q.dir) * Math.PI) / 4);
    g.beginPath();
    g.moveTo(7, 0);
    g.lineTo(-4, 4.5);
    g.lineTo(-2, 0);
    g.lineTo(-4, -4.5);
    g.closePath();
    g.fillStyle = '#f4efe2';
    g.fill();
    g.strokeStyle = '#3a1f14';
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
  }
  // bad ground you know of, and a camp somebody waits at or a thief sits at (C12)
  const onMap = (id, x, y) => {
    const rec = S.areas[id];
    if (!rec || rec.cx === undefined) return null;
    const mx = wrapN((rec.cx - w.home.cx) * R.W + x + 0.5 - x0, WW),
      my = wrapN((rec.cy - w.home.cy) * R.H + y + 0.5 - y0, HH);
    return mx > n || my > n ? null : [mx * ts, my * ts];
  };
  for (const k in (S.haz && S.haz.seen) || {}) {
    if (S.haz.way[k]) continue;
    const [id, i] = k.split(':'),
      q = onMap(id, i % R.W, Math.floor(i / R.W));
    if (q) mapGlyph(g, q[0], q[1], Math.max(3.5, ts * 0.42));
  }
  const due = R.planMark(S),
    dq = due && onMap(due.area, due.x, due.y);
  if (dq) {
    g.beginPath();
    g.arc(dq[0], dq[1], 8, 0, 7);
    g.lineWidth = 3;
    g.strokeStyle = '#7fe0e8';
    g.stroke();
  }
  // where the goal line points, a ring (it may be in another region: in your region's frame it lies off its edges)
  const gm = R.inOverworld(S) ? R.goalMark(S) : null;
  if (gm) {
    let gx = wrapN(wp.x + gm.x - S.player.x + 0.5 - x0, WW),
      gy = wrapN(wp.y + gm.y - S.player.y + 0.5 - y0, HH);
    if (gx > n + 1) gx -= WW;
    if (gy > n + 1) gy -= HH;
    // off the window: pinned to its edge, on the line from you toward it, so it still shows the way
    const cx = n / 2 - mapView.dx,
      cy = n / 2 - mapView.dy,
      m = 1.2;
    if (gx < m || gy < m || gx > n - m || gy > n - m) {
      const dx = gx - cx,
        dy = gy - cy,
        k = Math.min(
          Math.abs((dx > 0 ? n - m - cx : m - cx) / (dx || 1e-9)),
          Math.abs((dy > 0 ? n - m - cy : m - cy) / (dy || 1e-9)),
          1,
        );
      gx = cx + dx * k;
      gy = cy + dy * k;
    }
    goalAt(g, gx * ts, gy * ts);
  }
  // you, wherever the window has been panned to (the world wraps, so find the copy of you that is in view)
  let ux = wrapN(youX - x0, WW),
    uy = wrapN(youY - y0, HH);
  if (ux > n + 1) ux -= WW;
  if (uy > n + 1) uy -= HH;
  if (lost) {
    // somewhere in here
    g.beginPath();
    g.arc(ux * ts, uy * ts, lost.r * ts, 0, 7);
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fill();
    g.setLineDash([5, 5]);
    g.lineWidth = 2;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.setLineDash([]);
  }
  youAt(g, ux * ts, uy * ts);
}
// God mode and the list of places it can jump to (Tinker panel). A world that has used it is marked for good.
function godPanel() {
  const cb = el('input', { type: 'checkbox', id: 'god-mode' });
  cb.checked = !!V.S.godMode;
  cb.addEventListener('change', () => {
    act(() => R.setGodMode(V.S, cb.checked));
    openMenu();
  });
  const out = [
    el('ul', { cls: 'items' }, [
      el('li', { cls: 'item' }, [
        el('label', {
          for: 'god-mode',
          text: 'God mode: unseen, unhurt, tireless; walk through anything, fly, breathe water, open any door',
        }),
        cb,
      ]),
    ]),
  ];
  if (V.S.cheated && !V.S.godMode)
    out.push(el('p', { cls: 'note', text: 'This world has used god mode, and says so at the end.' }));
  if (V.S.godMode) {
    const list = R.places(V.S),
      groups = [...new Set(list.map((p) => p.group))],
      sel = el(
        'select',
        { id: 'jump-to', 'aria-label': 'Place to jump to' },
        groups.map((g) =>
          el(
            'optgroup',
            { label: g },
            list.filter((p) => p.group === g).map((p) => el('option', { value: p.id, text: p.label })),
          ),
        ),
      );
    out.push(
      el('div', { cls: 'row' }, [
        sel,
        btn(
          'Go there',
          () => {
            act(() => R.jumpTo(V.S, sel.value));
            closeModal();
          },
          'primary',
        ),
      ]),
      el('p', { cls: 'note', text: 'Or open the map and tap anywhere.' }),
    );
  }
  return el('div', null, out);
}
/* The new world screen: a seed, and the world settings folded away underneath (content/worldset.js), so an ordinary
   new world is one tap. The choices are remembered for the next new world on this page. */
let lastSet = {};
function openNewWorld() {
  const M = R.C.worldSet.menus,
    D = R.C.worldSet.defaults,
    cur = (k) => (lastSet[k] !== undefined ? lastSet[k] : D[k]),
    seedIn = el('input', { type: 'number', id: 'nw-seed', value: randomSeed(), inputmode: 'numeric', 'aria-label': 'Seed' }),
    fields = {};
  const choose = (key, label, list, val) => {
    const sel = el(
      'select',
      { id: 'nw-' + key },
      list.map(([v, txt]) => {
        const o = el('option', { value: String(v), text: txt });
        if (String(v) === String(val)) o.setAttribute('selected', 'selected');
        return o;
      }),
    );
    fields[key] = sel;
    return el('li', { cls: 'item' }, [el('label', { for: 'nw-' + key, text: label }), sel]);
  };
  const many = (key, label, list) => {
    const sel = el(
      'select',
      { id: 'nw-' + key, multiple: 'multiple', size: '5' },
      list.map((e) => el('option', { value: e.id, text: e.name })),
    );
    for (const o of sel.options) if ((lastSet[key] || []).includes(o.value)) o.selected = true;
    fields[key] = sel;
    return el('li', { cls: 'item' }, [el('label', { for: 'nw-' + key, text: label }), sel]);
  };
  const count = (key, label) => {
    const inp = el('input', { type: 'number', id: 'nw-' + key, min: '0', max: '40', value: String(cur(key) || 0) });
    fields[key] = inp;
    return el('li', { cls: 'item' }, [el('label', { for: 'nw-' + key, text: label }), inp]);
  };
  const troubles = [['', 'Rolled']].concat(R.C.plots.kinds.filter((k) => k.main).map((k) => [k.id, k.name]));
  const FK = R.C.folk,
    peoples = [['', 'Rolled']]
      .concat(FK.cultures.map((c) => [c.id, c.ours]))
      .concat(
        FK.cultures.flatMap((a) =>
          FK.cultures
            .filter((b) => b !== a)
            .map((b) => [a.id + '*' + b.id, 'Mixed: ' + a.ours + ' (shapes, or the first) and ' + b.ours]),
        ),
      ),
    lands = [['', 'Rolled']].concat(Object.keys(FK.lands).map((k) => [k, FK.lands[k].name.replace(/^t/, 'T')]));
  const details = el('details', { id: 'nw-more' }, [
    el('summary', { text: 'World settings' }),
    el('p', { cls: 'note', text: 'Leave these alone for an ordinary world. Hold Ctrl (or long-press) to pick several peoples.' }),
    el('ul', { cls: 'items' }, [
      choose('size', 'Size', M.size, lastSet.size || ''),
      many('races', 'Races that may appear (none picked: any)', R.C.races),
      count('nRaces', 'How many races (0: rolled)'),
      many('classes', 'Classes that may appear (none picked: any)', R.C.classes),
      count('nClasses', 'How many classes (0: rolled)'),
      choose('towns', 'Other towns', M.towns, cur('towns')),
      choose('dungeons', 'Dungeons', M.dungeons, cur('dungeons')),
      choose('depth', 'How deep they go', M.depth, cur('depth')),
      choose('sky', 'Places in the sky', M.sky, cur('sky')),
      choose('sea', 'A sea', M.sea, cur('sea')),
      choose('doors', 'Doors to other worlds', M.doors, cur('doors')),
      choose('maxDoors', 'How many doors', M.maxDoors, cur('maxDoors')),
      choose('trouble', 'The great trouble', troubles, cur('trouble')),
      choose('folk', 'The peoples of its towns', peoples, cur('folk')),
      choose(
        'how',
        'How two of them met, where they are mixed',
        [
          ['', 'They married'],
          ['conquest', "One took the other's town"],
          ['trade', 'At a market'],
          ['ruins', 'One lives in what the other left'],
        ],
        cur('how'),
      ),
      choose(
        'cond',
        'What has befallen them',
        [
          ['', 'Rolled'],
          ['none', 'Nothing'],
        ].concat(R.C.conditions.list.map((c) => [c.id, c.name])),
        cur('cond'),
      ),
      choose('palette', 'Their colours', [['', 'Rolled']].concat(R.C.folk.palettes.map((p) => [p.id, p.name])), cur('palette')),
      choose('land', 'The land', lands, cur('land')),
      choose('odd', 'A town where it ought not to be', M.odd, cur('odd')),
    ]),
  ]);
  // the two ways to play, side by side (commission 17)
  const ways = Object.entries(Object.assign({}, R.C.wander.choice, { tour: R.C.tour })).map(([k, w]) => {
      const b = el('button', { type: 'button', id: 'nw-way-' + k, cls: 'way', on: () => pick(k) }, [
        el('strong', { text: w.name }),
        el('span', { text: w.text }),
      ]);
      return [k, b];
    }),
    pick = (k) => {
      wander = k !== 'ordinary';
      tour = k === 'tour';
      for (const [id, b] of ways) b.classList.toggle('sel', id === k), b.setAttribute('aria-pressed', String(id === k));
    };
  let wander = !!lastSet.wander,
    tour = !!lastSet.tour;
  pick(tour ? 'tour' : wander ? 'wander' : 'ordinary');
  const felineIn = el('input', { type: 'checkbox', id: 'nw-feline' });
  felineIn.checked = !!lastSet.feline;
  openModal('A new world', [
    el(
      'div',
      { cls: 'ways' },
      ways.map(([, b]) => b),
    ),
    el('div', { cls: 'row' }, [el('label', { for: 'nw-seed', text: 'Seed' }), seedIn]),
    el('div', { cls: 'row' }, [el('label', { for: 'nw-feline', text: 'Super Feline Mode (everything is cats)' }), felineIn]),
    details,
    el('div', { cls: 'row' }, [
      btn(
        'Make this world',
        () => {
          const set = {};
          for (const k in fields) {
            const f = fields[k];
            if (f.multiple) set[k] = [...f.options].filter((o) => o.selected).map((o) => o.value);
            else set[k] = f.value !== '' && !isNaN(f.value) ? parseFloat(f.value) : f.value; // (a number, or the id of something)
          }
          set.feline = felineIn.checked;
          if (wander) set.wander = 1;
          if (tour) set.tour = 1;
          lastSet = set;
          start(parseInt(seedIn.value, 10) || 1, set);
        },
        'primary',
      ),
      V.S && !V.S.over ? btn('Back', () => openMenu()) : null,
    ]),
  ]);
}
function openMenu() {
  const sw = el(
    'ul',
    { cls: 'items' },
    R.SWITCHES.map(([id, label]) => {
      const cb = el('input', { type: 'checkbox', id: 'sw-' + id });
      cb.checked = !V.S.off[id];
      cb.addEventListener('change', () => {
        V.S.off[id] = !cb.checked;
        render();
        save();
      });
      return el('li', { cls: 'item' }, [el('label', { for: 'sw-' + id, text: label }), cb]);
    }),
  );
  const tune = (obj, key, label, min, max, step) => {
    const out = el('span', { cls: 'wt', text: String(obj[key]) }),
      r = el('input', { type: 'range', id: 'tn-' + key, min, max, step, value: obj[key] });
    r.addEventListener('input', () => {
      obj[key] = parseFloat(r.value);
      out.textContent = r.value;
      render();
      save();
    });
    return el('li', { cls: 'item tune' }, [el('label', { for: 'tn-' + key, text: label }), out, r]);
  };
  const seedIn = el('input', { type: 'number', id: 'seed-in', value: V.S.seed, inputmode: 'numeric' });
  openModal('Menu', [
    el('h3', { text: 'How to play' }),
    el('p', {
      text: 'Your goal is on the top panel, with a direction when you know one. It begins with finding the town, whose smoke you can see from far off. Phone: left thumb walks, right thumb looks. Computer: W A S D to walk, drag the view or use Q and E to turn.',
    }),
    el('p', {
      text: 'If you would rather look at things than look out for them, choose Wandering when you make a world, or turn this one to it under Settings: nothing harms you, nothing is late, and the map takes you straight to any town you have been to.',
    }),
    el('p', {
      text: 'Some buildings can be climbed. Walk at a stair and you go up it; there is no button. The greatest building of a town may have a gallery, and a roof with the whole country under it.',
    }),
    el('p', {
      text: 'What you come near, you draw: the Notebook has a sketchbook in it. The camera button makes a picture of what is before you, at any hour you like, to keep. A bench can be sat on. It is a good thing to do now and then.',
    }),
    el('p', {
      text: "Time only passes when you walk or act, so stop whenever you want to think. Creatures are rare and usually visible before they reach you; a fight is turn by turn, and fleeing is often the right call. A creature's eyes tell its temper: red hunts you, orange guards its ground, yellow keeps to itself. So do its ears and its tail: laid flat is a warning, a tail tucked under is fear, and ears up with the tail going is only curiosity. Water drains as you travel. Cold drains warmth at night and in storms. Stamina keeps you alive when either runs out.",
    }),
    el('p', {
      text: 'Creatures have days of their own: they sleep, graze or hunt, and go to water. Their prints on the ground show where they went and how long ago, and the wind in the top panel carries your smell away from you or to them. When you meet one, the large words say what it is about to do. Pick an answer: if it works, that does not happen. Backing away, food, fire, noise, a tree or a stream can end a meeting as well as a blow can, and teach you as much. No two kinds mind the same things, and every class has a way of its own: yours is under Traveller, further down.',
    }),
    el('p', {
      text: 'Most of what lives here means you no harm. The prints of a herd lead to water, and hunters follow herds. Birds wheel where something was killed, and shout when anything moves, you as well. Go up to a grazing creature with the wind in your face, slowly, and stop when its head comes up; it may come to know you.',
    }),
    el('p', {
      text: 'The first days are about water. After that you will have learned a good deal about it (your Notebook lists what), and the road finds other things to do. All of them can be seen coming: dark ice, shining ground, a scarred slope, a river that turns brown, smoke that leans your way, a cough, a print laid over your own. When one has you, stop and read: every button says how likely it is, what fails makes the next try harder, and there is always more than one way out.',
    }),
    el('p', {
      text: 'In fog, in a storm or deep among trees you can lose your way. The map then shows where you think you are, inside a broken ring, and the goal has no direction. Stop, wait, look about you, follow your own steps back, or go on until you meet a road, a river or a place you know.',
    }),
    el('p', {
      text: 'You cannot carry enough water to cross in one go. Look for green ground and blue pools, search ruins and caves, leave water and fuel as depots from the Pack screen, and move your camp forward to a cave or ruin.',
    }),
    el('p', {
      text: 'You can live somewhere. Rest or look about you on any sensible ground and you can make a home there, a piece at a time, from what you bring back. The land says what a place is good and bad for. Its light shows from far off after dark, a night in it makes the next day easier, and the garden grows only while you are gone. You can move, and keep the old place. Whoever comes after you finds it all as you left it.',
    }),
    el('p', {
      text: 'Some townspeople will come with you for a few days if you ask them: they know the way, or creatures, or water, or old walls, or how to mend a bite, or songs. They drink half of what you do, they have opinions about how you go on, and they can be hurt: see to it soon. One who thinks well of you may come to live at your home.',
    }),
    el('p', {
      text: 'A mule from a stable walks behind you and carries 10. It drinks wherever there is sweet water, and it notices bad ground before you do. A cart carries far more, but only does well on the flat; at a workbench of your own you can make one, or a sledge where there is snow, or something with a sail where it is flat and hot. A stable at home rests the mule, and a beast that follows you may move in.',
    }),
    el('p', {
      text: 'A house with a light in it is noticed. When you come home there may be somebody at the door, with something to sell, or to ask, or to hide; a family may build beside you; a frost may be on its way. Nobody has to be answered, and nothing that happens there takes away what you made. Every shop will tell you what its town lacks and would pay for: often it is made in a town you have been in.',
    }),
    el('p', {
      text: 'When the great trouble is over you can begin a new world, or stay in this one, which will remember what you did. Menu shows the page of your world so far, made from what really happened in it, to copy and keep.',
    }),
    el('p', {
      text: 'The ground matters. Each land has its own woods, watercourses and odd terrain: some shelter you, some give water or fuel, some are fast and some are punishing. The line under the meters says what you are standing on.',
    }),
    el('p', {
      text: 'There is more than the land. Stairs in caves, ruins and town cellars go down into dungeons, harder and richer the deeper you go; they are dark, so bring a light. Something may float in the sky over a shadow with no cloud to cast it: you need a way to fly, and flying is quick but tiring, cold and grounded by storms. Deep water needs a boat or a way to breathe it. And rarely a door of old stone leads to another world. The goal line always points the next step of the way: a stair, a shadow, a door.',
    }),
    el('p', {
      text: 'The lost people cut signs over springs and doors, on ruins and on standing stones, and each sign is a word. Nobody will translate them all for you. Look at the carvings, open the Notebook, and guess from where a sign stands and what is drawn beside it. Read a line and you may find water, shelter or something left for you. A shut door of stone opens to whoever presses the pictures its line names, and a guardian has something it fears: if you have copied down what, you can try it in the fight.',
    }),
    el('p', {
      text: 'Each world has a few peoples in it, and each builds its towns its own way: you will soon know whose town it is from its roofs, long before you reach it, and from how it is laid out once you are in it. In some towns two of them have met: what you see tells you how, and everybody has an opinion. Each has its own clothes, its own rooms, and one thing it cares for more than is quite reasonable. Ask them about their ways, and when they are at it, join in. The land has its say too: look at what they put against the snow, the sun and the wind. What you know of them is in your Notebook.',
    }),
    el('p', {
      text: 'Now and then something has happened to a town, and it shows from the road: it was wrecked there, or is far from home, or has come into money, or has almost nobody left. The elder will tell you about it, and may have something to ask. Not everything that has happened to a town is told so readily. If something in one does not add up, look again, and at another hour.',
    }),
    el('p', {
      text: 'Every town has its market day, and two feasts of its own, turn about; people on the road will tell you where the next one is. There is a contest anyone may enter, and dancing after dark. People who like you may ask you to supper. They bury their dead too, each in their own way, and nobody minds if you stand with them.',
    }),
    el('p', {
      text: 'Townspeople keep hours. Shops shut in the evening; the inn never does, and you can knock for the elder or the healer. Walk up to anyone awake to talk. Come back, or bring something they like, and they will know you: some can tell you a sign or two, and a friend will find you a bed. What stands in their houses is theirs: the button says who is looking.',
    }),
    el('p', {
      text: 'Some townspeople live with the old writing and cannot read it: over a door, on a stone in a back room, in a song, on a family’s own things. Listen to what the town says of them. What they know can help you read, and what you have read can matter a great deal to them.',
    }),
    el('h3', { text: 'Goal' }),
    el('p', {
      text:
        ((o) => o.text + (o.dir && o.dir !== 'here' ? ', to the ' + o.dir : '') + '.')(R.objective(V.S)) +
        (V.S.quest.told
          ? ' ' +
            V.S.town.elder +
            ' of ' +
            V.S.town.name +
            ' told you: the ' +
            V.S.quest.relic +
            ' lies in the ' +
            V.S.quest.vault.name +
            ' and belongs at the ' +
            V.S.quest.dest +
            '.'
          : ' The town will know what this land needs.'),
    }),
    ...(() => {
      // the troubles you know of: the one on the top panel, and a button to follow another
      const known = R.plotsOf(V.S).filter((p) => (p.kind === 'relic' ? V.S.quest.told && !p.main : p.known));
      if (!known.length) return [];
      const cur = R.tracked(V.S);
      return [
        el('h3', { text: 'Troubles' }),
        el(
          'ul',
          { cls: 'items' },
          known.map((p) => {
            const k = R.byId(R.C.plots.kinds, p.kind),
              o = p.kind === 'relic' ? { text: k.text } : R.plotObjective(V.S, p);
            return el('li', { cls: 'item' }, [
              el('div', null, [
                el('strong', { text: k.name + (p.main ? ' (the great trouble)' : '') }),
                el('p', {
                  text: p.done
                    ? 'Done.'
                    : p.failed
                      ? 'Failed.'
                      : o.text + (o.dir && o.dir !== 'here' ? ', to the ' + o.dir : '') + '.',
                }),
              ]),
              !p.done && !p.failed && cur !== p
                ? btn('Follow', () => {
                    R.trackPlot(V.S, p.id);
                    render();
                    save();
                    openMenu();
                  })
                : el('span', { cls: 'wt', text: cur === p ? 'followed' : '' }),
            ]);
          }),
        ),
      ];
    })(),
    ...(() => {
      // what is left to do when it is over, and the page of this world so far (commission 13)
      const l = R.aims(V.S);
      return [
        V.S.after ? el('h3', { text: R.C.after.title }) : null,
        V.S.after && !l.length ? el('p', { text: R.C.after.none }) : null,
        l.length
          ? el(
              'ul',
              { cls: 'items' },
              l.map((a) =>
                el('li', { cls: 'item' }, [
                  el('div', null, [
                    el('strong', { text: a.name + (a.of > 1 ? ' (' + a.n + ' of ' + a.of + ')' : '') }),
                    el('p', { text: a.text }),
                  ]),
                  a.on
                    ? el('span', { cls: 'wt', text: 'followed' })
                    : btn('Follow', () => {
                        R.followAim(V.S, a.id);
                        render();
                        save();
                        openMenu();
                      }),
                ]),
              ),
            )
          : null,
        el('div', { cls: 'row' }, [
          btn('The page so far', () => openPage()),
          pages().length ? btn('Worlds before this one', () => openPages()) : null,
        ]),
      ];
    })(),
    el('h3', { text: 'Traveller' }),
    el('p', {
      text:
        R.charTitle(V.S.char) +
        ', traveller ' +
        V.S.travellers +
        ' of ' +
        V.S.tun.lives +
        '. ' +
        R.byId(R.C.races, V.S.char.race).text +
        ' ' +
        R.byId(R.C.classes, V.S.char.cls).text,
    }),
    el('p', {
      cls: 'note',
      text:
        'Level ' +
        V.S.player.level +
        ', ' +
        V.S.player.xp +
        ' of ' +
        R.xpFor(V.S.player.level) +
        ' experience. Experience comes from finding places, searching them, learning about the lost people, and winning fights. In a fight: ' +
        R.byId(R.C.classes, V.S.char.cls).fight,
    }),
    R.callingSays(V.S, V.S.char.cls)
      ? el('p', { cls: 'note', text: 'Meeting a creature: ' + R.callingSays(V.S, V.S.char.cls) })
      : null,
    el(
      'ul',
      { cls: 'items scores' },
      R.charSheet(V.S.char).map((a) =>
        el('li', { cls: 'item' }, [el('div', null, [el('strong', { text: a.name + ' ' + a.score }), el('p', { text: a.text })])]),
      ),
    ),
    el('h3', { text: 'Creatures met' }),
    el('p', {
      cls: 'note',
      text:
        V.S.species
          .filter((x) => x.met)
          .map(
            (x) =>
              x.name +
              ': ' +
              R.byId(R.C.creature.forms, x.form).text +
              ' ' +
              R.byId(R.C.creature.tempers, x.temper).text +
              (R.specialOf(V.S, x).text ? ' ' + R.specialOf(V.S, x).text : ''),
          )
          .concat(R.gameMet(V.S))
          .join(' ') || 'None yet. They are few, and you will usually see one before it reaches you.',
    }),
    el('h3', { text: 'This world' }),
    el('p', {
      text:
        R.biomeOf(V.S).name +
        '. ' +
        (V.S.known.god ? 'Shrine of ' + R.godOf(V.S).name + '.' : 'A god is worshipped somewhere here.') +
        ' Seed ' +
        V.S.seed +
        '.',
    }),
    el(
      'ul',
      { cls: 'items' },
      R.worldNotes(V.S).map((n) =>
        el('li', { cls: 'item' }, [el('div', null, [el('strong', { text: n.label }), el('p', { text: n.text })])]),
      ),
    ),
    el('p', {
      text: V.S.known.civ
        ? 'The people who lived here were ' + R.civOf(V.S).name + '. Each ruin you search teaches you more about them.'
        : 'A people lived here once. Search a ruin to learn who they were.',
    }),
    el(
      'ul',
      { cls: 'items' },
      R.civTraits(V.S).map((tr) =>
        el('li', { cls: 'item' }, [
          el('div', null, [
            el('strong', {
              text: tr.known
                ? tr.label
                : {
                    habit: 'What they built',
                    age: 'How long ago',
                    style: 'Who they were',
                    affinity: 'Their sign',
                    doom: 'How they ended',
                  }[tr.axis] + ': unknown',
            }),
            tr.known ? el('p', { text: tr.text }) : null,
          ]),
        ]),
      ),
    ),
    el('h3', { text: 'Codex' }),
    el('p', {
      cls: 'note',
      text: Object.keys(codex).length + ' of ' + codexTotal + ' traits of lost peoples understood, across all your runs.',
    }),
    el(
      'ul',
      { cls: 'items journal' },
      Object.keys(codex)
        .sort()
        .map((k) => {
          const [ax, id] = k.split(':'),
            tx = R.traitText(ax, id);
          return el('li', { text: tx.label + ': ' + tx.text });
        }),
    ),
    el('div', { cls: 'row' }, [
      btn('New world', () => openNewWorld(), 'primary'),
      seedIn,
      btn('Play this seed', () => start(parseInt(seedIn.value, 10) || 1)),
    ]),
    el('h3', { text: 'Journal' }),
    el(
      'ul',
      { cls: 'items journal' },
      V.S.log
        .slice(-12)
        .reverse()
        .map((l) => el('li', { cls: l.tone || '', text: l.msg })),
    ),
    el('h3', { text: 'Saved game' }),
    el('p', {
      cls: 'note',
      text: 'Your run saves itself in this browser. To move it to another device, copy it here and load it there.',
    }),
    (() => {
      const box = el('textarea', {
          id: 'save-text',
          rows: '3',
          placeholder: 'Paste a saved game here',
          'aria-label': 'Saved game text',
        }),
        msg = el('p', { cls: 'note', id: 'save-msg' });
      const copy = btn('Copy this run', () => {
        const txt = R.serialize(V.S);
        box.value = txt;
        try {
          navigator.clipboard.writeText(txt).then(
            () => (msg.textContent = 'Copied. Paste it into Menu on the other device.'),
            () => (msg.textContent = 'Copy the text in the box by hand.'),
          );
        } catch (e) {
          msg.textContent = 'Copy the text in the box by hand.';
        }
      });
      const loadIt = btn('Load the pasted run', () => {
        const res = R.deserialize(box.value.trim());
        if (res.error) {
          msg.textContent = res.error;
          return;
        }
        enter(res.state);
        if (V.S.over) showEnd();
      });
      return el('div', null, [box, el('div', { cls: 'row' }, [copy, loadIt]), msg]);
    })(),
    el('h3', { text: 'Settings' }),
    el('p', {
      cls: 'note',
      text: 'Graphics quality for this device. Low is the plainest; Medium and High add outlines, far hills, a painted grain and more. When the game runs slowly the picture gets a little less sharp by itself, and sharp again later; only if that is not enough does it go down a level, and then it says so. Smoothing of edges changes the next time the page is loaded.',
    }),
    el(
      'div',
      { cls: 'row' },
      ORDER.filter((k) => !QUALITY[k].hidden || SET.quality === k).map((k) =>
        btn(
          QUALITY[k].label + (SET.quality === k ? ' (now)' : ''),
          () => {
            if (SET.fell === QUALITY[k].label) SET.keep = k; // chosen again after the game lowered it: then it stays
            delete SET.fell;
            useQuality(k);
            openMenu();
          },
          SET.quality === k ? 'primary' : '',
        ),
      ),
    ),
    (() => {
      const cb = el('input', { type: 'checkbox', id: 'perf-meter' });
      cb.checked = !!SET.meter;
      cb.addEventListener('change', () => {
        SET.meter = cb.checked;
        saveSettings();
      });
      // fewer frames for a cooler phone and a longer battery (run.js)
      const bat = el('input', { type: 'checkbox', id: 'battery' });
      bat.checked = !!SET.battery;
      bat.addEventListener('change', () => {
        SET.battery = bat.checked;
        saveSettings();
      });
      return el('ul', { cls: 'items' }, [
        el('li', { cls: 'item' }, [el('label', { for: 'perf-meter', text: 'Show the performance meter' }), cb]),
        el('li', { cls: 'item' }, [el('label', { for: 'battery', text: 'Save battery: 30 frames a second' }), bat]),
      ]);
    })(),
    quietChoices(),
    // the benchmark (commission 14, benchmark.js)
    el('p', {
      cls: 'note',
      text:
        'The benchmark flies through fifteen fixed scenes at the level chosen above (now ' +
        Q.label +
        '), in a minute or two, and gives a report to copy. Your game waits, untouched. The long run goes on for ten minutes more, to see how a warm phone does.',
    }),
    el('div', { cls: 'row' }, [
      btn('Run the benchmark on ' + Q.label, () => benchmark(false)),
      btn('Long run', () => benchmark(true)),
    ]),
    // from a journey to wandering, for good (commission 17)
    R.wandering(V.S)
      ? null
      : (() => {
          const say = el('p', { cls: 'note', text: R.C.wander.settings }),
            yes = btn('Turn it, for good', () => {
              closeModal();
              act(() => R.turnToWandering(V.S));
            }),
            ask = btn('Turn this world to wandering', () => ask.replaceWith(yes));
          yes.id = 'wander-yes';
          ask.id = 'wander-ask';
          return el('div', null, [say, el('div', { cls: 'row' }, [ask])]);
        })(),
    // Super Feline Mode for this world (commission 9): words, faces, foes and sounds; the rules are untouched
    (() => {
      const cb = el('input', { type: 'checkbox', id: 'feline' });
      cb.checked = R.themeOf(V.S) === 'feline';
      cb.addEventListener('change', () => {
        R.setTheme(V.S, cb.checked ? 'feline' : null);
        save();
        render();
        openMenu();
      });
      // Andrew's cat songs: a full soundtrack, from files beside the page, fetched only when turned on (catsongs.js)
      const songs = el('input', { type: 'checkbox', id: 'cat-songs' }),
        note = el('p', { cls: 'note', id: 'cat-songs-note', 'data-notheme': '1', text: songsNote() }); // Andrew's titles stay his
      songs.checked = !!SET.catSongs;
      songs.addEventListener('change', () => {
        setCatSongs(songs.checked);
        if (songs.checked) loadList().then(() => (note.textContent = songsNote()));
      });
      if (SET.catSongs) loadList().then(() => (note.textContent = songsNote()));
      return el('ul', { cls: 'items' }, [
        el('li', { cls: 'item' }, [el('label', { for: 'feline', text: 'Super Feline Mode, for this world' }), cb]),
        R.themeOf(V.S) === 'feline'
          ? el('li', { cls: 'item' }, [
              el('div', null, [
                el('label', { for: 'cat-songs', text: "Andrew's cat songs (full soundtrack, loaded separately)" }),
                note,
              ]),
              songs,
            ])
          : null,
      ]);
    })(),
    // sound: music and effects volumes, and a mute (sound.js)
    (() => {
      const slider = (kind, label) => {
        const r = el('input', { type: 'range', id: 'vol-' + kind, min: '0', max: '1', step: '0.05', value: String(SET[kind]) });
        r.addEventListener('input', () => setVolume(kind, parseFloat(r.value)));
        return el('li', { cls: 'item tune' }, [el('label', { for: 'vol-' + kind, text: label }), r]);
      };
      const mute = el('input', { type: 'checkbox', id: 'vol-mute' });
      mute.checked = !!SET.mute;
      mute.addEventListener('change', () => setVolume('mute', mute.checked));
      return el('ul', { cls: 'items' }, [
        slider('music', 'Music'),
        slider('sfx', 'Sounds of the world'),
        el('li', { cls: 'item' }, [el('label', { for: 'vol-mute', text: 'Mute' }), mute]),
      ]);
    })(),
    // pieces of the look being tried out, each on or off for this device (quality.js), to compare
    LOOK_SWITCHES.length
      ? el(
          'ul',
          { cls: 'items' },
          LOOK_SWITCHES.map(([id, label]) => {
            const cb = el('input', { type: 'checkbox', id: 'look-' + id });
            cb.checked = lookOn(id);
            cb.addEventListener('change', () => {
              SET.off[id] = !cb.checked;
              saveSettings();
              guard('redrawing', () => {
                buildStatic();
                buildDynamic();
              });
              lookChanged(id);
            });
            return el('li', { cls: 'item' }, [el('label', { for: 'look-' + id, text: label }), cb]);
          }),
        )
      : null,
    el('h3', { text: 'Tinker' }),
    el('p', { cls: 'note', text: 'Change the numbers while you play.' }),
    godPanel(),
    errors.length || V.S.godMode
      ? el('div', { cls: 'row' }, [
          btn('Rescue: back to the well', () => {
            act(() => R.rescue(V.S));
            buildStatic();
            placePlayer();
            closeModal();
          }),
        ])
      : null,
    sw,
    el('ul', { cls: 'items' }, [
      tune(VIEW, 'speed', 'Walking speed (m/s)', 3, 16, 0.5),
      tune(V.S.tun, 'waterPerHour', 'Water used per hour', 0.2, 2, 0.1),
      tune(V.S.tun, 'coldScale', 'Cold strength', 0, 2, 0.1),
      tune(V.S.tun, 'staminaScale', 'Effort per step', 0.2, 2, 0.1),
      tune(V.S.tun, 'stormGap', 'Time between storms', 0.2, 3, 0.1),
      tune(V.S.tun, 'carryCap', 'Carry limit', 8, 40, 1),
      tune(V.S.tun, 'lives', 'Travellers per world', 1, 9, 1),
    ]),
    el('div', { cls: 'row' }, [
      btn('Reveal the whole map', () => {
        R.reveal(V.S, 18, 18, 60, true);
        save();
        openMap();
      }),
    ]),
    el('p', { cls: 'note', text: 'Far Beacon ' + (typeof GAME_VERSION === 'string' ? GAME_VERSION : '') }),
  ]);
}

/* ---------- input ---------- */
const cv = $('c'),
  look = (mx, my, k) => {
    P.yaw -= mx * k;
    P.pitch = clamp(P.pitch - my * k, -1.2, 1.2);
  };
document.addEventListener('keydown', (e) => {
  if (!$('modal').hidden) {
    if (e.key === 'Escape' && !V.locked) closeModal();
    return;
  }
  if (e.key === 'Escape' && V.pose) return unpose();
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    input.keys[k] = true;
    e.preventDefault();
  }
});
document.addEventListener('keyup', (e) => {
  input.keys[e.key.toLowerCase()] = false;
});
window.addEventListener('blur', () => {
  input.keys = {};
});
let dragging = false,
  lx = 0,
  ly = 0;
cv.addEventListener('mousedown', (e) => {
  dragging = true;
  lx = e.clientX;
  ly = e.clientY;
});
window.addEventListener('mouseup', () => {
  dragging = false;
});
window.addEventListener('mousemove', (e) => {
  if (dragging) {
    look(e.clientX - lx, e.clientY - ly, 0.005);
    lx = e.clientX;
    ly = e.clientY;
  }
});
let moveId = null,
  lookId = null,
  ox = 0,
  oy = 0,
  tlx = 0,
  tly = 0;
const stick = $('stick'),
  knob = $('knob');
cv.addEventListener(
  'touchstart',
  (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.clientX < window.innerWidth * 0.45 && moveId === null) {
        moveId = t.identifier;
        ox = t.clientX;
        oy = t.clientY;
        stick.style.display = 'block';
        stick.style.left = ox + 'px';
        stick.style.top = oy + 'px';
        knob.style.transform = '';
      } else if (lookId === null) {
        lookId = t.identifier;
        tlx = t.clientX;
        tly = t.clientY;
      }
    }
  },
  { passive: false },
);
cv.addEventListener(
  'touchmove',
  (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === moveId) {
        let dx = t.clientX - ox,
          dy = t.clientY - oy;
        const d = Math.hypot(dx, dy),
          RR = 50;
        if (d > RR) {
          dx *= RR / d;
          dy *= RR / d;
        }
        input.fx = dx / RR;
        input.fy = -dy / RR;
        knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      } else if (t.identifier === lookId) {
        look(t.clientX - tlx, t.clientY - tly, 0.006);
        tlx = t.clientX;
        tly = t.clientY;
      }
    }
  },
  { passive: false },
);
const endTouch = (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === moveId) {
      moveId = null;
      input.fx = input.fy = 0;
      stick.style.display = 'none';
    }
    if (t.identifier === lookId) lookId = null;
  }
};
cv.addEventListener('touchend', endTouch);
cv.addEventListener('touchcancel', endTouch);
$('btn-pack').addEventListener('click', () => V.S && !V.S.over && openPack());
$('btn-notes').addEventListener('click', () => V.S && openNotebook(R.wandering(V.S) ? 'sketches' : 'signs'));
$('btn-map').addEventListener('click', () => V.S && openMap());
$('btn-menu').addEventListener('click', () => V.S && openMenu());
$('modal-close').addEventListener('click', () => {
  if (!V.locked) closeModal();
});
window.addEventListener('resize', resize);
resize();
const saved = load();
if (saved) {
  enter(saved);
  if (V.S.over) showEnd();
} else start(randomSeed());
// The benchmark, and its report in a window with a button to copy it.
function benchmark(long) {
  closeModal();
  runBenchmark(
    {
      enter,
      refresh: window.__g.refresh,
      draw: frame,
      restore(S, at) {
        enter(S);
        Object.assign(P, at); // where you stood and looked
        if (V.S.over) showEnd();
      },
      show(text) {
        const box = el('textarea', {
            id: 'bench-report',
            rows: '14',
            readonly: '',
            'aria-label': 'Benchmark report',
            wrap: 'off',
          }),
          msg = el('p', { cls: 'note', text: 'Copy it and paste it to Claude.' }),
          copy = btn(
            'Copy the report',
            () => {
              box.select();
              const by = () =>
                (msg.textContent =
                  document.execCommand && document.execCommand('copy') ? 'Copied.' : 'Copy the text in the box by hand.');
              try {
                navigator.clipboard.writeText(text).then(() => (msg.textContent = 'Copied.'), by);
              } catch (e) {
                by();
              }
            },
            'primary',
          );
        box.value = text;
        box.style.cssText = 'width:100%;font:11px/1.45 ui-monospace,monospace;white-space:pre;overflow:auto';
        openModal('Benchmark', [el('div', { cls: 'row' }, [copy]), msg, box]);
      },
    },
    long,
  );
}
// Change the graphics quality and redraw everything for it.
function useQuality(k) {
  setQuality(k);
  drawAt(1);
  guard('redrawing', () => {
    buildStatic();
    buildDynamic();
  });
  autoQuality(null); // a fresh grace before the watching judges this level
}
/* When frames stay slow even at the smallest resolution, one level down (perf.js watches). It says so in a note that stays
   until it is answered, with a way back: "Keep High" goes back and never lowers that level again on this device. */
function stepDown() {
  const i = ORDER.indexOf(SET.quality),
    was = SET.quality;
  if (i <= 0 || SET.keep === was) return;
  SET.fell = QUALITY[was].label; // (the benchmark's report says so)
  useQuality(ORDER[i - 1]);
  const old = $('quality-note');
  if (old) old.remove();
  const n = el('div', { id: 'quality-note' }, [
    el('p', { text: 'The game was running slowly, so the graphics are now ' + Q.label + ', not ' + QUALITY[was].label + '.' }),
    el('div', { cls: 'row' }, [
      btn('Keep ' + QUALITY[was].label, () => {
        SET.keep = was;
        delete SET.fell;
        useQuality(was);
        n.remove();
      }),
      btn(Q.label + ' is fine', () => n.remove()),
    ]),
  ]);
  n.style.cssText =
    'position:fixed;left:12px;right:12px;bottom:96px;z-index:40;background:#1d2430f0;color:#eef;border-radius:10px;' +
    'padding:4px 12px 12px;font:13px/1.4 system-ui,sans-serif;text-align:center';
  document.body.appendChild(n);
}
// draw at this share of the level's own resolution (perf.js: the resolution gives way before anything else does)
const drawAt = (share) => {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.ratio) * share);
  resize();
};
autoQuality(stepDown, true, drawAt);
window.__g = {
  showEnd,
  homesAt: () => homesAt(V.S), // your places, as drawn
  following: FOLLOWING,
  MATE, // who walks with you, where they are drawn
  gallery, // any model alone, for tools/gallery.py
  sunk: () => sunk(ACTORS, scene), // who is in the floor, the bed or a chair (tools/sinking.py)
  get S() {
    return V.S;
  },
  sound: soundState,
  SET, // this device's settings, for the measuring tools (bench.py)
  P,
  V,
  VIEW,
  input,
  scene,
  renderer,
  stores: storesNow, // what is kept of the models made, and how much (tools/memory.py)
  buildStatic: () => buildStatic(true), // every place at once, for the tools
  turned: treesNear, // what is sorted anew when one turns
  settle,
  stride: (dt) => tick(dt, performance.now()), // one stride, as each frame takes one (tests/climb.py)
  // one picture, with what is behind the eye drawn too (wide) or left out as in play: they must be the same (tools/unseen.py)
  drawOnce(wide) {
    SEEN.wide = wide;
    SEEN.anew = true; // (all that is sorted by the view is sorted again)
    for (const l of SUNS) l.shadow.needsUpdate = true;
    frame();
  },
  PF,
  Q,
  setQuality(name) {
    setQuality(name);
    drawAt(1);
  },
  // the automatic step down when frames are slow: off for the benchmark and the tests (software drawing is slow)
  autoQuality(on) {
    autoQuality(null, on);
  },
  stepDown,
  // the look in force (C6): its layers and its main colours
  look() {
    const l = NOW.look;
    return (
      l && {
        names: l.names,
        turned: l.turned,
        zenith: toHex(l.zenith),
        horizon: toHex(l.horizon),
        fog: toHex(l.fog),
        sun: toHex(l.sun),
        shade: toHex(l.shade),
      }
    );
  },
  // a fresh world on this seed, without the character screen (for the benchmark)
  newWorld(seed, set) {
    enter(R.newGame(seed, {}, set));
  },
  // for tests and tinkering from the console: redraw everything after changing the state by hand
  refresh() {
    sync();
    placePlayer();
    buildDynamic();
    render();
  },
};
// nothing that goes wrong anywhere may leave a black screen: errors outside the frame are caught and shown too
window.addEventListener('error', (e) => showError('the page', e.error || e.message));
window.addEventListener('unhandledrejection', (e) => showError('the page', e.reason));
requestAnimationFrame(loop);

export {
  meter,
  render,
  openModal,
  closeModal,
  lock,
  openCreate,
  btn,
  itemRow,
  resRow,
  openPack,
  openPact,
  openTown,
  showEnd,
  MAPC,
  openMap,
  openMenu,
  cv,
  look,
  dragging,
  lx,
  ly,
  moveId,
  lookId,
  ox,
  oy,
  tlx,
  tly,
  stick,
  knob,
  endTouch,
  saved,
};
