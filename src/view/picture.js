/* A picture to keep, and Quiet (commission 17; words: content/picture.js).
   A picture: a button puts away everything but the view. Time stands still while one looks for the place to look from; a wanderer may also choose the
   hour and a little of the weather, for the picture alone (V.pose, which run.js draws by; the world itself is not changed). What is taken is drawn once at
   the full sharpness of the screen, and can be had in ink and wash as well (sketchbook.js); it is kept on the device, and nothing is sent anywhere unless
   the player sends it.
   Quiet: a wanderer can put away the panels and buttons he does not need, and bring them back with one touch. */
import { $, R, V, el } from './ctx.js';
import { camera, renderer, resize } from './scene.js';
import { SET, saveSettings } from './quality.js';
import { inkView } from './sketchbook.js';

const btn = (label, fn, cls) => el('button', { type: 'button', cls: cls || '', on: fn, text: label }),
  FOV = 70,
  cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
let open = null, // the window it is shown in (ui.js)
  close = null,
  bar = null;
const W = () => R.C.picture;

const outside = () => !R.isDark(V.S) && !R.levelLook(V.S);
function pose() {
  const S = V.S;
  if (!S || S.over || V.pose) return;
  V.pose = { time: S.time, sky: null, fov: FOV };
  document.body.classList.add('posing');
  const free = R.wandering(S) && outside(),
    hour = ((360 + S.time) / 60) % 24,
    slide = (id, label, min, max, step, value, fn) => {
      const i = el('input', { type: 'range', id, min: String(min), max: String(max), step: String(step) });
      i.value = String(value);
      i.addEventListener('input', () => fn(Number(i.value)));
      return el('label', { for: id }, [el('span', { text: label }), i]);
    },
    skies = el('div', { cls: 'row skies' }),
    storm = cap(((R.stormOfNow(S) || {}).name || 'Rain').toLowerCase());
  for (const [k, name] of [[null, W().sky.now], ['clear', W().sky.clear], ['mist', W().sky.mist], ['storm', storm]]) {
    const b = btn(name, () => {
      V.pose.sky = k;
      for (const o of skies.children) o.classList.toggle('sel', o === b);
    }, 'small' + (k === null ? ' sel' : ''));
    skies.appendChild(b);
  } // prettier-ignore
  bar = el('div', { id: 'pose' }, [
    free ? skies : null,
    free
      ? slide(
          'pose-hour',
          W().hour,
          0,
          23.75,
          0.25,
          hour,
          (h) => (V.pose.time = Math.floor((360 + S.time) / 1440) * 1440 + h * 60 - 360),
        )
      : null,
    slide('pose-near', W().near, 0, 1, 0.01, 0, (k) => {
      V.pose.fov = FOV * Math.pow(0.24, k);
      lens(V.pose.fov);
    }),
    el('div', { cls: 'row' }, [btn(W().leave, unpose), btn(W().take, take, 'primary')]),
  ]);
  document.body.appendChild(bar);
}
function lens(fov) {
  camera.fov = fov;
  camera.updateProjectionMatrix();
}
function unpose() {
  if (!V.pose) return;
  V.pose = null;
  V.take = null;
  lens(FOV);
  document.body.classList.remove('posing');
  if (bar) bar.remove();
  bar = null;
}
// The next frame, drawn as sharp as the screen is, is the picture (run.js calls V.take when it has been drawn, before the browser throws it away).
function take() {
  const was = renderer.getPixelRatio(),
    full = Math.min(3, window.devicePixelRatio || 1);
  if (full > was) renderer.setPixelRatio(full), resize();
  V.take = () => {
    const c = renderer.domElement,
      copy = el('canvas');
    copy.width = c.width;
    copy.height = c.height;
    copy.getContext('2d').drawImage(c, 0, 0);
    if (renderer.getPixelRatio() !== was) renderer.setPixelRatio(was), resize();
    shown(copy);
  };
}
function shown(photo) {
  let ink = null,
    now = photo;
  const S = V.S,
    img = el('img', { cls: 'kept', alt: '' }),
    msg = el('p', { cls: 'note' }),
    where = (V.townId && S.area !== 'overworld' && R.townById(S, V.townId) ? R.townById(S, V.townId).name : R.biomeOf(S).name).toLowerCase(),
    file = () => W().file.replace('{place}', where).replace('{day}', R.clock(S).day).replace(/[^\p{L}\p{N} ,'-]/gu, '') + '.jpg',
    blob = () => new Promise((ok, no) => now.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/jpeg', 0.93)),
    put = (c) => {
      now = c;
      img.src = c.toDataURL('image/jpeg', 0.93);
      seen.classList.toggle('sel', c === photo);
      inked.classList.toggle('sel', c !== photo);
    },
    seen = btn(W().asSeen, () => put(photo), 'small'),
    inked = btn(W().inked, () => put((ink = ink || inkView(photo.width / photo.height))), 'small'),
    keep = btn(W().keep, async () => {
      try {
        const a = el('a', { href: URL.createObjectURL(await blob()), download: file() });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        msg.textContent = W().kept;
      } catch (e) {
        msg.textContent = W().refused;
      }
    }, 'primary'),
    canSend = navigator.canShare && navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }),
    send = canSend
      ? btn(W().send, async () => {
          try {
            await navigator.share({ files: [new File([await blob()], file(), { type: 'image/jpeg' })] });
          } catch (e) {
            if (e.name !== 'AbortError') msg.textContent = W().refused;
          }
        })
      : null;
  put(photo);
  open(W().heading, [
    el('div', { cls: 'row' }, [seen, inked]),
    img,
    el('div', { cls: 'row' }, [keep, send, btn(W().again, () => close()), btn(W().leave, () => (close(), unpose()))]),
    msg,
  ]);
} // prettier-ignore

/* ---------- Quiet ---------- */
// What is always there to do, and so can be put away.
const USUAL = new Set(['survey', 'fill', 'boil', 'dig', 'gather', 'rest', 'sleep', 'fire', 'packCamp', 'makeCamp']);
const usual = (a) => USUAL.has(a.id);
// The game it was asked for in: a new world, or the page opened again, always has its buttons.
let hushed = null;
function quiet() {
  const S = V.S,
    k = SET.quiet || {},
    on = !!(S && hushed === S && R.wandering(S)),
    c = document.body.classList;
  c.toggle('quiet', on);
  for (const part of ['card', 'tools', 'acts']) c.toggle('q-' + part, on && !!k[part]);
  const eye = $('btn-quiet');
  eye.hidden = !(S && R.wandering(S));
  eye.setAttribute('aria-pressed', on ? 'true' : 'false');
  eye.setAttribute('aria-label', on ? R.C.quiet.off : R.C.quiet.on);
  // the way back is written on it, whenever the Menu is away too
  $('quiet-back').textContent = R.C.quiet.back;
}
const setQuietly = (part, show) => {
  SET.quiet = Object.assign({}, SET.quiet, { [part]: show });
  saveSettings();
  quiet();
};
// for the Menu
const quietChoices = () =>
  R.wandering(V.S)
    ? el('div', null, [
        el('p', { cls: 'note', text: R.C.quiet.note }),
        el(
          'ul',
          { cls: 'items' },
          ['card', 'tools', 'acts'].map((part) => {
            const cb = el('input', { type: 'checkbox', id: 'quiet-' + part });
            cb.checked = !!(SET.quiet || {})[part];
            cb.addEventListener('change', () => setQuietly(part, cb.checked));
            return el('li', { cls: 'item' }, [el('label', { for: 'quiet-' + part, text: R.C.quiet[part] }), cb]);
          }),
        ),
      ])
    : null;

function startPicture(openModal, closeModal) {
  open = openModal;
  close = closeModal;
  $('btn-picture').setAttribute('aria-label', W().heading);
  $('btn-picture').addEventListener('click', pose);
  $('btn-quiet').addEventListener('click', () => {
    hushed = hushed === V.S ? null : V.S;
    quiet();
  });
}
export { pose, quiet, quietChoices, startPicture, unpose, usual };
