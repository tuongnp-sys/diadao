import Phaser from 'phaser';
import { textStyle } from './typography';
import type { FactCard } from '../types';

export class FactCardUI {
  static show(scene: Phaser.Scene, fact: FactCard, onClose: () => void): void {
    const w = 640;
    const h = 200;
    const cx = scene.scale.width / 2;
    const cy = scene.scale.height / 2;

    const overlay = scene.add.rectangle(cx, cy, scene.scale.width, scene.scale.height, 0x000000, 0.7).setDepth(400);
    const panel = scene.add.rectangle(cx, cy, w, h, 0x1a1209).setStrokeStyle(2, 0x4a3520).setDepth(401);

    const title = scene.add
      .text(cx, cy - 70, fact.title, textStyle('h1', { color: '#e8dcc8' }))
      .setOrigin(0.5)
      .setDepth(402);
    const body = scene.add
      .text(cx, cy, fact.body, {
        ...textStyle('bodySm', {
          color: '#b0a090',
          wordWrap: { width: w - 40 },
          align: 'center',
          lineSpacing: 6,
        }),
      })
      .setOrigin(0.5)
      .setDepth(402);

    const close = scene.add
      .text(cx, cy + 75, '[ Đóng ]', textStyle('body', { color: '#c9b896' }))
      .setOrigin(0.5)
      .setDepth(402)
      .setInteractive({ useHandCursor: true });

    close.on('pointerdown', () => {
      overlay.destroy();
      panel.destroy();
      title.destroy();
      body.destroy();
      close.destroy();
      onClose();
    });
  }
}
