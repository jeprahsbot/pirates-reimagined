// Getting away from a ship that is after you: a clear lead held for a while, or the open sea beyond the edge of the board. No drawing in here.
import { night } from './hours.js';
import { TWEAKS } from './tweaks.js';
import { typeOf } from './types.js';
export const FLEE = { length: 20, ...TWEAKS.escape }; // length: metres to a boat length
const rad = Math.PI / 180, O = TWEAKS.escape.odds;
/** Roughly how fast she goes in an ordinary wind, as she is: damaged, foul or deep laden. rig: how whole her rig is, 0 to 100. */
export const paceOf = (s, rig = 100) => typeOf(s).top * Math.min(1, 0.4 + 0.6 * O.wind / typeOf(s).light) * (0.5 + rig / 200) * (0.7 + 0.3 * (s.hull ?? 100) / 100) * (1 - 0.1 * (s.laden ?? 0)) * (1 - 0.0015 * (s.weed ?? 0));
/** Your chance in a hundred of outrunning her when you meet on the chart. line: your ships, each { s, rig }; the slowest decides. dark: 0 to 1. */
export function runOdds(line, her, dark = 0) {
  const slow = line.map((q) => ({ ...q, v: paceOf(q.s, q.rig) })).sort((a, b) => a.v - b.v)[0], lay = Math.max(...line.map((q) => typeOf(q.s).lay));
  return Math.max(O.least, Math.min(O.most, Math.round((O.even + (slow.v / paceOf(her) - 1) * O.pace + (typeOf(her).lay - lay) * O.point + dark * O.dark) / 5) * 5));
}
/** How far ahead you must be: less in the dark, and less again with your lanterns out. */
export const leadNow = () => FLEE.lead * night.seen;
export const newFlight = () => ({ t: 0, gone: 0 });
/** Is this ship after you? A frightened trader is not, nor one that is running herself. */
export const after = (s) => !(s.gone || s.comrade || s.nobody || s.away || s.taken || s.struck || s.anchored || !s.mind || s.mind.calm || s.mind.mate || s.mind.plan === 'run' || (s.mind.trader && !s.mind.bold));
/** Metres of water between her and the edge, on the heading she is steering. */
export function toEdge(s, half) { const u = Math.sin(s.heading * rad), v = -Math.cos(s.heading * rad), a = u > 0 ? (half - s.x) / u : u < 0 ? (-half - s.x) / u : 1e9, b = v > 0 ? (half - s.z) / v : v < 0 ? (-half - s.z) / v : 1e9; return Math.max(0, Math.min(a, b)); }
/** One step. l: the ships about; half: half the board. Returns { by, lead, left, edge, show } and end: 'lead' or 'edge' when she has got away; null with nobody after her. */
export function stepFlight(F, you, l, half, dt) {
  const by = l.filter(after); if (!by.length || you.gone || you.struck) { F.t = F.gone = 0; return null; }
  const near = by.map((s) => ({ s, d: Math.hypot(s.x - you.x, s.z - you.z) })).sort((a, b) => a.d - b.d)[0], held = !!you.board, off = Math.abs(((Math.atan2(near.s.x - you.x, you.z - near.s.z) / rad - you.heading) % 360 + 540) % 360 - 180);
  F.t = near.d >= leadNow() && !held ? F.t + dt : 0; F.gone = near.d > FLEE.show && off > 80 ? 3 : Math.max(0, F.gone - dt); const e = Math.max(Math.abs(you.x), Math.abs(you.z));
  return { by, lead: near.d, left: Math.max(0, FLEE.hold - F.t), edge: toEdge(you, half - FLEE.edge), show: !held && !you.moored && F.gone > 0, end: held ? null : F.t >= FLEE.hold ? 'lead' : e > half - FLEE.edge && !you.moored && !you.ground ? 'edge' : null };
}
/** A ship you are chasing gets away by the same rule: she is at the edge, running, and nobody has hold of her. */
export const slips = (s, you, half) => !!s.mind?.trader && !s.mind.calm && !s.mind.bold && !s.anchored && !s.gone && !s.struck && !s.taken && !you.board && Math.max(Math.abs(s.x), Math.abs(s.z)) > half - FLEE.edge - 15 && Math.hypot(s.x - you.x, s.z - you.z) > 60;
/** What the line on the screen says. */
export function leadSays(r) {
  const n = Math.floor(r.lead / FLEE.length), sea = r.edge < 900 ? ` Open sea ${Math.round(r.edge / 10) * 10} m ahead.` : ''; return r.lead >= leadNow() ? `Lead ${n} boat lengths. Hold it ${Math.ceil(r.left)} ${Math.ceil(r.left) === 1 ? 'second' : 'seconds'} more.${sea}` : `Lead ${n} boat lengths. ${Math.ceil(leadNow() / FLEE.length)} will lose her.${sea}`;
}
/** She gives it up. */
export function shake(s) { Object.assign(s.mind, { calm: true, plan: 'cruise', way: null, look: 0, warned: false, wary: 0, parley: false, safe: 0 }); if (!s.mind.trader) s.mind.freed = true; s.shaken = true; s.guns.out = false; }
