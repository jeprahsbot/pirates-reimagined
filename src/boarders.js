// What a boarding looks like: grapples flying over, and hands with cutlasses leaping across to fight on her deck.
import * as THREE from 'three';
import { ink } from './land.js';
import { pirate } from './crew.js';
const SEG = 12, UP = new THREE.Vector3(0, 1, 0), steel = ink(0xdfe6e6), LOOK = [2, 1, 5, 3, 4, 8], SPOTS = [0, 1, 2, 3, 4, 6];
export function makeBoarders(ours, hers) {
  let eyes = false; const apart = (g) => { if (eyes) { g.position.z = -1.2 - Math.abs(g.position.z) * 0.8; return; } const mid = hers.G.D.duel - 0.9, z = g.position.z - mid; g.position.z = mid + (z < 0.8 ? -1 : 1) * (4.4 + Math.abs(z) * 0.35) + 0.4; g.position.y = hers.onDeck(g.position.z); }; // clear the deck for the captains
  const group = new THREE.Group(), rope = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 5), ink(0xd8c08a), 4 * SEG), iron = new THREE.InstancedMesh(new THREE.ConeGeometry(0.28, 0.5, 4), ink(0x23262a), 4);
  for (const m of [rope, iron]) { m.frustumCulled = false; m.castShadow = true; group.add(m); }
  const men = LOOK.map((n) => { const g = pirate(n, 'point'), blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 1), steel); blade.position.set(-0.62, 1.78, -0.98); blade.rotation.x = 0.25; g.add(blade); g.scale.setScalar(1.2); g.rotation.order = 'ZYX'; g.visible = false; g.castShadow = true; g.userData = { t: 0, down: 0 }; hers.body.add(g); return g; });
  const a = new THREE.Vector3(), b = new THREE.Vector3(), tip = new THREE.Vector3(), p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), d = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), none = new THREE.Quaternion(); let sgn = 1, u0 = false;
  return { group, men, update(ship, foe, time, dt) {
    const B = ship.board, won = !!foe.taken && !foe.gone; rope.visible = iron.visible = !!B || won;
    if (B) { const h = foe.heading * Math.PI / 180; sgn = Math.sign((ship.x - foe.x) * Math.cos(h) + (ship.z - foe.z) * Math.sin(h)) || 1; }
    // the boarders
    eyes = !!B?.eyes; const fight = B?.stage === 'fight', alive = fight ? Math.ceil(men.length * Math.min(1, ship.crew / Math.max(30, B.from))) : won ? 4 : 0;
    men.forEach((g, i) => {
      const u = g.userData; if (!fight && !won) { g.visible = false; u.t = u.down = 0; return; } u.t += dt; const t = u.t - i * 0.22; g.visible = t > 0 && !(B?.eyes && i === 0); if (t <= 0) return;
      const foeHand = hers.hands[SPOTS[i]].userData, [hx, hy, hz] = foeHand.home, wide = 2 * hers.G.W, from = 3 + 3.2 * hers.G.W, x1 = Math.max(-wide, Math.min(wide, hx + sgn * 1.05)), k = Math.min(1, t / 0.85), idle = !!foeHand.down || foeHand.busy || won || foe.struck;
      if (i >= alive && !won) u.down = Math.min(1, u.down + dt * 2.2);
      const watch = !!B?.bout, lunge = k < 1 || u.down || idle || watch ? 0 : Math.sin(time * 7 + i * 1.9) * 0.24, hop = idle && !u.down && k === 1 ? Math.abs(Math.sin(time * 5 + i)) * 0.25 : 0;
      g.position.set(sgn * from + (x1 - sgn * from) * k - sgn * lunge, hy + (k < 1 ? 1.2 * (1 - k) + Math.sin(k * Math.PI) * 1.7 : hop) + 0.2 * u.down, hz + (i % 2 ? 0.25 : -0.25));
      g.rotation.set(k < 1 ? -0.3 : u.down ? 1.5 * u.down * u.down : -lunge * 0.5, idle && k === 1 && !u.down ? time * 0.4 + i : sgn * Math.PI / 2, 0); if (watch) { apart(g); g.rotation.y = g.position.z < 0 ? Math.PI : 0; g.position.y += Math.max(0, Math.sin(time * 4 + i * 2)) * 0.12; }
    });
    if (fight) hers.hands.forEach((h, i) => { if (!h.userData.down && B.bout) { h.position.set(...h.userData.home); apart(h); h.rotation.set(0, h.position.z < 0 ? Math.PI : 0, 0); u0 = true; } else if (!h.userData.down) { if (u0) h.position.set(...h.userData.home); h.rotation.y = -sgn * Math.PI / 2; h.rotation.x = Math.sin(time * 6.3 + i * 2.1) * 0.14; } });
    // the grapples
    if (!B && !won) return; ours.group.updateMatrixWorld(); hers.group.updateMatrixWorld(); const along = Math.cos((ship.heading - foe.heading) * Math.PI / 180) >= 0 ? 1 : -1, mine = -sgn * along; let n = 0, k = 0;
    const L = Math.min(ours.G.L, hers.G.L); [-6 * L, -2 * L, 2 * L, 6 * L].forEach((z, i) => {
      const u = B?.stage === 'throw' ? Math.max(0, Math.min(1, (B.t - i * 0.12) / 0.95)) : 1; if (u <= 0) return;
      a.set(mine * 2.7 * ours.G.W, ours.onDeck(z) + 1.2, z); ours.body.localToWorld(a); b.set(sgn * 2.6 * hers.G.W, hers.onDeck(z * along) + 1.1, z * along); hers.body.localToWorld(b); tip.lerpVectors(a, b, u); tip.y += Math.sin(u * Math.PI) * 3.4;
      const slack = u < 1 ? 0.8 : 0.12 * a.distanceTo(b); p0.copy(a);
      for (let j = 1; j <= SEG; j++) { const v = j / SEG; p1.lerpVectors(a, tip, v); p1.y -= Math.sin(v * Math.PI) * slack; d.subVectors(p1, p0); const l = d.length() || 0.001; q.setFromUnitVectors(UP, d.divideScalar(l)); rope.setMatrixAt(n++, m.compose(s.addVectors(p0, p1).multiplyScalar(0.5), q, d.set(1, l * 1.03, 1))); p0.copy(p1); }
      iron.setMatrixAt(k++, m.compose(tip, none, d.set(1, 1, 1)));
    });
    rope.count = n; iron.count = k; rope.instanceMatrix.needsUpdate = iron.instanceMatrix.needsUpdate = true;
  } };
}
