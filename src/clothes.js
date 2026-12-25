// What the captain wears: two ladders of clothes, the navy's and the pirates', a step for every rank. Looks only: a fine coat never won a fight. No drawing in here.
import { NATIONS } from './repute.js';
import { LADDER, TOP, title } from './careers.js';
/** Each nation's coat and its facings. */
export const COLOURS = { britain: { coat: 0x24395f, vest: 0xeee4cc, legs: 0xe4d9be }, spain: { coat: 0xa82a24, vest: 0xe9b94a, legs: 0xe9dcc0 }, france: { coat: 0x86a9cc, vest: 0xb8433a, legs: 0xe8e4d8 }, dutch: { coat: 0xd2782c, vest: 0x33466a, legs: 0xd9cfb4 } };
const GOLD = 0xe0b040, LACE = 0xfaf5e6, SELF = { skin: 0xc98d62, hair: 0x2a1a12, tail: true, boots: true, shirt: 0xf0e6d0 };
const START = { ...SELF, vest: 0x7a5a38, legs: 0x8a7a5c, sash: 0x4a3524, hat: 'round' };
const NAVY = [START,
  { hat: 'tricorn', hatTrim: 0x1d1714, trimIs: 'coat', sash: 0x4a3524 },
  { hat: 'tricorn', hatTrim: GOLD, trimIs: 'vest', buttons: true, sash: 0x4a3524 },
  { hat: 'tricorn', hatTrim: GOLD, trim: GOLD, buttons: true, lace: true, scabbard: true, sash: 0x4a3524 },
  { hat: 'tricorn', hatTrim: GOLD, trim: GOLD, buttons: true, lace: true, scabbard: true, knot: true, epaulettes: true, plume: LACE, sash: 0xa8322a },
  { hat: 'tricorn', hatTrim: GOLD, hatBig: true, trim: GOLD, buttons: true, lace: true, scabbard: true, knot: true, epaulettes: true, plume: LACE, long: true, hem: GOLD, medal: true, cape: true, sash: 0xa8322a }];
const BLACK = [START,
  { hat: 'bandana', cloth: 0xb0302a, vest: 0x6b4a2c, legs: 0x4a3a2c, sash: 0xd9a32c },
  { hat: 'tricorn', hatTrim: 0x4a3524, coat: 0x6a4a30, trim: 0x8a6844, legs: 0x3a3029, sash: 0xb0302a, long: true, pistols: true },
  { hat: 'tricorn', hatTrim: 0xb98a3a, coat: 0x2e4038, trim: 0xb98a3a, legs: 0x3a3029, sash: 0xb0302a, long: true, pistols: true, feather: 0xd8402e, scabbard: true },
  { hat: 'tricorn', hatTrim: GOLD, coat: 0x4a2438, trim: GOLD, legs: 0x2c2622, sash: 0xd9a32c, long: true, pistols: true, feather: 0xe9dcc0, fur: 0x8a6844, chain: true, rings: true, scabbard: true, lace: true },
  { hat: 'tricorn', hatTrim: GOLD, hatBig: true, coat: 0x1c181c, trim: 0xb0202a, legs: 0x1f1a1a, sash: 0xb0202a, long: true, hem: 0xb0202a, buttons: true, pistols: true, plume: 0xc22a2c, fur: 0x2e2422, chain: true, rings: true, scabbard: true, knot: true, lace: true, cape: 0x8e1a22 }];
/** The clothes of a rank. k: a nation, or 'black'. */
export function outfit(k, r) {
  if (r < 1 || !(k === 'black' || COLOURS[k])) return START; if (k === 'black') return { ...SELF, ...BLACK[r] };
  const C = COLOURS[k], q = NAVY[r]; return { ...SELF, ...C, trim: q.trimIs ? C[q.trimIs] : q.trim, ...q, ...(q.cape ? { cape: C.coat } : {}) };
}
const WORDS = { navy: ['Shirt, waistcoat and a plain round hat', 'A decent plain coat', 'Brass buttons and a better hat', 'Gold trim and lace cuffs', 'Epaulettes, a plumed hat and a sword knot', 'Full gold lace, a cape and a medal'], black: ['Shirt, waistcoat and a plain round hat', 'A bright sash and a headscarf', 'A long coat, and two pistols on a chest belt', 'A dark coat with braid, and a feather', 'Fur, a gold chain and rings', 'Black and crimson, and a great plumed hat'] };
export const looks = (k, r) => WORDS[k === 'black' ? 'black' : 'navy'][r];
const rankOf = (S, k) => (k === 'black' ? S.career.black.rank : S.career.ranks[k]) ?? 0;
/** What is worn today: what the captain chose, if it is still theirs to wear; if not, the finest they have. */
export function wearing(S) {
  const w = S?.career?.wear; if (!S?.career) return { k: null, r: 0 }; if (w && w.r <= (w.k ? rankOf(S, w.k) : 0)) return { k: w.k, r: w.r };
  let best = { k: null, r: 0 }; for (const k of [...NATIONS, 'black']) if (rankOf(S, k) > best.r) best = { k, r: rankOf(S, k) }; return best;
}
/** Everything in the sea chest, and the next step on each ladder, which is not theirs yet. */
export function chest(S) {
  const l = [{ k: null, r: 0, name: 'As you began', words: looks(null, 0), own: true }];
  for (const k of [...NATIONS, 'black']) for (let r = 1; r <= Math.min(TOP, rankOf(S, k) + 1); r++) l.push({ k, r, name: k === 'black' ? LADDER[r] : title(k, r), words: looks(k, r), own: r <= rankOf(S, k) }); return l;
}
/** What the pirate captains make of a naval coat. */
export const COAT_TALK = { britain: '“That is King George’s blue you have on. Did he throw it at you, or did you take it off a dead man?”', spain: '“Red and gold! I nearly shot you from the window for a Spaniard.”', france: '“Very pretty, that blue. Does your mother know you are out?”', dutch: '“An orange coat. At least we shall not lose you in the dark.”' };
