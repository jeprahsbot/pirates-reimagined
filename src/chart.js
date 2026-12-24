// The big chart's rules: where the land is, what the wind does through the year, and how a crew works her from one place to another. No drawing in here.
// Positions are nautical miles east and south of the chart's north-west corner. Time is in days; day 0 is the 1st of January.
import { COAST, EDGE } from './coast.js';
import { TYPES } from './types.js';
const rad = Math.PI / 180, WEST = 60 * Math.cos(20 * rad); // one scale for the whole chart, true at 20 north
export const CHART = { wide: (EDGE.east - EDGE.west) * WEST, high: (EDGE.north - EDGE.south) * 60, best: 6.5, wind: 14, day: 5, year: 365 }; // best: knots on her fastest point, allowing for nights and foul bottoms; day: seconds of play
export const at = (lat, lon) => [(lon - EDGE.west) * WEST, (EDGE.north - lat) * 60];
export const place = (x, y) => ({ lat: EDGE.north - y / 60, lon: EDGE.west + x / WEST });
export const SHAPES = COAST.map((r) => r.map(([lon, lat]) => at(lat, lon)));

// ---- land, as squares six miles across: coarse enough to keep a ship off the rocks
export const CELL = 6, NX = Math.ceil(CHART.wide / CELL), NY = Math.ceil(CHART.high / CELL);
const land = (() => {
  const g = new Uint8Array(NX * NY), put = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); if (i >= 0 && j >= 0 && i < NX && j < NY) g[j * NX + i] = 1; };
  for (const r of SHAPES) {
    for (let i = 0; i < r.length; i++) { const [a, b] = r[i], [c, d] = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(c - a, d - b) / 2) + 1; for (let k = 0; k <= n; k++) put(a + (c - a) * k / n, b + (d - b) * k / n); }
    let lo = 1e9, hi = -1e9; for (const p of r) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let j = Math.max(0, Math.floor(lo / CELL)); j <= Math.min(NY - 1, Math.floor(hi / CELL)); j++) { const y = (j + 0.5) * CELL, cut = []; for (let i = 0; i < r.length; i++) { const [a, b] = r[i], [c, d] = r[(i + 1) % r.length]; if ((b > y) !== (d > y)) cut.push(a + (y - b) / (d - b) * (c - a)); } cut.sort((p, q) => p - q); for (let k = 0; k + 1 < cut.length; k += 2) for (let i = Math.max(0, Math.ceil(cut[k] / CELL - 0.5)); i < NX && (i + 0.5) * CELL < cut[k + 1]; i++) g[j * NX + i] = 1; }
  }
  // only water you can reach from the open Caribbean counts: the Pacific, lakes and lagoons do not
  const sea = new Uint8Array(NX * NY), [x, y] = at(15, -75), todo = [Math.floor(y / CELL) * NX + Math.floor(x / CELL)]; sea[todo[0]] = 1;
  while (todo.length) { const k = todo.pop(), i = k % NX; for (const q of [i > 0 ? k - 1 : -1, i < NX - 1 ? k + 1 : -1, k - NX, k + NX]) if (q >= 0 && q < g.length && !g[q] && !sea[q]) { sea[q] = 1; todo.push(q); } }
  return sea.map((q) => 1 - q);
})();
export const dry = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i < 0 || j < 0 || i >= NX || j >= NY || land[j * NX + i] === 1; };
/** The nearest water to a place on the shore. */
export function offing(x, y) { if (!dry(x, y)) return [x, y]; let best = null, d = 1e9; const i = Math.floor(x / CELL), j = Math.floor(y / CELL); for (let r = 1; r < 40 && (!best || r * CELL < d + CELL); r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const p = (i + a + 0.5) * CELL, q = (j + b + 0.5) * CELL, e = Math.hypot(p - x, q - y); if (e < d && !dry(p, q)) { d = e; best = [p, q]; } } return best; }
const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2); for (let i = 1; i < n; i++) if (dry(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };

// ---- the year's winds. The strength never changes here; the direction does, slowly
const hash = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }, smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const wrap = (a) => ((a % 360) + 540) % 360 - 180;
export const season = (day) => { const d = ((day % 365) + 365) % 365; return d < 59 || d >= 334 ? 'winter' : d < 151 ? 'spring' : d < 243 ? 'summer' : 'autumn'; };
export const dated = (day) => { let d = Math.floor(((day % 365) + 365) % 365), m = 0; for (const n of [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]) { if (d < n) break; d -= n; m++; } return `${d + 1} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m]}`; };
/** A norther: 0 to 1, how far a cold north-wester has set in on this day. About one in three ten-day spells, October to March. */
export function norther(day) { const w = Math.floor(day / 10), d = ((day % 365) + 365) % 365; if (d > 85 && d < 280) return 0; if (hash(w) > 0.34) return 0; const t = day - w * 10 - 3 - hash(w + 0.5) * 2; return smooth(t / 0.7) * (1 - smooth((t - 2) / 1)); }
export const HURRICANE = { first: 205, last: 305, gap: 22, chance: 0.62, days: 11, reach: 95, warn: 3 };
/** The hurricane on the chart this day, or null: { x, y, r, id }. They come from the Atlantic in late summer and autumn, go west, and then curl north. */
export function hurricane(day) {
  const H = HURRICANE, year = Math.floor(day / 365), d = day - year * 365, n = Math.floor((d - H.first) / H.gap); if (n < 0 || d > H.last + H.days || H.first + n * H.gap > H.last) return null;
  const id = year * 20 + n, r = (k) => hash(id * 7 + k + 500), t = (d - H.first - n * H.gap - r(1) * (H.gap - H.days)) / H.days; if (r(0) > H.chance || t < 0 || t > 1) return null;
  const lon = -56 - (16 + 14 * r(2)) * smooth(t * 1.15) + 6 * smooth((t - 0.6) / 0.4), lat = 12.5 + 3.5 * r(3) + (5 + 4 * r(4)) * t + 9 * t * t * t, [x, y] = at(lat, lon); return { x, y, r: H.reach * smooth(t / 0.12) * smooth((1 - t) / 0.12), id };
}
/** What a crew can see of one that is coming: null, 'far' or 'near'. */
export function omen(x, y, day) { let best = null; for (let k = 0; k <= HURRICANE.warn; k += 0.5) { const s = hurricane(day + k); if (!s) continue; const d = Math.hypot(s.x - x, s.y - y); if (d < s.r * 2.2) return 'near'; if (d < 750) best = 'far'; } return best; }
/** Part of a day inside one, for one ship. Dice stay hidden. */
export function batter(s, days, rng) {
  s.hull = Math.max(12, s.hull - days * (10 + rng() * 14)); s.morale = Math.max(5, s.morale - days * 8); if (rng() < days * 0.5) { const k = ['main', 'head', 'top'][Math.floor(rng() * 3)]; s.rig[k] = s.rig[k] > 0.5 ? 0.5 : 0; } if (s.rig.topmast && rng() < days * 0.22) { s.topmast = false; return 'topmast'; } return null;
}
/** Where the wind blows from, in degrees, at a place and time. */
export function windFrom(x, y, day) {
  const { lat, lon } = place(x, y), hot = 0.5 - 0.5 * Math.cos((day - 20) / 365 * 2 * Math.PI); // 0 in January, 1 in July
  let from = 62 + 34 * hot; from += smooth((lat - 21) / 6) * (-14 + 40 * hot); // north of Cuba: north-east in winter, south-east in summer
  from += 7 * Math.sin(day * 0.43 + x * 0.002) + 5 * Math.sin(day * 0.19 + y * 0.003 + 1);
  const cold = norther(day) * smooth((lat - 19) / 3) * smooth((-76 - lon) / 5); return ((from + wrap(338 - from) * cold) % 360 + 360) % 360;
}

