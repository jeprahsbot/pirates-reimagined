// The small boats of a harbour: rowed between the jetty and the ships at anchor, and out of your way. Looks only.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ink } from './land.js';
import { TWEAKS } from './tweaks.js';
import { beside, rowable } from './roads.js';
const rad = Math.PI / 180, mat = ink(0xffffff, { vertexColors: true }), tint = (g, hex) => { const c = new THREE.Color(hex), q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
function build(hull, shirts, load) {
  const p = [], add = (g, hex, x, y, z) => p.push(tint(g.translate(x, y, z), hex)), W = 1.15, L = 3.4;
  add(new THREE.CylinderGeometry(W, W * 0.62, 0.95, 12, 1, false).scale(1, 1, L / W), hull, 0, 0.32, 0); add(new THREE.CylinderGeometry(W * 0.86, W * 0.86, 0.06, 12).scale(1, 1, L / W), 0x6b4a2c, 0, 0.8, 0); add(new THREE.TorusGeometry(W, 0.07, 5, 14).rotateX(Math.PI / 2).scale(1, 1, L / W), 0xd9b77a, 0, 0.82, 0);
  shirts.forEach((hex, i) => { const z = -1.5 + i * 1.45; add(new THREE.CylinderGeometry(0.24, 0.3, 0.85, 7), hex, 0, 1.3, z); add(new THREE.SphereGeometry(0.22, 7, 5), 0xc98d62, 0, 1.92, z); add(new THREE.SphereGeometry(0.235, 7, 4, 0, 7, 0, 1.5), i % 2 ? 0xb0302a : 0x2f4f6a, 0, 1.98, z); }); if (load) for (const [x, z] of [[0.3, 2.35], [-0.35, 2.2]]) add(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 8), 0x8a5a30, x, 1.2, z);
  const g = new THREE.Group(), m = new THREE.Mesh(mergeGeometries(p), mat); m.castShadow = true; g.add(m); const oars = [-1, 1].map((s) => { const o = new THREE.Mesh(mergeGeometries(shirts.map((_, i) => tint(new THREE.BoxGeometry(3, 0.07, 0.12).translate(s * 2.1, 0, -1.7 + i * 1.45), 0xd2ab6c))), mat); o.position.y = 1.0; g.add(o); return { o, s }; }); return { g, oars };
}
/** world: { shore, heightAt }. Boats belong to one harbour at a time. */
export function makeBoats(scene, { heightAt }) {
  const kinds = [[0x3f6f8a, [0xe9dcc0, 0xb0382c, 0xe9dcc0], false], [0x8a3a2a, [0x4a6a4a, 0xe9dcc0], true], [0xd9c79a, [0x33475a, 0x33475a, 0x33475a], false], [0x5c7a4a, [0xe9dcc0, 0x8a6a3a], true], [0x4a3524, [0xb0382c, 0xe9dcc0, 0x33475a], false]], pool = []; let live = [], home = null, gig = null, mine = null; /* gig: your own boat, taking you ashore or bringing you off */
  const near = (b, ships, shore) => { const l = ships.filter((s) => s.anchored && !s.gone && s.mind?.calm); for (let i = 0; i < 6; i++) { const back = b.at !== home && Math.random() < 0.55, s = back ? null : l[Math.floor(Math.random() * l.length)]; if (!back && !s) return; const to = back ? home : beside(s, Math.random() < 0.5 ? 1 : -1); if (Math.hypot(to.x - b.x, to.z - b.z) > 20 && rowable(b, to, ships, shore, [s, b.at])) { b.to = to; b.goal = back ? home : s; return; } } };
  return { get live() { return live; },
    /** Your own boat, going from one place towards another, or null to put it away. */
    row(from, to, gone, dt) { if (!from) { if (mine) mine.g.visible = false; gig = null; return; } mine ??= build(0x3a5a48, [0xe9dcc0, 0x33475a, 0xe9dcc0], false); if (!mine.g.parent) scene.add(mine.g); const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz) || 1, k = Math.min(gone, d); gig ??= { m: mine, beat: 0 }; Object.assign(gig, { x: from.x + dx / d * k, z: from.z + dz / d * k, head: Math.atan2(dx, -dz) / rad, v: 1, beat: gig.beat + dt * 3 }); },
    clear() { for (const b of live) { b.m.g.visible = false; pool.push(b.m); } live = []; home = null; },
    /** Boats for a harbour: n of them, beginning wherever they happen to be. */
    fill(n, berth, shore, ships) { this.clear(); for (const [dx, dz] of [[-4, 34], [-4, -34], [18, 40], [18, -40], [40, 30]]) if (shore(berth.x + dx, berth.z + dz) < -3) { home = { x: berth.x + dx, z: berth.z + dz }; break; } if (!home) return; for (let i = 0; i < n; i++) { const m = pool.shift() ?? build(...kinds[(live.length + i) % kinds.length]); if (!m.g.parent) scene.add(m.g); m.g.visible = true; const b = { m, x: home.x, z: home.z, head: 90, at: home, to: null, goal: null, wait: i * 7, v: 0, beat: i }; if (i % 3) for (const s of ships.slice(i).filter((q) => q.anchored && !q.gone)) { const p = beside(s, i % 2 ? 1 : -1); if (rowable(home, p, ships, shore, [s])) { const k = i % 3 === 1 ? 1 : 0.55; Object.assign(b, { x: home.x + (p.x - home.x) * k, z: home.z + (p.z - home.z) * k }, k < 1 ? { to: p, goal: s } : { at: s }); break; } } live.push(b); } },
    step(dt, ships, you, shore) {
      const T = TWEAKS.harbour.boats; for (const b of live) {
        if (!b.to) { b.v = Math.max(0, b.v - dt); if ((b.wait -= dt) <= 0) { near(b, ships, shore); b.wait = 5; } continue; } const dx = b.to.x - b.x, dz = b.to.z - b.z, d = Math.hypot(dx, dz); if (d < 1.5) { b.at = b.goal; b.to = null; b.wait = T.wait[0] + Math.random() * (T.wait[1] - T.wait[0]); continue; }
        let a = Math.atan2(dx, -dz) / rad, want = d < 12 ? T.speed * 0.5 : T.speed; const ux = b.x - you.x, uz = b.z - you.z, u = Math.hypot(ux, uz); if (u < 34 && !you.moored) { a = Math.atan2(ux, -uz) / rad; want = T.speed * 1.7; if (shore(b.x + ux / u * 8, b.z + uz / u * 8) > -2) want = 0; } /* out of the way of a ship under sail */
        const o = ((a - b.head) % 360 + 540) % 360 - 180; b.head += Math.max(-50 * dt, Math.min(50 * dt, o)); b.v += (want * (Math.abs(o) > 60 ? 0.3 : 1) - b.v) * Math.min(1, dt * 1.5); b.x += Math.sin(b.head * rad) * b.v * dt; b.z -= Math.cos(b.head * rad) * b.v * dt; b.beat += dt * (0.6 + b.v * 0.9);
      }
    },
    draw(show, time) { for (const b of gig ? [...live, gig] : live) { const { g, oars } = b.m; g.visible = show; if (!show) continue; g.position.set(b.x, heightAt(b.x, b.z) - 0.05, b.z); g.rotation.set(Math.sin(time * 1.1 + b.beat) * 0.03, -b.head * rad, Math.sin(time * 1.4 + b.x) * 0.04); const k = Math.min(1, b.v); for (const { o, s } of oars) { o.rotation.set(0, s * Math.sin(b.beat * 2) * 0.45 * k, -s * (0.12 + 0.14 * Math.max(0, Math.cos(b.beat * 2)) * k)); } } } };
}
