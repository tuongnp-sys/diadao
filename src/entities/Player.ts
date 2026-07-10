import Phaser from 'phaser';
import { COLORS, POSTURE_SPEED, TILE_SIZE } from '../config';
import type { Posture, TileType } from '../types';

const POSTURE_ORDER: Posture[] = ['stand', 'crouch', 'crawl'];

export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  posture: Posture = 'crouch';
  isMoving = false;

  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private wasd: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  } | null = null;
  private getTile: ((tx: number, ty: number) => TileType | null) | null = null;
  private onBlockedNarrow: (() => void) | null = null;
  private lastNarrowToast = 0;
  private touchVx = 0;
  private touchVy = 0;

  /** Normalized -1..1 from virtual stick. */
  setTouchVector(x: number, y: number): void {
    this.touchVx = x;
    this.touchVy = y;
  }

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.sprite = scene.physics.add.sprite(x, y, '');
    this.sprite.setCircle(10);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setDepth(60);
    this.drawBody(scene);

    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.wasd = scene.input.keyboard.addKeys('W,A,S,D') as typeof this.wasd;
    }
  }

  /** Inject map lookup so stand posture cannot enter NARROW tiles. */
  bindMap(
    getTile: (tx: number, ty: number) => TileType | null,
    onBlockedNarrow: () => void
  ): void {
    this.getTile = getTile;
    this.onBlockedNarrow = onBlockedNarrow;
  }

  private drawBody(scene: Phaser.Scene): void {
    if (!scene.textures.exists('player-tex')) {
      const g = scene.add.graphics();
      g.fillStyle(COLORS.player, 1);
      g.fillCircle(12, 12, 10);
      g.lineStyle(2, 0xa8d4b0, 0.8);
      g.strokeCircle(12, 12, 10);
      g.generateTexture('player-tex', 24, 24);
      g.destroy();
    }
    this.sprite.setTexture('player-tex');
  }

  cyclePosture(): void {
    // Cannot stand up while inside a narrow corridor
    if (this.posture !== 'stand') {
      const next = POSTURE_ORDER[(POSTURE_ORDER.indexOf(this.posture) + 1) % POSTURE_ORDER.length];
      if (next === 'stand' && this.isOnNarrow()) {
        this.onBlockedNarrow?.();
        // Skip stand — go crawl → crouch only via next presses; force next non-stand
        const alt = this.posture === 'crawl' ? 'crouch' : 'crawl';
        this.posture = alt;
        this.applyScale();
        return;
      }
    }
    const idx = POSTURE_ORDER.indexOf(this.posture);
    this.posture = POSTURE_ORDER[(idx + 1) % POSTURE_ORDER.length];
    this.applyScale();
  }

  private applyScale(): void {
    const scale = this.posture === 'crawl' ? 0.75 : this.posture === 'crouch' ? 0.9 : 1;
    this.sprite.setScale(scale);
  }

  update(_delta: number): void {
    const speed = POSTURE_SPEED[this.posture];
    let vx = 0;
    let vy = 0;

    if (this.touchVx !== 0 || this.touchVy !== 0) {
      vx = this.touchVx * speed;
      vy = this.touchVy * speed;
    } else if (this.cursors && this.wasd) {
      if (this.wasd.A.isDown || this.cursors.left.isDown) vx = -speed;
      else if (this.wasd.D.isDown || this.cursors.right.isDown) vx = speed;

      if (this.wasd.W.isDown || this.cursors.up.isDown) vy = -speed;
      else if (this.wasd.S.isDown || this.cursors.down.isDown) vy = speed;
    }

    if (vx !== 0 && vy !== 0) {
      vx *= 0.707;
      vy *= 0.707;
    }

    // Block standing entry into NARROW
    if ((vx !== 0 || vy !== 0) && this.posture === 'stand' && this.getTile) {
      const nextX = this.sprite.x + vx * 0.05;
      const nextY = this.sprite.y + vy * 0.05;
      const tx = Math.floor(nextX / TILE_SIZE);
      const ty = Math.floor(nextY / TILE_SIZE);
      if (this.getTile(tx, ty) === 'NARROW') {
        vx = 0;
        vy = 0;
        const now = this.sprite.scene.time.now;
        if (now - this.lastNarrowToast > 1500) {
          this.lastNarrowToast = now;
          this.onBlockedNarrow?.();
        }
      }
    }

    this.sprite.setVelocity(vx, vy);
    this.isMoving = vx !== 0 || vy !== 0;
  }

  isOnSurface(getTile: (tx: number, ty: number) => TileType | null): boolean {
    const tx = Math.floor(this.sprite.x / TILE_SIZE);
    const ty = Math.floor(this.sprite.y / TILE_SIZE);
    const t = getTile(tx, ty);
    return t === 'SURFACE' || t === 'INTERACT';
  }

  private isOnNarrow(): boolean {
    if (!this.getTile) return false;
    const tx = Math.floor(this.sprite.x / TILE_SIZE);
    const ty = Math.floor(this.sprite.y / TILE_SIZE);
    return this.getTile(tx, ty) === 'NARROW';
  }
}
