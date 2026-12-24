// Wanted pirates: who they are, what they sail, and where they are on any day. What a landlord says of them comes from here, so it is always true. No drawing in here.
// real: the pirate lived, and so did the ship's name; the years are run together so that you can meet them all. The others are invented. Rewards are the game's own.
import { placeOf } from './seas.js';
import { at } from './chart.js';
import { made } from './repute.js';
export const ROUND = { port: 9, off: 2, sea: 3 }, TURN = ROUND.port + ROUND.off + ROUND.sea, START = 60; // days in harbour, lying off it, and on passage to the next
export const FAMED = [
  { id: 'vane', real: true, name: 'Charles Vane', ship: 'Ranger', type: 'jamaica', crew: 84, lag: 0, stops: ['nassau', 'harbour', 'turk', 'parrot'], wants: { britain: 420, spain: 300 }, dress: { coat: 0x2a2c34, trim: 0x8a8f98, legs: 0x3a3029, sash: 0x7a1f1a, hair: 0x3a2418, beard: true },
    words: 'He would not bow to King George if the King asked him nicely.', hello: 'Vane. You have heard of me, or you would not be standing there. Say what you want.', nay: 'I do not sail with captains nobody has heard of. Go and make a noise first.' },
  { id: 'rackham', real: true, name: 'Jack Rackham', ship: 'William', type: 'sloop', crew: 60, lag: 2, stops: ['nassau', 'negril', 'bluefields', 'harbour'], wants: { britain: 300, spain: 220 }, dress: { coat: 0xd8c9a0, trim: 0xc23b3b, shirt: 0xf0e6d0, legs: 0xc7b48a, sash: 0xc23b3b, hair: 0x2a1a12, tail: true },
    words: 'Calico Jack, for the coat. More dash than sense, they say.', hello: 'Sit, sit! Jack Rackham. Any friend of rum is a friend of mine.', nay: 'I like you, but my lads would laugh. Come back when they know your name.' },
  { id: 'bonnet', real: true, name: 'Stede Bonnet', ship: 'Revenge', type: 'sloop', crew: 70, lag: 7, stops: ['harbour', 'nassau', 'belize', 'turk'], wants: { britain: 340, france: 180 }, dress: { coat: 0x4a5a7a, trim: 0xd9b45a, shirt: 0xf6f0e0, legs: 0xe6dcc2, sash: 0x4a5a7a, hair: 0xd8d2c4, tail: true, stout: 1.15 },
    words: 'A gentleman of Barbados. He pays his men wages, and reads.', hello: 'Major Bonnet, sir, of Barbados. You find me at my book. Pray be seated.', nay: 'I mean no offence, but I should want a captain of more standing.' },
  { id: 'thatch', real: true, name: 'Edward Thatch', call: 'Blackbeard', ship: 'Queen Anne’s Revenge', type: 'heavy', crew: 190, lag: 9, stops: ['parrot', 'nassau', 'belize', 'miskito'], wants: { britain: 700, spain: 400, france: 500 }, dress: { coat: 0x1d1a1c, trim: 0x6a2a22, shirt: 0x3a3438, legs: 0x26211f, sash: 0x8a2a20, hair: 0x120e0c, beard: true, stout: 1.3 },
    words: 'Blackbeard himself. Forty guns, and he looks like the Devil on purpose.', hello: 'Well? Most men look away by now. I like that. Drink, and say your piece.', nay: 'Ha! You? Bring me a name men are afraid of, and ask again.' },
  { id: 'hornigold', real: true, name: 'Benjamin Hornigold', ship: 'Benjamin', type: 'privateer', crew: 80, lag: 11, stops: ['nassau', 'parrot', 'vache', 'harbour'], wants: { spain: 380, france: 260 }, dress: { coat: 0x6a4a2e, trim: 0xc9a24a, shirt: 0xe9dcc0, legs: 0x4a4038, sash: 0x2f4f5a, hair: 0x8a8378, tail: true, stout: 1.1 },
    words: 'He taught Blackbeard the trade. He still will not take an English ship.', hello: 'Hornigold. Half the captains in this room learned their work from me. What is yours?', nay: 'You are green yet. Sail a while, and come and see me again.' },
  { id: 'england', real: true, name: 'Edward England', ship: 'Pearl', type: 'brigantine', crew: 72, lag: 5, stops: ['turk', 'vache', 'nassau', 'negril'], wants: { britain: 320, france: 240 }, dress: { coat: 0x3f5a48, trim: 0xb9a06a, shirt: 0xf0e6d0, legs: 0x5a5046, sash: 0xb98a3a, hair: 0x5a3820, tail: true },
    words: 'An Irishman, too kind for the trade. His men grumble about it.', hello: 'Ned England. No need for a long face, friend. Nobody is hurt at my table.', nay: 'I would, but the crew has a vote, and they do not know you yet.' },
  { id: 'marl', name: 'Ezekiel Marl', ship: 'Gallows Bird', type: 'jamaica', crew: 66, lag: 4, stops: ['bluefields', 'vache', 'negril', 'miskito'], wants: { britain: 180, dutch: 160 }, dress: { coat: 0x4a4a4e, legs: 0x3a3029, sash: 0x9a7a2a, hair: 0x17100c, beard: true }, words: 'He was a preacher once, and he still talks like one.', hello: 'Sinners, all of us. Sit down among your own kind.', nay: 'You are not yet wicked enough for my company.' },
  { id: 'crespo', name: 'Diego Crespo', ship: 'La Culebra', type: 'sloop', crew: 58, lag: 8, stops: ['miskito', 'belize', 'bluefields', 'vache'], wants: { spain: 190, britain: 120 }, dress: { coat: 0x7a2a22, trim: 0xd9b45a, legs: 0x26211f, sash: 0xd9b45a, hair: 0x120e0c, tail: true, skin: 0xa8734a }, words: 'He broke out of the gaol at Havana. The Spanish want him back.', hello: 'Crespo. If you are from Havana, I am somebody else.', nay: 'I work alone, until I hear better things of you.' },
  { id: 'barbeau', name: 'Luc Barbeau', ship: 'La Mouette', type: 'schooner', crew: 52, lag: 12, stops: ['vache', 'turk', 'parrot', 'negril'], wants: { france: 170, spain: 150 }, dress: { coat: 0x2c5a6a, trim: 0xe6dcc2, legs: 0xcdbb92, sash: 0xa8322a, hair: 0x9a4a20, tail: true }, words: 'The fastest schooner in the Passage, and the worst singer.', hello: 'Barbeau! You will drink with me. You will not ask me to pay.', nay: 'Later, later. When you are famous we shall be old friends.' },
  { id: 'pell', name: 'Isaac Pell', ship: 'Widow’s Son', type: 'tradesloop', crew: 40, lag: 1, stops: ['belize', 'negril', 'nassau', 'bluefields'], wants: { britain: 90, spain: 80 }, dress: { shirt: 0xb9ab8a, legs: 0x4a5560, sash: 0x5f4630, hair: 0x6a5a4a, hat: 'bandana', cloth: 0x5a2430, beard: true }, words: 'A small sloop and a small thief. A fair start for a hunter.', hello: 'Pell. I owe you nothing, do I? Good. Sit.', nay: 'Me? With you? I would sooner have half of nothing.' },
];
for (const f of FAMED) f.dress = { shirt: 0xd8c49a, skin: 0xc98d62, hat: 'tricorn', boots: true, ...f.dress };
export const famed = (id) => FAMED.find((f) => f.id === id) ?? null;
export const callHim = (f) => (f.call ? `${f.name}, called ${f.call}` : f.name), surname = (f) => f.call ?? f.name.split(' ').at(-1);
const mod = (a, n) => ((a % n) + n) % n;
/** The harbours he goes round. Every other captain puts a town you have given to the pirates in place of the last of his. */
const rounds = (f) => { const l = made(), i = FAMED.indexOf(f); return l.length && i % 2 === 0 ? [...f.stops.slice(0, -1), l[(i / 2) % l.length]] : f.stops; };
/** state: in 'port', lying 'off' it, or at 'sea' on the way to the next. left: days until that changes. */
export function where(f, day) {
  const t = day - START + f.lag, k = Math.floor(t / TURN), p = mod(t, TURN), stops = rounds(f), place = stops[mod(k, stops.length)], next = stops[mod(k + 1, stops.length)];
  if (p < ROUND.port) return { state: 'port', place, next, left: ROUND.port - p }; if (p < ROUND.port + ROUND.off) return { state: 'off', place, next, left: ROUND.port + ROUND.off - p }; return { state: 'sea', place, next, left: TURN - p, done: (p - ROUND.port - ROUND.off) / ROUND.sea };
}
export const free = (gone) => FAMED.filter((f) => !gone.includes(f.id));
/** Those in a harbour today, who may be found in its tavern. */
export const inHarbour = (place, day, gone) => free(gone).filter((f) => { const w = where(f, day); return w.state === 'port' && w.place === place; });
export const offPlace = (place, day, gone) => free(gone).filter((f) => { const w = where(f, day); return w.state === 'off' && w.place === place; });
/** One on passage within reach of a point on the chart, or null. */
export function nearHere(x, y, day, gone, reach = 130) {
  let best = null, d = reach; for (const f of free(gone)) { const w = where(f, day); if (w.state !== 'sea') continue; const a = placeOf(w.place), b = placeOf(w.next), [ax, ay] = at(a.lat, a.lon), [bx, by] = at(b.lat, b.lon), e = Math.hypot(ax + (bx - ax) * w.done - x, ay + (by - ay) * w.done - y); if (e < d) { d = e; best = f; } } return best;
}
const days = (n) => { n = Math.ceil(n); return n < 2 ? 'a day' : `${n} days`; };
/** Where he is, in a landlord's words. here: the port you are standing in. */
export function word(f, day, nameOf, here) {
  const w = where(f, day), who = surname(f); if (w.state === 'port') return w.place === here ? `${who} is in this very harbour, and will be for ${days(w.left)} yet.` : `${who} lies in harbour at ${nameOf(w.place)}, for ${days(w.left)} yet. After that he makes for ${nameOf(w.next)}.`;
  if (w.state === 'off') return w.place === here ? `${who} has put to sea, but he is still hanging about off this port. ${days(w.left)[0].toUpperCase()}${days(w.left).slice(1)}, no more.` : `${who} is cruising just off ${nameOf(w.place)}. In ${days(w.left)} he makes for ${nameOf(w.next)}.`;
  return `${who} is on passage from ${nameOf(w.place)}. He should drop anchor at ${w.next === here ? 'this very port' : nameOf(w.next)} in ${days(w.left)}.`;
}
/** Who posts a reward for him, best first. */
export const posters = (f) => Object.entries(f.wants).sort((a, b) => b[1] - a[1]);
/** What a nation pays: the whole of it alive, half of it for proof that he is dead. */
export const reward = (f, nation, alive) => Math.round((f.wants[nation] ?? 0) * (alive ? 1 : 0.5));
