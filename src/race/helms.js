// The other captains' helms. They know the same rules the umpire does, and use the same ships and wind as you.
// From Clear Air, without its spinnakers, tides and shipping. Distances are race metres: see race.js.
import { RAD, wrap180, wrap360, ahead } from './geometry.js';
import { duty } from './rules.js';
/** Knots on the log a ship wants before she tries to go about. */
const STAY = 3.4;
const KN = 0.5144, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), brgTo = (b, p) => wrap360(Math.atan2(p.x - b.x, p.y - b.y) / RAD), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const seg2 = (ax, ay, bx, by, cx, cy, dx, dy) => { const f = (px, py, qx, qy, rx, ry) => { const ux = rx - qx, uy = ry - qy, t = clamp(((px - qx) * ux + (py - qy) * uy) / (ux * ux + uy * uy || 1), 0, 1); return Math.hypot(px - qx - ux * t, py - qy - uy * t); }; const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px); if (o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0 && o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0) return 0; return Math.min(f(ax, ay, cx, cy, dx, dy), f(bx, by, cx, cy, dx, dy), f(cx, cy, ax, ay, bx, by), f(dx, dy, ax, ay, bx, by)); };
/** Quick clear water between two hulls, taken as fat lines. */
export function quick(a, ha, b, hb, ax = a.x, ay = a.y, bx = b.x, by = b.y) { const [x, y] = ahead(ha), [u, v] = ahead(hb), p = a.len / 2 - a.beam * 0.25, q = b.len / 2 - b.beam * 0.25; return seg2(ax - x * p, ay - y * p, ax + x * p, ay + y * p, bx - u * q, by - v * q, bx + u * q, by + v * q) - (a.beam + b.beam) * 0.44; }

