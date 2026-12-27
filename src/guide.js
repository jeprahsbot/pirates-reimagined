// The sailing guide: what each ship likes, worked out from the same rules she sails by, and a few words of advice. No page code in here.
import { targetSpeed } from './sailing.js';
import { TYPES, underJury } from './types.js';
const rad = Math.PI / 180, cache = new Map();
/** Her best angles in a given wind. up: closest worth steering; made: knots gained to windward; fast: her fastest point; down: the best angle for getting to leeward. jury: she is under a jury mast. */
export function best(type, wind = 14, jury = false) {
  const key = `${type} ${Math.round(wind)}${jury ? ' jury' : ''}`; if (cache.has(key)) return cache.get(key); const whole = TYPES[type] ?? TYPES.sloop, T = jury ? underJury(whole) : whole, o = { up: 0, made: 0, upSpeed: 0, fast: 0, top: 0, down: 180, lee: 0 }, w = Math.max(4, Math.round(wind)), p = jury ? 0.2 : w <= 18 ? 1 : w <= 25 ? 0.8 : w <= 33 ? 0.5 : 0.25;
  for (let a = 34; a <= 180; a++) { const v = targetSpeed(a, w, p, T), g = v * Math.cos(a * rad); if (a >= 38 + T.lay && g > o.made) Object.assign(o, { up: a, made: g, upSpeed: v }); if (v > o.top) Object.assign(o, { fast: a, top: v }); if (-g > o.lee) Object.assign(o, { down: a, lee: -g }); } cache.set(key, o); return o;
}
/** The most wind she likes under each sail: more and she is no faster, or something may break. */
export const carries = (type) => [[1, 'Full', 0.8, 18], [0.8, 'Battle', 0.5, 25], [0.5, 'Reefed', 0.25, 33]].map(([p, name, less, safe]) => { let w = 8; while (w < safe && targetSpeed(90, w + 1, p, TYPES[type]) >= targetSpeed(90, w + 1, less, TYPES[type])) w++; return [name, w]; });
const FORE = 'Her sails run fore and aft, so she points high.', SQ = 'Her square sails push best from behind.';
const TACK = 'To tack, build up speed close-hauled, then put the wheel hard over and hold it. She should swing through before she stops.', WEAR = 'Do not tack her unless she is moving well. If she sticks, turn her stern through the wind instead: longer, but it never fails.';
export const TIPS = {
  tradesloop: ['One mast, a big gaff mainsail and headsails.', `${FORE} But she is slow, so choose small, laden ships and come up on them quietly.`, TACK, 'With six guns you will not win a gun duel. Keep your guns in, lay alongside and board.'],
  sloop: ['One tall raked mast, a big gaff mainsail and headsails.', `${FORE} Beat to windward and square-riggers cannot follow you.`, TACK, 'Stay to windward, cross her bow or stern to rake her, and keep turning.'],
  jamaica: ['One mast, raked hard back, on a light and narrow hull.', `${FORE} She heels early, so shorten sail sooner than you would in a Bermuda sloop.`, TACK, 'Use her speed. Rake, turn away, load, and come back. Do not trade broadsides: she is lightly built.'],
  privateer: ['One very tall mast on a long, strong hull.', `${FORE} She turns a little slower than a small sloop, so begin your turns early.`, TACK, 'Sixteen guns will beat most ships her size. Keep to windward and let the crew load.'],
  warsloop: ['One very tall mast and twenty guns.', `${FORE} She stands up to more wind than any other sloop.`, TACK, 'A light frigate has as many guns, but heavier ones, and a stronger hull. Beat her by staying to windward of her and raking, never side by side.'],
  schooner: ['Two raked masts with a gaff sail on each.', `${FORE} Hardly anything beats her to windward, but straight before the wind she is dull: keep the wind on one side.`, TACK, 'Lightly built. Run rings round your enemy, and leave whenever you like, to windward.'],
  brigantine: ['Two masts: square sails on the foremast, a gaff mainsail aft.', `${SQ} She is hard work to windward, and pinching her stops her dead. Let her fall off, keep her moving, and be patient.`, WEAR, 'Come down on your enemy from windward with the wind behind you. Fourteen guns reward a steady hand.'],
  ketch: ['A tall mast and a short one behind it.', 'She is steady and easy, and never fast. She points a little lower than a sloop.', TACK, 'She has hardly any guns. Use her to carry cargo, and stay near your friends.'],
  bark: ['Three small masts, square-rigged.', `${SQ} Plan ahead, so that your next port lies to leeward.`, WEAR, 'A cargo ship. Run for a harbour if you are chased.'],
  caravel: ['Four masts, with slanting lateen sails aft.', 'Her lateen sails help her point higher than other old ships, and her square ones help downwind. She is good at everything and best at nothing.', TACK, 'Keep the range open and pick your moment.'],
  halfgalley: ['Two lateen sails, and fifteen oars a side.', 'Her oars take her straight into the wind at about four and a half knots. In a calm nobody can catch her.', 'Tacking is no trouble: she rows herself round.', 'Come at your enemy from dead to windward, where they cannot follow, and board. Never lie under a broadside.'],
  galley: ['Three masts, square-rigged.', `${SQ} She needs a long way to turn and to stop. Never sail her close to the wind near the land.`, WEAR, 'Hold a steady course and let her guns work. Turn early to bring the other side to bear.'],
  frigate: ['Three masts, square-rigged, long and low.', `${SQ} She is very fast with the wind on her quarter.`, WEAR, 'Choose your fights. Get upwind first, then come down fast and fire at close range.'],
  corsair: ['Two masts, like any brigantine, on a longer hull.', `${SQ} She points a shade higher than a trading brigantine, but do not pinch her.`, WEAR, 'Eighteen guns and a crowd of men: fire once at close range, then board.'],
  armed: ['Three masts, square-rigged, with a deep hold.', `${SQ} Laden, she needs a long way to gather speed.`, WEAR, 'She carries cargo and fights for it. Keep small ships off your stern, and let your broadside do the talking.'],
  heavy: ['Three masts, taller than a light frigate’s, to drive a heavier hull.', `${SQ} In light airs she is dull. Give her a fresh wind and she flies.`, WEAR, 'Forty guns on two decks. She turns slowly and needs deep water and many hands, so choose your place, and finish it in two broadsides.'],
  treasure: ['Three masts, and a stern like a church.', `${SQ} To windward she hardly moves at all. Wait for a fair wind.`, WEAR, 'Sixty guns. Few will come near you by choice. Those that do will try your stern, so keep friends there.'],
  indiaman: ['Three tall masts on a huge hull.', `${SQ} She takes a long time to gather way, so do not waste it.`, WEAR, 'Her hull is thick. Stand your ground and let smaller ships tire of it.'],
  galleon: ['Three masts and a high stern that catches the wind.', `${SQ} To windward she barely moves. Wait for a fair wind, or find another way round.`, WEAR, 'Let them come to you. Forty guns settle most quarrels.'],
  fifty: ['Three masts and two decks of guns.', `${SQ} Slow to turn, and slow to stop.`, WEAR, 'One full broadside at close range is worth ten far off. Wait for it.'],
  line: ['Three great masts and seventy guns.', `${SQ} She turns more slowly than anything else afloat, so think two turns ahead.`, WEAR, 'Hardly anything can stand beside her. Keep quicker ships off your stern.'],
  firstrate: ['Three great masts, three decks, and a hundred guns.', `${SQ} Nothing afloat turns more slowly, and in light airs she hardly moves. Think three turns ahead, and keep to deep water.`, WEAR, 'One broadside settles most things. She wants hundreds of hands, and her stern is as open as anybody else’s: never let them get behind you.'],
};
/** The page for one ship. s: a real one, for her own character. */
export function pageFor(type, wind = 14) {
  const b = best(type, wind), c = carries(type), [rig, how, turn, fight] = TIPS[type], lee = b.down > 172 ? 'Straight before the wind is as good as any way to go downwind.' : `To go downwind, steer ${b.down}° off the wind, not straight before it.`;
  return { rig, facts: [['Closest worth steering', `${b.up}° off the wind`], ['Gains to windward', `${b.made.toFixed(1)} knots`], ['Fastest', `${b.fast}° off the wind, ${b.top.toFixed(1)} knots`], ['Full sail', `up to ${c[0][1]} knots of wind`], ['Battle sail', `up to ${c[1][1]} knots`], ['Reefed', `up to ${c[2][1]} knots`]], how, lee, turn, fight };
}
