// Boarding: grapple, haul together, fight for her deck. Both crews fight by the same sums, and the dice stay hidden. No drawing in here.
import { few } from './types.js';
import { clamp, wrap180, wrap360 } from './sailing.js';
import { HEAVY, spirit } from './rig.js';
import { gap } from './ram.js';
import { newBout } from './swords.js';
import { LAST } from './carpenter.js';

export const BOARD_AT = {
  reach: 9,          // metres of water a grapple can cross
  slow: 3.5,         // knots of difference between the ships before the lines part
  throw: 1.4,        // seconds for the irons to fly and bite
  round: 1,          // seconds between reckonings
  bite: 0.027,       // share of the other side cut down each round, man for man
  home: 1.45,        // the defenders' edge: they know the deck and the boarders have to climb to it
  shock: 11,         // seconds a crew taken by surprise fights at a loss: half asleep, half armed
  cut: 2.2,          // seconds to cut the lines and get clear
};
// What her crew are doing, the order that answers it, and what the mate shouts.
export const STANCES = {
  charge: { answer: 'hold', cry: 'They are rushing the rail!' },
  back: { answer: 'press', cry: 'They are giving ground!' },
  mass: { answer: 'volley', cry: 'They are massing at the mast!' },
};
export const ORDERS = {
  press: { name: 'Press on', hit: 1.2, hurt: 1.2 },
  hold: { name: 'Hold the line', hit: 0.85, hurt: 0.8 },
  volley: { name: 'Pistols!', hit: 1.05, hurt: 1.05 },
};
const rad = Math.PI / 180, vel = (s) => [Math.sin(s.heading * rad) * s.speed + (s.vx ?? 0), -Math.cos(s.heading * rad) * s.speed + (s.vz ?? 0)];
/** null when grapples can be thrown, otherwise the mate's reason why not. */
export function cantBoard(a, b) {
  if (a.ground) return 'We are aground! Work her off first.'; if (b.ground && !b.gone) return 'She is aground. We dare not go in after her.';
  if (a.moored || a.off || a.ground || b.ground || b.off || a.gone || b.gone || a.struck) return 'Not now.';
  const L = a.last; if (gap(a, b) > (L ? LAST.reach : BOARD_AT.reach)) return 'Too far. Lay us alongside!'; const [u, v] = vel(a), [p, q] = vel(b);
  return Math.hypot(u - p, v - q) > (L ? LAST.slow : BOARD_AT.slow) ? 'Too fast! Match her speed.' : null;
}
/** surprise: she did not know you for an enemy, so for a while her people are not ready. */
/** help: armed men who come off in boats from the shore and the other ships to stand beside her crew. */
export function grapple(a, b, surprise = false, help = 0) {
  const no = cantBoard(a, b); if (no) return no; for (const s of [a, b]) { if (s.guns) s.guns.out = false; s.ev = null; s.push = 0; s.repair = null; s.plug = false; }
  a.board = { t: 0, stage: 'throw', order: 'press', stance: null, left: 0, wait: 0, cutting: 0, told: 0, from: a.crew, foeFrom: b.crew, surprise, help, shock: surprise ? BOARD_AT.shock : 0 }; return null;
}
/** Keeps the two hulls lashed together, and drifting as one. */
function lash(a, b, windFrom, wind, dt) {
  const d = gap(a, b), e = Math.min(1, dt * 1.2), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, go = clamp(d - 0.35, 0, dt * 2.6), k = 0.5144 * 0.05 * wind * 3 * dt, w = (windFrom + 180) * rad;
  let turn = wrap180(b.heading - a.heading); if (Math.abs(turn) > 90) turn = wrap180(turn + 180); a.heading = wrap360(a.heading + turn * e * 0.35); b.heading = wrap360(b.heading - turn * e * 0.35);
  for (const s of [a, b]) { s.speed *= 1 - e; s.turn = 0; s.vx = s.vz = 0; s.heel *= 1 - e; s.x += Math.sin(w) * k; s.z -= Math.cos(w) * k; if (s.x0 !== undefined) { s.x0 = s.x; s.z0 = s.z; } }
  a.x += dx / l * go * 0.5; a.z += dz / l * go * 0.5; b.x -= dx / l * go * 0.5; b.z -= dz / l * go * 0.5; return d;
}
/** One step. skill: the two crews' training, 0 to 2. Returns what happened: bite, fight, stance, round, beaten, thrown, clear. */
export function stepBoarding(a, b, env, skillB, windFrom, wind, dt) {
  const B = a.board, out = [], rng = env.rng; if (!B) return out; B.t += dt; const d = lash(a, b, windFrom, wind, dt);
  if (B.stage === 'throw') { if (B.t > BOARD_AT.throw) { B.stage = 'haul'; out.push({ type: 'bite' }); } return out; }
  if (B.stage === 'haul') { if (d < 1.2 || B.t > 14) { if (b.struck) { a.board = null; return [{ type: 'beaten', easy: true }]; } B.stage = 'fight'; B.wait = BOARD_AT.round; out.push({ type: 'fight' }); } return out; }
  if (B.bout) return out; // both crews stand back while the captains settle it
  if (B.cutting) { if ((B.cutting -= dt) <= 0) { const l = Math.hypot(a.x - b.x, a.z - b.z) || 1; a.vx = (a.x - b.x) / l * 5; a.vz = (a.z - b.z) / l * 5; b.vx = -a.vx; b.vz = -a.vz; a.board = null; return [{ type: 'clear' }]; } }
  if ((B.left -= dt) <= 0) { const list = Object.keys(STANCES).filter((k) => k !== B.stance); B.stance = list[Math.floor(rng() * list.length)]; B.left = 4 + rng() * 2.5; B.since = 0; out.push({ type: 'stance', stance: B.stance }); }
  B.since += dt; if ((B.wait -= dt) > 0) return out; B.wait += BOARD_AT.round;
  const mine = ORDERS[B.order], right = STANCES[B.stance].answer === B.order, swing = () => 0.4 + rng() * 1.2, skill = (n) => 0.8 + 0.2 * n;
  const front = (s, more = 0) => 10 * Math.sqrt(s.crew + more); // only so many can reach the fight at once, so numbers count for less than you'd think
  const A = front(a) * skill(env.crew) * spirit(a), Z = front(b, B.help) * skill(skillB) * (b.morale === undefined ? 1 : spirit(b)), k = BOARD_AT.bite * (B.pace ?? 1), caught = B.shock > 0; // slower when you are in the thick of it yourself
  const dealt = A * k * mine.hit * (B.cutting ? 0.3 : right ? 1.55 : 0.75) * (caught ? 1.6 : 1) * swing(), taken = Z * k * BOARD_AT.home * mine.hurt * (right ? 0.6 : 1.25) * (caught ? 0.35 : 1) * (a.hired?.surgeon ? 0.75 : 1) * swing();
  if (caught && (B.shock -= BOARD_AT.round * (B.pace ?? 1)) <= 0) out.push({ type: 'rally' });
  const boats = Math.min(B.help ?? 0, dealt * 0.7); if (B.help) B.help -= boats; b.crew = clamp(b.crew - (dealt - boats), 0, 900); a.crew = clamp(a.crew - taken, 0, 900); out.push({ type: 'round', dealt, taken, right });
  // a crew yields when it is cut to pieces, or sees that it soon will be
  const yields = (s, o, more = 0) => s.crew + more < few(s, 12) || (s.crew + more < few(s, 34) && o.crew > (s.crew + more) * 1.7 && rng() < 0.3);
  if (yields(b, a, B.help ?? 0)) { b.struck = true; a.board = null; a.morale = clamp(a.morale + 12, 0, 100); out.push({ type: 'beaten' }); }
  else if (a.crew < 12) { a.struck = true; a.board = null; out.push({ type: 'thrown' }); }
  return out;
}
export const cutLoose = (a) => { if (a.board?.stage === 'fight' && !a.board.cutting && !a.last) a.board.cutting = BOARD_AT.cut; };

/** Call her captain out: once in each boarding. His nerve is lower when his crew is thin. */
export function challenge(a, b, skill) { const B = a.board; if (B?.stage !== 'fight' || B.bout || B.fought || B.cutting) return false; B.fought = true; B.bout = newBout(skill, 70 + 0.3 * Math.min(100, b.crew / few(b, 1))); return true; }
/** The duel is over. Win and her crew give up; lose and your boarders lose heart, but fight on. */
export function settle(a, b, won) {
  const B = a.board; if (!B) return []; B.bout = null; B.left = 0;
  if (won) { b.struck = true; a.board = null; a.morale = clamp(a.morale + 18, 0, 100); return [{ type: 'beaten', duel: true }]; }
  a.crew = clamp(a.crew - 15, 0, 900); a.morale = clamp(a.morale - 20, 0, 100); if (a.crew < 12) { a.struck = true; a.board = null; return [{ type: 'thrown' }]; } return [];
}
