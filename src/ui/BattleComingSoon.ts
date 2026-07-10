import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { BATTLES, type BattleId } from '../data/play/battles';
import { textStyle } from './typography';

/** Popup trận chưa playable — dùng chung ResultScene + BattleMenuScene. */
export function showBattleComingSoon(scene: Phaser.Scene, battleId: string): void {
  const b = BATTLES[battleId as BattleId];
  if (!b) return;

  const depth = 500;
  const overlay = scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.55)
    .setDepth(depth)
    .setInteractive();

  const panel = scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 560, 300, 0x1a0808, 0.98)
    .setStrokeStyle(2, 0x5a3030)
    .setDepth(depth + 1);

  const title = scene.add
    .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 100, `${b.name} — sắp có`, textStyle('h1', { color: '#e8dcc8' }))
    .setOrigin(0.5)
    .setDepth(depth + 2);

  const subtitle = scene.add
    .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 62, b.subtitle, textStyle('bodySm', { color: '#9a8a78' }))
    .setOrigin(0.5)
    .setDepth(depth + 2);

  const acts = b.acts.map((a) => `· ${a.title}: ${a.summary}`).join('\n');
  const body = scene.add
    .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 8, acts, {
      ...textStyle('bodySm', { color: '#b8a898', wordWrap: { width: 500 }, align: 'left', lineSpacing: 6 }),
    })
    .setOrigin(0.5)
    .setDepth(depth + 2);

  const closeBtn = scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 118, 140, 40, 0x3a2820)
    .setStrokeStyle(1, 0x6a5a48)
    .setDepth(depth + 2)
    .setInteractive({ useHandCursor: true });

  const closeLabel = scene.add
    .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 118, '[ Đóng ]', textStyle('body', { color: '#c9b896' }))
    .setOrigin(0.5)
    .setDepth(depth + 3);

  const dismiss = () => {
    overlay.destroy();
    panel.destroy();
    title.destroy();
    subtitle.destroy();
    body.destroy();
    closeBtn.destroy();
    closeLabel.destroy();
  };

  overlay.on('pointerdown', dismiss);
  closeBtn.on('pointerdown', dismiss);
  scene.input.keyboard?.once('keydown-ESC', dismiss);
}
