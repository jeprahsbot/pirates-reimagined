// The other ships: merchantmen on their rounds between the ports, and now and then a fast packet with silver aboard.
// They sail by the same rules as everyone (foe.js); this file only decides who they are, where they go, and when they are afraid. No drawing in here.
import { night } from './hours.js';
import { TWEAKS } from './tweaks.js';
import { GROUND, draughtOf } from './ground.js';
import { newFoe, stepFoe } from './foe.js';
import { TYPES, few, gunsWord } from './types.js';
import { GOODS, HOLD, MAKES, tons, trim } from './trade.js';
import { PLACES } from './places.js';
import { dread, nationOf } from './colours.js';
import { ANCHOR, bay, dropHook, dropsHere, swing } from './anchor.js';
import { FAST, NAMED, TRADERS } from './names.js';
export const TRAFFIC = {
  most: 6,           // ships about at one time, and one in four of them a packet at the most
  road: 125,         // metres off the jetty where they bring to
  wait: [25, 60],    // seconds lying off a port before the next voyage
  patience: 480,     // seconds she beats about before she gives a port up for another
  back: [120, 240],  // seconds before a lost ship is replaced
  clear: 620,        // new ones never appear nearer to you than this
  alarm: { taken: 34, burned: 48, freed: 14, fired: 12, fade: 1 / 11, shy: 22 }, // how the word spreads, how fast it dies down each second, and how much of it makes them keep away
  see: [230, 4.2],   // metres at which a frightened ship runs from you, and more for each point of alarm
  yield: { near: 170, each: 2.5, base: 0.17, match: 0.42, hurt: 0.55, stand: 0.5 }, // when a ship under your guns may give up: how near, how often in seconds, the chance for one with no strength at all, what being your match takes off it, what damage adds; and how near your match she must be to turn and fight
  breather: 90,      // seconds after one man-of-war is done with you before another comes for the black flag
  hunt: 430,         // metres at which a man-of-war knows the black flag
};
/** type: her hull (types.js); crew: hands aboard; guns: on each side; trim: her speed beside a clean sloop's. */
/** Hull colours: two wood tones and the rail; and the ensign each flies. */
export const LOOKS = { france: [[0x7f95a8, 0x6b8196, 0xf2ecdc], 0xf2ecdc], ours: [[0xa55e2d, 0x96532a, 0xd9a441], 0x1f2430], merrow: [[0x3f5f7a, 0x35526b, 0xe9e4d6], 0x9c2f2a], telmo: [[0xc08a3a, 0xa87530, 0xb8322a], 0xe8b838], hoorn: [[0x5c7a4a, 0x4e6a3f, 0xe07b28], 0xe07b28], parrot: [[0x8a6a48, 0x7a5c3e, 0x2f6f8f], 0x2f6f8f], packet: [[0xe6dfcb, 0x2a2f36, 0xd9a441], 0xf6efdc], pirate: [[0x4b3a30, 0x3d2f28, 0xa8322a], 0xa8281f] };
export const KINDS = {
  merchant: { word: 'A trading sloop', type: 'tradesloop', crew: [20, 30], guns: 2, trim: 0.84, hold: HOLD.merchant, base: 330, chest: [15, 60], nerve: 1 },
  bermuda: { word: 'A Bermuda sloop', type: 'sloop', crew: [26, 36], guns: 4, trim: 1, hold: HOLD.sloop, base: 480, chest: [40, 120], nerve: 0.7 },
  jamaica: { word: 'A Jamaica sloop', type: 'jamaica', crew: [32, 44], guns: 5, trim: 1, hold: HOLD.sloop, base: 640, chest: [60, 160], nerve: 0.55 },
  privateer: { word: 'A privateer sloop', type: 'privateer', crew: [80, 100], guns: 8, trim: 1, hold: HOLD.war, base: 1050, chest: [80, 200], nerve: 0.3, bold: true, navy: true },
  warsloop: { word: 'A great war sloop', type: 'warsloop', crew: [105, 125], guns: 10, trim: 1, hold: HOLD.war, base: 1600, chest: [120, 260], nerve: 0.12, bold: true, navy: true, crack: true },
  brig: { word: 'A merchant brigantine', type: 'brigantine', crew: [28, 38], guns: 3, most: 5, trim: 0.76, hold: HOLD.brig, base: 640, chest: [40, 110], nerve: 0.8 },
  galley: { word: 'A great three-masted merchantman', type: 'galley', crew: [46, 60], guns: 5, trim: 0.78, hold: HOLD.galley, base: 1150, chest: [180, 340], nerve: 0.45 },
  packet: { word: 'A fast packet schooner', type: 'schooner', crew: [28, 38], guns: 3, trim: 1, hold: HOLD.packet, base: 520, chest: [140, 260], nerve: 0.5 },
  ketch: { word: 'A trading ketch', type: 'ketch', crew: [12, 20], guns: 1, trim: 0.8, hold: HOLD.ketch, base: 230, chest: [10, 40], nerve: 1.2 },
  bark: { word: 'A merchant bark', type: 'bark', crew: [22, 32], guns: 2, trim: 0.78, hold: HOLD.bark, base: 480, chest: [30, 90], nerve: 0.9 },
  caravel: { word: 'An old Portuguese caravel', type: 'caravel', crew: [22, 32], guns: 2, trim: 0.8, hold: HOLD.caravel, base: 460, chest: [90, 200], nerve: 0.9 },
  indiaman: { word: 'A great East Indiaman', type: 'indiaman', crew: [80, 100], guns: 8, trim: 0.82, hold: HOLD.indiaman, base: 2000, chest: [400, 700], nerve: 0.35 },
  galleon: { word: 'A Spanish treasure galleon', type: 'galleon', crew: [130, 180], guns: 12, trim: 0.86, hold: HOLD.galleon, base: 2300, chest: [900, 1600], nerve: 0.25, bold: true },
  corsair: { word: 'A privateer brigantine', type: 'corsair', crew: [98, 122], guns: 9, trim: 1, hold: HOLD.war, base: 1300, chest: [100, 240], nerve: 0.28, bold: true, navy: true },
  armed: { word: 'A well-armed merchantman', type: 'armed', crew: [80, 110], guns: 12, trim: 0.84, hold: 140, base: 1550, chest: [260, 480], nerve: 0.3, bold: true },
  treasure: { word: 'A great treasure galleon', type: 'treasure', crew: [190, 250], guns: 13, trim: 0.86, hold: 300, base: 3000, chest: [1700, 2800], nerve: 0.18, bold: true },
  heavy: { word: 'A heavy frigate', type: 'heavy', crew: [190, 235], guns: 11, trim: 0.96, hold: HOLD.war, base: 2250, chest: [120, 260], nerve: 0.2, bold: true, navy: true },
  frigate: { word: 'A light frigate', type: 'frigate', crew: [150, 190], guns: 10, trim: 0.95, hold: HOLD.war, base: 1700, chest: [80, 180], nerve: 0.25, bold: true, navy: true },
  halfgalley: { word: 'A Spanish half-galley', type: 'halfgalley', crew: [84, 104], guns: 2, trim: 0.95, hold: HOLD.sloop, base: 420, chest: [30, 80], nerve: 0.4, bold: true, navy: true },
  fifty: { word: 'A fifty-gun ship, on two decks', type: 'fifty', crew: [220, 270], guns: 12, trim: 0.95, hold: HOLD.war, base: 2700, chest: [150, 300], nerve: 0.15, bold: true, navy: true },
  line: { word: 'A ship of the line', type: 'line', crew: [380, 460], guns: 13, trim: 0.95, hold: HOLD.war, base: 3600, chest: [250, 450], nerve: 0.1, bold: true, navy: true },
  firstrate: { word: 'A first-rate of a hundred guns, on three decks', type: 'firstrate', crew: [640, 700], guns: 14, trim: 0.95, hold: HOLD.war, base: 6500, chest: [700, 1100], nerve: 0.05, bold: true, navy: true }, // only the Royal Sovereign: see convoys.js
};
/** most: some of the kind carry more guns than others, up to this many a side. */
/** bold: she turns and fights when attacked. navy: she carries guns, not cargo. GREAT: never two of these at once. */
/** crack: the best of crews, always on the watch: she cannot be taken by surprise. */
/** What a ship is worth in a fight: guns, hands, and how whole she is. */
export const force = (s) => ((s.battery ?? 5) * 4 + s.crew * 0.72) * (0.35 + 0.65 * Math.max(0, s.hull) / 100) * (s.rig?.mast === 'down' ? 0.5 : 1);
/** How she measures against you and the ships with you: 1 is your match. */
/** Would this man-of-war come after your black flag? Not near a haven, not if she is from a haven herself, not if her nation counts you a friend, and not while another is already at you. you.pals: nations; you.pressed: somebody is. */
export const hates = (s, you) => !s.comrade && !s.busy && !!KINDS[s.kind]?.navy && !!KINDS[s.kind].bold && you.flying === 'black' && !you.safe && !you.pressed && !s.shaken && nationOf(s) !== 'island' && !you.pals?.includes(nationOf(s));
export const match = (s, you) => force(s) / Math.max(20, force(you) + (you.backing ?? 0));
/** The chance, each time she thinks of it, that she gives up. shot: you have fired on her, or hit her. */
export function giveUp(s, you, mercy = 0) {
  const Y = TRAFFIC.yield, hurt = (100 - s.hull) / 100 + (s.rig.mast === 'down' ? 0.5 : s.rig.topmast ? 0 : 0.2), shot = hurt > 0.01 || s.mind.warned;
  return Math.max(0, Y.base - match(s, you) * Y.match + hurt * Y.hurt + mercy * 0.03 + (you.flag === 'black' ? 0.05 + (you.noted ? TWEAKS.careers.feared : 0) : 0)) * (shot ? 1 : 0.35);
}
export const crack = (s) => !!KINDS[s.kind]?.crack && !s.joined;
export const bold = (s) => !!KINDS[s.kind]?.bold, GREAT = ['privateer', 'warsloop', 'corsair', 'galley', 'armed', 'treasure', 'heavy', 'indiaman', 'galleon', 'frigate', 'halfgalley', 'fifty', 'line', 'firstrate'];
const SHIPS = TRADERS, namesFor = (kind, folk, from) => { const n = NAMED[kind === 'treasure' ? 'galleon' : ['fifty', 'line', 'firstrate'].includes(kind) ? 'great' : KINDS[kind].navy && kind !== 'halfgalley' ? 'navy' : kind], l = Array.isArray(n) ? n : n?.[folk]; if (kind === 'packet') return FAST[folk] ?? FAST.merrow; if (['fifty', 'line', 'firstrate'].includes(kind)) return l ?? NAMED.navy[folk] ?? SHIPS[folk]; return l ?? (PLACES.find((p) => p.id === from)?.flag === 'danish' ? SHIPS.danish : SHIPS[folk]); };
const MASTERS = { france: ['Jean Morel', 'Pierre Hardy', 'Luc Tessier', 'Yves Le Goff'], merrow: ['Amos Hale', 'John Tregarth', 'Will Penrose', 'Enoch Stubbs'], telmo: ['Diego Ruiz', 'Mateo Salas', 'Luis Ortega', 'Tomas Vega'], hoorn: ['Piet Visser', 'Cornelis Bak', 'Jan de Wit', 'Hendrik Smit'], parrot: ['Sam Cotter', 'Ruth Avery', 'Josh Finch'] };
const some = (l, rng) => l[Math.floor(rng() * l.length)], within = ([a, b], rng) => a + rng() * (b - a), rad = Math.PI / 180;
/** Whose ships sail from a place: which names, colours and masters they have. */
export const folkOf = (id) => (SHIPS[id] ? id : { spain: 'telmo', britain: 'merrow', france: 'france', dutch: 'hoorn', danish: 'hoorn' }[PLACES.find((p) => p.id === id)?.flag] ?? 'parrot');
export const roadOf = (port) => ({ x: port.berth.x + TRAFFIC.road, z: port.berth.z });
/** A ship of home port `from` (an id), at x, z, bound for `to`. taken: names already in use. */
export function newTrader(x, z, heading, from, to, kind, rng, taken = [], built = from) { // built: the port whose flag she flies, when that is not the one she sails from
  const K = KINDS[kind], s = newFoe(x, z, heading), folk = folkOf(built), names = namesFor(kind, folk, built).filter((n) => !taken.includes(n)); s.name = names.length ? some(names, rng) : `${some(SHIPS[folk], rng)} II`; s.captain = some(MASTERS[folk], rng);
  s.nation = nationOf({ livery: folk }); s.sweet = temper(s.name, s.x + s.z); Object.assign(s, { kind, type: K.type, trim: K.trim, battery: K.guns + (K.most ? Math.floor((temper(s.name, 7) + 1) / 2.001 * (K.most - K.guns + 1)) : 0), hold: K.hold, base: K.base, chest: Math.round(within(K.chest, rng)), crew: Math.round(within(K.crew, rng)), morale: 50, cargo: {}, speed: 3, livery: kind === 'packet' ? kind : folk, ensign: LOOKS[kind === 'packet' ? kind : folk][1] });
  Object.assign(s.mind, { calm: true, trader: true, bold: !!K.bold, built, home: from, from, to, rest: 0, nerve: 2, plan: 'cruise', top: 3 }); s.company = s.crew; lade(s, from, rng); return s;
}
/** How sweetly she sails, settled when she is built: about one in seven is a sweet sailer, as many are dull, and the rest lie between. */
export function temper(name, n) { let h = Math.abs(Math.round(n * 7)) >>> 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0; const k = ((h ^ (h >>> 15)) >>> 0) % 1000 / 1000; return k < 0.14 ? 1 : k < 0.28 ? -1 : Math.round(((k - 0.28) / 0.72 - 0.5) * 100) / 100; }
export const paintOf = (s) => LOOKS[s.livery][0];
export function lade(s, port, rng) { // what she takes aboard before she sails
  s.cargo = {}; if (KINDS[s.kind].navy) return void trim(s); const [a, b] = MAKES[port], full = Math.round(s.hold * (0.55 + rng() * 0.45)), k = Math.round(full * (0.5 + rng() * 0.5)); s.cargo[a] = k; if (full > k) s.cargo[b] = full - k; if (s.kind !== 'packet' && rng() < 0.2) { const g = some(Object.keys(GOODS), rng), n = Math.min(s.cargo[a], 10); s.cargo[a] -= n; s.cargo[g] = (s.cargo[g] ?? 0) + n; } trim(s);
}
/** The next point to steer for on the way to a place, going round any island that is in the way. around: islands as [x, z, r]. */
export function wayTo(s, to, around, room = 62) {
  let hit = null, first = 1e9; const dx = to.x - s.x, dz = to.z - s.z, L = Math.hypot(dx, dz) || 1, u = dx / L, v = dz / L;
  for (const [x, z, r] of around) { const along = (x - s.x) * u + (z - s.z) * v, off = (x - s.x) * -v + (z - s.z) * u, R = r + room; if (along < 0 || along > L || Math.abs(off) > R || Math.hypot(to.x - x, to.z - z) < R) continue; if (along < first) { first = along; hit = { x, z, R, off }; } }
  if (!hit) return to; const k = hit.off > 0 ? -1 : 1, R = hit.R + 45, d = Math.hypot(hit.x - s.x, hit.z - s.z); if (d < R) { const a = Math.atan2(s.x - hit.x, s.z - hit.z), g = Math.atan2(to.x - hit.x, to.z - hit.z), b = a + (Math.sin(g - a) < 0 ? -0.7 : 0.7); return { x: hit.x + Math.sin(b) * R, z: hit.z + Math.cos(b) * R }; }
  return { x: hit.x - v * k * R, z: hit.z + u * k * R };
}
/** Word of you. It rises with what you do and dies down with time. */
export const stepAlarm = (A, dt) => { A.level = Math.max(0, A.level - TRAFFIC.alarm.fade * dt); };
export const spread = (A, what) => { A.level = Math.min(100, A.level + TRAFFIC.alarm[what]); };
export const shy = (A) => A.level > TRAFFIC.alarm.shy;
/** How near you may come before a trader takes fright. By night she makes out a flag from no farther than she makes out a ship. */
const fear = (s, you, A) => you.pals?.includes(nationOf(s)) || (s.anchored && !you.open && you.quiet?.includes(nationOf(s))) ? 0 : /* her nation counts you a friend, or she lies at anchor and her people have not closed their ports to you: talk of a prize taken somewhere else does not get them out of their hammocks */ dread(you.open ? 'black' : you.flag, s, A.level, shy(A), (TRAFFIC.see[0] + A.level * TRAFFIC.see[1]) * night.seen, night.seen);
const threatened = (you) => you.guns?.run >= 1 && !you.gone && !you.struck;
/** One step of a trader. you: your ship; ports: { id: { berth } }; A: { level }. Events as stepFoe, and { type: 'shy' } when she sees you and runs. */
/** A longer sea takes longer to cross. */
const patience = (env) => TRAFFIC.patience * Math.max(1, (env.limit ?? 1500) / 1530);
export function stepTrader(s, you, ports, around, world, A, env, dt) {
  const m = s.mind, K = KINDS[s.kind], d = Math.hypot(you.x - s.x, you.z - s.z), out = []; if (s.struck || s.gone || s.taken) return stepFoe(s, you, world, env, dt);
  if (s.anchored) return lying(s, you, world, A, env, dt);
  if (m.calm && m.bay === undefined && !m.post) m.bay = env.rng() < ANCHOR.stop && around.length ? bay(s, around, Object.values(ports), world.shore, world.all ?? [], env.limit ?? 1500, env.rng) : null; if (m.bay && ((m.sea ?? 0) > patience(env) * 0.7 || !m.calm)) m.bay = null;
  if (m.bay && Math.hypot(m.bay.x - s.x, m.bay.z - s.z) < 45) { m.bay = null; if (dropsHere(s, false, world.shore, world.all ?? [], env.rng)) return lying(s, you, world, A, env, 0); }
  if (m.post) { m.bay = null; m.rest = 0; } const goal = m.post ?? m.bay ?? roadOf(ports[m.to] ?? Object.values(ports)[0]), there = Math.hypot(goal.x - s.x, goal.z - s.z);
  if (m.calm) {
    if (m.post) m.sea = 0; else if (!(m.rest > 0) && (m.sea = (m.sea ?? 0) + dt) > patience(env)) { m.sea = 0; const at = m.to; m.to = bound(ports, at, s.type, world.from, env.rng); m.look = 0; } // a foul wind has beaten her: she bears away for another port
    if (m.rest > 0) { m.sea = 0; m.rest -= dt; if (m.rest <= 0) { m.from = m.to; m.to = bound(ports, m.from, s.type, world.from, env.rng); m.bay = undefined; lade(s, m.from, env.rng); s.hull = Math.min(100, s.hull + 30); s.crew = Math.max(s.crew, K.crew[0]); } } else if (!m.bay && !m.post && there < 130) { m.rest = within(TRAFFIC.wait, env.rng); if (dropsHere(s, true, world.shore, world.all ?? [], env.rng)) { m.rest = s.lies; return lying(s, you, world, A, env, 0); } }
    if ((m.look = (m.look ?? 0) - dt) <= 0) { m.look = 2; m.way = m.rest > 0 ? goal : wayTo(s, goal, around); const e = (env.limit ?? 1500) - 90; m.way = { x: Math.max(-e, Math.min(e, m.way.x)), z: Math.max(-e, Math.min(e, m.way.z)) }; }
    m.top = m.rest > 0 || (m.post && there < 40) ? 0 : m.post && there > 220 ? 4 : 3;
    if (!K.bold && !you.moored && !you.gone && !you.struck && !m.freed && d < fear(s, you, A) && you.speed > 1) { m.calm = false; m.plan = 'run'; m.next = 0; m.safe = 0; out.push({ type: 'shy' }); }
    if (hates(s, you) && !you.board && !you.moored && !you.gone && !you.struck && !s.anchored && d < TRAFFIC.hunt * night.seen) { m.calm = false; m.next = 0; m.safe = 0; out.push({ type: 'hunts' }); }
  } else {
    m.safe = d > TWEAKS.escape.lead * night.seen * (K.bold ? 1.5 : 1) || you.moored || you.gone ? (m.safe ?? 0) + dt : 0; if (m.safe > TWEAKS.escape.hold) { m.calm = true; m.plan = 'cruise'; m.way = null; m.look = 0; m.top = 3; m.bold = !!K.bold; m.warned = false; s.guns.out = false; m.wary = 0; out.push({ type: 'lost sight' }); }
    if (!K.bold && !m.freed) { const k = match(s, you), was = m.bold, near = d < 300 && (threatened(you) || m.warned); m.bold = near && s.hull > 45 && s.crew > few(s, 14) && s.rig.mast !== 'down' && k > TRAFFIC.yield.stand - (was ? 0.12 : 0); if (m.bold && !was) out.push({ type: 'stands' }); }
    const Y = TRAFFIC.yield, threat = !K.bold && you.guns?.run >= 1 && !you.gone && !you.struck; if (!m.calm && d < Y.near && (threat || s.hull < (K.bold ? 40 : 80) || s.rig.mast === 'down') && (m.nerve -= dt) < 0) { m.nerve = Y.each; if (env.rng() < (K.bold ? (Y.base + (100 - s.hull) / 90 + (s.rig.mast === 'down' ? 0.4 : 0)) * K.nerve : giveUp(s, you, env.mercy))) { s.struck = true; return { events: [...out, { type: 'strikes' }], shells: [] }; } }
  }
  const r = stepFoe(s, you, world, env, dt); s.away = false; r.events = [...out, ...r.events.filter((e) => e.type !== 'escapes')]; return r;
}
/** A trader at her anchor: a thin watch, and everybody else asleep, ashore or at the water casks. */
function lying(s, you, world, A, env, dt) {
  const m = s.mind, K = KINDS[s.kind], hot = !you.moored && !you.gone && !you.struck && !you.board, unknown = night.dark > 0.5 && !night.lit, seen = !hot || m.freed || unknown ? 0 : /* a dark shape with no lanterns: nobody half asleep at an anchor can tell whose she is */ K.navy && K.bold ? (hates(s, you) ? TRAFFIC.hunt * night.seen : 0) : fear(s, you, A), was = m.calm, e = swing(s, m.freed ? null : you, seen, world.from, !!K.crack, env.rng, dt), out = [];
  if (m.rest > 0) m.rest = Math.max(0.01, s.lies); if (e === 'alarm') { m.plan = K.bold ? 'fight' : 'run'; out.push({ type: 'cable' }); if (was && hates(s, you)) out.push({ type: 'hunts' }); }
  if (e === 'cut') { m.next = 0; out.push({ type: 'away' }); } if (!m.calm && s.cut > 0 && !K.bold && Math.hypot(you.x - s.x, you.z - s.z) < TRAFFIC.yield.near && you.guns?.run >= 1 && !s.struck && (m.nerve -= dt) < 0) { m.nerve = TRAFFIC.yield.each; if (env.rng() < giveUp(s, you, env.mercy) + ANCHOR.shock) { s.struck = true; out.push({ type: 'strikes' }); } }
  return { events: out, shells: [] };
}
/** Where she goes next. Square-riggers wait for a passage the wind allows, if there is one; sloops and schooners go anywhere. */
function bound(ports, from, type, wind, rng) {
  const l = Object.keys(ports).filter((p) => p !== from); if (!(TYPES[type].lay > 0)) return some(l, rng); const a = roadOf(ports[from]);
  const off = (p) => { const b = roadOf(ports[p]); return Math.abs(((wind - Math.atan2(b.x - a.x, a.z - b.z) / rad) % 360 + 540) % 360 - 180); }, fair = l.filter((p) => off(p) > 60 + TYPES[type].lay); return some(fair.length ? fair : l.sort((p, q) => off(q) - off(p)).slice(0, 1), rng);
}
/** Where a new ship may come from: a port with no eyes on it. Null if every one is too close to you. */
export function berthFor(ports, you, rng) { const l = Object.entries(ports).filter(([, p]) => { const r = roadOf(p); return Math.hypot(r.x - you.x, r.z - you.z) > TRAFFIC.clear; }); return l.length ? some(l, rng)[0] : null; }
/** Mostly small craft; a great ship is a rare sight, and never two at once, except round the big ports, where the money is. Which one depends on whose port she comes from.
 *  place: 'rich' off a big port, 'sleepy' off a small one, or nothing for ordinary waters. */
