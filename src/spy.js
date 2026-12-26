// What you can tell about another ship: her flag from anywhere, her rig nearer, and the rest as she comes close or into the telescope. No drawing in here.
import { muster } from './yard.js';
import { portName } from './seas.js';
import { aShip, callIt, gunsOf, gunsWord, typeOf } from './types.js';
import { FLAGS, shown } from './colours.js';
import { rigHealth } from './rig.js';
import { list, tons } from './trade.js';
export const SEE = { near: [150, 420, 850], glass: [2.4, 3.6], look: 0.7 }; // metres by eye for: everything, what she is, her rig; how much further a plain glass and a fine one reach; seconds to make her out through one
const RIGS = {
  tradesloop: [1, 'one mast, with a big sail behind it'], sloop: [1, 'one tall raked mast, with a big sail behind it'], jamaica: [1, 'one mast, raked hard back'], privateer: [1, 'one very tall mast, and a long hull'], warsloop: [1, 'one very tall mast, and a long row of ports'],
  schooner: [2, 'two raked masts, with a gaff sail on each'], brigantine: [2, 'two masts, square sails on the fore and a gaff on the main'], ketch: [2, 'a tall mast and a short one behind it'], halfgalley: [2, 'two slanting yards, and oars'],
  bark: [3, 'three masts, a small ship'], caravel: [4, 'four masts, with slanting sails aft'], galley: [3, 'three masts, square-rigged'], frigate: [3, 'three masts, low and lean'], corsair: [2, 'two masts, square sails on the fore, and a long row of ports'], armed: [3, 'three masts, and a long row of ports'], heavy: [3, 'three tall masts, long and lean, with two rows of ports'], treasure: [3, 'three masts, a high stern, and two rows of ports'], indiaman: [3, 'three masts, and very big'], galleon: [3, 'three masts, and a high stern'], fifty: [3, 'three masts, and two rows of ports'], line: [3, 'three masts, huge, with two rows of ports'], firstrate: [3, 'three masts, a mountain of a ship, with three rows of ports and gold all over her stern'],
};
export const rigOf = (s) => RIGS[s.type] ?? RIGS.sloop;
/** 0: a sail and her flag. 1: her rig. 2: what she is, more or less. 3: her name and how she fares. 4: her hold too, for only those who board her know that. */
export function level(d, glass = -1) { const k = glass < 0 ? 1 : SEE.glass[glass] ?? SEE.glass[0], [a, b, c] = SEE.near, r = d / k; return r <= a ? 3 : r <= b ? 2 : r <= c ? 1 : 0; }
/** Looks at her, and remembers. Returns true if you know more than before. */
export function learn(s, d, glass = -1) { const v = Math.max(level(d, glass), s.mind && !s.mind.calm && d < SEE.near[1] ? 3 : 0), was = s.known ?? 0; s.known = Math.max(was, v); return s.known > was; }
const N = ['no', 'one', 'two', 'three', 'four'], cap = (t) => t[0].toUpperCase() + t.slice(1);
export const someGuns = (n) => (n < 1 ? 'no guns' : n < 8 ? 'a few guns' : `${n < 14 ? 'about a dozen' : n < 19 ? 'sixteen or so' : n < 30 ? 'twenty or more' : n < 45 ? 'about forty' : 'fifty or more'} guns`);
export const someMen = (n) => (n < 28 ? 'few hands' : n < 50 ? 'a fair crew' : n < 75 ? 'a big crew' : n < 150 ? 'a great many men' : 'men by the hundred');
export const lying = (s) => { const k = tons(s) / (s.hold || 1); return k > 0.8 ? 'deep laden' : k > 0.5 ? 'well laden' : k > 0.1 ? 'light in the water' : 'riding high'; };
export const sweetWord = (s) => ((s.sweet ?? 0) > 0.6 ? 'A sweet sailer: quicker and handier than her sisters.' : (s.sweet ?? 0) > 0.2 ? 'She sails a little better than most.' : (s.sweet ?? 0) < -0.6 ? 'A dull sailer: slow and stubborn beside her sisters.' : (s.sweet ?? 0) < -0.2 ? 'She sails a little worse than most.' : '');
/** The words for her at what you know. */
export function title(s, k = s.known ?? 0) { return k >= 3 && s.name ? s.name : k >= 2 ? cap(aShip(s)) : k >= 1 ? `A ${N[rigOf(s)[0]]}-masted ship` : 'A strange sail'; }
export function tell(s, k = s.known ?? 0) {
  const f = FLAGS[shown(s)], l = [`Flies ${f.words}.`], n = rigOf(s); if (k === 0) l.push(`${cap(N[n[0]])} ${n[0] === 1 ? 'mast' : 'masts'}. Too far to tell more.`); if (k >= 1) l.push(k >= 3 ? `${cap(aShip(s))}.` : `${cap(n[1])}.`);
  if (k === 2) l.push(`${cap(someGuns(gunsOf(s)))}, and ${someMen(s.crew)}.`, `She is ${lying(s)}.`); if (k >= 3) { l.push(`${cap(gunsWord(s))}, ${muster(s)} hands.`, `Hull ${Math.round(s.hull)}%, rig ${Math.round(s.rig?.mast ? rigHealth(s) : s.rigging ?? 100)}%.`); const w = sweetWord(s); if (w) l.push(w); if (k === 3) l.push(`She is ${lying(s)}.`); }
  if (k >= 1 && s.anchored) l.push('She lies at anchor, with her sails furled.');
  if (k >= 2 && s.friend) l.push(`She supplies ${portName(s.friend)}: a friend of the haven. Rob her, and they will not forget it.`);
  if (k >= 4) l.push(`In her hold: ${list(s.cargo ?? {})}.`); return { title: title(s, k), lines: l, flag: shown(s), sort: callIt(s), wide: typeOf(s).deck };
}
