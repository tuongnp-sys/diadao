export type TileType =
  | 'FLOOR'
  | 'WALL'
  | 'NARROW'
  | 'TRAP_PIT'
  | 'TRAP_SPIKE'
  | 'DOOR'
  | 'LADDER'
  | 'SURFACE'
  | 'INTERACT'
  | 'DIG_TARGET';

export type Posture = 'crawl' | 'crouch' | 'stand';

export type EnemyType = 'patrol' | 'scout' | 'tunnel_rat' | 'sapper';

export type AlertLevel = 'safe' | 'suspect' | 'investigate' | 'alert';

export type EnemyAiState = 'IDLE' | 'SUSPECT' | 'INVESTIGATE' | 'ALERT' | 'RETURN';

export interface MapPosition {
  x: number;
  y: number;
}

export interface MapObject {
  id: string;
  type: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  properties?: Record<string, string | number | boolean>;
}

export interface MissionObjective {
  type: 'dig' | 'escort' | 'fetch' | 'survive' | 'reach' | 'battle';
  target: number;
  description: string;
}

export interface SweepConfig {
  firstDelaySec: number;
  intervalSec: number;
  durationSec: number;
}

export interface GameMapData {
  id: string;
  name: string;
  chapter: number;
  mission: number;
  width: number;
  height: number;
  tileSize: number;
  heightLevel: number;
  cameraHint: string;
  realWorldRef: string;
  timeLimit?: number;
  skipTutorial?: boolean;
  sweep?: SweepConfig;
  tiles: TileType[][];
  spawn: MapPosition;
  exit?: MapPosition;
  doorBlocks?: MapPosition[];
  objects: MapObject[];
  objective: MissionObjective;
}

export interface FactCard {
  id: string;
  missionId: string;
  title: string;
  body: string;
  readMoreSection?: string;
}

export interface DialogueLine {
  id: string;
  speaker: string;
  text: string;
}

export interface MissionResult {
  completed: boolean;
  stars: number;
  noisePeak: number;
  deaths: number;
  timeElapsed: number;
  mapId: string;
}
