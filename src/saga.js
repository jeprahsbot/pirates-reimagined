// A captain's story so far: repute, pirates dealt with, tips you hold, a venture with another captain, prisoners aboard, courtships and fallen forts. No drawing in here.
import { newGrog, readGrog } from './grog.js';
import { newDiary, readDiary } from './diary.js';
import { newCareer, readCareer } from './careers.js';
import { newFaces, readFaces } from './faces.js';
import { newPosts, readPosts } from './posts.js';
import { clamp } from './sailing.js';
import { FAMED, famed, free, surname, where } from './famed.js';
import { FORT, garrison, hasFort, strength } from './fort.js';
import { NATIONS, haven, newRepute } from './repute.js';
import { readFirst } from './firsts.js';
import { seated as governor } from './governor.js'; // courtships go by who sat there first
import { PLACES } from './places.js';
import { readMoney } from './money.js';
import { readJoin } from './joiners.js';
import { newArms, readArms } from './arms.js';
import { readTowns } from './towns.js';
import { at } from './chart.js';
import { placeOf, isPort } from './seas.js';
import { readSeen } from './trade.js';
import { KINDS } from './traffic.js';
import { readLost } from './convoys.js';
import { readWar } from './invasion.js';
import { readSights } from './sightings.js';
import { readDesks, readJob } from './bosses.js';
export const VENTURE = { share: 0.5, days: 30, fame: { ship: 12, fort: 22 } };
export const newSaga = () => ({ repute: newRepute(), gone: [], leads: [], venture: null, captives: [], courts: {}, forts: {}, sour: {}, wed: null, gaol: null, told: {}, heard: {}, n: 0, paid: null, hired: {}, towns: {}, beaches: {}, seen: {}, harsh: 0, bound: [], picked: {}, moves: [], arms: newArms(), lost: {}, sights: [], war: null, warNext: null, desks: {}, job: null, posts: newPosts(), career: newCareer(), grog: newGrog(), diary: newDiary(), faces: newFaces() });
const some = (l, rng) => l[Math.floor(rng() * l.length)], apart = (a, b) => { const [x, y] = at(a.lat, a.lon), [u, v] = at(b.lat, b.lon); return Math.hypot(x - u, y - v); }, miles = apart;
export const CLOSE = 180; // miles: a port near enough for the taverns of one to know what lies off the other
export const closeBy = (a, b) => { const p = placeOf(a), q = placeOf(b); return a === b || (!!p && !!q && apart(p, q) <= CLOSE); };

