// Tukang Kopi Rush — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The five things a drink can be built from, in key order (keys 1..5, also clickable). */
export const INGREDIENTS = [
  { id: 'kopi', name: 'KOPI', key: '1', color: '#7a4a2b', dark: '#54331d', text: '#fff7ea' },
  { id: 'susu', name: 'SUSU', key: '2', color: '#f7efdb', dark: '#d9c9a3', text: '#5a4632' },
  { id: 'gula', name: 'GULA', key: '3', color: '#ffd94d', dark: '#d9ae1f', text: '#5a4632' },
  { id: 'es', name: 'ES', key: '4', color: '#a9dcff', dark: '#6fb3e8', text: '#274b63' },
  { id: 'cokelat', name: 'COKELAT', key: '5', color: '#472a18', dark: '#2e1a0e', text: '#ffe9d2' },
  { id: 'air', name: 'AIR', key: '6', color: '#cdeef7', dark: '#7fb8cc', text: '#274b63' },
];

/**
 * Secret recipes: an order that is exactly one of these sequences, in this
 * order, is a named drink. Serving one pays a bonus and makes a fuss.
 */
export const RECIPES = [
  { name: 'PICCOLO', combo: ['kopi', 'kopi', 'air'] },
  { name: 'CAPPUCCINO', combo: ['kopi', 'susu', 'gula'] },
  { name: 'AMERICANO', combo: ['kopi', 'air', 'air'] },
  { name: 'FLAT WHITE', combo: ['kopi', 'susu', 'susu'] },
  { name: 'ESPRESSO', combo: ['kopi', 'kopi', 'kopi'] },
];

/** The recipe an order spells, or null when it is an ordinary drink. */
export function recipeOf(order) {
  for (const recipe of RECIPES) {
    if (recipe.combo.length === order.length && recipe.combo.every((id, i) => id === order[i])) return recipe;
  }
  return null;
}

/** Customer slots along the counter, left to right; slot 0 has waited longest. */
export const SLOTS = 3;

export const LIVES = 3;

/** Wave tuning: how the rush grows. patience and spawn gap shrink, orders grow. */
export const WAVE = {
  serveQuotaBase: 4, // serves needed = serveQuotaBase + wave number
  patienceBase: 46, // seconds of patience on wave 1
  patiencePerWave: 3.2, // seconds less each wave
  patienceMin: 17,
  spawnBase: 2.6, // seconds between new customers on wave 1
  spawnPerWave: 0.22,
  spawnMin: 1.1,
  orderBase: 2, // shortest order, wave 1
  orderGrowth: 0.55, // longest order grows by this each wave
  orderMax: 6,
  vipFromWave: 2,
  vipChance: 0.12,
  rushFromWave: 3, // jam sibuk: patience drains twice as fast for a while
  rushSeconds: 8,
  bannerSeconds: 2.6, // wave banner / breather length
};

export const SCORE = {
  perIngredient: 20,
  patienceBonus: 34, // times the fraction of patience left when served
  vipMultiplier: 2,
  streakStep: 0.1, // combo multiplier grows by this per serve in a streak
  streakCap: 2,
  wrongPenalty: 5,
  recipeBonus: 75, // flat bonus for serving a secret recipe
};

export const SMILE = { streakPerCharge: 5, maxCharges: 2, patienceRefill: 0.4 };

export const PALETTE = {
  wall: '#f3e3c2',
  wallShadow: '#e6d0a4',
  awningA: '#c8451f',
  awningB: '#f7efdb',
  board: '#2e4638',
  boardFrame: '#7a4a2b',
  counter: '#8a5a33',
  counterTop: '#a9713f',
  floor: '#d9b98a',
  ink: '#33241a',
  cream: '#fff7ea',
  muted: '#8a715a',
  good: '#3f9e4d',
  warn: '#e8a11f',
  bad: '#d93b2b',
  gold: '#f2b21b',
  panel: '#fff7ea',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'tukang-kopi-rush.best';

/** On-screen layout (logical coordinates), shared by renderer and input. */
export const LAYOUT = {
  hudHeight: 64,
  counterY: 500,
  slotX: [200, 430, 660],
  customerBaseY: 492,
  cupX: 872,
  cupY: 316,
  cupW: 196,
  cupH: 158,
  ingredientX: 36,
  ingredientY: 600,
  ingredientW: 128,
  ingredientH: 88,
  ingredientGap: 12,
  serveBtn: { x: 900, y: 600, w: 160, h: 88 },
  trashBtn: { x: 1076, y: 600, w: 168, h: 40 },
  smileBtn: { x: 1076, y: 652, w: 168, h: 40 },
};
