// The sea round each place on the chart: its islands, its harbour, and where its trade comes from. No drawing in here.
// Every harbour is laid out on one of four islands that are known to work (jetty, sheds, tavern and all), with its own land and cays round it.
import { BORN, PLACES } from './places.js';
import { PORTS } from './ports.js';
import { SHAPES, at, dry } from './chart.js';
import { ensignOf } from './colours.js';
import { mulberry } from './rig.js';
import { TWEAKS } from './tweaks.js';
import { KNOWS } from './yard.js';
export const AWAY = -60000, isDeep = (id) => id.startsWith('deep:'); // metres off the board
/** How far off the nearest land is on the chart, in miles, and where. */
export function landGap(x, y) { let d = 1e9, to = null; for (const r of SHAPES) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), u = a[0] + dx * k, v = a[1] + dy * k, e = Math.hypot(x - u, y - v); if (e < d) { d = e; to = [u, v]; } } return { d, to }; }
/** Is there land enough by this harbour to cool at night and send a breeze out to sea? A small island does not: the trade wind blows straight over it. */
const sized = (r) => Math.abs(r.reduce((n, a, i) => { const b = r[(i + 1) % r.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, airy = new Map();
export function breezy(id) {
  if (airy.has(id)) return airy.get(id); const p = PLACES.find((q) => q.id === id), [big, near] = TWEAKS.hours.mainland; let yes = false;
  if (p) { const [x, y] = at(p.lat, p.lon); yes = SHAPES.some((r) => sized(r) >= big && r.some((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy) <= near; })); }
  airy.set(id, yes); return yes;
}
/** Whose waters she is in: a harbour's, if one is near; if not, the open sea. */
export const watersAt = (x, y) => { const n = nearest(x, y); return n.d <= TWEAKS.seas.port ? n.id : `deep:${n.id}:${x.toFixed(1)}:${y.toFixed(1)}`; };
/** Where to stand to see the coast from the open sea: never so close that it would lie on the board. */
export function lookout(x, y) { let p = [x, y]; for (let i = 0; i < 30; i++) { const g = landGap(...p); if (g.d >= TWEAKS.seas.coast) break; const e = Math.max(g.d, 0.01); p = [p[0] + (p[0] - g.to[0]) / e * 1.5, p[1] + (p[1] - g.to[1]) / e * 1.5]; } return { x: p[0], y: p[1] }; }
const MILE = 0.026; // sea miles on the chart to a metre on the board, for what lies round about
const FOUR = PORTS.slice(), HOME = [
  [[640, -400, 120], [540, -300, 85], [745, -290, 95], [690, -520, 80], [470, -345, 42]], [[-690, -230, 95], [-610, -330, 75], [-740, -120, 62]], [[120, 730, 78], [220, 770, 62], [40, 790, 50]], [[255, -40, 20]],
  [[440, -1230, 118], [335, -1285, 82], [410, -1115, 66]], [[1160, 720, 120], [1065, 790, 86], [1130, 605, 70]], [[-1070, 980, 116], [-1175, 905, 86], [-1085, 1100, 70]]];
const PLAN = { camp: [0, HOME[1]], church: [1, HOME[4]], village: [1, HOME[4]], fort: [2, HOME[5]], mill: [3, HOME[6]] }; // which harbour, and the island it stands on
export const LOOK = { spain: { wall: 0xe8c07a, roof: 0xb5532f, flag: 0xd9a22e, thatch: [0xb5532f, 0xc9683e] }, britain: { wall: 0xe9e4d6, roof: 0x56616b, flag: 0x9c2f2a, thatch: [0x8d8a80, 0xa09c8e] }, france: { wall: 0xefe3cb, roof: 0x3f6f8f, flag: 0xf2ecdc, thatch: [0x5f87a0, 0x7799ad] }, dutch: { wall: 0xb8694a, roof: 0x4a4440, flag: 0xe07b28, thatch: [0x7d8f9a, 0x93a5b0] }, danish: { wall: 0xe6cf9a, roof: 0xa83a2c, flag: 0xb3271e, thatch: [0xa84a38, 0xbd6048] }, pirates: { wall: 0xe6d3a8, roof: 0x9c4a2e, flag: 0x1c1714, thatch: [0xc99f4e, 0xdcb765] } }; LOOK.none = LOOK.miskito = { ...LOOK.pirates, flag: 0x3f7d55 };
const FOLK = {
  spain: { tavern: ['La Sirena', 'El Ancla', 'La Estrella', 'El Pelicano', 'La Luna'], trader: ['Don Andres Rojas', 'Dona Beatriz Mora', 'Don Felipe Sosa', 'Don Ramon Vidal'], keeper: ['Dona Clara', 'Old Joaquin', 'Senora Pilar', 'Big Tomas'], hail: ['Come in out of the sun, Captain.', 'Sit, Captain. I did not see which flag you came in under.'] },
  britain: { tavern: ['The Turtle', 'The Three Tuns', 'The Ship Aground', 'The Blue Boar', 'The Lame Dog'], trader: ['Mr Josiah Wells', 'Mistress Anne Fry', 'Mr Caleb Stone', 'Mr Hugh Marsh'], keeper: ['Mother Danby', 'Ned Garrow', 'Widow Harkness', 'One-Eyed Jem'], hail: ['What will it be, Captain?', 'Mind the step. And the regulars.'] },
  france: { tavern: ['Le Chat Noir', 'La Belle Etoile', 'Au Vieux Corsaire', 'Le Coq Rouge'], trader: ['Monsieur Duval', 'Madame Lenoir', 'Monsieur Perrin'], keeper: ['Mere Colette', 'Gros Jean', 'Madame Rose'], hail: ['Ah, Captain. A glass of something?', 'Welcome. The wine is bad. The rum is not.'] },
  dutch: { tavern: ['The Golden Herring', 'The Three Windmills', 'The Fat Goose'], trader: ['Mijnheer Bakker', 'Mevrouw Smit', 'Mijnheer de Groot'], keeper: ['Tall Anneke', 'Old Willem'], hail: ['Money first, Captain. Then we are friends.', 'Good day. Dry boots and a full purse, I hope?'] },
  danish: { tavern: ['The Red Lantern'], trader: ['Herr Holm'], keeper: ['Old Sigrid'], hail: ['We ask no questions here, Captain. It saves time.'] },
  pirates: { tavern: ['The Hanged Man', 'The Black Spot'], trader: ['Quick Meg, no questions asked'], keeper: ['Toothless Nan'], hail: ['Another captain! Everyone here is a captain.'] },
}; FOLK.none = FOLK.miskito = { tavern: ['The Upturned Boat', 'The Palm'], trader: ['Sam Pike', 'Jenny Tarr'], keeper: ['Old Bess', 'Long Davy'], hail: ['We do not get many visitors, Captain.', 'Pull up a barrel.'] };
const seed = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return h; }, pick = (l, r) => l[Math.floor(r() * l.length)], rad = Math.PI / 180;
/** Which way each harbour looks out to sea, in compass degrees, as its coast lies on the chart. Every jetty is built facing the board's own east, so the board is turned to suit: see turnOf. */
export const FACES = { havana: 0, santiago: 180, veracruz: 50, campeche: 305, cartagena: 290, portobelo: 325, domingo: 175, sanjuan: 0, laguaira: 355, augustine: 75, portroyal: 165, kingston: 180, nassau: 0, bridgetown: 250, amalie: 190, willemstad: 205, martinique: 275, cap: 0, charlestown: 135, stjohns: 300, english: 190, stkitts: 200, nevis: 200, anguilla: 340, statia: 250, guadeloupe: 240, petitgoave: 350, leogane: 280, portdepaix: 355, tortuga: 0, vache: 146, harbour: 250, eleuthera: 240, abaco: 70, turk: 270, tortola: 160, gorda: 200, speights: 275, blackriver: 200, bluefields: 220, negril: 270, trinidad: 205, baracoa: 30, matanzas: 5, belize: 90, trist: 345, miskito: 90, riohacha: 330, marta: 290, cabello: 5, cumana: 310, pampatar: 80, spain: 325, pensacola: 170, dauphin: 180 };
/** True bearing = bearing on the board + this. Parrot Cay and its three neighbours are laid out true. */
export const turnOf = (id) => (FACES[id] === undefined ? 0 : (FACES[id] + 270) % 360);
export const placeOf = (id) => PLACES.find((p) => p.id === id) ?? null;
export const portName = (id) => FOUR.find((p) => p.id === id)?.name ?? placeOf(id)?.name ?? 'somewhere';
/** The same, for somebody who may be far off: the three small harbours beside Parrot Cay are not on the chart by name. */
export const farName = (id) => (placeOf(id) || !FOUR.some((p) => p.id === id) ? portName(id) : `${portName(id)}, by Parrot Cay`);
export const isPort = (id) => FOUR.some((p) => p.id === id) || !!placeOf(id);
{ const w = ['ram', 'sails', 'guns', 'copper']; for (const p of PLACES) KNOWS[p.id] ??= w[Math.abs(seed(p.id)) % 4]; }
/** How much land a place stands on, in square miles: an island, or the mainland. */
const landOf = (() => { const size = SHAPES.map((r) => Math.abs(r.reduce((n, p, i) => { const q = r[(i + 1) % r.length]; return n + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2); return (x, y) => { let d = 1e9, a = 0; SHAPES.forEach((r, i) => { for (const p of r) { const e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; a = size[i]; } } }); return a; }; })();
/** Its neighbours, nearest first: where the trade goes. */
export function neighbours(id, n = 3) { const p = placeOf(id), [x, y] = at(p.lat, p.lon); return PLACES.filter((q) => q.id !== id).map((q) => { const [a, b] = at(q.lat, q.lon); return { id: q.id, d: Math.hypot(a - x, b - y), to: Math.atan2(a - x, y - b) / rad }; }).filter((q) => q.d > 12).sort((a, b) => a.d - b.d).slice(0, n); }
/** isles: rounds of land [x, z, r]. ports: as in ports.js. shift: slides the pattern of the shore, so that the harbour fits its island. ways: the sea roads out, to be placed once the land is known. */
export function seaOf(id) {
  if (id.startsWith?.('deep:')) { // the open sea: no land and no harbour within reach. The nearest harbour is still there, but far over the edge of the world
    const [, base, x, y] = id.split(':'), S = lone(placeOf(base) ? base : 'nassau'), D = { ...S.ports[0] }, go = AWAY - D.x; D.x = AWAY; const ways = PLACES.map((q) => { const [a, b] = at(q.lat, q.lon); return { id: q.id, d: Math.hypot(a - x, b - y), to: Math.atan2(a - x, y - b) / rad }; }).filter((q) => q.d > 5).sort((a, b) => a.d - b.d).slice(0, 4);
    return { id, deep: true, at: { x: +x, y: +y }, isles: [S.isles[0].map(([a, b, c]) => [a + go, b, c])], ports: [D], shift: [S.shift[0] - go, S.shift[1]], ways, turn: 0, size: TWEAKS.boards.usual };
  }
  if (id === 'parrot' || !placeOf(id)) return { id: 'parrot', isles: HOME, ports: FOUR, shift: [0, 0], ways: [], turn: 0, size: TWEAKS.boards.usual };
  const g = groupOf(id); return g ? together(g) : lone(id);
}
/** The board a place shares with its neighbours, or nothing if it has one to itself. */
export const groupOf = (id) => Object.keys(TWEAKS.boards.groups).find((g) => id in TWEAKS.boards.groups[g].at);
/** Several places on one board: each island just as it is by itself, set down where it belongs. */
function together(g) {
  const B = TWEAKS.boards.groups[g], ids = Object.keys(B.at), half = B.size / 2, c = Math.cos(B.turn * rad), s = Math.sin(B.turn * rad), mid = [0, 1].map((k) => { const l = ids.map((id) => B.at[id][k]); return (Math.min(...l) + Math.max(...l)) / 2; });
  const isles = [], ports = [], shift = [], cays = [], spots = Object.fromEntries(ids.map((id) => { const e = B.at[id][0] - mid[0], v = B.at[id][1] - mid[1]; return [id, [e * c + v * s, -e * s + v * c]]; }));
  for (const id of ids) { const S = lone(id), D = S.ports[0], [X, Z] = spots[id], dx = Math.round(X - D.x), dz = Math.round(Z - D.z), move = (l) => l.map(([a, b, r]) => [a + dx, b + dz, r]); isles.push(move(S.isles[0])); ports.push({ ...D, x: D.x + dx, z: D.z + dz }); shift.push([S.shift[0] - dx, S.shift[1] - dz, D.x + dx, D.z + dz]); cays.push(S.isles.slice(1).map(move)); }
  cays.forEach((l, i) => { let n = 0; for (const isle of l) { const [a, b] = isle[0]; if (n >= B.cays) break; if (Math.max(Math.abs(a), Math.abs(b)) > half - 350 || ports.some((p, j) => j !== i && Math.hypot(p.x - a, p.z - b) < 1000)) continue; isles.push(isle); n++; } });
  const ways = [...new Map(ids.flatMap((id) => neighbours(id, 9)).filter((w) => !ids.includes(w.id)).sort((p, q) => q.d - p.d).map((w) => [w.id, w])).values()].sort((p, q) => p.d - q.d).slice(0, 4);
  return { id: g, many: true, isles, ports, shift, ways, turn: B.turn, size: B.size };
}
function lone(id) {
  const P = placeOf(id), r = mulberry(seed(id)), kind = { fort: 'fort', walls: 'fort', church: 'church', mill: 'mill', gable: 'mill', tents: 'camp', hut: ['britain', 'spain', 'france', 'dutch'].includes(BORN[id]) ? 'village' : 'camp' }[P.mark], [n, isle] = PLAN[kind], T = FOUR[n], wide = landOf(...at(P.lat, P.lon)) > 2500, size = P.big || TWEAKS.harbour.middling.includes(id) ? TWEAKS.boards.usual : TWEAKS.boards.small, room = size / 2 - 350, F = FOLK[BORN[id]];
  const x = wide ? -560 : -330 + r() * 160, z = -150 + r() * 300, sx = T.x - x, sz = T.z - z, isles = [isle.map(([a, b, c]) => [a - sx, b - sz, c])];
  if (wide) { const m = []; for (let q = -1650; q <= 1650; q += 270) /* off the edge at both ends */ m.push([x - 60 - 330 - r() * 60 - (Math.abs(q - z) > 420 ? r() * 90 - 60 : 40), q, 330], [x - 720, q + 90, 330]); m.main = true; isles.push(m); }
  const [px, py] = at(P.lat, P.lon), t = turnOf(id) * rad, near = (a, b) => { const u = (a - x) * MILE, v = (b - z) * MILE, e = px + u * Math.cos(t) - v * Math.sin(t), s = py + u * Math.sin(t) + v * Math.cos(t); for (const [i, j] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) if (dry(e + i, s + j)) return true; return false; }; // is there land on the chart, that way and about that far off?
  for (let i = 0, want = wide ? 3 : 4 + Math.floor(r() * 3); i < 400 && isles.length < (i < 300 ? want + (wide ? 2 : 1) : wide ? 3 : 2); i++) { const a = (r() * 2 - 1) * room, b = (r() * 2 - 1) * room, R = 45 + r() * 65; if (i < 300 && !near(a, b)) continue; /* cays lie where the chart has land; failing that, there is one, for its beach */ if (a < x + 260 && Math.abs(b - z) < 480 || a > x && Math.abs(b - z) < 330 || (wide && a < x + 330)) continue; if (isles.slice(1).some((l) => !l.main && Math.hypot(l[0][0] - a, l[0][1] - b) < 480)) continue; isles.push([[a, b, R], [a + (r() - 0.5) * R * 1.6, b + (r() - 0.5) * R * 1.6, R * 0.7], [a + (r() - 0.5) * R * 2, b + (r() - 0.5) * R * 2, R * 0.55]]); }
  const D = { ...T, ...LOOK[BORN[id]], born: BORN[id], flag: LOOK[P.flag].flag, ensign: ensignOf(P), id, name: P.name, where: 'the harbour', x, z, kind, tame: kind === 'camp' && BORN[id] !== 'pirates', stone: kind !== 'camp' && BORN[id] !== 'pirates' && !!(P.big || TWEAKS.harbour.middling.includes(id)), /* a proper tavern, or a bar on the beach */ tavern: pick(F.tavern, r), trader: pick(F.trader, r), hail: pick(F.hail, r), find: kind === 'camp' ? 'along the beach' : T.find.replace('village', '') }; D.keeper = `${pick(F.keeper, r)} of ${D.tavern.replace(/^The /, 'the ')}`; if (kind === 'village') D.find = 'along the beach'; if (!/,/.test(D.trader)) D.trader += ', merchant';
  return { id, isles, ports: [D], shift: [sx, sz], ways: neighbours(id), turn: turnOf(id), size };
}
/** Puts the sea roads on the edge of the board, each as near its true bearing as the land allows. */
export function roads(ways, shore, edge = 1380, turn = 0) {
  const out = {}; for (const w of ways) for (let k = 0; k < 36; k++) { const a = (w.to - turn + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 10) * rad, s = Math.sin(a), c = -Math.cos(a), m = edge / Math.max(Math.abs(s), Math.abs(c)), x = Math.min(edge - 140, s * m), z = c * m; if (Object.values(out).some((q) => Math.hypot(q.berth.x - x, q.berth.z - z) < 420)) continue; let deep = true; for (const [u, v] of [[0, 0], [125, 0], [60, 80], [60, -80], [-60, 0], [180, 0]]) if (shore(x + u, z + v) > -70) deep = false; if (deep) { out[w.id] = { berth: { x, z } }; break; } } return out;
}
export const nearest = (x, y) => PLACES.map((p) => { const [a, b] = at(p.lat, p.lon); return { id: p.id, d: Math.hypot(a - x, b - y) }; }).sort((a, b) => a.d - b.d)[0];
