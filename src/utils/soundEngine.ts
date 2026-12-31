/**
 * Zero-asset Web Audio API synthesizer for warm lo-fi office ambience
 * and subtle tactile UI interaction sounds. Completely offline-safe.
 */

type SoundKind =
  | 'soft'
  | 'unlock'
  | 'ping'
  | 'jump'
  | 'hit'
  | 'score'
  | 'shutter'
  | 'bookmark'
  | 'nav';

const UI_SFX_STORAGE_KEY = 'hg_ui_sfx_v1';

class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientActive = false;
  private uiSfxEnabled = true;
  private chordTimer: number | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private chordIndex = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem(UI_SFX_STORAGE_KEY);
        if (stored === '0') this.uiSfxEnabled = false;
      } catch {
        // Ignore storage errors
      }
    }
  }

  public isUiSfxEnabled(): boolean {
    return this.uiSfxEnabled;
  }

  public setUiSfxEnabled(enabled: boolean): void {
    this.uiSfxEnabled = enabled;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(UI_SFX_STORAGE_KEY, enabled ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
    }
  }

  public toggleUiSfx(): boolean {
    const next = !this.uiSfxEnabled;
    this.setUiSfxEnabled(next);
    if (next) this.playSfx('ping');
    return next;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isAmbientPlaying(): boolean {
    return this.ambientActive;
  }

  public playSfx(kind: SoundKind = 'soft', force = false): void {
    if (!force && !this.uiSfxEnabled && (kind === 'soft' || kind === 'nav' || kind === 'bookmark' || kind === 'shutter')) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'soft') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.06);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.075);
      return;
    }

    if (kind === 'nav') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.045);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.start(now);
      osc.stop(now + 0.06);
      return;
    }

    if (kind === 'bookmark') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.055);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    if (kind === 'shutter') {
      osc.disconnect();
      gain.disconnect();
      const bufSize = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const env = Math.pow(1 - i / bufSize, 2.2);
        ch[i] = (Math.random() * 2 - 1) * env * 0.35;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1900, now);
      filter.Q.setValueAtTime(1.1, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.18, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      noise.connect(filter);
      filter.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.085);
      return;
    }

    if (kind === 'ping') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    if (kind === 'unlock') {
      osc.disconnect();
      gain.disconnect();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        const t = now + idx * 0.075;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.07, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.36);
      });
      return;
    }

    if (kind === 'jump') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.11);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }

    if (kind === 'score') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.setValueAtTime(987.77, now + 0.05);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    // hit
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public startAmbient(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.ambientActive) return true;

    this.ambientActive = true;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.8);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Subtle warm vinyl noise bed
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const crackle = Math.random() > 0.9985 ? (Math.random() - 0.5) * 0.45 : 0;
      data[i] = (Math.random() - 0.5) * 0.015 + crackle;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(900, ctx.currentTime);

    noise.connect(noiseFilter);
    noiseFilter.connect(master);
    noise.start();
    this.noiseSource = noise;

    // Mellow lo-fi Rhodes-style chord progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
    const chords: number[][] = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 196.0, 246.94, 329.63],
    ];

    const playChord = () => {
      if (!this.ambientActive || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const freqs = chords[this.chordIndex % chords.length];
      this.chordIndex += 1;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now);
      filter.connect(this.masterGain);

      freqs.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.085, now + 0.45);
        env.gain.exponentialRampToValueAtTime(0.0008, now + 3.8);

        osc.connect(env);
        env.connect(filter);
        osc.start(now);
        osc.stop(now + 4.0);
      });
    };

    playChord();
    this.chordTimer = window.setInterval(playChord, 3800);
    return true;
  }

  public stopAmbient(): void {
    this.ambientActive = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.noiseSource = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      } catch {
        // Ignore closed context
      }
    }
  }

  public toggleAmbient(): boolean {
    if (this.ambientActive) {
      this.stopAmbient();
      return false;
    }
    return this.startAmbient();
  }
}

export const soundEngine = new StudioSoundEngine();
