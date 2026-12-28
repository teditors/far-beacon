// The watch over slow frames (src/view/perf.js): the resolution gives way first, comes back, and a level is lost only last.
const assert = require('assert');
(async () => {
  const { autoQuality, autoWatch } = await import('../src/view/perf.js');
  let share = 1,
    falls = 0;
  const seen = [];
  autoQuality(
    () => falls++,
    true,
    (s) => seen.push((share = s)),
  );
  // so many seconds of play in which a frame takes ms(share) milliseconds
  const play = (secs, ms) => {
    for (let t = 0; t < secs * 1000; ) {
      const d = Math.max(16.7, ms(share));
      t += d;
      autoWatch(d);
    }
  };
  const fill = (full) => (s) => 4 + full * s * s; // a frame whose cost is mostly its points
  play(120, fill(8));
  assert(share === 1 && !falls, 'a quick device is left alone');
  autoQuality();
  play(30, fill(18));
  assert(share < 1 && share >= 0.78 && !falls, 'a little too slow: a little less sharp, the same level: ' + share);
  seen.length = 0;
  play(1200, fill(18));
  assert(seen.length < 24 && !falls, 'it does not flicker between two sharpnesses: ' + seen.length + ' changes in 20 minutes');
  play(80, fill(8));
  play(1300, fill(8));
  assert(share === 1, 'cooler again: sharp again');
  autoQuality();
  play(40, () => 24);
  assert(share === 1 && !falls, 'where fewer points do not help, the picture stays sharp');
  autoQuality();
  play(60, fill(120));
  assert(falls >= 1, 'hopelessly slow: a level is given up');
  falls = 0;
  autoQuality();
  play(60, () => 60);
  assert(falls >= 1, 'hopelessly slow for another reason: a level is given up');
  falls = 0;
  autoQuality(null, false);
  play(60, () => 60);
  assert(!falls && share === 1, 'switched off, it does nothing');
  console.log('the watch over slow frames: resolution first, a level last');
})().catch((e) => (console.error(e), process.exit(1)));
