// The night raid: a town, its sentries, and what they can see and hear. No drawing in here.
import { clamp, wrap180 } from './sailing.js';
export const CELL = 3;
// letters: houses. b bush, h hay cart (both hide you). c crates, W well. T lamp. s sand, ~ sea, . street
export const MAP = [
  '##################################',
  '#b..............................b#',
  '#.AAAA..BBBBB..b..GGGGGG..CCCC.b.#',
  '#.AAAA..BBBBB.....GGGGGG..CCCC...#',
  '#.AAAA..BBBBB..T..GGGGGG..CCCC.T.#',
  '#.b.........................h....#',
  '#................................#',
  '#.DDDD.EEEE..bb......bb..FFFFF.b.#',
  '#.DDDD.EEEE.....WW.......FFFFF...#',
  '#.DDDD.EEEE..T..WW...T...FFFFF...#',
  '#......EEEE...................b..#',
  '#.h..............................#',
  '#....JJJJJ.bKKKK..LLLLL..MMM..b..#',
  '#.T..JJJJJ..KKKK..LLLLL..MMM.....#',
  '#....JJJJJ..KKKK.hLLLLL.bMMM..T..#',
  '#................................#',
  '#b..cc......T........cc.....b....#',
  '#..NNNNN.bb.....PPPP......QQQQ...#',
  '#..NNNNN........PPPP.bT...QQQQ...#',
  '#................................#',
  'ssssssssssssssssssssssssssssssssss',
  'sssbsssssssssssssssssssbssssssssss',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
];
export const W = MAP[0].length, H = MAP.length, at = (c, r) => MAP[r]?.[c] ?? '#', mid = (c, r) => [(c + 0.5) * CELL, (r + 0.5) * CELL];
const solid = (k) => /[A-Zc#~]/.test(k) && k !== 'T', cellOf = (x, z) => [Math.floor(x / CELL), Math.floor(z / CELL)];
export const wall = (x, z) => solid(at(...cellOf(x, z))), hides = (x, z) => /[bh]/.test(at(...cellOf(x, z)));
export const LAMPS = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (at(c, r) === 'T') LAMPS.push(mid(c, r));
export const PLACE = { boat: [mid(11, 21)[0], 64.4], gaol: [mid(21, 5)[0], 15.6], store: [mid(27, 5)[0], 15.6] };
const rad = Math.PI / 180, SIZE = 0.55;
export const RAID = { sneak: 2.3, run: 5, patrol: 1.7, look: 2.3, chase: 4.3, cone: 48, dark: 9.5, lit: 15, lamp: 7.5, hear: 9, bottle: 14, pick: 6, pry: 7, out: 60, lose: 3.5 };
export function clear(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.5); for (let i = 1; i < n; i++) if (wall(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; }
export const litAt = (x, z) => LAMPS.some(([a, b]) => Math.hypot(a - x, b - z) < RAID.lamp && clear(a, b, x, z));
/** The way through the streets, as points. cost(c, r) can make some cells unwelcome. */
export function route(ax, az, bx, bz, cost = null) {
  const [sc, sr] = cellOf(ax, az), [ec, er] = cellOf(bx, bz), key = (c, r) => r * W + c, dist = new Map([[key(sc, sr), 0]]), from = new Map(), open = [[0, sc, sr]];
  while (open.length) { let b = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i; const [d, c, r] = open.splice(b, 1)[0]; if (c === ec && r === er) break; if (d > dist.get(key(c, r))) continue;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (!i && !j) continue; const n = c + i, m = r + j; if (solid(at(n, m)) || (i && j && (solid(at(n, r)) || solid(at(c, m))))) continue; const q = d + Math.hypot(i, j) + (cost?.(n, m) ?? 0); if (q < (dist.get(key(n, m)) ?? 1e9)) { dist.set(key(n, m), q); from.set(key(n, m), [c, r]); open.push([q, n, m]); } } }
  if (!from.has(key(ec, er)) && !(sc === ec && sr === er)) return []; const way = [[bx, bz]]; let k = from.get(key(ec, er)); while (k && !(k[0] === sc && k[1] === sr)) { way.unshift(mid(...k)); k = from.get(key(...k)); } return way;
}
const ROUNDS = [
  { name: 'A sentry', r: [[1, 6], [12, 6], [12, 11], [1, 11]] }, { name: 'A sentry', r: [[14, 11], [23, 11], [23, 6], [14, 6]] },
  { name: 'A sentry', r: [[10, 15], [24, 15], [24, 19], [10, 19]] }, { name: 'A sentry', r: [[31, 5], [31, 16], [29, 11]] },
  { name: 'The gaoler', r: [[19, 5], [23, 5]], gaoler: true },
];
export function newRaid() {
  const guards = ROUNDS.map((g, i) => { const [x, z] = mid(...g.r[0]); return { ...g, x, z, face: 90, i: 1 % g.r.length, wait: 0.5 + i * 0.4, state: 'patrol', see: 0, way: [], lost: 0, moving: 0, at: null }; });
  return { t: 0, me: { x: PLACE.boat[0], z: PLACE.boat[1] - 2.2, face: 0, speed: 0, hidden: false, lit: false, noise: 0 }, guards, bottles: 3, thrown: [], key: false, freed: false, silver: false, mate: null, trail: [], work: null, seen: 0, felled: 0, over: null, foe: null };
}
function slide(o, dx, dz) { const bad = (x, z) => wall(x - SIZE, z - SIZE) || wall(x + SIZE, z - SIZE) || wall(x - SIZE, z + SIZE) || wall(x + SIZE, z + SIZE); if (!bad(o.x + dx, o.z)) o.x += dx; if (!bad(o.x, o.z + dz)) o.z += dz; }
function follow(g, v, dt) { // along his way; true when he has arrived
  while (g.way.length && Math.hypot(g.way[0][0] - g.x, g.way[0][1] - g.z) < 0.35) g.way.shift(); while (g.way.length > 1 && Math.hypot(g.way[1][0] - g.x, g.way[1][1] - g.z) < 7 && wide(g.x, g.z, ...g.way[1])) g.way.shift();
  if (!g.way.length) { g.moving = 0; return true; } const [x, z] = g.way[0], dx = x - g.x, dz = z - g.z, l = Math.hypot(dx, dz), turn = wrap180(Math.atan2(dx, -dz) / rad - g.face); g.face = wrap180(g.face + clamp(turn, -260 * dt, 260 * dt)); const go = Math.min(l, v * dt * (Math.abs(turn) > 70 ? 0.2 : 1)); g.x += dx / l * go; g.z += dz / l * go; g.moving = go / dt; return false;
}
const wide = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az) || 1, x = -(bz - az) / l * SIZE, z = (bx - ax) / l * SIZE; return clear(ax + x, az + z, bx + x, bz + z) && clear(ax - x, az - z, bx - x, bz - z); };
/** How strongly a sentry sees you, 0 to about 3 a second. */
export function sees(g, m) {
  const d = Math.hypot(m.x - g.x, m.z - g.z); if (g.state === 'out') return 0; if (m.hidden && !(g.state === 'chase' && d < 3)) return d < 1.1 ? 1 : 0;
  if (d < 1.7 && m.speed > 3) return 3; const far = m.lit ? RAID.lit : RAID.dark; if (d > far) return 0; const off = Math.abs(wrap180(Math.atan2(m.x - g.x, -(m.z - g.z)) / rad - g.face)); if (off > RAID.cone * (g.state === 'chase' ? 1.6 : 1) || !clear(g.x, g.z, m.x, m.z)) return 0;
  return 0.25 + 1.9 * (1 - d / far) * (m.lit ? 1.15 : 0.8) * (off < 20 ? 1.15 : 0.75) * (m.speed < 0.5 ? 0.7 : 1); // standing still in the dark helps
}
const go = (g, x, z, state) => { const w = route(g.x, g.z, x, z); g.state = state; g.way = w; g.at = [x, z]; };
function hear(R, x, z, reach, out, sure = false) { for (const g of R.guards) if (g.state !== 'out' && g.state !== 'chase' && Math.hypot(g.x - x, g.z - z) < reach) { if (g.state !== 'look') out.push({ type: 'huh', g }); go(g, x, z, 'look'); g.wait = 2.6 + (sure ? 1.5 : 0); } }
/** The guard you could knock out from behind right now, or null. */
export const behind = (R) => R.guards.find((g) => g.state !== 'out' && g.state !== 'chase' && Math.hypot(g.x - R.me.x, g.z - R.me.z) < 2.1 && Math.abs(wrap180(Math.atan2(R.me.x - g.x, -(R.me.z - g.z)) / rad - g.face)) > 95) ?? null;
export function cosh(R) { const g = behind(R); if (!g || R.over) return null; fell(R, g); return g; }
function fell(R, g) { g.state = 'out'; g.wait = RAID.out; g.see = 0; g.way = []; g.moving = 0; R.felled++; if (g.gaoler) R.key = true; }
export function toss(R, x, z) { if (R.bottles < 1 || R.over || R.foe) return false; const m = R.me, d = Math.hypot(x - m.x, z - m.z) || 1, k = Math.min(1, 16 / d); R.bottles--; R.thrown.push({ x0: m.x, z0: m.z, x: m.x + (x - m.x) * k, z: m.z + (z - m.z) * k, t: 0, long: 0.35 + d * k * 0.04 }); return true; }
/** After the sword fight a sentry forced on you. */
export function fought(R, won) { const g = R.foe; R.foe = null; if (won) { fell(R, g); return; } R.over = 'taken'; }
export const task = (R) => { const m = R.me, near = ([x, z], r = 2.4) => Math.hypot(m.x - x, m.z - z) < r; if (near(PLACE.gaol) && !R.freed) return { id: 'gaol', secs: R.key ? 1 : RAID.pick, text: R.key ? 'Unlock the guardhouse' : 'Pick the lock (hold still)' }; if (near(PLACE.store) && !R.silver) return { id: 'store', secs: RAID.pry, text: 'Pry open the strongroom' }; if (near(PLACE.boat, 3.6) && R.freed) return { id: 'boat', secs: 0.4, text: 'Push off!' }; return null; };
/** One step. want: {x, z, run, use}. Returns events. */
export function stepRaid(R, want, rng, dt) {
  const out = [], m = R.me; if (R.over || R.foe) return out; R.t += dt; const l = Math.hypot(want.x, want.z), job = task(R), busy = want.use && job;
  if (busy) { if (R.work?.id !== job.id) R.work = { id: job.id, t: 0, secs: job.secs, tick: 0 }; m.speed = 0; if ((R.work.tick -= dt) <= 0) { R.work.tick = 0.7; out.push({ type: 'scrape' }); } if ((R.work.t += dt) >= job.secs) { R.work = null; if (job.id === 'gaol') { R.freed = true; R.mate = { x: PLACE.gaol[0], z: PLACE.gaol[1] - 0.3, face: 180, speed: 0 }; R.trail = [[R.mate.x, R.mate.z]]; out.push({ type: 'freed' }); } if (job.id === 'store') { R.silver = true; out.push({ type: 'silver' }); } if (job.id === 'boat') { R.over = 'away'; out.push({ type: 'away' }); return out; } } }
  else { R.work = null; const v = l ? (want.run ? RAID.run : RAID.sneak) * Math.min(1, l) : 0; m.speed += (v - m.speed) * Math.min(1, dt * 12); if (l) { slide(m, want.x / l * m.speed * dt, want.z / l * m.speed * dt); m.face = wrap180(m.face + wrap180(Math.atan2(want.x, -want.z) / rad - m.face) * Math.min(1, dt * 14)); } }
  m.hidden = hides(m.x, m.z) && m.speed < 3; m.lit = litAt(m.x, m.z); m.noise = (m.noise ?? 0) - dt; if (m.speed > 3.6 && m.noise <= 0) { m.noise = 0.5; out.push({ type: 'steps' }); hear(R, m.x, m.z, RAID.hear, out); }
  for (const b of R.thrown) if (!b.done && (b.t += dt) >= b.long) { b.done = true; out.push({ type: 'smash', x: b.x, z: b.z }); let x = b.x, z = b.z; for (let i = 0; i < 40 && wall(x, z); i++) { x += (m.x - x) * 0.05; z += (m.z - z) * 0.05; } hear(R, x, z, RAID.bottle, out, true); } R.thrown = R.thrown.filter((b) => !b.done);
  if (R.mate) { const last = R.trail[R.trail.length - 1]; if (Math.hypot(m.x - last[0], m.z - last[1]) > 0.4) R.trail.push([m.x, m.z]); const q = R.mate, far = Math.hypot(m.x - q.x, m.z - q.z); q.speed = 0; if (far > 1.9 && R.trail.length) { const [x, z] = R.trail[0], d = Math.hypot(x - q.x, z - q.z), v = Math.min(5.6, 1.4 + far); if (d < 0.3) R.trail.shift(); else { q.x += (x - q.x) / d * Math.min(d, v * dt); q.z += (z - q.z) / d * Math.min(d, v * dt); q.face = Math.atan2(x - q.x, -(z - q.z)) / rad; } q.speed = v; } }
  for (const g of R.guards) {
    if (g.state === 'out') { if ((g.wait -= dt) <= 0) { g.state = 'search'; g.lost = 0; g.left = 3; g.wait = 1; out.push({ type: 'wakes', g }); } continue; }
    const s = sees(g, m), chasing = g.state === 'chase', d = Math.hypot(m.x - g.x, m.z - g.z); g.see = clamp(g.see + (s ? s * dt : -dt * 0.35), 0, 1);
    if (chasing) { if (s) { g.lost = 0; g.at = [m.x, m.z]; } else if (!m.hidden && g.lost < 0.8) g.at = [m.x, m.z]; g.lost += s ? 0 : dt; if ((g.think = (g.think ?? 0) - dt) <= 0) { g.think = 0.25; g.way = route(g.x, g.z, ...g.at); } const there = follow(g, RAID.chase, dt);
      if (d < 1.5 && (s || g.lost < 1)) { R.foe = g; m.speed = 0; g.moving = 0; out.push({ type: 'fight', g }); return out; } if (g.lost > RAID.lose || (there && !s && g.lost > 1)) { g.state = 'search'; g.left = 3; g.wait = 1.2; g.see = 0.3; out.push({ type: 'lostyou', g }); } continue; }
    if (g.see >= 1) { g.state = 'chase'; g.lost = 0; g.at = [m.x, m.z]; g.think = 0; R.seen++; out.push({ type: 'alarm', g }); for (const o of R.guards) if (o !== g && /patrol|look|search/.test(o.state) && Math.hypot(o.x - g.x, o.z - g.z) < 18) { go(o, m.x, m.z, 'look'); o.wait = 3; } continue; }
    if (g.see > 0.45 && g.state !== 'look') { out.push({ type: 'huh', g }); go(g, m.x, m.z, 'look'); g.wait = 2.2; }
    const down = R.guards.find((o) => o.state === 'out' && o.wait < RAID.out - 2 && Math.hypot(o.x - g.x, o.z - g.z) < 7 && clear(g.x, g.z, o.x, o.z) && Math.abs(wrap180(Math.atan2(o.x - g.x, -(o.z - g.z)) / rad - g.face)) < 60); if (down) { down.wait = Math.min(down.wait, 2.2); if (g.state !== 'look') { out.push({ type: 'huh', g }); go(g, down.x, down.z, 'look'); g.wait = 3; } }
    if (g.state === 'look') { if (follow(g, RAID.look, dt)) { g.face = wrap180(g.face + Math.sin(R.t * 2.2) * 80 * dt); if ((g.wait -= dt) <= 0) { g.state = 'patrol'; g.way = []; g.back = true; } } }
    else if (g.state === 'search') { if (follow(g, RAID.look, dt)) { g.face = wrap180(g.face + Math.sin(R.t * 2) * 90 * dt); if ((g.wait -= dt) <= 0) { if (g.left-- > 0) { for (let i = 0; i < 12; i++) { const x = g.x + (rng() - 0.5) * 18, z = g.z + (rng() - 0.5) * 18; if (!wall(x, z) && z < 60) { g.way = route(g.x, g.z, x, z).slice(0, 9); break; } } g.wait = 1.2; } else { g.state = 'patrol'; g.way = []; g.back = true; } } } }
    else { if (g.back) { g.back = false; g.way = route(g.x, g.z, ...mid(...g.r[g.i])); } if (follow(g, RAID.patrol, dt) && (g.wait -= dt) <= 0) { g.i = (g.i + 1) % g.r.length; g.way = route(g.x, g.z, ...mid(...g.r[g.i])); g.wait = g.gaoler ? 3.5 + rng() * 2 : 0.8 + rng() * 1.2; } }
  }
  return out;
}
/** A pretend player for the checks: careful waits in the dark for his moment, reckless runs straight at it. */
export function tryRaid(rng, careful, limit = 420) {
  const R = newRaid(); let way = [], think = 0, still = 0; const danger = () => { const lost = []; for (const g of R.guards) if (g.state !== 'out') { const a = g.face * rad; for (const q of [0, 3, 6, 9]) lost.push([g.x + Math.sin(a) * q, g.z - Math.cos(a) * q, q ? 5 : 3.6]); } return (c, r) => { const [x, z] = mid(c, r); let n = litAt(x, z) ? 2.5 : 0; for (const [a, b, w] of lost) { const d = Math.hypot(a - x, b - z); if (d < w) n += (w - d) * 4; } return n - (hides(x, z) ? 0.3 : 0); }; };
  while (R.t < limit && !R.over) {
    const goal = R.freed ? PLACE.boat : PLACE.gaol, m = R.me, job = task(R); if (careful && behind(R)) cosh(R);
    if (careful && !R.freed && !R.key && R.bottles && Math.hypot(m.x - goal[0], m.z - goal[1]) < 15 && R.guards[4].state === 'patrol' && clear(m.x, m.z, R.guards[4].x, R.guards[4].z) && rng() < dtB) toss(R, m.x - 9, m.z + 2);
    let want = { x: 0, z: 0, run: !careful, use: !!job && (job.id !== 'store') && (!careful || !R.guards.some((g) => g.state !== 'out' && Math.hypot(g.x - m.x, g.z - m.z) < 8 && clear(g.x, g.z, m.x, m.z))) };
    if ((think -= 1 / 30) <= 0) { think = 0.4; way = route(m.x, m.z, goal[0], goal[1], careful ? danger() : null); still = careful && !(m.hidden && still > 14) && R.guards.some((g) => g.state !== 'out' && way.slice(0, 2).some(([x, z]) => sees({ ...g, state: 'patrol' }, { x, z, lit: litAt(x, z), hidden: hides(x, z), speed: 2 }) > 0)) ? still + 0.4 : 0; const chased = R.guards.some((g) => g.state === 'chase' || g.see > 0.2 || (g.state !== 'out' && !m.hidden && Math.hypot(g.x - m.x, g.z - m.z) < 9 && Math.abs(wrap180(Math.atan2(m.x - g.x, -(m.z - g.z)) / rad - g.face)) < 80));
      if (careful && chased && still < 40) { still = 0; let best = null, near = 16; for (const h of HIDES) { const d = Math.hypot(h[0] - m.x, h[1] - m.z) + R.guards.reduce((n, g) => n + (g.state !== 'out' && Math.hypot(g.x - h[0], g.z - h[1]) < 5 ? 8 : 0), 0); if (d < near) { near = d; best = h; } } if (best) way = route(m.x, m.z, ...best, danger()); if (m.hidden) way = []; } }
    if (!want.use && !still && way.length) { while (way.length > 1 && Math.hypot(way[0][0] - m.x, way[0][1] - m.z) < 0.6) way.shift(); want.x = way[0][0] - m.x; want.z = way[0][1] - m.z; if (Math.hypot(want.x, want.z) < 0.3) want.x = want.z = 0; want.run ||= R.guards.some((g) => g.state === 'chase'); }
    stepRaid(R, want, rng, 1 / 30); if (R.foe) fought(R, rng() < 0.6);
  } return R;
}
const HIDES = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (/[bh]/.test(at(c, r))) HIDES.push(mid(c, r));
const dtB = 0.02;
