// Who has the helm and who is quartermaster. Either may be lost in a fight, and then somebody else steps up, with his own name and face. No page code in here.
import { TWEAKS } from './tweaks.js';
/** The first of each serves at the start of a game. All invented. */
export const MEN = {
  helm: ['Isaac Tull', 'Tom Rudd', 'Gabriel Nance', 'Peter Quill', 'Noah Trask', 'Hendrik Bol', 'Matthew Crewe', 'Black Harry Lyle', 'Jory Penrose', 'Luis Ferrer'],
  quarter: ['Josiah Pike', 'Samuel Garth', 'Ned Hallam', 'Abel Finch', 'Cornelis Maas', 'Moses Dyer', 'Edmund Slade', 'Philippe Garnier', 'Walter Roe', 'Caleb Strood'],
};
export const POSTS = { helm: { role: 'helmsman', took: 'has taken the wheel' }, quarter: { role: 'quartermaster', took: 'has been voted quartermaster in his place' } };
/** The nth to hold the post. When everybody on the list has been lost it goes round again, but never back to the first. */
export const holder = (k, n) => MEN[k][n < 1 ? 0 : 1 + (n - 1) % (MEN[k].length - 1)];
export const newPosts = () => ({ helm: 0, quarter: 0, lost: [] });
export function readPosts(d, num) { const p = newPosts(); if (!d || typeof d !== 'object') return p; for (const k of ['helm', 'quarter']) p[k] = Math.round(num(d[k], 0, 999, 0)); for (const l of (Array.isArray(d.lost) ? d.lost : []).slice(-8)) if (l && MEN[l.k]) p.lost.push({ k: l.k, n: Math.round(num(l.n, 0, 999, 0)), day: num(l.day, 0, 1e6, 0) }); return p; }
/** How likely each of them is to be among the dead, when so many hands were lost in one fight. */
export const danger = (dead, surgeon) => (dead < 1 ? 0 : Math.min(TWEAKS.advice.death.most, dead * TWEAKS.advice.death.each) * (surgeon ? TWEAKS.advice.death.surgeon : 1));
/** After a fight. Never both at once. Returns { k, was, now }, or null. */
export function toll(P, dead, surgeon, day, rng) {
  const p = danger(dead, surgeon), l = rng() < 0.5 ? ['helm', 'quarter'] : ['quarter', 'helm'];
  for (const k of l) if (rng() < p) { const was = holder(k, P[k]); P.lost.push({ k, n: P[k], day }); if (P.lost.length > 8) P.lost.shift(); P[k]++; return { k, was, now: holder(k, P[k]) }; } return null;
}
/** The drawing in the page is the first man's. Each who follows has his own colours: coat, skin, hair or hat. */
const LOOKS = {
  helm: { from: ['#2f4d63', '#b97a54', '#d8d3c6', '#7d2f27', '#5f211b'], to: [['#5a4a2c', '#8a5a3a', '#2a1d16', '#2f5a4a', '#1f4034'], ['#6b2f2a', '#d9a27c', '#b5652f', '#3a4a6a', '#28344c'], ['#3f5a3a', '#6b4530', '#1d1512', '#c8963e', '#9a6f28']] },
  quarter: { from: ['#6b2a22', '#96623f', '#2a2420', '#24150f'], to: [['#2c4a5c', '#d3a07a', '#5a3a22', '#a8602c'], ['#4a5a34', '#6a4530', '#3a2a4a', '#120c0a'], ['#5a4468', '#c08a64', '#1f2f3c', '#8a8274']] },
};
export function facing(svg, k, n) { if (n < 1) return svg; const { from, to } = LOOKS[k], c = to[(n - 1) % to.length]; return svg.replace(/#[0-9a-f]{6}/gi, (h) => { const i = from.indexOf(h.toLowerCase()); return i < 0 ? h : c[i]; }); }
