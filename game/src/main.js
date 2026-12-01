// Starlight Salvage — entrypoint: game loop, state machine, screenshot mode.
// ?shot=start|play|combo|end renders one fixed scene and stops (for screenshots).
// Otherwise: title -> playing -> waveclear -> playing ... -> gameover, R restarts instantly.
import { CONFIG } from './config.js';
import { createWorld, initStars, updateWorld, startGame } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const world = createWorld(20261201);
initStars(world);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let last = performance.now();
let shotRendered = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  audio.setMuted(input.muted);

  if (shot) {
    if (!shotRendered) {
      stageShot(world, shot);
      render(ctx, world);
      shotRendered = true;
      document.title = `Starlight Salvage — ${shot}`;
    }
    return; // screenshot mode: one frozen frame, no loop needed
  }

  if (input.restartPressed) {
    input.restartPressed = false;
    if (world.state === 'gameover' || world.state === 'playing' || world.state === 'waveclear' || world.state === 'paused') {
      startGame(world, audio);
    }
  }
  if (input.startPressed) {
    input.startPressed = false;
    audio.unlock();
    if (world.state === 'title') startGame(world, audio);
    else if (world.state === 'gameover') startGame(world, audio);
  }
  if (world.state === 'playing' && input.paused) {
    world.state = 'paused';
    input.paused = false;
  } else if (world.state === 'paused' && input.paused) {
    world.state = 'playing';
    input.paused = false;
  } else if (world.state !== 'playing' && world.state !== 'paused') {
    input.paused = false;
  }

  if (world.state === 'playing' || world.state === 'waveclear') {
    updateWorld(world, input, dt, audio);
  } else {
    world.time += dt;
    for (const s of world.stars) {
      s.y += s.speed * dt;
      if (s.y > CONFIG.height) { s.y = -2; s.x = Math.random() * CONFIG.width; }
    }
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}

render(ctx, world);
requestAnimationFrame(frame);
