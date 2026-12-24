// A shot that hits the wrong ship: who shrugs, who shouts, who waits for you to say sorry, and who fires back. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { NATIONS, pal } from './repute.js';
/** Is this a friend who takes you for one of her own? Your shot does her no harm, and you may not board her. flag: what you fly now; n: her nation. */
export const kin = (R, flag, n) => NATIONS.includes(n) && flag === n && pal(R, n);
/** What she makes of it. 'attack': she fights or runs. 'friend': she lets it pass. 'found': your colours are false. 'mistake': she waits for you to say so. */
export function verdict(R, flag, n) {
  if (flag === 'black' || n === 'black') return 'attack'; if (kin(R, flag, n)) return 'friend';
  return NATIONS.includes(n) && flag === n && R.price[n] >= 1 ? 'found' : 'mistake';
}
/** What it costs to be forgiven. hits: shots that struck her; last: the day of your last accident with her nation, if any. */
export function sorry(hits, navy, last, day) { const M = TWEAKS.mistakes, k = (navy ? M.navy : 1) * (last !== undefined && day - last < M.soon ? M.again : 1); return { silver: Math.round((M.base + M.hit * hits) * k / 5) * 5, name: Math.round(M.name * k) }; }
