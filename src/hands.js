// Finding hands in the tavern: by talk, by force, or some of each. No drawing in here, and nothing is left to a die once the men are at the table.
import { night } from './hours.js';
import { TWEAKS } from './tweaks.js';
import { clamp } from './sailing.js';
import { berths } from './yard.js';
export const HANDS = {
  turns: 3,       // things you may say before they make up their minds
  start: 42, main: 30, second: 18, dull: -6, hate: -26, lie: -30, rum: 8,
  fresh: 180,     // seconds before new faces come in
  fear: { won: 40, lost: 20, fade: 1 / 12 }, // how the town takes to press gangs, and how fast it forgets each second
  sulk: 10,       // morale lost by bringing men aboard by force
  settled: 75,    // morale at which pressed men give up thoughts of running
};
export const PITCH = {
  pay: 'Equal shares, by the articles', sound: 'My ship is tight and dry', vote: 'You vote for your captain', glory: 'We take prizes. Ask anyone', rum: 'Rum every day, and music',
};
const HATE = { pay: 'glory', sound: 'rum', vote: 'rum', glory: 'sound', rum: 'vote' };
const OPEN = { // what a man says first tells you what he wants most
  pay: ['Two years on a Bristol merchantman, and I was put ashore with nine shillings and a cough. So talk, Captain. But I can count.', 'The owners took theirs, the captain took his, and we got the biscuit. What makes you different?'],
  sound: ['My last ship opened up like a basket off Cape Florida. I swam. My brother did not.', 'I have pumped my way across this ocean twice, Captain. I would like to sail across it once.'],
  vote: ['See my back? A dozen lashes for a look he did not care for. I will not call another man master.', 'I ran from the navy at Port Royal. One man’s temper, and four hundred of us to feel it.'],
  glory: ['We are turtle fishers, Captain. Turtles! My grandchildren will fall asleep when I tell them of it.', 'Nothing ever happens here. I watched a crab for an hour this morning. The crab left first.'],
  rum: ['Sit, sit! You are blocking the fiddler. Is yours a merry ship? The last one had prayers.', 'Six weeks on small beer and a captain who hated singing. Never again, I said. Never.'],
};
const HINT = { // and what he says next lets slip the other thing
  pay: 'And there is my mother in Cork to think of. She will not eat promises.', sound: 'Another looks past you, down the beach. “That one yours? How does she lie so low?”', vote: 'And who says what goes aboard? You? Only you?', glory: 'The youngest leans in. “Is it true, what they say about boarding?”', rum: 'Someone turns an empty mug upside down, and looks at it sadly.',
};
const LIKE = {
  pay: 'Written down? And every man signs? That is more than any owner ever gave me.', sound: 'Aye, she looks well kept. A captain who minds his seams will mind his men.', vote: 'And if you turn tyrant, we put you out? By God, I would like to see the navy try it.', glory: 'So it was you! They were talking of that in Nassau!', rum: 'Now that is a ship’s company! Did you hear the man, lads?',
};
const DULL = { pay: 'Money is money. That was not what I asked.', sound: 'I dare say she floats.', vote: 'Votes. Hm. And that helps me how?', glory: 'Good for you, Captain.', rum: 'I have a drink here already.' };
const LOATHE = { pay: 'You think I can be bought by the yard?', sound: 'Tight and dry? Do I look like somebody’s grandmother?', vote: 'Articles, meetings, show of hands. You sound like a parson.', glory: 'Boasting. It is always the others who do the dying.', rum: 'Rum is how the last one kept us quiet. No.' };
const LIE = { pay: 'Equal shares? We heard how you shared out the last lot, Captain.', sound: 'Tight and dry? I can see her from here, Captain, and I am not blind.', glory: 'Prizes? What prizes? Nobody here has heard of you.' };
const NAMES = [['Black Tom Ferris', 'topmen'], ['Long Peter Quill', 'deckhands'], ['Moses Carter', 'gunners'], ['Ned Rudd', 'fishermen'], ['Diego Fuentes', 'divers'], ['Old Kofi', 'boatmen'], ['Welsh Harry', 'colliers'], ['Jan Bakker', 'sailmakers']];
const some = (l, rng) => l[Math.floor(rng() * l.length)];
function table(rng, not) {
  let who = some(NAMES, rng); while (who[0] === not) who = some(NAMES, rng); const kinds = Object.keys(PITCH), main = some(kinds, rng), second = some(kinds.filter((k) => k !== main && k !== HATE[main]), rng);
  return { name: who[0], trade: who[1], n: 10 + Math.floor(rng() * 7), main, second, hate: HATE[main], open: some(OPEN[main], rng), said: [], will: HANDS.start, rum: false, state: 'new' };
}
export function newTavern(rng) { const a = table(rng), b = table(rng, a.name); return { tables: [a, b], fear: 0, pressed: 0, games: 0, away: 0, round: false, seated: false, friends: 0 }; }
/** Time at sea: the town forgets, and new faces come in. */
export function atSea(T, dt) { T.away += dt; T.fear = Math.max(0, T.fear - HANDS.fear.fade * dt); }
/** On tying up. Returns how many pressed men slipped away. */
export function inPort(T, ship, rng, anew = false) {
  if (anew || T.away > HANDS.fresh) { const n = newTavern(rng); Object.assign(T, { tables: n.tables, games: 0, seated: false }); } T.away = 0; T.round = false; if (anew) { T.pressed = 0; return 0; } if (!T.pressed) return 0;
  if (ship.morale >= HANDS.settled) { T.pressed = 0; return 0; } const n = Math.min(Math.ceil(T.pressed / 3), Math.max(0, Math.floor(ship.crew - 12))); T.pressed -= n; ship.crew -= n; return n;
}
export const room = (ship) => Math.max(0, Math.floor(berths(ship) - ship.crew + 0.001));
/** Room in all the ships you command that are near: `line`, your own first. */
export const roomAll = (line) => line.reduce((a, s) => a + room(s), 0);
/** n new hands go aboard: your own ship is filled first, then the others, the emptiest before the rest. Returns [[ship, how many]]. */
export function sendAboard(line, n) { const out = []; for (const s of [line[0], ...line.slice(1).sort((a, b) => a.crew / berths(a) - b.crew / berths(b))]) { const k = Math.min(n, room(s)); if (k > 0) { s.crew += k; n -= k; out.push([s, k]); } } return out; }
/** The leader's first words. A town in fear of the press starts colder; a happy crew speaks well of you. */
export function greet(T, i, ship, mercy = 0) { const t = T.tables[i]; if (t.state === 'new') { t.state = 'talk'; if (night.dark > 0.5) t.n += TWEAKS.hours.tavern; /* the taverns fill up after dark */ t.will = clamp(HANDS.start - T.fear * 0.4 + mercy * 5 + (ship.morale - 60) * 0.2, 5, 60); } return T.fear > 30 ? `You are the one with the press gang. ${t.open}` : t.open; }
export const wise = (ship, prizes, share = null) => ({ pay: share !== 'mean', sound: ship.hull >= 80 && !ship.tired && ship.weed < 60, glory: prizes > 0 });
/** Say one thing to them. facts: what is true of your ship; they can see for themselves. */
export function pitch(t, kind, facts) {
  if (t.state !== 'talk' || t.said.includes(kind) || t.said.length >= HANDS.turns) return null; t.said.push(kind); const liked = kind === t.main || kind === t.second, first = t.said.length === 1; let d, words;
  if (facts[kind] === false) { d = HANDS.lie; words = LIE[kind]; } else if (liked) { d = kind === t.main ? HANDS.main : HANDS.second; words = LIKE[kind]; } else if (kind === t.hate) { d = HANDS.hate; words = LOATHE[kind]; } else { d = HANDS.dull; words = DULL[kind]; }
  t.will = clamp(t.will + d, 0, 100); if (first && kind !== t.second) words += ` ${HINT[t.second]}`; return { words, d, done: t.said.length >= HANDS.turns };
}
export function buyRound(T, t) { if (T.round || t.rum || t.state !== 'talk') return false; T.round = t.rum = true; t.will = clamp(t.will + HANDS.rum, 0, 100); return true; }
export const willing = (t) => Math.round(t.n * (t.will >= 80 ? 1 : t.will >= 62 ? 0.7 : t.will >= 45 ? 0.35 : 0));
/** Those who will come of their own accord. */
export function sign(t, ship, line = [ship]) { const n = Math.min(willing(t), roomAll(line)); t.n -= n; sendAboard(line, n); t.state = 'signed'; return n; }
/** How hard their leader fights. Talk and rum first make it easier: that is the mixed way. */
export const temper = (t) => ({ skill: t.rum ? 0 : 1, nerve: clamp(100 - t.will * 0.4 - (t.rum ? 15 : 0), 45, 100) });
export function pressed(T, t, ship, won, line = [ship]) {
  t.state = 'gone'; T.fear = Math.min(100, T.fear + (won ? HANDS.fear.won : HANDS.fear.lost)); if (!won) { ship.morale = Math.max(0, ship.morale - 6); return 0; }
  const n = Math.min(Math.round(t.n * 0.8), roomAll(line)); t.n -= n; sendAboard(line, n); T.pressed += n; ship.morale = Math.max(0, ship.morale - HANDS.sulk); return n;
}
