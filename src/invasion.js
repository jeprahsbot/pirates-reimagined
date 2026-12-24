// Invasion fleets: one nation goes for another's town. They gather, sail, fight for it, and limp home. You may join either side, or neither. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { PLACES } from './places.js';
import { NATIONS, haven } from './repute.js';
import { KINDS } from './traffic.js';
import { milesTo } from './saga.js';
import { placeOf } from './seas.js';
import { along, road, spotOf } from './convoys.js';
const some = (l, r) => l[Math.floor(r() * l.length)], within = ([a, b], r) => a + r() * (b - a);
/** Who may go for whose towns. */
export const QUARRELS = [['spain', 'britain'], ['britain', 'spain'], ['france', 'spain'], ['spain', 'france']];
/** Towns that may change hands. The great capitals are left alone, and so are the havens. */
export const PRIZES = ['santiago', 'campeche', 'portobelo', 'sanjuan', 'augustine', 'pensacola', 'trinidad', 'baracoa', 'marta', 'riohacha', 'cumana', 'spain', 'charlestown', 'stkitts', 'stjohns', 'nevis', 'anguilla', 'tortola', 'eleuthera', 'guadeloupe', 'petitgoave', 'portdepaix', 'leogane', 'dauphin'];
/** Ports a fleet may sail from. */
export const BASES = ['havana', 'cartagena', 'veracruz', 'domingo', 'sanjuan', 'portroyal', 'bridgetown', 'charlestown', 'stkitts', 'martinique', 'cap', 'guadeloupe'];
/** The ships on each side. Change these to make the battles bigger; more than three a side is hard on a slow computer. */
export const FLEETS = { attack: ['heavy', 'frigate', 'corsair'], defend: ['frigate', 'corsair'], pirates: ['privateer', 'jamaica'], more: 'corsair' }; // pirates: who stands up for a haven; more: added to each side when you lead a big fleet
const fleet = (kinds, big) => [...kinds, ...(big ? [FLEETS.more] : [])].map((kind) => ({ kind, hull: 100 }));
/** Makes the next one, or null if nobody has a town to go for. barred: places to leave alone (yours, and your wife's). big: you lead a big fleet. */
export function plan(day, rng, barred = [], big = false) {
  const l = []; for (const [who, foe] of QUARRELS) for (const to of PRIZES) { const p = placeOf(to); if (!p || p.flag !== foe || p.mine || haven(to) || barred.includes(to)) continue; const from = BASES.filter((b) => b !== to && placeOf(b)?.flag === who && !placeOf(b).mine).sort((a, b) => milesTo(a, to) - milesTo(b, to))[0]; if (from && milesTo(from, to) < 1100) l.push({ who, foe, from, to }); }
  if (!l.length) return null; const w = some(l, rng), I = TWEAKS.invasion, sail = day + I.gather, there = sail + road(w.from, w.to).miles / I.pace;
  return { id: Math.round(day * 10), ...w, day, sail, there, end: there + I.fight, over: null, won: null, side: null, a: fleet(FLEETS.attack, big), d: fleet(FLEETS.defend, big) };
}
/** A nation comes to take back a town you gave to the pirates. Null if it has no port left to sail from. */
export function retake(day, to, who, big = false) {
  const from = BASES.filter((b) => b !== to && placeOf(b)?.flag === who && !placeOf(b).mine).sort((a, b) => milesTo(a, to) - milesTo(b, to))[0] ?? PLACES.filter((p) => p.big && p.id !== to && p.flag === who).sort((a, b) => milesTo(a.id, to) - milesTo(b.id, to))[0]?.id; if (!from) return null; const I = TWEAKS.invasion, sail = day + I.gather, there = sail + road(from, to).miles / I.pace;
  return { id: Math.round(day * 10), who, foe: 'black', from, to, day, sail, there, end: there + I.fight, over: null, won: null, side: null, a: fleet(FLEETS.attack, big), d: fleet(FLEETS.pirates, big) };
}
/** gather, sea, fight, home, or done. */
export const stage = (W, day) => (W.over !== null ? (day < W.over + TWEAKS.invasion.home ? 'home' : 'done') : day < W.sail ? 'gather' : day < W.there ? 'sea' : 'fight');
export const fit = (s) => s.hull > 34;
/** The beaten side goes home: the invaders to where they came from, the defenders to the nearest port of theirs. */
export const refuge = (W) => (W.won === 'd' ? W.from : PLACES.filter((p) => p.flag === (W.foe === 'black' ? 'pirates' : W.foe) && p.id !== W.to && !p.mine).sort((a, b) => milesTo(a.id, W.to) - milesTo(b.id, W.to))[0]?.id ?? W.from);
/** Where the fleet is on a day: in port, at sea, or null when it is all over. */
export function whereWar(W, day) {
  if (day < W.day) return null; const s = stage(W, day); if (s === 'done') return null; if (s === 'gather') return { port: W.from, ...spotOf(W.from), left: W.sail - day, next: W.to }; if (s === 'fight') return { port: W.to, ...spotOf(W.to), fight: true };
  if (s === 'sea') return { ...along(road(W.from, W.to), (day - W.sail) * TWEAKS.invasion.pace), from: W.from, to: W.to }; const r = road(W.to, W.back ?? W.from); return { ...along(r, r.miles * (day - W.over) / TWEAKS.invasion.home), from: W.to, to: W.back ?? W.from, limping: true };
}
const power = (l) => l.filter(fit).reduce((n, s) => n + (KINDS[s.kind]?.guns ?? 6) * s.hull / 100, 0);
/** The chance that the invaders carry it, if it is left to itself. */
export function odds(W) { const a = power(W.a), d = power(W.d) + 10 * TWEAKS.invasion.town; if (a <= 0) return 0; return Math.max(0.05, Math.min(0.95, a / (a + d) + (power(W.d) <= 0 ? 0.3 : 0))); }
/** Has one side been beaten? 'a': the invaders have won; 'd': they have been driven off; null: they are still at it. */
export const beaten = (W) => (!W.a.some(fit) ? 'd' : !W.d.some(fit) ? 'a' : null);
/** Settles it. The survivors are the worse for it. */
export function settle(W, won, day, rng) { W.won = won; W.over = day; W.back = refuge(W); for (const s of [...W.a, ...W.d]) if (s.hull > 60) s.hull = Math.round(48 + rng() * 25); const l = won === 'a' ? W.d : W.a; for (const s of l) if (!s.gone) s.hull = Math.min(s.hull, Math.round(30 + rng() * 18)); return W; }
/** Those of the beaten side who can still swim. */
export const survivors = (W) => (W.won === 'a' ? W.d : W.a).map((s, i) => ({ ...s, i })).filter((s) => !s.gone).slice(0, 2);
/** What joining does, and what winning brings: a list of [nation, good name, price]. */
export function terms(W, side) { const I = TWEAKS.invasion, us = side === 'a' ? W.who : W.foe, them = side === 'a' ? W.foe : W.who; return { us, them, now: [[us, I.sides.name, 0], [them, -I.sides.name * 2, I.sides.price]], win: [[us, I.won.name, -I.won.off]], silver: I.won.silver, lose: [[us, I.lost.name, 0]] }; }
export function readWar(d, num) {
  if (!d || typeof d !== 'object' || !NATIONS.includes(d.who) || !(d.foe === 'black' ? placeOf(d.to) && placeOf(d.from) : NATIONS.includes(d.foe) && PRIZES.includes(d.to) && BASES.includes(d.from))) return null; const n = (v, b = 0) => num(v, 0, 1e6, b), l = (q) => (Array.isArray(q) ? q : []).slice(0, 6).filter((s) => s && KINDS[s.kind]).map((s) => ({ kind: s.kind, hull: num(s.hull, 0, 100, 100), ...(s.gone ? { gone: true } : {}) })), over = d.over === null || d.over === undefined ? null : n(d.over);
  const W = { id: Math.round(n(d.id)), who: d.who, foe: d.foe, from: d.from, to: d.to, day: n(d.day), sail: n(d.sail), there: n(d.there), end: n(d.end), over, won: over !== null ? (d.won === 'a' ? 'a' : 'd') : null, side: ['a', 'd', 'no'].includes(d.side) ? d.side : null, a: l(d.a), d: l(d.d) }; if (placeOf(d.back)) W.back = d.back; if (d.told === true) W.told = true; return W.a.length && W.d.length ? W : null;
}
