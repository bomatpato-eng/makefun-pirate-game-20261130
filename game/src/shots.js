// Deterministic screenshot scenes: ?shot=start|play|end&seed=1
// Each sets a fixed, lively scene so a screenshot is a real render of the game.
import { WORLD } from './config.js';

export function applyShot(state, shot) {
  const p = state.player;
  if (shot === 'start') {
    state.mode = 'menu';
    p.x = WORLD.w / 2; p.y = WORLD.h / 2; p.angle = -Math.PI / 2; p.speed = 40;
    // One enemy sail on the horizon, one chest nearby, arc target set by main.
    state.enemies = [{ x: p.x + 420, y: p.y - 260, angle: Math.PI * 0.7, speed: 95, hull: 60, cooldown: 2, flash: 0, name: 'Black Gull' }];
    return { aim: { x: p.x + 300, y: p.y - 120 } };
  }
  if (shot === 'play') {
    state.mode = 'play';
    p.x = WORLD.w / 2; p.y = WORLD.h / 2; p.angle = -0.5; p.speed = 120;
    p.gold = 120; p.score = 270; p.balls = 14; p.hull = 82; p.sunk = 2;
    state.enemies = [
      { x: p.x + 380, y: p.y - 180, angle: Math.PI * 0.8, speed: 95, hull: 26, cooldown: 1, flash: 0.2, name: 'Sea Viper' },
      { x: p.x - 480, y: p.y + 220, angle: -0.4, speed: 95, hull: 60, cooldown: 2, flash: 0, name: 'Dread Eel' },
    ];
    state.balls = [{ x: p.x + 120, y: p.y - 60, vx: 520, vy: -200, from: 'player', life: 0.5 }];
    state.message = '☠️ Sea Viper hit!'; state.messageTimer = 3;
    return { aim: { x: p.x + 300, y: p.y - 140 } };
  }
  if (shot === 'end') {
    state.mode = 'won';
    p.x = WORLD.w / 2; p.y = WORLD.h / 2; p.angle = -Math.PI / 2; p.speed = 0;
    p.gold = 540; p.score = 840; p.sunk = 5; p.hull = 64; p.balls = 6;
    state.enemies = [];
    return { aim: null };
  }
  return { aim: null };
}
