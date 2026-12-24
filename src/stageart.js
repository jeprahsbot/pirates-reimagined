// Eight small pictures of a careening, drawn as SVG: the ship seen end-on, the beach to the right, and the height of the tide.
const INK = '#221a14', SEA = '#4f8a94', SAND = '#dcc28a', WOOD = '#8a5a30', BRASS = '#c8963e', RED = '#a8281f', WEED = '#4d7a46';
/** lean: degrees she is over; x, y: her keel; sea: the level of the water; weed: [left side foul, right side foul]. */
const pic = ({ lean = 0, x = 50, y = 48, sea = 40, weed = [1, 1], more = '', under = '' }) => {
  const side = (q, foul) => `<path d="M0 0 Q${q * 17} -2 ${q * 17} -16" fill="none" stroke="${foul ? WEED : BRASS}" stroke-width="3"/>`;
  return `<svg viewBox="0 0 120 64" aria-hidden="true"><rect width="120" height="64" fill="#e9dcb8"/><rect y="${sea}" width="120" height="${64 - sea}" fill="${SEA}"/><path d="M34 64 L62 50 L120 34 V64Z" fill="${SAND}"/>${under}<g transform="translate(${x} ${y}) rotate(${lean})" stroke-linecap="round"><path d="M0 0 Q-17 -2 -17 -17 H17 Q17 -2 0 0Z" fill="${WOOD}" stroke="${INK}" stroke-width="1.3"/>${side(-1, weed[0])}${side(1, weed[1])}<path d="M0 -17 V-43 M-11 -34 H11" stroke="${INK}" stroke-width="2.2"/></g>${more}</svg>`;
};
const man = (x, y, arm = -1) => `<g stroke="${INK}" stroke-width="1.8" stroke-linecap="round"><circle cx="${x}" cy="${y - 11}" r="2.3" fill="${INK}"/><path d="M${x} ${y - 8} V${y - 4} L${x - 2} ${y} M${x} ${y - 4} L${x + 2} ${y} M${x} ${y - 7} L${x + arm * 5} ${y - 9}"/></g>`;
const gun = (x, y) => `<g><path d="M${x - 7} ${y - 6} L${x + 5} ${y - 4} V${y - 1} L${x - 7} ${y - 3}Z" fill="${INK}"/><circle cx="${x}" cy="${y}" r="2" fill="${WOOD}" stroke="${INK}"/></g>`;
const rope = (a, b, c, d) => `<path d="M${a} ${b} L${c} ${d}" stroke="${INK}" stroke-width="1.1" fill="none"/>`, tide = (y, up) => `<path d="M14 ${up ? y + 13 : y - 13} V${y} m-4 ${up ? 5 : -5} l4 ${up ? -5 : 5} l4 ${up ? 5 : -5}" stroke="${RED}" stroke-width="2.4" fill="none"/>`;
const over = (l) => (l > 0 ? { x: 66, y: 50, lean: 58 } : { x: 74, y: 47, lean: -58 });
export const STAGE_ART = [
  pic({ x: 44, y: 50, sea: 38, more: rope(56, 36, 92, 36) + man(92, 42) + man(102, 39) }),
  pic({ x: 56, y: 50, sea: 38, more: gun(88, 43) + gun(106, 38) + man(97, 41) }),
  pic({ x: 58, y: 51, sea: 42, more: tide(46, false) }),
  pic({ ...over(1), sea: 56, more: rope(102, 27, 108, 38) + man(110, 38) }),
  pic({ ...over(1), sea: 56, weed: [0, 1], more: man(45, 57, 1) + `<path d="M50 48 l5 -4" stroke="${RED}" stroke-width="2.4"/>` }),
  pic({ x: 58, y: 51, sea: 40, weed: [0, 1], more: tide(44, false) }),
  pic({ ...over(-1), sea: 56, weed: [0, 0], more: man(97, 43) + `<path d="M92 34 l-5 -3" stroke="${RED}" stroke-width="2.4"/>` }),
  pic({ x: 44, y: 46, sea: 34, weed: [0, 0], more: tide(26, true) + rope(30, 34, 10, 40) }),
];
