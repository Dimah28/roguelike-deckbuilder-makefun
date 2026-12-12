// Ember Deck — Ashen Spire: the branching map.
// One file, one job: generate the node map and its edges from the seeded RNG.

// Columns run left to right; the boss sits alone in the final column.
// Node types: combat, elite, rest (heal / upgrade), treasure, boss.
// The map is regenerated from the run seed, so no two climbs share a road.
const COL_TYPES = [
  ['combat', 'combat', 'combat'],
  ['combat', 'rest', 'combat'],
  ['elite', 'combat', 'combat'],
  ['treasure', 'rest', 'combat'],
  ['combat', 'combat', 'elite'],
];

export function genMap(rng) {
  const nodes = [];
  for (let col = 0; col < 5; col++) {
    for (let row = 0; row < 3; row++) {
      nodes.push({
        id: col + '-' + row,
        col,
        row,
        type: COL_TYPES[col][row],
        x: 210 + col * 185,
        y: 190 + row * 175,
        visited: false,
        available: col === 0,
        next: [],
      });
    }
  }
  const boss = {
    id: 'boss', col: 5, row: 1, type: 'boss',
    x: 210 + 5 * 185, y: 190 + 1 * 175,
    visited: false, available: false, next: [],
  };
  nodes.push(boss);

  // Edges: each node links to 1-2 nodes in the next column, row within +-1,
  // so the map always shows a real path forward.
  for (const n of nodes) {
    if (n.type === 'boss') continue;
    const targets = nodes.filter((m) => m.col === n.col + 1 && Math.abs(m.row - n.row) <= 1);
    const shuffled = rng.shuffle(targets);
    const count = n.col + 1 === 5 ? 1 : rng.next() < 0.6 ? 1 : 2;
    n.next = shuffled.slice(0, Math.min(count, targets.length)).map((m) => m.id);
  }
  return { nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}
