import Phaser from 'phaser';

export type TrapKind = 'spike_pit' | 'door_trap' | 'fake_tunnel';

/** Stub — Sprint 3: placeable traps */
export class Trap {
  readonly sprite: Phaser.GameObjects.Rectangle;
  readonly kind: TrapKind;
  armed = true;

  constructor(scene: Phaser.Scene, x: number, y: number, kind: TrapKind) {
    this.kind = kind;
    this.sprite = scene.add
      .rectangle(x, y, 28, 28, kind === 'spike_pit' ? 0x4a2020 : 0x5a4030, 0.6)
      .setStrokeStyle(1, 0x8b6914);
  }

  trigger(): void {
    this.armed = false;
    this.sprite.setAlpha(0.2);
  }
}
