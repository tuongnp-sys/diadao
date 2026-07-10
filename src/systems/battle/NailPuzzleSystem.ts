import Phaser from 'phaser';
import { TILE_SIZE } from '../../config';

/** b1-3 — đi đúng thứ tự ô đinh ↙ trên nền. */
export class NailPuzzleSystem {
  private step = 0;
  private complete = false;
  private markers: Phaser.GameObjects.Arc[] = [];

  constructor(
    scene: Phaser.Scene,
    private sequence: { x: number; y: number }[],
    private onComplete: () => void,
    private onToast: (msg: string) => void
  ) {
    for (const [i, tile] of sequence.entries()) {
      const cx = tile.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = tile.y * TILE_SIZE + TILE_SIZE / 2;
      const m = scene.add.circle(cx, cy, 8, 0xc9a066, i === 0 ? 0.55 : 0.2).setDepth(24);
      scene.tweens.add({ targets: m, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
      this.markers.push(m);
    }
    this.onToast('Theo thứ tự đinh ↙ trên nền — sai bước là mìn.');
  }

  get isComplete(): boolean {
    return this.complete;
  }

  get nextTarget(): { x: number; y: number } | null {
    if (this.complete || this.step >= this.sequence.length) return null;
    return this.sequence[this.step] ?? null;
  }

  update(playerX: number, playerY: number): void {
    if (this.complete || this.step >= this.sequence.length) return;

    const target = this.sequence[this.step]!;
    const tx = target.x * TILE_SIZE + TILE_SIZE / 2;
    const ty = target.y * TILE_SIZE + TILE_SIZE / 2;
    if (Phaser.Math.Distance.Between(playerX, playerY, tx, ty) < TILE_SIZE * 0.75) {
      this.markers[this.step]?.setFillStyle(0x70c870, 0.7);
      this.step++;
      if (this.step < this.sequence.length) {
        this.markers[this.step]?.setFillStyle(0xc9a066, 0.55);
        this.onToast(`Đinh ${this.step}/${this.sequence.length} — tiếp.`);
      } else {
        this.complete = true;
        this.onToast('Đủ vòng đinh — tới hatch, bò qua đoạn hẹp.');
        this.onComplete();
      }
    }
  }

  destroy(): void {
    for (const m of this.markers) m.destroy();
    this.markers = [];
  }
}
