// Tide, running aground and getting off again. No drawing in here.
import { clamp, wrap180, wrap360 } from './sailing.js';
import { on } from './chores.js';
import { spirit } from './rig.js';
import { longOf, typeOf } from './types.js';

export const GROUND = {
  draught: 3.05,          // metres, from the sloop's plan; the others are in types.js
  slope: 0.3,             // depth gained for each metre away from the shore
  range: 0.6,             // tide goes this far above and below the middle
  cycle: 240,             // seconds from one high water to the next
  fast: 12,               // how much faster the tide runs when the player speeds it up
  work: [90, 50, 28],     // seconds for a green, able or crack crew to work her off without the tide
};
export const tideAt = (t) => GROUND.range * Math.sin(2 * Math.PI * t / GROUND.cycle);
/** Which way the tide is going, and seconds until it turns. */
export function tideTurn(t) { const q = GROUND.cycle / 4, p = ((t - 3 * q) % GROUND.cycle + GROUND.cycle) % GROUND.cycle; return p < 2 * q ? { rising: true, left: 2 * q - p } : { rising: false, left: 4 * q - p }; }
const rad = Math.PI / 180;
export const draughtOf = (s) => typeOf(s).draught;
export function keelDepth(s, shore, tide) { // the shallowest water under her bow, middle and stern
  const x = Math.sin(s.heading * rad), z = -Math.cos(s.heading * rad);
  const L = longOf(s); return Math.min(...[7 * L, 0, -7 * L].map((f) => -shore(s.x + x * f, s.z + z * f) * GROUND.slope)) + tide;
}
const around = [...Array(24).keys()].map((i) => i * 15), dir = (h) => [Math.sin(h * rad), -Math.cos(h * rad)];
/** The nearest roomy deep water, and a heading from there with a clear run that she can sail straight away. */
export function openWater(s, shore, windFrom, limit = 1e9) {
  const deep = (x, z) => -shore(x, z) * GROUND.slope, need = draughtOf(s) + GROUND.range + 1.6, start = deep(s.x, s.z); let best = null; // deep even at low water
  for (let d = 15; d <= 260 && !best; d += 5) for (const h of around) {
    const [u, v] = dir(h), x = s.x + u * d, z = s.z + v * d; if (Math.abs(x) > limit || Math.abs(z) > limit) continue;
    if (!around.every((k, i) => i % 3 || (deep(x + dir(k)[0] * 30, z + dir(k)[1] * 30) >= need))) continue;
    let clear = deep(x, z) >= need; for (let q = 5; q < d && clear; q += 5) if (deep(s.x + u * q, s.z + v * q) < Math.min(start, need) - 0.4) clear = false;
    if (clear) { best = { x, z, out: h }; break; }
  }
  if (!best) return null;
  let top = -1e9; for (const h of around) {
    const [u, v] = dir(h); let run = 0; while (run < 240 && deep(best.x + u * run, best.z + v * run) >= need && Math.abs(best.x + u * run) < limit && Math.abs(best.z + v * run) < limit) run += 10;
    const off = Math.abs(wrap180(windFrom - h)), score = run - (off < 60 ? 400 : off > 150 ? 150 : 0) - Math.abs(wrap180(h - best.out)) * 0.3; if (score > top) { top = score; best.heading = h; }
  }
  return best;
}
export function haulOff(s, shore, env, straight = 0) { const w = openWater(s, shore, env.from, env.limit); s.off = w ? { ...w, t: 0, gone: 0, straight } : null; return !!w; }
function strike(s, env, speed, why) { // hidden dice: the faster she hits, the worse the odds
  const need = clamp((speed < 3 ? 4 : speed < 6 ? 6 : speed < 9 ? 8 : 9) + (env.crew === 2 ? -1 : 0), 2, 12), roll = 2 + Math.floor(env.rng() * 6) + Math.floor(env.rng() * 6), miss = need - roll;
  if (miss <= 0) return { type: 'dice', held: true, text: '' };
  const hurt = 5 + miss * 5; s.hull = Math.max(8, s.hull - hurt); s.morale = clamp(s.morale - 5, 0, 100);
  return { type: 'dice', held: false, hurt, text: `${why} ${miss >= 4 ? 'Planks are stove in!' : miss >= 2 ? 'She has started a plank.' : 'Some copper and caulking gone.'}`.replace('copper and caulking', 'caulking') };
}
/** With tides and groundings switched off: the bottom still stops her, but the mate shoulders her off it. No harm done. */
function standOff(s, shore, depth, dt) {
  const L = 7 * longOf(s), hx = Math.sin(s.heading * rad), hz = -Math.cos(s.heading * rad), at = [L, 0, -L].map((f) => [s.x + hx * f, s.z + hz * f]).sort((a, b) => shore(...b) - shore(...a))[0]; // the end nearest the land
  let best = 0, low = 1e9; for (const h of around) { const v = shore(at[0] + dir(h)[0] * 14, at[1] + dir(h)[1] * 14); if (v < low) { low = v; best = h; } }
  const short = draughtOf(s) - depth; if (short > 0) { const go = Math.min(short / GROUND.slope + 0.2, dt * 14); s.x += dir(best)[0] * go; s.z += dir(best)[1] * go; s.speed *= 1 - Math.min(1, dt * 1.6); }
  if (s.speed > 0) s.heading = wrap360(s.heading + clamp(wrap180(best - s.heading), -26 * dt, 26 * dt));
}
export function stepGround(s, orders, shore, tide, wind, dt, env) {
  const out = [], say = (text, tone = 'warn') => out.push({ type: 'say', text, tone }), depth = keelDepth(s, shore, tide), G = GROUND;
  s.depth = depth;
  if (!s.ground) {
    if (s.off) { // boats and kedge take her to deep water; only then is she handed back
      const o = s.off, dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz), go = Math.min(d, dt * Math.min(7, 1.5 + o.t * 2, 1.2 + d * 0.7)), turn = wrap180(o.heading - s.heading);
      o.t += dt; o.gone += go; orders.sail = 0; s.speed = 0; s.turn = 0; s.heel *= 1 - Math.min(1, dt); if (d > 0.01) { s.x += dx / d * go; s.z += dz / d * go; }
      if (o.gone >= o.straight) s.heading = wrap360(s.heading + clamp(turn, -24 * dt, 24 * dt));
      if (d < 0.5 && Math.abs(turn) < 2) { s.off = null; s.rest = 5; s.lastSide = 0; say('Clear water ahead. Make sail when you are ready.', 'good'); out.push({ type: 'clear' }); }
    } else if (!on.tides) { if (depth < draughtOf(s) + 0.4) standOff(s, shore, depth, dt); } else if (depth < draughtOf(s)) {
      const v = Math.max(0, s.speed), f = v * 0.16; s.x += Math.sin(s.heading * rad) * f; s.z -= Math.cos(s.heading * rad) * f;
      s.ground = { work: false, p: 0, pound: 14, told: 0 }; s.ev = null; s.push = 0; s.speed = 0; s.turn = 0; s.morale = clamp(s.morale - 6, 0, 100);
      say('Aground! Hard and fast!', 'bad'); out.push({ type: 'ground' }, strike(s, env, v, 'She struck hard.'));
    }
    return out;
  }
  const g = s.ground, short = draughtOf(s) - depth; g.short = Math.max(0, short); s.speed = 0; s.turn = 0;
  if (g.work) {
    g.p = Math.min(1, g.p + dt * spirit(s) / G.work[env.crew]);
    if (g.told === 0) { g.told = 1; say(['Heave! No, the other rope! Who knows how this is done?', 'Kedge anchor out astern! Man the windlass!', 'All hands out along the boom! Heel her over!'][env.crew], 'good'); }
    if (g.told === 1 && g.p > 0.5) { g.told = 2; say(env.crew ? 'She stirs! Heave again!' : 'Try the boom, lads. All of you, out along it!', 'good'); }
  }
  const list = g.work ? 13 * Math.min(1, g.p / 0.5) : 5, lee = Math.sign(-s.angle) || 1; s.heel += (-lee * list - s.heel) * Math.min(1, dt / 1.5);
  if (wind > 18) { g.pound -= dt * (wind - 14) / 8; if (g.pound < 0) { g.pound = 14; const e = strike(s, env, 2 + (wind - 18) / 5, 'She pounds on the bottom.'); out.push(e); } }
  if (short <= 0.35 * Math.min(1, g.p / 0.6) || g.p >= 1) { // heeling her lifts the keel; hauling on the kedge does the rest
    s.ground = null; haulOff(s, shore, env); s.morale = clamp(s.morale + 6, 0, 100); orders.sail = 0; say('She floats! Hauling her out to deep water.', 'good'); out.push({ type: 'afloat' });
  }
  return out;
}
