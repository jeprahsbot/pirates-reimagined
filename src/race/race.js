// A race round the buoys: laying the course, the start, who has sailed what, penalties, finishing and the results. No drawing.
// First written for Clear Air. Everything here is in "race metres", x east and y north: the real board shrunk (TWEAKS.racing.size), so that a sloop is as long,
// as quick and as handy as the small racing boats the rules and the helms were tuned on. The ships themselves are the game's own, sailed by its own sail().
import { RAD, wrap180, wrap360, ahead, hull, hullGap } from './geometry.js';
import { Umpire } from './rules.js';
import { drive } from './helms.js';
import { TWEAKS } from '../tweaks.js';
import { clamp, sail, targetSpeed } from '../sailing.js';
import { typeOf } from '../types.js';
import { maxSail } from '../rig.js';
const R = TWEAKS.racing, KN = 0.5144;
/** Race knots for each knot on the log: the board is shrunk, and ships hurry less than they do at sea. */
export const RATIO = R.haste / R.size;
export function seeded(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const at = (o, dir, r) => ({ x: o.x + Math.sin(dir * RAD) * r, y: o.y + Math.cos(dir * RAD) * r });

/** The best angles up and down the wind for this ship in this strength, with the way she makes each way, in knots. */
const known = new Map();
export function angles(s, kn) { const w = Math.round(kn), k = `${s.type}|${(s.sweet ?? 0).toFixed(2)}|${!!s.fit?.copper}|${w}`; let q = known.get(k); if (q) return q;
  const T = typeOf(s), fine = s.sweet ?? 0, fast = (1 + 0.05 * fine) * (s.fit?.copper ? 1.03 : 1); q = { up: 50, vUp: 0, down: 165, vDown: 0 };
  for (let a = 38; a <= 176; a++) { const v = targetSpeed(a < 90 ? a + 3 * fine : a, w, 1, T) * fast, slip = 0.055 * w * Math.sin(a * RAD) * (1 - 0.6 * clamp(v / 9, 0, 1)), made = v * Math.cos(a * RAD); if (a < 90 && a + 3 * fine >= 38 + T.lay + 4) { const up = v * Math.cos(a * RAD) - slip; if (up > q.vUp) { q.vUp = up; q.up = a; } } if (a > 100 && -made > q.vDown) { q.vDown = -made; q.down = a; } }
  known.set(k, q); return q; }
/** Seconds a ship takes up and down one mile of this course: what her handicap is worked out from. */
export const yardstick = (s, kn) => { const a = angles(s, kn); return 1 / Math.max(0.5, a.vUp) + 1 / Math.max(0.5, a.vDown); };

/** Finds the clearest water on the board for an up-and-down course, shorter only if it must be. deep(x, y): metres of water. */
export function layCourse({ deep, reach, near, wind, m, line, need }) {
  let best = null; for (const L of [m, m * 0.85, m * 0.72, m * 0.6]) { for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const c = { x: i * reach / 7, y: j * reach / 7 }; let bad = 0;
      for (let u = -0.5 - 150 / L; u <= 0.5 + 45 / L; u += 0.11) for (let v = -0.55; v <= 0.56; v += 0.22) { const p = at(at(c, wind, u * L), wind + 90, v * L * (u > 0.4 ? 0.6 : 1)); if (Math.abs(p.x) > reach || Math.abs(p.y) > reach || deep(p.x, p.y) < need) bad += Math.abs(v) < 0.3 ? 3 : 1; }
      const cost = bad * 900 + Math.hypot(c.x - near.x, c.y - near.y) * 0.35; if (!best || cost < best.cost) best = { cost, bad, c, L }; } if (best.bad === 0) break; }
  const { c, L } = best, start = at(c, wind + 180, L / 2), W = at(c, wind, L / 2), low = at(start, wind, 75);
  return { wind, dir: wind, L, start, tight: best.bad, marks: [{ id: 'W', name: 'Windward buoy', ...W, r: 0.75, side: 'port' }, { id: 'L', name: 'Leeward buoy', ...low, r: 0.75, side: 'port' }, { id: 'pin', name: 'Pin end', ...at(start, wind - 90, line / 2), r: 0.6, side: 'port', start: true }, { id: 'cb', name: 'Committee boat', ...at(start, wind + 90, line / 2), r: 2, side: 'starboard', start: true }] };
}
export const lineFor = (ships) => Math.max(60, ships.reduce((n, s) => n + typeOf(s).deck / R.size, 0) * 1.6);

