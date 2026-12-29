/* The catted model kit (commission 9, Super Feline Mode): parts actors.js puts on its models when the world is feline
   (view/themeflag.js). Everyone gets a cat's head (ears with pink insides, a muzzle, a pink nose, whiskers, almond eyes
   that shine in the dark) and a tail that swishes; hands become paws in the fur's colour. What the creatures
   become, and the town's cats, are in catfoes.js. Same joints as the models they replace (actors.js: 0 body, 1 and 2 the gait, 3 and 4 the arms, 5 the head,
   6 a tail, 7 a serpent's body, 8 the bright eyes), so they walk, look and lunge as before. */
import { P as PT, kit } from './kit.js';

// fur, by the person's seed: ginger, grey, black, white, cream, brown tabby, blue-grey, tortoiseshell brown
const FURS = [0xe08a3a, 0x8f8f98, 0x26252a, 0xf2efe8, 0xe8c890, 0x9a6a48, 0x6e7a8a, 0x5a3a2a];
const EYES = [0x8ad04a, 0xf0c030, 0x4ab0e8, 0xe8a03a];
const furOf = (seed) => FURS[Math.abs(seed | 0) % FURS.length];
const eyeOf = (seed) => EYES[(Math.abs(seed | 0) >> 3) % EYES.length];

/* A cat's head on a person (head pivot H, the head's middle at y), facing +z. fur: its colour; eye: the eyes'. */
function catHead(k, fur, eye, H, y) {
  const o = { bone: 5, pivot: H },
    light = fur === 0x26252a ? 0x3a393f : 0xfaf6ee, // a black cat's muzzle stays black
    pink = 0xf2a0b0;
  k.add(PT.ball(0.175, 12, 9), fur, { y, sx: 1.12, sy: 0.95 }, o);
  for (const s of [-1, 1]) {
    // ears: a cut cone, tipped out, with a pink inside
    k.add(
      PT.cone(0.075, 0.17, 4),
      fur,
      { x: s * 0.11, y: y + 0.17, z: -0.01, rz: -s * 0.3, ry: Math.PI / 4 },
      Object.assign({ flat: true }, o),
    );
    k.add(
      PT.cone(0.045, 0.11, 4),
      pink,
      { x: s * 0.108, y: y + 0.155, z: 0.02, rz: -s * 0.3, ry: Math.PI / 4 },
      Object.assign({ flat: true }, o),
    );
    // the muzzle's two cheeks
    k.add(PT.ball(0.055, 8, 6), light, { x: s * 0.045, y: y - 0.06, z: 0.15, sz: 0.8 }, o);
    // almond eyes, shining (bone 8), with a slit; or shut, asleep (eye: null)
    if (eye === null)
      k.add(PT.box(0.07, 0.009, 0.012), 0x2a2024, { x: s * 0.07, y: y + 0.025, z: 0.168, rz: -s * 0.22, ry: s * 0.35 }, o);
    else k.add(PT.ball(0.034, 8, 6), eye, { x: s * 0.07, y: y + 0.03, z: 0.155, sx: 1.25, sy: 0.85 }, { bone: 8, pivot: H });
    if (eye !== null) k.add(PT.box(0.008, 0.045, 0.01), 0x101010, { x: s * 0.07, y: y + 0.03, z: 0.19 }, o);
    // whiskers, three a side
    for (const w of [-1, 0, 1])
      k.add(
        PT.box(0.2, 0.006, 0.006),
        0xf4f4f4,
        { x: s * 0.15, y: y - 0.06 + w * 0.018, z: 0.16, rz: s * w * 0.15, ry: -s * 0.25 },
        o,
      );
  }
  k.add(PT.ball(0.022, 6, 4), pink, { y: y - 0.025, z: 0.19, sy: 0.7 }, o); // the nose
  k.add(PT.ball(0.03, 6, 4), light, { y: y - 0.1, z: 0.14 }, o); // the chin
}
/* A tail from the small of the back, curling up, on the tail's joint so it swishes. */
function catTail(k, fur, y) {
  const o = { bone: 6, pivot: [0, y, -0.2] };
  k.add(PT.cyl(0.045, 0.055, 0.5, 6), fur, { y: y - 0.12, z: -0.38, rx: -1.1 }, o);
  k.add(PT.cyl(0.04, 0.045, 0.4, 6), fur, { y: y + 0.18, z: -0.62, rx: -0.3 }, o);
  k.add(PT.ball(0.045, 6, 4), fur, { y: y + 0.38, z: -0.67 }, o);
}

export { FURS, furOf, eyeOf, catHead, catTail };
