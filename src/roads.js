// Who lies in a harbour: how many sail on any day, where they anchor, and which of them is on guard. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { placeOf } from './seas.js';
import { swings } from './anchor.js';
const rad = Math.PI / 180, hash = (id, day, k) => { const h = Math.sin(Math.floor(day / 2) * 12.9898 + k * 37.719 + [...id].reduce((a, c) => a + c.charCodeAt(0), 0) * 78.233) * 43758.5453; return h - Math.floor(h); };
/** 'big', 'mid' or 'small'; null for Parrot Cay and the open sea, which go by their own rules. */
export const sizeOf = (id, haven) => { const p = placeOf(id); return !p || id === 'parrot' ? null : p.big ? 'big' : haven || TWEAKS.harbour.middling.includes(id) ? 'mid' : 'small'; };
/** How many sail are here today, and how many of them are moving. The same all day, whoever asks. */
export function tally(id, day, size) { const H = TWEAKS.harbour, pick = ([a, b], k) => a + Math.floor(hash(id, day, k) * (b - a + 1)), all = pick(H[size], 1); return { all, moving: Math.min(all, pick(H.moving[size], 2)) }; }
/** Places to anchor, in rows off the town, with the way in to the jetty left open. The best places first. */
export function rows(berth, rng) { const H = TWEAKS.harbour.rows, l = []; for (let i = 0; i < H.deep; i++) for (let j = 0; j < H.wide; j++) for (const q of [1, -1]) l.push({ x: berth.x + H.off + i * H.gap + (j % 2) * H.gap * 0.4 + (rng() - 0.5) * 16, z: berth.z + q * (H.lane + j * H.gap) + (rng() - 0.5) * 16, w: i + j * 0.9 + rng() * 1.6 }); return l.sort((a, b) => a.w - b.w); }
/** Is this place free? */
export const clearOf = (s, p, all, you, shore) => swings(s, p.x, p.z, shore) && Math.hypot(you.x - p.x, you.z - p.z) > 90 && all.every((q) => q.gone || q.nobody || Math.hypot(q.x - p.x, q.z - p.z) > 78);
/** Is there water all the way, for a rowing boat, with no ship in the road? but: the one she is going to. */
export function rowable(a, b, ships, shore, but) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 12); for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (shore(x, z) > -3) return false; for (const s of ships) if (!but.includes(s) && !s.gone && Math.hypot(s.x - x, s.z - z) < 20) return false; } return true; }
export const beside = (s, side) => { const h = s.heading * rad; return { x: s.x + Math.cos(h) * 13 * side, z: s.z + Math.sin(h) * 13 * side }; };
