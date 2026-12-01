// Starlight Salvage — world: spawning, waves, movement, collisions, scoring.
// The world owns the whole game state; render.js only draws it.
import { CONFIG, waveConfig, pickEnemyType } from './config.js';
import { mulberry32, randomInRange } from './random.js';
import {
  createPlayer, createBolt, createEnemyShot, createEnemy, createCore,
  createPowerup, burst,
} from './entities.js';

export function createWorld(seed) {
  const random = mulberry32(seed || 20261201);
  return {
    random, state: 'title', // title | playing | paused | waveclear | gameover
    score: 0, hiScore: 0, lives: CONFIG.startLives, wave: 1,
    combo: 0, comboTimer: 0, multiplier: 1, cores: 0, kills: 0,
    player: createPlayer(),
    bolts: [], enemies: [], enemyShots: [], fallingCores: [], powerups: [], particles: [], stars: [],
    spawnTimer: 0, spawnedThisWave: 0, waveTime: 0, waveClearTimer: 0,
    deathReason: '', finalScore: 0, time: 0, shake: 0, flash: 0,
    message: '', messageTimer: 0,
    novaTimer: 9,
  };
}

export function initStars(world) {
  world.stars = [];
  for (let i = 0; i < 130; i++) {
    world.stars.push({
      x: world.random() * CONFIG.width, y: world.random() * CONFIG.height,
      size: 0.6 + world.random() * 1.9, speed: 12 + world.random() * 42,
      twinkle: world.random() * Math.PI * 2,
    });
  }
}

export function startGame(world, audio) {
  const keptHi = world.hiScore;
  const fresh = createWorld(Math.floor(Math.random() * 1e9));
  Object.assign(world, fresh);
  initStars(world);
  world.state = 'playing';
  world.hiScore = keptHi;
  if (audio) { audio.unlock(); audio.startMusic(1); }
  showMessage(world, 'WAVE 1 — SALVAGE THE FALLING STARLIGHT');
}

export function showMessage(world, text) {
  world.message = text;
  world.messageTimer = 2.4;
}

function addScore(world, base, x, y) {
  const gained = base * world.multiplier;
  world.score += gained;
  world.combo += 1;
  world.comboTimer = CONFIG.comboWindow;
  world.multiplier = Math.min(CONFIG.maxCombo, 1 + Math.floor(world.combo / 4));
  return gained;
}

function spawnEnemy(world) {
  const cfg = waveConfig(world.wave);
  const type = pickEnemyType(cfg.mix, world.random());
  const x = randomInRange(world.random, 50, CONFIG.width - 50);
  world.enemies.push(createEnemy(type, x, -40, cfg.speed * randomInRange(world.random, 0.85, 1.2), world.random));
  world.spawnedThisWave += 1;
}

function spawnCore(world, x, y, kind) {
  world.fallingCores.push(createCore(x, y, kind));
}

function dropPowerup(world, x, y) {
  const kinds = ['shield', 'rapid', 'magnet', 'life'];
  const kind = kinds[Math.floor(world.random() * kinds.length)];
  world.powerups.push(createPowerup(x, y, kind));
}

export function killEnemy(world, enemy, audio) {
  enemy.dead = true;
  world.kills += 1;
  const gained = addScore(world, enemy.score, enemy.x, enemy.y);
  burst(world.particles, enemy.x, enemy.y, enemy.type === 'brute' ? '#ff9d5c' : '#ff3d81', enemy.type === 'brute' ? 26 : 14, 260);
  if (audio) audio.hit();
  // Brutes always drop a core; others sometimes do. Risk pays: cores fall where the fight was.
  if (enemy.type === 'brute' || world.random() < 0.4) spawnCore(world, enemy.x, enemy.y, 'core');
  if (enemy.type === 'brute' && world.random() < 0.55) dropPowerup(world, enemy.x, enemy.y);
  return gained;
}

