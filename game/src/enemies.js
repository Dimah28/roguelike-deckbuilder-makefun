// Ember Deck — Ashen Spire: enemy definitions and intent rules.
// One file, one job: who you fight and what they telegraph next.

// A move: atk (damage, optional hits), def (Block), buff (Strength).
// Intent is rolled when combat starts and after every enemy turn, so the
// player always sees exactly what is coming and can plan around it.
export const ENEMIES = {
  imp: {
    id: 'imp', name: 'Cinder Imp', hp: 24, color: '#e07840', shape: 'imp',
    moves: [
      { k: 'atk', dmg: 6 },
      { k: 'atk', dmg: 4 },
      { k: 'buff', str: 2 },
    ],
  },
  hound: {
    id: 'hound', name: 'Ash Hound', hp: 30, color: '#8a6fd6', shape: 'hound',
    moves: [
      { k: 'atk', dmg: 8 },
      { k: 'def', block: 6 },
      { k: 'atk', dmg: 5 },
    ],
  },
  cultist: {
    id: 'cultist', name: 'Ember Cultist', hp: 34, color: '#c94f6d', shape: 'cultist',
    moves: [
      { k: 'atk', dmg: 7 },
      { k: 'buff', str: 2 },
      { k: 'atk', dmg: 9 },
      { k: 'def', block: 8 },
    ],
  },
  knight: {
    id: 'knight', name: 'Smoldering Knight', hp: 48, color: '#d8a23c', shape: 'knight', elite: true,
    moves: [
      { k: 'atk', dmg: 10 },
      { k: 'def', block: 9 },
      { k: 'atk', dmg: 6, hits: 2 },
    ],
  },
  warden: {
    id: 'warden', name: 'Ashen Warden', hp: 80, color: '#5ec8c0', shape: 'warden', boss: true,
    moves: [
      { k: 'atk', dmg: 12 },
      { k: 'def', block: 10 },
      { k: 'buff', str: 3 },
      { k: 'atk', dmg: 8, hits: 2 },
    ],
  },
};

export function makeEnemy(id, rng) {
  const d = ENEMIES[id];
  return {
    id,
    name: d.name,
    maxHp: d.hp,
    hp: d.hp,
    block: 0,
    str: 0,
    burn: 0,
    weaken: 0,
    color: d.color,
    shape: d.shape,
    elite: !!d.elite,
    boss: !!d.boss,
    intent: rollIntent(d, rng),
  };
}

export function rollIntent(def, rng) {
  return def.moves[rng.int(def.moves.length)];
}

// Short, legible intent text drawn above the enemy: ATK 8, ATK 6x2, DEF 9, BUFF +2.
export function intentText(move) {
  if (move.k === 'atk') return move.hits > 1 ? 'ATK ' + move.dmg + 'x' + move.hits : 'ATK ' + move.dmg;
  if (move.k === 'def') return 'DEF ' + move.block;
  return 'BUFF +' + move.str + ' STR';
}

// Which enemy id shows up for a map node type.
export function enemyForNode(nodeType, rng) {
  if (nodeType === 'elite') return 'knight';
  if (nodeType === 'boss') return 'warden';
  return rng.pick(['imp', 'hound', 'cultist']);
}
