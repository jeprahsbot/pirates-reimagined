// The finish: what is done to the whole picture after the scene is drawn. The old look inks an outline wherever the depth jumps.
// The new one works from the same two things, the colours and how far off each one is: dark in corners, beams from the sun, then film-like colour, and last a glow round bright things.
// Hulls are marked: their planking is drawn with 2 in the fourth channel (see lookbook.js), where everything else has 1.
import * as THREE from 'three';
import { LOOK } from './lookbook.js';
import { TWEAKS } from './tweaks.js';
const flatV = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', P = TWEAKS.look;
const dot1 = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; }, WHITE = dot1(255, 0, 0), BLACK = dot1(0, 0, 0);
export const POOLS = 10; // the most lamps ashore that light what is round them at one time
export function makeFinish() {
  const target = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const look = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uFresh: LOOK.uFresh, tA: { value: WHITE }, tB: { value: BLACK }, tB2: { value: BLACK }, uHalf: { value: new THREE.Vector2(0.001, 0.001) }, uSunC: { value: new THREE.Color(1, 0.9, 0.7) }, uRays: { value: 0 }, uTone: { value: new THREE.Vector4(P.light, P.colour, P.glow, P.edge) }, uHullEdge: { value: P.hullEdge }, uClean: { value: 120 }, uPools: { value: 0 }, uPool: { value: Array.from({ length: POOLS }, () => new THREE.Vector4()) }, uCam: { value: new THREE.Matrix4() }, uTan: { value: new THREE.Vector2(1, 1) }, tC: { value: target.texture }, tD: { value: target.depthTexture }, uPx: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2() }, uHaze: { value: 0 }, uDull: { value: 1 }, uDark: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: flatV,
  fragmentShader: `uniform sampler2D tC, tD, tA, tB, tB2; uniform vec2 uPx, uNF, uHalf; uniform float uFresh, uRays, uHaze, uDull, uDark, uWarm, uHullEdge, uClean; uniform int uPools; uniform vec4 uPool[${POOLS}]; uniform mat4 uCam; uniform vec2 uTan; uniform vec3 uSunC; uniform vec4 uTone; varying vec2 v;
    float z(vec2 o) { float d = texture2D(tD, v + o * uPx).x; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
    vec3 spot(vec2 o) { return vec3(((v + o * uPx) * 2.0 - 1.0) * uTan, -1.0) * z(o); } // where the thing at this dot stands, seen from the eye
    vec3 film(vec3 x) { x *= 0.86; return clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    void main() {
      vec4 raw = texture2D(tC, v); vec3 k = raw.rgb; vec2 q = (v - 0.5) * 1.5;
      if (uFresh < 0.5) { float c = z(vec2(0)), e = max(z(vec2(1, 0)) + z(vec2(-1, 0)) - 2.0 * c, z(vec2(0, 1)) + z(vec2(0, -1)) - 2.0 * c) / c;
        k = mix(k, k * 0.12 + vec3(0.006, 0.004, 0.003), smoothstep(0.006 * uDull, 0.016 * uDull, e) * 0.9 * (1.0 - uHaze * smoothstep(500.0, 1500.0, c))); }
      else { k = min(k, vec3(12.0)); vec2 a = (texture2D(tA, v + uHalf * vec2(0.5, 1.5)).rg + texture2D(tA, v + uHalf * vec2(-1.5, 0.5)).rg + texture2D(tA, v + uHalf * vec2(-0.5, -1.5)).rg + texture2D(tA, v + uHalf * vec2(1.5, -0.5)).rg) * 0.25;
        a.r = mix(a.r, 1.0, (1.0 - smoothstep(0.55, 0.95, raw.a)) * smoothstep(uClean, uClean * 1.8, z(vec2(0)))); // waves are not corners: past the ship you are looking at, the shade is kept off open water, or it lies there in grey smudges
        k *= mix(vec3(a.r), vec3(1.0), 0.12 * (1.0 - a.r)); k += uSunC * a.g * uRays * (1.0 - uDark);
        float c = z(vec2(0)), hull = smoothstep(1.2, 1.8, raw.a) * (1.0 - smoothstep(110.0, 300.0, c)); if (hull > 0.0) { float e = max(z(vec2(1, 0)) + z(vec2(-1, 0)) - 2.0 * c, z(vec2(0, 1)) + z(vec2(0, -1)) - 2.0 * c) / c; k *= 1.0 - uHullEdge * hull * smoothstep(0.004, 0.03, e); } } // the near side only, so no line falls on the water
      float lamp = smoothstep(1.15, 2.4, max(k.r, k.g)); vec3 moon = mix(k, vec3(dot(k, vec3(0.25, 0.6, 0.15))), 0.4) * vec3(0.145, 0.235, 0.41) + vec3(0.0015, 0.004, 0.010);
      k = mix(k, k * vec3(1.32, 0.86, 0.60), uWarm * (uFresh > 0.5 ? 0.7 : 1.0)); vec3 day = k; k = mix(k, mix(uFresh > 0.5 ? moon * 1.25 : moon, k * 0.45, lamp), uDark); // moonlight, but a lantern stays as bright as it is
      if (uFresh > 0.5 && uPools > 0) { vec3 P = spot(vec2(0)); if (-P.z < 70.0) { // lamps ashore throw a warm pool of light on what stands round them
        vec3 l = P - spot(vec2(-1, 0)), r = spot(vec2(1, 0)) - P, d = P - spot(vec2(0, -1)), u = spot(vec2(0, 1)) - P, N = normalize(mat3(uCam) * cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u)), at = (uCam * vec4(P, 1.0)).xyz; float sum = 0.0;
        for (int i = 0; i < ${POOLS}; i++) { if (i >= uPools) break; vec3 L = uPool[i].xyz - at; float m = length(L); sum += uPool[i].w * clamp((dot(N, L / m) + 0.25) / 1.25, 0.0, 1.0) * (1.0 - smoothstep(4.0, 9.5, m)) / (1.0 + m * m * 0.22); }
        k += day / (0.35 + 0.65 * dot(day, vec3(0.25, 0.6, 0.15))) * vec3(1.0, 0.56, 0.24) * sum * uDark * (1.0 - lamp); } }
      if (uFresh > 0.5) { k = film(k * uTone.x); k = max(vec3(0.0), mix(vec3(dot(k, vec3(0.25, 0.65, 0.10))), k, uTone.y));
        vec3 g = (texture2D(tB, v).rgb * 0.55 + texture2D(tB2, v).rgb * 0.45) * uTone.z; k = 1.0 - (1.0 - k) * (1.0 - min(g, vec3(1.0))); // the glow goes on after the moonlight and the film, so it keeps its own colour and never burns out to white
        k *= 1.0 - uTone.w * dot(q, q) * 1.05; }
      else k *= 1.0 - 0.22 * dot(q, q);
      gl_FragColor = vec4(k, 1.0);
      #include <colorspace_fragment>
    }` });
  const screen = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), look); sheet.frustumCulled = false; screen.add(sheet);
  // the passes between, at half size and smaller. They are made the first time they are wanted
  let mid = null; const pass = (frag, uniforms) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: flatV, fragmentShader: `precision highp float; varying vec2 v; ${frag}` }), rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  function build() {
    const room = new THREE.Scene(), page = new THREE.Mesh(sheet.geometry); page.frustumCulled = false; room.add(page);
    const shade = pass(`uniform sampler2D tD; uniform vec2 uNF, uPx, uSunAt, uFoc; uniform float uSunOn, uReach, uDeep, uAo;
      float z(vec2 p) { float d = texture2D(tD, p).x; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
      // always the middle of a dot: on the line between two, rounding picks one or the other a row at a time, and dark lines run across the picture
      vec2 mid(vec2 p) { return (floor(p / uPx + 0.01) + 0.5) * uPx; }
      void main() { vec2 at = mid(v); float raw = texture2D(tD, at).x, c = z(at), ao = 0.0, spin = 6.2831 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
        if (uAo > 0.0 && raw < 0.9999) { vec2 r = uFoc * uReach / c; if (r.y > uPx.y * 1.2) { r = min(r, vec2(0.09)); float dx = z(at + vec2(uPx.x, 0.0)) - z(at - vec2(uPx.x, 0.0)), dy = z(at + vec2(0.0, uPx.y)) - z(at - vec2(0.0, uPx.y)); vec2 tilt = clamp(vec2(dx, dy), -c * 0.05, c * 0.05) * 0.5 / uPx;
          for (float i = 0.0; i < 10.0; i++) { float a = spin + i * 2.39996, q = sqrt((i + 0.5) / 10.0); vec2 o = mid(at + vec2(cos(a), sin(a)) * q * r) - at; float e = c + dot(tilt, o) - z(at + o); ao += smoothstep(uReach * 0.03, uReach * 0.55, e) * (1.0 - smoothstep(uReach * 1.2, uReach * 3.0, e)); } ao /= 10.0; } }
        float ray = 0.0; if (uSunOn > 0.0) { vec2 d = (uSunAt - v) / 18.0; float j = spin / 6.2831; for (float i = 0.0; i < 18.0; i++) ray += step(0.99995, texture2D(tD, clamp(v + d * (i + j), 0.001, 0.999)).x) * (1.0 - i / 26.0); vec2 w = (uSunAt - v) * vec2(1.6, 1.0); ray *= uSunOn / 18.0 * exp(-dot(w, w) * 3.4); }
        gl_FragColor = vec4(1.0 - uDeep * min(1.0, ao * 1.5), ray, 0.0, 1.0); }`, { tD: { value: target.depthTexture }, uNF: look.uniforms.uNF, uPx: { value: new THREE.Vector2() }, uSunAt: { value: new THREE.Vector2() }, uFoc: { value: new THREE.Vector2() }, uSunOn: { value: 0 }, uReach: { value: 2 }, uDeep: { value: P.corners }, uAo: { value: 1 } });
    const down = pass('uniform sampler2D t; uniform vec2 uPx; uniform float uCut; void main() { vec3 k = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, i == 0 || i == 2 ? -1.0 : 1.0); vec3 q = min(texture2D(t, v + o * uPx).rgb, vec3(6.0)); if (uCut > 0.0) { float b = max(q.r, max(q.g, q.b)), x = b * 0.86, s = min(1.0, x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14)); q *= s / max(b, 0.001) * smoothstep(uCut, 1.0, s); } k += q; } gl_FragColor = vec4(k * 0.25, 1.0); }', { t: { value: null }, uPx: { value: new THREE.Vector2() }, uCut: { value: 0 } });
    const blur = pass('uniform sampler2D t; uniform vec2 uPx; void main() { vec3 k = texture2D(t, v).rgb * 0.227; k += (texture2D(t, v + uPx * 1.3846).rgb + texture2D(t, v - uPx * 1.3846).rgb) * 0.3162; k += (texture2D(t, v + uPx * 3.2308).rgb + texture2D(t, v - uPx * 3.2308).rgb) * 0.0703; gl_FragColor = vec4(k, 1.0); }', { t: { value: null }, uPx: { value: new THREE.Vector2() } });
    return { room, page, shade, down, blur, ao: rt(), a: rt(), a2: rt(), b: rt(), b2: rt() };
  }
  const F = { target, look, screen, flatCam, smooth(n) { if (target.samples !== n) { target.samples = n; target.dispose(); } },
    /** Works out the shade, the beams and the glow. sun: where it is on the picture, 0 to 1 each way, and how plainly it is seen. reach: how wide a corner is, in metres. */
    prepare(renderer, { camera, sunAt = null, sunOn = 0, reach = 2, rich = true, pools = null } = {}) {
      look.uniforms.uPools.value = rich && pools ? Math.min(pools.length, POOLS) : 0; if (!LOOK.fresh) return; mid ??= build(); const M = mid, w = target.width, h = target.height, set = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); set(M.ao, 2); set(M.a, 4); set(M.a2, 4); set(M.b, 12); set(M.b2, 12);
      const go = (m, into) => { M.page.material = m; renderer.setRenderTarget(into); renderer.render(M.room, flatCam); }, S = M.shade.uniforms; S.uPx.value.set(1 / w, 1 / h); S.uReach.value = reach; S.uAo.value = rich ? 1 : 0; S.uSunOn.value = rich ? sunOn : 0; if (sunAt) S.uSunAt.value.copy(sunAt); const f = 0.5 / Math.tan(camera.fov * Math.PI / 360); S.uFoc.value.set(f / camera.aspect, f); go(M.shade, M.ao);
      const D = M.down.uniforms, B = M.blur.uniforms; D.t.value = target.texture; D.uPx.value.set(1.2 / w, 1.2 / h); D.uCut.value = 0.85 + 0.07 * look.uniforms.uDark.value; /* as bright as it will look on the screen, 0 to 1. At night only lights count, not pale sand */ go(M.down, M.a); B.t.value = M.a.texture; B.uPx.value.set(1 / M.a.width, 0); go(M.blur, M.a2); B.t.value = M.a2.texture; B.uPx.value.set(0, 1 / M.a.height); go(M.blur, M.a);
      D.t.value = M.a.texture; D.uPx.value.set(1 / M.a.width, 1 / M.a.height); D.uCut.value = 0; go(M.down, M.b); for (let i = 0; i < 2; i++) { B.t.value = M.b.texture; B.uPx.value.set((1 + i) / M.b.width, 0); go(M.blur, M.b2); B.t.value = M.b2.texture; B.uPx.value.set(0, (1 + i) / M.b.height); go(M.blur, M.b); } renderer.setRenderTarget(null);
      const L = look.uniforms; L.tA.value = M.ao.texture; L.tB.value = M.a.texture; L.tB2.value = M.b.texture; L.uHalf.value.set(1 / M.ao.width, 1 / M.ao.height); L.uRays.value = P.rays; L.uClean.value = reach * 60; if (L.uPools.value) { for (let i = 0; i < L.uPools.value; i++) L.uPool.value[i].fromArray(pools[i]); const t = Math.tan(camera.fov * Math.PI / 360); L.uTan.value.set(t * camera.aspect, t); L.uCam.value.copy(camera.matrixWorld); }
    } }; return F;
}
