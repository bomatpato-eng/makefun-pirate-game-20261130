// Canvas rendering: charted sea, ship under sail, enemy sails, cannon arc.
import { WORLD } from './config.js';

function ship(ctx, x, y, angle, opts) {
  const { sail = '#f5ecd7', hull = '#6b3f1d', flag = '#c0392b', scale = 1, flash = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  ctx.scale(scale, scale);
  // Hull
  ctx.fillStyle = flash > 0 ? '#ff8a65' : hull;
  ctx.beginPath();
  ctx.moveTo(0, -30); ctx.lineTo(16, -8); ctx.lineTo(14, 22); ctx.lineTo(0, 30); ctx.lineTo(-14, 22); ctx.lineTo(-16, -8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2; ctx.stroke();
  // Deck stripe
  ctx.fillStyle = '#8a5a1e';
  ctx.fillRect(-12, -4, 24, 6);
  // Mast + sail (billowing, under sail)
  ctx.fillStyle = '#4a2c12';
  ctx.fillRect(-1.5, -34, 3, 52);
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(0, -32); ctx.quadraticCurveTo(20, -18, 16, 2); ctx.lineTo(-16, 2); ctx.quadraticCurveTo(-20, -18, 0, -32);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 1.5; ctx.stroke();
  // Jolly Roger flag
  ctx.fillStyle = flag;
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(16, -29); ctx.lineTo(0, -24); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function render(ctx, state, view, aimWorld) {
  const { w, h } = view;
  const p = state.player;
  // Camera follows the player.
  const camX = Math.min(Math.max(p.x - w / 2, 0), WORLD.w - w);
  const camY = Math.min(Math.max(p.y - h / 2, 0), WORLD.h - h);
  const toScreen = (x, y) => [x - camX, y - camY];

  // Sea: deep blue with a swell that moves.
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0e4d7a'); g.addColorStop(1, '#083a5e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // Chart grid on the sea (the charted sea).
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1;
  for (let x = -((camX % 130) + 130) % 130; x < w; x += 130) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = -((camY % 130) + 130) % 130; y < h; y += 130) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // Swell lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < 14; i++) {
    const sx = ((i * 173 + state.time * 12) % (w + 120)) - 60;
    const sy = (i * 97) % h;
    ctx.beginPath(); ctx.arc(sx, sy, 18 + (i % 3) * 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Compass rose, top-left.
  const [cx, cy] = [70, 66];
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(243,226,179,0.92)'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2410'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -38);
  ctx.restore();

  // Islands with palm trees and X marks (treasure isles).
  for (const is of state.islands) {
    const [sx, sy] = toScreen(is.x, is.y);
    if (sx < -is.r - 40 || sx > w + is.r + 40 || sy < -is.r - 40 || sy > h + is.r + 40) continue;
    ctx.fillStyle = '#c2a25e'; ctx.beginPath(); ctx.arc(sx, sy, is.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fb069'; ctx.beginPath(); ctx.arc(sx, sy, is.r * 0.72, 0, Math.PI * 2); ctx.fill();
    // Palm
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 8, sy - 26); ctx.stroke();
    ctx.fillStyle = '#2e7d32';
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.5;
      ctx.beginPath(); ctx.ellipse(sx + 8 + Math.cos(a) * 14, sy - 26 + Math.sin(a) * 8, 14, 4, a, 0, Math.PI * 2); ctx.fill();
    }
    // X marks the spot
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - 12, sy + 18); ctx.lineTo(sx + 12, sy + 42);
    ctx.moveTo(sx + 12, sy + 18); ctx.lineTo(sx - 12, sy + 42);
    ctx.stroke();
  }
  // Rocks.
  for (const r of state.rocks) {
    const [sx, sy] = toScreen(r.x, r.y);
    ctx.fillStyle = '#5d6d7e'; ctx.beginPath(); ctx.arc(sx, sy, r.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7f8c8d'; ctx.beginPath(); ctx.arc(sx - r.r * 0.25, sy - r.r * 0.3, r.r * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  // Treasure chests bobbing on the water.
  for (const c of state.chests) {
    if (c.taken) continue;
    const [sx, sy] = toScreen(c.x, c.y + Math.sin(state.time * 2 + c.x) * 3);
    ctx.fillStyle = '#8a5a1e'; ctx.fillRect(sx - 13, sy - 9, 26, 18);
    ctx.fillStyle = '#ffd54f'; ctx.fillRect(sx - 13, sy - 2, 26, 4);
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(sx, sy - 9, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Cannon arc drawn on the water: dashed arc from the ship toward the aim.
  const [psx, psy] = toScreen(p.x, p.y);
  if (state.mode === 'play' && aimWorld) {
    const ang = Math.atan2(aimWorld.y - p.y, aimWorld.x - p.x);
    const range = Math.min(340, Math.hypot(aimWorld.x - p.x, aimWorld.y - p.y));
    ctx.save();
    ctx.strokeStyle = 'rgba(255,213,79,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(psx, psy, range, ang - 0.28, ang + 0.28);
    ctx.stroke();
    ctx.setLineDash([]);
    const [tx, ty] = [psx + Math.cos(ang) * range, psy + Math.sin(ang) * range];
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx - 10, ty); ctx.lineTo(tx + 10, ty); ctx.moveTo(tx, ty - 10); ctx.lineTo(tx, ty + 10); ctx.stroke();
    ctx.restore();
  }
  // Enemy ships on the horizon (black sails).
  for (const e of state.enemies) {
    const [sx, sy] = toScreen(e.x, e.y);
    ship(ctx, sx, sy, e.angle, { sail: '#2c2c2c', hull: '#1c1c1c', flag: '#000', flash: e.flash });
    // Enemy hull bar
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(sx - 22, sy - 48, 44, 6);
    ctx.fillStyle = '#e74c3c'; ctx.fillRect(sx - 22, sy - 48, 44 * Math.max(0, e.hull / 60), 6);
    ctx.fillStyle = '#fff'; ctx.font = '11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(e.name, sx, sy - 54);
  }
  // Player ship under sail.
  ship(ctx, psx, psy, p.angle, { flash: p.flash });
  // Wake.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(psx - Math.cos(p.angle) * 30, psy - Math.sin(p.angle) * 30);
  ctx.lineTo(psx - Math.cos(p.angle) * (30 + p.speed * 0.25), psy - Math.sin(p.angle) * (30 + p.speed * 0.25)); ctx.stroke();

  // Cannonballs.
  for (const b of state.balls) {
    const [sx, sy] = toScreen(b.x, b.y);
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f39c12'; ctx.beginPath(); ctx.arc(sx - 2, sy - 2, 2, 0, Math.PI * 2); ctx.fill();
  }

  // Message toast.
  if (state.message && state.messageTimer > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    const mw = ctx.measureText(state.message).width + 36;
    ctx.fillRect(w / 2 - mw / 2, 18, mw, 36);
    ctx.fillStyle = '#ffd54f'; ctx.fillText(state.message, w / 2, 43);
  }
  // Bottom status line.
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, h - 30, w, 30);
  ctx.fillStyle = '#fff8e1'; ctx.font = '15px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(`Gold ${p.gold} / ${500}   •   Ships sunk ${p.sunk} / 5   •   Hull ${Math.ceil(p.hull)}   •   Cannonballs ${p.balls}`, 14, h - 10);
  ctx.textAlign = 'right';
  ctx.fillText(state.mode === 'menu' ? 'Press Enter or click to set sail' : 'WASD sail • Space/click fire • H rum • R restart', w - 14, h - 10);
}
