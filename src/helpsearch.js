// The search box in the guide. Every word you type must be in a topic: in its title, its words, or the other names it goes by (data-also in page.html).
const plain = (t) => t.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ');
/** The part of a word that stays the same: ships, ship; boarding, board. */
export const stem = (w) => { for (const e of ['ing', 'es', 'ed', 's']) if (w.length - e.length >= 3 && w.endsWith(e) && !(e === 's' && w.endsWith('ss'))) return w.slice(0, -e.length); return w; };
const SKIP = new Set('a an and are at can do does for how i in is it my of on or the to what when where with you your'.split(' '));
export const wordsOf = (q) => { const l = plain(q).split(' ').filter(Boolean), k = l.filter((w) => !SKIP.has(w)); return (k.length ? k : l).map(stem); };
/** 0: not this one. Higher is better: a hit in the title counts most. */
export function score(words, title, text, also = '') { const has = (t, w) => plain(t).split(' ').some((x) => x.startsWith(w)); let n = 0; for (const w of words) { const k = has(title, w) ? 9 : has(also, w) ? 5 : has(text, w) ? 1 : 0; if (!k) return 0; n += k; } return n; }
export function guideSearch(box, list, note) {
  const topics = [...list.querySelectorAll('p')], heads = [...list.querySelectorAll('h3')], paint = window.CSS?.highlights;
  function look() {
    const w = wordsOf(box.value); paint?.delete('found'); for (const h of heads) h.hidden = !!w.length; let n = 0; const marks = [];
    for (const p of topics) { const s = w.length ? score(w, p.querySelector('strong').textContent, p.textContent, p.dataset.also) : 1; p.hidden = !s; p.style.order = w.length ? -s : ''; if (!s || !w.length) continue; n++; const T = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); while (T.nextNode()) { const t = T.currentNode, low = t.data.toLowerCase(); for (const k of w) for (let i = low.indexOf(k); i >= 0; i = low.indexOf(k, i + k.length)) if (!i || !/[a-z]/.test(low[i - 1])) { const r = new Range(); r.setStart(t, i); r.setEnd(t, i + k.length); marks.push(r); } } }
    if (marks.length && paint && window.Highlight) paint.set('found', new window.Highlight(...marks)); note.textContent = !w.length ? '' : n ? `${n} ${n === 1 ? 'topic' : 'topics'}` : 'Nothing about that. Try one word, such as anchor, fort or crew.';
  }
  box.addEventListener('input', () => { look(); list.parentElement.scrollTop = 0; });
  box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { if (box.value) { box.value = ''; look(); } else box.blur(); } });
  return look;
}
