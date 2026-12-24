// The night raid on a page of its own: the same one the sea game uses when the captain is in gaol.
import * as THREE from 'three';
import { duelControls } from './duelui.js';
import { makeFinish } from './finish.js';
import { makeRaid } from './raidscene.js';
import { mulberry } from './rig.js';
import { sound } from './sound.js';
const view = document.getElementById('view'); let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' }); } catch { document.getElementById('nogl').hidden = false; throw new Error('WebGL 2 is not available'); }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const finish = makeFinish(), again = () => raid.open({ title: 'Baracoa, Cuba, by night', nation: 'spain', why: 'The Spanish have your captain in the guardhouse. You are the bosun. You have rowed in alone, with muffled oars and three empty bottles. Get the captain out, and back to the boat.' });
const raid = makeRaid({ renderer, view, finish, swords: (bout) => duelControls(bout, sound), rng: mulberry(Date.now() | 0), over: again }); again();
function size() { const pr = Math.min(devicePixelRatio, 2), { target, look } = finish; renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); target.setSize(Math.round(innerWidth * pr), Math.round(innerHeight * pr)); look.uniforms.uPx.value.set(Math.max(1, pr * 0.8) / target.width, Math.max(1, pr * 0.8) / target.height); } addEventListener('resize', size); size();
let last = performance.now(); renderer.setAnimationLoop((now) => { const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!window.raid.frozen) raid.frame(dt); }); window.raid = Object.assign(raid, { frozen: false });
