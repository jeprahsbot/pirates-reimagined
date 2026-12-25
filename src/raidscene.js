// The night raid, as you see and play it.
import { letGo, read, said } from './keys.js';
import * as THREE from 'three';
import { setWet } from './lookbook.js';
import { DRESS, makeFigure, lantern, mug } from './figure.js';
import { clamp, wrap180 } from './sailing.js';
import { newBout, stepBout } from './swords.js';
import { makeDuel } from './duel.js';
import { sound } from './sound.js';
import { makeTown } from './town.js';
import { CELL, PLACE, RAID, W, H, behind, hides, cosh, fought, newRaid, stepRaid, task, toss, wall } from './raidrules.js';
const $ = (id) => document.getElementById(`r-${id}`), rad = Math.PI / 180, COATS = { britain: [0xb3261e, 0xe9dcc0], spain: [0xe6dcc2, 0x2f4f8a], france: [0xdfe3e8, 0x2f4f8a], dutch: [0x2c4a7c, 0xe07b28] };
/** host: { renderer, view, finish, swords(getBout), rng }. over(won, silver, quit) is called when the player leaves the last card; quit: they slipped away unseen. */
export function makeRaid({ renderer, view, finish: { target, look, screen, flatCam, prepare }, swords: hands, rng, over }) {
const box = document.getElementById('raid'), live = () => R0.on, R0 = { on: false, coat: null };
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e1a2a); const camera = new THREE.PerspectiveCamera(36, 1, 1, 400);
scene.add(new THREE.HemisphereLight(0x8fb0d8, 0x2a3040, 1.15)); const moon = new THREE.DirectionalLight(0xa9c6f2, 1.5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); { const c = moon.shadow.camera; c.left = c.bottom = -34; c.right = c.top = 34; c.far = 120; } scene.add(moon, moon.target);
const town = makeTown(); scene.add(town.group);
const me = makeFigure('mate', 1.15), mate = makeFigure('captain', 1.15); /* you play one of the crew; the captain is in the gaol */ scene.add(me.group, mate.group);
let R = newRaid(), bout = null, boutEnd = 0, time = 0, playing = false, sayLeft = 0, dist = 37;
const guard = (g, nation) => { const [coat, trim] = COATS[nation] ?? COATS.spain, f = makeFigure(g.gaoler ? 'gaoler' : { ...DRESS.soldier, coat, trim, shirt: trim }, 1.15); f.hold(g.gaoler ? mug() : null); f.hold(lantern(), 'L'); scene.add(f.group); return f; };
const RAYS = 30, FAR = RAID.dark, sentries = R.guards.map((g) => {
  const f = guard(g, 'spain');
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RAYS + 2) * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array((RAYS + 2) * 4), 4)); geo.setIndex(Array.from({ length: RAYS }, (_, i) => [0, i + 1, i + 2]).flat());
  const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); cone.frustumCulled = false; scene.add(cone); const tag = document.createElement('div'); tag.className = 'mark'; $('marks').append(tag); return { f, cone, tag };
});
const duel = makeDuel('mate', 'soldier'), swords = hands(() => (bout?.over ? null : bout)); scene.add(duel.group); const bottles = new Map(), glass = new THREE.MeshToonMaterial({ color: 0x4f8f5a });
const pointer = { x: 0, y: 0, down: false, at: new THREE.Vector3() }, ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector3(), keys = new Set();
const cursor = () => { ray.setFromCamera(new THREE.Vector2(pointer.x / innerWidth * 2 - 1, 1 - pointer.y / innerHeight * 2), camera); return ray.ray.intersectPlane(floor, pointer.at); };
function say(t, tone = 'warn', secs = 3) { $('say').textContent = t; $('say').dataset.tone = tone; $('say').hidden = false; sayLeft = secs; }
function begin() { R = newRaid(); bout = null; boutEnd = 0; duel.group.visible = false; swords.close(); keys.clear(); pointer.down = false; $('story').hidden = $('end').hidden = true; playing = true; for (const b of bottles.values()) b.removeFromParent(); bottles.clear(); sentries.forEach((s) => s.f.hold(lantern(), 'L')); say('Keep to the shadows.', 'warn', 3); }
$('start').onclick = begin; $('again').onclick = () => leave(); $('retry').onclick = () => { if (playing) finish(false, true); };
let won0 = false, silver0 = 0, quit0 = false; const leave = () => { hide(); over?.(won0, silver0, quit0); };
view.addEventListener('pointerdown', (e) => { if (!live()) return; pointer.x = e.clientX; pointer.y = e.clientY; if (e.button === 2) throwIt(); else { pointer.down = true; view.setPointerCapture(e.pointerId); } }); view.addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }); for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, () => { pointer.down = false; }); view.addEventListener('contextmenu', (e) => { if (live()) e.preventDefault(); });
addEventListener('wheel', (e) => { if (live()) dist = clamp(dist * Math.exp(clamp(e.deltaY, -100, 100) * 0.0016), 18, 64); }, { passive: true });
addEventListener('keydown', (e) => { if (!live() || e.metaKey || e.ctrlKey || e.altKey) return; const k = read(e, bout ? 'fight' : 'shore'); if (/^arrow/.test(k) || (k === ' ' && playing)) e.preventDefault(); if (bout) { if (!e.repeat) swords.key(k); return; } keys.add(k); if (e.repeat || !playing) return; if (k === ' ') strikeOne(); if (k === 'q') throwIt(); }); addEventListener('keyup', (e) => { for (const k of letGo(e)) keys.delete(k); }); addEventListener('blur', () => keys.clear());
let useHeld = false; $('use').addEventListener('pointerdown', () => { useHeld = true; }); addEventListener('pointerup', () => { useHeld = false; }); $('knock').onclick = () => strikeOne(); $('throw').onclick = () => { const a = R.me.face * rad; if (playing && toss(R, R.me.x + Math.sin(a) * 12, R.me.z - Math.cos(a) * 12)) sound('step'); };
function strikeOne() { if (!playing) return; const g = cosh(R); if (!g) return; sound('hit'); say(g.gaoler ? 'The gaoler sleeps, and you have his key!' : 'Down without a sound.', 'good'); }
function throwIt() { if (!playing || bout) return; const p = cursor(); if (!p) return; if (!toss(R, p.x, p.z)) say('No bottles left.', 'warn', 2); }
const down = (...k) => (k.some((x) => keys.has(x)) ? 1 : 0);
function happen(e) {
  if (e.type === 'steps') sound('step'); if (e.type === 'scrape') sound('lock'); if (e.type === 'smash') sound('glass'); if (e.type === 'huh') sound('huh'); if (e.type === 'alarm') { sound('alarm'); say('You are seen! Run, or fight!', 'bad', 3); } if (e.type === 'lostyou') say('He has lost you.', 'good', 2.5); if (e.type === 'wakes') say('One of them is coming round.', 'warn', 2.5);
  if (e.type === 'freed') { sound('coin'); say('The captain is free! Back to the boat!', 'good', 4); } if (e.type === 'silver') { sound('coin'); say('Silver, and a good deal of it. They will not miss it.', 'good', 4); } if (e.type === 'away') finish(true);
  if (e.type === 'fight') { // steel: find a clear stretch of street to do it in
    let best = [R.me.x, R.me.z], score = -1; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = R.me.x + i, z = R.me.z + j; let n = 0; for (let q = -4; q <= 4; q++) n += !wall(x + q, z) + (wall(x + q, z + 2.5) ? 0 : 0.6) - (hides(x + q, z + 1.5) || hides(x + q, z + 4) || hides(x + q, z) ? 0.9 : 0); n -= Math.hypot(i, j) * 0.2; if (n > score) { score = n; best = [x, z]; } }
    duel.group.position.set(best[0], 0, best[1]); duel.group.rotation.y = Math.PI / 2 - 0.4; /* yours nearest the camera: left is left */ duel.group.visible = true; duel.start(); bout = newBout(0, e.g.gaoler ? 60 : 70, true); boutEnd = 0; swords.open(e.g.name); say('Steel! Beat him quickly!', 'bad', 2.5); }
}
function finish(won, quit = false) {
  playing = false; bout = null; duel.group.visible = false; swords.close(); won0 = won; quit0 = quit && !R.seen; silver0 = won && R.silver ? 260 : 0; const s = Math.round(R.t), clean = !R.seen, rank = !won ? '' : clean && !R.felled ? 'Nobody will ever know who was here.' : clean ? 'Not one of them saw a face.' : R.seen < 3 ? 'A near thing, but well done.' : 'They will be talking about this for years.';
  $('ending').textContent = won ? 'Away!' : quit ? 'Back to the boat' : 'Caught!'; $('tale').textContent = won ? `Your captain is at the oars${R.silver ? ', with a chest of silver between you' : ''}. ${rank}` : quit ? 'Not tonight. The captain will have to wait a while longer.' + (R.seen ? ' And they know somebody was here.' : '') : 'The alarm is up, and the rest of the boat’s crew had to fight their way off the beach. Your captain is still in there.';
  $('tally').textContent = `${Math.floor(s / 60)} min ${s % 60} s. Seen ${R.seen} ${R.seen === 1 ? 'time' : 'times'}. Sentries laid out: ${R.felled}.${won && !R.silver ? ' The strongroom is still full.' : ''}`; $('end').hidden = false; $('again').focus();
}
function step(dt) {
  time += dt; if (sayLeft > 0 && (sayLeft -= dt) <= 0) $('say').hidden = true; if (!playing) return;
  if (bout) { for (const e of stepBout(bout, rng, dt)) { swords.tell(e); if (e.type === 'won') swords.say('He drops his sword!'); if (e.type === 'lost') swords.say('You are beaten!'); } if (bout.over && (boutEnd += dt) > 1.8) { const won = bout.over === 'won', g = R.foe; bout = null; duel.group.visible = false; swords.close(); fought(R, won); if (won) { R.me.x = duel.group.position.x; R.me.z = duel.group.position.z; say(g.gaoler ? 'And you have his key!' : 'Now, away from here!', 'good'); } else finish(false); } return; }
  const w = { x: down('d', 'arrowright') - down('a', 'arrowleft'), z: down('s', 'arrowdown') - down('w', 'arrowup'), run: keys.has('shift'), use: keys.has('e') || useHeld };
  if (pointer.down && !w.x && !w.z) { const p = cursor(); if (p) { const dx = p.x - R.me.x, dz = p.z - R.me.z, d = Math.hypot(dx, dz); if (d > 0.5) { w.x = dx / d; w.z = dz / d; } } }
  for (const e of stepRaid(R, w, rng, dt)) happen(e);
}
function drawCone(s, g) {
  s.cone.visible = g.state !== 'out' && !bout; if (!s.cone.visible) return; const p = s.cone.geometry.attributes.position, c = s.cone.geometry.attributes.color, hot = g.state === 'chase', tone = hot ? [1, 0.2, 0.12] : g.state === 'look' || g.state === 'search' || g.see > 0.3 ? [1, 0.55, 0.12] : [1, 0.86, 0.5]; p.setXYZ(0, g.x, 0.12, g.z); c.setXYZW(0, ...tone, 0.5);
  for (let i = 0; i <= RAYS; i++) { const a = (g.face - RAID.cone + 2 * RAID.cone * i / RAYS) * rad, sx = Math.sin(a), sz = -Math.cos(a); let d = 0.6; while (d < FAR && !wall(g.x + sx * d, g.z + sz * d)) d += 0.35; p.setXYZ(i + 1, g.x + sx * d, 0.12, g.z + sz * d); c.setXYZW(i + 1, ...tone, 0.05 + 0.3 * (1 - d / FAR)); } p.needsUpdate = c.needsUpdate = true;
}
const cam = { x: PLACE.boat[0], z: PLACE.boat[1] - 6, d: 30, p: 54 };
function draw(dt) {
  const m = R.me, close = !!bout, f = close ? duel.group.position : m, e = 1 - Math.exp(-dt * (close ? 4 : 5)), a = m.face * rad; cam.x += (f.x + (close ? 0 : Math.sin(a) * 1.5) - cam.x) * e; cam.z += (f.z + (close ? 0 : -Math.cos(a) * 1.5 - 1.2) - cam.z) * e; cam.d += ((close ? 11 : dist) - cam.d) * e; cam.p += ((close ? 20 : 54) - cam.p) * e;
  camera.position.set(cam.x, 1.2 + cam.d * Math.sin(cam.p * rad), cam.z + cam.d * Math.cos(cam.p * rad)); camera.lookAt(cam.x, 1.2, cam.z); camera.updateMatrixWorld(); moon.target.position.set(cam.x, 0, cam.z); moon.position.set(cam.x - 22, 46, cam.z + 16);
  const low = m.hidden ? 0.42 : m.speed < 3 ? 0.14 : 0; me.group.visible = !close; me.group.position.set(m.x, 0, m.z); me.group.rotation.y = -m.face * rad; me.walk(m.speed, dt, R.work ? { armR: [1.3, 0], foreR: 0.4, armL: [1.2, 0], foreL: 0.5, lean: 0.25 } : low ? { lean: 0.35, dip: low, ...(m.speed < 0.3 ? { legR: 0.75, kneeR: 1.1, legL: -0.1, kneeL: 0.8 } : {}) } : {});
  mate.group.visible = !!R.mate && !close; if (R.mate) { mate.group.position.set(R.mate.x, 0, R.mate.z); mate.group.rotation.y = -R.mate.face * rad; mate.walk(R.mate.speed, dt, { lean: 0.2 }); }
  if (close) duel.update(bout, time, dt);
  R.guards.forEach((g, i) => { const s = sentries[i], o = g.state === 'out'; s.f.group.visible = !(close && R.foe === g); s.f.group.position.set(g.x, 0, g.z); s.f.group.rotation.y = -g.face * rad; s.f.root.rotation.x += ((o ? -1.5 : 0) - s.f.root.rotation.x) * Math.min(1, dt * 8); s.f.root.position.y = o ? 0.2 : s.f.root.position.y; if (o) s.f.to({ armR: [0.3, 1.1], armL: [0.3, 1.1], legR: 0.15, kneeR: 0.3 }, dt, 8); else s.f.walk(g.moving, dt, { armL: [1.0, 0.15], foreL: 0.6, ...(g.gaoler && g.moving < 0.2 && Math.sin(time * 0.9) > 0.55 ? { armR: [1.5, 0.1], foreR: 1.7, nod: 0.2 } : {}), ...(g.state === 'chase' ? { armR: [1.9, 0.2], foreR: 0.6 } : {}) }); drawCone(s, g);
    const show = playing && !close && (g.see > 0.02 || g.state !== 'patrol'); s.tag.hidden = !show; if (show) { v.set(g.x, 3.4, g.z).project(camera); s.tag.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, -100%)`; s.tag.textContent = o ? 'z' : g.state === 'chase' ? '!' : '?'; s.tag.dataset.state = g.state; s.tag.style.setProperty('--see', `${(o ? 0 : g.state === 'chase' ? 1 : g.see) * 100}%`); } });
  for (const b of R.thrown) { let o = bottles.get(b); if (!o) { o = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 7), glass); scene.add(o); bottles.set(b, o); } const k = Math.min(1, b.t / b.long); o.position.set(b.x0 + (b.x - b.x0) * k, 1.4 * (1 - k) + 0.2 + Math.sin(k * Math.PI) * 3.4, b.z0 + (b.z - b.z0) * k); o.rotation.set(time * 14, 0, time * 9); } for (const [b, o] of bottles) if (b.done) { o.removeFromParent(); bottles.delete(b); }
  town.update(time, dt, close ? [[f.x, f.z], [f.x - 2, f.z], [f.x + 2, f.z]] : [[m.x, m.z], ...R.guards.filter((g) => Math.hypot(g.x - m.x, g.z - m.z) < 16).map((g) => [g.x, g.z])]);
  camera.near = Math.max(0.5, cam.d * 0.12); camera.far = cam.d * 6 + 60; camera.updateProjectionMatrix(); look.uniforms.uNF.value.set(camera.near, camera.far); setWet(false); renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null); prepare(renderer, { camera, reach: 0.7 }); renderer.render(screen, flatCam);
}
function readout() {
  const m = R.me, hunted = R.guards.some((g) => g.state === 'chase'), job = playing && !bout ? task(R) : null, t = bout ? null : behind(R); $('light').textContent = hunted ? 'Hunted!' : m.hidden ? 'Hidden' : m.lit ? 'In the lamplight' : 'In shadow'; $('light').dataset.tone = hunted ? 'bad' : m.hidden ? 'good' : m.lit ? 'warn' : '';
  $('goal').textContent = R.freed ? 'Get back to the boat with the captain.' : R.key ? 'You have the key. Open the guardhouse.' : 'Free the captain from the guardhouse, to the north. The gaoler has the key, or you can pick the lock.'; $('extra').textContent = R.silver ? 'You have the silver.' : 'If you dare: the strongroom, to the north-east.'; $('bottles').textContent = R.bottles; $('throw').disabled = !R.bottles;
  $('use').hidden = !job; if (job) { $('uset').textContent = `${job.text} (hold ${said('shore', 'e')})`; $('use').style.setProperty('--p', `${R.work ? Math.min(100, R.work.t / R.work.secs * 100) : 0}%`); } $('knock').hidden = !t || !playing; if (bout) swords.show(bout);
  const p = R.freed ? PLACE.boat : PLACE.gaol; $('needle').setAttribute('transform', `rotate(${Math.atan2(p[0] - m.x, -(p[1] - m.z)) / rad})`); $('paces').textContent = `${Math.round(Math.hypot(p[0] - m.x, p[1] - m.z))} m`; box.classList.toggle('idle', !playing); box.classList.toggle('steel', !!bout);
}
let owed = 0; const hide = () => { R0.on = false; box.hidden = true; document.body.classList.remove('raiding'); swords.close(); keys.clear(); renderer.shadowMap.needsUpdate = true; };
return Object.defineProperties(R0, Object.getOwnPropertyDescriptors({ get R() { return R; }, get bout() { return bout; }, get playing() { return playing; }, cam, begin, finish, /** Who is really in the picture: you, and the captain once free. */ get seen() { const on = (f) => f.group.parent === scene && f.group.visible; return { me: on(me), mate: on(mate) }; }, PLACE, CELL, W, H, camera,
  /** Puts the raid on the screen. title, why: what the first card says; nation: whose soldiers. */
  open({ title, why, nation = 'spain' }) { if (R0.coat !== nation) { R0.coat = nation; sentries.forEach((s, i) => { s.f.group.removeFromParent(); s.f = guard(R.guards[i], nation); }); } R = newRaid(); bout = null; playing = false; $('title').textContent = title; $('why').textContent = why; box.hidden = false; $('story').hidden = false; $('end').hidden = $('say').hidden = true; document.body.classList.add('raiding'); R0.on = true; Object.assign(cam, { x: PLACE.boat[0], z: PLACE.boat[1] - 6, d: 30, p: 54 }); $('start').focus(); },
  frame(dt) { camera.aspect = innerWidth / innerHeight; owed += dt; while (owed >= 1 / 60) { step(1 / 60); owed -= 1 / 60; } draw(dt); readout(); } }));
}
