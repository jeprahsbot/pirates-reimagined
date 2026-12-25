// Islands: one distance-to-shore field drives the land, the shallows, the surf and running aground.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp } from './sailing.js';
import { setShore } from './sea.js';
import { BOARD, HALF } from './size.js';
import { PORTS } from './ports.js';
import { onLook, ramp, LOOK } from './lookbook.js';
let ZONES = [[0, 0, 0, 0]]; // slides the pattern of the shore under the islands: how far, and round which harbour
let OFF = ZONES[0]; const zone = (x, z) => { if (ZONES.length > 1) { let d = 1e18; for (const q of ZONES) { const e = (q[2] - x) ** 2 + (q[3] - z) ** 2; if (e < d) { d = e; OFF = q; } } } return OFF; };

const NEAR = -140, SPAN = 220;
// Each island is a few overlapping rounds: x, z, radius.
const ISLES = [
  [[640, -400, 120], [540, -300, 85], [745, -290, 95], [690, -520, 80], [470, -345, 42]],
  [[-690, -230, 95], [-610, -330, 75], [-740, -120, 62]],
  [[120, 730, 78], [220, 770, 62], [40, 790, 50]],
  [[255, -40, 20]],
  [[440, -1230, 118], [335, -1285, 82], [410, -1115, 66]], // Port Merrow
  [[1160, 720, 120], [1065, 790, 86], [1130, 605, 70]], // San Telmo
  [[-1070, 980, 116], [-1175, 905, 86], [-1085, 1100, 70]], // Nieuw Hoorn
];
/** Every island as one circle that holds it: x, z, radius. */
const ring = (isle) => { const x = isle.reduce((n, c) => n + c[0], 0) / isle.length, z = isle.reduce((n, c) => n + c[1], 0) / isle.length; return [x, z, Math.max(...isle.map((c) => Math.hypot(c[0] - x, c[1] - z) + c[2]))]; };
export const AROUND = ISLES.map(ring);
/** Changes the islands for others. Everything that asks about the land from now on gets the new ones. */
export function setIsles(isles, shift = [0, 0]) { ISLES.splice(0, ISLES.length, ...isles); AROUND.splice(0, AROUND.length, ...isles.map(ring)); ZONES = Array.isArray(shift[0]) ? shift : [[shift[0], shift[1], 0, 0]]; OFF = ZONES[0]; TOWNS.splice(0, TOWNS.length, ...towns()); }
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
/** Metres inland (positive) or out to sea (negative). */
export function shore(x, z) {
  let d = -400; zone(x, z); const nx = x + OFF[0], nz = z + OFF[1];
  for (let i = 0; i < ISLES.length; i++) { const [p, q, R] = AROUND[i]; if (Math.hypot(x - p, z - q) > R + 425) continue; for (const [a, b, r] of ISLES[i]) { // an island too far off to matter is skipped
    const e = r - Math.hypot(x - a, z - b), k = 22, h = clamp(0.5 + (e - d) / (2 * k), 0, 1);
    d = d + (e - d) * h + k * h * (1 - h);
  } }
  return d + (noise(nx * 0.022, nz * 0.022) - 0.5) * 34 + (noise(nx * 0.07 + 9, nz * 0.07) - 0.5) * 12;
}
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const towns = () => PORTS.filter((p) => p.kind !== 'camp').map((p) => [p.x + 60, p.z + 5]), TOWNS = towns();
export const beach = (x, z) => { zone(x, z); let b = 4 + 44 * smooth(0.42, 0.68, noise((x + OFF[0]) * 0.0085 + 3, (z + OFF[1]) * 0.0085 + 7)); for (const [a, c] of TOWNS) if (Math.abs(x - a) < 150 && Math.abs(z - c) < 150) b += (82 - b) * (1 - smooth(95, 135, Math.hypot(x - a, z - c))); return b; }; // the towns stand on open sand
export function height(x, z, d = shore(x, z)) {
  if (d < 0) return d * 0.3;
  const b = beach(x, z), rough = noise((x + OFF[0]) * 0.09, (z + OFF[1]) * 0.09) - 0.5;
  return Math.min(d, b) * 0.075 + smooth(b, b + 5, d) * (9 + rough * 5) + smooth(b + 34, b + 41, d) * (10 + rough * 6) + smooth(b + 72, b + 80, d) * 9 + (d > 150 ? smooth(150, 300, d) * (Math.max(0, noise(x * 0.0065, z * 0.0065) - 0.3) * 95 + rough * 12) : 0) + (d > b ? rough * 1.6 : 0);
}
let depths = null; // the picture of the depths that the water is using now
export const ink = (color, extra) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
const paint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };

