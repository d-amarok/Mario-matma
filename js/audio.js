// Retro Web Audio API Chiptune Synthesizer (100% offline, zero external files)

const STORAGE_MUTED_KEY = 'mario_math_muted';

class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem(STORAGE_MUTED_KEY) === 'true';
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    localStorage.setItem(STORAGE_MUTED_KEY, String(this.muted));
  }

  toggleMute() {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.init();
      this.click();
    }
    return this.muted;
  }

  playTone(freq, duration, type = 'square', volume = 0.08, delay = 0, freqEnd = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.playTone(620, 0.05, 'triangle', 0.07, 0, 820);
  }

  jump() {
    this.playTone(220, 0.16, 'square', 0.07, 0, 580);
  }

  coin() {
    this.playTone(987.77, 0.08, 'square', 0.08, 0);      // B5
    this.playTone(1318.51, 0.22, 'square', 0.08, 0.075); // E6
  }

  bump() {
    this.playTone(150, 0.09, 'triangle', 0.12, 0, 85);
  }

  stomp() {
    this.playTone(320, 0.07, 'square', 0.09, 0, 140);
    this.playTone(480, 0.1, 'triangle', 0.08, 0.05, 680);
  }

  pipe() {
    // Classic 3-step descending Mario pipe warp sound
    for (let i = 0; i < 3; i++) {
      const start = i * 0.11;
      this.playTone(540 - i * 40, 0.09, 'square', 0.075, start, 180 - i * 20);
    }
  }

  hurt() {
    this.playTone(320, 0.12, 'sawtooth', 0.07, 0, 210);
    this.playTone(210, 0.18, 'sawtooth', 0.07, 0.11, 130);
  }

  correct() {
    this.playTone(523.25, 0.1, 'square', 0.08, 0);     // C5
    this.playTone(659.25, 0.1, 'square', 0.08, 0.09);  // E5
    this.playTone(783.99, 0.12, 'square', 0.08, 0.18); // G5
    this.playTone(1046.5, 0.28, 'square', 0.09, 0.28); // C6
  }

  wrong() {
    this.playTone(240, 0.12, 'triangle', 0.1, 0, 200);
    this.playTone(190, 0.18, 'triangle', 0.1, 0.12, 155);
  }

  levelClear() {
    const notes = [
      [523.25, 0.1, 0],
      [659.25, 0.1, 0.1],
      [783.99, 0.1, 0.2],
      [1046.5, 0.16, 0.3],
      [783.99, 0.1, 0.48],
      [1046.5, 0.36, 0.58]
    ];
    notes.forEach(([f, d, delay]) => {
      this.playTone(f, d, 'square', 0.08, delay);
    });
  }
}

export const audio = new RetroAudio();
