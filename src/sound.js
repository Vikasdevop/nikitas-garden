/**
 * Nikita's Garden — Dreamy Web Audio Soundscape Engine
 * 100% pure procedural Web Audio API (zero external MP3 files, zero loading lag, works offline & on mobile):
 *   - Gentle Ghibli-style romantic music-box / harp melody + warm breathing pad
 *   - 24-hour adaptive nature ambience (morning breeze & distant songbirds vs. starry night wind & soft crickets)
 *   - Interactive crystal chimes when tapping anywhere for love words/hearts
 *   - Ascending harp bloom shimmer when a flower blooms open
 */

window.NikitaGardenSound = (function () {
  'use strict';

  let audioCtx = null;
  let masterGain = null;
  let musicGain = null;
  let natureGain = null;
  let windNode = null;
  let windFilter = null;

  let isEnabled = false;
  let isUnlocked = false;
  let currentSkyId = 'night';

  let melodyTimer = null;
  let natureTimer = null;
  let chordIndex = 0;
  let noteStep = 0;

  // Warm romantic Studio-Ghibli-inspired chord progression (Hz):
  // Cmaj9 -> Am9 -> Fmaj7 -> G6
  const CHORDS = [
    [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
    [220.00, 261.63, 329.63, 392.00, 493.88], // Am9
    [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj7
    [196.00, 246.94, 293.66, 329.63, 392.00]  // G6
  ];

  // Sparkling high chime notes for interactive taps (pentatonic C major)
  const CHIME_SCALE = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
  let tapChimeIdx = 0;

  function ensureContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      audioCtx = new AudioCtx();

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);

      musicGain = audioCtx.createGain();
      musicGain.gain.setValueAtTime(0.55, audioCtx.currentTime);
      musicGain.connect(masterGain);

      natureGain = audioCtx.createGain();
      natureGain.gain.setValueAtTime(0.32, audioCtx.currentTime);
      natureGain.connect(masterGain);

      startSoftWindBed();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    isUnlocked = true;
    return true;
  }

  /**
   * Gentle filtered soft mountain breeze (pink-ish noise through low-pass filter)
   */
  function startSoftWindBed() {
    if (!audioCtx || windNode) return;
    const bufferSize = audioCtx.sampleRate * 3;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.14;
    }

    windNode = audioCtx.createBufferSource();
    windNode.buffer = buffer;
    windNode.loop = true;

    windFilter = audioCtx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(340, audioCtx.currentTime);
    windFilter.Q.setValueAtTime(0.7, audioCtx.currentTime);

    const windGain = audioCtx.createGain();
    windGain.gain.setValueAtTime(0.16, audioCtx.currentTime);

    windNode.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(natureGain);
    windNode.start();
  }

  /**
   * Soft ethereal felt-piano / music-box note
   */
  function playSoftNote(freq, delaySec, durationSec, volume) {
    if (!audioCtx || !isEnabled) return;
    const t = audioCtx.currentTime + delaySec;

    const osc = audioCtx.createOscillator();
    const oscHarm = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(freq * 2, t);

    const harmGain = audioCtx.createGain();
    harmGain.gain.setValueAtTime(0.08, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2600, freq * 3.8), t);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(volume, t + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    osc.connect(filter);
    oscHarm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(musicGain);

    osc.start(t);
    oscHarm.start(t);
    osc.stop(t + durationSec + 0.05);
    oscHarm.stop(t + durationSec + 0.05);
  }

  /**
   * Warm slow breathing background pad chord
   */
  function playWarmPad(chord) {
    if (!audioCtx || !isEnabled) return;
    const t = audioCtx.currentTime;
    const dur = 5.4;

    [chord[0] * 0.5, chord[1], chord[2]].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.045 : 0.028, t + 1.6);
      env.gain.linearRampToValueAtTime(0.0001, t + dur);

      osc.connect(env);
      env.connect(musicGain);
      osc.start(t);
      osc.stop(t + dur + 0.1);
    });
  }

  /**
   * Gentle distant morning bird chirp (Day / Dawn / Sunset)
   */
  function playDistantBird() {
    if (!audioCtx || !isEnabled) return;
    const t = audioCtx.currentTime;
    const chirps = 2 + Math.floor(Math.random() * 2);
    const baseFreq = 2100 + Math.random() * 900;

    for (let i = 0; i < chirps; i++) {
      const ct = t + i * 0.16;
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, ct);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, ct + 0.055);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, ct + 0.11);

      env.gain.setValueAtTime(0.0001, ct);
      env.gain.linearRampToValueAtTime(0.022, ct + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, ct + 0.12);

      osc.connect(env);
      env.connect(natureGain);
      osc.start(ct);
      osc.stop(ct + 0.14);
    }
  }

  /**
   * Very soft distant evening garden cricket trill (Night / Twilight)
   */
  function playNightCricket() {
    if (!audioCtx || !isEnabled) return;
    const t = audioCtx.currentTime;
    const pulses = 3 + Math.floor(Math.random() * 2);
    const freq = 4150 + Math.random() * 220;

    for (let i = 0; i < pulses; i++) {
      const ct = t + i * 0.065;
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ct);

      env.gain.setValueAtTime(0.0001, ct);
      env.gain.linearRampToValueAtTime(0.011, ct + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, ct + 0.052);

      osc.connect(env);
      env.connect(natureGain);
      osc.start(ct);
      osc.stop(ct + 0.06);
    }
  }

  function scheduleMelodyLoop() {
    clearInterval(melodyTimer);
    melodyTimer = setInterval(() => {
      if (!isEnabled || !audioCtx || audioCtx.state !== 'running') return;

      const chord = CHORDS[chordIndex];
      if (noteStep % 6 === 0) {
        playWarmPad(chord);
      }

      // Gentle breathing music-box pattern with organic pauses
      const pattern = [0, 2, 4, 3, 2, -1];
      const idx = pattern[noteStep % pattern.length];
      if (idx >= 0) {
        const octave = noteStep % 12 >= 6 ? 2 : 1;
        const freq = chord[idx % chord.length] * (octave === 2 && idx < 3 ? 2 : 1);
        playSoftNote(freq, 0, 2.5, 0.058);
      }

      noteStep++;
      if (noteStep % 6 === 0) {
        chordIndex = (chordIndex + 1) % CHORDS.length;
      }
    }, 820);
  }

  function scheduleNatureLoop() {
    clearInterval(natureTimer);
    natureTimer = setInterval(() => {
      if (!isEnabled || !audioCtx || audioCtx.state !== 'running') return;
      if (Math.random() > 0.55) return;

      const isNight = currentSkyId === 'night' || currentSkyId === 'twilight';
      if (isNight) {
        playNightCricket();
      } else {
        playDistantBird();
      }
    }, 3400);
  }

  function setSkyTheme(skyId) {
    currentSkyId = skyId || 'night';
    if (windFilter && audioCtx) {
      const targetHz = (currentSkyId === 'day' || currentSkyId === 'dawn') ? 440 : 280;
      windFilter.frequency.setTargetAtTime(targetHz, audioCtx.currentTime, 0.6);
    }
  }

  /**
   * Ascending harp bloom sparkle when a new flower opens
   */
  function playBloomShimmer() {
    if (!isEnabled || !audioCtx || audioCtx.state !== 'running') return;
    const notes = [392.00, 493.88, 587.33, 659.25, 783.99, 1046.50];
    notes.forEach((n, i) => {
      playSoftNote(n, i * 0.13, 2.2, 0.048);
    });
  }

  /**
   * Sweet twinkling crystal chime when tapping anywhere on the garden
   */
  function playTapChime() {
    if (!isEnabled || !audioCtx || audioCtx.state !== 'running') return;
    const freq = CHIME_SCALE[tapChimeIdx % CHIME_SCALE.length];
    tapChimeIdx++;
    playSoftNote(freq, 0, 1.5, 0.068);
    playSoftNote(freq * 1.5, 0.06, 1.2, 0.025);
  }

  function enable(playShimmer = true) {
    if (!ensureContext()) return false;
    isEnabled = true;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.68, now + 0.9);
    scheduleMelodyLoop();
    scheduleNatureLoop();
    if (playShimmer && audioCtx.state === 'running') {
      playBloomShimmer();
    }
    return true;
  }

  /**
   * Unlocks suspended mobile AudioContext on any first touch/click/keydown
   * so sound feels ALWAYS ON whenever the page opens!
   */
  function resumeIfNeeded() {
    if (!isEnabled) return;
    if (!audioCtx) {
      enable(true);
      return;
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().then(() => {
        if (isEnabled && audioCtx.state === 'running') {
          const now = audioCtx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
          masterGain.gain.linearRampToValueAtTime(0.68, now + 0.7);
          playBloomShimmer();
        }
      });
    }
  }

  function disable() {
    isEnabled = false;
    clearInterval(melodyTimer);
    clearInterval(natureTimer);
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  function toggle() {
    if (isEnabled) {
      disable();
      return false;
    }
    return enable();
  }

  return {
    enable,
    disable,
    toggle,
    resumeIfNeeded,
    setSkyTheme,
    playBloomShimmer,
    playTapChime,
    get isEnabled() {
      return isEnabled;
    },
    get isUnlocked() {
      return isUnlocked;
    }
  };
})();
