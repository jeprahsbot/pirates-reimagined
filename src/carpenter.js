// The hull: mending it at sea, leaks, the last chance as she goes down, and what is left to a captain who loses his ship. No drawing in here.
import { manned } from './types.js';
import { clamp, newShip } from './sailing.js';
import { HEAVY, spirit } from './rig.js';
import { gap } from './ram.js';

export const HULL = {
  under: 60,      // the best the crew can make her, under way or near an enemy [Owner]
  stopped: 75,    // stopped, and clear of any enemy
  careen: 95,     // on a beach (careen.js)
  old: 85,        // the best a port can do with a tired old sloop
  clear: 300,     // metres to the enemy that counts as clear
  leak: 25,       // below this she makes water faster than she drains
  flood: 0.07,    // hull lost each second while nobody works at it
  rate: 0.3,      // hull won back each second by a full, able, steady crew
  drag: 0.8,      // speed kept while hands are at the hull
};
export const LAST = { secs: 9, reach: 24, slow: 9 }; // as she founders: time to throw grapples, and how far and how fast they can go
export const isStopped = (s) => s.set < 0.1 && Math.abs(s.speed) < 1.5;
/** foe: metres to the nearest live enemy. */
export const bestHull = (s, foe) => (isStopped(s) && foe > HULL.clear ? HULL.stopped : HULL.under);
const idle = (s) => (s.moored && !s.moored.hook) || s.board || s.gone || s.struck || s.last;
/** null when the work starts, or the reason it can't. */
export function startPlug(s, foe) {
  if (idle(s)) return 'Not now.'; if (s.repair) return 'The hands are busy with the rig.';
  if (s.hull >= bestHull(s, foe) - 0.5) return s.hull >= HULL.stopped - 0.5 ? 'The rest is work for a shipyard.' : 'Stop, well clear of any enemy, and we could do more.';
  s.plug = true; return null;
}
export function stepHull(s, foe, env, dt) {
  const out = [], say = (text, tone = 'warn') => out.push({ type: 'say', text, tone });
  if (idle(s) || s.repair) { s.plug = false; if (idle(s)) return out; }
  if (s.hull <= 0) { s.plug = false; return out; } // too late: no hammer raises a ship that is going down
  if (s.plug) {
    const top = bestHull(s, foe); s.leakTold = 0;
    if (s.hull < top) s.hull = Math.min(top, s.hull + HULL.rate * HEAVY.pace[env.crew] * spirit(s) * (0.4 + 0.6 * manned(s)) * (s.hired?.carpenter ? 1.5 : 1) * dt);
    if (s.hull >= top) { s.plug = false; say(top < HULL.stopped ? 'Holes plugged. Stopped and in clear water, we could do more.' : 'She is as sound as we can make her at sea.', 'good'); out.push({ type: 'plugged' }); }
  } else if (s.hull < HULL.leak && s.hull > 0 && !s.ground && !s.off) { // resting on the bottom, she can't go down
    s.hull = Math.max(0, s.hull - HULL.flood * dt); if ((s.leakTold -= dt) <= 0) { s.leakTold = 25; say('She is making water! Hands to the hull! (H)', 'bad'); out.push({ type: 'leak' }); }
  } else s.leakTold = 0;
  return out;
}
/** Can this foundering ship still be saved from drowning by taking another? */
export const lastChance = (s, foe) => !!foe?.rig && !foe.gone && !foe.away && !foe.ground && !foe.off && !s.ground && !s.off && !s.struck && s.crew >= 12 && gap(s, foe) < LAST.reach;
/** The captain and his men step across to the ship they have taken, and their own goes down where she lies. */
export function changeShips(s, foe) {
  for (const k of ['x', 'z', 'heading', 'rigging', 'strain', 'rig', 'hull', 'weed', 'kind', 'trim', 'battery', 'hold', 'cargo', 'laden', 'stock', 'base', 'fit', 'livery', 'type', 'sweet', 'nation']) [s[k], foe[k]] = [foe[k], s[k]];
  s.hull = Math.max(s.hull, HULL.leak + 5); s.last = null; s.tired = false; s.speed = 0; s.angle = foe.angle; s.set = 0; s.repair = null; s.plug = false;
  for (const g of [s.guns.port, s.guns.stbd]) g.load = 0; s.guns.out = false; s.guns.run = 0;
  foe.hull = 0; foe.gone = 0.001; foe.taken = foe.swapped = true; foe.struck = true;
}
/** Hands who stand by a captain with no ship: a happy crew stays. */
export const loyal = (s) => Math.round(18 + 0.3 * clamp(s.morale, 0, 100));
/** A tired old sloop at the jetty, and whoever is still with you. */
export function washedUp(s, port) { // newShip makes her a sloop again
  const crew = loyal(s), morale = clamp(s.morale, 40, 70), berth = { x: port.berth.x, z: port.berth.z };
  Object.assign(s, newShip(berth.x, berth.z, 0), { crew, morale, hull: 60, tired: true, weed: 55, set: 0, speed: 0, moored: { fast: true, t: 9, fastAt: 1, heading: 0, way: [] } });
  Object.assign(s.rig, { main: 0.8, head: 0.8, top: 0.8 }); return crew;
}
