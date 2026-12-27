// The hulls: how big each kind of ship is, how she sails, what she carries and how much she can take. No drawing in here.
// The sloop is measured from a plan (see ship.js). The others are ours, to sizes of the time:
//   galley: the Whydah of 1715, about 31 to 34 m, 300 tons, 18 guns; brigantine: a Greenwich model of 1740, 85 ft by 23 ft; schooner: a guess at a small one, for no plan of so early a date was found.
// Everything is beside the sloop's unless it says otherwise. top and light: a long hull has a high top speed, but needs a strong wind to reach it.
import { TWEAKS } from './tweaks.js';
const FORE = [[0, 0], [38, 0], [50, 0.6], [60, 0.73], [75, 0.87], [90, 0.95], [110, 1], [135, 0.96], [160, 0.8], [180, 0.72]];
/** A square-rigger's speeds round the compass. lay: how much further off the wind than a sloop she must steer. */
const SQUARE = (lay) => [[0, 0], [38 + lay, 0], [50 + lay, 0.55], [61 + lay, 0.73], [76 + lay, 0.89], [91 + lay, 0.97], [135, 1], [160, 0.96], [180, 0.88]];
const row = (n, aft, fore) => Array.from({ length: n }, (_, i) => Math.round((aft + (fore - aft) * i / (n - 1)) * 10) / 10); // gun places, from aft forward
// The later nine follow the drawings and sizes listed in ../SHIPS.md. weight: how heavy her shot is beside the sloop's four-pounders; oars: knots she can row at.
// The deepest draughts are less than life, so that they can still use the harbours.
const near = (k) => FORE.map(([a, v]) => [a && a < 80 ? a + k : a, v]);
export const TYPES = {
  tradesloop: { name: 'trading sloop', deck: 16.4, wide: 1, tall: 0.96, deep: 0.95, draught: 2.8, places: [4.4, 1.4, -4.8], hands: 70, prize: 13,
    lay: 3, top: 9.4, light: 9.5, heel: 0.95, turn: 19, accel: 5.8, carry: 12, sails: 0.95, tough: 0.9, mass: 0.95, polar: near(3), words: 'Slow and roomy, with six small guns. A start.' },
  sloop: { name: 'Bermuda sloop', deck: 18.7, wide: 1, tall: 1, deep: 1, draught: 3.05, places: [5.4, 3.2, 1.1, -5.3, -6.9], hands: 80, prize: 16,
    lay: 0, top: 11, light: 9, heel: 1, turn: 21, accel: 5, carry: 12, sails: 1, tough: 1, mass: 1, polar: FORE, words: 'Handy, and close to the wind.' },
  jamaica: { name: 'Jamaica sloop', deck: 19.6, wide: 0.95, tall: 0.96, deep: 0.95, draught: 2.9, places: [6.4, 4.4, 2.4, 0.4, -4.6, -6.6], hands: 85, prize: 16,
    lay: -1, top: 11.5, light: 8.6, heel: 1.07, turn: 21.5, accel: 4.7, carry: 11.5, sails: 1, tough: 0.9, mass: 0.95, polar: near(-1), words: 'Faster than a Bermuda sloop, and lightly built.' },
  privateer: { name: 'privateer sloop', deck: 22.6, wide: 1.12, tall: 1.12, deep: 1.06, draught: 3.3, places: row(8, 8.2, -8), hands: 110, prize: 21, weight: 1.1,
    lay: 0, top: 11.6, light: 9, heel: 0.92, turn: 19.5, accel: 5.6, carry: 13.5, sails: 1.2, tough: 1.3, mass: 1.5, polar: FORE, words: 'Sixteen guns, strong, and still handy.' },
  warsloop: { name: 'war sloop', deck: 25.2, wide: 1.2, tall: 1.2, deep: 1.12, draught: 3.5, places: row(10, 9.6, -9.2), hands: 130, prize: 24, weight: 1.1,
    lay: -1, top: 12, light: 9, heel: 0.85, turn: 19, accel: 5.8, carry: 14, sails: 1.3, tough: 1.55, mass: 1.9, polar: near(-1), words: 'Twenty light guns, and the finest thing under one mast.' },
  schooner: { name: 'schooner', deck: 19.6, wide: 0.86, tall: 0.88, deep: 0.82, draught: 2.5, places: [5.9, 3.4, -1.9, -3.5], hands: 60, prize: 14,
    lay: -2, top: 11.6, light: 8.4, heel: 1.08, turn: 22, accel: 4.4, carry: 10, sails: 0.9, tough: 0.85, mass: 0.8, words: 'The fastest to windward, but lightly built.',
    polar: [[0, 0], [36, 0], [48, 0.64], [58, 0.78], [75, 0.91], [90, 0.98], [110, 1], [135, 0.92], [160, 0.75], [180, 0.67]] },
  brigantine: { name: 'brigantine', deck: 25.9, wide: 1.09, tall: 1.22, deep: 1.1, draught: 3.4, places: [8.6, 6.2, 3.9, -0.7, -2.9, -5.1, -9.2], hands: 100, prize: 20,
    lay: 9, top: 11.8, light: 11.6, heel: 0.82, turn: 17, accel: 7, carry: 15, sails: 1.25, tough: 1.35, mass: 1.7, words: 'Ports for fourteen guns, and fast with the wind behind her.',
    polar: [[0, 0], [47, 0], [59, 0.56], [70, 0.73], [80, 0.85], [95, 0.95], [115, 1], [140, 1], [160, 0.92], [180, 0.83]] },
  galley: { name: 'ship', deck: 31.4, wide: 1.28, tall: 1.5, deep: 1.28, draught: 3.9, places: [11.9, 7.4, 5, 2.7, -1.9, -4.2, -6.5, -8.5, -12], hands: 150, prize: 26,
    lay: 14, top: 12.9, light: 14.3, heel: 0.65, turn: 13.5, accel: 9, carry: 19, sails: 1.5, tough: 1.9, mass: 3, words: 'Three masts, ports for eighteen guns, and slow to turn.',
    polar: [[0, 0], [52, 0], [64, 0.55], [75, 0.73], [90, 0.89], [105, 0.97], [135, 1], [160, 0.96], [180, 0.88]] },
  ketch: { name: 'ketch', deck: 15, wide: 0.76, tall: 0.86, deep: 0.72, draught: 2.2, places: [2.6, -3.4], hands: 40, prize: 10,
    lay: 5, top: 9.8, light: 9, heel: 0.9, turn: 21, accel: 5, carry: 10, sails: 0.8, tough: 0.8, mass: 0.7, polar: FORE.map(([a, v]) => [a && a < 80 ? a + 5 : a, v]), words: 'Small and plain, but two men could sail her home.' },
  bark: { name: 'bark', deck: 22, wide: 1.01, tall: 1.12, deep: 0.92, draught: 2.8, places: [6.6, 2.6, -1.4, -5.2], hands: 80, prize: 16,
    lay: 13, top: 10.6, light: 11.3, heel: 0.8, turn: 16.5, accel: 7, carry: 14, sails: 1.1, tough: 1.25, mass: 1.5, polar: SQUARE(13), words: 'A plain little three-master with a deep hold.' },
  caravel: { name: 'caravel', deck: 24, wide: 1.08, tall: 1.2, deep: 0.94, draught: 2.9, places: [7.4, 3, -1.6, -6], hands: 85, prize: 16,
    lay: 6, top: 10.7, light: 10.9, heel: 0.9, turn: 17, accel: 6.5, carry: 14, sails: 1.2, tough: 1.3, mass: 1.6, words: 'A hundred years out of fashion, and handier than she looks.',
    polar: [[0, 0], [44, 0], [56, 0.58], [68, 0.75], [82, 0.88], [96, 0.96], [115, 1], [140, 0.98], [180, 0.8]] },
  halfgalley: { name: 'half-galley', deck: 19.5, wide: 0.7, tall: 0.95, deep: 0.42, draught: 1.3, places: [5.4, -5.6], hands: 110, prize: 24, oars: 4.6,
    lay: 4, top: 10.4, light: 8.4, heel: 1.15, turn: 22, accel: 4, carry: 8, sails: 0.8, tough: 0.7, mass: 0.7, words: 'Fifteen oars a side. No wind can stop her, but one good broadside will.',
    polar: [[0, 0], [42, 0], [54, 0.6], [66, 0.76], [80, 0.9], [95, 0.98], [115, 1], [140, 0.94], [180, 0.72]] },
  frigate: { name: 'light frigate', deck: 32.3, wide: 1.33, tall: 1.62, deep: 1.24, draught: 3.7, places: row(10, 12.4, -11.6), hands: 200, prize: 30, weight: 1.6,
    lay: 13, top: 14.4, light: 14, heel: 0.68, turn: 14.5, accel: 8.5, carry: 18, sails: 1.5, tough: 2.6, mass: 3.4, polar: SQUARE(13), words: 'Twenty good guns, and the legs to choose her fights.' },
  // The light and heavy sisters. all: how many guns she carries in all, where there is a lower deck too.
  corsair: { name: 'privateer brigantine', deck: 27.6, wide: 1.14, tall: 1.26, deep: 1.12, draught: 3.5, places: row(9, 9.8, -9.8), hands: 130, prize: 24, weight: 1.4,
    lay: 8, top: 12.5, light: 11.6, heel: 0.8, turn: 17, accel: 6.8, carry: 16, sails: 1.35, tough: 1.85, mass: 2, words: 'A brigantine built to fight: eighteen heavy guns, stout sides and a crowd of men. A sloop will out-turn her, but not outshoot her.',
    polar: [[0, 0], [46, 0], [58, 0.56], [69, 0.73], [79, 0.85], [94, 0.95], [115, 1], [140, 1], [160, 0.92], [180, 0.83]] },
  armed: { name: 'armed merchantman', deck: 33.4, wide: 1.36, tall: 1.6, deep: 1.32, draught: 4, places: row(12, 12.8, -12.6), hands: 190, prize: 30, weight: 1.15,
    lay: 14, top: 13.1, light: 14.8, heel: 0.63, turn: 13, accel: 9.5, carry: 20, sails: 1.55, tough: 2.2, mass: 3.6, polar: SQUARE(14), words: 'A deep hold, and twenty-four guns to keep it hers.' },
  heavy: { name: 'heavy frigate', deck: 36.4, wide: 1.48, tall: 2.3, deep: 1.32, draught: 4, places: row(11, 14, -12.6), all: 40, hands: 250, prize: 36, weight: 1.9,
    lay: 14, top: 14.9, light: 16, heel: 0.6, turn: 12.6, accel: 10, carry: 21.5, sails: 1.65, tough: 3, mass: 4.8, polar: SQUARE(14), words: 'Forty guns under a taller rig. She turns slowly, and in a blow nothing her size will catch her.' },
  treasure: { name: 'great galleon', deck: 44, wide: 1.92, tall: 3, deep: 1.5, draught: 4.5, places: row(13, 17.2, -14.4), all: 60, hands: 320, prize: 42, weight: 1.75,
    lay: 21, top: 12.4, light: 20, heel: 0.52, turn: 8.6, accel: 13, carry: 26, sails: 2, tough: 3.4, mass: 8, polar: SQUARE(21), words: 'Sixty guns round a hold full of silver. A town that sails, and about as handy.' },
  indiaman: { name: 'East Indiaman', deck: 41, wide: 1.68, tall: 2.6, deep: 1.42, draught: 4.3, places: row(10, 15.5, -13), hands: 200, all: 36, prize: 34, weight: 1.35,
    lay: 17, top: 14, light: 19, heel: 0.5, turn: 11, accel: 11, carry: 23, sails: 1.8, tough: 2.6, mass: 5.5, polar: SQUARE(17), words: 'A floating warehouse, armed like a warship.' },
  galleon: { name: 'galleon', deck: 40.8, wide: 1.8, tall: 2.8, deep: 1.45, draught: 4.4, places: row(12, 15.8, -13), hands: 250, all: 40, prize: 36, weight: 1.6,
    lay: 20, top: 12.6, light: 18.8, heel: 0.55, turn: 9.5, accel: 12, carry: 25, sails: 1.9, tough: 3, mass: 6.5, polar: SQUARE(20), words: 'Slow, high-sided, and built to carry silver.' },
  fifty: { name: 'fifty-gun ship', deck: 40.8, wide: 1.68, tall: 2.8, deep: 1.45, draught: 4.4, places: row(12, 15.8, -14), hands: 280, all: 50, prize: 42, weight: 2,
    lay: 17, top: 14.3, light: 17.8, heel: 0.5, turn: 11, accel: 11, carry: 24, sails: 1.8, tough: 3.1, mass: 6.5, polar: SQUARE(17), words: 'Fifty guns on two decks: the smallest ship with a place in the line of battle.' },
  line: { name: 'ship of the line', deck: 45.5, wide: 1.86, tall: 3.15, deep: 1.52, draught: 4.6, places: row(13, 17.8, -15.8), hands: 480, all: 70, prize: 48, weight: 2.6,
    lay: 19, top: 14.6, light: 20.2, heel: 0.45, turn: 9.5, accel: 13, carry: 27, sails: 2, tough: 3.7, mass: 9, polar: SQUARE(19), words: 'Seventy guns on two decks. Only a first-rate is stronger.' },
  // The Royal Sovereign of 1701: 53.2 m on the gundeck and 15.3 m in the beam. all: a hundred guns on three decks.
  firstrate: { name: 'first-rate', deck: 53.2, wide: 2.38, tall: 4, deep: 1.62, draught: 4.9, places: row(14, 21, -18.6), hands: 750, all: 100, prize: 60, weight: 3.3,
    lay: 22, top: 13.8, light: 21.5, heel: 0.38, turn: 7.4, accel: 16, carry: 29, sails: 2.4, tough: 5.4, mass: 14, polar: SQUARE(22), words: 'A hundred guns on three decks, and there is nothing stronger afloat. Slow, deep, and never enough hands.' },
};
/** Has she a boom to slam across in a gybe? Sloops, schooners, brigantines and ketches have; ships with square sails and lateens have none. As drawn in ship.js. */
export const boomed = (s) => ['tradesloop', 'sloop', 'jamaica', 'privateer', 'warsloop', 'schooner', 'brigantine', 'corsair', 'ketch'].includes(s?.type ?? 'sloop');
export const SLOOPS = ['tradesloop', 'sloop', 'jamaica', 'privateer', 'warsloop'], isSloop = (t) => SLOOPS.includes(t);
/** What a new captain begins with, and what is waiting at the jetty for one who has lost everything. */
export const STARTER = { type: 'tradesloop', kind: 'sloop', battery: 3, hold: 60, trim: 1, base: 260, sweet: 0 };
const stumps = new Map();
/** How a ship of this type sails under a jury mast: slow, and a long way off the wind. All else about her is the same. */
export function underJury(T) { if (!stumps.has(T)) { const J = TWEAKS.jury, lay = Math.max(J.lay, T.lay + J.worse), off = lay - T.lay; stumps.set(T, { ...T, lay, top: T.top * J.speed, polar: T.polar.map(([a, v]) => [a && a + off, v]) }); } return stumps.get(T); }
/** Her type, as she sails now. */
export const typeOf = (s) => { const T = TYPES[s?.type] ?? TYPES.sloop; return s?.rig?.mast === 'jury' ? underJury(T) : T; };
/** Every gun she carries, on both sides and both decks. This is the figure shown to the captain. */
export const gunsOf = (s) => { const T = typeOf(s), b = s?.battery ?? T.places.length; return T.all ? Math.round(T.all * b / T.places.length) : b * 2; };
export const gunsWord = (s) => { const n = gunsOf(s); return `${n || 'no'} ${n === 1 ? 'gun' : 'guns'}`; };
/** How long she is beside the sloop. */
export const longOf = (s) => typeOf(s).deck / TYPES.sloop.deck;
/** The words for what she is: "a brigantine", "an old sloop". */
export const callIt = (s) => (s?.type === 'galley' ? 'three-masted ship' : typeOf(s).name);
/** The same with its a or an. */
export const aShip = (s) => `${/^[aeiou]/i.test(callIt(s)) ? 'an' : 'a'} ${callIt(s)}`;
/** The most hands she was built to carry, as pirates crowd a ship (hands above; where the figures come from is in ../BRIEF.md). A trader sails with far fewer. */
export const fullOf = (s) => typeOf(s).hands;
/** How well manned she is, 0 to 1. */
export const manned = (s) => Math.min(1, s.crew / fullOf(s));
/** Hands at which a ship is in a bad way: n for a small ship, and more for one that set out with hundreds (company: what she set out with). */
export const few = (s, n) => n * Math.max(1, (s.company ?? 0) / 100);
/** Figures to show on her deck, in eighths of a full crew. */
export const heads = (s) => (s.crew <= 4 ? 0 : Math.min(8, Math.ceil((s.crew - 4) / (fullOf(s) - 4) * 8)));
