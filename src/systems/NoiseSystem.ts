import { NOISE_RATE, NOISE_THRESHOLDS } from '../config';
import type { AlertLevel, Posture } from '../types';

export class NoiseSystem {
  level = 0;
  private decayRate = 8;

  update(posture: Posture, isMoving: boolean, delta: number, isDigging: boolean): void {
    const dt = delta / 1000;
    if (isDigging) {
      this.level = Math.min(100, this.level + 12 * dt);
    } else if (isMoving) {
      this.level = Math.min(100, this.level + NOISE_RATE[posture] * dt);
    } else {
      this.level = Math.max(0, this.level - this.decayRate * dt);
    }
  }

  addImpulse(amount: number): void {
    this.level = Math.min(100, this.level + amount);
  }

  get alertLevel(): AlertLevel {
    if (this.level >= NOISE_THRESHOLDS.alert) return 'alert';
    if (this.level >= NOISE_THRESHOLDS.investigate) return 'investigate';
    if (this.level >= NOISE_THRESHOLDS.suspect) return 'suspect';
    return 'safe';
  }
}
