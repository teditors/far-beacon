/* Sound and music (commission 5), made in the browser with the Web Audio API: no sound files.
   - The score (commission 7): every kind of place has a tune of its own, composed bar by bar by score.js from a theme
     rolled from the place's key (content/music.js): Baroque dances on a harpsichord in towns and halls, slow airs over
     washes of sound on the land by climate and hour, below ground, in the sky, at sea, beyond a door, in a fight.
     Short pieces mark a discovery, a win and a death. A change of place crossfades over a few seconds.
   - The world: wind (stronger high up and in storms), rain and hail, running water near a river or spring, the bustle
     of a town, a crackling fire by your camp, footsteps that sound like the ground underfoot (grass, sand, snow, stone,
     wood, water), creatures' calls, blows given and taken, and a soft click on every button.
   Sound starts only after the player's first tap or key (phones demand it), stops when the page is hidden, and is one
   look switch ('sound') with music and effects volumes and a mute in Menu, Settings. It costs a few oscillators and
   filtered noise at any one time. */
import { BAR, SPB, beatOn, setTune, until } from './folk/beat.js';
import { P, R, V } from './ctx.js';
import { SET, saveSettings } from './quality.js';
import { eventPiece, makeTune, nextBar } from './score.js';
import { TH } from './themeflag.js';
import { catSound, catVoice, useAudio } from './catsound.js';
import { roar } from './perils.js';
import { songsPlaying, updateSongs } from './catsongs.js';

if (SET.music === undefined) SET.music = 0.55;
if (SET.sfx === undefined) SET.sfx = 0.8;

let A = null, // the audio context, made on the first tap
  master,
  musicBus,
  sfxBus,
  sfxDull, // (C12) everything in the world goes through this filter, wide open except in fog
  verb,
  NOISE;
const on = () => !SET.mute;

function start() {
  if (A) {
    if (A.state === 'suspended' && !document.hidden) A.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !on()) return;
  A = new AC();
  master = A.createGain();
  master.gain.value = 0.9;
  master.connect(A.destination);
  musicBus = A.createGain();
  sfxBus = A.createGain();
  musicBus.connect(master);
  sfxDull = A.createBiquadFilter();
  sfxDull.type = 'lowpass';
  sfxDull.frequency.value = 20000;
  sfxBus.connect(sfxDull);
  sfxDull.connect(master);
  // a hall made of noise: the score and distant sounds sit in it
  verb = A.createConvolver();
  const len = Math.floor(A.sampleRate * 2.6),
    ir = A.createBuffer(2, len, A.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  verb.buffer = ir;
  const wet = A.createGain();
  wet.gain.value = 0.55;
  verb.connect(wet);
  wet.connect(musicBus);
  NOISE = A.createBuffer(1, A.sampleRate * 2, A.sampleRate);
  const nd = NOISE.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  useAudio(A, NOISE); // C9: the cat voices (catsound.js)
  makeAmbience();
  volumes();
}
function volumes() {
  if (!A) return;
  const t = A.currentTime;
  musicBus.gain.setTargetAtTime(on() ? SET.music * 0.5 : 0, t, 0.3);
  sfxBus.gain.setTargetAtTime(on() ? SET.sfx : 0, t, 0.1);
}
['pointerdown', 'keydown', 'touchstart'].forEach((e) => document.addEventListener(e, start, { passive: true }));
document.addEventListener('visibilitychange', () => {
  if (!A) return;
  if (document.hidden) A.suspend();
  else if (on()) A.resume();
});
function setVolume(kind, v) {
  if (kind === 'mute') SET.mute = !!v;
  else SET[kind] = v;
  saveSettings();
  if (on()) start();
  volumes();
}

/* ---------- small instruments ---------- */
const env = (g, t, a, peak, d) => {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
};
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
// a bell: a sine and an inharmonic partial, ringing out
function bell(t, m, vel, out) {
  for (const [mul, k] of [
    [1, 1],
    [2.76, 0.3],
    [5.4, 0.08],
  ]) {
    const o = A.createOscillator(),
      g = A.createGain();
    o.frequency.value = mtof(m) * mul;
    env(g, t, 0.005, vel * k, 2.8 / mul);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 3.2);
  }
}
// a plucked string: a triangle through a closing lowpass
function pluck(t, m, vel, out) {
  const o = A.createOscillator(),
    f = A.createBiquadFilter(),
    g = A.createGain();
  o.type = 'triangle';
  o.frequency.value = mtof(m);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(mtof(m) * 6, t);
  f.frequency.exponentialRampToValueAtTime(mtof(m) * 1.2, t + 0.6);
  env(g, t, 0.004, vel, 1.1);
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + 1.3);
}
// a soft pad: two detuned waves, slow in and out
function pad(t, m, vel, dur, out, wave) {
  const f = A.createBiquadFilter(),
    g = A.createGain();
  f.type = 'lowpass';
  f.frequency.value = Math.min(2400, mtof(m) * 3);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vel, t + dur * 0.4);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  for (const det of [-7, 6]) {
    const o = A.createOscillator();
    o.type = wave || 'triangle';
    o.frequency.value = mtof(m);
    o.detune.value = det;
    o.connect(f);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
  f.connect(g).connect(out);
}
// a reed of electricity whose mouth opens and shuts on each note
function wah(t, m, vel, dur, out) {
  const f = A.createBiquadFilter(),
    g = A.createGain();
  f.type = 'lowpass';
  f.Q.value = 7;
  f.frequency.setValueAtTime(420, t);
  f.frequency.linearRampToValueAtTime(2300, t + 0.07);
  f.frequency.exponentialRampToValueAtTime(520, t + Math.max(0.16, dur * 0.9));
  env(g, t, 0.006, vel * 0.42, Math.max(0.12, dur * 0.95));
  for (const [type, det] of [
    ['sawtooth', -5],
    ['square', 4],
  ]) {
    const o = A.createOscillator();
    o.type = type;
    o.frequency.value = mtof(m);
    o.detune.value = det;
    o.connect(f);
    o.start(t);
    o.stop(t + dur + 0.4);
  }
  f.connect(g).connect(out);
}
// a thick string struck with the thumb: a click, then all belly
function slap(t, m, vel, dur, out) {
  const o = A.createOscillator(),
    f = A.createBiquadFilter(),
    g = A.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(mtof(m) * 1.03, t);
  o.frequency.exponentialRampToValueAtTime(mtof(m), t + 0.03);
  f.type = 'lowpass';
  f.Q.value = 5;
  f.frequency.setValueAtTime(1500, t);
  f.frequency.exponentialRampToValueAtTime(180, t + 0.22);
  env(g, t, 0.004, vel * 1.5, Math.max(0.14, dur * 0.7));
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.4);
}
/* Sets of drums, by the bar: [beat, what, how loud]. what: a pitch for a skin, 'snap', 'hat' or 'log'. */
const KITS = {
  strut: [[0, 62, 0.42], [1.75, 62, 0.16], [2.5, 62, 0.26], [1, 'snap', 0.1], [3, 'snap', 0.1], ...[0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((b) => [b, 'hat', b % 1 ? 0.03 : 0.018]), [3.75, 'hat', 0.02]], // prettier-ignore
  feet: [
    [0, 74, 0.2],
    [1, 'clap', 0.09],
    [2, 82, 0.13],
    [3, 'clap', 0.09],
    [4, 78, 0.12],
    [5, 'clap', 0.08],
  ], // stamping and clapping (C16)
  logs: [[0, 96, 0.2], [1.5, 'log', 0.13], [2.5, 'log', 0.08], [3, 128, 0.1], [3.5, 'log', 0.06]], // prettier-ignore
};
function kitBar(name, t, spb, out, beats) {
  for (const [b, what, v] of KITS[name]) {
    if (b >= beats) continue;
    const at = t + b * spb;
    if (typeof what === 'number') drum(at, v, out, what);
    else if (what === 'snap') noiseHit(at, v, 1900, 0.13, out, 'bandpass', 0.7), drum(at, v * 0.6, out, 210);
    else if (what === 'clap')
      for (const d of [0, 0.012, 0.027])
        noiseHit(at + d + Math.random() * 0.008, v * 0.6, 1300 + d * 9000, 0.07, out, 'bandpass', 1.4);
    // (several pairs of hands)
    else if (what === 'hat') noiseHit(at, v, 8200, 0.045, out, 'highpass');
    else drum(at, v, out, 260), noiseHit(at, v * 0.2, 1100, 0.05, out, 'bandpass', 6);
  }
}
// a drum: a falling sine and a breath of noise
function drum(t, vel, out, pitch) {
  const o = A.createOscillator(),
    g = A.createGain();
  o.frequency.setValueAtTime(pitch || 110, t);
  o.frequency.exponentialRampToValueAtTime((pitch || 110) * 0.45, t + 0.25);
  env(g, t, 0.003, vel, 0.35);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.5);
  noiseHit(t, vel * 0.25, 900, 0.08, out);
}
function noiseHit(t, vel, freq, dur, out, type, q) {
  const s = A.createBufferSource(),
    f = A.createBiquadFilter(),
    g = A.createGain();
  s.buffer = NOISE;
  f.type = type || 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q || 1;
  env(g, t, 0.004, vel, dur);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 1.5);
  s.stop(t + dur + 0.05);
}

