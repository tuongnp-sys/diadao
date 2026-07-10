import Phaser from 'phaser';
import { TILE_SIZE } from '../../config';
import type { PathMarkingPlacement } from '../../types/play';
import { markingGlyph } from './MapGenerator';
import { textStyle } from '../../ui/typography';

export class PathMarkingRenderer {
  private highlights: Phaser.GameObjects.Graphics[] = [];

  constructor(
    private scene: Phaser.Scene,
    markings: PathMarkingPlacement[]
  ) {
    for (const m of markings) {
      if (m.forkId === 'rain') continue;
      const cx = m.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = m.y * TILE_SIZE + 6;
      const color = m.correct ? '#c9e8a0' : '#a08060';
      const glyph = markingGlyph(m.marking);

      scene.add
        .text(cx, cy, glyph, {
          ...textStyle('caption', { color, fontStyle: 'bold', fontSize: '11px' }),
        })
        .setOrigin(0.5, 0)
        .setDepth(22)
        .setAlpha(m.correct ? 0.95 : 0.65);

      if (m.marking === 'wood_rot') {
        scene.add
          .text(cx, cy + 14, 'gỗ', textStyle('caption', { color: '#6a5040', fontSize: '9px' }))
          .setOrigin(0.5)
          .setDepth(22)
          .setAlpha(0.7);
      }
      if (m.marking === 'leaf_tri') {
        scene.add.text(cx, cy + 10, '🍂', { fontSize: '12px' }).setOrigin(0.5).setDepth(22);
      }
    }
  }

  pulseBranch(markings: PathMarkingPlacement[], durationMs: number): void {
    this.clearHighlights();
    for (const m of markings) {
      if (!m.correct) continue;
      const cx = m.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = m.y * TILE_SIZE + TILE_SIZE / 2;
      const g = this.scene.add.graphics().setDepth(80);
      g.lineStyle(3, 0x90e060, 0.9);
      g.strokeCircle(cx, cy, 18);
      this.highlights.push(g);
      this.scene.tweens.add({
        targets: g,
        alpha: 0.15,
        duration: 500,
        yoyo: true,
        repeat: Math.ceil(durationMs / 1000),
      });
    }
    this.scene.time.delayedCall(durationMs, () => this.clearHighlights());
  }

  private clearHighlights(): void {
    for (const g of this.highlights) g.destroy();
    this.highlights = [];
  }

  destroy(): void {
    this.clearHighlights();
  }
}
