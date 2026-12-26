// Attacking a fort: its walls, its guns, its garrison and its chest. No drawing in here. Dice stay hidden.
import { SHOT, GUNS } from './guns.js';
import { clamp } from './sailing.js';
import { placeOf } from './seas.js';
import { typeOf } from './types.js';
import { TWEAKS } from './tweaks.js';
export const FORT = {
  range: 400, reload: 15, wide: 1.8, heavy: 1.7, guns: 12, // metres her guns carry; seconds between salvoes of half the guns; degrees they stray; how much heavier her shot is than a sloop's
  near: 700, land: 330, slow: 4,               // metres at which you may open on it; and from which men may land; knots
  breach: 40, quiet: 4,                        // walls low enough to storm; guns few enough that the boats can cross
  mend: 120,                                   // days until it is rebuilt and has a new chest
  hit: { wall: [0.8, 1.4], gun: 0.055, men: [0.3, 1] }, r: 11, high: 15, // what one round shot does; the size of the tower
};
const seed = (id) => { let h = 11; for (const c of id) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h % 1000 / 1000; };
/** The places with a fort to attack: every big town but Nassau, whose fort is a ruin. How strong each is changes from day to day: garrisons go up and down with the month. */
export const hasFort = (id) => id === 'telmo' || !!placeOf(id)?.big && placeOf(id).mark !== 'tents';
export function strength(id, day) { const k = seed(id), big = ['havana', 'cartagena', 'veracruz', 'portroyal'].includes(id) ? 1.35 : 1, m = seed(id + Math.floor(day / 30)); return { guns: Math.round(FORT.guns * (0.75 + 0.35 * k) * (id === 'telmo' ? 0.7 : 1) * big), men: Math.round((44 + 34 * m + 14 * k) * big * (id === 'telmo' ? 0.7 : 1)), chest: Math.round((1100 + 1500 * k + 500 * m) * big / 10) * 10 }; }
export const garrison = (n) => (n < 58 ? 'thin' : n < 80 ? 'fair' : 'strong');
/** x, z: where it stands; y: the ground under it. */
export function newFort(id, day, x, z, y = 4) { const s = strength(id, day); return { fort: true, heavy: FORT.heavy, id, x, z, y, x0: x, z0: z, heading: 0, speed: 0, walls: 100, guns: s.guns, full: s.guns, men: s.men, men0: s.men, chest: s.chest, load: 0.4, half: 1, awake: false, fallen: false, hits: 0 }; }
const bell = (r) => (r() + r() + r() - 1.5) * 1.15, roll = (r, [a, b]) => a + r() * (b - a);
/** A ship with no lights at night is hard to make out, but for the flash of her own guns. env.hidden: { far, stray }, or nothing by day and for ships with their lanterns lit. */
const unseen = (s, env) => (env.hidden && !(s.flare > 0) ? env.hidden : null);
/** One step. ships: those it may fire on. Returns the shells it fires. */
export function stepFort(F, ships, dt, env) {
  if (F.fallen || !F.awake || F.guns < 1 || F.men < 1) return []; F.load = Math.min(1, F.load + dt / FORT.reload * (env.ease?.load ?? 1) * (0.6 + 0.4 * F.men / F.men0)); if (F.load < 1) return [];
  const t = ships.filter((s) => s && !s.gone && !s.struck).map((s) => ({ s, d: Math.hypot(s.x - F.x, s.z - F.z) })).filter((q) => q.d < FORT.range * (unseen(q.s, env)?.far ?? 1)).sort((a, b) => a.d - b.d)[0]; if (!t) return [];
  F.load = 0; const { s } = t, v = SHOT.round.speed, T = t.d / v, run = Math.max(0, s.speed) * 0.5144 * 3 * (T + 0.2), a = s.heading * Math.PI / 180, dx = s.x + Math.sin(a) * run - F.x, dz = s.z - Math.cos(a) * run - F.z, far = Math.hypot(dx, dz), to = Math.atan2(dx, -dz) * 180 / Math.PI, y = F.y + 9.5, wide = FORT.wide * (env.ease?.wide ?? 1) * (s.mind?.fast ? TWEAKS.forts.found : 1) * (unseen(s, env)?.stray ?? 1), n = Math.max(1, Math.round(F.guns / 2)), time = far / v;
  return Array.from({ length: n }, (_, i) => { const d = (to + bell(env.rng) * wide) * Math.PI / 180, q = (i - n / 2) * 0.9, up = (GUNS.gravity * time * time / 2 + 1.6 - y) / time + bell(env.rng) * wide * 0.012 * v; return { shot: 'round', side: 1, gun: i, wait: 0.01 + i * 0.16, age: 0, x: F.x + Math.sin(d) * 11 + Math.cos(d) * q, z: F.z - Math.cos(d) * 11 + Math.sin(d) * q, y, x0: F.x, z0: F.z, from: F, vx: Math.sin(d) * v, vz: -Math.cos(d) * v, vy: up }; });
}
/** Shot in the air that has reached the fort. Call before stepShells. */
export function strikeFort(F, shells, env) {
  const out = []; if (F.fallen) return out; for (const b of shells) { if (b.done || b.wait > 0 || b.from === F || Math.hypot(b.x - F.x, b.z - F.z) > FORT.r || b.y > F.y + FORT.high || b.y < F.y - 4) continue; b.done = true; const K = b.shot === 'round' ? 1 : b.shot === 'grape' || b.shot === 'scrap' ? 0.08 : 0.2, w = typeOf(b.from).weight ?? 1, H = FORT.hit;
    F.walls = clamp(F.walls - roll(env.rng, H.wall) * K * w, 0, 100); if (F.guns > 0 && env.rng() < H.gun * K * w) F.guns--; F.men = Math.max(0, F.men - roll(env.rng, H.men) * (b.shot === 'grape' ? 1.4 : b.shot === 'scrap' ? 0.7 : K)); F.hits++; F.awake = true; out.push({ type: 'fort', b }); } return out;
}
/** Too few left inside to hold it. They open the gate to the first boat. */
export const deserted = (F) => F.men <= TWEAKS.forts.few;
/** null when the boats may go in, or why not. */
export function cantLand(s, F) { const d = Math.hypot(s.x - F.x, s.z - F.z); if (F.fallen) return 'It has fallen already.'; if (s.crew < 30) return 'Too few hands to land. You need thirty at least.'; if (d > FORT.land) return `Too far for the boats. Stand in to ${FORT.land} metres.`; if (Math.abs(s.speed) > FORT.slow) return 'Too fast for the boats. Take in sail.'; if (F.guns > FORT.quiet && F.walls > FORT.breach && !deserted(F)) return 'The guns would sink the boats. Silence them first, or break the wall.'; return null; }
/** The ways in. men: how many of yours land; help: an ally's men beside them. */
export function chances(s, F, help = 0, clean = false) {
  const men = Math.max(0, s.crew - 14) + help, k = men / Math.max(1, F.men) * (0.75 + s.morale / 250), odds = (need) => clamp(0.5 + (k - need) * 0.62, 0.03, 0.96), hole = F.walls <= FORT.breach;
  return { men, storm: hole ? odds(clean ? 1.05 : 0.95) : 0, climb: odds(1.35 + F.walls / 400), yield: clamp((k - 1.15) * 0.45 + (100 - F.walls) / 260 + (F.full - F.guns) / F.full * 0.22, 0, 0.9), hole };
}
export const oddsWord = (p) => (p < 0.2 ? 'It would be murder' : p < 0.4 ? 'A poor chance' : p < 0.6 ? 'An even chance' : p < 0.8 ? 'A good chance' : 'It should go well');
/** how: 'storm', 'climb' or 'yield'. Returns { won, lost, words }: hands lost by you and by your ally. */
export function assault(s, F, how, help, rng) {
  const c = chances(s, F, help), won = rng() < c[how]; if (how === 'yield') { if (won) F.fallen = true; return { won, lost: 0, theirs: 0 }; }
  const f = Math.min(1.4, F.men / Math.max(1, c.men)), cost = (won ? 0.1 + 0.14 * f : 0.2 + 0.2 * f) * (0.75 + rng() * 0.5) * (how === 'climb' ? 1.15 : 1), mine = Math.max(0, s.crew - 14), lost = Math.min(mine, Math.round(mine * cost)); if (won) F.fallen = true; else F.men = Math.max(0, F.men * (0.72 - rng() * 0.15)); return { won, lost, theirs: Math.round(help * cost) };
}
