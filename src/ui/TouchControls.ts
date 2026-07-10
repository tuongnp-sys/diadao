import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { textStyle } from './typography';

const STICK_RADIUS = 58;
const KNOB_RADIUS = 26;
const DEADZONE = 0.12;

export interface TouchControlsConfig {
  onPosture: () => void;
  onAction: () => void;
  getPostureLabel: () => string;
}

/**
 * Virtual stick (trái) + nút tư thế & tương tác (phải) — tablet / mobile.
 */
export class TouchControls {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private knob: Phaser.GameObjects.Arc;
  private baseX: number;
  private baseY: number;
  private pointerId: number | null = null;
  private postureBtn: Phaser.GameObjects.Text;
  private actionBtn: Phaser.GameObjects.Text;
  private cfg: TouchControlsConfig;

  /** -1..1 normalized */
  vector = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene, cfg: TouchControlsConfig) {
    this.scene = scene;
    this.cfg = cfg;
    this.baseX = 108;
    this.baseY = GAME_HEIGHT - 108;

    const visible = this.shouldShow();
    this.container = scene.add.container(0, 0).setDepth(320).setScrollFactor(0);
    if (!visible) {
      this.container.setVisible(false);
    }

    const pad = scene.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 52, GAME_WIDTH, 104, COLORS.uiPanel, 0.78)
      .setScrollFactor(0);
    this.container.add(pad);

    const base = scene.add.circle(this.baseX, this.baseY, STICK_RADIUS, 0x6a4838, 0.9);
    base.setStrokeStyle(2, COLORS.uiPanelStroke);
    this.knob = scene.add.circle(this.baseX, this.baseY, KNOB_RADIUS, 0xf0c060, 0.95);
    this.knob.setStrokeStyle(2, 0xfff0c0);
    this.container.add([base, this.knob]);

    scene.add
      .text(this.baseX, this.baseY + STICK_RADIUS + 14, 'Di chuyển', {
        ...textStyle('caption', { color: '#8a7a68' }),
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(321);

    this.postureBtn = scene.add
      .text(GAME_WIDTH - 200, GAME_HEIGHT - 88, '', {
        ...textStyle('button', {
          color: '#e8dcc8',
          backgroundColor: '#5a4030',
          padding: { x: 14, y: 10 },
          fontSize: '15px',
        }),
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(321)
      .setInteractive({ useHandCursor: true });

    this.actionBtn = scene.add
      .text(GAME_WIDTH - 72, GAME_HEIGHT - 88, 'E', {
        ...textStyle('button', {
          color: '#1a1209',
          backgroundColor: '#f0c060',
          padding: { x: 18, y: 10 },
          fontSize: '18px',
          fontStyle: 'bold',
        }),
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(321)
      .setInteractive({ useHandCursor: true });

    this.refreshPostureLabel();

    this.postureBtn.on('pointerdown', () => {
      cfg.onPosture();
      this.refreshPostureLabel();
    });
    this.actionBtn.on('pointerdown', () => cfg.onAction());

    scene.input.on('pointerdown', this.onPointerDown, this);
    scene.input.on('pointermove', this.onPointerMove, this);
    scene.input.on('pointerup', this.onPointerUp, this);
    scene.events.once('shutdown', () => this.destroy());
  }

  private shouldShow(): boolean {
    const touch = this.scene.sys.game.device.input.touch;
    const narrow = this.scene.scale.width < 960;
    return touch || narrow;
  }

  show(): void {
    this.container.setVisible(true);
    this.postureBtn.setVisible(true);
    this.actionBtn.setVisible(true);
  }

  refreshPostureLabel(): void {
    this.postureBtn.setText(this.cfg.getPostureLabel());
  }

  private isStickZone(x: number, y: number): boolean {
    return Phaser.Math.Distance.Between(x, y, this.baseX, this.baseY) < STICK_RADIUS * 1.8;
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.leftButtonDown() && this.pointerId === null && this.isStickZone(pointer.x, pointer.y)) {
      this.pointerId = pointer.id;
      this.updateStick(pointer.x, pointer.y);
      if (!this.container.visible) this.show();
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.pointerId) {
      this.updateStick(pointer.x, pointer.y);
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.pointerId) {
      this.pointerId = null;
      this.vector.x = 0;
      this.vector.y = 0;
      this.knob.setPosition(this.baseX, this.baseY);
    }
  }

  private updateStick(px: number, py: number): void {
    const dx = px - this.baseX;
    const dy = py - this.baseY;
    const dist = Math.hypot(dx, dy);
    const max = STICK_RADIUS - 8;
    const clamped = Math.min(dist, max);
    const angle = Math.atan2(dy, dx);
    const kx = this.baseX + Math.cos(angle) * clamped;
    const ky = this.baseY + Math.sin(angle) * clamped;
    this.knob.setPosition(kx, ky);

    let nx = dist > 0 ? (dx / max) : 0;
    let ny = dist > 0 ? (dy / max) : 0;
    const len = Math.hypot(nx, ny);
    if (len > 1) {
      nx /= len;
      ny /= len;
    }
    if (len < DEADZONE) {
      nx = 0;
      ny = 0;
    }
    this.vector.x = nx;
    this.vector.y = ny;
  }

  destroy(): void {
    this.scene.input.off('pointerdown', this.onPointerDown, this);
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
    this.container.destroy();
    this.postureBtn.destroy();
    this.actionBtn.destroy();
  }
}
