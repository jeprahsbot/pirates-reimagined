// Wind, waves and the sea's surface. The same wave sum runs here (to float things) and in the shader (to draw it).
import * as THREE from 'three';
import { clamp, wrap180 } from './sailing.js';
import { LEE, newLee, openAt, stepLee } from './lee.js';
import { TWEAKS } from './tweaks.js';
import { onLook } from './lookbook.js';
import { BOARD, HALF } from './size.js';
import { makeWater } from './water.js';

const PATCH = 3200; // metres along each side of the fine water, which goes where you look; what lies beyond it is drawn flat
const rad = Math.PI / 180;
const WAVES = [[0, 62, 0.42], [24, 41, 0.27], [-21, 27, 0.17], [9, 17, 0.09], [-37, 11.5, 0.05]]; // off the wind, length, share
const N = WAVES.length * 2;

export const wind = { set: 40, strength: 14, from: 40, now: 14 };
const st = { a: 40, b: 40, mix: 1, amp: 0.7, t: 0, dx: 0, dz: 0, ox: 0, oz: 0 };
const packed = Array.from({ length: N }, () => new THREE.Vector4());

/** Wave height that this much wind raises in the end. */
export const fullSea = (w = wind.now) => 0.05 * w * (0.45 + w / 32) * TWEAKS.seas.high;
/** The open sea as it runs now, and as it runs here. */
export const swell = () => st.amp;
export const swellAt = (x, z) => st.amp * (st.lee ? openAt(x, z) : 1);
/** The waves are already what the wind makes them: on arriving somewhere. */
export const settleSea = (w = wind.now) => { st.amp = fullSea(w); };
/** A new board: finds the flat water. off: on a long passage there is none. */
export function shelter(shore) { st.lee = !!shore; seaUniforms.uLee.value = st.lee ? 1 : 0; seaUniforms.uBoard.value = BOARD; if (shore) { newLee(shore, wind.from, BOARD); if (leeTex.image.width !== LEE.size) { leeTex.dispose(); leeTex = leeMap(); seaUniforms.uLeeT.value = leeTex; } leeTex.needsUpdate = true; } }
export function stepSea(dt) {
  st.t += dt;
  const wander = 5 * Math.sin(st.t * 0.06) + 3 * Math.sin(st.t * 0.143 + 1);
  wind.from += wrap180(wind.set + wander - wind.from) * Math.min(1, dt / 1.5);
  wind.now += (wind.strength - wind.now) * Math.min(1, dt / 2);
  const w = wind.now, d = (wind.from + 180) * rad;
  st.dx += Math.sin(d) * w * 1.1 * dt; st.dz -= Math.cos(d) * w * 1.1 * dt;
  { const S = TWEAKS.seas, full = fullSea(w); st.amp += (full - st.amp) * Math.min(1, dt * 1.6 / (full < st.amp ? S.fade : w > 26 ? S.gale : S.grow)); } // it builds over minutes, and dies slowly
  if (st.lee) { stepLee(wind.from, dt); if (LEE.fresh) { LEE.fresh = false; leeTex.needsUpdate = true; } }
  // The sea takes a while to follow a new wind: fade from the old wave train to the new one.
  if (st.mix < 1) st.mix = Math.min(1, st.mix + dt / 7);
  else if (Math.abs(wrap180(wind.from - st.b)) > 9) { st.a = st.b; st.b = wind.from; st.mix = 0; }
  const m = st.mix * st.mix * (3 - 2 * st.mix);
  for (let i = 0; i < N; i++) {
    const [off, len, share] = WAVES[i % WAVES.length], late = i >= WAVES.length;
    const dir = ((late ? st.b : st.a) + 180 + off) * rad, k = 2 * Math.PI / len;
    packed[i].set(Math.sin(dir) * k, -Math.cos(dir) * k, (Math.sqrt(9.81 * k) * st.t - Math.sin(dir) * k * st.ox + Math.cos(dir) * k * st.oz) % (2 * Math.PI), share * st.amp * (late ? m : 1 - m));
  }
}
/** A great wave: d metres off, coming from this quarter, drawn as one long ridge. ship: what it is measured from. */
export function ridge(w, ship, high = 0, wide = 20) { const u = seaUniforms.uRidge.value; if (!w) return void u.set(0, 1, 0, 0); const a = w.from * rad, nx = Math.sin(a), nz = -Math.cos(a); seaUniforms.uWide.value = wide; u.set(nx, nz, ship.x * nx + ship.z * nz + w.d, high); }
export function heightAt(x, z) {
  const R = seaUniforms.uRidge.value; let h = R.w ? R.w * Math.exp(-(((x * R.x + z * R.y - R.z) / seaUniforms.uWide.value) ** 2)) : 0;
  let q = 0; for (const p of packed) q += p.w * Math.sin(p.x * x + p.y * z - p.z);
  return h + (st.lee ? q * openAt(x, z) : q);
}
export function gustAt(x, z) {
  const u = x + st.ox - st.dx, v = z + st.oz - st.dz;
  const g = Math.sin(u * 0.011 + Math.sin(v * 0.017) * 1.3) * Math.sin(v * 0.013 + Math.sin(u * 0.009) * 1.7);
  const t = clamp((g - 0.3) / 0.5, 0, 1);
  return t * t * (3 - 2 * t);
}

