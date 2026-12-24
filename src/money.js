// What a captain has to pay for: shares every couple of months, a few people who know their trade, and a clerk who loses papers. No drawing in here.
import { clamp } from './sailing.js';
export const PAY = {
  every: 60, hand: 3, ship: 60, skilled: 25, // days between share-outs; silver the crew look for then: for each hand, each ship that follows you, and each skilled hand
  late: 0.5, floor: 12,                      // morale lost for each day it is late, and where that stops
  leave: 45,                                 // days late at which the skilled hands pack their chests
  fee: [250, 400], season: 14,               // what a skilled hand asks to sign; days before somebody else may be asking
  bribe: { share: 0.5, rate: 1.1, least: 60, every: 20 }, // a clerk loses half the papers against you
};
export const SKILLS = {
  gunner: { name: 'gunner', does: 'Your guns load quicker.', words: 'I served eight years in the fifty-gun ships. Your crews load like men looking for their hats. Give me a month of them.' },
  surgeon: { name: 'surgeon', does: 'Fewer of your people are lost, to shot and to swords.', words: 'I have my own saw, my own needles, and a certificate from Barber-Surgeons’ Hall. Most of those you bring me will walk again.' },
  carpenter: { name: 'carpenter', does: 'Her hull is mended half as fast again at sea.', words: 'I have kept worse ships than yours afloat with less than you have aboard. I bring my own tools.' },
};
export const NAMES = ['Hester Vane', 'Amos Tully', 'Jan Pietersen', 'Ruth Colley', 'Diego Paz', 'Silas Orme', 'Marthe Lebrun', 'Obed Strang', 'Judith Pask', 'Will Garnet'];
const seed = (t) => { let h = 23; for (const c of t) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };
/** Silver the crew look for at each share-out. ships: those that follow you and are your own. */
export const owed = (ship, ships, hired = {}) => Math.round((PAY.hand * (ship.crew + ships.reduce((n, s) => n + s.crew, 0)) + PAY.ship * ships.length + PAY.skilled * Object.keys(hired).length) / 5) * 5;
export const since = (S, day) => Math.max(0, day - (S.paid ?? day)), lateBy = (S, day) => Math.max(0, since(S, day) - PAY.every);
/** Silver that would square you with them today. */
export const due = (S, day, all) => Math.round(all * Math.min(2, since(S, day) / PAY.every) / 5) * 5;
/** The crew have had this much. It buys time in proportion. */
export function settle(S, day, got, all) { S.paid = Math.min(day, (S.paid ?? day) + PAY.every * got / Math.max(1, all)); return lateBy(S, day); }
/** n days go by. Returns what the captain should hear, and who has gone. */
export function wait(S, day, n, ship, all) {
  if (S.paid === null || S.paid === undefined) { S.paid = day; return { say: null, gone: [] }; } const a = lateBy(S, day), b = Math.max(0, a - n), out = { say: null, gone: [] }; if (a <= 0) return out;
  if (ship.morale > PAY.floor) ship.morale = Math.max(PAY.floor, ship.morale - PAY.late * Math.min(n, a)); const past = (k) => b < k && a >= k || (k === 0 && b === 0);
  if (past(0)) out.say = `It is two months since the last share-out, Captain. The hands look for about ${all} silver between them.`; else if (past(20)) out.say = 'There is muttering forward, Captain. The shares are three weeks late.';
  if (a >= PAY.leave) { out.gone = Object.keys(S.hired); S.hired = {}; if (past(PAY.leave) && !out.gone.length) out.say = 'The shares are six weeks late, Captain. I would not leave it any longer.'; } return out;
}
/** Somebody in this port who knows a trade you lack, or null. The same one for a fortnight. */
export function offer(S, id, day) { const h = seed(id + Math.floor(day / PAY.season)), k = Object.keys(SKILLS)[h % 3]; if ((h >>> 4) % 5 > 2 || S.hired[k] !== undefined) return null; const [a, b] = PAY.fee; return { k, who: NAMES[(h >>> 7) % NAMES.length], fee: a + Math.round(((h >>> 11) % 100) / 100 * (b - a) / 10) * 10 }; }
export const bribe = (price) => ({ off: Math.ceil(price * PAY.bribe.share), cost: Math.max(PAY.bribe.least, Math.round(price * PAY.bribe.share * PAY.bribe.rate / 5) * 5) });
export const readMoney = (d, num) => { const h = d.hired && typeof d.hired === 'object' ? d.hired : {}; return { paid: num(d.paid, 0, 1e6, null), hired: Object.fromEntries(Object.keys(SKILLS).filter((k) => typeof h[k] === 'string').map((k) => [k, h[k].replace(/[^A-Za-z .'-]/g, '').slice(0, 30)])) }; };
