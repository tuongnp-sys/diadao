import Phaser from 'phaser';
import { COLORS, TILE_SIZE } from '../config';
import type { EnemyAiState, EnemyType, MapPosition } from '../types';

export interface EnemySense {
  noiseLevel: number;
  alertLevel: 'safe' | 'suspect' | 'investigate' | 'alert';
  playerX: number;
  playerY: number;
  playerOnSurface: boolean;
}

/**
 * Surface patrol AI — GDD state machine:
 * IDLE → SUSPECT → INVESTIGATE → ALERT → RETURN
 * Counter (player): crouch/crawl, stay underground, keep noise low.
 */
export class Enemy {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  readonly type: EnemyType;
  state: EnemyAiState = 'IDLE';

  private waypoints: Phaser.Math.Vector2[];
  private waypointIndex = 0;
  private home: Phaser.Math.Vector2;
  private investigateTarget: Phaser.Math.Vector2 | null = null;
  private bodyGfx: Phaser.GameObjects.Arc;
  private visionGfx: Phaser.GameObjects.Graphics;
  private badge: Phaser.GameObjects.Text;
  private facingAngle = 0;
  private stateTimer = 0;
  private patrolSpeed = 55;
  private chaseSpeed = 95;
  private speedMul = 1;

  setSpeedMul(mul: number): void {
    this.speedMul = mul;
  }

