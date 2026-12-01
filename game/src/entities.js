// Starlight Salvage — entities: player skiff, bolts, enemies, cores, powerups, particles.
// Each factory returns a plain object; update/draw live in world.js / render.js.
import { CONFIG } from './config.js';

export function createPlayer() {
  return {
    x: CONFIG.width / 2, y: CONFIG.height - 110,
    vx: 0, vy: 0, radius: CONFIG.playerRadius,
    fireCooldown: 0, invincibleUntil: 0, shieldUntil: 0,
    rapidUntil: 0, magnetUntil: 0, alive: true, tilt: 0,
  };
}

export function createBolt(x, y) {
  return { x, y, vx: 0, vy: -CONFIG.bulletSpeed, radius: 4, dead: false };
}

export function createEnemyShot(x, y, vx, vy) {
  return { x, y, vx, vy, radius: 6, dead: false };
}

export function createEnemy(type, x, y, speed, random) {
  const base = {
    mite: { hp: 1, radius: 18, score: CONFIG.points.mite },
    drifter: { hp: 2, radius: 22, score: CONFIG.points.drifter },
    weaver: { hp: 2, radius: 20, score: CONFIG.points.weaver },
    brute: { hp: 4, radius: 34, score: CONFIG.points.brute },
  }[type];
  return {
    type, x, y, vx: 0, vy: speed, hp: base.hp, maxHp: base.hp,
    radius: base.radius, score: base.score, dead: false,
    phase: random() * Math.PI * 2, shootCooldown: 1.2 + random() * 1.6,
    spin: random() * Math.PI * 2,
  };
}

export function createCore(x, y, kind) {
  return {
    kind: kind || 'core', x, y, vy: kind === 'nova' ? 55 : 75,
    radius: kind === 'nova' ? 16 : 12, dead: false, phase: Math.random() * Math.PI * 2,
    ttl: kind === 'nova' ? 7 : 14,
  };
}

export function createPowerup(x, y, kind) {
  return { kind, x, y, vy: 70, radius: 15, dead: false, phase: 0 };
}

export function createParticle(x, y, color, speed, life, size) {
  const angle = Math.random() * Math.PI * 2;
  return {
    x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    color, life, maxLife: life, size: size || 3, dead: false,
  };
}

export function burst(particles, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    particles.push(createParticle(x, y, color, speed * (0.4 + Math.random() * 0.8), 0.4 + Math.random() * 0.5, 2 + Math.random() * 3));
  }
}
