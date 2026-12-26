// Rank: with each nation, given by a governor in his own house; and among the pirates, given by the other captains. And what an unhappy crew may do about you. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { NATIONS, FOLK } from './repute.js';
import { PLACES } from './places.js';
import { hasFort } from './fort.js';
const T = TWEAKS.careers, some = (l, r) => l[Math.floor(r() * l.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), cap = (t) => t[0].toUpperCase() + t.slice(1);
export const TITLES = ['Stranger', 'Friend of the port', 'Privateer', 'Commodore', 'Admiral of privateers', 'Knight'];
export const LADDER = ['Unknown', 'One of the Brethren', 'A seat at the captains’ table', 'Captain of note', 'Commodore', 'Admiral of the Black'];
export const TOP = 5;
export const title = (n, r) => (r === TOP && n === 'spain' ? 'Don' : r === TOP && n === 'france' ? 'Chevalier' : r === TOP && n === 'dutch' ? 'Ridder' : TITLES[r]);
/** Those who are at each other's throats: no letter of marque from both. */
export const FOES = { britain: ['spain'], spain: ['britain', 'france'], france: ['spain'], dutch: [] };
const all = (v) => Object.fromEntries(NATIONS.map((n) => [n, v]));
export const newCareer = () => ({ ranks: all(0), service: all(0), orders: all(0), raised: all(null), told: all(0), pension: all(null), slips: {}, order: null, black: { rank: 0, prizes: 0, ventures: 0, strong: 0, standing: 0, held: 0, told: 0, share: null, design: 'bones' }, crew: { sour: 0, spot: null, warned: false, ringleader: null }, rival: null, wear: null }); /* wear: the outfit chosen, or null for the finest */
export const RINGLEADERS = ['Jack Penhale', 'Silas Crow', 'Big Harry Voss', 'Meg Tarrant', 'Will Scrope', 'Dirk Pannet'];
/** What stands between you and the next step with a nation. { rank, title, lacks: [words] }, or null at the top. */
export function nextWith(S, n, day = Infinity) {
  const C = S.career, r = C.ranks[n] + 1; if (r > TOP) return null; const q = T.nation[r - 1], R = S.repute, lacks = [], left = Math.ceil((q.service - C.service[n]) * 2) / 2; if (R.price[n] >= 1) lacks.push('no price on your head with them'); if (R.name[n] < q.name) lacks.push(`a better name with them (${Math.floor(R.name[n])} of ${q.name})`); if (R.fame < q.fame) lacks.push(`more fame (${Math.floor(R.fame)} of ${q.fame})`); if (left > 0) lacks.push('more done in their service: take a governor’s orders, or their enemies’ ships'); { const o = (q.orders ?? 0) - C.orders[n], w = Math.ceil((C.raised[n] ?? -Infinity) + T.apart - day); if (o > 0) lacks.push(`${o} more of their governors’ orders carried out`); if (w > 0) lacks.push(`${w} more ${w === 1 ? 'day' : 'days'} in the rank you have`); }
  if (r >= 2) { const e = FOES[n].find((k) => C.ranks[k] >= 2); if (e) lacks.push(`you to give up ${FOLK[e][1]}, who are their enemies`); } if (r === TOP && C.black.rank === TOP) lacks.push('you to be no Admiral of the Black'); return { rank: r, title: title(n, r), lacks };
}
/** The governor gives it. Returns the words for what it brings. */
export function promote(S, n, day = null) {
  const C = S.career, r = ++C.ranks[n]; C.raised[n] = day; if (r === 2) esteem(S, 'letter'); if (r === TOP && C.black.rank > 3) C.black.rank = 3;
  return ['', 'You will find our merchants a little kinder.', 'This is a letter of marque. You may take the ships of our enemies in our name, and we shall have work for you.', 'I shall have better-paid work for you, and our merchants will do better by you.', 'You may fly your flag over five ships now, Captain.', `And ${T.pension} silver every three months, for as long as you deserve it.`][r];
}
/** Rank is taken away once the price on your head is high enough, or when you turn on them. Returns those who have done so. */
export function stripped(S, betrayed = null) { const C = S.career, l = NATIONS.filter((n) => C.ranks[n] > 0 && (n === betrayed || S.repute.price[n] >= T.lost)); for (const n of l) { C.ranks[n] = 0; C.service[n] = 0; C.orders[n] = 0; C.raised[n] = null; C.told[n] = 0; C.pension[n] = null; if (C.order?.n === n) C.order = null; } return l; }
export const serve = (S, n, what) => { if (NATIONS.includes(n)) S.career.service[n] = Math.min(40, S.career.service[n] + T.service[what]); if (what === 'order' && NATIONS.includes(n)) S.career.orders[n]++; };
/** What the pirates think of something you did. */
export function esteem(S, what) { const B = S.career.black; B.standing = clamp(B.standing + T.regard[what], 0, 100); let fell = false; while (B.rank > 0 && B.standing < T.pirate[B.rank - 1].standing - 20) { B.rank--; fell = true; } return fell; }
export function nextBlack(S) {
  const B = S.career.black, r = B.rank + 1; if (r > TOP) return null; const q = T.pirate[r - 1], lacks = []; if (B.prizes < q.prizes) lacks.push(`${q.prizes - B.prizes} more ${q.prizes - B.prizes === 1 ? 'prize' : 'prizes'} under the black flag`); if (S.repute.fame < q.fame) lacks.push(`more fame (${Math.floor(S.repute.fame)} of ${q.fame})`); if (B.standing < q.standing) lacks.push('a better name among the captains'); if (r === 2 && !B.ventures) lacks.push('a venture with a famous captain'); if (r === 3 && !B.strong) lacks.push('a man-of-war or a fort taken');
  if (r === TOP) { if (!B.held) lacks.push('a haven won for the pirates, and held against a nation’s fleet'); if (NATIONS.some((n) => S.career.ranks[n] === TOP)) lacks.push('you to be no nation’s knight'); } return { rank: r, title: LADDER[r], lacks };
}
export function raise(S) { const B = S.career.black; B.rank++; return ['', 'They will give you a better price for a stolen ship in any haven.', 'There is a place kept for you on the bench. Good hands will hear of it.', 'You may fly a black flag of your own design, and ships will strike to it the sooner.', 'You may fly your flag over five ships now, and two captains will sail with you on a raid.', 'Every captain on the coast owes you a part of what he takes.'][B.rank]; }
/** Ships that may sail together, your own among them. */
export const mostShips = (S) => (NATIONS.some((n) => S?.career.ranks[n] >= TWEAKS.fleet.rank) || (S?.career.black.rank ?? 0) >= TWEAKS.fleet.rank ? TWEAKS.fleet.high : TWEAKS.fleet.usual);
export const tooMany = (S) => (mostShips(S) < TWEAKS.fleet.high ? 'Four ships are all that will follow you. An Admiral of privateers or a pirate Commodore could lead five.' : 'Five ships are all that anybody can lead.');
/** Do you sail with a nation's letter? */
export const licensed = (S) => NATIONS.some((n) => S.career.ranks[n] >= 2);
export const letterAgainst = (S, n) => NATIONS.some((k) => S.career.ranks[k] >= 2 && FOES[k].includes(n));
// ---- a governor's orders
/** What he wants done, or null when he has nothing. near(id): miles from here. */
export function orderOf(S, n, from, day, rng, near) {
  const r = S.career.ranks[n], foe = some(FOES[n].length ? FOES[n] : [null], rng), base = { n, from, foe, need: 1, done: 0, day, until: day + T.orders.days, pay: Math.round((T.orders.pay[0] + T.orders.pay[1] * Math.max(0, r - 1)) * (0.85 + rng() * 0.3) / 10) * 10 }, kinds = [];
  const ports = PLACES.filter((p) => p.flag === n && p.id !== from && near(p.id) < 700), forts = PLACES.filter((p) => foe && p.flag === foe && hasFort(p.id) && near(p.id) < 900); if (ports.length) kinds.push('dispatch'); if (foe) kinds.push('ships', 'ships'); if (foe && r >= 2) kinds.push('warship'); if (forts.length && r >= 3) kinds.push('fort'); if (!kinds.length) return null;
  const kind = some(kinds, rng); return { ...base, kind, ...(kind === 'ships' ? { need: r >= 3 ? 3 : 2 } : {}), ...(kind === 'dispatch' ? { place: some(ports, rng).id, pay: Math.round(base.pay * 0.6 / 10) * 10 } : {}), ...(kind === 'fort' ? { place: some(forts, rng).id, pay: base.pay * 2 } : {}) };
}
export const orderText = (o, name) => (o.kind === 'dispatch' ? `Carry these dispatches to the governor at ${name(o.place)}.` : o.kind === 'ships' ? `Take or sink ${o.need === 2 ? 'two' : 'three'} ships belonging to ${FOLK[o.foe][1]}.` : o.kind === 'warship' ? `Take or sink a man-of-war belonging to ${FOLK[o.foe][1]}.` : `Take the fort at ${name(o.place)}.`);
/** Something you did: does it carry out the order in hand? True on the day it is finished. */
export function towards(S, what, { nation = null, navy = false, place = null } = {}) { const o = S.career.order; if (!o || o.done >= o.need) return false; const ok = what === 'ship' ? nation === o.foe && (o.kind === 'ships' || (o.kind === 'warship' && navy)) : what === 'fort' ? o.kind === 'fort' && place === o.place : what === 'port' && o.kind === 'dispatch' && place === o.place; if (!ok) return false; return ++o.done >= o.need; }
// ---- the crew
/** n days go by. Returns what happens: 'warn', 'spot', 'settled', 'vote', or null. */
export function murmur(S, morale, n, rng) {
  const C = S.career.crew, M = TWEAKS.mutiny; if (C.spot !== null) { if (morale >= M.won) { calm(S); return 'settled'; } C.spot -= n; return C.spot <= 0 ? 'vote' : null; }
  if (morale >= M.sour) { C.sour = Math.max(0, C.sour - n * 2); if (!C.sour) C.warned = false; return null; } if (licensed(S)) { C.sour = 0; return null; } C.sour += n;
  if (C.sour >= M.grumble + M.spot && C.warned) { C.spot = M.days; C.ringleader = some(RINGLEADERS, rng); return 'spot'; } if (C.sour >= M.grumble && !C.warned) { C.warned = true; C.sour = M.grumble; return 'warn'; } return null;
}
export function calm(S) { Object.assign(S.career.crew, { sour: 0, spot: null, warned: false, ringleader: null }); }
/** What part of them would keep you. said: the things you have promised on deck. */
export function support(S, morale, prizes, said = []) { return clamp(0.16 + morale / 110 + S.repute.fame / 400 + (said.includes('shares') ? 0.14 : 0) + (said.includes('deeds') ? Math.min(0.16, prizes * 0.02) : 0), 0.05, 0.95); }
export const leaning = (p) => (p < 0.3 ? 'Most of them will not look at you.' : p < 0.45 ? 'More of them are against you than for you.' : p < 0.55 ? 'You could not say which way it will go.' : p < 0.7 ? 'More of them are with you than against you.' : 'Nearly all of them are with you.');
// ---- keeping it
export function readCareer(d, num, clean, isPort) {
  const C = newCareer(), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), day = (v, or = null) => num(v, -99, 1e6, or); d = obj(d); const int = (v, hi) => Math.round(num(v, 0, hi, 0));
  for (const n of NATIONS) { C.ranks[n] = int(obj(d.ranks)[n], TOP); C.service[n] = num(obj(d.service)[n], 0, 40, 0); C.orders[n] = int(obj(d.orders)[n], 999); C.raised[n] = day(obj(d.raised)[n]); C.told[n] = int(obj(d.told)[n], TOP); C.pension[n] = day(obj(d.pension)[n]); const t = day(obj(d.slips)[n]); if (t !== null) C.slips[n] = t; }
  const o = obj(d.order); if (NATIONS.includes(o.n) && ['ships', 'warship', 'fort', 'dispatch'].includes(o.kind) && isPort(o.from) && (o.kind === 'dispatch' || NATIONS.includes(o.foe)) && (!['fort', 'dispatch'].includes(o.kind) || isPort(o.place))) C.order = { n: o.n, kind: o.kind, from: o.from, foe: NATIONS.includes(o.foe) ? o.foe : null, need: Math.max(1, int(o.need, 5)), done: int(o.done, 5), day: day(o.day, 0), until: day(o.until, 0), pay: int(o.pay, 5000), ...(isPort(o.place) ? { place: o.place } : {}) };
  const b = obj(d.black); Object.assign(C.black, { rank: int(b.rank, TOP), prizes: int(b.prizes, 1e5), ventures: int(b.ventures, 1e4), strong: int(b.strong, 1e4), standing: num(b.standing, 0, 100, 0), held: int(b.held, 100), told: int(b.told, TOP), share: day(b.share), design: DESIGNS[b.design] ? b.design : 'bones' });
  const c = obj(d.crew); Object.assign(C.crew, { sour: num(c.sour, 0, 1000, 0), spot: num(c.spot, -5, 100, null), warned: c.warned === true, ringleader: clean(c.ringleader, 40) || null }); if (C.crew.spot !== null) C.crew.ringleader ??= RINGLEADERS[0];
  { const w = obj(d.wear), n = Math.round(num(w.r, 0, TOP, -1)); if (w.k === null && n === 0) C.wear = { k: null, r: 0 }; else if ((w.k === 'black' || NATIONS.includes(w.k)) && n >= 1) C.wear = { k: w.k, r: n }; }
  const r = obj(d.rival); if (clean(r.name, 40) && r.ship && typeof r.ship === 'object') C.rival = { name: clean(r.name, 40), ship: r.ship, day: day(r.day, 0), seen: day(r.seen, -99) }; return C;
}
export const DESIGNS = { bones: 'Skull and crossed bones', glass: 'Hourglass', swords: 'Skull and swords', heart: 'Skeleton arm and heart', plain: 'Plain black' };
export const havensOf = (S) => Object.keys(S.towns).filter((k) => S.towns[k].who === 'haven');
export const rankWords = (S, n) => cap(title(n, S.career.ranks[n]));
