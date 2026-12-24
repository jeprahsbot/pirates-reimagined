// The shot locker: chain and grape are bought in port, and there is only so much room for them. Round shot she always has. No drawing in here.
// A ship with no stock written down never runs out: that is every ship but yours. Everything is counted in broadsides.
import { clamp } from './sailing.js';
import { typeOf } from './types.js';
export const LOCKER = { kinds: ['chain', 'grape'], each: 2.5, first: 3, room: [5, 12] }; // silver for one gun's share of one broadside; what a new captain has of each; the least and most a ship has room for
/** How many broadsides of each kind she has room for: a deeper hull has a bigger locker. */
export const room = (s) => clamp(Math.round(2 + typeOf(s).hands / 16), ...LOCKER.room);
export const newStock = (n = LOCKER.first) => ({ chain: n, grape: n });
export const priceOf = (s) => Math.max(2, Math.round((s.battery ?? 5) * (typeOf(s).weight ?? 1) * LOCKER.each));
const counted = (s, kind) => !!s.stock && !s.mind && LOCKER.kinds.includes(kind);
/** Broadsides left that are not already down the barrels of the other side. */
export function spare(s, side, kind) { if (!counted(s, kind)) return Infinity; const o = side < 0 ? s.guns.stbd : s.guns.port; return s.stock[kind] - (o.shot === kind ? 1 : 0); }
export const canLoad = (s, side, kind) => spare(s, side, kind) >= 1;
/** A broadside is gone. True if there is none left to load that side with again. */
export function spend(s, side, kind) { if (!counted(s, kind)) return false; s.stock[kind] = Math.max(0, s.stock[kind] - 1); return !canLoad(s, side, kind); }
/** What filling the locker comes to, or as much of it as the silver runs to. kind: one of them, or nothing for both. */
export function refill(s, silver, kind = null) {
  const each = priceOf(s), most = room(s), add = { chain: 0, grape: 0 }; let left = silver, want = 0; for (const k of LOCKER.kinds) if (!kind || k === kind) want += Math.max(0, most - (s.stock?.[k] ?? most));
  for (let i = 0; i < 2 * most; i++) { const k = LOCKER.kinds.filter((q) => (!kind || q === kind) && s.stock && s.stock[q] + add[q] < most).sort((a, b) => s.stock[a] + add[a] - s.stock[b] - add[b])[0]; if (!k || left < each) break; add[k]++; left -= each; } return { add, n: add.chain + add.grape, cost: silver - left, want, each };
}
export function buy(s, purse, kind = null) { const r = refill(s, purse.silver, kind); if (!r.n) return r; purse.silver -= r.cost; for (const k of LOCKER.kinds) s.stock[k] += r.add[k]; return r; }
/** A prize has some in her own locker: one to three broadsides of each, if there is room. */
export function plunder(s, rng) { if (!s.stock) return 0; let n = 0; for (const k of LOCKER.kinds) { const a = Math.min(1 + Math.floor(rng() * 3), room(s) - s.stock[k]); if (a > 0) { s.stock[k] += a; n += a; } } return n; }
/** A saved locker, checked. An old captain without one gets a few of each. */
export function readStock(d, s) { const v = (k) => (typeof d?.[k] === 'number' && Number.isFinite(d[k]) ? clamp(Math.round(d[k]), 0, room(s)) : LOCKER.first); return { chain: v('chain'), grape: v('grape') }; }
