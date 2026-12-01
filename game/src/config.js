// Sunny Acres — configuration: crops, seasons, layout. No imports.
export const VIEW = { w: 1280, h: 720 };

export const CROPS = {
  radish: {
    key: 'radish', name: 'Radish', short: 'Radish', days: 3, sell: 12, seedCost: 4,
    hotkey: '1', bulb: '#e5484d', bulbDark: '#b32d33', leaf: '#3d9b4f', leafDark: '#2a6e38',
    blurb: 'Quick crop, ready in 3 watered days.',
  },
  carrot: {
    key: 'carrot', name: 'Carrot', short: 'Carrot', days: 5, sell: 22, seedCost: 6,
    hotkey: '2', bulb: '#f28c28', bulbDark: '#c96a12', leaf: '#4caf50', leafDark: '#357a38',
    blurb: 'Steady crop, ready in 5 watered days.',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', short: 'Pumpkin', days: 8, sell: 45, seedCost: 10,
    hotkey: '3', bulb: '#ff7f2a', bulbDark: '#d95f0e', leaf: '#2f8f3a', leafDark: '#1f6527',
    blurb: 'Slow giant, ready in 8 watered days.',
  },
};
export const CROP_KEYS = ['radish', 'carrot', 'pumpkin'];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = 10;
// The star crop of the season sells for double — the real planting decision.
export const STAR_CROP = { Spring: 'radish', Summer: 'carrot', Autumn: 'pumpkin', Winter: null };
export const SEASON_TINT = {
  Spring: { sky: ['#aee3ff', '#dff6d8'], grass: '#7cc46a' },
  Summer: { sky: ['#8fd4ff', '#fff3b0'], grass: '#6dbb52' },
  Autumn: { sky: ['#ffd9a0', '#ffeec2'], grass: '#a8b45a' },
  Winter: { sky: ['#cfe4f5', '#eef4fa'], grass: '#8fae7d' },
};

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED = { x: 24, y: 92, w: 186, h: 158, gapX: 12, gapY: 12 };

export function bedRect(col, row) {
  return {
    x: BED.x + col * (BED.w + BED.gapX),
    y: BED.y + row * (BED.h + BED.gapY),
    w: BED.w,
    h: BED.h,
  };
}
export function bedIndex(col, row) { return row * BED_COLS + col; }

// Sidebar layout (shared by render + input so clicks line up with pixels).
export const SIDE = { x: 828, w: 428 };
export const PANEL = {
  calendar: { x: SIDE.x, y: 88, w: SIDE.w, h: 108 },
  tools: { x: SIDE.x, y: 208, w: SIDE.w, h: 84 },
  seeds: { x: SIDE.x, y: 304, w: SIDE.w, h: 128 },
  harvest: { x: SIDE.x, y: 444, w: SIDE.w, h: 118 },
};
export const BTN_NEXT_DAY = { x: SIDE.x, y: 576, w: 208, h: 56 };
export const BTN_SELL = { x: SIDE.x + 220, y: 576, w: 208, h: 56 };
export const BTN_CAN = { x: SIDE.x + 16, y: 240, w: 190, h: 40 };
export const HINT_BAR = { x: 24, y: 648, w: 1232, h: 56 };

export function seedRowRect(i) {
  return { x: PANEL.seeds.x + 16, y: PANEL.seeds.y + 34 + i * 30, w: PANEL.seeds.w - 32, h: 26 };
}
export function seedBuyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 108, y: r.y, w: 108, h: 26 };
}
export function inRect(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
