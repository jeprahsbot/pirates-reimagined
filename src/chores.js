// Chores a player can leave to the crew. Everything is on to start with, except the pirates who come after cargo; the choice is saved with each captain.
import { berths } from './yard.js';
// The rules read `on` directly, so a chore that is off is off for every ship at sea, not only yours. No drawing in here.
export const CHORES = {
  careen: { name: 'Weed and careening', off: 'No weed grows on any ship, and there is no need to careen.' },
  tides: { name: 'Tides and running aground', off: 'The water stays high. Near a shoal the mate turns her away, and she only loses speed.' },
  storm: { name: 'Storm damage to the rig', off: 'The wind breaks nothing, and she never broaches. Guns still can.' },
  hands: { name: 'Finding hands', off: 'Take on a full crew in any port for silver. The tavern is there if you want it.' },
  swords: { name: 'Sword fights', off: 'Boardings are settled by your orders alone, seen from outside.' },
  ashore: { name: 'Business ashore', off: 'Sell, refit and share out from the harbour card, without walking to the shops.' },
  hold: { name: 'A full hold slows her', off: 'Cargo does not slow any ship.' },
  prey: { name: 'Pirates after your cargo', on: 'With goods in your hold, you may be chased on a long passage. Give up part of it, run, or fight.', start: false },
  nights: { name: 'Day and night', on: 'The sun goes round in eight minutes, with one short night. Off, it is always day.', off: 'Always day.' },
};
export const on = Object.fromEntries(Object.keys(CHORES).map((k) => [k, CHORES[k].start !== false]));
/** One switch, from whatever was saved. Anything missing is as it starts; most are on unless plainly false, and one is off unless plainly true. */
export const readChore = (k, v) => (CHORES[k].start === false ? v === true : v !== false);
export function setChores(o) { for (const k of Object.keys(on)) on[k] = readChore(k, o?.[k]); return on; }
export const packChores = () => ({ ...on });
export const HIRE = { each: 3, free: 40 }; // silver a man; and enough to sail her come for nothing, so nobody is stranded
/** What full crews cost here, for your ship and the others in your line, or as many as the captain can pay for. */
export function hire(ship, silver, others = []) {
  const want = [ship, ...others].reduce((a, s) => a + Math.max(0, Math.floor(berths(s) - s.crew + 0.001)), 0), free = Math.min(want, Math.max(0, Math.ceil(Math.min(HIRE.free, berths(ship) / 2) - ship.crew))), n = free + Math.min(want - free, Math.floor(silver / HIRE.each)); return { want, n, cost: (n - free) * HIRE.each };
}
