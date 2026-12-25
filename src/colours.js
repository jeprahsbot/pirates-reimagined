// Flags: what each ship flies, what she really is, and what a flag of yours does to other captains. No page code in here.
export const FLAGS = {
  britain: { name: 'British', color: 0xb3261e, words: 'a red British ensign' }, spain: { name: 'Spanish', color: 0xe8b838, words: 'the ragged red cross of Spain' }, france: { name: 'French', color: 0xf2ecdc, words: 'the white flag of France' },
  dutch: { name: 'Dutch', color: 0xe07b28, words: 'Dutch colours' }, island: { name: 'Island', color: 0x2f6f8f, words: 'a plain blue island flag' }, black: { name: 'Black flag', color: 0x17151a, words: 'the black flag' },
  // the famous pirates' own. own: nobody else may fly one. basis: what is really known of it
  vane: { own: true, name: 'Vane’s flag', color: 0x17151a, words: 'a plain black flag with nothing on it: Charles Vane', basis: 'Witnesses spoke of a plain black flag.' }, rackham: { own: true, name: 'Rackham’s flag', color: 0x17151a, words: 'a skull over two crossed swords: Calico Jack Rackham', basis: 'Famous, but only given to him long afterwards.' },
  bonnet: { own: true, name: 'Bonnet’s flag', color: 0x17151a, words: 'a death’s head over a long bone, with a heart and a dagger: Stede Bonnet', basis: 'His trial speaks only of a death’s head. The rest is a later picture.' }, thatch: { own: true, name: 'Blackbeard’s flag', color: 0x17151a, words: 'black, with a great death’s head and a blood-red border: Blackbeard', basis: 'In 1718 people saw black flags with death’s heads, and red ones. The horned skeleton is a modern mistake.' },
  heart: { own: true, name: 'Your flag', color: 0x17151a, words: 'an arm of bones, and a heart, on black', basis: 'This one is yours.' },
  hornigold: { own: true, name: 'Hornigold’s flag', color: 0x17151a, words: 'an hourglass on black: Benjamin Hornigold', basis: 'Nobody wrote his down. This one is ours.' }, england: { own: true, name: 'England’s flag', color: 0x17151a, words: 'a skull over crossed bones, on black, with white edges: Edward England', basis: 'Often drawn for him, on no good evidence.' },
};
/** The flags a captain may choose from. */
export const OWN = Object.keys(FLAGS).filter((k) => !FLAGS[k].own);
export const isBlack = (id) => id === 'black' || !!FLAGS[id]?.own;
const NATION = { merrow: 'britain', telmo: 'spain', france: 'france', hoorn: 'dutch', parrot: 'island', pirate: 'black', packet: 'britain', ours: 'black' };
export const nationOf = (s) => s.nation ?? NATION[s.livery] ?? 'island';
/** The flag you can see. A false one stays up until she is found out or fights. */
export const shown = (s) => (s.falseFlag && !s.bared ? s.falseFlag : s.ownFlag ?? nationOf(s));
export const hidden = (s) => !!s.falseFlag && !s.bared;
/** A pirate often sails under somebody else's flag. */
export function disguise(s, rng) { if (rng() < 0.55) { const l = ['britain', 'spain', 'france', 'dutch']; s.falseFlag = l[Math.floor(rng() * l.length)]; s.bared = false; } return s; }
export const FLY = { kin: 120, black: 340, strike: 0.12, known: 70 }; // metres at which a frightened ship of the flag you fly knows you; at which any trader runs from the black flag; how much likelier she is to strike to it; how loud the talk must be before no flag fools anyone
/** How near you may come before a trader runs. see: how near without any flag to go by; frightened: is she on her guard at all; light: how much of the usual distance a flag is seen at, by night. 0: she does not mind you. */
export function dread(flag, s, level, frightened, see, light = 1) { if (flag === 'black') return Math.max(FLY.black * light, frightened ? see : 0); if (!frightened) return 0; return flag && flag === nationOf(s) && level < FLY.known ? Math.min(see, FLY.kin) : see; }
/** Draws a flag into a small canvas. */
export function paintFlag(x, w, h, id) {
  const r = (c, a, b, p, q) => { x.fillStyle = c; x.fillRect(a * w, b * h, p * w, q * h); };
  if (id === 'britain') { r('#b3261e', 0, 0, 1, 1); r('#f2ecdc', 0, 0, 0.42, 0.5); r('#b3261e', 0.17, 0, 0.08, 0.5); r('#b3261e', 0, 0.2, 0.42, 0.1); }
  else if (id === 'spain') { r('#f2ecdc', 0, 0, 1, 1); x.strokeStyle = '#b3261e'; x.lineWidth = h * 0.13; x.beginPath(); x.moveTo(w * 0.1, h * 0.06); x.lineTo(w * 0.9, h * 0.94); x.moveTo(w * 0.9, h * 0.06); x.lineTo(w * 0.1, h * 0.94); x.stroke(); }
  else if (id === 'france') { r('#f7f3e6', 0, 0, 1, 1); r('#c9b26a', 0.42, 0.34, 0.16, 0.32); }
  else if (id === 'dutch') { r('#d9642b', 0, 0, 1, 0.34); r('#f2ecdc', 0, 0.33, 1, 0.34); r('#2c4a7c', 0, 0.66, 1, 0.34); }
  else if (id === 'danish') { r('#b3261e', 0, 0, 1, 1); r('#f2ecdc', 0.32, 0, 0.12, 1); r('#f2ecdc', 0, 0.41, 1, 0.18); }
  else if (id === 'island') { r('#2f6f8f', 0, 0, 1, 1); r('#ecdfbd', 0, 0.42, 1, 0.16); }
  else if (FLAGS[id]?.own) pirates(x, w, h, id, r);
  else { r('#17151a', 0, 0, 1, 1); x.fillStyle = '#ecdfbd'; x.beginPath(); x.arc(w * 0.5, h * 0.38, h * 0.2, 0, 7); x.fill(); r('#ecdfbd', 0.44, 0.5, 0.12, 0.14); x.fillStyle = '#17151a'; x.beginPath(); x.arc(w * 0.45, h * 0.38, h * 0.055, 0, 7); x.arc(w * 0.55, h * 0.38, h * 0.055, 0, 7); x.fill(); x.strokeStyle = '#ecdfbd'; x.lineWidth = h * 0.07; x.beginPath(); x.moveTo(w * 0.28, h * 0.7); x.lineTo(w * 0.72, h * 0.92); x.moveTo(w * 0.72, h * 0.7); x.lineTo(w * 0.28, h * 0.92); x.stroke(); }
}
function pirates(x, w, h, id, r) {
  const K = '#17151a', W = '#ecdfbd', line = (a, b, c, d, t, col = W) => { x.strokeStyle = col; x.lineWidth = h * t; x.lineCap = 'round'; x.beginPath(); x.moveTo(a * w, b * h); x.lineTo(c * w, d * h); x.stroke(); }, dot = (a, b, q, col = W) => { x.fillStyle = col; x.beginPath(); x.arc(a * w, b * h, q * h, 0, 7); x.fill(); };
  const skull = (a, b, q) => { dot(a, b, q); r(W, a - q * 0.34, b + q * 0.5, q * 0.68, q * 0.72); dot(a - q * 0.25, b + 0.01, q * 0.28, K); dot(a + q * 0.25, b + 0.01, q * 0.28, K); }; r(K, 0, 0, 1, 1); if (id === 'vane') return;
  if (id === 'rackham') { line(0.2, 0.92, 0.72, 0.58, 0.07); line(0.8, 0.92, 0.28, 0.58, 0.07); line(0.24, 0.76, 0.34, 0.96, 0.05); line(0.76, 0.76, 0.66, 0.96, 0.05); skull(0.5, 0.3, 0.21); }
  if (id === 'bonnet') { skull(0.5, 0.28, 0.19); line(0.22, 0.72, 0.78, 0.72, 0.08); for (const a of [0.2, 0.8]) { dot(a, 0.67, 0.06); dot(a, 0.77, 0.06); } dot(0.17, 0.33, 0.08); dot(0.25, 0.33, 0.08); x.beginPath(); x.moveTo(w * 0.115, h * 0.37); x.lineTo(w * 0.305, h * 0.37); x.lineTo(w * 0.21, h * 0.56); x.fill(); line(0.8, 0.2, 0.8, 0.54, 0.06); line(0.74, 0.3, 0.86, 0.3, 0.045); }
  if (id === 'thatch') { r('#a8281f', 0, 0, 1, 0.12); r('#a8281f', 0, 0.88, 1, 0.12); r('#a8281f', 0, 0, 0.08, 1); r('#a8281f', 0.92, 0, 0.08, 1); skull(0.5, 0.42, 0.26); }
  if (id === 'hornigold') { x.fillStyle = W; x.beginPath(); x.moveTo(w * 0.36, h * 0.2); x.lineTo(w * 0.64, h * 0.2); x.lineTo(w * 0.37, h * 0.8); x.lineTo(w * 0.63, h * 0.8); x.closePath(); x.fill(); line(0.33, 0.17, 0.67, 0.17, 0.08); line(0.33, 0.83, 0.67, 0.83, 0.08); }
  if (id === 'heart') { line(0.18, 0.8, 0.44, 0.5, 0.09); line(0.44, 0.5, 0.6, 0.28, 0.09); dot(0.44, 0.5, 0.075); dot(0.17, 0.82, 0.08); for (const [a, b] of [[0.55, 0.14], [0.62, 0.12], [0.68, 0.19]]) line(0.6, 0.28, a, b, 0.045); const H = '#b8322a'; dot(0.7, 0.56, 0.11, H); dot(0.82, 0.56, 0.11, H); x.beginPath(); x.moveTo(w * 0.64, h * 0.62); x.lineTo(w * 0.88, h * 0.62); x.lineTo(w * 0.76, h * 0.86); x.fill(); }
  if (id === 'england') { r(W, 0, 0, 1, 0.07); r(W, 0, 0.93, 1, 0.07); line(0.26, 0.62, 0.74, 0.86, 0.08); line(0.74, 0.62, 0.26, 0.86, 0.08); skull(0.5, 0.34, 0.2); }
}
/** Whose flag is over a place on the chart: the name paintFlag knows it by. */
export const ensignOf = (P) => (P.mine ? 'mine' : { pirates: 'black', none: 'island', miskito: 'island', haven: 'black' }[P.flag] ?? P.flag);
