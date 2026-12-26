// Real flags on real poles: over a fort, on the end of the jetty and on the tavern roof. When a town changes hands the old one comes down and the new one goes up, while you watch.
import * as THREE from 'three';
import { ink } from './land.js';
import { paintFlag } from './colours.js';
import { TWEAKS } from './tweaks.js';
const flown = {}; let yours = 'black'; // one cloth for each flag; the black flag that is your own
export function bunting(id) { if (id === 'mine') id = yours; if (flown[id]) return flown[id]; const c = document.createElement('canvas'); c.width = 96; c.height = 60; paintFlag(c.getContext('2d'), 96, 60, id); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return flown[id] = ink(0xffffff, { map: t, side: THREE.DoubleSide }); }
/** Which black flag is yours. Everything that flies 'mine' follows. */
export const ownFlag = (id) => { yours = id; };
/** For things the wind keeps moving. Gives how far along the movement is, added up a little at a time, so that a change of wind changes the pace and never makes it jump. slow: seconds it takes to follow a change of wind. */
export function pacer(slow = 1) { let was = null, now = 0, pace = null; return (time, want) => { const dt = was === null ? 0 : Math.max(0, Math.min(0.1, time - was)); was = time; pace = pace === null ? want : pace + (want - pace) * Math.min(1, dt / slow); return now += pace * dt; }; }
/** How fast cloth ripples in so many knots of wind, in radians a second. */
export const ripple = (kn) => TWEAKS.flags.calm + kn * TWEAKS.flags.wind;
export const HOIST = { down: 4, wait: 1.2, up: 5 }; // seconds
/** wide, high: of the cloth, metres. tall: how far it comes down. The group stands at the top of the pole. */
export function makeFlag(id, wide, high, tall) {
  const N = 8, group = new THREE.Group(), cloth = new THREE.PlaneGeometry(wide, high, N, 1).translate(wide / 2 + 0.1, -high / 2, 0), mesh = new THREE.Mesh(cloth, bunting(id)), at = cloth.attributes.position; mesh.userData.passes = true; group.userData.passes = true; group.add(mesh);
  let up = id, next = null, t = 0, was = null; const pace = pacer();
  return { group, mesh, get up() { return up; }, get changing() { return next !== null; },
    /** quick: with nobody looking. */
    fly(to, quick = false) { if (quick) { up = to; next = null; t = 0; mesh.position.y = 0; mesh.visible = true; } else if (next !== null ? next !== to : up !== to) { if (next !== null && up === to) { next = null; t = 0; mesh.position.y = 0; mesh.visible = true; return; } if (next === null) t = 0; next = to; } },
    /** yaw: radians the cloth streams. kn: of wind. */
    update(time, yaw, kn = 14) {
      const dt = was === null ? 0 : Math.max(0, Math.min(0.1, time - was)), limp = Math.max(0, 1 - kn / 10); was = time; const beat = pace(time, ripple(kn)); group.rotation.y = yaw; const m = bunting(up); if (mesh.material !== m) mesh.material = m;
      for (let r = 0; r < 2; r++) for (let i = 0; i <= N; i++) { const u = i / N, k = r * (N + 1) + i; at.setZ(k, Math.sin(beat - u * 7) * 0.13 * wide * u * (0.5 + 0.5 * Math.min(1, kn / 14))); at.setY(k, -r * high - u * u * (0.14 + limp * 0.7) * high); } at.needsUpdate = true;
      if (next === null) return; t += dt; const H = HOIST, ease = (v) => v * v * (3 - 2 * v); if (t < H.down) mesh.position.y = -tall * ease(t / H.down); else if (t < H.down + H.wait) { mesh.visible = false; up = next; } else if (t < H.down + H.wait + H.up) { mesh.visible = true; mesh.position.y = -tall * (1 - ease((t - H.down - H.wait) / H.up)); } else { mesh.position.y = 0; mesh.visible = true; up = next; next = null; t = 0; }
    } };
}
