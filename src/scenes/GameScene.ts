import Phaser from 'phaser';
import {
  ALERT_FAIL_SECONDS,
  CAMERA_ZOOM,
  COLORS,
  getCameraFollowOffset,
  getVisualPreset,
  GAME_WIDTH,
  SIMULATION,
  TEACH_GRACE_SECONDS,
  TILE_SIZE,
  type VisualPreset,
} from '../config';
import type { GameMode } from '../data/missions';
import {
  advanceMazeLevel,
  computeMazeSeed,
  getMazeLevel,
  MAZE_TIER_CONFIG,
  mazeDifficulty,
  type MazeTier,
} from '../data/play/mazeArcade';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { EscortCompanion } from '../entities/EscortCompanion';
import { NoiseSystem } from '../systems/NoiseSystem';
import { FogSystem } from '../systems/FogSystem';
import { StaminaSystem } from '../systems/StaminaSystem';
import { MissionSystem } from '../systems/MissionSystem';
import { SweepSystem } from '../systems/SweepSystem';
import { AudioSystem } from '../systems/AudioSystem';
import { AtmosphereSystem } from '../systems/AtmosphereSystem';
import { TensionDirector } from '../systems/TensionDirector';
import { HUD } from '../ui/HUD';
import { TutorialOverlay } from '../ui/TutorialOverlay';
import { ObjectivePointer } from '../ui/ObjectivePointer';
import { ControlBar } from '../ui/ControlBar';
import { MissionBriefing } from '../ui/MissionBriefing';
import { TouchControls } from '../ui/TouchControls';
import { textStyle } from '../ui/typography';
import { generateB1_1Map, generateB1_2Map, generateB1_3Map } from '../systems/battle/MapGenerator';
import { generateClassicMazeMap } from '../systems/battle/ClassicMazeGenerator';
import { PathMarkingRenderer } from '../systems/battle/PathMarkingRenderer';
import { HazardSystem } from '../systems/battle/HazardSystem';
import { GuideOracleSystem } from '../systems/battle/GuideOracleSystem';
import { CodeDoorSystem } from '../systems/battle/CodeDoorSystem';
import { RainBattleSystem } from '../systems/battle/RainBattleSystem';
import { NailPuzzleSystem } from '../systems/battle/NailPuzzleSystem';
import { CodePadOverlay } from '../ui/CodePadOverlay';
import { PauseMenuOverlay } from '../ui/PauseMenuOverlay';
import { t } from '../i18n';
import { BATTLES } from '../data/play/battles';
import type { GeneratedBattleMap } from '../types/play';
import type { DialogueLine, FactCard, GameMapData, MapPosition, MissionResult, TileType, AlertLevel, Posture } from '../types';

const POSTURE_TOUCH_LABEL: Record<Posture, string> = {
  stand: 'Đứng',
  crouch: 'Cúi',
  crawl: 'Bò',
};

