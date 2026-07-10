import skeleton from '../../data/play/skeletons/b1-1.json';
import type { GameMapData, MapObject, MapPosition, TileType } from '../../types';
import type { GeneratedBattleMap, HazardId, PathMarkingId } from '../../types/play';
import { createSeededRandom, shuffle } from './seededRandom';

const W = skeleton.width;
const H = skeleton.height;
const MID = 7;

type BranchSlot = 0 | 1 | 2;

interface ForkRoles {
  correct: BranchSlot;
  decoyArtillery: BranchSlot;
  decoyExtra: BranchSlot;
}

interface Fork2Roles {
  correct: BranchSlot;
  mine: BranchSlot;
  soldier: BranchSlot;
}

function emptyGrid(): TileType[][] {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => 'WALL' as TileType));
}

function carveHoriz(tiles: TileType[][], y: number, x0: number, x1: number, tile: TileType = 'FLOOR'): void {
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) tiles[y]![x] = tile;
}

function carveVert(tiles: TileType[][], x: number, y0: number, y1: number, tile: TileType = 'FLOOR'): void {
  for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) tiles[y]![x] = tile;
}

function carveDiag(tiles: TileType[][], x0: number, y0: number, x1: number, y1: number): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    tiles[y]![x] = 'FLOOR';
  }
}

function branchY(slot: BranchSlot): number {
  if (slot === 0) return MID - 3;
  if (slot === 2) return MID + 3;
  return MID;
}

function forkEndX(forkX: number): number {
  return forkX + 3;
}

/** Hazards only on side dead-ends (upper/lower), never on spine y=MID. */
function assignFork1(rng: () => number): ForkRoles {
  const correct = Math.floor(rng() * 3) as BranchSlot;
  const sideSlots: BranchSlot[] = correct === 1 ? [0, 2] : [0, 2].filter((s) => s !== correct) as BranchSlot[];
  const shuffled = shuffle(rng, sideSlots.length === 2 ? sideSlots : [0, 2]);
  return {
    correct,
    decoyArtillery: shuffled[0] as BranchSlot,
    decoyExtra: (shuffled[1] ?? (shuffled[0] === 0 ? 2 : 0)) as BranchSlot,
  };
}

function assignFork2(rng: () => number): Fork2Roles {
  const correct = Math.floor(rng() * 3) as BranchSlot;
  const sideSlots: BranchSlot[] = correct === 1 ? [0, 2] : ([0, 2].filter((s) => s !== correct) as BranchSlot[]);
  const shuffled = shuffle(rng, sideSlots.length === 2 ? sideSlots : [0, 2]);
  return {
    correct,
    mine: shuffled[0] as BranchSlot,
    soldier: (shuffled[1] ?? (shuffled[0] === 0 ? 2 : 0)) as BranchSlot,
  };
}

function connectBranchToSpine(tiles: TileType[][], endX: number, branchYPos: number): void {
  if (branchYPos === MID) return;
  carveVert(tiles, endX, branchYPos, MID);
}

function addDeadEndHazard(
  hazards: GeneratedBattleMap['hazards'],
  forkId: string,
  slot: BranchSlot,
  endX: number,
  id: HazardId,
  telegraphSec: number
): void {
  const by = branchY(slot);
  hazards.push({
    id,
    branchId: `${forkId}-${slot}`,
    zone: { x: endX + 0.15, y: by, radius: 0.55 },
    telegraphSec,
  });
}

export function generateB1_1Map(seed: number): GeneratedBattleMap {
  const rng = createSeededRandom(seed);
  return buildBattleMap({
    seed,
    battleId: 'b1-1',
    mapName: 'Nhánh Ba',
    timeLimit: 480,
    objectiveDescription: 'Đọc dấu phấn · nhờ Lan một lần · thoát hatch cuối hầm',
    fork1: assignFork1(rng),
    fork2: assignFork2(rng),
    oracleFork: skeleton.oracle.highlightsFork as 'fork1' | 'fork2',
  });
}

