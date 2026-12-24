// People with joints, for the scenes seen close to: sword fights, walking ashore, sentries. They face -z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ink } from './land.js';
export const DRESS = {
  captain: { coat: 0x2b3f58, trim: 0xcfa23e, shirt: 0xf0e6d0, legs: 0xcdbb92, sash: 0xa8322a, skin: 0xc98d62, hair: 0x2a1a12, hat: 'tricorn', boots: true, tail: true },
  rival: { coat: 0x8e2a22, trim: 0xcfa23e, shirt: 0xf0e6d0, legs: 0x3a3029, sash: 0xc9952c, skin: 0xe0ac84, hair: 0x2a1a12, hat: 'tricorn', boots: true, beard: true },
  soldier: { coat: 0xe6dcc2, trim: 0x2f4f8a, shirt: 0x2f4f8a, legs: 0xe6dcc2, sash: 0x5a3a24, skin: 0xc98d62, hair: 0x1d1512, hat: 'tricorn', boots: true },
  gaoler: { coat: 0x4a3a52, trim: 0xc8963e, shirt: 0xe9dcc0, legs: 0x3a3029, sash: 0xc8963e, skin: 0xa8693f, hair: 0x6a5a4a, hat: 'tricorn', boots: true, beard: true, stout: 1.25 },
  bruiser: { shirt: 0xd8c49a, legs: 0x4a3a2c, sash: 0x2c5a78, skin: 0xc98d62, hair: 0x2a1a12, hat: 'bandana', cloth: 0x2f5a3a, beard: true, stout: 1.2 },
  mate: { shirt: 0xf0e6d0, legs: 0x6b2f28, sash: 0xd9b45a, skin: 0x7a4a30, hair: 0x17100c, hat: 'bandana', cloth: 0xb0302a, beard: true },
  sailor: { shirt: 0xb0382c, legs: 0x33475a, sash: 0x3a2a1c, skin: 0xe0ac84, hair: 0x5a3820, hat: 'bandana', cloth: 0x2c5a78, tail: true },
};
const mat = ink(0xffffff, { vertexColors: true });
function kit() { const parts = [], add = (g, hex, x = 0, y = 0, z = 0) => { g.translate(x, y, z); const f = g.index ? g.toNonIndexed() : g, c = new THREE.Color(hex), k = f.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set([c.r, c.g, c.b], i * 3); f.setAttribute('color', new THREE.BufferAttribute(a, 3)); f.deleteAttribute('uv'); parts.push(f); };
  return { add, tube: (r0, r1, y0, y1, hex, x = 0, z = 0, n = 8) => add(new THREE.CylinderGeometry(r1, r0, Math.abs(y1 - y0), n), hex, x, (y0 + y1) / 2, z), mesh() { const g = mergeGeometries(parts); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; } }; }
const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; parent.add(g); return g; };
export function cutlass() { const k = kit(); k.tube(0.03, 0.03, 0.06, -0.12, 0x2a1d15); k.add(new THREE.TorusGeometry(0.1, 0.022, 5, 10, Math.PI), 0xcfa23e, 0, -0.02, 0); 
  const s = new THREE.Shape(), N = 9, edge = (t, w) => [0.11 * t * t + w * (1 - t * t * 0.55), -0.1 - t * 1.0]; s.moveTo(...edge(0, -0.04)); for (let i = 1; i <= N; i++) s.lineTo(...edge(i / N, -0.04)); s.lineTo(0.15, -1.17); for (let i = N; i >= 0; i--) s.lineTo(...edge(i / N, 0.04));
  k.add(new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 1 }).translate(0, 0, -0.008).rotateY(Math.PI / 2), 0xe4ecec); return k.mesh(); }
