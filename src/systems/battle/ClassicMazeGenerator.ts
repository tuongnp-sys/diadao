import type { GameMapData, MapObject, TileType } from '../../types';
import type { GeneratedBattleMap, HazardZone, PathMarkingPlacement } from '../../types/play';
import {
  MAZE_TIER_CONFIG,
  mazeDifficulty,
  mazeLevelLabel,
  type MazeTier,
} from '../../data/play/mazeArcade';
import { createSeededRandom, pickOne } from './seededRandom';

export interface ClassicMazeOptions {
  tier: MazeTier;
  level: number;
  width: number;
  height: number;
  timeLimitSec: number;
  seed: number;
}

type Grid = boolean[][];

function emptyWalls(w: number, h: number): Grid {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => true));
}

function neighbors2(
  cx: number,
  cy: number,
  w: number,
  h: number,
  walls: Grid
): { nx: number; ny: number; wx: number; wy: number }[] {
  const dirs = [
    { dx: 0, dy: -2 },
    { dx: 2, dy: 0 },
    { dx: 0, dy: 2 },
    { dx: -2, dy: 0 },
  ];
  const out: { nx: number; ny: number; wx: number; wy: number }[] = [];
  for (const { dx, dy } of dirs) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (nx <= 0 || nx >= w - 1 || ny <= 0 || ny >= h - 1) continue;
    if (walls[ny]![nx]) {
      out.push({ nx, ny, wx: cx + dx / 2, wy: cy + dy / 2 });
    }
  }
  return out;
}

function carveRecursiveBacktracker(w: number, h: number, rng: () => number): Grid {
  const walls = emptyWalls(w, h);
  const stack: { x: number; y: number }[] = [];
  const sx = 1;
  const sy = 1;
  walls[sy]![sx] = false;
  stack.push({ x: sx, y: sy });

  while (stack.length > 0) {
    const cur = stack[stack.length - 1]!;
    const opts = neighbors2(cur.x, cur.y, w, h, walls);
    if (opts.length === 0) {
      stack.pop();
      continue;
    }
    const next = pickOne(rng, opts);
    walls[next.wy]![next.wx] = false;
    walls[next.ny]![next.nx] = false;
    stack.push({ x: next.nx, y: next.ny });
  }
  return walls;
}

function addExtraLoops(walls: Grid, rng: () => number, ratio: number): void {
  const h = walls.length;
  const w = walls[0]!.length;
  const candidates: { x: number; y: number }[] = [];
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      if (!walls[y]![x]) continue;
      let floors = 0;
      if (!walls[y - 1]![x]) floors++;
      if (!walls[y + 1]![x]) floors++;
      if (!walls[y]![x - 1]) floors++;
      if (!walls[y]![x + 1]) floors++;
      if (floors >= 2) candidates.push({ x, y });
    }
  }
  const removeCount = Math.floor(candidates.length * ratio);
  for (let i = 0; i < removeCount; i++) {
    const idx = Math.floor(rng() * candidates.length);
    const cell = candidates.splice(idx, 1)[0];
    if (cell) walls[cell.y]![cell.x] = false;
  }
}

function toTiles(walls: Grid): TileType[][] {
  return walls.map((row) => row.map((wall) => (wall ? 'WALL' : 'FLOOR')));
}

function floorNeighbors(tiles: TileType[][], x: number, y: number): number {
  let n = 0;
  for (const [dx, dy] of [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ]) {
    const t = tiles[y + dy]?.[x + dx];
    if (t && t !== 'WALL') n++;
  }
  return n;
}

function findDeadEnds(tiles: TileType[][]): { x: number; y: number }[] {
  const dead: { x: number; y: number }[] = [];
  const h = tiles.length;
  const w = tiles[0]!.length;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (tiles[y]![x] === 'WALL') continue;
      if (floorNeighbors(tiles, x, y) === 1) dead.push({ x, y });
    }
  }
  return dead;
}

function bfsDist(tiles: TileType[][], from: { x: number; y: number }): Map<string, number> {
  const dist = new Map<string, number>();
  const q: { x: number; y: number; d: number }[] = [{ ...from, d: 0 }];
  dist.set(`${from.x},${from.y}`, 0);
  const h = tiles.length;
  const w = tiles[0]!.length;
  while (q.length > 0) {
    const cur = q.shift()!;
    for (const [dx, dy] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      if (tiles[ny]![nx] === 'WALL') continue;
      const key = `${nx},${ny}`;
      if (dist.has(key)) continue;
      dist.set(key, cur.d + 1);
      q.push({ x: nx, y: ny, d: cur.d + 1 });
    }
  }
  return dist;
}

