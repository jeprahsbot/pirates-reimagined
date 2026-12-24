// Squalls and rogue waves: when they come, how hard they blow, and what a great wave does to a ship. No drawing in here.
import { wrap180, wrap360 } from './sailing.js';
export const SQUALL = {
  every: [420, 900],   // seconds of sailing between one storm and the next
  passage: 0.5,        // on a long passage they come this much sooner
  warn: 26, blow: [50, 85], ease: 20, // seconds: the sky darkens; it blows; it dies away
  wind: [31, 41],      // knots at its height
  veer: 45,            // the most degrees the wind shifts in it
  rogue: 0.16,         // how many storms raise a great wave
  see: 170, speed: 17, // metres off when it is seen, and metres a second it comes on
  high: 11, wide: 20,  // metres: its height, and how thick it is
};
const rad = Math.PI / 180, between = ([a, b], rng) => a + (b - a) * rng();
export const newWeather = (rng = Math.random) => ({ stage: 'fair', t: between(SQUALL.every, rng) * (0.4 + 0.6 * rng()), kn: 0, from: 0, dark: 0, rogueAt: -1, wave: null });
/** Starts one now. */
export function brew(W, from, rng) { W.stage = 'warn'; W.t = SQUALL.warn; W.kn = Math.round(between(SQUALL.wind, rng)); W.from = wrap360(from + (rng() - 0.5) * 2 * SQUALL.veer); W.len = between(SQUALL.blow, rng); W.rogueAt = rng() < SQUALL.rogue ? W.len * (0.25 + 0.5 * rng()) : -1; }
/** One step. go: { from: the wind now, busy: not a fair moment to start one, passage, harm: storms do damage, rng }. Returns events: warn, blow, over, rogue, hit. */
export function stepWeather(W, dt, go) {
  const out = []; W.dark += ((W.stage === 'fair' ? 0 : W.stage === 'ease' ? 0.4 : 1) - W.dark) * Math.min(1, dt / 7);
  if (W.stage === 'fair') { if (go.busy) return out; W.t -= dt / (go.passage ? SQUALL.passage : 1); if (W.t < 0) { brew(W, go.from, go.rng); out.push('warn'); } return out; }
  W.t -= dt; if (W.stage === 'warn' && W.t < 0) { W.stage = 'blow'; W.t = W.len; out.push('blow'); } else if (W.stage === 'blow') { if (go.harm && W.rogueAt > 0 && W.t < W.rogueAt && !go.busy) { W.rogueAt = -1; W.wave = { d: SQUALL.see, from: wrap360(go.from + (go.rng() - 0.5) * 110) }; out.push('rogue'); } if (W.t < 0) { W.stage = 'ease'; W.t = SQUALL.ease; } } else if (W.stage === 'ease' && W.t < 0) { W.stage = 'fair'; W.t = between(SQUALL.every, go.rng); out.push('over'); }
  if (W.wave) { const was = W.wave.d; W.wave.d -= SQUALL.speed * dt; if (was > 0 && W.wave.d <= 0) out.push('hit'); if (W.wave.d < -SQUALL.see) W.wave = null; } return out;
}
/** The great wave meets a ship. Bow on she climbs it; beam on it lays her over. It never sinks her outright. Returns 'bow', 'stern' or 'beam'. */
export function swamp(s, from, rng) {
  const a = Math.abs(wrap180(from - s.heading)), how = a < 40 ? 'bow' : a > 145 ? 'stern' : 'beam', bad = how === 'bow' ? 0.15 : how === 'stern' ? 0.5 : 0.6 + 0.4 * Math.sin(a * rad);
  s.hull = Math.max(Math.min(s.hull, 15), s.hull - bad * (16 + rng() * 10)); s.crew = Math.max(Math.min(s.crew, 14), s.crew - bad * (3 + rng() * 5)); s.speed *= how === 'bow' ? 0.6 : 0.4; s.knock = Math.max(s.knock ?? 0, how === 'beam' ? 38 : 6);
  if (how === 'bow') s.morale = Math.min(100, s.morale + 6); else { s.morale = Math.max(5, s.morale - 6); if (s.set > 1.5) s.rig.main = Math.min(s.rig.main, 0.5); if (how === 'beam' && s.rig.topmast && rng() < 0.45) { s.rig.topmast = false; s.rig.top = 0; } } return how;
}
