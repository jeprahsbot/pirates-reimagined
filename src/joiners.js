// Where hands come from: the crew of a ship you have taken, and the people a port has to spare. No drawing in here, and the dice stay hidden.
import { clamp } from './sailing.js';
import { room } from './hands.js';
export const JOIN = {
  least: 6,                                         // fewer left aboard than this, and nobody troubles to line them up
  part: { trader: 0.22, black: 0.3, navy: 0.06, other: 0.2 }, // how many of each sort would come to an ordinary captain
  most: { trader: 0.5, black: 0.6, navy: 0.15, other: 0.45 },
  skilled: 0.18, own: 0.4, settle: 80,              // chance of somebody who knows a trade; that he comes gladly; and the morale at which a forced one stays
  sour: [4, 9], price: 20, fade: 0.6,               // morale lost by forcing few or many; silver on your head; and how fast hard words are forgotten each day
  table: { big: [20, 35], small: [8, 15] }, pool: { big: 130, small: 42 }, refill: 25, // sailors at a tavern table; how many a port has to spare; days until it has as many again
  friends: 10, each: 5, rate: { big: 8, small: 3 }, // friends who follow a table that signed; silver a head for the mate to find more, and how many he finds in a day
};
/** What sort of crew she has. */
export const sortOf = (s, navy = false) => (navy || s.hunter ? 'navy' : s.mind?.trader ? 'trader' : s.livery === 'black' || s.nation === 'black' || s.famed ? 'black' : 'other');
/** The part of her people who would come of their own accord. company: what she set out with. */
export function wouldJoin(s, sort, { morale = 60, mercy = 0, harsh = 0 }) {
  const left = clamp(s.crew / Math.max(1, s.company || s.crew), 0, 1), k = JOIN.part[sort] * (1 + (morale - 60) / 70 + mercy * 0.15 + (left > 0.7 ? 0.35 : left < 0.35 ? -0.25 : 0)) * (1 - harsh / 160); return clamp(k, 0, JOIN.most[sort]);
}
/** Line them up. Returns how many there are, how many would come, and perhaps somebody who knows a trade. */
export function lineUp(s, sort, mood, hired, rng) {
  const all = Math.floor(s.crew), will = Math.min(all, Math.round(all * wouldJoin(s, sort, mood) * (0.8 + rng() * 0.4))), lack = ['gunner', 'surgeon', 'carpenter'].filter((k) => hired[k] === undefined), who = all >= 12 && lack.length && rng() < JOIN.skilled ? { k: lack[Math.floor(rng() * lack.length)], glad: rng() < JOIN.own } : null;
  return { all, will, who };
}
/** What it does to your own people to force n aboard. Returns the morale lost. */
export const souring = (n, crew) => Math.round(JOIN.sour[0] + (JOIN.sour[1] - JOIN.sour[0]) * clamp(n / Math.max(10, crew * 0.5), 0, 1));
/** Berths for them: in every ship you command that is near, and in the prize herself if you are able to keep her. */
export const berthsFor = (line, prize = 0) => line.reduce((a, s) => a + room(s), 0) + prize;
// ---- a port and its people
const size = (big) => (big ? 'big' : 'small');
/** How many a captain like you draws, against an ordinary one. */
export const pull = ({ fame = 0, morale = 60, share = null, harsh = 0 }) => clamp(1 + fame / 100 * 0.3 + clamp((morale - 60) / 40, -0.5, 1) * 0.12 + (share === 'generous' ? 0.1 : share === 'mean' ? -0.1 : 0) - harsh / 100 * 0.4, 0.5, 1.5);
/** How a nation's feeling for you (regard in repute.js, -100 to 100; null where no nation rules) fills the taverns of its ports. In a big port two tables hold about 15 where they dislike you, 30 where you are nobody, and 50 to 60 where they love you. */
export function welcome(v, big) { if (v === null) return 1; const [lo, mid, hi] = big ? [0.27, 0.55, 1] : [0.5, 1, 1.5]; return v < 0 ? mid + (lo - mid) * Math.min(1, -v / 25) : mid + (hi - mid) * Math.min(1, v / 45); }
export const drawn = (p, v, big) => Math.min(big ? 1.1 : 1.65, p * welcome(v, big));
export const welcomeWord = (v) => (v === null ? '' : v < 0 ? 'They have no love for you here, Captain, and most men look the other way.' : v < 20 ? 'Nobody here knows you yet. Do these people a good turn, and you will see this room fuller.' : v < 45 ? 'You are spoken of kindly here, and it brings men in.' : 'They love you in this town. Men have walked in from the country to sail with you.');
/** How much of its people a port has left, 0.2 to 1. picked: { id: { n, day } }, those you have had from it. */
export function stillThere(picked, id, big, day) { const p = picked[id]; if (!p) return 1; const cap = JOIN.pool[size(big)], n = Math.max(0, p.n - cap * Math.max(0, day - p.day) / JOIN.refill); return clamp(1 - n / cap, 0.2, 1); }
export function had(picked, id, big, day, n) { if (!(n > 0)) return; const cap = JOIN.pool[size(big)], p = picked[id], old = p ? Math.max(0, p.n - cap * Math.max(0, day - p.day) / JOIN.refill) : 0; picked[id] = { n: Math.min(cap, old + n), day }; }
/** Fill the tavern tables once, when new faces have come in. */
export function seat(T, big, k) { if (T.seated) return; T.seated = true; const [a, b] = JOIN.table[size(big)]; for (const t of T.tables) t.n = Math.max(5, Math.round((a + (t.n - 10) / 6 * (b - a)) * k)); }
/** Friends of a table that came gladly. */
export const friendsOf = (n, k) => Math.min(JOIN.friends, Math.round(n * 0.35 * k));
/** What the mate could do in so many days: hands found, and their price. */
export function search(days, big, k, left, berths, silver) { const n = Math.max(0, Math.min(Math.round(JOIN.rate[size(big)] * days * k * left * (1 - days * 0.025)), berths, Math.floor(silver / JOIN.each))); return { n, cost: n * JOIN.each }; }
export function readJoin(d, num, isPort) { const o = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), out = { harsh: num(d.harsh, 0, 100, 0), bound: ['gunner', 'surgeon', 'carpenter'].filter((k) => Array.isArray(d.bound) && d.bound.includes(k)), picked: {} }; for (const [k, p] of Object.entries(o(d.picked)).slice(0, 60)) if (isPort(k)) out.picked[k] = { n: num(o(p).n, 0, 200, 0), day: num(o(p).day, 0, 1e6, 0) }; return out; }
