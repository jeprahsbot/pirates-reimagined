// A shop's sign: a shaped board of painted planks, with a gilt moulding round it, gilded letters, and iron to hold it off the wall.
import * as THREE from 'three';
import { ink } from './land.js';
const W = 5.4, LOW = 1.22, HIGH = 1.78, PX = 200, wide = W * PX, tall = HIGH * PX; // metres, and dots to a metre
/** The outline: square shoulders, and a swept rise in the middle. */
const outline = (inset = 0) => { const s = new THREE.Shape(), x = W / 2 - inset, b = inset, m = LOW - inset, t = HIGH - inset, c = 0.2; s.moveTo(-x + c, b); s.lineTo(x - c, b); s.quadraticCurveTo(x - c, b + c, x, b + c); s.lineTo(x, m - c); s.quadraticCurveTo(x - c, m - c, x - c, m); s.lineTo(1.5, m); s.bezierCurveTo(1.05, m, 1.05, t, 0.5, t); s.lineTo(-0.5, t); s.bezierCurveTo(-1.05, t, -1.05, m, -1.5, m); s.lineTo(-x + c, m); s.quadraticCurveTo(-x + c, m - c, -x, m - c); s.lineTo(-x, b + c); s.quadraticCurveTo(-x + c, b + c, -x + c, b); return s; };
const EMBLEM = { // small, gilt, in the rise; drawn about 0, 0, some 60 dots high
  cask(x) { x.beginPath(); x.moveTo(-32, -20); x.quadraticCurveTo(0, -32, 32, -20); x.quadraticCurveTo(38, 0, 32, 20); x.quadraticCurveTo(0, 32, -32, 20); x.quadraticCurveTo(-38, 0, -32, -20); x.fill(); x.save(); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#2a2016'; x.lineWidth = 5; for (const q of [-20, 20]) { x.beginPath(); x.moveTo(q, -34); x.lineTo(q, 34); x.stroke(); } x.lineWidth = 2; for (const q of [-8, 8]) { x.beginPath(); x.moveTo(-40, q); x.lineTo(40, q); x.stroke(); } x.restore(); },
};
function face(text, under, emblem, ground) {
  const c = document.createElement('canvas'); c.width = wide; c.height = tall; const x = c.getContext('2d'), rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  for (let i = 0, y = 0, h = tall / 5; i < 5; i++, y += h) { x.fillStyle = ground ?? '#20392f'; x.fillRect(0, y, wide, h); x.fillStyle = `rgba(${i % 2 ? '255,250,220' : '0,8,6'},${0.03 + (i % 3) * 0.02})`; x.fillRect(0, y, wide, h); for (let k = 0; k < 60; k++) { x.strokeStyle = k % 3 ? 'rgba(8,20,16,0.20)' : 'rgba(150,180,150,0.10)'; x.lineWidth = 0.6 + rnd() * 1.8; const a = rnd() * wide, q = y + rnd() * h, l = 80 + rnd() * 320; x.beginPath(); x.moveTo(a, q); x.quadraticCurveTo(a + l / 2, q + rnd() * 6 - 3, a + l, q); x.stroke(); } x.fillStyle = 'rgba(4,10,8,0.7)'; x.fillRect(0, y - 1.5, wide, 3); } // planks
  for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(150,120,80,${0.10 + rnd() * 0.25})`; const e = rnd() < 0.5 ? rnd() * 50 : tall - LOW * PX + rnd() * 30; x.fillRect(rnd() * wide, tall - e, 4 + rnd() * 26, 1 + rnd() * 2.5); } // paint worn away by the weather
  const gilt = x.createLinearGradient(0, -52, 0, 52); [[0, '#fff0b8'], [0.42, '#eec465'], [0.55, '#c98f34'], [1, '#f0cf7c']].forEach(([a, b]) => gilt.addColorStop(a, b));
  /** Cut letters: a shadow under them, a lit edge above, and gold leaf between. */
  const cut = (draw, d) => { for (const [ox, oy, f] of [[d, d * 1.2, 'rgba(3,9,7,0.85)'], [-d * 0.35, -d * 0.45, '#fff8dc'], [d * 0.4, d * 0.45, '#7a4f17'], [0, 0, gilt]]) { x.save(); x.translate(ox, oy); x.fillStyle = f; draw(f === gilt); x.restore(); } };
  { const p = outline(0.17).getPoints(16); x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo']((q.x + W / 2) * PX, tall - q.y * PX)); x.closePath(); x.lineWidth = 3.5; x.strokeStyle = '#d9b45a'; x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const line = (t, size, y, gap, d, max) => { x.font = `700 ${size}px "Big Caslon", "Hoefler Text", "Palatino Linotype", Palatino, Georgia, serif`; x.letterSpacing = `${gap}px`; x.save(); x.translate(wide / 2 + gap / 2, y); cut(() => { x.translate(0, 0); x.fillText(t, 0, 0, max); }, d); x.restore(); x.letterSpacing = '0px'; };
  line(text, 150, tall - 88, 20, 5, wide - 150); if (under) line(under, 36, tall - 44, 7, 1.6, wide - 260);
  if (emblem) { x.save(); x.translate(wide / 2, 62); cut(() => EMBLEM[emblem](x), 3); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Hung with its foot at y = 0 and facing +z. off: how far it stands from the wall. */
export function makeSign(text, under, emblem, off = 0.4, ground = null) {
  const g = new THREE.Group(), map = face(text, under, emblem, ground), s = outline(), geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / HIGH);
  g.add(new THREE.Mesh(geo, [ink(0xffffff, { map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.22 }), ink(0x3a2a1c)])); // a little light of its own, so that it can be read in the shade
  const rim = s.getPoints(10).map((q) => new THREE.Vector3(q.x, q.y, 0.12)), path = new THREE.CurvePath(); for (let i = 0; i < rim.length; i++) { const a = rim[i], b = rim[(i + 1) % rim.length]; if (a.distanceTo(b) > 0.001) path.add(new THREE.LineCurve3(a, b)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 220, 0.055, 6, true), ink(0xd9a441)));
  const iron = ink(0x24201d); for (const q of [-1.9, 1.9]) for (const h of [0.3, LOW - 0.25]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, off), iron); o.position.set(q, h, -off / 2); g.add(o); }
  return g;
}
