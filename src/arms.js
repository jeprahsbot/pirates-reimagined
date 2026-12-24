// The armourer: better swords and a few lessons, sold in the larger ports. They help a captain who fights well; they do not fight for him. No drawing in here.
export const BLADES = {
  cutlass: { name: 'a plain cutlass', price: 0, hit: 1, cost: 1, words: 'It is what everybody has.' },
  hanger: { name: 'a good hanger', price: 260, hit: 1.1, cost: 1, words: 'Short, curved and well balanced. It cuts a little deeper.' },
  toledo: { name: 'a Toledo blade', price: 700, hit: 1.18, cost: 0.92, words: 'Spanish steel, and light in the hand. It cuts deeper, and tires you less.' },
  damask: { name: 'an old damask blade', price: null, hit: 1.25, cost: 0.9, words: 'Nobody makes them any more. There is a pattern in the steel like running water.' }, // only ever found
};
export const LESSONS = {
  guard: { name: 'A longer parry', prices: [150, 350], each: 0.06, words: 'Your guard holds longer, so you may be a little early and still stop the blow.', done: 'Hold it. Hold it. There! Now do that when he means it.' },
  wind: { name: 'Better wind', prices: [150, 350], each: 1.6, words: 'You get your breath back faster between blows.', done: 'Up and down the steps, Captain, fifty times a day. You may curse me now and thank me later.' },
  quick: { name: 'A quicker recovery', prices: [150, 350], each: 0.05, words: 'You are ready again sooner after a stroke of your own.', done: 'Do not stand and admire it. Strike, and be somewhere else.' },
};
export const DAYS = 2; // a lesson takes this long
/** The ports with an armourer, and who keeps the shop. All invented. */
export const SMITHS = { havana: 'Maestro Ibarra', cartagena: 'Maestro Rueda', veracruz: 'Maestro Olmedo', sanjuan: 'Maestra Pilar Soto', portroyal: 'Mr Ambrose Kettle', bridgetown: 'Mrs Judith Farrow', charlestown: 'Mr Silas Venn', martinique: 'Maître Gaspard', cap: 'Maître Lucien Roy', willemstad: 'Meester Van Dam', nassau: 'One-Eyed Hannah' };
export const newArms = () => ({ blade: 'cutlass', guard: 0, wind: 0, quick: 0 });
/** What it all comes to in a fight, for bear() in swords.js. */
export const bearing = (A) => { const b = BLADES[A?.blade] ?? BLADES.cutlass; return { hit: b.hit, cost: b.cost, guard: (A?.guard ?? 0) * LESSONS.guard.each, breath: (A?.wind ?? 0) * LESSONS.wind.each, recover: -(A?.quick ?? 0) * LESSONS.quick.each }; };
const order = Object.keys(BLADES), better = (a, b) => order.indexOf(a) > order.indexOf(b);
/** Swords worth your money: better than the one you wear. */
export const onRack = (A) => order.filter((k) => BLADES[k].price && better(k, A.blade));
export const nextLesson = (A, k) => { const n = A[k]; return n < LESSONS[k].prices.length ? LESSONS[k].prices[n] : null; };
export function buyBlade(A, k, purse) { const c = BLADES[k]?.price; if (!c || !better(k, A.blade) || purse.silver < c) return false; purse.silver -= c; A.blade = k; return true; }
export function learnIt(A, k, purse) { const c = nextLesson(A, k); if (c === null || purse.silver < c) return false; purse.silver -= c; A[k]++; return true; }
/** The nearest shop to a place. far(a, b): miles. */
export const nearestSmith = (here, far) => Object.keys(SMITHS).map((id) => ({ id, far: id === here ? 0 : far(here, id) })).sort((a, b) => a.far - b.far)[0];
/** A sword among what lies on a beach: about one chest or wreck in three holds one. r: 0 to 1, settled for that beach. */
export const buried = (r) => (r < 0.06 ? 'damask' : r < 0.18 ? 'toledo' : r < 0.35 ? 'hanger' : null);
export const finds = (A, k) => { if (!k || !better(k, A.blade)) return false; A.blade = k; return true; };
export function readArms(d) { const A = newArms(); if (d && typeof d === 'object') { if (Object.hasOwn(BLADES, d.blade)) A.blade = d.blade; for (const k of Object.keys(LESSONS)) A[k] = Math.max(0, Math.min(2, Math.round(Number(d[k]) || 0))); } return A; }
/** For the log. */
export const worn = (A) => { const l = Object.keys(LESSONS).filter((k) => A[k]).map((k) => `${LESSONS[k].name.toLowerCase()}${A[k] > 1 ? ' (twice)' : ''}`); return `You wear ${BLADES[A.blade].name}.${l.length ? ` Lessons taken: ${l.join(', ')}.` : ''}`; };
