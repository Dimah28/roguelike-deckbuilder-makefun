// Ember Deck — Ashen Spire: shared constants and screen layout.
// One file, one job: numbers and positions every other module agrees on.

export const CFG = {
  W: 1280,
  H: 720,
  ENERGY_PER_TURN: 3,
  DRAW_PER_TURN: 5,
  HAND_MAX: 10,
  PLAYER_MAX_HP: 70,
  START_GOLD: 40,
  CARD_W: 150,
  CARD_H: 208,
  HAND_Y: 500,
  MAP_COLS: 5,
  MAP_ROWS: 3,
};

// Where the enemy stands on the combat screen (damage floats spawn here).
export const ENEMY_POS = { x: 640, y: 235 };
export const PLAYER_POS = { x: 170, y: 460 };

export const COLORS = {
  bg: '#171009',
  bg2: '#241608',
  panel: '#2b1c10',
  panelLine: '#6b4a26',
  parchment: '#f3e3bd',
  parchmentDark: '#d9c493',
  ink: '#241608',
  ember: '#ff7a2f',
  emberSoft: '#ffb347',
  gold: '#ffd76a',
  hp: '#e5484d',
  block: '#5aa9e6',
  energy: '#3ec6e0',
  muted: '#b09a7a',
  white: '#fff6e6',
  enemyHp: '#c94040',
};
