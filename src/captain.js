// Boarding through the captain's own eyes: leap across, cut your way aft along her deck, and face her captain.
import { few } from './types.js';
import * as THREE from 'three';
import { cutlass, makeFigure } from './figure.js';
import { ink } from './land.js';
import { clamp, wrap180 } from './sailing.js';
import { BOUT, newBout, stepBout } from './swords.js';
import { poseFor } from './duel.js';
const EYE = 2.02, SIZE = 0.3, APART = 2.15, rad = Math.PI / 180, V = (x, y, z) => new THREE.Vector3(x, y, z);
const ARM = { // where the sword hand is and where the blade points, as you see it: x right, y up, -z ahead
  idle: [[0.4, -0.4, -0.95], [-0.32, 0.78, -0.55]], lag: [[0.62, -0.55, -0.8], [0.5, 0.35, -0.7]],
  hr: [[[0.5, 0.24, -0.75], [0.45, 0.85, 0.3]], [[0.0, -0.12, -1.25], [-0.35, -0.12, -1]], [[0.55, -0.12, -0.95], [0.18, 0.97, -0.15]]],
  hc: [[[0.24, 0.3, -0.75], [0.02, 0.9, 0.42]], [[0.12, -0.14, -1.3], [-0.05, -0.1, -1]], [[0.42, 0.2, -0.95], [-1, 0.12, -0.1]]],
  hl: [[[-0.28, 0.2, -0.8], [-0.5, 0.85, 0.25]], [[0.25, -0.12, -1.25], [0.35, -0.1, -1]], [[-0.3, -0.12, -0.95], [-0.18, 0.97, -0.15]]],
  lr: [[[0.66, -0.5, -0.75], [0.7, -0.1, -0.6]], [[-0.1, -0.42, -1.25], [-0.65, -0.12, -0.8]], [[0.55, -0.12, -0.95], [0.22, -0.95, -0.2]]],
  lc: [[[0.42, -0.5, -0.6], [-0.06, 0.12, -1]], [[0.05, -0.36, -1.42], [-0.05, 0.02, -1]], [[0.42, -0.42, -0.95], [-1, -0.06, -0.12]]],
  ll: [[[-0.3, -0.45, -0.8], [-0.75, -0.15, -0.6]], [[0.3, -0.42, -1.25], [0.6, -0.12, -0.8]], [[-0.3, -0.12, -0.95], [-0.22, -0.95, -0.2]]],
};
export function makeCaptain(camera, hers) {
  const pool = ['sailor', 'mate', { shirt: 0xe9dcc0, legs: 0x4a4038, sash: 0xb0302a, skin: 0xa8693f, hair: 0x17100c, hat: 'bandana', cloth: 0xd9a63a, beard: true }].map((d) => makeFigure(d, 1.25)), chief = makeFigure('rival', 1.25);
  for (const f of [...pool, chief]) { f.hold(cutlass()); f.group.visible = false; hers.body.add(f.group); }
  const arm = new THREE.Group(), blade = cutlass(), sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 1, 9), ink(0x2b3f58)), cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 9), ink(0xcfa23e)), fist = new THREE.Mesh(new THREE.SphereGeometry(0.075, 9, 7), ink(0xc98d62)); blade.scale.setScalar(0.8); arm.add(blade, sleeve, cuff, fist); arm.visible = false; camera.add(arm); for (const o of [blade, sleeve, cuff, fist]) o.castShadow = false;
  const hand = V(...ARM.idle[0]), point = V(...ARM.idle[1]).normalize(), DOWN = V(0, -1, 0), UP = V(0, 1, 0), elbow = V(0.62, -0.95, -0.35), a = V(), b = V();
  const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); glint.visible = false; hers.body.add(glint);
  const C = { on: false, out: false, x: 0, z: 0, yaw: 0, pitch: 0, nerve: 100, t: 0, side: 1, opp: null, rest: 0, bob: 0, up: 0, ax: 0, az: 0, looked: 0, swing: null };
  const blocked = (x, z, him = -1) => { // the rail, the guns, the mast, the companion and her people
    const w = hers.beam(z); if (Math.abs(x) > w - 0.35 || z < 1.35 - hers.G.END || z > hers.G.END - 1.15) return true;
    for (const [sx, sz, a, b] of hers.solids) if (Math.abs(x - sx) < a + SIZE * 0.6 && Math.abs(z - sz) < b + SIZE * 0.8) return true;
    for (const g of hers.G.T.places) if (Math.abs(x) > w - 0.95 && Math.abs(z - g) < 0.25 + SIZE) return true;
    return hers.hands.some((h, i) => !h.userData.down && !(C.opp?.i === i) && i !== him && h.visible && Math.hypot(h.position.x - x, h.position.z - z) < 0.75);
  };
  const go = (dx, dz) => { const free = !blocked(C.x + dx, C.z + dz), stuck = blocked(C.x, C.z); if (free || stuck) { C.x += dx; C.z += dz; return; } if (!blocked(C.x + dx, C.z)) C.x += dx; else if (!blocked(C.x, C.z + dz)) C.z += dz; };
  const floor = (x, z) => hers.onDeck(z) + (hers.steps.some(([sx, sz, a, b]) => Math.abs(x - sx) < a && Math.abs(z - sz) < b) ? 0.3 : 0), away = () => 2.2 + 3.2 * hers.G.W; // how far off he stands before he leaps
  const release = () => { const o = C.opp; if (!o) return; o.fig.group.visible = false; const h = hers.hands[o.i]; h.userData.busy = false; h.visible = true; C.opp = null; };
  const meet = (i, bout, fig) => { const h = hers.hands[i]; C.opp = { i, bout, fig, x: h.position.x, z: h.position.z, chief: i === 0 }; h.visible = false; h.userData.busy = true; fig.group.visible = true; fig.hold(cutlass()); };
  /** His sword arm, as he sees it. m: his side of the bout. */
  function wield(m, swing, time, dt, bob = 0) {
      let T = ARM.idle, rate = 13;
      { const x = m ? m.act : swing; if (x?.k === 'cut') { T = ARM[x.line][x.t < x.draw ? 0 : 1]; if (x.t >= x.draw) rate = 38; } else if (x?.k === 'parry') { T = ARM[x.line][2]; rate = 24; } else if (m?.lag > 0.12) T = ARM.lag; }
      const e = 1 - Math.exp(-dt * rate); hand.lerp(a.set(...T[0]), e); point.lerp(b.set(...T[1]).normalize(), e).normalize(); const sway = Math.sin(bob) * 0.02 + Math.sin(time * 1.7) * 0.008;
      blade.position.copy(hand).y += sway; blade.quaternion.setFromUnitVectors(DOWN, point); fist.position.copy(blade.position); a.subVectors(elbow, blade.position); const len = a.length(); a.divideScalar(len); sleeve.position.copy(blade.position).addScaledVector(a, len / 2 + 0.06); sleeve.scale.y = len; sleeve.quaternion.setFromUnitVectors(UP, a.negate()); cuff.position.copy(blade.position).addScaledVector(a, -0.12); cuff.quaternion.copy(sleeve.quaternion); frill.position.copy(blade.position).addScaledVector(a, -0.03); frill.quaternion.copy(sleeve.quaternion);
  }
  const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.07, 9), ink(0xfaf5e6)); frill.visible = false; frill.castShadow = false; arm.add(frill);
  return { C, arm, chief, blocked, wield,
    /** His sleeve, in whatever he is wearing. */
    dress(L) { sleeve.material.color.set(L.coat ?? L.shirt); cuff.visible = !!L.coat; cuff.material.color.set(L.trim ?? L.shirt); frill.visible = !!L.lace; },
    /** True for anyone who stands in your way of seeing: too close, or between you and the man you are fighting. */
    hides(x, z) { const d = Math.hypot(x - C.x, z - C.z); if (d < 1.25) return true; const o = C.opp; if (!o) return false; const dx = o.x - C.x, dz = o.z - C.z, l = Math.hypot(dx, dz) || 1, t = ((x - C.x) * dx + (z - C.z) * dz) / l; return t > 0 && t < l + 0.5 && Math.abs((x - C.x) * dz - (z - C.z) * dx) / l < 1.05; },
    start(side) { Object.assign(C, { on: true, out: false, x: side * away(), z: hers.G.D.leap, yaw: side * -90, pitch: -8, nerve: 100, t: 0, side, opp: null, rest: 1.6, up: floor(side * 2, hers.G.D.leap) }); arm.visible = true; },
    stop(out = false) { release(); chief.group.visible = false; C.on = false; C.out ||= out; arm.visible = glint.visible = false; hers.hands.forEach((h) => { if (!h.userData.down) h.visible = true; }); },
    look(dx, dy) { if (C.opp?.bout) return; C.looked = 1.6; C.yaw = wrap180(C.yaw + dx); C.pitch = clamp(C.pitch - dy, -60, 45); },
    get bout() { return C.opp?.bout ?? null; },
    /** A stroke before anyone has reached you: it cuts the air, unless a man is all but on you. */
    swing(line) { if (!C.on || C.opp?.bout || C.swing || C.t < 1.05) return false; C.swing = { k: 'cut', line, t: 0, draw: BOUT.draw }; return true; },
    /** One step. want: {ahead, side}. With no mouse about he turns by himself to face the nearest of them. Returns events: met, felled, beaten, chief, and those of the sword fight. */
    step(want, ship, foe, skill, rng, dt) {
      const out = []; if (!C.on) return out; C.t += dt; const L = C.t / 1.05;
      if (L < 1) { C.x = C.side * (away() + (hers.beam(C.z) - 0.75 - away()) * L); return out; } // the leap
      if (C.swing && (C.swing.t += dt) > C.swing.draw + 0.35) C.swing = null; C.looked = Math.max(0, C.looked - dt);
      const o = C.opp;
      if (o?.bout) {
        const B = o.bout, chief1 = o.chief, was = B.at; if (!chief1) for (const e of stepBout(B, rng, dt)) out.push(e);
        const d = clamp(B.at - (o.at ?? 0), -dt * 3, dt * 3); o.at = (o.at ?? 0) + d; go(C.ax * d * 0.5, C.az * d * 0.5); // ground won and lost
        if (!B.over && (want.ahead || want.side)) { // press him, give ground, or circle him
          const v = dt * (want.ahead < 0 ? 1.5 : 1.15), dx = (C.ax * want.ahead - C.az * want.side) * v, dz = (C.az * want.ahead + C.ax * want.side) * v, wall = want.ahead > 0 && blocked(o.x + C.ax * 0.3, o.z + C.az * 0.3, o.i); if (!wall) go(dx, dz); C.bob += dt * 6;
          if (want.side && !want.ahead) { const ex = o.x - C.x, ez = o.z - C.z, l = Math.hypot(ex, ez) || 1; C.ax = ex / l; C.az = ez / l; } }
        const face = Math.atan2(o.x - C.x, -(o.z - C.z)) / rad; C.yaw = wrap180(C.yaw + wrap180(face - C.yaw) * Math.min(1, dt * 7)); C.pitch += (-7 - C.pitch) * Math.min(1, dt * 5); const e = Math.min(1, dt * 8); o.x += (C.x + C.ax * APART - o.x) * e; o.z += (C.z + C.az * APART - o.z) * e;
        if (!chief1 && B.over) {
          if (B.over === 'won') { const h = hers.hands[o.i]; C.nerve = Math.min(100, B.me.nerve + 12); release(); h.userData.down = { t: 0, over: false, side: 1, wet: false }; h.userData.fell = [o.x, hers.onDeck(o.z), o.z]; foe.crew = Math.max(0, foe.crew - few(foe, 7)); ship.morale = Math.min(100, ship.morale + 3); C.rest = 1.1; out.push({ type: 'felled' }); }
          else { ship.crew = Math.max(0, ship.crew - 8); ship.morale = Math.max(0, ship.morale - 12); out.push({ type: 'beaten' }); }
        } return out;
      }
      { // face the nearest man still standing, or else her captain
        let t = o, far = 1e9; if (!t) hers.hands.forEach((h, i) => { if (h.userData.down || (!i && foe.struck)) return; const d = Math.hypot(h.position.x - C.x, h.position.z - C.z) + (i ? 0 : 1); if (d < far) { far = d; t = h.position; } }); if (t && !C.looked) { C.yaw = wrap180(C.yaw + clamp(wrap180(Math.atan2(t.x - C.x, C.z - t.z) / rad - C.yaw) * 5, -170, 170) * dt); C.pitch += (-8 - C.pitch) * Math.min(1, dt * 3); } }
      const s = Math.sin(C.yaw * rad), c = Math.cos(C.yaw * rad), l = Math.hypot(want.ahead, want.side) || 1, v = 2.7 * dt / l;
      if (want.ahead || want.side) { go((s * want.ahead + c * want.side) * v, (-c * want.ahead + s * want.side) * v); C.bob += dt * 9; }
      if (o) { // a hand coming at you
        const dx = C.x - o.x, dz = C.z - o.z, d = Math.hypot(dx, dz) || 1, q = Math.min(d - APART, dt * 2.1); o.x += dx / d * q; o.z += dz / d * q;
        if (hers.hands[o.i].userData.down) { release(); } else if (d < APART + 0.12) { C.ax = -dx / d; C.az = -dz / d; o.bout = newBout(Math.max(0, skill - 1), 26); o.bout.foeRest = 0.7; o.bout.me.nerve = C.nerve; if (C.swing && C.swing.t < C.swing.draw) o.bout.me.act = C.swing; C.swing = null; out.push({ type: 'met' }); }
        return out;
      }
      if ((C.rest -= dt) > 0 || foe.struck) return out;
      const k = hers.hands[0], kd = Math.hypot(k.position.x - C.x, k.position.z - C.z);
      if (!k.userData.down && kd < 3) { C.ax = (k.position.x - C.x) / kd; C.az = (k.position.z - C.z) / kd; out.push({ type: 'chief' }); return out; }
      let best = -1, near = 4.2; hers.hands.forEach((h, i) => { if (!i || h.userData.down) return; const d = Math.hypot(h.position.x - C.x, h.position.z - C.z); if (d < near) { near = d; best = i; } }); if (best > 0) meet(best, null, pool[best % 3]);
      return out;
    },
    duel(bout) { meet(0, bout, chief); bout.me.nerve = Math.max(45, C.nerve); },
    /** Put the camera at his eyes and move his sword arm. */
    draw(time, dt, heading) {
      const leap = Math.min(1, C.t / 1.05), y0 = floor(clamp(C.x, -2, 2), C.z); C.up += (y0 - C.up) * Math.min(1, dt * 10); const y = C.up + EYE + Math.sin(leap * Math.PI) * 1.5 + Math.abs(Math.sin(C.bob)) * 0.05; hers.group.updateMatrixWorld(); camera.position.copy(hers.body.localToWorld(a.set(C.x, y, C.z)));
      const q = (heading + C.yaw) * rad, p = C.pitch * rad; camera.lookAt(b.set(camera.position.x + Math.sin(q) * Math.cos(p), camera.position.y + Math.sin(p), camera.position.z - Math.cos(q) * Math.cos(p))); camera.updateMatrixWorld();
      const o = C.opp, B = o?.bout; wield(B?.me, C.swing, time, dt, C.bob);
      if (o) { const g = o.fig.group, dx = C.x - o.x, dz = C.z - o.z, d = Math.hypot(dx, dz) || 1, cut = B?.foe.act?.k === 'cut' && B.foe.act.t >= B.foe.act.draw ? 0.45 : 0; g.position.set(o.x + dx / d * cut, hers.onDeck(o.z), o.z + dz / d * cut); g.rotation.y = Math.atan2(-dx, -dz);
        if (!B) o.fig.walk(2.1, dt, { armR: [0.6, 0.2], foreR: 1.2 }); else if (B.over === 'won') { o.fig.hold(null); o.fig.to({ dip: 0.36, legR: 1.35, kneeR: 1.4, legL: -0.1, kneeL: 1.5, armR: [2.3, 0.5], foreR: 0.7, armL: [2.3, 0.5], foreL: 0.7, nod: 0.2 }, dt, 7); } else o.fig.to(poseFor(B.foe, time, 2, true), dt, cut ? 34 : 15); }
      const f = B?.foe.act; glint.visible = f?.k === 'cut' && f.t < f.draw && f.t > f.draw * 0.25; if (glint.visible) { hers.group.updateMatrixWorld(); hers.body.worldToLocal(o.fig.J.handR.localToWorld(glint.position.set(0, -1.05, 0))); glint.rotation.y = time * 9; glint.scale.setScalar(0.8 + Math.sin(time * 40) * 0.3); }
      hers.hands.forEach((h, i) => { if (!h.userData.down && o?.i !== i) h.visible = !this.hides(h.position.x, h.position.z); });
    } };
}
export { BOUT };
