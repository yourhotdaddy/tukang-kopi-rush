// The screenshot scenes behind ?shot=start|play|rush|end. Each one plays the real rules
// forward from a fresh world, steered by a small autopilot, so the frame is what a real
// game looks like and the same seed always gives the same frame. Two pilots: a fast one
// (for reaching the late game) and a human-paced one (queues build up, patience drains,
// which is what the play and rush frames should show). The end scene's pilot serves two
// customers and then gives up, so the warung really does close.
import { INGREDIENTS, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const ACT_FAST = 0.16; // seconds between the fast pilot's hands moving
const ACT_HUMAN = 0.5; // the human pilot is slower, like a person reading tickets

function ingredientIndex(id) {
  return INGREDIENTS.findIndex((ingredient) => ingredient.id === id);
}

/** One pilot decision: trash a ruined cup, add the next needed ingredient, or serve. */
function pilot(world) {
  const state = world.state;
  const customer = state.customers[state.target];
  if (!customer) return;
  if (state.ruined) {
    world.trash();
    return;
  }
  if (state.cup.length < customer.order.length) {
    world.addIngredient(ingredientIndex(customer.order[state.cup.length]));
  } else {
    world.serve();
  }
}

function run(world, seconds, actEvery, pilotFn = pilot) {
  let actTimer = 0;
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP);
    actTimer += STEP;
    if (actTimer >= actEvery) {
      actTimer = 0;
      pilotFn(world);
    }
    if (world.state.screen === 'over') break;
  }
}

/** Play until `predicate(state)` holds or the cap runs out. */
function runUntil(world, predicate, capSeconds, actEvery, pilotFn = pilot) {
  let actTimer = 0;
  const steps = Math.round(capSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP);
    actTimer += STEP;
    if (actTimer >= actEvery) {
      actTimer = 0;
      pilotFn(world);
    }
    if (predicate(world.state) || world.state.screen === 'over') break;
  }
}

/** If the cup is empty at capture time, start a drink: a half-built cup reads better. */
function primeCup(world) {
  const state = world.state;
  const customer = state.customers[state.target];
  if (customer && state.cup.length === 0 && !state.ruined) {
    world.addIngredient(ingredientIndex(customer.order[0]));
    if (customer.order.length > 2) world.addIngredient(ingredientIndex(customer.order[1]));
    if (customer.order.length > 4) world.addIngredient(ingredientIndex(customer.order[2]));
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    run(world, 10, ACT_HUMAN);
    // Settle on the busiest honest frame: a full counter of three customers
    // in a later wave, combo warm, cup half-built.
    runUntil(
      world,
      (state) => state.phase === 'serve' && state.wave >= 3 && state.customers.length >= 3,
      120,
      ACT_HUMAN,
    );
    primeCup(world);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'rush') {
    runUntil(world, (state) => state.wave >= 3 && state.rushTimer > 0, 420, ACT_HUMAN);
    run(world, 1.5, ACT_HUMAN); // a moment inside the rush, tempers already short
    // Then let the queue burn unattended until somebody is about to blow —
    // patience under a quarter means flames on the head in this frame. The
    // burn outlasts the rush itself; the frame keeps the queue, the red
    // patience bars and the fire, which is the jam sibuk story anyway.
    runUntil(
      world,
      (state) => state.customers.some((c) => c.patience / c.patienceMax <= 0.22),
      45,
      ACT_HUMAN,
      () => {},
    );
    primeCup(world);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // A real run first: rack up a score worth printing on the game-over panel,
    // then the pilot walks away and patience runs out three times.
    runUntil(world, (state) => state.score >= 3500, 300, ACT_FAST);
    run(world, 400, ACT_FAST, () => {});
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // start: a living warung behind the title panel.
  run(world, 6, ACT_HUMAN);
  primeCup(world);
  return { screen: SCREEN_TITLE, best: 0 };
}
