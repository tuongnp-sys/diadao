import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_UI } from '../config';
import { BATTLES, BATTLE_MISSIONS, type BattleId } from '../data/play/battles';
import { getMazeLevel, loadMazeArcadeSave, MAZE_TIER_CONFIG, type MazeTier } from '../data/play/mazeArcade';
import { bindLangRefresh, t } from '../i18n';
import { languageToggleRight } from '../ui/LanguageToggle';
import { MissionPosterCard } from '../ui/MissionPosterCard';
import { showBattleComingSoon } from '../ui/BattleComingSoon';
import { textStyle } from '../ui/typography';
import { addWarmBackdrop } from '../ui/warmBackdrop';

const BATTLE_POSTER_THEME: Record<string, 'dig' | 'escort' | 'door' | 'maze'> = {
  fork: 'door',
  rain: 'dig',
  fake: 'escort',
  maze: 'maze',
};

const BATTLE_POSTER_HINT: Record<BattleId, string> = {
  'b0-maze': 'Arcade vô hạn · chọn Nhỏ / Vừa / Lớn',
  'b1-1': '~12 phút · mê cung đổi mỗi lần',
  'b1-2': '~14 phút · bản đồ cố định',
  'b1-3': '~15 phút · đừng tin Lan hoảng',
};

const MAZE_TIERS: MazeTier[] = ['S', 'M', 'L'];

