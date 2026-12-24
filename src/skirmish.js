// The battle that goes on round you: ships of two sides pair off, sail alongside each other, and fire. You are not in it unless you choose to be. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { clamp } from './sailing.js';
const rad = Math.PI / 180, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const REACH = 230, ABREAST = 120; // metres at which they fire on each other, and at which they like to lie
export const able = (s) => !s.gone && !s.struck && !s.taken && !s.beaten && s.hull > 34;
/** Does this ship look after herself just now? One that has you to deal with is left to foe.js. */
const free = (s) => able(s) && s.mind.calm && !s.board;
/** One step. A, B: the ships of each side. Sets where each would like to be, and returns the broadsides: [{ from, to, hurt }]. */
export function stepSkirmish(A, B, t, rng, dt, limit = 1500) {
  const out = []; for (const [us, them] of [[A, B], [B, A]]) us.forEach((s, i) => {
    if (!free(s)) { if (s.mind && !able(s) && !s.gone && !s.struck && s.mind.calm) s.mind.post = away(s, them, limit); return; } const to = them.filter(able).sort((a, b) => dist(a, s) - dist(b, s))[0]; if (!to) { s.mind.post = null; return; }
    const a = (t * 3 + i * 137 + (us === A ? 0 : 180)) * rad, e = limit - 150; s.mind.post = { x: clamp(to.x + Math.sin(a) * ABREAST, -e, e), z: clamp(to.z + Math.cos(a) * ABREAST, -e, e) }; const [lo, hi] = TWEAKS.invasion.volley; s.mind.shot ??= lo * rng(); if ((s.mind.shot -= dt) > 0 || dist(s, to) > REACH) return;
    s.mind.shot = lo + rng() * (hi - lo); out.push({ from: s, to, hurt: (s.battery ?? 6) * TWEAKS.invasion.hurt * (0.5 + rng()) * (1.2 - dist(s, to) / REACH * 0.6) });
  }); return out;
}
/** A beaten ship makes for the edge, away from her enemies. */
function away(s, them, limit) { const f = them.filter(able).sort((a, b) => dist(a, s) - dist(b, s))[0] ?? { x: 0, z: 0 }, d = dist(f, s) || 1, e = limit - 120; return { x: clamp(s.x + (s.x - f.x) / d * 900, -e, e), z: clamp(s.z + (s.z - f.z) / d * 900, -e, e) }; }
