// Clouds with the sun on them. Marching through real clouds is far too slow to do for every picture, so one wide painting of the whole sky is made
// a strip at a time behind the scenes; when it is done, the sky fades over to it. The sea looks into the same painting for its reflections.
import * as THREE from 'three';
import { TWEAKS } from './tweaks.js';
const W = 1024, H = 320, N = 48;
/** A block of cloud stuff that joins up with itself on every side: soft lumps in r, small wisps in g. */
function block() {
  const d = new Uint8Array(N * N * N * 2), h = (x, y, z, s) => { let n = Math.imul(x * 73856093 ^ y * 19349663 ^ z * 83492791 ^ s * 2654435, 1274126177); n ^= n >>> 15; n = Math.imul(n, 2246822519); return ((n ^ n >>> 13) >>> 0) / 4294967296; };
  const cells = (C, s) => { const pts = new Float32Array(C * C * C * 3); for (let i = 0; i < C * C * C; i++) for (let k = 0; k < 3; k++) pts[i * 3 + k] = h(i, k, C, s); return (x, y, z) => { const fx = x * C, fy = y * C, fz = z * C, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz); let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const i = (((ix + a + C) % C) * C + (iy + b + C) % C) * C + (iz + c + C) % C, p = ix + a + pts[i * 3] - fx, q = iy + b + pts[i * 3 + 1] - fy, r = iz + c + pts[i * 3 + 2] - fz, e = p * p + q * q + r * r; if (e < m) m = e; } return 1 - Math.min(1, Math.sqrt(m)); }; };
  const a = cells(4, 1), b = cells(9, 2), c = cells(12, 3), e = cells(20, 4);
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = x / N, q = y / N, r = z / N; d[i++] = Math.min(1, a(p, q, r) * 0.66 + b(p, q, r) * 0.34) * 255; d[i++] = (c(p, q, r) * 0.6 + e(p, q, r) * 0.4) * 255; }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export const skyUniforms = { uSkyA: { value: null }, uSkyB: { value: null }, uSkyMix: { value: 0 }, uSunD: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color(1, 0.94, 0.82) }, uSkyDark: { value: 0 }, uSkyWarm: { value: 0 } };
/** For the shadows of the clouds on the sea: the same block of cloud stuff. uShade: how far the clouds have drifted, x and z; how much of the sky they cover; and how dark their shadows are, 0 for none. */
export const shadeUniforms = { uVol: { value: null }, uShade: { value: new THREE.Vector4() } };
/** What the sky looks like that way. Shared by the sky itself and by the water under it. */
export const SKY_GLSL = `
  uniform sampler2D uSkyA, uSkyB; uniform float uSkyMix, uSkyDark, uSkyWarm; uniform vec3 uSunD, uSunC;
  vec4 cloudAt(vec3 n) { vec2 q = vec2(atan(n.x, n.z) / 6.2831853 + 0.5, sqrt(clamp(n.y, 0.0, 1.0))); return mix(textureLod(uSkyA, q, 0.0), textureLod(uSkyB, q, 0.0), uSkyMix); }
  vec3 blueAt(vec3 n, vec3 hazeC) {
    float h = max(n.y, 0.0), s = max(dot(n, uSunD), 0.0);
    vec3 c = mix(hazeC * vec3(1.02, 1.0, 1.0), vec3(0.120, 0.350, 0.680), smoothstep(0.0, 0.22, h)); c = mix(c, vec3(0.040, 0.160, 0.440), smoothstep(0.18, 0.95, h));
    c = mix(c, vec3(1.0, 0.50, 0.24), uSkyWarm * (1.0 - smoothstep(0.0, 0.40, h)) * (0.25 + 0.75 * s) * 0.7);
    return c + uSunC * (pow(s, 6.0) * 0.10 + pow(s, 48.0) * 0.22);
  }
  vec3 skyAt(vec3 n, vec3 hazeC) {
    vec3 c = blueAt(n, hazeC); vec4 k = cloudAt(n); float s = max(dot(n, uSunD), 0.0);
    vec3 lit = uSunC * (1.35 + 0.9 * pow(s, 8.0)) * k.r + mix(vec3(0.42, 0.52, 0.66), hazeC, 0.35) * k.g; lit = mix(lit, min(lit, vec3(1.05)), uSkyDark);
    return mix(c, mix(hazeC, lit / max(k.a, 0.02), smoothstep(0.015, 0.16, n.y)), k.a * smoothstep(0.0, 0.05, n.y));
  }`;
