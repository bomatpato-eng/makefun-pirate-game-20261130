// Treasure Tide — entry point. Canvas game, no network, no build step.
import { createWorld, update } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const banner = document.getElementById('banner');
const statusEl = document.getElementById('status');
const panel = {
  crew: document.getElementById('p-crew'),
  gold: document.getElementById('p-gold'),
  rum: document.getElementById('p-rum'),
  balls: document.getElementById('p-balls'),
  sunk: document.getElementById('p-sunk'),
  score: document.getElementById('p-score'),
  hull: document.getElementById('p-hull'),
  hullfill: document.getElementById('hullfill'),
};

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');
const input = createInput(canvas);
const audio = createAudio();
let state = createWorld(seed);
let shotAim = null;
if (shot) shotAim = applyShot(state, shot).aim;

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.floor(r.width);
  canvas.height = Math.floor(r.height);
}
addEventListener('resize', resize);
resize();

function showBanner() {
  if (state.mode === 'menu') {
    banner.innerHTML = '<h1>🏴‍☠️ TREASURE TIDE</h1><p>Captain Mara’s voyage — plunder 500 gold or sink 5 black sails.</p><span class="cta">Click or press Enter to set sail</span>';
  } else if (state.mode === 'won') {
    banner.innerHTML = `<h1>🏆 VICTORY!</h1><p>Gold ${state.player.gold} • ${state.player.sunk} ships sunk • Score ${state.player.score}</p><span class="cta">Press R to sail again</span>`;
  } else if (state.mode === 'lost') {
    banner.innerHTML = `<h1>💀 SHIPWRECKED</h1><p>The sea keeps your gold, Captain. Score ${state.player.score}</p><span class="cta">Press R to try again</span>`;
  } else {
    banner.innerHTML = '';
  }
}

function syncPanel() {
  const p = state.player;
  panel.crew.textContent = p.crew;
  panel.gold.textContent = p.gold;
  panel.rum.textContent = p.rum;
  panel.balls.textContent = p.balls;
  panel.sunk.textContent = p.sunk;
  panel.score.textContent = p.score;
  panel.hull.textContent = Math.ceil(p.hull);
  panel.hullfill.style.width = `${Math.max(0, p.hull)}%`;
  panel.hullfill.style.background = p.hull > 50 ? '#2e7d32' : p.hull > 25 ? '#f9a825' : '#c62828';
  statusEl.textContent = state.mode === 'menu' ? 'Treasure Tide title screen. Press Enter to play.'
    : state.mode === 'won' ? `Victory! Gold ${p.gold}, ${p.sunk} ships sunk.`
    : state.mode === 'lost' ? 'Shipwrecked. Press R to try again.'
    : `Playing. Gold ${p.gold} of 500, ${p.sunk} of 5 ships sunk, hull ${Math.ceil(p.hull)}.`;
}

// Mouse aim in world coordinates (for the cannon arc + firing).
function aimWorld() {
  if (shotAim) return shotAim;
  if (!input.aim) return null;
  const p = state.player;
  const camX = Math.min(Math.max(p.x - canvas.width / 2, 0), 2600 - canvas.width);
  const camY = Math.min(Math.max(p.y - canvas.height / 2, 0), 1900 - canvas.height);
  const scaleX = canvas.width / canvas.getBoundingClientRect().width;
  const scaleY = canvas.height / canvas.getBoundingClientRect().height;
  return { x: camX + input.aim.x * scaleX, y: camY + input.aim.y * scaleY };
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (input.consumeMute()) {
    const muted = audio.toggleMute();
    state.message = muted ? '🔇 Sound off' : '🔊 Sound on';
    state.messageTimer = 1.5;
  }
  if (input.consumeRestart() && state.mode !== 'menu') {
    state = createWorld(seed);
    state.mode = 'play';
    shotAim = null;
  }
  if (state.mode === 'menu' && (input.keys.has('enter') || input.firePressed)) {
    audio.unlock();
    input.firePressed = false;
    state = createWorld(seed);
    state.mode = 'play';
  }
  input.aimWorld = aimWorld();
  update(state, input, dt, audio);
  render(ctx, state, { w: canvas.width, h: canvas.height }, input.aimWorld);
  showBanner();
  syncPanel();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
