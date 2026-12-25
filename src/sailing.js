// Sailing rules for the mockup's sloop. No drawing or page code in here.
// Angles in degrees, compass style (0 = north, 90 = east). Speeds in knots.
import { on } from './chores.js';
import { YARD } from './yard.js';
import { TYPES, typeOf } from './types.js';
import { newGuns } from './guns.js';
import { newRig, power as rigPower } from './rig.js';
export const TUNE = {
  timeScale: 3,        // how many times faster than life the ship covers ground
  closest: 50,         // closest a sloop sails to the true wind; the rest is in types.js
};
export const SAILS = [
  { name: 'Furled', power: 0 },
  { name: 'Storm', power: 0.25 },
  { name: 'Reefed', power: 0.5 },
  { name: 'Battle', power: 0.8 },
  { name: 'Full', power: 1 },
];
const rad = Math.PI / 180;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const wrap180 = (a) => ((a + 180) % 360 + 360) % 360 - 180;
export const wrap360 = (a) => (a % 360 + 360) % 360;

function polar(a, POLAR) {
  for (let i = 1; i < POLAR.length; i++) if (a <= POLAR[i][0]) {
    const [a0, f0] = POLAR[i - 1], [a1, f1] = POLAR[i];
    return f0 + (f1 - f0) * (a - a0) / (a1 - a0);
  }
  return POLAR.at(-1)[1];
}
export function heelFor(angle, wind, power, T = TYPES.sloop) {
  const side = Math.sin(clamp(angle, 0, 180) * rad) * (angle > 100 ? 0.75 : 1);
  return Math.min(36, 17 * T.heel * (wind / 18) ** 2 * power * side);
}
/** Steady speed for a wind angle (0 to 180), wind strength and sail power. */
export function targetSpeed(angle, wind, power, T = TYPES.sloop) {
  const best = T.top * (1 - Math.exp(-wind * Math.sqrt(power) / T.light));
  const over = Math.max(0, heelFor(angle, wind, power, T) - 18);
  return Math.max(best * polar(angle, T.polar) * (1 - Math.min(0.35, over * 0.03)), power > 0 ? T.oars ?? 0 : 0); // a galley rows when the wind will not serve
}
export const newShip = (x, z, heading) => ({ type: 'sloop', livery: 'ours', x, z, heading, speed: 0, turn: 0, heel: 0, leeway: 0, angle: 0,
  set: 4, rig: newRig(), load: 0, over: 0, calm: 0, nextRoll: 0, gustWas: 0, push: 0, knock: 0, ev: null, rest: 5, near: false, lastSide: 0, repair: null, fell: 1,
  sweet: 0, kind: 'sloop', trim: 1, battery: 5, hold: 40, cargo: {}, laden: 0, fit: {}, // how fast her hull is, guns a side, tons she can carry, and what is in her
  hull: 100, crew: 80, morale: 60, ground: null, off: null, moored: null, depth: 99, guns: newGuns(),
  plug: false, last: null, tired: false, leakTold: 0, weed: 0, // hands at the hull, foundering, and an old ship (carpenter.js)
  rigging: 100, strain: 0, vx: 0, vz: 0, gone: 0, struck: false,   // damage from gunfire, and being shoved by another hull
  get mast() { return this.rig.mast !== 'down'; }, set mast(up) { if (!up) Object.assign(this.rig, { mast: 'down', topmast: false, main: 0, head: 0, top: 0 }); },
  get topmast() { return this.rig.topmast; }, set topmast(up) { if (!up) { this.rig.topmast = false; this.rig.top = 0; } } });

