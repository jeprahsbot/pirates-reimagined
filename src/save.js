// Saved games: what is kept of a captain, how it is checked when it comes back, and where it lives. No drawing in here.
// Everything read from a file or from the browser is treated as doubtful: only known things are kept, and every number is held to its limits.
import { TWEAKS } from './tweaks.js';
import { clamp, newShip } from './sailing.js';
import { newRig } from './rig.js';
import { newFoe } from './foe.js';
import { GOODS, trim } from './trade.js';
import { WORKS, berths } from './yard.js';
import { readStock } from './locker.js';
import { KINDS, LOOKS } from './traffic.js';
import { TYPES } from './types.js';
import { OWN } from './colours.js';
import { WARS } from './wars.js';
import { readSaga } from './saga.js';
import { CHORES, readChore } from './chores.js';
import { isPort, placeOf } from './seas.js';
import { CHART } from './chart.js';
export const SAVE = { version: 1, key: 'weather-gage.captains', game: 'weather-gage', most: 12, size: 200000 };
const num = (v, lo, hi, or) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : or), text = (v, n, or) => (typeof v === 'string' && v.trim() ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n) || or : or), one = (v, l, or) => (l.includes(v) ? v : or), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const SHIP = { hull: [1, 100, 100], crew: [12, 700, 80], morale: [0, 100, 60], rigging: [0, 100, 100], strain: [0, 1000, 0], weed: [0, 100, 0], trim: [0.5, 1.2, 1], sweet: [-1, 1, 0], battery: [0, 13, 5], hold: [0, 300, 40], x: [-1500, 1500, 0], z: [-1500, 1500, 120], heading: [0, 360, 330], fell: [-1, 1, 1] };
const WHOLE = ['battery', 'hold'];
export function packShip(s) {
  const o = { name: s.name ?? null, kind: s.kind, type: s.type, livery: s.livery, tired: !!s.tired, nation: s.nation ?? null, base: s.base ?? null, chest: s.chest ?? null, won: s.won ?? null, rig: { ...s.rig }, cargo: { ...s.cargo }, fit: { ...s.fit }, stock: s.stock ? { ...s.stock } : null }; for (const k of Object.keys(SHIP)) o[k] = Math.round(s[k] * 100) / 100; if (s.mind?.mate) o.mate = { ...s.mind.mate }; return o;
}
/** Puts saved values on a ship made fresh by the game. */
export function unpackShip(d, s) {
  d = obj(d); for (const [k, [lo, hi, or]] of Object.entries(SHIP)) { s[k] = num(d[k], lo, hi, or); if (WHOLE.includes(k)) s[k] = Math.round(s[k]); }
  s.kind = one(d.kind, ['sloop', ...Object.keys(KINDS)], 'sloop'); s.type = one(d.type, Object.keys(TYPES), 'sloop'); s.battery = Math.min(s.battery, TYPES[s.type].places.length); s.livery = one(d.livery, Object.keys(LOOKS), 'ours'); s.tired = d.tired === true; { const n = one(d.nation, OWN, null); if (n) s.nation = n; } const name = text(d.name, 40, null); if (name) s.name = name; if (typeof d.base === 'number') s.base = num(d.base, 0, 5000, 480); if (typeof d.chest === 'number') s.chest = Math.round(num(d.chest, 0, 5000, 0)); if (d.won) s.won = { hull: num(obj(d.won).hull, 0, 100, 100), rig: num(obj(d.won).rig, 0, 100, 100) };
  const r = obj(d.rig), n = newRig(); for (const k of ['main', 'head', 'top']) n[k] = num(r[k], 0, 1, 1); n.topmast = r.topmast !== false; n.sprit = r.sprit !== false; n.mast = one(r.mast, ['up', 'jury', 'down'], 'up'); s.rig = n;
  s.cargo = {}; let left = s.hold; for (const g of Object.keys(GOODS)) { const t = Math.min(left, Math.round(num(obj(d.cargo)[g], 0, 300, 0))); if (t > 0) { s.cargo[g] = t; left -= t; } } s.fit = {}; for (const w of Object.keys(WORKS)) if (obj(d.fit)[w] === true) s.fit[w] = true; s.crew = Math.min(s.crew, Math.max(140, berths(s))); /* captains saved before build 22 may have more than she now has room for, and keep them */ s.stock = readStock(obj(d.stock), s); return trim(s);
}
export const mateOf = (d) => ({ name: text(obj(d?.mate).name, 40, 'Tom Carrow'), fights: Math.round(num(obj(d?.mate).fights, 0, 999, 0)) });
export const freshShip = () => newShip(0, 120, 330), freshPrize = () => newFoe(0, 0, 0);
/** Reads one captain. Returns { ok, captain } or { ok: false, why }. */
export function read(d) {
  if (!d || typeof d !== 'object' || d.game !== SAVE.game) return { ok: false, why: 'This is not a Weather Gage captain.' }; if (typeof d.version !== 'number' || d.version > SAVE.version) return { ok: false, why: 'This captain comes from a newer version of the game.' }; if (!d.ship || typeof d.ship !== 'object') return { ok: false, why: 'This file is damaged: there is no ship in it.' };
  const p = obj(d.purse), w = obj(d.world), money = (v) => Math.round(num(v, 0, 1e7, 0));
  return { ok: true, captain: { game: SAVE.game, version: SAVE.version, chores: Object.fromEntries(Object.keys(CHORES).map((k) => [k, readChore(k, obj(d.chores)[k])])), id: text(d.id, 40, null) ?? newId(), name: text(d.name, 24, 'Captain'), at: num(d.at, 0, 4e12, 0), port: isPort(d.port) ? d.port : null, prizes: Math.round(num(d.prizes, 0, 1e6, 0)), ship: obj(d.ship), fleet: (Array.isArray(d.fleet) ? d.fleet : []).slice(0, TWEAKS.fleet.high - 1).map(obj),
    purse: { silver: money(p.silver), plunder: money(p.plunder), mercy: num(p.mercy, 0, 3, 0), share: one(p.share, ['mean', 'fair', 'generous'], null), stake: readStake(p.stake) }, world: { alarm: num(w.alarm, 0, 100, 0), tide: num(w.tide, 0, 1e7, 20), hour: num(w.hour, 0, 480, TWEAKS.hours.start), wind: num(w.wind, 4, 45, 14), from: num(w.from, 0, 359, 40), crew: Math.round(num(w.crew, 0, 2, 1)), drill: num(w.drill, 0, 100, [15, 40, 85][Math.round(num(w.crew, 0, 2, 1))]), skill: one(w.skill, ['easy', 'even'], 'easy'), flag: one(w.flag, OWN, 'britain'), saga: readSaga(w.saga, num(d.prizes, 0, 1e6, 0)), glass: w.glass === 1 ? 1 : 0, wars: (Array.isArray(w.wars) ? w.wars : []).filter((k) => WARS.some((q) => q.id === k)), sea: placeOf(w.sea) ? w.sea : 'parrot', road: w.road === true, chart: w.chart && typeof w.chart === 'object' ? { x: num(w.chart.x, 0, CHART.wide, 0), y: num(w.chart.y, 0, CHART.high, 0), day: num(w.chart.day, 0, 1e6, 60), out: w.chart.out === true } : null, prices: obj(w.prices), pressed: Math.round(num(w.pressed, 0, 100, 0)) } } };
}
const readStake = (d) => Object.fromEntries(Object.keys(GOODS).map((g) => [g, obj(obj(d)[g])]).map(([g, q]) => [g, { n: Math.round(num(q.n, 0, 900, 0)), paid: num(q.paid, 0, 1e6, 0) }]).filter(([, q]) => q.n > 0));
export function readPrices(d, M) { for (const [p, m] of Object.entries(M)) for (const [g, q] of Object.entries(m.goods)) { const o = obj(obj(obj(d)[p])[g]); q.mood = num(o.mood, 0.8, 1.2, q.mood); q.glut = num(o.glut, 0, 0.6, 0); q.short = num(o.short, 0, 0.6, 0); } }
export const packPrices = (M) => Object.fromEntries(Object.entries(M).map(([p, m]) => [p, Object.fromEntries(Object.entries(m.goods).map(([g, q]) => [g, { mood: +q.mood.toFixed(3), glut: +q.glut.toFixed(3), short: +(q.short ?? 0).toFixed(3) }]))]));
export const newId = () => `c${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
/** The captains kept on this device. store is localStorage, or anything like it. What cannot be read is put aside under another name, never wiped. */
export function shelf(store) {
  let list = [], trouble = null; const put = () => { try { store.setItem(SAVE.key, JSON.stringify(list)); return true; } catch { return false; } };
  try { const raw = store.getItem(SAVE.key); if (raw) { let all; try { all = JSON.parse(raw); } catch { all = null; } if (!Array.isArray(all)) { store.setItem(`${SAVE.key}.damaged.${Date.now()}`, raw); trouble = 'The saved captains on this device could not be read. They have been put aside, not deleted.'; } else { const bad = []; for (const d of all) { const r = read(d); if (r.ok) list.push(r.captain); else bad.push(d); } if (bad.length) { store.setItem(`${SAVE.key}.damaged.${Date.now()}`, JSON.stringify(bad)); trouble = `${bad.length} saved ${bad.length === 1 ? 'captain' : 'captains'} could not be read, and ${bad.length === 1 ? 'has' : 'have'} been put aside.`; put(); } } } } catch { trouble = 'This browser will not keep saved games here. Use Save to a file instead.'; }
  return { get list() { return [...list].sort((a, b) => b.at - a.at); }, get trouble() { return trouble; }, get: (id) => list.find((c) => c.id === id),
    keep(c) { const i = list.findIndex((q) => q.id === c.id), was = list.slice(); if (i < 0 && list.length >= SAVE.most) return 'There is no room for another captain on this device.'; if (i < 0) list.push(c); else list[i] = c; if (put()) return null; list = was; return 'The browser would not save. Use Save to a file instead.'; },
    drop(id) { list = list.filter((c) => c.id !== id); put(); } };
}
/** The text of a file, back into a captain. */
export function fromFile(raw) { if (typeof raw !== 'string' || raw.length > SAVE.size) return { ok: false, why: 'That file is too big to be a captain.' }; try { return read(JSON.parse(raw)); } catch { return { ok: false, why: 'That file is damaged, or is not a captain.' }; } }
export const fileName = (c) => `${c.name.replace(/[^\w -]/g, '').trim() || 'Captain'} - Weather Gage.json`;
