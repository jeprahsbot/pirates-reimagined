// Heavy weather: strain on the rig, hidden dice (the player is never shown a roll), damage and repairs, and losing control of the ship. No drawing in here.
import { on } from './chores.js';
import { TWEAKS } from './tweaks.js';
import { YARD } from './yard.js';
import { boomed, typeOf } from './types.js';
import { SAILS, clamp, wrap180 } from './sailing.js';

export const HEAVY = {
  safe: [60, 45, 33, 25, 18],     // most true wind each sail setting stands: furled, storm, reefed, battle, full
  grace: 4,                       // seconds from the warning to the first roll
  every: 6,                       // seconds between rolls while she stays overpressed (a gust rolls at once)
  react: [1.6, 2.2, 3.2],         // seconds to save her: green, able, crack crew
  pace: [0.65, 1, 1.4],           // how fast the crew works
  need: [5, 7, 9],                // two dice must reach this at low, high and extreme risk
};
/** How willingly the crew works: 0.7 when wretched, 1 when steady, 1.3 when in high spirits. */
export const spirit = (s) => 0.7 + 0.6 * s.morale / 100;
const cheer = (s, n) => { s.morale = clamp(s.morale + n, 0, 100); };
export const CREWS = ['Green', 'Able', 'Crack'];
export const RISK = ['Safe', 'Low', 'High', 'Extreme'];
export const newRig = () => ({ main: 1, head: 1, top: 1, topmast: true, sprit: true, mast: 'up' }); // sails: 1 whole, 0.8 patched, 0.5 split, 0 blown out
export const mulberry = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lerpAt = (list, x) => { const i = Math.min(list.length - 2, Math.floor(x)); return list[i] + (list[i + 1] - list[i]) * (x - i); };
export const maxSail = (rig) => (rig.mast === 'down' ? 0 : rig.mast === 'jury' ? 1 : 4);

export function power(s) {
  const r = s.rig; if (r.mast === 'down') return 0;
  const topShare = clamp(s.set - 3, 0, 1) * 0.2;
  return lerpAt(SAILS.map((q) => q.power), s.set) * ((0.62 * r.main + 0.38 * r.head * (r.sprit ? 1 : 0.5)) * (1 - topShare) + topShare * r.top);
}
/** 1 means the rig is at its limit. Uses the wind felt on deck, so running before it hides the danger. */
export function strain(s, a, w) {
  if (s.set < 0.05 || s.rig.mast === 'down') return 0;
  const felt = Math.sqrt(Math.max(0, w * w + s.speed ** 2 + 2 * w * s.speed * Math.cos(a * Math.PI / 180)));
  const whole = 0.55 + 0.45 * (s.rig.main * 0.6 + s.rig.head * 0.4);
  return Math.max(felt, w * 0.75) / (lerpAt(HEAVY.safe, s.set) * 1.3 + 5) * whole * (s.fit?.sails ? YARD.strain : 1);
}
export const riskOf = (load) => (load <= 1 ? 0 : load <= 1.15 ? 1 : load <= 1.4 ? 2 : 3);

const NAMES = { main: 'mainsail', head: 'headsails', top: 'topsail' };
function rollDice(s, load, env, why, harder = 0, gybe = false) {
  const r = s.rig, risk = Math.max(1, riskOf(load)), hurt = r.main < 0.7 || r.head < 0.7 || !r.topmast ? 1 : 0;
  const d1 = 1 + Math.floor(env.rng() * 6), d2 = 1 + Math.floor(env.rng() * 6), need = clamp(HEAVY.need[risk - 1] + 1 - env.crew + hurt + harder, 3, 12), miss = need - d1 - d2;
  let text = 'Everything holds.';
  if (miss > 0) {
    // a crash gybe hurts the mainsail, its spars and at worst the mast; the headsails have no boom to slam across
    const pool = gybe ? ['main'] : ['main', 'head', ...(s.set > 3 && r.topmast ? ['top'] : [])], set = pool.filter((k) => r[k] > 0), k = set[Math.floor(env.rng() * set.length)];
    const fall = () => { s.fell = Math.sign(-s.angle) || 1; };
    if (miss >= 5 && (load > 1.6 || (!r.topmast && !gybe))) { r.mast = 'down'; r.topmast = false; r.main = r.head = r.top = 0; fall(); text = 'The mast goes by the board!'; }
    else if (miss >= 5 && r.topmast && !gybe) { r.topmast = false; r.top = 0; fall(); text = 'The topmast snaps!'; }
    else if (!k) return { type: 'dice', held: true, text: '' };
    else if (miss >= 3 || r[k] <= 0.5) { r[k] = 0; text = gybe ? 'The boom slams over and tears the mainsail away!' : { main: 'The mainsail blows out of its boltropes!', head: 'The headsails blow to ribbons!', top: 'The topsail blows to ribbons!' }[k]; }
    else { r[k] = 0.5; text = gybe ? 'The boom slams over and splits the mainsail!' : `A seam splits in the ${NAMES[k]}.`; }
    cheer(s, r.mast === 'down' ? -20 : -6);
  }
  return { type: 'dice', d1, d2, need, held: miss <= 0, why, text };
}

