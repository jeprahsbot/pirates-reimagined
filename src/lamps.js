// Lights at night: ships' lanterns, windows ashore and the lamp on the jetty. Soft points of light, bright enough to stay warm when the picture is darkened.
import * as THREE from 'three';
const MOST = 420;
export function makeLamps(scene) {
  const g = new THREE.BufferGeometry(), at = new Float32Array(MOST * 3), sort = new Float32Array(MOST * 3); g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('sort', new THREE.BufferAttribute(sort, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uOn: { value: 0 }, uT: { value: 0 }, uTall: { value: 800 } },
    vertexShader: `attribute vec3 sort; uniform float uT, uTall, uOn; varying float k, near; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; float px = sort.x * uTall * projectionMatrix[1][1] / max(1.0, -p.z);
      near = sort.z * smoothstep(14.0, 40.0, px); gl_PointSize = clamp(px, 17.0, 120.0); k = uOn * (0.86 + 0.14 * sin(uT * 7.0 + sort.y * 40.0) * sin(uT * 3.1 + sort.y * 17.0)); }`,
    fragmentShader: `varying float k, near; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, core = smoothstep(0.24, 0.08, r), halo = pow(max(0.0, 1.0 - r), 2.6); gl_FragColor = vec4(vec3(6.0, 3.6, 1.3) * core * k * (1.0 - near) + vec3(2.4, 1.15, 0.32) * halo * k * (1.0 - 0.72 * near), 1.0); }` });
  const points = new THREE.Points(g, m); points.frustumCulled = false; points.visible = false; points.renderOrder = 5; scene.add(points);
  const glow = new THREE.PointLight(0xffa856, 0, 26, 1.5); scene.add(glow); let n = 0;
  return { points, glow, get count() { return n; }, begin() { n = 0; }, /** real: there is a lantern to be seen there, so from close by there is only a glow round it. */ add(x, y, z, size = 1, seed = 0, real = 0) { if (n >= MOST) return; at.set([x, y, z], n * 3); sort.set([size, seed, real], n * 3); n++; },
    end(on, time, tall) { points.visible = on > 0.02 && n > 0; g.setDrawRange(0, n); m.uniforms.uOn.value = on; m.uniforms.uT.value = time; m.uniforms.uTall.value = tall / 2; if (points.visible) g.attributes.position.needsUpdate = g.attributes.sort.needsUpdate = true; } };
}
