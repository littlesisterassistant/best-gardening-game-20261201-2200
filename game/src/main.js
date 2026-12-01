// Sunny Acres — boot: build the state (live or staged), wire input, run the loop.
import { createState } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

let state;
const ui = { cursor: { x: 640, y: 360 }, hoverBed: null };
if (shot) {
  const staged = stageShot(shot, seed);
  state = staged.state;
  ui.cursor = staged.cursor;
  ui.hoverBed = null;
} else {
  state = createState();
}

attachInput(canvas, state, ui, Boolean(shot));

let frame = 0;
function loop() {
  frame++;
  drawGame(ctx, state, ui, frame, Boolean(shot));
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
