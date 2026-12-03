// Tukang Kopi Rush — the rules and the state, with no drawing and no browser in it.
// You are the barista. Customers queue at the counter, each with a ticket: a sequence of
// ingredients to build in the cup, in order. Build it with keys 1..5 (or clicks), serve it
// before the customer's patience runs out, and do not let three customers walk away.
// step() advances one fixed step and returns what happened as bit flags, so the caller can
// react (sound, announcements) without the world knowing about screens or speakers.
import { INGREDIENTS, LIVES, SCORE, SLOTS, SMILE, WAVE, recipeOf } from './config.js';
import { makeRandom } from './random.js';

export const EVENT_ADD = 1;
export const EVENT_SERVE = 2;
export const EVENT_WRONG = 4;
export const EVENT_TRASH = 8;
export const EVENT_WALKOUT = 16;
export const EVENT_WAVE = 32;
export const EVENT_OVER = 64;
export const EVENT_SMILE = 128;
export const EVENT_RUSH = 256;
export const EVENT_RECIPE = 512;

const NAMES = ['Budi', 'Sari', 'Agus', 'Rina', 'Joko', 'Dewi', 'Bambang', 'Siti', 'Rudi', 'Maya', 'Eko', 'Fitri'];
const SHIRTS = ['#c8451f', '#2e7d5b', '#31597f', '#b03a5b', '#6b4fa1', '#c98a1b', '#3f7d8c', '#7d3f2e'];
const SKINS = ['#f2c79b', '#d9a066', '#b57a45', '#8a5a33'];

