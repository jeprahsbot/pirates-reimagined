// Solid hulls and ramming. Each hull is a row of circles that follows her real outline. No drawing in here.
import { clamp } from './sailing.js';
import { FALL } from './guns.js';
import { YARD } from './yard.js';
import { TYPES, longOf, typeOf } from './types.js';
const iron = (s) => !!(s.ramBow || s.fit?.ram);
const rad = Math.PI / 180, SHAPE = [[-8.7, 0.5], [-7.2, 1.35], [-5.4, 2.4], [-3, 2.95], [-0.5, 3.15], [2, 3.05], [4.4, 2.8], [6.6, 2.5], [8.4, 2.1]]; // distance aft, half width, for the sloop
const SHAPES = Object.fromEntries(Object.entries(TYPES).map(([k, T]) => { // the others are longer rows of the same kind, with no gap a bow could slip through
  const L = T.deck / TYPES.sloop.deck, n = Math.max(9, Math.round(9 * L / T.wide)), at = (z) => { let i = 1; while (i < SHAPE.length - 1 && SHAPE[i][0] < z) i++; const [a, p] = SHAPE[i - 1], [b, q] = SHAPE[i]; return p + (q - p) * (z - a) / (b - a); };
  return [k, k === 'sloop' ? SHAPE : Array.from({ length: n }, (_, i) => { const z = -8.7 + 17.1 * i / (n - 1); return [z * L, at(z) * T.wide]; })]; })), shapeOf = (s) => SHAPES[s.type] ?? SHAPE;
