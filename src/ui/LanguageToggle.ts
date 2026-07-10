import Phaser from 'phaser';
import { getLang, setLang, t } from '../i18n';
import type { Lang } from '../i18n';
import { textStyle } from './typography';

const TOGGLE_W = 88;
const TOGGLE_H = 28;

export function addLanguageToggle(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y).setDepth(200);

  const bg = scene.add
    .rectangle(0, 0, TOGGLE_W, TOGGLE_H, 0x1a1209, 0.75)
    .setStrokeStyle(1, 0x6a5030);
  container.add(bg);

  const makeBtn = (lang: Lang, offsetX: number) => {
    const label = t(`lang.${lang}`);
    const btn = scene.add
      .text(offsetX, 0, label, textStyle('caption', { color: '#7a6a58', fontStyle: 'bold' }))
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    const refresh = () => {
      const active = getLang() === lang;
      btn.setColor(active ? '#1a1209' : '#7a6a58');
    };

    btn.on('pointerdown', () => setLang(lang));
    scene.game.events.on('lang-changed', refresh);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.game.events.off('lang-changed', refresh);
    });
    refresh();
    return btn;
  };

  const viBtn = makeBtn('vi', -18);
  const enBtn = makeBtn('en', 18);
  const sep = scene.add.text(0, 0, '|', textStyle('caption', { color: '#5a4a38' })).setOrigin(0.5);

  container.add([viBtn, sep, enBtn]);
  return container;
}

export function languageToggleRight(scene: Phaser.Scene, margin = 16): Phaser.GameObjects.Container {
  const { width } = scene.scale;
  return addLanguageToggle(scene, width - margin - 44, margin + 14);
}
