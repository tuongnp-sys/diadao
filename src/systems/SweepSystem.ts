import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import type { GameMapData, TileType } from '../types';

export interface SweepConfig {
  firstDelaySec: number;
  intervalSec: number;
  durationSec: number;
}

export interface SweepCallbacks {
  onWarning?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
}

export class SweepSystem {
  private scene: Phaser.Scene;
  private gfx: Phaser.GameObjects.Graphics;
  private tankGfx: Phaser.GameObjects.Graphics;
  private warnText: Phaser.GameObjects.Text;
  private bannerText: Phaser.GameObjects.Text;
  private active = false;
  private warned = false;
  private elapsed = 0;
  private nextAt: number;
  private sweepStart = 0;
  private tankX = -TILE_SIZE * 2;
  private readonly duration: number;
  private readonly interval: number;
  private readonly surfaceY: number;
  private readonly worldW: number;
  private readonly callbacks: SweepCallbacks;

  constructor(scene: Phaser.Scene, map: GameMapData, callbacks: SweepCallbacks = {}) {
    this.scene = scene;
    this.callbacks = callbacks;
    const cfg = map.sweep ?? { firstDelaySec: 20, intervalSec: 25, durationSec: 5 };
    this.nextAt = cfg.firstDelaySec;
    this.duration = cfg.durationSec;
    this.interval = cfg.intervalSec;
    this.surfaceY = this.findSurfaceRow(map);
    this.worldW = map.width * TILE_SIZE;

    this.gfx = scene.add.graphics().setDepth(32);
    this.tankGfx = scene.add.graphics().setDepth(35);

    this.bannerText = scene.add
      .text(scene.scale.width / 2, 72, '', {
        fontFamily: 'Be Vietnam Pro',
        fontSize: '28px',
        color: '#ff4040',
        fontStyle: 'bold',
        stroke: '#1a0000',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(260)
      .setVisible(false);

    this.warnText = scene.add
      .text(scene.scale.width / 2, 118, '', {
        fontFamily: 'Be Vietnam Pro',
        fontSize: '18px',
        color: '#ff9090',
        fontStyle: 'bold',
        backgroundColor: '#1a0808cc',
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(250)
      .setVisible(false);
  }

  tick(deltaMs: number): boolean {
    if (this.surfaceY < 0) return false;
    this.elapsed += deltaMs / 1000;

    if (!this.active && this.elapsed >= this.nextAt) {
      this.active = true;
      this.sweepStart = this.elapsed;
      this.tankX = -TILE_SIZE * 3;
      this.bannerText.setText('C À N   Q U É T !').setVisible(true);
      this.callbacks.onStart?.();
      this.scene.cameras.main.shake(600, 0.008);
    }

    if (this.active) {
      const progress = (this.elapsed - this.sweepStart) / this.duration;
      this.tankX = -TILE_SIZE * 3 + progress * (this.worldW + TILE_SIZE * 6);
      this.drawSweep();
      this.drawTank();
      this.warnText.setText('⚠ Xe tăng trên mặt đất — tránh hàng !').setVisible(true);
      if (this.elapsed - this.sweepStart >= this.duration) {
        this.active = false;
        this.warned = false;
        this.gfx.clear();
        this.tankGfx.clear();
        this.warnText.setVisible(false);
        this.bannerText.setVisible(false);
        this.nextAt = this.elapsed + this.interval;
        this.callbacks.onEnd?.();
      }
      return true;
    }

    this.gfx.clear();
    this.tankGfx.clear();
    this.bannerText.setVisible(false);

    if (this.elapsed >= this.nextAt - 5) {
      this.warnText.setText('Nghe tiếng động cơ… chuẩn bị!').setVisible(true);
      if (!this.warned) {
        this.warned = true;
        this.callbacks.onWarning?.();
      }
    } else {
      this.warnText.setVisible(false);
      this.warned = false;
    }
    return false;
  }

  get isActive(): boolean {
    return this.active;
  }

  get secondsUntilSweep(): number {
    return Math.max(0, this.nextAt - this.elapsed);
  }

  isOnSurface(worldX: number, worldY: number, getTile: (tx: number, ty: number) => TileType | null): boolean {
    const tx = Math.floor(worldX / TILE_SIZE);
    const ty = Math.floor(worldY / TILE_SIZE);
    return getTile(tx, ty) === 'SURFACE';
  }

  private findSurfaceRow(map: GameMapData): number {
    for (let y = 0; y < map.tiles.length; y++) {
      if (map.tiles[y].some((t) => t === 'SURFACE')) return y;
    }
    return -1;
  }

  private drawSweep(): void {
    this.gfx.clear();
    const cam = this.scene.cameras.main;
    const y = this.surfaceY * TILE_SIZE;
    const pulse = 0.4 + Math.sin(this.scene.time.now / 90) * 0.2;
    this.gfx.fillStyle(0xff2020, pulse);
    this.gfx.fillRect(cam.scrollX - 50, y, this.worldW + 100, TILE_SIZE);
    this.gfx.fillStyle(0xff8080, 0.25);
    this.gfx.fillRect(cam.scrollX - 50, y - 4, this.worldW + 100, TILE_SIZE + 8);

    for (let i = 0; i < 6; i++) {
      const sx = cam.scrollX + ((this.scene.time.now / 40 + i * 80) % (this.worldW + 100));
      this.gfx.fillStyle(0xffc0c0, 0.15);
      this.gfx.fillRect(sx, y + 4, 40, 6);
    }
  }

  private drawTank(): void {
    this.tankGfx.clear();
    const y = this.surfaceY * TILE_SIZE + TILE_SIZE / 2;
    const x = this.tankX;
    this.tankGfx.fillStyle(0x3a4a30, 1);
    this.tankGfx.fillRoundedRect(x - 22, y - 10, 44, 20, 4);
    this.tankGfx.fillStyle(0x2a3020, 1);
    this.tankGfx.fillRect(x - 26, y + 8, 52, 6);
    this.tankGfx.fillStyle(0x4a5a38, 1);
    this.tankGfx.fillRect(x + 8, y - 16, 18, 10);
    this.tankGfx.lineStyle(2, 0x1a2010, 0.8);
    this.tankGfx.strokeRoundedRect(x - 22, y - 10, 44, 20, 4);
  }
}
