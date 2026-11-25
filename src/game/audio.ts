export class FlightAudio {
  private context?: AudioContext;
  private master?: GainNode;
  private engine?: GainNode;
  private engineOscillator?: OscillatorNode;
  muted = false;
  private volume = 0.7;

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.setMuted(this.muted);
  }

  async unlock(): Promise<void> {
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.master = this.context.createGain();
        this.master.gain.value = this.muted ? 0 : 0.24 * this.volume;
        this.master.connect(this.context.destination);
        this.engine = this.context.createGain();
        this.engine.gain.value = 0;
        this.engine.connect(this.master);
        this.engineOscillator = this.context.createOscillator();
        this.engineOscillator.type = 'sine';
        this.engineOscillator.frequency.value = 48;
        this.engineOscillator.connect(this.engine);
        this.engineOscillator.start();
      }
      await this.context.resume();
    } catch { /* Browsers without Web Audio can still run the game. */ }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.context) this.master.gain.setTargetAtTime(muted ? 0 : 0.24 * this.volume, this.context.currentTime, 0.04);
  }

  update(speed: number, boost: boolean, flying: boolean): void {
    if (!this.context || !this.engine || !this.engineOscillator) return;
    this.engine.gain.setTargetAtTime(flying ? Math.min(0.28, speed / 300) : 0, this.context.currentTime, 0.1);
    this.engineOscillator.frequency.setTargetAtTime(42 + speed * (boost ? 1.25 : 0.7), this.context.currentTime, 0.1);
  }

  play(kind: 'collect' | 'supply' | 'impact' | 'complete' | 'failed'): void {
    if (!this.context || !this.master) return;
    const notes = kind === 'collect' || kind === 'supply' ? [440, 660, 880] : kind === 'complete' ? [330, 440, 554, 660, 880] : kind === 'impact' ? [95, 52] : [220, 164, 110];
    notes.forEach((frequency, i) => {
      const start = this.context!.currentTime + i * 0.09;
      const oscillator = this.context!.createOscillator();
      const gain = this.context!.createGain();
      oscillator.type = kind === 'impact' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      oscillator.connect(gain);
      gain.connect(this.master!);
      oscillator.start(start);
      oscillator.stop(start + 0.4);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    });
  }
}
