import Phaser from 'phaser';

/**
 * Procedural SFX — no asset files. Unlocks on first click/key (browser policy).
 */
export class AudioSystem {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private lastFootstep = 0;
  private sweepOsc: OscillatorNode | null = null;
  private sweepGain: GainNode | null = null;

  constructor(scene: Phaser.Scene) {
    const unlock = () => this.unlock();
    scene.input.once('pointerdown', unlock);
    scene.input.keyboard?.once('keydown', unlock);
  }

  unlock(): void {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.42;
    this.master.connect(this.ctx.destination);
    this.startAmbient();
  }

  private startAmbient(): void {
    if (!this.ctx || !this.master) return;
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.06;
    this.ambientGain.connect(this.master);

    for (const freq of [55, 82.5]) {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = 0.5;
      o.connect(g);
      g.connect(this.ambientGain);
      o.start();
      this.ambientOscs.push(o);
    }
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    vol = 0.12,
    slideTo?: number
  ): void {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo !== undefined) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  playFootstep(now: number): void {
    if (!this.ctx || now - this.lastFootstep < 280) return;
    this.lastFootstep = now;
    this.tone(80 + Math.random() * 40, 0.04, 'triangle', 0.04);
  }

  playDig(): void {
    this.tone(120, 0.08, 'square', 0.1, 60);
    this.tone(55, 0.15, 'sawtooth', 0.06);
  }

  playPosture(): void {
    this.tone(220, 0.05, 'sine', 0.05);
  }

  playAlert(level: 'suspect' | 'investigate' | 'alert'): void {
    if (level === 'suspect') this.tone(330, 0.12, 'sine', 0.08);
    else if (level === 'investigate') this.tone(440, 0.15, 'triangle', 0.1, 520);
    else this.tone(520, 0.25, 'sawtooth', 0.12, 280);
  }

  playSweepWarning(): void {
    this.tone(180, 0.35, 'sawtooth', 0.09, 90);
    this.tone(90, 0.5, 'square', 0.06);
  }

  playSweepStart(): void {
    this.tone(70, 0.6, 'sawtooth', 0.14, 45);
    this.startSweepRumble();
  }

  playSweepEnd(): void {
    this.stopSweepRumble();
    this.tone(50, 0.3, 'sine', 0.05);
  }

  private startSweepRumble(): void {
    if (!this.ctx || !this.master || this.sweepOsc) return;
    const t = this.ctx.currentTime;
    this.sweepOsc = this.ctx.createOscillator();
    this.sweepGain = this.ctx.createGain();
    this.sweepOsc.type = 'sawtooth';
    this.sweepOsc.frequency.value = 38;
    this.sweepGain.gain.setValueAtTime(0.08, t);
    this.sweepOsc.connect(this.sweepGain);
    this.sweepGain.connect(this.master);
    this.sweepOsc.start();
  }

  private stopSweepRumble(): void {
    if (!this.ctx || !this.sweepOsc || !this.sweepGain) return;
    const t = this.ctx.currentTime;
    this.sweepGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    this.sweepOsc.stop(t + 0.25);
    this.sweepOsc = null;
    this.sweepGain = null;
  }

  playWin(): void {
    this.tone(523, 0.2, 'sine', 0.1);
    this.timeLater(0.12, () => this.tone(659, 0.2, 'sine', 0.1));
    this.timeLater(0.24, () => this.tone(784, 0.35, 'sine', 0.12));
  }

  playFail(): void {
    this.tone(220, 0.35, 'sawtooth', 0.1, 80);
  }

  playInteract(): void {
    this.tone(392, 0.1, 'sine', 0.07);
  }

  private timeLater(sec: number, fn: () => void): void {
    window.setTimeout(fn, sec * 1000);
  }

  destroy(): void {
    this.stopSweepRumble();
    for (const o of this.ambientOscs) {
      try {
        o.stop();
      } catch {
        /* already stopped */
      }
    }
    this.ambientOscs = [];
    void this.ctx?.close();
    this.ctx = null;
  }
}