function hurtPlayer(world, reason, audio) {
  const now = world.time;
  if (now < world.player.invincibleUntil) return;
  if (now < world.player.shieldUntil) {
    world.player.shieldUntil = 0;
    world.player.invincibleUntil = now + 1.2;
    burst(world.particles, world.player.x, world.player.y, '#37e0ff', 22, 300);
    showMessage(world, 'SHIELD ABSORBED THE HIT');
    if (audio) audio.hit();
    return;
  }
  world.lives -= 1;
  world.combo = 0;
  world.multiplier = 1;
  world.shake = 14;
  world.flash = 0.35;
  burst(world.particles, world.player.x, world.player.y, '#ff4d4d', 30, 320);
  if (audio) audio.hurt();
  if (world.lives <= 0) {
    world.player.alive = false;
    world.state = 'gameover';
    world.finalScore = world.score;
    world.deathReason = reason;
    world.hiScore = Math.max(world.hiScore, world.score);
    if (audio) { audio.gameOver(); audio.stopMusic(); }
  } else {
    world.player.invincibleUntil = now + 2.0;
    showMessage(world, `HULL BREACH — ${world.lives} ${world.lives === 1 ? 'LIFE' : 'LIVES'} LEFT`);
  }
}

function updatePlayer(world, input, dt, audio) {
  const p = world.player;
  if (!p.alive) return;
  const dir = { x: 0, y: 0 };
  if (input.keys.has('ArrowLeft') || input.keys.has('a') || input.keys.has('A')) dir.x -= 1;
  if (input.keys.has('ArrowRight') || input.keys.has('d') || input.keys.has('D')) dir.x += 1;
  if (input.keys.has('ArrowUp') || input.keys.has('w') || input.keys.has('W')) dir.y -= 1;
  if (input.keys.has('ArrowDown') || input.keys.has('s') || input.keys.has('S')) dir.y += 1;
  if (dir.x !== 0 || dir.y !== 0) {
    const len = Math.hypot(dir.x, dir.y) || 1;
    p.x += (dir.x / len) * CONFIG.playerSpeed * dt;
    p.y += (dir.y / len) * CONFIG.playerSpeed * dt;
    p.tilt = dir.x * 0.28;
  } else if (input.mouseX !== null) {
    // Mouse steers smoothly toward the pointer; keyboard always wins when used.
    const dx = input.mouseX - p.x;
    const dy = (input.mouseY === null ? 0 : input.mouseY - p.y) * 0.4;
    p.x += dx * Math.min(1, dt * 10);
    p.y += dy * Math.min(1, dt * 10);
    p.tilt = Math.max(-0.3, Math.min(0.3, dx * 0.002));
  } else {
    p.tilt *= 0.9;
  }
  p.x = Math.max(28, Math.min(CONFIG.width - 28, p.x));
  p.y = Math.max(CONFIG.hudHeight + 40, Math.min(CONFIG.height - 36, p.y));
  p.fireCooldown -= dt;
  if (input.firing && p.fireCooldown <= 0) {
    const interval = world.time < p.rapidUntil ? CONFIG.rapidFireInterval : CONFIG.fireInterval;
    p.fireCooldown = interval;
    // Triple harpoon: a centre bolt plus two flankers — a sweeping skiff still
    // lands hits, and lining up under a brute pays off fast.
    world.bolts.push(createBolt(p.x, p.y - 24));
    world.bolts.push(createBolt(p.x - 12, p.y - 20));
    world.bolts.push(createBolt(p.x + 12, p.y - 20));
    if (audio) audio.shoot();
  }
}

