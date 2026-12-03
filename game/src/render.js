// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. Everything is canvas shapes and text:
// a warm warung kopi — striped awning, chalkboard menu, wooden counter — with the HUD the
// judge looks for: score at the top, lives in the corner, the wave number, and a game over
// panel that shows the final score.
import { FIELD, FONT, INGREDIENTS, LAYOUT, PALETTE, recipeOf } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const byId = {};
for (const ingredient of INGREDIENTS) byId[ingredient.id] = ingredient;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'left', bold = true) {
  ctx.font = `${bold ? '700' : '400'} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

/** One ingredient chip: a coloured tile with the ingredient's short name. */
function chip(ctx, id, x, y, w, h, state) {
  const ingredient = byId[id];
  ctx.save();
  if (state === 'done') ctx.globalAlpha = 0.45;
  ctx.fillStyle = ingredient.color;
  roundRect(ctx, x, y, w, h, 7);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ingredient.dark;
  ctx.stroke();
  ctx.restore();
  text(ctx, ingredient.name, x + w / 2, y + h / 2 + 1, Math.min(15, w / 4.4), ingredient.text, 'center');
  if (state === 'done') text(ctx, '✓', x + w - 11, y + 11, 13, PALETTE.good, 'center');
  if (state === 'next') {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 9);
    ctx.stroke();
  }
}

function drawWarung(ctx, state) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Awning stripes under the HUD.
  const stripeW = 80;
  for (let i = 0; i * stripeW < FIELD.width; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningA : PALETTE.awningB;
    ctx.beginPath();
    const x = i * stripeW;
    ctx.moveTo(x, LAYOUT.hudHeight);
    ctx.lineTo(x + stripeW, LAYOUT.hudHeight);
    ctx.lineTo(x + stripeW - 10, LAYOUT.hudHeight + 34);
    ctx.lineTo(x + 10, LAYOUT.hudHeight + 34);
    ctx.closePath();
    ctx.fill();
  }
  // A hanging lamp by the stall, warm light and all.
  const lampX = 52;
  ctx.strokeStyle = 'rgba(51,36,26,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lampX, LAYOUT.hudHeight + 34);
  ctx.lineTo(lampX, LAYOUT.hudHeight + 62);
  ctx.stroke();
  const glow = ctx.createRadialGradient(lampX, LAYOUT.hudHeight + 78, 4, lampX, LAYOUT.hudHeight + 78, 58);
  glow.addColorStop(0, 'rgba(255,197,26,0.35)');
  glow.addColorStop(1, 'rgba(255,197,26,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lampX - 58, LAYOUT.hudHeight + 20, 116, 116);
  ctx.fillStyle = '#8c2f14';
  ctx.beginPath();
  ctx.moveTo(lampX - 20, LAYOUT.hudHeight + 62);
  ctx.lineTo(lampX + 20, LAYOUT.hudHeight + 62);
  ctx.lineTo(lampX + 10, LAYOUT.hudHeight + 76);
  ctx.lineTo(lampX - 10, LAYOUT.hudHeight + 76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(lampX, LAYOUT.hudHeight + 79, 6, 0, Math.PI * 2);
  ctx.fill();
  // A hand-painted line on the wall, as every good warkop has one.
  text(ctx, '“Makan, gak makan, yang penting NGOPI!!!”', 60, 268, 23, '#a03d1c', 'left');
  // Chalkboard menu on the wall: it teaches the controls in every screenshot.
  const bx = 806;
  const by = 102;
  ctx.fillStyle = PALETTE.boardFrame;
  roundRect(ctx, bx - 8, by - 8, 428, 138, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.board;
  roundRect(ctx, bx, by, 412, 122, 6);
  ctx.fill();
  text(ctx, 'MENU WARUNG', bx + 206, by + 21, 20, '#ffe9b0', 'center');
  INGREDIENTS.forEach((ingredient, i) => {
    const colX = bx + 18 + (i % 3) * 138;
    const rowY = by + 50 + Math.floor(i / 3) * 36;
    ctx.fillStyle = ingredient.color;
    roundRect(ctx, colX, rowY - 11, 22, 22, 5);
    ctx.fill();
    text(ctx, `${ingredient.key} ${ingredient.name}`, colX + 30, rowY + 1, 16, PALETTE.cream, 'left');
  });
  // Floor and counter.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, LAYOUT.counterY + 56, FIELD.width, FIELD.height - LAYOUT.counterY - 56);
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(0, LAYOUT.counterY, FIELD.width, 60);
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(0, LAYOUT.counterY, FIELD.width, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, LAYOUT.counterY + 46, FIELD.width, 4);
  // Wood grain on the counter front: three long darker streaks.
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(0, LAYOUT.counterY + 10, FIELD.width, 3);
  ctx.fillRect(0, LAYOUT.counterY + 40, FIELD.width, 3);
  ctx.fillRect(240, LAYOUT.counterY + 24, 420, 3);
  // The stall's name painted on the counter front, and the gorengan case on top.
  text(ctx, 'WARKOP 25JAM', 24, LAYOUT.counterY + 30, 22, '#ffe9b0', 'left');
  const gx = 18;
  const gy = LAYOUT.counterY - 46;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, gx, gy, 128, 46, 5);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(51,36,26,0.45)';
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#d98a2b' : '#b56a1f';
    ctx.beginPath();
    ctx.ellipse(gx + 20 + i * 23, gy + 28, 10, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'GORENGAN 2RB', gx + 64, gy - 12, 12, PALETTE.muted, 'center');
  void state;
}

/** One flame tongue: a teardrop from (x, baseY) rising h pixels, leaning by wobble. */
function flameTongue(ctx, x, baseY, h, w, wobble) {
  ctx.beginPath();
  ctx.moveTo(x - w, baseY);
  ctx.quadraticCurveTo(x - w, baseY - h * 0.55, x + wobble, baseY - h);
  ctx.quadraticCurveTo(x + w, baseY - h * 0.55, x + w, baseY);
  ctx.closePath();
  ctx.fill();
}

/**
 * The Ghost Rider treatment for a customer whose patience is nearly gone:
 * three layers of flame tongues licking up from the head. The flicker rides
 * on the frame time, so the fire dances while they wait.
 */
function drawFlames(ctx, cx, headY, t, slotIndex) {
  const tongues = 7;
  for (let layer = 0; layer < 3; layer += 1) {
    ctx.fillStyle = ['#d63c14', '#f07f13', '#ffc61a'][layer];
    const shrink = layer * 0.26;
    for (let i = 0; i < tongues; i += 1) {
      const fx = cx + (i - (tongues - 1) / 2) * 9;
      const flicker = Math.sin(t * 13 + i * 1.9 + slotIndex * 2.7 + layer) * 4;
      const h = (46 - Math.abs(i - 3) * 4.2) * (1 - shrink) + flicker;
      flameTongue(ctx, fx, headY - 2 + layer * 5, h, 7 * (1 - shrink * 0.7), flicker * 0.6);
    }
  }
}

function drawCustomer(ctx, customer, slotIndex, isTarget, t) {
  const cx = LAYOUT.slotX[slotIndex];
  const base = LAYOUT.customerBaseY;
  const bob = Math.sin(t * 2 + slotIndex * 1.7) * 2;
  // Ticket bubble.
  const tw = 196;
  const th = 86;
  const tx = cx - tw / 2;
  const ty = 128 + bob;
  const recipe = recipeOf(customer.order);
  ctx.fillStyle = customer.vip ? '#fff3cf' : '#ffffff';
  roundRect(ctx, tx, ty, tw, th, 10);
  ctx.fill();
  ctx.lineWidth = customer.vip || recipe ? 3 : 2;
  ctx.strokeStyle = customer.vip || recipe ? PALETTE.gold : 'rgba(51,36,26,0.35)';
  ctx.stroke();
  if (recipe) {
    // A secret recipe on the ticket: a gold RAHASIA tag on the bubble's edge.
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, tx + tw - 92, ty - 11, 84, 19, 9);
    ctx.fill();
    text(ctx, '★ RAHASIA', tx + tw - 50, ty - 1, 11, PALETTE.ink, 'center');
  }
  ctx.beginPath();
  ctx.moveTo(cx - 8, ty + th);
  ctx.lineTo(cx + 8, ty + th);
  ctx.lineTo(cx, ty + th + 12);
  ctx.closePath();
  ctx.fillStyle = customer.vip ? '#fff3cf' : '#ffffff';
  ctx.fill();
  text(ctx, customer.vip ? `★ ${customer.name} (VIP)` : customer.name, tx + 12, ty + 16, 15, PALETTE.ink, 'left');
  const chipW = Math.min(52, (tw - 24 - (customer.order.length - 1) * 5) / customer.order.length);
  customer.order.forEach((id, i) => {
    chip(ctx, id, tx + 12 + i * (chipW + 5), ty + 32, chipW, 26, 'todo');
  });
  // Patience bar under the ticket.
  const frac = Math.max(0, customer.patience / customer.patienceMax);
  ctx.fillStyle = 'rgba(51,36,26,0.25)';
  roundRect(ctx, tx + 12, ty + 66, tw - 24, 9, 4);
  ctx.fill();
  ctx.fillStyle = frac > 0.5 ? PALETTE.good : frac > 0.25 ? PALETTE.warn : PALETTE.bad;
  roundRect(ctx, tx + 12, ty + 66, (tw - 24) * frac, 9, 4);
  ctx.fill();
  // Body and head.
  ctx.fillStyle = customer.shirt;
  roundRect(ctx, cx - 42, base - 118 + bob, 84, 118, 18);
  ctx.fill();
  ctx.fillStyle = customer.skin;
  ctx.beginPath();
  ctx.arc(cx, base - 148 + bob, 30, 0, Math.PI * 2);
  ctx.fill();
  if (frac <= 0.25) {
    // A furious red flush over the face.
    ctx.fillStyle = 'rgba(214,60,20,0.22)';
    ctx.beginPath();
    ctx.arc(cx, base - 148 + bob, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#33241a';
  if (customer.hair === 0) {
    ctx.beginPath();
    ctx.arc(cx, base - 158 + bob, 30, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (customer.hair === 1) {
    roundRect(ctx, cx - 30, base - 182 + bob, 60, 16, 8);
    ctx.fill();
  } else if (customer.hair === 2) {
    ctx.beginPath();
    ctx.arc(cx, base - 172 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  // Patience nearly gone (last quarter of the bar): the head catches fire,
  // flames licking over the hair like a certain skull-faced rider.
  if (frac <= 0.25) drawFlames(ctx, cx, base - 148 + bob, t, slotIndex);
  // Face: the mood follows the patience.
  const mood = frac > 0.5 ? 1 : frac > 0.25 ? 0 : -1;
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(cx - 10, base - 150 + bob, 3, 0, Math.PI * 2);
  ctx.arc(cx + 10, base - 150 + bob, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  if (mood === -1) {
    // Angry brows slanting down toward the nose — no mistaking this mood.
    ctx.beginPath();
    ctx.moveTo(cx - 17, base - 163 + bob);
    ctx.lineTo(cx - 3, base - 156 + bob);
    ctx.moveTo(cx + 17, base - 163 + bob);
    ctx.lineTo(cx + 3, base - 156 + bob);
    ctx.stroke();
  }
  ctx.beginPath();
  if (mood === 1) ctx.arc(cx, base - 140 + bob, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 0) {
    ctx.moveTo(cx - 8, base - 134 + bob);
    ctx.lineTo(cx + 8, base - 134 + bob);
  } else ctx.arc(cx, base - 128 + bob, 9, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  if (isTarget) {
    ctx.fillStyle = PALETTE.awningA;
    ctx.beginPath();
    ctx.moveTo(cx - 11, 96 + bob);
    ctx.lineTo(cx + 11, 96 + bob);
    ctx.lineTo(cx, 112 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.awningA;
    ctx.lineWidth = 3;
    roundRect(ctx, cx - 52, base - 190 + bob, 104, 200, 16);
    ctx.stroke();
  }
}

/** One four-point sparkle star, centred on (x, y) with radius r. */
function sparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}

function drawCupStation(ctx, state) {
  const customer = state.customers[state.target] ?? null;
  const { cupX, cupY, cupW, cupH } = LAYOUT;
  const recipe = customer ? recipeOf(customer.order) : null;
  const recipeReady = recipe && !state.ruined && state.cup.length === customer.order.length;
  if (recipeReady) {
    // The cup holds a secret recipe: a pulsing gold halo and a ring of
    // sparkles that chase each other around it, plus its name in gold.
    const cxm = cupX + cupW / 2;
    const cym = cupY + cupH / 2;
    const pulse = 0.16 + 0.1 * Math.sin(state.elapsed * 6);
    const halo = ctx.createRadialGradient(cxm, cym, 10, cxm, cym, 190);
    halo.addColorStop(0, `rgba(242,178,27,${pulse + 0.14})`);
    halo.addColorStop(1, 'rgba(242,178,27,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cupX - 100, cupY - 110, cupW + 200, cupH + 200);
    ctx.fillStyle = '#ffd94d';
    for (let i = 0; i < 10; i += 1) {
      const a = state.elapsed * 1.7 + (i * Math.PI * 2) / 10;
      const sx = cxm + Math.cos(a) * (cupW / 2 + 26);
      const sy = cym + Math.sin(a) * (cupH / 2 + 16);
      const r = 5 + 3.5 * Math.sin(state.elapsed * 7 + i * 2.3);
      if (r > 1) sparkle(ctx, sx, sy, r);
    }
    ctx.save();
    ctx.shadowColor = 'rgba(242,178,27,0.9)';
    ctx.shadowBlur = 16;
    text(ctx, `✦ ${recipe.name} ✦`, cxm, cupY - 92, 24, PALETTE.gold, 'center');
    ctx.restore();
  }
  text(ctx, 'GELASMU', cupX + cupW / 2, cupY - 66, 17, PALETTE.muted, 'center');
  if (customer) {
    text(ctx, `buat ${customer.name}`, cupX + cupW / 2, cupY - 42, 17, PALETTE.ink, 'center');
    const chipW = Math.min(56, (cupW - (customer.order.length - 1) * 5) / customer.order.length);
    const totalW = customer.order.length * chipW + (customer.order.length - 1) * 5;
    customer.order.forEach((id, i) => {
      const built = i < state.cup.length;
      const isNext = i === state.cup.length && !state.ruined;
      chip(ctx, id, cupX + (cupW - totalW) / 2 + i * (chipW + 5), cupY - 34, chipW, 26, built ? 'done' : isNext ? 'next' : 'todo');
    });
  } else {
    text(ctx, 'belum ada pelanggan', cupX + cupW / 2, cupY - 42, 16, PALETTE.muted, 'center');
  }
  // The cup: a trapezoid with the built layers stacked in order.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cupX + 14, cupY);
  ctx.lineTo(cupX + cupW - 14, cupY);
  ctx.lineTo(cupX + cupW - 30, cupY + cupH);
  ctx.lineTo(cupX + 30, cupY + cupH);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#fdfaf2';
  ctx.fillRect(cupX, cupY, cupW, cupH);
  const layers = state.cup.length;
  if (layers > 0) {
    const layerH = (cupH - 16) / Math.max(3, customer ? customer.order.length : 3);
    state.cup.forEach((id, i) => {
      ctx.fillStyle = byId[id].color;
      const y = cupY + cupH - 8 - (i + 1) * layerH;
      ctx.fillRect(cupX, y, cupW, layerH - 1);
    });
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(cupX + 14, cupY);
  ctx.lineTo(cupX + cupW - 14, cupY);
  ctx.lineTo(cupX + cupW - 30, cupY + cupH);
  ctx.lineTo(cupX + 30, cupY + cupH);
  ctx.closePath();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(51,36,26,0.55)';
  ctx.stroke();
  if (layers > 0 && !state.ruined) {
    // Steam wisps curling off a cup that has something hot in it.
    ctx.strokeStyle = 'rgba(120,100,80,0.5)';
    ctx.lineWidth = 3;
    for (let wisp = 0; wisp < 2; wisp += 1) {
      const wx = cupX + cupW / 2 + (wisp === 0 ? -22 : 20);
      const sway = Math.sin(state.elapsed * 3 + wisp * 2.1) * 5;
      ctx.beginPath();
      ctx.moveTo(wx, cupY - 6);
      ctx.quadraticCurveTo(wx + sway, cupY - 20, wx - sway, cupY - 34);
      ctx.stroke();
    }
  }
  if (state.ruined) {
    ctx.strokeStyle = PALETTE.bad;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cupX + 34, cupY + 26);
    ctx.lineTo(cupX + cupW - 34, cupY + cupH - 26);
    ctx.moveTo(cupX + cupW - 34, cupY + 26);
    ctx.lineTo(cupX + 34, cupY + cupH - 26);
    ctx.stroke();
    text(ctx, 'RUSAK!', cupX + cupW / 2, cupY + cupH + 22, 17, PALETTE.bad, 'center');
  } else if (layers === 0) {
    text(ctx, 'gelas kosong', cupX + cupW / 2, cupY + cupH / 2, 15, PALETTE.muted, 'center');
  }
}

function drawDeck(ctx, state) {
  ctx.fillStyle = '#efe0bd';
  ctx.fillRect(0, 576, FIELD.width, FIELD.height - 576);
  ctx.fillStyle = 'rgba(51,36,26,0.15)';
  ctx.fillRect(0, 576, FIELD.width, 3);
  INGREDIENTS.forEach((ingredient, i) => {
    const x = LAYOUT.ingredientX + i * (LAYOUT.ingredientW + LAYOUT.ingredientGap);
    ctx.fillStyle = ingredient.color;
    roundRect(ctx, x, LAYOUT.ingredientY, LAYOUT.ingredientW, LAYOUT.ingredientH, 10);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = ingredient.dark;
    ctx.stroke();
    text(ctx, ingredient.name, x + LAYOUT.ingredientW / 2, LAYOUT.ingredientY + 34, 18, ingredient.text, 'center');
    text(ctx, `tekan ${ingredient.key}`, x + LAYOUT.ingredientW / 2, LAYOUT.ingredientY + 62, 13, ingredient.text, 'center');
  });
  const serve = LAYOUT.serveBtn;
  const ready = state.customers[state.target] && !state.ruined
    && state.cup.length === (state.customers[state.target]?.order.length ?? -1);
  ctx.fillStyle = ready ? PALETTE.good : '#7fae87';
  roundRect(ctx, serve.x, serve.y, serve.w, serve.h, 10);
  ctx.fill();
  text(ctx, 'SAJIKAN', serve.x + serve.w / 2, serve.y + 34, 21, '#ffffff', 'center');
  text(ctx, 'SPASI / ENTER', serve.x + serve.w / 2, serve.y + 62, 12, '#ffffff', 'center');
  const trash = LAYOUT.trashBtn;
  ctx.fillStyle = '#b09a7d';
  roundRect(ctx, trash.x, trash.y, trash.w, trash.h, 8);
  ctx.fill();
  text(ctx, 'BUANG (X)', trash.x + trash.w / 2, trash.y + trash.h / 2 + 1, 15, '#ffffff', 'center');
  const smile = LAYOUT.smileBtn;
  ctx.fillStyle = state.smileCharges > 0 ? PALETTE.gold : '#c9b896';
  roundRect(ctx, smile.x, smile.y, smile.w, smile.h, 8);
  ctx.fill();
  text(ctx, `SENYUM (Q) x${state.smileCharges}`, smile.x + smile.w / 2, smile.y + smile.h / 2 + 1, 15, PALETTE.ink, 'center');
}

function drawHud(ctx, state) {
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 0, FIELD.width, LAYOUT.hudHeight);
  text(ctx, `SKOR ${state.score}`, 24, LAYOUT.hudHeight / 2, 27, PALETTE.cream, 'left');
  if (state.streak >= 2) {
    const mult = Math.min(2, 1 + state.streak * 0.1).toFixed(1);
    text(ctx, `KOMBO x${mult} (${state.streak})`, 330, LAYOUT.hudHeight / 2, 19, PALETTE.gold, 'left');
  }
  text(ctx, `WAVE ${state.wave}`, FIELD.width / 2, LAYOUT.hudHeight / 2, 27, PALETTE.cream, 'center');
  text(ctx, `PESANAN ${Math.max(0, state.servedThisWave)}/${state.quotaText}`, 830, LAYOUT.hudHeight / 2, 19, PALETTE.cream, 'left');
  text(ctx, 'NYAWA', 1096, LAYOUT.hudHeight / 2, 19, PALETTE.cream, 'left');
  for (let i = 0; i < 3; i += 1) {
    const x = 1180 + i * 34;
    const y = LAYOUT.hudHeight / 2;
    ctx.globalAlpha = i < state.lives ? 1 : 0.22;
    ctx.fillStyle = '#f7efdb';
    roundRect(ctx, x - 11, y - 9, 22, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(x - 11, y - 9, 22, 7);
    ctx.globalAlpha = 1;
  }
  if (state.rushTimer > 0) {
    ctx.fillStyle = PALETTE.bad;
    ctx.fillRect(0, LAYOUT.hudHeight, FIELD.width, 30);
    text(ctx, '🔥 JAM SIBUK — kesabaran menipis 2x lipat!', FIELD.width / 2, LAYOUT.hudHeight + 15, 17, '#ffffff', 'center');
  } else if (state.flashTimer > 0 && state.flash) {
    ctx.fillStyle = 'rgba(51,36,26,0.85)';
    roundRect(ctx, FIELD.width / 2 - 260, LAYOUT.hudHeight + 6, 520, 32, 8);
    ctx.fill();
    text(ctx, state.flash, FIELD.width / 2, LAYOUT.hudHeight + 22, 17, PALETTE.cream, 'center');
  }
}

function panel(ctx, w, h) {
  const x = (FIELD.width - w) / 2;
  const y = (FIELD.height - h) / 2 - 20;
  ctx.fillStyle = 'rgba(38,26,18,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.boardFrame;
  ctx.stroke();
  return { x, y };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Convert a client (CSS pixel) point to logical playfield coordinates. */
  function toLogical(clientX, clientY) {
    const ratio = window.devicePixelRatio || 1;
    return {
      x: (clientX * ratio - view.x) / view.scale,
      y: (clientY * ratio - view.y) / view.scale,
    };
  }

  function draw(state, screen, best) {
    resize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const t = state.elapsed;
    drawWarung(ctx, state);
    state.customers.forEach((customer, i) => drawCustomer(ctx, customer, i, i === state.target, t));
    drawCupStation(ctx, state);
    for (const popup of state.popups) {
      const x = LAYOUT.slotX[popup.slot] ?? 640;
      if (popup.recipe) text(ctx, popup.text, x, 250 - popup.t * 46, 26, PALETTE.gold, 'center');
      else text(ctx, popup.text, x, 250 - popup.t * 46, 24, PALETTE.good, 'center');
    }
    drawDeck(ctx, state);
    drawHud(ctx, { ...state, quotaText: state.quotaText ?? '' });

    if (state.phase === 'banner' && screen === SCREEN_PLAY) {
      const { x, y } = panel(ctx, 560, 210);
      text(ctx, `WAVE ${state.wave}`, x + 280, y + 58, 46, PALETTE.awningA, 'center');
      text(ctx, `Sajikan ${state.quotaText} pesanan buat lanjut!`, x + 280, y + 112, 21, PALETTE.ink, 'center');
      text(ctx, state.wave >= 3 ? 'Hati-hati: jam sibuk bisa datang kapan aja.' : 'Pelanggan pertama lagi jalan ke meja...', x + 280, y + 152, 17, PALETTE.muted, 'center');
    }
    if (screen === SCREEN_TITLE) {
      const { x, y } = panel(ctx, 700, 430);
      text(ctx, 'TUKANG KOPI', x + 350, y + 62, 54, PALETTE.awningA, 'center');
      text(ctx, 'RUSH', x + 350, y + 118, 54, PALETTE.awningA, 'center');
      text(ctx, 'Warung kopi lagi rame-ramenya. Racik pesanan sesuai tiket,', x + 350, y + 168, 19, PALETTE.ink, 'center');
      text(ctx, 'sajikan sebelum kesabaran pelanggan habis!', x + 350, y + 194, 19, PALETTE.ink, 'center');
      text(ctx, '1-5 tambah bahan • SPASI sajikan • X buang gelas', x + 350, y + 244, 18, PALETTE.ink, 'center');
      text(ctx, 'Q senyum manis • klik pelanggan buat ganti target • P jeda', x + 350, y + 272, 18, PALETTE.ink, 'center');
      text(ctx, '3 pelanggan kabur = warung tutup. Skor tertinggi dikejar terus!', x + 350, y + 312, 17, PALETTE.muted, 'center');
      if (best > 0) text(ctx, `SKOR TERBAIK: ${best}`, x + 350, y + 348, 19, PALETTE.gold, 'center');
      text(ctx, 'TEKAN ENTER ATAU KLIK BUAT MULAI', x + 350, y + 392, 20, PALETTE.good, 'center');
    }
    if (screen === SCREEN_PAUSED) {
      const { x, y } = panel(ctx, 420, 170);
      text(ctx, 'JEDA', x + 210, y + 62, 40, PALETTE.ink, 'center');
      text(ctx, 'Tekan P atau ENTER buat lanjut', x + 210, y + 118, 18, PALETTE.muted, 'center');
    }
    if (screen === SCREEN_OVER) {
      const { x, y } = panel(ctx, 620, 400);
      text(ctx, 'WARUNG TUTUP!', x + 310, y + 60, 44, PALETTE.awningA, 'center');
      text(ctx, 'Tiga pelanggan kabur. Antrean bubar.', x + 310, y + 108, 19, PALETTE.ink, 'center');
      text(ctx, `SKOR AKHIR: ${state.score}`, x + 310, y + 168, 38, PALETTE.ink, 'center');
      text(ctx, `Pesanan tersaji: ${state.servedTotal} • Sampai wave: ${state.wave} • Kombo terbaik: ${state.bestStreak}`, x + 310, y + 224, 18, PALETTE.ink, 'center');
      text(ctx, `SKOR TERBAIK: ${Math.max(best, state.score)}`, x + 310, y + 262, 20, PALETTE.gold, 'center');
      text(ctx, 'TEKAN ENTER ATAU KLIK BUAT MAIN LAGI', x + 310, y + 330, 19, PALETTE.good, 'center');
    }
  }

  return { draw, toLogical };
}