export function createWorld(seed) {
  const rng = makeRandom(seed);
  const state = {
    screen: 'title', // 'title' | 'play' | 'over'
    score: 0,
    lives: LIVES,
    wave: 1,
    servedTotal: 0,
    servedThisWave: 0,
    streak: 0,
    bestStreak: 0,
    smileCharges: 0,
    cup: [], // ingredient ids, in the order they were added
    ruined: false,
    customers: [], // {name, shirt, skin, hair, order, patience, patienceMax, vip}
    target: 0, // index into customers: whose ticket the cup is being built for
    phase: 'banner', // 'banner' (wave intro) | 'serve'
    phaseTimer: 0,
    spawnTimer: 0,
    rushTimer: 0,
    rushAt: -1, // seconds into the wave when jam sibuk starts; -1 = not scheduled
    waveTime: 0,
    elapsed: 0,
    flash: '', // a short message for the renderer ('Salah bahan!', 'Jam sibuk!', ...)
    flashTimer: 0,
    popups: [], // {x, y, text, t} floating score notes
    lastServePoints: 0,
    lastRecipe: '', // name of the secret recipe served most recently
  };

  function quota() {
    return WAVE.serveQuotaBase + state.wave;
  }

  function patienceFor(vip) {
    const base = Math.max(WAVE.patienceMin, WAVE.patienceBase - (state.wave - 1) * WAVE.patiencePerWave);
    return vip ? base * 0.6 : base;
  }

  function orderLength() {
    const grown = WAVE.orderBase + Math.floor((state.wave - 1) * WAVE.orderGrowth);
    return Math.min(WAVE.orderMax, grown + rng.int(0, 1));
  }

  function makeOrder() {
    const length = orderLength();
    const order = [];
    for (let i = 0; i < length; i += 1) order.push(INGREDIENTS[rng.int(0, INGREDIENTS.length - 1)].id);
    if (!order.includes('kopi')) order[0] = 'kopi'; // every drink here starts from coffee
    return order;
  }

  function spawnCustomer() {
    const vip = state.wave >= WAVE.vipFromWave && rng.chance(WAVE.vipChance);
    const patience = patienceFor(vip);
    state.customers.push({
      name: rng.pick(NAMES),
      shirt: rng.pick(SHIRTS),
      skin: rng.pick(SKINS),
      hair: rng.int(0, 3),
      order: makeOrder(),
      patience,
      patienceMax: patience,
      vip,
    });
  }

  function startWave(wave) {
    state.wave = wave;
    state.servedThisWave = 0;
    state.phase = 'banner';
    state.phaseTimer = WAVE.bannerSeconds;
    state.waveTime = 0;
    state.rushTimer = 0;
    state.rushAt = wave >= WAVE.rushFromWave ? rng.range(6, 11) : -1;
    state.cup = [];
    state.ruined = false;
    state.target = 0;
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.servedTotal = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.smileCharges = 0;
    state.customers = [];
    state.popups = [];
    state.flash = '';
    state.flashTimer = 0;
    state.elapsed = 0;
    state.lastServePoints = 0;
    startWave(1);
    state.screen = 'play';
  }

  function targetCustomer() {
    return state.customers[state.target] ?? null;
  }

  function flash(text) {
    state.flash = text;
    state.flashTimer = 1.4;
  }

  // ---- player actions -------------------------------------------------------

  function addIngredient(index) {
    if (state.screen !== 'play' || state.phase !== 'serve') return 0;
    const customer = targetCustomer();
    if (!customer || state.ruined) return 0;
    if (state.cup.length >= customer.order.length) return 0;
    const id = INGREDIENTS[index].id;
    state.cup.push(id);
    if (id !== customer.order[state.cup.length - 1]) {
      state.ruined = true;
      state.score = Math.max(0, state.score - SCORE.wrongPenalty);
      flash('Salah bahan! Buang dulu (X)');
      return EVENT_WRONG;
    }
    return EVENT_ADD;
  }

  function serve() {
    if (state.screen !== 'play' || state.phase !== 'serve') return 0;
    const customer = targetCustomer();
    if (!customer || state.ruined) return 0;
    if (state.cup.length !== customer.order.length) return EVENT_WRONG; // incomplete: a buzz, no penalty
    const frac = customer.patience / customer.patienceMax;
    const mult = Math.min(SCORE.streakCap, 1 + state.streak * SCORE.streakStep) * (customer.vip ? SCORE.vipMultiplier : 1);
    let points = Math.round((SCORE.perIngredient * customer.order.length + SCORE.patienceBonus * frac) * mult);
    let events = EVENT_SERVE;
    const recipe = recipeOf(customer.order);
    if (recipe) {
      // A secret recipe served: flat bonus, a named popup and its own event,
      // so the caller can answer with the sparkly sound.
      points += SCORE.recipeBonus;
      state.lastRecipe = recipe.name;
      state.popups.push({ slot: state.target, text: `${recipe.name}!`, t: 0, recipe: true });
      events |= EVENT_RECIPE;
    }
    state.score += points;
    state.lastServePoints = points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    if (state.streak % SMILE.streakPerCharge === 0 && state.smileCharges < SMILE.maxCharges) {
      state.smileCharges += 1;
      flash('Dapat Senyum Manis! (Q)');
    }
    state.popups.push({ slot: state.target, text: `+${points}`, t: 0 });
    state.customers.splice(state.target, 1);
    state.target = 0;
    state.cup = [];
    state.servedTotal += 1;
    state.servedThisWave += 1;
    if (state.servedThisWave >= quota()) {
      // Clearing the wave pays a bonus that grows with the wave number —
      // finishing a brutal wave should feel better than finishing an easy one.
      const bonus = 50 * state.wave;
      state.score += bonus;
      flash(`Wave ${state.wave} beres! Bonus +${bonus}`);
      startWave(state.wave + 1);
      return events | EVENT_WAVE;
    }
    return events;
  }

  function trash() {
    if (state.screen !== 'play') return 0;
    if (state.cup.length === 0 && !state.ruined) return 0;
    state.cup = [];
    state.ruined = false;
    return EVENT_TRASH;
  }

  function useSmile() {
    if (state.screen !== 'play' || state.smileCharges <= 0) return 0;
    state.smileCharges -= 1;
    for (const customer of state.customers) {
      customer.patience = Math.min(customer.patienceMax, customer.patience + customer.patienceMax * SMILE.patienceRefill);
    }
    flash('Senyum manis! Semua lega.');
    return EVENT_SMILE;
  }

  function selectCustomer(index) {
    if (state.screen !== 'play') return;
    if (index < 0 || index >= state.customers.length || index === state.target) return;
    state.target = index;
    state.cup = [];
    state.ruined = false;
  }

  // ---- the step -------------------------------------------------------------

  function step(dt) {
    let events = 0;
    if (state.screen !== 'play') return events;
    state.elapsed += dt;
    if (state.flashTimer > 0) state.flashTimer = Math.max(0, state.flashTimer - dt);
    for (const popup of state.popups) popup.t += dt;
    state.popups = state.popups.filter((popup) => popup.t < 1.1);

    if (state.phase === 'banner') {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) {
        state.phase = 'serve';
        state.spawnTimer = 0;
      }
      return events;
    }

    state.waveTime += dt;
    if (state.rushAt > 0 && state.waveTime >= state.rushAt) {
      state.rushAt = -1;
      state.rushTimer = WAVE.rushSeconds;
      flash('JAM SIBUK! Kesabaran menipis 2x!');
      events |= EVENT_RUSH;
    }
    if (state.rushTimer > 0) state.rushTimer = Math.max(0, state.rushTimer - dt);
    const drain = state.rushTimer > 0 ? 2 : 1;

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && state.customers.length < SLOTS) {
      spawnCustomer();
      const gap = Math.max(WAVE.spawnMin, WAVE.spawnBase - (state.wave - 1) * WAVE.spawnPerWave);
      state.spawnTimer = gap * rng.range(0.75, 1.25);
    }

    for (let i = state.customers.length - 1; i >= 0; i -= 1) {
      const customer = state.customers[i];
      customer.patience -= dt * drain;
      if (customer.patience > 0) continue;
      state.customers.splice(i, 1);
      if (state.target >= state.customers.length) state.target = Math.max(0, state.customers.length - 1);
      if (i === state.target || state.customers.length === 0) {
        state.cup = [];
        state.ruined = false;
      }
      state.streak = 0;
      state.lives -= 1;
      flash(`${customer.name} kabur!`);
      events |= EVENT_WALKOUT;
      if (state.lives <= 0) {
        state.lives = 0;
        state.screen = 'over';
        events |= EVENT_OVER;
        break;
      }
    }
    return events;
  }

  return { state, reset, step, addIngredient, serve, trash, useSmile, selectCustomer, quota };
}
