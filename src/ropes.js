// Lines thrown ashore, caught by two hands on the jetty, and hauled tight.
import * as THREE from 'three';
import { ink } from './land.js';
import { pirate } from './crew.js';
import { typeOf } from './types.js';
const SEG = 14, FLY = 1.0, UP = new THREE.Vector3(0, 1, 0);
// where each line leaves the ship, which bollard takes it, and when it is thrown (springs go over once she is alongside)
const LINES = [[-8.5, 0, 0.2, false], [8.5, 3, 0.8, false], [-1, 2, 0.1, true], [1, 1, 0.5, true]];
export function makeRopes(port) {
  const group = new THREE.Group(), rope = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 5), ink(0xd8c08a), LINES.length * SEG), knot = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 7, 5), ink(0xb9975a), LINES.length);
  for (const m of [rope, knot]) { m.frustumCulled = false; m.castShadow = true; group.add(m); }
  const men = [0, 3].map((b, i) => { const p = pirate(i ? 1 : 3, 'haul'), [x, , z] = port.bollards[b]; p.position.set(x - 1.7, 2.85, z); p.rotation.order = 'ZYX'; p.rotation.y = -Math.PI / 2; p.scale.setScalar(1.2); p.castShadow = true; group.add(p); return p; });
  const a = new THREE.Vector3(), b = new THREE.Vector3(), tip = new THREE.Vector3(), p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), d = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), none = new THREE.Quaternion();
  return { group, update(ship, body, time) {
    const M = ship.moored?.beach || ship.moored?.hook || ship.moored?.road ? null : ship.moored; rope.visible = knot.visible = !!M; let n = 0, k = 0;
    const work = M && !M.fast && M.t > 1.2; men.forEach((o, i) => { o.rotation.x = work ? 0.12 + Math.sin(time * 3 + i) * 0.2 : Math.sin(time * 0.8 + i) * 0.03; });
    if (!M) return; body.updateMatrixWorld(); const side = M.heading === 180 ? 1 : -1, flip = -side, T = typeOf(ship), end = T.deck / 2 - 9.35;
    for (const [z, bol, start, late] of LINES) {
      const t = (late ? M.t - (M.fastAt ?? 1e9) : M.t) - start; if (t <= 0) continue;
      const u = Math.min(1, t / FLY); a.set(side * (Math.abs(z) > 5 ? 1.8 : 3) * T.wide, 2.7 * T.tall, (z + (Math.abs(z) > 5 ? Math.sign(z) * end : 0)) * flip); body.localToWorld(a); b.set(...port.bollards[bol]);
      tip.lerpVectors(a, b, u); tip.y += Math.sin(u * Math.PI) * (2.5 + a.distanceTo(b) * 0.16); // a high, curling throw
      const slack = u < 1 ? 0.5 + u : Math.max(0.12, (M.fast ? 0.15 : 0.35 + 0.35 * Math.sin(time * 3)) * a.distanceTo(b) / 12);
      p0.copy(a); for (let i = 1; i <= SEG; i++) { const v = i / SEG; p1.lerpVectors(a, tip, v); p1.y = Math.max(0.25, p1.y - Math.sin(v * Math.PI) * slack + (u < 1 ? Math.sin(v * 9 - time * 14) * 0.25 * v * (1 - v) * 4 : 0)); d.subVectors(p1, p0); const l = d.length() || 0.001; q.setFromUnitVectors(UP, d.divideScalar(l)); rope.setMatrixAt(n++, m.compose(s.addVectors(p0, p1).multiplyScalar(0.5), q, d.set(1, l * 1.03, 1))); p0.copy(p1); }
      knot.setMatrixAt(k++, m.compose(tip, none, d.set(1, 1, 1)));
    }
    rope.count = n; knot.count = k; rope.instanceMatrix.needsUpdate = knot.instanceMatrix.needsUpdate = true;
  } };
}