export class GameScene extends Phaser.Scene {
  private mapData!: GameMapData;
  private player!: Player;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private digSites = new Map<string, Phaser.GameObjects.Rectangle>();
  private digPulses = new Map<string, Phaser.GameObjects.Arc>();
  private enemies: Enemy[] = [];
  private delayedPatrols: { enemy: Enemy; obj: GameMapData['objects'][0] }[] = [];
  private companion: EscortCompanion | null = null;
  private sweep: SweepSystem | null = null;
  private exitMarker: { x: number; y: number } | null = null;
  private noiseSystem!: NoiseSystem;
  private fogSystem!: FogSystem;
  private staminaSystem!: StaminaSystem;
  private missionSystem!: MissionSystem;
  private tension!: TensionDirector;
  private hud!: HUD;
  private tutorial: TutorialOverlay | null = null;
  private pointer!: ObjectivePointer;
  private controlBar!: ControlBar;
  private interactHint!: Phaser.GameObjects.Text;
  private missionStartTime = 0;
  private noisePeak = 0;
  private isDigging = false;
  private missionEnded = false;
  private alertHold = 0;
  private detectedHold = 0;
  private digNoiseMul = 1;
  private digsCompleted = 0;
  private patrolsActive = false;
  private tutorialDone = false;
  private briefingActive = true;
  private audio!: AudioSystem;
  private atmosphere!: AtmosphereSystem;
  private lastNoiseAlert: AlertLevel = 'safe';
  private touch: TouchControls | null = null;
  private mode: GameMode = 'simulation';
  private graceSeconds = TEACH_GRACE_SECONDS;
  private alertFailSeconds = ALERT_FAIL_SECONDS;
  private wallBodies = new Map<string, Phaser.GameObjects.Rectangle>();
  private hiddenDoorMarkers = new Map<string, { x: number; y: number; pulse: Phaser.GameObjects.Arc }>();
  private tileRects = new Map<string, Phaser.GameObjects.Rectangle>();
  private battleMeta: GeneratedBattleMap | null = null;
  private battleSeed = 0;
  private pathMarkings: PathMarkingRenderer | null = null;
  private hazardSystem: HazardSystem | null = null;
  private oracleSystem: GuideOracleSystem | null = null;
  private codeDoor: CodeDoorSystem | null = null;
  private rainBattle: RainBattleSystem | null = null;
  private nailPuzzle: NailPuzzleSystem | null = null;
  private codePad: CodePadOverlay | null = null;
  private battleExitReady = false;
  private visualPreset!: VisualPreset;
  private lanWrongHintShown = false;
  private mazeTier: MazeTier | null = null;
  private mazeLevel = 1;
  private pauseMenu: PauseMenuOverlay | null = null;
  private menuBtn: Phaser.GameObjects.Text | null = null;
  private pauseActive = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: {
    mapId?: string;
    mode?: GameMode;
    seed?: number;
    mazeTier?: MazeTier;
    mazeLevel?: number;
  }): void {
    this.mode = data.mode ?? 'simulation';
    const mapId = data.mapId ?? 'ch1-1';
    this.visualPreset = getVisualPreset(mapId, this.mode);
    this.mazeTier = null;
    this.mazeLevel = 1;

    if (this.mode === 'battle' && mapId === 'b0-maze') {
      this.mazeTier = data.mazeTier ?? 'M';
      this.mazeLevel = data.mazeLevel ?? getMazeLevel(this.mazeTier);
      this.battleSeed = data.seed ?? computeMazeSeed(this.mazeTier, this.mazeLevel);
      const tierCfg = MAZE_TIER_CONFIG[this.mazeTier];
      const diff = mazeDifficulty(this.mazeLevel);
      this.visualPreset = {
        ...this.visualPreset,
        fogOpacity: Math.min(0.38, this.visualPreset.fogOpacity * diff.fogOpacityMul),
        fogRadius: {
          crawl: Math.round(this.visualPreset.fogRadius.crawl / diff.fogOpacityMul),
          crouch: Math.round(this.visualPreset.fogRadius.crouch / diff.fogOpacityMul),
          stand: Math.round(this.visualPreset.fogRadius.stand / diff.fogOpacityMul),
        },
      };
      this.battleMeta = generateClassicMazeMap(this.battleSeed, {
        tier: this.mazeTier,
        level: this.mazeLevel,
        width: tierCfg.width,
        height: tierCfg.height,
        timeLimitSec: tierCfg.timeLimitSec,
        seed: this.battleSeed,
      });
      this.mapData = this.battleMeta.map;
    } else if (this.mode === 'battle' && mapId === 'b1-1') {
      this.battleSeed = data.seed ?? Math.floor(Math.random() * 1_000_000_000);
      this.battleMeta = generateB1_1Map(this.battleSeed);
      this.mapData = this.battleMeta.map;
    } else if (this.mode === 'battle' && mapId === 'b1-2') {
      this.battleSeed = 0;
      this.battleMeta = generateB1_2Map();
      this.mapData = this.battleMeta.map;
    } else if (this.mode === 'battle' && mapId === 'b1-3') {
      this.battleSeed = 0;
      this.battleMeta = generateB1_3Map();
      this.mapData = this.battleMeta.map;
    } else {
      this.battleMeta = null;
      this.mapData = this.cache.json.get(`map-${mapId}`) as GameMapData;
    }

    if (this.mode === 'simulation') {
      this.graceSeconds = SIMULATION.graceSeconds;
      this.alertFailSeconds = SIMULATION.alertFailSeconds;
    } else {
      this.graceSeconds = TEACH_GRACE_SECONDS;
      this.alertFailSeconds = ALERT_FAIL_SECONDS;
    }
  }

  create(): void {
    this.resetState();
    this.renderMap();
    this.walls = this.physics.add.staticGroup();
    this.buildCollisions();
    this.spawnPlayer();
    this.initSystems();
    this.audio = new AudioSystem(this);
    this.atmosphere = new AtmosphereSystem(this, this.visualPreset);

    if (this.missionSystem.isDig) this.setupDigSites();
    if (this.missionSystem.isEscort) {
      this.setupEscort();
      this.setupExit();
    }
    if (this.missionSystem.isReach) {
      this.setupExit();
      this.setupHiddenDoors();
      this.setupDecoyLabels();
    }
    if (this.mode === 'battle' && this.battleMeta) {
      this.setupBattle();
    }
    if (this.mapData.sweep) {
      const sweepCfg = { ...this.mapData.sweep };
      if (this.mode === 'simulation') {
        sweepCfg.firstDelaySec = Math.round(sweepCfg.firstDelaySec * SIMULATION.sweepDelayMul);
      }
      this.sweep = new SweepSystem(this, { ...this.mapData, sweep: sweepCfg }, {
        onWarning: () => this.audio.playSweepWarning(),
        onStart: () => {
          this.audio.playSweepStart();
          this.hud.showToast('Xe tăng càn quét! Né hàng ! phía trên — bò trong hầm!', 3500);
        },
        onEnd: () => this.audio.playSweepEnd(),
      });
    }

    this.setupPatrols();
    this.setupTouch();
    this.setupMenuButton();
    this.pauseMenu = new PauseMenuOverlay(this);
    this.setupInput();
    this.playBriefing();
  }

  private setupTouch(): void {
    this.touch = new TouchControls(this, {
      onPosture: () => {
        if (this.tutorial?.isActive || this.briefingActive) return;
        this.player.cyclePosture();
        this.audio.playPosture();
        this.touch?.refreshPostureLabel();
      },
      onAction: () => this.tryInteract(),
      getPostureLabel: () => `⇅ ${POSTURE_TOUCH_LABEL[this.player.posture]}`,
    });
  }

  private tryInteract(): void {
    if (this.tutorial?.isActive || this.isDigging || this.missionEnded || this.briefingActive) return;

    if (this.codeDoor?.isNear(this.player.sprite.x, this.player.sprite.y)) {
      this.audio.playInteract();
      if (this.codePad?.shouldShow()) {
        this.codePad.show();
        this.hud.showToast('Chạm số trên bàn phím — mật mã 212.', 3500);
      } else {
        this.hud.showToast('Gõ 212 trên bàn phím (2 → 1 → 2). Sai hai lần = lính tới.', 4500);
      }
      return;
    }

    if (this.missionSystem.isEscort && this.companion?.state === 'waiting') {
      if (this.companion.isNearPlayer(this.player.sprite.x, this.player.sprite.y)) {
        this.companion.startFollowing();
        this.missionSystem.startEscort();
        this.audio.playInteract();
        this.hud.showToast('Đưa Bé Lan tới cửa hầm an toàn — tránh hàng ! phía trên', 4500);
      }
      return;
    }

    const hidden = this.getNearbyHiddenDoor();
    if (hidden) {
      this.openHiddenDoor(hidden.id);
      return;
    }

    const site = this.getNearbyDigSite();
    if (!site) return;
    if (this.player.posture === 'stand') {
      this.hud.showToast('Đổi tư thế (Cúi/Bò) rồi nhấn E hoặc nút E.');
      return;
    }
    this.startDigging(site);
  }

  private playBriefing(): void {
    let lines: DialogueLine[] = [];
    if (this.mode === 'battle') {
      const playDlg = this.cache.json.get('play-dialogue') as Record<
        string,
        DialogueLine[] | { briefing?: DialogueLine[] }
      >;
      const entry = playDlg[this.mapData.id];
      if (entry && !Array.isArray(entry)) {
        lines = entry.briefing ?? [];
      }
    } else {
      const allDialogue = this.cache.json.get('dialogue') as Record<string, DialogueLine[]>;
      lines = allDialogue[this.mapData.id] ?? [];
    }
    MissionBriefing.play(this, lines, () => {
      this.briefingActive = false;
      this.beginAfterBriefing();
    });
  }

  private beginAfterBriefing(): void {
    if (this.mapData.skipTutorial || this.mode === 'battle') {
      this.tutorialDone = true;
      this.missionStartTime = this.time.now;
      this.showMissionIntro();
      if (this.mode === 'battle' && this.companion) {
        this.companion.startFollowing();
      }
    } else {
      this.tutorial = new TutorialOverlay(this, () => {
        this.tutorialDone = true;
        this.missionStartTime = this.time.now;
        this.activatePatrols();
        this.hud.showToast('Đi sang phải → ô vàng → Shift (cúi) → E đào. Bắt đầu!', 4000);
      });
    }
  }

  update(_time: number, delta: number): void {
    if (!this.player || this.missionEnded || this.briefingActive || this.tutorial?.isActive) return;

    if (this.pauseActive) {
      this.player.sprite.setVelocity(0, 0);
      this.player.setTouchVector(0, 0);
      return;
    }

    if (!this.isDigging) this.player.update(delta);
    else this.player.sprite.setVelocity(0, 0);

    if (this.touch) {
      this.player.setTouchVector(this.touch.vector.x, this.touch.vector.y);
    }

    const timeLeft = this.getTimeLimitSec()
      ? Math.max(0, this.getTimeLimitSec()! - (this.time.now - this.missionStartTime) / 1000)
      : undefined;

    const snapshot = this.tension.update(delta, this.digsCompleted, this.noiseSystem.alertLevel, timeLeft);
    this.digNoiseMul = snapshot.digNoiseMul;
    if (snapshot.tip && !this.missionSystem.isEscort) this.hud.showToast(snapshot.tip, 3500);

    this.noiseSystem.update(this.player.posture, this.player.isMoving, delta, this.isDigging);
    if (this.missionSystem.escortActive && this.player.posture === 'stand' && this.player.isMoving) {
      this.noiseSystem.addImpulse((delta / 1000) * 4);
    }
    this.noisePeak = Math.max(this.noisePeak, this.noiseSystem.level);
    if (this.noiseSystem.alertLevel !== this.lastNoiseAlert && this.noiseSystem.alertLevel !== 'safe') {
      this.audio.playAlert(this.noiseSystem.alertLevel);
    }
    this.lastNoiseAlert = this.noiseSystem.alertLevel;

    if (this.player.isMoving && !this.isDigging) {
      this.audio.playFootstep(this.time.now);
    }

    this.staminaSystem.update(this.player.isMoving, this.player.posture, this.isDigging, delta);
    this.fogSystem.update(this.player.posture, !this.tutorialDone);

    const alertForAtmo = this.patrolsActive ? this.noiseSystem.alertLevel : 'safe';
    this.atmosphere.update(
      this.player.sprite.x,
      this.player.sprite.y,
      snapshot.screenPulse,
      alertForAtmo,
      this.noiseSystem.level,
      this.player.isMoving,
      this.time.now
    );

    this.companion?.update(this.player.sprite.x, this.player.sprite.y, delta);
    if (this.companion && this.sweep?.isActive) {
      this.companion.setScared(true);
    } else {
      this.companion?.setScared(false);
    }
    this.sweep?.tick(delta);
    this.checkSweepDanger();
    this.checkEscortWin();
    this.checkReachWin();
    this.checkBattleWin();

    if (this.mode === 'battle') {
      this.hazardSystem?.update(this.player.sprite.x, this.player.sprite.y);
      if (this.rainBattle) {
        const elapsed = (this.time.now - this.missionStartTime) / 1000;
        this.rainBattle.update(
          elapsed,
          this.player.sprite.x,
          this.player.sprite.y,
          this.player.posture,
          this.noiseSystem.level,
          (tx, ty) => this.getTile(tx, ty)
        );
      }
      this.nailPuzzle?.update(this.player.sprite.x, this.player.sprite.y);
      this.checkLanWrongHint();
      this.updateCodePadVisibility();
    }

    this.updateObjectivePointer();
    this.updateInteractHint();
    this.updateEnemies(delta, timeLeft, snapshot);
    this.updateHud(timeLeft, snapshot.timerUrgent);

    if (timeLeft !== undefined && timeLeft <= 0) {
      let msg = 'Hết thời gian — thử lại và đi chậm hơn.';
      if (this.missionSystem.isEscort) msg = 'Hết thời gian — đưa Bé Lan tới cửa hầm an toàn.';
      else if (this.missionSystem.isDig) msg = 'Hết thời gian — đào đủ 3 ô vàng (Shift + E).';
      else if (this.missionSystem.isReach) msg = 'Hết thời gian — tìm cửa ngụy trang (ký hiệu lá) rồi thoát.';
      this.finishMission(false, msg);
    }
  }

  private showMissionIntro(): void {
    this.hud.showToast(this.mapData.objective.description, 5000);
    if (this.mapData.id === 'ch1-2') {
      this.time.delayedCall(1200, () =>
        this.hud.showToast('Quân có thể càn quét hàng ! phía trên — đi trong hầm tối.', 4500)
      );
    }
    if (this.mapData.id === 'ch1-3') {
      this.time.delayedCall(800, () =>
        this.hud.showToast('Tìm ký hiệu lá khô trên nền đất — đó là cửa ngụy trang.', 5000)
      );
    }
    if (this.mode === 'battle') {
      if (this.mapData.id === 'b0-maze') {
        const tierLabel = this.mazeTier ? MAZE_TIER_CONFIG[this.mazeTier].label : '';
        this.time.delayedCall(600, () =>
          this.hud.showToast(
            `Level ${this.mazeLevel} · ${tierLabel} — đi ngang dọc, tìm vùng xanh (bờ kia).`,
            5500
          )
        );
        if (this.mazeLevel >= 5) {
          this.time.delayedCall(3200, () =>
            this.hud.showToast('Level cao — fog dày hơn, ngõ cụt nguy hiểm hơn.', 4500)
          );
        }
      } else {
        this.time.delayedCall(600, () =>
          this.hud.showToast('||| = đường sống · || = mồi · R / Lan = chỉ một lần', 5500)
        );
        if (this.mapData.id === 'b1-2') {
          this.time.delayedCall(2800, () =>
            this.hud.showToast('Bản đồ cố định — nhánh giữa luôn là đường sống.', 4500)
          );
          const rainLines = (
            this.cache.json.get('play-dialogue') as Record<string, { rain_start?: DialogueLine[] }>
          )['b1-2']?.rain_start;
          if (rainLines?.[0]) {
            this.time.delayedCall(4500, () => this.hud.showToast(rainLines[0].text, 4000));
          }
        } else if (this.mapData.id === 'b1-3') {
          this.time.delayedCall(2800, () =>
            this.hud.showToast('Lan sợ có thể chỉ sai — chỉ tin ||| trên tường.', 5000)
          );
        } else {
          this.time.delayedCall(3200, () =>
            this.hud.showToast('Sau cửa mã 212: về giữa hầm nếu cần, rồi bò tới hatch.', 5000)
          );
        }
      }
    }
  }

  private getTimeLimitSec(): number | undefined {
    if (!this.mapData.timeLimit) return undefined;
    if (this.mode === 'simulation') {
      return Math.round(this.mapData.timeLimit * SIMULATION.timeLimitMul);
    }
    return this.mapData.timeLimit;
  }

  private resetState(): void {
    this.missionStartTime = this.time.now;
    this.noisePeak = 0;
    this.isDigging = false;
    this.missionEnded = false;
    this.alertHold = 0;
    this.detectedHold = 0;
    this.digNoiseMul = 1;
    this.digsCompleted = 0;
    this.patrolsActive = false;
    this.tutorialDone = false;
    this.tutorial = null;
    this.companion = null;
    this.sweep = null;
    this.exitMarker = null;
    this.briefingActive = true;
    this.lastNoiseAlert = 'safe';
    this.enemies = [];
    this.delayedPatrols = [];
    this.digSites.clear();
    this.digPulses.clear();
    this.wallBodies.clear();
    this.hiddenDoorMarkers.clear();
    this.tileRects.clear();
    this.battleExitReady = false;
    this.pathMarkings?.destroy();
    this.pathMarkings = null;
    this.hazardSystem?.destroy();
    this.hazardSystem = null;
    this.oracleSystem?.destroy();
    this.oracleSystem = null;
    this.codeDoor?.destroy();
    this.codeDoor = null;
    this.rainBattle?.destroy();
    this.rainBattle = null;
    this.nailPuzzle?.destroy();
    this.nailPuzzle = null;
    this.codePad?.destroy();
    this.codePad = null;
    this.lanWrongHintShown = false;
    this.pauseActive = false;
    this.pauseMenu?.hide();
    this.menuBtn?.destroy();
    this.menuBtn = null;
    this.events.off('dig-complete');
  }

  private setupBattle(): void {
    if (!this.battleMeta) return;

    this.setupExit();
    this.pathMarkings = new PathMarkingRenderer(this, this.battleMeta.markings);
    this.hazardSystem = new HazardSystem(this, this.battleMeta.hazards, (msg) => this.finishMission(false, msg));
    this.setupDecoyLabels();

    const npc = this.mapData.objects.find((o) => o.type === 'guide_npc');
    if (npc) {
      this.companion = new EscortCompanion(
        this,
        npc.x,
        npc.y,
        String(npc.properties?.name ?? 'Bé Lan')
      );
      this.physics.add.collider(this.companion.sprite, this.walls);
    }

    const door = this.mapData.objects.find((o) => o.type === 'code_door');
    if (door) {
      this.codeDoor = new CodeDoorSystem(
        this,
        door.x,
        door.y,
        this.battleMeta.codeAnswer,
        () => ({ x: this.player.sprite.x, y: this.player.sprite.y }),
        () => {
          this.battleExitReady = true;
          this.audio.playInteract();
          this.codePad?.hide();
          const onSideBranch = door.y !== 7;
          this.hud.showToast(
            onSideBranch
              ? 'Cửa mở — lùi về hành lang giữa, bò (Shift) tới hatch xanh.'
              : 'Cửa mở — bò (Shift) qua hành lang hẹp tới hatch xanh.',
            5000
          );
        },
        (msg) => this.finishMission(false, msg),
        (text) => this.codePad?.setDisplay(text)
      );
      this.codePad = new CodePadOverlay(
        this,
        (d) => this.codeDoor?.submitDigit(d),
        () => this.codeDoor?.clearInput(),
        () => this.codeDoor?.backspace()
      );
    }

    if (this.battleMeta.mazeMode) {
      this.battleExitReady = true;
    } else if (!door && !this.battleMeta.nailSequence?.length) {
      this.battleExitReady = true;
    }

    const playDlg = this.cache.json.get('play-dialogue') as Record<string, DialogueLine[] | Record<string, DialogueLine[]>>;
    if (this.companion) {
      this.oracleSystem = new GuideOracleSystem(
        this,
        this.companion,
        this.battleMeta,
        this.pathMarkings,
        playDlg,
        (msg) => this.hud.showToast(msg, 3500)
      );
      this.oracleSystem.createUi();
    }

    const rainObj = this.mapData.objects.find((o) => o.type === 'rain_pressure');
    if (rainObj) {
      const collapseSec = Number(rainObj.properties?.collapseAfterSec ?? 300);
      this.rainBattle = new RainBattleSystem(
        this,
        collapseSec,
        (msg) => this.finishMission(false, msg),
        (msg) => this.hud.showToast(msg, 3500)
      );
    }

    if (this.battleMeta.nailSequence?.length) {
      this.nailPuzzle = new NailPuzzleSystem(
        this,
        this.battleMeta.nailSequence,
        () => {
          this.battleExitReady = true;
          this.hud.showToast('Vòng đinh xong — bò tới hatch xanh.', 4000);
        },
        (msg) => this.hud.showToast(msg, 3500)
      );
    }
  }

  private checkLanWrongHint(): void {
    if (this.lanWrongHintShown || this.mapData.id !== 'b1-3') return;
    const hub = this.mapData.objects.find((o) => o.type === 'fork_hub');
    if (!hub) return;
    const px = this.player.sprite.x / TILE_SIZE;
    if (px >= hub.x - 0.5 && px <= hub.x + 2) {
      this.lanWrongHintShown = true;
      const dlg = (
        this.cache.json.get('play-dialogue') as Record<string, { lan_wrong?: DialogueLine[] }>
      )['b1-3']?.lan_wrong;
      if (dlg?.[0]) this.hud.showToast(`Bé Lan: "${dlg[0].text}"`, 4000);
      this.time.delayedCall(2200, () => {
        if (dlg?.[1]) this.hud.showToast(dlg[1].text, 4000);
      });
    }
  }

  private checkBattleWin(): void {
    if (this.mode !== 'battle' || !this.exitMarker || !this.battleExitReady) return;
    const { x: px, y: py } = this.player.sprite;
    const atExit =
      Phaser.Math.Distance.Between(px, py, this.exitMarker.x, this.exitMarker.y) < TILE_SIZE * 0.95;
    if (atExit) {
      this.pointer.hide();
      const winMsg =
        this.mapData.id === 'b0-maze'
          ? 'Ra tới bờ kia — mê cung đã mở lối.'
          : 'Đã thoát hatch — đêm nay sống.';
      this.hud.showToast(winMsg, 2500);
      this.time.delayedCall(600, () => this.finishMission(true));
    }
  }

  private updateCodePadVisibility(): void {
    if (!this.codePad || !this.codeDoor || this.codeDoor.isOpen) return;
    const near = this.codeDoor.isNear(this.player.sprite.x, this.player.sprite.y);
    if (near && this.codePad.shouldShow()) {
      this.codePad.show();
    } else if (this.codePad.isVisible()) {
      this.codePad.hide();
      this.codeDoor.clearInput();
    }
  }

  private spawnPlayer(): void {
    const px = this.mapData.spawn.x * TILE_SIZE + TILE_SIZE / 2;
    const py = this.mapData.spawn.y * TILE_SIZE + TILE_SIZE / 2;
    this.player = new Player(this, px, py);

    this.physics.add.collider(this.player.sprite, this.walls);
    const w = this.mapData.width * TILE_SIZE;
    const h = this.mapData.height * TILE_SIZE;
    this.physics.world.setBounds(0, 0, w, h);
    this.cameras.main.setBounds(0, 0, w, h);

    const touchUi = this.sys.game.device.input.touch || this.scale.width < 960;
    const zoom = this.mazeTier ? MAZE_TIER_CONFIG[this.mazeTier].cameraZoom : CAMERA_ZOOM;
    this.cameras.main.setZoom(zoom);
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12);
    this.cameras.main.setFollowOffset(0, getCameraFollowOffset(touchUi));
    this.cameras.main.setBackgroundColor(COLORS.bg);
  }

  private initSystems(): void {
    this.noiseSystem = new NoiseSystem();
    this.staminaSystem = new StaminaSystem();
    this.fogSystem = new FogSystem(this, this.player.sprite, this.visualPreset);
    this.missionSystem = new MissionSystem(this.mapData.objective);
    this.tension = new TensionDirector();
    this.hud = new HUD(this);
    this.pointer = new ObjectivePointer(this);
    this.controlBar = new ControlBar(this);

    this.interactHint = this.add
      .text(0, 0, '', {
        ...textStyle('bodySm', {
          color: '#ffe08a',
          backgroundColor: '#000000bb',
          padding: { x: 8, y: 5 },
          fontStyle: 'bold',
        }),
      })
      .setOrigin(0.5, 1)
      .setDepth(90)
      .setVisible(false);

    this.player.bindMap(
      (tx, ty) => this.getTile(tx, ty),
      () => this.hud.showToast('Chỗ hẹp — nhấn Shift để cúi hoặc bò.')
    );

    this.events.on('dig-complete', (siteId: string) => this.onDigComplete(siteId));
  }

  private setupEscort(): void {
    const npc = this.mapData.objects.find((o) => o.type === 'escort_npc');
    if (!npc) return;
    this.companion = new EscortCompanion(
      this,
      npc.x,
      npc.y,
      String(npc.properties?.name ?? 'Bé Lan')
    );
    this.physics.add.collider(this.companion.sprite, this.walls);
  }

  private setupExit(): void {
    const exit = this.mapData.exit ?? this.mapData.objects.find((o) => o.type === 'exit');
    if (!exit) return;
    const cx = exit.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = exit.y * TILE_SIZE + TILE_SIZE / 2;
    const glow = this.add.circle(cx, cy, 22, COLORS.surfaceBright, 0.35).setDepth(24);
    this.tweens.add({ targets: glow, scale: 1.8, alpha: 0.12, duration: 900, repeat: -1, yoyo: true });
    const marker = this.add.circle(cx, cy, 14, COLORS.surface, 0.75).setDepth(25);
    this.tweens.add({ targets: marker, scale: 1.7, alpha: 0.25, duration: 800, repeat: -1, yoyo: true });
    this.exitMarker = { x: cx, y: cy };
  }

  private checkSweepDanger(): void {
    if (!this.sweep?.isActive) return;
    const probe = (x: number, y: number) =>
      this.sweep!.isOnSurface(x, y, (tx, ty) => this.getTile(tx, ty));

    const { x: px, y: py } = this.player.sprite;
    if (probe(px, py)) {
      this.finishMission(false, 'Bị càn quét trên mặt đất! Luôn ở hành lang tối phía dưới.');
      return;
    }
    if (this.companion && probe(this.companion.sprite.x, this.companion.sprite.y)) {
      this.finishMission(false, 'Bé Lan bị lộ trên mặt đất trong càn quét!');
    }
  }

  private checkEscortWin(): void {
    if (!this.companion || !this.exitMarker || !this.missionSystem.escortActive) return;
    const { x: px, y: py } = this.player.sprite;
    const atExit =
      Phaser.Math.Distance.Between(px, py, this.exitMarker.x, this.exitMarker.y) < TILE_SIZE * 0.95;
    const lanAtExit = this.companion.isNearPoint(this.exitMarker.x, this.exitMarker.y, TILE_SIZE * 1.3);
    if (atExit && lanAtExit) {
      this.companion.markSafe();
      this.missionSystem.completeEscort();
      this.pointer.hide();
      this.hud.showToast('Bé Lan đã vào hầm an toàn!', 2500);
      this.time.delayedCall(600, () => this.finishMission(true));
    }
  }

  private checkReachWin(): void {
    if (!this.missionSystem.isReach || !this.exitMarker || !this.missionSystem.doorIsOpen) return;
    const { x: px, y: py } = this.player.sprite;
    const atExit =
      Phaser.Math.Distance.Between(px, py, this.exitMarker.x, this.exitMarker.y) < TILE_SIZE * 0.95;
    if (atExit) {
      this.missionSystem.completeReach();
      this.pointer.hide();
      this.hud.showToast('Đã thoát qua cửa hầm ngụy trang!', 2500);
      this.time.delayedCall(600, () => this.finishMission(true));
    }
  }

  private setupHiddenDoors(): void {
    for (const obj of this.mapData.objects) {
      if (obj.type !== 'hidden_door') continue;
      const cx = obj.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = obj.y * TILE_SIZE + TILE_SIZE / 2;
      const pulse = this.add.circle(cx, cy, 12, 0x8a9a50, 0.4).setDepth(26);
      this.tweens.add({ targets: pulse, scale: 1.5, alpha: 0.1, duration: 1100, repeat: -1, yoyo: true });
      this.add
        .text(cx, cy, '🍂', { fontSize: '14px' })
        .setOrigin(0.5)
        .setDepth(27)
        .setAlpha(0.85);
      this.hiddenDoorMarkers.set(obj.id, { x: obj.x, y: obj.y, pulse });
    }
  }

  private setupDecoyLabels(): void {
    for (const obj of this.mapData.objects) {
      if (obj.type !== 'decoy') continue;
      const cx = obj.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = obj.y * TILE_SIZE + TILE_SIZE / 2;
      this.add
        .text(cx, cy, String(obj.properties?.label ?? ''), {
          ...textStyle('caption', { color: '#6a5a48', fontStyle: 'italic' }),
        })
        .setOrigin(0.5)
        .setDepth(20)
        .setAlpha(0.7);
    }
  }

  private openHiddenDoor(doorId: string): void {
    if (this.missionSystem.doorIsOpen) return;
    this.missionSystem.openSecretDoor();
    this.audio.playInteract();
    this.cameras.main.shake(150, 0.004);

    const marker = this.hiddenDoorMarkers.get(doorId);
    marker?.pulse.destroy();

    for (const block of this.mapData.doorBlocks ?? []) {
      const key = `${block.x},${block.y}`;
      const body = this.wallBodies.get(key);
      if (body) {
        this.walls.remove(body, true, true);
        this.wallBodies.delete(key);
      }
      const tile = this.tileRects.get(key);
      if (tile) {
        tile.setFillStyle(COLORS.floor);
        tile.setStrokeStyle(0);
      }
      if (this.mapData.tiles[block.y]?.[block.x]) {
        this.mapData.tiles[block.y][block.x] = 'FLOOR';
      }
    }

    this.hud.showToast('Cửa ngụy trang đã mở — đi tới lối thoát phía trước.', 4000);
  }

  private getNearbyHiddenDoor(): { id: string } | null {
    if (this.missionSystem.doorIsOpen) return null;
    const { x: px, y: py } = this.player.sprite;
    for (const obj of this.mapData.objects) {
      if (obj.type !== 'hidden_door') continue;
      const ox = obj.x * TILE_SIZE + TILE_SIZE / 2;
      const oy = obj.y * TILE_SIZE + TILE_SIZE / 2;
      if (Phaser.Math.Distance.Between(px, py, ox, oy) < TILE_SIZE * 0.95) {
        return { id: obj.id };
      }
    }
    return null;
  }

  private onDigComplete(siteId: string): void {
    this.missionSystem.onDigComplete(siteId);
    this.digsCompleted++;
    this.digSites.get(siteId)?.setFillStyle(COLORS.floor).setStrokeStyle(0);
    this.digPulses.get(siteId)?.destroy();
    this.digPulses.delete(siteId);
    this.cameras.main.shake(100, 0.003);

    const beat = this.tension.onDig(this.digsCompleted);
    if (beat) this.hud.showToast(beat, 2500);

    if (this.missionSystem.isComplete()) {
      this.pointer.hide();
      this.time.delayedCall(500, () => this.finishMission(true));
    }
  }

  private updateObjectivePointer(): void {
    if (this.mode === 'battle') {
      if (!this.battleExitReady) {
        const door = this.mapData.objects.find((o) => o.type === 'code_door');
        if (door) {
          const ox = door.x * TILE_SIZE + TILE_SIZE / 2;
          const oy = door.y * TILE_SIZE + TILE_SIZE / 2;
          this.pointer.pointTo(this.player.sprite.x, this.player.sprite.y, ox, oy, '→ Cửa mã');
          return;
        }
        const nailNext = this.nailPuzzle?.nextTarget;
        if (nailNext) {
          const ox = nailNext.x * TILE_SIZE + TILE_SIZE / 2;
          const oy = nailNext.y * TILE_SIZE + TILE_SIZE / 2;
          this.pointer.pointTo(this.player.sprite.x, this.player.sprite.y, ox, oy, '→ Đinh ↙');
          return;
        }
        const forkMark = this.battleMeta?.markings.find((m) => m.forkId === 'fork1' && m.correct);
        if (forkMark && this.mapData.id === 'b1-3') {
          const ox = forkMark.x * TILE_SIZE + TILE_SIZE / 2;
          const oy = forkMark.y * TILE_SIZE + TILE_SIZE / 2;
          this.pointer.pointTo(this.player.sprite.x, this.player.sprite.y, ox, oy, '→ ||| phải');
          return;
        }
        this.pointer.hide();
        return;
      }
      if (this.exitMarker) {
        const door = this.mapData.objects.find((o) => o.type === 'code_door');
        const label =
          this.mapData.id === 'b0-maze'
            ? '→ Bờ kia'
            : door && door.y !== 7
              ? '→ Hatch (giữa)'
              : '→ Hatch (bò)';
        this.pointer.pointTo(
          this.player.sprite.x,
          this.player.sprite.y,
          this.exitMarker.x,
          this.exitMarker.y,
          label
        );
      }
      return;
    }

    if (this.missionSystem.isReach) {
      if (!this.missionSystem.doorIsOpen) {
        const door = this.mapData.objects.find((o) => o.type === 'hidden_door');
        if (door) {
          const ox = door.x * TILE_SIZE + TILE_SIZE / 2;
          const oy = door.y * TILE_SIZE + TILE_SIZE / 2;
          this.pointer.pointTo(this.player.sprite.x, this.player.sprite.y, ox, oy, '→ Cửa ngụy trang');
        }
        return;
      }
      if (this.exitMarker) {
        this.pointer.pointTo(
          this.player.sprite.x,
          this.player.sprite.y,
          this.exitMarker.x,
          this.exitMarker.y,
          '→ Lối thoát'
        );
      }
      return;
    }

    if (this.missionSystem.isEscort) {
      if (this.missionSystem.escortActive && this.exitMarker) {
        this.pointer.pointTo(
          this.player.sprite.x,
          this.player.sprite.y,
          this.exitMarker.x,
          this.exitMarker.y,
          '→ Cửa hầm'
        );
        return;
      }
      const npc = this.mapData.objects.find((o) => o.type === 'escort_npc');
      if (npc && this.companion?.state === 'waiting') {
        const ox = npc.x * TILE_SIZE + TILE_SIZE / 2;
        const oy = npc.y * TILE_SIZE + TILE_SIZE / 2;
        this.pointer.pointTo(this.player.sprite.x, this.player.sprite.y, ox, oy, '→ Bé Lan');
      } else {
        this.pointer.hide();
      }
      return;
    }

    const next = this.getNextDigSite();
    if (!next) {
      this.pointer.hide();
      return;
    }
    const ox = next.x * TILE_SIZE + TILE_SIZE / 2;
    const oy = next.y * TILE_SIZE + TILE_SIZE / 2;
    this.pointer.pointTo(this.player.sprite.x, this.player.sprite.y, ox, oy, `→ ${next.label}`);
  }

  private getNextDigSite(): { x: number; y: number; label: string } | null {
    for (const obj of this.mapData.objects) {
      if (obj.type !== 'dig_site' || this.missionSystem.isDigged(obj.id)) continue;
      if (obj.properties?.required === false) continue;
      return {
        x: obj.x,
        y: obj.y,
        label: String(obj.properties?.label ?? 'ĐÀO'),
      };
    }
    return null;
  }

  private updateInteractHint(): void {
    if (this.missionSystem.isReach && !this.missionSystem.doorIsOpen) {
      const door = this.getNearbyHiddenDoor();
      if (door) {
        this.interactHint
          .setText('[ E ] Mở cửa ngụy trang')
          .setPosition(this.player.sprite.x, this.player.sprite.y - 28)
          .setVisible(true);
        return;
      }
    }
    if (this.codeDoor?.isNear(this.player.sprite.x, this.player.sprite.y)) {
      const padHint = this.codePad?.shouldShow() ? 'bàn phím số' : 'gõ 212';
      this.interactHint
        .setText(`[ E ] Cửa mã · ${padHint}`)
        .setPosition(this.player.sprite.x, this.player.sprite.y - 28)
        .setVisible(true);
      return;
    }
    if (this.missionSystem.isEscort && this.companion?.state === 'waiting') {
      const near = this.companion.isNearPlayer(this.player.sprite.x, this.player.sprite.y);
      if (near) {
        this.interactHint
          .setText('[ E ] Gặp Bé Lan')
          .setPosition(this.player.sprite.x, this.player.sprite.y - 28)
          .setVisible(true);
        return;
      }
    }
    const site = this.getNearbyDigSite();
    if (!site || this.isDigging) {
      this.interactHint.setVisible(false);
      return;
    }
    const need = this.player.posture === 'stand';
    this.interactHint
      .setText(need ? 'Shift → cúi/bò, rồi E' : '[ E ] ĐÀO')
      .setPosition(this.player.sprite.x, this.player.sprite.y - 28)
      .setVisible(true);
  }

  private updateEnemies(
    delta: number,
    _timeLeft: number | undefined,
    snapshot: ReturnType<TensionDirector['update']>
  ): void {
    if (!this.patrolsActive) return;

    const elapsed = (this.time.now - this.missionStartTime) / 1000;
    const inGrace = elapsed < this.graceSeconds;
    const onSurface = this.player.isOnSurface((tx, ty) => this.getTile(tx, ty));
    const sense = {
      noiseLevel: this.noiseSystem.level,
      alertLevel: this.noiseSystem.alertLevel,
      playerX: this.player.sprite.x,
      playerY: this.player.sprite.y,
      playerOnSurface: onSurface,
    };

    for (const enemy of this.enemies) {
      enemy.setSpeedMul(snapshot.patrolSpeedMul);
      enemy.update(delta, sense);
      if (!inGrace && onSurface && enemy.isDetectingPlayer(sense)) {
        this.detectedHold += delta / 1000;
        if (this.detectedHold >= 0.5) {
          this.finishMission(
            false,
            'Bạn bước lên mặt đất và bị phát hiện! Ở hành lang nâu (dưới đất) là an toàn.'
          );
          return;
        }
      }
    }

    if (!inGrace && this.noiseSystem.alertLevel === 'alert') {
      this.alertHold += delta / 1000;
      if (this.alertHold >= this.alertFailSeconds) {
        this.finishMission(false, 'Ồn quá lớn! Giữ Shift ở tư thế Bò khi di chuyển và đào.');
        return;
      }
    } else {
      this.alertHold = Math.max(0, this.alertHold - (delta / 1000) * 2);
      this.detectedHold = Math.max(0, this.detectedHold - delta / 1000);
    }
  }

  private updateHud(timeLeft?: number, urgent?: boolean): void {
    this.hud.update({
      objective: this.mapData.objective.description,
      noise: this.noiseSystem.level,
      stamina: this.staminaSystem.level,
      progress: this.missionSystem.progressText,
      posture: this.player.posture,
      alertLevel: this.patrolsActive ? this.noiseSystem.alertLevel : 'safe',
      timeLeft,
      urgent,
    });
  }

  private getTile(tx: number, ty: number): TileType | null {
    const { tiles } = this.mapData;
    if (ty < 0 || tx < 0 || ty >= tiles.length || tx >= tiles[0].length) return null;
    return tiles[ty][tx];
  }

  private renderMap(): void {
    const { tiles } = this.mapData;
    for (let y = 0; y < tiles.length; y++) {
      for (let x = 0; x < tiles[y].length; x++) {
        const tile = tiles[y][x];
        let color = COLORS.floor;
        if (tile === 'WALL') color = COLORS.wall;
        else if (tile === 'SURFACE') color = COLORS.surfaceBright;
        else if (tile === 'NARROW') color = COLORS.narrow;
        else if (tile === 'DIG_TARGET') color = COLORS.digTarget;
        else if (tile === 'INTERACT') color = 0x68a858;
        else if ((x + y) % 4 === 0) color = COLORS.floorAlt;
        else if ((x * 3 + y) % 7 === 0) color = 0xa86848;

        const rect = this.add.rectangle(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE, color).setOrigin(0);
        this.tileRects.set(`${x},${y}`, rect);

        if (tile === 'SURFACE') {
          this.add
            .text(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, '☀', {
              ...textStyle('bodySm', { color: '#fff8e0', fontStyle: 'bold' }),
            })
            .setOrigin(0.5)
            .setAlpha(0.9);
        }
        if (tile === 'WALL') rect.setStrokeStyle(1, COLORS.wallStroke);
        else rect.setStrokeStyle(1, 0x000000, 0.08);
      }
    }
  }

  private buildCollisions(): void {
    const { tiles } = this.mapData;
    for (let y = 0; y < tiles.length; y++) {
      for (let x = 0; x < tiles[y].length; x++) {
        if (tiles[y][x] === 'WALL') {
          const b = this.add.rectangle(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE, TILE_SIZE);
          this.walls.add(b);
          this.wallBodies.set(`${x},${y}`, b);
        }
      }
    }
  }

  private setupDigSites(): void {
    for (const obj of this.mapData.objects) {
      if (obj.type !== 'dig_site') continue;
      const cx = obj.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = obj.y * TILE_SIZE + TILE_SIZE / 2;

      const rect = this.add
        .rectangle(cx, cy, TILE_SIZE - 2, TILE_SIZE - 2, COLORS.digTarget, 1)
        .setStrokeStyle(3, 0xffe08a)
        .setDepth(25);
      this.digSites.set(obj.id, rect);

      const pulse = this.add.circle(cx, cy, 14, 0xffe08a, 0.35).setDepth(24);
      this.tweens.add({ targets: pulse, scale: 1.8, alpha: 0, duration: 900, repeat: -1 });
      this.digPulses.set(obj.id, pulse);
    }
  }

  private setupPatrols(): void {
    for (const obj of this.mapData.objects) {
      if (obj.type !== 'patrol') continue;
      const path = this.parsePath(String(obj.properties?.path ?? ''));
      const enemy = new Enemy(this, obj.x, obj.y, 'patrol', path.length ? path : [{ x: obj.x, y: obj.y }]);
      enemy.sprite.setVisible(false);
      enemy.sprite.setActive(false);

      if (obj.properties?.delayUntilTutorial) {
        this.delayedPatrols.push({ enemy, obj });
      } else {
        enemy.sprite.setVisible(true).setActive(true);
        this.enemies.push(enemy);
      }
    }
  }

  private activatePatrols(): void {
    this.patrolsActive = true;
    for (const { enemy } of this.delayedPatrols) {
      enemy.sprite.setVisible(true).setActive(true);
      this.enemies.push(enemy);
    }
    this.delayedPatrols = [];
    this.hud.showToast('Địch bắt đầu tuần tra trên mặt đất (hàng ! phía trên).', 3500);
  }

  private parsePath(raw: string): MapPosition[] {
    if (!raw.trim()) return [];
    return raw.split(';').map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return { x, y };
    });
  }

  private setupMenuButton(): void {
    const x = GAME_WIDTH - 14;
    const y = 58;
    this.menuBtn = this.add
      .text(x, y, t('common.menu'), {
        ...textStyle('bodySm', {
          color: '#fff8f0',
          backgroundColor: '#5a4030',
          padding: { x: 12, y: 8 },
          fontStyle: 'bold',
        }),
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(210)
      .setInteractive({ useHandCursor: true });

    this.menuBtn.on('pointerover', () => this.menuBtn?.setBackgroundColor('#6a5040'));
    this.menuBtn.on('pointerout', () => this.menuBtn?.setBackgroundColor('#5a4030'));
    this.menuBtn.on('pointerdown', () => this.requestPauseMenu());
  }

  private requestPauseMenu(): void {
    if (this.missionEnded || this.briefingActive || this.tutorial?.isActive || this.pauseMenu?.isVisible()) {
      return;
    }
    this.pauseActive = true;
    this.player.sprite.setVelocity(0, 0);
    this.player.setTouchVector(0, 0);

    const mazeMsg =
      this.mapData.id === 'b0-maze' ? t('pause.msg.maze') : t('pause.msg.level');

    this.pauseMenu?.show({
      title: t('pause.title'),
      message: mazeMsg,
      onResume: () => {
        this.pauseActive = false;
      },
      onQuit: () => {
        this.pauseActive = false;
        this.quitToMenu();
      },
    });
  }

  private quitToMenu(): void {
    this.player.sprite.setVelocity(0, 0);
    const target = this.mode === 'battle' ? 'BattleMenuScene' : 'SimulationMenuScene';
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.time.delayedCall(250, () => this.scene.start(target));
  }

  private setupInput(): void {
    this.input.keyboard?.on('keydown-SHIFT', () => {
      if (!this.tutorial?.isActive && !this.briefingActive && !this.pauseActive) {
        this.player.cyclePosture();
        this.audio.playPosture();
        this.touch?.refreshPostureLabel();
      }
    });
    this.input.keyboard?.on('keydown-E', () => {
      if (!this.pauseActive) this.tryInteract();
    });
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.pauseMenu?.isVisible()) {
        this.pauseMenu.hide();
        this.pauseActive = false;
        return;
      }
      this.requestPauseMenu();
    });
  }

  private getNearbyDigSite(): { id: string; obj: Phaser.GameObjects.Rectangle; label: string } | null {
    const { x: px, y: py } = this.player.sprite;
    for (const obj of this.mapData.objects) {
      if (obj.type !== 'dig_site' || this.missionSystem.isDigged(obj.id)) continue;
      const ox = obj.x * TILE_SIZE + TILE_SIZE / 2;
      const oy = obj.y * TILE_SIZE + TILE_SIZE / 2;
      if (Phaser.Math.Distance.Between(px, py, ox, oy) < TILE_SIZE * 0.95) {
        const rect = this.digSites.get(obj.id);
        if (rect) {
          return { id: obj.id, obj: rect, label: String(obj.properties?.label ?? obj.id) };
        }
      }
    }
    return null;
  }

  private startDigging(site: { id: string; obj: Phaser.GameObjects.Rectangle; label: string }): void {
    if (this.staminaSystem.level < 10) {
      this.hud.showToast('Mệt — đứng yên vài giây.');
      return;
    }
    this.isDigging = true;
    this.player.sprite.setVelocity(0, 0);
    this.controlBar.setContext('Đang đào… giữ im lặng');
    this.noiseSystem.addImpulse(10 * this.digNoiseMul);
    this.audio.playDig();
    this.atmosphere.burstDirt(this.player.sprite.x, this.player.sprite.y);

    this.tweens.add({
      targets: site.obj,
      scaleX: 0.85,
      scaleY: 0.85,
      duration: 1200,
      yoyo: true,
      onComplete: () => {
        this.isDigging = false;
        this.staminaSystem.spend(15);
        this.controlBar.setContext('WASD di chuyển  |  Shift: tư thế  |  E: đào');
        this.events.emit('dig-complete', site.id);
        this.hud.showToast(`✓ Xong ${site.label}`, 2000);
      },
    });
  }

  private finishMission(success: boolean, failReason?: string): void {
    if (this.missionEnded) return;
    this.missionEnded = true;
    if (success) this.audio.playWin();
    else this.audio.playFail();
    this.player.sprite.setVelocity(0, 0);
    for (const e of this.enemies) e.sprite.setVelocity(0, 0);

    const result: MissionResult = {
      completed: success,
      stars: success ? this.calculateStars() : 0,
      noisePeak: this.noisePeak,
      deaths: success ? 0 : 1,
      timeElapsed: (this.time.now - this.missionStartTime) / 1000,
      mapId: this.mapData.id,
    };

    const facts = this.cache.json.get('facts') as FactCard[];
    const battle = this.mode === 'battle' ? BATTLES[this.mapData.id as keyof typeof BATTLES] : undefined;
    let nextMazeLevel: number | undefined;

    if (success && this.mode === 'battle' && this.mapData.id === 'b0-maze' && this.mazeTier) {
      nextMazeLevel = advanceMazeLevel(this.mazeTier, result.timeElapsed);
    } else if (success && this.mode === 'battle' && this.mapData.id !== 'b0-maze') {
      const done = new Set<string>((this.registry.get('battlesCompleted') as string[] | undefined) ?? []);
      done.add(this.mapData.id);
      this.registry.set('battlesCompleted', [...done]);
    }

    const missionName =
      this.mapData.id === 'b0-maze' && this.mazeTier
        ? this.mapData.name
        : (battle?.name ?? this.mapData.name);

    this.scene.start('ResultScene', {
      result,
      fact: this.mode === 'simulation' ? facts.find((f) => f.missionId === this.mapData.id) : undefined,
      missionName,
      failReason,
      mapId: this.mapData.id,
      mode: this.mode,
      battleWinLine: success && battle && this.mapData.id !== 'b0-maze' ? battle.winLine : undefined,
      battleSeed: this.mode === 'battle' ? this.battleSeed : undefined,
      mazeTier: this.mazeTier ?? undefined,
      mazeLevel: this.mazeLevel,
      nextMazeLevel,
    });
  }

  private calculateStars(): number {
    let stars = 1;
    if (this.noisePeak < 55) stars++;
    if (this.noisePeak < 38) stars = 3;
    return stars;
  }
}