/** Weed on her bottom, 0 to 100: how fast it grows each second at sea, and the speed it costs at its worst. */
export const FOUL = { grow: 0.02, drag: 0.22 };
/** No two ships of one design sail alike. sweet runs from -1, a dull one, to 1: how much each is worth in speed, in turning, and in degrees nearer the wind. Copper is smooth as well as clean. */
export const FEEL = { speed: 0.05, turn: 0.07, point: 3, copper: 1.03 };
/** What a full hold costs: speed, quickness on the helm, time to gather way (and to lose it), and how much less she heels. */
export const CARGO = { speed: 0.15, turn: 0.15, slow: 0.35, stiff: 0.2 };
/** Moves the ship on. orders.helm is -1 (port) to 1 (starboard); The sail actually set is s.set (see rig.js). */
export function sail(s, orders, windFrom, wind, dt) {
  const twa = wrap180(windFrom - s.heading);           // positive: wind over the starboard side
  const a = Math.abs(twa), power = rigPower(s), T = typeOf(s), fine = s.sweet ?? 0, full = on.hold ? s.laden ?? 0 : 0, near = a < 90 ? a + FEEL.point * fine + (s.close ?? 0) * Math.min(1, (90 - a) / 25) : a; // close: a ship following you is let point nearly as high as you do
  // trim: how fast her hull is beside a sloop's; laden: how full her hold is, 0 to 1
  let goal = targetSpeed(near, wind, power, T) * (1 + FEEL.speed * fine) * (s.fit?.copper ? FEEL.copper : 1) * (0.55 + 0.45 * s.hull / 100) * (s.plug ? 0.8 : 1) * (s.tired ? 0.93 : 1) * (on.careen ? 1 - FOUL.drag * s.weed / 100 : 1) * (s.pace ?? 1) * (s.trim ?? 1) * (1 - CARGO.speed * full); s.weed = on.careen ? Math.min(100, s.weed + FOUL.grow * (s.fit?.copper ? YARD.weed : 1) * dt) : 0; // a hurt hull drags
  const headToWind = near < 38 + T.lay && power > 0 && !T.oars;
  if (headToWind) goal = -1.2;                          // sails aback: she loses way, then makes a sternboard
  s.speed += (goal - s.speed) * Math.min(1, dt / ((1 + CARGO.slow * full) * (goal > s.speed ? T.accel : T.carry * (1 - clamp((wind - 18) / 40, 0, 0.55)))));
  s.speed -= s.speed * Math.min(0.5, Math.abs(s.turn) * 0.006 * dt);
  const bite = clamp(s.speed / 4.5, -0.35, 1);            // no way on, no steering
  let turn = orders.helm * T.turn * (1 + FEEL.turn * fine) * (1 - CARGO.turn * full) * bite;
  if (a < TUNE.closest + T.lay - (s.close ?? 0) && s.speed < 1.5 && power > 0) turn -= (Math.sign(twa) || 1) * 2.5; // the bow falls off
  s.turn += (turn - s.turn) * Math.min(1, dt / 0.8);
  s.heading = wrap360(s.heading + (s.turn + s.push) * dt);
  const heel = headToWind ? 0 : heelFor(a, wind, power, T) * (1 - CARGO.stiff * full) * Math.sign(twa) + s.knock * (Math.sign(twa) || 1);
  s.heel += (heel - s.heel) * Math.min(1, dt / 1.2);
  s.leeway = 0.055 * wind * (0.25 + power * 0.75) * Math.sin(a * rad) * (1 - 0.6 * clamp(s.speed / 9, 0, 1));
  const go = 0.5144 * (s.haste ?? TUNE.timeScale) * dt, h = s.heading * rad, d = (windFrom + 180) * rad;
  s.x += (Math.sin(h) * s.speed + Math.sin(d) * s.leeway) * go;
  s.z += (-Math.cos(h) * s.speed - Math.cos(d) * s.leeway) * go;
  s.angle = twa;
  return s;
}
export function pointOfSail(twa, speed, T = TYPES.sloop) {
  const a = Math.abs(twa);
  if (a < 42 + T.lay) return T.oars ? 'Under oars' : speed < 1.5 ? 'In irons' : 'Head to wind';
  if (a < 62 + T.lay) return 'Close-hauled';
  if (a < 82 + T.lay / 2) return 'Close reach';
  if (a < 102) return 'Beam reach';
  if (a < 155) return 'Broad reach';
  return 'Running';
}
