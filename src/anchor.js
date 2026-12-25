// Ships at anchor: who lies where, how good a watch she keeps, and how long it takes to get her moving. No drawing in here.
import { clamp, wrap180, wrap360 } from './sailing.js';
import { GROUND, draughtOf } from './ground.js';
import { night } from './hours.js';
export const ANCHOR = {
  port: [80, 190], bay: [120, 260], // seconds she lies off a port, and in a quiet bay for wood and water
  often: 0.65, stop: 0.5,           // how many traders anchor off a port; how many voyages begin with a call at a quiet bay
  room: 75, quiet: 330,             // metres between ships; how far a quiet bay is from any harbour
  cut: [16, 9],                     // seconds to cut the cable and make sail: most ships, and a man-of-war with a crack crew
  watch: 0.4, guns: 170, look: 2.5, spot: 0.45, // how much of the usual distance her watch sees trouble at; metres at which they notice guns run out, and less by night; how often they look, and the chance they notice
  shock: 0.2,                       // how much likelier a merchantman is to give up while she is still at her cable
};
const rad = Math.PI / 180, some = ([a, b], rng) => a + rng() * (b - a);
/** Water enough to swing in, at a point. */
export const swings = (s, x, z, shore) => [[0, 0], [35, 0], [-35, 0], [0, 35], [0, -35]].every(([u, v]) => -shore(x + u, z + v) * GROUND.slope > draughtOf(s) + 2);
const free = (s, x, z, all) => all.every((q) => q === s || q.gone || Math.hypot(q.x - x, q.z - z) > ANCHOR.room);
/** A place near a point to seaward of it (out: bearing on the board), or null. */
export function anchorage(s, at, out, shore, all) { for (const r of [130, 165, 200, 240, 290, 350, 420, 500, 590]) for (const a of [30, -30, 48, -48, 66, -66, 12, -12]) { const b = (out + a) * rad, x = at.x + Math.sin(b) * r, z = at.z - Math.cos(b) * r; if (swings(s, x, z, shore) && free(s, x, z, all)) return { x, z }; } return null; }
/** Does a trader drop anchor here and now? port: she has reached the road of the place she was bound for. */
export function dropsHere(s, port, shore, all, rng) { if ((port && rng() > ANCHOR.often) || !swings(s, s.x, s.z, shore) || !free(s, s.x, s.z, all)) return false; dropHook(s, some(port ? ANCHOR.port : ANCHOR.bay, rng)); return true; }
/** A quiet bay for wood and water: close in under an island, and away from every harbour. around: islands as [x, z, r]. Null if none is found. */
export function bay(s, around, ports, shore, all, limit, rng) { for (let i = 0; i < 40; i++) { const [x, z, r] = around[Math.floor(rng() * around.length)], a = rng() * Math.PI * 2, d = r + 20 + rng() * 60, p = { x: x + Math.sin(a) * d, z: z + Math.cos(a) * d }; if (Math.max(Math.abs(p.x), Math.abs(p.z)) < limit - 120 && ports.every((q) => Math.hypot(q.berth.x - p.x, q.berth.z - p.z) > ANCHOR.quiet) && swings(s, p.x, p.z, shore) && free(s, p.x, p.z, all)) return p; } return null; }
export function dropHook(s, secs = Infinity) { s.anchored = true; s.lies = secs; s.cut = null; s.peek = 0; if (s.mind) s.mind.wary = 0; }
export function weigh(s) { s.anchored = false; s.lies = 0; s.cut = null; }
/** One step at her anchor. seen: metres at which she would take fright, or fight, under way. Returns what happens: 'alarm', 'cut' (she is away) or 'weigh'. */
export function swing(s, you, seen, from, crack, rng, dt) {
  s.set = Math.max(0, s.set - dt); s.speed *= 1 - Math.min(1, dt); s.turn = 0; s.heading = wrap360(s.heading + clamp(wrap180(from - s.heading), -4 * dt, 4 * dt)); s.angle = wrap180(from - s.heading) || 0.1; s.heel *= 1 - Math.min(1, dt); s.guns.out = false; s.guns.run = 0; if (s.mind.orders) { s.mind.orders.helm = 0; s.mind.orders.sail = 0; }
  if (s.struck || s.gone || s.taken) return null;
  if (!s.mind.calm) { if (s.cut == null) { s.cut = ANCHOR.cut[crack ? 1 : 0]; for (const g of [s.guns.port, s.guns.stbd]) g.load = 0; return 'alarm'; } if ((s.cut -= dt) <= 0) { weigh(s); return 'cut'; } return null; }
  s.cut = null; if ((s.lies -= dt) <= 0) { weigh(s); return 'weigh'; }
  if (you && (s.peek -= dt) <= 0) { s.peek = ANCHOR.look; const d = Math.hypot(you.x - s.x, you.z - s.z); if ((d < seen * ANCHOR.watch || (you.guns?.run > 0.3 && d < ANCHOR.guns * night.seen)) && rng() < ANCHOR.spot * (crack ? 1.5 : 1)) { s.mind.calm = false; s.mind.next = s.mind.safe = 0; return swing(s, you, seen, from, crack, rng, 0); } }
  return null;
}
