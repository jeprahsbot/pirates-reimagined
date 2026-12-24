// Coming alongside the jetty, lying there, and keeping ships from sailing through it. No drawing in here.
import { clamp, wrap180, wrap360 } from './sailing.js';
import { longOf, typeOf } from './types.js';
export const DOCK = { reach: 30, slow: 3, pull: 3.4, lines: 1.9 };
/** Where the middle of a ship lies at this jetty: a beamy one lies further off. */
export const berthFor = (s, port) => ({ x: port.berth.x + 3.22 * (typeOf(s).wide - 1), z: port.berth.z });
export const nearDock = (s, port) => Math.hypot(s.x - port.berth.x, s.z - port.berth.z) < DOCK.reach && !s.ground && !s.off && !s.moored;
export function tieUp(s, port, orders) {
  if (!nearDock(s, port)) return 'Bring her closer to the jetty.'; if (Math.abs(s.speed) >= DOCK.slow) return 'Too fast. Furl sail and let her slow down.';
  const lie = berthFor(s, port), stand = lie.x + 14; // out clear of the jetty first, then along, then in beam-on
  s.guns.out = false; s.moored = { fast: false, t: 0, way: [[Math.max(s.x, stand), s.z], [stand, port.berth.z], [lie.x, lie.z]], heading: Math.abs(wrap180(s.heading)) <= 90 ? 0 : 180 };
  orders.sail = 0; s.ev = null; s.push = 0; return null;
}
export function stepDock(s, dt) { // the boats and warps bring her in
  const m = s.moored, out = []; s.speed = 0; s.turn = 0; s.heel *= 1 - Math.min(1, dt); s.leeway = 0;
  m.t += dt; if (m.fast || m.t < DOCK.lines) return out; // the lines have to be ashore before anyone can haul
  const [x, z] = m.way[0], dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), turn = wrap180(m.heading - s.heading), last = m.way.length === 1;
  s.heading = wrap360(s.heading + clamp(turn, -28 * dt, 28 * dt)); if (last && Math.abs(turn) > 4) return out; // straighten up before the last pull
  const go = Math.min(d, dt * Math.min(DOCK.pull, 1 + d * 0.6)); if (d > 0.01) { s.x += dx / d * go; s.z += dz / d * go; }
  if (d < 0.3) { m.way.shift(); if (!m.way.length) { m.fast = true; m.fastAt = m.t; s.heading = m.heading; out.push({ type: 'tied' }, { type: 'say', text: 'All fast alongside.', tone: 'good' }); } }
  return out;
}
export function fend(s, port) { // the jetty is solid: push her off it and take her way off
  const h = s.heading * Math.PI / 180; let hit = false;
  const L = longOf(s), w = 3 * typeOf(s).wide; for (const f of L > 1.2 ? [8 * L, 4 * L, 0, -4 * L, -8 * L] : [8, 0, -8]) for (const [x0, x1, z0, z1] of port.solid) {
    const x = s.x + Math.sin(h) * f, z = s.z - Math.cos(h) * f, a = x - x0 + w, b = x1 + w - x, c = z - z0 + w, d = z1 + w - z, m = Math.min(a, b, c, d);
    if (m <= 0) continue; hit = true; if (m === b) s.x += b; else if (m === c) s.z -= c; else if (m === d) s.z += d; else s.x -= a;
  }
  return hit;
}