export class Race {
  /** o: { entries: [{ ship, name, captain, level, colour }], the first is yours; course, laps, turns, open, seed, wind(x, y) -> { from, kn, gust }, deep(x, y), swing() } */
  constructor(o) {
    this.o = { laps: 2, turns: 2, open: false, seed: 1, lead: R.lead, ...o }; this.rnd = seeded(this.o.seed); this.t = -this.o.lead; this.course = o.course; this.marks = o.course.marks.filter((m) => m.id !== 'L' || this.o.laps > 1); /* once round needs no buoy at the bottom */ this.wind = o.wind; this.deep = o.deep; this.umpire = new Umpire(); this.news = []; this.history = []; this.limit = R.limit * 60;
    const pin = this.mark('pin'), cb = this.mark('cb'), line = Math.hypot(pin.x - cb.x, pin.y - cb.y); this.line = { pin, cb, len: line }; this.legs = []; for (let i = 0; i < this.o.laps; i++) this.legs.push({ type: 'beat', to: 'W' }, i < this.o.laps - 1 ? { type: 'run', to: 'L' } : { type: 'run', to: 'finish' });
    const kn = this.wind(this.course.start.x, this.course.start.y).mean, ref = yardstick(o.entries[0].ship, kn), n = o.entries.length, deck = Array.from({ length: n }, (_, i) => i).sort(() => this.rnd() - 0.5), slots = deck.map((k) => 0.26 + 0.68 * (k + 0.5 + (this.rnd() - 0.5) * 0.4) / n);
    this.boats = o.entries.map((e, i) => { const s = e.ship, T = typeOf(s), S = (i + 0.5) / n, p = at(at(pin, this.course.wind + 90, S * line), this.course.wind + 180, 105 + (i % 3) * 32), h = wrap360(this.course.wind + (i % 2 ? 90 : -90));
      Object.assign(s, { x: p.x * R.size, z: -p.y * R.size, heading: h, speed: 4, turn: 0, haste: R.haste, set: 2, vx: 0, vz: 0, ground: null, off: null, moored: null, anchored: null, plug: false });
      const b = { id: i ? `b${i}` : 'me', me: i === 0, s, entry: e, name: e.name, orders: { helm: 0, sail: 4 }, len: T.deck / R.size, beam: 6 * T.wide / R.size, draft: T.draught + (s.draughtMore ?? 0), mass: T.mass, turnMax: T.turn, helm: 0, ease: 0, tack: i % 2 ? 'P' : 'S', tacking: false, byLee: false, tackAt: -99, gybeAt: -99, air: 1, appDir: 0, leg: 0, phi: 0, owes: 0, fouls: [], spun: 0, level: i ? clamp(e.level - (i % 3 === 2 ? 0.4 : 0), 0, 3) : 3, chn: Math.round(1000 * ref / yardstick(s, kn)) / 10, slot: slots[i] };
      s.pace = i ? R.skill[0] + (R.skill[1] - R.skill[0]) * b.level / 3 : e.pace ?? 1; this.see(b); return b; });
    for (const b of this.boats) { const A = angles(b.s, kn), full = A.vUp / Math.cos(A.up * RAD) * RATIO * KN, q = this.o.lead * (b.me ? 0.78 : 0.72), h = this.course.wind - A.up; const p = at(at(pin, this.course.wind + 90, b.slot * line), h + 180, full * q); Object.assign(b.s, { x: p.x * R.size, z: -p.y * R.size, heading: wrap360(h), speed: 3 }); b.tack = 'S'; this.see(b); } // everybody is already jogging up towards a place on the line
    this.measure(); this.me = this.boats[0]; this.places = 0; this.over = false; for (const b of this.boats) { this.feel(b, 0); this.legOf(b); } this.lastRules = -1e9;
  }
  /** What the ship is doing, in race metres; and back again, after a shove. */
  see(b) { const s = b.s; b.x = s.x / R.size; b.y = -s.z / R.size; b.hdg = s.heading; b.kn = s.speed * RATIO; b.spd = Math.max(0, b.kn) * KN; b.turn = s.turn; }
  shove(b) { b.s.x = b.x * R.size; b.s.z = -b.y * R.size; b.s.speed = b.kn / RATIO; b.spd = Math.max(0, b.kn) * KN; }
  mark(id) { return this.marks.find((m) => m.id === id); }
  say(kind, text, o = {}) { const n = { t: this.t, kind, text, ...o }; this.news.push(n); return n; }
  /** Metres still to sail after each leg, tacks and gybes counted: one yardstick for everybody. */
  measure() { const W = this.course.wind, mid = this.target({ leg: this.legs.length - 1 }); let from = mid; this.legLen = this.legs.map((l) => { const to = l.to === 'finish' ? mid : this.mark(l.to), d = sailing(to.x - from.x, to.y - from.y, W); from = to; return d; }); this.rest = this.legLen.map((_, i) => this.legLen.slice(i + 1).reduce((a, b) => a + b, 0)); }
  togo(b) { if (b.done) return { leg: 0, all: 0 }; const p = this.target(b), d = sailing(p.x - b.x, p.y - b.y, this.course.wind); return { leg: d, all: d + (this.rest[b.leg] ?? 0) }; }
  legOf(b) { const l = this.legs[b.leg]; b.legType = l ? l.type : 'run'; b.mark = l && l.to !== 'finish' ? l.to : null; b.side = 'port'; b.seen = false; }
  /** Signed metres to the course side of the starting line, and how far along it from the pin. */
  side(x, y) { const { pin, cb } = this.line, dx = cb.x - pin.x, dy = cb.y - pin.y; return (dx * (y - pin.y) - dy * (x - pin.x)) / Math.hypot(dx, dy); }
  along(x, y) { const { pin, cb } = this.line, dx = cb.x - pin.x, dy = cb.y - pin.y; return ((x - pin.x) * dx + (y - pin.y) * dy) / (dx * dx + dy * dy); }
  bow(b) { return Math.max(...hull(b).map(([x, y]) => this.side(x, y))); }
  stern(b) { return Math.min(...hull(b).map(([x, y]) => this.side(x, y))); }

