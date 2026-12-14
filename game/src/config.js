// Lantern Fishing — every tuning number, species, spot, gear item and colour.
// An original game: three lantern-lit waters, one rod, and a day's worth of fish.
export const VIEW = { width: 1280, height: 720 };
export const WATER_TOP = 330; // y where the water surface starts
export const PIER_X = 150; // the angler stands on the pier at this x
export const DAY_CASTS = 8; // casts in one day before the day ends
export const DAYS_TOTAL = 3; // a run is three days; beat the coin target to win
export const TARGET_COINS = 500;
export const START_COINS = 20;

// Times of day, in order, one per cast. Each spot shines at its own time.
export const TIMES = [
  { id: 'dawn', name: 'Dawn', sky: ['#ffd9a0', '#ffb27a', '#c97b8a'], sun: '#fff3c4', sunY: 120, water: ['#7fb8c9', '#4a8fa8', '#2f6b84'], hill: '#7a5a7d' },
  { id: 'noon', name: 'Midday', sky: ['#a8dcf0', '#7cc3e8', '#5aa8d8'], sun: '#fffbe0', sunY: 90, water: ['#5fb3d9', '#2f8fc0', '#1f6f9e'], hill: '#4f7d6a' },
  { id: 'dusk', name: 'Dusk', sky: ['#f7a56b', '#e0708a', '#5a4a8a'], sun: '#ffd27a', sunY: 150, water: ['#6b7fae', '#455a8f', '#2c3d68'], hill: '#3d3358' },
];

// The three waters. spot.rare lists the species only this water holds at its best time.
export const SPOTS = [
  { id: 'pier', name: 'Lantern Pier', hint: 'Calm water, steady carp. Best at dawn.', depth: 1.0, fish: ['minnow', 'carp', 'perch', 'koi'] },
  { id: 'pond', name: 'Lily Pond', hint: 'Shallow and weedy. Trout hide under the lilies.', depth: 0.7, fish: ['minnow', 'trout', 'perch', 'catfish'] },
  { id: 'channel', name: 'Deep Channel', hint: 'Dark, fast water. Eels and the rare Moonfin.', depth: 1.4, fish: ['minnow', 'eel', 'catfish', 'moonfin'] },
];

// Species: colour, body shape, base value per kilo, fight strength, where it lives.
export const SPECIES = {
  minnow: { name: 'Silver Minnow', colour: '#c8d6dd', belly: '#f2f6f7', value: 4, fight: 0.5, minKg: 0.1, maxKg: 0.4, shape: 'minnow' },
  carp: { name: 'Sunscale Carp', colour: '#e8a13c', belly: '#f7d08a', value: 9, fight: 0.8, minKg: 0.6, maxKg: 2.4, shape: 'carp' },
  perch: { name: 'Jade Perch', colour: '#5da85a', belly: '#cfe8a8', value: 12, fight: 1.0, minKg: 0.4, maxKg: 1.6, shape: 'perch' },
  trout: { name: 'Mist Trout', colour: '#b06a8a', belly: '#e8b8c8', value: 16, fight: 1.3, minKg: 0.5, maxKg: 2.0, shape: 'trout' },
  catfish: { name: 'Ember Catfish', colour: '#7a5a8a', belly: '#d8c8e8', value: 20, fight: 1.6, minKg: 1.0, maxKg: 3.5, shape: 'catfish' },
  eel: { name: 'Lantern Eel', colour: '#3c6a5a', belly: '#a8d8b8', value: 26, fight: 1.9, minKg: 0.8, maxKg: 2.2, shape: 'eel' },
  koi: { name: 'Ghost Koi', colour: '#f2f2f2', belly: '#ffd9a0', value: 40, fight: 1.4, minKg: 0.8, maxKg: 2.8, shape: 'koi', rare: true },
  moonfin: { name: 'Moonfin', colour: '#8ab8f0', belly: '#d8e8ff', value: 55, fight: 2.2, minKg: 1.2, maxKg: 3.0, shape: 'moonfin', rare: true },
};

// Gear for sale in the shop. rod.cast adds range, rod.line lowers tension gain.
export const RODS = [
  { id: 'bamboo', name: 'Bamboo Rod', price: 0, cast: 0, line: 1.0, desc: 'The rod you started with. Honest and bendy.' },
  { id: 'willow', name: 'Willow Rod', price: 120, cast: 90, line: 0.8, desc: 'Casts farther, line holds a little more.' },
  { id: 'lantern', name: 'Lantern Rod', price: 300, cast: 170, line: 0.6, desc: 'Lantern-lit line. Rare fish come to it.' },
];
export const BAITS = [
  { id: 'bread', name: 'Bread Crumbs', price: 0, bite: 1.0, rare: 0, desc: 'Free, and the minnows love it.' },
  { id: 'worm', name: 'River Worm', price: 40, bite: 0.7, rare: 0.05, desc: 'Bites come sooner; a rare fish may notice.' },
  { id: 'glow', name: 'Glow Lure', price: 150, bite: 0.55, rare: 0.22, desc: 'Glows under water. Rare fish cannot resist.' },
];

// Reel physics, tuned so a catch needs reading, not mashing: a fight lasts
// roughly 8–15 seconds, runs cost distance, and easing off drops tension fast.
export const REEL = {
  reelSpeed: 30, // distance closed per second while reeling
  escapeSpeed: 9, // distance gained per second while slack
  runSpeed: 26, // extra distance a running fish gains per second
  tensionGain: 42, // tension per second while reeling — holding flat-out snaps the line
  tensionDrop: 60, // tension lost per second while slack — easing off recovers fast
  runTension: 14, // extra tension per second while the fish runs
  hookWindow: 1.1, // seconds to strike after the bite
  maxDistance: 100,
  maxTension: 100,
};

export const COLOURS = {
  ink: '#22303a',
  panel: 'rgba(16, 32, 40, 0.82)',
  panelEdge: '#f7d08a',
  paper: '#fdf6e3',
  gold: '#f7c948',
  red: '#e05a4e',
  green: '#7bc96f',
};
