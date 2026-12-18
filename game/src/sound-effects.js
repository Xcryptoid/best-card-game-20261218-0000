// All sound is synthesised with WebAudio: plucked pentatonic notes for card
// plays (each guild has its own pitch), a soft thud for strikes, a chime
// arpeggio for the win flourish. No audio files, no network.
let audioContext = null;
let muted = false;

const GUILD_NOTES = { ember: 523.25, tide: 392.0, thorn: 440.0, gilt: 587.33 };

function ensureContext() {
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (Factory) audioContext = new Factory();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function pluck(frequency, seconds = 0.35, volume = 0.16, type = 'triangle') {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + seconds);
}

export function playCardSound(guildKey) {
  pluck(GUILD_NOTES[guildKey] || 440, 0.4, 0.18);
  setTimeout(() => pluck((GUILD_NOTES[guildKey] || 440) * 1.5, 0.3, 0.1), 70);
}

export function playDrawSound() {
  pluck(880, 0.12, 0.06, 'sine');
}

export function playStrikeSound(big = false) {
  pluck(big ? 98 : 147, 0.28, 0.22, 'sine');
  pluck(73, 0.35, 0.14, 'sine');
}

export function playWardSound() {
  pluck(1174.66, 0.25, 0.1, 'sine');
}

export function playHealSound() {
  [523.25, 659.25, 783.99].forEach((note, i) => setTimeout(() => pluck(note, 0.35, 0.1), i * 90));
}

export function playWinFanfare() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach(
    (note, i) => setTimeout(() => pluck(note, 0.55, 0.16), i * 140),
  );
}

export function playLossTone() {
  [392.0, 329.63, 261.63].forEach((note, i) => setTimeout(() => pluck(note, 0.6, 0.13, 'sine'), i * 220));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function soundIsMuted() {
  return muted;
}
