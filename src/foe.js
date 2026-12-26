// The opponent's captain. She sails, shoots, tears, grounds and rams by the same rules as the player; this file only decides
// her orders. Several times a second she tries every heading in her head with the real sailing rules and takes the best. No drawing in here.
import { lastSeen, night } from './hours.js';
import { clamp, newShip, sail, targetSpeed, wrap180, wrap360 } from './sailing.js';
import { rigHealth, startRepair, stepRig, strain, canMend } from './rig.js';
import { few, typeOf } from './types.js';
import { GROUND, draughtOf, keelDepth, stepGround } from './ground.js';
import { GUNS, SHOT, awash, carry, chooseShot, fire, sight, stepGuns } from './guns.js';
import { shove } from './ram.js';
import { fend } from './dock.js';
import { TWEAKS } from './tweaks.js';
import { HULL, bestHull, startPlug, stepHull } from './carpenter.js';

export const FOE = {
  range: 100,              // metres she likes to fight at
  standoff: 420,           // how far off she waits while the player is in harbour
  think: 0.4,              // seconds between decisions
  look: 11,                // seconds she looks ahead
  react: [1.0, 0.7, 0.45], // seconds a green, able or crack crew takes to answer the helm in a crisis
  lay: [0.8, 0.45, 0.25],  // seconds they hold the target in their sights before firing
  strike: 12,              // with fewer hands than this (in 100) no ship can fight on
};
/** How good the enemy captain is. Shot, sails and hulls behave the same on both ships either way. load: gun drill; wide: how far her shots stray; lay: time to aim; think: seconds between decisions; wits: how much she cares about raking, the weather gage and your broadside; pace: her speed beside yours. */
export const EASE = { easy: { load: 0.6, wide: 1.7, lay: 1.8, think: 1.1, wits: 0.25, pace: 0.85 }, even: { load: 1, wide: 1, lay: 1, think: 0.4, wits: 1, pace: 0.93 } };
/** Her best speed beside yours while she is at peace: deep laden and in no hurry. pace in EASE is the same once she fights or runs. */
export const JOG = 0.6;
/** Guns run out this near make a peaceful ship uneasy for this many seconds: she still does not fight, but nobody will surprise her. */
export const WARY = { near: 350, secs: 60 };
export const SLOOPS = [['Black Joke', 'Tom Sutter'], ['Bachelor’s Folly', 'Abel Crane'], ['Night Heron', 'Will Dacre'], ['Hard Bargain', 'Nat Speke'], ['Sea Rat', 'Peter Vosk']]; // small fry, all invented. The famous ones are in famed.js
const rad = Math.PI / 180, bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z) / rad;
export function newFoe(x, z, heading, n = 0) {
  const s = newShip(x, z, heading); s.livery = 'pirate'; s.name = SLOOPS[n % SLOOPS.length][0]; s.captain = SLOOPS[n % SLOOPS.length][1];
  s.mind = { plan: 'fight', want: heading, next: 0, late: 0, aim: 0, nerve: 3, idle: 0, fall: 0, orders: { helm: 0, sail: 4 } }; return s;
}
/** Fair water to start a fight in: deep all round, and neither ship upwind of the other. */
export function meetingPlace(t, shore, from, limit, rng, far = 520) {
  let best = null, top = -1e9;
  const wide = limit * 0.9, near = limit > 1700 ? far + 700 : 0, pick = (c) => (near ? clamp(c + (rng() * 2 - 1) * near, -wide, wide) : (rng() * 2 - 1) * wide); // on a big board, somewhere near
  for (let i = 0; i < 360; i++) {
    const x = pick(t.x), z = pick(t.z), d = Math.hypot(x - t.x, z - t.z); let deep = 99;
    for (let k = 0; k < 8; k++) deep = Math.min(deep, -shore(x + Math.sin(k * Math.PI / 4) * 70, z + Math.cos(k * Math.PI / 4) * 70) * GROUND.slope); if (deep < draughtOf(t) + 2 || -shore(x, z) * GROUND.slope < 5) continue;
    const up = (x - t.x) * Math.sin(from * rad) - (z - t.z) * Math.cos(from * rad), score = -Math.abs(d - far) - Math.abs(up) * 0.7; if (score > top) { top = score; best = { x, z }; }
  }
  return best ?? { x: 0, z: 0 };
}
export const might = (s) => (s.hull + Math.min(130, s.crew / few(s, 1)) + rigHealth(s) * 0.5) / 2.5;
const SPARE = 35, badly = (s) => s.hull < 34 || s.crew < few(s, 34) || s.rig.mast === 'down';

