// Day and night: what time it is, how dark, and what the dark changes. The rules read `night` directly; by day, or with nights off, it changes nothing. No drawing in here.
import { HALF } from './size.js';
import { clamp } from './sailing.js';
import { TWEAKS } from './tweaks.js';
const H = TWEAKS.hours; export const CYCLE = H.day + H.dusk + H.night + H.dawn;
/** dark and warm: 0 to 1. lit: your lanterns. seen: how far off others notice you, as a part of the distance by day; eye: how far off you make them out. */
export const night = { dark: 0, warm: 0, lit: true, seen: 1, eye: 1, phase: 'day' };
const ease = (u) => u * u * (3 - 2 * u);
/** The hour, in seconds after full daylight. Returns { phase, left, dark, warm }. */
export function hourAt(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE; const a = H.day, b = a + H.dusk, c = b + H.night, glow = (u) => Math.sin(Math.PI * clamp(u * 1.25, 0, 1));
  if (t < a) return { phase: 'day', left: a - t, dark: 0, warm: 0 }; if (t < b) { const u = (t - a) / H.dusk; return { phase: 'dusk', left: b - t, dark: ease(u), warm: glow(u) }; }
  if (t < c) return { phase: 'night', left: c - t, dark: 1, warm: 0 }; const u = (t - c) / H.dawn; return { phase: 'dawn', left: CYCLE - t, dark: 1 - ease(u), warm: glow(1 - u) };
}
/** Sets `night` for this hour. on: false puts everything back as it is by day. */
export function setNight(t, on = true) {
  const h = on ? hourAt(t) : { phase: 'day', dark: 0, warm: 0, left: 0 }; if (h.phase === 'day') night.lit = true; Object.assign(night, { dark: h.dark, warm: h.warm, phase: h.phase, left: h.left });
  night.seen = 1 - h.dark * (1 - (night.lit ? H.seen : H.unlit)); night.eye = 1 - h.dark * (1 - H.eye); return night;
}
/** Where the light comes from, and how strong it is: the sun from east to west, then the moon. x east, y up, z south. */
export function lightAt(t) {
  t = ((t % CYCLE) + CYCLE) % CYCLE; const lap = 22, a = t > CYCLE - lap ? t - CYCLE : t, p = (a + lap) / (H.day + 2 * lap), day = p >= 0 && p <= 1; if (!day) return { at: [0.42, 0.72, 0.5], power: clamp(Math.min(t - H.day - lap, CYCLE - lap - t) / 14, 0, 1), moon: true };
  const u = Math.PI * p; return { at: [Math.cos(u), 0.14 + 0.82 * Math.sin(u), 0.5], power: clamp(Math.min(p, 1 - p) * (H.day + 2 * lap) / 14, 0, 1), moon: false };
}
/** The wind near land after sunset: it dies away at dusk, often to nothing much, and then breathes off the shore until morning. null: the usual wind. off: the bearing it blows from. */
export function landAir(phase, off, rng) { if (phase === 'day') return null; if (phase === 'dusk') return { kn: rng() < H.calm ? 4 : 7, from: null }; return { kn: H.breeze[0] + rng() * (H.breeze[1] - H.breeze[0]), from: off + (rng() - 0.5) * 24 }; }
/** What she is chasing, once she can no longer see it: the place where she saw it last, and then the water round about. */
export function lastSeen(f, t, lead, rng, dt) {
  const m = f.mind; if (night.dark < 0.3 || m.calm || m.mate || m.against || m.escort || m.plan === 'run' || t.fort || t.board || f.board) { m.blind = false; return t; }
  const d = Math.hypot(t.x - f.x, t.z - f.z); if (d < lead * night.seen || !m.last) { m.last = { x: t.x, z: t.z, heading: t.heading }; m.blind = false; return t; }
  m.blind = true; if (Math.hypot(m.last.x - f.x, m.last.z - f.z) < 70) { const a = rng() * 2 * Math.PI, r = 120 + rng() * 160; m.last = { x: clamp(m.last.x + Math.sin(a) * r, 200 - HALF, HALF - 200), z: clamp(m.last.z + Math.cos(a) * r, 200 - HALF, HALF - 200), heading: m.last.heading }; }
  return Object.assign(Object.create(t), m.last, { speed: 0, turn: 0 });
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const hourWord = (n = night) => ({ day: `Day, sunset in ${clock(n.left)}`, dusk: `Dusk, dark in ${clock(n.left)}`, night: `Night, first light in ${clock(n.left)}`, dawn: `Dawn, sunrise in ${clock(n.left)}` })[n.phase];
