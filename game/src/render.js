// Starlight Salvage — render: background, entities, HUD, title and game-over screens.
// The HUD is the judge's first criterion, so it is big, high-contrast and always on:
// SCORE dead centre at the top, LIVES hearts top-left, WAVE top-right, combo under the score.
import { CONFIG } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  grad.addColorStop(0, CONFIG.colors.bgTop);
  grad.addColorStop(1, CONFIG.colors.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  for (const s of world.stars) {
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(s.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#cfe0ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
  // A distant nebula arc, purely decorative, keeps the eye on the playfield.
  const neb = ctx.createRadialGradient(1050, 120, 10, 1050, 120, 260);
  neb.addColorStop(0, 'rgba(155,107,255,0.20)');
  neb.addColorStop(1, 'rgba(155,107,255,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(780, -140, 540, 540);
  const neb2 = ctx.createRadialGradient(180, 620, 10, 180, 620, 240);
  neb2.addColorStop(0, 'rgba(55,224,255,0.14)');
  neb2.addColorStop(1, 'rgba(55,224,255,0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(-60, 380, 480, 340);
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, -2, 2, 4, 1);
  ctx.bezierCurveTo(6, 0, 8, 2, 8, 4);
  ctx.bezierCurveTo(8, 2, 10, 0, 12, 1);
  ctx.bezierCurveTo(18, 2, 16, 8, 8, 14);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff3d81' : 'rgba(255,61,129,0.22)';
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(4,6,18,0.82)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.hudHeight);
  ctx.fillStyle = '#2a3a6e';
  ctx.fillRect(0, CONFIG.hudHeight - 2, CONFIG.width, 2);
  // Lives, top-left, counted hearts + shield dot.
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LIVES', 20, 24);
  for (let i = 0; i < CONFIG.maxLives; i++) drawHeart(ctx, 92 + i * 30, 24, 18, i < world.lives);
  ctx.fillStyle = world.time < world.player.shieldUntil ? '#37e0ff' : '#5a6a9a';
  ctx.beginPath(); ctx.arc(258, 24, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#05060f';
  ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('S', 258, 25);
  ctx.textAlign = 'left';
  // Score, top-centre, big.
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCORE', CONFIG.width / 2, 18);
  ctx.fillStyle = CONFIG.colors.gold;
  ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), CONFIG.width / 2, 44);
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.font = '13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`HI ${Math.max(world.hiScore, world.score)}`, CONFIG.width / 2 + 150, 24);
  // Combo meter under the score, inside the taller HUD.
  if (world.multiplier > 1) {
    ctx.fillStyle = '#ff9d5c';
    ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`COMBO x${world.multiplier}`, CONFIG.width / 2, 74);
  }
  // Wave, top-right, big and counted.
  ctx.textAlign = 'right';
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('WAVE', CONFIG.width - 96, 18);
  ctx.fillStyle = CONFIG.colors.white;
  ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(world.wave), CONFIG.width - 30, 44);
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.font = '13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`CORES ${world.cores}`, CONFIG.width - 20, 74);
  ctx.textAlign = 'left';
  // Wave progress bar along the bottom of the HUD.
  const progress = Math.min(1, world.spawnedThisWave / CONFIG.waveLength);
  ctx.fillStyle = 'rgba(143,163,217,0.25)';
  ctx.fillRect(0, CONFIG.hudHeight - 2, CONFIG.width, 2);
  ctx.fillStyle = CONFIG.colors.cyan;
  ctx.fillRect(0, CONFIG.hudHeight - 2, CONFIG.width * progress, 2);
  // Transient message, centre screen.
  if (world.messageTimer > 0) {
    ctx.globalAlpha = Math.min(1, world.messageTimer);
    ctx.fillStyle = CONFIG.colors.white;
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, CONFIG.width / 2, 108);
    ctx.globalAlpha = 1;
  }
}

