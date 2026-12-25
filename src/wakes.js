// Foam on the water. A square of sea round your ship is kept as a picture of how much foam lies where: each hull stamps white into it as she goes,
// and every time it is drawn the foam spreads a little and dies a little. That is why a wake bends, crosses another, and lingers.
import * as THREE from 'three';
import { TWEAKS } from './tweaks.js';
const N = 1024, MOST = 10;
export const wakeUniforms = { uWakeT: { value: null }, uWakeBox: { value: new THREE.Vector3(0, 0, 0) } }; // middle x, z, and how wide (0: none)
export function makeWakes(renderer) {
  const make = () => new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }); let a = null, b = null, cx = 0, cz = 0;
  const hulls = Array.from({ length: MOST }, () => new THREE.Vector4()), more = Array.from({ length: MOST }, () => new THREE.Vector4()), U = { uOld: { value: null }, uMove: { value: new THREE.Vector2() }, uAt: { value: new THREE.Vector2() }, uSpan: { value: 1 }, uDt: { value: 0 }, uLast: { value: 1 }, uH: { value: hulls }, uM: { value: more }, uN: { value: 0 }, uT: { value: 0 } };
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `precision highp float; varying vec2 v; uniform sampler2D uOld; uniform vec2 uMove, uAt; uniform float uSpan, uDt, uLast, uT; uniform int uN; uniform vec4 uH[${MOST}], uM[${MOST}];
    float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main() { vec2 q = v + uMove, px = vec2(1.0 / ${N}.0); vec2 w = textureLod(uOld, q, 0.0).rg, s = (textureLod(uOld, q + vec2(px.x, 0), 0.0).rg + textureLod(uOld, q - vec2(px.x, 0), 0.0).rg + textureLod(uOld, q + vec2(0, px.y), 0.0).rg + textureLod(uOld, q - vec2(0, px.y), 0.0).rg) * 0.25;
      vec2 k = mix(w, s, min(uDt * vec2(5.0, 9.0), 0.45)) * exp(-uDt / (uLast * vec2(1.0, 1.9))); if (any(lessThan(q, vec2(0.0))) || any(greaterThan(q, vec2(1.0)))) k = vec2(0.0);
      vec2 p = uAt + (v - 0.5) * uSpan; float bits = noise(p * 1.7 + uT * 3.0);
      for (int i = 0; i < ${MOST}; i++) { if (i >= uN) break; vec2 d = p - uH[i].xy, dir = vec2(uH[i].z, uH[i].w), l = vec2(dot(d, vec2(-dir.y, dir.x)), dot(d, dir)); float L = uM[i].x, B = uM[i].y, go = uM[i].z; if (abs(l.y) > L * 1.5 || abs(l.x) > B * 4.0) continue; // l.y runs forward along the keel
        float along = l.y / L, half_ = B * sqrt(max(0.0, 1.0 - along * along * (along > 0.0 ? 1.0 : 0.55))), side = abs(l.x) - half_, tight = smoothstep(1.3, 0.1, abs(side)) * step(abs(along), 1.02);
        float bow = clamp(1.0 + uM[i].w * sign(l.x), 0.4, 1.6) * smoothstep(mix(1.4, 3.0, go), 0.2, abs(abs(l.x) - B * (1.05 - along) * 1.25)) * smoothstep(-0.1, 0.6, along) * step(along, 1.04), tail = smoothstep(B * 0.72, B * 0.1, abs(l.x)) * smoothstep(-0.80, -0.95, along) * smoothstep(-1.16, -1.02, along);
        k.r = max(k.r, go * (max(bow * 0.9, tail) + tight * 0.35) * (0.45 + 0.75 * bits)); k.r = max(k.r, tight * 0.13 * (0.4 + bits) * min(1.0, go * 5.0)); k.g = max(k.g, go * max(tail, bow * 0.6)); }
      gl_FragColor = vec4(k, 0.0, 1.0); }` });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), room = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sheet.frustumCulled = false; room.add(sheet);
  return { off() { wakeUniforms.uWakeBox.value.z = 0; },
    /** ships: { x, z, heading in radians, long and wide in metres (half), go: 0 to 1, lean: which side is pressed down, -0.6 (port) to 0.6 }. x, z: the middle of the square. slid: how far the sea itself has gone by since last time. */
    step(ships, x, z, dt, t, slid = [0, 0]) {
      const S = TWEAKS.look.wakeSpan; a ??= make(); b ??= make(); const nx = x, nz = z, far = Math.hypot(nx - cx, nz - cz) > S * 0.5 || wakeUniforms.uWakeBox.value.z === 0; U.uMove.value.set((nx - cx + slid[0]) / S, (nz - cz + slid[1]) / S); if (far) U.uMove.value.set(9, 9); cx = nx; cz = nz;
      U.uAt.value.set(cx, cz); U.uSpan.value = S; U.uDt.value = Math.min(0.1, dt); U.uLast.value = TWEAKS.look.wakeLasts; U.uT.value = t % 1000; U.uOld.value = a.texture; let n = 0;
      for (const s of ships) { if (n >= MOST) break; if (Math.abs(s.x - cx) > S * 0.55 || Math.abs(s.z - cz) > S * 0.55) continue; hulls[n].set(s.x, s.z, Math.sin(s.heading), -Math.cos(s.heading)); more[n].set(s.long, s.wide, s.go, s.lean ?? 0); n++; } U.uN.value = n;
      renderer.setRenderTarget(b); renderer.render(room, eye); renderer.setRenderTarget(null); [a, b] = [b, a]; wakeUniforms.uWakeT.value = a.texture; wakeUniforms.uWakeBox.value.set(cx, cz, S);
    } };
}