const leeMap = () => { const t = new THREE.DataTexture(LEE.data, LEE.size, LEE.size, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }; let leeTex = leeMap();
export const seaUniforms = {
  uLeeT: { value: leeTex }, uLee: { value: 0 }, uBoard: { value: 3200 }, uShoreW: { value: 3200 }, // how wide the board is, and the picture of the depths
  uW: { value: packed }, uAmp: { value: 1 }, uWind: { value: 14 }, uDrift: { value: new THREE.Vector2() },
  uSun: { value: new THREE.Vector3(-0.5, 0.62, 0.6).normalize() }, uDist: { value: 200 },
  uShip: { value: new THREE.Vector4() }, uGusts: { value: 1 },
  uShore: { value: null }, uShoreR: { value: new THREE.Vector2() }, uDown: { value: new THREE.Vector2(0, 1) }, uDownA: { value: new THREE.Vector2(0, 1) }, uMix: { value: 1 }, uHaze: { value: 0 }, uFar: { value: 2600 }, uFoam: { value: 1 }, uGale: { value: 0 }, uMurk: { value: 0 }, uHazeC: { value: new THREE.Color().setRGB(0.52, 0.74, 0.82) }, uRidge: { value: new THREE.Vector4() }, uWide: { value: 20 }, uOff: { value: new THREE.Vector2() }, uShoreAt: { value: new THREE.Vector2() }, uTide: { value: 0 }, uT: { value: 0 },
};
/** On a long passage the ship stays where she is and the sea goes by: this is how far it has gone. */
export function slide(x, z) { st.ox = x; st.oz = z; seaUniforms.uOff.value.set(x, z); }
export function setShore(tex, near, span, wide = BOARD) { seaUniforms.uShoreW.value = wide; seaUniforms.uShore.value = tex; seaUniforms.uShoreR.value.set(near, span); }
export function syncSea(dist, ship, scale) {
  const u = seaUniforms;
  u.uAmp.value = Math.max(0.05, st.amp); u.uWind.value = wind.now; u.uDrift.value.set(st.dx, st.dz);
  const d = (st.b + 180) * rad; u.uDown.value.set(Math.sin(d), -Math.cos(d));
  const o = (st.a + 180) * rad; u.uDownA.value.set(Math.sin(o), -Math.cos(o)); u.uMix.value = st.mix; u.uT.value = st.t;
  u.uDist.value = dist; u.uShip.value.set(ship.x, ship.z, ship.heading * rad, scale);
}

export function makeSea() {
  const g = new THREE.PlaneGeometry(PATCH, PATCH, 640, 640);
  g.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: seaUniforms,
    vertexShader: `
      uniform vec4 uW[${N}], uRidge; uniform float uWide, uLee, uBoard; uniform sampler2D uLeeT;
      varying float vL; varying vec3 vP;
      void main() {
        vec3 p = (modelMatrix * vec4(position, 1.0)).xyz; float r = (dot(p.xz, uRidge.xy) - uRidge.z) / uWide; p.y += uRidge.w * exp(-r * r);
        vL = mix(1.0, texture2D(uLeeT, p.xz / uBoard + 0.5).r, uLee);
        for (int i = 0; i < ${N}; i++) p.y += vL * uW[i].w * sin(uW[i].x * p.x + uW[i].y * p.z - uW[i].z);
        vP = p;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      precision highp float;
      uniform vec4 uW[${N}];
      uniform vec4 uShip;
      uniform sampler2D uShore;
      uniform vec4 uRidge; uniform vec3 uHazeC; uniform float uWide;
      uniform vec2 uDrift, uDown, uDownA, uShoreR, uOff, uShoreAt;
      uniform float uShoreW, uMurk, uMix, uHaze, uFar, uFoam, uGale, uTide, uAmp, uWind, uDist, uGusts, uT;
      varying vec3 vP; varying float vL;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float gust(vec2 p) {
        vec2 q = p - uDrift;
        return smoothstep(0.3, 0.8, sin(q.x * 0.011 + sin(q.y * 0.017) * 1.3) * sin(q.y * 0.013 + sin(q.x * 0.009) * 1.7));
      }
      // Ragged foam threads lying along the wave crests, drifting slowly to leeward.
      float field(vec2 q) {
        q.y += (noise(q * vec2(0.9, 0.7)) - 0.5) * 1.5 + (noise(q * 5.0) - 0.5) * 0.30;
        return noise(q * vec2(0.24, 1.05)) - 0.5;
      }
      float lay(vec2 p, float size, float width, vec2 dn) {
        vec2 q = vec2(dot(p, vec2(-dn.y, dn.x)), dot(p, dn) - uT * 1.6) / size;
        float n = field(q), e = 0.04;                           // dividing by the slope keeps every thread thin
        float slope = length(vec2(field(q + vec2(e, 0)) - n, field(q + vec2(0, e)) - n)) / e;
        float gaps = smoothstep(0.40, 0.62, noise(q * vec2(0.55, 0.9) + 31.0));
        return (1.0 - smoothstep(width * 0.5, width, abs(n) / max(slope, 0.35))) * gaps;
      }
      // The pattern is fixed to the sea: when the wind shifts, a new one fades in instead of the old one swinging round.
      float threads(vec2 p, float size, float width) {
        float t = lay(p, size, width, uDown);
        return uMix < 0.999 ? mix(lay(p, size, width, uDownA), t, smoothstep(0.0, 1.0, uMix)) : t;
      }
      void main() {
        if (uHaze > 0.5 && distance(cameraPosition, vP) > uFar) { gl_FragColor = vec4(uHazeC, 1.0); return; } // lost in the haze: nothing to work out
        vec2 p = vP.xz, o = p + uOff, grad = vec2(0.0); float h = 0.0;
        for (int i = 0; i < ${N}; i++) {
          float a = uW[i].x * p.x + uW[i].y * p.y - uW[i].z;
          h += uW[i].w * sin(a); grad += uW[i].w * uW[i].xy * cos(a);
        }
        h *= vL; grad *= vL;
        float r = (dot(p, uRidge.xy) - uRidge.z) / uWide, up = uRidge.w * exp(-r * r); grad += uRidge.xy * (-2.0 * r / uWide * up); float great = up / max(uRidge.w, 0.01);
        float g = gust(o) * uGusts, crest = h / uAmp;
        // Flat painted tones with wandering edges, not a smooth gradient.
        float tone = 0.5 + 0.22 * crest - dot(grad, vec2(-0.6, 0.8)) * 1.1 + (noise(o * 0.045 + uDrift * 0.01) - 0.5) * 0.75 + (noise(o * 0.3) - 0.5) * 0.22;
        tone = floor(clamp(tone, 0.0, 0.999) * 4.0) / 3.0;
        vec3 c = mix(vec3(0.0105, 0.108, 0.235), vec3(0.027, 0.205, 0.345), tone);
        c *= 1.0 - 0.36 * smoothstep(0.35, 0.55, g + (noise(o * 0.12) - 0.5) * 0.25);
        c = mix(c, vec3(0.030, 0.095, 0.135) * (0.75 + 0.6 * tone), uGale * 0.6); c *= 1.0 - 0.6 * uMurk; // a gale greys the sea
        if (uRidge.w > 0.0) { c = mix(c, vec3(0.012, 0.085, 0.11), smoothstep(0.1, 0.8, great) * 0.7); c = mix(c, vec3(0.75, 0.88, 0.88), smoothstep(0.86, 0.93, great + (noise(o * 0.3) - 0.5) * 0.16)); }
        // Shallows: turquoise steps towards the beach.
        float s = texture2D(uShore, (p - uShoreAt) / uShoreW + 0.5).r * uShoreR.y + uShoreR.x;
        float edge = s - uTide / 0.3 + (noise(o * 0.06 + uT * 0.05) - 0.5) * 16.0;
        c = mix(c, vec3(0.026, 0.265, 0.375), 0.75 * smoothstep(-62.0, -58.0, edge));
        c = mix(c, vec3(0.045, 0.385, 0.415), smoothstep(-37.0, -34.5, edge));
        c = mix(c, vec3(0.105, 0.545, 0.500), smoothstep(-13.0, -11.0, edge));
        float far = smoothstep(260.0, 1100.0, uDist), blow = max(0.12, clamp(uWind / 26.0, 0.12, 1.0) * (0.25 + 0.75 * vL));
        vec3 pale = vec3(0.270, 0.640, 0.690), white = vec3(0.830, 0.950, 0.940);
        float open = uFoam * (0.12 + 0.88 * smoothstep(0.25, 0.85, vL)) * (1.0 - smoothstep(-26.0, -10.0, s)), w1 = 0.028 + 0.045 * blow, w2 = 0.02 + 0.04 * blow, t1 = 0.0, t2 = 0.0;
        // Two foam patterns of fixed size, small for close up and large for high up. Zooming fades between them; neither moves.
        if (open > 0.0) { if (far < 0.999) { t1 = threads(o, 15.0, w1) * (1.0 - far); t2 = threads(o + 57.0, 9.0, w2) * (1.0 - far); }
        if (far > 0.001) { t1 = max(t1, threads(o + 211.0, 60.0, w1) * far); t2 = max(t2, threads(o + 97.0, 36.0, w2) * far); } }
        c = mix(c, pale, clamp(t1 * 0.75 + t2 * 0.45, 0.0, 1.0) * open * (0.35 + 0.65 * blow));
        float caps = smoothstep(0.35, 0.75, crest + (noise(o * 0.22) - 0.5) * 1.1) * smoothstep(9.0, 24.0, uWind + g * 6.0);
        if (caps * open * (1.0 - far) > 0.004) c = mix(c, white, clamp(threads(o + 13.0, 9.0, 0.11) * caps, 0.0, 1.0) * open * (1.0 - far));
        // Surf: broken lines rolling in to the beach.
        if (s > -26.0) { float roll = fract(s / 11.0 - uT * 0.16 + noise(o * 0.05) * 0.7), brk = noise(o * 0.16 + 5.0);
        float surf = smoothstep(0.80, 0.88, roll) * smoothstep(-26.0, -8.0, s) * smoothstep(0.36, 0.52, brk);
        surf = max(surf, smoothstep(-4.5, -2.5, s + (noise(o * 0.35 + uT * 0.4) - 0.5) * 5.0));
        c = mix(c, white, surf * 0.92); }
        vec2 d = p - uShip.xy; float cs = cos(uShip.z), sn = sin(uShip.z);
        vec2 l = vec2(d.x * cs + d.y * sn, -d.x * sn + d.y * cs), off = vec2(0.55, -0.45) * 7.0;
        l = (l - vec2(off.x * cs + off.y * sn, -off.x * sn + off.y * cs) * uShip.w) / uShip.w;
        c *= 1.0 - 0.42 * (1.0 - smoothstep(0.94, 1.0, length(l / vec2(5.0, 12.5))));
        vec2 q = abs(fract(p / 200.0 + 0.5) - 0.5) * 200.0, wdt = fwidth(p) * 0.9 + 0.12;
        float line = 1.0 - min(smoothstep(0.0, wdt.x, q.x), smoothstep(0.0, wdt.y, q.y));
        c = mix(c, vec3(0.93, 0.87, 0.70), line * 0.22 * smoothstep(500.0, 1300.0, uDist));
        c = mix(c, uHazeC, uHaze * smoothstep(min(350.0, uFar * 0.4), uFar, distance(cameraPosition, vP)));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  // Cut into squares, so that only the water in view is drawn; and a coarser cut of the same water for when it is seen from high up.
  const water = makeWater(seaUniforms, N), mesh = new THREE.Group(), H = PATCH / 2, F = 9000, SIDE = 640, PARTS = 10, near = new THREE.Group(), high = new THREE.Group(), cut = (into, parts, skip) => {
    const n = SIDE / parts, w = PATCH / parts;
    for (let a = 0; a < parts; a++) for (let b = 0; b < parts; b++) {
      const ix = []; for (let j = b * n; j < (b + 1) * n; j += skip) for (let i = a * n; i < (a + 1) * n; i += skip) { const v = (x, y) => y * (SIDE + 1) + x, p = v(i, j), q = v(i, j + skip), r = v(i + skip, j + skip), s = v(i + skip, j); ix.push(p, q, s, q, r, s); }
      const t = new THREE.BufferGeometry(); t.setAttribute('position', g.attributes.position); t.setIndex(ix); t.boundingSphere = new THREE.Sphere(new THREE.Vector3((a + 0.5) * w - H, 0, (b + 0.5) * w - H), w * 0.7072 + 8); const sq = new THREE.Mesh(t, mat); sq.receiveShadow = true; into.add(sq);
    }
  }; cut(near, PARTS, 1); cut(high, 5, 4); mesh.add(near, high); const detail = (dist) => { high.visible = dist > 900; near.visible = !high.visible; }; detail(0);
  // The water beyond the fine patch: out to the horizon in the chase view, and to the edge of the board when you look down on it.
  const og = new THREE.BufferGeometry(), far = new THREE.Float32BufferAttribute(new Float32Array(72), 3); og.setAttribute('position', far); let laid = '';
  /** Puts the fine water where you are looking, but never past the edge of the board. */
  const follow = (x, z, chase) => {
    const m = Math.max(0, HALF - H), s = PATCH / SIDE * 4, a = Math.round(clamp(x, -m, m) / s) * s, b = Math.round(clamp(z, -m, m) / s) * s, key = `${a} ${b} ${chase} ${HALF}`; if (key === laid) return; laid = key; mesh.position.set(a, 0, b); mesh.updateMatrixWorld(true);
    const E = Math.max(HALF, H), [x0, x1, z0, z1] = chase ? [a - F, a + F, b - F, b + F] : [-E, E, -E, E], q = []; for (const [u, v, U, V] of [[x0, z0, x1, b - H], [x0, b + H, x1, z1], [x0, b - H, a - H, b + H], [a + H, b - H, x1, b + H]]) q.push(u, -0.5, v, u, -0.5, V, U, -0.5, V, u, -0.5, v, U, -0.5, V, U, -0.5, v); far.array.set(q); far.needsUpdate = true;
  }; follow(0, 0, true);
  const ocean = new THREE.Mesh(og, mat); ocean.frustumCulled = false; ocean.visible = false; ocean.receiveShadow = true;
  onLook((fresh) => { for (const m of [...near.children, ...high.children, ocean]) m.material = fresh ? water : mat; });
  return { mesh, ocean, detail, follow };
}
