// The Drowned Parrot: a beach tavern beside the jetty.
import * as THREE from 'three';
import { makeFlag } from './flagpole.js';
import { ink } from './land.js';
import { CAPTAINS } from './layout.js';
import { painter } from './painter.js';
import { makeKit } from './buildings.js';
import { makeSign } from './signs.js';
import { makeDrift, makeHanging } from './inn.js';
import { pirate } from './crew.js';
const rad = Math.PI / 180;
const barrel = (p, x, y, z, side = false) => { const g = [new THREE.CylinderGeometry(0.62, 0.48, 0.6, 10).translate(0, 0.3, 0), new THREE.CylinderGeometry(0.48, 0.62, 0.6, 10).translate(0, 0.9, 0)], h = [0.18, 1.02].map((t) => new THREE.CylinderGeometry(0.565, 0.565, 0.1, 10).translate(0, t, 0)); for (const [list, c] of [[g, 0x8f5a2c], [h, 0x2a2320]]) for (const q of list) { if (side) q.translate(0, -0.6, 0).rotateX(Math.PI / 2).translate(0, 0.6, 0); p.add(q, c, x, y, z); } };
const bottle = (p, x, y, z, n) => { p.tube(0.1, 0.1, 0.3, x, y, z, [0x2f5a34, 0x7a3f16, 0x9a5a1c][n % 3], 6); p.tube(0.045, 0.04, 0.17, x, y + 0.3, z, 0xd9c08a, 5); };
const mug = (p, x, y, z) => { p.tube(0.11, 0.12, 0.23, x, y, z, 0x9a6a38, 7); p.tube(0.1, 0.1, 0.04, x, y + 0.22, z, 0xf5ead0, 7); };
const BLOOM = [0xf2577b, 0xffc93c, 0xffffff, 0xff8a3c, 0xd65ad1];
function server(n) { // full-figured, in a blouse, laced bodice and long skirt, garlanded with flowers, carrying a tray of rum
  const p = painter(), skin = [0xc98d62, 0x7a4a30, 0xe0ac84][n % 3], hair = [0x2a1a12, 0x17100c, 0x9a4a20][n % 3], skirt = [0xb0302a, 0x2c6a78, 0x6a3f86][n % 3], bodice = [0x3a2a1c, 0x5a2430, 0x2a3a2c][n % 3], linen = 0xf5ecd8;
  p.tube(0.5, 0.25, 0.92, 0, 0.06, 0, skirt, 11); p.tube(0.515, 0.5, 0.08, 0, 0.05, 0, linen, 11); p.box(0.34, 0.6, 0.05, 0, 0.6, -0.36, linen); // skirt, hem, apron
  p.tube(0.25, 0.27, 0.3, 0, 0.95, 0, bodice, 9); p.tube(0.29, 0.21, 0.26, 0, 1.22, -0.03, linen, 9); for (const q of [-1, 1]) p.ball(0.15, q * 0.115, 1.27, -0.17, linen);
  p.limb([-0.26, 1.42, 0], [-0.42, 1.14, -0.12], 0.11, 0.1, linen); p.limb([-0.42, 1.14, -0.12], [-0.27, 0.98, -0.2], 0.065, 0.055, skin); // one hand on her hip
  p.limb([0.26, 1.42, 0], [0.45, 1.3, -0.2], 0.11, 0.1, linen); p.limb([0.45, 1.3, -0.2], [0.44, 1.6, -0.34], 0.065, 0.055, skin); p.tube(0.36, 0.38, 0.05, 0.44, 1.64, -0.34, 0x6a4222, 10); [[0, 0], [0.18, 0.1], [-0.17, 0.09], [0.02, -0.19]].forEach(([x, z]) => mug(p, 0.44 + x, 1.69, -0.34 + z));
  p.tube(0.08, 0.08, 0.14, 0, 1.45, 0, skin, 7); p.ball(0.2, 0, 1.7, 0, skin); p.add(new THREE.SphereGeometry(0.225, 8, 6).scale(1, 1, 0.85), hair, 0, 1.75, 0.06); p.limb([0, 1.72, 0.18], [0.03, 1.2, 0.27], 0.16, 0.07, hair);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; p.ball(0.068, Math.sin(a) * 0.24, 1.36 - Math.cos(a) * 0.12, -0.05 - Math.cos(a) * 0.27, BLOOM[(i + n) % 5]); } // garland
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; p.ball(0.06, Math.sin(a) * 0.215, 1.87, Math.cos(a) * 0.2, BLOOM[(i * 2 + n) % 5]); } // flowers in her hair
  const m = p.mesh(); m.scale.setScalar(1.2); return m;
}
/** What makes a bar on the beach of it: driftwood posts bound with rope, a ragged fringe of palm leaves, a counter made of an old boat, a net, a parrot, somebody asleep in a hammock, and fish over a fire. sand(a, b): the height of the sand there, from the floor. */
const BOARD = { spain: '#6a231c', britain: '#1f3557', france: '#2b4f73', dutch: '#23402f', danish: '#6a231c' }; // the ground of a tavern's board
export const FIRE = [-15, 7.5]; // on the far side from the jetty, clear of the way to the steps and of the way round the bar
function beachBar(p, sand) {
  const rnd = ((k) => () => (k = (k * 16807) % 2147483647) / 2147483647)(911), POST = 0xb8986a, ROPE = 0xcbb588;
  for (const a of [-6.7, 6.7]) for (const b of [-6, -1.6]) { const u = a + (rnd() - 0.5) * 0.5, v = b + (rnd() - 0.5) * 0.3, m = 1.9 + rnd() * 0.5; p.limb([a, -0.2, b], [u, m, v], 0.17, 0.14, POST); p.limb([u, m, v], [a + (rnd() - 0.5) * 0.3, 4.3, b], 0.14, 0.11, POST); p.limb([u, m + 0.5, v], [u + Math.sign(-a) * 0.7, 3.9, v], 0.07, 0.05, POST); for (let i = 0; i < 4; i++) p.tube(0.17, 0.17, 0.07, u, m - 0.15 + i * 0.09, v, ROPE, 7); }
  for (let i = 0; i < 4; i++) { const w = (7.63 - i * 1.66), d = (3.33 - i * 0.72), y = 3.9 + i * 0.75, n = Math.round(w * 13); for (const e of [-1, 1]) { for (let k = 0; k <= n; k++) leaf((k / n * 2 - 1) * w, y, -4.2 + e * d); for (let k = 0; k <= n / 2.4; k++) leaf(e * w, y, -4.2 + (k / (n / 2.4) * 2 - 1) * d); } }
  function leaf(a, y, b) { const l = 0.35 + rnd() ** 2 * 0.75; p.add(new THREE.ConeGeometry(0.075 + rnd() * 0.05, l, 3, 1, true).rotateX(Math.PI).rotateY(rnd() * 6).rotateZ((rnd() - 0.5) * 0.7), [0xb8903f, 0xcfa954, 0xa37d36, 0xdcbc6c][Math.floor(rnd() * 4)], a, y - l * 0.3, b); }
  // the counter: a longboat, keel up, under the planks
  p.add(new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(5.95, 1.27, 0.66), 0x4f86a0, 0, 0.02, -1.7); p.add(new THREE.SphereGeometry(1, 14, 3, 0, Math.PI * 2, Math.PI / 2 - 0.2, 0.2).scale(6.02, 1.27, 0.7), 0xefe6cf, 0, 0.02, -1.7); p.add(new THREE.SphereGeometry(1, 14, 2, 0, Math.PI * 2, Math.PI / 2 - 0.55, 0.1).scale(6.0, 1.27, 0.68), 0xb0402c, 0, 0.02, -1.7);
  for (const [a, c] of [[-4.4, 0], [-1.9, 1], [1.2, 0], [4.3, 1]]) { p.add(new THREE.SphereGeometry(0.14, 7, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0x6a4526, a, 1.51, -1.35 - c * 0.1); p.tube(0.125, 0.125, 0.02, a, 1.5, -1.35 - c * 0.1, 0xf5ead0, 7); } // rum in half a coconut
  // a parrot on the end of it
  p.tube(0.03, 0.04, 0.75, 5.6, 1.37, -1.9, 0x5a3f28, 5); p.limb([5.35, 2.1, -1.9], [5.85, 2.1, -1.9], 0.03, 0.03, 0x5a3f28); p.add(new THREE.SphereGeometry(0.15, 8, 6).scale(0.85, 1.35, 0.9), 0x2f9a4a, 5.6, 2.32, -1.88); p.ball(0.115, 5.6, 2.56, -1.82, 0x37ad55); p.add(new THREE.ConeGeometry(0.045, 0.12, 5).rotateX(2.2), 0xe8b63a, 5.6, 2.54, -1.69); p.limb([5.6, 2.24, -1.96], [5.6, 1.82, -2.1], 0.06, 0.02, 0xc2342a); for (const e of [-1, 1]) p.add(new THREE.SphereGeometry(0.12, 6, 4).scale(0.35, 1.25, 0.8), 0x2f6fc0, 5.6 + e * 0.12, 2.3, -1.92);
  // a net to dry, with its corks
  { const X = -7.35, at = (i, k) => [X, 3.75 - k * 0.36 - Math.sin(i / 9 * Math.PI) * 0.12 * (k + 1), -5.9 + i * 0.46]; for (let i = 0; i <= 9; i++) for (let k = 0; k <= 5; k++) { if (i < 9 && k < 5) { p.limb(at(i, k), at(i + 1, k + 1), 0.016, 0.016, 0xb8ab88); p.limb(at(i + 1, k), at(i, k + 1), 0.016, 0.016, 0xb8ab88); } if (k === 5 || (k === 0 && i % 2)) p.ball(0.09, ...at(i, k), k ? 0xb8804a : 0xb0402c); } }
  // a hammock, and somebody in it with his hat over his face
  { const A = [8.15, 2.05, -1.05], Z = [8.15, 2.15, -5.75], H = (t) => 0.8 + (2 * t - 1) ** 2 * 0.55, n = 10; p.limb([8.15, -0.2, -5.85], [8.1, 2.8, -5.8], 0.13, 0.1, POST); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, w = 0.36 + Math.sin(t * Math.PI) * 0.14; for (const e of [-1, 0, 1]) p.add(new THREE.BoxGeometry(w * 0.72, 0.05, 0.37).rotateZ(e * 0.75), i % 2 ? 0xe9dcc0 : 0xb5503a, 8.1 + e * w * 0.62, H(t) + Math.abs(e) * 0.17, -1.75 - t * 3.3); } for (const e of [-1, 1]) { p.limb(A, [8.1 + e * 0.32, H(0) + 0.2, -1.8], 0.02, 0.02, ROPE); p.limb(Z, [8.1 + e * 0.32, H(1) + 0.2, -5.02], 0.02, 0.02, ROPE); }
    p.limb([8.1, 1.0, -2.75], [8.1, 1.02, -3.75], 0.25, 0.23, 0xe8dcc0); p.ball(0.19, 8.1, 1.27, -2.36, 0xc98d62); p.add(new THREE.CylinderGeometry(0.36, 0.38, 0.05, 10).rotateX(-0.5), 0xc9a75c, 8.1, 1.47, -2.33); p.add(new THREE.CylinderGeometry(0.17, 0.2, 0.2, 8).rotateX(-0.5), 0xc9a75c, 8.1, 1.56, -2.28); for (const e of [-1, 1]) { p.limb([8.1 + e * 0.12, 1.0, -3.7], [8.1 + e * 0.13, 1.17, -4.55], 0.13, 0.09, 0x35506a); p.ball(0.1, 8.1 + e * 0.13, 1.3, -4.62, 0xc98d62); } p.limb([7.86, 1.1, -2.9], [7.5, 0.55, -3.0], 0.075, 0.05, 0xc98d62); }
  for (const a of [-4.4, 4.4]) { p.tube(0.012, 0.012, 0.5, a, 3.25, -1.1, 0x24201d, 4); p.add(new THREE.CylinderGeometry(0.05, 0.19, 0.13, 6), 0x24201d, a, 3.22, -1.1); p.tube(0.12, 0.14, 0.3, a, 2.86, -1.1, 0xffc65a, 6); p.tube(0.16, 0.16, 0.05, a, 2.82, -1.1, 0x24201d, 6); } // lanterns
  { const [a, b] = FIRE, y = sand(a, b); for (let i = 0; i < 9; i++) { const q = i / 9 * Math.PI * 2; p.add(new THREE.IcosahedronGeometry(0.2 + (i % 3) * 0.04, 0), [0x8a8478, 0x9d968a, 0x777067][i % 3], a + Math.sin(q) * 0.72, y + 0.06, b + Math.cos(q) * 0.72); } for (let i = 0; i < 4; i++) { const q = i * 0.8; p.limb([a + Math.sin(q) * 0.55, y + 0.05, b + Math.cos(q) * 0.55], [a - Math.sin(q) * 0.35, y + 0.32, b - Math.cos(q) * 0.35], 0.07, 0.06, 0x4a3220); } p.add(new THREE.ConeGeometry(0.34, 1, 6), 0xff8a2a, a, y + 0.62, b); p.add(new THREE.ConeGeometry(0.16, 0.5, 6), 0xffe27a, a + 0.05, y + 0.5, b + 0.08);
    for (const q of [0.6, 1.5, 2.6, 4.4]) { const s = Math.sin(q), c = Math.cos(q); p.limb([a + s * 0.95, y - 0.1, b + c * 0.95], [a + s * 0.45, y + 1, b + c * 0.45], 0.022, 0.018, 0x8a6a40); p.add(new THREE.SphereGeometry(0.13, 7, 5).scale(0.45, 1.5, 0.75).rotateY(q), 0xb9b09a, a + s * 0.5, y + 0.92, b + c * 0.5); p.add(new THREE.ConeGeometry(0.07, 0.12, 4).scale(0.4, 1, 1.3), 0x9a8f78, a + s * 0.58, y + 0.7, b + c * 0.58); } p.limb([a - 1.5, sand(a - 1.5, b + 1.2) + 0.16, b + 1.7], [a + 0.8, sand(a + 0.8, b + 1.7) + 0.16, b + 1.95], 0.19, 0.17, POST); } // fish on sticks, and a log to sit on
}
function blackFlag(kind) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 128; const x = c.getContext('2d'), W = '#f3ead6'; x.fillStyle = '#16120f'; x.fillRect(0, 0, 192, 128); x.fillStyle = x.strokeStyle = W; x.lineCap = 'round';
  const line = (a, b, e, f, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); }, dot = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  if (kind === 'swords') { line(52, 116, 138, 62, 8); line(140, 116, 54, 62, 8); line(62, 98, 74, 116, 6); line(130, 98, 118, 116, 6); } // Calico Jack Rackham's skull and crossed swords
  if (kind === 'bones') { line(56, 110, 136, 72, 10); line(136, 110, 56, 72, 10); for (const [a, b] of [[52, 105], [54, 115], [140, 105], [138, 115], [52, 77], [55, 67], [140, 77], [137, 67]]) dot(a, b, 7); }
  if (kind === 'glass') { x.beginPath(); x.moveTo(132, 40); x.lineTo(168, 40); x.lineTo(136, 92); x.lineTo(168, 92); x.closePath(); x.fill(); line(130, 38, 170, 38, 6); line(130, 94, 170, 94, 6); x.save(); x.translate(-32, 14); }
  dot(96, 42, 25); x.fillRect(83, 56, 26, 20); x.fillStyle = '#16120f'; dot(86, 43, 7); dot(106, 43, 7); x.fillRect(93, 53, 6, 7); for (const q of [88, 95, 102]) x.fillRect(q, 66, 2.5, 10); if (kind === 'glass') x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const arm = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), ink(0xffffff, { map: t, side: THREE.DoubleSide })); m.position.x = 2.15; arm.add(m); return arm;
}
/** The flattest, lowest patch of dry sand near the jetty. */
/** port.layout.bar: the nearest and furthest it may stand along the beach, and where it would like to be. */
export function barSpot(port, shore, ground) {
  const L = port.layout, S = L?.side ?? 1, [near, far, want] = L?.bar ?? [28, 75, 0], sheds = [port.yard?.box, port.store?.box].filter(Boolean), free = (x, z) => sheds.every(([u, v, w, d]) => Math.abs(x - u) > w / 2 + 11 || Math.abs(z - v) > d / 2 + (z < v ? 14 : 9)) && (port.blocks ?? []).every(([u, v, w, d]) => Math.abs(x - u) > w / 2 + 12 || Math.abs(z - v) > d / 2 + 13);
  let best = null; for (let q = near; q <= far; q += 3) { const z = port.z + q * S; for (let x = port.x - 110; x < port.x; x += 2) {
    if (want && !free(x, z)) continue;
    let lo = 99, hi = -99, dry = 99; for (const a of [-9, 0, 9]) for (const b of [-7, 0, 11]) { const h = ground(x + a, z + b); lo = Math.min(lo, h); hi = Math.max(hi, h); dry = Math.min(dry, shore(x + a, z + b)); }
    const score = hi + (hi - lo) + (want ? Math.abs(q - want) * 0.12 : q * 0.02); if (dry > 4 && (!best || score < best.score)) best = { x, z, score };
  } }
  return best ?? { x: port.x - 60, z: port.z + 40 * S };
}
/** ground(x, z) gives the height of the sand. The open side faces +z. */
export function makeBar(x0, z0, turn, ground, def) {
  const g = new THREE.Group(), p = painter(), W = 17, D = 13; let y0 = 0; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) y0 = Math.max(y0, ground(x0 + a * W / 2, z0 + b * D / 2)); { const c = Math.cos(turn), n = Math.sin(turn), [a0, a1, , b1] = CAPTAINS.floor; for (const a of [a0, a1]) y0 = Math.max(y0, ground(x0 + a * c + b1 * n, z0 - a * n + b1 * c)); } g.position.set(x0, y0 + 0.35, z0); g.rotation.y = turn;
  for (let i = 0; i < 13; i++) p.box(W, 0.3, 0.92, 0, -0.15, -6 + i, i % 2 ? 0xb98a54 : 0xa87a46); for (const a of [-8, 0, 8]) for (const b of [-6, 6]) p.tube(0.25, 0.25, 6, a, -6.2, b, 0x5a3f28, 6); { const c = Math.cos(turn), n = Math.sin(turn); for (let i = 0; i < 16; i++) { const zz = 6.8 + i * 0.6, y = -0.45 - i * 0.35; p.box(3.4, 0.25, 0.7, 0, y, zz, 0x8f6638); if (y + g.position.y < ground(x0 + n * zz, z0 + c * zz)) break; } } // steps down to the sand
  const kit = def.stone ? makeKit(def) : null; if (kit) { kit.tavern(kit.tints[1]); g.add(kit.p.mesh(), ...kit.meshes()); } // a house of stone in a town of any size; in a small place, or among pirates, a bar on the beach
  if (!kit) beachBar(p, (a, b) => ground(x0 + a * Math.cos(turn) + b * Math.sin(turn), z0 - a * Math.sin(turn) + b * Math.cos(turn)) - g.position.y);
  if (!kit) for (let i = 0; i < 4; i++) p.add(new THREE.ConeGeometry(7.6 - i * 1.65, 1.7, 4, 1, true).rotateY(Math.PI / 4).scale(1.42, 1, 0.62), def.thatch[i % 2 ? 0 : 1], 0, 4.7 + i * 0.75, -4.2);
  p.box(kit ? 12.4 : 13, 3.2, 0.2, 0, 1.6, kit ? -6.05 : -6.2, kit ? 0x3a2c22 : 0x8a5f38); for (const h of [1.6, 2.5]) { p.box(11, 0.1, 0.5, 0, h, -5.9, 0x5a3820); for (let i = 0; i < 24; i++) bottle(p, -5.2 + i * 0.45, h + 0.05, -5.9, i + (h > 2 ? 1 : 0)); }
  if (kit) p.box(11.5, 1.25, 0.9, 0, 0.62, -1.7, 0x6f4526); p.box(12, 0.14, 1.3, 0, 1.3, -1.7, 0xc08a4c); for (let i = 0; i < 11; i++) (i % 3 ? bottle : mug)(p, -5 + i, 1.37, -1.5 + (i % 2) * 0.3, i);
  [[-7.6, 5.4], [-6.3, 5.6], [-7.7, 4.1]].forEach(([a, b]) => barrel(p, a, 0, b)); barrel(p, -7, 1.2, 4.9); { const c = Math.cos(turn), n = Math.sin(turn), at = (a, b) => ground(x0 + a * c + b * n, z0 - a * n + b * c) - g.position.y, foot = [9.6, 11.45, 13.3].flatMap((a) => [0.9, 1.5, 2.1].map((b) => at(a, b))), low = Math.min(...foot), top = Math.max(...foot); if (top - low > 0.12) p.box(4.1, top - low + 0.3, 1.4, 11.45, (top + low - 0.3) / 2, 1.5, 0x6f4526); /* a sleeper to level them on a slope */ for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) barrel(p, 10.2 + i * 1.25 + r * 0.62, top + 0.02 + r * 1.05, 1.5, true); } // stacks of rum, standing on the ground beside the house
  const seats = []; for (const [a, b] of [[-3.7, 2], [3.6, 1.7], [6.6, 4.6]]) { barrel(p, a, 0, b); p.tube(1, 1, 0.12, a, 1.2, b, 0xb07c42, 12); for (let i = 0; i < 4; i++) (i < 2 ? mug : bottle)(p, a + Math.sin(i * 1.7 + b) * 0.6, 1.32, b + Math.cos(i * 1.7 + b) * 0.6, i); for (const q of [0.6, 2.7, 4.8]) seats.push([a + Math.sin(q + a) * 1.75, b + Math.cos(q + a) * 1.75, q + a]); }
  seats.forEach(([a, b]) => p.tube(0.32, 0.3, 0.58, a, 0, b, 0x7a5230, 8));
  for (const a of [-8.2, 8.2]) { p.tube(0.09, 0.09, 2.6, a, 0, 6.2, 0x5a3f28, 6); p.add(new THREE.ConeGeometry(0.28, 0.75, 6), 0xff9a2c, a, 2.95, 6.2); p.add(new THREE.ConeGeometry(0.15, 0.45, 6), 0xffe27a, a, 2.85, 6.25); } // torches
  for (let i = 0; i < 22; i++) p.ball(0.17, -6.6 + i * 0.63, 4.02 - Math.sin(i / 21 * Math.PI * 3) ** 2 * 0.45, -0.1, BLOOM[i % 5]); // garlands along the eaves
  const poles = [[-8.2, -1, 8.6, 'swords'], [8.2, -1, 8.6, 'bones'], [0, -4.2, 11, 'glass']], arms = poles.map(([a, b, h, k]) => { p.tube(0.13, 0.09, h, a, 0, b, 0x4a3020, 6); const own = def.kind === 'camp' && !def.tame, f = own ? { group: blackFlag(k), fly() {} } : makeFlag(def.ensign ?? 'island', 4.2, 2.5, 5); f.group.position.set(a, own ? h - 1.5 : h - 0.2, b); g.add(f.group); return f; });
  { const [a0, a1, b0, b1] = CAPTAINS.floor, [a, b] = CAPTAINS.at; for (let i = 0; i < 6; i++) p.box(a1 - a0, 0.3, 0.92, (a0 + a1) / 2, -0.16, b0 + 0.5 + i * 0.93, i % 2 ? 0xa87a46 : 0x9a6e3e); for (const u of [a0 + 0.3, a1 - 0.3]) for (const v of [9, b1 - 0.3]) p.tube(0.22, 0.22, 6, u, -6.2, v, 0x5a3f28, 6); // the captains' terrace
    for (const [u, v, w, d] of [[(a0 + a1) / 2, b1 - 0.1, a1 - a0, 0.09], [a0 + 0.1, (b0 + b1) / 2 + 0.3, 0.09, b1 - b0 - 0.6], [a1 - 0.1, 10.4, 0.09, 3]]) p.box(w, 0.1, d, u, 0.95, v, 0x7a5230); for (const [u, v] of [[a0 + 0.1, 7], [a0 + 0.1, 9.4], [a0 + 0.1, b1 - 0.1], [-5.3, b1 - 0.1], [a1 - 0.1, b1 - 0.1], [a1 - 0.1, 9]]) p.tube(0.08, 0.08, 1, u, 0, v, 0x5a3f28, 6);
    barrel(p, a, 0, b); p.tube(1.15, 1.15, 0.13, a, 1.19, b, 0x8a5226, 14); for (let i = 0; i < 6; i++) (i % 2 ? mug : bottle)(p, a + Math.sin(i * 1.05 + 0.4) * 0.7, 1.32, b + Math.cos(i * 1.05 + 0.4) * 0.7, i); for (const [u, v] of CAPTAINS.seats) p.tube(0.34, 0.32, 0.58, u, 0, v, 0x5a3820, 8); }
  const sign = kit ? makeSign(def.tavern.toUpperCase(), 'RUM, ALE & BEDS', null, 0.1, BOARD[def.born]) : makeDrift(def.tavern); if (kit) { sign.scale.setScalar(0.92); sign.position.set(0, 4.3, 0.62); const h = makeHanging(def.tavern); h.position.set(7.3, 4.9, 0.6); h.rotation.y = -Math.PI / 2; g.add(h); } else { sign.position.set(0, 5.1, -0.75); sign.rotation.x = -0.3; } g.add(sign, p.mesh());
  const late = []; seats.forEach(([a, b, q], i) => { if (i === 3) return; const m = pirate(i, i % 3 ? 'sit' : 'cheers'); m.position.set(a, 0, b); m.rotation.y = q; m.scale.setScalar(1.2); if (i % 6 === 5) { m.visible = false; late.push([m, i]); } g.add(m); });
  const routes = [[[-5.4, -0.4], [-5.6, 3.4], [-1.7, 3.0]], [[5.4, -0.3], [1.4, 0.2], [1.7, 3.0]], [[0, -0.4], [-1.3, 0.8], [-1.8, 5.4]], ], girls = routes.map((r, i) => { const m = server(i); m.userData.passes = true; g.add(m); return m; }), keeper = server(4); keeper.position.set(2.5, 0, -3.2); keeper.rotation.y = Math.PI; g.add(keeper);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.material.map; } });
  seats.forEach((q, i) => { q[3] = i % 6 !== 5 && i !== 3; }); return { group: g, seats, girls, fire: kit ? null : FIRE, fly: (id, quick) => { for (const a of arms) a.fly(id, quick); }, /** After dark every seat is taken but yours. */ fill(on) { for (const [m, i] of late) if (m.visible !== on) { m.visible = on; seats[i][3] = on; } }, update(time, windFrom) {
    arms.forEach((a, i) => { const y = (270 - windFrom) * rad - turn + Math.sin(time * 1.6 + i * 2) * 0.16; if (a.update) a.update(time + i, y); else a.group.rotation.y = y; });
    girls.forEach((m, i) => { // from the bar to the tables and back, stopping to serve
      const r = routes[i], stops = [0, 1, 2, 1], u = (time * 0.16 + i * 0.4) % 4, k = Math.floor(u), f = Math.min(1, (u - k) * 1.8), a = r[stops[k]], b = r[stops[(k + 1) % 4]], e = f * f * (3 - 2 * f);
      m.position.set(a[0] + (b[0] - a[0]) * e, f < 1 ? Math.abs(Math.sin(f * 14)) * 0.05 : 0, a[1] + (b[1] - a[1]) * e); const want = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), d = Math.atan2(Math.sin(want - m.rotation.y), Math.cos(want - m.rotation.y)); m.rotation.y += d * 0.12;
    });
  } };
}