/** The edge of the board holds a ship in, but leaves her way on so that she can always steer clear of it. */
export function bounds(s, E) { const off = Math.abs(s.x) > E || Math.abs(s.z) > E; s.x = clamp(s.x, -E, E); s.z = clamp(s.z, -E, E); return off; }
/** Lying still under a fort with a spring on her cable: her hands haul her round until her guns bear. */
function lieTo(s, from, dt) { const e = wrap180(s.mind.want - s.heading), k = Math.min(1, dt / 2); s.heading = wrap360(s.heading + clamp(e, -TWEAKS.forts.swing * dt, TWEAKS.forts.swing * dt)); s.speed -= s.speed * k; s.heel -= s.heel * k; s.turn = 0; s.leeway = 0; s.angle = wrap180(from - s.heading); }
const roomy = (f, world, r, deep) => Array.from({ length: 8 }, (_, k) => k * Math.PI / 4).every((a) => -world.shore(f.x + Math.sin(a) * r, f.z + Math.cos(a) * r) * GROUND.slope > draughtOf(f) + deep);
/** Is she to lie still and fire on the fort t? She does so at a fair distance, in deep water, clear of the others, until she is called off, driven off, or has a friend in her way. */
function berthed(f, t, d, world, env, dt) {
  const m = f.mind, near = TWEAKS.forts.lie[0], far = Math.min(TWEAKS.forts.lie[1], carry(f, 'round', t) * TWEAKS.forts.reach - 35); m.restive = Math.max(0, (m.restive ?? 0) - dt); const up = () => { if (m.spring) { m.spring = m.fast = false; m.next = 0; } return false; };
  if (!t.fort || m.plan !== 'fight' || f.off || f.ground || f.repair) return up();
  if (!m.spring) { if (m.restive || d < near || d > far || !roomy(f, world, 40, 1.5) || (m.near ?? []).some((q) => Math.hypot(q.x - f.x, q.z - f.z) < roomFor(f, q) + 15)) return false; m.spring = true; m.baulked = 0; }
  if (d < near - 40 || d > far + 30) return up(); /* no farther off than her guns are laid for */ const to = bearing(f, t); if (!m.fast) m.want = wrap360(to + (wrap180(f.heading - to) < 0 ? -90 : 90)); if (Math.abs(f.speed) < 1.2) m.fast = true;
  const g = wrap180(m.want - to) < 0 ? f.guns.stbd : f.guns.port; m.baulked = g.load >= 1 && env.foul?.(f, t) ? m.baulked + dt : 0; if (m.baulked > TWEAKS.forts.baulked) { m.restive = 25; return up(); } return true;
}
/** One step of a ship under orders: the same for whoever commands her. world: from, wind(x, z), shore, tide, limit, port. */
export function stepShip(s, orders, world, env, dt) {
  const w = world.wind(s.x, s.z), out = stepRig(s, orders, world.from, w, dt, env);
  if (s.off || s.ground) s.angle = wrap180(world.from - s.heading); else if (s.mind?.fast) lieTo(s, world.from, dt); else sail(s, orders, world.from, w, dt);
  out.push(...stepGround(s, orders, world.shore, world.tide, w, dt, env));
  if (!s.off && !s.ground && world.port && fend(s, world.port)) s.speed *= 1 - Math.min(1, dt * 4);
  shove(s, dt); bounds(s, world.edge);
  return out;
}
export function helmFor(s, want) { const e = wrap180(want - s.heading) - s.turn * 0.55, h = clamp(e / 16, -1, 1); return s.speed < -0.3 ? -h : h; }

