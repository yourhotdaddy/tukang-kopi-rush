// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. Keys and clicks both drive the same world actions; world events pick the sounds.
//
// ?seed=N fixes the customer pattern. ?shot=start|play|rush|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, INGREDIENTS, LAYOUT, STEP } from './config.js';
import { createWorld, EVENT_OVER, EVENT_RECIPE, EVENT_RUSH, EVENT_SERVE, EVENT_SMILE, EVENT_TRASH, EVENT_WALKOUT, EVENT_WAVE, EVENT_WRONG } from './world.js';
import { ACT_ADD, ACT_MUTE, ACT_PAUSE, ACT_SERVE, ACT_SMILE, ACT_TRASH, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function syncQuota() {
  world.state.quotaText = world.quota();
}

function runShot(name) {
  const scene = stageShot(name, world);
  syncQuota();
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function ingredientRect(i) {
  return {
    x: LAYOUT.ingredientX + i * (LAYOUT.ingredientW + LAYOUT.ingredientGap),
    y: LAYOUT.ingredientY,
    w: LAYOUT.ingredientW,
    h: LAYOUT.ingredientH,
  };
}

function runGame() {
  const input = createInput(canvas, renderer.toLogical);
  let paused = false;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let tickSecond = -1;

  // Basketball shot-clock: while any waiting customer is inside the last five
  // seconds of patience, beep once per second (the buzzer itself fires on the
  // walkout event). The most impatient customer sets the clock.
  function shotClock() {
    let min = Infinity;
    for (const customer of world.state.customers) {
      if (customer.patience < min) min = customer.patience;
    }
    if (min > 5.05) {
      tickSecond = -1;
      return;
    }
    const second = Math.ceil(min);
    if (second >= 1 && second !== tickSecond) {
      tickSecond = second;
      audio.tick(second === 1);
    }
  }

  function announce(message) {
    status.textContent = message;
  }

  function screen() {
    if (world.state.screen === 'title') return SCREEN_TITLE;
    if (world.state.screen === 'over') return SCREEN_OVER;
    return paused ? SCREEN_PAUSED : SCREEN_PLAY;
  }

  function startGame() {
    world.reset();
    paused = false;
    accumulator = 0;
    announce('Mulai! Sajikan pesanan sesuai tiket.');
  }

  function react(events) {
    if (events & EVENT_RECIPE) {
      audio.recipe();
      announce(`Resep rahasia tersaji: ${world.state.lastRecipe}! Bonus +75.`);
    } else if (events & EVENT_SERVE) audio.serve();
    if (events & EVENT_WRONG) audio.wrong();
    if (events & EVENT_TRASH) audio.trash();
    if (events & EVENT_SMILE) audio.smile();
    if (events & EVENT_RUSH) audio.rush();
    if (events & EVENT_WAVE) {
      audio.wave();
      announce(`Wave ${world.state.wave}.`);
    }
    if (events & EVENT_WALKOUT) {
      audio.buzzer();
      announce(world.state.lives === 1 ? 'Satu pelanggan kabur. Sisa nyawa 1.' : `Pelanggan kabur. Sisa nyawa ${world.state.lives}.`);
    }
    if (events & EVENT_OVER) {
      if (world.state.score > best) {
        best = world.state.score;
        saveBest(best);
      }
      announce(`Warung tutup. Skor ${world.state.score}. Terbaik ${best}.`);
    }
  }

  function handleClick(point) {
    audio.wake();
    const current = screen();
    if (current === SCREEN_TITLE || current === SCREEN_OVER) {
      startGame();
      return;
    }
    if (current !== SCREEN_PLAY) return;
    for (let i = 0; i < INGREDIENTS.length; i += 1) {
      if (inRect(point.x, point.y, ingredientRect(i))) {
        react(world.addIngredient(i));
        return;
      }
    }
    if (inRect(point.x, point.y, LAYOUT.serveBtn)) {
      react(world.serve());
      return;
    }
    if (inRect(point.x, point.y, LAYOUT.trashBtn)) {
      react(world.trash());
      return;
    }
    if (inRect(point.x, point.y, LAYOUT.smileBtn)) {
      react(world.useSmile());
      return;
    }
    // Clicking a customer makes them the target (and clears the cup in the world).
    for (let i = 0; i < world.state.customers.length; i += 1) {
      const cx = LAYOUT.slotX[i];
      if (point.x >= cx - 100 && point.x <= cx + 100 && point.y >= 100 && point.y <= LAYOUT.counterY) {
        world.selectCustomer(i);
        return;
      }
    }
  }

  function handleActions() {
    for (const point of input.takeClicks()) handleClick(point);
    for (const action of input.takeActions()) {
      audio.wake();
      const current = screen();
      if (action.type === ACT_MUTE) {
        announce(audio.toggleMute() ? 'Suara mati.' : 'Suara nyala.');
        continue;
      }
      if (action.type === ACT_PAUSE) {
        if (current === SCREEN_PLAY || current === SCREEN_PAUSED) paused = !paused;
        continue;
      }
      if (current === SCREEN_TITLE || current === SCREEN_OVER) {
        if (action.type === ACT_SERVE) startGame();
        continue;
      }
      if (current !== SCREEN_PLAY) continue;
      if (action.type === ACT_ADD) react(world.addIngredient(action.index));
      else if (action.type === ACT_SERVE) react(world.serve());
      else if (action.type === ACT_TRASH) react(world.trash());
      else if (action.type === ACT_SMILE) react(world.useSmile());
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (!paused && world.state.screen === 'play') {
      while (accumulator >= STEP) {
        react(world.step(STEP));
        accumulator -= STEP;
        if (world.state.screen !== 'play') {
          accumulator = 0;
          break;
        }
      }
      if (world.state.screen === 'play') shotClock();
    } else {
      accumulator = 0;
    }
    syncQuota();
    renderer.draw(world.state, screen(), best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state.screen === 'play') paused = true;
  });

  announce('Tukang Kopi Rush. Tekan Enter atau klik buat mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
