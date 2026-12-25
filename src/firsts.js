// The first four things a new captain might try, ticked off as they are done. Only the list and the card; nothing in the game waits for it.
export const FIRSTS = [
  ['trade', 'Buy cheap goods at the store, and sell them at the next port'],
  ['hands', 'Win over some hands in a tavern'],
  ['prize', 'Out at sea and away from port, board a small trader, guns in'],
  ['share', 'Sell her at a shipyard, and share out the plunder'],
];
export const newFirst = () => ({});
export const readFirst = (d) => Object.fromEntries(FIRSTS.filter(([k]) => d[k] === true).map(([k]) => [k, true]));
export const allDone = (F) => FIRSTS.every(([k]) => F[k]);
/** Draws the card. F: what is done, or null for no card. */
export function showFirsts(box, F) {
  box.hidden = !F; if (!F) return; const key = FIRSTS.map(([k]) => (F[k] ? 1 : 0)).join(''); if (box.dataset.key === key) return; box.dataset.key = key;
  box.querySelector('ol').replaceChildren(...FIRSTS.map(([k, words]) => { const li = document.createElement('li'); li.textContent = words; if (F[k]) { li.dataset.done = 'true'; li.setAttribute('aria-label', `${words}: done`); } return li; }));
}
