// Where you stand: rank with each nation, rank among the pirates, the havens you have made, and what your own crew think of you. The rules are in careers.js and towns.js, the numbers in tweaks.js.
// G is main.js's window, as in affairs.js. A is affairs.js's own: { S, tell, by, money, people, redress, famedHere, notices, tale }.
import { TWEAKS } from './tweaks.js';
import { feat } from './faces.js';
import { DESIGNS, FOES, LADDER, TITLES, TOP, calm, esteem, havensOf, leaning, letterAgainst, licensed, murmur, nextBlack, nextWith, orderOf, orderText, promote, raise, serve, support, title, towards } from './careers.js';
import { FOLK, HAVENS, NATIONS } from './repute.js';
import { cutOf, giveHaven, cantGive } from './towns.js';
import { governor } from './governor.js';
import { ownFlag } from './flagpole.js';
import { portName, placeOf } from './seas.js';
import { milesTo, CLOSE, leadText, tipOff } from './saga.js';
import { lateBy } from './money.js';
import { newFoe } from './foe.js';
import { KINDS } from './traffic.js';
import { TYPES } from './types.js';
import { paintFlag } from './colours.js';
import { dated } from './chart.js';
const cap = (t) => t[0].toUpperCase() + t.slice(1), T = TWEAKS.careers, ANY = 12; // days before he has other work for you
/** Which painted flag each of your designs is. */
const SEWN = { bones: 'black', glass: 'hornigold', swords: 'rackham', heart: 'heart', plain: 'vane' };
const KIND = { heavy: 'heavy', frigate: 'frigate', jamaica: 'jamaica', privateer: 'privateer', brigantine: 'brig', schooner: 'packet', tradesloop: 'merchant' }, some = (l, r) => l[Math.floor(r() * l.length)];
const el = (n, t, c) => { const e = document.createElement(n); if (t !== undefined) e.textContent = t; if (c) e.className = c; return e; };
export function makeStanding(G, A) {
  const S = () => A.S(), C = () => S().career, B = () => C().black, R = () => S().repute, day = () => G.day, rng = () => G.env.rng(), M = TWEAKS.mutiny; let polls = false, hold = 0;
  const list = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
  /** What the captains think of something you did. */
  function felt(what) { const was = B().rank; if (esteem(S(), what)) A.tell(`The captains think less of you, and they show it. You are ${LADDER[B().rank] === LADDER[0] ? 'nobody to them now' : `no more than ${LADDER[B().rank]} now`}.`, 'bad', 7); return was; }
  // ---- a governor, and rank with his nation
  /** What there is to say to him about your place in their service. */
  function menu(n, id, back) {
    const c = C(), a = [], o = c.order, r = c.ranks[n], q = nextWith(S(), n, day()); if (R().price[n] >= 1) return a;
    if (q && !q.lacks.length) a.push(['You sent for me, sir', () => { const w = promote(S(), n, day()); c.told[n] = Math.max(c.told[n], q.rank); if (q.rank === TOP) c.pension[n] = day(); G.sound('bell'); G.save(); back(`${q.rank === TOP ? 'Kneel, Captain. ' : ''}In the name of ${FOLK[n][2]}, you are ${q.rank === 1 ? 'a friend of this port' : `${q.rank === 3 || q.rank === 2 || q.rank === TOP ? 'our' : 'our'} ${title(n, q.rank)}`} from today. ${w}`); }]);
    if (r === TOP && c.pension[n] !== null && day() - c.pension[n] >= 90) a.push([`Your pension: ${A.money(T.pension)} silver`, () => { c.pension[n] = day(); G.purse.silver += T.pension; G.sound('coin'); G.save(); back('With the thanks of a grateful crown. Sign here, and here.'); }]);
    if (o?.n === n && o.done >= o.need) a.push([`Your orders are carried out: ${A.money(o.pay)} silver`, () => { G.purse.silver += o.pay; c.order = null; serve(S(), n, 'order'); A.by('You carried out a governor’s orders', () => { R().name[n] = Math.min(100, R().name[n] + 6); }); S().told[`order-${n}`] = day() - ANY; G.sound('coin'); G.save(); summons(); back('Well done, Captain. I shall say so in my letter home.'); }]);
    else if (o?.n === n) a.push(['About my orders', () => G.speak(cap(governor(id).name), `${orderText(o, portName)} ${o.done ? `${o.done} of ${o.need} so far. ` : ''}You have ${Math.max(1, Math.ceil(o.until - day()))} days left.`, [['I shall see to it', () => back()], ['I cannot do it after all', () => { c.order = null; S().told[`order-${n}`] = day(); A.by('You gave back a governor’s orders', () => { R().name[n] = Math.max(0, R().name[n] - 3); }); G.save(); back('That is a pity. Somebody else will have to be found.'); }]])]);
    else if (r >= 1 && !o) a.push(['Have you any orders for me?', () => { if (day() - (S().told[`order-${n}`] ?? -99) < ANY) return back('Nothing new. Come back in a week or two.'); const p = orderOf(S(), n, id, day(), G.env.rng, (k) => milesTo(id, k)); if (!p) return back('Nothing at present, I am glad to say.'); G.speak(cap(governor(id).name), `${orderText(p, portName)} There is ${A.money(p.pay)} silver in it, and I shall remember who did it. You have ${TWEAKS.careers.orders.days} days. Report to any governor of ours.`, [['I will do it', () => { c.order = p; G.save(); back('Good. Do not be seen to enjoy it too much.'); }], ['Not this time', () => { S().told[`order-${n}`] = day(); G.save(); back('As you like.'); }]]); }]);
    a.push(['What would it take to rise in your service?', () => back(!q ? 'There is nothing higher that I can give you, short of my own chair.' : !q.lacks.length ? `Nothing more. You have earned it.` : `You are ${r ? `our ${title(n, r)}` : 'a stranger here still'}. To be ${title(n, q.rank)}, you need ${list(q.lacks)}.`)]); return a;
  }
  /** Word reaches you that a governor, or the captains, have something for you: by letter in port, or by a packet boat. Until then it waits. */
  function summons() {
    const by = A.post(); if (!by) return;
    const c = C(); for (const n of NATIONS) { const q = nextWith(S(), n, day()); if (q && !q.lacks.length && R().price[n] < 1 && c.told[n] < q.rank) { c.told[n] = q.rank; A.tell(`${A.brought()}, with a seal on it. The governors of ${FOLK[n][1]} want to see you: call at the governor’s house in any of their ports.`, 'good', 8); } }
    const b = B(), q = nextBlack(S()); if (by === 'port' && q && !q.lacks.length && b.told < q.rank) { b.told = q.rank; A.tell('The captains have been talking about you. Put in at any pirate haven, and ask the landlord.', 'good', 8); }
  }
  // ---- the captains
  /** At a haven, when they have voted you up. back: whom to go back to. */
  function council(back) {
    const q = nextBlack(S()), a = []; if (q && !q.lacks.length) a.push(['They say the captains want me', () => { const w = raise(S()), r = B().rank; G.sound('bell'); G.save(); const go = () => (r === 3 ? sew(back) : back()); if (r === TOP) B().share = day(); G.speak('The captains, round the table', `${r === 1 ? 'You are one of us now' : r === TOP ? 'Every hand is up. We never had an admiral, and we do not take orders. But if we did' : 'It has been put to the vote, and it was not close'}: ${LADDER[r]}. ${w}`, [[r === 3 ? 'Then let us see some black cloth' : 'I thank you, all of you', go]]); }]);
    else if (B().rank || B().prizes) a.push(['What do the captains say of me?', () => back(q ? `You are ${B().rank ? LADDER[B().rank] : 'nobody yet'}. To be ${q.title}, you need ${list(q.lacks)}.` : 'There is nobody above you, Admiral. They only hope you do not let it go to your head.')]);
    if (B().rank >= 3) a.push(['I want a new flag sewn', () => sew(back)]); return a;
  }
  function sew(back) { G.speak('The sailmaker', 'Black I have, by the bolt. What is to go on it?', Object.entries(DESIGNS).map(([k, name]) => [name, () => { B().design = k; dye(); G.save(); back('It will be at your masthead the next time you hoist the black. They will know it a mile off.'); }])); }
  const dye = () => ownFlag(B().rank >= 3 ? SEWN[B().design] : 'black');
  // ---- things you do
  /** A ship of nation n is taken, sunk or burned. */
  function ship(what, s, n, navy, friend) {
    if (what === 'freed') return; const c = C(), black = G.colours === 'black'; if (towards(S(), 'ship', { nation: n, navy })) done();
    if (NATIONS.includes(n)) { for (const k of NATIONS) if (c.ranks[k] >= 1 && FOES[k].includes(n)) serve(S(), k, navy ? 'warship' : 'prize'); if (black && what === 'taken') B().prizes++; if (black) felt(navy ? 'warship' : 'prize'); if (navy) B().strong++; } else if (n === 'black') for (const k of NATIONS) if (c.ranks[k] >= 1) serve(S(), k, 'pirate');
    if (friend) felt('robbed'); summons();
  }
  const done = () => A.tell(`That is your orders carried out, Captain. Any governor of ${FOLK[C().order.n][1]} will pay for it.`, 'good', 7);
  function fort(id, nation) { B().strong++; felt('fort'); if (towards(S(), 'fort', { place: id })) done(); summons(); }
  const handed = (n) => { serve(S(), n, 'town'); summons(); }, battle = (n) => { serve(S(), n, 'battle'); summons(); };
  const venture = () => { B().ventures++; felt('venture'); summons(); };
  /** You fought off the fleet that came for a haven of yours. */
  function held() { B().held++; felt('held'); summons(); }
  /** Part of what your enemies would put on your head is not added while you carry a letter against them. */
  const lawful = (n) => letterAgainst(S(), n);
  // ---- a haven of your own making
  function toPirates(id, crew = 0) {
    const from = giveHaven(S(), id, day(), G.env.rng), H = TWEAKS.havens; A.by(`You gave ${portName(id)} to the pirates`, () => { for (const n of NATIONS) R().name[n] = Math.max(0, R().name[n] - H.name); if (from) R().price[from] = Math.min(5000, R().price[from] + H.price); }); if (crew) G.ship.crew += crew; A.redress(); feat(S().faces, 'haven', portName(id), day()); felt('haven'); A.unrank(); G.save(); summons();
    G.call(`Up goes the black flag over ${portName(id)}! There will be dancing tonight, and nobody will ever close this port to you.${from ? ` ${cap(FOLK[from][0])} will send a fleet for it one day.` : ''}`, 'good', 10);
  }
  /** One of the ways of dealing with a town that has given in. */
  const havenWay = (id) => ({ name: 'Give it to the pirates', words: 'A haven: it never closes to you, buys anything you bring, and sends you a part of what it earns. The captains will think the world of you. All four nations will not, and one day its old owners will send a fleet to take it back.', no: cantGive(S(), id), act: () => toPirates(id) });
  function purse(id, back) { const n = cutOf(S(), id, day()); if (n < 10) return back('Nothing worth counting yet. Give them time to steal it.'); S().towns[id].paid = day(); G.purse.silver += n; G.sound('coin'); G.save(); back(`${A.money(n)} silver, and I have only counted it twice. It is a good month when nobody asks where it came from.`); }
  /** Whoever keeps a haven of yours: asks go to the landlord, or to the house if there is one. */
  function keepAsks(id, back) { const t = S().towns[id]; return t?.who !== 'haven' ? [] : [[`My part of the takings: ${A.money(cutOf(S(), id, day()))} silver`, () => purse(id, back)], ['Is anybody coming to take this place back?', () => back(threat(id))]]; }
  function threat(id) { const t = S().towns[id], W = S().war, who = t.from && cap(FOLK[t.from][1]); if (!who) return 'Who would want it?'; if (W?.to === id && W.over === null) return `They are. ${cap(FOLK[W.who][1])} are at sea or fitting out, with men-of-war, and they mean to be here about the ${dated(W.there)}. Be here, Captain, if you can.`; const d = t.fleet - day(); return d < 25 ? `${who} are counting their ships. It will not be long now.` : d < 70 ? `${who} talk about it. They have not done more than talk, so far.` : `Not this season, by what I hear.`; }
  function house(words) {
    const g = G.here.port.gov, id = g.id, back = (w) => house(w); G.speak(`${cap(g.name)}, whom they chose`, words ?? 'Sit where you like. The last governor left in a hurry, and the wine is still good.', [...keepAsks(id, back), ...freeing(back), ...council(back), ['Do you know of anything worth taking?', () => { if (day() - (S().told[id] ?? -99) < tips()) return house('I have told you what I know.'); const l = tipOff(S(), 'rich', id, day(), G.env.rng, null, CLOSE); if (!l) return house('Nothing. They have all grown careful.'); S().told[id] = day(); G.save(); house(leadText(l, day())); }], ['Good day', G.hush]]);
  }
  /** Prisoners let go among friends. */
  const freeing = (back) => S().captives.filter((c) => c.alive).map((c) => [`Let ${A.nameOf(c.id)} go free`, () => { A.letGo(c); felt('freed'); summons(); back('That was well done. Everybody on this beach will know who did it.'); }]);
  const tips = () => (B().rank >= 2 ? 5 : 9);
  // ---- the crew
  function why() { const l = [], late = lateBy(S(), day()); if (late > 0) l.push('they have not had their share'); if (S().harsh > 30) l.push('there are too many aboard who never signed'); if (G.ship.hull < 55) l.push('the pumps never stop'); if (!l.length) l.push('there has been little rum, less silver, and too many dead'); return list(l); }
  function crewDays(n) {
    if (S().gaol) return; const r = murmur(S(), G.ship.morale, n, G.env.rng), q = C().crew;
    if (r === 'warn') A.tell(`Your quartermaster, quietly: “The hands are grumbling, Captain. They say that ${why()}. I would do something about it soon.”`, 'bad', 10);
    if (r === 'spot') A.tell(`There is a scrap of paper on your cabin table, with a black spot on it. The crew give you ${M.days} days, and then they vote. ${q.ringleader} is behind it. Share out silver, take a prize, or buy them rum.`, 'bad', 12);
    if (r === 'settled') A.tell('The black spot has gone from the table, and somebody is singing forward. The crew are with you again, Captain.', 'good', 8); if (r === 'vote') polls = true;
  }
  const quiet = () => !G.asking && !G.chatting && !G.ashore && !G.busy && !G.ship.board && !G.ship.gone && !G.ship.struck && !G.ship.last && !S().gaol && G.foeAway() > 900;
  function step(dt) { if (!polls && !(C().crew.spot !== null && C().crew.spot <= 0)) return; polls = true; hold = quiet() ? hold + dt : 0; if (hold < 2.5) return; if (G.ship.morale >= M.won) { calm(S()); polls = false; return A.tell('The day of the vote, and nobody wants one. The crew are with you, Captain.', 'good', 7); } hold = 0; ballot([]); }
  /** All hands on deck. said: what you have promised already. */
  function ballot(said) {
    polls = false; const who = C().crew.ringleader ?? 'The bosun', p = support(S(), G.ship.morale, G.prizes, said), third = Math.round(G.purse.silver / 3), vote = () => (rng() < p ? keep(`They count the hands twice. You are still captain, and ${who} has gone over the side with a sea chest.`) : lose(who));
    G.ask('The crew have called a vote', `All hands are on deck, and nobody has taken off a hat. ${who} speaks first: “We signed for silver, not for this.” ${leaning(p)}`, [
      { name: `Put ${A.money(third)} silver on the capstan`, words: 'A third of your own money, shared out now, and bigger shares from today.', no: said.includes('shares') ? 'You have done that.' : third < 40 ? 'You have not got enough to impress anybody.' : null, act() { G.pay(third); ballot([...said, 'shares']); } },
      { name: 'Remind them what you have done together', words: G.prizes ? `${G.prizes} ${G.prizes === 1 ? 'prize' : 'prizes'}, and they were there for all of it.` : 'It will be a short speech.', no: said.includes('deeds') ? 'They have heard it.' : null, act: () => ballot([...said, 'deeds']) },
      { name: `Challenge ${who}`, words: 'Swords, here and now, on your own deck. Whoever wins is captain.', act: () => G.deckDuel(who, 1, (won) => (won ? keep(`${who} is down, and nobody else steps forward. You are captain, and there is no more talk of votes.`) : lose(who))) },
      { name: 'Let them vote', words: 'Hands up, and count them.', act: vote }]);
  }
  function keep(words) { calm(S()); G.ship.crew = Math.max(12, G.ship.crew - 3); G.ship.morale = Math.max(62, G.ship.morale); G.save(); G.sound('bell'); G.call(words, 'good', 9); }
  function lose(who) {
    const v = G.chart.v, near = [...HAVENS.filter((k) => k !== 'parrot' && placeOf(k)), ...havensOf(S())].map((k) => { const [x, y] = G.seaOf(k); return { k, d: Math.hypot(x - v.x, y - v.y) }; }).sort((a, b) => a.d - b.d)[0].k; calm(S()); A.partWays(); const old = G.deposed(near, M.loyal, who); C().rival = { name: who, ship: old, day: day(), seen: day() }; A.people(); G.hardSave();
  }
  /** A privateer's people do not vote. They go ashore, and forget to come back. */
  function slipAway() { if (!licensed(S()) || G.ship.morale >= M.sour) return; const n = Math.round(G.ship.crew * M.leave); if (n < 1 || G.ship.crew - n < 14) return; G.ship.crew -= n; A.tell(`${n} of the hands went ashore and have not come back, Captain. They are not a happy crew.`, 'bad', 7); }
  // ---- the one who has your old ship
  function rivalShip(x = 0, z = 0, heading = 0) { const r = C().rival, K = KINDS[KIND[r.ship.type] ?? 'bermuda'], s = newFoe(x, z, heading), t = TYPES[r.ship.type] ? r.ship.type : 'sloop'; Object.assign(s, { name: r.ship.name, captain: r.name, type: t, battery: TYPES[t].places.length, crew: K.crew[1] + 10, nation: 'black', livery: 'ours', mutineer: true, hold: K.hold, base: K.base, chest: 200 + Math.min(100, K.crew[1]) * 3, sweet: 0.1, company: K.crew[1] + 10 }); s.mind.calm = true; s.known = 3; return s; }
  /** Your old ship, met at sea. */
  function strange() { const r = C().rival; if (!r || day() - r.seen < 8 || rng() > 0.35) return null; r.seen = day(); const s = rivalShip(); return { kind: 'pirate', ship: s, type: s.type, words: `I would know that ship anywhere. It is the ${r.ship.name}, Captain. Our ship, and ${r.name} on her quarterdeck!` }; }
  function finished(s) { if (!s.mutineer || !C().rival) return; const who = C().rival.name; C().rival = null; R().fame = Math.min(100, R().fame + 4); G.ship.morale = Math.min(100, G.ship.morale + 15); felt('venture'); G.save(); A.tell(`That is the end of ${who}. Everybody in the taverns will have heard by Sunday.`, 'good', 8); }
  // ---- time, and the log
  function days(n) {
    crewDays(n); const c = C(), o = c.order; if (o && o.done < o.need && day() > o.until) { c.order = null; A.by('You did not carry out a governor’s orders', () => { R().name[o.n] = Math.max(0, R().name[o.n] - 4); }); A.tell(`It is too late now for your orders from the governor of ${portName(o.from)}, Captain.`, 'warn', 7); }
    summons(); chest();
  }
  /** What the captains send their Admiral of the Black, each month. It is kept for you in port. */
  function chest() {
    const b = B(); if (A.post() === 'port' && b.rank === TOP) { b.share ??= day(); if (day() - b.share >= 30) { const m = Math.min(3, Math.floor((day() - b.share) / 30)), v = Math.round(m * (T.share[0] + rng() * (T.share[1] - T.share[0])) / 5) * 5; b.share = day(); G.purse.silver += v; A.tell(`A boat, with a sea chest in it: ${A.money(v)} silver, from the captains to their Admiral of the Black.`, 'good', 8); } }
  }
  function tiedUp(id) { slipAway(); if (governor(id)?.nation && towards(S(), 'port', { place: id })) A.tell('The dispatches are delivered, Captain. The governor here will pay you for carrying them.', 'good', 7); summons(); chest(); }
  /** Lines for what is in hand. */
  function log() { const c = C(), l = [], o = c.order, q = c.crew; if (q.spot !== null) l.push(`The crew vote in ${Math.max(1, Math.ceil(q.spot))} days, and ${q.ringleader} speaks against you. Win them over: share out silver, take a prize, or buy rum.`); else if (q.warned) l.push('The crew are grumbling. If it goes on, they will call a vote.'); if (o) l.push(`Orders from the governor of ${portName(o.from)}: ${o.done >= o.need ? `carried out. Any governor of ${FOLK[o.n][1]} will pay you ${A.money(o.pay)} silver.` : `${orderText(o, portName)}${o.done ? ` ${o.done} of ${o.need} so far.` : ''} ${A.money(o.pay)} silver, ${Math.max(1, Math.ceil(o.until - day()))} days left.`}`); if (c.rival) l.push(`${c.rival.name} has your old ship, the ${c.rival.ship.name}, and is somewhere at sea in her.`); for (const id of havensOf(S())) l.push(`${portName(id)} is a haven of your making.${cutOf(S(), id, day()) < 10 ? '' : ` About ${A.money(cutOf(S(), id, day()))} silver is waiting there for you.`}${S().war?.to === id && S().war.over === null ? ` ${cap(FOLK[S().war.who][1])} are coming to take it back: they should be there about the ${dated(S().war.there)}.` : ''}`); return l; }
  /** The two ladders, side by side. */
  function ladders(d) {
    const box = el('div', undefined, 'ladders'), a = el('div'), b = el('div'), pic = (id) => { const c = el('canvas'); c.width = 60; c.height = 38; c.setAttribute('aria-hidden', 'true'); paintFlag(c.getContext('2d'), 60, 38, id); return c; }; a.append(el('h4', 'In the service of a nation'));
    for (const n of NATIONS) { const r = C().ranks[n], q = nextWith(S(), n, day()), p = el('p'); p.dataset.rank = n; p.append(pic(n), el('b', ` ${title(n, r)}`), ` with ${FOLK[n][1]}. ${!q ? 'There is nothing higher.' : q.lacks.length ? `Next, ${title(n, q.rank)}: you need ${list(q.lacks)}.` : `Next, ${title(n, q.rank)}: call on any of their governors.`}`); a.append(p); }
    b.append(el('h4', 'Among the pirates')); const q = nextBlack(S()), o = el('ol'); LADDER.forEach((t, i) => { const li = el('li', t); if (i === B().rank) li.dataset.now = 'true'; else if (i < B().rank) li.dataset.past = 'true'; o.append(li); }); o.start = 0; b.append(o, el('p', !q ? 'Every captain on the coast looks up when you come in.' : q.lacks.length ? `Next, ${q.title}: you need ${list(q.lacks)}.${q.lacks.some((l) => l.startsWith('more fame')) ? ' Great ships, men-of-war and forts bring the most fame; small traders bring little.' : ''}` : `Next, ${q.title}: ask any landlord in a pirate haven.`)); box.append(a, b); d.append(box);
  }
  return { menu, council, freeing, ship, fort, handed, battle, venture, held, lawful, felt, havenWay, toPirates, keepAsks, house, days, tiedUp, step, strange, finished, log, ladders, dye, summons, tips, ballot, rivalShip, get rank() { return B().rank; }, titles: TITLES };
}
