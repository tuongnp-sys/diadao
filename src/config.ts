export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const TILE_SIZE = 32;

/** Palette ấm — đất đỏ / đuốc, tươi sáng, tránh xám đen buồn. */
export const COLORS = {
  bg: 0x3a2818,
  floor: 0xb07850,
  floorAlt: 0xc08860,
  wall: 0x6a4030,
  wallStroke: 0x4a2818,
  narrow: 0x9a6848,
  digTarget: 0xf0c040,
  player: 0x58e078,
  patrol: 0xf08048,
  surface: 0x58d888,
  surfaceBright: 0x88f0a8,
  surfaceDanger: 0xd06050,
  fog: 0x5a3828,
  ui: 0xfff8f0,
  uiMuted: 0xd8c0a8,
  uiPanel: 0x4a3020,
  uiPanelStroke: 0xe8b868,
};

/** Nền menu / result — gradient ấm. */
export const SCENE_UI = {
  bgTop: 0x5a3828,
  bgBottom: 0x3a2418,
  card: 0x4a3428,
  cardStroke: 0xe8b060,
  accent: 0xf0c050,
  accentGreen: 0x68d888,
  text: '#fff8f0',
  textMuted: '#d8c0a0',
  textDim: '#a89078',
} as const;

export type VisualPresetId = 'warm_maze' | 'warm_play' | 'warm_sim';

export interface VisualPreset {
  fogColor: number;
  fogOpacity: number;
  fogRadius: { crawl: number; crouch: number; stand: number };
  /** 0 = tắt, 1 = mạnh */
  vignetteStrength: number;
  vignetteColor: number;
  torchStrength: number;
}

export const VISUAL_PRESETS: Record<VisualPresetId, VisualPreset> = {
  warm_maze: {
    fogColor: COLORS.fog,
    fogOpacity: 0.26,
    fogRadius: { crawl: 200, crouch: 260, stand: 310 },
    vignetteStrength: 0.35,
    vignetteColor: 0x4a2818,
    torchStrength: 1.35,
  },
  warm_play: {
    fogColor: COLORS.fog,
    fogOpacity: 0.32,
    fogRadius: { crawl: 185, crouch: 235, stand: 285 },
    vignetteStrength: 0.55,
    vignetteColor: 0x3a2018,
    torchStrength: 1.15,
  },
  warm_sim: {
    fogColor: COLORS.fog,
    fogOpacity: 0.36,
    fogRadius: { crawl: 175, crouch: 220, stand: 265 },
    vignetteStrength: 0.65,
    vignetteColor: 0x3a2018,
    torchStrength: 1.0,
  },
};

export function getVisualPreset(mapId: string, mode: 'simulation' | 'battle'): VisualPreset {
  if (mode === 'battle' && mapId === 'b0-maze') return VISUAL_PRESETS.warm_maze;
  if (mode === 'battle') return VISUAL_PRESETS.warm_play;
  return VISUAL_PRESETS.warm_sim;
}

/** @deprecated dùng VisualPreset — giữ tương thích */
export const FOG_RADIUS = {
  crawl: 200,
  crouch: 260,
  stand: 310,
} as const;

/** @deprecated dùng VisualPreset */
export const FOG_OPACITY = 0.28;

export const POSTURE_SPEED = {
  crawl: 90,
  crouch: 130,
  stand: 200,
} as const;

export const NOISE_RATE = {
  crawl: 0.8,
  crouch: 2.5,
  stand: 7,
} as const;

export const NOISE_THRESHOLDS = {
  suspect: 40,
  investigate: 70,
  alert: 90,
} as const;

export const ALERT_FAIL_SECONDS = 4;
export const TEACH_GRACE_SECONDS = 28;

export const SIMULATION = {
  graceSeconds: 38,
  alertFailSeconds: 6,
  timeLimitMul: 1.35,
  sweepDelayMul: 1.25,
} as const;

export const CAMERA_ZOOM = 1.15;

/** Vùng an toàn — camera lệch lên để UI đáy không che gameplay. */
export const VIEW_SAFE = {
  top: 56,
  bottomTouch: 120,
  bottomDesktop: 36,
} as const;

export function getCameraFollowOffset(touchUi: boolean): number {
  return touchUi ? -72 : -28;
}
