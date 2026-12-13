// Synthesized sound for Dawncatch Ledger: no audio files, just oscillators
// and filtered noise shaped into splashes, dings, reel clicks and chimes.

export class PondAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, filterFreq, gain = 0.2, delay = 0, type = 'lowpass') {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t0);
  }

  castWhoosh() { this.noise(0.45, 1400, 0.16, 0, 'bandpass'); }
  splash(big = false) {
    this.noise(big ? 0.5 : 0.3, big ? 900 : 1200, big ? 0.3 : 0.18);
    this.tone(big ? 220 : 320, 0.18, 'sine', 0.08, 90);
  }
  nibble() { this.tone(880, 0.07, 'sine', 0.07); }
  bite() {
    this.tone(1320, 0.16, 'triangle', 0.22);
    this.tone(1760, 0.22, 'triangle', 0.18, null, 0.07);
    this.splash(false);
  }
  hookPerfect() { this.tone(990, 0.12, 'triangle', 0.2); this.tone(1480, 0.2, 'triangle', 0.2, null, 0.08); }
  reelClick() { this.noise(0.03, 3200, 0.05, 0, 'highpass'); }
  strain() { this.tone(140, 0.14, 'sawtooth', 0.05, 110); }
  snap() { this.noise(0.12, 2600, 0.25, 0, 'highpass'); this.tone(700, 0.25, 'sine', 0.12, 160); }
  escape() { this.splash(true); this.tone(520, 0.4, 'sine', 0.1, 240); }
  landed(rare = false) {
    const notes = rare ? [659, 880, 1108, 1318] : [523, 659, 784];
    notes.forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.18, null, i * 0.11));
    this.splash(true);
  }
  coin() { this.tone(1560, 0.09, 'square', 0.06); this.tone(2090, 0.16, 'square', 0.06, null, 0.06); }
  buy() { this.coin(); this.tone(784, 0.25, 'triangle', 0.14, null, 0.1); }
  denied() { this.tone(196, 0.2, 'square', 0.08); }
  dayBell() { this.tone(587, 0.9, 'sine', 0.18); this.tone(880, 0.7, 'sine', 0.1, null, 0.05); }
}
