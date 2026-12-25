// The band in a tavern: a fiddle, a squeezebox, a plucked guitar, a bass and a soft drum, all made on the spot, playing the old tunes in tunes.js. No files.
import { SETS, TUNES } from './tunes.js';
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, SHARPS = 'FCGDAEB';
/** Reads a tune written in letters: C is middle C, c the octave above, c' above that and C, below; ^ sharp, _ flat, = natural; a number or a / after it for its length; a>b a long and a short; a- tied to the next; z a rest; | a bar. sharps: of the key, with minus for flats. Gives { p: pitch by number, 60 for middle C, or null; d: length in units; t: where it starts }. */
export function read(abc, sharps = 0) {
  const key = {}; for (const c of sharps > 0 ? SHARPS.slice(0, sharps) : [...SHARPS].reverse().slice(0, -sharps)) key[c] = Math.sign(sharps); let here = {}, t = 0, lent = 0, tied = false; const out = [];
  for (const m of abc.matchAll(/(\||[\^_=]?[A-Ga-gz][,']*)(\d*)(\/?)(\d*)(-?)(>?)/g)) {
    if (m[1] === '|') { here = {}; continue; } let d = (Number(m[2]) || 1) / (m[3] ? Number(m[4]) || 2 : 1) - lent; lent = m[6] ? d / 2 : 0; d += lent; const [, sign, l, oct] = m[1].match(/([\^_=]?)([A-Ga-gz])([,']*)/), C = l.toUpperCase(); if (sign) here[C + l + oct] = { '^': 1, _: -1, '=': 0 }[sign];
    const p = l === 'z' ? null : 60 + STEP[C] + (l === C ? 0 : 12) + [...oct].reduce((a, c) => a + (c === ',' ? -12 : 12), 0) + (here[C + l + oct] ?? key[C] ?? 0); if (tied && out.at(-1)?.p === p) out.at(-1).d += d; else out.push({ t, d, p }); tied = !!m[5]; t += d;
  }
  return out;
}
/** A chord for each bar: of the few that belong to the key, the one that has most of the bar's notes in it. home: the pitch of the key note; minor or not. */
export function chords(notes, { bar, up = 0, home, minor }) {
  const end = notes.at(-1).t + notes.at(-1).d, n = Math.ceil((end - up) / bar - 1e-6), L = minor ? [[0, 3, 7], [7, 11, 14], [10, 14, 17], [3, 7, 10], [5, 8, 12]] : [[0, 4, 7], [7, 11, 14], [5, 9, 12]], out = [];
  for (let i = 0; i < n; i++) { const a = up + i * bar, b = a + bar; let best = L[0], most = -1; for (const [k, c] of L.entries()) { let w = i === 0 || i === n - 1 ? (k === 0 ? bar : 0) : k === 0 ? 0.2 : 0; for (const q of notes) { if (q.p === null) continue; const over = Math.min(b, q.t + q.d) - Math.max(a, q.t); if (over > 0 && c.some((x) => (((q.p - home - x) % 12) + 12) % 12 === 0)) w += over * (q.t <= a + 1e-6 ? 1.6 : 1); } if (w > most) { most = w; best = c; } } out.push({ t: a, c: best.map((x) => home + x) }); }
  return out;
}
/** A tune made ready: its notes, chords, and how long it is, in units. */
export const ready = (T) => { const notes = read(T.abc, T.sharps), last = notes.at(-1); return { ...T, notes, chords: chords(notes, T), long: last.t + last.d }; };
/** Who plays what, for each nation. lead: the tune; under: the chords; drum: how loud. */
export const BANDS = { britain: { lead: ['fiddle'], under: 'box', drum: 0.7 }, spain: { lead: ['pluck'], under: 'strum', drum: 0.5 }, france: { lead: ['box'], under: 'pluck', drum: 0.45 }, dutch: { lead: ['box', 'fiddle'], under: 'box', drum: 0.9 }, black: { lead: ['fiddle', 'box'], under: 'strum', drum: 1 } };
const hz = (p) => 440 * 2 ** ((p - 69) / 12);
export function makeBand(ctx, noise, dest) {
  const all = ctx.createGain(), wet = ctx.createDelay(0.2), back = ctx.createGain(); all.gain.value = 0; all.connect(dest); wet.delayTime.value = 0.071; back.gain.value = 0.2; all.connect(wet); wet.connect(back); back.connect(wet); back.connect(dest); /* the walls of the room */
  const swell = (t, len, v, up, down) => { const g = ctx.createGain(), e = Math.max(t + up, t + len - down); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.setValueAtTime(v * 0.86, e); g.gain.linearRampToValueAtTime(0, e + down); return [g, e + down + 0.02]; };
  const ping = (t, len, v) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0002, t + len); return [g, t + len + 0.02]; };
  const osc = (type, f, t, end, to, cents = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = cents; o.connect(to); o.start(t); o.stop(end); return o; }, filter = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const PLAY = {
    fiddle(t, len, p, v) { const [g, end] = swell(t, len, v * 0.16, 0.035, 0.05), f = filter('lowpass', 2900, 0.6, g), b = filter('peaking', 1150, 1.1, f); b.gain.value = 5; g.connect(all); const l = [osc('sawtooth', hz(p), t, end, b, -3), osc('sawtooth', hz(p), t, end, b, 4)]; if (len > 0.22) { const w = ctx.createGain(); w.gain.setValueAtTime(0, t); w.gain.linearRampToValueAtTime(11, t + Math.min(len, 0.4)); osc('sine', 5.4, t, end, w); for (const o of l) w.connect(o.detune); } },
    box(t, len, p, v) { const [g, end] = swell(t, len * 0.94, v * 0.085, 0.028, 0.045), f = filter('lowpass', 2300, 0.5, g); g.connect(all); osc('square', hz(p), t, end, f, -6); osc('sawtooth', hz(p), t, end, f, 7); }, // two reeds, not quite in tune with each other
    pluck(t, len, p, v) { const [g, end] = ping(t, Math.max(0.5, len * 1.6), v * 0.3), f = filter('lowpass', 2600, 0.7, g); f.frequency.setValueAtTime(3400, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.35); g.connect(all); osc('triangle', hz(p), t, end, f); osc('sawtooth', hz(p), t, end, f, 3).detune.value = 3; },
    bass(t, len, p, v) { const [g, end] = ping(t, 0.55, v * 0.3); g.connect(all); osc('triangle', hz(p), t, end, g); },
    drum(t, v) { const [g, end] = ping(t, 0.2, v * 0.4), o = osc('sine', 120, t, end, g); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.11); g.connect(all); if (!noise) return; const [h] = ping(t, 0.05, v * 0.13), s = ctx.createBufferSource(), f = filter('bandpass', 420, 0.8, h); s.buffer = noise; s.connect(f); h.connect(all); s.start(t, Math.random() * 6); s.stop(t + 0.07); },
  };
  let T = null, B = BANDS.britain, folk = null, at = 0, turn = 0, i = 0, k = 0, pulse = 0, rest = 0, last = ''; const q = { name: '' };
  /** The next tune: one of the nation's own, and not the last one again. */
  function choose(one) { const l = SETS[folk] ?? SETS.britain, m = l.filter((n) => n !== last); last = one ?? (m.length ? m : l)[Math.floor(Math.random() * (m.length || l.length))]; T = ready(TUNES[last]); B = BANDS[folk] ?? BANDS.britain; turn = i = k = pulse = 0; q.name = TUNES[last].name; }
  /** Plays everything that falls before a moment. Kept a little ahead of the clock. */
  function until(end) {
    const u = 60 / T.pace / T.beat, when = (x) => at + (turn * T.long + x) * u, up = T.up ?? 0;
    for (;;) {
      const n = T.notes[i], c = T.chords[k], b = up + pulse * T.beat, more = [[n && n.t, 0], [c && c.t, 1], [b < T.long - 1e-6 ? b : undefined, 2]].filter((x) => x[0] !== undefined).sort((p, r) => p[0] - r[0])[0];
      if (!more) { if (++turn >= T.times) { at = when(0); T = null; rest = at + 3 + Math.random() * 4; return; } i = k = pulse = 0; continue; } const t = when(more[0]); if (t >= end) return; const real = Math.max(t, ctx.currentTime);
      if (more[1] === 0) { i++; if (n.p !== null) for (const [j, who] of B.lead.entries()) PLAY[who](real + Math.random() * 0.008, n.d * u, n.p - (j && turn % 2 ? 12 : 0), (((n.t - up) % T.bar) + T.bar) % T.bar < 1e-6 ? 1 : 0.8); }
      else if (more[1] === 1) { k++; PLAY.bass(real, 0.5, c.c[0] - (c.c[0] > 55 ? 24 : 12), 0.8); }
      else { const first = pulse % (T.bar / T.beat) === 0, now = T.chords.findLast((x) => x.t <= b + 1e-6); pulse++; PLAY.drum(real, B.drum * (first ? 0.9 : 0.45)); if (now && !first) { const low = now.c.map((p) => (p > 66 ? p - 12 : p)); low.forEach((p, j) => (B.under === 'box' ? PLAY.box(real, T.beat * u * 0.45, p, 0.45) : PLAY.pluck(real + (B.under === 'strum' ? j * 0.014 : 0), 0.3, p, 0.32))); } }
    }
  }
  return { get playing() { return T ? q.name : ''; }, /** For the checks: start a tune now, at full strength. */ choose(f, one) { folk = f; choose(one); at = ctx.currentTime + 0.08; all.gain.value = 1; }, until,
    /** Once a frame. v: how loud, 0 to 1; f: whose town it is. */
    step(v, f) {
      const t = ctx.currentTime; all.gain.setTargetAtTime(v, t, 0.35); if (v < 0.02) { if (T && all.gain.value < 0.01) { T = null; rest = 0; } return; } if (f !== folk) { folk = f; T = null; rest = 0; }
      if (!T) { if (t < rest) return; choose(); at = t + 0.1; } else if (at + (turn * T.long + (T.notes[i]?.t ?? T.long)) * 60 / T.pace / T.beat < t - 0.6) at = t + 0.05 - (turn * T.long + (T.notes[i]?.t ?? T.long)) * 60 / T.pace / T.beat; /* the page was asleep: go on from where they were */ until(t + 0.4);
    } };
}
