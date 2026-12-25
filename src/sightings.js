// News of great fleets, as it comes to a tavern: late, and the later the further it has come. What is told was true when it was seen. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { placeOf } from './seas.js';
import { PLACES } from './places.js';
import { at } from './chart.js';
import { NATIONS } from './repute.js';
import { convoy } from './convoys.js';
const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], where = (id) => { const p = placeOf(id) ?? placeOf('parrot'); return at(p.lat, p.lon); }, name = (id) => placeOf(id)?.name ?? 'somewhere';
/** The last that is known of a fleet at a port. find(day): where it was. Returns { day, far, vague, ...place } or null. */
export function lastSeen(find, here, day) {
  const N = TWEAKS.news, [x, y] = where(here); for (let k = 0; k <= N.old; k += 0.5) { const p = find(day - k); if (!p) continue; const far = Math.hypot(p.x - x, p.y - y); if (far < 25) { if (k < 0.5) return { ...p, day, far: 0, vague: false }; } if (k >= N.slow + far / N.pace) return { ...p, day: day - k, far: Math.round(far), vague: far > N.vague }; } return null;
}
/** A point on the chart, as a sailor would give it. */
export function bearings(x, y, skip = null) { const l = PLACES.filter((p) => p.id !== skip).map((p) => { const [a, b] = at(p.lat, p.lon); return { p, a, b, d: Math.hypot(a - x, b - y) * (p.big ? 0.7 : 1) }; }).sort((q, r) => q.d - r.d)[0], d = Math.hypot(l.a - x, l.b - y), k = Math.round((Math.atan2(x - l.a, l.b - y) * 180 / Math.PI + 360) / 45) % 8; return d < 18 ? `close off ${l.p.name}` : `some ${Math.round(d / 10) * 10} miles ${POINTS[k]} of ${l.p.name}`; }
/** How to find a port, for somebody who has never been there: how far, and which way. Nothing for one that is close by or not on the chart. */
export function wayThere(from, to) { if (!placeOf(to)) return ''; const [x, y] = where(from), [a, b] = where(to), d = Math.hypot(a - x, b - y), k = Math.round((Math.atan2(a - x, y - b) * 180 / Math.PI + 360) / 45) % 8; return d < 5 ? '' : `, about ${Math.max(10, Math.round(d / 10) * 10).toLocaleString('en-GB')} miles to the ${POINTS[k]}`; }
export const ago = (n) => (n < 0.75 ? 'today' : n < 1.6 ? 'yesterday' : `${Math.round(n)} days ago`), about = (n) => (n < 7 ? 'some days ago' : n < 11 ? 'a week ago, or a little more' : n < 18 ? 'about a fortnight ago' : 'three weeks ago, or more');
const TELLERS = ['A turtler was in here who', 'The packet’s mate', 'A fisherman, sober for once,', 'My cousin’s husband', 'A Dutchman with a load of cheese'];
/** The words. what: "the Silver Fleet"; n: a number, to choose who told it. */
export function tellOf(what, q, day, n = 0) {
  const T = what[0].toUpperCase() + what.slice(1), old = day - q.day, who = TELLERS[Math.abs(Math.round(n)) % TELLERS.length]; if (!q.far && q.port) return q.fight ? `${T}? Can you not hear the guns? They are fighting for this very town!` : `${T}? Look out of the window, Captain. They are lying here now.`;
  if (q.vague) { const a = q.port ? `near ${name(q.port)}` : `somewhere between ${name(q.from)} and ${name(q.to)}`; return `${T}? It is a long way off, and I had it at third hand. They were ${a}, ${about(old)}. I would not swear to more than that.`; }
  if (q.fight) return `${T}? ${who} heard the guns off ${name(q.port)} ${ago(old)}, and did not stay to see who was winning.`; if (q.port) return `${T}? ${who} saw them lying at ${name(q.port)} ${ago(old)}${q.next ? `, and the talk there was that they are for ${name(q.next)} next` : ''}.`;
  if (q.limping) return `${T}? What is left of it. ${who} saw them ${bearings(q.x, q.y)} ${ago(old)}, pumping, and making for ${name(q.to)}.`; return `${T}? ${who} saw them ${bearings(q.x, q.y)} ${ago(old)}, ${q.last ? 'and standing up for home' : `standing towards ${name(q.to)}`}.`;
}
/** Writes it on the chart. One mark for each fleet: the newest. */
export function jotDown(list, key, nation, q, day) { const old = list.find((s) => s.key === key); if (old && old.day >= q.day) return old; const s = { key, nation, day: Math.round(q.day * 10) / 10, x: Math.round(q.x), y: Math.round(q.y), wide: q.vague ? 130 : 0 }; if (old) list.splice(list.indexOf(old), 1); list.push(s); fresh(list, day); return s; }
export function fresh(list, day) { for (const s of [...list]) if (day - s.day > TWEAKS.news.fade) list.splice(list.indexOf(s), 1); return list; }
/** How strongly a mark still shows: 1 new, 0 gone. */
export const strength = (s, day) => Math.max(0, Math.min(1, 1 - (day - s.day) / TWEAKS.news.fade));
export const isKey = (k) => k === 'war' || !!convoy(k);
export function readSights(d, num) { return (Array.isArray(d) ? d : []).slice(0, 8).filter((s) => s && isKey(s.key) && NATIONS.includes(s.nation)).map((s) => ({ key: s.key, nation: s.nation, day: num(s.day, 0, 1e6, 0), x: num(s.x, 0, 1e4, 0), y: num(s.y, 0, 1e4, 0), wide: num(s.wide, 0, 400, 0) })); }
