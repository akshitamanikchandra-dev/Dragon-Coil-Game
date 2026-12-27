export class DragonAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;
  private noteIndex = 0;
  private drumTimer = 0;
  private beat = 0;
  private readonly notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.context) {
      const AudioContextConstructor = window.AudioContext;
      if (!AudioContextConstructor) return null;
      this.context = new AudioContextConstructor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') void this.context.resume();
    return this.context;
  }

  public unlock(): void {
    this.getContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.35, this.context.currentTime, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private tone(frequency: number, duration: number, type: OscillatorType, volume: number, slide = 1): void {
    const context = this.getContext();
    if (!context || !this.master) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, frequency * slide), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.01);
  }

  public updateDrums(dt: number, boss: boolean): void {
    this.drumTimer -= dt;
    if (this.drumTimer > 0) return;
    this.drumTimer = boss ? 0.22 : 0.34;
    const accent = this.beat++ % 4 === 0;
    this.tone(accent ? 110 : 150, 0.14, 'sine', accent ? 0.22 : 0.1, 0.4);
    if (this.beat % 8 === 0) this.tone(900, 0.08, 'triangle', 0.04, 0.6);
  }

  public playPearlPickup(): void {
    this.tone(this.notes[this.noteIndex++ % this.notes.length], 0.24, 'triangle', 0.14, 0.72);
  }

  public playDash(): void {
    this.tone(160, 0.18, 'sawtooth', 0.12, 3);
  }

  public playLoopBanish(count: number): void {
    this.tone(135, 0.25, 'sine', 0.2, 0.35);
    const notes = count >= 3 ? [523, 659, 784, 1047] : [523, 784];
    notes.forEach((note, index) => window.setTimeout(() => this.tone(note, 0.3, 'sine', 0.1, 0.8), index * 35));
  }

  public playFirecrackerExplosion(): void {
    this.tone(190, 0.22, 'square', 0.08, 0.32);
    this.tone(700, 0.14, 'triangle', 0.06, 0.25);
  }

  public playDamage(): void {
    this.tone(125, 0.22, 'sawtooth', 0.16, 0.36);
  }
}
