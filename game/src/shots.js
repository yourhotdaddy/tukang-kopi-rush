// The screenshot scenes behind ?shot=start|play|rush|end. Each one plays the real rules
// forward from a fresh world, steered by a small autopilot, so the frame is what a real
// game looks like and the same seed always gives the same frame. The good pilot builds
// the front ticket in order and serves it; the bad one serves two customers and then
// gives up, so the warung really does close.
import { INGREDIENTS, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const ACT_EVERY = 0.16; // seconds between the pilot's hands moving

function ingredientIndex(id) {
  return INGREDIENTS.findIndex((ingredient) => ingredient.id === id);
}

/** One good-pilot decision: trash a ruined cup, add the next needed ingredient, or serve. */
function goodPilot(world) {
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

function run(world, seconds, pilot) {
  let actTimer = 0;
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP);
    actTimer += STEP;
    if (actTimer >= ACT_EVERY) {
      actTimer = 0;
      pilot(world);
    }
    if (world.state.screen === 'over') break;
  }
}

/** Play well until `predicate(state)` holds or the cap runs out. */
function runUntil(world, predicate, capSeconds) {
  let actTimer = 0;
  const steps = Math.round(capSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP);
    actTimer += STEP;
    if (actTimer >= ACT_EVERY) {
      actTimer = 0;
      goodPilot(world);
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
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    run(world, 12, goodPilot);
    // Settle on a frame that shows the game: a queue at the counter, mid-wave.
    runUntil(world, (state) => state.phase === 'serve' && state.customers.length >= 2, 40);
    primeCup(world);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'rush') {
    runUntil(world, (state) => state.wave >= 3 && state.rushTimer > 0, 420);
    run(world, 1.2, goodPilot); // a moment inside the rush, tempers already short
    primeCup(world);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    runUntil(world, (state) => state.servedTotal >= 2, 120);
    run(world, 400, () => {}); // the pilot walks away: patience runs out three times
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // start: a living warung behind the title panel.
  run(world, 7, goodPilot);
  primeCup(world);
  return { screen: SCREEN_TITLE, best: 0 };
}
