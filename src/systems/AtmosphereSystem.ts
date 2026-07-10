import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, type VisualPreset } from '../config';
import type { AlertLevel } from '../types';

export class AtmosphereSystem {
  private scene: Phaser.Scene;
  private vignette: Phaser.GameObjects.Graphics;
  private torch: Phaser.GameObjects.Graphics;
  private ambient: Phaser.GameObjects.Graphics;
  private heartbeatTween: Phaser.Tweens.Tween | null = null;
  private dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private lastDustAt = 0;
  private preset: VisualPreset;

  constructor(scene: Phaser.Scene, preset: VisualPreset) {
    this.scene = scene;
    this.preset = preset;

    if (!scene.textures.exists('dust-mote')) {
      const g = scene.add.graphics();
      g.fillStyle(0xffd080, 1);
      g.fillCircle(2, 2, 2);
      g.generateTexture('dust-mote', 4, 4);
      g.destroy();
    }

    this.ambient = scene.add.graphics().setDepth(42);
    this.torch = scene.add.graphics().setDepth(44);
    this.vignette = scene.add.graphics().setScrollFactor(0).setDepth(180);

    this.dust = scene.add.particles(0, 0, 'dust-mote', {
      lifespan: { min: 600, max: 1400 },
      speed: { min: 4, max: 18 },
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.45, end: 0 },
      frequency: -1,
      blendMode: Phaser.BlendModes.ADD,
    });
    this.dust.setDepth(43);
  }

  update(
    playerX: number,
    playerY: number,
    screenPulse: number,
    alertLevel: AlertLevel,
    noise: number,
    isMoving: boolean,
    now: number
  ): void {
    this.drawAmbient(playerX, playerY);
    this.drawTorch(playerX, playerY, alertLevel);
    this.drawVignette(screenPulse, alertLevel, noise);

    if (isMoving && now - this.lastDustAt > 220) {
      this.lastDustAt = now;
      this.dust.emitParticleAt(playerX + Phaser.Math.Between(-6, 6), playerY + 8, 2);
    }

    const urgent = alertLevel === 'alert' || noise > 72;
    if (urgent && !this.heartbeatTween) {
      this.heartbeatTween = this.scene.tweens.add({
        targets: this.scene.cameras.main,
        zoom: 1.15,
        duration: 280,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    } else if (!urgent && this.heartbeatTween) {
      this.heartbeatTween.stop();
      this.heartbeatTween = null;
      this.scene.cameras.main.setZoom(1.15);
    }
  }

  burstDirt(x: number, y: number): void {
    this.dust.explode(12, x, y);
  }

  private drawAmbient(x: number, y: number): void {
    this.ambient.clear();
    const t = this.preset.torchStrength;
    this.ambient.fillStyle(0xffe8c0, 0.06 * t);
    this.ambient.fillCircle(x, y, 140);
    this.ambient.fillStyle(0xffc878, 0.04 * t);
    this.ambient.fillCircle(x, y, 220);
  }

  private drawTorch(x: number, y: number, alert: AlertLevel): void {
    this.torch.clear();
    const t = this.preset.torchStrength;
    const warm = alert === 'alert' ? 0xff8050 : alert === 'investigate' ? 0xffb060 : 0xffd878;
    const r = alert === 'safe' ? 88 : 68;
    this.torch.fillStyle(warm, 0.18 * t);
    this.torch.fillCircle(x, y, r * 1.6);
    this.torch.fillStyle(warm, 0.32 * t);
    this.torch.fillCircle(x, y, r);
    this.torch.fillStyle(0xfff8e0, 0.5 * t);
    this.torch.fillCircle(x, y, 24);
    this.torch.fillStyle(0xffffff, 0.35 * t);
    this.torch.fillCircle(x, y - 4, 10);
  }

  private drawVignette(pulse: number, alert: AlertLevel, noise: number): void {
    const w = GAME_WIDTH;
    const h = GAME_HEIGHT;
    const strength = this.preset.vignetteStrength;
    const alertBoost = alert === 'alert' ? 0.22 : alert === 'investigate' ? 0.1 : 0;
    const alpha = Math.min(0.45, (0.06 + pulse * 0.2 + (noise / 100) * 0.12 + alertBoost) * strength);
    const band = 55 + pulse * 40;

    this.vignette.clear();
    if (alpha > 0.02) {
      this.vignette.fillStyle(this.preset.vignetteColor, alpha);
      this.vignette.fillRect(0, 0, w, band);
      this.vignette.fillRect(0, h - band, w, band);
      this.vignette.fillRect(0, 0, band, h);
      this.vignette.fillRect(w - band, 0, band, h);
    }

    if (alert === 'alert') {
      const flicker = 0.05 + Math.sin(this.scene.time.now / 70) * 0.025;
      this.vignette.fillStyle(0x8a3020, flicker);
      this.vignette.fillRect(0, 0, w, h);
    }
  }

  destroy(): void {
    this.heartbeatTween?.stop();
    this.ambient.destroy();
    this.vignette.destroy();
    this.torch.destroy();
    this.dust.destroy();
  }
}
