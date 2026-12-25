// The way round a mark, as a line of points on the map: come in on the proper side, sweep round, go out. Shared by the water and the maps.
import { RAD, wrap180 } from './geometry.js';
export function roundArrow(l, m, R) { const k = l.side === 'starboard' ? -1 : 1, u = (h) => [Math.sin(h * RAD), Math.cos(h * RAD)], at = (h, r = R) => [m.x + u(h)[0] * r, m.y + u(h)[1] * r], go = ([x, y], h, r) => [x + u(h)[0] * r, y + u(h)[1] * r], turn = l.full - 180, a0 = l.dir + 90 * k, pts = [go(at(a0), l.dir, -2.2 * R)];
  if (turn > 0) { const n = Math.max(2, Math.ceil(turn / 9)); for (let i = 0; i <= n; i++) pts.push(at(a0 - k * turn * i / n)); pts.push(go(pts.at(-1), l.out, 1.7 * R)); }
  else { const c = at(a0 - k * turn / 2), a = pts[0], z = go(c, l.out, 2.2 * R); for (let i = 1; i <= 12; i++) { const t = i / 12, s = 1 - t; pts.push([s * s * a[0] + 2 * s * t * c[0] + t * t * z[0], s * s * a[1] + 2 * s * t * c[1] + t * t * z[1]]); } }
  return pts; }
/** An arrow head at the end of a line. */
export function head(pts, size) { const [x, y] = pts.at(-1), [a, b] = pts.at(-2), d = Math.hypot(x - a, y - b) || 1, u = (x - a) / d, v = (y - b) / d; return [[x + u * size, y + v * size], [x - v * size * 0.62, y + u * size * 0.62], [x + v * size * 0.62, y - u * size * 0.62]]; }
/** Up-and-down courses have two marks, both left to port. */
export function legArrow(race, i) { const l = race.legs[i]; if (!l || l.to === 'finish') return null; const w = race.course.wind, up = l.to === 'W'; return { m: race.mark(l.to), l: { side: 'port', dir: up ? w : w + 180, out: up ? w + 180 : w, full: 360 } }; }
