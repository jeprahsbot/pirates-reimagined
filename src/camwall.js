// What the camera may not go through when you are on foot: the walls and roofs of a place, sorted once into a grid so that asking is cheap.
import * as THREE from 'three';
const CELL = 4, key = (a, b) => a * 4096 + b;
/** Posts, casks and mugs do not count either: only faces of half a square metre and more.
 groups: things to keep out of. Small things (people, mugs, lamps) are left out, or the picture would jump each time somebody walks by. */
export function makeWalls(groups, small = 2.2) {
  const bins = new Map(), T = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), h = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Vector3(), box = new THREE.Box3(), size = new THREE.Vector3();
  for (const g of groups) { g.updateMatrixWorld(true); g.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position || o.isInstancedMesh || o.isSkinnedMesh) return; for (let q = o; q && q !== g.parent; q = q.parent) if (!q.visible || q.userData.passes) return; box.setFromObject(o).getSize(size); if (Math.max(size.x, size.y, size.z) < small) return;
    const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count; for (let i = 0; i + 2 < n; i += 3) {
      [a, b, c].forEach((v, k) => v.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrixWorld)); e1.subVectors(b, a); e2.subVectors(c, a); if (h.crossVectors(e1, e2).length() < 1) continue; const t = T.length; T.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      const x0 = Math.floor(Math.min(a.x, b.x, c.x) / CELL), x1 = Math.floor(Math.max(a.x, b.x, c.x) / CELL), z0 = Math.floor(Math.min(a.z, b.z, c.z) / CELL), z1 = Math.floor(Math.max(a.z, b.z, c.z) / CELL); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = key(x, z); let l = bins.get(k); if (!l) bins.set(k, l = []); l.push(t); } }
  }); }
  /** How far from o along d (a unit vector) before something is hit, up to far. */
  return { count: T.length / 9, reach(o, d, far) {
    let best = far; const x0 = Math.floor(Math.min(o.x, o.x + d.x * far) / CELL), x1 = Math.floor(Math.max(o.x, o.x + d.x * far) / CELL), z0 = Math.floor(Math.min(o.z, o.z + d.z * far) / CELL), z1 = Math.floor(Math.max(o.z, o.z + d.z * far) / CELL);
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (const t of bins.get(key(x, z)) ?? []) {
      e1.set(T[t + 3] - T[t], T[t + 4] - T[t + 1], T[t + 5] - T[t + 2]); e2.set(T[t + 6] - T[t], T[t + 7] - T[t + 1], T[t + 8] - T[t + 2]); h.crossVectors(d, e2); const f = e1.dot(h); if (Math.abs(f) < 1e-7) continue;
      s.set(o.x - T[t], o.y - T[t + 1], o.z - T[t + 2]); const u = s.dot(h) / f; if (u < 0 || u > 1) continue; q.crossVectors(s, e1); const v = d.dot(q) / f; if (v < 0 || u + v > 1) continue; const l = e2.dot(q) / f; if (l > 0.02 && l < best) best = l; }
    return best; } };
}
const d = new THREE.Vector3(), side = new THREE.Vector3(), p = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** How far the camera may stand from eye on the way to cam, with room round it. walls may be nothing; low(x, z): the ground; shut(x, z): places it may not be. */
export function roomTo(eye, cam, walls, low, shut = () => false) {
  d.subVectors(cam, eye); const far = d.length(); if (far < 0.05) return far; d.divideScalar(far); side.crossVectors(d, UP).normalize(); let best = far;
  if (walls) for (const [a, b] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.3], [0, -0.3]]) { p.copy(cam).addScaledVector(side, a); p.y += b; p.sub(eye); const l = p.length(); p.divideScalar(l); const r = walls.reach(eye, p, l + 0.35); if (r < l + 0.35) best = Math.min(best, r - 0.35); }
  for (let t = 0.6; t <= best; t += 0.3) if (low(eye.x + d.x * t, eye.z + d.z * t) + 0.35 > eye.y + d.y * t) { best = t - 0.3; break; }
  while (best > 0.6 && shut(eye.x + d.x * best, eye.z + d.z * best)) best -= 0.3; return Math.max(0.25, best);
}
