/* Finding the points of a model that stand in the same place. Every part of every model goes through this, so it is a
   plain table of numbers (open addressing) rather than a Map: several times quicker when a new land is built.
   begin(n) empties the table for up to n keys; slot(k) gives where key k (a whole number, 0 or more) is or belongs;
   a place is free unless its TAG is this table's number, so nothing need be wiped between tables. One user at a time. */
let size = 1 << 12,
  KEY = new Float64Array(size),
  VAL = new Int32Array(size),
  TAG = new Int32Array(size),
  tag = 0,
  mask = size - 1;
function begin(n) {
  let want = 1 << 6;
  while (want < n * 2) want *= 2;
  if (want > size) (size = want), (KEY = new Float64Array(size)), (VAL = new Int32Array(size)), (TAG = new Int32Array(size));
  mask = want - 1;
  tag++;
}
function slot(k) {
  let h = Math.imul((k >>> 0) ^ Math.imul((k / 4294967296) | 0, 0x9e3779b1), 0x85ebca6b);
  h = (h ^ (h >>> 15)) & mask;
  while (TAG[h] === tag && KEY[h] !== k) h = (h + 1) & mask;
  return h;
}
// An id for each of n keys given by key(i), the same for the same key, counted from 0; returns how many there are.
function idsOf(n, key, at) {
  begin(n);
  let used = 0;
  for (let i = 0; i < n; i++) {
    const k = key(i),
      h = slot(k);
    if (TAG[h] !== tag) (TAG[h] = tag), (KEY[h] = k), (VAL[h] = used++);
    at[i] = VAL[h];
  }
  return used;
}
// What was put under key k before, or -1 (and then v is put there).
function meet(k, v) {
  const h = slot(k);
  if (TAG[h] === tag) return VAL[h];
  TAG[h] = tag;
  KEY[h] = k;
  VAL[h] = v;
  return -1;
}
/* A finished model, whose every triangle has three corners of its own, made to share the corners that are the same in
   everything (place, normal, colour, lines and all): the same picture from about half the memory, and half the corners for
   the graphics chip to work out. For models that nobody will change or take apart afterwards. Changes geo itself. */
const STRETCH = 4096; // corners
const tried = new WeakSet(); // found to have hardly any like corners: not looked through again
function share(geo) {
  if (geo.index || !geo.attributes.position || tried.has(geo)) return geo;
  const names = Object.keys(geo.attributes),
    n = geo.attributes.position.count;
  if (n < 300) return geo;
  const from = [];
  let wide = 0;
  for (const k of names) {
    const a = geo.attributes[k],
      w = a.itemSize * a.array.BYTES_PER_ELEMENT;
    if (a.isInterleavedBufferAttribute || a.count !== n || w % 4 || a.array.byteOffset % 4) return geo;
    from.push([new Uint32Array(a.array.buffer, a.array.byteOffset, (n * w) / 4), w / 4, a.array instanceof Float32Array]);
    wide += w / 4;
  }
  /* Like corners stand near each other, within one part, so they are looked for a stretch at a time: the table then stays
     small, which is several times quicker than one for the whole model. */
  const all = new Uint32Array(STRETCH * wide), // the numbers of a stretch's corners, side by side
    table = new Int32Array(4 * STRETCH), // the number of a corner already kept, and one
    top = table.length - 1,
    first = new Uint32Array(n), // where the kept corners stood
    index = new Uint32Array(n);
  let used = 0;
  for (let s0 = 0; s0 < n; s0 += STRETCH) {
    const many = Math.min(STRETCH, n - s0);
    let c0 = 0;
    for (const [u, w, float] of from) {
      for (let i = 0; i < many; i++)
        for (let k = 0, q = (s0 + i) * w, o = i * wide + c0; k < w; k++) {
          const v = u[q + k];
          all[o + k] = float && v === 0x80000000 ? 0 : v; // minus nought is nought
        }
      c0 += w;
    }
    table.fill(0);
    for (let i = 0, o = 0; i < many; i++, o += wide) {
      let h = 0;
      for (let k = o, e = o + wide; k < e; k++) h = Math.imul(h ^ all[k], 0x85ebca6b) ^ (h >>> 15);
      h = (h ^ (h >>> 13)) & top;
      for (;;) {
        const at = table[h] - 1;
        if (at < 0) {
          first[used] = s0 + i;
          index[s0 + i] = used++;
          table[h] = used;
          break;
        }
        const j = (first[at] - s0) * wide;
        let k = 0;
        while (k < wide && all[o + k] === all[j + k]) k++;
        if (k === wide) {
          index[s0 + i] = at;
          break;
        }
        h = (h + 1) & top;
      }
    }
  }
  if (used > n * 0.85) return tried.add(geo), geo; // hardly any: the list of corners would weigh more than it saves
  for (const k of names) {
    const a = geo.attributes[k],
      w = a.itemSize,
      out = new a.array.constructor(used * w);
    for (let i = 0; i < used; i++) for (let c = 0, was = first[i] * w; c < w; c++) out[i * w + c] = a.array[was + c];
    geo.setAttribute(k, new a.constructor(out, w, a.normalized));
  }
  geo.setIndex(new geo.attributes.position.constructor(used < 65536 ? new Uint16Array(index) : index, 1));
  return geo;
}
export { begin, idsOf, meet, share };