/* ---------- the score (commission 7: a tune for every place, composed by score.js) ---------- */
// The harpsichord: one oscillator with the spectrum of a string plucked near its end (strong upper partials, the ones
// at multiples of the pluck point missing), through a filter that closes as the note dies, and a quill's click.
let HARP = null;
function harpWave() {
  if (HARP) return HARP;
  const n = 32,
    re = new Float32Array(n),
    im = new Float32Array(n);
  for (let k = 1; k < n; k++) im[k] = (Math.abs(Math.sin(k * Math.PI * 0.13)) / k) * (k < 3 ? 1 : 1.3);
  return (HARP = A.createPeriodicWave(re, im));
}
function harpsichord(t, m, vel, dur, out) {
  const o = A.createOscillator(),
    f = A.createBiquadFilter(),
    g = A.createGain(),
    fr = mtof(m),
    ring = 0.25 + Math.max(0, 84 - m) * 0.018; // low strings ring longer
  o.setPeriodicWave(harpWave());
  o.frequency.value = fr;
  f.type = 'lowpass';
  f.frequency.setValueAtTime(Math.min(14000, fr * 12), t);
  f.frequency.setTargetAtTime(fr * 2.5, t + 0.01, ring * 0.6);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.003);
  g.gain.setTargetAtTime(0.0001, t + 0.004, ring);
  g.gain.setTargetAtTime(0.0001, t + Math.max(0.05, dur), 0.03); // the damper falls when the key is let go
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + Math.min(dur + 0.25, ring * 5));
}
/* The peoples' own instruments (commission 16; content/customs.js says what they are): each some waves of its own, one envelope. */
function hitOn(t, m, vel, out, parts, ring, hit) {
  for (const [mul, k, r] of parts) {
    const o = A.createOscillator(),
      g = A.createGain();
    o.frequency.value = mtof(m) * mul;
    env(g, t, 0.003, vel * k, ring * r);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + ring * r + 0.1);
  }
  if (hit) noiseHit(t, vel * hit[0], hit[1], 0.03, out, 'bandpass', 2);
}
const OWN = {
  // a hollow log
  log: (t, m, v, d, out) => hitOn(t, m, v * 1.25, out, [[1, 1, 1], [3.9, 0.22, 0.3], [2.02, 0.12, 0.5]], 0.42, [0.5, 900]), // prettier-ignore
  // a pan, a pipe, half a gate
  pan: (t, m, v, d, out) => hitOn(t, m, v * 0.85, out, [[1, 1, 1], [2.41, 0.42, 0.7], [3.93, 0.26, 0.45], [6.1, 0.12, 0.25]], 0.75, [0.35, 3200]), // prettier-ignore
  // gut strings on something crooked: two that do not quite agree
  harp: (t, m, v, d, out) => (pluck(t, m, v * 0.75, out), pluck(t + 0.016, m + 0.07, v * 0.4, out), hitOn(t, m + 12, v * 0.16, out, [[1, 1, 1]], 0.5)), // prettier-ignore
  // a wet finger on a glass: one cannot say when it began
  glass(t, m, vel, dur, out) {
    const g = A.createGain(),
      n = Math.max(0.6, dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.75, t + Math.min(0.35, n * 0.4));
    g.gain.setTargetAtTime(0.0001, t + n * 0.8, 0.35);
    for (const [mul, k] of [
      [1, 0.8],
      [1.003, 0.5],
      [2.0, 0.09],
      [3.01, 0.03],
    ]) {
      // prettier-ignore
      const o = A.createOscillator(),
        w = A.createGain();
      o.frequency.value = mtof(m) * mul;
      w.gain.value = k;
      o.connect(w).connect(g);
      o.start(t);
      o.stop(t + n + 1.6);
    }
    g.connect(out);
  },
  // small reeds in a box, blown by a bellows that somebody turns
  reed(t, m, vel, dur, out) {
    const f = A.createBiquadFilter(),
      g = A.createGain(),
      n = Math.max(0.08, dur * 0.88);
    f.type = 'lowpass';
    f.frequency.value = Math.min(5200, mtof(m) * 5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.42, t + 0.025);
    g.gain.setValueAtTime(vel * 0.42, t + n);
    g.gain.linearRampToValueAtTime(0.0001, t + n + 0.05);
    for (const [type, mul, det, k] of [
      ['square', 1, 0, 0.5],
      ['triangle', 1, 5, 0.8],
      ['triangle', 2, -4, 0.35],
    ]) {
      // prettier-ignore
      const o = A.createOscillator(),
        w = A.createGain();
      o.type = type;
      o.frequency.value = mtof(m) * mul;
      o.detune.value = det;
      w.gain.value = k;
      o.connect(w).connect(f);
      o.start(t);
      o.stop(t + n + 0.1);
    }
    f.connect(g).connect(out);
  },
};
// the organ of a temple or a crypt: two soft pipes, an octave apart, slow to speak
function organ(t, m, vel, dur, out) {
  const g = A.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vel * 0.7, t + 0.06);
  g.gain.setValueAtTime(vel * 0.7, t + Math.max(0.07, dur - 0.05));
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.15);
  for (const [mul, type, k] of [
    [1, 'sine', 1],
    [2, 'triangle', 0.35],
  ]) {
    const o = A.createOscillator(),
      og = A.createGain();
    o.type = type;
    o.frequency.value = mtof(m) * mul;
    og.gain.value = k;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + dur + 0.2);
  }
  g.connect(out);
}
// a wooden pipe (a recorder's breath): a sine that wavers a little, soft in and out
function pipe(t, m, vel, dur, out) {
  const o = A.createOscillator(),
    lfo = A.createOscillator(),
    lg = A.createGain(),
    g = A.createGain();
  o.frequency.value = mtof(m);
  lfo.frequency.value = 5.2;
  lg.gain.value = mtof(m) * 0.006;
  lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vel * 0.8, t + 0.07);
  g.gain.setTargetAtTime(0.0001, t + Math.max(0.1, dur * 0.9), 0.08);
  o.connect(g).connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(t + dur + 0.5);
  lfo.stop(t + dur + 0.5);
}
// Play one note of the score: its voice, and a trill (fast turns with the note above) or a turn when it has one.
// C9: the theme's sound bank (content/feline.js `sounds`), or null
const bank = () => (TH.id && (R.themeById(TH.id) || {}).sounds) || null;
function playNote(n, t, dur, out) {
  const b = bank(),
    cat = b && b.voices[n.voice],
    voice = n.voice,
    one = (tt, m, v, d) => {
      if (cat && catVoice(cat, tt, m, v, d, out)) return;
      if (voice === 'harpsichord' || voice === 'bass') harpsichord(tt, m, v * (voice === 'bass' ? 0.9 : 1), d, out);
      else if (voice === 'lute') pluck(tt, m, v, out);
      else if (voice === 'organ') organ(tt, m, v * 0.8, d, out);
      else if (voice === 'pipe') pipe(tt, m, v, d, out);
      else if (OWN[voice]) OWN[voice](tt, m, v, d, out);
      else if (voice === 'wah') wah(tt, m, v, d, out);
      else if (voice === 'slap') slap(tt, m, v, d, out);
      else if (voice === 'pad') pad(tt, m, v * 0.4, Math.max(1, d), out, 'sine');
      else if (voice === 'drone') pad(tt, m, v, Math.max(1, d), out, 'sine');
      else bell(tt, m, v * 0.6, out);
    };
  if (n.trill && dur > 0.3 && voice !== 'bell' && voice !== 'organ') {
    const s = 0.07,
      k = Math.min(8, Math.floor((dur * 0.6) / s));
    for (let i = 0; i < k; i++) one(t + i * s, i % 2 ? n.m : n.m + 2, n.v * 0.8, s);
    one(t + k * s, n.m, n.v, dur - k * s);
  } else if (n.turn && dur > 0.4 && voice !== 'bell' && voice !== 'organ') {
    const s = 0.08;
    [n.m + 2, n.m, n.m - 1].forEach((m, i) => one(t + i * s, m, n.v * 0.8, s));
    one(t + 3 * s, n.m, n.v, dur - 3 * s);
  } else one(t, n.m, n.v, dur);
}
/* Where the traveller is, as a key into content/music.js's places: the fight, the level, the town, the land by its
   climate and the hour. Interiors and other pieces add their own (KEYS: functions (S, rec) -> key or null). */
