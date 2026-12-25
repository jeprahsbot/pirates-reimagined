// Small sounds made on the spot: no files. A sound that happens somewhere is heard from there: further off it is fainter and duller, and it comes from its own side.
// How it goes: each sound is a few notes and puffs of noise. They run into one shared channel (the bus), which is held down when too much happens at once, and in a harbour or a street an echo is added.
import { TWEAKS } from './tweaks.js';
const S = TWEAKS.sounds, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), on = () => document.getElementById('sound')?.checked ?? true;
/** How each kind behaves. near: metres off at which it has fallen to 7 parts in 10. gap: seconds before the same kind may sound again; anything sooner is dropped. */
export const KINDS = { cannon: { near: 260, gap: 0.03 }, boom: { near: 200, gap: 0.05 }, thunder: { near: 900, gap: 0.2 }, splash: { near: 70, gap: 0.05 }, chain: { near: 60, gap: 0.09 }, creak: { near: 45, gap: 0.6 }, clash: { near: 26, gap: 0.06 }, hit: { near: 26, gap: 0.06 } }, USUAL = { near: 40, gap: 0.03 };
/** The echo of each place. wet: how much of it; secs: how long; slaps: walls that throw the sound back, [seconds, how loud]. The open sea has none. */
const ROOMS = { harbour: { wet: 1.3, secs: 2.2, fall: 2.5, slaps: [[0.15, 1], [0.27, 0.7], [0.46, 0.45]] }, hulls: { wet: 0.5, secs: 0.4, fall: 13, slaps: [[0.018, 0.8], [0.041, 0.6]] }, town: { wet: 0.35, secs: 0.8, fall: 7, slaps: [[0.045, 0.7], [0.09, 0.4]] } };
// ---- who is listening, and from where
const EAR = { x: 0, y: 0, z: 0, rx: 1, rz: 0, room: 'sea' }, hears = [];
/** Once a picture: where the ear is, which way is right (rx, rz), and what stands round it: 'sea', 'harbour', 'hulls' or 'town'. */
export function ear(x, y, z, rx, rz, room = 'sea') { const l = Math.hypot(rx, rz) || 1; Object.assign(EAR, { x, y, z, rx: rx / l, rz: rz / l, room }); }
/** Call back at every gun, with how loud it is here, 0 to 1. */
export const onGun = (f) => { hears.push(f); };
/** What becomes of a sound on its way here: { gain, pan, top }, top being the highest note that still gets through. No place: it is here, in the middle. */
export function carried(kind, at, e = EAR) {
  if (at?.x === undefined) return { gain: 1, pan: clamp(at?.pan ?? 0, -1, 1), top: 20000 }; const dx = at.x - e.x, dy = (at.y ?? 0) - e.y, dz = at.z - e.z, d = Math.hypot(dx, dy, dz), near = (KINDS[kind] ?? USUAL).near;
  return { gain: 1 / Math.sqrt(1 + (d / near) ** 2), pan: clamp((dx * e.rx + dz * e.rz) / Math.max(d, 6) * 0.85 + (at.pan ?? 0), -1, 1), top: Math.max(420, 20000 / (1 + (d / 170) ** 1.5)) };
}
// ---- the channel
function rig(ctx) {
  const bus = ctx.createGain(), hold = ctx.createDynamicsCompressor(), n = Math.round(ctx.sampleRate * 2), noise = ctx.createBuffer(1, n, ctx.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  hold.threshold.value = -9; hold.knee.value = 6; hold.ratio.value = 10; hold.attack.value = 0.002; hold.release.value = 0.16; bus.connect(hold).connect(ctx.destination); return { ctx, bus, noise, rooms: {}, open: ctx.destination }; // open: past the holding down, for the guns, which it would dull
}
/** The echo itself: noise that dies away, louder at each wall. Made the first time it is wanted. */
function echo(R, name) {
  if (!ROOMS[name]) return null; if (R.rooms[name]) return R.rooms[name]; const Q = ROOMS[name], { ctx } = R, rate = ctx.sampleRate, n = Math.round(rate * Q.secs), b = ctx.createBuffer(2, n, rate), first = Q.slaps[0][0];
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { const t = i / rate; let v = t < first ? 0 : 0.15 * Math.exp(-(t - first) * Q.fall); Q.slaps.forEach(([at, k], j) => { const u = t - at * (1 + (c ? 0.05 : -0.05) * (j % 2 ? 1 : -1)); if (u >= 0 && u < 0.05) v += k * Math.exp(-u * 110); }); d[i] = (Math.random() * 2 - 1) * v; } }
  const send = ctx.createGain(), con = ctx.createConvolver(); con.buffer = b; send.gain.value = Q.wet * S.echo; send.connect(con).connect(R.bus); return (R.rooms[name] = send);
}
const FALL = Float32Array.from({ length: 33 }, (_, i) => (1 - i / 32) ** 2);
/** Makes one sound at time t on this channel. */
function make(R, kind, vol, t, way, room) {
  const { ctx } = R, to0 = kind === 'cannon' || kind === 'boom' ? R.open : R.bus; let out = to0;
  if (way.pan || way.top < 19000 || room) { out = ctx.createGain(); let end = out; if (way.top < 19000) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = way.top; end = end.connect(f); } const p = way.pan && ctx.createStereoPanner?.(); if (p) { p.pan.value = way.pan; end = end.connect(p); } end.connect(to0); if (room) end.connect(room); }
  const ring = (f, len, v, type = 'triangle', wait = 0, to = 0.96) => { const o = ctx.createOscillator(), g = ctx.createGain(), a = t + wait; o.type = type; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f * to, a + len); g.gain.setValueAtTime(v * vol, a); g.gain.exponentialRampToValueAtTime(0.0002, a + len); o.connect(g).connect(out); o.start(a); o.stop(a + len); };
  const hiss = (len, freq, v, { wait = 0, up = 0, q = 0.8, end = 0, type = 'bandpass' } = {}) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), a = t + wait; s.buffer = R.noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, a); if (end) f.frequency.exponentialRampToValueAtTime(end, a + len); f.Q.value = q; g.gain.value = 0; if (up) { g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v * vol, a + up); } g.gain.setValueCurveAtTime(FALL.map((k) => k * v * vol), a + up + 0.0005, len - up); s.connect(f).connect(g).connect(out); s.start(a, Math.random() * 1.9); s.stop(a + len + 0.01); }, r = Math.random;
  if (kind === 'clash') { const f = 1900 + r() * 700; ring(f, 0.35, 0.05); ring(f * 1.51, 0.25, 0.035); ring(f * 2.27, 0.16, 0.025, 'square'); hiss(0.05, 4000, 0.15); }
  if (kind === 'hit') { hiss(0.12, 500, 0.4); ring(140, 0.12, 0.08); }
  if (kind === 'step') hiss(0.06, 320, 0.09);
  if (kind === 'glass') { hiss(0.25, 5200, 0.3); ring(3100, 0.2, 0.03); ring(4300, 0.15, 0.025); }
  if (kind === 'alarm') { ring(620, 0.9, 0.09); ring(931, 0.7, 0.05); }
  if (kind === 'huh') { ring(210, 0.16, 0.05, 'sawtooth'); }
  if (kind === 'thunder') { hiss(1.9, 90, 0.9); hiss(0.5, 210, 0.4); }
  if (kind === 'bell') { ring(1180, 0.9, 0.06); ring(1770, 0.6, 0.03); }
  if (kind === 'lock') hiss(0.03, 2600, 0.2);
  if (kind === 'coin') { ring(2600, 0.3, 0.04); ring(3900, 0.25, 0.03); }
  if (kind === 'cannon' || kind === 'boom') { const o = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), len = 0.9; o.buffer = R.noise; o.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(70, t + 0.5); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(vol * Math.exp(-7), t + len); o.connect(f).connect(g).connect(out); o.start(t, r()); o.stop(t + len); } // a gun, or something as heavy (a mast, a hull): one puff of noise that rolls away. A thump and a crack were tried in build 35, and liked less
  if (kind === 'splash') { hiss(0.55, 1500, 0.32, { up: 0.03, q: 0.5, end: 500 }); hiss(0.3, 260, 0.3, { up: 0.015 }); }
  if (kind === 'chain') for (let i = 0; i < 7; i++) { ring(1500 + r() * 1900, 0.05, 0.05, 'triangle', i * 0.04 + r() * 0.012); if (i < 5) hiss(0.06, 800, 0.10, { wait: i * 0.075 }); } // two balls and a chain, whirling as they go
  if (kind === 'creak') { const f = 34 + r() * 26, len = 0.45 + r() * 0.5, o = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (1.3 + r() * 0.5), t + len * 0.6); o.frequency.linearRampToValueAtTime(f * 1.1, t + len); b.type = 'bandpass'; b.frequency.value = 480 + r() * 380; b.Q.value = 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16 * vol, t + len * 0.4); g.gain.linearRampToValueAtTime(0, t + len); o.connect(b).connect(g).connect(out); o.start(t); o.stop(t + len); } // timber that sticks and slips
}
let main = null; const last = {}; export const made = {}; // how many of each kind have sounded, for the checks
/** May this one sound? Not if the same kind has just sounded at least as loud: it is dropped, not kept for later. */
export function mayI(kind, loud, t, l = last) { const w = l[kind]; if (w && t >= w.t && t - w.t < (KINDS[kind] ?? USUAL).gap && loud < w.loud * 1.6) return false; l[kind] = { t, loud }; return true; }
/** how: a volume; or { x, y, z, vol, pan, wait } for a sound that happens somewhere, wait seconds from now. */
export function sound(kind, how = 1) {
  if (!on()) return; try {
    const at = typeof how === 'number' ? { vol: how } : how, way = carried(kind, at), vol = (at.vol ?? 1) * way.gain; if (vol < 0.004) return; if (!main && navigator.userActivation?.hasBeenActive === false) return; // a browser plays nothing until you touch the page
    main ??= rig(new (window.AudioContext || window.webkitAudioContext)()); if (main.ctx.state !== 'running') main.ctx.resume(); const t = main.ctx.currentTime + (at.wait ?? 0); if (!mayI(kind, vol, t)) return; if (kind === 'cannon') for (const f of hears) f(clamp(vol / 0.35, 0, 1), at.wait ?? 0);
    made[kind] = (made[kind] ?? 0) + 1; make(main, kind, vol, t, way, at.x === undefined ? null : echo(main, EAR.room));
  } catch { /* no sound on this device */ }
}
/** The same sounds worked out on paper, for the checks: [left, right], secs long. list: [[kind, how]]. e: the ear. */
export async function onPaper(list, secs, e = EAR) {
  const ctx = new OfflineAudioContext(2, Math.round(44100 * secs), 44100), R = rig(ctx), l = {}; for (const [kind, how = 1] of list) { const at = typeof how === 'number' ? { vol: how } : how, way = carried(kind, at, e), vol = (at.vol ?? 1) * way.gain, t = at.wait ?? 0; if (mayI(kind, vol, t, l)) make(R, kind, vol, t, way, at.x === undefined ? null : echo(R, e.room)); }
  const b = await ctx.startRendering(); return [b.getChannelData(0), b.getChannelData(1)];
}