export function palm() {
  const parts = [], at = (t) => [2.4 * t * t, 10 * t];
  for (let i = 0; i < 5; i++) {
    const [x0, y0] = at(i / 5), [x1, y1] = at((i + 1) / 5), g = new THREE.CylinderGeometry(0.34 - i * 0.03, 0.42 - i * 0.03, Math.hypot(x1 - x0, y1 - y0) + 0.1, 6);
    g.rotateZ(-Math.atan2(x1 - x0, y1 - y0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); parts.push(paint(g, i % 2 ? 0x9a5f33 : 0x84502b));
  }
  for (let f = 0; f < 8; f++) {
    const p = [], len = 5.2 + (f % 3) * 0.5; const P = (t, s) => [len * t, 1.5 * Math.sin(t * 2.6) - 2.6 * t * t - Math.abs(s) * 0.45, s * 1.15 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12))];
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = P(i / 4, 0), b = P((i + 1) / 4, 0), c = P((i + 1) / 4, s), d = P(i / 4, s); s > 0 ? p.push(...a, ...d, ...c, ...a, ...c, ...b) : p.push(...a, ...c, ...d, ...a, ...b, ...c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    g.rotateY(f * Math.PI / 4 + 0.2); g.translate(2.4, 10, 0); parts.push(paint(g, f % 2 ? 0x4f8f2c : 0x6bab35));
  }
  return mergeGeometries(parts);
}
/** The same ground with its corners rubbed off: every corner shares one slope and one colour with its neighbours. */
function rounded(pos, col, flat) {
  const at = new Map(), n = pos.length / 3, fn = flat.attributes.normal.array, id = new Uint32Array(n), sum = []; for (let i = 0; i < n; i++) { const k = Math.round((pos[i * 3] + 9000) * 4) * 131072 + Math.round((pos[i * 3 + 2] + 9000) * 4); let j = at.get(k); if (j === undefined) { j = sum.length / 7; at.set(k, j); sum.push(0, 0, 0, 0, 0, 0, 0); } id[i] = j; for (let q = 0; q < 3; q++) { sum[j * 7 + q] += fn[i * 3 + q]; sum[j * 7 + 3 + q] += col[i * 3 + q]; } sum[j * 7 + 6]++; }
  const N = new Float32Array(n * 3), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const j = id[i] * 7, l = Math.hypot(sum[j], sum[j + 1], sum[j + 2]) || 1; for (let q = 0; q < 3; q++) { N[i * 3 + q] = sum[j + q] / l; C[i * 3 + q] = sum[j + 3 + q] / sum[j + 6]; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', flat.attributes.position); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
/** Sand, turf and rock, told apart by how high and how steep the ground is. */
function earth(sh) {
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_toon_fragment>', `#ifdef USE_GRADIENTMAP
    if (lbFresh > 0.5) { vec3 up = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float far = length(vViewPosition), n1 = lbn(vLW * 0.045), n2 = lbn(vLW * 0.21 + 7.0), n3 = lbn(vLW * 0.9), n4 = 1.0 - smoothstep(40.0, 260.0, far);
      float turf = smoothstep(3.3, 5.0, vLW.y + (n2 - 0.5) * 2.6 + (n1 - 0.5) * 1.6), steep = 1.0 - smoothstep(0.60, 0.80, up.y + (n2 - 0.5) * 0.18);
      vec3 sand = mix(vec3(0.72, 0.56, 0.34), vec3(0.86, 0.72, 0.49), n1 * 0.6 + n3 * 0.4), green = mix(vec3(0.085, 0.165, 0.035), vec3(0.235, 0.300, 0.075), n2 * 0.65 + n3 * 0.35); green = mix(green, vec3(0.33, 0.30, 0.12), smoothstep(0.62, 0.85, n1) * 0.55); vec3 crag = mix(vec3(0.17, 0.135, 0.11), vec3(0.42, 0.35, 0.28), lbn(vLW * vec3(0.22, 1.1, 0.22)) * 0.6 + n3 * 0.4);
      vec3 q = mix(mix(sand, green, turf), crag, steep * smoothstep(2.0, 5.0, vLW.y)); if (n4 > 0.01) q *= 1.0 + (lbn(vLW * vec3(3.1, 1.0, 3.1)) - 0.5) * mix(0.18, 0.7, turf) * n4; q *= mix(vec3(1.0), vec3(0.60, 0.55, 0.50), 1.0 - smoothstep(0.35, 1.0, vLW.y + (n3 - 0.5) * 0.3));
      diffuseColor.rgb = q; }
  #endif
  #include <lights_toon_fragment>`);
}
/** paths: the ways people walk, as [from, by, to], kept free of boulders. clear: circles [x, z, r] with nothing growing in them. */
export function makeLand(paths = [], clear = []) {
  const group = new THREE.Group(), SIZE = Math.round(BOARD * 0.255 / 4) * 4, data = new Uint8Array(SIZE * SIZE), cell = (v) => clamp(Math.floor((v + HALF) / BOARD * SIZE), 0, SIZE - 1);
  for (const [a, b, r] of AROUND) { const R = r + 190, i0 = cell(a - R), i1 = cell(a + R), j1 = cell(b + R); if (a + R < -HALF || a - R > HALF) continue; /* only near the islands: the rest is deep */ for (let j = cell(b - R); j <= j1; j++) for (let i = i0; i <= i1; i++) data[j * SIZE + i] = clamp((shore((i + 0.5) / SIZE * BOARD - HALF, (j + 0.5) / SIZE * BOARD - HALF) - NEAR) / SPAN, 0, 1) * 255; }
  const tex = new THREE.DataTexture(data, SIZE, SIZE, THREE.RedFormat); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; depths?.dispose(); depths = tex; setShore(tex, NEAR, SPAN);
  const pos = [], col = [], palms = [], rocks = [], C = (h) => new THREE.Color(h);
  const sand = [C(0xf1d694), C(0xe8c983)], grass = [C(0x8fae35), C(0x7a9c2e), C(0xa3b840)], rock = [C(0x5a463f), C(0x4a3a37), C(0x6b554a)], wet = C(0xcfae6e);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), n = new THREE.Vector3();
  for (const isle of ISLES) {
    const STEP = isle.main ? 6 : 4, wall = BOARD / 2, x0 = Math.max(-wall, Math.min(...isle.map((c) => c[0] - c[2])) - 40), x1 = Math.min(wall - STEP, Math.max(...isle.map((c) => c[0] + c[2])) + 40), z0 = Math.max(-wall, Math.min(...isle.map((c) => c[1] - c[2])) - 40), z1 = Math.min(wall - STEP, Math.max(...isle.map((c) => c[1] + c[2])) + 40), own = isle.main ? ISLES.filter((q) => !q.main).map((q) => [Math.min(...q.map((c) => c[0] - c[2])) - 40, Math.max(...q.map((c) => c[0] + c[2])) + 40, Math.min(...q.map((c) => c[1] - c[2])) - 40, Math.max(...q.map((c) => c[1] + c[2])) + 40]) : [];
    const rows = Math.ceil((z1 - z0) / STEP) + 1, line = (x) => { const l = new Float32Array(rows); for (let j = 0; j < rows; j++) l[j] = height(x, z0 + j * STEP); return l; }; let ahead = line(x0);
    for (let x = x0; x < x1; x += STEP) { const here = ahead; ahead = line(x + STEP); for (let j = 0; j + 1 < rows; j++) { const z = z0 + j * STEP;
      if (own.some((q) => x > q[0] && x + STEP < q[1] && z > q[2] && z + STEP < q[3])) continue; // the harbour's own piece of land is drawn finer, by itself
      const h = [here[j], ahead[j], ahead[j + 1], here[j + 1]]; if (Math.max(...h) < -2) continue;
      const v = [[x, h[0], z], [x + STEP, h[1], z], [x + STEP, h[2], z + STEP], [x, h[3], z + STEP]];
      for (const t of [[0, 2, 1], [0, 3, 2]]) {
        const [a, b, c] = t.map((q) => v[q]); A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); n.crossVectors(A, B).normalize();
        const y = (a[1] + b[1] + c[1]) / 3, r = hash(a[0] + t[1], a[2]);
        const patch = noise(x * 0.05, z * 0.05), tone = n.y < 0.72 ? rock[r * 3 | 0] : y < 0.5 ? wet : y < 4.2 ? sand[patch > 0.5 ? 1 : 0] : grass[patch > 0.62 ? 2 : patch > 0.36 ? 0 : 1];
        for (const q of [a, b, c]) { pos.push(...q); col.push(tone.r, tone.g, tone.b); }
      }
      const r = hash(x * 0.31, z * 0.17), y = h[0], flat = Math.max(...h) - Math.min(...h) < 1.2;
      if (flat && y > 1.2 && r > (y < 4.2 ? 0.965 : 0.93)) palms.push([x, y, z, r]);
      else if (y > -1.6 && y < 1.6 && r > 0.955 && beach(x, z) < 16) rocks.push([x, y, z, hash(x, z)]);
      else if (flat && y > 1 && r < 0.022) rocks.push([x, y, z, 0.05]);
    } }
  }
  for (const l of [palms, rocks]) for (let i = l.length - 1; i >= 0; i--) if (clear.some(([a, b, r]) => Math.hypot(l[i][0] - a, l[i][2] - b) < r)) l.splice(i, 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3();
  const place = (geo, mat, list, f) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((p, i) => { q.setFromAxisAngle(up, p[3] * 900); f(p, s); m4.compose(new THREE.Vector3(p[0], p[1] - 0.3, p[2]), q, s); im.setMatrixAt(i, m4); }); im.frustumCulled = false; group.add(im); return im; };
  const soft = rounded(pos, col, g), ground = new THREE.Mesh(g, ink(0xffffff, { vertexColors: true })), turf = ground.material; turf.onBeforeCompile = earth; ground.receiveShadow = true; group.add(ground); group.userData.ground = [ground, g, soft]; ground.geometry = LOOK.fresh ? soft : g;
  const grove = place(palm(), ink(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), palms, (p, v) => v.setScalar(0.9 + hash(p[0], p[2]) * 0.6));
  const crag = new THREE.CylinderGeometry(1.3, 3.6, 9, 6, 3), cp = crag.attributes.position; crag.translate(0, 3, 0);
  for (let i = 0; i < cp.count; i++) { const k = 0.8 + 0.45 * hash(Math.round(cp.getX(i) * 9), Math.round(cp.getY(i) * 3) + Math.round(cp.getZ(i) * 9)); cp.setX(i, cp.getX(i) * k); cp.setZ(i, cp.getZ(i) * k); }
  const cg = crag.toNonIndexed(); cg.computeVertexNormals();
  const off = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * k, z - az - dz * k); };
  for (let i = rocks.length - 1; i >= 0; i--) if (paths.some(([a, b, c]) => off(rocks[i][0], rocks[i][2], a, b) < 13 || off(rocks[i][0], rocks[i][2], b, c) < 13)) rocks.splice(i, 1);
  place(cg, ink(0x5d4a44), rocks, (p, v) => { const k = p[3] < 0.06 ? 0.3 : 0.5 + p[3]; v.set(k, k * (0.7 + p[3] * 0.8), k); });
  group.userData.fell = (x, z) => { const i = palms.findIndex((p) => Math.hypot(p[0] - x, p[2] - z) < 0.1); if (i >= 0) { grove.setMatrixAt(i, m4.makeScale(0, 0, 0)); grove.instanceMatrix.needsUpdate = true; } };
  group.userData.solid = [...palms.map((p) => [p[0], p[2], 0.45]), ...rocks.map((p) => [p[0], p[2], 3.4 * (p[3] < 0.06 ? 0.3 : 0.5 + p[3])])]; // trunks and crags, for anyone on foot
  return group;
}
export const GULLS = { ship: 2, isle: 4, most: 18 };
/** How far off a ship's gull is, 0 with her to 1 gone: a visit now and then near land, hardly ever far out. */
export const gullAway = (i, t, near) => { const q = Math.sin(t * (0.021 + i * 0.008) + i * 2.6 - 0.4) - (near ? 0.35 : 0.9); return clamp(1 - q * 6, 0, 1); };
/** Gulls wheeling over the islands, and one or two that visit the ship. */
export function makeGulls() {
  const wing = (s) => { const g = new THREE.BufferGeometry(), v = [0, 0, -0.5, s * 1.5, 0.25, -0.35, 0, 0, 0.45, s * 1.5, 0.25, -0.35, s * 1.4, 0.2, 0.35, 0, 0, 0.45, s * 1.5, 0.25, -0.35, s * 3, 0, 0.55, s * 1.4, 0.2, 0.35]; g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const c = new Float32Array(27).fill(1); c.set([0.05, 0.05, 0.06], 21); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), white = new THREE.MeshBasicMaterial({ color: 0xffffff }), beak = new THREE.MeshBasicMaterial({ color: 0xe8a02e });
  const bodyG = new THREE.SphereGeometry(0.42, 6, 5); bodyG.scale(0.8, 0.7, 2.6); const beakG = new THREE.ConeGeometry(0.13, 0.6, 5); beakG.rotateX(-Math.PI / 2); beakG.translate(0, 0, -1.3);
  const group = new THREE.Group(), L = wing(-1), R = wing(1);
  const isles = AROUND.filter((a) => a[2] > 60 && a[2] < 400), n = GULLS.ship + Math.min(GULLS.most, isles.length * GULLS.isle);
  const birds = Array.from({ length: n }, (_, i) => { const g = new THREE.Group(), l = new THREE.Mesh(L, m), r = new THREE.Mesh(R, m); g.add(l, r, new THREE.Mesh(bodyG, white), new THREE.Mesh(beakG, beak)); group.add(g); return { g, l, r, a: i * 2.4, k: 0.35 + hash(i, 4) * 0.65, w: (0.12 + hash(i, 7) * 0.12) * (i % 3 ? 1 : -1) }; });
  return { group, birds, update(t, ship, dist, near = true) {
    const sc = clamp(dist / 170, 0.8, 1.8); group.visible = dist < 1400;
    for (const [i, b] of birds.entries()) { const home = i < GULLS.ship ? null : isles[(i - GULLS.ship) % isles.length], away = home ? 0 : gullAway(i, t, near), a = b.a + t * b.w * (home ? 0.7 : 1), r = home ? 60 + b.k * 110 : 28 + b.k * 32 + away * away * 420; b.with = !home && away < 0.5; b.g.visible = away < 1; if (!b.g.visible) continue; b.g.position.set((home ? home[0] : ship.x) + Math.cos(a) * r, (home ? 40 : 17) + b.k * 14, (home ? home[1] : ship.z) + Math.sin(a) * r * 0.8); b.g.rotation.set(0, -a + (b.w > 0 ? Math.PI : 0), b.w > 0 ? 0.25 : -0.25); b.g.scale.setScalar(sc); const f = Math.sin(t * 7 + b.a * 5) * (0.12 + 0.4 * Math.max(0, Math.sin(t * 0.7 + b.a))); b.l.rotation.z = -f; b.r.rotation.z = f; }
  } };
}
