// The people of build 19: famous pirates at their tables, the governor's family at his house, and the board where the notices hang. Drawing only.
import * as THREE from 'three';
import { ink } from './land.js';
import { CAPTAINS } from './layout.js';
import { painter } from './painter.js';
import { makeFigure, mug } from './figure.js';
/** Puts a famous man at the captains' table. bar: from makeBar. Returns his figure and his place, in the tavern's own measure. */
export function seat(bar, dress, n) {
  const f = makeFigure(dress, 1.2), [a, b, q] = CAPTAINS.seats[n % CAPTAINS.seats.length]; f.hold(mug()); f.group.position.set(a, 0, b); f.group.rotation.y = q; bar.group.add(f.group);
  const pose = { legR: 1.42, legL: 1.42, kneeR: 1.42, kneeL: 1.3, dip: 0.27, armR: [0.55, 0.1], foreR: 1.1, armL: [0.5, 0.2], foreL: 0.7 }; f.to(pose, 9, 20);
  return { fig: f, a, b, q, pose, out: [a + Math.sin(q) * 0.75, b + Math.cos(q) * 0.75] };
}
/** A lady of about 1720: a wide gown open over a petticoat, sleeves to the elbow with a fall of lace, her hair up under a small cap, and a fan. aunt: older, stouter, and in black. */
export function lady({ gown = 0x5f7fa0, under = 0xf0e4c8, hair = 0x3a2418, skin = 0xe3b48e, aunt = false } = {}) {
  const p = painter(), w = aunt ? 1.15 : 1, lace = 0xf8f2e2; if (aunt) { gown = 0x2a2730; under = 0x3a3742; hair = 0x9a948a; }
  p.add(new THREE.CylinderGeometry(0.2 * w, 0.62 * w, 0.98, 14).scale(1.12, 1, 0.92), gown, 0, 0.53, 0); p.add(new THREE.CylinderGeometry(0.13, 0.34, 0.95, 5, 1, false, Math.PI - 0.55, 1.1).scale(1, 1, 1), under, 0, 0.52, -0.26 * w); p.tube(0.63 * w, 0.62 * w, 0.05, 0, 0.03, 0, aunt ? 0x1d1a22 : under, 14);
  p.tube(0.19 * w, 0.25 * w, 0.42, 0, 1, 0, gown, 9); p.add(new THREE.ConeGeometry(0.13, 0.4, 3).rotateX(Math.PI).rotateY(Math.PI), under, 0, 1.2, -0.17 * w); p.add(new THREE.CylinderGeometry(0.1, 0.25 * w, 0.1, 9), lace, 0, 1.45, 0);
  for (const q of [-1, 1]) { p.limb([q * 0.24 * w, 1.38, 0], [q * 0.33 * w, 1.1, -0.06], 0.085, 0.09, gown); p.add(new THREE.CylinderGeometry(0.08, 0.13, 0.13, 7), lace, q * 0.33 * w, 1.06, -0.08); p.limb([q * 0.33 * w, 1.06, -0.08], [q * 0.07, 1.02, -0.32], 0.05, 0.04, skin); }
  p.add(new THREE.CylinderGeometry(0.24, 0.02, 0.02, 9, 1, false, -0.7, 1.4).rotateX(-1.2), aunt ? 0x6a6470 : 0xe8d3a0, 0.03, 1.14, -0.36);
  p.tube(0.06, 0.06, 0.14, 0, 1.47, 0, skin, 7); p.ball(0.175, 0, 1.7, 0, skin); p.add(new THREE.SphereGeometry(0.2, 8, 6).scale(1, 1, 0.9), hair, 0, 1.74, 0.05); p.ball(0.1, 0, 1.9, 0.08, hair); p.add(new THREE.SphereGeometry(0.15, 8, 4, 0, 7, 0, 1.5), lace, 0, aunt ? 1.82 : 1.9, 0.06); if (!aunt) for (const q of [-1, 1]) p.limb([q * 0.14, 1.66, 0.09], [q * 0.13, 1.44, 0.06], 0.045, 0.03, hair);
  for (const q of [-1, 1]) p.ball(0.02, q * 0.06, 1.72, -0.165, 0x1a120e); const m = p.mesh(); m.scale.setScalar(1.12); m.castShadow = true; return m;
}
const GOWNS = [0x5f7fa0, 0xa85a5a, 0x6f8a5e, 0xc79a4a, 0x86679a, 0x3f7f7a, 0xb9707f], HAIR = [0x3a2418, 0x17100c, 0x8a5a30, 0x5a3820, 0x2a1a12];
const COAT = { britain: [0x9c2f2a, 0xd9b45a], spain: [0x2a2430, 0xd9b45a], france: [0x35568a, 0xe6dcc2], dutch: [0x3a3a3e, 0xe07b28], null: [0x5a2430, 0xcfa23e] };
/** The governor's household. at: from makePort: { x, z, y } in the port's own measure, outside his door. ground(x, z): the height there. */
export function household(G, at, height) {
  const g = new THREE.Group(), [coat, trim] = COAT[G.nation] ?? [0x3a3f4a, 0xb08a3a], put = (o, x, z, turn) => { o.position.set(at.x + x, height(at.x + x, at.z + z) + 0.02, at.z + z); o.rotation.y = turn; g.add(o); return o; }, out = -Math.PI / 2; // they face the sea
  const guard = makeFigure(G.pirate || G.mine ? 'bruiser' : { coat: { britain: 0xb3261e, spain: 0xe6dcc2, france: 0xdfe3e8, dutch: 0x2c4a7c }[G.nation], trim, shirt: 0xe9dcc0, legs: 0xe6dcc2, sash: 0x5a3a24, skin: 0xc98d62, hair: 0x1d1512, hat: 'tricorn', boots: true }, 1.2); put(guard.group, 0.3, 2.3, out);
  const m = painter(); m.tube(0.03, 0.03, 1.9, at.x + 0.55, height(at.x + 0.3, at.z + 2.6), at.z + 2.75, 0x4a3020, 5); m.tube(0.025, 0.01, 0.45, at.x + 0.55, height(at.x + 0.3, at.z + 2.6) + 1.9, at.z + 2.75, 0xc8d0d2, 5); const musket = m.mesh(); g.add(musket);
  const him = makeFigure(G.pirate ? { coat, trim, shirt: 0xe9dcc0, legs: 0x3a3029, sash: 0xc9952c, skin: 0xc98d62, hair: 0x6a5a4a, hat: 'tricorn', boots: true, beard: true, stout: 1.15 } : { coat, trim, shirt: 0xf6f0e0, legs: 0xe6dcc2, sash: coat, skin: 0xd9a27c, hair: 0xe4dfd2, tail: true, stout: 1.18 }, 1.2); put(him.group, -0.6, 0.2, out); him.group.visible = false; him.to({ armR: [0.1, 0.35], foreR: 1.3, armL: [-0.35, 0.1], foreL: 0.4 }, 9, 20);
  let girl = null, aunt = null; if (G.girl) { girl = put(lady({ gown: GOWNS[G.look % GOWNS.length], hair: HAIR[(G.look * 2 + G.girl.length) % HAIR.length] }), 1.4, -4.6, out + 0.25); aunt = put(lady({ aunt: true }), 0.4, -5.7, out + 0.05); }
  return { group: g, him, girl, aunt };
}
/** The wanted notices, nailed to a board by the tavern's side rail. list: [name, silver]. */
export function noticeBoard(list) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#6a4526'; x.fillRect(0, 0, 512, 384); x.strokeStyle = '#4a2f1a'; x.lineWidth = 4; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 77); x.lineTo(512, i * 77); x.stroke(); }
  list.slice(0, 6).forEach(([name, n], i) => { const a = 20 + (i % 3) * 162, b = 18 + Math.floor(i / 3) * 184; x.save(); x.translate(a + 74, b + 84); x.rotate(((i * 37) % 7 - 3) * 0.018); x.fillStyle = i % 2 ? '#e6d6ac' : '#efe2bf'; x.fillRect(-74, -84, 148, 168); x.fillStyle = '#221a14'; x.textAlign = 'center'; x.font = '700 28px Georgia, serif'; x.fillText('WANTED', 0, -54); x.beginPath(); x.arc(0, -14, 21, 0, 7); x.fill(); x.fillRect(-30, 8, 60, 14); x.fillRect(-32, -34, 64, 8); x.font = '600 21px Georgia, serif'; x.fillText(name, 0, 48, 138); x.font = '700 22px Georgia, serif'; x.fillStyle = '#8a241c'; x.fillText(`${n} silver`, 0, 74); x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 0.1), ink(0xffffff, { map: t })), g = new THREE.Group(), p = painter(); m.position.y = 1.75; g.add(m); for (const q of [-1.1, 1.1]) p.tube(0.07, 0.07, 2.8, q, 0, -0.08, 0x4a3020, 6); g.add(p.mesh()); return g;
}
