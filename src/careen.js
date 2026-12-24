// Careening: run her onto sand at the top of the tide, land the guns, heave her down, and scrape and mend one side each low water. No drawing in here.
import { manned } from './types.js';
import { clamp, wrap180, wrap360 } from './sailing.js';
import { HEAVY, spirit } from './rig.js';
import { GROUND, tideAt, tideTurn } from './ground.js';
import { HULL } from './carpenter.js';
import { fire } from './guns.js';

export const CAREEN = {
  off: 5,          // metres from the shoreline to her keel
  sand: 15,        // metres of open sand the place must have
  near: 70,        // how close she must lie to be hauled in
  slow: 3,         // knots
  foe: 450,        // no captain beaches with an enemy nearer than this
  early: 20, late: 30, // seconds either side of high water that will do
  guns: 10,        // seconds to land the guns, or take them back
  side: 85,        // seconds for an able crew to do one side
  over: 52,        // degrees she is hove down
  float: 0.38,     // height of tide that lifts her off
  arc: 75,         // degrees either side of straight out to sea that the shore guns can cover
};
const rad = Math.PI / 180, dirs = [...Array(24).keys()].map((i) => i * 15 * rad);
/** port may be one harbour or a list: nobody careens in the way of a jetty. The nearest stretch of sand she could be hove down on. nx, nz point out to sea; heading runs along the shore. */
export function beachNear(s, shore, sandy, port) {
  if (shore(s.x, s.z) < -CAREEN.near) return null; let best = null, top = CAREEN.near;
  for (const a of dirs) for (let d = 4; d < top; d += 3) {
    const x = s.x + Math.sin(a) * d, z = s.z - Math.cos(a) * d, q = shore(x, z); if (q < -CAREEN.off - 1.5) continue; if (q > -CAREEN.off + 1.5) break;
    const gx = shore(x + 2, z) - shore(x - 2, z), gz = shore(x, z + 2) - shore(x, z - 2), l = Math.hypot(gx, gz) || 1, nx = -gx / l, nz = -gz / l, tx = -nz, tz = nx;
    const flat = [-26, -17, -9, 9, 17, 26].every((k) => { const v = shore(x + tx * k, z + tz * k); return v < -CAREEN.off + 6 && v > -CAREEN.off - 6; });
    if (!flat || sandy(x - nx * 10, z - nz * 10) < CAREEN.sand || [port].flat().some((p) => Math.hypot(x - p.berth.x, z - p.berth.z) < 60)) break;
    let h = wrap360(Math.atan2(tx, -tz) / rad); if (Math.abs(wrap180(h - s.heading)) > 90) h = wrap360(h + 180); top = d; best = { x, z, nx, nz, heading: h }; break;
  }
  return best;
}
/** Every beach that will do, round every island, no two closer than 150 m. around: islands as [x, z, radius]. */
export function beaches(around, shore, sandy, port) {
  const out = []; for (const [cx, cz, r] of around) for (let a = 0; a < 360; a += Math.max(6, 2000 / r)) { // walk in from the sea on every bearing until she would be near the sand
    const u = Math.sin(a * rad), v = -Math.cos(a * rad); let d = r + 60; while (d > 10 && shore(cx + u * d, cz + v * d) < -22) d -= 8; if (d <= 10) continue;
    const q = beachNear({ x: cx + u * d, z: cz + v * d, heading: 0 }, shore, sandy, port); if (q && !out.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 150)) out.push(q); }
  return out;
}
/** What has to be true before she can be hove down, in order, and whether it is. near: the closest beach, with its distance d and where it lies. */
export function steps(s, site, near, foe, clock) {
  const { rising, left } = tideTurn(clock), half = GROUND.cycle / 2, wait = rising ? left : left + half, open = rising ? left <= CAREEN.early : half - left <= CAREEN.late, mins = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  return [
    { id: 'need', ok: worthIt(s), text: worthIt(s) ? 'She needs it' : 'Nothing to scrape or mend yet' },
    { id: 'sand', ok: !!site, text: site ? 'Sandy beach close by' : near ? `Go to a sandy beach: ${Math.round(near.d / 10) * 10} m ${near.lies}` : 'Find a sandy beach' },
    { id: 'slow', ok: Math.abs(s.speed) <= CAREEN.slow && s.set <= 1, text: 'Creep in: under 3 knots, Storm sail or none' },
    { id: 'foe', ok: foe >= CAREEN.foe, text: foe >= CAREEN.foe ? 'No enemy near' : 'Shake off the enemy first' },
    { id: 'tide', ok: open, text: open ? 'High water: now!' : `Wait for high water: ${mins(Math.max(0, wait - CAREEN.early))}` },
  ];
}
export const worthIt = (s) => s.weed > 12 || s.hull < (s.tired ? HULL.old : HULL.careen) - 2;
/** null when she can be beached now, otherwise the mate's reason. clock: the tide clock. */
export function cantBeach(s, site, foe, clock) {
  if (!worthIt(s)) return 'She is clean and sound. Nothing to scrape or mend yet.'; if (!site) return 'No sand here to lay her on.'; if (foe < CAREEN.foe) return 'Not with an enemy so close!'; if (Math.abs(s.speed) > CAREEN.slow || s.set > 1) return 'Too fast. Furl sail and creep in.';
  const { rising, left } = tideTurn(clock), half = GROUND.cycle / 2;
  if (rising && left > CAREEN.early) return `The tide is still making. Wait for high water, in ${Math.ceil(left)} seconds.`;
  if (!rising && half - left > CAREEN.late) return `Too late on this tide. The next high water is in ${Math.ceil(left + half)} seconds.`; return null;
}
export function beachHer(s, site, orders) {
  s.guns.out = false; s.repair = null; s.plug = false; s.ev = null; s.push = 0; orders.sail = 0; orders.helm = 0;
  s.moored = { fast: false, t: 0, beach: { site, stage: 'haul', t: 0, side: 1, done: { 1: 0, [-1]: 0 }, h0: s.hull, w0: s.weed, down: 0, ashore: 0, leave: false } };
}
/** The stages in order, for the strip of pictures: what each is called, and what is going on. */
export const STAGES = [['Haul her in', 'Hauling her onto the sand, broadside to the beach'], ['Guns ashore', 'Taking the guns ashore, to lighten her and to guard the beach'], ['Low water', 'Waiting for the tide to drop from under her'], ['Heave down', 'Heaving her over with tackles from the mast'], ['First side', 'Burning off the weed, scraping, and mending her planks'], ['Next low water', 'She stands up as the tide comes in. Waiting for the next low water, to do the other side'], ['Other side', 'Over she goes the other way: scraping and mending the second side'], ['Float her off', 'Waiting for high water to lift her, then the guns come aboard']];
const until = (clock, ok) => { for (let t = 0; t < GROUND.cycle; t += 0.5) if (ok(tideAt(clock + t))) return t; return 0; };
/** Which stage she is at, and the seconds left of it at the usual pace; null when nobody can say. */
export function stageOf(s, clock, env) {
  const C = s.moored.beach, crew = HEAVY.pace[env.crew] * spirit(s) * (0.4 + 0.6 * manned(s)) * (1 + 0.2 * (C.wood ?? 0)), one = C.done[1] >= 1 || C.done[-1] >= 1, low = tideAt(clock) < 0; if (C.stage === 'haul') return { i: 0, left: null }; if (C.stage === 'guns') return { i: 1, left: (1 - C.ashore) * CAREEN.guns / crew };
  if (C.stage === 'back') return { i: 7, left: C.ashore * CAREEN.guns / crew }; if (C.leave) return { i: 7, left: until(clock, (t) => t > CAREEN.float) }; if (C.busy) return { i: one ? 6 : 4, left: Math.min((1 - C.done[C.side]) * CAREEN.side / crew, until(clock, (t) => t >= 0)) };
  if (low && C.done[C.side] < 1) return { i: one ? 6 : 3, left: Math.max(0, CAREEN.over - Math.abs(s.heel)) / 9 }; return { i: one ? 5 : 2, left: low ? until(clock, (t) => t >= 0) + until(clock + until(clock, (t) => t >= 0), (t) => t < 0) : until(clock, (t) => t < 0) };
}
export const finished = (C) => C.done[1] >= 1 && C.done[-1] >= 1;
/** One step on the beach. fast: how many times quicker the hours pass. */
export function stepCareen(s, clock, env, dt, fast = 1) {
  const C = s.moored.beach, out = [], say = (text, tone = 'good') => out.push({ type: 'say', text, tone }), tide = tideAt(clock), low = tide < 0, q = dt * fast, crew = HEAVY.pace[env.crew] * spirit(s) * (0.4 + 0.6 * manned(s)) * (1 + 0.2 * (C.wood ?? 0));
  s.speed = 0; s.turn = 0; s.leeway = 0; s.moored.t += dt; if (s.gone || s.struck) return out; C.t += q;
  if (C.stage === 'haul') {
    const dx = C.site.x - s.x, dz = C.site.z - s.z, d = Math.hypot(dx, dz), turn = wrap180(C.site.heading - s.heading), go = Math.min(d, dt * Math.min(5, 1.5 + d * 0.5)); s.heading = wrap360(s.heading + clamp(turn, -28 * dt, 28 * dt)); s.heel *= 1 - Math.min(1, dt); C.down = clamp(1 - d / 18, 0, 1);
    if (d > 0.01) { s.x += dx / d * go; s.z += dz / d * go; } if (d < 0.2 && Math.abs(turn) < 1) { C.stage = 'guns'; C.t = 0; C.down = 1; say('She takes the sand! Get the guns ashore!'); } return out;
  }
  if (C.stage === 'guns') { C.ashore = clamp(C.t * crew / CAREEN.guns, 0, 1); if (C.ashore >= 1) { C.stage = 'work'; C.t = 0; say('The guns are in battery, facing the sea. Heave her down when the tide drops!'); out.push({ type: 'battery' }); } return out; }
  if (C.stage === 'work') {
    const want = low && C.done[C.side] < 1 && !C.leave ? C.side * CAREEN.over : 0, turn = clamp(want - s.heel, -9 * q, 9 * q); s.heel += turn; C.busy = false;
    if (!low && C.done[C.side] >= 1 && C.done[-C.side] < 1) C.side = -C.side;
    if (low && want && Math.abs(s.heel) > CAREEN.over - 4 && !s.guns.out) { // hands at the guns can't scrape
      const was = C.done[C.side], p = Math.min(1, was + q * crew / CAREEN.side), k = (p - was) / 2, top = s.tired ? HULL.old : HULL.careen; C.busy = true; C.done[C.side] = p;
      s.hull = Math.max(s.hull, Math.min(top, s.hull + Math.max(0, top - C.h0) * k)); s.weed = Math.max(0, s.weed - C.w0 * k);
      if (p >= 1) { s.morale = clamp(s.morale + 3, 0, 100); say(finished(C) ? 'Both sides clean and tight! She floats on the next high water.' : `${C.side > 0 ? 'Starboard' : 'Port'} side is clean. The other side on the next low water.`); out.push({ type: 'side', side: C.side }); if (finished(C)) C.leave = true; }
    }
    if (C.leave && tide > CAREEN.float && Math.abs(s.heel) < 1) { C.stage = 'back'; C.t = 0; s.guns.out = false; say('She is lifting! Guns aboard!'); }
    return out;
  }
  C.ashore = clamp(1 - C.t * crew / CAREEN.guns, 0, 1); if (C.ashore <= 0) out.push({ type: 'floats' }); return out; // the tide has her now: they float her off whatever it does next
}
/** Where each half of the shore battery stands: port guns off one end of the ship, starboard guns off the other. */
export function batteryAt(C, side) { const { x, z, nx, nz } = C.site, k = side * 20, back = CAREEN.off + 3; return { x: x - nz * k - nx * back, z: z + nx * k - nz * back }; }
export function shoreGuns(s, side, t, env) {
  const C = s.moored.beach; if (C.ashore < 1) return { ok: false, why: 'The guns are not in place.' }; if (!t || t.gone || t.taken) return { ok: false, why: 'Nothing to shoot at.' };
  const at = batteryAt(C, side), to = Math.atan2(t.x - at.x, at.z - t.z) / rad, sea = Math.atan2(C.site.nx, -C.site.nz) / rad; if (Math.abs(wrap180(to - sea)) > CAREEN.arc) return { ok: false, why: 'She is out of the guns’ arc.' };
  return fire({ ...at, heading: wrap360(to - side * 90), speed: 0, heel: 0, guns: s.guns, stock: s.stock }, side, t, env);
}
