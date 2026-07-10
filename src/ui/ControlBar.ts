import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { textStyle } from './typography';

export class ControlBar {
  private text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    const touch = scene.sys.game.device.input.touch;
    const barY = touch ? GAME_HEIGHT - 118 : GAME_HEIGHT - 28;

    scene.add
      .rectangle(GAME_WIDTH / 2, barY, GAME_WIDTH, 44, COLORS.uiPanel, 0.82)
      .setDepth(199)
      .setScrollFactor(0);

    const hint = touch
      ? 'Cần trái · ⇅ tư thế · E · Menu góc phải'
      : 'WASD di chuyển  |  Shift: tư thế  |  E: tương tác  |  Esc: menu';

    this.text = scene.add
      .text(GAME_WIDTH / 2, barY, hint, textStyle('bodySm', { color: '#e8d0b0' }))
      .setOrigin(0.5)
      .setDepth(200)
      .setScrollFactor(0);
  }

  setContext(line: string): void {
    this.text.setText(line);
  }
}