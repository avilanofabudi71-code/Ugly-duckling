export type BgmMode = 'spring' | 'winter' | 'magic';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  private bgmInterval: number | null = null;
  private bgmStep = 0;
  public bgmMode: BgmMode = 'spring';

  public init(): void {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // AudioContext unavailable
    }
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    if (val) {
      this.stopBGM();
    } else {
      this.init();
      this.startBGM();
    }
  }

  public startBGM(): void {
    if (this.muted || this.bgmInterval !== null) return;
    this.init();
    if (!this.ctx) return;

    const springNotes = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0];
    const winterNotes = [440.0, 523.25, 493.88, 392.0, 329.63, 392.0, 440.0, 329.63];
    const magicNotes = [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 783.99];

    this.bgmInterval = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const scale =
          this.bgmMode === 'winter'
            ? winterNotes
            : this.bgmMode === 'magic'
              ? magicNotes
              : springNotes;
        const freq = scale[this.bgmStep % scale.length];
        this.bgmStep++;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = this.bgmMode === 'winter' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.68);
      } catch {
        // Ignore transient audio glitch
      }
    }, 580);
  }

  public stopBGM(): void {
    if (this.bgmInterval !== null) {
      window.clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  public playButtonClick(): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // Ignore
    }
  }

  public playQuack(isSwan = false): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      if (!isSwan) {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(540, now + 0.16);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1100, now);
        filter.Q.value = 3.2;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.linearRampToValueAtTime(460, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(390, now + 0.36);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch {
      // Ignore
    }
  }

  public playSplash(): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.22);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(350, now + 0.2);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
    } catch {
      // Ignore
    }
  }

  public playEggCrack(): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [0, 0.09, 0.18].forEach((delay, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(240 + idx * 140, now + delay);
        osc.frequency.exponentialRampToValueAtTime(80, now + delay + 0.05);
        gain.gain.setValueAtTime(0.12, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.065);
      });
    } catch {
      // Ignore
    }
  }

  public playChime(): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n, now + i * 0.065);
        gain.gain.setValueAtTime(0.001, now + i * 0.065);
        gain.gain.linearRampToValueAtTime(0.12, now + i * 0.065 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.32);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.35);
      });
    } catch {
      // Ignore
    }
  }

  public playTransformFanfare(): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const harp = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];
      harp.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.085;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.13, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    } catch {
      // Ignore
    }
  }

  public playQuizTone(isCorrect: boolean): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const notes = isCorrect ? [523.25, 659.25, 783.99] : [300, 220];
      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = isCorrect ? 'triangle' : 'sawtooth';
        const t = now + i * 0.1;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    } catch {
      // Ignore
    }
  }

  public dispose(): void {
    this.stopBGM();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.ctx = null;
  }
}

export class VoiceNarrator {
  public enabled = true;
  private voice: SpeechSynthesisVoice | null = null;

  constructor() {
    this.loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
    }
  }

  private loadVoices(): void {
    try {
      if (!('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices();
      this.voice =
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us')) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
        null;
    } catch {
      // Ignore
    }
  }

  public speak(text: string): void {
    if (!this.enabled || !text) return;
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[\u{1F300}-\u{1FAFF}]/gu, '');
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = 'en-US';
      utter.rate = 0.96;
      utter.pitch = 1.04;
      if (this.voice) utter.voice = this.voice;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore
    }
  }

  public stop(): void {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore
    }
  }
}
