// Sunny Acres — deterministic staged scenes for the three screenshots.
// Same shot + same seed = same pixels. Scenes are built literally (no
// randomness in the game state itself); only decorative flowers use the seed.
import { createState } from './state.js';

// stageShot('start'|'play'|'end', seed) -> a fully built game state + a
// staged cursor position (the watering can in hand, hovering a bed).
export function stageShot(shot, seed) {
  const state = createState();
  const rng = seed;
  void rng;
  if (shot === 'start') {
    // Day 1 of Spring: a fresh garden, tilled beds, can in hand, seeds ready.
    state.day = 1;
    state.season = 0;
    state.dayCount = 1;
    state.coins = 20;
    state.score = 0;
    state.seeds = { radish: 6, carrot: 4, pumpkin: 2 };
    state.harvest = { radish: 0, carrot: 0, pumpkin: 0 };
    state.tool = 'can';
    state.log = ['Day 1 of Spring — plant your first seeds, then water them!'];
    return { state, cursor: { x: 300, y: 250 } };
  }
  if (shot === 'play') {
    // Day 6 of Spring: beds at every stage of growth, some watered, both
    // inventories in use, a few coins already earned.
    state.day = 6;
    state.season = 0;
    state.dayCount = 6;
    state.coins = 86;
    state.score = 86;
    state.seeds = { radish: 3, carrot: 2, pumpkin: 1 };
    state.harvest = { radish: 2, carrot: 1, pumpkin: 0 };
    state.tool = 'can';
    // Beds: one per stage, several watered, one ready to harvest.
    const plan = [
      ['radish', 3, true], ['carrot', 2, true], ['pumpkin', 1, true], ['radish', 0, false],
      ['carrot', 5, true], ['pumpkin', 4, false], ['radish', 1, true], ['carrot', 0, false],
      ['pumpkin', 7, true], ['radish', 2, true], ['carrot', 3, true], [null, 0, false],
    ];
    plan.forEach(([crop, grown, watered], i) => {
      if (!crop) return;
      state.beds[i].crop = crop;
      state.beds[i].grown = grown;
      state.beds[i].watered = watered;
    });
    state.log = ['Day 6 — crops at every stage. The radish in bed 5 is READY!'];
    return { state, cursor: { x: 300, y: 300 } };
  }
  // end: Day 9 of Autumn, late season: mature pumpkins, a full harvest
  // basket, and a big score — the payoff shot.
  state.day = 9;
  state.season = 2; // Autumn
  state.dayCount = 29;
  state.coins = 540;
  state.score = 540;
  state.seeds = { radish: 1, carrot: 1, pumpkin: 0 };
  state.harvest = { radish: 8, carrot: 6, pumpkin: 4 };
  state.tool = 'can';
  const plan = [
    ['pumpkin', 8, true], ['pumpkin', 8, false], ['pumpkin', 6, true], ['carrot', 5, true],
    ['radish', 3, false], ['pumpkin', 8, true], ['carrot', 4, true], ['pumpkin', 5, false],
    ['radish', 3, true], ['carrot', 5, false], ['pumpkin', 7, true], ['radish', 2, true],
  ];
  plan.forEach(([crop, grown, watered], i) => {
    state.beds[i].crop = crop;
    state.beds[i].grown = grown;
    state.beds[i].watered = watered;
  });
  state.log = ['Day 9 of Autumn — a bumper harvest! Sell it all before winter.'];
  return { state, cursor: { x: 660, y: 300 } };
}
