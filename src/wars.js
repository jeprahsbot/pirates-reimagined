// The great war sloops: a few named ones, each with her own captain and her own round of ports. You hear of them in taverns. No drawing in here. The ships and captains are invented.
export const WARS = [
  { id: 'kingfisher', name: 'Kingfisher', folk: 'merrow', captain: 'Elias Thorne', stops: ['kingston', 'nassau', 'charlestown', 'harbour', 'portroyal'], words: 'King George’s own pirate hunter. Black hull, and quick as her name.' },
  { id: 'sirene', name: 'La Sirène', folk: 'france', captain: 'Armand Duval', stops: ['martinique', 'guadeloupe', 'cap', 'petitgoave', 'portdepaix'], words: 'They say she sings when she goes to windward.' },
  { id: 'catalina', name: 'Santa Catalina', folk: 'telmo', captain: 'Rodrigo Vela', stops: ['havana', 'santiago', 'sanjuan', 'domingo', 'cartagena'], words: 'A guarda costa, and her captain has never lost a chase.' },
  { id: 'zeearend', name: 'Zeearend', folk: 'hoorn', captain: 'Joost van Rijn', stops: ['willemstad', 'statia', 'laguaira', 'amalie'], words: 'Dutch-built, and copper-fastened from stem to stern.' },
];
export const STAY = 14; // days she lies about one port before she sails for the next
/** Which port she is lying off on a given day. */
export const lies = (w, day) => { const i = WARS.indexOf(w), n = Math.floor((day + i * 5) / STAY); return w.stops[((n * 3 + i) % w.stops.length + w.stops.length) % w.stops.length]; };
export const daysLeft = (w, day) => Math.max(1, Math.ceil(STAY - (((day + WARS.indexOf(w) * 5) % STAY) + STAY) % STAY));
/** Those still at sea. taken: ids of the ones you have dealt with. */
export const abroad = (taken) => WARS.filter((w) => !taken.includes(w.id));
export const offHere = (port, day, taken) => abroad(taken).find((w) => lies(w, day) === port) ?? null;
/** What a landlord has heard. */
/** near(port): is it these waters, or close by? She is only spoken of where men have seen her. Null when there is nothing of hers to tell. */
export function rumour(day, taken, rng, nameOf, here, near = () => true) {
  const all = abroad(taken), l = all.filter((w) => near(lies(w, day))); if (all.length && !l.length) return null; if (!l.length) return 'There is not a great war sloop left in these seas that you have not had, Captain. They sing songs about it.'; const w = l[Math.floor(rng() * l.length)], at = lies(w, day), n = daysLeft(w, day);
  return `The ${w.name}, Captain ${w.captain}. A war sloop, twenty guns, and the sweetest sailer you ever saw. ${w.words} ${at === here ? 'She is lying off this very port!' : `She was seen off ${nameOf(at)}, and she should be there ${n < 3 ? 'a day or two' : `${n} days`} yet.`} But she has a crack crew, and nobody has ever taken her by surprise.`;
}