export function drive(race, b, dt) {
  const ai = b.ai ?? (b.ai = { think: race.rnd() * 0.4, want: b.hdg, ease: 0, mean: null, tackT: -60, taste: race.rnd() - 0.5, late: (race.rnd() * 1.6 + 0.1) * (3.4 - b.level) * 0.55, kiteAt: 0 });
  ai.think -= dt; if (ai.think <= 0) { ai.think = 0.55 - b.level * 0.09; const h = plan(race, b, ai); ai.want = b.spinning ? h : avoid(race, b, ai, h); }
  if (b.spinning) { b.spinDir ||= b.twa > 0 ? -1 : 1; const turning = b.turn * b.spinDir; ai.stuck = turning < 2 ? (ai.stuck ?? 0) + dt : 0; if (ai.stuck > 5) { ai.stuck = 0; b.spinDir = Math.abs(b.twa) < 90 ? (b.twa > 0 ? -1 : 1) : -b.spinDir; } b.helm = b.s.speed < -0.3 ? -b.spinDir : b.spinDir; b.ease = 0; return; } // she bears away first, so as to come up through the wind with way on; caught head to wind, she turns off the other way
  let e = wrap180(ai.want - b.hdg); const log = b.s.speed, up = b.twa, a0 = Math.abs(up), crosses = up * e > 0 && a0 < Math.abs(e), to = Math.abs(wrap180(b.windFrom - ai.want)); // a ship without way on will not go through the wind
  if (crosses && a0 > 30 && log < STAY && !ai.via) { if (to > 74 || a0 > 95) ai.via = -Math.sign(e); else ai.build = true; }
  if (!b.tacking && a0 < b.beat - 6 && (log < 0.7 || (log < 2.5 && b.turn * up <= 0))) ai.build = true; // stopped, or not swinging: she has missed stays
  if (ai.build) { if (log > STAY + 0.4 || a0 > 100) ai.build = false; else { e = wrap180(b.windFrom - (up >= 0 ? 1 : -1) * 76 - b.hdg); ai.ease = 0; ai.via = 0; } }
  const swing = ai.via && Math.abs(e) > 25 ? ai.via : 0; b.helm = clamp((swing ? swing * Math.max(20, Math.abs(e)) : e) / 14 - b.turn * 0.028, -1, 1); b.ease = b.pilot && b.me && !b.auto ? b.ease : ai.ease;
  if (Math.abs(e) < 20) ai.via = 0;
  if (log < -0.3) b.helm = -b.helm; // going astern, the rudder works the other way
}
/** Finished: carry on over the line, then reach away from it and wait about, clear of the boats still racing. */
function home(race, b, ai) { const s = race.t - b.finishT; if (s < 10) return b.hdg; ai.ease = s > 45 ? 0.45 : 0; const mid = { x: (race.line.pin.x + race.line.cb.x) / 2, y: (race.line.pin.y + race.line.cb.y) / 2 }; if (!ai.off2) { const o = [100, -100].map((k) => { const h = wrap360(b.steady + k); return [(b.x + Math.sin(h * RAD) * 200 - mid.x) ** 2 + (b.y + Math.cos(h * RAD) * 200 - mid.y + 0) ** 2, k]; }); ai.off2 = o.sort((p, q) => q[0] - p[0])[0][1]; } if (dist(b, mid) > 420) ai.off2 = 0; return ai.off2 ? wrap360(b.steady + ai.off2) : sailable(b, wrap360(b.steady + (Math.floor(race.t / 70) % 2 ? 95 : -95))); }
function plan(race, b, ai) {
  const t = race.t, w = b.windFrom; ai.mean = ai.mean == null ? w : wrap360(ai.mean + wrap180(w - ai.mean) * 0.006); ai.ease = 0;
  if (b.owes && t > -60 && !(b.me && !b.auto && !b.spinning)) { ai.wait = ai.wait ?? t; const crowd = race.boats.some((o) => o !== b && !o.done && dist(o, b) < 4.5 * b.len); if (b.spinning || (!crowd && b.s.speed > STAY) || t - ai.wait > 25) { if (!b.spinning) { b.spinning = true; b.spinDir = wrap180(w - b.hdg) > 0 ? -1 : 1; ai.stuck = 0; } return b.hdg; } } else ai.wait = null;
  if (b.done) return home(race, b, ai);
  if (t < 0 || !b.started) return prestart(race, b, ai);
  const l = race.legs[b.leg]; if (!l) return b.hdg; return l.type === 'beat' ? beat(race, b, ai, l) : runs(race, b, ai, l);
}
const hauled = (b, tack) => wrap360(b.windFrom + (tack === 'S' ? -1 : 1) * (b.beat + 0.6));
/** The way she would really go over the ground on a heading, with the tide. */
function track(b, h, kn) { const x = Math.sin(h * RAD) * kn + b.cx, y = Math.cos(h * RAD) * kn + b.cy; return wrap360(Math.atan2(x, y) / RAD); }
let raceNow = null;
function go(b, ai, tack, t) { if (b.tack !== tack && blocked(raceNow, b, tack)) return hauled(b, b.tack); if (b.tack !== tack && t - ai.tackT > 6) { ai.tackT = t; ai.tackTo = tack; } return hauled(b, tack); }
function beat(race, b, ai, l) {
  raceNow = race; const t = race.t, m = race.mark(l.to), W = race.course.wind, r = dist(b, m), L = b.len, up = [Math.sin(W * RAD), Math.cos(W * RAD)], rt = [up[1], -up[0]];
  if (b.phi > 55 && r < 6 * L) return around(b, m, race, 1.05); // past the mark's beam: bear away round it
  const above = (b.x - m.x) * up[0] + (b.y - m.y) * up[1], right = (b.x - m.x) * rt[0] + (b.y - m.y) * rt[1];
  if (ai.back === l) { if (above < -5 * L) ai.back = null; else { ai.tackTo = null; return brgTo(b, { x: m.x - up[0] * 9 * L - rt[0] * 3 * L, y: m.y - up[1] * 9 * L - rt[1] * 3 * L }); } } // missed it: drop back down and come again
  else if (above > -0.3 * L && right < 0 && b.phi < 20) { ai.back = l; }
  if (ai.tackTo) { if (b.tack === ai.tackTo && !b.tacking || t - ai.tackT > 10) ai.tackTo = null; else return hauled(b, ai.tackTo); }
  const fine = { x: m.x + rt[0] * L * 0.95 + up[0] * L * 0.25, y: m.y + rt[1] * L * 0.95 + up[1] * L * 0.25 }, kn = b.full, S = hauled(b, 'S'), P = hauled(b, 'P'), spare = 3 + (3 - b.level) * 1.3;
  const lays = (tack, p, more = 0) => { const g = brgTo(b, p), c = track(b, tack === 'S' ? S : P, kn); return tack === 'S' ? wrap180(g - c) <= -more : wrap180(g - c) >= more; };
  const sinceTack = t - Math.max(b.tackAt, ai.tackT, b.startT ?? -99), far = { x: m.x + rt[0] * L * 5 - up[0] * L * 0.5, y: m.y + rt[1] * L * 5 - up[1] * L * 0.5 };
  if (b.tack === 'S') { if (lays('S', fine)) { const g = brgTo(b, fine), c = wrap180(g - track(b, S, kn)); return wrap360(S + clamp(c, -35, 0)); } // on the layline: crack off if there is room
    if (r < 14 * L && sinceTack > 7 && -above > Math.abs(right) * 0.9 + 2.2 * L && !lays('S', fine, -2)) return go(b, ai, 'P', t); // not quite laying it: a short tack across under the mark
    if (lays('P', far, spare) && sinceTack > 12 && r > 4 * L) return go(b, ai, 'P', t); }
  else { if (lays('S', fine, spare) && sinceTack > 7) return go(b, ai, 'S', t); if (r < 9 * L && lays('S', fine, 0.5)) return go(b, ai, 'S', t); }
  const head = wrap180(w0(b) - ai.mean) * (b.tack === 'S' ? 1 : -1) * -1, limit = 9.5 - b.level * 1.8, other = b.tack === 'S' ? 'P' : 'S'; // a header turns the bow away from the mark
  if (sinceTack > 28 - b.level * 3 && r > 13 * L && !blocked(race, b, other)) {
    if (head > limit) { ai.why = 'header'; return go(b, ai, other, t); }
    ai.foul = b.air < 0.86 ? (ai.foul ?? 0) + 0.4 : 0; if (ai.foul > 5 - b.level && b.level >= 0.8) { ai.foul = 0; ai.why = 'dirty air'; return go(b, ai, other, t); }
    const off = ((b.x - m.x) * rt[0] + (b.y - m.y) * rt[1]) / Math.max(60, r); if ((b.tack === 'S' ? -off : off) > 0.5 + ai.taste * 0.25) return go(b, ai, other, t); }
  return b.tack === 'S' ? S : P;
}
const w0 = (b) => b.windFrom;
function runs(race, b, ai, l) {
  const t = race.t, L = b.len, w = b.steady, fin = l.to === 'finish', m = fin ? race.target(b) : race.mark(l.to), r = dist(b, m);
  if (!fin && b.phi > 55 && r < 6 * L) { return around(b, m, race, 1.0); }
  const dn = [-Math.sin(race.course.wind * RAD), -Math.cos(race.course.wind * RAD)], side = [dn[1], -dn[0]]; let p = m;
  if (fin) { const d = race.side(b.x, b.y); if (d < -L * 0.2 && (race.along(b.x, b.y) < 0.02 || race.along(b.x, b.y) > 0.98 || ai.up2)) ai.up2 = true; if (ai.up2) { if (d > 2.6 * L) ai.up2 = false; else { const o = race.line, mid = { x: (o.pin.x + o.cb.x) / 2 - dn[0] * 6 * L, y: (o.pin.y + o.cb.y) / 2 - dn[1] * 6 * L }, q = brgTo(b, mid), s = wrap180(w - q); if (Math.abs(s) >= b.beat) return q; if (t - b.tackAt > 22 && Math.abs(race.along(b.x, b.y) - 0.5) > 0.9) ai.up3 = race.along(b.x, b.y) > 0.5 ? 'S' : 'P'; return hauled(b, ai.up3 ?? (ai.up3 = race.along(b.x, b.y) > 0.5 ? 'S' : 'P')); } } // missed the line: back up, and finish properly
    const s = clamp(race.along(b.x, b.y), 0.3, 0.7), { pin, cb } = race.line; p = { x: pin.x + (cb.x - pin.x) * s + dn[0] * 12, y: pin.y + (cb.y - pin.y) * s + dn[1] * 12 }; } else p = { x: m.x + side[0] * L * 1.05 + dn[0] * L * 0.1, y: m.y + side[1] * L * 1.05 + dn[1] * L * 0.1 }; // pass with the mark to port
  if (!fin) { const down = (b.x - m.x) * dn[0] + (b.y - m.y) * dn[1]; if (ai.back === l) { if (down < -Math.max(5 * L, Math.abs((b.x - m.x) * side[0] + (b.y - m.y) * side[1]) + 4 * L)) ai.back = null; else { const cr = (b.x - m.x) * side[0] + (b.y - m.y) * side[1], q = brgTo(b, { x: m.x - dn[0] * 14 * L - side[0] * 6 * L, y: m.y - dn[1] * 14 * L - side[1] * 6 * L }), s = wrap180(w - q); if (Math.abs(s) >= b.beat) return q; // back up the side she came down, never round underneath
      const outward = Math.cos((hauled(b, 'S') - Math.atan2(side[0], side[1]) / RAD) * RAD) < 0 ? 'S' : 'P'; if (cr > -2.5 * L) ai.up = outward; else if (cr < -10 * L || !ai.up) ai.up = outward === 'S' ? 'P' : 'S'; return hauled(b, ai.up); } } else if (down > 0.3 * L && b.phi < -40) ai.back = l; }
  const g0 = brgTo(b, p), g = wrap360(g0 + clamp(wrap180(g0 - track(b, g0, Math.max(2, b.kn))), -40, 40)), g2 = b.gybe - 2, off = wrap180(g - w), a = Math.abs(off), since = t - Math.max(b.gybeAt, b.roundT ?? 0);
  if (a <= g2 + 1) { return g; } // she can sail straight there
  const S = wrap360(w - g2), P = wrap360(w + g2), lay = (h) => wrap180(g - track(b, h, b.fast)), onS = b.tack === 'S', mine = onS ? S : P, their = onS ? P : S, canTheirs = onS ? lay(P) >= 0 === false : lay(S) <= 0 === false;
  // S gybe runs to the right looking downwind... gybe when the other gybe would lay the mark, or for clear air, or when lifted
  const cr = (b.x - p.x) * side[0] + (b.y - p.y) * side[1], away = Math.sin((mine - race.course.wind) * RAD) * 1, goesOut = Math.sign((Math.sin(mine * RAD) * side[0] + Math.cos(mine * RAD) * side[1])) === Math.sign(cr), wide = Math.abs(cr) / Math.max(20, Math.abs((p.x - b.x) * dn[0] + (p.y - b.y) * dn[1]));
  if (since > 9 && goesOut && wide > Math.tan((180 - g2) * RAD) * 0.96 && r > 2 * L) { b.tackWant = null; ai.via = onS ? -1 : 1; return their; }
  if (since > 25 && b.air < 0.82 && b.level > 0.8 && r > 15 * L) { ai.via = onS ? -1 : 1; return their; }
  return mine;
}
/** Round a mark to port, holding a circle of about wide lengths. */
function around(b, m, race, wide) { const rel = wrap360(Math.atan2(b.x - m.x, b.y - m.y) / RAD), r = dist(b, m), R = b.len * wide, tangent = wrap360(rel - 90), h = wrap360(tangent - clamp((r - R) / b.len * 45, -40, 55)); // anticlockwise
  const n = race.legs[b.leg + 1], exit = n?.type === 'beat' ? wrap360(b.windFrom + b.beat) : wrap360(b.windFrom - Math.min(150, b.gybe)); // comes out on port tack, or runs off on starboard gybe
  return b.phi > 120 && wrap180(h - exit) < 0 ? exit : h; }
