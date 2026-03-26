// ============================================
// AUDIO ENGINE — Web Audio API sound effects
// ============================================

const Audio = (() => {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone({ freq = 440, type = 'sine', duration = 0.15, gain = 0.18, decay = 0.12, delay = 0 }) {
    if (!enabled) return;
    try {
      const ac = getCtx();
      const t = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.connect(g);
      g.connect(ac.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + duration + decay);
      osc.start(t);
      osc.stop(t + duration + decay + 0.05);
    } catch(e) {}
  }

  // Chord helper
  function chord(freqs, opts = {}) {
    freqs.forEach((freq, i) => playTone({ freq, ...opts, delay: (opts.delay || 0) + i * 0.04 }));
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled() { return enabled; },

    // Place piece
    place() {
      playTone({ freq: 520, type: 'triangle', duration: 0.08, gain: 0.12 });
    },

    // Row cleared — bright chime
    clearRow() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((f, i) => playTone({ freq: f, type: 'triangle', duration: 0.18, gain: 0.14, delay: i * 0.06 }));
    },

    // Card flip
    flip() {
      playTone({ freq: 440, type: 'sine', duration: 0.1, gain: 0.1 });
    },

    // Match found
    match() {
      chord([523, 659, 784], { type: 'triangle', duration: 0.2, gain: 0.12 });
    },

    // Heart earned — warm ding
    heartEarned() {
      playTone({ freq: 880, type: 'sine', duration: 0.25, gain: 0.16 });
      playTone({ freq: 1047, type: 'sine', duration: 0.25, gain: 0.12, delay: 0.12 });
    },

    // Score tick
    score() {
      playTone({ freq: 660, type: 'triangle', duration: 0.07, gain: 0.08 });
    },

    // Game over / restart
    restart() {
      playTone({ freq: 330, type: 'triangle', duration: 0.2, gain: 0.12 });
      playTone({ freq: 392, type: 'triangle', duration: 0.2, gain: 0.12, delay: 0.15 });
    },

    // Birthday celebration fanfare
    celebrate() {
      const melody = [
        { freq: 523, delay: 0 },
        { freq: 523, delay: 0.15 },
        { freq: 659, delay: 0.3 },
        { freq: 523, delay: 0.45 },
        { freq: 784, delay: 0.6 },
        { freq: 740, delay: 0.75 },
        { freq: 523, delay: 1.0 },
        { freq: 523, delay: 1.15 },
        { freq: 659, delay: 1.3 },
        { freq: 523, delay: 1.45 },
        { freq: 880, delay: 1.6 },
        { freq: 784, delay: 1.75 },
      ];
      melody.forEach(n => playTone({ freq: n.freq, type: 'triangle', duration: 0.25, gain: 0.14, delay: n.delay }));
    }
  };
})();