export class BattleMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BattleMenuScene' });
  }

  create(): void {
    bindLangRefresh(this);
    const cx = GAME_WIDTH / 2;
    const completed = new Set<string>(
      (this.registry.get('battlesCompleted') as string[] | undefined) ?? []
    );

    addWarmBackdrop(this);
    languageToggleRight(this);

    this.add
      .text(48, 40, t('common.back'), textStyle('body', { color: SCENE_UI.textMuted }))
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('MenuScene'));

    this.add
      .text(cx, 64, t('battle.title'), textStyle('h1', { color: SCENE_UI.text }))
      .setOrigin(0.5);

    this.add
      .text(cx, 96, t('battle.disclaimer'), {
        ...textStyle('caption', { color: SCENE_UI.textDim, wordWrap: { width: 680 }, align: 'center' }),
      })
      .setOrigin(0.5);

    if (!this.registry.get('playIntroSeen')) {
      this.showIntro(() => this.buildPosters(cx, completed));
      this.registry.set('playIntroSeen', true);
    } else {
      this.buildPosters(cx, completed);
    }
  }

  private showIntro(onDone: () => void): void {
    const cx = GAME_WIDTH / 2;
    const intro = this.add.container(0, 0).setDepth(50);
    intro.add(this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x3a2418, 0.88));
    intro.add(this.add.rectangle(cx, GAME_HEIGHT / 2, 720, 400, SCENE_UI.card).setStrokeStyle(3, SCENE_UI.cardStroke));

    intro.add(
      this.add
        .text(cx, GAME_HEIGHT / 2 - 155, t('battle.intro.title'), textStyle('h1', { color: '#68e088' }))
        .setOrigin(0.5)
    );
    intro.add(
      this.add
        .text(
          cx,
          GAME_HEIGHT / 2 - 85,
          t('battle.intro.body'),
          { ...textStyle('body', { color: SCENE_UI.text, lineSpacing: 12, align: 'left' }) }
        )
        .setOrigin(0.5, 0)
    );
    intro.add(
      this.add
        .text(cx, GAME_HEIGHT / 2 + 55, t('battle.intro.footer'), {
          ...textStyle('bodySm', { color: '#9a8a78', align: 'center', lineSpacing: 6 }),
        })
        .setOrigin(0.5)
    );

    const btn = this.add
      .text(cx, GAME_HEIGHT / 2 + 130, t('battle.intro.btn'), {
        ...textStyle('h2', { color: '#1a1209', backgroundColor: '#68e088', padding: { x: 16, y: 8 } }),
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

  private startBattle(id: BattleId): void {
    const b = BATTLES[id];
    if (!b.playable) {
      showBattleComingSoon(this, b.id);
      return;
    }
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.time.delayedCall(350, () =>
      this.scene.start('GameScene', {
        mapId: b.id,
        mode: 'battle',
        seed: Math.floor(Math.random() * 1_000_000_000),
      })
    );
  }

  private startMazeArcade(tier: MazeTier): void {
    const level = getMazeLevel(tier);
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.time.delayedCall(350, () =>
      this.scene.start('GameScene', {
        mapId: 'b0-maze',
        mode: 'battle',
        mazeTier: tier,
        mazeLevel: level,
      })
    );
  }

  private showMazeSizePicker(): void {
    const cx = GAME_WIDTH / 2;
    const save = loadMazeArcadeSave();
    const overlay = this.add.container(0, 0).setDepth(60);
    overlay.add(this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x2a1810, 0.88));

    const panel = this.add
      .rectangle(cx, GAME_HEIGHT / 2, 680, 340, SCENE_UI.card)
      .setStrokeStyle(3, SCENE_UI.cardStroke);
    overlay.add(panel);

    overlay.add(
      this.add
        .text(cx, GAME_HEIGHT / 2 - 138, t('battle.maze.pickSize'), textStyle('h1', { color: SCENE_UI.text }))
        .setOrigin(0.5)
    );
    overlay.add(
      this.add
        .text(cx, GAME_HEIGHT / 2 - 108, t('battle.maze.escapes', { count: save.totalEscapes }), {
          ...textStyle('caption', { color: SCENE_UI.textDim }),
        })
        .setOrigin(0.5)
    );

    const gap = 200;
    const startX = cx - gap;

    MAZE_TIERS.forEach((tier, i) => {
      const cfg = MAZE_TIER_CONFIG[tier];
      const level = save.levels[tier];
      const x = startX + i * gap;
      const y = GAME_HEIGHT / 2 - 10;

      const card = this.add
        .rectangle(x, y, 168, 160, 0x5a4030)
        .setStrokeStyle(2, SCENE_UI.cardStroke)
        .setInteractive({ useHandCursor: true });
      overlay.add(card);

      overlay.add(
        this.add.text(x, y - 48, t(`battle.maze.tier.${tier.toLowerCase()}`), textStyle('h2', { color: '#ffe8a0' })).setOrigin(0.5)
      );
      overlay.add(
        this.add
          .text(x, y - 18, t('battle.maze.cells', { w: cfg.width, h: cfg.height }), textStyle('caption', { color: SCENE_UI.textMuted }))
          .setOrigin(0.5)
      );
      overlay.add(
        this.add
          .text(x, y + 8, cfg.estMin, textStyle('bodySm', { color: SCENE_UI.textDim }))
          .setOrigin(0.5)
      );
      overlay.add(
        this.add
          .text(x, y + 36, t('battle.maze.level', { level }), textStyle('body', { color: '#68e088', fontStyle: 'bold' }))
          .setOrigin(0.5)
      );
      overlay.add(
        this.add
          .text(x, y + 62, t('battle.maze.play'), {
            ...textStyle('button', {
              color: '#1a1209',
              backgroundColor: '#f0c060',
              padding: { x: 10, y: 4 },
              fontSize: '14px',
            }),
          })
          .setOrigin(0.5)
      );

      card.on('pointerover', () => card.setStrokeStyle(3, 0xffe080));
      card.on('pointerout', () => card.setStrokeStyle(2, SCENE_UI.cardStroke));
      card.on('pointerdown', () => {
        overlay.destroy();
        this.startMazeArcade(tier);
      });
    });

    const close = this.add
      .text(cx, GAME_HEIGHT / 2 + 128, t('battle.maze.close'), textStyle('body', { color: SCENE_UI.textMuted }))
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    overlay.add(close);
    close.on('pointerdown', () => overlay.destroy());
  }

  private buildPosters(cx: number, completed: Set<string>): void {
    const save = loadMazeArcadeSave();
    const levelHint = `S Lv${save.levels.S} · M Lv${save.levels.M} · L Lv${save.levels.L}`;

    new MissionPosterCard(
      this,
      cx,
      230,
      {
        mapId: 'b0-maze',
        title: `${t('battle.maze.featured')}`,
        tagline: t('battle.maze.taglinePick'),
        hint: `${BATTLE_POSTER_HINT['b0-maze']} · ${levelHint}`,
        theme: 'maze',
        featured: true,
      },
      () => this.showMazeSizePicker()
    );

    this.add
      .text(cx, 348, t('battle.storyDivider'), textStyle('caption', { color: SCENE_UI.textDim }))
      .setOrigin(0.5);

    const cardY = 470;
    const gap = 320;
    const storyIds = BATTLE_MISSIONS.filter((id) => id !== 'b0-maze');

    storyIds.forEach((id, i) => {
      const b = BATTLES[id];
      const unlocked = !b.requiresBattleId || completed.has(b.requiresBattleId);
      const theme = BATTLE_POSTER_THEME[b.posterAccent] ?? 'door';
      const startX = cx - gap;

      const card = new MissionPosterCard(
        this,
        startX + i * gap,
        cardY,
        {
          mapId: id,
          title: b.name,
          tagline: b.subtitle,
          hint: unlocked
            ? BATTLE_POSTER_HINT[id]
            : t('battle.maze.locked', {
                name: BATTLES[b.requiresBattleId as BattleId]?.name ?? '…',
              }),
          theme,
        },
        () => {
          if (!unlocked) return;
          this.startBattle(id);
        }
      );

      if (!unlocked) {
        card.setAlpha(0.45);
      }
    });

    this.add
      .text(cx, GAME_HEIGHT - 36, t('battle.maze.footer'), {
        ...textStyle('caption', { color: SCENE_UI.textDim }),
      })
      .setOrigin(0.5);
  }
}
