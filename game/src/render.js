// Ember Deck — Ashen Spire: all canvas drawing.
// One file, one job: turn state into the picture. Clicks read the layout
// this file records each frame (getLayout), so art and hit-testing agree.

import { CFG, COLORS, ENEMY_POS, PLAYER_POS } from './config.js';
import { upgradedDef } from './cards.js';
import { intentText } from './enemies.js';

// Interactive rectangles recorded during the last draw, for input.js.
let layout = { hand: [], endTurn: null, nodes: [], rewardCards: [], buttons: [] };
export function getLayout() {
  return layout;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function bar(ctx, x, y, w, h, frac, fill, bg) {
  ctx.fillStyle = bg || '#3a2415';
  rr(ctx, x, y, w, h, 5);
  ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = fill;
    rr(ctx, x, y, w * Math.max(0, Math.min(1, frac)), h, 5);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,246,230,0.35)';
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, h, 5);
  ctx.stroke();
}

function drawCard(ctx, card, x, y, opts) {
  const def = upgradedDef(card);
  const w = CFG.CARD_W;
  const h = CFG.CARD_H;
  const lift = opts && opts.lift ? opts.lift : 0;
  const cy = y - lift;
  // Parchment body.
  ctx.fillStyle = COLORS.parchment;
  rr(ctx, x, cy, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = def.color;
  ctx.lineWidth = 3;
  rr(ctx, x, cy, w, h, 10);
  ctx.stroke();
  // Header band with the name.
  ctx.fillStyle = def.color;
  rr(ctx, x + 3, cy + 3, w - 6, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#fff6e6';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(def.name, x + w / 2 + 10, cy + 26);
  // Cost orb.
  ctx.beginPath();
  ctx.arc(x + 20, cy + 20, 15, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.energy;
  ctx.fill();
  ctx.strokeStyle = '#fff6e6';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#062a33';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(String(def.cost), x + 20, cy + 26);
  // Art glyph: flame for attacks, shield for skills.
  ctx.fillStyle = def.color;
  const ax = x + w / 2;
  const ay = cy + 88;
  if (def.type === 'Attack') {
    ctx.beginPath();
    ctx.moveTo(ax, ay - 26);
    ctx.quadraticCurveTo(ax + 26, ay - 2, ax + 12, ay + 18);
    ctx.quadraticCurveTo(ax + 4, ay + 26, ax - 6, ay + 20);
    ctx.quadraticCurveTo(ax - 22, ay + 8, ax - 12, ay - 14);
    ctx.closePath();
    ctx.fill();
  } else {
    rr(ctx, ax - 22, ay - 24, 44, 48, 8);
    ctx.fill();
    ctx.fillStyle = COLORS.parchment;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('+', ax, ay + 10);
  }
  // Type line.
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'italic 12px sans-serif';
  ctx.fillText(def.type + '  ·  ' + def.rarity, x + w / 2, cy + 138);
  // Rules text, wrapped.
  ctx.fillStyle = COLORS.ink;
  ctx.font = '13px sans-serif';
  const lines = wrapText(ctx, def.text, w - 20);
  lines.forEach((ln, i) => ctx.fillText(ln, x + w / 2, cy + 160 + i * 16));
  ctx.textAlign = 'left';
}

function drawEnemy(ctx, e) {
  const x = ENEMY_POS.x;
  const y = ENEMY_POS.y;
  const s = e.boss ? 1.5 : e.elite ? 1.25 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = e.color;
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  if (e.shape === 'imp') {
    ctx.beginPath();
    ctx.moveTo(-34, -30);
    ctx.lineTo(-46, -58);
    ctx.lineTo(-18, -40);
    ctx.moveTo(34, -30);
    ctx.lineTo(46, -58);
    ctx.lineTo(18, -40);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e.shape === 'hound') {
    ctx.beginPath();
    ctx.moveTo(-40, -28);
    ctx.lineTo(-48, -56);
    ctx.lineTo(-22, -36);
    ctx.moveTo(40, -28);
    ctx.lineTo(48, -56);
    ctx.lineTo(22, -36);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#241608';
    ctx.beginPath();
    ctx.ellipse(46, 8, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.shape === 'cultist') {
    ctx.beginPath();
    ctx.moveTo(-42, 46);
    ctx.lineTo(-18, -44);
    ctx.lineTo(18, -44);
    ctx.lineTo(42, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -34, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e.shape === 'knight') {
    rr(ctx, -34, -44, 68, 88, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -52, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#241608';
    ctx.fillRect(-26, -58, 52, 8);
  } else {
    // warden: crowned warden
    ctx.beginPath();
    ctx.moveTo(-52, -20);
    ctx.lineTo(-40, -62);
    ctx.lineTo(-20, -34);
    ctx.lineTo(0, -68);
    ctx.lineTo(20, -34);
    ctx.lineTo(40, -62);
    ctx.lineTo(52, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 4, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Eyes.
  ctx.fillStyle = '#fff6e6';
  ctx.beginPath();
  ctx.arc(-14, -8, 6, 0, Math.PI * 2);
  ctx.arc(14, -8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241608';
  ctx.beginPath();
  ctx.arc(-14, -8, 3, 0, Math.PI * 2);
  ctx.arc(14, -8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Name + HP bar.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(e.name + (e.elite ? '  [ELITE]' : e.boss ? '  [BOSS]' : ''), x, y - 118);
  bar(ctx, x - 110, y - 104, 220, 16, e.hp / e.maxHp, COLORS.enemyHp);
  ctx.fillStyle = COLORS.white;
  ctx.font = '13px sans-serif';
  ctx.fillText(Math.max(0, e.hp) + ' / ' + e.maxHp, x, y - 91);
  // Intent badge: what the enemy will do next — always visible.
  ctx.fillStyle = '#3a2415';
  rr(ctx, x - 85, y - 168, 170, 34, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.ember;
  ctx.lineWidth = 2;
  rr(ctx, x - 85, y - 168, 170, 34, 8);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('INTENT: ' + intentText(e.intent), x, y - 145);
  // Status badges.
  let bx = x - 110;
  ctx.font = 'bold 13px sans-serif';
  if (e.block > 0) {
    ctx.fillStyle = COLORS.block;
    rr(ctx, bx, y - 74, 64, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#062a33';
    ctx.fillText('BLK ' + e.block, bx + 32, y - 59);
    bx += 72;
  }
  if (e.str > 0) {
    ctx.fillStyle = '#d8a23c';
    rr(ctx, bx, y - 74, 64, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.fillText('STR +' + e.str, bx + 32, y - 59);
    bx += 72;
  }
  if (e.burn > 0) {
    ctx.fillStyle = '#ff7a2f';
    rr(ctx, bx, y - 74, 74, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.fillText('BURN ' + e.burn, bx + 37, y - 59);
  }
  ctx.textAlign = 'left';
}

function drawTopBar(ctx, state, title) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, CFG.W, 56);
  ctx.strokeStyle = COLORS.panelLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(CFG.W, 56);
  ctx.stroke();
  ctx.fillStyle = COLORS.ember;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EMBER DECK — ASHEN SPIRE', 20, 36);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(title, CFG.W / 2, 36);
  // HP bar + gold + deck count on the right.
  const hx = 880;
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.white;
  ctx.font = '14px sans-serif';
  ctx.fillText('HP', hx, 35);
  bar(ctx, hx + 26, 22, 130, 16, state.hp / state.maxHp, COLORS.hp);
  ctx.fillText(state.hp + '/' + state.maxHp, hx + 162, 35);
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('GOLD ' + state.gold, 1105, 36);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '14px sans-serif';
  ctx.fillText('DECK ' + state.deck.length, 1205, 35);
  ctx.textAlign = 'left';
}

function drawPlayer(ctx, state) {
  const x = PLAYER_POS.x;
  const y = PLAYER_POS.y;
  // Ember-keeper figure: hooded circle + ember core.
  ctx.fillStyle = '#7bc96f';
  ctx.beginPath();
  ctx.arc(x, y - 30, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ember;
  ctx.beginPath();
  ctx.arc(x, y - 30, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2415';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 22);
  ctx.lineTo(x, y - 52);
  ctx.lineTo(x + 34, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBER-KEEPER', x, y + 48);
  bar(ctx, x - 70, y + 56, 140, 14, state.hp / state.maxHp, COLORS.hp);
  ctx.fillStyle = COLORS.white;
  ctx.font = '13px sans-serif';
  ctx.fillText(state.hp + ' / ' + state.maxHp, x, y + 80);
  if (state.combat && state.combat.block > 0) {
    ctx.fillStyle = COLORS.block;
    rr(ctx, x - 40, y + 88, 80, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#062a33';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BLOCK ' + state.combat.block, x, y + 103);
  }
  ctx.textAlign = 'left';
}

function drawFloats(ctx, state) {
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 70);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawPiles(ctx, state) {
  const c = state.combat;
  // Energy orb.
  ctx.beginPath();
  ctx.arc(80, 630, 34, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.energy;
  ctx.fill();
  ctx.strokeStyle = '#fff6e6';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#062a33';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(c.energy), 80, 639);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px sans-serif';
  ctx.fillText('ENERGY', 80, 676);
  // Draw pile (right) and discard pile (left).
  ctx.fillStyle = COLORS.panel;
  rr(ctx, 1200, 606, 66, 48, 6);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelLine;
  ctx.stroke();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('DRAW', 1233, 625);
  ctx.font = '13px sans-serif';
  ctx.fillText(String(c.drawPile.length), 1233, 644);
  ctx.fillStyle = COLORS.panel;
  rr(ctx, 140, 606, 66, 48, 6);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelLine;
  ctx.stroke();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('DISCARD', 173, 625);
  ctx.font = '13px sans-serif';
  ctx.fillText(String(c.discardPile.length), 173, 644);
  ctx.textAlign = 'left';
}

function handRects(state) {
  const c = state.combat;
  const n = c.hand.length;
  const total = n * CFG.CARD_W + (n - 1) * 10;
  const startX = (CFG.W - total) / 2;
  return c.hand.map((card, i) => {
    const x = startX + i * (CFG.CARD_W + 10);
    const lift = Math.abs(i - (n - 1) / 2) < 1 ? 14 : 0;
    return { card, x, y: CFG.HAND_Y, lift, idx: i };
  });
}

function drawCombat(ctx, state) {
  drawTopBar(ctx, state, 'FLOOR ' + state.floor + '  ·  TURN ' + state.combat.turn);
  drawEnemy(ctx, state.combat.enemy);
  drawPlayer(ctx, state);
  // Hand of cards.
  const rects = handRects(state);
  layout.hand = rects.map((r) => ({ x: r.x, y: r.y - r.lift, w: CFG.CARD_W, h: CFG.CARD_H, idx: r.idx }));
  for (const r of rects) drawCard(ctx, r.card, r.x, r.y, { lift: r.lift });
  // End Turn button.
  layout.endTurn = { x: 1050, y: 600, w: 135, h: 48 };
  ctx.fillStyle = COLORS.ember;
  rr(ctx, 1050, 600, 135, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#241608';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END TURN', 1117, 629);
  ctx.textAlign = 'left';
  drawPiles(ctx, state);
  drawFloats(ctx, state);
}

const NODE_LABELS = { combat: 'FIGHT', elite: 'ELITE', rest: 'REST', treasure: 'GOLD', boss: 'BOSS' };

function drawMap(ctx, state) {
  drawTopBar(ctx, state, 'CHOOSE YOUR PATH  ·  FLOOR ' + state.floor);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click a glowing node to enter it. The road ends at the Ashen Warden.', CFG.W / 2, 88);
  ctx.textAlign = 'left';
  // Edges first, then nodes.
  ctx.strokeStyle = 'rgba(255,122,47,0.45)';
  ctx.lineWidth = 2;
  for (const n of state.map.nodes) {
    for (const id of n.next) {
      const m = state.map.byId[id];
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();
    }
  }
  layout.nodes = [];
  for (const n of state.map.nodes) {
    const r = n.type === 'boss' ? 34 : 26;
    ctx.beginPath();
    ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
    if (n.visited) {
      ctx.fillStyle = COLORS.ember;
      ctx.fill();
    } else if (n.available) {
      ctx.fillStyle = '#3a2415';
      ctx.fill();
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#241a12';
      ctx.fill();
      ctx.strokeStyle = '#4a3520';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = n.visited || n.available ? COLORS.white : COLORS.muted;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(NODE_LABELS[n.type], n.x, n.y + 4);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(NODE_LABELS[n.type], n.x, n.y + r + 18);
    ctx.textAlign = 'left';
    if (n.available || n.visited) layout.nodes.push({ x: n.x, y: n.y, r: r + 8, id: n.id });
  }
  // Legend.
  ctx.fillStyle = COLORS.muted;
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FIGHT: battle   ·   ELITE: hard battle, big gold   ·   REST: heal or upgrade   ·   GOLD: treasure   ·   BOSS: the Warden', CFG.W / 2, 690);
  ctx.textAlign = 'left';
  drawFloats(ctx, state);
}

function drawReward(ctx, state) {
  drawTopBar(ctx, state, 'VICTORY  ·  +' + state.reward.gold + ' GOLD');
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Choose 1 card for your deck', CFG.W / 2, 130);
  ctx.textAlign = 'left';
  const cards = state.reward.cards;
  const total = cards.length * CFG.CARD_W + (cards.length - 1) * 24;
  const startX = (CFG.W - total) / 2;
  layout.rewardCards = [];
  cards.forEach((card, i) => {
    const x = startX + i * (CFG.CARD_W + 24);
    drawCard(ctx, card, x, 220, {});
    layout.rewardCards.push({ x, y: 220, w: CFG.CARD_W, h: CFG.CARD_H, idx: i });
  });
  layout.buttons = [{ id: 'skip', x: CFG.W / 2 - 70, y: 480, w: 140, h: 44 }];
  ctx.fillStyle = COLORS.panel;
  rr(ctx, CFG.W / 2 - 70, 480, 140, 44, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelLine;
  ctx.lineWidth = 2;
  rr(ctx, CFG.W / 2 - 70, 480, 140, 44, 10);
  ctx.stroke();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKIP', CFG.W / 2, 507);
  ctx.textAlign = 'left';
  drawFloats(ctx, state);
}

function drawChoice(ctx, state, title, lines, buttons) {
  drawTopBar(ctx, state, title);
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, CFG.W / 2, 150);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = COLORS.muted;
  lines.forEach((ln, i) => ctx.fillText(ln, CFG.W / 2, 190 + i * 26));
  layout.buttons = [];
  buttons.forEach((b, i) => {
    const x = CFG.W / 2 - 160 + i * 340;
    const y = 300;
    ctx.fillStyle = i === 0 ? COLORS.ember : COLORS.panel;
    rr(ctx, x, y, 300, 90, 12);
    ctx.fill();
    if (i > 0) {
      ctx.strokeStyle = COLORS.panelLine;
      ctx.lineWidth = 2;
      rr(ctx, x, y, 300, 90, 12);
      ctx.stroke();
    }
    ctx.fillStyle = i === 0 ? '#241608' : COLORS.white;
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(b.label, x + 150, y + 38);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = i === 0 ? '#4a2c12' : COLORS.muted;
    ctx.fillText(b.sub, x + 150, y + 64);
    layout.buttons.push({ id: b.id, x, y, w: 300, h: 90 });
  });
  ctx.textAlign = 'left';
  drawFloats(ctx, state);
}

function drawEnd(ctx, state) {
  const win = state.over === 'victory';
  ctx.fillStyle = COLORS.bg2;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = win ? COLORS.gold : COLORS.hp;
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText(win ? 'THE SPIRE IS YOURS' : 'THE EMBER FADES', CFG.W / 2, 240);
  ctx.fillStyle = COLORS.white;
  ctx.font = '19px sans-serif';
  ctx.fillText(
    win
      ? 'The Ashen Warden falls. Your deck lit the whole climb.'
      : 'The Warden stands. Shuffle the deck and climb again.',
    CFG.W / 2,
    290,
  );
  ctx.fillStyle = COLORS.muted;
  ctx.font = '16px sans-serif';
  ctx.fillText(
    'Floors cleared: ' + state.floor + '   ·   Enemies beaten: ' + state.stats.kills +
    '   ·   Damage dealt: ' + state.stats.damage + '   ·   Gold earned: ' + state.stats.goldEarned,
    CFG.W / 2,
    340,
  );
  ctx.fillStyle = COLORS.ember;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Click anywhere to start a new run', CFG.W / 2, 420);
  ctx.textAlign = 'left';
}

export function draw(state, ctx) {
  layout = { hand: [], endTurn: null, nodes: [], rewardCards: [], buttons: [] };
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  if (state.screen === 'combat') drawCombat(ctx, state);
  else if (state.screen === 'map') drawMap(ctx, state);
  else if (state.screen === 'reward') drawReward(ctx, state);
  else if (state.screen === 'rest') {
    drawChoice(ctx, state, 'CAMPFIRE', ['The embers are warm. Catch your breath.'], [
      { id: 'heal', label: 'REST', sub: 'Heal 12 HP' },
      { id: 'smith', label: 'SMITH', sub: 'Upgrade a random card' },
    ]);
  } else if (state.screen === 'treasure') {
    drawChoice(ctx, state, 'TREASURE CACHE', ['An old chest, still warm from the Spire.'], [
      { id: 'claim', label: 'OPEN IT', sub: '+60 gold, +6 max HP' },
      { id: 'leave', label: 'LEAVE IT', sub: 'Move on' },
    ]);
  } else drawEnd(ctx, state);
}
