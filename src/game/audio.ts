import type { AudioChannels } from './types';

export type MusicIntensity = 'exploration' | 'danger' | 'extraction';

export class FlightAudio {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private radioGain: GainNode | null = null;
  private engineOscillator: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private padOscillator: OscillatorNode | null = null;
  private padGain: GainNode | null = null;
  private muted = false;
  private volume = 0.7;
  private channels: AudioChannels = {
    master: 0.7,
    music: 0.65,
    sfx: 0.8,
    radio: 0.85,
    subtitles: true,
  };
  private musicState: MusicIntensity = 'exploration';

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncGains();
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.channels.master = this.volume;
    this.syncGains();
  }

  setChannels(channels: Partial<AudioChannels>): void {
    this.channels = { ...this.channels, ...channels };
    this.volume = this.channels.master;
    this.syncGains();
  }

  getChannels(): AudioChannels {
    return { ...this.channels };
  }

  setMusicIntensity(mode: MusicIntensity): void {
    this.musicState = mode;
    if (!this.context || !this.padOscillator || !this.padGain) return;
    const now = this.context.currentTime;
    const freq = mode === 'extraction' ? 110 : mode === 'danger' ? 82.41 : 65.41;
    const gain = mode === 'extraction' ? 0.055 : mode === 'danger' ? 0.048 : 0.032;
    this.padOscillator.frequency.setTargetAtTime(freq, now, 0.8);
    this.padGain.gain.setTargetAtTime(gain, now, 0.6);
  }

  private syncGains(): void {
    if (!this.context || !this.masterGain) return;
    const now = this.context.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.channels.master, now, 0.04);
    this.musicGain?.gain.setTargetAtTime(this.channels.music, now, 0.06);
    this.sfxGain?.gain.setTargetAtTime(this.channels.sfx, now, 0.04);
    this.radioGain?.gain.setTargetAtTime(this.channels.radio, now, 0.04);
  }

  async unlock(): Promise<void> {
    if (typeof window === 'undefined' || !('AudioContext' in window)) return;
    if (!this.context) {
      this.context = new AudioContext();
      this.masterGain = this.context.createGain();
      this.musicGain = this.context.createGain();
      this.sfxGain = this.context.createGain();
      this.radioGain = this.context.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.radioGain.connect(this.masterGain);
      this.masterGain.connect(this.context.destination);

      this.engineGain = this.context.createGain();
      this.engineGain.gain.value = 0;
      this.engineOscillator = this.context.createOscillator();
      this.engineOscillator.type = 'triangle';
      this.engineOscillator.frequency.value = 64;
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      this.engineOscillator.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOscillator.start();

      this.padGain = this.context.createGain();
      this.padGain.gain.value = 0.03;
      this.padOscillator = this.context.createOscillator();
      this.padOscillator.type = 'sine';
      this.padOscillator.frequency.value = 65.41;
      this.padOscillator.connect(this.padGain);
      this.padGain.connect(this.musicGain);
      this.padOscillator.start();

      this.syncGains();
      this.setMusicIntensity(this.musicState);
    }
    if (this.context.state === 'suspended') {
      await this.context.resume().catch(() => {});
    }
  }

  update(speed: number, thrusting: boolean, boosting: boolean): void {
    if (!this.context || !this.engineGain || !this.engineOscillator) return;
    const now = this.context.currentTime;
    const intensity = Math.min(1, speed / 95);
    const level = thrusting ? (boosting ? 0.095 : 0.055) : intensity * 0.024;
    this.engineGain.gain.setTargetAtTime(level, now, 0.07);
    this.engineOscillator.frequency.setTargetAtTime(52 + intensity * 72 + (boosting ? 28 : 0), now, 0.08);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    channel: 'sfx' | 'radio' = 'sfx'
  ): void {
    if (!this.context || this.muted) return;
    const dest = channel === 'radio' ? this.radioGain : this.sfxGain;
    if (!dest) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }


  play(type: string): void {
    if (type === 'collect') this.collect();
    else if (type === 'impact') this.impact();
    else if (type === 'complete') this.complete();
    else if (type === 'scanner') this.scannerLock();
    else if (type === 'debris') this.debrisProximity();
    else if (type === 'strain') this.shipStrain();
    else if (type === 'radio') this.radioChime();
    else if (type === 'dash') this.dashPulse();
  }

  collect(): void {
    this.playTone(523.25, 783.99, 0.24, 'sine', 0.11);
  }

  impact(): void {
    this.playTone(135, 38, 0.3, 'sawtooth', 0.14);
  }

  complete(): void {
    this.playTone(392, 587.33, 0.45, 'triangle', 0.1);
  }

  scannerLock(): void {
    this.playTone(880, 1174.66, 0.14, 'sine', 0.06);
  }

  debrisProximity(): void {
    this.playTone(310, 260, 0.09, 'square', 0.035);
  }

  shipStrain(): void {
    this.playTone(92, 68, 0.22, 'sawtooth', 0.05);
  }

  radioChime(): void {
    this.playTone(1046.5, 1318.5, 0.12, 'sine', 0.055, 'radio');
  }

  dashPulse(): void {
    this.playTone(220, 440, 0.18, 'triangle', 0.08);
  }
}
