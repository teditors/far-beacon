/* A model as wide as the land, in parts (commission 15). The graphics chip leaves out what lies wholly outside the picture,
   but only mesh by mesh, and a road from one end of the land to the other is always partly in it: so all of it was worked
   out, behind one's back too. Cut into squares, only the squares in view are.
   The parts share their points (each has only a list of its own of which to draw), so nothing changes in the picture. */
import * as THREE from 'three';

const cellOf = (x, z, size) => Math.floor(x / size) * 65536 + Math.floor(z / size);
// size: metres to a square; spare: how far its material may move a point
function inParts(mesh, size, spare) {
  const geo = mesh.geometry,
    P = geo.attributes.position.array,
    I = geo.index.array,
    cells = new Map();
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3,
      b = I[i + 1] * 3,
      c = I[i + 2] * 3,
      k = cellOf((P[a] + P[b] + P[c]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, size);
    (cells.get(k) || cells.set(k, []).get(k)).push(I[i], I[i + 1], I[i + 2]);
  }
  if (cells.size < 2) return [mesh];
  const v = new THREE.Vector3();
  return [...cells.values()].map((list) => {
    const part = new THREE.BufferGeometry(),
      box = new THREE.Box3();
    for (const k in geo.attributes) part.setAttribute(k, geo.attributes[k]);
    part.setIndex(new THREE.BufferAttribute(new Uint32Array(list), 1));
    for (const i of list) box.expandByPoint(v.fromArray(P, i * 3));
    part.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    part.boundingSphere.radius += spare || 0;
    const m = new THREE.Mesh(part, mesh.material);
    m.receiveShadow = mesh.receiveShadow;
    m.renderOrder = mesh.renderOrder;
    Object.assign(m.userData, mesh.userData);
    return m;
  });
}
// A list of things [x, y, z, ...] by the square they stand in: [{ x, z (its middle), list }]
function bySquare(list, size, at) {
  const cells = new Map();
  for (const e of list) {
    const [x, z] = at(e),
      k = cellOf(x, z, size);
    if (!cells.has(k)) cells.set(k, { x: (Math.floor(x / size) + 0.5) * size, z: (Math.floor(z / size) + 0.5) * size, list: [] });
    cells.get(k).list.push(e);
  }
  return [...cells.values()];
}
export { bySquare, inParts };
