import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_UI } from '../config';
import {
  getNextSimulationMissionId,
  isLastSimulationMission,
  type GameMode,
} from '../data/missions';
import { missionLabel, t } from '../i18n';
import { getNextBattleId, BATTLES, type BattleId } from '../data/play/battles';
import {
  computeMazeSeed,
  MAZE_TIER_CONFIG,
  mazeLevelLabel,
  type MazeTier,
} from '../data/play/mazeArcade';
import { showBattleComingSoon } from '../ui/BattleComingSoon';
import { textStyle } from '../ui/typography';
import { addWarmBackdrop, addWarmPanel } from '../ui/warmBackdrop';
import type { FactCard, MissionResult } from '../types';

interface ResultSceneData {
  result: MissionResult;
  fact?: FactCard;
  missionName: string;
  failReason?: string;
  mapId: string;
  mode?: GameMode;
  battleWinLine?: string;
  battleSeed?: number;
  mazeTier?: MazeTier;
  mazeLevel?: number;
  nextMazeLevel?: number;
}

export class ResultScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ResultScene' });
  }

  create(data: ResultSceneData): void {
    const {
      result,
      fact,
      missionName,
      failReason,
      mapId,
      mode = 'simulation',
      battleWinLine,
      battleSeed,
      mazeTier,
      mazeLevel,
      nextMazeLevel,
    } = data;
    const centerX = GAME_WIDTH / 2;
    const isMazeArcade = mapId === 'b0-maze' && mazeTier !== undefined;
    addWarmBackdrop(this);
    addWarmPanel(this, centerX, GAME_HEIGHT / 2 - 20, 720, fact ? 520 : 380, 1);
    const isBattle = mode === 'battle';
    const nextId = result.completed
      ? isBattle && !isMazeArcade
        ? getNextBattleId(mapId)
        : !isBattle
          ? getNextSimulationMissionId(mapId)
          : null
      : null;
    const tourDone = !isBattle && result.completed && isLastSimulationMission(mapId);
    const battleDone = isBattle && result.completed && !nextId && !isMazeArcade;

    const title = result.completed
      ? tourDone
        ? t('result.title.tourDone')
        : battleDone
          ? t('result.title.battleDone')
          : isMazeArcade
            ? t('result.title.mazeEscape')
            : isBattle
              ? t('result.title.battleEscape')
              : t('result.title.segmentDone')
      : t('result.title.failed');
    const titleColor = result.completed ? '#68e088' : '#f08878';

    this.add.text(centerX, 64, title, textStyle('displaySm', { color: titleColor })).setOrigin(0.5);
    this.add.text(centerX, 118, missionName, textStyle('h1', { color: SCENE_UI.text })).setOrigin(0.5);

    if (isMazeArcade && result.completed && nextMazeLevel !== undefined) {
      this.add
        .text(centerX, 148, t('result.maze.nextLabel', { label: mazeLevelLabel(mazeTier!, nextMazeLevel) }), {
          ...textStyle('bodySm', { color: '#68e088' }),
        })
        .setOrigin(0.5);
    }

    if (tourDone) {
      this.add
        .text(centerX, 156, t('result.tourDone'), {
          ...textStyle('bodySm', { color: '#9a8a78' }),
        })
        .setOrigin(0.5);
    }

    if (battleWinLine && result.completed && !isMazeArcade) {
      this.add
        .text(centerX, tourDone ? 156 : 152, battleWinLine, {
          ...textStyle('bodySm', { color: SCENE_UI.textMuted, wordWrap: { width: 620 }, align: 'center', lineSpacing: 6 }),
        })
        .setOrigin(0.5);
    }

    if (isMazeArcade && result.completed) {
      this.add
        .text(centerX, 178, t('result.maze.flavor'), {
          ...textStyle('bodySm', { color: SCENE_UI.textMuted, wordWrap: { width: 620 }, align: 'center' }),
        })
        .setOrigin(0.5);
    }

    const stars = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
    this.add.text(centerX, tourDone ? 188 : isMazeArcade ? 210 : 162, stars, textStyle('stars', { color: '#ffd050' })).setOrigin(0.5);

    let infoY = tourDone ? 222 : isMazeArcade ? 244 : 200;
    if (failReason) {
      this.add
        .text(centerX, infoY, failReason, {
          ...textStyle('body', { color: '#c09090', wordWrap: { width: 620 }, align: 'center', lineSpacing: 6 }),
        })
        .setOrigin(0.5);
      infoY += 48;
    }

    this.add
      .text(
        centerX,
        infoY,
        t('result.time', {
          time: result.timeElapsed.toFixed(0),
          noise: String(Math.round(result.noisePeak)),
        }),
        textStyle('bodySm', { color: SCENE_UI.textMuted })
      )
      .setOrigin(0.5);

    if (fact) {
      const cardY = infoY + 58;
      this.add.rectangle(centerX, cardY + 52, 660, 155, SCENE_UI.card).setStrokeStyle(2, SCENE_UI.cardStroke);
      this.add
        .text(centerX, cardY - 8, t('result.readMore'), textStyle('label', { color: SCENE_UI.textDim }))
        .setOrigin(0.5);
      this.add.text(centerX, cardY + 18, fact.title, textStyle('h1', { color: SCENE_UI.text })).setOrigin(0.5);
      this.add
        .text(centerX, cardY + 58, fact.body, {
          ...textStyle('bodySm', { color: SCENE_UI.textMuted, wordWrap: { width: 600 }, align: 'center', lineSpacing: 6 }),
        })
        .setOrigin(0.5);
      if (fact.readMoreSection) {
        this.add
          .text(centerX, cardY + 118, t('result.readMoreRef', { section: fact.readMoreSection }), {
            ...textStyle('caption', { color: '#6a5a48' }),
          })
          .setOrigin(0.5);
      }
    }

    const btnY = GAME_HEIGHT - 76;
    const retryLabel = result.completed ? t('result.retryLevel') : t('result.tryAgain');
    const hasNext = (nextId && result.completed) || (isMazeArcade && result.completed && nextMazeLevel);
    const retryX = hasNext ? centerX - 150 : centerX;

    this.addActionButton(
      retryX,
      btnY,
      200,
      44,
      `[ ${retryLabel} ]`,
      textStyle('h2', { color: '#f0c050' }),
      () =>
        this.scene.start('GameScene', {
          mapId,
          mode,
          mazeTier,
          mazeLevel: mazeLevel ?? 1,
          seed:
            isMazeArcade && mazeTier && mazeLevel
              ? computeMazeSeed(mazeTier, mazeLevel)
              : isBattle && mapId === 'b1-1'
                ? Math.floor(Math.random() * 1_000_000_000)
                : battleSeed,
        })
    );

    if (isMazeArcade && result.completed && nextMazeLevel !== undefined && mazeTier) {
      this.addActionButton(
        centerX + 150,
        btnY,
        240,
        44,
        t('result.maze.next', { level: nextMazeLevel }),
        textStyle('h2', {
          color: '#1a1209',
          backgroundColor: '#68e088',
          padding: { x: 12, y: 6 },
        }),
        () =>
          this.scene.start('GameScene', {
            mapId: 'b0-maze',
            mode: 'battle',
            mazeTier,
            mazeLevel: nextMazeLevel,
            seed: computeMazeSeed(mazeTier, nextMazeLevel),
          })
      );
    } else if (nextId && result.completed) {
      const nextBattle = isBattle ? BATTLES[nextId as BattleId] : null;
      const nextLabel = isBattle
        ? (nextBattle?.name ?? t('result.next'))
        : missionLabel(nextId);
      const nextPlayable = !isBattle || (nextBattle?.playable ?? false);

      this.addActionButton(
        centerX + 150,
        btnY,
        220,
        44,
        nextPlayable ? `▶ ${nextLabel}` : `▶ ${nextLabel} ${t('result.nextSoon')}`,
        textStyle('h2', {
          color: nextPlayable ? '#1a1209' : '#6a5a48',
          backgroundColor: nextPlayable ? '#f0c060' : '#5a4030',
          padding: { x: 12, y: 6 },
        }),
        () => {
          if (isBattle && nextBattle && !nextBattle.playable) {
            showBattleComingSoon(this, nextId);
            return;
          }
          this.scene.start('GameScene', {
            mapId: nextId,
            mode,
            seed: isBattle && nextId === 'b1-1' ? Math.floor(Math.random() * 1_000_000_000) : undefined,
          });
        }
      );
    }

    const menuLabel = tourDone
      ? t('result.menu.tour')
      : isBattle
        ? t('result.menu.battle')
        : t('result.menu.sim');

    this.addActionButton(
      centerX,
      GAME_HEIGHT - 32,
      240,
      36,
      menuLabel,
      textStyle('body', { color: SCENE_UI.textMuted }),
      () =>
        this.scene.start(isBattle ? 'BattleMenuScene' : mode === 'simulation' ? 'SimulationMenuScene' : 'MenuScene')
    );

    if (isMazeArcade && mazeTier) {
      this.add
        .text(
          centerX,
          GAME_HEIGHT - 8,
          `${MAZE_TIER_CONFIG[mazeTier].label} · seed ${battleSeed ?? '—'}`,
          textStyle('caption', { color: '#4a3a28' })
        )
        .setOrigin(0.5);
    } else if (isBattle && battleSeed !== undefined && mapId === 'b1-1') {
      this.add
        .text(centerX, GAME_HEIGHT - 8, `Seed: ${battleSeed}`, textStyle('caption', { color: '#4a3a28' }))
        .setOrigin(0.5);
    }
  }

  private addActionButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    style: Phaser.Types.GameObjects.Text.TextStyle,
    onClick: () => void
  ): void {
    const depth = 200;
    const hit = this.add
      .rectangle(x, y, w, h, 0x000000, 0.001)
      .setDepth(depth)
      .setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, style).setOrigin(0.5).setDepth(depth + 1);
    hit.on('pointerover', () => text.setColor(style.color === '#f0c050' ? SCENE_UI.text : (style.color as string)));
    hit.on('pointerout', () => text.setColor(style.color as string));
    hit.on('pointerdown', onClick);
  }
}
