// The Drowned Parrot: a beach tavern beside the jetty.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeFlag } from './flagpole.js';
import { ink } from './land.js';
import { pirate } from './crew.js';
const painted = ink(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), rad = Math.PI / 180;
/** The terrace where the famous captains drink, all at one table: its floor [a0, a1, b0, b1], the table, and the seats round the far side of it [a, b, facing]. The near side is left open for whoever comes to talk. */
export const CAPTAINS = { floor: [-8.6, -2, 6.4, 12], at: [-5.2, 9.1], seats: [1, 2, 0, 3].map((i) => { const q = -0.55 + (i - 1.5) * 1.12; return [-5.2 + Math.sin(q) * 1.85, 9.1 + Math.cos(q) * 1.85, q]; }), stand: [-4.1, 7.2] };
export function painter() { // gathers painted shapes into one mesh
  const parts = [], add = (g, hex, x = 0, y = 0, z = 0) => { g.translate(x, y, z); const f = g.index ? g.toNonIndexed() : g, c = new THREE.Color(hex), k = f.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set([c.r, c.g, c.b], i * 3); f.setAttribute('color', new THREE.BufferAttribute(a, 3)); f.deleteAttribute('uv'); parts.push(f); };
  const box = (w, h, d, x, y, z, hex, ry = 0) => add(new THREE.BoxGeometry(w, h, d).rotateY(ry), hex, x, y, z), tube = (r0, r1, h, x, y, z, hex, n = 8) => add(new THREE.CylinderGeometry(r1, r0, h, n), hex, x, y + h / 2, z), ball = (r, x, y, z, hex) => add(new THREE.SphereGeometry(r, 7, 5), hex, x, y, z);
  const limb = (a, b, r0, r1, hex) => { const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); add(g, hex, p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2); };
  return { add, box, tube, ball, limb, mesh() { const g = mergeGeometries(parts); g.computeVertexNormals(); return new THREE.Mesh(g, painted); } };
}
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
function blackFlag(kind) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 128; const x = c.getContext('2d'), W = '#f3ead6'; x.fillStyle = '#16120f'; x.fillRect(0, 0, 192, 128); x.fillStyle = x.strokeStyle = W; x.lineCap = 'round';
  const line = (a, b, e, f, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); }, dot = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  if (kind === 'swords') { line(52, 116, 138, 62, 8); line(140, 116, 54, 62, 8); line(62, 98, 74, 116, 6); line(130, 98, 118, 116, 6); } // Calico Jack Rackham's skull and crossed swords
  if (kind === 'bones') { line(56, 110, 136, 72, 10); line(136, 110, 56, 72, 10); for (const [a, b] of [[52, 105], [54, 115], [140, 105], [138, 115], [52, 77], [55, 67], [140, 77], [137, 67]]) dot(a, b, 7); }
  if (kind === 'glass') { x.beginPath(); x.moveTo(132, 40); x.lineTo(168, 40); x.lineTo(136, 92); x.lineTo(168, 92); x.closePath(); x.fill(); line(130, 38, 170, 38, 6); line(130, 94, 170, 94, 6); x.save(); x.translate(-32, 14); }
  dot(96, 42, 25); x.fillRect(83, 56, 26, 20); x.fillStyle = '#16120f'; dot(86, 43, 7); dot(106, 43, 7); x.fillRect(93, 53, 6, 7); for (const q of [88, 95, 102]) x.fillRect(q, 66, 2.5, 10); if (kind === 'glass') x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const arm = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), ink(0xffffff, { map: t, side: THREE.DoubleSide })); m.position.x = 2.15; arm.add(m); return arm;
}
function signboard(name) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#5a3820'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#e2b24a'; x.lineWidth = 8; x.strokeRect(8, 8, 496, 112); x.fillStyle = '#f5e2b0'; x.textAlign = 'center'; x.font = '600 44px Georgia, serif'; x.fillText(name, 256, 62, 450); x.font = '600 34px Georgia, serif'; x.fillText('RUM', 256, 104);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.6, 0.15), ink(0xffffff, { map: t }));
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
  for (const a of [-6.6, 6.6]) for (const b of [-6, -2.2]) p.tube(0.17, 0.14, 4.4, a, 0, b, 0x7a5230, 6); // hut under thatch
  for (let i = 0; i < 4; i++) p.add(new THREE.ConeGeometry(7.6 - i * 1.65, 1.7, 4, 1, true).rotateY(Math.PI / 4).scale(1.42, 1, 0.62), def.thatch[i % 2 ? 0 : 1], 0, 4.7 + i * 0.75, -4.2);
  p.box(13, 3.2, 0.2, 0, 1.6, -6.2, 0x8a5f38); for (const h of [1.6, 2.5]) { p.box(11, 0.1, 0.5, 0, h, -5.9, 0x5a3820); for (let i = 0; i < 24; i++) bottle(p, -5.2 + i * 0.45, h + 0.05, -5.9, i + (h > 2 ? 1 : 0)); }
  p.box(11.5, 1.25, 0.9, 0, 0.62, -1.7, 0x6f4526); p.box(12, 0.14, 1.3, 0, 1.3, -1.7, 0xc08a4c); for (let i = 0; i < 11; i++) (i % 3 ? bottle : mug)(p, -5 + i, 1.37, -1.5 + (i % 2) * 0.3, i);
  [[-7.6, 5.4], [-6.3, 5.6], [-7.7, 4.1]].forEach(([a, b]) => barrel(p, a, 0, b)); barrel(p, -7, 1.2, 4.9); for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) barrel(p, 10.2 + i * 1.25 + r * 0.62, -0.7 + r * 1.05, 1.5, true); // stacks of rum
  const seats = []; for (const [a, b] of [[-3.7, 2], [3.6, 1.7], [6.6, 4.6]]) { barrel(p, a, 0, b); p.tube(1, 1, 0.12, a, 1.2, b, 0xb07c42, 12); for (let i = 0; i < 4; i++) (i < 2 ? mug : bottle)(p, a + Math.sin(i * 1.7 + b) * 0.6, 1.32, b + Math.cos(i * 1.7 + b) * 0.6, i); for (const q of [0.6, 2.7, 4.8]) seats.push([a + Math.sin(q + a) * 1.75, b + Math.cos(q + a) * 1.75, q + a]); }
  seats.forEach(([a, b]) => p.tube(0.32, 0.3, 0.58, a, 0, b, 0x7a5230, 8));
  for (const a of [-8.2, 8.2]) { p.tube(0.09, 0.09, 2.6, a, 0, 6.2, 0x5a3f28, 6); p.add(new THREE.ConeGeometry(0.28, 0.75, 6), 0xff9a2c, a, 2.95, 6.2); p.add(new THREE.ConeGeometry(0.15, 0.45, 6), 0xffe27a, a, 2.85, 6.25); } // torches
  for (let i = 0; i < 22; i++) p.ball(0.17, -6.6 + i * 0.63, 4.02 - Math.sin(i / 21 * Math.PI * 3) ** 2 * 0.45, -0.1, BLOOM[i % 5]); // garlands along the eaves
  const poles = [[-8.2, -1, 8.6, 'swords'], [8.2, -1, 8.6, 'bones'], [0, -4.2, 11, 'glass']], arms = poles.map(([a, b, h, k]) => { p.tube(0.13, 0.09, h, a, 0, b, 0x4a3020, 6); const own = def.kind === 'camp' && !def.tame, f = own ? { group: blackFlag(k), fly() {} } : makeFlag(def.ensign ?? 'island', 4.2, 2.5, 5); f.group.position.set(a, own ? h - 1.5 : h - 0.2, b); g.add(f.group); return f; });
  { const [a0, a1, b0, b1] = CAPTAINS.floor, [a, b] = CAPTAINS.at; for (let i = 0; i < 6; i++) p.box(a1 - a0, 0.3, 0.92, (a0 + a1) / 2, -0.16, b0 + 0.5 + i * 0.93, i % 2 ? 0xa87a46 : 0x9a6e3e); for (const u of [a0 + 0.3, a1 - 0.3]) for (const v of [9, b1 - 0.3]) p.tube(0.22, 0.22, 6, u, -6.2, v, 0x5a3f28, 6); // the captains' terrace
    for (const [u, v, w, d] of [[(a0 + a1) / 2, b1 - 0.1, a1 - a0, 0.09], [a0 + 0.1, (b0 + b1) / 2 + 0.3, 0.09, b1 - b0 - 0.6], [a1 - 0.1, 10.4, 0.09, 3]]) p.box(w, 0.1, d, u, 0.95, v, 0x7a5230); for (const [u, v] of [[a0 + 0.1, 7], [a0 + 0.1, 9.4], [a0 + 0.1, b1 - 0.1], [-5.3, b1 - 0.1], [a1 - 0.1, b1 - 0.1], [a1 - 0.1, 9]]) p.tube(0.08, 0.08, 1, u, 0, v, 0x5a3f28, 6);
    barrel(p, a, 0, b); p.tube(1.15, 1.15, 0.13, a, 1.19, b, 0x8a5226, 14); for (let i = 0; i < 6; i++) (i % 2 ? mug : bottle)(p, a + Math.sin(i * 1.05 + 0.4) * 0.7, 1.32, b + Math.cos(i * 1.05 + 0.4) * 0.7, i); for (const [u, v] of CAPTAINS.seats) p.tube(0.34, 0.32, 0.58, u, 0, v, 0x5a3820, 8); }
  const sign = signboard(def.tavern); sign.position.set(0, 5.1, -0.75); sign.rotation.x = -0.3; g.add(sign, p.mesh());
  const late = []; seats.forEach(([a, b, q], i) => { if (i === 3) return; const m = pirate(i, i % 3 ? 'sit' : 'cheers'); m.position.set(a, 0, b); m.rotation.y = q; m.scale.setScalar(1.2); if (i % 6 === 5) { m.visible = false; late.push([m, i]); } g.add(m); });
  const routes = [[[-5.4, -0.4], [-5.6, 3.4], [-1.7, 3.0]], [[5.4, -0.3], [1.4, 0.2], [1.7, 3.0]], [[0, -0.4], [-1.3, 0.8], [-1.8, 5.4]], ], girls = routes.map((r, i) => { const m = server(i); m.userData.passes = true; g.add(m); return m; }), keeper = server(4); keeper.position.set(2.5, 0, -3.2); keeper.rotation.y = Math.PI; g.add(keeper);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.material.map; } });
  seats.forEach((q, i) => { q[3] = i % 6 !== 5 && i !== 3; }); return { group: g, seats, girls, fly: (id, quick) => { for (const a of arms) a.fly(id, quick); }, /** After dark every seat is taken but yours. */ fill(on) { for (const [m, i] of late) if (m.visible !== on) { m.visible = on; seats[i][3] = on; } }, update(time, windFrom) {
    arms.forEach((a, i) => { const y = (270 - windFrom) * rad - turn + Math.sin(time * 1.6 + i * 2) * 0.16; if (a.update) a.update(time + i, y); else a.group.rotation.y = y; });
    girls.forEach((m, i) => { // from the bar to the tables and back, stopping to serve
      const r = routes[i], stops = [0, 1, 2, 1], u = (time * 0.16 + i * 0.4) % 4, k = Math.floor(u), f = Math.min(1, (u - k) * 1.8), a = r[stops[k]], b = r[stops[(k + 1) % 4]], e = f * f * (3 - 2 * f);
      m.position.set(a[0] + (b[0] - a[0]) * e, f < 1 ? Math.abs(Math.sin(f * 14)) * 0.05 : 0, a[1] + (b[1] - a[1]) * e); const want = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), d = Math.atan2(Math.sin(want - m.rotation.y), Math.cos(want - m.rotation.y)); m.rotation.y += d * 0.12;
    });
  } };
}
