// The new water. The waves themselves are the ones in sea.js, so ships float on exactly what you see; this only decides what colour each spot of water is.
// Three things make water look like water: it mirrors the sky more the flatter you look along it, it lets you see the sand where it is shallow, and foam lies where it breaks.
import * as THREE from 'three';
import { SKY_GLSL, shadeUniforms, skyUniforms } from './skyview.js';
import { TWEAKS } from './tweaks.js';
import { wakeUniforms } from './wakes.js';
const N = 256, LAMPS = 8;
/** uRich: 1 for the dearer touches (cloud shadows, light on the sand, lanterns on the water, a wake that tilts the sea), 0 to leave them out. uLamp: x, y, z and brightness of the nearest lanterns. */
export const richUniforms = { uRich: { value: 1 }, uLamp: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) }, uLamps: { value: 0 } };
/** A tile of small ripples (which way the water tilts, in r and g), foam webs in b, and bubbles in a. */
function tile() {
  const d = new Uint8Array(N * N * 4), rnd = ((s) => () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296; })(77), W = Array.from({ length: 46 }, () => { const k = 2 + Math.floor(rnd() ** 1.7 * 20), a = (rnd() - 0.5) * 2.5; const x = Math.round(Math.sin(a) * k), y = Math.round(Math.cos(a) * k) || 1; return [x, y, rnd() * 6.283, 1 / Math.hypot(x, y) ** 0.75]; });
  const cells = (C) => { const p = Array.from({ length: C * C }, () => [rnd(), rnd()]); return (x, y) => { const fx = x * C, fy = y * C, ix = Math.floor(fx), iy = Math.floor(fy); let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const q = p[((iy + j + C) % C) * C + (ix + i + C) % C], e = Math.hypot(ix + i + q[0] - fx, iy + j + q[1] - fy); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return [a, b]; }; }, c1 = cells(9), c2 = cells(22);
  const wob = (x, y) => [x + 0.012 * Math.sin(6.283 * (y * 3 + x)) + 0.006 * Math.sin(6.283 * (y * 7 - x * 2)), y + 0.012 * Math.sin(6.283 * (x * 3 - y)) + 0.006 * Math.sin(6.283 * (x * 8 + y * 3))];
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++) { let gx = 0, gy = 0; const u = x / N, v = y / N; for (const [a, b, p, s] of W) { const c = Math.cos(6.283185 * (a * u + b * v) + p) * s; gx += a * c; gy += b * c; }
    const [p, q] = wob(u, v), A = c1((p + 1) % 1, (q + 1) % 1), B = c2((p + 1) % 1, (q + 1) % 1), web = Math.max(0, 1 - (A[1] - A[0]) * 3.4) * 0.7 + Math.max(0, 1 - (B[1] - B[0]) * 2.6) * 0.45; d[o++] = Math.max(0, Math.min(255, 128 + gx * 5.2)); d[o++] = Math.max(0, Math.min(255, 128 + gy * 5.2)); d[o++] = Math.min(255, web * 255); d[o++] = Math.min(255, (1 - B[0]) * 255); }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
