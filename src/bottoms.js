// The bottoms of the ships that sail with you. At anchor their own hands clean them at the waterline, and in port a mate may take his ship round to a beach. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { clamp } from './sailing.js';
import { HEAVY, spirit } from './rig.js';
import { manned } from './types.js';
import { HOOK, dirty, scrape } from './hook.js';
import { on } from './chores.js';

/** One step of a ship of yours at her anchor. was: her heel before she swung, for she is laid over a little to be cleaned. True while they are at it. */
export function tend(s, was, env, dt) {
  if (!on.careen || s.struck || s.gone) { s.scrub = null; return false; }
  if (!s.scrub && dirty(s)) s.scrub = { side: 1, done: { 1: 0, [-1]: 0 }, w0: s.weed };
  const C = s.scrub, want = C ? C.side * HOOK.heel : 0; s.heel = was + clamp(want - was, -4 * dt, 4 * dt);
  if (C && scrape(s, C, HEAVY.pace[env.crew] * spirit(s) * (0.4 + 0.6 * manned(s)), dt) === 'done') s.scrub = null; return !!s.scrub;
}
/** Is she foul enough to be worth taking to a beach; and so foul that her mate asks? */
export const foul = (s) => on.careen && s.weed >= TWEAKS.beach.worth, asks = (s) => on.careen && s.weed >= TWEAKS.beach.ask;
/** What the weed costs her, in the hundred. */
export const slower = (s, drag) => Math.max(1, Math.round(s.weed * drag));
/** Her mate takes her out. far: a place to seaward, to steer for. hid: she is out of sight, and the work goes on. */
export function sendOff(s, far) { s.scrub = null; s.beach = { t: 0, far, hid: false, from: 0, w0: 0 }; }
/** Seconds until she is back in the anchorage, or about. */
export const backIn = (s) => Math.max(0, TWEAKS.beach.time - s.beach.t);
/** One step of it. seen: you could see her go, or come, so she waits a little if she can. Returns 'hid' when she goes out of sight, 'back' when she is done and in sight again. */
export function stepAway(s, seen, dt) {
  const B = s.beach, T = TWEAKS.beach, late = seen ? T.shy : 0, done = T.time - T.home; let out = null; B.t += dt;
  if (!B.hid && B.t >= T.out + late) { Object.assign(B, { hid: true, from: B.t, w0: s.weed }); Object.assign(s, { speed: 0, set: 0, turn: 0, heel: 0, ground: null, off: null }); out = 'hid'; }
  if (B.hid) { s.weed = B.w0 * (1 - share(s)); s.topped = 0; if (B.t >= done + late) { s.beach = null; out = 'back'; } }
  return out;
}
/** How much of the work is done, 0 to 1. */
export const share = (s) => { const B = s.beach, T = TWEAKS.beach; return B?.hid ? clamp((B.t - B.from) / Math.max(1, T.time - T.home - B.from), 0, 1) : 0; };
/** You are leaving: she comes as she is. Returns how much was done, or null if she had not begun. */
export function comeAway(s) { const p = s.beach?.hid ? share(s) : null; s.beach = null; return p; }
