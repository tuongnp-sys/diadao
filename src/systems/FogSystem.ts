import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, type VisualPreset } from '../config';
import type { Posture } from '../types';

export class FogSystem {
  private rt: Phaser.GameObjects.RenderTexture;
  private brush: Phaser.GameObjects.Graphics;
  private radius: number;
  private preset: VisualPreset;

  constructor(
    scene: Phaser.Scene,
    private target: Phaser.Physics.Arcade.Sprite,
    preset: VisualPreset
  ) {
    this.preset = preset;
    this.radius = preset.fogRadius.crouch;

    this.rt = scene.add
      .renderTexture(0, 0, GAME_WIDTH, GAME_HEIGHT)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(100);

    this.brush = scene.make.graphics({ x: 0, y: 0 }, false);
  }

  update(posture: Posture, dimmed = false): void {
    this.radius = this.preset.fogRadius[posture];
    const cam = this.target.scene.cameras.main;
    const sx = this.target.x - cam.scrollX;
    const sy = this.target.y - cam.scrollY;
    const opacity = dimmed ? this.preset.fogOpacity * 0.4 : this.preset.fogOpacity;

    this.rt.clear();
    this.rt.fill(this.preset.fogColor, opacity);

    this.brush.clear();
    this.brush.fillStyle(0xffffff, 1);
    this.brush.fillCircle(this.radius, this.radius, this.radius);
    this.brush.fillStyle(0xffffff, 0.55);
    this.brush.fillCircle(this.radius, this.radius, this.radius * 1.35);
    this.brush.fillStyle(0xfff0d0, 0.25);
    this.brush.fillCircle(this.radius, this.radius, this.radius * 0.55);

    this.rt.erase(this.brush, sx - this.radius, sy - this.radius);
  }
}