// ---- how fast she goes
const polar = (T, a) => { const P = T.polar; let i = 1; while (i < P.length - 1 && P[i][0] < a) i++; const [a0, v0] = P[i - 1], [a1, v1] = P[i]; return v0 + (v1 - v0) * Math.max(0, Math.min(1, (a - a0) / (a1 - a0))); };
/** The handling of a whole fleet: the slowest of them on every point. beat: the angle off the wind they tack at. */
export function handling(types = ['sloop']) {
  const all = [...new Set(types)].map((t) => TYPES[t] ?? TYPES.sloop), v = (a) => Math.min(...all.map((T) => polar(T, a) * T.top / 11)) * CHART.best * 24; let beat = 60, up = 0; for (let a = 35; a < 90; a++) { const g = v(a) * Math.cos(a * rad); if (g > up) { up = g; beat = a; } }
  return { beat, up, top: Math.max(...Array.from({ length: 181 }, (_, a) => v(a))), v, made: (a) => (a < beat ? up / Math.cos(a * rad) : v(a)) }; // miles a day; made: over the ground, tacks and all
}
const bearing = (a, b) => (Math.atan2(b[0] - a[0], a[1] - b[1]) / rad + 360) % 360, far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Days from a to b in a straight line, or tacking along it. */
const cost = (a, b, day, H) => { const n = Math.max(1, Math.round(far(a, b) / 90)), c = bearing(a, b); let t = 0; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; t += far(a, b) / n / H.made(Math.abs(wrap(c - windFrom(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, day)))); } return t; };
const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]].map(([a, b]) => [a, b, Math.hypot(a, b) * CELL, (Math.atan2(a, -b) / rad + 360) % 360]);
/** The quickest way there: points to steer for, tacks included, and the days it should take. null if there is no way by sea. */
export function plot(from, to, day, H) {
  const a = offing(...from), b = offing(...to); if (!a || !b) return null; const id = (p) => Math.floor(p[1] / CELL) * NX + Math.floor(p[0] / CELL), mid = (k) => [(k % NX + 0.5) * CELL, (Math.floor(k / NX) + 0.5) * CELL], A = id(a), B = id(b);
  let line = [a, b];
  if (A !== B && !(clear(a, b) && cost(a, b, day, H) < far(a, b) / H.top * 1.02)) {
    const g = new Float32Array(NX * NY).fill(Infinity), back = new Int32Array(NX * NY).fill(-1), shut = new Uint8Array(NX * NY), heap = [], [bx, by] = mid(B);
    const push = (f, k) => { let i = heap.length; heap.push([f, k]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = [f, k]; };
    const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c; } heap[i] = l; } return top[1]; };
    g[A] = 0; push(0, A);
    while (heap.length) {
      const k = pop(); if (k === B) break; if (shut[k]) continue; shut[k] = 1; const i = k % NX, j = Math.floor(k / NX), w = windFrom((i + 0.5) * CELL, (j + 0.5) * CELL, day);
      for (const [p, q, d, c] of STEPS) { const u = i + p, v = j + q; if (u < 0 || v < 0 || u >= NX || v >= NY) continue; const n = v * NX + u; if (land[n] || shut[n]) continue; if (p && q && (land[j * NX + i + Math.sign(p)] && land[(j + Math.sign(q)) * NX + i])) continue; if (d > CELL * 2 && land[(j + (Math.abs(q) > 1 ? Math.sign(q) : 0)) * NX + i + (Math.abs(p) > 1 ? Math.sign(p) : 0)]) continue;
        const e = g[k] + d / H.made(Math.abs(wrap(c - w))); if (e < g[n]) { g[n] = e; back[n] = k; push(e + Math.hypot((u + 0.5) * CELL - bx, (v + 0.5) * CELL - by) / H.top, n); } }
    }
    if (back[B] < 0) return null; line = [b]; for (let k = back[B]; k !== A && k >= 0; k = back[k]) line.push(mid(k)); line.push(a); line.reverse();
    const out = [line[0]]; let i = 0; while (i < line.length - 1) { let j = i + 1, run = cost(line[i], line[j], day, H), best = j; for (let k = j + 1; k < line.length; k++) { run += cost(line[k - 1], line[k], day, H); if (clear(line[i], line[k]) && cost(line[i], line[k], day, H) <= run * 1.025) best = k; else if (k - best > 60) break; } out.push(line[best]); i = best; } line = out; // pull it straight
    for (let i = 1; i < line.length - 1;) { const [p, q, s] = [line[i - 1], line[i], line[i + 1]], w = windFrom(...q, day), beats = Math.min(Math.abs(wrap(bearing(p, q) - w)), Math.abs(wrap(bearing(q, s) - w))) < H.beat; if (beats && clear(p, s) && cost(p, s, day, H) <= (cost(p, q, day, H) + cost(q, s, day, H)) * 1.06) { line.splice(i, 1); i = Math.max(1, i - 1); } else i++; } // long boards rather than many short ones
  }
  const pts = [a]; let days = 0; for (let i = 1; i < line.length; i++) { days += cost(line[i - 1], line[i], day, H); boards(line[i - 1], line[i], day, H, pts); } return { pts, days, day, tacks: pts.length - line.length, to };
}
/** Adds the tacks of one leg to the list, or the leg itself where she can lay it. Boards of up to about 180 miles, shorter where land is close. */
function boards(a, b, day, H, pts) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w = windFrom(...m, day), off = wrap(bearing(a, b) - w); if (Math.abs(off) >= H.beat - 1 || far(a, b) < CELL * 1.5) return void pts.push(b);
  const u = [w - H.beat, w + H.beat].map((c) => [Math.sin(c * rad), -Math.cos(c * rad)]), D = [b[0] - a[0], b[1] - a[1]], det = u[0][0] * u[1][1] - u[0][1] * u[1][0], len = [(D[0] * u[1][1] - D[1] * u[1][0]) / det, (u[0][0] * D[1] - u[0][1] * D[0]) / det];
  for (let n = Math.max(1, Math.round((len[0] + len[1]) / 360)); n <= 40; n = Math.ceil(n * 1.25)) { if (Math.min((len[0] + len[1]) / n) < 40) break; if (n > 3 && far(a, b) > 120) { boards(a, m, day, H, pts); return void boards(m, b, day, H, pts); } for (const s of len[0] > len[1] ? [0, 1] : [1, 0]) { const l = []; let p = a, ok = true; for (let i = 0; i < n && ok; i++) for (const t of [s, 1 - s]) { const q = [p[0] + u[t][0] * len[t] / n, p[1] + u[t][1] * len[t] / n], end = i === n - 1 && t !== s; if (!clear(p, end ? b : q)) { ok = false; break; } l.push(end ? b : q); p = q; } if (ok) return void pts.push(...l); } }
  pts.push(b); // no room to show the tacks: she works along it at the same pace
}

