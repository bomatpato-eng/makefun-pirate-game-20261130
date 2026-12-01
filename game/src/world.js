// World: charted sea with islands, rocks, treasure chests, enemy ships.
import { WORLD, PLAYER, ENEMY } from './config.js';
import { mulberry32 } from './random.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const islands = [];
  const islandSpots = [
    [420, 380, 130], [2100, 420, 150], [1300, 950, 110],
    [520, 1450, 140], [2050, 1450, 120], [1300, 300, 90],
  ];
  for (const [x, y, r] of islandSpots) islands.push({ x, y, r, treasure: true });
  const rocks = [];
  for (let i = 0; i < 14; i++) {
    rocks.push({ x: 150 + rng() * (WORLD.w - 300), y: 150 + rng() * (WORLD.h - 300), r: 16 + rng() * 18 });
  }
  const chests = [];
  for (let i = 0; i < 9; i++) {
    chests.push({ x: 200 + rng() * (WORLD.w - 400), y: 200 + rng() * (WORLD.h - 400), taken: false, gold: 40 + Math.floor(rng() * 40) });
  }
  const state = {
    seed,
    time: 0,
    mode: 'menu', // menu | play | won | lost
    player: {
      x: WORLD.w / 2, y: WORLD.h / 2 + 200, angle: -Math.PI / 2, speed: 0,
      hull: PLAYER.hull, gold: 0, rum: PLAYER.rum, balls: PLAYER.balls,
      crew: PLAYER.crew, sunk: 0, score: 0, cooldown: 0, flash: 0,
    },
    enemies: [],
    balls: [], // {x, y, vx, vy, from, life}
    chests,
    islands,
    rocks,
    spawnTimer: 4,
    message: '',
    messageTimer: 0,
  };
  spawnEnemy(state, rng);
  spawnEnemy(state, rng);
  return state;
}

export function spawnEnemy(state, rng) {
  const r = rng ?? Math.random;
  // Enemy sails in from the horizon, away from the player.
  const a = r() * Math.PI * 2;
  const d = 650 + r() * 250;
  const x = Math.min(Math.max(state.player.x + Math.cos(a) * d, 80), WORLD.w - 80);
  const y = Math.min(Math.max(state.player.y + Math.sin(a) * d, 80), WORLD.h - 80);
  state.enemies.push({
    x, y, angle: Math.atan2(state.player.y - y, state.player.x - x),
    speed: ENEMY.speed * (0.85 + r() * 0.3), hull: ENEMY.hull, cooldown: 1 + r() * 2,
    flash: 0, name: ['Black Gull', 'Sea Viper', 'Dread Eel', 'Storm Crow'][state.enemies.length % 4],
  });
}

export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

