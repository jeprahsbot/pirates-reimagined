// THE NUMBERS TO TWEAK. Change one here, then build again; nothing else needs touching.
// Distances are metres on the board (a boat length is 20), times are seconds of play unless it says days, money is silver.
export const TWEAKS = {
  // How captains keep clear of other ships. Metres of open water between the two hulls, bow to stern
  steering: {
    anchored: 26,     // round a ship at anchor or at a jetty
    moving: 24,       // round one under way
    company: 12,      // between ships that sail together
    look: 280,        // how far ahead she looks for one lying in her way
  },
  // Getting away from a ship that is after you
  escape: {
    lead: 600,        // how far ahead you must be: 30 boat lengths
    hold: 20,         // and for how many seconds
    show: 160,        // from this lead on, the line on the screen counts it
    edge: 60,         // this near the edge of the board counts as the open sea
    room: 800,        // a meeting starts at least this far from every edge: 40 boat lengths
  },
  // The sea: waves that build and die, and flat water behind the land
  seas: {
    high: 1,          // wave height: 1.2 is a fifth higher everywhere, 0.8 a fifth lower
    grow: 100,        // seconds for the waves to come most of the way up to a new wind
    gale: 35,         // the same in a gale, over 26 knots
    fade: 240,        // and to die away when it drops
    lee: 900,         // how far behind the land the water is flatter
    flat: 0.2,        // what is left of the waves close under it: 0 is a mill pond
    big: 0.95,        // wave height (metres, more or less) from which a following sea shoves her stern about: about 19 knots of old wind
    shove: 5,         // how hard, in degrees a second, on the face of a wave
    grace: [2, 3.2, 5], // seconds from "By the lee!" to the first shove that can gybe her: green, able, crack crew
  },
  // The helmsman and the quartermaster
  advice: {
    gap: 40,          // seconds between any two remarks
    again: 200,       // before either says the same thing again
    show: 9,          // how long his words stay up
    rich: 1500,       // silver in the chest before the quartermaster mentions it
    death: { each: 0.006, most: 0.3, surgeon: 0.5 }, // the chance that either is killed in a fight: for each hand lost, at most, and what a surgeon multiplies it by. each: 0 means they never die
  },
  // Treasure convoys. Where each one goes, and when, is in convoys.js
  convoys: {
    pace: 85,         // miles a day they make good
    see: 40,          // miles at which you raise one at sea
    again: 2,         // days before you raise the same one again, if you let it go by
    wake: 14,         // seconds after you attack one of them before an escort comes for you
    first: 25,        // seconds into a new game before the quartermaster tells you of the Silver Fleet
    hail: 170,        // metres at which a passing ship may shout news of a fleet
    turns: 45,        // seconds between one escort giving up, or going down, and the next one coming
  },
  // Invasion fleets
  invasion: {
    first: [18, 32],  // days before the first one of a new game: between these two
    gap: [45, 80],    // days between the end of one and the start of the next
    gather: 14,       // days they lie in port before they sail
    pace: 75,         // miles a day they make good
    fight: 12,        // days they fight over the town, if you do not settle it
    home: 14,         // days in which the survivors can be met, limping home
    keep: 180,        // days before a treaty gives the town back: 0 means never
    town: 0.5,        // how much the town's own guns and men help the defenders: 0 is no help
    sides: { name: 8, price: 60 },   // for joining: good name you gain with your side, and silver put on your head by the other
    won: { name: 18, off: 250, silver: 700 }, // if your side wins: good name, silver taken off your price with them, and your share
    lost: { name: 6 },               // if it loses, they still remember who stood by them
    volley: [11, 18], // seconds between one broadside and the next in the battle round you
    hurt: 0.45,       // how much each gun of a broadside does: higher makes the battle shorter
    next: 40,         // seconds after one enemy is done with you before the next comes
  },
  // How news of great fleets travels, and how it fades on the chart
  news: {
    pace: 110,        // miles a day that talk travels
    slow: 1,          // and days before anybody talks at all
    old: 30,          // days after which nobody bothers to tell it
    vague: 480,       // miles beyond which they are not sure of the place
    fade: 25,         // days before a mark on your chart is gone
  },
  // Mayors and planters in the small towns
  bosses: {
    fresh: 12,        // days before one of them has a new job for you
    letter: [35, 0.3], // silver for carrying a letter: this much, and this much more for each mile
    goods: 1.35,      // what he pays for goods he has asked for, against the usual price
    pirate: [160, 300], // silver for ridding him of a pirate: between these two
    name: 3,          // good name with his nation for each job done
    bribe: { price: 0.18, least: 20, off: 0.25, most: 160, every: 25 }, // a bribe costs this part of the price on your head, and at least this; it takes this part of the price off, and at most this; days before he will do it again
    gossip: 6,        // days before he has something new to tell
  },
  // Fighting forts
  forts: {
    off: 240,         // metres off that your ships like to lie when you send them against one
    aid: 1500,        // metres within which a warship will come to help, or to help you
    wait: 12,         // seconds before the first of them stirs
    bigger: 0.1,      // how much stronger a garrison is for each ship beyond two that follows you
  },
  // How many ships may sail together, your own and a partner's counted
  fleet: {
    usual: 4,         // for anybody
    high: 5,          // for an Admiral of privateers, or a Commodore of the pirates
    rank: 4,          // the step on either ladder that brings the fifth: 4 is the second highest
    big: 3,           // with this many ships following you, forts, convoys and invasions are a little stronger
    beside: 60,       // metres between the two columns when more than two follow you
  },
  // Shots that hit the wrong ship
  mistakes: {
    secs: 12,         // how long they hold their fire while you may say sorry
    base: 20,         // silver it costs to be forgiven, and
    hit: 6,           // this much more for each shot that struck her
    navy: 2,          // times that for a man-of-war
    again: 2,         // times that for a second accident with the same nation
    soon: 20,         // days for which the first is remembered
    name: 6,          // good name it costs instead, if you have not got the silver
    ram: 12,          // a bump that does more harm than this is no accident
    hoist: 5,         // seconds the black flag takes to go up
    betray: 2,        // how many times the usual good name it costs to turn on a friend
  },
  // At your own anchor
  anchor: {
    weigh: 9,         // seconds to get the anchor up
    cut: 2,           // seconds to cut the cable instead; the next anchor costs
    cable: 40,        // this much silver, in the next port
    scrub: 90,        // seconds to clean one side at the waterline
    clean: 0.5,       // how much of the weed that takes off, both sides done
  },
  // Lively harbours
  harbour: {
    busy: 0.35,       // on how many days in a hundred, as a part of one, a big port is crowded
    ships: [8, 10],   // how many sail are there then
    haven: 4,         // ships about off a town you gave to the pirates: fewer traders call there
    slow: 24,         // fewer pictures a second than this, and the extra ships at anchor go first
  },
  // Rank with a nation, and rank among the pirates. One line for each step above the lowest
  careers: {
    nation: [
      { name: 20, fame: 0, service: 0 },     // Friend of the port. name: good name; service: what you have done for them
      { name: 30, fame: 10, service: 1 },    // Privateer
      { name: 45, fame: 25, service: 4 },    // Commodore
      { name: 60, fame: 45, service: 8 },    // Admiral of privateers
      { name: 75, fame: 60, service: 13 },   // Knight, or Don
    ],
    pirate: [
      { prizes: 3, fame: 0, standing: 0 },   // One of the Brethren. prizes: taken under the black flag; standing: what the other captains think of you
      { prizes: 5, fame: 20, standing: 12 }, // A seat at the captains' table: and a venture with one of them
      { prizes: 8, fame: 35, standing: 25 }, // Captain of note: and a man-of-war or a fort taken
      { prizes: 12, fame: 50, standing: 40 }, // Commodore: the captains vote
      { prizes: 15, fame: 65, standing: 55 }, // Admiral of the Black: and a haven won, and held against a fleet
    ],
    service: { order: 2, prize: 0.5, warship: 1.5, battle: 3, town: 3, pirate: 1 }, // what each thing you do for a nation counts
    regard: { prize: 1.5, warship: 6, fort: 8, venture: 10, generous: 3, freed: 10, haven: 20, held: 25, sold: -18, robbed: -10, letter: -15, pardon: -10 }, // and what the pirates make of what you do
    lost: 150,        // silver on your head at which a nation takes your rank away
    trade: 0.03,      // for each step, how much better the prices in their ports are
    pension: 400,     // silver a knight is given every three months
    share: [150, 450], // silver a month that the other captains send the Admiral of the Black
    feared: 0.08,     // how much likelier ships are to strike to the black flag of a Captain of note
    fence: 0.04,      // for each step among the pirates, how much more a haven gives for a stolen ship
    orders: { days: 90, pay: [300, 260] }, // days to carry out a governor's order; silver for it, and more for each rank you hold
  },
  // A town given to the pirates
  havens: {
    most: 3,          // how many you may make
    cut: [60, 260],   // silver a month put by for you: between these two
    name: 12,         // good name it costs with every nation
    price: 600,       // silver the old owner puts on your head
    fleet: [50, 100], // days before the old owner sends a fleet to take it back
  },
  // A crew that has had enough. Pirates only: the crew of a privateer slip away in port instead
  mutiny: {
    sour: 35,         // spirits below this are unhappy (100 is the best)
    grumble: 14,      // days of that before the quartermaster warns you
    spot: 7,          // and days more before the black spot
    days: 10,         // days you then have to win them over
    won: 52,          // spirits that settle it
    loyal: 12,        // hands who stay with you if you lose
    leave: 0.06,      // part of an unhappy privateer's crew that slips away in each port
  },
};