const KEYS = [];
function placeKey() {
  const S = V.S;
  if (!S) return 'land';
  if (S.combat) {
    const foe = R.foe(S);
    if (S.combat.calm) return 'land'; // nobody is fighting
    return foe && (foe.lair || foe.boss || foe.named || R.isGreat(S, foe)) ? 'fight:boss' : 'fight';
  }
  const rec = R.areaRec(S);
  for (const f of KEYS) {
    const k = f(S, rec);
    if (k) return k;
  }
  if (rec.kind === 'deep') return 'deep:' + rec.theme;
  if (rec.kind === 'vault') return 'vault';
  if (rec.kind === 'sky') return 'sky:' + rec.place;
  if (rec.kind === 'sea') return 'sea:' + rec.place;
  if (R.levelLook(S)) return 'deep';
  if (rec.kind === 'town') {
    const t = R.curTown(S),
      cul = t === S.town ? S.townCulture : t && t.culture,
      parts = t && !(cul && cul.rare) && R.folkAt(S, t).parts,
      by = parts && parts.skin !== parts.habits ? '+' + parts.skin : '',
      crowd = parts && R.crowdIn(S, S.area);
    if (crowd && crowd.kind === 'burial') return 'burial:' + parts.habits + by;
    if (parts)
      return (
        (crowd && crowd.kind === 'feast' && crowd.part !== 'morning' ? 'feast:' : 'folk:') +
        parts.habits +
        by +
        ':' +
        (t.id || 'town')
      );
    return 'town:' + ((cul && cul.rare) || (t && t.size) || 'town');
  }
  if (R.aloft && R.aloft(S)) return 'sky';
  if (S.weather.storm) return 'storm';
  if (S.player.swims || S.terrain[S.player.y * R.W + S.player.x] === R.DEEP) return 'sea';
  if (S.realm) return 'elsewhere:' + S.realm;
  if (S.curses && S.curses[R.outdoorRec(S).id]) return 'blight';
  const b = R.biomeOf(S),
    climate = (b.parts && b.parts.climate) || { salt: 'hot', taiga: 'cold', moor: 'wet' }[b.id] || 'temperate',
    h = R.clock(S).hour;
  return 'land:' + climate + ':' + (h >= 20 || h < 5 ? 'night' : 'day') + ':' + b.id;
}
const M = { key: null, tune: null, next: 0, gain: null, duck: 0 };
function music(now) {
  if (songsPlaying()) {
    // C9: Andrew's cat songs are playing (catsongs.js): the score falls silent, and starts afresh after
    if (M.gain) M.gain.gain.setTargetAtTime(0, now, 0.6);
    M.key = null;
    return;
  }
  const key = placeKey(),
    X = R.C.music;
  if (key !== M.key) {
    // a new tune for the new place, the old one fading out under it
    const old = M.gain;
    if (old) {
      old.gain.setTargetAtTime(0, now, 1.2);
      setTimeout(() => old.disconnect(), 6000);
    }
    M.gain = A.createGain();
    M.gain.gain.setValueAtTime(0.0001, now);
    M.gain.gain.setTargetAtTime(1, now, 1.5);
    M.gain.connect(musicBus);
    M.gain.connect(verb);
    M.key = key;
    M.tune = makeTune(X, key, Math.floor(Math.random() * 1e9));
    M.next = Math.max(M.next, now + 0.1);
    if (M.tune.place.onBeat) M.next = now + until(BAR) + (until(BAR) < 0.12 ? BAR * SPB : 0); // on the one
  }
  const tu = M.tune,
    pl = tu.place,
    out = M.gain;
  // schedule a bar ahead at a time
  while (M.next < now + 0.6) {
    const t = M.next,
      bar = nextBar(tu),
      len = bar.beats * bar.spb;
    for (const n of bar.notes) playNote(n, t + n.t * bar.spb, n.d * bar.spb, out);
    // the old washes under the land's airs: a drone on the key note, a pad on the bar's chord
    const b = bank(); // C9: in Super Feline Mode the washes purr
    if (pl.drone && tu.bar % 2 === 1)
      (b && catVoice(b.voices.drone, t, bar.chord[0] - 12, 0.08, len * 2.1, out)) ||
        pad(t, bar.chord[0] - 12, 0.045, len * 2.1, out, 'sine');
    if (pl.pad && tu.bar % 2 === 0) {
      if (b && b.voices.pad) catVoice(b.voices.pad, t, bar.chord[0], 0.05, len * 1.9, out);
      else for (const m of bar.chord) pad(t, m, 0.024, len * 1.9, out, 'triangle');
    }
    if (pl.kit) kitBar(pl.kit, t, bar.spb, out, bar.beats);
    M.beats = (M.beats || 0) + bar.beats;
    setTune(performance.now() / 1000 + (M.next - A.currentTime), M.beats - bar.beats, bar.spb);
    if (pl.drums)
      for (let i = 0; i < bar.beats; i++)
        if (i !== 3 || Math.random() < 0.5) drum(t + i * bar.spb, i === 0 ? 0.3 : 0.18, out, i === 0 ? 90 : 120);
    M.next += len;
  }
}
// A short piece for an event, over the score (which bows out under it for a moment).
let lastEvent = 0;
function eventMusic(kind) {
  if (!A || !on() || A.state !== 'running') return;
  const now = A.currentTime;
  if (kind === 'discovery' && now - lastEvent < 4) return; // not a fanfare for every step
  lastEvent = now;
  const notes = eventPiece(R.C.music, kind, Math.floor(Math.random() * 1e9)),
    g = A.createGain(),
    end = notes.reduce((a, n) => Math.max(a, n.t + n.d), 0);
  g.gain.value = 1;
  g.connect(musicBus);
  g.connect(verb);
  for (const n of notes) playNote(n, now + 0.05 + n.t, n.d, g);
  setTimeout(() => g.disconnect(), (end + 4) * 1000);
  if (M.gain) {
    M.gain.gain.setTargetAtTime(kind === 'discovery' ? 0.45 : 0.1, now, 0.15);
    M.gain.gain.setTargetAtTime(1, now + end, 1.2);
  }
}
R.on('learned', () => eventMusic('discovery'));
R.on('plotDone', () => eventMusic('discovery'));
// The script (C11): a line read is a few quiet bells; a sealed door is stone on stone, and one that opens, a long breath
R.on('readLine', () => {
  if (!A || !on()) return;
  for (const [i, m] of [62, 69, 74, 77].entries()) bell(A.currentTime + 0.05 + i * 0.16, m, 0.05, sfxBus);
});
R.on('sealTried', (s, d) => {
  if (!A || !on()) return;
  const t = A.currentTime;
  for (let i = 0; i < 3; i++)
    noiseHit(t + i * 0.22, 0.25, 240, 0.2, sfxBus, 'lowpass'), drum(t + i * 0.22, 0.22, sfxBus, 55 + i * 8);
  noiseHit(t + 0.7, d.open ? 0.3 : 0.18, d.open ? 180 : 320, d.open ? 1.8 : 0.5, sfxBus, 'lowpass');
  if (d.open) for (const [i, m] of [50, 57, 62].entries()) bell(t + 1.5 + i * 0.2, m, 0.07, sfxBus);
});
R.on('scared', () => A && on() && (blow(A.currentTime), noiseHit(A.currentTime + 0.1, 0.25, 1400, 0.6, sfxBus, 'bandpass', 1)));

