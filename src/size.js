// How big the board is now. Everything that asks gets the size of the board in play; seas.js says how big each one is. No drawing in here.
export let BOARD = 3200, HALF = 1600; // metres along each side, and from the middle to the edge
export function setBoard(m) { BOARD = m; HALF = m / 2; }
