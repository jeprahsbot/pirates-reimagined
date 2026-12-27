// Rum for the crew: casks bought in port and served out at sea. No drawing in here.
import { TWEAKS } from './tweaks.js';
const R = TWEAKS.rum, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** casks: aboard for the crew; last: the day of the last round; habit: how used to it they have become. */
export const newGrog = () => ({ casks: 0, last: -99, habit: 0 });
export function readGrog(d, num) { const q = d && typeof d === 'object' ? d : {}; return { casks: Math.round(num(q.casks, 0, 999, 0)), last: num(q.last, -99, 1e6, -99), habit: num(q.habit, 0, 20, 0) }; }
/** Casks for one round, casks there is room for, and rounds left, with any rum in the hold counted in. */
export const round = (crew) => Math.max(1, Math.ceil(crew / R.men)), roomIn = (S, crew) => Math.max(0, round(crew) * R.most - S.grog.casks);
export const casksIn = (S, s) => S.grog.casks + Math.floor(s.cargo?.rum ?? 0) * R.ton, rounds = (S, s) => Math.floor(casksIn(S, s) / round(s.crew));
/** Days to leave between rounds: by then they have forgotten the last one, and it cheers them as much as ever. */
export const every = Math.ceil(1 / R.fade);
/** Tons of rum to hold back at a store, so that the crew's own supply can be made up to the full. */
export const keepBack = (S, s) => Math.ceil(roomIn(S, s.crew) / R.ton);
/** What a trip of so many days asks for, a round every few days: { rounds, casks }. */
export const forTrip = (days, crew) => { const n = Math.ceil(days / every); return { rounds: n, casks: n * round(crew) }; };
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'], casks = (n) => `${n} ${n === 1 ? 'cask' : 'casks'}`;
/** The ration, in words. */
export const ration = (crew) => `A round for your ${crew} hands takes ${casks(round(crew))}, and one every ${NUM[every] ?? every} days does them the most good.`;
const habitNow = (S, day) => Math.max(0, S.grog.habit - R.fade * Math.max(0, day - S.grog.last));
/** Why there can be no round just now, or null. */
export const dry = (S, s, day) => (day - S.grog.last < 1 ? 'They have had their rum today, Captain. Tomorrow.' : rounds(S, s) < 1 ? 'There is not enough rum aboard for all hands. The taverns sell it by the cask.' : null);
export function buy(S, purse, n) { const cost = n * R.price; if (n < 1 || purse.silver < cost) return false; purse.silver -= cost; S.grog.casks += n; return true; }
/** One round for all hands. Returns how much it cheered them, the casks drunk, and the tons broached from the cargo. */
export function serve(S, s, day) {
  if (dry(S, s, day)) return null; const G = S.grog, n = round(s.crew), tons = Math.max(0, Math.ceil((n - G.casks) / R.ton)), h = habitNow(S, day); if (tons) { s.cargo.rum -= tons; G.casks += tons * R.ton; }
  G.casks -= n; const was = s.morale; s.morale = clamp(was + Math.max(R.least, R.cheer - R.dull * h), 0, 100); G.last = day; G.habit = h + 1; return { up: s.morale - was, n, tons, used: h >= 2 };
}
