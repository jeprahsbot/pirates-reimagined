// A ship lying a long way off, drawn cheaply: the very same ship, taken once as she lies at anchor and set down as three or four solid pieces instead of a hundred and more. Nobody moves aboard her, and from there nobody can tell.
import * as THREE from 'three';
import { makeShip } from './ship.js';
import { ink } from './land.js';
import { heads } from './types.js';
import { shown } from './colours.js';
const KEEP = 34, kept = new Map(), solid = ink(0xffffff, { vertexColors: true, side: THREE.DoubleSide }); let model = null;
const keyOf = (s, paint) => `${s.type}|${paint.flat().join()}|${shown(s)}`;
function bake(s, paint) {
  model ??= makeShip({ flag: 0xa8281f }); const g = model.group; model.repaint(paint); const lies = { ...s, set: 0, heel: 0, speed: 0, heading: 0, angle: 0.1, anchored: true, hull: 100, gone: 0 }; for (let i = 0; i < 4; i++) model.update(lies, 12, 3, 1.2); model.mend(); model.man(heads(s)); for (let i = 0; i < 2; i++) model.update(lies, 12, 3 + i, 1.2);
  g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.updateMatrixWorld(true); const lots = new Map(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
  g.traverseVisible((o) => {
    if (!(o.isMesh || o.isLine) || Array.isArray(o.material)) return; const G = o.geometry, P = G.attributes.position, M = o.material, plain = o.isMesh && M.isMeshToonMaterial && !M.map && !M.transparent, key = plain ? 'solid' : `${o.isLine ? 'l' : 'm'}${M.uuid}`;
    if (!lots.has(key)) lots.set(key, { pos: [], nor: [], col: [], uv: [], line: !!o.isLine, mat: plain ? solid : M, shade: false }); const L = lots.get(key); L.shade ||= o.castShadow; nm.getNormalMatrix(o.matrixWorld);
    const N = G.attributes.normal, C = M.vertexColors ? G.attributes.color : null, U = G.attributes.uv, n = G.index ? G.index.count : P.count, first = G.drawRange.start, last = Math.min(n, first + G.drawRange.count), at = (i) => (G.index ? G.index.getX(i) : i);
    const add = (i) => { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); L.pos.push(v.x, v.y, v.z); if (L.line) return; if (N) v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); else v.set(0, 1, 0); L.nor.push(v.x * 127, v.y * 127, v.z * 127); if (plain || M.vertexColors) { c.copy(M.color ?? c.set(1, 1, 1)); if (!plain) c.set(1, 1, 1); if (C) c.setRGB(c.r * C.getX(i), c.g * C.getY(i), c.b * C.getZ(i)); L.col.push(c.r, c.g, c.b); } if (M.map && U) L.uv.push(U.getX(i), U.getY(i)); };
    if (o.isLine && !o.isLineSegments) for (let i = first; i + 1 < last; i++) { add(at(i)); add(at(i + 1)); } else for (let i = first; i < last; i++) add(at(i));
  });
  const out = []; for (const L of lots.values()) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3)); if (L.nor.length) G.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(L.nor), 3, true)); if (L.col.length) G.setAttribute('color', new THREE.Float32BufferAttribute(L.col, 3)); if (L.uv.length) G.setAttribute('uv', new THREE.Float32BufferAttribute(L.uv, 2)); G.computeBoundingSphere(); out.push({ G, mat: L.mat, line: L.line, shade: L.shade }); }
  return out;
}
/** Is her likeness ready? If not, taking it costs a moment: do no more than one in a picture. */
export const ready = (s, paint) => kept.has(keyOf(s, paint));
/** A likeness of her, to be put in her place. */
export function stillOf(s, paint) {
  const k = keyOf(s, paint); let l = kept.get(k); if (!l) { l = { parts: bake(s, paint), used: 0 }; kept.set(k, l); } else { kept.delete(k); kept.set(k, l); }
  l.used++; const g = new THREE.Group(); for (const p of l.parts) { const m = p.line ? new THREE.LineSegments(p.G, p.mat) : new THREE.Mesh(p.G, p.mat); m.castShadow = p.shade; g.add(m); }
  if (kept.size > KEEP) for (const [q, o] of kept) if (!o.used) { for (const p of o.parts) p.G.dispose(); kept.delete(q); if (kept.size <= KEEP) break; }
  return { group: g, done() { g.removeFromParent(); l.used--; } };
}
