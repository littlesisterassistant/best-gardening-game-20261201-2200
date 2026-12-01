// Sunny Acres — all canvas drawing. No game rules here, only pixels.
import {
  VIEW, CROPS, CROP_KEYS, SEASONS, SEASON_DAYS, SEASON_TINT,
  BED, BED_COLS, BED_ROWS, bedRect, SIDE, PANEL, BTN_NEXT_DAY, BTN_SELL,
  BTN_CAN, HINT_BAR, seedRowRect, seedBuyRect, inRect,
} from './config.js';
import { seasonName, starCrop, stageOf, isReady, sellPrice } from './state.js';
import { mulberry32 } from './rng.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, r, title) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, r.x + 14, r.y + 21);
}

// --- crops -----------------------------------------------------------------

function drawCrop(ctx, key, stage, cx, baseY, s, frame, seed) {
  const c = CROPS[key];
  const rng = mulberry32(seed * 7919 + stage * 131 + key.length * 17);
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    // Seeds: three little dots in the soil.
    ctx.fillStyle = '#f5e6c8';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * 14 * s, -6 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Leaves, scaled by stage.
  const leafH = (stage === 1 ? 14 : stage === 2 ? 26 : stage === 3 ? 34 : 40) * s;
  const leafW = (stage === 1 ? 5 : stage === 2 ? 8 : 10) * s;
  for (const dir of [-1, 0, 1]) {
    const wob = (rng() - 0.5) * 6 * s;
    ctx.strokeStyle = dir === 0 ? c.leaf : c.leafDark;
    ctx.lineWidth = leafW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -4 * s);
    ctx.quadraticCurveTo(dir * 16 * s + wob, -leafH * 0.6, dir * 12 * s + wob, -leafH);
    ctx.stroke();
  }
  if (stage >= 2) {
    // The fruit/root, growing with the stage.
    const r = (stage === 2 ? 9 : stage === 3 ? 15 : 21) * s;
    ctx.fillStyle = c.bulb;
    ctx.strokeStyle = c.bulbDark;
    ctx.lineWidth = 2;
    if (key === 'carrot') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -6 * s);
      ctx.lineTo(r * 0.7, -6 * s);
      ctx.lineTo(0, -6 * s + r * 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (key === 'pumpkin') {
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.8, r * 1.25, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = c.bulbDark;
      ctx.lineWidth = 1.5;
      for (const off of [-0.5, 0, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(off * r, -r * 1.7);
        ctx.quadraticCurveTo(off * r * 1.2, -r * 0.8, off * r, r * 0.1);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.arc(0, -r * 0.7, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  if (stage === 4) {
    // Ready: golden sparkles + a soft gold ring.
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -14 * s, 34 * s, 26 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    const tw = 0.6 + 0.4 * Math.sin(frame / 9);
    ctx.fillStyle = `rgba(255,217,77,${tw.toFixed(2)})`;
    for (const [dx, dy] of [[-26, -46], [24, -52], [30, -18], [-30, -24]]) {
      drawStar(ctx, dx * s, dy * s, 5 * s);
    }
  }
  ctx.restore();
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.4;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

// --- watering can ----------------------------------------------------------

export function drawWateringCan(ctx, x, y, s, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.12);
  // Body
  ctx.fillStyle = '#4a90d9';
  ctx.strokeStyle = '#2c5f96';
  ctx.lineWidth = 2.5;
  rr(ctx, -26, -18, 52, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6db3f2';
  rr(ctx, -26, -18, 52, 12, 8);
  ctx.fill();
  // Spout (points down-left)
  ctx.strokeStyle = '#2c5f96';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.lineTo(-44, 14);
  ctx.stroke();
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath();
  ctx.arc(-46, 16, 5, 0, Math.PI * 2);
  ctx.fill();
  // Handle
  ctx.strokeStyle = '#2c5f96';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, -14);
  ctx.quadraticCurveTo(44, -2, 26, 12);
  ctx.stroke();
  // Water drops when pouring
  if (pouring) {
    ctx.fillStyle = '#7ec8f7';
    for (const [dx, dy, r] of [[-48, 30, 3], [-42, 42, 2.5], [-52, 46, 2], [-38, 54, 2.5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// --- beds ------------------------------------------------------------------

function drawBed(ctx, state, index, frame, hoverBed) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const r = bedRect(col, row);
  const bed = state.beds[index];
  const hovered = hoverBed === index;

  // Soil
  ctx.fillStyle = bed.watered ? '#5d3a1e' : '#8a5a33';
  rr(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffd94d' : '#6b4423';
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.stroke();
  // Furrows
  ctx.strokeStyle = bed.watered ? '#4a2d16' : '#74492a';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const y = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 12, y);
    ctx.lineTo(r.x + r.w - 12, y);
    ctx.stroke();
  }
  if (bed.watered) {
    ctx.fillStyle = '#7ec8f7';
    for (const [dx, dy] of [[30, 26], [120, 40], [70, 120], [150, 110]]) {
      ctx.beginPath();
      ctx.arc(r.x + dx, r.y + dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#bfe6ff';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('watered', r.x + 10, r.y + 38);
  }
  if (bed.crop) {
    const stage = stageOf(bed);
    drawCrop(ctx, bed.crop, stage, r.x + r.w / 2, r.y + r.h - 26, 1.05, frame, index + 1);
    ctx.fillStyle = '#fff8e6';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(CROPS[bed.crop].name, r.x + 10, r.y + 20);
    if (isReady(bed)) {
      ctx.fillStyle = '#ffd94d';
      rr(ctx, r.x + r.w - 78, r.y + 8, 68, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#5a4632';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY!', r.x + r.w - 44, r.y + 23);
      ctx.textAlign = 'left';
    } else {
      const crop = CROPS[bed.crop];
      const pct = Math.min(1, bed.grown / crop.days);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      rr(ctx, r.x + 10, r.y + r.h - 14, r.w - 20, 7, 3.5);
      ctx.fill();
      ctx.fillStyle = '#8dff6a';
      rr(ctx, r.x + 10, r.y + r.h - 14, (r.w - 20) * pct, 7, 3.5);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255,248,230,0.75)';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 5);
    ctx.textAlign = 'left';
  }
}

// --- sidebar ---------------------------------------------------------------

function drawCalendar(ctx, state) {
  const r = PANEL.calendar;
  panel(ctx, r, `Season calendar — ${seasonName(state)}`);
  const star = starCrop(state);
  ctx.fillStyle = '#5a4632';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(star ? `Star crop (2× price): ${CROPS[star].name}` : 'No star crop this season', r.x + 14, r.y + 40);
  const cellW = 36, cellH = 26, gap = 5;
  const x0 = r.x + 14, y0 = r.y + 52;
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cx = x0 + ((d - 1) % 5) * (cellW + gap);
    const cy = y0 + Math.floor((d - 1) / 5) * (cellH + gap);
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? '#ffd94d' : isPast ? '#bfe3a8' : '#ffffff';
    rr(ctx, cx, cy, cellW, cellH, 6);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#b8860b' : '#c9b48a';
    ctx.lineWidth = isToday ? 2.5 : 1.5;
    ctx.stroke();
    ctx.fillStyle = '#5a4632';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), cx + cellW / 2, cy + 18);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day} of ${SEASON_DAYS} · ${SEASONS[(state.season + 1) % 4]} next`, r.x + 230, r.y + 40);
}

function drawTools(ctx, state) {
  const r = PANEL.tools;
  panel(ctx, r, 'Tools — click or press a key');
  const canOn = state.tool === 'can';
  ctx.fillStyle = canOn ? '#ffd94d' : '#ffffff';
  rr(ctx, BTN_CAN.x, BTN_CAN.y, BTN_CAN.w, BTN_CAN.h, 8);
  ctx.fill();
  ctx.strokeStyle = canOn ? '#b8860b' : '#c9b48a';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawWateringCan(ctx, BTN_CAN.x + 26, BTN_CAN.y + 22, 0.55, false);
  ctx.fillStyle = '#5a4632';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(canOn ? 'Can [W] ✓ in hand' : 'Can [W]', BTN_CAN.x + 56, BTN_CAN.y + 25);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Seeds: 1/2/3 or click a row', BTN_CAN.x + 206, BTN_CAN.y + 15);
  ctx.fillText('Click a bed to plant or water', BTN_CAN.x + 206, BTN_CAN.y + 33);
}

function drawSeeds(ctx, state) {
  const r = PANEL.seeds;
  panel(ctx, r, 'Seed inventory — click a row to hold that seed');
  CROP_KEYS.forEach((key, i) => {
    const row = seedRowRect(i);
    const c = CROPS[key];
    const selected = state.tool === key;
    ctx.fillStyle = selected ? '#fff3bf' : '#f7f0dd';
    rr(ctx, row.x, row.y, row.w, row.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#b8860b' : '#ddd2b8';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    ctx.fillStyle = c.bulb;
    ctx.beginPath();
    ctx.arc(row.x + 14, row.y + 13, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`[${c.hotkey}] ${c.name} — ${c.days}d — sells ${sellPrice(state, key)}c`, row.x + 28, row.y + 17);
    ctx.fillText(`× ${state.seeds[key]}`, row.x + 210, row.y + 17);
    const buy = seedBuyRect(i);
    const afford = state.coins >= c.seedCost;
    ctx.fillStyle = afford ? '#7cc46a' : '#cccccc';
    rr(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Buy +1 · ${c.seedCost}c`, buy.x + buy.w / 2, buy.y + 17);
    ctx.textAlign = 'left';
  });
}

function drawHarvest(ctx, state) {
  const r = PANEL.harvest;
  panel(ctx, r, 'Harvest basket — sell it for coins');
  CROP_KEYS.forEach((key, i) => {
    const c = CROPS[key];
    const y = r.y + 40 + i * 24;
    ctx.fillStyle = c.bulb;
    ctx.beginPath();
    ctx.arc(r.x + 24, y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${c.name}`, r.x + 38, y);
    ctx.fillText(`× ${state.harvest[key]}`, r.x + 150, y);
    ctx.fillStyle = '#8a6d3b';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`worth ${state.harvest[key] * sellPrice(state, key)} coins`, r.x + 220, y);
  });
}

function drawButton(ctx, r, label, sub, active) {
  ctx.fillStyle = active ? '#e8a33d' : '#f2c14e';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + 25);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(sub, r.x + r.w / 2, r.y + 44);
  ctx.textAlign = 'left';
}

// --- main draw -------------------------------------------------------------

export function drawGame(ctx, state, ui, frame, shotMode) {
  const tint = SEASON_TINT[seasonName(state)];
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, tint.sky[0]);
  sky.addColorStop(1, tint.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Clouds (the HUD covers y 0..64, so keep them in the sky strip below it)
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const drift = shotMode ? 0 : (frame % 600) * 0.05;
  for (const [cx, cy, s] of [[180, 46, 1], [520, 30, 0.8], [900, 60, 0.9]]) {
    const x = ((cx + drift) % 1300);
    ctx.beginPath();
    ctx.ellipse(x, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 30 * s, cy + 6, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass
  ctx.fillStyle = tint.grass;
  ctx.fillRect(0, 80, VIEW.w, VIEW.h - 80);
  // Fence along the garden's top edge
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(24, 76, 780, 8);
  for (let x = 40; x < 800; x += 60) ctx.fillRect(x, 64, 10, 22);
  // Decorative flowers (seeded, stable per state)
  const frng = mulberry32(1234 + state.season * 97 + state.dayCount);
  ctx.fillStyle = '#ff8fb3';
  for (let i = 0; i < 8; i++) {
    const fx = 40 + frng() * 740;
    const fy = 606 + frng() * 32;
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // HUD
  ctx.fillStyle = 'rgba(90,70,50,0.92)';
  rr(ctx, 0, 0, VIEW.w, 64, 0);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = '700 28px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SUNNY ACRES', 24, 42);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day} · ${seasonName(state)}  (day ${state.dayCount})`, 330, 40);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`Coins: ${state.coins}`, 640, 40);
  ctx.fillStyle = '#8dff6a';
  ctx.fillText(`Score: ${state.score}`, 850, 40);
  const star = starCrop(state);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(star ? `Star crop: ${CROPS[star].name} ×2` : 'Winter: no star crop', 1030, 40);

  // Beds
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) drawBed(ctx, state, i, frame, ui.hoverBed);

  // Sidebar
  drawCalendar(ctx, state);
  drawTools(ctx, state);
  drawSeeds(ctx, state);
  drawHarvest(ctx, state);
  drawButton(ctx, BTN_NEXT_DAY, 'Next day', 'press N — crops grow overnight', false);
  drawButton(ctx, BTN_SELL, 'Sell all', 'press S — harvest → coins', false);

  // Hint / log bar
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, HINT_BAR.x, HINT_BAR.y, HINT_BAR.w, HINT_BAR.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const last = state.log[state.log.length - 1] || '';
  ctx.fillText(last, HINT_BAR.x + 14, HINT_BAR.y + 22);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('1/2/3 seeds · W watering can · N next day · S sell all · R restart', HINT_BAR.x + 14, HINT_BAR.y + 42);

  // Watering can in hand at the cursor (or the staged cursor in shot mode).
  if (state.tool === 'can' && ui.cursor) {
    const overBed = bedAtPoint(ui.cursor.x, ui.cursor.y);
    const pouring = overBed !== null && state.beds[overBed] && state.beds[overBed].crop && !state.beds[overBed].watered;
    drawWateringCan(ctx, ui.cursor.x, ui.cursor.y - 6, 1, pouring);
  }
}

export function bedAtPoint(x, y) {
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const r = bedRect(col, row);
      if (inRect(r, x, y)) return row * BED_COLS + col;
    }
  }
  return null;
}