/* ---------- the world ---------- */
const AMB = {};
function loopNoise(type, freq, q) {
  const s = A.createBufferSource(),
    f = A.createBiquadFilter(),
    g = A.createGain();
  s.buffer = NOISE;
  s.loop = true;
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q || 0.7;
  g.gain.value = 0;
  s.connect(f).connect(g).connect(sfxBus);
  s.start();
  return { f, g };
}
function makeAmbience() {
  AMB.wind = loopNoise('bandpass', 500, 0.6);
  AMB.rain = loopNoise('highpass', 2500, 0.5);
  AMB.water = loopNoise('bandpass', 1100, 1.2);
  AMB.bustle = loopNoise('bandpass', 380, 1.5);
  AMB.rush = loopNoise('lowpass', 620, 0.4); // C16: water coming down between hills
  AMB.fire = loopNoise('lowpass', 420, 0.8); // C12: grass burning, and a river over its banks
}
const level = (n, v, k) => n.g.gain.setTargetAtTime(v, A.currentTime, k || 0.6);
/* Water near the traveller: { near (0 to 1), rush (0 to 1: how much of it comes down a slope, which is heard from much further than a slow river) }. */
const FAR = 7;
let heardAt = { key: '' };
function waterNear(S) {
  if (R.levelLook(S)) return { near: 0, rush: 0 };
  const { x, y } = S.player,
    key = [S.seed, S.area, x, y].join();
  if (heardAt.key === key) return heardAt;
  let near = 0,
    rush = 0;
  for (let dy = -FAR; dy <= FAR; dy++)
    for (let dx = -FAR; dx <= FAR; dx++) {
      const xx = x + dx,
        yy = y + dy,
        d = Math.hypot(dx, dy);
      if (d > FAR || xx < 1 || yy < 1 || xx >= R.W - 1 || yy >= R.H - 1) continue;
      const i = yy * R.W + xx,
        st = S.sites[i],
        river = S.terrain[i] === 4;
      if (river || (st && (st.kind === 'spring' || st.kind === 'pool' || st.kind === 'well')))
        near = Math.max(near, d <= 2.9 ? 1 - d / 3 : river ? 0.12 * (1 - d / FAR) : 0);
      // between hills it runs
      if (river && R.areaRec(S).kind !== 'town') {
        const steep = [1, -1, R.W, -R.W].filter((k) => S.terrain[i + k] === 2).length;
        if (steep) rush = Math.max(rush, Math.min(1, 0.45 + steep * 0.3) * (1 - d / (FAR + 0.5)) ** 1.4);
      }
    }
  return (heardAt = { key, near, rush });
}
/* People talking, further off than one can make out: short vowels at the pitches of voices, how many a second by how many are about. pan: through a wall there is
   only the low half of it. */