function updateEnemies(world, dt, audio) {
  const p = world.player;
  for (const e of world.enemies) {
    e.phase += dt * 2;
    e.spin += dt * 1.5;
    if (e.type === 'weaver') {
      e.x += Math.sin(e.phase) * 130 * dt;
      e.y += e.vy * 0.85 * dt;
    } else if (e.type === 'drifter') {
      e.x += Math.sin(e.phase * 0.7) * 45 * dt;
      e.y += e.vy * dt;
    } else {
      // Mites drift faintly toward the skiff, so the fight comes to the player.
      const toward = p.alive ? Math.sign(p.x - e.x) : 0;
      e.x += toward * 26 * dt;
      e.y += e.vy * dt;
    }
    e.shootCooldown -= dt;
    if ((e.type === 'drifter' || e.type === 'brute') && e.shootCooldown <= 0 && e.y > 90 && e.y < 420 && p.alive) {
      e.shootCooldown = 1.8 + world.random() * 1.2;
      const dx = p.x - e.x; const dy = p.y - e.y;
      const len = Math.hypot(dx, dy) || 1;
      world.enemyShots.push(createEnemyShot(e.x, e.y + e.radius, (dx / len) * CONFIG.enemyShotSpeed, (dy / len) * CONFIG.enemyShotSpeed));
    }
    if (e.y > CONFIG.height + 50) e.dead = true; // slipped past: combo resets, no life lost
    if (e.y > CONFIG.height + 50 && world.combo > 0) { world.combo = 0; world.multiplier = 1; }
  }
  world.enemies = world.enemies.filter((e) => !e.dead);
}

function collide(world, audio) {
  const p = world.player;
  // Bolts vs enemies.
  for (const b of world.bolts) {
    for (const e of world.enemies) {
      if (e.dead || b.dead) continue;
      const dx = b.x - e.x; const dy = b.y - e.y;
      if (dx * dx + dy * dy < (b.radius + e.radius) * (b.radius + e.radius)) {
        b.dead = true;
        e.hp -= 1;
        burst(world.particles, b.x, b.y, '#ffd23f', 5, 160);
        if (e.hp <= 0) killEnemy(world, e, audio);
        break;
      }
    }
  }
  world.bolts = world.bolts.filter((b) => !b.dead);
  // Enemies vs player.
  if (p.alive) {
    for (const e of world.enemies) {
      if (e.dead) continue;
      const dx = p.x - e.x; const dy = p.y - e.y;
      if (dx * dx + dy * dy < (p.radius + e.radius - 6) * (p.radius + e.radius - 6)) {
        killEnemy(world, e, null);
        hurtPlayer(world, `RAMMED BY A ${e.type.toUpperCase()}`, audio);
        break;
      }
    }
    // Enemy shots vs player.
    for (const s of world.enemyShots) {
      if (s.dead) continue;
      const dx = p.x - s.x; const dy = p.y - s.y;
      if (dx * dx + dy * dy < (p.radius + s.radius - 4) * (p.radius + s.radius - 4)) {
        s.dead = true;
        hurtPlayer(world, 'HIT BY A VOID BOLT', audio);
        break;
      }
    }
    // Cores vs player: flying through a core banks it.
    for (const c of world.fallingCores) {
      if (c.dead) continue;
      const magnet = world.time < p.magnetUntil ? 90 : 0;
      const dx = p.x - c.x; const dy = p.y - c.y;
      const dist = Math.hypot(dx, dy);
      if (magnet && dist < 140) { c.x += (dx / (dist || 1)) * 260 * 0.016; c.y += (dy / (dist || 1)) * 260 * 0.016; }
      if (dist < p.radius + c.radius + magnet * 0.4) {
        c.dead = true;
        world.cores += 1;
        const base = c.kind === 'nova' ? CONFIG.points.novaCore : CONFIG.points.core;
        addScore(world, base, c.x, c.y);
        burst(world.particles, c.x, c.y, c.kind === 'nova' ? '#ffd23f' : '#5dff8f', c.kind === 'nova' ? 24 : 10, 240);
        if (audio) { if (c.kind === 'nova') audio.nova(); else audio.collect(); }
      }
    }
    // Powerups vs player.
    for (const u of world.powerups) {
      if (u.dead) continue;
      const dx = p.x - u.x; const dy = p.y - u.y;
      if (dx * dx + dy * dy < (p.radius + u.radius + 6) * (p.radius + u.radius + 6)) {
        u.dead = true;
        if (u.kind === 'shield') { p.shieldUntil = world.time + 12; showMessage(world, 'SHIELD ONLINE — ONE FREE HIT'); }
        if (u.kind === 'rapid') { p.rapidUntil = world.time + 10; showMessage(world, 'RAPID HARPOON — 10 SECONDS'); }
        if (u.kind === 'magnet') { p.magnetUntil = world.time + 10; showMessage(world, 'CORE MAGNET — 10 SECONDS'); }
        if (u.kind === 'life' && world.lives < CONFIG.maxLives) { world.lives += 1; showMessage(world, '+1 LIFE — THE CREW THANKS YOU'); }
        burst(world.particles, u.x, u.y, '#37e0ff', 16, 240);
        if (audio) audio.powerup();
      }
    }
  }
}

