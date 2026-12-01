// Game constants for Treasure Tide.
export const WORLD = { w: 2600, h: 1900 };
export const VIEW = { w: 1280, h: 720 };
export const WIN_GOLD = 500;
export const WIN_SUNK = 5;
export const PLAYER = {
  radius: 26,
  maxSpeed: 170,
  turnRate: 1.9,
  hull: 100,
  crew: 12,
  rum: 6,
  balls: 20,
};
export const CANNON = { range: 340, speed: 520, cooldown: 0.55, damage: 34 };
export const ENEMY = { radius: 24, hull: 60, speed: 95, fireRange: 300, cooldown: 2.2 };
