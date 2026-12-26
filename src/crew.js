// The ship's people. Each hand is one small painted mesh, bold enough to read from above.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ink } from './land.js';
const SKIN = [0xc98d62, 0x7a4a30, 0xe0ac84, 0x573422, 0xa8693f], painted = ink(0xffffff, { vertexColors: true });
const LOOKS = [ // hat, shirt (two colours make stripes), breeches, sash, extras
  { hat: 'tricorn', shirt: [0xf0e6d0], coat: 0x8e2a22, legs: 0x3a3029, sash: 0xc9952c, boots: true, beard: 0x2a1a12 },
  { hat: 'bandana', cloth: 0xb0302a, shirt: [0xf0e6d0, 0x2f4a6b], legs: 0xb9a57c, sash: 0x8e2a22 },
  { hat: 'bandana', cloth: 0x2c5a78, bare: true, vest: 0x4a3020, legs: 0x6b2f28, sash: 0xd9b45a, beard: 0x17100c },
  { hat: 'straw', shirt: [0xb0382c, 0xf0e6d0], legs: 0x33475a, sash: 0x3a2a1c, tail: 0x5a3820 },
  { hat: 'bandana', cloth: 0xd9a63a, shirt: [0xe9dcc0], vest: 0x37573f, legs: 0x4a4038, sash: 0xb0302a, tail: 0x17100c },
  { hat: 'cap', cloth: 0x7a2520, bare: true, legs: 0xcdbb92, sash: 0x2c5a78, beard: 0x8a4a20 },
  { hat: 'tricorn', shirt: [0xe9dcc0], coat: 0x2b3f58, legs: 0xcdbb92, sash: 0x8e2a22, boots: true, tail: 0x2a1a12 },
];
const POSES = { // hands and feet: left then right, facing the bow (-z)
  stand: { hand: [[-0.36, 0.88, -0.12], [0.36, 0.88, -0.12]], foot: [[-0.2, 0, 0.05], [0.2, 0, -0.08]] },
  hips: { hand: [[-0.24, 0.98, -0.16], [0.24, 0.98, -0.16]], elbow: 0.56, foot: [[-0.27, 0, 0], [0.27, 0, 0]] },
  haul: { hand: [[-0.1, 1.2, -0.72], [0.1, 1.05, -0.56]], foot: [[-0.2, 0, -0.38], [0.2, 0, 0.36]], lean: 0.2 },
  point: { hand: [[-0.62, 1.62, -0.5], [0.26, 0.96, -0.14]], foot: [[-0.22, 0, -0.12], [0.22, 0, 0.12]] },
  sit: { hand: [[-0.22, 1.06, -0.46], [0.3, 1.0, -0.36]], foot: [[-0.2, 0, -0.42], [0.2, 0, -0.46]], crouch: 0.24 },
  cheers: { hand: [[-0.3, 1.0, -0.2], [0.36, 2.0, -0.3]], foot: [[-0.2, 0, -0.4], [0.2, 0, -0.42]], crouch: 0.24, mug: true },
  cling: { hand: [[-0.3, 0.42, -0.42], [0.3, 0.42, 0.42]], foot: [[-0.26, 0, -0.2], [0.26, 0, 0.2]], crouch: 0.3 },
};
export function pirate(n, pose = 'stand') {
  const L = LOOKS[n % LOOKS.length], P = POSES[pose], skin = SKIN[(n * 3 + 1) % SKIN.length], wide = [1, 0.9, 1.22, 0.95, 1.08][n % 5], low = P.crouch ?? 0, parts = [], lean = P.lean ?? 0;
  const add = (g, hex, x = 0, y = 0, z = 0) => { g.translate(x, y, z); const f = g.index ? g.toNonIndexed() : g, c = new THREE.Color(hex), k = f.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set([c.r, c.g, c.b], i * 3); f.setAttribute('color', new THREE.BufferAttribute(a, 3)); f.deleteAttribute('uv'); parts.push(f); };
  const limb = (a, b, r0, r1, hex) => { const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); add(g, hex, p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2); };
  /** Cloth worn over the body: a sleeve round the line a to b, open down the front, seen from outside and from within. gap: half the opening, in radians. */
  const wrap = (a, b, r0, r1, hex, gap) => { const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p), turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); for (const inside of [false, true]) { const g = new THREE.CylinderGeometry(r1, r0, d.length(), 12, 1, true, Math.PI + gap, Math.PI * 2 - gap * 2); if (inside) { const i = g.index; for (let k = 0; k < i.count; k += 3) { const q = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, q); } g.scale(0.96, 1, 0.96); } g.applyQuaternion(turn); add(g, hex, p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2); } };
  const hip = 0.84 - low, neck = 1.42 - low, up = (t) => [0, hip + (neck - hip) * t, lean * (1 - t) - lean * 0.5];
  P.foot.forEach((f, i) => { const q = i ? 1 : -1, h = [q * 0.12 * wide, hip, up(0)[2]], knee = [(h[0] + f[0]) / 2 + q * low * 0.5, hip * 0.5, (h[2] + f[2]) / 2 - 0.05 - low * 0.4]; limb(h, knee, 0.15 * wide, 0.13, L.legs); limb(knee, [f[0], 0.1, f[2]], L.boots ? 0.14 : 0.075, L.boots ? 0.1 : 0.06, L.boots ? 0x1d1512 : skin); add(new THREE.BoxGeometry(0.15, 0.11, 0.33), L.boots ? 0x1d1512 : n % 2 ? skin : 0x3a261a, f[0], 0.055, f[2] - 0.07); });
  const cloth = L.bare ? [skin] : L.shirt, bands = 6; for (let i = 0; i < bands; i++) limb(up(i / bands), up((i + 1) / bands), (0.21 + 0.018 * i) * wide, (0.228 + 0.018 * i) * wide, cloth[i % cloth.length]);
  limb(up(-0.04), up(0.16), 0.245 * wide, 0.245 * wide, L.sash); limb([0.22 * wide, hip + 0.04, up(0)[2] - 0.08], [0.31 * wide, hip - 0.3, up(0)[2] - 0.04], 0.05, 0.035, L.sash);
  if (L.vest || L.coat) { const c = L.vest ?? L.coat; wrap(up(0.02), up(1), 0.262 * wide, 0.348 * wide, c, 0.62); wrap(up(1), up(1.07), 0.348 * wide, 0.15, c, 0.62); }
  if (L.coat) { const [, , z] = up(0); wrap([0, hip - 0.41, z + 0.03], [0, hip + 0.08, z], 0.4 * wide, 0.265 * wide, L.coat, 0.75); }
  P.hand.forEach((h, i) => { const q = i ? 1 : -1, s = [q * 0.3 * wide, neck - 0.07, up(0.9)[2]], y = h[1] - low, e = [q * (P.elbow ?? Math.max(0.36, Math.abs(h[0]) * 0.8)), (s[1] + y) / 2 - 0.03, (s[2] + h[2]) / 2 + 0.05]; limb(s, e, 0.105 * wide, 0.09, L.coat ?? (L.bare ? skin : cloth[0])); limb(e, [h[0], y, h[2]], 0.08, 0.06, L.coat ?? skin); add(new THREE.SphereGeometry(0.085, 6, 5), skin, h[0], y, h[2]); });
  if (P.mug) { const [x, y, z] = P.hand[1]; add(new THREE.CylinderGeometry(0.12, 0.11, 0.24, 7), 0x9a6a38, x, y - low + 0.14, z - 0.06); add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 7), 0xf5ead0, x, y - low + 0.28, z - 0.06); }
  const hz = up(1)[2] - lean * 0.2, hy = neck + 0.22; limb(up(0.95), [0, hy - 0.1, hz], 0.09, 0.09, skin); add(new THREE.SphereGeometry(0.2, 9, 7), skin, 0, hy, hz); add(new THREE.ConeGeometry(0.045, 0.12, 4).rotateX(-Math.PI / 2), skin, 0, hy - 0.01, hz - 0.22);
  if (L.beard) add(new THREE.SphereGeometry(0.155, 7, 5).scale(1, 1.15, 0.8), L.beard, 0, hy - 0.13, hz - 0.1);
  if (L.tail) limb([0, hy, hz + 0.16], [0, hy - 0.2, hz + 0.3], 0.06, 0.03, L.tail);
  const top = hy + 0.07;
  if (L.hat === 'bandana') { add(new THREE.SphereGeometry(0.218, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), L.cloth, 0, top - 0.02, hz); limb([0.05, top, hz + 0.2], [0.15, top - 0.22, hz + 0.34], 0.05, 0.02, L.cloth); limb([0, top, hz + 0.2], [-0.03, top - 0.26, hz + 0.32], 0.045, 0.02, L.cloth); }
  if (L.hat === 'cap') { add(new THREE.SphereGeometry(0.22, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), L.cloth, 0, top - 0.02, hz); add(new THREE.ConeGeometry(0.19, 0.34, 9).rotateX(0.35), L.cloth, 0, top + 0.2, hz + 0.06); }
  if (L.hat === 'straw') { add(new THREE.CylinderGeometry(0.38, 0.4, 0.04, 10), 0xdcb765, 0, top + 0.02, hz); add(new THREE.CylinderGeometry(0.18, 0.21, 0.17, 8), 0xdcb765, 0, top + 0.12, hz); add(new THREE.CylinderGeometry(0.215, 0.217, 0.05, 8), 0x7a2520, 0, top + 0.07, hz); }
  if (L.hat === 'tricorn') { add(new THREE.SphereGeometry(0.22, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0x1d1714, 0, top, hz); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; add(new THREE.BoxGeometry(0.66, 0.19, 0.045).rotateX(-0.3).translate(0, 0.09, 0.2).rotateY(a), 0x1d1714, 0, top, hz); add(new THREE.BoxGeometry(0.66, 0.035, 0.055).rotateX(-0.3).translate(0, 0.185, 0.17).rotateY(a), 0xcfa23e, 0, top, hz); } }
  const geo = mergeGeometries(parts); geo.computeVertexNormals(); return new THREE.Mesh(geo, painted);
}