/** b1-2 — layout cố định: nhánh giữa luôn đúng (nhớ bản đồ). */
export function generateB1_2Map(): GeneratedBattleMap {
  return buildBattleMap({
    seed: 0,
    battleId: 'b1-2',
    mapName: 'Mưa Sập',
    timeLimit: 420,
    objectiveDescription: 'Bản đồ cố định — giữa hầm là đường sống · mưa đang thấm',
    fork1: { correct: 1, decoyArtillery: 0, decoyExtra: 2 },
    fork2: { correct: 1, mine: 0, soldier: 2 },
    oracleFork: 'fork2',
    rainPressure: true,
  });
}

interface BuildBattleOptions {
  seed: number;
  battleId: string;
  mapName: string;
  timeLimit: number;
  objectiveDescription: string;
  fork1: ForkRoles;
  fork2: Fork2Roles;
  oracleFork: 'fork1' | 'fork2';
  rainPressure?: boolean;
}

function buildBattleMap(opts: BuildBattleOptions): GeneratedBattleMap {
  const { fork1, fork2 } = opts;

  const tiles = emptyGrid();
  const objects: MapObject[] = [];
  const markings: GeneratedBattleMap['markings'] = [];
  const hazards: GeneratedBattleMap['hazards'] = [];
  const correctPath: string[] = [];

  for (let x = 1; x < W - 1; x++) tiles[1]![x] = 'SURFACE';

  const fork1X = 7;
  const mergeX = 11;
  const fork2X = 15;
  const exitX = W - 3;

  carveHoriz(tiles, MID, 1, exitX);

  const buildSideBranch = (forkX: number, slot: BranchSlot): MapPosition => {
    const by = branchY(slot);
    const endX = forkEndX(forkX);
    if (slot === 1) return { x: endX, y: MID };
    carveDiag(tiles, forkX, MID, endX, by);
    carveHoriz(tiles, by, forkX + 1, endX);
    return { x: endX, y: by };
  };

  const addMarking = (
    forkId: string,
    forkX: number,
    slot: BranchSlot,
    marking: PathMarkingId,
    correct: boolean
  ): void => {
    markings.push({
      x: forkX + 1,
      y: branchY(slot),
      marking,
      forkId,
      correct,
    });
  };

  const fork1CorrectEnd = buildSideBranch(fork1X, fork1.correct);
  buildSideBranch(fork1X, fork1.decoyArtillery);
  buildSideBranch(fork1X, fork1.decoyExtra);

  addMarking('fork1', fork1X, fork1.correct, 'chalk_3', true);
  correctPath.push(`fork1-${fork1.correct}`);

  addMarking('fork1', fork1X, fork1.decoyArtillery, 'chalk_2', false);
  const artSlot = fork1.decoyArtillery !== 1 ? fork1.decoyArtillery : 0;
  const artEnd = forkEndX(fork1X);
  tiles[1]![artEnd] = 'SURFACE';
  if (branchY(artSlot) <= MID) tiles[2]![artEnd] = 'FLOOR';
  addDeadEndHazard(hazards, 'fork1', artSlot, artEnd, 'artillery', 1.4);

  addMarking('fork1', fork1X, fork1.decoyExtra, 'chalk_2', false);
  const extraSlot = fork1.decoyExtra !== 1 ? fork1.decoyExtra : 2;
  if (extraSlot === 2) tiles[artEnd]![branchY(2)] = 'NARROW';
  addDeadEndHazard(hazards, 'fork1', extraSlot, artEnd, 'decoy_path', 0.8);

  connectBranchToSpine(tiles, fork1CorrectEnd.x, fork1CorrectEnd.y);
  carveHoriz(tiles, MID, fork1CorrectEnd.x, mergeX);

  carveHoriz(tiles, MID, mergeX, fork2X + 1);

  const fork2CorrectEnd = buildSideBranch(fork2X, fork2.correct);
  buildSideBranch(fork2X, fork2.mine);
  buildSideBranch(fork2X, fork2.soldier);

  addMarking('fork2', fork2X, fork2.correct, 'chalk_3', true);
  markings.push({
    x: fork2CorrectEnd.x,
    y: fork2CorrectEnd.y,
    marking: 'leaf_tri',
    forkId: 'fork2',
    correct: true,
  });
  correctPath.push(`fork2-${fork2.correct}`);

  addMarking('fork2', fork2X, fork2.mine, 'wood_rot', false);
  const mineSlot = fork2.mine !== 1 ? fork2.mine : 0;
  addDeadEndHazard(hazards, 'fork2', mineSlot, forkEndX(fork2X), 'mine', 0.6);

  addMarking('fork2', fork2X, fork2.soldier, 'chalk_2', false);
  const soldierSlot = fork2.soldier !== 1 ? fork2.soldier : 2;
  addDeadEndHazard(hazards, 'fork2', soldierSlot, forkEndX(fork2X), 'soldier', 1.0);

  connectBranchToSpine(tiles, fork2CorrectEnd.x, fork2CorrectEnd.y);

  objects.push({
    id: 'code-door',
    type: 'code_door',
    x: fork2CorrectEnd.x,
    y: fork2CorrectEnd.y,
    properties: { answer: skeleton.code_solution.answer },
  });

  const rainStart = forkEndX(fork2X) + 1;
  carveHoriz(tiles, MID, rainStart, exitX);
  for (let x = rainStart; x <= exitX - 1; x++) {
    tiles[MID]![x] = 'NARROW';
    markings.push({ x, y: MID, marking: 'scratch_low', forkId: 'rain', correct: true });
  }

  if (opts.rainPressure) {
    objects.push({
      id: 'rain-zone',
      type: 'rain_pressure',
      x: rainStart,
      y: MID,
      properties: { collapseAfterSec: 300 },
    });
  }

  objects.push({
    id: 'lan-npc',
    type: 'guide_npc',
    x: 2,
    y: MID,
    properties: { name: 'Bé Lan' },
  });
  objects.push({
    id: 'fork1-hub',
    type: 'fork_hub',
    x: fork1X,
    y: MID,
    properties: { forkId: 'fork1' },
  });
  objects.push({
    id: 'fork2-hub',
    type: 'fork_hub',
    x: fork2X,
    y: MID,
    properties: { forkId: 'fork2' },
  });

  const map: GameMapData = {
    id: opts.battleId,
    name: opts.mapName,
    chapter: 1,
    mission: opts.battleId === 'b1-2' ? 2 : 1,
    width: W,
    height: H,
    tileSize: 32,
    heightLevel: 1,
    cameraHint: opts.rainPressure ? 'battle_rain_fixed' : 'battle_fork_maze',
    realWorldRef: 'Hư cấu — mê cung nhánh ba',
    timeLimit: opts.timeLimit,
    skipTutorial: true,
    tiles,
    spawn: { x: 1, y: MID },
    exit: { x: exitX, y: MID },
    objects,
    objective: {
      type: 'survive',
      target: 1,
      description: opts.objectiveDescription,
    },
  };

  return {
    map,
    seed: opts.seed,
    battleId: opts.battleId,
    correctPath,
    markings,
    hazards,
    oracleFork: opts.oracleFork,
    oracleDurationSec: skeleton.oracle.durationSec,
    codeAnswer: skeleton.code_solution.answer,
    forkHints: {
      fork1: { correct: fork1.correct, decoyArtillery: fork1.decoyArtillery },
      fork2: { correct: fork2.correct, mine: fork2.mine, soldier: fork2.soldier },
    },
  };
}

