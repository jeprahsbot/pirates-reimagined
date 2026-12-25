// The march through a town: your people behind you, the militia drawn up in the street, and a flag over each stand. The numbers are in towns.js.
import * as THREE from 'three';
import { cutlass, makeFigure } from './figure.js';
import { shore } from './land.js';
import { painter } from './painter.js';
import { ink } from './land.js';
const SPAN = 8.5, ROW = 8;
/** The clearest, flattest bit of ground near a point, with room to swing a blade. */
function open(ashore, x, z, far = 14, not = []) {
  let best = null; for (let r = 0; r <= far; r += 2) for (let a = 0; a < 16; a++) { const u = x + Math.sin(a * Math.PI / 8) * r, v = z + Math.cos(a * Math.PI / 8) * r; if (shore(u, v) < 4 || not.some((q) => Math.hypot(q.x - u, q.z - v) < 13)) continue; const y = ashore.ground(u, v).y; let bad = r * 0.12; for (let k = 0; k < 16; k++) for (const d of [2, 4]) { const p = u + Math.sin(k * Math.PI / 8) * d, q = v + Math.cos(k * Math.PI / 8) * d; if (!ashore.free(p, q)) bad += d === 2 ? 3 : 1; bad += Math.abs(ashore.ground(p, q).y - y) * 0.3; } if (!best || bad < best.bad) best = { x: u, z: v, y, bad }; if (!r) break; }
  return best;
}
export function standsOf(h) {
  const { port, ashore } = h, L = port.layout, a = open(ashore, port.start - 15, port.z, 8), end = port.house ?? (L.square ? { x: port.start + L.square[0], z: port.z + L.square[1] } : h.ring ?? { x: port.start - 40, z: port.z - 30 * port.side }), c = open(ashore, end.x, end.z, 16, a ? [a] : []), l = [a, c].filter(Boolean); if (l.length < 2) return l;
  const b = open(ashore, (a.x + c.x) / 2, (a.z + c.z) / 2, 12, l); if (b) l.splice(1, 0, b); return l;
}
/** flag: a colour, or a painted cloth. numbers: men at each stand. */
export function makeMarch(h, numbers, colour) {
  const g = new THREE.Group(), at = standsOf(h), n = at.length, share = n === 3 ? numbers : n === 2 ? [numbers[0] + Math.floor(numbers[1] / 2), numbers[2] + Math.ceil(numbers[1] / 2)] : [numbers.reduce((a, b) => a + b, 0)], trail = [], mates = Array.from({ length: ROW }, (_, i) => { const f = makeFigure(i % 3 === 2 ? 'mate' : i % 3 ? 'sailor' : 'bruiser', 1.2); f.hold(cutlass()); g.add(f.group); return { f, x: 0, z: 0, face: 0 }; });
  const stands = at.map((p, i) => { const q = painter(); q.tube(0.09, 0.07, 7.5, 0, 0, 0, 0x4a3020, 6); const pole = q.mesh(), cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), ink(colour, { side: THREE.DoubleSide })), arm = new THREE.Group(); cloth.position.x = 1.35; arm.position.y = 6.6; arm.add(cloth); pole.add(arm); g.add(pole); const row = Array.from({ length: Math.min(ROW, Math.ceil(share[i] / 3)) }, () => { const f = makeFigure('soldier', 1.2); f.hold(cutlass()); g.add(f.group); return { f, x: 0, z: 0, face: 0, run: 0 }; }); return { ...p, n: share[i], first: share[i], row, pole, arm, cloth, broken: false, fired: false, gone: 0 }; });
  stands.forEach((s, i) => { const from = i ? stands[i - 1] : { x: h.port.start, z: h.port.z }, l = Math.hypot(s.x - from.x, s.z - from.z) || 1; const way = Math.atan2(s.z - from.z, s.x - from.x), seen = (a) => { const u = Math.cos(a), v = Math.sin(a); let bad = 0; for (const k of [0.4, 0.6, 0.8, 1, 1.15]) if (!h.ashore.free(s.x + (-4.6 * u - 3.1 * v) * k, s.z + (-4.6 * v + 3.1 * u) * k)) bad++; return bad; }; let turn = way, best = 99; for (const q of [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150, 180]) { const a = way + q * Math.PI / 180, b = seen(a) * 10 + Math.abs(q) / 60; if (b < best) { best = b; turn = a; } } // so that no wall comes between you and the fight
    s.dx = Math.cos(turn); s.dz = Math.sin(turn); s.pole.position.set(s.x + s.dx * 5, h.ashore.ground(s.x + s.dx * 5, s.z + s.dz * 5).y, s.z + s.dz * 5); s.row.forEach((m, k) => { const w = (k - (s.row.length - 1) / 2) * 1.15; m.x = s.x + s.dx * 3.2 - s.dz * w; m.z = s.z + s.dz * 3.2 + s.dx * w; m.face = Math.atan2(-s.dx, s.dz); }); });
  const put = (m) => { m.f.group.position.set(m.x, h.ashore.ground(m.x, m.z).y, m.z); m.f.group.rotation.y = -m.face; }, go = (m, x, z, top, dt) => { const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), v = d < 0.3 ? 0 : Math.min(top, d * 3); if (v) { m.x += dx / d * v * dt; m.z += dz / d * v * dt; m.face = Math.atan2(dx, -dz); } return v; };
  return { group: g, stands, get next() { return stands.find((s) => !s.broken) ?? null; }, near: SPAN,
    start(x, z) { trail.length = 0; for (let i = 0; i < 40; i++) trail.push([x + i * 0.4, z]); mates.forEach((m, i) => { m.x = x + 1.5 + i * 0.8; m.z = z + (i % 2 ? 1 : -1); }); },
    /** W: where the captain is. fight: the stand being fought over, or nothing. men: how many of yours are left. */
    update(W, men, fight, time, dt) {
      if (Math.hypot(W.x - trail[0][0], W.z - trail[0][1]) > 0.4) { trail.unshift([W.x, W.z]); trail.length = 40; }
      mates.forEach((m, i) => { m.f.group.visible = i < Math.ceil(men / 5); let v; if (fight) { const w = (i - (ROW - 1) / 2) * 1.2 + (i < ROW / 2 ? -1 : 1), p = fight.x + fight.dx * 0.6 - fight.dz * w, q = fight.z + fight.dz * 0.6 + fight.dx * w; v = go(m, p, q, 5, dt); if (!v) m.face = Math.atan2(fight.dx, -fight.dz); } else { const k = Math.min(38, 5 + (i >> 1) * 6), t = trail[k], q = trail[k + 1], l = Math.hypot(t[0] - q[0], t[1] - q[1]) || 1, e = i % 2 ? 1.5 : -1.5, x = t[0] - (t[1] - q[1]) / l * e, z = t[1] + (t[0] - q[0]) / l * e, ok = h.ashore.free(x, z); v = go(m, ok ? x : t[0], ok ? z : t[1], 6, dt); } put(m); if (fight && !v) { const s = Math.sin(time * 6 + i * 2.1); m.f.to({ armR: [1.3 + s * 0.8, 0.1], foreR: 0.6 - s * 0.4, lean: 0.15 + s * 0.08, legR: 0.35, legL: -0.3 }, dt, 12); } else m.f.walk(v, dt); });
      for (const s of stands) { s.arm.rotation.y = 0.6 + Math.sin(time * 1.3) * 0.2; if (s.broken) { s.gone += dt; for (const m of s.row) { if (s.gone > 4) { m.f.group.visible = false; continue; } m.x += s.dx * 5.5 * dt + (m.run - 0.5) * 3 * dt; m.z += s.dz * 5.5 * dt; m.face = Math.atan2(s.dx, -s.dz); put(m); m.f.walk(5.5, dt); } continue; }
        s.row.forEach((m, i) => { m.f.group.visible = i < Math.ceil(s.n / 3); put(m); const q = Math.sin(time * 6.4 + i * 1.7); if (fight === s) m.f.to({ armR: [1.2 + q * 0.8, 0.1], foreR: 0.7 - q * 0.4, lean: 0.12 + q * 0.08, legR: 0.35, legL: -0.3 }, dt, 12); else m.f.to({ armR: [1.35, 0.05], foreR: 0.1, armL: [1.2, -0.3], foreL: 0.3 }, dt, 6); }); }
    },
    fall(s) { s.broken = true; s.cloth.material.color.set(0x1c1714); s.row.forEach((m, i) => { m.run = i / s.row.length; }); },
    /** Back down the street, out of reach. */
    back(s) { const p = trail[Math.min(39, 34)], far = Math.hypot(p[0] - s.x, p[1] - s.z) > SPAN + 2; return far ? { x: p[0], z: p[1] } : { x: h.port.start + 4, z: h.port.z }; },
  };
}
