import Phaser from 'phaser';
import { TILE_SIZE } from '../../config';
import { EscortCompanion } from '../../entities/EscortCompanion';
import type { GeneratedBattleMap } from '../../types/play';
import type { DialogueLine } from '../../types';
import { MissionBriefing } from '../../ui/MissionBriefing';
import { PathMarkingRenderer } from './PathMarkingRenderer';
import { branchSlotFromTileY } from './MapGenerator';
import { textStyle } from '../../ui/typography';

export class GuideOracleSystem {
  private used = false;
  private active = false;
  private btn: Phaser.GameObjects.Text | null = null;

  constructor(
    private scene: Phaser.Scene,
    private companion: EscortCompanion,
    private battleMeta: GeneratedBattleMap,
    private markings: PathMarkingRenderer,
    private playDialogue: Record<string, DialogueLine[] | Record<string, DialogueLine[]>>,
    private onToast: (msg: string) => void
  ) {}

  createUi(): void {
    const label = this.battleMeta.oracleMislead ? '[ Lan · 1 lần ]' : '[ Lan · 1 lần ]';
    this.btn = this.scene.add
      .text(1180, 640, label, {
        ...textStyle('bodySm', {
          color: '#1a1209',
          backgroundColor: '#e8a0c0',
          padding: { x: 10, y: 6 },
          fontStyle: 'bold',
        }),
      })
      .setScrollFactor(0)
      .setDepth(120)
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true });

    this.btn.on('pointerdown', () => this.tryInvoke());
    this.scene.input.keyboard?.on('keydown-R', () => this.tryInvoke());
    this.refreshBtn();
  }

  private refreshBtn(): void {
    if (!this.btn) return;
    if (this.used) {
      this.btn.setText('[ Lan đã chỉ ]').setBackgroundColor('#5a4a48').setColor('#c0b0a0');
      this.btn.disableInteractive();
    } else if (this.active) {
      this.btn.setText('[ Lan đang chỉ… ]').setBackgroundColor('#8a6070');
    }
  }

  private getBattleDialogue(): Record<string, DialogueLine[]> {
    const entry = this.playDialogue[this.battleMeta.battleId];
    if (entry && !Array.isArray(entry)) return entry as Record<string, DialogueLine[]>;
    return {};
  }

  tryInvoke(): void {
    if (this.used || this.active) return;

    const playerTx = this.companion.sprite.x / TILE_SIZE;
    const forkId: 'fork1' | 'fork2' =
      playerTx < 12 ? 'fork1' : (this.battleMeta.oracleFork ?? 'fork2');
    const hints = this.battleMeta.forkHints[forkId];
    if (!hints) return;

    const correctSlot = hints.correct as 0 | 1 | 2;
    const misleadSlot = (this.battleMeta.oracleMisleadSlot ?? correctSlot) as 0 | 1 | 2;
    const lanSlot = this.battleMeta.oracleMislead ? misleadSlot : correctSlot;
    const targetY = lanSlot === 0 ? 4 : lanSlot === 2 ? 10 : 7;
    const hubObj = this.battleMeta.map.objects.find(
      (o) => o.type === 'fork_hub' && o.properties?.forkId === forkId
    );
    const hubX = hubObj?.x ?? (forkId === 'fork1' ? 7 : 15);

    const dlg = this.getBattleDialogue();
    const lines =
      dlg.oracle_start ??
      (this.battleMeta.oracleMislead ? dlg.lan_wrong : undefined) ??
      [];

    this.active = true;
    this.refreshBtn();

    const afterDialogue = () => {
      this.companion.startFollowing();
      this.companion.sprite.setPosition(hubX * TILE_SIZE + TILE_SIZE / 2, targetY * TILE_SIZE + TILE_SIZE / 2);

      const branchMarkings = this.battleMeta.markings.filter((m) => m.forkId === forkId && m.correct);
      this.markings.pulseBranch(branchMarkings, this.battleMeta.oracleDurationSec * 1000);

      if (this.battleMeta.oracleMislead) {
        this.onToast('Lan la đi trái — nhưng phấn ||| trên tường chỉ phải!');
      } else {
        this.onToast(`Lan chỉ nhánh ${forkId === 'fork1' ? 'đầu' : 'giữa'} — nhớ ba vạch phấn!`);
      }

      this.scene.time.delayedCall(this.battleMeta.oracleDurationSec * 1000, () => {
        this.used = true;
        this.active = false;
        this.refreshBtn();
        const usedLines = dlg.oracle_used ?? [];
        if (usedLines[0]) this.onToast(usedLines[0].text);
      });
    };

    if (lines.length) {
      MissionBriefing.play(this.scene, lines, afterDialogue);
    } else {
      afterDialogue();
    }
  }

  get oracleUsed(): boolean {
    return this.used;
  }

  detectBranchAtFork(forkId: 'fork1' | 'fork2', tileX: number, tileY: number): number | null {
    const hubObj = this.battleMeta.map.objects.find(
      (o) => o.type === 'fork_hub' && o.properties?.forkId === forkId
    );
    const hubX = hubObj?.x ?? (forkId === 'fork1' ? 7 : 15);
    if (Math.abs(tileX - hubX) > 1.2) return null;
    return branchSlotFromTileY(tileY);
  }

  destroy(): void {
    this.btn?.destroy();
    this.scene.input.keyboard?.off('keydown-R');
  }
}
