// Broadsides: loading, laying, flight and damage. No drawing in here. Dice stay hidden, as everywhere else.
import { TUNE, clamp, wrap180 } from './sailing.js';
import { spirit, HEAVY } from './rig.js';
import { YARD } from './yard.js';
import { longOf, manned, typeOf } from './types.js';
import { canLoad, spend } from './locker.js';
import { TWEAKS } from './tweaks.js';

export const SHOT = {
  round: { name: 'Round', range: 400, speed: 160, hull: [3, 6], rig: [0, 2], crew: [0, 2], aloft: 0.2, lift: 0, strain: 0.25 },
  chain: { name: 'Chain', range: 200, speed: 120, hull: [0, 1], rig: [5, 9], crew: [0, 1], aloft: 0.75, lift: 7, strain: 1 },
  grape: { name: 'Grape', range: 120, speed: 140, hull: [0, 0], rig: [0, 1], crew: [4, 8], aloft: 0.05, lift: 0.8, strain: 0 },
  scrap: { name: 'Scrap', ...TWEAKS.scrap },
};
export const GUNS = { reload: 15, gravity: 20, train: 12, awash: 20, spread: [2.4, 1.5, 0.9], lay: [0.10, 0.06, 0.03] };
const rad = Math.PI / 180;
// Each hit aloft adds strain, and every chain hit rolls against the strain so far: about 1% for the first, more each time.
export const FALL = { mast: 0.012, topmast: 0.03 };
export const newGuns = () => ({ out: false, run: 0, port: { load: 1, shot: 'round' }, stbd: { load: 1, shot: 'round' } });
const roll = (rng, [a, b]) => a + rng() * (b - a), bell = (rng) => (rng() + rng() + rng() - 1.5) * 1.15;
export const awash = (s, side) => side * s.heel < -GUNS.awash;
export function chooseShot(s, side, kind) { // each broadside is loaded on its own; changing its shot means drawing and loading again
  const g = side < 0 ? s.guns.port : s.guns.stbd; if (g.shot === kind) return true; if (!canLoad(s, side, kind)) return false; g.shot = kind; g.load = 0; return true;
}
/** Hands for the guns: fewer when men are down, or aloft minding a full press of sail. Battle sail and less frees them. */
export const gunners = (s) => (0.4 + 0.6 * manned(s)) * (1.15 - 0.3 * clamp(s.set - 3, 0, 1)) * (s.hired?.gunner ? 1.12 : 1);
// shot through the canvas: each time the rigging falls past a mark, a sail goes
const TEARS = [[75, 'main', 0.5], [60, 'head', 0.5], [52, 'top', 0.5], [45, 'main', 0], [32, 'head', 0]];
const tear = (s, was) => { for (const [mark, k, v] of TEARS) if (was >= mark && s.rigging < mark) s.rig[k] = Math.min(s.rig[k], v); };
export function stepGuns(s, dt, env) {
  s.guns.run = clamp(s.guns.run + (s.guns.out ? 1 : -1) * dt * HEAVY.pace[env.crew] * spirit(s) / 2, 0, 1);
  const hands = s.ground?.work || s.repair || s.plug ? 0.5 : 1;       // hands at other work load slowly
  if (s.flare > 0) s.flare -= dt;
  for (const g of [s.guns.port, s.guns.stbd]) g.load = Math.min(1, g.load + dt * HEAVY.pace[env.crew] * spirit(s) * hands * gunners(s) * (env.ease?.load ?? 1) * (s.fit?.guns ? YARD.load : 1) / GUNS.reload);
}
/** How far her shot carries, in metres. Better guns carry further, but a fort stands high and gets no less warning. */
export const carry = (s, shot, t = null) => SHOT[shot].range * (s?.fit?.guns && !t?.fort ? TWEAKS.guns.further : 1);
/** Bearing and range of the target from one broadside. */
export function sight(s, side, t) {
  // good gunners lead a moving target: they aim at where she will be when the shot arrives
  const shot = (side < 0 ? s.guns.port : s.guns.stbd).shot, kind = SHOT[shot], run = Math.max(0, t.speed) * 0.5144 * TUNE.timeScale * (Math.hypot(t.x - s.x, t.z - s.z) / kind.speed + 0.22);
  const dx = t.x + Math.sin(t.heading * rad) * run - s.x - Math.sin(s.heading * rad) * Math.max(0, s.speed) * 0.34, dz = t.z - Math.cos(t.heading * rad) * run - s.z + Math.cos(s.heading * rad) * Math.max(0, s.speed) * 0.34, dist = Math.hypot(dx, dz), off = wrap180(Math.atan2(dx, -dz) / rad - s.heading - side * 90);
  return { dist, off, bears: Math.abs(off) <= 20 && dist < carry(s, shot, t) * 1.1 };
}
/** Each gun is fired as it bears, so a broadside at a narrow stern is not half wasted, and with her stern or bow in view that is what they aim for. Gives, for a gun at z along the deck, the degrees it is laid off the rest. A ship that lies square to you is shot at as before, all guns together. */
function laid(s, side, t, look, aim) {
  if (!look?.bears || t.fort) return () => 0; const R = TWEAKS.rake, line = (s.heading + side * 90 + aim - t.heading) * rad, end = Math.cos(line) ** 2, long = 9.4 * longOf(t), beam = 3.3 * typeOf(t).wide * Math.abs(Math.cos(line));
  const f = clamp((Math.abs(Math.cos(line)) - Math.cos(R.seen[1] * rad)) / (Math.cos(R.seen[0] * rad) - Math.cos(R.seen[1] * rad)), 0, 1), h = s.heading * rad, th = t.heading * rad, near = (Math.sin(th) * (s.x - t.x) - Math.cos(th) * (s.z - t.z) > 0 ? 1 : -1) * long; /* f: how much of an end-on shot it is */
  const mid = f * R.end * near * (-Math.sin(th) * Math.sin(h) - Math.cos(th) * Math.cos(h)), wide = R.within * (beam + (1 - f) * long * Math.abs(Math.sin(line)));
  return (z) => clamp(side * Math.atan2(mid + clamp(z, -wide, wide) - z, look.dist) / rad * Math.max(end, f), -GUNS.train, GUNS.train);
}
/** How one ball goes into a hull. lx, lz: where it is, just inside her, across and along (forward is minus); ux, uz: the way it flies; wide, long: half her beam and half her length. end: through her 'stern' or 'bow', or null for the side; bite: how squarely it strikes, 0 to 1; deck: how much of the deck it crosses, 1 for once across her beam. */
export function strike(lx, lz, ux, uz, wide, long) {
  const R = TWEAKS.rake, back = (p, u, half) => (Math.abs(u) < 1e-6 ? 1e9 : (u > 0 ? p + half : half - p) / Math.abs(u)), on = (p, u, half) => (Math.abs(u) < 1e-6 ? 1e9 : (u > 0 ? half - p : p + half) / Math.abs(u));
  const cheek = uz > 0 && lz < -long * 0.43 && Math.abs(uz) > Math.abs(ux), end = cheek ? 'bow' : back(lz, uz, long) < back(lx, ux, wide) ? (uz > 0 ? 'bow' : 'stern') : null; /* the bow is round: from ahead, shot that strikes its cheek goes in there too, but less squarely */
  const square = end ? Math.abs(uz) * (cheek ? R.bow : 1) : Math.abs(ux), deck = clamp((Math.min(back(lx, ux, wide), back(lz, uz, long)) + Math.max(0, Math.min(on(lx, ux, wide), on(lz, uz, long)))) / (2 * wide), 0.3, R.most);
  return { end, bite: R.glance + (1 - R.glance) * square ** 2, deck };
}
export function fire(s, side, t, env) {
  const g = side < 0 ? s.guns.port : s.guns.stbd;
  if (s.guns.run < 1) return { ok: false, why: s.guns.out ? 'Still running out!' : 'Run out the guns first.' };
  if (g.load < 1) return { ok: false, why: 'Still loading!' }; if (awash(s, side)) return { ok: false, why: 'Lee ports are under water! Ease her upright first.' };
  const kind = SHOT[g.shot], look = t && sight(s, side, t), aim = look?.bears ? clamp(look.off, -GUNS.train, GUNS.train) : 0, dist = look?.bears ? look.dist : carry(s, g.shot, t) * 0.7;
  g.load = 0; s.flare = TWEAKS.hours.flash; const shot = g.shot, dry = spend(s, side, shot) ? shot : null; if (dry) g.shot = 'round'; // that was the last of it
  const wide = GUNS.spread[env.crew] * (env.ease?.wide ?? 1) * (s.fit?.guns ? YARD.wide : 1) * (1 + clamp(Math.abs(t?.speed ?? 0) / 7, 0, 1.3)); // a ship under way is a harder mark
  const bear = laid(s, side, t, look, aim);
  const h = s.heading * rad, T0 = typeOf(s), out = 0.35 + 3.25 * T0.wide, shells = T0.places.slice(0, s.battery ?? 5).map((z, i) => {
    const d = (s.heading + side * 90 + aim + bear(z) + bell(env.rng) * wide) * rad, T = dist / kind.speed, y = 1.6 * T0.tall;
    // heel lifts the windward guns and drops the lee ones; good gunners allow for most of it
    const tilt = side * s.heel * GUNS.lay[env.crew] + bell(env.rng) * wide * 0.55;
    return { shot, side, gun: i, wait: 0.01 + i * 0.11, age: 0, x: s.x + Math.cos(h) * side * out - Math.sin(h) * z, z: s.z + Math.sin(h) * side * out + Math.cos(h) * z, y, x0: s.x, z0: s.z, from: s,
      vx: Math.sin(d) * kind.speed, vz: -Math.cos(d) * kind.speed, vy: GUNS.gravity * T / 2 + kind.lift / Math.max(0.2, T) + tilt * rad * kind.speed };
  });
  return { ok: true, shells, dry };
}
export const newHulk = (x, z, heading) => ({ x, z, x0: x, z0: z, vx: 0, vz: 0, turn: 0, speed: 0, heading, hull: 100, rigging: 100, crew: 100, gone: 0, struck: false, strain: 0, topmast: true, mast: true });
/** target: one ship, or a list of ships that any of these shots may strike. */
export function stepShells(shells, target, dt, env) {
  const out = [], targets = Array.isArray(target) ? target : [target];
  for (const b of shells) {
    if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0) { const u = b.from.x - b.x0, v = b.from.z - b.z0; b.x += u; b.z += v; b.x0 += u; b.z0 += v; out.push({ type: 'bang', b }); } continue; } // the gun has moved on with the ship
    b.age += dt; const n = 4, q = dt / n;
    for (let k = 0; k < n && !b.done; k++) {
      b.vy -= GUNS.gravity * q; b.x += b.vx * q; b.y += b.vy * q; b.z += b.vz * q;
      for (const t of targets) if (t && !t.gone && !b.done) {
        const h = t.heading * rad, dx = b.x - t.x, dz = b.z - t.z, lx = dx * Math.cos(h) + dz * Math.sin(h), lz = -dx * Math.sin(h) + dz * Math.cos(h);
        const Q = typeOf(t), L = longOf(t), lw = lz / L, rail = 2.9 * Q.tall, hullHit = Math.abs(lw) < 9.4 && Math.abs(lx) < 3.3 * Q.wide * (1 - Math.max(0, -lw - 4) / 9) && b.y > -0.3 && b.y < rail, high = Math.abs(lx) < 2.6 * Q.wide && lw > -14 && lw < 12 && b.y >= rail && b.y < (t.mast ? 16.1 : 1.1) + rail;
        if (hullHit && env.spare?.(t)) { b.done = true; out.push({ type: 'spared', b, t }); continue; } /* a friend: no harm done */
        if (hullHit || (high && !env.spare?.(t) && !b.tried && (b.tried = true) && env.rng() < SHOT[b.shot].aloft)) {
          const v = Math.hypot(b.vx, b.vz) || 1, In = hullHit ? strike(lx, lz, (b.vx * Math.cos(h) + b.vz * Math.sin(h)) / v, (-b.vx * Math.sin(h) + b.vz * Math.cos(h)) / v, 3.3 * Q.wide, 9.4 * L) : null, rake = In?.end && In.deck >= TWEAKS.rake.called ? In.end : null, K = SHOT[b.shot], far = clamp(1.25 - Math.hypot(b.x - b.x0, b.z - b.z0) / carry(b.from, b.shot, t) / 1.6, 0.25, 1) * (b.from.heavy ?? typeOf(b.from).weight ?? 1);
          const m = In ? In.bite * (1 + (In.deck - 1) * (b.shot === 'grape' || b.shot === 'scrap' ? TWEAKS.rake.grape : TWEAKS.rake.crew)) : 1, r = env.rng, was = t.rigging;
          t.hull -= roll(r, K.hull) * (hullHit ? 1 : 0) * far * (In?.bite ?? 1) * (In?.end ? TWEAKS.rake.ends : 1) * (t.moored?.beach ? 0.6 : 1) / Q.tough; t.crew -= roll(r, K.crew) * (hullHit ? m : 0.4) * far * Math.max(1, t.crew / 100) ** 0.8 * (t.hired?.surgeon ? 0.7 : 1); t.rigging -= roll(r, K.rig) * (hullHit ? 0.35 : 1) * far / Q.tough;
          for (const k of ['hull', 'crew', 'rigging']) t[k] = clamp(t[k], 0, k === 'crew' ? 900 : 100);
          if (t.rig) { tear(t, was); t.morale = clamp(t.morale - (rake ? 0.8 : 0.4), 0, 100); }
          if (!hullHit && t.mast && K.strain) {
            t.strain += K.strain * far / Q.tough; const p = t.strain * K.strain;
            if (r() < FALL.mast * p) { t.mast = t.topmast = false; t.rigging = Math.min(t.rigging, 8); out.push({ type: 'mast', b, t }); }
            else if (t.topmast && r() < FALL.topmast * p) { t.topmast = false; t.rigging = Math.min(t.rigging, 60); out.push({ type: 'topmast', b, t }); }
          }
          b.done = true; out.push({ type: 'hit', b, t, lx, lz, rake, end: In?.end ?? null, hull: hullHit });
        }
      }
      if (!b.done && b.y < 0) { b.done = true; out.push({ type: 'splash', b }); }
    }
  }
  return out;
}
