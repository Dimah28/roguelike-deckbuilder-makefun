// Ember Deck — Ashen Spire: boot.
// One file, one job: start the game. Two modes, same world:
//   ?shot=map|combat|reward|boss&seed=N  -> stage one deterministic screen,
//      paint twice, set window.__shotReady for the screenshot harness.
//   no query                            -> the live game loop (fixed 1/60 s steps).

import { newRun, endTurn } from './state.js';
import { draw } from './render.js';
import { handleClick } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || '1';
const shot = params.get('shot');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const state = newRun(seed);

function tick(s) {
  s.floats = s.floats.filter((f) => {
    f.t += 1;
    f.y -= 0.7;
    return f.t < 70;
  });
}

if (shot) {
  stageShot(shot, state);
  draw(state, ctx);
  draw(state, ctx);
  statusEl.textContent = 'Shot ' + shot + ' ready — Ember Deck, floor ' + state.floor;
  window.__shotReady = true;
} else {
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) * canvas.width) / r.width;
    const y = ((e.clientY - r.top) * canvas.height) / r.height;
    handleClick(state, x, y);
    draw(state, ctx);
    statusEl.textContent =
      'Floor ' + state.floor + ' — HP ' + state.hp + '/' + state.maxHp + ', gold ' + state.gold;
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'e' || e.key === 'E') && state.screen === 'combat') {
      e.preventDefault();
      endTurn(state);
      draw(state, ctx);
    }
  });
  let last = 0;
  let acc = 0;
  const STEP = 1000 / 60;
  function frame(t) {
    requestAnimationFrame(frame);
    if (!last) last = t;
    acc += t - last;
    last = t;
    while (acc >= STEP) {
      acc -= STEP;
      tick(state);
    }
    draw(state, ctx);
  }
  draw(state, ctx);
  requestAnimationFrame(frame);
}
