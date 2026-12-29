/* The engine (commission 14): Three.js, the current release, bundled into the page. This module must be loaded before any
   other of the view (main.js does), because it settles how colours are counted.

   Colours are counted as the game always has: a colour in the code is the colour on the screen, and light simply
   multiplies it. Three.js would rather count light itself (linear) and turn it into screen colours at the end; every
   palette, band and shade of this game is tuned to the plain way (light.js, cel.js, content/looks.js). */
import * as THREE from 'three';

THREE.ColorManagement.enabled = false;

/* The drawing context is made here rather than by Three.js, so that the canvas is opaque: the cel materials keep in alpha
   how much a thing shines of its own (cel.js), which must not show the page behind it. */
function makeRenderer(canvas, antialias) {
  const o = { alpha: false, depth: true, stencil: false, antialias, powerPreference: 'high-performance' },
    context = canvas.getContext('webgl2', o);
  if (!context) throw new Error('This browser cannot draw in 3D (it has no WebGL 2). Try another browser, or update this one.');
  const r = new THREE.WebGLRenderer({ canvas, context, antialias });
  r.outputColorSpace = THREE.LinearSRGBColorSpace; // (colours are already the screen's: written as they are)
  return r;
}
// a little of the engine for the console and the measuring tools (tools/look.py, tests/smoke.py)
globalThis.THREE = { Vector3: THREE.Vector3, REVISION: THREE.REVISION };

export { makeRenderer };
