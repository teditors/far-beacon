/* Sent ahead (commission 15). The first time a thing is drawn, all its points go to the graphics chip, and a town that has just
   been finished far off is some twenty million numbers: on Andrew's phone the picture stood still for a third of a second. So
   whatever is built while one plays goes there a little each frame, before it is put on the screen.
   A model is sent by drawing one triangle of it into a picture of a single point that nobody sees. */
import * as THREE from 'three';

const BYTES = 700000, // to a frame, at most (or one model, if it is bigger)
  PIECES = 14; // and so many models
const NEXT = Symbol('the rest in the next frame'); // yielded where a builder should leave off until then
const sent = new WeakSet(),
  stage = new THREE.Scene(),
  eye = new THREE.OrthographicCamera(),
  plain = new THREE.MeshBasicMaterial();
let point = null;
const counted = new WeakSet(); // (parts of one model share their points)
const weigh = (o) => {
  let n = o.geometry.index ? o.geometry.index.array.byteLength : 0;
  for (const k in o.geometry.attributes) {
    const a = o.geometry.attributes[k].array || o.geometry.attributes[k].data.array;
    if (!counted.has(a)) n += a.byteLength;
  }
  return n + (o.isInstancedMesh ? o.instanceMatrix.array.byteLength : 0);
};
const count = (o) => {
  for (const k in o.geometry.attributes) counted.add(o.geometry.attributes[k].array || o.geometry.attributes[k].data.array);
};
function* sendAhead(renderer, group) {
  const list = [];
  group.traverse((o) => {
    if (!o.isMesh || sent.has(o.geometry)) return;
    sent.add(o.geometry);
    list.push(o);
  });
  point = point || new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  while (list.length) {
    let bytes = 0;
    const now = [];
    while (list.length && now.length < PIECES && (!now.length || bytes + weigh(list[0]) < BYTES)) {
      const o = list.shift();
      bytes += weigh(o);
      count(o);
      now.push(o);
    }
    const was = now.map((o) => Object.assign({}, o.geometry.drawRange)),
      target = renderer.getRenderTarget();
    for (const o of now) {
      let m;
      if (o.isInstancedMesh) {
        m = new THREE.InstancedMesh(o.geometry, plain, 0);
        Object.assign(m, { instanceMatrix: o.instanceMatrix, instanceColor: o.instanceColor, count: 1 });
      } else m = new THREE.Mesh(o.geometry, plain);
      m.frustumCulled = false;
      o.geometry.setDrawRange(0, 3);
      stage.add(m);
    }
    renderer.setRenderTarget(point);
    renderer.render(stage, eye);
    renderer.setRenderTarget(target);
    now.forEach((o, i) => o.geometry.setDrawRange(was[i].start, was[i].count));
    stage.clear();
    yield NEXT;
  }
}
// a builder that can be left off half way, run to its end at once
function whole(gen) {
  let r = gen.next();
  while (!r.done) r = gen.next();
  return r.value;
}
export { NEXT, sendAhead, whole };