export function makeSkyview(renderer) {
  const make = () => { const t = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false }); t.texture.wrapS = THREE.RepeatWrapping; return t; };
  let [old, now, next] = [make(), make(), make()], strip = 0, fade = 1, first = true; const uniforms = { uVol: shadeUniforms.uVol, uSun: { value: new THREE.Vector3(0, 1, 0) }, uOff: { value: new THREE.Vector3() }, uCover: { value: 0.5 } };
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `precision highp float; precision highp sampler3D; varying vec2 v; uniform sampler3D uVol; uniform vec3 uSun, uOff; uniform float uCover;
    const float LO = 850.0, HI = 1950.0, R = 90000.0;
    float dens(vec3 p, float y, bool full) { float t = (y - LO) / (HI - LO); if (t < 0.0 || t > 1.0) return 0.0; vec3 q = (p + uOff) / 5200.0;
      float big = texture(uVol, q * 0.37 + 0.31).r, k = texture(uVol, q * vec3(1.0, 1.35, 1.0)).r * 0.72 + big * 0.28, shape = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.25, 1.0, t)), d = k - (1.0 - uCover * (0.55 + 0.45 * shape)); if (d <= 0.0) return 0.0;
      if (full) d -= (1.0 - texture(uVol, q * 4.3).g) * 0.16 * (1.0 - smoothstep(0.0, 0.32, d)); return clamp(d * 5.0, 0.0, 1.0) * shape; }
    void main() { float e = v.y * v.y, a = (v.x - 0.5) * 6.2831853, c = sqrt(max(0.0, 1.0 - e * e)); vec3 d = vec3(sin(a) * c, e, cos(a) * c); if (e < 0.004) { gl_FragColor = vec4(0.0); return; }
      float b = R * d.y, t0 = -b + sqrt(b * b + 2.0 * R * LO), t1 = min(-b + sqrt(b * b + 2.0 * R * HI), t0 + 9000.0), n = 44.0, dt = (t1 - t0) / n, j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), T = 1.0, S = 0.0, A = 0.0;
      float mu = dot(d, uSun), ph = 0.55 + 0.45 * mu * mu;
      for (float i = 0.0; i < n; i++) { float t = t0 + (i + j) * dt; vec3 p = d * t; float y = p.y + dot(p.xz, p.xz) / (2.0 * R), k = dens(p, y, true); if (k <= 0.001) continue;
        float sh = 0.0; for (float s = 1.0; s < 5.0; s++) { float l = 70.0 * s * s * 0.55; sh += dens(p + uSun * l, y + uSun.y * l, false) * 70.0 * s; } float sig = k * 0.0085, tr = exp(-sig * dt), lit = exp(-sh * 0.0042) * 0.78 + exp(-sh * 0.0010) * 0.22, w = T * (1.0 - tr);
        S += w * lit * (0.55 + 0.45 * (1.0 - exp(-k * 7.0))) * ph * 1.35; A += w * (0.42 + 0.58 * (y - LO) / (HI - LO)); T *= tr; if (T < 0.02) break; }
      gl_FragColor = vec4(S, A, 0.0, 1.0 - T); }` });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), room = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sheet.frustumCulled = false; room.add(sheet);
  const run = (x, w) => { const auto = renderer.autoClear; renderer.autoClear = false; next.scissorTest = true; next.scissor.set(x, 0, w, H); renderer.setRenderTarget(next); renderer.render(room, eye); renderer.setRenderTarget(null); renderer.autoClear = auto; };
  function begin({ sun, x, z, cover }) { uniforms.uSun.value.copy(sun); uniforms.uSun.value.y = Math.max(0.12, sun.y); uniforms.uSun.value.normalize(); uniforms.uOff.value.set(x, 0, z); uniforms.uCover.value = cover; }
  const show = () => { skyUniforms.uSkyA.value = old.texture; skyUniforms.uSkyB.value = now.texture; skyUniforms.uSkyMix.value = fade; };
  return {
    /** sky: where the sun is, how far the clouds have drifted, how much of the sky they cover. strips: how many turns a new painting is spread over. */
    step(sky, dt, strips = TWEAKS.look.skyTurns) {
      uniforms.uVol.value ??= block(); shadeUniforms.uShade.value.set(sky.x, sky.z, sky.cover, sky.shade ?? 0); if (first) { begin(sky); run(0, W); [old, now, next] = [next, next === now ? old : now, old]; [now, old] = [old, now]; first = false; fade = 1; begin(sky); return show(); }
      if (fade < 1) { fade = Math.min(1, fade + dt / 2.5); return show(); } const w = Math.ceil(W / strips); if (strip === 0) begin(sky); run(strip * w, w);
      if (++strip * w >= W) { strip = 0; [old, now, next] = [now, next, old]; fade = 0; } show();
    }, redo() { first = true; strip = 0; } };
}