/** U: the sea's own numbers. n: how many waves. */
export function makeWater(U, n) {
  const uniforms = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), U, skyUniforms, shadeUniforms, wakeUniforms, richUniforms, { uTile: { value: tile() } });
  return new THREE.ShaderMaterial({ uniforms, lights: true,
    vertexShader: `uniform vec4 uW[${n}], uRidge; uniform float uWide, uLee, uBoard; uniform sampler2D uLeeT; varying float vL; varying vec3 vP;
      #include <common>
      #include <shadowmap_pars_vertex>
      void main() { vec3 p = (modelMatrix * vec4(position, 1.0)).xyz; float r = (dot(p.xz, uRidge.xy) - uRidge.z) / uWide; p.y += uRidge.w * exp(-r * r); vL = mix(1.0, texture2D(uLeeT, p.xz / uBoard + 0.5).r, uLee);
        for (int i = 0; i < ${n}; i++) p.y += vL * uW[i].w * sin(uW[i].x * p.x + uW[i].y * p.z - uW[i].z);
        vP = p; vec3 transformedNormal = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; vec4 worldPosition = vec4(p, 1.0);
        #include <shadowmap_vertex>
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `precision highp float; precision highp sampler3D;
      #include <common>
      #include <packing>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      uniform vec4 uW[${n}], uShip, uRidge; uniform sampler2D uShore, uTile, uWakeT; uniform vec3 uHazeC, uWakeBox; uniform float uWide; uniform vec2 uDrift, uDown, uShoreR, uOff, uShoreAt;
      uniform float uShoreW, uMurk, uHaze, uFar, uFoam, uGale, uTide, uAmp, uWind, uDist, uGusts, uT; varying vec3 vP; varying float vL;
      uniform sampler3D uVol; uniform vec4 uShade, uLamp[${LAMPS}]; uniform int uLamps; uniform float uRich;
      ${SKY_GLSL}
      float cloudShade(vec2 p) { vec2 at = p + uSunD.xz / max(uSunD.y, 0.35) * 1250.0; vec3 q = vec3(at.x + uShade.x, 460.0, at.y + uShade.y) / 1900.0; float big = texture(uVol, q * 0.37 + 0.31).r, k = texture(uVol, q * vec3(1.0, 1.35, 1.0)).r * 0.72 + big * 0.28; return smoothstep(-0.02, 0.10, k - 1.0 + uShade.z * 0.97); } // is there a cloud between here and the sun? The sky's own sum and drift, but on a smaller scale: at full size one shadow would cover the whole board
      float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float gust(vec2 p) { vec2 q = p - uDrift; return smoothstep(0.3, 0.8, sin(q.x * 0.011 + sin(q.y * 0.017) * 1.3) * sin(q.y * 0.013 + sin(q.x * 0.009) * 1.7)); }
      vec4 rip(vec2 p, float size, float a, vec2 go) { float c = cos(a), s = sin(a); mat2 m = mat2(c, s, -s, c); vec4 t = texture2D(uTile, m * (p / size) + go); t.xy = (t.xy * 2.0 - 1.0) * m; return t; }
      void main() {
        float away = distance(cameraPosition, vP); if (uHaze > 0.5 && away > uFar) { gl_FragColor = vec4(uHazeC, 0.5); return; }
        vec2 p = vP.xz, o = p + uOff, grad = vec2(0.0); float h = 0.0;
        for (int i = 0; i < ${n}; i++) { float a = uW[i].x * p.x + uW[i].y * p.y - uW[i].z; h += uW[i].w * sin(a); grad += uW[i].w * uW[i].xy * cos(a); }
        h *= vL; grad *= vL; float r = (dot(p, uRidge.xy) - uRidge.z) / uWide, up = uRidge.w * exp(-r * r), great = up / max(uRidge.w, 0.01); grad += uRidge.xy * (-2.0 * r / uWide * up);
        float g = gust(o) * uGusts, crest = h / uAmp, blow = clamp(uWind / 26.0, 0.10, 1.0) * (0.3 + 0.7 * vL), close = 1.0 - smoothstep(120.0, 420.0, away), mid = 1.0 - smoothstep(700.0, 2200.0, away);
        vec4 a1 = rip(o, 71.0, 0.4, vec2(uT * 0.010, uT * 0.013)), a2 = rip(o, 29.0, 2.1, vec2(-uT * 0.021, uT * 0.017)), a3 = rip(o, 9.7, 4.3, vec2(uT * 0.045, -uT * 0.052));
        vec2 small = a1.xy * 0.45 * mid + a2.xy * 0.55 * mid + a3.xy * 0.62 * close; small *= (0.10 + 0.30 * blow) * (1.0 + g * 0.8);
        // the wake: how much foam lies here, and how it tilts the water. It fades out in a wide ring, not at a square edge
        vec2 wk = vec2(0.0); if (uWakeBox.z > 0.0) { vec2 q = (p - uWakeBox.xy) / uWakeBox.z; float in_ = 1.0 - smoothstep(0.32, 0.49, length(q)); if (in_ > 0.0) { wk = texture2D(uWakeT, q + 0.5).rg; if (uRich > 0.5) { float e = 1.4 / uWakeBox.z; small += (wk.r - vec2(texture2D(uWakeT, q + 0.5 + vec2(e, 0.0)).r, texture2D(uWakeT, q + 0.5 + vec2(0.0, e)).r)) * -0.55 * in_ * close; } wk *= in_; } }
        vec3 V = normalize(cameraPosition - vP); float calm = mix(1.0, 0.45, smoothstep(250.0, 1400.0, away)); vec3 Nn = normalize(vec3(-grad.x * calm - small.x, 1.0, -grad.y * calm - small.y)); float nv = max(dot(Nn, V), 0.0), sh = mix(1.0, getShadowMask(), 0.85); if (uShade.w > 0.0) sh *= 1.0 - uShade.w * cloudShade(o);
        // how deep it is here, and what the sand lends to the colour
        float s = texture2D(uShore, (p - uShoreAt) / uShoreW + 0.5).r * uShoreR.y + uShoreR.x, d = max(0.0, uTide - s * 0.30 + h * 0.4 + (noise(o * 0.06) - 0.5) * 3.0 * smoothstep(-2.0, -14.0, s)); d = mix(d, 40.0, smoothstep(-100.0, -132.0, s));
        float day = clamp(uSunD.y * 1.5 + 0.25, 0.35, 1.0); vec3 deep = vec3(0.0050, 0.048, 0.092), shoal = vec3(0.018, 0.225, 0.235), scat = mix(shoal, deep, smoothstep(1.5, 19.0, d));
        scat *= 1.0 + 0.30 * (noise(o * 0.011 + 3.0) - 0.5) + 0.16 * (noise(o * 0.047) - 0.5); float web = pow(a2.b * 0.6 + rip(o + a3.xy * 1.5, 13.0, 1.2, vec2(uT * 0.02)).b * 0.6, 2.0);
        float net = 0.0; if (uRich > 0.5 && d > 0.6 && d < 7.0) { net = min(rip(o + a3.xy * 1.1, 12.0, 0.3, vec2(uT * 0.031, uT * 0.012)).b, rip(o - a3.xy * 1.1, 15.5, 2.6, vec2(-uT * 0.024, uT * 0.019)).b); net = smoothstep(0.10, 0.62, net); net *= net * smoothstep(0.6, 1.6, d) * (1.0 - smoothstep(3.0, 6.8, d)) * sh * smoothstep(0.1, 0.5, uSunD.y) * (1.0 - uSkyDark) * close * ${TWEAKS.look.seabed.toFixed(2)}; } // sunlight drawn into a bright net by the ripples, from about 1.5 to 6 metres
        vec3 bed = vec3(0.60, 0.50, 0.32) * (0.72 + 0.5 * noise(o * 0.12)) * (1.0 + web * 0.55 * smoothstep(6.0, 1.0, d) + net), see = exp(-d * vec3(0.62, 0.135, 0.115) * 1.25);
        vec3 body = bed * see * (0.35 + 0.65 * sh) + scat * (1.0 - see) * mix(0.62, 1.0, sh); body *= day * 1.12;
        body += vec3(0.010, 0.150, 0.140) * max(0.0, crest * 0.5 + 0.12) * smoothstep(0.02, 0.45, length(grad) + 0.10) * day * (0.35 + 0.65 * pow(max(dot(V, -uSunD * vec3(1, 0, 1)), 0.0), 1.5)); // light through the tops of the waves
        body *= 1.0 - 0.26 * smoothstep(0.2, 0.7, g); body = mix(body, vec3(0.040, 0.090, 0.110) * (0.8 + 0.4 * crest), uGale * 0.55);
        // the sky in it
        float F = 0.02 + 0.98 * pow(1.0 - nv, 5.0); F = min(F, 0.62) * (1.0 - 0.35 * blow * (1.0 - close)); vec3 R = reflect(-V, Nn); R.y = abs(R.y) + 0.04; vec3 sky = skyAt(normalize(R), uHazeC); sky = mix(sky, vec3(0.16, 0.20, 0.23), uGale * 0.6);
        vec3 c = mix(body, sky, F * (1.0 - 0.45 * (1.0 - sh)));
        vec3 H = normalize(V + uSunD); float nh = max(dot(Nn, H), 0.0), rough = mix(420.0, 90.0, clamp(blow + (1.0 - close) * 0.4, 0.0, 1.0)), glint = pow(nh, rough) * rough * 0.012 * sh * (1.0 - uGale * 0.85) * (1.0 - uMurk); glint *= smoothstep(0.02, 0.2, uSunD.y) * (0.35 + 0.65 * smoothstep(0.15, 0.6, a3.a)); { float high = smoothstep(260.0, 900.0, away), way = pow(max(H.y, 0.0), 70.0), fleck = mix(smoothstep(0.54, 0.86, noise(o * vec2(0.42, 0.75) + a2.xy * 2.5) * 0.7 + noise(o * 0.09) * 0.3), 0.2, smoothstep(1600.0, 3200.0, away)); glint *= mix(1.0, ${TWEAKS.look.sunHigh.toFixed(3)} * way * (0.30 + 5.0 * fleck), high); } /* from high up the sparkle spreads over half the sea, so there it is weaker and broken into flecks, and the shallows and the chart lines show through */ c += uSunC * min(glint, 2.2);
        // foam: whitecaps, the wake, and the surf
        vec4 f1 = rip(o + small * 6.0, 17.0, 0.9, vec2(uT * 0.006, 0.0)), f2 = rip(o, 41.0, 2.8, vec2(0.0, uT * 0.004)); float bub = f1.b * 0.65 + rip(o, 5.3, 3.6, vec2(uT * 0.02)).b * 0.45 * close + f1.a * 0.25;
        vec2 wl = vec2(dot(o, vec2(-uDown.y, uDown.x)), dot(o, uDown)); float torn = noise(vec2(wl.x * 0.34, wl.y * 0.95) + a3.xy * 1.2) * 0.6 + noise(vec2(wl.x * 0.9, wl.y * 2.3)) * 0.4;
        float cap = smoothstep(0.62, 1.02, wk.r * 0.45 + wk.g * 0.22 + crest * (0.50 + 0.40 * blow) + (noise(o * 0.045 + 4.0) - 0.5) * 0.7 + (torn - 0.5) * 1.5) * max(smoothstep(9.0, 26.0, uWind * (0.3 + 0.7 * vL) + g * 5.0), smoothstep(0.12, 0.6, wk.r) * 0.8) * uFoam * mix(1.0, 0.45, 1.0 - mid); float foam = clamp(cap * (0.55 + 0.7 * bub), 0.0, 1.0) * 0.9;
        foam = max(foam, 0.42 * smoothstep(0.35, 1.0, blow) * vL * smoothstep(0.60, 0.95, noise(vec2(wl.x * 0.42 + a2.x, wl.y * 0.035))) * smoothstep(0.4, 0.8, bub) * mid * uFoam); // in a fresh wind old foam is drawn out in lines
        c = mix(c, vec3(0.09, 0.40, 0.44) * day * mix(0.75, 1.0, sh), clamp(wk.g * 0.75, 0.0, 0.6)); foam = max(foam, smoothstep(0.14, 0.95, wk.r * (0.35 + 1.15 * bub)));
        if (s > -30.0) { float roll = fract(s / 13.0 - uT * 0.13 + noise(o * 0.035) * 0.9), brk = noise(o * 0.07 + 5.0), env = smoothstep(-30.0, -10.0, s), line = smoothstep(0.60, 0.90, roll) * (1.0 - smoothstep(0.92, 1.0, roll)), trail = smoothstep(0.10, 0.90, roll) * 0.42;
          float surf = env * smoothstep(0.30, 0.55, brk) * clamp(line * (0.7 + 0.6 * bub) + trail * smoothstep(0.35, 0.95, bub), 0.0, 1.0), lap = smoothstep(-5.5, -1.5, s - uTide * 3.3 + (noise(o * 0.16 + uT * 0.25) - 0.5) * 6.0 + sin(uT * 0.7 + noise(o * 0.02) * 9.0) * 1.2); surf = max(surf, lap * (0.45 + 0.75 * bub)); foam = max(foam, surf); }
        if (uRidge.w > 0.0) { c = mix(c, vec3(0.010, 0.11, 0.12), smoothstep(0.1, 0.8, great) * 0.5); foam = max(foam, smoothstep(0.80, 0.95, great + (noise(o * 0.3) - 0.5) * 0.22) * (0.6 + 0.5 * bub)); }
        vec3 white = (vec3(0.80, 0.88, 0.90) * (0.42 + 0.58 * sh) * uSunC * (0.6 + 0.5 * day)) * (0.82 + 0.25 * bub); c = mix(c, white, clamp(foam, 0.0, 0.96));
        c *= 1.0 - 0.6 * uMurk; c = mix(c, min(c, vec3(1.08)), uSkyDark);
        for (int i = 0; i < ${LAMPS}; i++) { if (i >= uLamps) break; vec3 L = uLamp[i].xyz - vP; float l = length(L), n = max(dot(normalize(vec3(Nn.x * 0.8, Nn.y, Nn.z * 0.8)), normalize(V + L / l)), 0.0); c += (1.0 - foam * 0.6) * (1.0 - smoothstep(0.55, 0.90, V.y)) * vec3(6.0, 3.2, 1.0) * uLamp[i].w * pow(n, 240.0) / (1.0 + l * 0.035); } // lanterns, drawn out into streaks by the waves. After the line above, so that the finish still knows them for lamplight
        vec2 q = abs(fract(p / 200.0 + 0.5) - 0.5) * 200.0, wdt = fwidth(p) * 0.9 + 0.12; float line = 1.0 - min(smoothstep(0.0, wdt.x, q.x), smoothstep(0.0, wdt.y, q.y)); c = mix(c, vec3(0.93, 0.87, 0.70), line * 0.16 * smoothstep(500.0, 1300.0, uDist));
        float dist = smoothstep(min(350.0, uFar * 0.4), uFar, away); c = mix(c, uHazeC, uHaze * dist * dist); gl_FragColor = vec4(c, 0.5); // the 0.5 is a mark: it tells the finish that this is water
      }` });
}
