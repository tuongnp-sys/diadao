import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { textStyle } from './typography';

const STEPS = [
  {
    title: 'Bước 1 — Di chuyển',
    body: 'Dùng phím WASD hoặc mũi tên để đi trong hầm.\nChấm xanh lá = bạn.',
  },
  {
    title: 'Bước 2 — Đào hầm',
    body: 'Đến ô VÀNG nhấp nháy → nhấn Shift (cúi/bò) → nhấn E để đào.\nMục tiêu: đào đủ 3 ô.',
  },
  {
    title: 'Bước 3 — Giữ im lặng',
    body: 'Thanh ỒN bên phải: xanh = an toàn, vàng = nguy hiểm, đỏ = lộ.\nTư thế Bò (Shift) êm nhất.',
  },
  {
    title: 'Bước 4 — Tránh mặt đất',
    body: 'Ô xanh đậm ở rìa = mặt đất (địch tuần tra).\nỞ giữa hành lang nâu = an toàn hơn.',
  },
];

export class TutorialOverlay {
  private step = 0;
  private container!: Phaser.GameObjects.Container;
  private titleText!: Phaser.GameObjects.Text;
  private bodyText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private active = true;
  private onDone: () => void;

  constructor(
    private scene: Phaser.Scene,
    onDone: () => void
  ) {
    this.onDone = onDone;
    this.build();
  }

  get isActive(): boolean {
    return this.active;
  }

  advance(): void {
    if (!this.active) return;
    this.step++;
    if (this.step >= STEPS.length) {
      this.dismiss();
      return;
    }
    this.renderStep();
  }

  dismiss(): void {
    if (!this.active) return;
    this.active = false;
    this.container.destroy();
    this.onDone();
  }

  private build(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const bg = this.scene.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.78);
    const panel = this.scene.add.rectangle(cx, cy, 580, 300, 0x1a1209).setStrokeStyle(3, 0xc9a066);
    const badge = this.scene.add
      .text(cx, cy - 108, 'HƯỚNG DẪN', textStyle('label', { color: '#c9a066' }))
      .setOrigin(0.5);

    this.titleText = this.scene.add
      .text(cx, cy - 68, '', textStyle('h1', { color: '#e8dcc8' }))
      .setOrigin(0.5);

    this.bodyText = this.scene.add
      .text(cx, cy + 12, '', {
        ...textStyle('body', {
          color: '#c8b8a8',
          align: 'center',
          lineSpacing: 8,
          wordWrap: { width: 500 },
        }),
      })
      .setOrigin(0.5);

    this.hintText = this.scene.add
      .text(cx, cy + 112, '', textStyle('bodySm', { color: '#9a8a78' }))
      .setOrigin(0.5);

    this.container = this.scene.add.container(0, 0, [
      bg,
      panel,
      badge,
      this.titleText,
      this.bodyText,
      this.hintText,
    ]);
    this.container.setDepth(500).setScrollFactor(0);

    this.renderStep();

    this.scene.input.keyboard?.on('keydown-SPACE', () => this.advance());
    this.scene.input.keyboard?.on('keydown-ENTER', () => this.advance());
  }

  private renderStep(): void {
    const s = STEPS[this.step];
    this.titleText.setText(`${this.step + 1}/${STEPS.length} · ${s.title}`);
    this.bodyText.setText(s.body);
    this.hintText.setText(
      this.step < STEPS.length - 1 ? '[ Space / Enter — tiếp tục ]' : '[ Space / Enter — Bắt đầu! ]'
    );
  }
}
