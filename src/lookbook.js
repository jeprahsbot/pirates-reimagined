// The new look and the old one. Everything that draws asks here which it is, so that one switch in Options changes the whole picture.
// How it works: every solid thing in the game is coloured through one small strip of greys (the ramp). Three steps in the strip gives the old cartoon shading; a smooth strip gives round, soft shading.
import * as THREE from 'three';
export const LOOK = { fresh: true, wet: true, uFresh: { value: 1 } };
const W = 256, data = new Uint8Array(W * 2), hear = [];
export const ramp = new THREE.DataTexture(data, W, 2, THREE.RedFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
function fill() {
  for (let i = 0; i < W; i++) { const x = (i + 0.5) / W, n = x * 2 - 1; data[i] = LOOK.fresh ? Math.max(0, (n + 0.22) / 1.22) * 255 : [120, 190, 255][Math.floor(x * 3)]; data[W + i] = i < W / 2 ? (LOOK.fresh ? 255 : 0) : (LOOK.wet ? 255 : 0); } // the second row holds the two switches
  ramp.needsUpdate = true; LOOK.uFresh.value = LOOK.fresh ? 1 : 0;
}
fill();
/** Call back whenever the look changes, and once now. */
export const onLook = (f) => { hear.push(f); f(LOOK.fresh); };
export function setLook(fresh) { LOOK.fresh = fresh; fill(); for (const f of hear) f(fresh); }
/** Is there water at the foot of things? There is none under a town at night. */
export function setWet(wet) { if (LOOK.wet !== wet) { LOOK.wet = wet; fill(); } }

export const NOISE3 = `
  float lbh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float lbn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(lbh(i), lbh(i + vec3(1, 0, 0)), f.x), mix(lbh(i + vec3(0, 1, 0)), lbh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(lbh(i + vec3(0, 0, 1)), lbh(i + vec3(1, 0, 1)), f.x), mix(lbh(i + vec3(0, 1, 1)), lbh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
// A hull (its material says HULL) also knows how high the sea stands against it, by the same sum of waves that floats her, and how much foam the wake has there.
const HULL = `
  #ifdef HULL
    uniform vec4 uW[10], uRidge; uniform float uWide, uLee, uBoard; uniform sampler2D uLeeT, uWakeT; uniform vec3 uWakeBox;
    float seaAt(vec2 p) { float r = (dot(p, uRidge.xy) - uRidge.z) / uWide, h = 0.0; for (int i = 0; i < 10; i++) h += uW[i].w * sin(uW[i].x * p.x + uW[i].y * p.y - uW[i].z); return h * mix(1.0, texture2D(uLeeT, p / uBoard + 0.5).r, uLee) + uRidge.w * exp(-r * r); }
  #endif`;
// Grain, damp and a little shine, added once to the shading that every solid thing shares.
const T = THREE.ShaderLib.toon;
T.vertexShader = T.vertexShader.replace('void main() {', 'varying vec3 vLB, vLW;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
  vLB = position; { vec4 q = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    q = instanceMatrix * q; vLB += instanceMatrix[3].xyz * 0.37;
  #endif
  vLW = (modelMatrix * q).xyz; }`);
T.fragmentShader = T.fragmentShader.replace('void main() {', `varying vec3 vLB, vLW;\n${NOISE3}\n${HULL}\nvoid main() {`).replace('#include <lights_toon_fragment>', `
  float lbFresh = 0.0, lbWet = 0.0, lbOver = vLW.y;
  #ifdef HULL
    if (vLW.y < 14.0) lbOver -= seaAt(vLW.xz);
  #endif
  #ifdef USE_GRADIENTMAP
    lbFresh = texture2D(gradientMap, vec2(0.25, 0.75)).r;
    if (lbFresh > 0.5) { float far = length(vViewPosition), near_ = 1.0 - smoothstep(60.0, 260.0, far);
      float broad = lbn(vLB * vec3(1.7, 2.3, 0.55)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))), 0.16) * (0.80 + 0.32 * broad);                                    // weather, in patches
      if (near_ > 0.01) { float fine = lbn(vLB * vec3(17.0, 23.0, 2.6)) * 0.6 + lbn(vLB * vec3(41.0, 47.0, 9.0)) * 0.4; diffuseColor.rgb *= 1.0 + (fine - 0.5) * 0.30 * near_; } // the grain runs fore and aft
      lbWet = texture2D(gradientMap, vec2(0.75, 0.75)).r * (1.0 - smoothstep(0.15, 1.15, lbOver + (broad - 0.5) * 0.7)); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.50, 0.55, 0.58), lbWet);
  #ifdef HULL
      vec2 lbQ = (vLW.xz - uWakeBox.xy) / max(uWakeBox.z, 1.0); float lbGo = uWakeBox.z > 0.0 && max(abs(lbQ.x), abs(lbQ.y)) < 0.45 ? smoothstep(0.22, 0.85, textureLod(uWakeT, lbQ + 0.5, 0.0).r) : 0.0; // foam climbs the planks where she throws it up
      if (lbGo > 0.0) { float lbTop = 0.03 + lbGo * (0.05 + 0.42 * lbn(vLW * vec3(2.2, 0.6, 2.2)) + 0.20 * (lbn(vLW * 9.0) - 0.5)), lbHole = smoothstep(0.30, 0.62, lbn(vLW * 6.0) + 0.45 * (1.0 - clamp(lbOver / max(lbTop, 0.01), 0.0, 1.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.93, 0.94), 0.9 * lbHole * smoothstep(0.0, 0.3, lbGo) * smoothstep(0.08, -0.06, lbOver - lbTop)); }
  #endif
    }
  #ifdef HULL
    else if (texture2D(gradientMap, vec2(0.75, 0.75)).r > 0.5) diffuseColor.rgb *= 1.0 - 0.38 * step(lbOver, 0.42); // drawn: a flat damp band, and nothing else
  #endif
  #endif
  #include <lights_toon_fragment>`).replace('#include <opaque_fragment>', `
  #if defined(USE_GRADIENTMAP) && NUM_DIR_LIGHTS > 0
    if (lbFresh > 0.5) { vec3 lbV = normalize(vViewPosition), lbH = normalize(lbV + directionalLights[0].direction); float lit = clamp(dot(reflectedLight.directDiffuse, vec3(0.6)) / max(0.02, dot(diffuseColor.rgb, vec3(0.6))) * 1.4, 0.0, 1.0);
      float shine = pow(max(dot(normal, lbH), 0.0), mix(22.0, 90.0, lbWet)) * mix(0.05, 0.55, lbWet), rim = pow(1.0 - max(dot(normal, lbV), 0.0), 4.0) * 0.10;
      outgoingLight += diffuseColor.rgb * directionalLights[0].color * 0.26 * smoothstep(0.42, 0.70, min(diffuseColor.r, diffuseColor.b)); // sun coming through canvas
      outgoingLight += directionalLights[0].color * shine * lit + vec3(0.45, 0.62, 0.75) * rim * (0.35 + 0.65 * lit); }
  #endif
  #include <opaque_fragment>
  #ifdef HULL
    gl_FragColor.a = 2.0; // the mark the finish looks for
  #endif`);
