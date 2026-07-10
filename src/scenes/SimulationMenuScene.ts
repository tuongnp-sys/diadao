import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { bindLangRefresh, missionHint, missionLabel, missionTagline, t } from '../i18n';
import { MISSION_POSTERS, SIMULATION_MISSIONS } from '../data/missions';
import { languageToggleRight } from '../ui/LanguageToggle';
import { MissionPosterCard } from '../ui/MissionPosterCard';
import { textStyle } from '../ui/typography';
import { addWarmBackdrop } from '../ui/warmBackdrop';

export class SimulationMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SimulationMenuScene' });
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

    this.add.particles(cx, 180, 'menu-dust', {
      x: { min: -GAME_WIDTH / 2, max: GAME_WIDTH / 2 },
      y: { min: -40, max: 40 },
      lifespan: 3000,
      speed: { min: 6, max: 16 },
      scale: { start: 0.4, end: 0 },
      alpha: { start: 0.2, end: 0 },
      frequency: 250,
      blendMode: Phaser.BlendModes.ADD,
    });

    this.add
      .text(48, 40, t('common.back'), textStyle('body', { color: '#7a6a58' }))
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('MenuScene'));

    this.add
      .text(cx, 72, t('sim.title'), textStyle('h1', { color: '#e8dcc8' }))
      .setOrigin(0.5);

    this.add
      .text(cx, 108, t('sim.subtitle'), textStyle('body', { color: '#a89070' }))
      .setOrigin(0.5);

    this.add
      .text(cx, 138, t('sim.pick'), textStyle('bodySm', { color: '#7a6a58' }))
      .setOrigin(0.5);

    if (!this.registry.get('simIntroSeen')) {
      this.showIntro(() => this.buildPosters(cx));
      this.registry.set('simIntroSeen', true);
    } else {
      this.buildPosters(cx);
    }
  }

  private showIntro(onDone: () => void): void {
    const cx = GAME_WIDTH / 2;
    const intro = this.add.container(0, 0).setDepth(50);

    intro.add(this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.88));
    intro.add(this.add.rectangle(cx, GAME_HEIGHT / 2, 700, 380, 0x1a1209).setStrokeStyle(2, 0x4a3520));

    intro.add(
      this.add
        .text(cx, GAME_HEIGHT / 2 - 150, t('sim.intro.title'), textStyle('h1', { color: '#c9a066' }))
        .setOrigin(0.5)
    );

    intro.add(
      this.add
        .text(cx, GAME_HEIGHT / 2 - 70, t('sim.intro.body'), {
          ...textStyle('body', { color: '#e8dcc8', align: 'left', lineSpacing: 14 }),
        })
        .setOrigin(0.5, 0)
    );

    intro.add(
      this.add
        .text(cx, GAME_HEIGHT / 2 + 90, t('sim.intro.fact'), {
          ...textStyle('bodySm', { color: '#9a8a78', wordWrap: { width: 560 }, align: 'center' }),
        })
        .setOrigin(0.5)
    );

    const btn = this.add
      .text(cx, GAME_HEIGHT / 2 + 145, t('sim.intro.btn'), {
        ...textStyle('h2', { color: '#1a1209', backgroundColor: '#c9a066', padding: { x: 16, y: 8 } }),
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    intro.add(btn);

    const dismiss = () => {
      intro.destroy();
      onDone();
    };
    btn.on('pointerdown', dismiss);
    this.input.keyboard?.once('keydown-SPACE', dismiss);
  }

  private buildPosters(cx: number): void {
    const cardY = 340;
    const gap = 388;
    const startX = cx - gap;

    SIMULATION_MISSIONS.forEach((mapId, i) => {
      const poster = MISSION_POSTERS[mapId];

      new MissionPosterCard(
        this,
        startX + i * gap,
        cardY,
        {
          mapId,
          title: missionLabel(mapId),
          tagline: missionTagline(mapId) || poster?.tagline || '',
          hint: missionHint(mapId),
          theme: poster?.theme ?? 'dig',
        },
        () => {
          this.cameras.main.fadeOut(350, 0, 0, 0);
          this.time.delayedCall(350, () =>
            this.scene.start('GameScene', { mapId, mode: 'simulation' })
          );
        }
      );
    });

    const touchHint = this.sys.game.device.input.touch ? t('sim.hint.touch') : t('sim.hint.desktop');

    this.add
      .text(cx, GAME_HEIGHT - 48, touchHint, textStyle('caption', { color: '#5a4a38' }))
      .setOrigin(0.5);
  }
}
