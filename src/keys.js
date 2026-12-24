// The keys, and changing them. The game always thinks in its standard keys; this turns the key you press into the standard one, and puts your own key into every hint on the screen.
export const GROUPS = {
  sea: ['At the helm', [['a', 'Steer to port'], ['d', 'Steer to starboard'], ['x', 'Wheel midships'], ['w', 'More sail'], ['s', 'Less sail'], ['g', 'Guns out or in'], ['q', 'Fire port'], ['e', 'Fire starboard, or stand in to a harbour'], ['1', 'Port guns: round'], ['2', 'Port guns: chain'], ['3', 'Port guns: grape'], ['8', 'Starboard guns: round'], ['9', 'Starboard guns: chain'], ['0', 'Starboard guns: grape'], ['b', 'Grapple and board'], ['h', 'Mend the hull'], ['o', 'Say it was a mistake'], ['v', 'Drop or weigh anchor'], ['t', 'Tie up or cast off'], ['j', 'Attack a fort, or your ledger'], ['k', 'Careen'], ['5', 'Fleet: follow me'], ['6', 'Fleet: attack her'], ['7', 'Fleet: stay clear'], ['z', 'Telescope'], ['m', 'Chart'], ['n', 'Travel speed'], ['f', 'Find the ship'], ['c', 'Chase view'], ['+', 'Closer'], ['-', 'Farther off']]],
  fight: ['Sword fights and boarding', [['q', 'High left'], ['w', 'High centre'], ['e', 'High right'], ['a', 'Low left'], ['s', 'Low centre'], ['d', 'Low right'], [' ', 'Step back'], ['v', 'Change the view'], ['4', 'Challenge her captain'], ['1', 'Order: first'], ['2', 'Order: second'], ['3', 'Order: third'], ['x', 'Cut loose']]],
  shore: ['Ashore', [['w', 'Walk forward'], ['s', 'Walk back'], ['a', 'Step left'], ['d', 'Step right'], ['shift', 'Run'], ['e', 'Talk, open or use'], ['v', 'Change the view'], [' ', 'Night raid: knock him out'], ['q', 'Night raid: throw a bottle']]],
};
const SAVED = 'weather-gage.keys', std = (g) => GROUPS[g][1].map(([k]) => k); let mine = {}; // mine[group][standard key] = the key you chose
export const usable = (k) => typeof k === 'string' && (k.length === 1 || k === 'shift' || k === 'tab' || k === 'enter' || k === 'backspace');
/** Reads what was saved, and throws away anything that makes no sense: unknown actions, odd keys, or one key doing two things. */
export function readKeys(d) { const out = {}; for (const g of Object.keys(GROUPS)) { const m = {}, l = d && typeof d === 'object' && d[g] && typeof d[g] === 'object' ? d[g] : {}; for (const k of std(g)) if (usable(l[k]) && l[k] === l[k].toLowerCase() && l[k] !== k) m[k] = l[k]; const now = std(g).map((k) => m[k] ?? k); if (new Set(now).size === now.length) out[g] = m; else out[g] = {}; } return out; }
mine = readKeys(null); try { mine = readKeys(JSON.parse(localStorage.getItem(SAVED) ?? 'null')); } catch { /* the standard keys */ }
export const keyFor = (g, k) => mine[g][k] ?? k, changed = () => Object.values(mine).some((m) => Object.keys(m).length), label = (k) => (k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1)), said = (g, k) => label(keyFor(g, k));
const raw = (e) => (e.key === '=' && !Object.values(mine).some((m) => Object.values(m).includes('=')) ? '+' : e.key.toLowerCase());
/** The standard key for what was pressed. A key you have moved away from does nothing; the chart and the telescope work everywhere their key is free. */
export function read(e, g) { const k = raw(e), hit = std(g).find((s) => keyFor(g, s) === k); if (hit !== undefined) return hit; if (g !== 'sea') for (const s of ['z', 'm']) if (keyFor('sea', s) === k) return s; return std(g).includes(k) || (g !== 'sea' && (k === 'z' || k === 'm')) ? '' : k; }
/** Everything a key might have been when it went down: for letting go. */
export const letGo = (e) => [...new Set([e.key.toLowerCase(), ...Object.keys(GROUPS).map((g) => read(e, g))])];
/** Who has this key already? The standard key of the action, or null. */
export const taken = (g, k, not) => std(g).find((s) => s !== not && keyFor(g, s) === k) ?? null;
export function bind(g, k, to) { const other = taken(g, to, k), was = keyFor(g, k), set = (s, v) => { if (v === s) delete mine[g][s]; else mine[g][s] = v; }; if (other !== null) set(other, was); set(k, to); save(); }
export function standard() { mine = readKeys(null); save(); }
function save() { try { localStorage.setItem(SAVED, JSON.stringify(mine)); } catch { /* until the page closes */ } hints(); }
// ---- hints: <span data-key="sea:b">B</span> in the page, and "(B)" or "Press B" in anything the game writes
const wrote = new WeakMap(); let eye = null; const PLACE = /\(([A-Z0-9]|Space)\)|\b([Pp]ress) ([A-Z])\b/g, groupOf = (n) => (n.closest('#melee, #duel') ? 'fight' : n.closest('#prompt, #ways, #r-acts') ? 'shore' : 'sea'), back = (t) => (t === 'Space' ? ' ' : t.toLowerCase());
function reword(n) { const p = n.parentElement; if (!p || p.closest('[data-key], #keysc, #talk, #names, script, style')) return; const last = wrote.get(n), from = last && n.data === last.out ? last.from : n.data; if (!/[(]|ress /.test(from)) return; const g = groupOf(p), out = from.replace(PLACE, (all, a, w, b) => { const k = back(a ?? b); return std(g).includes(k) ? (a ? `(${said(g, k)})` : `${w} ${said(g, k)}`) : all; }); wrote.set(n, { from, out }); if (n.data !== out) n.data = out; }
function under(n) { if (n.nodeType === 3) return reword(n); if (n.nodeType !== 1) return; const w = document.createTreeWalker(n, 4); while (w.nextNode()) reword(w.currentNode); }
export function hints() {
  for (const e of document.querySelectorAll('[data-key]')) { const [g, k] = e.dataset.key.split(':'); e.textContent = said(g, k === 'space' ? ' ' : k); }
  if (!eye && !changed()) return; under(document.body); if (changed() && !eye) { eye = new MutationObserver((l) => { for (const m of l) { if (m.type === 'characterData') reword(m.target); else for (const n of m.addedNodes) under(n); } }); eye.observe(document.body, { subtree: true, childList: true, characterData: true }); } else if (!changed() && eye) { eye.disconnect(); eye = null; }
}
/** The page of keys. close: what the button at the foot does. */
export function makeKeys(root, close) {
  const el = (n, t, c) => { const e = document.createElement(n); if (t) e.textContent = t; if (c) e.className = c; return e; }; let wait = null; const note = el('p', '', 'keynote'); note.setAttribute('role', 'status'); const say = (t) => { note.textContent = t; }, USUAL = 'Click a key, then press the one you want.';
  function show() {
    root.replaceChildren(el('h2', 'Controls'), note); const cols = el('div', '', 'keycols'); for (const [g, [name, l]] of Object.entries(GROUPS)) { const s = el('section'); s.append(el('h3', name)); for (const [k, what] of l) { const r = el('div', '', 'keyrow'), b = el('button', wait?.g === g && wait.k === k ? 'Press a key' : said(g, k)); b.type = 'button'; b.dataset.g = g; b.dataset.k = k; b.classList.toggle('own', keyFor(g, k) !== k); b.classList.toggle('wait', wait?.g === g && wait.k === k); b.setAttribute('aria-label', `${what}: ${said(g, k)}. Change it`); b.onclick = () => { wait = { g, k, what, ask: null }; say(`${what}: press the key you want. Esc leaves it as it is.`); show(); focus(g, k); }; r.append(el('span', what), b); s.append(r); } cols.append(s); } root.append(cols, el('p', 'The arrow keys always steer and move, and Esc always closes or goes back. Your keys are kept on this computer, for every captain.', 'fine'));
    const row = el('div', '', 'row'), a = el('button', 'Standard keys'), z = el('button', 'Back to the menu'); a.type = z.type = 'button'; a.id = 'keystd'; z.id = 'keyx'; a.disabled = !changed(); a.onclick = () => { wait = null; standard(); say('The standard keys are back.'); show(); }; z.onclick = () => { wait = null; close(); }; row.append(a, z); root.append(row);
  }
  const focus = (g, k) => [...root.querySelectorAll('.keyrow button')].find((b) => b.dataset.g === g && b.dataset.k === k)?.focus();
  function key(e) {
    if (!wait) return false; e.preventDefault(); e.stopPropagation(); if (e.repeat) return true; const { g, k, what } = wait, to = e.key.toLowerCase(); if (to === 'escape') { wait = null; say(USUAL); show(); focus(g, k); return true; } if (e.metaKey || e.ctrlKey || e.altKey || !usable(to)) { say('That key cannot be used. Try a letter, a number or a sign.'); return true; }
    const other = taken(g, to, k); if (other !== null && wait.ask !== to) { wait.ask = to; say(`${label(to)} is already “${GROUPS[g][1].find(([s]) => s === other)[1]}”. Press it again to swap the two, or press another key.`); return true; } bind(g, k, to); wait = null; say(`${what} is now ${label(to)}.${other !== null ? ` “${GROUPS[g][1].find(([s]) => s === other)[1]}” is now ${said(g, other)}.` : ''}`); show(); focus(g, k); return true;
  }
  root.addEventListener('keydown', key, true); return { key, open() { wait = null; say(USUAL); show(); root.querySelector('.keyrow button').focus(); } };
}
