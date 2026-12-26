// The great fleets and the small-town bosses, brought to the sea and the shore. The rules are in convoys, invasion, sightings, skirmish and bosses; the numbers in tweaks.js.
// G is main.js's window, as in affairs.js. A is affairs.js's own: { S, R, by, tell, roadstead, robberShip, redress, money, wedTo }.
import { TWEAKS } from './tweaks.js';
import { CONVOYS, convoy, gathers, over, sailsIn, spotOf, strikeOff, whereIs } from './convoys.js';
import { beaten, fit, odds, plan, retake, settle, stage, survivors, terms, whereWar } from './invasion.js';
import { able, stepSkirmish } from './skirmish.js';
import { fresh, jotDown, lastSeen, strength as showing, tellOf } from './sightings.js';
import { SMALLTALK, bossOf, jobAt, newDesk, pirateAbout, sweetener } from './bosses.js';
import { FLAGS } from './colours.js';
import { FOLK as NATION, NATIONS, gain } from './repute.js';
import { BORN } from './places.js';
import { LOOKS, newTrader } from './traffic.js';
import { dropHook } from './anchor.js';
import { GROUND, draughtOf } from './ground.js';
import { provoke } from './foe.js';
import { dated } from './chart.js';
import { CLOSE, leadText, tipOff } from './saga.js';
import { write } from './diary.js';
import { portName } from './seas.js';
import { dress, take, untilFleet } from './towns.js';
import { GOODS, trim } from './trade.js';
const FOLK = { ...NATION, black: ['the pirates', 'the pirates', 'the Brethren'] }, named1 = (n) => (n === 'black' ? 'pirate' : FLAGS[n].name); // a battle may be for one of the pirates' own havens
const LIVERY = { black: 'parrot', britain: 'merrow', spain: 'telmo', france: 'france', dutch: 'hoorn' }, cap = (t) => t[0].toUpperCase() + t.slice(1), rad = Math.PI / 180, clamp1 = (v) => Math.max(0, Math.min(100, v));
const few = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][n] ?? `${n}`, sails = (n) => `${few(n)} ${n === 1 ? 'sail' : 'sails'}`;
export function makeGreat(G, A) {
  const S = () => A.S(), R = () => A.R(), day = () => G.day, rng = () => G.env.rng(), dist = (a, b = G.ship) => Math.hypot(a.x - b.x, a.z - b.z), about = () => G.others().filter((s) => !s.nobody && !s.gone);
  let hot = 0, wait = 0, foeWait = 0, asked = false, askIn = 3, turn = 0, clock = 0, named = []; const met = {};
  const warName = (W) => (W.over !== null ? `the beaten ${named1(W.won === 'a' ? W.foe : W.who)} squadron` : `the ${FLAGS[W.who].name} invasion fleet`), towards = (id) => portName(id);
  // ---- ships
  function shipOf(kind, nation, port, x = 0, z = 0, heading = 0) { const l = LIVERY[nation], s = newTrader(x, z, heading, port, port, kind, G.env.rng, [...about().map((q) => q.name), ...named], l); named = [...named.slice(-9), s.name]; s.nation = nation; s.livery = nation === 'black' ? 'pirate' : l; s.ensign = LOOKS[s.livery][1]; s.mind.home = s.mind.from = s.mind.to = port; s.mind.bay = null; return s; }
  const big = () => G.fleet.filter((f) => !f.s.gone).length >= TWEAKS.fleet.big; // they have heard how many ships you lead
  /** Those of a convoy that are still in it, as ships. n: which sailing. */
  const fleetOf = (c, n, port) => ((l) => (l.length && big() ? [...l, { kind: 'corsair', i: 90, escort: true }] : l))(sailsIn(c, n, S().lost)).map((q) => Object.assign(shipOf(q.kind, c.nation, port), { convoy: { id: c.id, n, i: q.i }, escort: q.escort, ...(c.flag && q.i === 0 ? { name: c.flag[0], captain: c.flag[1], flagship: true } : {}) }));
  function host(W, side, port, only = null) {
    const nation = side === 'a' ? W.who : W.foe; return (only ?? W[side].map((q, i) => ({ ...q, i })).filter((q) => !q.gone && fit(q))).map((q) => { const s = shipOf(q.kind, nation, port); s.hull = Math.max(8, q.hull); s.host = { war: W.id, side, i: q.i }; s.comrade = W.side === side; return s; });
  }
  function rival(near) { const s = A.robberShip(near); s.robber = false; s.rival = true; return s; }
  const deep = (s, x, z) => [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30]].every(([u, v]) => -G.shore(x + u, z + v) * GROUND.slope > draughtOf(s) + 2.5) && Math.max(Math.abs(x), Math.abs(z)) < 1450 && about().every((q) => dist(q, { x, z }) > 45);
  /** Round about a point, in deep water, not on top of each other. */
  function spread(l, at, heading, first = 0) { l.forEach((s, i) => { const k = i + first; let p = null; for (let r = 95; r < 700 && !p; r += 45) for (let j = 0; j < 12 && !p; j++) { const a = (k * 97 + j * 30) * rad, x = at.x + Math.sin(a) * r, z = at.z + Math.cos(a) * r; if (deep(s, x, z)) p = { x, z }; } p ??= G.meet(600); Object.assign(s, p, { heading, speed: 3 }); local(s); G.put(s); }); }
  /** The harbours she trades between must be ones that are on this board. */
  function local(s) { const l = Object.keys(G.harbours), m = s.mind; if (!m?.trader || !l.length) return; for (const k of ['home', 'from', 'to']) if (!l.includes(m[k])) m[k] = l[k === 'to' ? l.length - 1 : 0]; }
  function moor(h, l) { for (const s of l) { const p = A.roadstead(h, s); if (p) { Object.assign(s, p, { heading: G.wind.from, speed: 0, set: 0 }); dropHook(s); local(s); G.put(s); } else spread([s], G.meet(560), G.reach()); } }
  // ---- arriving
  function arrive() {
    hot = wait = foeWait = 0; asked = false; askIn = 3; shouted = false; const d = day(), W = S().war;
    for (const h of G.havens) {
      const id = h.D.id; for (const c of CONVOYS) { const w = whereIs(c, d); if (w?.port !== id || about().some((s) => s.convoy?.id === c.id)) continue; const l = fleetOf(c, w.n, id); if (!l.length) continue; moor(h, l); note(c.id, c.nation, { ...w, day: d, far: 0 }); A.tell(`${cap(c.name)} is here, Captain! ${cap(sails(l.length))} at anchor${l.some((s) => s.escort) ? ', and men-of-war among them' : ''}.`, 'warn', 7); }
      if (pirateAbout(S().job, id, d) && !about().some((s) => s.job === S().job.id)) { const p = G.meet(850), s = A.robberShip(p), j = S().job; Object.assign(s, { name: j.ship, captain: j.captain, robber: false, job: j.id }); G.put(s); A.tell(`That will be the ${j.ship}, Captain: the one ${bossOf(id)?.name ?? 'they'} want rid of.`, 'good', 6); }
      if (!W || about().some((s) => s.host)) continue; const st = stage(W, d);
      if (st === 'gather' && W.from === id) { moor(h, host(W, 'a', id)); note('war', W.who, { ...whereWar(W, d), day: d, far: 0 }); A.tell(`A squadron is gathering here, Captain. They say it is for ${towards(W.to)}, and that it sails about the ${dated(W.sail)}.`, 'warn', 8); }
      if (st === 'fight' && W.to === id) battle(W, h);
      if (st === 'home' && (W.to === id && d - W.over < 5 || W.back === id && d - W.over > TWEAKS.invasion.home * 0.6)) limpers(W, G.meet(620), id);
    }
  }
  function battle(W, h) { const id = h.D.id, a = G.meet(620); spread(host(W, 'a', id), a, G.reach()); spread(host(W, 'd', id), { x: (a.x * 2 + h.port.berth.x) / 3, z: (a.z * 2 + h.port.berth.z) / 3 }, G.reach(), 2); for (const s of about()) if (s.host) s.busy = true; note('war', W.who, { ...whereWar(W, day()), day: day(), far: 0 }); A.tell(`Guns! ${cap(FOLK[W.who][1])} are fighting ${FOLK[W.foe][1]} for ${towards(W.to)}!`, 'warn', 6); }
  function limpers(W, at, port) { const side = W.won === 'a' ? 'd' : 'a', l = host(W, side, port, survivors(W)); for (const s of l) { s.limp = true; s.crew = Math.max(20, Math.round(s.crew * 0.45)); s.company = s.crew; s.morale = 25; if (s.rig && rng() < 0.6) s.rig.topmast = false; } if (!l.length) return l; spread(l, at, G.reach()); G.put(rival({ ...at, ...G.meet(700) })); A.tell(`${cap(sails(l.length))}, and badly knocked about: what is left of ${warName(W)}. There is another one after them already.`, 'good', 8); return l; }
  // ---- met at sea. Returns what the chart needs to know, or null
  function great(v) {
    const d = day(), near = (p) => p && !p.port && Math.hypot(p.x - v.x, p.y - v.y) < TWEAKS.convoys.see, bear = (p) => (Math.atan2(p.x - v.x, v.y - p.y) / rad + 360) % 360, new0 = (k) => d - (met[k] ?? -99) > TWEAKS.convoys.again;
    for (const c of CONVOYS) { const p = whereIs(c, d); if (!near(p) || !new0(c.id)) continue; const l = fleetOf(c, p.n, p.from); if (!l.length) continue; met[c.id] = d; note(c.id, c.nation, { ...p, day: d, far: 0 }); return { kind: 'fleet', to: bear(p), ship: l[0], more: l.slice(1), type: l[0].type, gap: 800, words: `${cap(sails(l.length))} in company, under ${FLAGS[c.nation].words}. It is ${c.name}, Captain! ${c.words}` }; }
    const W = S().war, p = W && whereWar(W, d); if (!near(p) || !new0(`war${W.id}`)) return null; met[`war${W.id}`] = d; note('war', p.limping ? (W.won === 'a' ? W.foe : W.who) : W.who, { ...p, day: d, far: 0 });
    if (p.limping) { const l = host(W, W.won === 'a' ? 'd' : 'a', p.from, survivors(W)); if (!l.length) return null; for (const s of l) { s.limp = true; s.crew = Math.max(20, Math.round(s.crew * 0.45)); s.company = s.crew; s.morale = 25; if (s.rig) s.rig.topmast = rng() > 0.6 && s.rig.topmast; } return { kind: 'fleet', to: bear(p), ship: l[0], more: [...l.slice(1), rival({ x: 0, z: 0 })], type: l[0].type, gap: 650, words: `${cap(sails(l.length))} with their rigging in rags, under ${FLAGS[l[0].nation].words}, and a pirate hanging on behind. It is what is left of ${warName(W)}.` }; }
    const l = host(W, 'a', p.from); return l.length ? { kind: 'fleet', to: bear(p), ship: l[0], more: l.slice(1), type: l[0].type, gap: 850, words: `${cap(sails(l.length))}, all men-of-war, under ${FLAGS[W.who].words}. They are going for ${towards(W.to)}, and should be there about the ${dated(W.there)}.` } : null;
  }
  /** The rest of a fleet, put round the one that was met. */
  function company(sail) { if (sail?.ship) local(sail.ship); if (sail?.more?.length) spread(sail.more, sail.ship, sail.ship.heading); hot = wait = foeWait = 0; asked = true; }
  // ---- while you are among them: called twice a second or so
  function tick(dt) {
    clock += dt; const l = about(); convoys(l, dt); war(l, dt); tidings(l, dt);
  }
  function convoys(l, dt) {
    const C = l.filter((s) => s.convoy && able(s)); if (!C.length) return; const lead = C.find((s) => s.mind.calm && !s.anchored); C.filter((s) => s !== lead && s.mind.calm && !s.anchored).forEach((s, i) => { const q = lead.heading * rad, a = i % 2 ? 1 : -1, b = 95 + 60 * Math.floor(i / 2); s.mind.post = { x: lead.x - Math.sin(q) * b * 0.7 + Math.cos(q) * a * 85, z: lead.z + Math.cos(q) * b * 0.7 + Math.sin(q) * a * 85 }; }); if (lead) lead.mind.post = null;
    const Y = G.ship; if (l.some((s) => s.convoy && s.wronged && !s.shaken && (!s.mind.calm || s.struck || s.taken))) hot = 90; else hot = Math.max(0, hot - dt); if (!hot || Y.moored || Y.gone || Y.struck || Y.board || G.asking) return; if (C.some((s) => s.escort && !s.flagship && !s.mind.calm)) { wait = TWEAKS.convoys.turns; return; }
    if ((wait = Math.min(wait || TWEAKS.convoys.wake, TWEAKS.convoys.turns) - dt) > 0) return; const s = C.filter((q) => q.escort && q.mind.calm && !q.shaken && dist(q) < 1700).sort((a, b) => (a.flagship ? 1e5 : 0) - (b.flagship ? 1e5 : 0) + dist(a) - dist(b))[0]; /* the flagship comes last, and by herself */ wait = TWEAKS.convoys.turns; if (!s) return; if (s.anchored) { s.cut = null; s.anchored = false; s.lies = 0; } s.mind.post = null; provoke(s); s.known = 3; G.focusOn(s); G.call(`The ${s.name} is coming ${s.flagship ? 'round for us, Captain, and there is nobody left between us' : 'out of the line for us! She is one of the escort'}.`, 'bad', 6);
  }
  function war(l, dt) {
    const W = S().war, a = l.filter((s) => s.host?.side === 'a' || s.rival), d = l.filter((s) => s.host?.side === 'd'); if (!W) return; for (const s of G.others()) if (s.host?.war === W.id && !s.settled) { const q = W[s.host.side][s.host.i]; if (!q) continue; if (s.gone || s.taken) { q.hull = 0; q.gone = true; s.settled = true; } else q.hull = Math.round(s.struck ? 0 : s.beaten || s.hull <= 34 ? Math.min(34, s.hull) : s.hull); }
    const limp = l.filter((s) => s.limp), wolves = l.filter((s) => s.rival); if (limp.length && wolves.length) return void shots(stepSkirmish(wolves, limp, clock, G.env.rng, dt)); if (W.over !== null || !l.some((s) => s.busy)) return;
    if (!asked && !G.asking && !G.talking && !G.ship.board && !G.ship.moored && !G.ship.gone && (askIn -= dt) < 0) { asked = true; if (W.side === null || W.side === 'no') choose(W); }
    shots(stepSkirmish(a, d, clock, G.env.rng, dt)); const won = beaten(W); if (won) return conclude(W, won, true); if (W.side !== 'a' && W.side !== 'd') return;
    const Y = G.ship, foes = (W.side === 'a' ? d : a).filter(able); if (Y.moored || Y.gone || Y.struck || Y.board || G.asking) return; for (const s of foes) if (!s.mind.calm) { s.idle = dist(s) > 420 ? (s.idle ?? 0) + dt : 0; if (s.idle > 15) { s.idle = 0; Object.assign(s.mind, { calm: true, plan: 'cruise', way: null, look: 0, top: 3, safe: 0 }); } } /* you are too far off, so she goes back to the others */ if (foes.some((s) => !s.mind.calm)) { foeWait = TWEAKS.invasion.next; return; } if ((foeWait = (foeWait || 12) - dt) > 0) return; foeWait = TWEAKS.invasion.next;
    const s = foes.filter((q) => !q.shaken && dist(q) < 1300).sort((p, q) => dist(p) - dist(q))[0]; if (!s) return; s.mind.post = null; provoke(s); s.known = 3; G.focusOn(s); G.call(`The ${s.name} has turned on us, Captain!`, 'bad', 5);
  }
  function shots(l) { for (const v of l) { v.to.hull = Math.max(v.to.limp ? 12 : 30, v.to.hull - v.hurt); v.to.crew = Math.max(18, v.to.crew - Math.round(v.hurt * 0.8)); if (v.to.hull <= 34 && !v.to.limp && !v.to.beaten) { v.to.beaten = true; G.call(`The ${v.to.name} has had enough, and is standing out of it.`, 'warn', 4); } G.volley(v.from, v.to); } }
  const effect = (l) => l.filter(([n]) => NATIONS.includes(n)).map(([n, name, price]) => `${cap(FOLK[n][0])}: ${[name && `good name ${name > 0 ? 'up' : 'down'} ${Math.abs(name)}`, price && `price on your head ${price > 0 ? 'up' : 'down'} ${Math.abs(price)}`].filter(Boolean).join(', ')}.`).join(' ');
  function choose(W) {
    const way = (side) => { const T = terms(W, side); return { name: `${side === 'a' ? 'Join' : 'Stand with'} ${FOLK[T.us][1]}`, words: `At once. ${effect(T.now)}\nIf they win. ${effect(T.win)} And ${T.silver} silver for you.`, act: () => join(W, side) }; };
    if (W.foe === 'black') return G.ask(`The battle for ${towards(W.to)}`, `${cap(FOLK[W.who][1])} have come to take the town back, with ${few(W.a.filter(fit).length)} men-of-war. ${cap(few(W.d.filter(fit).length))} pirate ${W.d.filter(fit).length === 1 ? 'ship is' : 'ships are'} standing up to them. If the town falls, it is a haven no more.`, [{ name: 'Fight for the haven', words: `Every captain on the coast will hear of it. ${effect(terms(W, 'd').now)}${W.d.some(fit) ? '' : ' You would be alone.'}`, act: () => join(W, 'd') }, { name: 'Keep out of it', words: 'Watch, and see whose flag is up at the end of the day.', act() { W.side = 'no'; G.save(); } }]);
    G.ask(`The battle for ${towards(W.to)}`, `${cap(FOLK[W.who][1])} have ${few(W.a.filter(fit).length)} ${W.a.filter(fit).length === 1 ? 'ship' : 'ships'} here, and ${FOLK[W.foe][1]} ${few(W.d.filter(fit).length)}, with the town behind them. If you choose a side, every ship of the other that you sink or take puts silver on your head there. Whose side are you on, Captain?`, [way('a'), way('d'), { name: 'Keep out of it', words: 'Watch, and see what is left when they have finished. Nobody will trouble you.', act() { W.side = 'no'; G.save(); } }]);
  }
  const apply = (why, l) => { for (const [n, name, price] of l) if (NATIONS.includes(n)) A.by(why, () => { R().name[n] = clamp1(R().name[n] + name); R().price[n] = Math.max(0, Math.min(5000, R().price[n] + price)); }); };
  function join(W, side) { W.side = side; const T = terms(W, side); apply(`You joined ${FOLK[T.us][1]} at ${towards(W.to)}`, T.now); for (const s of about()) if (s.host) { s.comrade = s.host.side === side; if (s.comrade) { s.mind.calm = true; s.wronged = false; } } foeWait = 12; G.save(); G.call(`${cap(FOLK[T.us][1])} are cheering us! Pick your enemy, Captain. The rest will be kept busy.`, 'good', 6); }
  /** It is over. here: you were there to see it. */
  function conclude(W, won, here) {
    const d = here ? day() : Math.min(day(), W.end), town = towards(W.to), T = W.side === 'a' || W.side === 'd' ? terms(W, W.side) : null, yours = T && W.side === won; settle(W, won, d, G.env.rng); if (W.foe === 'black') { const t = S().towns[W.to]; if (won === 'a' && t?.who === 'haven') { delete S().towns[W.to]; if (BORN[W.to] !== W.who) take(S(), W.to, W.who, d); else dress(S().towns); A.redress(); } else if (t) t.fleet = Math.round(d + untilFleet(G.env.rng, 1.8)); if (yours && here && won === 'd') A.held(); } else if (won === 'a' && !(S().towns[W.to]?.who === 'me')) { take(S(), W.to, W.who, d); if (TWEAKS.invasion.keep) S().towns[W.to].till = d + TWEAKS.invasion.keep; A.redress(); }
    if (T) { if (yours && here) { apply(`You helped ${FOLK[T.us][1]} to win at ${town}`, T.win); if (NATIONS.includes(T.us)) A.battle(T.us); G.purse.plunder += T.silver; G.sound('coin'); } else apply(yours ? `${cap(FOLK[T.us][1])} won at ${town}, and you had been with them` : `You stood by ${FOLK[T.us][1]} at ${town}`, T.lose); }
    for (const s of about()) if (s.host) { s.busy = false; if (s.host.side !== won) { s.limp = able(s); if (!s.mind.calm && !s.struck && !s.gone && !s.taken && !s.board && !G.ship.board) { Object.assign(s.mind, { calm: true, plan: 'cruise', way: null, look: 0, top: 4, safe: 0 }); s.guns.out = false; } /* the day is lost, and she breaks off */ s.mind.post = s.mind.calm ? { x: Math.sign(s.x || 1) * 1400, z: s.z } : null; } else s.mind.post = null; }
    const what = won === 'a' ? `${town} has fallen! ${cap(FOLK[W.who][1])} are hauling up their flag.` : `${cap(FOLK[W.who][1])} have been driven off, and ${town} is safe.`; jot(`${won === 'a' ? `${town} fell to ${FOLK[W.who][1]}.` : `${cap(FOLK[W.who][1])} were driven off from ${town}.`}${here && T ? ` You were there, on the ${yours ? 'winning' : 'losing'} side.` : here ? ' You saw it.' : ''}`); if (here) { G.sound('bell'); G.call(`${what}${yours ? ` There is ${T.silver} silver for us, to share with the crew, and their thanks.` : ''}`, yours || !T ? 'good' : 'bad', 9); } else A.tell(`News, Captain: ${what} What is left of the losers is limping home.`, 'warn', 8); G.save();
  }
  // ---- the days go by
  function days() {
    const d = day(), I = TWEAKS.invasion, s = S(); fresh(s.sights, d); const back = (s.towns && A.treaties(d)) || []; for (const id of back) jot(`A treaty gave ${portName(id)} back to its old masters.`), A.tell(`There is a treaty, Captain. ${portName(id)} has been given back, and the old flag is up again.`, 'warn', 7);
    if (s.war) { if (s.war.over === null && d >= s.war.end) conclude(s.war, rng() < odds(s.war) ? 'a' : 'd', false); if (stage(s.war, d) === 'done') { s.war = null; s.warNext = d + I.gap[0] + rng() * (I.gap[1] - I.gap[0]); s.sights = s.sights.filter((q) => q.key !== 'war'); } }
    else if (comingBack(d)) { /* a nation has set out to take a haven back */ } else { s.warNext ??= d + I.first[0] + rng() * (I.first[1] - I.first[0]); if (d >= s.warNext) { s.war = plan(d, G.env.rng, [s.wed, ...Object.keys(s.towns).filter((k) => s.towns[k].who === 'me')].filter(Boolean), big()); if (!s.war) s.warNext = d + 30; } }
    const j = s.job; if (j && !j.ready && d > j.until) { s.job = null; A.tell(`It is too late now for that job from ${portName(j.from)}, Captain.`, 'warn', 6); }
  }
  /** Is it time for a fleet to come for a haven that you made? */
  function comingBack(d) {
    const s = S(), l = Object.entries(s.towns).filter(([, t]) => t.who === 'haven' && t.from && d >= t.fleet).sort((a, b) => a[1].fleet - b[1].fleet)[0]; if (!l) return false; if (!A.post()) return true; /* the letter is on its way to you, and they do not sail before you have it */ const [id, t] = l, W = retake(d, id, t.from, big()); if (!W) { t.fleet = d + 60; return false; }
    s.war = W; W.told = true; note('war', W.who, { ...whereWar(W, d), day: d, far: 0 }); G.save(); A.tell(`${A.brought()}, written in a great hurry at ${portName(id)}. ${cap(FOLK[W.who][1])} are fitting out men-of-war at ${portName(W.from)} to take the place back. They should be there about the ${dated(W.there)}. The captains hope to see you.`, 'bad', 12); return true;
  }
  // ---- news
  let shouted = false, since = 0, spoke = '';
  /** What your quartermaster knows, told once to every new captain; and what a passing ship shouts across. */
  function tidings(l, dt) {
    if (window.FAIR || G.asking || G.talking || G.chatting || G.ship.board || G.ship.gone || G.ship.struck || G.ship.guns.out) return; since += dt;
    if (S().told.fleet === undefined && !S().first) { if (since < TWEAKS.convoys.first) return; S().told.fleet = day(); const c = CONVOYS[0], w = whereIs(c, day()); if (!w) S().diary.due[c.id] = gathers(c, day()); const at = w ?? { port: c.round[0][0], ...spotOf(c.round[0][0]) }; note(c.id, c.nation, { ...at, day: day(), far: 1, vague: true }); G.save(); return A.tell(`Your quartermaster: “You will want to know about ${c.name}, Captain. ${w ? (w.port ? `By all accounts it is lying at ${portName(w.port)}.` : `By all accounts it is at sea, between ${portName(w.from)} and ${portName(w.to)}.`) : `It gathers at ${portName(c.round[0][0])} about the ${dated(gathers(c, day()))}.`} ${c.words} It is too much for one small ship, but I have marked it on the chart (M). Barmaids hear where the fleets are.”`, 'good', 14); }
    if (shouted || since < 20 || G.colours === 'black' || G.ship.moored) return; const s = l.find((q) => q.mind?.trader && q.mind.calm && !q.wronged && !q.anchored && !q.struck && !q.taken && !q.convoy && !q.host && dist(q) < TWEAKS.convoys.hail); if (!s) return; shouted = true; const f = heardOf().filter((q) => q.q.far || !q.q.port); if (!f.length || rng() > 0.6) return; const g = f[turn++ % f.length]; note(g.key, g.nation, g.q); G.save(); A.tell(`The ${s.name} hails us as she goes by. “${tellOf(g.name, g.q, day(), turn)}” It is marked on the chart.`, 'good', 10);
  }
  /** The barmaid's own piece of news, once each time you come in. */
  function volunteer() { const k = `${G.here.D.id}${Math.floor(day())}`; if (spoke === k) return null; spoke = k; const w = gossip(); return w && `You are the captain off that ship? Then you will want to hear this. ${w}${/window|hear the guns/.test(w) ? '' : ' I have marked it on your chart.'}`; }
  const jot = (words) => write(S().diary, day(), words);
  function knows() { const W = S().war; if (W && W.over === null && S().diary.war !== W.id) { S().diary.war = W.id; jot(`Heard that ${FOLK[W.who][1]} are sending men-of-war from ${portName(W.from)} against ${towards(W.to)}.`); } }
  function note(key, nation, q) { if (key === 'war') knows(); return jotDown(S().sights, key, nation, q, day()); }
  /** What this town last heard of each fleet, the newest first. */
  function heardOf() {
    const id = G.here.D.id, d = day(), W = S().war, out = []; for (const c of CONVOYS) { const q = lastSeen((t) => { const w = whereIs(c, t); return w && sailsIn(c, w.n, S().lost).length ? w : null; }, id, d); if (q) out.push({ key: c.id, name: c.name, nation: c.nation, q }); }
    if (W) { const q = lastSeen((t) => whereWar(W, t), id, d); if (q) out.push({ key: 'war', name: q.limping ? warName(W) : `the ${FLAGS[W.who].name} invasion fleet`, nation: q.limping && W.won === 'a' ? W.foe : W.who, q }); } return out.sort((a, b) => b.q.day - a.q.day);
  }
  /** The barmaid: one fleet each time you ask. Null when nobody has seen any. */
  function gossip() { const l = heardOf(); if (!l.length) return null; const f = l[turn++ % l.length]; if (f.q.far || !f.q.port) note(f.key, f.nation, f.q); G.save(); return `${tellOf(f.name, f.q, day(), f.q.x + turn)}${l.length > 1 ? ' That is not the only one I have heard of, either.' : ''}`; }
  const more = () => heardOf().length > 1;
  /** The landlord: when is the next one? */
  function due() {
    const told = (c, t) => { S().diary.due[c.id] = t; }, d = day(), all = CONVOYS.filter((c) => !over(c, S().lost)).map((c) => { const w = whereIs(c, d); return w && sailsIn(c, w.n, S().lost).length ? { t: 0, s: `${cap(c.name)} is out now, and the barmaid is the one to ask where.` } : { c, t: gathers(c, d) - d, s: `${cap(c.name)} gathers at ${portName(c.round[0][0])} about the ${dated(gathers(c, d))}. ${c.words}` }; }).sort((p, q) => p.t - q.t), out = all.filter((q) => !q.t).slice(0, 1), near = all.filter((q) => q.t).slice(0, 2 - out.length), l = [...out, ...near].map((q) => q.s), W = S().war; for (const q of near) told(q.c, d + q.t); G.save();
    if (W && stage(W, d) === 'gather') knows(), l.push(`And ${FOLK[W.who][1]} are fitting out men-of-war at ${portName(W.from)}. They are for ${towards(W.to)}, if you believe the gunner’s mates, and they sail about the ${dated(W.sail)}.`); return l.join(' ');
  }
  /** For the chart: what is marked on it. */
  const marks = () => S().sights.map((s) => ({ ...s, show: showing(s, day()), when: dated(s.day), name: s.key === 'war' ? 'Invasion fleet' : cap(convoy(s.key).name) }));
  // ---- the small-town boss
  const desk = (id) => (S().desks[id] ??= newDesk()), line = () => [G.ship, ...G.beside()], aboard = (g) => line().reduce((n, s) => n + (s.cargo?.[g] ?? 0), 0), money = A.money;
  const task = (j) => (j.kind === 'letter' ? `Take a letter to ${portName(j.to)}, within ${j.days} days. ${j.pay} silver when it is delivered.` : j.kind === 'goods' ? `Bring me ${j.n} tons of ${GOODS[j.good].name}, and I will give you ${j.pay} silver for it. You have ${j.days} days.` : `A pirate called ${j.captain} is lying off this coast in the ${j.ship}, and nobody dares to put to sea. Sink him or take him, and there is ${j.pay} silver here for you.`);
  function boss(words) {
    const id = G.here.D.id, b = bossOf(id); if (!b) return G.hush(); const D = desk(id), j = S().job, offer = j ? null : jobAt(id, day()), a = [], n = b.nation, p = n ? R().price[n] : 0;
    if (j?.from === id && j.kind === 'goods' && aboard(j.good) >= j.n) a.push([`Hand over ${j.n} tons of ${GOODS[j.good].name}: ${j.pay} silver`, () => { let left = j.n; for (const s of line()) { const k = Math.min(left, s.cargo?.[j.good] ?? 0); if (k) { s.cargo[j.good] -= k; trim(s); left -= k; } } G.bank(j.good, j.n, j.pay); done(b); boss('That is good stuff. You are a man of your word, Captain, whatever they say.'); }]);
    if (j?.from === id && j.kind === 'pirate' && j.ready) a.push([`The ${j.ship} is dealt with: ${j.pay} silver`, () => { G.purse.silver += j.pay; done(b); boss('We heard the guns. The boats are going out again tomorrow. Here it is, counted twice.'); }]);
    if (j?.from === id && !a.length) a.push(['About that job', () => boss(j.kind === 'letter' ? `The letter is for ${portName(j.to)}. You still have ${Math.max(1, Math.ceil(j.until - day()))} days.` : `${task(j)} That was the bargain, and you have ${Math.max(1, Math.ceil(j.until - day()))} days left of it.`)], ['I cannot do that job after all', () => { S().job = null; G.save(); boss('No? Well, it was good of you to say so.'); }]);
    if (offer && D.done !== offer.id) a.push(['Have you any work for me?', () => G.speak(b.who, task(offer), [['I will do it', () => { S().job = { ...offer, until: day() + offer.days, ready: false }; D.done = offer.id; G.save(); boss(offer.kind === 'letter' ? 'Here it is. Keep it dry, and do not read it.' : offer.kind === 'goods' ? 'Good. I shall look out for you.' : 'He is out there now, or he soon will be. Good luck to you.'); }], ['Not this time', () => boss()]])]);
    else if (j && j.from !== id) a.push(['Have you any work for me?', () => boss(`You have a job in hand for ${portName(j.from)}, they tell me. Finish that first.`)]);
    a.push(['What do people say here?', () => boss(chatter(id, D))]); const w = n && day() - D.bribe >= TWEAKS.bosses.bribe.every ? sweetener(p) : null;
    if (w) a.push(['Could you put in a word for me?', () => G.speak(b.who, `I cannot give you a pardon. That takes a governor. But I write the monthly letter from here, and for ${money(w.cost)} silver I could leave a few things out of it. It would take about ${money(w.off)} off what they want for you.${G.purse.silver < w.cost ? A.unshared() : ''}`, [...(G.purse.silver >= w.cost ? [[`Pay ${money(w.cost)} silver`, () => { G.pay(w.cost); A.by(`${b.name} left some things out of a letter`, () => { R().price[n] = Math.max(0, R().price[n] - w.off); }); D.bribe = day(); G.save(); boss('What a dull month it has been, now that I come to write it down.'); }]] : []), ['Leave it', () => boss()]])]);
    a.push(['Good day', G.hush]); const v = seedOf(id + Math.floor(day())); G.speak(b.who, words ?? (p >= 150 ? 'I know who you are. I did not see you come in. Sit where I can go on not seeing you.' : [`Good day, Captain. I am the ${b.nation ? b.trade : 'nearest thing to a governor'} here, for my sins.`, 'Sit down, sit down. We do not see many captains.', 'You will want something. They always do.'][v % 3]), a);
  }
  const seedOf = (t) => { let h = 3; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  function done(b) { const n = b.nation; if (n) A.by(`You did a job for ${b.name}`, () => { R().name[n] = clamp1(R().name[n] + TWEAKS.bosses.name); }); S().job = null; G.sound('coin'); G.save(); }
  function chatter(id, D) { if (day() - D.talk < TWEAKS.bosses.gossip) return SMALLTALK[Math.floor(rng() * SMALLTALK.length)]; D.talk = day(); G.save(); if (rng() < 0.5) { const w = gossip(); if (w) return w; } const l = tipOff(S(), 'rich', id, day(), G.env.rng, null, CLOSE); if (l) A.sent(l); return l ? `${leadText(l, day())} You did not hear it from me.` : gossip() ?? SMALLTALK[0]; }
  /** A letter gets where it is going as soon as the lines are ashore. */
  function tiedUp() { if (!S().war) comingBack(day()); { const W = S().war, here = G.here.D.id; if (W && !W.told && stage(W, day()) === 'gather') { W.told = true; if (W.from !== here) { note('war', W.who, { ...whereWar(W, day()), day: day(), far: 0 }); A.tell(`They are all talking of war on the jetty, Captain. ${cap(FOLK[W.who][1])} are gathering men-of-war at ${portName(W.from)}, to go for ${towards(W.to)}. They sail about the ${dated(W.sail)}. It is marked on the chart.`, 'warn', 9); } } } const j = S().job, id = G.here.D.id; if (j?.kind !== 'letter' || j.to !== id) return; const b = bossOf(j.from); G.purse.silver += j.pay; G.sound('coin'); if (b?.nation) A.by(`You carried a letter for ${b.name}`, () => { R().name[b.nation] = clamp1(R().name[b.nation] + TWEAKS.bosses.name); }); S().job = null; G.save(); A.tell(`The letter from ${portName(j.from)} is delivered. ${j.pay} silver for our trouble.`, 'good', 6); }
  function finished(s) {
    if (s.convoy && !s.convoy.out) { s.convoy.out = true; if (s.convoy.i < 90) strikeOff(S().lost, s.convoy.id, s.convoy.n, s.convoy.i); jot(`The ${s.name}, of ${convoy(s.convoy.id)?.name ?? 'the convoy'}, will not see home again.`); G.save(); }
    if (s.flagship && !s.sung) { s.sung = true; const T = TWEAKS.sovereign, down = s.hull <= 0 || s.burnt; gain(R(), T.fame); A.by(`You ${down ? 'sank' : 'took'} the ${s.name}`, () => { R().price.britain = Math.max(R().price.britain, T.price); }); jot(`You ${down ? 'sent the Royal Sovereign to the bottom' : 'took the Royal Sovereign'}.`); G.save(); A.tell(`${down ? 'The Royal Sovereign has gone down, Captain, and we did it.' : 'The Royal Sovereign has struck, Captain. To us!'} There is not a tavern in the Indies that will not hear of it. London will hear of it too: ${money(T.price)} silver on your head, and their best ships to come and fetch it.`, 'good', 12); }
    const j = S().job; if (s.job && j?.id === s.job && !j.ready) { j.ready = true; G.save(); A.tell(`That is the end of the ${j.ship}. There is ${j.pay} silver waiting for us at ${portName(j.from)}.`, 'good', 7); }
  }
  /** Lines for the log. */
  function log() {
    const out = [], j = S().job, d = day(), W = S().war; if (j) out.push(`A job for ${bossOf(j.from)?.name ?? 'somebody'} at ${portName(j.from)}: ${j.ready ? `done. Go back for your ${j.pay} silver.` : j.kind === 'letter' ? `a letter for ${portName(j.to)}, ${j.pay} silver. ${Math.ceil(j.until - d)} days left.` : j.kind === 'goods' ? `${j.n} tons of ${GOODS[j.good].name}, ${j.pay} silver. ${Math.ceil(j.until - d)} days left.` : `the ${j.ship}, ${j.captain}, off that coast. ${j.pay} silver. ${Math.ceil(j.until - d)} days left.`}`);
    if (W && (W.side === 'a' || W.side === 'd') && W.over === null) out.push(`You are with ${FOLK[W.side === 'a' ? W.who : W.foe][1]} in the battle for ${towards(W.to)}.`); for (const m of marks().sort((a, b) => b.day - a.day)) out.push(`${m.name}: last heard of on the ${m.when}. It is marked on your chart.`); return out;
  }
  return { volunteer, arrive, great, company, spread, tick, days, gossip, more, due, marks, boss, tiedUp, finished, log, choose, conclude, heardOf, get hot() { return hot; } };
}
