// The right-of-way rules, on their own: no drawing, no sailing, no page. Written from The Racing Rules of Sailing 2025-2028
// (World Sailing, with changes and corrections to 20 April 2026) and explained in our own words in words.js.
// A boat here is { id, x, y, hdg, spd (m/s), len, beam, beat (close-hauled angle), turnMax (deg/s), tack 'S'|'P', tacking, byLee,
//   leg, legType 'beat'|'run'|'reach', mark (id of the mark she is rounding or sailing to), leaving, fetching, mustGybe, proper (course, or null),
//   returning (restarting), penalty, backing, disabled, racing }.
// Lines a protest committee would judge, and where this file draws them, are marked JUDGED.
import { RAD, wrap180, ahead, abeam, hull, hullGap, pointGap } from './geometry.js';
export { hullGap, pointGap, hull };

export const JUDGED = {
  react: 1.0,      // seconds a keep-clear boat is given to see and start to act
  look: 4,         // how far ahead, in seconds, "holding her course" is run on
  close: 0.35,     // metres of clear water under which an overlapped windward boat is too near for the other to change course
  turned: 7,       // degrees of turn that count as a change of course
  recent: 5,       // seconds for which a change of course, or a newly won right of way, is looked back at
  settle: 0.5,     // seconds an overlap must have lasted before the zone; in doubt it did not exist, 18.2(e)
  above: 6,        // degrees above her proper course before rule 17 is called
  hit: 1.5,        // m/s of closing speed taken as causing damage, for rule 14
};

