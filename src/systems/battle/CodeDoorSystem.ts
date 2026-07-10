import Phaser from 'phaser';
import { TILE_SIZE } from '../../config';
import { textStyle } from '../../ui/typography';

export class CodeDoorSystem {
  private open = false;
  private wrongAttempts = 0;
  private marker: Phaser.GameObjects.Arc | null = null;
  private prompt: Phaser.GameObjects.Text | null = null;
  private inputBuffer = '';
  private getPlayerPos: () => { x: number; y: number };
  private onBufferChange?: (text: string) => void;

  constructor(
    private scene: Phaser.Scene,
    doorX: number,
    doorY: number,
    private answer: string,
    getPlayerPos: () => { x: number; y: number },
    private onOpen: () => void,
    private onFail: (msg: string) => void,
    onBufferChange?: (text: string) => void
  ) {
    this.onBufferChange = onBufferChange;
    this.getPlayerPos = getPlayerPos;
    const cx = doorX * TILE_SIZE + TILE_SIZE / 2;
    const cy = doorY * TILE_SIZE + TILE_SIZE / 2;
    this.marker = scene.add.circle(cx, cy, 12, 0x8a9a50, 0.45).setDepth(28);
    scene.tweens.add({ targets: this.marker, scale: 1.6, alpha: 0.12, duration: 900, repeat: -1, yoyo: true });

    this.prompt = scene.add
      .text(cx, cy - 22, '212?', textStyle('caption', { color: '#b8c890', fontStyle: 'bold' }))
      .setOrigin(0.5)
      .setDepth(29);

    scene.input.keyboard?.on('keydown', this.onKey);
  }

  get isOpen(): boolean {
    return this.open;
  }

  isNear(px: number, py: number): boolean {
    if (this.open || !this.marker) return false;
    return Phaser.Math.Distance.Between(px, py, this.marker.x, this.marker.y) < TILE_SIZE * 0.95;
  }

  tryInteract(): boolean {
    if (this.open || !this.isNear) return false;
    return true;
  }

  clearInput(): void {
    this.inputBuffer = '';
    this.prompt?.setText('212?');
    this.onBufferChange?.('???');
  }

  backspace(): void {
    if (this.open || this.inputBuffer.length === 0) return;
    this.inputBuffer = this.inputBuffer.slice(0, -1);
    const display = this.inputBuffer.length > 0 ? this.inputBuffer.padEnd(3, '?') : '???';
    this.prompt?.setText(this.inputBuffer.length > 0 ? this.inputBuffer.padEnd(3, '?') : '212?');
    this.onBufferChange?.(display);
  }

  get buffer(): string {
    return this.inputBuffer;
  }

  submitDigit(digit: string): void {
    if (this.open) return;
    this.inputBuffer += digit;
    const display = this.inputBuffer.padEnd(3, '?');
    this.prompt?.setText(display);
    this.onBufferChange?.(display);

    if (this.inputBuffer.length >= 3) {
      if (this.inputBuffer === this.answer) {
        this.openDoor();
      } else {
        this.wrongAttempts++;
        this.inputBuffer = '';
        this.prompt?.setText('SAI');
        this.scene.cameras.main.shake(200, 0.008);
        if (this.wrongAttempts >= 2) {
          this.onFail('Gõ sai mật mã — lính nghe tiếng kim loại chạy tới.');
        } else {
          this.scene.time.delayedCall(800, () => this.prompt?.setText('212?'));
        }
      }
    }
  }

  openDoor(): void {
    if (this.open) return;
    this.open = true;
    this.marker?.setFillStyle(0x70c870, 0.6);
    this.prompt?.setText('MỞ');
    this.onOpen();
  }

  private onKey = (ev: KeyboardEvent): void => {
    if (this.open) return;
    const { x, y } = this.getPlayerPos();
    if (!this.isNear(x, y)) return;
    if (ev.key >= '0' && ev.key <= '9') {
      this.submitDigit(ev.key);
    }
  };

  destroy(): void {
    this.scene.input.keyboard?.off('keydown', this.onKey);
    this.marker?.destroy();
    this.prompt?.destroy();
  }
}
