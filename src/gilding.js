// What makes a ship of the line look the part: rows of cabin lights and galleries across her stern, more round her quarters, black wales, gilt wreaths round her upper ports, and a carved head under the bowsprit.
// Ours, after the look of English ships of about 1700 to 1720. The Royal Sovereign's sizes and her rows of ports were read from her Admiralty plan (ZAZ0047, Greenwich); nothing is copied from it.
// All of it is one mesh, so it costs next to nothing to draw. The numbers are metres; y = 0 is the waterline, the bow points to -z.
import * as THREE from 'three';
import { painter } from './painter.js';
const GILT = 0xd9a441, PALE = 0xf0cf7a, BLACK = 0x2b1c17, GLASS = 0xe9c86a, RED = 0x8e2f25;
/** The outline of her stern, from the counter up one side, over the arched top and down the other. */
export function sternEdge(G) {
  const y0 = G.foot(0), y1 = G.rail(0), side = [0.02, 0.1, 0.25, 0.45, 0.7, 1].map((k) => { const y = y0 + (y1 - y0) * k; return [G.halfWidth(0, y), y]; }), w = side.at(-1)[0], top = [[0.97, 0.07], [0.84, 0.19], [0.5, 0.29], [0, 0.33]].map(([x, k]) => [w * x, y1 + (y1 - y0) * k]), half = [...side, ...top];
  return [...half.map(([x, y]) => [-x, y]), ...half.slice(0, -1).reverse()].map(([x, y]) => [x, y, sternZ(G, y)]);
}
/** How far aft her stern has leaned out at a height. */
export const sternZ = (G, y) => G.END + Math.max(0, y - G.foot(0)) * 0.24;
/** rows: where her ports are, as [side, z, y]; D.grand: { tiers, wreaths, wales, fronts, drop, back }: fronts are the cabin fronts, as [t above, t below]; drop lowers the rows of lights; back is the wood behind the quarter galleries. */
export function gilding(G, wreaths) {
  const { D, H, END, zAt, tOf, rail, foot, halfWidth } = G, p = painter(), Q = D.grand, u = H / 4, y0 = foot(0), y1 = rail(0);
  /** A band that follows her side from t = a to t = b, between two heights that may change along her. */
  const band = (a, b, low, high, out, hex) => { const pos = [], n = 40; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const c = [a + (b - a) * i / n, a + (b - a) * (i + 1) / n].map((t) => [low(t), high(t)].map((y) => [s * (halfWidth(t, y) + out), y, zAt(t)])); pos.push(...c[0][0], ...c[1][0], ...c[1][1], ...c[0][0], ...c[1][1], ...c[0][1]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); p.add(g, hex); };
  for (const y of Q.wales) band(0.035, 0.985, (t) => y - 0.15 + 0.5 * Math.pow(Math.abs(t - 0.5) * 2, 3), (t) => y + 0.17 + 0.5 * Math.pow(Math.abs(t - 0.5) * 2, 3), 0.07, BLACK); // they rise a little towards both ends
  band(0, 0.985, (t) => rail(t) - 0.13, (t) => rail(t) + 0.05, 0.06, GILT); band(0, 0.985, (t) => rail(t) - 0.98, (t) => rail(t) - 0.88, 0.05, GILT);
  for (const [s, z, y] of wreaths) { const b = halfWidth(tOf(z), y); p.add(new THREE.TorusGeometry(0.56, 0.1, 5, 12).rotateY(Math.PI / 2), GILT, s * (b + 0.08), y, z); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; p.ball(0.13, s * (b + 0.12), y + Math.sin(a) * 0.56, z + Math.cos(a) * 0.56, PALE); } }
  { const pos = [], E = sternEdge(G); for (const l of [E.slice(0, 6), E.slice(-6)]) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], c = [b[0], b[1], END - 0.02], d = [a[0], a[1], END - 0.02]; pos.push(...a, ...b, ...c, ...a, ...c, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); p.add(g, 0x6b3a22); } // the sides of the stern, where it leans out past the end of the hull
  // the stern: one row of lights above another, an open gallery under each but the lowest, and the arch over them all
  const step = (y1 - y0 - 0.5) / Q.tiers, at = (i) => y0 + 0.75 - (Q.drop ?? 0) + step * (i + 0.5), tilt = Math.atan(0.24);
  for (let i = 0; i < Q.tiers; i++) {
    const y = at(i), w = halfWidth(0, y) - 0.45, n = Math.max(6, Math.round(w * 2 / 1.15)), h = Math.min(1.25, step * 0.56);
    for (let k = 0; k < n; k++) { const x = -w + (k + 0.5) * 2 * w / n; p.add(new THREE.BoxGeometry(2 * w / n - 0.3, h, 0.1).rotateX(tilt), GLASS, x, y, sternZ(G, y) + 0.06); p.add(new THREE.BoxGeometry(0.05, h, 0.14).rotateX(tilt), BLACK, x, y, sternZ(G, y) + 0.07); p.box(2 * w / n - 0.3, 0.05, 0.16, x, y + h * 0.1, sternZ(G, y + h * 0.1) + 0.07, BLACK); }
    for (let k = 0; k <= n; k++) p.add(new THREE.BoxGeometry(0.16, h + 0.3, 0.18).rotateX(tilt), GILT, -w + k * 2 * w / n, y, sternZ(G, y) + 0.1);
    const low = y - h / 2 - 0.22, z = sternZ(G, low); p.box(2 * w + 0.7, 0.16, i ? 1.2 : 0.4, 0, low, z + (i ? 0.45 : 0.12), i ? BLACK : GILT); if (!i) continue;
    p.box(2 * w + 0.8, 0.1, 0.14, 0, low + 0.46, z + 1.02, GILT); p.box(2 * w + 0.8, 0.12, 0.16, 0, low + 0.02, z + 1.06, GILT); for (let k = 0; k <= n * 2; k++) p.tube(0.045, 0.045, 0.44, -w - 0.3 + k * (2 * w + 0.6) / (n * 2), low + 0.04, z + 1.02, PALE, 5);
  }
  const E = sternEdge(G), arch = E.slice(5, -5); for (let i = 1; i < arch.length; i++) { const [a, b] = [arch[i - 1], arch[i]].map(([x, y, z]) => [x, y, z + 0.08]); p.limb(a, b, 0.2, 0.2, GILT); p.ball(0.24, ...a, PALE); }
  { const y = y1 + (y1 - y0) * 0.13, z = sternZ(G, y) + 0.1, w = halfWidth(0, y1); p.add(new THREE.CylinderGeometry(0.62 * u + 0.1, 0.62 * u + 0.1, 0.16, 12).rotateX(Math.PI / 2 + tilt), RED, 0, y, z + 0.04); p.add(new THREE.TorusGeometry(0.66 * u + 0.1, 0.12, 5, 14).rotateX(tilt), GILT, 0, y, z + 0.08); p.tube(0.34 * u, 0.44 * u, 0.4 * u, 0, y + 0.72 * u, z + 0.1, PALE, 7); // the royal arms, with a crown over them and a beast on each side
    for (const s of [-1, 1]) { p.limb([s * 1.05 * u, y - 0.5 * u, z + 0.1], [s * 1.5 * u, y + 0.45 * u, z + 0.16], 0.26 * u, 0.2 * u, GILT); p.ball(0.27 * u, s * 1.5 * u, y + 0.68 * u, z + 0.2, PALE); p.limb([s * 2.1 * u, y - 0.42 * u, z + 0.06], [s * w * 0.8, y - 0.3 * u, z + 0.05], 0.16 * u, 0.06, GILT); } }
  // the galleries round her quarters
  const len = 4.3 * u;
  for (const s of [-1, 1]) {
    const spot = (y, z) => halfWidth(tOf(z), y), z0 = END - 0.05, zm = z0 - len / 2;
    for (let i = 0; i < Q.tiers; i++) {
      const y = at(i), a = spot(y, z0), b = spot(y, z0 - len), x = (a + b) / 2 + 0.32, ry = -s * Math.atan2(b - a, len), h = step - 0.42, face = (k) => [s * (x + 0.46) + Math.sin(ry) * k * len, zm + Math.cos(ry) * k * len]; p.box(0.9, h, len, s * x, y, zm, Q.back ?? BLACK, ry); p.box(1.14, 0.16, len + 0.25, s * x, y - h / 2 - 0.1, zm, GILT, ry);
      for (const k of [-0.32, 0, 0.32]) { const [wx, wz] = face(k); p.box(0.08, h * 0.66, len * 0.24, wx, y + 0.05, wz, GLASS, ry); p.box(0.12, h * 0.66, 0.05, wx, y + 0.05, wz, BLACK, ry); } for (const k of [-0.48, -0.16, 0.16, 0.48]) { const [wx, wz] = face(k); p.box(0.16, h, 0.14, wx, y, wz, GILT, ry); }
      p.box(0.5, h * 0.66, 0.1, s * a + s * 0.36, y + 0.05, z0 + 0.03, GLASS); p.box(0.06, h * 0.66, 0.14, s * a + s * 0.36, y + 0.05, z0 + 0.04, BLACK); for (const k of [0.02, 0.72]) p.box(0.16, h, 0.14, s * (a + k), y, z0 + 0.03, GILT); /* and a light in the end that looks aft */
      if (i === Q.tiers - 1) { p.box(1.14, 0.16, len + 0.25, s * x, y + h / 2 + 0.06, zm, GILT, ry); p.add(new THREE.SphereGeometry(0.5, 9, 6).scale(1.05, 1.1, len * 0.92).rotateY(ry), GILT, s * x, y + h / 2 + 0.12, zm); }
      if (!i) p.add(new THREE.SphereGeometry(0.5, 9, 6).scale(1.05, 1.9, len * 0.8).rotateY(ry), GILT, s * (x - 0.12), y - h / 2 - 0.15, zm);
    }
  }
  // the head: the knee of it, three curved rails a side, and a crowned lion
  const tip = [0, 6.3 * u, -END - 4.4 * u], shape = new THREE.Shape([[-0.5, 0.1], [0.5, 1.5], [1.5, 3.2], [2.9, 4.7], [4.3, 5.7], [4.5, 6.4], [3.6, 6.3], [2.2, 6.1], [1, 6.3], [-0.4, 7]].map(([a, b]) => new THREE.Vector2(a * u, b * u))); p.add(new THREE.ExtrudeGeometry(shape, { depth: 0.5 * u, bevelEnabled: false }).translate(0, 0, -0.25 * u).rotateY(Math.PI / 2), BLACK, 0, 0, -END);
  for (const s of [-1, 1]) for (const [i, h] of [[0, 8.3], [1, 7.1], [2, 6]]) { const t = 0.955, y = Math.min(h * u, rail(t) - 0.1), a = [s * (halfWidth(t, y) + 0.05), y, zAt(t)], b = [s * 0.32 * u, tip[1] - i * 0.42 * u, tip[2] + (0.5 + i * 0.5) * u], q = (k) => [a[0] + (b[0] - a[0]) * (1 - Math.pow(1 - k, 1.7)), a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * (1.05 - i * 0.25) * u, a[2] + (b[2] - a[2]) * k]; for (let k = 0; k < 6; k++) p.limb(q(k / 6), q((k + 1) / 6), 0.13 * u, 0.13 * u, i === 1 ? BLACK : GILT); if (i < 2) for (const k of [0.25, 0.5, 0.75]) { const m = q(k); p.limb(m, [m[0], m[1] - 1.15 * u, m[2]], 0.06, 0.06, GILT); } }
  p.limb([0, tip[1] - 0.6 * u, tip[2] + 0.5 * u], [0, tip[1] + 1.2 * u, tip[2] - 0.45 * u], 0.42 * u, 0.36 * u, GILT); p.ball(0.62 * u, 0, tip[1] + 1.35 * u, tip[2] - 0.4 * u, 0xb9822c); p.ball(0.4 * u, 0, tip[1] + 1.45 * u, tip[2] - 0.82 * u, PALE); p.tube(0.24 * u, 0.36 * u, 0.32 * u, 0, tip[1] + 1.9 * u, tip[2] - 0.45 * u, RED, 7); for (const s of [-1, 1]) p.limb([s * 0.3 * u, tip[1] + 0.7 * u, tip[2] - 0.3 * u], [s * 0.42 * u, tip[1] + 0.2 * u, tip[2] - 1.05 * u], 0.17 * u, 0.13 * u, GILT);
  // the cabin fronts, where one deck steps up to the next: planking, a door, lights beside it, a rail along the top, and a ladder on each side
  for (const [a, b] of Q.fronts ?? []) {
    const z = zAt(b) - 0.06, lo = G.deckY(b), hi = G.deckY(a), h = hi - lo, w = halfWidth(b, lo + 0.3) - 0.12, W1 = halfWidth(a, hi) - 0.14; { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-w, lo, z, W1, hi, z, w, lo, z, -w, lo, z, -W1, hi, z, W1, hi, z], 3)); g.computeVertexNormals(); p.add(g, 0xb07a45); } { const g = zAt(a) - z + 0.1; p.box(2 * W1, 0.1, g, 0, hi + 0.02, z + g / 2 - 0.05, 0xc9a873); }
    const dh = Math.min(1.95, h - 0.3); p.box(1.0, dh, 0.1, 0, lo + dh / 2, z - 0.04, 0x5a3420); for (const s of [-1, 1]) p.box(0.12, dh + 0.1, 0.16, s * 0.56, lo + dh / 2, z - 0.05, GILT); p.box(1.3, 0.13, 0.18, 0, lo + dh + 0.08, z - 0.05, GILT); p.ball(0.06, 0.34, lo + dh * 0.5, z - 0.11, PALE);
    for (const s of [-1, 1]) { const x = s * 1.45, lh = Math.min(0.85, h * 0.42), y = lo + dh * 0.62; p.box(0.95, lh, 0.08, x, y, z - 0.03, GLASS); for (const k of [-1, 0, 1]) p.box(0.06, lh, 0.12, x + k * 0.45, y, z - 0.04, k ? GILT : BLACK); for (const k of [-1, 1]) p.box(1.0, 0.08, 0.12, x, y + k * lh / 2, z - 0.04, GILT);
      const lx = s * (Math.min(w, W1) - 0.75), n = Math.max(4, Math.round(h / 0.34)), run = h * 0.55; for (const k of [-0.42, 0.42]) p.limb([lx + k, lo, z - run - 0.1], [lx + k, hi + 0.02, z - 0.05], 0.07, 0.07, 0x5a3420); for (let i = 1; i < n; i++) p.box(0.8, 0.07, 0.26, lx, lo + h * i / n, z - 0.1 - run * (1 - i / n), 0xc9a873); for (const k of [-0.42, 0.42]) p.limb([lx + k, lo + 0.85, z - run - 0.1], [lx + k, hi + 0.85, z - 0.05], 0.035, 0.035, GILT); }
    const open = Math.min(w, W1) - 1.25; p.box(2 * open, 0.09, 0.12, 0, hi + 0.86, z, GILT); p.box(2 * open, 0.1, 0.16, 0, hi + 0.06, z, GILT); const n = Math.round(open * 2 / 0.32); for (let k = 0; k <= n; k++) p.tube(0.045, 0.045, 0.8, -open + k * 2 * open / n, hi + 0.05, z, k % 4 ? PALE : GILT, 5);
  }
  const m = p.mesh(); m.castShadow = true; return m;
}
