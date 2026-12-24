// The finish: draw the scene, then ink an outline wherever the depth jumps.
import * as THREE from 'three';
export function makeFinish() {
  const target = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const look = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: target.texture }, tD: { value: target.depthTexture }, uPx: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2() }, uHaze: { value: 0 }, uDull: { value: 1 } },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tC, tD; uniform vec2 uPx, uNF; uniform float uHaze, uDull; varying vec2 v;
    float z(vec2 o) { float d = texture2D(tD, v + o * uPx).x; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
    void main() {
      float c = z(vec2(0)), e = max(z(vec2(1, 0)) + z(vec2(-1, 0)) - 2.0 * c, z(vec2(0, 1)) + z(vec2(0, -1)) - 2.0 * c) / c;
      vec3 k = texture2D(tC, v).rgb; vec2 q = (v - 0.5) * 1.5;
      k = mix(k, k * 0.12 + vec3(0.006, 0.004, 0.003), smoothstep(0.006 * uDull, 0.016 * uDull, e) * 0.9 * (1.0 - uHaze * smoothstep(500.0, 1500.0, c)));
      k *= 1.0 - 0.22 * dot(q, q);
      gl_FragColor = vec4(k, 1.0);
      #include <colorspace_fragment>
    }` });
  const screen = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), look); sheet.frustumCulled = false; screen.add(sheet);
  return { target, look, screen, flatCam, smooth(n) { if (target.samples !== n) { target.samples = n; target.dispose(); } } };
}
