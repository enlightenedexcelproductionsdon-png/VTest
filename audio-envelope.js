// Simple ADSR envelope helper and test for WebAudio
export function applyEnvelopeAndPlay(audioContext, {
  attack = 0.02,
  decay = 0.1,
  sustain = 0.6,
  release = 0.2,
  duration = 1.0, // total duration including release
  type = 'sine',  // oscillator type if using oscillator
  frequency = 440
} = {}) {
  // Must be called from a user gesture (click) or ensure audioContext.resume() was called
  const now = audioContext.currentTime;

  // Create nodes
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = type;
  osc.frequency.value = frequency;

  // Start at 0 volume
  gain.gain.setValueAtTime(0.0001, now); // avoid exact zero for some ramps
  // Attack: ramp up to 1.0
  gain.gain.linearRampToValueAtTime(1.0, now + attack);
  // Decay: ramp down to sustain level
  gain.gain.linearRampToValueAtTime(sustain, now + attack + decay);
  // Schedule release
  const releaseStart = now + Math.max(0, duration - release);
  gain.gain.setValueAtTime(sustain, releaseStart);
  gain.gain.linearRampToValueAtTime(0.0001, releaseStart + release);

  // Connect and start/stop
  osc.connect(gain).connect(audioContext.destination);
  osc.start(now);
  // Stop slightly after release completes to ensure node is cleaned up
  osc.stop(releaseStart + release + 0.05);
}

// Example user-gesture initialization
document.getElementById('start-audio')?.addEventListener('click', async function() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioContextClass();
  // Resume on user gesture
  await ctx.resume();
  // Play simple envelope test
  applyEnvelopeAndPlay(ctx, { attack: 0.05, decay: 0.2, sustain: 0.5, release: 0.3, duration: 1.2, frequency: 220 });
}, { once: true });