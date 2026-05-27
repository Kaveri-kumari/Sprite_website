class AudioSynthesizer {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playPopAndFizz() {
    this.init();
    if (!this.ctx) return;
    
    // Resume context if suspended (browser autoplay security policy)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;

    // 1. Synthesize the Soda Tab Pop (low-end thump and metallic snap)
    // Low frequency thump
    const thump = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(140, now);
    thump.frequency.exponentialRampToValueAtTime(10, now + 0.15);
    
    thumpGain.gain.setValueAtTime(0.7, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    thump.connect(thumpGain);
    thumpGain.connect(this.ctx.destination);
    
    // High frequency metal snap
    const snap = this.ctx.createOscillator();
    const snapGain = this.ctx.createGain();
    const snapFilter = this.ctx.createBiquadFilter();
    
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(1400, now);
    snap.frequency.exponentialRampToValueAtTime(200, now + 0.08);
    
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(1100, now);
    snapFilter.Q.setValueAtTime(6, now);
    
    snapGain.gain.setValueAtTime(0.35, now);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(this.ctx.destination);
    
    thump.start(now);
    thump.stop(now + 0.2);
    snap.start(now);
    snap.stop(now + 0.1);

    // 2. Synthesize the Fizz (White Noise with envelope and bandpass filter)
    const bufferSize = this.ctx.sampleRate * 4.0; // 4 seconds of fizz
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Fill buffer with white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    // Frequency sweeps from high to slightly lower as the pressure decreases
    noiseFilter.frequency.setValueAtTime(7500, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(2500, now + 3.5);
    noiseFilter.Q.setValueAtTime(1.2, now);
    
    const noiseGain = this.ctx.createGain();
    // Quick burst of fizz at the pop, then a nice slow decay
    noiseGain.gain.setValueAtTime(0.0, now);
    noiseGain.gain.linearRampToValueAtTime(0.35, now + 0.03); // Instant pop burst
    noiseGain.gain.exponentialRampToValueAtTime(0.18, now + 0.4); // Immediate spray drop
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 4.0); // Slow fizz out
    
    // Add small oscillation to fizz (LFO to simulate bubbles bursting unevenly)
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(14, now); // 14Hz bubble rate
    lfoGain.gain.setValueAtTime(0.04, now);
    lfo.connect(lfoGain);
    lfoGain.connect(noiseGain.gain); // Modulate gain
    
    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    
    lfo.start(now);
    noiseNode.start(now + 0.02); // Start just after the tab snap
    
    lfo.stop(now + 4.1);
    noiseNode.stop(now + 4.1);
  }
}

export const fizzSynth = new AudioSynthesizer();
