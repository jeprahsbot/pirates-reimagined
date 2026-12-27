// The ships, built in code: a sloop, a schooner, a brigantine and a three-masted ship. What each one is made of is in the table SHIPS below.
// The sloop is a Bermuda-type sloop, built to the proportions of the sloop Mediator (Admiralty plan of 1745, ZAZ6368, Greenwich).
// Metres. Bow points to -z, starboard is +x, y = 0 is the waterline. Sizes read from the plan and its spar table:
//   deck 18.7 (61 ft 4 in), beam 6.45 (21 ft 2 in), mast raked about 8.6 degrees, bowsprit 15.9, boom 19.1, gaff 8.4,
//   topmast 6.2, crossjack yard 12.1, topsail yard 8.0, flying jibboom 10.3. Gun places, colours and sail cut are ours.
import * as THREE from 'three';
import { seaUniforms } from './sea.js';
import { wakeUniforms } from './wakes.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp } from './sailing.js';
import { ink } from './land.js';
import { pirate } from './crew.js';
import { TYPES, typeOf } from './types.js';
import { shown } from './colours.js';
import { bunting, pacer, ripple } from './flagpole.js';
import { painter } from './painter.js';
import { gilding, sternEdge, sternZ } from './gilding.js';

const rad = Math.PI / 180;
const mat = (color, extra) => ink(color, extra);
const wood = mat(0x8a5a30), dark = mat(0x2b221c), spar = mat(0xb98a4e), iron = mat(0x23262a), deckM = mat(0xc9a873);
// cream canvas with stitched seams: whole, split along a seam, in ribbons, or patched
function cloth(state) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#f6e8c9'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c2a97c'; for (let i = 1; i < 7; i++) x.fillRect(i * 36.6, 0, 3, 256);
  x.fillStyle = '#d9c194'; x.fillRect(0, 70, 256, 4); x.fillRect(0, 150, 256, 4); x.strokeStyle = '#8d7450'; x.lineWidth = 7; x.strokeRect(0, 0, 256, 256);
  const tear = (cx, y0, y1, w) => { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(cx, y0); for (let i = 1; i < 12; i++) x.lineTo(cx + w * Math.sin(i / 12 * Math.PI) + (i % 2 ? 5 : -5), y0 + (y1 - y0) * i / 12); x.lineTo(cx, y1); for (let i = 11; i > 0; i--) x.lineTo(cx - w * Math.sin(i / 12 * Math.PI) + (i % 2 ? 6 : -4), y0 + (y1 - y0) * i / 12); x.fill(); x.globalCompositeOperation = 'source-over'; };
  if (state === 'split') { tear(148, 40, 225, 15); tear(75, 120, 190, 7); }
  if (state === 'ribbons') for (let i = 0; i < 7; i++) tear(18 + i * 37, 14 + (i * 53) % 60, 300, 17 + (i * 7) % 9);
  if (state === 'patched') for (const [px, py, w, h] of [[132, 60, 34, 52], [128, 130, 40, 60], [62, 128, 28, 44]]) { x.fillStyle = '#cdb27e'; x.fillRect(px, py, w, h); x.strokeStyle = '#7d6440'; x.lineWidth = 3; x.setLineDash([6, 5]); x.strokeRect(px, py, w, h); x.setLineDash([]); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return ink(0xffffff, { map: t, side: THREE.DoubleSide, alphaTest: 0.5 });
}
const canvas = cloth('whole'), torn = { split: cloth('split'), ribbons: cloth('ribbons'), patched: cloth('patched') };
const clothFor = (v) => (v === 0 ? torn.ribbons : v < 0.7 ? torn.split : v < 1 ? torn.patched : canvas);

