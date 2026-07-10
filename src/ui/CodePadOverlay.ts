import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { textStyle } from './typography';

const PAD_W = 168;
const BTN = 48;
const GAP = 6;

/**
 * Bàn phím số trên màn hình — mobile / màn hẹp khi đứng gần cửa mã.
 */
export class CodePadOverlay {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private display: Phaser.GameObjects.Text;
  private onDigit: (digit: string) => void;
  private onClear: () => void;
  private onBackspace: () => void;
  private visible = false;

  constructor(
    scene: Phaser.Scene,
    onDigit: (digit: string) => void,
    onClear: () => void,
    onBackspace: () => void
  ) {
    this.scene = scene;
    this.onDigit = onDigit;
    this.onClear = onClear;
    this.onBackspace = onBackspace;

    const cx = GAME_WIDTH - PAD_W / 2 - 24;
    const cy = GAME_HEIGHT / 2 - 20;

    this.container = scene.add.container(cx, cy).setDepth(330).setScrollFactor(0).setVisible(false);

    const bg = scene.add
      .rectangle(0, 0, PAD_W, 220, COLORS.uiPanel, 0.94)
      .setStrokeStyle(2, COLORS.uiPanelStroke);
    this.container.add(bg);

    this.display = scene.add
      .text(0, -88, '???', textStyle('h2', { color: '#b8c890', fontStyle: 'bold' }))
      .setOrigin(0.5);
    this.container.add(this.display);

    const label = scene.add
      .text(0, -112, 'Mật mã', textStyle('caption', { color: '#8a7a68' }))
      .setOrigin(0.5);
    this.container.add(label);

    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    const cols = 3;
    const startX = -((cols - 1) * (BTN + GAP)) / 2;
    const startY = -52;

    keys.forEach((key, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (BTN + GAP);
      const y = startY + row * (BTN + GAP);
      const isAction = key === 'C' || key === '⌫';
      const btn = scene.add
        .text(x, y, key, {
          ...textStyle('button', {
            color: isAction ? '#e8dcc8' : '#1a1209',
            backgroundColor: isAction ? '#5a4030' : '#f0c060',
            padding: { x: 14, y: 10 },
            fontSize: key === '⌫' ? '16px' : '18px',
            fontStyle: 'bold',
          }),
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      btn.on('pointerdown', () => {
        if (key === 'C') {
          this.onClear();
          this.setDisplay('???');
        } else if (key === '⌫') {
          this.onBackspace();
        } else {
          this.onDigit(key);
        }
      });
      this.container.add(btn);
    });

    scene.events.once('shutdown', () => this.destroy());
  }

  shouldShow(): boolean {
    const touch = this.scene.sys.game.device.input.touch;
    const narrow = this.scene.scale.width < 960;
    return touch || narrow;
  }

  setDisplay(text: string): void {
    this.display.setText(text);
  }

  show(): void {
    if (!this.shouldShow()) return;
    this.visible = true;
    this.container.setVisible(true);
  }

  hide(): void {
    this.visible = false;
    this.container.setVisible(false);
  }

  isVisible(): boolean {
    return this.visible;
  }

  destroy(): void {
    this.container.destroy();
  }
}