  constructor(
    scene: Phaser.Scene,
    tileX: number,
    tileY: number,
    type: EnemyType = 'patrol',
    path: MapPosition[] = []
  ) {
    this.type = type;
    const x = tileX * TILE_SIZE + TILE_SIZE / 2;
    const y = tileY * TILE_SIZE + TILE_SIZE / 2;

    this.home = new Phaser.Math.Vector2(x, y);
    this.waypoints =
      path.length > 0
        ? path.map((p) => new Phaser.Math.Vector2(p.x * TILE_SIZE + TILE_SIZE / 2, p.y * TILE_SIZE + TILE_SIZE / 2))
        : [this.home.clone(), this.home.clone().add(new Phaser.Math.Vector2(TILE_SIZE * 4, 0))];

    this.sprite = scene.physics.add.sprite(x, y, '');
    this.sprite.setCircle(9);
    this.sprite.setDepth(50);

    if (!scene.textures.exists('patrol-tex')) {
      const g = scene.add.graphics();
      g.fillStyle(COLORS.patrol, 1);
      g.fillCircle(12, 12, 9);
      g.lineStyle(2, 0xc9a066, 1);
      g.strokeCircle(12, 12, 9);
      g.generateTexture('patrol-tex', 24, 24);
      g.destroy();
    }
    this.sprite.setTexture('patrol-tex');

    this.bodyGfx = scene.add.circle(x, y, 10, COLORS.patrol, 0).setDepth(51);
    this.visionGfx = scene.add.graphics().setDepth(40);
    this.badge = scene.add
      .text(x, y - 22, '', { fontFamily: 'Be Vietnam Pro', fontSize: '16px', color: '#ff5050', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(52)
      .setVisible(false);
  }

  update(delta: number, sense: EnemySense): void {
    const dt = delta / 1000;
    this.stateTimer += dt;
    this.applySense(sense);
    this.move(dt);
    this.drawVision();
    this.bodyGfx.setPosition(this.sprite.x, this.sprite.y);
    this.badge.setPosition(this.sprite.x, this.sprite.y - 22);
    this.badge.setVisible(this.state === 'ALERT' || this.state === 'INVESTIGATE');
    this.badge.setText(this.state === 'ALERT' ? '!' : '?');
  }

  /** Caught only when on SURFACE tiles — fair and teachable. */
  isDetectingPlayer(sense: EnemySense): boolean {
    if (!sense.playerOnSurface) return false;
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, sense.playerX, sense.playerY);
    if (this.state === 'ALERT' && dist < TILE_SIZE * 2.5) return true;
    if (this.state === 'INVESTIGATE' && dist < TILE_SIZE * 1.8) return true;
    return false;
  }

  private applySense(sense: EnemySense): void {
    const playerPos = new Phaser.Math.Vector2(sense.playerX, sense.playerY);

    switch (this.state) {
      case 'IDLE':
        if (sense.alertLevel === 'suspect' || sense.alertLevel === 'investigate') {
          this.setState('SUSPECT');
        }
        if (sense.alertLevel === 'alert') {
          this.investigateTarget = playerPos.clone();
          this.setState('ALERT');
        }
        break;
      case 'SUSPECT':
        if (sense.alertLevel === 'safe' && this.stateTimer > 2) {
          this.setState('IDLE');
        } else if (sense.alertLevel === 'investigate' || sense.alertLevel === 'alert') {
          this.investigateTarget = playerPos.clone();
          this.setState('INVESTIGATE');
        }
        break;
      case 'INVESTIGATE':
        this.investigateTarget = playerPos.clone();
        if (sense.alertLevel === 'alert') {
          this.setState('ALERT');
        } else if (sense.alertLevel === 'safe' && this.stateTimer > 3) {
          this.setState('RETURN');
        }
        break;
      case 'ALERT':
        this.investigateTarget = playerPos.clone();
        if (sense.alertLevel === 'safe' && this.stateTimer > 5) {
          this.setState('RETURN');
        }
        break;
      case 'RETURN':
        if (this.stateTimer > 0.5 && this.near(this.home, TILE_SIZE)) {
          this.setState('IDLE');
        }
        if (sense.alertLevel === 'alert') {
          this.investigateTarget = playerPos.clone();
          this.setState('ALERT');
        }
        break;
    }
  }

  private move(dt: number): void {
    let target: Phaser.Math.Vector2;
    let speed = this.patrolSpeed * this.speedMul;

    switch (this.state) {
      case 'IDLE':
      case 'SUSPECT':
        target = this.waypoints[this.waypointIndex];
        if (this.near(target, 4)) {
          this.waypointIndex = (this.waypointIndex + 1) % this.waypoints.length;
          target = this.waypoints[this.waypointIndex];
        }
        if (this.state === 'SUSPECT') speed *= 0.7;
        break;
      case 'INVESTIGATE':
      case 'ALERT':
        target = this.investigateTarget ?? this.home;
        speed = (this.state === 'ALERT' ? this.chaseSpeed : this.patrolSpeed * 1.2) * this.speedMul;
        break;
      case 'RETURN':
        target = this.home;
        speed = this.patrolSpeed * this.speedMul;
        break;
    }

    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const len = Math.hypot(dx, dy) || 1;
    if (len > 1) this.facingAngle = Math.atan2(dy, dx);
    this.sprite.setVelocity((dx / len) * speed, (dy / len) * speed);

    // Tiny idle pause feel
    if (this.state === 'IDLE' && this.stateTimer < 0.15) {
      this.sprite.setVelocity(0, 0);
    }
    void dt;
  }

  private drawVision(): void {
    this.visionGfx.clear();
    const color =
      this.state === 'ALERT'
        ? 0xb83030
        : this.state === 'INVESTIGATE'
          ? 0xb88030
          : this.state === 'SUSPECT'
            ? 0xc9a066
            : 0x4a6a4a;
    const r =
      this.state === 'ALERT' ? TILE_SIZE * 2.8 : this.state === 'INVESTIGATE' ? TILE_SIZE * 2.2 : TILE_SIZE * 1.6;
    const spread = this.state === 'ALERT' ? 0.55 : 0.4;
    const a = this.facingAngle;
    const x = this.sprite.x;
    const y = this.sprite.y;

    this.visionGfx.fillStyle(color, 0.1);
    this.visionGfx.beginPath();
    this.visionGfx.moveTo(x, y);
    this.visionGfx.arc(x, y, r, a - spread, a + spread, false);
    this.visionGfx.closePath();
    this.visionGfx.fillPath();

    this.visionGfx.lineStyle(1.5, color, 0.5);
    this.visionGfx.beginPath();
    this.visionGfx.moveTo(x, y);
    this.visionGfx.lineTo(x + Math.cos(a - spread) * r, y + Math.sin(a - spread) * r);
    this.visionGfx.moveTo(x, y);
    this.visionGfx.lineTo(x + Math.cos(a + spread) * r, y + Math.sin(a + spread) * r);
    this.visionGfx.strokePath();
  }

  private setState(next: EnemyAiState): void {
    if (this.state === next) return;
    this.state = next;
    this.stateTimer = 0;
  }

  private near(pos: Phaser.Math.Vector2, dist: number): boolean {
    return Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, pos.x, pos.y) < dist;
  }

  destroy(): void {
    this.sprite.destroy();
    this.bodyGfx.destroy();
    this.visionGfx.destroy();
    this.badge.destroy();
  }
}
