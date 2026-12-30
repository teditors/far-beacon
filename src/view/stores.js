/* Where made things are kept between builds (commission 16). Models are dear to make, so every maker keeps what it has
   made; but colours, peoples and places differ from world to world, and nothing was ever let go. A store is a Map that
   knows how much it may hold: what was used longest ago goes first, and a new world empties them all (forgetWorld).
   To keep something of a new kind: const KEPT = store('its name', most), then get and set as with any Map. */
import * as THREE from 'three';
const ALL = [];
// every geometry in what a store holds: a geometry, a group, or a plain object or list of those
function eachGeo(v, fn, deep = 0) {
  if (!v || typeof v !== 'object' || deep > 3) return;
  if (v.isBufferGeometry) {
    fn(v);
    const t = v.userData.thing; // (things.js, asThing)
    if (t && t !== v) fn(t);
    if (v.userData.coarse) fn(v.userData.coarse); // (actors.js, farther)
  } else if (v.isObject3D) v.traverse((o) => o.geometry && eachGeo(o.geometry, fn, deep + 1));
  else if (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype) for (const k in v) eachGeo(v[k], fn, deep + 1);
}
// Off the graphics chip, whoever shares it. Should it be on screen after all it is simply sent again.
const letGo = (v) => eachGeo(v, (g) => THREE.BufferGeometry.prototype.dispose.call(g));
class Store extends Map {
  constructor(name, most) {
    super();
    this.name = name;
    this.most = most || Infinity;
    ALL.push(this);
  }
  get(k) {
    const v = super.get(k);
    if (v !== undefined && this.most < Infinity && this.size > this.most / 2) super.delete(k), super.set(k, v); // the last used stand at the end
    return v;
  }
  set(k, v) {
    super.set(k, v);
    while (this.size > this.most) {
      const [k0, old] = this.entries().next().value;
      super.delete(k0);
      letGo(old);
    }
    return this;
  }
  empty() {
    for (const v of this.values()) letGo(v);
    this.clear();
  }
}
const store = (name, most) => new Store(name, most);
// another world is entered: nothing made for the last one is wanted
const forgetWorld = () => ALL.forEach((s) => s.empty());
// what each holds, the heaviest first: [name, how many, megabytes] (tools/memory.py who)
function storesNow() {
  const seen = new Set();
  return ALL.map((s) => {
    let n = 0;
    const add = (a) => {
      if (!a || !a.array || seen.has(a.array.buffer)) return;
      seen.add(a.array.buffer);
      n += a.array.buffer.byteLength;
    };
    for (const v of s.values())
      eachGeo(v, (g) => {
        for (const k in g.attributes) add(g.attributes[k]);
        add(g.index);
      });
    return [s.name, s.size, n / 1e6];
  }).sort((a, b) => b[2] - a[2]);
}
export { store, forgetWorld, storesNow, letGo };
