// Lets go of what has left the scene. Three.js keeps every shape and picture it has drawn on the graphics card until it is told otherwise.
const PICTURES = ['map', 'alphaMap', 'normalMap', 'bumpMap', 'roughnessMap', 'emissiveMap', 'aoMap'];
function holds(o, shapes, pictures) { o.traverse((q) => { if (q.geometry) shapes.add(q.geometry); for (const m of [q.material].flat()) if (m) for (const k of PICTURES) if (m[k]) pictures.add(m[k]); }); }
/** Remembers what is taken out of the scene. sweep() lets it go, unless it is back or something still in the scene shares it. A thing that is used again later is simply sent to the card again. */
export function makeTidy(scene, stored = () => []) { // stored: things put away for later, which need not lie on the card meanwhile
  const gone = new Set(), remove = scene.remove; scene.remove = function (...l) { for (const o of l) if (o && o.parent === scene) gone.add(o); return remove.apply(this, l); };
  const within = (o) => { while (o.parent) o = o.parent; return o === scene; };
  return { gone, sweep() {
    for (const o of stored()) gone.add(o); if (!gone.size) return 0; const G = new Set(), P = new Set(), keepG = new Set(), keepP = new Set(); for (const o of gone) if (!within(o)) { holds(o, G, P); o.traverse((q) => { if (q.isInstancedMesh) q.dispose(); }); } gone.clear(); holds(scene, keepG, keepP);
    let n = 0; for (const g of G) if (!keepG.has(g)) { g.dispose(); n++; } for (const p of P) if (!keepP.has(p)) p.dispose(); return n;
  } };
}
