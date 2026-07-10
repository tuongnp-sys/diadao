/** Play mode — trận đánh hư cấu (tách khỏi mô phỏng). */

import type { MazeTier } from '../data/play/mazeArcade';
import type { GameMapData } from './index';

export type BattleMapMode = 'random_skeleton' | 'fixed' | 'classic_maze';

export type PathMarkingId = 'chalk_3' | 'chalk_2' | 'nail_slash' | 'leaf_tri' | 'wood_rot' | 'scratch_low';

export type HazardId = 'artillery' | 'mine' | 'soldier' | 'collapse' | 'decoy_path';

export interface BattleAct {
  id: string;
  title: string;
  durationSec: number;
  summary: string;
}

export interface BattleDefinition {
  id: string;
  name: string;
  subtitle: string;
  tagline: string;
  mapMode: BattleMapMode;
  mapFile?: string;
  skeletonId?: string;
  estimatedMin: number;
  oracleAvailable: boolean;
  /** Bật sau khi hoàn thành trận trước */
  requiresBattleId?: string;
  playable: boolean;
  posterAccent: 'fork' | 'rain' | 'fake' | 'maze';
  acts: BattleAct[];
  winLine: string;
  failThemes: HazardId[];
}

export interface PlayDialogueLine {
  id: string;
  speaker: string;
  text: string;
  trigger?: string;
}

export interface PlayRunState {
  battleId: string;
  seed: number;
  oracleUsed: boolean;
  deaths: number;
  hintsAfterFail: number;
}

export interface PathMarkingPlacement {
  x: number;
  y: number;
  marking: PathMarkingId;
  forkId: string;
  correct: boolean;
}

export interface HazardZone {
  id: HazardId;
  branchId: string;
  zone: { x: number; y: number; radius: number };
  telegraphSec: number;
}

export interface GeneratedBattleMap {
  map: GameMapData;
  seed: number;
  battleId: string;
  correctPath: string[];
  markings: PathMarkingPlacement[];
  hazards: HazardZone[];
  oracleFork: 'fork1' | 'fork2';
  oracleDurationSec: number;
  codeAnswer: string;
  /** Cần mở cửa mã trước hatch (mặc định true). */
  requiresCodeDoor?: boolean;
  /** Lan oracle chỉ nhánh sai nhưng flash nhánh đúng (b1-3). */
  oracleMislead?: boolean;
  oracleMisleadSlot?: number;
  nailSequence?: { x: number; y: number }[];
  /** Mê cung khám phá — thoát ngay khi tới hatch, không cửa mã / đinh. */
  mazeMode?: boolean;
  mazeArcade?: { tier: MazeTier; level: number };
  forkHints: {
    fork1: { correct: number; decoyArtillery: number; decoyExtra?: number };
    fork2?: { correct: number; mine: number; soldier: number };
  };
}