const blocked = (race, b, tack) => { const h = hauled(b, tack), v = [Math.sin(h * RAD) * 2, Math.cos(h * RAD) * 2]; return race.boats.some((o) => { if (o === b || o.done || dist(o, b) > 70) return false; const now = quick(b, b.hdg, o, o.hdg); return [3, 5, 7, 9].some((s) => { const g = quick(b, h, o, o.hdg, b.x + v[0] * s, b.y + v[1] * s, o.x + Math.sin(o.hdg * RAD) * o.spd * s, o.y + Math.cos(o.hdg * RAD) * o.spd * s); return g < 2.6 && g < now - 0.3; }); }); }; // a boat alongside that she would be tacking away from does not count

/** Before the gun: wait behind the line, then come up to a chosen place on it, on starboard tack, at full speed on time. */
function prestart(race, b, ai) { const T = -race.t, { pin, cb } = race.line, W = race.course.wind, w = b.windFrom, L = b.len;
  if (T <= 0) { const d = race.side(b.x, b.y), s = race.along(b.x, b.y); if (d > -L * 0.3 && (b.ocs || s < 0.02 || s > 0.98)) ai.again = true; // over early, or outside the ends: back behind the line and start properly
    if (ai.again) { if (d < -2.4 * L && s > 0.15 && s < 1.3) ai.again = false; else { const mid = { x: pin.x + (cb.x - pin.x) * 0.72 - Math.sin(W * RAD) * L * 4, y: pin.y + (cb.y - pin.y) * 0.72 - Math.cos(W * RAD) * L * 4 }; const out = d > -L && (s < -0.02 || s > 1.02) ? 0 : 0; return sailable(b, brgTo(b, mid) + out); } } }
  const bias = clamp(-wrap180(w - W) / 9, -1, 1) * -0.3 * (b.level / 3), s = clamp(b.slot + bias, 0.3, 0.95), spot = { x: pin.x + (cb.x - pin.x) * s, y: pin.y + (cb.y - pin.y) * s };
  const S = hauled(b, 'S'), full = Math.max(0.9, b.full * KN), sx = Math.sin(S * RAD) * full + b.cx * KN, sy = Math.cos(S * RAD) * full + b.cy * KN, lead = T + ai.late - 2.6 - L / 2 / full; // seconds of close-hauled sailing back from the spot
  const P = (q) => ({ x: spot.x - sx * q, y: spot.y - sy * q });
  if (T <= 0) { const d = -race.side(b.x, b.y), s = race.along(b.x, b.y), sideways = (cb.x - pin.x) / race.line.len * sx + (cb.y - pin.y) / race.line.len * sy, up = Math.sin(W * RAD) * sx + Math.cos(W * RAD) * sy, there = s + sideways * d / Math.max(0.4, up) / race.line.len; // where on the line she will cross
    if (b.tack === 'P') return (there > 0.25 && t0(b, race)) || s > 2.2 ? S : hauled(b, 'P'); return there < -0.12 && d > 1.3 * L && t0(b, race) ? hauled(b, 'P') : S; }
  const run = 34 + b.level * 5 + L;
  if (T > run + 10 && dist(b, P(lead)) > 70) { const base = P(run + 6), home = { x: base.x + Math.sin((W + (Math.floor((T + b.slot * 50) / 24) % 2 ? 90 : -90)) * RAD) * 38, y: base.y + Math.cos((W + (Math.floor((T + b.slot * 50) / 24) % 2 ? 90 : -90)) * RAD) * 38 }; ai.ease = dist(b, home) < 30 ? 0.55 : 0.25; return sailable(b, brgTo(b, home)); }
  const goal = P(Math.max(-2, lead - 5)), now = P(lead), fx = Math.sin(S * RAD), fy = Math.cos(S * RAD), early = ((b.x - now.x) * fx + (b.y - now.y) * fy) / full; // seconds ahead of time
  ai.ease = T > 1 ? clamp(early * 0.34, 0, 0.95) : 0; { const near = -race.bow(b), v = Math.max(0.3, b.spd * Math.cos((b.hdg - W) * RAD)); if (T > 0.6 && near / v < T + 0.5) ai.ease = Math.max(ai.ease, 0.9); if (near < 1.4 && T > 1) return wrap360(w - 80); } /* she would be over before the gun: spill the wind */ if (lead < 7) return S; const lat = (b.x - now.x) * fy - (b.y - now.y) * fx; ai.ease = Math.min(ai.ease, 0.9); if (Math.abs(lat) < 45 && b.tack === 'S') return lat > 0 ? wrap360(S - clamp(lat * 2, 0, 22)) : S; return sailable(b, brgTo(b, goal));
}
const t0 = (b, race) => race.t - b.tackAt > 5;
function sailable(b, h) { const s = wrap180(b.windFrom - h); if (Math.abs(s) >= b.beat) return h; return hauled(b, b.tack); }

