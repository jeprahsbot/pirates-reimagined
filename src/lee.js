// Flat water behind the land: how much of the open sea's waves reach each place on the board, for the wind there is. No drawing in here.
import { TWEAKS } from './tweaks.js';
let N = 160, G = 80; const FAN = [-28, -14, 0, 14, 28], rad = Math.PI / 180; // squares a side for the land, and for the water behind it; and how the waves fan out as they come
export const LEE = { size: G, data: new Uint8Array(G * G).fill(255), fresh: false }; // 255: open sea
let land = new Uint8Array(N * N), want = new Float32Array(G * G).fill(1), now = new Float32Array(G * G).fill(1), from = null, row = G, board = 3200, t = 0, still = true;
const at = (x, z) => { const i = Math.floor((x / board + 0.5) * N), j = Math.floor((z / board + 0.5) * N); return i >= 0 && j >= 0 && i < N && j < N && land[j * N + i]; };
function reach(i, j) { // 1 in open water, down to TWEAKS.seas.flat close under the land
  const { lee, flat } = TWEAKS.seas, x = ((i + 0.5) / G - 0.5) * board, z = ((j + 0.5) / G - 0.5) * board, step = board / N; let shut = 0;
  for (const off of FAN) { const a = (from + off) * rad, u = Math.sin(a) * step, v = -Math.cos(a) * step; for (let k = 1; k * step < lee; k++) if (at(x + u * k, z + v * k)) { shut += 1 - (k * step / lee) ** 2; break; } }
  return 1 - (1 - flat) * Math.min(1, shut / FAN.length * 1.35);
}
const store = () => { for (let i = 0; i < now.length; i++) LEE.data[i] = Math.round(now[i] * 255); LEE.fresh = true; };
/** A new board: finds the land on it, and what lies behind it in this wind. */
export function newLee(shore, wind, size) { board = size; const n = Math.max(160, Math.round(size / 80) * 2); /* a big board gets more squares */ if (n !== N) { N = n; G = N / 2; land = new Uint8Array(N * N); want = new Float32Array(G * G).fill(1); now = new Float32Array(G * G).fill(1); Object.assign(LEE, { size: G, data: new Uint8Array(G * G).fill(255) }); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) land[j * N + i] = shore(((i + 0.5) / N - 0.5) * board, ((j + 0.5) / N - 0.5) * board) > 0 ? 1 : 0; from = wind; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) want[j * G + i] = now[j * G + i] = reach(i, j); row = G; still = true; store(); }
/** One step: as the wind goes round, the flat water moves with it, a little late. */
export function stepLee(wind, dt) {
  if (from === null) return; if (row >= G && Math.abs(((wind - from) % 360 + 540) % 360 - 180) > 8) { from = wind; row = 0; still = false; } for (let n = 0; n < 4 && row < G; n++, row++) for (let i = 0; i < G; i++) want[row * G + i] = reach(i, row);
  if (still || (t += dt) < 0.2) return; const k = Math.min(1, t / 6); t = 0; let far = 0; for (let i = 0; i < now.length; i++) { const d = want[i] - now[i]; now[i] += d * k; far = Math.max(far, Math.abs(d)); } still = far < 0.01 && row >= G; store();
}
/** How much of the open sea there is here: 1 is all of it. The same sum as the picture makes. */
export function openAt(x, z) {
  const u = Math.max(0, Math.min(G - 1, (x / board + 0.5) * G - 0.5)), v = Math.max(0, Math.min(G - 1, (z / board + 0.5) * G - 0.5)), i = Math.min(G - 2, Math.floor(u)), j = Math.min(G - 2, Math.floor(v)), f = u - i, g = v - j, D = LEE.data, k = j * G + i;
  return ((D[k] * (1 - f) + D[k + 1] * f) * (1 - g) + (D[k + G] * (1 - f) + D[k + G + 1] * f) * g) / 255;
}
/** The nearest flat water deep enough to lie in: { x, z, d }, or null. deep(x, z): is there water enough for her? */
export function nearFlat(s, most, deep, want = 0.55) { let best = null; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { if (LEE.data[j * G + i] > want * 255) continue; const x = ((i + 0.5) / G - 0.5) * board, z = ((j + 0.5) / G - 0.5) * board, d = Math.hypot(x - s.x, z - s.z); if (d < most && (!best || d < best.d) && deep(x, z)) best = { x, z, d }; } return best; }
