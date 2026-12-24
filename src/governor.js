// The governor's house: who lives there, what he thinks of you, and how his daughter is courted, in the manner of about 1720. No drawing in here.
// Nassau is nobody's: its governor is a pirate, and the townsmen, the bounties and the pardons of the other houses are not for him. The look and the words are ours. (The real governor was Thomas Barrow, who called himself Governor of Providence in 1716.) All the others are invented. To put somebody else in Nassau, change the one line marked below.
import { placeOf } from './seas.js';
import { clamp } from './sailing.js';
import { NATIONS } from './repute.js';
const NASSAU = { name: 'Edward Kenway', style: 'Governor Kenway', words: 'He was a sailor once. Nobody gave him the title, and nobody has taken it away.' }; // <- the governor of Nassau
const GOV = {
  britain: { style: 'Governor', men: ['Sir Hugh Ansley', 'Colonel Edmund Pryce', 'Sir Walter Denholm', 'Mr Francis Leigh', 'Colonel John Harcott', 'Sir Miles Corbet'], girls: ['Miss Charlotte', 'Miss Harriet', 'Miss Eleanor', 'Miss Arabella', 'Miss Frances', 'Miss Caroline'], aunt: 'Mrs Pomfret, her aunt', call: 'Captain' },
  spain: { style: 'Don', men: ['Don Alonso de Vera', 'Don Gaspar Montalvo', 'Don Iñigo Salcedo', 'Don Martín de Ayala', 'Don Pedro Quiroga', 'Don Rafael Osorio', 'Don Jerónimo Luna', 'Don Lope Arriaga', 'Don Tomás Villalba', 'Don Cristóbal Mena'], girls: ['Doña Isabel', 'Doña Leonor', 'Doña Mariana', 'Doña Inés', 'Doña Catalina', 'Doña Luisa', 'Doña Teresa', 'Doña Beatriz', 'Doña Elvira', 'Doña Jimena'], aunt: 'Doña Úrsula, her dueña', call: 'Capitán' },
  france: { style: 'Monsieur', men: ['the Comte de Brissac-Lanoue', 'the Chevalier de Mornay', 'Monsieur de Valcourt'], girls: ['Mademoiselle Adélaïde', 'Mademoiselle Sophie', 'Mademoiselle Hélène'], aunt: 'Madame Renaud, her aunt', call: 'Capitaine' },
  dutch: { style: 'Mijnheer', men: ['Mijnheer Adriaan van Loon'], girls: ['Juffrouw Margriet'], aunt: 'Mevrouw Kuyper, her aunt', call: 'Kapitein' },
  danish: { style: 'Herr', men: ['Herr Jens Falkenborg'], girls: [null], aunt: null, call: 'Kaptajn' }, // neutral: he posts no rewards and has no quarrel with anybody
};
export const TASTES = {
  sea: { topic: 'Tell her of the sea and far places', yes: 'She puts down her sewing and does not take it up again.', gift: 'chart' }, music: { topic: 'Ask her to play', yes: 'She plays an air from London, and very well. She has been hoping somebody would ask.', gift: 'music' },
  books: { topic: 'Ask what she is reading', yes: 'It is a book of voyages. She has a good many questions about it.', gift: 'book' }, court: { topic: 'Give her the news from Europe', yes: 'She wants all of it: the court, the war, and what they are wearing.', gift: 'lace' },
};
export const GIFTS = { lace: { name: 'Fine lace', cost: 40 }, music: { name: 'A book of airs', cost: 45 }, book: { name: 'A book of voyages', cost: 45 }, chart: { name: 'A painted chart', cost: 60 }, pearls: { name: 'A string of pearls', cost: 220 } };
export const COURT = { every: 5, call: { fame: 12, name: 18 }, hand: { fame: 45, name: 45, favour: 75, silver: 1500 }, table: 30 }; // days between calls; what opens the door; what he asks for her hand; the favour at which she tells you what is said at table
/** Those whom the pirates put in the chair of a town you give them. All invented. */
const CHOSEN = [['old Tom Kettle', 'Governor Kettle'], ['Rufus Gale', 'Governor Gale'], ['Obadiah Crumb', 'Governor Crumb'], ['Barnaby Skerritt', 'Governor Skerritt'], ['Nicholas Thrale', 'Governor Thrale']];
const seed = (id) => { let h = 5; for (const c of id) h = (h * 37 + c.charCodeAt(0)) >>> 0; return h; };
const SEATS = ['havana', 'santiago', 'veracruz', 'cartagena', 'domingo', 'sanjuan', 'augustine', 'portroyal', 'bridgetown', 'charlestown', 'stkitts', 'martinique', 'cap', 'guadeloupe', 'willemstad', 'nassau', 'campeche', 'portobelo', 'laguaira', 'kingston', 'amalie']; // new ones go at the end, so that nobody already seated is moved
const book = new Map(), used = {};
for (const id of SEATS) { if (id === 'nassau') { book.set(id, { id, nation: null, pirate: true, ...NASSAU, call: 'Captain', girl: null }); continue; } const n = placeOf(id).flag, G = GOV[n], i = used[n] = (used[n] ?? -1) + 1, h = seed(id), name = G.men[i % G.men.length]; book.set(id, { id, nation: n, name, style: n === 'britain' ? `Governor ${name.split(' ').at(-1)}` : name[0].toUpperCase() + name.slice(1), call: G.call, girl: G.girls[i % G.girls.length], aunt: G.aunt, taste: Object.keys(TASTES)[(h + i) % 4], rich: (h >> 3) % 3 === 0, dowry: 1200 + (h % 11) * 100, look: i }); }
/** Who sat there before any captain changed it. */
export const seated = (id) => book.get(id) ?? null;
/** The governor of a place today, or null where there is none. A town that has changed hands has a new one, with no daughter; a town of yours has a man you left in charge. */
export function governor(id) {
  const G = book.get(id); if (!G || G.pirate) return G ?? null; const P = placeOf(id); if (P.mine) return { id, nation: null, mine: true, name: 'your lieutenant', style: 'Your lieutenant', call: 'Captain', girl: null, look: G.look }; if (P.flag === 'pirates') { const [name, style] = CHOSEN[seed(id) % CHOSEN.length]; return { id, nation: null, pirate: true, haven: true, name, style, call: 'Captain', girl: null, look: G.look }; } if (P.flag === G.nation || !GOV[P.flag]) return G;
  const Q = GOV[P.flag], name = Q.men[seed(id) % Q.men.length]; return { ...G, nation: P.flag, name, style: P.flag === 'britain' ? `Governor ${name.split(' ').at(-1)}` : name[0].toUpperCase() + name.slice(1), call: Q.call, girl: null, dowry: 0 };
}
export const seats = () => [...book.keys()];
export const newCourt = () => ({ met: false, favour: 0, last: -99, told: -99, asked: false, away: false });
const court = (S, id) => (S.courts[id] ??= newCourt());
/** What stands between you and the door of the house, or null. silver: what you own. */
export function cantCall(S, G, day) {
  const R = S.repute; if (R.price[G.nation] > 0) return `${G.style} does not receive men with a price on their heads. A pardon would mend that.`; if (R.fame < COURT.call.fame) return 'The family does not know you. Make a name for yourself, and they may.'; if (R.name[G.nation] < COURT.call.name) return 'The family has heard of you, but nothing good. Bring in a wanted man, or keep the peace a while.';
  if (S.wed && S.wed !== G.id) return `${G.girl} does not receive a married man, Captain.`; const C = court(S, G.id); if (day - C.last < COURT.every) return `You called only the other day. It would be remarked on. Come again in ${Math.ceil(COURT.every - (day - C.last))} days.`; return null;
}
/** A call at the house: what you talked of, and a gift if you brought one. Returns the change and the words. */
export function visit(S, G, day, topic, gift = null) {
  const C = court(S, G.id), T = TASTES[G.taste], first = !C.met; let up = first ? 8 : 5; const said = []; C.met = true; C.last = day;
  if (topic === G.taste) { up += 13; said.push(T.yes); } else { up += 2; said.push('She answers prettily, and hides a yawn behind her fan.'); }
  if (gift === 'pearls') { if (C.favour < 50) { up -= 16; said.push(`Pearls, on so short an acquaintance? ${G.aunt[0].toUpperCase()}${G.aunt.slice(1)}, hands the box back to you.`); } else { up += 14; said.push('She looks to her aunt, who nods. She puts on the pearls.'); } } else if (gift) { const k = gift === T.gift; up += k ? 11 : 5; said.push(k ? 'She is delighted with the present, and forgets to hide it.' : 'She thanks you very properly for the present.'); }
  up += Math.round(S.repute.fame / 20); C.favour = clamp(C.favour + up, 0, 100); return { up, words: said.join(' ') };
}
export const favourWord = (n) => (n < 15 ? 'She is civil.' : n < 35 ? 'She remembers what you said last time.' : n < 55 ? 'She has asked when your ship would be back.' : n < 75 ? 'The whole town has noticed that she likes you.' : 'She would have you, if her father would.');
/** What the governor still wants of a man who asks for her hand. Empty: he gives it. */
export function wants(S, G, silver) { const H = COURT.hand, need = H.silver * (G.rich ? 1.7 : 1), C = court(S, G.id), l = []; if (S.repute.price[G.nation] > 0) l.push('There is a price on your head. I wonder that you ask.'); if (C.favour < H.favour) l.push('My daughter has not spoken of you to me as a woman speaks of the man she means to marry.'); if (S.repute.fame < H.fame) l.push('A son of mine should have a name. Yours is not yet known where it matters.'); if (S.repute.name[G.nation] < H.name) l.push('Your reputation here is not what it should be. Serve us, and I shall hear of it.'); if (silver < need) l.push(G.rich ? `There is a planter who has asked for her, with three estates. Show me ${need.toLocaleString('en')} in silver, and I shall forget him.` : `And how would you keep her? I should want to see ${need.toLocaleString('en')} in silver.`); return l; }
export function marry(S, G) { S.wed = G.id; S.repute.price[G.nation] = 0; S.repute.name[G.nation] = Math.max(80, S.repute.name[G.nation]); S.repute.fame = Math.min(100, S.repute.fame + 6); return G.dowry; }
export const calls = (S, id) => court(S, id), NATION_OK = NATIONS;
