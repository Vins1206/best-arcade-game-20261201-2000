// Starlight Salvage — tuning, waves and scoring. One clear job: numbers only.
export const CONFIG = {
  width: 1280,
  height: 720,
  hudHeight: 84,
  playerSpeed: 460,
  playerRadius: 22,
  bulletSpeed: 720,
  fireInterval: 0.16,
  rapidFireInterval: 0.08,
  startLives: 3,
  maxLives: 5,
  comboWindow: 3.0,
  maxCombo: 5,
  // Points: shooting pays for risk — close-range kills and golden cores pay most.
  points: { mite: 50, drifter: 100, weaver: 150, brute: 300, core: 100, novaCore: 500, waveClear: 250 },
  // Wave table: spawn interval, enemy speed, mix. Waves escalate in readable steps.
  waves: [
    { interval: 1.15, speed: 90, mix: { mite: 1.0 } },
    { interval: 1.0, speed: 105, mix: { mite: 0.7, drifter: 0.3 } },
    { interval: 0.88, speed: 120, mix: { mite: 0.5, drifter: 0.35, weaver: 0.15 } },
    { interval: 0.78, speed: 135, mix: { mite: 0.4, drifter: 0.3, weaver: 0.2, brute: 0.1 } },
    { interval: 0.68, speed: 150, mix: { mite: 0.3, drifter: 0.3, weaver: 0.25, brute: 0.15 } },
    { interval: 0.6, speed: 165, mix: { mite: 0.25, drifter: 0.3, weaver: 0.25, brute: 0.2 } },
  ],
  waveLength: 26,
  enemyShotSpeed: 190,
  colors: {
    bgTop: '#0a1030', bgBottom: '#05060f', gold: '#ffd23f', goldDeep: '#f5a623',
    magenta: '#ff3d81', cyan: '#37e0ff', green: '#5dff8f', violet: '#9b6bff',
    white: '#f4f7ff', dim: '#8fa3d9', red: '#ff4d4d',
  },
};

export function waveConfig(wave) {
  const table = CONFIG.waves;
  const base = table[Math.min(wave - 1, table.length - 1)];
  const extra = Math.max(0, wave - table.length);
  return {
    interval: Math.max(0.42, base.interval - extra * 0.04),
    speed: base.speed + extra * 10,
    mix: base.mix,
  };
}

export function pickEnemyType(mix, roll) {
  let acc = 0;
  for (const [type, weight] of Object.entries(mix)) {
    acc += weight;
    if (roll <= acc) return type;
  }
  return 'mite';
}
