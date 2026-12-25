// The captain's own notes: what has happened, which sailings have been told of, whether there is word of a war, and the last place anybody sent you to. Only what your captain has been told goes in. No drawing in here.
import { TWEAKS } from './tweaks.js';
import { dated, season } from './chart.js';
import { PLACES } from './places.js';
import { portName, isPort } from './seas.js';
import { CONVOYS, convoy } from './convoys.js';
import { stage } from './invasion.js';
export const KEEP = 40, cap = (t) => t[0].toUpperCase() + t.slice(1);
export const newDiary = () => ({ log: [], due: {}, war: null, tip: null });
/** Writes a line, unless the very same thing was the last to be written. */
export function write(D, day, words) { if (D.log[0]?.words === words) return; D.log.unshift({ day: Math.round(day * 10) / 10, words }); D.log.length = Math.min(D.log.length, KEEP); }
/** Somebody has sent you to a port. Only the last one is kept. */
export function sendTo(D, port, words, day) { D.tip = { port, words, day }; }
/** Three small harbours lie beside Parrot Cay and are not on the chart: their ring is drawn there. */
const onChart = (id) => (PLACES.some((p) => p.id === id) ? id : 'parrot');
/** The place to put a ring round, or null when there is none, or the news is old. */
export function tipNow(D, day) { const t = D.tip; if (!t || day - t.day > TWEAKS.tips.last) return null; return { id: onChart(t.port), words: `${t.words} You heard it on ${dated(t.day)}.` }; }
/** You have been there. */
export function beenTo(D, id) { if (D.tip?.port === id) D.tip = null; }
export function readDiary(d, num, clean) {
  const D = newDiary(), o = d && typeof d === 'object' ? d : {}; for (const l of (Array.isArray(o.log) ? o.log : []).slice(0, KEEP)) { const w = clean(l?.words, 260); if (w) D.log.push({ day: num(l.day, 0, 1e6, 0), words: w }); }
  for (const c of CONVOYS) { const t = num(o.due?.[c.id], 0, 1e6, null); if (t !== null) D.due[c.id] = t; } D.war = num(o.war, -1e9, 1e9, null); const t = o.tip; if (t && isPort(t.port) && clean(t.words, 260)) D.tip = { port: t.port, words: clean(t.words, 260), day: num(t.day, 0, 1e6, 0) }; return D;
}
/** What is coming, the soonest first: { day, words }. W: the war, folk: the names of the nations. */
export function coming(D, W, day, folk) {
  const l = [], on = dated; for (const [id, t] of Object.entries(D.due)) { const c = convoy(id); if (day - t > TWEAKS.tips.gone) continue; l.push({ day: t, words: day < t ? `${cap(c.name)} gathers at ${portName(c.round[0][0])} about ${on(t)}.` : `${cap(c.name)} was to gather at ${portName(c.round[0][0])} about ${on(t)}. Ask a barmaid where it is now.` }); }
  if (W && D.war === W.id && stage(W, day) !== 'done') { const a = cap(folk(W.who)), b = folk(W.foe), to = portName(W.to); if (W.over !== null) l.push({ day: W.over, words: `${W.won === 'a' ? `${a} took ${to} from ${b}` : `${a} were driven off from ${to} by ${b}`} about ${on(W.over)}. The losers are limping home.` }); else { l.push({ day: W.sail, words: `${a} are to sail from ${portName(W.from)} against ${b} about ${on(W.sail)}.` }); l.push({ day: W.there, words: `The battle for ${to} should begin about ${on(W.there)}.` }); } }
  return l.sort((p, q) => p.day - q.day);
}
/** Who is fighting whom, in one line. */
export const quarrel = (D, W, day, folk) => (W && D.war === W.id && W.over === null ? `${cap(folk(W.who))} are fighting ${folk(W.foe)}.` : 'You have not heard of any fighting between the nations.');
export const today = (day) => `${dated(day)}, ${season(day)}`;
