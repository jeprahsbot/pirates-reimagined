// Gathers painted shapes into one mesh. By itself, so that the rules can be checked without opening any pictures.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ink } from './land.js';
export const painted = ink(0xffffff, { vertexColors: true, side: THREE.DoubleSide });
export function painter() {
  const parts = [], add = (g, hex, x = 0, y = 0, z = 0) => { g.translate(x, y, z); const f = g.index ? g.toNonIndexed() : g, c = new THREE.Color(hex), k = f.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set([c.r, c.g, c.b], i * 3); f.setAttribute('color', new THREE.BufferAttribute(a, 3)); f.deleteAttribute('uv'); parts.push(f); };
  const box = (w, h, d, x, y, z, hex, ry = 0) => add(new THREE.BoxGeometry(w, h, d).rotateY(ry), hex, x, y, z), tube = (r0, r1, h, x, y, z, hex, n = 8) => add(new THREE.CylinderGeometry(r1, r0, h, n), hex, x, y + h / 2, z), ball = (r, x, y, z, hex) => add(new THREE.SphereGeometry(r, 7, 5), hex, x, y, z);
  const limb = (a, b, r0, r1, hex) => { const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); add(g, hex, p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2); };
  return { add, box, tube, ball, limb, mesh() { const g = mergeGeometries(parts); g.computeVertexNormals(); return new THREE.Mesh(g, painted); } };
}
