// The chart divided into squares, each with a name: you go from one to the next, and the game brings out the waters there. No drawing in here.
import { CHART, at, offing } from './chart.js';
import { PLACES } from './places.js';
export const ACROSS = 8, DOWN = 6, WIDE = CHART.wide / ACROSS, HIGH = CHART.high / DOWN;
const NAMES = [ // west to east, then the next row south. null: nothing but land
  null, 'Mississippi Mouths', 'Pensacola Coast', 'Carolina Coast', 'The Gulf Stream', 'Bermuda Road', 'Horse Latitudes', 'Open Atlantic',
  'Western Gulf', 'Middle Gulf', 'Eastern Gulf', 'Florida Coast', 'The Bahamas', 'Sargasso Edge', 'Sargasso Sea', 'Western Ocean',
  'Tampico Coast', 'Campeche Bank', 'Yucatán Channel', 'Havana', 'Old Bahama Channel', 'Turks Islands', 'North of San Juan', 'Trade Wind Sea',
  'Veracruz', 'Bay of Campeche', 'Gulf of Honduras', 'Cayman Islands', 'Jamaica', 'Hispaniola', 'Puerto Rico', 'Leeward Islands',
  null, null, 'Miskito Coast', 'Old Providence', 'Middle Caribbean', 'Dutch Islands', 'Aves Island', 'Windward Islands',
  null, null, null, 'Portobelo Coast', 'Cartagena Coast', 'Gulf of Venezuela', 'Caracas Coast', 'Trinidad'];
export const SQUARES = NAMES.map((name, n) => { const i = n % ACROSS, j = Math.floor(n / ACROSS); return { n, i, j, name, x: i * WIDE, y: j * HIGH, ports: [] }; });
/** The square that a point of the chart lies in. */
export const squareAt = (x, y) => SQUARES[Math.max(0, Math.min(DOWN - 1, Math.floor(y / HIGH))) * ACROSS + Math.max(0, Math.min(ACROSS - 1, Math.floor(x / WIDE)))];
for (const p of PLACES) { const q = squareAt(...at(p.lat, p.lon)); q.ports.push(p); }
/** Where the crew take her when you choose a square: open water, as near its middle as there is any. */
export function middle(q) { let best = null, d = 1e9; for (let a = 1; a < 12; a++) for (let b = 1; b < 12; b++) { const x = q.x + a / 12 * WIDE, y = q.y + b / 12 * HIGH, o = offing(x, y), e = Math.hypot(a - 6, b - 6); if (o && o[0] === x && o[1] === y && e < d) { d = e; best = o; } } return best; }
/** The square over the edge from (x, y), if she sails that way: bear is the bearing on the chart. Where that is all land, the nearest to it. null if she would leave the chart. */
export function nextSquare(x, y, bear) {
  const q = squareAt(x, y); for (const off of [0, 45, -45]) { const a = (bear + off) * Math.PI / 180, k = Math.round(Math.atan2(Math.sin(a), Math.cos(a)) / (Math.PI / 4)) * Math.PI / 4, i = q.i + Math.round(Math.sin(k)), j = q.j - Math.round(Math.cos(k)); if (i < 0 || j < 0 || i >= ACROSS || j >= DOWN) continue; const s = SQUARES[j * ACROSS + i]; if (s.name) return s; } return null;
}
/** The port whose waters she comes to in a square: the nearest great one, or the nearest of any. */
export function landfallIn(q, x, y) { const far = (p) => { const [a, b] = at(p.lat, p.lon); return Math.hypot(a - x, b - y); }, near = (l) => l.reduce((m, p) => (!m || far(p) < far(m) ? p : m), null); return near(q.ports.filter((p) => p.big)) ?? near(q.ports); }
/** The square's name as it goes in a sentence. */
export const into = (q) => (/^(The|Havana|Hispaniola|Jamaica|Puerto Rico|Trinidad|Veracruz|North of|Old Providence|Aves)/.test(q.name) ? q.name.replace(/^The/, 'the').replace(/^North/, 'the sea north') : `the ${q.name}`);
