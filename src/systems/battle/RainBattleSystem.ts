import Phaser from 'phaser';
import { TILE_SIZE } from '../../config';

/** b1-2 — áp lực mưa: đứng + ồn trên hành lang yếu → sập cục bộ. */
export class RainBattleSystem {
  private rainStarted = false;
  private warnedUnstable = false;
  private collapseTimer: Phaser.Time.TimerEvent | null = null;

  constructor(
    private scene: Phaser.Scene,
    private collapseAfterSec: number,
    private onFail: (msg: string) => void,
    private onToast: (msg: string) => void
  ) {}

  start(elapsedSec: number): void {
    if (this.rainStarted) return;
    this.rainStarted = true;
    this.onToast('Mưa thấm trần — đất yếu dần. Đi giữa hầm, bò qua đoạn hẹp.');

    const delay = Math.max(0, (this.collapseAfterSec - elapsedSec) * 1000);
    this.collapseTimer = this.scene.time.delayedCall(delay, () => {
      this.onToast('Trần rung — đừng đứng yên trên hành lang hẹp!');
    });
  }

  update(
    elapsedSec: number,
    playerX: number,
    playerY: number,
    posture: string,
    noiseLevel: number,
    getTile: (tx: number, ty: number) => string | null
  ): void {
    if (!this.rainStarted && elapsedSec >= 8) {
      this.start(elapsedSec);
    }

    const tx = Math.floor(playerX / TILE_SIZE);
    const ty = Math.floor(playerY / TILE_SIZE);
    const tile = getTile(tx, ty);

    if (tile === 'NARROW' && !this.warnedUnstable) {
      this.warnedUnstable = true;
      this.onToast('Đất yếu — phải bò (Shift) qua đoạn này.');
    }

    if (tile === 'NARROW' && posture === 'stand' && noiseLevel > 35) {
      this.onFail('Tiếng bước trên đất yếu — trần sập!');
    }
  }

  destroy(): void {
    this.collapseTimer?.remove();
    this.collapseTimer = null;
  }
}
