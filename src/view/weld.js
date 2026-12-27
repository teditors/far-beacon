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
export { begin, idsOf, meet };
