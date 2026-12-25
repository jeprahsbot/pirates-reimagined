// Shapes and angles for the rules. No drawing, no game code. x east, y north, metres; headings in compass degrees.
export const RAD = Math.PI / 180;
export const wrap180 = (a) => ((a + 180) % 360 + 360) % 360 - 180;
export const wrap360 = (a) => (a % 360 + 360) % 360;
export const ahead = (h) => [Math.sin(h * RAD), Math.cos(h * RAD)];
export const abeam = (h) => [Math.cos(h * RAD), -Math.sin(h * RAD)]; // to starboard
const SHAPE = [[0, 0.5], [0.27, 0.27], [0.46, 0.02], [0.48, -0.2], [0.36, -0.5], [-0.36, -0.5], [-0.48, -0.2], [-0.46, 0.02], [-0.27, 0.27]];
/** The hull as a polygon. */
export function hull(b) { const [fx, fy] = ahead(b.hdg), [sx, sy] = abeam(b.hdg); return SHAPE.map(([s, f]) => [b.x + sx * s * b.beam + fx * f * b.len, b.y + sy * s * b.beam + fy * f * b.len]); }
const seg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); };
const inside = (P, x, y) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c > 0) s++; else if (c < 0) s--; } return Math.abs(s) === P.length; };
export function pointGap(P, x, y) { if (inside(P, x, y)) return 0; let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, seg(x, y, P[i], P[(i + 1) % P.length])); return m; }
/** Clear water between two hulls, 0 if they touch. */
export function hullGap(a, b) { const far = Math.hypot(a.x - b.x, a.y - b.y) - (a.len + b.len) / 2; if (far > 12) return far; // no need to be exact so far off
  const P = hull(a), Q = hull(b); let m = 1e9; for (const [x, y] of P) m = Math.min(m, pointGap(Q, x, y)); for (const [x, y] of Q) m = Math.min(m, pointGap(P, x, y)); return m; }