/** b1-3 — hầm giả: Lan chỉ trái (sai), phấn chỉ phải (đúng). */
export function generateB1_3Map(): GeneratedBattleMap {
  const W = 22;
  const H = 14;
  const MID = 7;
  const forkX = 6;
  const exitX = W - 2;

  const tiles = Array.from({ length: H }, () => Array.from({ length: W }, () => 'WALL' as TileType));
  const markings: GeneratedBattleMap['markings'] = [];
  const hazards: GeneratedBattleMap['hazards'] = [];
  const correctPath = ['fork1-2'];

  for (let x = 1; x < W - 1; x++) tiles[1]![x] = 'SURFACE';

  carveHoriz(tiles, MID, 1, forkX);
  carveDiag(tiles, forkX, MID, 10, 4);
  carveHoriz(tiles, 4, forkX + 1, 10);
  carveDiag(tiles, forkX, MID, 10, 10);
  carveHoriz(tiles, 10, forkX + 1, 16);
  // Vòng đinh ↙ — nối (12,10) → (13,9) → (14,10) (trước đây (13,9) là tường)
  carveVert(tiles, 13, 9, 10);
  carveHoriz(tiles, 9, 12, 14);
  carveVert(tiles, 16, 10, MID);
  carveHoriz(tiles, MID, 17, exitX);
  for (let x = 17; x <= exitX - 1; x++) tiles[MID]![x] = 'NARROW';

  markings.push({ x: forkX + 1, y: 4, marking: 'chalk_2', forkId: 'fork1', correct: false });
  markings.push({ x: forkX + 1, y: 10, marking: 'chalk_3', forkId: 'fork1', correct: true });

  addDeadEndHazard(hazards, 'fork1', 0, 10, 'soldier', 1.0);

  const nailSequence = [
    { x: 12, y: 10 },
    { x: 13, y: 9 },
    { x: 14, y: 10 },
  ];
  for (const n of nailSequence) {
    markings.push({ x: n.x, y: n.y, marking: 'nail_slash', forkId: 'nail', correct: true });
  }
  markings.push({ x: exitX - 1, y: MID, marking: 'leaf_tri', forkId: 'exit', correct: true });
  hazards.push({
    id: 'mine',
    branchId: 'nail-shortcut',
    zone: { x: 11, y: 8, radius: 0.55 },
    telegraphSec: 0.5,
  });

  const objects: MapObject[] = [
    { id: 'lan-npc', type: 'guide_npc', x: 2, y: MID, properties: { name: 'Bé Lan' } },
    { id: 'fork1-hub', type: 'fork_hub', x: forkX, y: MID, properties: { forkId: 'fork1' } },
    { id: 'fake-tunnel', type: 'decoy', x: 10, y: 4, properties: { label: 'hầm giả' } },
    { id: 'nail-puzzle', type: 'nail_puzzle', x: 12, y: 10, properties: {} },
  ];

  const map: GameMapData = {
    id: 'b1-3',
    name: 'Hầm Giả',
    chapter: 1,
    mission: 3,
    width: W,
    height: H,
    tileSize: 32,
    heightLevel: 1,
    cameraHint: 'battle_fake_tunnel',
    realWorldRef: 'Hư cấu — đừng tin tiếng sợ',
    timeLimit: 450,
    skipTutorial: true,
    tiles,
    spawn: { x: 1, y: MID },
    exit: { x: exitX, y: MID },
    objects,
    objective: {
      type: 'survive',
      target: 1,
      description: 'Tin dấu phấn, không tin Lan hoảng · đinh ↙ · thoát hatch',
    },
  };

  return {
    map,
    seed: 0,
    battleId: 'b1-3',
    correctPath,
    markings,
    hazards,
    oracleFork: 'fork1',
    oracleDurationSec: skeleton.oracle.durationSec,
    codeAnswer: '',
    requiresCodeDoor: false,
    oracleMislead: true,
    oracleMisleadSlot: 0,
    nailSequence,
    forkHints: {
      fork1: { correct: 2, decoyArtillery: 0, decoyExtra: 1 },
    },
  };
}

export function branchSlotFromTileY(tileY: number): BranchSlot {
  if (tileY <= MID - 2) return 0;
  if (tileY >= MID + 2) return 2;
  return 1;
}

export function hazardFailMessage(id: HazardId): string {
  const msgs: Record<HazardId, string> = {
    artillery: 'Ánh chớp qua khe trần. Hầm giả — pháo đã ngắm từ trên.',
    mine: 'Mìn giấu dưới gỗ mốc. Một bước sai — không kịp quay đầu.',
    soldier: 'Tiếng boot. Đèn pin quét ngang. Lính chặn đầu hầm.',
    collapse: 'Trần gãy. Đất nuốt tiếng thở.',
    decoy_path: 'Ngõ cụt. Quay lại — nhưng đồng hồ không chờ.',
  };
  return msgs[id];
}

export function markingGlyph(id: PathMarkingId): string {
  const glyphs: Record<PathMarkingId, string> = {
    chalk_3: '|||',
    chalk_2: '||',
    nail_slash: '↙',
    leaf_tri: '△',
    wood_rot: '▣',
    scratch_low: '—',
  };
  return glyphs[id];
}
