// KEBUN NUSANTARA — Four-Season Garden: constants, crops and seasons.
// One job: every number the game balances on, in one place.
export const VIEW = { width: 1280, height: 720 };
export const TOPBAR = 54;
export const SIDEBAR = 216;
export const GARDEN = { x: 216, y: 54, width: 848, height: 666 };
export const PLOTS = { cols: 4, rows: 3, w: 196, h: 168, gap: 14, ox: 232, oy: 84 };
export const SEASON_DAYS = 7;
export const YEAR_DAYS = 28;
export const GOAL_COINS = 150;
export const START_COINS = 24;
export const CAN_MAX = 100;
export const WATER_PER_USE = 12;
export const MOISTURE_PER_WATER = 0.55;
export const DRY_RATE = 0.18;

export const SEASONS = [
  { key: 'spring', name: 'Spring', indo: 'Semi', color: '#7ec850', sky: '#bfe8a8', fav: 'bayam' },
  { key: 'summer', name: 'Summer', indo: 'Panas', color: '#f2b134', sky: '#ffe9a8', fav: 'tomat' },
  { key: 'autumn', name: 'Autumn', indo: 'Gugur', color: '#e07840', sky: '#f7c99b', fav: 'jagung' },
  { key: 'winter', name: 'Winter', indo: 'Dingin', color: '#7fb2e0', sky: '#cfe4f7', fav: 'labu' },
];

// Crops: name, growth days, seed price, sell price, favourite season,
// colour at each of the 4 visible stages (sprout, growing, mature, ready).
export const CROPS = {
  bayam: { name: 'Bayam', latin: 'Spinach', days: 3, seed: 4, sell: 9, fav: 'spring', leaf: '#4da34d', fruit: '#8fd07a' },
  cabai: { name: 'Cabai', latin: 'Chili', days: 4, seed: 6, sell: 13, fav: 'summer', leaf: '#3f8f3a', fruit: '#e23b2e' },
  tomat: { name: 'Tomat', latin: 'Tomato', days: 5, seed: 8, sell: 17, fav: 'summer', leaf: '#4a9a44', fruit: '#ef5a3c' },
  jagung: { name: 'Jagung', latin: 'Corn', days: 6, seed: 10, sell: 22, fav: 'autumn', leaf: '#5da24a', fruit: '#f2c531' },
  labu: { name: 'Labu', latin: 'Pumpkin', days: 7, seed: 12, sell: 28, fav: 'winter', leaf: '#4c8f46', fruit: '#e8801e' },
};
export const CROP_ORDER = ['bayam', 'cabai', 'tomat', 'jagung', 'labu'];

export const TOOLS = {
  hoe: { name: 'Hoe', indo: 'Cangkul', key: '1' },
  seed: { name: 'Seeds', indo: 'Benih', key: '2' },
  water: { name: 'Watering Can', indo: 'Ember Siram', key: '3' },
  harvest: { name: 'Harvest', indo: 'Panen', key: '4' },
};