function farthestFloor(dist: Map<string, number>): { x: number; y: number } {
  let best = { x: 1, y: 1 };
  let bestD = 0;
  for (const [key, d] of dist) {
    if (d > bestD) {
      bestD = d;
      const [x, y] = key.split(',').map(Number);
      best = { x: x!, y: y! };
    }
  }
  return best;
}

function carveRiverBank(tiles: TileType[][], exit: { x: number; y: number }): void {
  const h = tiles.length;
  const w = tiles[0]!.length;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = 0; dx <= 2; dx++) {
      const x = exit.x + dx;
      const y = exit.y + dy;
      if (x >= 0 && x < w && y >= 0 && y < h && tiles[y]![x] !== 'WALL') {
        tiles[y]![x] = 'SURFACE';
      }
    }
  }
  if (exit.x + 3 < w) {
    for (let y = exit.y - 1; y <= exit.y + 1; y++) {
      if (y >= 0 && y < h) tiles[y]![exit.x + 3] = 'SURFACE';
    }
  }
}

export function generateClassicMazeMap(seed: number, opts?: Partial<ClassicMazeOptions>): GeneratedBattleMap {
  const tier = opts?.tier ?? 'M';
  const level = opts?.level ?? 1;
  const tierCfg = MAZE_TIER_CONFIG[tier];
  const width = opts?.width ?? tierCfg.width;
  const height = opts?.height ?? tierCfg.height;
  const diff = mazeDifficulty(level);
  const timeLimit = Math.round((opts?.timeLimitSec ?? tierCfg.timeLimitSec) * diff.timeLimitMul);

  const rng = createSeededRandom(seed);
  const walls = carveRecursiveBacktracker(width, height, rng);
  addExtraLoops(walls, rng, diff.loopRatio);
  const tiles = toTiles(walls);

  const spawn = { x: 1, y: 1 };
  const distFromSpawn = bfsDist(tiles, spawn);
  const exit = farthestFloor(distFromSpawn);
  carveRiverBank(tiles, exit);

  const deadEnds = findDeadEnds(tiles);
  const markings: PathMarkingPlacement[] = [];
  const hazards: HazardZone[] = [];

  const shuffledDead = [...deadEnds].sort(() => rng() - 0.5);
  let markPlaced = 0;
  for (const cell of shuffledDead) {
    if (markPlaced >= diff.maxMarkings) break;
    const d = distFromSpawn.get(`${cell.x},${cell.y}`) ?? 0;
    if (d < 6) continue;
    markings.push({
      x: cell.x,
      y: cell.y,
      marking: markPlaced % 3 === 0 ? 'chalk_3' : markPlaced % 3 === 1 ? 'leaf_tri' : 'scratch_low',
      forkId: `dead-${markPlaced}`,
      correct: markPlaced % 3 !== 1,
    });
    markPlaced++;
  }

  const hazardEnds = shuffledDead.filter((c) => {
    const d = distFromSpawn.get(`${c.x},${c.y}`) ?? 0;
    return d > diff.hazardMinDist;
  });
  const hazardCount = Math.min(diff.maxHazards, hazardEnds.length);
  for (let i = 0; i < hazardCount; i++) {
    const cell = hazardEnds[i]!;
    const kinds: HazardZone['id'][] = ['mine', 'soldier', 'decoy_path'];
    hazards.push({
      id: kinds[i % kinds.length]!,
      branchId: `hazard-${i}`,
      zone: { x: cell.x + 0.15, y: cell.y, radius: 0.55 },
      telegraphSec: Math.max(0.8, 1.4 - level * 0.02),
    });
  }

  const objects: MapObject[] = [
    {
      id: 'exit-hatch',
      type: 'exit',
      x: exit.x,
      y: exit.y,
      properties: { label: 'Bờ kia' },
    },
  ];

  const map: GameMapData = {
    id: 'b0-maze',
    name: mazeLevelLabel(tier, level),
    chapter: 0,
    mission: level,
    width,
    height,
    tileSize: 32,
    heightLevel: 1,
    cameraHint: 'classic_maze',
    realWorldRef: 'Hư cấu — mê cung arcade',
    timeLimit,
    skipTutorial: true,
    tiles,
    spawn,
    exit,
    objects,
    objective: {
      type: 'survive',
      target: 1,
      description: `${mazeLevelLabel(tier, level)} · tìm bờ kia`,
    },
  };

  return {
    map,
    seed,
    battleId: 'b0-maze',
    correctPath: [],
    markings,
    hazards,
    oracleFork: 'fork1',
    oracleDurationSec: 0,
    codeAnswer: '',
    mazeMode: true,
    mazeArcade: { tier, level },
    forkHints: {
      fork1: { correct: 1, decoyArtillery: 0 },
    },
  };
}
