// Taking a town once its fort has fallen, and what comes after: ransom, holding it, or handing it to another nation. No drawing in here.
import { PLACES, BORN } from './places.js';
import { placeOf } from './seas.js';
import { HAVENS, NATIONS, haven, nationAt, setMade } from './repute.js';
import { TWEAKS } from './tweaks.js';
import { clamp } from './sailing.js';
export const TOWN = {
  stands: [0.28, 0.32, 0.4], men: { big: 58, small: 38 }, // how the militia is shared out: the jetty, the street, the governor's house
  least: 12,                                              // with fewer than this, the captain goes back to the boats
  ransom: { big: [1500, 2900], small: [700, 1300] }, gift: { big: 1600, small: 850 },
  garrison: 20, month: 30, keep: { big: 230, small: 160 }, dues: { big: 270, small: 120 }, most: 4, // hands left behind; silver a month to keep the place, and what it brings in; months of dues they will hold for you
  warn: 50, lost: 75,                                     // days without pay: when they write to you, and when they go
};
const seed = (t) => { let h = 29; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 1000 / 1000; }, size = (id) => (placeOf(id)?.big ? 'big' : 'small');
/** Why nobody may march on it, or null. */
export const cantMarch = (S, id, hands) => (!placeOf(id) || haven(id) ? 'There is nothing here to take.' : S.wed === id ? 'That is your own wife’s town, Captain.' : S.towns[id]?.who === 'me' ? 'It is ours already.' : hands < 26 ? 'Too few hands to take a town. You need twenty-six at least.' : null);
/** The three stands of militia, from the jetty to the governor's door. */
export const militia = (id, day) => { const n = TOWN.men[size(id)] * (0.85 + 0.3 * seed(id + Math.floor(day / 30))); return TOWN.stands.map((k) => Math.round(n * k)); };
/** Their leader, in the sword fight: harder the further you go, and the more men he has beside him. easy: the captains are Easy. */
export const leader = (i, his, yours, easy) => ({ skill: (easy ? [0, 0, 1] : [0, 1, 1])[i] ?? 1, nerve: clamp([62, 74, 90][i] * (0.8 + 0.25 * his / Math.max(1, yours)), 45, 105) });
/** With sword fights switched off, the odds that the crew carry it. */
export const odds = (his, yours) => clamp(0.55 + (yours / Math.max(1, his) - 1) * 0.3, 0.15, 0.94);
/** What a stand costs you. */
export const cost = (his, yours, won) => Math.min(Math.max(0, yours), Math.round(his * (won ? 0.42 : 0.55) * clamp(his / Math.max(1, yours), 0.7, 1.4)));
export const ransom = (id, day) => { const [a, b] = TOWN.ransom[size(id)]; return Math.round((a + (b - a) * seed(`${id}r${Math.floor(day / 60)}`)) / 10) * 10; };
/** What a nation gives for a town handed to it. The Dutch want no quarrels. */
export const gift = (id, n) => Math.round(TOWN.gift[size(id)] * (n === 'dutch' ? 0.6 : 1) / 10) * 10;
/** The town changes hands. Whoever has it now has no quarrel with you over what the last owners saw from the walls, so it is no longer closed to you. */
export const take = (S, id, who, day) => { S.towns[id] = { who, day, paid: day }; if (S.repute?.barred) delete S.repute.barred[id]; dress(S.towns); };
export const mine = (S, id) => S.towns[id]?.who === 'me', held = (S) => Object.keys(S.towns).filter((k) => mine(S, k));
/** How the books stand at a town of yours: what the garrison is owed, and the dues put by. */
export function books(S, id, day) { const m = Math.max(0, day - S.towns[id].paid) / TOWN.month, k = size(id); return { days: day - S.towns[id].paid, owe: Math.round(m * TOWN.keep[k]), dues: Math.round(Math.min(TOWN.most, m) * TOWN.dues[k]), month: TOWN.keep[k], brings: TOWN.dues[k] }; }
/** Time goes by. post: can a letter reach you? Returns the towns that write for money, and those that are lost: they wait from the day you have the letter, not from the day it was written. */
export function garrisons(S, day, post = true) { const out = { ask: [], lost: [] }; for (const id of held(S)) { const d = day - S.towns[id].paid; if (d < TOWN.warn) continue; const t = S.towns[id], read = t.asked > t.paid; if (read && day - t.asked >= TOWN.lost - TOWN.warn) { out.lost.push(id); delete S.towns[id]; } else if (!read && post) { t.asked = day; out.ask.push(id); } } if (out.lost.length) dress(S.towns); return out; }
/** Towns a fleet took, whose treaty has run out: they go back to their old flag. */
export function treaties(S, day) { const l = Object.keys(S.towns).filter((k) => S.towns[k].till && day >= S.towns[k].till); for (const k of l) delete S.towns[k]; if (l.length) dress(S.towns); return l; }
/** Whose flag flies where: as history had it, but for what you have changed. */
export function dress(T = {}) { setMade(Object.keys(T).filter((k) => T[k].who === 'haven')); for (const p of PLACES) { const t = T[p.id]; p.flag = t ? (t.who === 'me' || t.who === 'haven' ? 'pirates' : t.who) : BORN[p.id]; p.mine = t?.who === 'me'; } }
// ---- a town given to the pirates: a haven, until its old owners take it back
/** The great capitals. No crew of pirates could sit in one for a week. */
export const GREAT = ['havana', 'cartagena', 'veracruz', 'domingo', 'portroyal', 'kingston', 'bridgetown', 'martinique', 'cap', 'willemstad'];
export const cantGive = (S, id) => (GREAT.includes(id) ? 'It is too great a place. There would be a fleet here within the month.' : Object.values(S.towns).filter((t) => t.who === 'haven').length >= TWEAKS.havens.most ? `The pirates hold ${TWEAKS.havens.most} towns of your giving already. They have not the people for another.` : null);
/** Days before a fleet comes for it. times: how much longer than usual. */
export const untilFleet = (rng, times = 1) => { const [a, b] = TWEAKS.havens.fleet; return (a + rng() * (b - a)) * times; };
/** Gives it to them. Returns the nation that has lost it, or null. */
export function giveHaven(S, id, day, rng) { const now = nationAt(id), from = now ?? (NATIONS.includes(BORN[id]) ? BORN[id] : null); S.towns[id] = { who: 'haven', day, paid: day, from, fleet: Math.round(day + untilFleet(rng)) }; dress(S.towns); return from; }
/** Your part of the takings, put by since you last called: some months are better than others, and they keep no more than four. */
export function cutOf(S, id, day) { const t = S.towns[id], [a, b] = TWEAKS.havens.cut; if (t?.who !== 'haven') return 0; let n = 0, m = Math.max(0, day - t.paid) / TOWN.month; m = Math.min(TOWN.most, m); for (let i = 0; i < m; i++) n += (a + (b - a) * seed(`${id}${Math.floor(t.paid / TOWN.month) + i}cut`)) * Math.min(1, m - i); return Math.round(n / 5) * 5; }
export function readTowns(d, num) { const T = {}; if (d && typeof d === 'object') for (const [k, t] of Object.entries(d).slice(0, 40)) if (placeOf(k) && !HAVENS.includes(k) && t && (t.who === 'me' || t.who === 'haven' || NATIONS.includes(t.who))) T[k] = { who: t.who, day: num(t.day, 0, 1e6, 0), paid: num(t.paid, 0, 1e6, num(t.day, 0, 1e6, 0)), ...(num(t.asked, 0, 1e6, 0) ? { asked: num(t.asked, 0, 1e6, 0) } : {}), ...(num(t.till, 0, 1e6, 0) ? { till: num(t.till, 0, 1e6, 0) } : {}), ...(t.who === 'haven' ? { from: NATIONS.includes(t.from) ? t.from : null, fleet: num(t.fleet, 0, 1e6, 1e6) } : {}) }; return T; }
