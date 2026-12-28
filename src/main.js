import { facing } from './posts.js';
import * as THREE from 'three';
import { FOUL, SAILS, TUNE, clamp, newShip, pointOfSail, sail, wrap180, wrap360 } from './sailing.js';
import { BOARD, HALF, setBoard } from './size.js';
import { fullSea, gustAt, heightAt, makeSea, ridge, seaUniforms, settleSea, shelter, stepSea, swell, swellAt, syncSea, wind } from './sea.js';
import { flame, layDown, makeShip, parked } from './ship.js';
import { STARTER, TYPES, aShip, callIt, few, gunsOf, gunsWord, heads, longOf, typeOf } from './types.js';
import { FLAGS, OWN, isBlack, disguise, hidden, nationOf, paintFlag, shown } from './colours.js';
import * as spy from './spy.js';
import { anchorage, bay, dropHook, swing, swings, weigh } from './anchor.js';
import { offHere, rumour } from './wars.js';
import { best as bestFor, pageFor } from './guide.js';
import { ADVISERS, newCounsel, stepCounsel } from './advice.js';
import { allDone, newFirst, showFirsts } from './firsts.js';
import { makeTidy } from './tidy.js';
import { nearFlat } from './lee.js';
import { TWEAKS } from './tweaks.js';
import { CREWS, RISK, canMend, damageList, mulberry, maxSail, newRig, rigHealth, riskOf, startRepair, stepRig } from './rig.js';
import { AROUND, setIsles, beach, ink, makeGulls, makeLand, height, shore } from './land.js';
import { PORTS } from './ports.js';
import * as cargo from './trade.js';
import * as grog from './grog.js';
import * as store from './save.js';
import { KNOWS, WORKS, arm, arming, berths as roomFor, muster, cantFit, costOf, fit } from './yard.js';
import * as locker from './locker.js';
import { folkOf, KINDS as TRADES, bigOf, bold, crack, LOOKS, TRAFFIC, fill, force as mightOf, ladenWord, launch, newTrader, paintOf, shy, spread, stepAlarm, stepTrader } from './traffic.js';
import { makePort } from './port.js';
import { barSpot, makeBar } from './bar.js';
import { DOCK, berthFor as lieAt, fend, nearDock, stepDock, tieUp } from './dock.js';
import { CHORES, hire, on, packChores, setChores } from './chores.js';
import { GROUND, draughtOf, haulOff, stepGround, tideAt, tideTurn } from './ground.js';
import { HULL, LAST, bestHull, changeShips, lastChance, startPlug, stepHull, washedUp } from './carpenter.js';
import { SHOT, awash, carry, chooseShot, fire, newHulk, sight, stepGuns, stepShells } from './guns.js';
import { makeEffects } from './effects.js';
import { collide, drift, gap, shove } from './ram.js';
import { ORDERS, STANCES, cantBoard, challenge, cutLoose, settle, grapple, stepBoarding } from './boarding.js';
import { makeBoarders } from './boarders.js';
import { bear, newBout, stepBout, isHigh, sideOf } from './swords.js';
import { BLADES, DAYS, LESSONS, SMITHS, bearing as skillOf, buyBlade, finds, learnIt, nearestSmith, nextLesson, onRack, worn } from './arms.js';
import { makeDuel } from './duel.js';
import { makeCaptain } from './captain.js';
import { duelControls, KEY as SWORD, swordLevel } from './duelui.js';
import { ear, made, onGun, onPaper, sound, carried, mayI } from './sound.js';
import { CAREEN, beachHer, beachNear, beaches, cantBeach, finished, shoreGuns, stepCareen, steps, worthIt } from './careen.js';
import { makeCamp, restAt } from './camp.js';
import { JOIN, berthsFor, friendsOf, search, seat } from './joiners.js';
import { SKILLS } from './money.js';
import { HANDS, PITCH, atSea, buyRound, greet, inPort, newTavern, pitch, pressed, room, roomAll, sendAboard, sign, signUsual, temper, usual, willing, wise } from './hands.js';
import { again, known as knownFor, remember, returning } from './faces.js';
import { makeCards } from './cards.js';
import { unshared, MATES, PRIZE, SHARES, appraise, cantKeep, needs, dutyOf, learn, quarry, rank, serve, man, newPurse, part, release, rowTo, sell, shareOut, strip, swap, worth } from './fleet.js';
import { makeAshore } from './ashore.js';
import { NEWS, YARNS } from './yarns.js';
import { makeFinish } from './finish.js';
import { LOOK as STYLE, onLook, setLook, setWet } from './lookbook.js';
import { makeSkyview, shadeUniforms, SKY_GLSL, skyUniforms } from './skyview.js';
import { richUniforms } from './water.js';
import { makeWakes } from './wakes.js';
import { makeShipCards, makeStudio } from './shipcard.js';
import { clearOf, rows, sizeOf, tally } from './roads.js';
import { ready, stillOf } from './still.js';
import { makeBoats } from './boats.js';
import { makeSitter, makeWardrobe } from './wardrobe.js';
import { outfit, wearing } from './clothes.js';
import { dressCaptain, makeFigure } from './figure.js';
import { LADDER, title } from './careers.js';
import { FLEE, after, leadNow, leadSays, newFlight, runOdds, shake as shakeOff, slips, stepFlight } from './flee.js';
import { EASE, bounds, meetingPlace, newFoe, provoke, stepFoe } from './foe.js';
import { makeRopes } from './ropes.js';
import { breezy, farName, isDeep, LOOK, lookout, watersAt, nearest, neighbours, placeOf, portName, roads, seaOf } from './seas.js';
import { at as chartAt, dated, handling, offing, windFrom } from './chart.js';
import { makeMarch } from './march.js';
import { STRAND, beachKey, makeStrand } from './strand.js';
import { cost as standCost, leader, odds as standOdds } from './towns.js';
import { guideSearch } from './helpsearch.js';
import { FOLK, NATIONS, haven as isHaven, nationAt, pal, pays, standing } from './repute.js';
import { PASS, RATE, findOf, guide as wayTo, make, newPassage, replot, salvage, toBear, watchSea } from './passage.js';
import { makeCoast } from './coastview.js';
import { makeAmbience } from './ambience.js';
import { hints, letGo, makeKeys, read as readKey } from './keys.js';
import { SQUALL, brew, newWeather, stepWeather, swamp } from './storm.js';
import { into, landfallIn, nextSquare } from './squares.js';
import { makeVoyage, wordOf } from './voyage.js';
import { closeBy, milesTo } from './saga.js';
import { wayThere } from './sightings.js';
import { makeAffairs, sideBySide } from './affairs.js';
import { makeRegatta } from './regatta.js';
import { CYCLE, hourWord, landAir, lightAt, night, setNight } from './hours.js';
import { makeLamps } from './lamps.js';
import { sumUp, compare } from './compare.js';
import { STAGES, stageOf } from './careen.js';
import { STAGE_ART } from './stageart.js';
import { makeRaid } from './raidscene.js';
import { kin, sorry, verdict } from './accident.js';
import { cantHook, dirty, getAway, letGo as letGoHook, scrubbed, startScrub, stepHook } from './hook.js';
import { mostShips, tooMany } from './careers.js';
import { asks as wantsBeach, backIn, comeAway, foul, sendOff, slower, stepAway, tend } from './bottoms.js';

const $ = (id) => document.getElementById(id), rad = Math.PI / 180;
const view = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: view, antialias: false }); }
catch { $('nogl').hidden = false; throw new Error('WebGL 2 is not available'); }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a1d15);
const camera = new THREE.PerspectiveCamera(36, 1, 2, 9000);
const skylight = new THREE.HemisphereLight(0xe4f1f2, 0x4a5a55, 1.7); scene.add(skylight);
const tidy = makeTidy(scene, parked);
const sun = new THREE.DirectionalLight(0xfff0d2, 2.5); sun.castShadow = true; sun.shadow.normalBias = 0.12; sun.shadow.bias = -0.0008; /* or the shadows of flat boards come out in stripes */ sun.shadow.mapSize.set(1024, 1024);
scene.add(sun, sun.target); const sea = makeSea(); // the four harbours, each with its tavern; the land is made afterwards, so that nothing grows where people walk
const TURN = 0.5, dress = (D) => { const port = makePort(D), at = barSpot(port, shore, height), bar = makeBar(at.x, at.z, TURN, height, D), step = [at.x + Math.sin(TURN) * 17, at.z + Math.cos(TURN) * 17]; scene.add(port.group, bar.group); return { D, port, bar, path: D.kind === 'camp' ? [[D.x + 27, D.z], [D.x + 2, D.z + 52], [D.x - 5, D.z + 40]] : [[port.start, port.z], step, [at.x, at.z]] }; }, havens = PORTS.map(dress);
// rain: short streaks round the camera, only while a storm has the sky
const RAIN = 420, rainG = new THREE.BufferGeometry(), drops = Array.from({ length: RAIN }, () => [Math.random(), Math.random(), Math.random()]); rainG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAIN * 6), 3)); const rainM = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: 0xc4d6dc, transparent: true, opacity: 0, depthWrite: false, fog: false })); rainM.frustumCulled = false; rainM.visible = false; scene.add(rainM);
/** Where the ear is: your own on foot or on deck, else aboard your ship, however high the camera stands. Left and right are always the picture's. */
let creakIn = 4;
function listen(dt) {
  const self = feet.on || eyes.C.on, e = camera.matrixWorld.elements, p = self ? camera.position : ship, tight = ship.board || others().some((s) => !s.gone && !s.nobody && Math.hypot(s.x - ship.x, s.z - ship.z) < 45), room = shoreNow().at === 'town' && feet.on ? 'town' : pass.on ? 'sea' : tight && !feet.on ? 'hulls' : Math.hypot(here.port.x - ship.x, here.port.z - ship.z) < TWEAKS.sounds.harbour ? 'harbour' : 'sea'; ear(p.x, self ? p.y : 4, p.z, e[0], e[2], room);
  if (paused || feet.on || ship.moored || ship.gone || cam.dist > 400 || (creakIn -= dt * (0.4 + swellAt(ship.x, ship.z) * 0.5 + Math.abs(ship.speed) * 0.08)) > 0) return; creakIn = TWEAKS.sounds.creak * (0.5 + Math.random()); sound('creak', { x: ship.x + (Math.random() - 0.5) * 14, y: 2, z: ship.z + (Math.random() - 0.5) * 14, vol: 0.8 });
}
/** What there is to hear on land: a town, or a beach where she is being careened. */
function shoreNow() {
  if (war || pass.on || chart.open || raid?.on) return {}; if (strand || ship.moored?.beach) return { at: 'beach', aboard: !feet.on, work: ship.moored?.beach ? 1 : 0.4 }; if (!feet.on && !ship.moored?.fast) return {};
  const by = (id) => { const p = feet.on && ashore.spots.find((q) => q.id === id); return p ? clamp(1.15 - Math.hypot(p.at[0] - feet.x, p.at[1] - feet.z) / 45, 0, 1) : 0; }; const id = here.D.id, n = nationAt(id); return { at: 'town', inside: !feet.on && door === 'tavern', hears: !$('talk').hidden && performance.now() < spoken, folk: isHaven(id) || !n ? 'black' : n === 'danish' ? 'dutch' : n, aboard: !feet.on, big: affairs.bigPort(here.D.id), church: here.D.kind === 'church', near: { tavern: by('keeper'), yard: by('yard'), store: by('store') } };
}
const air = makeAmbience(() => $('sound').checked); onGun((loud, wait) => air.duck(loud, wait));
/** A storm shuts in: black sky, a short view, and the eye drawn close about the ship. It all opens out again as it passes. */
let murk = 0, hourClock = TWEAKS.hours.start, phaseWas = null, airs = false, airT = null, veer = null, beam = 1, darkBy = null, darkT = 0; const gloom = { dark: 0, warm: 0 }, lamps = makeLamps(scene), nights = () => on.nights && enemy === 'open' && !ATHOME && (!window.FAIR || !!window.NIGHT); const CLEAR = new THREE.Color().setRGB(0.52, 0.74, 0.82), BLACK = new THREE.Color().setRGB(0.030, 0.043, 0.054), GLOW = new THREE.Color().setRGB(0.95, 0.56, 0.36);
function murky(dt) {
  const want = weather.stage === 'blow' ? 1 : weather.stage === 'warn' ? 0.55 * (1 - weather.t / SQUALL.warn) : weather.stage === 'ease' ? 0.45 * weather.t / SQUALL.ease : 0; murk += (want - murk) * Math.min(1, dt / 3); if (murk < 0.002) murk = 0;
  haze.copy(CLEAR).lerp(GLOW, gloom.warm * 0.62 * (1 - gloom.dark * 0.5)).lerp(BLACK, murk); scene.fog.color.copy(haze); seaUniforms.uHazeC.value.copy(haze); seaUniforms.uMurk.value = murk; const lit = flash > 0.55 || (flash > 0.2 && flash < 0.35) ? 1 : 0; sky.material.uniforms.uFlash.value = lit; skylight.intensity = 1.7 * (1 - 0.66 * murk) + lit * 1.5; sun.intensity *= 1 - 0.6 * murk * (1 - lit);
  if (sky.visible) { const far0 = (glass.on ? Math.max(2600, farOff) : farOff) * (1 - 0.3 * gloom.dark), far = far0 + (Math.min(far0, 620) - far0) * murk; scene.fog.near = Math.min(350, far * 0.4) * (1 - 0.55 * murk); scene.fog.far = far; seaUniforms.uFar.value = far; }
  if (!glass.on) camera.fov = eyes.C.on || feet.on ? camera.fov - 9 * murk : 36 - 10 * murk;
}
function rain(dt, gale) {
  const wet = weather.stage === 'blow' ? 1 : weather.stage === 'ease' ? 0.4 : 0; rainM.material.opacity += (wet * 0.6 - rainM.material.opacity) * Math.min(1, dt); rainM.visible = rainM.material.opacity > 0.02 && !raid?.on; if (!rainM.visible) return;
  const p = rainG.attributes.position, d = (wind.from + 180) * rad, R = feet.on || eyes.C.on ? 9 : Math.min(90, cam.dist * 0.7), sx = Math.sin(d) * 0.35, sz = -Math.cos(d) * 0.35, L = R * 0.055, c = camera.position; camera.getWorldDirection(probe); const mx = c.x + probe.x * R, my = c.y + probe.y * R, mz = c.z + probe.z * R;
  drops.forEach((q, i) => { q[1] -= dt * 1.9; if (q[1] < 0) { q[0] = Math.random(); q[1] += 1; q[2] = Math.random(); } const x = mx + (q[0] - 0.5) * 2 * R + sx * (1 - q[1]) * R, y = my + (q[1] - 0.5) * 2 * R, z = mz + (q[2] - 0.5) * 2 * R + sz * (1 - q[1]) * R; p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x - sx * L, y + L, z - sz * L); }); p.needsUpdate = true;
}
const makeGround = () => makeLand(havens.map((h) => h.path), havens.flatMap((h) => h.port.clear.concat(h.D.kind === 'camp' ? [] : [[h.bar.group.position.x, h.bar.group.position.z, 14]]))); let land = makeGround(); scene.add(sea.mesh, sea.ocean, land); let gulls = makeGulls(); scene.add(gulls.group);

// ---- the board: a wooden frame with a chart border, lying on a table
let letters = []; // N, E, S and W on the frame, with the true bearing of each
function board() {
  const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x6b4022 }), inner = new THREE.MeshLambertMaterial({ color: 0xe6d6ac });
  const ink = new THREE.MeshLambertMaterial({ color: 0x2b2118 });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(BOARD * 4.4, BOARD * 4.4), new THREE.MeshLambertMaterial({ color: 0x33231a }));
  table.rotation.x = -Math.PI / 2; table.position.y = -40; g.add(table);
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(100, 1, 9), ink, BOARD / 50); let n = 0; const m = new THREE.Matrix4();
  for (let s = 0; s < 4; s++) {
    const side = new THREE.Group(); side.rotation.y = s * Math.PI / 2; g.add(side);
    const outer = new THREE.Mesh(new THREE.BoxGeometry(BOARD + 200, 56, 62), wood); outer.position.set(0, -14, HALF + 69);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(BOARD + 80, 46, 40), inner); strip.position.set(0, -18, HALF + 19); side.add(outer, strip);
    for (let i = 0; i < BOARD / 200; i++) {
      m.makeRotationY(s * Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(-HALF + 50 + i * 200, 5.1, HALF + 9)); ticks.setMatrixAt(n++, m);
    }
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#f0dfb2'; x.font = '600 96px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['S', 'E', 'N', 'W'][s], 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(58, 58), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    letters.push([label, [180, 90, 0, 270][s]]); g.add(label);
  }
  g.add(ticks); return g;
}
/** Each letter where that point of the compass really is, and the right way up with north at the top. */
function letterFrame(t) { for (const [l, b] of letters) { const a = (b - t) * rad, s = Math.sin(a), c = -Math.cos(a), m = (HALF + 69) / Math.max(Math.abs(s), Math.abs(c)); l.position.set(s * m, 14.5, c * m); l.rotation.set(-Math.PI / 2, 0, t * rad); } }
let frame = board(); letterFrame(0); scene.add(frame);
/** A board of another size: a new frame round it. */
function resize(m) { if (m === BOARD) return; setBoard(m); const on = frame.visible; scene.remove(frame); scrap(frame); letters = []; frame = board(); frame.visible = on; letterFrame(turn); scene.add(frame); }
// ---- sky and haze, seen only from the chase view
const haze = new THREE.Color().setRGB(0.52, 0.74, 0.82); scene.fog = new THREE.Fog(haze, 1e6, 2e6);
const sky = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: seaUniforms.uT, uGale: seaUniforms.uGale, uMurk: seaUniforms.uMurk, uHazeC: seaUniforms.uHazeC, uFlash: { value: 0 }, uDark: { value: 0 }, uWarm: { value: 0 }, uMoon: { value: new THREE.Vector3(0, 1, 0) } },
  vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 d; uniform float uT, uGale, uMurk, uFlash, uDark, uWarm; uniform vec3 uHazeC, uMoon;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g); return mix(mix(hash(i), hash(i + vec2(1, 0)), g.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), g.x), g.y); }
    void main() {
      vec3 n = normalize(d); float h = max(n.y, 0.0);
      vec3 c = mix(uHazeC, vec3(0.07, 0.29, 0.56), smoothstep(0.0, 0.5, h));
      vec2 q = n.xz / (h + 0.12) * 1.6 + uT * 0.004; float k = noise(q) * 0.6 + noise(q * 2.3) * 0.28 + noise(q * 5.1) * 0.12;
      c = mix(c, vec3(0.93, 0.95, 0.92), smoothstep(0.55, 0.60, k) * smoothstep(0.01, 0.10, h) * 0.9); c = mix(c, vec3(0.99, 0.97, 0.91), smoothstep(0.64, 0.68, k) * smoothstep(0.01, 0.10, h));
      c = mix(c, vec3(0.20, 0.27, 0.31) * (0.75 + 0.5 * k), uGale * 0.8 * smoothstep(0.0, 0.12, h));
      c = mix(c, mix(uHazeC, vec3(0.008, 0.012, 0.018), smoothstep(0.0, 0.3, h)) * (0.55 + 0.9 * k), uMurk * 0.96); c += vec3(0.42, 0.48, 0.55) * uFlash * smoothstep(0.25, 0.6, k); // a storm shuts the sky
      if (uDark > 0.01) { float open = (1.0 - uMurk) * (1.0 - uGale) * uDark; vec2 s = vec2(atan(n.x, n.z) * 46.0, h * 62.0), i = floor(s); float r = hash(i + 7.0), a = length(fract(s) - 0.5 - 0.3 * (vec2(hash(i + 3.0), hash(i + 11.0)) - 0.5));
        c += vec3(2.6, 2.8, 3.2) * open * step(0.90, r) * smoothstep(0.13, 0.03, a) * smoothstep(0.05, 0.25, h) * smoothstep(0.56, 0.48, k); float m = distance(n, uMoon); c = mix(c, vec3(3.2, 3.2, 2.8), smoothstep(0.034, 0.031, m) * open); c += vec3(0.5, 0.6, 0.7) * open * pow(max(0.0, 1.0 - m * 1.6), 5.0); }
      gl_FragColor = vec4(c, 1.0); }` })); sky.visible = false; sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
// The new sky: clouds from the painting that skyview.js keeps up to date, with the sun, the stars and the moon behind them.
const oldSky = sky.material, newSky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: Object.assign(oldSky.uniforms, skyUniforms), vertexShader: oldSky.vertexShader,
  fragmentShader: `varying vec3 d; uniform float uT, uGale, uMurk, uFlash, uDark; uniform vec3 uHazeC, uMoon; ${SKY_GLSL}
    float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    void main() { vec3 n = normalize(d); float h = max(n.y, 0.0), s = max(dot(n, uSunD), 0.0); vec3 c = skyAt(n, uHazeC); vec4 k = cloudAt(n);
      c += uSunC * smoothstep(0.99955, 0.99985, s) * 7.0 * (1.0 - k.a) * (1.0 - uSkyDark) * (1.0 - uGale);
      c = mix(c, vec3(0.20, 0.25, 0.29) * (0.55 + 0.9 * k.r + 0.35 * k.g), uGale * 0.85 * smoothstep(0.0, 0.12, h)); c = mix(c, mix(uHazeC, vec3(0.008, 0.012, 0.018), smoothstep(0.0, 0.3, h)) * (0.7 + 1.1 * k.g), uMurk * 0.96); c += vec3(0.42, 0.48, 0.55) * uFlash * smoothstep(0.05, 0.8, k.a);
      if (uDark > 0.01) { float open = (1.0 - uMurk) * (1.0 - uGale) * uDark; vec2 q = vec2(atan(n.x, n.z) * 46.0, h * 62.0), i = floor(q); float r = hash(i + 7.0), a = length(fract(q) - 0.5 - 0.3 * (vec2(hash(i + 3.0), hash(i + 11.0)) - 0.5));
        c += vec3(2.6, 2.8, 3.2) * open * step(0.90, r) * smoothstep(0.13, 0.03, a) * smoothstep(0.05, 0.25, h) * (1.0 - smoothstep(0.0, 0.5, k.a)); float m = distance(n, uMoon); c = mix(c, vec3(3.2, 3.2, 2.8), smoothstep(0.034, 0.031, m) * open * (1.0 - 0.8 * k.a)); c += vec3(0.5, 0.6, 0.7) * open * pow(max(0.0, 1.0 - m * 1.6), 5.0); }
      gl_FragColor = vec4(c, 1.0); }` });
const skyview = makeSkyview(renderer), wakes = makeWakes(renderer), sunSpot = new THREE.Vector3(), sunAt = new THREE.Vector2(); onLook((fresh) => { sky.material = fresh ? newSky : oldSky; skylight.color.setHex(fresh ? 0xcfe6fb : 0xe4f1f2); skylight.groundColor.setHex(fresh ? 0x5c5a4c : 0x4a5a55); });
let slid = [0, 0], blown = 0;
/** What the new look needs done before each picture: the light, a strip of cloud, and the foam. */
function fresher(dt) {
  setWet(true); richUniforms.uRich.value = extras() ? 1 : 0; const U = skyUniforms; U.uSunD.value.copy(seaUniforms.uSun.value); U.uSunC.value.copy(sun.color).multiply(probeC.setRGB(1.0, 0.985, 0.97)); U.uSkyDark.value = gloom.dark; U.uSkyWarm.value = gloom.warm * (1 - gloom.dark); sun.intensity *= 1.34; skylight.intensity *= 0.80;
  blown += dt * wind.now * 1.6; const a = (wind.from + 180) * rad; skyview.step({ sun: U.uSunD.value, x: -Math.sin(a) * blown, z: Math.cos(a) * blown, cover: TWEAKS.look.cover + 0.22 * seaUniforms.uGale.value, shade: extras() ? TWEAKS.look.cloudShade * (1 - gloom.dark) * (1 - murk) : 0 }, dt, PICTURE[picture].rich ? undefined : TWEAKS.look.skyTurns * 2);
  if (glass.on) { wakes.off(); return; } const S = (s) => { const D = typeOf(s); return { x: s.x, z: s.z, heading: s.heading * rad, long: 10 * longOf(s) * scale, wide: 2.7 * D.wide * scale, go: clamp((Math.abs(s.speed) - 0.4) / 7, 0, 1), lean: clamp(-(s.heel ?? 0) / 25, -0.6, 0.6) }; }, l = [ship, hulk, ...fleet.map((f) => f.s), ...others()].filter((s, i, m) => s && !s.nobody && !unseen(s) && !(s.gone > 1.5) && m.indexOf(s) === i).sort((p, q) => away(p) - away(q));
  const off = seaUniforms.uOff.value; wakes.step(l.map(S), ship.x, ship.z, paused ? 0 : dt, time, [off.x - slid[0], off.y - slid[1]]); slid = [off.x, off.y];
}
/** And after it: the finish. */
function present() {
  const rich = PICTURE[picture].rich; camera.updateMatrixWorld(); sunSpot.copy(seaUniforms.uSun.value).multiplyScalar(5000).add(camera.position).project(camera); sunAt.set((sunSpot.x + 1) / 2, (sunSpot.y + 1) / 2); const seen = sky.visible && sunSpot.z < 1 ? clamp(1.6 - Math.max(Math.abs(sunSpot.x), Math.abs(sunSpot.y)), 0, 1) * (1 - murk) * (1 - gloom.dark) : 0;
  look.uniforms.uSunC.value.copy(sun.color); finishing.prepare(renderer, { camera, sunAt, sunOn: seen, reach: feet.on || eyes.C.on ? 0.55 : clamp(cam.dist / 60, 1.1, 5), rich, pools: extras() ? pools : null });
}
const probeC = new THREE.Color();


// ---- the ship, her wake, and streaks that show the wind
layDown(); const ship = newShip(0, 120, 330), orders = { helm: 0, sail: 4 }, OURS = 'Merry Jane', ATHOME = location.hash === '#duel' || location.hash === '#cay', sloop = makeShip();
sloop.group.rotation.order = 'YXZ'; scene.add(sloop.group);
const fx = makeEffects(), hulkShip = makeShip({ paint: [0x4b3a30, 0x3d2f28, 0xa8322a], flag: 0xa8281f }); scene.add(fx.group, hulkShip.group); hulkShip.group.rotation.order = 'YXZ';
const BERTHS = [[-170, -150], [150, -330], [-260, 520], [420, 480]]; let berth = 0, hulk, hulkState;
function tow() { // moor a fresh practice hulk
  const [x, z] = BERTHS[berth++ % BERTHS.length]; hulk = newHulk(x, z, wind.from); hulkState = Object.assign(newShip(x, z, wind.from), { set: 3 }); hulk.name = 'Hulk'; hulkShip.mend(); hulkShip.group.visible = true;
}
let enemy = 'hulk', fights = 0; // 'open', the living sea; 'sloop', one pirate; // what the player has chosen to fight: a pirate sloop, or the hulk that only sits there
function nextEnemy() {
  closeAsk(); setOrder('follow', true); fought = before = null; mateShells = []; prey = null; fleet.forEach((f) => { f.s.mind.shots = 0; });
  theirs = []; $('over').hidden = true; ship.board = null; showBoard(); if (cam.was) { Object.assign(cam, cam.was); cam.was = null; } if (enemy === 'hulk') tow(); else if (enemy === 'sloop') {
    const p = meetingPlace(ship, shore, wind.from, HALF - 70, env.rng), to = Math.atan2(ship.x - p.x, p.z - ship.z) / rad, reach = [90, -90].map((k) => wrap360(wind.from + k)).sort((a, b) => Math.abs(wrap180(a - to)) - Math.abs(wrap180(b - to)))[0];
    hulk = hulkState = newFoe(p.x, p.z, reach, fights++); hulk.mind.calm = true; hulk.speed = 4; hulkShip.mend(); hulkShip.group.visible = true; foeWake.trail.length = 0;
  }
  if (enemy === 'open') { newSea(); hunt(); } else { clearSea(); hulk.known = 3; bare = 0; hoist(); } nameHer();
}
let raid = null; // the night raid is made the first time it is wanted
const affairs = makeAffairs({ get ship() { return ship; }, get purse() { return purse; }, get fleet() { return fleet; }, get hulk() { return hulk; }, get here() { return here; }, get havens() { return havens; }, get env() { return env; }, get enemy() { return enemy; }, get day() { return chart.v.day; }, get chart() { return chart; }, get wind() { return wind; }, get harbours() { return harbours; }, get colours() { return colours; }, get chosen() { return colours; }, slipFort: (F, l) => slipFort(F, l), friends: () => call(FRIENDS, 'warn', 5), get ease() { return EASE[$('skill').value]; }, get time() { return time; }, get asking() { return !!asked; }, get talking() { return sayLeft > 0 || !!chart.open; }, get chatting() { return chat.length > 0; }, get near() { return feet.near?.id; }, get prizes() { return prizes; }, get ashore() { return feet.on; }, get busy() { return !!bout || !!war || pass.on || chart.open || paused || !!raid?.on; }, seaOf: (id) => { const p = placeOf(id); return chartAt(p.lat, p.lon); }, deckDuel: (...a) => deckDuel(...a), deposed: (...a) => deposed(...a), scene, shore, height, sound,
  others: () => others(), put: (s) => put(s), call: (...a) => call(...a), ask: (...a) => ask(...a), speak: (...a) => speak(...a), hush: () => hush(), march: (o, then) => march(o, then), redraw() { if (coast && !pass.on) { scene.remove(coast.group); coast = null; } }, volley: (a, b) => volley(a, b), beside: () => near(), foeAway: () => foeAway(), bank: (g, n, v) => cargo.bank(purse, g, n, v), berthFor: (s) => berthFor(s), leave: (f) => leave(f), paintOf, meet: (far) => meetingPlace(ship, shore, wind.from, HALF - 200, env.rng, far) ?? { x: ship.x + 500, z: ship.z }, reach: () => wrap360(wind.from + (env.rng() < 0.5 ? 95 : -95)), bare() { bare = 20; hoist(); }, pay(n) { purse.silver = Math.max(0, purse.silver - n); sound('coin'); showMine(); }, save() { saveIn = Math.min(saveIn, 2); }, hardSave() { me ??= { id: store.newId(), name: aName() }; captains.keep(portrait()); },
  remove(s) { if (s === hulk) { hulk = hulkState = nobody(); hulkShip.group.visible = false; nameHer(); } else { const v = traffic.find((q) => q.s === s); if (v) drop(v); } }, focusOn(s) { const v = traffic.find((q) => q.s === s); if (v) focus(v); }, followHim() { if (feet.on) goAshore(false); openChart(); if (chart.open) chart.follow(); }, afterCapture: (...a) => afterCapture(...a), tieUpAt(id) { fleet.filter((f) => f.ally).forEach(() => {}); clearSea(); setChase(false); atNassau(id); nextEnemy(); setFollow(true); },
  raid(say, after) { raid ??= makeRaid({ renderer, view, finish: finishing, swords: () => swords, arm: lentArm, rng: env.rng, over(won, silver, quit) { size(); view.focus?.(); raid.then(won, silver, quit); } }); raid.then = after; closeGlass(); setChase(false); raid.open(say); } });
const mine = () => fleet.filter((f) => !f.ally); // your own ships: not the friend who sails with you for a while
const nameHer = () => { const k = hulk.known ?? 0, n = hulk.nobody || !hulk.name ? '' : spy.title(hulk); $('tname').textContent = n; $('tkind').textContent = !n ? '' : k >= 3 ? callIt(hulk) : FLAGS[shown(hulk)].name; $('tagname').textContent = n; };
tow();
for (const h of havens) { h.ropes = makeRopes(h.port); scene.add(h.ropes.group); } let here = havens[0], { port, bar, ropes } = here; const probe = new THREE.Vector3(); const boarders = makeBoarders(sloop, hulkShip); scene.add(boarders.group);
// the arcs where each broadside will fall
const arcs = [-1, 1].map((side) => {
  const p = [], c = [], N = 14, R = 8; for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const a = (-12 + 24 * (i + u) / N) * rad, q = 0.03 + 0.97 * (j + v) / R; p.push(side * Math.cos(a) * q, 0, -Math.sin(a) * q); c.push(1, 0.86, 0.5, (0.34 - 0.2 * q) * (i + u === 0 || i + u === N ? 1.6 : 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.userData.side = side; scene.add(m); return m;
});
const TR = 100;
function makeWake() {
  const trail = [], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TR * 15), 3)); g.setAttribute('foam', new THREE.BufferAttribute(new Float32Array(TR * 15), 3));
  g.setIndex(Array.from({ length: TR - 1 }, (_, i) => Array.from({ length: 4 }, (_, k) => { const a = i * 5 + k, b = a + 5; return [a, a + 1, b, a + 1, b + 1, b]; })).flat(2));
  const mesh = new THREE.Mesh(g, wakeM); mesh.frustumCulled = false; scene.add(mesh); let gap = 0;
  const bow = (q) => { const s = Math.sin(q.heading * rad), c = Math.cos(q.heading * rad); return { x: q.x + s * 10 * longOf(q) * scale, z: q.z - c * 10 * longOf(q) * scale, s, c, v: Math.max(0, q.speed), w: scale * typeOf(q).wide, age: 0 }; };
  return { trail, mesh,
    step(q, dt) { gap -= dt; if (gap <= 0) { gap = 0.11; trail.unshift(bow(q)); if (trail.length > TR - 1) trail.pop(); } for (const t of trail) t.age += dt; },
    draw(q) {
      const wp = g.attributes.position, wf = g.attributes.foam, live = [bow(q), ...trail];
      for (let i = 0; i < TR; i++) {
        const t = live[Math.min(i, live.length - 1)], r = (3.9 * (1 - Math.exp(-t.age * 2.4)) + t.age * 1.0 + 0.2) * t.w, z = i < live.length ? clamp((t.v - 0.5) / 7, 0, 1) : 0;
        for (let k = 0; k < 5; k++) { const e = k / 2 - 1, x = t.x + t.c * r * e, y = t.z + t.s * r * e; wp.setXYZ(i * 5 + k, x, heightAt(x, y) + 0.3, y); wf.setXYZ(i * 5 + k, e, t.age, z); }
      }
      wp.needsUpdate = wf.needsUpdate = true;
    } };
}
const wakeM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: 'attribute vec3 foam; varying vec3 f; varying vec2 p; void main() { f = foam; p = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 f; varying vec2 p;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g); return mix(mix(hash(i), hash(i + vec2(1, 0)), g.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), g.x), g.y); }
    void main() { // f.x across the wake, f.y its age, f.z how hard she was driving
      float a = abs(f.x), old = f.y / 11.0, n = noise(p * 0.5), s = (noise(vec2(f.x * 7.0, f.y * 1.1) + n * 0.7) - 0.5);
      float edge = smoothstep(0.66, 0.80, a + (n - 0.5) * 0.22) * (1.0 - smoothstep(0.93, 1.0, a + (n - 0.5) * 0.1));
      float streak = 1.0 - smoothstep(0.03, 0.11 * (1.0 - old) + 0.03, abs(s));
      float churn = step(0.52, noise(p * 1.1)) * (1.0 - smoothstep(0.0, 0.22, old)) * (1.0 - smoothstep(0.35, 0.6, a));
      float white = max(max(edge * step(0.30 + old * 0.4, noise(p * 0.7 + 9.0)), streak * step(old * 0.75, n)), churn);
      float fade = f.z * (1.0 - old) * smoothstep(1.02, 0.9, a);
      vec3 c = mix(vec3(0.045, 0.36, 0.45), vec3(0.80, 0.95, 0.94), white);
      gl_FragColor = vec4(c, clamp(fade * mix(0.5, 1.5, white), 0.0, 0.95)); }` });
const wake = makeWake(); let foeWake = makeWake();
const ST = 90, streaks = Array.from({ length: ST }, () => ({ x: 0, z: 0, life: 9, max: 1, v: 1 })), stG = new THREE.BufferGeometry();
stG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ST * 6), 3)); stG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ST * 8), 4));
const stM = new THREE.LineSegments(stG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); stM.frustumCulled = false; scene.add(stM);

// ---- camera: drag to pan, wheel or pinch to zoom, right-drag or twist to turn
let theirs = []; let turn = 0; /* true bearing = bearing on the board + turn */ const cam = { x: 0, z: 120, dist: 140, goal: 140, az: 20, pitch: 0, follow: true, chase: false, look: 0, tilt: 0, lean: 0, back: null };
const MIN = 48, MAX = 9000, topmost = () => MAX * Math.max(1, BOARD / 3200); // how near and how far off you can look from
const pitchNow = () => clamp(40 + 24 * Math.log(cam.dist / MIN) / Math.log(MAX / MIN) + cam.pitch, 14, 86) * rad;
function placeCamera() {
  if (cam.chase) { // astern of the ship, turning with her
    const p = clamp((pass.on ? 8 : 15) + (cam.dist - 40) * 0.06 + cam.tilt, pass.on ? 3 : 5, 75) * rad, a = cam.az * rad, r = cam.dist * Math.cos(p);
    camera.position.set(cam.x - Math.sin(a) * r, 9 + cam.dist * Math.sin(p), cam.z + Math.cos(a) * r);
    camera.lookAt(cam.x, pass.on ? 10 + cam.dist * 0.07 : 9 - cam.dist * 0.07, cam.z); /* on passage the horizon is in the picture */ camera.updateMatrixWorld(); return;
  }
  const p = pitchNow(), a = cam.az * rad, r = cam.dist * Math.cos(p);
  camera.position.set(cam.x - Math.sin(a) * r, cam.dist * Math.sin(p) + 3, cam.z + Math.cos(a) * r);
  camera.lookAt(cam.x, 3, cam.z); camera.updateMatrixWorld();
}
const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function seaPoint(px, py) {
  ray.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), camera);
  const v = ray.ray.intersectPlane(flat, new THREE.Vector3());
  return v && v.distanceTo(camera.position) < cam.dist * 6 ? v : null;
}
const limit = () => { cam.x = clamp(cam.x, -HALF, HALF); cam.z = clamp(cam.z, -HALF, HALF); };
function setChase(on) {
  if (on === cam.chase || (pass.on && !on)) return; cam.chase = on; $('chase').setAttribute('aria-pressed', on);
  if (on) { cam.back = { goal: cam.goal, az: cam.az }; cam.goal = cam.dist = 88; cam.look = cam.tilt = 0; cam.az = ship.heading; cam.x = ship.x; cam.z = ship.z; setFollow(true); }
  else { cam.goal = cam.dist = cam.back.goal; cam.az = cam.back.az; }
  scenery(on);
}
function scenery(on) { // sky and open sea in place of the table
  sky.visible = sea.ocean.visible = on; frame.visible = !on; scene.background.set(on ? 0x9cc8d6 : 0x2a1d15);
  const far = glass.on ? Math.max(2600, farOff) : farOff; scene.fog.near = on ? Math.min(350, far * 0.4) : 1e6; scene.fog.far = on ? far : 2e6; seaUniforms.uFar.value = far; seaUniforms.uHaze.value = look.uniforms.uHaze.value = on ? 1 : 0;
}
let farOff = 2600; const zoomed = (d) => clamp(d, cam.chase ? 40 : MIN, cam.chase ? (pass.on ? 320 : 200) : topmost());
/** Tilt the view low enough and you look past the edge of the board: then there is sky and open sea there, as in chase view. */
function horizon() { const low = cam.dist < (sky.visible ? 560 : 520) && pitchNow() < (sky.visible ? 32 : 30) * rad; /* from higher up it is a map on a table, and looks like one */ if (!cam.chase && low !== sky.visible) scenery(low); }
function setFollow(on) { cam.follow = on; $('find').setAttribute('aria-pressed', on); }
function drag(ax, ay, bx, by) {
  const a = seaPoint(ax, ay), b = seaPoint(bx, by); if (!a || !b) return;
  cam.x += a.x - b.x; cam.z += a.z - b.z; limit(); setFollow(false); placeCamera();
}
function zoom(f, px, py) {
  const was = cam.dist, before = !cam.follow && px !== undefined ? seaPoint(px, py) : null;
  cam.goal = cam.dist = zoomed(was * f); placeCamera();
  const after = before && seaPoint(px, py);
  if (after) { cam.x += before.x - after.x; cam.z += before.z - after.z; limit(); placeCamera(); }
}
const touch = new Map();
view.addEventListener('pointerdown', (e) => { if (raid?.on) return; view.setPointerCapture(e.pointerId); touch.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, turn: e.button === 2 || e.shiftKey }); });
view.addEventListener('pointermove', (e) => {
  const p = touch.get(e.pointerId); if (!p) return;
  if (touch.size === 2) {
    const q = [...touch].find(([id]) => id !== e.pointerId)[1];
    const d0 = Math.hypot(p.x - q.x, p.y - q.y), d1 = Math.hypot(e.clientX - q.x, e.clientY - q.y);
    const t = Math.atan2(e.clientY - q.y, e.clientX - q.x) - Math.atan2(p.y - q.y, p.x - q.x);
    if (cam.chase) cam.look = wrap180(cam.look - wrap180(t / rad)); else cam.az -= wrap180(t / rad); if (d1 > 10) zoom(d0 / d1, (e.clientX + q.x) / 2, (e.clientY + q.y) / 2);
    if (!cam.follow) drag((p.x + q.x) / 2, (p.y + q.y) / 2, (e.clientX + q.x) / 2, (e.clientY + q.y) / 2);
  } else if (feet.on) { if (document.pointerLockElement !== view) ashore.look((p.x - e.clientX) * -0.25, (p.y - e.clientY) * -0.2); }
  else if (eyes.C.on) { if (document.pointerLockElement !== view) eyes.look((p.x - e.clientX) * -0.2, (p.y - e.clientY) * -0.16); }
  else if (cam.chase) { cam.look = wrap180(cam.look + (e.clientX - p.x) * 0.35); cam.tilt = clamp(cam.tilt + (e.clientY - p.y) * 0.2, -10, 60); }
  else if (p.turn) { cam.az += (e.clientX - p.x) * 0.35; cam.pitch = clamp(cam.pitch + (e.clientY - p.y) * 0.2, -45, 55); }
  else if (touch.size === 1 && (p.moved || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 4)) { p.moved = true; drag(p.x, p.y, e.clientX, e.clientY); }
  else return;
  p.x = e.clientX; p.y = e.clientY;
});
view.addEventListener('pointerup', (e) => { const p = touch.get(e.pointerId), was = !$('flagc').hidden; closeFlags(); if (!was && p && e.button === 0 && touch.size === 1 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 5 && overFlag(e.clientX, e.clientY)) openFlags(e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, (e) => touch.delete(e.pointerId));
view.addEventListener('contextmenu', (e) => e.preventDefault());
/** Is there something under the pointer that can scroll that way? Then the trackpad is for that, and not for the view. */
const scrolls = (e) => { if (e.ctrlKey) return false; for (let n = e.target; n instanceof Element && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return true; return false; };
addEventListener('wheel', (e) => { if (scrolls(e)) return; e.preventDefault(); if (e.target === view && !raid?.on) zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY); }, { passive: false });
const nearer = (f) => { cam.goal = zoomed(cam.goal * f); }; $('find').onclick = () => { openMenu(false); setChase(false); setFollow(true); }; $('chase').onclick = () => { openMenu(false); setChase(!cam.chase); };
$('whole').onclick = () => { openMenu(false); setChase(false); setFollow(false); { const up = BOARD > 3200 ? BOARD * 0.012 : -60; /* a big board is seen from higher up, so look a little farther north */ cam.x = up * Math.sin(-turn * rad); cam.z = -up * Math.cos(turn * rad); } cam.pitch = 0; cam.az = -turn; cam.goal = (innerWidth < innerHeight ? 9000 : 5500) * BOARD / 3200 * (BOARD > 3200 ? 1.08 : 1); };

// ---- the wheel: an analogue helm that stays where you put it
/* Safari tells of a pinch on the trackpad in its own way */ let pinched = 1; for (const k of ['gesturestart', 'gesturechange', 'gestureend']) addEventListener(k, (e) => { if (scrolls(e)) return; e.preventDefault(); if (k === 'gesturestart') pinched = 1; if (k === 'gesturechange' && e.scale > 0) { if (e.target === view && !raid?.on) zoom(pinched / e.scale, e.clientX, e.clientY); pinched = e.scale; } }, { passive: false });
/* the browser may take the picture away when the graphics card is short of room, and give it back later */ view.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('lostpic').hidden = false; lostPic = true; }); view.addEventListener('webglcontextrestored', () => { $('lostpic').hidden = true; lostPic = false; });
let lostPic = false; $('lostpicb').onclick = () => { if (canSave()) keepMe(); location.reload(); };
const wheel = $('wheel'), FULL = 150; let grip = null; const keys = new Set();
function setHelm(v) {
  orders.helm = clamp(Math.abs(v) < 0.025 ? 0 : v, -1, 1);
  $('spokes').style.transform = `rotate(${orders.helm * FULL}deg)`;
  const n = Math.round(Math.abs(orders.helm) * 100), t = n ? `${n}% ${orders.helm < 0 ? 'port' : 'starboard'}` : 'Midships';
  wheel.setAttribute('aria-valuenow', Math.round(orders.helm * 100)); wheel.setAttribute('aria-valuetext', t);
}
const gripAngle = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) / rad; };
wheel.addEventListener('pointerdown', (e) => { wheel.setPointerCapture(e.pointerId); grip = { id: e.pointerId, last: gripAngle(e), turn: orders.helm * FULL }; });
wheel.addEventListener('pointermove', (e) => { if (grip?.id !== e.pointerId) return; const a = gripAngle(e); grip.turn = clamp(grip.turn + wrap180(a - grip.last), -FULL, FULL); grip.last = a; setHelm(grip.turn / FULL); });
for (const n of ['pointerup', 'pointercancel']) wheel.addEventListener(n, () => { grip = null; });
wheel.addEventListener('dblclick', () => { grip = null; setHelm(0); });

// ---- sails and wind settings
const sailBtns = [4, 3, 2, 1, 0].map((i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = SAILS[i].name; b.onclick = () => setSail(i); $('lever').append(b); return [i, b]; });
function setSail(i) { if (i > 0 && ship.board) return; if (i > 0 && (ship.moored || ship.off)) { call(ship.moored?.hook ? 'We are at anchor, Captain. Weigh first. (V)' : ship.moored ? 'Cast off before making sail.' : 'Hold on: still hauling her clear.', 'warn', 2.5); i = 0; } orders.sail = clamp(i, 0, maxSail(ship.rig)); for (const [n, b] of sailBtns) b.setAttribute('aria-pressed', n === orders.sail); }
const windWord = (w) => (w < 7 ? 'Light' : w < 11 ? 'Gentle' : w < 17 ? 'Moderate' : w < 22 ? 'Fresh' : w < 28 ? 'Strong' : w < 34 ? 'Near gale' : w < 41 ? 'Gale' : 'Strong gale');
$('wstr').oninput = (e) => { wind.strength = +e.target.value; settleSea(wind.strength); $('wstrt').textContent = `${windWord(wind.strength)}, ${wind.strength} kn`; };
$('wdir').oninput = (e) => { wind.set = +e.target.value; $('wdirt').textContent = compass(wind.set); };
const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const compass = (d) => POINTS[Math.round(wrap360(d + turn) / 22.5) % 16], points = (d) => wordOf(wrap360(d + turn)); // d: a bearing on the board
let help = false; const showHelp = () => { $('help').hidden = !help; $('helpb').setAttribute('aria-expanded', help); };
$('helpb').onclick = () => { help = !help; showHelp(); if (paused) openMenu(false); if (help) $('helpq').focus(); }; guideSearch($('helpq'), $('helpl'), $('helpn'));

addEventListener('keydown', (e) => {
  if (wardrobe.open) { if (e.key === 'Escape') wardrobe.close(); return; }
  if (e.key === 'Escape' && starting && !$('loadp').hidden) return showLoad(false); if (e.key === 'Escape' && starting) return $('sback').hidden ? undefined : openStart(false); if (e.key === 'Escape' && paused) return openMenu(false); if (shipCards.open) { if (e.key === 'Escape') shipCards.close(); return; } if (e.key === 'Escape' && !$('flagc').hidden) return closeFlags(); if (e.key === 'Escape' && glass.on) return closeGlass();
  if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (raid?.on || paused) return; if (chart.open) return chart.key(e, true);
  if (e.key === 'Escape' && !cards.C.open && !regatta.on) { if (e.repeat) return; if (help) { help = false; return showHelp(); } if (chat.length) return hush(); return openMenu(true); } /* Escape shuts whatever is open; with nothing open it brings up the menu */
  const raw = e.key.toLowerCase(), k = cards.C.open ? raw : readKey(e, regatta.on ? 'race' : bout || ship.board || eyes.C.on ? 'fight' : feet.on ? 'shore' : 'sea'); if (regatta.on) return raceKey(k, e); if (k === 'z') { if (!e.repeat) { if (glass.on) closeGlass(); else openGlass(true); } return; } if (k === 'm' && !e.repeat && !feet.on && !cards.C.open && !bout) return openChart(); if (pass.on) return passKey(k, e); if (cards.C.open) { cards.key(e); return; } if (bout) { if (k === ' ' || /^arrow/.test(k)) e.preventDefault(); if (!e.repeat) { if (k === 'v') otherView(); else swords.key(k); } return; } if (feet.on) { keys.add(k); if (/^arrow/.test(k) || k === ' ') e.preventDefault(); if (e.repeat) return; if (k === 'e') useSpot(); else if (k === 'v') feet.eyes = !feet.eyes; else if (chat[raw - 1]) chat[raw - 1][1](); return; } if (ship.board && k === 'v' && !e.repeat) return $('eyes').click(); if (eyes.C.on) { keys.add(k); if (/^arrow/.test(k)) e.preventDefault(); if (!e.repeat && SWORD[k] && !eyes.bout && !ship.board.bout) return void eyes.swing(SWORD[k]); } if (ship.board?.bout || eyes.bout) { if (k === ' ' || /^arrow/.test(k)) e.preventDefault(); if (!e.repeat) { swords.key(k); if ('123'.includes(k)) giveOrder(Object.keys(ORDERS)[k - 1]); } return; } if (ship.board) { if (k === '4') $('dare').click(); if (!e.repeat && '123'.includes(k)) giveOrder(Object.keys(ORDERS)[k - 1]); if (k === 'x') $('loose').click(); return; } keys.add(k);
  if (ship.moored?.fast && !asked && !e.repeat) { if (chat.length) { if (e.key === 'Escape') return hush(); if (chat[raw - 1]) return void chat[raw - 1][1](); } else if (raw >= '1' && raw <= '9') { if (doors().length) return enter(raw - 1); } }
  if (/^arrow/.test(k)) e.preventDefault(); if (e.repeat) return; if (asked && asked[raw - 1]) { if (performance.now() - askedAt > 1200) $('pways').children[raw - 1].click(); return; } // the same keys give boarding orders, so a late order must not settle her fate
  if (k === 'arrowup' || k === 'w') setSail(orders.sail + 1); else if (k === 'arrowdown' || k === 's') setSail(orders.sail - 1);
  else if ('567'.includes(k)) setOrder(Object.keys(ORDER)[k - 5]); else if (k === 'x') setHelm(0); else if (k === 'f') $('find').click(); else if (k === 'c') $('chase').click(); else if (k === 'g') $('gunsb').click(); else if (k === 'l') douse(); else if (k === 'q') broadside(-1); else if (k === 'e') broadside(1); else if ('1234'.includes(k)) load(-1, KINDS[k - 1]); else if ('890p'.includes(k)) load(1, KINDS['890p'.indexOf(k)]); else if (k === 'o') sayMistake(); else if (k === 'r') rumKey(); else if (k === 'v') anchorKey(); else if (k === 'b') $('grapple').click(); else if (k === 'h') $('plug').click(); else if (k === 'j') { if (affairs.near()) affairs.besiege(); else openLedger(true); } else if (k === 'k') { if (ship.moored?.beach) $('beach').click(); else if (!on.careen) call('The crew see to that now, Captain.', 'warn', 2.5); else if (ship.moored) call('Cast off first, Captain.', 'warn', 2.5); else if (!guide) askGuide(); else if (site || !worthIt(ship)) $('beach').click(); else setGuide(false); } else if (k === 'n') travel(); else if (k === 't') $(ship.moored?.hook ? 'rowb' : ship.moored ? 'castoff' : 'tieup').click(); else if (k === '+' || k === '=') nearer(1 / 1.6); else if (k === '-') nearer(1.6);
});
addEventListener('keyup', (e) => { if (readKey(e, 'sea') === 'z' && glass.held) closeGlass(); for (const k of letGo(e)) keys.delete(k); chart.key(e, false); }); addEventListener('blur', () => { keys.clear(); if (glass.held) closeGlass(); });

// ---- heavy weather: calls from the mate, damage and repairs
const env = { gust: 0, slope: 0, crew: 1, rng: mulberry(Date.now() | 0) }; let sayLeft = 0, quiet = true;
$('crew').onchange = (e) => { env.crew = +e.target.value; drill = [15, 40, 85][env.crew]; }; let drill = 40;
function call(text, tone, secs = 3.5) { $('say').textContent = text; $('say').dataset.tone = tone; $('say').hidden = false; sayLeft = secs; }
function happen(e) {
  if (quiet) return;
  if (e.type === 'say') call(e.text, e.tone);
  if (e.type === 'dice' && !e.held) { call(e.text, 'bad', 5); shake = 1; setSail(orders.sail); } // the roll itself stays hidden
  if (e.type === 'danger') call(`${e.kind === 'round' ? 'Rounding up!' : 'Broaching!'} Hard ${e.helm < 0 ? 'to port' : 'to starboard'}!`, 'bad', e.limit);
}
$('mend').onclick = () => { const no = startRepair(ship); if (no) call(no, 'warn'); };
const foeAway = () => { let d = 1e9; if (enemy !== 'hulk') for (const s of others()) if (!(s.gone || s.comrade || s.away || s.taken || s.struck || !s.mind || s.mind.calm || (s.mind.trader && !s.mind.bold))) d = Math.min(d, Math.hypot(s.x - ship.x, s.z - ship.z)); return d; }; // a frightened trader is no danger
// ---- your own anchor
function anchorKey() { if (skiff) return; if (ship.moored?.hook) { if (getAway(ship)) call('Up anchor! Heave round, lads!', 'good', 3); return showHook(); } if (pass.on) return; const no = affairs.siege ? 'Not under the guns of a fort, Captain!' : cantHook(ship, shore, foeAway()); if (no) return call(no, 'warn', 3); letGoHook(ship, orders); setSail(0); setHelm(0); showGuns(); sound('splash', { x: ship.x, y: 0, z: ship.z }); call('Let go the anchor!', 'good', 3); if (ship.hull < HULL.stopped - 0.5) startPlug(ship, foeAway()); showHook(); }
$('hookb').onclick = $('weighb').onclick = anchorKey; $('scrubb').onclick = () => { const was = ship.moored?.hook?.scrub, no = startScrub(ship); call(no ?? (was ? 'Leave the scraping! Set her upright!' : 'Shift the guns to one side, and heel her over! Scrapers into the boats!'), no ? 'warn' : 'good', 4); showHook(); };
$('cutb').onclick = () => { if (skiff || !getAway(ship, true)) return; const c = Math.min(purse.silver, TWEAKS.anchor.cable); purse.silver -= c; call(`Cut the cable! That is an anchor lost${c ? `, and ${c} silver for another` : ''}.`, 'warn', 4); showHook(); };
// ---- at anchor off a town: the boat takes you in, and brings you off again. Ashore it is all as if she lay at the jetty; moored.road says that she does not
let skiff = null; // the boat on its way: { t, home }. home: coming back to the ship
const offTown = () => !isDeep(seaId) && enemy === 'open' && !affairs.siege && Math.hypot(ship.x - port.berth.x, ship.z - port.berth.z) < TWEAKS.harbour.row.far, canRow = () => !!ship.moored?.hook && ship.moored.hook.up === null && !skiff && offTown();
function rowIn() {
  if (!canRow()) return; const go = () => { if (!canRow()) return; closeAsk(); ship.moored.hook.scrub = null; skiff = { t: 0, home: false }; call('Lower the boat! Give way together!', 'good', 3); sound('splash', { x: ship.x, y: 0, z: ship.z }); showHook(); }, no = affairs.closed(); if (!no) return go(); if (affairs.falsely(go)) return; call(no, 'warn');
}
/** Back to the ship, which has not moved. Whoever signed on comes too. */
function rowOff() {
  const pals = Math.min(T.friends ?? 0, roomAll(line())); T.friends = 0; ship.repair = null; ship.moored = { fast: false, t: 0, hook: { up: null, slip: false, scrub: null, been: here.D.id } }; skiff = { t: 0, home: true }; if (ship.hull < HULL.stopped - 0.5) startPlug(ship, foeAway());
  if (purse.plunder >= PRIZE.mutter) { ship.morale = Math.max(0, ship.morale - 5); call('Back aboard. But the crew are muttering about their shares.', 'warn', 4); } else if (!pals) call('Back aboard. She is still at anchor, Captain.', 'good'); if (pals) { const w = whither(sendAboard(line(), pals)); affairs.took(here.D.id, pals); call(`${pals} more ${pals === 1 ? 'comes' : 'come'} off with you in the boat: friends of the men you signed${w}.`, 'good', 7); } showGuns(); showHook();
}
function rowStep(dt) {
  if (!skiff) return; const R = TWEAKS.harbour.row, h = ship.heading * rad, to = { x: port.berth.x + 4, z: port.berth.z }, out = 3 * typeOf(ship).wide + 3, k = (to.x - ship.x) * Math.cos(h) + (to.z - ship.z) * Math.sin(h) < 0 ? -out : out, side = { x: ship.x + Math.cos(h) * k, z: ship.z + Math.sin(h) * k }; /* from whichever side looks towards the town */ if (!ship.moored?.hook || ship.gone) { skiff = null; boats.row(null); $('dip').dataset.on = false; return; }
  skiff.t += dt; const left = R.secs - skiff.t, all = Math.hypot(to.x - side.x, to.z - side.z); if (skiff.home) { $('dip').dataset.on = skiff.t < 0.2; boats.row(side, to, Math.max(0, Math.min(left * R.speed, all)), dt); } else { $('dip').dataset.on = left < 0.5; boats.row(side, to, Math.min(skiff.t * R.speed, all), dt); }
  if (left > 0) return; const been = ship.moored.hook.been === here.D.id; boats.row(null); if (skiff.home) { skiff = null; return showHook(); }
  skiff = null; ship.moored = { fast: true, t: 9, fastAt: 1, heading: ship.heading, way: [], road: true }; ship.plug = false; setHelm(0); setSail(0); tied = been; /* the same visit: the town has not changed since you left it */ $('dip').dataset.on = false; showGuns(); showHook(); call(`The boat is alongside the jetty at ${here.D.name}.`, 'good', 4);
}
$('rowb').onclick = rowIn;
function lieAtAnchor(dt) { for (const e of stepHook(ship, wind.from, env, dt)) { if (e.type === 'away') { setSail(1); call(e.slip ? 'The cable is cut! She is free!' : 'Anchor’s aweigh! Make sail when you like, Captain.', 'good', 3); showHook(); } else happen(e); } }
const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 6), new THREE.MeshBasicMaterial({ color: 0x4a3a26 })); cable.visible = false; scene.add(cable); const cableUp = new THREE.Vector3(0, 1, 0);
function showHook() {
  const H = ship.moored?.hook; $('hookc').hidden = !H; cable.visible = !!ship.moored?.road || (!!H && !(H.up !== null && H.slip)); $('rowr').hidden = !canRow(); if (!H) return; const C = H.scrub, away = H.up !== null; $('hookt').textContent = away ? (H.slip ? 'Cutting the cable' : 'Weighing anchor') : C ? 'Heeled over, scraping' : 'At anchor';
  $('hookw').textContent = away ? 'She will be free in a moment.' : C ? `${Math.round(scrubbed(C) * 100)}% done. The guns are not ready while she is heeled.` : `Nobody will trouble us here.${ship.plug ? ` The hands are mending her hull: ${Math.round(ship.hull)}%, and 75% is the best they can do.` : ''}${dirty(ship) ? ' There is weed at her waterline that we could clean off.' : ''}`;
  $('scrubb').textContent = C ? 'Stop scraping' : 'Clean the waterline'; $('scrubb').hidden = away || (!C && !dirty(ship)); $('weighb').hidden = away; $('cutb').hidden = away && H.slip;
}
$('plug').onclick = () => { if ($('damage').hidden || $('plug').hidden) return; if (ship.plug) { ship.plug = false; return call('Leave the hull! Back to your stations!', 'warn', 2.5); } const no = startPlug(ship, foeAway()); call(no ?? 'Hands to the hull! Plug those holes!', no ? 'warn' : 'good', 3); };
// ---- careening
const camp = makeCamp(height); scene.add(camp.group); let site = null, siteWait = 0, guide = false, offered = null;
const findSands = () => beaches(AROUND, shore, beach, havens.map((h) => h.port)); let sands = findSands(); // the compass points to the nearest; nothing marks them on the shore
const nearSand = () => { let b = null; for (const q of sands) { const d = Math.hypot(q.x - ship.x, q.z - ship.z); if (!b || d < b.d) b = { ...q, d, to: Math.atan2(q.x - ship.x, ship.z - q.z) / rad }; } if (b) b.lies = compass(b.to); return b; };
const SAND = 400; // metres: near enough to a beach to talk about careening
/** The careening card comes up only when asked for, and only near a beach. */
function askGuide() { if (guide) return setGuide(false); const n = nearSand(); if (site || (n && n.d < SAND)) return setGuide(true); call(n ? `No beach near enough, Captain. The nearest is ${n.d < 950 ? `${Math.round(n.d / 10) * 10} metres` : `${(n.d / 1000).toFixed(1)} km`} ${n.lies}.` : 'No sandy beach on this shore, Captain.', 'warn', 4); }
function setGuide(on) { guide = on; document.body.classList.toggle('careen', on); $('careenb').setAttribute('aria-pressed', on); beachCard(); }
$('careenb').onclick = () => { openMenu(false); if (ship.moored?.beach) return $('beach').click(); if (ship.moored) return call('Cast off first, Captain.', 'warn', 2.5); askGuide(); };
$('beach').onclick = () => {
  const C = ship.moored?.beach; if (C) { if (C.stage === 'work') { C.leave = !C.leave || finished(C); call(C.leave ? 'We float her on the next high water.' : 'Back to work, then!', 'warn', 3); } return; } if (ship.moored || ship.off || ship.ground || ship.gone || ship.struck) return call('Not now, Captain.', 'warn', 2);
  const no = cantBeach(ship, site, foeAway(), tideClock); if (no) return call(no, 'warn', 4); setGuide(false); beachHer(ship, site, orders); ship.moored.beach.visit = 1e9; // nobody hunts you here until the game has a price on your head
  fastTide = false; setHelm(0); setSail(0); showGuns(); if (cam.chase) setChase(false); setFollow(true); cam.goal = 80; call('Haul her in, handsomely now!', 'good', 3);
};
function onTheBeach(dt) {
  const C = ship.moored.beach, away = foeAway(); if (away < 700) fastTide = false; const fast = fastTide ? GROUND.fast : 1; tideClock += dt * (fast - 1);
  for (const e of stepCareen(ship, tideClock, env, dt, fast)) { happen(e); if (e.type === 'side') sloop.mendSide(e.side, ship.hull); if (e.type === 'floats') { if (strand) goAshore(false); ship.moored = null; ship.heel = 0; fastTide = false; haulOff(ship, shore, env, 6); call('She floats, clean as a new pin!', 'good', 4); } }
  if (C.stage === 'work' && (C.visit -= dt * fast) < 0 && away > 1e8 && enemy === 'sloop') { C.visit = 1e9; fastTide = false; nextEnemy(); call('Sail ho! She means to take us on the beach! Man the guns! (G)', 'bad', 6); }
}
function beachCard() {
  const C = ship.moored?.beach, calm = foeAway() > CAREEN.foe, here = !!site && !ship.moored && !ship.board && !ship.gone && !ship.struck && !ship.off && !ship.ground && worthIt(ship) && on.careen;
  if (here && !(offered && Math.hypot(offered.x - site.x, offered.z - site.z) < 120) && Math.abs(ship.speed) < 5 && calm) { offered = site; if (!guide) call('A good beach to careen her, Captain. Press K.', 'good', 4); } if (offered && Math.hypot(offered.x - ship.x, offered.z - ship.z) > 250) offered = null; // come close to a beach that would do her good, and the crew say so, once
  $('careenb').hidden = !on.careen && !C; $('careen').hidden = !((guide && on.careen && !ship.moored && !ship.board && !ship.gone && !ship.struck) || (C && C.stage === 'work' && !finished(C))); $('sand').setAttribute('visibility', guide && !ship.moored ? 'visible' : 'hidden');
  if (guide && !C && !site && !(nearSand()?.d < SAND + 100)) return setGuide(false); // sailed away from it
  if (guide && !C) { const n = nearSand(), l = steps(ship, site, n, foeAway(), tideClock); if (n) $('sand').setAttribute('transform', `rotate(${n.to})`); while ($('csteps').children.length < l.length) $('csteps').append(document.createElement('li')); l.forEach((q, i) => { const e = $('csteps').children[i]; e.dataset.ok = q.ok; if (e.textContent !== q.text) e.textContent = q.text; }); $('beach').textContent = 'Beach her (K)'; $('beach').dataset.ready = l.every((q) => q.ok); } $('csteps').hidden = !!C;
  showStages(C); if (C) { const s = C.side > 0 ? 'starboard' : 'port'; $('damage').hidden = false; $('shoal').hidden = false; $('shoal').style.color = 'var(--ink)'; $('shoal').textContent = C.stage === 'haul' ? 'Hauling her onto the sand' : C.stage === 'guns' ? 'Landing the guns' : C.stage === 'back' ? 'Guns coming aboard' : ship.guns.out ? 'Hands at the guns. The work has stopped.' : C.leave ? 'Waiting for high water to float her' : C.busy ? `Scraping and mending, ${s} side: ${Math.round(C.done[C.side] * 100)}%` : tideTurn(tideClock).rising || Math.abs(ship.heel) < 1 ? 'Waiting for the tide to drop' : 'Heaving her down'; $('beach').textContent = C.leave ? 'Stay and finish (K)' : 'Float her off early (K)'; }
  if (C || (here && calm && Math.abs(ship.speed) < 1.5 && ship.set < 0.1)) { $('damage').hidden = false; $('tide').hidden = false; $('tide').disabled = foeAway() < 700; $('tide').setAttribute('aria-pressed', fastTide); }
  $('weedt').textContent = !on.careen ? '' : ship.weed < 12 ? 'Clean bottom' : `Weed below: ${Math.max(1, Math.round(ship.weed * 0.22))}% slower`;
}
$('work').onclick = () => { if (ship.ground) { ship.ground.work = true; ship.ground.hands = [3, 5, 7][env.crew]; setSail(0); } };
$('tide').onclick = () => { fastTide = !fastTide; };
$('stages').append(...STAGES.map(([name], i) => { const d = document.createElement('li'); d.innerHTML = STAGE_ART[i]; const s = document.createElement('span'); s.textContent = name; d.append(s); return d; }));
function showStages(C) { $('waysc').hidden = !C || !strand; if (C && strand) { const { i, left } = stageOf(ship, tideClock, env); $('waysc').textContent = `The ship: ${STAGES[i][0].toLowerCase()}${left === null ? '' : `, ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')} to go`}.`; } $('stagec').hidden = !C; $('bland').hidden = !ashoreHere() || feet.on; document.body.classList.toggle('beached', !!C); if (!C) return; const { i, left } = stageOf(ship, tideClock, env); [...$('stages').children].forEach((d, n) => { d.dataset.now = n === i; d.dataset.past = n < i; }); $('stagew').textContent = `${ship.guns.out ? 'The hands are at the guns, and the work has stopped' : STAGES[i][1]}.`; $('staget').textContent = left === null ? '' : `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')} to go${fastTide ? ', going faster' : ''}`; }
/** Every ship you command that lies near is mended with yours. */
function mendOthers() { const l = mine().filter((f) => near().includes(f.s) && hurt(f.s)); for (const { s, look } of l) { Object.assign(s, { rig: newRig(), rigging: 100, strain: 0, over: 0, repair: null, plug: false, hull: s.tired ? HULL.old : 100, morale: Math.max(s.morale, 75) }); look.mend(); } return l.map((f) => `the ${f.s.name}`); }
$('refit').onclick = () => { if (!ship.moored?.fast) return; const also = mendOthers(), mine0 = hurt(ship); ship.rig = newRig(); ship.rigging = 100; ship.hull = ship.tired ? HULL.old : 100; ship.strain = 0; sloop.mend(); ship.repair = null; ship.over = 0; ship.morale = Math.max(ship.morale, 75); call(also.length && !mine0 ? `${also.join(' and ').replace(/^t/, 'T')} ${also.length > 1 ? 'are' : 'is'} as good as new.` : ship.crew < roomFor(ship) * 0.9 ? `${also.length ? `Refitted, and ${also.join(' and ')} with her` : 'Refitted'}, but short of hands.${on.hands ? ' Try the tavern.' : ''}` : also.length ? `Refitted, and ${also.join(' and ')} with her.` : 'Refitted, and ready for sea.', 'good', 5); showDamage(); };
function build(id) { const no = fit(ship, id, here.D.id, purse); if (no) { call(no, 'warn', 3); return false; } sound('coin'); call(WORKS[id].done, 'good', 4); showDamage(); return true; }
/** Guns, or a rebuilding. */
function armHer(w) { const no = arm(ship, w.id, purse); if (no) { call(no, 'warn', 4); return false; } sound('coin'); call(w.done, 'good', 5); showDamage(); showGuns(); return true; }
const cheap = (id) => (KNOWS[here.D.id] === id ? ' They know this work here, and charge less.' : '');
$('yard').onclick = () => { if (!ship.moored?.fast) return; ask('The shipyard', `Your own silver: ${purse.silver}.${purse.plunder ? ' Share out the plunder first, and there will be more.' : ''} The work stays with the ${ship.name ?? OURS}.`, [...Object.entries(WORKS).map(([id, w]) => ({ name: `${w.name}: ${costOf(id, here.D.id, ship)} silver`, words: w.words + cheap(id), no: cantFit(ship, id, here.D.id, purse.silver), act: () => build(id) })), ...arming(ship, purse.silver).map((w) => ({ name: `${w.name}: ${w.price} silver`, words: w.words, no: w.no, act: () => armHer(w) })), { name: 'Not today', words: 'Keep your silver.', act() {} }]); };
function shipwright(words = needsYard() ? (line().filter(hurt).length > 1 ? 'They have been knocked about. Give me the word and I will put them all right.' : hurt(ship) ? 'She has been knocked about. Give me the word and I will put her right.' : `The ${line().find(hurt).name} has been knocked about. Give me the word and I will put her right.`) : 'I have been over her, Captain. There is nothing on her for me to mend. But I could make her better.') {
  const a = needsYard() ? [[line().filter(hurt).length > 1 ? 'Put them all right' : 'Put her right', () => { $('refit').click(); shipwright('Good as new. Anything else?'); }]] : [];
  if (mine().some((f) => !f.s.gone)) a.push(['Sell a ship', () => shipCards.show()]);
  for (const [id, w] of Object.entries(WORKS)) if (!ship.fit[id]) a.push([`${w.name}, ${costOf(id, here.D.id, ship)} silver`, () => { const no = cantFit(ship, id, here.D.id, purse.silver); if (no) return shipwright(`${w.words} ${no}${ship.fit[id] ? '' : unshared(purse)}`); build(id); shipwright(w.done); }]); if (arming(ship, purse.silver).length) a.push(['Guns for her', () => gunwright()]); a.push(['Not today', hush]); speak('The shipwright', words, a);
}
function gunwright(words) { const l = arming(ship, purse.silver); speak('The shipwright', words ?? l[0]?.words ?? 'She has a gun at every port, and I can do no more for her.', [...l.map((w) => [`${w.name}, ${w.price} silver`, () => { if (w.no) return gunwright(`${w.words} ${w.no}${w.no.includes('short') ? unshared(purse) : ''}`); armHer(w); gunwright(w.done); }]), ['Back', () => shipwright()]]); }
const makeFast = (no = tieUp(ship, port, orders)) => { if (no) call(no, 'warn'); else { setHelm(0); setSail(0); showGuns(); call('Throw the lines! Haul her in!', 'good'); } };
$('tieup').onclick = () => { const no = affairs.closed(); if (!no) return makeFast(); if (!tieUp({ ...ship, guns: { ...ship.guns } }, port, { ...orders }) && affairs.falsely(() => makeFast())) return; call(no, 'warn'); };
/** The ships you command that are here with you, your own first; and where new hands went, if not all to her. */
const line = () => [ship, ...near()], whither = (split) => (split.some(([s]) => s !== ship) ? `: ${split.map(([s, n]) => `${n} to the ${s.name ?? OURS}`).join(', ')}` : '');
$('hire').onclick = () => { if (!ship.moored?.fast || on.hands) return; const h = hire(ship, purse.silver, near()); if (!h.n) return call(`There is no silver to pay them, Captain.${unshared(purse)}`, 'warn', 6); purse.silver -= h.cost; const split = sendAboard(line(), h.n); if (h.cost) sound('coin'); call(`${h.n} hands come aboard${whither(split)}.`, 'good', 5); showDamage(); };
$('rum').onclick = () => { if (!ship.moored?.fast || ship.moored.drunk) return; ship.moored.drunk = true; ship.morale = Math.min(100, ship.morale + 25); call(`Rum for all hands at ${here.D.tavern.replace('The ', 'the ')}!`, 'good'); };
$('castoff').onclick = () => { if (!ship.moored?.fast) return; closeAsk(); leaveTown(); if (cards.C.open) cards.close(); if (ship.moored.road) return rowOff(); const pals = Math.min(T.friends ?? 0, roomAll(line())); T.friends = 0; ship.moored = null; ship.repair = null; haulOff(ship, shore, env, 14); if (purse.plunder >= PRIZE.mutter) { ship.morale = Math.max(0, ship.morale - 5); call('Cast off! But the crew are muttering about their shares.', 'warn', 4); } else if (!pals) call('Cast off! Warping her clear.', 'good'); if (pals) { const w = whither(sendAboard(line(), pals)); affairs.took(here.D.id, pals); call(`Hold that line! ${pals} more ${pals === 1 ? 'comes' : 'come'} running down the jetty: friends of the men you signed${w}.`, 'good', 7); } };
// ---- the captain ashore
for (const h of havens) { h.ashore = makeAshore(h.port, h.bar, TURN, land.userData.solid); scene.add(h.ashore.fig.group); } let ashore = here.ashore, feet = ashore.W; let yarn = Math.floor(Math.random() * YARNS.length), news = 0, wasChase = false, chat = [];
for (const h of havens) h.T = newTavern(env.rng); let T = here.T; const brawl = makeDuel('captain', 'bruiser'); scene.add(brawl.group); const duellists = brawl, swordsman = makeDuel('captain', 'soldier'); scene.add(swordsman.group); let bout = null, boutEnd = 0, tied = false;
const cards = makeCards({ rng: env.rng, sound, crew: () => ship.crew, room: () => roomAll(line()), played: () => T.games, won(n) { T.games++; if (n > 0 && !glassGrade && env.rng() < 0.25) { glassGrade = 1; call('One of them is short of men, and pays with a fine telescope!', 'good', 6); } if (n > 0) sendAboard(line(), n); else ship.crew = Math.max(12, ship.crew + n); }, closed() { view.focus?.(); if (!feet.on && ship.moored?.fast) taproom(); } });
/** Off the ship while she lies on the sand. */
let strand = null; const ashoreHere = () => ship.moored?.beach?.stage === 'work' && !ship.guns.out;
function landHere() { const C = ship.moored.beach, key = beachKey(seaId, C.site), B = affairs.saga.beaches, day = chart.v.day; strand = makeStrand({ C, solids: land.userData.solid, key, day, found: B[key] !== undefined && day - B[key] < STRAND.again }); for (const k of C.did ?? []) strand.drop(k); scene.add(strand.group); ashore = strand; feet = strand.W; }
/** What you can do there. */
function beachSpot(p) {
  const C = ship.moored?.beach, did = (k) => { (C.did ??= []).push(k); strand.drop(k); }, glad = (n) => { ship.morale = Math.min(100, ship.morale + n); }; if (!C || strand.chopping) return;
  if (p.id.startsWith('tree')) { if ((C.wood ?? 0) >= STRAND.wood) return speak('Your bosun', 'That is all the wood we can use, Captain. The fires are roaring.', [['Good', hush]]); return strand.cut(p); }
  if (p.id === 'water') { did('water'); glad(STRAND.water); return call('Sweet water, and plenty of it! The hands fill every cask.', 'good', 5); }
  if (p.id === 'pig') { did('pig'); strand.hog.body.visible = false; glad(STRAND.pig); sound('huh'); return call('Got it! Roast pig on the beach tonight. The hands are delighted.', 'good', 5); }
  if (p.id !== 'find') return; const F = strand.find; did('find'); affairs.saga.beaches[strand.key] = chart.v.day; saveIn = Math.min(saveIn, 2);
  const steel = () => { const k = F.blade; if (!k || (F.k !== 'chest' && F.k !== 'wreck')) return hush(); const B = BLADES[k], mine = finds(affairs.saga.arms, k); if (!mine) { purse.plunder += 60; sound('coin'); } saveIn = Math.min(saveIn, 2); speak('Wrapped in oilcloth', mine ? `And under it, ${B.name}, hardly touched by the rust. ${B.words} You put your old sword aside.` : `And under it, ${B.name}. Yours is as good or better, so it goes with the plunder: 60 silver.`, [['A lucky day', hush]]); };
  if (F.k === 'chest') { purse.plunder += F.silver; sound('coin'); return speak('Under the cross', `Two feet down, a sailor’s chest, and in it ${F.silver} silver in a rotten stocking. Nobody has been back for it in a long time.`, [['Share it out with the rest', steel]]); }
  if (F.k === 'castaway') { const n = Math.min(F.hands, room(ship)); ship.crew += n; glad(3); return speak('The castaway', n ? `Four months, Captain! Four months of crabs! ${n > 1 ? `There are ${n} of us. We` : 'I'} will sail with you anywhere there is bread.` : 'You have no hammock for me? Then leave me a knife and a biscuit, Captain, and God bless you.', [[n ? 'Welcome aboard' : 'Here, take both', hush]]); }
  if (F.k === 'wreck') { const l = Object.keys(cargo.GOODS), g = l[Math.floor(F.r * l.length)], n = Math.min(F.tons, Math.floor(cargo.spare(ship))); if (n) { ship.cargo ??= {}; ship.cargo[g] = (ship.cargo[g] ?? 0) + n; cargo.trim(ship); } else { purse.plunder += F.silver; sound('coin'); } return speak('In the ribs of the wreck', n ? `She has been here for years, but some of it is still sound: ${n} tons of ${cargo.GOODS[g].name}. The hands roll it down to the ship.` : `Your hold is full, but there is ${F.silver} silver in what was the captain’s cabin.`, [['Good enough', steel]]); }
  const w = affairs.whisper(); if (!w) glad(3); speak('The old hermit', w ? `I see everything from my hill, and nobody ever asks. ${w} There. Now go away, and leave me the rum.` : 'I came here to get away from captains. But you have an honest face. Have some turtle.', [[w ? 'Leave him the rum' : 'Eat some turtle', hush]]);
}
function goAshore(on, keep = false) {
  if (on === feet.on || (on && !ship.moored?.fast && !war && !ashoreHere()) || bout) return; if (on && ship.moored?.beach) landHere(); if (!on && war && !war.over) return endWar(false); closeAsk(); back = null; hush(); cards.close(); keys.clear(); $('fortc').hidden = true; if (on) { wasChase = cam.chase; setChase(false); ashore.start(); } else { ashore.stop(); hush(); if (document.pointerLockElement) document.exitPointerLock(); camera.fov = 36; }
  if (on && !strand && !war && !keep) seated(); document.body.classList.toggle('fp', on); document.body.classList.toggle('walk', on); $('ways').hidden = !on; $('wayst').textContent = `Ashore at ${here.D.name}`; $('waysw').textContent = `At the foot of the jetty: the store on your ${port.side > 0 ? 'left' : 'right'} buys cargo and sells shot, the shipyard on your ${port.side > 0 ? 'right' : 'left'} mends, improves and buys ships. ${here.D.tavern} is ${here.D.find}: hands, rum, news, and the table for sharing out plunder.`; $('ways').classList.remove('told'); if (on) { const told = feet; setTimeout(() => told.on && $('ways').classList.add('told'), 14000); } $('prompt').hidden = true; scenery(on); if (!on && wasChase) setChase(true);
  if (strand && on) { $('wayst').textContent = 'Ashore while she is careened'; $('waysw').textContent = 'Cut up to three trees, and the work on her goes quicker. Water and fresh meat cheer the hands. And look about you: people leave things on beaches.'; } if (strand && !on) { scene.remove(strand.group); scrap(strand.group); strand = null; ashore = here.ashore; feet = ashore.W; }
}
$('land').onclick = $('bland').onclick = () => goAshore(true); $('aboard').onclick = () => goAshore(false);
let spoken = 0; // until when somebody is speaking, for the band
let face = null; // whoever is talking, if he is somebody worth looking at
let hail = null; // a mate has stopped you in the street: seconds for which you may walk on and still answer him
function speak(who, words, answers) { hail = null; spoken = performance.now() + clamp(words.length * 55, 1800, 9000); document.body.classList.toggle('sandy', !here.D.stone); face = affairs.faceOf(who); $('mood')?.remove(); $('goods')?.remove(); if (feet.on || !door) delete $('talk').dataset.at; else $('talk').dataset.at = door; $('who').textContent = who; $('words').textContent = words; $('talk').hidden = false; $('prompt').hidden = true; chat = answers; $('answers').replaceChildren(...answers.map(([label, act], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${i + 1}  ${label}`; b.onclick = act; return b; })); }
function hush() { face = hail = null; $('talk').hidden = true; chat = []; const f = back; back = null; if (f && !feet.on && ship.moored?.fast) f(); else door = null; }
const leaveTown = () => { back = null; hush(); };
// ---- the port board: every door in the town, without the walk. The same people, the same words and the same prices as on foot
let back = null, door = null, boardWas = ''; // back: where you return to when a talk ends. door: whose picture hangs over the talk
const spotAt = (id) => here.ashore.spots.some((p) => p.id === id), names2 = (l) => l.map((g) => cargo.GOODS[g].name).join(' and ');
function doors() {
  if (!ship.moored?.fast || !on.ashore || feet.on) return []; const tons = Math.round(Object.values(cargo.held([ship, ...near()])).reduce((a, n) => a + n, 0)), l = [];
  if (spotAt('store')) l.push(['store', 'Store', tons ? `He will buy your ${tons} tons` : `Sells ${names2(cargo.MAKES[here.D.id])}`, () => merchant()]);
  if (spotAt('keeper')) l.push(['tavern', 'Tavern', purse.plunder ? `Share out ${purse.plunder} silver` : roomAll(line()) ? 'Hands, news and cards' : 'News, rum and cards', () => taproom()]);
  if (spotAt('yard')) l.push(['yard', 'Shipyard', needsYard() ? 'There is work to do' : mine().some((f) => !f.s.gone) ? 'Improve her, or sell a ship' : 'Make her better', () => shipwright()]);
  if (spotAt('govern')) l.push(['govern', 'Governor', 'Pardons and letters', () => affairs.house()]);
  if (spotAt('arms')) l.push(['arms', 'Armourer', 'Swords and lessons', () => armourer()]);
  return l;
}
const enter = (i) => { const d = doors()[i]; if (!d) return; closeAsk(); back = null; door = d[0]; d[3](); };
function showBoard2() { const l = doors(), key = l.map((d) => d.slice(0, 3).join()).join('|'); document.body.classList.toggle('sandy', !here.D.stone); if (key === boardWas) return; boardWas = key; $('places').replaceChildren(...l.map(([id, name, words], i) => { const b = document.createElement('button'), t = document.createElement('b'), w = document.createElement('span'); b.type = 'button'; b.dataset.at = id; t.textContent = `${i + 1}  ${name}`; w.textContent = words; w.className = 'fine'; b.append(t, w); b.onclick = () => enter(i); return b; })); $('places').hidden = !l.length; }
/** Everybody in the tavern. When you have done with one of them you are back here. */
function taproom() {
  door = 'tavern'; const a = [], to = (label, f) => a.push([label, () => { back = taproom; f(); }]); to(`${here.D.keeper}, behind the bar`, () => keeper());
  for (const i of [0, 1]) if (spotAt(`table${i}`)) { const t = T.tables[i]; to(t.state === 'gone' ? 'An empty table' : `${t.name}, with ${t.n} ${t.trade}`, () => recruit(i)); }
  if (spotAt('girl0')) to('The barmaid', () => barmaid(0)); if (spotAt('table2')) a.push(['The captains at cards', () => { leaveTown(); cards.show(); }]);
  for (const p of here.ashore.spots) if (p.id.startsWith('famed:')) to(p.text.replace('Talk to ', ''), () => affairs.talk(p.id.slice(6))); else if (p.id === 'boss') to(p.text.replace('Talk to ', ''), () => affairs.boss()); else if (p.id === 'captains') to('All the famous captains together', () => affairs.captains()); else if (p.id === 'notices') a.push(['The wanted notices', () => openLedger(true, 'wanted')]);
  a.push(['Back to the ship', leaveTown]); speak(here.D.tavern, 'Smoke, fiddles and spilled rum. Who will you talk to?', a);
}
/** The store's counter: what he sells and what you have brought, side by side. */
function counter() {
  const stock = cargo.held([ship, ...near()]), sells = onOffer(), box = document.createElement('div'); box.id = 'goods';
  for (const g of Object.keys(cargo.GOODS)) {
    const n = stock[g] ?? 0, q = sells.find((o) => o.g === g), c = document.createElement('div'), put = (tag, t, k) => { const e = document.createElement(tag); e.textContent = t; if (k) e.className = k; c.append(e); return e; }, press = (t, act, k) => { const b = put('button', t, k); b.type = 'button'; b.onclick = act; }; c.dataset.good = g;
    const name = cargo.GOODS[g].name, pays = cargo.verdict(prices, here.D.id, g); put('b', name[0].toUpperCase() + name.slice(1)); put('span', q ? 'Cheap here' : pays[0].toUpperCase() + pays.slice(1), 'tagp').dataset.v = q ? 'cheap' : pays.split(' ')[0];
    put('p', `${n ? `You have ${n} tons` : 'None aboard'}${q ? `. ${perTon(q.each)} silver a ton to buy` : ''}`, 'fine');
    if (n) for (const [m, k] of lotsOf(g, n)) { const v = offered0(g, m); press(k ? `Sell ${m}, keep ${k} for the crew: ${v} silver` : `Sell all: ${v} silver`, () => { sellCargo(g, m); merchant(`${v} silver, and my thanks. What else?`); }, 'sells'); }
    if (q) { if (!q.lots.length) put('p', q.no, 'fine'); for (const k of q.lots) press(`Buy ${k.n}: ${k.v} silver`, () => { if (buyIn(g, k.n)) merchant(`${k.n} ${k.n === 1 ? 'ton' : 'tons'}, and ${k.v} silver to me. My men will roll it aboard. Anything more?`); }); }
    box.append(c);
  }
  $('words').after(box); const f = document.createElement('p'); f.className = 'fine'; f.textContent = `Your silver: ${purse.silver}. Room in the hold: ${Math.floor(holdRoom())} tons. The price climbs a little with every ton you buy, and falls a little with every ton you sell.`; box.append(f);
  const d = document.createElement('p'); d.className = 'fine'; d.id = 'rumneed'; d.textContent = `Rum for the crew: ${rumNeed()}`; box.append(d);
}
/** How much rum the crew want, how far a ton goes, and how long what is aboard will last them. */
const rumNeed = () => { const r = grog.rounds(affairs.saga, ship), days = Math.floor(TWEAKS.rum.ton / grog.round(ship.crew) * grog.every); return `${grog.ration(ship.crew)} ${days ? `A ton is ${TWEAKS.rum.ton} casks, and lasts them about ${days} days.` : `A ton is ${TWEAKS.rum.ton} casks.`} ${r ? `You have enough aboard for ${r} ${r === 1 ? 'round' : 'rounds'}, or ${r * grog.every} days.` : 'You have not enough aboard for one round.'}`; };
/** Casks of rum for the ship, for the men to drink at sea. */
function cellar(words) {
  const S = affairs.saga, one = grog.round(ship.crew), room = grog.roomIn(S, ship.crew), P = TWEAKS.rum.price, l = [[2, `two rounds, for ${2 * grog.every} days`], [5, `five rounds, for ${5 * grog.every} days`], [TWEAKS.rum.most, 'as much as she will take']].map(([k, w]) => [Math.min(k * one, room), w]).filter(([n], i, a) => n > 0 && (!i || n > a[i - 1][0]));
  speak(here.D.keeper, words ?? `${P} silver a cask, Captain, and one cask does fifty men. You have ${S.grog.casks} aboard${room ? `, and room for ${room} more` : ', and no room for another'}. ${grog.ration(ship.crew)}`, [...l.map(([n, w]) => [`${n} ${n === 1 ? 'cask' : 'casks'}, ${w}: ${n * P} silver`, () => { if (!grog.buy(S, purse, n)) return cellar(`That is ${n * P} silver, and you have ${Math.floor(purse.silver)}.${unshared(purse)}`); sound('coin'); showPurse(); saveIn = Math.min(saveIn, 2); keeper(`${n} ${n === 1 ? 'cask' : 'casks'}, and my boys will roll ${n === 1 ? 'it' : 'them'} down to the boat. Do not let them drink it all the first night!`); }]), ['Back', () => keeper()]]);
}
/** Rum for all hands at sea. Returns the words for it. */
function serveRum() {
  const S = affairs.saga, day = chart.v.day; if (ship.gone || ship.struck || ship.last || ship.board || asked || bout) return null; if (ship.moored?.fast) return 'The tavern gives them a round for nothing here, Captain. Keep ours for the sea.'; if (!chart.open && !pass.on && foeAway() < 420) return 'Not with an enemy so close, Captain. They need clear heads.';
  const no = grog.dry(S, ship, day); if (no) return no; const r = grog.serve(S, ship, day); if (r.tons) cargo.trim(ship); sound('coin'); saveIn = Math.min(saveIn, 2); const left = grog.rounds(S, ship), mood = ship.morale > 80 ? 'They are singing.' : ship.morale > 55 ? 'They are in good heart.' : ship.morale > 32 ? 'They look better for it.' : 'It helps, but they are still sullen.';
  return `Rum for all hands! ${mood}${r.used ? ' But they are getting used to it: leave it a few days.' : ''}${r.tons ? ` We have broached ${r.tons} ${r.tons === 1 ? 'ton' : 'tons'} from the hold.` : ''} ${left ? `Enough left for ${left} more ${left === 1 ? 'round' : 'rounds'}: at one every ${grog.every} days, that is ${left * grog.every} days.` : 'That was the last of it.'}`;
}
/** For the buttons at sea: whether there is any, how much, and why not now. */
const rumLeft = () => { const S = affairs.saga, n = grog.casksIn(S, ship), no = grog.dry(S, ship, chart.v.day); return { n, no, words: no && chart.v.day - S.grog.last < 1 ? 'served today' : `${n} ${n === 1 ? 'cask' : 'casks'}` }; };
const rumKey = () => { const w = serveRum(); if (w) call(w, /^Rum/.test(w) ? 'good' : 'warn', 6); };
$('passrum').onclick = () => { rumKey(); passSay(); view.focus?.(); };
function keeper(words = here.D.hail) {
  const M = ship.moored, a = []; if (!M.drunk) a.push(['Rum for all hands', () => { $('rum').click(); ashore.toast(); sound('coin'); keeper('Rum it is! To fair winds, and the weather gage!'); }]);
  if (purse.plunder) a.push([`Share out the plunder, ${purse.plunder} silver`, sharing]); if (!on.hands && roomAll(line())) { const h = hire(ship, purse.silver, near()); if (h.n) a.push([`Find me ${h.n} hands, ${h.cost} silver`, () => { $('hire').click(); keeper('They are on their way down to the ship.'); }]); }
  a.push(['Casks of rum for the ship', () => cellar()]); a.push(...affairs.asks(keeper)); a.push(['What news?', () => { news++; const real = affairs.news(news); if (real) return keeper(real); if (news % 2 === 0) return keeper(NEWS[(news >> 1) % NEWS.length]); const q = hint(), g = cargo.GOODS[q.good].name; keeper(q.here ? `If you have ${g}, sell it here. We pay ${q.pays} silver a ton, and nobody pays better.` : `They are crying out for ${g} at ${portName(q.port)}${lies(q.port)}. ${q.pays} silver a ton, I hear.`); }]); a.push(['Any fine ships about?', () => keeper(fineShips())]); if (roomAll(line())) a.push(['I need hands', () => { const l = T.tables.filter((t) => t.state !== 'gone' && t.state !== 'signed'); keeper(`${l.length ? `Then talk to ${l.map((t) => `${t.name} and the ${t.trade}`).join(', or ')}. Listen first, Captain. Every man wants something.` : 'You have had all who will talk tonight.'} ${affairs.crowdWord()} And the captains in the corner play for sailors${T.fear > 30 ? '. But no more press gangs, I beg you' : ''}.`); }]); if (seekers().length) a.push(['Let my mate look for hands', seeking]); a.push(['Good night', hush]); speak(here.D.keeper, words, a);
}
/** The mate looks for hands while the ship lies in harbour: slow, dull and certain. */
const seekers = () => [2, 5, 9].map((d) => [d, search(d, affairs.bigPort(here.D.id), affairs.draw(), affairs.left(here.D.id), roomAll(line()), purse.silver)]).filter(([, r], i, l) => r.n > 0 && (!i || r.n > l[i - 1][1].n));
function seeking() {
  const id = here.D.id, b = roomAll(line()), opts = seekers(); speak('Your mate', `Five silver a head, Captain, and a drink on top. I can start tonight. We have ${b} empty ${b === 1 ? 'berth' : 'berths'}.`, [...opts.map(([d, r]) => [`${d} days: about ${r.n} ${r.n === 1 ? 'hand' : 'hands'}, ${r.cost} silver`, () => { purse.silver -= r.cost; sendAboard(line(), r.n); affairs.took(id, r.n); chart.v.day += d; passDays(d); sound('coin'); saveIn = Math.min(saveIn, 2); showDamage(); speak('Your mate', `${r.n} of them, sober enough to sign. It took ${d} days.${affairs.left(id) < 0.45 ? ' This town is about picked clean. Give it a few weeks.' : ''}`, [['Good work', hush]]); }]), ['Not now', hush]]);
}
/** The landlord speaks only of ships in the waters outside, or off a port close by. */
function fineShips() {
  const id = here.D.id, day = chart.v.day, out = others().filter((s) => s.name && !s.nobody && !s.gone && !s.struck && !s.taken && !s.famed && (s.base ?? 0) >= 1000).sort((a, b) => b.base - a.base)[0], war = rumour(day, wars, env.rng, landName, id, (p) => closeBy(id, p) || !!harbours[p] && havens.some((h) => h.D.id === p));
  const seen0 = out && `Did you not see her as you came in? ${/^[aeiou]/i.test(callIt(out)) ? 'An' : 'A'} ${callIt(out)}, the ${out.name}, ${points(Math.atan2(out.x - here.port.x, here.port.z - out.z) / rad)} of the harbour at this very moment.${cargo.tons(out) > 20 ? ' And low in the water.' : ''}`;
  if (seen0 && (!war || (tales = !tales))) return seen0; return war ?? affairs.nearby() ?? 'Nothing fine in these waters today, Captain, nor off any port near here. Ask me again another week.';
} let tales = false;
/** Somebody tells you who pays best for something, and it goes in the log. */
/** Where a port lies, for somebody who has just been told its name. Off Parrot Cay the harbours are all in sight of one another, and each has an island of its own. */
const lies = (id) => { const h = boardId === 'parrot' && havens.find((q) => q.D.id === id); return h ? `, on ${h.D.where}` : wayThere(here.D.id, id); };
const hint = () => { const q = cargo.tip(prices, here.D.id, env.rng); affairs.note(prices, q.port, q.good); if (!q.here) affairs.sendTo(q.port, `They pay about ${q.pays} silver a ton for ${cargo.GOODS[q.good].name} at ${portName(q.port)}.`); return q; };
/** The merchant buys what is in your hold, and in the holds of your ships lying near. */
function merchant(words) {
  const stock = Object.entries(cargo.held([ship, ...near()])), price = ([g, n]) => offered0(g, n), a = stock.flatMap(([g, n]) => lotsOf(g, n).map(([m, k]) => [`Sell ${m} tons of ${cargo.GOODS[g].name}${forCrew(k)}: ${price([g, m])} silver (${cargo.verdict(prices, here.D.id, g)})`, () => { const v = price([g, m]); sellCargo(g, m); merchant(`${v} silver, and my thanks. What else?`); }])), whole = allOf(stock), kept = (stock.find(([g]) => g === 'rum')?.[1] ?? 0) - (whole.find(([g]) => g === 'rum')?.[1] ?? 0);
  if (stock.length > 1 && whole.length) { const all = whole.reduce((s, q) => s + price(q), 0); a.push([`Sell the whole lot${kept ? `, but keep ${kept} ${kept === 1 ? 'ton' : 'tons'} of rum for the crew` : ''}: ${all} silver`, () => { let own = 0; for (const [g, n] of whole) own += sellCargo(g, n).back; merchant(`${all} silver for the lot. ${own ? `${own} of it is your own money back. The rest` : 'It'} is with your plunder, Captain, to share out with your crew.`); }]); }
  for (const k of locker.LOCKER.kinds) { const r = locker.refill(ship, purse.silver, k); if (r.want) a.push([`${k === 'chain' ? 'Chain' : 'Grape'} shot, ${r.n || r.want} ${(r.n || r.want) === 1 ? 'broadside' : 'broadsides'}: ${r.n ? r.cost : r.want * r.each} silver`, () => merchant(buyShot(k))]); }
  a.push(['Buy goods to carry', () => buying()], ['Look at the prices in my log', () => openLedger(true, 'trade')]); a.push(['Who pays best for what?', () => { const q = hint(), g = cargo.GOODS[q.good].name; merchant(q.here ? `I will give you ${q.pays} silver a ton for ${g}. You will not do better anywhere.` : `Take ${g} to ${portName(q.port)}${lies(q.port)}. ${q.pays} silver a ton there, I hear. More than I can pay.`); }], ['Good day', hush]);
  if (!feet.on && door === 'store') { speak(here.D.trader, words ?? 'Welcome, Captain. I do not ask where it came from.', a.filter(([t]) => !/^Sell \d|^Buy goods/.test(t))); return counter(); }
  speak(here.D.trader, words ?? (stock.length ? `Let us see what you have brought me. I do not ask where it came from.${stock.some(([g]) => g === 'rum') ? ` But a dry crew is a sad crew. ${rumNeed()}` : ''}` : 'Your hold is empty, Captain. I can sell you something to put in it.'), a);
}
/** The plunder is shared out in the tavern, with the crew looking on. */
function sharing() {
  const n = purse.plunder; speak('The crew, all ears', `${n} silver on the table. Nobody is talking, and nobody is looking at anything else.`, [...Object.entries(SHARES).map(([k, q]) => [`${q.name}: ${Math.round(n * q.keep)} silver for you`, () => { affairs.shared(n - shareOut(ship, purse, k), k); if (prizes) first('share'); sound(k === 'mean' ? 'huh' : 'coin'); if (k !== 'mean') ashore.toast(); keeper({ mean: 'That was a quiet cheer, Captain. I would not turn my back just yet.', fair: 'Fair is fair. They will drink to you tonight.', generous: 'Listen to them! They would sail off the edge of the world for you.' }[k]); }]), ['Not yet', () => keeper('As you like. They can wait. Not for ever, mind.')]]);
}
/** Into the town behind you, with whoever can be spared. The sea waits meanwhile. */
let war = null;
function march(o, then) {
  const colour = LOOK[placeOf(o.id).flag].flag, M = makeMarch(here, o.numbers, colour); shells = []; theirs = []; setSail(0); ship.speed = 0; war = { ...o, M, then, first: o.men, over: false, fight: null, t: 0, tell: 0 }; scene.add(M.group); goAshore(true); feet.x = port.start + 6; feet.z = port.z; M.start(feet.x, feet.z); feet.eyes = false;
  $('waysw').textContent = 'Lead your people up to each flag. When you come close, its leader steps out to meet you. Back aboard calls them off.'; call(`Ashore, and follow the captain! ${M.next.n} of them at the first flag!`, 'warn', 5); sound('alarm');
}
/** Goes with you as you walk: volleys, and the leaders stepping out. */
function warStep(dt) {
  const s = war.M.next; war.t += dt; if (!s) { if ((war.tell += dt) > 2.2) endWar(true); return; } if (bout || war.over) return; const d = Math.hypot(feet.x - s.x, feet.z - s.z);
  if (!s.fired && d < 26) { s.fired = true; const n = Math.min(war.men - 1, Math.round(s.n * 0.07 + env.rng() * 1.4)); war.men -= n; sound('thunder'); for (const m of s.row) fx.pistol(m.x - s.dx, s.y + 1.7, m.z - s.dz); shake = Math.max(shake, 0.25); call(n ? `A volley! ${n} of ours ${n === 1 ? 'is' : 'are'} down. Close with them before they load!` : 'A volley, and all of it over our heads! Close with them!', 'bad', 3.5); }
  if (d > war.M.near) { war.hold = false; return; } if (war.hold) return; const q = leader(war.M.stands.indexOf(s), s.n, war.men, $('skill').value === 'easy');
  if (!on.swords) { war.fight = s; if ((war.wait = (war.wait ?? 0) + dt) > 3) { war.wait = 0; stood(s, env.rng() < standOdds(s.n, war.men)); } return; }
  war.fight = s; hush(); keys.clear(); bout = Object.assign(newBout(q.skill, q.nerve, true), { war: s, spot: { x: s.x, z: s.z } }); boutEnd = 0; swordsman.group.position.set(s.x, s.y + 0.04, s.z); swordsman.group.rotation.y = Math.atan2(-s.dz, s.dx); swordsman.group.visible = true; swordsman.start(); feet.brawl = swordsman.group; ashore.fig.group.visible = false; if (document.pointerLockElement) document.exitPointerLock(); $('ways').hidden = $('prompt').hidden = true; swords.open(['The sergeant', 'The lieutenant', 'The colonel'][war.M.stands.indexOf(s) + (war.M.stands.length < 3 ? 1 : 0)]); call('Their leader steps out to meet you!', 'warn', 3);
}
/** One stand is settled. */
function stood(s, won) {
  const lost = standCost(s.n, war.men, won); war.men -= lost; war.fight = null; if (won) { war.M.fall(s); const n = war.M.next; sound('bell'); call(n ? `They are running! ${war.men} of us still standing. ${n.n} more at the next flag.` : 'They have thrown down their arms! The town is ours!', 'good', 5); return; }
  s.n = Math.max(3, Math.round(s.n * 0.8)); if (war.men < 12) { call('Too many down! Back to the boats!', 'bad', 4); return endWar(false); } const p = war.M.back(s); Object.assign(feet, p, { speed: 0 }); feet.y = ashore.ground(p.x, p.z).y; war.hold = false; call(`They have driven us back! ${war.men} of us left, and ${s.n} of them. Get your breath, and at them again!`, 'bad', 6);
}
function endWar(won) { const w = war; w.over = true; if (bout) { bout = null; swords.close(); feet.brawl = null; endView(swordsman); swordsman.group.visible = false; } goAshore(false); scene.remove(w.M.group); scrap(w.M.group); war = null; keys.clear(); w.then({ won, lost: Math.max(0, w.first - w.men) }); }
function useSpot() {
  const p = feet.near; if (p && hail !== null && !war) hush(); if (!p || chat.length || war) return; if (p.id === 'ship') return goAshore(false); if (strand) return beachSpot(p); if (p.id === 'keeper') return keeper();
  if (p.id === 'captains') return affairs.captains(); if (p.id.startsWith('famed:')) return affairs.talk(p.id.slice(6)); if (p.id === 'govern') return affairs.house(); if (p.id === 'boss') return affairs.boss(); if (p.id === 'notices') return openLedger(true, 'wanted'); if (p.id === 'arms') return armourer(); if (p.id.startsWith('girl')) return barmaid(+p.id[4]);
  if (p.id === 'yard') return shipwright(); if (p.id === 'store') return merchant();
  if (p.id === 'table2') { if (document.pointerLockElement) document.exitPointerLock(); return cards.show(); } recruit(+p.id[5]);
}
/** Better swords, and a few lessons. */
bear(() => skillOf(affairs.saga.arms));
function armourer(words) {
  const A = affairs.saga.arms, who = SMITHS[here.D.id], a = [], poor = (n) => armourer(`That is ${n} silver, Captain, and you have ${purse.silver}. I do not lend to men who sail away.`), paid = () => { sound('coin'); saveIn = Math.min(saveIn, 2); showDamage(); };
  for (const k of onRack(A)) { const B = BLADES[k]; a.push([`${B.name[0].toUpperCase()}${B.name.slice(1)}: ${B.price} silver`, () => (buyBlade(A, k, purse) ? (paid(), armourer(`She is yours. ${B.words}`)) : poor(B.price))]); }
  for (const k of Object.keys(LESSONS)) { const c = nextLesson(A, k); if (c !== null) a.push([`${LESSONS[k].name}, ${DAYS} days: ${c} silver`, () => { if (!learnIt(A, k, purse)) return poor(c); chart.v.day += DAYS; passDays(DAYS); paid(); armourer(LESSONS[k].done); }]); }
  if (a.length) a.push(['What is the difference?', () => armourer([...onRack(A).map((k) => BLADES[k]), ...Object.keys(LESSONS).filter((k) => nextLesson(A, k) !== null).map((k) => LESSONS[k])].map((q) => `${q.name[0].toUpperCase()}${q.name.slice(1)}: ${q.words}`).join(' '))]); a.push(['Good day', hush]);
  speak(who, words ?? (a.length > 1 ? `${worn(A)} Hm. I have seen worse. I sell good steel, and I teach people how not to need it.` : `${worn(A)} There is nothing more I can do for you, Captain. Now go and stay alive.`), a);
}
/** The barmaids hear everything, and know where a good sword is to be had. */
function barmaid(i, words) {
  const near0 = () => { const q = nearestSmith(here.D.id, milesTo), who = SMITHS[q.id]; return q.far ? `A proper sword? The nearest armourer is ${who}, at ${portName(q.id)}, about ${q.far} miles from here. Good steel, and lessons too.` : `A proper sword? You need not go far. ${who} has a shop here in town, with the board over the door. Lessons too, if you can pay.`; };
  speak('The barmaid', words ?? affairs.volunteer() ?? ['Mind your elbows, Captain. What can I do for you?', 'You look like somebody with silver, or somebody who means to get some.', 'If you are going to sing, wait until I have gone past.'][i % 3], [['Where can I buy a better sword?', () => barmaid(i, near0())], ['Has anybody seen a great fleet?', () => barmaid(i, affairs.gossip() ?? 'Not a sail of one, Captain, not from any port I know of. Ask the landlord when the next is due.')], ['What have you heard?', () => { news++; barmaid(i, (news % 3 === 1 ? affairs.gossip() : null) ?? affairs.news(news) ?? affairs.nearby() ?? 'Only who is in love and who is in debt, Captain. It is mostly the same people.'); }], ...(affairs.bigPort(here.D.id) ? [['Is anybody racing?', () => (night.dark > 0.15 ? barmaid(i, 'In the dark, Captain? They would never find the buoys. Ask me when the sun is up.') : regatta.ask((w) => barmaid(i, w)))]] : []), ['Nothing, thank you', hush]]);
}
function spin(back) { const [who, words] = YARNS[yarn++ % YARNS.length]; speak(who, words, [['Another', () => spin(back)], ['Back to business', back]]); }
// ---- finding hands: talk, force, or some of each
/** What the men in a tavern might call you: your highest rank with a nation, the black flag, your fame. */
const callsYou = () => { const S = affairs.saga, n = NATIONS.reduce((a, b) => (S.career.ranks[b] > S.career.ranks[a] ? b : a)), r = S.career.ranks[n]; return { title: r >= 5 ? title(n, r) : r >= 2 ? `${title(n, r)} for ${FOLK[n][1]}` : null, black: colours === 'black', fame: S.repute.fame }; };
function recruit(i, words) {
  const t = T.tables[i], who = `${t.name}, with ${t.n} ${t.trade}`, bye = ['Good night', hush];
  if (t.state === 'gone') return speak('An empty table', 'Knocked over stools and spilled rum. Nobody will sit here tonight.', [['Move on', hush]]);
  if (t.state === 'signed') return speak(`${t.n || 'No'} ${t.trade} left at the table`, t.n ? 'The rest of us like it where we are, Captain.' : 'They have all gone down to the ship.', t.n && roomAll(line()) ? [['Then I will take you', () => force(i)], ['Tell me a yarn', () => spin(() => recruit(i))], bye] : [['Tell me a yarn', () => spin(() => recruit(i))], bye]);
  if (!roomAll(line())) return speak(who, 'You have a full crew already, Captain. Sit and drink with us instead.', [['Tell me a yarn', () => spin(() => recruit(i))], bye]);
  const F = affairs.saga.faces, day = chart.v.day, fame = affairs.saga.repute.fame; if (t.state === 'new') { const h = t.old ? again(t.old, purse.share, env.rng) : env.rng() < 0.75 ? knownFor(F, callsYou(), day, env.rng) : null, w = greet(T, i, ship, purse.mercy, h); words ??= w; } words ??= t.said.length ? 'Well, Captain? What else?' : t.open; const left = HANDS.turns - t.said.length, a = [];
  const settleUp = (quick = false) => { const was = line().map((s) => s.crew), n = quick ? signUsual(T, t, ship, line(), fame) : sign(t, ship, line()); remember(F, t, n ? 'served' : 'refused', here.D.id, day); told(was); if (n) { first('hands'); affairs.took(here.D.id, n); T.friends = (T.friends ?? 0) + friendsOf(n, affairs.draw()); } sound(n ? 'coin' : 'huh'); recruitDone(i, n); };
  if (!t.said.length) { const n = Math.min(usual(T, t, fame), roomAll(line())); if (n) a.push([`The usual terms: ${n} of the ${t.n} would come`, () => settleUp(true)]); }
  if (left > 0) for (const k of Object.keys(PITCH)) if (!t.said.includes(k)) a.push([PITCH[k], () => { const r = pitch(t, k, wise(ship, prizes, purse.share)); recruit(i, r.words); }]);
  if (t.said.length) a.push([left > 0 ? 'Who is with me?' : 'Well? Who is with me?', () => settleUp()]); if (!T.round && !t.rum) a.push(['Buy them a round', () => { buyRound(T, t); ashore.toast(); sound('coin'); recruit(i, 'Your health, Captain! And another!'); }]); a.push(['You are coming with me. All of you', () => force(i)], bye);
  speak(who, words, a); $('words').insertAdjacentHTML('afterend', '<p class="fine" id="mood"></p>'); $('mood').textContent = `${t.will >= 80 ? 'They are leaning in. All of them.' : t.will >= 62 ? 'Most of them are nodding.' : t.will >= 45 ? 'A few of them are listening.' : t.will >= 25 ? 'They are not sure of you.' : 'They have turned their backs.'} ${left > 1 ? `They will hear ${left} more things from you.` : left ? 'They will hear one more thing from you.' : 'They have heard enough.'}`;
}
/** Says where they went, if some went to your other ships. was: the crews before. */
function told(was) { const t = whither(line().map((s, i) => [s, Math.round(s.crew - was[i])]).filter(([, n]) => n > 0)); if (t) call(`New hands${t}.`, 'good', 6); }
const press = (t, won) => { const was = line().map((s) => s.crew), n = pressed(T, t, ship, won, line()); remember(affairs.saga.faces, t, won ? 'pressed' : 'beaten', here.D.id, chart.v.day); told(was); affairs.took(here.D.id, n); return n; };
function recruitDone(i, n) { const t = T.tables[i], rest = t.n; speak(t.name, n ? `${rest ? `${n} of us will come, Captain. The rest will stay.` : 'We are your men, Captain. Every one of us.'}` : 'No, Captain. Not one of us. Good night to you.', rest && roomAll(line()) ? [['Then I will take the rest', () => force(i)], ['So be it', hush]] : [['Welcome aboard', hush]]); }
const ringAt = (ashore) => { // the flattest dry sand near the tavern steps, with room to swing a blade
  let best = null; for (let a = -16; a <= 16; a += 2) for (let b = 9; b <= 24; b += 1.5) { if (Math.abs(a) < 5 && b < 18) continue; const [x, z] = ashore.world(a, b), h = []; let dry = 99, clear = true; for (let u = -4; u <= 4; u += 2) for (let v = -2; v <= 5; v += 1.75) { const [p, q] = ashore.world(a + u, b + v); h.push(ashore.ground(p, q).y); dry = Math.min(dry, shore(p, q)); if (Math.abs(ashore.ground(p, q).y - h[0]) < 0.45 && Math.abs(u) < 4 && !ashore.free(p, q)) clear = false; } const s = Math.max(...h) - Math.min(...h) + Math.hypot(a, b - 14) * 0.01; if (dry > 5 && clear && (!best || s < best.s)) best = { x, z, s, y: Math.max(...h.slice(5, 20)) }; }
  return best;
};
for (const h of havens) h.ring = ringAt(h.ashore); let ring = here.ring;
/** The nearest harbour is the one the jetty, the tavern and the yard belong to. */
function moveTo(h) { if (h === here || ship.moored || feet.on) return; h.T.pressed += T.pressed; T.pressed = 0; stand(h); if (many) { const p = placeOf(seaId), [x, y] = offing(...chartAt(p.lat, p.lon)); Object.assign(chart.v, { x, y }); manBoats(); } }
/** This is the harbour you are at. */
function stand(h) { here = h; ({ port, bar, ropes, ashore, T, ring } = h); feet = ashore.W; if (many) seaId = h.D.id; }
const closest = (s) => { let b = here, d = 1e9; for (const h of havens) { const q = Math.hypot(h.port.x - s.x, h.port.z - s.z); if (q < d) { d = q; b = h; } } return b; };
function force(i) {
  const t = T.tables[i], q = temper(t), { x, z } = ring; if (!on.swords) return taken(t, press(t, env.rng() < (q.skill ? 0.55 : 0.75))); if (!feet.on) goAshore(true, true); hush(); keys.clear(); bout = Object.assign(newBout(q.skill, q.nerve, true), { table: i }); boutEnd = 0; brawl.group.position.set(x, ashore.ground(x, z).y + 0.04, z); brawl.group.rotation.y = 0.5; brawl.group.visible = true; brawl.start(); feet.brawl = brawl.group; ashore.fig.group.visible = false; if (document.pointerLockElement) document.exitPointerLock(); $('ways').hidden = $('prompt').hidden = true; swords.open(t.name); call(`Outside, then! Beat ${t.name}, and they are yours!`, 'warn', 3);
}
const taken = (t, n) => speak(t.state === 'gone' && n ? 'Your bosun' : t.name, n ? `${n} of them, Captain, and not one of them smiling. Our own people do not like it either. Keep the crew happy, or the pressed men will run at the next port.` : 'Go back to your ship, Captain. And do not try that here again.', [[n ? 'Get them aboard' : 'Limp away', hush]]);
function brawling(dt) {
  for (const e of stepBout(bout, env.rng, dt)) { swords.tell(e); if (e.type === 'clash' || e.type === 'glance') { const at = (bout.war ? swordsman : brawl).cross(e.line); fx.spark(at.x, at.y, at.z); } if (e.type === 'hit') shake = Math.max(shake, e.on === 'me' ? 0.3 : 0.1); if (e.type === 'won') swords.say('Enough! They yield!'); if (e.type === 'lost') swords.say('You are beaten!'); }
  if (!bout.over || (boutEnd += dt) < 2) return; if (bout.war) { const s = bout.war, w = bout.over === 'won'; bout = null; feet.brawl = null; endView(swordsman); swordsman.group.visible = false; swords.close(); Object.assign(feet, { x: s.x - s.dx * 2, z: s.z - s.dz * 2, speed: 0 }); feet.y = ashore.ground(feet.x, feet.z).y; $('ways').hidden = false; return stood(s, w); } const won = bout.over === 'won', t = T.tables[bout.table], { x, z } = ring, n = press(t, won); bout = null; feet.brawl = null; endView(brawl); brawl.group.visible = false; swords.close(); Object.assign(feet, { x, z, speed: 0 }); feet.y = ashore.ground(x, z).y; $('ways').hidden = false;
  speak(won ? 'Your bosun' : t.name, won ? `${n} of them, Captain, and not one of them smiling. Our own people do not like it either. Keep the crew happy, or the pressed men will run at the next port.` : 'Go back to your ship, Captain. And do not try that here again.', [[won ? 'Get them aboard' : 'Limp away', hush]]);
}
/** The tavern fills, by the size of the town, your name, and how many you have had from it lately. */
const seated = () => seat(T, affairs.bigPort(here.D.id), affairs.draw() * affairs.left(here.D.id));
function madeFast() { // each time she ties up
  for (const s of others()) if (s.mind && !s.struck && !s.gone) s.mind.calm = true; // she gives you up, and goes on her way
  affairs.tiedUp(); affairs.note(prices, here.D.id); const n = inPort(T, ship, env.rng, false, () => returning(affairs.saga.faces, chart.v.day, env.rng)); seated(); if (affairs.grudge()) for (const t of T.tables) t.n = Math.min(t.n, 5); if (n) call(`${n} pressed ${n === 1 ? 'man has' : 'men have'} slipped away over the side.`, 'bad', 5);
}
$('prompt').onclick = useSpot;
const plates = new Map(); // the famous captains' names, over their heads
function showNames() {
  const l = feet.on && !bout && !cards.C.open && !paused ? affairs.faces() : []; $('names').hidden = !l.length; for (const [k, b] of plates) if (!l.some((f) => f.id === k)) { b.remove(); plates.delete(k); }
  const shownNow = [];
  for (const f of l) {
    let b = plates.get(f.id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.append(cloth(f.flag, 76, 48), f.name); b.onclick = () => affairs.talk(f.id); $('names').append(b); plates.set(f.id, b); }
    const d = Math.hypot(f.x - feet.x, f.z - feet.z), v = probe.set(f.x, f.y + 0.52, f.z).project(camera), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, see = v.z < 1 && d < 34 && x > -80 && x < innerWidth + 80 && y > 0 && y < innerHeight; b.hidden = !see; if (!see) continue; b.dataset.near = d < 7; b.dataset.now = face?.id === f.id; const k = clamp(1.25 - d / 40, 0.62, 1); shownNow.push({ b, x, y: Math.max(40, y), k, w: b.offsetWidth * k + 6 });
  }
  shownNow.sort((a, b) => a.x - b.x); for (let n = 0; n < 4; n++) for (let i = 1; i < shownNow.length; i++) { const [a, b] = [shownNow[i - 1], shownNow[i]], over = (a.w + b.w) / 2 - (b.x - a.x); if (over > 0) { a.x -= over / 2; b.x += over / 2; } } // side by side, never one over another
  for (const { b, x, y, k } of shownNow) b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${k.toFixed(2)}) translateY(-50%)`;
}
function walkStep(dt) {
  cards.step(dt); if (bout) return brawling(dt); if (cards.C.open) { $('prompt').hidden = true; return; }
  const want = { ahead: down('w', 'arrowup') - down('s', 'arrowdown'), side: down('d') - down('a'), turn: down('arrowright') - down('arrowleft'), run: keys.has('shift') }; if (hail > 0) hail -= dt; if (chat.length && !(hail > 0) && (want.ahead || want.side)) hush(); ashore.step(want, dt); showPurse();
  if (strand?.live(dt, time) === 'felled') { const C = ship.moored?.beach; if (C) { C.wood = (C.wood ?? 0) + 1; for (const q of strand.felled) land.userData.fell(q[0], q[1]); sound('hit'); call(C.wood < STRAND.wood ? `Down she comes! The work on the ship goes quicker. ${STRAND.wood - C.wood} more would help.` : 'That is wood enough. They are working like demons over there!', 'good', 5); } }
  if (war) feet.near = null; const p = feet.near; $('prompt').hidden = !p || !!chat.length; if (p && $('prompt').dataset.id !== p.id) { $('prompt').dataset.id = p.id; $('prompt').textContent = `${p.text} (E)`; }
}
const hurt = (s) => damageList(s.rig).length > 0 || s.hull < (s.tired ? HULL.old : 100) - 0.5, needsYard = () => line().some(hurt); // any ship of yours that is in
let seen = '', fastTide = false, tideClock = 20;
function showDamage() {
  const l = damageList(ship.rig), g = ship.ground, near = nearDock(ship, port), tied = !!ship.moored?.fast; if (ship.hull < 99.5) l.push(`Hull ${Math.round(ship.hull)}%`); if (ship.crew < roomFor(ship) - 0.5) l.push(`Crew ${muster(ship)}`);
  $('damage').hidden = !l.length && !g && !near && $('hookb').hidden; $('hurt').textContent = l.join(', '); $('hurt').hidden = !l.length;
  const { rising, left } = tideTurn(tideClock), top = bestHull(ship, foeAway());
  $('tnow').textContent = `${rising ? 'rising, high' : 'falling, low'} in ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
  { const t = dated(chart.v.day); if ($('dayl').textContent !== t) $('dayl').textContent = $('waysd').textContent = t; } $('hourl').hidden = !nights(); if (nights()) $('hourl').textContent = hourWord(); $('lampb').hidden = !nights() || night.dark < 0.15 || !!ship.moored; $('lampb').textContent = night.lit ? 'Lanterns lit' : 'Lanterns out'; $('lampb').setAttribute('aria-pressed', night.lit); $('tnow').parentElement.hidden = !on.tides && !ship.moored?.beach; $('log').dataset.want = !!(g || guide || ship.moored?.beach); document.body.classList.toggle('aground', !!g); $('shoal').style.color = ''; $('shoal').hidden = !g; if (g) $('shoal').textContent = `Aground: ${(g.short ?? 0).toFixed(1)} m short of water. Tide ${rising ? 'rising' : 'falling'}.`;
  $('work').hidden = $('tide').hidden = !g; if (g) { $('work').disabled = g.work; $('work').textContent = g.work ? `Heaving ${Math.round(g.p * 100)}%` : 'Work her off'; $('tide').setAttribute('aria-pressed', fastTide); }
  $('mend').hidden = !canMend(ship.rig) || !!g; $('mend').disabled = !!ship.repair; $('tieup').hidden = !near; $('tieup').textContent = Math.abs(ship.speed) < DOCK.slow ? 'Tie up' : 'Tie up (slow down first)';
  $('harbour').hidden = !tied; for (const k of ['trade', 'refit', 'rum', 'yard']) $(k).hidden = on.ashore; $('hname').textContent = `${ship.moored?.road ? 'Ashore at' : 'In harbour:'} ${here.D.name}`; $('castoff').textContent = ship.moored?.road ? 'Row back to the ship' : 'Cast off'; if (tied) showMarket(); showBoard2(); $('refit').disabled = !needsYard(); $('rum').disabled = !!ship.moored?.drunk; { const h = hire(ship, purse.silver, line().slice(1)); $('hire').hidden = on.hands || on.ashore || !h.want; $('hire').textContent = `Take on ${h.n || h.want} hands: ${h.n ? h.cost || 'no' : h.want * 3} silver`; $('hire').disabled = !h.n; } $('state').textContent = needsYard() ? `${hurt(ship) ? 'She needs work.' : ''}${line().slice(1).filter(hurt).map((s, i) => `${hurt(ship) || i ? ' ' : ''}The ${s.name} needs work.`).join('')}${on.ashore ? ' The shipwright is ashore.' : ''}` : ship.crew < roomFor(ship) * 0.9 ? `She is sound, but short of hands.${on.hands ? ' Try the tavern.' : ''}` : ship.tired ? 'She is old and slow, but she will serve. Take a better one.' : 'She is sound and ready.'; { const thin = line().slice(1).filter((s) => s.crew < roomFor(s) * 0.9); if (thin.length) $('state').textContent += ` ${thin.map((s) => `The ${s.name} has a crew of ${muster(s)}`).join('. ')}.`; }
  $('plug').hidden = ship.hull >= HULL.stopped - 0.5 || (!!ship.moored && !ship.moored.hook) || !!ship.board || !!ship.gone || !!ship.struck || !!ship.last; showHook(); $('hookb').hidden = enemy !== 'open' || !!ship.moored || !!pass.on || affairs.siege || !!cantHook(ship, shore, foeAway()); $('hookb').textContent = offTown() ? 'Drop anchor, to row ashore (V)' : 'Drop anchor (V)'; $('plug').disabled = !ship.plug && (ship.hull >= top - 0.5 || !!ship.repair); $('plug').textContent = ship.plug ? `Mending hull to ${top}%: stop (H)` : ship.hull >= top - 0.5 ? 'Stop clear of her to mend more' : 'Mend hull (H)';
  beachCard();
  $('mend').textContent = ship.repair ? `Working ${Math.min(99, Math.round(ship.repair.t / ship.repair.total * 100))}%` : ship.rig.mast === 'down' ? 'Rig jury mast' : 'Patch sails';
}

// ---- guns
let shells = [], kick = 0, foeKick = 0;
/** Something heavy: a mast going over, two hulls meeting. at: where, if it is anywhere. */
const boom = (vol, at = null) => sound('boom', at ? { x: at.x, y: at.y ?? 2, z: at.z, vol } : vol);
/** One gun: the flash, the smoke and the report are a single thing, made in one place. wait: seconds from now for the report. */
function report(b, vol, wait = 0) { const at = { x: b.x, y: b.y, z: b.z, vol, wait }; fx.muzzle(b, carried('cannon', at).gain, wait); sound('cannon', at); if (b.shot === 'chain') sound('chain', { ...at, vol: 0.9 }); }
// ---- boarding
const orderBtns = Object.keys(ORDERS).map((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.append(`${i + 1}  ${ORDERS[k].name}`); b.onclick = () => giveOrder(k); $('orders').append(b); return [k, b]; });
function giveOrder(k) { if (ship.board) ship.board.order = k; for (const [n, b] of orderBtns) b.setAttribute('aria-pressed', ship.board?.order === n); }
function showBoard() { const on = !!ship.board; $('melee').hidden = !on; if (!on) { if (eyes.C.on) captainView(false); $('duel').hidden = true; duel.group.visible = false; } $('helm').style.visibility = on ? 'hidden' : ''; giveOrder(ship.board?.order); }
$('grapple').onclick = () => { if (ship.board) return; if (hulk.comrade) return call('She is on our side, Captain!', 'warn', 3); if (enemy === 'open' && !hulk.struck && noFoe(hulk) && kin(affairs.saga.repute, colours, nationOf(hulk))) return call(FRIENDS, 'warn', 5); const ready = (crack(hulk) || openly()) && !hulk.anchored, sly = ((!!hulk.mind?.calm && !hulk.mind.wary) || time - startled < 6 || !!hulk.anchored) && !ready && !watched(hulk), awake = watched(hulk) && !hulk.struck, [few0, each] = TWEAKS.harbour.rescue, no = grapple(ship, hulk, sly && !hulk.struck, awake && !hulk.guard ? Math.round(few0 + each * ship.crew) : 0); if (no) return call(no, 'warn', 2); if (!hulk.struck) rouse(true); affairs.attacked(hulk); provoke(hulk); setHelm(0); setSail(0); if (hulk.mind) hulk.mind.orders.sail = 0; showGuns(); showBoard(); if (cam.chase) setChase(false); setFollow(true); cam.was = { az: cam.az, pitch: cam.pitch, goal: 140 }; cam.pitch = -6; bare = 20; call(ship.board.help ? 'Grapples away! They were waiting for us, and boats are pulling off from the shore to help her!' : crack(hulk) || awake ? 'Grapples away! But they were waiting for us!' : 'Grapples away!', crack(hulk) || awake ? 'warn' : 'good', 3); };
$('loose').onclick = () => { if (ship.board?.stage !== 'fight') return; cutLoose(ship); call('Cut the lines! Back to the ship!', 'warn', 2.5); };
// ---- the captains' duel
const duel = makeDuel(), swords = duelControls(() => { const b = raid?.on ? raid.bout : bout ?? ship.board?.bout ?? eyes.bout; return b?.over ? null : b; }, sound), eyes = makeCaptain(camera, hulkShip); scene.add(camera); hulkShip.body.add(duel.group); let duelEnd = 0;
let wantEyes = true, townEyes = false; try { const v = JSON.parse(localStorage.getItem('weather-gage.view') ?? 'null'); if (v) { wantEyes = v.deck !== false; townEyes = v.town === true; } } catch { /* the usual views */ }
const keepView = () => { try { localStorage.setItem('weather-gage.view', JSON.stringify({ deck: wantEyes, town: townEyes })); } catch { /* until the page closes */ } };
/** A fight ashore, or on your own deck: from beside your captain, or through his eyes. */
function duelView(D, dt) {
  D.update(bout, time, dt); swords.show(bout); D.group.updateMatrixWorld(); const p = D.push, first = townEyes && !bout.over; D.me.group.visible = !first; eyes.arm.visible = first; $('dview').hidden = false; $('dview').textContent = first ? 'Outside view (V)' : 'Captain’s eyes (V)'; camera.up.set(0, 1, 0);
  if (first) { eyes.wield(bout.me, null, time, dt); D.group.localToWorld(camera.position.set(p - 1.2, 2.02 + Math.sin(time * 1.7) * 0.01, 0)); camera.lookAt(D.group.localToWorld(probe.set(p + 1, 1.75, 0))); }
  else { const mid = D.group.localToWorld(new THREE.Vector3(p, 1.7, 0)), at = D.group.localToWorld(probe.set(p - 4.6, 2.7, 3.1)); camera.position.lerpVectors(mid, at, bout.deck ? 1 : Math.max(0.45, ashore.room(mid, at) / mid.distanceTo(at))); camera.lookAt(D.group.localToWorld(probe.set(p + 0.7, 1.2, 0))); }
}
const otherView = () => { townEyes = !townEyes; keepView(); }, endView = (D) => { D.me.group.visible = true; eyes.arm.visible = false; $('dview').hidden = true; };
$('dview').onclick = () => { if (bout) otherView(); };
// ---- a fight on your own deck, for the captain's place
const deckFight = makeDuel('captain', 'bruiser');
function deckDuel(name, skill, then) {
  if (!on.swords) return then(env.rng() < 0.55); closeAsk(); keys.clear(); closeGlass(); setChase(false); sloop.body.add(deckFight.group); deckFight.group.position.set(0, sloop.onDeck(sloop.G.D.duel), sloop.G.D.duel); deckFight.group.rotation.y = Math.PI / 2; deckFight.group.visible = true; deckFight.start(); $('melee').hidden = true; $('helm').style.visibility = 'hidden'; document.body.classList.add('duelling');
  bout = Object.assign(newBout(skill, 90, true), { deck: true, then }); boutEnd = 0; swords.open(name); call('Room there! Stand back from them!', 'warn', 3);
}
function deckStep(dt) {
  for (const e of stepBout(bout, env.rng, dt)) { swords.tell(e); if (e.type === 'clash' || e.type === 'glance') { const at = deckFight.cross(e.line); fx.spark(at.x, at.y, at.z); } if (e.type === 'won') swords.say('Enough! They yield!'); if (e.type === 'lost') swords.say('You are beaten!'); } fx.step(dt, wind, target.height, extras()); env.slope = float(ship, ride, dt); if (sayLeft > 0 && (sayLeft -= dt) <= 0) $('say').hidden = true;
  if (!bout.over || (boutEnd += dt) < 2) return; const { then, over } = bout; bout = null; endView(deckFight); deckFight.group.visible = false; swords.close(); $('helm').style.visibility = ''; document.body.classList.remove('duelling'); sloop.man(heads(ship)); camera.fov = 36; then(over === 'won');
}
function captainView(on, out = false) {
  if (on) { const h = hulk.heading * rad, s = Math.sign((ship.x - hulk.x) * Math.cos(h) + (ship.z - hulk.z) * Math.sin(h)) || 1; eyes.start(s); ship.board.eyes = true; ship.board.pace = 0.42; } else { eyes.stop(out); if (ship.board) { ship.board.eyes = false; ship.board.pace = out ? 0.7 : 1; } if (document.pointerLockElement) document.exitPointerLock(); swords.close(); camera.fov = 36; camera.up.set(0, 1, 0); }
  document.body.classList.toggle('fp', on); $('aim').hidden = !on; if (!cam.chase) scenery(on); $('melee').hidden = !ship.board || !!ship.board.bout; $('eyes').textContent = on ? 'Outside view (V)' : 'Captain\u2019s eyes (V)';
}
$('eyes').onclick = () => { const B = ship.board; if (!B || B.bout || !on.swords) return; wantEyes = !wantEyes; keepView(); if (B.stage === 'fight' && !eyes.C.out) captainView(wantEyes); };
view.addEventListener('click', () => { if (eyes.C.on || feet.on) view.requestPointerLock?.()?.catch?.(() => {}); });
addEventListener('mousemove', (e) => { if (document.pointerLockElement !== view) return; if (eyes.C.on) eyes.look(e.movementX * 0.12, e.movementY * 0.1); else if (feet.on) ashore.look(e.movementX * 0.14, e.movementY * 0.12); });
const down = (...k) => (k.some((x) => keys.has(x)) ? 1 : 0);
function captainStep(dt) {
  const B = ship.board, want = { ahead: down('arrowup') - down('arrowdown'), side: down('arrowright') - down('arrowleft') }; // the left hand has the sword, the right hand walks
  for (const e of eyes.step(want, ship, hulk, env.crew, env.rng, dt)) {
    if (e.type === 'met') { swords.open('Her hand'); $('melee').hidden = true; } else if (e.type === 'chief') { if (challenge(ship, hulk, env.crew)) { eyes.duel(B.bout); duelEnd = 0; $('melee').hidden = true; swords.open(hulk.captain ?? 'Her mate'); call(`${hulk.captain ?? 'Her mate'} turns to face you!`, 'warn', 3); } }
    else if (e.type === 'felled') { swords.close(); $('melee').hidden = false; call('He is down! On, aft, to her captain!', 'good', 2.5); } else if (e.type === 'beaten') { captainView(false, true); call('You are hurt! The men drag you back!', 'bad', 4); }
    else fence(e);
  }
}
function fence(e) { swords.tell(e); if (e.type === 'clash' || e.type === 'glance') { const at = eyes.C.on ? camera.localToWorld(probe.set(sideOf(e.line) * 0.3, isHigh(e.line) ? 0.12 : -0.35, -1.6)) : duel.cross(e.line); fx.spark(at.x, at.y, at.z); } if (e.type === 'hit') shake = Math.max(shake, e.on === 'me' ? 0.6 : 0.2); }
$('dare').onclick = () => { if (eyes.C.on || !on.swords) return; if (!challenge(ship, hulk, env.crew)) return; $('melee').hidden = true; const h = hulk.heading * rad, s = Math.sign((ship.x - hulk.x) * Math.cos(h) + (ship.z - hulk.z) * Math.sin(h)) || 1; { const z = hulkShip.G.D.duel; duel.group.position.set(0, hulkShip.onDeck(z) + 0.02, z); } duel.group.rotation.y = -s * Math.PI / 2; duel.group.visible = true; duel.start(); duelEnd = 0; swords.open(hulk.captain ?? 'Her mate'); call('Stand back! This is between captains!', 'warn', 3); };
function dueling(dt) {
  const b = ship.board.bout; for (const e of stepBout(b, env.rng, dt)) { fence(e); if (e.type === 'won') swords.say('He yields!'); if (e.type === 'lost') swords.say('You are beaten!'); }
  if (!b.over || (duelEnd += dt) < 2.6) return []; duel.group.visible = false; swords.close(); const won = b.over === 'won', r = settle(ship, hulk, won); if (!won && eyes.C.on) captainView(false, true); if (!won && ship.board) { showBoard(); call('Our captain is beaten back! The men lose heart!', 'bad', 4); } return r;
}
function boarding(dt) {
  if (eyes.C.on && !ship.board.bout?.over) captainStep(dt); if (!ship.board) return;
  for (const q of [ship, hulkState]) q.set = Math.max(0, q.set - dt * 1.6); // sails let fly at once: every hand is wanted at the rail
  for (const e of [...stepBoarding(ship, hulk, env, crewOf(hulk), wind.from, wind.now, dt), ...(ship.board?.bout ? dueling(dt) : [])]) {
    if (e.type === 'bite') call('They bite! Haul her in!', 'good', 3);
    if (e.type === 'rally') call('They have found their wits and their swords!', 'warn', 3);
    if (e.type === 'fight') { call(ship.board.surprise ? 'Boarders away! They never saw us coming!' : 'Boarders away!', 'good', ship.board.surprise ? 3 : 1.6); eyes.C.out = false; if (wantEyes && on.swords) captainView(true); }
    if (e.type === 'stance') { $('cry').textContent = STANCES[e.stance].cry; if (ship.board && ship.board.told++) call(STANCES[e.stance].cry, 'warn', 3); }
    if (e.type === 'round') { const m = boarders.men[Math.floor(Math.random() * 4)], at = m.getWorldPosition(probe.clone()); if (ship.board?.order === 'volley') { fx.pistol(at.x, at.y + 1.6, at.z); boom(0.07, at); } else if (!eyes.C.on) fx.chips(at.x, at.y + 1.2, at.z); }
    if (e.type === 'clear') { call('We are clear of her!', 'warn', 3); cam.goal = 140; }
    if (e.type === 'beaten') { ship.tired = false; if (ship.last) { crossOver(); continue; } hulk.taken = true; laurels(); prizes++; first('prize'); const shot = locker.plunder(ship, env.rng), men = `${shot ? ' There was chain and grape in her locker.' : ''}`; load(); const cry = e.easy ? 'She is ours, without a blow!' : e.duel ? 'Her captain yields! The ship is ours!' : 'Her deck is ours!'; call(cry, 'good', 6); if (enemy === 'hulk') hulk.wait = 4; else takeHer(men); }
    if (e.type === 'thrown' && ship.last) { ship.struck = false; goDown('Our boarders are beaten, and she is gone from under us!'); } else if (e.type === 'thrown') { setSail(0); finish(`You have struck to ${hulk.captain ?? 'the enemy'}.`, 'Our boarders are beaten! We must strike!', false); }
    if (['clear', 'beaten', 'thrown'].includes(e.type)) { showBoard(); setTimeout(() => { if (!ship.board && cam.was) { Object.assign(cam, cam.was); cam.was = null; } }, 3500); }
  }
}
let prizes = 0;
// ---- prizes: what to do with her, the ships that follow you, and the money
const purse = newPurse(), fleet = [], spares = []; let asked = null, askedAt = 0;
function ask(title, text, ways, table = null) { asked = ways; askedAt = performance.now(); $('ptitle').textContent = title; $('ptext').textContent = text; $('pways').replaceChildren(...ways.map((w, i) => { const b = document.createElement('button'), h = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; h.textContent = `${i + 1}  ${w.name}`; s.textContent = w.no ?? w.words; b.append(h, s); b.disabled = !!w.no; b.onclick = () => { closeAsk(); w.act(); }; return b; })); $('pcmp').replaceChildren(...(table ? [table] : [])); $('prize').hidden = false; document.body.classList.add('asking'); }
/** The two ships side by side, over the figures. */
function pictured(s, table) { const box = document.createElement('div'), row = document.createElement('div'); row.className = 'pics'; for (const q of [s, ship]) { const f = document.createElement('figure'), i = document.createElement('img'), c = document.createElement('figcaption'), k = callIt(q); i.src = pictureOf(q); i.alt = ''; c.textContent = `${q.name ?? OURS}, ${k}${q === ship ? ' (yours)' : ''}`; f.append(i, c); row.append(f); } box.append(row, table); return box; }
function closeAsk() { asked = null; $('prize').hidden = true; document.body.classList.remove('asking'); }
const sailors = (n) => `${Math.round(n)} ${Math.round(n) === 1 ? 'hand' : 'hands'}`, looks = (s) => `hull ${Math.round(s.hull)}%, rig ${Math.round(rigHealth(s))}%`;
/** Her people first: who will come, and what to do about the rest. Then the ship. */
function takeHer(men) {
  const s = hulk, all = Math.floor(s.crew), free = berthsFor(line(), train().length < places() ? needs(s) : 0); settled(s); s.known = 4; if (all < JOIN.least || free < 1 || s.joined) return prizeCard(men);
  const m = affairs.muster(s), glad = Math.min(m.will, free), rest = Math.min(all - glad, free - glad), of = m.who && SKILLS[m.who.k].name, put = (n) => { if (n < 1) return ''; s.crew -= n; s.thin = true; const was = line().map((q) => q.crew), over = n - sendAboard(line(), n).reduce((a, [, k]) => a + k, 0); ship.crew += over; const w = whither(line().map((q, i) => [q, Math.round(q.crew - was[i])]).filter(([, k]) => k > 0)); showDamage(); return w; }; // more than there are berths for wait on your deck, to sail the prize
  const LOT = { trader: 'They were poorly paid, and worse fed.', black: 'They know the trade already.', navy: 'The King’s men stand very straight, and say nothing.', other: 'They look you over, as you look at them.' }; setSail(0); $('over').hidden = true;
  const after = (n, k = 0) => prizeCard(`${men}${n ? ` ${n} of her people ${n === 1 ? 'has' : 'have'} joined you${k ? `, and ${k} more ${k === 1 ? 'was' : 'were'} forced` : ''}.` : k ? ` ${k} of her people ${k === 1 ? 'was' : 'were'} forced aboard.` : ''}`);
  ask('Her crew', `There are ${all} of them on the deck of the ${s.name}. ${LOT[m.sort]} You have berths for ${free} more${train().length < places() ? `, counting the ${needs(s)} it takes to sail her` : ''}.`, [
    { name: 'Ask who will join us', words: 'Equal shares, by the articles, and nobody made to sign. A happy crew and a merciful name bring more of them forward.', act() {
      const w = put(glad); if (m.who?.glad) affairs.signOn(m.who); if (glad) sound('huh'); const a = [{ name: glad ? 'Welcome them, and leave the rest' : 'Then leave them be', words: 'Nobody sails with you against his will. The others go with the ship, or in the boat, with food and water.', act: () => after(glad) }], prize = m.who && !m.who.glad;
      if (rest > 0) a.push({ name: rest < all - glad ? `Force ${rest} of the rest` : 'Force the rest as well', words: `${rest} more ${rest === 1 ? 'hand' : 'hands'}${prize ? `, and the ${of}` : ''}. Your own people will not like it, some of the new ones will run at the next ports unless this is a happy ship, and it will be talked about.`, act() { const x = put(rest); T.pressed += rest; affairs.forced(rest, s); if (prize) affairs.signOn(m.who, true); sound('clash'); call(`${rest} forced aboard${x}. Watch them in port, Captain.`, 'warn', 6); after(glad, rest); } });
      ask(glad ? `${glad} ${glad === 1 ? 'steps' : 'step'} forward` : 'Nobody moves', `${glad ? `${glad === 1 ? 'One' : glad} of the ${all} will sail with you${w}.` : `None of the ${all} will come.`}${m.will > glad ? ` ${m.will - glad} more would have come, but there is no berth for them.` : ''}${m.who ? (m.who.glad ? ` And ${m.who.name}, her ${of}, comes too, and asks no fee.` : ` Her ${of}, ${m.who.name}, looks hard at the horizon.`) : ''}`, a); } },
    { name: 'Take nobody', words: 'You have hands enough, and fewer to share the plunder with.', act: () => after(0) }]);
}
function prizeCard(men) {
  const s = hulk; s.known = 4; settled(s); if (hidden(s)) s.bared = true; nameHer(); const found = findGlass(s), v = appraise(s, env.rng), no = cantKeep(ship, train(), s, places(), tooMany(affairs.saga)), swapped = cantKeep(ship, train(), ship, places(), tooMany(affairs.saga)), room = typeOf(s).places.length; setSail(0); $('over').hidden = true;
  const T0 = s.mind?.trader, load0 = cargo.tons(s), room0 = [ship, ...near()].reduce((a, q) => a + cargo.spare(q), 0), goods = load0 ? ` In her hold: ${cargo.list(s.cargo)}.` : '', left = load0 > room0 ? ` You have room for ${room0} tons.` : '';
  const plunder = () => { const [n] = cargo.shift(s, [ship, ...near()]); return n ? ` ${n} tons of cargo aboard.` : ''; };
  ask(`The ${s.name} is yours`, `She is ${aShip(s)}, with ${gunsWord(s)}${s.battery < room ? ` and ports for ${gunsOf({ type: s.type })}` : ''}. She has ${looks(s)}, and would fetch about ${v} silver in port. There is ${s.chest} silver in her chest.${goods}${spy.sweetWord(s) ? ` ${spy.sweetWord(s)}` : ''}${found}${affairs.halves(s)}${men}`, [
    { name: 'Keep her', words: `${needs(s)} of your hands sail her${load0 ? ', cargo and all,' : ''} and she follows you. Sell her in port.`, no, act() { word('taken'); join(); done(`The ${s.name} sails with you.`, 'Hands aboard her! She will follow us!'); } },
    { name: 'Make her your own', words: `You take her, and the ${ship.name ?? OURS} follows with ${needs(ship)} hands. ${typeOf(s).words}${s.trim < 0.9 ? ' But she was built for cargo: slow, and with few guns.' : ''}`, no: swapped, act() { word('taken'); ship.name ??= OURS; swap(ship, s); purse.plunder += s.chest; s.chest = 0; sloop.trade(hulkShip); wake.trail.length = 0; load(); join(); done(`You command the ${ship.name}. The ${s.name} follows you.`, 'She is a fine ship, Captain!'); } },
    { name: 'Strip and burn her', words: `Take her silver${load0 ? ', her cargo' : ', her rum'} and her canvas. Your sails and spars are made good.${left}`, act() { word('burned'); const c = plunder(), n = strip(ship, s, purse); sound('coin'); done(`The ${s.name} is burned. ${n} silver in the chest.${c}`, 'Fire her! Stand clear!'); } },
    T0 ? { name: 'Take her goods and let her go', words: `Her silver and her cargo come across, and nobody is hurt. Less fear of you, and others strike sooner.${left}`, act() { word('freed'); const c = plunder(), n = s.chest; purse.plunder += n; s.chest = 0; sound('coin'); release(ship, s, purse); ship.morale = Math.min(100, ship.morale + 7); done(`You let the ${s.name} go. ${n} silver in the chest.${c}`, 'They are glad to be alive, Captain!'); } }
    : { name: 'Let her go', words: 'The crew grumble, but others will strike to you sooner, and sailors will trust you.', act() { affairs.freed(s); release(ship, s, purse); done(`You let the ${s.name} go. They will talk of it in every port.`, 'They are cheering us, Captain!'); } }], pictured(s, sideBySide(s, ship, [s.name, ship.name ?? OURS])));
}
/** Every ship that sails with you, a partner's too; and how many may. */
const train = () => fleet.filter((f) => !f.s.gone), places = () => mostShips(affairs.saga) - 1;
const near = () => mine().filter((f) => !f.s.gone && !f.s.beach && Math.hypot(f.s.x - ship.x, f.s.z - ship.z) < PRIZE.near).map((f) => f.s), word = (what, as = what) => { if (hulk.mind?.trader) spread(alarm, what); affairs.did(as, hulk); };
function done(text, cry) { { const n = Math.floor(ship.crew - roomFor(ship)); if (n > 0) { ship.crew -= n; const k = n - sendAboard(line(), n).reduce((a, [, q]) => a + q, 0); if (k > 0) call(`There is no berth for ${k} of the new hands. They go in the boat, with food and water.`, 'warn', 6); } } finish(text, cry, true); saveIn = Math.min(saveIn, 2); }
function join() { // she leaves the enemy's place on the board, and takes one of her own in your line
  const s = hulk; man(ship, s); const v = berthFor(s); v.look.trade(hulkShip); fleet.push(v);
  hulk = hulkState = { ...newFoe(s.x, s.z, s.heading), name: s.name, captain: s.captain, gone: 99, joined: true, taken: true, struck: true }; hulkShip.group.visible = false; hulk.mind.calm = true;
}
function berthFor(s) { // a place in your line: a model, a wake and a sea of her own
  const v = spares.pop() ?? { look: makeShip({ paint: [0x4b3a30, 0x3d2f28, 0xa8322a], flag: 0x1f2430 }), wake: makeWake() }; v.look.group.rotation.order = 'YXZ'; scene.add(v.look.group); v.look.mend(); v.look.group.visible = v.wake.mesh.visible = true; v.wake.trail.length = 0;
  return { s, ...v, ride: { heave: 0, pitch: 0, roll: 0 }, env: { gust: 0, slope: 0, crew: 1, rng: env.rng } };
}
function leave(f) { f.look.group.visible = f.wake.mesh.visible = false; spares.push({ look: f.look, wake: f.wake }); }
/** You are at the jetty or on the sand: your other ships drop anchor close by, and weigh when you do. True while she lies there. */
function liesBy(s, dt) {
  const m = s.mind, B = ship.moored?.beach?.site, there = ship.moored && !ship.gone && (ship.moored.fast || B || (ship.moored.hook && ship.moored.hook.up === null)) && !affairs.siege; if (s.beach) { m.spot = s.beach.far; return false; } if (!there) { m.spot = null; m.lag = 0; s.scrub = null; s.asked = s.hailed = false; if (s.anchored) { weigh(s); m.next = 0; } return false; }
  if (!m.spot) { const at = B ?? (ship.moored.fast && !ship.moored.road ? port.berth : ship), out = B ? Math.atan2(B.nx, -B.nz) / rad : 90; m.spot = anchorage(s, at, out, shore, [...others(), ship, ...fleet.filter((q) => q.s !== s).flatMap((q) => [q.s, ...(q.s.mind.spot ? [q.s.mind.spot] : [])])]); m.lag = 0; } if (!m.spot) return false;
  if (!s.anchored) { const d = Math.hypot(m.spot.x - s.x, m.spot.z - s.z); m.lag += dt; if (!s.ground && !s.off && (d < 28 || (d < 130 && m.lag > 45) || (d < 200 && m.lag > 75)) && swings(s, s.x, s.z, shore)) { dropHook(s); call(`The ${s.name} has dropped anchor close by.`, '', 3); }
    else if (m.lag > 80 && !s.ground && !s.off) { const k = 5 * dt / Math.max(d, 1), x = s.x + (m.spot.x - s.x) * k, z = s.z + (m.spot.z - s.z) * k; if (shore(x, z) < -12) { Object.assign(s, { x, z, speed: 0, set: Math.max(0, s.set - dt) }); return true; } } } // she could not fetch it under sail: the boats tow her in
  if (!s.anchored) return false; const heel = s.heel; swing(s, null, 0, wind.from, false, env.rng, dt); tend(s, heel, env, dt); return true;
}
// ---- your other ships at the beach: a mate takes her round while you are in port, out of your sight
/** In a town, or lying off it after you have been ashore. */
const inTown = () => !!ship.moored && !ship.gone && !affairs.siege && (!!ship.moored.fast || (!!ship.moored.hook?.been && ship.moored.hook.up === null)), unseen = (s) => !!s.beach?.hid;
/** null when she may go, or why not. */
function cantSend(f) { const { s } = f; if (f.ally) return 'She is not yours, Captain.'; if (!inTown()) return 'Only while we are in port, Captain.'; if (s.beach) return `The ${s.name} has gone already, Captain.`; if (s.ground || s.off) return 'She is aground, Captain.'; if (!foul(s)) return `The ${s.name} is clean enough, Captain.`; return away(s) > PRIZE.near ? `The ${s.name} is not in yet. Give her time.` : null; }
/** Somewhere to seaward with deep water all the way, for her to steer for. */
function seaRoom(s) { for (const a of [90, 65, 115, 40, 140, 10, 170, -20, 200, -90]) for (const d of [430, 330, 230]) { const u = Math.sin(a * rad), v = -Math.cos(a * rad); let ok = true; for (let k = 20; ok && k <= d; k += 20) ok = shore(s.x + u * k, s.z + v * k) < -25; if (ok) return { x: s.x + u * d, z: s.z + v * d }; } return { x: s.x, z: s.z }; }
function sendToBeach(l) {
  const go = l.filter((f) => !cantSend(f)); if (!go.length) return call(l.length ? cantSend(l[0]) : 'They are all clean enough, Captain.', 'warn', 3); for (const { s } of go) { const far = seaRoom(s); weigh(s); s.mind.next = 0; s.mind.lag = 0; sendOff(s, far); }
  call(go.length > 1 ? `The ${go.map((f) => f.s.name).join(' and the ')} are standing out to careen. They should be back in about ${Math.round(TWEAKS.beach.time / 60)} minutes.` : `${go[0].s.mind.mate.name} is taking the ${go[0].s.name} round to a beach. She should be back in about ${Math.round(TWEAKS.beach.time / 60)} minutes.`, 'good', 5); showFleet();
}
const eyed = new THREE.Vector3(), inPicture = (s) => { eyed.set(s.x, 5, s.z).project(camera); return eyed.z < 1 && Math.abs(eyed.x) < 1.15 && Math.abs(eyed.y) < 1.25; };
/** One step for a ship that has gone. True while she is out of sight. */
function atBeach(f, dt) {
  const { s } = f; if (!inTown()) { offBeach(f); return false; } const e = stepAway(s, inPicture(s), dt); if (e === 'hid') f.wake.trail.length = 0;
  if (e === 'back') { s.mind.spot = null; s.mind.lag = 0; call(`The ${s.name} is coming back from the beach, clean as a new pin.`, 'good', 5); } return unseen(s);
}
/** You leave before she is done: she comes as she is. */
function offBeach(f) { if (!f.s.beach) return; const p = comeAway(f.s); f.s.mind.spot = null; f.s.mind.lag = 0; if (p !== null && !f.s.gone) call(p < 0.03 ? `The ${f.s.name} has come away with us, before the scraping had begun.` : `The ${f.s.name} has come off the beach early, ${Math.round(p * 100)}% done.`, 'warn', 5); }
let askIn = 0;
/** A mate whose ship is foul asks once in each port, when nobody else is talking to you. If you have gone ashore already he finds you in the street; walk on without a word, and he asks again when you are back at the harbour. */
function matesAsk(dt) {
  if (!ship.moored?.fast || !inTown()) { askIn = TWEAKS.beach.wait; return; } if ((feet.on && feet.near && feet.near.id !== 'ship') || chat.length || asked || bout || war || cards.C.open || skiff || regatta.on || regatta.open || !$('ledger').hidden) { askIn = Math.max(askIn, 1.5); return; } if ((askIn -= dt) > 0) return;
  const want = mine().filter((f) => !f.s.gone && wantsBeach(f.s) && !cantSend(f)), f = want.find((q) => !q.s.asked && !(feet.on && q.s.hailed)); if (!f) return; askIn = TWEAKS.beach.wait; const { s } = f, street = feet.on, told = (l) => { for (const q of want) q.s.hailed = false; for (const q of l) q.s.asked = true; hush(); }; if (street) for (const q of want) q.s.hailed = true; else s.asked = true;
  speak(s.mind.mate.name, `The ${s.name} is foul below, Captain. It costs her ${slower(s, FOUL.drag)}% of her speed. May I take her round to a beach and scrape her? We would be back in about ${Math.round(TWEAKS.beach.time / 60)} minutes.`, [['Go', () => { told([f]); sendToBeach([f]); }], ...(want.length > 1 ? [['All of you go', () => { told(want); sendToBeach(want); }]] : []), ['Not now', () => told([f])]]); if (street) hail = TWEAKS.beach.hail;
}
function convoy(world, dt) {
  world.train = train().length; const past = (s) => !s || (s.fort && affairs.siege !== s) || s.gone || s.taken || s.struck || s.away || s.freed || !s.mind; if (fought && past(fought)) { fought = before && before !== fought && !past(before) && away(before) < 900 ? before : null; before = null; } /* a stray ball may bring in a bystander, who gives up at once: then they go back to the ship you were fighting */ if (order !== 'follow' && past(target1)) { setOrder('follow', true); if (fleet.some((f) => !f.s.gone)) call('Fall in astern!', 'good', 2.5); } // an order is about one ship, and ends with her
  for (const f of fleet) if (f.order && f.order !== 'follow' && past(f.target)) f.order = f.target = null;
  turnOn(!!ship.board || !!ship.moored || !!ship.gone); let place = 0; fleet.forEach((f) => { const { s } = f; if (s.gone) return; const n = place++; Object.assign(f.env, { gust: gustAt(s.x, s.z), crew: env.crew, from: wind.from, limit: env.limit, hold: !!ship.board || !!ship.moored }); if (s.beach && atBeach(f, dt)) return; if (liesBy(s, dt)) { f.env.slope = float(s, f.ride, dt); f.wake.step(s, dt); return; } const was = s.mind.duty, tired = s.mind.spent, siege = affairs.siege, will = f.order ?? order, mark = f.aid ?? (will === 'follow' ? siege ?? fought : f.order ? f.target : target1), duty = f.aid ? dutyOf(s, 'attack', f.aid, f.env.hold) : will === 'follow' ? 'follow' : dutyOf(s, will, mark, f.env.hold), r = serve(s, ship, n, mark, duty, [ship, ...fleet.filter((q) => q !== f && !q.s.gone).map((q) => q.s)], world, f.env, port, dt), said = r.events; if (r.shells.length) { mateShells.push(...(mark?.fort ? affairs.lift(r.shells) : r.shells)); if (mark === hulk) attacked(true); } if (s.mind.spent && !tired && was === 'attack') call(`The ${s.name} is badly hurt. ${s.mind.mate.name} is breaking off!`, 'bad', 4); f.env.slope = float(s, f.ride, dt); f.wake.step(s, dt); if (!ship.gone) part(ship, s); for (const h of others()) if (!h.gone && !(ship.board && h === hulk)) part(h, s); for (const q of fleet) if (q !== f && !q.s.gone && !unseen(q.s)) part(q.s, s);
    { const d = Math.hypot(s.x - ship.x, s.z - ship.z), [out, back] = TWEAKS.fleet.left; if (d < back || ship.moored) f.left = false; else if (d > out && !f.left && duty === 'follow' && !ship.moored && !ship.gone && !ship.board && ship.speed > 2) { f.left = true; call(`The ${s.name} is dropping astern, Captain. Take in sail if you want her with us.`, 'warn', 5); } } /* said once, until she has caught up */
    for (const e of said) if (e.type === 'ground') call(`The ${s.name} has run aground!`, 'warn', 4); if (s.hull <= 0) { s.gone = 0.001; call(`The ${s.name} is going down!`, 'bad', 5); } });
  for (let i = fleet.length - 1; i >= 0; i--) { const f = fleet[i]; if (f.s.gone && (f.s.gone += dt) > 11) { fleet.splice(i, 1); leave(f); } }
  matesAsk(dt);
}
// Your other ships do nothing they are not told to. fought: the ship you have opened fire on yourself; they may fire on her from the line. target1: the one your last order was about.
let fought = null, before = null, target1 = null, order = 'follow', mateShells = [], prey = null, startled = -99;
const ORDER = { follow: ['Follow me (5)', 'Fall in astern!'], attack: ['Attack her (6)', 'Attack! Go for her!'], clear: ['Stay clear (7)', 'Keep out of range!'] }, orderFor = Object.keys(ORDER).map((k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ORDER[k][0]; b.onclick = () => setOrder(k); $('forders').append(b); return [k, b]; });
/** While you attack a fort: the nearest enemy ship that has come out to fight you, or nothing. */
const menace = () => { let v = null, d = TWEAKS.fleet.guard; for (const s of others()) if (s.mind && !s.gone && !s.comrade && !s.nobody && !s.away && !s.taken && !s.struck && !s.freed && !s.mind.calm && !s.mind.against && !(s.mind.trader && (!s.mind.bold || s.mind.plan === 'run'))) { const k = away(s) * (s === raider ? 0.6 : 1); if (k < d) { d = k; v = s; } } return v; };
let raider = null, firm = false; // the ship that some of the fleet have turned on; and whether you have said the fort comes first all the same
/** Part of your fleet turns on a ship that attacks you at a fort, the nearest first, and goes back to the fort when she is done with. An order you have given to one ship, or to stay clear, stands. */
function turnOn(busy) {
  const was = raider; raider = affairs.siege && !busy ? menace() : null; if (!raider) firm = false; const live = fleet.filter((f) => !f.s.gone), free = raider && !firm ? live.filter((f) => !f.order && (order === 'follow' || (order === 'attack' && target1?.fort)) && !f.s.mind.spent) : [], far = (f) => Math.hypot(f.s.x - raider.x, f.s.z - raider.z) - (f.aid ? 200 : 0);
  const go = free.sort((a, b) => far(a) - far(b)).slice(0, live.length < TWEAKS.fleet.split ? live.length : Math.ceil(live.length / 2)); for (const f of live) f.aid = go.includes(f) ? raider : null;
  if (go.length && raider !== was) call(go.length === live.length ? `${nameOf(raider)} is on us! ${live.length > 1 ? 'The fleet turns' : `The ${go[0].s.name} turns`} to fight her.` : `${nameOf(raider)} is on us! The ${go.map((f) => f.s.name).join(' and the ')} will see to her.`, 'warn', 5); else if (was && !raider && affairs.siege && !busy && live.length) call('That is her dealt with. Back to the fort!', 'good', 4);
}
/** What an order to attack or stay clear is about: the ship before you, or the fort, while you are attacking one. If a ship comes out to fight you there, the first order is about her, and the same order again is about the fort. now: what the last order was about. */
const quarryNow = (now = target1) => (affairs.siege ? (raider && now !== raider ? raider : affairs.siege) : null) ?? (hulk.mind && !hulk.gone && !hulk.struck && !hulk.taken && !hulk.comrade ? hulk : null), ofOurs = (s) => !s.fort && noFoe(s) && kin(affairs.saga.repute, colours, nationOf(s));
const FRIENDS = 'They’re friends, Captain! Hoist the black if you mean it.';
/** An order to one ship alone. It stands until she has done it, or until you give the whole fleet an order. */
function orderOne(f, k) { const foe = quarryNow(f.target); if (k !== 'follow' && !foe) return call('There is nobody to fight, Captain.', 'warn', 2.5); if (k === 'attack' && ofOurs(foe)) return call(FRIENDS, 'warn', 4); f.order = k; f.target = k === 'follow' ? null : foe; call(`The ${f.s.name}: ${k === 'follow' ? 'fall in astern!' : k === 'attack' ? (foe.fort ? 'go for the fort!' : 'go for her!') : 'keep out of range!'}`, 'good', 2.5); showFleet(); }
function setOrder(k, hush = false) { const any = fleet.some((f) => !f.s.gone); if (!hush && !any) return; const foe = quarryNow(); if (!hush && k === 'attack' && foe && ofOurs(foe)) return call(FRIENDS, 'warn', 4); if (!hush) for (const f of fleet) f.order = f.target = null; if (k !== 'follow' && !foe) return call(k === 'attack' ? 'There is no enemy to attack.' : 'There is nobody to stay clear of.', 'warn', 2.5); target1 = k === 'follow' ? null : foe; order = k; if (!hush) firm = !!raider && !!foe?.fort && k === 'attack'; for (const [n, b] of orderFor) b.setAttribute('aria-pressed', n === k); if (!hush) call(k === 'attack' && foe.fort ? 'Attack the fort! All of you!' : ORDER[k][1], 'good', 2.5); }
function laurels() { if (hulk.sung) return; hulk.sung = true; const up = fleet.filter((f) => !f.s.gone && learn(f.s)); if (up.length) setTimeout(() => call(up.map(({ s }) => `${s.mind.mate.name} of the ${s.name} is now a ${MATES[rank(s.mind.mate)].word} mate.`).join(' '), 'good', 5), 6200); }
let shipOpen = null; // the one whose line is unfolded
const clockOf = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function showFleet() { // your ships: who commands them, how they are, and what they are doing
  const list = fleet.filter((f) => !f.s.gone); $('fleetc').hidden = !list.length || !!ship.board || (!!ship.moored && !ship.moored.fast && !ship.moored.hook) || !!ship.gone; if ($('fleetc').hidden) return;
  while ($('flist').children.length < list.length) { const d = document.createElement('div'); d.innerHTML = '<button type="button" class="ship" aria-expanded="false"><span><b></b><span class="fine"></span></span><div class="bars"><i><u></u></i><i><u></u></i><span class="men"></span></div></button><div class="xtra" hidden><p class="fine"></p><div class="row"><button type="button">Take command</button><button type="button">Compare</button></div><div class="row"><button type="button" data-careen>Careen her</button></div><div class="row" data-orders><button type="button" data-o="follow">Follow</button><button type="button" data-o="attack">Attack</button><button type="button" data-o="clear">Stay clear</button></div></div>'; const its = () => fleet.filter((q) => !q.s.gone)[[...$('flist').children].indexOf(d)], [top, take, weigh] = d.querySelectorAll('button'); top.onclick = () => { const f = its(); if (f) { shipOpen = shipOpen === f.s ? null : f.s; showFleet(); } }; take.onclick = () => { const f = its(); if (f) command(f); }; weigh.onclick = () => { const f = its(); if (f) weighUp(f); }; d.querySelector('[data-careen]').onclick = () => { const f = its(); if (f) sendToBeach([f]); }; for (const b of d.querySelectorAll('[data-o]')) b.onclick = () => { const f = its(); if (f) orderOne(f, b.dataset.o); }; $('flist').append(d); }
  if (shipOpen && !list.some((f) => f.s === shipOpen)) shipOpen = null; $('forders').hidden = !!ship.moored || !(shipOpen || ship.guns.out || foeAway() < 900 || affairs.siege); { const t = quarryNow()?.fort ? 'Attack the fort (6)' : ORDER.attack[0], b = orderFor[1][1]; if (b.dataset.t !== t) { b.dataset.t = t; b.textContent = t; } }
  [...$('flist').children].forEach((d, i) => { const f = list[i], s = f?.s; d.hidden = !s; if (!s) return; const m = s.mind, no = cantCommand(f), [top, take] = d.querySelectorAll('button'), wide = shipOpen === s; top.setAttribute('aria-expanded', wide); d.querySelector('.xtra').hidden = !wide; d.querySelector('.row').hidden = !!f.ally; { const r = d.querySelector('[data-orders]'); r.hidden = !!ship.moored; for (const b of r.children) b.setAttribute('aria-pressed', (f.order ?? order) === b.dataset.o); } { const b = d.querySelector('[data-careen]'); b.parentNode.hidden = !!f.ally || !inTown() || !!s.beach || !foul(s); } take.dataset.ready = !no; take.title = no ?? `Take command of the ${s.name}`; d.querySelector('b').textContent = s.name; top.querySelector('.fine').textContent = s.beach ? (unseen(s) ? `careening, back in ${clockOf(backIn(s))}` : 'off to careen') : s.anchored ? (s.scrub ? 'scraping' : 'at anchor') : s.ground ? 'aground' : m.spent && m.duty === 'clear' ? 'breaking off' : m.duty === 'attack' ? ((f.aid ?? (f.order ? f.target : target1))?.fort ? 'attacking the fort' : 'attacking') : m.duty === 'clear' ? 'standing clear' : s.guns.out ? 'firing' : 'following'; d.querySelector('.xtra p').textContent = `${callIt(s)[0].toUpperCase()}${callIt(s).slice(1)}. ${f.ally ? `${m.mate.name} has her, your ally.` : `${m.mate.name} has her, a ${MATES[rank(m.mate)].word} mate.`} She needs ${needs(s)} hands to sail her.${foul(s) ? ` Weed below makes her ${slower(s, FOUL.drag)}% slower.` : ''}`; top.querySelector('.men').textContent = muster(s); const v = [s.hull, rigHealth(s), 0]; top.querySelector('.bars').title = `Hull ${Math.round(v[0])}%, rig ${Math.round(v[1])}%, crew ${muster(s)}`; v.forEach((q, k) => { const u = d.querySelectorAll('u')[k]; if (u) u.style.width = `${q}%`; }); });
}
/** Your own ship and one that follows you, side by side. */
// ---- the captain's clothes: ashore, on deck, in a fight, and in the small portrait
const helmsman = makeFigure('captain', 1.12), sit = makeSitter(renderer, () => { renderer.setRenderTarget(null); renderer.render(screen, flatCam); }); let dressed = '';
/** The captain's sword arm, lent to whoever plays the raid, and taken back in the captain's own sleeve. */
const lentArm = { arm: eyes.arm, wield: eyes.wield, dress: eyes.dress, home() { eyes.arm.visible = false; camera.add(eyes.arm); dressed = ''; dressUp(); } };
function dressUp() { const w = wearing(affairs.saga), k = `${w.k}${w.r}`; if (k === dressed) return; dressed = k; const L = outfit(w.k, w.r); dressCaptain(L); eyes.dress(L); $('mecapi').src = sit(w.k, w.r, true); }
const wardrobe = makeWardrobe(() => affairs.saga, sit, () => { dressUp(); saveIn = Math.min(saveIn, 2); }, () => openMenu(false)); $('mecap').onclick = () => openRobe();
function openRobe() { if (paused) { $('ledger').hidden = true; } else openMenu(true); if (!paused) return; $('menu').hidden = true; wardrobe.show(); }
/** You, on your own quarterdeck, in place of the painted captain. */
function standCaptain(dt) { const h = sloop.hands[0], F = helmsman; if (!h || !on2deck()) { F.group.visible = false; return; } if (F.group.parent !== sloop.body) sloop.body.add(F.group); const u = h.userData, [x, z] = u.home ?? [h.position.x, h.position.z]; h.visible = false; F.group.visible = true; F.group.position.set(x, sloop.onDeck(z), z); F.group.rotation.set(0, Math.sin(time * 0.23) * 0.5, -(ship.heel ?? 0) * rad * 0.6); F.to({ armR: [-0.35, 0.25], foreR: 0.7, armL: [0.1, 0.42], foreL: 1.5, nod: Math.sin(time * 0.5) * 0.05 }, dt, 5); }
const on2deck = () => !feet.on && !ship.board && !eyes.C.on && !bout && !strand && !ship.gone && sloop.hands[0].userData.down !== true;
// ---- pictures of ships, and the cards you sell them from
let studio = null; const lookOf = (s) => (s === ship ? sloop : s === hulk ? hulkShip : fleet.find((f) => f.s === s)?.look), pictureOf = (s) => { const l = lookOf(s); studio ??= makeStudio(renderer, () => { renderer.setRenderTarget(null); renderer.render(screen, flatCam); }); return l ? studio(l, s) : ''; };
const wordsFor = (v) => (v > 90 ? 'Sound' : v > 65 ? 'A little battered' : v > 35 ? 'Badly knocked about' : 'Hardly afloat'), shipCards = makeShipCards(() => mine().filter((f) => !f.s.gone).map((f) => {
  const s = f.s, fits = Object.keys(WORKS).filter((k) => s.fit?.[k]).map((k) => WORKS[k].name.toLowerCase()), hold = cargo.tons(s), n = Math.floor(s.crew), kind = callIt(s);
  return { name: s.name, kind: kind[0].toUpperCase() + kind.slice(1), pic: pictureOf(s), price: asks(s), facts: [['Hull', `${wordsFor(s.hull)}, ${Math.round(s.hull)}%`], ['Rig', `${Math.round(rigHealth(s))}%`], ['Guns', String(gunsOf(s))], ['Hold', `${Math.round(s.hold ?? 40)} tons${hold ? `, with ${cargo.list(s.cargo)}` : ', empty'}`], ['Crew', `${sailors(n)}, who come back to you`], ...(fits.length ? [['Work done', fits.join(', ')]] : [])],
    no: !takes(s) ? claimed(s) : Math.hypot(s.x - ship.x, s.z - ship.z) > PRIZE.near ? 'She is not in yet. Give her time.' : null, sell() { const v = asks(s); sellHer(f); market = ''; return `Sold. ${v} silver${hold ? ', and her cargo besides' : ''}. The ${s.name} will be sailing under a new name by the end of the week.`; } }; }), () => { market = ''; if (feet.on) shipwright('Anything else, Captain?'); view.focus?.(); });
function weighUp(f) { if (asked) return closeAsk(); const s = f.s, no = cantCommand(f); ask(`The ${s.name} beside the ${ship.name ?? OURS}`, `${sumUp(compare(s, ship))}`, [{ name: `Take command of the ${s.name}`, words: 'The two crews change over.', no, act: () => command(f) }, { name: 'Stay where you are', words: 'She serves you well enough as she is.', act() {} }], pictured(s, sideBySide(s, ship, [s.name, ship.name ?? OURS]))); }
function drawFleet(dt) { fleet.forEach((f, i) => { const { s, look, ride } = f, g = look.group, sink = s.gone, low = (100 - s.hull) / 100; g.position.set(s.x, ride.heave - low * 0.35 - sink * 1.3, s.z); g.scale.setScalar(scale); g.rotation.set(ride.pitch + sink * 0.05, -s.heading * rad, s.heel * rad + ride.roll + sink * 0.07); look.muster(heads(s)); look.update(s, wind.now, time + 5 + i * 2, dt); const off = unseen(s); if (off !== !!f.off) { f.off = off; g.visible = !off; } f.wake.mesh.visible = sink < 2 && !off; if (sink < 2 && !off) f.wake.draw(s); }); }
/** What this port gives for a prize: nothing where she was taken from, less at a pirate haven. */
const takes = (s) => (ATHOME ? 1 : pays(here.D.id, nationOf(s)) + (isHaven(here.D.id) ? TWEAKS.careers.fence * affairs.rank : 0)), asks = (s) => Math.round(worth(s) * takes(s)), claimed = (s) => `The ${s.name}? She was built for ${FOLK[nationOf(s)][1]} owners, and half this harbour would know her. They would have her back, and you in irons. Try a rival’s port, or one of the pirate havens: they give less, and ask nothing.`;
function sellHer(f) { const i = fleet.indexOf(f), n = f.s.crew; if (i < 0) return; if (!takes(f.s)) return call(claimed(f.s), 'warn', 8); if (f.s.beach) return call(`The ${f.s.name} has gone to careen. Wait until she is back.`, 'warn', 3); if (Math.hypot(f.s.x - ship.x, f.s.z - ship.z) > PRIZE.near) return call(`The ${f.s.name} is not in yet. Give her time.`, 'warn', 3); const [, left] = cargo.shift(f.s, [ship, ...near().filter((q) => q !== f.s)]), extra = left ? Object.keys(f.s.cargo).reduce((a, g) => { const n = f.s.cargo[g] ?? 0, w = n ? cargo.sellGoods(prices, here.D.id, g, [f.s]) : 0; if (n) cargo.bank(purse, g, n, w); return a + w; }, 0) : 0; const v = sell(ship, fleet, i, purse, takes(f.s)) + extra; leave(f); sound('coin'); call(`Sold the ${f.s.name} for ${v} silver. ${sailors(n)} back aboard.`, 'good', 5); }
const offered0 = (g, n) => Math.round(cargo.offer(prices, here.D.id, g, n) * (1 - affairs.chill())); // a port that has a price on your head pays you less
/** The lots he will take of one kind, as [tons sold, tons kept]. With rum, the first leaves the crew theirs. */
const lotsOf = (g, n) => { const k = g === 'rum' ? Math.min(n, grog.keepBack(affairs.saga, ship)) : 0; return k > 0 && k < n ? [[n - k, k], [n, 0]] : [[n, 0]]; };
/** Everything that goes when you sell the whole lot. The crew's rum stays aboard. */
const allOf = (stock) => stock.map(([g, n]) => [g, n - (g === 'rum' ? Math.min(n, grog.keepBack(affairs.saga, ship)) : 0)]).filter(([, n]) => n > 0);
const forCrew = (k) => (k ? `, and keep ${k} for the crew` : '');
function sellCargo(g, n) { const v = Math.round(cargo.sellGoods(prices, here.D.id, g, [ship, ...near()], n) * (1 - affairs.chill())), r = cargo.bank(purse, g, n, v), liked = r.bought && affairs.honest(r.bought, r.gain), kindly = liked === 'price' ? ' And honest trade has taken a little off the price on your head here.' : liked ? ' They think a little better of you here.' : ''; if (r.bought && r.gain > 0) first('trade'); sound('coin'); affairs.note(prices, here.D.id); call(`${n} tons of ${cargo.GOODS[g].name} sold for ${v} silver. ${!r.bought ? 'It goes into the plunder, to be shared with the crew.' : r.gain > 0 ? `${r.back} is your own money back, and ${r.gain} goes into the plunder, to be shared with the crew.` : `That is ${r.loss} less than you paid for them.`}${kindly}`, r.loss > 0 && !r.gain ? 'warn' : 'good', 7); saveIn = Math.min(saveIn, 2); showDamage(); return r; }
// ---- buying goods to carry
const holdRoom = () => [ship, ...near()].reduce((a, s) => a + cargo.spare(s), 0);
/** What this port will sell you: for each kind the price of a ton, and the lots you may take: a small one, and as much as you can. */
function onOffer() { const id = here.D.id, extra = affairs.chill(), room = holdRoom(); return cargo.MAKES[id].map((g) => { const n = cargo.most(prices, id, g, purse.silver, room, extra), left = cargo.stock(prices, id, g), lots = [...new Set([Math.min(cargo.BUY.lot, n), n])].filter((k) => k > 0).map((k) => ({ n: k, all: k === n && k > cargo.BUY.lot, v: cargo.cost(prices, id, g, k, extra) })); return { g, name: cargo.GOODS[g].name, each: cargo.asks(prices, id, g, extra), lots, no: room < 1 ? 'There is no room in the hold.' : left < 1 ? 'He has no more until next week.' : `You have ${purse.silver} silver.${unshared(purse)}` }; }); }
const perTon = (v) => (v < 10 ? v.toFixed(1).replace('.0', '') : Math.round(v));
const hearsay = (g) => { const l = Object.entries(affairs.saga.seen ?? {}).filter(([p, q]) => p !== here.D.id && q[g]).sort((a, b) => b[1][g][0] - a[1][g][0])[0]; return l ? ` The best price you have seen for ${cargo.GOODS[g].name} is ${perTon(l[1][g][0])}, at ${farName(l[0])}.` : ''; };
const lotWords = (q, k) => `${k.all ? `${k.n} tons of ${q.name}, all you can take` : `${k.n} ${k.n === 1 ? 'ton' : 'tons'} of ${q.name}`}: ${k.v} silver`;
function buyIn(g, n) { const v = cargo.buyGoods(prices, here.D.id, g, n, [ship, ...near()], purse, affairs.chill()); if (!v) return false; sound('coin'); affairs.note(prices, here.D.id); call(`${n} ${n === 1 ? 'ton' : 'tons'} of ${cargo.GOODS[g].name} aboard for ${v} silver. That money comes back to you first when you sell.`, 'good', 6); market = ''; saveIn = Math.min(saveIn, 2); showDamage(); return true; }
/** From the harbour card. */
function buyAsk() { const l = onOffer(); ask('Goods to carry', `Your own silver: ${purse.silver}. Room in the hold: ${Math.floor(holdRoom())} tons. ${l.map((q) => `${q.name[0].toUpperCase()}${q.name.slice(1)} is ${perTon(q.each)} silver a ton here.${hearsay(q.g)}`).join(' ')}`, [...l.flatMap((q) => (q.lots.length ? q.lots.map((k) => ({ name: lotWords(q, k), words: 'The price climbs a little with every ton.', act: () => { buyIn(q.g, k.n); buyAsk(); } })) : [{ name: q.name[0].toUpperCase() + q.name.slice(1), words: '', no: q.no, act() {} }])), { name: 'That is all', words: 'Back to the ship.', act() {} }]); }
/** At the store. */
function buying(words) { const l = onOffer(), none = l.every((q) => !q.lots.length); speak(here.D.trader, words ?? `${l.map((q) => `${q.name[0].toUpperCase()}${q.name.slice(1)} is ${perTon(q.each)} silver a ton.${hearsay(q.g)}`).join(' ')} ${none ? l[0].no : 'It costs a little more with every ton you take.'}`, [...l.flatMap((q) => q.lots.map((k) => [lotWords(q, k), () => { if (buyIn(q.g, k.n)) buying(`${k.n} tons, and ${k.v} silver to me. My men will roll it down to the jetty. Anything more?`); }])), ['Back to business', () => merchant('What else can I do for you?')]]); }
function divide() { const n = purse.plunder; ask(`${n} silver to share out`, 'The crew are gathered round the capstan, watching your hands.', Object.entries(SHARES).map(([k, q]) => ({ name: q.name, words: `${q.words}: ${Math.round(n * q.keep)} silver.`, act() { affairs.shared(n - shareOut(ship, purse, k), k); if (prizes) first('share'); sound(k === 'mean' ? 'huh' : 'coin'); call({ mean: 'Not a word from the crew. They will remember this.', fair: 'Fair is fair, Captain!', generous: 'Three cheers for the captain!' }[k], k === 'mean' ? 'bad' : 'good', 4); } }))); }
let market = ''; const shotRow = (mk) => { const r = locker.refill(ship, purse.silver); return r.want ? [mk(r.n ? `Fill the shot locker, ${r.n} of ${r.want}: ${r.cost} silver` : `Chain and grape: ${r.each} silver a broadside`, () => { const had = purse.silver, t = buyShot(); call(t, purse.silver < had ? 'good' : 'warn', 6); })] : []; };
/** Your own silver, on the harbour card and beside you as you walk about the town. */
function showPurse() { const n = Math.floor(purse.silver).toLocaleString('en-GB'), t = `Your silver: ${n}`, more = purse.plunder ? `Not yet shared out: ${Math.floor(purse.plunder).toLocaleString('en-GB')}` : ''; for (const k of ['purse', 'waysp']) { const e = $(k), key = `${t}|${more}`; if (e.dataset.was === key) continue; e.dataset.was = key; const b = document.createElement('b'), f = document.createElement('span'); b.textContent = t; f.textContent = more; f.className = 'fine'; e.replaceChildren(b, ...(more ? [document.createElement('br'), f] : [])); } }
function showMarket() {
  showPurse(); const list = mine().filter((f) => !f.s.gone), stock = cargo.held([ship, ...near()]), quote = Object.entries(stock).flatMap(([g, n]) => lotsOf(g, n).map(([m, k]) => [g, m, offered0(g, m), k])), key = here.D.id + list.map((f) => f.s.name + asks(f.s)).join() + purse.plunder + quote.join() + purse.silver + Object.values(ship.stock ?? {}); if (key === market) return; market = key;
  const mk = (t, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = act; return b; }; $('trade').replaceChildren(...quote.map(([g, n, v, k]) => mk(`Sell ${n} tons of ${cargo.GOODS[g].name}${forCrew(k)}: ${v} silver (${cargo.verdict(prices, here.D.id, g)})`, () => sellCargo(g, n))), ...(list.length ? [mk('Sell a ship', () => shipCards.show())] : []), ...(purse.plunder ? [mk(`Share out ${purse.plunder} silver`, divide)] : []), ...shotRow(mk), mk('Buy goods to carry', buyAsk));
}
// ---- going down: one last throw of the grapples, then a new ship or a wet walk ashore
function crossOver() {
  const name = hulk.name; changeShips(ship, hulk); ship.name = name; ship.won = null; hulkState = hulk; sloop.trade(hulkShip); prizes++; const n = Math.max(0, Math.min(15, roomFor(ship) - ship.crew)); ship.crew += n; shells = []; wake.trail.length = 0; load(); setSail(0); showGuns();
  finish(`Your old ship is gone, and the ${name} is yours. Prizes taken: ${prizes}.`, 'She is ours! Our own ship goes down astern!', true); showBoard(); setTimeout(() => { if (!ship.board && cam.was) { Object.assign(cam, cam.was); cam.was = null; } }, 3500);
}
function goDown(cry = 'She is going down! Abandon ship!') { ship.last = null; ship.hull = 0; ship.gone = 0.001; ship.plug = false; setSail(0); ship.guns.out = false; showGuns(); finish(hulk.captain && foeAway() < 1500 ? `Sunk by ${hulk.captain}.` : 'The sea has taken her.', cry, false); }
/** A tired old sloop at the jetty, and whoever stood by you. */
function startOver() { const crew = washedUp(ship, port); Object.assign(ship, fresh0()); ship.name = 'Old Bess'; ship.nation = undefined; ship.won = null; purse.plunder = 0; inPort(T, ship, env.rng, true); tied = true; shells = []; wake.trail.length = 0; sloop.repaint(LOOKS.ours[0]); sloop.mend(); sloop.group.visible = true; setHelm(0); setSail(0); load(); showGuns(); return crew; }
/** On your feet by the jetty, looking at the tavern. */
function landed() { Object.assign(feet, { x: port.solid[0][0] - 9, z: port.z + 1.5 }); feet.y = ashore.ground(feet.x, feet.z).y; const [a, b] = ashore.world(0, 17); feet.yaw = feet.face = Math.atan2(a - feet.x, feet.z - b) / rad; }
/** Lost, and no other ship to go to: gaol if somebody wanted you, and if not the beach, with an old sloop. */
function beaten() {
  if (affairs.gaoled()) return;
  const taken = !!ship.struck, crew = startOver(); nextEnemy(); goAshore(true); landed(); $('say').hidden = true; sayLeft = 0;
  speak('Your bosun', `${taken ? 'They kept the ship, Captain, but they put us ashore alive.' : 'You live, Captain! We hauled you out of the surf.'} ${Math.round(crew)} of the hands stood by you. There is a tired old sloop at the jetty. She leaks, and she is slow, but she is ours.`, [['Then we start again', hush]]);
}
$('ashore2').onclick = beaten;
/** The crew have voted you out. hands: those who go with you; id: the haven they put you ashore at. Returns the ship you have lost. */
function deposed(id, hands, who) {
  const old = { name: ship.name ?? OURS, type: ship.type ?? 'sloop' }, next = mine().find((f) => !f.s.gone); purse.plunder = 0; shells = []; theirs = []; wake.trail.length = 0; sound('bell');
  if (next) { const men = next.s.crew; rowTo(ship, next.s); ship.crew = Math.min(roomFor(ship), Math.round(men + hands)); ship.morale = Math.max(60, ship.morale); ship.name = next.s.name; fleet.splice(fleet.indexOf(next), 1); sloop.mend(); sloop.trade(next.look); leave(next); sloop.group.visible = true; setHelm(0); setSail(0); load(); showGuns(); hoist(); call(`Voted down. ${who} has the ${old.name}, and is standing out to sea in her. The ${ship.name} has not voted, Captain: she is yours, and ${hands} of the old hands came with you.`, 'bad', 12); return old; }
  clearSea(); setChase(false); atNassau(id); startOver(); ship.crew = hands; ship.morale = 70; nextEnemy(); setFollow(true); goAshore(true); landed(); $('say').hidden = true; sayLeft = 0;
  speak('Your bosun', `So that is that. ${who} has the ${old.name}, and they put us ashore at ${portName(id)}, with your own silver, because fair is fair. ${hands} of us would not stay with them. There is a tired old sloop at the jetty. She leaks, but she is ours. And one day we shall meet the ${old.name} again.`, [['One day we shall', hush]]); return old;
}
function broadside(side) { if (ship.struck || ship.gone || ship.board) return; if (traffic.length && ship.guns.run >= 1 && (hulk.gone || !sight(ship, side, hulk).bears)) { const v = traffic.filter((q) => !q.s.gone && sight(ship, side, q.s).bears).sort((a, b) => away(a.s) - away(b.s))[0]; if (v) focus(v); } /* fire at whoever is in your sights */ if (ship.moored && !ship.moored.beach) return call(ship.moored.hook ? 'Not at anchor, Captain!' : 'Not in harbour, Captain!', 'warn', 2); const wall = !ship.moored && affairs.siege && sight(ship, side, affairs.siege).bears ? affairs.siege : null, f = ship.moored ? shoreGuns(ship, side, hulk, env) : fire(ship, side, wall ?? (hulk.gone ? null : hulk), env); if (!f.ok) return call(f.why, 'warn', 2); load(); if (f.dry) call(`That was the last of the ${f.dry}. Loading round shot.`, 'warn', 4); for (const b of f.shells) b.at = time; if (wall) { bare = 20; shells.push(...affairs.lift(f.shells)); return; } if (!hulk.gone && Math.hypot(hulk.x - ship.x, hulk.z - ship.z) < 330 && Math.abs(wrap180(Math.atan2(hulk.x - ship.x, ship.z - hulk.z) / rad - ship.heading - side * 90)) < 25 && !hulk.comrade && (enemy !== 'open' || !hulk.mind?.calm || hulk.wronged || slip?.s === hulk || (colours === 'black' && !hulk.nobody)) && !ofOurs(hulk)) attacked(); shells.push(...f.shells); }
$('fireP').onclick = () => broadside(-1); $('fireS').onclick = () => broadside(1);
function showGuns() { const o = ship.guns.out; $('guns').hidden = !o; $('target').hidden = !o && !ship.board; $('gunsb').textContent = o ? 'Guns in' : 'Guns out'; $('gunsb').setAttribute('aria-pressed', o); }
$('gunsb').onclick = () => { if (ship.board || ship.struck || ship.gone) return; const B = ship.moored?.beach; if (B ? B.stage !== 'work' : ship.moored) return call(B ? 'The guns are not in place.' : ship.moored?.hook ? 'Not at anchor, Captain! Weigh, or cut the cable.' : 'Not in harbour, Captain!', 'warn', 2); ship.guns.out = !ship.guns.out; if (ship.guns.out && guide && !B) setGuide(false); showGuns(); call(B ? (ship.guns.out ? 'Man the shore guns!' : 'Back to the hull, lads!') : ship.guns.out ? 'Run out the guns!' : 'Guns in! Close the ports!', 'good', 2); };
showGuns();
const KINDS = Object.keys(SHOT), shotBtns = [[-1, 'shotsP'], [1, 'shotsS']].flatMap(([side, id]) => KINDS.map((k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = SHOT[k].name; b.onclick = () => load(side, k); $(id).append(b); return [side, k, b]; }));
function load(side, k) {
  if (k && !chooseShot(ship, side, k)) call(ship.stock[k] ? `The last of the ${k} is in the other side’s guns, Captain.` : `There is no ${k} left, Captain. We can buy more in port.`, 'warn', 3);
  for (const q of [-1, 1]) { const g = q < 0 ? ship.guns.port : ship.guns.stbd; if (locker.spare(ship, q, g.shot) < 1) { g.shot = 'round'; g.load = 0; } } // another ship, and another locker
  for (const [s, n, b] of shotBtns) { b.setAttribute('aria-pressed', n === (s < 0 ? ship.guns.port : ship.guns.stbd).shot); const left = n in (ship.stock ?? {}) ? ship.stock[n] : null; b.textContent = left === null ? SHOT[n].name : `${SHOT[n].name} ${left}`; b.dataset.none = left === 0; b.title = left === null ? (n === 'scrap' ? 'Nails and broken iron: a little harm to crew and rig, only at very close range. It never runs out.' : '') : `${left} broadsides of ${n} left. She has room for ${locker.room(ship)}.`; }
}
/** Chain and grape for silver, in any port. Returns what the seller says. */
function buyShot(kind = null) { const r = locker.buy(ship, purse, kind); load(); market = ''; if (!r.n) return r.want ? `${r.each} silver a broadside, and you have not got it.${unshared(purse)}` : 'Your locker is full.'; sound('coin'); return `${r.n} ${r.n === 1 ? 'broadside' : 'broadsides'} for ${r.cost} silver, and rolling down to the ship now.`; }
load();
function gunfire(e, ours) { // what a shot does to the eye and ear, whoever fired it
  if (e.type === 'spared') { fx.splash(e.b.x, 0.3, e.b.z); if (e.b.from !== ship) return; return mindGuns(e.t.comrade ? 'That was one of our own side! They are cursing us from rail to rail.' : 'She is a friend, Captain! She takes it for an accident, and lets it pass.'); }
  if (e.b.from?.fort) { if (e.type === 'bang') return report(e.b, 0.3); } if (e.type === 'fort') { fx.dust(e.b.x, e.b.y, e.b.z); fx.chips(e.b.x, e.b.y, e.b.z); boom(0.14, e.b); return; }
  if (ours && e.type !== 'bang' && e.t && e.t !== hulk) { const v = traffic.find((q) => q.s === e.t); if (v) focus(v); }
  const b = e.b, other = traffic.find((q) => q.s === b.from), pal = (s) => fleet.find((f) => f.s === s), from = pal(b.from), at = pal(e.t), by = other ? other.look : from ? from.look : b.from === hulk ? hulkShip : ours ? sloop : hulkShip, on = at ? at.look : ours ? hulkShip : sloop;
  if (e.type === 'bang') { report(b, 0.35); if (from || other || (ours && (ship.moored || b.from === hulk))) {} else if (ours) kick += b.side * 0.9; else foeKick += b.side * 0.9; const g = by.guns.filter((q) => q.side === b.side)[b.gun]; if (g) g.back = 1; /* her model may not be drawn yet, on the very frame she takes the enemy's place */ }
  if (e.type === 'splash' && ours && b.at !== undefined && !openly() && enemy === 'open' && others().some((s) => peaceful(s) && !s.struck && Math.hypot(s.x - b.x, s.z - b.z) < 45)) mindGuns('A shout across the water: “Mind your guns, Captain!”');
  if (e.type === 'splash') { if (shore(b.x, b.z) > 0) fx.dust(b.x, 2, b.z); else if (b.shot === 'grape' || b.shot === 'scrap') fx.patter(b.x, heightAt(b.x, b.z), b.z); else fx.splash(b.x, heightAt(b.x, b.z), b.z); if (shore(b.x, b.z) <= 0) sound('splash', { x: b.x, y: 0, z: b.z, vol: b.shot === 'grape' || b.shot === 'scrap' ? 0.35 : 1 }); }
  if (at && (e.type === 'mast' || e.type === 'topmast')) { at.s.fell = Math.sign(Math.random() - 0.5) || 1; boom(0.2); call(`The ${at.s.name} has lost her ${e.type}!`, 'bad', 4); }
  else if (e.type === 'mast' || e.type === 'topmast') {
    (ours ? hulkState : ship).fell = Math.sign(Math.random() - 0.5) || 1; boom(0.3); ship.morale = clamp(ship.morale + (ours ? 5 : -10), 0, 100); if (!ours) { shake = 1; setSail(orders.sail); }
    call(ours ? (e.type === 'mast' ? 'Her mast goes by the board!' : 'Her topmast is down!') : e.type === 'mast' ? 'Our mast goes by the board!' : 'Our topmast is down!', ours ? 'good' : 'bad', 4);
  }
  if (e.type !== 'hit') return; if (ours && !b.from?.comrade) wrongShip(!!from, b);
  fx.chips(b.x, Math.max(0.6, b.y), b.z); boom(0.12); if (!ours && !at) shake = Math.max(shake, b.shot === 'round' ? 0.45 : 0.2);
  if (e.rake && !raked && !at) { raked = 6; call(from ? `The ${from.s.name} has raked her!` : ours ? (e.rake === 'stern' ? 'Raked her through the stern!' : 'Raked her bow to stern!') : 'She rakes us! Turn away!', ours ? 'good' : 'bad', 2.5); }
  if (e.hull && b.shot === 'round') on.hole(e.lx, b.y, e.lz, e.end === 'stern');
  if (b.shot === 'grape' || b.shot === 'scrap') fx.chips(b.x + Math.random() * 3 - 1.5, 2.4, b.z + Math.random() * 3 - 1.5);
}
const foeEnv = { gust: 0, slope: 0, crew: 1, rng: mulberry((Date.now() ^ 0x5eaf00d) | 0) };
/** Who would come for the black flag, and who would not: the nations that count you a friend, and whether one enemy is at you already. */
let spell = 0; function company(gap) {
  const l = others().filter((s) => !s.gone && !s.nobody), R = affairs.saga.repute; if (foeAway() < 900 || ship.board) spell = TRAFFIC.breather; else spell = Math.max(0, spell - gap); ship.pressed = spell > 0;
  { const calm = [...NATIONS, 'island', 'black'].filter((n) => !l.some((s) => s.wronged && nationOf(s) === n)); ship.pals = calm.filter((n) => pal(R, n)); ship.quiet = calm.filter((n) => !NATIONS.includes(n) || standing(R, n) < 2); } /* quiet: whose ships lie easy at anchor, whatever is said of you. Island and haven folk post no rewards, and a nation that is only cold to you still lets you in */ if (enemy !== 'open' || ship.flying !== 'black' || ship.safe || ship.moored || ship.gone || ship.struck || ship.board || asked) return;
  const s = l.find((s) => TRADES[s.kind]?.navy && s.mind?.trader && s.mind.calm && !s.nodded && !s.struck && !s.taken && !s.anchored && away(s) < TRAFFIC.hunt && ship.pals.includes(nationOf(s))); if (s) { s.nodded = true; call(`${nameOf(s)} has seen our black flag, but ${FOLK[nationOf(s)][1]} count us a friend. She lets us be.`, 'good', 5); }
}
// ---- shots that hit the wrong ship
let slip = null, minded = -99, rising = 0;
/** Are you openly at war: under the black flag, or in a fight that you began? */
const openly = () => bare > 0 || colours === 'black', shotBy = (s) => s.opened !== undefined && time - s.opened < TWEAKS.mistakes.theirs, /* she has lately fired at you */ noFoe = (s) => !s.wronged && !!s.mind && (s.mind.calm || (!!s.mind.trader && s.mind.plan === 'run' && !shotBy(s))), /* nobody's enemy, even if she is running from the noise */ peaceful = (s) => !s.gone && !s.nobody && !!s.mind?.calm && !s.wronged && !s.taken && !(isBlack(shown(s)));
function mindGuns(words) { if (time - minded < 7) return; minded = time; call(words, 'warn', 4); }
/** Your shot, or your bow, has hit her (she is in the enemy's place). Was it meant? */
function wrongShip(mates, b = null) {
  const s = hulk, n = nationOf(s), bump = !b && !ship.guns.out; /* a collision with the guns in is clumsy, but it is no raid on the town */ if (s.comrade) return mindGuns('That was one of our own side! They are cursing us from rail to rail.');
  if (enemy !== 'open' || !noFoe(s) || s.struck || s.taken) return attacked(mates, bump); const v = verdict(affairs.saga.repute, colours, n); if (v === 'friend') return mindGuns('She is a friend, Captain! She takes it for an accident, and lets it pass.');
  if (v === 'found') { s.knows = true; attacked(mates, bump); return call(`“Those colours are false!” ${nameOf(s)} knows who we are${bold(s) ? ', and she means to fight' : ''}!`, 'bad', 6); }
  if (v === 'attack' || s.sorry || (slip?.s === s && b && b.at > slip.at)) return attacked(mates, bump); if (slip?.s === s) { slip.hits++; return showSlip(); } endSlip(); s.mind.touchy = true; openSlip(s, n, !!TRADES[s.kind]?.navy); slip.bump = bump;
}
function openSlip(s, n, navy) { slip = { s, n, navy, hits: 1, at: time + 0.05, left: TWEAKS.mistakes.secs }; sound('alarm'); showSlip(); }
/** A fort that a stray ball has hit. True while it waits for you to explain. */
function slipFort(F, l) { if (F.sorry || (slip?.s === F && l.some((e) => e.b.at > slip.at))) return false; if (slip?.s === F) { slip.hits += l.length; showSlip(); return true; } endSlip(); openSlip(F, F.nation, true); slip.hits = l.length; boom(0.3); fx.dust(F.x, F.y + 9, F.z); const h = ship.heading * rad; fx.splash(ship.x + Math.sin(h) * 55, 0.3, ship.z - Math.cos(h) * 55); return true; }
const slipCost = () => sorry(slip.hits, slip.navy, affairs.saga.career.slips[slip.n], chart.v.day);
function showSlip() { $('sorryc').hidden = !slip; if (!slip) return; const c = slipCost(), rich = purse.silver >= c.silver; $('sorryt').textContent = slip.s.fort ? 'We have hit the fort! They have fired one shot across our bow, and they are waiting.' : `We have hit ${slip.s.known >= 3 ? `the ${slip.s.name}` : 'her'}! ${(slip.s.battery ?? 0) > 0 ? 'She has run out her guns, but she is holding her fire' : 'They are staring at us'}.`; $('sorryw').textContent = `${rich ? `${c.silver} silver puts it right.` : `We have not the ${c.silver} silver to put it right: it will cost us some good name instead.`} Fire again, or say nothing for ${Math.ceil(slip.left)} seconds, and it is an attack.`; }
function endSlip() { if (slip?.s.mind) slip.s.mind.touchy = false; slip = null; $('sorryc').hidden = true; }
function sayMistake() { if (!slip) return; const c = slipCost(), { s, n } = slip; if (purse.silver >= c.silver) { purse.silver -= c.silver; sound('coin'); } else affairs.shame(n, c.name); affairs.saga.career.slips[n] = chart.v.day; s.sorry = true; if (s.fort) s.awake = false; endSlip(); call(s.fort ? 'They have run their guns in again. Let us not do that twice, Captain.' : 'They accept it, Captain, though not kindly. There will be no second time.', 'good', 5); saveIn = Math.min(saveIn, 3); }
$('sorryb').onclick = () => { sayMistake(); view.focus?.(); };
function slipStep(dt) {
  if (rising > 0 && (rising -= dt) <= 0) { rising = 0; colours = 'black'; hoist(); saveIn = Math.min(saveIn, 2); } ship.lowered = rising > TWEAKS.mistakes.hoist * 0.4; if (!slip) return; const s = slip.s;
  if (s.gone || s.struck || s.taken || s.fallen || (s.mind && !s.fort && !noFoe(s)) || ship.gone || ship.board) return endSlip(); const was = Math.ceil(slip.left); if ((slip.left -= dt) > 0) { if (Math.ceil(slip.left) !== was) showSlip(); return; }
  const bump = slip.bump && !ship.guns.out; endSlip(); if (s.fort) return affairs.angerFort(); const v = traffic.find((q) => q.s === s); if (v) focus(v); if (hulk === s) attacked(false, bump);
}
let roused = -9, cabled = -99, stirred = false; function attacked(mates = false, bump = false) { if (hulk.comrade || hulk.nobody) return; if (slip?.s === hulk) endSlip(); if (!mates) { if (fought && fought !== hulk) before = fought; fought = hulk; } bare = 20; if (!bump) rouse(); affairs.attacked(hulk); if (!provoke(hulk)) return; roused = time; if (hulk.mind.trader) { spread(alarm, 'fired'); if (hulk.mind.bold) return call(`${nameOf(hulk)} hauls her wind and runs out her guns. She means to fight!`, 'bad', 5); return call(`Pirates, they are crying! ${nameOf(hulk)} is running for ${nameOf(hulk) === 'She' ? 'it' : 'her life'}!`, 'warn', 4); } hulk.bared = true; nameHer(); call(`${hulk.falseFlag ? 'That flag was false! She is a pirate! ' : 'You have picked your fight, Captain! '}${hulk.captain} is coming for us!`, 'warn', 4); }
function foeSays(e) {
  if (e.type === 'cable') { const again = time - cabled < 40; cabled = time; if (again) { if (!stirred) { stirred = true; call('The whole harbour is waking, and cutting its cables!', 'warn', 5); } return; } stirred = false; return call(`${nameOf(hulk)} was asleep at her anchor! They are cutting the cable. Be quick!`, 'good', 5); } if (e.type === 'away') return call(`${nameOf(hulk)} has cut her cable, and is under way.`, 'warn', 4);
  if (e.type === 'shy') call(ship.flag === 'black' ? 'They have seen our black flag. She is running!' : `${nameOf(hulk)} has heard of us, and is running!`, 'warn', 4); if (e.type === 'lost sight') return;
  if (e.type === 'hunts') return call(`${nameOf(hulk)} has seen our black flag, and is coming after us!`, 'bad', 6); if (e.type === 'stands') return call(`${nameOf(hulk)} will not be bullied. She turns to fight!`, 'bad', 5);
  if (e.type === 'opens' && hulk.mind.trader && !hulk.mind.bold) return call('She has a few guns, and she means to use them!', 'warn', 3);
  if (e.type === 'opens' && time - roused > 4) call(ship.guns.out ? 'She is running out her guns!' : 'She is running out her guns! Press G for ours!', 'warn', 4);
  if (e.type === 'flees') call('She has had enough. She runs!', 'good', 4);
  if (e.type === 'strikes') { laurels(); ship.morale = Math.min(100, ship.morale + 10); finish(`${hulk.name} has struck to you.`, 'Her colours are down! She strikes!', true); }
  if (e.type === 'escapes') affairs.escaped(hulk); if (e.type === 'escapes' && enemy === 'open') { hulk.away = false; hulk.mind.calm = true; call('She has slipped away.', 'warn', 4); } else if (e.type === 'escapes') { hulk.gone = 99; finish(`${hulk.name} got away.`, 'She has slipped away.', false); }
  if (e.type === 'ground') call('She has run aground!', 'good', 4);
  if (e.type === 'lost') call('She is out of control! Now is your chance!', 'good', 3);
  if (e.type === 'dice' && !e.held && /mast|sail|boom|seam/.test(e.text)) call(hulk.rig.mast === 'down' ? 'Her mast has gone!' : 'Something carries away in her rigging!', 'good', 3);
}
/** Your ship is lost. While any other of yours is afloat you choose which to row to, and see how each one is; if there is none, it is the beach, or irons. Looked at again as the fight goes on round you. */
function wayOff() {
  const lost = !!(ship.gone || ship.struck), l = lost ? mine().filter((f) => !f.s.gone) : [], b = $('ashore2'), say = (f) => `Row to the ${f.s.name}`, tell = (f) => `${callIt(f.s)}, ${sailors(Math.round(f.s.crew))}, hull ${Math.max(1, Math.round(f.s.hull))}%${f.s.mind.duty === 'attack' ? ', fighting' : ''}`; $('overw').hidden = l.length < 2; b.hidden = !lost;
  if (!l.length) { b.textContent = lost && affairs.captor() ? 'They take you in irons' : 'Wash ashore'; b.onclick = beaten; $('rows').replaceChildren(); return; }
  const all = [b, ...$('rows').children], was = all.map((k) => k.dataset.to).join('|'), now = l.map((f) => f.s.name).join('|');
  if (was !== now) { $('rows').replaceChildren(...l.slice(1).map(() => { const k = document.createElement('button'); k.type = 'button'; return k; })); [b, ...$('rows').children].forEach((k, i) => { const h = document.createElement('b'), s = document.createElement('span'); h.textContent = say(l[i]); s.className = 'fine'; k.dataset.to = l[i].s.name; k.replaceChildren(h, s); k.onclick = () => rowAcross(l[i]); }); }
  [b, ...$('rows').children].forEach((k, i) => { k.lastChild.textContent = tell(l[i]); });
}
/** Into the boat, and over to another of your ships. The fight goes on: the enemy keep at it, and your orders to the others stand. */
function rowAcross(next) {
  if (next.s.gone || !(ship.gone || ship.struck)) return; const old = ship.struck && !ship.gone ? ship.name ?? OURS : null, going = enemy === 'open', n = rowTo(ship, next.s); ship.name = next.s.name; fleet.splice(fleet.indexOf(next), 1); sloop.mend(); sloop.trade(next.look); leave(next); sloop.group.visible = true; wake.trail.length = 0; shells = []; purse.plunder = Math.round(purse.plunder / 2); setHelm(0); setSail(0); load(); showGuns(); hoist(); prey = null; if (going) { $('over').hidden = true; overLeft = 1e9; } else nextEnemy();
  const hot = going && others().some((s) => !s.gone && !s.nobody && !s.struck && !s.taken && s.mind && !s.mind.calm && !(s.mind.trader && s.mind.plan === 'run') && away(s) < 1200); call(`Your boat reaches the ${ship.name}. ${sailors(n)} aboard.${old ? ` They have the ${old}.` : ''}${hot ? ' And the fight is not over!' : ''}`, hot ? 'warn' : 'good', 6);
}
function finish(text, cry, won) { $('overt').textContent = text; const lost = !!(ship.gone || ship.struck); $('ashore2').hidden = !lost; $('next').hidden = lost && enemy === 'open'; /* a captain's story goes on: there is no starting again from here */ if (lost) closeAsk(); wayOff(); $('next').textContent = lost ? 'Fight again, all new' : enemy === 'open' ? 'Carry on' : 'Next opponent'; $('over').hidden = false; overLeft = !lost && enemy === 'open' ? 9 : 1e9; call(cry, won ? 'good' : 'bad', 6); }
$('next').onclick = () => {
  if (ship.gone || ship.struck) { Object.assign(ship, newShip(0, 120, wrap360(wind.from + 90)), fresh0()); ship.crew = hadCrew = roomFor(ship); ship.speed = 5; shells = []; wake.trail.length = 0; sloop.mend(); sloop.group.visible = true; setHelm(0); setSail(4); load(); showGuns(); ship.name = ship.won = null; fleet.splice(0).forEach(leave); Object.assign(purse, newPurse()); clearSea(); alarm.level = 0; } else if (enemy === 'open') { $('over').hidden = true; return; }
  nextEnemy();
};
$('enemy').onchange = (e) => { enemy = e.target.value; if (!ship.gone && !ship.struck) nextEnemy(); };
// ---- the living sea: every ship but the nearest sails in `traffic`; the nearest takes the enemy's place on the board, where she can be fought and boarded
const traffic = [], berths = [], alarm = { level: 0 }, prices = cargo.newMarket(env.rng), harbours = Object.fromEntries(havens.map((h) => [h.D.id, h.port])); let seaId = 'parrot', boardId = 'parrot', many = false; /* seaId: the harbour whose waters she is in. A board may have several */ let lookT = 0, fresh = 20, overLeft = 1e9;
/** Every ship on the board, yours too: a captain steers clear of them all. */
const afloat = () => [ship, ...others(), ...fleet.map((f) => f.s)].filter((s) => !s.gone && !s.nobody && !unseen(s));
const others = () => [hulk, ...traffic.map((v) => v.s)], away = (s) => Math.hypot(s.x - ship.x, s.z - ship.z);
const nobody = () => Object.assign(newFoe(0, 0, 0), { name: '', gone: 99, taken: true, struck: true, nobody: true });
function put(s) { // a ship comes onto the board
  if (s.mind?.trader && s.friend === undefined) s.friend = !TRADES[s.kind]?.navy && !TRADES[s.kind]?.bold ? [s.mind.from, s.mind.to].find((k) => isHaven(k) && env.rng() < 0.6) ?? null : null;
  const v = berths.pop() ?? { look: makeShip({ flag: 0xa8281f }), wake: makeWake() }; v.look.group.rotation.order = 'YXZ'; scene.add(v.look.group); v.look.mend(); v.look.repaint(paintOf(s)); v.look.man(heads(s)); v.wake.trail.length = 0; v.look.group.visible = v.wake.mesh.visible = true;
  traffic.push({ s, look: v.look, wake: v.wake, ride: { heave: 0, pitch: 0, roll: 0 }, env: { gust: 0, slope: 0, crew: 1, rng: env.rng } });
}
function drop(v) { full(v); traffic.splice(traffic.indexOf(v), 1); v.look.group.visible = v.wake.mesh.visible = false; berths.push({ look: v.look, wake: v.wake }); }
function clearSea() { boats.clear(); while (traffic.length) drop(traffic[0]); }
/** She and the ship in the enemy's place change over: nothing on the board looks any different. */
function focus(v) {
  if (ship.board) return; full(v); [hulk, v.s] = [v.s, hulk]; hulkState = hulk; hulkShip.become(v.look); [foeWake, v.wake] = [v.wake, foeWake]; [foeRide, v.ride] = [v.ride, foeRide]; for (const [l, s] of [[hulkShip, hulk], [v.look, v.s]]) l.man(heads(s));
  if (v.s.gone || v.s.nobody) drop(v); hulkShip.group.visible = true; foeKick = 0; nameHer();
}
function pirate() { const s = rover(); return enemy === 'open' ? disguise(s, env.rng) : s; }
function rover() { const p = meetingPlace(ship, shore, wind.from, HALF - 70, env.rng, 1100), s = newFoe(p.x, p.z, wrap360(wind.from + 90), fights++); s.mind.calm = true; s.speed = 4; if (env.rng() < 0.2) Object.assign(s, { type: 'jamaica', battery: 6 }); return s; }
function newSea() { company(0); // the open sea: fill it once, and afterwards only keep it filled
  if (traffic.length) { for (const s of others()) if (s.mind && !s.gone && !s.struck) s.mind.calm = true; return; }
  hulk = hulkState = nobody(); hulkShip.group.visible = false; hulkShip.mend(); for (const s of fill(harbours, ship, mostHere() - (many ? 0 : 1), env.rng, wind.from, shore, waters(), homePort())) put(s); { const s = traffic.map((v) => v.s).find((s) => !bold(s)), p = s && env.rng() < 0.5 && bay(s, AROUND, Object.values(harbours), shore, others(), env.limit, env.rng); if (p) { Object.assign(s, p, { speed: 0, set: 0, heading: wind.from }); dropHook(s, 150 + env.rng() * 150); s.mind.bay = null; } } if (!isDeep(seaId)) put(pirate()); /* now and then one is lying in a bay already */ lookT = 0; crowd(); watch(0);
}
/** How many sail are usual here. */
const placesHere = () => (many ? havens.map((h) => h.D.id) : [seaId]), somePlace = () => { const l = placesHere(); return l.length > 1 ? l[Math.floor(env.rng() * l.length)] : seaId; };
const mostHere = () => (isDeep(seaId) ? 0 : !busy() ? TRAFFIC.most : placesHere().reduce((n, id) => n + (affairs.saga.towns[id]?.who === 'haven' ? TWEAKS.harbour.made : tally(id, chart.v.day, harbourSize(id)).moving), 0));
const harbourSize = (id = seaId) => (ATHOME ? null : sizeOf(id, isHaven(id))), busy = () => !!harbourSize() && enemy === 'open' && (!window.FAIR || !!window.CROWD); /* the checks ask for quiet water unless they want this */
/** The ships at anchor off the town, in rows, with the way in left open; a guard ship in a great port; and the boats. */
function crowd() { boats.clear(); if (!busy() || isDeep(seaId)) return; for (const h of many ? havens : [here]) crowdAt(h.D.id === here.D.id ? seaId : h.D.id, h.port.berth); manBoats(); }
const manBoats = () => { boats.clear(); if (busy() && !isDeep(seaId)) boats.fill(TWEAKS.harbour.boats[harbourSize()], here.port.berth, shore, others()); };
/** The guard ship: a man-of-war in a great port, and a privateer sloop in a middling one that flies a nation's flag. */
const guardOf = (id, size) => { if (isHaven(id) || !homePort(id)) return null; const n = nationAt(id); const G = TWEAKS.harbour.great; if (size === 'big' && (n === 'spain' || n === 'britain') && G.ports.includes(id) && Math.floor(chart.v.day / G.stay) % G.turns === G.turns - 1) return 'fifty'; return size === 'big' ? (n === 'spain' || n === 'britain' ? 'frigate' : 'corsair') : size === 'mid' && n ? TWEAKS.harbour.watch : null; };
function crowdAt(id, b) {
  const H = TWEAKS.harbour, size = harbourSize(id), want = affairs.saga.towns[id]?.who === 'haven' ? H.made : tally(id, chart.v.day, size).all, l = rows(b, env.rng), count = () => others().filter((s) => !s.gone && !s.nobody && (!many || Math.hypot(s.x - b.x, s.z - b.z) < H.sight + 400)).length;
  const lay = (s, fit = () => true) => { const i = l.findIndex((p) => fit(p) && clearOf(s, p, others(), ship, shore)); if (i < 0) return false; Object.assign(s, l.splice(i, 1)[0], { w: undefined, speed: 0, set: 0, heading: wind.from }); s.mind.bay = null; return true; };
  const watch = guardOf(id, size); if (watch) { const s = newTrader(0, 0, wind.from, id, Object.keys(harbours).find((k) => k !== id) ?? id, watch, env.rng, others().map((q) => q.name), homePort(id)); if (lay(s, (p) => Math.abs(p.z - b.z) > H.rows.lane + H.aside) || lay(s)) { s.guard = true; /* well clear of the way in */ dropHook(s); put(s); } }
  for (let i = 0; i < 80 && count() < want; i++) { const s = launch(harbours, ship, others(), env.rng, wind.from, true, waters(id), homePort(id)); if (!s) break; if (!lay(s)) { if (i > 60) break; continue; } s.extra = true; if (!TRADES[s.kind]?.navy && env.rng() < H.light) { s.cargo = {}; s.chest = Math.round(s.chest * 0.35); } dropHook(s, H.lies[0] + env.rng() * (H.lies[1] - H.lies[0])); put(s); }
}
/** A treasure fleet is in: the ordinary ships at anchor make room, farthest out first. */
function roomForFleet() { if (!busy() || isDeep(seaId)) return; for (const h of many ? havens : [here]) { const l = () => traffic.filter((v) => !v.s.gone && !v.s.nobody && (!many || off(v) < 1500)), off = (v) => Math.hypot(v.s.x - h.port.berth.x, v.s.z - h.port.berth.z), spare = l().filter((v) => v.s.extra && v.s.anchored && v.s.mind.calm && !v.s.guard).sort((a, b) => away(b.s) - away(a.s)); while (l().length > TWEAKS.harbour.most && spare.length) drop(spare.shift()); } }
const boats = makeBoats(scene, { heightAt });
/** You have attacked somebody under the eyes of the guard ship. She comes when nobody else is at you. */
/** Off a town, where people ashore can see what you do. */
const underWindows = (s) => busy() && !isDeep(seaId) && (isHaven(seaId) ? !TRADES[s?.kind]?.navy || nationOf(s) === 'black' : !!homePort() && !!nationAt(seaId)) && !!s && !s.nobody && Math.hypot(s.x - here.port.berth.x, s.z - here.port.berth.z) < TWEAKS.harbour.sight, stealthy = () => night.dark > 0.5 && !night.lit;
/** Ships in a great port keep a proper watch, unless you come by night without a light. */
const watched = (s) => !!s?.anchored && underWindows(s) && !isHaven(seaId) && harbourSize() === 'big' && !stealthy();
/** quietly: you came alongside and boarded her; no gun was fired. */
let sneaks = { id: '', day: 0, n: 0 }; /* boardings by night in one harbour: each is likelier to be noticed than the last */
function rouse(quietly = false) {
  const h = hulk, theirs = nationAt(seaId); if (h.mind && !h.mind.calm && !h.wronged && !(h.mind.trader && h.mind.plan === 'run')) return; /* she came for us first */
  if (underWindows(h) && !h.minded && (isHaven(seaId) || (nationOf(h) !== 'black' && !(pal(affairs.saga.repute, theirs) && nationOf(h) !== theirs)))) { if (quietly && stealthy()) { if (h.unseen === undefined) { const day = Math.floor(chart.v.day); if (sneaks.id !== seaId || sneaks.day !== day) sneaks = { id: seaId, day, n: 0 }; h.unseen = env.rng() < TWEAKS.harbour.unseen * TWEAKS.harbour.greedy ** sneaks.n; sneaks.n++; } if (h.unseen) return affairs.fromTown(['Not a light has moved ashore, Captain. Nobody has noticed.', 'good', 5]); } h.minded = isHaven(seaId); /* once for each ship */ affairs.barPort(seaId); }
  rouseGuard();
}
function rouseGuard() { const g = others().find((s) => s.guard && s.anchored && s.mind.calm && !s.gone && !s.struck); if (!g || g === hulk || g.due || away(g) > TWEAKS.harbour.sight || (pal(affairs.saga.repute, nationOf(g)) && nationOf(hulk) !== nationOf(g))) return; g.due = TWEAKS.harbour.guard; }
function guardWatch(gap) {
  const l = others(), up = l.filter((s) => !s.anchored && !s.gone && !s.nobody).length; for (const s of l) if (s.extra && s.anchored && s.mind.calm && s.lies < 5 && busy() && up > TWEAKS.harbour.moving[harbourSize()][1]) s.lies += 90; /* they do not all sail at once */
  const g = l.find((s) => s.due > 0); if (!g) return; if (g.gone || g.struck || !g.mind.calm || away(g) > TWEAKS.harbour.sight * 1.5) { g.due = 0; return; } if ((g.due -= gap) > 0) return; g.due = 0.01;
  if (ship.board || ship.moored || asked || ship.gone || l.some((s) => s !== g && !s.gone && !s.nobody && !s.struck && !s.mind?.calm && !(s.mind?.trader && s.mind.plan === 'run'))) return; g.due = 0; provoke(g); g.wronged = true; sound('alarm'); call(`The guard ship has seen it, Captain! The ${g.name} is cutting her cable and coming for us.`, 'bad', 7);
}
let toil = 0; /* seconds the computer has been struggling */
let strained = false; /** The dearer touches of the picture: not on Cool, and given up first when the computer cannot keep pace. */
const extras = () => PICTURE[picture].rich && !strained;
/** Too much to draw: a ship that is only lying there goes first, the furthest away. */
function thin(dt, wanted) { const H = TWEAKS.harbour; if (wanted < H.slow || document.hidden) return; toil = dt > 1 / H.slow + 0.004 ? toil + dt : Math.max(0, toil - dt * 2); if (toil > 2 && !strained && PICTURE[picture].rich && STYLE.fresh) { strained = true; toil = 0; return; } if (toil < 4) return; toil = 0; const v = traffic.filter((q) => q.s.extra && q.s.anchored && q.s.mind.calm && away(q.s) > 260).sort((a, c) => away(c.s) - away(a.s))[0]; if (v) drop(v); }
/** The money is round the big ports, and so are the great ships. */
/** Whose waters these are: most of the ships about fly this port's flag, or its new one if the town has changed hands. The havens and Parrot Cay belong to nobody. */
const homePort = (id = seaId) => (!placeOf(id) || id === 'parrot' || isHaven(id) ? undefined : { spain: 'telmo', britain: 'merrow', france: 'france', dutch: 'hoorn' }[nationAt(id)] ?? id);
const waters = (id = seaId) => { const p = placeOf(id); return !p || isHaven(id) ? undefined : p.big ? 'rich' : 'sleepy'; };
const harbourly = () => havens.some((h) => isHaven(h.D.id)); /* a haven on this very board, not one a passage away */ // the navy seldom troubles a pirate haven
function watch(dt) {
  if ((overLeft -= dt) < 0) { overLeft = 1e9; $('over').hidden = true; } if ((lookT -= dt) > 0) return; const gap = 0.4; lookT = 0.4; if ((ship.gone || ship.struck) && !$('over').hidden) wayOff(); guardWatch(gap); darkWatch(gap); cargo.tally(purse, [ship, ...mine().map((f) => f.s)]); for (const s of others()) if (s.gone && !s.nobody) settled(s); bare = ship.board || (bare > 0 && foeAway() < 600) ? Math.max(bare, 8) : Math.max(0, bare - gap); ship.backing = near().reduce((q, s) => q + mightOf(s), 0); ship.safe = harbourly(); ship.noted = affairs.rank >= 3; company(gap); stepAlarm(alarm, gap); cargo.stepMarket(prices, gap, env.rng); if (enemy !== 'open') return;
  for (const v of [...traffic]) if (v.s.gone > 11) drop(v); for (const s of others()) if (s.struck && !s.gone && !s.taken && !ship.board && away(s) > 900) { s.struck = false; s.mind.calm = true; s.crew = Math.max(s.crew, 20); } // left behind, she hoists her colours again
  if ((fresh -= gap) < 0) { fresh = TRAFFIC.back[0] + env.rng() * (TRAFFIC.back[1] - TRAFFIC.back[0]); const l = others().filter((s) => !s.gone); if (l.length < mostHere()) { const s = l.every((q) => q.mind?.trader) && env.rng() < 0.4 ? pirate() : ((id) => launch(harbours, ship, l, env.rng, wind.from, false, waters(id), homePort(id)))(somePlace()); if (s) put(s); } }
  if (ship.board || asked || ship.last || (hulk.gone && hulk.gone < 9 && !hulk.joined)) return; const weigh = (s) => away(s) * (s.struck ? 0.5 : s.mind.calm || s.comrade ? 1 : s.mind.bold || !s.mind.trader ? 0.25 : 0.6); let best = null; for (const v of traffic) if (!v.s.gone && (!best || weigh(v.s) < weigh(best.s))) best = v;
  if (best && (hulk.gone || weigh(best.s) < weigh(hulk) * 0.75)) focus(best);
}
const wits = (s) => (bold(s) ? EASE.even : EASE[$('skill').value]); // a warship's captain knows the trade, whatever the setting
/** Famous captains and hunters at anchor; the traders see to themselves. */
const atAnchor = (s, e, dt) => { const r = swing(s, ship, 0, wind.from, crack(s), e.rng, dt); return { shells: [], events: r === 'alarm' ? [{ type: 'cable' }] : r === 'cut' ? [{ type: 'away' }] : [] }; };
const marked = (r) => { if (r.events.some((e) => e.type === 'hunts')) ship.pressed = true; return r; }; // the first to come keeps the others off, in the same moment
const sailOn = (s, world, e, dt) => (s.mind.against ? stepFoe(s, s.mind.against, { ...world, all: undefined }, e, dt) : s.anchored && !s.mind.trader ? atAnchor(s, e, dt) : s.mind.trader ? marked(stepTrader(s, ship, harbours, AROUND, world, alarm, e, dt)) : stepFoe(s, ship, world, e, dt));
function sailTraffic(world, dt) {
  const l = others(); if (boats.live.length) boats.step(dt, l, ship, shore); for (const v of [...traffic]) {
    const { s } = v; if (s.gone) { s.gone += dt; continue; } let quay = null; for (const h of havens) if (Math.hypot(h.port.x - s.x, h.port.z - s.z) < 200) quay = h.port; Object.assign(v.env, { crew: crack(s) ? 2 : 1, gust: gustAt(s.x, s.z), from: wind.from, limit: env.limit, ease: wits(s), mercy: purse.mercy }); const r = sailOn(s, { ...world, port: quay, all: l }, v.env, dt); if (s.mind.against) mateShells.push(...affairs.lift(r.shells)); else { if (r.shells.length) s.opened = time; theirs.push(...r.shells); } v.env.slope = float(s, v.ride, dt); v.wake.step(s, dt); if (s.hull <= 0) s.gone = 0.001;
    if (!ship.gone && !ship.moored && away(s) < 30 && !ship.board && (hulk.gone || hulk.nobody || hulk.mind?.calm !== false)) focus(v); for (const q of l) if (q !== s && !q.gone && Math.abs(q.x - s.x) < 30 && Math.abs(q.z - s.z) < 30 && !(ship.board && q === hulk)) part(q, s);
    for (const e of r.events) if (e.type === 'hunts' && !ship.board && !asked) { focus(v); foeSays(e); break; } else if (e.type === 'strikes') { if (away(s) < 500 && !ship.board && !asked) { focus(v); foeSays(e); break; } } else if (e.type === 'escapes') { s.away = false; s.mind.calm = true; } else if (e.type === 'cable' && away(s) < 700) { focus(v); foeSays(e); break; }
  }
}
/** A ship at anchor a good way off is drawn the simple way (still.js); come closer, or look at her through the telescope, and she is drawn in full. */
function full(v) { if (!v.still) return; v.still.done(); v.still = null; v.look.body.visible = v.look.body.matrixWorldAutoUpdate = true; }
let taken1 = 0; const [FAR0, NEAR0] = TWEAKS.harbour.plain; function plainly(v) { const { s } = v, d = Math.min(Math.hypot(s.x - camera.position.x, s.z - camera.position.z), away(s)), yes = s.anchored && s.mind?.calm && !s.gone && !s.struck && !s.taken && s.hull > 90 && !(glass.on && glass.at === s) && d > (v.still ? NEAR0 : FAR0); if (!yes) return full(v), false; if (!v.still) { const p = v.look.paint; if (!ready(s, p) && taken1 === tick) return false; if (!ready(s, p)) taken1 = tick; v.still = stillOf(s, p); v.look.group.add(v.still.group); v.look.body.visible = v.look.body.matrixWorldAutoUpdate = false; } return true; }
let tick = 0; function drawTraffic(dt) { tick++; traffic.forEach((v, i) => { const { s, look, ride } = v, g = look.group, sink = s.gone, low = (100 - s.hull) / 100; g.position.set(s.x, ride.heave - low * 0.35 - sink * 1.3, s.z); g.scale.setScalar(scale); g.rotation.set(ride.pitch + sink * 0.05, -s.heading * rad, s.heel * rad + ride.roll + sink * 0.07); g.visible = !tooDark(s) && (!sky.visible || glass.on || Math.hypot(s.x - camera.position.x, s.z - camera.position.z) < TWEAKS.boards.shown + 200); if (plainly(v)) { v.wake.mesh.visible = false; return; } look.muster(heads(s)); look.splashes.length = 0; const d = Math.hypot(s.x - cam.x, s.z - cam.z), seen = glass.on || d < cam.dist * 3 + 200; if (seen || (tick + i) % 8 === 0) look.update(s, wind.now, time + 9 + i * 2, seen ? dt : dt * 8); v.wake.mesh.visible = sink < 2 && seen; if (sink < 2 && seen) v.wake.draw(s); }); }
/** Those our shot can hit: not the ships on our own side of a battle. */
const foes = () => others();
/** One ship fires on another in a battle that goes on round you: smoke, a bang, and splashes or splinters. */
function volley(a, b) {
  const d = Math.hypot(b.x - a.x, b.z - a.z) || 1, u = (b.x - a.x) / d, w = (b.z - a.z) / d, q = a.heading * rad, n = Math.min(6, Math.ceil((a.battery ?? 6) / 2));
  for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 4; report({ x: a.x + Math.sin(q) * k + u * 4, y: 2.6, z: a.z - Math.cos(q) * k + w * 4, vx: u * 60, vz: w * 60 }, 0.3, i * 0.045); const r = i % 2 ? 0 : 14; if (r) fx.splash(b.x + (env.rng() - 0.5) * 60, 0.3, b.z + (env.rng() - 0.5) * 60); else fx.chips(b.x + (env.rng() - 0.5) * 8, 3, b.z + (env.rng() - 0.5) * 8); }
}
function gunnery(dt) {
  slipStep(dt); stepGuns(ship, dt, env); kick *= 1 - Math.min(1, dt * 2.2); foeKick *= 1 - Math.min(1, dt * 2.2);
  for (const e of [...affairs.shot(shells), ...affairs.shot(mateShells)]) gunfire(e, true); theirs.push(...affairs.fortStep(dt));
  env.spare = (t) => !!t.comrade || enemy === 'open' && noFoe(t) && !t.struck && kin(affairs.saga.repute, colours, nationOf(t));
  for (const e of stepShells(shells, foes(), dt, env)) gunfire(e, true);
  for (const e of stepShells(mateShells, foes(), dt, env)) gunfire(e, true); mateShells = mateShells.filter((b) => !b.done);
  for (const e of stepShells(theirs, [ship, ...fleet.map((f) => f.s), ...others().filter((s) => s.mind?.against)], dt, foeEnv)) gunfire(e, false);
  theirs = theirs.filter((b) => !b.done);
  raked = Math.max(0, raked - dt); shells = shells.filter((b) => !b.done);
  if (!hulk.gone && hulk.hull <= 0) { hulk.gone = 0.001; hulk.guns && (hulk.guns.out = false); if (!hulk.burnt) laurels(); if (!hulk.burnt) ship.morale = Math.min(100, ship.morale + 8); if (hulk.burnt) {} else if (enemy === 'hulk') call('She is going down!', 'good', 5); else { word('burned', 'sunk'); finish(`${hulk.name} has sunk. No prize.`, 'She is going down!', true); } }
  if (enemy === 'hulk') {
    if (!hulk.struck && !hulk.gone && hulk.crew < few(hulk, 12)) { hulk.struck = true; ship.morale = Math.min(100, ship.morale + 10); call('Her colours are down! She strikes!', 'good', 5); }
    if (hulk.gone ? hulk.gone > 14 : hulk.struck && !ship.board && (hulk.wait = (hulk.wait ?? 0) + dt) > 14) { nextEnemy(); call('A fresh hulk is moored for practice.', 'warn'); }
  }
  if (hulk.gone) hulk.gone += dt; if (ship.gone) ship.gone += dt; if (ship.last && !ship.board && (ship.last.left -= dt) <= 0) goDown();
  if (!ship.gone && !ship.last && !ship.board && ship.hull <= 0) { if (lastChance(ship, hulk)) { ship.last = { left: LAST.secs, t: 0 }; ship.plug = false; ship.guns.out = false; showGuns(); call('She is going down! Grapple the enemy! (B)', 'bad', LAST.secs); shake = 1; } else goDown(); } if (ship.last) ship.last.t += dt;
  if (!ship.gone && !ship.struck && !ship.board && !ship.last && ship.crew < 12) { ship.struck = true; setSail(0); ship.guns.out = false; showGuns(); finish(`You have struck to ${hulk.captain ?? 'the enemy'}.`, 'Too few hands left. We must strike!', false); }
  // she swings to her anchor, and her looks follow her damage
  if (enemy === 'hulk') {
  if (!ship.board) hulk.heading = wrap360(hulk.heading + wrap180(wind.from - hulk.heading) * Math.min(1, dt / 4)); hulkState.heading = hulk.heading; hulkState.angle = wrap180(wind.from - hulk.heading) || 0.1;
  const g = hulk.rigging, q = hulkState.rig; q.main = g > 75 ? 1 : g > 45 ? 0.5 : 0; q.head = g > 60 ? 1 : g > 35 ? 0.5 : 0; q.topmast = hulk.topmast; q.top = g > 65 ? 1 : 0.5; q.mast = hulk.mast ? 'up' : 'down'; hulkState.hull = hulk.hull;
  }
  sloop.muster(heads(ship)); for (const p of sloop.splashes.splice(0)) fx.splash(p.x, heightAt(p.x, p.z), p.z);
  if (ship.hull < 45 && !ship.gone && (ourSmoke -= dt) < 0) { ourSmoke = 0.35; fx.smoulder(ship.x, 2.6, ship.z); }
  hulkShip.muster(heads(hulk)); for (const p of hulkShip.splashes.splice(0)) fx.splash(p.x, heightAt(p.x, p.z), p.z);
  if (hulk.hull < 45 && !hulk.gone && (smoke -= dt) < 0) { smoke = 0.35; fx.smoulder(hulk.x, 2.6, hulk.z); }
  if (enemy === 'hulk' && !hulk.told && !ship.guns.out && !ship.moored && Math.hypot(ship.x - hulk.x, ship.z - hulk.z) < 260) { hulk.told = true; call('In range! Press G to run out the guns.', 'warn', 4); }
  if (enemy === 'hulk' && !ship.board) drift(hulk, dt); const e = !hulk.gone && !ship.gone && !ship.moored && !ship.board && collide(ship, hulk, dt, env);
  if (e) {
    if (e.hurtB > 2) { if (hulk.mind?.calm && !hulk.mind.wary) startled = time; if (e.hurtB > TWEAKS.mistakes.ram) attacked(false, !ship.guns.out); else wrongShip(false); }
    const size = clamp(e.closing * 0.2, 0.5, 1.6), tone = e.ramA ? 'good' : 'warn'; shake = Math.min(1.6, 0.4 + e.closing * 0.13); boom(Math.min(0.5, e.closing * 0.07), e); for (let i = 0; i < 1 + e.closing * 0.7; i++) fx.chips(e.x, 1 + Math.random(), e.z); fx.splash(e.x, 0.3, e.z);
    if (e.hurtB > 2) hulkShip.hole(e.xb, 0.95, e.zb, e.zb > 8 * longOf(hulk) && Math.abs(e.xb) < 1.6, size); if (e.hurtA > 2) sloop.hole(e.xa || 1, e.ramB ? 0.95 : 1.3, e.za, e.ramB && e.za > 8 * longOf(ship) && Math.abs(e.xa) < 1.6, size * (e.ramB ? 1 : 0.5)); if (e.down) { ship.fell = Math.sign(e.xa) || 1; setSail(orders.sail); }
    if (e.fell) hulkState.fell = Math.sign(e.xb) || 1;
    call(`${e.ramA ? (e.closing > 5 ? 'Rammed her hard!' : 'Rammed her!') : e.ramB ? 'She has rammed us!' : 'The hulls crash together!'}${e.lost ? ' Her bowsprit is gone!' : ''}${e.down ? ` Our ${e.down} falls!` : ''}${e.sprit ? ' Our bowsprit is gone!' : ''}${e.fell ? ` Her ${e.fell} falls!` : ''}`, e.ramB ? 'bad' : e.sprit ? 'warn' : tone, 4);
  }
}
let raked = 0, smoke = 0, ourSmoke = 0;

// ---- one step of the world
let patched = 100, shake = 0, time = 0, scale = 1; const ride = { heave: 0, pitch: 0, roll: 0 }; let foeRide = { heave: 0, pitch: 0, roll: 0 };
function float(q, r, dt) { // how the waves lift, pitch and roll a hull; returns the slope along her
  const s = Math.sin(q.heading * rad), c = Math.cos(q.heading * rad), at = (f, k) => heightAt(q.x + s * f + c * k, q.z - c * f + s * k), L = 8 * longOf(q), W = 3 * typeOf(q).wide, bow = at(L, 0), stern = at(-L, 0), lft = at(0, -W), rgt = at(0, W), e = Math.min(1, dt * 5);
  r.heave += ((bow + stern + lft + rgt) / 4 - r.heave) * e; r.pitch += (Math.atan2(bow - stern, 2 * L) - r.pitch) * e; r.roll += (Math.atan2(rgt - lft, 2 * W) * 0.45 - r.roll) * e; return (stern - bow) / (2 * L);
}
function step(dt) {
  time += dt; if (regatta.on) return raceStep(dt); if (pass.on) return passStep(dt); if (bout?.deck) return deckStep(dt); if (war) { walkStep(dt); if (war) warStep(dt); fx.step(dt, wind, target.height, extras()); shake = Math.max(0, shake - dt * 1.6); if (sayLeft > 0 && (sayLeft -= dt) <= 0) $('say').hidden = true; return; }
  if (feet.on) walkStep(dt); else if (cards.C.open) cards.step(dt); const k = feet.on ? 0 : ((keys.has('arrowright') && !glass.on) || keys.has('d') ? 1 : 0) - ((keys.has('arrowleft') && !glass.on) || keys.has('a') ? 1 : 0); /* with the telescope up, the arrows turn that */
  if (k) setHelm(orders.helm + k * dt * 1.1 + (orders.helm === 0 ? k * 0.03 : 0));
  stepSea(dt); rowStep(dt); if (ship.struck || ship.gone) orders.sail = 0;
  env.gust = gustAt(ship.x, ship.z); env.swell = swellAt(ship.x, ship.z); const w = wind.now * (1 + 0.3 * env.gust);
  for (const e of stepRig(ship, orders, wind.from, w, dt, env)) happen(e);
  env.from = wind.from; env.limit = BOARD / 2 - 70;
  if (ship.board) { ship.angle = wrap180(wind.from - ship.heading); boarding(dt); } else if (ship.moored?.beach) { ship.angle = wrap180(wind.from - ship.heading); onTheBeach(dt); } else if (ship.moored || ship.off) { fastTide = false; ship.angle = wrap180(wind.from - ship.heading); if (ship.moored?.hook) lieAtAnchor(dt); else if (ship.moored) { for (const e of stepDock(ship, dt)) happen(e); if (ship.moored?.road) ship.heading = wrap360(ship.heading + clamp(wrap180(wind.from - ship.heading), -4 * dt, 4 * dt)); } } else if (ship.ground) { ship.angle = wrap180(wind.from - ship.heading); if (fastTide) tideClock += dt * (GROUND.fast - 1); } else { if (site && ship.set < 0.1 && Math.abs(ship.speed) < 1.5 && foeAway() > CAREEN.foe) { if (fastTide) tideClock += dt * (GROUND.fast - 1); } else fastTide = false; if ((siteWait -= dt) < 0) { siteWait = 0.5; site = beachNear(ship, shore, beach, havens.map((h) => h.port)); } sail(ship, orders, wind.from, w, dt); }
  for (const e of stepHull(ship, foeAway(), env, dt)) happen(e); while (ship.plug ? ship.hull > patched + 5 : false) { patched += 5; sloop.patch(); } if (!ship.plug || ship.hull < patched) patched = ship.hull;
  { const fast = !!ship.moored?.fast; if (fast && !tied) { madeFast(); saveIn = Math.min(saveIn, 1); } tied = fast; if (!ship.moored) { moveTo(closest(ship)); havens.forEach((h) => atSea(h.T, dt)); } }
  if (on.tides || ship.moored?.beach) tideClock += dt; else tideClock = GROUND.cycle / 4; stepHours(dt); const tide = tideAt(tideClock); seaUniforms.uTide.value = tide;
  if (!ship.moored && !ship.board) for (const e of stepGround(ship, orders, shore, tide, w, dt, env)) { happen(e); if (e.type === 'afloat') { setSail(0); setHelm(0); } }
  if (!ship.moored && !ship.off && !ship.ground && fend(ship, port)) { if (ship.speed > 2) call('Mind the jetty!', 'warn', 2); ship.speed *= 1 - Math.min(1, dt * 4); }
  if (!ship.moored) shove(ship, dt);
  if (ship.board && hulk.rig) { hulk.angle = wrap180(wind.from - hulk.heading); foeEnv.crew = crewOf(hulk); hulk.mind.orders.sail = 0; stepRig(hulk, hulk.mind.orders, wind.from, wind.now, dt, foeEnv); float(hulk, foeRide, dt); }
  else if (enemy !== 'hulk' && !hulk.gone) { // the other captain's turn, under the same rules
    Object.assign(foeEnv, { gust: gustAt(hulk.x, hulk.z), crew: crewOf(hulk), from: wind.from, limit: env.limit, ease: wits(hulk), mercy: purse.mercy });
    const world = { from: wind.from, wind: (x, z) => wind.now * (1 + 0.3 * gustAt(x, z)), shore, tide, limit: env.limit, edge: HALF - 25, ships: afloat(), port }, r = hulk.mind.trader || hulk.anchored || hulk.mind.against ? sailOn(hulk, { ...world, all: others() }, foeEnv, dt) : stepFoe(hulk, prey = ship.moored || hulk.mind.calm ? ship : quarry(hulk, ship, fleet.map((f) => f.s), prey), world, foeEnv, dt);
    if (hulk.mind.against) mateShells.push(...affairs.lift(r.shells)); else { if (r.shells.length) hulk.opened = time; theirs.push(...r.shells); if (!quiet) r.events.forEach(foeSays); } foeEnv.slope = float(hulk, foeRide, dt);
  }
  if (fleet.length) convoy({ from: wind.from, wind: (x, z) => wind.now * (1 + 0.3 * gustAt(x, z)), shore, tide, limit: env.limit, edge: HALF - 25, ships: afloat(), port }, dt);
  autosave(dt); affairs.step(dt); mateSpeaks(dt); living(dt); edgeWatch(dt); if (enemy === 'open') sailTraffic({ from: wind.from, wind: (x, z) => wind.now * (1 + 0.3 * gustAt(x, z)), shore, tide, limit: env.limit, edge: HALF - 25, ships: afloat() }, dt); watch(dt);
  foeWake.step(hulk, dt); gunnery(dt); if (hulk.burnt && hulk.gone < 9 && Math.random() < dt * 9) fx.smoulder(hulk.x + (Math.random() - 0.5) * 8, 2.5, hulk.z + (Math.random() - 0.5) * 8); fx.step(dt, wind, target.height, extras()); shake = Math.max(0, shake - dt * 1.6);
  if (sayLeft > 0 && (sayLeft -= dt) <= 0) $('say').hidden = true;
  const off = bounds(ship, HALF - 25);
  const ahead = !ship.ground && !ship.off && !ship.moored && ship.speed > 1 && -shore(ship.x + Math.sin(ship.heading * rad) * 42, ship.z - Math.cos(ship.heading * rad) * 42) * GROUND.slope + tide < draughtOf(ship);
  $('edge').hidden = !(off && $('lead').hidden) && !ahead; $('edge').textContent = off && !ahead ? 'Edge of the board: turn back' : 'Shoal water ahead!';
  env.slope = float(ship, ride, dt); wake.step(ship, dt);
}
let passWas = false;
function draw(dt) {
  if (Math.abs(cam.goal - cam.dist) > 0.5) cam.dist *= Math.pow(cam.goal / cam.dist, Math.min(1, dt * 6));
  if (cam.chase) { const f = ship.heading * rad; cam.az += wrap180(ship.heading + cam.look - cam.az) * Math.min(1, dt * 2.6); cam.x = ship.x + Math.sin(f) * 3; cam.z = ship.z - Math.cos(f) * 3; }
  else if (ship.board) { // close over her deck, from the side away from our own ship
    const e = Math.min(1, dt * 2), close = !!ship.board.bout && !eyes.C.on, q = close ? 1 : 0.8; let to = Math.atan2(ship.x - hulk.x, hulk.z - ship.z) / rad; if (close) { duel.group.updateWorldMatrix(true, false); const m = duel.group.matrixWorld.elements; to = Math.atan2(m[0], -m[2]) / rad - 36; } cam.az += wrap180(to - cam.az) * e; /* in a duel, from behind your captain: left is left */ cam.goal = close ? 15 : 40; cam.pitch += ((close ? -18 : -6) - cam.pitch) * e; { const m = close ? duel.group.matrixWorld.elements : null; cam.x += ((m ? m[12] : hulk.x * q + ship.x * (1 - q)) - cam.x) * e; cam.z += ((m ? m[14] : hulk.z * q + ship.z * (1 - q)) - cam.z) * e; } if (close) duel.update(ship.board.bout, time, dt);
  } else if (cam.follow && regatta.on) { /* a race: more of the water ahead, towards the next buoy */ const [a, b] = regatta.ahead(), e = Math.min(1, dt * 2.5); cam.x += (ship.x + a * cam.dist * 0.16 - cam.x) * e; cam.z += (ship.z + b * cam.dist * 0.16 - cam.z) * e;
  } else if (cam.follow) { // with the guns out, the view leans towards the enemy and draws back to keep both ships in sight
    const mark = affairs.siege ?? hulk, d = Math.hypot(mark.x - ship.x, mark.z - ship.z), battle = ship.guns.out && !mark.gone && d < 420, e = Math.min(1, dt * (battle || cam.lean > 0.01 ? 2.2 : 4)); cam.lean += ((battle ? 0.45 : 0) - cam.lean) * Math.min(1, dt * 1.5);
    cam.x += (ship.x + (mark.x - ship.x) * cam.lean - cam.x) * e; cam.z += (ship.z + (mark.z - ship.z) * cam.lean - cam.z) * e; if (battle && !touch.size) cam.goal = Math.max(cam.goal, Math.min(430, 90 + d * 1.0));
  }
  if (feet.on) { cam.x = feet.x; cam.z = feet.z; camera.fov = 58; ashore.draw(camera, dt, chat.length ? face : null); if (war) war.M.update(feet, war.men, war.fight, time, dt); if (bout) { duelView(bout.war ? swordsman : duellists, dt); camera.updateMatrixWorld(); } } else if (bout?.deck) { camera.fov = 58; sloop.group.updateMatrixWorld(); duelView(deckFight, dt); camera.updateMatrixWorld(); } else if (!eyes.C.on) { if (glass.on) lookThrough(dt); if (!glass.on) { placeCamera(); horizon(); } }
  scale = feet.on || glass.on || bout?.deck || regatta.on ? 1 : clamp(cam.dist / 420, 1, 6.5); // from high up she grows a little, like a playing piece
  const down = ship.gone || (ship.last ? Math.min(0.9, ship.last.t * 0.06) : 0), wet = (100 - ship.hull) / 100; sloop.group.visible = down < 11; const BC = ship.moored?.beach, sit = BC ? BC.down : 0; sloop.group.position.set(ship.x, (ride.heave - wet * 0.35) * (1 - sit) - down * 1.3 + (sit ? restAt(ship.heel, Math.sign(Math.cos(ship.heading * rad) * BC.site.nx + Math.sin(ship.heading * rad) * BC.site.nz) || 1, ship) * sit : 0), ship.z); sloop.group.scale.setScalar(scale); if (cable.visible) { const h = ship.heading * rad, L = 9.5 * longOf(ship), a = new THREE.Vector3(ship.x + Math.sin(h) * L, 2.2, ship.z - Math.cos(h) * L), b = new THREE.Vector3(a.x + Math.sin(h) * 13, -1.2, a.z - Math.cos(h) * 13), d = b.clone().sub(a), l = d.length(); cable.position.copy(a).add(b).multiplyScalar(0.5); cable.scale.set(1, l, 1); cable.quaternion.setFromUnitVectors(cableUp, d.divideScalar(l)); }
  sloop.group.rotation.set(ride.pitch * (1 - sit) + down * 0.05, -ship.heading * rad, (ship.heel + kick) * rad + ride.roll * (1 - sit) + down * 0.07);
  camp.update(ship, sloop, hulk.gone || hulk.taken ? null : hulk, tideAt(tideClock), time, dt, Math.random() < dt * 3 ? (x, y, z) => !strand && fx.smoulder(x, y, z) : null);
  sloop.update(ship, wind.now, time, dt); standCaptain(dt);
  if (glass.on) sloop.group.visible = false; const sink = hulk.gone, low = (100 - hulk.hull) / 100; hulkShip.group.visible = sink < 11 && !tooDark(hulk);
  hulkShip.group.position.set(hulk.x, heightAt(hulk.x, hulk.z) * 0.5 - low * 0.55 - sink * 1.3, hulk.z); hulkShip.group.scale.setScalar(scale); hulkShip.group.rotation.set(Math.sin(time * 0.8) * 0.02 + sink * 0.05, -hulk.heading * rad, Math.sin(time * 0.6) * 0.03 + low * 0.12 + sink * 0.07);
  if (enemy !== 'hulk') { hulkShip.group.position.y = foeRide.heave - low * 0.35 - sink * 1.3; hulkShip.group.rotation.set(foeRide.pitch + sink * 0.05, -hulk.heading * rad, (hulk.heel + foeKick) * rad + foeRide.roll + sink * 0.07); }
  hulkShip.update(hulkState, wind.now, time + 3, dt); boarders.update(ship, hulk, time, dt); if (eyes.C.on) { camera.fov = 64; camera.up.set(0, 1, 0); eyes.draw(time, dt, hulk.heading); for (const m of boarders.men) if (m.visible && eyes.hides(m.position.x, m.position.z)) m.visible = false; } for (const h of havens) { h.port.update(time, wind.from, wind.now); if (h === here || cam.dist < 900) h.bar.update(time, wind.from); }
  for (const m of arcs) { const g = m.userData.side < 0 ? ship.guns.port : ship.guns.stbd; m.visible = ship.guns.run >= 1 && !ship.moored && !ship.off && !ship.ground && !glass.on && g.load >= 1 && !awash(ship, m.userData.side) && cam.dist < 900; m.position.set(ship.x, 2.2, ship.z); m.rotation.y = -ship.heading * rad; m.scale.setScalar(carry(ship, g.shot, affairs.siege)); m.material.opacity = !hulk.gone && sight(ship, m.userData.side, hulk).bears ? 1 : 0.42; if (m.visible) m.material.color.setHex(others().some((s) => !s.gone && !s.nobody && !s.struck && (s.comrade || (!openly() && peaceful(s))) && away(s) < carry(ship, g.shot) && sight(ship, m.userData.side, s).bears) ? 0xff5a48 : 0xffffff); /* red when a friend or a peaceful ship is in the way */ }
  if (bout?.deck) { const z0 = sloop.G.D.duel; for (const h of sloop.hands) if (h.position.z > z0 - 3.2 && h.position.z < z0 + 7) h.visible = false; } /* they have stood back */
  if (offing0 && !pass.on) { if (!coast) { coast = makeCoast(); scene.add(coast.group); } coast.far(offing0, camera.position.x, camera.position.z); coast.group.visible = sky.visible; } showNames(); boats.draw(!pass.on && !regatta.on && !glass.on, time); drawFleet(dt); drawTraffic(dt); if (regatta.on) regatta.draw(time, cam.dist); for (const h of havens) h.ropes.update(h === here ? ship : { moored: null }, sloop.group, time);
  fx.draw([...shells, ...mateShells, ...theirs], scale);
  for (const [id, at, hull, rig, crew, on] of [['tagme', ship, ship.hull, rigHealth(ship), ship.crew / roomFor(ship) * 100, !ship.gone], ['tagfoe', hulk, hulk.hull, foeRig(), Math.min(100, hulk.crew / roomFor(hulk) * 100), !hulk.gone]]) { // bars that float over each ship
    const el = $(id); probe.set(at.x, (id === 'tagme' ? sloop : hulkShip).top * scale, at.z); camera.updateMatrixWorld(); probe.project(camera); const px = (probe.x + 1) / 2 * innerWidth, py = (1 - probe.y) / 2 * innerHeight, see = on && !glass.on && (id === 'tagme' || (hulk.known ?? 0) >= 3 || hulk.joined) && (ship.guns.out || (ship.board && !ship.board.bout && !eyes.C.on)) && probe.z < 1 && px > 40 && px < innerWidth - 40 && py > -60 && py < innerHeight - 90;
    el.hidden = !see; if (!see) continue; el.style.transform = `translate(${(px + (ship.board ? (id === 'tagme' ? -110 : 110) : 0)).toFixed(1)}px, ${Math.max(78, py).toFixed(1)}px) translate(-50%, -100%)`; const u = el.getElementsByTagName('u'); [hull, rig, crew].forEach((v, i) => { u[i].style.width = `${v}%`; }); el.querySelector('span').textContent = `Crew ${muster(at)}`; el.dataset.low = hull < 30;
  } const lit = feet.on ? ashore.fig.group.position : sloop.group.position; sun.target.position.copy(lit); sun.position.copy(lit).addScaledVector(aimLight(), 120 * scale); drawLamps();
  const sc = sun.shadow.camera, sz = 36 * scale; if (sc.right !== sz) { sc.left = sc.bottom = -sz; sc.right = sc.top = sz; sc.far = 260 * scale; sc.updateProjectionMatrix(); }
  wake.draw(ship); foeWake.mesh.visible = hulk.gone < 2; if (hulk.gone < 2) foeWake.draw(hulk); gulls.update(time, ship, cam.dist, havens.some((h) => Math.hypot(h.port.x - ship.x, h.port.z - ship.z) < 900)); sky.position.set(camera.position.x, 0, camera.position.z);
  const sp = stG.attributes.position, sl = stG.attributes.color, d = (wind.from + 180) * rad, dx = Math.sin(d), dz = -Math.cos(d), R = cam.dist * 0.9;
  streaks.forEach((q, i) => {
    q.life += dt;
    if (q.life > q.max || Math.hypot(q.x - cam.x, q.z - cam.z) > R * 1.8) { q.x = cam.x + (Math.random() - 0.5) * 2 * R; q.z = cam.z + (Math.random() - 0.5) * 2 * R; q.v = clamp(cam.dist / 150, 0.6, 3); q.life = 0; q.max = 1.2 + Math.random() * 1.6; }
    q.x += dx * q.v * wind.now * dt; q.z += dz * q.v * wind.now * dt;
    const on = !glass.on && Math.abs(q.x) < HALF && Math.abs(q.z) < HALF && cam.dist < 700, len = q.v * (3 + wind.now * 0.4), y = 4 + (i % 5) * q.v, a = on ? 0.42 * Math.sin(Math.PI * clamp(q.life / q.max, 0, 1)) : 0;
    sp.setXYZ(i * 2, q.x, y, q.z); sp.setXYZ(i * 2 + 1, q.x - dx * len, y, q.z - dz * len); sl.setXYZW(i * 2, 1, 1, 0.95, a); sl.setXYZW(i * 2 + 1, 1, 1, 0.95, 0);
  });
  sp.needsUpdate = sl.needsUpdate = true;
  const nigh = glass.on ? 60 : cam.dist; syncSea(nigh, ship, scale); sea.detail(cam.chase ? 0 : nigh); sea.follow(pass.on ? 0 : cam.x, pass.on ? 0 : cam.z, sky.visible); if (!sky.visible) sea.ocean.visible = BOARD > 3200; if (sky.visible) for (const h of havens) h.port.group.visible = h.bar.group.visible = h === here || Math.hypot(h.port.x - camera.position.x, h.port.z - camera.position.z) < farOff + 250; else for (const h of havens) h.port.group.visible = h.bar.group.visible = true; for (const h of havens) if (h !== here && Math.hypot(h.port.x - cam.x, h.port.z - cam.z) > TWEAKS.boards.people + (sky.visible ? 0 : cam.dist * 0.5)) h.bar.group.visible = false; if (pass.on) { coast.update(chart.v, pass.P.seen, time, heightAt); for (const h of havens) h.port.group.visible = h.bar.group.visible = h.ropes.group.visible = h.ashore.fig.group.visible = false; for (const h of havens) if (h.home) h.home.group.visible = false; gulls.group.visible = false; passWas = true; } else if (passWas) { passWas = false; gulls.group.visible = true; for (const h of havens) { h.ropes.group.visible = true; if (h.home) h.home.group.visible = true; } }
  // the dial turns with the camera, so its arrow always matches the wind you see on the water
  $('rose').setAttribute('transform', `rotate(${-cam.az})`); $('windarm').setAttribute('transform', `rotate(${wind.from})`); $('hullmark').setAttribute('transform', `rotate(${ship.heading})`);
  if (shake > 0) camera.position.y += Math.sin(time * 60) * shake * (eyes.C.on || feet.on ? 5 : cam.dist) * 0.006;
  const danger = ship.ev && !ship.ev.lost ? -ship.ev.side : 0; $('toport').hidden = danger >= 0; $('tostbd').hidden = danger <= 0;
  const gale = Math.max(clamp((wind.now - 24) / 16, 0, 1), weather.dark * 0.75); sun.intensity = 2.5 * beam - gale * 1.1 * beam + (flash > 0.55 || (flash > 0.2 && flash < 0.35) ? 3 : 0); rain(dt, gale); seaUniforms.uGale.value = gale; murky(dt); listen(dt); air.step(dt, { kn: wind.now, gust: env.gust, ashore: !!feet.on, still: !!ship.moored, storm: murk, land: !pass.on || !!pass.near, shore: shoreNow(), hush: chart.open || raid?.on ? 0.25 : paused ? 0.4 : bout || cards.C.open ? 0.5 : 1 });
  camera.near = glass.on ? 6 : eyes.C.on ? 0.12 : feet.on || bout?.deck ? 0.25 : cam.dist < 24 ? Math.max(0.6, cam.dist * 0.1) : Math.max(2, cam.dist * 0.12); camera.far = cam.chase || glass.on || eyes.C.on || feet.on || sky.visible ? 12000 : cam.dist * 5 + 3000; camera.updateProjectionMatrix();
  { const up = STYLE.fresh && ship.moored?.fast && !feet.on && !glass.on && !posed ? 0.2 : 0; lift += (up - lift) * Math.min(1, dt * 4); if (lift > 0.002) camera.setViewOffset(innerWidth, innerHeight, 0, lift * innerHeight, innerWidth, innerHeight); else if (camera.view?.enabled) camera.clearViewOffset(); } // in harbour the view sits higher, clear of the port board
  if (posed) { sky.visible = true; camera.fov = posed.fov ?? 40; camera.position.set(...posed.from); camera.lookAt(...posed.at); camera.updateProjectionMatrix(); } if (STYLE.fresh) fresher(dt); look.uniforms.uNF.value.set(camera.near, camera.far); look.uniforms.uDull.value = glass.on ? 5 : 1; // through a telescope every wave would get an ink line
  for (const w of [wake, foeWake, ...others().map((s) => traffic.find((v) => v.s === s)?.wake), ...fleet.map((f) => f.wake)]) if (w && STYLE.fresh && w.mesh.visible) { w.mesh.visible = false; hid.push(w.mesh); }
  renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null); if (STYLE.fresh) present(); renderer.render(screen, flatCam); while (hid.length) hid.pop().visible = true;
}
let lift = 0, posed = null; // where the camera stands for a picture, set only by tools/art
const hid = []; // the drawn wakes, left out of the new look
const foeRig = () => (hulk.rig ? rigHealth(hulk) : hulk.rigging);
const portMark = () => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', 'M-3.6 -53.6 h7.2 v7.2 h-7.2 Z'); e.setAttribute('fill', '#ecdfbd'); e.setAttribute('stroke', '#221a14'); $('ports').append(e); return e; }; let portMarks = havens.map(portMark);
function readout() {
  watchThem(); showMine(); hover(); { const b = bestFor(ship.type, wind.strength, ship.rig.mast === 'jury').up; for (const [id, k] of [['best1', b], ['best2', -b]]) $(id).setAttribute('transform', `rotate(${k})`); }
  havens.forEach((h, i) => portMarks[i].setAttribute('transform', `rotate(${Math.atan2(h.port.x - ship.x, ship.z - h.port.z) / rad})`));
  $('speed').textContent = Math.abs(ship.speed).toFixed(1); $('astern').hidden = ship.speed > -0.3;
  $('pos').textContent = orders.sail || ship.speed > 1.5 ? pointOfSail(ship.angle, ship.speed, typeOf(ship)) : 'Lying to'; if (ship.moored) $('pos').textContent = ship.moored.fast ? (ship.moored.road ? 'At anchor' : 'Tied up') : ship.moored.beach ? (Math.abs(ship.heel) > 20 ? 'Careened' : 'Beached') : ship.moored.hook ? 'At anchor' : 'Coming alongside'; if (ship.off) $('pos').textContent = 'Hauling clear'; if (ship.ground) $('pos').textContent = 'Aground';
  $('ang').textContent = `${Math.round(Math.abs(ship.angle))}° off, ${ship.angle > 0 ? 'starboard' : 'port'} tack`;
  for (const [id, side, g] of [['fireP', -1, ship.guns.port], ['fireS', 1, ship.guns.stbd]]) { const wet = !ship.moored && awash(ship, side), b = $(id); b.style.setProperty('--load', `${Math.max(0, g.load) * 100}%`); b.dataset.ready = g.load >= 1 && !wet && ship.guns.run >= 1; b.lastElementChild.textContent = wet ? 'Ports awash' : ship.guns.run < 1 ? 'Running out' : g.load >= 1 ? `${SHOT[g.shot].name}, ready` : `Loading ${SHOT[g.shot].name.toLowerCase()}`; }
  document.querySelector('#target .bars').hidden = (hulk.known ?? 0) < 3 && !hulk.joined && !hulk.taken; $('advice').textContent = hulk.nobody ? '' : (hulk.known ?? 0) < 3 && hulk.mind?.calm && !hulk.joined && !hulk.taken && !hulk.struck && !hulk.gone && !hulk.freed ? `${spy.tell(hulk).lines.join(' ')} Hold Z to look through the telescope.${hulk.anchored && away(hulk) < 200 ? watched(hulk) ? ' She keeps a good watch, and help is near. Board her here and it will be a hard fight, and this port is closed to us.' : underWindows(hulk) && !stealthy() ? ' Board her here and they will see it from the town, and close the port to us.' : '' : ''}` : hulk.anchored && !hulk.famed && !ship.board && !hulk.freed && !hulk.gone && !hulk.taken && !hulk.struck ? (hulk.mind.calm ? `${TRADES[hulk.kind]?.word ?? 'She'}${TRADES[hulk.kind] ? `, ${ladenWord(hulk)},` : ''} lies at anchor, sails furled, ${watched(hulk) ? 'and she keeps a good watch, with a guard ship close by. Leave her be: board her here and men will come off in boats to help her, and this port is closed to us. A dark night without lanterns is another matter.' : underWindows(hulk) && !stealthy() ? 'with few hands on watch. But they would see us from the town, and close the port to us.' : 'with few hands on watch. Come in quietly, guns in, and you could be aboard her (B) before they wake.'}` : 'They are cutting the cable. She cannot sail or fire yet!') : hulk.mind?.trader && !hulk.joined && !hulk.gone && !hulk.taken && !hulk.struck && !ship.board && !hulk.freed ? (bold(hulk) && (!hulk.mind.calm || TRADES[hulk.kind].navy) ? (hulk.mind.calm ? `${TRADES[hulk.kind].word}, ${ladenWord(hulk)}. Leave her be and she will leave you be.` : 'She fights! Keep off her broadside. Rake her, or outrun her to windward.') : hulk.mind.calm ? `${TRADES[hulk.kind].word} bound for ${portName(hulk.mind.to)}, ${ladenWord(hulk)}. ${hulk.mind.wary && !bold(hulk) ? 'She has seen your guns, and she is uneasy.' : shy(alarm) ? 'She is watching for pirates.' : bold(hulk) ? 'She fears nobody. Attack her and she will fight.' : 'She takes you for a trader. Guns in, lay alongside and board her (B).'}` : hulk.hull < 35 ? 'She is close to sinking, and her cargo with her!' : 'She is running. Guns out and close to her, and she may strike. Chain will slow her.') : hulk.joined ? 'She sails with you now.' : hulk.burnt ? 'Burned to the waterline.' : hulk.freed && hulk.mind.calm ? 'You let her go. She sails in peace.' : ship.board ? eyes.C.on ? `Cut your way aft to ${hulk.captain ?? 'her mate'}. Your men still want orders.${ship.board.help >= 1 ? ' Men from the shore are helping her.' : ''}` : ship.board.help >= 1 ? `Answer what they do. About ${Math.max(5, Math.round(ship.board.help / 5) * 5)} men from the shore are helping her. We can still cut loose (X).` : 'Answer what they do. Fewer men on her deck makes it easier.' : hulk.away ? 'She got away.' : hulk.mind?.calm && !hulk.gone && !hulk.taken && !hulk.struck ? hulk.mind.wary ? 'She has seen your guns, and her crew stand ready. She will not fight until you attack her.' : 'She suspects nothing, and will not fight until you attack her. Guns in, lay alongside and board her (B) by surprise.' : hulk.swapped ? 'Your old ship has gone down. This one is yours.' : hulk.gone ? 'She has sunk. No prize.' : hulk.taken ? 'She is ours.' : hulk.struck ? 'She has struck. Lay alongside and board her (B).' : hulk.hull < 30 ? 'She is close to sinking. Hold your round shot!' : hulk.crew < few(hulk, 35) ? 'Few hands left. Ripe for boarding.' : !hulk.mast ? 'Dismasted. She cannot run.' : hulk.mind?.plan === 'run' ? 'She is running. Chain will slow her.' : hulk.mind ? `${hulk.captain} commands. Keep out of her broadside, and cross her stern.` : 'Chain to stop her, grape to clear her decks.';
  const hd = Math.hypot(hulk.x - ship.x, hulk.z - ship.z); $('target').hidden = !!hulk.nobody || !ship.board && !(ship.guns.out && hd < 1500) && !(hd < 450 && !hulk.gone && !hulk.taken && !ship.moored && !ship.gone); showFleet(); $('tdist').textContent = hulk.joined ? 'yours' : hulk.burnt ? 'burned' : hulk.away ? 'gone' : hulk.gone ? 'sunk' : hulk.struck ? 'struck' : `${Math.round(hd / 10) * 10} m`; for (const [id, v] of [['thull', hulk.hull], ['trig', foeRig()], ['tcrew', hulk.crew / roomFor(hulk) * 100]]) $(id).style.width = `${Math.min(100, v)}%`; $('tcrewn').textContent = muster(hulk);
  document.body.classList.toggle('tied', !!ship.moored?.fast); for (const i of [0, 1, 2, 3]) { const f = fleet[i]; $(`mate${i}`).setAttribute('visibility', f && !f.s.gone ? 'visible' : 'hidden'); if (f) $(`mate${i}`).setAttribute('transform', `rotate(${Math.atan2(f.s.x - ship.x, ship.z - f.s.z) / rad})`); }
  $('foe').setAttribute('visibility', hulk.nobody || (hulk.gone && enemy === 'open') ? 'hidden' : 'visible'); $('foe').firstElementChild.setAttribute('fill', !isBlack(shown(hulk)) ? '#f3c25b' : '#d9482b');
  while ($('sails2').children.length < traffic.length) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); e.setAttribute('cy', -50); e.setAttribute('r', 2.4); $('sails2').append(e); } [...$('sails2').children].forEach((e, i) => { const s = traffic[i]?.s, on = s && !s.gone && away(s) < 1100; e.setAttribute('visibility', on ? 'visible' : 'hidden'); if (on) { e.setAttribute('fill', !isBlack(shown(s)) ? '#f3c25b' : '#d9482b'); e.setAttribute('transform', `rotate(${Math.atan2(s.x - ship.x, ship.z - s.z) / rad})`); } });
  $('fearrow').hidden = enemy !== 'open'; $('fear').textContent = alarm.level > 60 ? 'Terrified' : shy(alarm) ? 'Frightened' : alarm.level > 8 ? 'Uneasy' : 'Trusting'; { const n = cargo.tons(ship); $('holdt').textContent = n ? `${on.careen ? '. ' : ''}Hold ${n}/${ship.hold} t` : ''; }
  $('foe').setAttribute('transform', `rotate(${Math.atan2(hulk.x - ship.x, ship.z - hulk.z) / rad})`);
  const near = !hulk.gone && !hulk.taken && !ship.board && !ship.moored && !ship.struck && !ship.gone && gap(ship, hulk) < (ship.last ? LAST.reach + 4 : 22); $('grapple').hidden = !near; if (near) $('grapple').dataset.ready = !cantBoard(ship, hulk); $('grapple').textContent = ship.last ? `Grapple! ${Math.ceil(ship.last.left)}` : 'Grapple (B)';
  if (ship.board) { $('pos').textContent = 'Boarding'; const fight = ship.board.bout ?? eyes.bout; if (fight) swords.show(fight); $('eyes').hidden = !on.swords; $('eyes').disabled = eyes.C.out; $('dare').hidden = eyes.C.on || eyes.C.out || !on.swords; $('dare').disabled = ship.board.stage !== 'fight' || !!ship.board.fought || !!ship.board.cutting; $('loose').disabled = ship.board.stage !== 'fight' || !!ship.board.cutting || !!ship.last; if (ship.board.stage !== 'fight') $('cry').textContent = 'Hauling her alongside'; }
  affairs.readout(); $('morale').textContent = ship.morale > 80 ? 'High' : ship.morale > 55 ? 'Steady' : ship.morale > 30 ? 'Low' : 'Wretched';
  const risk = riskOf(ship.load), work = Math.abs(ship.set - orders.sail) > 0.04; $('risk').dataset.risk = risk; $('riskbar').style.width = `${clamp(ship.load / 1.7, 0, 1) * 100}%`;
  $('risk').querySelector('i').hidden = !on.storm; $('riskt').textContent = !on.storm && !work ? '' : work ? (ship.set > orders.sail ? 'Shortening sail' : 'Making sail') : `Rig strain: ${RISK[risk].toLowerCase()}`; showDamage();
  $('wnow').textContent = `${compass(wind.from)} ${Math.round(wind.now)} kn`;
}
// ---- your own ship: her name, what she is, your silver; and changing over to another of yours
let colours = 'britain', bare = 0, glassGrade = 0, wars = [];
const fresh0 = () => (ATHOME ? {} : { ...STARTER, stock: locker.newStock() }); // what a captain with nothing sails in
const crewOf = (s) => (crack(s) ? 2 : env.crew), nameOf = (s) => (s.known >= 3 && s.name ? `The ${s.name}` : 'She');
/** The flag at your masthead is the one you chose, in a fight too. The black one goes up only when you say so. */
function hoist() { ship.flag = ship.flying = colours; ship.open = openly(); for (const q of fleet) if (!q.ally) q.s.flag = colours; }
function showMine() {
  dressUp(); { const w = wearing(affairs.saga), C = affairs.saga.career, b = ['britain', 'spain', 'france', 'dutch'].reduce((a, n) => (C.ranks[n] > C.ranks[a] ? n : a), 'britain'), t = C.black.rank > C.ranks[b] ? LADDER[C.black.rank] : C.ranks[b] ? title(b, C.ranks[b]) : 'No rank yet', n = `Captain ${me?.name ?? ''}`; if ($('mecapn').textContent !== n) $('mecapn').textContent = n; if ($('mecapr').textContent !== t) $('mecapr').textContent = t; }
  const n = ship.name ?? OURS; if ($('myname').textContent !== n) $('myname').textContent = n; $('mykind').textContent = `${callIt(ship)[0].toUpperCase()}${callIt(ship).slice(1)}`; $('mycrew').textContent = `Crew ${muster(ship)}`; $('mysilver').textContent = `${purse.silver.toLocaleString()} silver${purse.plunder ? `, ${purse.plunder.toLocaleString()} to share` : ''}`;
}
function rename(on) { $('myname').hidden = on; $('mynamei').hidden = !on; if (on) { $('mynamei').value = ship.name ?? OURS; $('mynamei').focus(); $('mynamei').select(); } }
$('myname').onclick = () => rename(true); $('mynamei').onblur = () => { const n = $('mynamei').value.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 28); if (!$('mynamei').hidden && n && n !== (ship.name ?? OURS)) { ship.name = n; saveIn = Math.min(saveIn, 2); call(`She is the ${n} now, Captain.`, 'good', 3); } rename(false); showMine(); };
$('mynamei').onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { e.target.value = ''; e.target.blur(); } };
/** null when you may shift to her, or why not. */
function cantCommand(f) {
  if (f.ally) return 'She is not yours, Captain.'; if (f.s.beach) return `The ${f.s.name} has gone to careen, Captain.`; const s = f.s, port0 = !!ship.moored?.fast; if (ship.board || skiff || war || regatta.on || ship.gone || ship.struck || ship.last || asked || bout || s.gone) return 'Not now, Captain.'; if (pass.on) return 'Not while we are on passage, Captain.'; if (ship.moored?.beach) return 'Not while she is on the beach, Captain.'; if (ship.moored?.hook?.scrub) return 'Not while she is heeled over, Captain.'; if (!port0 && foeAway() < 600) return 'Not in the middle of a fight, Captain.'; if (ship.ground || ship.off || s.ground) return 'Not while a ship is aground, Captain.';
  if (ship.crew - (needs(ship) - s.crew) < PRIZE.spare) return `Too few hands to work both ships. The ${ship.name ?? OURS} needs ${needs(ship)}.`; return null;
}
function command(f) {
  const no = cantCommand(f); if (no) return call(no, 'warn', 4); const s = f.s, n = needs(ship), spot = (q) => ({ x: q.x, z: q.z, heading: q.heading }), mine = spot(ship), hers = spot(s), tiedUp = !!ship.moored?.fast, way = [ship.speed, s.speed], sail = s.mind.orders.sail; ship.name ??= OURS; ship.crew = ship.crew - (n - s.crew); s.crew = n; swap(ship, s);
  if (ship.moored?.road) s.mind.spot = { x: s.x, z: s.z }; /* each ship lies where she was: it is you who have moved */ else if (tiedUp) { Object.assign(ship, mine); Object.assign(s, hers); const b = lieAt(ship, here.port); ship.x = b.x; ship.z = b.z; } else { [s.speed, ship.speed] = way; /* she may be a mile off, and neither ship stops for it */ if (ship.moored) { ship.moored = s.anchored ? { fast: false, t: 0, hook: { up: null, slip: false, scrub: null } } : null; if (s.anchored) s.mind.spot = { x: s.x, z: s.z }; } } sloop.trade(f.look); wake.trail.length = f.wake.trail.length = 0; patched = ship.hull; hadCrew = ship.crew; setSail(ship.moored ? 0 : sail); setHelm(0); setFollow(true); cam.x = ship.x; cam.z = ship.z; load(); showGuns(); hoist(); showMine(); market = ''; saveIn = Math.min(saveIn, 2); call(`You command the ${ship.name}, Captain. ${s.mind.mate.name} has the ${s.name}.`, 'good', 5);
}
// ---- knowing one ship from another: by eye, and through the telescope
const glass = { on: false, held: false, az: 0, el: 0, fov: 8, at: null, off: 0, t: 0 }, mouse = { x: 0, y: 0, on: false }, GLASSES = ['A plain telescope', 'A fine telescope'];
const seaShips = () => [...others(), ...fleet.map((f) => f.s)].filter((s) => s.name && !s.nobody && !unseen(s) && !(s.gone > 0) && (showsLight(s) || !tooDark(s)));
function watchThem() { // five times a second: what the lookout can tell by eye
  hoist(); const idle = enemy !== 'open'; for (const s of others()) { if (s.nobody || s.gone) continue; if (idle || ship.board && s === hulk) s.known = ship.board ? 4 : 3; const more = spy.learn(s, away(s) / night.eye); if (hidden(s) && (s.known >= 3 || !s.mind?.calm)) unmask(s); if (more && s === hulk) nameHer(); } for (const f of fleet) f.s.known = 4;
}
function unmask(s) { s.bared = true; if (!quiet) call(s.mind?.calm ? `Look at her decks, Captain! That flag is false. She is the ${s.name}, a pirate!` : 'Down comes her flag, and up goes the black one!', 'bad', 5); if (s === hulk) nameHer(); }
const bearing = (s) => Math.atan2(s.x - ship.x, ship.z - s.z) / rad;
/** The place under the mouse: a hillside, a wall or the water. Pointing at the sky gives the horizon below it. */
function placeUnder(px, py) {
  ray.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), camera); const hit = groundAlong(ray.ray.origin, ray.ray.direction); if (hit) return hit;
  const { origin: o, direction: d } = ray.ray, k = 1500 / (Math.hypot(d.x, d.z) || 1); return { x: o.x + d.x * k, y: 0, z: o.z + d.z * k };
}
/** Where a line of sight meets the land or the sea, or null within the reach of a telescope. */
function groundAlong(o, d) { let was = 0; for (let t = 0; t < 6000; t += clamp((o.y + d.y * t) * 0.25, 4, 40)) { const y = o.y + d.y * t, h = Math.max(0, height(o.x + d.x * t, o.z + d.z * t)); if (y <= h) { let a = was, b = t; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; if (o.y + d.y * m <= Math.max(0, height(o.x + d.x * m, o.z + d.z * m))) b = m; else a = m; } return { x: o.x + d.x * b, y: Math.max(0, o.y + d.y * b), z: o.z + d.z * b }; } was = t; } return null; }
/** How high the lookout must climb to see a place over the land between. */
function climb(p) { const d = Math.hypot(p.x - ship.x, p.z - ship.z), ty = p.y + 4; let y = 13; for (let q = 10; q < d - 20; q += 10) { const t = q / d, h = height(ship.x + (p.x - ship.x) * t, ship.z + (p.z - ship.z) * t) + 3; if (h > 3) y = Math.max(y, (h - ty * t) / (1 - t)); } return Math.min(y, Math.max(13, d * 0.6)); }
/** What the line of sight o + d comes to, when it is not a ship. hit: where it meets the ground. A wall or a house stands higher than the ground it is on, so what counts is how near the line passes. */
function sightAt(o, d, hit) {
  const flatWay = Math.hypot(d.x, d.z) || 1, end = hit ? Math.hypot(hit.x - o.x, hit.z - o.z) : 6000, by = (x, z, wide, tall) => { const t = ((x - o.x) * d.x + (z - o.z) * d.z) / flatWay; if (t < 0 || t > end + wide) return null; const k = t / flatWay, off = Math.hypot(o.x + d.x * k - x, o.z + d.z * k - z), up = o.y + d.y * k - Math.max(0, height(x, z)); return off < wide && up < tall && up > -wide * 0.4 ? t : null; };
  const found = (f) => havens.map(f).filter(([t]) => t !== null && t !== undefined).sort((a, b) => a[0] - b[0])[0], place = found((h) => [h.port.fort && by(h.port.fort.x, h.port.fort.z, 26, 22), `The fort at ${h.D.name}`]) ?? found((h) => [by(h.port.x - 30, h.port.z, 95, 32), h.D.name]); /* a fort before the town behind it */ if (place) return place; return [end, hit && (hit.y > 0.05 || shore(hit.x, hit.z) > 0) ? 'Land' : 'Nothing but sea'];
}
function openGlass(held) {
  if (regatta.on || glass.on || paused || feet.on || ship.board || bout || eyes.C.on || chart.open || ship.gone || asked) return; let s = mouse.on ? shipUnder(mouse.x, mouse.y) : null; if (s === ship) s = null; const l = seaShips(), p = mouse.on && !s ? placeUnder(mouse.x, mouse.y) : null;
  if (!s && !p) s = l.sort((a, b) => away(a) - away(b))[0]; Object.assign(glass, { on: true, held, moved: false, at: s ?? null, spot: s ? null : p, eye: s || !p ? 13 : climb(p), look: 0, off: 0, el: 0, t: 0, az: s ? bearing(s) : p ? bearing(p) : ship.heading, fov: 12 }); document.body.classList.add('glass'); $('scope').hidden = false; $('hover').hidden = true; $('glassb').setAttribute('aria-pressed', true); scenery(true);
}
function closeGlass() { if (!glass.on) return; glass.on = false; document.body.classList.remove('glass'); $('scope').hidden = true; $('glassb').setAttribute('aria-pressed', false); camera.fov = 36; scenery(cam.chase); }
$('glassb').onclick = () => { if (glass.on) closeGlass(); else { mouse.on = false; openGlass(false); } };
/** Swings the telescope by so many degrees: right round if you like. Off a ship or a place it lets go, and looks along the sea. */
function swingGlass(dx) { if (!dx) return; if (glass.spot && Math.abs(glass.off + dx) > 25) { glass.az = bearing(glass.spot) + glass.off; glass.off = 0; glass.el = clamp(glass.el, -4, 6); glass.spot = glass.at = null; } if (!glass.at && !glass.spot) { glass.az = wrap180(glass.az + glass.off + dx); glass.off = 0; } else glass.off += dx; }
/** The mouse stops at the edge of the window, so there the telescope goes on turning; and the arrow keys turn it from anywhere. */
function sweepGlass(dt) { const G = TWEAKS.glass, x = mouse.x / innerWidth, edge = !glass.moved ? 0 : x > 1 - G.edge ? (x - 1 + G.edge) / G.edge : x < G.edge ? (x - G.edge) / G.edge : 0, k = (keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0); swingGlass((k || edge) * G.sweep * clamp(glass.fov / 12, 0.45, 2) * dt); }
addEventListener('pointermove', (e) => { if (!glass.on || e.pointerType === 'touch') return; glass.moved = true; mouse.x = e.clientX; mouse.y = e.clientY; swingGlass(e.movementX * glass.fov * TWEAKS.glass.mouse); glass.el = glass.spot ? clamp(glass.el - e.movementY * glass.fov * 0.0016, -25, 20) : clamp(glass.el - e.movementY * glass.fov * 0.0012, -4, 6); touched = performance.now(); });
$('scope').addEventListener('pointerdown', () => { if (!glass.held) closeGlass(); });
function lookThrough(dt) { // the picture in the telescope: from your own deck, over the water
  if (feet.on || ship.board || ship.gone || chart.open || asked) return closeGlass(); sweepGlass(dt); if (glass.spot) return lookAtPlace(dt); if (glass.at && (glass.at.gone > 4 || glass.at.nobody)) { glass.az += glass.off; glass.off = 0; glass.at = null; } if (glass.at) glass.az = bearing(glass.at); const az = glass.az + glass.off;
  let best = null, least = Math.max(1.6, glass.fov * 0.32); for (const s of seaShips()) { const d = Math.abs(wrap180(bearing(s) - az)); if (d < least) { least = d; best = s; } } if (best && best !== glass.at) { glass.off = wrap180(az - bearing(best)); glass.az = bearing(best); glass.at = best; glass.t = 0; } else if (!best && glass.at) { glass.az = wrap180(az); glass.off = 0; glass.at = null; } /* swung clear of her */
  const d = best ? Math.max(20, away(best)) : 700, want = clamp(typeOf(best).deck * 2.6 * longOf(best) ** -0.4 / d / rad, glassGrade ? 2 : 3, 44); glass.fov += (want - glass.fov) * Math.min(1, dt * 4); camera.fov = glass.fov; camera.up.set(0, 1, 0); const y = 13, h = az * rad, tilt = (best ? Math.atan2(8 - y, d) / rad : -0.6) + glass.el;
  camera.position.set(ship.x, y, ship.z); camera.lookAt(ship.x + Math.sin(h) * 100, y + Math.tan(tilt * rad) * 100, ship.z - Math.cos(h) * 100); camera.updateMatrixWorld();
  tellSight(best, d, dt, null);
}
/** The glass on a place and not on a ship. It stays where you point it; a ship that is there is still told of. */
function lookAtPlace(dt) {
  const p = glass.spot, d = Math.max(20, Math.hypot(p.x - ship.x, p.z - ship.z)), want = clamp(TWEAKS.glass.across / d / rad, glassGrade ? 2 : 3, 44); glass.fov += (want - glass.fov) * Math.min(1, dt * 4); camera.fov = glass.fov; camera.up.set(0, 1, 0); if ((glass.look -= dt) <= 0) { glass.look = 0.5; glass.high = climb(p); } glass.eye += (glass.high - glass.eye) * Math.min(1, dt * 2);
  const y = glass.eye, az = bearing(p) + glass.off, h = az * rad, tilt = clamp(Math.atan2(p.y + 4 - y, d) / rad + glass.el, -80, 40), dir = { x: Math.sin(h) * Math.cos(tilt * rad), y: Math.sin(tilt * rad), z: -Math.cos(h) * Math.cos(tilt * rad) }; camera.position.set(ship.x, y, ship.z); camera.lookAt(ship.x + dir.x * 100, y + dir.y * 100, ship.z + dir.z * 100); camera.updateMatrixWorld();
  let best = null, least = 1; const still = Math.hypot(glass.off, glass.el) < 1.5; /* not moved since: a ship that passes in front, much nearer than what you pointed at, is not what you are looking at */ for (const s of seaShips()) { const q = Math.max(20, away(s)); if (still && q < d * 0.7) continue; const wide = Math.max(0.5, 14 * longOf(s) / q / rad), side = Math.abs(wrap180(bearing(s) - az)) / wide, up = Math.abs(Math.atan2(8 - y, q) / rad - tilt) / wide, k = Math.max(side, up); if (k < least) { least = k; best = s; } } if (best !== glass.at) { glass.at = best; glass.t = 0; }
  const eye = { x: ship.x, y, z: ship.z }, hit = best ? null : groundAlong(eye, dir), [far, what] = best ? [Math.max(20, away(best)), null] : sightAt(eye, dir, hit); tellSight(best, best || hit ? far : 0, dt, what);
}
/** What the card under the telescope says. */
function tellSight(best, d, dt, place) {
  if (best) { glass.t += dt; if (glass.t > spy.SEE.look && !(fleet.some((f) => f.s === best)) && spy.learn(best, d / night.eye, glassGrade)) { if (hidden(best) && best.known >= 3) unmask(best); if (best === hulk) nameHer(); } }
  const T = best ? spy.tell(best) : null, wait = best && glass.t < spy.SEE.look && (best.known ?? 0) < 3; $('scopet').textContent = T ? T.title : place ?? 'Nothing but sea'; $('scopel').textContent = T ? `${wait ? 'Steadying the glass… ' : ''}${T.lines.join(' ')}` : 'Move the mouse to look about.'; $('scoped').textContent = T || (place && d) ? `${Math.round(d / 10) * 10} m. ${GLASSES[glassGrade]}.` : `${GLASSES[glassGrade]}.`;
}
/** The ship drawn at a place on the screen, or null. */
function shipUnder(px, py) {
  let best = null, least = 1; const v = new THREE.Vector3(), side = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); for (const s of [ship, ...seaShips()]) { if (s === ship && ship.gone) continue; const L = longOf(s) * scale; v.set(s.x, 7 * scale, s.z).project(camera); if (v.z > 1) continue; const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; v.set(s.x, 7 * scale, s.z).addScaledVector(side, 12 * L).project(camera); const r = Math.max(22, Math.abs((v.x + 1) / 2 * innerWidth - x)), d = Math.hypot(px - x, py - y) / r; if (d < least) { least = d; best = s; } } return best;
}
const flagPic = (id) => { const c = $('hoverf'); if (c.dataset.id === id) return; c.dataset.id = id; paintFlag(c.getContext('2d'), c.width, c.height, id); };
/** Is the mouse on your own flag? */
function overFlag(px, py) {
  if (regatta.on || paused || glass.on || feet.on || ship.board || ship.gone || ship.struck || chart.open || eyes.C.on || asked) return false; const f = sloop.flagSize, spot = (a, b) => { const v = new THREE.Vector3(0, a, b); sloop.staff.updateWorldMatrix(true, false); v.applyMatrix4(sloop.staff.matrixWorld).project(camera); return v.z > 1 ? null : [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, a = spot(-0.4 * f, 0), b = spot(-0.8 * f, 3.5 * f); if (!a || !b) return false;
  const [x, y] = a, u = b[0] - x, w = b[1] - y, k = clamp(((px - x) * u + (py - y) * w) / (u * u + w * w || 1), 0, 1), tall = Math.hypot(u, w) * 0.42; return Math.hypot(px - x - u * k, py - y - w * k) < Math.max(13, tall); // along the cloth, and never too small to hit
}
const CHOICES = OWN.filter((k) => k !== 'island'), cloth = (id, w = 92, h = 58) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true'); paintFlag(c.getContext('2d'), w, h, id); return c; };
for (const k of CHOICES) { const b = document.createElement('button'); b.type = 'button'; b.dataset.flag = k; b.append(cloth(k), FLAGS[k].name); b.onclick = () => { rising = 0; if (k === 'black' && colours !== 'black' && enemy === 'open' && !ship.moored && !pass.on && others().some((s) => !s.gone && !s.nobody && away(s) < 1200)) { rising = TWEAKS.mistakes.hoist; bare = 0; closeFlags(); const w = others().filter((s) => !s.gone && ofOurs(s) && away(s) < 500); for (const s of w) s.mind.wary = 60; view.focus?.(); return call(w.length ? 'Bending on the black flag! They can see what we are doing, Captain.' : 'Bending on the black flag, Captain!', 'warn', 4); } colours = k; bare = 0; hoist(); closeFlags(); saveIn = Math.min(saveIn, 2); call(k === 'black' ? 'Up goes the black flag!' : `${FLAGS[k].name} colours it is, Captain.`, 'good', 3); view.focus?.(); }; $('flags').append(b); }
function openFlags(x, y) { for (const b of $('flags').children) b.setAttribute('aria-pressed', b.dataset.flag === colours); const c = $('flagc'); c.hidden = false; $('hover').hidden = true; c.style.left = `${clamp(x + 24, 8, innerWidth - c.offsetWidth - 8)}px`; c.style.top = `${clamp(y - 40, 8, innerHeight - c.offsetHeight - 8)}px`; }
function closeFlags() { $('flagc').hidden = true; }
function hover() { // the card beside the mouse
  let s = !regatta.on && mouse.on && !paused && !glass.on && !touch.size && !feet.on && !ship.board && !chart.open && !eyes.C.on && !asked ? shipUnder(mouse.x, mouse.y) : null, flag = $('flagc').hidden && mouse.on && !touch.size && overFlag(mouse.x, mouse.y); if (flag) s = ship; else if (!$('flagc').hidden) s = null; $('hover').hidden = !s; view.style.cursor = flag ? 'pointer' : s ? 'help' : ''; if (!s) return;
  const mine = s === ship, f = fleet.find((q) => q.s === s), T = mine || f ? spy.tell(s, 4) : spy.tell(s); flagPic(mine || (f && !f.ally) ? ship.flag ?? colours : T.flag); /* a prize flies your flag, a partner his own */ $('hovert').textContent = flag ? `${FLAGS[ship.flag ?? colours].name}${isBlack(ship.flag ?? colours) ? '' : ' colours'}` : mine ? ship.name ?? OURS : T.title; const l = flag ? ['The flag you fly. Click it to change.'] : mine || f ? [mine ? 'Your ship.' : `Yours. ${f.s.mind.mate.name} has her.`, ...T.lines.slice(1)] : [...T.lines, `${Math.round(away(s) / 10) * 10} m off.${(s.known ?? 0) < 3 ? ' Hold Z to look through the telescope.' : ''}`]; $('hoverl').replaceChildren(...l.map((t) => { const p = document.createElement('p'); p.textContent = t; return p; }));
  const w = $('hover').offsetWidth, h = $('hover').offsetHeight, x = mouse.x + 22 + w > innerWidth ? mouse.x - w - 18 : mouse.x + 22, y = clamp(mouse.y - h / 2, 8, innerHeight - h - 8); $('hover').style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
view.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const was = mouse.on && !$('hover').hidden; Object.assign(mouse, { x: e.clientX, y: e.clientY, on: true }); if (was) hover(); }); view.addEventListener('pointerleave', () => { mouse.on = false; $('hover').hidden = true; });
$('logb').onclick = () => { const open = $('log').dataset.open !== 'true'; $('log').dataset.open = open; $('logb').setAttribute('aria-expanded', open); };
// ---- the great war sloops, and what a fine captain's cabin may hold
const landName = (id) => placeOf(id)?.name ?? portName(id);
function hunt() { // is one of them lying off this place?
  if (enemy !== 'open' || !chart) return; affairs.arrive(); roomForFleet(); const w = offHere(seaId, chart.v.day, wars); if (!w || others().some((s) => s.war === w.id && !s.gone)) return; const ids = Object.keys(harbours), p = meetingPlace(ship, shore, wind.from, HALF - 200, env.rng, 900), s = newTrader(p.x, p.z, wrap360(wind.from + 95), ids[0], ids[1] ?? ids[0], 'warsloop', env.rng);
  Object.assign(s, { name: w.name, captain: w.captain, war: w.id, sweet: 1, livery: w.folk, nation: nationOf({ livery: w.folk }), crew: 120, company: 120, base: 2200 }); if (w.id === 'zeearend') s.fit = { copper: true }; put(s);
}
const settled = (s) => { affairs.finished(s); if (s.war && !wars.includes(s.war)) { wars.push(s.war); saveIn = Math.min(saveIn, 3); } };
function findGlass(s) { if (glassGrade || !(s.war || ((TRADES[s.kind]?.navy || ['indiaman', 'galleon', 'treasure', 'packet'].includes(s.kind)) && env.rng() < 0.35))) return ''; glassGrade = 1; return ' In her cabin you find a fine telescope: it sees half as far again as yours.'; }
// ---- the mate
const heeds = { helm: !ATHOME, quarter: !ATHOME }; try { const old = localStorage.getItem('weather-gage.mate'); for (const k of ['helm', 'quarter']) if ((localStorage.getItem(ADVISERS[k].mode) ?? old) === '0') heeds[k] = false; } catch { /* they speak */ }
const counsel = newCounsel(); let adviceT = 0, gain = 0, leadWas = null, flatT = 0, calmAt = null;
/** The nearest way off the board, and how far. */
const wayOut = () => [[HALF - ship.x, 90], [HALF + ship.x, 270], [HALF - ship.z, 180], [HALF + ship.z, 0]].map(([d, b]) => ({ d: Math.max(0, Math.round((d - FLEE.edge) / 10) * 10), to: points(b) })).sort((p, q) => p.d - q.d)[0];
/** What the two of them can see. */
function sees() {
  const here = pass.on ? swell() : env.swell ?? 0; if (!pass.on && here > TWEAKS.seas.big && flatT < 0) { flatT = 5; const q = nearFlat(ship, 900, (x, z) => -shore(x, z) * GROUND.slope > draughtOf(ship) + 3); calmAt = q && { ...q, to: points(Math.atan2(q.x - ship.x, ship.z - q.z) / rad) }; } else if (pass.on || here <= TWEAKS.seas.big) calmAt = null;
  return { ship, wind: wind.now, want: orders.sail, busy: foeAway() < 600 || (!hulk.gone && hulk.mind && !hulk.mind.calm), swell: here, open: swell(), full: fullSea(wind.strength), flat: calmAt, flight: chased, gain, out: wayOut(), wants: few(ship, 50), plunder: purse.plunder };
}
/** One of the first things to try is done. */
function first(k) { const F = affairs.saga.first; if (!F || F[k]) return; F[k] = true; if (allDone(F)) { delete affairs.saga.first; affairs.tell('That is all there is to it, Captain: trade, hands, prizes and shares. The rest is how far you want to go.', 'good', 9); } saveIn = Math.min(saveIn, 2); }
$('firstx').onclick = () => { delete affairs.saga.first; showFirsts($('firsts'), null); saveIn = Math.min(saveIn, 2); };
const firstsNow = () => { const F = affairs.saga.first; return F && enemy === 'open' && !starting && !pass.on && !regatta.on && !ship.board && !feet.on && !war && (!hulk.mind || hulk.mind.calm || foeAway() > 600) ? F : null; };
function mateSpeaks(dt) {
  showFirsts($('firsts'), firstsNow());
  flatT -= dt; if (chased) { if (leadWas !== null) gain += ((chased.lead - leadWas) / dt - gain) * Math.min(1, dt / 4); leadWas = chased.lead; } else { gain = 0; leadWas = null; } if ((adviceT -= dt) < 0) $('counsel').hidden = true;
  const idle = quiet || (enemy !== 'open' && !pass.on) || !!(ship.moored || ship.off || ship.ground || ship.board || ship.gone || ship.struck || ship.last || ship.ev || feet.on || glass.on || asked) || ship.rig.mast === 'down', said = stepCounsel(counsel, idle || !(heeds.helm || heeds.quarter) ? { ship } : sees(), heeds, idle, dt); if (idle) $('counsel').hidden = true; if (said) advise(said);
}
function advise({ who, text }) { const A = ADVISERS[who]; const m = affairs.post(who); $('cface').innerHTML = facing(document.querySelector('#faces').content.querySelector(`[data-who="${who}"] svg`).outerHTML, who, m.n); /* our own drawing, and nothing else */ $('cwords').textContent = text; $('cwho').textContent = m.name; $('crole').textContent = A.role.toLowerCase(); $('counsel').hidden = false; adviceT = TWEAKS.advice.show; }
$('airvol').value = Math.round(air.vol * 100); const airSays = () => { $('airn').textContent = `${$('airvol').value}%`; }; airSays(); $('airvol').oninput = (e) => { air.set(e.target.value / 100); airSays(); }; $('musvol').value = Math.round(air.music * 100); const musSays = () => { $('musn').textContent = `${$('musvol').value}%`; }; musSays(); $('musvol').oninput = (e) => { air.setMusic(e.target.value / 100); musSays(); }; for (const [k, id] of [['helm', 'helmon'], ['quarter', 'quarteron']]) { $(id).checked = heeds[k]; $(id).onchange = (e) => { heeds[k] = e.target.checked; try { localStorage.setItem(ADVISERS[k].mode, heeds[k] ? '1' : '0'); } catch { /* until the page closes */ } }; }
// ---- the menu, and the sailing guide
function openMenu(on) { if (regatta.open) return on ? undefined : regatta.menu(false); if (regatta.on && on && !paused) return regatta.menu(true); if (starting || (!on && !paused)) return; closeFlags(); if (on && (ship.board || bout || cards.C.open)) return call('Not in the middle of a fight, Captain.', 'warn', 2.5); closeGlass(); for (const k of ['captains', 'options', 'guide', 'ledger', 'keysc']) $(k).hidden = true; paused = on; $('menu').hidden = !on; keys.clear(); if (on) { if (document.pointerLockElement) document.exitPointerLock(); $('menunote').textContent = GLASSES[glassGrade] + ' hangs by the wheel.'; $('menux').focus(); } else view.focus?.(); }
$('menub').onclick = () => openMenu(!paused); $('menux').onclick = () => openMenu(false); $('menusave').onclick = () => { openMenu(false); saveNow(); }; $('guideb').onclick = () => { help = false; showHelp(); openGuide(true); }; $('guidex').onclick = () => openGuide(false); $('ledgerm').onclick = $('repb').onclick = () => openLedger(true); $('calb').onclick = () => openLedger(true, 'calendar'); $('ledgerx').onclick = () => openMenu(false); $('helpx').onclick = () => { help = false; showHelp(); };

for (const k of Object.keys(TYPES)) { const n = callIt({ type: k }); $('gtype').add(new Option(n[0].toUpperCase() + n.slice(1), k)); }
function openGuide(on) { if (!on) return openMenu(false); openMenu(true); $('menu').hidden = true; $('guide').hidden = false; $('gtype').value = ship.type; showGuide(); $('guidex').focus(); }
function showGuide() {
  const t = $('gtype').value, P = pageFor(t, 14), mine = t === ship.type, el = (n, x) => { const e = document.createElement(n); e.textContent = x; return e; }; $('gmine').textContent = mine ? `Your ship, the ${ship.name ?? OURS}. ${[spy.sweetWord(ship), ship.fit?.copper ? 'Her copper bottom makes her a little faster still.' : ''].filter(Boolean).join(' ')}` : 'Not the ship you are in.';
  $('grig').textContent = `${P.rig} ${TYPES[t].words}`; $('gfacts').replaceChildren(...P.facts.flatMap(([a, b]) => [el('dt', a), el('dd', b)])); $('gtips').replaceChildren(...[['To windward and off it', `${P.how} ${P.lee}`], ['Turning through the wind', P.turn], ['In a fight', P.fight]].flatMap(([a, b]) => [el('h3', a), el('p', b)]));
}
$('gtype').onchange = showGuide;
function openLedger(on, at) { if (!on) return openMenu(false); openMenu(true); if (!paused) return; $('menu').hidden = true; $('ledger').hidden = false; affairs.ledger(at); $('ledgerx').focus(); }
// ---- the big chart, and the seas that lie under it
const chart = makeVoyage({ rng: env.rng, cry: (t, tone = 'warn') => call(t, tone, 4), ships: () => (safe ? [] : [ship, ...fleet.filter((f) => !f.s.gone).map((f) => f.s)]), fleet: () => [ship, ...fleet.filter((f) => !f.s.gone).map((f) => f.s)].map((s) => s.type ?? 'sloop'), meet: () => strangeSail(), great: (v) => affairs.great(v), marks: () => affairs.marks(), mission: () => affairs.mission(), tipped: () => affairs.tipped(), rum: () => serveRum(), rumLeft: () => rumLeft(), rumTrip: (n) => { const t = grog.forTrip(n, ship.crew), have = grog.casksIn(affairs.saga, ship); return `Rum to keep the crew happy on the way: ${t.casks} ${t.casks === 1 ? 'cask' : 'casks'}, a round every ${grog.every} days. We have ${have || 'none'}.`; }, hunter: (days, k) => affairs.chaser(days, k), odds: (s) => runOdds([ship, ...fleet.map((f) => f.s)].filter((q) => !q.gone).map((q) => ({ s: q, rig: rigHealth(q) })), s, night.dark), land(...a) { endPass(); landfall(...a); }, deck: (plan) => startPass(plan), back() { view.focus?.(); }, passed: (days) => passDays(days) });
// ---- playtest tools, and what the game does for itself without them
let tools = false, safe = false, weatherT = 60, aimKn = 14, hadCrew = 80;
function setTools(v) { tools = v; document.body.classList.toggle('tools', v); $('tools').checked = v; if (!v) { safe = $('nohurt').checked = false; if (enemy !== 'open' && !ATHOME) { enemy = 'open'; $('enemy').value = enemy; nextEnemy(); } aimKn = wind.strength; } try { localStorage.setItem('weather-gage.tools', v ? '1' : ''); } catch { /* it will not be remembered */ } }
$('tools').onchange = (e) => setTools(e.target.checked); $('nohurt').onchange = (e) => { safe = e.target.checked; };
const someWind = () => { const k = env.rng(); return k < 0.04 ? 5 : k < 0.12 ? 26 : 10 + Math.round(env.rng() * 9); };
/** The wind follows the season, and the crew learn their trade. */
const weather = newWeather(env.rng); let flash = 0, bolt = 5;
/** Storms, and once in a while a great wave. */
function storms(dt) {
  if (enemy !== 'open' || quiet || (window.FAIR && weather.stage === 'fair' && !weather.wave)) return; const busy = !!(ship.moored || ship.off || ship.ground || ship.board || ship.gone || ship.struck || feet.on || bout || asked) || (!pass.on && foeAway() < 600);
  for (const e of stepWeather(weather, dt, { from: wind.set, busy, passage: pass.on, harm: on.storm, rng: env.rng })) {
    const side = weather.wave ? wrap180(weather.wave.from - ship.heading) : 0, where = Math.abs(side) < 30 ? 'dead ahead' : Math.abs(side) > 150 ? 'astern' : `on the ${side > 0 ? 'starboard' : 'port'} ${Math.abs(side) < 75 ? 'bow' : Math.abs(side) > 110 ? 'quarter' : 'beam'}`;
    if (e === 'warn') { call(`Black sky to the ${points(weather.from)}, Captain! A squall is coming. Shorten sail!`, 'warn', 8); sound('bell'); } else if (e === 'blow') call('Here it comes! Hold on!', 'bad', 4); else if (e === 'over') { ship.morale = Math.min(100, ship.morale + 3); call('It is blowing itself out. Well handled, Captain.', 'good', 5); weatherT = 0; }
    else if (e === 'rogue') { call(`Rogue wave ${where}! Turn her bow into it!`, 'bad', 8); sound('alarm'); }
    else if (e === 'hit') { const from = weather.wave.from, how = swamp(ship, from, env.rng); for (const f of fleet) if (!f.s.gone) f.s.hull = Math.max(Math.min(f.s.hull, 20), f.s.hull - 5); shake = how === 'bow' ? 0.7 : 1.5; sound('thunder'); call(how === 'bow' ? 'Up and over! Bow on, and she rode it. The crew are cheering you!' : how === 'stern' ? 'It has broken over the stern! Hands to the pumps!' : 'It has laid her on her beam ends! Hands to the pumps!', how === 'bow' ? 'good' : 'bad', 6); }
  }
  const blow = weather.stage === 'blow'; if (blow) { weatherT = Math.max(weatherT, 20); aimKn = weather.kn; wind.set = Math.round(weather.from) % 360; wind.strength += clamp(aimKn - wind.strength, 0, dt * 1.6); } else if (weather.stage === 'ease') { aimKn = Math.min(aimKn, 15); wind.strength -= Math.min(Math.max(0, wind.strength - 15), dt * 1.3); }
  ridge(weather.wave, ship, SQUALL.high, SQUALL.wide); flash = Math.max(0, flash - dt * 4); if (blow && (bolt -= dt) < 0) { bolt = 5 + env.rng() * 14; flash = 1; setTimeout(() => sound('thunder', 0.7), 300 + env.rng() * 1500); }
}
function living(dt) {
  storms(dt);
  if (safe) { Object.assign(ship, { hull: Math.max(ship.hull, 100), crew: Math.max(ship.crew, roomFor(ship)) }); if (!ship.rig.topmast || ship.rig.mast !== 'up' || ship.rig.main < 1 || ship.rig.head < 1) { ship.rig = newRig(); ship.rigging = 100; } }
  if (ship.crew > hadCrew + 0.5) drill = (drill * hadCrew + 25 * (ship.crew - hadCrew)) / ship.crew; hadCrew = ship.crew; // new hands have it all to learn
  if (!ship.moored && ship.speed > 2) drill = Math.min(100, drill + dt * 0.035 * (0.5 + ship.morale / 100) * (ship.board ? 4 : 1));
  if (tools || enemy !== 'open') return; const c = drill < 28 ? 0 : drill < 72 ? 1 : 2; if (c > env.crew && !quiet) call(c === 2 ? 'There is not a better crew in these seas, Captain.' : 'The lads are shaping into sailors, Captain.', 'good', 5); env.crew = c; $('crew').value = c; $('crewt').textContent = CREWS[c];
  if ((weatherT -= dt) < 0) { weatherT = 70 + env.rng() * 90; aimKn = pass.on ? Math.max(10, someWind()) : someWind(); /* nobody wants to lie becalmed for a week */ { const to = Math.round(wrap360(windFrom(chart.v.x, chart.v.y, chart.v.day) - turn + (env.rng() - 0.5) * 24)) % 360; if (airs) { airs = false; veer = to; } else wind.set = to; } } nightWind(dt); wind.strength += clamp(aimKn - wind.strength, -dt * 0.25, dt * 0.25); $('wstrt').textContent = `${windWord(wind.strength)}, ${Math.round(wind.strength)} kn`; $('wdirt').textContent = compass(wind.set);
}
for (const [k, T] of Object.entries(TYPES)) $('mytype').add(new Option(callIt({ type: k }), k)); $('meet').add(new Option('Nobody', '')); for (const [k, T] of Object.entries(TRADES)) $('meet').add(new Option(callIt({ type: T.type }), k));
$('mytype').onchange = (e) => { if (ship.board || ship.moored) { e.target.value = ship.type; return call('Out at sea, and not in a fight.', 'warn', 3); } const t = e.target.value; Object.assign(ship, { type: t, battery: TYPES[t].places.length, hold: Object.values(TRADES).find((K) => K.type === t)?.hold ?? 40, trim: 1 }); e.target.blur(); };
$('meet').onchange = (e) => { const k = e.target.value; e.target.value = ''; e.target.blur(); if (!k || enemy !== 'open' || ship.board || asked) return; const s = newTrader(0, 0, 0, seaId === 'parrot' ? 'telmo' : seaId, Object.keys(harbours)[1], k, env.rng), q = meetingPlace(ship, shore, wind.from, HALF - 200, env.rng, 300); Object.assign(s, { x: q.x, z: q.z, heading: wrap360(wind.from + 95) }); put(s); const v = traffic.find((q) => q.s === s); if (v) focus(v); };
$('mendall').onclick = () => { if (ship.gone || ship.board) return; ship.rig = newRig(); Object.assign(ship, { hull: 100, rigging: 100, strain: 0, crew: roomFor(ship), morale: 80, weed: 0 }); hadCrew = ship.crew; sloop.mend(); purse.silver += 1000; };
function saveNow() { const no = keepMe(), t = no ?? `Saved, Captain ${me.name}.`; if (chart.open) { $('chsave').textContent = no ? 'Not saved' : 'Saved'; setTimeout(() => { $('chsave').textContent = 'Save'; }, 1500); } call(t, no ? 'warn' : 'good', 3); }
$('chsave').onclick = saveNow; addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!paused) saveNow(); } });
/** Ties a new captain up at Nassau, with the whole sea outside. */
function atNassau(id = 'nassau') { raise(id); homeward(); const h = havens.find((q) => q.D.id === id) ?? havens[0]; moveTo(h); const b = lieAt(ship, h.port), w = wrap360(windFrom(chart.v.x, chart.v.y, chart.v.day) - turn); cam.az = -turn; Object.assign(ship, { x: b.x, z: b.z, heading: 0, speed: 0, set: 0 }); ship.moored = { fast: true, t: 9, fastAt: 1, heading: 0, way: [] }; setSail(0); wind.set = wind.from = Math.round(w) % 360; wind.strength = wind.now = aimKn = 14; settleSea(); shelter(shore); tied = true; moveTo(here); cam.x = ship.x; cam.z = ship.z; }
const homeward = () => { const p = placeOf(seaId), [x, y] = offing(...chartAt(p.lat, p.lon)); Object.assign(chart.v, { x, y, plan: null }); }; let edged = false, chartT = 20;
function chartSave(dt) { if (chart.sail || (chartT -= dt) > 0) return; chartT = 20; keepMe(); }
/** Is anybody after you? A hunter met at sea counts from the start, before she has even seen you. */
const huntedBy = () => others().find((s) => after(s) || (s.chasing && !(s.gone || s.struck || s.taken || s.shaken || s.comrade || s.mind?.freed)));
const cantLeave = () => (enemy !== 'open' ? 'Only from the open sea, Captain.' : ship.gone || ship.struck || ship.last ? 'Not now, Captain!' : ship.board || asked || bout ? 'Not in the middle of a fight, Captain.' : huntedBy() ? 'Not with a ship after us, Captain. Get a good lead on her, or make for the open sea, and then we can look at the chart.' : foeAway() < 420 ? 'Not with an enemy so close, Captain. Shake her off first.' : ship.moored?.beach || ship.ground ? 'She is aground, Captain.' : ship.rig.mast === 'down' ? 'Not without a mast, Captain. Rig a jury mast first.' : null);
function openChart() { if (pass.on) { keys.clear(); keepMe(); return chart.show(null, true); } const no = cantLeave(); if (no) return call(no, 'warn', 3); if (feet.on) return; keepMe(); closeAsk(); keys.clear(); if (cam.chase) setChase(false); chart.show(placeOf(chart.near()?.id ?? '') ); }
$('chartb').onclick = openChart;
/** Travel speed from wherever she is in open water: no need to sail to the edge first. On passage, the same key stands in to a harbour close by. */
function travel() {
  if (feet.on || paused) return; if (pass.on) return pass.near ? $('passin').click() : call('Open sea all round, Captain. Nothing to slow down for until we raise a harbour or a sail.', 'warn', 4);
  const no = cantLeave() ?? (ship.moored?.hook ? 'Weigh anchor first, Captain. (V)' : ship.moored ? 'Cast off first, Captain.' : shore(ship.x, ship.z) > -70 ? 'Too close to the land, Captain. Get some sea room first.' : null); if (no) return call(no, 'warn', 3); startPass(chart.v.plan ?? null);
}
$('travelb').onclick = () => { travel(); view.focus?.(); };
/** Changes the whole sea on the board for the one round another place. */
/** Turns the board, so that north on it is north on the chart. The sun goes round with it. */
const SUN = seaUniforms.uSun.value.clone(), aimSun = (v) => { const a = turn * rad; return seaUniforms.uSun.value.set(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, v.z * Math.cos(a) - v.x * Math.sin(a)); };
function setTurn(t) { turn = t; veer = phaseWas = null; airs = false; airT = 0; /* a new board: no wind left over from the last one */ letterFrame(t); $('north').setAttribute('transform', `rotate(${-t})`); aimSun(SUN); $('wdirt').textContent = compass(wind.set); }
let offing0 = null; /* on the open sea: where to stand to see the coast on the horizon */
function raise(id) {
  const S = seaOf(id); setTurn(S.turn); if (S.id === boardId) { if (many) stand(havens.find((h) => h.D.id === id) ?? here); return; } boardId = S.id; many = !!S.many; seaId = many ? S.ports[0].id : S.id; resize(S.size); coast?.far(null); offing0 = S.deep ? lookout(S.at.x, S.at.y) : null;  for (const h of havens) { affairs.strip(h); scene.remove(h.port.group, h.bar.group, h.ropes.group, h.ashore.fig.group); for (const g of [h.port.group, h.bar.group, h.ropes.group]) scrap(g); } scene.remove(land, gulls.group); scrap(land);
  PORTS.splice(0, PORTS.length, ...S.ports); setIsles(S.isles, S.shift); havens.splice(0, havens.length, ...S.ports.map(dress)); land = makeGround(); gulls = makeGulls(); scene.add(land, gulls.group);
  for (const h of havens) { h.ropes = makeRopes(h.port); h.ashore = makeAshore(h.port, h.bar, TURN, land.userData.solid); scene.add(h.ropes.group, h.ashore.fig.group); h.T = newTavern(env.rng); h.ring = ringAt(h.ashore); } stand(havens.find((h) => h.D.id === id) ?? havens[0]);
  for (const k of Object.keys(harbours)) delete harbours[k]; Object.assign(harbours, Object.fromEntries(havens.map((h) => [h.D.id, h.port])), roads(S.ways, shore, HALF - 220, S.turn)); if (S.deep) delete harbours[havens[0].D.id]; $('ports').style.display = S.deep ? 'none' : ''; sands = findSands(); $('ports').replaceChildren(); portMarks = havens.map(portMark); site = null; tidy.sweep();
}
function scrap(g) { g.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } }); }
/** A stranger on the chart: who she is, and what the lookout can tell. */
function strangeSail(rich = false) {
  const known = affairs.strange(); if (known) return { to: env.rng() * 360, ...known };
  const k = env.rng(), to = env.rng() * 360, where = nearest(chart.v.x, chart.v.y).id, l = neighbours(where, 5), a = l[Math.floor(env.rng() * l.length)].id, kind = rich ? (nationAt(a) === 'spain' && k < 0.6 ? (k < 0.2 ? 'treasure' : 'galleon') : k < 0.8 ? 'indiaman' : 'packet') : k < 0.26 ? 'pirate' : k < 0.36 ? 'packet' : bigOf([], env.rng, a, waters(a)); if (kind === 'pirate') return { to, kind, type: 'sloop', words: 'A sloop, low and fast, with too many men on deck. She is no merchantman.' };
  const s = newTrader(0, 0, 0, a, where, kind, env.rng); return { to, kind, ship: s, type: s.type, words: `${TRADES[kind].word}, ${ladenWord(s)}. She looks to be from ${portName(a)}.` };
}
/** Comes in from the chart: to a place, or to wherever a strange sail was met. */
function landfall(p, sail, v, far = sail ? 1000 : 480) {
  const id = p?.id ?? watersAt(v.x, v.y), deep = isDeep(id); fleet.forEach(offBeach); clearSea(); shells = []; theirs = []; mateShells = []; wake.trail.length = 0; ship.moored = null; ship.ground = null; ship.off = null; site = null; offered = null; tied = false; ship.guns.out = false; ship.guns.run = 0; bare = 0; hoist(); lookT = 0; showGuns(); /* always run in on a new board, and the last fight is left behind */ raise(id); cam.az = -turn; const w = wrap360(windFrom(v.x, v.y, v.day) - turn), kn = someWind(); aimKn = kn; weatherT = 90; wind.set = wind.from = Math.round(w) % 360; wind.strength = wind.now = kn; for (const [q, n] of [['wstr', kn], ['wdir', wind.set]]) { $(q).value = n; $(q).oninput({ target: $(q) }); }
  const b = deep ? { x: 0, z: 0 } : here.port.berth, P0 = placeOf(id), at0 = P0 && chartAt(P0.lat, P0.lon), from = at0 ? clamp(wrap180(toBear({ x: at0[0], y: at0[1] }, v) - turn - 90), -40, 40) : 0, out = !sail && seaward(b, from, far), spot = out || (meetingPlace({ ...ship, x: b.x, z: b.z }, shore, wind.from, sail ? (HALF - FLEE.room) / 0.9 : HALF - 200, env.rng, far)) || { x: b.x + 400, z: b.z }; Object.assign(ship, { x: spot.x, z: spot.z, speed: 4 }); const to = Math.atan2(b.x - ship.x, ship.z - b.z) / rad, off = wrap180(to - wind.from); ship.heading = wrap360(Math.abs(off) < 75 ? wind.from + (off < 0 ? -75 : 75) : to); setHelm(0); setSail(2); ship.set = 2;
  fleet.forEach((f, i) => { const q = ship.heading * rad, n = i + 1; Object.assign(f.s, { x: ship.x - Math.sin(q) * 60 * n, z: ship.z + Math.cos(q) * 60 * n, heading: ship.heading, speed: 4, ground: null, off: null }); f.wake.trail.length = 0; }); moveTo(here); nextEnemy(); setFollow(true); cam.x = ship.x; cam.z = ship.z; edged = false; view.focus?.();
  shelter(shore); if (sail) { const s = sail.ship ?? pirate(), q = meetingPlace(ship, shore, wind.from, HALF - FLEE.room / 2, env.rng, sail.gap ?? 430); if (q) Object.assign(s, { x: q.x, z: q.z, heading: wrap360(wind.from + 95), speed: 3 }); if (s.mind.trader) s.mind.from = Object.keys(harbours)[1] ?? (deep ? here.D.id : id); if (sail.hunter) s.chasing = true; if (sail.caught) s.caught = true; put(s); const t = traffic.find((q) => q.s === s); if (t) focus(t); affairs.company(sail); if (sail.caught) call('She has the legs of us, Captain. We cannot outrun her here: guns out, and fight!', 'bad', 6); else call(`${sail.more?.length ? 'There they are' : 'There she is'}, to the ${points(Math.atan2(s.x - ship.x, ship.z - s.z) / rad)}!`, 'good', 5); } else call(`${p.name}, Captain.`, 'good', 5);
  if (!sail) saveIn = 3;
}
/** Deep water off this harbour, as near as may be to the side she comes from (degrees from straight out), so that the port lies ahead where the chart has it. */
function seaward(b, from, far) { for (const d of [far, far * 0.8, far * 1.2, far * 0.6]) for (let k = 0; k < 13; k++) { const a = clamp(from + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 10, -60, 60) * rad, x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d; if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 250) continue; let ok = true; for (const [u, w] of [[0, 0], [70, 0], [-70, 0], [0, 70], [0, -70]]) if (shore(x + u, z + w) > -70) ok = false; if (ok) return { x, z }; } return null; }
/** Sailing off the edge of these waters brings out the chart. */
/** She has sailed out of these waters. */
function offBoard(s) { const v = traffic.find((q) => q.s === s); if (v) drop(v); if (s === hulk) { hulk = hulkState = nobody(); hulkShip.group.visible = false; nameHer(); } }
const flight = newFlight(); let leadT = 0, chased = null;
function getaway(dt) {
  const r = enemy === 'open' && !quiet && !asked ? stepFlight(flight, ship, others(), HALF, dt) : null, box = $('lead'); chased = r; if (!r || !r.show) box.hidden = true; else if ((leadT -= dt) < 0 || box.hidden) { leadT = 0.25; box.hidden = false; $('leadt').textContent = leadSays(r); $('leadw').style.width = `${Math.min(100, r.lead / leadNow() * 100)}%`; box.dataset.held = r.lead >= leadNow(); }
  if (!r?.end) return !!r; for (const s of r.by) { shakeOff(s); affairs.shaken(s); } Object.assign(flight, newFlight()); box.hidden = true; sound('bell'); saveIn = Math.min(saveIn, 4);
  if (r.end === 'lead') { call(r.by.length > 1 ? 'They have given up the chase, Captain. Well sailed!' : `${nameOf(r.by[0])} has given up the chase, Captain. Well sailed!`, 'good', 6); return true; }
  r.by.forEach(offBoard); edged = true; if (cantLeave()) call('We have reached the open sea, Captain, and she has given up the chase!', 'good', 6); else leaveAsk('You have reached the open sea ahead of her, and she has given up the chase. How will you go on?'); return true;
}
function edgeWatch(dt) { if (enemy === 'open' && !quiet && !asked) for (const s of others()) if (slips(s, ship, HALF)) { call(`${nameOf(s)} has reached the open sea and got away.`, 'warn', 5); affairs.escaped(s); offBoard(s); break; } if (getaway(dt)) return; const e = Math.max(Math.abs(ship.x), Math.abs(ship.z)); if (e < HALF - 200) edged = false; else if (e > HALF - 95 && !edged && enemy === 'open' && !quiet) { edged = true; if (!cantLeave()) leaveAsk(); } }
/** At the edge of these waters: sail the passage yourself, or leave it to the chart. */
function leaveAsk(words = 'You are leaving these waters. How will you go?') {
  const q = nextSquare(chart.v.x, chart.v.y, Math.atan2(ship.x, -ship.z) / rad + turn), p = q && landfallIn(q, chart.v.x, chart.v.y); ask('The open sea', words, [...(q ? [{ name: `Sail on to ${into(q)}`, words: `The crew take her into the next square of the chart${p ? `, to the waters off ${p.name}` : ', out in the open sea'}.`, act() { openChart(); if (chart.open && chart.toSquare(q, true)) $('chgo').click(); } }] : []), { name: 'Use the chart', words: 'Choose any port or square, and leave it to the crew.', act: openChart }, { name: 'Sail her yourself', words: 'You keep the wheel. It takes longer, and there is far more to be met with on the way.', act: () => startPass() }, { name: 'Turn back', words: 'Stay in these waters.', act() {} }]); }
// ---- a long passage, sailed from the deck. The ship stays at the middle of the board, and the sea, the coasts and other ships go by
const pass = { on: false, P: null, near: null, track: [], tick: 0, slow: 1 }; let coast = null;
const passDays = (days) => { hourClock += days * CYCLE; stepAlarm(alarm, days * TWEAKS.escape.talk); cargo.stepMarket(prices, days * 60, env.rng); tideClock += days * 900; affairs.days(days); for (const f of fleet) if (f.s.beach) { if (inTown() && !chart.open && !pass.on) atBeach(f, days * CYCLE); else offBeach(f); } if (on.careen) for (const s of [ship, ...fleet.map((f) => f.s)]) s.weed = Math.min(100, s.weed + days * 0.5 * (s.fit?.copper ? 0.3 : 1)); };
function startPass(plan = null) {
  const no = pass.on ? null : cantLeave(); if (no) return call(no, 'warn', 3); if (feet.on) return; const v = chart.v; v.plan = plan; if (pass.on) return view.focus?.(); if (!coast) { coast = makeCoast(); scene.add(coast.group); }
  fleet.forEach(offBeach); closeAsk(); closeGlass(); keys.clear(); clearSea(); shells = []; theirs = []; mateShells = []; hulk = hulkState = nobody(); hulkShip.group.visible = false; nameHer(); Object.assign(ship, { moored: null, off: null, ground: null, x: 0, z: 0 }); ship.guns.out = false; showGuns(); site = null; offered = null; tied = false; wake.trail.length = 0; for (const f of fleet) { Object.assign(f.s, { ground: null, off: null, moored: null }); f.wake.trail.length = 0; }
  Object.assign(pass, { on: true, P: newPassage(), near: null, track: [], tick: 0 }); setTurn(0); shelter(null); land.visible = false; document.body.classList.add('passage'); $('passc').hidden = false; const g = wayTo(v), w = windFrom(v.x, v.y, v.day); wind.set = wind.from = Math.round(w) % 360; weatherT = 60; if (g) { const o = wrap180(g.bear - w), lay = handling([ship.type]).beat; ship.heading = Math.abs(o) < lay ? wrap360(w + (o < 0 ? -lay : lay)) : g.bear; } setHelm(0); setSail(4); ship.set = Math.max(ship.set, 2); ship.speed = Math.max(ship.speed, 4);
  const T = [ship, ...fleet.filter((f) => !f.s.gone).map((f) => f.s)].map((s) => s.type ?? 'sloop'); pass.H = handling(T); pass.plot = 12; pass.slow = Math.min(1, handling(T).top / handling([T[0]]).top); coast.open(v); if (!cam.chase) setChase(true); passSay(); view.focus?.(); call(g ? `Away for ${v.plan.name ?? 'open water'}, Captain. The pale diamond on the compass is your course.` : 'Open sea ahead, Captain. Press M to set a course on the chart.', 'good', 7);
}
function endPass() { if (!pass.on) return; pass.on = false; coast.close(); land.visible = true; document.body.classList.remove('passage'); $('passc').hidden = true; $('course').setAttribute('visibility', 'hidden'); clearSea(); setChase(false); wake.trail.length = 0; ship.x = ship.z = 0; }
// ---- racing round the buoys: everything on the board is put by, and comes back afterwards just as it was
const plain = (s) => Object.keys(s).filter((k) => 'value' in Object.getOwnPropertyDescriptor(s, k)), held = { keys, morale: 60 }; let raceBoat = null;
const hideAll = (l) => l.map((v) => { const was = [v, v.look.group.visible, v.wake.mesh.visible]; v.look.group.visible = v.wake.mesh.visible = false; return was; }), showAll = (l) => l.map(([v, a, b]) => { v.look.group.visible = a; v.wake.mesh.visible = b; return v; });
const regatta = makeRegatta({ scene, heightAt, held, get half() { return HALF; }, wind, orders, env, purse, get ship() { return ship; }, get here() { return here; }, get cam3() { return camera; }, get saga() { return affairs.saga; }, get day() { return chart.v.day; }, bigPort: (id) => affairs.bigPort(id), line: () => line(), speak: (...a) => speak(...a), hush: () => hush(), call: (...a) => call(...a), sound, boom: (v) => boom(v), setHelm, setSail, stepSea, options: () => openOptions(true),
  pause(on) { paused = on; keys.clear(); if (on && document.pointerLockElement) document.exitPointerLock(); if (!on) view.focus?.(); }, stormy: () => weather.dark > 0.3, keyed: () => (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0), gripped: () => !!grip, gust: (x, z) => gustAt(x, z), calm(kn) { settleSea(kn); shelter(shore); },
  depth: (x, z) => (havens.some((h) => Math.hypot(h.port.berth.x - x, h.port.berth.z - z) < 110) ? 0 : -shore(x, z) * GROUND.slope + tideAt(tideClock)), look: () => (raceBoat ??= makeShip({ flag: 0xecdfbd })), newShip: (type) => Object.assign(newFoe(0, 0, 0), { type, mind: null, crew: 34, battery: 3, livery: folkOf(here.D.id), nation: nationOf({ livery: folkOf(here.D.id) }) }),
  put(s, paint) { put(s); const v = traffic.at(-1); v.look.repaint(paint); return v; }, float(s, dt) { env.slope = float(s, ride, dt); wake.step(s, dt); }, sway(v, dt) { v.env.slope = float(v.s, v.ride, dt); v.wake.step(v.s, dt); }, wakes() { wake.trail.length = 0; for (const v of traffic) v.wake.trail.length = 0; },
  camera(from) { setChase(false); setFollow(true); Object.assign(cam, { az: from, pitch: 0, goal: 330, dist: 330, x: ship.x, z: ship.z, lean: 0 }); },
  dress(s, o) { Object.assign(s, { type: o.type, fit: { ...o.fit }, sweet: o.sweet ?? 0, name: o.name ?? OURS, livery: o.livery ?? 'ours', trim: o.trim ?? 1, crew: o.crew, weed: 0, hull: 100, laden: 0, rig: newRig(), guns: { ...s.guns, out: false, run: 0, port: { ...s.guns.port }, stbd: { ...s.guns.stbd } }, ev: null, repair: null, plug: false, load: 0, moored: null, off: null, ground: null }); sloop.repaint(paintOf(s)); showGuns(); },
  away() { if (feet.on) goAshore(false); closeAsk(); closeGlass(); closeFlags(); held.morale = ship.morale; held.ship = Object.fromEntries(plain(ship).map((k) => [k, ship[k]])); held.fleet = hideAll(fleet.splice(0)); held.traffic = hideAll(traffic.splice(0)); held.foe = [hulk, hulkState]; hulk = hulkState = nobody(); nameHer(); held.wind = { ...wind }; held.cam = { ...cam }; shells = []; theirs = []; mateShells = []; },
  back(gone) { for (const v of gone) drop(v); for (const k of plain(ship)) if (!(k in held.ship)) delete ship[k]; Object.assign(ship, held.ship); fleet.push(...showAll(held.fleet)); traffic.push(...showAll(held.traffic)); [hulk, hulkState] = held.foe; nameHer(); Object.assign(wind, held.wind); setChase(false); Object.assign(cam, held.cam, { chase: false }); wake.trail.length = 0; settleSea(wind.now); shelter(shore); setHelm(0); setSail(0); sloop.repaint(paintOf(ship)); showGuns(); showDamage(); setFollow(true); },
  reward(p) { const R = TWEAKS.racing, rp = affairs.saga.repute, n = nationAt(p.port), top = p.place === 1 ? 1 : p.place === 2 && p.n > 3 ? 1 / 3 : 0; passDays(1); chart.v.day += 1; if (p.stake) { (affairs.saga.raced ??= {})[p.port] = chart.v.day; purse.silver += p.won - p.stake; if (p.won) sound('coin'); if (top) { rp.fame = clamp(rp.fame + R.fame[p.level] * top * (1 - rp.fame / 140), 0, 100); if (rp.name[n] !== undefined) rp.name[n] = clamp(rp.name[n] + R.liked[p.level] * top, 0, 100); } }
    if (p.code !== 'RET') { drill = Math.min(100, drill + R.drill * (100 - drill) / 60); ship.morale = Math.min(100, ship.morale + R.cheer * (p.place === 1 ? 1 : 0.25)); } showMine(); showDamage(); saveIn = Math.min(saveIn, 1); call(p.place === 1 && p.stake ? `${p.won} silver in the purse, and the whole port talking about it!` : 'Back at the jetty, Captain. That is a day gone.', 'good', 5); } });
function raceStep(dt) { regatta.step(dt); fx.step(dt, wind, target.height, extras()); shake = Math.max(0, shake - dt * 1.6); if (sayLeft > 0 && (sayLeft -= dt) <= 0) $('say').hidden = true; }
function raceKey(k, e) { keys.add(k); if (/^arrow/.test(k) || k === ' ') e.preventDefault(); if (e.repeat || regatta.key(k)) return; if (k === 'arrowup' || k === 'w') setSail(orders.sail + 1); else if (k === 'arrowdown' || k === 's') setSail(orders.sail - 1); else if (k === 'f') $('find').click(); else if (k === 'c') setChase(!cam.chase); else if (k === '+' || k === '=') nearer(1 / 1.6); else if (k === '-') nearer(1.6); else if (e.key === 'Escape') openMenu(true); }
/** Leaves the passage for one of the small maps: a harbour, or wherever another ship was met. */
function standIn(p, sail = null) { const v = chart.v; v.plan = null; endPass(); landfall(p, sail, v); }
// ---- day and night: the clock, the wind that goes with it, the light, and the lamps
function douse() { if (!nights() || night.dark < 0.15) return call('There is no need of lanterns by day, Captain.', 'warn', 2.5); night.lit = !night.lit; setNight(hourClock, true); call(night.lit ? 'Lanterns lit.' : 'Lanterns out. They will not see us until we are close. But no honest ship sails without a light.', night.lit ? 'good' : 'warn', night.lit ? 2.5 : 5); }
$('lampb').onclick = () => { douse(); view.focus?.(); };
function stepHours(dt) {
  if (!nights()) { if (night.phase !== 'day') { setNight(0, false); weatherT = 0; } phaseWas = null; return; } hourClock += dt; setNight(hourClock); if (night.phase === phaseWas) return; const first = phaseWas === null; phaseWas = night.phase; if (first && phaseWas === 'day') return; airT = 0;
  if (quiet || first || war || bout || ship.board || !$('say').hidden) return; if (phaseWas === 'dusk') call(!landNear() ? 'The sun is going down, Captain. The lanterns are lit.' : 'The sun is going down, Captain, and the wind will go with it. The lanterns are lit.', 'good', 5); else if (phaseWas === 'night' && landNear() && !ship.moored) call('There is a breeze coming off the land. It will hold until morning.', 'good', 4); else if (phaseWas === 'dawn') call('First light, Captain.', 'good', 3);
}
const landNear = () => !isDeep(seaId) && breezy(seaId); // big land: a small island sends out no breeze of its own
/** Off a big land the wind goes down with the sun, and comes off the shore until morning. On the open sea, and among small islands, it blows as it did. */
function nightWind(dt) {
  if (veer !== null) { const e = wrap180(veer - wind.set), k = Math.min(Math.abs(e), dt * 3); wind.set = wrap360(wind.set + Math.sign(e) * k); if (Math.abs(e) < 0.5) { wind.set = Math.round(veer) % 360; veer = null; } }
  if (!nights() || !landNear() || weather.stage !== 'fair') return; if (night.phase === 'day') { if (airs && airT !== null) { airT = null; weatherT = 0; } return; }
  weatherT = Math.max(weatherT, 1); if ((airT = (airT ?? 0) - dt) > 0) return; airT = night.phase === 'dusk' ? 1e9 : 45 + env.rng() * 30; const a = landAir(night.phase, 270, env.rng); airs = true; aimKn = a.kn; if (a.from !== null) veer = wrap360(a.from);
}
/** A man-of-war will not let a ship with no lights go by. A hail first; then she comes for you, if nobody else is after you. */
function darkWatch(gap) {
  const H = TWEAKS.hours.hail; if (darkBy && (darkBy.gone || darkBy.struck)) darkBy = null; if (night.lit || night.dark < 0.5) { if (darkBy && !darkBy.mind.calm && darkBy.mind.doubt) { darkBy.mind.doubt = false; shakeOff(darkBy); call('She has seen our lanterns, and knows us for a ship and not a ghost. She is hauling off.', 'good', 5); } darkBy = null; darkT = 0; return; }
  if (ship.moored || ship.board || asked || ship.gone || enemy !== 'open') return; const l = others().filter((s) => !s.gone && !s.nobody && !s.struck && !s.taken && s.mind); if (l.some((s) => !s.mind.calm && !(s.mind.trader && s.mind.plan === 'run'))) return;
  darkBy = l.find((s) => TRADES[s.kind]?.navy && s.mind.calm && !s.mind.freed && !s.anchored && !s.comrade && away(s) < H.ship) ?? null; if (!darkBy) { darkT = 0; return; } if (!darkT) call('A man-of-war is hailing us: what ship is that, with no lights? Light our lanterns (L), or she will come and see.', 'warn', 7);
  if ((darkT += gap) > H.wait) { darkT = 0; provoke(darkBy); darkBy.mind.doubt = true; call('She takes us for smugglers, and she is coming for us! Light the lanterns (L), or run!', 'bad', 6); sound('alarm'); }
}
const COLD = new THREE.Color(0xc6d8ff), NOON = new THREE.Color(0xfff0d2), LOW = new THREE.Color(0xff9c56), aim = new THREE.Vector3();
/** Where the light comes from now, and its colour. On a passage and in a race it is always day. */
function aimLight() {
  const by = nights() && !pass.on && !regatta.on; gloom.dark = by ? night.dark : 0; gloom.warm = by ? night.warm : 0; look.uniforms.uDark.value = gloom.dark; look.uniforms.uWarm.value = gloom.warm; const u = sky.material.uniforms; u.uDark.value = gloom.dark; u.uWarm.value = gloom.warm;
  if (!by) { beam = 1; sun.color.copy(NOON); return aimSun(SUN); } const L = lightAt(hourClock); beam = L.moon ? 0.75 * L.power : L.power; sun.color.copy(L.moon ? COLD : NOON); if (!L.moon) sun.color.lerp(LOW, clamp(1 - (L.at[1] - 0.14) * 2.2, 0, 0.8)); const at = aimSun(aim.set(...L.at).normalize()); if (L.moon) u.uMoon.value.copy(at); return at;
}
/** Pirates and the like carry no lights. */
function showsLight(s) { return s === ship || s.comrade || s.escort || fleet.some((f) => f.s === s) ? night.lit : !(TRADES[s.kind]?.bold && !TRADES[s.kind]?.navy) && !s.hunter; }
/** Too dark, and too far off, to make out her hull. */
const tooDark = (s) => gloom.dark > 0.5 && !s.board && away(s) > TWEAKS.hours.hull * (glass.on ? 2 : 1) / (0.35 + 0.65 * gloom.dark) && enemy === 'open';
/** How any ship on the board is drawn, traders and all. */
const shipLook = (s) => lookOf(s) ?? traffic.find((v) => v.s === s)?.look;
/** The lantern at a ship's stern: where it hangs. */
const lampAt = (s) => { const D = typeOf(s).deck, a = s.heading * rad, L = D * 0.47 * scale; return [s.x - Math.sin(a) * L, (2.2 + D * 0.16) * scale, s.z + Math.cos(a) * L, 1]; };
/** Tells the sea which lanterns to shine back: the nearest few. */
function shoneOn(l, on) { const U = richUniforms, to = (q) => Math.hypot(q[0] - cam.x, q[2] - cam.z); l.sort((a, b) => to(a) - to(b)).slice(0, U.uLamp.value.length).forEach((q, i) => U.uLamp.value[i].set(q[0], q[1], q[2], q[3] * on * TWEAKS.look.lampsOnSea)); U.uLamps.value = Math.min(l.length, U.uLamp.value.length); }
const pools = [], POOL_FAR = 48;
/** Where light falls in a town: one pool in the street before each house with lit windows, and one round each lamp on the jetty and at the tavern. */
function poolsOf(h) {
  const n = h.port.panes.length, l = []; for (const [x, y, z] of h.port.panes) { const c = l.find((c) => Math.abs(c.x / c.n - x) < 1.5 && Math.abs(c.z / c.n - z) < 4.5); if (c) { c.x += x; c.y += y; c.z += z; c.n++; } else l.push({ x, y, z, n: 1 }); }
  return [...l.map((c) => [c.x / c.n + 1.7, Math.min(c.y / c.n, 3), c.z / c.n, 0.30 + 0.09 * Math.min(c.n, 5)]), ...h.windows.slice(n).map((q) => [...q, 1])];
}
/** The lamps ashore nearest to you light what is round them. The furthest of them fade in and out as you walk, so none comes on with a jump. */
function poolsNear(h, on) {
  if (!feet.on || !extras() || TWEAKS.look.lampsAshore <= 0) return; h.pools ??= poolsOf(h); const l = h.pools.map((q) => [q, Math.hypot(q[0] - feet.x, q[2] - feet.z), q[3]]).filter((q) => q[1] < POOL_FAR).sort((a, b) => a[1] - b[1]), edge = Math.min(POOL_FAR, l[10]?.[1] ?? POOL_FAR);
  for (const [q, d, k] of l.slice(0, 10)) pools.push([q[0], q[1], q[2], k * 2.2 * on * TWEAKS.look.lampsAshore * clamp((edge - d) / 5, 0, 1)]);
}
function drawLamps() { pools.length = 0;
  const on = clamp(gloom.dark * 2.2 - 0.25, 0, 1); lamps.glow.intensity = 0; flame.color.setRGB(0.55 + 3.2 * on, 0.42 + 1.75 * on, 0.18 + 0.42 * on); for (const s of [ship, ...others(), ...fleet.map((f) => f.s)]) shipLook(s)?.model?.light(false, false); for (const h of havens) { h.bar.fill(gloom.dark > 0.4); h.port.lights.visible = gloom.dark > 0.4; } if (on <= 0) { richUniforms.uLamps.value = 0; return lamps.end(0, time, 1); } lamps.begin();
  const shine = [], lamp = (s, seed) => { const l = shipLook(s)?.model?.light(true, !!s.anchored || !!s.moored?.hook); if (l) { if (extras()) shine.push([l[0].x, l[0].y, l[0].z, 1]); return l.forEach((p, n) => lamps.add(p.x, p.y, p.z, (n ? 2.4 : 3) * scale, seed + n * 0.37, 1)); } const [x, y, z] = lampAt(s); if (extras()) shine.push([x, y, z, 1]); lamps.add(x, y, z, 3.4 * scale, seed); };
  if (!ship.gone && night.lit) lamp(ship, 0); let i = 1; for (const s of [...others(), ...fleet.map((f) => f.s)]) { i++; if (!s.nobody && !s.gone && !unseen(s) && showsLight(s)) lamp(s, i); } for (const b of boats.live) lamps.add(b.x, 1.7, b.z, 2, i++);
  if (extras()) { for (const b of boats.live) shine.push([b.x, 1.7, b.z, 0.5]); }
  for (const h of havens) { if (Math.hypot(h.port.x - ship.x, h.port.z - ship.z) > 2600) continue; h.windows ??= h.port.panes.concat([[h.port.berth.x - 6, 4.4, h.port.berth.z - 3], ...[[-3.7, 2], [3.6, 1.7], [6.6, 4.6], [0, -3]].map(([a, b]) => { h.bar.group.updateMatrixWorld(); return h.bar.group.localToWorld(probe.set(a, 1.75, b)).toArray(); })]); for (const [x, y, z] of h.windows) lamps.add(x, y, z, 2.2, i++); if (extras()) { h.onSea ??= h.windows.filter(([x, , z]) => shore(x, z) < 24); for (const [x, y, z] of h.onSea) shine.push([x, y, z, 0.8]); } }
  shoneOn(shine, on); if (here.windows) poolsNear(here, on);
  { const G = lamps.glow; if (feet.on) { G.position.set(feet.x, ashore.fig.group.position.y + 3.4, feet.z); G.intensity = 22 * on; G.distance = 20; } else if (night.lit && !ship.gone) { const a = ship.heading * rad, D = typeOf(ship).deck * 0.36; G.position.set(ship.x - Math.sin(a) * D * scale, (3.5 + D * 0.45) * scale, ship.z + Math.cos(a) * D * scale); G.intensity = 70 * on * scale; G.distance = 30 * scale; } }
  lamps.end(on, time, target.height);
}
const passGo = { rng: env.rng, sail: (rich) => { const s = strangeSail(rich); s.ship ??= pirate(); return s; }, great: () => affairs.great(chart.v), hunter: (days) => affairs.chaser(days, 1) };
function passStep(dt) {
  const { P } = pass, v = chart.v, k = ((keys.has('arrowright') && !glass.on) || keys.has('d') ? 1 : 0) - ((keys.has('arrowleft') && !glass.on) || keys.has('a') ? 1 : 0); if (k) setHelm(orders.helm + k * dt * 1.1 + (orders.helm === 0 ? k * 0.03 : 0));
  stepSea(dt); env.gust = gustAt(0, 0); env.swell = swell(); env.from = wind.from; env.limit = 1e6; const w = wind.now * (1 + 0.3 * env.gust); for (const e of stepRig(ship, orders, wind.from, w, dt, env)) happen(e); sail(ship, orders, wind.from, w, dt); for (const e of stepHull(ship, 1e9, env, dt)) happen(e);
  const days = dt / PASS.day * P.pace, F = RATE * P.pace * pass.slow / (0.5144 * TUNE.timeScale), x = v.x, y = v.y, said = make(P, v, ship, ship.x * F, ship.z * F, dt), ox = (v.x - x) * PASS.unit, oz = (v.y - y) * PASS.unit; ship.x = ship.z = 0; coast.off.x += ox; coast.off.z += oz; v.day += days; v.run += Math.hypot(ox, oz) / PASS.unit; passDays(days); chart.weather(days);
  if (said && (P.warned -= dt) < 0) { P.warned = 9; call(said === 'turned' ? 'Land close ahead! The crew are putting the helm over.' : 'Land ahead, Captain!', 'warn', 3.5); } else if (!said) P.warned = Math.min(P.warned, 1);
  for (const q of [wake, ...fleet.map((f) => f.wake)]) for (const t of q.trail) { t.x -= ox; t.z -= oz; } for (const t of pass.track) { t.x -= ox; t.z -= oz; } pass.track.unshift({ x: 0, z: 0, h: ship.heading }); if (pass.track.length > 420) pass.track.pop();
  let n = 0, at = 0, far = 0; for (const f of fleet) { const { s } = f; if (s.gone) continue; n++; while (at < pass.track.length - 1 && far < 62 * n) { far += Math.hypot(pass.track[at + 1].x - pass.track[at].x, pass.track[at + 1].z - pass.track[at].z); at++; } const t = pass.track[at], q = ship.heading * rad, a = far >= 62 * n ? t : { x: -Math.sin(q) * 62 * n, z: Math.cos(q) * 62 * n, h: ship.heading }; Object.assign(s, { x: a.x + Math.cos(q) * (n % 2 ? 26 : -26), z: a.z + Math.sin(q) * (n % 2 ? 26 : -26), heading: a.h, speed: ship.speed, set: ship.set, heel: ship.heel * 0.9, angle: ship.angle }); float(s, f.ride, dt); f.wake.step(s, dt); }
  const u = PASS.unit; for (const e of watchSea(P, v, days, dt, passGo)) if (passEvent(e)) return; for (const s of P.seen) if (s.kind !== 'find') { const q = s.who.ship; Object.assign(q, { x: (s.x - v.x) * u, z: (s.y - v.y) * u, heading: s.head, speed: 5, set: 3, heel: 5 }); const t = traffic.find((o) => o.s === q); if (t) { for (const m of t.wake.trail) { m.x -= ox; m.z -= oz; } float(q, t.ride, dt); } }
  if ((P.stuck = (P.stuck ?? 0) + dt) > 75) { const m = P.mark ?? { x: v.x - 99, y: v.y }; if (Math.hypot(v.x - m.x, v.y - m.y) < 9 && orders.sail > 1) call('There is little room to work her here, Captain. Press M and leave it to the crew, and they will take her through.', 'warn', 8); P.stuck = 0; P.mark = { x: v.x, y: v.y }; }
  autosave(dt); mateSpeaks(dt); living(dt); fx.step(dt, wind, target.height, extras()); shake = Math.max(0, shake - dt * 1.6); if (sayLeft > 0 && (sayLeft -= dt) <= 0) $('say').hidden = true; env.slope = float(ship, ride, dt); wake.step(ship, dt);
  const g = wayTo(v); if (g && g.miles < 4) { const p = v.plan.goal; if (p) return standIn(p); v.plan = null; call('That is the place you marked, Captain. Press M for a new course.', 'good', 5); } if ((pass.tick -= dt) < 0) { pass.tick = 0.3; if ((pass.plot = (pass.plot ?? 0) - 0.3) < 0) { pass.plot = 12; if (replot(v, pass.H)) call('The helmsman has worked out the course afresh for this wind.', 'good', 4); } passSay(); }
}
/** Something on the passage. True if it has taken her off the passage altogether. */
function passEvent({ type, s }) {
  const v = chart.v, to = wordOf(toBear(v, s)), t = s.who && traffic.find((q) => q.s === s.who.ship);
  if (type === 'sail' || type === 'hunter') { const q = s.who.ship; q.mind.calm = true; q.known = 0; put(q); call(type === 'hunter' ? `A sail to the ${to}! ${s.who.words} Find your best point of sailing and run, or turn and fight!` : `A sail to the ${to}! ${s.who.words} Steer for her to close, or hold your course.`, type === 'hunter' ? 'bad' : 'good', 9); sound('bell'); }
  else if (type === 'find') call(`${findOf(s.what).words} To the ${to}.`, 'good', 7); else if (type === 'meet' || type === 'caught') { standIn(null, s.who); if (type === 'caught') call(`She is up with us, Captain! Fight her, or run: ${FLEE.lead / FLEE.length} boat lengths of lead will lose her, and so will the open sea past the edge of these waters.`, 'bad', 9); return true; }
  else if (type === 'found') found(s.what); else if (t) { drop(t); if (type === 'lost') call('We have lost her, Captain. Well sailed!', 'good', 5); } return false;
}
function found(what) {
  const r = salvage(what, Math.floor(cargo.spare(ship)), room(ship), Object.keys(cargo.GOODS), env.rng); if (r.hands) { ship.crew += r.hands; ship.morale = Math.min(100, ship.morale + 3); } if (r.morale) ship.morale = Math.min(100, ship.morale + r.morale); if (r.tons) { ship.cargo ??= {}; ship.cargo[r.good] = (ship.cargo[r.good] ?? 0) + r.tons; cargo.trim(ship); } if (r.silver) { purse.plunder += r.silver; sound('coin'); }
  call(r.hands ? `${sailors(r.hands)} off the raft, and glad to sign with you.` : r.thanks ? 'You have no room for more hands, so you leave them water, bread and a chart. The crew think the better of you.' : r.tons ? `${r.tons} ${r.tons === 1 ? 'ton' : 'tons'} of ${cargo.GOODS[r.good].name} hoisted aboard, hardly wet.` : `${what === 'boat' ? 'Under a thwart there is a purse' : 'A sea chest'} with ${r.silver} silver in it.`, 'good', 6); saveIn = Math.min(saveIn, 3);
}
const miles = (n) => { n = Math.max(1, Math.round(n)); return `${n} ${n === 1 ? 'mile' : 'miles'}`; };
function passSay() {
  const v = chart.v, g = wayTo(v), p = placeOf(nearest(v.x, v.y).id), [x, y] = offing(...chartAt(p.lat, p.lon)), close = Math.hypot(x - v.x, y - v.y) < PASS.port; pass.near = close ? p : null; $('passin').hidden = !close; $('passin').textContent = `Stand in to ${p.name} (E)`;
  $('passt').textContent = g ? `${g.name ? `For ${g.name}` : 'For open water'}: ${miles(g.miles)}, steer ${wordOf(g.bear)}` : `Open sea, heading ${wordOf(ship.heading)}`; $('passd').textContent = `${dated(v.day)}. Wind from the ${wordOf(wind.from)}.${!g && p ? ` Nearest harbour: ${p.name}, ${miles(Math.hypot(x - v.x, y - v.y))} ${wordOf(toBear(v, { x, y }))}.` : ''}`;
  { const r = rumLeft(); $('passrum').hidden = !r.n; $('passrum').disabled = !!r.no; $('passrum').textContent = r.no ? `Rum: ${r.words}` : `Serve out rum: ${r.words}`; }
  $('course').setAttribute('visibility', g ? 'visible' : 'hidden'); if (g) $('course').setAttribute('transform', `rotate(${g.bear})`);
}
$('passin').onclick = () => { if (pass.on && pass.near) standIn(pass.near); };
function passKey(k, e) { keys.add(k); if (/^arrow/.test(k) || k === ' ') e.preventDefault(); if (e.repeat) return; if (k === 'arrowup' || k === 'w') setSail(orders.sail + 1); else if (k === 'arrowdown' || k === 's') setSail(orders.sail - 1); else if (k === 'x') setHelm(0); else if (k === 'e') $('passin').click(); else if (k === 'r') { rumKey(); passSay(); } else if (k === 'n') travel(); else if (k === '+' || k === '=') nearer(1 / 1.6); else if (k === '-') nearer(1.6); }
// ---- captains: the game saves itself while all is quiet, and brings the last captain back
const aName = () => ['Carrick', 'Penrose', 'Marlow', 'Hawker', 'Quill', 'Rook', 'Tregenza', 'Fairweather'][Math.floor(Math.random() * 8)]; let me = null, paused = false, saveIn = 20, lastSave = 0, waiting = null; const captains = store.shelf({ getItem: (k) => window.localStorage.getItem(k), setItem: (k, v) => window.localStorage.setItem(k, v) }), portNow = () => (ship.moored?.fast ? here.D.id : null);
/** After you are taken: the ship as the crew got her away, lying off the port where they hold you. */
function afterCapture(p, sunk) {
  closeAsk(); $('over').hidden = true; ship.board = null; showBoard(); if (sunk) { Object.assign(ship, newShip(0, 120, 90), fresh0(), { name: 'Old Bess', nation: undefined, won: null, crew: 36, morale: 45 }); } else Object.assign(ship, { hull: Math.max(ship.hull, 58), rig: newRig(), rigging: 100, strain: 0, crew: clamp(ship.crew + 14, 28, Math.min(70, roomFor(ship))), morale: 45, cargo: {}, laden: 0 });
  Object.assign(ship, { struck: false, gone: 0, last: null, speed: 0, ground: null, off: null, moored: null, repair: null, plug: false }); ship.guns.out = false; purse.plunder = 0; bare = 0; sloop.mend(); sloop.group.visible = true; wake.trail.length = 0; load(); showGuns(); hadCrew = ship.crew;
  const [x, y] = offing(...chartAt(p.lat, p.lon)); Object.assign(chart.v, { x, y, plan: null }); landfall(p, null, chart.v, 900); setSail(0); ship.set = 0; ship.speed = 0;
}
const canSave = () => !regatta.on && !war && !affairs.jailed && enemy === 'open' && !ship.board && !ship.gone && !ship.struck && !ship.last && (!asked || $('ptitle').textContent === 'The open sea') && ship.hull > 0 && foeAway() > 500;
const portrait = () => ({ game: store.SAVE.game, version: store.SAVE.version, id: me.id, name: me.name, at: Date.now(), port: portNow(), prizes, chores: packChores(), ship: store.packShip(ship), fleet: mine().filter((f) => !f.s.gone).map((f) => store.packShip(f.s)), purse: { ...purse, stake: structuredClone(purse.stake ?? {}) }, world: { alarm: alarm.level, tide: tideClock, hour: ((hourClock % CYCLE) + CYCLE) % CYCLE, wind: wind.strength, from: wind.set, crew: env.crew, drill, skill: $('skill').value, flag: colours, glass: glassGrade, wars: [...wars], saga: affairs.pack(), sea: seaId, road: !!ship.moored?.road, chart: { x: chart.v.x, y: chart.v.y, day: chart.v.day, out: (chart.open && chart.moved > 1) || pass.on }, prices: store.packPrices(prices), pressed: T.pressed } });
/** Returns null when it is done, or why not. */
function keepMe() { if (!canSave()) return 'Not in the middle of a fight, Captain.'; me ??= { id: store.newId(), name: aName() }; const no = captains.keep(portrait()); if (!no) lastSave = Date.now(); saveIn = 60; return no; }
function autosave(dt) { if (quiet || location.hash === '#duel' || (saveIn -= dt) > 0) return; saveIn = canSave() ? 60 : 5; if (canSave()) keepMe(); tidy.sweep(); }
function clearDecks() { // everything that belongs to one captain goes
  if (regatta.on) return;
  Object.assign(weather, newWeather(env.rng)); ridge(null);  endPass();  if (war) { war.then = () => {}; endWar(false); } if (feet.on) goAshore(false); hush(); closeAsk(); setGuide(false); setChase(false); $('over').hidden = true; overLeft = 1e9; fleet.splice(0).forEach(leave); clearSea(); shells = []; theirs = []; wake.trail.length = 0; fastTide = false; offered = null; site = null; ship.moored = null;
  closeGlass(); for (const k of ['name', 'won', 'base', 'chest', 'nation']) delete ship[k]; for (const h of havens) Object.assign(h.T, newTavern(env.rng)); sloop.mend(); sloop.group.visible = true; setHelm(0);
}
/** flag, town: what was chosen before the game began. */
const START = 200; /* silver: enough for a first small cargo */
function newCaptain(name = aName(), { flag = 'britain', town = 'nassau' } = {}) {
  clearDecks(); chart.v.day = 60; drill = 40; hourClock = TWEAKS.hours.start; phaseWas = null; hadCrew = 80; if (ATHOME) { raise('parrot'); homeward(); shelter(shore); } Object.assign(ship, newShip(0, 120, wrap360(wind.from + 90)), fresh0(), { speed: 5 }); ship.crew = hadCrew = roomFor(ship); colours = flag; bare = 0; glassGrade = 0; wars = []; affairs.reset(); sloop.repaint(LOOKS.ours[0]); Object.assign(purse, newPurse(), { silver: START }); prizes = 0; sneaks.id = ''; alarm.level = 0; Object.assign(prices, cargo.newMarket(env.rng)); affairs.saga.first = newFirst(); me = { id: store.newId(), name }; useChores(); showGuns(); load(); setSail(4); tied = false; if (!ATHOME) atNassau(town); hoist(); nextEnemy(); setFollow(true); cam.x = ship.x; cam.z = ship.z; saveIn = 5;
}
function resume(c) { // a saved captain takes the deck
  clearDecks(); affairs.load(c.world.saga); me = { id: c.id, name: c.name }; useChores(c.chores); const W = c.world; raise(W.sea ?? 'parrot'); cam.az = -turn; chart.close(); if (W.chart?.x > 0) { Object.assign(chart.v, { x: W.chart.x, y: W.chart.y, day: W.chart.day, plan: null }); } else homeward(); const h = havens.find((q) => q.D.id === c.port);
  wind.strength = W.wind; wind.set = W.from; $('wstr').value = W.wind; $('wdir').value = W.from; $('wstr').oninput({ target: $('wstr') }); $('wdir').oninput({ target: $('wdir') }); wind.from = wind.set; shelter(shore); env.crew = W.crew; $('crew').value = W.crew; drill = W.drill ?? 40; hadCrew = 80; aimKn = W.wind; weatherT = 60; $('skill').value = W.skill; colours = W.flag ?? 'britain'; bare = 0; glassGrade = W.glass ?? 0; wars = [...(W.wars ?? [])]; tideClock = W.tide; hourClock = W.hour; phaseWas = null; setNight(hourClock, nights()); alarm.level = W.alarm; store.readPrices(W.prices, prices); Object.assign(purse, c.purse, { stake: structuredClone(c.purse.stake ?? {}) }); prizes = c.prizes;
  Object.assign(ship, newShip(0, 120, 330)); store.unpackShip(c.ship, ship); hadCrew = ship.crew; sloop.repaint(LOOKS[ship.livery][0]);
  const road = !!h && W.road === true && swings(ship, ship.x, ship.z, shore) && Math.hypot(ship.x - h.port.berth.x, ship.z - h.port.berth.z) < TWEAKS.harbour.row.far + 100; /* saved ashore, with the ship at anchor off the town */
  if (road) { moveTo(h); ship.moored = { fast: true, t: 9, fastAt: 1, heading: ship.heading, way: [], road: true }; } else if (h) { const b = lieAt(ship, h.port); Object.assign(ship, { x: b.x, z: b.z, heading: Math.abs(wrap180(ship.heading)) <= 90 ? 0 : 180 }); moveTo(h); ship.moored = { fast: true, t: 9, fastAt: 1, heading: ship.heading, way: [] }; }
  else { if ([0, 1, 2, 3, 4, 5, 6, 7].some((k) => -shore(ship.x + Math.sin(k * 0.785) * 45, ship.z + Math.cos(k * 0.785) * 45) * GROUND.slope < draughtOf(ship) + 1)) Object.assign(ship, meetingPlace(ship, shore, wind.from, env.limit, env.rng, 60)); moveTo(closest(ship)); if (Math.abs(wrap180(wind.from - ship.heading)) < 60) ship.heading = wrap360(wind.from + 90); }
  T.pressed = W.pressed; tied = !!h; c.fleet.forEach((d, i) => { const s = man({ crew: 100, morale: 60 }, store.freshPrize()); store.unpackShip(d, s); s.mind.mate = store.mateOf(d); const p = road ? anchorage(s, ship, 90, shore, [ship, ...fleet.map((f) => f.s)]) ?? { x: ship.x, z: ship.z } : h ? { x: h.port.berth.x + 105, z: h.port.berth.z + (i % 2 ? 45 : -45) * (1 + Math.floor(i / 2)) } : { x: ship.x - Math.sin(ship.heading * rad) * 48 * (i + 1), z: ship.z + Math.cos(ship.heading * rad) * 48 * (i + 1) }; Object.assign(s, p, { heading: ship.heading, set: 0 }); const v = berthFor(s); v.look.repaint(LOOKS[s.livery][0]); fleet.push(v); });
  enemy = 'open'; $('enemy').value = enemy; showGuns(); load(); setSail(h ? 0 : 2); ship.set = h ? 0 : 2; help = false; showHelp(); nextEnemy(); setFollow(true); cam.x = ship.x; cam.z = ship.z; affairs.resumed(); saveIn = 60; lastSave = c.at; call(`Welcome back, Captain ${c.name}.`, 'good', 5); if (W.chart?.out) chart.show();
}
const when = (t) => { const m = Math.round((Date.now() - t) / 60000); return !t ? 'never' : m < 1 ? 'just now' : m < 60 ? `${m} ${m === 1 ? 'minute' : 'minutes'} ago` : new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); };
const about = (c) => `${c.ship.name ?? OURS}, ${c.fleet.length ? `${c.fleet.length + 1} ships, ` : ''}${c.purse.silver} silver, ${c.prizes} ${c.prizes === 1 ? 'prize' : 'prizes'}. ${c.port ? `In harbour at ${portName(c.port)}` : 'At sea'}. Saved ${when(c.at)}.`;
function toFile(c) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(c, null, 1)], { type: 'application/json' })); a.href = u; a.download = store.fileName(c); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
function showCaptains(note) {
  $('ctrouble').hidden = !captains.trouble; $('ctrouble').textContent = captains.trouble ?? ''; $('cname').value = me?.name ?? ''; $('cstate').textContent = note ?? (lastSave ? `Last saved ${when(lastSave)}.` : 'Not saved yet.');
  const mk = (t, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => act(b); return b; };
  $('clist').replaceChildren(...captains.list.map((c) => { const d = document.createElement('div'), p = document.createElement('p'), b = document.createElement('b'), s = document.createElement('span'), mine = c.id === me?.id; b.textContent = `Captain ${c.name}${mine ? ' (you)' : ''}`; s.className = 'fine'; s.textContent = about(c); p.append(b, document.createElement('br'), s);
    d.append(p, mk(mine ? 'Go back to this' : 'Play', () => { if (!mine && canSave()) keepMe(); resume(c); openCaptains(false); }), mk('Save to a file', () => toFile(captains.get(c.id)))); if (!mine) d.append(mk('Delete', (e) => { if (e.dataset.sure) { captains.drop(c.id); showCaptains(`Captain ${c.name} is deleted.`); } else { e.dataset.sure = 1; e.textContent = 'Really delete?'; } })); return d; }));
}
function openCaptains(on) { if (on && (ship.board || bout || cards.C.open)) return call('Not in the middle of a fight, Captain.', 'warn', 2.5); closeGlass(); $('options').hidden = $('menu').hidden = $('guide').hidden = $('ledger').hidden = true; paused = on; $('captains').hidden = !on; waiting = null; $('cask').hidden = true; keys.clear(); if (on) { if (document.pointerLockElement) document.exitPointerLock(); showCaptains(); $('cclose').focus(); } else view.focus?.(); }
/** Puts the switches where they are wanted, and tidies away whatever a chore had left half done. */
function useChores(o) {
  setChores(o); if (!on.careen) { setGuide(false); fleet.forEach(offBeach); for (const s of [ship, ...others(), ...fleet.map((f) => f.s)]) s.weed = 0; } if (!on.tides && ship.ground) { ship.ground = null; haulOff(ship, shore, env); } if (!on.tides) for (const s of [hulk, ...others()]) if (s.ground) { s.ground = null; haulOff(s, shore, env); } if (!on.storm) ship.ev = null; beachCard();
}
for (const [k, c] of Object.entries(CHORES)) { const l = document.createElement('label'), i = document.createElement('input'), t = document.createElement('span'), b = document.createElement('b'), s = document.createElement('span'); i.type = 'checkbox'; i.id = `chore-${k}`; b.textContent = c.name; s.className = 'fine'; s.textContent = c.on ? `On: ${c.on}` : `Off: ${c.off}`; t.append(b, s); l.append(i, t); i.onchange = () => { useChores({ ...on, [k]: i.checked }); saveIn = Math.min(saveIn, 2); }; $('chores').append(l); }
function openOptions(open) { if (open && (ship.board || bout || cards.C.open)) return call('Not in the middle of a fight, Captain.', 'warn', 2.5); closeGlass(); $('captains').hidden = $('menu').hidden = $('guide').hidden = $('ledger').hidden = true; paused = open; $('options').hidden = !open; keys.clear(); if (open) { if (document.pointerLockElement) document.exitPointerLock(); for (const k of Object.keys(CHORES)) $(`chore-${k}`).checked = on[k]; $('oclose').focus(); } else view.focus?.(); }
const keyPage = makeKeys($('keysc'), () => { $('keysc').hidden = true; openMenu(true); }); $('keysb').onclick = () => { $('menu').hidden = true; $('keysc').hidden = false; keyPage.open(); }; hints();
$('optsb').onclick = () => openOptions($('options').hidden); $('oclose').onclick = () => openOptions(false);
$('capsb').onclick = () => openCaptains($('captains').hidden); $('cclose').onclick = () => openCaptains(false);
$('csave').onclick = () => { const no = keepMe(); showCaptains(no ?? 'Saved.'); };
$('cname').onchange = (e) => { const n = e.target.value.replace(/[<>]/g, '').trim().slice(0, 24); me ??= { id: store.newId(), name: aName() }; me.name = n || aName(); const no = keepMe(); showCaptains(no ? 'Your new name will be saved with the next save.' : 'Saved.'); };
$('cnew').onclick = () => { openCaptains(false); openStart(true, true); };
// ---- before the game starts: who you are, the flag you fly, and where you begin
const TOWNS = ['nassau', 'charlestown', 'havana', 'portroyal', 'tortuga', 'martinique', 'bridgetown', 'cartagena', 'willemstad'], pick = { flag: 'britain', town: 'nassau', name: '' }; let starting = false;
const FLAGWORD = { britain: 'British traders will let you come closer.', spain: 'Spanish traders will let you come closer.', france: 'French traders will let you come closer.', dutch: 'Dutch traders will let you come closer.', black: 'Every trader will run at the sight of you, but strike sooner.' };
for (const k of CHOICES) { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.append(cloth(k, 168, 106), FLAGS[k].name); b.onclick = () => { pick.flag = k; showStart(); }; $('sflags').append(b); }
for (const id of TOWNS) { const P = placeOf(id), b = document.createElement('button'), t = document.createElement('b'), w = document.createElement('span'); b.type = 'button'; b.dataset.k = id; t.append(P.name, cloth(P.flag === 'pirates' ? 'black' : P.flag, 52, 32)); w.className = 'fine'; w.textContent = P.words; b.append(t, w); b.onclick = () => { pick.town = id; showStart(); }; $('stowns').append(b); }
function showStart() { for (const [box, v] of [['sflags', pick.flag], ['stowns', pick.town]]) for (const b of $(box).children) b.setAttribute('aria-pressed', b.dataset.k === v); $('sflagt').textContent = `${FLAGWORD[pick.flag]} You can change it later: click the flag at your masthead.`; $('sgo').textContent = `Begin at ${placeOf(pick.town).name}`; }
/** back: opened from inside the game, so there is something to go back to. */
function openStart(open, back = false) {
  if (!open) { starting = false; paused = false; $('start').hidden = true; view.focus?.(); return; } closeGlass(); closeFlags(); keys.clear(); if (document.pointerLockElement) document.exitPointerLock(); starting = true; paused = true; const c = !back && last0; $('sgoon').hidden = !c; if (c) { $('sgoonn').textContent = `Captain ${c.name}`; $('sgoont').textContent = about(c); } $('sback').hidden = !back; $('startp').hidden = false; $('loadp').hidden = true; Object.assign(pick, { flag: 'britain', town: 'nassau' }); $('sname').value = aName(); showStart(); $('start').hidden = false; $('start').scrollTop = 0; (c ? $('scarry') : $('sgo')).focus();
}
$('scarry').onclick = $('sback').onclick = () => openStart(false); $('sname').onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') $('sgo').click(); };
$('sgo').onclick = () => { if (lastSave && canSave()) keepMe(); const n = $('sname').value.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 24) || aName(); openStart(false); newCaptain(n, pick); call(`${here.D.name}, Captain. She is old and slow, but she is yours. Go ashore, or cast off.`, 'good', 8); };
// Load game, on the opening page: the captains in this browser, or one brought from another in a file. Either way straight into the game. brought: the one in the file, while you decide about the one already here
let brought = null;
function showLoad(open) {
  $('startp').hidden = open; $('loadp').hidden = !open; $('start').scrollTop = 0; if (!open) return $('sloadg').focus(); askFile();
  $('llist').replaceChildren(...captains.list.map((c) => { const d = document.createElement('div'), p = document.createElement('p'), b = document.createElement('b'), s = document.createElement('span'), go = document.createElement('button'); d.className = 'lrow'; b.textContent = `Captain ${c.name}`; s.className = 'fine'; s.textContent = about(c); p.append(b, document.createElement('br'), s); go.type = 'button'; go.textContent = 'Play'; go.onclick = () => { if (c.id !== me?.id && lastSave && canSave()) keepMe(); openStart(false); if (c.id !== me?.id) resume(c); }; d.append(p, go); return d; })); ($('llist').querySelector('button') ?? $('sload')).focus();
}
$('sloadg').onclick = () => showLoad(true); $('lback').onclick = () => showLoad(false);
function askFile(words, c = null) { brought = c; $('sfilet').textContent = words ?? (captains.list.length ? 'A captain from another browser, saved to a file.' : 'No captain is saved in this browser yet. If you have one in another browser, save them to a file there (Menu, then Captains) and load it here.'); $('sload').hidden = !!c; for (const k of ['sover', 'sboth', 'snone']) $(k).hidden = !c; }
function sailWith(c) { if (lastSave && canSave() && c.id !== me?.id) keepMe(); if (!captains.get(c.id) && captains.list.length >= store.SAVE.most) return askFile('There is no room for another captain in this browser. Delete one first: Menu, then Captains.'); const no = captains.keep(c); openStart(false); resume(c); if (no) call(no, 'warn', 8); }
$('sload').onclick = () => $('sfile').click(); $('sover').onclick = () => sailWith(brought); $('sboth').onclick = () => sailWith({ ...brought, id: store.newId() }); $('snone').onclick = () => { askFile(); $('sload').focus(); };
$('sfile').onchange = (e) => readIn(e, (raw) => { const r = store.fromFile(raw); if (!r.ok) return askFile(r.why); const old = captains.get(r.captain.id); if (!old) return sailWith(r.captain); askFile(twice(old, r.captain), r.captain); $('sboth').focus(); });
const twice = (old, c) => `Captain ${old.name} is already on this device, saved ${when(old.at)}. The one in the file was saved ${when(c.at)}.`;
async function readIn(e, then) { const f = e.target.files[0]; e.target.value = ''; if (f) then(f.size > store.SAVE.size ? 'x'.repeat(store.SAVE.size + 1) : await f.text()); }
$('cload').onclick = () => $('cfile').click();
function bringIn(raw) { const r = store.fromFile(raw); if (!r.ok) return showCaptains(r.why); const old = captains.get(r.captain.id); if (!old) { const no = captains.keep(r.captain); return showCaptains(no ?? `Captain ${r.captain.name} is here. Press Play to sail.`); } waiting = r.captain; $('casktext').textContent = twice(old, waiting); $('cask').hidden = false; }
$('cfile').onchange = (e) => readIn(e, bringIn);
$('creplace').onclick = () => { const c = waiting; openCaptains(true); const no = captains.keep(c); if (!no && c.id === me?.id) resume(c); showCaptains(no ?? 'Replaced.'); };
$('cboth').onclick = () => { const c = { ...waiting, id: store.newId() }; openCaptains(true); showCaptains(captains.keep(c) ?? 'Both are here.'); }; $('cnone').onclick = () => openCaptains(true);
const finishing = makeFinish(), { target, look, screen, flatCam, smooth } = finishing;
// ---- how hard the computer works. fps: [when it is lively, when it is quiet]; sharp: dots drawn for each point on the screen, at most
const PICTURE = { cool: { fps: [30, 24], sharp: 1.25, smooth: 2, rich: false }, even: { fps: [60, 30], sharp: 1.5, smooth: 4 }, fine: { fps: [60, 60], sharp: 2, smooth: 4 } }, PLAIN = { shade: true, foam: true, far: 2600 };
for (const p of Object.values(PICTURE)) Object.assign(p, PLAIN, { rich: p.rich ?? true }); PICTURE.cool.far = 1800;
const own = { sharp: 1.25, frames: 30, shade: true, foam: true, far: 1800 }; try { const o = JSON.parse(localStorage.getItem('weather-gage.custom') ?? '{}'); for (const [k, l] of [['sharp', [1, 1.25, 1.5, 2]], ['frames', [24, 30, 45, 60]], ['far', [1000, 1800, 2600]], ['shade', [true, false]], ['foam', [true, false]]]) if (l.includes(o[k])) own[k] = o[k]; } catch { /* the usual ones */ }
PICTURE.custom = {}; const tailor = () => Object.assign(PICTURE.custom, { fps: [own.frames, Math.min(own.frames, 30)], sharp: own.sharp, smooth: own.sharp < 1.5 ? 2 : 4, rich: own.sharp >= 1.5, shade: own.shade, foam: own.foam, far: own.far }); tailor();
let picture = 'even', touched = 0, drawnAt = 0; try { const v = localStorage.getItem('weather-gage.picture'); if (PICTURE[v]) picture = v; } catch { /* the usual one */ }
for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown']) addEventListener(e, (v) => { if (e !== 'pointermove' || v.buttons || document.pointerLockElement) touched = performance.now(); }, { passive: true });
/** Frames a second worth drawing just now. */
function pace(now) {
  const [quick, slow] = PICTURE[picture].fps; if (raid?.on) return quick; if (paused) return 1; if (regatta.on && document.hasFocus()) return quick; if (pass.on && !chart.open && document.hasFocus()) return quick; if (!document.hasFocus()) return Math.min(slow, 24);
  if (now - touched < 1200 || glass.on) return quick; if (chart.open) return chart.run || chart.sail ? slow : Math.min(slow, 20);
  return ship.board || bout || feet.on || shells.length || theirs.length || ship.gone || ship.ev || Math.abs(cam.goal - cam.dist) > 2 || (ship.guns.out && !hulk.gone && foeAway() < 500) ? quick : slow;
}
const fancy = () => { const P = PICTURE[picture]; sun.castShadow = P.shade; seaUniforms.uFoam.value = P.foam ? 1 : 0; farOff = P.far; if (sky.visible) scenery(true); $('customl').hidden = picture !== 'custom'; }; fancy();
for (const [id, k] of [['psharp', 'sharp'], ['pframes', 'frames'], ['pfar', 'far']]) { $(id).value = own[k]; $(id).onchange = (e) => { own[k] = +e.target.value; recut(); }; } for (const [id, k] of [['pshade', 'shade'], ['pfoam', 'foam']]) { $(id).checked = own[k]; $(id).onchange = (e) => { own[k] = e.target.checked; recut(); }; }
function recut() { tailor(); size(); fancy(); try { localStorage.setItem('weather-gage.custom', JSON.stringify(own)); } catch { /* until the page closes */ } }
$('swordl').value = swordLevel.now; $('swordl').onchange = (e) => swordLevel.set(e.target.value);
$('picture').value = picture; $('picture').onchange = (e) => { picture = e.target.value; strained = false; size(); fancy(); try { localStorage.setItem('weather-gage.picture', picture); } catch { /* it will not be remembered */ } };
function size() { const pr = Math.min(devicePixelRatio, PICTURE[picture].sharp); smooth(PICTURE[picture].smooth); drawnAt = 0; renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); target.setSize(Math.round(innerWidth * pr), Math.round(innerHeight * pr)); look.uniforms.uPx.value.set(Math.max(1, pr * 0.8) / target.width, Math.max(1, pr * 0.8) / target.height); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
/** The new look, or the one before it. */
function wear(fresh) { setLook(fresh); const G = land.userData.ground; if (G) G[0].geometry = fresh ? G[2] : G[1]; document.body.classList.toggle('drawn', !fresh); }
let painted0 = true; try { painted0 = localStorage.getItem('weather-gage.look') !== 'drawn'; } catch { /* the new one */ } wear(painted0); $('style').value = painted0 ? 'painted' : 'drawn';
$('style').onchange = (e) => { wear(e.target.value === 'painted'); drawnAt = 0; try { localStorage.setItem('weather-gage.look', e.target.value); } catch { /* until the page closes */ } };
addEventListener('resize', size); size();
setHelm(0); setSail(4); $('wstr').oninput({ target: $('wstr') }); $('wdir').oninput({ target: $('wdir') }); shelter(shore); showHelp();
for (let i = 0; i < 480; i++) step(1 / 60); // begin under way
enemy = location.hash === '#duel' ? 'sloop' : 'open'; $('enemy').value = enemy; const last0 = enemy === 'open' ? captains.list[0] : null; homeward(); let tools0 = false; try { tools0 = localStorage.getItem('weather-gage.tools') === '1'; } catch { /* off */ } setTools(tools0); if (last0) resume(last0); else if (enemy === 'open' && !ATHOME) newCaptain(); else nextEnemy(); if (enemy === 'open' && !ATHOME) openStart(true); if (captains.trouble) call(captains.trouble, 'warn', 8); quiet = false;

const TICK = 1 / 60; let last = performance.now(), owed = 0, said = 0, drawn = 0;
renderer.setAnimationLoop((now) => { if (lostPic) return;
  if (now - drawnAt < 1000 / pace(now) - 4) return; drawnAt = now; drawn++;
  const dt = Math.min(0.1, (now - last) / 1000); last = now; owed += dt;
  if (window.mockup.frozen) { owed = 0; return; } if (raid?.on) { owed = 0; look.uniforms.uDark.value = look.uniforms.uWarm.value = 0; raid.frame(dt); return; }
  if (chart.open) { owed = 0; if (!paused) { chart.frame(dt); chartSave(dt); } return; }
  if (paused || affairs.jailed) owed = 0; while (owed >= TICK) { step(TICK); owed -= TICK; }
  draw(dt); thin(dt, pace(now)); if (now - said > (ship.board ? 40 : 200)) { said = now; readout(); }
});
// Sea colours at fixed places on the board, for checking that the pattern stays put when the view changes.
function sample(points) {
  draw(0); const c = document.createElement('canvas'); c.width = view.width; c.height = view.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(view, 0, 0);
  return points.map(([px, pz]) => { const v = new THREE.Vector3(px, heightAt(px, pz), pz).project(camera), d = x.getImageData(Math.round((v.x + 1) / 2 * c.width), Math.round((1 - v.y) / 2 * c.height), 1, 1).data; return d[0] + d[1] + d[2]; });
}
window.mockup = { noHook: () => cantHook(ship, shore, foeAway()), serveRum, cellar, shipwright, landAt: height, join, fx, extras, shadeUniforms, blow: (m) => { blown += m; }, get strained() { return strained; }, set strained(v) { strained = v; }, richUniforms, hearing: { sound, made, onPaper, carried, mayI, listen }, get finishing() { return finishing; }, set posed(v) { posed = v; }, wear, STYLE, skyview, portrait, wrongShip, tidy, rouse, first, stealthy, get seats() { return bar.seats; }, night, lamps, douse, get hour() { return hourClock; }, set hour(v) { hourClock = v; phaseWas = null; }, boats, shipCards, wardrobe, openRobe, helmsman, pictureOf, regatta, raceBegin: (o) => regatta.begin(o), thin, dropHook, frozen: false, keeper, get turn() { return turn; }, compass, get tavern() { return T; }, merchant, hush, closeAsk, on, get war() { return war; }, get strand() { return strand; }, get sands() { return sands; }, careenAt(i) { const b = sands[i]; Object.assign(ship, { x: b.x, z: b.z, heading: b.heading, speed: 0, weed: 60, hull: 70 }); beachHer(ship, b, orders); Object.assign(ship.moored.beach, { stage: 'work', ashore: 1, down: 1 }); }, visit(id) { clearSea(); atNassau(id); nextEnemy(); }, get gulls() { return gulls; }, testRaid() { raid ??= makeRaid({ renderer, view, finish: finishing, swords: () => swords, arm: lentArm, rng: env.rng, over() { size(); } }); raid.then = () => {}; raid.open({ title: 'The gaol', why: 'A try-out.', nation: 'spain' }); }, air, murk: () => murk, weather, brew: () => brew(weather, wind.set, env.rng), pass, startPass, standIn, scene, get coast() { return coast; }, get order() { return order; }, get fought() { return fought; }, attackedNow: () => attacked(), camera, openStart, get starting() { return starting; }, overFlag, get face() { return face; }, affairs, get raid() { return raid; }, atPort: atNassau, afterCapture, mine, openLedger,  glass, openGlass, closeGlass, shipUnder, spy, shown, hidden, disguise, command, cantCommand, hunt, own, get wars() { return wars; }, set wars(v) { wars = v; }, get glassGrade() { return glassGrade; }, set glassGrade(v) { glassGrade = v; }, get colours() { return colours; }, set colours(v) { colours = v; bare = 0; hoist(); }, shotBy, brawl() { bare = 20; hoist(); }, get bare() { return bare; }, set mateOn(v) { heeds.helm = heeds.quarter = v; }, heeds, counsel, advise, sees: () => sees(), swell, swellAt, fullSea, settleSea, heightAt, flight, get chased() { return chased; }, get paused() { return paused; }, seaUniforms,  renderer, draw, sun, target, size, get drawn() { return drawn; }, get picture() { return picture; }, get feet() { return feet; }, setTools, saveNow, get tools() { return tools; }, get drill() { return drill; }, set drill(v) { drill = v; }, placeXY: (id) => chartAt(placeOf(id).lat, placeOf(id).lon), seaXY: (id) => offing(...chartAt(placeOf(id).lat, placeOf(id).lon)), useChores, chart, raise, landfall, openChart, harbours, get seaId() { return seaId; }, get boardId() { return boardId; }, get boardSize() { return BOARD; }, sea, LOOKS, traffic, alarm, prices, focus, put, others, shore, trade: cargo, build, captains, keepMe, resume, newCaptain, bringIn, get me() { return me; }, get tide() { return tideClock; }, setEnemy(k) { $('enemy').value = k; enemy = k; nextEnemy(); }, get theirs() { return theirs; }, sample, setChase, env, ship, get port() { return port; }, hulkShip, sloop, get bar() { return bar.group.position; }, havens, get here() { return here; }, get hulk() { return hulk; }, orders, get T() { return T; }, cards, sendToBeach, cantSend, get chat() { return chat; }, recruit, force, get bout() { return bout; }, get ring() { return ring; }, attacked, fleet, purse, takeHer, setOrder, get mateShells() { return mateShells; }, get balls() { return fx.flying; }, get prey() { return prey; }, set prizes(n) { prizes = n; }, cam, wind, setHelm, setSail, step, TUNE, boarders, duel, eyes, get ashore() { return ashore; }, goAshore, barAt: (a, b) => ashore.world(a, b) };
