// THE NUMBERS TO TWEAK. Change one here, then build again; nothing else needs touching.
// Distances are metres on the board (a boat length is 20), times are seconds of play unless it says days, money is silver.
export const TWEAKS = {
  // The painted look. The old drawn one has no numbers to change
  look: {
    light: 1.0,       // how bright the whole picture is: 1.1 is a tenth brighter
    colour: 1.02,     // how strong the colours are: 1 is as they come, 0 is grey
    glow: 0.42,       // how much bright things glow
    corners: 0.85,    // dark in corners and under things: 0 is none
    rays: 0.5,        // beams of light when you look towards the sun
    edge: 0.26,       // how dark the edges of the picture go
    cover: 0.52,      // how much of the sky the clouds take on a fair day
    skyTurns: 48,     // pictures over which a new painting of the clouds is spread: more is easier on the computer
    wakeLasts: 7,     // seconds for a wake to fade to a third
    wakeSpan: 460,    // metres of sea round you in which wakes are kept
    hullEdge: 0,      // how dark the edge of a hull is drawn when she is near: 0 is none, 0.45 is plain to see. Off until it has been looked at and agreed
    cloudShade: 0,    // how much sun a cloud takes off the sea under it: 0 is none, 0.7 is plain to see. Off until it has been looked at and agreed
    seabed: 1.5,      // how bright the net of light on the sand is, where it is shallow: 0 is none
    surfaces: 1,      // painted plaster and tiles on the houses: 0 is plain colour
    sunHigh: 0.16,    // how strongly the sun sparkles on the sea seen from high up: 1 is as strong as close by, which burns out to white
    lampsAshore: 1,   // how brightly the tavern's lamps and lit windows light what is round them when you walk ashore at night: 0 is not at all
    lampsOnSea: 1,    // how bright lanterns shine back off the water at night: 0 is not at all
  },
  // What you hear. How fast each kind of sound fades with distance is in sound.js
  sounds: {
    echo: 1,          // how much harbours and streets throw the sound back: 0 is none
    hush: 0.5,        // how far the sea and wind drop under your own guns: 0.5 is half as loud (6 dB)
    hushFor: 0.8,     // and for how many seconds
    creak: 6,         // seconds, more or less, from one creak of the timbers to the next
    harbour: 700,     // this near a jetty the guns echo off the land
  },
  // The band in the tavern. How loud, 0 to 1
  music: {
    street: 0.06,     // far down the street
    door: 0.7,        // outside, by the bar
    inside: 1,        // when you have walked in
    hush: 0.4,        // while somebody speaks to you: 0.4 of what it was
  },
  // A ship under a jury mast, yours or anybody's
  jury: {
    speed: 0.6,       // her best speed beside what so small a sail would give a sound ship
    lay: 20,          // degrees further off the wind than a whole sloop: nobody points closer than this
    worse: 2,         // and a ship that points badly already loses this much more. Any more, and the biggest could never work off a lee shore
  },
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
    talk: 240,        // seconds of forgetting to a day at sea: how fast the ships in other ports stop talking about your last prize
    room: 800,        // a meeting starts at least this far from every edge: 40 boat lengths
    // Running from a hunter met on the chart. even: chance in a hundred with two ships alike; pace: added for being as fast again; point: for each degree closer to the wind you can lie; dark: at night
    odds: { even: 50, pace: 150, point: 1.5, dark: 15, least: 10, most: 90, wind: 14 },
  },
  // The sea: waves that build and die, and flat water behind the land
  seas: {
    port: 5,          // met this near a harbour on the chart, in miles, and you are in its waters; further off there is only open sea, with no land at all
    coast: 14,        // on the open sea, the coast on the horizon is never nearer than this, in miles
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
  // How big the boards are, in metres along each side, and which places share one
  boards: {
    usual: 3200,      // a great or middling port with its waters, and the open sea
    small: 2800,      // a sleepy little town. Not much less: a chase needs room, and the edge counts as getting away
    shown: 2600,      // beyond this a ship is followed but not drawn
    people: 1500,     // beyond this a town is houses only: its tavern and the people in it are left out
    // Places on one board. turn: which way it lies, so that the jetties face the right way (180: they face west).
    // at: metres east and south of the first place. A sloop makes about 750 metres a minute with a fair wind, and 300 dead against it.
    // cays: small islands taken along with each place
    groups: {
      leewards: { name: 'the Leeward Islands', size: 7800, turn: 180, cays: 1, at: { stkitts: [0, 0], nevis: [1500, 1850], statia: [-1900, -1400], anguilla: [-2000, -3700] } },
    },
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
  // On foot in a town, in metres a second
  ashore: { walk: 3.6, run: 7.5 },
  // Better guns, from a shipyard. Loading and straightness are in yard.js
  crews: { sails: [0.65, 1.4, 2.4] }, // how fast sails go up and come down with a green, an able and a crack crew. 1 is full sail in 14 seconds on a sloop: so 21, 10 and 6 seconds. It is the same for every ship
  // Sword fights on Easy: how the other man compares with himself on Normal. 1 is no different
  swords: {
    warn: 1.22,       // how long you see his blow coming
    rest: 1.2,        // how long he waits between blows
    guard: 0.88,      // how often he stops yours
    feint: 0.5,       // how often he tries to fool you
    bite: 0.78,       // how hard he hits
    read: 0.75,       // how often he sees through your own feints
    wind: 0.92,       // how fast he gets his breath back
  },
  guns: { further: 1.15 }, // how far they carry beside ordinary guns, with every kind of shot: 1 is no further. Against a fort they reach no further than others
  // What the captain writes down
  tips: {
    last: 24,         // days that the gold ring stays on the chart round the last place you were told of
    gone: 45,         // days after a treasure fleet was to gather that it stays in the calendar
  },
  // Raking: every ball is judged by itself, by where it goes in and how squarely
  rake: {
    within: 0.55,     // as a gun comes to bear it is laid within this much of her width, seen from where you are: 1 is out to the very edge
    seen: [25, 45],   // degrees off her stern or bow: nearer than the first the guns aim for it, and beyond the second they aim for all of her
    end: 0.8,         // how close to the very end they aim: 1 is right at it
    glance: 0.55,     // the harm done by a ball that barely grazes her side; one that strikes square does 1
    crew: 0.85,       // how much worse it is for the crew, for each breadth of deck the ball crosses beyond the first
    grape: 0.15,      // the same for grape, which her timbers mostly stop
    most: 2.9,        // breadths of deck at which a ball is spent
    bow: 0.8,         // how squarely shot from ahead strikes the round of the bow; the flat of the stern is 1
    ends: 1.15,       // harm to the hull through the thin planking of stern or bow
    called: 1.7,      // breadths of deck a ball must cross before the lookout calls it a rake
  },
  // Flags and windmills
  flags: {
    calm: 2, wind: 0.14, // how fast a flag ripples: this, and this much more for each knot of wind. About 6 is one flap a second
    mill: [0.1, 0.03],   // how fast a windmill turns, the same way. About 0.6 is six turns a minute
  },
  // Letters. They wait for you in port; deadlines in them start on the day you get them
  letters: { packet: 0.04 }, // the chance, each day at sea, that a packet boat finds you and brings what is waiting
  // Scrap shot: nails, bolts and broken iron. A poor mixture of grape and chain that never runs out, and good for nothing beyond a few boat lengths
  scrap: { range: 60, speed: 110, hull: [0, 0.4], rig: [1.5, 3.5], crew: [2, 4], aloft: 0.35, lift: 0.2, strain: 0.3 }, // metres it carries (grape 120, chain 200), how fast it flies, and the least and most harm from each gun (grape 4 to 8 of the crew, chain 5 to 9 of the rig)
  // The telescope, when you point it at a place and not at a ship
  glass: {
    across: 90,       // metres of shore you see from side to side; smaller brings it nearer
    mouse: 0.002,     // how far it turns with the mouse
    edge: 0.12,       // this part of the window at each side keeps it turning, since the mouse can go no further
    sweep: 55,        // degrees a second it turns there, or with the arrow keys
  },
  // Fighting forts
  forts: {
    off: 240,         // metres off that your ships like to lie when you send them against one
    lie: [170, 320],  // between these distances they take in sail and lie still, broadside to it, to fire
    reach: 0.9,       // how much of their full range your gunners will use against a fort. Against a ship it is about two thirds
    pace: 0.55,       // how fast they load and lay while lying still, where 1 is as fast as in a sea fight
    found: 0.5,       // how much less the fort's shot strays at one of them lying still, once it has her range: 1 is no less
    swing: 3,         // degrees a second that a ship lying so can be hauled round by her cable
    baulked: 12,      // seconds with loaded guns and a friend in the way before she shifts her berth
    aid: 1500,        // metres within which a warship will come to help, or to help you
    wait: 12,         // seconds before the first of them stirs
    few: 6,           // with no more men than this left inside, a fort gives up as soon as your boats land
    bigger: 0.1,      // how much stronger a garrison is for each ship beyond two that follows you
  },
  // How many ships may sail together, your own and a partner's counted
  fleet: {
    usual: 4,         // for anybody
    high: 5,          // for an Admiral of privateers, or a Commodore of the pirates
    rank: 4,          // the step on either ladder that brings the fifth: 4 is the second highest
    big: 3,           // with this many ships following you, forts, convoys and invasions are a little stronger
    guard: 650,       // an enemy ship this near, while you attack a fort, draws off some of your fleet
    split: 3,         // with this many ships or more only half go for her, and the rest keep at the fort; with fewer, all go
    left: [450, 200], // metres astern at which the lookout says that a ship of yours cannot keep up, and how near she must come before he says it again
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
    theirs: 240,      // seconds for which a ship that has fired at you may be fired on, with no questions asked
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
  // A ship of yours that goes round to a beach by herself while you are in port. Seconds
  beach: {
    ask: 30,          // weed, in the hundred, at which her mate asks to go
    worth: 12,        // and at which you may send her yourself
    time: 240,        // from your word until she is back at her anchor, or about: one tide
    out: 60,          // of that, standing out to sea
    home: 60,         // and coming in again
    shy: 30,          // longer than that, if you would see her vanish or appear
    wait: 5,          // after you tie up before anybody asks, and between one mate and the next
    hail: 8,          // when he stops you in the street: how long you may walk on and still answer him
  },
  // Lively harbours
  // Day and night, when it is chosen in Options. Seconds; the four together are one whole day
  hours: {
    day: 320, dusk: 45, night: 70, dawn: 45,
    start: 40,        // the hour a new captain begins at, in seconds after sunrise
    seen: 0.5,        // at night others notice you from this part of the distance by day, with your lanterns lit
    unlit: 0.25,      // and with your lanterns out
    eye: 0.5,         // how far off you can make them out, in the same way
    hull: 420,        // metres beyond which you see only a ship's lanterns at night
    fort: 0.7, dim: 0.45, stray: 1.7, // how near you must be before a hostile fort wakes, lit and unlit; how much wider its shot goes at night
    hidden: { far: 0.55, stray: 2.8 }, // with your lanterns out: the part of its range at which the fort can still make you out to fire on, and how much wider its shot goes
    flash: 6,         // seconds for which the flash of her own guns shows where a ship is
    hail: { fort: 250, ship: 190, wait: 20 }, // metres at which a fort or a man-of-war challenges a ship with no lights, and seconds to answer
    calm: 0.6,        // how often the wind dies to almost nothing at dusk near land, as a part of one
    breeze: [6, 9],   // knots of the breeze off the shore, until morning
    mainland: [1200, 10], // only land this big sends one out (square sea miles: Jamaica and Puerto Rico do, Barbados and the Bahamas do not), and only this many miles from it
    tavern: 5,        // more men at each table in a tavern at night
  },
  harbour: {
    big: [8, 10],     // sail in a great port on any day, those coming and going counted in
    most: 12,         // with a treasure fleet or a famous captain in port as well, the ordinary ships make room until there are no more than this
    mid: [6, 8],      // in a middling port, and in a pirate haven
    middling: ['statia', 'stjohns', 'english', 'speights', 'tortuga', 'petitgoave', 'leogane', 'trinidad', 'matanzas', 'marta', 'cabello', 'cumana', 'portdepaix'],
    small: [4, 5],    // in a small town
    moving: { big: [4, 5], mid: [3, 4], small: [2, 3] }, // how many of them are coming and going; the rest lie at anchor
    rows: { off: 115, gap: 96, lane: 74, deep: 5, wide: 5 }, // metres: from the jetty to the first row, between ships, half the width of the open way in; then how many rows, and how many ships on each side of the way
    lies: [500, 3000], // seconds one of them lies there before she sails
    light: 0.65,      // how many of those at anchor have landed their cargo already, as a part of one
    watch: 'privateer', // the kind of guard ship a middling port has (traffic.js); a great port has a frigate or a privateer brigantine
    great: { ports: ['havana', 'portroyal'], stay: 20, turns: 3 }, // the great naval ports: for one spell of this many days in every so many, the guard ship there is a fifty-gun ship
    guard: 10,        // seconds before the guard ship moves, when you attack or board somebody there
    shut: 25,         // days a nation's port stays closed to you after you attack or board a ship under its windows
    haven: { shut: 12 }, // the same for a pirate haven, when you rob a ship in its own harbour. What the captains think of it is `guest`, under careers
    rescue: [10, 0.3], // by day in a great port, men come off in boats to help a ship you board: this many, and this many more for each of your own crew
    fort: 12,         // seconds after that before its fort may fire on you
    unseen: 0.7,      // how often nobody ashore notices a boarding by night with your lanterns out, as a part of one. Gunfire is always noticed
    greedy: 0.4,      // each further ship you board there the same night: the chance is multiplied by this
    aside: 60,        // metres farther from the way in than the other ships that the guard ship lies
    sight: 900,       // how far off she sees it, in metres
    row: { far: 700, secs: 3.5, speed: 6 }, // at anchor within this many metres of the jetty you can have yourself rowed ashore; seconds you watch the boat pull away, and how fast it goes
    boats: { big: 6, mid: 3, small: 1, speed: 2.6, wait: [12, 45] }, // rowing boats; how fast; how long they lie alongside
    plain: [250, 210], // metres beyond which a ship at anchor is drawn the simple way, and nearer than which she is drawn in full again
    made: 4,          // ships about off a town you gave to the pirates: fewer traders call there
    slow: 24,         // fewer pictures a second than this, and the extra ships at anchor go first
  },
  // Buying and selling. A bigger number for drop or rise makes a big cargo pay worse
  trade: {
    drop: 0.003,      // how much each ton sold lowers the price, as a part of one
    big: 0.6,         // a great port swallows more: the same, times this
    rise: 0.002,      // how much each ton bought raises the price
    most: 0.6,        // where the merchant's stock ends: the price is up by this much
    forgive: [0.4, 40], // silver off the price on your head there for each ton of honest cargo sold at a profit, and the most for one sale
  },
  // Rank with a nation, and rank among the pirates. One line for each step above the lowest
  rum: {
    price: 4,         // silver a cask in a tavern
    men: 50,          // hands that one cask serves, for one round
    most: 10,         // rounds of it there is room for, besides what lies in the hold
    ton: 4,           // casks in a ton of rum from the hold
    cheer: 9, dull: 2, least: 1, // how much a round lifts their spirits; how much less for each round they have lately had; and never less than this
    fade: 0.35,       // how fast they forget the last rounds, each day
  },
  // The Royal Sovereign. What sinking or taking her does to your fame, and the least the British then want for your head.
  sovereign: { fame: 25, price: 4800 },
  // Who is sent after you when there is a price on your head. over: from this many silver. sent: the parties, one of them picked each time, with about the same guns between them. crew: the fewest men a hunter has.
  hunters: { crew: 45, parties: [
    { over: 0, sent: [['privateer'], ['jamaica', 'bermuda']] }, // 8 or 9 guns a side
    { over: 1600, sent: [['warsloop'], ['corsair'], ['privateer', 'bermuda']] }, // 9 to 12
    { over: 2600, sent: [['frigate', 'bermuda'], ['corsair', 'jamaica'], ['jamaica', 'jamaica', 'bermuda']] }, // 14
    { over: 3600, sent: [['heavy', 'privateer'], ['frigate', 'corsair'], ['warsloop', 'jamaica', 'bermuda']] }, // 19
    { over: 4500, sent: [['fifty', 'warsloop'], ['heavy', 'frigate'], ['frigate', 'privateer', 'jamaica']] }, // 21 to 23
  ] },
  careers: {
    nation: [
      { name: 20, fame: 0, service: 0 },     // Friend of the port. name: good name; service: what you have done for them
      { name: 30, fame: 10, service: 1 },    // Privateer
      { name: 45, fame: 25, service: 6 },    // Commodore
      { name: 60, fame: 45, service: 14, orders: 3 }, // Admiral of privateers. orders: governor's orders carried out for them
      { name: 75, fame: 60, service: 25, orders: 3 }, // Knight, or Don
    ],
    pirate: [
      { prizes: 3, fame: 0, standing: 0 },   // One of the Brethren. prizes: taken under the black flag; standing: what the other captains think of you
      { prizes: 5, fame: 20, standing: 12 }, // A seat at the captains' table: and a venture with one of them
      { prizes: 8, fame: 35, standing: 25 }, // Captain of note: and a man-of-war or a fort taken
      { prizes: 12, fame: 50, standing: 40 }, // Commodore: the captains vote
      { prizes: 15, fame: 65, standing: 55 }, // Admiral of the Black: and a haven won, and held against a fleet
    ],
    service: { order: 2, prize: 0.5, warship: 1.5, battle: 3, town: 3, pirate: 1 }, // what each thing you do for a nation counts
    regard: { prize: 1.5, warship: 6, fort: 8, venture: 10, generous: 3, freed: 10, haven: 20, held: 25, sold: -18, robbed: -10, guest: -12, letter: -15, pardon: -10 }, // and what the pirates make of what you do
    apart: 30,        // days between one promotion by a nation and the next
    town: [20, 15],   // good name for handing a town to a nation: on the day you take it, or later on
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
  // Racing round the buoys, from the bigger ports
  racing: { ships: ['sloop', 'jamaica', 'privateer', 'warsloop', 'schooner'], // what may enter an open race
    classes: ['sloop', 'jamaica', 'schooner'], // what a port will lend you all, for a race between ships of one kind
    haste: 2.4,       // how many times faster than life ships move in a race (at sea it is 3). Lower gives you longer to think
    size: 2.5,        // leave this alone: it makes a sloop the size the racing rules were tuned on
    lead: 75,         // seconds from casting off to the starting gun
    prep: 60,         // seconds before the gun when the rules begin to hold
    legs: { short: 130, middle: 180, long: 260 }, // how far it is up to the windward mark
    stakes: [20, 60, 150, 350], // silver to enter, against beginners, handy captains, keen racers and the best
    again: 5,         // days before a port will race you for money again
    fame: [1, 2, 3, 5], // fame for a win against each of them; second place in a big race gets a third
    liked: [1, 2, 3, 4], // and how much better that port's nation thinks of you
    drill: 4,         // how much the crew learn from a race (a crack crew is 100)
    cheer: 8,         // how much a win lifts their spirits
    limit: 25,        // minutes before the race is stopped
    wind: [11, 16],    // knots: a race is only sailed in a breeze between these two
    spill: 0.3,       // how hard she brakes when you spill the wind
    skill: [0.955, 1.02], // how fast the worst and the best captains sail, beside a perfect one: above 1 is a little unfair
    crew: [0.975, 0.99, 1.005], // the same for you, with a green, an able and a crack crew
    spirit: 0.01,     // and this much more or less for a very happy or a very unhappy crew
  },
};
