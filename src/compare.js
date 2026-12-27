// Is she better than the ship you have? The two side by side, worked out from the same rules they sail by. No drawing in here.
import { best } from './guide.js';
import { callIt, gunsOf, typeOf } from './types.js';
import { rigHealth } from './rig.js';
const sweet = (s) => ((s.sweet ?? 0) > 0.6 ? 'Sweet' : (s.sweet ?? 0) > 0.2 ? 'Good' : (s.sweet ?? 0) < -0.6 ? 'Dull' : (s.sweet ?? 0) < -0.2 ? 'Rather dull' : 'Middling');
/** Clean, sound and well trimmed: her best on a reach, and how close she will lie. */
export function sails(s) { const b = best(s.type ?? 'sloop', 14, s.rig?.mast === 'jury'), k = (1 + 0.05 * (s.sweet ?? 0)) * (s.fit?.copper ? 1.03 : 1); return { reach: b.top * k, up: b.up - 3 * (s.sweet ?? 0) }; }
/** Rows of { id, name, a, b, better }: a is hers, b is yours, better is 1, 0 or -1 for her. */
export function compare(her, mine) {
  const h = sails(her), m = sails(mine), rig = (s) => (s.rig?.mast ? rigHealth(s) : s.rigging ?? 100), T = typeOf(her), U = typeOf(mine), out = [];
  const row = (id, name, a, b, say, gap, more = 1) => { const d = (a - b) * more; out.push({ id, name, a: say(a), b: say(b), better: Math.abs(d) < gap ? 0 : d > 0 ? 1 : -1 }); };
  row('reach', 'Fastest', h.reach, m.reach, (v) => `${v.toFixed(1)} kn`, 0.15); row('up', 'Closest to the wind', h.up, m.up, (v) => `${Math.round(v)}°`, 1.5, -1);
  row('turn', 'Quick to turn', T.turn, U.turn, (v) => (v > 20.5 ? 'Very' : v > 17 ? 'Yes' : v > 14 ? 'Slowly' : 'Very slowly'), 1);
  row('guns', 'Guns', gunsOf(her), gunsOf(mine), String, 1); row('hold', 'Hold', her.hold ?? 40, mine.hold ?? 40, (v) => `${Math.round(v)} tons`, 3);
  row('tough', 'Strength of hull', T.tough, U.tough, (v) => (v > 2 ? 'Very strong' : v > 1.25 ? 'Strong' : v > 0.85 ? 'Fair' : 'Light'), 0.08); row('hands', 'Room for crew', T.hands, U.hands, (v) => String(Math.round(v)), 3);
  row('deep', 'Water she needs', T.draught, U.draught, (v) => `${v.toFixed(1)} m`, 0.25, -1);
  row('hull', 'Hull now', her.hull, mine.hull, (v) => `${Math.round(v)}%`, 4); row('rig', 'Rig now', rig(her), rig(mine), (v) => `${Math.round(v)}%`, 4); row('weed', 'Weed on her bottom', her.weed ?? 0, mine.weed ?? 0, (v) => (v < 12 ? 'Clean' : v < 45 ? 'Some' : 'Foul'), 12, -1);
  out.push({ id: 'sweet', name: 'How she sails', a: sweet(her), b: sweet(mine), better: Math.abs((her.sweet ?? 0) - (mine.sweet ?? 0)) < 0.2 ? 0 : (her.sweet ?? 0) > (mine.sweet ?? 0) ? 1 : -1 }); return { rows: out, her: callIt(her), mine: callIt(mine) };
}
/** One line for it. */
export function sumUp({ rows }) { const low = (r) => ({ reach: 'faster', up: 'closer to the wind', turn: 'quicker to turn', guns: 'more guns', hold: 'a bigger hold', tough: 'a stronger hull', hands: 'room for more hands', deep: 'less water needed' })[r.id], bad = (r) => ({ reach: 'slower', up: 'not so close to the wind', turn: 'slower to turn', guns: 'fewer guns', hold: 'a smaller hold', tough: 'a lighter hull', hands: 'room for fewer hands', deep: 'more water needed' })[r.id], l = (k, f) => rows.filter((r) => r.better === k).map(f).filter(Boolean); const up = l(1, low), down = l(-1, bad); if (!up.length && !down.length) return 'There is little to choose between them.'; return [up.length && `Better: ${up.join(', ')}.`, down.length && `Worse: ${down.join(', ')}.`].filter(Boolean).join(' '); }
