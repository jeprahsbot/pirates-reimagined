// Smoke, splashes, splinters and shot in flight.
import { onLook } from './lookbook.js';
import * as THREE from 'three';
import { ink } from './land.js';
const MAX = 260, BALLS = 200, LINKS = 160, rad = Math.PI / 180, hide = new THREE.Matrix4().makeScale(0, 0, 0);
const axis = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), q2 = new THREE.Quaternion(), twist = new THREE.Quaternion().setFromAxisAngle(X, Math.PI / 2);
export function makeEffects() {
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), ink(0xffffff), MAX), balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial({ color: 0x14100e }), BALLS), links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.24, 0.075, 5, 8), balls.material, LINKS), group = new THREE.Group();
  // in the new look a puff thins out towards its edges, unevenly, so that a few of them make one cloud
  puffs.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (lbFresh > 0.5) { float face = abs(dot(normalize(normal), normalize(vViewPosition))), n = lbn(vLW * 0.9) * 0.6 + lbn(vLW * 2.6) * 0.4; gl_FragColor.a = smoothstep(0.15, 0.95, face * (0.55 + 0.75 * n)) * 0.72; }'); };
  onLook((fresh) => { puffs.material.transparent = fresh; puffs.material.depthWrite = !fresh; puffs.material.needsUpdate = true; });
  for (const m of [puffs, balls, links]) { m.frustumCulled = false; group.add(m); } for (let i = 0; i < BALLS; i++) balls.setMatrixAt(i, hide); for (let i = 0; i < LINKS; i++) links.setMatrixAt(i, hide);
  const list = Array.from({ length: MAX }, () => ({ life: 0, max: 0 })); let next = 0; const c = new THREE.Color(), m = new THREE.Matrix4(), v = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Quaternion(), R = (a) => (Math.random() - 0.5) * 2 * a;
  for (let i = 0; i < MAX; i++) { puffs.setMatrixAt(i, hide); puffs.setColorAt(i, c.set(0xffffff)); }
  const add = (o) => { const i = next++ % MAX; list[i] = { life: 0, fall: 0, drift: 0, grow: 0, ...o }; puffs.setColorAt(i, c.set(o.color)); puffs.instanceColor.needsUpdate = true; };
  return { group, get flying() { return balls.count; }, // balls in the air
    muzzle(b) { const l = Math.hypot(b.vx, b.vz), x = b.vx / l, z = b.vz / l; add({ x: b.x + x * 1.5, y: b.y, z: b.z + z * 1.5, vx: x * 9, vy: 0, vz: z * 9, r: 1.0, max: 0.16, color: 0xffb03a }); for (let i = 0; i < 5; i++) add({ x: b.x + x * (1 + i * 1.3), y: b.y + 0.2, z: b.z + z * (1 + i * 1.3), vx: x * (9 - i) + R(1), vy: 0.8 + R(0.4), vz: z * (9 - i) + R(1), r: 0.9 + Math.random() * 0.5, grow: 0.7, drift: 1, max: 3.4 + Math.random() * 2.4, color: i % 2 ? 0xe9e6dc : 0xcfcdc6 }); },
    splash(x, y, z) { for (let i = 0; i < 6; i++) add({ x: x + R(0.6), y, z: z + R(0.6), vx: R(2.4), vy: 9 + Math.random() * 7, vz: R(2.4), r: 0.5 + Math.random() * 0.4, fall: 22, max: 1.1, color: 0xe4f7f5 }); },
    patter(x, y, z) { for (let i = 0; i < 8; i++) add({ x: x + R(4), y, z: z + R(4), vx: R(0.8), vy: 4 + Math.random() * 3, vz: R(0.8), r: 0.28, fall: 20, max: 0.7, color: 0xe4f7f5 }); },
    dust(x, y, z) { for (let i = 0; i < 4; i++) add({ x, y, z, vx: R(3), vy: 3, vz: R(3), r: 0.7, grow: 0.6, fall: 5, max: 1, color: 0xcdb27a }); },
    spark(x, y, z) { for (let i = 0; i < 5; i++) add({ x, y, z, vx: R(5), vy: 1 + Math.random() * 2, vz: R(5), r: 0.05, grow: 0, drift: 0, max: 0.22, color: 0xffe9a0 }); },
    pistol(x, y, z) { for (let i = 0; i < 2; i++) add({ x: x + R(0.4), y, z: z + R(0.4), vx: R(1.5), vy: 0.8, vz: R(1.5), r: 0.16, grow: 0.35, drift: 0.4, max: 0.8, color: 0xefe6d2 }); },
    smoulder(x, y, z) { add({ x: x + R(1), y, z: z + R(1), vx: 0, vy: 2.2, vz: 0, r: 0.5, grow: 0.55, drift: 0.5, max: 2.6, color: 0x6b655e }); },
    chips(x, y, z) { for (let i = 0; i < 7; i++) add({ x, y, z, vx: R(9), vy: 4 + Math.random() * 7, vz: R(9), r: 0.2 + Math.random() * 0.16, fall: 20, max: 1.1, color: i % 2 ? 0x8a5a30 : 0xd9a764 }); },
    step(dt, wind) {
      const d = (wind.from + 180) * rad, wx = Math.sin(d) * wind.now * 0.5, wz = -Math.cos(d) * wind.now * 0.5;
      list.forEach((p, i) => {
        if (p.life >= p.max) return; p.life += dt; const e = Math.min(1, dt * 1.6) * p.drift; p.vx += (wx - p.vx) * e; p.vz += (wz - p.vz) * e; p.vy -= p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        const k = p.life / p.max, r = k >= 1 ? 0 : (p.r + p.grow * p.life) * Math.min(1, (1 - k) * 2.2); puffs.setMatrixAt(i, m.compose(v.set(p.x, p.y, p.z), q, s.setScalar(r)));
      }); puffs.instanceMatrix.needsUpdate = true;
    },
    draw(shells, scale) {
      const big = Math.max(1, scale * 0.8), none = new THREE.Quaternion(); let n = 0, l = 0;
      const ball = (x, y, z, size) => { if (n < BALLS) balls.setMatrixAt(n++, m.compose(v.set(x, y, z), none, s.setScalar(size * big))); };
      for (const b of shells) {
        if (b.wait > 0) continue; const h = Math.hypot(b.vx, b.vz) || 1, px = -b.vz / h, pz = b.vx / h;
        if (b.shot === 'round') ball(b.x, b.y, b.z, 1);
        if (b.shot === 'grape') for (let i = 0; i < 9; i++) { // a tight bag of balls that opens as it flies
          const a = i * 2.4 + b.gun, w = (0.35 + b.age * 4.5) * Math.sqrt((i + 0.5) / 9), back = Math.sin(i * 5.1 + b.gun) * (0.5 + b.age * 4); ball(b.x + px * Math.cos(a) * w * big + b.vx / h * back, b.y + Math.sin(a) * w * 0.6 * big, b.z + pz * Math.cos(a) * w * big + b.vz / h * back, 0.5);
        }
        if (b.shot === 'chain') { // two balls whirling round each other on a chain
          const a = b.age * 15 + b.gun * 1.7, half = Math.min(1.7, 0.4 + b.age * 9) * big, ax = axis.set(px * Math.cos(a), Math.sin(a) * 0.55, pz * Math.cos(a)).normalize();
          for (const e of [-1, 1]) ball(b.x + ax.x * half * e, b.y + ax.y * half * e, b.z + ax.z * half * e, 0.95);
          for (let i = 0; i < 7 && l < LINKS; i++) { const e = (i - 3) / 4 * half; q2.setFromUnitVectors(X, ax).multiply(i % 2 ? twist : none); links.setMatrixAt(l++, m.compose(v.set(b.x + ax.x * e, b.y + ax.y * e, b.z + ax.z * e), q2, s.set(1.25 * big, big, big))); }
        }
      }
      balls.count = n; links.count = l; balls.instanceMatrix.needsUpdate = links.instanceMatrix.needsUpdate = true;
    }  };
}
