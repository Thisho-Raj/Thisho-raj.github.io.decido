// Web Audio API Synthesizer Utility
// Generates self-contained sound effects without downloading external audio files.

let audioCtx = null;
let isMuted = false;

// Initialize the AudioContext lazily on user interaction
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const toggleMute = () => {
  isMuted = !isMuted;
  return isMuted;
};

export const getMuteStatus = () => {
  return isMuted;
};

/**
 * Plays a clean, satisfying mechanical "tick" sound.
 * Uses a brief high-frequency oscillator decaying quickly to simulate a peg strike.
 */
export const playTickSound = (frequency = 1800, duration = 0.04) => {
  if (isMuted) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Make a sharp metallic tick sound
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    // Exponential frequency sweep down for an authentic "plop" peg strike
    osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + duration);

    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (error) {
    console.warn('AudioContext failed to play tick:', error);
  }
};

/**
 * Plays a bright, celebratory arpeggio chord when a winner is selected.
 * Sounds like a retro futuristic victory fanfare.
 */
export const playWinnerSound = () => {
  if (isMuted) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Notes of a C-major 9th ascending chord: C4, E4, G4, B4, C5
    const notes = [261.63, 329.63, 392.00, 493.88, 523.25];
    
    notes.forEach((freq, idx) => {
      const noteDelay = idx * 0.08;
      const noteDuration = 0.4;
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      // Use triangle wave for a softer, woodwind/synth brass timbre
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + noteDelay);
      
      // Pitch slide upward slightly for extra joy
      osc.frequency.setValueAtTime(freq, now + noteDelay);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.01, now + noteDelay + noteDuration);

      // Volume envelope: Attack (0.01s), Decay/Sustain, Release
      gainNode.gain.setValueAtTime(0.0001, now + noteDelay);
      gainNode.gain.linearRampToValueAtTime(0.12, now + noteDelay + 0.02);
      gainNode.gain.setValueAtTime(0.12, now + noteDelay + noteDuration - 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + noteDelay + noteDuration);

      osc.start(now + noteDelay);
      osc.stop(now + noteDelay + noteDuration);
    });
  } catch (error) {
    console.warn('AudioContext failed to play victory fanfare:', error);
  }
};