export function update(state, input, dt, audio) {
  const p = state.player;
  if (state.mode === 'menu') {
    state.time += dt;
    // Gentle drift so the title scene is alive.
    p.angle += Math.sin(state.time * 0.3) * 0.0015;
    return;
  }
  if (state.mode === 'won' || state.mode === 'lost') return;
  state.time += dt;
  if (state.messageTimer > 0) state.messageTimer -= dt;

  // Steering: up raises sail, down slows, left/right turn. Speed answers at once.
  const up = input.keys.has('w') || input.keys.has('arrowup');
  const down = input.keys.has('s') || input.keys.has('arrowdown');
  const left = input.keys.has('a') || input.keys.has('arrowleft');
  const right = input.keys.has('d') || input.keys.has('arrowright');
  if (up) p.speed = Math.min(p.speed + 130 * dt, 170);
  if (down) p.speed = Math.max(p.speed - 160 * dt, 0);
  if (!up && !down) p.speed = Math.max(p.speed - 25 * dt, 0);
  if (left) p.angle -= 1.9 * dt * (0.4 + p.speed / 170);
  if (right) p.angle += 1.9 * dt * (0.4 + p.speed / 170);
  p.x += Math.cos(p.angle) * p.speed * dt;
  p.y += Math.sin(p.angle) * p.speed * dt;
  p.x = Math.min(Math.max(p.x, 40), WORLD.w - 40);
  p.y = Math.min(Math.max(p.y, 40), WORLD.h - 40);
  if (p.cooldown > 0) p.cooldown -= dt;
  if (p.flash > 0) p.flash -= dt;

  // Cannon: fire at the mouse aim point (or straight ahead), arc range 340.
  if (input.consumeFire() && p.cooldown <= 0 && p.balls > 0) {
    const aim = input.aimWorld;
    let ang = p.angle;
    if (aim) ang = Math.atan2(aim.y - p.y, aim.x - p.x);
    const bx = p.x + Math.cos(ang) * 34;
    const by = p.y + Math.sin(ang) * 34;
    state.balls.push({ x: bx, y: by, vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520, from: 'player', life: 0.75 });
    p.balls -= 1;
    p.cooldown = 0.55;
    audio.boom();
  }

  // Enemies sail toward the player and fire when close.
  for (const e of state.enemies) {
    const want = Math.atan2(p.y - e.y, p.x - e.x);
    let diff = want - e.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    e.angle += Math.max(-1.1 * dt, Math.min(1.1 * dt, diff));
    e.x += Math.cos(e.angle) * e.speed * dt;
    e.y += Math.sin(e.angle) * e.speed * dt;
    if (e.cooldown > 0) e.cooldown -= dt;
    if (e.flash > 0) e.flash -= dt;
    const d = dist(e, p);
    if (d < 300 && e.cooldown <= 0) {
      const ang = Math.atan2(p.y - e.y, p.x - e.x);
      state.balls.push({ x: e.x + Math.cos(ang) * 30, y: e.y + Math.sin(ang) * 30, vx: Math.cos(ang) * 460, vy: Math.sin(ang) * 460, from: 'enemy', life: 0.8 });
      e.cooldown = 2.2;
      audio.boom(true);
    }
  }

  // Cannonballs fly, hit ships, rocks, islands.
  for (const b of state.balls) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.from === 'player') {
      for (const e of state.enemies) {
        if (Math.hypot(b.x - e.x, b.y - e.y) < 26) {
          e.hull -= 34; e.flash = 0.25; b.life = 0;
          audio.hit();
          if (e.hull <= 0) {
            e.dead = true;
            p.sunk += 1; p.gold += 60; p.score += 150;
            state.message = `☠️ ${e.name} sunk! +60 gold`;
            state.messageTimer = 3;
            audio.sink();
          }
        }
      }
    } else {
      if (Math.hypot(b.x - p.x, b.y - p.y) < 28) {
        p.hull -= 12; p.flash = 0.3; b.life = 0;
        state.message = '💥 Hit! Hull damaged';
        state.messageTimer = 2;
        audio.hit();
      }
    }
  }
  state.balls = state.balls.filter((b) => b.life > 0);
  state.enemies = state.enemies.filter((e) => !e.dead);

  // Treasure chests: sail over one to plunder it.
  for (const c of state.chests) {
    if (!c.taken && Math.hypot(p.x - c.x, p.y - c.y) < 40) {
      c.taken = true;
      p.gold += c.gold; p.score += c.gold;
      state.message = `🪙 Treasure! +${c.gold} gold`;
      state.messageTimer = 3;
      audio.coin();
    }
  }
  // Islands: bumping one scrapes the hull; their X marks the treasure isles.
  for (const is of state.islands) {
    const d = Math.hypot(p.x - is.x, p.y - is.y);
    if (d < is.r + 22) {
      p.hull -= 30 * dt;
      p.speed *= 0.98;
      if (state.messageTimer <= 0) { state.message = '⚠️ Rocks ahead — steer away!'; state.messageTimer = 1.5; }
    }
  }
  for (const r of state.rocks) {
    const d = Math.hypot(p.x - r.x, p.y - r.y);
    if (d < r.r + 22) {
      p.hull -= 20 * dt;
      p.x += ((p.x - r.x) / (d || 1)) * 40 * dt;
      p.y += ((p.y - r.y) / (d || 1)) * 40 * dt;
    }
  }

  // Rum heals the crew's spirits (and a little hull) once per press of H.
  if (input.keys.has('h') && p.rum > 0 && p.hull < 100) {
    p.rum -= 1; p.hull = Math.min(100, p.hull + 15);
    input.keys.delete('h');
    state.message = '🍾 Rum ration! Hull patched +15';
    state.messageTimer = 2;
  }

  // More enemies over time, up to 5 afloat.
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0 && state.enemies.length < 5) {
    spawnEnemy(state, Math.random);
    state.spawnTimer = 9;
  }

  // Win / lose.
  if (p.gold >= 500 || p.sunk >= 5) {
    state.mode = 'won';
    state.message = '';
    audio.win();
  } else if (p.hull <= 0) {
    p.hull = 0;
    state.mode = 'lost';
    audio.lose();
  }
}
