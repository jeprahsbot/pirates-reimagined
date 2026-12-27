// Cargo: what it is, where it sells, and how a hold fills. No drawing in here.
import { clamp } from './sailing.js';
import { PLACES } from './places.js';
import { TWEAKS } from './tweaks.js';
const TR = TWEAKS.trade, BIG = new Set(PLACES.filter((p) => p.big).map((p) => p.id)), dropAt = (port) => TR.drop * (BIG.has(port) ? TR.big : 1);
export const GOODS = { // usual price in silver for a ton
  sugar: { name: 'sugar', price: 7 }, rum: { name: 'rum', price: 10 }, tobacco: { name: 'tobacco', price: 12 }, cloth: { name: 'cloth', price: 16 }, timber: { name: 'timber', price: 4 },
};
export const HOLD = { sloop: 40, merchant: 60, packet: 25, brig: 90, galley: 150, ketch: 45, bark: 80, caravel: 60, indiaman: 260, galleon: 240, war: 60, drag: 0.1, floor: 0.4, mend: 1 / 360, wander: 420 }; // tons; speed lost with a full hold; the lowest it goes; how fast it recovers each second; seconds between shifts
/** What each port pays, beside the usual price. Every one of them is short of something and has too much of something else. */
export const WANTS = {
  parrot: { sugar: 0.7, rum: 1.45, tobacco: 0.85, cloth: 1.0, timber: 1.25 },
  merrow: { sugar: 1.5, rum: 0.85, tobacco: 1.2, cloth: 0.65, timber: 0.8 },
  telmo: { sugar: 0.6, rum: 1.0, tobacco: 0.65, cloth: 1.5, timber: 1.0 },
  hoorn: { sugar: 1.0, rum: 0.7, tobacco: 1.55, cloth: 0.9, timber: 1.6 },
};
// the rest of the Caribbean, by whose it is and what it was known for (../CHART.md); the small differences are ours
const LAND = { spain: { sugar: 0.85, rum: 1.2, tobacco: 0.7, cloth: 1.45, timber: 1.05 }, britain: { sugar: 0.7, rum: 0.8, tobacco: 1.15, cloth: 1.15, timber: 1.4 }, france: { sugar: 0.65, rum: 1.1, tobacco: 1.2, cloth: 1.05, timber: 1.35 }, dutch: { sugar: 1.3, rum: 1.1, tobacco: 1.4, cloth: 0.65, timber: 1.2 }, danish: { sugar: 0.9, rum: 1.15, tobacco: 1.3, cloth: 0.75, timber: 1.35 }, pirates: { sugar: 0.7, rum: 1.5, tobacco: 1.2, cloth: 0.75, timber: 1.1 }, miskito: { sugar: 1.2, rum: 1.45, tobacco: 1.0, cloth: 1.4, timber: 0.65 }, none: { sugar: 1.2, rum: 1.45, tobacco: 1.25, cloth: 1.1, timber: 0.65 } };
const KNOWN = { havana: { tobacco: 0.6, sugar: 0.75 }, charlestown: { timber: 0.6, sugar: 1.4, rum: 1.45, tobacco: 0.85 }, augustine: { rum: 1.4, sugar: 1.35, tobacco: 1.1 }, bridgetown: { sugar: 0.6, rum: 0.65, timber: 1.55 }, nassau: { rum: 1.55 }, trinidad: { tobacco: 0.6 }, abaco: { timber: 0.65 }, turk: { rum: 1.5, timber: 1.5 }, campeche: { timber: 0.65 }, trist: { timber: 0.62 }, portobelo: { cloth: 1.55 }, cartagena: { cloth: 1.5 }, veracruz: { cloth: 1.55 } };
for (const p of PLACES) WANTS[p.id] ??= Object.fromEntries(Object.entries({ ...LAND[p.flag], ...KNOWN[p.id] }).map(([g, k], i) => { let h = i * 37; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [g, Math.round((k + (h % 100) / 1000 - 0.05) * 100) / 100]; }));
/** What each port has to send away: a ship that leaves it carries these. */
export const MAKES = Object.fromEntries(Object.entries(WANTS).map(([p, w]) => [p, Object.keys(w).sort((a, b) => w[a] - w[b]).slice(0, 2)]));
export const newMarket = (rng) => Object.fromEntries(Object.keys(WANTS).map((p) => [p, { left: HOLD.wander * rng(), goods: Object.fromEntries(Object.keys(GOODS).map((g) => [g, { mood: 0.88 + rng() * 0.24, glut: 0 }])) }]));
/** Time passes: gluts are eaten up, and now and then a price shifts. */
export function stepMarket(M, dt, rng) { for (const m of Object.values(M)) { const turn = (m.left -= dt) < 0; if (turn) m.left = HOLD.wander; for (const q of Object.values(m.goods)) { q.glut = Math.max(0, q.glut - HOLD.mend * dt); q.short = Math.max(0, (q.short ?? 0) - HOLD.mend * dt); if (turn) q.mood = clamp(q.mood + (rng() - 0.5) * 0.2, 0.8, 1.2); } } }
export const price = (M, port, g) => GOODS[g].price * WANTS[port][g] * M[port].goods[g].mood * Math.max(HOLD.floor, 1 - M[port].goods[g].glut);
/** What n tons would fetch today; the price falls as the port fills up. */
export function offer(M, port, g, n) { const q = M[port].goods[g], full = GOODS[g].price * WANTS[port][g] * q.mood; let sum = 0; for (let i = 0; i < n; i++) sum += full * Math.max(HOLD.floor, 1 - q.glut - (i + 0.5) * dropAt(port)); return Math.round(sum); }
/** How a price compares with the usual one. */
export const verdict = (M, port, g) => { const k = price(M, port, g) / GOODS[g].price; return k > 1.25 ? 'good price' : k > 0.85 ? 'fair price' : 'poor price'; };
export const tons = (s) => Object.values(s.cargo ?? {}).reduce((a, b) => a + b, 0), spare = (s) => Math.max(0, (s.hold ?? HOLD.sloop) - tons(s));
export function trim(s) { s.laden = clamp(tons(s) / (s.hold ?? HOLD.sloop), 0, 1); return s; }
/** Moves as much as there is room for from one hold into others, the dearest first. Returns [moved, left behind]. */
export function shift(from, into) {
  let moved = 0; for (const g of Object.keys(GOODS).sort((a, b) => GOODS[b].price - GOODS[a].price)) for (const s of into) { const n = Math.min(from.cargo?.[g] ?? 0, spare(s)); if (n <= 0) continue; from.cargo[g] -= n; s.cargo ??= {}; s.cargo[g] = (s.cargo[g] ?? 0) + n; moved += n; trim(s); }
  trim(from); return [moved, tons(from)];
}
export const held = (ships) => { const c = {}; for (const s of ships) for (const [g, n] of Object.entries(s.cargo ?? {})) if (n > 0) c[g] = (c[g] ?? 0) + n; return c; };
/** Sells one kind out of all these holds: every ton, or at most so many. What is kept goes to the first ship, as far as she has room. Returns the silver. */
export function sellGoods(M, port, g, ships, most = Infinity) {
  const n = Math.min(most, held(ships)[g] ?? 0), v = offer(M, port, g, n); let left = n; for (const s of [...ships].reverse()) if (s.cargo) { const k = Math.min(left, s.cargo[g] ?? 0); s.cargo[g] = (s.cargo[g] ?? 0) - k; left -= k; trim(s); }
  const [a, ...rest] = ships; for (const s of rest) { const k = Math.min(s.cargo?.[g] ?? 0, Math.floor(spare(a))); if (k > 0) { s.cargo[g] -= k; a.cargo ??= {}; a.cargo[g] = (a.cargo[g] ?? 0) + k; trim(a); trim(s); } }
  const q = M[port].goods[g]; q.glut = Math.min(1 - HOLD.floor, q.glut + n * dropAt(port)); return v; }
