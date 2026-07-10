import Phaser from 'phaser';
import { textStyle } from './typography';

export class ObjectivePointer {
  private gfx: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.gfx = scene.add.graphics().setDepth(85);
    this.label = scene.add
      .text(0, 0, '', textStyle('caption', { color: '#ffe08a', fontStyle: 'bold' }))
      .setOrigin(0.5)
      .setDepth(86);
  }

  pointTo(fromX: number, fromY: number, toX: number, toY: number, label: string): void {
    const dist = Phaser.Math.Distance.Between(fromX, fromY, toX, toY);
    if (dist < 40) {
      this.gfx.clear();
      this.label.setVisible(false);
      return;
    }

    this.gfx.clear();
    this.gfx.lineStyle(2, 0xffe08a, 0.55);
    this.gfx.beginPath();
    this.gfx.moveTo(fromX, fromY);
    this.gfx.lineTo(toX, toY);
    this.gfx.strokePath();

    const angle = Math.atan2(toY - fromY, toX - fromX);
    const ax = toX - Math.cos(angle) * 14;
    const ay = toY - Math.sin(angle) * 14;
    this.gfx.fillStyle(0xffe08a, 0.8);
    this.gfx.fillTriangle(
      toX,
      toY,
      ax + Math.cos(angle + 2.4) * 10,
      ay + Math.sin(angle + 2.4) * 10,
      ax + Math.cos(angle - 2.4) * 10,
      ay + Math.sin(angle - 2.4) * 10
    );

    this.label.setText(label).setPosition(toX, toY - 22).setVisible(true);
  }

  hide(): void {
    this.gfx.clear();
    this.label.setVisible(false);
  }

  destroy(): void {
    this.gfx.destroy();
    this.label.destroy();
  }
}
