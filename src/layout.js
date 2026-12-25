// How each settlement is laid out: which side the tavern lies, how the jetty is built, and where the houses stand. No drawing in here.
// a: metres inland (negative) or out (positive) from the foot of the jetty. b: metres along the shore. The four first harbours keep the plan they were drawn with.
import { placeOf } from './seas.js';
import { mulberry } from './rig.js';
const FIRST = ['parrot', 'merrow', 'telmo', 'hoorn'], KNOWN = { havana: 'city', cartagena: 'city', veracruz: 'city', kingston: 'city', domingo: 'square', sanjuan: 'city', willemstad: 'front', portroyal: 'front', bridgetown: 'front', martinique: 'square', cap: 'lane', campeche: 'square', portobelo: 'lane', santiago: 'square', nassau: 'camp' };
const seed = (id) => { let h = 17; for (const c of id) h = (h * 37 + c.charCodeAt(0)) >>> 0; return h; };
export const OLD = { plan: 'old', side: 1, long: 0, quay: false, finger: 0, mark: [-48, -38], square: null, homes: [[-29, -13, 8, 9], [-28, -26, 9, 8], [-27, -39, 8, 9], [-44, -9, 9, 8], [-44, -22, 8, 9], [-45, 5, 8, 9], [-43, -53, 9, 8], [-60, 0, 9, 9]], huts: [], wall: false, bar: [28, 75, 0] };
/** Every place its house plots. s: which side the shipyard is. Things inland of the beach only; whoever draws them leaves out what would stand in the sea. */
const PLANS = {
  city(s) { const l = []; for (const a of [-28, -42, -56, -70, -84]) for (let b = -11; b >= -84; b -= 11.5) l.push([a, b * s, 9, 8.5]); for (const a of [-42, -56, -70]) l.push([a, 6 * s, 9, 8.5]); return l; }, // streets that cross, block after block
  front(s) { const l = []; for (let b = -22; b >= -92; b -= 9.6) l.push([-20, b * s, 9, 8.6]); for (let b = -16; b >= -80; b -= 13) l.push([-38, b * s, 9, 9]); return l; }, // a long row of tall fronts on the water
  square(s) { const l = [], [x, z] = [-46, -34]; for (const q of [-19, -8, 8, 19]) l.push([x - 20, z + q, 9, 9], [x + 20, z + q, 8, 9]); for (const q of [-7, 7]) l.push([x + q, z + 23, 9, 8]); return l.map(([a, b, w, d]) => [a, b * s, w, d]); }, // round a plaza, with the great building at the end of it
  lane(s) { const l = []; for (let a = -29; a >= -86; a -= 11.5) l.push([a, -11 * s, 8.5, 9], [a - 3, 9 * s, 8.5, 9]); l.push([-34, -26 * s, 9, 8], [-60, -27 * s, 9, 8]); return l; }, // one street straight up from the jetty
  scatter(s, r) { return Array.from({ length: 40 }, () => [-25 - r() * 48, (-10 - r() * 62) * s, 6.5 + r() * 1.5, 6.5 + r() * 1.5]); }, // here and there, as people pleased
};
const MARK = { city: [-49, -44], front: [-56, -40], square: [-46, -64], lane: [-50, -44], scatter: [-48, -38] };
const over = ([a, b, w, d], [u, v]) => Math.abs(a - u) < w / 2 + 12 && Math.abs(b - v) < d / 2 + 12;
/** Where the fort stands in a town whose great building is a church or a mill: near the water, clear of the way in, with as few houses in its way as can be. */
function fortSpot(dry, mark, side, homes) {
  let best = null; for (const r of [12, 10]) { for (let a = -22; a >= -76; a -= 3) for (let b = -132; b <= 132; b += 4) { if (Math.abs(b) < 32 || b * side > 0 && b * side < 78 || Math.hypot(a - mark[0], b - mark[1]) < 30 || !dry(a, b, r)) continue; const n = homes.filter((h) => over(h, [a, b])), bad = n.length * 14 + (n.some((h) => homes.indexOf(h) < 3) ? 60 : 0) + Math.abs(a + 24) * 0.5 + Math.abs(Math.abs(b) - 60) * 0.25; if (!best || bad < best[2]) best = [a, b, bad]; } if (best) return best; } return null;
}
/** dry(a, b, r): is there land for something this wide? kind: camp, village, church, fort or mill. */
export function layoutOf(id, kind, dry) {
  const P = placeOf(id); if (FIRST.includes(id) || !P) return { ...OLD, homes: kind === 'camp' ? [] : OLD.homes }; const r = mulberry(seed(id)), plans = kind === 'camp' ? ['camp'] : kind === 'village' || !P.big ? ['scatter', 'scatter', 'lane', 'front'] : ['front', 'square', 'lane', 'city'];
  let plan = KNOWN[id] ?? plans[Math.floor(r() * plans.length)], side = r() < 0.5 ? 1 : -1; if (kind === 'camp') plan = 'camp'; const long = Math.round(r() * 9), finger = r() < (P.big ? 0.65 : 0.4) ? (r() < 0.5 ? 1 : -1) : 0, quay = P.big && kind !== 'camp' && (plan === 'city' || plan === 'front');
  const fits = (s, p) => dry(-9, -11 * s, 5) && dry(-13, 9 * s, 5) && dry(MARK[p]?.[0] ?? -48, (MARK[p]?.[1] ?? -38) * s, kind === 'camp' ? 3 : 11) && [36, 46, 56, 66].some((q) => dry(-25, q * s, 13) || dry(-40, q * s, 13)); // room for the sheds, the great building and the tavern
  if (kind !== 'camp' && !fits(side, plan)) { const l = [[-side, plan], [side, 'scatter'], [-side, 'scatter']].find(([s, p]) => fits(s, p)); if (l) [side, plan] = l; else return { ...OLD, long, finger, id }; } if (kind === 'camp' && !fits(side, 'camp')) side = fits(-side, 'camp') ? -side : 1;
  const mark = kind === 'camp' ? null : [MARK[plan][0], MARK[plan][1] * side], homes = [], most = { city: 24, front: 13, square: 11, lane: 12, scatter: 4 + Math.floor(r() * 4), camp: 0 }[plan];
  const clear = ([a, b, w, d], gap) => !(mark && Math.abs(a - mark[0]) < w / 2 + (kind === 'church' ? 13 : 11.5) && Math.abs(b - mark[1]) < d / 2 + (kind === 'church' ? 7 : 11.5)) && homes.every(([p, q, u, v]) => Math.abs(a - p) > (w + u) / 2 + gap || Math.abs(b - q) > (d + v) / 2 + gap) && !(Math.abs(a + 13) < 12 + w / 2 && Math.abs(b) < 16 + d / 2) && b * side < 16;
  for (const h of (PLANS[plan] ?? (() => []))(side, r)) if (homes.length < most && dry(h[0], h[1], 6) && clear(h, plan === 'front' ? 0.3 : plan === 'scatter' ? 3.5 : 1.8)) homes.push(h);
  const huts = []; if (kind === 'camp' || plan === 'scatter') for (let i = 0; i < 60 && huts.length < (kind === 'camp' ? 3 + seed(id) % 5 : 3); i++) { const q = [-19 - r() * 42, (r() < 0.6 ? -1 : 1) * (12 + r() * 40) * side, ['tent', 'shack', 'boat', 'net'][Math.floor(r() * 4)], r() * 6.28]; if (q[1] * side > 20) continue; if (dry(q[0], q[1], 3) && clear([q[0], q[1], 5, 5], 1.5) && huts.every((k) => Math.hypot(k[0] - q[0], k[1] - q[1]) > 8)) huts.push(q); }
  const fort = mark && P.big && kind !== 'fort' ? fortSpot(dry, mark, side, homes) : null; if (fort) for (let i = homes.length - 1; i >= 0; i--) if (over(homes[i], fort)) homes.splice(i, 1);
  return { plan, side, long, quay, finger, fort, mark: mark ?? [-48, -38 * side], square: plan === 'square' ? [-46, -34 * side] : null, homes, huts, wall: plan === 'city' && kind === 'fort', bar: [22, 66, 22 + r() * 6], id };
}
/** The terrace where the famous captains drink, all at one table: its floor [a0, a1, b0, b1], the table, and the seats round the far side of it [a, b, facing]. The near side is left open for whoever comes to talk. */
export const CAPTAINS = { floor: [-8.6, -2, 6.4, 12], at: [-5.2, 9.1], seats: [1, 2, 0, 3].map((i) => { const q = -0.55 + (i - 1.5) * 1.12; return [-5.2 + Math.sin(q) * 1.85, 9.1 + Math.cos(q) * 1.85, q]; }), stand: [-4.1, 7.2] };
