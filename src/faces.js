// Who the men in the taverns take you for: what you have done lately, what you are called, and the old faces who have met you before. No drawing in here.
const some = (l, r) => l[Math.floor(r() * l.length)];
export const FACES = { keep: 12, feats: 4, back: 0.35, after: 12, fresh: 60, deed: 8, title: 4 }; // men remembered; deeds remembered; chance that one of the men sits at a table; days before he turns up; days a deed is talked of; and what the last two add to their good will
export const newFaces = () => ({ men: [], feats: [], told: '' });
/** Something worth telling in a tavern. kind: town, ship, rogue or haven; what: its name. */
export function feat(F, kind, what, day) { F.feats = [...F.feats.filter((f) => f.what !== what), { kind, what, day }].slice(-FACES.feats); }
/** He goes his own way, and will know you again. how: served, refused, pressed, or beaten when he and his friends threw you out. */
export function remember(F, t, how, port, day) { F.men = [...F.men.filter((m) => m.name !== t.name), { name: t.name, trade: t.trade, main: t.main, second: t.second, how, port, day }].slice(-FACES.keep); }
/** One of them, if he happens to be in this port tonight. He is taken off the list. */
export function returning(F, day, rng, taken = []) { const l = F.men.filter((m) => day - m.day >= FACES.after && !taken.includes(m.name)); if (!l.length || rng() > FACES.back) return null; const m = some(l, rng); F.men = F.men.filter((q) => q !== m); return m; }
const DEEDS = {
  town: ['You are the one who took @! They rang the bells here when the news came in.', 'They say you walked into @ as if you owned it. And now, I hear, you do.', '@! My cousin was in @. He says he ran, and he is proud of how fast.'],
  ship: ['You took the @. I would have paid to see that, if I had anything to pay with.', 'So this is who took the @. You look smaller than the story.', 'There is a song about you and the @. It does not scan, but we sing it.'],
  rogue: ['You are the one who finished @. There are men here who slept better for it.', 'So @ is gone, and you are standing there. I would not have bet on it.'],
  haven: ['You gave us @! Sit down, sit down. Somebody wipe that chair.', 'There is dancing every night in @, and you are the reason. My knees blame you.'],
};
const NAMED = {
  black: ['I saw what flag you came in under. I like a man who does not pretend.', 'The black flag, and in daylight. Well. That saves us both some talk.'],
  nation: ['@, is it? I shall sit up straight, then.', '@. We do not get many of those at this table. They mostly send somebody.'],
  famous: ['I know your face. It is on the wall behind you, and not a good likeness.', 'I need not ask your name, Captain. The whole room went quiet when you came in.'],
  unknown: [],
};
/** What they say when they see who it is, and what it does to their good will. who: { title, black, fame }. Nobody says the same thing to you twice running. */
export function known(F, who, day, rng) {
  const f = F.feats.filter((q) => day - q.day <= FACES.fresh).at(-1), kinds = []; if (f) kinds.push([DEEDS[f.kind], f.what, FACES.deed]); if (who.title) kinds.push([NAMED.nation, who.title, FACES.title]); if (who.black) kinds.push([NAMED.black, '', FACES.title]); if (who.fame >= 45) kinds.push([NAMED.famous, '', FACES.title]);
  const l = kinds.flatMap(([w, what, will], i) => w.map((t) => ({ words: t.replaceAll('@', what), will, i }))).filter((q) => q.words !== F.told); if (!l.length) return null; const first = l.filter((q) => q.i === 0), pick = some(f && rng() < 0.6 && first.length ? first : l, rng); F.told = pick.words; return pick;
}
const AGAIN = {
  generous: ['Captain! I sailed with you, and I came home with silver in both boots. The lads here have heard all about it.', 'You will not remember me, but I remember my share. Move up, boys, and make room.'],
  mean: ['I sailed with you once. I counted my share twice, for it did not take long.', 'You. I had a share from you that would not have bought the hat I lost earning it.'],
  served: ['I know you, Captain! I pulled a rope for you, and I have still got all my fingers.', 'I was in your ship. She was a good ship. I told them so, before you walked in.'],
  refused: ['We have met. I said no to you, and I have been in this chair, or one like it, ever since.', 'You again! I turned you down once, Captain, and then I heard how it went. Ask me better this time.'],
  pressed: ['You! You took me out of a tavern like a sack of meal. I went over the side the first chance I had.', 'I know that face. I woke up in your ship with a lump on my head, and I never signed a thing.'],
  beaten: ['Look who it is, boys. The last time, I put this one in the sand. No hard feelings, Captain?', 'Back for more? I have told that story in six ports. You get taller every time.'],
};
const WILL = { generous: 24, mean: -16, served: 14, refused: 6, pressed: -30, beaten: 2 };
/** An old face speaks. share: how you last shared out the plunder. */
export function again(how, share, rng) { const k = how === 'served' && (share === 'generous' || share === 'mean') ? share : how; return { words: some(AGAIN[k], rng), will: WILL[k] }; }
export function readFaces(d, num, clean, kinds) {
  const F = newFaces(), l = (v) => (Array.isArray(v) ? v : []).filter((q) => q && typeof q === 'object'); d = d && typeof d === 'object' ? d : {}; F.men = l(d.men).slice(-FACES.keep).filter((m) => clean(m.name, 40) && clean(m.trade, 40) && kinds.includes(m.main) && kinds.includes(m.second) && ['served', 'refused', 'pressed', 'beaten'].includes(m.how)).map((m) => ({ name: clean(m.name, 40), trade: clean(m.trade, 40), main: m.main, second: m.second, how: m.how, port: clean(m.port, 20), day: num(m.day, 0, 1e6, 0) }));
  F.feats = l(d.feats).slice(-FACES.feats).filter((f) => DEEDS[f.kind] && clean(f.what, 60)).map((f) => ({ kind: f.kind, what: clean(f.what, 60), day: num(f.day, 0, 1e6, 0) })); F.told = clean(d.told, 200) || ''; return F;
}
