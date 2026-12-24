// Big 2, by the house rules of the Drowned Parrot. No drawing in here.
// A card is a number from 0 to 51: rank * 4 + suit. Ranks run 3 to 10, J, Q, K, A, 2. Suits run diamonds, clubs, hearts, spades. So 51, the 2 of spades, beats all.
export const RANKS = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'], SUITS = ['diamonds', 'clubs', 'hearts', 'spades'];
export const rankOf = (c) => c >> 2, suitOf = (c) => c & 3;
export const KIND = ['single', 'pair', 'three', 'straight', 'flush', 'full house', 'four of a kind', 'straight flush'];
/** What a set of cards is, or null if it is nothing. kind and key together say how high it is. */
export function read(cards) {
  const c = [...cards].sort((a, b) => a - b), n = c.length, r = c.map(rankOf), top = c[n - 1], same = n > 0 && r.every((q) => q === r[0]);
  if (n === 1) return { n, kind: 0, key: top }; if (n === 2) return same ? { n, kind: 1, key: top } : null; if (n === 3) return same ? { n, kind: 2, key: r[0] } : null; if (n !== 5) return null;
  const run = r.every((q, i) => !i || q === r[i - 1] + 1), flush = c.every((q) => suitOf(q) === suitOf(c[0])); // the 2 is the highest rank, so a run may end with it and never start with it
  if (run && flush) return { n, kind: 7, key: top }; if (r[0] === r[3] || r[1] === r[4]) return { n, kind: 6, key: r[2] };
  if ((r[0] === r[2] && r[3] === r[4]) || (r[0] === r[1] && r[2] === r[4])) return { n, kind: 5, key: r[2] };
  if (flush) return { n, kind: 4, key: suitOf(top) * 13 + rankOf(top) }; // by suit first, and by highest card only within a suit
  return run ? { n, kind: 3, key: top } : null;
}
export const beats = (a, b) => a.n === b.n && (a.kind > b.kind || (a.kind === b.kind && a.key > b.key));
export function deal(rng) {
  const d = [...Array(52).keys()]; for (let i = 51; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const hands = [0, 1, 2, 3].map((i) => d.slice(i * 13, i * 13 + 13).sort((a, b) => a - b)); return { hands, turn: hands.findIndex((h) => h.includes(0)), last: null, passes: 0, first: true, seen: new Set(), over: null };
}
/** null when these cards may be played now, otherwise why not. */
export function cannot(g, who, cards) {
  if (g.over !== null) return 'The hand is over.'; if (g.turn !== who) return 'Wait for your turn.'; if (!cards.length) return 'Choose your cards.'; const p = read(cards); if (!p) return 'That is not a set you can play.';
  if (g.first && !cards.includes(0)) return 'The first play must have the 3 of diamonds in it.'; if (!g.last) return null;
  if (p.n !== g.last.n) return `You must play ${['', 'one card', 'a pair', 'three of a kind', '', 'five cards'][g.last.n]}.`; return beats(p, g.last) ? null : 'That does not beat it.';
}
export function play(g, who, cards) {
  if (cannot(g, who, cards)) return false; g.hands[who] = g.hands[who].filter((c) => !cards.includes(c)); cards.forEach((c) => g.seen.add(c)); g.last = { ...read(cards), cards: [...cards].sort((a, b) => a - b), by: who }; g.passes = 0; g.first = false;
  if (!g.hands[who].length) g.over = who; else g.turn = (who + 1) % 4; return true;
}
/** Passing is not final: you may play again if the turn comes back to you. Three passes in a row clear the table. */
export function pass(g, who) { if (g.over !== null || g.turn !== who || !g.last) return false; g.turn = (who + 1) % 4; if (++g.passes >= 3) { g.passes = 0; g.last = null; } return true; }
/** What each player wins or loses in sailors: one for each card left, up to the stake, all to the winner. */
export function settle(g, stake) { const lost = g.hands.map((h) => Math.min(stake, h.length)), sum = lost.reduce((a, b) => a + b, 0); return lost.map((n, i) => (i === g.over ? sum : -n)); }

// ---- how a captain plays: he keeps the sets that empty his hand in the fewest turns, and his best cards for winning the lead back
const FIVES = (() => { const l = []; for (let m = 0; m < 8192; m++) { let n = 0; for (let q = m; q; q &= q - 1) n++; if (n === 5) l.push(m); } return l; })();
const pick = (hand, m) => hand.filter((_, i) => m >> i & 1);
// The numbers come from the captains playing tens of thousands of hands against each other. calm, ruin, split and save make them patient: while everybody has more than four cards they would sooner pass than break a pair, or spend an ace or a 2 on a small card.
export const WAYS = { grip: 0.88, end: 0.41, near: 0.45, wait: 0.12, spend: 0.12, lead: 0.75, many: 0.033, low: 0.96, warn: 1, block: 1, calm: 4, ruin: 0.25, split: 0.8, save: 1, h1: 0.62, h2: 0.7 };
function plan(g, who, W) {
  const hand = g.hands[who], N = hand.length, all = (1 << N) - 1, own = new Set(hand), out = [...Array(52).keys()].filter((c) => !g.seen.has(c) && !own.has(c)), left = Array(13).fill(0); out.forEach((c) => left[rankOf(c)]++);
  const hold = (p) => { if (p.kind === 0) return W.h1 ** out.filter((c) => c > p.key).length; if (p.kind === 1) { let k = 0; for (let r = rankOf(p.key) + 1; r < 13; r++) if (left[r] > 1) k++; if (left[rankOf(p.key)] > 1 && (p.key & 3) < 3) k++; return W.h2 ** k; } if (p.kind === 2) return 0.9 ** left.filter((n, r) => r > p.key && n > 2).length; return [0.3 + p.key / 260, 0.5 + p.key / 260, 0.72 + p.key / 60, 0.96, 0.99][p.kind - 3]; }; // chance that nobody answers it
  const sets = []; const add = (m) => { const p = read(pick(hand, m)); if (p) { const h = Math.min(1, hold(p)); sets.push({ m, p, hold: h, cost: 1 - W.grip * h }); } };
  for (let i = 0; i < N; i++) { add(1 << i); for (let j = i + 1; j < N; j++) if (rankOf(hand[i]) === rankOf(hand[j])) { add(1 << i | 1 << j); for (let k = j + 1; k < N; k++) if (rankOf(hand[k]) === rankOf(hand[i])) add(1 << i | 1 << j | 1 << k); } }
  for (const m of FIVES) if (m <= all) add(m); const memo = new Map([[0, 0]]), by = Array.from({ length: N }, (_, i) => sets.filter((s) => s.m >> i & 1 && !(s.m & ((1 << i) - 1))));
  const cost = (m) => { let v = memo.get(m); if (v !== undefined) return v; v = 99; let i = 0; while (!(m >> i & 1)) i++; for (const s of by[i]) if ((s.m & m) === s.m) v = Math.min(v, s.cost + cost(m ^ s.m)); memo.set(m, v); return v; }; // the lowest card left must go in some set
  return { hand, all, sets, cost };
}
/** The cards to play, or null to pass. slip: how careless he is, 0 is his best. */
export function choose(g, who, slip = 0, rng = Math.random, W = WAYS) {
  const { hand, all, sets, cost } = plan(g, who, W), few = Math.min(...g.hands.map((h, i) => (i === who ? 13 : h.length))), next = g.hands[(who + 1) % 4].length, can = sets.filter((s) => !cannot(g, who, pick(hand, s.m))), done = can.find((s) => s.m === all); if (done) return pick(hand, all);
  let best = null, low = g.last ? cost(all) + (few <= 2 ? W.end : few <= 5 ? W.near : W.wait) : 1e9;
  if (g.last?.n === 1 && next === 1) low += W.block; // the next man has one card left: stop him if you can
  const calm = g.last && few > W.calm && hand.length > W.calm; // nobody is near winning yet: there is time to be patient
  for (const s of can) {
    const breaks = calm && s.p.n < 3 && pick(hand, s.m).some((c) => hand.filter((q) => rankOf(q) === rankOf(c)).length > s.p.n); if (calm && cost(all ^ s.m) - cost(all) > W.ruin) continue; // he will not ruin a good hand only to beat you
    let v = cost(all ^ s.m) + (breaks ? W.split : 0) + (calm && s.p.n < 3 && rankOf(s.p.key) > 10 ? W.save * (rankOf(g.last.key) < 9 ? 1 : 0.4) : 0) + (g.last ? W.spend : W.lead) * (1 - s.hold) - s.p.n * W.many; if (!g.last) v += W.low * (s.p.kind < 3 ? s.p.key / (s.p.kind === 2 ? 60 : 240) : 0);
    if (few <= 2 && s.p.n <= few) v += (1 - s.hold) * (next <= 2 ? 1.1 : 0.7) * W.warn; if (slip) v += (rng() - 0.5) * slip; if (v < low) { low = v; best = s; }
  } return best && pick(hand, best.m);
}
