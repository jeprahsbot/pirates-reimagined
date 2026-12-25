// A sword fight between two captains. Six lines: high or low, and left, centre or right as you see them on the screen. No drawing in here, and the dice stay hidden.
// You see the blow coming by how the arm is drawn back. Parry on that line in time and the other is open to a riposte.
import { clamp } from './sailing.js';
import { TWEAKS } from './tweaks.js';
export const LINES = ['hl', 'hc', 'hr', 'll', 'lc', 'lr'];
export const isHigh = (l) => l[0] === 'h', sideOf = (l) => 'lcr'.indexOf(l[1]) - 1; // -1 left, 0 centre, 1 right
export const BOUT = {
  draw: 0.34,      // seconds your own arm takes to draw back
  land: 0.1,       // from the top of the swing until it lands
  recover: 0.34,   // before you can act again
  guard: 0.42,     // how long a parry holds
  lag: 0.3,        // after a parry that met nothing
  open: 0.85,      // how long a parried swordsman is open
  hit: 9,          // nerve lost to a clean blow
  riposte: 1.7,    // times that, when he is open
  cost: 15, spend: 10, breath: 13, // stamina for a stroke, for a block, and won back each second
  clean: 4, clumsy: 5, back: 3,    // won back by a clean block, lost as well by a wrong one, and spent on a step back
  low: 30, weak: 12,               // below low everything is slower; below weak a blow knocks the guard aside
  feint: 8, turn: 0.2, fooled: 1.3, // a feint costs this much more, takes this much longer, and hurts this many times as much if he believes it
  glance: 0.55,    // what gets through when you guard the right height on the wrong side
  floor: 3.1,      // half the length of clear deck
};
const FOES = [ // by the crew's training: warning before a blow, rest between blows, how well he guards, how often he feints, how hard he hits, how often he sees through yours, how fast he gets his wind back
  { warn: 1.0, rest: [1.0, 1.9], guard: 0.62, feint: 0, bite: 14, read: 0.12, wind: 6 },
  { warn: 0.82, rest: [0.75, 1.5], guard: 0.76, feint: 0.1, bite: 19, read: 0.42, wind: 7.5 },
  { warn: 0.66, rest: [0.55, 1.2], guard: 0.84, feint: 0.24, bite: 25, read: 0.66, wind: 9 },
];
/** Easy or Normal, from the options. On Easy every man is a poorer swordsman than his crew would make him. A fight keeps the setting it began with. */
let easy = false; export const goEasy = (on) => { easy = !!on; };
const E = TWEAKS.swords, SOFT = FOES.map((f) => ({ warn: f.warn * E.warn, rest: f.rest.map((v) => v * E.rest), guard: f.guard * E.guard, feint: f.feint * E.feint, bite: f.bite * E.bite, read: f.read * E.read, wind: f.wind * E.wind }));
/** What your own captain brings to a fight: his sword and his lessons. Asked afresh for every bout. */
const PLAIN = { hit: 1, cost: 1, guard: 0, breath: 0, recover: 0 }; let brings = () => PLAIN;
export const bear = (get) => { brings = get ?? (() => PLAIN); };
const man = () => ({ nerve: 100, breath: 100, act: null, open: 0, lag: 0 });
/** still: the two of them hold their ground, as they do ashore. A step back still takes you out of reach, and you close again. */
export function newBout(skill = 1, nerve = 100, still = false) { return { still, t: 0, me: man(), foe: { ...man(), nerve }, at: 0, foeRest: 1.4, skill, easy, arm: { ...PLAIN, ...brings() }, habits: [], tricks: 0, over: null, blows: 0 }; }
const free = (m) => !m.act && m.open <= 0 && m.lag <= 0;
/** What you ask of your captain. False when he is not able to. */
export function strike(b, line) { const m = b.me; if (b.over || !free(m) || m.breath < BOUT.cost * 0.6) return false; m.act = { k: 'cut', line, t: 0, draw: BOUT.draw * (m.breath < BOUT.low ? 1.45 : 1) }; m.breath = Math.max(0, m.breath - BOUT.cost * b.arm.cost); return true; }
export function parry(b, line) { const m = b.me, drawing = m.act?.k === 'cut' && m.act.t < m.act.draw * 0.7; if (b.over || !(free(m) || drawing)) return false; m.act = { k: 'parry', line, t: 0 }; m.breath = Math.max(0, m.breath - BOUT.spend); return true; }
/** Half way through a stroke, turn it to another line. He may believe the first one. Only once in a stroke, and only while the arm is still going back. */
export function feint(b, line) { const m = b.me, a = m.act; if (b.over || a?.k !== 'cut' || a.trick || a.line === line || a.t >= a.draw || m.breath < BOUT.feint) return false; a.trick = line; m.breath -= BOUT.feint; return true; }
/** One key for both. While his blow is on its way it guards that line; otherwise it strikes there. */
export const coming = (b) => b.foe.act?.k === 'cut' && !b.foe.act.done;
export const press = (b, line) => (coming(b) ? parry(b, line) : b.me.act?.k === 'cut' ? feint(b, line) : strike(b, line));
export function stepBack(b) { const m = b.me; if (b.over || !free(m) || b.at <= -BOUT.floor + 0.3) return false; m.act = { k: 'back', t: 0 }; m.breath = Math.max(0, m.breath - BOUT.back); if (!b.foe.act) b.foeRest = Math.max(b.foeRest, 0.7); return true; }
/** One step. Returns events: drawn, clash (by), hit (on, line, riposte), dodge, glance, beaten (on), feint (by), won, lost. */
export function stepBout(b, rng, dt) {
  const out = []; if (b.over) return out; b.t += dt; const { me, foe } = b, T = b.easy ? SOFT : FOES, F = T[b.skill] ?? T[1];
  for (const m of [me, foe]) { m.open = Math.max(0, m.open - dt); m.lag = Math.max(0, m.lag - dt); if (!m.act) m.breath = Math.min(100, m.breath + (m === me ? BOUT.breath + b.arm.breath : F.wind) * dt); }
  const give = (d) => { if (!b.still) b.at = clamp(b.at + d, -BOUT.floor, BOUT.floor); }; // the loser of an exchange gives ground
  const land = (by, on, sign, line, part = 1) => { // a blow arrives
    const back = Math.abs(b.at) > BOUT.floor - 0.35 && Math.sign(b.at) === sign, rip = on.open > 0, hurt = (on === me ? F.bite : BOUT.hit * b.arm.hit) * (rip ? BOUT.riposte : 1) * part * (back ? 1.2 : 1) * (by.breath < BOUT.low ? 0.55 : 1) * (0.9 + rng() * 0.2);
    const set = on === foe && on.act?.k === 'cut'; on.nerve = Math.max(0, on.nerve - hurt * (set ? 0.4 : 1)); // hitting him mid-swing barely slows him
    if (!set) { on.act = null; on.lag = 0.34; } on.open = 0; give(sign * 0.55); out.push(part < 1 ? { type: 'beaten', on: on === me ? 'me' : 'foe', line } : { type: 'hit', on: on === me ? 'me' : 'foe', line, riposte: rip, rail: back, fooled: part > 1 });
  };
  if (b.still && me.act?.k !== 'back') b.at -= b.at * Math.min(1, dt * 3);
  // your captain
  if (me.act) { const a = me.act, was = a.t; a.t += dt;
    if (a.k === 'parry' && a.t > BOUT.guard + b.arm.guard) { me.act = null; if (!a.met) me.lag = BOUT.lag; }
    if (a.k === 'back') { b.at = clamp(b.at - dt * 2.2, -BOUT.floor, BOUT.floor); if (a.t > 0.36) me.act = null; }
    if (a.k === 'cut') { const same = (l) => b.habits.filter((h) => h === l).length, tired = foe.breath < BOUT.low ? 0.2 : 0, guard = (l) => { foe.act = { k: 'parry', line: l, t: 0 }; foe.breath = Math.max(0, foe.breath - BOUT.spend); };
      if (!a.seen && a.t >= a.draw * 0.4) { a.seen = true; if (foe.open <= 0 && foe.lag <= 0 && !foe.act && rng() < clamp(F.guard + same(a.line) * 0.08 - tired, 0, 0.95)) guard(a.line); } // he makes up his mind while your arm is still going back; use one line too often and he learns it
      if (a.trick && !a.turned && a.t >= a.draw * 0.6) { a.turned = true; const first = a.line; a.line = a.trick; a.draw = a.t + BOUT.turn; b.tricks = Math.min(4, b.tricks + 1); out.push({ type: 'feint', by: 'me', line: a.line }); // a line he has learned makes the better lie, and a trick used too often a worse one
        if (foe.open <= 0 && foe.lag <= 0 && foe.act?.k !== 'cut') { if (rng() < clamp(F.read + (b.tricks - 1) * 0.14 - same(first) * 0.08 - tired, 0.03, 0.95)) { if (foe.act) foe.act.line = a.line; else guard(a.line); foe.act.read = true; } else if (!foe.act) guard(first); } }
      const at = a.draw + BOUT.land;
      if (a.t >= at && !a.done) { a.done = true; if (!a.turned) b.tricks = Math.max(0, b.tricks - 0.5); b.habits.push(a.line); if (b.habits.length > 5) b.habits.shift();
        if (foe.act?.k === 'parry' && foe.act.line === a.line) { if (foe.breath < BOUT.weak && me.breath >= BOUT.low * 0.6) land(me, foe, 1, a.line, BOUT.glance); // too tired to hold it, against a man who still has some strength
          else { const read = foe.act.read; out.push({ type: 'clash', by: 'foe', line: a.line, read }); foe.act.t = Math.max(foe.act.t, 0.15); foe.act.met = true; foe.breath = Math.min(100, foe.breath + BOUT.clean); me.act = null; me.lag = read ? 0.5 : 0.3; b.foeRest = Math.min(b.foeRest, 0.12); me.breath = Math.max(0, me.breath - 6); return out; } }
        else land(me, foe, 1, a.line, a.turned && foe.act?.k === 'parry' ? BOUT.fooled : 1); }
      if (a.t > at + BOUT.recover + b.arm.recover) me.act = null; }
  }
  // the other captain
  if (foe.act) { const a = foe.act, was = a.t; a.t += dt;
    if (a.k === 'parry' && a.t > 0.4 && !(me.act?.k === 'cut' && !me.act.done && !a.met)) foe.act = null;
    if (a.k === 'cut') { const at = a.draw + BOUT.land;
      if (a.feint && was < a.draw * 0.55 && a.t >= a.draw * 0.55) { a.line = a.feint; a.feint = null; a.draw += 0.2; out.push({ type: 'feint', by: 'foe', line: a.line }); }
      if (a.t >= at && !a.done) { a.done = true; b.blows++;
        if (me.act?.k === 'back' || (me.act?.k !== 'cut' && b.dodged > 0)) { foe.open = 0.45; foe.act = null; out.push({ type: 'dodge' }); }
        else if (me.act?.k === 'parry' && me.act.line === a.line && me.breath < BOUT.weak && foe.breath >= BOUT.weak) { foe.act.t = at; land(foe, me, -1, a.line, BOUT.glance); }
        else if (me.act?.k === 'parry' && me.act.line === a.line) { me.act = null; me.lag = 0; me.breath = Math.min(100, me.breath + BOUT.clean); foe.act = null; foe.open = BOUT.open; give(0.3); out.push({ type: 'clash', by: 'me', line: a.line }); }
        else if (me.act?.k === 'parry' && isHigh(me.act.line) === isHigh(a.line)) { me.act = null; me.lag = 0.2; me.breath = Math.max(0, me.breath - BOUT.clumsy); me.nerve = Math.max(0, me.nerve - F.bite * BOUT.glance * (0.9 + rng() * 0.2)); give(-0.3); out.push({ type: 'glance', line: a.line }); }
        else land(foe, me, -1, a.line); }
      if (a.t > at + BOUT.recover) foe.act = null; }
  } else if (free(foe) && (b.foeRest -= dt) <= 0 && foe.breath >= BOUT.cost) {
    const line = LINES[Math.floor(rng() * 6)], other = LINES.filter((l) => l !== line)[Math.floor(rng() * 5)];
    foe.act = { k: 'cut', line, t: 0, draw: F.warn * (foe.breath < BOUT.low ? 1.3 : 1) * (0.92 + rng() * 0.16), feint: rng() < F.feint ? other : null }; foe.breath = Math.max(0, foe.breath - BOUT.cost); b.foeRest = F.rest[0] + rng() * (F.rest[1] - F.rest[0]) + (foe.breath < 25 ? 0.8 : 0); out.push({ type: 'drawn', line });
  }
  b.dodged = me.act?.k === 'back' ? 0.12 : Math.max(0, (b.dodged ?? 0) - dt);
  if (foe.nerve <= 0) { b.over = 'won'; out.push({ type: 'won' }); } else if (me.nerve <= 0) { b.over = 'lost'; out.push({ type: 'lost' }); }
  return out;
}
/** A pretend player for the checks. eye: chance of reading a blow right; wait: seconds to react. */
export function practise(seed, skill, eye, wait, rng, { mash = false, trick = 0, block = false, still = false } = {}) {
  const b = newBout(skill, 100, still); let due = null, next = 1, sly = false; for (let t = 0; t < 240 && !b.over; t += 1 / 60) {
    for (const e of stepBout(b, rng, 1 / 60)) { if (e.type === 'beaten') b.beaten = (b.beaten ?? 0) + 1; if (e.type === 'drawn' || (e.type === 'feint' && e.by === 'foe')) due = { t: t + Math.max(wait, (b.foe.act.draw + BOUT.land - b.foe.act.t) - 0.25), line: rng() < eye ? e.line : LINES[Math.floor(rng() * 6)] }; if (e.type === 'clash' && e.by === 'me') next = t + 0.12; }
    if (mash) { press(b, LINES[Math.floor(t * 4) % 6]); continue; }
    if (due && t >= due.t) { parry(b, due.line); due = null; } else if (sly && b.me.act?.k === 'cut' && b.me.act.t > 0.12) { feint(b, LINES[(LINES.indexOf(b.me.act.line) + 1 + Math.floor(rng() * 5)) % 6]); sly = false; } else if (!due && t > next && !(block && b.foe.open <= 0) && (b.foe.open > 0 || (b.me.breath > 45 && b.foe.act?.k !== 'cut'))) { const open = b.foe.open > 0; if (strike(b, LINES[Math.floor(rng() * 6)])) sly = !open && rng() < trick; next = t + (b.foe.open > 0 ? 0.5 : 1.3); }
    if (b.me.breath < BOUT.low) b.puffed = (b.puffed ?? 0) + 1; if (b.foe.breath < BOUT.low) b.blown = (b.blown ?? 0) + 1;
  } return b;
}
