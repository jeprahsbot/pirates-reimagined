// What a shipyard can do for silver. Work done on a ship stays with that ship: sell her or lose her, and it goes too. No drawing in here.
import { fullOf, typeOf } from './types.js';
export const WORKS = {
  guns: { name: 'Better guns', price: 400, words: 'They load a fifth faster, shoot straighter, and carry further.', done: 'New guns, Captain, and sweet ones!' },
  copper: { name: 'Copper bottom', price: 600, words: 'Weed grows at a quarter of the pace, and the smooth metal makes her a little faster.', done: 'Coppered from keel to waterline!' },
  sails: { name: 'Storm canvas', price: 350, words: 'She carries each sail in about 5 knots more wind.', done: 'Canvas like leather. Let it blow!' },
  ram: { name: 'Iron-bound bow', price: 300, words: 'You keep your bowsprit when you ram, and hit harder.', done: 'There is iron in her bow now!' },
  hammocks: { name: 'More hammocks', price: 1500, big: true, words: 'Room below for a quarter more hands than she was built for. They will all want their share.', done: 'Hammocks from beam to beam. Now go and fill them!' },
};
export const YARD = { load: 1.2, wide: 0.75, weed: 0.25, strain: 0.84, hit: 1.35, off: 0.75, back: 0.4, more: 0.25 }; // what each work does; the price where they know the trade; what it adds when you sell her; the share of hands she gains with hammocks
export const KNOWS = { parrot: 'ram', merrow: 'sails', telmo: 'guns', hoorn: 'copper' };
/** How the crew is shown everywhere: hands aboard, out of the most she can carry. */
export const muster = (s) => { const n = Math.max(0, Math.round(s?.crew ?? 0)); return `${n}/${berths(s)}`; };
/** The most hands she can carry. */
export const berths = (s) => Math.floor(fullOf(s ?? {}) * (1 + (s?.fit?.hammocks ? YARD.more : 0)));
const priceFor = (id, s) => WORKS[id].price * (WORKS[id].big ? typeOf(s).hands / 100 : 1); // a bigger ship has more deck to fill
export const costOf = (id, port, s = null) => Math.round(priceFor(id, s) * (KNOWS[port] === id ? YARD.off : 1));
/** null when the yard can start, or why it cannot. */
export function cantFit(s, id, port, silver) { if (s.fit?.[id]) return 'She has this already.'; const c = costOf(id, port, s); return silver < c ? `${c} silver. You are ${c - silver} short.` : null; }
export function fit(s, id, port, purse) { const no = cantFit(s, id, port, purse.silver); if (no) return no; purse.silver -= costOf(id, port, s); s.fit = { ...s.fit, [id]: true }; return null; }
export const fitWorth = (s) => Object.keys(s.fit ?? {}).reduce((a, k) => a + Math.round(priceFor(k, s) * YARD.back), 0);
