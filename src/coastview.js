// What you see from the deck on a long passage: real coastlines coming up out of the haze, towns, distant sails and things in the water.
import * as THREE from 'three';
import { painter } from './painter.js';
import { SHAPES, at } from './chart.js';
import { ink, palm } from './land.js';
import { PASS } from './passage.js';
import { PLACES, RANGES } from './places.js';
import { seaUniforms, setShore, slide } from './sea.js';
import { LOOK } from './seas.js';
const WIDE = 3200; // metres across the picture of the shallows on a passage
const U = PASS.unit, SIDE = 24, N = 30, STEP = SIDE / N, FAT = 0.4, VIEW = 46, T = 64, NEAR = -140, SPAN = 220; // miles across a piece of coast; squares along it; how much every shore is thickened, so that thin cays show
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const RINGS = SHAPES.map((r) => ({ r, x0: Math.min(...r.map((p) => p[0])), x1: Math.max(...r.map((p) => p[0])), y0: Math.min(...r.map((p) => p[1])), y1: Math.max(...r.map((p) => p[1])) })), PEAKS = RANGES.map(([l, h]) => ({ l: l.map(([a, b]) => at(a, b)), h }));
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); };
/** Miles inland (positive) or offshore, at every corner of one piece: (N + 3)² of them, one square over the edge all round. */
export function reach(ci, cj) {
  const M = N + 3, out = new Float32Array(M * M), X = ci * SIDE - STEP, Y = cj * SIDE - STEP, R = 11, l = [], rings = RINGS.filter((q) => q.x1 > X - R && q.x0 < X + SIDE + R + 2 && q.y1 > Y - R && q.y0 < Y + SIDE + R + 2);
  for (const { r } of rings) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (Math.max(a[0], b[0]) > X - R && Math.min(a[0], b[0]) < X + SIDE + R + 2 && Math.max(a[1], b[1]) > Y - R && Math.min(a[1], b[1]) < Y + SIDE + R + 2) l.push([a, b]); }
  if (!rings.length) return null;
  for (let j = 0; j < M; j++) { const y = Y + j * STEP + 1e-4, cut = []; for (const { r } of rings) for (let i = 0; i < r.length; i++) { const [a, b] = r[i], [c, d] = r[(i + 1) % r.length]; if ((b > y) !== (d > y)) cut.push(a + (y - b) / (d - b) * (c - a)); }
    for (let i = 0; i < M; i++) { const x = X + i * STEP; let d = R, n = 0; for (const [a, b] of l) { const e = seg(x, y, a, b); if (e < d) d = e; } for (const q of cut) if (q > x) n++; out[j * M + i] = (n % 2 ? d : -d) + FAT; } }
  return out;
}
/** Height in metres on the screen, for a spot so many miles inland. */
export function rise(x, y, d) {
  if (d < 0) return d * 26; let h = Math.min(d, 0.5) * 9 + clamp(d - 0.5, 0, 3) * 4.5 + clamp(d - 0.7, 0, 5) * noise(x * 0.35, y * 0.35) * 8 + clamp(d - 3, 0, 8) * noise(x * 0.13 + 7, y * 0.13) * 7; let top = 0;
  for (const p of PEAKS) { let e = 99; for (let i = 0; i + 1 < p.l.length; i++) e = Math.min(e, seg(x, y, p.l[i], p.l[i + 1])); if (p.l.length === 1) e = Math.hypot(x - p.l[0][0], y - p.l[0][1]); const w = 6 + p.h * 0.32; if (e < w * 2) top = Math.max(top, p.h * 3.4 * Math.exp(-((e / w) ** 2) * 1.6)); } return h + top * clamp(d / 3.5, 0, 1) * (0.62 + 0.76 * noise(x * 0.5, y * 0.5));
}
export function makeCoast() {
  const g = new THREE.Group(), pieces = new Map(), towns = new Map(), things = new Map(), C = (h) => new THREE.Color(h), sand = [C(0xf1d694), C(0xe8c983)], green = [C(0x8fae35), C(0x7a9c2e), C(0x6b8f2d), C(0x9db43d)], rock = [C(0x6b5a4c), C(0x7a6656)], wood = ink(0xffffff, { vertexColors: true }), leaf = ink(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), palmG = palm(), bushG = (() => { const p = painter(); p.add(new THREE.IcosahedronGeometry(1, 0).scale(1, 0.8, 1), 0x4f7a2c, 0, 0.5, 0); p.add(new THREE.IcosahedronGeometry(0.7, 0), 0x6b9a35, 0.7, 0.4, 0.4); return p.mesh().geometry; })();
  g.visible = false; const data = new Uint8Array(T * T).fill(0), tex = new THREE.DataTexture(data, T, T, THREE.RedFormat); tex.minFilter = tex.magFilter = THREE.LinearFilter; let dim = false, was = null, mid = null, built = 0; const off = { x: 0, z: 0 };
  const depth = (x, y) => { const ci = Math.floor(x / SIDE), cj = Math.floor(y / SIDE), p = pieces.get(`${ci},${cj}`); if (!p?.d) return -5; const u = (x - ci * SIDE) / STEP + 1, v = (y - cj * SIDE) / STEP + 1, i = Math.floor(u), j = Math.floor(v), f = u - i, k = v - j, M = N + 3, D = p.d; return (D[j * M + i] * (1 - f) + D[j * M + i + 1] * f) * (1 - k) + (D[(j + 1) * M + i] * (1 - f) + D[(j + 1) * M + i + 1] * f) * k; };
  function build(ci, cj) {
    const id = `${ci},${cj}`, d = reach(ci, cj), p = { d, ci, cj, group: null }; pieces.set(id, p); built++; if (!d || !d.some((q) => q > -0.4)) return;
    const M = N + 3, X = ci * SIDE, Y = cj * SIDE, H = new Float32Array(M * M), pos = [], col = [], trees = [], palms = []; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = rise(X + (i - 1) * STEP, Y + (j - 1) * STEP, d[j * M + i]);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(); for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) {
      const h = [H[j * M + i], H[j * M + i + 1], H[(j + 1) * M + i + 1], H[(j + 1) * M + i]]; if (Math.max(...h) < -6) continue; const x = (i - 1) * STEP * U, z = (j - 1) * STEP * U, s = STEP * U, v = [[x, h[0], z], [x + s, h[1], z], [x + s, h[2], z + s], [x, h[3], z + s]];
      for (const t of [[0, 2, 1], [0, 3, 2]]) { const [q, w, e] = t.map((k) => v[k]); a.set(w[0] - q[0], w[1] - q[1], w[2] - q[2]); b.set(e[0] - q[0], e[1] - q[1], e[2] - q[2]); n.crossVectors(a, b).normalize(); const y = (q[1] + w[1] + e[1]) / 3, r = hash(X + i + t[1] * 0.5, Y + j), k = noise((X + i * STEP) * 0.6, (Y + j * STEP) * 0.6), tone = n.y < 0.62 ? rock[r * 2 | 0] : y < 4.6 ? sand[r * 2 | 0] : green[(k * 3.4 + r * 0.6) | 0]; for (const o of [q, w, e]) { pos.push(...o); col.push(tone.r, tone.g, tone.b); } }
      const c = (h[0] + h[1] + h[2] + h[3]) / 4; for (let k = 0; k < 3; k++) { const r = hash(X + i * 3.1 + k, Y + j * 1.7), u = hash(r * 99, k), w = hash(k + 3, r * 77), y = (h[0] * (1 - u) + h[1] * u) * (1 - w) + (h[3] * (1 - u) + h[2] * u) * w; if (y > 6 && r > 0.45) trees.push([x + u * s, y, z + w * s, 7 + r * 9]); else if (y > 1.6 && c < 9 && r > 0.5) palms.push([x + u * s, y, z + w * s, 1.7 + r * 1.3]); }
    }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.computeVertexNormals(); p.group = new THREE.Group(); p.group.add(new THREE.Mesh(q, wood)); const m = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), V = new THREE.Vector3();
    for (const [geo, mat, l] of [[bushG, wood, trees], [palmG, leaf, palms]]) { if (!l.length) continue; const im = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((t, i) => { Q.setFromAxisAngle(up, t[0] * 9); m.compose(V.set(t[0], t[1] - 1, t[2]), Q, S.setScalar(t[3])); im.setMatrixAt(i, m); }); im.computeBoundingSphere(); p.group.add(im); } g.add(p.group);
  }
  /** A town as seen from the sea: a few houses, and the building it is known by. */
  function town(P) {
    let [x, y] = at(P.lat, P.lon), best = null; for (let r = 0; r < 5 && !best; r += 0.4) for (let k = 0; k < 12 && !best; k++) { const u = x + Math.sin(k) * r, v = y + Math.cos(k) * r, d = depth(u, v); if (d > 0.35) best = [u, v, d]; } if (!best) return null; const p = painter(), L = LOOK[P.flag] ?? LOOK.none, n = P.big ? 13 : 5, roof = (w, h, l, c, X, Y, Z, q) => p.add(new THREE.CylinderGeometry(1, 1, l, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).translate(0, 0.5, 0).scale(w / 1.732, h / 1.5, 1).rotateY(q), c, X, Y, Z), y0 = Math.max(2, rise(...best));
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = 9 + Math.sqrt(i) * 17, X = Math.cos(a) * r, Z = Math.sin(a) * r, w = 11 + (i % 3) * 3, h = 8 + (i * 7 % 4) * 2; p.box(w, h + 14, 13, X, h / 2 - 7, Z, i % 4 ? L.wall : 0xf4efe2, i % 2 ? 0 : 0.3); roof(15, 7, w + 2, L.roof, X, h, Z, (i % 2 ? 0 : 0.3) + Math.PI / 2); }
    const top = (h, c = L.flag) => { p.tube(0.7, 0.5, h, 0, 0, 0, 0x4a3020, 5); p.box(17, 9, 0.6, 9, h - 5, 0, c); }; if (['fort', 'walls'].includes(P.mark)) { p.add(new THREE.CylinderGeometry(20, 24, 34, 8), 0xd3b27c, 0, 11, 0); for (let i = 0; i < 12; i++) p.box(5, 5, 4, Math.sin(i * 0.524) * 19, 30, Math.cos(i * 0.524) * 19, 0xc7a46c, i * 0.524); top(62); } else if (P.mark === 'church') { p.box(12, 60, 12, 0, 18, 0, 0xf2eee2); p.add(new THREE.ConeGeometry(10, 20, 4).rotateY(Math.PI / 4), L.roof, 0, 58, 0); } else if (['mill', 'gable'].includes(P.mark)) { p.add(new THREE.CylinderGeometry(6, 10, 44, 8), 0xe8dcc0, 0, 14, 0); for (const q of [0.5, 2.07]) p.box(3, 52, 1, 0, 36, 11, 0xf3e8cc, 0); p.box(52, 3, 1, 0, 36, 11, 0xf3e8cc); } else top(38);
    const m = p.mesh(), o = new THREE.Group(); m.position.y = y0; o.add(m); g.add(o); return { o, x: best[0], y: best[1], top: y0 + 74, P };
  }
  function flotsam(what) {
    const p = painter(); if (what === 'wreck') { for (let i = 0; i < 5; i++) p.box(1.2, 1.5, 19 - i * 2.4, (i - 2) * 1.5, 0.2 - Math.abs(i - 2) * 0.3, 0, i % 2 ? 0x5a3f28 : 0x6b4a30); p.limb([0, 0, -3], [6.5, 6.5, -6], 0.5, 0.3, 0x8a5f38); p.limb([-3, 0.5, 7], [7, 1, 11], 0.35, 0.25, 0x8a5f38); p.box(6, 0.2, 5, 6, 0.4, 2, 0xe8dcb8, 0.4); }
    if (what === 'wreck' || what === 'casks') for (let i = 0; i < 7; i++) p.add(new THREE.CylinderGeometry(1, 1, 2.4, 9).rotateZ(Math.PI / 2).rotateY(i * 1.3), i % 2 ? 0x9a6d3c : 0x84592f, Math.sin(i * 2.4) * (3 + i * 1.5), 0.3, Math.cos(i * 2.4) * (3 + i * 1.5));
    if (what === 'castaways') { for (let i = 0; i < 6; i++) p.box(1, 0.7, 8, (i - 2.5) * 1.05, 0.4, 0, i % 2 ? 0xa87a46 : 0x96693a); for (let i = 0; i < 3; i++) { p.tube(0.45, 0.4, 1.7, i * 1.6 - 1.6, 0.7, i - 1, [0xb8322a, 0x3f6b8c, 0xe8dcb8][i], 7); p.ball(0.42, i * 1.6 - 1.6, 2.9, i - 1, 0xb07a50); } p.limb([0.2, 0.7, 2], [0.2, 7, 2], 0.14, 0.1, 0x6a4526); p.box(2.6, 1.8, 0.1, 1.6, 6, 2, 0xf4efe2); }
    if (what === 'boat') { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.box(0.25, 1.2, 1.9, s * (1.7 - Math.abs(i - 2) ** 2 * 0.28), 0.6, (i - 2) * 1.75, i % 2 ? 0x8a5a30 : 0x7a4d28, -s * (i - 2) * 0.17); p.box(2.9, 0.2, 7, 0, 0.3, 0, 0x5a3820); for (const q of [-1.7, 0.8]) p.box(3, 0.2, 0.7, 0, 1, q, 0xa87a46); }
    const m = p.mesh(); m.scale.setScalar(1.5); g.add(m); return m;
  }
  const free = (o) => { g.remove(o); o.traverse((q) => { if (q.isInstancedMesh) q.dispose(); if (q.geometry && q.geometry !== palmG && q.geometry !== bushG) q.geometry.dispose(); }); };
  function tidy(v) { for (const [k, p] of pieces) if (Math.hypot((p.ci + 0.5) * SIDE - v.x, (p.cj + 0.5) * SIDE - v.y) > VIEW + 40) { if (p.group) free(p.group); pieces.delete(k); } for (const [k, t] of towns) if (Math.hypot(t.x - v.x, t.y - v.y) > VIEW + 20) { free(t.o); towns.delete(k); } }
  /** Builds the nearest piece of coast still missing. True if there was one. */
  function next(v) { let best = null, d = VIEW; for (let i = Math.floor((v.x - VIEW) / SIDE); i <= (v.x + VIEW) / SIDE; i++) for (let j = Math.floor((v.y - VIEW) / SIDE); j <= (v.y + VIEW) / SIDE; j++) if (!pieces.has(`${i},${j}`)) { const e = Math.hypot(Math.max(0, Math.abs((i + 0.5) * SIDE - v.x) - SIDE / 2), Math.max(0, Math.abs((j + 0.5) * SIDE - v.y) - SIDE / 2)); if (e < d) { d = e; best = [i, j]; } } if (best) build(...best); return !!best; }
  function shallows(v) { mid = { x: v.x, y: v.y, n: built }; const W = WIDE / U; for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) data[j * T + i] = clamp((depth(v.x + ((i + 0.5) / T - 0.5) * W, v.y + ((j + 0.5) / T - 0.5) * W) * 26 - NEAR) / SPAN, 0, 1) * 255; tex.needsUpdate = true; }
  return { group: g, pieces, towns, depth, off,
    /** From the open sea: the real coast on the horizon, going along with her, so that she never comes up to it. No v: nothing. */
    far(v, x = 0, z = 0) { if (!v) { if (dim) { g.visible = false; g.position.set(0, 0, 0); this.close(); dim = false; } return; } if (!dim) { dim = true; while (next(v)); for (const p of pieces.values()) p.group?.position.set((p.ci * SIDE - v.x) * U, 0, (p.cj * SIDE - v.y) * U); for (const P of PLACES) { const [a, b] = at(P.lat, P.lon); if (Math.hypot(a - v.x, b - v.y) < VIEW) { const t = town(P); if (t) { towns.set(P.id, t); t.o.position.set((t.x - v.x) * U, 0, (t.y - v.y) * U); } } } } g.position.set(x, 0, z); },
    open(v) { this.far(null); was = { t: seaUniforms.uShore.value, w: seaUniforms.uShoreW.value, r: seaUniforms.uShoreR.value.clone() }; off.x = off.z = 0; slide(0, 0); g.visible = true; while (next(v)); setShore(tex, NEAR, SPAN, WIDE); shallows(v); this.update(v, [], 0); },
    close() { g.visible = false; if (was) setShore(was.t, was.r.x, was.r.y, was.w); was = null; slide(0, 0); seaUniforms.uShoreAt.value.set(0, 0); for (const o of things.values()) free(o); things.clear(); for (const p of pieces.values()) if (p.group) free(p.group); pieces.clear(); for (const t of towns.values()) free(t.o); towns.clear(); },
    /** v: where she is on the chart. seen: the finds in sight. The sea and everything on it is drawn round her. */
    update(v, seen, time, heightAt = () => 0) {
      next(v); tidy(v); slide(off.x, off.z); if (Math.hypot(mid.x - v.x, mid.y - v.y) > 3 || mid.n !== built) shallows(v); seaUniforms.uShoreAt.value.set((mid.x - v.x) * U, (mid.y - v.y) * U);
      for (const p of pieces.values()) p.group?.position.set((p.ci * SIDE - v.x) * U, 0, (p.cj * SIDE - v.y) * U);
      for (const P of PLACES) if (!towns.has(P.id)) { const [x, y] = at(P.lat, P.lon); if (Math.hypot(x - v.x, y - v.y) < VIEW) { const t = town(P); if (t) towns.set(P.id, t); } } for (const t of towns.values()) t.o.position.set((t.x - v.x) * U, 0, (t.y - v.y) * U);
      for (const [s, o] of things) if (!seen.includes(s)) { free(o); things.delete(s); } for (const s of seen) if (s.kind === 'find') { let o = things.get(s); if (!o) things.set(s, o = flotsam(s.what)); const x = (s.x - v.x) * U, z = (s.y - v.y) * U; o.position.set(x, heightAt(x, z), z); o.rotation.set(Math.sin(time * 1.1) * 0.08, -s.head * Math.PI / 180, Math.sin(time * 0.8 + 1) * 0.09); }
    } };
}
