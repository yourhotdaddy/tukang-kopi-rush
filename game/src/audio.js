// Tiny WebAudio synth: every sound is an oscillator blip made on the spot, so the
// game ships no audio files and still pops, rings and buzzes. Browsers require a
// user gesture before sound, so the context wakes up on the first key or click.

export function createAudio() {
  let context = null;
  let muted = false;

  function wake() {
    if (context === null) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
  }

  function tone(freq, at, dur, type = 'square', gain = 0.05) {
    if (context === null || muted) return;
    const start = context.currentTime + at;
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp).connect(context.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  return {
    wake,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    add() {
      tone(620, 0, 0.07, 'square', 0.04);
    },
    serve() {
      tone(523, 0, 0.09, 'triangle', 0.06);
      tone(659, 0.07, 0.09, 'triangle', 0.06);
      tone(784, 0.14, 0.16, 'triangle', 0.07);
    },
    wrong() {
      tone(140, 0, 0.16, 'sawtooth', 0.05);
    },
    trash() {
      tone(300, 0, 0.06, 'square', 0.04);
      tone(210, 0.05, 0.08, 'square', 0.04);
    },
    walkout() {
      tone(392, 0, 0.12, 'triangle', 0.06);
      tone(311, 0.11, 0.12, 'triangle', 0.06);
      tone(233, 0.22, 0.22, 'triangle', 0.06);
    },
    wave() {
      tone(440, 0, 0.1, 'square', 0.05);
      tone(554, 0.09, 0.1, 'square', 0.05);
      tone(659, 0.18, 0.1, 'square', 0.05);
      tone(880, 0.27, 0.2, 'square', 0.06);
    },
    smile() {
      tone(784, 0, 0.1, 'sine', 0.06);
      tone(988, 0.09, 0.18, 'sine', 0.06);
    },
    recipe() {
      // Secret recipe served: a quick sparkle arpeggio and a shimmer on top.
      tone(1047, 0, 0.1, 'sine', 0.06);
      tone(1319, 0.06, 0.1, 'sine', 0.06);
      tone(1568, 0.12, 0.1, 'sine', 0.06);
      tone(2093, 0.18, 0.22, 'sine', 0.07);
      tone(2637, 0.24, 0.3, 'sine', 0.04);
    },
    rush() {
      tone(196, 0, 0.12, 'sawtooth', 0.05);
      tone(196, 0.16, 0.12, 'sawtooth', 0.05);
    },
    tick(last) {
      // Shot-clock beep: one short pip per second under five, higher on the last.
      tone(last ? 1560 : 1180, 0, 0.07, 'square', 0.055);
    },
    buzzer() {
      // The basketball buzzer: two detuned saws held flat, then cut hard.
      if (context === null || muted) return;
      const start = context.currentTime;
      const amp = context.createGain();
      amp.gain.setValueAtTime(0.085, start);
      amp.gain.setValueAtTime(0.085, start + 0.65);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.8);
      for (const freq of [138, 146]) {
        const osc = context.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        osc.connect(amp);
        osc.start(start);
        osc.stop(start + 0.82);
      }
      amp.connect(context.destination);
    },
  };
}
