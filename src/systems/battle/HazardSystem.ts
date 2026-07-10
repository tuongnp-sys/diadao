import Phaser from 'phaser';
import { TILE_SIZE } from '../../config';
import type { HazardZone } from '../../types/play';
import { hazardFailMessage } from './MapGenerator';

export class HazardSystem {
  private triggered = new Set<string>();
  private pending: { id: string; timer: Phaser.Time.TimerEvent; flash: Phaser.GameObjects.Rectangle } | null =
    null;

  constructor(
    private scene: Phaser.Scene,
    private hazards: HazardZone[],
    private onFail: (message: string) => void
  ) {}

  update(playerX: number, playerY: number): void {
    if (this.pending) return;

    const tx = playerX / TILE_SIZE;
    const ty = playerY / TILE_SIZE;

    for (const h of this.hazards) {
      if (this.triggered.has(h.branchId)) continue;
      const dx = tx - h.zone.x;
      const dy = ty - h.zone.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > h.zone.radius) continue;

      this.triggered.add(h.branchId);
      this.telegraph(h);
      return;
    }
  }

  private telegraph(h: HazardZone): void {
    const cx = h.zone.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = h.zone.y * TILE_SIZE + TILE_SIZE / 2;
    const color =
      h.id === 'artillery' ? 0xff6040 : h.id === 'mine' ? 0xffa040 : h.id === 'soldier' ? 0x6080ff : 0x806040;

    const flash = this.scene.add.rectangle(cx, cy, TILE_SIZE * 2, TILE_SIZE * 2, color, 0.35).setDepth(95);
    this.scene.tweens.add({ targets: flash, alpha: 0.7, duration: 180, yoyo: true, repeat: 3 });
    this.scene.cameras.main.shake(h.telegraphSec * 1000 * 0.4, h.id === 'artillery' ? 0.012 : 0.006);

    const timer = this.scene.time.delayedCall(h.telegraphSec * 1000, () => {
      flash.destroy();
      this.pending = null;
      this.onFail(hazardFailMessage(h.id));
    });
    this.pending = { id: h.branchId, timer, flash };
  }

  destroy(): void {
    this.pending?.timer.remove();
    this.pending?.flash.destroy();
    this.pending = null;
  }
}
