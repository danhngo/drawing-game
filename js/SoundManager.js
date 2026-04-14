// SoundManager - Synthesized sounds for Draw & Dine
class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.masterGain = null;
    this.musicGain = null;
    this.musicPlaying = false;
    this.musicMuted = false;
    this.musicTimer = null;
    this.currentMelody = null;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.1;
      this.musicGain.connect(this.ctx.destination);
    } catch (e) {
      this.enabled = false;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, duration, type = 'sine', gainVal = 0.3, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration);
  }

  sweep(startFreq, endFreq, duration, type = 'sine', gainVal = 0.3, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.linearRampToValueAtTime(endFreq, t + duration);
    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration);
  }

  noise(duration, gainVal = 0.1, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start(t);
  }

  musicNote(freq, duration, type = 'sine', gainVal = 0.3, delay = 0) {
    if (!this.ctx || !this.enabled || this.musicMuted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.03);
    gain.gain.setValueAtTime(gainVal * 0.7, t + duration * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  // === SOUNDS ===
  click() {
    this.resume();
    this.tone(800, 0.05, 'sine', 0.15);
    this.tone(600, 0.03, 'sine', 0.1, 0.02);
  }

  draw() {
    this.resume();
    this.tone(300 + Math.random() * 200, 0.04, 'sine', 0.05);
  }

  erase() {
    this.resume();
    this.noise(0.05, 0.04);
  }

  undo() {
    this.resume();
    this.sweep(500, 300, 0.12, 'sine', 0.1);
  }

  stamp() {
    this.resume();
    this.tone(600, 0.08, 'sine', 0.12);
    this.tone(800, 0.1, 'sine', 0.1, 0.06);
  }

  done() {
    this.resume();
    this.tone(523, 0.1, 'sine', 0.2);
    this.tone(659, 0.1, 'sine', 0.2, 0.1);
    this.tone(784, 0.15, 'sine', 0.25, 0.2);
  }

  eat() {
    this.resume();
    this.noise(0.06, 0.12);
    this.tone(200, 0.05, 'square', 0.08);
    this.noise(0.06, 0.1, 0.1);
  }

  chew() {
    this.resume();
    this.noise(0.04, 0.08);
    this.tone(180, 0.04, 'square', 0.06);
  }

  star() {
    this.resume();
    this.tone(880, 0.08, 'sine', 0.12);
    this.tone(1100, 0.1, 'sine', 0.1, 0.06);
  }

  fanfare() {
    this.resume();
    this.tone(523, 0.12, 'sine', 0.2);
    this.tone(659, 0.12, 'sine', 0.2, 0.12);
    this.tone(784, 0.12, 'sine', 0.2, 0.24);
    this.tone(1046, 0.3, 'sine', 0.25, 0.36);
  }

  yuck() {
    this.resume();
    this.sweep(500, 200, 0.3, 'sine', 0.1);
    this.sweep(400, 150, 0.25, 'sine', 0.08, 0.15);
  }

  happy() {
    this.resume();
    this.tone(523, 0.1, 'sine', 0.15);
    this.tone(659, 0.1, 'sine', 0.15, 0.1);
    this.tone(784, 0.15, 'sine', 0.2, 0.2);
  }

  select() {
    this.resume();
    this.tone(660, 0.08, 'sine', 0.15);
    this.tone(880, 0.12, 'sine', 0.2, 0.08);
  }

  // === MUSIC ===
  getMelody(name) {
    const C4=262, D4=294, E4=330, G4=392, A4=440;
    const C5=523, D5=587, E5=659, G5=784;
    const C3=131, G3=196, A3=220, E3=165;

    const melodies = {
      title: {
        bpm: 120,
        melody: [
          [E4,1], [G4,1], [A4,1.5], [G4,0.5],
          [E4,1], [D4,1], [C4,2],
          [D4,1], [E4,1], [G4,1.5], [E4,0.5],
          [D4,1], [C4,1], [D4,2],
          [G4,1], [A4,1], [C5,1.5], [A4,0.5],
          [G4,1], [E4,1], [G4,2],
          [E4,1], [G4,0.5], [E4,0.5], [D4,1], [E4,1],
          [C4,2], [0,2],
        ],
        bass: [
          [C3,4], [G3,4], [A3,4], [G3,4],
          [C3,4], [E3,4], [G3,4], [C3,4],
        ]
      },
      drawing: {
        bpm: 100,
        melody: [
          [E4,1.5], [G4,0.5], [A4,1], [G4,1],
          [E4,1], [D4,1], [C4,2],
          [D4,1], [E4,1.5], [D4,0.5], [C4,1],
          [D4,2], [0,2],
          [G4,1], [A4,1], [G4,1.5], [E4,0.5],
          [D4,1], [E4,1], [G4,2],
          [A4,1], [G4,0.5], [E4,0.5], [D4,1], [C4,1],
          [C4,3], [0,1],
        ],
        bass: [
          [C3,4], [A3,4], [G3,4], [C3,4],
          [C3,4], [E3,4], [G3,4], [C3,4],
        ]
      },
      dining: {
        bpm: 130,
        melody: [
          [C5,1], [A4,1], [G4,1], [A4,1],
          [E4,1], [G4,1], [A4,2],
          [G4,1], [E4,1], [D4,1], [E4,1],
          [C4,2], [0,2],
          [E4,0.5], [G4,0.5], [A4,1], [C5,1],
          [A4,1], [G4,1], [E4,2],
          [D4,1], [E4,1], [G4,1], [E4,1],
          [C4,3], [0,1],
        ],
        bass: [
          [C3,4], [A3,4], [G3,4], [C3,4],
          [C3,4], [A3,4], [G3,4], [C3,4],
        ]
      },
    };
    return melodies[name] || melodies.title;
  }

  startMusic(name = 'title') {
    if (!this.ctx || !this.enabled) return;
    this.resume();
    if (this.musicPlaying && this.currentMelody === name) return;
    this.stopMusic();
    this.currentMelody = name;
    this.musicPlaying = true;

    const data = this.getMelody(name);
    const beatDur = 60 / data.bpm;
    let melodyIdx = 0;
    let bassIdx = 0;
    let bassTime = 0;

    const self = this;
    const scheduleNext = () => {
      if (!self.musicPlaying || self.currentMelody !== name) return;
      const mNote = data.melody[melodyIdx];
      if (mNote[0] > 0) {
        self.musicNote(mNote[0], mNote[1] * beatDur * 0.9, 'triangle', 0.3);
        self.musicNote(mNote[0] * 2, mNote[1] * beatDur * 0.5, 'sine', 0.06);
      }
      const melodyTime = mNote[1] * beatDur;
      if (data.bass && bassTime <= 0) {
        const bNote = data.bass[bassIdx];
        if (bNote[0] > 0) self.musicNote(bNote[0], bNote[1] * beatDur * 0.8, 'sine', 0.2);
        bassTime = bNote[1] * beatDur;
        bassIdx = (bassIdx + 1) % data.bass.length;
      }
      bassTime -= melodyTime;
      melodyIdx = (melodyIdx + 1) % data.melody.length;
      self.musicTimer = setTimeout(scheduleNext, melodyTime * 1000);
    };
    scheduleNext();
  }

  stopMusic() {
    this.musicPlaying = false;
    this.currentMelody = null;
    if (this.musicTimer) { clearTimeout(this.musicTimer); this.musicTimer = null; }
  }

  toggleMusic() {
    this.musicMuted = !this.musicMuted;
    if (this.musicGain) this.musicGain.gain.value = this.musicMuted ? 0 : 0.1;
    return !this.musicMuted;
  }

  isMusicOn() { return !this.musicMuted; }
}

const sfx = new SoundManager();
