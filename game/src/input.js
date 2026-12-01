// Sunny Acres — mouse + keyboard input. Clicks are dispatched to beds, tool
// buttons, seed rows, and the two action buttons. In shot mode only the
// cursor position is tracked (the staged scene must not change).
import { BED_COLS, BED_ROWS, bedRect, BTN_NEXT_DAY, BTN_SELL, BTN_CAN, CROP_KEYS, inRect } from './config.js';
import { clickBed, buySeed, sellAll, nextDay } from './state.js';
import { bedAtPoint } from './render.js';
import { seedRowRect, seedBuyRect } from './config.js';

export function attachInput(canvas, state, ui, shotMode) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    ui.cursor = p;
    ui.hoverBed = bedAtPoint(p.x, p.y);
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    ui.cursor = p;
    if (shotMode) return;
    handleClick(state, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (shotMode) return;
    const k = e.key.toLowerCase();
    if (k === '1' || k === '2' || k === '3') {
      state.tool = CROP_KEYS[Number(k) - 1];
      state.log.push(`Holding ${state.tool} seeds — click an empty bed to plant.`);
      if (state.log.length > 3) state.log.shift();
    } else if (k === 'w' || k === 'c') {
      state.tool = 'can';
    } else if (k === 'n' || k === ' ') {
      e.preventDefault();
      nextDay(state);
    } else if (k === 's') {
      sellAll(state);
    } else if (k === 'r') {
      window.location.reload();
    }
  });
}

export function handleClick(state, x, y) {
  if (inRect(BTN_NEXT_DAY, x, y)) { nextDay(state); return; }
  if (inRect(BTN_SELL, x, y)) { sellAll(state); return; }
  if (inRect(BTN_CAN, x, y)) { state.tool = 'can'; return; }
  for (let i = 0; i < CROP_KEYS.length; i++) {
    if (inRect(seedBuyRect(i), x, y)) { buySeed(state, CROP_KEYS[i]); return; }
    if (inRect(seedRowRect(i), x, y)) { state.tool = CROP_KEYS[i]; return; }
  }
  const bed = bedAtPoint(x, y);
  if (bed !== null) clickBed(state, bed);
}
