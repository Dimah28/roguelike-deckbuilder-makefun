// Ember Deck — Ashen Spire: deterministic screenshot staging.
// One file, one job: put the world into a fixed, lively state for each shot.
// Every shot uses the run's seeded RNG, so the same seed always replays the same screen.

// Contract with main.js: stageShot(name, world) resets the world forward
// deterministically and returns { screen, best }.
import { startCombat, playCard } from './state.js';
import { cardDef, rewardChoices } from './cards.js';

export function stageShot(name, state) {
  if (name === 'map') {
    // Mid-climb: first node cleared, the next column glowing, road ahead visible.
    state.floor = 1;
    const node = state.map.byId['0-1'];
    node.visited = true;
    for (const n of state.map.nodes) n.available = false;
    for (const id of node.next) {
      const m = state.map.byId[id];
      if (m) m.available = true;
    }
    state.mapNode = node;
    state.screen = 'map';
    return { screen: 'map', best: state.hp };
  }
  if (name === 'combat') {
    // Mid-fight: a Strike already landed (damage number floating), energy spent.
    state.floor = 2;
    startCombat(state, 'combat');
    const idx = state.combat.hand.findIndex((c) => (cardDef(c).dmg || 0) > 0);
    if (idx >= 0) playCard(state, idx);
    return { screen: 'combat', best: state.stats.damage };
  }
  if (name === 'reward') {
    // Just won a fight: gold banked, three cards to choose from.
    state.floor = 3;
    state.gold += 25;
    state.stats.kills = 1;
    state.stats.goldEarned = 25;
    state.reward = { gold: 25, cards: rewardChoices(state.rng) };
    state.floats.push({ x: 640, y: 200, text: '+25 GOLD', color: '#ffd76a', t: 0 });
    state.screen = 'reward';
    return { screen: 'reward', best: state.gold };
  }
  if (name === 'boss') {
    // The final room: the Ashen Warden, full hand, full energy, intent showing.
    state.floor = 6;
    startCombat(state, 'boss');
    return { screen: 'boss', best: state.hp };
  }
  state.screen = 'map';
  return { screen: name, best: 0 };
}