export function updateWorld(world, input, dt, audio) {
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 40);
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.4);
  if (world.messageTimer > 0) world.messageTimer -= dt;
  for (const s of world.stars) {
    s.y += s.speed * dt;
    s.twinkle += dt * 3;
    if (s.y > CONFIG.height) { s.y = -2; s.x = world.random() * CONFIG.width; }
  }
  for (const pt of world.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
    if (pt.life <= 0) pt.dead = true;
  }
  world.particles = world.particles.filter((pt) => !pt.dead);

  if (world.state === 'playing') {
    if (world.comboTimer > 0) {
      world.comboTimer -= dt;
      if (world.comboTimer <= 0) { world.combo = 0; world.multiplier = 1; }
    }
    world.waveTime += dt;
    const cfg = waveConfig(world.wave);
    world.spawnTimer -= dt;
    if (world.spawnedThisWave < CONFIG.waveLength && world.spawnTimer <= 0) {
      spawnEnemy(world);
      world.spawnTimer = cfg.interval * randomInRange(world.random, 0.8, 1.25);
    }
    // A golden nova core drifts in every ~9 seconds: 500 points, but it falls fast and expires.
    world.novaTimer -= dt;
    if (world.novaTimer <= 0) {
      world.novaTimer = 9;
      spawnCore(world, randomInRange(world.random, 80, CONFIG.width - 80), 90, 'nova');
      showMessage(world, 'NOVA CORE INBOUND — 500 POINTS, GRAB IT FAST');
    }
    updatePlayer(world, input, dt, audio);
    updateEnemies(world, dt, audio);
    for (const b of world.bolts) { b.y += b.vy * dt; if (b.y < 60) b.dead = true; }
    world.bolts = world.bolts.filter((b) => !b.dead);
    for (const s of world.enemyShots) { s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > CONFIG.height || s.x < 0 || s.x > CONFIG.width) s.dead = true; }
    world.enemyShots = world.enemyShots.filter((s) => !s.dead);
    for (const c of world.fallingCores) {
      c.y += c.vy * dt; c.phase += dt * 4; c.ttl -= dt;
      if (c.y > CONFIG.height + 20 || c.ttl <= 0) c.dead = true;
    }
    world.fallingCores = world.fallingCores.filter((c) => !c.dead);
    for (const u of world.powerups) { u.y += u.vy * dt; u.phase += dt * 4; if (u.y > CONFIG.height + 20) u.dead = true; }
    world.powerups = world.powerups.filter((u) => !u.dead);
    collide(world, audio);
    // Wave clear: every spawned enemy resolved and none left on screen.
    if (world.spawnedThisWave >= CONFIG.waveLength && world.enemies.length === 0 && world.state === 'playing') {
      const bonus = CONFIG.points.waveClear * world.wave;
      world.score += bonus;
      world.state = 'waveclear';
      world.waveClearTimer = 2.6;
      showMessage(world, `WAVE ${world.wave} CLEAR — BONUS +${bonus}`);
      if (audio) audio.waveClear();
    }
  } else if (world.state === 'waveclear') {
    world.waveClearTimer -= dt;
    updatePlayer(world, input, dt, audio);
    for (const b of world.bolts) { b.y += b.vy * dt; if (b.y < 60) b.dead = true; }
    world.bolts = world.bolts.filter((b) => !b.dead);
    if (world.waveClearTimer <= 0) {
      world.wave += 1;
      world.spawnedThisWave = 0;
      world.spawnTimer = 0.6;
      world.state = 'playing';
      showMessage(world, `WAVE ${world.wave} — FASTER, MEANER, RICHER`);
      if (audio) audio.startMusic(world.wave);
    }
  }
}
