// Sunny Acres — game state and rules. Pure logic, no drawing, no DOM.
import { BED_COLS, BED_ROWS, CROPS, CROP_KEYS, SEASONS, SEASON_DAYS, STAR_CROP } from './config.js';

export function createState() {
  const beds = [];
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) {
    beds.push({ crop: null, grown: 0, watered: false });
  }
  return {
    beds,
    day: 1, // day within the current season, 1..SEASON_DAYS
    season: 0, // index into SEASONS
    dayCount: 1, // absolute day counter
    coins: 20,
    score: 0, // total coins ever earned from selling
    seeds: { radish: 6, carrot: 4, pumpkin: 2 },
    harvest: { radish: 0, carrot: 0, pumpkin: 0 },
    tool: 'can', // 'can' | 'radish' | 'carrot' | 'pumpkin'
    log: ['Welcome to Sunny Acres! Pick a seed (1/2/3), plant it, water it (W).'],
    over: false,
  };
}

export function seasonName(state) { return SEASONS[state.season]; }
export function starCrop(state) { return STAR_CROP[seasonName(state)]; }

export function stageOf(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS[bed.crop];
  if (bed.grown >= crop.days) return 4; // ready to harvest
  return Math.floor((bed.grown / crop.days) * 4); // 0 seed, 1 sprout, 2 growing, 3 mature
}
export function isReady(bed) { return stageOf(bed) === 4; }

export function sellPrice(state, key) {
  const base = CROPS[key].sell;
  return starCrop(state) === key ? base * 2 : base;
}

function pushLog(state, msg) {
  state.log.push(msg);
  if (state.log.length > 3) state.log.shift();
}

export function plantBed(state, index) {
  const bed = state.beds[index];
  const key = state.tool;
  if (!CROP_KEYS.includes(key)) { pushLog(state, 'Select a seed first (keys 1, 2 or 3).'); return false; }
  if (bed.crop) { pushLog(state, 'That bed is already planted.'); return false; }
  if (state.seeds[key] <= 0) { pushLog(state, `No ${CROPS[key].name} seeds left — buy more below.`); return false; }
  state.seeds[key]--;
  bed.crop = key;
  bed.grown = 0;
  bed.watered = false;
  pushLog(state, `Planted ${CROPS[key].name} — water it so it grows.`);
  return true;
}

export function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed.crop) { pushLog(state, 'Nothing planted here to water.'); return false; }
  if (bed.watered) { pushLog(state, 'Already watered today.'); return false; }
  bed.watered = true;
  pushLog(state, `Watered the ${CROPS[bed.crop].name}. It will grow overnight.`);
  return true;
}

export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed.crop || !isReady(bed)) { pushLog(state, 'Nothing ripe to harvest here yet.'); return false; }
  const key = bed.crop;
  state.harvest[key]++;
  bed.crop = null;
  bed.grown = 0;
  bed.watered = false;
  pushLog(state, `Harvested a ${CROPS[key].name}! Sell it from the harvest basket.`);
  return true;
}

export function buySeed(state, key) {
  const cost = CROPS[key].seedCost;
  if (state.coins < cost) { pushLog(state, `Not enough coins for a ${CROPS[key].name} seed (${cost} coins).`); return false; }
  state.coins -= cost;
  state.seeds[key]++;
  pushLog(state, `Bought 1 ${CROPS[key].name} seed for ${cost} coins.`);
  return true;
}

export function sellAll(state) {
  let earned = 0;
  let count = 0;
  for (const key of CROP_KEYS) {
    const n = state.harvest[key];
    if (n > 0) {
      earned += n * sellPrice(state, key);
      count += n;
      state.harvest[key] = 0;
    }
  }
  if (count === 0) { pushLog(state, 'Harvest basket is empty — nothing to sell.'); return 0; }
  state.coins += earned;
  state.score += earned;
  pushLog(state, `Sold ${count} crop${count > 1 ? 's' : ''} for ${earned} coins!`);
  return earned;
}

// A click on a bed does the sensible thing for the tool in hand.
export function clickBed(state, index) {
  const bed = state.beds[index];
  if (bed.crop && isReady(bed)) return harvestBed(state, index);
  if (state.tool === 'can') return waterBed(state, index);
  return plantBed(state, index);
}

// Overnight: watered crops grow one day; soil dries; the calendar advances.
export function nextDay(state) {
  let grew = 0;
  let thirsty = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.watered) {
      bed.grown += 1;
      grew++;
    } else {
      thirsty++;
    }
    bed.watered = false;
  }
  state.day++;
  state.dayCount++;
  if (state.day > SEASON_DAYS) {
    state.day = 1;
    state.season = (state.season + 1) % SEASONS.length;
    pushLog(state, `A new season begins: ${seasonName(state)}! Star crop: ${starCrop(state) ? CROPS[starCrop(state)].name : 'none'}.`);
  } else {
    pushLog(state, `Day ${state.day} of ${seasonName(state)} — ${grew} crop${grew === 1 ? '' : 's'} grew, ${thirsty} thirsty.`);
  }
}
