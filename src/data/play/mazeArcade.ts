/** Maze Arcade — level vô hạn, 3 kích cỡ map. */

export type MazeTier = 'S' | 'M' | 'L';

export interface MazeTierConfig {
  id: MazeTier;
  label: string;
  width: number;
  height: number;
  timeLimitSec: number;
  cameraZoom: number;
  estMin: string;
}

export const MAZE_TIER_CONFIG: Record<MazeTier, MazeTierConfig> = {
  S: {
    id: 'S',
    label: 'Nhỏ',
    width: 25,
    height: 19,
    timeLimitSec: 300,
    cameraZoom: 1.22,
    estMin: '~4 phút',
  },
  M: {
    id: 'M',
    label: 'Vừa',
    width: 37,
    height: 27,
    timeLimitSec: 600,
    cameraZoom: 1.1,
    estMin: '~10 phút',
  },
  L: {
    id: 'L',
    label: 'Lớn',
    width: 49,
    height: 37,
    timeLimitSec: 900,
    cameraZoom: 1.0,
    estMin: '~15 phút',
  },
};

export interface MazeArcadeSave {
  levels: Record<MazeTier, number>;
  totalEscapes: number;
  bestTime: Record<string, number>;
}

const STORAGE_KEY = 'diadao-maze-arcade';

function defaultSave(): MazeArcadeSave {
  return {
    levels: { S: 1, M: 1, L: 1 },
    totalEscapes: 0,
    bestTime: {},
  };
}

export function loadMazeArcadeSave(): MazeArcadeSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<MazeArcadeSave>;
    return {
      levels: { S: 1, M: 1, L: 1, ...parsed.levels },
      totalEscapes: parsed.totalEscapes ?? 0,
      bestTime: parsed.bestTime ?? {},
    };
  } catch {
    return defaultSave();
  }
}

export function saveMazeArcadeSave(save: MazeArcadeSave): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    /* ignore quota */
  }
}

export function getMazeLevel(tier: MazeTier): number {
  return loadMazeArcadeSave().levels[tier];
}

/** Sau khi thoát — tăng level tier đó, trả level mới. */
export function advanceMazeLevel(tier: MazeTier, timeSec: number): number {
  const save = loadMazeArcadeSave();
  const cur = save.levels[tier];
  const key = `${tier}-${cur}`;
  const prev = save.bestTime[key];
  if (prev === undefined || timeSec < prev) {
    save.bestTime[key] = timeSec;
  }
  save.levels[tier] = cur + 1;
  save.totalEscapes += 1;
  saveMazeArcadeSave(save);
  return save.levels[tier];
}

export function computeMazeSeed(tier: MazeTier, level: number): number {
  const t = tier === 'S' ? 1 : tier === 'M' ? 2 : 3;
  return ((t * 100_003 + level * 7_919) ^ 0x9e37_79b9) >>> 0;
}

export interface MazeDifficulty {
  loopRatio: number;
  maxHazards: number;
  hazardMinDist: number;
  maxMarkings: number;
  fogOpacityMul: number;
  timeLimitMul: number;
}

/** Độ khó tăng dần theo level — không có level cuối. */
export function mazeDifficulty(level: number): MazeDifficulty {
  const lv = Math.max(1, level);
  return {
    loopRatio: Math.max(0.06, 0.15 - (lv - 1) * 0.004),
    maxHazards: Math.min(10, 2 + Math.floor(lv / 2)),
    hazardMinDist: Math.max(6, 20 - Math.floor(lv / 2)),
    maxMarkings: Math.min(14, 6 + Math.floor(lv / 3)),
    fogOpacityMul: Math.min(1.35, 1 + (lv - 1) * 0.018),
    timeLimitMul: Math.max(0.72, 1 - (lv - 1) * 0.012),
  };
}

export function mazeLevelLabel(tier: MazeTier, level: number): string {
  return `Mê Cung ${MAZE_TIER_CONFIG[tier].label} · Level ${level}`;
}
