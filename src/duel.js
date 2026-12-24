// The captains' sword fight, as you see it: two jointed figures, their blades, and the sparks.
import * as THREE from 'three';
import { cutlass, makeFigure } from './figure.js';
import { BOUT, isHigh, sideOf } from './swords.js';
const STANCE = { legR: 0.42, legL: -0.42, kneeR: 0.3, kneeL: 0.35, dip: 0.1, twist: 0.25 };
// Drawn back, landing, and guarding, for each line. The side is the swordsman's own: r is his sword arm's side, l is across his body.
const DRAW = {
  hr: { armR: [2.3, 0.85], foreR: 0.8, lean: -0.1, wrist: [-0.3, -0.3], twist: -0.45 }, hc: { armR: [2.85, 0.15], foreR: 0.9, lean: -0.14, wrist: [-0.4, 0] }, hl: { armR: [2.2, -0.75], foreR: 0.95, lean: -0.05, wrist: [-0.2, 0.5], twist: 0.65 },
  lr: { armR: [-0.35, 1.05], foreR: 0.25, lean: 0.12, wrist: [0, 0], twist: -0.45, dip: 0.2 }, lc: { armR: [-0.6, 0.2], foreR: 1.75, lean: 0.05, wrist: [0, 0], twist: -0.45, dip: 0.16 }, ll: { armR: [0.75, -0.85], foreR: 0.7, lean: 0.14, wrist: [-0.6, 0.6], twist: 0.7, dip: 0.2 } };
const CUT = {
  hr: { armR: [1.45, -0.15], foreR: 0.15, lean: 0.34, wrist: [-0.1, 0], twist: 0.4 }, hc: { armR: [1.3, 0.05], foreR: 0.15, lean: 0.36, wrist: [-0.2, 0] }, hl: { armR: [1.45, 0.3], foreR: 0.15, lean: 0.34, wrist: [-0.1, 0], twist: -0.25 },
  lr: { armR: [0.85, -0.25], foreR: 0.1, lean: 0.42, wrist: [0, 0], dip: 0.26, twist: 0.5 }, lc: { armR: [1.05, 0], foreR: 0.05, lean: 0.45, wrist: [0.05, 0], legR: 0.75, twist: 0.5, dip: 0.2 }, ll: { armR: [0.85, 0.4], foreR: 0.1, lean: 0.42, wrist: [0, 0], dip: 0.26, twist: -0.3 } };
const PARRY = {
  hr: { armR: [1.7, 0.45], foreR: 0.95, wrist: [0.5, -0.1], lean: -0.05, twist: -0.2 }, hc: { armR: [2.0, 0.15], foreR: 0.75, wrist: [0.2, 1.35], lean: -0.05 }, hl: { armR: [1.6, -0.55], foreR: 0.95, wrist: [0.5, 0.15], lean: -0.05, twist: 0.5 },
  lr: { armR: [0.7, 0.55], foreR: 0.6, wrist: [-1.5, -0.1], lean: 0.12, twist: -0.2 }, lc: { armR: [0.7, 0.1], foreR: 0.65, wrist: [-0.6, 1.3], lean: 0.14 }, ll: { armR: [0.8, -0.5], foreR: 0.6, wrist: [-1.5, 0.1], lean: 0.12, twist: 0.45 } };