const TALKS = { next: 0, laugh: 0 };
function murmur(now, much, dull) {
  if (much < 0.02 || now < TALKS.next) return;
  TALKS.next = now + (0.05 + Math.random() * 0.24) / Math.sqrt(much);
  const v = (0.008 + Math.random() * 0.012) * Math.min(1.6, 0.5 + much),
    f = dull
      ? 170 + Math.random() * 160
      : [280, 340, 430, 520, 660][Math.floor(Math.random() * 5)] * (0.9 + Math.random() * 0.25);
  noiseHit(now, v * (dull ? 2.2 : 1), f, 0.07 + Math.random() * 0.12, sfxBus, 'bandpass', 7);
  if (!dull) noiseHit(now, v * 0.35, f * 3.1, 0.06, sfxBus, 'bandpass', 5);
  if (much > 0.9 && now > TALKS.laugh) {
    // somebody laughs
    TALKS.laugh = now + 5 + Math.random() * 14;
    const p = 230 + Math.random() * 190;
    for (let i = 0; i < 4 + Math.random() * 3; i++) glide(now + i * 0.14, p * (1.12 - i * 0.05), p * (0.92 - i * 0.05), 0.09, 0.012 * (dull ? 0.6 : 1), 'triangle'); // prettier-ignore
  }
}
// how lively the street is: by the hour, and by what day it is
function lively(S) {
  const h = R.clockHour(S.time),
    c = R.crowdIn(S, S.area),
    day = Math.max(0, Math.min(1, (h - 5.5) / 2, (22.5 - h) / 3)) * 0.42;
  if (c && c.kind === 'burial') return 0.03;
  return day + (c ? Math.min(1.5, c.folk.length / 22) : 0);
}
// an inn of an evening, through its wall: { much, near } or null
function innBy(S) {
  const h = R.clockHour(S.time);
  if (h < 17 || h >= 23.2 || !R.interiorsOn(S, S.area)) return null;
  let best = 0;
  for (const b of R.buildingsOf(S, S.area))
    if (b.kind === 'inn') {
      const dx = Math.max(b.x0 - S.player.x, 0, S.player.x - b.x1),
        dy = Math.max(b.y0 - S.player.y, 0, S.player.y - b.y1);
      best = Math.max(best, 1 - Math.hypot(dx, dy) / 5);
    }
  return best > 0 ? best : null;
}
let gust = 0,
  lastWalk = 0,
  nextCall = 0,
  nextClink = 0,
  nextCrackle = 0,
  nextThump = 0;