/** The same with no boom: the yards swing over, she loses way, and only in a hard wind may the mainsail split. Never the headsails, never a mast. */
function swung(s, heft, env) {
  s.knock = Math.max(s.knock, 7); s.speed *= 0.85; const split = heft > 24 && s.rig.main > 0.7 && env.rng() < clamp((heft - 24) / 60, 0, 0.2); if (split) { s.rig.main = 0.5; cheer(s, -3); }
  return [{ type: 'say', tone: split ? 'bad' : 'warn', text: split ? 'The wind catches her aback and splits a seam in the mainsail!' : 'She gybes all standing! The yards swing over with a crack, but she has no boom to break.' }];
}
/** One step of heavy weather. env: gust 0 to 1, slope (stern lifted, positive), crew 0 to 2, rng. Returns what happened. */
export function stepRig(s, orders, windFrom, w, dt, env) {
  const out = [], say = (text, tone = 'warn') => out.push({ type: 'say', text, tone }), pace = HEAVY.pace[env.crew] * spirit(s);
  const twa = wrap180(windFrom - s.heading), a = Math.abs(twa), side = Math.sign(twa) || 1;
  orders.sail = Math.min(orders.sail, maxSail(s.rig));
  const step = dt * TWEAKS.crews.sails[env.crew] * spirit(s) / 3.5 / typeOf(s).sails; s.set += clamp(orders.sail - s.set, -step, step);
  const load = on.storm ? strain(s, a, w) : 0; s.load = load; if (!on.storm) { s.ev = null; s.over = 0; } s.push = 0; s.knock = Math.max(0, s.knock - dt * 14);
  // 1. overpressed: warn first, then roll
  if (load > 1) {
    if (s.over === 0) { say("She's overpressed, Captain! Shorten sail!"); s.nextRoll = HEAVY.grace; }
    s.over += dt; s.calm = 0; s.nextRoll -= dt;
    if (env.gust > 0.55 && s.gustWas <= 0.55) s.nextRoll = Math.min(s.nextRoll, s.over < HEAVY.grace ? HEAVY.grace - s.over : 0);
    if (s.nextRoll <= 0) { s.nextRoll = HEAVY.every; out.push(rollDice(s, load, env, env.gust > 0.4 ? 'A gust strikes' : 'The rig strains')); }
  } else if (s.over > 0) { s.calm += dt; if (s.calm > 12) s.over = 0; }
  s.gustWas = env.gust;
  // 2. losing control: a short window in which the right helm saves her
  s.rest -= dt;
  if (on.storm && !s.ev && !s.ground && !s.off && !s.moored && s.rest <= 0 && power(s) > 0) {
    let kind = null;
    if (a > 45 && a < 125 && s.speed > 3 && load > 1 && env.rng() < dt * 0.7 * Math.min(1, load - 0.9) * (1 + 2 * env.gust)) kind = 'round';
    else if (a >= 125 && s.speed > 6.5 && w > 20 && env.slope > 0.05 && env.rng() < dt * 1.3 * (w - 18) / 15 * clamp((load - 0.85) * 3, 0, 1)) kind = 'broach';
    if (kind) { s.ev = { kind, side, t: 0, limit: HEAVY.react[env.crew], held: 0, lost: false }; out.push({ type: 'danger', kind, helm: -side, limit: s.ev.limit }); }
  }
  if (s.ev) {
    const e = s.ev; e.t += dt;
    if (!e.lost) {
      s.push = e.side * (3 + 7 * e.t / e.limit);               // the bow swings up towards the wind
      s.knock = Math.max(s.knock, (e.kind === 'broach' ? 12 : 7) * e.t / e.limit);
      if (orders.helm * -e.side > 0.45) e.held += dt;
      if (e.held > 0.45) { s.ev = null; s.rest = 7; cheer(s, 4); say('Well held! She answers her helm.', 'good'); out.push({ type: 'saved', kind: e.kind }); }
      else if (e.t > e.limit) { e.lost = true; e.t = 0; out.push({ type: 'lost', kind: e.kind }); say(e.kind === 'round' ? 'She rounds up into the wind!' : 'She broaches! Hold on!', 'bad'); }
    } else {
      const stop = e.kind === 'round' ? 28 : 82, on = a > stop && twa * e.side > 0 && e.t < 6;
      if (on) s.push = e.side * 30;
      s.speed *= 1 - Math.min(1, dt * 0.45); if (e.kind === 'broach') s.knock = Math.max(s.knock, 26);
      if (!on) { s.ev = null; s.rest = 9; if (e.kind === 'broach' || load > 1) out.push(rollDice(s, Math.max(load, 1.01), env, e.kind === 'round' ? 'Sails flogging' : 'Knocked down', e.kind === 'broach' ? 1 : 0)); }
    }
  }
  // 3. a crash gybe: the wind gets behind the big mainsail and the boom comes over
  const heft = w * s.set / 4, near = on.storm && a > 163 && heft > 13 && s.rig.mast === 'up' && !s.ground;
  { // a big sea on her stern shoves it about, one wave after another. env.swell: wave height here; nobody shoves a ship that has none
    const W = TWEAKS.seas, big = (env.swell ?? 0) - W.big, lee = on.storm && big > 0 && a > 164 && s.speed > 2 && s.rig.mast === 'up' && s.set > 0.3 && !s.ground && !s.ev, soft = boomed(s) ? 1 : 0.5;
    if (lee) { s.lee = (s.lee ?? 0) + dt; const lift = clamp(env.slope * 14, 0, 1), hard = W.shove * Math.min(2, 0.6 + big) * soft; s.push = s.lee < W.grace[env.crew] ? Math.sin(s.lee * 4) * 1.5 : -side * hard * lift; } else s.lee = s.lee > 0 ? Math.max(0, s.lee - dt * 2) : Math.min(0, (s.lee ?? 0) + dt);
    if (s.lastSide && side !== s.lastSide && a > 140) s.lee = -8; // once she is over, there is a lull
  }
  if (near && !s.near && boomed(s)) say(`By the lee! Mind the boom! Steer ${side > 0 ? 'to starboard' : 'to port'}!`); s.near = near || (s.near && a > 150);
  if (on.storm && s.lastSide && side !== s.lastSide && a > 140 && heft > 13 && s.rig.mast === 'up' && !s.ground) { if (boomed(s)) s.knock = 22; if (!boomed(s)) out.push(...swung(s, heft, env)); else out.push(rollDice(s, Math.max(load, 0.8 + heft / 50), env, 'Crash gybe', 0, true)); }
  s.lastSide = side;
  // 4. repairs
  if (s.repair) {
    s.repair.t += dt * pace;
    if (s.set > 0.08 && s.rig.mast !== 'down') { s.repair = null; say('Sail set again: the patching has to stop.'); }
    else if (s.repair.t >= s.repair.total) { const r = s.rig; if (r.mast === 'down') { r.mast = 'jury'; s.set = 0; r.main = r.head = 0.8; say('Jury mast up. She will carry a storm sail.', 'good'); } else { for (const k of ['main', 'head', 'top']) if (r[k] < 0.8 && (k !== 'top' || r.topmast)) r[k] = 0.8; say('Sails patched. Not pretty, but sound.', 'good'); } s.repair = null; s.rigging = Math.max(s.rigging, 80); s.strain = 0; cheer(s, 3); }
  }
  return out;
}
/** One figure for the state of her rig, 0 to 100, for the health bars. */
export const rigHealth = (s) => { const r = s.rig; return r.mast === 'down' ? 0 : r.mast === 'jury' ? 25 : Math.min(s.rigging, (r.main + r.head * (r.sprit ? 1 : 0.5)) * 40 + (r.topmast ? 20 : 0)); };
export const canMend = (r) => r.mast === 'down' || r.main < 0.8 || r.head < 0.8 || (r.topmast && r.top < 0.8);
/** Returns null when the work starts, or the mate's reason why it can't. Sails can only be stitched once they are furled. */
export function startRepair(s) {
  if (!canMend(s.rig) || s.repair) return 'Nothing to do.';
  if (s.rig.mast !== 'down' && s.set > 0.08) return 'Furl the sails first. No one can stitch a flogging sail.';
  s.plug = false; s.repair = { t: 0, total: s.rig.mast === 'down' ? 20 : 10 }; return null;
}
export function damageList(r) {
  if (r.mast === 'down') return ['Dismasted'];
  const w = (v) => (v === 0 ? 'blown out' : v < 0.7 ? 'split' : 'patched'), l = [];
  if (r.mast === 'jury') l.push('Jury mast: storm sail only'); else if (!r.topmast) l.push('Topmast gone'); if (!r.sprit) l.push('Bowsprit gone');
  if (r.main < 1) l.push(`Mainsail ${w(r.main)}`); if (r.head < 1) l.push(`Headsails ${w(r.head)}`); if (r.topmast && r.top < 1) l.push(`Topsail ${w(r.top)}`);
  return l;
}
