import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_UI } from '../config';
import { bindLangRefresh, t } from '../i18n';
import { showHistoryPanel } from '../ui/HistoryPanel';
import { languageToggleRight } from '../ui/LanguageToggle';
import { textStyle } from '../ui/typography';
import { addWarmBackdrop } from '../ui/warmBackdrop';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    bindLangRefresh(this);
    const cx = GAME_WIDTH / 2;

    addWarmBackdrop(this);
    languageToggleRight(this);

    if (!this.textures.exists('menu-dust')) {
      const g = this.add.graphics();
      g.fillStyle(0xffd080, 1);
      g.fillCircle(2, 2, 2);
      g.generateTexture('menu-dust', 4, 4);
      g.destroy();
    }

    this.add.particles(cx, GAME_HEIGHT / 2, 'menu-dust', {
      x: { min: -GAME_WIDTH / 2, max: GAME_WIDTH / 2 },
      y: { min: -GAME_HEIGHT / 2, max: GAME_HEIGHT / 2 },
      lifespan: 4000,
      speed: { min: 8, max: 22 },
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.4, end: 0 },
      frequency: 200,
      blendMode: Phaser.BlendModes.ADD,
    });

    this.add
      .text(cx, 88, t('menu.title').toUpperCase(), textStyle('display', { color: SCENE_UI.text }))
      .setOrigin(0.5);

    this.add
      .text(cx, 128, t('menu.tagline'), textStyle('bodySm', { color: '#a89070' }))
      .setOrigin(0.5);

    this.add
      .text(cx, 158, t('menu.disclaimer'), {
        ...textStyle('caption', { color: SCENE_UI.textMuted, wordWrap: { width: 720 }, align: 'center', lineSpacing: 4 }),
      })
      .setOrigin(0.5);

    const simBtn = this.add
      .text(cx, 248, t('menu.btn.simulation'), {
        ...textStyle('button', {
          color: '#1a1209',
          backgroundColor: '#f0c060',
          padding: { x: 32, y: 14 },
          fontSize: '22px',
        }),
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, 298, t('menu.btn.simulation.hint'), {
        ...textStyle('bodySm', { color: '#7a6a58' }),
      })
      .setOrigin(0.5);

    simBtn.on('pointerover', () => simBtn.setBackgroundColor('#ffe090'));
    simBtn.on('pointerout', () => simBtn.setBackgroundColor('#f0c060'));
    simBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(350, 0, 0, 0);
      this.time.delayedCall(350, () => this.scene.start('SimulationMenuScene'));
    });

    const battleBtn = this.add
      .text(cx, 378, t('menu.btn.play'), {
        ...textStyle('button', {
          color: '#1a1209',
          backgroundColor: '#f08058',
          padding: { x: 28, y: 12 },
          fontSize: '18px',
        }),
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, 420, t('menu.btn.play.hint'), {
        ...textStyle('caption', { color: '#8a6a58' }),
      })
      .setOrigin(0.5);

    battleBtn.on('pointerover', () => battleBtn.setBackgroundColor('#ffa070'));
    battleBtn.on('pointerout', () => battleBtn.setBackgroundColor('#f08058'));
    battleBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(350, 0, 0, 0);
      this.time.delayedCall(350, () => this.scene.start('BattleMenuScene'));
    });

    const historyBtn = this.add
      .text(cx, 500, `📜 ${t('menu.btn.history')}`, {
        ...textStyle('button', {
          color: '#2a1e10',
          backgroundColor: '#e8c878',
          padding: { x: 20, y: 10 },
          fontSize: '16px',
        }),
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(cx, 538, t('menu.btn.history.hint'), textStyle('caption', { color: '#8a7048' }))
      .setOrigin(0.5);

    historyBtn.on('pointerover', () => historyBtn.setBackgroundColor('#f2e0b8'));
    historyBtn.on('pointerout', () => historyBtn.setBackgroundColor('#e8c878'));
    historyBtn.on('pointerdown', () => showHistoryPanel());

    this.add
      .text(cx, GAME_HEIGHT - 36, 'WASD · Shift · E', textStyle('caption', { color: '#5a4a38' }))
      .setOrigin(0.5);

    this.cameras.main.fadeIn(500, 0, 0, 0);
  }
}
