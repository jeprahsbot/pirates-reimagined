// Painted surfaces for buildings: a picture that repeats, wrapped round the plain walls and roofs, and tinted to the town's own colour.
import * as THREE from 'three';
import { ink } from './land.js';
import { onLook } from './lookbook.js';
import { TWEAKS } from './tweaks.js';
import plaster from '../art/plaster.webp';
import tiles from '../art/tiles.webp';
const PICS = { plaster: [plaster, 5, 0.5], fresh: [plaster, 5, 0.16], tiles: [tiles, 2.6, 0.9] }, kept = {}; // the picture, how many metres one of it covers, and how strongly its marks show, 0 to 1
/** Opens a picture once. Gives back the picture and its average colour, so that it can be tinted without making a wall lighter or darker. */
const open = (name) => (kept[name] ??= (async () => { const i = new Image(); i.src = PICS[name][0]; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data, mean = [0, 0, 0], q = new THREE.Color(); for (let k = 0; k < d.length; k += 4) { q.setRGB(d[k] / 255, d[k + 1] / 255, d[k + 2] / 255, THREE.SRGBColorSpace); mean[0] += q.r; mean[1] += q.g; mean[2] += q.b; }
  const k = PICS[name][2], big = document.createElement('canvas'); big.width = i.width; big.height = i.height; const w = big.getContext('2d'); w.drawImage(i, 0, 0); q.setRGB(...mean.map((v) => v / 4096)); w.globalAlpha = 1 - k; w.fillStyle = `#${q.getHexString()}`; w.fillRect(0, 0, big.width, big.height); /* a strong picture is calmed towards its own middle colour */
  const map = new THREE.CanvasTexture(big); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8; map.needsUpdate = true; return { map, mean: mean.map((v) => Math.max(0.01, v / 4096)) }; })());
/** The shared shading with a painted surface on it. It is plain colour until the picture is open, and in the drawn look. */
export function surface(name, hex, extra) {
  const m = ink(hex, extra), plain = new THREE.Color(hex); if (!TWEAKS.look.surfaces) return m; let pic = null;
  const dress = (fresh) => { const on = fresh && pic; m.map = on ? pic.map : null; m.color.copy(plain); if (on) m.color.setRGB(plain.r / pic.mean[0], plain.g / pic.mean[1], plain.b / pic.mean[2]); m.needsUpdate = true; };
  let fresh = true; onLook((f) => { fresh = f; dress(f); }); open(name).then((p) => { pic = p; dress(fresh); }, () => {}); return m;
}
/** Lays the picture on every face of a shape the right way up and at its true size, however the shape is stretched. at: a turn and a stretch to bake in first. */
export function cover(name, shape, at) {
  if (at) shape.applyMatrix4(at); const g = shape.index ? shape.toNonIndexed() : shape, p = g.attributes.position, uv = new Float32Array(p.count * 2), size = PICS[name][1], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); n.crossVectors(b, c).normalize(); u.crossVectors(UP, n); if (u.lengthSq() < 0.001) u.set(1, 0, 0); u.normalize(); v.crossVectors(n, u); for (let k = 0; k < 3; k++) { a.fromBufferAttribute(p, i + k); uv[(i + k) * 2] = a.dot(u) / size; uv[(i + k) * 2 + 1] = a.dot(v) / size; } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
