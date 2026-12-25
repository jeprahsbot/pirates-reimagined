// The captain's sea chest: every outfit they have earned, with a picture of each, and the small portrait beside their name.
import * as THREE from 'three';
import { makeFigure } from './figure.js';
import { makeCamera } from './shipcard.js';
import { chest, outfit, wearing } from './clothes.js';
/** Draws the captain: whole for the chest, head and shoulders for the portrait. Pictures are kept, since a coat never changes. */
export function makeSitter(renderer, again) {
  const scene = new THREE.Scene(), kept = new Map(), fig = makeFigure({ ...outfit(null, 0) }, 1); scene.background = new THREE.Color(0xcdb98a); scene.add(fig.group, new THREE.HemisphereLight(0xfff3dc, 0x6a5a48, 1.9)); const sun = new THREE.DirectionalLight(0xfff0d2, 2.4); sun.position.set(3, 5, -6); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9a7a50 })); scene.add(floor);
  const cam = new THREE.PerspectiveCamera(20, 0.7, 0.5, 60), tall = makeCamera(renderer, again, 280, 400), small = makeCamera(renderer, again, 144, 144);
  return (k, r, face = false) => {
    const id = `${k}${r}${face}`; if (kept.has(id)) return kept.get(id); fig.wear(outfit(k, r)); fig.group.rotation.y = -0.42; fig.to({ armR: [0.12, 0.2], armL: [-0.1, 0.5], foreL: 1.5, foreR: 0.35 }, 9, 20); floor.visible = !face;
    if (face) { cam.aspect = 1; cam.position.set(0, 1.62, -3.3); cam.lookAt(0, 1.6, 0); } else { cam.aspect = 0.7; cam.position.set(0, 1.35, -6.9); cam.lookAt(0, 0.98, 0); } cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const url = (face ? small : tall)(scene, cam); kept.set(id, url); return url;
  };
}
export const ROBE_HTML = '<section id="robe" class="card" role="dialog" aria-modal="true" aria-labelledby="robet" hidden><h2 id="robet">Your sea chest</h2><p id="robep"></p><div id="robel"></div><div class="row"><button type="button" id="robea">Always wear the finest</button><button type="button" id="robex">Close</button></div></section>';
export const ROBE_CSS = `#robe { left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(980px, calc(100vw - 28px)); max-height: calc(100vh - 40px); overflow: auto; z-index: 13; } #robe h2 { margin: 0; font-size: 21px; } #robe > p { margin: 4px 0 10px; } #robel h3 { margin: 10px 0 6px; font-size: 17px; } #robel .rail { display: grid; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); gap: 10px; } #robel button { display: flex; flex-direction: column; align-items: stretch; padding: 0 0 8px; text-align: left; min-height: 0; } #robel button img { display: block; width: 100%; aspect-ratio: 7 / 10; object-fit: cover; margin-bottom: 6px; } #robel button b, #robel button span { padding: 0 8px; } #robel button span { font-size: 14px; } #robel button[aria-pressed="true"] { outline: 3px solid var(--brass); outline-offset: 1px; } #robel button:disabled { opacity: 1; } #robel button:disabled img { filter: grayscale(1) contrast(.75); opacity: .55; }
#mecap { display: flex; align-items: center; gap: 10px; width: 100%; padding: 0; border: 0; background: none; text-align: left; min-height: 0; margin-top: 6px; } #mecap img { width: 60px; height: 60px; flex: none; border: 1px solid rgba(60, 40, 20, .6); } #mecap span { display: block; } #mecap b { display: block; font-size: 17px; line-height: 1.2; }`;
const HEADS = { britain: 'British colours', spain: 'Spanish colours', france: 'French colours', dutch: 'Dutch colours', black: 'Under the black flag' };
/** saga(): the captain's story; sit: from makeSitter; changed(): put it on and save; back(): when it shuts. */
export function makeWardrobe(saga, sit, changed, back) {
  const $ = (id) => document.getElementById(id), W = { open: false }, el = (t, text) => { const e = document.createElement(t); if (text) e.textContent = text; return e; };
  const put = (w) => { saga().career.wear = w; changed(); W.show(); };
  W.show = () => {
    const S = saga(), now = wearing(S), set = S.career.wear, sec = {}; $('robel').replaceChildren(); $('robep').textContent = 'A new rank brings new clothes. Wear any you have earned; they change nothing but how you look.';
    for (const q of chest(S)) { const key = q.k ?? 'none'; if (!sec[key]) { const d = el('div'), g = el('div'); g.className = 'rail'; if (q.k) d.append(el('h3', HEADS[q.k])); d.append(g); $('robel').append(d); sec[key] = g; }
      const b = el('button'), i = el('img'); b.type = 'button'; i.src = sit(q.k, q.r); i.alt = ''; b.dataset.k = `${key}${q.r}`; b.disabled = !q.own; b.setAttribute('aria-pressed', String(now.k === q.k && now.r === q.r)); b.append(i, el('b', q.name), el('span', q.own ? q.words : 'Not yours yet')); b.onclick = () => put({ k: q.k, r: q.r }); sec[key].append(b); }
    $('robea').setAttribute('aria-pressed', String(!set)); const first = !W.open; W.open = true; $('robe').hidden = false; if (first) { $('robex').focus({ preventScroll: true }); $('robe').scrollTop = 0; }
  };
  W.close = () => { if (!W.open) return; W.open = false; $('robe').hidden = true; back(); }; $('robex').onclick = W.close; $('robea').onclick = () => put(null); return W;
}
