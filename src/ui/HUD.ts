import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { textStyle } from './typography';
import type { AlertLevel, Posture } from '../types';

export interface HUDState {
  objective: string;
  noise: number;
  stamina: number;
  progress: string;
  posture: Posture;
  alertLevel: AlertLevel;
  timeLeft?: number;
  urgent?: boolean;
}

const POSTURE_LABEL: Record<Posture, string> = {
  stand: 'Đứng',
  crouch: 'Cúi',
  crawl: 'Bò',
};

const ALERT_LABEL: Record<AlertLevel, string> = {
  safe: 'An toàn',
  suspect: 'Cẩn thận',
  investigate: 'Lục soát',
  alert: 'BÁO ĐỘNG',
};

const ALERT_COLOR: Record<AlertLevel, string> = {
  safe: '#7cb87c',
  suspect: '#e8c070',
  investigate: '#e8a050',
  alert: '#e85050',
};

export class HUD {
  private scene: Phaser.Scene;
  private missionBanner: Phaser.GameObjects.Rectangle;
  private objectiveText: Phaser.GameObjects.Text;
  private statsText: Phaser.GameObjects.Text;
  private alertText: Phaser.GameObjects.Text;
  private noiseBar: Phaser.GameObjects.Rectangle;
  private noiseFill: Phaser.GameObjects.Rectangle;
  private noiseLabel: Phaser.GameObjects.Text;
  private toastText: Phaser.GameObjects.Text;
  private lastAlert: AlertLevel = 'safe';

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const pad = 16;

    this.missionBanner = scene.add
      .rectangle(pad, pad, 440, 56, COLORS.uiPanel, 0.9)
      .setOrigin(0, 0)
      .setStrokeStyle(2, COLORS.uiPanelStroke)
      .setDepth(200);

    this.objectiveText = scene.add
      .text(pad + 12, pad + 10, '', {
        ...textStyle('h2', { color: '#ffe8a0', wordWrap: { width: 410 } }),
      })
      .setDepth(201);

    this.statsText = scene.add
      .text(pad + 12, pad + 60, '', textStyle('bodySm', { color: '#e8d0b8' }))
      .setDepth(200);

    this.alertText = scene.add
      .text(pad + 12, pad + 82, '', textStyle('bodySm', { color: '#7cb87c', fontStyle: 'bold' }))
      .setDepth(200);

    const barX = GAME_WIDTH - pad - 128;
    this.noiseLabel = scene.add
      .text(barX, pad + 4, 'TIẾNG ỒN', textStyle('label', { color: '#a89070' }))
      .setDepth(200);

    this.noiseBar = scene.add
      .rectangle(barX, pad + 24, 128, 16, 0x5a3828)
      .setDepth(200)
      .setOrigin(0, 0)
      .setStrokeStyle(1, COLORS.uiPanelStroke);
    this.noiseFill = scene.add
      .rectangle(barX, pad + 24, 0, 16, 0x68d080)
      .setDepth(201)
      .setOrigin(0, 0);

    scene.add
      .text(barX, pad + 46, 'xanh = êm  ·  đỏ = lộ', textStyle('caption', { color: '#8a7a68' }))
      .setDepth(200);

    this.toastText = scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 72, '', {
        ...textStyle('body', {
          color: '#e8dcc8',
          backgroundColor: '#4a3020ee',
          padding: { x: 14, y: 10 },
          align: 'center',
          wordWrap: { width: 600 },
          lineSpacing: 4,
        }),
      })
      .setOrigin(0.5)
      .setDepth(300)
      .setScrollFactor(0)
      .setAlpha(0);

    [
      this.missionBanner,
      this.objectiveText,
      this.statsText,
      this.alertText,
      this.noiseLabel,
      this.noiseBar,
      this.noiseFill,
    ].forEach((obj) => obj.setScrollFactor(0));
  }

  update(state: HUDState): void {
    this.objectiveText.setText(state.objective);
    const timeStr =
      state.timeLeft !== undefined
        ? `  ·  ⏱ ${Math.ceil(state.timeLeft)} giây${state.urgent ? '!' : ''}`
        : '';
    this.statsText.setText(`${state.progress}  ·  Tư thế: ${POSTURE_LABEL[state.posture]}${timeStr}`);

    this.alertText.setText(`Trạng thái: ${ALERT_LABEL[state.alertLevel]}`);
    this.alertText.setColor(ALERT_COLOR[state.alertLevel]);

    if (state.alertLevel !== this.lastAlert && state.alertLevel !== 'safe') {
      const msgs: Partial<Record<AlertLevel, string>> = {
        suspect: 'Tiếng động lọt lên mặt đất — địch đang chú ý.',
        investigate: 'Địch lục soát! Bò êm hoặc đứng yên.',
        alert: 'BÁO ĐỘNG! Tránh ô xanh đậm (mặt đất).',
      };
      if (msgs[state.alertLevel]) this.showToast(msgs[state.alertLevel]!, 2800);
      this.scene.cameras.main.flash(200, 80, 20, 20, false);
      this.lastAlert = state.alertLevel;
    }
    if (state.alertLevel === 'safe') this.lastAlert = 'safe';

    this.noiseFill.width = (state.noise / 100) * 128;
    const noiseColor = state.noise >= 70 ? 0xe85050 : state.noise >= 40 ? 0xe8a050 : 0x5cb870;
    this.noiseFill.setFillStyle(noiseColor);
  }

  showToast(message: string, duration = 3000): void {
    this.toastText.setText(message).setAlpha(1);
    this.scene.tweens.killTweensOf(this.toastText);
    this.scene.tweens.add({
      targets: this.toastText,
      alpha: 0,
      delay: duration,
      duration: 500,
    });
  }
}
