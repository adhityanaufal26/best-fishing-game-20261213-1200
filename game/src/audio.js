export class AudioSynth {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }
  tone(freq, dur = 0.12, type = "sine", gain = 0.12, slide = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  }
  noise(dur = 0.18, gain = 0.08) {
    if (this.muted || !this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const g = this.ctx.createGain(); g.gain.value = gain;
    const f = this.ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900;
    src.connect(f).connect(g).connect(this.ctx.destination); src.start();
  }
  cast() { this.ensure(); this.tone(320, 0.22, "sine", 0.06, 500); this.noise(0.15, 0.04); }
  splash() { this.ensure(); this.noise(0.28, 0.12); this.tone(180, 0.18, "sine", 0.08, -90); }
  bite() { this.ensure(); this.tone(880, 0.09, "square", 0.08); setTimeout(() => this.tone(1174, 0.1, "square", 0.08), 90); }
  reel() { this.ensure(); this.tone(1400, 0.03, "square", 0.03); }
  catchJingle() { this.ensure(); [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, "triangle", 0.12), i * 90)); }
  snap() { this.ensure(); this.noise(0.12, 0.14); this.tone(120, 0.2, "sawtooth", 0.1, -60); }
  coin() { this.ensure(); this.tone(988, 0.08, "square", 0.07); setTimeout(() => this.tone(1318, 0.12, "square", 0.07), 70); }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
