/** Mô phỏng — tour khám phá địa đạo Củ Chi (3 đoạn ngắn). */
export const SIMULATION_MISSIONS = ['ch1-1', 'ch1-2', 'ch1-3'] as const;

export type SimulationMissionId = (typeof SIMULATION_MISSIONS)[number];

export type GameMode = 'simulation' | 'battle';

export const MISSION_LABELS: Record<string, string> = {
  'ch1-1': 'Đoạn 1 · Đêm đào hầm',
  'ch1-2': 'Đoạn 2 · Tiếng còi xe tăng',
  'ch1-3': 'Đoạn 3 · Cửa hầm ngụy trang',
};

export const MISSION_HINTS: Record<string, string> = {
  'ch1-1': 'Mô phỏng đào hầm ban đêm · ~5 phút',
  'ch1-2': 'Mô phỏng càn quét & đưa dân vào hầm · ~6 phút',
  'ch1-3': 'Mô phỏng cửa vào che giấu · ~4 phút',
};

export const MISSION_POSTERS: Record<
  string,
  { tagline: string; theme: 'dig' | 'escort' | 'door' }
> = {
  'ch1-1': {
    tagline: 'Làm việc dưới lòng đất — giữ im lặng khi đào',
    theme: 'dig',
  },
  'ch1-2': {
    tagline: 'Càn quét trên mặt đất — đưa mọi người vào hầm',
    theme: 'escort',
  },
  'ch1-3': {
    tagline: 'Cửa vào che lá — chỉ vừa một người',
    theme: 'door',
  },
};

export function getNextSimulationMissionId(current: string): SimulationMissionId | null {
  const idx = SIMULATION_MISSIONS.indexOf(current as SimulationMissionId);
  if (idx < 0 || idx >= SIMULATION_MISSIONS.length - 1) return null;
  return SIMULATION_MISSIONS[idx + 1];
}

export function isLastSimulationMission(mapId: string): boolean {
  return mapId === SIMULATION_MISSIONS[SIMULATION_MISSIONS.length - 1];
}

/** @deprecated use SIMULATION_MISSIONS */
export const CHAPTER_1_MISSIONS = SIMULATION_MISSIONS;
export const PLAYABLE_MISSIONS = SIMULATION_MISSIONS;

export function getNextMissionId(current: string): SimulationMissionId | null {
  return getNextSimulationMissionId(current);
}