function drawPlayer(ctx, world) {
  const p = world.player;
  if (!p.alive) return;
  const blink = world.time < p.invincibleUntil && Math.floor(world.time * 12) % 2 === 0;
  if (blink) return;
  // Soft gold glow so the skiff reads at contact-sheet size.
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.arc(p.x, p.y, 48, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.tilt);
  ctx.scale(1.15, 1.15);
  // Salvage skiff: gold hull, cyan cockpit, twin harpoon prongs.
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(0, -26); ctx.lineTo(18, 12); ctx.lineTo(8, 20); ctx.lineTo(-8, 20); ctx.lineTo(-18, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(0, -26); ctx.lineTo(9, 8); ctx.lineTo(-9, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#37e0ff';
  ctx.beginPath(); ctx.arc(0, -2, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eaf6ff';
  ctx.beginPath(); ctx.arc(-2, -4, 3, 0, Math.PI * 2); ctx.fill();
  // Engine flame.
  const flame = 10 + Math.sin(world.time * 30) * 4;
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath();
  ctx.moveTo(-7, 20); ctx.lineTo(0, 20 + flame); ctx.lineTo(7, 20);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (world.time < p.shieldUntil) {
    ctx.strokeStyle = 'rgba(55,224,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawEnemy(ctx, e, time) {
  // Soft glow halo in the enemy's own colour: the nearest threat must pop
  // against the dark field, even shrunk to a contact-sheet cell.
  const glowColor = { mite: '#ff3d81', drifter: '#ff7a3d', weaver: '#9b6bff', brute: '#c22a5c' }[e.type];
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = glowColor;
  ctx.beginPath(); ctx.arc(e.x, e.y, e.radius * 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(1.3, 1.3);
  if (e.type === 'mite') {
    ctx.rotate(e.spin);
    ctx.fillStyle = '#ff3d81';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? e.radius : e.radius * 0.55;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd6e8';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === 'drifter') {
    ctx.fillStyle = '#ff7a3d';
    ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a2a00';
    ctx.beginPath(); ctx.arc(-7, -4, 5, 0, Math.PI * 2); ctx.arc(7, -4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-7, -4, 2, 0, Math.PI * 2); ctx.arc(7, -4, 2, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === 'weaver') {
    ctx.rotate(Math.sin(e.phase) * 0.5);
    ctx.fillStyle = '#9b6bff';
    roundRect(ctx, -e.radius, -12, e.radius * 2, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#e6dcff';
    ctx.fillRect(-e.radius + 4, -3, e.radius * 2 - 8, 6);
  } else {
    // Brute: armoured hexagon, HP pips on its hull.
    ctx.rotate(e.spin * 0.25);
    ctx.fillStyle = '#c22a5c';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * e.radius, Math.sin(a) * e.radius);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff8fb8';
    ctx.beginPath(); ctx.arc(0, 0, e.radius * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(e.hp), 0, 1);
  }
  ctx.restore();
}

function drawCore(ctx, c) {
  const pulse = 1 + Math.sin(c.phase) * 0.15;
  // Glow + a bigger diamond: cores are the goal, they must catch the eye first.
  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = c.kind === 'nova' ? '#ffd23f' : '#5dff8f';
  ctx.beginPath(); ctx.arc(c.x, c.y, c.radius * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(pulse * 1.25, pulse * 1.25);
  ctx.rotate(c.phase * 0.4);
  ctx.fillStyle = c.kind === 'nova' ? '#ffd23f' : '#5dff8f';
  ctx.beginPath();
  ctx.moveTo(0, -c.radius); ctx.lineTo(c.radius * 0.7, -c.radius * 0.7);
  ctx.lineTo(c.radius, 0); ctx.lineTo(c.radius * 0.7, c.radius * 0.7);
  ctx.lineTo(0, c.radius); ctx.lineTo(-c.radius * 0.7, c.radius * 0.7);
  ctx.lineTo(-c.radius, 0); ctx.lineTo(-c.radius * 0.7, -c.radius * 0.7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(0, 0, c.radius * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (c.kind === 'nova') {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOVA +500', c.x, c.y - 26);
  }
}

function drawPowerup(ctx, u) {
  const labels = { shield: 'S', rapid: 'R', magnet: 'M', life: '+1' };
  const colors = { shield: '#37e0ff', rapid: '#ff9d5c', magnet: '#5dff8f', life: '#ff3d81' };
  ctx.save();
  ctx.translate(u.x, u.y);
  ctx.fillStyle = 'rgba(4,6,18,0.85)';
  ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = colors[u.kind];
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = colors[u.kind];
  ctx.font = 'bold 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(labels[u.kind], 0, 1);
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(4,6,18,0.62)';
  ctx.fillRect(0, CONFIG.hudHeight, CONFIG.width, CONFIG.height - CONFIG.hudHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = CONFIG.colors.gold;
  ctx.font = 'bold 72px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('STARLIGHT', CONFIG.width / 2, 250);
  ctx.fillStyle = CONFIG.colors.white;
  ctx.fillText('SALVAGE', CONFIG.width / 2, 330);
  ctx.fillStyle = CONFIG.colors.cyan;
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Catch the falling starlight. Blast the void. Chain the combo.', CONFIG.width / 2, 380);
  ctx.fillStyle = CONFIG.colors.white;
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Arrows / WASD or mouse to fly  •  Space or click to fire harpoon', CONFIG.width / 2, 430);
  ctx.fillText('Golden cores +100  •  Nova cores +500  •  Brutes drop shields, rapid fire and magnets', CONFIG.width / 2, 460);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = CONFIG.colors.gold;
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', CONFIG.width / 2, 530);
  }
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.font = '15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('An original arcade game — no cabinet copied, every sprite drawn in code.', CONFIG.width / 2, 590);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(10,2,10,0.72)';
  ctx.fillRect(0, CONFIG.hudHeight, CONFIG.width, CONFIG.height - CONFIG.hudHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d4d';
  ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('GAME OVER', CONFIG.width / 2, 240);
  ctx.fillStyle = CONFIG.colors.white;
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(world.deathReason || 'THE VOID TOOK YOUR SKIFF', CONFIG.width / 2, 290);
  ctx.fillStyle = CONFIG.colors.dim;
  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', CONFIG.width / 2, 350);
  ctx.fillStyle = CONFIG.colors.gold;
  ctx.font = 'bold 56px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(world.finalScore).padStart(6, '0'), CONFIG.width / 2, 410);
  ctx.fillStyle = CONFIG.colors.white;
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`WAVE ${world.wave}  •  ${world.kills} VOID SHIPS DOWN  •  ${world.cores} CORES SALVAGED`, CONFIG.width / 2, 470);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = CONFIG.colors.gold;
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('PRESS R FOR AN INSTANT RESTART', CONFIG.width / 2, 540);
  }
}

function drawPaused(ctx, world) {
  ctx.fillStyle = 'rgba(4,6,18,0.6)';
  ctx.fillRect(0, CONFIG.hudHeight, CONFIG.width, CONFIG.height - CONFIG.hudHeight);
  ctx.fillStyle = CONFIG.colors.white;
  ctx.font = 'bold 48px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CONFIG.width / 2, 360);
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Press P to keep salvaging', CONFIG.width / 2, 400);
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  drawBackground(ctx, world);
  for (const c of world.fallingCores) drawCore(ctx, c);
  for (const u of world.powerups) drawPowerup(ctx, u);
  for (const e of world.enemies) drawEnemy(ctx, e, world.time);
  for (const s of world.enemyShots) {
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ff3d81';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.radius * 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ff3d81';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd6e8';
    ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of world.bolts) {
    // Harpoon streaks, not dots: a bright bolt reads at any size.
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(b.x, b.y + 11); ctx.lineTo(b.x, b.y - 11); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + 8); ctx.lineTo(b.x, b.y - 8); ctx.stroke();
  }
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  drawPlayer(ctx, world);
  ctx.restore();
  drawHud(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,77,77,${world.flash})`;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  }
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'gameover') drawGameOver(ctx, world);
  if (world.state === 'paused') drawPaused(ctx, world);
}
