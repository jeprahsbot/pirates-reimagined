// What the world thinks of you: fame, your good name with each nation, and the price each has put on your head. No drawing in here.
import { clamp } from './sailing.js';
import { PLACES } from './places.js';
import { TWEAKS } from './tweaks.js';
export const NATIONS = ['britain', 'spain', 'france', 'dutch'];
export const FOLK = { britain: ['Britain', 'the British', 'King George'], spain: ['Spain', 'the Spanish', 'the King of Spain'], france: ['France', 'the French', 'the King of France'], dutch: ['the Dutch', 'the Dutch', 'the States of Holland'] };
export const HAVENS = ['nassau', 'parrot', 'turk', 'belize', 'miskito', 'harbour', 'vache', 'negril', 'bluefields']; // these always take you, however wanted you are, unless you rob a ship in their own harbour
export const LAW = {
  deed: { freed: 25, taken: 60, sunk: 110, burned: 110, fort: 400, town: 450 }, navy: 3, // silver added to the price on your head, and how much more for a man-of-war
  cold: 150, shut: 500, hunt: 900, // colder prices; closed ports; hunters at sea
  pal: 20,                         // how good a name makes you 'Welcome': their men-of-war then let your black flag be
  sour: [25, 0.25], black: [0.05, 0.25], // robbing a friend of a haven: days it is remembered, and what it does to prices; hunters a day drawn by the black flag, unknown and famous
  fade: 2, every: 10, see: 1200,   // how much is forgotten a day; days between hunters; metres at which another ship sees what you did
  pardon: [1.4, 120],              // what a pardon costs: this much of the price, and at least this
  king: [247, 611], grace: 369,    // the King's proclamation: 5 September 1717, open until 5 September 1718, for what was done before 5 January 1718
};
const HOME = { merrow: 'britain', telmo: 'spain', hoorn: 'dutch' }, all = (v) => Object.fromEntries(NATIONS.map((n) => [n, v]));
/** Whose port it is; null when it belongs to nobody who posts rewards. */
export const nationAt = (id) => HOME[id] ?? ((f) => (NATIONS.includes(f) ? f : null))(PLACES.find((p) => p.id === id)?.flag);
const MADE = []; // towns that you have given to the pirates
export const haven = (id) => HAVENS.includes(id) || MADE.includes(id), made = () => MADE;
export const setMade = (l) => { MADE.splice(0, MADE.length, ...l); };
/** What part of her worth a port pays for a prize taken from `nation`. Her own people know her, and her owners would claim her; a rival pays in full; a haven asks nothing, and pays for the risk. */
export const FENCE = 0.7, pays = (id, nation) => (haven(id) ? FENCE : nationAt(id) && nationAt(id) === nation ? 0 : 1);
export const newRepute = () => ({ fame: 0, price: all(0), name: all(0), king: false, hunted: -99, called: {}, barred: {} }); // barred: ports closed for what you did there, and the days left
export const gain = (R, n) => { R.fame = clamp(R.fame + n * (1 - R.fame / 140), 0, 100); };
const ENEMY = { spain: ['britain', 'france'], britain: ['spain'], france: ['spain'], dutch: [] }; // who is quietly pleased when you take one of theirs
/** Something you did to a ship of `nation`. known: anybody lived to tell of it who knew you. Returns what the price rose by. */
export function deed(R, what, nation, { navy = false, known = true, great = false } = {}) {
  if (what !== 'freed' && what !== 'fort' && what !== 'town') gain(R, (navy ? 5 : great ? 4 : 1.6) * (what === 'taken' ? 1 : 0.6)); if (!NATIONS.includes(nation)) { if (what !== 'freed') for (const n of NATIONS) R.name[n] = clamp(R.name[n] + 3, 0, 100); return 0; }
  if (!known) return 0; const n = LAW.deed[what] * (navy ? LAW.navy : 1); R.price[nation] = Math.min(5000, R.price[nation] + n); R.name[nation] = clamp(R.name[nation] - (navy ? 20 : what === 'freed' ? 4 : 10), 0, 100); if (what !== 'freed') for (const e of ENEMY[nation]) R.name[e] = clamp(R.name[e] + (navy ? 4 : 1.5), 0, 100); return n;
}
/** Days pass, and people forget. friend: the nation you married into forgets faster. */
export function passed(R, days, friend = null) { for (const n of NATIONS) R.price[n] = Math.max(0, R.price[n] - LAW.fade * days * (n === friend ? 3 : 1)); for (const k of Object.keys(R.barred ?? {})) if ((R.barred[k] -= days) <= 0) delete R.barred[k]; }
/** 0: welcome. 1: colder. 2: closed to you. 3: hunted. */
export const standing = (R, nation) => { const p = R.price[nation] ?? 0; return p >= LAW.hunt ? 3 : p >= LAW.shut ? 2 : p >= LAW.cold ? 1 : 0; };
/** A friend of theirs: welcome in their ports, and nothing on your head. Their men-of-war leave you alone, whatever flag you fly. */
export const pal = (R, n) => NATIONS.includes(n) && R.price[n] < 1 && R.name[n] >= LAW.pal;
export const STAND = ['No quarrel with you', 'Cold to you', 'Ports closed to you', 'Hunting you'];
/** Is this port shut to you? A false flag gets you no nearer than the jetty: they know the ship by now. friend: the port you married into. */
export const shut = (R, id, friend = null) => barred(R, id) || (!haven(id) && id !== friend && standing(R, nationAt(id)) >= 2);
/** You attacked a ship lying off this very town, and they saw it. A pirate haven minds too; only a town that you gave to the pirates yourself never closes. */
export const barred = (R, id) => (R.barred?.[id] ?? 0) > 0 && !MADE.includes(id);
/** Prices in a port that has heard of you: what they add when you buy and take off when you sell. */
export const chill = (R, id, sour = false) => (haven(id) ? (sour ? LAW.sour[1] : 0) : [0, 0.12, 0.2, 0.2][standing(R, nationAt(id))]);
export const pardonCost = (R, nation) => Math.max(LAW.pardon[1], Math.round(R.price[nation] * LAW.pardon[0] / 5) * 5);
/** The King's own pardon, once, in its season. */
export const kingsGrace = (R, day) => !R.king && day >= LAW.king[0] && day <= LAW.king[1];
export function pardon(R, nation) { for (const k of Object.keys(R.barred ?? {})) if (nationAt(k) === nation) delete R.barred[k]; R.price[nation] = 0; R.name[nation] = Math.max(R.name[nation], 10); }
/** A wanted man handed over. */
export function delivered(R, nation, alive) { R.name[nation] = clamp(R.name[nation] + (alive ? 25 : 12), 0, 100); R.price[nation] = Math.max(0, R.price[nation] - (alive ? 250 : 120)); gain(R, alive ? 6 : 4); }
/** An honest call at a port does your name a little good, but no more than once in five days, and only so far. */
export function calledAt(R, nation, day) { if (!nation || R.price[nation] >= LAW.cold || day - (R.called[nation] ?? -99) < 5) return; R.called[nation] = day; if (R.name[nation] < 30) R.name[nation] = Math.min(30, R.name[nation] + 2); }
/** Honest trade: tons you bought and sold in one of their ports. It takes a good many voyages, and only goes so far. gain: silver made on it; it takes a little off the price on your head there. Returns true if they think better of you, 'price' if the price fell. */
export function traded(R, nation, tons, gain = 0) { if (NATIONS.includes(nation) && R.price[nation] >= 1 && tons >= 10 && gain > 0) { const [each, top] = TWEAKS.trade.forgive; R.price[nation] = Math.max(0, R.price[nation] - Math.min(top, tons * each)); if (R.price[nation] < 1) R.price[nation] = 0; return 'price'; } if (!NATIONS.includes(nation) || R.price[nation] >= LAW.cold || R.name[nation] >= 45 || tons < 10) return false; R.name[nation] = Math.min(45, R.name[nation] + Math.min(4, tons / 25)); return true; }
/** False colours in a port that is closed to you: does nobody know the ship? The answer for one port is the same for five days. */
export function passes(R, id, day) { let h = Math.floor(day / 5) * 7919 + 17; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x5bd1e995) >>> 0; return ((h ^ (h >>> 13)) >>> 0) % 100 >= 25 + R.fame * 0.5; }
/** The nation most eager for you, if any is hunting and it is time for another. */
export function hunter(R, day) { if (day - R.hunted < LAW.every) return null; const n = NATIONS.filter((k) => standing(R, k) === 3).sort((a, b) => R.price[b] - R.price[a])[0]; return n ?? null; }
/** Who they send after you, the biggest first. Each step up in the price has several parties to choose from, all with much the same number of guns between them. */
export const huntParty = (p, rng) => { const l = TWEAKS.hunters.parties.filter((q) => p > q.over).at(-1) ?? TWEAKS.hunters.parties[0]; return l.sent[Math.floor(rng() * l.sent.length)]; };
export const fameWord = (f) => (f < 8 ? 'Nobody has heard of you' : f < 20 ? 'A name in one or two taverns' : f < 40 ? 'Known in most harbours' : f < 60 ? 'Famous from Florida to the Main' : f < 80 ? 'Mothers frighten children with your name' : 'There are songs about you');
/** How a nation feels about you, from -100 (they hunt you) to 100, for the bar in the log. A price on your head outweighs any good name. */
export function regard(R, n) { const p = R.price[n], L = LAW; if (p < 1) return Math.round(R.name[n]); const at = [[0, 0], [L.cold, 25], [L.shut, 50], [L.hunt, 75], [5000, 100]], i = at.findIndex(([v]) => p <= v), [a, x] = at[i - 1], [b, y] = at[i]; return -Math.max(1, Math.round(x + (y - x) * (p - a) / (b - a))); }
export const regardWord = (R, n) => { const w = standing(R, n), g = R.name[n]; return w ? ['', 'Disliked', 'An enemy', 'Hated, and hunted'][w] : R.price[n] >= 1 ? 'Under a cloud' : g < 8 ? 'A stranger' : g < 20 ? 'Known' : g < 45 ? 'Welcome' : g < 70 ? 'Well liked' : 'Honoured'; };
/** Does something, and writes down whom it pleased or angered. moves: the last few changes, newest first. why: words, or a function that gives them for each nation. */
export const MOVES = 24;
export function noted(R, moves, day, why, f) {
  const was = NATIONS.map((n) => [R.name[n], R.price[n]]), out = f(); NATIONS.forEach((n, i) => { const name = R.name[n] - was[i][0], price = R.price[n] - was[i][1]; if (Math.abs(name) < 0.05 && Math.abs(price) < 0.5) return; const w = typeof why === 'function' ? why(n) : why, old = moves.find((m) => m.n === n && m.why === w && day - m.day < 10); if (old) { moves.splice(moves.indexOf(old), 1); old.name += name; old.price += price; old.day = day; moves.unshift(old); } else moves.unshift({ n, day, name, price, why: w }); });
  if (moves.length > MOVES) moves.length = MOVES; return out;
}
/** Up, down, or 0 when it comes to nothing. */
export const moveWay = (m) => Math.sign(Math.round(m.name) - Math.round(m.price / 10)) || Math.sign(m.name - m.price / 10);
export const nameWord = (n) => (n < 8 ? 'none to speak of' : n < 20 ? 'some' : n < 45 ? 'good' : n < 70 ? 'very good' : 'the best');