export const RAM = { least: 1.3, force: 0.42, rest: 1.2 };
const dir = (s) => [Math.sin(s.heading * rad), -Math.cos(s.heading * rad)];
/** Where two hulls overlap most: depth, the direction that parts them (from b towards a), the place, and how far aft on each. */
export function touching(a, b) {
  if (Math.hypot(a.x - b.x, a.z - b.z) > 10.5 * (longOf(a) + longOf(b))) return null; const [ax, az] = dir(a), [bx, bz] = dir(b); let best = null;
  for (const [i, r] of shapeOf(a)) for (const [j, q] of shapeOf(b)) {
    const px = a.x - ax * i, pz = a.z - az * i, ox = b.x - bx * j, oz = b.z - bz * j, dx = px - ox, dz = pz - oz, d = Math.hypot(dx, dz) || 0.001, depth = r + q - d;
    if (depth > 0 && (!best || depth > best.depth)) best = { depth, nx: dx / d, nz: dz / d, x: ox + dx / d * q, z: oz + dz / d * q, za: i, zb: j };
  }
  return best;
}
const across = (s, x, z) => { const h = s.heading * rad; return (x - s.x) * Math.cos(h) + (z - s.z) * Math.sin(h); };
export function collide(a, b, dt, env) {
  a.bump = Math.max(0, (a.bump ?? 0) - dt); let first = null; const A = typeOf(a), B = typeOf(b), ma = 2 * B.mass / (A.mass + B.mass), mb = 2 - ma; // the heavier ship gives way less
  for (let k = 0; k < 6; k++) { const c = touching(a, b); if (!c) break; first ??= c; const ka = 0.7 * ma, kb = Math.max(0.32 * mb, 1.02 - ka); a.x += c.nx * c.depth * ka; a.z += c.nz * c.depth * ka; b.x -= c.nx * c.depth * kb; b.z -= c.nz * c.depth * kb; }
  if (!first) return null;
  const c = first, [ax, az] = dir(a), [bx, bz] = dir(b), into = -(ax * c.nx + az * c.nz), closing = -((ax * a.speed + a.vx - bx * b.speed - b.vx) * c.nx + (az * a.speed + a.vz - bz * b.speed - b.vz) * c.nz);
  if (closing <= 0) return null;
  const twist = (s, z, sx, sz) => { const h = s.heading * rad; s.turn = clamp(s.turn - z * (sx * Math.cos(h) + sz * Math.sin(h)) * closing * 0.22, -26, 26); };
  const intoB = bx * c.nx + bz * c.nz; a.speed -= closing * Math.max(0, into) * Math.min(1, 0.8 * ma); if (b.rig) b.speed -= closing * Math.max(0, intoB) * Math.min(1, 0.8 * mb); a.vx += c.nx * closing * 0.2 * ma; a.vz += c.nz * closing * 0.2 * ma; b.vx -= c.nx * closing * 0.38 * mb; b.vz -= c.nz * closing * 0.38 * mb; if (closing > 0.6) { twist(a, c.za, c.nx, c.nz); twist(b, c.zb, -c.nx, -c.nz); }
  if (closing < RAM.least || a.bump > 0) return null; a.bump = RAM.rest;
  // the stem is the strongest part of a ship and the side is the weakest, so a square hit hurts the other ship most
  const ramA = c.za < -6.5 * longOf(a) && into > 0.5, ramB = !ramA && c.zb < -6.5 * longOf(b) && (bx * c.nx + bz * c.nz) > 0.5 && b.speed > 1, blow = closing * closing * RAM.force * (0.7 + env.rng() * 0.6);
  const hurtB = blow * (ramA ? (c.zb < -6.5 * longOf(b) ? 0.7 : 1) * (iron(a) ? YARD.hit : 1) : ramB ? 0.35 : 0.3) * Math.sqrt(A.mass) / B.tough, hurtA = blow * (ramB ? 1 : ramA ? 0.35 : 0.3) * Math.sqrt(B.mass) / A.tough;
  a.hull = Math.max(ramB ? 0 : 8, a.hull - hurtA); b.hull = Math.max(ramB ? 8 : 0, b.hull - hurtB); a.crew = clamp(a.crew - closing * (ramB ? 0.9 : 0.1), 0, 900); b.crew = clamp(b.crew - closing * (ramA ? 0.9 : 0.3), 0, 900);
  const e = { type: 'ram', closing, x: c.x, z: c.z, za: c.za, zb: c.zb, xa: across(a, c.x, c.z), xb: across(b, c.x, c.z), hurtA, hurtB, ramA, ramB, sprit: false, lost: false, fell: null, down: null };
  if (ramB && b.rig?.sprit && !iron(b)) { b.rig.sprit = false; e.lost = true; }
  if (ramA && a.rig.sprit && !iron(a)) { // the price of ramming; a ship built for it (iron) keeps hers
    a.rig.sprit = false; e.sprit = true; }
  const jolt = (t) => { // the shock runs up the mast
    if (!t.mast) return null; t.strain += closing * 0.3; if (env.rng() < FALL.mast * t.strain) { t.mast = t.topmast = false; t.rigging = Math.min(t.rigging, 8); return 'mast'; }
    if (t.topmast && env.rng() < FALL.topmast * t.strain) { t.topmast = false; t.rigging = Math.min(t.rigging, 60); return 'topmast'; } return null;
  };
  e.fell = jolt(b); if (ramB) e.down = jolt(a);
  return e;
}
/** A ship under way that has been shoved carries a little of it, and soon loses it. */
export function shove(s, dt) { const k = 0.5144 * 3 * dt, e = 1 - Math.min(1, dt * 0.9); s.x += s.vx * k; s.z += s.vz * k; s.vx *= e; s.vz *= e; }
/** A moored ship that has been shoved slides, swings and is drawn back to her anchor. */
export function drift(b, dt) {
  const k = 0.5144 * 3 * dt; b.x += b.vx * k + (b.x0 - b.x) * dt * 0.06; b.z += b.vz * k + (b.z0 - b.z) * dt * 0.06; b.heading += b.turn * dt;
  const e = 1 - Math.min(1, dt * 0.7); b.vx *= e; b.vz *= e; b.turn *= e;
}
/** Metres of open water between two hulls (0 when they touch). */
export function gap(a, b) {
  const [ax, az] = dir(a), [bx, bz] = dir(b); let least = 1e9;
  for (const [i, r] of shapeOf(a)) for (const [j, q] of shapeOf(b)) least = Math.min(least, Math.hypot(a.x - ax * i - b.x + bx * j, a.z - az * i - b.z + bz * j) - r - q);
  return Math.max(0, least);
}
