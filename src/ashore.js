// The captain ashore: down the jetty, along the beach, and into the tavern.
import * as THREE from 'three';
import { makeFigure, mug } from './figure.js';
import { CAPTAINS } from './layout.js';
import { height, shore } from './land.js';
import { makeWalls, roomTo } from './camwall.js';
import { clamp, wrap180 } from './sailing.js';
import { TWEAKS } from './tweaks.js';
const rad = Math.PI / 180, R = 0.34;
const TABLES = [[-3.7, 2], [3.6, 1.7], [6.6, 4.6]], [T0, T1, , T3] = CAPTAINS.floor;
export function makeAshore(port, bar, turn, all) {
  const solid = all.filter((q) => Math.hypot(q[0] - port.x, q[1] - port.z) < 320);
  const fig = makeFigure('captain', 1.2), W = { on: false, x: 0, z: 0, y: 0, yaw: -90, pitch: -14, face: 0, speed: 0, eyes: false, near: null, cheer: 0 }, B = bar.group.position, c = Math.cos(turn), s = Math.sin(turn), [jetty, head] = port.solid, start = jetty[0], pz = port.z; fig.group.visible = false;
  const local = (x, z) => [(x - B.x) * c - (z - B.z) * s, (x - B.x) * s + (z - B.z) * c], world = (a, b) => [B.x + a * c + b * s, B.z - a * s + b * c];
  const inRect = (r, x, z) => x > r[0] && x < r[1] && z > r[2] && z < r[3], foot = Math.max(0.3, height(start - 8, pz));
  /** The height you stand at, and whether it is something built. */
  function ground(x, z) {
    let y = height(x, z), built = false; const put = (h) => { if (h > y) { y = h; built = true; } };
    if (port.solid.some((q) => inRect(q, x, z))) put(2.85); if (x > start - 8 && x <= start && Math.abs(z - pz) < 1.7) put(foot + (2.85 - foot) * (x - start + 8) / 8);
    const [a, b] = local(x, z); if (Math.abs(a) < 8.5 && b > -6.5 && b < 6.5) put(B.y); else if (a > T0 && a < T1 && b >= 6.4 && b < T3) put(B.y); else if (Math.abs(a) < 1.7 && b >= 6.5 && b < 16) put(B.y - 0.33 - (b - 6.8) / 0.6 * 0.35 + 0.1); return { y, built };
  }
  const box = (x, z, cx, cz, w, d) => Math.abs(x - cx) < w / 2 + R && Math.abs(z - cz) < d / 2 + R;
  function blocked(x, z) {
    for (const [px, pz2, r] of solid) if (Math.abs(px - x) < 4 && Math.hypot(px - x, pz2 - z) < r + R) return true;
    if (box(x, z, ...port.yard.box) || box(x, z, ...port.store.box) || box(x, z, jetty[1] - 1, pz + 5, 2, 2) || box(x, z, jetty[1] + 1, pz + 3, 1.5, 1.5) || Math.hypot(x - jetty[1], z - pz + 6.5) < 0.6) return true;
    for (const [cx, cz, w, d] of port.blocks) if (box(x, z, cx, cz, w, d)) return true;
    for (const i of [0, 3]) if (Math.hypot(x - port.bollards[i][0] + 1.7, z - port.bollards[i][2]) < 0.8) return true;
    const [a, b] = local(x, z); if (bar.fire && Math.hypot(a - bar.fire[0], b - bar.fire[1]) < 1 + R) return true; if (Math.abs(a) > 9.5 || b < -7 || b > T3 + 0.4) return false; if (b < -0.85 && Math.abs(a) < 8.6) return true;
    for (const [p, q] of TABLES) if (Math.hypot(a - p, b - q) < 1 + R) return true; for (const [p, q, , used] of bar.seats) if (Math.hypot(a - p, b - q) < (used ? 0.42 : 0.3) + R * 0.8) return true;
    for (const [p, q] of [[-7.6, 5.4], [-6.3, 5.6], [-7.7, 4.1]]) if (Math.hypot(a - p, b - q) < 0.6 + R) return true;
    if (Math.hypot(a - CAPTAINS.at[0], b - CAPTAINS.at[1]) < 1.15 + R) return true; if (b > 6.4 && a < T1 + 0.3 && (b > T3 - 0.4 || a < T0 + 0.4 || (a > T1 - 0.4 && b > 8.9)) && b < T3 + 0.4) return true; // the terrace rail
    for (const [p, q] of CAPTAINS.seats) if (Math.hypot(a - p, b - q) < 0.6) return true; return (!!bar.boss && Math.hypot(bar.boss.at[0] - a, bar.boss.at[1] - b) < 0.6) || bar.girls.some((g) => Math.hypot(g.position.x - a, g.position.z - b) < 0.75);
  }
  function can(x, z) { const g = ground(x, z); if (Math.abs(g.y - W.y) > 0.5) return false; if (!g.built && shore(x, z) < -1.2) return false; return !blocked(x, z); }
  const spots = [
    { id: 'ship', at: [jetty[1] + 1.6, pz - 1], r: 3.2, text: 'Go back aboard' }, { id: 'yard', at: port.yard.at, r: 3.4, text: 'Talk to the shipwright' },
    { id: 'store', at: port.store.at, r: 3.4, text: 'Talk to the merchant' },
    { id: 'keeper', at: world(2.5, -0.4), r: 2.3, text: 'Talk to the keeper' }, ...TABLES.map((t, i) => ({ id: `table${i}`, at: world(...t), r: 2.7, text: i < 2 ? 'Talk to the sailors' : 'Join the captains at cards' })),
    ...(port.house ? [{ id: 'govern', at: [port.house.x, port.house.z], r: 2.8, text: 'Call at the governor’s house' }] : []), ...(port.armoury ? [{ id: 'arms', at: [port.armoury.x, port.armoury.z], r: 2.8, text: 'Call on the armourer' }] : []), ...bar.girls.map((m, i) => ({ id: `girl${i}`, get at() { return world(m.position.x, m.position.z); }, r: 1.7, text: 'Talk to the barmaid' })), { id: 'notices', at: world(-7, 1.7), r: 1.7, text: 'Read the wanted notices' },
  ];
  return walker({ W, fig, spots, ground, blocked, can, world, solids: () => [port.group, bar.group], trunks: solid, begin: () => ({ x: jetty[1] - 5, z: pz, yaw: -90 }), indoors(x, z) { const [a, b] = local(x, z); return Math.abs(a) < 9 && b > -2 && b < 12; }, rigging: (x, z) => Math.abs(z - pz) < 16 && x > port.berth.x - 4.8 });
}
/** Somebody on foot, seen from behind: how he moves, what he is near, and where the camera goes. */
export function walker({ W, fig, spots, ground, blocked, can, world, begin, indoors = () => false, under = () => null, rigging = () => false, solids = null, trunks = [] }) {
  const cam = new THREE.Vector3(), from = new THREE.Vector3(), aim = new THREE.Vector3(); let close = 0; const eye = new THREE.Vector3(), to = new THREE.Vector3(); let back = 7, walls = null, room = 1; const shut = (x, z) => rigging(x, z) || trunks.some((q) => Math.abs(q[0] - x) < 3 && Math.hypot(q[0] - x, q[1] - z) < q[2] + 0.45);
  return { W, fig, spots, ground, height, can, under, free: (x, z) => !blocked(x, z), world,
    /** The furthest a camera can stand from eye towards cam without going through anything. */
    room: (eye, cam) => roomTo(eye, cam, walls, height),
    start() { if (solids) walls = makeWalls(solids()); room = 1; const b = begin(); Object.assign(W, { on: true, ...b, pitch: -14, face: b.yaw, speed: 0, near: null, cheer: 0 }); W.y = ground(W.x, W.z).y; fig.group.visible = true; fig.hold(null); }, stop() { W.on = false; fig.group.visible = false; },
    look(dx, dy) { W.yaw = wrap180(W.yaw + dx); W.pitch = clamp(W.pitch - dy, -55, 30); },
    toast() { W.cheer = 3.5; fig.hold(mug()); },
    step(want, dt) {
      W.yaw = wrap180(W.yaw + want.turn * dt * 120); const l = Math.hypot(want.ahead, want.side), top = want.run ? TWEAKS.ashore.run : TWEAKS.ashore.walk; W.speed += ((l ? top : 0) - W.speed) * Math.min(1, dt * 9);
      if (l) { const q = W.yaw * rad, x = (Math.sin(q) * want.ahead + Math.cos(q) * want.side) / l, z = (-Math.cos(q) * want.ahead + Math.sin(q) * want.side) / l, d = W.speed * dt; W.face = wrap180(W.face + wrap180(Math.atan2(x, -z) / rad - W.face) * Math.min(1, dt * 12));
        const stuck = blocked(W.x, W.z); let moved = true; if (can(W.x + x * d, W.z + z * d) || stuck) { W.x += x * d; W.z += z * d; } else if (can(W.x + x * d, W.z)) W.x += x * d; else if (can(W.x, W.z + z * d)) W.z += z * d; else moved = false; if (!moved) W.speed = Math.min(W.speed, 0.4); }
      W.y += (ground(W.x, W.z).y - W.y) * Math.min(1, dt * 14); W.near = null; let best = 1; for (const p of spots) { const q = Math.hypot(p.at[0] - W.x, p.at[1] - W.z) / p.r; if (q < best) { best = q; W.near = p; } }
      if (W.cheer > 0 && (W.cheer -= dt) <= 0) fig.hold(null);
    },
    /** face: { x, y, z, fx, fz }, the head of whoever is talking and the way he looks, or nothing. */
    draw(camera, dt, face = null) {
      const g = fig.group; g.position.set(W.x, W.y, W.z); g.rotation.y = -W.face * rad; fig.walk(W.speed, dt, W.cheer > 0 ? { armR: [2.2, 0.2], foreR: 0.5 } : {}); g.visible = !W.eyes && !W.brawl;
      if (face) { // somebody is talking: come round to where his face can be seen, with the captain out of the way
        from.set(face.x + face.fx * 2.9, face.y + 0.42, face.z + face.fz * 2.9); aim.set(face.x, face.y - 0.42, face.z); g.visible = false; close = close ? Math.min(1, close + dt * 2.4) : 0.02; const e = close * close * (3 - 2 * close); camera.position.lerpVectors(cam, from, e); camera.up.set(0, 1, 0); eye.set(W.x + Math.sin(W.yaw * rad) * 3, W.y + 1.6, W.z - Math.cos(W.yaw * rad) * 3).lerp(aim, e); camera.lookAt(eye); camera.updateMatrixWorld(); return; }
      close = 0; const q = W.yaw * rad, p = W.pitch * rad, dir = to.set(Math.sin(q) * Math.cos(p), Math.sin(p), -Math.cos(q) * Math.cos(p)); eye.set(W.x, W.y + 1.95, W.z);
      const inside = indoors(W.x, W.z), goal = W.eyes ? 0 : inside ? 5 : 7.5; back += (goal - back) * Math.min(1, dt * 5); cam.copy(eye).addScaledVector(dir, -back); cam.y += back * 0.06; const low = ground(cam.x, cam.z).y + 0.7; if (cam.y < low) cam.y = low;
      if (goal) { const all = from.subVectors(cam, eye).length(), fit = roomTo(eye, cam, walls, height, shut) / Math.max(all, 0.01); room = fit < room ? fit : room + (fit - room) * Math.min(1, dt * 4); cam.lerpVectors(eye, cam, room); if (all * room < 1.1) g.visible = false; } // in at once, and out again gently
      camera.position.copy(cam); camera.up.set(0, 1, 0); camera.lookAt(eye.add(dir.multiplyScalar(W.eyes ? 1 : 3))); camera.updateMatrixWorld();
    } };
}