/** How much room to leave another ship, between the middles of the two: more for one that cannot move. */
export const roomFor = (f, q) => (typeOf(f).deck + typeOf(q).deck) / 2 + (q.anchored || q.moored ? TWEAKS.steering.anchored : f.mind?.escort ? TWEAKS.steering.company : TWEAKS.steering.moving);
/** Is there a ship lying still across this course? Counted from further off than she thinks ahead, so that she alters early. */
function blocked(f, want) {
  let sum = 0; const u = Math.sin(want * rad), v = -Math.cos(want * rad), far = TWEAKS.steering.look; for (const q of f.mind.near ?? []) { if (!q.anchored && !q.moored && !(Math.abs(q.speed) < 0.5)) continue;
    const dx = q.x - f.x, dz = q.z - f.z, along = dx * u + dz * v, off = Math.abs(dx * v - dz * u), R = roomFor(f, q); if (along > 0 && along < far && off < R) sum -= 26 * (1 - along / far) * (1.2 - off / R); } return sum;
}
function judge(f, t, want, world, w, plan, wits = 1) { // sail this heading in her head and add up what she likes and fears
  const cruise = plan === 'cruise', me = { ...f, vx: 0, vz: 0 }, dt = 0.25, n = Math.round(FOE.look / dt), th = t.heading, tv = Math.max(0, t.speed) * 0.5144 * 3; let x = t.x, z = t.z, head = th, sum = blocked(f, want), was = f.angle; const chase = plan === 'fight' && Math.hypot(t.x - f.x, t.z - f.z) > (f.mind.parley ? 80 : t.fort ? 330 : 290), heavy = w * f.set / 4 > 11; // a crash gybe in this would hurt
  for (let i = 1; i <= n; i++) {
    sail(me, { helm: helmFor(me, want) }, world.from, w, dt); const time = i * dt; if (heavy && Math.abs(me.angle) > 140 && Math.abs(was) > 140 && me.angle * was < 0) sum -= 14; was = me.angle; if (time < 2) head += t.turn * dt;
    x += Math.sin(head * rad) * tv * dt; z -= Math.cos(head * rad) * tv * dt; if (i % 3) continue;
    const dx = me.x - x, dz = me.z - z, d = Math.hypot(dx, dz) || 1, toT = Math.atan2(-dx, dz) / rad, toMe = toT + 180;
    const depth = keelDepth(me, world.shore, -GROUND.range); if (depth < draughtOf(me) + 0.7) sum -= 9; else if (depth < draughtOf(me) + 3) sum -= 0.8;
    for (const q of f.mind.near ?? []) { const v = q.anchored || q.moored ? 0 : Math.max(0, q.speed) * 1.54 * time, R = roomFor(f, q), a = Math.hypot(me.x - q.x - Math.sin(q.heading * rad) * v, me.z - q.z + Math.cos(q.heading * rad) * v); if (a < R) sum -= 3 + 5 * (1 - a / R); } // room for every other ship, friend or stranger
    if (Math.abs(me.x) > world.limit || Math.abs(me.z) > world.limit) sum -= plan === 'run' ? 0.5 : 4 + (Math.max(Math.abs(me.x), Math.abs(me.z)) - world.limit) / 12; const easy = cruise && !f.mind.escort && !f.mind.wary; if (d < 26 && (!easy || Math.abs(wrap180(toT - me.heading)) < 60)) sum -= 5; if (me.speed < (easy ? 1.2 : 2)) sum -= 0.7; if (cruise) { if (!easy && d < (f.mind.escort ? 24 : 60)) sum -= 2; continue; } // a ship that suspects nothing lets you come close
    const hisOff = Math.min(...[-1, 1].map((k) => Math.abs(wrap180(toMe - head - k * 90)))), hisReady = !t.struck && t.guns?.out && d < 260 && hisOff < 16;
    const myBow = Math.abs(wrap180(toT - me.heading)), risk = hisReady ? (myBow < 28 || myBow > 152 ? 1.5 : 0.5) * clamp(1.4 - d / 260, 0.4, 1) * wits : 0;
    if (chase) continue; if (plan === 'run') { sum += d / 160 - risk * 1.3; continue; }
    if (plan === 'wait') { sum -= Math.abs(d - FOE.standoff) / 200; continue; }
    const like = t.fort ? TWEAKS.forts.off : FOE.range; sum -= d > like ? (d - like) / 90 : (like - d) / 70; sum -= risk * 0.7;
    if (d < 420) sum += 0.45 * wits * (dx * Math.sin(world.from * rad) - dz * Math.cos(world.from * rad)) / d; // to windward of him she can choose the moment
    for (const k of [-1, 1]) {
      const g = k < 0 ? f.guns.port : f.guns.stbd, off = Math.abs(wrap180(toT - me.heading - k * 90)); if (off > 13 || d > carry(me, g.shot, t) * 0.7 || g.load + time / GUNS.reload < 1 || awash(me, k)) continue;
      const along = Math.abs(wrap180(toT - head)); sum += 1.5 + (along < 30 || along > 150 ? 1.2 * wits : 0); break;
    }
  }
  if (cruise && f.mind.way) { const to = bearing(f, f.mind.way); sum += 1.6 * targetSpeed(Math.abs(wrap180(world.from - want)), w, 0.7, typeOf(f)) * Math.cos(wrap180(want - to) * rad); }
  if (chase) { // still a way off: what counts is how fast a course closes on where he will be, tacking if it must
    const lead = Math.min(20, Math.hypot(t.x - f.x, t.z - f.z) / 16), to = bearing(f, { x: t.x + Math.sin(th * rad) * tv * lead, z: t.z - Math.cos(th * rad) * tv * lead });
    const close = (h) => targetSpeed(Math.abs(wrap180(world.from - h)), w, 0.9, typeOf(f)) * Math.cos(wrap180(h - to) * rad); sum += 2.2 * (close(want) + (Math.abs(wrap180(want - f.heading)) < 25 ? 0.7 : 0));
  }
  return sum;
}
function pickShot(f, t, d, rng, plan) {
  if (f.mind.mate && t.hull < SPARE) return d > 110 && t.topmast ? 'chain' : 'grape'; // your mates know what a prize is worth
  if (d < 175 && t.topmast && (plan === 'run' || rng() < 0.3)) return 'chain';
  return d < 90 && rng() < (t.hull < 65 ? 0.6 : 0.25) ? 'grape' : 'round';
}
/** Her captain's turn: orders for helm, sail and guns. Returns shells she fires, and what she says or does. */
export function command(f, t, world, env, dt) {
  const m = f.mind, o = m.orders, out = [], shells = [], d = Math.hypot(t.x - f.x, t.z - f.z), w = world.wind(f.x, f.z), ease = env.ease ?? EASE.even, quiet = m.duty === 'clear' || m.calm || t.gone || t.struck || (t.moored && !t.moored.beach) || t.off, talk = !!m.parley; /* she comes after you, but holds her fire */
  if (f.struck || f.gone) { o.helm = 0; o.sail = 0; f.guns.out = false; return { out, shells }; }
  // is it time to fight, run, wait or give up?
  const hurt = badly(f), losing = might(f) < might(t) - 6, was = m.plan; m.plan = m.calm ? 'cruise' : m.trader ? (m.bold ? 'fight' : 'run') : quiet ? 'wait' : m.mate ? 'fight' : hurt && losing ? 'run' : m.plan === 'run' && (hurt || losing) ? 'run' : 'fight';
  if (m.plan === 'run' && was !== 'run' && !m.trader) out.push({ type: 'flees' });
  if (f.crew < few(f, FOE.strike) && !m.mate) { f.struck = true; out.push({ type: 'strikes' }); return { out, shells }; }
  if (hurt && losing && !quiet && !m.mate && !m.trader && d < 190 && (m.nerve -= dt) < 0) { m.nerve = 3; if (env.rng() < 0.04 + (env.mercy ?? 0) * 0.05 + clamp((34 - Math.min(f.hull, f.crew / few(f, 1))) / 110, 0, 0.3) + (f.rig.mast === 'down' ? 0.08 : 0)) { f.struck = true; out.push({ type: 'strikes' }); return { out, shells }; } }
  m.lead = m.plan === 'run' && d > TWEAKS.escape.lead * night.eye ? (m.lead ?? 0) + dt : 0; /* the same rule as yours, in flee.js */
  if (m.plan === 'run' && (m.lead > TWEAKS.escape.hold || (d > 330 && Math.max(Math.abs(f.x), Math.abs(f.z)) > world.limit))) { f.away = true; out.push({ type: 'escapes' }); return { out, shells }; }
  if (m.calm && !m.escort && !m.trader && (!m.way || (m.roam -= dt) < 0 || Math.hypot(m.way.x - f.x, m.way.z - f.z) < 110)) { m.way = meetingPlace(f, world.shore, world.from, world.limit, env.rng, 700); m.roam = 120; } // about her own business
  // helm: a crisis first, then the best heading she can find
  if (f.ground) { f.ground.work = true; f.ground.hands ??= 5; o.helm = 0; }
  else if (berthed(f, t, d, world, env, dt)) { o.sail = 0; o.helm = helmFor(f, m.want); m.fall = m.tack = m.wear = 0; }
  else if (!f.off) {
    m.missed = Math.max(0, (m.missed ?? 0) - dt); const L = typeOf(f).lay, idle = m.trader && m.calm; if (Math.abs(f.angle) < 44 + L && f.speed < 1.8 && !m.fall) { m.fall = Math.sign(f.angle) || 1; m.fell = 0; if (!m.calm && wrap180(world.from - m.want) * f.angle < 0) m.missed = 60; /* she would not go about */ } else if (m.fall && ((m.fell = (m.fell ?? 0) + dt) > 12 || f.speed > (m.trader && m.calm ? 2.5 : 3.6)) && Math.abs(f.angle) > 58 + L) m.fall = 0; /* in a light wind she may never reach that speed */
    if (m.fall && Math.abs(f.angle) > 25) m.fall = Math.sign(f.angle); // never try to fall off through the wind
    if (m.wear && f.angle * m.wear > 0 && Math.abs(f.angle) < 135) { m.wear = 0; m.hold = 60; } if (m.hold > 0) m.hold -= dt; // having come round, she stands on for a while
    if (m.wear) { m.fall = m.tack = 0; m.want = wrap360(world.from - (f.angle * m.wear > 0 || Math.abs(f.angle) > 140 ? m.wear * 115 : 180)); } // wearing round: her stern goes through the wind instead of her bow
    else if (m.fall) { m.want = wrap360(world.from - m.fall * (78 + L)); m.tack = 0; } // caught in irons: fall off on one side, and gather way before trying anything else
    else if (m.tack && (m.about += dt) < 9 + L * 0.5 && f.speed > 0.8 && !(f.angle * m.tack > 48 + L)) { /* half way through a tack: see it out */ }
    else if ((m.next -= dt) <= 0) {
      m.tack = 0; if (!m.calm && f.speed < 2.5 && wrap180(world.from - m.want) * f.angle < 0 && Math.abs(wrap180(world.from - m.want)) + Math.abs(f.angle) < 180) m.missed = 60; /* too slow by now to go through with it */
      m.next = ease.think; let top = -1e9, best = m.want; const plan = m.plan;
      const close = L ? [world.from + 52 + L, world.from - 52 - L] : []; if (m.escort) { close.push(t.heading); if (m.way) close.push(bearing(f, m.way)); } // following: your own course, and straight for her station
      // a square-rigger's own best courses to windward, between the points of the compass
      for (let k = -1; k < 24 + close.length; k++) { const h = k < 0 ? m.want : k > 23 ? wrap360(close[k - 24]) : k * 15, off = Math.abs(wrap180(world.from - h)); const twa = wrap180(world.from - h); if (!idle && f.speed < (m.escort ? 3.2 : m.trader ? 1.9 : w > 25 ? 4 : 2.5) && twa * f.angle < 0 && Math.abs(twa) + Math.abs(f.angle) < 180) continue; // too slow to tack
        if (off < 50 + L || off > (m.escort ? 178 : w > 13 ? 155 : 168)) continue; const v = judge(f, t, h, world, w, plan, ease.wits) + (idle && twa * f.angle < 0 ? (m.hold > 0 ? -12 : -2.5) : 0) + (k < 0 ? (m.calm && !m.escort && !m.wary && d < 220 ? 5 : 1.2) : 0) - Math.abs(wrap180(h - f.heading)) * 0.004; if (v > top) { top = v; best = h; } }
      if (!m.calm && !m.escort && (d > 330 || t.fort) && f.speed < 5 && wrap180(world.from - best) * f.angle < 0 && Math.abs(wrap180(best - f.heading)) > 140 && roomy(f, world, 110, 0.7)) m.wear = Math.sign(wrap180(world.from - best)); /* nearly astern of her: choose one way round and keep to it */
      if (m.missed && !m.calm && (d > 330 || t.fort) && wrap180(world.from - best) * f.angle < 0 && Math.abs(wrap180(world.from - best)) + Math.abs(f.angle) < 180 && roomy(f, world, 110, 0.7)) { m.wear = Math.sign(wrap180(world.from - best)); m.missed = 0; } /* so she wears round instead */
      if (m.plan === 'fight' && !m.calm && !m.wear && (d > 330 || t.fort) && f.speed < (w > 25 ? 4 : 2.5)) { const to = bearing(f, t), side = wrap180(world.from - to); if (Math.abs(wrap180(best - to)) > 90 && side * f.angle < 0 && roomy(f, world, 110, 0.7)) m.wear = Math.sign(side); } /* standing away from her mark, and too slow to go about */
      m.want = best; if (m.escort || (m.trader && m.calm)) { const twa = wrap180(world.from - best); if (twa * f.angle < 0 && Math.abs(twa) + Math.abs(f.angle) < 180) { if (idle && (L > 5 || f.speed < 3.6)) m.wear = Math.sign(twa); else { m.tack = Math.sign(twa); m.about = 0; } } }
    }
    if (f.ev && !f.ev.lost) { m.late += dt; o.helm = m.late > FOE.react[env.crew] ? -f.ev.side : 0; } else { m.late = 0; o.helm = helmFor(f, m.want); }
    // sail: as much as the wind allows, but fighting sail once the guns are busy
    const top = m.escort || (m.trader && m.calm) ? m.top : m.calm ? 2 : m.plan === 'fight' && d < 330 ? 3 : 4, a = Math.abs(wrap180(world.from - f.heading)); let s = top; while (s > 1 && strain({ ...f, set: s }, a, w * 1.12) > 0.97) s--;
    const mending = !!f.repair || (canMend(f.rig) && (f.rig.mast === 'down' || (f.rig.main < 0.3 && f.rig.head < 0.3) || ((d > 380 || m.escort) && (f.rig.main < 0.7 || f.rig.head < 0.7))));
    if (mending && (f.rig.mast === 'down' || !f.repair)) { if (f.rig.mast !== 'down') s = 0; if (!f.repair) startRepair(f); } else if (f.repair) s = 0;
    o.sail = s > o.sail && s < 4 && strain({ ...f, set: s }, a, w * 1.12) > 0.88 ? o.sail || 1 : s;
  }
  // the hull: she plugs holes when she is clear of you, running, or in danger of sinking
  if (!f.plug && !f.repair && f.hull < HULL.leak + 5 + (m.plan !== 'fight' || d > 330 ? 20 : 0)) startPlug(f, m.escort ? 1e9 : d); else if (f.plug && m.plan === 'fight' && d < 250 && f.hull > HULL.leak + 14) f.plug = false;
  // guns
  const q = m.escort ? env.foe : quiet || talk || m.blind ? null : t, far = q ? Math.hypot(q.x - f.x, q.z - f.z) : 1e9; // a ship in your line fires only at what comes into her sights
  if (far < (m.escort ? 300 : m.trader && !m.bold ? 150 : 460) && !f.guns.out) { f.guns.out = true; out.push({ type: 'opens' }); } if (far > 620) f.guns.out = false; if (m.touchy && (f.battery ?? 1) > 0) f.guns.out = true; /* somebody has hit her, and she is waiting to hear that it was a mistake */
  if (q) for (const side of [-1, 1]) {
    const g = side < 0 ? f.guns.port : f.guns.stbd, k = SHOT[g.shot], v = sight(f, side, q); if (m.mate && q.hull < SPARE && g.shot === 'round') { chooseShot(f, side, pickShot(f, q, far, env.rng, m.plan)); continue; }
    if (g.load >= 1 && g.shot !== 'round' && far > carry(f, g.shot, q) && !(m.mate && q.hull < SPARE)) { if ((m.idle += dt) > 5) { m.idle = 0; chooseShot(f, side, 'round'); } continue; }
    if (g.load < 1 || f.guns.run < 1 || Math.abs(v.off) > 9 || v.dist > carry(f, g.shot, q) * (g.shot === 'round' ? (q.fort ? TWEAKS.forts.reach : 0.675) : 0.85) || awash(f, side) || env.foul?.(f, q)) continue;
    m.idle = 0; m.aim += dt; if (m.aim < FOE.lay[env.crew] * ease.lay) break;
    const shot = fire(f, side, q, env); if (shot.ok) { m.aim = 0; shells.push(...shot.shells); chooseShot(f, side, pickShot(f, q, far, env.rng, m.plan)); }
    break;
  }
  return { out, shells };
}
/** She has been attacked: from now on she fights. True if that is news to her. */
export function provoke(f) { if (!f.mind?.calm) return false; f.mind.calm = false; if (f.shaken) f.shaken = f.mind.freed = false; f.mind.warned = true; f.mind.next = 0; return true; }
/** Everything she does in one step. */
export function stepFoe(f, t, world, env, dt) {
  if (f.mind) t = lastSeen(f, t, TWEAKS.escape.lead, env.rng, dt);
  const m = f.mind; if (world.ships) m.near = world.ships.filter((q) => q !== f && q !== t && !q.gone && Math.abs(q.x - f.x) < TWEAKS.steering.look + 60 && Math.abs(q.z - f.z) < TWEAKS.steering.look + 60); f.pace = m.escort ? m.pace ?? 1 : m.mate ? 1 : m.trader ? (m.calm ? 0.8 : 1) : m.calm ? JOG : env.ease?.pace ?? 1; if (m.calm && !m.escort) m.wary = t.guns?.run > 0.3 && !t.moored && !t.gone && Math.hypot(t.x - f.x, t.z - f.z) < WARY.near ? WARY.secs : Math.max(0, (m.wary ?? 0) - dt);
  const c = command(f, t, world, env, dt), e = stepShip(f, f.mind.orders, world, env, dt); stepGuns(f, m?.fast ? dt * TWEAKS.forts.pace : dt, env); const h = stepHull(f, t.gone || t.struck || f.mind.escort ? 1e9 : Math.hypot(t.x - f.x, t.z - f.z), env, dt).filter((v) => v.type !== 'say'); return { events: [...c.out, ...e, ...h], shells: c.shells };
}