  /** Wind, tack, and all the rules want to know about how she is sailing. */
  feel(b, dt) {
    const w = this.wind(b.x, b.y), s = b.s, t = this.t; b.windFrom = b.steady = w.from; b.gust = w.gust; b.tws = b.free = w.kn; const A = angles(s, w.mean); b.beat = A.up; b.gybe = A.down; b.full = A.vUp / Math.cos(A.up * RAD) * RATIO; b.fast = A.vDown * RATIO; b.twa = wrap180(w.from - b.hdg); const a = Math.abs(b.twa), side = b.twa >= 0 ? 'S' : 'P';
    if (a < 100 && side !== b.tack) { b.tack = side; b.tacking = a < b.beat - 2; b.tackAt = t; } else if (a >= 100 && a < 172 && side !== b.tack) { b.tack = side; b.gybeAt = t; } b.byLee = side !== b.tack; if (b.tacking && a >= b.beat - 2) b.tacking = false; b.backing = s.speed < -0.35;
    const d = (w.from + 180) * RAD, slip = s.leeway * RATIO; b.cx = Math.sin(d) * slip; b.cy = Math.cos(d) * slip;
    const ax = -Math.sin(w.from * RAD) * w.kn - Math.sin(b.hdg * RAD) * s.speed, ay = -Math.cos(w.from * RAD) * w.kn - Math.cos(b.hdg * RAD) * s.speed; b.appDir = wrap360(Math.atan2(-ax, -ay) / RAD); return w;
  }
  step(dt) {
    const t0 = this.t; this.t += dt; const t = this.t; for (const [s, k, text] of [[-R.prep, 'prep', 'One gun! A minute to the start. You are racing now, and the rules hold.'], [-30, 'half', 'Half a minute.'], [0, 'gun', 'The gun! Away they go!']]) if (t0 < s && t >= s) { this.say(k, text); if (k === 'gun') this.gun(); }
    const live = this.boats.filter((b) => !b.out);
    for (const b of live) if (!b.me || b.auto || b.spinning) drive(this, b, dt);
    for (const b of live) { const s = b.s, w = this.feel(b, dt), T = typeOf(s), free = b.me && !b.auto && !b.spinning; b.air = clearAir(b, live); b.orders.helm = clamp(b.helm, -1, 1); const want = free ? Math.min(b.orders.sail, maxSail(s.rig)) : 4, k = dt * (b.hands ?? 1) / 3.5 / T.sails; s.set += clamp(want - s.set, -k, k); const was = s.set; if (b.ease) s.set = was * (1 - 0.75 * b.ease);
      const x = s.x, z = s.z; sail(s, b.orders, w.from, w.kn * b.air, dt); s.set = was; if (b.ease && s.speed > 0.5) s.speed -= s.speed * b.ease * R.spill * dt; this.see(b); this.feel(b, dt);
      if (this.deep(b.x, b.y) < b.draft) { s.x = x; s.z = z; s.speed *= 1 - Math.min(1, 3 * dt); const h = [40, -40, 90, -90, 180].map((q) => [this.deep(b.x + Math.sin((b.hdg + q) * RAD) * 14, b.y + Math.cos((b.hdg + q) * RAD) * 14), q]).sort((p, q) => q[0] - p[0])[0][1], a = (b.hdg + h) * RAD; s.heading = wrap360(s.heading + Math.sign(h) * 16 * dt); s.x += Math.sin(a) * 4 * dt; s.z -= Math.cos(a) * 4 * dt; this.see(b); if (t - (b.shoalT ?? -99) > 12) { b.shoalT = t; if (b.me) this.say('shoal', 'We’re touching the bottom! Turn for deeper water.', { bad: true }); } } }
    this.bump(live, dt); for (const b of live) if (!b.done) { this.progress(b); this.turns(b, dt); } else if (!b.me && t - b.finishT > 300) b.out = true;
    if (t - this.lastRules >= 0.1) { this.lastRules = t; this.rules(t); }
    if (t - (this.lastLog ?? -99) >= 0.5) { this.lastLog = t; this.history.push({ t, b: this.boats.map((b) => [b.x, b.y, b.hdg, b.tack]) }); if (this.history.length > 60) this.history.shift(); }
    if (t > 0 && !this.over && this.boats.every((b) => b.done)) this.over = true; if (t > this.limit) for (const b of live) if (!b.done) this.finish(b, 'DNF');
  }
  /** Hulls are solid: touching ships lose way and are fended off, and a ship slides off a buoy or the committee boat. */
  bump(live, dt) {
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > (a.len + b.len) / 2 + 0.5) continue; const g = hullGap(a, b); if (g > 0.25) continue; a.touchT = b.touchT = this.t;
      const k = 1.3 * dt, nx = (a.x - b.x) / (d || 1), ny = (a.y - b.y) / (d || 1), wa = b.mass / (a.mass + b.mass); a.x += nx * k * wa * 2; a.y += ny * k * wa * 2; b.x -= nx * k * (1 - wa) * 2; b.y -= ny * k * (1 - wa) * 2; const slow = Math.max(0, 1 - 0.9 * dt); if (a.kn > 1.2) a.kn *= slow; if (b.kn > 1.2) b.kn *= slow; this.shove(a); this.shove(b); }
    for (const b of live) for (const m of this.marks) { const dx = b.x - m.x, dy = b.y - m.y; if (Math.abs(dx) + Math.abs(dy) > b.len * 1.4 + m.r * 1.5) continue; const [fx, fy] = ahead(b.hdg), k = clamp(-(dx * fx + dy * fy), -b.len / 2, b.len / 2), px = b.x + fx * k - m.x, py = b.y + fy * k - m.y, r = Math.hypot(px, py) || 0.01, need = m.r + b.beam * 0.4 * (1 - Math.abs(k) / b.len); if (r < need) { const push = Math.min(need - r, 2 * dt); b.x += px / r * push; b.y += py / r * push; b.kn *= 1 - 0.3 * dt; this.shove(b); } }
  }
  gun() { for (const b of this.boats) { if (this.bow(b) > 0) { b.ocs = true; this.say('ocs', b.me ? 'We were over the line at the gun. Go back behind it and start again.' : `${b.name} is over early and must go back.`, { boat: b.id, bad: b.me }); } else b.ready = true; } }
  progress(b) {
    const t = this.t; if (t < 0) return; const l = this.legs[b.leg];
    if (b.ocs) { const d = this.bow(b); b.returning = Math.cos((b.hdg - this.course.dir) * RAD) < 0; if (d < 0) { b.ocs = false; b.returning = false; this.say('clear', b.me ? 'We are back behind the line. Now start.' : `${b.name} is back behind the line.`, { boat: b.id }); } b.sideWas = d; return; }
    if (!b.started) { const d = this.bow(b), s = this.along(b.x, b.y); if (d > 0 && (b.sideWas ?? -1) <= 0) { if (s > 0 && s < 1) { b.started = true; b.startT = t; b.phi = 0; b.seen = false; if (b.me) this.say('started', t < 2 ? 'A perfect start, right on the gun!' : `Over the line ${t.toFixed(0)} seconds after the gun.`); } else if (b.me) this.say('missed', 'We crossed outside the ends of the line. Go back and cross between them.', { bad: true }); } b.sideWas = d; b.proper = null; return; }
    if (!l) return;
    if (l.to === 'finish') { const d = this.stern(b), s = this.along(b.x, b.y); if (b.sideWas2 == null) { b.sideWas2 = d; return; } if (d < 0 && b.sideWas2 >= 0 && s > 0 && s < 1) this.finish(b); else if (d < 0 && b.sideWas2 >= 0 && b.me) this.say('missed', 'We passed outside the finishing line. Go back and cross between the ends.', { bad: true }); b.sideWas2 = d; return; }
    const g = this.bearing(b); if (!b.seen) { b.brg = g; b.seen = true; b.phi = 0; } b.phi += wrap180(b.brg - g); b.brg = g; // how far she has gone round it, leaving it to port
    const m = this.mark(l.to), far = Math.hypot(b.x - m.x, b.y - m.y); if (b.phi < -170 && !b.wrong) { b.wrong = true; if (b.me) this.say('wrong', `We passed the ${m.name.toLowerCase()} on the wrong side. Go back and leave it to port.`, { bad: true }); } if (b.phi > -90) b.wrong = false;
    b.mustGybe = l.to === 'L' && b.tack === 'S' && far < 60 && b.phi < 90; b.mustTack = l.to === 'W' && b.tack === 'P' && far < 60 && b.phi < 90;
    if (b.phi >= 205) { b.lastMark = m.id; b.leg++; b.phi = 0; b.wrong = false; b.sideWas2 = null; this.legOf(b); b.roundT = t; this.say('round', `${b.me ? 'We have' : `${b.name} has`} rounded the ${m.name.toLowerCase()}.`, { boat: b.id, mark: m.id }); }
  }
  bearing(b) { const m = this.mark(this.legs[b.leg].to); return Math.atan2(b.x - m.x, b.y - m.y) / RAD; }
  /** A penalty turn counts for each full circle in one direction, which takes in one tack and one gybe. */
  turns(b, dt) { if (!b.owes) { b.spun = 0; b.penalty = false; return; } const d = b.turn * dt; if (Math.sign(d) !== Math.sign(b.spun) && Math.abs(b.turn) > 3) b.spun = d; else if (Math.abs(b.turn) > 1.5) b.spun += d; b.penalty = Math.abs(b.spun) > 50;
    if (Math.abs(b.spun) >= 358) { b.owes--; b.spun = 0; if (!b.owes) { b.penalty = false; b.spinning = false; this.say('paid', b.me ? 'Penalty done. Back to racing!' : `${b.name} has done her penalty.`, { boat: b.id }); } else if (b.me) this.say('one', 'One turn done, and one to go.'); } }
  rules(t) {
    const active = this.boats.filter((b) => !b.done); for (const b of active) { b.racing = true; b.fetching = this.fetches(b); b.proper = t > 0 && b.started ? this.proper(b) : null; }
    for (const c of this.umpire.step({ t, wind: this.wind(this.course.start.x, this.course.start.y).from, boats: active, marks: this.marks, started: t >= 0 })) { if (t < -R.prep) continue; const b = this.boats.find((q) => q.id === c.broke); c.turns = c.rules.includes('31') && c.rules.length === 1 ? 1 : this.o.turns; c.snap = this.history.slice(-24); c.when = t; b.owes = Math.max(b.owes, c.turns); b.fouls.push(c); this.say('foul', '', { call: c, boat: b.id, bad: b.me }); for (const x of c.also) this.boats.find((q) => q.id === x.id)?.fouls.push({ ...c, minor: true }); }
  }
  proper(b) { const l = this.legs[b.leg]; if (!l) return null; const w = b.windFrom, k = b.tack === 'S' ? -1 : 1; if (l.type === 'beat') return wrap360(w + k * b.beat); const m = this.target(b), brg = Math.atan2(m.x - b.x, m.y - b.y) / RAD, off = Math.abs(wrap180(brg - w)); return off < b.beat ? wrap360(w + k * b.beat) : off < b.gybe ? wrap360(brg) : wrap360(w + k * b.gybe); }
  target(b) { const l = this.legs[b.leg]; return l && l.to !== 'finish' ? this.mark(l.to) : { x: (this.line.pin.x + this.line.cb.x) / 2, y: (this.line.pin.y + this.line.cb.y) / 2 }; }
  /** Can she pass to windward of the mark without tacking? */
  fetches(b) { const l = this.legs[b.leg]; if (!l || l.type !== 'beat') return false; const m = this.mark(l.to), brg = Math.atan2(m.x - b.x, m.y - b.y) / RAD, k = b.tack === 'S' ? 1 : -1; return wrap180(b.windFrom - brg) * k >= b.beat - 1; }
  finish(b, code) { b.done = true; b.racing = false; b.finishT = b.elapsed = this.t; b.code = code ?? (b.owes ? 'DSQ' : null); if (!b.code) b.place = ++this.places; this.say('finish', b.me ? (b.code === 'DSQ' ? 'We finished with a penalty still owing, so we are disqualified.' : code ? 'We did not finish.' : `Finished! ${ordinal(b.place)} over the line.`) : `${b.name} ${b.code ? 'is out of it' : `finishes ${ordinal(b.place)}`}.`, { boat: b.id }); }
  /** Sails the race on without drawing it, until everybody is home. */
  runOut() { let n = 0; if (this.me.done) this.me.out = true; while (!this.over && n++ < 60000) { if (!this.me.done) this.me.auto = true; this.step(0.1); } }
  results() { const r = this.boats.map((b) => ({ id: b.id, me: b.me, name: b.name, captain: b.entry.captain, chn: b.chn, elapsed: b.elapsed, code: b.code, line: b.place, fouls: b.fouls.filter((f) => !f.minor).length, corrected: b.elapsed * b.chn / 100 })); r.sort((a, b) => (a.code ? 1 : 0) - (b.code ? 1 : 0) || (this.o.open ? a.corrected - b.corrected : a.elapsed - b.elapsed)); r.forEach((x, i) => { x.place = x.code ? null : i + 1; }); return r; }
  /** Best placed first. */
  order() { const f = (b) => b.done ? (b.code ? 1e9 : b.finishT - 1e8) : this.t < 0 || !b.started ? 1e7 - this.side(b.x, b.y) : this.togo(b).all - (b.phi > 60 ? 25 : 0), v = new Map(this.boats.map((b) => [b, f(b)])); return [...this.boats].sort((a, b) => v.get(a) - v.get(b)); }
}
/** Metres to sail to a point this far off, with tacks and gybes where the wind asks for them. */
export function sailing(dx, dy, wind, up = 50, down = 160) { const d = Math.hypot(dx, dy), a = Math.abs(wrap180(Math.atan2(dx, dy) / RAD - wind)); if (a < up) return d * Math.cos(a * RAD) / Math.cos(up * RAD); if (a > down) return d * Math.cos((180 - a) * RAD) / Math.cos((180 - down) * RAD); return d; }
export const ordinal = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
/** What is left of the wind at a ship after the sails to windward of her have used it: 1 is clear air. */
export function clearAir(b, boats) { let f = 1; for (const o of boats) { if (o === b) continue; const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy), L = o.len; if (d > 9 * L || d < 1) continue; const a = o.appDir * RAD, wx = -Math.sin(a), wy = -Math.cos(a), along = dx * wx + dy * wy, off = Math.abs(dx * wy - dy * wx), wide = L * 0.42 + along * 0.17; if (along > 0) f -= 0.42 * Math.exp(-((off / wide) ** 2)) * Math.max(0, 1 - along / (8.5 * L)); else if (along > -1.6 * L && Math.abs(wrap180(b.hdg - o.hdg)) < 40 && Math.abs(b.twa ?? 90) < 60) f -= 0.14 * Math.exp(-((off / (L * 0.9)) ** 2)); } return Math.max(0.45, f); }
