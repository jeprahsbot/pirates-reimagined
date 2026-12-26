// The treasure convoys: who sails, where, and where they are on any day. They go by the calendar, so that what you hear in a tavern is true. No drawing in here.
// The rounds are after the real ones: the Spanish fleets did gather at Cartagena, Portobelo, Veracruz and Havana, and went home up the Florida coast.
import { TWEAKS } from './tweaks.js';
import { at, handling, offing, plot } from './chart.js';
import { placeOf } from './seas.js';
/** round: ports, and days spent at each (0: they only pass it on the way home). every: days from one sailing to the next; first: the day the first one gathers. ships: kinds from traffic.js; escorts: how many at the end of that list are men-of-war. once: when the first of its ships is lost it never sails again; flag: that ship's name and her captain's. */
export const CONVOYS = [
  { id: 'silver', name: 'the Silver Fleet', nation: 'spain', round: [['cartagena', 10], ['portobelo', 12], ['cartagena', 8], ['havana', 10], ['augustine', 0]], every: 112, first: 22, ships: ['treasure', 'galleon', 'fifty', 'frigate'], escorts: 2, words: 'The silver of Peru is in it.' },
  { id: 'mexico', name: 'the Mexico Fleet', nation: 'spain', round: [['veracruz', 14], ['havana', 9], ['augustine', 0]], every: 98, first: 66, ships: ['treasure', 'galleon', 'heavy', 'frigate'], escorts: 2, words: 'Mexican silver, and silks from Manila that came over the mountains on mules.' },
  { id: 'sugar', name: 'the sugar convoy', nation: 'britain', round: [['bridgetown', 9], ['stkitts', 7], ['portroyal', 8], ['turk', 0]], every: 91, first: 58, ships: ['indiaman', 'galley', 'frigate', 'corsair'], escorts: 2, words: 'Sugar and rum, and the planters’ money going home.' },
  { id: 'french', name: 'the Martinique convoy', nation: 'france', round: [['martinique', 9], ['guadeloupe', 6], ['cap', 9], ['turk', 0]], every: 95, first: 80, ships: ['galley', 'armed', 'frigate', 'corsair'], escorts: 2, words: 'Sugar, indigo, and a chest or two for the King of France.' },
  { id: 'sovereign', name: 'the Royal Sovereign’s squadron', nation: 'britain', round: [['bridgetown', 8], ['stkitts', 5], ['portroyal', 12], ['turk', 0]], every: 120, first: 96, ships: ['firstrate', 'fifty', 'frigate'], escorts: 3, once: true, flag: ['Royal Sovereign', 'Admiral Sir Miles Corbett'], words: 'A hundred guns on three decks, seven hundred men, and two men-of-war to keep her company. There is no silver in her: only glory, if you live.' },
];
export const convoy = (id) => CONVOYS.find((c) => c.id === id) ?? null;
const roads = new Map(), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), spot = (id) => { const p = placeOf(id); return offing(...at(p.lat, p.lon)); }; let H = null;
/** The way by sea from one port to another: points, and how many miles. Worked out once. */
export function road(a, b) {
  const k = `${a}>${b}`; if (roads.has(k)) return roads.get(k); H ??= handling(['galleon']); const p = plot(spot(a), spot(b), 100, H)?.pts ?? [spot(a), spot(b)], r = { pts: p, miles: p.slice(1).reduce((n, q, i) => n + far(p[i], q), 0) }; roads.set(k, r); return r;
}
/** Where on that way, so many miles from its start. */
export function along(r, miles) { let m = Math.max(0, miles); for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], d = far(a, b); if (m <= d) { const k = d ? m / d : 0; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k }; } m -= d; } const [x, y] = r.pts.at(-1); return { x, y }; }
export const spotOf = (id) => { const [x, y] = spot(id); return { x, y }; };
/** The number of the sailing that a day falls in. */
export const sailing = (c, day) => Math.floor((day - c.first) / c.every);
/** Where a convoy is on a day: { port, x, y, left } in harbour, { x, y, from, to } at sea, or null when it is not in these waters. n: which sailing. */
export function whereIs(c, day) {
  const n = sailing(c, day); if (n < 0) return null; let t = day - c.first - n * c.every;
  for (let i = 0; i < c.round.length; i++) { const [id, stay] = c.round[i]; if (t < stay) return { n, port: id, ...spotOf(id), left: stay - t, next: c.round[i + 1]?.[0] ?? null }; t -= stay; const to = c.round[i + 1]?.[0]; if (!to) return null; const r = road(id, to), days = r.miles / TWEAKS.convoys.pace; if (t < days) return { n, ...along(r, t * TWEAKS.convoys.pace), from: id, to, last: i + 2 === c.round.length }; t -= days; }
  return null;
}
/** The day the next one gathers. */
export const gathers = (c, day) => c.first + Math.max(0, sailing(c, day) + 1) * c.every;
/** Which of its ships are still in it. lost: { id: { n, l: [numbers] } }, those you have dealt with. */
export const over = (c, lost = {}) => !!c.once && !!lost[c.id]?.l.includes(0);
export const sailsIn = (c, n, lost = {}) => (over(c, lost) ? [] : c.ships).map((kind, i) => ({ kind, i, escort: i >= c.ships.length - c.escorts })).filter((s) => lost[c.id]?.n !== n || !lost[c.id].l.includes(s.i));
export function strikeOff(lost, id, n, i) { if (lost[id]?.n !== n) lost[id] = { n, l: [] }; if (!lost[id].l.includes(i)) lost[id].l.push(i); return lost; }
export function readLost(d, num) { const out = {}; if (d && typeof d === 'object') for (const c of CONVOYS) { const q = d[c.id]; if (q && Array.isArray(q.l)) out[c.id] = { n: Math.round(num(q.n, 0, 1e5, 0)), l: [...new Set(q.l.filter((i) => Number.isInteger(i) && i >= 0 && i < c.ships.length))] }; } return out; }
