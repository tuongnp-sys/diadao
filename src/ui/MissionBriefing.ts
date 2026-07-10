import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { textStyle } from './typography';
import type { DialogueLine } from '../types';

export class MissionBriefing {
  static play(scene: Phaser.Scene, lines: DialogueLine[], onComplete: () => void): void {
    if (!lines.length) {
      onComplete();
      return;
    }

    const overlay = scene.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.85);
    overlay.setScrollFactor(0).setDepth(400);

    const title = scene.add
      .text(GAME_WIDTH / 2, 110, '— ĐÊM HẦM —', textStyle('label', { color: '#6a5a48', letterSpacing: 4 }))
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(401)
      .setAlpha(0);

    const speaker = scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, '', textStyle('h1', { color: '#c9a066' }))
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(401)
      .setAlpha(0);

    const body = scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '', {
        ...textStyle('body', { color: '#e8dcc8', wordWrap: { width: 560 }, align: 'center', lineSpacing: 8 }),
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(401)
      .setAlpha(0);

    const hint = scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 72, '', textStyle('caption', { color: '#6a5a48' }))
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(401)
      .setAlpha(0);

    let idx = 0;
    let typing = false;
    let canAdvance = false;
    let typeEvent: Phaser.Time.TimerEvent | null = null;

    const cleanup = () => {
      scene.input.keyboard?.off('keydown-SPACE', advance);
      scene.input.off('pointerdown', advance);
      typeEvent?.remove();
    };

    const finish = () => {
      cleanup();
      scene.tweens.add({
        targets: [overlay, title, speaker, body, hint],
        alpha: 0,
        duration: 450,
        onComplete: () => {
          overlay.destroy();
          title.destroy();
          speaker.destroy();
          body.destroy();
          hint.destroy();
          onComplete();
        },
      });
    };

    const advance = () => {
      if (typing || !canAdvance) return;
      idx++;
      if (idx >= lines.length) {
        finish();
        return;
      }
      showLine(lines[idx]);
    };

    const showLine = (line: DialogueLine) => {
      typing = true;
      canAdvance = false;
      hint.setText('').setAlpha(0);
      typeEvent?.remove();

      speaker.setText(line.speaker);
      body.setText('');
      scene.tweens.add({ targets: [speaker, body], alpha: 1, duration: 250 });

      let char = 0;
      const full = line.text;
      typeEvent = scene.time.addEvent({
        delay: 32,
        repeat: full.length,
        callback: () => {
          if (char <= full.length) {
            body.setText(full.slice(0, char));
            char++;
          }
          if (char > full.length) {
            typing = false;
            canAdvance = true;
            hint.setText('Space / Click → tiếp').setAlpha(1);
          }
        },
      });
    };

    scene.tweens.add({
      targets: title,
      alpha: 1,
      duration: 500,
      onComplete: () => showLine(lines[0]),
    });

    scene.input.keyboard?.on('keydown-SPACE', advance);
    scene.input.on('pointerdown', advance);
  }
}
