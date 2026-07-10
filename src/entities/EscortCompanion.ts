import Phaser from 'phaser';
import { TILE_SIZE } from '../config';

export class EscortCompanion {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly label: Phaser.GameObjects.Text;
  state: 'waiting' | 'following' | 'safe' = 'waiting';
  private scared = false;
  private fearText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, tileX: number, tileY: number, name: string) {
    const x = tileX * TILE_SIZE + TILE_SIZE / 2;
    const y = tileY * TILE_SIZE + TILE_SIZE / 2;

    if (!scene.textures.exists('npc-lan')) {
      const g = scene.add.graphics();
      g.fillStyle(0xe8a0c0, 1);
      g.fillCircle(12, 12, 9);
      g.lineStyle(2, 0xf0d0e0, 1);
      g.strokeCircle(12, 12, 9);
      g.generateTexture('npc-lan', 24, 24);
      g.destroy();
    }

    this.sprite = scene.physics.add.sprite(x, y, 'npc-lan');
    this.sprite.setCircle(9);
    this.sprite.setDepth(55);

    this.label = scene.add
      .text(x, y - 20, name, {
        fontFamily: 'Be Vietnam Pro',
        fontSize: '12px',
        color: '#f0d0e0',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(56);

    this.fearText = scene.add
      .text(x, y - 36, '', {
        fontFamily: 'Be Vietnam Pro',
        fontSize: '14px',
        color: '#ff9090',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(57)
      .setVisible(false);
  }

  setScared(scared: boolean): void {
    this.scared = scared;
    this.fearText.setVisible(scared && this.state === 'following');
    if (scared && this.state === 'following') {
      this.fearText.setText('...sợ');
      this.label.setColor('#ffb0c0');
    } else {
      this.label.setColor('#f0d0e0');
    }
  }

  startFollowing(): void {
    this.state = 'following';
    this.label.setText('Bé Lan · đi êm');
  }

  markSafe(): void {
    this.state = 'safe';
    this.sprite.setVisible(false);
    this.label.setVisible(false);
    this.fearText.setVisible(false);
  }

  update(playerX: number, playerY: number, delta: number): void {
    if (this.state !== 'following') return;

    const targetX = playerX - TILE_SIZE * 0.55;
    const targetY = playerY;
    const t = Math.min(1, (delta / 1000) * 4);
    this.sprite.x += (targetX - this.sprite.x) * t;
    this.sprite.y += (targetY - this.sprite.y) * t;
    this.label.setPosition(this.sprite.x, this.sprite.y - 20);
    this.fearText.setPosition(this.sprite.x, this.sprite.y - 36);
    if (this.scared && this.state === 'following') {
      this.sprite.x += Math.sin(this.sprite.scene.time.now / 120) * 0.4;
    }
  }

  isNearPlayer(px: number, py: number): boolean {
    return Phaser.Math.Distance.Between(px, py, this.sprite.x, this.sprite.y) < TILE_SIZE * 1.1;
  }

  isNearPoint(px: number, py: number, radius = TILE_SIZE * 0.9): boolean {
    return Phaser.Math.Distance.Between(px, py, this.sprite.x, this.sprite.y) < radius;
  }
}
