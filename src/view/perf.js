/* The performance meter: frame rate, frame time, the work each frame takes (out of the screen's budget, which is
   what shows the margin when the frame rate is capped at the screen's 60), draw calls and triangles, the last scene
   build and its parts, the save's size and memory where the browser reports it. Turned on from Menu, Settings. It reads numbers the view already has, so when
   it is off it costs one comparison per frame. */
import { SET } from './quality.js';
import { NOW } from './mood.js';

const PF = {
  work: 0,
  workWorst: 0,
  workN: 0,
  parts: {},
  frames: 0,
  t0: 0,
  last: 0,
  worst: 0,
  sum: 0,
  calls: 0,
  tris: 0,
  build: 0,
  builds: [],
  save: 0,
  el: null,
  first: 0, // the first land built, in milliseconds (benchmark.js)
};
const fmtK = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(n));
function perfBuild(ms) {
  PF.build = ms;
  if (!PF.first) PF.first = ms;
  PF.builds.push(ms);
  if (PF.builds.length > 20) PF.builds.shift();
}
// The time spent in one frame: moving, the rules, and handing the scene to the GPU (the GPU's own time is not seen).
function perfWork(ms) {
  PF.work += ms;
  PF.workN++;
  PF.workWorst = Math.max(PF.workWorst, ms);
}
function perfSave(bytes) {
  PF.save = bytes;
}
/* Watching for a device that cannot keep up (C6): when the frames stay slow (under about 22 a second) for a dozen
   seconds of play, the game steps its graphics down a level, by itself, and says so (ui.js shows the note). A hitch
   (a long single frame, a build) or a hidden page says nothing.
   Before that, the resolution gives way (commission 14): when 60 frames a second are not held for a few seconds the
   picture is drawn a little smaller, in three steps (RES), and tried larger again after a while, waiting longer each
   time that proves too much. Only at the smallest step can a level be lost. */
const AUTO = { on: true, slow: -8, win: 0, n: 0, fn: null, res: null },
  SLOW_MS = 45,
  SLOW_SECS = 12,
  RES = [1, 0.88, 0.78, 0.7], // shares of the level's own resolution, along each side
  // at: which step. late: seconds in a row too slow (below 0: just changed, not judged). good: seconds held. wait: how
  // many of those before it tries larger. was: a frame's time before the last step down. idle: seconds left to leave it be
  SHARP = { at: 0, late: -4, good: 0, wait: 40, was: 0, idle: 0, tried: false };
function autoSharp(avg) {
  if (SHARP.late < 0) return SHARP.late++;
  if (SHARP.idle > 0) return SHARP.idle--;
  if (avg <= (SET.battery ? 37 : 19)) {
    // held (just short of 60 a second, or of the 30 asked for)
    SHARP.late = 0;
    if (++SHARP.good >= SHARP.wait && SHARP.at) {
      sharpen(SHARP.at - 1);
      SHARP.tried = true;
    }
    return;
  }
  SHARP.good = 0;
  if (++SHARP.late < 3) return;
  if (SHARP.was && avg > SHARP.was * 0.95) {
    // fewer points did not help: something else is slow (or the device holds the frames back). Sharp again, for a while
    sharpen(0);
    SHARP.idle = 300;
  } else if (SHARP.at < RES.length - 1) {
    if (SHARP.tried) SHARP.wait = Math.min(600, SHARP.wait * 2); // it was tried larger, and that was too much
    sharpen(SHARP.at + 1);
    SHARP.was = avg;
  }
}
// step i of the resolution; the seconds just after a change are not judged
function sharpen(i) {
  const was = SHARP.at;
  Object.assign(SHARP, { at: i, late: -3, good: 0, was: 0, tried: false });
  if (was !== i && AUTO.res) AUTO.res(RES[i]);
}
function autoWatch(dt) {
  if (!AUTO.on || !AUTO.fn || (typeof document !== 'undefined' && document.hidden) || dt > 400) {
    AUTO.win = AUTO.n = 0;
    return;
  }
  AUTO.win += dt;
  AUTO.n++;
  if (AUTO.win < 1000) return;
  const avg = AUTO.win / AUTO.n;
  AUTO.win = AUTO.n = 0;
  autoSharp(avg);
  if (SHARP.at < RES.length - 1 && !SHARP.idle) return; // (a level is only lost when the resolution cannot help)
  AUTO.slow = avg > SLOW_MS ? AUTO.slow + 1 : Math.max(Math.min(AUTO.slow, 0), AUTO.slow - 2);
  if (AUTO.slow >= SLOW_SECS) {
    AUTO.slow = -8; // a grace while the lower level settles
    AUTO.fn();
  }
}
// fn() is called to step down; on(false) stops the watching (the benchmark, the tests); res(share) draws at that share of the level's resolution. Says whether it was on.
const autoQuality = (fn, on, res) => {
  const was = AUTO.on;
  if (fn) AUTO.fn = fn;
  if (res) AUTO.res = res;
  if (on !== undefined) AUTO.on = on;
  AUTO.slow = -8;
  SHARP.wait = 40;
  SHARP.idle = 0;
  sharpen(0);
  return was;
};

function perfFrame(renderer, idle) {
  const now = performance.now();
  if (PF.last) {
    const dt = now - PF.last;
    autoWatch(idle ? 1e9 : dt); // while idling (a panel open) nothing is learnt
    PF.sum += dt;
    PF.worst = Math.max(PF.worst, dt);
    PF.frames++;
  }
  PF.last = now;
  if (!SET.meter) {
    if (PF.el) PF.el.hidden = true;
    return;
  }
  PF.calls = renderer.info.render.calls;
  PF.tris = renderer.info.render.triangles;
  if (now - PF.t0 < 500) return;
  if (!PF.el) {
    PF.el = document.createElement('pre');
    PF.el.id = 'perf';
    document.body.appendChild(PF.el);
  }
  PF.el.hidden = false;
  const fps = PF.frames ? (1000 * PF.frames) / PF.sum : 0,
    mem = performance.memory ? ' | heap ' + Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : '';
  const avg = PF.frames ? PF.sum / PF.frames : 16.7,
    work = PF.workN ? PF.work / PF.workN : 0,
    parts = Object.keys(PF.parts)
      .map((k) => k + ' ' + Math.round(PF.parts[k]))
      .join(', ');
  PF.el.textContent =
    Math.round(fps) +
    ' fps | ' +
    avg.toFixed(1) +
    ' ms, worst ' +
    Math.round(PF.worst) +
    '\nwork ' +
    work.toFixed(1) +
    ' ms (' +
    Math.round((100 * work) / Math.max(avg, 16.7)) +
    '% of the frame), worst ' +
    Math.round(PF.workWorst) +
    '\n' +
    PF.calls +
    ' draws | ' +
    fmtK(PF.tris) +
    ' tris | build ' +
    Math.round(PF.build) +
    ' ms' +
    (parts ? '\n(' + parts + ')' : '') +
    '\nsave ' +
    Math.round(PF.save / 1024) +
    ' KB' +
    mem +
    ' | ' +
    SET.quality +
    (SHARP.at ? ' at ' + Math.round(100 * RES[SHARP.at]) + '% sharpness' : '') +
    (NOW.look ? '\nlook: ' + NOW.look.names.join(', ') + (NOW.look.turned ? ' (turned ' + NOW.look.turned + '°)' : '') : '');
  PF.t0 = now;
  PF.frames = 0;
  PF.sum = 0;
  PF.worst = 0;
  PF.work = PF.workN = PF.workWorst = 0;
}
export { autoQuality, autoWatch, PF, perfBuild, perfFrame, perfSave, perfWork };