const seen = { hp: null, chp: null, combat: false };
function world(now, dt) {
  const S = V.S,
    look = R.levelLook(S),
    rec = R.areaRec(S),
    under = look && !look.void,
    storm = S.weather.storm ? R.stormOfNow(S) : null,
    stormName = storm ? (storm.name || '').toLowerCase() : '',
    up = R.aloft && R.aloft(S);
  // wind: always a little outdoors, gusting; more aloft and in a storm; little below ground
  gust += dt * 0.3;
  const w = under ? 0.01 : (0.035 + 0.025 * Math.sin(gust) * Math.sin(gust * 0.37)) * (storm ? 3 : 1) * (up ? 2.2 : 1);
  level(AMB.wind, w, 1);
  AMB.wind.f.frequency.setTargetAtTime(380 + 260 * (0.5 + 0.5 * Math.sin(gust * 0.7)) + (up ? 300 : 0), now, 1);
  // rain and hail on the land; nothing indoors but a hush
  const wet = storm && !under && /rain|hail|storm|sleet/.test(stormName) && !/dust|sand|ash/.test(stormName);
  // C12: a fire on the land, heard before it is here; a river in flood; and in fog everything is further off
  const burn = under ? 0 : roar(S),
    up2 = !under && R.hazardsNear(S, 2).some((h) => h.kind === 'flood') ? 1 : 0;
  level(AMB.fire, Math.max(burn * burn * 0.3, up2 * 0.16), 0.9);
  AMB.fire.f.frequency.setTargetAtTime(burn ? 420 + 500 * burn * Math.random() : 260, now, 0.15);
  if (burn > 0.4 && now > nextCrackle) {
    nextCrackle = now + 0.04 + Math.random() * 0.3;
    noiseHit(now, 0.03 + 0.05 * burn * Math.random(), 1500 + Math.random() * 3000, 0.04, sfxBus, 'highpass');
  }
  sfxDull.frequency.setTargetAtTime(!under && R.fogNow(S) ? 900 : 20000, now, 1.5);
  level(AMB.rain, wet ? (rec.kind === 'town' ? 0.05 : 0.08) : 0, 1.2);
  const flow = under ? { near: 0, rush: 0 } : waterNear(S);
  level(AMB.water, flow.near * 0.06 + flow.rush * 0.05, 0.8);
  AMB.water.f.frequency.setTargetAtTime(1100 - 380 * flow.rush, now, 0.8);
  level(AMB.rush, flow.rush * 0.11, 1);
  const out = rec.kind === 'town' ? lively(S) : 0;
  level(AMB.bustle, out ? (0.014 + 0.03 * Math.min(1.4, out)) * (1 + 0.35 * Math.sin(now * 0.5)) : 0, 1);
  murmur(now, out, false);
  if (rec.kind === 'house') {
    const c = R.crowdIn(S, S.area);
    if (c) murmur(now, Math.min(1.6, c.folk.length / 6), false);
  } else if (rec.kind === 'town') {
    // the inn, through its wall: talk, and somebody's foot
    const inn = innBy(S);
    if (inn) murmur(now, inn * 1.3, true);
    if (inn && now > nextThump) (nextThump = now + 0.58), drum(now + 0.02, 0.05 * inn * inn, sfxBus, 70);
  }
  // the town: now and then a hammer, a cart, a voice-like murmur
  if (rec.kind === 'town' && now > nextClink && out > 0.2) {
    const wait = 1.5 + Math.random() * 4;
    nextClink = beatOn() ? now + until(1) + SPB * Math.round(wait / SPB) - 0.02 : now + wait; // (hammers on the beat, where there is one)
    if (Math.random() < 0.5) noiseHit(now, 0.05, 2400 + Math.random() * 1200, 0.12, sfxBus, 'bandpass', 8);
    else pluck(now, 72 + Math.floor(Math.random() * 5) * 2, 0.02, sfxBus);
  }
  strikes(S, rec, now);
  // a fire crackles at your camp
  const camp =
    S.camp &&
    S.camp.area === S.area &&
    Math.abs((S.camp.i % R.W) - S.player.x) + Math.abs(Math.floor(S.camp.i / R.W) - S.player.y) <= 1;
  if (camp && now > nextCrackle) {
    nextCrackle = now + 0.05 + Math.random() * 0.4;
    noiseHit(now, 0.03 + Math.random() * 0.05, 1800 + Math.random() * 3000, 0.03, sfxBus, 'highpass');
  }
  // footsteps, a stride apart, sounding like the ground
  const stride = 1.7;
  if (P.walked - lastWalk > stride) {
    lastWalk = P.walked;
    step(now, S, look);
  } else if (P.walked < lastWalk) lastWalk = P.walked;
  // creatures call now and then when near
  if (now > nextCall) {
    nextCall = now + 6 + Math.random() * 10;
    const c = R.living(S).find((c) => Math.abs(c.x - S.player.x) + Math.abs(c.y - S.player.y) <= 4 && !c.bound);
    if (c) call(now, R.spOf(S, c).form, 0.08);
  }
  // a fight: the blows, the hurts, the creature's cry when it begins
  const cbt = S.combat,
    foe = cbt && R.foe(S);
  if (cbt && !seen.combat && foe) {
    call(now, R.spOf(S, foe).form, 0.18);
    const b = bank();
    if (b && b.events.danger) catSound(b.events.danger, now + 0.7, 0.22, sfxBus); // C9: and you hiss back
  }
  seen.combat = !!cbt;
  if (seen.hp !== null && S.player.hp < seen.hp) hurt(now);
  seen.hp = S.player.hp;
  const chp = foe ? foe.hp : null;
  if (seen.chp !== null && chp !== null && chp < seen.chp) blow(now);
  seen.chp = chp;
}
// C14: where the hall has a clock, it strikes the hour, and gets the number right
let struck = null;
function strikes(S, rec, now) {
  const hour = Math.floor((S.time + 360) / 60),
    was = struck;
  struck = hour;
  if (was === null || hour === was || hour - was > 2 || rec.kind !== 'town') return;
  if (R.folkAt(S, R.curTown(S)).parts.habits !== 'burghers') return;
  for (let i = 0; i < ((hour + 11) % 12) + 1; i++)
    bell(now + 0.1 + i * 1.25, 52, 0.09, sfxBus), bell(now + 0.1 + i * 1.25, 59, 0.03, sfxBus);
}
function step(t, S, look) {
  const ti = S.player.y * R.W + S.player.x,
    ter = S.terrain[ti],
    b = R.biomeOf(S),
    climate = (b.parts && b.parts.climate) || { salt: 'hot', taiga: 'cold', moor: 'wet' }[b.id] || 'temperate',
    kind = R.areaRec(S).kind;
  let ground = 'grass';
  if (look) ground = look.kit === 'planks' ? 'wood' : look.void && !look.kit ? 'grass' : 'stone';
  else if (kind === 'town') ground = 'stone';
  else if (ter === 4 || ter === R.DEEP) ground = 'water';
  else if (climate === 'cold') ground = 'snow';
  else if (climate === 'hot' || climate === 'ashen' || climate === 'steppe') ground = 'sand';
  else if (ter === 2) ground = 'stone';
  const v = 0.05 + Math.random() * 0.02;
  if (ground === 'grass') noiseHit(t, v, 500 + Math.random() * 200, 0.09, sfxBus, 'lowpass');
  else if (ground === 'sand') noiseHit(t, v, 2200 + Math.random() * 800, 0.1, sfxBus, 'bandpass', 0.8);
  else if (ground === 'snow') {
    noiseHit(t, v, 1500, 0.13, sfxBus, 'bandpass', 2);
    noiseHit(t + 0.03, v * 0.6, 3500, 0.06, sfxBus, 'highpass');
  } else if (ground === 'water') noiseHit(t, v * 1.3, 900 + Math.random() * 400, 0.18, sfxBus, 'bandpass', 3);
  else if (ground === 'wood') drum(t, v * 0.8, sfxBus, 180 + Math.random() * 30);
  else noiseHit(t, v * 1.1, 3000 + Math.random() * 1500, 0.04, sfxBus, 'bandpass', 4);
}
// C12: the sound of the land being trouble. Each is heard when you are warned of it, softly, and again when it happens.
const LAND = {
  // a low note bent downward, then a crack that runs away from you
  ice(t, v) {
    glide(t, 210, 95, 0.9, v * 0.8, 'sine');
    for (let i = 0; i < 7; i++)
      noiseHit(t + 0.25 + i * i * 0.012, v * (0.9 - i * 0.1), 3800 - i * 260, 0.05, sfxBus, 'bandpass', 5);
  },
  sand(t, v) {
    glide(t, 160, 60, 0.45, v, 'sine');
    noiseHit(t + 0.2, v * 0.6, 420, 0.35, sfxBus, 'lowpass');
  },
  // pebbles, and then what they were holding up
  rock(t, v) {
    for (let i = 0; i < 9; i++)
      noiseHit(t + i * 0.11 + Math.random() * 0.07, v * (0.3 + 0.08 * i), 2600 - i * 200, 0.05, sfxBus, 'bandpass', 4);
    if (v > 0.12) for (let i = 0; i < 5; i++) noiseHit(t + 0.8 + i * 0.16, v * 1.3, 170, 0.5, sfxBus, 'lowpass');
  },
  flood(t, v) {
    noiseHit(t, v, 300, 1.8, sfxBus, 'lowpass');
    noiseHit(t + 0.3, v * 0.5, 1200, 1.4, sfxBus, 'bandpass', 1);
  },
  fire(t, v) {
    noiseHit(t, v, 700, 1.2, sfxBus, 'lowpass');
    for (let i = 0; i < 8; i++) noiseHit(t + Math.random(), v * 0.4, 2400 + Math.random() * 2600, 0.04, sfxBus, 'highpass');
  },
};
const PEOPLE = {
  asked: [330, 420],
  shaft: [300, 250],
  child: [520, 430],
  mired: [170, 140],
  follower: [200, 180],
  camp: [190, 170],
};
function glide(t, a, b, dur, vel, type) {
  const o = A.createOscillator(),
    g = A.createGain();
  o.type = type;
  o.frequency.setValueAtTime(a, t);
  o.frequency.exponentialRampToValueAtTime(b, t + dur);
  env(g, t, 0.03, vel, dur);
  o.connect(g).connect(sfxBus);
  g.connect(verb);
  o.start(t);
  o.stop(t + dur + 0.2);
}
function landSound(id, v) {
  if (!A || !on()) return;
  const b = bank(),
    t = A.currentTime;
  if (b && b.events.danger) return void catSound(b.events.danger, t, v, sfxBus);
  if (LAND[id]) LAND[id](t, v);
  else if (PEOPLE[id]) {
    // a voice without words: two notes, the second lower or higher as the voice is
    const [p, q] = PEOPLE[id];
    glide(t, p, q, 0.28, v * 0.7, 'triangle');
    glide(t + 0.34, q * 1.05, q * 0.86, 0.4, v * 0.6, 'triangle');
  }
}
R.on('hazardSeen', (s, d) => landSound(d.kind, 0.09));
R.on('momentBegun', (s, d) => landSound(d.id, 0.22));
R.on('momentAnswered', (s, d) => {
  if (!A || !on()) return;
  if (!d.ok) return landSound(s.moment ? s.moment.id : d.id, 0.16);
  const t = A.currentTime,
    b = bank();
  if (b && catSound(b.events.kill, t, 0.2, sfxBus)) return;
  for (const [i, m] of [62, 69].entries()) bell(t + i * 0.16, m, 0.05, sfxBus);
});
// somebody at your door: three knocks on wood (commission 13)
R.on(
  'atDoor',
  () =>
    A &&
    on() &&
    [0, 0.22, 0.44].forEach((d, i) => noiseHit(A.currentTime + 0.5 + d, 0.3, 260 - i * 20, 0.09, sfxBus, 'bandpass', 3)),
);
R.on('strayed', () => A && on() && [57, 56, 51].forEach((m, i) => bell(A.currentTime + i * 0.4, m, 0.05, sfxBus)));
R.on('righted', () => A && on() && [57, 64, 69].forEach((m, i) => bell(A.currentTime + i * 0.13, m, 0.05, sfxBus)));
// from what pitch, to what pitch, how long, and of what sort
const VOICES = {
  hound: [440, 700, 1.4, 'sawtooth'],
  brute: [90, 60, 0.7, 'sawtooth'],
  wight: [220, 180, 2.2, 'sine'],
  grazer: [165, 130, 0.9, 'sawtooth'],
  fox: [900, 620, 0.22, 'sawtooth'],
  boar: [75, 110, 0.3, 'square'],
  lantern: [262, 330, 3, 'sine'],
  hill: [48, 38, 3.2, 'sawtooth'],
};
// a creature's voice, by form: a hound's howl, a brute's grunt, a wight's moan, a serpent's hiss
function call(t, form, vel) {
  const bk = bank();
  if (bk && bk.calls[form] && catSound(bk.calls[form], t, vel, sfxBus)) return;
  if (form === 'serpent') return noiseHit(t, vel * 0.8, 5000, 0.9, sfxBus, 'highpass');
  if (form === 'bird') {
    // three or four caws, not together
    for (let i = 0; i < 4; i++)
      noiseHit(t + i * 0.27 + Math.random() * 0.1, vel * 0.7, 1300 + Math.random() * 500, 0.16, sfxBus, 'bandpass', 6);
    return;
  }
  const o = A.createOscillator(),
    f = A.createBiquadFilter(),
    g = A.createGain(),
    [a, b, dur, type] = VOICES[form] || VOICES.wight;
  o.type = type;
  o.frequency.setValueAtTime(a, t);
  o.frequency.linearRampToValueAtTime(b, t + dur * 0.4);
  o.frequency.linearRampToValueAtTime(a * 0.8, t + dur);
  f.type = 'lowpass';
  f.frequency.value = form === 'brute' ? 500 : 1400;
  env(g, t, dur * 0.25, vel, dur * 0.75);
  o.connect(f).connect(g).connect(sfxBus);
  g.connect(verb);
  o.start(t);
  o.stop(t + dur + 0.1);
}
const blow = (t) => (noiseHit(t, 0.35, 700, 0.12, sfxBus, 'lowpass'), drum(t, 0.3, sfxBus, 70));
const hurt = (t) => (noiseHit(t, 0.3, 400, 0.2, sfxBus, 'lowpass'), pluck(t, 40, 0.15, sfxBus));
// a swish for a blow that misses, from the action itself
R.on('did', (s, d) => {
  if (!A || !on()) return;
  const t = A.currentTime;
  const b = bank(),
    ev = b && b.events[d.id];
  if (ev) catSound(ev, t, 0.3, sfxBus); // C9: a purr when you nap, a hiss when you strike...
  if (d.id === 'attack') noiseHit(t, 0.12, 1600, 0.18, sfxBus, 'bandpass', 0.7);
  else if (d.id === 'drink' || d.id === 'fill' || d.id === 'fillWater') noiseHit(t, 0.08, 900, 0.4, sfxBus, 'bandpass', 4);
});
R.on('killed', () => {
  if (!A || !on()) return;
  const t = A.currentTime,
    b = bank();
  if (b && catSound(b.events.kill, t, 0.25, sfxBus)) return;
  for (const [i, m] of [67, 71, 74].entries()) bell(t + i * 0.12, m, 0.06, sfxBus);
});
// a soft click on every button
document.addEventListener('click', (e) => {
  if (!A || !on() || !(e.target && e.target.closest && e.target.closest('button'))) return;
  const t = A.currentTime,
    b = bank();
  if (b && b.events.click && catSound(b.events.click, t, 0.08, sfxBus)) return; // a little chirp on every button
  const o = A.createOscillator(),
    g = A.createGain();
  o.frequency.setValueAtTime(1300, t);
  o.frequency.exponentialRampToValueAtTime(700, t + 0.05);
  env(g, t, 0.002, 0.05, 0.06);
  o.connect(g).connect(sfxBus);
  o.start(t);
  o.stop(t + 0.1);
});

