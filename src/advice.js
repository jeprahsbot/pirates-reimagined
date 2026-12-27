// Your two advisers. The helmsman speaks of wind, trim and sea; the quartermaster of chases, damage, men and money. Each says a thing once, then lets you get on with it. No page code in here.
import { best } from './guide.js';
import { typeOf } from './types.js';
import { TWEAKS } from './tweaks.js';
/** Their work. Who has it just now is in posts.js: they can be lost in a fight. */
export const ADVISERS = {
  helm: { role: 'Helmsman', mode: 'weather-gage.helmsman' },         // an old hand of few words
  quarter: { role: 'Quartermaster', mode: 'weather-gage.quartermaster' }, // counts everything, and tells you the figure
};
const few = (n) => Math.round(n).toLocaleString('en'), lengths = (m) => Math.floor(m / 20);
/** after: seconds it must have been so before he speaks; again: seconds before he repeats it. c is what he can see: see `sees` in main.js. */
export const SAY = {
  helm: {
    irons: { after: 5, text: (c) => (typeOf(c.ship).lay > 7 ? 'She is stuck head to wind, Captain. Hold the wheel over and let her bow fall off.' : 'She is in irons, Captain. Wheel hard over, and let her fall off.') },
    lee: { after: 1.5, again: 60, text: (c) => `That is a big sea under her stern. Bring the wind round on her quarter, about ${c.best.down < 165 ? c.best.down : 150} degrees, before a wave gybes her for you.` },
    pinch: { after: 9, text: (c) => `She will not point this high, Captain. Let her fall off to about ${c.best.up} degrees.` },
    dead: { after: 16, text: (c) => `She would go quicker with the wind on her quarter. Try ${c.best.down} degrees.` },
    more: { after: 25, text: () => 'She would carry more sail than this.' },
    rising: { after: 8, text: () => 'Wind has come up, and the sea will follow it. Give it a few minutes. Best be off a dead run by then.' },
    flat: { after: 12, text: (c) => `Flat water under the land, to the ${c.flat.to}. Smoother going there, Captain, if you want it.` },
  },
  quarter: {
    edge: { after: 3, again: 45, text: (c) => `${few(c.flight.edge)} metres to the open sea on this heading, Captain, and she is ${lengths(c.flight.lead)} lengths behind. Hold on and we are away.` },
    ahead: { after: 5, again: 45, text: (c) => `${lengths(c.flight.lead)} lengths, and we are drawing ahead. ${lengths(TWEAKS.escape.lead)} will lose her. Keep her on this point of sailing.` },
    gains: { after: 6, again: 45, text: (c) => `She is gaining: ${lengths(c.flight.lead)} lengths. We will not run her out of sight. The open sea is nearest to the ${c.out.to}, ${few(c.out.d)} metres.` },
    sink: { after: 8, text: (c) => `Hull at ${few(c.ship.hull)} in the hundred, by my count. The carpenter can stop the worst of it out here, and a yard will do the rest.` },
    sails: { after: 10, text: () => 'Half that canvas is rags. Furl it when we have sea room, and the hands will patch it.' },
    foul: { after: 20, text: (c) => `She is dragging a garden behind her: ${few(c.ship.weed)} in the hundred of her bottom is weed. We ought to scrape it.` },
    hands: { after: 20, text: (c) => `${few(c.ship.crew)} hands, Captain, and she wants ${few(c.wants)} to be worked and fought. There are men to be had in any tavern.` },
    mood: { after: 20, text: (c) => (c.plunder > 100 ? `The men are muttering. There are ${few(c.plunder)} silver in the chest, and they know it. Share it out at the next port.` : 'The men are muttering, Captain. A prize would mend that, or a round of rum (R), if we have any.') },
    rich: { after: 25, text: (c) => `${few(c.plunder)} silver in the chest and not a coin of it shared. I would see to that before somebody takes it from us.` },
  },
};
export const newAdviser = () => ({ held: {}, said: {}, t: 0 });
export const newCounsel = () => ({ quiet: 12, helm: newAdviser(), quarter: newAdviser() });
/** What the helmsman sees amiss, the most pressing first. c: { ship, wind, want (sail ordered, 0 to 4), busy, swell, full, flat, best } */
export function helmSees(c) {
  const { ship: s, wind, want } = c, a = Math.abs(s.angle), T = typeOf(s), b = c.best ??= best(s.type, wind, s.rig?.mast === 'jury'); if (want === 0 || T.oars) return null; if (a < 38 + T.lay && s.speed < 1.2) return 'irons';
  if ((c.swell ?? 0) > TWEAKS.seas.big * 0.95 && a > 158 && s.speed > 2) return 'lee'; if (a < b.up - 5 && a > 30 && s.speed < b.upSpeed * 0.85) return 'pinch';
  if (c.busy) return null; if (a > 168 && b.down < 166) return 'dead'; if (want < 3 && wind < 15 && s.rig?.mast !== 'jury') return 'more'; if ((c.full ?? 0) > TWEAKS.seas.big && c.full - c.open > 0.3) return 'rising'; if ((c.swell ?? 0) > TWEAKS.seas.big && c.flat) return 'flat'; return null;
}
/** And the quartermaster. c: { ship, busy, flight, gain (metres a second), out: { to, d }, wants, plunder } */
export function quarterSees(c) {
  const { ship: s, flight: f } = c; if (f) { if (!f.show) return null; if (f.edge < 700 && f.edge < f.lead * 4) return 'edge'; return f.lead >= TWEAKS.escape.lead ? null : (c.gain ?? 0) > 0.15 ? 'ahead' : (c.gain ?? 0) < -0.15 ? 'gains' : null; }
  if (c.busy) return null; if (s.hull < 55 && !s.plug) return 'sink'; if ((s.rig.main < 0.6 || s.rig.head < 0.6) && s.rig.mast === 'up' && !s.repair) return 'sails'; if (s.crew < c.wants * 0.8) return 'hands'; if (s.weed > 65) return 'foul'; if (s.morale < 32) return 'mood'; if ((c.plunder ?? 0) > TWEAKS.advice.rich) return 'rich'; return null;
}
/** One step for one of them. sees: what he has noticed, or null. Returns his words, or null. quiet: seconds in which neither may speak. */
export function stepAdviser(A, words, sees, c, quiet, dt) {
  A.t += dt; for (const k of Object.keys(words)) A.held[k] = k === sees ? (A.held[k] ?? 0) + dt : 0; if (!sees || quiet > 0) return null;
  const w = words[sees]; if (A.held[sees] < w.after || A.t - (A.said[sees] ?? -1e9) < (w.again ?? TWEAKS.advice.again)) return null; A.said[sees] = A.t; A.held[sees] = 0; return w.text(c);
}
/** One step for both. on: { helm, quarter }. Returns { who, text }, or null. */
export function stepCounsel(C, c, on, idle, dt) {
  C.quiet = Math.max(0, C.quiet - dt); for (const [who, see] of [['helm', helmSees], ['quarter', quarterSees]]) { const text = stepAdviser(C[who], SAY[who], idle || !on[who] ? null : see(c), c, urgent(C, c, who) ? 0 : C.quiet, dt); if (text) { C.quiet = TWEAKS.advice.gap; return { who, text }; } } return null;
}
const urgent = (C, c, who) => (who === 'helm' ? (c.swell ?? 0) > TWEAKS.seas.big && Math.abs(c.ship.angle) > 158 && C.quiet < TWEAKS.advice.gap - 6 : !!c.flight?.show && C.quiet < TWEAKS.advice.gap - 8); // a gybe or a chase will not wait for his turn
