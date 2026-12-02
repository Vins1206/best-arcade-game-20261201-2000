// Starlight Salvage — screenshot staging: ?shot=start|play|combo|end
// Builds a fixed, busy scene from the game's own code (seeded, no animation)
// so each screenshot is a real render of the game, not a mock-up.
import { CONFIG } from './config.js';
import { createWorld, initStars } from './world.js';
import { createEnemy, createCore, createPowerup } from './entities.js';

export function stageShot(world, shot) {
  const seed = shot === 'combo' ? 777 : shot === 'end' ? 4242 : 20261201;
  const staged = createWorld(seed);
  Object.assign(world, staged);
  initStars(world);
  world.hiScore = 18900;
  if (shot === 'start') {
    world.state = 'title';
    world.score = 0;
    world.lives = 3;
    world.wave = 1;
    world.player.x = CONFIG.width / 2;
    world.player.y = CONFIG.height - 110;
    world.enemies.push(createEnemy('mite', 220, 300, 90, world.random));
    world.enemies.push(createEnemy('drifter', 1080, 180, 90, world.random));
    world.enemies.push(createEnemy('weaver', 1030, 320, 90, world.random));
    world.fallingCores.push(createCore(300, 430, 'core'));
    world.fallingCores.push(createCore(950, 430, 'nova'));
    return;
  }
  if (shot === 'play') {
    world.state = 'playing';
    world.score = 12450;
    world.lives = 2;
    world.wave = 3;
    world.cores = 18;
    world.kills = 41;
    world.combo = 7;
    world.multiplier = 2;
    world.comboTimer = 2.0;
    world.spawnedThisWave = 14;
    world.player.x = 620;
    world.player.y = 590;
    world.enemies.push(createEnemy('mite', 260, 200, 120, world.random));
    world.enemies.push(createEnemy('mite', 420, 150, 120, world.random));
    world.enemies.push(createEnemy('mite', 540, 260, 120, world.random));
    world.enemies.push(createEnemy('drifter', 700, 180, 120, world.random));
    world.enemies.push(createEnemy('drifter', 1140, 320, 120, world.random));
    world.enemies.push(createEnemy('weaver', 940, 230, 120, world.random));
    world.enemies.push(createEnemy('weaver', 180, 340, 120, world.random));
    world.enemies.push(createEnemy('brute', 1080, 160, 120, world.random));
    world.enemies.push(createEnemy('mite', 860, 300, 120, world.random));
    world.fallingCores.push(createCore(480, 380, 'core'));
    world.fallingCores.push(createCore(820, 300, 'nova'));
    world.fallingCores.push(createCore(1020, 420, 'core'));
    world.fallingCores.push(createCore(640, 460, 'core'));
    world.powerups.push(createPowerup(360, 420, 'shield'));
    world.bolts.push({ x: 610, y: 520, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 630, y: 480, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 620, y: 420, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 600, y: 380, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 640, y: 340, vx: 0, vy: -720, radius: 4, dead: false });
    world.message = 'NOVA CORE INBOUND — 500 POINTS, GRAB IT FAST';
    world.messageTimer = 2.0;
    return;
  }
  if (shot === 'combo') {
    world.state = 'playing';
    world.score = 48750;
    world.lives = 3;
    world.wave = 5;
    world.cores = 52;
    world.kills = 128;
    world.combo = 19;
    world.multiplier = 5;
    world.comboTimer = 2.6;
    world.spawnedThisWave = 21;
    world.player.x = 560;
    world.player.y = 580;
    world.player.shieldUntil = world.time + 8;
    world.enemies.push(createEnemy('brute', 400, 170, 150, world.random));
    world.enemies.push(createEnemy('brute', 880, 190, 150, world.random));
    world.enemies.push(createEnemy('brute', 760, 140, 150, world.random));
    world.enemies.push(createEnemy('weaver', 240, 260, 150, world.random));
    world.enemies.push(createEnemy('weaver', 1040, 280, 150, world.random));
    world.enemies.push(createEnemy('weaver', 1200, 360, 150, world.random));
    world.enemies.push(createEnemy('drifter', 640, 210, 150, world.random));
    world.enemies.push(createEnemy('mite', 760, 330, 150, world.random));
    world.enemies.push(createEnemy('mite', 520, 300, 150, world.random));
    world.enemies.push(createEnemy('mite', 340, 380, 150, world.random));
    world.fallingCores.push(createCore(700, 360, 'nova'));
    world.fallingCores.push(createCore(440, 430, 'core'));
    world.fallingCores.push(createCore(960, 400, 'core'));
    world.fallingCores.push(createCore(880, 480, 'core'));
    world.powerups.push(createPowerup(1080, 460, 'rapid'));
    world.bolts.push({ x: 550, y: 500, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 570, y: 440, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 560, y: 380, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 540, y: 320, vx: 0, vy: -720, radius: 4, dead: false });
    world.bolts.push({ x: 580, y: 280, vx: 0, vy: -720, radius: 4, dead: false });
    world.enemyShots.push({ x: 700, y: 300, vx: -40, vy: 180, radius: 6, dead: false });
    world.enemyShots.push({ x: 900, y: 260, vx: 30, vy: 180, radius: 6, dead: false });
    world.message = 'WAVE 5 — FASTER, MEANER, RICHER';
    world.messageTimer = 2.0;
    return;
  }
  // end: game over with the final score on screen.
  world.state = 'gameover';
  world.score = 52300;
  world.finalScore = 52300;
  world.lives = 0;
  world.wave = 6;
  world.cores = 61;
  world.kills = 149;
  world.deathReason = 'RAMMED BY A BRUTE';
  world.player.alive = false;
  world.enemies.push(createEnemy('brute', 640, 300, 150, world.random));
  world.enemies.push(createEnemy('mite', 420, 220, 150, world.random));
  world.enemies.push(createEnemy('weaver', 880, 240, 150, world.random));
  world.fallingCores.push(createCore(520, 380, 'core'));
}
