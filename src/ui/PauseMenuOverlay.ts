import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_UI } from '../config';
import { t } from '../i18n';
import { textStyle } from './typography';

export interface PauseMenuConfig {
  title?: string;
  message: string;
  onResume: () => void;
  onQuit: () => void;
}

/** Popup xác nhận thoát về menu — dùng trong GameScene. */
export class PauseMenuOverlay {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    scene.events.once('shutdown', () => this.destroy());
  }

  isVisible(): boolean {
    return this.container !== null && this.container.visible;
  }

  show(cfg: PauseMenuConfig): void {
    if (this.container) this.hide();

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const depth = 400;

    const container = this.scene.add.container(0, 0).setDepth(depth).setScrollFactor(0);

    const overlay = this.scene.add
      .rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x2a1810, 0.82)
      .setInteractive();
    container.add(overlay);

    const panel = this.scene.add
      .rectangle(cx, cy, 520, 260, SCENE_UI.card, 0.98)
      .setStrokeStyle(3, SCENE_UI.cardStroke);
    container.add(panel);

    container.add(
      this.scene.add
        .text(cx, cy - 88, cfg.title ?? t('pause.title'), textStyle('h1', { color: SCENE_UI.text }))
        .setOrigin(0.5)
    );
    container.add(
      this.scene.add
        .text(cx, cy - 28, cfg.message, {
          ...textStyle('body', { color: SCENE_UI.textMuted, wordWrap: { width: 460 }, align: 'center', lineSpacing: 8 }),
        })
        .setOrigin(0.5)
    );

    const resumeBtn = this.scene.add
      .text(cx - 110, cy + 72, t('pause.resume'), {
        ...textStyle('h2', { color: '#1a1209', backgroundColor: '#f0c060', padding: { x: 14, y: 8 } }),
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    container.add(resumeBtn);

    const quitBtn = this.scene.add
      .text(cx + 110, cy + 72, t('pause.quit'), {
        ...textStyle('h2', { color: SCENE_UI.text, backgroundColor: '#5a4030', padding: { x: 14, y: 8 } }),
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    container.add(quitBtn);

    resumeBtn.on('pointerdown', () => {
      this.hide();
      cfg.onResume();
    });
    quitBtn.on('pointerdown', () => {
      this.hide();
      cfg.onQuit();
    });

    this.container = container;
  }

  hide(): void {
    this.container?.destroy();
    this.container = null;
  }

  destroy(): void {
    this.hide();
  }
}
