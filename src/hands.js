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
  usual: [0.4, 0.3, 0.2, 0.75], // the usual terms, with no talk: this part of a table comes, more of them for your fame, and for an old shipmate; and never more than this
  settled: 75,    // morale at which pressed men give up thoughts of running
};
export const PITCH = {
  pay: 'Equal shares, by the articles', sound: 'My ship is tight and dry', vote: 'You vote for your captain', glory: 'We take prizes. Ask anyone', rum: 'Rum every day, and music',
};
const HATE = { pay: 'glory', sound: 'rum', vote: 'rum', glory: 'sound', rum: 'vote' };
const OPEN = { // what a man says first tells you what he wants most
  pay: ['Two years on a Bristol merchantman, and I was put ashore with nine shillings and a cough. So talk, Captain. But I can count.', 'The owners took theirs, the captain took his, and we got the biscuit. What makes you different?', 'I have a book here, Captain. In it is every penny I was ever promised. It is a thick book.', 'My brother went out rich and came home poor. He says it was the arithmetic. How is yours?', 'We were paid in tobacco the last time. None of us smokes.'],
  sound: ['My last ship opened up like a basket off Cape Florida. I swam. My brother did not.', 'I have pumped my way across this ocean twice, Captain. I would like to sail across it once.', 'They told us it was only the paint coming off. It was the plank behind the paint.', 'I look at a ship’s waterline before I look at her captain. No offence meant.', 'I can sleep through a gale and I can sleep through gunfire. I cannot sleep through trickling.'],
  vote: ['See my back? A dozen lashes for a look he did not care for. I will not call another man master.', 'I ran from the navy at Port Royal. One man’s temper, and four hundred of us to feel it.', 'The last captain asked what we thought. Then he had the man who answered put in irons.', 'I have been told to jump all my life. I should like to be asked, once, how high.', 'We had a captain who said he was second only to God. By Barbados he had stopped saying second.'],
  glory: ['We are turtle fishers, Captain. Turtles! My grandchildren will fall asleep when I tell them of it.', 'Nothing ever happens here. I watched a crab for an hour this morning. The crab left first.', 'My father was at the taking of Portobelo. He mentions it at breakfast. Every breakfast.', 'I am thirty years old, and the bravest thing I have done is eat here.', 'I want one good story, Captain. Only one. I will tell it for the rest of my life.'],
  rum: ['Sit, sit! You are blocking the fiddler. Is yours a merry ship? The last one had prayers.', 'Six weeks on small beer and a captain who hated singing. Never again, I said. Never.', 'We had a concertina aboard, until the mate sat on it. He was not sorry. That is why we left.', 'A dry ship is a sad ship, Captain. I have been sad all the way from Madeira.', 'Do you dance, Captain? No? Do you mind if others do?'],
};
const HINT = { // and what he says next lets slip the other thing
  pay: ['And there is my mother in Cork to think of. She will not eat promises.', 'The man beside him is counting on his fingers, and frowning.', 'And I owe a little here and there. Mostly here.'], sound: ['Another looks past you, down the beach. “That one yours? How does she lie so low?”', 'And tell me, Captain: do your people sleep dry?', 'The oldest of them asks when she was last out of the water.'], vote: ['And who says what goes aboard? You? Only you?', 'One of them asks, very politely, whether you own a whip.', 'And if we do not like it? Who do we tell?'], glory: ['The youngest leans in. “Is it true, what they say about boarding?”', 'Somebody asks to see your sword. Then he asks to hold it.', 'And do people run, when they see you coming? Do they really?'], rum: ['Someone turns an empty mug upside down, and looks at it sadly.', 'One of them has begun to hum. Another kicks him under the table.', 'And of an evening, Captain? What do you do of an evening?'],
};
const LIKE = {
  pay: ['Written down? And every man signs? That is more than any owner ever gave me.', 'Equal? And you would show us the sums? Show us the sums, Captain, and I am half aboard.'], sound: ['Aye, she looks well kept. A captain who minds his seams will mind his men.', 'I went and knocked on her this morning, when nobody was looking. She sounds as you say.'], vote: ['And if you turn tyrant, we put you out? By God, I would like to see the navy try it.', 'A vote each? Even Harry? Well. If Harry gets one, I want one.'], glory: ['So it was you! They were talking of that in Nassau!', 'Say that again, and slower. I want to remember it right.'], rum: ['Now that is a ship’s company! Did you hear the man, lads?', 'Every day? Sundays as well? Captain, you are a Christian.'],
};
const DULL = { pay: ['Money is money. That was not what I asked.', 'So they all say. What else?'], sound: ['I dare say she floats.', 'They mostly are, until they are not.'], vote: ['Votes. Hm. And that helps me how?', 'I should only vote for myself.'], glory: ['Good for you, Captain.', 'And were they big ones? No matter.'], rum: ['I have a drink here already.', 'It is kind of you. My stomach is not what it was.'] };
const LOATHE = { pay: ['You think I can be bought by the yard?', 'Shares, shares. You talk like my landlord.'], sound: ['Tight and dry? Do I look like somebody’s grandmother?', 'I did not come to sea for the carpentry.'], vote: ['Articles, meetings, show of hands. You sound like a parson.', 'I had enough of committees ashore.'], glory: ['Boasting. It is always the others who do the dying.', 'I have buried three men who talked like that. They talked well, too.'], rum: ['Rum is how the last one kept us quiet. No.', 'And who is at the wheel, while they are all singing?'] };
const LIE = { pay: ['Equal shares? We heard how you shared out the last lot, Captain.'], sound: ['Tight and dry? I can see her from here, Captain, and I am not blind.'], glory: ['Prizes? What prizes? Nobody here has heard of you.'] };
const NAMES = [['Black Tom Ferris', 'topmen'], ['Long Peter Quill', 'deckhands'], ['Moses Carter', 'gunners'], ['Ned Rudd', 'fishermen'], ['Diego Fuentes', 'divers'], ['Old Kofi', 'boatmen'], ['Welsh Harry', 'colliers'], ['Jan Bakker', 'sailmakers'], ['Padraig Dunne', 'coopers'], ['Lucky Sam Pell', 'turtle men'], ['Mateo the Basque', 'whalers'], ['Quashie Reid', 'pilots’ men'], ['Tobias Finch', 'riggers'], ['One-Ear Willem', 'logwood cutters'], ['Yves Le Goff', 'cod fishers'], ['Barnaby Trim', 'caulkers']];
const some = (l, rng) => l[Math.floor(rng() * l.length)];
/** old: a man who has met you before, from faces.js. */
function table(rng, not, old = null) {
  if (old) return { name: old.name, trade: old.trade, n: 10 + Math.floor(rng() * 7), main: old.main, second: old.second, hate: HATE[old.main], open: some(OPEN[old.main], rng), old: old.how, said: [], will: HANDS.start, rum: false, state: 'new' };
  let who = some(NAMES, rng); while (who[0] === not) who = some(NAMES, rng); const kinds = Object.keys(PITCH), main = some(kinds, rng), second = some(kinds.filter((k) => k !== main && k !== HATE[main]), rng);
  return { name: who[0], trade: who[1], n: 10 + Math.floor(rng() * 7), main, second, hate: HATE[main], open: some(OPEN[main], rng), said: [], will: HANDS.start, rum: false, state: 'new' };
}
/** back(names): an old face for the first table, or null. */
export function newTavern(rng, back = null) { const a = table(rng, null, back?.() ?? null), b = table(rng, a.name); return { tables: [a, b], fear: 0, pressed: 0, games: 0, away: 0, round: false, seated: false, friends: 0 }; }
/** Time at sea: the town forgets, and new faces come in. */
export function atSea(T, dt) { T.away += dt; T.fear = Math.max(0, T.fear - HANDS.fear.fade * dt); }
/** On tying up. Returns how many pressed men slipped away. */
export function inPort(T, ship, rng, anew = false, back = null) {
  if (anew || T.away > HANDS.fresh) { const n = newTavern(rng, back); Object.assign(T, { tables: n.tables, games: 0, seated: false }); } T.away = 0; T.round = false; if (anew) { T.pressed = 0; return 0; } if (!T.pressed) return 0;
  if (ship.morale >= HANDS.settled) { T.pressed = 0; return 0; } const n = Math.min(Math.ceil(T.pressed / 3), Math.max(0, Math.floor(ship.crew - 12))); T.pressed -= n; ship.crew -= n; return n;
}
export const room = (ship) => Math.max(0, Math.floor(berths(ship) - ship.crew + 0.001));
/** Room in all the ships you command that are near: `line`, your own first. */
export const roomAll = (line) => line.reduce((a, s) => a + room(s), 0);
/** n new hands go aboard: your own ship is filled first, then the others, the emptiest before the rest. Returns [[ship, how many]]. */
export function sendAboard(line, n) { const out = []; for (const s of [line[0], ...line.slice(1).sort((a, b) => a.crew / berths(a) - b.crew / berths(b))]) { const k = Math.min(n, room(s)); if (k > 0) { s.crew += k; n -= k; out.push([s, k]); } } return out; }
/** The leader's first words. A town in fear of the press starts colder; a happy crew speaks well of you. hail: { words, will } from a man who knows you, or knows of you. */
export function greet(T, i, ship, mercy = 0, hail = null) { const t = T.tables[i]; if (t.state === 'new') { t.state = 'talk'; if (night.dark > 0.5) t.n += TWEAKS.hours.tavern; /* the taverns fill up after dark */ t.will = clamp(HANDS.start - T.fear * 0.4 + mercy * 5 + (ship.morale - 60) * 0.2 + (hail?.will ?? 0), 5, 66); t.hail = hail?.words ?? ''; } return T.fear > 30 ? `You are the one with the press gang. ${t.open}` : `${t.hail ? `${t.hail} ` : ''}${t.open}`; }
export const wise = (ship, prizes, share = null) => ({ pay: share !== 'mean', sound: ship.hull >= 80 && !ship.tired && ship.weed < 60, glory: prizes > 0 });
/** Say one thing to them. facts: what is true of your ship; they can see for themselves. */
export function pitch(t, kind, facts) {
  if (t.state !== 'talk' || t.said.includes(kind) || t.said.length >= HANDS.turns) return null; t.said.push(kind); const say = (l) => l[(t.n + t.said.length) % l.length], liked = kind === t.main || kind === t.second, first = t.said.length === 1; let d, words;
  if (facts[kind] === false) { d = HANDS.lie; words = say(LIE[kind]); } else if (liked) { d = kind === t.main ? HANDS.main : HANDS.second; words = say(LIKE[kind]); } else if (kind === t.hate) { d = HANDS.hate; words = say(LOATHE[kind]); } else { d = HANDS.dull; words = say(DULL[kind]); }
  t.will = clamp(t.will + d, 0, 100); if (first && kind !== t.second) words += ` ${say(HINT[t.second])}`; return { words, d, done: t.said.length >= HANDS.turns };
}
export function buyRound(T, t) { if (T.round || t.rum || t.state !== 'talk') return false; T.round = t.rum = true; t.will = clamp(t.will + HANDS.rum, 0, 100); return true; }
export const willing = (t) => Math.round(t.n * (t.will >= 80 ? 1 : t.will >= 62 ? 0.7 : t.will >= 45 ? 0.35 : 0));
/** Those who would come on the usual terms, with no more said. Good talk brings more. */
export const usual = (T, t, fame = 0) => { const [a, b, c, most] = HANDS.usual; return t.old === 'pressed' ? 0 : Math.round(t.n * clamp(a + b * fame / 100 + (t.old === 'served' ? c : 0) - T.fear / 150, 0, most)); };
export function signUsual(T, t, ship, line = [ship], fame = 0) { const n = Math.min(usual(T, t, fame), roomAll(line)); t.n -= n; sendAboard(line, n); t.state = 'signed'; return n; }
/** Those who will come of their own accord. */
export function sign(t, ship, line = [ship]) { const n = Math.min(willing(t), roomAll(line)); t.n -= n; sendAboard(line, n); t.state = 'signed'; return n; }
/** How hard their leader fights. Talk and rum first make it easier: that is the mixed way. */
export const temper = (t) => ({ skill: t.rum ? 0 : 1, nerve: clamp(100 - t.will * 0.4 - (t.rum ? 15 : 0), 45, 100) });
export function pressed(T, t, ship, won, line = [ship]) {
  t.state = 'gone'; T.fear = Math.min(100, T.fear + (won ? HANDS.fear.won : HANDS.fear.lost)); if (!won) { ship.morale = Math.max(0, ship.morale - 6); return 0; }
  const n = Math.min(Math.round(t.n * 0.8), roomAll(line)); t.n -= n; sendAboard(line, n); T.pressed += n; ship.morale = Math.max(0, ship.morale - HANDS.sulk); return n;
}
