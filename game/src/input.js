// Ember Deck — Ashen Spire: mouse input.
// One file, one job: turn canvas clicks into game actions, using the exact
// rectangles render.js recorded (so a click never misses the art it hits).

import { getLayout } from './render.js';
import {
  playCard,
  endTurn,
  advanceMap,
  chooseReward,
  restChoice,
  treasureClaim,
  afterNode,
  newRun,
} from './state.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function handleClick(state, x, y) {
  // On the victory / game-over screen, any click starts a fresh run.
  if (state.over) {
    const fresh = newRun(state.seed);
    Object.assign(state, fresh);
    return;
  }
  const L = getLayout();

  if (state.screen === 'combat') {
    for (const r of L.hand) {
      if (inside(x, y, r)) {
        const played = playCard(state, r.idx);
        if (!played) {
          state.floats.push({ x: 640, y: 400, text: 'NOT ENOUGH ENERGY', color: '#e5484d', t: 0 });
        }
        return;
      }
    }
    if (L.endTurn && inside(x, y, L.endTurn)) {
      endTurn(state);
      return;
    }
  } else if (state.screen === 'map') {
    for (const n of L.nodes) {
      const dx = x - n.x;
      const dy = y - n.y;
      if (dx * dx + dy * dy <= n.r * n.r) {
        advanceMap(state, state.map.byId[n.id]);
        return;
      }
    }
  } else if (state.screen === 'reward') {
    for (const r of L.rewardCards) {
      if (inside(x, y, r)) {
        chooseReward(state, r.idx);
        return;
      }
    }
    for (const b of L.buttons) {
      if (b.id === 'skip' && inside(x, y, b)) {
        chooseReward(state, -1);
        return;
      }
    }
  } else if (state.screen === 'rest') {
    for (const b of L.buttons) {
      if (inside(x, y, b)) {
        restChoice(state, b.id === 'heal' ? 'heal' : 'smith');
        return;
      }
    }
  } else if (state.screen === 'treasure') {
    for (const b of L.buttons) {
      if (inside(x, y, b)) {
        if (b.id === 'claim') treasureClaim(state);
        else afterNode(state);
        return;
      }
    }
  }
}
