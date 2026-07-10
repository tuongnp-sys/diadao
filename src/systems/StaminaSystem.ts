import type { Posture } from '../types';

export class StaminaSystem {
  level = 100;
  private regenRate = 12;

  update(isMoving: boolean, posture: Posture, isDigging: boolean, delta: number): void {
    const dt = delta / 1000;
    if (isDigging) return;
    if (isMoving && posture === 'stand') {
      this.level = Math.max(0, this.level - 6 * dt);
    } else if (!isMoving) {
      this.level = Math.min(100, this.level + this.regenRate * dt);
    }
  }

  spend(amount: number): void {
    this.level = Math.max(0, this.level - amount);
  }
}