for (const m of [canvas, ...Object.values(torn)]) m.fog = false; // sails show over the haze, however near it is drawn
const curve = (pts) => (t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (t - a) / (b - a); } return pts.at(-1)[1]; };
// the sloop's lines, by t: 0 at the stern, 1 at the stem. The others are the same lines stretched, or their own where it matters.
const BEAM = [[0, 1.95], [0.1, 2.42], [0.25, 2.86], [0.4, 3.08], [0.55, 3.2], [0.66, 3.22], [0.75, 3.1], [0.82, 2.8], [0.88, 2.32], [0.93, 1.7], [0.97, 0.95], [1, 0.1]];
const RAIL = [[0, 2.85], [0.135, 2.54], [0.27, 2.3], [0.4, 2.1], [0.43, 1.72], [0.6, 1.6], [0.8, 1.76], [0.9, 1.98], [1, 2.3]];
const FOOT = [[0, 2.05], [0.135, -3.05], [0.5, -2.7], [0.84, -2.42], [0.9, -2.15], [0.94, -1.65], [0.97, -0.9], [0.99, 0.2], [1, 1.9]]; // sternpost, keel, stem
const FULL = [[0, 0.25], [0.15, 0.1], [0.38, 0.85], [0.55, 1], [0.7, 0.95], [0.85, 0.55], [1, 0.1]];
const BLUFF = [[0, 2.15], [0.1, 2.6], [0.25, 2.98], [0.4, 3.16], [0.55, 3.22], [0.7, 3.22], [0.8, 3.12], [0.87, 2.85], [0.92, 2.4], [0.96, 1.6], [0.985, 0.8], [1, 0.12]];
const gaff = (mast, foot, jaw, boom, peak, on, more) => ({ kind: 'gaff', key: 'main', mast, foot, jaw, boom, peak, on, ...more });
const square = (mast, foot, head, wide, narrow, on, more) => ({ kind: 'square', key: 'top', mast, foot, head, wide, narrow, on, up: true, ...more }); // half widths; up: it hangs on the topmast
const head = (mast, tack, peak, dz, length, clew, on, more) => ({ kind: 'head', key: 'head', mast, tack, peak, dz, length, clew, on, ...more });         // out: it needs the bowsprit
const TOP3 = [0, 0, 0.7, 1, 1], ALL = [0, 0, 0, 0, 1];
/** masts: z at the waterline, rake, top of the lower mast, hound, truck. sails: on is how much of each is set at each order, from none to all. Metres. */
const SHIPS = {
  sloop: { masts: [{ z: -3.37, rake: 8.6, lower: 20.2, hound: 17.7, top: 23.9, r: 0.26 }], main: 0, sprit: [5.6, -21.2], jib: [7.45, -27.2], back: 3.7, stay: 19.6,
    sails: [gaff(0, 3.5, 15.4, 19.1, 8.17, [0, 0.32, 0.6, 1, 1]), head(0, [2.7, -9.1], 15.8, 0.6, 6.6, 3.2, [0, 0.8, 1, 1, 1]), head(0, [5.4, -19.6], 17.6, 1.2, 11.2, 4, [0, 0, 0, 1, 1], { out: true }), head(0, [7.5, -26.4], 21.4, 1.8, 12.2, 7.6, ALL, { out: true, up: true }), square(0, 14.9, 21.3, 5.7, 3.75, ALL, { low: true })],
    put: [[1.4, 0.95, 1.3, 4, 0], [1.8, 0.35, 1.7, 0.1, 1], [1.1, 0.35, 1, -5, 1]], pipe: -1.9, windlass: -6.1, leap: -0.9, duel: 0.9 },
  schooner: { masts: [{ z: -4.7, rake: 8, lower: 16.2, hound: 14.2, top: 0, r: 0.2 }, { z: 1.5, rake: 11, lower: 17, hound: 15, top: 20.4, r: 0.22 }], main: 1, sprit: [4.7, -18.2], jib: [6, -22.4], back: 3.2, stay: 15.2,
    full: [[0, 0.2], [0.15, 0.05], [0.38, 0.7], [0.55, 0.85], [0.7, 0.75], [0.85, 0.35], [1, 0.05]],
    sails: [gaff(1, 3.4, 12.4, 11.9, 6.2, [0, 0.32, 0.6, 1, 1]), gaff(0, 3.3, 11.6, 5.5, 4.4, [0, 0, 0.7, 1, 1]), head(0, [2.4, -9.6], 12.6, 0.5, 4.3, 3, [0, 0.8, 1, 1, 1]), head(0, [4.4, -17], 14.4, 0.9, 7.6, 3.6, [0, 0, 0, 1, 1], { out: true }), head(0, [5.9, -21.8], 15.6, 1, 8.6, 6, ALL, { out: true })],
    put: [[1.2, 0.85, 1.2, 5.6, 0], [1.4, 0.32, 1.5, -1.5, 1], [0.9, 0.32, 0.9, -6, 1]], pipe: -3.3, windlass: -8.1, leap: 0.7, duel: 3.6 },
  brigantine: { masts: [{ z: -7.6, rake: 1, lower: 15.4, hound: 13.6, top: 26.2, r: 0.3 }, { z: 1.1, rake: 4, lower: 18.4, hound: 16.4, top: 26.6, r: 0.3 }], main: 1, sprit: [7, -24.4], jib: [9, -30], back: 4.6, stay: 14.8, beam: BLUFF,
    sails: [gaff(1, 4.9, 14, 15.6, 7.4, [0, 0.32, 0.6, 1, 1]), square(0, 5, 12.8, 6, 6.2, [0, 0, 0, 1, 1], { key: 'main', up: false, course: true }), square(0, 13, 19.6, 6.1, 4.6, TOP3), square(0, 19.8, 23.8, 4.4, 3.1, ALL), square(1, 15.4, 21.6, 5.6, 4.1, TOP3, { low: true }),
      head(0, [3.2, -12.8], 12.4, 0.5, 5.4, 4.2, [0, 0.8, 1, 1, 1]), head(0, [6.6, -22.8], 17.6, 0.6, 11, 5.4, [0, 0, 0, 1, 1], { out: true, up: true }), head(0, [8.8, -29], 21.4, 0.6, 13, 8.6, ALL, { out: true, up: true })],
    put: [[1.5, 0.95, 1.4, 7.4, 0], [2, 0.38, 2.2, -2.2, 1], [1.3, 0.38, 1.2, -5.4, 1]], pipe: -4.1, windlass: -9, leap: 1.7, duel: 4.4, extra: [[-1.9, -8.6, 9, 'haul', 1.6], [2, 9.4, 10, 'stand', -0.4]] },
  galley: { masts: [{ z: -9.7, rake: 0, lower: 17.2, hound: 15.2, top: 29, r: 0.36 }, { z: 1.2, rake: 1, lower: 19, hound: 16.8, top: 32, r: 0.4 }, { z: 10.6, rake: 3, lower: 17.6, hound: 16.4, top: 0, r: 0.24 }], main: 1, sprit: [9.4, -29], jib: [11.6, -34.6], back: 0, stay: 16.6, beam: BLUFF, lantern: true,
    rail: [[0, 3.2], [0.12, 2.95], [0.29, 2.66], [0.3, 1.95], [0.32, 1.66], [0.6, 1.6], [0.8, 1.7], [0.825, 1.8], [0.84, 2.3], [0.93, 2.46], [1, 2.7]],
    sails: [square(1, 6.2, 15.8, 8, 8.3, [0, 0, 0, 1, 1], { key: 'main', up: false, course: true }), square(1, 16, 23.8, 8.2, 6, TOP3), square(1, 24, 28.8, 5.7, 4, ALL), square(0, 6, 14.2, 7.2, 7.4, [0, 0, 0, 1, 1], { key: 'main', up: false, course: true }), square(0, 14.4, 21.6, 7.3, 5.4, TOP3), square(0, 21.8, 26.2, 5.1, 3.6, ALL),
      { kind: 'lateen', key: 'main', mast: 2, low: [8.6, -5.4], peak: [17.6, 5.6], clew: [6.8, 6.4], on: [0, 0.9, 1, 1, 1] }, head(0, [4, -15.6], 14, 0.5, 6, 5.4, [0, 0.8, 1, 1, 1]), head(0, [8.9, -27.2], 20, 0.6, 14, 7.4, [0, 0, 0, 1, 1], { out: true, up: true })],
    put: [[1.6, 0.95, 1.5, 7.9, 0], [2.4, 0.4, 2.6, -2.9, 1], [1.5, 0.4, 1.4, -6.9, 1]], pipe: -12.6, windlass: -8.4, leap: 0.4, duel: 4.1, chief: [1.1, 9.4], extra: [[-2.4, -8, 9, 'haul', 1.6], [2.4, 12.2, 10, 'stand', -0.4], [-2.6, 5, 11, 'haul', 1.4], [2.5, -5.4, 12, 'hips', -1]] },
};
/** The three-master's rig, drawn out to fit a longer, taller hull. len, up, wide: beside her; tall: from types.js; drop: which sails she does without. */
function grow(type, { from = 'galley', len, up, wide, drop = [], sails = [], mizzen, ...more }) {
  const S = SHIPS[from], lift = 2.4 * (TYPES[type].tall - TYPES[from].tall), Y = (y) => 3.65 + lift + (y - 3.65) * up, Z = (z) => z * len, x = Math.min(1.5, wide);
  const one = (q) => ({ ...q, ...(q.kind === 'square' ? { foot: Y(q.foot), head: Y(q.head), wide: q.wide * wide, narrow: q.narrow * wide } : q.kind === 'gaff' ? { foot: Y(q.foot), jaw: Y(q.jaw), boom: q.boom * len, peak: q.peak * up } : q.kind === 'lateen' ? { low: [Y(q.low[0]), q.low[1] * up], peak: [Y(q.peak[0]), q.peak[1] * up], clew: [Y(q.clew[0]), q.clew[1] * up] } : { tack: [Y(q.tack[0]), Z(q.tack[1])], peak: Y(q.peak), length: q.length * len, clew: Y(q.clew) }) });
  const masts = S.masts.map((m) => ({ ...m, z: Z(m.z), lower: Y(m.lower), hound: Y(m.hound), top: m.top && Y(m.top), r: m.r * up })); if (mizzen) masts[2].top = Y(25.4);
  return { ...S, masts, sprit: [Y(S.sprit[0]), Z(S.sprit[1])], jib: [Y(S.jib[0]), Z(S.jib[1])], stay: Y(S.stay), sails: [...S.sails.filter((_, i) => !drop.includes(i)), ...(mizzen ? [square(2, 17, 23.4, 4.4, 3.2, TOP3, { low: true })] : [])].map(one).concat(sails.map((f) => f(Y, Z))),
    put: S.put.map(([w, h, d, z, l]) => [w * x, h, d * x, Z(z), l]), pipe: Z(S.pipe), windlass: Z(S.windlass), leap: Z(S.leap), duel: Z(S.duel), ...(S.chief ? { chief: [S.chief[0], Z(S.chief[1])] } : {}), back: S.back * len, extra: S.extra.map(([a, z, ...q]) => [a * x, Z(z), ...q]), ...more };
}
/** The sloop's rig, drawn out or in to fit another sloop's hull. rake: how much further back her mast leans. */
function growSloop(type, { len, up, rake = 0, drop = [] }) {
  const S = SHIPS.sloop, k = TYPES[type].tall, Y = (y) => 2 * k + (y - 2) * up, Z = (z) => z * len, m = S.masts[0];
  return { ...S, masts: [{ ...m, z: Z(m.z), rake: m.rake + rake, lower: Y(m.lower), hound: Y(m.hound), top: Y(m.top), r: m.r * up }], sprit: [Y(S.sprit[0]), Z(S.sprit[1])], jib: [Y(S.jib[0]), Z(S.jib[1])], back: S.back * len, stay: Y(S.stay),
    sails: S.sails.filter((_, i) => !drop.includes(i)).map((q) => ({ ...q, ...(q.kind === 'gaff' ? { foot: Y(q.foot), jaw: Y(q.jaw), boom: q.boom * len, peak: q.peak * up } : q.kind === 'square' ? { foot: Y(q.foot), head: Y(q.head), wide: q.wide * up, narrow: q.narrow * up } : { tack: [Y(q.tack[0]), Z(q.tack[1])], peak: Y(q.peak), length: q.length * len, clew: Y(q.clew) }) })),
    put: S.put.map(([w, h, d, z, l]) => [w, h, d, Z(z), l]), pipe: Z(S.pipe), windlass: Z(S.windlass), leap: Z(S.leap), duel: Z(S.duel) };
}
const CASTLE = [[0, 4], [0.1, 3.72], [0.17, 3.5], [0.19, 2.75], [0.34, 2.5], [0.36, 1.75], [0.6, 1.6], [0.78, 1.7], [0.8, 2.15], [0.93, 2.35], [1, 2.6]]; // a galleon's high stern, in two steps
const TOWER = [[0, 3.4], [0.12, 3.12], [0.29, 2.76], [0.3, 2.1], [0.32, 1.72], [0.6, 1.62], [0.8, 1.7], [0.82, 2], [0.93, 2.2], [1, 2.45]];
const POOP = [[0, 3.86], [0.135, 3.6], [0.15, 2.94], [0.29, 2.74], [0.305, 1.74], [0.6, 1.62], [0.8, 1.7], [0.82, 2], [0.93, 2.2], [1, 2.45]]; // a fifty-gun ship: a poop deck over the captain's cabin, a quarterdeck before it, and the waist
const COUNTER = [[0, 1.2], [0.048, 0.98], [0.066, -3.05], [0.5, -2.7], [0.84, -2.42], [0.9, -2.15], [0.94, -1.65], [0.97, -0.9], [0.99, 0.2], [1, 1.9]], BROAD = [[0, 0.95], [0.05, 0.85], [0.08, 0.2], [0.15, 0.15], [0.38, 0.85], [0.55, 1], [0.7, 0.95], [0.85, 0.55], [1, 0.1]]; // a ship of the line: her sternpost nearly upright, and a broad counter hung out over it
const lateen = (mast, low, peak, clew, on) => ({ kind: 'lateen', key: 'main', mast, low, peak, clew, on });
Object.assign(SHIPS, {
  tradesloop: { ...growSloop('tradesloop', { len: 0.88, up: 0.84, drop: [3, 4] }), beam: BLUFF },
  jamaica: growSloop('jamaica', { len: 1.05, up: 1.03, rake: 3 }),
  privateer: growSloop('privateer', { len: 1.2, up: 1.12 }),
  warsloop: growSloop('warsloop', { len: 1.34, up: 1.22, rake: 1 }),
  ketch: { masts: [{ z: -1.9, rake: 3, lower: 13.6, hound: 11.8, top: 18, r: 0.2 }, { z: 4.5, rake: 5, lower: 9.8, hound: 8.7, top: 0, r: 0.13 }], main: 0, sprit: [4.4, -14.2], jib: [5.4, -17.4], back: 0, stay: 12.4, beam: BLUFF,
    sails: [gaff(0, 3.1, 10.2, 5.6, 4.2, [0, 0.32, 0.6, 1, 1]), gaff(1, 3.3, 7.4, 4.6, 2.6, [0, 0, 0.7, 1, 1]), square(0, 11.2, 16.4, 4.4, 3, TOP3, { low: true }), head(0, [2.3, -7.6], 10.4, 0.5, 4.2, 2.9, [0, 0.8, 1, 1, 1]), head(0, [4.2, -13.4], 12, 0.8, 7.2, 3.5, [0, 0, 0, 1, 1], { out: true })],
    put: [[1.1, 0.8, 1.1, 2.6, 0], [1.4, 0.3, 1.5, 0.6, 1], [0.8, 0.3, 0.8, -3.9, 1]], pipe: -3.1, windlass: -5.3, leap: 0.4, duel: 1.6 },
  bark: grow('bark', { len: 0.7, up: 0.74, wide: 0.76, drop: [2, 5] }),
  caravel: { masts: [{ z: -7.4, rake: -2, lower: 14, hound: 12.4, top: 20.6, r: 0.27 }, { z: -1, rake: 1, lower: 17.4, hound: 16.2, top: 0, r: 0.3 }, { z: 4.6, rake: 2, lower: 14.6, hound: 13.6, top: 0, r: 0.22 }, { z: 9.2, rake: 3, lower: 11.6, hound: 10.8, top: 0, r: 0.16 }], main: 1, sprit: [6.4, -19], jib: [6.8, -20.2], back: 0, stay: 13.4, beam: BLUFF,
    rail: [[0, 3.5], [0.14, 3.2], [0.3, 2.8], [0.33, 1.8], [0.6, 1.6], [0.8, 1.8], [0.9, 2.1], [1, 2.6]],
    sails: [square(0, 4.9, 12, 5.4, 5.6, [0, 0, 0, 1, 1], { key: 'main', up: false, course: true }), square(0, 12.2, 18.4, 5.4, 3.8, TOP3), lateen(1, [6, -7.4], [21.4, 6.4], [4, 5.6], [0, 0.9, 1, 1, 1]), lateen(2, [6.6, -5], [17.6, 4.8], [4.8, 4.4], [0, 0, 0.8, 1, 1]), lateen(3, [6.8, -3.4], [14, 3.4], [5.8, 3.4], [0, 0, 0, 1, 1])],
    put: [[1.4, 0.95, 1.3, 6.6, 0], [2, 0.38, 2.1, 1.8, 1], [1.2, 0.38, 1.2, -4.4, 1]], pipe: -5.8, windlass: -9, leap: 0.6, duel: 3 },
  halfgalley: { masts: [{ z: -4.6, rake: -3, lower: 11.6, hound: 10.8, top: 0, r: 0.2 }, { z: 1.7, rake: 0, lower: 13.4, hound: 12.6, top: 0, r: 0.22 }], main: 1, sprit: [2.7, -14.6], jib: [2.8, -15.4], back: 0, stay: 10, oars: 15,
    rail: [[0, 2.5], [0.1, 2.1], [0.18, 1.6], [0.22, 1.36], [0.84, 1.32], [0.92, 1.6], [1, 2.1]], full: [[0, 0.2], [0.15, 0.1], [0.38, 0.75], [0.55, 0.9], [0.7, 0.8], [0.85, 0.35], [1, 0.05]],
    sails: [lateen(1, [3.6, -6.4], [17.6, 6], [2.5, 5], [0, 0.9, 1, 1, 1]), lateen(0, [3.4, -5.4], [14.6, 4.8], [2.4, 4.2], [0, 0, 0.8, 1, 1])],
    put: [[0.9, 0.7, 1, 6.6, 0], [0.6, 0.3, 1.6, 3.6, 1], [0.6, 0.3, 1.4, -1.4, 1]], pipe: -6.4, windlass: -7.6, leap: 0, duel: 2.4 },
  frigate: grow('frigate', { len: 1.03, up: 1.06, wide: 1.04, mizzen: true, rail: [[0, 2.9], [0.12, 2.7], [0.29, 2.46], [0.31, 1.8], [0.34, 1.62], [0.6, 1.6], [0.8, 1.68], [0.83, 1.95], [0.93, 2.15], [1, 2.5]] }),
  corsair: grow('corsair', { from: 'brigantine', len: 1.066, up: 1.07, wide: 1.06 }),
  armed: grow('armed', { len: 1.063, up: 1.05, wide: 1.06, mizzen: true }),
  heavy: grow('heavy', { len: 1.16, up: 1.2, wide: 1.18, mizzen: true, rail: [[0, 2.9], [0.12, 2.7], [0.29, 2.46], [0.31, 1.8], [0.34, 1.62], [0.6, 1.6], [0.8, 1.68], [0.83, 1.95], [0.93, 2.15], [1, 2.5]], lower: TYPES.heavy.places.slice(1, -1).map((z) => z - 1.2) }),
  treasure: grow('treasure', { len: 1.39, up: 1.25, wide: 1.4, drop: [2, 5, 8], rail: CASTLE, lower: TYPES.treasure.places.slice(1).map((z) => z - 1.25), sails: [(Y, Z) => square(0, Y(3.4), Y(7.2), 5.3, 5.5, [0, 0, 0, 1, 1], { up: false, course: true, sprit: true, out: true, key: 'head', z: Z(-22.4) })] }),
  indiaman: grow('indiaman', { len: 1.3, up: 1.2, wide: 1.24, mizzen: true, rail: TOWER, lower: [14, 10.6, 7.2, 3.8, 0.4, -3, -6.4, -9.8] }),
  galleon: grow('galleon', { len: 1.28, up: 1.16, wide: 1.32, drop: [2, 5, 8], rail: CASTLE, lower: TYPES.galleon.places.slice(1).map((z) => z - 1.2), sails: [(Y, Z) => square(0, Y(3.4), Y(7.2), 5, 5.2, [0, 0, 0, 1, 1], { up: false, course: true, sprit: true, out: true, key: 'head', z: Z(-22.4) })] }),
  fifty: grow('fifty', { len: 1.3, up: 1.24, wide: 1.26, mizzen: true, rail: POOP, lower: TYPES.fifty.places.slice(1).map((z) => z - 1.3), foot: COUNTER, full: BROAD, grand: { tiers: 3, wall: 0.85, wales: [1, 3], drop: 0.35, back: 0x7a4a2a, fronts: [[0.135, 0.15], [0.29, 0.305]] } }),
  line: grow('line', { len: 1.45, up: 1.36, wide: 1.4, mizzen: true, rail: TOWER, lower: TYPES.line.places.slice(1).map((z) => z - 1.35), foot: COUNTER, full: BROAD, grand: { tiers: 2, wall: 1.1, wales: [1, 3.15] } }),
  firstrate: grow('firstrate', { len: 1.69, up: 1.5, wide: 1.6, mizzen: true, rail: [[0, 2.8], [0.12, 2.68], [0.21, 2.6], [0.22, 2.4], [0.35, 2.3], [0.36, 1.92], [0.6, 1.84], [0.78, 1.88], [0.8, 2.14], [0.93, 2.26], [1, 2.42]], foot: COUNTER, full: BROAD, grand: { tiers: 3, wall: 1.45, wales: [1.25, 3.35], wreaths: true },
    decks: [[TYPES.firstrate.places.map((z) => z - 0.9), 0.3], [TYPES.firstrate.places.map((z) => z - 0.1), 0.64], [TYPES.firstrate.places.filter((z) => z > 7.6 || z < -14.8), 0.9]], sails: [(Y, Z) => square(0, Y(3.4), Y(7.2), 5.6, 5.8, [0, 0, 0, 1, 1], { up: false, course: true, sprit: true, out: true, key: 'head', z: Z(-22.4) })] }),
});
/** The lines of one type of hull: half width, rail, keel and deck, all in metres. */
function linesOf(type) {
  const T = TYPES[type], D = SHIPS[type], DECK = T.deck, b = curve(D.beam ?? BEAM), r = curve(D.rail ?? RAIL), f = curve(D.foot ?? FOOT), full = curve(D.full ?? FULL), zAt = (t) => DECK / 2 - DECK * t, tOf = (z) => (DECK / 2 - z) / DECK;
  const beam = (t) => b(t) * T.wide, rail = (t) => r(t) * T.tall, foot = (t) => { const y = f(t); return y * (y > 0 ? T.tall : T.deep); }, deckY = (t) => rail(t) - (D.grand ? D.grand.wall : t < 0.41 ? 0.85 : 0.8);
  const halfWidth = (t, y) => { const h = clamp((y - foot(t)) / (rail(t) - foot(t)), 0, 1), k = full(t); return beam(t) * ((1 - k) * Math.pow(h, 1.6) + k * (1 - Math.pow(1 - h, 2.5))); }; // sharp floors, full topsides, as on the body plan
  return { T, D, DECK, END: DECK / 2, L: DECK / TYPES.sloop.deck, W: T.wide, H: T.tall, E: rail(0) / 2.85, zAt, tOf, beam, rail, foot, deckY, halfWidth, onDeck: (z) => deckY(clamp(tOf(z), 0, 1)) };
}
const HOLES = 24;
function hull(paint, G) {
  const { D, T, DECK, END, E, W, zAt, rail, foot, halfWidth } = G;
  const pos = [], col = [], S = 44;
  const tones = [0xd9d3bd, 0xd9d3bd, 0xd9d3bd, 0xd9d3bd, 0x7d4424, D.lower || D.decks ? 0xc9963c : 0x2b1c17, ...(D.decks ? [0xc9963c, ...paint.slice(1)] : paint)].map((c) => new THREE.Color(c)), rows = tones.length;
  const level = (t, j) => { const k = foot(t), top = rail(t), wl = Math.max(k, 0.12), up = [0, 0.26, 0.46, 0.7, 0.92, 1]; return j <= 4 ? k + (wl - k) * j / 4 : wl + (((D.lower || D.decks) && j < 7 ? Math.min(top, 1.75 * T.tall) : top) - wl) * up[j - 4]; }; // a gun deck runs level, whatever the rail does above it
  const pt = (i, j, side) => { const t = i / S, y = level(t, j); return [side * halfWidth(t, y), y, zAt(t)]; };
  const tri = (a, b, c, tone) => { pos.push(...a, ...b, ...c); for (let n = 0; n < 3; n++) col.push(tone.r, tone.g, tone.b); };
  for (const side of [-1, 1]) for (let i = 0; i < S; i++) for (let j = 0; j < rows; j++) {
    const a = pt(i, j, side), b = pt(i + 1, j, side), c = pt(i + 1, j + 1, side), d = pt(i, j + 1, side), tone = D.grand?.fronts && j < 4 && i / S < 0.2 && foot(i / S) > 0.12 ? tones[4] : tones[j]; /* under the counter it is planking: the pale stuff belongs below the water */
    if (side > 0) { tri(a, b, c, tone); tri(a, c, d, tone); } else { tri(a, c, b, tone); tri(a, d, c, tone); }
  }
  // the raked stern board with its arched top
  const edge = D.grand ? sternEdge(G) : [[-1.75, 2.0], [-1.95, 2.55], [-1.93, 3.2], [-1.6, 3.6], [-0.9, 3.8], [0, 3.86], [0.9, 3.8], [1.6, 3.6], [1.93, 3.2], [1.95, 2.55], [1.75, 2.0]].map(([x, y]) => [x * W, y * E, END + (y - 2) * E * 0.46]);
  for (let i = 1; i < edge.length - 1; i++) tri(edge[0], edge[i], edge[i + 1], tones[6]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  // Shot holes are cut right through the planking: each strake breaks at its own length, with raw wood along the break.
  const m = Object.assign(ink(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), { defines: { TOON: '', HULL: '' } }), weed = { value: new THREE.Vector2(0, 0) }, copper = { value: 0 }, stern = { value: END + 0.01 }, holes = { value: Array.from({ length: HOLES }, () => new THREE.Vector4(0, 0, 0, 0)) };
  m.onBeforeCompile = (sh) => {
    for (const k of ['uW', 'uRidge', 'uWide', 'uLee', 'uBoard', 'uLeeT']) sh.uniforms[k] = seaUniforms[k]; Object.assign(sh.uniforms, wakeUniforms); sh.uniforms.uHole = holes; sh.uniforms.uWeed = weed; sh.uniforms.uCopper = copper; sh.uniforms.uStern = stern;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHull;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHull = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vHull; uniform vec4 uHole[${HOLES}]; uniform vec2 uWeed; uniform float uCopper; uniform float uStern;
      float hsh(float n) { return fract(sin(n * 91.7) * 4375.5); }
      float broken(vec3 p) { // below 0 is open air; just above 0 is the broken end of a plank
        float d = 9.0, row = floor(p.y / 0.23), mid = (row + 0.5) * 0.23, f = fract(p.y / 0.23);
        for (int i = 0; i < ${HOLES}; i++) { vec4 h = uHole[i]; if (h.w <= 0.0) continue; bool aft = h.x == 0.0;
          if (aft ? p.z < uStern : (p.x * h.x < 0.0 || p.z > uStern)) continue; float k = 1.0 - pow((mid - h.y) / (h.w * 0.66), 2.0); if (k <= 0.0) continue;
          float n = row + h.z * 5.3, at = (aft ? p.x : p.z) - h.z - (hsh(n) - 0.5) * h.w * 0.6, half_ = h.w * (0.5 + 0.75 * hsh(n + 4.0)) * sqrt(k);
          d = min(d, abs(at) - half_ + (hsh(n + step(0.0, at)) - 0.5) * (f - 0.5) * 0.5 + 0.05 * abs(fract(f * 2.0) - 0.5)); }
        return d; }`).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat gone = broken(vHull); if (gone < 0.0) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb = gone < 0.10 ? vec3(0.76, 0.47, 0.20) : gone < 0.15 ? diffuseColor.rgb * 0.35 : diffuseColor.rgb;
      { float w = vHull.x < 0.0 ? uWeed.x : uWeed.y, deep = 1.0 - smoothstep(-0.05, 0.3, vHull.y + 0.12 * sin(vHull.z * 5.0)), r = floor(vHull.y * 5.0), blot = 0.5 + 0.5 * sin(vHull.z * 2.3 + sin(vHull.y * 4.1) * 1.7) * sin(vHull.y * 3.7 + vHull.z * 0.9); // weed and barnacles, in patches that spread
        if (gone >= 0.15) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.30, 0.15) * (0.85 + 0.25 * hsh(floor(vHull.z * 1.6) + r * 3.0)), uCopper * deep);
        if (gone >= 0.15 && w * 1.25 > blot) diffuseColor.rgb = mix(diffuseColor.rgb, hsh(floor(vHull.z * 6.0) + r * 7.0) > 0.82 ? vec3(0.55, 0.53, 0.42) : vec3(0.13, 0.25, 0.10) * (0.75 + 0.5 * hsh(floor(vHull.z * 3.0) + r)), deep); }`);
  };
  const mesh = new THREE.Mesh(g, m); mesh.userData.holes = holes.value; mesh.userData.weed = weed.value; mesh.userData.copper = copper; return mesh;
}
function hold({ foot, deckY, halfWidth, zAt }) { // the dark inside of the ship, seen through holes below the deck
  const pos = [], S = 44, R = 10, pt = (i, j, side) => { const t = 0.02 + i / S * 0.95, k = foot(t), y = k + (deckY(t) - 0.03 - k) * (0.1 + 0.9 * j / R); return [side * halfWidth(t, y) * 0.96, y, zAt(t)]; };
  for (const side of [-1, 1]) for (let i = 0; i < S; i++) for (let j = 0; j < R; j++) { const a = pt(i, j, side), b = pt(i + 1, j, side), c = pt(i + 1, j + 1, side), d = pt(i, j + 1, side); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x120b08, side: THREE.DoubleSide }));
}
function deck({ deckY, halfWidth, zAt }) {
  const pos = [], S = 44;
  for (let i = 0; i < S; i++) {
    const p = (k, s) => { const t = k / S, y = deckY(t); return [s * Math.max(0.05, halfWidth(t, y)), y, zAt(t)]; };
    const a = p(i, -1), b = p(i, 1), c = p(i + 1, 1), d = p(i + 1, -1); pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, deckM);
}
function pole(a, b, r0, r1, m) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 8), m);
  o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return o;
}
const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };

class Sail {
  constructor(m = canvas, nu = 10, nv = 8) {
    this.nu = nu; this.nv = nv;
    const g = new THREE.PlaneGeometry(1, 1, nu, nv);
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.p = g.attributes.position;
  }
  /** Corners: tack, head of the luff, clew, head of the leech. belly pushes along (bx, bz); shake is 0 to 1. */
  shape(T, H, C, P, bx, bz, belly, shake, time) {
    let n = 0;
    for (let j = 0; j <= this.nv; j++) for (let i = 0; i <= this.nu; i++) {
      const u = i / this.nu, v = 1 - j / this.nv, a = (1 - u) * (1 - v), b = (1 - u) * v, c = u * (1 - v), d = u * v;
      const w = Math.sin(Math.PI * Math.pow(u, 0.75)) * (0.35 + 0.65 * Math.sin(Math.PI * clamp(v * 0.9 + 0.1, 0, 1))) * belly
        + shake * u * Math.sin(time * 13 - u * 7 + v * 3 * (this.nv > 1)) * 0.55;
      this.p.setXYZ(n++, T[0] * a + H[0] * b + C[0] * c + P[0] * d + bx * w, T[1] * a + H[1] * b + C[1] * c + P[1] * d, T[2] * a + H[2] * b + C[2] * c + P[2] * d + bz * w);
    }
    this.p.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
}

const torWood = ink(0xffffff, { vertexColors: true });
function brokenPlanks(size) { // two or three plank ends hanging from the break, and a few pieces thrown inboard; outboard is +x
  const parts = [], R = (a) => (Math.random() - 0.5) * 2 * a, add = (g, hex) => { const f = g.toNonIndexed(), c = new THREE.Color(hex), k = f.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set([c.r, c.g, c.b], i * 3); f.setAttribute('color', new THREE.BufferAttribute(a, 3)); f.deleteAttribute('uv'); parts.push(f); };
  const plank = (l, w) => { const g = new THREE.BoxGeometry(0.06, w, l), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setY(i, p.getY(i) * 0.25 + w * 0.25); return g; }; // tapers to a split end
  for (let i = 0; i < 3; i++) { const e = i % 2 ? 1 : -1, l = size * (0.6 + Math.random() * 0.5); add(plank(l, 0.17).rotateY(e > 0 ? Math.PI : 0).rotateY(e * (0.25 + Math.random() * 0.35)).rotateX(R(0.3)).translate(0.1, (i - 1) * size * 0.36, e * size * 0.75), i ? 0x96532a : 0xd9a764); }
  for (let i = 0; i < 3; i++) add(plank(0.5 + Math.random() * 0.6, 0.16).rotateZ(Math.PI / 2).rotateY(R(1.5)).translate(-0.7 - Math.random() * 1.1, -0.55 + i * 0.03, R(0.9)), i % 2 ? 0xd9a764 : 0x96532a);
  const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
}
const painted = new Map(); // hull colours already made up
/** Lantern glass: a flame behind it, or not. `flame` is one for all ships, and its brightness follows the dark. */
export const flame = new THREE.MeshBasicMaterial({ color: 0xe9c86a, fog: false }); const unlit = mat(0xcdbb8a);
/** An iron-framed lantern on a bracket, its foot at 0, 0, 0. lean: how far aft it hangs; k: how big. */
function lantern(k, lean) {
  const p = painter(), g = new THREE.Group(), y = 0.62, six = [0, 1, 2, 3, 4, 5].map((i) => [Math.sin(i * Math.PI / 3), Math.cos(i * Math.PI / 3)]), IRON = 0x23262a, BRASS = 0xb98a34;
  p.limb([0, -0.5, 0], [0, 0.18, lean * 0.7], 0.045, 0.04, IRON); p.limb([0, 0.18, lean * 0.7], [0, y - 0.1, lean], 0.04, 0.05, IRON); p.tube(0.2, 0.24, 0.08, 0, y - 0.08, lean, BRASS, 6); p.tube(0.27, 0.27, 0.05, 0, y + 0.52, lean, BRASS, 6); p.tube(0.26, 0.07, 0.24, 0, y + 0.57, lean, IRON, 6); p.ball(0.07, 0, y + 0.86, lean, BRASS);
  for (const [a, b] of six) p.limb([a * 0.21, y, lean + b * 0.21], [a * 0.25, y + 0.52, lean + b * 0.25], 0.018, 0.018, IRON);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.185, 0.52, 6).translate(0, y + 0.26, lean), unlit); glass.userData.passes = true; g.add(p.mesh(), glass); g.scale.setScalar(k); g.userData.glass = glass; g.userData.at = new THREE.Vector3(0, y + 0.26, lean); return g;
}
const PLAIN = [0xa55e2d, 0x96532a, 0xd9a441]; // two wood tones and the rail
/** One ship of one type, all of her: hull, deck, rig, guns and hands. */
function build(type, paint) {
  const G = linesOf(type), { T, D, END, L, W, H, E, tOf, rail, halfWidth, onDeck } = G, slp = type === 'sloop', guns = [], hands = [], boomHands = [], body = new THREE.Group();
  const shell = hull(paint, G), swivels = []; body.add(shell, hold(G), deck(G));
  // Everything above the deck hangs on a mast, and the topmast on that, so either can fall.
  const hinge = (y, z, parent) => { const outer = new THREE.Group(), inner = new THREE.Group(); outer.position.set(0, y, z); inner.position.set(0, -y, -z); outer.add(inner); parent.add(outer); return [outer, inner]; };
  const masts = D.masts.map((M) => {
    const RAKE = Math.tan(M.rake * rad), at = (y) => M.z + RAKE * y, foot = slp ? 1 : onDeck(M.z) + 0.2, [fall, aloft] = hinge(foot, at(foot), body), [topFall, topG] = hinge(M.hound, at(M.hound), aloft);
    aloft.add(pole([0, 0, at(0)], [0, M.lower, at(M.lower)], M.r, M.r * 0.65, spar)); if (M.top) { topG.add(pole([0, M.hound - 0.4, at(M.hound - 0.4) - 0.36], [0, M.top, at(M.top) - 0.36], Math.max(0.09, M.r * 0.42), 0.05, spar)); aloft.add(box(1.0 * (M.r / 0.26), 0.14, 0.9 * (M.r / 0.26), 0, M.hound, at(M.hound) - 0.15, dark)); }
    return { ...M, RAKE, at, fall, aloft, topFall, topG, truck: M.top || M.lower };
  }), fore = masts[0], main = masts[D.main];
  const SPRIT = [0, ...D.sprit], JIBBOOM = [0, ...D.jib], STEM = [0, 2.4 * H, -END + 0.05], bowY = slp ? 2.45 : 2.4 * H + 0.05, bowZ = -END - 0.95, slope = (SPRIT[1] - bowY) / (SPRIT[2] - bowZ), onSprit = (z) => bowY + (z - bowZ) * slope;
  const [spritFall, spritG] = hinge(onSprit(-END - 0.65), -END - 0.65, body), inner = -END + 3.35; body.add(pole([0, slp ? 1.2 : onSprit(inner), inner], [0, slp ? 2.75 : onSprit(-END - 2.05), -END - 2.05], 0.21 * H, 0.19 * H, spar)); const j0 = SPRIT[2] * 0.82;
  spritG.add(pole([0, bowY, bowZ], SPRIT, 0.19 * H, 0.12 * H, spar), pole([0, onSprit(j0) + 0.25, j0], JIBBOOM, 0.09 * H, 0.05, spar));
  // stern board windows, rudder, tiller, stem post
  for (const x of D.grand ? [] : W > 1.2 ? [-1.36, -0.82, -0.28, 0.28, 0.82, 1.36] : [-1.15, -0.45, 0.45, 1.15]) { const w = box(0.48 * (W > 1.2 ? 0.9 : W), 0.62 * E, 0.08, x * W, 2.95 * E, END + 0.5 * E, mat(0xe9c86a)); w.rotation.x = 0.43; body.add(w); }
  // lanterns: on the stern rail, three on a great ship; and a riding light at the bow, hung there only at anchor
  const k0 = clamp(0.62 + T.deck / 60, 0.85, 1.45), lamps = (D.lantern || T.deck > 40 ? [0, -1.35 * W, 1.35 * W] : [0]).map((x) => { const l = lantern(x ? k0 * 0.85 : k0, 0.22); if (D.grand) { const y = rail(0) + (rail(0) - G.foot(0)) * (x ? 0.26 : 0.33); l.position.set(x, y, sternZ(G, y)); } else l.position.set(x, (x ? 3.55 : 3.72) * E, END + 0.86 * E); body.add(l); return l; }), riding = lantern(k0 * 0.8, 0); riding.position.set(0, bowY + 0.75, -END - 0.1); riding.visible = false; body.add(riding);
  /** lit: is there a flame in them? anchored: is she at anchor? Gives the places of the lights, the middle one of the stern first. */
  const light = (lit, anchored) => { riding.visible = lit && anchored; for (const l of [...lamps, riding]) l.userData.glass.material = lit ? flame : unlit; return !lit ? [] : [...lamps, ...(anchored ? [riding] : [])].map((l) => l.userData.glass.parent.localToWorld(l.userData.at.clone())); };
  if (D.lower && !D.grand) for (const x of [-1.2, -0.4, 0.4, 1.2]) { const w = box(0.5 * W, 0.4 * E, 0.08, x * W, 2.3 * E, END + 0.18 * E, mat(0xe9c86a)); w.rotation.x = 0.43; body.add(w); } // the great cabin has two rows of lights
  const post = END - 0.066 * T.deck, rudder = D.grand ? pole([0, 1.05 * H, post + 0.5], [0, -3.0 * T.deep, post + 0.1], 0.36 * W, 0.36 * W, dark) : pole([0, 2.0 * H, END + 0.25], [0, -3.0 * T.deep, END - 2.15], 0.36 * W, 0.36 * W, dark); rudder.scale.x = 0.25; body.add(rudder);
  body.add(pole([0, onDeck(END - 0.15) + 0.96, END - 0.15], [0, onDeck(END - 2.65) + 1.1, END - 2.65], 0.07, 0.05, wood), box(0.16, 1.7 * H, 0.3, 0, 1.65 * H, -END - 0.1, dark));
  // deck: companion, hatches, galley pipe, windlass. solids: what a man walks round, as [x, z, half width, half length]; steps: what he walks over
  const solids = [[0, D.windlass, 0.95, 0.35]], steps = [], put = ([w, h, d, z, low]) => { body.add(box(w, h, d, 0, onDeck(z) + h / 2 - 0.05, z, low ? dark : wood)); (low ? steps : solids).push([0, z, w / 2 + 0.05, d / 2 + 0.05]); }; D.put.forEach(put); for (const m of masts) solids.push([0, m.at(2), m.r + 0.06, m.r + 0.06]);
  body.add(pole([0, onDeck(D.pipe), D.pipe], [0, onDeck(D.pipe) + 1.2, D.pipe], 0.14, 0.14, iron), pole([-0.9, onDeck(D.windlass) + 0.45, D.windlass], [0.9, onDeck(D.windlass) + 0.45, D.windlass], 0.2, 0.2, wood));
  for (const s of [-1, 1]) {
    T.places.forEach((z, n) => {                              // four-pounders on the sloop, and as many ports as she has room for on the others
      const b = halfWidth(tOf(z), rail(tOf(z)) - 0.4), y = onDeck(z) + 0.5;
      const gun = new THREE.Group(); gun.add(pole([s * (b - 1.25), y - 0.03, z], [s * (b + 0.45), y, z], 0.15, 0.1, iron), box(0.75, 0.32, 0.5, s * (b - 0.9), y - 0.24, z, wood)); guns.push({ gun, side: s, back: 0, n });
      const lid = new THREE.Group(); lid.position.set(s * (b + 0.07), y + 0.29, z); lid.add(box(0.08, 0.58, 0.64, 0, -0.29, 0, wood)); guns[guns.length - 1].lid = lid; body.add(gun, lid, box(0.05, 0.5, 0.56, s * (b + 0.02), y, z, dark));
    });
    for (const [zs, k] of D.decks ?? (D.lower ? [[D.lower, 0.36]] : [])) for (const z of zs) { // the gun decks below. These run out and fire with the row above
      const t = tOf(z), y = 0.12 + (Math.min(rail(t), 1.75 * T.tall) - 0.12) * k, b = halfWidth(t, y), gun = new THREE.Group(), near = guns.filter((g) => g.side === s && !g.twin).reduce((p, g) => (Math.abs(T.places[g.n] - z) < Math.abs(T.places[p.n] - z) ? g : p)); gun.add(pole([s * (b - 1.25), y - 0.03, z], [s * (b + 0.5), y, z], 0.18, 0.12, iron));
      const lid = new THREE.Group(); lid.position.set(s * (b + 0.07), y + 0.33, z); lid.add(box(0.08, 0.66, 0.72, 0, -0.33, 0, wood)); guns.push({ gun, lid, side: s, back: 0, n: near.n, twin: near }); body.add(gun, lid, box(0.05, 0.58, 0.64, s * (b + 0.02), y, z, dark));
    }
    for (const k of [7.6, 6.5, 4.3, 2.1, -4.5, -6.1, -7.8]) { // swivel guns on the rail
      const z = k * L, b = halfWidth(tOf(z), rail(tOf(z))), y = rail(tOf(z));
      const sw = new THREE.Group(); swivels.push({ sw, s, z, y }); body.add(sw); sw.add(box(0.13, 0.42, 0.13, s * (b - 0.04), y + 0.12, z, wood), pole([s * (b - 0.35), y + 0.42, z], [s * (b + 0.35), y + 0.44, z], 0.05, 0.04, iron));
    }
  }
  if (D.grand) body.add(gilding(G, D.grand.wreaths ? guns.filter((g) => !g.twin).map((g) => [g.side, T.places[g.n], onDeck(T.places[g.n]) + 0.5]) : []));
  const oars = []; if (D.oars) for (const s of [-1, 1]) for (let i = 0; i < D.oars; i++) { const z = END - 4.4 - i * (END * 2 - 8.6) / (D.oars - 1), b = halfWidth(tOf(z), rail(tOf(z))), o = new THREE.Group(); o.position.set(s * b, rail(tOf(z)) + 0.05, z); o.add(pole([-s * 1.1, 0.25, 0], [s * 5.6, -1.35, 0], 0.07, 0.05, spar), box(1.3, 0.05, 0.3, s * 5.6, -1.35, 0, spar)); o.userData.s = s; oars.push(o); body.add(o); }
  // hands on deck, and more who climb out along the boom when she is aground
  const sailor = (x, y, z, n, pose, turn) => { const g = pirate(n, pose); g.position.set(x, y, z); g.rotation.y = turn; g.rotation.order = 'ZYX'; g.scale.setScalar(1.2); return g; };
  [...[[0.5, 6.4, 0, 'hips', 0.2], [-1.5, 4.6, 1, 'haul', 1.5], [1.7, 1.9, 2, 'stand', -1.2], [-1.6, 0.3, 3, 'haul', 1.7], [1.3, -4.4, 4, 'haul', -1.4], [-0.7, -7.0, 5, 'point', 0.2], [-1.3, 2.4, 6, 'stand', 0.9], [1.2, 3.6, 8, 'hips', -0.6]].map(([x, z, ...a], i) => [...(i === 0 && D.chief ? D.chief : [x * W, z * L]), ...a]), ...(D.extra ?? [])].forEach(([x, z, n, pose, turn], i) => { const h = sailor(x, onDeck(z), z, n, pose, turn); h.userData = { turn, beat: i * 1.7, pose, home: [x, onDeck(z), z], down: null }; hands.push(h); body.add(h); });
  // standing rigging: shrouds and backstays, and the stays that lead forward
  const ropes = [], topRopes = [], outRopes = [], jibRopes = [], rope = (a, b, l = ropes) => l.push(...a, ...b), on = (m, y, dz = 0) => [0, y, m.at(y) - dz];
  for (const m of masts) {
    const chain = Math.min(3.42 * W, G.beam(tOf(m.z + 1.2)) + 0.22), low = Math.min(1.1 * H + (onDeck(m.z) > 2.4 ? onDeck(m.z) - 1.2 : 0), rail(tOf(m.z + 1.2)) - 0.12) /* never above her rail, or they would end in the air */, feet = [2.57, 1.77, 1.07, 0.37, -0.23], hound = on(m, m.hound);
    for (const s of [-1, 1]) {
      for (const z of feet) rope([s * chain, low, m.z + z], hound); body.add(box(0.36, 0.09, 3.4, s * (chain - 0.1), low - 0.05, m.z + 1.17, dark));
      if (!slp) for (let i = 2; i < 9; i++) { const k = i * 0.09, p = (z) => [s * chain * (1 - k), low + (m.hound - low) * k, (m.z + z) * (1 - k) + hound[2] * k]; rope(p(feet[0]), p(feet[4])); } // ratlines
      if (m.top && !slp) rope([s * chain, low, m.z + 3], on(m, m.top - 0.7, 0.36), topRopes);
    }
  }
  rope(STEM, on(fore, fore.hound)); rope(SPRIT, on(fore, D.stay), outRopes); rope(JIBBOOM, on(fore, fore.truck - 0.7, fore.top ? 0.36 : 0), jibRopes); rope(SPRIT, [0, 0.35, -END + 0.15], outRopes); if (D.back) rope([0, D.back, END + 0.65], on(main, main.top - 0.7, 0.36), topRopes);
  for (let i = 1; i < masts.length; i++) { rope(on(masts[i], masts[i].hound), [0, onDeck(masts[i - 1].z) + 1.6, masts[i - 1].at(2) + 0.5]); if (masts[i].top && masts[i - 1].top) rope(on(masts[i], masts[i].top - 1, 0.36), on(masts[i - 1], masts[i - 1].hound), topRopes); }
  const lines = (l) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); const o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x2f261f })); body.add(o); return o; };
  const lower = lines(ropes), upperLines = lines(topRopes), outLines = lines(outRopes), jibLines = lines(jibRopes);

  // the sails, each with the spars that belong to it
  const yard = (g, half, y, r) => g.add(pole([0, y, 0], [half, y, 0], r, r * 0.55, spar), pole([0, y, 0], [-half, y, 0], r, r * 0.55, spar));
  const sails = D.sails.map((q) => {
    const m = masts[q.mast], v = { ...q, m, set: 1, sail: q.kind === 'gaff' ? new Sail(canvas, 14, 9) : new Sail() };
    if (q.kind === 'gaff') { // a fore-and-aft sail between a boom and a gaff
      const rise = 1.1 * q.boom / 19.1, k = q.peak / 8.17; v.clew = [0, q.foot + rise, q.boom - 0.6]; v.boomG = new THREE.Group(); v.boomG.position.set(0, 0, m.at(3)); m.aloft.add(v.boomG); v.boomG.add(pole([0, q.foot - 0.3, 0.3], [0, q.foot - 0.3 + rise, q.boom], 0.17 * Math.sqrt(q.boom / 19.1), 0.11 * Math.sqrt(q.boom / 19.1), spar));
      v.gaffG = new THREE.Group(); v.gaffG.add(pole([0, 0, 0], [0, 4.6 * k, 7.05 * k], 0.1, 0.06, spar)); v.boomG.add(v.gaffG); v.bundle = pole([0, q.foot + 0.1, 0.8], [0, q.foot + rise, q.boom - 1.1], 0.36 * Math.sqrt(k), 0.2 * Math.sqrt(k), canvas); v.boomG.add(v.bundle, v.sail.mesh);
      if (q.mast === D.main) for (let i = 0; i < 7; i++) { const z = (8 + i * 1.55) * q.boom / 19.1, h = sailor(0, q.foot + 0.12 + i * 0.1 * q.boom / 19.1, z, i + 1, 'cling', i % 2 ? 1.3 : -1.7); h.visible = false; boomHands.push(h); v.boomG.add(h); }
    } else if (q.kind === 'square') { // a square sail. A course hangs from a yard that stays aloft; a topsail's yard is hoisted
      v.g = new THREE.Group(); v.base = q.course ? q.head : q.foot; v.g.position.z = m.at(v.base) - 0.55; if (q.sprit) v.g.position.z = q.z; (q.sprit ? spritG : q.up ? m.topG : m.aloft).add(v.g); v.upper = new THREE.Group(); const r = 0.09 * Math.sqrt(q.wide / 5.7); if (q.low) yard(v.g, q.wide + 0.33, q.foot, r); yard(v.upper, q.narrow + 0.25, 0, r * 0.9);
      v.roll = pole([-q.narrow * 0.96, 0.1, -0.05], [q.narrow * 0.96, 0.1, -0.05], 0.17, 0.17, canvas); v.upper.add(v.roll); v.g.add(v.sail.mesh, v.upper);
    } else if (q.kind === 'lateen') { v.g = new THREE.Group(); v.g.position.z = m.at(q.low[0] + 4); m.aloft.add(v.g); v.g.add(pole([0.3, ...q.low], [0.3, ...q.peak], 0.13, 0.07, spar), v.sail.mesh); v.bundle = pole([0.12, ...q.low.map((a, i) => a + (q.peak[i] - a) * 0.06)], [0.12, ...q.low.map((a, i) => a + (q.peak[i] - a) * 0.92)], 0.24, 0.12, canvas); v.g.add(v.bundle); }
    else m.aloft.add(v.sail.mesh);
    return v;
  });
  /* what she sets on a jury mast: whatever her mainmast carries as a storm sail, or else its lowest sail */ const low = sails.filter((v) => v.m === main && !v.up && !v.sprit), jury = low.find((v) => v.on[1] > 0) ?? low[0];
  const waving = pacer(), pennant = new Sail(bunting('black'), 12, 2), flyG = new THREE.Group(), high = STANDING[type] ?? 1; // the greater the ship, the greater her flag
  flyG.position.set(...on(main, main.truck, main.top ? 0.36 : 0)); flyG.add(pennant.mesh); main.topG.add(flyG); flyG.userData.y = flyG.position.y; let struck = 0;
  // what a merchantman carries on deck, lashed down where the guns would be
  const freight = new THREE.Group(); freight.visible = false; body.add(freight);
  [[-0.95, 1.6, 0], [0.95, 1.9, 1], [-1, -0.9, 2], [1, -1.2, 0], [0, -3.4, 1], [-1.15, 3.1, 1], [1.15, 3.3, 2]].forEach(([x, k0, k], i) => { const z = slp ? k0 : k0 * L * 0.9 - 1, y = onDeck(z), o = k === 0 ? new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 9), wood) : box(k === 1 ? 1 : 1.25, k === 1 ? 0.85 : 0.6, k === 1 ? 1 : 0.8, 0, 0, 0, k === 1 ? mat(0xb98a4e) : mat(0xe2d2a8)); o.position.set(x * (slp ? 1 : W * 1.35), y + (k === 0 ? 0.5 : k === 1 ? 0.42 : 0.3), z); o.rotation.y = Math.sin(i * 7) * 0.25; freight.add(o); });
  const beak = new THREE.Group(); beak.visible = false; body.add(beak); for (let i = 0; i < 4; i++) beak.add(box(0.5, 0.16, 1.5 - i * 0.12, 0, (0.75 + i * 0.5) * H, -END + 0.25 - i * 0.17, iron)); beak.add(pole([0, 0.9 * H, -END - 0.15], [0, H, -END - 1.65], 0.34, 0.1, iron)); // an iron-bound bow
  // damage: splintered shot holes, and wreckage that gathers on deck
  const holes = [], wreck = [0, 1, 2].map((n) => { const g = new THREE.Group(); g.visible = false; for (let i = 0; i < 6; i++) { const z = [3, -4, 6.6][n] * L + Math.sin(i * 2.3 + n) * 1.7, x = Math.sin(i * 4.1 + n * 2) * 1.6 * W, o = box(0.24, 0.07, 1 + (i % 3) * 0.45, x, onDeck(z) + 0.1 + (i % 3) * 0.09, z, i % 2 ? mat(0xd9a764) : wood); o.rotation.set((i % 3 - 1) * 0.22, i * 1.9 + n, 0); g.add(o); } body.add(g); return g; });
  const cuts = shell.userData.holes;
  function hole(x, y, z, stern, size = 0.5 + Math.random() * 0.25) {
    const side = Math.sign(x) || 1, far = END - 0.55, zz = clamp(z, -far, far), t = clamp(tOf(zz), 0, 1), h = stern ? clamp(y, 1.4 * E, 3.1 * E) : clamp(y, 0.35, rail(t) - 0.12), along = stern ? clamp(x, -1.4 * W, 1.4 * W) : zz, key = stern ? 0 : side;
    let spot = cuts.find((c) => c.w === 0); if (spot) spot.set(key, h, along, size); else { spot = cuts.reduce((p, c) => (Math.abs(c.z - along) + (c.x === key ? 0 : 50) < Math.abs(p.z - along) + (p.x === key ? 0 : 50) ? c : p)); spot.w = Math.min(1.5, spot.w + 0.15); } // no room for more: the nearest one grows
    for (const q of swivels) if (!stern && q.s === side && Math.abs(q.z - zz) < size * 0.9 && h + size * 0.66 > q.y - 0.1) q.sw.visible = false;
    const o = new THREE.Mesh(brokenPlanks(size), torWood); if (stern) { o.position.set(along, h, END + (h - 2 * E) * 0.46 + 0.05); o.rotation.y = -Math.PI / 2; } else { o.position.set(side * halfWidth(t, h), h, zz); o.rotation.y = side > 0 ? 0 : Math.PI; }
    if (holes.length > 23) holes.shift().removeFromParent(); o.castShadow = true; body.add(o); holes.push(o); o.userData.cut = spot; o.userData.size = size;
  }
  const boards = [], raw = mat(0xe3bd84), raw2 = mat(0xcf9f62);
  function patch() { // the carpenter nails fresh planks over the newest hole
    const o = holes.pop(); if (!o) return false; const c = o.userData.cut, g = new THREE.Group(), n = o.userData.size; if (!holes.some((h) => h.userData.cut === c)) c.set(0, 0, 0, 0);
    for (let i = -1; i <= 1; i++) { const p = box(0.1, 0.24, n * 2.5 + (i ? 0 : 0.3), 0.05, i * 0.25, i * 0.12, i ? raw : raw2); p.rotation.x = i * 0.05; g.add(p); } g.position.copy(o.position); g.rotation.copy(o.rotation); o.removeFromParent(); body.add(g); boards.push(g); return true;
  }
  // hands knocked down fall where they stand, or go over the side; mend() puts everything right again. Everyone outside counts them in eighths of a crew.
  const order = [3, 0, 5, 2, 6, 1, 7, 4, ...hands.keys()].filter((h, i, l) => l.indexOf(h) === i), of8 = (n) => Math.ceil(n * hands.length / 8);
  function muster(n8) { const alive = of8(n8); let spare = hands.filter((h) => !h.userData.down).length - alive; [...order].reverse().forEach((n) => { const u = hands[n].userData, i = order.indexOf(n); if (spare > 0 && !u.down && (n || alive <= 0) && --spare >= 0) u.down = { t: -Math.random() * 0.5, over: i % 2 === 1, side: Math.sign(u.home[0]) || 1, wet: false }; }); }
  function mendSide(side) { // careened: every hole on that side is planked over, as smooth as new
    for (const o of [...holes]) if (Math.sign(o.position.x) === side) { const c = o.userData.cut; holes.splice(holes.indexOf(o), 1); o.removeFromParent(); if (!holes.some((h) => h.userData.cut === c)) c.set(0, 0, 0, 0); } for (const o of [...boards]) if (Math.sign(o.position.x) === side) { boards.splice(boards.indexOf(o), 1); o.removeFromParent(); }
  }
  function repaint(p) { const k = `${type} ${p.join()}`; if (!painted.has(k)) painted.set(k, hull(p, G).geometry); shell.geometry = painted.get(k); }
  /** Puts exactly this many eighths of a crew on deck at once, with nobody falling. */
  function man(n8) { const n = of8(n8); order.forEach((h, i) => { const u = hands[h].userData, on = i < n; u.down = on ? null : { t: 9, over: true, side: 1, wet: true }; u.fell = null; u.busy = false; hands[h].visible = on; if (on) hands[h].position.set(...u.home); }); }
  function mend() { for (const c of cuts) c.set(0, 0, 0, 0); for (const q of swivels) q.sw.visible = true; for (const o of [...holes.splice(0), ...boards.splice(0)]) o.removeFromParent(); for (const h of hands) { h.userData.down = h.userData.fell = null; h.userData.busy = false; h.visible = true; h.position.set(...h.userData.home); } }
  const splashes = [];
  function tumble(h, dt) {
    const u = h.userData, d = u.down, [x, y, z] = u.fell ?? u.home; d.t += dt; if (d.t < 0) return;
    if (d.over) { const k = Math.min(1, d.t / 0.95); h.position.set(x + (d.side * 5.2 * W - x) * k, y + 5.6 * d.t - 6.2 * d.t * d.t, z + k * 0.8); h.rotation.set(d.t * 3.4, u.turn, -d.side * d.t * 1.5); if (h.position.y < -0.4 && !d.wet) { d.wet = true; h.visible = false; splashes.push(body.localToWorld(h.position.clone())); } }
    else { const k = Math.min(1, (d.t / 0.5) ** 2); h.position.set(x, y + 0.2 * k, z); h.rotation.set(1.52 * k, u.turn, 0); }
  }

  body.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.material.map; } });

  const s = { boom: 0, brace: 0, side: 1, shake: 0, fall: 0, topFall: 0, sprit: 0 };
  function update(state, windKn, time, dt, flag, roll) {
    beak.visible = !!state.fit?.ram; shell.userData.copper.value = state.fit?.copper ? 1 : 0; freight.visible = ['merchant', 'brig', 'galley', 'armed', 'ketch', 'bark', 'caravel', 'indiaman'].includes(state.kind) && state.laden > 0.2; pennant.mesh.material = bunting(state.flag === 'black' ? 'mine' : state.flag ?? shown(state));
    const i0 = Math.min(3, Math.floor(state.set)), part = state.set - i0, rig = state.rig;
    // a falling spar speeds up as it goes, then hangs over the lee side
    const drop = (v, on, end) => (on ? Math.min(end, v + dt * (0.35 + v * 2.2)) : 0);
    s.fall = drop(s.fall, rig.mast === 'down', 1.72); s.topFall = drop(s.topFall, !rig.topmast && rig.mast === 'up', 2.75);
    for (const m of masts) { m.fall.rotation.z = -state.fell * s.fall; m.topFall.rotation.z = -state.fell * s.topFall; m.fall.scale.y = rig.mast === 'jury' ? 0.55 : 1; m.fall.visible = m === main || rig.mast !== 'jury'; m.topFall.visible = rig.mast !== 'jury'; }
    lower.visible = rig.mast === 'up'; upperLines.visible = rig.topmast && rig.mast === 'up';
    s.sprit = drop(s.sprit, !rig.sprit, 0.95); spritFall.rotation.x = -s.sprit; outLines.visible = rig.sprit && rig.mast === 'up'; jibLines.visible = rig.sprit && rig.topmast && rig.mast === 'up';
    const twa = state.angle, a = Math.abs(twa), lee = twa > 0 ? -1 : 1, luff = a < 42 + typeOf(state).lay ? 1 : 0, ease = (r) => Math.min(1, dt / r);
    let want = luff ? lee * 4 : lee * clamp((a - 38) * 0.56 + 9, 8, 78);
    const out = state.ground?.work && state.ground.p > 0.06; if (out) want = lee * 80; if (state.moored) want = 0;
    boomHands.forEach((h, i) => { h.visible = !!out && i < Math.ceil((state.ground.hands ?? 4) * Math.min(1, state.ground.p * 4)); });
    wreck.forEach((g, i) => { g.visible = state.hull < [72, 50, 28][i]; });
    for (const h of hands) { if (h.userData.down) { tumble(h, dt); continue; } const u = h.userData, w = Math.sin(time * (u.pose === 'haul' ? 2.2 : 0.7) + u.beat); h.rotation.set(u.pose === 'haul' ? w * 0.13 : 0, u.turn + (u.pose === 'haul' ? 0 : w * 0.35), -roll * 0.6); } // hauling, looking about, leaning against the heel
    const C = state.moored?.beach, foul = (k) => (C && C.stage !== 'haul' ? C.w0 * (1 - C.done[k]) : state.weed ?? 0) / 100, fitted = state.battery ?? 5; shell.userData.weed.set(foul(-1), foul(1)); guns.forEach((g, i) => { g.gun.visible = g.n < fitted && (!C || i >= C.ashore * guns.length); g.lid.visible = slp ? g.n < fitted : true; }); for (const h of hands) if (!h.userData.down && !h.userData.busy) h.visible = !(C && C.stage !== 'haul');
    for (const g of guns) { g.back = g.twin ? g.twin.back : Math.max(0, g.back - dt * 0.9); const run = g.n < fitted ? state.guns.run : 0; g.gun.position.x = -g.side * (0.75 * g.back + 1.05 * (1 - clamp((run - 0.35) / 0.65, 0, 1))); g.lid.rotation.z = g.side * 1.75 * clamp(run / 0.35, 0, 1); }
    if (oars.length) { const go = clamp(Math.abs(state.speed) / 4, 0, 1), up = state.moored || state.set < 0.4 || rig.mast === 'down' ? 1 : a < 60 || windKn < 7 || state.set < 2.5 ? 0 : 1; s.oar = (s.oar ?? 1) + (up - (s.oar ?? 1)) * ease(0.6); s.pull = (s.pull ?? 0) + dt * 2.6; for (const o of oars) { const k = (1 - s.oar) * go; o.rotation.set(0, o.userData.s * Math.sin(s.pull) * 0.42 * k, o.userData.s * (0.3 * s.oar + (0.06 + 0.13 * Math.max(0, Math.cos(s.pull))) * k)); } }
    s.boom += (want - s.boom) * ease(luff ? 0.7 : 1.1);
    s.side += (lee - s.side) * ease(0.5); s.shake += (luff - s.shake) * ease(0.4);
    s.brace += (-lee * clamp((170 - a) * 0.46, 0, 52) - s.brace) * ease(1.4);
    const puff = clamp(windKn / 14, 0.35, 1.15), belly = (1 - s.shake) * puff, swing = clamp(Math.abs(s.boom), 9, 48) * rad;
    for (const v of sails) {
      const m = v.m, ok = (!v.out || rig.sprit) && (!v.up || rig.topmast) && (m === main || rig.mast !== 'jury'), much = v.on[i0] + (v.on[i0 + 1] - v.on[i0]) * part; v.set += ((!ok ? 0 : v === jury && rig.mast === 'jury' && !v.on[1] ? 0.75 * Math.min(1, state.set) : much) - v.set) * ease(0.5); const on = v.set, mesh = v.sail.mesh, health = rig[v.key]; mesh.material = clothFor(health);
      if (v.kind === 'gaff') {
        v.boomG.rotation.y = s.boom * rad; const up = v.foot + (v.jaw - v.foot) * on, back = m.RAKE * (up - 3) + 0.25, lowered = 1 - clamp(on / 0.25, 0, 1), peak = (33.1 - 29.8 * lowered) * rad; // lowered, the gaff lies along the boom
        mesh.visible = on > 0.04; v.bundle.visible = on < 0.9; v.gaffG.position.set(0, up + 0.5 * lowered, back); v.gaffG.rotation.x = 29.8 * lowered * rad;
        if (mesh.visible) v.sail.shape([0, v.foot, 0.4], [0, up, back], v.clew, [0, up + v.peak * Math.sin(peak), back + v.peak * Math.cos(peak)], s.side, 0, 1.7 * (v.boom / 19.1) * belly, health ? s.shake : 1, time);
      } else if (v.kind === 'head') {
        mesh.visible = on > 0.04; if (!mesh.visible) continue; const tack = [0, ...v.tack], lift = (p) => tack.map((t, i) => t + (p[i] - t) * on), top = lift([0, v.peak, m.at(v.peak) - v.dz]);
        v.sail.shape(tack, top, lift([s.side * Math.sin(swing) * v.length, v.clew, tack[2] + Math.cos(swing) * v.length]), top, s.side * Math.cos(swing), -Math.sin(swing), 0.11 * v.length * belly, health ? s.shake : 1, time);
      } else if (v.kind === 'square') {
        const b = (1 - 2 * s.shake) * puff * 1.1 * (v.wide / 5.7), y = v.course ? v.head : v.foot + 1 + (v.head - v.foot - 1) * on, foot = v.course ? v.head - (v.head - v.foot) * on : v.foot + 0.1, dz = (h) => m.RAKE * (h - v.base) - 0.08, wide = v.course ? v.narrow + (v.wide - v.narrow) * on : v.wide; v.g.rotation.y = s.brace * rad;
        v.upper.position.set(0, y, m.RAKE * (y - v.base)); v.roll.visible = on < 0.5; mesh.visible = on > 0.08;
        if (mesh.visible) v.sail.shape([-wide, foot, dz(foot)], [-v.narrow, y, dz(y)], [wide, foot, dz(foot)], [v.narrow, y, dz(y)], 0, -1, b * on, s.shake * 0.3, time);
      } else { // a lateen: a three-cornered sail on one long slanting yard
        v.g.rotation.y = s.boom * 0.62 * rad; mesh.visible = on > 0.04; v.bundle.visible = on < 0.8; if (!mesh.visible) continue; const A = [0.15, ...v.low], P = [0.15, ...v.peak], K = [0, ...v.clew].map((c, i) => { const h = A[i] + (P[i] - A[i]) * 0.6; return h + (c - h) * on; });
        v.sail.shape(A, A, K, P, s.side, 0, 0.8 * belly, health ? s.shake : 1, time);
      }
    }
    flyG.rotation.y = -twa * rad; // streams away from the wind
    const sag = clamp(1.4 - windKn / 12, 0, 1.2); { const down = state.struck || state.taken || state.lowered; struck = clamp(struck + (down ? dt : -dt) / 2.2, 0, 1); flyG.position.y = flyG.userData.y - struck * struck * (3 - 2 * struck) * main.truck * 0.72; pennant.mesh.visible = struck < 0.97; } // when she strikes, her flag runs down the mast
    const f = high * (state.famed ? 1.2 : 1); pennant.shape([0, 0.6 - 2.1 * f, 0], [0, 0.6, 0], [0, (0.5 - 2.1 - 1.6 * sag) * f, 3.5 * f], [0, (0.5 - 2.2 * sag) * f, 3.5 * f], 1, 0, 0, 0.7 * f, waving(time, ripple(windKn)) / 13); /* a sail shakes at 13 to the second */
  }
  return { type, G, body, light, staff: flyG, flagSize: high, onDeck, beam: (z) => halfWidth(tOf(z), onDeck(z) + 0.6), cuts, top: main.truck + 1.1, update, guns, hands, hole, holes, patch, mendSide, repaint, man, solids, steps, aloft: (y) => main.at(y), pose: s, boards, shell, muster, mend, splashes };
}
const pool = Object.fromEntries(Object.keys(TYPES).map((t) => [t, []])); // ships taken down, ready to be used again
/** A place on the board where a ship is drawn. It holds whichever type of hull her state asks for, and her crew, her damage and her paint go with the hull. */
/** How big a flag each kind of ship flies beside a sloop's: it tells her standing. */
export const STANDING = { ketch: 0.8, tradesloop: 0.85, caravel: 0.95, bark: 0.95, schooner: 1, sloop: 1, jamaica: 1.05, halfgalley: 1.1, brigantine: 1.2, privateer: 1.3, corsair: 1.35, galley: 1.35, armed: 1.5, warsloop: 1.6, indiaman: 1.65, frigate: 1.75, heavy: 1.9, galleon: 1.95, fifty: 2.05, treasure: 2.15, line: 2.4, firstrate: 2.7 };
export function makeShip({ paint = PLAIN, flag = 0x1f2430 } = {}) {
  const group = new THREE.Group(), body = new THREE.Group(); group.add(body); let m = null, now = paint;
  const put = (n) => { m = n; body.add(n.body); }, up = () => m.hands.filter((h) => !h.userData.down).length / m.hands.length * 8;
  const fit = (type) => { if (m?.type === type) return; if (m) { m.body.removeFromParent(); pool[m.type].push(m); } const n = pool[type].pop() ?? build(type, now); n.mend(); n.repaint(now); put(n); };
  fit('sloop');
  const own = { group, body, fit, get model() { return m; }, get paint() { return now; }, take(n, p) { put(n); now = p; },
    update(state, windKn, time, dt) { const t = TYPES[state.type] ? state.type : 'sloop'; if (m.type !== t) { const n = up(); fit(t); m.man(n); } m.update(state, windKn, time, dt, flag, group.rotation.z); },
    repaint(p) { now = p; m.repaint(p); },
    /** Two ships change places: hulls, rigs, paint and wounds go across, and each keeps her own hands. */
    trade(o) { const a = m, p = now, mine = up(), his = o.up(); a.body.removeFromParent(); o.model.body.removeFromParent(); own.take(o.model, o.paint); o.take(a, p); own.man(Math.round(mine)); o.man(Math.round(his)); }, up };
  for (const k of ['cuts', 'guns', 'hands', 'holes', 'boards', 'shell', 'splashes', 'pose', 'solids', 'steps', 'G', 'type', 'top', 'staff', 'flagSize']) Object.defineProperty(own, k, { get: () => m[k] });
  for (const k of ['onDeck', 'beam', 'hole', 'patch', 'mendSide', 'man', 'muster', 'mend', 'aloft']) own[k] = (...a) => m[k](...a);
  own.become = own.trade; return own;
}
/** Builds one of every type before the game begins, so that nothing stutters when the first one sails into view. */
/** The bodies of ships that are put away. */
export const parked = () => Object.values(pool).flat().map((m) => m.body);
export function layDown() { for (const t of Object.keys(TYPES)) if (!pool[t].length) pool[t].push(build(t, PLAIN)); }
