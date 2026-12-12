// Ember Deck — Ashen Spire: run state and rules.
// One file, one job: the whole game flow — map, combat, rewards, rest, treasure.
// Rendering lives in render.js, clicks in input.js; this file only decides what happens.

import { CFG, ENEMY_POS, PLAYER_POS } from './config.js';
import { makeRng } from './random.js';
import { starterDeck, upgradedDef, rewardChoices, upgradeCard } from './cards.js';
import { genMap } from './map.js';
import { makeEnemy, rollIntent, enemyForNode, ENEMIES } from './enemies.js';

export function newRun(seed) {
  const rng = makeRng('run-' + seed);
  return {
    seed,
    rng,
    screen: 'map',
    floor: 0,
    hp: CFG.PLAYER_MAX_HP,
    maxHp: CFG.PLAYER_MAX_HP,
    gold: CFG.START_GOLD,
    deck: starterDeck(),
    map: genMap(rng),
    mapNode: null,
    combat: null,
    reward: null,
    floats: [],
    stats: { kills: 0, played: 0, damage: 0, goldEarned: 0 },
    over: null,
  };
}

function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color: color || '#ffd76a', t: 0 });
}

export function startCombat(state, nodeType) {
  const enemy = makeEnemy(enemyForNode(nodeType, state.rng), state.rng);
  state.combat = {
    enemy,
    energy: CFG.ENERGY_PER_TURN,
    turn: 1,
    block: 0,
    hand: [],
    drawPile: state.rng.shuffle(state.deck),
    discardPile: [],
    exhaustPile: [],
  };
  state.screen = 'combat';
  drawCards(state, CFG.DRAW_PER_TURN);
}

export function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= CFG.HAND_MAX) break;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) break;
      c.drawPile = state.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

// Play the card at handIdx. Returns false when the card cannot be played
// (not enough energy); otherwise applies every effect and discards/exhausts it.
export function playCard(state, handIdx) {
  const c = state.combat;
  if (!c || handIdx < 0 || handIdx >= c.hand.length) return false;
  const card = c.hand[handIdx];
  const def = upgradedDef(card);
  if (def.cost > c.energy) return false;
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  const e = c.enemy;

  if (def.dmg) {
    let total = 0;
    const hits = def.hits || 1;
    for (let h = 0; h < hits; h++) {
      let dmg = def.dmg;
      if (e.block > 0) {
        const absorbed = Math.min(e.block, dmg);
        e.block -= absorbed;
        dmg -= absorbed;
      }
      e.hp -= dmg;
      total += dmg;
    }
    state.stats.damage += total;
    addFloat(state, ENEMY_POS.x + 90, ENEMY_POS.y - 30, '-' + total, '#ffd76a');
  }
  if (def.burn) {
    e.burn += def.burn;
    addFloat(state, ENEMY_POS.x + 90, ENEMY_POS.y + 5, 'BURN ' + def.burn, '#ff7a2f');
  }
  if (def.block) {
    c.block += def.block;
    addFloat(state, PLAYER_POS.x, PLAYER_POS.y - 48, '+' + def.block + ' BLOCK', '#5aa9e6');
  }
  if (def.weaken) e.weaken += def.weaken;
  if (def.heal) {
    state.hp = Math.min(state.maxHp, state.hp + def.heal);
    addFloat(state, PLAYER_POS.x, PLAYER_POS.y - 78, '+' + def.heal + ' HP', '#7bc96f');
  }
  if (def.draw) drawCards(state, def.draw);
  if (def.exhaust) c.exhaustPile.push(card);
  else c.discardPile.push(card);
  state.stats.played++;
  if (e.hp <= 0) winCombat(state);
  return true;
}

export function endTurn(state) {
  const c = state.combat;
  if (!c || state.over) return;
  c.discardPile.push(...c.hand);
  c.hand = [];
  enemyAct(state);
  if (state.screen !== 'combat') return;
  c.turn++;
  c.block = 0;
  c.energy = CFG.ENERGY_PER_TURN;
  drawCards(state, CFG.DRAW_PER_TURN);
}

function enemyAct(state) {
  const c = state.combat;
  const e = c.enemy;
  // Burn ticks before the enemy moves.
  if (e.burn > 0) {
    e.hp -= e.burn;
    addFloat(state, ENEMY_POS.x + 90, ENEMY_POS.y - 60, 'BURN -' + e.burn, '#ff7a2f');
    e.burn--;
    if (e.hp <= 0) {
      winCombat(state);
      return;
    }
  }
  const move = e.intent;
  if (move.k === 'atk') {
    let dmg = move.dmg + e.str;
    if (e.weaken > 0) dmg = Math.max(0, dmg - e.weaken);
    const hits = move.hits || 1;
    let total = 0;
    for (let h = 0; h < hits; h++) {
      let d = dmg;
      if (c.block > 0) {
        const absorbed = Math.min(c.block, d);
        c.block -= absorbed;
        d -= absorbed;
      }
      state.hp -= d;
      total += d;
    }
    if (total > 0) addFloat(state, PLAYER_POS.x, PLAYER_POS.y - 108, '-' + total + ' HP', '#e5484d');
    e.weaken = 0;
  } else if (move.k === 'def') {
    e.block += move.block;
  } else if (move.k === 'buff') {
    e.str += move.str;
    addFloat(state, ENEMY_POS.x - 90, ENEMY_POS.y - 60, '+STR ' + move.str, '#d8a23c');
  }
  if (state.hp <= 0) {
    state.hp = 0;
    state.over = 'gameover';
    state.screen = 'gameover';
    return;
  }
  e.intent = rollIntent(ENEMIES[e.id], state.rng);
}

function winCombat(state) {
  const c = state.combat;
  const e = c.enemy;
  state.stats.kills++;
  const gold = e.boss ? 80 : e.elite ? 45 : 20 + state.rng.int(11);
  state.gold += gold;
  state.stats.goldEarned += gold;
  state.combat = null;
  if (e.boss) {
    state.over = 'victory';
    state.screen = 'victory';
    return;
  }
  state.reward = { gold, cards: rewardChoices(state.rng) };
  state.screen = 'reward';
}

// Pick a reward card (idx -1 skips) and open the next map column.
export function chooseReward(state, idx) {
  if (!state.reward) return;
  if (idx >= 0 && idx < state.reward.cards.length) {
    state.deck.push(state.reward.cards[idx]);
  }
  state.reward = null;
  afterNode(state);
}

export function advanceMap(state, node) {
  if (!node || !node.available || node.visited) return false;
  node.visited = true;
  state.mapNode = node;
  state.floor++;
  for (const n of state.map.nodes) n.available = false;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(state, node.type);
    return true;
  }
  state.screen = node.type === 'rest' ? 'rest' : 'treasure';
  return true;
}

// Open the nodes reachable from the visited node, then show the map again.
export function afterNode(state) {
  const node = state.mapNode;
  if (node) {
    for (const id of node.next) {
      const n = state.map.byId[id];
      if (n && !n.visited) n.available = true;
    }
  }
  state.screen = 'map';
}

export function restChoice(state, kind) {
  if (kind === 'heal') {
    state.hp = Math.min(state.maxHp, state.hp + 12);
  } else {
    const idx = state.rng.int(state.deck.length);
    state.deck[idx] = upgradeCard(state.deck[idx]);
  }
  afterNode(state);
}

export function treasureClaim(state) {
  state.gold += 60;
  state.maxHp += 6;
  state.hp = Math.min(state.maxHp, state.hp + 6);
  afterNode(state);
}
