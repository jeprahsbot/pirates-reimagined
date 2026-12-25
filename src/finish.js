// The finish: draw the scene, then ink an outline wherever the depth jumps.
import * as THREE from 'three';
export function makeFinish() {
  const target = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const look = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: target.texture }, tD: { value: target.depthTexture }, uPx: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2() }, uHaze: { value: 0 }, uDull: { value: 1 }, uDark: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tC, tD; uniform vec2 uPx, uNF; uniform float uHaze, uDull, uDark, uWarm; varying vec2 v;
    float z(vec2 o) { float d = texture2D(tD, v + o * uPx).x; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
    void main() {
      float c = z(vec2(0)), e = max(z(vec2(1, 0)) + z(vec2(-1, 0)) - 2.0 * c, z(vec2(0, 1)) + z(vec2(0, -1)) - 2.0 * c) / c;
      vec3 k = texture2D(tC, v).rgb; vec2 q = (v - 0.5) * 1.5;
      k = mix(k, k * 0.12 + vec3(0.006, 0.004, 0.003), smoothstep(0.006 * uDull, 0.016 * uDull, e) * 0.9 * (1.0 - uHaze * smoothstep(500.0, 1500.0, c)));
      float lamp = smoothstep(1.15, 2.4, max(k.r, k.g)); vec3 moon = mix(k, vec3(dot(k, vec3(0.25, 0.6, 0.15))), 0.4) * vec3(0.145, 0.235, 0.41) + vec3(0.0015, 0.004, 0.010);
      k = mix(k, k * vec3(1.32, 0.86, 0.60), uWarm); k = mix(k, mix(moon, k * 0.45, lamp), uDark); // moonlight, but a lantern stays as bright as it is
      k *= 1.0 - 0.22 * dot(q, q);
      gl_FragColor = vec4(k, 1.0);
      #include <colorspace_fragment>
    }` });
  const screen = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), look); sheet.frustumCulled = false; screen.add(sheet);
  return { target, look, screen, flatCam, smooth(n) { if (target.samples !== n) { target.samples = n; target.dispose(); } } };
}
