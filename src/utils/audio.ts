// Premium high-fidelity Web Audio Synthesizer for UI tactile interactions
let audioContext: AudioContext | null = null;
let masterVolume = 0.8; // High fidelity default interaction volume

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

// Ensure first click on page unlocks AudioContext securely
export function unlockAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch (e) {}
}

// 1. Tactile Premium Click Sound (Resonates beautifully with dynamic pitch decaying)
export function playClick() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Use a multi-oscillator attack transient to create an elegant physical push resonance
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Deep physical tap: quick sweep from 850Hz down to 240Hz
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.05);

    // Warm, round and clean feel
    const clickGain = 0.14 * masterVolume;
    gain.gain.setValueAtTime(clickGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.07);
  } catch (e) {
    // Fail-safe for browser sandbox policy
  }
}

// 2. Subtle Interactive Hover Sound
export function playHover() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Soft high-frequency pure harmonic pluck
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.setValueAtTime(1000, now + 0.015);

    const hoverGain = 0.03 * masterVolume;
    gain.gain.setValueAtTime(hoverGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.025);
  } catch (e) {
    // Fail-safe
  }
}

// 3. Dynamic Victory Win Chime Sound (Delightful A-major scale arpeggio chime)
export function playWin() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const notes = [440.00, 554.37, 659.25, 880.00]; // A4, C#5, E5, A5
    
    notes.forEach((freq, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const delay = idx * 0.045; // Staggered arpeggiator

      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + delay);
      
      const chordVolume = 0.08 * masterVolume;
      g.gain.setValueAtTime(0.0, now + delay);
      g.gain.linearRampToValueAtTime(chordVolume, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.3);

      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + delay);
      o.stop(now + delay + 0.35);
    });
  } catch (e) {
    // Fail-safe
  }
}

// 4. Background Pad Ambient Soundscape (Disabled per user custom instruction)
export function startAmbient() {
  // Silent placeholder to comply with "Remove continuous background sound"
}

export function stopAmbient() {
  // Silent placeholder
}

// 5. Continuous Aviator Retro Synth Soundtrack (Plays loops of warm, nostalgic, arcade sequences)
let aviatorMusicInterval: any = null;

export function startAviatorMusic() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (aviatorMusicInterval) return; // already playing

    let beat = 0;
    
    // Warm chords harmony: Am -> F -> C -> G
    const chords = [
      [220.00, 261.63, 329.63], // A3, C4, E4
      [174.61, 220.00, 261.63], // F3, A3, C4
      [261.63, 329.63, 392.00], // C4, E4, G4
      [196.00, 246.94, 293.66], // G3, B3, D4
    ];

    // Melodic patterns suited to the harmony progression
    const melodyPattern = [
      [440.00, 493.88, 523.25, 587.33], // Am keys
      [349.23, 440.00, 523.25, 698.46], // F keys
      [523.25, 587.33, 659.25, 783.99], // C keys
      [392.00, 493.88, 587.33, 783.99], // G keys
    ];

    const playStep = () => {
      try {
        const now = ctx.currentTime;
        const harmonyIdx = Math.floor(beat / 8) % chords.length;
        const stepInMeasure = beat % 8;

        // Keep masterVolume checks safe
        const volumeFactor = typeof masterVolume === "number" ? masterVolume : 0.8;

        // 1. Soft warm chord pad on step 0 and 4
        if (stepInMeasure === 0 || stepInMeasure === 4) {
          const chord = chords[harmonyIdx];
          chord.forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.012 * volumeFactor, now + 0.3);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(now);
            osc.stop(now + 2.0);
          });
        }

        // 2. Play syncopated arpeggiated synth plucks (rhythmic drive)
        const rhythm = [0, 2, 3, 5, 6];
        if (rhythm.includes(stepInMeasure)) {
          const melodies = melodyPattern[harmonyIdx];
          const noteFreq = melodies[stepInMeasure % melodies.length];

          const pluckOsc = ctx.createOscillator();
          const pluckGain = ctx.createGain();

          pluckOsc.type = 'sine';
          pluckOsc.frequency.setValueAtTime(noteFreq, now);

          pluckGain.gain.setValueAtTime(0, now);
          pluckGain.gain.linearRampToValueAtTime(0.018 * volumeFactor, now + 0.01);
          pluckGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

          // Add simple bandpass filter for an nostalgic arcade flavor
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(900, now);
          filter.frequency.exponentialRampToValueAtTime(350, now + 0.18);

          pluckOsc.connect(filter);
          filter.connect(pluckGain);
          pluckGain.connect(ctx.destination);

          pluckOsc.start(now);
          pluckOsc.stop(now + 0.25);
        }

        beat++;
      } catch (innerErr) {
        // Safe play fail-safe
      }
    };

    // 120 BPM: 0.25 seconds per step
    playStep();
    aviatorMusicInterval = setInterval(playStep, 250);

  } catch (e) {
    // Fail-safe
  }
}

export function stopAviatorMusic() {
  if (aviatorMusicInterval) {
    clearInterval(aviatorMusicInterval);
    aviatorMusicInterval = null;
  }
}

// Get and Set master volume slider controls
export function getVolume(): number {
  return masterVolume;
}

export function setVolume(vol: number) {
  masterVolume = Math.min(1, Math.max(0, vol));
}

// Toggle mute state
export function setAmbientMuted(muteState: boolean) {
  // Stubbed mapping
  return muteState;
}

export function getMutedStatus(): boolean {
  return false;
}
