// Starlight Salvage — synthesized sound: no audio files, no network.
// Every effect is a short WebAudio oscillator/envelope; the music is a
// quiet bass arpeggio that steps up a semitone each wave.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;
  const bassNotes = [55, 55, 65.41, 49, 55, 55, 73.42, 65.41];

  function ensure() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), audio.currentTime + duration);
    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + duration + 0.02);
  }

  return {
    unlock() { ensure(); },
    setMuted(value) { muted = value; },
    isMuted() { return muted; },
    shoot() { tone(880, 0.09, 'square', 0.05, 440); },
    hit() { tone(220, 0.08, 'triangle', 0.09, 110); },
    collect() { tone(660, 0.12, 'sine', 0.12, 1320); },
    nova() { tone(523, 0.25, 'sine', 0.14, 2093); tone(784, 0.3, 'sine', 0.08, 1568); },
    powerup() { tone(392, 0.1, 'sine', 0.12, 587); tone(587, 0.16, 'sine', 0.1, 880); },
    hurt() { tone(160, 0.35, 'sawtooth', 0.16, 40); },
    waveClear() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.1), i * 90)); },
    gameOver() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 160)); },
    startMusic(wave) {
      if (musicTimer) return;
      musicStep = 0;
      musicTimer = setInterval(() => {
        if (muted) return;
        const note = bassNotes[musicStep % bassNotes.length] * Math.pow(2, Math.min(wave - 1, 4) / 24);
        tone(note, 0.32, 'triangle', 0.045);
        musicStep += 1;
      }, 340);
    },
    stopMusic() {
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    },
  };
}
