// Gestionnaire audio par Web Audio API (Musique procédurale & Sound FX)

class AudioManager {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private fxGain: GainNode | null = null;
  private isMusicMuted = false;
  private isFxMuted = false;

  private musicInterval: number | null = null;
  private currentChordIndex = 0;
  private isInitialized = false;

  // Accords pour la nappe d'ambiance Synthwave/Sci-Fi (Fréquences en Hz)
  private chords = [
    [110, 164.81, 220, 293.66], // A minor (A2, E3, A3, D4)
    [98.00, 146.83, 196, 261.63], // G major (G2, D3, G3, C4)
    [87.31, 130.81, 174.61, 233.08], // F major (F2, C3, F3, Bb3)
    [98.00, 130.81, 196, 246.94], // G6 / E minor
  ];

  init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.12;
      this.musicGain.connect(this.ctx.destination);

      this.fxGain = this.ctx.createGain();
      this.fxGain.gain.value = 0.3;
      this.fxGain.connect(this.ctx.destination);

      this.isInitialized = true;
      this.startAmbientMusic();
    } catch (e) {
      console.warn("Web Audio API non supportée ou bloquée :", e);
    }
  }

  toggleMusic() {
    this.isMusicMuted = !this.isMusicMuted;
    if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(this.isMusicMuted ? 0 : 0.12, this.ctx?.currentTime || 0);
    }
    return !this.isMusicMuted;
  }

  toggleFx() {
    this.isFxMuted = !this.isFxMuted;
    if (this.fxGain) {
      this.fxGain.gain.setValueAtTime(this.isFxMuted ? 0 : 0.3, this.ctx?.currentTime || 0);
    }
    return !this.isFxMuted;
  }

  private startAmbientMusic() {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // Boucle d'arpèges et nappes d'ambiance
    const playStep = () => {
      if (!this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;

      // Nappe de fond (Pad)
      const chord = this.chords[this.currentChordIndex];
      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.musicGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const pGain = this.ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400 + Math.sin(now * 0.5) * 200, now);

        pGain.gain.setValueAtTime(0.001, now);
        pGain.gain.exponentialRampToValueAtTime(0.08 / chord.length, now + 1.5);
        pGain.gain.exponentialRampToValueAtTime(0.001, now + 4.0);

        osc.connect(filter);
        filter.connect(pGain);
        pGain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + 4.0);
      });

      // Ligne de basse pulsée (Pluck)
      const bassFreq = chord[0] / 2; // Octave en dessous
      for (let i = 0; i < 8; i++) {
        const time = now + i * 0.5;
        const osc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'square';
        osc.frequency.setValueAtTime(bassFreq, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, time);
        filter.frequency.exponentialRampToValueAtTime(80, time + 0.3);

        bGain.gain.setValueAtTime(0.07, time);
        bGain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);

        osc.connect(filter);
        filter.connect(bGain);
        bGain.connect(this.musicGain);

        osc.start(time);
        osc.stop(time + 0.35);
      }

      this.currentChordIndex = (this.currentChordIndex + 1) % this.chords.length;
    };

    playStep();
    this.musicInterval = window.setInterval(playStep, 4000);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  // --- Sound Effects ---
  playShoot() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.25);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.fxGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  playExplosion(type: 'small' | 'medium' | 'big') {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;

    // Bruit blanc pour l'explosion
    const bufferSize = this.ctx.sampleRate * (type === 'big' ? 1.2 : 0.6);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const baseFreq = type === 'big' ? 250 : type === 'medium' ? 450 : 700;
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(40, now + (type === 'big' ? 1.2 : 0.6));

    const gain = this.ctx.createGain();
    const startGain = type === 'big' ? 0.4 : type === 'medium' ? 0.25 : 0.15;
    gain.gain.setValueAtTime(startGain, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + (type === 'big' ? 1.2 : 0.6));

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.fxGain);

    noise.start(now);
  }

  playMirvSplit() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.setValueAtTime(1200, now + 0.08);
    osc.frequency.setValueAtTime(1600, now + 0.16);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.fxGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  playSatelliteSpawn() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.linearRampToValueAtTime(880, now + 0.8);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.4);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.8);

    osc.connect(gain);
    gain.connect(this.fxGain);

    osc.start(now);
    osc.stop(now + 0.8);
  }

  playWaveSuccess() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.fxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const time = now + i * 0.12;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.15, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

      osc.connect(gain);
      gain.connect(this.fxGain);

      osc.start(time);
      osc.stop(time + 0.35);
    });
  }

  playGameOver() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const notes = [329.63, 293.66, 261.63, 220]; // E4, D4, C4, A3
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.fxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const time = now + i * 0.25;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.8, time + 0.4);

      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);

      osc.connect(gain);
      gain.connect(this.fxGain);

      osc.start(time);
      osc.stop(time + 0.45);
    });
  }

  playClick() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.05);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    osc.connect(gain);
    gain.connect(this.fxGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  playUpgrade() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 880, 1174.66]; // D5, A5, D6
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.fxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const time = now + i * 0.08;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

      osc.connect(gain);
      gain.connect(this.fxGain);

      osc.start(time);
      osc.stop(time + 0.25);
    });
  }

  playCombo(level: number) {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const base = 440 + level * 80;
    const notes = [base, base * 1.25, base * 1.5];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.fxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const time = now + i * 0.05;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.12);

      osc.connect(gain);
      gain.connect(this.fxGain);

      osc.start(time);
      osc.stop(time + 0.15);
    });
  }

  playPowerup() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.fxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const time = now + i * 0.04;

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);

      osc.connect(gain);
      gain.connect(this.fxGain);

      osc.start(time);
      osc.stop(time + 0.18);
    });
  }

  playEMP() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.8);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.fxGain);

    noise.start(now);

    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.8);
    oGain.gain.setValueAtTime(0.12, now);
    oGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
    osc.connect(oGain);
    oGain.connect(this.fxGain);
    osc.start(now);
    osc.stop(now + 0.85);
  }

  playClusterSplit() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.2);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.fxGain);

    osc.start(now);
    osc.stop(now + 0.22);
  }

  playSmartBomb() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    [220, 330, 440, 660].forEach((freq, i) => {
      if (!this.ctx || !this.fxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const time = now + i * 0.08;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, time + 0.5);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.2, time + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.8);

      osc.connect(gain);
      gain.connect(this.fxGain);

      osc.start(time);
      osc.stop(time + 0.9);
    });
  }

  playAlarm() {
    if (!this.ctx || !this.fxGain || this.isFxMuted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const time = now + i * 0.25;

      osc.type = 'square';
      osc.frequency.setValueAtTime(600, time);
      osc.frequency.linearRampToValueAtTime(800, time + 0.12);
      osc.frequency.linearRampToValueAtTime(600, time + 0.25);

      gain.gain.setValueAtTime(0.08, time);
      gain.gain.linearRampToValueAtTime(0.0, time + 0.25);

      osc.connect(gain);
      gain.connect(this.fxGain);

      osc.start(time);
      osc.stop(time + 0.25);
    }
  }
}

export const audio = new AudioManager();