export function lantern() { const k = kit(); k.tube(0.1, 0.1, -0.16, -0.42, 0xffd978, 0, 0, 6); k.tube(0.13, 0.05, -0.16, -0.06, 0x2a2320, 0, 0, 6); k.tube(0.13, 0.13, -0.46, -0.42, 0x2a2320, 0, 0, 6); return k.mesh(); }
export function mug() { const k = kit(); k.tube(0.1, 0.11, -0.12, 0.12, 0x9a6a38); k.tube(0.09, 0.09, 0.12, 0.16, 0xf5ead0); return k.mesh(); }
export const REST = { armR: [0.05, 0.12], armL: [0.05, 0.12], foreR: 0.25, foreL: 0.25, legR: 0, legL: 0, kneeR: 0, kneeL: 0, lean: 0, twist: 0, dip: 0, wrist: [0, 0], nod: 0 };
export function makeFigure(dress, scale = 1.2) {
  const L = DRESS[dress] ?? dress, w = L.stout ?? 1, group = new THREE.Group(), root = joint(group, 0, 0, 0), hips = joint(root, 0, 0.84, 0), body = joint(hips, 0, 0, 0), J = { body }; group.scale.setScalar(scale);
  { const k = kit(); k.tube(0.23 * w, 0.29 * w, 0, 0.56, L.shirt); k.tube(0.255 * w, 0.255 * w, -0.05, 0.1, L.sash); k.tube(0.09, 0.09, 0.5, 0.68, L.skin);
    if (L.coat) { k.tube(0.265 * w, 0.325 * w, 0.02, 0.57, L.coat, 0, 0.035); k.tube(0.42 * w, 0.27 * w, -0.4, 0.04, L.coat, 0, 0.05, 9); for (const q of [-1, 1]) k.add(new THREE.BoxGeometry(0.05, 0.52, 0.04), L.trim, q * 0.11, 0.3, -0.27 * w); k.add(new THREE.BoxGeometry(0.13, 0.5, 0.03), L.shirt, 0, 0.32, -0.275 * w); }
    body.add(k.mesh()); }
  J.head = joint(body, 0, 0.8, 0); { const k = kit(); k.add(new THREE.SphereGeometry(0.2, 10, 8), L.skin); k.add(new THREE.ConeGeometry(0.045, 0.12, 4).rotateX(-Math.PI / 2), L.skin, 0, -0.01, -0.22); k.add(new THREE.SphereGeometry(0.21, 9, 6).scale(1, 0.95, 0.8), L.hair, 0, 0.03, 0.06); for (const q of [-1, 1]) k.add(new THREE.SphereGeometry(0.026, 5, 4), 0x1a120e, q * 0.075, 0.03, -0.185);
    if (L.beard) k.add(new THREE.SphereGeometry(0.155, 7, 5).scale(1, 1.1, 0.8), L.hair, 0, -0.13, -0.09); if (L.tail) k.tube(0.03, 0.06, -0.36, 0, L.hair, 0, 0.22, 6);
    if (L.hat === 'bandana') { k.add(new THREE.SphereGeometry(0.222, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), L.cloth, 0, 0.05, 0); k.tube(0.02, 0.05, -0.2, 0.05, L.cloth, 0.08, 0.24, 5); }
    if (L.hat === 'tricorn') { k.add(new THREE.SphereGeometry(0.225, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0x1d1714, 0, 0.08, 0); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; k.add(new THREE.BoxGeometry(0.66, 0.19, 0.045).rotateX(-0.3).translate(0, 0.09, 0.2).rotateY(a), 0x1d1714, 0, 0.08, 0); k.add(new THREE.BoxGeometry(0.66, 0.035, 0.055).rotateX(-0.3).translate(0, 0.185, 0.17).rotateY(a), L.trim ?? 0xcfa23e, 0, 0.08, 0); } }
    J.head.add(k.mesh()); }
  const sleeve = L.coat ?? L.shirt;
  for (const [s, q] of [['R', 1], ['L', -1]]) {
    const a = J[`arm${s}`] = joint(body, q * 0.32 * w, 0.5, 0); { const k = kit(); k.tube(0.09, 0.115, -0.3, 0.03, sleeve); a.add(k.mesh()); }
    const f = J[`fore${s}`] = joint(a, 0, -0.3, 0); { const k = kit(); k.tube(0.075, 0.09, -0.26, 0.02, sleeve); if (L.coat) k.tube(0.1, 0.1, -0.27, -0.17, L.trim); k.add(new THREE.SphereGeometry(0.08, 7, 5), L.skin, 0, -0.32, 0); f.add(k.mesh()); }
    J[`hand${s}`] = joint(f, 0, -0.33, 0);
    const l = J[`leg${s}`] = joint(hips, q * 0.13 * w, 0, 0); { const k = kit(); k.tube(0.115, 0.15 * w, -0.42, 0.02, L.legs); l.add(k.mesh()); }
    const n = J[`knee${s}`] = joint(l, 0, -0.42, 0); { const k = kit(); k.tube(0.09, 0.12, -0.4, 0.03, L.boots ? 0x1d1512 : L.legs); k.add(new THREE.BoxGeometry(0.15, 0.1, 0.32), 0x1d1512, 0, -0.37, -0.07); n.add(k.mesh()); }
  }
  const now = structuredClone(REST), mix = (a, b, e) => a + (b - a) * e;
  const set = () => { for (const [s, q] of [['R', 1], ['L', -1]]) { const a = now[`arm${s}`]; J[`arm${s}`].rotation.set(a[0], 0, q * a[1]); J[`fore${s}`].rotation.x = now[`fore${s}`]; J[`leg${s}`].rotation.x = now[`leg${s}`]; J[`knee${s}`].rotation.x = -now[`knee${s}`]; } body.rotation.set(-now.lean, now.twist, 0); J.head.rotation.x = now.lean * 0.6 - now.nod; J.handR.rotation.set(now.wrist[0], 0, now.wrist[1]); root.position.y = -now.dip; };
  let step = 0; set();
  return { group, root, J, now, hold(item, hand = 'R') { J[`hand${hand}`].clear(); if (item) J[`hand${hand}`].add(item); },
    /** Move towards a pose; anything not named goes back to rest. rate: how briskly, per second. */
    to(pose, dt, rate = 10) { const e = 1 - Math.exp(-dt * rate); for (const k in REST) { const v = pose[k] ?? REST[k]; if (Array.isArray(v)) now[k] = v.map((x, i) => mix(now[k][i], x, e)); else now[k] = mix(now[k], v, e); } set(); },
    /** Walk, run or stand, by speed in metres a second. */
    walk(speed, dt, extra = {}) { step += speed * dt * 2.35 / (speed > 3.4 ? 1.35 : 1); const k = Math.min(1, speed / 1.2), run = Math.max(0, Math.min(1, (speed - 2.6) / 2)), s = Math.sin(step), a = (0.5 + run * 0.35) * k;
      this.to({ legR: s * a, legL: -s * a, kneeR: Math.max(0, Math.cos(step)) * -0 + Math.max(0, -Math.cos(step + 0.6)) * (0.5 + run * 0.6) * k, kneeL: Math.max(0, Math.cos(step + 0.6)) * (0.5 + run * 0.6) * k, armR: [-s * a * 0.8, 0.14], armL: [s * a * 0.8, 0.14], foreR: 0.3 + run * 0.9, foreL: 0.3 + run * 0.9, lean: 0.04 * k + run * 0.16, dip: Math.abs(s) * 0.045 * k, ...extra }, dt, 16); } };
}
