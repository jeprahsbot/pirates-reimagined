// Everywhere on the chart, about 1717. Facts and sources are in ../CHART.md. No drawing in here.
// side: where the name goes, so that neighbours do not collide. mark: the building that stands for the town.
export const FLAGS = { spain: 'Spain', britain: 'Britain', france: 'France', dutch: 'the Dutch', danish: 'Denmark', pirates: 'nobody but the pirates', miskito: 'the Miskito', none: 'nobody' };
const big = (id, name, lat, lon, flag, mark, side, words) => ({ id, name, lat, lon, flag, mark, side, words, big: true }), small = (id, name, lat, lon, flag, side, words) => ({ id, name, lat, lon, flag, side, words, mark: 'hut', big: false });
export const PLACES = [
  big('havana', 'Havana', 23.14, -82.36, 'spain', 'fort', 'n', 'Where the treasure ships gather, behind the guns of El Morro.'),
  big('santiago', 'Santiago de Cuba', 20.02, -75.83, 'spain', 'fort', 's', 'A deep bay with a narrow mouth, and a nest of privateers.'),
  big('veracruz', 'Veracruz', 19.19, -96.15, 'spain', 'fort', 'e', 'Silver goes out under the walls of San Juan de Ulúa.'),
  big('campeche', 'Campeche', 19.85, -90.53, 'spain', 'walls', 'w', 'Walled all round, because of people like you.'),
  big('cartagena', 'Cartagena', 10.42, -75.53, 'spain', 'walls', 'n', 'The strongest walls on the Main. The French sacked it in 1697.'),
  big('portobelo', 'Portobelo', 9.55, -79.66, 'spain', 'fort', 'n', 'Asleep until the fair, when the silver of Peru fills the streets.'),
  big('domingo', 'Santo Domingo', 18.46, -69.94, 'spain', 'church', 's', 'The oldest Spanish city in the Indies, and it shows.'),
  big('sanjuan', 'San Juan', 18.41, -66.06, 'spain', 'fort', 's', 'A garrison first and a town second.'),
  big('laguaira', 'La Guaira', 10.6, -66.93, 'spain', 'church', 'n', 'A hard landing under the mountain, and the best cacao in the world.'),
  big('augustine', 'St Augustine', 29.89, -81.3, 'spain', 'fort', 'e', 'A stone castle guarding very little else.'),
  big('portroyal', 'Port Royal', 17.9, -76.95, 'britain', 'fort', 's', 'Half of it fell into the sea in 1692. The navy stayed.'),
  big('kingston', 'Kingston', 18.12, -76.6, 'britain', 'church', 'e', 'The merchants moved across the harbour, and took the money with them.'),
  big('nassau', 'Nassau', 25.08, -77.34, 'pirates', 'tents', 'e', 'A ruined fort, a beach of burnt hulks, and more pirates than townsfolk.'),
  big('bridgetown', 'Bridgetown', 13.1, -59.61, 'britain', 'mill', 'w', 'First landfall from England. Sugar mills to the skyline.'),
  big('amalie', 'Charlotte Amalie', 18.35, -64.95, 'danish', 'fort', 'n', 'A neutral harbour that asks few questions.'),
  big('willemstad', 'Willemstad', 12.12, -68.93, 'dutch', 'gable', 'n', 'The Dutch will sell anything to anybody.'),
  big('martinique', 'Martinique', 14.74, -61.18, 'france', 'church', 'w', 'Saint-Pierre, the busiest French town in the islands, under a sleeping volcano.'),
  big('cap', 'Cap-Français', 19.72, -72.1, 'france', 'church', 'e', 'A young town growing fast on sugar.'),
  big('charlestown', 'Charles Town', 32.78, -79.93, 'britain', 'walls', 'e', 'The one walled English town on the mainland.'),
  small('parrot', 'Parrot Cay', 22.75, -74.35, 'pirates', 'e', 'Four little harbours round one lagoon, and nobody in charge.'),
  small('stjohns', 'Antigua', 17.13, -61.85, 'britain', 'n', "St John's. Sugar, and a law for everything."), small('english', 'English Harbour', 17.0, -61.76, 'britain', 'e', 'A snug hole to hide from a hurricane.'),
  big('stkitts', 'St Kitts', 17.33, -62.75, 'britain', 'fort', 'w', 'Basseterre, a sugar town. French until four years ago.'), small('nevis', 'Nevis', 17.1, -62.55, 'britain', 's', 'Charlestown. Rich, small and raided in 1706.'),
  small('anguilla', 'Anguilla', 18.22, -63.05, 'britain', 'e', 'Dry, poor and stubborn.'), small('statia', 'Oranjestad', 17.48, -62.99, 'dutch', 'n', 'An open road under Fort Oranje.'),
  big('guadeloupe', 'Guadeloupe', 16.0, -61.73, 'france', 'fort', 'w', 'Basse-Terre, under Fort Saint-Charles. Burned twice, rebuilt twice.'), small('petitgoave', 'Petit-Goâve', 18.43, -72.87, 'france', 'w', 'The old buccaneers drank here.'),
  small('leogane', 'Léogâne', 18.55, -72.63, 'france', 'e', 'Where the governor sits, for now.'), small('portdepaix', 'Port-de-Paix', 19.94, -72.9, 'france', 'w', 'It used to be the capital.'),
  small('tortuga', 'Tortuga', 20.06, -72.75, 'france', 'n', 'The buccaneers have gone. The stories have not.'), small('vache', 'Île-à-Vache', 18.07, -73.63, 'france', 's', 'A quiet anchorage. Morgan lost a ship here.'),
  small('harbour', 'Harbour Island', 25.5, -76.63, 'britain', 'e', 'Thirty families, who sell food to pirates.'), small('eleuthera', 'Eleuthera', 25.0, -76.15, 'britain', 'e', 'Fifty families on a very thin island.'),
  small('abaco', 'Abaco', 26.5, -77.0, 'britain', 'e', 'People who left Nassau when the pirates came.'), small('turk', 'Grand Turk', 21.47, -71.14, 'none', 'e', 'Bermudians come here each year to rake salt.'),
  small('tortola', 'Tortola', 18.45, -64.62, 'britain', 's', 'Thirty-eight families.'), small('gorda', 'Spanish Town', 18.46, -64.4, 'britain', 'e', 'Fifty-four families, one gun and no fort.'),
  small('speights', 'Speightstown', 13.27, -59.64, 'britain', 'n', 'They call it Little Bristol.'), small('blackriver', 'Black River', 18.03, -77.85, 'britain', 's', 'A landing place at a river mouth.'),
  small('bluefields', 'Bluefields Bay', 18.17, -78.03, 'britain', 'w', 'Good fresh water, and no questions.'), small('negril', 'Negril', 18.3, -78.35, 'britain', 'n', 'An anchorage, and not much of one.'),
  small('trinidad', 'Trinidad', 21.75, -79.98, 'spain', 's', 'Tobacco out, smuggled goods in.'), small('baracoa', 'Baracoa', 20.35, -74.5, 'spain', 'e', 'The oldest town in Cuba.'),
  small('matanzas', 'Matanzas', 23.05, -81.58, 'spain', 'e', 'Founded in 1693, on a good deep bay.'), small('belize', 'Belize River', 17.5, -88.2, 'none', 'e', 'Logwood cutters, up to their knees in water.'),
  small('trist', 'Trist', 18.64, -91.83, 'spain', 'n', 'The Spanish have just thrown the logwood cutters out.'), small('miskito', 'Bluefields', 12.01, -83.77, 'miskito', 'e', 'The Miskito hold this coast. The Spanish never have.'),
  small('riohacha', 'Riohacha', 11.54, -72.91, 'spain', 'n', 'Pearls, and people who come to steal them.'), small('marta', 'Santa Marta', 11.24, -74.21, 'spain', 'n', 'Raided so often they hardly unpack.'),
  small('cabello', 'Puerto Cabello', 10.47, -68.02, 'spain', 'n', 'Spanish on paper. The Dutch do the trading.'), small('cumana', 'Cumaná', 10.46, -64.17, 'spain', 's', 'A fort on a hill, over a warm sea.'),
  small('pampatar', 'Pampatar', 11.0, -63.8, 'spain', 'n', 'The old pearl island.'), small('spain', 'Port of Spain', 10.67, -61.52, 'spain', 'w', 'A few fishermen.'),
  small('pensacola', 'Pensacola', 30.35, -87.3, 'spain', 'e', 'A wooden fort on a white beach.'), small('dauphin', 'Dauphin Island', 30.26, -88.21, 'france', 's', 'The port for French Mobile.'),
];
/** The flag each place flew in history. PLACES holds the flag of today, which a captain can change (see towns.js). */
export const BORN = Object.fromEntries(PLACES.map((p) => [p.id, p.flag]));
/** Words written across the water and the land. size is in miles; bend curves the line. */
export const NAMES = [
  { text: 'Gulf of Mexico', lat: 25.6, lon: -91.2, size: 74, tilt: -4, bend: 0.1 }, { text: 'Caribbean Sea', lat: 14.4, lon: -74.2, size: 92, tilt: 3, bend: -0.09 }, { text: 'The Western Ocean', lat: 28.6, lon: -68.6, size: 80, tilt: 5, bend: 0.12 },
  { text: 'Windward Passage', lat: 19.48, lon: -73.93, size: 9, tilt: 76, bend: 0 }, { text: 'Straits of Florida', lat: 24.05, lon: -80.0, size: 16, tilt: -14, bend: 0.1 }, { text: 'The Great Bahama Bank', lat: 23.0, lon: -77.75, size: 13, tilt: 46, bend: 0.05 }, { text: 'Mosquito Coast', lat: 13.4, lon: -82.6, size: 20, tilt: 84, bend: 0 }, { text: 'Bay of Honduras', lat: 16.85, lon: -86.7, size: 17, tilt: 0, bend: 0 },
  { text: 'Florida', lat: 28.0, lon: -81.55, size: 24, tilt: 62, land: true }, { text: 'Cuba', lat: 21.75, lon: -78.55, size: 26, tilt: 28, land: true }, { text: 'Hispaniola', lat: 19.2, lon: -70.6, size: 19, tilt: 4, land: true }, { text: 'Jamaica', lat: 18.24, lon: -77.55, size: 11, tilt: 4, land: true },
  { text: 'New Spain', lat: 27.4, lon: -98.0, size: 30, tilt: -80, land: true }, { text: 'Yucatán', lat: 19.9, lon: -88.9, size: 30, tilt: -14, land: true }, { text: 'The Spanish Main', lat: 9.05, lon: -67.4, size: 40, tilt: 0, bend: 0, land: true }, { text: 'Carolina', lat: 33.0, lon: -83.2, size: 44, tilt: -8, land: true }, { text: 'Honduras', lat: 14.7, lon: -86.3, size: 32, tilt: 4, land: true },
];
/** Ranges of hills: a line of points, how tall they stand, and how thick they lie. */
export const RANGES = [
  [[[24.8, -98.2], [22, -98.3], [20, -97.4], [18.2, -96.6], [17, -95.2]], 46], [[[16.6, -94], [15.6, -92], [14.7, -90.3], [14.2, -88.4], [13.6, -86.4]], 44], [[[12.9, -85.6], [11, -84.6], [10, -83.8], [9, -82.6], [8.5, -81]], 38],
  [[[7.8, -76.4], [8.4, -75.2]], 36], [[[10.7, -73.8], [10.8, -73.4]], 58], [[[8.2, -73], [9.6, -72.9], [10.4, -72.7]], 40], [[[8.2, -71.4], [9.2, -70.2], [10.1, -68.6], [10.25, -66.6], [9.9, -64.8]], 42],
  [[[20, -77.2], [20.1, -76.2], [20.25, -75]], 26], [[[21.95, -80.1], [21.9, -79.8]], 17], [[[22.6, -83.7], [22.85, -83]], 18], [[[18.1, -76.6], [18.2, -76.9]], 19], [[[19.35, -72], [19.05, -71.2], [18.8, -70.5]], 34], [[[18.35, -73.6], [18.35, -72.6]], 20], [[[18.2, -66.8], [18.15, -66.1]], 17],
  [[[34, -85], [33.4, -86]], 34], [[[14.8, -61.12]], 20], [[[16.05, -61.67]], 19], [[[15.42, -61.35]], 18], [[[13.85, -61]], 17], [[[13.25, -61.2]], 16], [[[17.35, -62.8]], 13], [[[12.1, -61.68]], 13],
];