// every frame, from the frame loop
let lastUpdate = 0;
function updateSound(dt) {
  if (!A || !V.S || A.state !== 'running') return;
  if (!on()) return;
  const now = A.currentTime;
  if (now - lastUpdate < 0.1) return; // ten times a second is plenty
  lastUpdate = now;
  if ((updateSound.n = (updateSound.n || 0) + 1) % 10 === 0) updateSongs(); // C9: once a second
  music(now);
  world(now, 0.1);
  // the end of a run: a full close for a win, a lament for a death
  const over = V.S.over ? (V.S.over.won ? 'win' : 'death') : null;
  if (over && over !== seen.over) eventMusic(over);
  seen.over = over;
}
// for the tests: how loud the sound is now (the peak and the mean of the last few hundredths of a second)
let METER = null;
function soundLevel() {
  if (!A) return null;
  if (!METER) {
    METER = A.createAnalyser();
    METER.fftSize = 2048;
    master.connect(METER);
  }
  const d = new Float32Array(METER.fftSize);
  METER.getFloatTimeDomainData(d);
  let peak = 0,
    sum = 0;
  for (const x of d) (peak = Math.max(peak, Math.abs(x))), (sum += x * x);
  return { peak, rms: Math.sqrt(sum / d.length) };
}
const soundState = () => ({ running: !!A && A.state === 'running', mood: M.key, level: soundLevel() });
export { updateSound, setVolume, soundState, KEYS as MUSIC_KEYS, eventMusic };
