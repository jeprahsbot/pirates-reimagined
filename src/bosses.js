// The mayors and planters of the small towns: a job, some gossip, and a small bribe. They cannot give a pardon. No drawing in here. All the names are invented.
import { TWEAKS } from './tweaks.js';
import { PLACES } from './places.js';
import { NATIONS } from './repute.js';
import { seated } from './governor.js';
import { milesTo } from './saga.js';
import { placeOf } from './seas.js';
import { GOODS, MAKES } from './trade.js';
const seed = (t) => { let h = 17; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 0x5bd1e995) >>> 0; return ((h ^ (h >>> 14)) >>> 0) % 10007 / 10007; }, pick = (l, k) => l[Math.floor(seed(k) * l.length)];
const NAMES = {
  britain: ['Mr Josias Pell', 'Mr Abel Trant', 'Mistress Honor Quill', 'Mr Gideon Lusk', 'Mr Tobias Fenn', 'Mistress Prudence Orme', 'Mr Silas Weir', 'Mr Edmund Hathe', 'Mr Walter Crook', 'Mr Jonas Beale', 'Mistress Ann Tolley', 'Mr Hosea Blunt', 'Mistress Grace Minter', 'Mr Reuben Cole'],
  spain: ['Don Baltasar Quiroga', 'Doña Inés Valdivia', 'Don Lope de Arce', 'Don Severo Montes', 'Don Gaspar Ibarra', 'Doña Luisa Carrillo', 'Don Hernán Bravo', 'Don Tadeo Rincón', 'Don Isidro Palma', 'Doña Marta Figueroa', 'Don Cosme Aguilar', 'Don Fermín Osorio'],
  france: ['Monsieur Barnabé Lacroix', 'Madame Odile Fournier', 'Monsieur Anselme Poirier', 'Monsieur Gaston Vidal', 'Madame Sidonie Marchand', 'Monsieur Urbain Tissot'], dutch: ['Mijnheer Floris Kramer', 'Mevrouw Griet Bos'], none: ['Old Zeb Morrow', 'Captain Dan Shute', 'Nan Pickering'],
};
/** The one who counts in a small town, or null where there is a governor, or nobody at all. */
export function bossOf(id) {
  const p = placeOf(id); if (!p || p.big || p.mine || seated(id) || p.id === 'parrot' || p.flag === 'miskito') return null; const nation = NATIONS.includes(p.flag) ? p.flag : null, l = NAMES[nation] ?? NAMES.none, all = PLACES.filter((q) => !q.big && !seated(q.id) && (NATIONS.includes(q.flag) ? q.flag : null) === nation && q.id !== 'parrot'), name = l[all.indexOf(p) % l.length], planter = nation && nation !== 'dutch' && seed(`${id}!`) < 0.45, trade = !nation ? 'who speaks for the place' : planter ? 'planter' : 'mayor';
  return { id, nation, name, trade, who: `${name}, ${trade}`, woman: /^(Mistress|Doña|Madame|Mevrouw|Nan)/.test(name), look: Math.floor(seed(id) * 50) };
}
const KIND = ['letter', 'goods', 'pirate'], five = (n) => Math.round(n / 5) * 5;
/** The job that is going there just now. It changes every so many days. */
export function jobAt(id, day) {
  const b = bossOf(id); if (!b) return null; const B = TWEAKS.bosses, turn = Math.floor(day / B.fresh + seed(id)), k = `${id}${turn}`, kind = KIND[Math.floor(seed(`${k}k`) * 3)], job = { id: k, from: id, kind };
  if (kind === 'letter') { const l = PLACES.filter((p) => p.id !== id && !p.mine && milesTo(id, p.id) >= 50 && milesTo(id, p.id) <= 420), to = l.length ? pick(l, `${k}t`).id : null; if (!to) return null; const m = milesTo(id, to); return { ...job, to, days: Math.ceil(m / 45) + 8, pay: five(B.letter[0] + m * B.letter[1]) }; }
  if (kind === 'goods') { const l = Object.keys(GOODS).filter((g) => !MAKES[id]?.includes(g)), good = pick(l, `${k}g`), n = 6 + Math.floor(seed(`${k}n`) * 11); return { ...job, good, n, days: 45, pay: five(GOODS[good].price * n * B.goods + 10) }; }
  return { ...job, days: 40, ship: pick(['Mad Dolphin', 'Grey Rat', 'Merry Widow', 'Lost Shilling', 'Bad Penny', 'Sea Crab'], `${k}s`), captain: pick(['Ned Skerry', 'Tom Gall', 'Long Pete Asher', 'Kit Marrow', 'Black Will Dunn'], `${k}c`), pay: five(B.pirate[0] + (B.pirate[1] - B.pirate[0]) * seed(`${k}p`)) };
}
/** What he will do about the price on your head: { cost, off }, or null when it is too small to bother. */
export function sweetener(price) { const b = TWEAKS.bosses.bribe; if (price < 30) return null; const off = Math.round(Math.min(b.most, price * b.off)); return { off, cost: Math.max(b.least, five(price * b.price * Math.min(1, off / (price * b.off)))) }; }
export const newDesk = () => ({ bribe: -99, talk: -99, done: '' });
export function readDesks(d, num) { const out = {}; if (d && typeof d === 'object') for (const [k, q] of Object.entries(d).slice(0, 60)) if (placeOf(k) && q && typeof q === 'object') out[k] = { bribe: num(q.bribe, -99, 1e6, -99), talk: num(q.talk, -99, 1e6, -99), done: typeof q.done === 'string' ? q.done.slice(0, 40) : '' }; return out; }
/** A job you have taken on: { ...job, until, ready }. */
export function readJob(d, num, clean) {
  if (!d || typeof d !== 'object' || !placeOf(d.from) || !KIND.includes(d.kind)) return null; const j = { id: clean(d.id, 40), from: d.from, kind: d.kind, days: num(d.days, 1, 200, 30), pay: Math.round(num(d.pay, 0, 5000, 0)), until: num(d.until, 0, 1e6, 0), ready: d.ready === true };
  if (d.kind === 'letter') { if (!placeOf(d.to)) return null; j.to = d.to; } if (d.kind === 'goods') { if (!Object.hasOwn(GOODS, d.good)) return null; j.good = d.good; j.n = Math.round(num(d.n, 1, 60, 6)); } if (d.kind === 'pirate') { j.ship = clean(d.ship, 40) || 'Bad Penny'; j.captain = clean(d.captain, 40) || 'Ned Skerry'; } return j;
}
export const pirateAbout = (job, id, day) => job?.kind === 'pirate' && !job.ready && job.from === id && day <= job.until;
export const SMALLTALK = ['Nothing happens here, Captain. That is why I stay.', 'The church roof leaks, the well is low, and everybody thinks it is my doing.', 'They send me letters from the capital. I use them to light my pipe.', 'We had a wedding last week. That is the news until Christmas.', 'If anybody asks, this is a poor place with nothing worth taking. It is also true.'];