// ---- buying: each port sells the two goods it has most of, always for more than it would give you for them
export const BUY = { over: 1.15, rise: TR.rise, most: TR.most, lot: 10 }; // what the merchant adds; how much each ton bought raises the price; where his stock ends; tons in a small lot
/** Silver a ton to buy here. extra: what a cold port adds. */
export const asks = (M, port, g, extra = 0) => GOODS[g].price * WANTS[port][g] * M[port].goods[g].mood * BUY.over * (1 + Math.max(0, extra)) * (1 + (M[port].goods[g].short ?? 0));
export function cost(M, port, g, n, extra = 0) { const s = M[port].goods[g].short ?? 0, one = asks(M, port, g, extra) / (1 + s); let sum = 0; for (let i = 0; i < n; i++) sum += one * (1 + s + (i + 0.5) * BUY.rise); return Math.ceil(sum); }
export const stock = (M, port, g) => (MAKES[port].includes(g) ? Math.max(0, Math.floor((BUY.most - (M[port].goods[g].short ?? 0)) / BUY.rise + 0.001)) : 0);
/** The most tons you can take: what he has, what fits, and what you can pay for. */
export function most(M, port, g, silver, room, extra = 0) { let n = Math.min(stock(M, port, g), Math.floor(room)); while (n > 0 && cost(M, port, g, n, extra) > silver) n--; return n; }
/** Buys n tons into these holds, and writes down what they cost. Returns the silver paid, or 0. */
export function buyGoods(M, port, g, n, ships, purse, extra = 0) {
  if (!(n > 0) || n > most(M, port, g, purse.silver, ships.reduce((a, s) => a + spare(s), 0), extra)) return 0; const v = cost(M, port, g, n, extra); let left = n; for (const s of ships) { const k = Math.min(left, Math.floor(spare(s))); if (k <= 0) continue; s.cargo ??= {}; s.cargo[g] = (s.cargo[g] ?? 0) + k; left -= k; trim(s); }
  M[port].goods[g].short = (M[port].goods[g].short ?? 0) + n * BUY.rise; purse.silver -= v; const q = (purse.stake ??= {})[g] ?? { n: 0, paid: 0 }; purse.stake[g] = { n: q.n + n, paid: q.paid + v }; return v;
}
/** Goods that have gone, to the sea or to somebody else, are no longer owed to you. */
export function tally(purse, ships) { const h = held(ships); for (const [g, q] of Object.entries(purse.stake ?? {})) { const n = h[g] ?? 0; if (n <= 0) delete purse.stake[g]; else if (n < q.n) { q.paid *= n / q.n; q.n = n; } } }
/** n tons of g were sold for v. What you paid for them comes back to you; the rest goes to the plunder. Returns { back, gain, bought, loss }. */
export function bank(purse, g, n, v) {
  const q = purse.stake?.[g]; if (!q || !(n > 0)) { purse.plunder += v; return { back: 0, gain: v, bought: 0, loss: 0 }; } const k = Math.min(q.n, n), paid = Math.round(q.paid * k / q.n), back = Math.min(paid, Math.round(v * k / n)); purse.silver += back; purse.plunder += v - back;
  if (k >= q.n) delete purse.stake[g]; else { q.n -= k; q.paid -= paid; } return { back, gain: v - back, bought: k, loss: paid - back };
}
// ---- what you have seen of prices: { port: { good: [what they pay, what they ask or null, day] } }
export function jot(seen, M, port, day, only = null) { const p = seen[port] ??= {}; for (const g of only ? [only] : Object.keys(GOODS)) p[g] = [Math.round(price(M, port, g) * 10) / 10, !only && MAKES[port].includes(g) ? Math.round(asks(M, port, g) * 10) / 10 : p[g]?.[1] ?? null, Math.round(day * 10) / 10]; return seen; }
export function readSeen(d) { const out = {}; if (d && typeof d === 'object') for (const [p, l] of Object.entries(d)) if (Object.hasOwn(WANTS, p) && l && typeof l === 'object') for (const g of Object.keys(GOODS)) { const q = l[g], fit = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e6; if (Array.isArray(q) && fit(q[0]) && fit(q[2])) (out[p] ??= {})[g] = [Math.min(q[0], 200), fit(q[1]) ? Math.min(q[1], 200) : null, q[2]]; } return out; }
/** The best runs among the prices you know. miles(a, b): how far. A near port beats a far one that pays a little more. */
export function runs(seen, miles, n = 3) { const l = []; for (const [a, p] of Object.entries(seen)) for (const [g, [, ask]] of Object.entries(p)) if (ask !== null) for (const [b, q] of Object.entries(seen)) if (b !== a && q[g] && q[g][0] > ask * 1.1) l.push({ g, from: a, to: b, more: q[g][0] - ask, far: miles(a, b) }); return l.sort((x, y) => y.more / (y.far + 150) - x.more / (x.far + 150)).slice(0, n); }
export const list = (c) => { const l = Object.entries(c).filter(([, n]) => n > 0).map(([g, n]) => `${n} tons of ${GOODS[g].name}`); return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] ?? 'nothing'; };
/** Worth passing on in a tavern: which port pays best for something just now. here: the port you are in. */
export function tip(M, here, rng) { const g = Object.keys(GOODS), k = g[Math.floor(rng() * g.length)], best = Object.keys(WANTS).filter((p) => PLACES.some((q) => q.id === p) || !PLACES.some((q) => q.id === here && q.id !== 'parrot')).sort((a, b) => price(M, b, k) - price(M, a, k))[0]; /* the three small harbours beside Parrot Cay are not on the chart, so nobody far away sends you there */ return { good: k, port: best, pays: Math.round(price(M, best, k)), usual: GOODS[k].price, here: best === here }; }
