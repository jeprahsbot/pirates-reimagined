// Sailing a long passage yourself, from one harbour to another: how fast the miles go by, what you see on the way, and how the crew keep her off the land. No drawing in here.
// Positions are nautical miles on the big chart, headings are degrees, and time is in seconds of play unless it says days.
import { CHART, dry, offing, steerFor, windFrom } from './chart.js';
import { wrap180, wrap360 } from './sailing.js';
export const PASS = {
  day: 150,         // seconds of play to a day at sea: Nassau to Havana is about six minutes
  unit: 60,         // metres on the screen to a nautical mile
  sail: 0.4,        // chance in a day of raising a strange sail; the chart gives an eighth of that
  find: 0.35,       // and of something in the water
  rich: 0.22,       // how many of the sails are worth a fortune
  see: 15, lose: 24, // miles at which a sail is raised, and at which she is gone again
  meet: 5.2,        // close enough to stand in to her
  bow: 35,          // and she must be this near your bow, in degrees: hold your course and she goes by
  found: 1.3,       // close enough to pick something up
  slow: 7,          // the miles go by slower with something this near, so that you can steer for it
  port: 9,          // miles off a harbour at which you may stand in
  quiet: 16,        // seconds between one thing and the next
  chase: 7.6,       // knots a hunter makes good, on every point: outrun her on your best one
};
const rad = Math.PI / 180, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const RATE = CHART.best * 24 / PASS.day / 11 * 1.55; // miles a second for each knot, with something on for the sails, trim and steering that the chart does not ask about: Nassau to Havana comes to about six minutes
export const toBear = (a, b) => wrap360(Math.atan2(b.x - a.x, a.y - b.y) / rad);
export const newPassage = () => ({ seen: [], quiet: 10, pace: 1, left: 0, steer: 0, warned: 0 });
const FINDS = [
  { kind: 'wreck', w: 3, name: 'A wreck', words: 'Wreckage in the water! A hull, awash, and nobody on her.' },
  { kind: 'casks', w: 3, name: 'Drifting cargo', words: 'Casks adrift! Somebody has had to lighten ship.' },
  { kind: 'castaways', w: 2, name: 'Castaways', words: 'A raft! There are men on it, and they are waving a shirt!' },
  { kind: 'boat', w: 1.5, name: 'An empty boat', words: 'A longboat, adrift, with nobody at the oars.' },
];
export const findOf = (kind) => FINDS.find((f) => f.kind === kind);
/** Somewhere at sea on this bearing, or null. */
function spot(v, bear, d) { const x = v.x + Math.sin(bear * rad) * d, y = v.y - Math.cos(bear * rad) * d; return dry(x, y) ? null : { x, y }; }
/** One step of what there is to see. knots: her speed. go: { rng, sail(rich), hunter(days) }. Returns events: sail, find, hunter, meet, found, caught, gone, lost. */
export function watchSea(P, v, days, dt, go) {
  const out = []; { const g = go.great?.(v); if (g) { const s = spot(v, g.to, PASS.see * 0.85) ?? spot(v, g.to, 8); if (s) { Object.assign(s, { kind: 'sail', rich: true, who: g, head: wrap360(g.to + 100), kn: 2.6, t: 0 }); P.seen.push(s); P.quiet = PASS.quiet; out.push({ type: 'sail', s }); } } } P.quiet -= dt * P.pace; if (P.quiet < 0 && P.seen.length < 2) {
    const k = go.rng(), a = PASS.sail * days, b = a + PASS.find * days, h = go.hunter(days); let s = null;
    if (h && !P.seen.some((q) => q.kind === 'hunter')) { for (let i = 0; i < 8 && !s; i++) s = spot(v, go.rng() * 360, PASS.see * 1.15); if (s) Object.assign(s, { kind: 'hunter', who: h, head: toBear(s, v), kn: PASS.chase }); }
    else if (k < a) { for (let i = 0; i < 8 && !s; i++) s = spot(v, v.head + (go.rng() - 0.5) * 130, PASS.see); if (s) { const rich = go.rng() < PASS.rich; Object.assign(s, { kind: 'sail', rich, who: go.sail(rich), head: wrap360(v.head + (go.rng() < 0.5 ? -1 : 1) * (50 + go.rng() * 110)), kn: 3.4 }); } }
    else if (k < b) { for (let i = 0; i < 8 && !s; i++) s = spot(v, v.head + (go.rng() - 0.5) * 70, 8.5); if (s) { let w = go.rng() * FINDS.reduce((n, f) => n + f.w, 0); const f = FINDS.find((q) => (w -= q.w) < 0) ?? FINDS[0]; Object.assign(s, { kind: 'find', what: f.kind, head: go.rng() * 360, kn: 0 }); } }
    if (s) { s.t = 0; P.seen.push(s); P.quiet = PASS.quiet; out.push({ type: s.kind, s }); }
  }
  let near = 99; for (const s of [...P.seen]) {
    s.t += dt; if (s.kind === 'hunter') s.head = wrap360(s.head + Math.max(-40 * dt, Math.min(40 * dt, wrap180(toBear(s, v) - s.head)))); if (s.kn) { const d = s.kn * RATE * P.pace * dt, x = s.x + Math.sin(s.head * rad) * d, y = s.y - Math.cos(s.head * rad) * d; if (dry(x, y)) s.head = wrap360(s.head + 60 * dt); else { s.x = x; s.y = y; } }
    const d = far(s, v); near = Math.min(near, s.kind === 'hunter' ? d + 2 : d); const end = (type) => { P.seen.splice(P.seen.indexOf(s), 1); out.push({ type, s }); };
    if (s.kind === 'find') { if (d < PASS.found) end('found'); else if (d > PASS.see || s.t > 90) end('gone'); } else if (d < PASS.meet && (s.kind === 'hunter' || Math.abs(wrap180(toBear(v, s) - v.head)) < PASS.bow)) { end(s.kind === 'hunter' ? 'caught' : 'meet'); break; } else if (d > PASS.lose || s.t > (s.kind === 'hunter' ? 120 : 75)) end(s.kind === 'hunter' ? 'lost' : 'gone');
  }
  P.pace += ((near < PASS.slow ? 0.6 : 1) - P.pace) * Math.min(1, dt * 1.6); return out;
}
/** Moves her on, and lets nobody run her ashore. dx, dy: miles she would make. Returns null, 'near' with land ahead, or 'turned' when the crew have put the helm over themselves. */
export function make(P, v, ship, dx, dy, dt) {
  const at = (a, d) => dry(v.x + Math.sin(a * rad) * d, v.y - Math.cos(a * rad) * d), clear = (a) => !at(a, 0.8) && !at(a, 2.4), w = windFrom(v.x, v.y, v.day), lies = (a) => Math.abs(wrap180(a - w)) > 52, h = ship.heading; let said = null;
  if (!clear(h)) { let to = null; for (const ok of [(a) => clear(a) && lies(a), clear]) for (let k = 10; k <= 180 && to === null; k += 10) for (const q of P.steer < 0 ? [-k, k] : [k, -k]) if (ok(h + q)) { to = q; break; } /* never left head to wind if it can be helped */ if (to !== null) { P.steer = Math.sign(to); ship.heading = wrap360(h + Math.sign(to) * Math.min(Math.abs(to), 50 * dt)); if (lies(h + to) && ship.speed < 2.5) ship.speed += 2 * dt; /* they back the jib to get her round */ said = 'turned'; } } else { P.steer = 0; if (at(h, 7)) said = 'near'; }
  if (!dry(v.x + dx, v.y + dy)) { v.x += dx; v.y += dy; } else if (!dry(v.x + dx, v.y)) v.x += dx; else if (!dry(v.x, v.y + dy)) v.y += dy; else { dx = dy = 0; } v.head = ship.heading; return said;
}
/** Where the course on the chart says to go next: { bear, miles, name }, or null. Points she has reached, or cut the corner of, are dropped. */
export function guide(v) {
  const L = v.plan; if (!L) return null; while (v.leg < L.pts.length - 1) { const a = { x: L.pts[v.leg][0], y: L.pts[v.leg][1] }, b = { x: L.pts[v.leg + 1][0], y: L.pts[v.leg + 1][1] }; if (far(v, a) < 7 || (far(v, b) < far(a, b) && clearTo(v, b))) v.leg++; else break; }
  let n = 0, p = v; for (let i = v.leg; i < L.pts.length; i++) { const q = { x: L.pts[i][0], y: L.pts[i][1] }; n += far(p, q); p = q; } const [x, y] = L.pts[Math.min(v.leg, L.pts.length - 1)]; return { bear: toBear(v, { x, y }), miles: n, name: L.name ?? null };
}
/** The mate works the course out afresh when the wind has shifted, or she has been set so far off it that she can no longer lie along it. True if they did. */
export function replot(v, H) {
  const L = v.plan; if (!L) return false; const g = guide(v), w = windFrom(v.x, v.y, v.day), stale = g.miles > 12 && Math.abs(wrap180(g.bear - w)) < H.beat - 16; if (!stale && Math.abs(wrap180(w - L.wind)) < 14) return false;
  const { name, goal } = L; if (!steerFor(v, L.to, H)) { v.plan = L; L.wind = w; return false; } Object.assign(v.plan, { name, goal }); return true;
}
const clearTo = (a, b) => { const n = Math.ceil(far(a, b) / 2); for (let i = 1; i < n; i++) if (dry(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; };
export const deepNear = (x, y) => offing(x, y) ?? [x, y];
/** What a find is worth. room: tons of space in the hold; berths: hands you have room for. goods: what might be in it. */
export function salvage(what, room, berths, goods, rng) {
  const g = goods[Math.floor(rng() * goods.length)], silver = Math.round((what === 'wreck' ? 60 + rng() * 170 : 15 + rng() * 35) / 5) * 5;
  if (what === 'castaways') { const n = Math.min(berths, 3 + Math.floor(rng() * 6)); return n ? { hands: n } : { thanks: true, morale: 4 }; } if (what === 'boat') return { paper: true, silver };
  const n = Math.min(room, what === 'wreck' ? 3 + Math.floor(rng() * 8) : 2 + Math.floor(rng() * 5)); return n && rng() < 0.75 ? { tons: n, good: g } : { silver };
}
