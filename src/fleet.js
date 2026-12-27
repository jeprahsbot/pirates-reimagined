// Prizes: what a captured ship is worth, the four things you may do with her, and how the ones you keep follow you. No drawing in here.
import { TUNE, clamp, newShip, wrap180 } from './sailing.js';
import { newRig, rigHealth } from './rig.js';
import { newGuns } from './guns.js';
import { HULL, loyal } from './carpenter.js';
import { stepFoe } from './foe.js';
import { berths, fitWorth } from './yard.js';
import { typeOf } from './types.js';
import { newStock } from './locker.js';
import { touching } from './ram.js';
import { TWEAKS } from './tweaks.js';

export const PRIZE = { spare: 20, most: TWEAKS.fleet.usual - 1, base: 480, chest: [50, 110], near: 450, astern: 48, mutter: 50 }; // hands you must have left, ships that may follow you, silver for a perfect sloop, silver in her chest, how near she must be to be sold
export const SHARES = { // of the plunder: what stays with the captain, and what the crew make of it
  mean: { keep: 0.75, morale: -14, name: 'Mean', words: 'Three parts in four are yours' }, fair: { keep: 0.5, morale: 6, name: 'Fair', words: 'Half is yours, half is theirs' }, generous: { keep: 0.25, morale: 16, name: 'Generous', words: 'One part in four is yours' },
};
// The mates who command your other ships. quit: the hull at which each breaks off a fight; a better mate judges it sooner. The rest is as in EASE.
export const MATES = [
  { word: 'green', load: 1, wide: 1.6, lay: 1.8, think: 1, wits: 0.3, quit: 28, hands: 8 },
  { word: 'steady', load: 1.25, wide: 1.25, lay: 1.3, think: 0.6, wits: 0.7, quit: 36, hands: 10 },
  { word: 'seasoned', load: 1.5, wide: 0.95, lay: 1, think: 0.4, wits: 1, quit: 45, hands: 12 },
];
const NAMES = ['Tom Carrow', 'Bess Harker', 'Nat Pellow', 'Old Quill', 'Ned Sparrowhawk', 'Mary Tregear', 'Dan Fenwick', 'Kit Lovelace']; let named = 0;
export const rank = (mate) => (mate.fights >= 3 ? 2 : mate.fights >= 1 ? 1 : 0);
/** Has she had enough? Once a mate breaks off, she stays out of it until she is well mended. */
export function spent(s) { const m = s.mind, q = MATES[rank(m.mate)]; return m.spent = s.hull < q.quit + (m.spent ? 15 : 0) || s.crew < q.hands || s.rig.mast === 'down' || rigHealth(s) < (m.spent ? 45 : 28); }
/** What she does now: your order, unless there is nobody to fight or she has had enough. */
export function dutyOf(s, order, foe, busy) { if (busy || !foe || foe.gone || foe.away || foe.taken || foe.struck || !foe.mind) return 'follow'; const done = spent(s); return done && order === 'attack' ? 'clear' : order; }
/** After a fight that she had a hand in, her mate knows more. True if the mate has risen a step. */
export function learn(s) { const a = s.mind.mate; if (!s.mind.shots) return false; s.mind.shots = 0; const was = rank(a); a.fights++; return rank(a) > was; }
/** What to add when you cannot pay for something, but there is money waiting to be shared out. */
export const unshared = (p) => (p.plunder ? ` There is ${p.plunder.toLocaleString('en')} silver in the plunder. Share it out with the crew first, and part of it is yours.` : '');
export const newPurse = () => ({ silver: 0, plunder: 0, mercy: 0, share: null, stake: {} });
/** Her price in silver. Mending her later does not raise it above what she was worth on the day. */
export function worth(s) { const h = Math.min(s.hull, s.won?.hull ?? 100) / 100, r = Math.min(rigHealth(s), s.won?.rig ?? 100) / 100; return Math.round((s.base ?? PRIZE.base) * (0.08 + 0.6 * h ** 1.3 + 0.32 * r)) + fitWorth(s); }
/** She is taken: note her condition, and look in her chest. */
export function appraise(foe, rng) { foe.won = { hull: foe.hull, rig: rigHealth(foe) }; foe.chest ??= Math.round(PRIZE.chest[0] + rng() * (PRIZE.chest[1] - PRIZE.chest[0])); return worth(foe); }
/** Hands it takes to sail her home. */
export const needs = (s) => typeOf(s).prize;
/** most: how many may follow you, which goes with your rank; full: what to say when that many do. */
export function cantKeep(ship, fleet, s, most = PRIZE.most, full = 'No more ships will follow you.') { const n = needs(s); if (fleet.length >= most) return full; if (ship.crew < n + PRIZE.spare) return `Too few hands. She needs ${n}, and you must keep ${PRIZE.spare}.`; return null; }
/** Some of your hands go aboard her, and she follows you. */
export function man(ship, s) {
  const n = needs(s); ship.crew -= n; Object.assign(s, { crew: n, morale: ship.morale, struck: false, taken: false, anchored: false, cut: null, gone: 0, away: false, company: 0, board: null, plug: false, repair: null, ev: null, push: 0, last: null, guns: newGuns() });
  s.won ??= { hull: s.hull, rig: rigHealth(s) }; s.stock ??= newStock(2); s.mind = { mate: { name: NAMES[named++ % NAMES.length], fights: 0 }, shots: 0, spent: false, duty: null, plan: 'cruise', calm: true, escort: true, top: 0, way: null, want: s.heading, next: 0, late: 0, aim: 0, nerve: 3, idle: 0, fall: 0, orders: { helm: 0, sail: 0 } }; return s;
}
const FIT = ['stock', 'type', 'sweet', 'nation', 'fit', 'livery', 'kind', 'trim', 'battery', 'hold', 'cargo', 'laden', 'x', 'z', 'heading', 'rigging', 'strain', 'rig', 'hull', 'weed', 'topped', 'tired', 'name', 'base', 'won'];
/** You take her for your own, and your old ship changes places with her. The crews stay with their captains. */
export function swap(ship, s) { for (const k of FIT) [ship[k], s[k]] = [s[k], ship[k]]; s.tired = !!s.tired; ship.tired = !!ship.tired; for (const q of [ship, s]) { q.speed = 0; q.turn = 0; q.set = 0; q.repair = null; q.plug = false; q.ground = null; } for (const [a, b] of [[ship, s], [s, ship]]) { const n = Math.max(0, a.crew - berths(a)); a.crew -= n; b.crew = Math.min(berths(b), b.crew + n); } } // no more than she has hammocks for
/** Everything useful comes across: silver, canvas and spars, and her rum. */
export function strip(ship, s, purse) { const silver = s.chest ?? 0; purse.plunder += silver; ship.rig = newRig(); ship.rigging = 100; ship.strain = 0; ship.repair = null; ship.morale = clamp(ship.morale + 5, 0, 100); s.hull = 0; s.burnt = true; return silver; }
/** She goes free, and the story goes round. */
export function release(ship, s, purse) { purse.mercy = Math.min(3, purse.mercy + 1); ship.morale = clamp(ship.morale - 5, 0, 100); Object.assign(s, { struck: false, taken: false, freed: true, crew: Math.max(s.crew, s.thin ? 15 : 30) }); s.mind.calm = s.mind.freed = true; s.mind.look = 0; s.mind.plan = 'cruise'; s.mind.way = null; s.mind.next = 0; }
/** part: how much of her worth this port will give. */
export function sell(ship, fleet, i, purse, part = 1) { const [{ s: q }] = fleet.splice(i, 1), v = Math.round(worth(q) * part); purse.plunder += v + (q.chest ?? 0); q.chest = 0; ship.crew = Math.min(berths(ship), ship.crew + q.crew); return v; }
export function shareOut(ship, purse, how) { const k = SHARES[how], n = purse.plunder, mine = Math.round(n * k.keep); purse.silver += mine; purse.plunder = 0; purse.share = how; ship.morale = clamp(ship.morale + k.morale, 0, 100); return mine; }
/** Your own ship is lost and another of yours is near: her crew, and whoever got off with you. */
export function rowTo(ship, s) { const crew = Math.min(berths(s), Math.round(s.crew + loyal(ship) * 0.8)), morale = clamp(ship.morale - 8, 0, 100), keep = {}; for (const k of FIT) keep[k] = s[k]; Object.assign(ship, newShip(s.x, s.z, s.heading), keep, { crew, morale, set: 0, speed: 0, moored: null }); return crew; }
/** Where the n-th ship of the line should be: astern of you, or standing off when you are at the jetty or on a beach. */
export function station(lead, n, port, spot = null, train = 1) {
  const wing = (n % 2 ? 1 : -1) * (1 + Math.floor(n / 2));
  if (spot && lead.moored) return { ...spot, still: true };
  const B = lead.moored?.beach?.site; if (B) return { x: B.x + B.nx * (120 + n * 45), z: B.z + B.nz * (120 + n * 45), still: true }; if (lead.moored?.hook || lead.moored?.road) { const h = lead.heading * Math.PI / 180, a = wing * 70; return { x: lead.x + Math.cos(h) * a - Math.sin(h) * 40, z: lead.z + Math.sin(h) * a + Math.cos(h) * 40, still: true }; } if (lead.moored || lead.off) return { x: port.berth.x + 105 + (n > 1 ? 60 : 0), z: port.berth.z + wing * 45, still: true };
  const h = lead.heading * Math.PI / 180, two = train > 2, d = PRIZE.astern * ((two ? Math.floor(n / 2) : n) + 1) + Math.max(0, typeOf(lead).deck - 18.7), a = two ? (n % 2 ? 1 : -1) * TWEAKS.fleet.beside / 2 : 0; /* three or more sail in two short columns */ return { x: lead.x - Math.sin(h) * d + Math.cos(h) * a, z: lead.z + Math.cos(h) * d + Math.sin(h) * a, still: Math.abs(lead.speed) < 1 && lead.set < 0.3 };
}
/** One step of a ship of yours under orders: 'follow', 'attack' or 'clear' (stay out of range). friends: your other ships, to be given room. */
export function serve(s, lead, n, foe, duty, friends, world, env, port, dt) {
  const m = s.mind; env.ease = MATES[rank(m.mate)]; env.foul = (f, q) => friends.some((o) => { const d = Math.hypot(o.x - f.x, o.z - f.z), b = (p) => Math.atan2(p.x - f.x, f.z - p.z) * 180 / Math.PI; return d < Math.hypot(q.x - f.x, q.z - f.z) + 25 && Math.abs(wrap180(b(o) - b(q))) < 9 + 700 / Math.max(d, 20); });
  env.foe = duty === 'follow' && foe && !foe.gone && !foe.struck && !foe.taken && !foe.away && foe.mind && !foe.mind.calm && !spent(s) && !env.hold ? foe : null;
  const now = duty === 'follow' ? null : duty; if (now) m.pace = 1; if (m.duty !== now) Object.assign(m, { duty: now, escort: !now, calm: !now, way: null, next: 0, tack: 0, fall: 0, wear: 0, aim: 0, spring: false, fast: false }); m.near = friends;
  const r = now ? stepFoe(s, foe, world, env, dt) : follow(s, lead, n, world, env, port, dt); if (r.shells.length) m.shots++; return r;
}
/** Which of your ships the enemy goes for: the nearest, though she would rather have you, and does not change her mind lightly. One that has struck is let alone while there is another to fight. */
export function quarry(foe, lead, mates, was) { let best = lead, least = 1e9; for (const s of [lead, ...mates]) { if (s.gone || (s.struck && mates.some((q) => !q.gone && !q.struck))) continue; const v = Math.hypot(s.x - foe.x, s.z - foe.z) * (s === lead ? 0.8 : s.mind.duty === 'attack' ? 1 : 1.4) * (s === was ? 0.75 : 1); if (v < least) { least = v; best = s; } } return best; }
/** One step of a ship that follows you. She fires if env.foe comes into her sights, but does not leave the line. */
export function follow(s, lead, n, world, env, port, dt) {
  const m = s.mind, p = station(lead, n, port, m.spot, world.train), d = Math.hypot(p.x - s.x, p.z - s.z), to = Math.atan2(p.x - s.x, s.z - p.z) * 180 / Math.PI, ahead = d < 160 && Math.abs(wrap180(to - lead.heading)) > 95;
  const h = lead.heading * Math.PI / 180, on = p.still ? 0 : 70; m.way = { x: p.x + Math.sin(h) * on, z: p.z - Math.cos(h) * on }; // steer for a point a little ahead of her station, so that she settles on your course
  m.top = p.still ? (d < 38 ? 0 : d < 130 ? 1 : d < 300 ? 2 : 4) : d > 130 ? 4 : ahead ? 1 : d > 45 ? Math.min(4, Math.round(lead.set) + 1) : Math.max(1, Math.round(lead.set)); m.pace = !p.still && ahead ? 0.8 : 1; // she sails at her own real speed and points no higher than she can: a slow ship drops astern of a fast one until you shorten sail. Ahead of her station she spills a little wind
  return stepFoe(s, lead, world, env, dt);
}
/** Friends fend off: no damage, just a shove apart. */
export function part(a, b) { if (a.off || b.off || a.ground || b.ground) return false; const c = touching(a, b); if (!c) return false; const still = (s) => !!(s.moored || s.anchored), f = still(a) === still(b) ? 0.5 : still(a) ? 0 : 1; /* a ship at anchor stays where she is */ a.x += c.nx * c.depth * f; a.z += c.nz * c.depth * f; b.x -= c.nx * c.depth * (1 - f); b.z -= c.nz * c.depth * (1 - f); return true; }