/** Looks a few seconds ahead along each heading she might take, and picks the best that keeps her out of trouble and inside the rules. */
function avoid(race, b, ai, want) {
  const near = race.boats.filter((o) => o !== b && !o.out && dist(o, b) < 34 + 7 * (o.spd + b.spd)), t = race.t, rise = race; const e0 = wrap180(want - b.hdg);
  const shoal = [6, 14, 24].some((s) => bad(b, want, s, rise)); const marks = race.marks.filter((m) => dist(m, b) < 45); if (!near.length && !shoal && !marks.length) { ai.dodge = 0; return want; }
  const info = near.map((o) => { const d = race.umpire.duty(b.id, o.id) ?? duty(b, o, { wind: b.windFrom, all: race.boats }), room = race.umpire.room(b.id, o.id); let keep = d.keep === b.id; if (room) keep = room.from === b.id ? true : keep && d.rule !== '10' ? false : keep; if (o.penalty && !b.penalty) keep = false; if (b.done && !o.done) keep = true; return { o, keep, rule: d.rule, room, turn: Math.abs(o.turn) > 4 ? o.turn : 0 }; });
  const eager = 5 + b.level * 1.1, beatLeg = b.legType === 'beat'; let best = null; const cands = [0, 5, -5, 10, -10, 16, -16, 24, -24, 35, -35, 50, -50, 70, -70, 95, -95, 130, -130];
  const tries = cands.map((c) => ({ h: wrap360(want + c), c })); if (Math.abs(ai.dodge ?? 0) > 1) tries.push({ h: wrap360(want + ai.dodge), c: ai.dodge });
  for (const { h, c } of tries) for (const slow of [0, 1]) {
    let cost = Math.abs(c) * (Math.abs(c) > 60 ? 0.55 : 0.36) + (slow ? 9 : 0) + (ai.dodge && Math.abs(c - ai.dodge) > 6 ? 1.2 : 0); const a = Math.abs(wrap180(b.windFrom - h)); if (a < b.beat - 3) cost += (b.beat - a) * 1.5 + 5; const s1 = wrap180(b.windFrom - h) >= 0 ? 'S' : 'P'; if (a < 100 && s1 !== b.tack) cost += b.kn < 2.5 ? 30 : 13;
    const rate = b.turnMax * 0.9; let x = b.x, y = b.y, hd = b.hdg, v = b.spd; const dt = 0.5; const seen = new Array(info.length).fill(9e9);
    for (let s = dt; s <= eager; s += dt) { const e = wrap180(h - hd); hd = wrap360(hd + clamp(e, -rate * dt, rate * dt)); v = Math.max(0.4, v * (slow ? 0.88 : 1)); if (Math.abs(wrap180(b.windFrom - hd)) < 32) v *= 0.93; x += (Math.sin(hd * RAD) * v + b.cx * KN) * dt; y += (Math.cos(hd * RAD) * v + b.cy * KN) * dt;
      for (let i = 0; i < info.length; i++) { const q = info[i], o = q.o, oh = o.hdg + q.turn * Math.min(s, 1.5), ox = o.x + (Math.sin(oh * RAD) * o.spd + o.cx * KN) * s, oy = o.y + (Math.cos(oh * RAD) * o.spd + o.cy * KN) * s, g = quick(b, hd, o, oh, x, y, ox, oy); const m = q.keep ? 1.7 + (q.rule === '10' ? 1.2 : 0) : 0.7;
        if (g < m) { const hit = g < 0.3, soon = 1 - s / (eager + 2); const c2 = (q.keep ? (hit ? 260 : 26 * (m - g)) : s < 3.2 ? (hit ? 170 : 12 * (m - g)) : 0) * (0.35 + soon); if (c2 > (seen[i] === 9e9 ? 0 : seen[i])) seen[i] = c2; } }
      for (const m of marks) { const [fx, fy] = ahead(hd), k = clamp((m.x - x) * fx + (m.y - y) * fy, -b.len / 2, b.len / 2), g = Math.hypot(m.x - x - fx * k, m.y - y - fy * k) - m.r - b.beam * 0.5; if (g < 0.5) cost += (g < 0.1 ? 60 : 14) * (1 - s / (eager + 3)) * 0.6; }
      if (s % 2 < 0.01 && bad(b, hd, 0, rise, x, y)) cost += 60; }
    for (const s of seen) if (s !== 9e9) cost += s; if ([10, 20].some((s) => bad(b, h, s, rise))) cost += 45;
    if (Math.abs(c) > 6) for (const q of info) if (!q.keep && q.rule !== '12' && dist(q.o, b) < 22) cost += 5; // a right-of-way boat does not swerve about near others
    if (!best || cost < best.cost) best = { cost, h, c, slow };
  }
  ai.dodge = best.c; if (best.slow) ai.ease = Math.max(ai.ease, 0.9); return best.h;
}
const bad = (b, h, secs, race, x = b.x, y = b.y) => { const r = b.spd * secs; return race.deep(x + Math.sin(h * RAD) * r, y + Math.cos(h * RAD) * r) < b.draft + 1.2; };