// ---- a voyage: where the fleet is, and the course it is on
export const voyage = (x, y, day = 60) => ({ x, y, day, head: 90, plan: null, leg: 1, stops: [], run: 0 });
/** Sets a course. via: points the captain has dragged the line to. */
export function steerFor(v, to, H, via = []) {
  const pts = [[v.x, v.y]], all = [...via, to]; let days = 0, tacks = 0, from = [v.x, v.y]; for (const s of all) { const p = plot(from, s, v.day + days, H); if (!p) return false; pts.push(...p.pts.slice(pts.length === 1 && far(p.pts[0], pts[0]) > 1 ? 0 : 1)); days += p.days; tacks += p.tacks; from = p.pts[p.pts.length - 1]; }
  v.plan = { pts, days, tacks, to, via, set: v.day, wind: windFrom(v.x, v.y, v.day) }; v.leg = 1; return true;
}
/** Days left on the course. */
export function left(v, H) { if (!v.plan) return 0; let t = 0, p = [v.x, v.y]; for (let i = v.leg; i < v.plan.pts.length; i++) { t += cost(p, v.plan.pts[i], v.day, H); p = v.plan.pts[i]; } return t; }
/** Sails on for part of a day. Returns 'there' on arrival. hand: a heading steered by the captain, instead of the course. */
export function sailOn(v, days, H, hand = null) {
  let t = days; v.day += days;
  if (hand !== null) { const w = windFrom(v.x, v.y, v.day), o = wrap(hand - w), c = Math.abs(o) < H.beat ? w + (o < 0 ? -1 : 1) * H.beat : hand, d = t * H.v(Math.abs(wrap(c - w))), x = v.x + Math.sin(c * rad) * d, y = v.y - Math.cos(c * rad) * d; v.head = (c + 360) % 360; v.plan = null; if (dry(x, y)) { v.day -= days; return 'land'; } v.run += d; v.x = x; v.y = y; return null; }
  if (!v.plan) return null; const w = windFrom(v.x, v.y, v.day), next = v.plan.pts[v.leg];
  if (next && Math.abs(wrap(w - v.plan.wind)) > 9) { const via = v.plan.via.filter((p) => v.plan.pts.findIndex((q) => far(p, q) < CELL * 2) >= v.leg); steerFor(v, v.plan.to, H, via); } // the wind has shifted: the crew work out a new course
  while (t > 1e-9 && v.leg < v.plan.pts.length) { const q = v.plan.pts[v.leg], d = far([v.x, v.y], q); if (d < 1e-6) { v.leg++; continue; } const c = bearing([v.x, v.y], q), go = H.made(Math.abs(wrap(c - w))) * t, k = Math.min(1, go / d); v.head = c; v.x += (q[0] - v.x) * k; v.y += (q[1] - v.y) * k; v.run += d * k; t -= t * (go > d ? d / go : 1); if (k === 1) v.leg++; }
  if (v.leg >= v.plan.pts.length) { v.plan = null; return 'there'; } return null;
}