export const CROWD = { rich: [0.4, 2], sleepy: [0.05, 1] }; // how often a new sail is a great ship, and how many of them at once
export function bigOf(ships, rng, from, place) {
  const r = rng(), [often, room] = CROWD[place] ?? [0.17, 1], n = ships.filter((s) => GREAT.includes(s.kind)).length; if (r < often && n < room) {
    const f = folkOf(from), k = rng(); if (f === 'parrot') return 'galley';
    return f === 'telmo' ? (k < 0.2 ? 'galley' : k < 0.29 ? 'armed' : k < 0.47 ? 'galleon' : k < 0.53 ? 'treasure' : k < 0.67 ? 'halfgalley' : k < 0.72 ? 'corsair' : k < 0.82 ? 'frigate' : k < 0.89 ? 'heavy' : k < 0.965 ? 'fifty' : 'line') : k < 0.26 ? 'galley' : k < 0.4 ? 'armed' : k < 0.56 ? 'indiaman' : k < 0.63 ? 'corsair' : k < 0.78 ? 'frigate' : k < 0.865 ? 'heavy' : k < 0.96 ? 'fifty' : 'line';
  }
  const l = n >= room; if (place === 'sleepy') { const k = rng(); return k < 0.36 ? 'merchant' : k < 0.64 ? 'ketch' : k < 0.8 ? 'bark' : k < 0.9 ? 'brig' : k < 0.98 ? 'bermuda' : 'caravel'; } /* the better the sloop, the rarer */
  const q = place === 'rich' ? (r - (r < often ? 0 : often)) / (r < often ? often : 1 - often) : r; return small(q, l);
}
function small(r, l) {
  return r < 0.34 ? 'brig' : r < 0.44 ? 'bark' : r < 0.57 ? 'ketch' : r < 0.59 ? 'caravel' : r < 0.67 ? 'bermuda' : r < 0.71 ? 'jamaica' : r < 0.73 && !l ? 'privateer' : r >= 0.73 && r < 0.737 && !l ? 'warsloop' : 'merchant';
}
/** Whose ship is she? Each nation kept its trade to itself, so off a nation's port about two sails in three are its own, wherever they come from. home: that port, or nothing. */
export const KIN = 0.67;
export function flagOf(ships, home, from, rng) { if (!home) return from; const f = folkOf(home), l = ships.filter((s) => s.mind?.trader), n = l.filter((s) => folkOf(s.mind.built ?? s.mind.home) === f).length; return rng() < (n < KIN * (l.length + 1) ? 0.92 : 0.25) ? home : from; }
/** One more for the sea. ships: those already about. */
export function launch(ports, you, ships, rng, wind, any = false, place, home) {
  const from = berthFor(ports, any ? { x: 1e6, z: 0 } : you, rng); if (!from) return null; const built = flagOf(ships, home, from, rng), packets = ships.filter((s) => s.kind === 'packet').length, kind = packets < 1 && rng() < 0.22 ? 'packet' : bigOf(ships, rng, built, place), to = bound(ports, from, KINDS[kind].type, wind, rng), a = roadOf(ports[from]), b = roadOf(ports[to]);
  const f = any ? 0.05 + rng() * 0.8 : 0, x = a.x + (b.x - a.x) * f + (rng() - 0.5) * 60, z = a.z + (b.z - a.z) * f + (rng() - 0.5) * 60; return newTrader(x, z, (wind + (rng() < 0.5 ? 90 : 270)) % 360, from, to, kind, rng, ships.map((s) => s.name), built);
}
/** At the start: ships already on their way, in deep water and not on top of you or each other. */
export function fill(ports, you, n, rng, wind, shore, place, home) { const l = []; for (let i = 0; i < 400 && l.length < n; i++) { const s = launch(ports, you, l, rng, wind, true, place, home); if (s && [0, 60, 120, 180, 240, 300].every((a) => -shore(s.x + Math.sin(a * rad) * 60, s.z + Math.cos(a * rad) * 60) * GROUND.slope > draughtOf(s) + 2) && Math.hypot(s.x - you.x, s.z - you.z) > 420 && l.every((q) => Math.hypot(q.x - s.x, q.z - s.z) > 200)) l.push(s); } return l; }
export const ladenWord = (s) => { if (KINDS[s.kind]?.navy) return `${gunsWord(s)}, and ready to use them`; const k = tons(s) / s.hold; return k > 0.8 ? 'deep laden' : k > 0.5 ? 'well laden' : 'light in the water'; };
