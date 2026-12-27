// Your own ship at anchor: letting go, swinging to the wind, cleaning her at the waterline, and getting away again. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { clamp, wrap180, wrap360 } from './sailing.js';
import { swings } from './anchor.js';
import { HEAVY, spirit } from './rig.js';
import { manned } from './types.js';
import { GROUND } from './ground.js';
export const HOOK = { slow: 3, foe: 450, deep: 60, heel: 13, least: 8 }; // knots; metres to the nearest enemy; the deepest water the cable reaches the bottom in; degrees she is heeled for cleaning; weed worth the trouble
/** null when she can anchor here, or why not. */
export function cantHook(s, shore, foe) {
  if (s.moored || s.off || s.gone || s.struck || s.board) return 'Not now, Captain.'; if (s.ground) return 'She is aground, Captain. She is not going anywhere.'; if (foe < HOOK.foe) return 'Not with an enemy so close!'; if (Math.abs(s.speed) > HOOK.slow || s.set > 1) return 'Too fast to let go the anchor. Take in sail.';
  if (-shore(s.x, s.z) * GROUND.slope > HOOK.deep) return 'No bottom here, Captain. Go closer to the land.'; return swings(s, s.x, s.z, shore) ? null : 'No room to swing here. She would touch the bottom.';
}
export function letGo(s, orders) { s.guns.out = false; s.push = 0; s.ev = null; orders.sail = 0; orders.helm = 0; s.moored = { fast: false, t: 0, hook: { up: null, slip: false, scrub: null } }; }
/** Is there weed enough at the waterline to be worth cleaning again? What is deeper down needs a beach. */
export const dirty = (s) => { s.topped = Math.min(s.topped ?? 0, s.weed); return s.weed > Math.max(HOOK.least, s.topped + HOOK.least); };
/** null when the cleaning starts, or why not. */
export function startScrub(s) { const H = s.moored?.hook; if (!H || H.up !== null) return 'Not now, Captain.'; if (H.scrub) { H.scrub = null; return null; } if (!dirty(s)) return s.weed > HOOK.least ? 'The waterline is clean. The rest of the weed is too deep: that needs a beach.' : 'She is clean, Captain.'; H.scrub = { side: 1, done: { 1: 0, [-1]: 0 }, w0: s.weed }; return null; }
/** Start getting away. slip: cut the cable instead of hauling the anchor up. */
export function getAway(s, slip = false) { const H = s.moored?.hook; if (!H || (H.up !== null && (!slip || H.slip))) return false; H.scrub = null; H.slip = slip; H.up = slip ? TWEAKS.anchor.cut : TWEAKS.anchor.weigh; return true; }
/** One step of the scraping, for any ship laid over to be cleaned. C: { side, done, w0 }. Returns 'side' when one side is clean, 'done' when both are. */
export function scrape(s, C, crew, dt) {
  if (Math.abs(s.heel) <= HOOK.heel - 2 || Math.sign(s.heel) !== C.side) return null; const A = TWEAKS.anchor, was = C.done[C.side], p = Math.min(1, was + dt * crew / A.scrub); C.done[C.side] = p; s.weed = Math.max(0, s.weed - C.w0 * A.clean * (p - was) / 2);
  if (p < 1) return null; if (C.done[-C.side] < 1) { C.side = -C.side; return 'side'; } s.topped = s.weed; return 'done';
}
/** One step at anchor. Returns { type: 'say' | 'side' | 'away' }. from: where the wind comes from. */
export function stepHook(s, from, env, dt) {
  const M = s.moored, H = M.hook, out = []; M.t += dt; s.speed *= 1 - Math.min(1, dt); s.turn = 0; s.leeway = 0; s.guns.out = false; const crew = HEAVY.pace[env.crew] * spirit(s) * (0.4 + 0.6 * manned(s));
  if (s.gone || s.struck) return out; s.heading = wrap360(s.heading + clamp(wrap180(from - s.heading), -4 * dt, 4 * dt)); const C = H.scrub, want = C ? C.side * HOOK.heel : 0; s.heel += clamp(want - s.heel, -4 * dt, 4 * dt);
  if (H.up !== null) { if ((H.up -= dt * (H.slip ? 1 : crew)) <= 0 && Math.abs(s.heel) < 3) { s.moored = null; out.push({ type: 'away', slip: H.slip }); } return out; }
  const p = C && scrape(s, C, crew, dt); if (p) { if (p === 'done') H.scrub = null; out.push({ type: 'say', text: p === 'side' ? 'One side is clean at the waterline. Shift the guns across, and heel her the other way!' : 'Clean as far down as we can reach, Captain. She will feel the difference.', tone: 'good' }, { type: 'side' }); }
  return out;
}
export const scrubbed = (C) => (C.done[1] + C.done[-1]) / 2;
