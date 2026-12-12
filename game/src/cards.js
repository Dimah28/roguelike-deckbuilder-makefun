// Ember Deck — Ashen Spire: card definitions and deck helpers.
// One file, one job: what every card does. Effects are data; state.js applies them.

// A card def: id, name, cost, type, numbers, one-line rules text, rarity, accent color.
// dmg = damage to the enemy. block = Block gained. draw = cards drawn. heal = HP restored.
// burn = Burn stacks applied (enemy loses that much HP at the start of its turn).
// weaken = enemy attack reduced by this much for its next attack. hits = attack repeats.
// exhaust = card goes to the exhaust pile instead of discard after playing.
export const CARDS = {
  slash: { id: 'slash', name: 'Ember Slash', cost: 1, type: 'Attack', dmg: 6, text: 'Deal 6 damage.', rarity: 'common', color: '#ff7a2f' },
  guard: { id: 'guard', name: 'Ashen Guard', cost: 1, type: 'Skill', block: 5, text: 'Gain 5 Block.', rarity: 'common', color: '#5aa9e6' },
  spark: { id: 'spark', name: 'Spark', cost: 0, type: 'Attack', dmg: 3, text: 'Deal 3 damage.', rarity: 'common', color: '#ffd76a' },
  kindle: { id: 'kindle', name: 'Kindle', cost: 0, type: 'Skill', draw: 2, exhaust: true, text: 'Draw 2 cards. Exhaust.', rarity: 'common', color: '#ffb347' },
  fireball: { id: 'fireball', name: 'Fireball', cost: 2, type: 'Attack', dmg: 11, text: 'Deal 11 damage.', rarity: 'common', color: '#e5484d' },
  wall: { id: 'wall', name: 'Flame Wall', cost: 2, type: 'Skill', block: 12, text: 'Gain 12 Block.', rarity: 'common', color: '#5aa9e6' },
  double: { id: 'double', name: 'Twin Embers', cost: 1, type: 'Attack', dmg: 4, hits: 2, text: 'Deal 4 damage twice.', rarity: 'uncommon', color: '#ff7a2f' },
  cinder: { id: 'cinder', name: 'Cinder Burst', cost: 1, type: 'Attack', dmg: 8, burn: 2, text: 'Deal 8 damage. Apply 2 Burn.', rarity: 'uncommon', color: '#e5484d' },
  meditate: { id: 'meditate', name: 'Ember Focus', cost: 1, type: 'Skill', draw: 3, text: 'Draw 3 cards.', rarity: 'uncommon', color: '#ffb347' },
  rekindle: { id: 'rekindle', name: 'Rekindle', cost: 1, type: 'Skill', heal: 4, draw: 1, text: 'Heal 4 HP. Draw 1 card.', rarity: 'uncommon', color: '#7bc96f' },
  veil: { id: 'veil', name: 'Smoke Veil', cost: 1, type: 'Skill', block: 6, weaken: 3, text: 'Gain 6 Block. Weaken enemy 3.', rarity: 'uncommon', color: '#8a6fd6' },
  inferno: { id: 'inferno', name: 'Inferno', cost: 3, type: 'Attack', dmg: 18, text: 'Deal 18 damage.', rarity: 'rare', color: '#e5484d' },
  nova: { id: 'nova', name: 'Ember Nova', cost: 2, type: 'Attack', dmg: 6, burn: 2, text: 'Deal 6 damage. Apply 2 Burn.', rarity: 'uncommon', color: '#ff7a2f' },
};

export function cardDef(card) {
  return CARDS[card.id];
}

// The 10-card starter deck: 4 Slash, 4 Guard, 1 Spark, 1 Kindle.
export function starterDeck() {
  const ids = ['slash', 'slash', 'slash', 'slash', 'guard', 'guard', 'guard', 'guard', 'spark', 'kindle'];
  return ids.map((id, i) => ({ uid: 's' + i, id, upgraded: false }));
}

// Three distinct reward cards, weighted so commons show up most, rares rarely.
export function rewardChoices(rng) {
  const pool = [];
  for (const def of Object.values(CARDS)) {
    const w = def.rarity === 'common' ? 5 : def.rarity === 'uncommon' ? 3 : 1;
    for (let i = 0; i < w; i++) pool.push(def.id);
  }
  const picked = [];
  while (picked.length < 3 && pool.length > 0) {
    const id = rng.pick(pool);
    if (!picked.includes(id)) picked.push(id);
  }
  return picked.map((id, i) => ({ uid: 'r' + Date.now() + '-' + i, id, upgraded: false }));
}

// Upgrading a card: +3 damage or +4 Block, and "(+)" on its name.
export function upgradeCard(card) {
  if (card.upgraded) return card;
  return { uid: card.uid, id: card.id, upgraded: true };
}

export function upgradedDef(card) {
  const d = CARDS[card.id];
  if (!card.upgraded) return d;
  const out = { ...d, name: d.name + '+' };
  if (out.dmg) out.dmg += 3;
  if (out.block) out.block += 4;
  return out;
}