/** Wind over which side: plus for starboard, minus for port, 0 to 180 off the bow. */
export const sideOf = (hdg, wind) => wrap180(wind - hdg);
export function clearAstern(a, b) { const [fx, fy] = ahead(b.hdg); let m = -1e9; for (const [x, y] of hull(a)) m = Math.max(m, (x - b.x) * fx + (y - b.y) * fy); return m < -b.len / 2; }
const lap = (a, b) => !clearAstern(a, b) && !clearAstern(b, a);
export function overlapped(a, b, all = []) { return lap(a, b) || all.some((c) => c !== a && c !== b && Math.hypot(c.x - a.x, c.y - a.y) < 40 && lap(a, c) && lap(c, b) && between(c, a, b)); }
const between = (c, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = ((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1); return t > 0 && t < 1; };
export const inZone = (b, mark, len) => pointGap(hull(b), mark.x, mark.y) <= 3 * len;
/** The leeward of two overlapped boats on one tack. */
function leewardOf(a, b) { const sx = Math.sin(a.hdg * RAD) + Math.sin(b.hdg * RAD), sy = Math.cos(a.hdg * RAD) + Math.cos(b.hdg * RAD), h = Math.atan2(sx, sy) / RAD, [x, y] = abeam(h), k = a.tack === 'S' ? -1 : 1; return ((b.x - a.x) * x + (b.y - a.y) * y) * k > 0 ? b : a; }

/** Who must keep clear, and under which rule. */
export function duty(a, b, { wind, all = [] } = {}) {
  const say = (keep, rule) => ({ keep: keep.id, right: (keep === a ? b : a).id, rule });
  for (const [k, rule] of [['disabled', '22'], ['returning', '21.1'], ['penalty', '21.2'], ['backing', '21.3']]) if (!!a[k] !== !!b[k]) return say(k === 'disabled' ? (a[k] ? b : a) : (a[k] ? a : b), rule);
  if (a.tacking && b.tacking) { const [x, y] = abeam(a.hdg), [fx, fy] = ahead(a.hdg), s = (b.x - a.x) * x + (b.y - a.y) * y, f = (b.x - a.x) * fx + (b.y - a.y) * fy; return Math.abs(f) > Math.max(a.len, Math.abs(s)) ? say(f > 0 ? a : b, '13') : say(s > 0 ? a : b, '13'); }
  if (a.tacking || b.tacking) return say(a.tacking ? a : b, '13');
  if (a.tack !== b.tack) return say(a.tack === 'P' ? a : b, '10');
  if (overlapped(a, b, all)) return say(leewardOf(a, b) === a ? b : a, '11');
  return say(clearAstern(a, b) ? a : b, '12');
}

const step1 = (b, h, s, dt) => { b.hdg = h; b.x += Math.sin(h * RAD) * s * dt; b.y += Math.cos(h * RAD) * s * dt; };
/** Could this boat, acting promptly from here, have missed the other? path(t) gives the other boat at t seconds from now. */
export function canMiss(boat, path, { react = JUDGED.react, look = JUDGED.look, margin = 0.1 } = {}) {
  const max = boat.turnMax * Math.min(1, 0.35 + boat.spd / 4), dt = 0.2; const p0 = path(0); if (Math.hypot(p0.x - boat.x, p0.y - boat.y) > (boat.spd + p0.spd) * look + boat.len + p0.len) return true;
  options: for (const [way, brake] of [[0, 0], [1, 0], [-1, 0], [0.5, 0], [-0.5, 0], [1, 0.35], [-1, 0.35], [0, 0.35]]) {
    const b = { ...boat }; let turned = 0, spd = boat.spd;
    for (let t = 0; t <= look; t += dt) { if (hullGap(b, path(t)) <= margin) continue options; const act = t >= react; const r = act && Math.abs(turned) < 100 ? way * max : 0; turned += r * dt; if (act) spd = Math.max(0.3, spd - brake * dt * 2); step1(b, b.hdg + r * dt, spd, dt); }
    return true; }
  return false;
}
const hold = (b) => (t) => ({ ...b, x: b.x + Math.sin(b.hdg * RAD) * b.spd * t, y: b.y + Math.cos(b.hdg * RAD) * b.spd * t });

export class Umpire {
  constructor() { this.pairs = new Map(); this.log = new Map(); this.touch = new Map(); this.all = []; this.t = 0; }
  key(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }
  /** Mark-room, or room at an obstruction, now owed between two boats: { to, from, rule } or null. */
  room(a, b) { return this.pairs.get(this.key(a, b))?.room ?? null; }
  /** Who keeps clear now, as last worked out. */
  duty(a, b) { return this.pairs.get(this.key(a, b))?.duty ?? null; }
  limits(a, b) { const p = this.pairs.get(this.key(a, b)); return p?.r17 ? { rule: '17', boat: p.r17 } : null; }

  /** fixed: anchored or moored boats near the course, { x, y, hdg, len, beam }. */
  step({ t, wind, boats, marks, started = true, fixed = [] }) {
    this.t = t; this.fixed = fixed; this.wind = wind; const calls = [], live = boats.filter((b) => b.racing);
    for (const b of live) { let L = this.log.get(b.id); if (!L) this.log.set(b.id, L = []); L.push({ ...b, t }); while (L.length && L[0].t < t - 9) L.shift(); }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const c = this.pair(live[i], live[j], { t, wind, boats: live, marks, started }); if (c) calls.push(c); }
    for (const b of live) for (const m of marks) { const c = this.mark(b, m, live, t); if (c) calls.push(c); }
    this.all.push(...calls); return calls;
  }
  at(id, t) { const L = this.log.get(id); if (!L?.length) return null; let best = L[0]; for (const s of L) if (s.t <= t + 1e-6) best = s; return best; }
  /** The other boat as she really sailed from time t0, then holding her last course. */
  track(id, t0) { const L = this.log.get(id), last = L.at(-1); return (s) => { const T = t0 + s; return T <= last.t ? this.at(id, T) : hold(last)(T - last.t); }; }

  pair(a, b, S) {
    const k = this.key(a.id, b.id), far = Math.hypot(a.x - b.x, a.y - b.y); let p = this.pairs.get(k);
    if (!p) this.pairs.set(k, p = { duty: null, since: -99, cause: null, zone: {}, lapSince: null, quiet: -99, r17: null, above: 0, room: null });
    if (far > 14 * Math.max(a.len, b.len)) { p.duty = null; p.room = null; p.r17 = null; p.lapSince = null; p.zone = {}; p.was = null; return null; }
    const d = duty(a, b, { wind: S.wind, all: S.boats }), lapNow = overlapped(a, b, S.boats), was = p.was;
    // How the right of way last changed hands, and by whose doing (rule 15).
    if (p.duty && p.duty.right !== d.right) { p.since = S.t; const keep = d.keep === a.id ? a : b, kw = was?.[keep.id]; p.cause = kw && (kw.tack !== keep.tack || kw.tacking !== !!keep.tacking || kw.penalty !== !!keep.penalty || kw.returning !== !!keep.returning) ? keep.id : d.right; }
    if (lapNow && !p.lapSince) { p.lapSince = S.t; p.astern = was ? (was.astern ?? null) : null; } if (!lapNow) { p.lapSince = null; p.astern = null; }
    this.seventeen(p, a, b, lapNow, S);
    p.duty = d; this.zone(p, a, b, lapNow, S);
    p.was = { astern: lapNow ? null : clearAstern(a, b) ? a.id : b.id, [a.id]: { tack: a.tack, tacking: !!a.tacking, penalty: !!a.penalty, returning: !!a.returning }, [b.id]: { tack: b.tack, tacking: !!b.tacking, penalty: !!b.penalty, returning: !!b.returning } };
    if (far > 6 * Math.max(a.len, b.len)) return null;
    return this.judge(p, a, b, d, lapNow, S);
  }

  seventeen(p, a, b, lapNow, S) {
    if (lapNow && a.tack === b.tack && !a.tacking && !b.tacking) {
      const l = leewardOf(a, b), w = l === a ? b : a, side = Math.abs((l.x - w.x) * abeam(w.hdg)[0] + (l.y - w.y) * abeam(w.hdg)[1]) - (l.beam + w.beam) / 2;
      if (p.lapSince === S.t && p.astern === l.id && side < 2 * l.len) p.r17 = l.id; else if (p.r17 && (p.r17 !== l.id || side > 2 * l.len)) p.r17 = null;
    } else p.r17 = null;
    const l = p.r17 && (p.r17 === a.id ? a : b), over = l && S.started && l.proper != null ? (Math.abs(sideOf(l.proper, S.wind)) - Math.abs(sideOf(l.hdg, S.wind))) : 0; p.above = over > JUDGED.above ? p.above + 0.1 : 0;
  }

  zone(p, a, b, lapNow, S) {
    p.room = null; let m = a.mark && a.mark === b.mark && a.side === b.side ? S.marks.find((q) => q.id === a.mark) : null; if (m && a.side) m = { ...m, side: a.side }; // on a course that passes one buoy both ways, the side goes with the leg
    if (!m || m.start) { p.zone = {}; this.obstacle(p, a, b, lapNow, S); return; } // Section C is off at a starting mark in open water
    if (p.zone.mark !== m.id) p.zone = { mark: m.id };
    const z = p.zone, len = pointGap(hull(a), m.x, m.y) < pointGap(hull(b), m.x, m.y) ? a.len : b.len, ia = inZone(a, m, len), ib = inZone(b, m, len), by = { [a.id]: a, [b.id]: b };
    const beat = a.legType === 'beat' && b.legType === 'beat', opp = a.tack !== b.tack, leaving = !!a.leaving !== !!b.leaving;
    const on = (ia || ib) && !(opp && beat) && !(opp && !!a.mustTack !== !!b.mustTack) && !leaving; // 18.1
    const lapHere = opp && !beat ? lap(a, b) : lapNow; z.lap = lapHere ? (z.lap ?? S.t) : null;
    const inner = () => { const h = Math.atan2(Math.sin(a.hdg * RAD) + Math.sin(b.hdg * RAD), Math.cos(a.hdg * RAD) + Math.cos(b.hdg * RAD)) / RAD, [x, y] = abeam(h), k = m.side === 'port' ? 1 : -1; return (a.x * x + a.y * y) * k < (b.x * x + b.y * y) * k ? a : b; };
    if ((ia || ib) && !z.first) { z.first = true; if (on) { const firm = z.lap != null && (S.t - z.lap >= JUDGED.settle || !z.seen || p.early); if (firm) { const i = inner(); z.owe = { to: i.id, from: (i === a ? b : a).id, rule: '18.2(a)(1)' }; }
      else { const f = ia && ib ? (clearAstern(a, b) ? b : a) : ia ? a : b; z.owe = { to: f.id, from: (f === a ? b : a).id, rule: '18.2(a)(2)' }; } } }
    z.seen = true;
    if (!ia && !ib) { z.first = false; z.owe = null; z.r183 = null; }
    if (z.owe) { const e = by[z.owe.to]; if (!inZone(e, m, len) || (e.tacking && Math.abs(sideOf(e.hdg, S.wind)) < 45)) { z.owe = null; z.gone = true; } }
    // 18.3: tacked from port to starboard inside the zone of a port-hand mark, near a starboard boat that is fetching it
    for (const [q, o] of [[a, b], [b, a]]) { const id = 'in:' + q.id, w = z[id]; if (inZone(q, m, len)) { if (!w) z[id] = { tack: q.tack, same: true }; else if (w.tack !== q.tack) { if (q.tack === 'S' && m.side === 'port' && o.tack === 'S' && o.fetching && beat) z.r183 = { by: q.id, other: o.id, since: z['in:' + o.id]?.same !== false }; w.tack = q.tack; w.same = false; } } else if (w) z[id] = null; }
    if (z.r183) { if (lapNow) { const i = inner(); if (i.id === z.r183.other && z.r183.since) p.room = { to: i.id, from: z.r183.by, rule: '18.3(b)' }; } return; }
    if (!on) return;
    if (z.owe) p.room = z.owe; else if (lapHere && z.first) { const i = inner(); p.room = { to: i.id, from: (i === a ? b : a).id, rule: '18.2(c)' }; }
  }
  /** 19.2(b): two overlapped boats that must both keep clear of a third: the outside one leaves the inside one room to pass it. */
  obstacle(p, a, b, lapNow, S) {
    if (!lapNow || a.tack !== b.tack || a.tacking || b.tacking) return;
    for (const c of this.fixed) { const da = Math.hypot(c.x - a.x, c.y - a.y), db = Math.hypot(c.x - b.x, c.y - b.y); if (Math.min(da, db) > 3.2 * a.len || Math.max(da, db) > 5 * a.len) continue; const i = da < db ? a : b, o = i === a ? b : a, side = (q) => (c.x - q.x) * abeam(i.hdg)[0] + (c.y - q.y) * abeam(i.hdg)[1], f = (c.x - i.x) * ahead(i.hdg)[0] + (c.y - i.y) * ahead(i.hdg)[1];
      if (f < -i.len / 2 || Math.abs(side(i)) > c.len / 2 + i.beam + 2 || Math.abs(side(o)) < Math.abs(side(i)) || side(o) * side(i) < 0) continue; p.room = { to: i.id, from: o.id, rule: '19.2(b)' }; return; } // a moored boat is an obstruction: the outside boat leaves the inside one room to pass it
    for (const c of S.boats) { if (c === a || c === b || Math.min(Math.hypot(c.x - a.x, c.y - a.y), Math.hypot(c.x - b.x, c.y - b.y)) > 3.2 * c.len) continue; const o = { wind: S.wind, all: S.boats }; if (duty(a, c, o).keep !== a.id || duty(b, c, o).keep !== b.id) continue;
      const f = (q) => (c.x - q.x) * ahead(q.hdg)[0] + (c.y - q.y) * ahead(q.hdg)[1]; if (f(a) < 0 || f(b) < 0) continue;
      const i = hullGap(a, c) < hullGap(b, c) ? a : b; p.room = { to: i.id, from: (i === a ? b : a).id, rule: '19.2(b)' }; return; }
  }
  /** Is she sailing within the room she is owed? JUDGED: near the mark, or heading for it, and not wandering wide. */
  within(b, p, S) { if (p.room.rule === '19.2(b)') return true; const m = S.marks.find((q) => q.id === b.mark); if (!m) return true; const g = pointGap(hull(b), m.x, m.y); if (g < 1.1 * b.len) return true; const brg = Math.atan2(m.x - b.x, m.y - b.y) / RAD; return Math.abs(wrap180(brg - b.hdg)) < 32; }

  judge(p, a, b, d, lapNow, S) {
    const K = d.keep === a.id ? a : b, R = K === a ? b : a, gap = hullGap(a, b), t = S.t;
    if (gap > 0.05) p.hit = false;
    if (p.r17 && p.above > 2.5 && gap < 1.2 * K.len && t > p.quiet) return this.call(p, S, { broke: p.r17, other: p.r17 === a.id ? b.id : a.id, rules: ['17'], gap, why: 'above' });
    const z = p.zone; // 18.4 and 18.3(a)
    if (z.first && gap < 2 * a.len && t > p.quiet) for (const [q, o] of [[a, b], [b, a]]) { const m = S.marks.find((s) => s.id === q.mark); if (!m) break;
      if (q.mustGybe && !m.gate && lapNow && d.right === q.id && p.room?.to === q.id) { const brg = Math.atan2(m.x - q.x, m.y - q.y) / RAD, past = Math.abs(wrap180(brg - q.hdg)) > 100, g = pointGap(hull(q), m.x, m.y); if (past && g > 1.2 * q.len) return this.call(p, S, { broke: q.id, other: o.id, rules: ['18.4'], gap }); } }
    if (z.r183?.since && t > p.quiet) { const o = z.r183.other === a.id ? a : b, q = o === a ? b : a; if (o.tack === 'S' && Math.abs(sideOf(o.hdg, S.wind)) < o.beat - 5 && gap < 1.3 * o.len && !clearAstern(o, q) === lapNow) return this.call(p, S, { broke: q.id, other: o.id, rules: ['18.3'], gap }); }
    // 16.2: on a beat, starboard has just borne away at a port boat that was going to pass under her stern, who must now act at once
    if (d.rule === '10' && a.legType === 'beat' && b.legType === 'beat' && t > p.quiet && gap > 0.05) { const T0 = this.turnStart(R.id, t), was = T0 != null && this.at(R.id, T0);
      if (was && Math.abs(sideOf(R.hdg, S.wind)) > Math.abs(sideOf(was.hdg, S.wind)) + JUDGED.turned && !meets(this.at(K.id, T0), was, 9) && meets(K, R) && !canMiss(K, hold(R), { react: 1.3, look: 5 })) return this.call(p, S, { broke: R.id, other: K.id, rules: ['16.2'], gap }); }
    // Has she kept clear? Contact; or an overlapped windward boat with no water between; or nothing she can now do would miss.
    const hit = gap <= 0.05, tight = !hit && lapNow && a.tack === b.tack && gap < JUDGED.close && !K.tacking;
    const close = far(a, b) < (a.spd + b.spd) * JUDGED.look + a.len, held = close && !hit && !tight && meets(K, R); const trapped = held && !canMiss(K, hold(R), { react: 0, look: JUDGED.look });
    if (!(hit || tight || trapped)) return null; if (t <= p.quiet) { if (hit && !p.hit && p.last) this.fourteen(p, a, b, t); return null; }
    let c = { broke: K.id, other: R.id, rules: [d.rule], gap }; const T = (id, t0) => this.track(id, t0);
    const E = p.room && (p.room.to === a.id ? a : b), O = E && (E === a ? b : a);
    if (E && E === K && this.within(E, p, S)) c = { broke: O.id, other: E.id, rules: [short(p.room.rule)], gap, excused: { id: E.id, rule: d.rule, by: '43.1(b)' } };
    else if (E && O === K && this.within(E, p, S)) c.rules = [short(p.room.rule), d.rule];
    else if (!E || E !== K) {
      // Look back: did the right-of-way boat leave her room to keep clear?
      const turnAt = this.turnStart(R.id, t), won = t - p.since < JUDGED.recent && p.cause === R.id ? p.since : null;
      const could = (t0) => canMiss(this.at(K.id, t0), T(R.id, t0), { look: t - t0 + JUDGED.look, margin: 0.05 });
      if (won != null && !['21.1', '21.2', '21.3'].includes(d.rule) && !could(won)) c = { broke: R.id, other: K.id, rules: ['15'], gap };
      else if (p.r17 === R.id && p.above > 0) c = { broke: R.id, other: K.id, rules: ['17'], gap };
      else if (turnAt != null && !meets(this.at(K.id, turnAt), this.at(R.id, turnAt), 7)) { const before = this.at(R.id, turnAt), away = Math.abs(sideOf(R.hdg, S.wind)) > Math.abs(sideOf(before.hdg, S.wind));
        if (d.rule === '10' && R.legType === 'beat' && K.legType === 'beat' && away && t - turnAt < 3.5) c = { broke: R.id, other: K.id, rules: ['16.2'], gap };
        else if (!could(turnAt)) c = { broke: R.id, other: K.id, rules: ['16.1'], gap }; }
    }
    return this.call(p, S, { ...c, hit });
  }
  /** When the present swing began, if this boat has changed course in the last few seconds. */
  turnStart(id, t) { const L = this.log.get(id); if (!L) return null; let i = L.length - 1; const now = L[i].hdg; let start = null; for (; i > 0 && L[i].t > t - JUDGED.recent; i--) if (Math.abs(wrap180(now - L[i].hdg)) > JUDGED.turned) { start = i; break; } if (start == null) return null;
    while (start > 0 && Math.abs(wrap180(L[start].hdg - L[start - 1].hdg)) > 0.25 && L[start].t > t - JUDGED.recent) start--; return L[start].t; }
  call(p, S, c) { p.quiet = S.t + 12; const out = { t: S.t, turns: 2, also: [], hit: false, ...c }; p.last = out; if (c.hit) { const [a, b] = [S.boats.find((q) => q.id === c.broke), S.boats.find((q) => q.id === c.other)]; this.fourteen(p, a, b, S.t); } return out; }
  /** 14: a hard hit counts against a right-of-way boat too, if she could still have avoided it once it was plain. */
  fourteen(p, a, b, t) { p.hit = true; const v = (q) => [Math.sin(q.hdg * RAD) * q.spd, Math.cos(q.hdg * RAD) * q.spd], [ax, ay] = v(a), [bx, by] = v(b); p.last.hit = true; p.last.speed = Math.hypot(ax - bx, ay - by); if (p.last.speed < JUDGED.hit) return;
    p.last.damage = true; const o = p.last.other, other = o === a.id ? b : a, was = this.at(o, t - 2), foe = this.track(other.id, t - 2); if (was && canMiss(was, foe, { react: 0.6, look: 3 })) p.last.also.push({ id: o, rule: '14' }); }

  mark(b, m, boats, t) { const near = Math.hypot(b.x - m.x, b.y - m.y) < b.len + m.r + 1, k = `${b.id}@${m.id}`; if (!near) { this.touch.delete(k); return null; }
    if (pointGap(hull(b), m.x, m.y) > m.r) return null; if (this.touch.has(k)) return null; this.touch.set(k, t); if (b.mark !== m.id && !m.start && b.lastMark !== m.id) return null; // only a mark of the leg she is on
    for (const o of boats) { if (o === b) continue; const r = this.room(b.id, o.id); if (r && r.to === b.id && hullGap(b, o) < 0.8 * b.len) return { t, broke: o.id, other: b.id, rules: [short(r.rule)], turns: 2, also: [], gap: hullGap(b, o), excused: { id: b.id, rule: '31', by: '43.1(b)' } }; }
    return { t, broke: b.id, other: null, mark: m.id, rules: ['31'], turns: 1, also: [] }; }
}
const short = (r) => r.startsWith('18.2') ? '18.2' : r;
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Would they meet if both held on? */
export function meets(a, b, look = JUDGED.look, margin = 0.1) { const A = hold(a), B = hold(b); for (let t = 0; t <= look; t += 0.25) if (hullGap(A(t), B(t)) <= margin) return true; return false; }
