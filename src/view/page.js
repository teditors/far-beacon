/* The last page of a world (commission 13): how it is shown and copied, and the pages kept on this device of worlds you have
   finished or left (a short list, in this browser only). The words are the rules' (rules/book.js). */
import { R, el } from './ctx.js';

const KEY = 'farbeacon.pages',
  MOST = 8;
function pages() {
  try {
    return (JSON.parse(localStorage.getItem(KEY) || '[]') || []).filter((q) => q && q.text);
  } catch (e) {
    return [];
  }
}
// Keeps the page of world s as it is now, in the place of an earlier one of the same world. A world nothing happened in has none.
function keepPage(s) {
  if (!s || !s.char || (s.off && s.off.stay) || !s.book || (R.clock(s).day < 3 && !s.over)) return;
  const id = s.seed + ':' + ((s.book.who[0] || {}).name || '');
  try {
    const l = pages().filter((q) => q.id !== id);
    l.unshift({
      id,
      seed: s.seed,
      day: R.clock(s).day,
      won: s.after || (s.over && s.over.won) ? 1 : 0,
      text: R.lastPage(s).text,
    });
    localStorage.setItem(KEY, JSON.stringify(l.slice(0, MOST)));
  } catch (e) {
    /* storage is optional */
  }
}
// Copies some text, with the box to copy it from by hand if the browser will not.
function copyButton(btn, text, cls) {
  const box = el('textarea', { rows: '4', 'aria-label': 'The page, to copy' }),
    said = el('span', { cls: 'note' }),
    byHand = () => {
      box.value = text;
      box.hidden = false;
      said.textContent = 'Copy it from the box.';
      if (box.select) box.select();
    };
  box.hidden = true;
  const b = btn(
    'Copy this page',
    () => {
      try {
        navigator.clipboard.writeText(text).then(() => (said.textContent = ' Copied.'), byHand);
      } catch (e) {
        byHand();
      }
    },
    cls,
  );
  return el('div', null, [el('div', { cls: 'row' }, [b, said]), box]);
}
// The page itself, to be put in a window.
function pageBody(btn, page) {
  const lines = page.lines || page.text.split('\n');
  return [
    el(
      'div',
      { cls: 'page' },
      lines.concat(page.sign && page.lines ? page.sign : []).map((t) => el('p', { text: t })),
    ),
    copyButton(btn, page.text),
  ];
}

export { keepPage, pageBody, pages };