const SHIPS = { spain: { rich: ['galleon', 'treasure', 'packet', 'galley'], war: ['frigate', 'heavy', 'fifty'] }, britain: { rich: ['indiaman', 'packet', 'armed'], war: ['frigate', 'heavy', 'fifty'] }, france: { rich: ['galley', 'armed', 'packet'], war: ['frigate', 'heavy'] }, dutch: { rich: ['indiaman', 'galley'], war: ['frigate'] } };
const FOLKS = { spain: 'Spanish', britain: 'British', france: 'French', dutch: 'Dutch' }, WORD = { galleon: 'a treasure galleon', packet: 'a packet with silver aboard', galley: 'a great merchantman, deep laden', indiaman: 'an East Indiaman', frigate: 'a light frigate of twenty guns', heavy: 'a heavy frigate of forty guns', armed: 'a well-armed merchantman', treasure: 'a great treasure galleon', corsair: 'a privateer brigantine', fifty: 'a fifty-gun ship', privateer: 'a privateer sloop' };
const days = (n) => { n = Math.max(1, Math.round(n)); return n === 1 ? '1 day' : `${n} days`; };
/** Somewhere worth sending you: not too far, and of the right sort. */
function spot(here, rng, ok, far = 520) { const me = placeOf(here) ?? placeOf('parrot'); const l = PLACES.filter((p) => p.id !== me.id && NATIONS.includes(p.flag) && ok(p) && miles(me, p) < far && miles(me, p) > 40); return l.length ? some(l, rng) : null; }
/** Makes a tip that will be true when you get there, and writes it down. sort: 'rich', 'war' or 'fort'. */
export function tipOff(S, sort, here, day, rng, not = null, near = 0) {
  if (sort === 'fort') { const p = spot(here, rng, (q) => hasFort(q.id) && q.flag !== not && !fallen(S, q.id, day) && garrison(strength(q.id, day).men) !== 'strong', 900); if (!p) return null; const old = S.leads.find((l) => l.kind === 'fort' && l.place === p.id); if (old) return old; const s = strength(p.id, day), l = { id: ++S.n, kind: 'fort', place: p.id, nation: p.flag, from: day, to: (Math.floor(day / 30) + 1) * 30 + 30, words: `The fort at ${p.name}: about ${s.men} men and ${s.guns} guns, and some ${Math.round(s.chest / 100) * 100} in silver in the chest.` }; S.leads.push(l); return trimLeads(S, l); }
  const p = spot(here, rng, (q) => (q.big || near) && q.flag !== not && !S.leads.some((l) => l.place === q.id && l.kind !== 'fort'), near || 520); if (!p) return null; const kind = some(SHIPS[p.flag][sort], rng), me = placeOf(here) ?? placeOf('parrot'), from = day, to = day + 14 + miles(me, p) / 90 + rng() * 6; const l = { id: ++S.n, kind: sort, ship: kind, place: p.id, nation: p.flag, from, to, words: `${WORD[kind].replace(/^an? /, `A ${FOLKS[p.flag]} `)}, lying off ${p.name}.` }; S.leads.push(l); return trimLeads(S, l);
}
function trimLeads(S, keep) { while (S.leads.length > 8) S.leads.splice(S.leads.findIndex((l) => l !== keep && l.id !== S.venture?.lead), 1); return keep; }
/** A tip in words, with the days it has left. */
export const leadText = (l, day) => `${l.words}${l.kind === 'fort' ? ' The garrison changes with the month.' : ` She is there for ${days(l.to - day)} yet.`}`;
export const leadFor = (S, place, day) => S.leads.filter((l) => l.place === place && l.kind !== 'fort' && day <= l.to), drop = (S, id) => { S.leads = S.leads.filter((l) => l.id !== id); };
/** Tips that have run out, ventures that have waited too long. Returns words for anything you should hear. */
export function tidy(S, day) { const out = []; S.leads = S.leads.filter((l) => day <= l.to || l.id === S.venture?.lead); if (S.venture && day > S.venture.until) { out.push(`${surname(famed(S.venture.with))} has given you up and gone his own way.`); drop(S, S.venture.lead); S.venture = null; } for (const [k, d] of Object.entries(S.forts)) if (day - d > FORT.mend) delete S.forts[k]; return out; }
export const fallen = (S, id, day) => S.forts[id] !== undefined && day - S.forts[id] <= FORT.mend;
/** Would he sail with you, and on what? null when he would not. */
export function venture(S, f, sort, here, day, rng) {
  if (S.venture || S.repute.fame < VENTURE.fame[sort === 'fort' ? 'fort' : 'ship']) return null; const l = tipOff(S, sort, here, day, rng, f.id === 'hornigold' ? 'britain' : null); if (!l) return null; l.to = Math.max(l.to, day + VENTURE.days); return { with: f.id, kind: sort === 'fort' ? 'fort' : 'ship', place: l.place, lead: l.id, until: day + VENTURE.days };
}
export const lose = (S, id) => { if (!S.gone.includes(id)) S.gone.push(id); if (S.venture?.with === id) S.venture = null; else if (S.venture?.second === id) delete S.venture.second; };
/** Those who are not where the calendar says: dead, taken, or sailing with you. */
export const away = (S) => (S.venture ? [...S.gone, S.venture.with, ...(S.venture.second ? [S.venture.second] : [])] : S.gone);
/** Is there anybody aboard whom this nation will pay for? */
export const wantedAboard = (S, nation) => S.captives.filter((c) => famed(c.id).wants[nation]);
/** Where a pirate you mean to hunt can be found, for the notices. Those you sail with keep their promise and wait for you. */
export const notices = (S, nation) => free([...S.gone, ...S.captives.map((c) => c.id)]).filter((f) => !nation || f.wants[nation]);
const num = (v, lo, hi, or) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : or), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), list = (v, n) => (Array.isArray(v) ? v : []).slice(0, n), clean = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').slice(0, n) : '');
/** A saved story, checked. An old captain without one starts with the fame his prizes earned him. */
export function readSaga(d, prizes = 0) {
  const S = newSaga(), R = S.repute; if (!d || typeof d !== 'object') { R.fame = Math.min(45, prizes * 3); return S; } const r = obj(d.repute); R.fame = num(r.fame, 0, 100, 0); R.king = r.king === true; R.hunted = num(r.hunted, -99, 1e6, -99);
  for (const n of NATIONS) { R.price[n] = num(obj(r.price)[n], 0, 5000, 0); R.name[n] = num(obj(r.name)[n], 0, 100, 0); const c = num(obj(r.called)[n], -99, 1e6, null); if (c !== null) R.called[n] = c; }
  for (const [k, v] of Object.entries(obj(r.barred)).slice(0, 80)) { const t = num(v, 0, 400, 0); if (placeOf(k) && t > 0) R.barred[k] = t; } if (d.first && typeof d.first === 'object') S.first = readFirst(d.first);
  Object.assign(S, readMoney(d, num), readJoin(d, num, isPort)); S.bound = S.bound.filter((k) => S.hired[k] !== undefined); S.towns = readTowns(d.towns, num); S.arms = readArms(d.arms); S.seen = readSeen(d.seen); S.lost = readLost(d.lost, num); S.sights = readSights(d.sights, num); S.war = readWar(d.war, num); S.warNext = num(d.warNext, 0, 1e6, null); S.desks = readDesks(d.desks, num); S.job = readJob(d.job, num, clean); S.posts = readPosts(d.posts, num); S.grog = readGrog(d.grog, num); S.diary = readDiary(d.diary, num, clean); S.faces = readFaces(d.faces, num, clean, ['pay', 'sound', 'vote', 'glory', 'rum']); S.career = readCareer(d.career, num, clean, isPort); for (const [k, t] of Object.entries(obj(d.beaches)).slice(-60)) if (/^[a-z]+:-?\d+:-?\d+$/.test(k)) S.beaches[k] = num(t, 0, 1e6, 0);
  for (const m of list(d.moves, 24).map(obj)) if (NATIONS.includes(m.n) && clean(m.why, 120)) S.moves.push({ n: m.n, day: num(m.day, 0, 1e6, 0), name: num(m.name, -100, 100, 0), price: num(m.price, -5000, 5000, 0), why: clean(m.why, 120) });
  S.gone = FAMED.map((f) => f.id).filter((k) => list(d.gone, 40).includes(k)); for (const c of list(d.captives, 6).map(obj)) if (famed(c.id) && !S.captives.some((q) => q.id === c.id)) { S.captives.push({ id: c.id, alive: c.alive !== false }); if (!S.gone.includes(c.id)) S.gone.push(c.id); }
  for (const l of list(d.leads, 8).map(obj)) if (['rich', 'war', 'fort'].includes(l.kind) && placeOf(l.place) && NATIONS.includes(l.nation) && (l.kind === 'fort' ? hasFort(l.place) : KINDS[l.ship])) S.leads.push({ id: Math.round(num(l.id, 1, 1e6, 1)), kind: l.kind, ...(l.kind === 'fort' ? {} : { ship: l.ship }), place: l.place, nation: l.nation, from: num(l.from, 0, 1e6, 0), to: num(l.to, 0, 1e6, 0), words: clean(l.words, 220) });
  S.n = Math.max(Math.round(num(d.n, 0, 1e6, 0)), ...S.leads.map((l) => l.id), 0); const v = obj(d.venture); if (famed(v.with) && !S.gone.includes(v.with) && S.leads.some((l) => l.id === v.lead)) S.venture = { ...(famed(v.second) && v.second !== v.with && !S.gone.includes(v.second) ? { second: v.second } : {}), with: v.with, kind: v.kind === 'fort' ? 'fort' : 'ship', place: S.leads.find((l) => l.id === v.lead).place, lead: v.lead, until: num(v.until, 0, 1e6, 0) };
  for (const [k, c] of Object.entries(obj(d.courts)).slice(0, 40)) if (governor(k)?.girl) S.courts[k] = { met: obj(c).met === true, favour: num(obj(c).favour, 0, 100, 0), last: num(obj(c).last, -99, 1e6, -99), told: num(obj(c).told, -99, 1e6, -99), asked: obj(c).asked === true, away: false };
  for (const [k, t] of Object.entries(obj(d.sour)).slice(0, 20)) if (haven(k)) S.sour[k] = num(t, 0, 1e6, 0);
  for (const [k, t] of Object.entries(obj(d.forts)).slice(0, 40)) if (hasFort(k) || placeOf(k)) S.forts[k] = num(t, 0, 1e6, 0); S.wed = governor(d.wed)?.girl ? d.wed : null; const g = obj(d.gaol); if (isPort(g.place) && NATIONS.includes(g.nation)) S.gaol = { place: g.place, nation: g.nation, tries: Math.round(num(g.tries, 0, 20, 0)) }; for (const [k, t] of Object.entries(obj(d.told)).slice(0, 60)) if (famed(k) || isPort(k) || /^order-/.test(k) || ['nassau', 'amalie', 'keeper', 'clerk', 'prey', 'fleet'].includes(k)) S.told[k] = num(t, -99, 1e6, -99); for (const [k, t] of Object.entries(obj(d.heard)).slice(0, 20)) if (famed(k)) S.heard[k] = num(t, 0, 1e6, 0); return S;
}
export const packSaga = (S) => JSON.parse(JSON.stringify(S));
/** Miles between two ports. */
export const milesTo = (a, b) => { const p = placeOf(a), q = placeOf(b); return p && q ? Math.round(apart(p, q) / 10) * 10 : 0; };
/** Everything he could be asked about, for the ledger. */
export const tale = (f, day, nameOf) => { const w = where(f, day); return w.state === 'port' ? `In harbour at ${nameOf(w.place)}` : w.state === 'off' ? `Cruising off ${nameOf(w.place)}` : `At sea, bound for ${nameOf(w.next)}`; };