const GUARD = { armR: [0.6, 0.12], foreR: 1.15, wrist: [0, 0], armL: [-0.75, 0.5], foreL: 1.1 };
/** facing: true for the man you look at, whose right hand is on your left. */
export function poseFor(m, time, phase, facing = false) {
  const own = (l) => (facing ? l[0] + { l: 'r', c: 'c', r: 'l' }[l[1]] : l);
  const a = m.act; if (m.open > 0) return { ...STANCE, armR: [0.5, 1.25], foreR: 0.4, armL: [0.5, 1.2], foreL: 0.5, lean: -0.32, twist: 0 };
  if (a?.k === 'cut') return { ...STANCE, armL: [-0.75, 0.5], foreL: 1.1, ...(a.t < a.draw ? DRAW : CUT)[own(a.line)] };
  if (a?.k === 'parry') return { ...STANCE, armL: [-0.75, 0.5], foreL: 1.1, ...PARRY[own(a.line)] };
  if (m.lag > 0.15) return { ...STANCE, ...GUARD, lean: -0.22, armR: [0.2, 0.5] };
  if (m.breath < BOUT.low) { const h = Math.sin(time * 7 + phase), k = 1 - m.breath / BOUT.low; return { ...STANCE, ...GUARD, dip: 0.14 + h * 0.03, lean: 0.12 + 0.12 * k + h * 0.05, nod: 0.12, armR: [0.42 - 0.3 * k, 0.12], foreR: 0.75, armL: [0.25, 0.25], foreL: 0.5 }; } // blown: his shoulders heave and the point drops
  return { ...STANCE, ...GUARD, dip: 0.1 + Math.sin(time * 3.4 + phase) * 0.025, armR: [0.6 + Math.sin(time * 2.1 + phase) * 0.06, 0.12] };
}
/** Two figures along a line. Put group where the fight is; they fight along its x axis, yours on the left. Seen from behind yours, left and right are the player's own. */
export function makeDuel(mine = 'captain', his = 'rival') {
  const group = new THREE.Group(), me = makeFigure(mine, 1.25), foe = makeFigure(his, 1.25), dropped = cutlass(); me.hold(cutlass()); foe.hold(cutlass()); me.group.rotation.y = -Math.PI / 2; foe.group.rotation.y = Math.PI / 2; dropped.visible = false; dropped.rotation.set(0, 0.6, Math.PI / 2); group.add(me.group, foe.group, dropped); group.visible = false;
  const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); glint.visible = false; group.add(glint); const tip = new THREE.Vector3(); let push = 0, yielded = 0;
  return { group, me, foe, tip, get push() { return push; }, start() { yielded = 0; dropped.visible = false; foe.hold(cutlass()); me.hold(cutlass()); },
    update(b, time, dt) {
      if (!b) return; push += (b.at - push) * Math.min(1, dt * 9); const reach = (m) => (m.act?.k === 'cut' && m.act.t >= m.act.draw ? 0.32 : 0); // half the gap between them
      me.group.position.set(push - 0.98 + reach(b.me), 0, 0); foe.group.position.set(push + 0.98 - reach(b.foe), 0, 0);
      const brisk = (m) => (m.act?.k === 'cut' && m.act.t >= m.act.draw ? 34 : 15);
      if (b.over) { const l = b.over === 'won' ? foe : me, w = l === foe ? me : foe, side = l === foe ? 1 : -1; if (!yielded) { yielded = 1; l.hold(null); dropped.visible = true; dropped.position.set(push + side * 0.3, 0.06, 0.6); } l.to({ dip: 0.36, legR: 1.35, kneeR: 1.4, legL: -0.1, kneeL: 1.5, armR: [2.3, 0.5], foreR: 0.7, armL: [2.3, 0.5], foreL: 0.7, nod: 0.2 }, dt, 7); w.to({ armR: [1.45, 0.05], foreR: 0.15, armL: [0.1, 0.6], foreL: 1.7, legR: 0.15, legL: -0.15 }, dt, 7); glint.visible = false; return; }
      me.to(poseFor(b.me, time, 0), dt, brisk(b.me)); foe.to(poseFor(b.foe, time, 2, true), dt, brisk(b.foe));
      const a = b.foe.act, show = a?.k === 'cut' && a.t < a.draw && a.t > a.draw * 0.25; glint.visible = show; if (show) { group.updateMatrixWorld(); foe.J.handR.localToWorld(tip.set(0, -1.0, 0)); group.worldToLocal(tip); glint.position.copy(tip); glint.scale.setScalar(0.7 + Math.sin(time * 40) * 0.35); glint.rotation.y = time * 9; }
    },
    /** Where blades meet, in the world. */
    cross(line) { return group.localToWorld(tip.set(push, isHigh(line) ? 2.1 : 1.15, sideOf(line) * 0.35)); } };
}
