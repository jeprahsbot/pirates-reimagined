// A picture of a ship as she is, and the cards that show the ships you could sell.
import * as THREE from 'three';
import { makeFinish } from './finish.js';
import { longOf } from './types.js';
const rad = Math.PI / 180;
/** Takes a small picture of any scene, W by H, in the look of the game. again: puts the game's own picture back afterwards. */
export function makeCamera(renderer, again, W, H) {
  const shot = makeFinish(), page = document.createElement('canvas'); page.width = W; page.height = H; const pen = page.getContext('2d');
  return (scene, cam) => {
    const size = renderer.getSize(new THREE.Vector2()), ratio = renderer.getPixelRatio(), shadows = renderer.shadowMap.enabled, w = Math.min(W, size.x, size.y * W / H), h = w * H / W;
    shot.target.setSize(W * 2, H * 2); shot.look.uniforms.uPx.value.set(1 / (W * 2), 1 / (H * 2)); shot.look.uniforms.uNF.value.set(cam.near, cam.far);
    renderer.setRenderTarget(shot.target); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.setViewport(0, 0, w, h); renderer.render(shot.screen, shot.flatCam); pen.drawImage(renderer.domElement, 0, renderer.domElement.height - h * ratio, w * ratio, h * ratio, 0, 0, W, H); renderer.setViewport(0, 0, size.x, size.y); renderer.shadowMap.enabled = shadows; again(); return page.toDataURL('image/jpeg', 0.85);
  };
}
/** Draws one ship by herself. again: puts the game's own picture back afterwards, before anybody sees. */
export function makeStudio(renderer, again) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1.6, 2, 600), take = makeCamera(renderer, again, 480, 300), sea = new THREE.Mesh(new THREE.CircleGeometry(200, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1f6f8f })), foam = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x86c3cd }));
  scene.background = new THREE.Color(0xa9d3dc); scene.add(new THREE.HemisphereLight(0xe4f1f2, 0x4a5a55, 1.7), sea, foam); foam.position.y = 0.06; const sun = new THREE.DirectionalLight(0xfff0d2, 2.5); sun.position.set(-40, 60, 70); scene.add(sun); 
  /** look: what makeShip gave; s: her state; under: with her sails set. */
  return function photo(look, s, { under = true } = {}) {
    const g = look.group, home = g.parent, was = { p: g.position.clone(), r: g.rotation.clone(), k: g.scale.x, v: g.visible }, L = longOf(s);
    const posed = { ...s, heading: 0, heel: 3, speed: 5, angle: -155, set: under ? 4 : 0, gone: 0, struck: false, taken: false, lowered: false, moored: null };
    scene.add(g); g.visible = true; g.position.set(0, -(100 - (s.hull ?? 100)) / 100 * 0.35, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); for (let i = 0; i < 4; i++) look.update(posed, 14, 3, 1.2); /* her sails fill and her yards come round at once */
    const top = look.top, wide = 11 * L, d = Math.max(top * 0.68, wide * 0.72) / Math.tan(12 * rad); cam.position.set(d * 0.8, top * 0.42 + d * 0.2, -d * 0.56); cam.lookAt(0, top * 0.47, 0); foam.scale.set(3.6 * L, 1, 12.5 * L); cam.updateMatrixWorld();
    const url = take(scene, cam);
    home?.add(g); if (!home) g.removeFromParent(); g.position.copy(was.p); g.rotation.copy(was.r); g.scale.setScalar(was.k); g.visible = was.v; for (let i = 0; i < 4; i++) look.update(s, 14, 3, 1.2); return url;
  };
}
export const CARD_HTML = '<section id="shipsc" class="card" role="dialog" aria-modal="true" aria-labelledby="shipst" hidden><h2 id="shipst"></h2><p id="shipsp"></p><div id="shipsl"></div><div class="row"><button type="button" id="shipsx">Back</button></div></section>';
export const CARD_CSS = `#shipsc { left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(980px, calc(100vw - 28px)); max-height: calc(100vh - 40px); overflow: auto; z-index: 12; } #shipsc h2 { margin: 0; font-size: 21px; } #shipsc > p { margin: 4px 0 12px; }
#shipsl { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 12px; margin-bottom: 12px; } .shipc { display: flex; flex-direction: column; border: 1px solid rgba(60, 40, 20, .5); background: rgba(255, 250, 235, .35); } .shipc img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-bottom: 1px solid rgba(60, 40, 20, .5); } .shipc > div { padding: 8px 12px 12px; display: flex; flex-direction: column; flex: 1; } .shipc h3 { margin: 0; font-size: 19px; } .shipc .kind { margin: 0 0 6px; } .shipc dl { margin: 0 0 8px; display: grid; grid-template-columns: auto 1fr; gap: 1px 10px; font-size: 14px; } .shipc dt { opacity: .75; } .shipc dd { margin: 0; } .shipc .why { margin: 0 0 8px; font-size: 14px; } .shipc .row { margin-top: auto; }
#pcmp:has(.pics) { max-height: 48vh; } #prize:has(.pics) p { margin-bottom: 6px; } #pcmp .pics { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 8px; } #pcmp figure { margin: 0; } #pcmp figure img { display: block; width: 100%; aspect-ratio: 16 / 10; max-height: 21vh; object-fit: cover; object-position: 50% 100%; border: 1px solid rgba(60, 40, 20, .5); } #pcmp figcaption { font-size: 14px; }`;
/** The ships you could sell. list(): { name, kind, pic, facts: [[what, how]], price, no, sell }. Selling asks once more. */
export function makeShipCards(list, back) {
  const $ = (id) => document.getElementById(id), C = { open: false }, el = (t, text, cls) => { const e = document.createElement(t); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  function show(words) {
    const l = list(); $('shipst').textContent = 'Sell a ship'; $('shipsp').textContent = words ?? (l.length ? 'Her crew come back to you. Whatever is in her hold goes across to your other ships, if there is room, or is sold with her.' : 'You have no other ships to sell.');
    $('shipsl').replaceChildren(...l.map((q) => { const c = el('article', '', 'shipc'), b = el('div'), d = el('dl'), i = el('img'), r = el('div', '', 'row'), go = el('button', q.no ? 'Not here' : `Sell her for ${q.price} silver`); i.src = q.pic; i.alt = `The ${q.name}, ${q.kind}`; for (const [a, v] of q.facts) d.append(el('dt', a), el('dd', v)); go.type = 'button'; go.disabled = !!q.no; go.className = 'sell';
      go.onclick = () => { const yes = el('button', `Yes, sell the ${q.name}`, 'yes'), no = el('button', 'Keep her'); yes.type = no.type = 'button'; yes.onclick = () => show(q.sell()); no.onclick = () => { r.replaceChildren(go); go.focus(); }; r.replaceChildren(yes, no); no.focus(); };
      r.append(go); b.append(el('h3', q.name), el('p', q.kind, 'kind'), d); if (q.no) b.append(el('p', q.no, 'why')); b.append(r); c.append(i, b); return c; }));
  }
  C.show = (words) => { C.open = true; show(words); $('shipsc').hidden = false; $('shipsx').focus(); }; C.close = () => { if (!C.open) return; C.open = false; $('shipsc').hidden = true; back(); }; $('shipsx').onclick = C.close; return C;
}
